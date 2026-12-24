import { describe, expect, it } from "vitest";
import { duyetTier, duyetUrl } from "./chup-duyet-url.mjs";

const B = "http://127.0.0.1:5183";

describe("chup-duyet-canh-quan: dựng URL (#2628)", () => {
  it("chế độ mặc định GIỮ NGUYÊN như trước: nửa TẮT scenery=0, nửa BẬT scenery=<cờ>, không có weather / sceneryfx", () => {
    expect(duyetUrl({ base: B, id: "lac_ha", half: "tat" })).toBe(
      `${B}/?dungeon=mock&debug=1&visual=1&map=lac_ha&scenery=0`,
    );
    expect(duyetUrl({ base: B, id: "lac_ha", half: "bat" })).toBe(
      `${B}/?dungeon=mock&debug=1&visual=1&map=lac_ha&scenery=1`,
    );
    expect(duyetUrl({ base: B, id: "lac_ha", half: "bat", onFlag: "auto" })).toContain(
      "&scenery=auto",
    );
    for (const half of ["tat", "bat"] as const)
      expect(duyetUrl({ base: B, id: "x", half })).not.toMatch(/sceneryfx|weather/);
  });

  it("chế độ fx: CẢ HAI nửa bật cảnh quan + thời tiết; nửa TẮT thêm sceneryfx=0 (mặc định game đã BẬT), nửa BẬT sceneryfx=1", () => {
    const tat = duyetUrl({ base: B, id: "lac_ha", half: "tat", mode: "fx" });
    const bat = duyetUrl({ base: B, id: "lac_ha", half: "bat", mode: "fx" });
    for (const u of [tat, bat]) {
      expect(u).toContain("&scenery=1");
      expect(u).toContain("&weather=1");
      expect(u).not.toContain("scenery=0");
    }
    expect(tat).toContain("&sceneryfx=0");
    expect(tat).not.toContain("sceneryfx=1");
    expect(bat).toContain("&sceneryfx=1");
    expect(bat).not.toContain("sceneryfx=0");
    expect(bat.replace("&sceneryfx=1", "&sceneryfx=0")).toBe(tat);
  });

  it("chế độ lạ hoặc nửa lạ ném lỗi (không chụp sai cặp một cách âm thầm)", () => {
    expect(() => duyetUrl({ base: B, id: "x", half: "tat", mode: "xa" })).toThrow(/--mode/);
    expect(() => duyetUrl({ base: B, id: "x", half: "giua" as never })).toThrow(/tat \| bat/);
  });

  it("bậc: mặc định mid, chỉ nhận low / mid / high / ultra", () => {
    expect(duyetTier(undefined)).toBe("mid");
    expect(duyetTier("")).toBe("mid");
    for (const t of ["low", "mid", "high", "ultra"]) expect(duyetTier(t)).toBe(t);
    expect(() => duyetTier("cao")).toThrow(/--tier/);
  });
});
