// Cầu nối giữa máy trạng thái người chơi cũ (`gfx/anim/player-anim.ts`: idle / walk / slash / hurt / die) và hoạt ảnh theo lớp (mục 81, L2 / #1999). Thuần, không Phaser.
// Hai quyết định tách ra để test: (1) trạng thái nào xin hàng ghép (gói hình L0 chỉ có idle / walk / slash); (2) khi `bind` chưa trả hàng thì cảnh dùng hàng ghép, GIỮ hàng
// đang phát, hay lùi về bản dựng sẵn (thiết kế mục 7: người đã hiện bằng hình ghép không được nhảy về bản dựng sẵn giữa đòn chỉ vì hàng mới chưa ghép xong).
import type { AvatarState } from "@tien-gioi/shared";
import type { PlayerAnimState } from "../anim/player-anim";
import type { AvatarAnim } from "./avatar-controller";

/**
 * Trạng thái hoạt ảnh lớp cần xin cho trạng thái người chơi `state`, hoặc `null` nếu gói hình không có hình nào dùng được (cảnh vẽ bản dựng sẵn).
 * `hurt` chưa có hình thì dùng `idle` (đứng nguyên; ánh đỏ / rung vẫn do `stepTween` lo). `die` chưa có hình thì `null`: bản dựng sẵn vẽ khung ngã.
 */
export function avatarStateFor(
  state: PlayerAnimState,
  have: ReadonlySet<AvatarState>,
): AvatarState | null {
  if (have.has(state)) return state;
  if (state === "hurt" && have.has("idle")) return "idle";
  return null;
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
