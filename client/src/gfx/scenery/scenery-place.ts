/**
 * Bộ RẢI cảnh quan tất định (`docs/THIET_KE_CANH_DA_DANG.md` mục 3): hàm thuần `placeScenery(bản đồ, catalog, bậc, NPC)`. Không Phaser, không `Math.random`, không lượng giác, chỉ số nguyên và `+ - * /`.
 *
 * Quét CỐ ĐỊNH hàng trước cột sau (D3, A chốt): một vài luật (chống lặp, giãn cách) đọc ô ĐÃ quyết ở phía trước nên thứ tự quét là một phần đặc tả. Bốn lượt, mỗi lượt chỉ ghi vào `claimed[]`:
 *   1. vật CHẶN (cây / đá lớn) trên ô `T.Tree` / `T.Rock` có sẵn: khuôn lớn trước (nhiều ô chỉ khi MỌI ô chân đều cùng loại ô chặn, chưa bị chiếm), rồi 1x1; mỗi ô chặn thuộc đúng một khuôn;
 *   2. thảm thực vật (ô trong lớp `decor`, tối đa một mỗi ô);
 *   3. cảnh không chặn (<= 2 ô cao, vẽ DƯỚI thực thể); loại có `free` (bản đồ vẽ riêng) rải TRƯỚC lượt 2 để thảm dày không chiếm chỗ của cổng / đèn / tượng;
 *   4. cụm (dập khuôn các thành viên không chặn quanh điểm gieo; thành viên chặn chỉ tăng trọng số loài ở lượt 1).
 * Vị trí khuôn chặn KHÔNG đổi theo bậc (V8): khuôn nhiều ô chọn bằng catalog đầy đủ rồi thay khung ưu tiên 1 cùng khuôn nếu cần; loài 1x1 chọn trong tập ưu tiên của bậc (chống lặp đúng ở mọi bậc).
 * Vật không chặn tính bằng catalog đầy đủ rồi LỌC theo ưu tiên và làm THƯA bằng cùng giá trị băm (không gieo lại: vị trí vật còn lại không đổi).
 */
import { DEFAULT_MAP_ID, NPCS, T, TILE } from "@tien-gioi/shared";
import { townDist } from "../../map-town";
import type { Tier } from "../quality";
import { hash01, hashId } from "../map-decor";
import {
  ZONE_CLEAR,
  ZONE_ROAD,
  ZONE_TOWN,
  buildZonesGen,
  cellDist2,
  growsOk,
  nearAny8,
  smoothNoise,
  type SceneryMap,
  type SceneryNpc,
} from "./scenery-grid";
import {
  TIER_MAX_FAR,
  TIER_MAX_FX,
  TIER_MAX_PRIORITY,
  TIER_NONBLOCK_FACTOR,
  type ClusterDef,
  type Density,
  type PlacedScenery,
  type Priority,
  type SceneryCatalog,
  type SceneryKind,
  type ScenerySet,
} from "./scenery-types";

/** Chỗ đứng NPC của bản đồ `mapId` (px), từ `shared/src/npcs.ts` (thiếu `mapId` = bản đồ mặc định). */
export function npcSpotsOf(mapId: string): SceneryNpc[] {
  return NPCS.filter((n) => (n.mapId ?? DEFAULT_MAP_ID) === mapId).map((n) => ({ x: n.x, y: n.y }));
}

// Muối băm riêng cho từng quyết định (tránh hai quyết định tương quan nhau)
const SALT_BIG = 0x61;
const SALT_PICK = 0x62;
const SALT_PICK2 = 0x63;
const SALT_PATCH = 0x64;
const SALT_REGION = 0x65;
const SALT_VJ = 0x66;
const SALT_ROLL = 0x67;
const SALT_SCENE = 0x68;
const SALT_CLUSTER = 0x69;
const SALT_CLX = 0x6a;
const SALT_CLY = 0x6b;
const SALT_CLSIZE = 0x6c;
const SALT_CLM = 0x6d;
const SALT_CLK = 0x6e;
const SALT_THIN = 0x6f;
const SALT_FALL = 0x70;
const SALT_SHAPE = 0x71;

/** Trọng số TƯƠNG ĐỐI giữa các loài 1x1 cùng ô chặn (cột `Mật độ`). */
const SPECIES_WEIGHT: Readonly<Record<Density, number>> = { hiem: 0.06, vua: 0.15, day: 0.35 };
/** Xác suất chọn khuôn nhiều ô khi mọi ô chân đều hợp (cổ thụ hiếm, đá lớn vừa). */
const BIG_P: Readonly<Record<Density, number>> = { hiem: 0.3, vua: 0.5, day: 0.75 };
/** Xác suất thảm thực vật mỗi ô hợp (trước hệ số nhiễu mảng). Tổng mỗi ô bị kẹp ở `MAX_FLOOR_DENSITY`. */
const FLOOR_P: Readonly<Record<Density, number>> = { hiem: 0.02, vua: 0.06, day: 0.14 };
export const MAX_FLOOR_DENSITY = 0.5;
/** Xác suất cảnh không chặn mỗi ô neo. */
const SCENE_P: Readonly<Record<Density, number>> = { hiem: 0.004, vua: 0.012, day: 0.03 };
/** Giãn cách tối thiểu (ô, Chebyshev) giữa hai khuôn nổi bật (`hiem`, diện tích >= 4). */
export const BIG_SPACING = 3;
/** Giãn cách tối thiểu (ô, Chebyshev) giữa hai công trình `free` CÙNG loại rộng từ 2 ô (cổng, đình): hai cái y hệt sát nhau trông như lỗi. */
export const FREE_SPACING = 10;
/** Cỡ ô thô gieo cụm. */
const CLUSTER_CELL = 8;
/** Tăng trọng số loài là thành viên cụm trong bán kính cụm (lượt 1). */
const CLUSTER_BOOST = 3;
/** Ô nhiễu mảng của loài (ô) và của vùng biến thể (ô). */
const PATCH_CELL = 10;
const REGION_CELL = 14;

const CLUSTER_P: Readonly<Record<ClusterDef["where"], number>> = {
  quanh_tran: 0.6,
  doc_duong: 0.5,
  ven_nuoc: 0.5,
  gan_cong: 0.5,
  gan_hang: 0.5,
  bo_ven: 0.35,
  rai_rac: 0.12,
};

interface Seed {
  x: number;
  y: number;
  r: number;
  members: ReadonlySet<string>;
  floorMembers: readonly SceneryKind[];
  ci: number;
}

/** Băm 8 hex (FNV-1a trên chuỗi) để KHOÁ kết quả trong test. */
export function fnv1a(s: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(16).padStart(8, "0");
}

const clamp01 = (v: number): number => (v < 0 ? 0 : v > 0.9999 ? 0.9999 : v);
/** Hệ số nhiễu mảng của một loài: 0,15 (ngoài mảng) .. 1,85 (giữa mảng), trung bình ~1. */
function patchFactor(n: number): number {
  const e = clamp01((n - 0.3) / 0.4);
  return 0.15 + 1.7 * (e * e * (3 - 2 * e));
}

/**
 * Rải cảnh quan cho MỘT (bản đồ, bậc). Bản đồ CHỈ ĐỌC. `npcs` = chỗ đứng NPC của bản đồ (`npcSpotsOf(map.def.id)`).
 */
export function placeScenery(
  map: SceneryMap,
  catalog: SceneryCatalog,
  tier: Tier,
  npcs: readonly SceneryNpc[],
): ScenerySet {
  const g = placeSceneryGen(map, catalog, tier, npcs);
  for (;;) {
    const r = g.next();
    if (r.done) return r.value;
  }
}

/** `placeScenery` dạng generator (mỗi `yield` là một lát việc): `SceneryJob` (`scenery-job.ts`) chạy nó theo ngân sách thời gian mỗi khung. */
export function* placeSceneryGen(
  map: SceneryMap,
  catalog: SceneryCatalog,
  tier: Tier,
  npcs: readonly SceneryNpc[],
): Generator<void, ScenerySet, void> {
  const maxPri = TIER_MAX_PRIORITY[tier];
  const all = yield* placeAllGen(map, catalog, npcs, maxPri);
  const factor = TIER_NONBLOCK_FACTOR[tier];
  const s = (map.def.seed ^ hashId(map.def.id)) | 0;
  // loại ưu tiên 1 của mỗi (nhóm, chặn, w, d): khung thay thế ở bậc thấp
  const fallbacks = new Map<string, SceneryKind[]>();
  for (const k of catalog.kinds)
    if (k.priority === 1) {
      const key = shapeKey(k);
      const list = fallbacks.get(key);
      if (list) list.push(k);
      else fallbacks.set(key, [k]);
    }
  const objects: PlacedScenery[] = [];
  const floor: PlacedScenery[] = [];
  for (const p of all) {
    let kind = p.kind;
    let variant = p.variant;
    if (kind.blocks) {
      if (kind.priority > maxPri) {
        const cands = fallbacks.get(shapeKey(kind));
        if (!cands || cands.length === 0) continue; // catalog thiếu khuôn ưu tiên 1 (V5 báo): để mặc định cũ vẽ
        kind = cands[Math.floor(hash01(s, p.x, p.y, SALT_FALL) * cands.length)]!;
        variant = variant % kind.frames.length;
      }
    } else {
      if (kind.priority > maxPri) continue;
      if (hash01(s, p.x, p.y, SALT_THIN) >= factor) continue;
    }
    const placed: PlacedScenery = { kind, x: p.x, y: p.y, variant, flip: p.flip };
    (isObjectLayer(kind) ? objects : floor).push(placed);
  }
  const far = catalog.far.filter((f) => f.priority <= maxPri).slice(0, TIER_MAX_FAR[tier]);
  const fx = catalog.fx.filter((f) => f.priority <= maxPri).slice(0, TIER_MAX_FX[tier]);
  const fp = [...objects, ...floor]
    .map((p) => `${p.kind.id}@${p.x},${p.y}:${p.variant}${p.flip ? "f" : ""}`)
    .join(";");
  return { mapId: map.def.id, tier, objects, floor, far, fx, fingerprint: fnv1a(fp) };
}

/** Lớp vẽ: vật chặn cao >= 2 là sprite xếp lớp theo `y`; còn lại ghi vào lớp ô `decor`. */
export function isObjectLayer(k: SceneryKind): boolean {
  return k.blocks && k.height >= 2;
}

const shapeKey = (k: SceneryKind): string => `${k.group}|${k.blocks ? 1 : 0}|${k.w}x${k.d}`;

interface Raw {
  kind: SceneryKind;
  x: number;
  y: number;
  variant: number;
  flip: boolean;
}

/**
 * Rải bằng CATALOG ĐẦY ĐỦ (chưa theo bậc), dạng GENERATOR: `yield` sau mỗi hàng của mỗi lượt (và mỗi điểm gieo cụm) để `SceneryJob` chia việc theo LÁT (~17-25 ms ở 1x, ~70-100 ms ở 4x: không dựng trong một khung).
 * Kết quả KHÔNG phụ thuộc chỗ ngắt (cùng mã, cùng thứ tự): `placeScenery` chỉ chạy hết generator.
 */
function* placeAllGen(
  map: SceneryMap,
  catalog: SceneryCatalog,
  npcs: readonly SceneryNpc[],
  maxPri: Priority,
): Generator<void, Raw[], void> {
  const { w, h } = map.def;
  const tiles = map.tiles;
  const s = (map.def.seed ^ hashId(map.def.id)) | 0;
  const zones = yield* buildZonesGen(map, npcs); // dựng vùng là phần nặng nhất của lát đầu (~9 ms ở kiem_trach, x4 ở CPU 4x): chia lát theo hàng
  const claimed = new Uint8Array(w * h); // 0 trống, 1 vật chặn, 2 vật không chặn
  const sig = new Int32Array(w * h); // chữ ký (loại, biến thể) đã quyết của ô, để chống lặp; 0 = chưa
  const out: Raw[] = [];
  const kids = new Map<string, number>(catalog.kinds.map((k) => [k.id, hashId(k.id)]));
  const kindIndex = new Map<string, number>(catalog.kinds.map((k, i) => [k.id, i]));
  const kid = (k: SceneryKind): number => kids.get(k.id)!;

  const blockers = catalog.kinds.filter((k) => k.blocks);
  const bigByGroup = (g: "cay" | "canh"): SceneryKind[] =>
    blockers
      .filter((k) => k.group === g && k.w * k.d > 1)
      .sort((a, b) => b.w * b.d - a.w * a.d || kindIndex.get(a.id)! - kindIndex.get(b.id)!);
  const smallByGroup = (g: "cay" | "canh"): SceneryKind[] =>
    blockers.filter((k) => k.group === g && k.w === 1 && k.d === 1);
  const bigs = { cay: bigByGroup("cay"), canh: bigByGroup("canh") };
  const smalls = { cay: smallByGroup("cay"), canh: smallByGroup("canh") };
  const thamKinds = catalog.kinds.filter((k) => k.group === "tham");
  const sceneKinds = catalog.kinds.filter((k) => k.group === "canh" && !k.blocks);
  const seeds = clusterSeeds(map, catalog, zones, s);
  const bigRects: { x0: number; y0: number; x1: number; y1: number }[] = [];

  const flipOf = (x: number, y: number): boolean =>
    !catalog.noFlip && ((Math.imul(x, 73856093) ^ Math.imul(y, 19349663)) & 1) === 1;
  const variantOf = (k: SceneryKind, x: number, y: number): number => {
    const n = k.frames.length;
    if (n === 1) return 0;
    const region = smoothNoise(SALT_REGION, s, x, y, REGION_CELL);
    if (k.shapes !== undefined && k.shapes > 1) {
      // bản đồ vẽ riêng: MÀU theo vùng (mép vùng pha lẫn), DÁNG băm theo từng ô nên hai cây cạnh nhau hiếm khi cùng hình
      const colors = n / k.shapes;
      const mix = (hash01(s, x, y, SALT_VJ + kid(k)) - 0.5) * 0.4;
      const shape = Math.floor(hash01(s, x, y, SALT_SHAPE + kid(k)) * k.shapes);
      return Math.floor(clamp01(region + mix) * colors) * k.shapes + shape;
    }
    const jitter = (hash01(s, x, y, SALT_VJ + kid(k)) - 0.5) * 0.08;
    return Math.min(n - 1, Math.floor(clamp01(region + jitter) * n));
  };
  const sigOf = (k: SceneryKind, v: number): number => kindIndex.get(k.id)! * 32 + v + 1;
  const sigAt = (x: number, y: number): number =>
    x < 0 || y < 0 || x >= w || y >= h ? 0 : sig[y * w + x]!;
  // không lật thì mất một nửa số hình: hai ô KỀ nhau cùng khung đã thấy lặp, không đợi tới ba ô liền
  const repeats = (x: number, y: number, sg: number): boolean =>
    (catalog.noFlip === true && (sigAt(x - 1, y) === sg || sigAt(x, y - 1) === sg)) ||
    (sigAt(x - 1, y) === sg && sigAt(x - 2, y) === sg) ||
    (sigAt(x, y - 1) === sg && sigAt(x, y - 2) === sg);

  const emit = (k: SceneryKind, x: number, y: number, variant: number): void => {
    const mark = k.blocks ? 1 : 2;
    const sg = sigOf(k, variant);
    for (let j = 0; j < k.d; j++)
      for (let i = 0; i < k.w; i++) {
        claimed[(y + j) * w + x + i] = mark;
        sig[(y + j) * w + x + i] = sg;
      }
    // phần cao hơn chân của vật `floor` (hàng ô nhìn phía trên) cũng là đã chiếm (V4)
    if (!k.blocks)
      for (let j = 1; j <= k.height - k.d; j++)
        for (let i = 0; i < k.w; i++) claimed[(y - j) * w + x + i] = mark;
    out.push({ kind: k, x, y, variant, flip: flipOf(x, y) });
  };

  /** Chỗ đặt vật KHÔNG chặn `k` neo góc trên-trái (x, y) hợp lệ không (mọi ô chân + hàng phía trên còn trống, hợp nền, ngoài vùng cấm). */
  const fitsFree = (k: SceneryKind, x: number, y: number): boolean => {
    if (x < 0 || y - (k.height - k.d) < 0 || x + k.w > w || y + k.d > h) return false;
    for (let j = 0; j < k.d; j++)
      for (let i = 0; i < k.w; i++) {
        const idx = (y + j) * w + x + i;
        if (claimed[idx]) return false;
        const z = zones[idx]!;
        if (z & ZONE_CLEAR) return false;
        if (k.height >= 2 && z & ZONE_ROAD) return false;
        if (!growsOk(map, zones, x + i, y + j, k.grows)) return false;
      }
    for (let j = 1; j <= k.height - k.d; j++)
      for (let i = 0; i < k.w; i++) {
        const idx = (y - j) * w + x + i;
        const t = tiles[idx]!;
        if (claimed[idx] || zones[idx]! & ZONE_CLEAR || t === T.Tree || t === T.Rock) return false;
        if (t === T.Water && !k.grows.includes("nuoc")) return false;
        if (zones[idx]! & ZONE_TOWN && !k.grows.includes("trong_tran")) return false;
        if (zones[idx]! & ZONE_ROAD) return false;
      }
    return true;
  };

  /** Vật CHẶN `k` neo góc trên-trái (x, y) có hợp `Mọc ở` không: nhóm kề ô và nhóm vị trí (nhóm loại ô bỏ qua), HOẶC trên các ô chân (một ô hợp là đủ: "liền kề nước" của khuôn 2x2 chỉ cần một ô kề nước). Riêng `xa_nuoc` là điều kiện cấm: MỌI ô chân phải cách nước. */
  const blockerFits = (k: SceneryKind, x: number, y: number): boolean => {
    const dry = k.grows.includes("xa_nuoc");
    let ok = false;
    for (let j = 0; j < k.d; j++)
      for (let i = 0; i < k.w; i++) {
        if (dry && !growsOk(map, zones, x + i, y + j, ["xa_nuoc"], true)) return false;
        ok ||= growsOk(map, zones, x + i, y + j, k.grows, true);
      }
    return ok;
  };

  const boost = (k: SceneryKind, x: number, y: number): number => {
    for (const sd of seeds)
      if (
        sd.members.has(k.id) &&
        cellDist2(x, y, (sd.x + 0.5) * TILE, (sd.y + 0.5) * TILE) <=
          (sd.r + 1) * (sd.r + 1) * TILE * TILE
      )
        return CLUSTER_BOOST;
    return 1;
  };

  const tooClose = (x0: number, y0: number, x1: number, y1: number): boolean => {
    for (const r of bigRects)
      if (
        x0 - BIG_SPACING < r.x1 &&
        r.x0 < x1 + BIG_SPACING &&
        y0 - BIG_SPACING < r.y1 &&
        r.y0 < y1 + BIG_SPACING
      )
        return true;
    return false;
  };

  // ------------------------------------------------------------------ 1. vật chặn
  for (let y = 0; y < h; y++) {
    yield;
    for (let x = 0; x < w; x++) {
      const idx = y * w + x;
      if (claimed[idx]) continue;
      const t = tiles[idx]!;
      const group = t === T.Tree ? "cay" : t === T.Rock ? "canh" : null;
      if (group === null) continue;
      let done = false;
      for (const k of bigs[group]) {
        if (x + k.w > w || y + k.d > h) continue;
        if (!blockerFits(k, x, y)) continue; // `Mọc ở` (nhóm kề ô / vị trí) của khuôn nhiều ô: không hợp thì KHÔNG đặt (khuôn lớn là phần thêm, ô vẫn có khuôn 1x1)
        let fits = true;
        for (let j = 0; j < k.d && fits; j++)
          for (let i = 0; i < k.w; i++) {
            const ci = (y + j) * w + x + i;
            if (tiles[ci] !== t || claimed[ci]) {
              fits = false;
              break;
            }
          }
        if (!fits) continue;
        if (hash01(s, x, y, SALT_BIG + kid(k)) >= BIG_P[k.density]) continue;
        const area = k.w * k.d;
        if (k.density === "hiem" && area >= 4 && tooClose(x, y, x + k.w, y + k.d)) continue;
        emit(k, x, y, variantOf(k, x, y));
        if (k.density === "hiem" && area >= 4)
          bigRects.push({ x0: x, y0: y, x1: x + k.w, y1: y + k.d });
        done = true;
        break;
      }
      if (done) continue;
      // loài 1x1 chọn trong tập ưu tiên CỦA BẬC (chống lặp đúng ở mọi bậc); VỊ TRÍ khuôn chặn không phụ thuộc bậc
      const inTier = smalls[group].filter((k) => k.priority <= maxPri);
      const pool0 = inTier.length > 0 ? inTier : smalls[group];
      // lọc theo `Mọc ở` (chốt của A ở #2158; không phụ thuộc bậc ngoài tập ưu tiên): không loài nào hợp ô này thì dùng cả tập (mọi ô chặn luôn có hình)
      const fit = pool0.filter((k) => blockerFits(k, x, y));
      const cands = fit.length > 0 ? fit : pool0;
      if (cands.length === 0) continue; // không có khuôn 1x1 mặc định: ô giữ hình mặc định cũ (V5 báo)
      // trọng số = mật độ x nhiễu mảng riêng của loài x tăng trọng số thành viên cụm
      const ws = cands.map(
        (k) =>
          SPECIES_WEIGHT[k.density] *
          patchFactor(smoothNoise(SALT_PATCH + kid(k), s, x, y, PATCH_CELL)) *
          boost(k, x, y),
      );
      let pool = cands.map((_, i) => i);
      let chosen = -1;
      let chosenVariant = 0;
      let firstIdx = -1;
      let firstVariant = 0;
      let roll = hash01(s, x, y, SALT_PICK);
      while (pool.length > 0) {
        let sum = 0;
        for (const i of pool) sum += ws[i]!;
        let acc = 0;
        let pick = pool[pool.length - 1]!;
        for (const i of pool) {
          acc += ws[i]! / sum;
          if (roll < acc) {
            pick = i;
            break;
          }
        }
        const k = cands[pick]!;
        const v0 = variantOf(k, x, y);
        if (firstIdx < 0) {
          firstIdx = pick;
          firstVariant = v0;
        }
        // chống lặp: trước hết đổi BIẾN THỂ (cùng loài), không được thì loài khác
        let found = -1;
        for (let dv = 0; dv < k.frames.length; dv++) {
          const v = (v0 + dv) % k.frames.length;
          if (!repeats(x, y, sigOf(k, v))) {
            found = v;
            break;
          }
        }
        if (found >= 0) {
          chosen = pick;
          chosenVariant = found;
          break;
        }
        pool = pool.filter((i) => i !== pick);
        roll = hash01(s, x, y, SALT_PICK2);
      }
      if (chosen < 0) {
        chosen = firstIdx;
        chosenVariant = firstVariant;
      }
      emit(cands[chosen]!, x, y, chosenVariant);
    }
  }

  /** Đã có công trình `free` cùng loại (rộng từ 2 ô) trong vòng FREE_SPACING chưa (kể cả do cụm đặt). */
  const quaGan = (k: SceneryKind, x: number, y: number): boolean =>
    k.free === true &&
    k.w >= 2 &&
    out.some(
      (p) => p.kind === k && Math.abs(p.x - x) < FREE_SPACING && Math.abs(p.y - y) < FREE_SPACING,
    );

  /** Rải cảnh không chặn trong `kinds` lên các ô còn trống. */
  const raiCanh = function* (kinds: readonly SceneryKind[]): Generator<void> {
    if (kinds.length === 0) return;
    for (let y = 0; y < h; y++) {
      yield;
      for (let x = 0; x < w; x++)
        for (const k of kinds) {
          if (claimed[y * w + x]) break;
          if (hash01(s, x, y, SALT_SCENE + kid(k)) >= SCENE_P[k.density]) continue;
          if (!fitsFree(k, x, y)) continue;
          if (quaGan(k, x, y)) continue;
          emit(k, x, y, variantOf(k, x, y));
          break;
        }
    }
  };

  // ------------------------------------------------------------------ 2a. cảnh điểm nhấn có hình thật (`free`): giành chỗ TRƯỚC thảm, nếu không bãi hoa dày sẽ chiếm hết chỗ của cổng / đèn / tượng
  yield* raiCanh(sceneKinds.filter((k) => k.free));

  // ------------------------------------------------------------------ 2. thảm thực vật
  if (thamKinds.length > 0)
    for (let y = 0; y < h; y++) {
      yield;
      for (let x = 0; x < w; x++) {
        const idx = y * w + x;
        if (claimed[idx] || zones[idx]! & ZONE_CLEAR) continue;
        const elig: SceneryKind[] = [];
        for (const k of thamKinds) if (growsOk(map, zones, x, y, k.grows)) elig.push(k);
        if (elig.length === 0) continue;
        const ps = elig.map(
          (k) =>
            FLOOR_P[k.density] * patchFactor(smoothNoise(SALT_PATCH + kid(k), s, x, y, PATCH_CELL)),
        );
        let total = 0;
        for (const p of ps) total += p;
        const scale = total > MAX_FLOOR_DENSITY ? MAX_FLOOR_DENSITY / total : 1;
        const roll = hash01(s, x, y, SALT_ROLL);
        let acc = 0;
        for (let i = 0; i < elig.length; i++) {
          acc += ps[i]! * scale;
          if (roll < acc) {
            const k = elig[i]!;
            let v = variantOf(k, x, y);
            for (let dv = 0; dv < k.frames.length; dv++) {
              const cand = (v + dv) % k.frames.length;
              if (!repeats(x, y, sigOf(k, cand))) {
                v = cand;
                break;
              }
            }
            emit(k, x, y, v);
            break;
          }
        }
      }
    }

  // ------------------------------------------------------------------ 3. cảnh không chặn còn lại
  yield* raiCanh(sceneKinds.filter((k) => !k.free));

  // ------------------------------------------------------------------ 4. cụm
  for (const sd of seeds) {
    yield;
    if (sd.floorMembers.length === 0) continue;
    for (let dy = -sd.r; dy <= sd.r; dy++)
      for (let dx = -sd.r; dx <= sd.r; dx++) {
        if (dx * dx + dy * dy > sd.r * sd.r + sd.r) continue; // hình gần tròn, chỉ số nguyên
        const cx = sd.x + dx;
        const cy = sd.y + dy;
        if (cx < 0 || cy < 0 || cx >= w || cy >= h) continue;
        if (hash01(s, cx, cy, SALT_CLM + sd.ci) >= 0.55) continue;
        const k =
          sd.floorMembers[Math.floor(hash01(s, cx, cy, SALT_CLK) * sd.floorMembers.length)]!;
        if (!fitsFree(k, cx, cy) || quaGan(k, cx, cy)) continue;
        emit(k, cx, cy, variantOf(k, cx, cy));
      }
  }
  return out;
}

/** Điểm gieo cụm (lưới thô 8x8 ô): chỉ phụ thuộc đầu vào, nên tính TRƯỚC lượt 1 (để tăng trọng số loài). */
function clusterSeeds(
  map: SceneryMap,
  catalog: SceneryCatalog,
  zones: Uint8Array,
  s: number,
): Seed[] {
  const { w, h } = map.def;
  const out: Seed[] = [];
  const byId = new Map(catalog.kinds.map((k) => [k.id, k]));
  catalog.clusters.forEach((c, ci) => {
    const members = new Set(c.members);
    const floorMembers = c.members
      .map((id) => byId.get(id)!)
      .filter((k) => k !== undefined && !k.blocks);
    for (let by = 0; by * CLUSTER_CELL < h; by++)
      for (let bx = 0; bx * CLUSTER_CELL < w; bx++) {
        if (hash01(s, bx, by, SALT_CLUSTER + ci) >= CLUSTER_P[c.where]) continue;
        const x = bx * CLUSTER_CELL + Math.floor(hash01(s, bx, by, SALT_CLX + ci) * CLUSTER_CELL);
        const y = by * CLUSTER_CELL + Math.floor(hash01(s, bx, by, SALT_CLY + ci) * CLUSTER_CELL);
        if (x >= w || y >= h) continue;
        if (!whereOk(map, zones, c.where, x, y)) continue;
        const size =
          c.minSize + Math.floor(hash01(s, bx, by, SALT_CLSIZE + ci) * (c.maxSize - c.minSize + 1));
        out.push({ x, y, r: Math.max(1, Math.floor(size / 2)), members, floorMembers, ci });
      }
  });
  return out;
}

/** Điểm gieo (x, y) có thoả `Ở đâu` của cụm không (bảng ở mục 3.5 của thiết kế). */
function whereOk(
  map: SceneryMap,
  zones: Uint8Array,
  where: ClusterDef["where"],
  x: number,
  y: number,
): boolean {
  const { w, h } = map.def;
  const t = map.tiles[y * w + x]!;
  if (t === T.Tree || t === T.Rock) return false;
  const z = zones[y * w + x]!;
  if (z & ZONE_CLEAR) return false;
  const between = (d2: number, lo: number, hi: number): boolean =>
    d2 >= lo * lo * TILE * TILE && d2 <= hi * hi * TILE * TILE;
  switch (where) {
    case "quanh_tran": {
      const d = townDist(map, (x + 0.5) * TILE, (y + 0.5) * TILE);
      return d >= 3 * TILE && d <= 10 * TILE; // không có trấn thì d vô hạn
    }
    case "doc_duong":
      return (z & ZONE_ROAD) === 0 && roadAdjacent(zones, w, h, x, y);
    case "ven_nuoc":
      return t !== T.Water && nearAny8(map, x, y, (n) => n === T.Water);
    case "gan_cong":
      return map.portals.some((p) => between(cellDist2(x, y, p.x, p.y), 4, 12));
    case "gan_hang": {
      const l = map.lairPx;
      return !!l && between(cellDist2(x, y, l.x, l.y), 5, 14);
    }
    case "bo_ven":
      return Math.min(x, y, w - 1 - x, h - 1 - y) <= 6;
    case "rai_rac":
      return true;
  }
}

function roadAdjacent(zones: Uint8Array, w: number, h: number, x: number, y: number): boolean {
  for (let dy = -1; dy <= 1; dy++)
    for (let dx = -1; dx <= 1; dx++) {
      const nx = x + dx;
      const ny = y + dy;
      if (nx >= 0 && ny >= 0 && nx < w && ny < h && zones[ny * w + nx]! & ZONE_ROAD) return true;
    }
  return false;
}
