// Công tắc `?fx=goc` | `?fx=tulam` (#1829; điều kiện của A ở #1893): MẶC ĐỊNH `tulam` (BẬT) từ QUYET_DINH_M3 mục 81 (issue #2023); chỉ đúng giá trị `goc` mới về hiệu ứng cũ, đọc một lần.
import { afterEach, describe, expect, it, vi } from "vitest";
import { fxTuLam, fxVariant, parseFxVariant, resetFxVariantForTest } from "./fx-variant";

afterEach(() => {
  resetFxVariantForTest();
  vi.unstubAllGlobals();
});

describe("parseFxVariant", () => {
  it.each([
    // mặc định (thiếu / lạ / hỏng) -> tự làm
    ["", "tulam"],
    ["?perf=1", "tulam"],
    ["?fx=", "tulam"],
    ["?fx=TULAM", "tulam"],
    ["?fx=GOC", "tulam"], // chỉ đúng chữ thường `goc` mới về bản cũ (cùng quy tắc so khớp chính xác của bản trước)
    ["?fx=goc2", "tulam"],
    ["?fx=1", "tulam"],
    ["?fxx=goc", "tulam"],
    ["?fx=tulam", "tulam"],
    ["?perf=1&fx=tulam", "tulam"],
    // chỉ đúng `goc` mới lùi
    ["?fx=goc", "goc"],
    ["?perf=1&fx=goc", "goc"],
    ["fx=goc&skills=mock", "goc"],
    ["?fx=tulam&fx=goc", "tulam"], // `get` lấy giá trị ĐẦU
    ["?fx=goc&fx=tulam", "goc"],
  ])("%j -> %s", (search, want) => {
    expect(parseFxVariant(search)).toBe(want);
  });

  it("dữ liệu không phải chuỗi -> mặc định tự làm (không ném)", () => {
    for (const v of [undefined, null, 5, {}, ["?fx=goc"]]) expect(parseFxVariant(v)).toBe("tulam");
  });

  it("chuỗi gây lỗi trong URLSearchParams -> mặc định tự làm (không ném)", () => {
    vi.stubGlobal(
      "URLSearchParams",
      class {
        constructor() {
          throw new Error("hỏng");
        }
      },
    );
    expect(parseFxVariant("?fx=goc")).toBe("tulam");
  });
});

describe("fxVariant / fxTuLam", () => {
  it("ngoài trình duyệt (không có `location`) -> BẬT (mặc định)", () => {
    expect(fxVariant()).toBe("tulam");
    expect(fxTuLam()).toBe(true);
  });

  it("đọc `location.search` ĐÚNG MỘT LẦN rồi nhớ: đổi URL giữa phiên không đổi bản hiệu ứng", () => {
    let reads = 0;
    const loc = {
      get search() {
        reads++;
        return "?fx=goc";
      },
    };
    vi.stubGlobal("location", loc);
    expect(fxTuLam()).toBe(false);
    expect(fxTuLam()).toBe(false);
    expect(fxVariant()).toBe("goc");
    expect(reads).toBe(1);
    vi.stubGlobal("location", { search: "" });
    expect(fxTuLam()).toBe(false);
  });

  it("URL không có tham số -> BẬT và cũng nhớ", () => {
    vi.stubGlobal("location", { search: "?perf=1" });
    expect(fxTuLam()).toBe(true);
    vi.stubGlobal("location", { search: "?fx=goc" });
    expect(fxTuLam()).toBe(true);
  });
});
