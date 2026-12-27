// HIỆU ỨNG RIÊNG TỪNG CHIÊU, HỆ THỦY + HỎA (QUYET_DINH_M3 mục 96.2, #2380). Quy ước như `hu-kim.mjs`: mỗi chiêu một hàm vẽ, một bố cục,
// một nhịp, một bảng màu, lấy ý từ tên và mô tả chiêu trong `shared/`; cỡ khung theo TẦM THẬT, `neo` = chỗ người dùng, hướng PHẢI.
// HU-22 và HU-27 (cũng hệ Hỏa) là mẫu đầu, nằm ở `hu.mjs`.
import { bam, cong, cung, kep, Man, nhieu, Truong } from "./but.mjs";

const { PI, cos, sin, hypot, atan2, max, min, floor, abs } = Math;
const VANG = 0.618034; // tỉ lệ vàng: rải đều các chỉ số liên tiếp
const doi = (x, y, g, r) => [x + cos(g) * r, y + sin(g) * r];
/** Một nét thuôn đổ thẳng ra màn. */
const net = (m, ds, rong, bac, mo = 1, gia = undefined) => {
  if (ds.length > 1 && mo > 0) m.do(new Truong(m.w, m.h).net(ds, rong, gia), bac, mo);
};
/** Đoạn [a, b] (0..1) của một đường đã lấy mẫu. */
const khuc = (ds, a, b) =>
  ds.slice(floor(kep(a) * (ds.length - 1)), floor(kep(b) * (ds.length - 1)) + 1);
const LUA = { l: 0xfff8d8, v: 0xffd84c, c: 0xff8c20, d: 0xdc3c14, t: 0x7c1810 };

/** Điểm nằm trong đa giác. */
function trong(P, x, y) {
  let c = false;
  for (let i = 0, j = P.length - 1; i < P.length; j = i++)
    if (
      P[i][1] > y !== P[j][1] > y &&
      x < ((P[j][0] - P[i][0]) * (y - P[i][1])) / (P[j][1] - P[i][1]) + P[i][0]
    )
      c = !c;
  return c;
}

/** HU-19 Hồi Xuân: một giọt nước lớn tụ trên đầu, vỡ ra thành rèm nước chảy quanh người; vết thương khép lại, mầm xuân mọc quanh vũng. */
function hoiXuan(k) {
  const m = new Man(96, 124);
  const [ox, oy] = [48, 98];
  const N = { l: 0xffffff, s: 0xc8f8ff, g: 0x64ccec, t: 0x2878b8 };
  const dau = [0, 0.1, 0.5, 1, 1, 1, 1, 1][k]; // mép dưới rèm nước
  const duoi = [0, 0, 0, 0, 0.12, 0.42, 0.72, 1][k]; // mép trên (nước đã chảy hết)
  // vũng dưới chân + gợn
  if (k >= 2)
    for (let i = 0; i < 3; i++) {
      const r = 14 + ((i * 9 + k * 5) % 27);
      const mo = kep(1.2 - r / 42) * [0, 0, 0.5, 1, 1, 0.9, 0.6, 0.3][k];
      net(
        m,
        cung(ox, oy + 6, r, r * 0.34, 0, PI * 2),
        () => 1.1,
        [
          [0.6, N.s, 220],
          [0, N.g, 190],
        ],
        mo,
      );
    }
  // giọt lớn
  if (k < 2) {
    const [y, r] = [
      [17, 8],
      [25, 10],
    ][k];
    const T = new Truong(m.w, m.h).cham(ox, y, r, 1);
    if (k === 0)
      T.net(
        [
          [ox, y],
          [ox, y - 14],
        ],
        (t) => 7 * (1 - t) ** 1.3,
      );
    m.do(T, [
      [0.75, 0xa0e8ff, 235],
      [0.3, N.g, 235],
      [0, N.t, 235],
    ]);
    m.do(new Truong(m.w, m.h).cham(ox - 3, y - 2, 2.6, 1), [[0, N.l, 250]]);
    for (let i = 0; i < 10; i++) {
      const g = (i / 10) * PI * 2 + 0.3;
      net(
        m,
        [doi(ox, y, g, 20 - k * 4), doi(ox, y, g, 14 + k * 9)],
        (t) => 1.2 * t + 0.3,
        [[0, k ? N.s : N.g, 210]],
        abs(sin(g)) > 0.9 && k === 0 ? 0 : 1,
      );
    }
  }
  // rèm nước: các dải toả từ đỉnh, phình quanh người rồi đổ xuống vũng; giữa thân chỉ có tia mảnh
  if (dau)
    for (const [a, r, mo] of [
      [-0.3, 0.9, 0.5],
      [0.34, 0.9, 0.5],
      [-0.66, 1.7, 0.85],
      [0.7, 1.7, 0.85],
      [-0.86, 2.3, 1],
      [0.88, 2.3, 1],
      [-1.02, 2.8, 1],
      [1.02, 2.8, 1],
    ]) {
      const ds = Array.from({ length: 90 }, (_, i) => {
        const t = i / 89;
        return [
          ox + a * 33 * sin((PI / 2) * min(1, t * 1.9) ** 0.8) + sin(t * 9 + k * 1.9 + a * 7) * 1.1,
          24 + t * (oy + 14 - 9 * abs(a) - 24),
        ];
      });
      const d = khuc(ds, duoi, dau * (1 - (1 - abs(a)) * 0.1));
      if (d.length < 3) continue;
      net(
        m,
        d,
        (t) => r * (0.65 + 0.35 * sin(t * 14 - k * 2.4 + a * 5)) * min(1, (1 - t) * 9 + 0.5) + 0.4,
        [
          [0.72, N.s, 245],
          [0.35, N.g, 225],
          [0, N.t, 170],
        ],
        mo,
      );
      // vệt sáng trôi theo dòng
      for (let j = 0; j < 4; j++) {
        const q = (j * 0.27 + k * 0.13 + abs(a)) % 1;
        net(m, khuc(d, q, q + 0.09), () => 0.8, [[0, N.l, 255]], mo);
      }
    }
  // ba vết thương: khép dần khi nước chảy qua, thành vệt sáng rồi mất
  const ho = [1, 1, 0.9, 0.55, 0.25, 0, 0, 0][k];
  for (const [x, y, g] of [
    [-6, -44, 0.7],
    [7, -34, 2.5],
    [-2, -20, 0.5],
  ]) {
    const L = 5.5;
    const ds = [doi(ox + x, oy + y, g, -L), doi(ox + x, oy + y, g, L)];
    if (ho)
      net(m, ds, (t) => 0.5 + 2 * ho * sin(PI * t), [
        [0.6, 0xf04848, 255],
        [0, 0x8c1828, 235],
      ]);
    else if (k === 5)
      net(m, ds, (t) => 0.4 + 0.9 * sin(PI * t), [
        [0.4, N.l, 255],
        [0, 0xb8ffd0, 230],
      ]);
    if (k === 4 || k === 5) m.sao(ox + x + 3, oy + y - 3, 3, 0xb8ffd0, N.l, k === 4 ? 255 : 180);
  }
  // mầm xuân quanh vũng: hai lá, cuối cùng thành tro xanh bay lên
  if (k >= 4)
    for (let i = 0; i < 7; i++) {
      const g = (i / 7) * PI * 2 + 0.4;
      const [x, y] = [ox + cos(g) * 34, oy + 6 + sin(g) * 11];
      const c = [5, 9, 9, 6][k - 4] * (0.8 + bam(i, 3) * 0.4);
      const mo = [1, 1, 0.8, 0.4][k - 4];
      net(
        m,
        [
          [x, y],
          [x, y - c],
        ],
        () => 0.8,
        [[0, 0x3c9440, 255]],
        mo,
      );
      for (const h of [-1, 1])
        net(
          m,
          cong([x, y - c], [x + h * 3, y - c - 4], [x + h * 6, y - c - 1]),
          (t) => 1.9 * sin(PI * t) + 0.3,
          [
            [0.5, 0xb4f470, 255],
            [0, 0x4cb848, 255],
          ],
          mo,
        );
    }
  // tia nước bắn khi giọt vỡ / đổ xuống
  if (k >= 1 && k < 7)
    for (let i = 0; i < 14; i++) {
      const q = (i * VANG) % 1;
      const x = ox + (q - 0.5) * (k === 1 ? 52 : 78);
      const y = k === 1 ? 34 + (q - 0.5) ** 2 * 40 : oy + 2 - ((bam(i, 6) * 14 + k * 5) % 18);
      m.phu(x, y, N.l, 235);
      m.phu(x, y + 1, N.g, 220);
    }
  return m;
}

/** HU-20 Hủ Thủy Kình: SÓNG đầm thối dựng lên cuộn đầu, đổ sập xuống, để lại vũng rêu loang như vết bầm và bong bóng khí. */
function huThuyKinh(k) {
  const m = new Man(116, 156);
  const oy = 78;
  const ox = 4;
  const B = { v: 0x1c2010, t: 0x3c4420, g: 0x6c7430, s: 0xa0a448, b: 0xe0dc98, r: 0x54883c };
  const R = [16, 32, 48, 60, 66, 0, 0, 0][k]; // đầu sóng
  if (R) {
    const mo = k === 4 ? 0.85 : 1;
    const N = [0x10302c, 0x24544c, 0x3c7c64, 0x74a868, 0xf0f4d0];
    // màng nước loang trên đất sau sóng
    m.to((x, y) => {
      const g = atan2(y - oy, x - ox);
      const d = hypot(x - ox, (y - oy) * 1.05);
      if (abs(g) > 0.95 || d > R + 8 || d < 6) return null;
      const v = nhieu(g * 9, d / 9 - k * 1.5, 5);
      return v > 0.55 ? [v > 0.72 ? N[3] : N[2], (60 + d * 1.6) * mo] : null;
    });
    // ba ngọn sóng nối nhau thành hàng ngang quạt, ngọn sau (trên) nhỏ hơn; mỗi ngọn cuộn đầu về phía địch
    for (const [i, [g, c0]] of [
      [-0.72, 0.8],
      [0.02, 1.08],
      [0.7, 0.98],
    ].entries()) {
      const c = c0 * [0.5, 0.75, 0.98, 1.08, 0.8][k];
      const [x0, y0] = doi(ox, oy + 17, g, R * (i === 1 ? 1.02 : 0.98));
      const xep = k === 4 ? 0.62 : 1;
      const P = ([u, v]) => [x0 + u * c, y0 - v * c * xep];
      const lung = [
        ...cong([-44, -3], [-20, 0], [-16, 40], [4, 45]),
        ...cong([4, 45], [24, 47], [33, 32], [24, 21]).slice(1),
      ];
      const long = [
        ...cong([24, 21], [18, 13], [10, 20], [14, 27]),
        ...cong([14, 27], [2, 28], [-4, 4], [22, -3]).slice(1),
      ];
      const D = [...lung, ...long].map(P);
      m.to((x, y) => {
        if (!trong(D, x, y)) return null;
        // thớ nước chạy theo lưng sóng
        const [u, v] = [(x - x0) / c, (y0 - y) / (c * xep)];
        const t = sin(
          (u * 0.62 - v * 0.34 + (v * v) / 95) * 1.05 + i + nhieu(x / 8, y / 8, 6) * 2 - k,
        );
        const day = v < 3 + nhieu(x / 4, i, 8) * 4;
        return [day ? N[0] : t > 0.62 ? N[3] : t > -0.15 ? N[2] : N[1], 245 * mo];
      });
      // viền bọt dọc lưng trên và ngọn cuộn
      const mep = khuc(lung, 0.28, 1).map(P);
      net(
        m,
        mep,
        (t) => (0.7 + 1.9 * t) * c,
        [
          [0.4, N[4], 255],
          [0, 0xb4c890, 250],
        ],
        mo,
      );
      const T = new Truong(m.w, m.h);
      for (let j = 0; j < 15; j++) {
        const [x, y] = P(lung[floor((0.6 + ((j * VANG) % 1) * 0.4) * (lung.length - 1))]);
        T.cham(
          x + (bam(j, i, k) - 0.3) * 7 * c,
          y + (bam(j, i, k + 9) - 0.55) * 7 * c,
          (1.3 + bam(j, i) * 1.9) * c,
          1,
        );
      }
      // bọt chân sóng
      for (let j = 0; j < 13; j++)
        T.cham(...P([-38 + j * 5.2, -3 + bam(j, i, k) * 3]), (1.4 + bam(j, i, 4) * 1.6) * c, 0.8);
      m.do(
        T,
        [
          [0.35, N[4], 255],
          [0, 0xb4c890, 245],
        ],
        mo,
      );
    }
  }
  // sóng sập: vũng rêu loang, mép tung toé
  if (k >= 4) {
    const no = [0.45, 0.85, 1, 1][k - 4];
    const mo = [0.8, 0.95, 0.75, 0.34][k - 4];
    for (const [i, [x, dy, r0]] of [
      [30, -6, 9],
      [48, 16, 12],
      [52, -24, 11],
      [72, -4, 15],
      [70, 40, 10],
      [44, 46, 7],
      [80, -42, 10],
      [54, -52, 7],
      [92, 20, 9],
    ].entries()) {
      const y = oy + dy;
      const r = r0 * no;
      const T = new Truong(m.w, m.h).cham(x, y, r, 1);
      for (let j = 0; j < 9; j++) {
        const g = (j / 9) * PI * 2 + i;
        T.cham(...doi(x, y, g, r * 0.85), r * (0.24 + bam(i, j) * 0.3), 0.7);
      }
      T.nhan((a, b) => 0.5 + nhieu(a / 3.2, b / 3.2, 12) * 0.95);
      m.do(
        T,
        [
          [0.86, 0x7cb04c, 230],
          [0.6, B.r, 225],
          [0.34, 0x4c5828, 215],
          [0.16, 0x4c3454, 190],
        ],
        mo,
      );
    }
    // bong bóng khí phồng rồi vỡ
    for (let i = 0; i < 8; i++) {
      const x = 32 + ((i * VANG + 0.2) % 1) * 66;
      const y = oy + (((i * 0.43 + 0.1) % 1) - 0.5) * 88;
      const p = (k + i) % 3;
      if (p < 2) {
        net(m, cung(x, y, 2 + p * 1.7, 2 + p * 1.7, 0, PI * 2, 24), () => 0.8, [[0, B.b, 230]], mo);
        m.phu(x - 1, y - 1, 0xffffff, 240 * mo);
      } else for (const g of [0.5, 1.6, 2.7, 3.8, 5]) m.phu(...doi(x, y, g, 5), B.b, 220 * mo);
    }
  }
  // giọt bùn văng khi đổ
  if (k === 4 || k === 5)
    for (let i = 0; i < 22; i++) {
      const g = -1 + ((i * VANG) % 1) * 2;
      const r = (k === 4 ? 58 : 66) + bam(i, 9) * 26;
      const [x, y] = doi(4, oy, g, r);
      net(m, [doi(x, y, g, -4), [x, y]], (t) => 0.5 + t * 1.3, [
        [0.5, B.s, 245],
        [0, B.t, 235],
      ]);
    }
  return m;
}

/** HU-21 Âm Thi Độc Chưởng: ba CÁNH TAY XÁC tím bầm trồi lên từ vũng nước rửa xác, vồ lại; thịt thối từ trong ra, lộ xương rồi rã. */
function amThiDocChuong(k) {
  const m = new Man(120, 164);
  const [ox, oy] = [4, 82];
  const D = { v: 0x180c20, t: 0x3c2050, g: 0x6c3c84, s: 0xa070b0, b: 0xd8b4d0 };
  const X = { v: 0x403428, s: 0xe8e0c4, t: 0xa89c80 };
  const moc = [0.12, 0.45, 0.82, 1, 1, 1, 1, 0.94][k];
  const co = [0, 0, 0.1, 0.35, 1, 1, 0.9, 0.8][k]; // ngón co lại
  const thoi = [0, 0, 0, 0, 0.18, 0.5, 0.84, 1][k];
  const day = [64, 138];
  // vũng nước đen loang từ chỗ người dùng
  const V = new Truong(m.w, m.h);
  const rv = [0.8, 0.9, 1, 1, 1, 1, 0.85, 0.6][k];
  for (let i = -44; i <= 44; i += 2)
    V.cham(day[0] + i * rv, day[1], 12 * rv * Math.sqrt(max(0.05, 1 - (i / 48) ** 2)), 1);
  if (k < 3)
    V.net(cong([ox, oy + 6], [ox + 6, oy + 48], [day[0] - 30, day[1]]), (t) => 1.5 + t * 4);
  m.do(
    V,
    [
      [0.6, 0x120a1c, 225],
      [0.25, 0x2c1a40, 215],
      [0, 0x5c4878, 170],
    ],
    [1, 1, 1, 1, 1, 0.9, 0.65, 0.22][k],
  );
  for (const r of [16, 30])
    net(
      m,
      cung(day[0], day[1], (r + k) * rv, (r + k) * 0.22 * rv, 0.2, PI - 0.2),
      () => 0.8,
      [[0, 0x8c78a8, 190]],
      k === 7 ? 0.2 : 0.8,
    );
  // ba cánh tay, tay giữa vẽ sau cùng
  for (const [bx, by, tx, ty, h, c] of [
    [40, 136, 30, 62, -1, 0.85],
    [88, 136, 92, 62, 1, 0.86],
    [62, 142, 62, 42, 1, 1.08],
  ]) {
    const truc = cong([bx, by], [bx + (tx - bx) * 0.1 - h * 9, by - 34], [tx, ty]);
    const cotay = khuc(truc, 0, moc);
    const [x, y] = cotay.at(-1);
    const g = -PI / 2 + h * 0.12 + (tx - 64) * 0.006;
    const Q = (a, b) => [x + (-sin(g) * a + cos(g) * b) * c, y + (cos(g) * a + sin(g) * b) * c];
    const ngon = [
      [-7, 6, -14, 18, -18, 30],
      [-2.5, 9, -5, 24, -7, 37],
      [2.5, 9, 4, 24, 6, 36],
      [6.5, 6, 12, 19, 17, 29],
      [9, -3, 19, 4, 25, 15],
    ].map(([a, b, d, e, f, i]) => [
      Q(a * h, b),
      Q(d * h, e),
      Q((d + (f - d) * (1 - co * 0.5)) * h, e + (i - e) * (1 - co * 1.75)),
    ]);
    if (k === 0) {
      // chỉ mới thấy đầu ngón nhô khỏi mặt nước
      for (const a of [-8, -3, 2, 7])
        net(m, [Q(a, 0), Q(a, 6)], (t) => 2 - t * 0.6, [
          [0.4, D.g, 255],
          [0, D.t, 255],
        ]);
      continue;
    }
    // xương ở dưới: chỉ lộ ra khi thịt thủng
    if (thoi > 0) {
      const mo = k === 7 ? 0.4 : 1;
      const xuong = [
        [0.5, X.s, 255],
        [0.18, X.t, 255],
        [0, X.v, 255],
      ];
      net(
        m,
        cotay.map(([a, b]) => [a - 2.6 * c, b]),
        () => 1.8 * c,
        xuong,
        mo,
      );
      net(
        m,
        cotay.map(([a, b]) => [a + 2.6 * c, b]),
        () => 1.7 * c,
        xuong,
        mo,
      );
      const T = new Truong(m.w, m.h);
      for (const [a, b, d] of ngon) {
        T.net([Q(0, -2), a], () => 1.3 * c).net([a, b, d], () => 1.4 * c);
        for (const p of [a, b]) T.cham(...p, 2.3 * c, 1);
      }
      if (k === 7) T.nhan((a, b) => (nhieu(a / 4, b / 4, 21) > 0.5 ? 1 : 0));
      m.do(T, xuong, mo);
    }
    if (thoi < 1) {
      const T = new Truong(m.w, m.h);
      T.net(cotay, (t) => (8.2 - 2.4 * t + 0.8 * sin(t * 8)) * c);
      T.net([Q(-1, -4), Q(0, 7)], () => 9.4 * c);
      for (const n of ngon) T.net(n, (t) => (3.7 - 1.2 * t + (abs(t - 0.5) < 0.09 ? 0.6 : 0)) * c);
      m.to((px, py) => {
        const f = T.f[floor(py) * m.w + floor(px)];
        if (f <= 0) return null;
        if (thoi) {
          const lo = nhieu(px / 6, py / 6, 31) * 0.72 + nhieu(px / 2.4, py / 2.4, 32) * 0.28;
          if (lo < thoi) return null;
          if (lo < thoi + 0.07) return [0x90b83c, 255]; // mép thịt rữa
        }
        if (f < 0.26) return [D.v, 255];
        const sang = f + (nhieu(px / 4, py / 5, 33) - 0.5) * 0.8 - (px - x) * 0.022;
        return [sang > 1.12 ? D.b : sang > 0.82 ? D.s : sang > 0.5 ? D.g : D.t, 255];
      });
      // móng đen dài
      if (k < 6)
        for (const [, b, d] of ngon) {
          const gg = atan2(d[1] - b[1], d[0] - b[0]);
          net(m, [d, doi(...d, gg, 6 * c)], (t) => 1.9 * (1 - t) + 0.3, [[0, D.v, 255]]);
        }
    }
    // nước nhỏ giọt từ khuỷu
    if (k >= 1 && k < 5)
      for (let i = 0; i < 3; i++) {
        const [a, b] = cotay[floor((0.3 + i * 0.25) * (cotay.length - 1))];
        net(
          m,
          [
            [a + h * 8 * c, b],
            [a + h * 8 * c, b + 4 + ((k * 4 + i * 5) % 9)],
          ],
          (t) => 0.7 + t * 0.8,
          [[0, 0x8c78c8, 220]],
        );
      }
  }
  // ma trơi lục lam lập loè trên mặt nước
  if (k >= 1)
    for (let i = 0; i < 5; i++) {
      const x = [24, 48, 78, 106, 14][i];
      const y = 128 - ((k * 7 + i * 9) % 26) + (i % 2) * 8;
      const c = 7 + ((k + i) % 3) * 2;
      net(
        m,
        cong([x, y], [x + 3, y - c * 0.5], [x + sin(k + i) * 3, y - c]),
        (t) => 2.9 * (1 - t) ** 0.8 + 0.3,
        [
          [0.66, 0xe8fff0, 250],
          [0.3, 0x58e8c0, 220],
          [0, 0x1c7c84, 160],
        ],
        [1, 1, 1, 1, 1, 0.9, 0.7, 0.4][k],
      );
    }
  // bột xương rơi
  if (k >= 6)
    for (let i = 0; i < 30; i++)
      m.phu(
        22 + ((i * VANG) % 1) * 88,
        60 + bam(i, 41) * 66 + (k - 6) * 8,
        i % 3 ? X.s : X.t,
        k === 7 ? 140 : 220,
      );
  return m;
}

/** HU-23 Liệt Hỏa Kiếm: THANH KIẾM bọc lửa bổ một vòng từ trên xuống, các lưỡi lửa liếm ngược lại sau; để lại đường bỏng nứt, âm ỉ mãi. */
function lietHoaKiem(k) {
  const m = new Man(116, 188);
  const [ox, oy] = [6, 94];
  const g = [-1.02, -0.62, 0.02, 0.74, 1.0, 1, 1, 1][k];
  const mo = [1, 1, 1, 1, 0.55, 0, 0, 0][k];
  // đường bỏng: hiện dần theo mũi kiếm
  const dau = [0, 0.18, 0.56, 0.93, 1, 1, 1, 1][k];
  const bong = Array.from({ length: 60 }, (_, i) => {
    const t = i / 59;
    const gg = -1.0 + t * 2;
    return doi(ox, oy, gg, 74 + (nhieu(t * 17, 3, 2) - 0.5) * 9);
  });
  if (dau) {
    const am = [1, 1, 1, 1, 1, 0.75, 0.45, 0.16][k];
    const d = khuc(bong, 0, dau);
    const T = new Truong(m.w, m.h).net(d, (t) => 6.5 * sin(PI * kep(t * 0.94 + 0.03)) + 1);
    T.nhan((x, y) => 0.45 + nhieu(x / 3, y / 3, 4));
    m.do(
      T,
      [
        [0.3, 0x2c1410, 235],
        [0, 0x54281c, 200],
      ],
      k === 7 ? 0.4 : k === 6 ? 0.8 : 1,
    );
    net(
      m,
      d,
      (t) => (2.7 * sin(PI * kep(t * 0.94 + 0.03)) + 0.4) * (0.5 + am * 0.5),
      [
        [0.7, am > 0.8 ? LUA.l : am > 0.5 ? LUA.v : LUA.c, 255],
        [0.3, am > 0.5 ? LUA.c : LUA.d, 255],
        [0, LUA.d, 230],
      ],
      k === 7 ? 0.55 : 1,
    );
    // nhánh nứt, than hồng nhấp nháy
    for (let i = 0; i < 15; i++) {
      const [x, y] = bong[floor(4 + i * 3.6)];
      if ((4 + i * 3.6) / 59 > dau) break;
      const gg = atan2(y - oy, x - ox) + (i % 2 ? 0.7 : PI - 0.6);
      const L = 6 + bam(i, 6) * 9;
      net(
        m,
        [[x, y], doi(x, y, gg, L * 0.5), doi(x, y, gg + 0.6, L)],
        (t) => 1.4 * (1 - t) + 0.3,
        [[0, (i + k) % 3 ? LUA.d : LUA.c, 240]],
        k === 7 ? 0.4 : 1,
      );
    }
    // lưỡi lửa nhỏ còn cháy trên vết bỏng, khói mảnh
    if (k >= 4)
      for (let i = 0; i < 9; i++) {
        const [x, y] = bong[4 + i * 6];
        const c = [15, 12, 8, 4][k - 4] * (0.6 + bam(i, k) * 0.7);
        net(
          m,
          cong([x, y], [x + 4, y - c * 0.5], [x - 2 + sin(i + k) * 3, y - c]),
          (t) => 3.2 * (1 - t) ** 0.7 * (c / 15 + 0.3),
          [
            [0.7, LUA.v, 250],
            [0.35, LUA.c, 240],
            [0, LUA.d, 210],
          ],
          k === 7 ? 0.5 : 1,
        );
      }
  }
  if (mo) {
    // lưỡi lửa trùm sống kiếm, liếm ngược chiều chém; càng ra mũi càng dài
    const T = new Truong(m.w, m.h);
    for (let i = 0; i < 12; i++) {
      const r = 24 + i * 6;
      const L = [0.28, 0.5, 0.72, 0.6, 0.34][k] * (0.55 + bam(i, 8, k) * 0.75);
      const ds = Array.from({ length: 24 }, (_, j) => {
        const t = j / 23;
        return doi(ox, oy, g - t * L, r + sin(t * 5 + i * 2 + k) * 4 * t + t * 5);
      });
      T.net(
        ds,
        (t) => 5.6 * (1 - t) ** 0.8 + 0.4,
        (t) => 1 - t * 0.55,
      );
    }
    m.do(
      T,
      [
        [0.86, LUA.l, 250],
        [0.68, LUA.v, 245],
        [0.42, LUA.c, 240],
        [0.18, LUA.d, 225],
        [0, LUA.t, 160],
      ],
      mo,
    );
    m.kiem(
      ...doi(ox, oy, g, 97),
      g,
      86,
      3.6,
      { sang: 0xfff4e0, giua: 0xffb050, toi: 0xd88060, chan: 0x8c4c20, chuoi: 0x50201c },
      255 * mo,
    );
  }
  // tàn lửa văng theo hướng chém
  for (let i = 0; i < 26; i++) {
    const q = (i * VANG) % 1;
    const gg = -1.05 + q * 2.1;
    if (k < 4 ? gg > g || gg < g - 1 : false) continue;
    const r = 60 + bam(i, 12) * 38;
    const [x, y] = doi(ox, oy, gg, r);
    const yy = y - (k >= 4 ? (k - 3) * (3 + bam(i, 13) * 4) : 0);
    m.phu(x, yy, k < 5 ? LUA.v : LUA.c, k === 7 ? 120 : 240);
    if (i % 3 === 0) m.phu(x, yy + 1, LUA.d, k === 7 ? 90 : 220);
  }
  return m;
}

/** HU-24 Liệt Diễm Chưởng: lòng bàn tay nung trắng, NĂM luồng lửa phụt ra theo năm ngón, đầu luồng cuộn móc; rời tay rồi hoá khói. */
function lietDiemChuong(k) {
  const m = new Man(112, 144);
  const [ox, oy] = [6, 72];
  const dau = [0.16, 0.52, 0.86, 1, 1, 1, 1, 1][k];
  const duoi = [0, 0, 0, 0, 0.2, 0.46, 0.7, 0.86][k];
  const khoi = [0, 0, 0, 0, 0, 0.3, 0.62, 0.85][k];
  // hơi nóng: cung mảnh đứt đoạn chạy trước luồng lửa
  if (k >= 1 && k < 6)
    for (let i = 0; i < 3; i++) {
      const r = 26 + ((k * 17 + i * 23) % 62);
      for (let j = -2; j <= 2; j++)
        net(
          m,
          cung(ox, oy, r, r, j * 0.3 - 0.09, j * 0.3 + 0.09, 12),
          () => 0.8,
          [[0, 0xffd8b0, 150]],
          1 - r / 110,
        );
    }
  const T = new Truong(m.w, m.h);
  const K = new Truong(m.w, m.h);
  for (let i = 0; i < 5; i++) {
    const a = (i - 2) * 0.4;
    const L = [66, 78, 83, 78, 66][i];
    const h = i < 2 ? -1 : i > 2 ? 1 : k % 2 ? 1 : -1;
    // thân luồng uốn nhẹ, đầu cuộn móc ra ngoài
    const than = Array.from({ length: 50 }, (_, j) => {
      const t = j / 49;
      const [x, y] = doi(ox + 6, oy, a, 9 + t * (L - 25));
      const w = sin(t * 6 - k * 1.5 + i * 1.3) * 3.2 * t;
      return [x - sin(a) * w, y + cos(a) * w];
    });
    const [cx, cy] = than.at(-1);
    for (let j = 1; j <= 26; j++) {
      const t = j / 26;
      const g = a - (h * PI) / 2 + h * t * 4.3;
      const r = 6.5 * (1 - t * 0.55);
      than.push([
        cx - cos(a - (h * PI) / 2) * 6.5 + cos(g) * r + t * 3,
        cy - sin(a - (h * PI) / 2) * 6.5 + sin(g) * r,
      ]);
    }
    const d = khuc(than, duoi, dau);
    if (d.length < 3) continue;
    T.net(
      d,
      (t) =>
        (1.4 + 3.5 * sin(PI * min(1, t * 0.86 + 0.1)) + 0.9 * sin(t * 22 - k * 2)) *
        (1 - khoi * 0.35),
      (t) => 1 - t * 0.3 - khoi * 0.4,
    );
    if (khoi)
      K.net(
        d.map(([x, y]) => [x + 2, y - khoi * 9]),
        (t) => 5 * sin(PI * t) + 1,
        () => 0.8,
      );
    // gai lửa nhỏ mọc hai mép
    if (k < 6)
      for (let j = 8; j < d.length - 14; j += 7) {
        const b = j % 2 ? 1 : -1;
        const gg = a + b * 0.75;
        T.net(
          [d[j], doi(...d[j], gg, 11 + bam(i, j, k) * 5)],
          (t) => 3 * (1 - t),
          () => 0.5,
        );
      }
  }
  if (khoi) {
    K.nhan((x, y) => (nhieu(x / 5, y / 5, 9 + k) > 0.42 ? 1 : 0));
    m.do(
      K,
      [
        [0.4, 0x6c5450, 150],
        [0, 0x4c3c40, 110],
      ],
      [0, 0, 0, 0, 0, 0.8, 0.9, 0.55][k],
    );
    T.nhan((x, y) => (nhieu(x / 5, y / 5, 14) > khoi * 0.75 ? 1 : 0.0));
  }
  m.do(
    T,
    [
      [0.84, LUA.l, 255],
      [0.62, 0xffc83c, 250],
      [0.38, 0xff6c1c, 245],
      [0.14, 0xc82420, 235],
      [0, 0x641020, 190],
    ],
    [1, 1, 1, 1, 1, 1, 0.8, 0.4][k],
  );
  // bàn tay nung ở gốc: lòng tay trắng, viền đỏ, chớp lúc phát lực
  if (k < 5) {
    const mo = [1, 1, 1, 0.8, 0.35][k];
    const H = new Truong(m.w, m.h).cham(ox + 5, oy, [8, 10, 9, 8, 7][k], 1);
    for (let i = 0; i < 5; i++)
      H.net([[ox + 6, oy], doi(ox + 4, oy, (i - 2) * 0.42, 15)], (t) => 2.6 - t * 0.9);
    m.do(
      H,
      [
        [0.5, 0xffffff, 255],
        [0.2, 0xffe48c, 255],
        [0, 0xf05020, 240],
      ],
      mo,
    );
    if (k === 1)
      net(m, cung(ox + 6, oy, 8, 25, -PI / 2, PI * 1.5), () => 1.3, [
        [0.5, LUA.l, 250],
        [0, LUA.c, 220],
      ]);
  }
  if (k >= 2)
    for (let i = 0; i < 24; i++) {
      const g = -0.78 + ((i * VANG) % 1) * 1.56;
      const [x, y] = doi(ox, oy, g, 36 + bam(i, 21) * 48);
      m.phu(x, y - (k - 2) * (1 + bam(i, 22) * 2), i % 2 ? LUA.v : LUA.c, k === 7 ? 130 : 240);
    }
  return m;
}

/** HU-25 Xích Tước Phù: ngón tay vẽ PHÙ chu sa giữa không trung (nét trang trí, không phải chữ), nét khép thì hoá CHIM LỬA sải cánh lao tới. */
function xichTuocPhu(k) {
  const m = new Man(144, 248);
  const [ox, oy] = [8, 124];
  // nét phù liền một mạch: vòng, xoắn, gấp khúc, móc
  const phu = [
    ...cung(34, 96, 9, 9, -PI / 2, PI * 1.5, 40),
    ...cong([34, 87], [58, 92], [54, 112], [34, 110]),
    ...cong([34, 110], [12, 108], [14, 126], [34, 124]),
    ...cong([34, 124], [56, 122], [54, 140], [34, 138]),
    ...cong([34, 138], [16, 138], [18, 156], [36, 160]),
    ...cong([36, 160], [48, 162], [48, 150], [34, 146]),
    ...cong([34, 146], [34, 120], [34, 106], [34, 82]),
  ];
  const ve = [0.34, 0.72, 1, 1, 0, 0, 0, 0, 0, 0][k];
  if (ve) {
    const d = khuc(phu, 0, ve);
    const rung = k === 3 ? 1 : 0;
    const T = new Truong(m.w, m.h).net(d, (t) => (1.7 + 0.7 * sin(t * 40)) * (1 + rung * 0.9));
    m.do(
      new Truong(m.w, m.h).net(d, () => 4.6 + rung * 3),
      [
        [0.35, 0xff5030, 100],
        [0, 0xc01c1c, 60],
      ],
    );
    m.do(T, [
      [0.6, rung ? LUA.l : 0xff7050, 255],
      [0, rung ? LUA.c : 0xc81820, 255],
    ]);
    const [x, y] = d.at(-1);
    if (k < 3) {
      m.sao(x, y, 5, LUA.v, LUA.l);
      m.sao(x + 1, y + 1, 2, LUA.l, LUA.l);
    } else
      for (let i = 0; i < 12; i++) {
        const g = (i / 12) * PI * 2;
        net(m, [doi(34, 122, g, 34), doi(34, 122, g, 44 + (i % 2) * 8)], (t) => 2 * (1 - t), [
          [0.3, LUA.v, 255],
          [0, LUA.d, 230],
        ]);
      }
  }
  // chim lửa nhìn từ trên, đầu sang phải; cánh gồm từng lông lửa
  const chim = [0, 0, 0, 0, 0.62, 0.9, 1, 0, 0, 0][k];
  if (chim) {
    const cx = [0, 0, 0, 0, 50, 72, 92][k];
    const vo = [0, 0, 0, 0, -0.25, 0.2, -0.05][k]; // cánh vỗ: ngả trước / sau
    const P = (u, v) => [cx + u * chim, oy + v * chim];
    const T = new Truong(m.w, m.h);
    for (const h of [-1, 1]) {
      const vai = [2, h * 6];
      const khuyu = [14 - vo * 10, h * 38];
      const ngon = [-4 - vo * 40, h * 88];
      const canh = cong(vai, khuyu, ngon);
      for (let i = 0; i < 15; i++) {
        const t = i / 14;
        const [u, v] = canh[floor(t * 48)];
        const L = 23 + 23 * sin(PI * (t * 0.8 + 0.1));
        const gg = PI - h * (0.12 + t * 0.95) + vo * h * 0.3;
        T.net(
          cong(P(u, v), P(...doi(u, v, gg, L * 0.55)), P(...doi(u, v, gg - h * 0.28, L))),
          (q) => (4.6 * (1 - q) ** 0.6 + 0.4) * chim,
          (q) => 0.94 - q * 0.62,
        );
      }
      T.net(
        canh.map((p) => P(...p)),
        (t) => (5 - 3 * t) * chim,
        () => 1,
      );
    }
    // ba lông đuôi dài có mắt lông
    for (const h of [-1, 0, 1])
      T.net(
        cong(P(-14, h * 3), P(-34, h * 6 + sin(k) * 5), P(-60 / max(0.8, chim), h * 20)),
        (t) => (3.4 - 1.6 * t + (t > 0.86 ? 2.2 : 0)) * chim,
        (t) => 0.9 - t * 0.4,
      );
    T.net([P(-18, 0), P(2, 0), P(18, 0)], (t) => (5 + 5 * sin(PI * t)) * chim);
    T.net([P(14, 0), P(27, 0)], () => 5.6 * chim);
    m.do(T, [
      [0.86, LUA.l, 255],
      [0.66, LUA.v, 250],
      [0.42, 0xff7420, 245],
      [0.2, 0xd42818, 240],
      [0, 0x801420, 200],
    ]);
    // mỏ, mào, mắt
    net(m, [P(31, 0), P(41, 0)], (t) => 2.8 * (1 - t) + 0.3, [[0, 0x5c1010, 255]]);
    for (const h of [-1, 0, 1])
      net(m, cong(P(22, h * 2), P(14, h * 7), P(6, h * 11)), (t) => 1.6 * (1 - t) + 0.3, [
        [0, 0xc01c30, 255],
      ]);
    for (const h of [-1, 1]) {
      m.phu(...P(28, h * 3), 0x300808, 255);
      m.phu(...P(27, h * 3), 0x300808, 255);
    }
  }
  // chim vỡ thành quạt lông lửa, bén sang chung quanh
  if (k >= 6) {
    const q = [0.4, 0.75, 0.95, 1.04][k - 6];
    const mo = [1, 1, 0.8, 0.4][k - 6];
    for (let i = 0; i < 24; i++) {
      const g = -1.34 + ((i * VANG) % 1) * 2.68;
      const r = (54 + bam(i, 31) * 58) * q;
      const [x, y] = doi(ox + 2, oy, g, r + 8);
      if (k === 6 && x < 96) continue;
      const L = [24, 25, 20, 14][k - 6] * (0.8 + bam(i, 32) * 0.4);
      const gg = g + (bam(i, 33) - 0.5) * (k - 5) * 0.7;
      const ds = cong(
        doi(x, y, gg, -L),
        doi(...doi(x, y, gg, -L * 0.3), gg + PI / 2, 7 * (i % 2 ? 1 : -1)),
        [x, y],
      );
      net(
        m,
        ds,
        (t) => (t < 0.28 ? 0.6 : 3.1 * sin(PI * ((t - 0.28) / 0.72) ** 0.65) + 0.4),
        [
          [0.76, k < 8 ? LUA.l : LUA.v, 250],
          [0.45, LUA.c, 245],
          [0.15, LUA.d, 235],
          [0, LUA.t, 180],
        ],
        mo,
      );
      // tơ lông tách ở mép
      for (const q of [0.45, 0.62, 0.78]) {
        const p = ds[floor(q * 48)];
        for (const h of [-1, 1])
          net(m, [p, doi(...p, gg + h * 0.7, 5.5)], (t) => 0.9 - t * 0.4, [[0, LUA.c, 235]], mo);
      }
    }
    for (let i = 0; i < 30; i++) {
      const g = -1.36 + ((i * VANG + 0.3) % 1) * 2.72;
      const [x, y] = doi(ox, oy, g, (40 + bam(i, 35) * 76) * q);
      m.phu(x, y - (k - 6) * 2, i % 2 ? LUA.v : LUA.c, k === 9 ? 130 : 240);
    }
  }
  return m;
}

/** HU-26 Phượng Minh Cầu Hoàng: cây ĐÀN ngân, dây đàn lan thành sóng lửa; ĐÔI phượng hoàng (vàng cam, hồng sen) lượn vòng quấn lấy người nghe. */
function phuongMinhCauHoang(k) {
  const m = new Man(128, 236);
  const [ox, oy] = [6, 118];
  // đàn: thân gỗ dài dựng nghiêng, bảy dây sáng, phím ngọc
  const md = [1, 1, 1, 1, 0.9, 0.6, 0.3, 0, 0, 0][k];
  if (md) {
    // cổ cầm sơn đen: đầu đàn rộng, hai chỗ thắt eo, ngựa đàn, bảy phím ngọc, dây vàng, tua đỏ ở đuôi
    const Q = (u, v) => [ox + 12 + v + u * 0.12, oy + u];
    for (const h of [-1, 1])
      net(
        m,
        cong(Q(42, h * 3), Q(50, h * 5 + sin(k) * 2), Q(59, h * 3 + sin(k + 1) * 3)),
        (t) => 1 + t * 1.6,
        [
          [0.5, 0xf04c40, 255],
          [0, 0x981c28, 255],
        ],
        md,
      );
    for (let u = -44; u <= 44; u += 0.5)
      for (let v = -11; v <= 11; v += 0.5) {
        const eo = max(0, 1 - abs(u + 18) / 5) * 2.6 + max(0, 1 - abs(u - 24) / 5) * 2.2;
        const r = 10 - (u + 44) * 0.03 - eo - max(0, abs(u) - 41) * 0.9;
        if (abs(v) > r) continue;
        const nga = u < -35 && u > -37.5; // ngựa đàn
        m.phu(
          ...Q(u, v),
          abs(v) > r - 1.1
            ? 0xb87830
            : nga
              ? 0xf4e4b8
              : u > 38
                ? 0x8c3c20
                : v < -r * 0.4
                  ? 0x5c2c24
                  : 0x34181c,
          255 * md,
        );
      }
    for (let i = 0; i < 4; i++)
      for (let u = -35; u <= 40; u += 0.5)
        m.phu(
          ...Q(u, i * 3 - 5.4 + (k && k < 5 ? sin(u * 0.09 + k * 2 + i) * 0.8 : 0)),
          i % 2 ? 0xfff4c8 : 0xffd068,
          250 * md,
        );
    for (let i = 0; i < 7; i++) m.phu(...Q(-28 + i * 10, 6.4), 0xe8fff0, 255 * md);
  }
  // sóng âm: năm dây lửa rời đàn, uốn theo nhịp, tắt dần
  const am = [0.3, 0.75, 1, 1, 1, 0.9, 0.5, 0, 0, 0][k];
  if (am)
    for (let i = 0; i < 5; i++) {
      const a = (i - 2) * 0.33;
      const ds = Array.from({ length: 60 }, (_, j) => {
        const t = j / 59;
        const [x, y] = doi(ox + 22, oy + (i - 2) * 11, a, t * 80);
        return [x, y + sin(t * 13 - k * 1.7 + i) * 5 * sin(PI * t)];
      });
      net(
        m,
        khuc(ds, [0, 0, 0, 0.15, 0.3, 0.5, 0.75][k], am),
        (t) => 1.5 * sin(PI * t) + 0.4,
        [
          [0.5, 0xffe49c, 235],
          [0, 0xf07038, 190],
        ],
        k > 3 ? 0.65 : 0.9,
      );
    }
  // đôi phượng hoàng: thân cong trên một vòng tròn, đuôi dài toả ra ngoài
  const lon = [0, 0.35, 0.7, 0.95, 1, 1, 0.86, 0, 0, 0][k];
  if (lon) {
    const cx = ox + 20 + 42 * min(1, 0.4 + lon * 0.6);
    const R = 27 * lon * [1, 1, 1, 1, 1, 0.92, 0.7][k];
    for (const b of [0, 1]) {
      const M = b
        ? [0xfff0f4, 0xffa8c0, 0xe84c84, 0x9c1c58, 0x500c38]
        : [0xfffbe0, 0xffd450, 0xff8428, 0xc83414, 0x681410];
      const g0 = k * 0.85 + b * PI - 0.6;
      const D = (lui, r) => {
        const [x, y] = doi(0, 0, g0 - lui, r);
        return [cx + x, oy + y * 1.18];
      };
      const T = new Truong(m.w, m.h);
      // năm lông đuôi, mỗi lông mở rộng ra ngoài vòng, cuối có mắt lông
      const cuoi = [];
      for (let i = 0; i < 5; i++) {
        const ds = Array.from({ length: 40 }, (_, j) => {
          const t = j / 39;
          return D(
            0.55 + t * (1.75 - i * 0.12),
            R * (1 + t ** 1.5 * (0.12 + i * 0.29)) + sin(t * 6 + k + i) * 1.6,
          );
        });
        T.net(
          ds,
          (t) => (2.5 - 1.1 * t) * lon + 0.2,
          (t) => 0.85 - t * 0.4,
        );
        cuoi.push(ds.at(-1));
      }
      // cánh xoè ra ngoài
      for (let i = 0; i < 9; i++) {
        const l = 0.18 + i * 0.05;
        T.net(
          cong(
            D(l, R),
            D(l - 0.1 + i * 0.03, R * 1.32),
            D(l + 0.1 + i * 0.09, R * (1.95 - i * 0.07)),
          ),
          (t) => (3 * (1 - t) ** 0.6 + 0.3) * lon,
          (t) => 0.95 - t * 0.55,
        );
      }
      T.net(
        Array.from({ length: 20 }, (_, j) => D(0.7 - (j / 19) * 0.7, R)),
        (t) => (2 + 3.6 * sin(PI * min(1, t * 0.9))) * lon,
      );
      const dau = D(-0.12, R * 0.98);
      T.cham(...dau, 4.6 * lon, 1);
      m.do(T, [
        [0.84, M[0], 255],
        [0.62, M[1], 252],
        [0.38, M[2], 248],
        [0.14, M[3], 240],
        [0, M[4], 190],
      ]);
      const h = g0 + PI / 2;
      net(m, [doi(...dau, h, 3 * lon), doi(...dau, h, 9 * lon)], (t) => 1.7 * (1 - t) + 0.3, [
        [0, M[4], 255],
      ]);
      for (const l of [2.3, 2.75, 3.2])
        net(m, [doi(...dau, h + l, 3), doi(...dau, h + l, 9 * lon)], () => 0.8, [[0, M[1], 255]]);
      m.phu(...doi(...dau, h, 1), 0x200810, 255);
      for (const p of cuoi)
        m.do(new Truong(m.w, m.h).cham(...p, 4 * lon, 1), [
          [0.72, 0x2c7cb8, 255],
          [0.4, M[1], 255],
          [0, M[3], 235],
        ]);
    }
  }
  // khúc tàn: hai chim tan thành lông hai màu cuộn xoáy, sao say chập chờn
  if (k >= 6) {
    const q = [0.7, 0.9, 1, 1.05][k - 6];
    const mo = [0.8, 1, 0.75, 0.38][k - 6];
    for (let i = 0; i < 20; i++) {
      const t = (i + 0.5) / 20;
      const g = i * 2.39996 + k * 0.35 + t;
      const r = (12 + Math.sqrt(t) * 42) * q;
      const [x, y] = [ox + 66 + cos(g) * r * 0.86, oy + sin(g) * r * 1.6];
      const M = i % 2 ? [0xffc0d4, 0xe84c84, 0x8c1c50] : [0xffe88c, 0xff8428, 0xa82c14];
      const gg = g + PI / 2 + (k - 6) * 0.3;
      net(
        m,
        cong(doi(x, y, gg, -11), doi(x, y, gg + 1.4, 7), doi(x, y, gg, 11)),
        (u) => (u < 0.2 ? 0.6 : 2.9 * sin(PI * ((u - 0.2) / 0.8) ** 0.7) + 0.4),
        [
          [0.66, M[0], 250],
          [0.25, M[1], 245],
          [0, M[2], 215],
        ],
        mo,
      );
      if (i % 4 === 0) m.phu(...doi(x, y, gg, 5), 0x2c7cb8, 255 * mo);
    }
  }
  if (k >= 3)
    for (let i = 0; i < 9; i++) {
      const [x, y] = doi(ox + 66, oy, i * 2.4 + k * 0.5, 14 + ((i * VANG) % 1) * 44);
      m.sao(x, y, 1 + ((i + k) % 3), i % 2 ? 0xff9cc0 : 0xffd878, 0xffffff, k === 9 ? 130 : 235);
    }
  return m;
}

export const HU_THUY_HOA = {
  "HU-19": {
    w: 96,
    h: 124,
    so_khung: 8,
    neo: [48, 98],
    ve: hoiXuan,
    chu_thich:
      "Hồi Xuân (Thủy, self): VẼ RIÊNG: giọt nước lớn vỡ trên đầu thành rèm nước chảy quanh người, ba vết thương khép dần, mầm xuân mọc quanh vũng",
  },
  "HU-20": {
    w: 116,
    h: 156,
    so_khung: 8,
    neo: [4, 78],
    dung: true,
    ve: huThuyKinh,
    chu_thich:
      "Hủ Thủy Kình (Thủy, cone): VẼ RIÊNG: sóng đầm thối dựng lên cuộn đầu rồi đổ sập, để lại vũng rêu loang như vết bầm và bong bóng khí",
  },
  "HU-21": {
    w: 120,
    h: 164,
    so_khung: 8,
    neo: [4, 82],
    dung: true,
    ve: amThiDocChuong,
    chu_thich:
      "Âm Thi Độc Chưởng (Thủy, cone): VẼ RIÊNG: ba cánh tay xác tím trồi lên từ vũng nước đen, vồ lại, thịt thối từ trong ra lộ xương rồi rã",
  },
  "HU-23": {
    w: 116,
    h: 188,
    so_khung: 8,
    neo: [6, 94],
    ve: lietHoaKiem,
    chu_thich:
      "Liệt Hỏa Kiếm (Hỏa, cone): VẼ RIÊNG: thanh kiếm bọc lửa bổ từ trên xuống, lưỡi lửa liếm theo sau, để lại đường bỏng nứt cháy âm ỉ",
  },
  "HU-24": {
    w: 112,
    h: 144,
    so_khung: 8,
    neo: [6, 72],
    ve: lietDiemChuong,
    chu_thich:
      "Liệt Diễm Chưởng (Hỏa, cone): VẼ RIÊNG: lòng bàn tay nung trắng, năm luồng lửa phụt theo năm ngón, đầu luồng cuộn móc rồi hoá khói",
  },
  "HU-25": {
    w: 144,
    h: 248,
    so_khung: 10,
    neo: [8, 124],
    ve: xichTuocPhu,
    chu_thich:
      "Xích Tước Phù (Hỏa, cone): VẼ RIÊNG: nét phù chu sa vẽ giữa không trung, khép lại thì hoá chim lửa sải cánh lao tới, vỡ thành quạt lông lửa",
  },
  "HU-26": {
    w: 128,
    h: 236,
    so_khung: 10,
    neo: [6, 118],
    ve: phuongMinhCauHoang,
    chu_thich:
      "Phượng Minh Cầu Hoàng (Hỏa, cone): VẼ RIÊNG: đàn ngân thành sóng lửa, đôi phượng hoàng vàng cam và hồng sen lượn vòng, tan thành lông xoáy",
  },
};
