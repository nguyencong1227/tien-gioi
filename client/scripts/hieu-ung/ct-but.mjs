// Bút dùng chung cho hiệu ứng CHIÊU TRÙM (#2894): thân rắn / giao bằng khí, đất đá, xén theo vùng trúng, dòng khai thẻ.
// Chỉ là CÔNG CỤ; hình và chuyển động của từng chiêu nằm ở `ct-<nhóm trùm>.mjs`.
import { doi, kep, mang, nhieu } from "./but.mjs";

const { PI, abs, atan2, floor, hypot } = Math;
export const DO = PI / 180;
export const DAT = [0xc8a070, 0x7a5232, 0x38220f];

/**
 * Thân rắn bằng khí dọc đường `ds`: `rong(t)` nửa bề rộng, vảy lợp chéo, sống lưng vàng, bụng sáng ở mép `n < 0`.
 * `troi` = quãng vảy trôi dọc thân (px), `mo(t)` hệ số alpha.
 */
export function thanRan(m, ds, rong, P, { troi = 0, mo = () => 1, vay = 7 } = {}) {
  const dai = [0];
  for (let i = 1; i < ds.length; i++)
    dai.push(dai[i - 1] + hypot(ds[i][0] - ds[i - 1][0], ds[i][1] - ds[i - 1][1]));
  const L = dai.at(-1) || 1;
  m.to((x, y) => {
    let [e, u, n] = [1e9, 0, 0];
    for (let i = 1; i < ds.length; i++) {
      const [ax, ay] = ds[i - 1];
      const [dx, dy] = [ds[i][0] - ax, ds[i][1] - ay];
      const l2 = dx * dx + dy * dy || 1;
      const t = kep(((x - ax) * dx + (y - ay) * dy) / l2);
      const d = hypot(x - ax - dx * t, y - ay - dy * t);
      if (d < e) {
        e = d;
        u = dai[i - 1] + t * (dai[i] - dai[i - 1]);
        n = Math.sign(dx * (y - ay) - dy * (x - ax)) * d;
      }
    }
    const t = u / L;
    const r = rong(t);
    const a = 255 * mo(t);
    if (e > r || a <= 0) return null;
    if (e > r - 1.2) return [P.vien, a];
    const q = n / r; // -1 mép bụng .. 1 mép tối
    if (r > 4 && q < -0.52) return [floor((u + troi) / 4) % 2 ? P.bung : P.kim, a];
    // vảy lợp: lưới chéo, mép vảy tối, đầu vảy sáng
    const c1 = (((u + troi + n * 0.9) / vay) % 1) + 1;
    const c2 = (((u + troi - n * 0.9) / vay) % 1) + 1;
    const [f1, f2] = [c1 % 1, c2 % 1];
    if (r > 3.5 && (f1 < 0.16 || f2 < 0.16)) return [P.toi, a];
    if (abs(q - 0.05) < 0.16 && f1 > 0.45) return [P.kim, a];
    return [q > 0.5 ? P.toi : f1 + f2 > 1.35 && q < 0.35 ? P.sang : P.than, a];
  });
}
/** Mảnh nhỏ hình thoi dài `r`, quay `g`: vảy bong, đá vụn. */
export const manh = (m, x, y, r, g, C, a = 255) =>
  mang(
    m,
    [
      [...doi(x, y, g, r), 1],
      doi(x, y, g + PI / 2, r * 0.55),
      [...doi(x, y, g + PI, r * 0.8), 1],
      doi(x, y, g - PI / 2, r * 0.55),
    ],
    (_u, v) => (v < y ? C[0] : C[1]),
    r > 2.6 ? C[2] : null,
    a,
  );
/** Cụm bụi tròn mềm, `a` thấp để không che. */
export const bui = (m, x, y, r, a, c = 0xd8bc90) =>
  m.to((u, v) => {
    const d = hypot(u - x, v - y) / r + nhieu(u * 0.3, v * 0.3, 5) * 0.5 - 0.25;
    return d < 1 ? [d < 0.5 ? 0xf0dcb8 : c, a * (d < 0.62 ? 1 : 0.6)] : null;
  });

/**
 * Khung của tờ khi trùm đánh LÊN (`"len"`) / XUỐNG (`"xuong"`), cho chiêu có vật ĐỨNG (#3337): nền vẽ theo hướng đòn còn vật vẫn đứng, thay vì xoay cả tờ hướng phải làm vật nằm ngang.
 * `w`, `h`, `neo` là của tờ hướng phải (`"phai"`: giữ nguyên). `vao` đổi điểm của tờ này về toạ độ tờ hướng phải, `ra` đổi ngược lại; `g` là góc của hướng đòn.
 */
export function khungHuong(huong, w, h, [nx, ny]) {
  if (huong === "len")
    return { w: h, h: w, neo: [ny, w - nx], g: -PI / 2, vao: (x, y) => [w - y, x], ra: (x, y) => [y, w - x] }; // prettier-ignore
  if (huong === "xuong")
    return { w: h, h: w, neo: [h - ny, nx], g: PI / 2, vao: (x, y) => [y, h - x], ra: (x, y) => [h - y, x] }; // prettier-ignore
  return { w, h, neo: [nx, ny], g: 0, vao: (x, y) => [x, y], ra: (x, y) => [x, y] };
}
/** Tờ phụ của thẻ `v` (`v.doc`) theo hướng: cùng dạng với thẻ để `dai()` của `gen-hu.mjs` vẽ thành dải khung. */
export const theHuong = (v, huong) => {
  const { w, h, neo } = khungHuong(huong, v.w, v.h, v.neo);
  return { ...v, w, h, neo, khung: (k) => v.ve(k, huong) };
};

/** Xén vài điểm lấn ra ngoài NÓN của chiêu (bán kính `R`, nửa góc `nua`, hướng `g0`); sát gốc thì tha vì nằm dưới thân trùm. */
export function xenNon(m, [nx, ny], R, nua, g0 = 0) {
  for (let y = 0; y < m.h; y++)
    for (let x = 0; x < m.w; x++) {
      const [dx, dy] = [x + 0.5 - nx, y + 0.5 - ny];
      const r = hypot(dx, dy);
      if (r > R || (r > 24 && abs(g0 ? goc(atan2(dy, dx) - g0) : atan2(dy, dx)) > nua))
        m.data[(y * m.w + x) * 4 + 3] = 0;
    }
  return m;
}
/** Đưa góc về (-PI, PI]. */
const goc = (g) => atan2(Math.sin(g), Math.cos(g));
/** Xén vài điểm lấn ra ngoài ĐƯỜNG LAO rộng `w`, đầu tròn quanh chỗ trùm. */
export function xenLan(m, [nx, ny], w) {
  for (let y = 0; y < m.h; y++)
    for (let x = 0; x < m.w; x++) {
      const [dx, dy] = [x + 0.5 - nx, y + 0.5 - ny];
      if (abs(dy) > w / 2 || (dx > 0 && hypot(dx, dy) > w / 2)) m.data[(y * m.w + x) * 4 + 3] = 0;
    }
  return m;
}

/** Xén vài điểm lấn ra ngoài vòng tròn bán kính `R`. */
export function xenTron(m, neo, R) {
  return xenNon(m, neo, R, PI + 1);
}

const NGAY = "2026-12-25";
/** `boss` + `chieu` trỏ vào `BOSSES`; tên thẻ là `<Trùm>: <chiêu> (<hình>)`. `bam` = hình đi theo trùm lúc lao, còn lại đứng yên trên đất. */
export const the = (boss, chieu, w, h, so_khung, neo, ve, ten, y, them = {}) => ({
  boss,
  chieu,
  w,
  h,
  so_khung,
  neo,
  ve,
  ten,
  ngay: NGAY,
  chu_thich: `${ten}: VẼ RIÊNG: ${y}`,
  ...them,
});
