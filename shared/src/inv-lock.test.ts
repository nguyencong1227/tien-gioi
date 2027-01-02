import { describe, expect, it } from "vitest";
import { ITEM_BY_ID, MAX_LOCKED_ITEMS, sanitizeLocks } from "./items";

describe("sanitizeLocks", () => {
  it("giữ id vật phẩm thật, bỏ trùng, bỏ id lạ và thứ không phải chữ", () => {
    const raw = ["hoi_huyet_dan", "hoi_huyet_dan", "constructor", "khong_co", 5, null];
    expect(sanitizeLocks(raw)).toEqual(["hoi_huyet_dan"]);
  });

  it("không phải mảng thì rỗng", () => {
    for (const raw of [undefined, null, "hoi_huyet_dan", { 0: "hoi_huyet_dan" }])
      expect(sanitizeLocks(raw)).toEqual([]);
  });

  it("không quá trần", () => {
    const ids = Object.keys(ITEM_BY_ID);
    expect(ids.length).toBeGreaterThan(MAX_LOCKED_ITEMS);
    expect(sanitizeLocks(ids)).toEqual(ids.slice(0, MAX_LOCKED_ITEMS));
  });
});
