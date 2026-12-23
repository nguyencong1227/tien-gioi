// Tờ lớp dạng CHỈ SỐ MÀU (#2580, mục 81): giữ trong RAM mỗi điểm ảnh một byte thay vì bốn.
//
// Vì sao: tờ thân / hài / y phục / áo choàng là lưới 2080 x 156 điểm nhưng chỉ 3-20 % điểm đặc, alpha chỉ 0 hoặc 255 và mỗi tờ dùng <= 16 màu quy ước (dải màu để nhuộm). Dạng RGBA
// tốn 1,24 MiB một tờ, đủ 64 tệp của gói là 35,65 MB > trần kho 24 MB nên kho bỏ tờ liên tục khi đông người mặc đồ khác nhau (C đo ở #2004: 124-353 lần bỏ, MID 6x còn 55 FPS).
// Dạng chỉ số: một tờ lớn ~0,31 MiB, cả gói ~9 MB, không còn tờ nào bị bỏ khi chưa vượt trần.
//
// Quy tắc đổi (thuần, không DOM): MỌI điểm có alpha 0 (trong suốt, màu bỏ qua: bộ ghép cũng bỏ qua) hoặc 255 (đặc), và <= 255 màu RGB khác nhau ở các điểm đặc. Ảnh có điểm bán trong
// suốt hoặc quá nhiều màu KHÔNG đổi được (`toIndexed` trả `null`): kho giữ nguyên RGBA như cũ, bộ ghép vẫn đúng (cùng công thức hoà màu). Kết quả ghép từ dạng chỉ số GIỐNG TỪNG BYTE
// kết quả từ RGBA (test `indexed.test.ts` / `compose.test.ts`).
import type { RawImage } from "./compose";

/** Ảnh chỉ số: `idx[y * w + x]` = 0 (trong suốt) hoặc số thứ tự màu (1..n) trong `pal`; `pal[i]` = màu đặc `0xRRGGBB` (`pal[0]` không dùng). */
export interface IndexedImage {
  readonly w: number;
  readonly h: number;
  readonly idx: Uint8Array;
  readonly pal: Uint32Array;
}

/** Ảnh của một tờ lớp: RGBA thô (không đổi được) hoặc chỉ số màu. */
export type LayerImage = RawImage | IndexedImage;

/** Số màu đặc tối đa của dạng chỉ số (chỉ số 0 dành cho "trong suốt"; vừa một byte). */
export const MAX_INDEXED_COLORS = 255;

export function isIndexed(img: LayerImage): img is IndexedImage {
  return (img as IndexedImage).idx !== undefined;
}

/** Số byte RAM thực giữ của một tờ (kho dùng để tính trần): chỉ số + bảng màu, hoặc `w * h * 4` cho RGBA. */
export function imageBytes(img: LayerImage): number {
  return isIndexed(img) ? img.idx.byteLength + img.pal.byteLength : img.w * img.h * 4;
}

/**
 * Đổi RGBA sang chỉ số màu; `null` nếu ảnh có alpha ngoài {0, 255} hoặc hơn `MAX_INDEXED_COLORS` màu đặc, hoặc mảng quá ngắn so với `w * h * 4`. Không sửa `img`.
 * Màu đánh số theo thứ tự xuất hiện đầu tiên (quét từ trái sang phải, trên xuống dưới) nên kết quả xác định.
 */
export function toIndexed(img: RawImage): IndexedImage | null {
  const { w, h, data } = img;
  const n = w * h;
  if (!Number.isInteger(w) || !Number.isInteger(h) || w < 0 || h < 0) return null;
  if (data.length < n * 4) return null;
  const idx = new Uint8Array(n);
  const colors: number[] = [0];
  const seen = new Map<number, number>();
  let lastRgb = -1;
  let lastIdx = 0;
  for (let i = 0, s = 0; i < n; i++, s += 4) {
    const a = data[s + 3]!;
    if (a === 0) continue;
    if (a !== 255) return null;
    const rgb = (data[s]! << 16) | (data[s + 1]! << 8) | data[s + 2]!;
    if (rgb !== lastRgb) {
      let k = seen.get(rgb);
      if (k === undefined) {
        if (colors.length > MAX_INDEXED_COLORS) return null;
        k = colors.length;
        colors.push(rgb);
        seen.set(rgb, k);
      }
      lastRgb = rgb;
      lastIdx = k;
    }
    idx[i] = lastIdx;
  }
  return { w, h, idx, pal: Uint32Array.from(colors) };
}
