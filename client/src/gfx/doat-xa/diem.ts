// Dụng cụ điểm ảnh dùng chung cho hình đoạt xá (#3411). Thuần, tất định: cùng tham số cho cùng từng byte, không dùng `Math.random`.
import type { RawImage } from "../avatar/compose";
import type { Rgb } from "../avatar/dye";

export const newImage = (w: number, h: number) => ({
  w,
  h,
  data: new Uint8ClampedArray(w * h * 4),
});

/** Số giả ngẫu nhiên 0..1 theo toạ độ nguyên. */
export function hash2(x: number, y: number, seed: number): number {
  let h = Math.imul(x, 0x27d4eb2d) ^ Math.imul(y, 0x165667b1) ^ Math.imul(seed, 0x9e3779b1);
  h = Math.imul(h ^ (h >>> 15), 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return ((h ^ (h >>> 16)) >>> 0) / 0x100000000;
}

const smooth = (t: number) => t * t * (3 - 2 * t);
/** Nhiễu mượt 0..1, mỗi ô lưới dài 1 đơn vị. */
export function noise2(x: number, y: number, seed: number): number {
  const x0 = Math.floor(x);
  const y0 = Math.floor(y);
  const u = smooth(x - x0);
  const v = smooth(y - y0);
  const top = hash2(x0, y0, seed) * (1 - u) + hash2(x0 + 1, y0, seed) * u;
  const bot = hash2(x0, y0 + 1, seed) * (1 - u) + hash2(x0 + 1, y0 + 1, seed) * u;
  return top * (1 - v) + bot * v;
}

/** Đè một điểm (điểm ngoài ảnh thì bỏ qua). */
export function put(img: RawImage, x: number, y: number, c: Rgb, a = 255): void {
  if (x < 0 || y < 0 || x >= img.w || y >= img.h) return;
  const i = (y * img.w + x) * 4;
  img.data[i] = c >> 16;
  img.data[i + 1] = (c >> 8) & 255;
  img.data[i + 2] = c & 255;
  img.data[i + 3] = a;
}
