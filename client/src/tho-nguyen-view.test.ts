import { describe, expect, it } from "vitest";
import { type LifeInfo } from "@tien-gioi/shared";
import { LIFE_NOTE, lifeLines, sanitizeLifeInfo } from "./tho-nguyen-view";

describe("sanitizeLifeInfo — dọn tin nhắn riêng thọ nguyên (không tin client)", () => {
  it("đối tượng hợp lệ → LifeInfo", () => {
    expect(sanitizeLifeInfo({ age: 42, max: 550, stage: 2 })).toEqual({
      age: 42,
      max: 550,
      stage: 2,
    });
  });

  it("max = null hợp lệ (Luyện Hư trở lên không chết già)", () => {
    expect(sanitizeLifeInfo({ age: 300, max: null, stage: 0 })).toEqual({
      age: 300,
      max: null,
      stage: 0,
    });
  });

  it("null / không phải đối tượng → null (không hiện gì)", () => {
    expect(sanitizeLifeInfo(null)).toBeNull();
    expect(sanitizeLifeInfo(undefined)).toBeNull();
    expect(sanitizeLifeInfo(42)).toBeNull();
    expect(sanitizeLifeInfo("x")).toBeNull();
  });

  it("thiếu / sai kiểu age → null", () => {
    expect(sanitizeLifeInfo({ max: 550, stage: 0 })).toBeNull();
    expect(sanitizeLifeInfo({ age: "42", max: 550, stage: 0 })).toBeNull();
    expect(sanitizeLifeInfo({ age: Number.POSITIVE_INFINITY, max: 550, stage: 0 })).toBeNull();
    expect(sanitizeLifeInfo({ age: Number.NaN, max: 550, stage: 0 })).toBeNull();
  });

  it("max sai kiểu (số vô hạn / chuỗi / thiếu) → null", () => {
    expect(sanitizeLifeInfo({ age: 42, max: Number.POSITIVE_INFINITY, stage: 0 })).toBeNull();
    expect(sanitizeLifeInfo({ age: 42, max: "550", stage: 0 })).toBeNull();
    expect(sanitizeLifeInfo({ age: 42, stage: 0 })).toBeNull();
  });

  it("stage ngoài 0..3 hoặc không nguyên → null", () => {
    expect(sanitizeLifeInfo({ age: 42, max: 550, stage: 4 })).toBeNull();
    expect(sanitizeLifeInfo({ age: 42, max: 550, stage: -1 })).toBeNull();
    expect(sanitizeLifeInfo({ age: 42, max: 550, stage: 1.5 })).toBeNull();
    expect(sanitizeLifeInfo({ age: 42, max: 550 })).toBeNull();
  });
});

describe("lifeLines — chữ bảng nhân vật từ LifeInfo (mục 2.5)", () => {
  it("info = null (cờ off / chưa có tin nhắn) → KHÔNG hiện gì", () => {
    expect(lifeLines(null)).toEqual([]);
  });

  it("có thọ tối đa → tuổi + thọ + ghi chú", () => {
    const info: LifeInfo = { age: 128, max: 550, stage: 1 };
    const lines = lifeLines(info);
    expect(lines[0]).toBe("Tuổi: 128");
    expect(lines[1]).toBe("Thọ tối đa: 550 tuổi");
    expect(lines[2]).toBe(LIFE_NOTE);
    expect(lines).toHaveLength(3);
  });

  it("Luyện Hư trở lên (max = null) → CHỈ hiện tuổi + ghi chú, KHÔNG có dòng thọ", () => {
    const lines = lifeLines({ age: 3000, max: null, stage: 0 });
    expect(lines[0]).toBe("Tuổi: 3.000");
    expect(lines).not.toContain(expect.stringContaining("Thọ tối đa"));
    expect(lines).toContain(LIFE_NOTE);
    expect(lines).toHaveLength(2);
  });

  it("ghi chú nói rõ tuổi không trôi trong trấn", () => {
    expect(LIFE_NOTE).toContain("trấn");
    expect(lifeLines({ age: 20, max: 70, stage: 0 })).toContain(LIFE_NOTE);
  });
});
