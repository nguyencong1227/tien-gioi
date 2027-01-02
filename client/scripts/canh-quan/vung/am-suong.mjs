// Cảnh quan Âm Sương Trạch vẽ RIÊNG từng loài (QUYET_DINH_M3 mục 96 điểm 5, mục 100): đầm lầy giáp biển, lục ẩm và tối, chỉ ma trơi và đèn dân chài là sáng.
// `HINH[slug] = { dang, ve(màu, dáng) -> Tranh }`, `màu` theo cột `Biến thể` của docs/canh-quan/am_suong.md; mọi điểm ảnh đặc hẳn (tờ không nhận bán trong suốt).
// Dấu riêng của vùng: rễ chống cong như chân nhện (`chanNhen`), rêu buông thành rèm (`reuBuong`), chân đá và cọc đều có ngấn nước sẫm (`ngan`).
import { coBong, cucDai, hoaChuong, hoaLiTi } from "../bai-hoa.mjs";
import { bam, tong, Tranh, tron } from "../net.mjs";
import { kho, khoiDa } from "./ho-lam-hai.mjs";

const VIEN = 0x0e1a16;
const NEN_TOI = 0x5f7d6d; // bóng tiếp đất: tông tối của mặt đầm, đặc
const GO = [0x1c1a18, 0x342e28, 0x524a3c, 0x786e58, 0xa69a7c];
const DA = [0x1a2422, 0x303c38, 0x4c5a54, 0x6f7a72, 0x98a296, 0xc6ccba];
const REU = [0x2a4420, 0x426228, 0x628434, 0x8caa48, 0xbcd06c];
const REU_DA = [0x2a4420, 0x426228, 0x567a30, 0x6f9440]; // rêu trên đá: bỏ bậc sáng nhất để đá không chói hơn cây
const MA = [0x5a7c1c, 0x9cc030, 0xd4ec5c, 0xf8ffc8]; // ánh ma trơi
const VANG = [0xe0a030, 0xffd878, 0xfff6cc];
const NUOC = [0x34585c, 0x52808f, 0x8cb4b8];
const SAY = [
  [0x4a4034, 0x7c6c54, 0xb09c78],
  [0x707c78, 0xa8b0a8, 0xdce0d4],
];
const TIM = [0x4a3868, 0x74589a, 0xa488c4, 0xccb4e0, 0xe6d6f0, 0xffffff];
const BAC_HA = [0x2c6454, 0x4c9078, 0x80bca0, 0xb4e0c6, 0xdcf4e4, 0xffffff];
const TAN = [
  [0x10241c, 0x1c3a28, 0x2c5434, 0x467442, 0x6c9854, 0xa4c474],
  [0x2a3218, 0x424c20, 0x626c2a, 0x88903a, 0xb0b452, 0xdcdc86],
  [0x1c2c2c, 0x2e4442, 0x48625c, 0x6a8678, 0x94ac98, 0xc4d4bc],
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
/** Vỏ cây bám rêu: rêu ở mặt sáng, dày dần xuống gốc. */
const voReu = (R, hat, y0, y1) => (x, y, s) => {
  const t = (y - y0) / (y1 - y0);
  return s > 0.42 && bam(x >> 1, y >> 1, hat) < 0.2 + t * 0.5
    ? tong(REU, s * 0.95)
    : tong(R, s * 0.94 + (bam(x, y >> 2, hat) - 0.5) * 0.24);
};
/** Chân cói mọc sát vật. */
function chanCo(v, ds, y0) {
  for (const x of ds) {
    v.px(x, y0, REU[0]);
    v.px(x, y0 - 1, REU[1]);
    v.px(x + 1, y0, REU[1]);
    v.px(x + 1, y0 - 2, REU[3]);
    v.px(x + 1, y0 - 1, REU[2]);
    v.px(x + 2, y0, REU[0]);
  }
}
/** Rễ chống: vọt ra khỏi thân rồi gập thẳng xuống đất, như chân nhện. */
function chanNhen(v, ds, R) {
  for (const [x0, y0, x1, y1, day = 1] of ds)
    for (let i = 0; i <= 40; i++) {
      const g = ((i / 40) * Math.PI) / 2;
      const x = x0 + (x1 - x0) * Math.sin(g);
      const y = y0 + (y1 - y0) * (1 - Math.cos(g));
      v.px(x, y, R[3]);
      if (day) v.px(x + 1, y, R[1]);
      if (day > 1) v.px(x, y + 1, R[2]);
    }
}
/** Rèm rêu buông từ mép dưới của tán: chuỗi điểm thưa dần. */
function reuBuong(v, ds, R) {
  for (const [x, y, n] of ds)
    for (let i = 0; i < n; i++) {
      const xx = x + (i > n * 0.55 ? 1 : 0) * (x % 2 ? 1 : -1);
      v.px(xx, y + i, R[i === 0 ? 1 : i > n - 3 ? 4 : 3]);
      if (i < n * 0.5) v.px(xx + 1, y + i, R[2]);
    }
}
/** Ngấn nước: hạ tông phần chân của vật đã vẽ, từ hàng `y0` trở xuống. */
function ngan(v, y0, R = DA) {
  for (let y = y0; y < v.h; y++)
    for (let x = 0; x < v.w; x++)
      if (v.dac(x, y)) {
        const i = R.indexOf(v.mau(x, y));
        if (i > 0) v.px(x, y, y === y0 && i > 1 ? R[i - 1] : R[Math.max(0, i - 2)]);
      }
}
/** Vũng nước đầm dưới chân vật ở bờ, chỉ vào chỗ trống. */
function vung(v, cx, cy, rx, ry) {
  for (let y = Math.floor(cy - ry); y <= cy + ry; y++)
    for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
      const q = ((x + 0.5 - cx) / (rx + bam(y, cx, 7) - 0.5)) ** 2 + ((y + 0.5 - cy) / ry) ** 2;
      if (q >= 1 || !v.s.inside(x, y) || v.dac(x, y)) continue;
      v.px(x, y, NUOC[q > 0.7 && y < cy ? 0 : (x + y * 5) % 11 < 3 && y % 2 === 0 ? 2 : 1]);
    }
}
/** Đốm ma trơi: lõi trắng, quầng vàng lục hình thoi. */
function maTroi(v, x, y, to = 1) {
  for (const [a, b, c] of [
    [0, 0, 3],
    [-1, 0, 2],
    [1, 0, 2],
    [0, -1, 2],
    [0, 1, 1],
    ...(to > 1
      ? [
          [1, -1, 1],
          [-1, -1, 1],
          [0, -2, 2],
          [0, -3, 1],
          [-1, 1, 0],
          [1, 1, 0],
        ]
      : []),
  ])
    if (v.s.inside(x + a, y + b)) v.px(x + a, y + b, MA[c]);
}

// ------------------------------------------------------------------ CÂY
function duoc(m, d) {
  const v = new Tranh(32, 32);
  const R = TAN[m];
  const [gx, gy] = [
    [16, 19],
    [14, 18],
    [17, 20],
    [15, 18],
  ][d];
  // rễ sau tối, rễ trước sáng
  chanNhen(
    v,
    [
      [gx, gy + 1, gx - 6, 28, 0],
      [gx, gy + 1, gx + 7, 28, 0],
    ],
    [GO[0], GO[0], GO[0], GO[1]],
  );
  v.khoi(
    [
      [
        [16, 22, 1.8, 15, 9, 1.4],
        [15, 14, 1, 23, 8, 0.6],
      ],
      [
        [14, 21, 1.8, 18, 9, 1.3],
        [16, 15, 1, 8, 9, 0.6],
      ],
      [
        [17, 23, 1.8, 13, 10, 1.3],
        [15, 16, 1, 24, 11, 0.6],
      ],
      [
        [15, 21, 1.9, 16, 8, 1.4],
        [15, 15, 1, 7, 10, 0.6],
        [16, 15, 1, 25, 10, 0.6],
      ],
    ][d],
    vo(GO, 3 + d),
    { dinh: 0.4, day: 2 },
  );
  chanNhen(
    v,
    [
      [
        [16, 20, 4, 30],
        [15, 21, 9, 31],
        [16, 21, 14, 31],
        [17, 20, 21, 31],
        [17, 19, 28, 30],
      ],
      [
        [14, 19, 2, 30],
        [14, 20, 8, 31],
        [15, 20, 17, 31],
        [15, 19, 25, 30],
      ],
      [
        [17, 21, 6, 30],
        [17, 22, 13, 31],
        [18, 22, 20, 31],
        [18, 21, 25, 31],
        [18, 20, 30, 29],
      ],
      [
        [15, 19, 5, 31],
        [15, 20, 11, 30],
        [16, 20, 18, 31],
        [16, 20, 23, 30],
        [16, 19, 29, 31],
      ],
    ][d],
    GO,
  );
  v.vien(VIEN, { sang: 0.7 });
  const cum = [
    [
      [7, 13, 6, 4.4],
      [25, 13, 6, 4.4],
      [16, 12.4, 8, 4.6],
      [11, 7.6, 6.6, 4.8],
      [20.6, 7, 6.8, 5],
    ],
    [
      [7, 11, 6, 5],
      [22, 13, 7.4, 4.2],
      [14, 8, 7, 5],
      [23, 7.4, 6, 4.8],
    ],
    [
      [23, 14, 7, 4.6],
      [8, 12, 6.4, 5],
      [16.6, 9, 7.6, 5.4],
      [10, 6.6, 5, 4],
    ],
    [
      [6.4, 12, 5.4, 4.4],
      [25.6, 12, 5.4, 4.4],
      [16, 10, 8.6, 5],
      [16, 6, 6.4, 4.2],
    ],
  ][d];
  v.tan(cum, R, { hat: 11 + d * 5, la: 2.2 });
  v.vien(tron(R[0], VIEN, 0.55), { sang: 0.5, khuat: 0.75 });
  bong(v, 16, 30, 13, 1.8);
  return v;
}
function lieu(m, d) {
  const v = new Tranh(32, 48);
  const R = m === 0 ? TAN[0] : TAN[2];
  v.khoi(
    [
      [
        [16, 46, 3, 14, 32, 2.2],
        [14, 33, 2, 17, 12, 1.4],
        [15, 26, 1, 24, 15, 0.7],
        [12, 46.6, 1.2, 7, 47, 0.6],
        [19, 46.6, 1.2, 24, 47, 0.6],
      ],
      [
        [13, 46, 3, 18, 34, 2.2],
        [18, 34, 2, 14, 13, 1.4],
        [17, 28, 1, 8, 16, 0.7],
        [16, 46.6, 1.2, 21, 47, 0.6],
      ],
      [
        [12, 46, 2.4, 11, 28, 1.6],
        [19, 46, 2.4, 20, 26, 1.6],
        [11, 29, 1.4, 15, 12, 1],
        [20, 27, 1.4, 17, 12, 1],
        [15, 46, 2.4, 16, 46, 2.4],
      ],
    ][d],
    voReu(GO, 21 + d, 20, 50),
    { dinh: 0.5, day: 2.6 },
  );
  v.vien(VIEN);
  for (const lop of [0, 1])
    for (let k = 0; k < 9; k++) {
      const x0 = 2.4 + k * 3.2 + lop * 1.3;
      const lech = (x0 - 16) / 14;
      // dáng 1 dồn rèm về trái, dáng 2 hở giữa hai chỏm
      const doc = d === 1 ? 0.2 - lech * 0.8 : d === 2 ? Math.abs(lech) * 1.3 - 0.75 : 0;
      const y0 = 9 + lech * lech * 5 + (d === 1 ? lech * 4 : 0);
      const n = bam(k, d, 23 + lop);
      if (lop && n < 0.25) continue; // rèm hở cho thấy thân
      const dai = (lop ? 11 : 19) + n * 14 + Math.abs(lech) * 4 + doc * 13;
      for (let i = 0; i < dai; i++) {
        const x = x0 + lech * 2.2 * Math.min(1, i / 8) + Math.sin(i * 0.28 + k) * 0.7;
        const y = y0 + i;
        if (y > 43 || !v.s.inside(Math.round(x), Math.round(y))) continue;
        const b = 1 + lop + (i > dai - 4 ? 1 : 0);
        v.px(x, y, R[b + (i % 5 === 0 ? 2 : 1)]);
        if (i % 3 === k % 3) v.px(x + 1, y, R[b]);
      }
    }
  v.tan(
    [
      [
        [6.6, 11.6, 5.6, 4.4],
        [25, 11.6, 5.8, 4.4],
        [16, 11, 7, 4],
        [11, 7, 6.4, 4.8],
        [20.6, 6.6, 6.4, 4.8],
      ],
      [
        [25, 16, 5, 3.6],
        [6.4, 9, 5.6, 4.8],
        [19, 12, 7, 4.4],
        [12, 6.6, 7.4, 5],
      ],
      [
        [7, 13, 6, 5],
        [25, 10, 6, 5],
        [9.4, 9, 5.6, 4.4],
        [22.6, 5.6, 5.4, 4],
      ],
    ][d],
    R,
    { hat: 27 + d * 3, la: 2 },
  );
  v.vien(tron(R[0], VIEN, 0.45), { sang: 0.42, khuat: 0.65 });
  chanCo(v, d ? [4, 24] : [3, 26], 47);
  bong(v, 16, 46.4, 11, 1.6);
  return v;
}
/** Đa gác đầm: nhiều thân dính nhau, rễ buông từ tán chạm đất thành cột mảnh. */
function da4(m, d) {
  const v = new Tranh(64, 64);
  const R = m === 0 ? TAN[0] : TAN[2];
  const buong = [
    [6, 13, 19, 46, 52, 58],
    [5, 11, 17, 44, 50, 57],
  ][d];
  // lớp tán sau
  v.tan(
    [
      [14, 27, 13, 7],
      [50, 27, 13, 7],
      [32, 27, 16, 7],
    ],
    R.slice(0, 3),
    { hat: 31 + d, la: 2.6 },
  );
  for (const [i, x] of buong.entries()) {
    // vài rễ còn lơ lửng chưa chạm đất cho khỏi thành hàng rào
    const y1 = [57, 44, 60, 58, 47, 61][(i + d * 2) % 6];
    for (let y = 26; y <= y1; y++) {
      const xx = x + Math.round(Math.sin(y * 0.16 + i) * 0.9);
      v.px(xx, y, GO[y % 7 === i ? 4 : 3]);
      v.px(xx + 1, y, GO[1]);
      if (i % 2) v.px(xx + 2, y, GO[0]);
    }
    if (y1 > 50) {
      v.px(x - 1, y1, GO[2]);
      v.px(x + 2, y1, GO[1]);
    }
  }
  v.khoi(
    [
      [
        [27, 58, 6, 25, 40, 4],
        [36, 58, 6.4, 37, 42, 4.4],
        [31, 56, 5, 32, 38, 3.6],
        [25, 41, 3.4, 14, 26, 1.6],
        [37, 43, 3.6, 49, 25, 1.7],
        [32, 39, 3, 31, 20, 1.6],
        [23, 60.6, 2.6, 11, 62.4, 1],
        [40, 60.6, 2.6, 53, 62.4, 1],
      ],
      [
        [26, 58, 6.6, 29, 42, 4.6],
        [37, 59, 5.6, 35, 40, 3.6],
        [29, 43, 3.6, 17, 28, 1.6],
        [35, 41, 3.4, 44, 27, 1.8],
        [31, 41, 3, 34, 20, 1.6],
        [22, 60.6, 2.6, 9, 62.4, 1],
        [41, 60.6, 2.6, 55, 62.4, 1],
      ],
    ][d],
    (x, y, s) => {
      const ran = Math.sin(x * 1.25 + Math.sin(y * 0.2) * 1.8) > 0.66 ? -0.24 : 0;
      if (s > 0.5 && bam(x >> 1, y >> 1, 35) < (y - 40) / 34) return tong(REU, s * 0.9 + ran);
      return tong(GO, s * 0.96 + ran + (bam(x, y >> 2, 33) - 0.5) * 0.14);
    },
    { dinh: 1, day: 5.6 },
  );
  // hốc cây tối, một đốm ma trơi nấp bên trong
  const hx = d ? 30 : 31;
  for (let y = 47; y < 56; y++)
    for (let x = hx - 3; x <= hx + 3; x++)
      if (((x - hx) / 3.2) ** 2 + ((y - 51) / 4.6) ** 2 < 1) v.px(x, y, VIEN);
  maTroi(v, hx, 52, 2);
  v.vien(VIEN);
  const cum = [
    [
      [9, 22, 8.6, 6],
      [55, 22, 8.4, 6],
      [22, 21, 10, 6.4],
      [43, 21, 10.4, 6.4],
      [14, 14, 10, 7],
      [50, 14, 10, 7],
      [32, 16, 11, 7.4],
      [24, 8.6, 10, 6.8],
      [41, 8.4, 10, 6.8],
    ],
    [
      [8.6, 27, 7.6, 5],
      [56, 17, 7.4, 6.4],
      [20, 23, 10, 6],
      [42, 22, 11, 6],
      [13, 20, 9, 5.6],
      [48, 11, 11, 7],
      [30, 16, 10.4, 6.6],
      [40, 7, 10, 6],
    ],
  ][d];
  v.tan(cum, R, { hat: 41 + d * 9, la: 2.6 });
  reuBuong(
    v,
    [
      [4, 26, 9],
      [10, 28, 13],
      [17, 27, 8],
      [24, 27, 6],
      [40, 28, 7],
      [47, 27, 12],
      [55, 27, 9],
      [60, 25, 7],
    ],
    R,
  );
  v.vien(tron(R[0], VIEN, 0.5), { sang: 0.45, khuat: 0.72 });
  chanCo(v, [2, 15, 46, 58], 63);
  bong(v, 32, 61.6, 29, 2.4);
  return v;
}
/** Gốc mục rỗng ruột nửa chìm: miệng gãy lởm chởm, nấm tai bám hông. */
function goc(m, d) {
  const v = new Tranh(32, 32);
  const cx = [15, 17, 14][d];
  const cao = [10, 14, 6][d];
  const r = [6.4, 7.4, 5][d];
  for (let y = cao; y < 30; y++) {
    const no = y > 22 ? (y - 22) * 0.42 : 0;
    for (let x = Math.floor(cx - r - no); x <= cx + r + no; x++) {
      const u = (x + 0.5 - cx) / (r + no);
      if (Math.abs(u) > 1) continue;
      const mieng = cao + 1 + bam(x >> 1, d, 51) * 6 + (u > 0.2 ? 2 : 0);
      if (y < mieng) continue;
      const s =
        0.62 - u * 0.42 + (bam(x, y >> 2, 53 + d) - 0.5) * 0.24 - (y < mieng + 1 ? -0.2 : 0);
      const reu = bam(x >> 1, y >> 1, 55 + d) < (m ? 0.62 : 0.16) - (y - cao) * 0.012;
      v.px(x, y, reu ? tong(REU, s) : tong(GO, s));
    }
  }
  // ruột rỗng tối
  for (let y = cao + 5; y < cao + 11; y++)
    for (let x = cx - 3; x <= cx + 3; x++)
      if (v.dac(x, y) && ((x - cx) / 3.4) ** 2 + ((y - cao - 8) / 3) ** 2 < 1) v.px(x, y, VIEN);
  chanNhen(
    v,
    [
      [cx - r + 1, 24, cx - r - 6, 30],
      [cx + r - 1, 24, cx + r + 5, 30],
    ],
    GO,
  );
  for (const [x, y] of [
    [cx + r - 1, 19],
    [cx + r, 23],
    [cx - r - 1, 21],
  ])
    for (let k = 0; k < 4; k++) {
      v.px(x - 1 + k, y, SAY[0][2]);
      v.px(x - 1 + k, y + 1, SAY[0][k > 2 ? 0 : 1]);
    }
  if (d === 2) {
    v.khoi([[17, 14, 1.2, 25, 7, 0.6]], vo(GO, 57), { dinh: 0.3, day: 1.4 });
    v.px(26, 6, TAN[0][4]);
    v.px(25, 5, TAN[0][5]);
    v.px(27, 7, TAN[0][3]);
  }
  ngan(v, 27, GO);
  v.vien(VIEN);
  vung(v, cx, 29, 14, 2.8);
  return v;
}
function tre(m, d) {
  const v = new Tranh(32, 32);
  const T = m === 0 ? TAN[0] : TAN[1];
  const than = [
    [
      [13, 30, 5, 6, 0],
      [18, 30, 27, 7, 0],
      [15, 31, 12, 3, 1],
      [17, 31, 21, 4, 1],
    ],
    [
      [14, 30, 3, 10, 0],
      [16, 30, 17, 3, 0],
      [13, 31, 9, 4, 1],
      [18, 31, 29, 9, 1],
      [17, 31, 23, 5, 1],
    ],
  ][d];
  const la = [];
  than.forEach(([x0, y0, x1, y1, sang], i) => {
    for (let y = y0; y >= y1; y--) {
      const t = (y0 - y) / (y0 - y1);
      const x = x0 + (x1 - x0) * t ** 1.7;
      const dot = (y + i * 2) % 6;
      const b = 2 + sang;
      v.px(x, y, T[dot === 0 ? b + 2 : b + 1]);
      v.px(x + 1, y, T[dot === 1 ? 0 : b - 1]);
      // gai ở đốt
      if (dot === 1 && t > 0.1 && t < 0.75) v.px(x + (i % 2 ? 2 : -1), y - 1, SAY[1][2]);
      if (t > 0.45 && dot === 1) la.push([x, y, x1 > x0 ? 1 : -1, b]);
    }
    la.push([x1, y1, x1 > x0 ? 1 : -1, 2 + sang]);
  });
  v.vien(tron(T[0], VIEN, 0.5), { sang: 0.7 });
  for (const [x, y, h, b] of la)
    for (const [ngang, doc, dai] of [
      [h, 0.45, 6],
      [-h, 0.6, 5],
      [h * 0.4, 1.1, 5],
    ])
      for (let k = 1; k < dai; k++) {
        v.px(x + k * ngang, y + (k * doc * (k + 2)) / 6, T[Math.min(5, b + (k < 3 ? 1 : 0))]);
        if (k > 1 && k < dai - 1) v.px(x + k * ngang, y + (k * doc * (k + 2)) / 6 + 1, T[b - 1]);
      }
  chanCo(v, [8, 21], 31);
  bong(v, 16, 30.4, 10, 1.4);
  return v;
}
/** Bách đầm: gốc loe, rễ gối nhô quanh gốc, tầng lá dẹt có rêu buông. */
function bach(m, d) {
  const v = new Tranh(32, 48);
  const R = m === 0 ? TAN[0] : TAN[1];
  const cx = [16, 15, 17][d];
  v.khoi(
    [
      [cx, 45, 5, cx, 38, 2.6],
      [cx, 38, 2.4, cx + (d - 1), 6, 0.9],
      [cx - 3, 46.4, 1.6, cx - 6, 47, 0.8],
      [cx + 3, 46.4, 1.6, cx + 6, 47, 0.8],
      [cx, 24, 0.8, cx - 8, 21, 0.4],
      [cx, 18, 0.8, cx + 8, 15, 0.4],
    ],
    (x, y, s) => tong(DA, s * 0.92 - (x % 3 === 0 ? 0.14 : 0) + (bam(x, y >> 2, 61) - 0.5) * 0.12),
    { dinh: 0.7, day: 3 },
  );
  for (const [x, h] of [
    [
      [3, 6],
      [27, 8],
      [24, 4],
    ],
    [
      [26, 6],
      [4, 9],
      [7, 4],
    ],
    [
      [5, 7],
      [28, 5],
      [8, 4],
    ],
  ][d])
    for (let y = 47 - h; y < 48; y++) {
      v.px(x, y, DA[y === 47 - h ? 5 : 3]);
      v.px(x + 1, y, DA[1]);
      if (y > 44) v.px(x - 1, y, DA[4]);
    }
  ngan(v, 44);
  v.vien(VIEN);
  const tang = [
    [
      [15, 32, 10, 3],
      [19, 26, 11, 3.6],
      [12, 20, 9.4, 3.6],
      [18, 14, 8.6, 3.6],
      [15, 8, 6.4, 3.4],
      [16, 4.4, 3.4, 3],
    ],
    [
      [18, 31, 9, 3],
      [12, 26, 10, 3.4],
      [18, 19.6, 9.6, 3.8],
      [12, 13, 7.4, 3.4],
      [15, 7, 5.6, 4],
    ],
    [
      [21, 33, 8, 2.8],
      [14, 28, 10.6, 3.4],
      [20, 21.6, 9.6, 3.6],
      [15, 15, 8.4, 3.6],
      [19, 9, 6.6, 3.4],
      [18, 4.6, 3.4, 3],
    ],
  ][d];
  for (const [i, t] of tang.entries()) {
    v.tan([t], R, { hat: 63 + d * 7 + i, la: 2, sangThem: 0.12 - i * 0.03 });
    const [x, y, rx] = t;
    reuBuong(
      v,
      [
        [Math.round(x - rx * 0.6), Math.round(y + 2), 3 + (i % 3)],
        [Math.round(x + rx * 0.7), Math.round(y + 1), 4 + ((i + d) % 3)],
      ],
      R,
    );
  }
  v.vien(tron(R[0], VIEN, 0.5), { sang: 0.5, khuat: 0.75 });
  bong(v, 16, 46.4, 13, 1.6);
  return v;
}
function daHop(m, d) {
  const v = new Tranh(32, 32);
  const H = m === 0 ? TIM : BAC_HA;
  const R = TAN[2];
  v.khoi(
    [
      [
        [15, 30, 2, 17, 20, 1.5],
        [17, 20, 1.2, 8, 11, 0.7],
        [17, 20, 1.2, 24, 10, 0.7],
      ],
      [
        [18, 30, 2, 14, 21, 1.5],
        [14, 21, 1.2, 7, 14, 0.7],
        [14, 21, 1.2, 20, 9, 0.8],
        [17, 16, 0.8, 26, 14, 0.5],
      ],
      [
        [13, 30, 1.8, 11, 17, 1.2],
        [19, 30, 1.8, 22, 16, 1.2],
        [11, 18, 0.8, 15, 9, 0.6],
      ],
    ][d],
    voReu(GO, 71 + d, 14, 40),
    { dinh: 0.4, day: 2 },
  );
  v.vien(VIEN);
  const cum = [
    [
      [7, 12, 5.8, 4.6],
      [25, 12, 5.8, 4.8],
      [16, 8, 7.4, 5.4],
    ],
    [
      [7, 14.6, 5.6, 4.4],
      [25.4, 14, 5.4, 4.4],
      [18, 8.6, 7.6, 5.6],
      [10.4, 8.6, 5, 4],
    ],
    [
      [9, 14, 6.4, 5],
      [23, 13, 6.8, 5.4],
      [15, 7.6, 6.6, 4.8],
    ],
  ][d];
  v.tan(cum, R, { hat: 73 + d * 3, la: 2.2 });
  // búp hoa hình chén hé về đêm: cánh ngoài đậm, lòng sáng
  cum.forEach(([cx, cy, rx, ry], i) => {
    for (let k = 0; k < 4; k++) {
      const x = Math.round(cx + (bam(k, i, 75 + d) - 0.5) * rx * 1.7);
      const y = Math.round(cy + (bam(k, i, 79 + d) - 0.6) * ry * 1.5);
      if (!v.dac(x, y)) continue;
      for (const [a, b, c] of [
        [0, 1, 1],
        [-1, 1, 2],
        [1, 1, 1],
        [-1, 0, 4],
        [0, 0, 5],
        [1, 0, 3],
        [-2, 0, 3],
        [2, 0, 2],
        [-1, -1, 4],
        [1, -1, 3],
      ])
        if (v.s.inside(x + a, y + b)) v.px(x + a, y + b, H[c]);
    }
  });
  v.vien(tron(R[0], VIEN, 0.5), { sang: 0.45, khuat: 0.72 });
  for (const [x, y] of [
    [6, 27],
    [24, 26],
    [27, 29],
    [9, 30],
  ]) {
    if (v.dac(x, y)) continue;
    v.px(x, y, H[4]);
    v.px(x + 1, y, H[2]);
  }
  bong(v, 16, 30.4, 9, 1.4);
  return v;
}
function cayNon(m, d) {
  const v = new Tranh(32, 32);
  const R = m === 0 ? TAN[0] : TAN[2];
  v.khoi(
    [
      [
        [16, 30, 1.7, 14, 18, 1.2],
        [14, 18, 1, 17, 8, 0.6],
        [14, 20, 0.7, 21, 14, 0.4],
      ],
      [
        [14, 30, 1.7, 18, 19, 1.2],
        [18, 19, 1, 21, 9, 0.6],
        [17, 22, 0.7, 10, 15, 0.4],
      ],
      [
        [15, 30, 1.6, 15, 16, 1.1],
        [15, 18, 0.8, 9, 11, 0.5],
        [15, 17, 0.8, 21, 9, 0.5],
      ],
    ][d],
    (x, y, s) => (bam(x, y >> 1, 81 + d) < 0.72 ? tong(REU, s) : tong(GO, s)),
    { dinh: 0.3, day: 1.8 },
  );
  v.vien(VIEN);
  const cum = [
    [
      [21.6, 13, 4, 3],
      [12, 9, 4.8, 3.8],
      [18, 6.4, 4.8, 3.8],
    ],
    [
      [10, 14, 4.2, 3.2],
      [17, 10, 4.6, 3.4],
      [22, 7, 5, 4],
    ],
    [
      [8.6, 10.6, 4.8, 3.6],
      [21.6, 9, 5.2, 4],
      [15, 6, 4.4, 3.4],
    ],
  ][d];
  v.tan(cum, R, { hat: 83 + d, la: 2 });
  reuBuong(
    v,
    cum.flatMap(([x, y, rx, ry], i) => [
      [Math.round(x - rx * 0.4), Math.round(y + ry), 3 + (i % 3)],
    ]),
    REU.concat(REU[4]),
  );
  v.vien(tron(R[0], VIEN, 0.5), { sang: 0.5, khuat: 0.75 });
  chanCo(v, [[9], [18], [8, 19]][d], 31);
  bong(v, 15, 30.4, 8, 1.4);
  return v;
}
function mocMaTroi(m, d) {
  const v = new Tranh(32, 48);
  const R = m === 0 ? TAN[1] : TAN[0];
  v.khoi(
    [
      [
        [16, 46, 3, 20, 37, 2.3],
        [20, 37, 2.2, 13, 27, 1.7],
        [13, 27, 1.5, 18, 16, 1],
        [14, 28, 1, 5, 19, 0.6],
        [18, 17, 0.9, 27, 12, 0.5],
        [18, 34, 0.9, 27, 27, 0.5],
        [13, 46.6, 1.2, 7, 47, 0.6],
        [19, 46.6, 1.2, 25, 47, 0.6],
      ],
      [
        [16, 46, 3, 12, 38, 2.3],
        [12, 38, 2.2, 19, 28, 1.7],
        [19, 28, 1.5, 13, 14, 1],
        [18, 29, 1, 27, 20, 0.6],
        [14, 18, 0.9, 5, 14, 0.5],
        [14, 34, 0.9, 5, 29, 0.5],
        [19, 46.6, 1.2, 26, 47, 0.6],
      ],
    ][d],
    vo(DA.slice(0, 4), 91 + d),
    { dinh: 0.5, day: 2.6 },
  );
  v.vien(VIEN);
  const cum = [
    [
      [5.6, 17, 5, 4],
      [26, 25, 4.6, 3],
      [25.6, 11, 5.8, 4.6],
      [15, 10, 7.4, 5.4],
      [20, 17, 4.6, 3],
    ],
    [
      [6, 27, 4.6, 3],
      [26, 18, 5.4, 4.4],
      [6.6, 12.4, 5.8, 4.4],
      [16, 9, 7.6, 5.6],
    ],
  ][d];
  v.tan(cum, R, { hat: 93 + d * 3, la: 2.2 });
  reuBuong(
    v,
    cum.map(([x, y, , ry], i) => [Math.round(x) + 1, Math.round(y + ry - 1), 5 + (i % 3)]),
    R,
  );
  v.vien(tron(R[0], VIEN, 0.5), { sang: 0.5, khuat: 0.75 });
  // ma trơi: đậu trên cành và lơ lửng cạnh thân
  for (const [x, y, t] of [
    [
      [6, 15, 2],
      [14, 8, 2],
      [25, 10, 2],
      [20, 15, 1],
      [27, 25, 1],
      [6, 33, 2],
      [26, 37, 1],
    ],
    [
      [7, 11, 2],
      [17, 7, 2],
      [26, 17, 2],
      [12, 13, 1],
      [6, 26, 1],
      [26, 33, 2],
      [5, 39, 1],
    ],
  ][d])
    maTroi(v, x, y, t);
  bong(v, 16, 46.4, 11, 1.6);
  return v;
}

// ------------------------------------------------------------------ THẢM (16 x 16)
const o16 = () => new Tranh(16, 16);
const CO = [TAN[0].slice(1), TAN[2].slice(1), TAN[1].slice(1)];
/** Cói: lá thẳng đứng nhọn, vài ngọn gãy gập, chân tụ một điểm. */
function coi(m, d) {
  const v = o16();
  kho(
    v,
    [
      [
        [7, 15, 5, 4, -0.6, 1],
        [8, 15, 9, 2, 0.4, 2],
        [8, 15, 13, 6, 1, 1],
        [6, 15, 2, 8, -0.8, 2],
        [7, 15, 7, 7, 0, 3],
        [9, 15, 12, 10, 0.6, 3],
      ],
      [
        [4, 13, 2, 5, -0.4, 2],
        [5, 13, 6, 2, 0.4, 1],
        [5, 13, 9, 6, 0.8, 3],
        [11, 15, 10, 8, -0.4, 2],
        [12, 15, 15, 9, 0.6, 1],
      ],
      [
        [11, 14, 12, 3, 0.4, 2],
        [10, 14, 7, 5, -0.8, 1],
        [11, 14, 15, 8, 0.6, 3],
        [4, 15, 2, 10, -0.4, 2],
        [5, 15, 6, 9, 0.2, 3],
      ],
    ][d],
    CO[m],
  );
  const [x, y] = [
    [13, 6],
    [9, 6],
    [7, 5],
  ][d];
  v.px(x + 1, y + 1, CO[m][2]);
  v.px(x + 1, y + 2, CO[m][1]);
  return v;
}
/** Bạc hà dại: cành đứng, hoa xếp vòng quanh thân thành tầng. */
function bacHa(m, d) {
  const v = o16();
  const H = m === 0 ? BAC_HA : TIM;
  for (const [x, y0, y1] of [
    [
      [4, 15, 6],
      [9, 14, 2],
      [13, 15, 8],
    ],
    [
      [6, 15, 3],
      [12, 13, 5],
    ],
    [
      [3, 13, 4],
      [8, 15, 7],
      [13, 14, 3],
    ],
  ][d]) {
    for (let y = y0; y > y1; y--) v.px(x, y, REU[1]);
    v.px(x - 1, y0 - 1, REU[2]);
    v.px(x + 1, y0 - 2, REU[3]);
    v.px(x + 2, y0 - 3, REU[2]);
    v.px(x - 2, y0 - 2, REU[3]);
    v.px(x, y1 - 1, H[4]);
    for (let y = y1, t = 0; y < y0 - 3; y += 3, t++) {
      v.px(x - 1, y, H[4]);
      v.px(x, y, H[5]);
      v.px(x + 1, y, H[3]);
      if (t) {
        v.px(x - 2, y, H[3]);
        v.px(x + 2, y, H[2]);
      }
      v.px(x - 1, y + 1, H[2]);
      v.px(x + 1, y + 1, H[1]);
    }
  }
  return v;
}
function sen(m, d) {
  const v = o16();
  const H = m === 0 ? TIM : BAC_HA;
  const L = TAN[0];
  // ô "ven nước" là ô BỜ: vẽ kèm vũng nước nông để sen không nằm trên đất khô
  vung(v, 8, 10, 7.8, 5.8);
  for (const [cx, cy, rx, ry] of d === 0
    ? [
        [11.4, 7, 3.4, 2],
        [4.6, 11, 4.4, 2.8],
        [12, 13, 3.4, 2],
      ]
    : [
        [3.6, 8, 3.2, 2],
        [10.6, 11.6, 5, 3],
        [3.4, 13.4, 2.6, 1.6],
      ])
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++)
      for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
        const a = (x + 0.5 - cx) / rx;
        const b = (y + 0.5 - cy) / ry;
        if (a * a + b * b > 1 || (a > 0.3 && Math.abs(b) < 0.2)) continue;
        v.px(x, y, L[b < -0.5 ? 4 : Math.abs(a + b) < 0.16 ? 4 : b > 0.6 ? 1 : a > 0.3 ? 2 : 3]);
      }
  const [x, y] = d === 0 ? [7, 5] : [9, 6];
  for (let k = 1; k < 5; k++) v.px(x, y + k, L[2]);
  for (const [a, b, c] of [
    [-3, -1, 3],
    [3, -1, 2],
    [-2, 0, 3],
    [2, 0, 1],
    [-2, -2, 4],
    [2, -2, 3],
    [-1, -3, 4],
    [1, -3, 3],
    [0, -4, 4],
    [-1, -2, 5],
    [0, -3, 5],
    [0, -2, 4],
    [1, -2, 4],
    [-1, -1, 4],
    [0, -1, 5],
    [1, -1, 3],
    [-1, 0, 2],
    [0, 0, 3],
    [1, 0, 1],
  ])
    v.px(x + a, y + b, H[c]);
  return v;
}
function nam(m, d) {
  const v = o16();
  const M = m === 0 ? [MA[0], 0xa8b848, MA[2]] : [TAN[1][0], TAN[1][2], TAN[1][4]];
  for (const [cx, cy, r, h] of d === 0
    ? [
        [5.5, 5.4, 3.4, 9],
        [11.6, 8, 3, 7],
        [8, 11.4, 2.2, 4],
      ]
    : [
        [10.5, 5, 3.6, 10],
        [4.4, 8.6, 2.8, 6],
        [13.4, 11.4, 1.8, 4],
        [7, 12.4, 1.8, 3],
      ]) {
    for (let y = Math.floor(cy); y < cy + h && y < 16; y++) {
      v.px(cx - 1, y, SAY[1][2]);
      v.px(cx, y, SAY[1][1]);
    }
    // mũ nhọn như nón, mép rủ
    for (let y = Math.floor(cy - r); y <= cy + 1; y++) {
      const t = (y - cy + r) / (r + 1);
      const w = 0.6 + (r + 0.4) * Math.sqrt(Math.max(0, t));
      for (let x = Math.floor(cx - w); x <= cx + w - 0.5; x++) {
        const a = (x + 0.5 - cx) / w;
        v.px(x, y, M[a > 0.35 || t > 0.9 ? 0 : a > -0.45 ? 1 : 2]);
      }
    }
    v.px(cx - 1, cy - r + 2, MA[3]);
  }
  v.vien(VIEN, { sang: 0.65, khuat: 0.8 });
  return v;
}
function say(m, d) {
  const v = o16();
  const D = [
    [
      [5, 15, 3, 2],
      [7, 15, 8, 0],
      [9, 15, 13, 3],
    ],
    [
      [4, 15, 5, 1],
      [8, 15, 11, 2],
      [11, 15, 14, 6],
      [3, 15, 1, 6],
    ],
  ][d];
  kho(
    v,
    [
      ...D.map(([a, b, x, y]) => [a, b, x, y, 0, 1]),
      [6, 15, 1, 9, -0.8, 2],
      [8, 15, 14, 10, 1, 3],
      [7, 15, 5, 7, -0.4, 3],
    ],
    CO[1],
  );
  // bông sậy: chùy dài thuôn hai đầu
  for (const [, , x, y] of D)
    for (let k = 0; k < 6; k++) {
      v.px(x, y + k, SAY[m][k < 2 ? 2 : 1]);
      if (k > 0 && k < 5) v.px(x + 1, y + k, SAY[m][k < 3 ? 1 : 0]);
      if (k > 1 && k < 4) v.px(x - 1, y + k, SAY[m][2]);
    }
  return v;
}
function bui(m, d) {
  const v = o16();
  const R = m === 0 ? TAN[2] : TAN[0];
  v.tan(
    [
      [
        [5, 10.6, 4.4, 4],
        [11.4, 10.4, 4.2, 4],
        [8.4, 7.4, 4.6, 3.8],
      ],
      [
        [10, 11, 5.4, 3.8],
        [5, 8.4, 4.2, 3.6],
      ],
      [
        [4.4, 11.4, 3.8, 3.2],
        [10.6, 9, 4.8, 4.6],
      ],
    ][d],
    R,
    { hat: 101 + d, la: 2 },
  );
  v.vien(tron(R[0], VIEN, 0.6), { sang: 0.55, khuat: 0.8 });
  // lá lau nhọn vượt khỏi bụi
  kho(
    v,
    [
      [
        [7, 9, 4, 1, -0.6, 3],
        [9, 9, 13, 2, 0.6, 3],
      ],
      [
        [9, 10, 11, 2, 0.4, 3],
        [5, 9, 2, 3, -0.4, 3],
      ],
      [
        [10, 8, 9, 1, -0.4, 3],
        [12, 9, 15, 3, 0.4, 3],
      ],
    ][d],
    R.slice(1),
  );
  return v;
}
function reuDa(m, d) {
  const v = o16();
  const R = m === 0 ? REU : TAN[1].slice(1);
  const C = [
    [
      [6.6, 9, 6, 3.6],
      [12.4, 5, 2.8, 2],
      [12, 12.6, 3, 2],
    ],
    [
      [9.4, 6, 5.6, 3],
      [4, 11.6, 3.4, 2.6],
      [11.6, 12.4, 3.4, 2],
    ],
  ][d];
  for (let y = 0; y < 16; y++)
    for (let x = 0; x < 16; x++)
      for (const [cx, cy, rx, ry] of C) {
        const q =
          ((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2 + (bam(x, y, 111) - 0.5) * 0.5;
        if (q < 1) v.px(x, y, tong(R, 0.74 - q * 0.52 - (y - cy) * 0.08 + bam(x, y, 113) * 0.2));
      }
  // bào tử đứng như lông nhung
  for (const [x, y] of d === 0
    ? [
        [4, 6],
        [8, 5],
        [12, 3],
      ]
    : [
        [7, 3],
        [11, 3],
        [3, 9],
      ]) {
    v.px(x, y, R[4]);
    v.px(x, y + 1, R[1]);
  }
  return v;
}
/** Dương xỉ đầm: tàu lá to uốn vòm, đầu non cuộn ốc. */
function duongXi(m, d) {
  const v = o16();
  const R = m === 0 ? BAC_HA.slice(0, 5) : TAN[2].slice(1);
  const x0 = d === 0 ? 8 : 6;
  for (const [x1, y1, u] of d === 0
    ? [
        [1, 9, 1.8],
        [15, 8, 1.8],
        [4, 3, 0.8],
        [11, 2, 0.6],
      ]
    : [
        [15, 11, 2],
        [1, 5, 0.8],
        [13, 4, 1.4],
        [7, 2, 0.2],
      ])
    for (let i = 0; i <= 14; i++) {
      const t = i / 14;
      const x = x0 + (x1 - x0) * t;
      const y = 15 + (y1 - 15) * t - u * 4 * t * (1 - t);
      const l = Math.round(Math.min(3, (1 - t) * 4.4) * Math.min(1, t * 5));
      if (i % 2 === 0)
        for (let k = 1; k <= l; k++) {
          v.px(x - k, y - k * 0.4 + 1, R[2]);
          v.px(x + k, y + k * 0.4, R[1]);
        }
      v.px(x, y, R[t > 0.7 ? 4 : 3]);
    }
  const [cx, cy] = d === 0 ? [13, 12] : [3, 11];
  for (const [a, b, c] of [
    [0, 3, 1],
    [0, 2, 2],
    [0, 1, 3],
    [0, 0, 4],
    [1, -1, 4],
    [2, 0, 3],
    [1, 1, 2],
  ])
    v.px(cx + a, cy + b, R[c]);
  return v;
}
function thaoDuoc(m, d) {
  const v = o16();
  const S = m === 0 ? [BAC_HA[2], BAC_HA[4]] : [NUOC[2], 0xc8ecf4];
  const D = [
    [
      [7, 15, 3, 6, -0.8, 1],
      [8, 15, 9, 3, 0.2, 2],
      [8, 15, 14, 8, 1, 1],
      [7, 15, 1, 11, -0.8, 2],
    ],
    [
      [6, 14, 5, 3, -0.4, 2],
      [7, 14, 12, 5, 0.8, 1],
      [6, 14, 1, 8, -0.8, 1],
      [8, 14, 14, 11, 0.6, 2],
    ],
  ][d];
  kho(v, D, m === 0 ? TAN[2].slice(1) : TAN[0].slice(1));
  for (const [, , x, y] of D)
    for (const [a, b, c] of [
      [-1, 0, S[1]],
      [1, 0, S[1]],
      [0, -1, S[1]],
      [0, 1, S[0]],
      [0, 0, 0xffffff],
    ])
      v.px(x + a, y + b, c);
  return v;
}
/** Bèo tấm: vũng nông phủ đốm lá tròn li ti chen nhau. */
function beo(m, d) {
  const v = o16();
  const R = m === 0 ? REU : TAN[1].slice(1);
  // nước chỉ loáng thoáng dưới bèo: hai vệt dẹt lệch nhau, không thành hình tròn
  vung(v, d ? 5.4 : 10, 6.4, 5, 2.4);
  vung(v, d ? 9.6 : 6, 11, 6, 3);
  for (let i = 0; i < 44; i++) {
    const x = Math.floor(bam(i, d, 121) * 15);
    const y = 3 + Math.floor(bam(i, d, 123) * 12);
    const gan = v.dac(x, y) || v.dac(x + 1, y + 1);
    if (!gan && bam(i, d, 125) < 0.8) continue;
    v.px(x, y, R[4]);
    v.px(x + 1, y, R[3]);
    v.px(x, y + 1, R[2]);
    v.px(x + 1, y + 1, R[1]);
  }
  return v;
}
/** Đồ triều bỏ lại trên cát: vỏ sò quạt, ốc xoắn, sao biển, rong dạt. Nhỏ và dẹt, không che chân người. */
function trieuBo(_m, d) {
  const v = o16();
  const ve = (x0, y0, hang, bang) =>
    hang.forEach((h, j) =>
      [...h].forEach((c, i) => {
        if (c !== ".") v.px(x0 + i, y0 + j, bang[Number(c)]);
      }),
    );
  const SO = [0x6a5448, 0xb08c78, 0xdcc0a4, 0xf6e8d0];
  const SAO = [0x6e3a2c, 0xb4603c, 0xdc8c54, 0xf4c088];
  const RONG = [REU[0], REU[1], REU[2], REU[3]];
  const so = [".0330.", "032230", "031320", ".0120.", "..00.."];
  const oc = ["..00...", ".0330..", "0323100", "0212310", ".000000"];
  const sao = ["...0...", "..030..", "0032100", "0322210", ".03210.", "022010.", "00..00."];
  // sao biển thứ hai: lộn ngược, tím nhạt của vùng; đừng đặt cạnh rong xanh kẻo trông như bông hoa
  const saoTim = ["00..00.", "022030.", ".03220.", "0322210", "0021100", "..010..", "...0..."];
  const soi = [".00.", "0320", "0110", ".00."];
  // rong dạt: dải cong mảnh, mép so le
  const rong = (x0, y0, n, cong) => {
    for (let i = 0; i < n; i++) {
      const y = y0 + Math.round(Math.sin(i * cong) * 1.6);
      v.px(x0 + i, y, RONG[i % 3 === 0 ? 3 : 2]);
      v.px(x0 + i, y + 1, RONG[i % 2]);
      if (i % 3 === 1) v.px(x0 + i, y - 1, RONG[1]);
    }
  };
  if (d === 0) {
    ve(3, 2, so, SO);
    rong(1, 10, 13, 0.6);
  } else if (d === 1) {
    ve(3, 6, saoTim, [TIM[0], TIM[1], TIM[2], TIM[3]]);
    ve(11, 4, soi, SO);
  } else if (d === 2) {
    ve(5, 5, sao, SAO);
  } else {
    ve(6, 7, oc, SO);
    rong(1, 5, 7, 0.9);
  }
  return v;
}
/** Sáu khóm cỏ cao (ô có luật chơi riêng): cói cao gần kín ô, vài khóm có đuôi mèo. */
function coCao(d) {
  const v = o16();
  const R = CO[d % 3];
  const n = 15;
  for (let i = 0; i < n; i++) {
    const x = 1 + ((i * 7) % n) * 0.96;
    const h = 8 + bam(i, d, 131) * 6;
    const g = 15 - ((x - 8) / 7) ** 2 * 2;
    kho(v, [[x, g, x + (bam(i, d, 133) - 0.5) * 5, g - h, 0, 1 + (i % 3)]], R);
  }
  if (d % 2)
    for (const [x, y] of [
      [
        [5, 1],
        [11, 3],
      ],
      [[8, 0]],
      [
        [4, 3],
        [12, 1],
      ],
    ][d >> 1]) {
      for (let k = 0; k < 5; k++) {
        v.px(x, y + k, SAY[0][k ? 1 : 2]);
        v.px(x + 1, y + k, SAY[0][0]);
      }
    }
  return v;
}

// Bãi cói trống: bốn loài dùng chung ở `bai-hoa.mjs`, gộp thành hai loại (trần 28 loại ở bậc Vừa), màu bạc hà và tím của vùng.
const LA_BAI = [REU[0], REU[1], REU[3]];
const BAI_CUC = [
  [BAC_HA[2], BAC_HA[4], 0xffffff, VANG[0]],
  [TIM[2], TIM[3], TIM[4], VANG[1]],
];
const BAI_CHUONG = [
  [TIM[0], TIM[1], TIM[2], TIM[4]],
  [BAC_HA[0], BAC_HA[1], BAC_HA[2], BAC_HA[4]],
];
const BAI_LI_TI = [
  [BAC_HA[3], 0xffffff],
  [MA[1], MA[2]],
];

// ------------------------------------------------------------------ ĐÁ + CẢNH
/** Tảng đá đầm: mặt trên rêu, chân có ngấn nước. */
const da = (v, cx, cy, rx, ry, hat, them = {}) => {
  khoiDa(v, { cx, cy, rx, ry, hat, R: DA, RR: REU_DA, n: 9, ...them });
  v.vien(VIEN, { sang: 0.72, khuat: 0.9 });
};
/** Chép tranh con lên tranh lớn: mỗi tảng viền riêng nên không lấp khe của nhau. */
function chep(v, t) {
  for (let y = 0; y < t.h; y++)
    for (let x = 0; x < t.w; x++) if (t.dac(x, y)) v.px(x, y, t.mau(x, y));
}
const rieng = (v, ...a) => {
  const t = new Tranh(v.w, v.h);
  da(t, ...a);
  chep(v, t);
};
function daReu(_m, d) {
  const v = o16();
  const reu = { reu: 0.72 };
  if (d === 0) rieng(v, 8, 9, 7.6, 6.2, 3, reu);
  else if (d === 1) {
    rieng(v, 5.4, 8, 5.2, 5.6, 5, reu);
    rieng(v, 11.6, 11, 4.2, 4, 7, reu);
  } else if (d === 2) {
    rieng(v, 10, 7.6, 5.8, 5.8, 9, reu);
    rieng(v, 4.4, 12, 3.8, 3.2, 11, { reu: 0.5 });
  } else rieng(v, 8, 8.6, 7.4, 7, 13, reu);
  ngan(v, 13);
  chanCo(v, [[12], [0], [12], [0, 12]][d], 15);
  return v;
}
/** Đá nhớt: khối tròn đen lục, vệt nước loang dài và bèo dính chân. */
function daNhot(_m, d) {
  const v = o16();
  for (const [x, y, rx, ry, h] of [
    [[8, 9.4, 7.4, 5.4, 1]],
    [
      [10.4, 6.6, 5, 4.2, 2],
      [5.6, 11.4, 5, 3.6, 5],
    ],
    [
      [5.4, 7, 4.8, 4.8, 3],
      [11.6, 11.4, 4, 3.4, 7],
    ],
    [[8, 8.4, 6.6, 6.6, 8]],
  ][d]) {
    const t = o16();
    t.khoi(
      [[x - rx + ry, y, ry * 0.94, x + rx - ry, y, ry * 0.94]],
      (a, b, s) => {
        const loang = bam(a, h, 141) > 0.72 && b > y - ry * 0.4;
        return tong(DA, Math.min(0.62, s * 0.68) + (loang ? 0.17 : 0));
      },
      { dinh: 1, day: Math.max(2.4, ry * 0.8) },
    );
    // ánh ướt trên đỉnh
    for (let k = 0; k < 4; k++) t.px(x - rx * 0.4 + k, y - ry * 0.56, NUOC[2]);
    t.px(x - rx * 0.4 + 1, y - ry * 0.56 - 1, DA[5]);
    t.vien(VIEN, { sang: 0.75, khuat: 0.9 });
    chep(v, t);
  }
  for (const x of [
    [2, 5, 11],
    [3, 8],
    [9, 13],
    [4, 10],
  ][d]) {
    v.px(x, 14, REU[3]);
    v.px(x + 1, 14, REU[2]);
    v.px(x + 1, 13, REU[4]);
  }
  return v;
}
function daSoi(_m, d) {
  const v = o16();
  [
    [
      [4, 4.4, 3, 2.8],
      [11, 4.6, 3.8, 3.2],
      [7, 9.4, 4, 3.2],
      [13, 10.6, 2.6, 2.6],
      [3, 13, 2.6, 2.2],
      [10, 13.6, 3, 2],
    ],
    [
      [8, 4, 4, 3],
      [2.8, 8, 2.6, 2.8],
      [12.4, 8.6, 3.2, 3],
      [7, 11.4, 4, 3.4],
      [13, 13.6, 2.4, 2],
    ],
    [
      [12, 4.2, 3.2, 2.8],
      [5, 6, 4, 3.6],
      [11, 10, 4, 3.4],
      [4, 12.4, 3.4, 2.8],
    ],
    [
      [4, 4.6, 3.2, 3],
      [10.6, 6, 4.4, 3.8],
      [4, 11, 3.6, 3.4],
      [11.4, 13, 3.6, 2.4],
    ],
  ][d].forEach(([x, y, a, b], i) =>
    rieng(v, x, y, a - 0.4, b - 0.4, 21 + d * 7 + i, {
      n: 8,
      vat: 0.3,
      reu: i % 3 === 1 ? 0.6 : 0,
    }),
  );
  return v;
}
function daLon(_m, d) {
  const v = new Tranh(32, 32);
  const D = [
    [
      [20, 13, 11, 12, 41],
      [10, 21, 9.6, 9.4, 43],
      [26, 25.6, 5.6, 5, 45],
    ],
    [
      [11, 13, 10.4, 12, 51],
      [22.6, 19, 9, 10.6, 53],
      [7, 26, 6, 4.8, 55],
    ],
    [
      [16, 12, 14.4, 11, 61],
      [15.6, 22.6, 15, 8.6, 63],
    ],
  ][d];
  for (const [x, y, a, b, h] of D) rieng(v, x, y, a, b, h, { reu: 0.6 });
  // rêu rủ theo khe giữa hai tảng
  reuBuong(
    v,
    [
      [
        [17, 15, 6],
        [24, 18, 5],
      ],
      [
        [16, 14, 7],
        [21, 15, 5],
      ],
      [
        [8, 18, 6],
        [22, 17, 7],
      ],
    ][d],
    REU.concat(REU[4]),
  );
  ngan(v, 24);
  for (let x = 1; x < 31; x++)
    if (v.dac(x, 24) && bam(x, d, 65) > 0.55 && v.mau(x, 24) !== VIEN) v.px(x, 24, NUOC[2]);
  chanCo(
    v,
    [
      [0, 17, 28],
      [1, 27],
      [0, 14, 28],
    ][d],
    31,
  );
  return v;
}
function daDai(_m, d) {
  const v = new Tranh(32, 16);
  for (const [x, y, a, b, h, r] of [
    [
      [22, 7.8, 9.2, 7, 71, 0.6],
      [8.4, 9.4, 8, 6, 73, 0.75],
    ],
    [
      [7, 8, 6.6, 6.6, 75, 0.6],
      [16.4, 10.4, 6, 4.8, 77, 0.3],
      [25.4, 8.6, 6.2, 6.4, 79, 0.75],
    ],
    [
      [15, 7.6, 11.6, 7, 81, 0.7],
      [27, 11, 4.6, 4.2, 83, 0.5],
      [4.4, 11.6, 4, 3.6, 85, 0.3],
    ],
  ][d])
    rieng(v, x, y, a, b, h, { reu: r });
  ngan(v, 13);
  chanCo(
    v,
    [
      [0, 14, 28],
      [11, 20],
      [8, 22],
    ][d],
    15,
  );
  return v;
}
function daDung(_m, d) {
  const v = new Tranh(16, 32);
  if (d === 0) {
    rieng(v, 8, 14.6, 6.4, 14, 91, { reu: 0.5 });
    rieng(v, 3.8, 27.4, 3.6, 3.8, 93, { reu: 0.6 });
  } else {
    rieng(v, 6.4, 11, 5.4, 10.4, 97, { reu: 0.6 });
    rieng(v, 9.6, 20.6, 5.8, 10.4, 99, { reu: 0.5 });
  }
  reuBuong(v, d ? [[8, 13, 7]] : [[6, 6, 8]], REU.concat(REU[4]));
  ngan(v, 27);
  chanCo(v, d ? [0, 12] : [12], 31);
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
/** Rêu đọng trên cạnh ngang. */
function reuMep(v, x0, x1, y, hat) {
  for (let x = x0; x <= x1; x++) {
    const n = Math.floor(bam(x, y, hat) * 3);
    for (let k = 0; k <= n; k++) if (v.dac(x, y + k)) v.px(x, y + k, REU[k === 0 ? 4 : 3 - k]);
  }
}
/** Bến gỗ: sàn ván mục, cọc buộc dây, mũi thuyền nan ghé bên. */
function ben() {
  const v = new Tranh(32, 16);
  // mũi thuyền ở bên phải
  for (let y = 5; y < 14; y++)
    for (let x = 17; x < 32; x++) {
      const t = (x - 17) / 15;
      const tren = 6 - t * t * 4;
      const duoi = 13 - t ** 3 * 9;
      if (y < tren || y > duoi) continue;
      v.px(
        x,
        y,
        y < tren + 1 ? GO[4] : y < tren + 4 && t < 0.72 ? GO[0] : y > duoi - 1 ? GO[1] : GO[2],
      );
    }
  v.vien(VIEN);
  for (const x of [2, 9, 16]) for (let y = 11; y < 16; y++) v.px(x, y, GO[y > 13 ? 0 : 1]);
  for (let x = 0; x < 19; x++)
    for (let y = 5; y < 12; y++) {
      if (x === 18 && y % 2) continue;
      const van = x % 4;
      v.px(
        x,
        y,
        y === 11
          ? GO[0]
          : van === 3
            ? GO[1]
            : bam(x >> 2, y >> 1, 151) < 0.2
              ? REU[2]
              : GO[van === 0 ? 4 : bam(x >> 2, 1, 153) < 0.5 ? 3 : 2],
      );
    }
  for (let y = 1; y < 12; y++) {
    v.px(14, y, GO[y === 1 ? 4 : 3]);
    v.px(15, y, GO[1]);
  }
  for (const y of [4, 5]) {
    v.px(13, y, SAY[0][2]);
    v.px(14, y, SAY[0][1]);
    v.px(15, y, SAY[0][2]);
  }
  v.net(
    [
      [16, 5],
      [20, 8],
      [25, 6],
    ],
    SAY[0][2],
  );
  v.vien(VIEN, { sang: 0.7 });
  vung(v, 16, 13.4, 15.6, 2.6);
  return v;
}
function coc(_m, d) {
  const v = new Tranh(16, 32);
  for (const [x, y0, n] of d === 0
    ? [
        [2, 13, 0],
        [7, 6, 1],
        [12, 10, 0],
      ]
    : [
        [3, 7, 1],
        [8, 15, 0],
        [12, 4, 0],
      ])
    for (let y = y0; y < 30; y++) {
      const k = n && y > 18 ? 1 : 0;
      for (let j = 0; j < 3; j++) {
        if (y < y0 + (j === 1 ? 0 : j + 1)) continue;
        const reu = bam(x + j, y >> 1, 161) < 0.34;
        v.px(x + j + k, y, reu ? REU[3 - j] : GO[y === y0 + j ? 4 : 3 - j]);
      }
    }
  // xà ngang còn sót, gãy một đầu
  v.net(
    d === 0
      ? [
          [1, 17],
          [14, 14],
        ]
      : [
          [3, 12],
          [15, 16],
        ],
    GO[4],
  );
  v.net(
    d === 0
      ? [
          [1, 18],
          [14, 15],
        ]
      : [
          [3, 13],
          [15, 17],
        ],
    GO[1],
  );
  ngan(v, 26, GO);
  v.vien(VIEN);
  vung(v, 8, 29, 7.8, 2.6);
  return v;
}
function den(_m, d) {
  const v = new Tranh(16, 32);
  for (let y = 3; y < 31; y++) {
    v.px(4, y, GO[y < 5 ? 4 : 3]);
    v.px(5, y, GO[1]);
    if (y > 27) v.px(3, y, GO[2]);
  }
  for (let x = 3; x < 13; x++) {
    v.px(x, 5, GO[4]);
    v.px(x, 6, GO[1]);
  }
  v.px(6, 8, GO[2]);
  v.px(7, 7, GO[2]);
  v.px(11, 7, SAY[0][2]);
  // đèn lồng giấy: bầu, nan ngang, tua
  const y0 = d ? 9 : 8;
  for (let y = 0; y < 9; y++) {
    const w = [2, 3, 4, 4, 4, 4, 4, 3, 2][y];
    for (let x = -w; x <= w - 1; x++) {
      const s = x < -w + 1 || x > w - 2 ? 0 : Math.abs(x + 0.5) < 1.6 && y > 1 && y < 7 ? 2 : 1;
      v.px(11 + x, y0 + y, y === 0 || y === 8 ? GO[1] : [MA[1], VANG[1], VANG[2]][s]);
    }
  }
  for (const y of [3, 5]) v.px(8, y0 + y, MA[0]);
  v.px(11, y0 + 9, MA[2]);
  v.px(11, y0 + 10, MA[1]);
  if (d)
    for (const y of [20, 21, 23])
      for (let x = 3; x < 7; x++) v.px(x, y, SAY[0][(x + y) % 2 ? 2 : 1]);
  ngan(v, 28, GO);
  v.vien(VIEN);
  chanCo(v, [0, 7], 31);
  return v;
}
function cotTrieu() {
  const v = new Tranh(16, 32);
  hop(v, 3, 27, 12, 30, DA, 171);
  hop(v, 5, 4, 10, 27, DA.slice(1), 173);
  for (let x = 6; x < 10; x++) v.px(x, 3, DA[5]);
  // vạch triều đều nhau, vạch dài mỗi ba vạch
  for (let y = 7, i = 0; y < 26; y += 2, i++)
    for (let x = 6; x < (i % 3 === 0 ? 10 : 8); x++) v.px(x, y, DA[0]);
  for (let x = 4; x < 12; x++) {
    v.px(x, 19, x % 2 ? SAY[0][2] : SAY[0][1]); // dây cói buộc mức triều
  }
  v.px(11, 20, SAY[0][1]);
  v.px(11, 21, SAY[0][2]);
  // từ mức dây trở xuống rêu bám
  for (let y = 20; y < 30; y++)
    for (let x = 3; x < 13; x++)
      if (v.dac(x, y) && bam(x, y, 175) < (y - 17) * 0.055) v.px(x, y, REU[3 - ((x + y) % 3)]);
  ngan(v, 28);
  v.vien(VIEN);
  chanCo(v, [0, 11], 31);
  return v;
}
/** Tượng Xà Nương: dáng người áo dài, rắn quấn từ hông lên vai, đĩa quả trước bệ. */
function tuong() {
  const v = new Tranh(16, 32);
  hop(v, 2, 26, 13, 30, DA, 181);
  for (let y = 11; y < 26; y++) {
    const w = y < 14 ? 3 : y < 18 ? 2.4 : 2.4 + (y - 18) * 0.28;
    for (let x = Math.ceil(8 - w); x < 8 + w; x++)
      v.px(
        x,
        y,
        tong(DA.slice(1), 0.72 - ((x + 0.5 - 8) / w) * 0.36 - (x % 2 && y > 18 ? 0.14 : 0)),
      );
  }
  for (let y = 5; y < 11; y++)
    for (let x = 6; x < 10; x++) v.px(x, y, DA[x === 6 ? 5 : x === 9 ? 2 : y < 7 ? 3 : 4]);
  for (let x = 6; x < 10; x++) v.px(x, 4, DA[3]);
  v.px(7, 3, DA[4]);
  v.px(8, 3, DA[2]);
  v.px(7, 8, DA[1]);
  v.px(9, 8, DA[1]);
  v.vien(VIEN);
  // rắn: khoanh so le quanh áo, đầu ngóc trên vai
  for (const [y, x0, x1] of [
    [23, 5, 11],
    [19, 5, 10],
    [15, 5, 11],
  ])
    for (let x = x0; x <= x1; x++) {
      const yy = y - Math.round((x - x0) * 0.4);
      v.px(x, yy, REU[4]);
      v.px(x, yy + 1, REU[1]);
    }
  for (const [x, y, c] of [
    [12, 12, REU[3]],
    [12, 11, REU[3]],
    [12, 10, REU[4]],
    [12, 9, REU[4]],
    [13, 9, REU[3]],
    [11, 9, REU[4]],
    [11, 8, REU[4]],
    [12, 8, MA[3]],
    [13, 11, REU[1]],
  ])
    v.px(x, y, c);
  for (let x = 5; x < 11; x++) v.px(x, 28, SAY[1][2]);
  for (const [x, c] of [
    [6, TIM[1]],
    [7, VANG[0]],
    [8, TIM[2]],
    [9, VANG[0]],
  ])
    v.px(x, 27, c);
  v.vien(VIEN);
  reuMep(v, 2, 4, 26, 183);
  chanCo(v, [0, 12], 31);
  return v;
}
function cong() {
  const v = new Tranh(32, 32);
  for (const x of [3, 23]) {
    hop(v, x - 2, 27, x + 7, 30, DA, 191 + x);
    hop(v, x, 9, x + 5, 27, DA.slice(1), 193 + x);
    for (const y of [15, 21]) for (let k = 0; k < 6; k++) v.px(x + k, y, DA[1]);
  }
  hop(v, 0, 4, 31, 9, DA.slice(1), 197);
  for (const [x, y] of [
    [0, 4],
    [31, 4],
    [0, 9],
    [31, 9],
  ])
    v.s.set(x, y, 0, 0);
  // dây cói vắt ngang, thắt nút giữa
  for (let x = 7; x < 25; x++) {
    const y = 11 + Math.round(Math.sin(((x - 7) / 17) * Math.PI) * 3);
    v.px(x, y, SAY[0][x % 2 ? 2 : 1]);
    v.px(x, y + 1, SAY[0][0]);
  }
  for (const x of [11, 16, 20])
    for (let k = 0; k < 4; k++) v.px(x, 14 + k + (x === 16 ? 1 : 0), SAY[0][k === 3 ? 2 : 1]);
  reuMep(v, 1, 30, 4, 199);
  reuBuong(
    v,
    [
      [2, 9, 7],
      [8, 10, 4],
      [28, 9, 6],
    ],
    REU.concat(REU[4]),
  );
  for (let y = 22; y < 31; y++)
    for (let x = 0; x < 32; x++)
      if (v.dac(x, y) && bam(x, y >> 1, 201) < (y - 20) * 0.04) v.px(x, y, REU[2 + ((x + y) % 2)]);
  ngan(v, 29);
  v.vien(VIEN);
  chanCo(v, [0, 9, 20, 29], 31);
  return v;
}

/** slug -> { dang, ve(màu, dáng) }. */
export const HINH = {
  duoc_dam_lay: { dang: 4, ve: duoc },
  lieu_dam_rua: { dang: 3, ve: lieu },
  da_re_buong: { dang: 2, ve: da4 },
  goc_muc_ngam: { dang: 3, ve: goc },
  tre_gai_bo_dam: { dang: 2, ve: tre },
  bach_dam_lay: { dang: 3, ve: bach },
  da_hop_tim_nhat: { dang: 3, ve: daHop },
  cay_non_rau_phu: { dang: 3, ve: cayNon },
  moc_ma_troi: { dang: 2, ve: mocMaTroi },
  coi_dam_luc: { dang: 3, ve: coi },
  hoa_bac_ha_dai: { dang: 3, ve: bacHa },
  sen_dam_ven_bo: { dang: 2, ve: sen },
  nam_vang_luc: { dang: 2, ve: nam },
  say_nuoc_cao: { dang: 2, ve: say },
  bui_lau_sam: { dang: 3, ve: bui },
  reu_nhung_da: { dang: 2, ve: reuDa },
  duong_xi_dam: { dang: 2, ve: duongXi },
  thao_duoc_suong_dem: { dang: 2, ve: thaoDuoc },
  beo_xanh_bo_nuoc: { dang: 2, ve: beo },
  do_trieu_bo: { dang: 4, ve: trieuBo },
  cuc_chuong_dam: {
    dang: 3,
    ve: (m, d) => (m < 2 ? cucDai(BAI_CUC[m], d, LA_BAI) : hoaChuong(BAI_CHUONG[m - 2], d, LA_BAI)),
  },
  co_bong_dam: {
    dang: 3,
    ve: (m, d) =>
      m === 0 ? coBong(CO[2], [SAY[1][1], SAY[1][2]], d) : hoaLiTi(BAI_LI_TI[m - 1], d, LA_BAI),
  },
  da_phu_reu_am: { dang: 4, ve: daReu },
  da_xanh_nhot: { dang: 4, ve: daNhot },
  da_soi_dam: { dang: 4, ve: daSoi },
  da_tang_ngap_nua: { dang: 3, ve: daLon },
  da_dai_bo_dam: { dang: 3, ve: daDai },
  da_dung_dam_lay: { dang: 2, ve: daDung },
  ben_thuyen_dan_chai: { dang: 1, ve: ben },
  coc_nha_san_muc: { dang: 2, ve: coc },
  den_long_coc_go: { dang: 2, ve: den },
  cot_do_trieu: { dang: 1, ve: cotTrieu },
  tuong_xa_nuong_nho: { dang: 1, ve: tuong },
  cong_ven_dam: { dang: 1, ve: cong },
};
export const CO_CAO = { so: 6, ve: coCao };
