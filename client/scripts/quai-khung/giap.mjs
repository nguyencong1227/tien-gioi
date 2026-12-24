// Đồ trận cho loài hình người (Q-37, 38, 40.., #2654): giáp lá, giáp vai, mũ trụ, mắt lửa, giáo, kiếm, khiên. Vẽ theo khớp của `xuong-nguoi.mjs`.
// Góc vũ khí tính theo màn hình: 0 = chĩa ra trước, dương = chúc xuống; loài khai `vk` trong từng tư thế, vắng thì lấy góc nghỉ của loài.
import { tong } from "../so-sanh-opus-56/net.mjs";
import { lop } from "./bon-chan.mjs";

/** Màu thân giáp lá: hàng vảy cao `cao` px, mép dưới mỗi hàng tối, so le từng hàng. Dùng cho `mauThan`. */
export const giapLa =
  (R, cao = 2.6) =>
  (u, w, s) => {
    const hang = Math.floor(u / cao);
    const h = u - hang * cao;
    const cot = (((w + (hang % 2) * 1.2) % 2.4) + 2.4) % 2.4;
    return tong(R, s * 0.9 + 0.04 - (h < 0.75 ? 0.24 : 0) - (cot < 0.6 ? 0.1 : 0));
  };
/** Giáp vai tròn hai lớp ở vai gần; nằm xuống thì lớp dưới vẫn trên mặt đất `dat`. */
export function giapVai(v, x, R, r, vien, dat) {
  const a = x.chan[0].goc[0];
  const b = Math.min(x.chan[0].goc[1], dat + 0.5 - r * 1.56);
  lop(
    v,
    (t) => {
      t.khoi([[a - 0.4, b + r * 0.7, r * 0.86]], (m, n, s) => tong(R, s * 0.8 - 0.08), {
        dinh: 0.4,
        day: 2.6,
      });
      t.khoi([[a - 0.4, b - 0.2, r]], (m, n, s, f) => (f < 0.9 && vien ? vien : tong(R, s)), {
        dinh: 0.4,
        day: 3,
      });
    },
    { dam: 0.5 },
  );
}
/** Hai đốm mắt lửa trong khe mũ, có đuôi lửa hắt ngược lên khi `chay` > 0. */
export function matLua(v, D, r, mau, { y = 0.04, chay = 1, x = [0.12, 0.64] } = {}) {
  for (const e of x) {
    const [a, b] = D(r * e, r * y).map(Math.floor);
    v.px(a, b, mau[2]);
    v.px(a + 1, b, mau[1]);
    if (chay > 0) v.px(a, b - 1, mau[1]);
    if (chay > 1) v.px(a - 1, b - 2, mau[0]);
  }
}
const trong = (v, a, b, dat) => a >= 2 && b >= 2 && a <= v.w - 3 && b <= dat + 0.5;
/** Cán + thân dài `sau` px phía sau tay, `truoc` px phía trước; `to(i, j)` trả màu tại i px dọc trục, j px ngang (null = bỏ). `day` nửa bề dày. */
export function veVuKhi(v, [cx, cy], goc, sau, truoc, day, dat, to) {
  const [c, s] = [Math.cos(goc), Math.sin(goc)];
  const da = new Set();
  for (let i = -sau; i <= truoc; i += 0.4)
    for (let j = -day; j <= day; j += 0.4) {
      const [a, b] = [Math.round(cx + c * i - s * j), Math.round(cy + s * i + c * j)];
      const o = b * v.w + a;
      if (da.has(o) || !trong(v, a, b, dat)) continue;
      const m = to(i, j);
      if (m == null) continue;
      da.add(o);
      v.px(a, b, m);
    }
}
/** Giáo: cán gỗ, ngù, mũi lá. */
export function veGiao(v, tay, goc, sau, truoc, dat, { go, sat, ngu }) {
  veVuKhi(v, tay, goc, sau, truoc, 2, dat, (i, j) => {
    const q = truoc - i;
    if (q < 7)
      return Math.abs(j) <= Math.min(1.8, q * 0.42) ? sat[j < -0.3 ? 2 : j < 0.6 ? 1 : 0] : null;
    if (q < 9.4) return Math.abs(j) < 1.7 ? ngu[Math.abs(j) < 0.8 ? 1 : 0] : null;
    return Math.abs(j) < 0.6 ? go[Math.round(i) % 7 === 0 ? 0 : 1] : null;
  });
}
/** Kiếm / đại đao thẳng: chuôi sau tay, chắn tay, lưỡi có sống sáng. */
export function veKiem(v, tay, goc, dai, day, dat, { sat, chan, me = 0 }) {
  veVuKhi(v, tay, goc, day * 2.4 + 1, dai, day + 2, dat, (i, j) => {
    if (i < 1) return Math.abs(j) < 0.8 ? chan[0] : null;
    if (i < 2.6) return Math.abs(j) < day + 1.8 ? chan[1] : null;
    const q = dai - i;
    const m = Math.min(day, q * 0.5);
    if (Math.abs(j) > m) return null;
    // lưỡi mẻ: vài khấc ở mép dưới
    if (me && j > day * 0.4 && Math.round(i) % me === 0) return null;
    return sat[Math.abs(j) < 0.45 ? 3 : j < 0 ? 2 : j > day * 0.55 ? 0 : 1];
  });
}
/** Khiên bầu dục nhìn chéo, tâm (cx, cy), nửa rộng `a`, nửa cao `b`; `dau(u, w)` trả màu hoa văn hoặc null. */
export function veKhien(v, [cx, cy], a, b, R, vien, dat, dau) {
  lop(
    v,
    (t) => {
      for (let y = Math.floor(cy - b); y <= cy + b; y++)
        for (let x = Math.floor(cx - a); x <= cx + a; x++) {
          const [u, w] = [(x - cx) / a, (y - cy) / b];
          const d = u * u + Math.abs(w) ** 2.6;
          if (d > 1 || !trong(v, x, y, dat)) continue;
          t.px(x, y, d > 0.68 ? vien : (dau?.(u, w) ?? tong(R, 0.66 - u * 0.22 - w * 0.3)));
        }
    },
    { dam: 0.6 },
  );
}
/** Bảng số đo cho khung `k`: ngã ngửa thì dời cả người ra trước theo `doi[k]` px, để chóp mũ không bị cắt ở mép khung. */
export function soDoNga(sd, id, k, doi) {
  const d = id === "chet" ? doi[k] : 0;
  // giáp dày hơn thân trần: lúc nằm nâng cả người 1 px cho che gáy, khuỷu tay không lún xuống đất
  const dat = sd.dat - (id === "chet" && k > 2 ? 1 : 0);
  return { ...sd, dat, hong: [sd.hong[0] + d, sd.hong[1]], chanX: sd.chanX.map((a) => a + d) };
}
