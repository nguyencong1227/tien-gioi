// Tờ lớp dạng CHỈ SỐ MÀU (#2580, mục 81): giữ trong RAM mỗi điểm ảnh một byte thay vì bốn.
//
// Vì sao: tờ thân / hài / y phục / áo choàng là lưới 2080 x 156 điểm nhưng chỉ 3-20 % điểm đặc, alpha chỉ 0 hoặc 255 và mỗi tờ dùng <= 16 màu quy ước (dải màu để nhuộm). Dạng RGBA
// tốn 1,24 MiB một tờ, đủ 64 tệp của gói là 35,65 MB > trần kho 24 MB nên kho bỏ tờ liên tục khi đông người mặc đồ khác nhau (C đo ở #2004: 124-353 lần bỏ, MID 6x còn 55 FPS).
// Dạng chỉ số: một tờ lớn ~0,31 MiB, cả gói ~9 MB, không còn tờ nào bị bỏ khi chưa vượt trần.
//
// Quy tắc đổi (thuần, không DOM): MỌI điểm có alpha 0 (trong suốt, màu bỏ qua: bộ ghép cũng bỏ qua) hoặc 255 (đặc), và <= 255 màu RGB khác nhau ở các điểm đặc. Ảnh có điểm bán trong
// suốt hoặc quá nhiều màu KHÔNG đổi được (`toIndexed` trả `null`): kho giữ nguyên RGBA như cũ, bộ ghép vẫn đúng (cùng công thức hoà màu). Kết quả ghép từ dạng chỉ số GIỐNG TỪNG BYTE
// kết quả từ RGBA (test `indexed.test.ts` / `compose.test.ts`).
import type { LayerName } from "./anchors";
import type { RawImage } from "./compose";

/** Ảnh chỉ số: `idx[y * w + x]` = 0 (trong suốt) hoặc số thứ tự màu (1..n) trong `pal`; `pal[i]` = màu đặc `0xRRGGBB` (`pal[0]` không dùng). */
export interface IndexedImage {
  readonly w: number;
  readonly h: number;
  readonly idx: Uint8Array;
  readonly pal: Uint32Array;
}

/**
 * Ảnh chỉ số CẮT LỀ THEO Ô (#3007): tờ lưới khung (thân, hài, y phục, áo choàng, phụ kiện: 52 cột x 3 hàng ô 40 x 52) chỉ có 10-40 % điểm đặc, mà mỗi ô chỉ có hình nhân vật ở GIỮA, lề
 * trống chiếm phần lớn. Mỗi ô giữ HỘP BAO của phần đặc (chỉ số màu từng điểm trong hộp, nối nhau ở `px`); ô trống không tốn điểm nào. Cả gói 141 tờ giải mã từ 25,1 MiB còn ~6,4 MiB.
 * `w` x `h` vẫn là cỡ TỜ ĐẦY ĐỦ (bộ ghép đọc theo toạ độ tờ như cũ), chỉ cách giữ khác. Bảng thư mục mỗi ô 12 byte (4 số Uint16 + một Uint32), 156 ô = ~1,8 KiB / tờ.
 */
export interface CroppedImage {
  readonly w: number;
  readonly h: number;
  /** Cỡ ô (px). Ô cuối hàng / cột có thể bị cụt nếu `w` / `h` không chia hết. */
  readonly cw: number;
  readonly ch: number;
  /** Số ô mỗi hàng: `ceil(w / cw)`. */
  readonly cols: number;
  /** Mỗi ô 4 số: lề trái, lề trên của hộp (tính từ góc ô), rộng, cao (`rộng = 0` = ô trống). */
  readonly box: Uint16Array;
  /** Vị trí đầu của hộp từng ô trong `px`. */
  readonly off: Uint32Array;
  /** Chỉ số màu (như `IndexedImage.idx`) của các hộp, mỗi hộp theo dòng, hộp nối nhau theo thứ tự ô. */
  readonly px: Uint8Array;
  readonly pal: Uint32Array;
}

/** Ảnh của một tờ lớp: RGBA thô (không đổi được), chỉ số màu, hoặc chỉ số màu cắt lề theo ô (tờ lưới khung). */
export type LayerImage = RawImage | IndexedImage | CroppedImage;

/** Số màu đặc tối đa của dạng chỉ số (chỉ số 0 dành cho "trong suốt"; vừa một byte). */
export const MAX_INDEXED_COLORS = 255;

export function isIndexed(img: LayerImage): img is IndexedImage {
  return (img as IndexedImage).idx !== undefined;
}

export function isCropped(img: LayerImage): img is CroppedImage {
  return (img as CroppedImage).px !== undefined;
}

/** Số byte RAM thực giữ của một tờ (kho dùng để tính trần): chỉ số + bảng màu (+ thư mục ô nếu cắt lề), hoặc `w * h * 4` cho RGBA. */
export function imageBytes(img: LayerImage): number {
  if (isCropped(img))
    return img.px.byteLength + img.pal.byteLength + img.box.byteLength + img.off.byteLength;
  return isIndexed(img) ? img.idx.byteLength + img.pal.byteLength : img.w * img.h * 4;
}

/** Điểm (x, y) của tờ có đặc không (alpha > 0). Ngoài tờ: `false`. Cho những chỗ chỉ cần ĐỌC LẺ vài điểm (vd `hatCovers`), không dùng cho vòng chép. */
export function solidAt(img: LayerImage, x: number, y: number): boolean {
  if (x < 0 || y < 0 || x >= img.w || y >= img.h) return false;
  if (isCropped(img)) {
    const c = Math.floor(y / img.ch) * img.cols + Math.floor(x / img.cw);
    const b = c * 4;
    const bx = x - (c % img.cols) * img.cw - img.box[b]!;
    const by = y - Math.floor(c / img.cols) * img.ch - img.box[b + 1]!;
    const bw = img.box[b + 2]!;
    if (bx < 0 || by < 0 || bx >= bw || by >= img.box[b + 3]!) return false;
    return img.px[img.off[c]! + by * bw + bx]! !== 0;
  }
  const i = y * img.w + x;
  return isIndexed(img) ? img.idx[i]! !== 0 : img.data[i * 4 + 3]! !== 0;
}

/** Lớp nào có tờ LƯỚI KHUNG (cột = hoạt ảnh x khung, hàng = hướng, mỗi ô một khung nhân vật): chỉ các lớp này cắt lề theo ô; tóc / mũ / mặt / kiếm là tờ nhỏ (vài trăm điểm) nên giữ nguyên. */
export const FRAME_GRID_LAYERS: ReadonlySet<LayerName> = new Set<LayerName>([
  "body",
  "boots",
  "outfit",
  "cloak",
  "accessory",
]);

/** Cỡ khung từ tên thư mục cỡ của gói (`"40x52"` -> `{ w: 40, h: 52 }`); `null` nếu không đúng dạng `<rộng>x<cao>` hoặc cỡ vô lý. */
export function cellOfSize(size: string): { w: number; h: number } | null {
  const m = /^(\d{1,4})x(\d{1,4})$/.exec(size);
  if (!m) return null;
  const w = Number(m[1]);
  const h = Number(m[2]);
  return w >= 1 && h >= 1 ? { w, h } : null;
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

/**
 * Cắt lề theo ô: giữ cho mỗi ô `cw` x `ch` của tờ chỉ số chỉ hộp bao của phần đặc. Cùng nội dung điểm ảnh (`uncrop` trả đúng `idx` gốc); `null` nếu cỡ ô không hợp lệ (nguyên, 1..65535)
 * hoặc `img` không đúng cỡ (`idx.length < w * h`): người gọi giữ dạng chỉ số nguyên tờ.
 */
export function toCropped(img: IndexedImage, cw: number, ch: number): CroppedImage | null {
  const { w, h, idx, pal } = img;
  const okCell = (n: number) => Number.isInteger(n) && n >= 1 && n <= 65535;
  if (!okCell(cw) || !okCell(ch) || idx.length < w * h) return null;
  const cols = Math.ceil(w / cw);
  const rows = Math.ceil(h / ch);
  const box = new Uint16Array(cols * rows * 4);
  const off = new Uint32Array(cols * rows);
  // hai lượt: đo hộp từng ô (tính tổng chỗ), rồi chép
  let total = 0;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const x0 = c * cw;
      const y0 = r * ch;
      const x1 = Math.min(w, x0 + cw);
      const y1 = Math.min(h, y0 + ch);
      let minX = x1;
      let maxX = -1;
      let minY = y1;
      let maxY = -1;
      for (let y = y0; y < y1; y++) {
        for (let x = x0; x < x1; x++) {
          if (idx[y * w + x] === 0) continue;
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          maxY = y;
        }
      }
      const cell = r * cols + c;
      off[cell] = total;
      if (maxX < 0) continue;
      box[cell * 4] = minX - x0;
      box[cell * 4 + 1] = minY - y0;
      box[cell * 4 + 2] = maxX - minX + 1;
      box[cell * 4 + 3] = maxY - minY + 1;
      total += (maxX - minX + 1) * (maxY - minY + 1);
    }
  }
  const px = new Uint8Array(total);
  for (let cell = 0; cell < cols * rows; cell++) {
    const bw = box[cell * 4 + 2]!;
    const bh = box[cell * 4 + 3]!;
    if (bw === 0) continue;
    const sx = (cell % cols) * cw + box[cell * 4]!;
    const sy = Math.floor(cell / cols) * ch + box[cell * 4 + 1]!;
    let o = off[cell]!;
    for (let y = 0; y < bh; y++, o += bw)
      px.set(idx.subarray((sy + y) * w + sx, (sy + y) * w + sx + bw), o);
  }
  return { w, h, cw, ch, cols, box, off, px, pal };
}

/** Ngược của `toCropped` (cho test và đối chiếu): dựng lại ảnh chỉ số nguyên tờ. */
export function uncrop(img: CroppedImage): IndexedImage {
  const idx = new Uint8Array(img.w * img.h);
  const rows = Math.ceil(img.h / img.ch);
  for (let cell = 0; cell < img.cols * rows; cell++) {
    const bw = img.box[cell * 4 + 2]!;
    const bh = img.box[cell * 4 + 3]!;
    if (bw === 0) continue;
    const sx = (cell % img.cols) * img.cw + img.box[cell * 4]!;
    const sy = Math.floor(cell / img.cols) * img.ch + img.box[cell * 4 + 1]!;
    for (let y = 0; y < bh; y++) {
      const from = img.off[cell]! + y * bw;
      idx.set(img.px.subarray(from, from + bw), (sy + y) * img.w + sx);
    }
  }
  return { w: img.w, h: img.h, idx, pal: img.pal };
}

/**
 * Dạng kho giữ cho một tờ vừa giải mã: chỉ số màu nếu đổi được; tờ lưới khung (`cell` != null) thì cắt lề theo ô; không đổi được thì giữ RGBA. Một chỗ duy nhất quyết định để kho và
 * `check:budget` (`decodedSheetBytes`) không lệch nhau.
 */
export function toStored(img: RawImage, cell: { w: number; h: number } | null): LayerImage {
  const ix = toIndexed(img);
  if (!ix) return img;
  return (cell && toCropped(ix, cell.w, cell.h)) || ix;
}
