// Cờ `?avatar=lop` / `?avatar=cu` (mục 81, #2593): URL ghi đè hằng `AVATAR_LAYERS_DEFAULT` (đang TẮT), giá trị khác theo hằng, đọc một lần.
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  AVATAR_LAYERS_DEFAULT,
  avatarLayersOn,
  parseAvatarLayers,
  resetAvatarLayersForTest,
} from "./avatar-flag";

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

describe("parseAvatarLayers theo hằng mặc định (#2593)", () => {
  it("hằng đang TẮT (người chơi không thấy gì đổi)", () => {
    expect(AVATAR_LAYERS_DEFAULT).toBe(false);
  });

  it.each([false, true])("`lop` bật và `cu` tắt dù hằng là %s", (def) => {
    expect(parseAvatarLayers("?avatar=lop", def)).toBe(true);
    expect(parseAvatarLayers("?perf=1&avatar=cu", def)).toBe(false);
  });

  it.each([false, true])("thiếu / lạ / không phải chuỗi -> theo hằng %s", (def) => {
    for (const v of ["", "?perf=1", "?avatar=", "?avatar=CU", "?avatar=goc", undefined, 5])
      expect(parseAvatarLayers(v, def)).toBe(def);
    vi.stubGlobal(
      "URLSearchParams",
      class {
        constructor() {
          throw new Error("hỏng");
        }
      },
    );
    expect(parseAvatarLayers("?avatar=cu", def)).toBe(def);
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
