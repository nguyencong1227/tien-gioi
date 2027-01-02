/**
 * Kiểu dữ liệu của CẢNH QUAN đa dạng (mục 84, `docs/THIET_KE_CANH_DA_DANG.md` mục 2): bảng loại cảnh theo bản đồ thay cho `DECOR_KINDS` cứng. THUẦN (không Phaser / DOM / `shared/`).
 * Một loại = một dòng của `docs/canh-quan/<id>.md` (bảng Cây / Thảm thực vật / Cảnh) cộng khung hình của Dev I; cả tệp đi theo gói `map:<id>` (`scenery.json`), KHÔNG vào bundle.
 */
import type { Tier } from "../quality";

/** Nhóm của id loại: `<bản đồ>.<nhóm>.<slug>`. `cay` / `tham` / `canh` là thứ RẢI; `xa` (lớp xa), `fx` (hiệu ứng), `cum` (cụm) là danh mục riêng. */
export const SCENERY_GROUPS = ["cay", "tham", "canh"] as const;
export type SceneryGroup = (typeof SCENERY_GROUPS)[number];

export const DENSITIES = ["hiem", "vua", "day"] as const;
export type Density = (typeof DENSITIES)[number];

/** Giá trị cột `Mọc ở` của README (ánh xạ sang ô logic `T` ở `scenery-grid.ts` (`growsOk`)). */
export const GROWS = [
  "co",
  "co_cao",
  "dat",
  "cat",
  "ven_nuoc",
  "xa_nuoc",
  "nuoc",
  "can_da",
  "bo_duong",
  "trong_tran",
  "ngoai_tran",
  "gan_cong",
  "moi_noi",
] as const;
export type Grow = (typeof GROWS)[number];

/** Giá trị cột `Ở đâu` của bảng `Cụm`. */
export const CLUSTER_WHERE = [
  "quanh_tran",
  "doc_duong",
  "ven_nuoc",
  "gan_cong",
  "gan_hang",
  "bo_ven",
  "rai_rac",
] as const;
export type ClusterWhere = (typeof CLUSTER_WHERE)[number];

/** Cỡ chân (ô logic 32 px, rộng x sâu) cho phép: khớp cột `Chân` của README. */
export const FOOTPRINTS: readonly (readonly [number, number])[] = [
  [1, 1],
  [2, 1],
  [1, 2],
  [2, 2],
  [3, 3],
];

export type Priority = 1 | 2 | 3;

/** Khung hình trong ảnh tileset của bản đồ (px trong ảnh); `ax`, `ay` = điểm neo trong khung (mặc định giữa đáy). */
export interface SceneryFrame {
  x: number;
  y: number;
  w: number;
  h: number;
  ax?: number;
  ay?: number;
  /**
   * Chỉ khung của cảnh CHẶN nhiều ô (đá tảng 2x2, lát 3b-3): bản cắt theo ô trên LƯỚI tileset, mỗi phần tử `hàng * 22 + cột` của ảnh đã nối, dài `(w / 16) * (h / 16)`, HÀNG TRƯỚC
   * (ô thứ `i` là phần `(i % (w / 16), floor(i / (w / 16)))` của hình). Khung liền `x, y, w, h` vẫn ở phần tự do của tờ (đường `Image`).
   */
  cells?: readonly number[];
}

export interface SceneryKind {
  /** `<bản đồ>.<nhóm>.<slug>`, duy nhất. */
  id: string;
  group: SceneryGroup;
  /** `true` = nằm trên ô logic CHẶN sẵn (`T.Tree` cho `cay`, `T.Rock` cho `canh`); `tham` luôn `false`. */
  blocks: boolean;
  /** Chân trên mặt đất (ô logic): rộng x sâu. */
  w: number;
  d: number;
  /** Chiều cao tổng (ô), 1..8. */
  height: number;
  /** Tên khung theo biến thể (1..4 màu; có `shapes` thì mỗi màu `shapes` khung liền nhau, tối đa 16), có trong `SceneryCatalog.frames`. */
  frames: readonly string[];
  /** Số DÁNG mỗi màu (mục 96: bản đồ vẽ riêng). Khung = `màu * shapes + dáng`: màu theo vùng, dáng theo từng ô. Thiếu = 1 (cách cũ). */
  shapes?: number;
  /** Cảnh KHÔNG chặn được vẽ thật bằng sprite (cổng, đèn, tượng...). Bản đồ chưa vẽ riêng không có khoá này: cảnh đó không vẽ như trước. */
  free?: boolean;
  density: Density;
  grows: readonly Grow[];
  priority: Priority;
}

export interface ClusterDef {
  id: string;
  /** Id các loại (`cay` / `tham` / `canh`) hay đi chung. */
  members: readonly string[];
  where: ClusterWhere;
  /** Cỡ cụm theo cạnh dài (ô): `minSize <= maxSize`. */
  minSize: number;
  maxSize: number;
}

export interface FarDef {
  id: string;
  frame: string;
  priority: Priority;
}

export interface FxDef {
  id: string;
  /** Một `WeatherKind` có sẵn hoặc `moi` (cần loại hạt mới, PR riêng). */
  particle: string;
  priority: Priority;
}

/** Catalog cảnh quan của MỘT bản đồ, ĐÃ qua `sanitizeScenery`. */
export interface SceneryCatalog {
  mapId: string;
  /** `Map` (không phải đối tượng thường): tên khung đến từ tệp, `__proto__` / `constructor` không được thành chìa khoá đặc biệt. */
  frames: ReadonlyMap<string, SceneryFrame>;
  kinds: readonly SceneryKind[];
  clusters: readonly ClusterDef[];
  far: readonly FarDef[];
  fx: readonly FxDef[];
  /** Khung các khóm thay bụi cỏ cao mặc định (chỉ đổi hình, ô vẫn là cỏ cao). */
  tall?: readonly string[];
  /** Cây 1x1 xê dịch vài px quanh ô cho khỏi thẳng hàng (chỉ hình, va chạm không đổi). */
  jitter?: boolean;
  /** Không lật ngang khung nào: bản đồ vẽ cây, cỏ, cờ ngả cùng MỘT hướng gió. */
  noFlip?: boolean;
}

/** Giới hạn khi kiểm tệp: cỡ ảnh tileset ĐÃ NỐI DÀI và các trần của thiết kế mục 6.2. */
export interface SceneryLimits {
  imageW: number;
  imageH: number;
  maxKinds: number;
  maxFrames: number;
}

/** Trần mặc định theo thiết kế: <= 40 dòng Cây + Thảm + Cảnh (README), <= 190 khung, ảnh cao tối đa 1008 px (gấp đôi). */
export const DEFAULT_SCENERY_LIMITS: SceneryLimits = {
  imageW: 396,
  imageH: 1008,
  maxKinds: 40,
  maxFrames: 190,
};

/** Ưu tiên cho phép theo bậc (`docs/THIET_KE_CANH_DA_DANG.md` mục 6.5): 1 từ Thấp, 2 từ Vừa, 3 từ Cao. */
export const TIER_MAX_PRIORITY: Readonly<Record<Tier, Priority>> = {
  low: 1,
  mid: 2,
  high: 3,
  ultra: 3,
};

/** Hệ số mật độ vật KHÔNG chặn theo bậc (mục 6.5). Chỉ làm THƯA (lọc theo cùng giá trị băm), không đổi vị trí vật còn lại. */
export const TIER_NONBLOCK_FACTOR: Readonly<Record<Tier, number>> = {
  low: 0.5,
  mid: 0.8,
  high: 1,
  ultra: 1,
};

/** Trần số loại hiển thị cùng bản đồ theo bậc (mục 6.2). */
export const TIER_MAX_KINDS: Readonly<Record<Tier, number>> = {
  low: 16,
  mid: 28,
  high: 40,
  ultra: 40,
};
/** Trần sprite sống (`object`) theo bậc (mục 6.2). */
export const TIER_MAX_SPRITES: Readonly<Record<Tier, number>> = {
  low: 2600,
  mid: 3000,
  high: 3500,
  ultra: 4000,
};
/** Số ảnh lớp xa và emitter hiệu ứng THÊM theo bậc (mục 6.2 / 6.3). */
export const TIER_MAX_FAR: Readonly<Record<Tier, number>> = { low: 1, mid: 2, high: 3, ultra: 3 };
export const TIER_MAX_FX: Readonly<Record<Tier, number>> = { low: 0, mid: 1, high: 2, ultra: 2 };

/** Một vật đã đặt: góc trên-trái của khuôn chân (ô logic) + biến thể + lật ngang. */
export interface PlacedScenery {
  kind: SceneryKind;
  /** Ô logic góc trên-trái của khuôn chân. */
  x: number;
  y: number;
  /** Chỉ số biến thể: khung = `kind.frames[variant]`. */
  variant: number;
  flip: boolean;
}

/** Kết quả rải cho MỘT (bản đồ, bậc). */
export interface ScenerySet {
  mapId: string;
  tier: Tier;
  /** Vật vẽ bằng sprite xếp lớp theo `y` (vật chặn cao >= 2 ô). */
  objects: readonly PlacedScenery[];
  /** Vật ghi vào lớp ô `decor` (vật chặn thấp, thảm thực vật, cảnh không chặn <= 2 ô). */
  floor: readonly PlacedScenery[];
  far: readonly FarDef[];
  fx: readonly FxDef[];
  /** Băm 8 hex của danh sách (loại, ô, biến thể, lật): để KHOÁ kết quả trong test (đổi quy tắc là đổi băm có chủ ý). */
  fingerprint: string;
}
