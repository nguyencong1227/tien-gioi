// Cỡ hạt của một lần phát (#2842 lát 2): làm sạch, lượng tử hoá, khoá emitter. `fx.ts` (Phaser) dùng đúng các hàm này; cỡ THẬT của hạt kiểm ở Chrome thật (`check-cast-fx.mjs`).
import { describe, expect, it } from "vitest";
import { FX_MAX_EMITTERS, FX_SCALE_STEP, fxEmitterKey, fxScaleOf } from "./fx-scale";

describe("fxScaleOf", () => {
  it("không phải số hữu hạn dương thì cỡ 1 (không đổi hình dạng cũ)", () => {
    for (const bad of [
      undefined,
      0,
      -1,
      Number.NaN,
      Infinity,
      -Infinity,
      "1.4" as unknown as number,
      null as unknown as number,
    ])
      expect(fxScaleOf(bad), String(bad)).toBe(1);
  });
  it("lượng tử hoá tới 0,05: các cỡ của thang hào nhoáng (1,0 .. 1,92) đều đúng bậc thang", () => {
    expect(FX_SCALE_STEP).toBe(0.05);
    expect(fxScaleOf(1.1)).toBe(1.1);
    expect(fxScaleOf(1.25)).toBe(1.25);
    expect(fxScaleOf(1.4 * 1.2)).toBe(1.7); // 1,68 -> 1,7
    expect(fxScaleOf(1.6 * 1.2)).toBe(1.9); // 1,92 -> 1,9
    expect(fxScaleOf(1.04)).toBe(1.05);
    expect(fxScaleOf(1.02)).toBe(1);
  });
  it("kẹp vào 0,25..4", () => {
    expect(fxScaleOf(0.01)).toBe(0.25);
    expect(fxScaleOf(99)).toBe(4);
  });
  it("số khoá phân biệt tối đa của dải thang hào nhoáng (cỡ 1..1,92) nhỏ: không làm phình emitter", () => {
    const co = new Set<number>();
    for (const bac of [1, 1.1, 1.25, 1.4, 1.6])
      for (let tang = 1; tang <= 6; tang++) co.add(fxScaleOf(bac * (1 + 0.04 * (tang - 1))));
    expect(co.size).toBeLessThanOrEqual(20);
    expect(co.size * 12).toBeLessThanOrEqual(FX_MAX_EMITTERS * 3); // 12 công thức cast x số cỡ vẫn dưới trần x 3
  });
});

describe("fxEmitterKey", () => {
  it("cỡ 1 giữ khoá cũ (id công thức) để mọi chỗ gọi cũ không đổi; cỡ khác thêm hậu tố", () => {
    expect(fxEmitterKey("cast-slash-fire", 1)).toBe("cast-slash-fire");
    expect(fxEmitterKey("cast-slash-fire", 1.2)).toBe("cast-slash-fire@1.2");
    expect(fxEmitterKey("a", 1.2)).not.toBe(fxEmitterKey("a", 1.25));
  });
});
