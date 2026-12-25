// Ghép MỘT HÀNG hoạt ảnh (một trạng thái x một hướng = `n` khung liền nhau) vào vùng đích (mục 81, L2 / #1999): đơn vị mà bộ nhớ đệm hàng (`RowAtlas`)
// và lớp Phaser dùng. Thuần (không Phaser / DOM). Khung thứ `i` nằm ở `ox + i * rộng khung`; dùng bảng tra màu đã nhớ theo định danh bảng nhuộm của `compose.ts`
// nên ghép cả hàng chỉ dựng bảng tra một lần cho mỗi bảng nhuộm (không phải mỗi lớp mỗi khung).
import type { AvatarDir } from "@tien-gioi/shared";
import type { AvatarAnchors } from "./anchors";
import { bakedRowOf8, type Dir8 } from "./dir8";
import {
  composeFrameInto,
  NO_PAD,
  type CellPad,
  type LayerImages,
  type LayerPalettes,
  type RawImage,
} from "./compose";

/** Số khung của hàng `(dir, anim)` theo bảng neo; 0 nếu hoạt ảnh / hướng không có (người gọi giữ bản dựng sẵn). `left` đếm theo `right`. */
export function rowFrameCount(anchors: AvatarAnchors, dir: AvatarDir | Dir8, anim: string): number {
  return anchors.frames.get(bakedRowOf8(dir).row)?.get(anim)?.length ?? 0;
}

/**
 * Ghép cả hàng vào `dst` tại `(ox, oy)` (góc trên-trái ô đầu), mỗi ô `anchors.frame.w + 2 * pad.x` rộng (`pad`: lề quanh khung, xem `CellPad`); vùng đích nên được xoá trước. Trả số khung đã ghép
 * (0 = hàng không có trong bảng neo: KHÔNG ghi gì). Đích nhỏ hơn hàng thì phần ngoài bị cắt êm (như `composeFrameInto`).
 */
export function composeRowInto(
  dst: RawImage,
  ox: number,
  oy: number,
  anchors: AvatarAnchors,
  images: LayerImages,
  palettes: LayerPalettes,
  dir: AvatarDir | Dir8,
  anim: string,
  pad: CellPad = NO_PAD,
): number {
  const n = rowFrameCount(anchors, dir, anim);
  const cw = anchors.frame.w + 2 * pad.x;
  for (let f = 0; f < n; f++)
    composeFrameInto(dst, ox + f * cw, oy, anchors, images, palettes, dir, anim, f, pad);
  return n;
}
