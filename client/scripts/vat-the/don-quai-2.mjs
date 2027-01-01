// ĐÒN QUÁI THƯỜNG, bộ vẽ lại (QUYET_DINH_M3 mục 139): sáu bộ ĐÃ DUYỆT (mục 144). `dong-goi-don-quai.mjs` xuất cả sáu vào game. Mỗi bộ đủ ba nhịp: vận / ra đòn có hướng, trúng đòn có mảnh vụn, dư chấn rồi tan.
// Vẽ hướng sang phải. `xoay` = hình quay theo hướng đánh; đòn nằm trên MẶT ĐẤT (giáng, vũng độc, nổ lửa) không quay, chỉ đặt vào chỗ trúng.
// Hình không nói dối: đòn gần không có điểm nào vượt `tam` = tầm đánh của loài + bán kính người; đầu đạn gói trong bán kính trúng của máy chủ.
import { bam, cong, cung, doi, em, kep, khuc, mang, net, nhieu } from "../hieu-ung/but.mjs";
import { moi, TAU, vien } from "./vt-but.mjs";

const { PI, sin, cos, abs, max, min, hypot, atan2, floor, round } = Math;
/** Bảng màu [lõi, sáng, chính, sẫm, viền]. */
export const MAU = {
  kim: [0xffffff, 0xfff0a8, 0xf0b840, 0xa06420, 0x3a2010],
  none: [0xffffff, 0xffe0c8, 0xff7a50, 0xb02c20, 0x3c0c10],
  tho: [0xfff8e0, 0xf4d08a, 0xc88a48, 0x7c4c24, 0x2c180c],
  moc: [0xf8ffe0, 0xc8f080, 0x70b848, 0x386c28, 0x14300c],
  thuy: [0xffffff, 0xc0ecff, 0x50a8f0, 0x2058b0, 0x0c1c48],
  hoa: [0xfffbe0, 0xffe070, 0xff9030, 0xd83818, 0x581008],
  bang: [0xffffff, 0xd8f8ff, 0x8cd8f0, 0x4484b8, 0x142c50],
  phong: [0xffffff, 0xe0fff0, 0x90e0c0, 0x3c8c84, 0x123c40],
  am: [0xfff0ff, 0xe8a8ff, 0xa850e0, 0x602098, 0x240838],
  doc: [0xf6ffe0, 0xb8f890, 0x4cc878, 0x1c7c68, 0x0c303c],
  tim: [0xfff0ff, 0xe8a8ff, 0xa850e0, 0x602098, 0x240838],
};
const DAT = [0xe8d0a8, 0xb89468, 0x7c5c3c, 0x443020];
const KHOI = [0xfff4e0, 0xe4d4bc, 0xb8a48c];

/** Nét lực: viền tối, thân hai sắc, lõi sáng; `mo` độ đục. */
export const luc = (m, ds, rong, P, mo = 1) =>
  net(m, ds, rong, [[0.72, P[0], 255], [0.46, P[1], 255], [0.22, P[2], 255], [0.07, P[3], 255], [0, P[4], 235]], mo); // prettier-ignore
/** Quầng mờ quanh một nét: ánh sáng hắt ra không khí. */
export const quang = (m, ds, rong, c, a = 70) => net(m, ds, rong, [[0.45, c, a], [0, c, a * 0.45]]); // prettier-ignore
/** Mảnh vụn nhọn bay theo `g`. */
export const manh = (m, x, y, g, L, r, P, a = 255) =>
  mang(
    m,
    [[...doi(x, y, g, L), 1], doi(x, y, g + PI / 2, r), [...doi(x, y, g + PI, L * 0.6), 1], doi(x, y, g - PI / 2, r)],
    (u, v) => ((u - x) * -sin(g) + (v - y) * cos(g) > 0 ? P[2] : P[0]),
    P[4],
    a,
    0.8,
  ); // prettier-ignore
/** Cụm khói / bụi tròn mép gồ ghề, sáng ở trên. */
export const bui = (m, x, y, r, a, hat, C = KHOI) =>
  m.to((u, v) => {
    const h = nhieu(u / 2.6 + hat * 9, v / 2.6, hat);
    const d = hypot(u - x, (v - y) * 1.15) / r + (h - 0.5) * 0.5;
    if (d > 1) return null;
    return [(v - y) / r + h * 0.7 < 0.05 ? C[0] : d < 0.72 ? C[1] : C[2], a * (d > 0.8 ? 0.6 : 1)];
  });
/** Hòn đá bay. */
export const hon = (m, x, y, r, g, a = 255, C = DAT) =>
  mang(
    m,
    [0, 1, 2, 3, 4].map((i) => [...doi(x, y, g + (i * TAU) / 5, r * (0.8 + 0.35 * bam(i, 5))), 1]),
    (u, v) => ((v - y) + (u - x) * 0.6 < -r * 0.15 ? C[0] : v - y < r * 0.35 ? C[1] : C[2]),
    r > 1.6 ? C[3] : null,
    a,
    0.8,
  ); // prettier-ignore
/** Chớp trúng đòn: sao nhọn lệch cánh, không đối xứng. */
export const chop = (m, x, y, R, n, P, g0 = 0.3, a = 255) =>
  m.to((u, v) => {
    const g = atan2(v - y, u - x);
    const i = floor((((g - g0) / TAU + 2) % 1) * n);
    const t = (((g - g0) / TAU + 2) % 1) * n - i - 0.5;
    const L = R * (0.55 + 0.45 * bam(i, 17));
    const d = hypot(u - x, v - y) / (L * (0.34 + 0.66 * (1 - abs(t) * 2) ** 2.2));
    return d > 1 ? null : [d < 0.5 ? P[0] : d < 0.78 ? P[1] : P[2], a];
  });
/** Giọt độc: đầu tròn, đuôi nhọn ngược hướng bay. */
export const giotDoc = (m, x, y, g, r, P, a = 255) =>
  net(m, [doi(x, y, g + PI, r * 2.8), [x, y]], (t) => 0.4 + t * t * r, [[0.7, P[0], a], [0.4, P[2], a], [0, P[4], a]]); // prettier-ignore

/** Nhiễu lặp lại sau `n` ô theo chiều ngang: lửa cuộn khép vòng. */
function nhieuVong(x, y, n, hat) {
  const xi = floor(x);
  const yi = floor(y);
  const mem = (t) => t * t * (3 - 2 * t);
  const [u, v] = [mem(x - xi), mem(y - yi)];
  const g = (i, j) => bam((((xi + i) % n) + n) % n, yi + j, hat);
  return (g(0, 0) * (1 - u) + g(1, 0) * u) * (1 - v) + (g(0, 1) * (1 - u) + g(1, 1) * u) * v;
}

// ---- HỔ CÀO: ba móng xé toạc không khí, mép vết toác ra rồi vỡ vụn
function hoCao(m, k, { X, Y, P }) {
  const sx = X + 25;
  // ba đường rách chéo so le, hơi khum, mép răng cưa
  const duong = (i) => {
    const h = [19, 22, 17][i];
    const x = sx + (i - 1) * 10;
    const y = Y + (i - 1) * -1.5;
    return cong([x + 6, y - h], [x + 9, y - h * 0.1], [x - 7, y + h], null, 60).map(([u, v], j) => [
      u + (bam(floor(j / 5), i, 81) - 0.5) * 2.2,
      v,
    ]);
  };
  if (k === 0) {
    // vận: khí tụ ở ba móng vung trên cao
    for (let i = 0; i < 3; i++) {
      const ds = khuc(duong(i), 0, 0.24);
      quang(m, ds, (t) => 2 + 4 * t, P[2], 90);
      luc(m, ds, (t) => 0.5 + 2.4 * t, P);
      m.sao(...ds.at(-1), 2, P[1], P[0]);
    }
    return;
  }
  const dau = [0, 0.72, 1, 1, 1, 1, 1, 1][k];
  const duoi = [0, 0, 0, 0.04, 0.12, 0.26, 0.46, 0.66][k];
  const day = [0, 3.7, 4.2, 4, 3.4, 2.7, 2, 1.3][k];
  for (let i = 0; i < 3; i++) {
    const ds = khuc(duong(i), duoi + i * 0.04, dau - (k === 1 ? (2 - i) * 0.1 : 0));
    const r = (t) => day * sin(PI * (0.06 + t * 0.88)) ** 0.7 * (i === 1 ? 1.15 : 0.92);
    if (k < 5) quang(m, ds, (t) => r(t) + 4, P[2], [0, 90, 110, 75, 40][k]);
    luc(m, ds, r, P, k > 5 ? 0.75 : 1);
    // vết toác: ruột tối mở ra giữa lưỡi sáng
    if (k > 2 && k < 7)
      net(m, khuc(ds, 0.1, 0.92), (t) => min(1.9, (k - 1.8) * 0.55) * sin(PI * t), [
        [0, P[3], 255],
      ]);
  }
  if (k === 2) chop(m, sx + 3, Y + 1, 16, 8, P, 0.5);
  if (k > 1) {
    // mảnh khí vỡ: ít, văng ra NGOÀI hai vệt rìa để ba móng vẫn đọc rõ
    const q = (k - 2) / 5;
    for (let i = 0; i < 6; i++) {
      const [u, v] = duong(i % 2 ? 2 : 0)[10 + i * 8];
      const g = (i % 2 ? 0.2 : 2.9) + (bam(i, 3) - 0.5) * 0.9;
      const L = 6 + (7 + bam(i, 4) * 7) * em(0, 0.9, q);
      const [x, y] = doi(u, v, g, L);
      const a = 255 * kep((1 - q) * 2.2);
      net(
        m,
        [doi(x, y, g + PI, 5.5 * (1 - q * 0.6)), [x, y]],
        (t) => 0.5 + 1.2 * t * (1 - q * 0.5),
        [
          [0.5, P[0], a],
          [0, P[2], a],
        ],
      );
      if (i % 3 === 0) m.sao(x, y, q < 0.5 ? 2 : 1, P[1], P[0], a);
    }
  }
}

// ---- SÓI LAO: bụi cuộn hai bên đường chạy, gió xé, cào đất; con sói mờ do game vẽ bằng chính hình của nó
// Cả dải dài 280 px mà vẽ thành khung thì nặng khoảng 1 MB, quá trần của kho đòn quái. Nên chỉ có vài MẢNH nhỏ, lúc chạy xếp theo `xepLao`: nhẹ, và đường lao bị tường chặn thì ngắn lại theo.
export const LAO = { dai: 280, rong: 56 };
/** Mỗi mảnh: ô `w` x `h`, tâm `neo`, `khung` hình. Cụm bụi có hai cỡ. */
export const LAO_MANH = {
  bui_to: { w: 32, h: 30, neo: [17, 17], khung: 8, ve: (m, k, c) => manhBui(m, k, c, 1.15) },
  bui_nho: { w: 20, h: 22, neo: [11, 13], khung: 8, ve: (m, k, c) => manhBui(m, k, c, 0.62) },
  gio: { w: 122, h: 42, neo: [119, 21], khung: 1, ve: manhGio },
  cao: { w: 26, h: 9, neo: [1, 4], khung: 1, ve: manhCao },
};
function manhBui(m, k, { X, Y }, co) {
  const q = k / 8;
  bui(
    m,
    X - q * 2,
    Y - q * 2,
    (3.4 + 8 * em(0, 0.7, q)) * co,
    225 * (1 - q) ** 0.8,
    co > 1 ? 1 : 3,
  );
  if (co < 1 && q < 0.6)
    hon(m, X - 2 - q * 7, Y - 2 - 24 * co * q * (1 - q * 1.5), 1.4 + co, q * 9);
}
function manhGio(m, _k, { X, Y, P }) {
  for (let i = 0; i < 7; i++) {
    const y = Y - 17 + i * 5.6;
    const ds = [
      [X - 112 + bam(i, 9) * 50, y],
      [X - 2 - abs(i - 3) * 9, y],
    ];
    quang(m, ds, (t) => 3.4 * t, P[2], 70);
    net(m, ds, (t) => (i % 2 ? 1 : 1.8) * t, [
      [0.5, P[0], 255],
      [0.15, P[1], 235],
      [0, P[3], 150],
    ]);
  }
}
function manhCao(m, _k, { X, Y }) {
  for (let i = 0; i < 3; i++)
    net(
      m,
      [
        [X + i * 3, Y - 2 + i * 2.6],
        [X + 15 + i * 3 + bam(i, 4) * 5, Y - 3 + i * 2.6],
      ],
      (t) => 1.1 * sin(PI * (0.1 + 0.85 * t)),
      [[0, DAT[3], 170]],
    );
}
/** Chỗ đặt từng mảnh sau `ms` kể từ lúc lao, trên đường dài `dai` px (toạ độ tính từ chỗ bắt đầu, hướng lao là +x): `[{ manh, k, x, y, mo }]`, xếp từ dưới lên; `cat` = số cột bên trái phải che (gió không thò ra sau vạch xuất phát). */
export function xepLao(ms, dai = LAO.dai) {
  const k = ms / 50;
  const ra = [];
  const dau = em(0, 3.2, k + 0.6) * dai; // đầu sóng tới cuối đường sau khoảng 130 ms
  for (let j = 0; j < 7; j++) {
    const x = 10 + j * 38 + bam(j, 2) * 12;
    if (x + 24 <= dau && k < 12)
      ra.push({ manh: "cao", k: 0, x, y: j % 2 ? 15 : 5, mo: kep((12 - k) / 6) });
  }
  for (let i = 0; i < 24; i++) {
    const x = 12 + (i / 23) * (LAO.dai - 30) + bam(i, 5) * 9;
    const t = k - (x / dai) * 3.2;
    if (x > dai - 6 || t < 0 || t >= 8) continue;
    ra.push({
      manh: bam(i, 6) > 0.45 ? "bui_to" : "bui_nho",
      k: floor(t),
      x: x - t,
      y: 9 + (bam(i, 7) - 0.45) * 18 - t * 0.7,
      mo: 1,
    });
  }
  if (k < 6 && dau > 20)
    ra.push({
      manh: "gio",
      k: 0,
      x: min(dai - 8, dau),
      y: -2,
      cat: max(0, LAO_MANH.gio.neo[0] - min(dai - 8, dau)),
      mo: [0.7, 1, 1, 1, 0.6, 0.35][floor(k)],
    });
  return ra;
}
function soiLao(m, k, { X, Y, P, thap }) {
  for (const o of xepLao(k * 50)) {
    if (thap && !LAO_THAP.includes(o.manh)) continue;
    const p = LAO_MANH[o.manh];
    const n = moi(p.w, p.h);
    p.ve(n, o.k, { X: p.neo[0], Y: p.neo[1], P });
    const [x0, y0] = [round(X + o.x - p.neo[0]), round(Y + o.y - p.neo[1])];
    for (let y = 0; y < p.h; y++)
      for (let x = 0; x < p.w; x++) {
        const i = (y * p.w + x) * 4;
        const a = n.data[i + 3];
        if (a && x >= (o.cat ?? 0))
          m.phu(x0 + x, y0 + y, (n.data[i] << 16) | (n.data[i + 1] << 8) | n.data[i + 2], a * o.mo);
      }
  }
}
/** Hàm sói bản lề ở phía sau, há rồi táp sập vào người trúng: chỉ hiện khi máy chủ báo trúng, không táp vào chỗ trống. */
function soiTap(m, c, { X, Y, P }) {
  const [hx, hy] = [X - 26, Y];
  const ha = [0.46, 0.2, 0.1, 0.12, 0.2, 0.34, 0.5][c];
  const mo = [1, 1, 1, 0.95, 0.7, 0.45, 0.22][c];
  if (c === 1) chop(m, hx + 28, hy, 24, 10, P, 0.1);
  // hai hàm vẽ riêng rồi viền tối cả khối: nền cỏ sáng nuốt mất viền trắng
  const n = moi(m.w, m.h);
  for (const s of [-1, 1]) {
    const g = s * ha;
    const L = s < 0 ? 44 : 38;
    const goc = [hx, hy + s * 3];
    const ds = cong(
      goc,
      doi(...doi(...goc, g, L * 0.5), g + (s * PI) / 2, 11),
      doi(...goc, g, L),
      null,
      40,
    );
    quang(m, ds, () => 6, P[2], 70 * mo);
    luc(n, ds, (t) => 3.6 * sin(PI * (0.12 + t * 0.8)) ** 0.6, P);
    // răng: nanh dài gần mũi, răng hàm ngắn dần về sau
    [0.34, 0.5, 0.64, 0.82, 0.94].forEach((t, i) => {
      const [u, v] = ds[round(t * 40)];
      const R = [5, 6, 7, 14, 6][i];
      const h = g - (s * PI) / 2;
      mang(
        n,
        [
          [...doi(u, v, g, 2.7), 1],
          [...doi(...doi(u, v, h, R), g, -1.5), 1],
          [...doi(u, v, g, -2.7), 1],
        ],
        (a) => (a < u ? P[0] : P[1]),
        null,
        255,
        0.8,
      );
    });
  }
  const o = moi(m.w, m.h);
  vien(o, n, P[4]);
  for (let i = 0; i < o.data.length; i += 4)
    if (o.data[i + 3])
      m.phu((i / 4) % m.w, floor(i / 4 / m.w), (o.data[i] << 16) | (o.data[i + 1] << 8) | o.data[i + 2], o.data[i + 3] * mo); // prettier-ignore
  if (c > 0)
    for (let i = 0; i < 10; i++) {
      const q = (c - 1) / 6;
      const g = -1.5 + i * 0.33;
      const [u, v] = doi(hx + 26, hy, g, 8 + 15 * em(0, 0.8, q));
      const a = 255 * kep((1 - q) * 2);
      net(m, [doi(u, v, g + PI, 6 * (1 - q * 0.6)), [u, v]], (t) => 0.5 + 1.3 * t, [
        [0.5, P[0], a],
        [0, P[2], a],
      ]);
    }
}

// ---- RẮN PHUN ĐỘC: cục nọc sủi kéo dây nhớt; trúng thì toé vương miện, đọng vũng sủi bọt rồi bốc hơi
function docBay(m, k, { X, Y, P }) {
  const g = (k / 8) * TAU;
  quang(m, [[X - 16, Y], [X, Y]], (t) => 4 + 6 * t, P[2], 75); // prettier-ignore
  for (const [lech, bien, L, r] of [
    [0, 2.6, 32, 4.6],
    [2.6, 7, 25, 1.5],
  ])
    // prettier-ignore
    luc(
      m,
      Array.from({ length: 25 }, (_, i) => {
        const t = 1 - i / 24;
        return [X - 2 - t * L, Y + sin(t * 6 - g + lech) * bien * t];
      }),
      (t) => 0.5 + r * t * t,
      P,
    );
  for (let i = 0; i < 5; i++) {
    const t = (bam(i, 12) + k / 8) % 1;
    giotDoc(
      m,
      X - 8 - t * 28,
      Y + (bam(i, 13) - 0.5) * 11 + t * t * 4,
      0,
      1.9 - t * 0.8,
      P,
      255 * kep((1 - t) * 2.4),
    );
  }
  const n = moi(m.w, m.h);
  n.to((x, y) => {
    const [u, v] = [x - X, y - Y];
    const a = atan2(v, u);
    const d = hypot(u, v) / (5.5 + 0.5 * sin(a * 3 + g));
    if (d > 1) return null;
    const s = d + (u * 0.5 + v * 0.8) / 11;
    return [s < 0.18 ? P[0] : s < 0.62 ? P[1] : s < 1.05 ? P[2] : P[3], 255];
  });
  for (const i of [0, 1]) {
    // bọt sủi trong cục nọc
    const [u, v] = doi(X - 0.5, Y + 0.5, g * (i ? 1 : -1) + i * 2, 2.5);
    n.phu(u, v, P[3]);
    n.phu(u - 1, v - 1, P[0]);
  }
  vien(m, n, P[4]);
}
function docTrung(m, k, { X, Y, P }) {
  const q = k / 9;
  const R = [7, 13, 17, 18, 18, 17.5, 16.5, 14, 10][k];
  const can = [1, 1, 1, 1, 0.95, 0.9, 0.8, 0.62, 0.4][k];
  const y0 = Y + 6;
  // vũng: dẹt trên đất, mép chảy thuỳ, sáng viền trên trái
  m.to((x, y) => {
    const [u, v] = [(x - X) / R, (y - y0) / (R * 0.4)];
    const a = atan2(v, u);
    const d = hypot(u, v) / (0.84 + 0.13 * sin(a * 3 + 0.8) + 0.06 * sin(a * 5 + 2));
    if (d > 1) return null;
    // mặt nước phẳng: mép dưới sẫm, mép trên hắt sáng, vài vệt loang nằm ngang
    const loang = nhieu(x / 6 + k * 0.3, y / 2.4, 5);
    const c =
      d > 0.9
        ? v > -0.1
          ? P[4]
          : P[3]
        : d > 0.76 && v < 0
          ? P[1]
          : loang > 0.78
            ? P[1]
            : v > 0.45
              ? P[3]
              : P[2];
    return [c, 245 * can];
  });
  if (k < 4) {
    // vương miện nọc toé lên rồi rơi
    if (k === 0) chop(m, X, Y, 14, 8, P, 0.2);
    const cao = [6, 15, 17, 10][k];
    for (let i = 0; i < 7; i++) {
      const t = (i / 6 - 0.5) * 2;
      const x = X + t * (R * 0.72);
      const h = cao * (1 - t * t * 0.55) * (0.75 + bam(i, 21) * 0.4);
      luc(m, [[x * 0.9 + X * 0.1, y0 - (1 - t * t) * 1.5], [x + t * 4, y0 - h]], (u) => 2.9 * (1 - u * 0.72), P); // prettier-ignore
      m.phu(x + t * 5, y0 - h - 2, P[1]);
    }
  }
  if (k > 0 && k < 6)
    for (let i = 0; i < 9; i++) {
      const g = PI + (i + 0.5) * (PI / 9);
      const t = (k - 0.3) / 5;
      const [x, y] = [
        X + cos(g) * 24 * em(0, 1, t),
        y0 + sin(g) * 30 * t * (1 - t) * 2.2 + t * t * 5,
      ];
      giotDoc(
        m,
        x,
        y,
        atan2(-sin(g) * (2 * t - 1), cos(g)),
        2.2 - t * 0.7,
        P,
        255 * kep((1 - t) * 3),
      );
    }
  // bọt phồng lên rồi vỡ, hơi độc bốc
  if (k > 2)
    for (let i = 0; i < 4; i++) {
      const t = (bam(i, 31) + k * 0.28) % 1;
      const [x, y, r] = [
        X + (bam(i, 32) - 0.5) * R * 1.2,
        y0 - 1 + (bam(i, 33) - 0.5) * R * 0.4,
        1 + 2.4 * t,
      ];
      m.to((u, v) => {
        const d = hypot(u - x, v - y);
        return d > r ? null : [d > r - 0.9 ? P[1] : P[3], 255 * can];
      });
      bui(m, x + sin(k + i) * 2, y0 - 7 - t * 15, 2.5 + t * 3.4, 130 * (1 - t) * (1 - q * 0.5), i, [
        P[0],
        P[1],
        P[2],
      ]);
    }
}

// ---- HẠT CHÍCH: ngòi khí tím phóng ra từ đuôi con hạt, vồng qua đầu rồi bổ xuống như búa kim; nọc bắn và loang ở vết chích
// Không vẽ lại cái đuôi: hình con hạt đã có đuôi đang vung, vẽ thêm là thành hai đuôi.
function hatChich(m, k, { X, Y, tam }) {
  const N = MAU.tim;
  const dx = X + tam - 16;
  const ds = cong([X + 3, Y - 15], [X + 10, Y - 29], [dx - 3, Y - 28], [dx, Y], 70);
  const dau = [0.16, 0.5, 1, 1, 1][k];
  if (dau) {
    const duoi = [0, 0, 0.12, 0.46, 0.74][k];
    const c = khuc(ds, duoi, dau);
    quang(m, c, (t) => 3 + 5 * t, N[2], [60, 85, 105, 70, 40][k]);
    luc(m, c, (t) => 0.5 + [2.2, 3.4, 4.4, 3.2, 2][k] * t ** 0.9, N, k > 3 ? 0.75 : 1);
    if (k < 4) {
      // ngòi: bầu nọc và mũi kim theo hướng đang bay
      const [a, b] = [c.at(-5), c.at(-1)];
      const g = atan2(b[1] - a[1], b[0] - a[0]);
      const [u, v] = k < 2 ? b : doi(...b, g, -7);
      const n = moi(m.w, m.h);
      n.to((x, y) => {
        const d = hypot(x - u, y - v) / 5.8;
        return d > 1 ? null : [x + y < u + v - 2 ? N[0] : d < 0.55 ? N[1] : N[2], 255];
      });
      mang(
        n,
        [
          [...doi(u, v, g, 14), 1],
          doi(...doi(u, v, g, 2), g + PI / 2, 3.4),
          doi(...doi(u, v, g, 2), g - PI / 2, 3.4),
        ],
        (x, y) => ((x - u) * -sin(g) + (y - v) * cos(g) > 0 ? N[2] : N[0]),
      );
      vien(m, n, N[4]);
    }
  }
  if (k > 1) {
    // vết chích: đất lõm, vành nứt, nọc loang
    const q = (k - 2) / 5;
    const r = 7.5 + 7.5 * em(0, 0.6, q);
    const mo = kep((1 - q) * 1.9 + 0.1);
    m.to((x, y) => {
      const d =
        hypot((x - dx) / r, (y - Y - 1) / (r * 0.62)) + (nhieu(x / 2, y / 2, 8) - 0.5) * 0.3;
      return d > 1 ? null : [d < 0.34 ? N[4] : d < 0.62 ? N[3] : d < 0.85 ? N[2] : N[4], 245 * mo];
    });
    for (let i = 0; i < 9; i++) {
      const g = -PI + (i * PI) / 8 + (bam(i, 41) - 0.5) * 0.3;
      const t = kep(q * 1.15 + 0.12);
      const x = dx + cos(g) * 14.5 * t;
      const y = Y + sin(g) * 40 * t * (1 - t) * 1.5 + t * t * 6 - 1;
      if (i % 3) giotDoc(m, x, y, atan2(sin(g) * (1 - 2 * t), cos(g)), 3.4 - t * 1.2, N, 255 * mo);
      else hon(m, x, y, 2.2 - t * 0.6, t * 7 + i, 255 * mo);
    }
  }
  if (k === 2) chop(m, dx, Y, 15, 9, N, 0.2);
}

// ---- VƯỢN GIÁNG: bóng đè xuống, đất lún, vết nứt lan hết tầm, đá tảng bật lên, bụi cuộn vòng. Không quay theo hướng
function vuonGiang(m, k, { X, Y, P, R }) {
  const det = 0.6;
  if (k < 2) {
    // vận: bóng đè trên đất đậm và rộng dần, sỏi rung bật lên; cú bổ là hai tay của chính con vượn
    const r = [0.5, 0.88][k];
    m.to((u, v) => {
      const d = hypot((u - X) / (R * r), (v - Y) / (R * r * det));
      return d > 1 ? null : [0x140c08, (d < 0.62 ? 120 : 70) + k * 55];
    });
    for (let i = 0; i < 7; i++) {
      const g = (i * TAU) / 7 + 0.4;
      const d = R * (0.5 + bam(i, 58) * 0.35);
      hon(
        m,
        X + cos(g) * d,
        Y + sin(g) * d * det - 1 - k * (2 + bam(i, 59) * 4),
        1.5 + bam(i, 60),
        i + k,
      );
    }
    return;
  }
  const q = (k - 2) / 8;
  const mo = kep((1 - q) * 1.3);
  // hố lún
  m.to((u, v) => {
    const d =
      hypot((u - X) / (R * 0.5), (v - Y) / (R * 0.5 * det)) +
      (nhieu(u / 2.4, v / 2, 3) - 0.5) * 0.36;
    return d > 1 ? null : [v < Y - 1 && d > 0.5 ? DAT[3] : d < 0.6 ? 0x2a1c14 : DAT[2], 225 * mo];
  });
  // bụi cuộn
  for (let i = 0; i < 8; i++) {
    const g = (i * TAU) / 8 + 0.1;
    const r = R * (0.6 + 0.2 * em(0, 0.8, q));
    bui(
      m,
      X + cos(g) * r,
      Y + sin(g) * r * det - q * 7,
      4 + 5 * em(0, 0.6, q),
      (k < 5 ? 130 : 155) * (1 - q) ** 0.9,
      i % 5,
    );
  }
  // nứt toả: gãy khúc, có nhánh, ruột phát sáng rồi nguội
  for (let i = 0; i < 9; i++) {
    const g = (i * TAU) / 9 + (bam(i, 51) - 0.5) * 0.5;
    const L = R * (0.84 + bam(i, 52) * 0.14) * [0.7, 0.9, 1][min(2, k - 2)];
    let [x, y] = [X + cos(g) * R * 0.3, Y + sin(g) * R * 0.3 * det];
    const ds = [[x, y]];
    for (let j = 1; j <= 4; j++) {
      const e = (bam(i, j, 53) - 0.5) * 0.9;
      const r = R * 0.3 + ((L - R * 0.3) * j) / 4;
      if (r > R * 0.3) ds.push([X + cos(g + e * 0.3) * r, Y + sin(g + e * 0.3) * r * det]);
    }
    net(m, ds, (t) => 2.3 * (1 - t * 0.68), [[0.86, q < 0.3 ? P[1] : DAT[3], 255], [0, 0x24160e, 245]], mo); // prettier-ignore
    [x, y] = ds.at(2) ?? ds[0];
    const nh = [x + cos(g + 0.8) * L * 0.25, y + sin(g + 0.8) * L * 0.25 * det];
    if (hypot(nh[0] - X, nh[1] - Y) < R) net(m, [[x, y], nh], (t) => 1.3 * (1 - t * 0.6), [[0, 0x24160e, 240]], mo); // prettier-ignore
  }
  // vòng khí dẹt nở ra, đứt đoạn
  if (k < 6)
    for (let i = 0; i < 6; i++) {
      const g = i * 1.06 + 0.3;
      const r = R * [0.5, 0.74, 0.88, 0.95][k - 2];
      luc(m, cung(X, Y, r, r * det, g, g + 0.55 + bam(i, 54) * 0.35, 24), (t) => (2.6 - (k - 2) * 0.55) * sin(PI * (0.08 + t * 0.84)), P, k < 4 ? 1 : 0.7); // prettier-ignore
    }
  if (k === 2) chop(m, X, Y - 2, 24, 11, P, 0.35);
  // đá tảng bật lên rồi rơi
  for (let i = 0; i < 10; i++) {
    const g = (i * TAU) / 10 + 0.3;
    const t = kep(q * 1.25 + 0.1);
    const r = R * (0.25 + 0.55 * t) * (0.75 + bam(i, 55) * 0.3);
    const cao = (22 + bam(i, 56) * 16) * 4 * t * (1 - t);
    hon(
      m,
      X + cos(g) * r,
      Y + sin(g) * r * det - cao,
      4.4 - (i % 3) * 1.1 - t * 0.8,
      t * 6 + i,
      255 * mo,
    );
  }
}

// ---- HỒ BẮN HỎA: cầu lửa hồ ly kéo ba đuôi lửa; trúng thì bung cánh lửa, tàn bay, đất cháy xém
function hoaBay(m, k, { X, Y, P }) {
  const g = (k / 8) * TAU;
  quang(m, [[X - 22, Y], [X + 1, Y]], (t) => 4 + 8 * t, P[2], 80); // prettier-ignore
  for (const [s, L, r] of [
    [-1, 32, 3.4],
    [1, 32, 3.4],
    [0, 40, 4.6],
  ]) {
    // đuôi cáo: thon ở gốc, phồng giữa, chót trắng
    const ds = Array.from({ length: 33 }, (_, i) => {
      const t = i / 32;
      return [X - 2 - t * L, Y + s * 10 * t ** 1.5 + sin(t * 5.2 - g + s * 2.3) * 5 * t ** 1.2];
    });
    net(m, ds, (t) => r * (0.5 + 0.95 * sin(PI * t ** 1.15)) * (1 - t * 0.35), [[0.8, P[1], 255], [0.42, P[2], 255], [0.12, P[3], 250], [0, P[4], 215]]); // prettier-ignore
    net(m, khuc(ds, 0.74, 0.98), (t) => 1.9 * (1 - t), [
      [0.3, P[0], 255],
      [0, P[1], 240],
    ]);
  }
  for (let i = 0; i < 6; i++) {
    const t = (bam(i, 62) + k / 8) % 1;
    m.sao(
      X - 8 - t * 36,
      Y + (bam(i, 63) - 0.5) * 22 - t * 3,
      t < 0.4 ? 1 : 0,
      P[2],
      P[1],
      255 * kep((1 - t) * 2),
    );
  }
  const n = moi(m.w, m.h);
  n.to((x, y) => {
    const [u, v] = [x - X, y - Y];
    const d = hypot(u, v) / 6;
    if (d > 1) return null;
    const s = d + (nhieuVong(u / 2.5 + k, v / 2.5, 8, 7) - 0.5) * 0.7 - u * 0.03;
    return [s < 0.4 ? P[0] : s < 0.72 ? P[1] : P[2], 255];
  });
  vien(m, n, P[3]);
}
function hoaTrung(m, k, { X, Y, P }) {
  const q = k / 8;
  const y0 = Y + 5;
  // vết cháy xém trên đất
  m.to((u, v) => {
    const d = hypot((u - X) / 17, (v - y0) / 7.5) + (nhieu(u / 2.4, v / 2, 4) - 0.5) * 0.5;
    if (d > 1 || k < 1) return null;
    return [
      d < 0.55 && nhieu(u / 2 + k, v / 2, 6) > 0.62 && k < 7 ? P[2] : 0x281410,
      210 * kep((1 - q) * 2.6),
    ];
  });
  // cầu lửa nở: bảy cánh cong lệch cỡ, rỗng dần từ giữa, bốc lên
  const R = [9, 17, 21, 23, 23, 22, 20, 17][k];
  const len = [0, 1, 2, 4, 6, 9, 12, 15][k];
  m.to((u, v) => {
    const [a, b] = [u - X, (v - Y + len) / (k > 3 ? 1.15 : 1)];
    const g = atan2(b, a) + hypot(a, b) * 0.035;
    const i = floor(((g / TAU + 1) % 1) * 7);
    const t = (((g / TAU + 1) % 1) * 7 - i - 0.5) * 2;
    const canh = (0.72 + 0.28 * bam(i, 71)) * (0.62 + 0.38 * (1 - t * t));
    const h = nhieu(a / 4.2 + 9, b / 4.2 + k * 0.8, 9);
    const d = hypot(a, b) / (R * canh) + (h - 0.5) * 0.42;
    if (d > 1 || h < (q - 0.42) * 1.25 || d + h * 0.3 < (q - 0.4) * 1.1) return null;
    const s = d * 0.9 + q * 0.62;
    return [
      s < 0.36 ? P[0] : s < 0.66 ? P[1] : s < 0.98 ? P[2] : s < 1.28 ? P[3] : P[4],
      255 * kep((1 - q) * 3.4),
    ];
  });
  if (k === 0) chop(m, X, Y, 19, 9, P, 0.15);
  for (let i = 0; i < 12; i++) {
    const g = (i * TAU) / 12 + bam(i, 72) * 0.4;
    const r = 8 + 20 * em(0, 0.9, q) * (0.7 + bam(i, 73) * 0.4);
    const [x, y] = [X + cos(g) * r, Y + sin(g) * r * 0.85 - q * 9];
    if (i % 2 && q < 0.6) manh(m, x, y, g, 4.4 * (1 - q), 1.3, [P[0], P[1], P[2], P[3], P[3]]);
    else m.sao(x, y, q < 0.35 ? 2 : q < 0.7 ? 1 : 0, P[2], P[1], 255 * kep((1 - q) * 2));
  }
  if (k > 3) for (let i = 0; i < 4; i++) bui(m, X + (i - 1.5) * 8, Y - len - 7 - bam(i, 74) * 6, 3 + k * 0.5, 120 * (1 - q) + 15, i, [0x8a7468, 0x64524a, 0x443630]); // prettier-ignore
}

/**
 * Sáu bộ mẫu. `phan` = các đoạn hình: ô `w` x `h`, tâm `neo`, `khung` x `ms`, `lap`; `xoay` = quay theo hướng đánh; `tam` = trần tầm vẽ tính từ tâm quái (đòn gần).
 * `kieu`: `gan` đặt ở tâm quái, `dat` đặt ở chỗ đòn rơi, `duong` đặt ở đầu đường lao, `dan` ở đạn đang bay, `trung` ở chỗ đạn vỡ.
 */
export const MAU_DON = {
  "VQ-08": {
    ten: "Hổ cào", loai: "ho", he: "none",
    chu_thich: "ba móng xé toạc không khí, vết toác mở ra rồi vỡ vụn",
    phan: [{ ten: "cào", kieu: "gan", ve: hoCao, thap: [1, 2, 4, 6], w: 52, h: 58, neo: [1, 29], khung: 8, ms: 45, xoay: true, tam: 49 }],
  },
  "VQ-09": {
    ten: "Sói lao", loai: "lang", he: "none",
    chu_thich: "bụi cuộn theo đường lao, gió xé, đất bị cào, hàm sói táp vào người trúng; bóng mờ là chính hình con sói",
    phan: [
      { ten: "lao", kieu: "duong", ve: soiLao, w: 292, h: 72, neo: [8, 34], khung: 12, ms: 50, xoay: true },
      { ten: "táp trúng", kieu: "trung", ve: soiTap, thap: [0, 1, 5], w: 62, h: 76, neo: [33, 39], khung: 7, ms: 55, xoay: true },
    ],
  },
  "DQ-09": {
    ten: "Rắn phun độc", loai: "thanh_lan_xa", he: "doc",
    chu_thich: "cục nọc sủi bọt kéo dây nhớt; trúng thì toé lên, đọng vũng sủi rồi bốc hơi",
    phan: [
      { ten: "nọc bay", kieu: "dan", ve: docBay, thap: [0, 4], w: 56, h: 36, neo: [42, 18], khung: 8, ms: 55, lap: true, xoay: true },
      { ten: "trúng, đọng vũng", kieu: "trung", ve: docTrung, thap: [0, 2, 4, 7], w: 54, h: 48, neo: [27, 32], khung: 9, ms: 70 },
    ],
  },
  "VQ-10": {
    ten: "Hạt chích", loai: "sa_hat", he: "tho",
    chu_thich: "ngòi khí tím phóng từ đuôi, vồng qua đầu rồi bổ xuống, nọc bắn và loang ở vết chích",
    phan: [{ ten: "chích", kieu: "gan", ve: hatChich, thap: [1, 2, 4, 6], w: 56, h: 54, neo: [3, 41], khung: 8, ms: 50, xoay: true, tam: 49 }],
  },
  "VQ-11": {
    ten: "Vượn giáng", loai: "vien_tinh_anh", he: "kim",
    chu_thich: "bóng đè sập xuống, vết nứt lan hết tầm, đất lún và nứt, đá tảng bật lên, bụi cuộn vòng",
    phan: [{ ten: "giáng", kieu: "dat", ve: vuonGiang, thap: [1, 2, 4, 8], w: 62, h: 68, neo: [31, 48], khung: 10, ms: 50, R: 24, cach: 29, tam: 53 }],
  },
  "DQ-10": {
    ten: "Hồ bắn hỏa", loai: "huyen_ho", he: "hoa",
    chu_thich: "cầu lửa kéo ba đuôi cáo; trúng thì bung cánh lửa, tàn bay lên, đất cháy xém",
    phan: [
      { ten: "cầu lửa bay", kieu: "dan", ve: hoaBay, thap: [0, 4], w: 64, h: 44, neo: [50, 22], khung: 8, ms: 55, lap: true, xoay: true },
      { ten: "trúng, bung lửa", kieu: "trung", ve: hoaTrung, thap: [0, 2, 5, 6], w: 60, h: 64, neo: [30, 42], khung: 8, ms: 60 },
    ],
  },
}; // prettier-ignore

/**
 * Bậc đồ hoạ Thấp: chỉ nạp các khung `thap` của mỗi đoạn, mỗi khung đứng lâu hơn nên đòn vẫn bắt đầu và hết ĐÚNG lúc như bản đủ. Trả khung cần hiện thay cho khung `k`.
 * Đường lao thì bỏ cụm bụi to, chỉ giữ gió, vết cào và bụi nhỏ (`LAO_THAP`).
 */
export const khungThap = (p, k) => p.thap.findLast((f) => f <= k) ?? p.thap[0];
export const LAO_THAP = ["gio", "cao", "bui_nho"];
/** Bộ nhớ hình (byte) của một bộ; `thap` = ở bậc Thấp. */
export function boNho(bo, thap = false) {
  const o = (p, n) => p.w * p.h * n * 4;
  const lao = Object.entries(LAO_MANH).filter(([ten]) => !thap || LAO_THAP.includes(ten));
  return bo.phan.reduce(
    (t, p) =>
      t +
      (p.kieu === "duong"
        ? lao.reduce((a, [, m]) => a + o(m, m.khung), 0)
        : o(p, thap ? p.thap.length : p.khung)),
    0,
  );
}

/** Một khung của đoạn `p` trong bộ `ma`, tô theo hệ `he`. */
export function veMau(ma, p, k, thap = false, he = MAU_DON[ma].he) {
  const m = moi(p.w, p.h);
  const [X, Y] = p.neo;
  p.ve(m, k, { X, Y, tam: p.tam, R: p.R, P: MAU[he], thap });
  // đòn gần: xén phần lấn quá tầm đánh thật
  if (p.kieu === "gan")
    for (let y = 0; y < p.h; y++)
      for (let x = 0; x < p.w; x++)
        if (hypot(x + 0.5 - X, y + 0.5 - Y) > p.tam) m.data[(y * p.w + x) * 4 + 3] = 0;
  return m;
}
