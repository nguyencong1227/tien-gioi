// Hình dạng khu trấn dùng cho phần VẼ của client (mục 114, #3175): bản đồ khai `town.zone` thì trấn là hợp các hình chữ nhật, không thì là hình tròn `townPx.r` như cũ.
// Luật chơi (hồi nhanh, an toàn) vẫn là `GameMap.inTown` / `inSafe`; ở đây chỉ có khoảng cách và đường viền để vẽ, để mọi nơi vẽ dùng CHUNG một cách tính.
import { TILE, type GameMap, type TownRect } from "@tien-gioi/shared";

type TownMap = Pick<GameMap, "def" | "townPx">;

/** Không dùng `Math.hypot`: nó làm tròn không đúng (hypot(320, 1584) = 1615,9999...), ô nằm đúng trên biên có thể lật; rải cảnh vật phải tất định (#2155). */
const dist = (dx: number, dy: number): number => Math.sqrt(dx * dx + dy * dy);

/** Bản đồ có trấn / trạm để vẽ không. */
export const hasTown = (map: TownMap): boolean => map.townPx.r > 0;

/** Khoảng cách (px) từ điểm tới MÉP trấn: 0 nếu ở trong, `Infinity` nếu bản đồ không có trấn. */
export function townDist(map: TownMap, x: number, y: number): number {
  const t = map.townPx;
  if (t.r <= 0) return Infinity;
  const zone = map.def.town.zone;
  if (!zone) return Math.max(0, dist(x - t.x, y - t.y) - t.r);
  let best = Infinity;
  for (const q of zone) {
    const dx = Math.max(q.x * TILE - x, 0, x - (q.x + q.w) * TILE);
    const dy = Math.max(q.y * TILE - y, 0, y - (q.y + q.h) * TILE);
    best = Math.min(best, dist(dx, dy));
  }
  return best;
}

/** Tâm ô (x, y) có nằm trong trấn không. */
export const townCell = (map: TownMap, x: number, y: number): boolean =>
  townDist(map, (x + 0.5) * TILE, (y + 0.5) * TILE) === 0;

/** Đoạn thẳng của đường viền, đơn vị ô. */
export type Seg = readonly [x0: number, y0: number, x1: number, y1: number];

/** Đường viền của HỢP các hình chữ nhật (chỗ chồng nhau hay kề nhau không có nét ở giữa), các đoạn liền nhau đã gộp. */
export function zoneOutline(zone: readonly TownRect[]): Seg[] {
  const inside = (x: number, y: number) =>
    zone.some((q) => x >= q.x && x < q.x + q.w && y >= q.y && y < q.y + q.h);
  const x0 = Math.min(...zone.map((q) => q.x));
  const y0 = Math.min(...zone.map((q) => q.y));
  const x1 = Math.max(...zone.map((q) => q.x + q.w));
  const y1 = Math.max(...zone.map((q) => q.y + q.h));
  const out: Seg[] = [];
  // quét từng đường lưới: `side(i)` = +1 / -1 khi hai bên đường khác nhau (dấu là phía nằm trong), 0 khi giống
  const run = (
    from: number,
    to: number,
    side: (i: number) => number,
    add: (a: number, b: number) => void,
  ) => {
    let start = from;
    let cur = 0;
    for (let i = from; i <= to; i++) {
      const s = i < to ? side(i) : 0;
      if (s === cur) continue;
      if (cur) add(start, i);
      start = i;
      cur = s;
    }
  };
  for (let y = y0; y <= y1; y++)
    run(
      x0,
      x1,
      (x) => Number(inside(x, y)) - Number(inside(x, y - 1)),
      (a, b) => out.push([a, y, b, y]),
    );
  for (let x = x0; x <= x1; x++)
    run(
      y0,
      y1,
      (y) => Number(inside(x, y)) - Number(inside(x - 1, y)),
      (a, b) => out.push([x, a, x, b]),
    );
  return out;
}

/**
 * Chỗ mũi tên chỉ đường nhắm tới khi chưa thấy con quái nào: đi từ tâm trấn theo hướng `angle` tới khi ra khỏi trấn và đủ nguy hiểm cho loài quái đó.
 * Trấn tròn giữ đúng công thức cũ; trấn theo vùng thì dò dọc tia vì khoảng cách tới mép đổi theo hướng.
 */
export function huntPoint(
  map: Pick<GameMap, "def" | "townPx" | "dangerAt" | "dangerRadius" | "worldW" | "worldH">,
  angle: number,
  minDanger: number,
): { x: number; y: number } {
  const t = map.townPx;
  const [c, s] = [Math.cos(angle), Math.sin(angle)];
  let r = Math.max(t.r + 48, map.dangerRadius(minDanger) + 32);
  if (map.def.town.zone) {
    const max = map.worldW + map.worldH;
    r = 0;
    while (
      r < max &&
      (townDist(map, t.x + c * r, t.y + s * r) < 16 ||
        map.dangerAt(t.x + c * r, t.y + s * r) < minDanger)
    )
      r += 8;
    r += 32;
  }
  const pad = TILE * 2;
  const kep = (v: number, max: number) => Math.min(max - pad, Math.max(pad, v));
  return { x: kep(t.x + c * r, map.worldW), y: kep(t.y + s * r, map.worldH) };
}
