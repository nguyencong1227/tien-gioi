// Bản đồ sinh tất định từ seed: client và server sinh ra cùng một bản đồ,
// nên không phải gửi dữ liệu bản đồ qua mạng.
import { MONSTER_BY_ID, MONSTER_CAP, PLAYER_RADIUS } from "./game";
import { HAN_VAN_DA_KHE, hanMaiLuDef } from "./han-mai-lu";
import { propBlocks, propErrors, type PropDef, type PropRect } from "./props";
import { mapDefFromTiled } from "./tiled";

export const TILE = 32;
export const MAP_W = 96;
export const MAP_H = 96;
export const WORLD_W = MAP_W * TILE;
export const WORLD_H = MAP_H * TILE;
export const MAP_SEED = 20261108;

export enum T {
  Grass = 0,
  TallGrass = 1,
  Dirt = 2,
  Water = 3,
  Tree = 4,
  Rock = 5,
  Stone = 6, // nền đá lát trong trấn
  Sand = 7,
}

export const BLOCKING = new Set<T>([T.Water, T.Tree, T.Rock]);

/** Lạc Hà Trấn: khu an toàn ở giữa bản đồ. */
export const TOWN: Readonly<{ cx: number; cy: number; r: number }> = {
  cx: MAP_W / 2,
  cy: MAP_H / 2,
  r: 7,
};
/** Số trùm (quái `boss: true`) SINH SẴN tối đa mỗi bản đồ (QUYET_DINH_M3 mục 55 / 56); `MapDef` kiểm lúc dựng (`checkMonsterCap`). Không tính trùm sự kiện thế giới, quái con trùm triệu hồi, đối thủ chặn đường. */
export const MAX_BOSSES_PER_MAP = 6;

export const TOWN_PX = { x: TOWN.cx * TILE, y: TOWN.cy * TILE, r: TOWN.r * TILE };

function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeNoise(seed: number, cell: number, w: number, h: number) {
  const rnd = mulberry32(seed);
  const gw = Math.ceil(w / cell) + 2;
  const gh = Math.ceil(h / cell) + 2;
  const g = Array.from({ length: gw * gh }, () => rnd());
  const smooth = (t: number) => t * t * (3 - 2 * t);
  return (x: number, y: number) => {
    const fx = x / cell,
      fy = y / cell;
    const x0 = Math.floor(fx),
      y0 = Math.floor(fy);
    const tx = smooth(fx - x0),
      ty = smooth(fy - y0);
    const v = (i: number, j: number) => g[j * gw + i];
    const a = v(x0, y0) + (v(x0 + 1, y0) - v(x0, y0)) * tx;
    const b = v(x0, y0 + 1) + (v(x0 + 1, y0 + 1) - v(x0, y0 + 1)) * tx;
    return a + (b - a) * ty;
  };
}

function generate(def: MapDef): Uint8Array {
  const { seed, w, h, town } = def;
  const tiles = new Uint8Array(w * h);
  const elev = makeNoise(seed, 14, w, h);
  const elev2 = makeNoise(seed + 1, 5, w, h);
  const forest = makeNoise(seed + 2, 9, w, h);
  const detail = mulberry32(seed + 3);

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const e = elev(x, y) * 0.75 + elev2(x, y) * 0.25;
      const f = forest(x, y);
      const r = detail();
      let t: T = T.Grass;
      if (e < 0.26) t = T.Water;
      else if (e < 0.3) t = T.Sand;
      else if (e > 0.8) t = T.Rock;
      else if (f > 0.62 && r < 0.55) t = T.Tree;
      else if (f > 0.5 && r < 0.4) t = T.TallGrass;
      else if (r < 0.03) t = T.Tree;
      // Viền bản đồ là núi đá
      if (x === 0 || y === 0 || x === w - 1 || y === h - 1) t = T.Rock;
      tiles[y * w + x] = t;
    }
  }

  // Hang trùm (bí cảnh): san thành đất để trùm và người chơi luôn đứng được (bản đồ không có `lair` không đổi một ô nào)
  if (def.lair) {
    const { cx, cy, r } = def.lair;
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++)
        if (Math.hypot(x + 0.5 - cx, y + 0.5 - cy) <= r) tiles[y * w + x] = T.Dirt;
  }

  // Lạc Hà Trấn + bốn con đường đất tỏa ra
  // Trấn có vùng riêng: chỉ dọn địa hình trong vùng thành cỏ (không còn sân đá tròn); lát đường, dựng nhà là việc của bố cục từng bản đồ
  for (const q of town.zone ?? [])
    for (let y = q.y; y < q.y + q.h; y++)
      for (let x = q.x; x < q.x + q.w; x++)
        if (x >= 1 && y >= 1 && x < w - 1 && y < h - 1) tiles[y * w + x] = T.Grass;
  for (let y = 0; !town.zone && y < h; y++) {
    for (let x = 0; x < w; x++) {
      const d = Math.hypot(x + 0.5 - town.cx, y + 0.5 - town.cy);
      if (d <= town.r) tiles[y * w + x] = T.Stone;
      else if (d <= town.r + 2 && tiles[y * w + x] !== T.Stone) tiles[y * w + x] = T.Grass;
    }
  }
  const road = (dx: number, dy: number) => {
    let x = town.cx,
      y = town.cy;
    const wob = mulberry32(seed + dx * 7 + dy * 13);
    while (x > 1 && y > 1 && x < w - 2 && y < h - 2) {
      for (let k = -1; k <= 0; k++) {
        const px = dx ? x : x + k,
          py = dy ? y : y + k;
        const i = py * w + px;
        if (tiles[i] !== T.Stone) tiles[i] = T.Dirt;
      }
      x += dx;
      y += dy;
      if (wob() < 0.25) {
        if (dx) y += wob() < 0.5 ? -1 : 1;
        else x += wob() < 0.5 ? -1 : 1;
      }
    }
  };
  road(1, 0);
  road(-1, 0);
  road(0, 1);
  road(0, -1);
  return tiles;
}

/**
 * Cổng chuyển bản đồ, nằm ở rìa bản đồ (docs/THIET_KE_NHIEU_BAN_DO.md). Cổng luôn đi theo cặp:
 * đi qua cổng A (ở bản đồ X) thì tới bản đồ `A.toMap` và xuất hiện ở `spawn` của cổng `A.toPortal`;
 * cổng `A.toPortal` phải trỏ ngược lại A (test giữ: map.test.ts).
 * Luồng tin nhắn: shared/src/travel.ts.
 */
export interface PortalDef {
  /** Duy nhất trong cả game (khác bản đồ cũng không trùng) */
  readonly id: string;
  /** Tên hiện cho người chơi, vd "Bắc Môn Quan" */
  readonly name: string;
  /** Tâm cổng (px) */
  readonly x: number;
  readonly y: number;
  /** Đứng trong bán kính này (px) quanh tâm cổng thì được gửi `travel` */
  readonly r: number;
  /**
   * Bán kính khu an toàn quanh cổng (px, không nhỏ hơn `r`): quái không sinh ra, không đuổi vào
   * (`GameMap.inSafe`). Cổng ở rìa bản đồ là nơi rất nguy hiểm (`dangerAt` ~ 1), nên người vừa tới phải được yên.
   */
  readonly safeR: number;
  /** Chỗ người đi QUA cổng này (từ bản đồ bên kia) xuất hiện (px): trong `safeR`, ngoài `r`, không chặn */
  readonly spawn: Readonly<{ x: number; y: number }>;
  /** Bản đồ đích và cổng ở bản đồ đích */
  readonly toMap: string;
  readonly toPortal: string;
}

/**
 * Vùng sinh quái / trùm theo DỮ LIỆU (docs/THIET_KE_BAN_DO_TILED.md mục 4 và 6, lát cắt S5): chữ nhật hoặc elip trong khung `x, y, w, h` (px thế giới; `x, y` là GÓC TRÊN TRÁI của khung
 * như Tiled ghi, không phải tâm). Loài `monster` chỉ sinh trong các vùng của nó khi bản đồ khai; bản đồ không khai vùng cho loài nào thì loài đó sinh theo cách cũ (`dangerAt` + `minDanger`).
 */
export interface SpawnZoneDef {
  /** `MonsterKind.id` */
  readonly monster: string;
  readonly shape: "rect" | "ellipse";
  readonly x: number;
  readonly y: number;
  readonly w: number;
  readonly h: number;
  /** Số con CÙNG loài tối đa đang sống trong vùng này (số nguyên >= 1); bỏ trống thì vùng không tự giới hạn (vẫn theo `monsterCap` của bản đồ) */
  readonly max?: number;
}

const NO_ZONES: readonly SpawnZoneDef[] = [];

/** (x, y) có nằm trong vùng không (elip: phương trình chuẩn trên khung; chữ nhật: khung kín ở cạnh trên / trái, hở ở cạnh dưới / phải). */
export function inSpawnZone(z: SpawnZoneDef, x: number, y: number): boolean {
  if (z.shape === "rect") return x >= z.x && x < z.x + z.w && y >= z.y && y < z.y + z.h;
  const rx = z.w / 2;
  const ry = z.h / 2;
  const dx = (x - (z.x + rx)) / rx;
  const dy = (y - (z.y + ry)) / ry;
  return dx * dx + dy * dy <= 1;
}

/** Hình chữ nhật của vùng trấn, tính bằng ô: góc trên trái `(x, y)`, rộng `w`, cao `h` (đều là số nguyên). */
export type TownRect = Readonly<{ x: number; y: number; w: number; h: number }>;

/**
 * Vùng quái ở phần MỞ RỘNG của bản đồ (mục 131, `docs/THIET_KE_MO_RONG_BAN_DO.md` mục 2): tự giữ `count` con, không tính vào `monsterCap` và không đổi cách sinh
 * của phần cũ (khác `spawnZones`: loài có vùng thì CHỈ sinh trong vùng). Khung như `SpawnZoneDef`, nằm hẳn ngoài `MapDef.core`, không chứa trùm.
 */
export interface OuterZoneDef extends Omit<SpawnZoneDef, "max"> {
  readonly count: number;
}

/** Điểm dịch chuyển trong bản đồ (mục 131, tài liệu mục 4); `id` duy nhất cả game, toạ độ px. */
export interface WaypointDef {
  readonly id: string;
  readonly name: string;
  readonly x: number;
  readonly y: number;
}

/** Mô tả một bản đồ: client và server cùng sinh ô từ `seed`, không gửi dữ liệu bản đồ qua mạng. */
export interface MapDef {
  readonly id: string;
  /**
   * Loại bản đồ: `world` (mặc định: một phòng sống mãi, nhiều người), `dungeon` (bí cảnh: phòng tạm của MỘT đội,
   * docs/THIET_KE_BI_CANH.md), `arena` (đấu trường chặn đường: phòng tạm của MỘT người, docs/THIET_KE_CHAN_DUONG.md)
   * hoặc `hidden` (vùng ẩn truyền thừa: phòng sống như `world` nhưng ở `HIDDEN_MAPS`, không có cổng vào, docs/THIET_KE_VUNG_AN.md).
   * Bản đồ `dungeon` / `arena` KHÔNG nằm trong `MAPS` (không có phòng thường) mà ở `DUNGEON_MAPS` / `ARENA_MAPS`;
   * khu an toàn `town` của `dungeon` là cổng vào, còn `arena` KHÔNG có khu an toàn (`inTown` / `inSafe` luôn `false`: không đứng
   * chỗ nào để né kẻ chặn đường hay hồi nhanh; `town` chỉ là chỗ đứng lúc vào, trải đá cho đẹp).
   */
  readonly kind?: "world" | "dungeon" | "arena" | "hidden";
  /** Chỉ `arena`: id bản đồ thường mà đấu trường này dựng cho (trang trí theo vùng; chỗ về sau trận là chỗ cũ trên bản đồ đó). */
  readonly arenaFor?: string;
  /** Tên bản đồ (màn chuyển cảnh, danh sách). Lạc Hà giữ "Lạc Hà Trấn" cho tương thích */
  readonly name: string;
  readonly seed: number;
  /** Kích thước tính bằng ô */
  readonly w: number;
  readonly h: number;
  /**
   * Khu an toàn (ô): tâm (số nguyên, điểm vào / hồi sinh) và bán kính.
   * Có `zone` (mục 114, #3174) thì trấn là HỢP các hình chữ nhật đó, không còn là hình tròn; `r` khi ấy chỉ còn dùng cho độ nguy hiểm (`dangerAt`)
   * và bán kính rải người quanh tâm.
   */
  readonly town: Readonly<{ cx: number; cy: number; r: number; zone?: readonly TownRect[] }>;
  /** Tên khu an toàn hiện ở HUD khi đứng trong đó; bỏ trống thì dùng `name` */
  readonly townName?: string;
  /** Tên vùng hoang hiện ở HUD khi ra ngoài khu an toàn; bỏ trống thì dùng `name` */
  readonly wildName?: string;
  /** Cổng chuyển bản đồ; bỏ trống là bản đồ không có cổng */
  readonly portals?: readonly PortalDef[];
  /**
   * Hang trùm (bí cảnh) / chỗ kẻ địch đứng lúc bắt đầu (đấu trường chặn đường): ô tâm (số nguyên) và bán kính (ô). Trùm sinh ra ĐÚNG ở tâm hang (server: PR 4b/4c), nền trong
   * bán kính được san thành đất (`T.Dirt`) nên luôn đi lại được. Client vẽ dấu hang trên bản đồ nhỏ từ `GameMap.lairPx`
   * thay vì chép toạ độ. Bỏ trống là bản đồ không có hang cố định.
   */
  readonly lair?: Readonly<{ cx: number; cy: number; r: number }>;
  /**
   * Số quái tối đa mỗi loại (khoá là `MonsterKind.id`, loại không có khoá thì không sinh ra ở bản đồ này).
   * Bỏ trống thì dùng `MONSTER_CAP` (như Lạc Hà Trấn từ trước tới giờ).
   */
  readonly monsterCap?: Readonly<Record<string, number>>;
  /** Vùng sinh quái theo dữ liệu (từ đối tượng `spawnZone` của tệp Tiled); bỏ trống là bản đồ sinh quái theo cách cũ (`dangerAt`) */
  readonly spawnZones?: readonly SpawnZoneDef[];
  /**
   * Vùng LÕI (ô) của bản đồ đã nới rộng (mục 131): `dangerAt` và cách sinh quái cũ tính theo cỡ lõi nên phần đang chạy không đổi; ra ngoài lõi công thức tiếp tục tăng tới trần 1.
   * Bỏ trống là cả bản đồ.
   */
  readonly core?: TownRect;
  /** Vùng quái của phần mở rộng (cần có `core`) */
  readonly outerZones?: readonly OuterZoneDef[];
  /** Điểm dịch chuyển trong bản đồ */
  readonly waypoints?: readonly WaypointDef[];
  /**
   * Bản đồ mà hình `seed` KHÔNG giống tệp Tiled (bản đồ mới vẽ tay): trước khi `adoptTiledMaps` nhận tệp, không kiểm điểm dịch chuyển nằm trên ô chặn (ô sinh theo seed chỉ là chỗ giữ).
   */
  readonly fileOnly?: boolean;
  /**
   * Ô DỰNG SẴN (loại ô `T`, đúng `w * h`, hàng trước cột sau) từ tệp Tiled (`mapDefFromTiled`, docs/THIET_KE_BAN_DO_TILED.md). Có thì `GameMap` dùng đúng các ô này
   * (đã gồm trấn, đường, hang: tệp là nguồn duy nhất) và KHÔNG sinh theo `seed`; không có thì sinh theo `seed` như trước.
   */
  readonly tiles?: Uint8Array;
  /** Vật đặt tay cố định (lư, cửa thất, trận đồ...: `props.ts`); vùng chặn của chúng cộng thêm vào va chạm ô, không đổi `tiles`. */
  readonly props?: readonly PropDef[];
  /**
   * Phần chặn đường của nhà và tường khu dân cư (mục 114, #3175), chữ nhật tính bằng Ô. Chặn y như ô đá nhưng KHÔNG đổi `tiles`: nền dưới chân nhà vẫn là nền, bộ rải cảnh quan không mọc đá ở đó.
   * Tính theo ô nên tra một lần mỗi điểm, dù trấn có mấy chục nhà (khác `props`: dò từng vật).
   */
  readonly walls?: readonly TownRect[];
  /** Đảo chỉ bay mới tới (ngự kiếm, mục 138.2), chữ nhật tính bằng Ô: đáp được dù không đi bộ nối về trấn. */
  readonly flyIslands?: readonly TownRect[];
}

/**
 * Một bản đồ đã sinh ô, kèm va chạm và các phép đo theo chính bản đồ đó.
 * Mọi nơi cần biết ô / va chạm / trấn nên nhận `GameMap` (vd `world.map`) thay vì đọc hằng toàn cục.
 */
export class GameMap {
  readonly tiles: Uint8Array;
  readonly worldW: number;
  readonly worldH: number;
  /** Khu an toàn tính bằng px */
  readonly townPx: Readonly<{ x: number; y: number; r: number }>;
  /** Vùng lõi tính bằng px (cả bản đồ nếu không khai `MapDef.core`) */
  readonly corePx: TownRect;
  readonly outerZones: readonly OuterZoneDef[];
  readonly waypoints: readonly WaypointDef[];
  /** Từ mép trấn tới chỗ `dangerAt` đạt 1 (px): nửa cạnh ngắn của vùng lõi trừ bán kính trấn */
  private readonly dangerSpanPx: number;
  /** Tên khu an toàn / vùng hoang để hiện ở HUD (đã có giá trị mặc định) */
  readonly townName: string;
  readonly wildName: string;
  /** Cổng chuyển bản đồ (rỗng nếu không có) */
  readonly portals: readonly PortalDef[];
  /** Số quái tối đa mỗi loại ở bản đồ này (đã có giá trị mặc định). Dùng `monsterCapOf` để tra theo id. */
  readonly monsterCap: Readonly<Record<string, number>>;
  /** Vùng sinh quái theo dữ liệu (rỗng nếu bản đồ không khai: sinh theo cách cũ). Dùng `spawnZonesOf` để tra theo loài. */
  readonly spawnZones: readonly SpawnZoneDef[];
  /** Vùng sinh gom theo loài (dựng một lần: `spawnZonesOf` không cấp phát mỗi lần gọi) */
  private readonly zonesByMonster = new Map<string, SpawnZoneDef[]>();
  /** Hang trùm tính bằng px (tâm và bán kính); `undefined` nếu bản đồ không có (xem `MapDef.lair`) */
  readonly lairPx: Readonly<{ x: number; y: number; r: number }> | undefined;

  /** Vật đặt tay (rỗng nếu không có): máy khách vẽ theo danh sách này */
  readonly props: readonly PropDef[];
  /** Vùng chặn của mọi vật (px thế giới), tính một lần */
  private readonly solids: readonly PropRect[];
  /** Ô nằm trong `MapDef.walls` (1 = chặn); `undefined` nếu bản đồ không có */
  private readonly wallTiles: Uint8Array | undefined;

  constructor(readonly def: MapDef) {
    // Con đường đất đi từ ô (cx, cy) theo từng ô: số lẻ làm chỉ số mảng lệch và ghi hụt mà không báo lỗi
    for (const [field, v] of [
      ["w", def.w],
      ["h", def.h],
      ["town.cx", def.town.cx],
      ["town.cy", def.town.cy],
      ...(def.lair
        ? ([
            ["lair.cx", def.lair.cx],
            ["lair.cy", def.lair.cy],
          ] as const)
        : []),
    ] as const)
      if (!Number.isInteger(v))
        throw new Error(`MapDef ${def.id}: ${field} phải là số nguyên (${v})`);
    if (def.tiles) {
      if (def.tiles.length !== def.w * def.h)
        throw new Error(
          `MapDef ${def.id}: tiles có ${def.tiles.length} ô, cần ${def.w * def.h} (w * h)`,
        );
      for (let i = 0; i < def.tiles.length; i++)
        if (def.tiles[i]! > T.Sand)
          throw new Error(`MapDef ${def.id}: tiles[${i}] = ${def.tiles[i]} không phải loại ô T`);
      this.tiles = Uint8Array.from(def.tiles); // chép: sửa mảng nguồn sau đó không làm đổi va chạm
    } else this.tiles = generate(def);
    this.worldW = def.w * TILE;
    this.worldH = def.h * TILE;
    this.townPx = { x: def.town.cx * TILE, y: def.town.cy * TILE, r: def.town.r * TILE };
    this.checkTownZone();
    this.corePx = this.buildCore();
    this.dangerSpanPx = Math.min(this.corePx.w, this.corePx.h) * 0.5 - this.townPx.r;
    // Trấn phủ kín nửa bản đồ thì dangerAt chia cho 0 hoặc số âm
    if (!(this.dangerSpanPx > 0))
      throw new Error(`MapDef ${def.id}: bán kính trấn phải nhỏ hơn nửa cạnh ngắn của bản đồ`);
    this.townName = def.townName ?? def.name;
    this.wildName = def.wildName ?? def.name;
    this.portals = def.portals ?? [];
    this.monsterCap = def.monsterCap ?? MONSTER_CAP;
    this.spawnZones = def.spawnZones ?? [];
    this.lairPx = def.lair
      ? { x: def.lair.cx * TILE, y: def.lair.cy * TILE, r: def.lair.r * TILE }
      : undefined;
    this.props = def.props ?? [];
    this.solids = this.props.flatMap(propBlocks);
    this.wallTiles = this.buildWalls();
    this.checkProps();
    this.checkLair();
    this.checkPortals();
    this.checkMonsterCap();
    this.checkSpawnZones();
    this.outerZones = def.outerZones ?? [];
    this.checkOuterZones();
    this.waypoints = def.waypoints ?? [];
    this.checkWaypoints();
    for (const z of this.spawnZones) {
      const list = this.zonesByMonster.get(z.monster);
      if (list) list.push(z);
      else this.zonesByMonster.set(z.monster, [z]);
    }
  }

  /** Rải `walls` ra lưới ô. Sai (lẻ, rỗng, lọt ra viền núi) hoặc bít tâm trấn / tâm hang thì báo ngay khi dựng bản đồ; cổng do `checkPortals` kiểm. */
  private buildWalls(): Uint8Array | undefined {
    const { id, w, h, walls } = this.def;
    if (!walls?.length) return undefined;
    const at = `MapDef ${id}: tường`;
    const out = new Uint8Array(w * h);
    for (const q of walls) {
      if (![q.x, q.y, q.w, q.h].every(Number.isInteger) || q.w < 1 || q.h < 1)
        throw new Error(`${at}: hình chữ nhật phải có toạ độ nguyên, w và h >= 1`);
      if (q.x < 1 || q.y < 1 || q.x + q.w > w - 1 || q.y + q.h > h - 1)
        throw new Error(`${at}: không nằm gọn trong bản đồ`);
      for (let y = q.y; y < q.y + q.h; y++) out.fill(1, y * w + q.x, y * w + q.x + q.w);
    }
    for (const [name, c] of [
      ["tâm trấn", this.townPx],
      ["tâm hang", this.lairPx],
    ] as const) {
      if (!c) continue;
      // tâm nằm đúng góc ô: xét cả bốn ô mà thân người chạm tới
      for (const dx of [-PLAYER_RADIUS, PLAYER_RADIUS])
        for (const dy of [-PLAYER_RADIUS, PLAYER_RADIUS])
          if (out[Math.floor((c.y + dy) / TILE) * w + Math.floor((c.x + dx) / TILE)])
            throw new Error(`${at}: chặn ${name}`);
    }
    return out;
  }

  /** Vật sai (loại lạ, ra ngoài bản đồ) hoặc chặn chỗ đứng ở trấn / tâm hang: báo ngay khi dựng bản đồ. Cổng do `checkPortals` kiểm. */
  private checkProps() {
    const errs = propErrors(this.props, this.worldW, this.worldH, TILE);
    for (const [name, c] of [
      ["tâm trấn", this.townPx],
      ["tâm hang", this.lairPx],
    ] as const)
      if (c && this.propBlocked(c.x, c.y, PLAYER_RADIUS)) errs.push(`vật chặn ${name}`);
    if (errs.length) throw new Error(`MapDef ${this.def.id}: ${errs.join("; ")}`);
  }

  /** Hình vuông cạnh 2r quanh (x, y) có đè lên vùng chặn của vật nào không (cạnh trên / trái kín, dưới / phải hở, như ô). */
  propBlocked(x: number, y: number, r: number): boolean {
    for (const s of this.solids)
      if (x + r >= s.x && x - r < s.x + s.w && y + r >= s.y && y - r < s.y + s.h) return true;
    return false;
  }

  /**
   * Hang trùm sai chỗ (không nằm gọn trong bản đồ, đè lên khu an toàn): báo ngay khi dựng bản đồ. Nền hang đã được `generate`
   * san phẳng nên không cần kiểm ô chặn; chỉ cần hang không bị khu an toàn (vẽ sau) nuốt mất.
   */
  private checkLair() {
    const l = this.def.lair;
    if (!l) return;
    const at = `MapDef ${this.def.id}: hang trùm`;
    if (!Number.isFinite(l.r) || !(l.r >= 1)) throw new Error(`${at}: r phải >= 1 ô (${l.r})`);
    // Viền bản đồ là núi đá: hang phải nằm gọn trong phần còn lại
    if (
      l.cx - l.r < 1 ||
      l.cy - l.r < 1 ||
      l.cx + l.r > this.def.w - 2 ||
      l.cy + l.r > this.def.h - 2
    )
      throw new Error(`${at}: không nằm gọn trong bản đồ`);
    const { zone, cx, cy, r } = this.def.town;
    const near = zone
      ? zone.some((q) => {
          const dx = Math.max(q.x - l.cx, 0, l.cx - (q.x + q.w));
          const dy = Math.max(q.y - l.cy, 0, l.cy - (q.y + q.h));
          return Math.hypot(dx, dy) <= l.r + 2;
        })
      : Math.hypot(l.cx - cx, l.cy - cy) <= l.r + r + 2;
    if (near) throw new Error(`${at}: quá gần khu an toàn`);
  }

  /** Cổng sai chỗ (ngoài bản đồ, nằm trên ô chặn) làm người chơi kẹt hoặc không đi được: báo ngay khi dựng bản đồ. */
  private checkPortals() {
    const ids = new Set<string>();
    for (const p of this.portals) {
      const at = `MapDef ${this.def.id}: cổng ${p.id}`;
      if (typeof p.id !== "string" || !p.id || ids.has(p.id))
        throw new Error(`${at}: id rỗng hoặc trùng`);
      ids.add(p.id);
      for (const [f, v] of [
        ["x", p.x],
        ["y", p.y],
        ["r", p.r],
        ["safeR", p.safeR],
        ["spawn.x", p.spawn.x],
        ["spawn.y", p.spawn.y],
      ] as const)
        if (!Number.isFinite(v)) throw new Error(`${at}: ${f} phải là số hữu hạn (${v})`);
      if (!(p.r > 0) || p.safeR < p.r) throw new Error(`${at}: cần 0 < r <= safeR`);
      if (this.isBlockedPx(p.x, p.y)) throw new Error(`${at}: tâm cổng nằm trên ô chặn`);
      if (this.circleBlocked(p.spawn.x, p.spawn.y, PLAYER_RADIUS))
        throw new Error(`${at}: chỗ xuất hiện nằm trên ô chặn`);
      const dSpawn = Math.hypot(p.spawn.x - p.x, p.spawn.y - p.y);
      if (dSpawn <= p.r || dSpawn > p.safeR)
        throw new Error(`${at}: chỗ xuất hiện phải ngoài r và trong safeR của cổng`);
    }
  }

  private checkMonsterCap() {
    let bosses = 0;
    for (const [id, n] of Object.entries(this.monsterCap)) {
      if (!Object.prototype.hasOwnProperty.call(MONSTER_BY_ID, id))
        throw new Error(`MapDef ${this.def.id}: monsterCap có loại quái lạ "${id}"`);
      if (!Number.isInteger(n) || n < 0)
        throw new Error(`MapDef ${this.def.id}: monsterCap.${id} phải là số nguyên >= 0 (${n})`);
      if (MONSTER_BY_ID[id]!.boss) bosses += n;
    }
    // LUẬT CHUNG (QUYET_DINH_M3 mục 55 / 56): tối đa `MAX_BOSSES_PER_MAP` trùm sinh sẵn mỗi bản đồ (quái `boss: true` trong `monsterCap`). Không tính trùm sự kiện thế giới,
    // quái con trùm triệu hồi, đối thủ chặn đường (phòng solo): ba thứ đó không nằm trong `monsterCap`.
    if (bosses > MAX_BOSSES_PER_MAP)
      throw new Error(
        `MapDef ${this.def.id}: ${bosses} trùm sinh sẵn vượt giới hạn ${MAX_BOSSES_PER_MAP} mỗi bản đồ (monsterCap)`,
      );
  }

  /**
   * Vùng sinh sai (loài lạ, số không hữu hạn, khung rỗng, tràn ra ngoài bản đồ hay đè viền núi, `max` không phải số nguyên >= 1): báo ngay khi dựng bản đồ. Chỗ đứng có hợp lệ thật hay không
   * (ô chặn, khu an toàn, liên thông) là việc của `spawnZoneViolations` ở server, kiểm trên dữ liệu thật.
   */
  private checkSpawnZones() {
    this.spawnZones.forEach((z, i) => {
      const at = `MapDef ${this.def.id}: vùng sinh #${i + 1}`;
      if (!Object.prototype.hasOwnProperty.call(MONSTER_BY_ID, z.monster))
        throw new Error(`${at}: loại quái lạ "${String(z.monster)}"`);
      if (z.shape !== "rect" && z.shape !== "ellipse")
        throw new Error(`${at}: shape phải là rect hoặc ellipse`);
      for (const [f, v] of [
        ["x", z.x],
        ["y", z.y],
        ["w", z.w],
        ["h", z.h],
      ] as const)
        if (!Number.isFinite(v)) throw new Error(`${at}: ${f} phải là số hữu hạn (${v})`);
      if (!(z.w >= TILE) || !(z.h >= TILE))
        throw new Error(`${at}: khung phải rộng / cao ít nhất một ô (${TILE} px)`);
      // Viền bản đồ là núi đá một ô: vùng nằm gọn trong phần còn lại
      if (
        z.x < TILE ||
        z.y < TILE ||
        z.x + z.w > this.worldW - TILE ||
        z.y + z.h > this.worldH - TILE
      )
        throw new Error(`${at}: không nằm gọn trong bản đồ (bỏ viền một ô)`);
      if (z.max !== undefined && (!Number.isInteger(z.max) || z.max < 1))
        throw new Error(`${at}: max phải là số nguyên >= 1 (${z.max})`);
    });
  }

  private buildCore(): TownRect {
    const c = this.def.core;
    if (!c) return { x: 0, y: 0, w: this.worldW, h: this.worldH };
    const { cx, cy } = this.def.town;
    if (
      ![c.x, c.y, c.w, c.h].every(Number.isInteger) ||
      c.x < 0 ||
      c.y < 0 ||
      c.x + c.w > this.def.w ||
      c.y + c.h > this.def.h ||
      cx < c.x ||
      cy < c.y ||
      cx >= c.x + c.w ||
      cy >= c.y + c.h
    )
      throw new Error(`MapDef ${this.def.id}: core phải là ô nguyên, trong bản đồ, chứa tâm trấn`);
    return { x: c.x * TILE, y: c.y * TILE, w: c.w * TILE, h: c.h * TILE };
  }

  /** (x, y) px có thuộc vùng lõi không (bản đồ không khai `core` thì luôn có). */
  inCore(x: number, y: number): boolean {
    if (!this.def.core) return true;
    const c = this.corePx;
    return x >= c.x && y >= c.y && x < c.x + c.w && y < c.y + c.h;
  }

  private checkOuterZones() {
    this.outerZones.forEach((z, i) => {
      const at = `MapDef ${this.def.id}: vùng mở rộng #${i + 1}`;
      if (!this.def.core) throw new Error(`${at}: bản đồ chưa khai core`);
      if (!Object.prototype.hasOwnProperty.call(MONSTER_BY_ID, z.monster))
        throw new Error(`${at}: loại quái lạ "${String(z.monster)}"`);
      if (MONSTER_BY_ID[z.monster]!.boss) throw new Error(`${at}: không được chứa trùm`);
      if (z.shape !== "rect" && z.shape !== "ellipse")
        throw new Error(`${at}: shape phải là rect hoặc ellipse`);
      if (![z.x, z.y, z.w, z.h].every(Number.isFinite) || !(z.w >= TILE) || !(z.h >= TILE))
        throw new Error(`${at}: khung phải hữu hạn, rộng / cao ít nhất một ô`);
      if (
        z.x < TILE ||
        z.y < TILE ||
        z.x + z.w > this.worldW - TILE ||
        z.y + z.h > this.worldH - TILE
      )
        throw new Error(`${at}: không nằm gọn trong bản đồ (bỏ viền một ô)`);
      const c = this.corePx;
      if (z.x < c.x + c.w && z.x + z.w > c.x && z.y < c.y + c.h && z.y + z.h > c.y)
        throw new Error(`${at}: phải nằm hẳn ngoài vùng lõi`);
      if (!Number.isInteger(z.count) || z.count < 1)
        throw new Error(`${at}: count phải là số nguyên >= 1 (${z.count})`);
    });
  }

  private checkWaypoints() {
    const ids = new Set<string>();
    for (const p of this.waypoints) {
      const at = `MapDef ${this.def.id}: điểm dịch chuyển ${p.id}`;
      if (typeof p.id !== "string" || !p.id || ids.has(p.id))
        throw new Error(`${at}: id rỗng hoặc trùng`);
      ids.add(p.id);
      if (!Number.isFinite(p.x) || !Number.isFinite(p.y))
        throw new Error(`${at}: toạ độ phải hữu hạn`);
      if (!(this.def.fileOnly && !this.def.tiles) && this.circleBlocked(p.x, p.y, PLAYER_RADIUS))
        throw new Error(`${at}: nằm trên ô chặn`);
    }
  }

  /** Tìm điểm dịch chuyển theo id (id đến từ client: id lạ trả `undefined`). */
  waypoint(id: unknown): WaypointDef | undefined {
    return typeof id === "string" ? this.waypoints.find((p) => p.id === id) : undefined;
  }

  /** Các vùng sinh của loài `id` (rỗng: bản đồ không khai vùng cho loài này, sinh theo cách cũ). Id lạ cũng rỗng. */
  spawnZonesOf(id: string): readonly SpawnZoneDef[] {
    return this.zonesByMonster.get(id) ?? NO_ZONES;
  }

  /** Số quái tối đa của loại `id` ở bản đồ này (loại không khai báo là 0). Id lạ cũng là 0. */
  monsterCapOf(id: string): number {
    return Object.prototype.hasOwnProperty.call(this.monsterCap, id) ? this.monsterCap[id] : 0;
  }

  /** Tìm cổng theo id (id có thể đến từ client: id lạ trả `undefined`). */
  portal(id: unknown): PortalDef | undefined {
    return typeof id === "string" ? this.portals.find((p) => p.id === id) : undefined;
  }

  /** Cổng mà (x, y) đang đứng trong tầm `r` (điều kiện để gửi `travel`); không có thì `undefined`. */
  portalNear(x: number, y: number): PortalDef | undefined {
    return this.portals.find((p) => Math.hypot(x - p.x, y - p.y) <= p.r);
  }

  /** Vùng trấn sai (lẻ, rỗng, lọt ra viền núi, không chứa điểm vào) thì báo ngay khi dựng bản đồ. */
  private checkTownZone() {
    const { zone, cx, cy } = this.def.town;
    if (!zone) return;
    const at = `MapDef ${this.def.id}: vùng trấn`;
    for (const q of zone) {
      if (![q.x, q.y, q.w, q.h].every(Number.isInteger) || q.w < 1 || q.h < 1)
        throw new Error(`${at}: hình chữ nhật phải có toạ độ nguyên, w và h >= 1`);
      if (q.x < 1 || q.y < 1 || q.x + q.w > this.def.w - 1 || q.y + q.h > this.def.h - 1)
        throw new Error(`${at}: không nằm gọn trong bản đồ`);
    }
    if (!zone.some((q) => cx >= q.x && cx < q.x + q.w && cy >= q.y && cy < q.y + q.h))
      throw new Error(`${at}: không chứa tâm trấn (${cx}, ${cy})`);
  }

  /**
   * Khu an toàn: trong trấn (cộng `pad`) hoặc trong `safeR` của một cổng (cộng `pad`).
   * Quái không sinh ra, không đuổi vào, không tấn công người đứng trong khu an toàn: nơi nào đang dùng `inTown`
   * để quyết định chuyện đó thì dùng `inSafe`; `inTown` chỉ còn nghĩa "đang ở trấn" (hồi phục nhanh, tên khu, âm nhạc).
   */
  inSafe(x: number, y: number, pad = 0): boolean {
    if (this.def.kind === "arena") return false; // đấu trường chặn đường không có khu an toàn
    if (this.inTown(x, y, pad)) return true;
    return this.portals.some((p) => Math.hypot(x - p.x, y - p.y) <= p.safeR + pad);
  }

  tileAt(tx: number, ty: number): T {
    if (tx < 0 || ty < 0 || tx >= this.def.w || ty >= this.def.h) return T.Rock;
    return this.tiles[ty * this.def.w + tx] as T;
  }

  /** Ô (tx, ty) chặn đường: nước, cây, đá, nhà, tường; ngoài bản đồ cũng là chặn. Nơi xét theo ô dùng hàm này thay cho `BLOCKING.has(tileAt(...))`. Không gồm `props` (có thể nhỏ hơn ô). */
  tileBlocked(tx: number, ty: number): boolean {
    return BLOCKING.has(this.tileAt(tx, ty)) || this.wallTiles?.[ty * this.def.w + tx] === 1;
  }

  isBlockedPx(x: number, y: number): boolean {
    return this.isBlockedTile(x, y) || this.propBlocked(x, y, 0);
  }

  private isBlockedTile(x: number, y: number): boolean {
    return this.tileBlocked(Math.floor(x / TILE), Math.floor(y / TILE));
  }

  /** Kiểm tra hình tròn bán kính r có chạm ô chặn hay vật chặn không. */
  circleBlocked(x: number, y: number, r: number): boolean {
    return (
      this.isBlockedTile(x - r, y - r) ||
      this.isBlockedTile(x + r, y - r) ||
      this.isBlockedTile(x - r, y + r) ||
      this.isBlockedTile(x + r, y + r) ||
      this.isBlockedTile(x, y) ||
      // vật có thể hẹp hơn 2r nên so cả hình, không chỉ 5 điểm
      this.propBlocked(x, y, r)
    );
  }

  /** Di chuyển có trượt theo tường (tách trục X/Y). Dùng chung client và server. */
  moveWithCollision(x: number, y: number, dx: number, dy: number, r: number) {
    let nx = x + dx,
      ny = y;
    if (this.circleBlocked(nx, ny, r)) nx = x;
    ny = y + dy;
    if (this.circleBlocked(nx, ny, r)) ny = y;
    return { x: nx, y: ny };
  }

  inTown(x: number, y: number, pad = 0): boolean {
    if (this.def.kind === "arena") return false; // không hồi nhanh / không tính là trấn
    const zone = this.def.town.zone;
    if (!zone) return Math.hypot(x - this.townPx.x, y - this.townPx.y) <= this.townPx.r + pad;
    return this.zoneDist(x, y) <= pad;
  }

  /** Khoảng cách (px) từ điểm tới vùng trấn `town.zone` (0 nếu ở trong). Chỉ gọi khi bản đồ có `zone`. */
  private zoneDist(x: number, y: number): number {
    let best = Infinity;
    for (const q of this.def.town.zone!) {
      const dx = Math.max(q.x * TILE - x, 0, x - (q.x + q.w) * TILE);
      const dy = Math.max(q.y * TILE - y, 0, y - (q.y + q.h) * TILE);
      best = Math.min(best, Math.hypot(dx, dy));
    }
    return best;
  }

  /**
   * Độ nguy hiểm theo khoảng cách tới trấn: 0..1. Đạt 1 ở khoảng cách bằng nửa cạnh NGẮN của bản đồ
   * (bản đồ vuông thì là nửa cạnh, như trước); bản đồ chữ nhật không bị "dài" làm loãng.
   * Trấn theo vùng (`town.zone`) đo từ MÉP vùng: trấn rộng ra thì dải ít nguy hiểm lùi theo, bãi săn cấp thấp không bị vùng nuốt mất (mục 114.7).
   */
  dangerAt(x: number, y: number): number {
    const past = this.def.town.zone
      ? this.zoneDist(x, y)
      : Math.hypot(x - this.townPx.x, y - this.townPx.y) - this.townPx.r;
    return Math.min(1, Math.max(0, past / this.dangerSpanPx));
  }

  /**
   * Bán kính (px) quanh tâm trấn mà ở đó `dangerAt = danger`: nghịch đảo của `dangerAt` theo khoảng cách.
   * Nơi vẽ vòng nguy hiểm (bản đồ nhỏ / lớn, mũi tên chỉ đường) gọi hàm này, không tự chép công thức.
   * Trấn theo vùng thì chỉ XẤP XỈ (vòng quanh tâm, bắt đầu từ bán kính hình tròn cùng diện tích với vùng).
   */
  dangerRadius(danger: number): number {
    const zone = this.def.town.zone;
    const base = zone
      ? Math.sqrt(zone.reduce((sum, q) => sum + q.w * q.h, 0) / Math.PI) * TILE
      : this.townPx.r;
    return base + danger * this.dangerSpanPx;
  }
}

export const DEFAULT_MAP_ID = "lac_ha";
/** Bản đồ thứ hai: khu săn mạnh hơn, nối với Lạc Hà Trấn bằng cổng ở rìa phía bắc / nam. */
export const HAC_PHONG_ID = "hac_phong";
/** Bản đồ thứ ba (M6, #404): đầm lầy sương cho Kim Đan, nối với Hắc Phong Cốc bằng cổng ở rìa bắc / nam. */
export const AM_SUONG_ID = "am_suong";
/** Bản đồ thứ tư (M7.5, #506): băng nguyên cho Nguyên Anh, nối với Âm Sương Trạch bằng cổng ở rìa bắc / nam. */
export const HAN_VAN_ID = "han_van";
/** Bản đồ thứ năm (mục 75, #1467 / A2): thảo nguyên khô + tuyết thưa cho Hóa Thần, sau cửa ải Tuyết Đao Quan; nối với Hàn Vân Lĩnh bằng cổng ở rìa nam (cổng bắc còn trống tới khi có Uy Vân Kinh). */
export const LANG_HOANG_ID = "lang_hoang";
/** Bản đồ thứ sáu (mục 75, #1467 / A2 lát 2): kinh đô Lương Quốc bị huyết trận bao quanh, sau Lang Hoang; nối với Lang Hoang bằng cổng ở rìa nam (cổng bắc còn trống tới khi có bản đồ sau). */
export const UY_VAN_ID = "uy_van";
/** Bản đồ thứ bảy (mục 75 đợt 2, #1663 lát 7-D, chương 7): đáy Vĩnh Triều Hải lộ ra khi triều rút cho Luyện Hư, sau Uy Vân Kinh; nối với Uy Vân Kinh bằng cổng ở rìa nam, với U Hồn Điện bằng cổng ở rìa bắc. */
export const TRIEU_KHU_ID = "trieu_khu";
/** Bản đồ thứ tám (mục 75 đợt 2, #1663 lát 7-D, chương 8): sa mạc tàn tích điện của Hạt tộc cho Hợp Thể, sau Triều Khư; nối với Triều Khư bằng cổng ở rìa nam (cổng bắc còn trống: Kiếm Trạch là đợt 3). */
export const U_HON_DIEN_ID = "u_hon_dien";
/** Bản đồ thứ chín (mục 75 đợt 3, #1703, chương 9): chiến trường Đoạn Thiên, đất xám và kiếm cắm thành rừng, cho Đại Thừa, sau U Hồn Điện; nối với U Hồn Điện bằng cổng ở rìa nam và với Thiên Môn Hạ bằng cổng ở rìa bắc (trạm Tiểu Phong Quan). Tệp do B làm ở #1713 / #1716, đăng ký ở PR của A. */
export const KIEM_TRACH_ID = "kiem_trach";
/** Bản đồ thứ mười (mục 75 đợt 3, #1703, chương 10): dưới chân cửa trời, băng trắng và dây xích phong ấn, cho Độ Kiếp, sau Kiếm Trạch (bản đồ cuối của mạch chính, KHÔNG có cổng bắc); trạm Bến Cuối. Tệp do B làm ở #1716. */
export const THIEN_MON_HA_ID = "thien_mon_ha";
/** Bản đồ yêu tộc đầu tiên (mục 83 đợt 4, `docs/COT_TRUYEN.md` 11.3, A5): rừng của Hồ tộc cho Trúc Cơ - Kim Đan, NHÁNH PHỤ ngoài mạch chính, vào bằng cổng phụ `hac_phong_dong` của Hắc Phong Cốc (không có cổng bắc). MỞ NHƯNG TRỐNG (`monsterCap {}`, chưa NPC / quái) tới khi D / E đổ nội dung. */
export const HO_LAM_HAI_ID = "ho_lam_hai";
/** Bản đồ yêu tộc thứ hai (mục 83 đợt 4, A5-2): bãi hoang của Xà tộc cho Kim Đan, NHÁNH PHỤ của Âm Sương Trạch qua cổng phụ `am_suong_tay` ở rìa TÂY (không có cổng bắc). MỞ NHƯNG TRỐNG như Hồ Lâm Hải. */
export const MA_XA_HOANG_ID = "ma_xa_hoang";
/** Bản đồ yêu tộc thứ ba (mục 83 đợt 4, A5-3): sơn mạch tuyết của Hùng tộc (gấu trọng lời thề, chư hầu Tuyết Bằng) cho Nguyên Anh, NHÁNH PHỤ của Hàn Vân Lĩnh qua cổng phụ `han_van_tay` ở rìa TÂY (không có cổng bắc). MỞ NHƯNG TRỐNG như hai bản đồ trước. */
export const U_HUNG_LINH_ID = "u_hung_linh";
/** Bản đồ yêu tộc thứ tư (mục 83 đợt 4, A5-4): rừng cỏ sắc của Hổ tộc (cọp hiếu chiến, tranh ngôi đầu yêu tộc với Tuyết Bằng) cho Hóa Thần, NHÁNH PHỤ của Lang Hoang qua cổng phụ `lang_hoang_dong` ở rìa ĐÔNG (không có cổng bắc). MỞ NHƯNG TRỐNG như các bản đồ trước. */
export const LIET_HO_HOANG_ID = "liet_ho_hoang";
/** Bản đồ yêu tộc thứ năm (mục 83 đợt 4, A5-5): sơn mạch chùa của Viên tộc (vượn hiếu học, bắt chước người, nghe kinh dưới chùa Kim Cương) cho Hóa Thần - Luyện Hư, NHÁNH PHỤ của Uy Vân Kinh qua cổng phụ `uy_van_dong` ở rìa ĐÔNG (không có cổng bắc). MỞ NHƯNG TRỐNG như các bản đồ trước. */
export const LINH_VIEN_SON_ID = "linh_vien_son";
/** Hàn Giao Lĩnh (mục 121, #3665): quê nhà Giao tộc; CHƯA mở cổng (mục 127). */
export const HAN_GIAO_LINH_ID = "han_giao_linh";
/** Mê Hạt Hoang (mục 134, #3746): hoang mạc quê nhà của Hạt tộc; CHƯA mở cổng. */
export const ME_HAT_HOANG_ID = "me_hat_hoang";
/**
 * Bản đồ NHÁNH PHỤ ngoài mạch chính (mục 83 đợt 4: bản đồ yêu tộc): KHÔNG có dòng `CHAPTERS`, không có cổng `<id>_bac`, không nằm trên trục bắc-nam của mạch truyện; vào bằng cổng phụ ở một bản đồ của mạch chính.
 * Các test "trục bắc-nam / một dòng chương mỗi bản đồ" lọc bản đồ này ra; thêm bản đồ yêu tộc mới thì thêm id vào đây.
 */
export const BRANCH_MAP_IDS: readonly string[] = [
  HO_LAM_HAI_ID,
  MA_XA_HOANG_ID,
  U_HUNG_LINH_ID,
  LIET_HO_HOANG_ID,
  LINH_VIEN_SON_ID,
];

/**
 * ĐỊNH NGHĨA SINH THEO `seed` của bốn bản đồ thường: nguồn gốc cũ, nay là "đồng hồ chuẩn" của test và đầu vào của công cụ `npm run map:bake -w server`
 * (sinh ra `shared/maps/<id>.logic.json`). Trò chơi KHÔNG dựng bản đồ từ đây mà từ `MAPS` (đọc tệp); đấu trường chặn đường vẫn lấy `seed` / tên từ đây.
 * Toạ độ cổng (px) đã đối chiếu với ô sinh từ seed: cổng nằm ở đầu mút con đường đất, ô xung quanh đi lại được (test giữ). Đổi seed / kích thước thì phải đặt lại cổng.
 * Khi một bản đồ đầu tiên được sửa TAY (lát cắt S6), nó ra khỏi danh sách này (tệp thành nguồn duy nhất) và test "đồng hồ chuẩn" của nó bị gỡ.
 */
export const PROCEDURAL_MAPS: readonly MapDef[] = [
  {
    id: DEFAULT_MAP_ID,
    name: "Lạc Hà Trấn",
    seed: MAP_SEED,
    w: MAP_W,
    h: MAP_H,
    town: TOWN,
    townName: "Lạc Hà Trấn",
    wildName: "Vân Mộng Sơn",
    portals: [
      {
        id: "lac_ha_bac",
        name: "Bắc Môn Quan",
        x: 1536,
        y: 112,
        r: 64,
        safeR: 192,
        spawn: { x: 1536, y: 240 },
        toMap: HAC_PHONG_ID,
        toPortal: "hac_phong_nam",
      },
    ],
  },
  {
    id: HAC_PHONG_ID,
    name: "Hắc Phong Cốc",
    seed: 20261111,
    w: 128,
    h: 96,
    // Trạm an toàn nằm sát cổng phía nam: người mới tới thấy trạm trước, càng đi lên bắc càng nguy hiểm
    town: { cx: 64, cy: 84, r: 5 },
    townName: "Thanh Lộ Trạm",
    wildName: "Hắc Phong Cốc",
    portals: [
      {
        id: "hac_phong_nam",
        name: "Nam Môn Quan",
        x: 2112,
        y: 2960,
        r: 64,
        safeR: 192,
        spawn: { x: 2112, y: 2832 },
        toMap: DEFAULT_MAP_ID,
        toPortal: "lac_ha_bac",
      },
      // Cổng bắc (M6, #404): đầu mút đường đất phía bắc (ô 64-65, hàng 2-3), tâm ở giữa hai ô đường; tên khác "Bắc Môn Quan" của Lạc Hà
      {
        id: "hac_phong_bac",
        name: "Vọng Trạch Quan",
        x: 2080,
        y: 112,
        r: 64,
        safeR: 192,
        spawn: { x: 2080, y: 240 },
        toMap: AM_SUONG_ID,
        toPortal: "am_suong_nam",
      },
      // Cổng phụ (mục 83 đợt 4, A5): lối vào Hồ Lâm Hải, ở rìa ĐÔNG giữa bản đồ (ô 123, hàng 37; cách rìa 4,5 ô nên vẫn thoả luật "cổng sát rìa" của `map.test.ts`). KHÔNG phải đầu mút đường đất như hai cổng chính: bộ sinh
      // để rìa đông là cây / nước, nên cổng nằm trong một khoảng trống bán kính 3 ô, liên thông với trạm (đi bộ ~75 ô). Chỗ xuất hiện cách tâm 80 px về phía tây (trong rìa trống đó). Seed của Hắc Phong KHÔNG đổi (ô giữ nguyên,
      // tệp lưu vẫn hợp lệ); chỉ thêm khu an toàn bán kính 192 px quanh cổng nên quái sinh sau tránh vùng đó. Cổng nối thêm vào CUỐI mảng: `portals[0]` vẫn là cổng nam.
      {
        id: "hac_phong_dong",
        name: "Vọng Hồ Quan",
        x: 3952,
        y: 1200,
        r: 64,
        safeR: 192,
        spawn: { x: 3872, y: 1200 },
        toMap: HO_LAM_HAI_ID,
        toPortal: "ho_lam_hai_nam",
      },
    ],
    // Tạm dùng các loại quái hiện có (không có Linh Thố); loại quái riêng của bản đồ thêm ở PR nội dung
    monsterCap: { lang: 20, ho: 36, mang: 6 },
  },
  {
    id: AM_SUONG_ID,
    name: "Âm Sương Trạch",
    // Seed chọn bằng cách quét 400 seed (server/src/balance/zz-scan, đã bỏ): đường nam tới sát rìa, liên thông 96% từ trạm, đủ chỗ cho từng loài
    // theo vùng nguy hiểm (sức chứa >= 300 lần số quái), nước + cát 20% (nhiều nhất bộ sinh ô cho phép)
    seed: 20261974,
    w: 128,
    h: 112,
    // Trạm an toàn ở phía nam, cách cổng ~10 ô: người mới tới thấy trạm trước, càng đi lên bắc càng nguy hiểm (như Hắc Phong Cốc)
    town: { cx: 64, cy: 98, r: 5 },
    townName: "Vọng Sương Trạm",
    wildName: "Âm Sương Trạch",
    portals: [
      {
        id: "am_suong_nam",
        name: "Hồi Phong Quan",
        // Đầu mút đường đất phía nam (ô 61-62, hàng 108), tâm ở giữa hai ô đường
        x: 1984,
        y: 3472,
        r: 64,
        safeR: 192,
        spawn: { x: 1984, y: 3344 },
        toMap: HAC_PHONG_ID,
        toPortal: "hac_phong_bac",
      },
      // Cổng bắc (M7.5, #506): đầu mút đường đất phía bắc (ô 66-67, hàng 3-4; đường lượn nhẹ nên hàng 2 và 5-7 lệch sang 67-68), tâm ở giữa hai ô đường ở hàng 3. Seed của Âm Sương KHÔNG đổi (ô giữ nguyên, tệp lưu
      // vẫn hợp lệ); chỉ thêm khu an toàn bán kính 192 px quanh cổng ở rìa bắc, nên quái sinh sau này tránh vùng đó (vị trí sinh ngẫu nhiên khác trước).
      {
        id: "am_suong_bac",
        name: "Lăng Hàn Quan",
        x: 2144,
        y: 112,
        r: 64,
        safeR: 192,
        spawn: { x: 2144, y: 240 },
        toMap: HAN_VAN_ID,
        toPortal: "han_van_nam",
      },
      // Cổng phụ (mục 83 đợt 4, A5-2): lối vào Ma Xà Hoang, ở rìa TÂY phía nam (ô 4, hàng 103; cách rìa 4,5 ô nên thoả luật "cổng sát rìa" của `map.test.ts`; bộ sinh để rìa là cây / nước nên cổng nằm trong khoảng trống bán kính 3 ô, liên thông
      // với trạm, cách ~60 ô). Chỗ xuất hiện cách tâm 80 px về phía đông. Seed của Âm Sương KHÔNG đổi (ô giữ nguyên); chỉ thêm khu an toàn bán kính 192 px quanh cổng nên quái sinh sau tránh vùng đó. Nối CUỐI mảng: `portals[0]` vẫn là cổng nam.
      {
        id: "am_suong_tay",
        name: "Vọng Xà Quan",
        x: 144,
        y: 3312,
        r: 64,
        safeR: 192,
        spawn: { x: 224, y: 3312 },
        toMap: MA_XA_HOANG_ID,
        toPortal: "ma_xa_hoang_nam",
      },
    ],
    // Tổng 66 (Hắc Giao 6, mục 56; trần ~70 để tick < 10 ms): số liệu quái ở game.ts (#403), vùng sinh theo `minDanger` của từng loài
    monsterCap: { suong_ho: 24, thach_quy: 18, doc_thiem: 18, hac_giao: 6 },
  },
  {
    id: HAN_VAN_ID,
    name: "Hàn Vân Lĩnh",
    // Seed chọn bằng cách quét 300 seed (20262000-20262299; công cụ quét tạm, đã bỏ): đường nam tới sát rìa (hai ô đường ở hàng 124), liên thông 97,8 % từ trạm,
    // nước + cát chỉ ~7,6 % (băng nguyên thoáng, nhiều cỏ và cây), sức chứa quái theo dải nguy hiểm >= 500 lần số quái dự kiến (62 con ở cổng M7.5b)
    seed: 20262122,
    // khe đá của lối vào vùng ẩn: tệp Tiled không chứa vật, `adoptTiledMaps` giữ danh sách này
    props: HAN_VAN_DA_KHE,
    w: 128,
    h: 128,
    // Trạm an toàn ở phía nam, cách cổng ~10 ô: người mới tới thấy trạm trước, càng đi lên bắc càng nguy hiểm (như Âm Sương Trạch)
    town: { cx: 64, cy: 114, r: 5 },
    townName: "Hàn Vân Trạm",
    wildName: "Hàn Vân Lĩnh",
    portals: [
      {
        id: "han_van_nam",
        name: "Hồi Sương Quan",
        // Đầu mút đường đất phía nam (ô 63-64, hàng 124-125), tâm ở giữa hai ô đường
        x: 2048,
        y: 3984,
        r: 64,
        safeR: 192,
        spawn: { x: 2048, y: 3856 },
        toMap: AM_SUONG_ID,
        toPortal: "am_suong_bac",
      },
      // Cổng bắc (mục 75, #1467 / A2): đầu mút đường đất phía bắc (ô 59-60, hàng 2-4), tâm ở giữa hai ô đường ở hàng 3; chỗ xuất hiện lệch sang ô 59 vì hàng 7 có cây ở ô 60 (B đã kiểm bằng `circleBlocked`). Seed của Hàn Vân KHÔNG đổi (ô giữ nguyên, tệp lưu vẫn hợp lệ); chỉ thêm khu an toàn
      // bán kính 192 px quanh cổng ở rìa bắc, nên quái sinh sau này tránh vùng đó (như `am_suong_bac` ở M7.5).
      {
        id: "han_van_bac",
        name: "Vọng Lang Quan",
        x: 1920,
        y: 112,
        r: 64,
        safeR: 192,
        spawn: { x: 1904, y: 240 },
        toMap: LANG_HOANG_ID,
        toPortal: "lang_hoang_nam",
      },
      // Cổng phụ (mục 83 đợt 4, A5-3): lối vào U Hùng Lĩnh, ở rìa TÂY (ô 5, hàng 43; cách rìa 5 ô nên thoả luật "cổng sát rìa" của `map.test.ts`; đĩa bán kính 3 ô quanh cổng đi được hết,
      // liên thông với trạm, cách trạm ~92 ô, cách hai cổng kia > 60 ô). Chỗ xuất hiện cách tâm 80 px về phía đông. Seed của Hàn Vân KHÔNG đổi (ô giữ nguyên); chỉ thêm khu an toàn bán kính 192 px quanh cổng.
      {
        id: "han_van_tay",
        name: "Vọng Hùng Quan",
        x: 176,
        y: 1392,
        r: 64,
        safeR: 192,
        spawn: { x: 256, y: 1392 },
        toMap: U_HUNG_LINH_ID,
        toPortal: "u_hung_linh_nam",
      },
    ],
    // Bốn loài Nguyên Anh + trùm Thiên Hàn Vương (M7.5b, #506). Tổng 62 (như Hắc Phong Cốc / Âm Sương Trạch; trần ~70 để tick < 10 ms): số liệu quái ở
    // game.ts, vùng sinh theo `minDanger` của từng loài (0,2 / 0,4 / 0,55 / 0,7 / 0,85)
    monsterCap: { han_lang: 20, phong_nha: 16, cot_tuong: 12, doc_tuoc: 12, thien_han_vuong: 2 },
  },
  {
    id: LANG_HOANG_ID,
    name: "Lang Hoang",
    // Bản đồ SỬA TAY ngay từ đầu (`handEdited`, #1467 bước 1): `seed` chỉ là hạt giống để B quét ra bố cục (4000 seed: nước + cát 7,4 %, liên thông 97,9 % từ trạm); tệp Tiled là nguồn duy nhất,
    // `map:bake` bỏ qua nó. Mục này là SỔ ĐĂNG KÝ (`adoptTiledMaps` chỉ thay mục có sẵn; `ARENA_MAPS` / `mapById` dựng từ đây, đấu trường lấy `seed + 7919`), và phải khớp từng byte với tệp (test `tiled-maps`).
    seed: 20264331,
    w: 128,
    h: 112,
    // Trạm an toàn ở phía nam (Tuyết Đao Quan), cách cổng ~10 ô: càng đi lên bắc càng nguy hiểm (như Âm Sương Trạch)
    town: { cx: 64, cy: 98, r: 5 },
    townName: "Tuyết Đao Quan",
    wildName: "Lang Hoang",
    portals: [
      {
        id: "lang_hoang_nam",
        name: "Hồi Tuyết Quan",
        // Đầu mút đường đất phía nam (ô 64-65, hàng 108), tâm ở giữa hai ô đường
        x: 2080,
        y: 3472,
        r: 64,
        safeR: 192,
        spawn: { x: 2080, y: 3344 },
        toMap: HAN_VAN_ID,
        toPortal: "han_van_bac",
      },
      // Cổng bắc (mục 75, #1467 / A2 lát 2): đầu mút đường đất phía bắc (ô 65-66, hàng 2-3), tâm ở giữa hai ô đường; chỗ xuất hiện lệch sang ô 65 vì hàng 7 chỉ có đường ở ô 64-65 (ô 66 bị chặn).
      {
        id: "lang_hoang_bac",
        name: "Vọng Kinh Quan",
        x: 2112,
        y: 112,
        r: 64,
        safeR: 192,
        spawn: { x: 2096, y: 240 },
        toMap: UY_VAN_ID,
        toPortal: "uy_van_nam",
      },
      // Cổng phụ (mục 83 đợt 4, A5-4): lối vào Liệt Hổ Hoang, ở rìa ĐÔNG (ô 123, hàng 43; cách rìa 4 ô nên thoả luật "cổng sát rìa" của `map.test.ts`; đĩa bán kính 3 ô quanh cổng đi được hết,
      // liên thông với trạm, cách trạm ~80 ô, cách hai cổng kia > 60 ô). Chỗ xuất hiện cách tâm 80 px về phía tây. Seed của Lang Hoang KHÔNG đổi (ô giữ nguyên); chỉ thêm khu an toàn bán kính 192 px quanh cổng.
      {
        id: "lang_hoang_dong",
        name: "Vọng Liệt Quan",
        x: 3952,
        y: 1392,
        r: 64,
        safeR: 192,
        spawn: { x: 3872, y: 1392 },
        toMap: LIET_HO_HOANG_ID,
        toPortal: "liet_ho_hoang_nam",
      },
    ],
    // Sáu loài sói Hóa Thần (D1 #1466 lát A3; `docs/QUAI_HOA_THAN_DE_XUAT.md` mục 3 / 6): tổng 62 quái thường + 2 trùm (Lang Vương `minDanger` 0,78, Thiên Lang Vương 0,90; lát B) = 64, vùng sinh tăng dần theo `minDanger` (0,15 / 0,30 / 0,45 / 0,60 / 0,72 / 0,85, tăng cùng `exp`).
    // Chưa có NPC giao việc (E2). Phải khớp thuộc tính `monsterCap` trong `shared/maps/lang_hoang.json` (test "sổ đăng ký khớp tệp").
    monsterCap: {
      da_lang: 16,
      hac_phong_lang: 12,
      huyet_nguyet_lang: 10,
      xich_diem_lang: 12,
      thuong_nguyet_lang: 4,
      ngan_nguyet_lang: 8,
      lang_vuong: 1,
      thien_lang_vuong: 1,
    },
  },
  {
    id: UY_VAN_ID,
    name: "Uy Vân Kinh",
    // Bản đồ SỬA TAY ngay từ đầu (như Lang Hoang): `seed` chỉ là hạt giống B quét ra bố cục (4000 seed: nước + cát 6,1 %, liên thông 96,3 % từ trạm); tệp Tiled là nguồn duy nhất. Mục này là SỔ ĐĂNG KÝ và phải khớp tệp
    // (ca "sổ đăng ký khớp tệp" ở `tiled-maps.test.ts`).
    seed: 20267448,
    w: 128,
    h: 112,
    // Trạm an toàn ở phía nam (khu an toàn do huyết trận giữ), cách cổng ~10 ô
    town: { cx: 64, cy: 98, r: 5 },
    townName: "Uy Vân Kinh",
    wildName: "Huyết Trận Uy Vân",
    portals: [
      {
        id: "uy_van_nam",
        name: "Hồi Lang Quan",
        // Đầu mút đường đất phía nam (ô 63-64, hàng 108), tâm ở giữa hai ô đường
        x: 2048,
        y: 3472,
        r: 64,
        safeR: 192,
        spawn: { x: 2048, y: 3344 },
        toMap: LANG_HOANG_ID,
        toPortal: "lang_hoang_bac",
      },
      // Cổng bắc (mục 75 đợt 2, #1663 lát 7-D): đầu mút đường đất phía bắc (ô 76-77, hàng 3), tâm ở giữa hai ô đường; B đã tính bằng `GameMap` thật (#1665)
      {
        id: "uy_van_bac",
        name: "Vọng Khư Quan",
        x: 2464,
        y: 112,
        r: 64,
        safeR: 192,
        spawn: { x: 2464, y: 208 },
        toMap: TRIEU_KHU_ID,
        toPortal: "trieu_khu_nam",
      },
      // Cổng phụ (mục 83 đợt 4, A5-5): lối vào Linh Viên Sơn, ở rìa ĐÔNG (ô 123, hàng 63; cách rìa 4 ô nên thoả luật "cổng sát rìa" của `map.test.ts`; đĩa bán kính 3 ô quanh cổng đi được hết,
      // liên thông với trạm, cách trạm ~69 ô, cách hai cổng kia > 70 ô). Chỗ xuất hiện cách tâm 80 px về phía tây. Seed của Uy Vân Kinh KHÔNG đổi (ô giữ nguyên); chỉ thêm khu an toàn bán kính 192 px quanh cổng.
      {
        id: "uy_van_dong",
        name: "Vọng Viên Quan",
        x: 3952,
        y: 2032,
        r: 64,
        safeR: 192,
        spawn: { x: 3872, y: 2032 },
        toMap: LINH_VIEN_SON_ID,
        toPortal: "linh_vien_son_nam",
      },
    ],
    // Sáu loài quái Hóa Thần (D1 #1466 lát A3 chương 6; `docs/QUAI_HOA_THAN_DE_XUAT.md` mục 4 / 6): tổng 62, vùng sinh tăng dần theo `minDanger` (0,15 / 0,30 / 0,45 / 0,60 / 0,70 / 0,82, tăng cùng `exp`).
    // Hai trùm (Huyết Hải Lão Ma `minDanger` 0,78, Huyết Ma Hộ Pháp 0,90; D1 lát E chương 6) cộng thành 64; chưa có NPC giao việc. Cổng bắc `uy_van_bac` tới Triều Khư từ #1663 lát 7-D.
    // Phải khớp thuộc tính `monsterCap` trong `shared/maps/uy_van.json` (test "sổ đăng ký khớp tệp").
    monsterCap: {
      luyen_huyet_de_tu: 16,
      nga_quy: 12,
      cuong_thi: 10,
      huyet_mi: 10,
      huyet_anh: 8,
      huyet_sat_chan_truyen: 6,
      huyet_hai_lao_ma: 1,
      huyet_ma_ho_phap: 1,
    },
  },
  {
    id: TRIEU_KHU_ID,
    name: "Triều Khư",
    // Bản đồ SỬA TAY ngay từ đầu (như Uy Vân Kinh): `seed` là hạt giống B quét ra bố cục "bãi ngập" (4000 seed: nước + cát 22 %, liên thông 96,1 % từ trạm); tệp Tiled là nguồn duy nhất. Mục này là SỔ ĐĂNG KÝ và phải khớp tệp
    // (ca "sổ đăng ký khớp tệp" ở `tiled-maps.test.ts`). Literal do B ghi ở mô tả #1665 / #1667.
    seed: 20273878,
    w: 128,
    h: 112,
    // Trạm an toàn ở phía nam: bến đò Vong Xuyên (tên đã có trong Hoàng Tuyền), cách cổng ~10 ô
    town: { cx: 64, cy: 98, r: 5 },
    townName: "Bến Vong Xuyên",
    wildName: "Triều Khư",
    portals: [
      {
        id: "trieu_khu_nam",
        name: "Hồi Kinh Quan",
        // Đầu mút đường đất phía nam (ô 62-63, hàng 108), tâm ở giữa hai ô đường
        x: 2016,
        y: 3472,
        r: 64,
        safeR: 192,
        spawn: { x: 2016, y: 3344 },
        toMap: UY_VAN_ID,
        toPortal: "uy_van_bac",
      },
      {
        id: "trieu_khu_bac",
        name: "Vọng Điện Quan",
        // Đầu mút đường đất phía bắc (ô 67-68, hàng 3), tâm ở giữa hai ô đường
        x: 2176,
        y: 112,
        r: 64,
        safeR: 192,
        spawn: { x: 2176, y: 240 },
        toMap: U_HON_DIEN_ID,
        toPortal: "u_hon_dien_nam",
      },
    ],
    // Sáu loài Luyện Hư (tổng 62) + ba trùm Giao (Trầm Uyên Lão Giao, Long Huyết Giao Vương, Giao Hoàng), cộng thành 65 (#1663 lát 7-A3; `docs/QUAI_LUYEN_HU_HOP_THE_DE_XUAT.md` mục 6). Phải khớp thuộc tính `monsterCap` trong `shared/maps/trieu_khu.json` (test "sổ đăng ký khớp tệp").
    monsterCap: {
      han_giao_au: 16,
      nich_hon: 12,
      thuy_thi: 10,
      hai_u_linh: 8,
      huyen_bang_giao: 10,
      han_giao_ho_ve: 6,
      tram_uyen_lao_giao: 1,
      long_huyet_giao_vuong: 1,
      giao_hoang: 1,
    },
  },
  {
    id: U_HON_DIEN_ID,
    name: "U Hồn Điện",
    // Bản đồ SỬA TAY ngay từ đầu: `seed` là hạt giống B quét ra bố cục kiểu sa mạc (4000 seed: nước 2,4 %, đá 7,6 %, liên thông 95,8 % từ trạm); tệp Tiled là nguồn duy nhất (literal ở mô tả #1667).
    seed: 20283476,
    w: 128,
    h: 112,
    // Trạm an toàn ở phía nam: cửa ải Vọng Quan, cách cổng ~10 ô
    town: { cx: 64, cy: 98, r: 5 },
    townName: "Vọng Quan",
    wildName: "U Hồn Điện",
    portals: [
      {
        id: "u_hon_dien_nam",
        name: "Hồi Khư Quan",
        // Đầu mút đường đất phía nam (ô 62-63, hàng 108), tâm ở giữa hai ô đường
        x: 2016,
        y: 3472,
        r: 64,
        safeR: 192,
        spawn: { x: 2016, y: 3344 },
        toMap: TRIEU_KHU_ID,
        toPortal: "trieu_khu_bac",
      },
      // Cổng bắc (mục 75 đợt 3, #1703): đường đất phía bắc ở ô 56-57 hàng 3, tâm giữa hai ô đường; B tính bằng `GameMap` thật (literal ở mô tả #1713; tên cổng đổi 'Vọng Trạch Quan' -> 'Vọng Kiếm Quan' vì trùng cổng `am_suong_bac`, test tên cổng duy nhất), A thêm vào tệp soạn `u_hon_dien.json` + `map:build`
      {
        id: "u_hon_dien_bac",
        name: "Vọng Kiếm Quan",
        x: 1824,
        y: 112,
        r: 64,
        safeR: 192,
        spawn: { x: 1824, y: 240 },
        toMap: KIEM_TRACH_ID,
        toPortal: "kiem_trach_nam",
      },
    ],
    // Sáu loài Hợp Thể (tổng 62) + hai trùm Hạt (Tử Sa Hạt Vương, Hạt Hoàng Thủ Lăng), cộng thành 64 (#1663 lát 8-A3; `docs/QUAI_LUYEN_HU_HOP_THE_DE_XUAT.md` mục 6). CHƯA có cổng bắc (đường bắc ở ô 56-57 hàng 2-4 sẵn cho Kiếm Trạch, đợt 3). Phải khớp thuộc tính `monsterCap` trong `shared/maps/u_hon_dien.json` (test "sổ đăng ký khớp tệp").
    monsterCap: {
      sa_hat: 16,
      thiet_giap_hat: 12,
      me_hat_ve: 10,
      huyet_vi_hat: 10,
      cuu_tiet_hat: 8,
      thien_doc_hat: 6,
      tu_sa_hat_vuong: 1,
      hat_hoang_thu_lang: 1,
    },
  },
  {
    id: KIEM_TRACH_ID,
    name: "Kiếm Trạch",
    // Bản đồ SỬA TAY ngay từ đầu: `seed` là hạt giống B quét ra bố cục kiểu đất xám cây dày (kiểu `kiem` của `map:scan`: 4000 seed 20290000-20293999, nước 3,1 %, cát 1,9 %, đá 6,0 %, cây 16,2 %, liên thông 96,0 % từ trạm); tệp Tiled là nguồn dữ liệu
    // (ca "sổ đăng ký khớp tệp" ở `tiled-maps.test.ts`). Literal do B ghi ở mô tả #1713 / #1716.
    seed: 20292497,
    w: 128,
    h: 112,
    // Trạm an toàn ở phía nam: ải Tiểu Phong Quan, cách cổng ~10 ô
    town: { cx: 64, cy: 98, r: 5 },
    townName: "Tiểu Phong Quan",
    wildName: "Kiếm Trạch",
    portals: [
      {
        id: "kiem_trach_nam",
        name: "Hồi Điện Quan",
        // Đầu mút đường đất phía nam (hàng 108), tâm ở giữa hai ô đường
        x: 2048,
        y: 3472,
        r: 64,
        safeR: 192,
        spawn: { x: 2048, y: 3344 },
        toMap: U_HON_DIEN_ID,
        toPortal: "u_hon_dien_bac",
      },
      {
        id: "kiem_trach_bac",
        name: "Vọng Môn Quan",
        // Đầu mút đường đất phía bắc (hàng 3), tâm ở giữa hai ô đường
        x: 1984,
        y: 112,
        r: 64,
        safeR: 192,
        spawn: { x: 1984, y: 240 },
        toMap: THIEN_MON_HA_ID,
        toPortal: "thien_mon_ha_nam",
      },
    ],
    // Sáu loài Đại Thừa (tổng 62) + bốn trùm (Cổ Chiến Khôi Tướng, Đoạn Thiên Chiến Hồn, Vạn Kiếm Oán Hồn, Ngũ Tổ Tàn Trận), cộng thành 66 (#1703 lát 9-D; `docs/QUAI_DAI_THUA_DO_KIEP_DE_XUAT.md` mục 6).
    // Phải khớp thuộc tính `monsterCap` trong `shared/maps/kiem_trach.json` (test "sổ đăng ký khớp tệp"): sửa cả hai chỗ, rồi `npm run map:build -w server -- kiem_trach`.
    monsterCap: {
      co_chien_khoi_binh: 14,
      am_binh: 12,
      kiem_linh: 14,
      thiet_giap_am_binh: 10,
      am_tuong: 6,
      co_chien_khoi_loi: 6,
      co_chien_khoi_tuong: 1,
      doan_thien_chien_hon: 1,
      van_kiem_oan_hon: 1,
      ngu_to_tan_tran: 1,
    },
  },
  {
    id: THIEN_MON_HA_ID,
    name: "Thiên Môn Hạ",
    // Bản đồ SỬA TAY ngay từ đầu: `seed` là hạt giống B quét ra bố cục kiểu băng (kiểu `bang`: 4000 seed 20300000-20303999, nước 10,5 %, cát 5,0 %, đá 7,1 %, cây 9,6 %, liên thông 97,6 % từ trạm); tệp Tiled là nguồn dữ liệu.
    seed: 20301729,
    w: 128,
    h: 112,
    // Trạm an toàn ở phía nam: Bến Cuối, chỗ cuối của Lão Đò, cách cổng ~10 ô
    town: { cx: 64, cy: 98, r: 5 },
    townName: "Bến Cuối",
    wildName: "Thiên Môn Hạ",
    portals: [
      {
        id: "thien_mon_ha_nam",
        name: "Hồi Trạch Quan",
        // Đầu mút đường đất phía nam (hàng 108), tâm ở giữa hai ô đường
        x: 2080,
        y: 3472,
        r: 64,
        safeR: 192,
        spawn: { x: 2080, y: 3344 },
        toMap: KIEM_TRACH_ID,
        toPortal: "kiem_trach_bac",
      },
    ],
    // Sáu loài Độ Kiếp (tổng 62) + ba trùm (Tàn Bằng Lão Tổ, Hổ Hoàng Tàn Hồn, Tàn hồn Yêu Hoàng), cộng thành 65 (#1703 lát 10-D; `docs/QUAI_DAI_THUA_DO_KIEP_DE_XUAT.md` mục 6). KHÔNG có cổng bắc (bản đồ cuối của mạch chính).
    // Phải khớp thuộc tính `monsterCap` trong `shared/maps/thien_mon_ha.json` (test "sổ đăng ký khớp tệp"): sửa cả hai chỗ.
    monsterCap: {
      tan_anh_am_binh: 14,
      tan_anh_giao: 12,
      tan_anh_lang: 12,
      hao_quang_linh: 6,
      xich_anh_thu: 10,
      tan_anh_hat: 8,
      tan_bang_lao_to: 1,
      ho_hoang_tan_hon: 1,
      tan_hon_yeu_hoang: 1,
    },
  },
  {
    id: HO_LAM_HAI_ID,
    name: "Hồ Lâm Hải",
    // Bản đồ SỬA TAY ngay từ đầu (`handEdited`): `seed` là hạt giống A quét ra bố cục rừng (kiểu `kiem` của `map:scan`: 4000 seed 20267000-20270999, nước 2,5 %, cát 2,1 %, đá 6,6 %, cây 15,1 %, liên thông
    // 95,8 % từ trạm); tệp Tiled là nguồn duy nhất, `map:bake` bỏ qua nó. Mục này là SỔ ĐĂNG KÝ và phải khớp từng byte với tệp (ca "sổ đăng ký khớp tệp" ở `tiled-maps.test.ts`).
    seed: 20267492,
    w: 128,
    h: 112,
    // Trạm an toàn ở phía nam, cách cổng ~10 ô: càng đi lên bắc càng nguy hiểm (như Âm Sương Trạch)
    town: { cx: 64, cy: 98, r: 5 },
    townName: "Mị Ảnh Trạm",
    wildName: "Hồ Lâm Hải",
    portals: [
      {
        id: "ho_lam_hai_nam",
        name: "Hồi Cốc Quan",
        // Đầu mút đường đất phía nam (hàng 108), tâm ở giữa hai ô đường; trỏ về cổng phụ `hac_phong_dong` của Hắc Phong Cốc
        x: 2016,
        y: 3472,
        r: 64,
        safeR: 192,
        spawn: { x: 2016, y: 3344 },
        toMap: HAC_PHONG_ID,
        toPortal: "hac_phong_dong",
      },
    ],
    // Hồ tộc (#2038 lát Hồ-B, `docs/QUAI_YEU_TOC_DE_XUAT.md` mục 3): sáu loài + hai trùm, tổng 64 (< 70) và 2 trùm (<= `MAX_BOSSES_PER_MAP`). NPC / nhiệm vụ vẫn trống (E). Phải khớp thuộc tính `monsterCap` trong `shared/maps/ho_lam_hai.json` (và `.logic.json`): sửa cả ba chỗ.
    monsterCap: {
      ngan_ho: 16,
      nhi_vi_linh_ho: 12,
      hong_diep_ho: 10,
      huyen_ho: 8,
      ngu_vi_yeu_ho: 10,
      cuu_vi_thien_ho: 6,
      ngoc_dien_ho_co: 1,
      van_tuong_ho_vuong: 1,
    },
  },
  {
    id: MA_XA_HOANG_ID,
    name: "Ma Xà Hoang",
    // Bản đồ SỬA TAY ngay từ đầu (`handEdited`): `seed` là hạt giống A quét ra bố cục (kiểu `sa` của `map:scan`: 4000 seed 20268000-20271999, nước 2,3 %, cát 1,9 %, đá 7,7 %, cây 11,5 %, liên thông 97,2 % từ trạm); tệp Tiled là nguồn duy nhất.
    // Sổ đăng ký phải khớp từng byte với tệp (ca "sổ đăng ký khớp tệp" ở `tiled-maps.test.ts`).
    seed: 20271192,
    w: 128,
    h: 112,
    // Trạm an toàn ở phía nam, cách cổng ~10 ô
    town: { cx: 64, cy: 98, r: 5 },
    townName: "Hương Hỏa Trạm",
    wildName: "Ma Xà Hoang",
    portals: [
      {
        id: "ma_xa_hoang_nam",
        name: "Hồi Hoang Quan",
        // Đầu mút đường đất phía nam (hàng 108), tâm ở giữa hai ô đường; trỏ về cổng phụ `am_suong_tay` của Âm Sương Trạch
        x: 2016,
        y: 3472,
        r: 64,
        safeR: 192,
        spawn: { x: 2016, y: 3344 },
        toMap: AM_SUONG_ID,
        toPortal: "am_suong_tay",
      },
    ],
    // Xà tộc (#2104 lát Xà-B, `docs/QUAI_YEU_TOC_DE_XUAT.md` mục 4): sáu loài + hai trùm, tổng 64 (< 70) và 2 trùm (<= `MAX_BOSSES_PER_MAP`). NPC / nhiệm vụ vẫn trống (E). Phải khớp thuộc tính `monsterCap` trong `shared/maps/ma_xa_hoang.json` (và `.logic.json`): sửa cả ba chỗ.
    monsterCap: {
      thanh_lan_mang: 16,
      xa_tram: 12,
      thanh_lan_xa: 8,
      bich_lan_xa: 10,
      xa_ma_mang: 10,
      kim_lan_mang: 6,
      huyen_lan_xa_quan: 1,
      bach_mieu_xa_vuong: 1,
    },
  },
  {
    id: U_HUNG_LINH_ID,
    name: "U Hùng Lĩnh",
    // Bản đồ SỬA TAY ngay từ đầu (`handEdited`): `seed` là hạt giống A quét ra bố cục (kiểu `bang` của `map:scan`: 4000 seed 20310000-20313999, nước 9,3 %, cát 3,8 %, đá 10,2 %, cây 9,5 %, liên thông 97,4 % từ trạm); tệp Tiled là nguồn duy nhất.
    // Sổ đăng ký phải khớp từng byte với tệp (ca "sổ đăng ký khớp tệp" ở `tiled-maps.test.ts`).
    seed: 20311627,
    w: 128,
    h: 112,
    // Trạm an toàn ở phía nam, cách cổng ~10 ô
    town: { cx: 64, cy: 98, r: 5 },
    townName: "Thệ Ấn Trạm",
    wildName: "U Hùng Lĩnh",
    portals: [
      {
        id: "u_hung_linh_nam",
        name: "Hồi Lĩnh Quan",
        // Đầu mút đường đất phía nam (hàng 108), tâm ở giữa hai ô đường; trỏ về cổng phụ `han_van_tay` của Hàn Vân Lĩnh
        x: 2016,
        y: 3472,
        r: 64,
        safeR: 192,
        spawn: { x: 2016, y: 3344 },
        toMap: HAN_VAN_ID,
        toPortal: "han_van_tay",
      },
    ],
    // #2508 (lát Hùng-B): bảy loài Hùng tộc SINH (64 con); #2525 thêm trùm U Hùng Vương (tổng 65 < 70). Khớp `monsterCap` trong hai tệp Tiled: sửa cả ba chỗ
    monsterCap: {
      hung_au: 14,
      hung_non: 12,
      thiet_bi_hung: 12,
      ban_son_hung: 8,
      kim_boi_hung: 8,
      hung_u_lanh: 4,
      thai_nhac_hung: 6,
      u_hung_vuong: 1,
    },
  },
  {
    id: LIET_HO_HOANG_ID,
    name: "Liệt Hổ Hoang",
    // Bản đồ SỬA TAY ngay từ đầu (`handEdited`): `seed` là hạt giống A quét ra bố cục (kiểu `kiem` của `map:scan`: 4000 seed 20320000-20323999, nước 3,3 %, cát 2,6 %, đá 6,6 %, cây 15,8 %, liên thông 95,5 % từ trạm: rừng rậm); tệp Tiled là nguồn duy nhất.
    // Sổ đăng ký phải khớp từng byte với tệp (ca "sổ đăng ký khớp tệp" ở `tiled-maps.test.ts`).
    seed: 20323765,
    w: 128,
    h: 112,
    // Trạm an toàn ở phía nam, cách cổng ~10 ô
    town: { cx: 64, cy: 98, r: 5 },
    townName: "Tranh Cường Trạm",
    wildName: "Liệt Hổ Hoang",
    portals: [
      {
        id: "liet_ho_hoang_nam",
        name: "Hồi Đao Quan",
        // Đầu mút đường đất phía nam (hàng 108), tâm ở giữa hai ô đường; trỏ về cổng phụ `lang_hoang_dong` của Lang Hoang
        x: 2144,
        y: 3472,
        r: 64,
        safeR: 192,
        spawn: { x: 2144, y: 3344 },
        toMap: LANG_HOANG_ID,
        toPortal: "lang_hoang_dong",
      },
    ],
    // Hổ tộc (#2431 lát Hổ-B): sáu loài thường + một tinh anh (64 con) và trùm chương Bạch Sát Hổ Vương (#2480 Hổ-C), tổng 65 (< 70). Chưa có NPC. Phải khớp thuộc tính `monsterCap` trong `shared/maps/liet_ho_hoang.json` (và `.logic.json`): sửa cả ba chỗ.
    monsterCap: {
      ho_au: 14,
      bach_van_thieu_ho: 12,
      ho_van: 12,
      ho_kim_cuong: 8,
      bach_van_manh_ho: 8,
      ho_liet_vuong: 4,
      bach_ngach_ho: 6,
      bach_sat_ho_vuong: 1,
    },
  },
  {
    id: LINH_VIEN_SON_ID,
    name: "Linh Viên Sơn",
    // Bản đồ SỬA TAY ngay từ đầu (`handEdited`): `seed` là hạt giống A quét ra bố cục (kiểu `kiem` của `map:scan`: 4000 seed 20330000-20333999, nước 3,1 %, cát 1,7 %, đá 8,4 %, cây 15,9 %, liên thông 96,2 % từ trạm: sơn mạch rừng rậm); tệp Tiled là nguồn duy nhất.
    // Sổ đăng ký phải khớp từng byte với tệp (ca "sổ đăng ký khớp tệp" ở `tiled-maps.test.ts`).
    seed: 20332492,
    w: 128,
    h: 112,
    // Trạm an toàn ở phía nam, cách cổng ~10 ô
    town: { cx: 64, cy: 98, r: 5 },
    townName: "Thính Kinh Trạm",
    wildName: "Linh Viên Sơn",
    portals: [
      {
        id: "linh_vien_son_nam",
        name: "Hồi Vân Quan",
        // Đầu mút đường đất phía nam (hàng 108), tâm ở giữa hai ô đường; trỏ về cổng phụ `uy_van_dong` của Uy Vân Kinh
        x: 2016,
        y: 3472,
        r: 64,
        safeR: 192,
        spawn: { x: 2016, y: 3344 },
        toMap: UY_VAN_ID,
        toPortal: "uy_van_dong",
      },
    ],
    // Viên tộc (#2465 lát Viên-B, hai trùm #2486 lát Viên-C): bảy loài + hai trùm, tổng 66 (< 70). Phải khớp thuộc tính `monsterCap` trong `shared/maps/linh_vien_son.json` / `.logic.json`: sửa cả ba chỗ.
    monsterCap: {
      da_vien: 14,
      vien_con: 12,
      vien_linh: 12,
      thong_ty_vien: 8,
      vien_tinh_anh: 4,
      thinh_kinh_bach_vien: 8,
      bach_mi_vien_ton: 6,
      vien_lao_to: 1,
      thinh_phap_vien_vuong: 1,
    },
  },
];

/**
 * Danh sách bản đồ thường của game (docs/THIET_KE_NHIEU_BAN_DO.md). Ban đầu là các định nghĩa sinh theo `seed` (`PROCEDURAL_MAPS`); `adoptTiledMaps` (bên dưới) thay từng mục bằng bản
 * dựng từ TỆP Tiled (`shared/maps/<id>.logic.json`, docs/THIET_KE_BAN_DO_TILED.md mục 4a): cùng id / thứ tự, cùng ô / cổng / trấn từng byte (test `tiled-maps.test.ts`). SERVER nhận tệp lúc
 * `defineRooms` (xem `shared/src/map-files.ts`); CLIENT cũng nhận tệp (S3a): `client/src/game-modules.ts` gọi `adoptTiledMapFiles()` khi chunk game tải xong, TRƯỚC khi dựng `WorldScene`, nên hai bên dựng bản đồ từ CÙNG tệp (từ S6 tệp sửa tay khác `seed`); 4 tệp ~16 KB gzip KHÔNG nằm trong gói KHỞI ĐỘNG.
 * Mảng này được SỬA TẠI CHỖ bởi `adoptTiledMaps`: giữ tham chiếu `MAPS` thì thấy bản mới.
 */
const worldDefs: MapDef[] = [...PROCEDURAL_MAPS];
/**
 * Phần mở rộng (mục 131) của bản đồ mà bản sinh theo `seed` vẫn là cỡ CŨ: chỉ gắn vào lúc `adoptTiledMaps` nhận một tệp LỚN HƠN bản đó, vì các chỗ này nằm ngoài bản cũ.
 * Lạc Hà (mục 132): phần cũ 96 x 96 ở góc tây bắc, năm khu mới phía đông và nam; số lấy từ `soLieu()` ở `client/scripts/khu-dan-cu/phac-lac-ha-rong.ts` (test giữ khớp).
 */
export const MO_RONG_BAN_DO: Readonly<
  Record<string, Pick<MapDef, "core" | "outerZones" | "waypoints">>
> = {
  [DEFAULT_MAP_ID]: {
    core: { x: 0, y: 0, w: 96, h: 96 },
    outerZones: [
      // Vườn Đào Trăm Gốc
      { monster: "tho", shape: "ellipse", x: 3280, y: 240, w: 1536, h: 896, count: 8 },
      { monster: "lang", shape: "ellipse", x: 3280, y: 240, w: 1536, h: 896, count: 3 },
      // Hồ Sen Hạ Nguồn
      { monster: "lang", shape: "ellipse", x: 3376, y: 1584, w: 1536, h: 1088, count: 4 },
      // Đồi Đá Vân Mộng (Luyện Khí cao): chỗ duy nhất có Hắc Hổ, hai khu Luyện Khí giữa bên dưới không đặt
      { monster: "lang", shape: "ellipse", x: 3472, y: 3312, w: 1472, h: 1408, count: 4 },
      { monster: "ho", shape: "ellipse", x: 3472, y: 3312, w: 1472, h: 1408, count: 6 },
      // Cổ Miếu Hoang
      { monster: "lang", shape: "ellipse", x: 1712, y: 3888, w: 1280, h: 896, count: 5 },
      // Rừng Hoè Già
      { monster: "lang", shape: "ellipse", x: 112, y: 3632, w: 1216, h: 1216, count: 6 },
    ],
    waypoints: [
      { id: "lac_ha_tran", name: "Lạc Hà Trấn", x: 1520, y: 1712 },
      { id: "lac_ha_vuon_dao", name: "Vườn Đào", x: 3472, y: 880 },
      { id: "lac_ha_ben_ho_sen", name: "Bến Hồ Sen", x: 3472, y: 1872 },
      { id: "lac_ha_chan_doi_da", name: "Chân Đồi Đá", x: 3760, y: 3472 },
      { id: "lac_ha_co_mieu", name: "Cổ Miếu", x: 2352, y: 3920 },
      { id: "lac_ha_rung_hoe", name: "Cửa Rừng Hoè", x: 1168, y: 3728 },
    ],
  },
  // Mục 134, 144 (KC-50, 51, 58): loài và số con là ĐỀ XUẤT của J, Dev D chốt
  [HAC_PHONG_ID]: {
    core: { x: 0, y: 0, w: 128, h: 96 },
    outerZones: [
      // Bãi Kiếm Gãy
      { monster: "lang", shape: "ellipse", x: 4336, y: 208, w: 1536, h: 896, count: 4 },
      { monster: "ho", shape: "ellipse", x: 4336, y: 208, w: 1536, h: 896, count: 4 },
      // Khe Gió Hú
      { monster: "lang", shape: "ellipse", x: 4624, y: 1296, w: 1216, h: 1280, count: 3 },
      { monster: "ho", shape: "ellipse", x: 4624, y: 1296, w: 1216, h: 1280, count: 6 },
      // Đầm Mãng: bậc cao nhất nên toàn Hắc Hổ (Xích Mãng là trùm, không được đặt ở vùng mở rộng)
      { monster: "ho", shape: "ellipse", x: 4208, y: 3408, w: 1664, h: 1536, count: 8 },
      // Rừng Tùng Nghiêng
      { monster: "lang", shape: "ellipse", x: 2320, y: 4016, w: 1536, h: 1088, count: 5 },
      { monster: "ho", shape: "ellipse", x: 2320, y: 4016, w: 1536, h: 1088, count: 3 },
      // Hoang Thạch Lâm
      { monster: "lang", shape: "ellipse", x: 208, y: 3568, w: 1536, h: 1408, count: 3 },
      { monster: "ho", shape: "ellipse", x: 208, y: 3568, w: 1536, h: 1408, count: 6 },
    ],
    waypoints: [
      { id: "hac_phong_tram", name: "Thanh Lộ Trạm", x: 2064, y: 2832 },
      { id: "hac_phong_bai_kiem", name: "Bãi Kiếm Gãy", x: 4816, y: 1008 },
      { id: "hac_phong_khe_gio", name: "Khe Gió Hú", x: 4688, y: 2384 },
      { id: "hac_phong_dam_mang", name: "Bờ Đầm Mãng", x: 4528, y: 3472 },
      { id: "hac_phong_rung_tung", name: "Rừng Tùng", x: 2704, y: 4048 },
      { id: "hac_phong_thach_lam", name: "Hoang Thạch Lâm", x: 1488, y: 3984 },
    ],
  },
  // Mục 134, 144 (KC-52, 53, 59): như trên
  [AM_SUONG_ID]: {
    core: { x: 0, y: 0, w: 128, h: 112 },
    outerZones: [
      // Ghềnh Sương
      { monster: "suong_ho", shape: "ellipse", x: 4336, y: 208, w: 1536, h: 1152, count: 5 },
      { monster: "thach_quy", shape: "ellipse", x: 4336, y: 208, w: 1536, h: 1152, count: 3 },
      // Rừng Đước Ngập
      { monster: "suong_ho", shape: "ellipse", x: 4208, y: 1552, w: 1536, h: 1408, count: 3 },
      { monster: "doc_thiem", shape: "ellipse", x: 4208, y: 1552, w: 1536, h: 1408, count: 6 },
      // Mộ Rồng
      { monster: "thach_quy", shape: "ellipse", x: 5168, y: 3696, w: 896, h: 960, count: 2 },
      { monster: "doc_thiem", shape: "ellipse", x: 5168, y: 3696, w: 896, h: 960, count: 2 },
      // Bãi Triều Rút
      { monster: "thach_quy", shape: "ellipse", x: 2192, y: 4400, w: 2304, h: 768, count: 6 },
      { monster: "doc_thiem", shape: "ellipse", x: 2192, y: 4400, w: 2304, h: 768, count: 3 },
      // Xóm Chài Bỏ Hoang
      { monster: "suong_ho", shape: "ellipse", x: 272, y: 3792, w: 1536, h: 1152, count: 6 },
      { monster: "doc_thiem", shape: "ellipse", x: 272, y: 3792, w: 1536, h: 1152, count: 2 },
    ],
    waypoints: [
      { id: "am_suong_tram", name: "Vọng Sương Trạm", x: 1968, y: 3104 },
      { id: "am_suong_ghenh", name: "Ghềnh Sương", x: 4816, y: 1232 },
      { id: "am_suong_rung_duoc", name: "Rừng Đước", x: 4624, y: 2704 },
      { id: "am_suong_mo_rong", name: "Lối vào Mộ Rồng", x: 5136, y: 3504 },
      { id: "am_suong_bai_trieu", name: "Bãi Triều Rút", x: 3056, y: 4368 },
      { id: "am_suong_xom_chai", name: "Xóm Chài", x: 1680, y: 4016 },
    ],
  },
};
export const MAPS: readonly MapDef[] = worldDefs;

/** Id bản đồ bí cảnh đầu tiên (docs/THIET_KE_BI_CANH.md). */
export const LINH_HU_MAP_ID = "bi_canh_linh_hu";

/**
 * Bản đồ bí cảnh: phòng tạm theo đội, KHÔNG có phòng thường (`defineRooms` chỉ đăng ký `MAPS`) và không bao giờ là chỗ
 * lưu của nhân vật. `getMap` vẫn tra được (client và server cùng dựng ô từ `seed`). Khu an toàn `town` là cổng vào ở
 * phía nam (`GameMap.townPx`: tâm + bán kính an toàn, không cần trường `entry` riêng); trùm ở hang phía bắc (`lair` ->
 * `GameMap.lairPx`). Không có cổng chuyển bản đồ: vào bằng NPC, ra khi hết run.
 */
export const DUNGEON_MAPS: readonly MapDef[] = [
  {
    id: LINH_HU_MAP_ID,
    kind: "dungeon",
    name: "Linh Hư Bí Cảnh",
    seed: 20261112,
    w: 64,
    h: 64,
    town: { cx: 32, cy: 56, r: 4 },
    townName: "Cổng Vào",
    wildName: "Linh Hư Bí Cảnh",
    // Hang trùm ở phía bắc, xa cổng vào ~47 ô (dangerAt = 1)
    lair: { cx: 32, cy: 9, r: 3 },
    // Quái nhỏ (dọn một lần, không hồi sinh ở bí cảnh) + đúng một trùm (`yeu_vuong`, game.ts)
    monsterCap: { lang: 12, ho: 10, yeu_vuong: 1 },
  },
];

/** Id đấu trường chặn đường dựng cho bản đồ thường `mapId` (một đấu trường mỗi bản đồ để trang trí theo vùng). */
export function arenaMapIdOf(mapId: string): string {
  return `arena_${mapId}`;
}

/**
 * Đấu trường CHẶN ĐƯỜNG (docs/THIET_KE_CHAN_DUONG.md mục 5): phòng tạm của MỘT người, nhỏ (32x32 ô), một cái cho mỗi bản đồ thường (cùng vùng, hạt giống khác).
 * Không có khu an toàn (xem `MapDef.kind`), không cổng, không quái sinh tự nhiên (`monsterCap` rỗng: kẻ chặn đường do server đặt). Người chơi vào ở phía nam
 * (`townPx`), kẻ địch phía bắc / giữa. `getMap` tra được (client và server cùng dựng ô từ `seed`); `defineRooms` chỉ đăng ký `MAPS` nên phòng do server mở (CD3).
 */
export const ARENA_MAPS: readonly MapDef[] = PROCEDURAL_MAPS.map((m) => ({
  id: arenaMapIdOf(m.id),
  kind: "arena",
  arenaFor: m.id,
  name: `Đấu Trường ${m.wildName ?? m.name}`,
  seed: (m.seed + 7919) >>> 0,
  w: 32,
  h: 32,
  town: { cx: 16, cy: 27, r: 2 },
  townName: "Chỗ Đứng",
  wildName: m.wildName ?? m.name,
  // Chỗ kẻ địch đứng lúc bắt đầu: nền san phẳng thành đất (đi lại được), phía bắc, xa chỗ đứng của người chơi (~17 ô)
  lair: { cx: 16, cy: 10, r: 5 },
  monsterCap: {},
}));

const hiddenDefs: MapDef[] = [hanMaiLuDef(T)];
/**
 * Vùng ẩn truyền thừa (docs/THIET_KE_VUNG_AN.md): KHÔNG nằm trong `MAPS` (không hiện trong danh sách bản đồ, không cổng nào dẫn vào; máy chủ tự chuyển người tới) nhưng `getMap` tra được.
 * Chỗ lối vào ĐANG MỞ không nằm ở đây (repo công khai). Vùng thật khai sẵn trong mảng (gói `sideEffects: false` nên không đăng ký bằng hiệu ứng phụ); `registerHiddenMap` dùng cho test.
 */
export const HIDDEN_MAPS: readonly MapDef[] = hiddenDefs;

/**
 * Bản đồ ĐÃ đăng ký nhưng CHƯA mở cổng (mục 127: nối vào game trước, chờ đủ nội dung). KHÔNG nằm trong `MAPS`: không có phòng, không cổng nào tới, các bộ kiểm "đủ nội dung"
 * (chương truyện, chặn đường, hướng dẫn...) chưa đòi. `getMap` / `adoptTiledMaps` vẫn dùng được (client dựng cảnh, gói hình, công cụ). Mở bản đồ = chuyển mục sang `PROCEDURAL_MAPS` và thêm cổng hai đầu.
 */
const closedDefs: MapDef[] = [
  {
    id: HAN_GIAO_LINH_ID,
    fileOnly: true,
    name: "Hàn Giao Lĩnh",
    // Bản đồ SỬA TAY ngay từ đầu: tệp Tiled dựng một lần từ bản phác của J (`client/scripts/khu-dan-cu/tep-han-giao.ts`, #3426), là nguồn duy nhất của ô / trấn / tường / vùng sinh.
    // CHƯA mở cổng hai đầu (mục 127: chờ đủ nội dung): không ai vào được. Khi mở: thêm `han_giao_linh_nam` vào tệp và `trieu_khu_tay` ở Triều Khư.
    seed: 20350001,
    w: 192,
    h: 168,
    town: { cx: 136, cy: 146, r: 5 },
    townName: "Băng Ổ Trạm",
    wildName: "Hàn Giao Lĩnh",
    // Phần 128 x 112 đã duyệt (mục 131); năm khu mới nằm ngoài
    core: { x: 32, y: 56, w: 128, h: 112 },
    // Phải khớp `monsterCap` trong `shared/maps/han_giao_linh.json` (`docs/QUAI_HAN_GIAO_LINH_DE_XUAT.md` mục 3; hai giao con chờ duyệt hình #3450)
    monsterCap: {
      liet_khong_ung: 10,
      han_son_quy: 8,
      boi_son_quy: 6,
      tran_mon_thach_tuong: 4,
      co_an_linh: 2,
      ngu_nhan_thong_linh: 1,
      tran_uyen_giao: 1,
      hai_ca_ngu_co: 1,
      phuc_hai_giao: 1,
      giao_thu_mo: 1,
    },
    outerZones: [
      { monster: "co_an_linh", shape: "ellipse", x: 4352, y: 288, w: 1344, h: 832, count: 4 },
      {
        monster: "tran_mon_thach_tuong",
        shape: "ellipse",
        x: 2304,
        y: 416,
        w: 1280,
        h: 704,
        count: 5,
      },
      { monster: "han_son_quy", shape: "ellipse", x: 352, y: 448, w: 1216, h: 896, count: 5 },
      { monster: "boi_son_quy", shape: "ellipse", x: 224, y: 2528, w: 704, h: 1600, count: 5 },
      { monster: "han_son_quy", shape: "ellipse", x: 5248, y: 2368, w: 704, h: 768, count: 5 },
      { monster: "liet_khong_ung", shape: "ellipse", x: 5248, y: 3296, w: 704, h: 960, count: 5 },
    ],
    waypoints: [
      { id: "han_giao_trai", name: "Trại Giao tộc", x: 4304, y: 4832 },
      { id: "han_giao_bo_ho_tay", name: "Bờ hồ tây", x: 752, y: 3632 },
      { id: "han_giao_cao_nguyen", name: "Cao nguyên Gọi Triều", x: 2896, y: 1712 },
      { id: "han_giao_hem_bang", name: "Hẻm Băng Vọng", x: 848, y: 1728 },
      { id: "han_giao_thuy_phu", name: "Thuỷ Phủ Hoang Phế", x: 5392, y: 1392 },
      { id: "han_giao_san_ho", name: "Rừng San Hô Cổ", x: 5488, y: 3056 },
    ],
  },
  {
    id: ME_HAT_HOANG_ID,
    fileOnly: true,
    name: "Mê Hạt Hoang",
    // Tệp Tiled dựng một lần từ bản phác 192 x 168 (`client/scripts/khu-dan-cu/tep-me-hat.ts`). Quái và vùng sinh thêm sau khi có dữ liệu (#3746). Chưa cổng nào tới.
    seed: 20350002,
    w: 192,
    h: 168,
    town: { cx: 28, cy: 62, r: 5 },
    townName: "Sa Ổ Trạm",
    wildName: "Mê Hạt Hoang",
    // Khớp `monsterCap` trong tệp Tiled (`docs/QUAI_ME_HAT_HOANG_DE_XUAT.md` mục 6); năm trùm thêm ở lát trùm. Bản đồ VẪN đóng.
    monsterCap: {
      doc_giac_trung: 16,
      sa_giac_xa: 12,
      xuong_rong_tinh: 10,
      quy_dien_chu: 8,
      hu_cot_thuu: 6,
    },
    waypoints: [
      { id: "me_hat_tram", name: "Sa Ổ Trạm", x: 912, y: 2000 },
      { id: "me_hat_oc_dao", name: "Ốc Đảo Chà Là", x: 2384, y: 2000 },
      { id: "me_hat_thanh", name: "Cổng Thành Vùi Cát", x: 3568, y: 1552 },
      { id: "me_hat_tru_da", name: "Rừng Trụ Đá", x: 4048, y: 2160 },
      { id: "me_hat_go", name: "Gò Tổ Ong", x: 1488, y: 2960 },
      { id: "me_hat_duong_buon", name: "Đường Buôn Cũ", x: 2960, y: 3760 },
      { id: "me_hat_o_hat", name: "Cửa Ổ Hạt", x: 5040, y: 3600 },
    ],
  },
];
export const CLOSED_MAPS: readonly MapDef[] = closedDefs;
/** Bản sổ gốc (trước khi `adoptTiledMaps` thay mục bằng bản từ tệp). */
const closedRegistry: readonly MapDef[] = [...closedDefs];

const mapById: Record<string, MapDef> = Object.fromEntries(
  [...MAPS, ...CLOSED_MAPS, ...DUNGEON_MAPS, ...ARENA_MAPS, ...HIDDEN_MAPS].map((m) => [m.id, m]),
);
export const MAP_BY_ID: Readonly<Record<string, MapDef>> = mapById;

/** Bản đồ `id` là đấu trường chặn đường? Id lạ / sai kiểu là `false`. */
export function isArenaMap(id: unknown): boolean {
  return (
    typeof id === "string" &&
    Object.prototype.hasOwnProperty.call(MAP_BY_ID, id) &&
    MAP_BY_ID[id].kind === "arena"
  );
}

/** Bản đồ `id` là bí cảnh? Id lạ / sai kiểu là `false`. */
export function isDungeonMap(id: unknown): boolean {
  return (
    typeof id === "string" &&
    Object.prototype.hasOwnProperty.call(MAP_BY_ID, id) &&
    MAP_BY_ID[id].kind === "dungeon"
  );
}

/** Bản đồ `id` là vùng ẩn? Id lạ / sai kiểu là `false`. */
export function isHiddenMap(id: unknown): boolean {
  return (
    typeof id === "string" &&
    Object.prototype.hasOwnProperty.call(MAP_BY_ID, id) &&
    MAP_BY_ID[id].kind === "hidden"
  );
}

/**
 * Đăng ký một vùng ẩn vào `HIDDEN_MAPS` + `MAP_BY_ID` (gọi TRƯỚC `defineRooms`; test dùng bản đồ giả). Ném lỗi nếu `kind` không phải `hidden` hoặc id đã có. Trả hàm gỡ.
 */
export function registerHiddenMap(def: MapDef): () => void {
  if (def.kind !== "hidden") throw new Error(`registerHiddenMap: '${def.id}' không phải vùng ẩn`);
  if (Object.prototype.hasOwnProperty.call(mapById, def.id))
    throw new Error(`registerHiddenMap: id '${def.id}' đã có`);
  hiddenDefs.push(def);
  mapById[def.id] = def;
  return () => {
    const i = hiddenDefs.indexOf(def);
    if (i < 0) return;
    hiddenDefs.splice(i, 1);
    delete mapById[def.id];
    mapCache.delete(def.id);
  };
}

const mapCache = new Map<string, GameMap>();

/**
 * Nhận TỆP Tiled cho các bản đồ thường: với mỗi `id` -> JSON, dựng `MapDef` bằng `mapDefFromTiled` (ném lỗi gom MỌI vi phạm nếu tệp sai, hoặc `id` không phải bản đồ thường / lệch id trong tệp)
 * và thay bản định nghĩa cũ ở `MAPS` / `MAP_BY_ID`, bỏ `GameMap` đã nhớ của id đó (lần `getMap` sau dựng từ tệp). Gọi MỘT lần lúc khởi động, TRƯỚC khi ai dùng `getMap(id)` của các id này.
 * Chưa gọi thì mọi thứ vẫn là bản sinh theo `seed` (cùng từng byte ở S2, nên gọi sớm hay muộn không đổi kết quả hiện nay; khi tệp bị sửa tay ở S6 thì PHẢI nhận trước khi dùng). Trả danh sách id đã nhận.
 */
export function adoptTiledMaps(sources: Readonly<Record<string, unknown>>): string[] {
  const done: string[] = [];
  for (const [id, src] of Object.entries(sources)) {
    const list = closedDefs.some((d) => d.id === id) ? closedDefs : worldDefs;
    const idx = list.findIndex((d) => d.id === id);
    if (idx < 0) throw new Error(`adoptTiledMaps: '${id}' không phải bản đồ thường`);
    const file = mapDefFromTiled(src, TILE);
    if (file.id !== id) throw new Error(`adoptTiledMaps: tệp của '${id}' khai id '${file.id}'`);
    // vùng trấn và tường (mục 114) chỉ khai ở tệp: khai ở sổ thì báo ngay, đừng bỏ lặng lẽ (nhà vẽ ra mà đi xuyên được)
    const goc = [...PROCEDURAL_MAPS, ...closedRegistry].find((d) => d.id === id);
    if (goc?.town.zone || goc?.walls)
      throw new Error(
        `adoptTiledMaps: '${id}' khai town.zone / walls ở sổ đăng ký; khai trong tệp Tiled`,
      );
    // vật đặt tay và phần mở rộng (mục 131) khai ở sổ đăng ký, tệp Tiled không có
    const moRong = goc && (file.w > goc.w || file.h > goc.h) ? MO_RONG_BAN_DO[id] : undefined;
    const { props, core, outerZones, waypoints, flyIslands } = { ...moRong, ...list[idx]! };
    const def = {
      ...file,
      ...(props ? { props } : {}),
      ...(core ? { core } : {}),
      ...(outerZones ? { outerZones } : {}),
      ...(waypoints ? { waypoints } : {}),
      ...(flyIslands ? { flyIslands } : {}),
    };
    list[idx] = def;
    mapById[id] = def;
    mapCache.delete(id);
    done.push(id);
  }
  return done;
}

/**
 * Lấy bản đồ theo id (sinh một lần rồi nhớ). Id lạ trả `undefined`: id có thể đến từ client / file lưu,
 * nên không tra bảng trực tiếp (`MAP_BY_ID["constructor"]` không phải `undefined`).
 */
export function getMap(id: unknown): GameMap | undefined {
  if (typeof id !== "string" || !Object.prototype.hasOwnProperty.call(MAP_BY_ID, id))
    return undefined;
  let m = mapCache.get(id);
  if (!m) {
    m = new GameMap(MAP_BY_ID[id]);
    mapCache.set(id, m);
  }
  return m;
}

/**
 * Bản đồ mặc định (Lạc Hà Trấn) DỰNG MỘT LẦN lúc nạp module (từ `seed`). SAU `adoptTiledMaps` (server nhận tệp ở `defineRooms`) `getMap(DEFAULT_MAP_ID)` là bản dựng từ TỆP và KHÁC đối tượng này
 * (cùng từng byte ở S2, nhưng khi tệp Lạc Hà bị sửa tay ở S6 thì `DEFAULT_MAP` là bản CŨ). Vì vậy mã nguồn server / client KHÔNG được nhập `DEFAULT_MAP` (test `no-global-map-imports` canh):
 * dùng `getMap(DEFAULT_MAP_ID)!` (hoặc `world.map` / `scene.map`). Chỉ còn cho các test cũ và cho tên cũ bên dưới.
 * @deprecated dùng `getMap(DEFAULT_MAP_ID)!`.
 */
export const DEFAULT_MAP: GameMap = getMap(DEFAULT_MAP_ID)!;

// ---- Tên cũ: trỏ tới bản đồ mặc định, giữ để chuyển dần sang `GameMap` (#123). Các HÀM tra `getMap(DEFAULT_MAP_ID)` mỗi lần gọi (theo bản đã nhận tệp); `MAP_TILES` là ảnh chụp lúc nạp module ----

/** @deprecated ảnh chụp lúc nạp module (bản sinh theo seed): dùng `getMap(DEFAULT_MAP_ID)!.tiles`. */
export const MAP_TILES = DEFAULT_MAP.tiles;

export function tileAt(tx: number, ty: number): T {
  return getMap(DEFAULT_MAP_ID)!.tileAt(tx, ty);
}

export function isBlockedPx(x: number, y: number): boolean {
  return getMap(DEFAULT_MAP_ID)!.isBlockedPx(x, y);
}

/** Kiểm tra hình tròn bán kính r có chạm ô chặn không. */
export function circleBlocked(x: number, y: number, r: number): boolean {
  return getMap(DEFAULT_MAP_ID)!.circleBlocked(x, y, r);
}

/** Di chuyển có trượt theo tường (tách trục X/Y). Dùng chung client và server. */
export function moveWithCollision(x: number, y: number, dx: number, dy: number, r: number) {
  return getMap(DEFAULT_MAP_ID)!.moveWithCollision(x, y, dx, dy, r);
}

export function inTown(x: number, y: number, pad = 0): boolean {
  return getMap(DEFAULT_MAP_ID)!.inTown(x, y, pad);
}

/** Độ nguy hiểm theo khoảng cách tới trấn: 0..1 */
export function dangerAt(x: number, y: number): number {
  return getMap(DEFAULT_MAP_ID)!.dangerAt(x, y);
}
