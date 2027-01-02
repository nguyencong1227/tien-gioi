// Cầu nối giữa máy trạng thái người chơi cũ (`gfx/anim/player-anim.ts`: idle / walk / slash / hurt / die) và hoạt ảnh theo lớp (mục 81, L2 / #1999). Thuần, không Phaser.
// Hai quyết định tách ra để test: (1) trạng thái nào xin hàng ghép (gói hình L0 chỉ có idle / walk / slash); (2) khi `bind` chưa trả hàng thì cảnh dùng hàng ghép, GIỮ hàng
// đang phát, hay lùi về bản dựng sẵn (thiết kế mục 7: người đã hiện bằng hình ghép không được nhảy về bản dựng sẵn giữa đòn chỉ vì hàng mới chưa ghép xong).
import {
  avatarAnimOf,
  castBaseStateOf,
  castStateOf,
  type AvatarState,
  type CastPose,
} from "@tien-gioi/shared";
import type { PlayerAnimState } from "../anim/player-anim";
import type { AvatarAnim } from "./avatar-controller";

/** Tư thế niệm chiêu đang diễn ra của một người (client tự đặt lúc nhận `fx cast`, xem `WorldScene.castVisuals`): tư thế + mốc hết (ms theo `scene.time.now`). */
export interface CastInfo {
  pose: CastPose;
  until: number;
}

/** Hai điều kiện ngoài máy trạng thái cũ để chọn thân `run` / `meditate` (client tự suy: máy chủ không có trạng thái chạy). */
export interface AvatarExtra {
  /** `Player.meditating` công khai: đang đả tọa (chỉ khi người chơi đứng yên: `state === "idle"`). */
  meditating?: boolean;
  /** Đang CHẠY: vận tốc đo được >= `RUN_ENTER_RATIO` x tốc độ cơ bản (xem `nextRunning`); chỉ thay `walk`. */
  running?: boolean;
  /** Vừa đột phá thành công (`breakAnimActive`): đứng yên thì phát `dot_pha` một lượt. */
  breaking?: boolean;
  /** Đang ngự kiếm (`fly-anim.ts`): động tác bay thắng mọi thứ trừ gục và trúng đòn. */
  fly?: AvatarState;
}

/**
 * Lượt hoạt ảnh ĐỘT PHÁ của một người (đặt khi nhận `fx levelup` có `major`). Tờ hình của nhóm `dot_pha` chỉ tải khi có người đột phá, nên giờ chạy tính từ lúc hàng ghép THẬT SỰ lên hình:
 * trước đó người vẫn đứng yên như cũ, quá `waitUntil` mà chưa có hình thì bỏ (mạng chậm: đừng phát trễ, lạc khỏi hiệu ứng).
 */
export interface BreakAnim {
  waitUntil: number;
  /** Mốc hết lượt, có từ lúc hàng `dot_pha` lên hình. */
  until?: number;
  /** Hiệu ứng đi kèm (KN-02 hoặc hạt) chưa phát: chờ tới khung khí bung, bị ngắt thì phát ngay. */
  fx?: () => void;
}
const breakMs = (): number => {
  const a = avatarAnimOf("dot_pha")!;
  return Math.round((a.frames * 1000) / a.fps);
};
/** Phát KN-02 sau khi động tác bắt đầu chừng này: hai khung tụ khí của nó xong đúng lúc người bung khí (khung 9 của động tác, 110 ms mỗi khung). */
export const BREAK_FX_AT_MS = 9 * 110 - 2 * 110;
export const breakFxDue = (b: BreakAnim, now: number): boolean =>
  b.fx !== undefined && b.until !== undefined && now >= b.until - breakMs() + BREAK_FX_AT_MS;
export const BREAK_WAIT_MS = 1200;
export const newBreakAnim = (now: number): BreakAnim => ({ waitUntil: now + BREAK_WAIT_MS });
export const breakAnimActive = (b: BreakAnim | undefined, now: number): boolean =>
  b !== undefined && now < (b.until ?? b.waitUntil);
/** Quá hạn từ lâu: người đó ở ngoài màn hình (không được cập nhật) suốt lượt, hiện lại thì đừng phát hiệu ứng muộn. */
export const breakFxStale = (b: BreakAnim, now: number): boolean =>
  now > (b.until ?? b.waitUntil) + 1000;
/** Gọi khi cảnh vừa phát hàng `dot_pha`: lần đầu thì bắt đầu tính đủ một lượt, các lần sau không đổi. */
export function markBreakShown(b: BreakAnim, now: number): void {
  if (b.until !== undefined) return;
  b.until = now + breakMs();
}

/**
 * Trạng thái hoạt ảnh lớp CẦN HIỆN cho người chơi ở trạng thái cũ `state`: đang niệm chiêu (`cast.until` chưa tới) thì tư thế `cast_<tư thế>` thay cho đòn đánh / đi / đứng
 * (chiêu nào cũng đặt `slashUntil` nên ngay lúc niệm trạng thái cũ là `slash`; đang chạy thì niệm vẫn thắng đi bộ). Gục / bị đánh KHÔNG bị ghi đè. Đứng yên mà đang đả tọa thì `meditate`;
 * đang đi mà đo được chạy nhanh thì `run` thay `walk` (#2002). Thuần, chỉ dùng cho hình ghép (cờ `?avatar=lop`); đường bản dựng sẵn giữ nguyên `state`.
 */
export function avatarWantedState(
  state: PlayerAnimState,
  cast: CastInfo | undefined,
  now: number,
  extra?: AvatarExtra,
): AvatarState {
  if (extra?.fly && state !== "die" && state !== "hurt") return extra.fly;
  if (cast !== undefined && now < cast.until && state !== "die" && state !== "hurt")
    return castStateOf(cast.pose);
  if (state === "idle" && extra?.breaking === true) return "dot_pha";
  if (state === "idle" && extra?.meditating === true) return "meditate";
  if (state === "walk" && extra?.running === true) return "run";
  return state;
}

/** Vào chạy khi vận tốc đo >= 1,25 x tốc độ cơ bản (khớp `AVATAR_ANIMS` ở shared); ra khi < 1,1 x (độ trễ: đừng nhấp nháy `walk` / `run` quanh ngưỡng). */
export const RUN_ENTER_RATIO = 1.25;
export const RUN_EXIT_RATIO = 1.1;
/** Một bước nhảy vị trí nhanh hơn thế (px / giây) là dịch chuyển tức thời (qua cổng, hồi sinh), không phải chạy. */
export const SPEED_TELEPORT_PX_S = 1200;
/** Hằng thời gian của làm mượt vận tốc (ms): vị trí người khác chỉ tới ~10 Hz, một mẫu đơn lẻ không được quyết định. */
export const SPEED_SMOOTH_MS = 500;

/** Bộ đo vận tốc của MỘT người (lưu trên thực thể). `v` px / giây đã làm mượt. */
export interface SpeedTrack {
  x: number;
  y: number;
  t: number;
  v: number;
  running: boolean;
  seen: boolean;
}

export function newSpeedTrack(): SpeedTrack {
  return { x: 0, y: 0, t: 0, v: 0, running: false, seen: false };
}

/** Cập nhật vận tốc đo (px / giây, trung bình mũ) từ vị trí `(x, y)` ở thời điểm `now` (ms). Mẫu đầu, thời gian lùi / đứng, hay bước nhảy tức thời thì đặt lại về 0. Trả vận tốc. */
export function stepSpeedTrack(s: SpeedTrack, x: number, y: number, now: number): number {
  const dt = now - s.t;
  if (!s.seen || !(dt > 0) || !Number.isFinite(x) || !Number.isFinite(y)) {
    s.seen = Number.isFinite(x) && Number.isFinite(y);
    s.x = x;
    s.y = y;
    s.t = now;
    s.v = 0;
    return 0;
  }
  const inst = (Math.hypot(x - s.x, y - s.y) / dt) * 1000;
  s.x = x;
  s.y = y;
  s.t = now;
  if (inst > SPEED_TELEPORT_PX_S) {
    s.v = 0;
    return 0;
  }
  const alpha = 1 - Math.exp(-dt / SPEED_SMOOTH_MS);
  s.v += (inst - s.v) * alpha;
  return s.v;
}

/** Trạng thái "đang chạy" kế tiếp với độ trễ: vào khi `v >= RUN_ENTER_RATIO x base`, ra khi `v < RUN_EXIT_RATIO x base`, giữa hai ngưỡng thì giữ `prev`. `base` không hợp lệ thì không chạy. */
export function nextRunning(prev: boolean, v: number, base: number): boolean {
  if (!(base > 0) || !Number.isFinite(v)) return false;
  if (v >= RUN_ENTER_RATIO * base) return true;
  if (v < RUN_EXIT_RATIO * base) return false;
  return prev;
}

/**
 * Trạng thái hoạt ảnh lớp cần xin cho trạng thái người chơi `state`, hoặc `null` nếu gói hình không có hình nào dùng được (cảnh vẽ bản dựng sẵn).
 * `hurt` chưa có hình (gói cũ) thì dùng `idle` (đứng nguyên; ánh đỏ / rung vẫn do `stepTween` lo). `die` chưa có hình thì `null`: bản dựng sẵn vẽ khung ngã. Gói L0 hiện nay có đủ 12 trạng thái.
 */
export function avatarStateFor(
  state: AvatarState,
  have: ReadonlySet<AvatarState>,
): AvatarState | null {
  if (have.has(state)) return state;
  // chiêu BẬC CAO (`cast_<tư thế>_cao`, mục 108.3) mà gói không có hàng riêng (gói bản 1): lùi về bậc thường cùng tư thế, không mất hình niệm chiêu
  const thuong = castBaseStateOf(state);
  if (thuong !== state && have.has(thuong)) return thuong;
  if ((state === "hurt" || state === "dot_pha") && have.has("idle")) return "idle"; // `dot_pha` chỉ gói bản 2 có tờ
  if (state === "ngu_bay" && have.has("walk")) return "walk"; // gói không có tờ ngự kiếm: như trước khi có động tác bay
  if (state.startsWith("ngu_") && have.has("idle")) return "idle";
  // gói cũ chưa có thân niệm chiêu (trước #2430): niệm chiêu lùi về đòn đánh, như trước khi có tư thế riêng
  if (state.startsWith("cast_") && have.has("slash")) return "slash";
  return null;
}

/**
 * Khung bắt đầu (từ 0) khi đổi sang hàng mới. Đổi hướng, hay đổi đi <-> chạy, thì bước chân nối tiếp: phát lại từ khung đầu làm chân giật mỗi lần rẽ.
 * `index` = `currentFrame.index` của Phaser (từ 1); `frames` = số khung của hàng mới. Hàng khác (đòn, ngã...) luôn từ 0.
 */
export function carryStride(
  prev: AvatarState | undefined,
  next: AvatarState,
  index: number | undefined,
  frames: number,
): number {
  const buoc = (s: AvatarState | undefined) => s === "walk" || s === "run";
  if (!buoc(prev) || !buoc(next) || !index || !(frames > 0)) return 0;
  return (index - 1) % frames;
}

export type AvatarStep =
  /** Phát hàng ghép `anim`. */
  | "use"
  /** Chưa có hàng mới nhưng người đang hiện bằng hình ghép: giữ nguyên hoạt ảnh đang phát. */
  | "keep"
  /** Vẽ bản dựng sẵn (đường cũ). */
  | "fallback";

/**
 * `shown`: lần trước người này đang hiện bằng hình ghép. `wantsLayered`: trạng thái này có hình ghép (`avatarStateFor` khác `null`). `anim`: kết quả `bind` (null = hàng chưa sẵn sàng).
 */
export function avatarStep(
  shown: boolean,
  wantsLayered: boolean,
  anim: AvatarAnim | null,
): AvatarStep {
  if (!wantsLayered) return "fallback";
  if (anim) return "use";
  return shown ? "keep" : "fallback";
}
