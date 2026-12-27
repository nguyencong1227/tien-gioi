import { describe, expect, it } from "vitest";
import {
  START_AGE,
  THO_FLOOR_HOURS,
  THO_H_HOURS_TMP,
  THO_MAX_AGE,
  ageFromMy,
  greyLevelOf,
  thoMaxAgeOf,
  thoMinutesPerYear,
} from "./tho-nguyen";
// Import qua barrel `./index` (không phải thẳng `./tho-nguyen`) để giữ `export * from "./tho-nguyen"` trong index.ts — server (lát 2) / client (lát 3) dùng cách này.
import { START_AGE as START_AGE_FROM_INDEX, thoMaxAgeOf as thoMaxAgeOfFromIndex } from "./index";

describe("thoMaxAgeOf", () => {
  it("khớp bảng thọ mục 1 [CHỐT] từng cảnh giới 0-5", () => {
    // 0 Phàm Nhân, 1 Luyện Khí, 2 Trúc Cơ, 3 Kim Đan, 4 Nguyên Anh, 5 Hóa Thần
    expect(THO_MAX_AGE).toEqual([70, 120, 280, 550, 1100, 2200]);
    expect(thoMaxAgeOf(0)).toBe(70);
    expect(thoMaxAgeOf(1)).toBe(120);
    expect(thoMaxAgeOf(2)).toBe(280);
    expect(thoMaxAgeOf(3)).toBe(550);
    expect(thoMaxAgeOf(4)).toBe(1100);
    expect(thoMaxAgeOf(5)).toBe(2200);
  });

  it("Luyện Hư trở lên (chỉ số >= 6) KHÔNG có thọ tối đa", () => {
    expect(thoMaxAgeOf(6)).toBeUndefined(); // Luyện Hư
    expect(thoMaxAgeOf(7)).toBeUndefined(); // Hợp Thể
    expect(thoMaxAgeOf(9)).toBeUndefined(); // Độ Kiếp
  });

  it("ngoài bảng / âm trả undefined (không tin chỉ số rác)", () => {
    expect(thoMaxAgeOf(-1)).toBeUndefined();
    expect(thoMaxAgeOf(100)).toBeUndefined();
  });
});

describe("ageFromMy", () => {
  it("bắt đầu từ START_AGE = 16 khi chưa trôi tuổi", () => {
    expect(START_AGE).toBe(16);
    expect(ageFromMy(0)).toBe(16);
  });

  it("cộng floor(ageMy / 1000), cụt xuống nguyên", () => {
    expect(ageFromMy(1000)).toBe(17);
    expect(ageFromMy(999)).toBe(16); // chưa đủ một phần nghìn năm
    expect(ageFromMy(2500)).toBe(18); // floor(2.5) = 2
    expect(ageFromMy(5000)).toBe(21);
  });
});

describe("thoMinutesPerYear", () => {
  it("công thức mục 2.3: max(3×H_r, SÀN_r) × 60 / (Thọ_r − Thọ_{r-1})", () => {
    // Phàm Nhân (r=0): max(3×1, 30) × 60 / (70 − 16) = 30×60/54
    expect(thoMinutesPerYear(0)).toBeCloseTo((30 * 60) / 54, 6);
    // Luyện Khí (r=1): max(3×2, 20) × 60 / (120 − 70) = 20×60/50 = 24
    expect(thoMinutesPerYear(1)).toBe((20 * 60) / 50);
    // Trúc Cơ (r=2): sàn vắng → 3×8=24; 24×60 / (280 − 120) = 1440/160 = 9
    expect(thoMinutesPerYear(2)).toBe((24 * 60) / 160);
  });

  it("SÀN_r chặn tuổi người mới trôi quá nhanh (Phàm Nhân lấy sàn 30, không phải 3×H_r=3)", () => {
    // Nếu bỏ sàn: 3×1×60/54 = 3.33 phút/năm; có sàn: 30×60/54 = 33.33 phút/năm.
    const withFloor = thoMinutesPerYear(0);
    const withoutFloor = (3 * THO_H_HOURS_TMP[0] * 60) / (THO_MAX_AGE[0] - START_AGE);
    expect(withFloor).toBeGreaterThan(withoutFloor);
    expect(withFloor).toBeCloseTo((THO_FLOOR_HOURS[0] * 60) / (THO_MAX_AGE[0] - START_AGE), 6);
  });

  it("Luyện Hư trở lên không cần tốc độ (undefined); âm / ngoài bảng cũng undefined", () => {
    expect(thoMinutesPerYear(6)).toBeUndefined();
    expect(thoMinutesPerYear(9)).toBeUndefined();
    expect(thoMinutesPerYear(-1)).toBeUndefined();
  });

  it("mọi cảnh giới có thọ đều cho phút/năm dương hữu hạn", () => {
    for (let r = 0; r < THO_MAX_AGE.length; r++) {
      const m = thoMinutesPerYear(r);
      expect(m).toBeDefined();
      expect(Number.isFinite(m)).toBe(true);
      expect((m as number) > 0).toBe(true);
    }
  });

  it("mọi cảnh giới có thọ đều có H_r > 0; bảng H_r dài bằng bảng thọ (tránh phút/năm = 0 → tuổi trôi vô hạn)", () => {
    // Độ dài hai bảng bằng nhau: mọi cảnh giới có thọ tối đa đều có H_r tương ứng.
    expect(THO_H_HOURS_TMP.length).toBe(THO_MAX_AGE.length);
    // Mọi H_r > 0: nếu bằng 0 và không sàn thì thoMinutesPerYear trả 0 phút/năm (chia cho nó ở lát 2 → vô hạn).
    THO_H_HOURS_TMP.forEach((h, r) => {
      expect(h > 0).toBe(true);
      expect(thoMinutesPerYear(r)).not.toBe(0);
    });
  });
});

describe("greyLevelOf", () => {
  it("ngưỡng tóc bạc mục 2.5: <60%→0, ≥60%→1, ≥75%→2, ≥90%→3", () => {
    // Phàm Nhân max 70
    expect(greyLevelOf(41, 0)).toBe(0); // 41/70 = 0.586 < 0.6
    expect(greyLevelOf(42, 0)).toBe(1); // 42/70 = 0.60 đúng ngưỡng 60%
    expect(greyLevelOf(52, 0)).toBe(1); // 52/70 = 0.743 < 0.75
    expect(greyLevelOf(53, 0)).toBe(2); // 53/70 = 0.757 ≥ 0.75
    expect(greyLevelOf(62, 0)).toBe(2); // 62/70 = 0.886 < 0.9
    expect(greyLevelOf(63, 0)).toBe(3); // 63/70 = 0.90 đúng ngưỡng 90%
    expect(greyLevelOf(69, 0)).toBe(3); // gần thọ tối đa
  });

  it("ngưỡng 75% / 90% tại cảnh giới khác (max chẵn để đúng biên)", () => {
    // Luyện Khí max 120: 90/120 = 0.75 → 2; 108/120 = 0.90 → 3
    expect(greyLevelOf(89, 1)).toBe(1); // 89/120 = 0.742 < 0.75
    expect(greyLevelOf(90, 1)).toBe(2);
    expect(greyLevelOf(107, 1)).toBe(2); // 107/120 = 0.892 < 0.9
    expect(greyLevelOf(108, 1)).toBe(3);
  });

  it("lên cảnh giới thì tóc đen lại (tỉ số giảm → mức giảm)", () => {
    // Cùng tuổi 60: Phàm Nhân 60/70 = 0.857 → mức 2; Trúc Cơ 60/280 = 0.214 → mức 0
    expect(greyLevelOf(60, 0)).toBe(2);
    expect(greyLevelOf(60, 2)).toBe(0);
    // Cùng tuổi 200: Trúc Cơ 200/280 = 0.714 → 1; Kim Đan 200/550 = 0.364 → 0
    expect(greyLevelOf(200, 2)).toBe(1);
    expect(greyLevelOf(200, 3)).toBe(0);
  });

  it("Luyện Hư trở lên luôn mức 0 (hiện tuổi, không thọ, không bạc)", () => {
    expect(greyLevelOf(0, 6)).toBe(0);
    expect(greyLevelOf(9999, 6)).toBe(0);
    expect(greyLevelOf(9999, 9)).toBe(0);
  });

  it("tuổi 0 hoặc vượt thọ vẫn cho mức hợp lệ (không âm, ≤3)", () => {
    expect(greyLevelOf(0, 0)).toBe(0);
    expect(greyLevelOf(70, 0)).toBe(3); // đúng thọ tối đa
    expect(greyLevelOf(100, 0)).toBe(3); // vượt thọ vẫn chỉ mức cao nhất
  });
});

describe("export qua shared/src/index.ts (barrel)", () => {
  it("module tho-nguyen được xuất để server / client import qua @tien-gioi/shared", () => {
    // Giữ `export * from "./tho-nguyen"` trong index.ts: thiếu thì lát 2 / lát 3 import thất bại.
    expect(START_AGE_FROM_INDEX).toBe(16);
    expect(thoMaxAgeOfFromIndex(0)).toBe(70);
    expect(thoMaxAgeOfFromIndex(6)).toBeUndefined();
  });
});
