// Đọc hộp các phần HUD đang hiện trên màn hình (mục 149), để `hudInsets` (`gfx/scale.ts`) tính lề camera. Chỉ đọc DOM.
import type { HudBox } from "./gfx/scale";

/** Bảng, nút, bản đồ nhỏ, D-pad. Hộp thoại không tính (che tạm, không phải lý do để camera đổi chỗ). */
const HUD_SELECTOR = "#ui .panel, #ui button, #minimap-wrap, #dpad";
/** Hộp được làm tròn RA NGOÀI theo lưới này: chữ HP / Linh thạch đổi bề rộng hay nút co khi bấm vài px không làm tính lại lề, camera không nhúc nhích. */
const GRID = 8;
const DIALOG_SELECTOR = '[role="dialog"], dialog, .modal';

export function readHudBoxes(doc: Document, cssW: number, cssH: number): HudBox[] {
  const out: HudBox[] = [];
  for (const el of doc.querySelectorAll<HTMLElement>(HUD_SELECTOR)) {
    if (el.closest(DIALOG_SELECTOR)) continue;
    // `checkVisibility` xét cả tổ tiên ẩn bằng opacity / visibility; trình duyệt cũ thiếu thì chỉ còn kiểm hộp rỗng
    if (el.checkVisibility?.({ opacityProperty: true, visibilityProperty: true }) === false)
      continue;
    const r = el.getBoundingClientRect();
    if (r.width <= 0 || r.height <= 0) continue;
    if (r.right <= 0 || r.bottom <= 0 || r.left >= cssW || r.top >= cssH) continue;
    out.push({
      left: Math.floor(r.left / GRID) * GRID,
      top: Math.floor(r.top / GRID) * GRID,
      right: Math.ceil(r.right / GRID) * GRID,
      bottom: Math.ceil(r.bottom / GRID) * GRID,
    });
  }
  return out;
}
