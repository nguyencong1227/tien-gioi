/**
 * Lưới trợ giúp cho bộ rải cảnh quan (`docs/THIET_KE_CANH_DA_DANG.md` mục 3.8): vùng cần trống (cổng / hang / NPC), lòng trấn, HÀNH LANG ĐƯỜNG CHÍNH, ánh xạ cột `Mọc ở` sang ô logic `T`, và nhiễu mượt.
 * THUẦN và TẤT ĐỊNH: chỉ số nguyên và `+ - * /` (không lượng giác, không `Math.random`, không `Math.hypot`: khoảng cách so bằng BÌNH PHƯƠNG), để mọi trình duyệt cho cùng kết quả (D2 của A, #2155).
 */
import { T, TILE, type GameMap } from "@tien-gioi/shared";
import { hasTown, townCell } from "../../map-town";
import { hash01 } from "../map-decor";
import type { Grow } from "./scenery-types";

/** Phần của `GameMap` mà bộ rải đọc (bản đồ CHỈ ĐỌC; bộ rải không bao giờ ghi vào đây). */
export type SceneryMap = Pick<GameMap, "tiles" | "def" | "portals" | "lairPx" | "townPx">;

/** Chỗ đứng NPC (px thế giới). */
export interface SceneryNpc {
  x: number;
  y: number;
}

/** Bit của lưới vùng. */
export const ZONE_CLEAR = 1; // quanh cổng / hang trùm / chỗ đứng NPC, trong khu dân cư: không vật không chặn, không cụm
export const ZONE_TOWN = 2; // trong khu an toàn: chỉ loại có `trong_tran`
export const ZONE_ROAD = 4; // hành lang đường chính: không vật không chặn cao >= 2

/** Ô cách cổng / hang trong khoảng này (px, tính từ mép) giữ trống: bằng `CLEAR_MARGIN` của `map-decor.ts`. */
const CLEAR_MARGIN = TILE;
/** Bán kính giữ trống quanh chỗ đứng NPC: 1,5 ô. */
const NPC_CLEAR_PX = TILE * 1.5;

const isBlocking = (t: number): boolean => t === T.Water || t === T.Tree || t === T.Rock;

/** Ô (x, y) có ô lân cận (8 hướng) thoả `pred` không (ngoài bản đồ coi là không). */
export function nearAny8(
  map: Pick<SceneryMap, "tiles" | "def">,
  x: number,
  y: number,
  pred: (t: number) => boolean,
): boolean {
  const { w, h } = map.def;
  for (let dy = -1; dy <= 1; dy++)
    for (let dx = -1; dx <= 1; dx++) {
      if (!dx && !dy) continue;
      const nx = x + dx;
      const ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
      if (pred(map.tiles[ny * w + nx]!)) return true;
    }
  return false;
}

/** Bình phương khoảng cách từ tâm ô (x, y) tới điểm (px, py) theo px (không căn bậc hai). */
export function cellDist2(x: number, y: number, px: number, py: number): number {
  const dx = (x + 0.5) * TILE - px;
  const dy = (y + 0.5) * TILE - py;
  return dx * dx + dy * dy;
}

/**
 * Lưới vùng của bản đồ (`w * h` byte, các bit `ZONE_*`). Hành lang đường chính = đường đi ngắn nhất (BFS 4 hướng trên ô đi được) từ tâm trấn tới từng cổng, cộng một ô hai bên
 * (4 hướng): dựng một lần, theo ô logic, tính cả khi ô đó là cỏ chứ không phải `T.Dirt` (một số cổng nối đường mòn trên cỏ).
 */
export function* buildZonesGen(
  map: SceneryMap,
  npcs: readonly SceneryNpc[],
): Generator<void, Uint8Array, void> {
  const { w, h } = map.def;
  const z = new Uint8Array(w * h);
  const lair = map.lairPx;
  // Khu dân cư (mục 114): đồ trong khu đã đặt tay, không rải thêm bia đá, đèn đá vào sân và chân tường
  const khu = [...(map.def.town.zone ?? []), ...(map.def.walls ?? [])];
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      let bits = 0;
      for (const p of map.portals) {
        const r = p.r + CLEAR_MARGIN;
        if (cellDist2(x, y, p.x, p.y) <= r * r) bits |= ZONE_CLEAR;
      }
      if (lair) {
        const r = lair.r + CLEAR_MARGIN;
        if (cellDist2(x, y, lair.x, lair.y) <= r * r) bits |= ZONE_CLEAR;
      }
      for (const n of npcs)
        if (cellDist2(x, y, n.x, n.y) <= NPC_CLEAR_PX * NPC_CLEAR_PX) bits |= ZONE_CLEAR;
      if (townCell(map, x, y)) bits |= ZONE_TOWN;
      for (const q of khu)
        if (x >= q.x && x < q.x + q.w && y >= q.y && y < q.y + q.h) bits |= ZONE_CLEAR;
      z[y * w + x] = bits;
    }
    // chia lát theo hàng: dựng cả lưới một lúc là ~9 ms ở bản đồ lớn (x4 ở CPU 4x), lát đầu của `SceneryJob` thành lát nặng nhất
    if ((y & ZONE_ROWS_PER_SLICE_MASK) === ZONE_ROWS_PER_SLICE_MASK) yield;
  }
  yield; // trước phần tìm đường (BFS toàn bản đồ)
  if (hasTown(map) && map.portals.length > 0) markRoads(map, z);
  return z;
}

/** Số hàng mỗi lát khi dựng vùng = `ZONE_ROWS_PER_SLICE_MASK + 1` (luỹ thừa của 2). */
const ZONE_ROWS_PER_SLICE_MASK = 15;

/** Như `buildZonesGen` chạy một mạch (cho bộ kiểm, test): cùng kết quả. */
export function buildZones(map: SceneryMap, npcs: readonly SceneryNpc[]): Uint8Array {
  const g = buildZonesGen(map, npcs);
  for (;;) {
    const r = g.next();
    if (r.done) return r.value;
  }
}

function markRoads(map: SceneryMap, z: Uint8Array): void {
  const { w, h } = map.def;
  const sx = Math.min(w - 1, Math.max(0, Math.floor(map.townPx.x / TILE)));
  const sy = Math.min(h - 1, Math.max(0, Math.floor(map.townPx.y / TILE)));
  const start = sy * w + sx;
  const parent = new Int32Array(w * h).fill(-2); // -2 chưa tới, -1 gốc
  parent[start] = -1;
  const queue = new Int32Array(w * h);
  let head = 0;
  let tail = 0;
  queue[tail++] = start;
  // thứ tự hướng CỐ ĐỊNH (lên, trái, phải, xuống) để đường đi ngắn nhất chọn tất định
  const DX = [0, -1, 1, 0];
  const DY = [-1, 0, 0, 1];
  while (head < tail) {
    const cur = queue[head++]!;
    const cx = cur % w;
    const cy = (cur - cx) / w;
    for (let k = 0; k < 4; k++) {
      const nx = cx + DX[k]!;
      const ny = cy + DY[k]!;
      if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
      const ni = ny * w + nx;
      if (parent[ni] !== -2 || isBlocking(map.tiles[ni]!)) continue;
      parent[ni] = cur;
      queue[tail++] = ni;
    }
  }
  const mark = (i: number) => {
    const x = i % w;
    const y = (i - x) / w;
    z[i]! |= ZONE_ROAD;
    for (let k = 0; k < 4; k++) {
      const nx = x + DX[k]!;
      const ny = y + DY[k]!;
      if (nx >= 0 && ny >= 0 && nx < w && ny < h) z[ny * w + nx]! |= ZONE_ROAD;
    }
  };
  for (const p of map.portals) {
    const px = Math.min(w - 1, Math.max(0, Math.floor(p.x / TILE)));
    const py = Math.min(h - 1, Math.max(0, Math.floor(p.y / TILE)));
    let cur = py * w + px;
    if (parent[cur] === -2) continue; // cổng không nối tới trấn bằng ô đi được
    while (cur >= 0) {
      mark(cur);
      cur = parent[cur]!;
    }
  }
}

const TILE_OF_GROW: Readonly<Partial<Record<Grow, number>>> = {
  co: T.Grass,
  co_cao: T.TallGrass,
  dat: T.Dirt,
  cat: T.Sand,
  nuoc: T.Water,
};
const TILE_GROWS: readonly Grow[] = ["co", "co_cao", "dat", "cat", "nuoc"];
const NEAR_GROWS: readonly Grow[] = ["ven_nuoc", "can_da", "bo_duong"];
const ZONE_GROWS: readonly Grow[] = ["trong_tran", "ngoai_tran", "gan_cong"];
/** Nền mặc định của vật không chặn khi `Mọc ở` không nêu loại ô: cỏ, cỏ cao, cát (KHÔNG đường đất / đá lát). */
const BASE_TILES = new Set<number>([T.Grass, T.TallGrass, T.Sand]);
/** `gan_cong`: cách tâm cổng tối đa chừng này ô. */
const NEAR_PORTAL_TILES = 8;

/**
 * Ô (x, y) có hợp cột `Mọc ở` của một loại KHÔNG chặn không. Quy ước: HOẶC trong cùng nhóm, VÀ giữa các nhóm: nhóm loại ô (`co` / `co_cao` / `dat` / `cat` / `nuoc`), nhóm kề ô
 * (`ven_nuoc` / `can_da` / `bo_duong`, ô lân cận 8 hướng), nhóm vị trí (`trong_tran` / `ngoai_tran` / `gan_cong`); nhóm nào không được nêu thì không ràng buộc. `moi_noi` = không kén loại ô (mọi
 * ô đi được, kể cả đường đất; chỉ trừ nước). Ô chặn (`Tree` / `Rock`) KHÔNG BAO GIỜ nhận; `Water` chỉ khi có `nuoc`. Lòng trấn chỉ nhận loại có `trong_tran`; không nêu loại ô mà có `trong_tran` thì nền mặc
 * định là ĐÁ LÁT (`T.Stone`: mọi ô trong trấn là đá lát, `shared/src/map.ts`), còn lại nền mặc định là cỏ / cỏ cao / cát (KHÔNG đường đất / đá lát).
 * `xa_nuoc` là điều kiện HẠN CHẾ, VÀ với mọi nhóm (#3746): ô liền kề nước (8 hướng) thì không nhận, dù các giá trị khác đều hợp.
 *
 * `blocker = true` (vật CHẶN, lượt 1 của `placeScenery`): ô đã là `T.Tree` / `T.Rock` nên nhóm LOẠI Ô và các luật loại ô chặn / lòng trấn bị bỏ qua; nhóm KỀ Ô và nhóm VỊ TRÍ áp như bình thường
 * (cùng luật HOẶC / VÀ). Chốt của A ở #2158: cột `Mọc ở` của bảng Cây / đá chặn phải có tác dụng (liễu `ven_nuoc` không mọc giữa rừng).
 */
export function growsOk(
  map: SceneryMap,
  zones: Uint8Array,
  x: number,
  y: number,
  grows: readonly Grow[],
  blocker = false,
): boolean {
  const { w } = map.def;
  const t = map.tiles[y * w + x]!;
  if (grows.includes("xa_nuoc") && nearAny8(map, x, y, (n) => n === T.Water)) return false;
  if (!blocker && (t === T.Tree || t === T.Rock)) return false;
  const inTownCell = (zones[y * w + x]! & ZONE_TOWN) !== 0;
  if (!blocker && inTownCell && !grows.includes("trong_tran")) return false;
  // nhóm loại ô (vật chặn: bỏ qua, ô đã là T.Tree / T.Rock)
  if (!blocker) {
    if (grows.includes("moi_noi")) {
      if (t === T.Water) return false;
    } else {
      const tg = grows.filter((g) => TILE_GROWS.includes(g));
      if (tg.length > 0) {
        if (!tg.some((g) => TILE_OF_GROW[g] === t)) return false;
      } else if (grows.includes("trong_tran")) {
        if (t !== T.Stone) return false; // `trong_tran` đứng một mình: trong trấn chỉ có đá lát
      } else if (!BASE_TILES.has(t)) return false;
    }
  }
  // nhóm kề ô
  const ng = grows.filter((g) => NEAR_GROWS.includes(g));
  if (ng.length > 0) {
    const ok = ng.some((g) =>
      g === "ven_nuoc"
        ? nearAny8(map, x, y, (n) => n === T.Water)
        : g === "can_da"
          ? nearAny8(map, x, y, (n) => n === T.Rock)
          : nearAny8(map, x, y, (n) => n === T.Dirt),
    );
    if (!ok) return false;
  }
  // nhóm vị trí
  const zg = grows.filter((g) => ZONE_GROWS.includes(g));
  if (zg.length > 0) {
    const ok = zg.some((g) => {
      if (g === "trong_tran") return inTownCell;
      if (g === "ngoai_tran") return !inTownCell;
      const r = NEAR_PORTAL_TILES * TILE;
      return map.portals.some((p) => cellDist2(x, y, p.x, p.y) <= r * r);
    });
    if (!ok) return false;
  }
  return true;
}

/** Nhiễu giá trị mượt (ô lưới `cell` ô, nội suy smoothstep) từ băm: cùng kỹ thuật `map-decor.ts` (chỉ `+ - * /` và `Math.floor`). */
export function smoothNoise(
  salt: number,
  seed: number,
  x: number,
  y: number,
  cell: number,
): number {
  const fx = x / cell;
  const fy = y / cell;
  const x0 = Math.floor(fx);
  const y0 = Math.floor(fy);
  const sx = fx - x0;
  const sy = fy - y0;
  const tx = sx * sx * (3 - 2 * sx);
  const ty = sy * sy * (3 - 2 * sy);
  const v = (i: number, j: number) => hash01(seed, i, j, salt);
  const a = v(x0, y0) + (v(x0 + 1, y0) - v(x0, y0)) * tx;
  const b = v(x0, y0 + 1) + (v(x0 + 1, y0 + 1) - v(x0, y0 + 1)) * tx;
  return a + (b - a) * ty;
}
