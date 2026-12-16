// Ghép MỘT HÀNG hoạt ảnh (một trạng thái x một hướng = `n` khung liền nhau) vào vùng đích (mục 81, L2 / #1999): đơn vị mà bộ nhớ đệm hàng (`RowAtlas`)
// và lớp Phaser dùng. Thuần (không Phaser / DOM). Khung thứ `i` nằm ở `ox + i * rộng khung`; dùng bảng tra màu đã nhớ theo định danh bảng nhuộm của `compose.ts`
// nên ghép cả hàng chỉ dựng bảng tra một lần cho mỗi bảng nhuộm (không phải mỗi lớp mỗi khung).
import type { AvatarDir } from "@tien-gioi/shared";
import type { AvatarAnchors, BakedDir } from "./anchors";
import { composeFrameInto, type LayerImages, type LayerPalettes, type RawImage } from "./compose";

/** Số khung của hàng `(dir, anim)` theo bảng neo; 0 nếu hoạt ảnh / hướng không có (người gọi giữ bản dựng sẵn). `left` đếm theo `right`. */
export function rowFrameCount(anchors: AvatarAnchors, dir: AvatarDir, anim: string): number {
  const baked: BakedDir = dir === "left" ? "right" : (dir as BakedDir);
  return anchors.frames.get(baked)?.get(anim)?.length ?? 0;
}

/**
 * Ghép cả hàng vào `dst` tại `(ox, oy)` (góc trên-trái khung đầu), mỗi khung `anchors.frame.w` rộng; vùng đích nên được xoá trước. Trả số khung đã ghép
 * (0 = hàng không có trong bảng neo: KHÔNG ghi gì). Đích nhỏ hơn hàng thì phần ngoài bị cắt êm (như `composeFrameInto`).
 */
export function composeRowInto(
  dst: RawImage,
  ox: number,
  oy: number,
  anchors: AvatarAnchors,
  images: LayerImages,
  palettes: LayerPalettes,
  dir: AvatarDir,
  anim: string,
): number {
  const n = rowFrameCount(anchors, dir, anim);
  const fw = anchors.frame.w;
  for (let f = 0; f < n; f++)
    composeFrameInto(dst, ox + f * fw, oy, anchors, images, palettes, dir, anim, f);
  return n;
}
