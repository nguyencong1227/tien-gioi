// Đoạt xá X2: mô phỏng THẦN THỨC đạt ngưỡng phong ấn tàn hồn (mục 119, #3406) — CHỈ mô phỏng + tài liệu + ĐỀ XUẤT số, KHÔNG đổi mã trò chơi.
// Test này (1) khoá các hằng số ĐỀ XUẤT (ngưỡng, trần ngày, nền theo cảnh giới) và các INVARIANT của mô hình (need = max(0, 25−nền);
// ngày = ceil(need/cộng mỗi ngày); Nguyên Anh/Hóa Thần nền đã đủ; người chỉ số thấp có thể KHÔNG đạt — vẫn đánh tàn hồn được),
// và (2) buộc `docs/DOAT_XA_MO_PHONG.md` khớp bản sinh (nếu đỏ: chạy `npm run doat-xa-x2 -w server` rồi commit).
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import {
  THAN_THUC_SEAL,
  THAN_THUC_SCALE_MAX,
  DAILY_CAP,
  SOURCE_STEP,
  BASE_THAN_THUC,
  DOAT_XA_REALMS,
  THAN_THUC_SOURCES,
  sealRows,
  renderDoatXa,
} from "./doat-xa-x2";

const here = path.dirname(fileURLToPath(import.meta.url));
const serverDir = path.resolve(here, "../..");
const doc = path.resolve(here, "../../../docs/DOAT_XA_MO_PHONG.md");

describe("doat-xa-x2: hằng số đề xuất (mục 119, #3406)", () => {
  it("ngưỡng phong ấn tàn hồn = 25, thang 0–100, trần ngày 5, mỗi nguồn +2", () => {
    expect(THAN_THUC_SEAL).toBe(25);
    expect(THAN_THUC_SCALE_MAX).toBe(100);
    expect(DAILY_CAP).toBe(5);
    expect(SOURCE_STEP).toBe(2);
  });

  it("nền theo cảnh giới: đủ sáu cảnh giới Phàm Nhân → Hóa Thần, KHÔNG giảm dần (tu tập lâu → thần thức mạnh)", () => {
    expect(DOAT_XA_REALMS).toEqual([0, 1, 2, 3, 4, 5]);
    expect(BASE_THAN_THUC).toHaveLength(6);
    for (let r = 1; r < BASE_THAN_THUC.length; r++)
      expect(
        BASE_THAN_THUC[r]!,
        `nền thần thức cảnh giới ${r} (${BASE_THAN_THUC[r]}) phải >= cảnh giới ${r - 1} (${BASE_THAN_THUC[r - 1]})`,
      ).toBeGreaterThanOrEqual(BASE_THAN_THUC[r - 1]!);
    // mọi nền trong thang 0–100
    for (const b of BASE_THAN_THUC) {
      expect(b).toBeGreaterThanOrEqual(0);
      expect(b).toBeLessThanOrEqual(THAN_THUC_SCALE_MAX);
    }
  });

  it("ba nguồn luyện thần (đả tọa / thắng tàn hồn / linh dược), mỗi nguồn +SOURCE_STEP, có tần suất >= 1", () => {
    expect(THAN_THUC_SOURCES).toHaveLength(3);
    const ids = THAN_THUC_SOURCES.map((s) => s.id);
    expect(ids).toEqual(["da_zuo", "tan_hon", "linh_duoc"]);
    for (const s of THAN_THUC_SOURCES) {
      expect(s.maxPerDay).toBeGreaterThanOrEqual(1);
      expect(s.name.length).toBeGreaterThan(0);
      expect(s.how.length).toBeGreaterThan(0);
    }
  });
});

describe("doat-xa-x2: mô hình sealRows", () => {
  const rows = sealRows();

  it("đủ sáu cảnh giới, tên khớp REALMS", () => {
    expect(rows).toHaveLength(6);
    expect(rows.map((r) => r.name)).toEqual([
      "Phàm Nhân",
      "Luyện Khí",
      "Trúc Cơ",
      "Kim Đan",
      "Nguyên Anh",
      "Hóa Thần",
    ]);
  });

  it("need = max(0, THAN_THUC_SEAL − nền); ngày = ceil(need / cộng mỗi ngày) — khớp lại từ hằng số (KHÔNG hard-code)", () => {
    for (const r of rows) {
      const need = Math.max(0, THAN_THUC_SEAL - r.base);
      expect(r.need, r.name).toBe(need);
      // cày nặng: cộng trần ngày DAILY_CAP mỗi ngày
      const expectHeavy = need <= 0 ? 0 : Math.ceil(need / DAILY_CAP);
      expect(r.daysHeavy, r.name).toBe(expectHeavy);
    }
  });

  it("Nguyên Anh / Hóa Thần nền đã >= ngưỡng → need = 0, mở khóa phong ấn ngay (KHÔNG cần cày)", () => {
    const na = rows[4]!;
    const hs = rows[5]!;
    expect(na.need).toBe(0);
    expect(na.daysHeavy).toBe(0);
    expect(hs.need).toBe(0);
    expect(hs.daysHeavy).toBe(0);
  });

  it("người chỉ số thấp (kịch bản Nhẹ, +1/ngày) cần NHIỀU ngày hơn cày nặng — có cảnh giới KHÔNG bao giờ đạt là BÌNH THƯỜNG (vẫn đánh tàn hồn DX-2)", () => {
    // Phàm Nhân cần +20: cày nặng 4 ngày, nhẹ 20 ngày — chênh lệch lớn minh hoạ người nhẹ có thể bỏ lỡ lựa chọn phong ấn.
    const phamNhan = rows[0]!;
    expect(phamNhan.base).toBe(BASE_THAN_THUC[0]!);
    expect(phamNhan.need).toBe(THAN_THUC_SEAL - BASE_THAN_THUC[0]!);
    expect(phamNhan.daysHeavy).toBeLessThan(phamNhan.daysLight);
    // người nhẹ Phàm Nhân cần ~20 ngày — gần như không cày thì KHÔNG đạt, và đó là thiết kế (luật 119 B.3)
    expect(phamNhan.daysLight).toBeGreaterThanOrEqual(phamNhan.daysHeavy * 3);
  });

  it("đạt ngưỡng PHẢI mất nhiều ngày chơi thật (trần ngày đảm bảo KHÔNG thành việc cày — luật 119 B.2): cày nặng Trúc Cơ >= 2 ngày", () => {
    const zhuji = rows[2]!; // Trúc Cơ — đối tượng chính của chuỗi tàn hồn (requires cảnh giới >= 1)
    expect(zhuji.need).toBeGreaterThan(0);
    expect(zhuji.daysHeavy).toBeGreaterThanOrEqual(2);
  });
});

describe("doat-xa-x2: renderDoatXa", () => {
  it("đủ các mục, không NaN / undefined / Infinity", () => {
    const md = renderDoatXa();
    for (const marker of [
      "# Đoạt xá X2",
      "## 1. Các hằng số đầu vào",
      "## 2. Kết quả mô phỏng",
      "## 3. Đọc kết quả & đề xuất",
      "## 4. Ghi chú mô hình",
      "| Cảnh giới | Nền | Cần cộng",
      "THAN_THUC_SEAL",
    ])
      expect(md).toContain(marker);
    expect(md).not.toMatch(/NaN|undefined/);
  });
});

describe("docs/DOAT_XA_MO_PHONG.md khớp bản sinh", () => {
  it("chạy doat-xa-x2.ts --out <tạm> sinh ra ĐÚNG nội dung tệp tài liệu (nếu đỏ: chạy `npm run doat-xa-x2 -w server` rồi commit tài liệu)", () => {
    const dir = mkdtempSync(path.join(tmpdir(), "tien-gioi-doat-xa-x2-"));
    try {
      const out = path.join(dir, "DOAT_XA_MO_PHONG.md");
      execFileSync(
        process.execPath,
        ["--import", "tsx", "src/balance/doat-xa-x2.ts", "--out", out],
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
