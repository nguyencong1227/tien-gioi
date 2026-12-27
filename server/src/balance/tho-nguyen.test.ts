// Đo số giờ ở NGOÀI TRẤN mỗi cảnh giới cho thọ nguyên (mục 118, #3340) — CHỈ đo + tài liệu, KHÔNG đổi mã trò chơi.
// Test này (1) khoá các con số đo được (giờ ngoài trấn, tốc độ trôi, sàn, tuổi tích luỹ) trong dải hợp lý để phát hiện hồi quy mô hình,
// và (2) buộc `docs/THO_NGUYEN_SO_DO.md` khớp bản sinh (nếu đỏ: chạy `npm run tho-nguyen -w server` rồi commit).
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { breakthroughChance } from "@tien-gioi/shared";
import {
  THO_NGUYEN_MAX_AGE,
  THO_NGUYEN_REALMS,
  START_AGE,
  HOUR_FLOOR,
  ageRateRows,
  incrementalAge,
  thoNguyenHours,
  cumulativeRows,
  bestGlobalRate,
  renderThoNguyen,
} from "./tho-nguyen";

const here = path.dirname(fileURLToPath(import.meta.url));
const serverDir = path.resolve(here, "../..");
const doc = path.resolve(here, "../../../docs/THO_NGUYEN_SO_DO.md");

describe("tho-nguyen: số giờ ngoài trấn mỗi cảnh giới (mục 118)", () => {
  const hours = thoNguyenHours();

  it("đủ sáu cảnh giới Phàm Nhân → Hóa Thần, tên khớp REALMS", () => {
    expect(THO_NGUYEN_REALMS).toEqual([0, 1, 2, 3, 4, 5]);
    expect(hours).toHaveLength(6);
    expect(hours.map((h) => h.name)).toEqual([
      "Phàm Nhân",
      "Luyện Khí",
      "Trúc Cơ",
      "Kim Đan",
      "Nguyên Anh",
      "Hóa Thần",
    ]);
  });

  it("giờ ngoài trấn hữu hạn, không âm; tối ưu KHÔNG chậm hơn người thường (Dư âm + bãi tốt)", () => {
    for (const h of hours) {
      expect(Number.isFinite(h.optimalHours)).toBe(true);
      expect(Number.isFinite(h.averageHours)).toBe(true);
      expect(h.optimalHours).toBeGreaterThanOrEqual(0);
      expect(h.averageHours).toBeGreaterThanOrEqual(0);
      // expMult 2,0 + bãi tốt phải nhanh hơn hoặc bằng lần đầu bãi mới
      expect(h.optimalHours, h.name).toBeLessThanOrEqual(h.averageHours + 1e-9);
    }
  });

  it("xác suất đột phá lấy thẳng từ breakthroughChance của shared (import, KHÔNG chép công thức)", () => {
    for (const h of hours)
      expect(h.breakthrough, h.name).toBeCloseTo(breakthroughChance(h.realm), 10);
    // giảm dần theo cảnh giới, sàn 0,15
    for (let r = 1; r < hours.length; r++)
      expect(hours[r]!.breakthrough).toBeLessThanOrEqual(hours[r - 1]!.breakthrough + 1e-9);
    expect(hours.at(-1)!.breakthrough).toBeGreaterThanOrEqual(0.15);
  });

  it("tuổi tích luỹ: phần thọ tăng thêm = Thọ_r − Thọ_{r−1} (Thọ_{−1} = START_AGE); Phàm Nhân = 54, tổng = Thọ_5 − START_AGE", () => {
    expect(START_AGE).toBe(16);
    // Phàm Nhân = 70 − 16 = 54 (KHÔNG phải 70 — tuổi tích luỹ, mốc trước Phàm Nhân = START_AGE)
    expect(incrementalAge(0)).toBe(THO_NGUYEN_MAX_AGE[0]! - START_AGE);
    expect(incrementalAge(1)).toBe(THO_NGUYEN_MAX_AGE[1]! - THO_NGUYEN_MAX_AGE[0]!); // 120 − 70 = 50
    expect(incrementalAge(5)).toBe(THO_NGUYEN_MAX_AGE[5]! - THO_NGUYEN_MAX_AGE[4]!); // 2200 − 1100 = 1100
    const total = THO_NGUYEN_REALMS.reduce<number>((n, r) => n + incrementalAge(r), 0);
    // Tổng phần tăng = Thọ_5 − START_AGE = 2200 − 16 = 2184 (KHÔNG phải 2200)
    expect(total).toBe(THO_NGUYEN_MAX_AGE[THO_NGUYEN_MAX_AGE.length - 1]! - START_AGE);
  });

  it("sàn giờ (mục 2.3): Phàm Nhân 30h, Luyện Khí 20h; hai cảnh giới đầu phút/năm CÓ sàn > KHÔNG sàn", () => {
    expect(HOUR_FLOOR).toEqual([30, 20, 0, 0, 0, 0]);
    const rates = ageRateRows();
    for (const r of rates) {
      expect(Number.isFinite(r.minutesPerYearFloored)).toBe(true);
      expect(Number.isFinite(r.minutesPerYearUnfloored)).toBe(true);
      // max(3H, sàn) >= 3H luôn → phút/năm CÓ sàn >= KHÔNG sàn
      expect(r.minutesPerYearFloored, r.name).toBeGreaterThanOrEqual(
        r.minutesPerYearUnfloored - 1e-9,
      );
    }
    // sàn BIND cho hai cảnh giới đầu: phút/năm CÓ sàn lớn hơn hẳn KHÔNG sàn (tránh giết người mới)
    for (const r of rates.slice(0, 2))
      expect(r.minutesPerYearFloored, r.name).toBeGreaterThan(r.minutesPerYearUnfloored + 1e-9);
    // cảnh giới sau sàn = 0 → hai cột trùng
    for (const r of rates.slice(2))
      expect(r.minutesPerYearFloored, r.name).toBeCloseTo(r.minutesPerYearUnfloored, 9);
    // Phàm Nhân CÓ thể chết già nếu đứng treo máy ngoài trấn: hết phần tăng 54 năm theo giờ chơi
    // → phút/năm CÓ sàn > 0 (tuổi trôi dù chưa đột phá), KHÔNG phải ~0 như khi KHÔNG sàn
    const phamNhan = rates[0]!;
    expect(phamNhan.minutesPerYearFloored).toBeGreaterThan(0);
    expect(phamNhan.minutesPerYearUnfloored).toBeLessThan(phamNhan.minutesPerYearFloored);
  });

  it("tốc độ chung lớn nhất ≈ 38 năm/giờ, chặt nhất ở Kim Đan, MỌI cảnh giới còn >= 3 lần cần và KHÔNG chết già trước đột phá", () => {
    const rate = bestGlobalRate();
    expect(rate, "bestGlobalRate hữu hạn").toBeGreaterThan(0);
    expect(rate, "bestGlobalRate ≈ 38").toBeGreaterThan(30);
    expect(rate).toBeLessThan(45);
    const cum = cumulativeRows(rate);
    expect(cum).toHaveLength(6);
    // chặt nhất (gấp lần cần nhỏ nhất) là Kim Đan — ràng buộc quyết định tốc độ chung
    const tightest = cum.reduce((a, b) => (b.marginTimes < a.marginTimes ? b : a));
    expect(tightest.realm, `chặt nhất ở ${tightest.name}`).toBe(3);
    for (const c of cum) {
      // mục 118: còn >= 3 lần thời gian cần để lên cảnh giới kế
      expect(c.marginTimes, c.name).toBeGreaterThanOrEqual(3 - 1e-9);
      // tuổi lúc đột phá KHÔNG vượt trần cảnh giới → KHÔNG chết già trước khi đột phá
      expect(Number.isFinite(c.ageAtBreakthrough)).toBe(true);
      expect(c.ageAtBreakthrough, c.name).toBeLessThanOrEqual(c.maxAge + 1e-9);
    }
  });

  it("renderThoNguyen: đủ năm mục, không NaN / undefined / ký tự thừa", () => {
    const md = renderThoNguyen();
    for (const marker of [
      "# Thọ nguyên",
      "## 1. Con số đo được",
      "## 2. Tốc độ trôi (công thức mục 2.3, CÓ sàn)",
      "## 3. Một tốc độ chung cho mọi cảnh giới (bảng tích luỹ)",
      "## 4. Về hai cách tính ngân sách thọ",
      "## 5. Ghi chú mô hình",
      "| Cảnh giới | Nguồn tu vi",
      "| Thọ tối đa (năm)",
    ])
      expect(md).toContain(marker);
    expect(md).not.toMatch(/NaN|undefined|Infinity/);
  });
});

describe("docs/THO_NGUYEN_SO_DO.md khớp bản sinh", () => {
  it("chạy tho-nguyen.ts --out <tạm> sinh ra ĐÚNG nội dung tệp tài liệu (nếu đỏ: chạy `npm run tho-nguyen -w server` rồi commit tài liệu)", () => {
    const dir = mkdtempSync(path.join(tmpdir(), "tien-gioi-tho-nguyen-"));
    try {
      const out = path.join(dir, "THO_NGUYEN_SO_DO.md");
      execFileSync(
        process.execPath,
        ["--import", "tsx", "src/balance/tho-nguyen.ts", "--out", out],
        {
          cwd: serverDir,
          stdio: "pipe",
          // mô hình chỉ chạy simulate vài lần, nhanh hơn can-bang nhiều; trần 120 s đủ
          timeout: 120_000,
        },
      );
      const generated = readFileSync(out, "utf8");
      const committed = readFileSync(doc, "utf8");
      expect(generated.length).toBeGreaterThan(3_000);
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
  }, 130_000);
});
