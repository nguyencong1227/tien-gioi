// ĐẠN QUÁI THƯỜNG theo HỌ (#3807; QUYET_DINH_M3 mục 139, 144), MẪU chờ duyệt, chưa nối vào game. Thay cho tám tờ đạn theo hệ mà 17 loài đang dùng chung.
// Cùng khuôn với `don-quai-2.mjs`: đoạn `dan` vẽ bay sang phải (quay theo hướng bắn), đoạn `trung` nằm trên mặt đất nên không quay; `thap` = khung giữ lại ở bậc Thấp. Màu lấy theo hệ đạn của từng loài.
import { bam, cong, doi, em, kep, mang, net, nhieu } from "../hieu-ung/but.mjs";
import { DAN_HO_2 } from "./dan-ho-2.mjs";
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

// ---- HUYẾT PHÁP (huyết tu): bàn tay máu quơ tới, cánh tay là hai dải huyết xoắn; trúng thì năm vuốt máu trồi quanh chân, khép lại như lồng rồi vỡ thành mưa máu
/** Máu theo hệ đạn: hỏa = đỏ tươi, âm = đỏ tím nhiễm độc (tím vẫn là màu của độc). */
const HUYET = {
  hoa: [0xffe4d8, 0xff7c60, 0xd81c2c, 0x7c0a1c, 0x2a0410],
  am: [0xffe4ff, 0xf088ec, 0xb02cc4, 0x5c1074, 0x200428],
};
/** Dải máu đặc: thân đỏ sẫm, chỉ một vệt sáng mảnh ở sống. */
const dacMau = (m, ds, rong, P, mo = 1) =>
  net(m, ds, rong, [[0.86, P[1], 255], [0.42, P[2], 255], [0.1, P[3], 255], [0, P[4], 240]], mo); // prettier-ignore
/** Giọt máu: đầu tròn, đuôi nhọn. */
const giotMau = (m, x, y, g, r, P, a = 255) =>
  net(m, [doi(x, y, g + PI, r * 2.8), [x, y]], (t) => 0.5 + t * t * r, [[0.8, P[1], a], [0.36, P[2], a], [0, P[3], a]]); // prettier-ignore
/** Vuốt cong thon nhọn từ `a` qua `b` tới `c`, gốc dày `r`. */
const vuot = (m, a, b, c, r, P, mo = 1) =>
  dacMau(m, cong(a, b, c, null, 26), (t) => r * (1 - t) ** 0.62 + 0.55, P, mo);
function huyetBay(m, k, { X, Y, P }) {
  const g = (k / 8) * TAU;
  quang(m, [[X - 26, Y], [X - 2, Y]], (t) => 3 + 6 * t, P[2], 60); // prettier-ignore
  // cánh tay: hai dải xoắn, dải khuất vẽ trước
  const dai = (s) =>
    Array.from({ length: 37 }, (_, i) => {
      const t = i / 36; // 0 = đuôi
      const pha = t * 7.2 + g + (s > 0 ? PI : 0);
      return [X - 42 + t * 36, Y + sin(pha) * 5 * sin(PI * (0.12 + t * 0.8)), cos(pha)];
    });
  const doan = [-1, 1].flatMap((s) => {
    const ds = dai(s);
    return Array.from({ length: 6 }, (_, i) => [ds[i * 6 + 3][2], ds.slice(i * 6, i * 6 + 8), i / 6]); // prettier-ignore
  });
  doan.sort((a, b) => a[0] - b[0]);
  for (const [z, ds, t] of doan)
    dacMau(m, ds, () => 0.9 + 2.4 * t, z > 0 ? P : [P[1], P[2], P[3], P[3], P[4]]);
  // bàn tay xoè: ba ngón cong quắp, ngón cái tách hẳn phía dưới; co duỗi theo nhịp
  const co = 1 + 0.12 * sin(g);
  dacMau(m, cong([X - 12, Y], [X - 8, Y - 1], [X - 4, Y], null, 12), (t) => 2.6 + 2 * t, P);
  for (const [x0, y0, x1, y1, x2, y2] of [
    [-6, -3, -3, -12, 4, -8],
    [-4, -2, 2, -7, 7, -2.6],
    [-4, 1, 3, 1.5, 6.6, 4],
    [-7, 3, -6, 11, 1.6, 9],
  ])
    // prettier-ignore
    vuot(m, [X + x0, Y + y0], [X + x1, Y + y1 * co], [X + x2, Y + y2 * co], 2.2, P);
  for (const [x, y] of [[4, -8], [7, -2.6], [6.6, 4], [1.6, 9]]) m.phu(floor(X + x - 1), floor(Y + y * co), P[0], 255); // prettier-ignore
  // giọt rơi lại phía sau
  for (let i = 0; i < 6; i++) {
    const t = (bam(i, 52) + k / 8) % 1;
    giotMau(m, X - 10 - t * 28, Y + (bam(i, 53) - 0.5) * 16 + t * 2, 0, 1.9 - t, P, 255 * kep((1 - t) * 3) * kep(t * 9)); // prettier-ignore
  }
}
function huyetTrung(m, k, { X, Y, P }) {
  const q = k / 8;
  const y0 = Y + 4;
  const mo = [1, 1, 1, 1, 1, 0.94, 0.8, 0.58, 0.3][k];
  const R = [9, 15, 19, 20, 21, 21, 21, 20, 18][k];
  // vũng máu loang, mép gợn, ánh sáng trườn trên mặt
  m.to((u, v) => {
    const [a, b] = [(u - X) / R, (v - y0) / (R * DET)];
    const g = atan2(b, a);
    const d = hypot(a, b) / (0.84 + 0.1 * sin(g * 5 + 1) + 0.06 * sin(g * 9 + k * 0.5));
    if (d > 1) return null;
    const h = nhieu(u / 4, v / 1.7 + k * 0.3, 54);
    return [d > 0.87 ? P[4] : h > 0.66 && q < 0.75 ? P[1] : h > 0.45 ? P[2] : P[3], (d > 0.87 ? 235 : 215) * mo]; // prettier-ignore
  });
  // năm vuốt: trồi, khép ở khung 3, rồi nhũn xuống
  const cao = [7, 20, 27, 28, 27, 20, 11, 4, 0][k];
  const khep = [0, 0.15, 0.5, 1, 0.95, 0.8, 0.5, 0.2, 0][k];
  const ve = [[0.12, 1.06], [-1, 0.72], [1, 0.78], [-0.56, 0.98], [0.66, 0.94]]; // prettier-ignore
  if (cao)
    for (const [i, [e, he]] of ve.entries()) {
      const sau = i === 0 ? -1 : 1;
      const goc = [X + e * 15.5, y0 + sau * (1 - e * e * 0.6) * 5];
      const h = cao * he;
      const giua = i === 0 ? 1 : 0; // ngón giữa gập hẳn về một bên, thẳng đứng thì ra cái cọc
      const bung = [goc[0] + e * 6 - giua * 7, goc[1] - h * 0.8];
      // ngón không chụm hẳn vào một điểm: còn khe giữa các ngón thì mới ra bàn tay
      const dinh = [X + e * (19 - 10 * khep) + giua * 7 * khep, goc[1] - h * (1 - giua * 0.16 * khep)]; // prettier-ignore
      vuot(m, goc, bung, dinh, k > 4 ? 2.1 : 2.6, P, mo);
    }
  if (k < 2) chop(m, X, Y - 2, [13, 16][k], 8, P, 0.3);
  if (k === 3) chop(m, X, Y - 23, 11, 7, P, 0.1);
  // mưa máu sau cú khép
  if (k > 3 && k < 8)
    for (let i = 0; i < 9; i++) {
      const t = (k - 3.2 + bam(i, 57) * 0.5) / 5;
      const g = -PI * (0.03 + (i / 8) * 0.94);
      const x = X + cos(g) * (4 + 20 * em(-0.5, 1, t));
      const y = y0 - 20 * (1 - t) - 15 * -sin(g) * (0.3 + bam(i, 55)) * 4 * t * (1 - t) + t * 3;
      giotMau(m, x, y, atan2(-(1 - 2.4 * t), cos(g)), 2.3 - t, P, 255 * kep((1 - t) * 3));
    }
  // giọt toé lúc mới trúng
  if (k < 3)
    for (let i = 0; i < 8; i++) {
      const g = -PI * (0.05 + (i / 7) * 0.9);
      const [x, y] = doi(X, Y, g, 9 + k * 6 + bam(i, 56) * 4);
      giotMau(m, x, y, g, 2 - k * 0.3, P);
    }
}

// ---- SÓI HÚ PHONG: đầu sói bằng gió há hàm lao tới, bờm là các dải gió; trúng thì hàm gió vỡ thành ba lưỡi cong quay tít, xén đất, bốc lên thành lốc nhỏ rồi lặng
function soiBay(m, k, { X, Y, P }) {
  const g = (k / 8) * TAU;
  quang(m, [[X - 20, Y], [X, Y]], (t) => 3 + 6 * t, P[2], 60); // prettier-ignore
  // bờm: năm dải gió uốn sóng chạy về đuôi
  for (let i = 0; i < 5; i++) {
    const e = (i - 2) / 2;
    const L = [29, 35, 39, 34, 27][i];
    const ds = Array.from({ length: 31 }, (_, j) => {
      const t = j / 30; // 0 = chót đuôi
      const u = 1 - t;
      return [X - 5 - u * L, Y - 0.5 + e * (4.6 + u * 2.4) + sin(u * 6.6 - g + i * 1.4) * 2.3 * u];
    });
    luc(m, ds, (t) => 0.5 + 2.1 * t ** 0.8, i % 2 ? [P[1], P[1], P[2], P[3], P[4]] : P, 0.95);
  }
  // đầu sói nhìn ngang: tai, trán, mõm trên; hàm dưới mở khép theo nhịp
  const ha = 1.8 + 1.5 * sin(g);
  const n = moi(m.w, m.h);
  const mau = (u, v) => (v < Y - 3.6 ? P[0] : v < Y - 0.4 ? P[1] : P[2]);
  mang(n, [[X - 9, Y + 4, 1], [X - 10, Y - 2], [X - 11, Y - 10.5, 1], [X - 5.6, Y - 6, 1], [X - 3.6, Y - 9.4, 1], [X - 1.6, Y - 4.8], [X + 3, Y - 3.2], [X + 7, Y - 2.2, 1], [X + 6.4, Y + 0.3, 1], [X - 2, Y + 1, 1], [X - 4, Y + 4, 1]], mau); // prettier-ignore
  mang(n, [[X - 8, Y + 2, 1], [X - 3, Y + 2.6, 1], [X + 4.6, Y + 1.8 + ha, 1], [X + 3.4, Y + 4 + ha], [X - 3, Y + 6.4 + ha * 0.4], [X - 8.5, Y + 5]], (u, v) => (v < Y + 3.6 + ha * 0.6 ? P[1] : P[2])); // prettier-ignore
  vien(m, n, P[4]);
  // nanh và mắt
  for (const [x, y, h] of [
    [X + 5, Y + 1, 1],
    [X + 1.6, Y + 1.4, 1],
    [X + 3.4, Y + 1 + ha, -1],
  ])
    // prettier-ignore
    for (let j = 0; j < 2; j++) m.phu(floor(x), floor(y + j * h), 0xffffff, 255);
  for (const [x, c] of [[X - 4, P[4]], [X - 3, P[4]], [X - 2, P[3]]]) m.phu(floor(x), floor(Y - 2.6), c, 255); // prettier-ignore
  // bụi gió
  for (let i = 0; i < 5; i++) {
    const t = (bam(i, 62) + k / 8) % 1;
    const [x, y] = [X - 12 - t * 24, Y + (bam(i, 63) - 0.5) * 22];
    net(m, [[x - 5, y], [x, y]], (u) => 0.2 + 0.6 * u, [[0, P[1], 220 * kep((1 - t) * 3) * kep(t * 9)]]); // prettier-ignore
  }
}
function soiTrung(m, k, { X, Y, P }) {
  const q = k / 8;
  const y0 = Y + 3;
  const mo = [1, 1, 1, 1, 0.95, 0.85, 0.7, 0.48, 0.24][k];
  const R = [8, 15, 20, 22, 23, 23, 22, 21, 20][k];
  // đất bị xén: các vệt cong theo vòng xoáy
  for (let i = 0; i < 6; i++) {
    const g0 = (i / 6) * TAU + 0.4;
    const ds = Array.from({ length: 15 }, (_, j) => {
      const g = g0 + (j / 14) * 0.85;
      const r = R * (0.62 + 0.3 * bam(i, 64) + (j / 14) * 0.08);
      return [X + cos(g) * r, y0 + sin(g) * r * DET];
    });
    net(m, ds, (t) => 1.7 * sin(PI * t), [[0, i % 2 ? 0x54402c : 0x2c2018, 220 * kep((1 - q) * 2.2)]]); // prettier-ignore
  }
  // ba tầng lưỡi gió quay: nửa sau mờ hơn, nửa trước sáng; tầng trên rộng và trễ nhịp
  const lop = (truoc) => {
    for (let tg = 0; tg < 3; tg++) {
      const t = kep((k - tg * 0.55) / 7.4);
      if (k < tg) continue;
      const r = R * (0.72 + tg * 0.14) * (1 + t * 0.12);
      const cao = 2 + tg * 9.5 * em(-0.1, 0.45, t) + t * 5;
      for (let i = 0; i < 2; i++) {
        const dau = k * 1.25 + tg * 1.1 + i * PI;
        const ds = Array.from({ length: 33 }, (_, j) => {
          const g = dau - (1 - j / 32) * 2.2;
          return [X + cos(g) * r, y0 - cao + sin(g) * r * DET, sin(g)];
        });
        // cắt theo nửa trước / sau rồi vẽ từng đoạn liền nhau
        let c = [];
        const ve = () => {
          if (c.length > 1) luc(m, c.map((e) => e.p), (w) => (0.5 + 2.9 * sin(PI * (0.08 + 0.84 * (c[0].t + (c.at(-1).t - c[0].t) * w))) ) * (1 - t * 0.5), truoc ? P : [P[1], P[2], P[3], P[3], P[4]], mo * (truoc ? 1 : 0.8)); // prettier-ignore
          c = [];
        };
        ds.forEach((e, j) => (e[2] > 0 === truoc ? c.push({ p: [e[0], e[1]], t: j / 32 }) : ve()));
        ve();
      }
    }
  };
  lop(false);
  if (k < 2) chop(m, X, Y - 4, [14, 18][k], 6, P, 0.45);
  lop(true);
  // bụi đất bị cuốn theo vòng
  if (k > 0)
    for (let i = 0; i < 10; i++) {
      const t = (k - 0.5) / 7.8;
      const g = (i / 10) * TAU + k * 0.8;
      const r = R * (0.7 + bam(i, 65) * 0.4);
      const x = X + cos(g) * r;
      const y = y0 - t * (8 + bam(i, 66) * 20) + sin(g) * r * DET;
      if (i % 3 === 0) hon(m, x, y, 2 - t, i + k, 255 * kep((1 - t) * 2.5));
      else m.sao(x, y, t < 0.5 ? 1 : 0, P[1], P[0], 230 * kep((1 - t) * 2));
    }
}

/** `loai`: loài dùng bộ này -> hệ màu đạn (khớp `boltElement ?? element` của máy chủ, test đối chiếu). Ô, neo, khung cùng nghĩa với `MAU_DON`. */
export const DAN_HO = {
  "DQ-14": {
    ten: "Phun độc",
    loai: { doc_thiem: "am", doc_tuoc: "am", doc_giac_trung: "am", quy_dien_chu: "am", xuong_rong_tinh: "am", hu_cot_thuu: "am" },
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
  "DQ-16": {
    ten: "Huyết pháp",
    loai: { huyet_anh: "hoa", huyet_mi: "am", huyet_sat_chan_truyen: "am" },
    mau: HUYET,
    chu_thich: "bàn tay máu quơ tới, cánh tay là hai dải huyết xoắn; trúng thì năm vuốt trồi quanh chân, khép lại rồi vỡ thành mưa máu",
    phan: [
      { ten: "bay", kieu: "dan", ve: huyetBay, thap: [0, 4], w: 62, h: 32, neo: [50, 16], khung: 8, ms: 55, lap: true },
      { ten: "trúng, vuốt khép", kieu: "trung", ve: huyetTrung, thap: [0, 2, 4, 7], w: 58, h: 58, neo: [29, 42], khung: 9, ms: 65 },
    ],
  },
  "DQ-17": {
    ten: "Sói hú phong",
    loai: { hac_phong_lang: "phong", tan_anh_lang: "am" },
    chu_thich: "đầu sói bằng gió há hàm, bờm là dải gió; trúng thì vỡ thành các lưỡi gió cong quay tít, xén đất rồi bốc lên tan",
    phan: [
      { ten: "bay", kieu: "dan", ve: soiBay, thap: [0, 4], w: 60, h: 34, neo: [48, 17], khung: 8, ms: 50, lap: true },
      { ten: "trúng, lưỡi gió", kieu: "trung", ve: soiTrung, thap: [0, 2, 4, 7], w: 62, h: 58, neo: [31, 42], khung: 9, ms: 60 },
    ],
  },
  ...DAN_HO_2,
}; // prettier-ignore

/** Một khung của đoạn `p`, tô theo hệ `he`; `mau` = bảng màu riêng của họ nếu có. */
export function veDanHo(p, k, he, mau = MAU) {
  const m = moi(p.w, p.h);
  p.ve(m, k, { X: p.neo[0], Y: p.neo[1], P: mau[he] });
  return m;
}
