// PHƯƠNG ÁN U của hai chiêu tia vẽ lại theo vùng trúng (QUYET_DINH_M3 mục 128): máy chủ xét một dải dài 200, rộng 20 px từ người đánh.
// Khung 208 x 36, neo (6, 18): hình nằm DỌC trục đánh, phủ hết tầm, nửa bề ngang không quá 16 px (10 + quầng 6) nên `dep` không phải bóp hình.
import { bac3, bam, em, gay, kep, khuc, Man, net } from "./but.mjs";

const { PI, sin, max, min, abs, floor, hypot } = Math;
export const TIA_KHUNG = { w: 208, h: 36, neo: [6, 18] };
const { w: W, h: H } = TIA_KHUNG;
const Y = 18;
/** Hết tầm (px trong khung). */
const XA = 205;

/** Tinh thể băng: gốc (x, y), mọc theo hướng (dx, dy) dài `L`, nửa rộng `r`; một mặt sáng, một mặt tối. */
function tinhThe(m, x, y, dx, dy, L, r, mo = 1) {
  const q = hypot(dx, dy);
  const [c, s] = [dx / q, dy / q];
  m.to((px, py) => {
    const u = (px - x) * c + (py - y) * s;
    const n = -(px - x) * s + (py - y) * c;
    if (u < -1 || u > L) return null;
    const rong = u < L * 0.22 ? r : (r * (L - u)) / (L * 0.78);
    if (abs(n) > rong + 0.35) return null;
    if (abs(n) > rong - 0.55) return [0x2f7fc4, 245 * mo];
    return [abs(n) < 0.6 ? 0xffffff : n * c < 0 ? 0xd6f6ff : 0x7fcdf2, 250 * mo];
  });
}
/** Vòng băng nhìn nghiêng quanh trục: nửa trước đậm, nửa sau mờ. */
function vongBang(m, x, rx, ry, truoc, mo) {
  m.to((px, py) => {
    const e = hypot((px - x) / rx, (py - Y) / ry);
    const day = 1.5 / min(rx, ry);
    if (abs(e - 1) > day) return null;
    if (px >= x !== truoc) return null;
    return [
      abs(e - 1) < day * 0.45 ? 0xffffff : truoc ? 0x9fe2ff : 0x4f9fd8,
      (truoc ? 250 : 170) * mo,
    ];
  });
}

/** HU-38 U: hàn khí dồn về đầu ngón, chỉ kình thành ngọn thương băng xuyên hết tầm, tinh thể mọc ngả theo mũi, vòng băng trắng khép lại quanh chỗ trúng rồi nứt vỡ. */
export function huyenBangChiU(k) {
  const m = new Man(W, H);
  const toi = [0.1, 0.42, 0.8, 1, 1, 1, 1, 1][k];
  const mo = [1, 1, 1, 1, 1, 0.8, 0.4, 0][k];
  const mui = 6 + (XA - 6) * toi;
  // khí lạnh hút về đầu ngón
  if (k < 2)
    for (let i = 0; i < 12; i++) {
      const g = i * 2.4;
      const r = (k ? 6 : 11) + bam(i, 3) * 4;
      m.sao(12 + Math.cos(g) * r, Y + sin(g) * r, i % 3 ? 0 : 1, 0x8fdcff, 0xffffff, 230);
    }
  const VONG = [
    [70, 3],
    [128, 4],
    [184, 5],
  ];
  const vong = (i) => kep((k + 0.4 - VONG[i][1] + 1) / 1.6);
  for (let i = 0; i < 3; i++)
    if (k < 6 && vong(i) > 0)
      vongBang(m, VONG[i][0], 4 + i, 5 + (6 + i) * em(0, 1, vong(i)), false, mo);
  // tinh thể mọc từ thân, ngả theo mũi, cụm to nhỏ xen nhau; vẽ TRƯỚC thân để chân nằm trong băng
  if (k > 0 && k < 7)
    for (let i = 0; i < 22; i++) {
      const x = 16 + i * 8.2 + bam(i, 1) * 5;
      const tuoi = toi * 200 - x + max(0, k - 2) * 40;
      if (tuoi < 8) continue;
      const ben = i % 2 ? 1 : -1;
      const to = i % 3 === 0 ? 1 : 0.62 + bam(i, 2) * 0.2;
      const L = 18 * to * min(1, tuoi / 45);
      if (k < 6) tinhThe(m, x, Y + ben, 1.25 + bam(i, 4) * 0.5, ben, L, 3.6 * to, mo);
      else {
        // vỡ rời thành mảnh, văng nhẹ ra ngoài
        const g = bam(i, 7) * 6.3;
        tinhThe(
          m,
          x + 5,
          Y + ben * (3 + bam(i, 6) * 6),
          Math.cos(g),
          sin(g),
          8 * to,
          2.6 * to,
          0.8,
        );
      }
    }
  // thân thương: quầng lạnh, thân băng, lõi trắng; vỡ dần từ khung 5
  if (k < 6) {
    const day = [2.2, 3.8, 4.4, 4, 3.6, 2.8][k];
    m.to((x, y) => {
      if (x < 6 || x > mui) return null;
      const u = (mui - x) / 26; // vuốt nhọn ở mũi
      const goc = min(1, (x - 5) / 22);
      const r = day * min(1, max(0.12, u)) * (0.25 + 0.75 * goc) + sin(x * 0.42 + k) * 0.35;
      const e = abs(y - Y);
      if (k === 5 && bam(floor(x / 7), floor(y / 3), 9) < 0.34) return null;
      if (e < day * 0.34 * min(1, u, goc + 0.4)) return [0xffffff, 255 * mo];
      if (e < r * 0.74) return [y < Y ? 0xc8f4ff : 0x86d2f6, 250 * mo];
      if (e < r) return [0x3a8ed0, 240 * mo];
      if (e < r + 2.2 && k > 0) return [0x79c8f0, 70 * mo];
      return null;
    });
  }
  for (let i = 0; i < 3; i++)
    if (k < 6 && vong(i) > 0)
      vongBang(m, VONG[i][0], 4 + i, 5 + (6 + i) * em(0, 1, vong(i)), true, mo);
  // mũi loé
  if (k > 0 && k < 5) m.sao(min(mui, XA - 4), Y, [0, 3, 4, 5, 3][k], 0xbff0ff, 0xffffff);
  // bụi tuyết rải suốt đường
  if (k >= 3)
    for (let i = 0; i < 34; i++) {
      const x = 14 + ((i * 61.8) % 188);
      const y = Y + (bam(i, 8) - 0.5) * 26 + (k - 3) * 0.8;
      m.sao(x, y, i % 5 === 0 ? 1 : 0, 0xa8e4ff, 0xf4fdff, [0, 0, 0, 120, 170, 210, 220, 130][k]);
    }
  return m;
}

/** HU-48 U: mắt lửa mở ngay trước người, LIẾC một vệt vàng dọc trục, sét chạy theo vệt ấy ra hết tầm, nổ từng nhịp nối nhau; tan thành tia vụn và vệt gió. */
export function loiDinhNhatMietU(k) {
  const m = new Man(W, H);
  const mx = 23;
  const mo = [0.25, 1, 1, 1, 0.75, 0.3, 0, 0][k];
  const am = [1, 1, 1, 1, 0.9, 0.5, 0, 0][k];
  const TIM = bac3(0xffffff, 0xffdc5c, 0x9c48d8);
  const toi = [0, 0.12, 0.55, 1, 1, 1, 1, 1][k];
  const cuoi = 40 + (XA - 40) * toi;
  // vệt liếc
  if (k >= 1 && k < 5)
    net(m, [[mx + 14, Y], [cuoi, Y]], (t) => [0, 1.6, 3.4, 3, 1.8][k] * (1 - t * 0.55), bac3(0xfffbe0, 0xffd050, 0xd070e0, 230, 110), 1); // prettier-ignore
  // sét chạy dọc vệt: thân chính và một nhánh cuốn quanh, đổi dáng từng khung
  if (k >= 2 && k < 7) {
    const than = gay([40, Y], [XA, Y], 17, 7.5, k * 7 + 3);
    const tuoi = [0, 0, 1, 1, 0.85, 0.6, 0.35][k];
    const [a, b] = [[0, 0], [0, 0], [0, toi], [0, 1], [0.12, 1], [0.38, 1], [0.66, 1]][k]; // prettier-ignore
    net(m, khuc(gay([44, Y], [XA - 6, Y], 12, 10.5, k * 5 + 1), a, b), () => 1.1, bac3(0xf0d8ff, 0xb868f0, 0x6a2cb0, 230, 120), tuoi); // prettier-ignore
    net(m, khuc(than, a, b), (t) => 2.9 * tuoi * (1 - 0.35 * t), TIM, min(1, tuoi + 0.2));
    // nhánh ngắn bật ngược ra hai bên
    than.forEach(([x, y], i) => {
      if (i % 3 !== 1 || i / 17 > b || i / 17 < a) return;
      const h = y < Y ? -1 : 1;
      net(
        m,
        gay([x, y], [x + 11, Y + h * 14], 3, 2.4, i + k),
        (t) => 1.3 * (1 - t) + 0.3,
        TIM,
        tuoi,
      );
    });
  }
  // năm nhịp nổ nối nhau ra xa
  for (let i = 0; i < 5; i++) {
    const t = k - 2 - i * 0.55;
    if (t < 0 || t > 2.4) continue;
    const x = 58 + i * 34;
    const r = 5 + t * 4.2;
    const a = kep(1.2 - t * 0.42);
    m.to((px, py) => {
      const [dx, dy] = [(px - x) / 1.25, py - Y];
      const d = hypot(dx, dy);
      const g = Math.atan2(dy, dx);
      const tia = r * (0.62 + 0.38 * abs(sin(g * 3 + i)) ** 3);
      if (t < 1.1 && d < tia)
        return [d < r * 0.4 ? 0xffffff : d < r * 0.66 ? 0xffec90 : 0xc070f0, 255 * a];
      if (abs(d - r) < 0.9 && abs(dy) < 14.5) return [0xb060f0, 200 * a];
      return null;
    });
  }
  // con mắt lửa: khoé hất, tròng là tia sét đứng
  if (mo) {
    m.to((x, y) => {
      const u = (x - mx) / 15;
      if (abs(u) >= 1) return null;
      const giua = Y - u * 1.6;
      const cao = 8.5 * mo * (1 - u * u) ** 0.85;
      const e = y - giua;
      if (abs(e) > cao + 1.2) return null;
      if (abs(e) > cao - 0.3) return [e < 0 ? 0x3c1450 : 0x8c3490, 255 * am];
      const r = hypot(x - mx - (k >= 2 ? 5 : 0), e * 0.9);
      if (r < 5.4) {
        if (abs(x - mx - (k >= 2 ? 5 : 0) + (floor(e / 2.5) % 2 ? 0.8 : -0.8)) < 1.1)
          return [0xffffff, 255 * am];
        return [r > 4.3 ? 0x6c1c80 : 0xffc838, 255 * am];
      }
      return [e < -cao * 0.35 ? 0xd8c0f0 : 0xfff8ff, 250 * am];
    });
    // lửa lòng cháy trên mi, ngả về sau
    for (let i = 0; i < 5; i++) {
      const [fx, h] = [mx - 11 + i * 5.2, (5 + 3 * sin(i * 2.1 + k * 1.7)) * (0.6 + mo * 0.4)];
      const fy = Y - 8.5 * mo * (1 - ((fx - mx) / 15) ** 2) ** 0.85 - 0.5;
      m.to((x, y) => {
        const t = (fy + 1 - y) / h;
        if (t < 0 || t > 1 || y < 2) return null;
        const e = abs(x - fx + t * 3) / (2.4 * (1 - t) ** 0.8 + 0.3);
        return e > 1
          ? null
          : [e + t < 0.6 ? 0xfff4c0 : e + t < 1.1 ? 0xffb040 : 0xe8503c, 245 * am];
      });
    }
  }
  // tia vụn và vệt gió để lại
  if (k >= 4) {
    for (let i = 0; i < 26; i++) {
      const x = 30 + ((i * 61.8) % 172);
      if (k < 6 && x < 60) continue;
      m.sao(
        x,
        Y + (bam(i, k) - 0.5) * 24,
        i % 4 === 0 ? 1 : 0,
        0xc070f0,
        0xfff0a8,
        [230, 220, 200, 120][k - 4],
      );
    }
    for (let i = 0; i < 4; i++) {
      const x = 34 + i * 40 + (k - 4) * 7;
      net(m, [[x, Y + (i % 2 ? 6 : -7)], [min(XA, x + 30), Y + (i % 2 ? 5 : -6)]], (t) => 0.9 * sin(PI * t) + 0.2, bac3(0xf4f8ff, 0xc8d4f0, 0x98a8d8, 170, 90), [0.5, 0.8, 0.8, 0.45][k - 4]); // prettier-ignore
    }
  }
  return m;
}
