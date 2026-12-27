import { describe, expect, it } from "vitest";
import { BLOCKING, ELEMENTS, T } from "@tien-gioi/shared";
import { SFX_MAX_S, SFX_MIN_HZ, castSfx, type SfxRecipe } from "../sfx-recipes";
import { STEP_PX, Strides, stepSfx } from "./buoc-chan";

const TILES = Object.values(T).filter((t): t is T => typeof t === "number");
const WALK = TILES.filter((t) => !BLOCKING.has(t));
/** Độ to hiệu dụng lúc đỉnh: nhiễu trắng lọc thông thấp chỉ còn phần năng lượng dưới tần số cắt (tới 24 kHz). */
const rms = (r: SfxRecipe) =>
  Math.hypot(
    ...r.partials.map((q) => q.vol * (q.wave === "triangle" ? 0.577 : 0.707)),
    (r.noise?.vol ?? 0) * 0.577 * Math.sqrt((r.noise?.lp ?? 0) / 24000),
  );

describe("tiếng bước chân", () => {
  it("mọi loại ô đi được có tiếng riêng, ô chặn thì im", () => {
    const seen = new Set(WALK.map((t) => JSON.stringify(stepSfx(t, true)!.noise)));
    expect(seen.size).toBe(WALK.length);
    for (const t of BLOCKING) expect(stepSfx(t, true)).toBeNull();
  });

  it("đá đanh và ngắn nhất, cỏ rậm xào xạc nhất, đất trầm nhất", () => {
    const by = (f: (r: SfxRecipe) => number) =>
      [...WALK].sort((a, b) => f(stepSfx(a, true)!) - f(stepSfx(b, true)!));
    expect(by((r) => r.noise!.dur)[0]).toBe(T.Stone);
    expect(by((r) => r.partials[0]!.f0).at(-1)).toBe(T.Stone);
    expect(by((r) => r.noise!.lp).at(-1)).toBe(T.TallGrass);
    expect(by((r) => r.noise!.lp)[0]).toBe(T.Dirt);
  });

  it("nhỏ hơn 1/3 tiếng chiêu nhỏ nhất (~ -10 dB), ngắn, hai chân khác nhau", () => {
    const cast = Math.min(...ELEMENTS.map((e) => rms(castSfx(e.id, "cone"))));
    for (const t of WALK)
      for (const left of [true, false]) {
        const r = stepSfx(t, left)!;
        expect(rms(r)).toBeLessThan(cast / 3);
        expect(r.noise!.dur).toBeLessThan(SFX_MAX_S / 3);
        expect(r.partials[0]!.f1).toBeGreaterThanOrEqual(SFX_MIN_HZ - 5);
        expect(stepSfx(t, !left)).not.toEqual(r);
      }
  });

  it("nhịp theo quãng đường, không theo số lần gọi; đứng yên hay bị chặn thì không có bước", () => {
    const dem = (px: number, lan: number) => {
      const s = new Strides();
      let n = 0;
      for (let i = 0; i < lan; i++) if (s.walk(px)) n++;
      return n;
    };
    expect(dem(8, 130)).toBe(20); // 1040 px
    expect(dem(4, 260)).toBe(20);
    expect(dem(0, 1000)).toBe(0);
    expect(dem(STEP_PX - 1, 1)).toBe(0);
  });

  it("đổi chân mỗi bước", () => {
    const s = new Strides();
    const chan = [1, 2, 3].map(() => (s.walk(STEP_PX), s.left));
    expect(chan).toEqual([true, false, true]);
  });
});
