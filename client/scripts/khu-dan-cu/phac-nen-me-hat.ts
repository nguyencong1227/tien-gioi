/**
 * Ảnh phác NỀN ĐẤT Mê Hạt Hoang (#3669), dựng bằng đúng bộ vẽ nền của game (`GroundPainter`) với bảng màu thử, rồi đặt đồ cảnh KC-44 lên:
 *   npx tsx client/scripts/khu-dan-cu/phac-nen-me-hat.ts <tệp png ra>
 * Bảng màu để ở đây, CHƯA vào `GROUND_PALETTES`: bảng đó chỉ nhận vùng người dùng đã duyệt. Nối bản đồ thì chép `MAU_ME_HAT` sang.
 */
import { writeFileSync } from "node:fs";
import process from "node:process";
import type { GroundPalette } from "../../src/gfx/ground/ground-palette";
import { TILE, TILE_CODE as T } from "../../src/gfx/ground/ground-tile";
import { Surface } from "../avatar/surface.mjs";
import { bam } from "../canh-quan/net.mjs";
import { nhieu, xepCanh } from "../canh-quan/phac-me-hat-hoang.mjs";
import { veNen } from "./ve-nen-giao";

/** Cát son ngả cam, đường buôn sẫm, sàn đá đỏ, nước giếng lục lam. Khác U Hồn Điện (cát vàng nhạt, đá vàng nâu). */
export const MAU_ME_HAT: GroundPalette = {
  ground: "cat",
  grass: { base: 0xd8a468, dark: 0xbc8450, light: 0xecc088, alt: 0xcc8c58, blade: 0x8c8458, tip: 0xc8c890, density: 0.025, lean: 0.35, specks: [] },
  dirt: { base: 0xb47c4c, dark: 0x8c5838, light: 0xcc9860 },
  sand: { base: 0xecc894, dark: 0xd0a46c, light: 0xf8e0b4 },
  stone: { base: 0xb4684a, dark: 0x703828, light: 0xd88c64 },
  water: { base: 0x3c8c90, shallow: 0x7cc0b0, deep: 0x205c6c, foam: 0xe0f4e4 },
  pebble: { base: 0xa8644a, dark: 0x6c3c30, light: 0xd89870 },
}; // prettier-ignore

const [W, H] = [35, 22];

/** Lưới ô của cảnh phác: cát, đường buôn chạy chéo, sàn đá son, nền lát của thành cũ, hồ nhỏ. */
export function luoi(): Uint8Array {
  const g = new Uint8Array(W * H).fill(T.Grass);
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const dat = (c: number) => (g[y * W + x] = c);
      const da = nhieu(x, y * 1.2, 5, 21) + Math.max(0, 1 - Math.hypot((x - 27) / 8, (y - 5) / 5)) * 0.35; // prettier-ignore
      if (da > 0.74) dat(T.Stone);
      // nền lát còn sót quanh cổng và tháp, mẻ lỗ chỗ
      if (x > 3 && x < 18 && y > 5 && y < 9 && bam(x, y, 3) > 0.28) dat(T.Stone);
      const duong = 16.2 - x * 0.2 + Math.sin(x * 0.4) * 0.8;
      if (x < 26 && Math.abs(y - duong) < 1.1) dat(T.Dirt);
      const ho = Math.hypot((x - 17.5) / 3.4, (y - 19.2) / 1.7);
      if (ho < 1.5) dat(T.Sand);
      if (ho < 0.95) dat(T.Water);
    }
  return g;
}

export function canhNen(): Surface {
  const nen = veNen(luoi(), W, H, 11, MAU_ME_HAT as Parameters<typeof veNen>[4]);
  const s = new Surface(W * TILE, 680);
  s.blit(nen, 0, 0);
  return xepCanh(s, { bo: ["xuong_rong_cot@380", "cay_binh@296"] }) as Surface;
}

if (process.argv[1]?.endsWith("phac-nen-me-hat.ts")) {
  const ra = process.argv[2];
  if (!ra) throw new Error("thiếu tệp ra");
  writeFileSync(ra, canhNen().toPNG());
}
