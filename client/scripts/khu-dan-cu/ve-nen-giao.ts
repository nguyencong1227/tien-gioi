/** Nền và cách đặt hình dùng chung của hai bản phác Hàn Giao Lĩnh (#3426): bản đồ ngoài và vùng ẩn. */
import { TILE } from "@tien-gioi/shared";
import { GroundPainter } from "../../src/gfx/ground/ground-paint";
import { GROUND_PALETTES } from "../../src/gfx/ground/ground-palette";
import { Surface } from "../avatar/surface.mjs";
import { bam } from "../canh-quan/net.mjs";
import { HINH, SO_MAU } from "../canh-quan/vung/han-giao-linh.mjs";

/** Nền thật của game với bảng màu thử: đá phiến xanh xám lấm sương, hồ sâu gần đen. */
export const MAU = {
  ...GROUND_PALETTES.u_hung_linh!,
  grass: { ...GROUND_PALETTES.u_hung_linh!.grass, base: 0x8b9da3, dark: 0x6b7f88, light: 0xb4c3c8, alt: 0xa2aeb8, blade: 0x5d7480, tip: 0xcfdde1, density: 0.25 },
  dirt: { base: 0x767a80, dark: 0x565b63, light: 0x969ba1 },
  sand: { base: 0xc3d0d6, dark: 0xa0b0b9, light: 0xe0e9ec },
  stone: { base: 0x68747f, dark: 0x3c4752, light: 0x93a0aa },
  water: { base: 0x4d8199, shallow: 0x8fbccb, deep: 0x264f69, foam: 0xe6f3f7 },
}; // prettier-ignore

export function veNen(g: Uint8Array, W: number, H: number, hat: number, mau: typeof MAU) {
  const anh = new Surface(W * TILE, H * TILE);
  const gp = new GroundPainter(g, W, H, hat, mau);
  const M = 256;
  const buf = new Uint8ClampedArray(M * M * 4);
  for (let y = 0; y < anh.h; y += M)
    for (let x = 0; x < anh.w; x += M) {
      gp.paint(x, y, M, buf);
      for (let b = 0; b < M && y + b < anh.h; b++)
        anh.data.set(buf.subarray(b * M * 4, (b * M + Math.min(M, anh.w - x)) * 4), ((y + b) * anh.w + x) * 4); // prettier-ignore
    }
  return anh;
}

const M_LOAI = SO_MAU as Record<string, number>;
const H_LOAI = HINH as Record<string, { dang: number; ve(m: number, d: number): { s: Surface } }>;
const kho = new Map<string, Surface>();
/** Hình của loài `ten`, màu và dáng bốc theo ô. */
export function hinhLoai(ten: string, x: number, y: number) {
  const m = Math.floor(bam(x, y, 45) * (M_LOAI[ten] ?? 1));
  const k = Math.floor(bam(x, y, 42) * H_LOAI[ten]!.dang);
  const khoa = `${ten}${m}${k}`;
  if (!kho.has(khoa)) kho.set(khoa, H_LOAI[ten]!.ve(m, k).s);
  return kho.get(khoa)!;
}
