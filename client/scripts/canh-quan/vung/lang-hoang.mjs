// Cảnh quan Lang Hoang vẽ RIÊNG từng loài (QUYET_DINH_M3 mục 96 điểm 5, mục 100): thảo nguyên khô vàng rơm, đất của bầy sói, chỉ đuốc ải và mộc huyết là đỏ.
// `HINH[slug] = { dang, ve(màu, dáng) -> Tranh }`, `màu` theo cột `Biến thể` của docs/canh-quan/lang_hoang.md; mọi điểm ảnh đặc hẳn (tờ không nhận bán trong suốt).
// Dấu riêng của vùng: tán dẹt từng tầng như lọng (`long`), bụi vàng dồn thành đụn ở chân phía khuất gió (`dun`), dấu sói khắc trên đá.
// Gió thổi từ trái sang phải nên xuất `KHONG_LAT`: bộ rải không lật ngang khung nào.
import { coBong, cucDai, hoaChuong, hoaLiTi } from "../bai-hoa.mjs";
import { bam, tong, Tranh } from "../net.mjs";
import { kho, khoiDa } from "./ho-lam-hai.mjs";

export const KHONG_LAT = true;

const VIEN = 0x1c1610;
const NEN_TOI = 0x8f8254; // bóng tiếp đất: tông tối của mặt cỏ, đặc
const BUI = [0x9a8a58, 0xc9bd8d, 0xe0d6ae];
const GO = [0x241a16, 0x44322a, 0x6c5242, 0x967860, 0xc0a484];
const DA = [0x24201c, 0x46423c, 0x6a665e, 0x8e897e, 0xb2ac9e, 0xd8d2c2];
const XUONG = [0x7a6c58, 0xb4a68c, 0xe0d8c4, 0xfcf8ec];
const TUYET = [0xa8b8c4, 0xdde6ea, 0xffffff];
const MAU = [0x3c1014, 0x6c1c1c, 0xa43428, 0xd45c3c, 0xf49c64];
const LUA = [0xb83c14, 0xf07c20, 0xffc040, 0xfff4b0];
const CO = [
  [0x6e5a2c, 0x94803e, 0xc0a85c, 0xe0cc84, 0xf8ecb8],
  [0x5c3e20, 0x84602f, 0xa88444, 0xcaa868, 0xe8d09c],
  [0x6c6a58, 0x949280, 0xbcb8a0, 0xdcd8c4, 0xf6f4e8],
];
const OLIVE = [0x24261a, 0x3a3c22, 0x575432, 0x78743e, 0xa09a54, 0xccc47c];
const LUC = [0x1c2a1e, 0x2e4028, 0x465a34, 0x647a44, 0x8a9c5a, 0xb8c484];
const LA_VANG = [0x5c3814, 0x8c5c1c, 0xbc8828, 0xdcb03c, 0xf4d464, 0xfff0a8];
const LA_XAM = [0x3c3228, 0x5c4e3c, 0x807054, 0xa49270, 0xc4b490, 0xe4dab8];
const HONG = [0x8c5450, 0xc48c80, 0xe8bcb0, 0xf8dcd4, 0xffffff];
const NGA = [0x8c7c60, 0xb8a888, 0xdccfb4, 0xf4ecdc, 0xffffff];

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
/** Đụn bụi dồn ở chân phía khuất gió: dốc đứng sát vật, thoải dần sang phải. */
function dun(v, x0, day, dai, cao) {
  for (let k = 0; k < dai; k++) {
    const h = cao * (1 - k / dai) ** 1.6 * Math.min(1, (k + 2) / 4);
    for (let y = Math.round(day - h); y <= day; y++)
      v.px(x0 + k, y, BUI[y <= Math.round(day - h) ? 2 : y === day || (k + y) % 5 === 0 ? 0 : 1]);
  }
}
/** Chân cỏ khô sát vật, ngọn ngả phải. */
function chanCo(v, ds, y0) {
  for (const x of ds) {
    v.px(x, y0, CO[1][0]);
    v.px(x + 1, y0, CO[1][1]);
    v.px(x + 1, y0 - 1, CO[0][2]);
    v.px(x + 2, y0 - 2, CO[0][3]);
    v.px(x + 3, y0 - 2, CO[0][4]);
    v.px(x + 3, y0, CO[1][0]);
  }
}
/** Chép tranh con (đã viền riêng) lên tranh lớn. */
function chep(v, t) {
  for (let y = 0; y < t.h; y++)
    for (let x = 0; x < t.w; x++) if (t.dac(x, y)) v.px(x, y, t.mau(x, y));
}
function lop(v, ve, { vien = VIEN, sang = 0.55, khuat = 0.75 } = {}) {
  const t = new Tranh(v.w, v.h);
  ve(t);
  t.vien(vien, { sang, khuat });
  chep(v, t);
}
/** Một tầng tán dẹt như lọng: mặt trên cong nhẹ sáng, đáy phẳng tối, đuôi phải xơ theo gió. */
function long(t, R, [cx, cy, rx, ry], hat) {
  for (let x = Math.floor(cx - rx); x <= cx + rx + 3; x++) {
    const a = (x + 0.5 - cx) / rx;
    const cao =
      ry * Math.sqrt(Math.max(0, 1 - Math.min(1, Math.abs(a)) ** 2.4)) + bam(x >> 1, hat, 3) * 1.4;
    const thap = ry * 0.5 * Math.max(0, 1 - a * a) - Math.max(0, a) * 1.2;
    for (let y = Math.round(cy - cao); y <= Math.round(cy + thap); y++) {
      if (a > 0.72 && bam(y, x >> 2, hat + 1) < (a - 0.6) * 1.3) continue;
      if (a < -0.9 && bam(x, y, hat + 2) < 0.4) continue;
      const k = (cy + thap - y) / (cao + thap + 0.01);
      t.px(x, y, tong(R, 0.08 + k * 0.78 - a * 0.1 + (bam(x >> 1, y, hat + 4) - 0.5) * 0.34));
    }
  }
}
/** Lá, vụn cỏ bay về bên phải, chỉ vào chỗ trống. */
function bay(v, ds, C) {
  ds.forEach(([x, y], i) => {
    for (let k = 0; k < 2; k++)
      if (v.s.inside(x + k, y) && !v.dac(x + k, y)) v.px(x + k, y, C[(i + k) % C.length]);
  });
}

// ------------------------------------------------------------------ CÂY
/** Hồ dương già: thân nứt nẻ toác đôi, hốc mục, tán lọng vàng thưa. */
function hoDuong(m, d) {
  const v = new Tranh(64, 64);
  const R = m === 0 ? LA_VANG : LA_XAM;
  v.khoi(
    [
      [
        [25, 58, 7.4, 23, 44, 5.2],
        [23, 45, 4.6, 30, 30, 3],
        [30, 31, 2.6, 46, 19, 1.4],
        [29, 33, 2, 29, 14, 1.1],
        [23, 42, 2.6, 11, 30, 1.2],
        [27, 44, 2.6, 48, 35, 1.2],
        [20, 60.6, 3, 7, 62.4, 1],
        [30, 60.6, 3, 45, 62.4, 1],
      ],
      [
        [22, 58, 6, 17, 42, 3.8],
        [32, 58, 6, 37, 42, 3.8],
        [27, 60, 5, 27, 56, 4],
        [17, 43, 3.2, 20, 24, 1.6],
        [37, 43, 3.2, 47, 25, 1.6],
        [38, 40, 2, 55, 34, 1],
        [18, 34, 1.8, 30, 14, 1],
        [16, 60.6, 2.6, 6, 62.4, 1],
        [38, 60.6, 3, 52, 62.4, 1],
      ],
    ][d],
    (x, y, s) => {
      const ran = Math.sin(x * 1.5 + Math.sin(y * 0.26) * 2.4 + y * 0.14) > 0.52 ? -0.32 : 0;
      return tong(GO, s * 1.02 + ran + (bam(x, y >> 3, 13) - 0.5) * 0.16);
    },
    { dinh: 0.9, day: 5.6 },
  );
  const [hx, hy] = d ? [35, 50] : [24, 49];
  for (let y = hy - 4; y <= hy + 4; y++)
    for (let x = hx - 2; x <= hx + 2; x++)
      if (((x - hx) / 2.4) ** 2 + ((y - hy) / 4.4) ** 2 < 1 && v.dac(x, y)) v.px(x, y, GO[0]);
  v.vien(VIEN);
  const ds = [
    [
      [12, 30, 9, 5],
      [50, 34, 10, 4.6],
      [29, 27, 11, 5],
      [48, 21, 12, 6],
      [18, 19, 10, 5.4],
      [32, 11, 13, 6.6],
    ],
    [
      [54, 34, 7, 4],
      [11, 31, 8.6, 4.6],
      [46, 26, 13, 6],
      [20, 23, 13, 6],
      [48, 15, 10, 5.4],
      [30, 11, 12, 6.4],
    ],
  ][d];
  ds.forEach((l, i) => lop(v, (t) => long(t, R, l, 17 + d * 9 + i)));
  dun(v, 40, 63, 20, 6);
  chanCo(v, [4, 14, 30], 63);
  bay(
    v,
    [
      [57, 44],
      [60, 27],
      [52, 48],
      [58, 52],
    ],
    [R[4], R[3]],
  );
  bong(v, 32, 61.6, 29, 2.4);
  return v;
}
function tung(m, d) {
  const v = new Tranh(32, 32);
  const R = m === 0 ? LUC : OLIVE;
  v.khoi(
    [
      [
        [8, 30, 2.2, 13, 23, 1.8],
        [13, 23, 1.6, 9, 16, 1.2],
        [9, 16, 1.1, 18, 8, 0.8],
        [12, 21, 0.9, 23, 19, 0.6],
      ],
      [
        [13, 30, 2.4, 8, 22, 1.8],
        [8, 22, 1.6, 17, 15, 1.2],
        [17, 15, 1, 20, 7, 0.7],
        [16, 16, 0.8, 26, 17, 0.5],
      ],
      [
        [7, 30, 2.2, 9, 25, 1.9],
        [9, 25, 1.7, 21, 20, 1.2],
        [20, 20, 1.1, 22, 11, 0.7],
        [9, 25, 1, 7, 15, 0.7],
      ],
      [
        [11, 30, 2.4, 12, 20, 1.8],
        [12, 20, 1.4, 8, 10, 0.9],
        [12, 21, 1.4, 22, 13, 0.9],
      ],
    ][d],
    vo(GO, 21 + d),
    { dinh: 0.4, day: 2.2 },
  );
  v.vien(VIEN);
  [
    [
      [23, 19.6, 7, 3],
      [8, 15, 6.6, 3.2],
      [18, 8, 9.6, 4.6],
    ],
    [
      [25, 18, 5.4, 2.8],
      [9, 17, 6, 3],
      [20, 12.6, 8.4, 3.4],
      [17, 6.6, 7.6, 3.8],
    ],
    [
      [7.6, 15.6, 6.4, 3.6],
      [21, 13, 8.8, 4],
      [19, 6.6, 6, 3.2],
    ],
    [
      [23, 13.6, 7.4, 3.8],
      [8.4, 11, 7, 4],
      [14, 5.4, 7.4, 3.2],
    ],
  ][d].forEach((l, i) => lop(v, (t) => long(t, R, l, 23 + d * 7 + i)));
  dun(v, [11, 16, 10, 14][d], 31, 13, 3.4);
  chanCo(v, [[3], [7], [2], [5]][d], 31);
  bong(v, 14, 30.4, 11, 1.4);
  return v;
}
/** Táo gai: cành cung rối, gai nhạt chĩa ra, quả khô đỏ sẫm. */
function taoGai(m, d) {
  const v = new Tranh(32, 32);
  const R = m === 0 ? OLIVE : LA_XAM;
  v.khoi(
    [
      [
        [13, 30, 1.8, 9, 20, 1.2],
        [16, 30, 1.8, 20, 18, 1.2],
        [9, 20, 0.9, 5, 12, 0.5],
        [20, 18, 0.9, 28, 13, 0.5],
        [15, 24, 0.8, 14, 9, 0.5],
      ],
      [
        [11, 30, 2, 15, 19, 1.3],
        [15, 19, 1, 9, 10, 0.6],
        [15, 19, 1, 25, 11, 0.6],
        [14, 23, 0.8, 27, 21, 0.5],
      ],
      [
        [9, 30, 1.6, 7, 17, 1],
        [14, 30, 1.8, 18, 17, 1.2],
        [18, 17, 0.8, 27, 15, 0.5],
        [18, 17, 0.8, 17, 7, 0.5],
      ],
    ][d],
    vo(GO, 31 + d),
    { dinh: 0.3, day: 1.8 },
  );
  v.vien(VIEN);
  const cum = [
    [
      [6.6, 14, 5.4, 4.6],
      [25, 14.6, 6, 4.6],
      [15, 20, 6.4, 3.8],
      [15, 9, 7, 5],
    ],
    [
      [25, 21, 5.6, 3.6],
      [8.6, 12, 6, 5],
      [23.6, 11.6, 6.4, 5],
      [15, 17, 5, 3.4],
    ],
    [
      [6.4, 18, 5.4, 5],
      [25, 16, 5.8, 4.4],
      [16.6, 9.4, 7, 5.4],
      [15, 18, 5, 3.6],
    ],
  ][d];
  lop(v, (t) => t.tan(cum, R, { hat: 33 + d * 3, la: 2 }), { sang: 0.6, khuat: 0.8 });
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2 + d * 0.3;
    for (let r = 16; r > 5; r--) {
      const x = Math.round(16 + Math.cos(a) * r);
      const y = Math.round(14.5 + Math.sin(a) * r * 0.8);
      if (!v.dac(x, y) || y > 24) continue;
      v.px(x, y, XUONG[1]);
      const [gx, gy] = [x + Math.round(Math.cos(a) * 1.3), y + Math.round(Math.sin(a) * 1.3)];
      if (v.s.inside(gx, gy)) v.px(gx, gy, XUONG[2]);
      break;
    }
  }
  cum.forEach(([cx, cy, rx, ry], i) => {
    for (let k = 0; k < 2; k++) {
      const x = Math.round(cx + (bam(k, i, 37 + d) - 0.5) * rx * 1.3);
      const y = Math.round(cy + (bam(k, i, 39 + d) - 0.3) * ry);
      v.px(x, y, MAU[3]);
      v.px(x + 1, y, MAU[2]);
      v.px(x, y + 1, MAU[2]);
      v.px(x + 1, y + 1, MAU[0]);
    }
  });
  dun(v, [18, 14, 16][d], 31, 12, 3);
  bong(v, 15, 30.4, 11, 1.4);
  return v;
}
/** Bạch dương trụi: thân trắng vạch đen, cành mảnh bị gió vuốt hết sang phải. */
function bachDuong(m, d) {
  const v = new Tranh(32, 48);
  const R = m === 0 ? [XUONG[0], XUONG[1], XUONG[2], XUONG[3], 0xffffff] : DA.slice(1);
  const than = [
    [[10, 46, 2.4, 13, 6, 0.9]],
    [
      [9, 46, 2.4, 9, 26, 1.7],
      [9, 26, 1.6, 15, 5, 0.8],
    ],
    [
      [7, 46, 2, 9, 9, 0.8],
      [16, 46, 2, 20, 14, 0.8],
    ],
  ][d];
  const canh = [
    [
      [12, 34, 24, 24],
      [12, 27, 27, 15],
      [12, 20, 25, 8],
      [12, 13, 21, 3],
      [11, 30, 5, 22],
    ],
    [
      [9, 33, 22, 27],
      [10, 24, 27, 17],
      [12, 17, 27, 8],
      [13, 11, 23, 3],
      [9, 28, 3, 19],
    ],
    [
      [8, 30, 14, 20],
      [9, 19, 18, 8],
      [9, 13, 14, 3],
      [18, 31, 29, 23],
      [19, 23, 29, 13],
      [20, 17, 26, 7],
    ],
  ][d];
  for (const [x0, y0, x1, y1] of canh) {
    kho(v, [[x0, y0, x1, y1, -1.6, 1]], [GO[0], GO[1], GO[2], GO[3]]);
    kho(
      v,
      [[x0 + (x1 - x0) * 0.5, (y0 + y1) / 2 - 0.5, x1 + 1, y1 + 5, -0.6, 1]],
      [GO[1], GO[2], GO[3]],
    );
  }
  lop(
    v,
    (t) => {
      t.khoi(than, vo(R, 41 + d), { dinh: 0.3, day: 2.4 });
      for (let y = 7; y < 46; y += 1)
        for (let x = 0; x < 32; x++)
          if (t.dac(x, y) && bam(x >> 1, y, 43 + d) < 0.16 && y % 3 === 0) {
            t.px(x, y, GO[0]);
            if (t.dac(x + 1, y)) t.px(x + 1, y, GO[1]);
          }
    },
    { sang: 0.6, khuat: 0.8 },
  );
  dun(v, [13, 12, 19][d], 47, 12, 3.6);
  chanCo(v, [[5], [4], [2]][d], 47);
  bong(v, 14, 46.4, 11, 1.6);
  return v;
}
function lieu(m, d) {
  const v = new Tranh(32, 48);
  const R = m === 0 ? CO[0] : LUC.slice(1);
  v.khoi(
    d
      ? [
          [12, 46, 2.8, 8, 33, 2],
          [8, 34, 1.8, 14, 13, 1.2],
        ]
      : [
          [8, 46, 2.8, 12, 31, 2],
          [12, 32, 1.8, 10, 12, 1.2],
        ],
    vo(GO, 51 + d),
    { dinh: 0.5, day: 2.4 },
  );
  v.vien(VIEN);
  for (const lp of [0, 1])
    for (let k = 0; k < 8; k++) {
      const n = bam(k, d, 53 + lp);
      const x0 = 2 + k * 2.6 + lp * 1.2;
      const y0 = 10 + Math.abs(x0 - 12) * 0.3;
      const dai = (lp ? 11 : 18) + n * 13;
      for (let i = 0; i < dai; i++) {
        const x = x0 + i * 0.12 + (i * i) / 90;
        const y = y0 + i - (i * i) / 130;
        if (y > 43 || x > 31) break;
        v.px(x, y, R[Math.min(4, lp + (i > dai - 5 ? 3 : i % 5 === 0 ? 2 : 1))]);
        if (i % 4 === k % 4) v.px(x + 1, y, R[lp]);
      }
    }
  (d
    ? [
        [8, 14, 6.6, 3.6],
        [21, 12, 8, 4],
        [13, 7.4, 8, 4.4],
      ]
    : [
        [20, 14, 8, 3.6],
        [7.6, 11.6, 6, 4],
        [15, 7, 8.6, 4.4],
      ]
  ).forEach((l, i) => lop(v, (t) => long(t, [GO[1], ...R], l, 57 + d * 5 + i)));
  chanCo(v, [2, 16], 47);
  bong(v, 13, 46.4, 10, 1.6);
  return v;
}
function man(m, d) {
  const v = new Tranh(32, 32);
  const H = m === 0 ? NGA : HONG;
  const ong = [
    [
      [9, 30, 2.1, 12, 21, 1.6],
      [12, 21, 1.4, 8, 11, 0.8],
      [12, 21, 1.2, 25, 13, 0.7],
      [18, 17, 0.8, 19, 7, 0.4],
    ],
    [
      [12, 30, 2.1, 9, 22, 1.6],
      [9, 22, 1.4, 18, 14, 1],
      [18, 14, 0.8, 28, 12, 0.4],
      [10, 21, 0.8, 5, 12, 0.5],
      [17, 14, 0.8, 16, 5, 0.4],
    ],
    [
      [7, 30, 2, 13, 23, 1.6],
      [13, 23, 1.3, 14, 11, 0.8],
      [13, 23, 1, 26, 19, 0.6],
      [14, 14, 0.8, 24, 6, 0.4],
    ],
  ][d];
  v.khoi(ong, vo(GO, 61 + d), { dinh: 0.3, day: 2 });
  v.vien(VIEN);
  lop(
    v,
    (t) => {
      ong.slice(1).forEach(([x0, y0, , x1, y1], i) => {
        for (let k = 1; k <= 5; k++) {
          const q = k / 5;
          const x = Math.round(x0 + (x1 - x0) * q + (bam(k, i, 63 + d) - 0.4) * 5);
          const y = Math.round(y0 + (y1 - y0) * q + (bam(k, i, 65 + d) - 0.7) * 5);
          for (const [a, b, c] of [
            [0, -1, 4],
            [-1, 0, 4],
            [1, 0, 3],
            [0, 1, 2],
            [-1, -1, 3],
            [1, 1, 1],
            [1, -1, 3],
            [2, 0, 2],
            [0, 0, 1],
          ])
            if (y + b < 27) t.px(x + a, y + b, H[c]);
        }
      });
    },
    { vien: H[0], sang: 0.5, khuat: 0.8 },
  );
  bay(
    v,
    [
      [23, 24],
      [28, 21],
      [20, 28],
      [27, 28],
      [29, 16],
    ],
    [H[4], H[3]],
  );
  dun(v, 14, 31, 10, 2.6);
  bong(v, 13, 30.4, 9, 1.4);
  return v;
}
/** Cây non: thân bó rơm chống rét, tán nhỏ rạp gió. */
function cayNon(m, d) {
  const v = new Tranh(32, 32);
  const R = m === 0 ? LUC : OLIVE;
  const than = [
    [
      [10, 30, 1.6, 12, 18, 1.1],
      [12, 18, 0.9, 19, 9, 0.6],
    ],
    [
      [12, 30, 1.6, 10, 18, 1.1],
      [10, 18, 0.9, 13, 8, 0.6],
      [10, 20, 0.7, 21, 15, 0.4],
    ],
    [
      [8, 30, 1.6, 12, 20, 1.1],
      [12, 20, 0.9, 23, 14, 0.5],
      [12, 20, 0.8, 11, 9, 0.5],
    ],
  ][d];
  v.khoi(than, vo(GO, 71 + d), { dinh: 0.3, day: 1.8 });
  const [x0, y0, , x1, y1] = than[0];
  for (let y = 21; y < 28; y++) {
    const x = Math.round(x0 + ((x1 - x0) * (y0 - y)) / (y0 - y1));
    for (let k = -2; k < 4; k++)
      v.px(
        x + k,
        y,
        y === 23 || y === 26 ? CO[1][0] : CO[0][(k + y * 2) % 3 === 0 ? 1 : k < 1 ? 3 : 2],
      );
  }
  v.vien(VIEN);
  [
    [
      [13, 14, 5, 2.6],
      [20, 9, 7.6, 4],
    ],
    [
      [21, 15, 5.4, 2.6],
      [14, 8.6, 8, 4],
    ],
    [
      [23, 14.6, 6, 3],
      [11.6, 9.4, 6.6, 3.8],
    ],
  ][d].forEach((l, i) => lop(v, (t) => long(t, R, l, 73 + d * 3 + i)));
  chanCo(v, [[5, 14], [7], [3, 13]][d], 31);
  bong(v, 13, 30.4, 8, 1.4);
  return v;
}
function mocHuyet(m, d) {
  const v = new Tranh(32, 48);
  const R = m === 0 ? [0x240a10, ...MAU] : [GO[0], MAU[1], 0x8c4028, 0xb4643c, 0xd89058, 0xf4c890];
  const ong = [
    [
      [9, 46, 3, 13, 36, 2.2],
      [13, 36, 2, 9, 25, 1.6],
      [9, 26, 1.4, 19, 13, 0.9],
      [12, 34, 1, 25, 28, 0.6],
      [6, 46.6, 1.2, 2, 47, 0.6],
    ],
    [
      [13, 46, 3, 9, 35, 2.2],
      [9, 35, 2, 17, 24, 1.5],
      [17, 24, 1.2, 14, 10, 0.8],
      [16, 25, 1, 27, 19, 0.6],
      [9, 34, 0.9, 4, 24, 0.5],
    ],
  ][d];
  v.khoi(ong, vo([0x1c1014, 0x34201f, 0x54342e, 0x7a5044], 81 + d), { dinh: 0.4, day: 2.6 });
  // nhựa đỏ rỉ dọc thân
  v.net(
    d
      ? [
          [10, 36],
          [10, 40],
          [12, 45],
        ]
      : [
          [11, 28],
          [12, 34],
          [12, 41],
        ],
    MAU[3],
  );
  v.vien(VIEN);
  [
    [
      [25, 28, 5.6, 3],
      [8, 23, 6, 3.4],
      [22, 17, 8, 4],
      [15, 9.4, 9, 5],
    ],
    [
      [5.6, 24, 5, 3],
      [26, 20, 5.4, 3.4],
      [10, 15, 7.4, 4],
      [18, 8.6, 9, 4.8],
    ],
  ][d].forEach((l, i) => lop(v, (t) => long(t, R, l, 83 + d * 5 + i)));
  // giọt đỏ đọng dưới mép tán và tàn đỏ theo gió
  for (const [x, y] of d
    ? [
        [5, 28],
        [12, 20],
        [24, 24],
        [20, 14],
      ]
    : [
        [8, 27],
        [22, 22],
        [26, 32],
        [13, 15],
      ]) {
    v.px(x, y, MAU[3]);
    v.px(x, y + 1, MAU[4]);
  }
  bay(
    v,
    [
      [28, 24],
      [24, 36],
      [29, 40],
      [21, 31],
      [28, 12],
    ],
    [MAU[3], MAU[4]],
  );
  dun(v, 16, 47, 12, 3.4);
  bong(v, 13, 46.4, 10, 1.6);
  return v;
}

// ------------------------------------------------------------------ THẢM (16 x 16)
const o16 = () => new Tranh(16, 16);
/** Cỏ lang: túm lá cứng, gốc bó chặt, ngọn chẻ và ngả phải. */
function co(m, d) {
  const v = o16();
  kho(
    v,
    [
      [
        [4, 14, 5, 4, -0.6, 1],
        [5, 14, 10, 3, -0.8, 2],
        [5, 14, 13, 7, -1, 1],
        [4, 14, 2, 9, 0, 2],
        [6, 14, 14, 11, -0.8, 3],
      ],
      [
        [2, 11, 6, 3, -0.6, 2],
        [3, 11, 10, 6, -0.8, 1],
        [8, 15, 11, 8, -0.6, 2],
        [9, 15, 15, 10, -0.8, 1],
        [8, 15, 8, 10, 0, 3],
      ],
      [
        [7, 13, 9, 2, -0.6, 1],
        [8, 13, 14, 5, -1, 2],
        [7, 13, 5, 6, 0, 2],
        [2, 15, 5, 10, -0.6, 2],
        [3, 15, 9, 13, -0.4, 1],
      ],
    ][d],
    CO[m],
  );
  return v;
}
/** Hoa khô: đài tròn xoè như giấy, cuống cứng. */
function hoaKho(m, d) {
  const v = o16();
  const H = m === 0 ? NGA : [GO[2], GO[3], 0xc9b99a, 0xe0d4b8, 0xf8f0dc];
  for (const [x, y, g] of [
    [
      [5, 5, 3],
      [12, 8, 9],
    ],
    [
      [10, 4, 7],
      [4, 9, 2],
      [14, 10, 12],
    ],
    [
      [6, 7, 4],
      [13, 4, 10],
    ],
  ][d]) {
    v.net(
      [
        [g, 15],
        [x - 1, y + 4],
        [x, y + 1],
      ],
      CO[1][1],
    );
    v.px(g + 1, 14, CO[1][2]);
    v.px(g + 2, 13, CO[0][3]);
    for (const [a, b, c] of [
      [-2, 0, 3],
      [2, 0, 2],
      [-2, -1, 4],
      [2, -1, 3],
      [-1, -2, 4],
      [0, -2, 4],
      [1, -2, 3],
      [-1, -1, 4],
      [0, -1, 0],
      [1, -1, 3],
      [-1, 0, 3],
      [0, 0, 1],
      [1, 0, 2],
      [-1, 1, 1],
      [0, 1, 0],
      [1, 1, 0],
    ])
      v.px(x + a, y + b, H[c]);
  }
  return v;
}
/** Bụi lang: búi cành khô cuộn vào nhau, ruột tối, đầu cành tua tủa. */
function buiLang(m, d) {
  const v = o16();
  const R = m === 0 ? OLIVE : [0x24281c, 0x3a4028, 0x545a38, 0x70744a, 0x92925e, 0xb8b684];
  const [cx, cy, rx, ry] = [
    [8, 9.6, 6.2, 4.8],
    [7.2, 10.4, 5.6, 4],
    [8.4, 9.2, 6.6, 5.4],
  ][d];
  lop(v, (t) => {
    for (let y = 1; y < 16; y++)
      for (let x = 0; x < 16; x++) {
        const [a, b] = [(x + 0.5 - cx) / rx, (y + 0.5 - cy) / ry];
        if (Math.hypot(a, b) > 0.94 - bam(x, y, 91 + d) * 0.22) continue;
        t.px(x, y, R[b > 0.35 || bam(x, y, 17 + d) < 0.3 ? 1 : 2]);
      }
    // cành cong lồng nhau, giữa các cành còn khe tối; sáng dần về phía trên trái
    for (let i = 0; i < 6; i++) {
      const goc = i * 2.1 + d * 1.3;
      const k = [0.92, 0.9, 0.62, 0.58, 0.3, 0.76][i];
      const [ox, oy] = [Math.cos(goc * 1.7) * 0.9, Math.sin(goc * 1.7) * 0.7];
      for (let g = 0; g < 2.3; g += 0.08) {
        const [ca, sa] = [Math.cos(goc + g), Math.sin(goc + g)];
        const [x, y] = [cx + ox + ca * rx * k, cy + oy + sa * ry * k];
        if (x < 1 || y < 1 || x >= 15 || y >= 15) continue;
        t.px(x, y, R[Math.max(3, Math.min(5, Math.round(3.5 - sa * 0.9 - ca * 0.5)))]);
      }
    }
  });
  // đầu cành tua tủa quanh búi: ngắn, dài ngắn không đều
  for (let i = 0; i < 11; i++) {
    const g = -0.35 - i * 0.25 + (bam(i, d, 3) - 0.5) * 0.3;
    const n = 1 + Math.floor(bam(i, d, 4) * 2.4);
    for (let j = 0; j <= n; j++) {
      const [x, y] = [cx + Math.cos(g) * (rx + j - 0.4), cy + Math.sin(g) * (ry + j - 0.4)];
      if (x >= 0 && y >= 0 && x < 16 && !v.dac(x, y)) v.px(x, y, R[j === n ? 3 : 2]);
    }
  }
  dun(v, 11, 15, 5, 2);
  return v;
}
function nam(m, d) {
  const v = o16();
  const M = m === 0 ? [GO[2], 0xb98f6c, 0xe0c09c] : [GO[1], 0x8c6a4e, 0xb98f6c];
  for (const [cx, cy, r, h] of d === 0
    ? [
        [10, 7, 4.4, 7],
        [4, 10.6, 2.8, 4],
      ]
    : [
        [5, 8, 3.8, 7],
        [11.6, 9.6, 3.2, 5],
        [8.4, 13, 1.8, 2],
      ]) {
    for (let y = Math.floor(cy); y < cy + h && y < 16; y++) {
      v.px(cx - 1, y, XUONG[3]);
      v.px(cx, y, XUONG[2]);
      v.px(cx + 1, y, XUONG[1]);
    }
    // mũ bẹt lõm giữa như cái đĩa
    for (let y = Math.floor(cy - r * 0.5); y <= cy + 1; y++)
      for (let x = Math.floor(cx - r - 0.6); x <= cx + r + 0.6; x++) {
        const a = (x + 0.5 - cx) / (r + 0.6);
        const b = (y + 0.5 - cy) / (r * 0.55 + 0.6);
        if (a * a + b * b < 1) v.px(x, y, M[b > 0.35 ? 0 : a + b > -0.2 ? 1 : 2]);
      }
    v.px(cx - 0.5, cy - 1, M[0]);
    v.px(cx + 0.5, cy - 1, M[0]);
  }
  v.vien(VIEN, { sang: 0.65, khuat: 0.8 });
  return v;
}
/** Địa y: những vòng tròn loang mép dày, ruột nhạt. */
function diaY(m, d) {
  const v = o16();
  const R =
    m === 0 ? [0x7c6c14, 0xb4a020, 0xdccc3c, 0xf4ec84] : [CO[1][1], CO[1][2], CO[0][3], CO[0][4]];
  for (const [cx, cy, r] of [
    [
      [5.4, 9, 4.6],
      [11.6, 5.6, 3.2],
      [12, 12.4, 2.4],
    ],
    [
      [10, 8, 5],
      [4, 4.6, 2.6],
      [4, 13, 2.4],
    ],
  ][d])
    for (let y = 0; y < 16; y++)
      for (let x = 0; x < 16; x++) {
        const q =
          Math.hypot(x + 0.5 - cx, (y + 0.5 - cy) * 1.25) / r + (bam(x, y, 101) - 0.5) * 0.24;
        if (q > 1) continue;
        v.px(x, y, R[q > 0.8 ? 0 : q > 0.56 ? 2 : q > 0.34 ? 1 : 3]);
      }
  return v;
}
function lau(m, d) {
  const v = o16();
  const B = m === 0 ? [GO[1], GO[2], GO[4]] : [CO[2][1], CO[2][3], 0xffffff];
  const D = [
    [
      [3, 15, 7, 2],
      [5, 15, 11, 4],
      [2, 15, 3, 4],
    ],
    [
      [3, 15, 5, 1],
      [5, 15, 10, 2],
      [7, 15, 13, 7],
    ],
  ][d];
  kho(
    v,
    [
      ...D.map(([a, b, x, y]) => [a, b, x, y, -0.8, 1]),
      [4, 15, 12, 11, -0.8, 2],
      [6, 15, 14, 14, -0.4, 2],
    ],
    CO[1],
  );
  for (const [, , x, y] of D)
    for (let k = 0; k < 5; k++) {
      v.px(x + (k >> 1), y + k - 1, B[k < 2 ? 2 : 1]);
      v.px(x + 1 + (k >> 1), y + k - 1, B[k < 3 ? 1 : 0]);
      if (k > 0 && k < 4) v.px(x + 2 + (k >> 1), y + k, B[2]);
    }
  return v;
}
/** Cỏ gai: gai thẳng toả nan quạt từ một điểm, đầu nhọn sáng. */
function coGai(m, d) {
  const v = o16();
  const R = m === 0 ? OLIVE : CO[1];
  for (const [cx, cy, n, dai] of [
    [
      [6, 12, 9, 8],
      [12, 14, 7, 5],
    ],
    [
      [9, 13, 11, 9],
      [3, 9, 5, 4],
    ],
  ][d])
    for (let i = 0; i < n; i++) {
      const a = -Math.PI * (0.06 + (0.86 * i) / (n - 1));
      const l = dai * (0.7 + bam(i, d, 111) * 0.4);
      for (let k = 0; k <= l; k++)
        v.px(
          cx + Math.cos(a) * k,
          cy + Math.sin(a) * k,
          k > l - 1.4 ? XUONG[3] : R[k < 2 ? 0 : k < l * 0.6 ? 2 : 3],
        );
    }
  return v;
}
/** Mảng tuyết thưa: vệt dẹt nham nhở kéo theo gió, cỏ chọc thủng. */
function tuyetThua(m, d) {
  const v = o16();
  const T = m === 0 ? [TUYET[0], TUYET[1], TUYET[2]] : [0x8c9ca8, TUYET[0], TUYET[1]];
  for (const [cx, cy, rx, ry] of [
    [
      [6, 7, 5.4, 2.8],
      [10, 11, 5, 2.4],
    ],
    [
      [9, 8, 6.4, 3.4],
      [4, 12.6, 3, 1.6],
    ],
  ][d])
    for (let y = 0; y < 16; y++)
      for (let x = 0; x < 16; x++) {
        const q =
          ((x + 0.5 - cx) / rx) ** 2 +
          ((y + 0.5 - cy) / ry) ** 2 +
          (bam(x >> 1, y, 121) - 0.5) * 0.7;
        if (q < 1) v.px(x, y, T[y > cy + ry * 0.4 ? 0 : q < 0.5 ? 2 : 1]);
      }
  kho(v, d ? [[8, 11, 10, 6, -0.4, 2]] : [[5, 10, 7, 5, -0.4, 2]], CO[1]);
  return v;
}
function thaoMau(m, d) {
  const v = o16();
  const S = m === 0 ? [MAU[2], MAU[3], MAU[4]] : [LA_VANG[1], LA_VANG[3], LA_VANG[5]];
  const D = [
    [
      [6, 15, 4, 5, -0.4, 2],
      [7, 15, 10, 3, -0.4, 2],
      [7, 15, 14, 8, -0.8, 1],
      [6, 15, 1, 10, 0, 1],
    ],
    [
      [5, 14, 7, 3, -0.4, 2],
      [6, 14, 13, 6, -0.8, 2],
      [5, 14, 2, 7, 0, 1],
      [6, 14, 14, 12, -0.4, 1],
    ],
  ][d];
  kho(v, D, OLIVE.slice(1));
  for (const [, , x, y] of D) {
    v.px(x, y, S[2]);
    v.px(x, y + 1, S[1]);
    v.px(x - 1, y + 1, S[1]);
    v.px(x + 1, y + 1, S[0]);
    v.px(x, y + 2, S[1]);
    v.px(x, y + 3, S[0]);
  }
  return v;
}
/** Sáu khóm cỏ cao (ô có luật chơi riêng): cỏ rơm cao gần kín ô, vài khóm trổ bông bạc. */
function coCao(d) {
  const v = o16();
  const R = CO[d % 2];
  const n = 15;
  for (let i = 0; i < n; i++) {
    const x = 0.6 + ((i * 7) % n) * 0.78;
    const h = 8 + bam(i, d, 131) * 6;
    const g = 15 - ((x - 7) / 7) ** 2 * 2;
    const x1 = Math.min(15, x + 1 + h * 0.22);
    kho(v, [[x, g, x1, g - h, -0.8, 1 + (i % 3)]], R);
    if (d > 2 && i % 4 === 0)
      for (let k = 0; k < 3; k++) v.px(x1 + (k >> 1), g - h + k, CO[2][k ? 3 : 4]);
  }
  return v;
}

// Bãi cỏ trống: bốn loài dùng chung ở `bai-hoa.mjs`, gộp thành hai loại (trần 28 loại ở bậc Vừa), màu khô của vùng.
const LA_BAI = [OLIVE[2], OLIVE[3], OLIVE[4]];
const BAI_CUC = [
  [NGA[1], NGA[3], 0xffffff, LUA[1]],
  [MAU[1], MAU[2], MAU[4], LA_VANG[4]],
];
const BAI_CHUONG = [
  [0x50406c, 0x786498, 0xa894c0, 0xdcd0e8],
  [LA_VANG[1], LA_VANG[2], LA_VANG[4], LA_VANG[5]],
];
const BAI_LI_TI = [
  [NGA[2], 0xffffff],
  [MAU[2], MAU[3]],
];

// ------------------------------------------------------------------ ĐÁ + CẢNH
/** Tảng đá khô: viền riêng nên hai tảng chồng nhau vẫn còn khe. */
function da(v, cx, cy, rx, ry, hat, them = {}) {
  lop(v, (t) => khoiDa(t, { cx, cy, rx, ry, hat, R: DA, RR: CO[1], ...them }), {
    sang: 0.72,
    khuat: 0.88,
  });
}
/** Vết nứt gió: nét tối, mép phải bắt sáng. */
function nut(v, pts) {
  const q = new Tranh(v.w, v.h);
  q.net(pts, 1);
  for (let y = 0; y < v.h; y++)
    for (let x = 0; x < v.w; x++)
      if (q.dac(x, y) && v.dac(x, y)) {
        v.px(x, y, DA[0]);
        if (v.dac(x + 1, y) && !q.dac(x + 1, y)) v.px(x + 1, y, DA[5]);
      }
}
function daXam(_m, d) {
  const v = o16();
  if (d === 0) da(v, 8, 8.6, 7.4, 6.4, 3);
  else if (d === 1) {
    da(v, 5.6, 8, 5.4, 6.2, 5);
    da(v, 11.4, 11, 4.2, 4, 7);
  } else if (d === 2) {
    da(v, 10, 7.6, 5.8, 6, 9);
    da(v, 4, 11.6, 3.6, 3.4, 11);
  } else da(v, 7.6, 8, 6.8, 7.2, 13, { n: 6 });
  dun(v, [9, 11, 11, 9][d], 15, [7, 5, 5, 7][d], 3);
  return v;
}
function daNut(_m, d) {
  const v = o16();
  const K = { R: [DA[1], DA[2], DA[3], DA[4], DA[5], NGA[3]] };
  if (d === 0) da(v, 8, 8.6, 7.4, 6.6, 21, K);
  else if (d === 1) {
    da(v, 6, 7.4, 5.4, 6.4, 23, K);
    da(v, 12, 11, 3.8, 4, 25, K);
  } else if (d === 2) da(v, 8, 9.4, 7.6, 5.6, 27, { ...K, n: 8 });
  else {
    da(v, 9.6, 7, 6, 6, 29, K);
    da(v, 4, 11.6, 3.8, 3.6, 31, K);
  }
  for (const n of [
    [
      [
        [6, 2],
        [8, 6],
        [6, 9],
        [8, 14],
      ],
      [
        [8, 6],
        [12, 8],
        [13, 11],
      ],
    ],
    [
      [
        [6, 2],
        [5, 6],
        [7, 9],
        [6, 13],
      ],
      [
        [5, 6],
        [2, 8],
      ],
    ],
    [
      [
        [4, 5],
        [6, 9],
        [4, 13],
      ],
      [
        [11, 4],
        [9, 8],
        [12, 13],
      ],
    ],
    [
      [
        [10, 1],
        [9, 5],
        [11, 8],
        [9, 12],
      ],
      [
        [11, 8],
        [14, 9],
      ],
    ],
  ][d])
    nut(v, n);
  dun(v, 11, 15, 5, 2.4);
  return v;
}
function daCuoi(_m, d) {
  const v = o16();
  [
    [
      [4.6, 5, 3.4, 3],
      [11.4, 5.4, 3.8, 3.4],
      [7.6, 10.4, 4.2, 3.4],
      [13.4, 11.6, 2.4, 2.4],
    ],
    [
      [8.4, 4.4, 4.2, 3.2],
      [3.4, 8.6, 3, 3],
      [11.4, 9.6, 4, 3.6],
      [6, 12.8, 2.8, 2.2],
    ],
    [
      [12, 5, 3.2, 3],
      [5.4, 6.4, 4.4, 3.8],
      [11, 11, 4, 3.4],
    ],
    [
      [4.4, 5, 3.4, 3.2],
      [11, 7.4, 4.4, 4],
      [5, 11.6, 4, 3.2],
    ],
  ][d].forEach(([x, y, a, b], i) => da(v, x, y, a, b, 41 + d * 7 + i, { n: 9, vat: 0.3 }));
  chanCo(v, [[1, 10], [9], [2], [10]][d], 15);
  return v;
}
/** Đá gió: mặt trái bị cát mài nhẵn thành lằn ngang, mặt phải bám địa y. */
function gioMai(v, x0, x1, hat) {
  for (let y = 0; y < v.h; y++)
    for (let x = x0; x < x1; x++) {
      if (!v.dac(x, y)) continue;
      const i = DA.indexOf(v.mau(x, y));
      if (i < 0) continue;
      const lan = Math.sin(y * 1.5 + Math.sin(x * 0.3 + hat));
      if (lan > 0.7 && i < 5) v.px(x, y, DA[i + 1]);
      else if (lan < -0.8 && i > 1) v.px(x, y, DA[i - 1]);
    }
}
function domDiaY(v, ds) {
  for (const [cx, cy, r] of ds)
    for (let y = Math.floor(cy - r); y <= cy + r; y++)
      for (let x = Math.floor(cx - r); x <= cx + r; x++) {
        const q = Math.hypot(x + 0.5 - cx, y + 0.5 - cy) / r + (bam(x, y, 141) - 0.5) * 0.3;
        if (q < 1 && v.dac(x, y) && v.mau(x, y) !== VIEN)
          v.px(x, y, q > 0.7 ? 0xb4a020 : q > 0.4 ? 0xdccc3c : 0xb4a020);
      }
}
function daLon(_m, d) {
  const v = new Tranh(32, 32);
  for (const [x, y, a, b, h] of [
    [
      [12, 13, 11, 12, 51],
      [22.6, 20, 9, 9.6, 53],
      [6, 25.6, 5.4, 5, 55],
    ],
    [
      [20.6, 14, 10.4, 12.6, 57],
      [9.6, 19, 9, 10, 59],
    ],
    [
      [15, 11.6, 14, 10.6, 61],
      [17, 22, 14.2, 8.8, 63],
    ],
  ][d])
    da(v, x, y, a, b, h, { n: 8 });
  gioMai(v, 0, 18, d);
  domDiaY(
    v,
    [
      [
        [24, 18, 3],
        [19, 8, 2.4],
      ],
      [
        [26, 12, 3],
        [23, 21, 2.2],
      ],
      [
        [24, 9, 2.6],
        [27, 21, 3],
      ],
    ][d],
  );
  dun(v, [20, 19, 18][d], 31, 12, 5);
  chanCo(v, [[2], [3], [4]][d], 31);
  return v;
}
function daDai(_m, d) {
  const v = new Tranh(32, 16);
  for (const [x, y, a, b, h] of [
    [
      [9.6, 7.6, 9, 7, 71],
      [23, 9.2, 8, 5.8, 73],
    ],
    [
      [25, 8, 6.4, 6.4, 75],
      [6.4, 8.6, 6, 6, 77],
      [15.6, 10, 6, 5, 79],
    ],
    [
      [17, 7.6, 11.6, 7, 81],
      [4.6, 11, 4.2, 4, 83],
    ],
  ][d])
    da(v, x, y, a, b, h);
  gioMai(v, 0, 32, d + 3);
  dun(v, [22, 21, 20][d], 15, 10, 3.4);
  chanCo(v, [[1], [10], [0]][d], 15);
  return v;
}
function daDung(_m, d) {
  const v = new Tranh(16, 32);
  if (d === 0) {
    // cột đá bị gió bào thắt eo
    lop(
      v,
      (t) => {
        for (let y = 2; y < 31; y++) {
          const w =
            5.4 - Math.sin(((y - 2) / 28) * Math.PI) * 2.6 + (y > 24 ? 1.4 : 0) - (y < 4 ? 2 : 0);
          for (let x = Math.ceil(7 - w); x < 7 + w + 1; x++)
            t.px(
              x,
              y,
              tong(
                DA,
                0.66 -
                  ((x - 7) / w) * 0.28 +
                  (y % 5 === 0 ? -0.2 : y % 5 === 1 ? 0.12 : 0) +
                  (bam(x >> 1, y, 91) - 0.5) * 0.12,
              ),
            );
        }
      },
      { sang: 0.72, khuat: 0.88 },
    );
  } else {
    da(v, 6.4, 11, 5.6, 10.6, 93);
    da(v, 9.6, 21, 5.6, 9.4, 95, { n: 8 });
    gioMai(v, 0, 9, 2);
  }
  domDiaY(v, d ? [[11, 18, 2.4]] : [[10, 9, 2]]);
  dun(v, 9, 31, 7, 4);
  chanCo(v, [0], 31);
  return v;
}
/** Vách trơ: phiến đá xếp lớp nghiêng, tuyết đọng trong khe. */
function vach(_m, d) {
  const v = new Tranh(32, 48);
  (d
    ? [
        [23, 5, 8.4],
        [9, 13, 8.6],
        [20, 25, 9],
      ]
    : [
        [9, 6, 8.6],
        [23, 12, 8.4],
        [13, 26, 9],
      ]
  ).forEach(([cx, y0, r], i) =>
    lop(
      v,
      (t) => {
        for (let y = y0; y < 47; y++)
          for (let x = Math.floor(cx - r); x <= cx + r; x++) {
            const a = (x + 0.5 - cx) / r;
            if (Math.abs(a) > 1 || y < y0 + (a + 1) * 1.6 + bam(x >> 2, i, 97) * 2) continue;
            const lopDa = (y + x * 0.3 + i * 3) % 7;
            const l =
              0.6 -
              a * 0.24 +
              (lopDa < 1 ? -0.3 : lopDa < 2 ? 0.16 : 0) +
              (bam(x >> 2, y >> 2, 99 + i) - 0.5) * 0.22;
            t.px(x, y, tong(DA, l));
          }
        for (let x = 0; x < 32; x++)
          for (let y = 1; y < 47; y++)
            if (t.dac(x, y) && !t.dac(x, y - 1) && bam(x >> 2, d, 103 + i) < 0.55) {
              t.px(x, y, TUYET[2]);
              if (t.dac(x, y + 1)) t.px(x, y + 1, TUYET[1]);
              break;
            }
      },
      { sang: 0.72, khuat: 0.88 },
    ),
  );
  domDiaY(v, [
    [d ? 25 : 27, 24, 2.6],
    [d ? 8 : 12, 34, 2.2],
  ]);
  dun(v, 16, 47, 16, 5);
  chanCo(v, [2, 9], 47);
  return v;
}
/** Hình từ bảng ký tự: chữ số = bậc trong dải màu `R`. */
function bang(v, H, R, x0, y0) {
  H.forEach((h, y) =>
    [...h].forEach((c, x) => {
      if (c !== ".") v.px(x + x0, y + y0, R[Number(c)]);
    }),
  );
}
const SO_THU = [
  ".22......22.....",
  ".2332..2332.....",
  "..23333332......",
  "..33333333......",
  "..30033002......",
  "..30033002...22.",
  "...3333321..2.2.",
  "....30032..2..1.",
  "....33321.2...1.",
  "....3132..2..1..",
  ".....22..12.1...",
];
const SUON_THU = [
  "....2...2...2...",
  "...3...3...3..2.",
  "..3...3...3..3..",
  "..3..3...3...3..",
  "..2..3...3..3...",
  "..2..2...2..2...",
  "..1..2...2..2...",
  "3333333333333332",
  "2121212121212121",
];
function xuong(_m, d) {
  const v = o16();
  lop(v, (t) => bang(t, d ? SUON_THU : SO_THU, XUONG, 0, d ? 5 : 3), { sang: 0.7, khuat: 0.85 });
  dun(v, d ? 9 : 5, 15, 7, 2);
  chanCo(v, d ? [1] : [1, 11], 15);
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
/** Đầu sói khắc chìm, sơn đỏ bạc màu trong nét khắc. */
const DAU_SOI = [
  "1......1",
  "11....11",
  "11111111",
  "10011001",
  "11111111",
  ".111111.",
  "..1001..",
  "...11...",
];
function cotSoi() {
  const v = new Tranh(16, 32);
  lop(v, (t) => {
    hop(t, 3, 5, 12, 29, DA, 151);
    for (const [x, y] of [
      [3, 5],
      [12, 5],
      [4, 5],
      [12, 6],
      [3, 6],
      [12, 17],
      [3, 23],
    ])
      t.s.set(x, y, 0, 0);
  });
  bang(v, DAU_SOI, [DA[5], MAU[1]], 4, 9);
  // ba vết cào dưới đầu sói
  for (const x of [5, 7, 9])
    for (let k = 0; k < 5; k++) {
      v.px(x + (k >> 1), 20 + k, DA[0]);
      v.px(x + 1 + (k >> 1), 20 + k, DA[5]);
    }
  domDiaY(v, [
    [11, 8, 2],
    [11, 26, 2.4],
  ]);
  dun(v, 9, 31, 7, 4);
  chanCo(v, [0], 31);
  return v;
}
/** Tượng sói ngồi hú, mõm hướng trời, đuôi cuộn chân. */
const SOI = [
  "............5...",
  "...........54...",
  "..........544...",
  ".........5443...",
  "...5....5443....",
  "...55..54433....",
  "....5555443.....",
  "....5555443.....",
  ".....5554433....",
  ".....5554443....",
  "....55554443....",
  "....55544443....",
  "...555444433....",
  "...5554443.33...",
  "..55544443.33...",
  "..5554443..33...",
  ".55444433..33...",
  ".54444333..33...",
  ".54443333..332..",
  "4.5444433.3332..",
];
function tuong() {
  const v = new Tranh(16, 32);
  lop(v, (t) => hop(t, 1, 25, 14, 30, DA, 161));
  lop(v, (t) => bang(t, SOI, DA, 0, 6), { sang: 0.7, khuat: 0.88 });
  v.px(8, 10, DA[0]);
  for (const x of [4, 7, 10]) v.px(x, 28, MAU[2]);
  domDiaY(v, [[11, 19, 1.8]]);
  dun(v, 10, 31, 6, 3);
  chanCo(v, [0], 31);
  return v;
}
/** Cổng ải: hai trụ đá thô, xà gỗ nứt, sọ sói treo giữa, cờ vải bạc bay sang phải. */
function cong() {
  const v = new Tranh(32, 32);
  // cờ bay phía sau trụ
  lop(v, (t) => {
    for (let k = 0; k < 13; k++)
      for (let j = 0; j < 6; j++) {
        if (k > 10 && (j + k) % 2) continue;
        const y = 9 + j + Math.round(Math.sin(k * 0.7) * 1.2);
        t.px(
          8 + k,
          y,
          j === 2 || j === 3 ? MAU[k % 5 === 0 ? 1 : 2] : NGA[k % 5 === 0 ? 1 : j < 2 ? 3 : 2],
        );
      }
  });
  for (const x of [2, 23])
    lop(v, (t) => {
      hop(t, x, 8, x + 6, 30, DA, 171 + x);
      for (const y of [14, 20, 25])
        for (let k = 0; k < 7; k++) t.px(x + k, y + (k > 3 ? 1 : 0), DA[1]);
    });
  lop(v, (t) => {
    hop(t, 0, 4, 31, 8, GO, 175);
    for (let x = 2; x < 30; x++) if (bam(x >> 2, 1, 177) < 0.5) t.px(x, 6, GO[0]);
  });
  for (const x of [3, 4, 26, 27]) for (let y = 3; y < 10; y++) v.px(x, y, CO[1][y % 2 ? 3 : 1]);
  lop(
    v,
    (t) => bang(t, ["2....2", "33..33", "333333", "303303", ".3332.", "..32.."], XUONG, 16, 3),
    { sang: 0.8, khuat: 0.9 },
  );
  dun(v, 8, 31, 9, 3);
  dun(v, 28, 31, 4, 3);
  chanCo(v, [0, 20], 31);
  return v;
}
/** Lều da thú: chóp da vá, cọc chéo ló đỉnh, cửa hé ánh lửa, khói tạt phải. */
function leu() {
  const v = new Tranh(32, 32);
  const DA_THU = [0x3c2618, 0x644430, 0x8c6a4e, 0xb08c68, 0xd4b48c, 0xf0dcb8];
  for (const [a, b, c, e] of [
    [12, 9, 18, 1],
    [20, 9, 13, 1],
    [16, 8, 16, 0],
  ])
    v.net(
      [
        [a, b],
        [c, e],
      ],
      GO[3],
    );
  v.vien(VIEN);
  lop(v, (t) => {
    for (let y = 6; y < 31; y++) {
      const p = (y - 6) / 24;
      const w = 2 + p * 12.4 + Math.sin(p * Math.PI) * -1.2;
      for (let x = Math.ceil(15.5 - w); x <= 15.5 + w; x++) {
        const a = (x - 15.5) / w;
        const tam = Math.floor((a + 1) * 2.5 + (y > 18 ? 0.5 : 0));
        const l =
          0.66 -
          a * 0.3 +
          (bam(tam, y > 18 ? 1 : 0, 181) - 0.5) * 0.3 +
          (bam(x, y, 183) - 0.5) * 0.1;
        t.px(x, y, tong(DA_THU, l));
      }
      // đường khâu
      for (const k of [-0.6, -0.2, 0.2, 0.6]) if (y % 3 === 0) t.px(15.5 + w * k, y, DA_THU[0]);
    }
    for (let x = 3; x < 29; x++) if (t.dac(x, 18)) t.px(x, 18, DA_THU[x % 3 ? 1 : 5]);
  });
  // cửa hé
  for (let y = 17; y < 31; y++) {
    const w = (y - 16) * 0.28;
    for (let x = Math.round(16 - w); x <= 16 + w; x++)
      v.px(x, y, y > 26 ? LUA[y > 28 ? 2 : 1] : y > 23 ? LUA[0] : 0x2c1410);
    v.px(15 - w, y, DA_THU[5]);
    v.px(17 + w, y, DA_THU[0]);
  }
  // cọc ghim
  for (const x of [1, 30]) {
    v.px(x, 29, GO[4]);
    v.px(x, 30, GO[2]);
  }
  bay(
    v,
    [
      [18, 3],
      [21, 2],
      [23, 1],
      [26, 2],
      [28, 0],
    ],
    [CO[2][3], CO[2][4]],
  );
  dun(v, 27, 31, 5, 2);
  chanCo(v, [0], 31);
  return v;
}
function duoc(_m, d) {
  const v = new Tranh(16, 32);
  lop(v, (t) => {
    hop(t, 4, 18, 9, 30, DA, 191);
    hop(t, 2, 28, 11, 30, DA, 193);
  });
  if (d)
    for (let y = 21; y < 25; y++)
      for (let x = 4; x < 10; x++) v.px(x, y, (x + y) % 3 ? CO[1][3] : CO[1][1]); // quấn thừng
  lop(v, (t) => {
    for (let y = 13; y < 19; y++) {
      const w = 5.6 - (y - 13) * 0.7;
      for (let x = Math.ceil(7 - w); x < 7 + w; x++)
        t.px(x, y, y === 13 ? GO[4] : tong(DA.slice(0, 4), 0.7 - ((x - 7) / w) * 0.4));
    }
  });
  // lửa bị gió kéo thành đuôi
  for (const [r, c] of [
    [1, 0],
    [0.76, 1],
    [0.5, 2],
    [0.26, 3],
  ])
    for (let y = 1; y < 14; y++) {
      const p = (14 - y) / 13;
      const w = 4.4 * r * (1 - p) ** 0.6;
      const cx = 7 + p * p * (d ? 7 : 5.4) + Math.sin(y * 0.9 + d) * 0.7;
      if (p > 0.3 + r * 0.7) continue;
      for (let x = Math.ceil(cx - w); x < cx + w; x++) if (v.s.inside(x, y)) v.px(x, y, LUA[c]);
    }
  bay(
    v,
    [
      [13, 6],
      [14, 2],
      [12, 10],
    ],
    [LUA[1], LUA[2]],
  );
  dun(v, 10, 31, 6, 3);
  chanCo(v, [0], 31);
  return v;
}

/** slug -> { dang, ve(màu, dáng) }. */
export const HINH = {
  ho_duong_gia: { dang: 2, ve: hoDuong },
  tung_lun_gio: { dang: 4, ve: tung },
  tao_gai_dai: { dang: 3, ve: taoGai },
  bach_duong_tro: { dang: 3, ve: bachDuong },
  lieu_suoi_can: { dang: 2, ve: lieu },
  man_dai_muon: { dang: 3, ve: man },
  cay_non_ven_duong: { dang: 3, ve: cayNon },
  moc_huyet_lang: { dang: 2, ve: mocHuyet },
  co_lang_kho: { dang: 3, ve: co },
  hoa_kho_trang_nga: { dang: 3, ve: hoaKho },
  bui_lang_kho: { dang: 3, ve: buiLang },
  nam_nau_dat: { dang: 2, ve: nam },
  dia_y_vang_da: { dang: 2, ve: diaY },
  lau_kho_suoi_can: { dang: 2, ve: lau },
  co_gai_tua_tua: { dang: 2, ve: coGai },
  manh_tuyet_thua: { dang: 2, ve: tuyetThua },
  thao_mau_lang: { dang: 2, ve: thaoMau },
  cuc_chuong_kho: {
    dang: 3,
    ve: (m, d) => (m < 2 ? cucDai(BAI_CUC[m], d, LA_BAI) : hoaChuong(BAI_CHUONG[m - 2], d, LA_BAI)),
  },
  co_bong_kho: {
    dang: 3,
    ve: (m, d) =>
      m === 0 ? coBong(CO[1], [CO[2][2], 0xffffff], d) : hoaLiTi(BAI_LI_TI[m - 1], d, LA_BAI),
  },
  da_xam_dat: { dang: 4, ve: daXam },
  da_ran_nut: { dang: 4, ve: daNut },
  da_cuoi_phu_co: { dang: 4, ve: daCuoi },
  da_tang_gio_lon: { dang: 3, ve: daLon },
  da_dai_gio_bao: { dang: 3, ve: daDai },
  da_dung_that_eo: { dang: 2, ve: daDung },
  vach_da_tro: { dang: 2, ve: vach },
  xuong_thu_trang: { dang: 2, ve: xuong },
  cot_da_dau_lang: { dang: 1, ve: cotSoi },
  tuong_lang_da: { dang: 1, ve: tuong },
  cong_so_soi: { dang: 1, ve: cong },
  leu_da_thu: { dang: 1, ve: leu },
  gia_duoc_ai: { dang: 2, ve: duoc },
};
export const CO_CAO = { so: 6, ve: coCao };
