import { describe, expect, it } from "vitest";
// @ts-expect-error mô-đun .mjs không có kiểu
import { HIDDEN_CODES, HIDDEN_GROUPS } from "./ma-an.mjs";

/** Dải mã kỳ vọng từ một nhóm (kiểu CD-01..CD-27), để đối chiếu việc mở rộng. */
const dải = (tien_to: string, tu: number, den: number) =>
  Array.from({ length: den - tu + 1 }, (_, i) => `${tien_to}-${String(tu + i).padStart(2, "0")}`);

describe("danh sách mã ẩn (mục 123)", () => {
  it("mở rộng đúng 58 mã: CD-01..27, HAI-04..19, KC-07..21", () => {
    const kyVong = [...dải("CD", 1, 27), ...dải("HAI", 4, 19), ...dải("KC", 7, 21)];
    expect(kyVong).toHaveLength(58);
    expect([...HIDDEN_CODES].sort()).toEqual(kyVong.sort());
    expect(HIDDEN_CODES.size).toBe(58);
  });

  it("số thứ tự viết 2 chữ (CD-01 chứ không CD-1) và dải liên tục không thiếu", () => {
    for (const ma of ["CD-01", "CD-09", "CD-27", "HAI-04", "HAI-19", "KC-07", "KC-21"])
      expect(HIDDEN_CODES.has(ma), ma).toBe(true);
    // KHÔNG ẩn KC-01..06 và KC-22 (vẫn cần duyệt): chỉ KC-07..21
    for (const ma of ["KC-01", "KC-06", "KC-22", "HAI-03", "CD-00"])
      expect(HIDDEN_CODES.has(ma), ma).toBe(false);
  });

  it("mỗi nhóm có lý do (ly_do) và phạm vi hợp lệ", () => {
    expect(HIDDEN_GROUPS).toHaveLength(3);
    for (const g of HIDDEN_GROUPS) {
      expect(typeof g.ten).toBe("string");
      expect(g.ten.length).toBeGreaterThan(0);
      expect(g.tien_to.length).toBeGreaterThan(0);
      expect(Number.isInteger(g.tu) && Number.isInteger(g.den)).toBe(true);
      expect(g.den, g.ten).toBeGreaterThanOrEqual(g.tu);
      expect(String(g.ly_do).trim().length, g.ten).toBeGreaterThan(0); // có lý do từng nhóm
    }
  });

  it("KHÔNG trùng mã giữa các nhóm (mỗi mã ẩn đúng một lần)", () => {
    const tatCa = HIDDEN_GROUPS.flatMap((g) =>
      Array.from(
        { length: g.den - g.tu + 1 },
        (_, i) => `${g.tien_to}-${String(g.tu + i).padStart(2, "0")}`,
      ),
    );
    expect(new Set(tatCa).size).toBe(tatCa.length);
  });

  it("đóng băng: KHÔNG sửa đổi được danh sách ẩn", () => {
    expect(Object.isFrozen(HIDDEN_CODES)).toBe(true);
    expect(Object.isFrozen(HIDDEN_GROUPS)).toBe(true);
  });
});
