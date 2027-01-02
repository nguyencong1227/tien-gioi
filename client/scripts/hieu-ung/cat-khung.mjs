/**
 * Bảng CẮT KHOẢNG TRỐNG của tờ hình chiêu (#3112): mỗi khung chỉ giữ hộp bao phần có hình (thêm 1 px trong suốt quanh, không ra ngoài khung), xếp lại sát nhau. Tệp ảnh KHÔNG đổi:
 * bảng ghi vào `manifest.json`, lúc nạp `hu-io.ts` chép từng hộp sang texture nhỏ rồi khai `setTrim`, nên hình vẽ ra đúng từng điểm như tờ nguyên mà tốn ít VRAM hơn.
 */
import { decodePNG } from "../avatar/surface.mjs";

/** Khe trong suốt giữa hai hộp trong texture (không để hộp này lem sang hộp kia). */
const KHE = 1;
const RONG_MAX = 2048;

/** Hộp bao (kèm viền 1 px) của khung `k`; khung trống thì một điểm ở góc. */
function hop(data, rongAnh, w, h, k) {
  let x0 = w;
  let y0 = h;
  let x1 = -1;
  let y1 = -1;
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      if (data[(y * rongAnh + k * w + x) * 4 + 3] === 0) continue;
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      y1 = y;
    }
  if (x1 < 0) return { dx: 0, dy: 0, w: 1, h: 1 };
  const dx = Math.max(0, x0 - 1);
  const dy = Math.max(0, y0 - 1);
  return { dx, dy, w: Math.min(w, x1 + 2) - dx, h: Math.min(h, y1 + 2) - dy };
}

/** Xếp theo hàng (cao trước) trong bề rộng `W`. */
function xep(hops, W) {
  const thuTu = hops.map((_, i) => i).sort((a, b) => hops[b].h - hops[a].h || a - b);
  const o = [];
  let x = 0;
  let y = 0;
  let cao = 0;
  let rong = 0;
  for (const i of thuTu) {
    const r = hops[i];
    if (x > 0 && x + r.w > W) {
      y += cao + KHE;
      x = 0;
      cao = 0;
    }
    o[i] = [x, y, r.w, r.h, r.dx, r.dy];
    rong = Math.max(rong, x + r.w);
    cao = Math.max(cao, r.h);
    x += r.w + KHE;
  }
  return { w: rong, h: y + cao, o };
}

/** Điểm ảnh đậm từ mức này mới tính là hình (quầng nhạt thì không), và số điểm ảnh lẻ xa nhất được bỏ qua: cùng ngưỡng với `do-tam-chieu.ts`. */
const DAM = 128;
const BO_LE = 24;
/**
 * Hình vươn xa neo nhất bao nhiêu px, gộp mọi khung (mục 128): tờ cao thì GÓC khung xa neo hơn mép phải, xét theo bề rộng là vẽ quá tầm.
 * @param {Buffer} png
 * @param {readonly [number, number]} neo
 * @param {boolean} ngang chỉ xét theo phương ngang (vùng đặt đất: phần nhô lên là chiều cao, không phải tầm)
 */
export function tamHinh(png, w, h, frames, neo, ngang = false) {
  const { w: rongAnh, data } = decodePNG(png);
  const xa = [];
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++)
      for (let k = 0; k < frames; k++)
        if (data[(y * rongAnh + k * w + x) * 4 + 3] >= DAM) {
          xa.push(Math.hypot(x + 0.5 - neo[0], ngang ? 0 : y + 0.5 - neo[1]));
          break;
        }
  xa.sort((a, b) => b - a);
  return Math.ceil(xa[Math.min(BO_LE, xa.length - 1)] ?? 0);
}

/**
 * Độ đậm từng khung: tổng độ đục của mọi điểm ảnh.
 * @param {Buffer} png
 * @returns {number[]}
 */
export function damKhung(png, w, h, frames) {
  const { w: rongAnh, data } = decodePNG(png);
  const dam = new Array(frames).fill(0);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w * frames; x++) dam[Math.floor(x / w)] += data[(y * rongAnh + x) * 4 + 3];
  return dam;
}

/**
 * Nửa bề ngang của hình tính từ trục đánh (hàng ngang qua neo), gộp các khung [tu, den]; cùng ngưỡng với `tamHinh`.
 * @param {Buffer} png
 */
export function nuaNgang(png, w, h, neoY, tu, den) {
  const { w: rongAnh, data } = decodePNG(png);
  const xa = [];
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++)
      for (let k = tu; k <= den; k++)
        if (data[(y * rongAnh + k * w + x) * 4 + 3] >= DAM) {
          xa.push(Math.abs(y + 0.5 - neoY));
          break;
        }
  xa.sort((a, b) => b - a);
  return xa[Math.min(BO_LE, xa.length - 1)] ?? 0;
}

/**
 * @param {Buffer} png tờ dải ngang `frames` khung `w` x `h`
 * @returns {{ w: number, h: number, o: number[][] } | undefined} cỡ texture và mỗi khung `[x, y, rộng, cao, dx, dy]` (`x`, `y`: chỗ trong texture; `dx`, `dy`: chỗ trong khung);
 *   `undefined` nếu cắt không lợi
 */
export function catKhung(png, w, h, frames) {
  const { w: rongAnh, data } = decodePNG(png);
  const hops = Array.from({ length: frames }, (_, k) => hop(data, rongAnh, w, h, k));
  let nhat;
  for (let W = Math.max(...hops.map((r) => r.w)); W <= RONG_MAX; W++) {
    const b = xep(hops, W);
    if (b.h <= RONG_MAX && (!nhat || b.w * b.h < nhat.w * nhat.h)) nhat = b;
  }
  return nhat && nhat.w * nhat.h < w * frames * h ? nhat : undefined;
}
