// Cầu nối giữa máy trạng thái người chơi cũ (`gfx/anim/player-anim.ts`: idle / walk / slash / hurt / die) và hoạt ảnh theo lớp (mục 81, L2 / #1999). Thuần, không Phaser.
// Hai quyết định tách ra để test: (1) trạng thái nào xin hàng ghép (gói hình L0 chỉ có idle / walk / slash); (2) khi `bind` chưa trả hàng thì cảnh dùng hàng ghép, GIỮ hàng
// đang phát, hay lùi về bản dựng sẵn (thiết kế mục 7: người đã hiện bằng hình ghép không được nhảy về bản dựng sẵn giữa đòn chỉ vì hàng mới chưa ghép xong).
import { castStateOf, type AvatarState, type CastPose } from "@tien-gioi/shared";
import type { PlayerAnimState } from "../anim/player-anim";
import type { AvatarAnim } from "./avatar-controller";

/** Tư thế niệm chiêu đang diễn ra của một người (client tự đặt lúc nhận `fx cast`, xem `WorldScene.castVisuals`): tư thế + mốc hết (ms theo `scene.time.now`). */
export interface CastInfo {
  pose: CastPose;
  until: number;
}

/**
 * Trạng thái hoạt ảnh lớp CẦN HIỆN cho người chơi ở trạng thái cũ `state`: đang niệm chiêu (`cast.until` chưa tới) thì tư thế `cast_<tư thế>` thay cho đòn đánh / đi / đứng
 * (chiêu nào cũng đặt `slashUntil` nên ngay lúc niệm trạng thái cũ là `slash`; đang chạy thì niệm vẫn thắng đi bộ). Gục / bị đánh KHÔNG bị ghi đè. Thuần, chỉ dùng cho đường
 * hình ghép (cờ `?avatar=lop`); đường bản dựng sẵn giữ nguyên `state`.
 */
export function avatarWantedState(
  state: PlayerAnimState,
  cast: CastInfo | undefined,
  now: number,
): AvatarState {
  if (cast !== undefined && now < cast.until && state !== "die" && state !== "hurt")
    return castStateOf(cast.pose);
  return state;
}

/**
 * Trạng thái hoạt ảnh lớp cần xin cho trạng thái người chơi `state`, hoặc `null` nếu gói hình không có hình nào dùng được (cảnh vẽ bản dựng sẵn).
 * `hurt` chưa có hình thì dùng `idle` (đứng nguyên; ánh đỏ / rung vẫn do `stepTween` lo). `die` chưa có hình thì `null`: bản dựng sẵn vẽ khung ngã.
 */
export function avatarStateFor(
  state: AvatarState,
  have: ReadonlySet<AvatarState>,
): AvatarState | null {
  if (have.has(state)) return state;
  if (state === "hurt" && have.has("idle")) return "idle";
  // gói cũ chưa có thân niệm chiêu (trước #2430): niệm chiêu lùi về đòn đánh, như trước khi có tư thế riêng
  if (state.startsWith("cast_") && have.has("slash")) return "slash";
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
