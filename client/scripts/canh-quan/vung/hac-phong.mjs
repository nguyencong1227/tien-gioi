// Cảnh quan Hắc Phong Cốc vẽ RIÊNG từng loài (QUYET_DINH_M3 mục 96 điểm 5, mục 100): thung lũng gió biên ải, xám lạnh, chỉ đèn trạm và than huyết mộc còn ấm.
// `HINH[slug] = { dang, ve(màu, dáng) -> Tranh }`, `màu` theo cột `Biến thể` của docs/canh-quan/hac_phong.md; mọi điểm ảnh đặc hẳn (tờ không nhận bán trong suốt).
// Dấu riêng của vùng: GIÓ thổi từ trái sang phải, nên mọi cây, cỏ, cờ đều ngả về PHẢI. Vì vậy vùng này xuất `KHONG_LAT`: bộ rải không lật ngang khung nào.
import { coBong, cucDai, hoaChuong, hoaLiTi } from "../bai-hoa.mjs";
import { bam, tong, Tranh, tron } from "../net.mjs";
import { kho, khoiDa } from "./ho-lam-hai.mjs";

export const KHONG_LAT = true;

const VIEN = 0x14141a;
const NEN_TOI = 0x5b6f47; // bóng tiếp đất: tông tối của mặt cỏ, đặc
const GO = [0x1e1a1e, 0x382f2e, 0x584b44, 0x7e6f60, 0xa89a82];
const DA = [0x1c1c24, 0x34343e, 0x50505a, 0x74747c, 0x9c9ca2, 0xc8c8cc];
const BAC = [0x40484c, 0x626c6e, 0x8a9490, 0xb2bab2, 0xd6dad0, 0xf6f8f0];
const REU = [0x34442c, 0x4a5c3a, 0x687a4c, 0x8e9e68, 0xbcc694];
const UA = [0x4a3820, 0x6e5630, 0x967a48, 0xbea06a, 0xe4d09c];
const VANG = [0xe0a030, 0xffd878, 0xfff6cc];
const HUYET = [0x2c0c14, 0x561820, 0x8c2a2a, 0xc44a38, 0xf08050, 0xffd08c];
const XUONG = [0x6c6458, 0xa89c88, 0xdcd4c0, 0xfaf6ea];
const TRO = [
  [0x4a4458, 0x746c84, 0xa098b0, 0xc8c0d4, 0xe6e0ec, 0xffffff],
  [0x38284c, 0x5c4474, 0x8868a0, 0xb094c4, 0xd4c0e0, 0xf4ecfa],
];
const TUNG = [
  [0x101c18, 0x1c3026, 0x2c4a38, 0x44684a, 0x688a60, 0x98b080],
  [0x1e2c30, 0x304448, 0x4a6264, 0x6a8480, 0x94a89c, 0xc4d0bc],
  [0x2c2014, ...UA],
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
/** Chân cỏ mọc sát vật, ngọn ngả phải. */
function chanCo(v, ds, y0) {
  for (const x of ds) {
    v.px(x, y0, REU[1]);
    v.px(x + 1, y0, REU[2]);
    v.px(x + 1, y0 - 1, REU[2]);
    v.px(x + 2, y0 - 1, REU[3]);
    v.px(x + 3, y0 - 2, REU[4]);
    v.px(x + 3, y0, REU[1]);
  }
}
/** Mảnh vụn bị gió cuốn về bên phải (lá, cánh hoa, tàn than), chỉ vào chỗ trống. */
function cuon(v, ds, C) {
  ds.forEach(([x, y], i) => {
    for (let k = 0; k < 2; k++)
      if (v.s.inside(x + k, y) && !v.dac(x + k, y)) v.px(x + k, y, C[(i + k) % C.length]);
  });
}

// ------------------------------------------------------------------ CÂY
/** Lá cờ gió: tán kim dồn về phía khuất gió, mép trái dày tròn, đuôi phải xơ thành từng vệt ngang. */
function coGio(v, R, [x0, x1, y, h, len = 2], hat) {
  for (let x = x0; x <= x1; x++) {
    const t = (x + 0.5 - x0) / (x1 - x0 + 1);
    const day = y - t * t * len; // đáy bốc lên ở đuôi
    const cao = h * Math.min(1, t * 5 + 0.35) * (1 - t * 0.72) + (bam(x >> 1, y, hat) - 0.5) * 1.8;
    for (let yy = Math.round(day - cao); yy <= Math.round(day); yy++) {
      const vet = bam(yy, x >> 3, hat + 1);
      if (t > 0.62 && vet < (t - 0.62) * 1.9) continue;
      const k = (day - yy) / (h + 0.6);
      v.px(x, yy, tong(R, 0.12 + k * 0.74 - t * 0.1 + (bam(x >> 2, yy, hat + 2) - 0.5) * 0.3));
    }
  }
}
function tung(m, d) {
  const v = new Tranh(32, 48);
  const R = TUNG[m];
  const than = [
    [
      [8, 46, 2.8, 9, 34, 2.1],
      [9, 34, 2, 15, 20, 1.5],
      [15, 20, 1.4, 21, 8, 0.8],
      [10, 32, 0.9, 19, 28, 0.6],
    ],
    [
      [11, 46, 2.8, 7, 36, 2.1],
      [7, 36, 2, 10, 22, 1.6],
      [10, 22, 1.5, 19, 13, 0.9],
      [8, 32, 1, 18, 27, 0.6],
    ],
    [
      [7, 46, 2.6, 12, 36, 2],
      [12, 36, 1.9, 20, 27, 1.4],
      [20, 27, 1.3, 24, 17, 0.8],
      [13, 36, 0.9, 22, 35, 0.6],
    ],
    [
      [10, 46, 3, 10, 30, 2],
      [10, 30, 1.8, 14, 12, 1],
      [10, 36, 0.8, 4, 32, 0.5],
      [12, 24, 0.9, 20, 20, 0.6],
    ],
  ][d];
  const lop = [
    [
      [11, 27, 30, 5, 3],
      [10, 30, 22, 6, 4],
      [13, 31, 15, 6.4, 4],
      [16, 29, 9, 5.4, 3],
    ],
    [
      [9, 28, 28, 5, 3],
      [6, 26, 22, 5, 3],
      [8, 31, 16, 7, 4],
    ],
    [
      [13, 31, 36, 4, 2],
      [15, 31, 28, 5, 3],
      [16, 31, 20, 6.6, 4],
    ],
    [
      [9, 24, 31, 4, 3],
      [8, 28, 24, 5, 4],
      [9, 27, 17, 5, 3],
      [10, 26, 11, 6, 4],
    ],
  ][d];
  v.khoi(than, vo(GO, 3 + d), { dinh: 0.4, day: 2.4 });
  // mảnh cành gãy phía đón gió
  v.net(
    [
      [than[1][0], than[1][1] - 2],
      [than[1][0] - 4, than[1][1] - 4],
    ],
    GO[2],
  );
  v.vien(VIEN);
  lop.forEach((l, i) => coGio(v, R, l, 11 + d * 7 + i));
  v.vien(tron(R[0], VIEN, 0.5), { sang: 0.5, khuat: 0.75 });
  chanCo(
    v,
    [
      [1, 12],
      [4, 15],
      [2, 11],
      [5, 14],
    ][d],
    47,
  );
  bong(v, than[0][0] + 3, 46.4, 9, 1.6);
  return v;
}
function cayChet(m, d) {
  const v = new Tranh(32, 32);
  const R = m === 0 ? BAC : DA;
  const than = [
    [
      [9, 30, 2.8, 10, 19, 1.9],
      [10, 19, 1.7, 17, 9, 0.9],
      [17, 9, 0.9, 27, 4, 0.5],
      [16, 10, 0.8, 18, 2, 0.4],
      [10, 21, 1.1, 21, 17, 0.6],
      [21, 17, 0.6, 28, 13, 0.4],
      [9, 22, 0.8, 4, 17, 0.4],
    ],
    [
      [12, 30, 3, 9, 17, 2],
      [9, 17, 1.6, 12, 7, 0.9],
      [12, 7, 0.8, 21, 3, 0.4],
      [10, 14, 1, 22, 11, 0.6],
      [22, 11, 0.6, 29, 8, 0.4],
      [10, 22, 0.9, 19, 21, 0.4],
    ],
    [
      [8, 30, 3.4, 9, 22, 2.8],
      [9, 22, 2.2, 10, 15, 1.8],
      [11, 24, 1.3, 22, 16, 0.8],
      [22, 16, 0.7, 29, 15, 0.4],
      [20, 17, 0.7, 23, 9, 0.4],
    ],
  ][d];
  v.khoi(than, vo(R, 21 + d), { dinh: 0.4, day: 2.6 });
  // thớ nứt dọc thân
  for (let y = 18; y < 29; y++)
    if (v.dac(9 + (d === 1), y) && bam(y, d, 23) > 0.3) v.px(9 + (d === 1), y, R[m ? 0 : 1]);
  if (m === 1)
    for (const [x, y] of [
      [10, 25],
      [11, 24],
      [9, 27],
    ])
      if (v.dac(x, y)) v.px(x, y, HUYET[3]);
  v.vien(VIEN);
  chanCo(
    v,
    [
      [2, 13],
      [15, 4],
      [1, 14],
    ][d],
    31,
  );
  bong(v, 12, 30.4, 9, 1.4);
  return v;
}
/** Cổ bách chẻ đôi: nửa trái còn sống, nửa phải bị sét đánh cháy đen; khe nứt còn sáng than. */
function coBach(m, d) {
  const v = new Tranh(64, 64);
  const R = TUNG[m === 0 ? 0 : 1];
  const song = [
    [
      [25, 59, 7.4, 21, 44, 5.4],
      [21, 45, 5, 19, 28, 3.2],
      [19, 30, 2.6, 32, 16, 1.6],
      [20, 38, 2, 9, 30, 1.1],
      [20, 61, 3, 7, 62.6, 1],
    ],
    [
      [24, 59, 7.6, 25, 46, 5.4],
      [25, 46, 5, 17, 30, 3.2],
      [17, 31, 2.6, 27, 14, 1.6],
      [23, 41, 2, 33, 30, 1.2],
      [19, 61, 3, 5, 62.6, 1],
    ],
  ][d];
  const chay = [
    [
      [37, 59, 6.6, 42, 44, 4.6],
      [42, 45, 4, 47, 30, 2.4],
      [47, 31, 1.8, 58, 23, 0.7],
      [46, 34, 1.6, 45, 19, 0.6],
      [44, 40, 1.4, 57, 37, 0.6],
      [41, 61, 3, 55, 62.6, 1],
    ],
    [
      [37, 59, 6.6, 45, 46, 4.4],
      [45, 46, 3.8, 53, 36, 2.2],
      [53, 36, 1.7, 60, 26, 0.6],
      [48, 42, 1.6, 49, 24, 0.7],
      [49, 29, 0.9, 56, 20, 0.5],
      [41, 61, 3, 57, 62.6, 1],
    ],
  ][d];
  v.khoi(chay, vo(DA.slice(0, 4), 31 + d), { dinh: 0.8, day: 5 });
  v.vien(VIEN);
  v.khoi(
    song,
    (x, y, s) => {
      const ran = Math.sin(x * 1.4 + Math.sin(y * 0.24) * 2) > 0.7 ? -0.22 : 0;
      return tong(GO, s * 0.98 + ran + (bam(x, y >> 2, 33) - 0.5) * 0.14);
    },
    { dinh: 1, day: 6 },
  );
  v.vien(VIEN);
  // khe sét: chạy ngoằn ngoèo giữa hai nửa rồi leo lên nửa cháy
  const khe = [
    [
      [31, 61],
      [32, 55],
      [34, 50],
      [37, 47],
      [39, 41],
      [43, 36],
    ],
    [
      [31, 61],
      [31, 56],
      [35, 51],
      [40, 50],
      [44, 45],
      [48, 42],
    ],
  ][d];
  v.net(khe, HUYET[0]);
  v.net(
    khe.map(([x, y]) => [x + 1, y]),
    (i, t) => HUYET[(i + (t > 0.5 ? 1 : 0)) % 2 ? 4 : 3],
  );
  const lop = [
    [
      [4, 26, 33, 7, 3],
      [16, 46, 28, 8, 5],
      [8, 34, 24, 9, 4],
      [14, 50, 18, 9, 6],
      [20, 46, 11, 8, 5],
    ],
    [
      [22, 46, 33, 7, 4],
      [5, 32, 28, 9, 4],
      [12, 44, 21, 9, 5],
      [15, 47, 14, 9, 6],
    ],
  ][d];
  lop.forEach((l, i) => coGio(v, R, l, 41 + d * 9 + i));
  v.vien(tron(R[0], VIEN, 0.5), { sang: 0.5, khuat: 0.75 });
  cuon(
    v,
    [
      [52, 31],
      [57, 44],
      [60, 38],
      [50, 52],
    ],
    [HUYET[3], HUYET[4]],
  );
  chanCo(v, [3, 14, 44, 56], 63);
  bong(v, 32, 61.6, 26, 2.4);
  return v;
}
function cayGai(m, d) {
  const v = new Tranh(32, 32);
  const R = m === 0 ? TUNG[0] : [...HUYET.slice(0, 3), UA[1], UA[2], UA[3]];
  const canh = [
    [
      [12, 30, 1.8, 10, 21, 1.3],
      [10, 21, 1.1, 5, 13, 0.6],
      [10, 21, 1.1, 18, 13, 0.8],
      [18, 13, 0.8, 28, 11, 0.5],
      [15, 30, 1.6, 21, 21, 1],
      [21, 21, 0.9, 29, 19, 0.5],
      [16, 14, 0.7, 17, 6, 0.4],
    ],
    [
      [10, 30, 1.8, 14, 20, 1.3],
      [14, 20, 1.1, 9, 10, 0.6],
      [14, 20, 1.1, 24, 14, 0.8],
      [24, 14, 0.7, 29, 8, 0.4],
      [15, 24, 0.9, 27, 23, 0.5],
      [12, 14, 0.7, 19, 7, 0.4],
    ],
    [
      [8, 30, 1.6, 7, 18, 1],
      [16, 30, 1.7, 17, 18, 1.2],
      [7, 18, 0.8, 13, 9, 0.5],
      [17, 18, 1, 25, 10, 0.6],
      [17, 22, 0.8, 29, 20, 0.4],
    ],
  ][d];
  v.tan(
    [
      [
        [10, 17, 7, 6],
        [20, 17, 8, 6.4],
      ],
      [
        [12, 14, 7, 6.4],
        [21, 19, 7.4, 5.4],
      ],
      [
        [9, 18, 6, 7],
        [20, 16, 7.6, 6.4],
      ],
    ][d],
    R.slice(0, 3),
    { hat: 51 + d },
  );
  v.khoi(canh, vo(GO, 53 + d), { dinh: 0.3, day: 1.8 });
  v.tan(
    [
      [
        [6, 13.6, 4.4, 3.6],
        [26, 13, 4.6, 3.4],
        [16, 8.4, 5.6, 4],
        [23, 21.4, 5, 3.2],
      ],
      [
        [9, 10, 5, 3.8],
        [26.4, 10, 4.4, 3.8],
        [18, 8, 4.6, 3.4],
        [25, 22, 5, 3],
      ],
      [
        [12, 9.6, 5, 4],
        [24.6, 10.6, 5.6, 4],
        [6, 20, 4, 3.6],
        [26, 20, 4.4, 3],
      ],
    ][d],
    R,
    { hat: 55 + d, la: 2 },
  );
  v.vien(tron(R[0], VIEN, 0.6), { sang: 0.6, khuat: 0.8 });
  // gai nhọn nhạt màu thò ra khỏi tán
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2 + d;
    for (let r = 15; r > 4; r--) {
      const x = Math.round(16 + Math.cos(a) * r);
      const y = Math.round(15 + Math.sin(a) * r * 0.8);
      if (!v.dac(x, y)) continue;
      const gx = Math.round(Math.cos(a) * 1.4);
      const gy = Math.round(Math.sin(a) * 1.4);
      if (y + gy > 26) break;
      v.px(x, y, XUONG[1]);
      v.px(x + gx, y + gy, XUONG[2]);
      break;
    }
  }
  chanCo(
    v,
    [
      [4, 18],
      [3, 16],
      [1, 20],
    ][d],
    31,
  );
  bong(v, 14, 30.4, 9, 1.4);
  return v;
}
/** Tán hoa tro: hoa dày, bông trắng ở mặt sáng. */
function chumTro(v, cum, H, hat) {
  v.tan(cum, H, { hat, la: 2, sangThem: 0.08 });
  cum.forEach(([cx, cy, rx, ry], i) => {
    for (let k = 0; k < 3; k++) {
      const x = Math.round(cx + (bam(k, i, hat + 3) - 0.6) * rx * 1.3);
      const y = Math.round(cy + (bam(k, i, hat + 9) - 0.7) * ry * 1.2);
      for (const [a, b, c] of [
        [1, 0, 5],
        [-1, 0, 5],
        [0, -1, 5],
        [0, 1, 4],
        [0, 0, 1],
      ])
        if (v.dac(x + a, y + b)) v.px(x + a, y + b, H[c]);
    }
  });
}
function anhTro(m, d) {
  const v = new Tranh(32, 32);
  const H = TRO[m];
  v.khoi(
    [
      [
        [9, 30, 2, 10, 21, 1.5],
        [10, 21, 1.3, 17, 12, 0.9],
        [17, 13, 0.8, 26, 9, 0.5],
        [10, 22, 0.8, 5, 14, 0.5],
      ],
      [
        [12, 30, 2, 9, 20, 1.5],
        [9, 20, 1.3, 14, 9, 0.8],
        [10, 19, 1, 23, 14, 0.6],
      ],
      [
        [8, 30, 1.9, 13, 21, 1.4],
        [13, 21, 1.2, 22, 14, 0.8],
        [13, 21, 0.9, 11, 10, 0.6],
      ],
    ][d],
    vo(GO, 61 + d),
    { dinh: 0.4, day: 2 },
  );
  v.vien(VIEN);
  chumTro(
    v,
    [
      [
        [6.4, 13, 4.6, 3.8],
        [25, 10, 5.4, 4.2],
        [16, 8, 6.6, 5],
      ],
      [
        [23, 14, 6, 4.4],
        [9, 11.6, 5.4, 4.4],
        [17, 7, 6, 4.4],
      ],
      [
        [10.4, 9.4, 5.4, 4.6],
        [25, 15, 5, 3.8],
        [20, 9, 6, 4.8],
      ],
    ][d],
    H,
    63 + d * 4,
  );
  v.vien(tron(H[0], VIEN, 0.5), { sang: 0.5, khuat: 0.74 });
  cuon(
    v,
    [
      [22, 21],
      [28, 24],
      [18, 26],
      [25, 29],
      [29, 19],
      [14, 29],
    ],
    [H[4], H[3]],
  );
  bong(v, 12, 30.4, 8, 1.4);
  return v;
}
/** Liễu: mọi cành rủ bị gió kéo thành vòng cung sang phải. */
function lieu(m, d) {
  const v = new Tranh(32, 48);
  const R = m === 0 ? BAC : TUNG[1];
  const g = d ? 11 : 8;
  v.khoi(
    d
      ? [
          [11, 46, 2.8, 8, 32, 2],
          [8, 32, 1.8, 13, 13, 1.2],
        ]
      : [
          [8, 46, 2.8, 11, 30, 2],
          [11, 30, 1.8, 10, 12, 1.2],
        ],
    vo(GO, 71 + d),
    { dinh: 0.5, day: 2.4 },
  );
  v.vien(VIEN);
  for (const lop of [0, 1])
    for (let k = 0; k < 7; k++) {
      const n = bam(k, d, 73 + lop);
      const x0 = 2 + k * 2.7 + lop * 1.4;
      const y0 = 10 + Math.abs(x0 - 11) * 0.3;
      const dai = (lop ? 12 : 19) + n * 13;
      for (let i = 0; i < dai; i++) {
        const x = x0 + i * 0.18 + (i * i) / 74;
        const y = y0 + i - (i * i) / 110;
        if (y > 43 || x > 31) break;
        const b = 1 + lop + (i > dai - 5 ? 1 : 0);
        v.px(x, y, R[b + 1]);
        if (i % 4 === 0 && i > 3) v.px(x + 1, y, R[b + 2]);
      }
    }
  v.tan(
    [
      [7, 11, 5.6, 4.6],
      [18, 11.6, 6.6, 4],
      [12, 7, 7.6, 5],
    ],
    R,
    { hat: 77 + d, la: 2 },
  );
  v.vien(tron(R[0], VIEN, 0.4), { sang: 0.45, khuat: 0.65 });
  chanCo(v, [2, 15], 47);
  bong(v, g + 3, 46.4, 9, 1.6);
  return v;
}
function truc(m, d) {
  const v = new Tranh(32, 32);
  const T = m === 0 ? TUNG[2] : TUNG[1];
  const than = [
    [
      [5, 30, 19, 7, 0],
      [9, 31, 28, 11, 1],
      [3, 31, 12, 4, 1],
    ],
    [
      [8, 30, 26, 6, 0],
      [4, 31, 17, 3, 1],
      [12, 31, 30, 16, 1],
      [6, 31, 9, 9, 0],
    ],
  ][d];
  const chia = [];
  than.forEach(([x0, y0, x1, y1, sang], i) => {
    for (let y = y0; y >= y1; y--) {
      const t = (y0 - y) / (y0 - y1);
      const x = x0 + (x1 - x0) * t ** 1.8;
      const dot = (y + i * 3) % 7;
      const b = 2 + sang + (dot === 0 ? 1 : dot === 1 ? -1 : 0);
      v.px(x, y, T[Math.min(5, b + 1)]);
      if (t < 0.8) v.px(x + 1, y, T[b - 1]);
      if (t > 0.35 && dot === 1) chia.push([x, y, i]);
    }
    chia.push([x1, y1, i]);
  });
  v.vien(tron(T[0], VIEN, 0.4), { sang: 0.7 });
  // lá đều chĩa về phải, xoè trên dưới
  for (const [x, y, i] of chia)
    for (const [doc, dai, bb] of [
      [-0.25, 7, 3],
      [0.15, 8, 2],
      [0.55, 6, 1],
    ])
      for (let k = 1; k < dai; k++) {
        const b = bb + than[i][4];
        v.px(x + k, y + k * doc, T[Math.min(5, b + (k < 4 ? 1 : 0))]);
        if (k > 1 && k < dai - 2) v.px(x + k, y + k * doc + 1, T[b]);
      }
  chanCo(v, [1, 11], 31);
  bong(v, 9, 30.4, 8, 1.4);
  return v;
}
function tungNon(m, d) {
  const v = new Tranh(32, 32);
  const R = TUNG[m === 0 ? 1 : 2];
  v.khoi(
    [
      [
        [10, 30, 1.6, 12, 20, 1.1],
        [12, 20, 1, 19, 11, 0.6],
      ],
      [
        [9, 30, 1.6, 9, 21, 1.2],
        [9, 21, 1, 20, 17, 0.6],
      ],
      [
        [12, 30, 1.5, 10, 19, 1.1],
        [10, 19, 0.9, 14, 8, 0.6],
      ],
    ][d],
    vo(GO, 81 + d),
    { dinh: 0.3, day: 1.8 },
  );
  v.vien(VIEN);
  [
    [
      [10, 25, 22, 4, 2],
      [12, 28, 16, 4.4, 3],
      [15, 27, 11, 4, 2],
    ],
    [
      [8, 25, 24, 3.4, 2],
      [9, 30, 19, 5, 3],
    ],
    [
      [8, 22, 23, 4, 2],
      [8, 25, 17, 4.4, 3],
      [10, 23, 11, 4.4, 3],
    ],
  ][d].forEach((l, i) => coGio(v, R, l, 83 + d * 5 + i));
  v.vien(tron(R[0], VIEN, 0.5), { sang: 0.5, khuat: 0.75 });
  chanCo(
    v,
    [
      [3, 15],
      [3, 14],
      [5, 16],
    ][d],
    31,
  );
  bong(v, 13, 30.4, 7, 1.4);
  return v;
}
/** Huyết mộc: thân sẫm nứt hở ruột than, tán đỏ thưa, tàn than bay theo gió. */
function huyetMoc(m, d) {
  const v = new Tranh(32, 48);
  const R = m === 0 ? HUYET : [HUYET[1], 0x7a3440, 0xa85458, 0xd0847c, 0xeeb8a4, 0xffe8d8];
  const ong = [
    [
      [10, 46, 3, 9, 34, 2.2],
      [9, 34, 2, 16, 21, 1.4],
      [16, 21, 1.2, 25, 14, 0.8],
      [10, 31, 1.1, 4, 21, 0.6],
      [15, 23, 0.9, 13, 10, 0.6],
      [12, 46.6, 1.2, 20, 47, 0.6],
    ],
    [
      [8, 46, 3, 13, 35, 2.2],
      [13, 35, 2, 12, 20, 1.4],
      [12, 21, 1.1, 21, 9, 0.7],
      [13, 32, 1.1, 26, 24, 0.7],
      [6, 46.6, 1.2, 2, 47, 0.6],
    ],
  ][d];
  v.khoi(ong, vo(DA.slice(0, 5), 91 + d), { dinh: 0.4, day: 2.6 });
  v.vien(VIEN);
  const nut = [
    [
      [10, 45],
      [9, 40],
      [11, 36],
      [10, 33],
      [13, 27],
    ],
    [
      [8, 45],
      [11, 40],
      [12, 35],
      [13, 30],
      [12, 24],
    ],
  ][d];
  v.net(nut, (i, t) => HUYET[t > 0.6 ? 3 : 4 + (i % 2)]);
  v.tan(
    [
      [
        [5, 20, 4.6, 3.8],
        [25.4, 13.6, 5.8, 4.4],
        [13, 9.4, 6.4, 4.6],
        [20, 19, 4.6, 3],
      ],
      [
        [25.6, 23, 5.4, 4],
        [9, 18, 5.4, 4],
        [21, 9, 7, 5],
        [12, 11, 5, 3.8],
      ],
    ][d],
    R,
    { hat: 93 + d * 3, la: 2.2 },
  );
  v.vien(tron(R[0], VIEN, 0.5), { sang: 0.5, khuat: 0.75 });
  cuon(
    v,
    [
      [22, 28],
      [28, 33],
      [24, 38],
      [18, 32],
      [29, 27],
      [27, 43],
    ],
    [HUYET[4], HUYET[5]],
  );
  bong(v, 13, 46.4, 10, 1.6);
  return v;
}

// ------------------------------------------------------------------ THẢM (16 x 16)
const o16 = () => new Tranh(16, 16);
const CO = [REU, UA, BAC.slice(0, 5)];
/** Cỏ rạp: mọi lá bật gốc bên trái, uốn vòng rồi nằm dài sang phải. */
function co(m, d) {
  const v = o16();
  kho(
    v,
    [
      [
        [2, 13, 8, 7, -1.4, 2],
        [3, 14, 13, 8, -1.6, 3],
        [4, 14, 15, 11, -1, 2],
        [2, 14, 5, 5, -1, 1],
        [5, 15, 13, 14, 0, 1],
        [1, 12, 5, 9, -0.8, 3],
      ],
      [
        [1, 9, 8, 3, -1.4, 2],
        [2, 9, 11, 6, -1.2, 3],
        [6, 15, 12, 9, -1.2, 3],
        [7, 15, 15, 12, -1, 2],
        [6, 15, 8, 10, -0.8, 1],
        [2, 9, 7, 8, -0.4, 1],
        [5, 14, 9, 12, -0.4, 2],
      ],
      [
        [3, 15, 7, 9, -1, 2],
        [4, 15, 12, 11, -1.4, 3],
        [7, 8, 11, 2, -1, 2],
        [8, 8, 15, 4, -1.4, 3],
        [8, 8, 14, 7, 0, 1],
      ],
    ][d],
    CO[m],
  );
  return v;
}
/** Hoa tro: bông rủ, cánh bị gió kéo thành đuôi. */
function hoaTro(m, d) {
  const v = o16();
  const H = TRO[m];
  const B = [
    [
      [8, 5, 2],
      [13, 9, 6],
      [5, 9, 1],
    ],
    [
      [11, 4, 5],
      [6, 7, 2],
      [13, 11, 8],
    ],
    [
      [6, 4, 1],
      [12, 6, 6],
      [9, 11, 4],
    ],
  ][d];
  for (const [x, y, g] of B) {
    v.net(
      [
        [g, 15],
        [g + (x - g) * 0.4, y + 4],
        [x - 1, y + 1],
      ],
      REU[1],
    );
    v.px(g + 1, 14, REU[3]);
    v.px(g + 2, 13, REU[3]);
    v.px(g - 1, 14, REU[2]);
  }
  for (const [x, y] of B)
    for (const [a, b, c] of [
      [-1, -1, 4],
      [0, -1, 5],
      [1, -1, 4],
      [-1, 0, 4],
      [0, 0, 2],
      [1, 0, 3],
      [2, -1, 3],
      [2, 0, 3],
      [0, 1, 2],
      [1, 1, 1],
      [0, -2, 4],
    ])
      v.px(x + a, y + b, H[c]);
  return v;
}
function buiGai(m, d) {
  const v = o16();
  const R = m === 0 ? TUNG[0] : [...HUYET.slice(0, 3), UA[1], UA[2], UA[3]];
  v.tan(
    [
      [
        [5.4, 10.4, 4.6, 4],
        [11, 10.6, 4.4, 3.8],
        [8.6, 7.4, 4.8, 3.6],
      ],
      [
        [7, 10.4, 6, 4.2],
        [11, 8, 4, 3.4],
      ],
      [
        [4.6, 9.4, 4, 4.2],
        [11.4, 11, 4, 3.2],
      ],
    ][d],
    R,
    { hat: 101 + d, la: 2 },
  );
  v.vien(tron(R[0], VIEN, 0.6), { sang: 0.6, khuat: 0.8 });
  for (const [x, y, a, b] of [
    [
      [3, 6, -1, -1],
      [8, 3, 0, -1],
      [13, 7, 1, -1],
      [7, 9, 1, -1],
      [14, 12, 1, 0],
    ],
    [
      [2, 7, -1, -1],
      [7, 5, 0, -1],
      [12, 4, 1, -1],
      [9, 9, 1, -1],
    ],
    [
      [4, 4, 0, -1],
      [8, 9, 1, -1],
      [12, 7, 1, -1],
      [1, 9, -1, -1],
    ],
  ][d]) {
    v.px(x, y, XUONG[1]);
    v.px(x + a, y + b, XUONG[3]);
  }
  return v;
}
function lau(m, d) {
  const v = o16();
  const B = m === 0 ? [BAC[2], BAC[4], BAC[5]] : [UA[1], UA[2], UA[4]];
  const D = [
    [
      [2, 15, 8, 3],
      [4, 15, 12, 6],
      [3, 15, 4, 1],
    ],
    [
      [3, 15, 11, 2],
      [2, 15, 5, 4],
      [6, 15, 13, 8],
    ],
  ][d];
  kho(
    v,
    [
      ...D.map(([a, b, x, y]) => [a, b, x, y, -1, 2]),
      [3, 15, 11, 12, -1, 2],
      [5, 15, 14, 14, -0.6, 1],
    ],
    m === 0 ? REU : UA,
  );
  // bông lau bay ngang như cờ
  for (const [, , x, y] of D)
    for (let k = 0; k < 5; k++) {
      v.px(x + k - 1, y - 1 + (k >> 2), B[k < 3 ? 2 : 1]);
      v.px(x + k - 1, y + (k >> 2), B[k < 2 ? 1 : 0]);
    }
  return v;
}
function duongXi(m, d) {
  const v = o16();
  const R = m === 0 ? TUNG[0].slice(1) : REU;
  const [x0, y0] = d === 0 ? [5, 15] : [3, 14];
  for (const [x1, y1, u] of d === 0
    ? [
        [1, 7, 0.6],
        [15, 11, 2],
        [6, 2, 0.6],
        [13, 4, 1.4],
      ]
    : [
        [15, 13, 1.6],
        [14, 7, 1.8],
        [8, 2, 1],
      ])
    for (let i = 0; i <= 13; i++) {
      const t = i / 13;
      const x = x0 + (x1 - x0) * t;
      const y = y0 + (y1 - y0) * t - u * 4 * t * (1 - t);
      const l = Math.round(Math.min(3, (1 - t) * 4) * Math.min(1, t * 5));
      if (i % 2 === 0)
        for (let k = 1; k <= l; k++) {
          v.px(x - k * 0.5, y - k, R[3]);
          v.px(x + k * 0.6, y + k, R[1]);
        }
      v.px(x, y, R[t > 0.7 ? 4 : 2]);
    }
  return v;
}
function nam(m, d) {
  const v = o16();
  const M = m === 0 ? [HUYET[1], HUYET[2], HUYET[3]] : [GO[1], HUYET[2], UA[2]];
  for (const [cx, cy, r, h] of d === 0
    ? [
        [10.5, 6, 3.8, 8],
        [4.5, 10, 2.8, 5],
      ]
    : [
        [5.5, 7, 3.6, 8],
        [12, 10, 2.6, 5],
        [9, 12.6, 1.8, 3],
      ]) {
    for (let y = Math.floor(cy); y < cy + h && y < 16; y++) {
      v.px(cx - 1, y, XUONG[3]);
      v.px(cx, y, XUONG[2]);
      v.px(cx + 1, y, XUONG[0]);
    }
    for (let y = Math.floor(cy - r); y <= cy + 0.5; y++)
      for (let x = Math.floor(cx - r - 0.6); x <= cx + r + 0.6; x++) {
        const a = (x + 0.5 - cx) / (r + 0.6);
        const b = (y + 0.5 - cy - 0.6) / (r + 0.4);
        if (a * a + b * b < 1) v.px(x, y, M[a + b > 0.1 ? 0 : a + b > -0.75 ? 1 : 2]);
      }
    v.px(cx - 1, cy - r + 1.6, XUONG[3]);
    v.px(cx + 1.4, cy - 1.2, XUONG[2]);
  }
  v.vien(VIEN, { sang: 0.7 });
  return v;
}
function reuDa(m, d) {
  const v = o16();
  const R = m === 0 ? REU : UA;
  const C = [
    [
      [6, 10, 5.4, 3],
      [12, 7, 3, 2.2],
    ],
    [
      [9, 6, 5.4, 2.8],
      [4, 11.6, 3.2, 2],
      [11, 12.4, 3.6, 2],
    ],
  ][d];
  for (let y = 0; y < 16; y++)
    for (let x = 0; x < 16; x++)
      for (const [cx, cy, rx, ry] of C) {
        const q =
          ((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2 + (bam(x, y, 111) - 0.5) * 0.6;
        if (q < 1) v.px(x, y, tong(R, 0.72 - q * 0.5 - (y - cy) * 0.08 + bam(x, y, 113) * 0.2));
      }
  return v;
}
function duocThao(m, d) {
  const v = o16();
  const S = m === 0 ? [0x5cb488, 0xb4f0c8] : [TUNG[1][3], 0xb4f0c8];
  const D = [
    [
      [4, 15, 3, 6, 0, 2],
      [5, 15, 9, 3, -1, 2],
      [6, 15, 14, 7, -1.2, 1],
      [5, 15, 12, 12, -0.8, 1],
    ],
    [
      [4, 14, 6, 4, -0.6, 2],
      [5, 14, 12, 4, -1, 2],
      [6, 14, 14, 10, -1, 1],
    ],
  ][d];
  kho(v, D, m === 0 ? TUNG[0].slice(1) : TUNG[1]);
  for (const [, , x, y] of D) {
    v.px(x, y, 0xffffff);
    v.px(x - 1, y, S[1]);
    v.px(x + 1, y, S[1]);
    v.px(x, y - 1, S[1]);
    v.px(x, y + 1, S[0]);
  }
  return v;
}
function coCat(m, d) {
  const v = o16();
  kho(
    v,
    [
      [
        [4, 13, 6, 6, -0.8, 2],
        [5, 13, 12, 8, -1, 3],
        [6, 14, 14, 12, -0.8, 2],
      ],
      [
        [1, 9, 6, 4, -0.8, 3],
        [2, 9, 9, 8, -0.8, 2],
        [7, 15, 11, 9, -0.8, 2],
        [8, 15, 15, 12, -0.8, 3],
      ],
    ][d],
    m === 0 ? UA : BAC,
  );
  return v;
}
/** Xương thú: sọ sói và lồng sườn nửa vùi trong cỏ. */
function xuong(m, d) {
  const v = o16();
  const X = m === 0 ? XUONG : [XUONG[0], UA[2], UA[3], XUONG[2]];
  if (d === 0) {
    [
      "..s..s......",
      ".sxssxs.....",
      ".xggggxx....",
      "xgggggggxx..",
      "xgkkggggggxx",
      "xgkkggxggggk",
      ".xgggxsxgxgs",
      "..xxs..x.x..",
      "...sxxxxxs..",
    ].forEach((h, y) =>
      [...h].forEach((c, x) => {
        if (c !== ".") v.px(2 + x, 5 + y, { g: X[2], x: X[1], s: X[0], k: DA[0] }[c]);
      }),
    );
  } else {
    for (const [x, h] of [
      [3, 6],
      [6, 8],
      [9, 8],
      [12, 6],
    ])
      for (let i = 0; i < h; i++) {
        const u = Math.sin((i / h) * 2.4) * 2.4;
        v.px(x + u - 1, 13 - i, X[i > h - 3 ? 3 : 2]);
        v.px(x + u, 13 - i, X[0]);
      }
    for (let x = 1; x < 15; x++) v.px(x, 13 + (x % 3 === 0 ? 1 : 0), X[x % 3 ? 2 : 1]);
  }
  v.vien(VIEN, { sang: 0.6, khuat: 0.8 });
  chanCo(v, [d ? 11 : 0], 15);
  return v;
}
/** Sáu khóm cỏ cao (ô có luật chơi riêng): cao gần kín ô, cả khóm đổ về phải. */
function coCao(d) {
  const v = o16();
  const R = d % 2 ? UA : REU;
  const n = 15;
  for (let i = 0; i < n; i++) {
    const x = 1 + ((i * 7) % n) * 0.68;
    const h = 7 + bam(i, d, 121) * 7;
    const g = 15 - ((x - 6) / 6) ** 2 * 2;
    kho(v, [[x, g, Math.min(15, x + 3 + h * 0.34), g - h, -1.4, 1 + (i % 3)]], R);
  }
  if (d > 1)
    for (const [x, y] of [
      [
        [8, 2],
        [12, 6],
      ],
      [
        [6, 3],
        [11, 2],
      ],
      [[10, 1]],
      [
        [7, 1],
        [12, 4],
      ],
    ][d - 2])
      for (let k = 0; k < 4; k++) {
        v.px(x + k, y + (k >> 1), d < 4 ? BAC[4] : UA[4]);
        v.px(x + k, y + 1 + (k >> 1), d < 4 ? BAC[2] : UA[2]);
      }
  return v;
}

// Bãi cỏ trống: bốn loài dùng chung ở `bai-hoa.mjs`, gộp thành hai loại (trần 28 loại ở bậc Vừa), màu lạnh của vùng.
const LA_BAI = [REU[0], REU[1], REU[3]];
const BAI_CUC = [
  [TRO[0][2], TRO[0][4], 0xffffff, VANG[0]],
  [TRO[1][1], TRO[1][3], TRO[1][4], VANG[1]],
];
const BAI_CHUONG = [
  [TRO[1][0], TRO[1][1], TRO[1][2], TRO[1][4]],
  [TUNG[1][1], 0x4c6c94, 0x7c9cc0, 0xc0d4e8],
];
const BAI_LI_TI = [
  [TRO[0][3], 0xffffff],
  [HUYET[2], HUYET[4]],
];

// ------------------------------------------------------------------ ĐÁ + CẢNH
/** Khe nứt trên đá: nét đen, mép phải bắt sáng. */
function nut(v, pts) {
  const q = new Tranh(v.w, v.h);
  q.net(pts, 1);
  for (let y = 0; y < v.h; y++)
    for (let x = 0; x < v.w; x++)
      if (q.dac(x, y) && v.dac(x, y)) {
        v.px(x, y, DA[0]);
        if (v.dac(x + 1, y) && !q.dac(x + 1, y)) v.px(x + 1, y, DA[4]);
      }
}
const da = (v, cx, cy, rx, ry, hat, them = {}) => {
  khoiDa(v, { cx, cy, rx, ry, hat, R: DA, RR: REU, ...them });
  v.vien(VIEN, { sang: 0.72, khuat: 0.9 });
};
function daDen(_m, d) {
  const v = o16();
  if (d === 0) da(v, 8, 9, 7.6, 6.4, 3);
  else if (d === 1) {
    da(v, 10.4, 7.6, 5.6, 6.4, 5);
    da(v, 4.4, 11.4, 4, 3.8, 7);
  } else if (d === 2) {
    da(v, 6.4, 8.6, 6, 6.6, 9);
    da(v, 12.4, 12, 3.4, 3.2, 11);
  } else da(v, 8.4, 8.4, 7.2, 7, 13, { n: 6 });
  nut(
    v,
    [
      [
        [6, 3],
        [8, 7],
        [6, 10],
        [9, 14],
      ],
      [
        [11, 2],
        [9, 6],
        [12, 9],
        [10, 13],
      ],
      [
        [5, 3],
        [7, 7],
        [5, 11],
        [6, 14],
      ],
      [
        [11, 3],
        [8, 6],
        [10, 10],
        [6, 13],
      ],
    ][d],
  );
  chanCo(v, [[0], [11], [0, 10], [12]][d], 15);
  return v;
}
/** Đá gió mài: khối tròn, lằn ngang song song do cát quất, đầu phía phải vuốt nhọn. */
function gioMon(v, x, y, rx, ry, hat) {
  const r = ry * 0.86;
  v.khoi(
    [[x - rx + r, y + (ry - r), r, x + rx - r * 0.5, y + ry * 0.3, r * 0.5]],
    (a, b, s) => {
      const lan = Math.sin(b * 1.7 + Math.sin(a * 0.35 + hat) * 0.9);
      return tong(DA, s * 0.86 + 0.08 + (lan > 0.62 ? 0.16 : lan < -0.72 ? -0.2 : 0));
    },
    { dinh: 1, day: Math.max(2.4, r * 0.8) },
  );
  v.vien(VIEN, { sang: 0.7, khuat: 0.88 });
}
function daGio(_m, d) {
  const v = o16();
  for (const [x, y, rx, ry, h] of [
    [[8, 9, 7.4, 5.8, 1]],
    [
      [9.6, 6, 5.8, 4.4, 2],
      [6, 11.6, 5.4, 3.4, 5],
    ],
    [
      [6.6, 7.4, 6, 5.6, 3],
      [12, 12.4, 3.6, 2.6, 7],
    ],
    [[8, 9.6, 7.6, 5, 8]],
  ][d])
    gioMon(v, x, y, rx, ry, h);
  chanCo(v, [[11], [0], [0], [2, 11]][d], 15);
  return v;
}
function daCuoi(_m, d) {
  const v = o16();
  const D = [
    [
      [4.6, 5.6, 3.6, 3.2],
      [11.4, 5, 3.8, 3.4],
      [8, 10.4, 4.6, 3.6],
      [2.8, 12.4, 2.6, 2.4],
      [13.4, 12, 2.6, 2.6],
    ],
    [
      [8, 4.6, 4.4, 3.4],
      [3.8, 9.4, 3.6, 3.2],
      [11.6, 10, 4.2, 3.8],
      [6.6, 13, 3, 2.4],
    ],
    [
      [11.6, 4.6, 3.4, 3],
      [5.4, 6.6, 4.6, 4],
      [11.6, 11, 4, 3.6],
      [4.4, 13, 3, 2.4],
    ],
    [
      [4.4, 4.8, 3.4, 3],
      [11, 7, 4.6, 4.2],
      [4.6, 11, 4.2, 3.6],
      [11.6, 13.4, 3, 2.2],
    ],
  ][d];
  // mỗi viên vẽ và viền ở lớp riêng rồi mới chồng lên: viền chung nhiều lượt sẽ lấp đen mọi khe
  D.forEach(([x, y, a, b], i) => {
    const t = o16();
    da(t, x, y, a - 0.5, b - 0.5, 21 + d * 7 + i, { n: 6, vat: 0.3, reu: i === d ? 0.5 : 0 });
    for (let yy = 0; yy < 16; yy++)
      for (let xx = 0; xx < 16; xx++) if (t.dac(xx, yy)) v.px(xx, yy, t.mau(xx, yy));
  });
  return v;
}
function daLon(_m, d) {
  const v = new Tranh(32, 32);
  if (d === 0) {
    da(v, 20, 13, 11, 12, 41, { n: 8 });
    da(v, 10.6, 21, 10, 9.6, 43, { reu: 0.4 });
    da(v, 25.6, 26, 5.8, 5, 45);
    nut(v, [
      [20, 2],
      [18, 8],
      [22, 13],
      [20, 20],
    ]);
  } else if (d === 1) {
    // mỏm đá xếp phiến nghiêng theo gió
    da(v, 9, 22, 8.4, 9, 51);
    da(v, 16, 16, 9.6, 14.4, 53, { n: 8 });
    da(v, 24.4, 22.6, 7, 8.8, 55, { reu: 0.35 });
    nut(v, [
      [17, 3],
      [15, 9],
      [18, 15],
      [15, 22],
      [16, 28],
    ]);
  } else {
    da(v, 16, 13, 14.6, 11.6, 61, { n: 9, reu: 0.3 });
    da(v, 15.6, 23, 15, 8.6, 63, { n: 8 });
    nut(v, [
      [8, 17],
      [12, 22],
      [10, 27],
    ]);
    nut(v, [
      [22, 4],
      [20, 9],
      [24, 13],
    ]);
  }
  chanCo(
    v,
    [
      [0, 18, 28],
      [1, 27],
      [0, 14, 27],
    ][d],
    31,
  );
  return v;
}
function daDai(_m, d) {
  const v = new Tranh(32, 16);
  if (d === 0) {
    da(v, 22, 7.8, 9.4, 7, 71, { n: 8 });
    da(v, 8.4, 9.6, 8, 5.8, 73, { reu: 0.35 });
  } else if (d === 1) {
    gioMon(v, 14, 8.6, 13.6, 6.4, 4);
    da(v, 27, 11.6, 4.4, 3.8, 75);
  } else {
    da(v, 6.4, 8.4, 6, 6.6, 77);
    da(v, 26, 9.4, 5.6, 5.6, 79);
    da(v, 16, 10, 6.6, 5.2, 81, { reu: 0.4 });
  }
  if (d !== 1)
    nut(v, [
      [d ? 7 : 23, 3],
      [d ? 5 : 21, 7],
      [d ? 7 : 23, 12],
    ]);
  chanCo(
    v,
    [
      [0, 14, 28],
      [2, 20],
      [10, 20],
    ][d],
    15,
  );
  return v;
}
function daDung(_m, d) {
  const v = new Tranh(16, 32);
  if (d === 0) {
    da(v, 8, 14.6, 6.4, 14, 91, { n: 8 });
    da(v, 4, 27.4, 3.8, 3.8, 93);
    da(v, 12, 27.6, 3.8, 3.4, 95, { reu: 0.5 });
  } else {
    da(v, 10, 11, 5.4, 10.6, 97);
    da(v, 6.4, 20, 5.8, 10.6, 99, { n: 8 });
    da(v, 12, 27.6, 3.8, 3.6, 95);
  }
  nut(
    v,
    d
      ? [
          [8, 11],
          [6, 17],
          [8, 23],
        ]
      : [
          [9, 3],
          [7, 10],
          [10, 16],
          [8, 23],
        ],
  );
  chanCo(v, [0, 12], 31);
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
  hop(v, 1, 27, 14, 30, DA, 131);
  hop(v, 3, 10, 12, 27, DA.slice(1), 133);
  // mép trái và đỉnh bị gió gặm lõm
  for (const [x, y] of [
    [3, 10],
    [4, 10],
    [5, 10],
    [3, 11],
    [4, 11],
    [3, 12],
    [12, 10],
    [3, 17],
    [3, 18],
    [4, 18],
    [3, 19],
    [3, 24],
  ])
    v.s.set(x, y, 0, 0);
  for (let y = 14; y < 25; y += 2) {
    const n = 2 + Math.round(bam(y, 1, 135) * 3);
    for (let x = 6; x < 6 + n; x++) v.px(x, y, DA[2]);
    for (let x = 6; x < 5 + n; x++) v.px(x, y + 1, DA[5]);
  }
  nut(v, [
    [10, 11],
    [9, 15],
    [11, 19],
    [10, 23],
  ]);
  for (const [x, y] of [
    [4, 26],
    [5, 26],
    [2, 28],
    [6, 11],
    [7, 11],
  ])
    v.px(x, y, REU[(x + y) % 2 ? 2 : 3]);
  v.vien(VIEN);
  chanCo(v, [0, 11], 31);
  return v;
}
function den(_m, d) {
  const v = new Tranh(16, 32);
  hop(v, 3, 28, 12, 30, DA, 141);
  hop(v, 6, 18, 9, 28, DA, 143);
  hop(v, 3, 16, 12, 18, DA, 145);
  hop(v, 4, 9, 11, 16, DA);
  for (let y = 10; y < 16; y++) for (let x = 5; x < 11; x++) v.px(x, y, VANG[y < 11 ? 0 : 1]);
  // ngọn lửa ngả theo gió
  for (const [x, y] of [
    [7, 15],
    [8, 15],
    [7, 14],
    [8, 14],
    [8, 13],
    [9, 13],
    [9, 12],
    [10, 11],
  ])
    v.px(x, y, VANG[2]);
  for (let y = 10; y < 16; y++) v.px(d ? 7 : 5, y, DA[1]);
  for (let k = 0; k < 4; k++)
    for (let x = 6 - k * 1.5; x < 10 + k * 1.5; x++)
      v.px(x, 5 + k, tong(DA, 0.8 - k * 0.12 - x * 0.02));
  v.px(7, 4, DA[5]);
  v.px(8, 4, DA[3]);
  if (d === 1) {
    // dây vải bạc buộc cột, bay sang phải
    for (let k = 0; k < 6; k++) v.px(9 + k, 20 + Math.round(Math.sin(k * 1.1)), BAC[k % 2 ? 3 : 4]);
    for (let x = 6; x < 10; x++) v.px(x, 20, BAC[3]);
  }
  v.vien(VIEN);
  chanCo(v, [0, 11], 31);
  return v;
}
function truDuong() {
  const v = new Tranh(16, 32);
  hop(v, 2, 28, 13, 30, DA, 151);
  hop(v, 4, 7, 11, 28, DA.slice(1), 153);
  for (let k = 0; k < 3; k++) for (let x = 5 + k; x < 11 - k; x++) v.px(x, 6 - k, DA[k ? 5 : 4]);
  // mũi tên chỉ lên phương bắc
  for (const [x, y] of [
    [7, 11],
    [8, 11],
    [6, 12],
    [9, 12],
    [5, 13],
    [10, 13],
    [7, 12],
    [8, 12],
    [7, 13],
    [8, 13],
    [7, 14],
    [8, 14],
    [7, 15],
    [8, 15],
    [7, 16],
    [8, 16],
    [7, 17],
    [8, 17],
  ])
    v.px(x, y, HUYET[y < 13 ? 3 : 2]);
  for (let x = 4; x < 12; x++) {
    v.px(x, 21, BAC[4]);
    v.px(x, 22, BAC[2]);
  }
  for (let k = 0; k < 5; k++) v.px(11 + k, 22 + (k >> 1), BAC[k % 2 ? 3 : 4]);
  v.vien(VIEN);
  chanCo(v, [0, 11], 31);
  return v;
}
/** Cổng quan ải: hai trụ đá thô, thanh đá ngang, cờ xám bạc bay sang phải. */
function cong() {
  const v = new Tranh(32, 32);
  for (const x of [2, 23]) {
    hop(v, x - 1, 27, x + 7, 30, DA, 161 + x);
    hop(v, x, 18, x + 6, 27, DA.slice(1), 163 + x);
    hop(v, x + 1, 9, x + 6, 18, DA.slice(1), 165 + x);
  }
  hop(v, 0, 5, 31, 9, DA.slice(1), 167);
  for (const x of [0, 31]) v.s.set(x, 5, 0, 0);
  nut(v, [
    [13, 5],
    [15, 7],
    [14, 9],
  ]);
  nut(v, [
    [5, 12],
    [7, 16],
    [5, 21],
    [6, 25],
  ]);
  for (const x of [2, 3, 4, 19, 20, 26]) v.px(x, 5, REU[x % 2 ? 3 : 2]);
  // cờ hiệu treo thanh ngang, gió hất sang phải, đuôi rách
  for (let k = 0; k < 11; k++) {
    const xo = Math.round((k * k) / 30 + Math.sin(k * 0.8) * 0.6);
    for (let j = 0; j < 7; j++) {
      if (k > 8 && (j + k) % 3 === 0) continue;
      const nep = (j + (k >> 1)) % 4;
      v.px(
        11 + xo + j,
        10 + k,
        k === 3 || k === 4 ? HUYET[nep === 3 ? 1 : 2] : BAC[nep === 0 ? 4 : nep === 3 ? 1 : 3],
      );
    }
  }
  v.vien(VIEN);
  chanCo(v, [0, 9, 20, 28], 31);
  return v;
}
function kiem(_m, d) {
  const v = new Tranh(16, 32);
  const T = [BAC[1], BAC[3], BAC[5]];
  // kiếm còn chuôi hướng lên, lưỡi cắm nghiêng vào đất
  const dat = d === 0 ? [5, 29, 10, 9] : [11, 29, 7, 13];
  const [x0, y0, x1, y1] = dat;
  for (let y = y0; y >= y1; y--) {
    const t = (y0 - y) / (y0 - y1);
    const x = x0 + (x1 - x0) * t;
    const gi = y > 22 && bam(y, d, 171) > 0.35;
    v.px(x, y, gi ? HUYET[3] : T[2]);
    v.px(x + 1, y, gi ? HUYET[2] : T[1]);
    v.px(x + 2, y, T[0]);
  }
  if (d === 0) {
    for (let k = -3; k < 6; k++) {
      v.px(x1 + k, y1 - 1 + (k + 3) * 0.25, UA[3]);
      v.px(x1 + k, y1 + (k + 3) * 0.25, UA[1]);
    }
    for (let k = 1; k < 7; k++) {
      v.px(x1 + 1 + k * 0.25, y1 - 1 - k, k % 2 ? HUYET[2] : GO[2]);
      v.px(x1 + 2 + k * 0.25, y1 - 1 - k, k % 2 ? HUYET[1] : GO[1]);
    }
    v.px(x1 + 3, y1 - 8, UA[3]);
    v.px(x1 + 2, y1 - 8, UA[4]);
  } else {
    // gãy ngang thân: mặt gãy răng cưa, nửa kia nằm bên gốc
    v.px(x1, y1 - 1, T[2]);
    v.px(x1 + 2, y1 - 1, T[1]);
    v.px(x1 + 2, y1 - 2, T[2]);
    v.net(
      [
        [1, 28],
        [7, 26],
      ],
      T[1],
    );
    v.net(
      [
        [1, 29],
        [7, 27],
      ],
      T[0],
    );
  }
  v.vien(VIEN);
  da(v, x0 + 1, 29.4, 4.4, 2.2, 173 + d);
  chanCo(v, d === 0 ? [0, 9] : [4, 12], 31);
  return v;
}

/** slug -> { dang, ve(màu, dáng) }. */
export const HINH = {
  tung_nghieng_gio: { dang: 4, ve: tung },
  cay_chet_dung: { dang: 3, ve: cayChet },
  co_bach_che_doi: { dang: 2, ve: coBach },
  gai_sam: { dang: 3, ve: cayGai },
  anh_tro: { dang: 3, ve: anhTro },
  lieu_xam_ven_ho: { dang: 2, ve: lieu },
  truc_ua: { dang: 2, ve: truc },
  tung_non_coi: { dang: 3, ve: tungNon },
  huyet_moc_ma_da: { dang: 2, ve: huyetMoc },
  co_gio_rap: { dang: 3, ve: co },
  hoa_tro_nhat: { dang: 3, ve: hoaTro },
  bui_gai: { dang: 3, ve: buiGai },
  lau_tro_ven_ho: { dang: 2, ve: lau },
  duong_xi_sam: { dang: 2, ve: duongXi },
  nam_do_sam: { dang: 2, ve: nam },
  reu_xam_da: { dang: 2, ve: reuDa },
  duoc_thao_gio: { dang: 2, ve: duocThao },
  co_bai_cat: { dang: 2, ve: coCat },
  xuong_thu_cu: { dang: 2, ve: xuong },
  cuc_chuong_gio: {
    dang: 3,
    ve: (m, d) => (m < 2 ? cucDai(BAI_CUC[m], d, LA_BAI) : hoaChuong(BAI_CHUONG[m - 2], d, LA_BAI)),
  },
  co_bong_tro: {
    dang: 3,
    ve: (m, d) =>
      m === 0 ? coBong(UA, [BAC[2], BAC[5]], d) : hoaLiTi(BAI_LI_TI[m - 1], d, LA_BAI),
  },
  da_den_nut: { dang: 4, ve: daDen },
  da_gio_mon: { dang: 4, ve: daGio },
  da_cuoi_sam: { dang: 4, ve: daCuoi },
  da_tang_lon: { dang: 3, ve: daLon },
  da_dai_chan_coc: { dang: 3, ve: daDai },
  da_dung_don_gio: { dang: 2, ve: daDung },
  bia_mon_gio: { dang: 1, ve: bia },
  den_da_tram: { dang: 2, ve: den },
  tru_chi_duong: { dang: 1, ve: truDuong },
  cong_don_gio: { dang: 1, ve: cong },
  kiem_gay_cam_dat: { dang: 2, ve: kiem },
};
export const CO_CAO = { so: 6, ve: coCao };
