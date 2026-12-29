/**
 * Nền phòng thức hải (DX-2, #3411; `docs/THIET_KE_THO_NGUYEN.md` mục 6): mặt nước tâm thức tĩnh, linh đài hình sen ở giữa, sóng mây khép kín bốn phía.
 * Vẽ bằng mã, không có tệp hình. Vùng đi được giữ tối và ít tương phản để người, tàn hồn và cảnh báo đòn nổi lên trên. CHƯA nối vào game.
 */
import { TILE } from "@tien-gioi/shared";
import type { RawImage } from "../avatar/compose";
import type { Rgb } from "../avatar/dye";
import { hash2, newImage, noise2, put } from "./diem";

export const THUC_HAI_KEY = "thuc_hai_nen";
export const THUC_HAI_COLS = 24;
export const THUC_HAI_ROWS = 18;
/** Bề dày sóng mây chắn quanh phòng (ô): người nối vào game đặt ô chặn đúng dải này. */
export const THUC_HAI_WALL = 1;

/** Nước từ tâm (sáng) ra rìa (tối). */
const WATER: readonly Rgb[] = [0x34407a, 0x2e386e, 0x283162, 0x222a56, 0x1d234a, 0x181d3f];
const RIPPLE: readonly Rgb[] = [0x4a5a9a, 0x3f4d8a, 0x35427a, 0x2c376a, 0x252e5b, 0x1f264d];
const LOTUS = { line: 0x5f74b4, fill: 0x3b4986, core: 0x7f97cf } as const;
const CLOUD = { ink: 0x0f1230, dark: 0x1d2150, body: 0x2b3170, lit: 0x4a549c, rim: 0x8390cc };
const GLINT: Rgb = 0x9fb2e6;

/** Tỉ lệ nén dọc: nhìn chếch từ trên xuống nên vòng tròn trên mặt nước thành bầu dục. */
const FLAT = 0.75;
const LOTUS_R = 92;

/** Khoảng cách từ tâm phòng tính trên mặt nước (px theo chiều ngang). */
const waterDist = (x: number, y: number, cx: number, cy: number) =>
  Math.hypot(x - cx, (y - cy) / FLAT);

/** Bán kính mép cánh sen ở góc `a`: tám cánh nhọn. */
function petal(a: number, r: number, turn: number): number {
  const t = Math.abs((((((a / Math.PI) * 4 + turn) % 1) + 1) % 1) - 0.5) * 2;
  return r * (0.62 + 0.38 * Math.sqrt(1 - t));
}

function drawWater(img: RawImage, cx: number, cy: number): void {
  for (let y = 0; y < img.h; y++)
    for (let x = 0; x < img.w; x++) {
      const d = waterDist(x + 0.5, y + 0.5, cx, cy);
      const n = noise2(x / 54, y / 20, 1) - 0.5;
      const band = Math.min(5, Math.max(0, Math.floor((d + n * 90) / 76)));
      let c = WATER[band]!;
      // vòng gợn: thưa dần ra ngoài, đứt quãng theo nhiễu cho khỏi giống bia bắn
      const ring = Math.sqrt(d / 11) * 2.6 + n * 0.5;
      const f = ring - Math.floor(ring);
      if (d > LOTUS_R + 6 && f < 0.09 && noise2(x / 30, y / 12, Math.floor(ring) + 7) > 0.52)
        c = RIPPLE[band]!;
      put(img, x, y, c);
    }
}

function drawLotus(img: RawImage, cx: number, cy: number): void {
  for (let y = Math.floor(cy - LOTUS_R); y <= cy + LOTUS_R; y++)
    for (let x = Math.floor(cx - LOTUS_R); x <= cx + LOTUS_R; x++) {
      const dx = x + 0.5 - cx;
      const dy = (y + 0.5 - cy) / FLAT;
      const d = Math.hypot(dx, dy);
      const a = Math.atan2(dy, dx);
      const outer = petal(a, LOTUS_R, 0);
      const inner = petal(a, LOTUS_R * 0.66, 0.5);
      if (d > outer) continue;
      if (d > outer - 2.4 || (d <= inner && d > inner - 2)) put(img, x, y, LOTUS.line);
      else if (d < 20) put(img, x, y, d > 17 || d < 6 ? LOTUS.core : LOTUS.fill);
      else if (d < inner) put(img, x, y, LOTUS.fill);
    }
}

/** Ánh sao phản chiếu: chấm nhỏ, tránh linh đài. */
function drawGlints(img: RawImage, cx: number, cy: number): void {
  const step = 36;
  for (let gy = 1; gy * step < img.h; gy++)
    for (let gx = 1; gx * step < img.w; gx++) {
      if (hash2(gx, gy, 21) > 0.4) continue;
      const x = gx * step + Math.floor(hash2(gx, gy, 22) * 26) - 13;
      const y = gy * step + Math.floor(hash2(gx, gy, 23) * 26) - 13;
      if (waterDist(x, y, cx, cy) < LOTUS_R + 14) continue;
      put(img, x, y, GLINT);
      if (hash2(gx, gy, 24) < 0.4)
        for (const k of [-1, 1]) {
          put(img, x + k, y, RIPPLE[0]!);
          put(img, x, y + k, RIPPLE[0]!);
        }
    }
}

/** Một cụm mây bẹt: sáng ở vành trên, tối dần xuống chân và KHÔNG viền chân, nên các cụm chồng nhau liền thành dải. */
function puff(img: RawImage, cx: number, cy: number, r: number): void {
  const rx = r * 1.45;
  for (let y = Math.floor(cy - r); y <= cy + r; y++)
    for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
      const dx = (x + 0.5 - cx) / rx;
      const dy = (y + 0.5 - cy) / r;
      const d = Math.hypot(dx, dy);
      if (d > 1) continue;
      const inset = (1 - d) * r;
      let c: Rgb = dy < -0.3 ? CLOUD.lit : dy < 0.25 ? CLOUD.body : CLOUD.dark;
      if (dy < 0.1 && inset < 1.2) c = CLOUD.ink;
      else if (dy < -0.15 && inset < 2.8) c = CLOUD.rim;
      put(img, x, y, c);
    }
}

function drawWall(img: RawImage): void {
  const puffs: { x: number; y: number; r: number }[] = [];
  const add = (x: number, y: number, i: number, side: number) =>
    puffs.push({
      x: x + (hash2(i, side, 31) - 0.5) * 16,
      y: y + (hash2(i, side, 32) - 0.5) * 8,
      r: 9 + hash2(i, side, 33) ** 2 * 11,
    });
  // hai lớp so le: lớp trong rìa phòng, lớp ngoài kín mép ảnh
  for (const [lane, off] of [
    [17, 0],
    [3, 11],
  ] as const) {
    for (let i = 0; i * 22 <= img.w + 22; i++) {
      add(i * 22 - off, lane, i, lane);
      add(i * 22 - off, img.h - lane + 4, i, lane + 1);
    }
    for (let i = 1; i * 13 < img.h; i++) {
      add(lane - 6, i * 13 - off, i, lane + 2);
      add(img.w - lane + 6, i * 13 - off, i, lane + 3);
    }
  }
  // chân thấp hơn vẽ sau: cụm gần che cụm xa
  puffs.sort((a, b) => a.y + a.r - b.y - b.r);
  // nền tối dưới mây và bóng đổ xuống nước
  for (let y = 0; y < img.h; y++)
    for (let x = 0; x < img.w; x++) {
      const edge = Math.min(x, y, img.w - 1 - x, img.h - 1 - y);
      const n = noise2(x / 14, y / 14, 41) * 9;
      if (edge < TILE - 6 + n) put(img, x, y, CLOUD.dark);
      else if (edge < TILE + n) put(img, x, y, CLOUD.ink);
    }
  for (const p of puffs) puff(img, p.x, p.y, p.r);
}

/** Ảnh nền trọn phòng, đặc hoàn toàn, một ảnh cho cả phòng (24 x 18 ô = 768 x 576 px, ~1,7 MB trên GPU). */
export function drawThucHai(): RawImage {
  const img = newImage(THUC_HAI_COLS * TILE, THUC_HAI_ROWS * TILE);
  const cx = img.w / 2;
  const cy = img.h / 2;
  drawWater(img, cx, cy);
  drawLotus(img, cx, cy);
  drawGlints(img, cx, cy);
  drawWall(img);
  return img;
}
