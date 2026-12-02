// Giới tính nhân vật (docs/THIET_KE_GIOI_TINH_NHAN_VAT.md): hợp đồng thuần, KHÔNG tin giá trị từ client / tệp lưu.
import { describe, expect, it } from "vitest";
import {
  DEFAULT_GENDER,
  GENDERS,
  GENDER_NAMES,
  genderCode,
  genderOfCode,
  isGender,
  sanitizeGender,
  type Gender,
  type JoinOptions,
} from "./index";

describe("GENDERS", () => {
  it("không trùng, mặc định nằm trong danh sách và là mã 0 (dáng cũ của mọi hồ sơ)", () => {
    expect(new Set(GENDERS).size).toBe(GENDERS.length);
    expect(GENDERS).toContain(DEFAULT_GENDER);
    expect(genderCode(DEFAULT_GENDER)).toBe(0); // mã 0 = hồ sơ cũ / client cũ: không đổi hình ai
  });

  it("thứ tự khoá cứng: nam = 0, nữ = 1 (state đã phát hành dựa vào đây; chỉ được thêm ở cuối)", () => {
    expect(GENDERS).toEqual(["nam", "nu"]);
  });

  it("mỗi giá trị có chữ cho giao diện, không rỗng", () => {
    for (const g of GENDERS) expect(GENDER_NAMES[g].trim().length).toBeGreaterThan(0);
    expect(Object.keys(GENDER_NAMES).sort()).toEqual([...GENDERS].sort());
  });
});

describe("isGender / sanitizeGender (giá trị KHÔNG tin)", () => {
  it("nhận đúng giá trị hợp lệ", () => {
    for (const g of GENDERS) {
      expect(isGender(g)).toBe(true);
      expect(sanitizeGender(g)).toBe(g);
    }
  });

  const BAD: unknown[] = [
    undefined,
    null,
    0,
    1,
    NaN,
    true,
    "",
    " nu",
    "nu ",
    "NU",
    "Nam",
    "nữ",
    "constructor",
    "__proto__",
    "toString",
    "hasOwnProperty",
    "length", // khoá của mảng: không được lọt qua phép `in`
    "0",
    "1",
    ["nu"],
    { gender: "nu" },
    () => "nu",
    Symbol("nu"),
  ];
  it.each(BAD.map((v, i) => [i, v] as const))(
    "giá trị lạ #%i về mặc định, không ném lỗi",
    (_i, v) => {
      expect(isGender(v)).toBe(false);
      expect(sanitizeGender(v)).toBe(DEFAULT_GENDER);
    },
  );
});

describe("genderCode / genderOfCode (mã số trong state)", () => {
  it("vòng đủ: mọi giá trị đi và về nguyên vẹn", () => {
    for (const g of GENDERS) expect(genderOfCode(genderCode(g))).toBe(g);
  });

  it("nữ = 1 (đúng chỉ số trong state công khai)", () => {
    expect(genderCode("nu")).toBe(1);
    expect(genderOfCode(1)).toBe("nu");
    expect(genderOfCode(0)).toBe("nam");
  });

  it("mã ngoài khoảng / không nguyên / không phải số về mặc định (client cũ, state hỏng)", () => {
    const BAD: unknown[] = [
      -1,
      GENDERS.length,
      2,
      99,
      0.5,
      1.0000001,
      NaN,
      Infinity,
      -Infinity,
      "1",
      "nu",
      null,
      undefined,
      [],
      {},
      true,
    ];
    for (const v of BAD) expect(genderOfCode(v), String(v)).toBe(DEFAULT_GENDER);
  });
});

describe("JoinOptions.gender", () => {
  it("là trường tuỳ chọn nhận Gender (client cũ không gửi vẫn hợp lệ)", () => {
    const cu: JoinOptions = { name: "A", secret: "x".repeat(16) };
    const moi: JoinOptions = { ...cu, gender: "nu" satisfies Gender };
    expect(cu.gender).toBeUndefined();
    expect(sanitizeGender(cu.gender)).toBe(DEFAULT_GENDER);
    expect(sanitizeGender(moi.gender)).toBe("nu");
  });
});
