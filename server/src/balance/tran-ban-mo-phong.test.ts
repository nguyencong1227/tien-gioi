// Trận bàn: mô phỏng phí / nguyên liệu / lợi ích (mục 121 B5, #3611) — CHỈ mô phỏng + tài liệu + ĐÁNH GIÁ, KHÔNG đổi mã trò chơi.
// Test này (1) khoá hằng số hợp đồng `shared/src/tran-phap.ts` + `recipes.ts` (phí / pct / nguyên liệu), (2) buộc các INVARIANT
// của mô hình (giờ cày boss cần đội, hệ số lợi ích 5/10/30 %), và (3) buộc `docs/TRAN_BAN_MO_PHONG.md` khớp bản sinh
// (nếu đỏ: chạy `npm run tran-ban-mo-phong -w server` rồi commit).
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { ITEM_VALUE, TRAN_BAN_RECIPES, TRAN_PHAP } from "@tien-gioi/shared";
import {
  ERA_REALM,
  TRAN_BAN_COSTS,
  craftCost,
  gatherHours,
  bestSoloIncome,
  expTimeMult,
  expTimeSavedPct,
  hoTranDangerRelax,
  khonTranSlow,
  tuLinhPathSavingMinutes,
  groupMultiplier,
  ACTIVE_SEC,
  renderTranBan,
} from "./tran-ban-mo-phong";

const here = path.dirname(fileURLToPath(import.meta.url));
const serverDir = path.resolve(here, "../..");
const doc = path.resolve(here, "../../../docs/TRAN_BAN_MO_PHONG.md");

const byId = (id: string) => TRAN_PHAP.find((d) => d.id === id)!;
const recipeOf = (itemId: string) => TRAN_BAN_RECIPES.find((r) => r.output.itemId === itemId)!;

describe("tran-ban-mo-phong: hằng số hợp đồng (mục 121 B5, #3611)", () => {
  it("ba trận, pct 5/10/30, durationS 300 (khớp TRAN_PHAP)", () => {
    expect(TRAN_PHAP.map((d) => d.id)).toEqual(["tu_linh", "ho_tran", "khon_tran"]);
    expect(byId("tu_linh").pct).toBe(5);
    expect(byId("ho_tran").pct).toBe(10);
    expect(byId("khon_tran").pct).toBe(30);
    for (const d of TRAN_PHAP) expect(d.durationS).toBe(300);
    expect(ACTIVE_SEC).toBe(300);
  });

  it("phí coin 800/1500/2000 trong công thức (KHÔNG đổi nếu không có lý do)", () => {
    expect(recipeOf("tran_ban_tu_linh").coin).toBe(800);
    expect(recipeOf("tran_ban_ho_tran").coin).toBe(1500);
    expect(recipeOf("tran_ban_khon_tran").coin).toBe(2000);
  });

  it("thời kỳ cày: Tụ Linh ở Luyện Khí, Hộ/Khốn ở Trúc Cơ", () => {
    expect(ERA_REALM.tu_linh).toBe(1);
    expect(ERA_REALM.ho_tran).toBe(2);
    expect(ERA_REALM.khon_tran).toBe(2);
  });
});

describe("tran-ban-mo-phong: phí + nguyên liệu (đo từ shared/)", () => {
  it("giá trị nguyên liệu = tổng (ITEM_VALUE × qty) — khớp tay", () => {
    // tu_linh: long_tho×6 (2) + nanh_soi×6 (4) = 12 + 24 = 36
    // ho_tran: da_ho×6 (18) + vay_mang×4 (120) = 108 + 480 = 588
    // khon_tran: vay_mang×6 (120) + da_ho×6 (18) = 720 + 108 = 828
    for (const d of TRAN_PHAP) {
      const recipe = recipeOf(d.itemId);
      const matValue = recipe.inputs.reduce((s, i) => s + (ITEM_VALUE[i.itemId] ?? 0) * i.qty, 0);
      expect(craftCost(d).matValue).toBe(matValue);
    }
    expect(TRAN_BAN_COSTS.find((c) => c.id === "tu_linh")!.matValue).toBe(36);
    expect(TRAN_BAN_COSTS.find((c) => c.id === "ho_tran")!.matValue).toBe(588);
    expect(TRAN_BAN_COSTS.find((c) => c.id === "khon_tran")!.matValue).toBe(828);
  });

  it("phí coin chiếm phần lớn tổng chi (nguyên liệu là rào nhẹ)", () => {
    for (const c of TRAN_BAN_COSTS) {
      expect(c.coin).toBeGreaterThan(c.matValue);
      expect(c.totalLt).toBe(c.coin + c.matValue);
    }
  });

  it("giờ thu nhập đủ phí = coin / thu nhập tốt nhất thời kỳ (dương, hữu hạn)", () => {
    for (const c of TRAN_BAN_COSTS) {
      const income = bestSoloIncome(ERA_REALM[c.id]!);
      expect(income).toBeGreaterThan(0);
      expect(c.coinHours).toBeCloseTo(c.coin / income, 8);
      expect(Number.isFinite(c.coinHours)).toBe(true);
    }
  });

  it("giờ cày nguyên liệu dương, hữu hạn cho mọi món", () => {
    for (const d of TRAN_PHAP) {
      expect(craftCost(d).matHours).toBeGreaterThan(0);
      expect(Number.isFinite(craftCost(d).matHours)).toBe(true);
    }
  });

  it("phí tăng dần theo sức mạnh: Tụ Linh < Hộ Trận < Khốn Trận", () => {
    const coin = TRAN_BAN_COSTS.map((c) => c.coin);
    expect(coin[0]).toBeLessThan(coin[1]!);
    expect(coin[1]!).toBeLessThan(coin[2]!);
  });
});

describe("tran-ban-mo-phong: giờ cày nguyên liệu + quái boss cần đội", () => {
  it("nguyên liệu thường cày ĐƠN (party 1): lông thỏ / nanh sói / da hổ", () => {
    expect(gatherHours("long_tho", 6, 1).party).toBe(1);
    expect(gatherHours("nanh_soi", 6, 1).party).toBe(1);
    expect(gatherHours("da_ho", 6, 2).party).toBe(1);
  });

  it("vảy mãng (Xích Mãng trùm) KHÔNG an toàn đơn → phải đội 2+", () => {
    const g = gatherHours("vay_mang", 6, 2);
    expect(g.party).toBeGreaterThanOrEqual(2);
    expect(Number.isFinite(g.hours)).toBe(true);
    expect(g.hours).toBeGreaterThan(0);
  });
});

describe("tran-ban-mo-phong: lợi ích 5/10/30 %", () => {
  it("Tụ Linh +5%: thời gian nhân 1/1.05, tiết kiệm ~4.76%", () => {
    expect(expTimeMult(5)).toBeCloseTo(1 / 1.05, 8);
    expect(expTimeSavedPct(5)).toBeCloseTo((1 - 1 / 1.05) * 100, 8);
  });

  it("Hộ Trận -10%: ngưỡng nguy hiểm nới 1/0.9 ≈ 1.111×", () => {
    expect(hoTranDangerRelax(10)).toBeCloseTo(1 / 0.9, 8);
  });

  it("Khốn Trận -30%: quái chậm còn 0.7 tốc độ", () => {
    expect(khonTranSlow(30)).toBeCloseTo(0.7, 8);
  });

  it("giới trên Tụ Linh = phút đường × %tiết kiệm; nhóm nhân số người hưởng", () => {
    expect(tuLinhPathSavingMinutes(100)).toBeCloseTo((100 * expTimeSavedPct(5)) / 100, 8);
    expect(groupMultiplier(5)).toBe(5);
    expect(groupMultiplier(0)).toBe(1); // ít nhất chủ trận
  });
});

describe("tran-ban-mo-phong: renderTranBan", () => {
  it("đủ các mục, không NaN / undefined", () => {
    const md = renderTranBan();
    for (const marker of [
      "# Trận bàn: mô phỏng phí",
      "## 1. Phí + nguyên liệu",
      "## 2. Lợi ích 5 / 10 / 30 %",
      "## 3. Đánh giá + chốt số",
      "## 4. Ghi chú mô hình",
      "Tụ Linh Trận",
      "Hộ Trận",
      "Khốn Trận",
      "Xích Mãng",
      "giữ nguyên phí",
      // giữ dấu tiếng Việt (chỉ chữ Hán/CJK bị cấm, dấu Việt OK)
      "phút",
      "nguyên liệu",
    ])
      expect(md).toContain(marker);
    expect(md).not.toMatch(/NaN|undefined/);
  });
});

describe("docs/TRAN_BAN_MO_PHONG.md khớp bản sinh", () => {
  it("chạy tran-ban-mo-phong.ts --out <tạm> sinh ra ĐÚNG nội dung tệp tài liệu (nếu đỏ: chạy `npm run tran-ban-mo-phong -w server` rồi commit)", () => {
    const dir = mkdtempSync(path.join(tmpdir(), "tien-gioi-tran-ban-"));
    try {
      const out = path.join(dir, "TRAN_BAN_MO_PHONG.md");
      execFileSync(
        process.execPath,
        ["--import", "tsx", "src/balance/tran-ban-mo-phong.ts", "--out", out],
        { cwd: serverDir, stdio: "pipe", timeout: 60_000 },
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
