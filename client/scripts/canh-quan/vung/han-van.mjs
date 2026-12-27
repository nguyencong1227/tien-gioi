// Cảnh quan Hàn Vân Lĩnh vẽ RIÊNG từng loài (QUYET_DINH_M3 mục 96 điểm 5, mục 100): băng nguyên trắng lam, tùng đội tuyết là mảng tối, chỉ đèn trạm và mai là ấm.
// `HINH[slug] = { dang, ve(màu, dáng) -> Tranh }`, `màu` theo cột `Biến thể` của docs/canh-quan/han_van.md; mọi điểm ảnh đặc hẳn (tờ không nhận bán trong suốt).
// Dấu riêng của vùng: mọi mép hướng lên đều đội tuyết (`tuyet`), mép dưới treo nhũ băng (`nhu`), chân vật vùi trong ụ tuyết (`u`).
// Nền đất gần trắng nên tuyết trên vật luôn có bậc lam bên dưới và viền lam sẫm, nếu không sẽ tan vào mặt đất.
import { coBong, cucDai, hoaChuong, hoaLiTi } from "../bai-hoa.mjs";
import { bam, tong, Tranh } from "../net.mjs";
import { kho, khoiDa } from "./ho-lam-hai.mjs";

const VIEN = 0x16202e;
const NEN_TOI = 0xb0c2d2; // bóng tiếp đất trên tuyết, đặc
const TUYET = [0x7c98b8, 0xa8c0d8, 0xcfe2f1, 0xe6f0fa, 0xffffff];
const BANG = [0x3c5c84, 0x5c88b4, 0x8cb8dc, 0xbcdcf0, 0xe8f8ff];
const TUNG = [
  [0x142a2c, 0x1f3c38, 0x2b4e46, 0x39675a, 0x548470, 0x84a890],
  [0x1c2c3c, 0x2c4254, 0x42606e, 0x5e8088, 0x88a6a8, 0xb8ccc8],
];
const GO = [0x1c1a20, 0x362e30, 0x584a46, 0x806e62, 0xac9a88];
const DA = [0x1e2430, 0x3a424e, 0x5c6672, 0x8c95a1, 0xb2bac4, 0xdce2e8];
const CO = [
  [0x4c4434, 0x746848, 0xa09264, 0xc8bc90, 0xf0ecd8],
  [0x34443c, 0x506454, 0x74886c, 0xa7b6a0, 0xe0ead8],
  [0x4c6884, 0x7894b0, 0xa8c0d8, 0xcfe2f1, 0xffffff],
];
const HONG = [0x7c2c48, 0xb85070, 0xe88ca4, 0xf8c0cc, 0xffecf0];
const TIM = [0x4c4884, 0x7c78b4, 0xacaad8, 0xd4d4f0];
const VANG = [0xe0a030, 0xffd878, 0xfff6cc];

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
/** Tuyết đọng: mỗi mép hướng lên (ô đặc có ô trống phía trên) nhận một lớp dày ~`day`, mép dưới lớp tuyết ngả lam. */
function tuyet(v, day, hat, duoi = 99) {
  const mep = [];
  for (let x = 0; x < v.w; x++)
    for (let y = 0; y < Math.min(v.h, duoi); y++)
      if (v.dac(x, y) && !(y > 0 && v.dac(x, y - 1))) mep.push([x, y]);
  for (const [x, y] of mep) {
    const n = Math.max(1, Math.round(day * (0.55 + bam(x >> 1, y >> 2, hat) * 0.9)));
    for (let k = 0; k < n; k++)
      if (v.dac(x, y + k))
        v.px(x, y + k, TUYET[k === n - 1 && n > 1 ? 1 : k === n - 2 && n > 2 ? 2 : k ? 3 : 4]);
  }
}
/** Nhũ băng: [x, y gốc, dài], nhọn dần xuống, mép trái sáng. */
function nhu(v, ds) {
  for (const [x, y, n] of ds)
    for (let k = 0; k < n; k++) {
      v.px(x, y + k, BANG[k > n - 2 ? 2 : 4]);
      if (k < n * 0.6) v.px(x + 1, y + k, BANG[2]);
      if (k < n * 0.25) v.px(x + 2, y + k, BANG[1]);
    }
}
/** Ụ tuyết vùi chân vật: gò dẹt trắng, đáy lam, viền lam để tách khỏi mặt đất. */
function u(v, cx, day, rx, ry) {
  for (let y = Math.floor(day - ry); y <= day; y++)
    for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
      const a = (x + 0.5 - cx) / rx;
      const cao = ry * Math.sqrt(Math.max(0, 1 - a * a)) * (0.84 + bam(x >> 2, cx, 5) * 0.2);
      if (y < day - cao || !v.s.inside(x, y)) continue;
      const t = (day - y) / ry;
      const c = y - 1 < day - cao ? 4 : t < 0.22 || a > 0.72 ? 1 : t < 0.5 || a > 0.4 ? 2 : 3;
      v.px(x, y, TUYET[c]);
    }
}
/** Chép tranh con (đã viền riêng) lên tranh lớn. */
function chep(v, t) {
  for (let y = 0; y < t.h; y++)
    for (let x = 0; x < t.w; x++) if (t.dac(x, y)) v.px(x, y, t.mau(x, y));
}
/** Vẽ một lớp ở tranh riêng, phủ tuyết, viền rồi mới chép: lớp sau không ăn mất tuyết của lớp trước. */
function lop(v, ve, { day = 2, hat = 1, vien = VIEN } = {}) {
  const t = new Tranh(v.w, v.h);
  ve(t);
  if (day) tuyet(t, day, hat);
  t.vien(vien, { sang: 0.5, khuat: 0.72 });
  chep(v, t);
}
/** Ngọn cỏ khô chọc lên khỏi tuyết sát vật. */
function chanCo(v, ds, y0) {
  for (const x of ds) {
    v.px(x, y0, CO[1][1]);
    v.px(x, y0 - 1, CO[1][2]);
    v.px(x + 1, y0, CO[1][0]);
    v.px(x + 2, y0 - 1, CO[1][1]);
    v.px(x + 2, y0 - 2, CO[1][3]);
  }
}

// ------------------------------------------------------------------ CÂY
/** Một tầng cành tùng: váy lá xoè, gấu răng cưa rủ xuống. */
function tang(t, R, [cx, y0, y1, w, lech = 0], hat) {
  for (let y = y0; y <= y1 + 2; y++) {
    const p = (y - y0) / (y1 - y0);
    const rong = w * (0.14 + 0.86 * Math.min(1, p) ** 0.85);
    const c = cx + lech * p;
    for (let x = Math.floor(c - rong); x <= c + rong; x++) {
      const a = (x + 0.5 - c) / rong;
      if (Math.abs(a) > 1) continue;
      const gau = y1 + 2 - bam(x >> 1, hat, 3) * 4 - Math.abs(a) * 1.2;
      if (y > gau) continue;
      t.px(x, y, tong(R, 0.62 - a * 0.24 - p * 0.36 + (bam(x, y >> 1, hat) - 0.5) * 0.34));
    }
  }
}
function tung(m, d) {
  const v = new Tranh(32, 48);
  const R = TUNG[m];
  const cx = [16, 15, 17, 16][d];
  v.khoi([[cx, 46, 2.2, cx, 36, 1.8]], vo(GO, 3 + d), { dinh: 0.4, day: 2.2 });
  v.vien(VIEN);
  const ds = [
    [
      [16, 28, 40, 14],
      [16, 20, 32, 11.6],
      [16, 12, 24, 9],
      [16, 3, 16, 6.4],
    ],
    [
      [15, 30, 41, 13, -1],
      [16, 23, 34, 12, 2],
      [17, 16, 27, 9, -2],
      [18, 9, 20, 7, 1],
      [19, 2, 13, 4.6],
    ],
    [
      [17, 27, 40, 14, 0.6],
      [16, 17, 31, 11, -2],
      [17, 8, 21, 8, 1],
    ],
    [
      [10, 25, 40, 9.4],
      [23, 28, 41, 8.4],
      [10, 14, 29, 7.4],
      [23, 19, 31, 6.4],
      [10, 5, 18, 5],
      [23, 11, 22, 4.4],
    ],
  ][d];
  ds.forEach((t, i) =>
    lop(v, (q) => tang(q, R, t, 11 + d * 7 + i), { day: 6, hat: 13 + d * 5 + i }),
  );
  if (d === 2) {
    // ngọn gãy cụt
    v.khoi([[17, 10, 1.2, 18, 3, 0.7]], vo(GO, 9), { dinh: 0.3, day: 1.4 });
    v.px(18, 2, TUYET[4]);
  }
  u(v, cx, 47, 8, 3.4);
  bong(v, 16, 46.4, 14, 1.6);
  return v;
}
function thongCon(m, d) {
  const v = new Tranh(32, 32);
  const R = TUNG[m];
  const ds = [
    [
      [16, 14, 27, 11],
      [16, 7, 18, 7],
    ],
    [
      [22, 16, 28, 7],
      [22, 10, 19, 4.6],
      [11, 13, 28, 9],
      [11, 5, 17, 5.6],
    ],
    [
      [14, 16, 28, 11, 1],
      [16, 10, 20, 8, 3],
      [20, 5, 13, 4.4, 3],
    ],
  ][d];
  ds.forEach((t, i) =>
    lop(v, (q) => tang(q, R, t, 41 + d * 7 + i), { day: 5, hat: 43 + d * 5 + i }),
  );
  const t = new Tranh(32, 32);
  u(t, [16, 17, 14][d], 31, [13.6, 14, 13][d], [6, 5, 7][d]);
  if (d === 1) u(t, 9, 31, 8, 7);
  t.vien(TUYET[0], { sang: 0.35, khuat: 0.6 });
  chep(v, t);
  chanCo(v, [[25], [2], [26]][d], 31);
  return v;
}
/** Bách băng già: thân vặn to, tán nặng băng, nhũ rủ thành rèm. */
function bach(m, d) {
  const v = new Tranh(64, 64);
  const R = m === 0 ? TUNG[0] : TUNG[1];
  v.khoi(
    [
      [
        [32, 58, 8, 30, 42, 5.4],
        [30, 43, 4.4, 17, 28, 2],
        [31, 43, 4.4, 47, 27, 2],
        [31, 42, 3.6, 33, 18, 1.8],
        [27, 60.6, 3, 11, 62.4, 1],
        [38, 60.6, 3, 53, 62.4, 1],
      ],
      [
        [29, 58, 8, 36, 43, 5],
        [36, 44, 4.2, 49, 30, 2],
        [35, 43, 4.4, 24, 26, 2.4],
        [25, 28, 2.4, 11, 27, 1.2],
        [24, 60.6, 3, 8, 62.4, 1],
        [35, 60.6, 3, 50, 62.4, 1],
      ],
    ][d],
    (x, y, s) => {
      const ran = Math.sin(x * 1.1 + Math.sin(y * 0.22) * 2.2 + y * 0.12) > 0.68 ? -0.24 : 0;
      if (s > 0.62 && bam(x, y >> 2, 53) < 0.1) return BANG[2];
      return tong(GO, s * 0.96 + ran + (bam(x, y >> 2, 55) - 0.5) * 0.14);
    },
    { dinh: 1, day: 6 },
  );
  v.vien(VIEN);
  const cum = [
    [
      [32, 25, 15, 6],
      [10, 27, 8.6, 5.4],
      [54, 26, 8.6, 5.6],
      [20, 19, 11, 6.6],
      [45, 18, 11.4, 6.8],
      [32, 10, 13, 7.6],
    ],
    [
      [50, 28, 10, 5.4],
      [9, 26, 7.6, 5],
      [38, 22, 12, 6],
      [20, 19, 11, 6.4],
      [47, 14, 10, 6],
      [28, 9.4, 11.4, 7],
    ],
  ][d];
  cum.forEach((c, i) => {
    lop(v, (q) => q.tan([c], R, { hat: 57 + d * 9 + i, la: 2.6 }), { day: 4, hat: 59 + i });
    const [x, y, rx, ry] = c;
    nhu(
      v,
      [-0.66, -0.3, 0.12, 0.5, 0.78].map((k, j) => [
        Math.round(x + rx * k),
        Math.round(y + ry * Math.sqrt(1 - k * k) - 1),
        3 + Math.floor(bam(i, j, 61 + d) * 6),
      ]),
    );
  });
  u(v, 12, 63, 11, 4);
  u(v, 51, 63, 11, 4.4);
  chanCo(v, [23, 40], 63);
  bong(v, 32, 61.6, 30, 2.4);
  return v;
}
function lieu(m, d) {
  const v = new Tranh(32, 48);
  const R = m === 0 ? CO[2] : BANG;
  v.khoi(
    d === 0
      ? [
          [15, 46, 2.8, 17, 30, 2],
          [17, 31, 1.8, 13, 12, 1.2],
          [16, 25, 1, 24, 14, 0.7],
        ]
      : [
          [19, 46, 2.8, 13, 32, 2],
          [13, 33, 1.8, 19, 12, 1.2],
          [14, 28, 1, 6, 17, 0.7],
        ],
    vo(GO, 71 + d),
    { dinh: 0.5, day: 2.4 },
  );
  v.vien(VIEN);
  const t = new Tranh(32, 48);
  for (const lp of [0, 1])
    for (let k = 0; k < 8; k++) {
      const x0 = 2.6 + k * 3.6 + lp * 1.6;
      const lech = (x0 - 16) / 14;
      const n = bam(k, d, 73 + lp);
      if (lp && n < 0.3) continue;
      const y0 = 9 + lech * lech * 5 + (d ? -lech * 3 : 0);
      const dai = (lp ? 12 : 20) + n * 12 + (d ? lech * 9 : Math.abs(lech) * 4);
      for (let i = 0; i < dai; i++) {
        const x = x0 + lech * 2.4 * Math.min(1, i / 8) + Math.sin(i * 0.3 + k) * 0.6;
        if (y0 + i > 43) break;
        // sương giá đóng từng hạt cách quãng như chuỗi ngọc
        const hatSuong = (i + k * 3 + lp * 2) % 6 === 0; // lệch pha từng dải để không thành hàng gạch
        t.px(x, y0 + i, R[hatSuong ? 4 : i % 2 ? (lp ? 2 : 1) : lp ? 3 : 2]);
      }
    }

  chep(v, t);
  const cum = d
    ? [
        [7, 14, 5.6, 4.4],
        [24, 10, 6.6, 5],
        [15, 8.6, 7, 5],
      ]
    : [
        [6.6, 11.6, 5.6, 4.4],
        [25, 13, 5.6, 4.2],
        [12, 7.4, 7, 4.8],
        [20.6, 8, 6.4, 4.8],
      ];
  cum.forEach((c, i) =>
    lop(v, (q) => q.tan([c], [BANG[0], ...R], { hat: 77 + d * 5 + i, la: 2 }), {
      day: 2,
      hat: 79 + i,
      vien: BANG[0],
    }),
  );
  u(v, d ? 18 : 15, 47, 8, 3);
  bong(v, 16, 46.4, 11, 1.6);
  return v;
}
function cayChet(m, d) {
  const v = new Tranh(32, 32);
  const R = m === 0 ? GO : DA.slice(1);
  const ong = [
    [
      [15, 30, 3, 16, 18, 2],
      [16, 18, 1.8, 11, 8, 1],
      [11, 9, 0.8, 5, 5, 0.5],
      [16, 19, 1.4, 25, 11, 0.8],
      [24, 12, 0.7, 28, 5, 0.5],
    ],
    [
      [17, 30, 3.2, 14, 12, 2.4],
      [15, 20, 1.2, 25, 15, 0.7],
      [15, 24, 1, 6, 17, 0.6],
      [24, 15, 0.6, 28, 11, 0.4],
    ],
    [
      [11, 30, 2.8, 14, 20, 2],
      [14, 20, 1.8, 24, 12, 1.2],
      [24, 12, 0.9, 25, 4, 0.5],
      [14, 21, 1.1, 8, 10, 0.7],
      [23, 13, 0.7, 30, 13, 0.4],
    ],
  ][d];
  lop(v, (q) => q.khoi(ong, vo(R, 91 + d), { dinh: 0.4, day: 2.6 }), { day: 2, hat: 93 + d });
  nhu(
    v,
    [
      [
        [21, 16, 4],
        [8, 9, 3],
      ],
      [
        [21, 18, 5],
        [24, 17, 3],
        [9, 20, 4],
      ],
      [
        [20, 17, 4],
        [27, 14, 4],
      ],
    ][d],
  );
  if (d === 1)
    for (const [x, y] of [
      [12, 10],
      [14, 8],
      [16, 11],
      [15, 9],
    ])
      v.px(x, y, R[4]); // mặt gãy toạc
  u(v, [16, 17, 12][d], 31, 9, 4);
  bong(v, 16, 30.4, 12, 1.4);
  return v;
}
function truc(m, d) {
  const v = new Tranh(32, 48);
  const T = m === 0 ? BANG : [BANG[0], TUYET[0], TUYET[1], TUYET[3], TUYET[4]];
  const than = [
    [
      [12, 46, 6, 9, 0],
      [19, 46, 26, 12, 0],
      [15, 46, 15, 3, 1],
      [17, 46, 21, 6, 1],
    ],
    [
      [16, 46, 27, 7, 0],
      [11, 46, 4, 15, 0],
      [13, 46, 12, 5, 1],
    ],
  ][d];
  const la = [];
  const t = new Tranh(32, 48);
  than.forEach(([x0, y0, x1, y1, sang], i) => {
    for (let y = y0; y >= y1; y--) {
      const q = (y0 - y) / (y0 - y1);
      const x = x0 + (x1 - x0) * q ** 1.7;
      const dot = (y + i * 3) % 8;
      t.px(x, y, T[dot === 0 ? 4 : 2 + sang]);
      t.px(x + 1, y, T[dot === 1 ? 0 : 1 + sang]);
      if (q > 0.4 && dot === 1) la.push([x, y, i % 2 ? 1 : -1], [x, y, i % 2 ? -1 : 1]);
    }
    la.push([x1, y1, 1], [x1, y1, -1]);
  });
  t.vien(VIEN, { sang: 0.5, khuat: 0.7 });
  chep(v, t);
  // lá cuộn vì giá: móc câu ngắn, đầu trắng
  const l = new Tranh(32, 48);
  for (const [x, y, h] of la)
    for (const [k, dy, b] of [
      [1, 0, 1],
      [2, 0, 1],
      [3, 1, 2],
      [4, 2, 2],
      [5, 3, 3],
      [5, 4, 4],
      [4, 5, 4],
      [2, 1, 0],
      [3, 2, 1],
      [4, 3, 1],
    ])
      l.px(x + k * h, y + dy, TUNG[1][b]);
  l.vien(VIEN, { sang: 0.4, khuat: 0.65 });
  chep(v, l);
  u(v, 15, 47, 9, 3.4);
  bong(v, 16, 46.4, 11, 1.6);
  return v;
}
function mai(m, d) {
  const v = new Tranh(32, 32);
  const H = m === 0 ? [HONG[1], TUYET[1], TUYET[3], TUYET[4], 0xffffff] : HONG;
  const ong = [
    [
      [13, 30, 2.2, 17, 22, 1.7],
      [17, 22, 1.5, 11, 13, 1],
      [11, 14, 0.9, 5, 9, 0.5],
      [16, 20, 1, 25, 15, 0.7],
      [24, 15, 0.7, 28, 8, 0.4],
      [12, 14, 0.8, 16, 5, 0.4],
    ],
    [
      [18, 30, 2.2, 14, 23, 1.7],
      [14, 23, 1.5, 19, 14, 1.1],
      [19, 14, 0.9, 27, 11, 0.5],
      [15, 21, 1, 6, 17, 0.6],
      [6, 17, 0.5, 3, 10, 0.4],
      [18, 15, 0.8, 14, 5, 0.4],
    ],
    [
      [9, 30, 2.2, 11, 21, 1.7],
      [11, 21, 1.4, 22, 17, 1],
      [21, 17, 0.8, 29, 20, 0.5],
      [11, 21, 1, 7, 10, 0.6],
      [20, 17, 0.8, 22, 7, 0.5],
    ],
  ][d];
  lop(v, (q) => q.khoi(ong, vo(GO, 101 + d), { dinh: 0.3, day: 2 }), { day: 1.5, hat: 103 + d });
  // hoa mọc sát cành: năm cánh to rõ và nụ
  const hoa = [];
  for (const [i, [x0, y0, , x1, y1]] of ong.slice(1).entries())
    for (const t of [0.35, 0.7, 1])
      hoa.push([
        Math.round(x0 + (x1 - x0) * t + (bam(i, t * 10, 105) - 0.5) * 4),
        Math.round(y0 + (y1 - y0) * t - bam(i, t * 10, 107) * 3),
        bam(i, t * 10, 109),
      ]);
  const t = new Tranh(32, 32);
  for (const [x, y, k] of hoa) {
    if (k < 0.3) {
      t.px(x, y, H[2]);
      t.px(x, y - 1, H[3]);
      t.px(x + 1, y, H[1]);
      continue;
    }
    for (const [a, b, c] of [
      [0, -1, 4],
      [-1, -1, 4],
      [1, -1, 3],
      [-1, 0, 4],
      [1, 0, 3],
      [2, 0, 2],
      [-2, 0, 3],
      [0, 1, 3],
      [-1, 1, 2],
      [1, 1, 2],
      [0, -2, 3],
      [0, 0, 0],
    ])
      t.px(x + a, y + b, H[c]);
    if (k > 0.8) t.px(x, y, VANG[0]);
  }
  t.vien(m === 0 ? TUYET[0] : HONG[0], { sang: 0.45, khuat: 0.7 });
  chep(v, t);
  u(v, [14, 18, 11][d], 31, 8, 3.6);
  for (const [x, y] of [
    [24, 27],
    [6, 26],
    [27, 30],
    [21, 30],
  ])
    if (!v.dac(x, y)) {
      v.px(x, y, HONG[2]);
      v.px(x + 1, y, HONG[1]);
    }
  bong(v, 16, 30.4, 11, 1.4);
  return v;
}
/** Linh mộc ngàn hàn: thân băng trong thấy lõi sáng, tán lam điểm sao. */
function linhMoc(m, d) {
  const v = new Tranh(32, 48);
  const R = m === 0 ? [0x24406c, ...BANG] : [BANG[0], ...TUYET];
  v.khoi(
    [
      [
        [16, 46, 3, 14, 34, 2.2],
        [14, 34, 2, 18, 20, 1.4],
        [15, 30, 1.1, 6, 21, 0.6],
        [17, 25, 1, 26, 18, 0.6],
        [18, 20, 1, 15, 9, 0.6],
      ],
      [
        [14, 46, 3, 18, 35, 2.2],
        [18, 35, 2, 13, 21, 1.4],
        [17, 32, 1.1, 27, 25, 0.6],
        [14, 25, 1, 5, 16, 0.6],
        [13, 21, 1, 19, 9, 0.6],
      ],
    ][d],
    (x, y, s, f) => (f > 1.5 ? BANG[4] : tong(BANG, s * 0.8 + (bam(x, y >> 1, 111) - 0.5) * 0.2)),
    { dinh: 0.4, day: 2.4 },
  );
  v.vien(0x1c3454, { sang: 0.6, khuat: 0.8 });
  const cum = [
    [
      [6, 19, 5, 4],
      [26, 16, 5.4, 4.4],
      [15, 11, 8, 5.6],
      [19, 5.6, 5, 4],
    ],
    [
      [27, 23, 4.4, 3.4],
      [5.6, 14, 5.2, 4.4],
      [18, 11, 8, 5.4],
      [13, 6, 5.4, 4.4],
    ],
  ][d];
  cum.forEach((c, i) =>
    lop(v, (q) => q.tan([c], R, { hat: 113 + d * 5 + i, la: 2.2 }), { day: 0, vien: 0x1c3454 }),
  );
  for (const [x, y, to] of [
    [
      [11, 9, 1],
      [21, 5, 0],
      [27, 15, 1],
      [5, 18, 0],
      [17, 14, 0],
      [8, 32, 1],
      [25, 34, 0],
    ],
    [
      [13, 5, 1],
      [22, 10, 1],
      [5, 13, 0],
      [27, 22, 0],
      [15, 13, 0],
      [25, 38, 1],
      [7, 30, 0],
    ],
  ][d]) {
    v.px(x, y, 0xffffff);
    const n = to ? 2 : 1;
    for (let k = 1; k <= n; k++)
      for (const [a, b] of [
        [k, 0],
        [-k, 0],
        [0, k],
        [0, -k],
      ])
        v.px(x + a, y + b, BANG[k === 1 ? 4 : 2]);
  }
  u(v, 15, 47, 9, 3.4);
  bong(v, 16, 46.4, 11, 1.6);
  return v;
}

// ------------------------------------------------------------------ THẢM (16 x 16)
const o16 = () => new Tranh(16, 16);
/** Cỏ khô cứng chĩa lên: lá thẳng, gãy khúc, đầu ngọn đóng hạt sương. */
function co(m, d) {
  const v = o16();
  const D = [
    [
      [7, 14, 4, 5, 0, 1],
      [8, 14, 9, 3, 0, 2],
      [8, 14, 13, 6, 0, 1],
      [6, 14, 2, 9, 0, 2],
      [9, 14, 11, 9, 0, 3],
    ],
    [
      [4, 12, 2, 4, 0, 1],
      [5, 12, 7, 5, 0, 2],
      [11, 15, 10, 7, 0, 2],
      [12, 15, 15, 9, 0, 1],
      [11, 15, 7, 11, 0, 1],
    ],
    [
      [10, 13, 11, 3, 0, 2],
      [9, 13, 6, 6, 0, 1],
      [11, 13, 15, 7, 0, 1],
      [4, 15, 3, 9, 0, 2],
      [10, 13, 13, 11, 0, 3],
    ],
  ][d];
  kho(v, D, CO[m]);
  for (const [, , x, y] of D) {
    v.px(x, y, 0xffffff);
    v.px(x + 1, y + 1, TUYET[1]);
  }
  return v;
}
/** Hoa tuyết: sáu cánh hình bông tuyết trên cuống thấp, lõi lam để nổi trên nền trắng. */
function hoaTuyet(m, d) {
  const v = o16();
  const H = m === 0 ? [TUYET[0], TUYET[3], 0xffffff] : [BANG[0], BANG[2], BANG[4]];
  const B = [
    [
      [4, 5, 12],
      [11, 8, 15],
    ],
    [
      [11, 4, 11],
      [5, 9, 15],
    ],
    [
      [7, 4, 13],
      [13, 9, 15],
      [2, 11, 15],
    ],
  ][d];
  for (const [x, y, g] of B) {
    for (let k = y; k <= g; k++) v.px(x, k, CO[1][1]);
    v.px(x + 1, g - 1, CO[1][2]);
    v.px(x - 1, g, CO[1][2]);
    const t = o16();
    for (const [a, b] of [
      [0, -2],
      [0, 2],
      [-2, -1],
      [2, -1],
      [-2, 1],
      [2, 1],
    ]) {
      t.px(x + a, y + b, H[2]);
      t.px(x + Math.sign(a), y + (a ? Math.sign(b) * 0 : Math.sign(b)), H[1]);
    }
    t.px(x, y, VANG[1]);
    t.vien(H[0], { sang: 0.7, khuat: 1 });
    chep(v, t);
  }
  return v;
}
function bui(m, d) {
  const v = o16();
  const R = TUNG[m];
  for (const [i, c] of [
    [
      [11, 10.6, 4.4, 4],
      [5.4, 10, 5, 4.6],
    ],
    [
      [5, 11.4, 4.4, 3.2],
      [10, 9.4, 5.4, 4.8],
    ],
    [[8, 10.4, 7, 4.6]],
  ][d].entries())
    lop(v, (q) => q.tan([c], R, { hat: 121 + d * 3 + i, la: 2 }), { day: 2.4, hat: 123 + d + i });
  return v;
}
function nam(m, d) {
  const v = o16();
  const M = m === 0 ? BANG.slice(1) : BANG;
  for (const [cx, cy, r, h] of d === 0
    ? [
        [10.5, 5.6, 3.8, 9],
        [4.4, 9.4, 2.8, 5],
      ]
    : [
        [5.4, 6, 3.4, 8],
        [12, 8.6, 2.8, 6],
        [8.6, 12.4, 2, 3],
      ]) {
    for (let y = Math.floor(cy); y < cy + h && y < 15; y++) {
      v.px(cx - 1, y, 0xffffff);
      v.px(cx, y, TUYET[1]);
    }
    for (let y = Math.floor(cy - r); y <= cy + 0.5; y++)
      for (let x = Math.floor(cx - r - 0.6); x <= cx + r + 0.6; x++) {
        const a = (x + 0.5 - cx) / (r + 0.6);
        const b = (y + 0.5 - cy - 0.6) / (r + 0.4);
        if (a * a + b * b < 1) v.px(x, y, M[a + b > 0.1 ? 0 : a + b > -0.6 ? 1 : 2]);
      }
    v.px(cx - 1.4, cy - r + 1.6, 0xffffff);
  }
  // nhũ băng con mọc ngược cạnh nấm
  for (const [x, n] of d === 0
    ? [
        [1, 3],
        [14, 4],
      ]
    : [[14, 3]])
    for (let k = 0; k < n; k++) v.px(x, 14 - k, BANG[k === n - 1 ? 4 : 3]);
  v.vien(VIEN, { sang: 0.5, khuat: 0.7 });
  return v;
}
function reu(m, d) {
  const v = o16();
  const R = m === 0 ? CO[1] : TUNG[1].slice(1);
  const C = [
    [
      [6, 9.6, 5.4, 3.2],
      [12, 6, 3, 2.2],
    ],
    [
      [9.4, 6.4, 5.4, 2.8],
      [4, 11.6, 3.2, 2.2],
      [11.4, 12.4, 3.4, 2],
    ],
  ][d];
  for (let y = 0; y < 16; y++)
    for (let x = 0; x < 16; x++)
      for (const [cx, cy, rx, ry] of C) {
        const q =
          ((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2 + (bam(x, y, 131) - 0.5) * 0.5;
        if (q < 1)
          v.px(
            x,
            y,
            bam(x, y, 133) < 0.12 ? 0xffffff : tong(R, 0.7 - q * 0.5 + bam(x, y, 135) * 0.16),
          );
      }
  return v;
}
function lau(m, d) {
  const v = o16();
  const B = m === 0 ? [CO[0][0], CO[0][1], CO[0][3]] : [TUYET[0], TUYET[1], TUYET[4]];
  const D = [
    [
      [5, 15, 3, 3],
      [8, 15, 8, 0],
      [10, 15, 13, 4],
    ],
    [
      [4, 15, 6, 1],
      [9, 15, 11, 3],
      [11, 15, 14, 7],
      [3, 15, 1, 6],
    ],
  ][d];
  kho(
    v,
    [...D.map(([a, b, x, y]) => [a, b, x, y, 0, 1]), [7, 15, 5, 8, 0, 2], [9, 15, 15, 11, 0, 2]],
    CO[0],
  );
  for (const [, , x, y] of D)
    for (let k = 0; k < 6; k++) {
      v.px(x, y + k, B[k < 2 ? 2 : 1]);
      if (k > 0 && k < 5) v.px(x + 1, y + k, B[0]);
      if (k > 1 && k < 5) v.px(x - 1, y + k, k === 2 ? 0xffffff : B[2]);
    }
  return v;
}
/** Dương xỉ đông cứng: đầu tàu lá cuộn ốc, răng lá viền sương. */
function duongXi(m, d) {
  const v = o16();
  const R = m === 0 ? TUNG[1].slice(1) : CO[2];
  for (const [x1, y1, h] of d === 0
    ? [
        [3, 6, -1],
        [8, 3, 1],
        [13, 7, 1],
      ]
    : [
        [5, 4, -1],
        [11, 5, 1],
      ]) {
    const x0 = d ? 8 : 7;
    for (let i = 0; i <= 12; i++) {
      const t = i / 12;
      const x = x0 + (x1 - x0) * t;
      const y = 15 + (y1 - 15) * t;
      v.px(x, y, R[2]);
      if (i % 2 && t > 0.15 && t < 0.9) {
        v.px(x - 1, y, R[1]);
        v.px(x + 1, y, R[1]);
        v.px(x - 2, y - 1, R[4]);
        v.px(x + 2, y - 1, R[3]);
      }
    }
    for (const [a, b, c] of [
      [0, -1, 3],
      [1, -2, 4],
      [2, -2, 4],
      [3, -1, 3],
      [3, 0, 2],
      [2, 1, 1],
      [1, 0, 1],
    ])
      v.px(x1 + a * h, y1 + b, R[c]);
  }
  return v;
}
function thao(m, d) {
  const v = o16();
  const R = m === 0 ? [0x246078, 0x3c90a8, 0x68c4d0, 0xa8ecec, 0xffffff] : BANG;
  const D = [
    [
      [7, 15, 2, 7, -0.8, 2],
      [8, 15, 8, 2, 0, 2],
      [9, 15, 14, 7, 0.8, 2],
      [7, 15, 4, 12, -0.4, 1],
      [9, 15, 13, 12, 0.4, 1],
    ],
    [
      [6, 14, 4, 3, -0.4, 2],
      [7, 14, 12, 5, 0.8, 2],
      [6, 14, 1, 10, -0.6, 1],
      [8, 14, 14, 11, 0.6, 1],
    ],
  ][d];
  for (const [a, b, x, y, uo, c] of D) {
    kho(v, [[a + 1, b, x + 1, y + 1, uo, c - 1]], R);
    kho(v, [[a, b, x, y, uo, c + 1]], R);
  }
  for (const [, , x, y] of D.slice(0, 3)) v.px(x, y, 0xffffff);
  v.vien(R[0], { sang: 0.5, khuat: 0.75 });
  return v;
}
/** Mảng tuyết vón: gò thấp méo mó, mép trên sáng, chân lam; vài vết nứt. */
function mang(m, d) {
  const v = o16();
  for (const [cx, day, rx, ry] of [
    [
      [6, 9, 5.4, 3.4],
      [10, 14, 5.4, 4],
    ],
    [
      [10.4, 8, 4.8, 3.4],
      [5.4, 13, 5, 4],
      [13, 14, 2.6, 2],
    ],
    [[8, 12, 7.6, 5]],
  ][d])
    u(v, cx, day, rx, ry);
  if (m === 1)
    for (let y = 0; y < 16; y++)
      for (let x = 0; x < 16; x++) {
        const i = TUYET.indexOf(v.dac(x, y) ? v.mau(x, y) : -1);
        if (i > 0) v.px(x, y, TUYET[i - 1]);
      }
  for (const [x, y] of [
    [
      [5, 8],
      [6, 8],
      [10, 12],
      [11, 13],
    ],
    [
      [10, 6],
      [4, 11],
      [5, 12],
    ],
    [
      [7, 9],
      [8, 10],
      [9, 10],
    ],
  ][d])
    v.px(x, y, TUYET[0]);
  return v;
}
/** Sáu khóm cỏ cao (ô có luật chơi riêng): cỏ khô gần kín ô, ngọn trĩu sương. */
function coCao(d) {
  const v = o16();
  const R = CO[d % 3 === 2 ? 0 : d % 3];
  const n = 14;
  for (let i = 0; i < n; i++) {
    const x = 1 + ((i * 5) % n) * 1.02;
    const h = 8 + bam(i, d, 141) * 6;
    const g = 15 - ((x - 8) / 7) ** 2 * 2;
    const x1 = x + (bam(i, d, 143) - 0.5) * 6;
    kho(v, [[x, g, x1, g - h, 0, 1 + (i % 2)]], R);
    if (i % 2 === 0) {
      v.px(x1, g - h, 0xffffff);
      v.px(x1 + 1, g - h + 1, TUYET[1]);
    }
  }
  if (d > 2) u(v, d === 4 ? 11 : 5, 15, 4.6, 2.6);
  return v;
}

// Bãi tuyết trống: bốn loài dùng chung ở `bai-hoa.mjs`, gộp thành hai loại (trần 28 loại ở bậc Vừa); màu đậm hơn các vùng khác để nổi trên nền trắng.
const LA_BAI = [CO[1][0], CO[1][1], CO[1][2]];
const BAI_CUC = [
  [BANG[0], BANG[1], BANG[3], VANG[0]],
  [TIM[0], TIM[1], TIM[3], VANG[1]],
];
const BAI_CHUONG = [
  [BANG[0], BANG[1], BANG[2], BANG[4]],
  [TIM[0], TIM[1], TIM[2], TIM[3]],
];
const BAI_LI_TI = [
  [BANG[1], BANG[2]],
  [HONG[1], HONG[2]],
];

// ------------------------------------------------------------------ ĐÁ + CẢNH
/** Tảng đá đội tuyết: viền riêng nên hai tảng chồng nhau vẫn còn khe. */
function da(v, cx, cy, rx, ry, hat, { day = 2.6, R = DA, n = 7 } = {}) {
  lop(v, (q) => khoiDa(q, { cx, cy, rx, ry, hat, n, R }), { day, hat });
}
function daXam(_m, d) {
  const v = o16();
  if (d === 0) da(v, 8, 8.6, 7.4, 6.4, 3);
  else if (d === 1) {
    da(v, 10.6, 7.4, 5.2, 6, 5);
    da(v, 4.6, 11, 4.2, 4, 7);
  } else if (d === 2) {
    da(v, 5.8, 8, 5.6, 6.2, 9);
    da(v, 12, 11.6, 3.8, 3.4, 11);
  } else da(v, 8.2, 8, 6.8, 7.2, 13, { n: 6 });
  u(v, [4, 12, 5, 11][d], 15, 5, 2.4);
  return v;
}
/** Đá phủ băng: khối băng góc cạnh, vệt phản quang chéo. */
function daBang(_m, d) {
  const v = o16();
  const D = [
    [[8, 9, 7.4, 6.2, 21]],
    [
      [5.4, 7.6, 4.8, 6.4, 23],
      [11.4, 10.6, 4.4, 4.6, 25],
    ],
    [
      [10, 7, 5.6, 6, 27],
      [4, 12, 3.6, 3.2, 29],
    ],
    [[8, 8, 6.6, 7, 31]],
  ][d];
  for (const [x, y, a, b, h] of D) {
    da(v, x, y, a, b, h, { day: 1, R: [BANG[0], BANG[0], ...BANG.slice(1)], n: 6 });
    for (let k = 0; k < b * 0.9; k++) {
      const xx = Math.round(x - a * 0.1 - k * 0.6);
      const yy = Math.round(y - b * 0.3 + k);
      if (v.dac(xx, yy)) v.px(xx, yy, 0xffffff);
      if (v.dac(xx + 2, yy) && k < 3) v.px(xx + 2, yy, BANG[4]);
    }
  }
  u(v, [12, 3, 12, 4][d], 15, 4, 2);
  return v;
}
function daCuoi(_m, d) {
  const v = o16();
  [
    [
      [4.6, 5, 3.4, 3],
      [11.4, 5.4, 3.8, 3.4],
      [7.6, 10.4, 4.2, 3.4],
      [13.4, 12, 2.6, 2.4],
    ],
    [
      [8.4, 4.4, 4.2, 3.2],
      [3.4, 9, 3, 3],
      [11.6, 10, 4, 3.6],
    ],
    [
      [12, 5, 3.2, 3],
      [5.4, 6.4, 4.4, 3.8],
      [11, 11, 4, 3.4],
      [4, 12.6, 3, 2.4],
    ],
    [
      [4.4, 5, 3.4, 3.2],
      [11, 7.4, 4.4, 4],
      [5, 11.6, 4, 3.2],
    ],
  ][d].forEach(([x, y, a, b], i) => da(v, x, y, a, b, 41 + d * 7 + i, { day: 1.6, n: 9 }));
  u(v, [3, 6, 8, 12][d], 15, 5, 2.4);
  return v;
}
function daLon(_m, d) {
  const v = new Tranh(32, 32);
  for (const [x, y, a, b, h] of [
    [
      [20, 13, 11, 12, 51],
      [10, 21, 9.4, 9.4, 53],
      [26, 25, 5.4, 5, 55],
    ],
    [
      [10.6, 14, 10, 12.6, 57],
      [22.6, 18.6, 9, 10.6, 59],
    ],
    [
      [16, 12, 14.4, 11, 61],
      [16, 22, 14.6, 8.8, 63],
    ],
  ][d])
    da(v, x, y, a, b, h, { day: 4, n: 8 });
  // chân đóng băng: nửa dưới ngả lam, nhũ treo ở gờ
  for (let y = 24; y < 32; y++)
    for (let x = 0; x < 32; x++)
      if (v.dac(x, y) && DA.includes(v.mau(x, y)) && bam(x >> 1, y >> 1, 65) < (y - 22) * 0.12)
        v.px(x, y, BANG[y % 3 === 0 ? 3 : 2]);
  nhu(
    v,
    [
      [
        [6, 24, 5],
        [12, 25, 4],
        [24, 18, 5],
      ],
      [
        [8, 20, 6],
        [18, 22, 5],
        [25, 21, 6],
      ],
      [
        [7, 16, 5],
        [14, 18, 4],
        [23, 16, 6],
      ],
    ][d],
  );
  u(v, [5, 27, 16][d], 31, [6, 6, 11][d], 3.6);
  return v;
}
function daDai(_m, d) {
  const v = new Tranh(32, 16);
  for (const [x, y, a, b, h, o] of [
    [
      [22, 7.6, 9.2, 7, 71],
      [8.4, 9.4, 8, 5.8, 73],
    ],
    [
      [6.6, 8, 6.2, 6.6, 75],
      [25.6, 8.4, 6, 6.4, 77],
      [16.2, 10.4, 6, 4.8, 79, { R: [BANG[0], BANG[0], ...BANG.slice(1)], day: 1.4 }],
    ],
    [
      [15, 7.6, 11.6, 7, 81],
      [27.4, 11, 4.2, 4, 83],
    ],
  ][d])
    da(v, x, y, a, b, h, o ?? { day: 3 });
  u(v, [15, 11, 5][d], 15, 6, 2.6);
  chanCo(v, [[1, 29], [21], [22]][d], 15);
  return v;
}
function daDung(_m, d) {
  const v = new Tranh(16, 32);
  if (d === 0) {
    da(v, 8.4, 14, 6.2, 13.6, 91, { day: 4 });
    nhu(v, [
      [4, 18, 5],
      [10, 21, 5],
    ]);
  } else {
    da(v, 10, 11.4, 5, 10.6, 93, { day: 4 });
    da(v, 5.6, 20.6, 5.2, 9, 95, { day: 3, R: [BANG[0], BANG[0], ...BANG.slice(1)] });
  }
  u(v, 8, 31, 7.8, 8);
  chanCo(v, [d ? 12 : 1], 31);
  return v;
}
/** Vách băng: khối đá dựng, rèm nhũ băng treo hai tầng. */
function vach(_m, d) {
  const v = new Tranh(32, 48);
  const cot = d
    ? [
        [24, 13, 7.8],
        [8, 7, 8],
        [17, 20, 8],
      ]
    : [
        [7, 14, 7],
        [22, 6, 9.6],
        [13, 21, 8],
      ];
  cot.forEach(([cx, y0, r], i) =>
    lop(
      v,
      (q) => {
        for (let y = y0; y < 46; y++)
          for (let x = Math.floor(cx - r); x <= cx + r; x++) {
            const a = (x + 0.5 - cx) / r;
            if (Math.abs(a) > 1 || y < y0 + Math.abs(a) ** 3 * 4) continue;
            const phien = Math.floor((x + bam(y >> 3, i, 97) * 3) / 4);
            const l = 0.62 - a * 0.26 + (bam(phien, y >> 4, 99 + i) - 0.5) * 0.4;
            q.px(x, y, tong(DA, y % 11 === (phien * 3) % 11 ? l - 0.24 : l));
          }
      },
      { day: 4, hat: 101 + i },
    ),
  );
  for (const [i, [cx, y0, r]] of cot.entries())
    for (let k = 0; k < 6; k++)
      nhu(v, [
        [
          Math.round(cx - r + 1.6 + (k * (r * 2 - 4)) / 5),
          y0 + 5 + (k % 2),
          5 + Math.floor(bam(k, i, 103 + d) * 11),
        ],
      ]);
  u(v, 9, 47, 9.6, 5);
  u(v, 24, 47, 8, 4);
  return v;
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
function bia() {
  const v = new Tranh(16, 32);
  lop(
    v,
    (q) => {
      hop(q, 3, 9, 12, 28, DA, 151);
      for (const [x, y] of [
        [3, 9],
        [12, 9],
        [12, 10],
        [4, 9],
      ])
        q.s.set(x, y, 0, 0);
      for (const [y, x0, x1] of [
        [17, 7, 10],
        [20, 5, 7],
        [20, 9, 10],
        [23, 6, 9],
      ])
        for (let x = x0; x <= x1; x++) {
          q.px(x, y, DA[1]);
          q.px(x, y + 1, DA[5]);
        }
    },
    { day: 4, hat: 153 },
  );
  // tuyết bám chéo mặt bia
  for (let y = 13; y < 27; y++)
    for (let x = 4; x < 12; x++)
      if (x - 4 < (22 - y) * 0.7 - 2 + bam(y >> 1, x >> 1, 155) * 3)
        v.px(x, y, TUYET[bam(x, y, 157) < 0.3 ? 2 : 3]);
  u(v, 8, 31, 7.6, 5);
  return v;
}
/** Cổng ải: hai trụ đá đội tuyết, xà ngang, cờ đỏ bạc màu buộc dây da. */
function cong() {
  const v = new Tranh(32, 32);
  for (const x of [2, 23])
    lop(
      v,
      (q) => {
        hop(q, x, 8, x + 6, 29, DA, 161 + x);
        for (const y of [14, 20, 25]) for (let k = 0; k < 7; k++) q.px(x + k, y, DA[1]);
        for (const [y, k] of [
          [11, 3],
          [17, 2],
          [22, 4],
        ])
          for (let j = 0; j < 3; j++) q.px(x + k, y + j, DA[2]);
      },
      { day: 0 },
    );
  lop(v, (q) => hop(q, 0, 5, 31, 10, DA, 163), { day: 3, hat: 165 });
  nhu(v, [
    [1, 11, 5],
    [10, 11, 4],
    [20, 11, 5],
    [30, 11, 4],
  ]);
  for (let x = 12; x < 20; x++) v.px(x, 11, GO[x % 2 ? 3 : 1]);
  const t = new Tranh(32, 32);
  for (let y = 12; y < 21; y++)
    for (let x = 13; x < 19; x++) {
      if (y > 18 && (x + y) % 3 === 0) continue;
      t.px(x + (y > 16 ? 1 : 0), y, HONG[y === 14 ? 3 : (x + (y >> 2)) % 3 === 0 ? 0 : 1]);
    }
  t.vien(VIEN, { sang: 0.5, khuat: 0.7 });
  chep(v, t);
  u(v, 5, 31, 6, 4);
  u(v, 26, 31, 6, 3.6);
  return v;
}
/** Tượng bằng già: chim lớn đậu nghiêng, mỏ khoằm hướng tây, cánh khép vắt chéo tới đuôi, bệ vùi trong tuyết. Chữ số = bậc màu đá. */
const CHIM = [
  "....5554........",
  "...555443.......",
  "..5505443.......",
  ".455554432......",
  ".44.5544432.....",
  ".3..55444332....",
  "....554443332...",
  "...5544344332...",
  "...55443443322..",
  "...554434443322.",
  "...5544344443322",
  "...5543344434322",
  "....554334443432",
  "....554433444332",
  ".....55443344432",
  ".....5544.333432",
  "......554..33332",
  "......44....3322",
  "......33.....222",
];
function tuong() {
  const v = new Tranh(16, 32);
  lop(v, (q) => hop(q, 2, 24, 13, 30, DA, 171), { day: 2, hat: 173 });
  lop(
    v,
    (q) =>
      CHIM.forEach((h, y) =>
        [...h].forEach((c, x) => {
          if (c !== ".") q.px(x, y + 6, DA[Number(c)]);
        }),
      ),
    { day: 1.3, hat: 175 },
  );
  u(v, 8, 31, 7.9, 4.6);
  return v;
}
function cau() {
  const v = new Tranh(32, 16);
  lop(
    v,
    (q) => {
      for (let x = 1; x < 31; x++)
        for (let y = 5; y < 12; y++) {
          if ((x === 1 || x === 30) && y % 3 === 0) continue;
          const van = x % 5;
          q.px(
            x,
            y,
            y === 11
              ? GO[0]
              : van === 4
                ? GO[0]
                : GO[van === 0 ? 4 : bam(x / 5, 1, 181) < 0.5 ? 3 : 2],
          );
        }
    },
    { day: 1.6, hat: 183 },
  );
  // váng băng giữa sàn
  for (let y = 7; y < 11; y++)
    for (let x = 9; x < 23; x++)
      if (((x - 16) / 7) ** 2 + ((y - 8.6) / 2.2) ** 2 < 1)
        v.px(x, y, (x + y * 2) % 7 === 0 ? 0xffffff : BANG[3]);
  nhu(v, [
    [4, 12, 3],
    [10, 12, 4],
    [15, 12, 3],
    [21, 12, 4],
    [27, 12, 3],
  ]);
  for (const x of [2, 28]) lop(v, (q) => hop(q, x, 1, x + 2, 13, GO), { day: 2, hat: 185 });
  v.net(
    [
      [5, 4],
      [16, 6],
      [27, 4],
    ],
    CO[0][2],
  );
  return v;
}
function den(_m, d) {
  const v = new Tranh(16, 32);
  lop(
    v,
    (q) => {
      hop(q, 6, 18, 10, 29, DA, 191);
      hop(q, 3, 16, 13, 18, DA, 193);
      hop(q, 4, 9, 12, 16, DA);
    },
    { day: 0 },
  );
  for (let y = 10; y < 16; y++)
    for (let x = 5; x < 12; x++)
      v.px(x, y, VANG[Math.abs(x - 8) + Math.abs(y - 13) < 3 ? 2 : Math.abs(x - 8) < 3 ? 1 : 0]);
  for (let y = 10; y < 16; y++) for (const x of d ? [7, 9] : [8]) v.px(x, y, DA[1]);
  lop(
    v,
    (q) => {
      for (let k = 0; k < 4; k++)
        for (let x = 6 - k * 1.6; x <= 10 + k * 1.6; x++) q.px(x, 5 + k, DA[k === 3 ? 2 : 3]);
    },
    { day: 3, hat: 195 },
  );
  nhu(
    v,
    d
      ? [[2, 9, 4]]
      : [
          [2, 9, 3],
          [13, 9, 4],
        ],
  );
  u(v, d ? 6 : 9, 31, 6.6, 4);
  // vệt ấm hắt xuống tuyết
  for (const [x, y] of [
    [7, 28],
    [8, 29],
    [9, 28],
  ])
    v.px(x, y, VANG[2]);
  return v;
}

/** slug -> { dang, ve(màu, dáng) }. */
export const HINH = {
  tung_tuyet_phu: { dang: 4, ve: tung },
  thong_con_vui_tuyet: { dang: 3, ve: thongCon },
  bach_bang_gia: { dang: 2, ve: bach },
  lieu_suong_gia: { dang: 2, ve: lieu },
  cay_chet_dong_cung: { dang: 3, ve: cayChet },
  truc_bang_lanh: { dang: 2, ve: truc },
  mai_tuyet_no_som: { dang: 3, ve: mai },
  linh_moc_ngan_han: { dang: 2, ve: linhMoc },
  co_kho_suong_gia: { dang: 3, ve: co },
  hoa_tuyet_trang: { dang: 3, ve: hoaTuyet },
  bui_tung_lun: { dang: 3, ve: bui },
  nam_bang_lam: { dang: 2, ve: nam },
  reu_bang_xam: { dang: 2, ve: reu },
  lau_kho_ven_ho: { dang: 2, ve: lau },
  xi_dong_gia: { dang: 2, ve: duongXi },
  thao_bang_tam: { dang: 2, ve: thao },
  mang_tuyet_von: { dang: 3, ve: mang },
  cuc_chuong_tuyet: {
    dang: 3,
    ve: (m, d) => (m < 2 ? cucDai(BAI_CUC[m], d, LA_BAI) : hoaChuong(BAI_CHUONG[m - 2], d, LA_BAI)),
  },
  co_bong_tuyet: {
    dang: 3,
    ve: (m, d) =>
      m === 0 ? coBong(CO[0], [TUYET[1], 0xffffff], d) : hoaLiTi(BAI_LI_TI[m - 1], d, LA_BAI),
  },
  da_xam_lanh: { dang: 4, ve: daXam },
  da_phu_bang: { dang: 4, ve: daBang },
  da_cuoi_vui_tuyet: { dang: 4, ve: daCuoi },
  da_tang_bang_lon: { dang: 3, ve: daLon },
  da_dai_vui_tuyet: { dang: 3, ve: daDai },
  da_dung_dong_bang: { dang: 2, ve: daDung },
  vach_bang_nui: { dang: 2, ve: vach },
  bia_da_phu_tuyet: { dang: 1, ve: bia },
  cong_doi_tuyet: { dang: 1, ve: cong },
  tuong_bang_gia: { dang: 1, ve: tuong },
  cau_bang_ngan: { dang: 1, ve: cau },
  den_da_phu_tuyet: { dang: 2, ve: den },
};
export const CO_CAO = { so: 6, ve: coCao };
