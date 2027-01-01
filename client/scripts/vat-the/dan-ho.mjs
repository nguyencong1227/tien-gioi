// ĐẠN QUÁI THƯỜNG theo HỌ (#3807; QUYET_DINH_M3 mục 139, 144), MẪU chờ duyệt, chưa nối vào game. Thay cho tám tờ đạn theo hệ mà 17 loài đang dùng chung.
// Cùng khuôn với `don-quai-2.mjs`: đoạn `dan` vẽ bay sang phải (quay theo hướng bắn), đoạn `trung` nằm trên mặt đất nên không quay; `thap` = khung giữ lại ở bậc Thấp. Màu lấy theo hệ đạn của từng loài.
import { bam, cong, doi, em, kep, net, nhieu } from "../hieu-ung/but.mjs";
import { bui, chop, giotDoc, hon, luc, manh, MAU, quang } from "./don-quai-2.mjs";
import { moi, TAU, vien } from "./vt-but.mjs";

const { PI, sin, cos, hypot, atan2, floor } = Math;
const DET = 0.46; // mặt đất nhìn nghiêng

// ---- PHUN ĐỘC (cóc, chim túi độc): bong bóng nọc căng phồng, nửa dưới chứa dịch sóng sánh, rải bọt con phía sau; trúng thì màng rách thành cánh, sương độc phụt thành vành
/** Một bong bóng: màng trong, dịch đọng bên dưới, vệt sáng lệch trên trái. */
function bong(m, x, y, r, P, a = 255, muc = 0.1, g = 0) {
  m.to((u, v) => {
    const [p, q] = [(u - x) / r, (v - y) / r];
    const d = hypot(p, q);
    if (d > 1) return null;
    if (d > 1 - 1.05 / r) return [P[4], a];
    if (r > 3 && hypot(p + 0.38, q + 0.42) < 0.24) return [P[0], a];
    if (d > 1 - 2.1 / r) return [q < muc ? P[1] : P[2], a];
    const mat = q - muc - 0.2 * sin(p * 3 + g) * (r > 3 ? 1 : 0);
    if (mat < 0) return [P[1], a * 0.5]; // phần rỗng: nhìn xuyên được
    if (mat < 1.1 / r) return [P[0], a];
    if (r > 3 && hypot(p - 0.3 * cos(g), q - 0.45 + 0.16 * sin(g)) < 0.17) return [P[1], a];
    return [mat > 0.5 ? P[3] : P[2], a];
  });
}
function bongBay(m, k, { X, Y, P }) {
  const g = (k / 8) * TAU;
  quang(m, [[X - 16, Y], [X, Y]], (t) => 4 + 7 * t, P[2], 60); // prettier-ignore
  // sương rớt lại, tụt dần về sau
  for (let i = 0; i < 6; i++) {
    const t = (i / 6 + k / 8) % 1;
    const a = 190 * kep((1 - t) * 1.8) * kep(t * 7);
    bui(m, X - 7 - t * 27, Y + sin(i * 2.4) * 4 * (0.6 + t) - t * 2, 4.6 - t * 1.9, a, i, [P[1], P[2], P[3]]); // prettier-ignore
  }
  // bọt con đuổi theo, to nhỏ khác nhau
  for (let i = 0; i < 5; i++) {
    const t = (bam(i, 12) + k / 8) % 1;
    const a = 255 * kep((1 - t) * 3) * kep(t * 9);
    bong(m, X - 6 - t * 29, Y + (bam(i, 13) - 0.5) * 17 + sin(t * 6 + i) * 1.6, 1.9 + bam(i, 14) * 1.9, P, a); // prettier-ignore
  }
  // bong bóng lớn: phập phồng dẹt - cao theo nhịp
  const n = moi(m.w, m.h);
  bong(n, X, Y, 7.4, P, 255, -0.02, g);
  const [sx, sy] = [1 + 0.07 * sin(g), 1 - 0.07 * sin(g)];
  m.to((u, v) => {
    const i = (floor(Y + (v - Y) / sy) * m.w + floor(X + (u - X) / sx)) * 4;
    return n.data[i + 3]
      ? [(n.data[i] << 16) | (n.data[i + 1] << 8) | n.data[i + 2], n.data[i + 3]]
      : null;
  });
}
function bongTrung(m, k, { X, Y, P }) {
  const q = k / 8;
  const y0 = Y + 4;
  const mo = [1, 1, 1, 1, 1, 0.94, 0.8, 0.58, 0.32][k];
  const R = [8, 14, 18, 20, 21, 21, 21, 20, 18][k];
  // dịch bắn trên đất: vệt tia dài ngắn không đều
  m.to((u, v) => {
    const [a, b] = [(u - X) / R, (v - y0) / (R * DET)];
    const g = atan2(b, a);
    const t = ((g / TAU + 1) * 13) % 1;
    const i = floor((g / TAU + 1) * 13) % 13;
    const d = hypot(a, b) / (0.56 + (0.2 + 0.24 * bam(i, 21)) * sin(PI * t) ** 0.8);
    if (d > 1) return null;
    const h = nhieu(u / 3, v / 1.8 + k * 0.25, 5);
    return [d > 0.84 ? P[4] : h > 0.62 && q < 0.7 ? P[2] : P[3], (d > 0.84 ? 220 : 200) * mo];
  });
  // vành sương cuộn ra sát đất, rồi bốc lên và tan
  if (k > 0)
    for (let i = 0; i < 11; i++) {
      const g = (i / 11) * TAU + 0.3;
      const t = (k - 0.5) / 7.5;
      const r = (6 + 15 * em(-0.35, 0.8, t)) * (0.85 + bam(i, 23) * 0.25);
      const [x, y] = [X + cos(g) * r, y0 - 2 + sin(g) * r * DET - t * (4 + bam(i, 24) * 9)];
      bui(m, x, y, 3.2 + bam(i, 25) * 1.8 + t * 1.6, 225 * (1 - t) ** 0.8, i, [P[1], P[2], P[3]]);
    }
  // màng rách: bảy cánh cong bật ra rồi quăn lại
  if (k < 5)
    for (let i = 0; i < 7; i++) {
      const g = -PI * (0.02 + (i / 6) * 0.96);
      const r = [5, 10, 14, 17, 19][k];
      const goc = doi(X, Y, g, r * 0.5);
      const dau = doi(X, Y, g + (bam(i, 26) - 0.5) * 0.5, r * (0.95 + bam(i, 27) * 0.3));
      const quan = g + (i % 2 ? 1 : -1) * (0.9 + k * 0.25);
      const ds = cong(goc, dau, doi(...dau, quan, 4 + k), null, 20);
      luc(m, ds, (t) => [2.6, 2.6, 2.1, 1.6, 1][k] * (1 - t * 0.55), P, 1 - k * 0.1);
    }
  if (k < 2) chop(m, X, Y, [13, 17][k], 9, P, 0.2);
  // bọt con nổi lên rồi vỡ
  if (k > 1)
    for (let i = 0; i < 7; i++) {
      const t = (k - 1.4 - bam(i, 31) * 1.6) / 5;
      if (t < 0 || t > 1) continue;
      const x = X + (bam(i, 32) - 0.5) * 30 + sin(t * 8 + i) * 1.5;
      const y = y0 - 2 - t * (16 + bam(i, 33) * 11);
      const r = 1.5 + bam(i, 34) * 1.9;
      if (t < 0.8) bong(m, x, y, r, P, 255 * mo);
      else for (let j = 0; j < 5; j++) m.sao(...doi(x, y, (j / 5) * TAU, r + 1.4), 0, P[1], P[0], 230 * mo); // prettier-ignore
    }
  // giọt văng theo đường ném
  if (k > 0 && k < 7)
    for (let i = 0; i < 9; i++) {
      const t = (k - 0.4) / 6.2;
      const g = -PI * (0.06 + (i / 8) * 0.88);
      const x = X + cos(g) * (7 + 15 * em(-0.5, 1, t));
      const y = y0 - (10 + 24 * -sin(g) * (0.4 + bam(i, 35) * 0.7)) * 4 * t * (1 - t) + t * 3;
      giotDoc(m, x, y, atan2(-(1 - 2 * t), cos(g)), 2 - t * 0.9, P, 255 * kep((1 - t) * 3));
    }
}

// ---- PHI VŨ (chim): ba lông cứng như dao bay so le, mép sáng ánh kim; trúng thì cắm nghiêng xuống đất, lông tơ bung ra rồi lả tả rơi
const THEP = [0xffffff, 0xdce4f0, 0xa4b0c4, 0x5c6880, 0x1c2234];
/** Lông dao dài `L`, mũi tại (x, y), `be` = độ cong: phiến rộng có khía rách, cuống trần; chót mang màu hệ, nửa dưới sẫm. */
function longDao(m, x, y, g, L, r, P, a = 255, be = 1) {
  const n = moi(m.w, m.h);
  const [c, s] = [cos(g), sin(g)];
  n.to((u, v) => {
    const t = ((x - u) * c + (y - v) * s) / L; // 0 = mũi, 1 = chót cuống
    if (t < 0 || t > 1) return null;
    const e = (v - y) * c - (u - x) * s - be * 2.6 * (1 - (2 * t - 0.9) ** 2) + be * 0.5;
    const tren = e < 0;
    if (Math.abs(e) < 0.55) return [t > 0.72 ? THEP[1] : t < 0.15 ? P[0] : THEP[4], 255]; // sống lông, cuống
    const rong = r * (tren ? 0.82 : 1.1) * sin(PI * kep(t / 0.8) ** 0.85) ** 1.05;
    if (t > 0.8 || Math.abs(e) > rong) return null;
    const xien = t * L - Math.abs(e) * 1.25; // tơ lông xiên về cuống
    if (Math.abs(e) > rong * 0.3 && Math.abs(xien - (tren ? 0.55 : 0.4) * L) < 0.8) return null; // khía rách
    // chót và một vằn ngang mang màu hệ, như lông chim cắt
    if (t < 0.15 || Math.abs(xien - 0.27 * L) < 1.1) return [tren ? P[1] : P[2], 255];
    const soi = ((xien % 3) + 3) % 3 < 0.9;
    return [tren ? (soi ? THEP[2] : THEP[0]) : soi ? THEP[3] : THEP[2], 255];
  });
  const v = moi(m.w, m.h);
  vien(v, n, THEP[4]);
  for (let i = 0; i < v.data.length; i += 4)
    if (v.data[i + 3])
      m.phu((i / 4) % m.w, floor(i / 4 / m.w), (v.data[i] << 16) | (v.data[i + 1] << 8) | v.data[i + 2], (v.data[i + 3] * a) / 255); // prettier-ignore
}
/** Lông tơ: sống cong, tua hai bên. */
function longTo(m, x, y, g, L, P, a) {
  const ds = cong(doi(x, y, g + PI, L), [x + cos(g + PI / 2) * L * 0.5, y + sin(g + PI / 2) * L * 0.5], doi(x, y, g, L), null, 12); // prettier-ignore
  net(m, ds, (t) => 0.5 + 1.35 * sin(PI * (0.1 + t * 0.85)), [[0.62, THEP[0], a], [0.3, THEP[2], a], [0, THEP[4], a * 0.8]]); // prettier-ignore
}
function vuBay(m, k, { X, Y, P }) {
  const g = (k / 8) * TAU;
  // gió rít: vệt mảnh chạy về sau
  for (let i = 0; i < 5; i++) {
    const t = (bam(i, 41) + k / 8) % 1;
    const y = Y + (i - 2) * 4.4;
    const x = X - 8 - t * 24;
    net(m, [[x - 12 + t * 5, y], [x, y]], (u) => 0.3 + 0.7 * u, [[0, i % 2 ? P[1] : THEP[1], 210 * kep((1 - t) * 2) * kep(t * 8)]]); // prettier-ignore
  }
  quang(m, [[X - 24, Y], [X, Y]], (t) => 2 + 5 * t, P[2], 65); // prettier-ignore
  // hai lông cánh rung ngược pha, lông giữa dẫn đầu
  const rung = sin(g) * 0.07;
  longDao(m, X - 5, Y - 7.4 - sin(g) * 0.8, 0.12 + rung, 29, 3.3, P, 255, 1);
  longDao(m, X - 9, Y + 7.4 + sin(g) * 0.8, -0.12 + rung, 27, 3.3, P, 255, -1);
  longDao(m, X + 7, Y + sin(g + 1) * 0.6, rung * 0.5, 38, 4.1, P, 255, 0.5 * cos(g));
  // ánh loé chạy dọc lưỡi lông giữa
  const t = (k / 8 + 0.1) % 1;
  m.sao(X + 5 - t * 24, Y - 2, t > 0.3 && t < 0.8 ? 2 : 1, P[1], P[0], 255 * sin(PI * t));
}
function vuTrung(m, k, { X, Y, P }) {
  const q = k / 8;
  const mo = kep((1 - q) * 2.4);
  const y0 = Y + 3;
  // ba rãnh xé trên đất, chụm theo hướng lông lao tới
  const dai = [0.35, 0.8, 1, 1, 1, 1, 1, 1, 1][k];
  for (const [i, [dx, dy, L]] of [
    [-9, -1, 15],
    [8, 1, 17],
    [0, 5, 16],
  ].entries()) {
    const ds = [[X + dx - L * 0.6, y0 + dy - 1.6], [X + dx, y0 + dy], [X + dx + L * 0.75 * dai, y0 + dy + 2 - i * 0.7]]; // prettier-ignore
    net(m, ds, (t) => 0.8 + 2.3 * sin(PI * t), [[0.5, 0x1c1410, 235 * mo], [0, 0x54402c, 210 * mo]]); // prettier-ignore
    if (k < 4) net(m, ds, (t) => (0.3 + 1.1 * sin(PI * t)) * (1 - k * 0.2), [[0, P[k < 2 ? 0 : 1], 255]]); // prettier-ignore
  }
  // lông dao cắm: lao xuống, rung, rồi rã từ đuôi
  const cam = [[-9, -2, 0.98, 25], [9, 0, 1.92, 27], [0, 5, 1.38, 29]]; // prettier-ignore
  for (const [i, [dx, dy, g0, L]] of cam.entries()) {
    const roi = [9, 3][k] ?? 0;
    const g = g0 + (k > 1 && k < 6 ? (sin(k * 2.6 + i) * 0.28) / k : 0);
    const a = 255 * kep((1.04 - q) * 2.8 - i * 0.16);
    longDao(m, X + dx - cos(g) * roi, y0 + dy - sin(g) * roi, g, L * (k > 5 ? 1 - (k - 5) * 0.16 : 1), 4, P, a, i === 1 ? -1 : 1); // prettier-ignore
  }
  if (k < 2) chop(m, X + 1, Y - 2, [15, 19][k], 7, P, 0.55);
  // lông tơ bung rồi đung đưa rơi
  if (k > 0)
    for (let i = 0; i < 10; i++) {
      const t = (k - 0.5) / 7.8;
      const g = -PI * (0.04 + (i / 9) * 0.92);
      const ra = em(-0.45, 0.6, t);
      const x = X + cos(g) * (5 + 17 * ra) + sin(t * 8 + i * 1.7) * 2.4;
      const y = Y - 3 + sin(g) * (10 + 20 * bam(i, 46)) * ra + t * t * 19;
      longTo(m, x, Math.min(y, y0 + 7), sin(t * 8 + i * 1.7) * 0.8 + i, 3.9 - t, P, 255 * kep((1 - t) * 2.4)); // prettier-ignore
    }
  // tia kim loại và đất vụn lúc mới cắm
  if (k > 0 && k < 5)
    for (let i = 0; i < 9; i++) {
      const t = k / 5;
      const g = -PI * (0.05 + (i / 8) * 0.9);
      const [x, y] = [X + cos(g) * (8 + 17 * t), y0 + sin(g) * 26 * t * (1.25 - t)];
      if (i % 3) manh(m, x, y, g, 4.2 * (1 - t * 0.6), 0.9, P, 255 * kep((1 - t) * 3));
      else hon(m, x, y, 2.3 - t, i + k, 255 * kep((1 - t) * 3));
    }
}

/** `loai`: loài dùng bộ này -> hệ màu đạn (khớp `boltElement ?? element` của máy chủ, test đối chiếu). Ô, neo, khung cùng nghĩa với `MAU_DON`. */
export const DAN_HO = {
  "DQ-14": {
    ten: "Phun độc",
    loai: { doc_thiem: "am", doc_tuoc: "am" },
    chu_thich: "bong bóng nọc căng phồng, dịch sóng sánh; trúng thì màng rách, sương độc cuộn ra, bọt con nổi lên",
    phan: [
      { ten: "bay", kieu: "dan", ve: bongBay, thap: [0, 4], w: 56, h: 30, neo: [44, 15], khung: 8, ms: 55, lap: true },
      { ten: "trúng, vỡ bọt", kieu: "trung", ve: bongTrung, thap: [0, 2, 4, 7], w: 58, h: 56, neo: [29, 38], khung: 9, ms: 65 },
    ],
  },
  "DQ-15": {
    ten: "Phi vũ",
    loai: { phong_nha: "kim", liet_khong_ung: "kim" },
    chu_thich: "ba lông cứng như dao bay so le; trúng thì cắm nghiêng xuống đất, lông tơ bung ra rồi lả tả rơi",
    phan: [
      { ten: "bay", kieu: "dan", ve: vuBay, thap: [0, 4], w: 62, h: 34, neo: [50, 17], khung: 8, ms: 50, lap: true },
      { ten: "trúng, cắm đất", kieu: "trung", ve: vuTrung, thap: [0, 2, 4, 7], w: 60, h: 58, neo: [30, 42], khung: 9, ms: 65 },
    ],
  },
}; // prettier-ignore

/** Một khung của đoạn `p`, tô theo hệ `he`. */
export function veDanHo(p, k, he) {
  const m = moi(p.w, p.h);
  p.ve(m, k, { X: p.neo[0], Y: p.neo[1], P: MAU[he] });
  return m;
}
