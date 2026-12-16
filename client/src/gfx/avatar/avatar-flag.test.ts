// Cờ `?avatar=lop` (mục 81): mặc định TẮT, chỉ đúng giá trị `lop` mới bật, đọc một lần.
import { afterEach, describe, expect, it, vi } from "vitest";
import { avatarLayersOn, parseAvatarLayers, resetAvatarLayersForTest } from "./avatar-flag";

afterEach(() => {
  resetAvatarLayersForTest();
  vi.unstubAllGlobals();
});

describe("parseAvatarLayers", () => {
  it.each([
    ["", false],
    ["?perf=1", false],
    ["?avatar=", false],
    ["?avatar=LOP", false],
    ["?avatar=lop2", false],
    ["?avatar=1", false],
    ["?avatar=on", false],
    ["?avatars=lop", false],
    ["?avatar=lop", true],
    ["?perf=1&avatar=lop", true],
    ["avatar=lop&duel=mock", true],
    ["?avatar=goc&avatar=lop", false], // `get` lấy giá trị ĐẦU
    ["?avatar=lop&avatar=goc", true],
  ])("%j -> %s", (search, want) => {
    expect(parseAvatarLayers(search)).toBe(want);
  });

  it("không phải chuỗi / chuỗi làm URLSearchParams ném lỗi -> TẮT (không ném)", () => {
    for (const v of [undefined, null, 5, {}, ["?avatar=lop"]])
      expect(parseAvatarLayers(v)).toBe(false);
    vi.stubGlobal(
      "URLSearchParams",
      class {
        constructor() {
          throw new Error("hỏng");
        }
      },
    );
    expect(parseAvatarLayers("?avatar=lop")).toBe(false);
  });
});

describe("avatarLayersOn", () => {
  it("ngoài trình duyệt (không có `location`) -> TẮT", () => {
    expect(avatarLayersOn()).toBe(false);
  });

  it("đọc `location.search` ĐÚNG MỘT LẦN rồi nhớ", () => {
    let reads = 0;
    vi.stubGlobal("location", {
      get search() {
        reads++;
        return "?avatar=lop";
      },
    });
    expect(avatarLayersOn()).toBe(true);
    expect(avatarLayersOn()).toBe(true);
    expect(reads).toBe(1);
    vi.stubGlobal("location", { search: "" });
    expect(avatarLayersOn()).toBe(true);
  });

  it("URL không có tham số -> TẮT và cũng nhớ", () => {
    vi.stubGlobal("location", { search: "?perf=1" });
    expect(avatarLayersOn()).toBe(false);
    vi.stubGlobal("location", { search: "?avatar=lop" });
    expect(avatarLayersOn()).toBe(false);
  });
});
