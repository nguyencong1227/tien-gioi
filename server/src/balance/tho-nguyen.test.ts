// Đo số giờ ở NGOÀI TRẤN mỗi cảnh giới cho thọ nguyên (mục 118, #3340) — CHỈ đo + tài liệu, KHÔNG đổi mã trò chơi.
// Test này (1) khoá các con số đo được (giờ ngoài trấn, tốc độ trôi) trong dải hợp lý để phát hiện hồi quy mô hình,
// và (2) buộc `docs/THO_NGUYEN_SO_DO.md` khớp bản sinh (nếu đỏ: chạy `npm run tho-nguyen -w server` rồi commit).
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import {
  THO_NGUYEN_MAX_AGE,
  THO_NGUYEN_REALMS,
  ageRateRows,
  incrementalAge,
  thoNguyenHours,
  renderThoNguyen,
} from "./tho-nguyen";

const here = path.dirname(fileURLToPath(import.meta.url));
const serverDir = path.resolve(here, "../..");
const doc = path.resolve(here, "../../../docs/THO_NGUYEN_SO_DO.md");

/** Trùng `breakthroughChance` của `shared/src/realms.ts` — dùng trong test để đối chiếu. */
const breakthroughOf = (realm: number) => Math.max(0.15, 0.85 - realm * 0.08);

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

  it("Phàm Nhân suy biến: ~0 giờ ngoài trấn → người mới KHÔNG chết già ở Phàm Nhân (trả lời thẳng mục 118)", () => {
    expect(hours[0]!.averageHours).toBeLessThan(0.05);
    expect(hours[0]!.optimalHours).toBeLessThan(0.05);
  });

  it("xác suất đột phá khớp breakthroughChance của shared/src/realms.ts (không bịa)", () => {
    for (const h of hours) expect(h.breakthrough, h.name).toBeCloseTo(breakthroughOf(h.realm), 10);
    // giảm dần theo cảnh giới, sàn 0,15
    for (let r = 1; r < hours.length; r++)
      expect(hours[r]!.breakthrough).toBeLessThanOrEqual(hours[r - 1]!.breakthrough + 1e-9);
    expect(hours.at(-1)!.breakthrough).toBeGreaterThanOrEqual(0.15);
  });

  it("tuổi tích luỹ: phần thọ tăng thêm cộng lại đúng trần cuối; mốc trước Phàm Nhân = 0", () => {
    expect(incrementalAge(0)).toBe(THO_NGUYEN_MAX_AGE[0]!);
    expect(incrementalAge(5)!).toBe(THO_NGUYEN_MAX_AGE[5]! - THO_NGUYEN_MAX_AGE[4]!);
    const total = THO_NGUYEN_REALMS.reduce<number>((n, r) => n + incrementalAge(r), 0);
    expect(total).toBe(THO_NGUYEN_MAX_AGE[THO_NGUYEN_MAX_AGE.length - 1]!);
  });

  it("tốc độ trôi (năm tuổi/giờ chơi theo phần tăng) KHÔNG hằng — dải ~4 lần, nên KHÔNG có một hằng số toàn cục cho 3× biên độ đều", () => {
    const rates = ageRateRows();
    const byAdded = rates.map((r) => r.rateByAddedAge);
    const min = Math.min(...byAdded);
    const max = Math.max(...byAdded);
    // Dải số thật ~23 (Kim Đan) tới ~99 (Hóa Thần): chênh >= 3 lần → khẳng định kết luận tài liệu
    expect(max / min).toBeGreaterThanOrEqual(3);
    // Cách theo trần cảnh giới cho số rất khác cách theo phần tăng (tuổi tích luỹ) — không thể là một hằng số cố định
    const byMax = rates.map((r) => r.rateByMaxAge);
    expect(Math.max(...byMax) / Math.min(...byMax)).toBeGreaterThan(10);
    // Mọi hàng đều dương, hữu hạn
    for (const r of rates) {
      expect(Number.isFinite(r.rateByAddedAge)).toBe(true);
      expect(r.rateByAddedAge).toBeGreaterThan(0);
    }
  });

  it("renderThoNguyen: đủ hai bảng, không NaN / undefined / ký tự thừa", () => {
    const md = renderThoNguyen();
    for (const marker of [
      "# Thọ nguyên",
      "## 1. Con số đo được",
      "## 2. Tốc độ trôi đề xuất",
      "## 3. Ghi chú mô hình",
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
