// Cảnh quan Uy Vân vẽ RIÊNG từng loài (QUYET_DINH_M3 mục 96 điểm 5, mục 100): kinh đô cháy trong huyết trận, đen than và đỏ gạch, than hồng còn âm ỉ trong kẽ.
// `HINH[slug] = { dang, ve(màu, dáng) -> Tranh }`, `màu` theo cột `Biến thể` của docs/canh-quan/uy_van.md; mọi điểm ảnh đặc hẳn (tờ không nhận bán trong suốt).
// Dấu riêng của vùng: kẽ than hồng (`than`), khối gạch xây vỡ thay cho đá tự nhiên (`gach`), tro xám phủ mặt trên (`phuTro`), hoa cánh cuốn như móng.
import { coBong, cucDai, hoaChuong, hoaLiTi } from "../bai-hoa.mjs";
import { bam, tong, Tranh } from "../net.mjs";
import { kho, khoiDa } from "./ho-lam-hai.mjs";

const VIEN = 0x140a10;
const NEN_TOI = 0x6c5e4e; // bóng tiếp đất: tông tối của mặt cỏ, đặc
const TRO = [0x6e6664, 0x948c88, 0xbab2ac, 0xdcd6d0];
const DA = [0x241418, 0x4a2a2a, 0x7a4640, 0xa4645a, 0xc88c7c, 0xeabcaa];
const DEN = [0x120c12, 0x261c22, 0x42343a, 0x645458, 0x8c7c7c, 0xb8aaa8];
const GO = [0x140e12, 0x2c2024, 0x4a3834, 0x6e564a, 0x9c8270];
const HUYET = [0x260a12, 0x541620, 0x8a2630, 0xbc4440, 0xe8806c];
const THAN = [0x7a1c14, 0xd4481c, 0xfc9434, 0xffe08c];
const LA_DEN = [0x10141a, 0x1e262a, 0x323e3e, 0x4c5a54, 0x70806e, 0xa0ac90];
const LA_NAU = [0x1a1214, 0x302422, 0x4c3c34, 0x6c5a4a, 0x94806a, 0xc0ae90];
const TIM = [0x1e0c2c, 0x401c54, 0x743488, 0xb45cb8, 0xf0b0e4];
const DO_TIM = [0x280a20, 0x5c1840, 0xa03060, 0xdc6088, 0xffb8c4];
const XAM = [0x1c1c22, 0x36363e, 0x585860, 0x808088, 0xb0b0b4];
const DEN_LUA = [0xc03c14, 0xf4882c, 0xffc860, 0xfff4c0];
const HONG = [0x5c2836, 0x984c58, 0xcc8080, 0xf0b8ac];
const CO = [
  [0x3c3230, 0x5c4e46, 0x7c6c5e, 0xa49482, 0xd2c4b0],
  [0x46301e, 0x6c4e30, 0x967044, 0xbe9860, 0xe6ca94],
  [0x3a383c, 0x5a565a, 0x807c7c, 0xaaa4a0, 0xd8d2cc],
];

/** Bóng tiếp đất bằng đốm đặc so le, chỉ vào chỗ trống. */
function bong(v, cx, cy, rx, ry) {
  for (let y = Math.floor(cy - ry); y <= cy + ry; y++)
    for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
      const d = ((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2;
      if (d >= 1 || !v.s.inside(x, y) || v.s.alpha(x, y)) continue;
      if (d < 0.5 || (x + y) % 2 === 0) v.px(x, y, NEN_TOI);
    }
}
const vo = (R, hat) => (x, y, s) => tong(R, s * 0.94 + (bam(x, y >> 2, hat) - 0.5) * 0.24);
/** Chép tranh con (đã viền riêng) lên tranh lớn. */
function chep(v, t) {
  for (let y = 0; y < t.h; y++)
    for (let x = 0; x < t.w; x++) if (t.dac(x, y)) v.px(x, y, t.mau(x, y));
}
function lop(v, ve, { vien = VIEN, sang = 0.6, khuat = 0.8 } = {}) {
  const t = new Tranh(v.w, v.h);
  ve(t);
  t.vien(vien, { sang, khuat });
  chep(v, t);
}
/** Khối hộp phẳng có cạnh sáng trái, cạnh tối phải. */
function hop(v, x0, y0, x1, y1, R, hat = 0) {
  for (let y = y0; y <= y1; y++)
    for (let x = x0; x <= x1; x++) {
      const l =
        x === x0 || y === y0
          ? 0.86
          : x === x1
            ? 0.22
            : y === y1
              ? 0.34
              : 0.6 + (hat ? (bam(x, y, hat) - 0.5) * 0.18 : 0);
      v.px(x, y, tong(R, l));
    }
}
/** Chân cỏ úa sát vật. */
function chanCo(v, ds, y0) {
  for (const x of ds) {
    v.px(x, y0, CO[0][0]);
    v.px(x + 1, y0, CO[0][0]);
    v.px(x, y0 - 1, CO[0][2]);
    v.px(x - 1, y0 - 2, CO[0][3]);
    v.px(x + 2, y0 - 1, CO[1][2]);
    v.px(x + 2, y0 - 2, CO[1][3]);
  }
}
/** Tro đọng ở mặt trên: điểm đặc nào phía trên trống thì phủ, thưa theo `ti`. */
function phuTro(v, ti, hat, tu = 0, den = v.h) {
  const G = [];
  for (let x = 0; x < v.w; x++)
    for (let y = Math.max(1, tu); y < den; y++)
      if (v.dac(x, y) && !v.dac(x, y - 1) && bam(x >> 1, y >> 2, hat) < ti) G.push([x, y]);
  for (const [x, y] of G) {
    v.px(x, y, TRO[2]);
    if (v.dac(x, y + 1)) v.px(x, y + 1, TRO[1]);
  }
}
/** Kẽ than hồng theo gãy khúc: lõi sáng ở giữa, tắt dần hai đầu, viền đỏ sẫm; chỉ trên điểm đặc. */
function than(v, pts, sang = 1) {
  const D = [];
  for (let i = 1; i < pts.length; i++) {
    const [[a, b], [c, e]] = [pts[i - 1], pts[i]];
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(c - a), Math.abs(e - b))));
    for (let k = i === 1 ? 0 : 1; k <= n; k++)
      D.push([Math.round(a + ((c - a) * k) / n), Math.round(b + ((e - b) * k) / n)]);
  }
  D.forEach(([x, y], i) => {
    if (!v.dac(x, y)) return;
    const q = 1 - Math.abs((i / Math.max(1, D.length - 1)) * 2 - 1);
    v.px(x, y, THAN[Math.min(3, Math.max(0, Math.round(q * 3 * sang + (bam(x, y, 7) - 0.5))))]);
    if (q > 0.35 && v.dac(x + 1, y) && !D.some(([a, b]) => a === x + 1 && b === y))
      v.px(x + 1, y, THAN[0]);
  });
}
/** Tàn lửa bay lên, chỉ vào chỗ trống. */
function tan(v, ds) {
  ds.forEach(([x, y], i) => {
    if (v.s.inside(x, y) && !v.dac(x, y)) v.px(x, y, THAN[1 + (i % 2)]);
  });
}

// ------------------------------------------------------------------ CÂY
/** Hòe cháy: thân rỗng ruột còn than đỏ, nửa tán trụi, nửa tán lá đen rách. */
function hoe(m, d) {
  const v = new Tranh(64, 64);
  const R = m === 0 ? GO : XAM;
  v.khoi(
    [
      [
        [30, 58, 11, 30, 40, 7.6],
        [27, 41, 5.4, 15, 25, 3],
        [33, 41, 5.4, 44, 22, 3],
        [31, 38, 3.4, 30, 14, 1.4],
        [43, 26, 2.2, 57, 17, 0.9],
        [45, 22, 1.8, 46, 7, 0.7],
        [16, 27, 2, 5, 19, 1],
        [20, 61, 3, 6, 62.4, 1],
        [41, 61, 3, 57, 62.4, 1],
      ],
      [
        [33, 58, 11, 35, 42, 7.4],
        [38, 42, 5, 49, 27, 3],
        [31, 42, 5, 22, 22, 2.8],
        [34, 38, 3, 37, 13, 1.4],
        [22, 26, 2, 7, 18, 0.9],
        [21, 22, 1.8, 18, 6, 0.7],
        [48, 29, 2, 59, 24, 1],
        [23, 61, 3, 8, 62.4, 1],
        [44, 61, 3, 59, 62.4, 1],
      ],
    ][d],
    (x, y, s) => {
      const vay = (y + (x >> 2) * 3) % 7 === 0 || (x + (y >> 3) * 2) % 6 === 0 ? -0.24 : 0;
      return tong(R, s * 1 + vay + (bam(x, y >> 2, 11) - 0.5) * 0.16);
    },
    { dinh: 0.7, day: 6 },
  );
  v.vien(VIEN);
  const [hx, hy] = d ? [34, 49] : [30, 49];
  for (let y = hy - 9; y <= hy + 8; y++)
    for (let x = hx - 5; x <= hx + 5; x++) {
      const q = ((x + 0.5 - hx) / (4.4 - (hy - y) * 0.1)) ** 2 + ((y + 0.5 - hy) / 8.4) ** 2;
      if (q < 1)
        v.px(
          x,
          y,
          q > 0.7
            ? VIEN
            : y > hy + 3
              ? THAN[(x + y) % 3 === 0 ? 3 : (x * 2 + y) % 3 ? 2 : 1]
              : y > hy
                ? THAN[(x + y) % 2]
                : 0x2a0c10,
        );
      else if (q < 1.36 && v.dac(x, y)) v.px(x, y, THAN[y > hy - 2 ? 1 : 0]);
    }
  than(
    v,
    d
      ? [
          [38, 39],
          [42, 34],
          [47, 29],
        ]
      : [
          [35, 38],
          [39, 31],
          [43, 25],
        ],
  );
  than(
    v,
    d
      ? [
          [30, 37],
          [25, 29],
          [22, 24],
        ]
      : [
          [26, 38],
          [21, 32],
          [17, 27],
        ],
    0.7,
  );
  (d
    ? [
        [56, 22, 7, 5],
        [44, 15, 12, 7.4],
        [34, 9, 9, 6],
      ]
    : [
        [7, 18, 6.6, 5],
        [18, 15, 12, 7.4],
        [30, 9, 10, 6],
      ]
  ).forEach((c, i) =>
    lop(v, (t) => {
      t.tan([c, [c[0] + 3, c[1] + 2, c[2] * 0.7, c[3] * 0.8]], m === 0 ? LA_NAU : LA_DEN, {
        hat: 13 + d * 5 + i,
        la: 2,
      });
      // mép lá cháy đỏ
      for (let y = 63; y > 0; y--)
        for (let x = 0; x < 64; x++)
          if (t.dac(x, y) && !t.dac(x, y + 1) && bam(x, y, 17 + i) < 0.3)
            t.px(x, y, THAN[bam(x, 1, 19) < 0.4 ? 2 : 1]);
    }),
  );
  phuTro(v, 0.24, 21 + d, 2, 56);
  tan(
    v,
    d
      ? [
          [14, 12],
          [10, 30],
          [27, 3],
          [54, 38],
          [12, 44],
        ]
      : [
          [52, 10],
          [54, 30],
          [40, 4],
          [9, 40],
          [52, 46],
        ],
  );
  chanCo(v, [5, 22, 48], 63);
  bong(v, 32, 61.6, 30, 2.4);
  return v;
}
/** Tùng đen: cành võng xuống từng đôi như áo tơi, tro nặng trên vai. */
function tung(m, d) {
  const v = new Tranh(32, 48);
  const R = m === 0 ? LA_DEN : LA_NAU;
  const cx = [15.5, 14.5, 16.5][d];
  v.khoi([[cx, 47, 2.6, cx + [0, 1.4, -1.6][d], 6, 0.8]], vo(GO, 31), { dinh: 0.3, day: 2 });
  v.vien(VIEN);
  const T = [
    [
      [30, 13, 14],
      [22, 11, 13],
      [14, 8.6, 11],
      [7, 6, 9],
      [2, 3.6, 7],
    ],
    [
      [29, 14, 13],
      [20, 9, 13],
      [13, 10.6, 11],
      [6, 5, 10],
      [1, 3, 7],
    ],
    [
      [32, 11, 13],
      [24, 13.4, 12],
      [15, 8, 13],
      [8, 7.6, 9],
      [2, 3.4, 8],
    ],
  ][d];
  T.forEach(([y0, rx, dai], i) =>
    lop(v, (t) => {
      for (let x = Math.ceil(cx - rx); x <= cx + rx; x++) {
        if (x < 0 || x > 31) continue;
        const a = (x - cx) / rx;
        const tren = y0 + a * a * dai * 0.62;
        const rua = bam(x, i, 33 + d) * 4 + (x % 3 === 0 ? 2.4 : 0);
        const duoi = y0 + dai * (0.42 + 0.5 * a * a) + rua - 1;
        for (let y = Math.round(tren); y <= Math.min(45, duoi); y++) {
          const k = (duoi - y) / Math.max(3, duoi - tren);
          t.px(
            x,
            y,
            tong(
              R,
              0.1 +
                k * 0.6 -
                a * 0.14 +
                (x % 3 === 1 ? 0.12 : 0) +
                (bam(x, y >> 1, 35 + i) - 0.5) * 0.18,
            ),
          );
        }
      }
    }),
  );
  phuTro(v, 0.36, 37 + d, 2, 40);
  chanCo(v, [8, 20], 47);
  bong(v, 15, 46.4, 12, 1.6);
  return v;
}
/** Cây khô nhuộm huyết: thân toác dọc, lớp gỗ đỏ lộ giữa hai mảng vỏ đen. */
function cayKho(m, d) {
  const v = new Tranh(32, 32);
  const L = m === 0 ? [HUYET[0], 0x64282a, 0x984840, 0xc47860, 0xecb494] : HUYET;
  v.khoi(
    [
      [
        [14, 30, 4, 13, 18, 2.8],
        [12, 19, 2, 6, 7, 0.9],
        [15, 19, 2, 23, 11, 1],
        [22, 12, 0.8, 24, 4, 0.5],
        [8, 11, 0.7, 2, 9, 0.4],
        [10, 30.6, 1.4, 4, 31, 0.6],
      ],
      [
        [17, 30, 4, 16, 20, 3],
        [16, 21, 2.6, 18, 5, 1.4],
        [15, 21, 1.8, 6, 15, 0.9],
        [6, 15, 0.7, 4, 9, 0.4],
        [18, 12, 1, 27, 8, 0.5],
        [21, 30.6, 1.4, 28, 31, 0.6],
      ],
      [
        [12, 30, 3.8, 15, 21, 2.8],
        [15, 21, 2.4, 11, 11, 1.4],
        [11, 11, 1.1, 18, 3, 0.6],
        [16, 21, 1.8, 26, 16, 0.9],
        [26, 16, 0.7, 29, 10, 0.4],
        [11, 13, 0.8, 4, 12, 0.4],
      ],
      [
        [11, 30, 3, 8, 15, 1.7],
        [19, 30, 3.2, 22, 10, 1.7],
        [8, 16, 1, 3, 9, 0.5],
        [8, 16, 1, 13, 8, 0.5],
        [22, 13, 1, 28, 7, 0.5],
        [22, 12, 0.9, 18, 4, 0.5],
      ],
    ][d],
    vo(GO, 41 + d),
    { dinh: 0.4, day: 3 },
  );
  v.vien(VIEN);
  const thoi = (x0, y0, x1, y1, w) => {
    for (let y = y0; y <= y1; y++) {
      const q = (y - y0) / (y1 - y0);
      const c = x0 + (x1 - x0) * q + Math.sin(y * 0.7) * 0.6;
      const r = Math.sin(q * Math.PI) ** 0.6 * w;
      for (let x = Math.round(c - r); x <= c + r; x++)
        if (v.dac(x, y) && v.mau(x, y) !== VIEN)
          v.px(x, y, L[x < c - r + 0.8 ? 1 : (x + (y >> 2)) % 3 === 0 ? 4 : (x + y) % 4 ? 3 : 2]);
    }
  };
  if (d === 0) thoi(13, 15, 14, 28, 2);
  else if (d === 1) thoi(17, 9, 17, 28, 1.8);
  else if (d === 2) thoi(13, 13, 13, 28, 1.8);
  else {
    thoi(9, 18, 10, 28, 1.2);
    thoi(21, 13, 20, 28, 1.4);
  }
  // nhựa đỏ nhỏ giọt ở đầu cành
  for (const [x, y] of [
    [
      [23, 13],
      [4, 11],
    ],
    [
      [7, 17],
      [25, 11],
    ],
    [
      [25, 19],
      [6, 14],
    ],
    [
      [27, 10],
      [4, 12],
    ],
  ][d]) {
    v.px(x, y, HUYET[3]);
    v.px(x, y + 1, HUYET[2]);
  }
  phuTro(v, 0.3, 45 + d, 1, 24);
  chanCo(v, [[24], [5], [22], [14]][d], 31);
  bong(v, 15, 30.4, 12, 1.4);
  return v;
}
/** Liễu đen: rèm cành mảnh rũ, đầu cành còn đốm than. */
function lieu(m, d) {
  const v = new Tranh(32, 48);
  const R = m === 0 ? DEN : [0x141a20, 0x26323a, 0x40505a, 0x62747c, 0x90a2a6, 0xc4d0d0];
  v.khoi(
    d
      ? [
          [19, 46, 3.2, 12, 32, 2.2],
          [12, 32, 2, 17, 11, 1.2],
          [14, 24, 1.2, 25, 15, 0.7],
        ]
      : [
          [12, 46, 3.2, 19, 33, 2.2],
          [19, 33, 2, 14, 11, 1.2],
          [17, 24, 1.2, 6, 16, 0.7],
        ],
    vo(GO, 51),
    { dinh: 0.5, day: 2.8 },
  );
  v.vien(VIEN);
  for (const lp of [0, 1])
    for (let k = 0; k < 12; k++) {
      const x0 = 1.6 + k * 2.6 + lp * 1.1;
      const a = (x0 - 15.5) / 15;
      const y0 = 7 + a * a * 10;
      const dai = 12 + bam(k, d, 53 + lp) * 24;
      if (lp && Math.abs(a) < 0.3) continue;
      for (let i = 0; i < dai && y0 + i < 45; i++) {
        const x = x0 + a * 1.6 * Math.sin((i / dai) * 2) + ((d ? 1 : -1) * (i * i)) / 500;
        const het = i > dai - 2 || y0 + i > 43;
        v.px(x, y0 + i, het && k % 3 === 0 ? THAN[2] : R[1 + lp + (i % 5 === 0 ? 1 : 0)]);
        if (i % 4 === k % 4) v.px(x + 1, y0 + i, R[lp + 2]);
      }
    }
  lop(v, (t) =>
    t.tan(
      d
        ? [
            [8, 13, 7.6, 5],
            [24, 12, 7, 5.6],
            [17, 6.6, 10, 5.4],
          ]
        : [
            [23, 13, 8, 5],
            [7.6, 12, 7, 5.6],
            [14, 6.6, 10, 5.4],
          ],
      R,
      { hat: 55 + d, la: 2 },
    ),
  );
  phuTro(v, 0.4, 57 + d, 1, 14);
  chanCo(v, [4, 24], 47);
  bong(v, 15, 46.4, 12, 1.6);
  return v;
}
/** Cây non: thân cháy đen bọc tro, chùm lá quăn, ngọn còn than. */
function cayNon(m, d) {
  const v = new Tranh(32, 32);
  const R = m === 0 ? LA_NAU : LA_DEN;
  const nhanh = [
    [
      [14, 30, 1.8, 15, 9, 0.8],
      [15, 19, 0.8, 23, 13, 0.5],
      [14, 16, 0.8, 7, 11, 0.5],
    ],
    [
      [17, 30, 1.8, 13, 17, 1.1],
      [13, 17, 0.9, 9, 7, 0.5],
      [14, 18, 0.9, 23, 9, 0.5],
    ],
    [
      [12, 30, 1.8, 15, 18, 1.1],
      [15, 18, 0.9, 22, 6, 0.5],
      [14, 20, 0.8, 5, 15, 0.5],
    ],
  ][d];
  v.khoi(nhanh, vo(DEN, 61 + d), { dinh: 0.3, day: 1.8 });
  v.vien(VIEN);
  const ngon = nhanh.map(([, , , x, y]) => [x, y]).filter((_, i) => i !== (d ? 0 : 9));
  ngon.forEach(([x, y], i) => {
    lop(v, (t) => t.tan([[x, y + 2, 5.4 - i * 0.6, 3.6]], R, { hat: 63 + d * 3 + i, la: 2 }));
    v.px(x, y - 2, THAN[2]);
    v.px(x, y - 3, THAN[1]);
    v.px(x + 1, y - 1, THAN[1]);
  });
  // ụ tro bọc gốc
  for (let x = 6; x < 26; x++) {
    const h = 3.4 * Math.max(0, 1 - ((x - nhanh[0][0]) / 8) ** 2);
    for (let y = Math.round(31 - h); y < 32 && h > 0; y++)
      v.px(x, y, TRO[y === Math.round(31 - h) ? 2 : (x + y) % 3 ? 1 : 0]);
  }
  bong(v, 15, 30.4, 9, 1.4);
  return v;
}
/** Trúc đỏ: ống thẳng đỏ sẫm có vệt máu loang, lá nhọn đen. */
function truc(m, d) {
  const v = new Tranh(32, 48);
  const R = m === 0 ? HUYET : [0x2a1216, 0x5a2c24, 0x8c5038, 0xb87c54, 0xe4b488];
  const ong = d
    ? [
        [6, 46, 4, 12],
        [12, 47, 13, 3],
        [19, 46, 21, 8],
        [25, 47, 28, 18],
      ]
    : [
        [7, 46, 9, 6],
        [14, 47, 13, 14],
        [19, 46, 23, 2],
        [25, 46, 27, 11],
      ];
  ong.forEach(([x0, y0, x1, y1], i) =>
    lop(v, (t) => {
      for (let y = y1; y <= y0; y++) {
        const x = Math.round(x0 + ((x1 - x0) * (y0 - y)) / (y0 - y1));
        const dot = (y + i * 4) % 9;
        for (let q = 0; q < 3; q++)
          t.px(
            x + q,
            y,
            dot === 0
              ? R[0]
              : bam(x0 + q, y >> 2, 71) < 0.24
                ? R[1]
                : R[[dot === 1 ? 4 : 3, 3, 2][q]],
          );
      }
    }),
  );
  lop(
    v,
    (t) =>
      ong.forEach(([x0, y0, x1, y1], i) => {
        for (let k = 0; k < 5; k++) {
          const q = 0.5 + k * 0.12;
          const [x, y, h] = [x0 + (x1 - x0) * q + 1, y0 + (y1 - y0) * q, (k + i) % 2 ? 1 : -1];
          for (let j = 0; j < 7; j++) {
            t.px(x + h * (1 + j), y + j * 0.8, LA_DEN[j < 2 ? 2 : j < 5 ? 3 : 4]);
            if (j < 5) t.px(x + h * (1 + j), y + 1 + j * 0.8, LA_DEN[2]);
          }
        }
      }),
    { vien: LA_DEN[0] },
  );
  phuTro(v, 0.16, 73, 2, 36);
  chanCo(v, [3, 22], 47);
  bong(v, 16, 46.4, 12, 1.6);
  return v;
}
/** Đoá hoa huyết: sáu cánh hẹp cuốn ngược, nhị dài toả như móng. */
function doaHuyet(t, cx, cy, r, H) {
  for (let i = 0; i < 6; i++) {
    const a = -Math.PI * (0.02 + (i / 5) * 0.96);
    for (let k = 0; k <= r; k += 0.5) {
      const x = cx + Math.cos(a) * k;
      const y = cy + Math.sin(a) * k * 0.9 + (k / r) ** 3 * r * 0.55;
      t.px(x, y, H[k > r * 0.7 ? 4 : k > r * 0.3 ? 3 : 2]);
      if (k > r * 0.2 && k < r * 0.8) t.px(x, y + 1, H[2]);
    }
  }
}
function hoaHuyet(m, d) {
  const v = new Tranh(32, 32);
  const H = m === 0 ? HUYET : [HONG[0], HONG[0], HONG[1], HONG[2], HONG[3]];
  const ong = [
    [
      [12, 30, 2.2, 15, 21, 1.6],
      [15, 21, 1.4, 8, 12, 0.8],
      [15, 21, 1.4, 23, 14, 0.8],
      [12, 17, 0.8, 15, 8, 0.5],
    ],
    [
      [19, 30, 2.2, 14, 22, 1.6],
      [14, 22, 1.4, 20, 11, 0.8],
      [14, 22, 1.3, 6, 17, 0.7],
      [18, 15, 0.8, 27, 15, 0.5],
    ],
    [
      [15, 30, 2.4, 14, 19, 1.4],
      [14, 19, 1, 14, 8, 0.6],
      [14, 23, 1, 24, 18, 0.6],
      [14, 21, 1, 5, 15, 0.6],
    ],
  ][d];
  v.khoi(ong, vo(GO, 81 + d), { dinh: 0.3, day: 2 });
  v.vien(VIEN);
  for (const [x, y, r] of [
    [
      [15, 9, 6],
      [7, 13, 6],
      [24, 15, 6.6],
    ],
    [
      [26, 16, 5],
      [6, 18, 5.6],
      [20, 11, 7.4],
    ],
    [
      [5, 16, 5],
      [25, 19, 5.6],
      [14, 9, 7.6],
    ],
  ][d])
    lop(v, (t) => doaHuyet(t, x, y, r, H), { vien: H[0], sang: 0.9, khuat: 0.9 });
  for (const [x, y] of [
    [22, 27],
    [26, 29],
    [7, 28],
    [4, 25],
  ])
    if (!v.dac(x, y)) {
      v.px(x, y, H[3]);
      v.px(x + 1, y, H[2]);
    }
  chanCo(v, [[20], [8], [20]][d], 31);
  bong(v, 15, 30.4, 11, 1.4);
  return v;
}
/** Mộc tím: tán là lưỡi lửa tím cuộn ngược lên trời. */
function mocTim(m, d) {
  const v = new Tranh(32, 48);
  const R = m === 0 ? TIM : DO_TIM;
  v.khoi(
    d
      ? [
          [18, 46, 3.2, 13, 35, 2.2],
          [13, 35, 2, 17, 22, 1.6],
          [13, 34, 1, 5, 28, 0.6],
        ]
      : [
          [13, 46, 3.2, 18, 35, 2.2],
          [18, 35, 2, 15, 22, 1.6],
          [18, 34, 1, 26, 28, 0.6],
        ],
    vo([0x0c0810, 0x1c1420, 0x322636, 0x503e54], 91),
    { dinh: 0.4, day: 2.8 },
  );
  v.net(
    d
      ? [
          [16, 43],
          [13, 35],
          [16, 26],
        ]
      : [
          [15, 43],
          [18, 35],
          [16, 26],
        ],
    R[3],
  );
  v.vien(0x0c0610);
  const luoi = d
    ? [
        [7, 28, 5, 18],
        [25, 27, 5, 20],
        [12, 29, 6, 25],
        [20, 29, 6.4, 28],
      ]
    : [
        [6, 27, 5, 16],
        [25, 28, 5.4, 22],
        [19, 29, 6, 24],
        [12, 29, 6.6, 28],
      ];
  for (const [bac, r, h] of [
    [0, 1, 1],
    [2, 0.6, 0.66],
  ])
    luoi.forEach(([cx, y0, rx, cao], i) =>
      lop(
        v,
        (t) => {
          for (let k = 0; k < cao * h; k += 0.5) {
            const q = k / (cao * h);
            const w =
              rx * r * Math.sin(Math.min(1, q * 2.6 + 0.24) * Math.PI * 0.5) * (1 - q) ** 0.7;
            const x0 = cx + Math.sin(q * 4.4 + i * 1.7) * 2.2 * q + (i % 2 ? 1 : -1) * q * 1.6;
            for (let x = Math.ceil(x0 - w); x <= x0 + w; x++)
              t.px(
                x,
                y0 - k,
                R[
                  Math.min(
                    4,
                    bac +
                      (x < x0 - w * 0.3 ? 2 : x > x0 + w * 0.4 ? 0 : 1) +
                      (q < 0.2 && bac ? 1 : 0),
                  )
                ],
              );
          }
        },
        { vien: R[0], sang: 0.9, khuat: 0.9 },
      ),
    );
  for (const [x, y] of [
    [3, 8],
    [28, 5],
    [15, 1],
    [24, 36],
    [6, 37],
  ])
    if (!v.dac(x, y)) {
      v.px(x, y, R[4]);
      v.px(x, y + 1, R[3]);
    }
  chanCo(v, [d ? 6 : 22], 47);
  bong(v, 15, 46.4, 10, 1.6);
  return v;
}

// ------------------------------------------------------------------ THẢM (16 x 16)
const o16 = () => new Tranh(16, 16);
/** Cỏ úa: khóm gãy đổ hai bên, ngọn bám bụi đỏ. */
function co(m, d) {
  const v = o16();
  const D = [
    [
      [5, 14, 2, 5, -0.6, 2],
      [6, 14, 7, 2, 0, 1],
      [7, 14, 12, 5, 1.2, 1],
      [8, 14, 15, 11, 1, 2],
      [5, 14, 0, 11, -0.8, 3],
    ],
    [
      [9, 13, 6, 3, -0.6, 1],
      [10, 13, 13, 4, 0.6, 2],
      [9, 13, 2, 8, -1.2, 1],
      [11, 13, 15, 9, 0.8, 3],
      [4, 15, 2, 11, 0, 2],
    ],
    [
      [3, 12, 4, 3, 0, 2],
      [4, 12, 9, 5, 1, 1],
      [11, 15, 9, 7, -0.4, 2],
      [12, 15, 15, 8, 0.6, 1],
      [10, 15, 5, 13, -0.6, 3],
    ],
  ][d];
  kho(v, D, CO[m]);
  for (const [, , x, y] of D.slice(1, 3)) v.px(x, y, HUYET[4]);
  return v;
}
/** Hoa huyết dại: một cuống trần đội đoá cánh cuốn. */
function hoaDai(m, d) {
  const v = o16();
  const H = m === 0 ? HUYET : [HONG[0], HONG[0], HONG[1], HONG[2], HONG[3]];
  for (const [x, y, r, g] of [
    [
      [6, 6, 4.4, 7],
      [12, 11, 3, 12],
    ],
    [
      [10, 6, 4.4, 9],
      [4, 11, 3, 4],
    ],
    [
      [5, 7, 3.6, 6],
      [12, 5, 3.6, 11],
    ],
  ][d]) {
    v.net(
      [
        [g, 15],
        [x, y + 1],
      ],
      LA_DEN[3],
    );
    v.px(g + 1, 15, LA_DEN[2]);
    doaHuyet(v, x, y, r, H);
  }
  return v;
}
/** Bụi cháy: chùm cành than toả từ gốc, chẽ đôi ở ngọn, lá quăn lưa thưa, vài đầu cành còn hồng. */
function buiChay(m, d) {
  const v = o16();
  const R = m === 0 ? GO : DEN;
  const goc = [8, 7, 9][d];
  const N = [
    [
      [1, 8],
      [3, 4],
      [8, 2],
      [12, 5],
      [15, 9],
    ],
    [
      [0, 10],
      [4, 5],
      [10, 3],
      [14, 8],
    ],
    [
      [2, 9],
      [5, 3],
      [11, 4],
      [15, 7],
      [14, 12],
    ],
  ][d];
  lop(
    v,
    (t) =>
      N.forEach(([x, y], i) => {
        const [gx, gy] = [(goc + x) / 2 + (x < goc ? -1 : 1), (14 + y) / 2 - 1];
        t.net(
          [
            [goc, 14],
            [gx, gy],
            [x, y],
          ],
          R[2 + (i % 2)],
        );
        t.net(
          [
            [gx, gy],
            [x + (x < goc ? 3 : -3), y + 1],
          ],
          R[2],
        );
        for (const [a, c] of [
          [gx, gy - 1],
          [(gx + x) / 2, (gy + y) / 2],
          [x, y + 1],
        ]) {
          t.px(a, c, R[3]);
          t.px(a + 1, c, R[4]);
          t.px(a, c + 1, R[2]);
        }
      }),
    { vien: R[0] },
  );
  N.forEach(([x, y], i) => i % 2 === d % 2 && v.px(x, y, THAN[i ? 2 : 1]));
  for (let x = goc - 3; x < goc + 4; x++) v.px(x, 15, TRO[x % 2]);
  return v;
}
function nam(m, d) {
  const v = o16();
  const M = m === 0 ? HUYET : [0x2a1216, 0x5a2c24, 0x8c5038, 0xb87c54, 0xe4b488];
  for (const [cx, cy, r, h] of d
    ? [
        [10.6, 6, 4.4, 8],
        [4, 10, 2.8, 4],
      ]
    : [
        [5, 6.6, 4, 7],
        [11.6, 8.6, 3.4, 6],
        [8.4, 13, 1.6, 2],
      ]) {
    for (let y = Math.floor(cy); y < Math.min(16, cy + h); y++)
      for (let q = -1; q < 2; q++) v.px(cx + q, y, TRO[q < 0 ? 3 : q ? 0 : 2]);
    // mũ loa ngửa, lòng tối, mép sáng
    for (let y = Math.floor(cy - r * 0.6); y <= cy + 1; y++)
      for (let x = Math.floor(cx - r); x <= cx + r; x++) {
        const [a, b] = [(x + 0.5 - cx) / r, (y + 0.5 - cy + r * 0.3) / (r * 0.4)];
        if (Math.abs(a) < 1 && y > cy - r * 0.3) v.px(x, y, M[a > 0.4 ? 1 : 2]);
        if (a * a + b * b < 1) v.px(x, y, a * a + b * b > 0.5 ? M[a < 0.2 ? 4 : 3] : M[1]);
      }
  }
  v.vien(VIEN, { sang: 0.7, khuat: 0.85 });
  return v;
}
/** Rêu đỏ: mảng nhung bám vòng chân đá, tua nhỏ rủ. */
function reu(m, d) {
  const v = o16();
  const R =
    m === 0 ? [0x4c2428, 0x7c3e3c, 0xa8625a, 0xd4988a] : [0x46281c, 0x744630, 0x9c6a48, 0xc89c74];
  for (const [cx, cy, rx, ry] of [
    [
      [6, 7, 5.6, 4.4],
      [12, 11, 3.6, 3],
    ],
    [
      [9.6, 8, 6, 4],
      [3.6, 4.6, 2.8, 2.4],
      [4, 13, 2.8, 2],
    ],
  ][d])
    for (let y = 0; y < 16; y++)
      for (let x = 0; x < 16; x++) {
        const q =
          Math.hypot((x + 0.5 - cx) / rx, (y + 0.5 - cy) / ry) + (bam(x, y, 111) - 0.5) * 0.4;
        if (q < 1)
          v.px(
            x,
            y,
            R[y > cy + ry * 0.5 ? 0 : (x * 3 + y * 5) % 7 === 0 ? 3 : (x + y) % 2 ? 1 : 2],
          );
      }
  return v;
}
function lau(m, d) {
  const v = o16();
  const R = m === 0 ? CO[0] : DEN;
  const D = [
    [
      [4, 15, 3, 2, 0, 1],
      [7, 15, 10, 1, 0.4, 2],
      [9, 15, 13, 5, 0.6, 1],
      [5, 15, 0, 8, -0.6, 2],
      [8, 15, 15, 11, 0.6, 3],
    ],
    [
      [6, 15, 2, 4, -0.6, 1],
      [7, 15, 7, 1, 0, 2],
      [9, 15, 12, 3, 0.4, 1],
      [10, 15, 15, 9, 0.6, 2],
      [6, 15, 1, 11, -0.6, 3],
    ],
  ][d];
  kho(v, D, R);
  for (const [, , x, y] of D.slice(0, 3)) {
    for (let k = 0; k < 5; k++) {
      v.px(x, y + k, DEN[k < 2 ? 2 : 1]);
      v.px(x + 1, y + k, DEN[k < 2 ? 1 : 0]);
    }
    v.px(x, y, THAN[2]);
    v.px(x + 1, y, THAN[1]);
  }
  return v;
}
/** Mảng tro: vệt tro nguội loang dẹt theo gió, que cháy dở vắt ngang. */
function mangTro(m, d) {
  const v = o16();
  const R = m === 0 ? [0x7e746a, 0x968c84, 0xb0a69e] : [0x786856, 0x94826e, 0xb2a08a];
  for (const [cx, cy, rx, ry] of d
    ? [
        [6, 5, 5.6, 2.6],
        [10, 10, 5.6, 3],
      ]
    : [
        [9, 5.6, 6.4, 3],
        [5, 10.6, 4.6, 2.4],
      ])
    for (let y = 0; y < 16; y++)
      for (let x = 0; x < 16; x++) {
        const q =
          Math.hypot((x + 0.5 - cx) / rx, (y + 0.5 - cy) / ry) +
          (bam(x >> 1, y, 121 + d) - 0.5) * 0.4;
        if (q < 1 && !(q > 0.76 && (x + y) % 2))
          v.px(x, y, R[q > 0.66 ? 0 : q > 0.3 || (x + y * 2) % 5 === 0 ? 1 : 2]);
      }
  v.net(
    d
      ? [
          [4, 9],
          [11, 7],
        ]
      : [
          [5, 7],
          [11, 9],
        ],
    DEN[2],
  );
  v.px(d ? 11 : 5, 7, THAN[1]);
  return v;
}
/** Thảo hồn: lá lưỡi mác chụm đứng, gân sáng như than. */
function thaoHon(m, d) {
  const v = o16();
  const R = m === 0 ? HUYET : TIM;
  lop(
    v,
    (t) => {
      for (const [a, l] of d
        ? [
            [-1, 8],
            [0.9, 9],
            [-0.3, 12],
            [0.4, 11],
          ]
        : [
            [-1.2, 8],
            [1.2, 8],
            [-0.6, 11],
            [0.6, 11],
            [0, 12],
          ])
        for (let k = 0; k < l; k += 0.5) {
          const w = Math.sin((k / l) * Math.PI) ** 0.8 * 1.5;
          for (let q = -w; q <= w; q += 0.5)
            t.px(
              7.5 + Math.sin(a) * k + q,
              14 - Math.cos(a) * k,
              R[Math.abs(q) < 0.4 ? 4 : q < 0 ? 3 : 2],
            );
        }
    },
    { vien: R[0] },
  );
  tan(v, [
    [2, 2],
    [13, 3],
  ]);
  return v;
}
/** Dương xỉ cháy: tàu lá cuộn co như bàn tay, mép còn than. */
function xi(m, d) {
  const v = o16();
  const R = m === 0 ? GO : XAM;
  for (const [h, x1, y1, r] of d
    ? [
        [-1, 3, 7, 2.6],
        [1, 12, 5, 3],
        [1, 8, 11, 1.8],
      ]
    : [
        [-1, 4, 4, 3],
        [1, 12, 8, 2.6],
        [-1, 7, 10, 1.8],
      ]) {
    v.net(
      [
        [7.5, 15],
        [(7.5 + x1) / 2 + h, y1 + r + 2],
        [x1 + h * r, y1],
      ],
      R[3],
    );
    for (let a = 0; a < 5.4; a += 0.3) {
      const q = r * (1 - a / 7);
      const x = x1 + h * Math.cos(a) * q;
      const y = y1 - Math.sin(a) * q;
      v.px(x, y, R[a > 3.6 ? 4 : 3]);
      if (a < 3.4)
        v.px(
          x1 + h * Math.cos(a) * (q + 1),
          y1 - Math.sin(a) * (q + 1),
          Math.round(a * 10) % 9 === 0 ? THAN[1] : R[2],
        );
    }
  }
  return v;
}
/** Sáu khóm cỏ cao (ô có luật chơi riêng): cỏ úa kín ô, vài ngọn còn cháy. */
function coCao(d) {
  const v = o16();
  const R = CO[d % 2];
  for (let i = 0; i < 16; i++) {
    const x = 1.4 + ((i * 7) % 16) * 0.82;
    const lech = (x - 7.5) / 7.5;
    const h = (7 + bam(i, d, 131) * 7) * (1 - lech * lech * 0.55);
    const g = 15 - lech * lech * 2.2;
    const x1 = Math.max(0, Math.min(15, x + lech * 2 + (bam(i, d, 133) - 0.5) * 3.6));
    kho(v, [[x, g, x1, g - h, x1 > x ? 0.6 : -0.6, 1 + (i % 3)]], R);
    if (d > 2 && i % 5 === 0) {
      v.px(x1, g - h, THAN[2]);
      v.px(x1, g - h + 1, THAN[1]);
    }
  }
  return v;
}

// Bãi cỏ trống: bốn loài dùng chung ở `bai-hoa.mjs`, gộp thành hai loại (trần 28 loại ở bậc Vừa), màu trầm của vùng.
const LA_BAI = [LA_DEN[2], LA_DEN[3], LA_DEN[4]];
const BAI_CUC = [
  [TRO[1], TRO[3], 0xffffff, THAN[1]],
  [HONG[0], HONG[1], HONG[3], THAN[2]],
];
const BAI_CHUONG = [
  [TIM[1], TIM[2], TIM[3], TIM[4]],
  [0x7c4c20, 0xb87c34, 0xe4b060, 0xfce4a8],
];
const BAI_LI_TI = [
  [TRO[3], 0xffffff],
  [TIM[2], TIM[3]],
];

// ------------------------------------------------------------------ ĐÁ + CẢNH
/** Tảng đá: viền riêng nên hai tảng chồng nhau vẫn còn khe. */
function da(v, cx, cy, rx, ry, hat, them = {}) {
  lop(v, (t) => khoiDa(t, { cx, cy, rx, ry, hat, R: DA, RR: CO[0], ...them }), {
    sang: 0.72,
    khuat: 0.88,
  });
}
/** Khối đá xây vỡ: hộp ba mặt nghiêng, mặt trên sáng, góc mẻ. */
function gach(v, x0, y0, w, h, tren, hat, R = DA) {
  lop(
    v,
    (t) => {
      const lech = Math.round((bam(hat, 1, 141) - 0.5) * 3);
      for (let y = 0; y < h + tren; y++)
        for (let x = 0; x < w; x++) {
          const goc = Math.min(x, w - 1 - x) + Math.min(y, h + tren - 1 - y);
          if (goc < 1 + bam(x > w / 2 ? 1 : 0, y > h / 2 ? 1 : 0, hat) * 2.6) continue;
          const dy = Math.round((x / w) * lech);
          const l =
            y < tren ? 0.92 - (x / w) * 0.1 : 0.56 - (x / w) * 0.3 - ((y - tren) / h) * 0.12;
          t.px(
            x0 + x,
            y0 + y + dy,
            tong(R, l + (bam((x0 + x) >> 1, (y0 + y) >> 1, hat + 1) - 0.5) * 0.16),
          );
        }
    },
    { sang: 0.72, khuat: 0.88 },
  );
}
function daDo(_m, d) {
  const v = o16();
  if (d === 0) gach(v, 1, 3, 14, 7, 4, 3);
  else if (d === 1) {
    gach(v, 0, 2, 9, 7, 4, 5);
    gach(v, 8, 6, 8, 5, 3, 7);
  } else if (d === 2) {
    gach(v, 3, 1, 10, 5, 3, 9);
    gach(v, 1, 7, 13, 5, 3, 11);
  } else {
    gach(v, 6, 2, 10, 8, 3, 13);
    gach(v, 0, 8, 8, 4, 3, 15);
  }
  phuTro(v, 0.4, 151 + d, 0, 9);
  chanCo(v, [[2], [12], [12], [9]][d], 15);
  return v;
}
/** Đá nứt đen: khối than hoá, mạng kẽ đỏ hồng. */
function daDen(_m, d) {
  const v = o16();
  da(v, 8, 8.4, [7.4, 6.6, 7.4, 6.8][d], [6.4, 7.2, 5.6, 6.8][d], 21 + d * 2, {
    n: [7, 6, 8, 6][d],
    R: DEN,
  });
  for (const p of [
    [
      [
        [3, 5],
        [7, 7],
        [8, 11],
        [12, 13],
      ],
      [
        [7, 7],
        [12, 5],
      ],
    ],
    [
      [
        [8, 2],
        [7, 7],
        [9, 10],
        [7, 14],
      ],
      [
        [7, 7],
        [3, 9],
      ],
    ],
    [
      [
        [2, 9],
        [6, 7],
        [10, 9],
        [14, 7],
      ],
      [
        [10, 9],
        [9, 13],
      ],
    ],
    [
      [
        [11, 3],
        [8, 6],
        [9, 10],
        [5, 13],
      ],
      [
        [9, 10],
        [13, 11],
      ],
    ],
  ][d])
    than(v, p);
  phuTro(v, 0.3, 153 + d, 0, 8);
  chanCo(v, [[1], [11], [12], [1]][d], 15);
  return v;
}
function cuoi(_m, d) {
  const v = o16();
  [
    [
      [4.6, 5, 3.8, 3.2],
      [11.4, 5, 3.8, 3],
      [7.4, 10.8, 4.6, 3.4],
      [13, 11.6, 2.4, 2.4],
    ],
    [
      [8, 4.4, 4.2, 3.2],
      [3.6, 9.4, 3.2, 3.2],
      [11, 10.4, 4.2, 3.6],
    ],
    [
      [12, 5.4, 3.4, 3.2],
      [5, 6, 4.4, 3.6],
      [9.6, 11.4, 4.8, 3.2],
    ],
    [
      [4.6, 5, 3.8, 3.2],
      [11.6, 7.4, 3.8, 3.8],
      [5, 11.6, 4.2, 3],
    ],
  ][d].forEach(([x, y, a, b], i) =>
    da(v, x, y, a, b, 41 + d * 7 + i, { n: 11, vat: 0.2, R: i % 3 === 1 ? DEN : DA }),
  );
  // vệt sẫm loang trên mặt cuội
  for (let i = 0; i < 9; i++) {
    const [x, y] = [Math.floor(bam(i, d, 155) * 15), Math.floor(bam(i, d, 157) * 14)];
    if (v.dac(x, y) && DA.includes(v.mau(x, y))) v.px(x, y, HUYET[2]);
    if (v.dac(x + 1, y) && DA.includes(v.mau(x + 1, y))) v.px(x + 1, y, HUYET[1]);
  }
  chanCo(v, [[1], [5], [2], [10]][d], 15);
  return v;
}
/** Đá tảng: đống khối tường thành đổ chồng lên nhau, một khối còn hoa văn mây. */
function daTang(_m, d) {
  const v = new Tranh(32, 32);
  const K = [
    [
      [8, 1, 19, 9, 4, 51],
      [0, 11, 15, 11, 5, 53],
      [14, 13, 18, 12, 5, 55, DEN],
      [3, 24, 11, 5, 3, 57],
    ],
    [
      [3, 2, 17, 11, 5, 59],
      [17, 8, 14, 10, 4, 61, DEN],
      [1, 17, 19, 9, 4, 63],
      [20, 21, 11, 7, 3, 65],
    ],
    [
      [12, 1, 14, 12, 4, 67, DEN],
      [1, 7, 14, 9, 4, 69],
      [15, 14, 16, 11, 5, 71],
      [2, 19, 15, 8, 4, 73],
    ],
  ][d];
  for (const k of K) gach(v, ...k);
  const [x0, y0] = [
    [3, 19],
    [6, 25],
    [18, 22],
  ][d];
  for (const [x, y] of [
    [0, 1],
    [1, 0],
    [2, 0],
    [3, 1],
    [3, 2],
    [2, 2],
    [4, 3],
    [5, 3],
    [6, 2],
    [6, 1],
    [7, 1],
    [8, 2],
    [8, 3],
  ]) {
    v.px(x0 + x, y0 + y, DA[1]);
    if (v.dac(x0 + x, y0 + y + 1) && v.mau(x0 + x, y0 + y + 1) !== DA[1])
      v.px(x0 + x, y0 + y + 1, DA[4]);
  }
  than(
    v,
    [
      [
        [18, 20],
        [22, 23],
        [21, 27],
      ],
      [
        [21, 13],
        [25, 16],
        [24, 20],
      ],
      [
        [16, 6],
        [19, 9],
        [18, 13],
      ],
    ][d],
  );
  phuTro(v, 0.44, 161 + d, 0, 24);
  chanCo(v, [[1, 27], [28], [1]][d], 31);
  return v;
}
/** Đá dài: khúc cột tròn đổ nằm ngang, lộ mặt cắt. */
function daDai(_m, d) {
  const v = new Tranh(32, 16);
  const truc_ = (x0, x1, y0, r, hat) =>
    lop(
      v,
      (t) => {
        for (let x = x0; x <= x1; x++)
          for (let y = -r; y <= r; y++) {
            if (x > x1 - 2 && bam(y, hat, 171) < 0.4) continue;
            const ranh = (y + r) % 3 === 0;
            t.px(
              x,
              y0 + y,
              tong(
                DA,
                0.62 -
                  (y / r) * 0.36 +
                  (ranh ? -0.18 : 0) +
                  ((x + hat) % 9 === 0 ? -0.3 : 0) +
                  (bam(x >> 1, y, hat) - 0.5) * 0.1,
              ),
            );
          }
        for (let y = -r; y <= r; y++)
          for (let x = -3; x <= 3; x++) {
            const q = (x / 3) ** 2 + (y / r) ** 2;
            if (q <= 1.05) t.px(x0 + x, y0 + y, q > 0.7 ? DA[5] : DA[4]);
          }
      },
      { sang: 0.72, khuat: 0.88 },
    );
  if (d === 0) truc_(4, 30, 8, 5, 75);
  else if (d === 1) {
    truc_(4, 15, 7, 5, 77);
    truc_(20, 31, 10, 4, 79);
  } else {
    truc_(12, 31, 7, 5, 81);
    gach(v, 0, 6, 10, 6, 3, 83, DEN);
  }
  phuTro(v, 0.36, 173 + d, 0, 8);
  chanCo(v, [[14], [15], [22]][d], 15);
  return v;
}
/** Đá dựng: mảng tường gãy hoặc trụ gạch cháy còn đứng. */
function daDung(_m, d) {
  const v = new Tranh(16, 32);
  if (d) {
    gach(v, 3, 1, 9, 6, 3, 85);
    gach(v, 2, 9, 12, 6, 3, 87, DEN);
    gach(v, 1, 17, 13, 9, 3, 89);
    than(v, [
      [6, 11],
      [8, 14],
      [7, 17],
    ]);
  } else {
    lop(
      v,
      (t) => {
        for (let y = 1; y < 30; y++)
          for (let x = 2; x < 14; x++) {
            if (y < 2 + Math.max(0, x - 5) * 1.1 + bam(x >> 1, 0, 175) * 2) continue;
            const hang = Math.floor(y / 4);
            const bx = (x + (hang % 2) * 3) % 6;
            t.px(
              x,
              y,
              y % 4 === 0 || bx === 0
                ? DA[0]
                : tong(
                    DA,
                    0.7 -
                      x * 0.022 +
                      (bam(Math.floor((x + (hang % 2) * 3) / 6), hang, 177) - 0.5) * 0.4,
                  ),
            );
          }
      },
      { sang: 0.72, khuat: 0.88 },
    );
    than(v, [
      [4, 12],
      [7, 16],
      [6, 21],
      [9, 25],
    ]);
    gach(v, 8, 25, 8, 4, 2, 91);
  }
  phuTro(v, 0.5, 179 + d, 0, 16);
  chanCo(v, [d ? 11 : 1], 31);
  return v;
}
/** Vách đỏ: phiến đá dốc đứng, khe sâu rực than. */
function vach(_m, d) {
  const v = new Tranh(32, 48);
  (d
    ? [
        [22, 3, 9],
        [8, 9, 7.6],
        [18, 24, 12],
      ]
    : [
        [9, 3, 8.6],
        [24, 10, 7.6],
        [14, 25, 12],
      ]
  ).forEach(([cx, y0, r], i) =>
    lop(
      v,
      (t) => {
        for (let y = y0; y < 47; y++)
          for (let x = Math.floor(cx - r); x <= cx + r; x++) {
            const a = (x + 0.5 - cx) / r;
            if (Math.abs(a) > 1 || y < y0 + Math.abs(a - 0.2) ** 1.6 * 5 + bam(x >> 1, i, 181) * 2)
              continue;
            const mat = Math.floor((a + 1) * 2 + Math.sin(y * 0.2 + i) * 0.4);
            t.px(
              x,
              y,
              tong(
                DA,
                [0.8, 0.62, 0.42, 0.26][Math.max(0, Math.min(3, mat))] -
                  ((y - y0) / 44) * 0.14 +
                  (y % 11 === 0 ? -0.16 : 0) +
                  (bam(x >> 1, y >> 2, 183 + i) - 0.5) * 0.18,
              ),
            );
          }
      },
      { sang: 0.72, khuat: 0.88 },
    ),
  );
  than(
    v,
    d
      ? [
          [17, 8],
          [15, 16],
          [18, 23],
          [14, 31],
          [17, 40],
        ]
      : [
          [16, 9],
          [18, 17],
          [15, 24],
          [19, 32],
          [16, 41],
        ],
  );
  than(
    v,
    d
      ? [
          [18, 23],
          [24, 28],
          [25, 34],
        ]
      : [
          [15, 24],
          [9, 29],
          [8, 36],
        ],
    0.8,
  );
  gach(v, d ? 0 : 20, 37, 11, 6, 3, 93, DEN);
  phuTro(v, 0.5, 185 + d, 0, 34);
  chanCo(v, [d ? 14 : 2], 47);
  return v;
}
/** Cọc cờ: hai kiểu cờ rách, đầu cọc nhọn bịt sắt. */
function coc(_m, d) {
  const v = new Tranh(16, 32);
  const x0 = d ? 3 : 2;
  lop(v, (t) => {
    for (let y = 1; y < 31; y++)
      for (let q = 0; q < 2; q++) t.px(x0 + q, y, y < 4 ? XAM[4 - q] : GO[q ? 1 : 3]);
    t.px(x0, 0, XAM[4]);
  });
  lop(
    v,
    (t) => {
      if (d) {
        // cờ dọc treo xà
        for (let x = 1; x < 15; x++) t.px(x, 4, GO[3]);
        for (let y = 5; y < 22; y++)
          for (let x = 6; x < 14; x++) {
            if (y > 16 + bam(x >> 1, 3, 191) * 6) continue;
            t.px(
              x,
              y,
              x === 6 || x === 13
                ? THAN[1]
                : tong(HUYET, 0.62 - Math.sin(x * 0.9) * 0.16 - (y - 5) * 0.012),
            );
          }
      } else
        for (let x = 4; x < 16; x++) {
          const s = Math.round(Math.sin(x * 0.7) * 1.4);
          for (let y = 4; y < 15 - (x - 4) * 0.3; y++) {
            if (x > 11 && bam(x, y >> 1, 193) < 0.4) continue;
            t.px(x, y + s, y === 4 ? THAN[1] : tong(HUYET, 0.62 + Math.cos(x * 0.7) * 0.22));
          }
        }
    },
    { vien: HUYET[0] },
  );
  // vòng trận giữa cờ
  const [cx, cy] = d ? [9.5, 10.5] : [8, 9];
  for (let i = 0; i < 12; i++)
    v.px(cx + Math.cos(i * 0.52) * 2.2, cy + Math.sin(i * 0.52) * 2.2, THAN[2]);
  v.px(cx, cy, THAN[3]);
  gach(v, x0 - 2, 27, 7, 2, 2, 95);
  chanCo(v, [9], 31);
  bong(v, 6, 30.4, 6, 1.4);
  return v;
}
function tuongThanh() {
  const v = new Tranh(32, 32);
  lop(v, (t) => {
    for (let y = 1; y < 30; y++)
      for (let x = 0; x < 31; x++) {
        const cao =
          x < 18 ? (Math.floor(x / 3) % 2 ? 6 : 2) : 6 + (x - 17) * 1.3 + bam(x >> 1, 1, 201) * 3;
        if (y < cao) continue;
        const hang = Math.floor(y / 4);
        const bx = (x + (hang % 2) * 4) % 8;
        if (y === 10 && x < 24) t.px(x, y, DA[5]);
        else if (y === 11 && x < 24) t.px(x, y, DA[0]);
        else
          t.px(
            x,
            y,
            y % 4 === 0 || bx === 0
              ? DA[0]
              : tong(
                  DA,
                  0.62 -
                    x * 0.007 +
                    (bam(Math.floor((x + (hang % 2) * 4) / 8), hang, 203) - 0.5) * 0.34,
                ),
          );
      }
  });
  // vệt khói đen trên lỗ châu mai
  for (let y = 14; y < 21; y++)
    for (let x = 7; x < 10; x++) v.px(x, y, y > 18 ? THAN[y === 20 ? 2 : 1] : VIEN);
  for (const [x, y] of [
    [7, 13],
    [8, 13],
    [9, 13],
    [8, 12],
    [9, 12],
    [9, 9],
    [8, 9],
  ])
    v.px(x, y, DEN[1]);
  gach(v, 21, 22, 10, 6, 3, 97);
  gach(v, 14, 26, 8, 3, 2, 99, DEN);
  phuTro(v, 0.6, 205, 0, 24);
  than(v, [
    [17, 14],
    [15, 18],
    [18, 22],
  ]);
  chanCo(v, [2], 31);
  return v;
}
/** Tượng vô diện: tướng giáp dài áo choàng, mặt phẳng trơn, hai tay chống đao. */
const VO_DIEN = [
  ".......5........",
  "......54........",
  ".....5443.......",
  "....554433......",
  "...55444333.....",
  "...45555443.....",
  "...45555443.....",
  "...34555432.....",
  "....344432......",
  "..5553333444....",
  ".555444334443...",
  ".554544344333...",
  ".54.5544433.33..",
  ".54.5444433.33..",
  ".4445544433443..",
  "..445511433443..",
  "....44114333....",
  "...554114332....",
  "...544114332....",
  "...544114332....",
  "...544114332....",
  "..5544114333....",
  "..5444114333....",
];
function tuong() {
  const v = new Tranh(16, 32);
  gach(v, 0, 25, 16, 4, 2, 101);
  lop(
    v,
    (t) =>
      VO_DIEN.forEach((h, y) =>
        [...h].forEach(
          (c, x) => c !== "." && t.px(x, y + 3, (c === "1" ? DA : XAM.concat(TRO[3]))[Number(c)]),
        ),
      ),
    { sang: 0.65, khuat: 0.85 },
  );
  // lưỡi đao giữa hai tay
  for (let y = 18; y < 27; y++) {
    v.px(7, y, XAM[4]);
    v.px(8, y, XAM[1]);
  }
  than(
    v,
    [
      [10, 13],
      [9, 17],
      [10, 21],
    ],
    0.8,
  );
  phuTro(v, 0.5, 207, 0, 16);
  chanCo(v, [1], 31);
  return v;
}
/** Cổng thành: hai trụ gạch, mái chồng ngói đen, hai dải cờ huyết rũ. */
function cong() {
  const v = new Tranh(32, 32);
  for (const x0 of [2, 23])
    lop(v, (t) => {
      for (let y = 8; y < 31; y++)
        for (let x = x0; x < x0 + 7; x++) {
          const hang = Math.floor(y / 4);
          t.px(
            x,
            y,
            y % 4 === 0 || (x - x0 + (hang % 2) * 2) % 4 === 0
              ? DA[1]
              : tong(DA, 0.78 - (x - x0) * 0.07),
          );
        }
    });
  lop(v, (t) => {
    hop(t, 3, 7, 28, 10, GO, 211);
    for (let x = 0; x < 32; x++) {
      const cong_ = Math.max(0, Math.abs(x - 15.5) - 9) * 0.5;
      for (let y = 2; y < 7; y++)
        if (Math.abs(x - 15.5) < 10.6 + (y - 2) * 1.4)
          t.px(x, y - cong_ * 0.6 + 1, x % 3 === 0 ? DEN[0] : DEN[y < 4 ? 4 : y < 6 ? 3 : 2]);
    }
    for (let x = 6; x < 26; x++) t.px(x, 1, DEN[x % 5 ? 4 : 5]);
  });
  // biển trơn giữa xà, không chữ
  lop(v, (t) => hop(t, 13, 7, 18, 11, HUYET));
  for (const x0 of [9, 20])
    lop(
      v,
      (t) => {
        for (let y = 11; y < 23; y++)
          for (let x = x0; x < x0 + 3; x++)
            if (y < 20 + bam(x, 1, 213) * 4)
              t.px(
                x,
                y,
                x === x0 + 1 && y === 14 ? THAN[2] : HUYET[x === x0 ? 4 : x === x0 + 1 ? 3 : 2],
              );
      },
      { vien: HUYET[0] },
    );
  phuTro(v, 0.4, 215, 0, 8);
  than(v, [
    [25, 14],
    [27, 18],
    [26, 24],
  ]);
  chanCo(v, [0, 21], 31);
  return v;
}
/** Lán lính: bạt sẫm thấp hai cọc, hòm và giáo, lò than trước cửa. */
function lan() {
  const v = new Tranh(32, 32);
  lop(v, (t) => {
    for (let y = 14; y < 30; y++)
      for (let x = 4; x < 27; x++) t.px(x, y, x % 5 === 0 ? GO[0] : GO[1]);
  });
  for (let y = 18; y < 30; y++)
    for (let x = 9; x < 20; x++)
      v.px(x, y, (x - 14) ** 2 + (y - 27) ** 2 < 26 ? THAN[0] : 0x240c10);
  lop(
    v,
    (t) => {
      for (let y = 4; y < 20; y++) {
        const k = (y - 4) / 15;
        for (let x = Math.round(7 - k * 7); x <= 23 + k * 8; x++) {
          if (y > 17 && (x * 3) % 7 < 3) continue;
          const gap = Math.sin((x - 15) / (1.6 + k * 1.2));
          t.px(
            x,
            y,
            tong(
              [HUYET[0], 0x44202a, 0x6c3a3c, 0x946058, 0xc09484],
              0.72 - k * 0.24 + gap * 0.16 - (x - 15) * 0.01,
            ),
          );
        }
      }
      for (let x = 7; x < 24; x++) t.px(x, 3, GO[4]);
    },
    { sang: 0.6, khuat: 0.8 },
  );
  // miếng vá
  for (let y = 9; y < 13; y++)
    for (let x = 18; x < 23; x++)
      v.px(
        x,
        y,
        x === 18 || x === 22 || y === 9 || y === 12 ? ((x + y) % 2 ? DA[5] : DA[2]) : DA[3],
      );
  // lò than
  lop(v, (t) => {
    for (let y = 25; y < 30; y++)
      for (let x = 11 + ((y - 25) >> 1); x < 18 - ((y - 25) >> 1); x++)
        t.px(x, y, DEN[x < 14 ? 4 : 2]);
  });
  for (let x = 11; x < 18; x++) {
    v.px(x, 24, THAN[2 + (x % 2)]);
    if (x % 2) v.px(x, 23, THAN[2]);
  }
  v.px(14, 22, THAN[1]);
  lop(v, (t) => {
    for (const [x, y0] of [
      [28, 5],
      [30, 9],
    ]) {
      for (let y = y0 + 3; y < 31; y++) t.px(x, y, GO[3]);
      for (let y = 0; y < 3; y++) t.px(x, y0 + y, XAM[4]);
      t.px(x, y0 + 4, HUYET[3]);
    }
  });
  gach(v, 0, 25, 7, 3, 2, 103, GO);
  phuTro(v, 0.3, 217, 0, 8);
  bong(v, 16, 30.6, 16, 1.2);
  return v;
}
/** Đèn huyết: trụ gạch tám cạnh đỡ chậu lửa bốc cao. */
function den() {
  const v = new Tranh(16, 32);
  gach(v, 2, 26, 12, 3, 2, 105);
  lop(v, (t) => {
    for (let y = 16; y < 27; y++)
      for (let x = 5; x < 11; x++)
        t.px(x, y, y % 4 === 3 ? DA[1] : tong(DA, 0.86 - (x - 5) * 0.12));
    for (let y = 12; y < 16; y++)
      for (let x = 2 + (y - 12); x < 14 - (y - 12); x++)
        t.px(x, y, DEN[y === 12 ? 5 : x < 7 ? 4 : 2]);
  });
  for (const [r, c] of [
    [1, 0],
    [0.72, 1],
    [0.46, 2],
    [0.22, 3],
  ])
    for (const [cx, h] of [
      [5, 7],
      [10.6, 8],
      [7.6, 12],
    ])
      for (let k = 0; k < h * (0.4 + r * 0.6); k++) {
        const q = k / (h * (0.4 + r * 0.6));
        const w = 2.8 * r * (1 - q) ** 0.8;
        for (
          let x = Math.ceil(cx + Math.sin(k * 0.8 + cx) * 0.8 - w);
          x < cx + Math.sin(k * 0.8 + cx) * 0.8 + w;
          x++
        )
          v.px(x, 11 - k, DEN_LUA[c]);
      }
  tan(v, [
    [13, 2],
    [2, 3],
    [12, 0],
  ]);
  chanCo(v, [12], 31);
  return v;
}
function cau() {
  const v = new Tranh(32, 16);
  for (const [x, w, h] of [
    [0, 8, 107],
    [8, 9, 109],
    [17, 7, 111],
    [24, 8, 113],
  ])
    gach(v, x, 3 + (h % 3), w, 4, 6, h);
  for (const [x, y] of [
    [3, 12],
    [11, 13],
    [20, 12],
    [27, 12],
  ])
    for (let k = 0; k < 4; k++) if (v.dac(x + k, y)) v.px(x + k, y, HUYET[k % 2 ? 3 : 2]);
  than(
    v,
    [
      [12, 5],
      [14, 8],
      [13, 11],
    ],
    0.8,
  );
  return v;
}

/** slug -> { dang, ve(màu, dáng) }. */
export const HINH = {
  hoe_chay_sam: { dang: 2, ve: hoe },
  tung_den_ru: { dang: 3, ve: tung },
  cay_kho_nhuom_huyet: { dang: 4, ve: cayKho },
  lieu_den_dong_duc: { dang: 2, ve: lieu },
  cay_non_chay_xem: { dang: 3, ve: cayNon },
  truc_do_vet_mau: { dang: 2, ve: truc },
  hoa_huyet_no_dem: { dang: 3, ve: hoaHuyet },
  moc_tim_huyet_tran: { dang: 2, ve: mocTim },
  co_ua_tham_bui: { dang: 3, ve: co },
  hoa_huyet_dai: { dang: 3, ve: hoaDai },
  bui_chay_sam: { dang: 3, ve: buiChay },
  nam_do_sam: { dang: 2, ve: nam },
  reu_do_bam_da: { dang: 2, ve: reu },
  lau_chay_ven_dong: { dang: 2, ve: lau },
  manh_tro_nguoi: { dang: 2, ve: mangTro },
  thao_hon_huyet: { dang: 2, ve: thaoHon },
  xi_chay_xem: { dang: 2, ve: xi },
  cuc_chuong_thanh: {
    dang: 3,
    ve: (m, d) => (m < 2 ? cucDai(BAI_CUC[m], d, LA_BAI) : hoaChuong(BAI_CHUONG[m - 2], d, LA_BAI)),
  },
  co_bong_tro: {
    dang: 3,
    ve: (m, d) =>
      m === 0 ? coBong(CO[0], [TRO[3], 0xffffff], d) : hoaLiTi(BAI_LI_TI[m - 1], d, LA_BAI),
  },
  da_do_xam: { dang: 4, ve: daDo },
  da_nut_den: { dang: 4, ve: daDen },
  da_cuoi_nhuom_mau: { dang: 4, ve: cuoi },
  da_tang_huyet_lon: { dang: 3, ve: daTang },
  da_dai_cot_do: { dang: 3, ve: daDai },
  da_dung_tuong_gay: { dang: 2, ve: daDung },
  vach_da_do: { dang: 2, ve: vach },
  coc_co_huyet: { dang: 2, ve: coc },
  tuong_thanh_do: { dang: 1, ve: tuongThanh },
  tuong_vo_dien: { dang: 1, ve: tuong },
  cong_uy_van: { dang: 1, ve: cong },
  lan_binh_linh: { dang: 1, ve: lan },
  den_huyet_cot_da: { dang: 1, ve: den },
  cau_da_dong_duc: { dang: 1, ve: cau },
};
export const CO_CAO = { so: 6, ve: coCao };
