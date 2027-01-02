// Bảng hoạt ảnh nhân vật THỐNG NHẤT cho ghép lớp (mục 81, `docs/THIET_KE_NGOAI_HINH.md` mục 4.1, 4.2): Dev I VẼ theo bảng này, Dev B GHÉP theo bảng này.
// Thêm trạng thái = thêm DÒNG Ở CUỐI; không đổi dòng cũ (tên khung nằm trong gói hình đã phát hành).
//
// Quy ước:
//  - Hướng `left` KHÔNG vẽ riêng: là `flipX` của `right` ngay ở sprite (còn 3 hướng vẽ: `down`, `up`, `right`); chỉ lớp lệch trái-phải theo thiết kế
//    (`asym`) có hàng trái riêng, việc đó thuộc gói hình, không thuộc bảng này.
//  - Mỗi "hàng" (một trạng thái x một hướng) là `frames` khung liền nhau; trạng thái không hướng (`die`, `meditate`) chỉ có MỘT hàng.
//  - Tên khung: `<lớp>-<trạng thái>-<hướng>-<số>` (có hướng) hoặc `<lớp>-<trạng thái>-<số>` (không hướng), số từ 0.
/** Bốn hướng nhìn (khớp `PlayerDir` của client). */
export const AVATAR_DIRS = ["down", "up", "left", "right"] as const;
export type AvatarDir = (typeof AVATAR_DIRS)[number];

/** Ba hướng thật sự có hình (`left` = lật `right`). */
export const AVATAR_BAKED_DIRS = ["down", "up", "right"] as const satisfies readonly AvatarDir[];

/**
 * Cỡ MỘT khung (px), neo chân giữa-đáy. **NGƯỜI DÙNG ĐÃ CHỐT 40x52 (thẻ NV-05 = phương án U, `DUYET_DO_HOA.json` 21/12/2026, QUYET_DINH_M3 mục 86)**, thay giá trị tạm 48x64 của đề xuất ban đầu
 * (mẫu L0, #1996, mục 11 câu 3 của thiết kế); đổi ở ĐÚNG MỘT chỗ này, mọi nơi đọc hằng này (thanh máu, bóng, tên bay, vùng bấm, trang ghép, gói hình).
 */
export const AVATAR_FRAME = { w: 40, h: 52 } as const;

/** Năm tư thế niệm chiêu (mục 4.5); client chọn theo `SkillDef.shape` + `element` (`gfx/avatar/cast-pose.ts`). */
export const CAST_POSES = ["thrust", "sweep", "raise", "slam", "channel"] as const;
export type CastPose = (typeof CAST_POSES)[number];

export type AvatarState =
  | "idle"
  | "walk"
  | "run"
  | "slash"
  | "cast_thrust"
  | "cast_sweep"
  | "cast_raise"
  | "cast_slam"
  | "cast_channel"
  | "hurt"
  | "die"
  | "meditate"
  // chiêu BẬC CAO (QUYET_DINH_M3 mục 108.3, NV-18..22): cùng năm tư thế, vẽ riêng (người rời đất, xoay, 10 khung). Gói hình bản 1 KHÔNG có hàng này: người vẽ lùi về `cast_<tư thế>` (`castBaseStateOf`).
  | "cast_thrust_cao"
  | "cast_sweep_cao"
  | "cast_raise_cao"
  | "cast_slam_cao"
  | "cast_channel_cao"
  // ĐỘT PHÁ cảnh giới (NV-27..29, QUYET_DINH_M3 mục 116): ngồi vận khí, nhấc khỏi đất, khí bung, đáp xuống. Chỉ gói bản 2 có hàng này; gói bản 1 thì client phải lùi về `idle`.
  | "dot_pha"
  // NGỰ KIẾM (NV-30..36, mục 138.6 / 144): ném kiếm rồi nhảy lên, bay tới, lơ lửng, đáp xuống. Chỉ gói bản 2 có hàng này; thiếu tờ thì client tự lùi về `idle` / `walk`.
  | "ngu_cat_canh"
  | "ngu_bay"
  | "ngu_lo_lung"
  | "ngu_dap";

export interface AvatarAnimDef {
  state: AvatarState;
  /** `true`: có hàng riêng cho mỗi hướng (`AVATAR_BAKED_DIRS`, `left` lật từ `right`); `false`: MỘT hàng. */
  directional: boolean;
  /** Số khung của một hàng. */
  frames: number;
  /** Tốc độ gợi ý (khung / giây); L2 / L4 chỉnh khi thấy trong game. */
  fps: number;
  /** Lặp mãi (`idle`, `walk`, `run`, `meditate`, `ngu_bay`, `ngu_lo_lung`) hay phát một lần (còn lại). `die` giữ khung cuối khi nằm. */
  loop: boolean;
}

/**
 * Bảng hoạt ảnh. `run` chỉ phát khi vận tốc đo được >= 1,25 x tốc độ cơ bản (game không có phím chạy riêng, suy ở client). `hurt` / `die` giữ nhịp cũ của
 * `player-anim.ts` (`PLAYER_HURT_FPS` 6, `PLAYER_DIE_FPS` 10).
 */
export const AVATAR_ANIMS: readonly AvatarAnimDef[] = [
  { state: "idle", directional: true, frames: 4, fps: 6, loop: true },
  { state: "walk", directional: true, frames: 6, fps: 10, loop: true },
  { state: "run", directional: true, frames: 6, fps: 12, loop: true },
  { state: "slash", directional: true, frames: 5, fps: 20, loop: false },
  { state: "cast_thrust", directional: true, frames: 4, fps: 12, loop: false },
  { state: "cast_sweep", directional: true, frames: 4, fps: 12, loop: false },
  { state: "cast_raise", directional: true, frames: 4, fps: 12, loop: false },
  { state: "cast_slam", directional: true, frames: 4, fps: 12, loop: false },
  { state: "cast_channel", directional: true, frames: 4, fps: 8, loop: false },
  { state: "hurt", directional: true, frames: 2, fps: 6, loop: false },
  { state: "die", directional: false, frames: 5, fps: 10, loop: false },
  { state: "meditate", directional: false, frames: 4, fps: 4, loop: true },
  // Bậc cao (mục 108.3): 10 khung mỗi hàng; số khung và nhịp CHÍNH THỨC do `anchors.json` của gói bản 2 khai (`hoat_anh`, `ms`), client ưu tiên số của gói. Dòng cũ phía trên KHÔNG đổi `frames` / `fps`:
  // gói bản 1 đang phát hành đọc theo đó (A chốt ở #2987).
  { state: "cast_thrust_cao", directional: true, frames: 10, fps: 20, loop: false },
  { state: "cast_sweep_cao", directional: true, frames: 10, fps: 20, loop: false },
  { state: "cast_raise_cao", directional: true, frames: 10, fps: 20, loop: false },
  { state: "cast_slam_cao", directional: true, frames: 10, fps: 20, loop: false },
  { state: "cast_channel_cao", directional: true, frames: 10, fps: 14, loop: false },
  // Đột phá (mục 116): 16 khung x 110 ms = 1,76 giây, phát một lần; số chính thức vẫn do `anchors.json` của gói bản 2 khai.
  { state: "dot_pha", directional: true, frames: 16, fps: 9, loop: false },
  // Ngự kiếm: cất cánh dài đúng quãng máy chủ bắt đứng yên (`FLY_TAKEOFF_MS`); nhịp chính thức vẫn do gói bản 2 khai.
  { state: "ngu_cat_canh", directional: true, frames: 12, fps: 12, loop: false },
  { state: "ngu_bay", directional: true, frames: 8, fps: 11, loop: true },
  { state: "ngu_lo_lung", directional: true, frames: 6, fps: 5, loop: true },
  { state: "ngu_dap", directional: true, frames: 10, fps: 13, loop: false },
];

export const AVATAR_STATES: readonly AvatarState[] = AVATAR_ANIMS.map((a) => a.state);

const hasOwn = (o: object, k: string): boolean => Object.prototype.hasOwnProperty.call(o, k);

const ANIM_BY_STATE: Readonly<Record<string, AvatarAnimDef>> = Object.fromEntries(
  AVATAR_ANIMS.map((a) => [a.state, a]),
);

/** Đúng một trạng thái trong bảng (so khớp chính xác, `"constructor"` không lọt). */
export function isAvatarState(v: unknown): v is AvatarState {
  return typeof v === "string" && hasOwn(ANIM_BY_STATE, v);
}

/**
 * Định nghĩa hoạt ảnh của `state`, hoặc `undefined` nếu không phải một trạng thái trong bảng. Nhận mọi kiểu (trạng thái có thể đến từ state công khai / file) và so khớp
 * CHÍNH XÁC (`isAvatarState`): `"constructor"` / `"__proto__"` / `"toString"` không tụt xuống `Object.prototype` (B bắt được ở #2060: trước đây `avatarAnimOf("constructor")` trả hàm `Object`).
 */
export function avatarAnimOf(state: unknown): AvatarAnimDef | undefined {
  return isAvatarState(state) ? ANIM_BY_STATE[state] : undefined;
}

/** Tên trạng thái niệm chiêu của một tư thế: `cast_<tư thế>`. */
export function castStateOf(pose: CastPose): AvatarState {
  return `cast_${pose}`;
}

/** Tên trạng thái niệm chiêu BẬC CAO của một tư thế: `cast_<tư thế>_cao`. */
export function castHighStateOf(pose: CastPose): AvatarState {
  return `cast_${pose}_cao`;
}

/** `state` là trạng thái niệm chiêu bậc cao (`cast_<tư thế>_cao`)? */
export function isHighCastState(state: unknown): boolean {
  return isAvatarState(state) && state.startsWith("cast_") && state.endsWith("_cao");
}

/**
 * Trạng thái dùng khi GÓI HÌNH không có hàng của `state`: bậc cao lùi về bậc thường cùng tư thế (`cast_sweep_cao` -> `cast_sweep`), mọi trạng thái khác (kể cả bậc thường) giữ nguyên.
 * Gói bản 1 không có hàng bậc cao nên chiêu bậc cao vẫn thấy người niệm chiêu, không mất hình.
 */
export function castBaseStateOf(state: AvatarState): AvatarState {
  return isHighCastState(state) ? (state.slice(0, -"_cao".length) as AvatarState) : state;
}

/** Hướng thật sự có hình để vẽ hướng `dir` (`left` -> `right`; còn lại giữ nguyên) và có phải lật `flipX` không. */
export function bakedDirOf(dir: AvatarDir): {
  dir: (typeof AVATAR_BAKED_DIRS)[number];
  flip: boolean;
} {
  return dir === "left" ? { dir: "right", flip: true } : { dir, flip: false };
}

/** Tên khung: `<lớp>-<trạng thái>-<hướng>-<số>`, trạng thái không hướng thì `<lớp>-<trạng thái>-<số>`. */
export function avatarFrameName(
  layer: string,
  state: AvatarState,
  dir: (typeof AVATAR_BAKED_DIRS)[number] | null,
  index: number,
): string {
  return dir === null ? `${layer}-${state}-${index}` : `${layer}-${state}-${dir}-${index}`;
}

/** Khoá một HÀNG (đơn vị xếp vào trang ghép): `<trạng thái>-<hướng>` hoặc `<trạng thái>` nếu không hướng. */
export function avatarRowKey(state: AvatarState, dir: AvatarDir | null): string {
  return dir === null ? state : `${state}-${dir}`;
}

export interface AvatarRow {
  key: string;
  state: AvatarState;
  /** `null` = không hướng. Chỉ có `down` / `up` / `right`. */
  dir: (typeof AVATAR_BAKED_DIRS)[number] | null;
  frames: number;
}

/** Mọi hàng CẦN VẼ cho một lớp thân đầy đủ (không tính `left`). */
export function avatarRows(): AvatarRow[] {
  const rows: AvatarRow[] = [];
  for (const a of AVATAR_ANIMS) {
    if (!a.directional) {
      rows.push({ key: avatarRowKey(a.state, null), state: a.state, dir: null, frames: a.frames });
      continue;
    }
    for (const d of AVATAR_BAKED_DIRS)
      rows.push({ key: avatarRowKey(a.state, d), state: a.state, dir: d, frames: a.frames });
  }
  return rows;
}

/**
 * Tổng số khung của một ngoại hình ĐỦ HƯỚNG (tính cả `left`): 589 với bảng hiện tại (181 của các trạng thái cũ + 200 của năm hàng bậc cao + 64 của đột phá + 144 của ngự kiếm). Con số của thiết kế mục 4.1 / 7: một ngoại hình ghép đầy đủ ~181 khung
 * (~2,1 MB ở 48x64 RGBA) nên CẤM "một texture đầy đủ cho mỗi người", chỉ ghép theo hàng đang cần.
 */
export function avatarTotalFrames(): number {
  return AVATAR_ANIMS.reduce((n, a) => n + a.frames * (a.directional ? AVATAR_DIRS.length : 1), 0);
}
