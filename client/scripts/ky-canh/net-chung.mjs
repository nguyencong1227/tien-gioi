// Nét dùng chung của các kỳ cảnh (#2964).
import { Tranh } from "../canh-quan/net.mjs";

/** Viền sẫm quanh hình (chỗ trống kề điểm đặc). */
export function vien(t, c = 0x141a2c) {
  const cho = [];
  for (let y = 0; y < t.h; y++)
    for (let x = 0; x < t.w; x++)
      if (
        !t.dac(x, y) &&
        (t.dac(x - 1, y) || t.dac(x + 1, y) || t.dac(x, y - 1) || t.dac(x, y + 1))
      )
        cho.push([x, y]);
  for (const [x, y] of cho) t.px(x, y, c);
  return t;
}
/** Hình chữ nhật (kể cả hai mép). */
export function hop(t, x0, y0, x1, y1, to) {
  for (let y = y0; y <= y1; y++)
    for (let x = x0; x <= x1; x++) t.px(x, y, typeof to === "function" ? to(x, y) : to);
}

/** Mây: `cum` là các múi; đáy phẳng, tan mép dưới. */
export function may(w, h, cum, a, R = [0xb7c9dc, 0xd3e0ec, 0xe9f1f8, 0xffffff]) {
  const t = new Tranh(w, h);
  t.khoi(cum, (x, y, s) => R[Math.min(3, Math.floor(s * 4.4))], { dinh: 1.6, day: 7 });
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++)
      if (t.dac(x, y)) {
        const d = Math.min(1, (h - 1 - y) / (h * 0.35));
        t.px(x, y, t.mau(x, y), Math.round(255 * a * (0.35 + 0.65 * d)));
      }
  return t;
}
