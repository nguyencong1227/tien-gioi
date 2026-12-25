// HIỆU ỨNG CHIÊU TRÙM, lô 4 (#2894, mục 100.4): "Phân thân huyễn ảnh" của Linh Hư Yêu Vương và năm chiêu của U Hùng Vương (gấu nâu, thổ).
// Đất ở đây là PHIẾN có bề dày (mặt sáng + vách sẫm), khe nứt ánh hổ phách; huyết của gấu đỏ sẫm. Không vẽ thân trùm hay thân quái con.
import { Man, bam, cong, cung, doi, em, gay, giot, mang, net, nhieu } from "./but.mjs";
import { bui, manh, the, xenLan, xenTron } from "./ct-but.mjs";

const { PI, abs, atan2, cos, floor, hypot, max, min, sin } = Math;
const TAU = PI * 2;
const D = {
  kem: 0xffecc0,
  sang: 0xdcae70,
  vua: 0xa87440,
  nau: 0x704622,
  toi: 0x40260f,
  vien: 0x1c0e05,
  ho: 0xffb02c,
};
const DA = [D.sang, D.nau, D.vien];
const bacHo = [
  [0.6, D.kem, 245],
  [0.3, D.ho, 225],
  [0, 0xa84c10, 150],
];
const bacRanh = [
  [0.45, D.vien, 235],
  [0, D.toi, 190],
];

// ---------- CT-19 ----------
const T = { trang: 0xf6e8ff, sang: 0xd4a0ff, vua: 0x9654e0, toi: 0x481a80, vien: 0x17042e };
/** Mặt nạ yêu có sừng, tâm (x, y), cỡ `z`; `dac` = mặt đặc, không thì chỉ là ảnh rỗng. */
function matNa(m, x, y, z, a, dac) {
  const p = (s, u, v, n) => [x + s * u * z, y + v * z, ...(n ? [1] : [])];
  const V = [
    p(1, 0, -9),
    p(1, 6, -13),
    p(1, 10, -20),
    p(1, 17, -27, 1),
    p(1, 16, -14),
    p(1, 13, -5),
    p(1, 12, 4),
    p(1, 6, 13),
    p(1, 0, 17, 1),
    p(-1, 6, 13),
    p(-1, 12, 4),
    p(-1, 13, -5),
    p(-1, 16, -14),
    p(-1, 17, -27, 1),
    p(-1, 10, -20),
    p(-1, 6, -13),
  ];
  mang(
    m,
    V,
    (u, v, e) => {
      if (!dac) return e < 2.4 ? [T.vua, 200] : [T.toi, 70];
      const n = (u - x) / z;
      const sau = (v - y) / z;
      if (sau < -12) return n < 0 ? T.trang : T.sang; // sừng
      // vằn hổ trên má và trán
      if (abs(n) > 6 && (sau + abs(n) * 0.5 + 40) % 6 < 1.8) return T.toi;
      if (abs(n) < 1.2 && sau < 0) return T.sang;
      return n < -4 ? T.sang : n < 5 ? T.vua : T.toi;
    },
    dac ? T.vien : T.sang,
    a,
    1,
  );
  for (const s of [-1, 1]) {
    mang(m, [p(s, 2, 0, 1), p(s, 6, -4), p(s, 11, -5, 1), p(s, 7, 1)], 0xffd838, T.vien, a, 0.7);
    if (dac) mang(m, [p(s, 2.4, 8), p(s, 5.4, 7), p(s, 4.6, 15, 1)], T.trang, T.vien, a, 0.6);
  }
}
/** CT-19 Phân thân huyễn ảnh: mặt nạ yêu có sừng kết từ khói, tách ra hai ảnh rỗng hai bên, mặt giữa rạn vỡ rồi cả ba tan thành khói. */
function phanThan(k) {
  const m = new Man(110, 100);
  const [nx, ny] = [55, 76];
  const mo = [0.8, 1, 1, 1, 1, 0.95, 0.65, 0.32][k];
  const tach = [0, 0, 0, 13, 25, 31, 34, 36][k];
  // vũng bóng dưới đất, ba vầng tách dần
  for (const s of [-1, 0, 1]) {
    if (s && !tach) continue;
    const r = [10, 17, 21, 20, 18, 17, 16, 15][k];
    m.to((x, y) => {
      const d = hypot((x - nx - s * tach) / r, (y - ny) / (r * 0.34));
      return d < 1 ? [d > 0.82 ? T.vua : T.toi, (d > 0.82 ? 190 : 95) * mo] : null;
    });
  }
  // khói vặn từ đất lên mặt nạ
  for (const s of tach ? [-1, 1, 0] : [0])
    for (let i = 0; i < 4; i++) {
      const X = nx + s * tach;
      const cao = [16, 34, 40, 40, 40, 40, 44, 50][k];
      const ds = cong(
        [X + (i - 1.5) * 6, ny],
        [X + (i % 2 ? 11 : -11), ny - cao * 0.35],
        [X + (i % 2 ? -9 : 9), ny - cao * 0.7],
        [X + (i - 1.5) * (k >= 6 ? 9 : 3), ny - cao],
      );
      net(
        m,
        ds,
        (t) => (s ? 1.5 : 2.3) * sin(PI * (0.12 + t * 0.8)),
        [
          [0.55, T.sang, 200],
          [0, T.vua, 130],
        ],
        mo * (s ? 0.75 : 1),
      );
    }
  const y = ny - [26, 34, 38, 38, 38, 38, 41, 45][k];
  if (tach && k <= 6)
    for (const s of [-1, 1])
      matNa(m, nx + s * tach, y + 2, 0.92, [0, 0, 0, 200, 245, 225, 110][k], false);
  if (k >= 1 && k <= 5) matNa(m, nx, y, k === 1 ? 0.8 : 1, [0, 170, 255, 255, 250, 205][k], true);
  if (k === 2) for (const s of [-1, 1]) m.sao(nx + s * 7, y - 3, 5, 0xffd838, 0xffffff, 240);
  // vết rạn của mặt giữa rồi mảnh vỡ
  if (k === 4 || k === 5)
    for (const [i, g] of [-2.2, -0.7, 0.5, 1.9].entries())
      net(m, gay([nx, y - 3], doi(nx, y - 3, g, 9 + k * 1.5), 4, 2.6, i), () => 0.9, [
        [0, T.trang, 245],
      ]);
  if (k >= 5)
    for (let i = 0; i < 18; i++) {
      const [px, py] = doi(nx, y, i * 2.4, [15, 23, 29][k - 5] * (0.55 + bam(i, 1) * 0.5));
      manh(m, px, py, [4, 3.2, 2.2][k - 5], i + k, [T.sang, T.toi, T.vien], 250 * mo);
    }
  return m;
}

// ---------- U Hùng Vương ----------
/** Phiến đất nằm nghiêng: mặt trên sáng, vách dày `h` phía dưới. `P` là các góc nhọn. */
function phien(m, P, h, a = 255, loi = null) {
  const nhon = (dy) => P.map(([x, y]) => [x, y + dy, 1]);
  for (let i = floor(h); i >= 1; i--) mang(m, nhon(i), i > h - 1.2 ? D.vien : D.toi, null, a);
  const cy = P.reduce((s, p) => s + p[1], 0) / P.length;
  mang(
    m,
    nhon(0),
    (x, y) => {
      const v = nhieu(x * 0.35, y * 0.35, 3);
      return v > 0.8 ? D.kem : y < cy ? D.sang : D.vua;
    },
    loi ?? D.nau,
    a,
    0.9,
  );
}

/** CT-20 Hám Sơn Trọng Chưởng: bàn tay gấu bằng đá đẩy phía trước, năm rãnh vuốt cày dài sau lưng, phiến đất bật nghiêng hai mép đường; cuối đường bàn tay vỡ ra đá. */
function hamSon(k) {
  const m = new Man(170, 100);
  const [nx, ny] = [120, 50];
  const chay = [0.12, 0.45, 0.8, 1, 1, 0.95, 0.8, 0.55][k];
  const mo = [0.9, 1, 1, 1, 1, 0.9, 0.62, 0.3][k];
  const x0 = nx - 4 - 106 * chay;
  // năm rãnh vuốt
  for (const [i, v] of [-30, -15, 0, 15, 30].entries()) {
    const d = x0 + bam(i, 2) * 14 + abs(v) * 0.25;
    const ds = Array.from({ length: 22 }, (_, j) => [
      d + ((nx + 4 - d) * j) / 21,
      ny + v + (nhieu(j * 0.6, i, 4) - 0.5) * 4,
    ]);
    net(m, ds, (t) => 0.8 + 2.6 * sin(PI * min(0.62, t * 0.62)), bacRanh, mo);
    net(
      m,
      ds.map(([x, y]) => [x, y - 2.6]),
      (t) => 1 * min(1, t * 3),
      [[0, D.sang, 220]],
      mo,
    );
    if (k >= 1 && k <= 4) net(m, ds.slice(12), (t) => 0.4 + t * 1.1, bacHo, mo * 0.9);
  }
  // phiến đất bật hai mép
  for (let i = 0; i < 8; i++) {
    const x = nx - 10 - i * 12.5;
    if (x < x0 + 6) continue;
    for (const s of [-1, 1]) {
      const b = bam(i, s + 3);
      const nho = min(1, (nx - x) / 26) * (k >= 6 ? 0.7 : 1);
      const [w, h] = [(8 + b * 4) * nho, (6 + b * 3) * nho];
      const y = ny + s * (37 - b * 3) - 2;
      if (w < 3) continue;
      phien(
        m,
        [
          [x - w * 0.7, y + s * h * 0.2 - 2],
          [x + w * 0.2, y - h * 0.75],
          [x + w * 0.75, y - h * 0.1],
          [x - w * 0.1, y + h * 0.6],
        ],
        4 * nho,
        250 * mo,
      );
    }
  }
  if (k <= 5) {
    const a = [0.7, 1, 1, 1, 1, 0.5][k];
    const z = [0.75, 0.95, 1, 1.02, 1.04, 1.04][k];
    const p = (u, v, n) => [nx + u * z, ny + v * z, ...(n ? [1] : [])];
    // túm lông đá phía cổ tay
    for (let i = -3; i <= 3; i++)
      mang(
        m,
        [p(2, i * 5.4 - 4), p(-20 - bam(i, 7) * 9, i * 7, 1), p(2, i * 5.4 + 4)],
        i % 2 ? D.nau : D.toi,
        D.vien,
        235 * a,
        0.8,
      );
    // mu bàn tay: để trong một phần cho thấy trùm
    mang(
      m,
      [
        p(-8, -15),
        p(4, -25),
        p(17, -27),
        p(24, -13),
        p(25, 0),
        p(24, 13),
        p(17, 27),
        p(4, 25),
        p(-8, 15),
        p(-11, 0),
      ],
      (x, y, e) => {
        const n = nhieu(x * 0.16, y * 0.16, 6);
        return [e < 4 ? D.nau : n > 0.62 ? D.sang : D.vua, e < 4 ? 240 : 175];
      },
      D.vien,
      255 * a,
      1.3,
    );
    // vân nứt hổ phách trên mu
    for (const [i, v] of [-13, 2, 14].entries())
      net(m, gay(p(-6, v * 0.5), p(20, v), 5, 3.4, i + 2), () => 1.2, bacHo, a);
    // năm ngón + vuốt ngà
    for (const [i, [u, v]] of [
      [15, -27],
      [24, -14.5],
      [27, 0],
      [24, 14.5],
      [15, 27],
    ].entries()) {
      const g = v * 0.011;
      const [cx, cy] = p(u, v);
      const [vx, vy] = doi(cx, cy, g, 6);
      mang(
        m,
        [
          doi(vx, vy, g - PI / 2, 3.6),
          [...doi(vx, vy, g + 0.1, 14.5), 1],
          doi(vx, vy, g + PI / 2, 3.6),
        ],
        (x, y) => (y < cy ? 0xfffbea : 0xd8c08c),
        D.vien,
        255 * a,
        0.9,
      );
      m.to((x, y) => {
        const d = hypot(x - cx, y - cy) / (7.4 * z);
        if (d > 1) return null;
        const c = (x - cx) * -0.4 + (y - cy) * -0.8;
        return [d > 0.84 ? D.vien : c > 2 ? D.kem : c > -1.5 ? D.sang : D.vua, 255 * a];
      });
      if (i % 2) m.phu(cx - 1, cy - 2, 0xffffff, 255 * a);
    }
  }
  // bụi dạt hai bên lúc lao, đá vỡ lúc dừng
  if (k >= 1 && k <= 5)
    for (let i = 0; i < 4; i++)
      for (const s of [-1, 1]) bui(m, nx - 6 - i * 15, ny + s * (30 + i * 2), 6 + i, 95 - i * 14);
  if (k >= 5) {
    const q = k - 5;
    for (let i = 0; i < 20; i++) {
      const [x, y] = doi(nx + 6, ny, i * 2.4, [17, 27, 34][q] * (0.55 + bam(i, 5) * 0.5));
      manh(m, x, y, [6, 4.6, 3][q] * (0.6 + bam(i, 6) * 0.6), i, DA, 250 * mo);
    }
  }
  return xenLan(m, [nx, ny], 95);
}

/** Đường vỡ vành `v` (0 = quanh hố .. 3 = ngoài cùng) ở góc `g`: méo, không tròn. */
const vanhVo = (v, g) =>
  [15, 39, 67, 95][v] -
  (nhieu(cos(g) * 2.2 + 5, sin(g) * 2.2 + v * 7, 11) - (v === 3 ? 0.15 : 0.5)) * [6, 17, 20, 15][v];
/** Các phiến đất của CT-21: ô giữa hai đường vỡ và hai khe toả, bề ngang to nhỏ khác hẳn nhau; tính sẵn một lần. */
const PHIEN = [];
const KHE = []; // khe toả: [góc, vành]
for (const [v, n] of [7, 11, 17].entries()) {
  const G = Array.from(
    { length: n },
    (_, i) => ((i + (bam(i, v, 9) - 0.5) * 0.75) / n) * TAU + v * 0.4,
  );
  G.forEach((a, i) => {
    KHE.push([a, v]);
    const b = i + 1 < n ? G[i + 1] : G[0] + TAU;
    const o = 2.3 / [28, 53, 82][v];
    const goc = [a + o, a + (b - a) * (0.35 + bam(i, v, 2) * 0.3), b - o];
    PHIEN.push({
      g: (a + b) / 2,
      r: [27, 53, 81][v],
      P: [
        ...goc.map((g) => [vanhVo(v + 1, g) - 1.4, g]),
        ...goc.reverse().map((g) => [vanhVo(v, g) + 1.4, g]),
      ],
    });
  });
}
/** CT-21 Đập đất trọng: mặt đất vỡ thành phiến, một đợt sóng nâng từng vành phiến bật lên rồi rơi xuống, khe nứt ánh hổ phách ở lại, giữa là hố lún. */
function dapDatTrong(k) {
  const m = new Man(204, 204);
  const [nx, ny] = [102, 102];
  const mo = [1, 1, 1, 0.95, 0.62, 0.28][k];
  const song = [22, 50, 82, 104, 140, 200][k];
  // hố lún giữa: vành tối, lòng trong
  const rh = [13, 17, 18, 18, 18, 18][k];
  m.to((x, y) => {
    const d =
      hypot(x - nx, y - ny) / (rh + (nhieu(atan2(y - ny, x - nx) * 2.5 + 9, 1, 5) - 0.5) * 7);
    return d < 1 ? [d > 0.72 ? D.toi : D.nau, (d > 0.72 ? 220 : 120) * mo] : null;
  });
  // khe nứt chỉ hiện ở chỗ sóng đã qua: khe toả gãy khúc + từng quãng đường vỡ, to nhỏ và đứt quãng
  const khe = k < 4 ? bacHo : [[0, D.toi, 215]];
  for (const [i, [g, v]] of KHE.entries()) {
    const [a, b] = [vanhVo(v, g), min(song, vanhVo(v + 1, g))];
    if (b - a < 5) continue;
    const day = (1 + bam(i, 21) * 1.5) * (abs(b - song) < 25 ? 1.3 : 1);
    const ds = gay(doi(nx, ny, g, a), doi(nx, ny, g, b), 4, 2.6, i);
    net(m, ds, (t) => day * (1 - t * 0.55), khe, mo);
  }
  for (let v = 1; v <= 3; v++)
    for (let i = 0; i < 9 + v * 3; i++) {
      const n = 9 + v * 3;
      if (bam(i, v, 13) < 0.34) continue; // đứt quãng
      const ds = Array.from({ length: 12 }, (_, j) => {
        const g = ((i + j / 11) / n) * TAU;
        return doi(nx, ny, g, vanhVo(v, g));
      });
      if (hypot(ds[5][0] - nx, ds[5][1] - ny) > song + 6) continue;
      net(m, ds, (t) => (0.6 + bam(i, v, 14) * 1.4) * (0.4 + sin(PI * t)), khe, mo);
    }
  // phiến đang bật: vẽ từ xa tới gần
  const bat = PHIEN.map((q) => ({ ...q, h: max(0, 1 - abs(q.r - song) / 19) }))
    .filter((q) => q.h > 0.05 && k < 4 && bam(floor(q.g * 20), 17) > 0.14)
    .sort((a, b) => sin(a.g) * a.r - sin(b.g) * b.r);
  for (const { P, r, g, h } of bat) {
    const cao = 9 * h * (0.25 + bam(floor(g * 9), 3) * 1.15);
    // nghiêng: mép trong hất cao hơn mép ngoài; phiến phía dưới hình dịch lên nên không ra khỏi vùng
    const Q = P.map(([R, gg]) => {
      const [x, y] = doi(nx, ny, gg, min(96, r + (R - r) * 0.86));
      return [x, max(6, y - cao * (R < r ? 1.25 : 0.6))];
    });
    phien(m, Q, cao * 0.75 + 2, 252 * mo, D.nau);
  }
  // đá vụn tung theo sóng
  if (k >= 1)
    for (let i = 0; i < 30; i++) {
      const [x, y] = doi(nx, ny, i * 2.4, min(93, song * (0.45 + bam(i, 4) * 0.5)));
      manh(
        m,
        x,
        y - [0, 13, 12, 5, 0, 0][k] * bam(i, 6),
        max(1.6, 4.4 - k * 0.5),
        i + k,
        DA,
        245 * mo,
      );
    }
  if (k <= 1)
    net(
      m,
      cung(nx, ny, [16, 30][k], [16, 30][k], 0, TAU, 60),
      (t) => 1.6 + sin(t * TAU * 5),
      bacHo,
    );
  return xenTron(m, [nx, ny], 108);
}

/** CT-22 Thiết Bì Hộ Thể: hai nửa giáp sắt đinh tán từ hai bên ập vào khoá quanh thân, toé lửa ở hai mối ghép; vệt bóng thép chạy dọc giáp, rồi gỉ bong từng tấm. */
function thietBi(k) {
  const m = new Man(118, 114);
  const [nx, ny] = [59, 60];
  const mo = [0.85, 1, 1, 1, 1, 1, 1, 0.55][k];
  const ho = [10, 4, 0, 0, 0, 0, 0, 3][k];
  const lap = k >= 3 && k <= 6 ? k - 3 : -1; // khung 3-6 lặp
  const F = {
    trang: 0xf4faff,
    sang: 0xb4c0cc,
    vua: 0x74828f,
    toi: 0x3c4650,
    vien: 0x12161c,
    gi: 0x9a5428,
  };
  for (const s of [-1, 1]) {
    const cx = nx + s * ho;
    // năm tấm mỗi bên, chồng mép từ trên xuống; hở ở đỉnh và đáy
    for (let i = 4; i >= 0; i--) {
      if (k === 7 && bam(i, s + 5) < 0.45) continue;
      const g0 = -PI / 2 + 0.2 + i * 0.555;
      const g1 = g0 + 0.62;
      const E = (g, r) => [cx + s * cos(g) * (31 + r), ny + sin(g) * (28 + r)];
      const day = 12.5 - abs(i - 2) * 1.2;
      const gm = (g0 + g1) / 2;
      mang(
        m,
        [
          [...E(g0, 0), 1],
          [...E(g0, day), 1],
          [...E(gm, day + 4.5), 1],
          [...E(g1, day), 1],
          [...E(g1, 0), 1],
          E(gm, 1),
        ],
        (x, y, e) => {
          const r = hypot((x - cx) / 31, (y - ny) / 28);
          const g = atan2((y - ny) / 28, ((x - cx) / 31) * s);
          // vệt bóng: một vệt mỗi bên, bốn khung đi hết đúng một lượt từ trên xuống
          if (lap >= 0) {
            const v = ((((g + PI / 2) / PI - lap / 4 - 0.13) % 1) + 1) % 1;
            const doc = v + (r - 1.2) * 0.12; // vệt nằm xiên
            if (doc > 0.02 && doc < 0.055) return F.trang;
            if (doc > 0 && doc < 0.085) return r > 1.36 ? F.vua : F.sang;
          }
          if (e < 2.4) return F.toi;
          if (k === 7 && nhieu(x * 0.3, y * 0.3, 2) > 0.5) return F.gi;
          return r > 1.3 ? F.toi : r > 1.16 ? F.vua : F.sang;
        },
        F.vien,
        255 * mo,
        1.1,
      );
      // đinh tán
      for (const g of [g0 + 0.14, g1 - 0.14]) {
        const [x, y] = E(g, day * 0.55);
        m.to((u, v) => {
          const d = hypot(u - x, v - y);
          return d < 2.1 ? [d > 1.4 ? F.vien : v < y ? F.trang : F.vua, 255 * mo] : null;
        });
      }
    }
  }
  // khoá hình thoi chốt hai mối ghép
  if (k >= 2 && k <= 6)
    for (const s of [-1, 1]) {
      const y = ny + s * 36;
      const thoi = [
        [nx - 9, y, 1],
        [nx, y - 8, 1],
        [nx + 9, y, 1],
        [nx, y + 8, 1],
      ];
      mang(m, thoi, (_x, v) => (v < y ? F.sang : F.vua), F.vien, 255, 1.2);
      m.to((x, v) => (hypot(x - nx, v - y) < 2.6 ? [v < y ? D.ho : 0xa84c10, 255] : null));
    }
  // toé lửa ở mối ghép trên và dưới
  if (k === 2 || k === 3)
    for (const [y, d] of [
      [ny - 40, -1],
      [ny + 40, 1],
    ])
      for (let i = 0; i < 9; i++) {
        const g = (d * PI) / 2 + (i - 4) * 0.33;
        const L = [15, 9][k - 2] * (0.6 + bam(i, d + 2) * 0.5);
        net(
          m,
          [doi(nx, y, g, k === 2 ? 2 : 8), doi(nx, y, g, (k === 2 ? 2 : 8) + L)],
          (t) => 1.7 * (1 - t * 0.8),
          bacHo,
        );
      }
  if (k <= 1)
    for (const s of [-1, 1])
      for (let i = -2; i <= 2; i++) {
        const x = nx + s * (ho + 33);
        net(
          m,
          [
            [x, ny + i * 11],
            [x + s * [10, 8][k], ny + i * 11],
          ],
          (t) => 1.3 * (1 - t),
          [[0, F.trang, 150]],
        );
      }
  return m;
}

/** CT-23 Yêu huyết tái sinh: mạch máu bò trên đất từ rìa về thân, nhịp đập dồn vào trong, giọt huyết nổi lên; cuối cùng loé vòng thịt da liền lại. */
function yeuHuyet(k) {
  const m = new Man(120, 116);
  const [nx, ny] = [60, 62];
  const H = { loe: 0xffc8b0, sang: 0xff5a4c, vua: 0xc81c34, toi: 0x6a0a20, vien: 0x2c020e };
  const lap = k >= 2 && k <= 5 ? k - 2 : k; // khung 2-5 lặp
  const mo = [0.85, 1, 1, 1, 1, 1, 0.9, 0.28][k];
  const dai = [0.45, 0.8, 1, 1, 1, 1, 0.6, 0.35][k];
  const R1 = 55;
  const R0 = 24;
  const E = (g, r) => [nx + cos(g) * r, ny + sin(g) * r * 0.94];
  for (let i = 0; i < 12; i++) {
    const g = (i / 12) * TAU + 0.2 + bam(i, 1) * 0.28;
    const n = 30;
    const mach = Array.from({ length: n + 1 }, (_, j) => {
      const t = j / n; // 0 ngoài rìa .. 1 sát thân
      return E(g + sin(t * 6 + i * 2) * 0.13, R1 - (R1 - R0) * t);
    });
    const hien = mach.slice(
      floor((1 - dai) * (k >= 6 ? 0 : n)),
      k >= 6 ? floor(n * dai) + 2 : n + 1,
    );
    if (hien.length < 3) continue;
    const rong = (t) => 0.7 + t * 1.3;
    net(m, hien, (t) => rong(t) + 0.9, [[0, H.vien, 200]], mo);
    net(
      m,
      hien,
      rong,
      [
        [0.5, H.vua, 240],
        [0, H.toi, 225],
      ],
      mo,
    );
    // nhánh con
    for (const [t, s] of [
      [0.12, 1],
      [0.3, -1],
      [0.52, 1],
    ]) {
      if (1 - t > dai || k >= 6) continue;
      const p = mach[floor(t * n)];
      const huong = atan2(p[1] - ny, p[0] - nx) + s * 0.75;
      net(
        m,
        [p, doi(...p, huong, 5), doi(...p, huong + s * 0.6, 10)],
        (u) => 1.25 * (1 - u),
        [[0, H.vua, 225]],
        mo,
      );
    }
    // nhịp đập: bướu sáng chạy từ rìa vào, mỗi khung một phần tư chặng
    if (k >= 1 && k <= 5) {
      const t = ((lap / 4 + (i % 2) * 0.5) % 1) * 0.92 + 0.04;
      const [x, y] = mach[floor(t * n)];
      m.to((u, v) => {
        const d = hypot(u - x, v - y) / (1.9 + t * 1.6);
        return d < 1 ? [d < 0.55 ? H.loe : H.sang, 250] : null;
      });
    }
  }
  // vành huyết quanh chân trùm, giữa để trống
  net(
    m,
    cung(nx, ny, R0 + 2, (R0 + 2) * 0.94, 0, TAU, 80),
    (t) => (k >= 6 ? 1 : 1.5) + 0.8 * sin(t * TAU * 9 + lap * (PI / 2)),
    [
      [0.55, H.sang, 235],
      [0, H.toi, 205],
    ],
    k === 0 ? 0.6 : mo,
  );
  // giọt huyết nổi lên: sáu cột, bốn khung lặp đi hết một chặng
  if (k >= 1 && k <= 6)
    for (let i = 0; i < 8; i++) {
      const g = (i / 8) * TAU + 0.5;
      const t = (lap / 4 + bam(i, 3)) % 1;
      const [x, y] = E(g, 35 + bam(i, 4) * 8);
      if (y - t * 22 > 8)
        giot(m, x, y - t * 22, 2.9 - t * 1.2, -PI / 2, 1 - t * 0.35, [H.loe, H.vua, H.toi]);
    }
  // liền da: vòng sáng nở từ thân ra
  if (k >= 6) {
    const r = [34, 47][k - 6];
    net(
      m,
      cung(nx, ny, r, r * 0.94, 0, TAU, 90),
      () => [4, 2.2][k - 6],
      [
        [0.6, 0xfff4e0, 250],
        [0.3, H.loe, 230],
        [0, H.sang, 150],
      ],
      [1, 0.68][k - 6],
    );
    for (let i = 0; i < 12; i++) {
      const [x, y] = E((i / 12) * TAU + 0.1, r + [7, 6][k - 6]);
      m.sao(x, y, [3, 2][k - 6], H.loe, 0xffffff, 230 * [1, 0.7][k - 6]);
    }
  }
  return m;
}

/** CT-24 Triệu Hắc Hùng: đất gồ lên, bốn vuốt mỗi bên thọc ra xé toạc ụ đất, đất tung, còn lại miệng hang tối cho gấu con chui ra. */
function trieuHung(k) {
  const m = new Man(104, 92);
  const [nx, ny] = [52, 66];
  const mo = [1, 1, 1, 1, 1, 0.95, 0.7, 0.35][k];
  const cao = [7, 15, 21, 21, 13, 7, 6, 5][k];
  const xe = [0, 0, 15, 20, 22, 22, 22, 22][k]; // nửa bề rộng miệng hang
  const rong = [20, 30, 34, 36, 37, 37, 37, 37][k];
  // ụ đất: vòm phân tầng, có miệng hang hở dần
  // giữa ụ bị xé trũng xuống, hai nửa dạt sang hai bên
  const vom = (x) =>
    cao *
    max(0, 1 - ((x - nx) / rong) ** 2) ** 0.7 *
    (xe ? 0.1 + 0.9 * em(0.35, 1.15, abs(x - nx) / xe) : 1);
  m.to((x, y) => {
    if (abs(x - nx) > rong) return null;
    const goc = ny + 9 * (1 - ((x - nx) / rong) ** 2) ** 0.5;
    const tren = ny - vom(x) - (nhieu(x * 0.32, 2, 7) - 0.5) * 5;
    if (y < tren || y > goc) return null;
    const h = hypot((x - nx) / (xe || 1), (y - ny - 1.5) / 7);
    if (xe && h < 1) return [h > 0.8 ? D.nau : D.vien, 225 * mo];
    if (y - tren < 1.3) return [D.vien, 245 * mo];
    if (y - tren < 4) return [x < nx + 4 ? D.kem : D.sang, 250 * mo];
    const tang = nhieu(x * 0.14, y * 0.42, 8);
    return [tang > 0.62 ? D.sang : tang > 0.36 ? D.vua : D.nau, 245 * mo];
  });
  // khe nứt hổ phách trước khi vỡ
  if (k <= 2)
    for (let i = 0; i < 5; i++) {
      const g = -PI / 2 + (i - 2) * 0.62;
      const L = [8, 18, 25][k];
      net(
        m,
        gay(
          [nx, ny - cao * 0.45],
          [nx + cos(g) * L * 1.15, ny - cao * 0.45 + sin(g) * L * 0.62],
          4,
          2.8,
          i,
        ),
        (t) => 1.8 * (1 - t * 0.7),
        bacHo,
      );
    }
  // vuốt thọc lên rồi cào ngang ra hai bên
  if (k >= 1 && k <= 4)
    for (const s of [-1, 1])
      for (let i = 0; i < 3; i++) {
        const L = [0, 17, 33, 33, 19][k] * (1 - abs(i - 1) * 0.14);
        const x = nx + s * ([0, 10, 13, 18, 21][k] + i * [0, 9, 9, 9.6, 9][k]);
        const y = ny - vom(x) * 0.72 + 1;
        const nga = s * [0, 0.25, 0.5, 0.95, 1.2][k];
        const tip = [x + sin(nga) * L, y - cos(nga) * L];
        const giua = [(x + tip[0]) / 2 - s * 3.4, (y + tip[1]) / 2 - 2];
        mang(
          m,
          [
            [x - 3.8, y + 2],
            [giua[0] - 3, giua[1]],
            [...tip, 1],
            [giua[0] + 3, giua[1] + 1],
            [x + 3.8, y + 2],
          ],
          (u) => (u < (x + tip[0]) / 2 ? 0xfffbea : 0xd0b680),
          D.vien,
          255,
          0.9,
        );
      }
  // vệt cào trên không: bốn cung mỗi bên đúng lúc xé
  if (k === 3 || k === 4)
    for (const s of [-1, 1])
      for (let i = 0; i < 4; i++) {
        const r = 17 + i * 6;
        const [a, b] = k === 3 ? [-1.45, -0.55] : [-1, -0.2];
        const ds = cung(nx, ny - 6, r * 1.1, r, a, b, 24).map(([x, y]) => [nx + (x - nx) * s, y]);
        net(
          m,
          ds,
          (t) => 1.9 * sin(PI * t),
          [
            [0.4, D.kem, 235],
            [0, D.ho, 170],
          ],
          k === 3 ? 1 : 0.6,
        );
      }
  // đất tung
  if (k >= 2)
    for (let i = 0; i < 22; i++) {
      const g = -PI * (0.04 + bam(i, 1) * 0.92);
      const t = (k - 1) / 6;
      const r = 16 + (24 + bam(i, 2) * 18) * em(0, 0.8, t);
      const [x, y] = [nx + cos(g) * r * 1.05, ny - 8 + sin(g) * r + 62 * t * t];
      if (y < ny + 12) manh(m, x, y, (5 - t * 2.6) * (0.55 + bam(i, 3) * 0.6), i + k, DA, 250 * mo);
    }
  if (k >= 3 && k <= 6)
    for (let i = 0; i < 6; i++)
      bui(
        m,
        nx + (i < 3 ? -1 : 1) * (26 + (i % 3) * 7),
        ny + 4 - bam(i, 8) * 8 - (k - 3) * 2,
        8 + k,
        [0, 0, 0, 90, 85, 65, 40][k],
      );
  return m;
}

export const CT_HUNG_VUONG = {
  "CT-19": the(
    "yeu_vuong",
    "phan_than",
    110,
    100,
    8,
    [55, 76],
    phanThan,
    "Linh Hư Yêu Vương: Phân thân huyễn ảnh (summon)",
    "mặt nạ yêu có sừng kết từ khói tím, tách ra hai ảnh rỗng, rạn vỡ rồi tan (hiện ở chỗ từng phân thân ra)",
  ),
  "CT-20": the(
    "u_hung_vuong",
    "ham_son_trong_chuong",
    170,
    100,
    8,
    [120, 50],
    hamSon,
    "U Hùng Vương: Hám Sơn Trọng Chưởng (charge)",
    "bàn tay gấu bằng đá đẩy phía trước, năm rãnh vuốt cày dài, phiến đất bật hai mép đường",
    { bam: true },
  ),
  "CT-21": the(
    "u_hung_vuong",
    "dap_dat_trung",
    204,
    204,
    6,
    [102, 102],
    dapDatTrong,
    "U Hùng Vương: Đập đất trọng (circleAt)",
    "mặt đất vỡ thành phiến, sóng nâng từng vành phiến bật lên rồi rơi, khe nứt ánh hổ phách",
  ),
  "CT-22": the(
    "u_hung_vuong",
    "thiet_bi_ho_the",
    118,
    114,
    8,
    [59, 87],
    thietBi,
    "U Hùng Vương: Thiết Bì Hộ Thể (buff)",
    "hai nửa giáp sắt đinh tán ập vào khoá quanh thân, toé lửa, vệt bóng thép chạy, rồi gỉ bong",
    { bam: true, pha: { lap: [3, 6] } },
  ),
  "CT-23": the(
    "u_hung_vuong",
    "yeu_huyet_tai_sinh",
    120,
    116,
    8,
    [60, 62],
    yeuHuyet,
    "U Hùng Vương: Yêu huyết tái sinh (heal)",
    "mạch máu bò từ rìa về thân, nhịp đập dồn vào trong, giọt huyết nổi lên, cuối cùng loé vòng liền da",
    { pha: { lap: [2, 5] } },
  ),
  "CT-24": the(
    "u_hung_vuong",
    "goi_hung",
    104,
    92,
    8,
    [52, 66],
    trieuHung,
    "U Hùng Vương: Triệu Hắc Hùng (summon)",
    "ụ đất gồ lên, vuốt gấu thọc ra xé toạc, còn lại miệng hang tối (hiện ở chỗ từng con ra)",
  ),
};
