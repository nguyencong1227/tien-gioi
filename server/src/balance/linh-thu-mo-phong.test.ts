// Linh thú: mô phỏng nguồn trứng / thức ăn + buff (mục 121 B4, #3600) — CHỈ mô phỏng + tài liệu + ĐỀ XUẤT, KHÔNG đổi mã trò chơi.
// Test này (1) khoá hằng số hợp đồng `shared/src/linh-thu.ts` (ẤP/CHO ĂN/BUFF) và các INVARIANT của mô hình (ngày đạt cấp 3,
// hệ số gộp buff nhân chồng với tông môn, chi phí thức ăn), và (2) buộc `docs/LINH_THU_MO_PHONG.md` khớp bản sinh
// (nếu đỏ: chạy `npm run linh-thu-mo-phong -w server` rồi commit).
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import {
  LINH_THU_FEED_DAY_CAP,
  LINH_THU_LEVEL_EXP,
  LINH_THU_LEVEL_MAX,
  LINH_THU_PCT_MAX,
  SECT_BUFF_DROP_MAX,
  SECT_BUFF_EXP_MAX,
  SECT_BUFF_REGEN_MAX,
  SECT_LEVELS,
} from "@tien-gioi/shared";
import {
  DAYS_TO_MAX,
  FEEDS_TO_MAX,
  FOOD_BUY_LT,
  FOOD_SELL_LT,
  EGG_PROPOSALS,
  INCOME_ANCHORS,
  LINH_THU_STATS,
  sectRows,
  combinedMult,
  timeChangePct,
  buyHoursAtSuitableRealm,
  renderLinhThu,
} from "./linh-thu-mo-phong";

const here = path.dirname(fileURLToPath(import.meta.url));
const serverDir = path.resolve(here, "../..");
const doc = path.resolve(here, "../../../docs/LINH_THU_MO_PHONG.md");

describe("linh-thu-mo-phong: hằng số hợp đồng (mục 121 B4, #3600)", () => {
  it("lấy từ shared/src/linh-thu.ts, KHÔNG tự đặt lại", () => {
    expect(LINH_THU_LEVEL_EXP).toEqual([0, 6, 18]);
    expect(LINH_THU_FEED_DAY_CAP).toBe(2);
    expect(LINH_THU_PCT_MAX).toBe(3);
    expect(LINH_THU_LEVEL_MAX).toBe(3);
  });

  it("tổng lần cho ăn đạt cấp tối đa = exp cấp 3; ngày tối thiểu = ceil(tổng / trần ngày)", () => {
    expect(FEEDS_TO_MAX).toBe(18);
    expect(DAYS_TO_MAX).toBe(Math.ceil(FEEDS_TO_MAX / LINH_THU_FEED_DAY_CAP));
    expect(DAYS_TO_MAX).toBe(9);
  });

  it("ba perk tăng chỉ số (tu vi / rơi đồ / hồi phục), mỗi cái gắn đúng trường buff tông môn", () => {
    expect(LINH_THU_STATS.map((s) => s.id)).toEqual(["tu_vi", "roi_do", "hoi_phuc"]);
    expect(LINH_THU_STATS.map((s) => s.sectField)).toEqual(["exp", "drop", "regen"]);
    for (const s of LINH_THU_STATS) {
      expect(s.label.length).toBeGreaterThan(0);
    }
  });
});

describe("linh-thu-mo-phong: trần buff tông môn (SECT_LEVELS + trần cứng)", () => {
  it("bảng cấp + một hàng trần cứng (= SECT_BUFF_*_MAX)", () => {
    const rows = sectRows();
    expect(rows.length).toBe(SECT_LEVELS.length + 1);
    const hard = rows[rows.length - 1]!;
    expect(hard.hardCap).toBe(true);
    expect(hard.exp).toBe(SECT_BUFF_EXP_MAX);
    expect(hard.drop).toBe(SECT_BUFF_DROP_MAX);
    expect(hard.regen).toBe(SECT_BUFF_REGEN_MAX);
  });

  it("cấp 1 = không buff (hệ số 1); cấp 5 thực tế exp/drop 1.05, regen 1.15", () => {
    const l1 = sectRows().find((r) => r.level === 1)!;
    expect(l1.exp).toBe(1);
    expect(l1.drop).toBe(1);
    expect(l1.regen).toBe(1);
    const l5 = sectRows().find((r) => r.level === 5)!;
    expect(l5.exp).toBe(1.05);
    expect(l5.drop).toBe(1.05);
    expect(l5.regen).toBe(1.15);
  });
});

describe("linh-thu-mo-phong: hệ số gộp buff (nhân chồng với tông môn)", () => {
  it("linh thú cấp L = L % (1/2/3) — một mình (tông môn cấp 1)", () => {
    for (const s of LINH_THU_STATS) {
      expect(combinedMult(1, 1, s)).toBeCloseTo(1.01, 5);
      expect(combinedMult(1, 2, s)).toBeCloseTo(1.02, 5);
      expect(combinedMult(1, 3, s)).toBeCloseTo(1.03, 5);
    }
  });

  it("cộng với buff tông môn thì nhân các hệ số (theo gainExp), KHÔNG cộng %", () => {
    // tông môn cấp 5 exp = 1.05; linh thú cấp 3 = +3% → 1.05 × 1.03 = 1.0815
    const s = LINH_THU_STATS.find((x) => x.id === "tu_vi")!;
    expect(combinedMult(5, 3, s)).toBeCloseTo(1.05 * 1.03, 5);
  });

  it("hệ số KHÔNG bao giờ vượt trần cứng dù cộng linh thú (kẹp bởi gainExp/sectBuffOf)", () => {
    for (const s of LINH_THU_STATS) {
      const hard = sectRows().find((r) => r.hardCap)!;
      expect(combinedMult(hard.level, 3, s)).toBeLessThanOrEqual(hard[s.sectField] * 1.03 + 1e-9);
    }
  });

  it("timeChangePct: mult 1.082 → thời gian lên cấp giảm ~7.6% (âm = nhanh hơn)", () => {
    expect(timeChangePct(1)).toBeCloseTo(0, 5);
    expect(timeChangePct(2)).toBeCloseTo(50, 5);
    expect(timeChangePct(1.082)).toBeCloseTo((1 - 1 / 1.082) * 100, 5);
  });
});

describe("linh-thu-mo-phong: trứng sáu loài + thức ăn (đề xuất)", () => {
  it("sáu loài LT-01..06, xuống bậc tăng dần (càng hiếm càng đắt, ấp càng lâu)", () => {
    expect(EGG_PROPOSALS).toHaveLength(6);
    const ids = EGG_PROPOSALS.map((e) => e.id);
    expect(ids).toEqual(["LT-01", "LT-02", "LT-03", "LT-04", "LT-05", "LT-06"]);
    for (let i = 1; i < EGG_PROPOSALS.length; i++) {
      const e = EGG_PROPOSALS[i]!;
      const prev = EGG_PROPOSALS[i - 1]!;
      expect(e.buyLt, e.id).toBeGreaterThan(prev.buyLt);
      expect(e.hatchHours, e.id).toBeGreaterThan(prev.hatchHours);
      expect(e.realm, e.id).toBeGreaterThanOrEqual(prev.realm);
    }
    for (const e of EGG_PROPOSALS) {
      expect(e.hatchHours).toBeGreaterThanOrEqual(1);
      expect(e.hatchHours).toBeLessThanOrEqual(48); // hợp đồng LINH_THU_HATCH_HOURS_MAX
      expect(e.source.length).toBeGreaterThan(0);
      expect(e.name.length).toBeGreaterThan(0);
    }
  });

  it("thức ăn = Hồi Huyết Đan (đồ có sẵn): mua 24 / bán 6 LT; tổng 18 lần → 432 mua / 108 cơ hội", () => {
    expect(FOOD_BUY_LT).toBe(24);
    expect(FOOD_SELL_LT).toBe(6);
    expect(FEEDS_TO_MAX * FOOD_BUY_LT).toBe(432);
    expect(FEEDS_TO_MAX * FOOD_SELL_LT).toBe(108);
  });

  it("giờ săn đủ tiền mua trứng = giá / thu nhập cảnh giới phù hợp (không NaN, dương)", () => {
    for (const e of EGG_PROPOSALS) {
      const h = buyHoursAtSuitableRealm(e);
      expect(Number.isFinite(h)).toBe(true);
      expect(h).toBeGreaterThan(0);
    }
  });

  it("bốn mốc thu nhập Phàm Nhân → Trúc Cơ, ltPerHour dương", () => {
    expect(INCOME_ANCHORS.length).toBeGreaterThanOrEqual(3);
    for (const a of INCOME_ANCHORS) {
      expect(a.ltPerHour).toBeGreaterThan(0);
      expect(a.realm).toBeGreaterThanOrEqual(0);
    }
  });
});

describe("linh-thu-mo-phong: renderLinhThu", () => {
  it("đủ các mục, không NaN / undefined", () => {
    const md = renderLinhThu();
    for (const marker of [
      "# Linh thú: mô phỏng nguồn trứng",
      "## 1. Các hằng số đầu vào",
      "## 2. Trứng sáu loài",
      "## 3. Thức ăn",
      "## 4. Buff",
      "## 5. Ghi chú mô hình",
      "LT-01",
      "LT-06",
      "Hồi Huyết Đan",
      // giữ dấu tiếng Việt (chỉ chữ Hán/CJK bị cấm, dấu Việt OK)
      "ngày",
      "giờ",
    ])
      expect(md).toContain(marker);
    expect(md).not.toMatch(/NaN|undefined/);
  });
});

describe("docs/LINH_THU_MO_PHONG.md khớp bản sinh", () => {
  it("chạy linh-thu-mo-phong.ts --out <tạm> sinh ra ĐÚNG nội dung tệp tài liệu (nếu đỏ: chạy `npm run linh-thu-mo-phong -w server` rồi commit)", () => {
    const dir = mkdtempSync(path.join(tmpdir(), "tien-gioi-linh-thu-"));
    try {
      const out = path.join(dir, "LINH_THU_MO_PHONG.md");
      execFileSync(
        process.execPath,
        ["--import", "tsx", "src/balance/linh-thu-mo-phong.ts", "--out", out],
        {
          cwd: serverDir,
          stdio: "pipe",
          timeout: 60_000,
        },
      );
      const generated = readFileSync(out, "utf8");
      const committed = readFileSync(doc, "utf8");
      expect(generated.length).toBeGreaterThan(2_000);
      const g = generated.split("\n");
      const c = committed.split("\n");
      const first = g.findIndex((line, i) => line !== c[i]);
      expect(
        first === -1 && g.length === c.length
          ? "khớp"
          : `lệch ở dòng ${(first === -1 ? Math.min(g.length, c.length) : first) + 1}`,
      ).toBe("khớp");
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  }, 70_000);
});
