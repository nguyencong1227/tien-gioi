/**
 * Máy trạng thái hoạt ảnh NGƯỜI CHƠI (M5.2, #328 phần 2, `docs/THIET_KE_GIAO_DIEN_DO_HOA.md` mục 8).
 *
 * Phía CLIENT, suy từ dữ liệu đã có (không thêm tin nhắn / trường đồng bộ): `p.dead` (gục), tin `dmg` có `toPlayer` và
 * `target` = sessionId (bị đánh), `slashUntil` (đánh, đã có), vận tốc (đi). Hàm thuần, không đụng Phaser.
 * Ưu tiên: gục > bị đánh > đánh > đi > đứng; bị đánh GIỮA đòn đánh thì chờ đòn đánh xong rồi mới giật lùi (không cắt khung Chém).
 */
import { getQuality, hasQuality } from "../quality";

export type PlayerAnimState = "idle" | "walk" | "slash" | "hurt" | "die";
export type PlayerDir = "down" | "up" | "left" | "right";

/** Hoạt ảnh một lần: tên khung trong atlas là `<bộ>-hurt-<hướng>` và `<bộ>-die-0..3` (`gen-assets.mjs`). */
export const PLAYER_HURT_FPS = 6;
export const PLAYER_DIE_FPS = 10;
export const PLAYER_DIE_FRAMES = 4;

/** Thời lượng (ms) của hoạt ảnh một lần = số khung / tốc độ. */
export function playerAnimMs(state: "hurt" | "die"): number {
  return state === "hurt"
    ? Math.round(1000 / PLAYER_HURT_FPS)
    : Math.round((PLAYER_DIE_FRAMES * 1000) / PLAYER_DIE_FPS);
}

/** Cờ thời gian (ms theo đồng hồ cảnh `scene.time.now`); 0 = chưa từng. */
export interface PlayerAnimClock {
  /** Hoạt ảnh bị đánh bắt đầu từ mốc này (sau đòn đánh đang diễn ra, nếu có). */
  hurtFrom: number;
  hurtUntil: number;
  /** Nhịp co giãn "bị đánh" bắt đầu từ mốc này: đòn nào cũng có nhịp riêng, kể cả khi tư thế giật lùi của đòn trước chưa xong. */
  pulseFrom: number;
}

export function newPlayerAnimClock(): PlayerAnimClock {
  return { hurtFrom: 0, hurtUntil: 0, pulseFrom: 0 };
}

/** Đòn đánh còn lại tối đa chừng này thì hoạt ảnh bị đánh mới chịu chờ (số lạ / hỏng thì không chờ quá lâu). */
export const HURT_MAX_DEFER_MS = 400;

/**
 * Đánh dấu bị đánh. `slashUntil` = mốc hết đòn đánh đang diễn ra (0 = không đánh): bị đánh giữa đòn thì giật lùi bắt đầu SAU khi
 * đòn xong (nit của A ở #346: trước đây hoạt ảnh bị đánh cắt ngang khung Chém 167 ms). Phản hồi bị đánh vẫn tức thì ở chữ bay,
 * hạt, rung; chỉ tư thế chờ. `ms` = thời lượng tư thế (gói hình ghép có nhịp riêng); 0 = chỉ nhịp co giãn, không đổi tư thế (đang niệm chiêu).
 * Trúng thêm đòn khi tư thế trước chưa xong thì để nó chạy nốt: gia hạn sẽ làm người đứng hình ở khung cuối.
 */
export function markPlayerHurt(
  c: PlayerAnimClock,
  now: number,
  slashUntil = 0,
  ms = playerAnimMs("hurt"),
): void {
  const defer = Number.isFinite(slashUntil) ? Math.min(slashUntil, now + HURT_MAX_DEFER_MS) : 0;
  const from = ms > 0 ? Math.max(now, defer) : now;
  c.pulseFrom = from;
  if (!(ms > 0) || (now >= c.hurtFrom && now < c.hurtUntil)) return;
  c.hurtFrom = from;
  c.hurtUntil = from + ms;
}

/** Đòn đánh / niệm gần nhất của một người: thân quay theo hướng ĐÁNH tới hết động tác, dù chân đang đi hướng khác. */
export interface PlayerAct {
  angle: number;
  /** Mốc bắt đầu và mốc hết động tác (ms). */
  from: number;
  until: number;
  /** Chưa phát: động tác phải chạy từ khung đầu, kể cả khi đòn trước cùng hoạt ảnh chưa xong. */
  fresh: boolean;
}

/** Góc nhìn để vẽ thân: đang đánh thì góc của đòn, còn lại là `angle` (hướng đi / hướng ngắm). */
export const actAngle = (a: PlayerAct | undefined, now: number, angle: number): number =>
  a !== undefined && now < a.until && Number.isFinite(a.angle) ? a.angle : angle;

/** Trễ tới mức này (ms) thì động tác vẫn chạy từ khung đầu: vài khung hình chậm không đáng mất nhịp lấy đà. */
export const ACT_LATE_MS = 80;

/**
 * Khung bắt đầu (từ 0) của động tác đánh / niệm khi hàng hình tới muộn `now - from` ms (tờ hình còn đang tải): vào đúng khung đang lẽ phải hiện, để nhát đánh khớp hiệu ứng
 * và động tác chạy trọn phần cuối thay vì bị cắt ngang. `frames` = số khung của hàng.
 */
export function actStartFrame(
  a: Pick<PlayerAct, "from" | "until"> | undefined,
  now: number,
  frames: number,
): number {
  if (!a || !(frames > 1) || !(a.until > a.from)) return 0;
  const late = now - a.from;
  if (!(late > ACT_LATE_MS)) return 0;
  return Math.min(frames - 1, Math.floor((late / (a.until - a.from)) * frames));
}

export interface PlayerAnimInput {
  dead: boolean;
  /** Mốc hết đòn đánh (ms) do `slash` / `sword` đặt. */
  slashUntil: number;
  moving: boolean;
}

export function playerAnimState(
  c: PlayerAnimClock,
  now: number,
  i: PlayerAnimInput,
): PlayerAnimState {
  if (i.dead) return "die";
  // đang đi thì giật lùi ngắn như cũ: giữ lâu hơn là chân trượt trên đất
  const hurtEnd = i.moving ? Math.min(c.hurtUntil, c.hurtFrom + playerAnimMs("hurt")) : c.hurtUntil;
  if (now >= c.hurtFrom && now < hurtEnd) return "hurt";
  if (now < i.slashUntil) return "slash";
  return i.moving ? "walk" : "idle";
}

/** Độ đục của xác nằm lại. */
export const CORPSE_ALPHA = 0.35;
/** Động tác ngã dài nhất (gói hình ghép: 8 khung x 100 ms), rồi mờ dần về `CORPSE_ALPHA` trong `CORPSE_FADE_MS`. */
const FALL_MS = 800;
const CORPSE_FADE_MS = 300;

/** Độ đục theo thời gian đã gục: giữ rõ cho tới khi ngã xong (mờ ngay thì không ai đọc được động tác), rồi mờ dần. Giảm chuyển động: mờ luôn như trước. */
export function deadAlpha(ageMs: number, reduced: boolean): number {
  if (reduced || !(ageMs >= 0)) return CORPSE_ALPHA;
  const k = Math.min(1, Math.max(0, (ageMs - FALL_MS) / CORPSE_FADE_MS));
  return 1 - (1 - CORPSE_ALPHA) * k;
}

/** Khoá hoạt ảnh đã đăng ký trong `textures.ts`: gục không có hướng (`<bộ>-die`), còn lại `<bộ>-<trạng thái>-<hướng>`. */
export function playerAnimKey(prefix: string, state: PlayerAnimState, dir: PlayerDir): string {
  return state === "die" ? `${prefix}-die` : `${prefix}-${state}-${dir}`;
}

/** Giảm chuyển động (OS + cài đặt, một nguồn của `quality.ts`); chưa khởi tạo chất lượng thì coi là tắt. */
export function animReducedMotion(): boolean {
  return hasQuality() ? getQuality().reducedMotion : false;
}
