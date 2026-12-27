/**
 * Đảo bay đi lên được, phần HÌNH NỀN (#2989, `docs/THIET_KE_DAO_BAY.md` mục 3): KHÔNG bao giờ có ô đứng được mà vô hình.
 *  - Chưa có ảnh đảo (bậc Thấp, `?kycanh=0`, tải lỗi, chưa duyệt): vẽ phẳng đúng loại ô; ô bị vật chiếm (`x` / `X`, là NƯỚC trong dữ liệu) KỀ ô đứng được vẽ là ĐÁ TẢNG (không là "tường vô hình"), ô chiếm còn lại vẽ nền tuyết: không ai chạm tới, mà lấp đá hết thì thành lưới đá giống hệt nhau trên hồ.
 *  - Ảnh đảo đã hiện: mọi ô đảo / cầu vẽ là NƯỚC, để khe cầu và quanh mép đảo thấy hồ.
 * Chỉ đổi HÌNH: va chạm và đoán trước di chuyển vẫn đọc `map.tiles`.
 */
import { SKY_PIECES, T } from "@tien-gioi/shared";
import { visualFromTiles } from "../arena-visual";

export interface SkyCell {
  readonly x: number;
  readonly y: number;
  /** Loại ô khi vẽ phẳng. */
  readonly phang: T;
}

const PHANG: Readonly<Record<string, T>> = {
  ".": T.Grass,
  x: T.Rock,
  o: T.Stone,
  X: T.Rock,
  "=": T.Dirt,
};

/** Mọi ô nằm trên mặt đảo / cầu của bản đồ (kể cả ô bị vật chiếm). Bản đồ không có đảo: mảng rỗng. */
export function skyCells(mapId: string): SkyCell[] {
  if (!Object.hasOwn(SKY_PIECES, mapId)) return [];
  const out = new Map<string, SkyCell>();
  for (const p of SKY_PIECES[mapId]!)
    p.luoi.forEach((row, dy) =>
      [...row].forEach((c, dx) => {
        const x = p.x + dx;
        const y = p.y + dy;
        if (Object.hasOwn(PHANG, c) && !out.has(`${x},${y}`))
          out.set(`${x},${y}`, { x, y, phang: PHANG[c]! });
      }),
    );
  const dung = (x: number, y: number) => {
    const c = out.get(`${x},${y}`);
    return c !== undefined && c.phang !== T.Rock;
  };
  const ke = (c: SkyCell) =>
    [-1, 0, 1].some((dy) => [-1, 0, 1].some((dx) => dung(c.x + dx, c.y + dy)));
  return [...out.values()].map((c) =>
    c.phang === T.Rock && !ke(c) ? { ...c, phang: T.Grass } : c,
  );
}

/** Lưới ô để VẼ (không phải để va chạm). Bản đồ không có đảo trả CHÍNH `tiles` (không cấp phát). */
export function skyTiles(
  tiles: Uint8Array,
  mapId: string,
  width: number,
  art: boolean,
): Uint8Array {
  const cells = skyCells(mapId);
  if (cells.length === 0) return tiles;
  const out = tiles.slice();
  for (const c of cells) out[c.y * width + c.x] = art ? T.Water : c.phang;
  return out;
}

export interface SkyPatch {
  readonly x: number;
  readonly y: number;
  readonly ground: number;
  /** `-1` = xoá ô trang trí. */
  readonly decor?: number;
}

/**
 * Ô cần ghi lại vào lớp hình Tiled: ô đảo và tám ô quanh (bờ tự ghép theo hàng xóm), dựng bằng đúng luật `map:build` (`visualFromTiles`). Lớp trang trí chỉ đụng ô đảo.
 */
export function skyPatches(
  tiles: Uint8Array,
  mapId: string,
  width: number,
  height: number,
  art: boolean,
): SkyPatch[] {
  const cells = skyCells(mapId);
  if (cells.length === 0) return [];
  const vm = visualFromTiles(skyTiles(tiles, mapId, width, art), width, height);
  const dao = new Set(cells.map((c) => c.y * width + c.x));
  const vung = new Set<number>();
  for (const c of cells)
    for (let dy = -1; dy <= 1; dy++)
      for (let dx = -1; dx <= 1; dx++) vung.add((c.y + dy) * width + c.x + dx);
  return [...vung].map((i) => ({
    x: i % width,
    y: Math.floor(i / width),
    ground: vm.ground[i]!,
    ...(dao.has(i) ? { decor: vm.decor[i] || -1 } : {}),
  }));
}
