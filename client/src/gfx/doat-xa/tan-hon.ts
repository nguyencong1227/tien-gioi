/**
 * Tàn hồn mang hình người chơi (DX-2, #3411): đổi màu và làm tan phần dưới của khung nhân vật ĐÃ GHÉP (`compose.ts`), nên giữ đúng tóc, áo, vũ khí người chơi đang mang.
 * Không có tệp hình. CHƯA nối vào game.
 */
import type { RawImage } from "../avatar/compose";
import { mixRgb, type Rgb } from "../avatar/dye";
import { noise2 } from "./diem";

export const TAN_HON_KEY = "tan_hon";
/** Số pha của phần chân tan thành khói; pha cuối nối liền pha đầu. */
export const TAN_HON_PHASES = 4;

/** Độ sáng của người -> sắc hồn: mực tím đen tới trắng lam. */
const RAMP: readonly Rgb[] = [0x1b1440, 0x3a2f78, 0x5d58ae, 0x8c96da, 0xc3d6f7, 0xf0f8ff];
/** Phần màu gốc giữ lại: đủ để người chơi nhận ra áo tóc của mình. */
const KEEP = 0.22;
const EYE_GLOW: Rgb = 0xff5a6e;
const ALPHA = 225;
/** Viền sáng mảnh ngoài người: tóc và nét mực tối không chìm vào nước thức hải. */
const RIM: Rgb = 0x9fc4ff;
const RIM_ALPHA = 130;
/** Từ phần này của chiều cao người trở xuống thì tan dần. */
const FADE_FROM = 0.58;

function soulColor(c: Rgb): Rgb {
  const luma = 0.299 * (c >> 16) + 0.587 * ((c >> 8) & 255) + 0.114 * (c & 255);
  const t = (luma / 255) * (RAMP.length - 1);
  const i = Math.min(RAMP.length - 2, Math.floor(t));
  return mixRgb(mixRgb(RAMP[i]!, RAMP[i + 1]!, t - i), c, KEEP);
}

export interface TanHonOptions {
  /** Pha khói 0..`TAN_HON_PHASES - 1` (số khác được quy về khoảng này). */
  phase?: number;
  /** Màu tròng mắt của người đang mặc (dải nhuộm mắt): các điểm đúng màu này đổi thành mắt đỏ rực. */
  eyes?: readonly Rgb[];
  /**
   * Cùng khung đó ghép KHÔNG vũ khí, cùng cỡ. Có nó thì trục và phần thuôn tính theo thân, còn điểm vũ khí (chỗ hai ảnh khác nhau) chỉ đổi màu: lưỡi kiếm chém thấp không bị cắt.
   * Thiếu thì coi cả ảnh là thân, chỉ hợp với người tay không.
   */
  body?: RawImage;
}

/** Ảnh hồn của một khung nhân vật, cùng cỡ; không sửa `src`. */
export function tanHonFrame(
  src: RawImage,
  { phase = 0, eyes = [], body = src }: TanHonOptions = {},
): RawImage {
  const { w, h } = src;
  if (body.w !== w || body.h !== h) throw new RangeError("tàn hồn: `body` phải cùng cỡ khung");
  const out = new Uint8ClampedArray(w * h * 4);
  let top = h;
  let bottom = -1;
  let left = w;
  let right = -1;
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++)
      if (body.data[(y * w + x) * 4 + 3]) {
        if (y < top) top = y;
        bottom = y;
        if (x < left) left = x;
        if (x > right) right = x;
      }
  if (bottom < 0) return { w, h, data: out };
  const glow = new Set(eyes);
  const cache = new Map<Rgb, Rgb>();
  /** Chép điểm `s` của `img` sang điểm `d`, đổi sang sắc hồn, độ đục `k` lần `ALPHA`. */
  const paint = (img: RawImage, s: number, d: number, k: number) => {
    const c = (img.data[s]! << 16) | (img.data[s + 1]! << 8) | img.data[s + 2]!;
    let to = cache.get(c);
    if (to === undefined) cache.set(c, (to = glow.has(c) ? EYE_GLOW : soulColor(c)));
    out[d] = to >> 16;
    out[d + 1] = (to >> 8) & 255;
    out[d + 2] = to & 255;
    out[d + 3] = (img.data[s + 3]! / 255) * ALPHA * k;
  };
  const fadeY = top + (bottom - top) * FADE_FROM;
  const at = ((phase % TAN_HON_PHASES) / TAN_HON_PHASES) * Math.PI * 2;
  const mid = (left + right) / 2;
  const halfW = (right - left + 1) / 2;
  for (let y = top; y <= bottom; y++) {
    const k = y <= fadeY ? 0 : (y - fadeY) / (bottom - fadeY + 1);
    // phần tan lượn ngang theo pha
    const sway = Math.round(Math.sin(y * 0.55 + at) * k * 2.4);
    for (let x = 0; x < w; x++) {
      const sx = x - sway;
      if (sx < 0 || sx >= w) continue;
      const s = (y * w + sx) * 4;
      if (!body.data[s + 3]) continue;
      // thuôn dần thành đuôi khói quanh trục người, mép gợn theo pha; không khoét lỗ ở giữa
      if (k > 0) {
        const lick = noise2(sx / 3 + Math.cos(at) * 0.8, y / 4 + Math.sin(at) * 0.8, 5);
        if (Math.abs(sx - mid) > halfW * (1 - k) ** 0.8 * (0.75 + lick * 0.6)) continue;
      }
      paint(body, s, (y * w + x) * 4, 1 - k * 0.6);
    }
  }
  // vũ khí đè lên sau cùng, giữ trọn nét và độ đục
  const weapon = new Set<number>();
  if (body !== src)
    for (let i = 0; i < w * h * 4; i += 4)
      if (src.data[i + 3] && [0, 1, 2, 3].some((j) => src.data[i + j] !== body.data[i + j])) {
        paint(src, i, i, 1);
        weapon.add(i);
      }
  // phần chân đang tan không có viền; vũ khí thì luôn có
  const solid = (x: number, y: number) => {
    if (x < 0 || y < 0 || x >= w || y >= h) return false;
    const i = (y * w + x) * 4;
    return weapon.has(i) || (y < fadeY && out[i + 3]! > RIM_ALPHA);
  };
  const rim: number[] = [];
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++)
      if (
        !out[(y * w + x) * 4 + 3] &&
        (solid(x - 1, y) || solid(x + 1, y) || solid(x, y - 1) || solid(x, y + 1))
      )
        rim.push((y * w + x) * 4);
  for (const d of rim) {
    out[d] = RIM >> 16;
    out[d + 1] = (RIM >> 8) & 255;
    out[d + 2] = RIM & 255;
    out[d + 3] = RIM_ALPHA;
  }
  return { w, h, data: out };
}
