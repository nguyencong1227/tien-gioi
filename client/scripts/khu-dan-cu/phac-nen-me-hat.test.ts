import { describe, expect, it } from "vitest";
import { GroundPainter, Mat } from "../../src/gfx/ground/ground-paint";
import { GROUND_PALETTES } from "../../src/gfx/ground/ground-palette";
import { luoi, MAU_ME_HAT } from "./phac-nen-me-hat";

const kenh = (c: number) => [(c >> 16) & 255, (c >> 8) & 255, c & 255] as const;
const sang = (c: number) => kenh(c).reduce((a, b) => a + b, 0);
const lech = (a: number, b: number) =>
  Math.hypot(...kenh(a).map((v, i) => v - kenh(b)[i]!)); // prettier-ignore

describe("nền đất thử của Mê Hạt Hoang (#3669)", () => {
  it("mỗi chất nền: tối < giữa < sáng", () => {
    for (const k of ["grass", "dirt", "sand", "stone", "pebble"] as const) {
      const { dark, base, light } = MAU_ME_HAT[k];
      expect(sang(dark), k).toBeLessThan(sang(base));
      expect(sang(base), k).toBeLessThan(sang(light));
    }
  });

  it("đường, sàn đá, bờ hồ nhìn ra khỏi mặt cát; sàn đá khác hẳn U Hồn Điện", () => {
    for (const k of ["dirt", "sand", "stone"] as const)
      expect(lech(MAU_ME_HAT[k].base, MAU_ME_HAT.grass.base), k).toBeGreaterThan(40);
    expect(lech(MAU_ME_HAT.stone.base, GROUND_PALETTES.u_hon_dien!.stone.base)).toBeGreaterThan(35);
  });

  it("cảnh phác có đủ năm chất nền và bộ vẽ của game vẽ ra đủ cả năm", () => {
    const [W, H] = [35, 22];
    const p = new GroundPainter(luoi(), W, H, 11, MAU_ME_HAT);
    const thay = new Set<number>();
    for (let y = 0; y < H * 32; y += 128)
      for (let x = 0; x < W * 32; x += 128) for (const m of p.materials(x, y, 128)) thay.add(m);
    expect([...thay].sort()).toEqual([Mat.Grass, Mat.Dirt, Mat.Sand, Mat.Stone, Mat.Water]);
  });
});
