// Công cụ quét seed và dựng tệp soạn bản đồ Tiled MỚI (docs/BAN_DO_TILED_CONG_CU.md mục 7; #1701). Phần thuần (không đụng tệp / cổng mạng) để test được;
// `server/scripts/map-scan.ts` là vỏ dòng lệnh. Bản đồ thường mới (Triều Khư, U Hồn Điện, Kiếm Trạch...) đi theo một đường:
//   1. `scanSeeds`: thử nhiều `seed`, giữ seed có tỉ lệ ô hợp "kiểu" bản đồ (nước / cát / đá / cây) và liên thông tốt từ trạm;
//   2. `findPortalPairs`: ô đường đất NẰM LIỀN HAI CỘT ở hàng cổng nam / bắc (đường tỏa ra từ trạm lệch ngẫu nhiên nên phải tìm, không tính sẵn được);
//   3. `placePortal`: đặt cổng + chỗ xuất hiện (`spawn`) sao cho `GameMap` dựng không ném lỗi;
//   4. `bakeNewMapFile`: dựng tệp soạn `<id>.logic.json` (có `handEdited` + `monsterCap` rỗng) để `npm run map:build -w server -- <id>` sinh lớp hình.
// Nguyên tắc: tệp sinh ra luôn chạy được ngay (`GameMap` dựng lại từ tệp giống ô / cổng / trấn với bản dựng trong bộ nhớ: test giữ).
import {
  GameMap,
  T,
  TILE,
  bakeTiledMap,
  type MapDef,
  type PortalDef,
  type TiledMap,
} from "@tien-gioi/shared";
import { HAND_EDITED_PROPERTY } from "./map-hand-edited";
import { reachableFromTown as walkReaches } from "./walk-reach";

/** Khuôn chung của bản đồ thường mới (như #1662): 128 x 112 ô, trạm an toàn phía nam r = 5; đường bắc / nam là hai con đường đất tỏa ra từ trạm. */
export const SCAN_TEMPLATE = {
  w: 128,
  h: 112,
  town: { cx: 64, cy: 98, r: 5 },
  /** Hàng ô đặt cổng nam / bắc (cách mép 3-4 ô: viền núi 1 ô + chỗ xuất hiện) */
  southRow: 108,
  northRow: 3,
  /** Cổng: bán kính (px thế giới) và khu an toàn quanh cổng, như các cổng đã đăng ký */
  portalR: 64,
  portalSafeR: 192,
} as const;

/** Tỉ lệ ô mong muốn của một "kiểu" bản đồ (tổng các phần có thể < 1: phần còn lại là cỏ / cỏ cao / đường). */
export interface ScanStyle {
  water: number;
  sand: number;
  rock: number;
  tree: number;
  /** Liên thông tối thiểu (tỉ lệ ô đi được tới được từ trạm) để seed không bị loại */
  minConnected: number;
}

/**
 * Kiểu bản đồ đã dùng + kiểu cho đợt 3. Số lấy từ các bản đã làm (quét 4000 seed mỗi bản đồ): Triều Khư `ngap` (nước + cát ~22 %), U Hồn Điện `sa` (sa mạc: ít nước / cây, nhiều đá).
 * `kiem` (Kiếm Trạch, chương 9): đất xám, kiếm cắm thành rừng => RẤT ÍT nước, cây dày (`Tree` được tô thành thanh kiếm cắm ở bảng màu riêng), đá vừa phải; bộ sinh theo seed hiếm khi vượt ~16 % cây (quét 4000 seed), nên mục tiêu đặt ở mức đạt được.
 * `bang` (Thiên Môn Hạ, chương 10): băng trắng => nước (tô thành băng) vừa phải, đá nhiều, cây thưa.
 */
export const SCAN_STYLES: Readonly<Record<string, ScanStyle>> = {
  ngap: { water: 0.18, sand: 0.04, rock: 0.044, tree: 0.127, minConnected: 0.95 },
  sa: { water: 0.024, sand: 0.014, rock: 0.076, tree: 0.118, minConnected: 0.95 },
  kiem: { water: 0.02, sand: 0.015, rock: 0.07, tree: 0.16, minConnected: 0.95 },
  bang: { water: 0.1, sand: 0.04, rock: 0.09, tree: 0.08, minConnected: 0.95 },
};

export interface SeedStats {
  seed: number;
  water: number;
  sand: number;
  rock: number;
  tree: number;
  /** Tỉ lệ ô đi được (không chặn) mà đi bộ tới được từ tâm trạm */
  connected: number;
}

/** MapDef mẫu cho một seed: chỉ dùng để sinh ô (chưa có cổng, `monsterCap` rỗng để bản đồ không rơi về quái mặc định của Lạc Hà). */
export function templateDef(seed: number, extra: Partial<MapDef> = {}): MapDef {
  const t = SCAN_TEMPLATE;
  return {
    id: "scan_tmp",
    name: "scan",
    seed,
    w: t.w,
    h: t.h,
    town: { ...t.town },
    monsterCap: {},
    ...extra,
  };
}

/** Các ô đi bộ tới được từ tâm trạm (4 hướng), dạng mảng 0 / 1. Tâm trạm luôn là đá lát (đi được). */
export function reachableFromTown(map: GameMap): Uint8Array {
  const { w, h, town } = map.def;
  const seen = new Uint8Array(w * h);
  // Vật đặt tay (#2663) nhỏ hơn / lệch ô nên loang theo ô không thấy: hỏi mặt nạ đi bộ (đúng phép va chạm của người chơi). Không có vật thì giữ loang theo ô (rẻ, quét hàng nghìn seed).
  if (map.props.length) {
    for (let i = 0; i < seen.length; i++) {
      const x = i % w;
      const y = (i - x) / w;
      if (!map.tileBlocked(x, y) && walkReaches(map, (x + 0.5) * TILE, (y + 0.5) * TILE))
        seen[i] = 1;
    }
    return seen;
  }
  const stack = [town.cy * w + town.cx];
  seen[stack[0]!] = 1;
  while (stack.length) {
    const i = stack.pop()!;
    const x = i % w;
    const y = (i - x) / w;
    for (const [dx, dy] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ] as const) {
      const nx = x + dx;
      const ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
      const j = ny * w + nx;
      if (seen[j] || map.tileBlocked(nx, ny)) continue;
      seen[j] = 1;
      stack.push(j);
    }
  }
  return seen;
}

/** Số đo tỉ lệ ô và liên thông của MỘT seed (dựng `GameMap` thật: cùng bộ sinh mà game dùng). */
export function scanSeed(seed: number): SeedStats {
  const map = new GameMap(templateDef(seed));
  const n = map.tiles.length;
  let water = 0;
  let sand = 0;
  let rock = 0;
  let tree = 0;
  let walkable = 0;
  for (const t of map.tiles) {
    if (t === T.Water) water++;
    else if (t === T.Sand) sand++;
    else if (t === T.Rock) rock++;
    else if (t === T.Tree) tree++;
  }
  for (let i = 0; i < n; i++)
    if (!map.tileBlocked(i % map.def.w, Math.floor(i / map.def.w))) walkable++;
  const seen = reachableFromTown(map);
  let reached = 0;
  for (const s of seen) reached += s;
  return {
    seed,
    water: water / n,
    sand: sand / n,
    rock: rock / n,
    tree: tree / n,
    connected: walkable ? reached / walkable : 0,
  };
}

/** Độ lệch so với kiểu (càng nhỏ càng hợp): tổng bình phương lệch từng tỉ lệ; seed kém liên thông bị loại (`Infinity`). */
export function styleScore(s: SeedStats, style: ScanStyle): number {
  if (s.connected < style.minConnected) return Infinity;
  return (
    (s.water - style.water) ** 2 +
    (s.sand - style.sand) ** 2 +
    (s.rock - style.rock) ** 2 +
    (s.tree - style.tree) ** 2
  );
}

/** Quét `count` seed liên tiếp từ `from`, trả `top` seed hợp kiểu nhất (điểm tăng dần) CÓ đủ cặp ô đường ở cả hàng cổng nam và bắc. */
export function scanSeeds(from: number, count: number, style: ScanStyle, top = 5): SeedStats[] {
  const rows: { s: SeedStats; score: number }[] = [];
  for (let seed = from; seed < from + count; seed++) {
    const s = scanSeed(seed);
    const score = styleScore(s, style);
    if (score === Infinity) continue;
    rows.push({ s, score });
  }
  rows.sort((a, b) => a.score - b.score || a.s.seed - b.s.seed);
  const out: SeedStats[] = [];
  for (const r of rows) {
    const map = new GameMap(templateDef(r.s.seed));
    if (findPortalPairs(map, "south").length && findPortalPairs(map, "north").length) out.push(r.s);
    if (out.length >= top) break;
  }
  return out;
}

export type PortalSide = "south" | "north";

/**
 * Cặp cột liền nhau (`col`, `col + 1`) đều là đường đất và đi bộ tới được từ trạm ở hàng cổng của `side`; trả `col`, gần tâm bản đồ trước.
 * Cổng đặt ở ranh hai cột (`x = (col + 1) * TILE`), tâm hàng (`y = (row + 0.5) * TILE`): người đi qua cổng ở giữa con đường rộng hai ô.
 */
export function findPortalPairs(map: GameMap, side: PortalSide): number[] {
  const { w, town } = map.def;
  const row = side === "south" ? SCAN_TEMPLATE.southRow : SCAN_TEMPLATE.northRow;
  const seen = reachableFromTown(map);
  const cols: number[] = [];
  for (let c = 1; c < w - 2; c++) {
    const a = row * w + c;
    if (
      map.tiles[a] === T.Dirt &&
      map.tiles[a + 1] === T.Dirt &&
      seen[a] === 1 &&
      seen[a + 1] === 1
    )
      cols.push(c);
  }
  return cols.sort((p, q) => Math.abs(p - town.cx) - Math.abs(q - town.cx) || p - q);
}

export interface PortalSpec {
  id: string;
  name: string;
  toMap: string;
  toPortal: string;
}

/**
 * Cổng của `side` ở cặp cột `col`: chỗ xuất hiện cách tâm cổng 4-6 ô về phía TRONG bản đồ (thử lệch ngang 0 / ±16 / ±32 px) cho tới khi `GameMap` dựng được
 * (xuất hiện ngoài `r`, trong `safeR`, không đè ô chặn). Không có chỗ hợp lệ thì trả `undefined` (đổi cặp cột / seed).
 */
export function placePortal(
  seed: number,
  side: PortalSide,
  col: number,
  spec: PortalSpec,
  others: readonly PortalDef[] = [],
): PortalDef | undefined {
  const t = SCAN_TEMPLATE;
  const x = (col + 1) * TILE;
  const y = ((side === "south" ? t.southRow : t.northRow) + 0.5) * TILE;
  const inward = side === "south" ? -1 : 1;
  for (const tiles of [4, 5, 6])
    for (const dx of [0, -16, 16, -32, 32]) {
      const portal: PortalDef = {
        ...spec,
        x,
        y,
        r: t.portalR,
        safeR: t.portalSafeR,
        spawn: { x: x + dx, y: y + inward * tiles * TILE },
      };
      try {
        new GameMap(templateDef(seed, { portals: [...others, portal] }));
        return portal;
      } catch {
        // chỗ xuất hiện chưa hợp lệ: thử vị trí kế
      }
    }
  return undefined;
}

export interface NewMapSpec {
  id: string;
  name: string;
  townName: string;
  wildName: string;
  seed: number;
  /** Cổng nam / bắc; bỏ trống = không có cổng ở phía đó (cổng bắc của bản đồ cuối, hoặc cổng đích CHƯA đăng ký) */
  south?: PortalSpec;
  north?: PortalSpec;
}

/** Dựng tệp soạn bản đồ mới (`<id>.logic.json`): đúng thuộc tính của các bản đồ sửa tay đã có (`handEdited`, `monsterCap` rỗng) để `map:build` sinh lớp hình tiếp. */
export function bakeNewMapFile(spec: NewMapSpec): TiledMap {
  // `Number("abc")` = NaN: bộ sinh vẫn chạy với NaN và tệp ghi ra có `seed` null (A bắt ở #1708): chặn từ đầu
  if (!Number.isInteger(spec.seed) || spec.seed < 0)
    throw new Error(`seed phải là số nguyên >= 0 (${String(spec.seed)})`);
  const probe = new GameMap(templateDef(spec.seed));
  const portals: PortalDef[] = [];
  for (const [side, ps] of [
    ["south", spec.south],
    ["north", spec.north],
  ] as const) {
    if (!ps) continue;
    const pair = findPortalPairs(probe, side)[0];
    if (pair === undefined)
      throw new Error(`seed ${spec.seed}: không có cặp ô đường ở hàng cổng ${side}`);
    const p = placePortal(spec.seed, side, pair, ps, portals);
    if (!p) throw new Error(`seed ${spec.seed}: không đặt được chỗ xuất hiện cho cổng ${ps.id}`);
    portals.push(p);
  }
  const def = templateDef(spec.seed, {
    id: spec.id,
    name: spec.name,
    townName: spec.townName,
    wildName: spec.wildName,
    portals,
  });
  const baked = bakeTiledMap(new GameMap(def));
  baked.properties = [...(baked.properties ?? []), { name: HAND_EDITED_PROPERTY, value: true }];
  return baked;
}
