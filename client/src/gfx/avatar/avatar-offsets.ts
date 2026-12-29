// Độ lệch sprite / thanh máu / nhãn tên khi người chơi dùng hàng ghép theo lớp (mục 81, L2): cùng quy ước với thân Xianxia (`gfx/body-pack.ts` `bodyOffsets`), tính từ BẢNG NEO
// chứ không số cứng (cỡ khung đã chốt 40x52, mục 89, nhưng vẫn đọc từ `AVATAR_FRAME` / bảng neo). Thuần.
//
// Quy ước của cảnh: sprite người chơi đặt ở y = `baseY` TRONG root (gốc toạ độ giữa ô), đường chân (mặt đất, nơi bóng nằm) ở `BODY_FOOT_Y` = 8; chibi cao 40 nên đỉnh đầu ở
// -32 (tức 40 px trên mặt đất). Thanh máu ở `-30 - extraH`, nhãn tên ở `-54 - extraH` (`PLAYER_LABEL_Y`).
import { BODY_FOOT_Y } from "../body-pack";
import type { AvatarAnchors } from "./anchors";

/** Chiều cao đỉnh đầu chibi trên mặt đất (px): mốc để tính phần cao THÊM của thân mới. */
export const CHIBI_TOP_ABOVE_GROUND = 40;
/** Vị trí nhãn tên (đáy chữ) so với root của người chơi khi không có phần cao thêm. */
export const PLAYER_LABEL_Y = -54;
/** Mép trên thanh máu người chơi (px phía TRÊN gốc, chưa cộng `extraH`). */
export const PLAYER_BAR_Y = 30;

export interface AvatarOffsets {
  /** y của sprite trong root (sprite gốc giữa ô): chân khớp mặt đất `BODY_FOOT_Y`. */
  baseY: number;
  /** Phần cao thêm trên đầu so với chibi (px, >= 0): thanh máu và nhãn tên dời lên chừng này. */
  extraH: number;
  /** y của nhãn tên (đáy chữ) = `PLAYER_LABEL_Y - extraH`. */
  labelY: number;
}

/** Điểm cao nhất của hình trên mặt đất (px): từ đường chân `foot.y` lên tới đỉnh tóc thấp nhất (`head.y - tâm ô đầu`) của MỌI khung. */
export function figureHeight(a: AvatarAnchors): number {
  let top = Infinity;
  for (const byAnim of a.frames.values())
    for (const list of byAnim.values())
      for (const f of list) top = Math.min(top, f.head[1] - a.headTile.cy);
  return Number.isFinite(top) ? Math.max(0, a.foot[1] - Math.max(0, top)) : a.frame.h;
}

export function avatarOffsets(a: AvatarAnchors): AvatarOffsets {
  const baseY = BODY_FOOT_Y - (a.foot[1] - a.frame.h / 2);
  const extraH = Math.max(0, Math.round(figureHeight(a)) - CHIBI_TOP_ABOVE_GROUND);
  return { baseY, extraH, labelY: PLAYER_LABEL_Y - extraH };
}

/**
 * Cỡ HIỆU DỤNG của hình người (px thế giới) để xét che khuất sau cây / vật cao: sprite ghép theo lớp của gói v2 nằm trong ô có LỀ trong suốt (`AVATAR_V2_PAD`), nên `displayWidth / displayHeight` lớn hơn
 * thân thật và cây mờ sớm hơn một chút (A, nit ở #3119). Trừ lề hai bên ngang và lề trên (lề dưới nằm dưới chân, không ảnh hưởng chiều cao phủ phía trên) theo tỉ lệ phóng hiện tại.
 * Sprite không dùng ô có lề (bản dựng sẵn, gói bản 1) thì giữ nguyên.
 * @returns `w` = bề ngang thật; `halfH` = nửa chiều cao thật phủ phía TRÊN gốc sprite (gốc ở giữa ô, lề trên = lề dưới = `pad.y` x tỉ lệ phóng).
 */
export function occlusionSize(
  displayW: number,
  displayH: number,
  scaleX: number,
  scaleY: number,
  pad: { x: number; y: number },
): { w: number; halfH: number } {
  const sx = Number.isFinite(scaleX) ? Math.abs(scaleX) : 1;
  const sy = Number.isFinite(scaleY) ? Math.abs(scaleY) : 1;
  const w = Math.max(0, displayW - 2 * pad.x * sx);
  // sprite gốc giữa ô: nửa cao phủ phía TRÊN gốc = displayH / 2 - lề trên (lề trên = lề dưới = pad.y * sy: đối xứng)
  const halfH = Math.max(0, displayH / 2 - pad.y * sy);
  return { w, halfH };
}
