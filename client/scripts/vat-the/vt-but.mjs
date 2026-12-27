// BÚT CHUNG của vật thể tương tác (#2941): xoáy cổng, khúc trụ, viền, bóng đất, đốm bay. Mọi chuyển động khép vòng sau `N` khung.
import { bam, Man, nhieu } from "../hieu-ung/but.mjs";

const { PI, sin, cos, max, min, floor, hypot, atan2 } = Math;
const TAU = PI * 2;
/** Số khung của một vòng lặp. */
export const N = 8;

/** Chọn màu trong bảng xếp từ SÁNG tới TỐI theo độ sáng `s` 0..1. */
export const bac = (C, s) => C[max(0, min(C.length - 1, floor((1 - s) * C.length)))];

/** Dán `n` lên `m` kèm viền ngoài một điểm màu `c`: tách vật khỏi mọi nền. */
export function vien(m, n, c) {
  const dac = (x, y) =>
    x >= 0 && y >= 0 && x < n.w && y < n.h && n.data[(y * n.w + x) * 4 + 3] > 127;
  for (let y = 0; y < n.h; y++)
    for (let x = 0; x < n.w; x++) {
      const i = (y * n.w + x) * 4;
      if (dac(x, y))
        m.phu(x, y, (n.data[i] << 16) | (n.data[i + 1] << 8) | n.data[i + 2], n.data[i + 3]);
      else if (dac(x - 1, y) || dac(x + 1, y) || dac(x, y - 1) || dac(x, y + 1))
        m.phu(x, y, c, 255);
    }
}

/** Bóng đất hình bầu dục. */
export const bong = (m, x, y, rx, ry, a = 80) =>
  m.to((u, v) => (hypot((u - x) / rx, (v - y) / ry) <= 1 ? [0x10101c, a] : null));

/**
 * Xoáy của cổng trong bầu dục: `C` = [lõi, sáng, giữa, tối, đáy]. `canh` cánh quay đúng một bước cánh sau N khung nên khép kín (âm = quay ngược), `xoan` = độ xoắn;
 * đục hẳn ở giữa, một vành sáng ở mép.
 */
export function xoay(m, x, y, rx, ry, k, C, canh = 3, xoan = 7.5) {
  m.to((u, v) => {
    const [i, j] = [(u - x) / rx, (v - y) / ry];
    const d = hypot(i, j);
    if (d > 1) return null;
    if (d > 0.93) return [C[1], 255];
    const s = sin(canh * atan2(j, i) + xoan * d ** 0.6 + (k / N) * TAU);
    if (d < 0.17 + 0.03 * sin((k / N) * TAU)) return [C[0], 255];
    const q = s * 0.5 + 0.5 - d * 0.34 + (d < 0.36 ? 0.24 : 0);
    return [q > 0.62 ? C[1] : q > 0.36 ? C[2] : q > 0.1 ? C[3] : C[4], 250];
  });
}

/** Khúc trụ theo đường `ds`: `rong(t)` nửa bề ngang, `mau(t, e, x, y)` với `e` -1 (mép trái / trên) .. 1. */
export function khuc(m, ds, rong, mau) {
  const L = ds.length - 1;
  m.to((x, y) => {
    let [b, n] = [1e9, 0];
    for (let i = 0; i <= L; i++) {
      const d = hypot(x - ds[i][0], y - ds[i][1]) / max(0.4, rong(i / L));
      if (d < b) [b, n] = [d, i];
    }
    if (b > 1) return null;
    const [p, q] = [ds[max(0, n - 1)], ds[min(L, n + 1)]];
    const g = atan2(q[1] - p[1], q[0] - p[0]);
    let e = (-(x - ds[n][0]) * sin(g) + (y - ds[n][1]) * cos(g)) / max(0.4, rong(n / L));
    if (sin(g) < 0 ? -sin(g) > 0.5 : cos(g) < 0) e = -e;
    return [mau(n / L, sin(g) < -0.5 ? -e : e, x, y), 255];
  });
}

/** Đốm bay lên quanh cổng, mỗi đốm sống đúng N khung nên khép vòng. */
export function dom(m, k, n, x, y, rong, cao, c, loi, hat = 0) {
  for (let i = 0; i < n; i++) {
    const t = (bam(i, hat) + k / N) % 1;
    const u = x + (bam(i, hat, 1) - 0.5) * 2 * rong + sin(t * TAU + i) * 2;
    m.sao(u, y - t * cao, t < 0.5 && i % 2 ? 1 : 0, c, loi, 255 * min(1, (1 - t) * 2.2));
  }
}

/** Mặt đá thô: độ sáng nền `s` cộng hạt nhiễu, trả màu trong bảng. */
export const da = (C, s, x, y, hat, manh = 0.34) =>
  bac(C, max(0.01, min(0.99, s + (nhieu(x / 3.2, y / 2.6, hat) - 0.5) * manh)));

/** Ngọn lửa ma cao `h`, chân tại (x, y), đung đưa theo khung. */
export function lua(m, x, y, h, k, C, lech = 0) {
  const g = (k / N) * TAU + lech;
  m.to((u, v) => {
    const t = (y - v) / (h + sin(g) * 1.4);
    if (t < 0 || t > 1) return null;
    const tam = x + sin(g + t * 3.4) * t * 2.6;
    const r = h * 0.34 * sin(PI * min(1, t * 0.82 + 0.2)) * (1 - t * 0.35);
    const d = Math.abs(u - tam) / max(0.3, r);
    return d > 1 ? null : [d + t * 0.55 < 0.5 ? C[0] : d + t * 0.4 < 0.92 ? C[1] : C[2], 245];
  });
}

export const moi = (w, h) => new Man(w, h);
export { TAU };
export const quay = (x, y, g, r) => [x + cos(g) * r, y + sin(g) * r];
