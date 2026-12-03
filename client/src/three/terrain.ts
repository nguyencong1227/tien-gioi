// Dựng LƯỚI ĐỊA HÌNH 3D từ ô của `GameMap` (bản thử 3D, `docs/THIET_KE_3D_BAN_THU.md` mục 3-4). Hàm THUẦN: không nhập `three`, chỉ trả mảng số,
// nên test chạy được trong Node và `scene.ts` chỉ việc bọc vào `BufferGeometry`.
// Quy đổi: x (px) -> X, y (px) -> Z, 1 ô = 1 đơn vị; độ cao Y chỉ để nhìn (va chạm vẫn là `GameMap.moveWithCollision` trên mặt phẳng).
import { T, TILE, type GameMap } from "@tien-gioi/shared/src/map";

/** Độ cao nền của từng loại ô (đơn vị 3D = ô). Nước trũng, đá nhô; ô đi được gần phẳng để nhân vật không "chìm". */
export const TILE_HEIGHT: Readonly<Record<T, number>> = {
  [T.Grass]: 0,
  [T.TallGrass]: 0.04,
  [T.Dirt]: -0.03,
  [T.Water]: -0.45,
  [T.Tree]: 0.06,
  [T.Rock]: 0.7,
  [T.Stone]: 0.02,
  [T.Sand]: -0.05,
};

/** Màu phẳng của từng loại ô (RGB 0-1). Bảng màu trầm, hơi ngả vàng kiểu tranh thuỷ mặc tô màu. */
export const TILE_COLOR: Readonly<Record<T, readonly [number, number, number]>> = {
  [T.Grass]: [0.42, 0.6, 0.33],
  [T.TallGrass]: [0.33, 0.53, 0.29],
  [T.Dirt]: [0.62, 0.5, 0.36],
  [T.Water]: [0.25, 0.5, 0.62],
  [T.Tree]: [0.24, 0.42, 0.25],
  [T.Rock]: [0.5, 0.5, 0.52],
  [T.Stone]: [0.72, 0.7, 0.64],
  [T.Sand]: [0.82, 0.75, 0.55],
};

/** Mức mặt nước (dưới mặt cỏ, trên đáy ô nước): `scene.ts` đặt tấm nước ở đây. */
export const WATER_LEVEL = -0.18;

export interface TerrainMesh {
  /** 3 số / đỉnh; mỗi ô 4 đỉnh riêng (màu phẳng theo ô) */
  positions: Float32Array;
  /** 3 số / đỉnh */
  colors: Float32Array;
  /** 6 chỉ số / ô (hai tam giác, mặt quay lên +Y) */
  indices: Uint32Array;
  /** Số ô ngang / dọc */
  w: number;
  h: number;
}

/** Băm tất định hai số nguyên về [0, 1): nhấp nhô và lệch màu KHÔNG đổi giữa các lần dựng (ảnh chụp so được, không cần `Math.random`). */
export function hash2(x: number, y: number): number {
  let n = (Math.imul(x, 374761393) + Math.imul(y, 668265263)) | 0;
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

/**
 * Độ cao tại GÓC lưới (gx, gy) với 0 <= gx <= w, 0 <= gy <= h: trung bình độ cao nền của (tối đa) bốn ô chung góc, nên mặt đất LIỀN nhau giữa các ô
 * (bờ nước thoải, chân đá dốc) dù mỗi ô có đỉnh riêng. Góc không chạm nước / đá nhô thì cộng nhấp nhô nhỏ tất định.
 */
export function cornerHeight(map: GameMap, gx: number, gy: number): number {
  const { w, h } = map.def;
  let sum = 0;
  let n = 0;
  let flat = false;
  for (let dy = -1; dy <= 0; dy++)
    for (let dx = -1; dx <= 0; dx++) {
      const tx = gx + dx;
      const ty = gy + dy;
      if (tx < 0 || ty < 0 || tx >= w || ty >= h) continue;
      const t = map.tiles[ty * w + tx] as T;
      sum += TILE_HEIGHT[t];
      n++;
      // Đá lát trấn và mép nước giữ phẳng: nhấp nhô ở đó trông như lỗi
      if (t === T.Stone || t === T.Water) flat = true;
    }
  const base = n > 0 ? sum / n : 0;
  return flat ? base : base + (hash2(gx, gy) - 0.5) * 0.12;
}

/** Độ cao mặt đất tại điểm (px, py) tính bằng PIXEL thế giới: nội suy song tuyến giữa bốn góc ô. Dùng để đặt nhân vật / vật cảnh lên mặt đất. */
export function heightAtPx(map: GameMap, px: number, py: number): number {
  const { w, h } = map.def;
  const fx = Math.min(Math.max(px / TILE, 0), w - 1e-6);
  const fy = Math.min(Math.max(py / TILE, 0), h - 1e-6);
  const x0 = Math.floor(fx);
  const y0 = Math.floor(fy);
  const tx = fx - x0;
  const ty = fy - y0;
  const a = cornerHeight(map, x0, y0);
  const b = cornerHeight(map, x0 + 1, y0);
  const c = cornerHeight(map, x0, y0 + 1);
  const d = cornerHeight(map, x0 + 1, y0 + 1);
  return a + (b - a) * tx + (c - a) * ty + (a - b - c + d) * tx * ty;
}

/** Dựng lưới địa hình của cả bản đồ: MỘT lưới gộp (một lần vẽ), màu theo đỉnh. */
export function buildTerrain(map: GameMap): TerrainMesh {
  const { w, h } = map.def;
  // Độ cao góc tính một lần cho cả lưới (mỗi góc dùng chung cho tối đa bốn ô)
  const gw = w + 1;
  const heights = new Float32Array(gw * (h + 1));
  for (let gy = 0; gy <= h; gy++)
    for (let gx = 0; gx <= w; gx++) heights[gy * gw + gx] = cornerHeight(map, gx, gy);

  const positions = new Float32Array(w * h * 12);
  const colors = new Float32Array(w * h * 12);
  const indices = new Uint32Array(w * h * 6);
  let p = 0;
  let c = 0;
  let i = 0;
  for (let ty = 0; ty < h; ty++)
    for (let tx = 0; tx < w; tx++) {
      const t = map.tiles[ty * w + tx] as T;
      const [r, g, b] = TILE_COLOR[t];
      // Lệch sáng nhẹ theo ô để mảng cỏ không phẳng lì; nước và đá lát giữ đều màu
      const k = t === T.Water || t === T.Stone ? 1 : 0.94 + hash2(tx + 7919, ty + 104729) * 0.12;
      const base = (p / 3) | 0;
      for (let v = 0; v < 4; v++) {
        const gx = tx + (v & 1);
        const gy = ty + (v >> 1);
        positions[p++] = gx;
        positions[p++] = heights[gy * gw + gx]!;
        positions[p++] = gy;
        colors[c++] = r * k;
        colors[c++] = g * k;
        colors[c++] = b * k;
      }
      // Đỉnh: 0 (x, z) · 1 (x+1, z) · 2 (x, z+1) · 3 (x+1, z+1); thứ tự ngược kim đồng hồ nhìn từ +Y
      indices[i++] = base;
      indices[i++] = base + 2;
      indices[i++] = base + 1;
      indices[i++] = base + 1;
      indices[i++] = base + 2;
      indices[i++] = base + 3;
    }
  return { positions, colors, indices, w, h };
}
