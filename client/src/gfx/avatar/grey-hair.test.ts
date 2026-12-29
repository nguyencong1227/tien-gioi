import { describe, expect, it } from "vitest";
import { rampOf } from "./dye";
import { greyHairRamp, lumaOf } from "./grey-hair";
import { HAIR_COLORS } from "./palettes";

const sat = (c: number) => {
  const v = [c >> 16, (c >> 8) & 255, c & 255];
  return Math.max(...v) - Math.min(...v);
};
const ALL = HAIR_COLORS.map((c, i) => [i, rampOf(c)] as const);

describe("greyHairRamp (tóc bạc theo tuổi)", () => {
  it("mức 0 và số lạ trả đúng dải cũ", () => {
    const r = rampOf(HAIR_COLORS[0]!);
    for (const s of [0, -1, 4, 1.5, NaN]) expect(greyHairRamp(r, s)).toBe(r);
  });

  it("tóc tối: cả bốn sắc sáng lên ĐỀU qua ba mức, không mức nào đứng yên hay nhảy vọt (mục 120.4)", () => {
    for (const i of [0, 1, 2]) {
      const muc = [0, 1, 2, 3].map((s) => greyHairRamp(ALL[i]![1], s).map(lumaOf));
      const tong = muc.map((m) => m.reduce((a, b) => a + b, 0));
      const buoc = [1, 2, 3].map((s) => tong[s]! - tong[s - 1]!);
      expect(
        Math.max(...buoc) / Math.min(...buoc),
        `màu ${i}: ${buoc.map(Math.round)}`,
      ).toBeLessThan(1.6);
      // Sắc gốc phủ nhiều điểm ảnh nhất: mỗi mức phải đổi đủ để thấy ở cỡ trong game.
      for (const s of [1, 2, 3]) expect(muc[s]![1]! - muc[s - 1]![1]!).toBeGreaterThan(35);
    }
  });

  it.each(ALL)("màu tóc %i: mức 1 còn giữ một phần màu cũ, mức 2 nhạt hơn mức 1", (_, r) => {
    const [m0, m1, m2] = [0, 1, 2].map((s) => sat(greyHairRamp(r, s)[1]));
    if (m0! < 60) return; // tóc vốn đã gần xám
    expect(m1!).toBeGreaterThan(m0! * 0.35);
    expect(m2!).toBeLessThan(m1!);
  });

  it.each(ALL)(
    "màu tóc %i: lên mức thì không sắc nào tối đi, thứ tự sáng > gốc > tối > viền còn nguyên",
    (_, r) => {
      const muc = [0, 1, 2, 3].map((s) => greyHairRamp(r, s).map(lumaOf));
      muc.forEach((m, s) => {
        for (let i = 0; i < 3; i++) expect(m[i]!).toBeGreaterThan(m[i + 1]!);
        if (s > 0) m.forEach((v, i) => expect(v).toBeGreaterThanOrEqual(muc[s - 1]![i]! - 1));
      });
    },
  );

  it.each(ALL)("màu tóc %i: mức 3 gần trắng, gần hết màu", (_, r) => {
    const [sang, goc] = greyHairRamp(r, 3);
    expect(lumaOf(sang)).toBeGreaterThan(235);
    expect(lumaOf(goc)).toBeGreaterThan(195);
    expect(sat(goc)).toBeLessThanOrEqual(20);
  });

  it.each(ALL)(
    "màu tóc %i: mực viền sáng dần tới xám đá mà vẫn đủ tối để thấy mắt, mày",
    (_, r) => {
      const muc = [1, 2, 3].map((s) => lumaOf(greyHairRamp(r, s)[3]));
      expect(muc[0]!).toBeLessThan(muc[1]!);
      expect(muc[1]!).toBeLessThan(muc[2]!);
      expect(muc[2]!).toBeGreaterThan(80);
      expect(muc[2]!).toBeLessThan(110);
    },
  );
});
