// Cờ `?avatar=lop` / `?avatar=cu` (mục 81, #2593): URL ghi đè hằng `AVATAR_LAYERS_DEFAULT` (đang BẬT, #2638), giá trị khác theo hằng, đọc một lần.
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  AVATAR8_DEFAULT,
  AVATAR_LAYERS_DEFAULT,
  avatar8On,
  avatarLayersOn,
  parseAvatar8,
  parseAvatarLayers,
  resetAvatar8ForTest,
  resetAvatarLayersForTest,
} from "./avatar-flag";

afterEach(() => {
  resetAvatarLayersForTest();
  resetAvatar8ForTest();
  vi.unstubAllGlobals();
});

describe("parseAvatarLayers (hằng TẮT: chỉ `lop` mới bật)", () => {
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
    expect(parseAvatarLayers(search, false)).toBe(want);
  });

  it("không phải chuỗi / chuỗi làm URLSearchParams ném lỗi -> theo hằng (không ném)", () => {
    for (const v of [undefined, null, 5, {}, ["?avatar=lop"]])
      expect(parseAvatarLayers(v, false)).toBe(false);
    vi.stubGlobal(
      "URLSearchParams",
      class {
        constructor() {
          throw new Error("hỏng");
        }
      },
    );
    expect(parseAvatarLayers("?avatar=lop", false)).toBe(false);
  });
});

describe("parseAvatarLayers theo hằng mặc định (#2593)", () => {
  it("hằng đang BẬT: URL không nói gì -> ngoại hình theo lớp (mục 94.4)", () => {
    expect(AVATAR_LAYERS_DEFAULT).toBe(true);
    expect(parseAvatarLayers("")).toBe(true);
    expect(parseAvatarLayers("?avatar=cu")).toBe(false);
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
  it("ngoài trình duyệt (không có `location`) -> theo hằng (BẬT)", () => {
    expect(avatarLayersOn()).toBe(true);
  });

  it("đọc `location.search` ĐÚNG MỘT LẦN rồi nhớ", () => {
    let reads = 0;
    vi.stubGlobal("location", {
      get search() {
        reads++;
        return "?avatar=cu";
      },
    });
    expect(avatarLayersOn()).toBe(false);
    expect(avatarLayersOn()).toBe(false);
    expect(reads).toBe(1);
    vi.stubGlobal("location", { search: "" });
    expect(avatarLayersOn()).toBe(false);
  });

  it("URL không có tham số -> BẬT và cũng nhớ", () => {
    vi.stubGlobal("location", { search: "?perf=1" });
    expect(avatarLayersOn()).toBe(true);
    vi.stubGlobal("location", { search: "?avatar=cu" });
    expect(avatarLayersOn()).toBe(true);
  });
});

describe("cờ `?avatar8` (tám hướng, #2987, mục 108): hằng BẬT; `1` bật, `0` tắt, còn lại theo hằng", () => {
  it("hằng đang BẬT: URL không nói gì -> tám hướng; `?avatar8=0` quay lại bốn hướng bản 1", () => {
    expect(AVATAR8_DEFAULT).toBe(true);
    expect(parseAvatar8("")).toBe(true);
    expect(parseAvatar8("?avatar8=0")).toBe(false);
  });

  it.each([
    ["", false],
    ["?avatar=lop", false],
    ["?avatar8=", false],
    ["?avatar8=true", false],
    ["?avatar8=01", false],
    ["?avatar8=1", true],
    ["?x=1&avatar8=1", true],
    ["?avatar8=1&avatar8=0", true], // `get` lấy giá trị đầu
    ["?avatar8=0&avatar8=1", false],
  ])("hằng TẮT: parseAvatar8(%j) = %s (chỉ đúng `1` mới bật)", (q, want) => {
    expect(parseAvatar8(q, false)).toBe(want);
  });

  it.each([
    ["", true],
    ["?avatar=lop", true],
    ["?avatar8=", true],
    ["?avatar8=true", true],
    ["?avatar8=00", true],
    ["?avatar8=0", false],
    ["?x=1&avatar8=0", false],
    ["?avatar8=1", true],
  ])("hằng BẬT: parseAvatar8(%j) = %s (chỉ đúng `0` mới tắt)", (q, want) => {
    expect(parseAvatar8(q, true)).toBe(want);
  });

  it.each([false, true])(
    "không phải chuỗi / chuỗi làm URLSearchParams ném lỗi -> theo hằng %s",
    (def) => {
      for (const v of [null, undefined, 1, {}, ["?avatar8=1"]])
        expect(parseAvatar8(v, def)).toBe(def);
      vi.stubGlobal(
        "URLSearchParams",
        class {
          constructor() {
            throw new Error("hỏng");
          }
        },
      );
      expect(parseAvatar8("?avatar8=0", def)).toBe(def);
    },
  );

  it("avatar8On đọc location.search ĐÚNG MỘT LẦN rồi nhớ; ngoài trình duyệt (không có location) theo hằng (BẬT)", () => {
    resetAvatar8ForTest();
    expect(avatar8On()).toBe(true);
    resetAvatar8ForTest();
    let reads = 0;
    vi.stubGlobal("location", {
      get search() {
        reads++;
        return "?avatar8=0";
      },
    });
    expect(avatar8On()).toBe(false);
    expect(avatar8On()).toBe(false);
    expect(reads).toBe(1);
    vi.stubGlobal("location", { search: "" });
    expect(avatar8On()).toBe(false); // đã nhớ
    resetAvatar8ForTest();
    expect(avatar8On()).toBe(true);
  });
});
