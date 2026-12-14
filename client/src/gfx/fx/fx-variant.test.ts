// Công tắc `?fx=tulam` (#1829; điều kiện của A ở #1893): mặc định TẮT, chỉ đúng giá trị `tulam` mới bật, đọc một lần.
import { afterEach, describe, expect, it, vi } from "vitest";
import { fxTuLam, fxVariant, parseFxVariant, resetFxVariantForTest } from "./fx-variant";

afterEach(() => {
  resetFxVariantForTest();
  vi.unstubAllGlobals();
});

describe("parseFxVariant", () => {
  it.each([
    ["", "goc"],
    ["?perf=1", "goc"],
    ["?fx=", "goc"],
    ["?fx=TULAM", "goc"],
    ["?fx=tulam2", "goc"],
    ["?fx=1", "goc"],
    ["?fxx=tulam", "goc"],
    ["?fx=tulam", "tulam"],
    ["?perf=1&fx=tulam", "tulam"],
    ["fx=tulam&skills=mock", "tulam"],
  ])("%j -> %s", (search, want) => {
    expect(parseFxVariant(search)).toBe(want);
  });

  it("dữ liệu không phải chuỗi -> bản gốc (không ném)", () => {
    for (const v of [undefined, null, 5, {}, ["?fx=tulam"]]) expect(parseFxVariant(v)).toBe("goc");
  });
});

describe("fxVariant / fxTuLam", () => {
  it("ngoài trình duyệt (không có `location`) -> TẮT", () => {
    expect(fxVariant()).toBe("goc");
    expect(fxTuLam()).toBe(false);
  });

  it("đọc `location.search` ĐÚNG MỘT LẦN rồi nhớ: đổi URL giữa phiên không đổi bản hiệu ứng", () => {
    let reads = 0;
    const loc = {
      get search() {
        reads++;
        return "?fx=tulam";
      },
    };
    vi.stubGlobal("location", loc);
    expect(fxTuLam()).toBe(true);
    expect(fxTuLam()).toBe(true);
    expect(fxVariant()).toBe("tulam");
    expect(reads).toBe(1);
    vi.stubGlobal("location", { search: "" });
    expect(fxTuLam()).toBe(true);
  });

  it("URL không có tham số -> TẮT và cũng nhớ", () => {
    vi.stubGlobal("location", { search: "?perf=1" });
    expect(fxTuLam()).toBe(false);
    vi.stubGlobal("location", { search: "?fx=tulam" });
    expect(fxTuLam()).toBe(false);
  });
});
