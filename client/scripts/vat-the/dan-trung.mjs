// HÌNH TRÚNG của đạn theo hệ, vẽ lại (QUYET_DINH_M3 mục 139, 144): thay cảnh vỡ đối xứng của `dan-quai.mjs`; phần bay giữ nguyên tờ đã duyệt.
import { bam, cong, cung, doi, em, kep, khuc, mang, net, nhieu } from "../hieu-ung/but.mjs";
import { bui, chop, giotDoc, hon, luc, manh, MAU, quang } from "./don-quai-2.mjs";
import { dan } from "./don-quai-3.mjs";
import { moi, vien } from "./vt-but.mjs";

const { PI, sin, cos, atan2, hypot, min, max, abs, floor } = Math;
// Hình TRÚNG của đạn theo hệ: văng tới trước theo đà viên đạn (game quay theo hướng bay) nên không vẽ gì rơi theo trọng lực. Neo = chỗ trúng.
const toa = (i, n, rong) => ((i + 0.5) / n - 0.5) * rong; // góc thứ i trong quạt `rong`
const ra = (q) => em(0, 1, q) * 0.36 + q * 0.46; // mảnh tan trước khi tới mép ô

/** Kim: ba đường cắt xuyên qua, mảnh lưỡi và tia lửa bắn tới. */
function trungKim(m, k, { X, Y, P }) {
  const q = k / 8;
  for (const [i, g] of [-0.42, 0.34, -0.04].entries()) {
    const a = k < 2 ? 0 : (k - 1) / 7;
    const L = [13, 30, 34][min(k, 2)];
    const ds = [doi(X, Y, g + PI, 9), doi(X, Y, g, L - i * 3)];
    const c = khuc([...Array(21)].map((_, j) => [ds[0][0] + ((ds[1][0] - ds[0][0]) * j) / 20, ds[0][1] + ((ds[1][1] - ds[0][1]) * j) / 20]), a * 0.85, 1); // prettier-ignore
    if (k < 7) luc(m, c, (t) => (2.9 - q * 2) * sin(PI * (0.06 + t * 0.9)), P, kep((1 - q) * 1.8));
  }
  if (k < 2) chop(m, X + 1, Y, 12 + k * 4, 8, P, 0.3);
  for (let i = 0; i < 9; i++) {
    const g = toa(i, 9, 2.3) + (bam(i, 1) - 0.5) * 0.2;
    const [x, y] = doi(X, Y, g, 5 + (18 + bam(i, 2) * 15) * ra(q));
    if (k > 0) manh(m, x, y, g + (i % 3 ? 0 : q * 5), 5.2 * (1 - q * 0.6), 1.6, P, 255 * kep((1 - q) * 2.2)); // prettier-ignore
  }
}
/** Mộc: dây gai bật ra uốn móc, lá xé bay. */
function trungMoc(m, k, { X, Y, P }) {
  const q = k / 8;
  const dai = [0.3, 0.72, 1, 1, 1, 1, 1, 1][k];
  for (const [i, [g, u, L]] of [
    [-0.95, 1.5, 30],
    [0.12, -1.5, 37],
    [0.95, -1.6, 29],
  ].entries()) {
    // prettier-ignore
    const ds = [[X - 3, Y]];
    for (let j = 1; j <= 30; j++) ds.push(doi(...ds.at(-1), g + u * (j / 30) ** 3 * 1.7, L / 30));
    const c = khuc(ds, kep(q * 1.5 - 0.5), dai);
    luc(m, c, (t) => (3 - i * 0.2) * (1 - t * 0.72) * (1 - q * 0.45), P, kep((1 - q) * 2));
    if (k < 6)
      for (let j = 7; j < c.length - 5; j += 8) {
        const [a, b] = [c[j], c[j + 1]];
        const h = atan2(b[1] - a[1], b[0] - a[0]) + (j % 2 ? 1 : -1) * 1.2;
        net(m, [a, doi(...a, h, 4.5)], (t) => 1.5 * (1 - t), [
          [0.3, P[1], 255],
          [0, P[3], 255],
        ]);
      }
  }
  if (k < 2) chop(m, X, Y, 11 + k * 3, 7, P, 0.1);
  for (let i = 0; i < 7; i++) {
    const g = toa(i, 7, 2.9);
    const [x, y] = doi(X, Y, g + q * 0.5, 7 + (17 + bam(i, 4) * 12) * ra(q));
    if (k > 2) manh(m, x, y, g + q * 6 + i, 4.6, 2.3, [P[1], P[1], P[2], P[3], P[4]], 255 * kep((1 - q) * 2.4)); // prettier-ignore
  }
}
/** Thuỷ: khối nước vỡ thành các lưỡi nước phóng tới, giọt bắn. */
function trungThuy(m, k, { X, Y, P }) {
  const q = k / 8;
  const n = moi(m.w, m.h);
  for (let i = 0; i < 7; i++) {
    const g = toa(i, 7, 2.5) + (bam(i, 5) - 0.5) * 0.2;
    const L =
      (i % 2 ? 31 : 20) * (0.9 + bam(i, 6) * 0.2) * [0.45, 0.85, 1, 1.08, 1.13, 1.16, 1.18, 1.2][k];
    const goc = kep((k - 2) / 6) * 0.82;
    const ds = cong(doi(X, Y, g, 1), doi(X, Y, g + (i % 2 ? 0.25 : -0.25), L * 0.55), doi(X, Y, g, L), null, 24); // prettier-ignore
    net(n, khuc(ds, goc, 1), (t) => (i % 2 ? 4 : 3.2) * sin(PI * (0.3 + t * 0.68)) ** 1.2 * (1 - q * 0.6), [[0.78, P[0], 255], [0.5, P[1], 255], [0.14, P[2], 255], [0, P[3], 255]]); // prettier-ignore
  }
  const o = moi(m.w, m.h);
  vien(o, n, P[4]);
  dan(m, o, kep((1 - q) * 2));
  if (k === 0) chop(m, X, Y, 13, 7, P, 0.3);
  for (let i = 0; i < 9; i++) {
    const g = toa(i, 9, 2.5);
    const [x, y] = doi(X, Y, g, 9 + (18 + bam(i, 7) * 10) * ra(q));
    if (k > 0) giotDoc(m, x, y, g, 2.5 * (1 - q * 0.6), P, 255 * kep((1 - q) * 2.2));
  }
}
/** Hoả: lửa phụt thành nón, rỗng ruột dần, tàn bay. */
function trungHoa(m, k, { X, Y, P }) {
  const q = k / 8;
  const R = [12, 23, 30, 33, 34, 34, 33, 31][k];
  m.to((u, v) => {
    const [a, b] = [u - X, v - Y];
    const r = hypot(a, b);
    const g = atan2(b, a);
    const luoi = 0.62 + 0.38 * abs(cos(g * 3.3 + bam(floor(g * 1.05 + 9), 8) * 2));
    const huong = max(0.3, cos(g * 0.62)) ** 1.3;
    const h = nhieu(a / 4.5 - k * 1.1, b / 4 + 9, 9);
    const d = r / (R * luoi * huong) + (h - 0.5) * 0.45;
    if (d > 1 || d < (q - 0.28) * 1.35 || h < (q - 0.45) * 1.3) return null;
    const s = d * 0.8 + q * 0.75;
    return [s < 0.34 ? P[0] : s < 0.62 ? P[1] : s < 0.96 ? P[2] : s < 1.25 ? P[3] : P[4], 255 * kep((1 - q) * 3)]; // prettier-ignore
  });
  if (k === 0) chop(m, X, Y, 15, 8, P, 0.2);
  for (let i = 0; i < 10; i++) {
    const g = toa(i, 10, 2.6) + sin(k * 0.8 + i) * 0.08;
    const [x, y] = doi(X, Y, g, 9 + (22 + bam(i, 10) * 11) * ra(q));
    if (k > 0) m.sao(x, y, q < 0.35 ? 2 : q < 0.7 ? 1 : 0, P[2], P[1], 255 * kep((1 - q) * 2));
  }
}
/** Thổ: tảng đá vỡ, mảnh to nhỏ văng tới trong bụi. */
function trungTho(m, k, { X, Y, P }) {
  const q = k / 8;
  for (let i = 0; i < 7; i++) {
    const g = toa(i, 7, 2.6);
    const [x, y] = doi(X, Y, g, 3 + (13 + bam(i, 11) * 12) * ra(q));
    bui(m, x, y, 4 + 5.5 * em(0, 0.6, q), 190 * (1 - q) ** 1.5, i);
  }
  if (k < 2) chop(m, X, Y, 12 + k * 4, 7, P, 0.5);
  for (let i = 0; i < 11; i++) {
    const g = toa(i, 11, 2.5) + (bam(i, 12) - 0.5) * 0.3;
    const [x, y] = doi(X, Y, g, 4 + (17 + bam(i, 13) * 17) * ra(q));
    hon(m, x, y, [5.2, 3, 2.2][i % 3] * (1 - q * 0.4), i + q * 6, 255 * kep((1 - q) * 2.4), [P[1], P[2], P[3], P[4]]); // prettier-ignore
  }
}
/** Phong: ba lưỡi gió xoắn nối đuôi xuyên tới, lớn dần, tơ gió xoáy quanh. */
function trungPhong(m, k, { X, Y, P }) {
  const q = k / 8;
  for (let i = 0; i < 4; i++) {
    const t = k - i * 0.9;
    if (t < 0) continue;
    const s = kep(t / 6);
    const x = X - 6 + i * 6 + s * 9;
    const R = 7 + i * 3.4 + s * 5;
    const g = (i % 2 ? 0.5 : -0.5) * (1 - s);
    luc(m, cung(x - R * 0.55, Y, R, R * 1.05, g - 1.05, g + 1.05, 30), (w) => (3.6 - s * 2.5) * sin(PI * (0.04 + w * 0.92)), P, kep((1 - s) * 1.8)); // prettier-ignore
  }
  for (let i = 0; i < 5; i++) {
    const g = toa(i, 5, 2.4);
    const r = 9 + 19 * ra(q);
    const c = Array.from({ length: 16 }, (_, j) => doi(X, Y, g + j * 0.035 * (i % 2 ? 1 : -1), r - 9 + j * 0.9)); // prettier-ignore
    if (k > 0) net(m, c, (t) => 1.3 * sin(PI * (0.1 + t * 0.8)), [[0.5, P[0], 255], [0, P[3], 220]], kep((1 - q) * 1.9)); // prettier-ignore
  }
  if (k === 0) chop(m, X, Y, 12, 6, P, 0.1);
}
/** Băng: chùm gai băng đâm tới, đứng một nhịp rồi nứt vỡ, sương toả. */
function trungBang(m, k, { X, Y, P }) {
  const q = k / 8;
  const moc = [0.4, 0.9, 1, 1, 1, 1, 1, 1][k];
  for (let i = 0; i < 5; i++) {
    const [x, y] = doi(X, Y, toa(i, 5, 2.4), 8 + 8 * q + i * 2);
    bui(m, x, y, 5 + q * 4, 120 * (1 - q), i, [P[0], P[1], P[2]]);
  }
  for (const [i, [g, L, r]] of [
    [-1.15, 16, 3],
    [1.1, 17, 3],
    [-0.6, 25, 3.8],
    [0.55, 24, 3.8],
    [0, 33, 4.8],
  ].entries()) {
    // prettier-ignore
    const a = 255 * kep((1 - q) * 2.3);
    if (k < 4) {
      const n = moi(m.w, m.h);
      const l = L * moc;
      const goc = doi(X, Y, g, 1);
      mang(
        n,
        [
          [...goc, 1],
          [...doi(...doi(...goc, g, l * 0.36), g + PI / 2, r), 1],
          [...doi(...goc, g, l), 1],
          [...doi(...doi(...goc, g, l * 0.36), g - PI / 2, r), 1],
        ],
        (u, v) => {
          // prettier-ignore
          const e = (u - X) * -sin(g) + (v - Y) * cos(g);
          return e < -0.9 ? P[0] : e < 0.5 ? P[1] : P[2];
        },
        null,
        255,
        0.8,
      );
      vien(m, n, P[4]);
      if (k === 3) net(m, [doi(X, Y, g - 0.1, l * 0.45), doi(X, Y, g + 0.12, l * 0.6)], () => 0.7, [[0, P[4], 255]]); // prettier-ignore
    } else
      for (let j = 0; j < 3; j++) {
        // gai gãy thành ba khúc trôi ra
        const [x, y] = doi(
          X,
          Y,
          g + (j - 1) * 0.13 * (k - 3),
          L * (0.3 + j * 0.3) + (k - 3) * (0.5 + j * 0.5),
        );
        manh(m, x, y, g + (k - 3) * 0.35 * (i % 2 ? 1 : -1) * j, 5.4 - j - q * 1.6, r * 0.6, [P[0], P[0], P[2], P[3], P[4]], a); // prettier-ignore
      }
  }
  if (k === 0) chop(m, X, Y, 12, 8, P, 0.2);
  if (k > 1) for (let i = 0; i < 4; i++) m.sao(...doi(X, Y, toa(i, 4, 2) + sin(k) * 0.2, 20 + q * 9 - i * 2), 1, P[1], P[0], 255 * kep((1 - q) * 2)); // prettier-ignore
}
/** Âm: khói tím bung thành các tay khói cuộn móc, lõi đen, đốm hồn. */
function trungAm(m, k, { X, Y, P }) {
  const q = k / 8;
  for (const [i, [g, u, L]] of [
    [-1, -1.7, 21],
    [-0.35, 1.8, 28],
    [0.3, -1.9, 29],
    [0.95, 1.7, 22],
  ].entries()) {
    // prettier-ignore
    const ds = [[X, Y]];
    const l = L * [0.4, 0.8, 1, 1.08, 1.14, 1.18, 1.2, 1.2][k];
    for (let j = 1; j <= 34; j++) ds.push(doi(...ds.at(-1), g + u * (j / 34) ** 2.2 * (1.6 + q), l / 34)); // prettier-ignore
    const c = khuc(ds, kep(q * 1.25 - 0.3), 1);
    if (k < 4) quang(m, c, (t) => 5 * (1 - t * 0.5), P[2], 70);
    net(m, c, (t) => (4.6 - q * 2.6) * sin(PI * (0.2 + t * 0.75)) * (i % 2 ? 1 : 0.85), [[0.68, P[1], 255], [0.4, P[2], 255], [0.14, P[3], 250], [0, P[4], 235]], kep((1 - q) * 1.9)); // prettier-ignore
  }
  if (k < 5) {
    const r = [7, 9, 8, 6, 3.5][k];
    m.to((u, v) => {
      const d = hypot(u - X - 1, v - Y) / r + (nhieu(u / 3, v / 3 + k, 14) - 0.5) * 0.5;
      return d > 1 ? null : [d < 0.6 ? P[4] : d < 0.82 ? P[3] : P[1], 250];
    });
  }
  if (k === 0) chop(m, X, Y, 14, 7, P, 0.4);
  for (let i = 0; i < 6; i++) {
    const g = toa(i, 6, 2.8) + sin(k * 0.7 + i * 2) * 0.12;
    const [x, y] = doi(X, Y, g, 9 + (16 + bam(i, 15) * 8) * ra(q));
    const a = 255 * kep((1 - q) * 2);
    if (k > 0) net(m, [doi(x, y, g + PI - 0.5, 6 * (1 - q * 0.4)), doi(x, y, g + PI, 3), [x, y]], (t) => 0.4 + 2 * t * (1 - q * 0.4), [[0.66, P[0], a], [0.3, P[1], a], [0, P[3], a]]); // prettier-ignore
  }
}

/** Khuôn chung của tám hệ. */
export const TRUNG_HE = { w: 48, h: 58, neo: [12, 29], khung: 8, ms: 45, thap: [0, 2, 4, 6] };
/** Thứ tự như DQ-01..08. */
export const VE_TRUNG = { kim: trungKim, moc: trungMoc, thuy: trungThuy, hoa: trungHoa, tho: trungTho, phong: trungPhong, bang: trungBang, am: trungAm }; // prettier-ignore
export function veTrung(he, k) {
  const m = moi(TRUNG_HE.w, TRUNG_HE.h);
  const [X, Y] = TRUNG_HE.neo;
  VE_TRUNG[he](m, k, { X, Y, P: MAU[he] });
  return m;
}
