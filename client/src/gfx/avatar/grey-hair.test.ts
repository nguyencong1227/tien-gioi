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

  it.each(ALL)(
    "màu tóc %i: mức 1 chỉ đổi sắc sáng, mức 2 thêm sắc gốc và mực, sắc tối tới mức 3 mới đổi",
    (_, r) => {
      expect(greyHairRamp(r, 1).slice(1)).toEqual(r.slice(1));
      expect(greyHairRamp(r, 2)[2]).toBe(r[2]);
      expect(greyHairRamp(r, 3)[2]).not.toBe(r[2]);
    },
  );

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
      expect(muc[0]).toBe(lumaOf(r[3]));
      expect(muc[2]!).toBeGreaterThan(80);
      expect(muc[2]!).toBeLessThan(110);
    },
  );

  it("tóc tối: ba mức nhìn khác nhau rõ (chênh sáng của sắc đổi thêm ít nhất 60)", () => {
    for (const i of [0, 1, 2]) {
      const [, r] = ALL[i]!;
      for (const s of [1, 2, 3])
        expect(
          lumaOf(greyHairRamp(r, s)[s - 1]!) - lumaOf(greyHairRamp(r, s - 1)[s - 1]!),
        ).toBeGreaterThan(60);
    }
  });
});
