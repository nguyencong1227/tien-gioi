// Cảnh quan Lạc Hà Trấn vẽ RIÊNG từng loài (QUYET_DINH_M3 mục 96 điểm 5, mục 100): làng xuân ven sông Hà Thủy, nơi người mới bước vào game.
// `HINH[slug] = { dang, ve(màu, dáng) -> Tranh }`, `màu` theo cột `Biến thể` của docs/canh-quan/lac_ha.md; mọi điểm ảnh đặc hẳn (tờ không nhận bán trong suốt).
// Dấu riêng của vùng: đào nở thành từng CHÙM hở cành (`chumHoa`), đá sông TRÒN mòn nước (`cuoi`, khác đá vát của vùng khác), đồ làng tường vôi mái ngói xám.
import { coBong, cucDai, hoaChuong, hoaLiTi } from "../bai-hoa.mjs";
import { bam, tong, Tranh, tron } from "../net.mjs";
import { kho } from "./ho-lam-hai.mjs";

const GO = [0x2c1c1a, 0x4a322a, 0x70503c, 0x987454, 0xc49e76];
const REU = [0x2c4a24, 0x46702e, 0x6a983c, 0x98c058, 0xcce488];
const DA = [0x3a363a, 0x5c5856, 0x827c74, 0xa8a096, 0xcac2b4, 0xeae4d6];
const NGOI = [0x343842, 0x505662, 0x727a86, 0x98a2aa, 0xc2cacc];
const DO = [0x7c2424, 0xb83c30, 0xe4664c];
const NGOC = [0x245a4c, 0x36785e, 0x549c78, 0x84c098, 0xbce4c0]; // lá sen, dương xỉ ngọc, linh thảo
const VANG = [0xe0a030, 0xffd878, 0xfff6cc];
const NUOC = [0x5c94a4, 0x84b8c8, 0xa4d0d8]; // vũng nước nông dưới sen: mép khuất, mặt nước, ánh sáng
const NEN_TOI = 0x5c8244; // bóng tiếp đất: đốm lục sẫm, đặc
const VIEN = 0x1e1a1c;

const LA_TRON = [
  [
    [0, 0],
    [1, 0],
    [0, 1, 1],
  ],
  [
    [0, 0],
    [1, 0],
    [0, -1],
    [1, 1, 1],
  ],
  [
    [0, 0],
    [0, 1, 1],
  ],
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
const vo = (R, hat) => (x, y, s) => tong(R, s * 0.94 + (bam(x, y >> 2, hat) - 0.5) * 0.22);
/** Chân cỏ mọc sát vật. */
function chanCo(v, ds, y0) {
  for (const x of ds) {
    v.px(x, y0, REU[1]);
    v.px(x, y0 - 1, REU[2]);
    v.px(x + 1, y0, REU[2]);
    v.px(x + 2, y0 - 1, REU[3]);
    v.px(x + 2, y0, REU[1]);
  }
}
/** Đốm rời quanh gốc (cánh hoa, lá rụng), chỉ vào chỗ trống. */
function rung(v, ds, C) {
  ds.forEach(([x, y], i) => {
    if (!v.s.inside(x, y) || v.dac(x, y)) return;
    v.px(x, y, C[i % C.length]);
    if (i % 2 && v.s.inside(x + 1, y) && !v.dac(x + 1, y)) v.px(x + 1, y, C[(i + 1) % C.length]);
  });
}

// ------------------------------------------------------------------ CÂY
const DAO = [
  [0x7e3050, 0xb84e78, 0xe47ca0, 0xf6a6be, 0xfcd2de, 0xfff2f2],
  [0x8a7068, 0xb89e8e, 0xdcc8b2, 0xf2e6d2, 0xfcf8ec, 0xffffff],
  [0x601c38, 0x942c50, 0xc84670, 0xe86e90, 0xf6a6be, 0xfcd2de],
];
/** Chùm hoa: tán hoa dày, thêm bông năm cánh rõ nhuỵ ở mặt sáng. */
function chumHoa(v, cum, H, hat) {
  v.tan(cum, H, { hat, dauLa: LA_TRON, la: 2.1, sangThem: 0.1 });
  cum.forEach(([cx, cy, rx, ry], i) => {
    for (let k = 0; k < 3; k++) {
      const x = Math.round(cx + (bam(k, i, hat + 3) - 0.6) * rx * 1.3);
      const y = Math.round(cy + (bam(k, i, hat + 9) - 0.7) * ry * 1.2);
      if (!v.dac(x, y)) continue;
      for (const [a, b] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ])
        if (v.dac(x + a, y + b)) v.px(x + a, y + b, H[5]);
      v.px(x, y, H === DAO[1] ? VANG[0] : H[1]);
    }
  });
}
function dao(m, d) {
  const v = new Tranh(32, 48);
  const H = DAO[m];
  // thân đào già: gốc nghiêng, chẻ thấp, cành vươn ngang
  const ong = [
    [
      [14, 46, 2.6, 16, 36, 2],
      [16, 37, 1.8, 9, 27, 1.1],
      [16, 37, 1.7, 23, 25, 1.1],
      [10, 28, 0.9, 5, 21, 0.6],
      [18, 33, 0.9, 16, 18, 0.6],
      [12, 46.4, 1.2, 8, 47, 0.6],
      [16, 46.4, 1.2, 21, 47, 0.6],
    ],
    [
      [20, 46, 2.6, 15, 37, 2.1],
      [15, 37, 2, 18, 27, 1.4],
      [15.5, 36, 1.3, 6, 31, 0.8],
      [18, 27, 1.2, 25, 18, 0.8],
      [18, 28, 1, 11, 17, 0.7],
      [22, 46.4, 1.2, 26, 47, 0.6],
    ],
    [
      [11, 46, 2.6, 13, 38, 2],
      [13, 38, 1.9, 22, 31, 1.3],
      [22, 31, 1.2, 27, 24, 0.8],
      [13, 38, 1.4, 9, 24, 0.9],
      [10, 27, 0.8, 16, 17, 0.6],
      [9, 46.4, 1.2, 5, 47, 0.6],
    ],
  ][d];
  const sau = [
    [
      [16, 22, 8, 6],
      [24, 27, 5, 4],
    ],
    [
      [18, 20, 8, 6],
      [8, 27, 5, 4],
    ],
    [
      [18, 23, 7, 5],
      [8, 28, 4.6, 4],
    ],
  ][d];
  v.tan(sau, H.slice(0, 3), { hat: 5 + d, dauLa: LA_TRON });
  v.khoi(ong, vo(GO, 3 + d), { dinh: 0.4, day: 2.2 });
  v.vien(VIEN);
  const cum = [
    [
      [6.5, 23, 6, 4.8],
      [25, 22, 6.4, 5.2],
      [11, 13.5, 7, 5.6],
      [20.5, 12, 7, 5.8],
      [16, 6.5, 5.6, 4.6],
    ],
    [
      [6, 29, 5.4, 4],
      [9.5, 16, 7, 5.6],
      [25.5, 17, 6, 5.4],
      [17.5, 9.5, 7.6, 5.8],
    ],
    [
      [26, 24, 5.4, 5],
      [7, 22, 6, 5],
      [20, 15.5, 6.6, 5],
      [11.5, 11, 7.4, 6],
      [20, 7.4, 5, 4],
    ],
  ][d];
  chumHoa(v, cum, H, 21 + d * 5);
  v.vien(tron(H[0], VIEN, 0.45), { sang: 0.5, khuat: 0.72 });
  rung(
    v,
    [
      [3, 45],
      [27, 44],
      [24, 46],
      [6, 43],
      [29, 47],
      [10, 45],
      [22, 42],
    ],
    [H[3], H[4]],
  );
  bong(v, [15, 19, 12][d], 46.4, 9, 1.6);
  return v;
}

const HOE = [
  [0x1c3a26, 0x2c5a30, 0x447c3a, 0x68a048, 0x98c460, 0xd0e690],
  [0x2e4e24, 0x4a7830, 0x70a03c, 0x9cc44e, 0xc8e070, 0xf0f6a8],
];
function hoe(m, d) {
  const v = new Tranh(32, 48);
  const R = HOE[m];
  const ong = [
    [
      [16, 46, 3, 15.6, 32, 2.2],
      [15.6, 34, 1.6, 7, 25, 0.9],
      [15.8, 33, 1.6, 24, 23, 0.9],
      [13, 46.6, 1.2, 9, 47.2, 0.6],
      [19, 46.6, 1.2, 23, 47.2, 0.6],
    ],
    [
      [17, 46, 2.8, 15, 30, 2],
      [15, 31, 1.5, 20, 16, 1],
      [15.4, 35, 1.2, 24, 30, 0.8],
      [20, 46.6, 1.2, 24, 47.2, 0.6],
    ],
    [
      [11, 46, 2.4, 9, 30, 1.6],
      [16, 46, 2.4, 22, 28, 1.6],
      [13.5, 46.4, 2.6, 13.6, 45, 2.4],
      [9, 32, 1, 5, 24, 0.7],
    ],
    [
      [13, 46, 3, 17, 34, 2.2],
      [17, 34, 2, 19, 20, 1.3],
      [16.6, 35, 1.3, 8, 28, 0.8],
      [10, 46.6, 1.2, 6, 47.2, 0.6],
    ],
  ][d];
  const nen = [[[16, 24, 11, 7]], [[16, 22, 9, 9]], [[15, 25, 11, 6]], [[18, 23, 9, 8]]][d];
  const cum = [
    [
      [7, 24, 6.4, 5.4],
      [25, 23.5, 6.4, 5.6],
      [16, 20, 9.6, 7.4],
      [11, 12, 7.4, 6.4],
      [20.5, 10.5, 7.6, 6.6],
    ],
    [
      [23.5, 28, 6, 4.4],
      [9, 24, 7, 5.6],
      [20, 19, 7.6, 6.2],
      [11.5, 13.5, 6.6, 5.6],
      [18, 6.8, 6.2, 5.4],
    ],
    [
      [7, 26, 6.4, 5],
      [24.5, 24, 6.6, 6],
      [14.5, 20.5, 7, 5.6],
      [8.5, 16, 6.4, 5.6],
      [20.5, 13, 7.6, 6.6],
    ],
    [
      [7.5, 27.4, 6, 4.4],
      [25.5, 22, 5.8, 5.6],
      [14, 19, 7.6, 6],
      [21, 11.6, 7.2, 6.4],
      [13, 9, 5.4, 4.6],
    ],
  ][d];
  v.tan(nen, R.slice(0, 2), { hat: 31 + d });
  v.khoi(ong, vo(GO, 31 + d), { dinh: 0.5, day: 2.6 });
  v.vien(VIEN);
  v.tan(cum, R, { hat: 41 + d * 3, la: 2.3 });
  // hòe non trổ chùm hoa ngà rủ dưới tán
  if (m === 1)
    cum.forEach(([cx, cy, rx, ry], i) => {
      for (const s of [-0.5, 0.35]) {
        const x = Math.round(cx + rx * s + bam(i, d, 47));
        const y = Math.round(cy + ry * 0.3 + bam(i, d, 49) * 2);
        for (const [a, b, c] of [
          [0, 0, DAO[1][4]],
          [1, 0, DAO[1][3]],
          [0, 1, DAO[1][3]],
          [1, 1, DAO[1][2]],
          [0, 2, DAO[1][3]],
        ])
          if (v.dac(x + a, y + b)) v.px(x + a, y + b, c);
      }
    });
  v.vien(tron(R[0], VIEN, 0.5), { sang: 0.5, khuat: 0.75 });
  bong(v, 16, 46.4, 11, 1.6);
  return v;
}

const HOE_CO = [HOE[0], [0x4e3a14, 0x7c5c1c, 0xb08a28, 0xdab43c, 0xf4da70, 0xfff6b8]];
/** Cổ hòe đầu trấn: thân bốn người ôm, dải vải đỏ và thẻ gỗ dân trấn treo cầu an. */
function coHoe(m, d) {
  const v = new Tranh(64, 64);
  const R = HOE_CO[m];
  // dáng 0: một thân lớn, tán tròn đều; dáng 1: thân chẻ đôi từ gốc có hốc, tán lệch hai tầng, hở trời ở giữa
  const sau = [
    [
      [32, 30, 22, 11],
      [14, 33, 9, 6],
      [51, 31, 9, 6],
    ],
    [
      [18, 26, 13, 9],
      [48, 34, 11, 7],
    ],
  ][d];
  const than = [
    [
      [31, 58, 8, 32, 42, 6],
      [32, 43, 5, 17, 29, 2.6],
      [33, 42, 4.6, 48, 27, 2.4],
      [32, 42, 4, 31, 22, 2.4],
      [19, 31, 1.8, 9, 28, 1.1],
      [25, 60, 3.4, 13, 62.4, 1],
      [38, 60, 3.4, 51, 62.4, 1],
      [31, 61, 3.4, 30, 63, 2],
    ],
    [
      [32, 59, 8.6, 31, 49, 7],
      [28, 50, 5.4, 19, 28, 3],
      [36, 50, 4.6, 48, 34, 2.6],
      [19, 30, 2.4, 27, 14, 1.6],
      [21, 34, 2, 7, 27, 1.1],
      [46, 37, 2, 57, 30, 1],
      [25, 61, 3.2, 10, 62.6, 1],
      [39, 61, 3.2, 55, 62.6, 1],
    ],
  ][d];
  const cum = [
    [
      [10, 27, 9, 7],
      [54, 26, 9, 7.4],
      [21, 30, 8, 5],
      [44, 30, 8, 5],
      [18, 17, 12, 9],
      [46, 16, 12, 9.4],
      [32, 22, 11, 7],
      [31, 10, 13, 9],
    ],
    [
      [8, 27, 7.4, 6],
      [28, 28, 8, 5.4],
      [55, 32, 8, 6],
      [42, 35, 7, 4.6],
      [49, 26, 9, 6],
      [13, 18, 11, 8],
      [36, 17, 10, 7],
      [24, 9.4, 13, 8.4],
    ],
  ][d];
  v.tan(sau, R.slice(0, 2), { hat: 51 });
  v.khoi(
    than,
    (x, y, s) => {
      const ran = Math.sin(x * 1.5 + Math.sin(y * 0.22) * 2.2) > 0.72 ? -0.2 : 0;
      const reu = s > 0.4 && Math.sin(x * 0.5 + y * 0.3) + Math.sin(x * 0.2 - y * 0.4) > 1.15;
      return tong(reu ? REU : GO, s * 0.95 + ran + (bam(x, y >> 2, 53) - 0.5) * 0.14);
    },
    { dinh: 1.2, day: 6 },
  );
  if (d === 1)
    for (let y = 53; y < 60; y++)
      for (let x = 28; x < 34; x++) {
        const q = ((x + 0.5 - 31) / 2.8) ** 2 + ((y + 0.5 - 56.4) / 3.4) ** 2;
        if (q < 1) v.px(x, y, q > 0.6 && x < 31 ? GO[4] : GO[0]);
      }
  v.vien(VIEN);
  v.tan(cum, R, { hat: 55 + d * 7, la: 2.5 });
  v.vien(tron(R[0], VIEN, 0.5), { sang: 0.5, khuat: 0.75 });
  // dải vải đỏ quấn thân, hai đuôi bay
  const yv = [48, 49][d];
  for (let x = 21; x < 44; x++) {
    const y = yv - Math.round(((x - 32) / 10) ** 2 * 1.6);
    if (!v.dac(x, y)) continue;
    v.px(x, y, DO[x < 30 ? 2 : 1]);
    v.px(x, y + 1, DO[x < 34 ? 1 : 0]);
  }
  const duoi = [30, 37][d];
  for (let k = 0; k < 8; k++) {
    v.px(duoi + (k >> 2), yv + 2 + k, DO[2]);
    v.px(duoi + 1 + (k >> 2), yv + 2 + k, DO[1]);
    if (k < 6) v.px(duoi + 3 + (k >> 1), yv + 2 + k, DO[1]);
  }
  // thẻ gỗ treo dưới cành
  for (const [x, y] of [
    [
      [12, 35],
      [19, 38],
      [45, 37],
      [52, 34],
    ],
    [
      [7, 34],
      [13, 36],
      [51, 40],
      [58, 39],
    ],
  ][d]) {
    for (let k = -3; k < 0; k++) v.px(x, y + k, DO[1]);
    for (let k = 0; k < 4; k++) {
      v.px(x, y + k, k === 3 ? GO[2] : GO[4]);
      v.px(x + 1, y + k, k === 3 ? GO[1] : GO[3]);
    }
  }
  chanCo(v, [8, 18, 40, 52], 63);
  bong(v, 32, 61.6, 25, 2.4);
  return v;
}

const TUNG = [
  [0x142c2a, 0x20443a, 0x32604a, 0x4e805a, 0x78a470, 0xacc890],
  [0x22343e, 0x344e56, 0x4e6e72, 0x70908c, 0x9cb4a6, 0xccd8c4],
];
/** Tùng núi: thân vặn, tán dẹt từng lớp như mây tầng. */
function tung(m, d) {
  const v = new Tranh(32, 48);
  const R = TUNG[m];
  const than = [
    [
      [18, 46, 2.6, 13, 34, 1.9],
      [13, 34, 1.8, 19, 21, 1.4],
      [19, 21, 1.3, 15, 8, 0.8],
      [14, 32, 0.9, 5, 28, 0.6],
      [18, 24, 0.9, 27, 20, 0.6],
    ],
    [
      [13, 46, 2.6, 16, 36, 2],
      [16, 36, 1.8, 14, 22, 1.4],
      [14, 22, 1.2, 19, 9, 0.8],
      [16, 35, 1, 27, 30, 0.6],
      [14, 25, 0.9, 5, 20, 0.6],
    ],
    [
      [9, 46, 2.6, 13, 35, 2],
      [13, 35, 1.8, 22, 25, 1.4],
      [22, 25, 1.2, 25, 14, 0.8],
      [14, 33, 0.9, 6, 26, 0.6],
    ],
  ][d];
  const lop = [
    [
      [6, 28, 6, 2.6],
      [26, 20, 5.6, 2.8],
      [11, 16, 7, 3],
      [16, 7.6, 7.4, 3.6],
    ],
    [
      [26, 30, 5.6, 2.6],
      [6.4, 20, 6, 2.8],
      [21, 17, 7, 3],
      [18, 8, 7, 3.8],
    ],
    [
      [6, 26, 5.6, 2.8],
      [16, 22, 6.4, 2.8],
      [26, 19, 5.4, 2.8],
      [23, 10, 7.4, 4],
    ],
  ][d];
  v.khoi(than, vo(GO, 61 + d), { dinh: 0.4, day: 2.2 });
  v.vien(VIEN);
  for (const [cx, cy, rx, ry] of lop) {
    // đáy lớp tối phẳng, mặt trên vồng sáng, mép lá kim lởm chởm
    for (let x = Math.ceil(cx - rx); x <= cx + rx; x++) {
      const t = (x + 0.5 - cx) / rx;
      const cao = ry * Math.sqrt(Math.max(0, 1 - t * t)) + bam(x, cy, 63) * 1.2;
      const dayL = cy + 1 + (bam(x, cy, 65) > 0.6 ? 1 : 0);
      for (let y = Math.round(cy - cao); y <= dayL; y++) {
        const k = (dayL - y) / (cao + 1.6);
        v.px(x, y, tong(R, k * 0.86 - t * 0.12 + (bam(x, y, 67) - 0.5) * 0.24));
      }
    }
  }
  v.vien(tron(R[0], VIEN, 0.5), { sang: 0.55, khuat: 0.78 });
  bong(v, [17, 13, 10][d], 46.4, 9, 1.6);
  return v;
}

const TRUC = [
  [0x24482a, 0x3a6c34, 0x5c9440, 0x8cbc54, 0xbcdc7c, 0xecf8b8],
  [0x5a5424, 0x84782c, 0xb09e40, 0xd4c25c, 0xeee08c, 0xfff8c8],
];
function truc(m, d) {
  const v = new Tranh(32, 48);
  const T = TRUC[m];
  const than = [
    [
      [6, 46, 3, 17, 0],
      [25, 46, 29, 14, 0],
      [16, 47, 21, 7, 1],
      [11, 47, 9, 4, 1],
      [21, 47, 27, 23, 1],
    ],
    [
      [22, 46, 14, 14, 0],
      [9, 46, 2, 20, 0],
      [17, 47, 6, 6, 1],
      [25, 47, 23, 5, 1],
    ],
  ][d];
  const chia = [];
  than.forEach(([x0, y0, x1, y1, sang], i) => {
    for (let y = y0; y >= y1; y--) {
      const t = (y0 - y) / (y0 - y1);
      const x = x0 + (x1 - x0) * t * t;
      const dot = (y + i * 3) % 8;
      const b = 2 + sang + (dot === 0 ? 1 : dot === 1 ? -1 : 0);
      v.px(x, y, T[Math.min(5, b + 1)]);
      if (t < 0.85) v.px(x + 1, y, T[b - 1]);
      if (t > 0.4 && dot === 1) chia.push([x, y, i]);
    }
    chia.push([x1, y1 + 1, i]);
  });
  v.vien(tron(T[0], VIEN, 0.4), { sang: 0.7 });
  for (const [x, y, i] of chia) {
    const h = bam(Math.round(x), y, i) > 0.5 ? 1 : -1;
    const b = than[i][4] ? 3 : 1;
    for (const [hh, doc, dai, bb] of [
      [h, 0.45, 7, b],
      [-h, 0.7, 6, b - 1],
      [h, -0.2, 5, b + 1],
      [-h, 1.3, 5, b],
    ])
      for (let k = 1; k < dai; k++) {
        const yy = y + k * doc + (k * k) / 26;
        v.px(x + hh * k, yy, T[Math.min(5, bb + (k < 4 ? 1 : 0))]);
        if (k > 1 && k < dai - 1) v.px(x + hh * k, yy + 1, T[bb]);
      }
  }
  chanCo(v, [3, 13, 22, 28], 47);
  bong(v, 16, 46.6, 12, 1.5);
  return v;
}

const LIEU = [[0x34542a, 0x527c38, 0x78a44c, 0xa2c868, 0xcce494, 0xf0f8cc], TRUC[1]];
function lieu(m, d) {
  const v = new Tranh(32, 48);
  const R = LIEU[m];
  const g = d === 0 ? 14 : 19;
  v.tan([[16, 14, 12, 8]], R.slice(0, 2), { hat: 81 });
  v.khoi(
    d === 0
      ? [
          [13, 46, 2.8, 17, 30, 2],
          [17, 30, 1.9, 13, 13, 1.2],
          [17, 28, 1.2, 25, 15, 0.8],
        ]
      : [
          [20, 46, 2.8, 14, 31, 2],
          [14, 31, 1.8, 19, 13, 1.2],
          [14, 30, 1.2, 6, 17, 0.8],
        ],
    vo(GO, 83 + d),
    { dinh: 0.5, day: 2.4 },
  );
  v.vien(VIEN);
  v.tan(
    [
      [7.5, 13, 6.6, 5],
      [24.5, 13, 6.6, 5],
      [16, 8, 9.6, 6],
    ],
    R,
    { hat: 85 + d, la: 2 },
  );
  // cành rủ: từng nhánh có lá so le hai bên, dài ngắn khác nhau, hở ở giữa cho thấy thân
  for (const lop of [0, 1])
    for (let k = 0; k < 11; k++) {
      const x = 1 + k * 3 + lop;
      const n = bam(k, d, 87 + lop);
      if (Math.abs(x - g - 1) < 4 && lop) continue;
      const y0 = 10 + Math.abs(x - 16) * 0.3;
      const dai = (Math.abs(x - g) < 5 ? 9 : 19) + n * 11;
      for (let i = 0; i < dai; i++) {
        const xx = x + Math.round(Math.sin(i * 0.14 + k) * 1.1);
        const y = y0 + i;
        if (y > 44) break;
        const b = 1 + lop + (i > dai - 5 ? 1 : 0);
        v.px(xx, y, R[b + 1]);
        if (i % 3 === 0 && i > 2) v.px(xx - 1, y + 1, R[b + 2]);
        if (i % 3 === 1 && i > 2) v.px(xx + 1, y + 1, R[b]);
      }
    }
  v.vien(tron(R[0], VIEN, 0.35), { sang: 0.4, khuat: 0.6 });
  bong(v, g, 46.4, 9, 1.6);
  return v;
}

function daoNon(m, d) {
  const v = new Tranh(32, 32);
  const L = HOE[1];
  const H = DAO[0];
  const ong = [
    [
      [16, 30, 1.3, 15, 18, 0.9],
      [15, 22, 0.8, 9, 14, 0.5],
      [15, 20, 0.8, 21, 11, 0.5],
    ],
    [
      [14, 30, 1.3, 17, 19, 0.9],
      [17, 22, 0.8, 24, 16, 0.5],
      [17, 19, 0.8, 13, 9, 0.5],
    ],
    [
      [11, 30, 1.2, 9, 16, 0.8],
      [19, 30, 1.2, 22, 13, 0.8],
    ],
  ][d];
  v.khoi(ong, vo(GO, 91 + d), { dinh: 0.3, day: 1.6 });
  if (d < 2) {
    // cọc tre chống, buộc dây rơm
    v.net(
      [
        [d ? 9 : 22, 30],
        [d ? 16 : 16, 20],
      ],
      GO[4],
    );
    v.px(16, 22, VANG[0]);
    v.px(15, 22, VANG[1]);
  }
  v.vien(VIEN);
  const cum = [
    [
      [8.5, 13, 4.6, 3.8],
      [21.5, 11, 5.4, 4.4],
      [15, 7, 5, 4],
    ],
    [
      [24, 14.6, 4.8, 3.8],
      [13, 9.4, 5.8, 4.8],
      [19.6, 7, 4, 3.4],
    ],
    [
      [9, 13.6, 5.4, 5],
      [22.4, 11, 5.6, 5.6],
    ],
  ][d];
  if (m === 0) chumHoa(v, cum, H, 95 + d);
  else {
    v.tan(cum, L, { hat: 97 + d, la: 2.1, dauLa: LA_TRON });
    for (const [cx, cy] of cum)
      for (const [a, b] of [
        [-2, -1],
        [2, 1],
        [0, -3],
      ]) {
        v.px(cx + a, cy + b, H[4]);
        v.px(cx + a + 1, cy + b, H[3]);
        v.px(cx + a, cy + b + 1, H[2]);
      }
  }
  v.vien(tron(m === 0 ? H[0] : L[0], VIEN, 0.45), { sang: 0.5, khuat: 0.72 });
  rung(
    v,
    [
      [6, 29],
      [24, 30],
      [27, 27],
      [10, 31],
    ],
    [H[3], H[4]],
  );
  bong(v, 15.5, 30.4, 7, 1.4);
  return v;
}

function cayKho(m, d) {
  const v = new Tranh(32, 32);
  const R = m === 0 ? DA : GO;
  v.khoi(
    d === 0
      ? [
          [16, 30, 3, 14, 18, 1.9],
          [14, 19, 1.5, 20, 9, 0.9],
          [20, 10, 0.8, 26, 5, 0.4],
          [20, 10, 0.8, 17, 3, 0.4],
          [14, 21, 1.1, 6, 13, 0.6],
          [6, 13, 0.6, 4, 7, 0.4],
          [18, 30.4, 1.2, 25, 31, 0.6],
          [13, 30.4, 1.2, 7, 31, 0.6],
        ]
      : [
          [13, 30, 4, 14, 21, 3.4],
          [12, 21, 1.4, 8, 10, 0.6],
          [16, 21, 1.2, 22, 14, 0.5],
          [22, 14, 0.6, 28, 13, 0.4],
          [16, 30.4, 1.4, 24, 31, 0.6],
        ],
    vo(R, 101 + d),
    { dinh: 0.4, day: 2.6 },
  );
  v.vien(VIEN);
  // chồi non: gốc khô vẫn còn sống, hợp xứ hiền hoà
  for (const [x, y] of d === 0
    ? [
        [17, 15],
        [9, 16],
        [15, 25],
      ]
    : [
        [18, 19],
        [11, 25],
        [9, 13],
      ]) {
    v.px(x, y, REU[3]);
    v.px(x + 1, y - 1, REU[4]);
    v.px(x - 1, y - 1, REU[2]);
  }
  chanCo(v, [6, 19], 31);
  bong(v, 15, 30.4, 9, 1.4);
  return v;
}

const LINH = [
  [0x382c5c, 0x5a4888, 0x8468b4, 0xb094d8, 0xd8c4f4, 0xfaf0ff],
  [0x24405e, 0x386488, 0x548eb0, 0x84b8d0, 0xb8dce8, 0xf0fcff],
];
function linhMoc(m, d) {
  const v = new Tranh(32, 48);
  const R = LINH[m];
  const ong = [
    [
      [15, 46, 2.8, 18, 33, 1.9],
      [18, 33, 1.8, 13, 20, 1.2],
      [17, 31, 1.2, 25, 21, 0.7],
      [15, 26, 0.9, 6, 20, 0.6],
    ],
    [
      [17, 46, 2.8, 13, 34, 1.9],
      [13, 34, 1.7, 19, 19, 1.2],
      [14, 31, 1.1, 6, 24, 0.7],
      [18, 24, 0.9, 26, 19, 0.6],
    ],
  ][d];
  v.khoi(ong, vo([0x241e34, 0x3a3250, 0x584e74, 0x807498, 0xb0a4c4], 111), {
    dinh: 0.4,
    day: 2.4,
  });
  v.vien(VIEN);
  const cum = [
    [
      [6.5, 19, 5.8, 4.4],
      [25, 20, 6, 4.6],
      [12, 12, 7.4, 5.4],
      [20, 8.6, 6.6, 5],
    ],
    [
      [6, 23, 5.4, 4.2],
      [26, 17.5, 5.4, 4.6],
      [18, 13, 7.6, 5.4],
      [12, 7.6, 6, 4.4],
    ],
  ][d];
  v.tan(cum, R, { hat: 113 + d, dauLa: LA_TRON, la: 2.2 });
  v.vien(tron(R[0], VIEN, 0.5), { sang: 0.5, khuat: 0.74 });
  // đốm linh khí: trong tán và bay quanh gốc
  for (const [x, y] of [
    [10, 9],
    [22, 7],
    [26, 18],
    [6, 21],
    [16, 13],
    [4, 34],
    [27, 31],
    [22, 40],
    [8, 42],
  ]) {
    v.px(x, y, 0xffffff);
    v.px(x + 1, y, R[4]);
    v.px(x, y + 1, R[4]);
    if (y < 25) v.px(x - 1, y, R[4]);
  }
  bong(v, 16, 46.4, 9, 1.6);
  return v;
}

// ------------------------------------------------------------------ THẢM (16 x 16)
const o16 = () => new Tranh(16, 16);
const CO = [
  [0x4a7830, 0x5e9438, 0x82b448, 0xacd064, 0xd8ec94],
  [0x305a34, 0x447a3c, 0x609a4a, 0x8cbc64, 0xbcdc90],
  [0x7c8230, 0xa0a63e, 0xc4c654, 0xe2e078, 0xf8f6b0],
];
function co(m, d) {
  const v = o16();
  kho(
    v,
    [
      [
        [7, 14, 2, 7, -0.8, 1],
        [8, 14, 6, 3, -0.4, 2],
        [9, 14, 11, 4, 0.5, 3],
        [9, 14, 14, 8, 0.8, 1],
        [6, 14, 1, 11, -0.4, 2],
      ],
      [
        [3, 11, 1, 5, 0, 1],
        [4, 11, 5, 3, 0.3, 3],
        [5, 11, 8, 6, 0.4, 2],
        [11, 15, 9, 9, -0.3, 2],
        [12, 15, 13, 7, 0, 3],
        [13, 15, 15, 11, 0.3, 1],
      ],
      [
        [3, 15, 2, 10, 0, 2],
        [4, 15, 6, 9, 0, 3],
        [8, 9, 7, 3, 0, 1],
        [9, 9, 11, 2, 0.3, 3],
        [12, 13, 12, 7, 0, 2],
        [13, 13, 15, 8, 0, 3],
      ],
    ][d],
    CO[m],
  );
  return v;
}
const HOA_DAI = [
  [0xb06c14, 0xf0b428, 0xffe060, 0xfff8c0],
  [0xa8a08c, 0xe8e0cc, 0xfffaf0, VANG[0]],
  [DAO[0][1], DAO[0][2], DAO[0][4], DAO[0][5]],
];
/** Hoa dại: đài hoa hình chén, cánh mở, mỗi khóm hai ba bông cao thấp. */
function hoaDai(m, d) {
  const v = o16();
  const H = HOA_DAI[m];
  const B = [
    [
      [4, 7, 1],
      [11, 4, 1],
      [8, 10, 0],
    ],
    [
      [7, 4, 1],
      [12, 9, 0],
      [3, 10, 0],
    ],
    [
      [3, 5, 0],
      [9, 7, 1],
      [14, 4, 0],
      [13, 11, 0],
    ],
  ][d];
  for (const [x, y] of B)
    v.net(
      [
        [8 + (x - 8) * 0.3, 15],
        [x, y + 2],
      ],
      CO[1][1],
    );
  kho(
    v,
    [
      [7, 15, 3, 12, -0.4, 1],
      [9, 15, 13, 12, 0.4, 2],
    ],
    CO[1],
  );
  for (const [x, y, to] of B) {
    if (to)
      for (const [a, b, c] of [
        [-2, -1, 2],
        [2, -1, 2],
        [-1, -2, 3],
        [1, -2, 2],
        [-2, 0, 1],
        [2, 0, 1],
        [-1, 1, 1],
        [0, 1, 0],
        [1, 1, 0],
        [-1, -1, 2],
        [1, -1, 2],
        [0, -1, 1],
        [-1, 0, 1],
        [0, 0, 0],
        [1, 0, 1],
      ])
        v.px(x + a, y + b, H[c]);
    else {
      v.px(x - 1, y - 1, H[2]);
      v.px(x + 1, y - 1, H[2]);
      v.px(x - 1, y, H[1]);
      v.px(x, y, H[1]);
      v.px(x + 1, y, H[1]);
      v.px(x, y + 1, H[0]);
    }
  }
  return v;
}
function bui(m, d) {
  const v = o16();
  v.tan(
    [
      [
        [5, 10.4, 4.6, 4],
        [11, 10.8, 4.6, 3.8],
        [8, 7.2, 5, 4],
      ],
      [
        [7.6, 9.8, 7, 4.8],
        [10, 6.6, 4, 3.2],
      ],
      [
        [4.4, 9, 4, 4.6],
        [11.4, 11, 4.2, 3.4],
      ],
    ][d],
    HOE[m],
    { hat: 151 + d, la: 2, dauLa: LA_TRON },
  );
  v.vien(tron(HOE[m][0], VIEN, 0.5), { sang: 0.55, khuat: 0.75 });
  // vài nụ hồng để bụi ven đường không là khối lục trơn
  if (d !== 1)
    for (const [x, y] of [
      [5, 8],
      [10, 9],
      [12, 11],
    ]) {
      v.px(x, y, DAO[0][4]);
      v.px(x, y + 1, DAO[0][2]);
    }
  return v;
}
function lau(m, d) {
  const v = o16();
  const B = m === 0 ? [0x8c5c2c, 0xc49048, 0xf0cc84] : [0x9a9c98, 0xd0d0c8, 0xfcfcf4];
  const D = [
    [
      [6, 15, 2, 4],
      [8, 15, 8, 1],
      [10, 15, 14, 5],
    ],
    [
      [4, 15, 6, 2],
      [7, 15, 12, 3],
      [9, 15, 15, 8],
    ],
  ][d];
  kho(
    v,
    [
      ...D.map(([a, b, c, e]) => [a, b, c, e, 0, 1]),
      [6, 15, 1, 10, -0.6, 2],
      [10, 15, 14, 11, 0.6, 2],
    ],
    CO[1],
  );
  for (const [, , x, y] of D)
    for (let k = 0; k < 6; k++) {
      v.px(x + (k >> 2), y + k, B[k < 4 ? 2 : 1]);
      if (k > 0) v.px(x + 1 + (k >> 2), y + k, B[k < 3 ? 1 : 0]);
      if (k % 2) v.px(x - 1, y + k, B[1]);
    }
  return v;
}
function sen(m, d) {
  const v = o16();
  const H = m === 0 ? DAO[0] : DAO[1];
  const L = NGOC;
  // Ô "ven nước" là ô BỜ (cát, cỏ), không phải ô nước: vẽ kèm vũng nước nông để sen không nằm trên cát khô.
  for (let y = 4; y < 16; y++)
    for (let x = 0; x < 16; x++) {
      const e = ((x + 0.5 - 8) / (7.9 + (bam(y, d, 71) - 0.5) * 0.8)) ** 2;
      const q = e + ((y + 0.5 - 10) / 5.9) ** 2;
      if (q >= 1) continue;
      v.px(
        x,
        y,
        NUOC[q > 0.74 && y < 10 ? 0 : (x + y * 3 + d * 5) % 13 < 2 && y % 3 === 0 ? 2 : 1],
      );
    }
  for (const [cx, cy, rx, ry] of d === 0
    ? [
        [4.6, 11.6, 4.2, 2.6],
        [12, 12.6, 3.6, 2.2],
        [11.4, 7.6, 3, 1.8],
      ]
    : [
        [11, 12, 4.6, 2.8],
        [3.6, 9, 3.2, 2],
      ])
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++)
      for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
        const a = (x + 0.5 - cx) / rx;
        const b = (y + 0.5 - cy) / ry;
        if (a * a + b * b > 1 || (a > 0 && Math.abs(b) < 0.2 && a > 0.3)) continue;
        v.px(x, y, L[b < -0.5 ? 3 : Math.abs(a + b) < 0.16 ? 3 : b > 0.6 ? 0 : a > 0.3 ? 1 : 2]);
      }
  const [x, y] = d === 0 ? [6, 6] : [8, 6];
  v.net(
    [
      [x, y + 2],
      [x, y + 5],
    ],
    L[1],
  );
  for (const [a, b, c] of [
    [-3, 0, 3],
    [3, 0, 2],
    [-2, -1, 4],
    [2, -1, 3],
    [-2, 1, 2],
    [2, 1, 1],
    [-1, -3, 4],
    [1, -3, 3],
    [0, -4, 4],
    [-1, -2, 5],
    [0, -3, 5],
    [0, -2, 4],
    [1, -2, 3],
    [-1, -1, 4],
    [0, -1, 3],
    [1, -1, 3],
    [-1, 0, 3],
    [0, 0, 3],
    [1, 0, 2],
    [-1, 1, 2],
    [0, 1, 1],
    [1, 1, 1],
  ])
    v.px(x + a, y + b, H[c]);
  v.vien(0x1c4a44, { sang: 0.6, khuat: 0.7 });
  return v;
}
function duongXi(m, d) {
  const v = o16();
  const R = m === 0 ? CO[1] : NGOC;
  const tau = (x1, y1, u) => {
    const [x0, y0] = [d === 0 ? 8 : 5, 15];
    for (let i = 0; i <= 13; i++) {
      const t = i / 13;
      const x = x0 + (x1 - x0) * t;
      const y = y0 + (y1 - y0) * t - u * 4 * t * (1 - t);
      const l = Math.round(Math.min(3, (1 - t) * 4) * Math.min(1, t * 5));
      if (i % 2 === 0)
        for (let k = 1; k <= l; k++) {
          v.px(x - k, y + k * 0.6, R[3]);
          v.px(x + k, y + k * 0.6, R[1]);
        }
      v.px(x, y, R[t > 0.7 ? 4 : 2]);
    }
  };
  if (d === 0)
    for (const [a, b, u] of [
      [1, 9, 1],
      [15, 9, 1],
      [4, 3, 0],
      [12, 3, 0],
    ])
      tau(a, b, u);
  else
    for (const [a, b, u] of [
      [15, 10, 2],
      [11, 3, 0.4],
      [3, 2, 0],
    ])
      tau(a, b, u);
  return v;
}
function nam(m, d) {
  const v = o16();
  const M = m === 0 ? [0x8c2820, 0xcc4830, 0xf08058] : [0x9c6a30, 0xd09a4c, 0xf4cc84];
  for (const [cx, cy, r, h] of d === 0
    ? [
        [10.5, 5, 4, 9],
        [4.5, 9.4, 3, 5],
      ]
    : [
        [5.5, 6.4, 3.6, 8],
        [12, 9, 2.6, 5],
        [9, 12, 2, 3],
      ]) {
    for (let y = Math.floor(cy); y < cy + h && y < 16; y++) {
      v.px(cx - 1, y, 0xfff4e0);
      v.px(cx, y, 0xe8d4b8);
      v.px(cx + 1, y, 0xb89c80);
    }
    for (let y = Math.floor(cy - r); y <= cy + 0.5; y++)
      for (let x = Math.floor(cx - r - 0.6); x <= cx + r + 0.6; x++) {
        const a = (x + 0.5 - cx) / (r + 0.6);
        const b = (y + 0.5 - cy - 0.6) / (r + 0.4);
        if (a * a + b * b < 1) v.px(x, y, M[a + b > 0.1 ? 0 : a + b > -0.75 ? 1 : 2]);
      }
    v.px(cx - 1, cy - r + 1.6, 0xfff8ec);
    v.px(cx + 1.4, cy - 1.2, 0xfff8ec);
    if (r > 3) v.px(cx - 2.6, cy - 0.8, 0xfff8ec);
  }
  v.vien(0x3c1c1a, { sang: 0.7 });
  return v;
}
function reuDa(m, d) {
  const v = o16();
  const R = m === 0 ? REU : CO[2];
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
          ((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2 + (bam(x, y, 191) - 0.5) * 0.5;
        if (q < 1) v.px(x, y, tong(R, 0.8 - q * 0.5 - (y - cy) * 0.08 + bam(x, y, 193) * 0.2));
      }
  return v;
}
function linhThao(m, d) {
  const v = o16();
  const S = m === 0 ? [0x5cc48c, 0xb4f4c8] : [0x5ca8d4, 0xbce8fc];
  const L = NGOC;
  const D = [
    [
      [8, 15, 2, 8, -1, 1],
      [8, 15, 5, 3, -0.5, 2],
      [8, 15, 11, 2, 0.5, 2],
      [8, 15, 14, 8, 1, 1],
    ],
    [
      [6, 15, 3, 5, -0.4, 2],
      [7, 15, 9, 3, 0.4, 2],
      [8, 15, 14, 6, 1, 1],
      [6, 15, 1, 11, -0.4, 1],
    ],
  ][d];
  kho(v, D, L);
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
        [7, 14, 2, 9, -0.6, 2],
        [8, 14, 6, 5, 0, 3],
        [9, 14, 11, 6, 0, 2],
        [9, 14, 14, 10, 0.6, 3],
      ],
      [
        [4, 12, 1, 7, 0, 2],
        [5, 12, 6, 5, 0, 3],
        [11, 15, 9, 10, 0, 3],
        [12, 15, 14, 9, 0, 2],
      ],
    ][d],
    m === 0 ? [0x9c8040, 0xbc9e54, 0xd8bc70, 0xf0dc9c, 0xfcf4cc] : DA.slice(1),
  );
  return v;
}
/** Cánh đào rụng: cánh rời và vài bông nguyên, phủ khắp ô để nối thành thảm dưới gốc đào. */
function canhRung(m, d) {
  const v = o16();
  const H = DAO[m];
  for (let i = 0; i < 13; i++) {
    const x = Math.floor(bam(i, d, 401) * 15);
    const y = Math.floor(bam(i, d, 403) * 15);
    v.px(x, y, H[4]);
    if (i % 3) v.px(x + 1, y, H[3]);
    if (i % 4 === 1) v.px(x, y + 1, H[2]);
  }
  for (const [x, y] of [
    [
      [4, 5],
      [11, 11],
    ],
    [[10, 4]],
    [
      [3, 12],
      [13, 6],
    ],
  ][d]) {
    for (const [a, b] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ])
      v.px(x + a, y + b, H[4]);
    v.px(x, y, VANG[0]);
  }
  return v;
}
/** Sáu khóm cỏ cao (ô có luật chơi riêng): cao gần kín ô, chân khóm cong để cạnh nhau không thành khối vuông. */
function coCao(d) {
  const v = o16();
  const R = CO[d % 2];
  const chan = (x) => 15 - ((x - 7.5) / 7.5) ** 2 * 3;
  if (d < 4) {
    const n = 15;
    for (let i = 0; i < n; i++) {
      const x = 3 + ((i * 7) % n) * 0.68;
      const h = (7 + bam(i, d, 211) * 7) * (1 - Math.abs(x - 7.5) * 0.05);
      const g = (x - 7.5) * (d < 2 ? 0.6 : 0.3) + (d === 2 ? 3 : d === 3 ? -3 : 0);
      kho(v, [[x, chan(x), x + g + (bam(i, d, 213) - 0.5) * 2, chan(x) - h, 0, 1 + (i % 3)]], R);
    }
    for (const [x, y] of d % 2
      ? [
          [4, 3],
          [11, 2],
        ]
      : [[8, 1]])
      for (let k = 0; k < 4; k++) {
        v.px(x, y + k, CO[2][4]);
        v.px(x + 1, y + k, CO[2][2]);
      }
  } else {
    v.tan(
      [
        [5, 9.6, 4.2, 4.6],
        [11, 9, 4.2, 5],
        [8, 5.6, 4.2, 4],
      ],
      HOE[d - 4],
      { hat: 215 + d, la: 2 },
    );
    v.vien(tron(HOE[d - 4][0], VIEN, 0.4), { sang: 0.5, khuat: 0.7 });
    kho(
      v,
      [
        [3, 12, 1, 3, 0, 2],
        [8, 10, 8, 0, 0, 3],
        [12, 12, 15, 4, 0, 2],
      ],
      CO[0],
    );
  }
  return v;
}

// Bãi cỏ trống: bốn loài dùng chung ở `bai-hoa.mjs`, gộp thành hai loại (trần 28 loại ở bậc Vừa).
const LA_BAI = [CO[1][0], CO[1][2], CO[1][3]];
const BAI_CUC = [
  [0xa8a08c, 0xe8e0cc, 0xfffaf0, 0xf0b428],
  [DAO[0][1], DAO[0][2], DAO[0][4], 0xffe060],
];
const BAI_CHUONG = [
  [0x382c5c, 0x5a4888, 0x8468b4, 0xd8c4f4],
  [0x24405e, 0x386488, 0x548eb0, 0xb8dce8],
];
const BAI_LI_TI = [
  [0xe8e0cc, 0xfffaf0],
  [0xf0b428, 0xffe060],
  [0x8468b4, 0xd8c4f4],
];

// ------------------------------------------------------------------ ĐÁ + CẢNH
/** Đá sông mòn nước: mỗi viên là khối tròn mềm; `reu` = độ phủ rêu từ trên xuống; `van` = vân trắng chạy chéo. */
function cuoi(v, ds, { reu = 0, van = 0 } = {}) {
  ds.forEach(([x, y, rx, ry, hat = 1], i) => {
    const r = Math.min(rx, ry) * 0.8;
    v.khoi(
      [[x - (rx - r), y + (ry - r) * 0.5, r, x + (rx - r), y - (ry - r) * 0.3, r * 0.94]],
      (a, b, s) => {
        const n = (bam(a >> 1, b >> 1, hat + i) - 0.5) * 0.12;
        const cao = (y - b) / ry;
        if (reu && cao + Math.sin(a * 0.9 + hat) * 0.22 + n * 2 > 1 - reu * 1.2 && s > 0.3)
          return tong(REU, s * 0.95 + n);
        if (van && s > 0.35 && Math.abs(((a * 0.8 + b * 1.1 + hat * 3) % 9) - 4) < 0.55)
          return DA[5];
        return tong(DA, s * 0.9 + n - (cao < -0.5 ? 0.12 : 0));
      },
      { dinh: 0.8, day: Math.max(2.4, r * 0.8) },
    );
    v.vien(VIEN, { sang: 0.7, khuat: 0.88 });
  });
}
const VIEN_DA = [
  [[8, 9, 7.2, 5.8, 1]],
  [
    [10, 7.6, 5, 5.4, 2],
    [4.4, 11.4, 4, 3.4, 5],
  ],
  [
    [6, 10, 5.4, 4.4, 3],
    [12.4, 12, 3, 2.8, 7],
  ],
  [
    [4.6, 6, 3.6, 3, 9],
    [11.4, 7.6, 4, 3.8, 4],
    [7, 12, 4.4, 3, 6],
  ],
];
function daNho(kieu) {
  return (_m, d) => {
    const v = o16();
    const ds = VIEN_DA[(d + (kieu === 1 ? 1 : kieu === 2 ? 2 : 0)) % 4].map(([x, y, a, b, h]) => [
      kieu === 1 ? 16 - x : x,
      y,
      a,
      b,
      h + kieu * 11,
    ]);
    cuoi(v, ds, kieu === 1 ? { reu: 0.75 } : kieu === 2 ? { van: 1 } : {});
    chanCo(v, [[1], [11], [2, 12], [9]][d], 15);
    return v;
  };
}
function daLon(_m, d) {
  const v = new Tranh(32, 32);
  if (d === 0) {
    cuoi(
      v,
      [
        [21, 12, 9.4, 10, 21],
        [11, 20, 10.4, 9.6, 22],
        [25.6, 25, 5.6, 5, 23],
      ],
      { reu: 0.45 },
    );
  } else if (d === 1) {
    cuoi(
      v,
      [
        [11, 11, 9, 9.4, 31],
        [16, 21, 14.4, 9, 32],
      ],
      { reu: 0.6 },
    );
  } else {
    cuoi(
      v,
      [
        [15.6, 14, 12.6, 12.6, 41],
        [6, 25, 5.6, 5, 42],
        [23, 26, 7.4, 4.8, 43],
      ],
      { reu: 0.35, van: 1 },
    );
  }
  chanCo(
    v,
    [
      [0, 19, 28],
      [1, 14, 28],
      [0, 13, 28],
    ][d],
    31,
  );
  return v;
}
function daDai(_m, d) {
  const v = new Tranh(32, 16);
  cuoi(
    v,
    [
      [
        [22, 7.6, 9, 6, 51],
        [8.6, 9.4, 8, 5.4, 52],
      ],
      [[16, 9.4, 15, 5.4, 54]],
      [
        [6, 9, 5.4, 4.8, 56],
        [26, 9.4, 5.2, 4.6, 57],
        [16, 10, 6.6, 4.8, 58],
      ],
    ][d],
    { reu: [0.4, 0.65, 0][d] },
  );
  chanCo(
    v,
    [
      [0, 15, 27],
      [2, 20, 28],
      [10, 21],
    ][d],
    15,
  );
  return v;
}
function daDung(_m, d) {
  const v = new Tranh(16, 32);
  cuoi(
    v,
    d === 0
      ? [
          [8.6, 13, 5.6, 11.6, 61],
          [4, 27, 3.8, 3.8, 62],
          [11.6, 27.4, 4, 3.4, 63],
        ]
      : [
          [7, 15, 5.6, 9, 65],
          [10, 8, 4.4, 6, 66],
          [9, 26.4, 6.4, 4.6, 67],
        ],
    { reu: 0.4 },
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
          ? 0.88
          : x === x1
            ? 0.22
            : y === y1
              ? 0.34
              : 0.62 + (hat ? (bam(x, y, hat) - 0.5) * 0.14 : 0);
      v.px(x, y, tong(R, l));
    }
}
/** Mái ngói âm dương: gờ ngói dọc, bờ nóc, hai đầu đao cong lên. */
function maiNgoi(v, cx, y0, h, r0, r1) {
  for (let k = 0; k < h; k++) {
    const t = k / (h - 1);
    const w = r0 + (r1 - r0) * t ** 1.5;
    for (let x = Math.ceil(cx - w); x < cx + w; x++) {
      const g = (((x - Math.floor(cx)) % 3) + 3) % 3;
      const l = 0.72 - ((x - cx) / r1) * 0.2 - t * 0.12 + (g === 0 ? 0.16 : g === 2 ? -0.24 : 0);
      v.px(x, y0 + k, k === h - 1 ? (g === 0 ? NGOI[3] : NGOI[1]) : tong(NGOI, l));
    }
  }
  for (let x = Math.ceil(cx - r0 - 1); x < cx + r0 + 1; x++) {
    v.px(x, y0 - 1, NGOI[4]);
    v.px(x, y0, NGOI[1]);
  }
  for (const s of [-1, 1])
    for (let k = 0; k < 3; k++)
      v.px(cx + s * (r1 + k * 0.6) - (s > 0 ? 1 : 0), y0 + h - 2 - k, NGOI[2]);
}
function bia() {
  const v = new Tranh(16, 32);
  hop(v, 1, 27, 14, 30, DA, 71);
  hop(v, 3, 25, 12, 27, DA, 72);
  hop(v, 4, 8, 11, 25, DA, 73);
  for (const [x, y] of [
    [4, 8],
    [11, 8],
  ])
    v.s.set(x, y, 0, 0);
  // bia trơn không chữ: chỉ có đường viền khắc và vết rêu
  for (let y = 11; y < 24; y++) {
    v.px(6, y, DA[3]);
    v.px(9, y, DA[4]);
  }
  for (const [x, y] of [
    [5, 9],
    [6, 9],
    [5, 10],
    [4, 11],
    [10, 23],
    [11, 24],
    [3, 26],
    [2, 28],
  ])
    v.px(x, y, REU[(x + y) % 2 ? 2 : 3]);
  v.vien(VIEN);
  chanCo(v, [0, 12], 31);
  return v;
}
function den(_m, d) {
  const v = new Tranh(16, 32);
  if (d === 0) {
    hop(v, 3, 28, 12, 30, DA, 75);
    hop(v, 6, 19, 9, 28, DA, 76);
    hop(v, 3, 17, 12, 19, DA, 77);
    hop(v, 4, 11, 11, 17, DA);
    for (let y = 12; y < 17; y++) for (let x = 6; x < 10; x++) v.px(x, y, VANG[y < 14 ? 2 : 1]);
    maiNgoi(v, 8, 6, 5, 1.6, 6);
    v.px(7, 4, DA[4]);
    v.px(8, 4, DA[2]);
  } else {
    // cột gỗ treo đèn lồng giấy ngà
    hop(v, 3, 5, 4, 30, GO);
    for (let x = 3; x < 13; x++) {
      v.px(x, 6, GO[4]);
      v.px(x, 7, GO[2]);
    }
    v.net(
      [
        [5, 11],
        [8, 8],
      ],
      GO[3],
    );
    v.px(10, 8, GO[1]);
    for (let y = 9; y < 17; y++) {
      const w = y === 9 || y === 16 ? 2 : 3;
      for (let x = 11 - w; x < 10 + w; x++)
        v.px(x, y, y === 9 || y === 16 ? DO[1] : x < 10 ? VANG[2] : x > 11 ? VANG[0] : VANG[1]);
    }
    v.px(10, 17, DO[2]);
    v.px(10, 18, DO[1]);
  }
  v.vien(VIEN);
  chanCo(v, [1, 11], 31);
  return v;
}
function mieu() {
  const v = new Tranh(16, 32);
  hop(v, 1, 27, 14, 30, DA, 81);
  hop(v, 3, 16, 12, 27, DAO[1].slice(1, 5));
  for (let y = 19; y < 27; y++)
    for (let x = 5; x < 11; x++) v.px(x, y, x === 5 || x === 10 || y === 19 ? DO[1] : 0x2a1c20);
  // tượng thổ địa nhỏ áo vàng râu bạc
  for (const [x, y, c] of [
    [7, 21, 0xf0c8a0],
    [8, 21, 0xf0c8a0],
    [7, 22, DA[5]],
    [8, 22, DA[5]],
    [6, 23, VANG[0]],
    [7, 23, VANG[1]],
    [8, 23, VANG[1]],
    [9, 23, VANG[0]],
    [6, 24, VANG[0]],
    [7, 24, VANG[1]],
    [8, 24, VANG[0]],
    [9, 24, VANG[0]],
    [7, 20, DO[2]],
    [8, 20, DO[1]],
  ])
    v.px(x, y, c);
  maiNgoi(v, 8, 9, 7, 2.4, 7);
  // chén hương trước miếu
  hop(v, 6, 27, 9, 29, [GO[0], DO[0], DO[1], VANG[0]]);
  for (const x of [6, 8, 9]) {
    v.px(x, 26, GO[3]);
    v.px(x, 25, 0xff8c50);
  }
  v.vien(VIEN);
  chanCo(v, [0, 12], 31);
  return v;
}
function benGo() {
  const v = new Tranh(32, 16);
  for (let x = 1; x < 31; x++) {
    const tam = Math.floor(x / 5);
    for (let y = 4; y < 11; y++)
      v.px(
        x,
        y,
        x % 5 === 0
          ? GO[0]
          : y === 4
            ? GO[4]
            : y === 10
              ? GO[1]
              : tong(GO, 0.62 + (bam(tam, 3, 91) - 0.5) * 0.3 + (bam(x, y, 93) - 0.5) * 0.12),
      );
    v.px(x, 11, GO[0]);
  }
  for (const x of [3, 13, 23, 28]) {
    for (let y = 1; y < 15; y++) {
      v.px(x, y, y < 3 ? GO[4] : y > 11 ? REU[1] : GO[3]);
      v.px(x + 1, y, y > 11 ? REU[0] : GO[1]);
    }
  }
  // dây buộc thuyền
  v.net(
    [
      [4, 3],
      [8, 5],
      [13, 3],
    ],
    VANG[1],
  );
  v.vien(VIEN);
  return v;
}
function cong() {
  const v = new Tranh(32, 32);
  for (const x of [4, 24]) {
    hop(v, x - 1, 27, x + 4, 30, DA, 95 + x);
    hop(v, x, 9, x + 3, 27, GO, 97 + x);
  }
  hop(v, 1, 13, 30, 15, GO, 99);
  maiNgoi(v, 16, 4, 6, 11, 14.6);
  for (let x = 3; x < 29; x++) v.px(x, 10, x % 4 < 2 ? DO[1] : GO[2]);
  // dải vải đỏ phai vắt trên xà, đuôi rủ hai bên
  for (let x = 9; x < 24; x++) {
    const y = 16 + Math.round(Math.sin(((x - 9) / 14) * Math.PI) * 3);
    v.px(x, y, DO[2]);
    v.px(x, y + 1, DO[1]);
  }
  for (const [x, n] of [
    [8, 9],
    [23, 7],
  ])
    for (let k = 0; k < n; k++) {
      v.px(x + (k > 5 ? 1 : 0), 16 + k, DO[2]);
      v.px(x + 1 + (k > 5 ? 1 : 0), 16 + k, DO[0]);
    }
  v.vien(VIEN);
  chanCo(v, [0, 9, 21, 29], 31);
  return v;
}
/** Giếng làng: thành đá tròn, khung gỗ mái ngói, gàu treo. */
function gieng() {
  const v = new Tranh(32, 32);
  hop(v, 5, 9, 7, 27, GO, 121);
  hop(v, 24, 9, 26, 27, GO, 123);
  maiNgoi(v, 16, 3, 8, 7, 14.4);
  for (let x = 8; x < 24; x++) {
    v.px(x, 13, GO[4]);
    v.px(x, 14, GO[1]);
  }
  for (let y = 13; y < 19; y++) v.px(16, y, VANG[1]);
  hop(v, 14, 18, 18, 21, GO);
  for (let y = 19; y < 31; y++)
    for (let x = 4; x < 28; x++) {
      const a = (x + 0.5 - 16) / 12;
      const tren = 22 - Math.sqrt(Math.max(0, 1 - a * a)) * 2.6;
      const duoi = 27 + Math.sqrt(Math.max(0, 1 - a * a)) * 3.4;
      if (Math.abs(a) >= 1 || y < tren || y > duoi) continue;
      const mep = 22 + Math.sqrt(1 - a * a) * 2.6;
      if (y < mep) {
        const trong = (a / 0.74) ** 2 + ((y + 0.5 - 22) / 1.8) ** 2 < 1;
        if (trong && (y > 21 || x < 14 || x > 18)) v.px(x, y, y > 21 ? 0x3a6c84 : 0x22303c);
        else if (!trong) v.px(x, y, a < 0.3 ? DA[5] : DA[4]);
      } else {
        const hang = Math.floor((y - mep) / 3);
        const mach = (x + hang * 3) % 6 === 0 || Math.floor(y - mep) % 3 === 2;
        v.px(x, y, mach ? DA[1] : tong(DA, 0.72 - a * 0.34 + (bam(x, y, 125) - 0.5) * 0.1));
      }
    }
  v.vien(VIEN);
  chanCo(v, [2, 12, 25], 31);
  return v;
}

/** slug -> { dang, ve(màu, dáng) }. */
export const HINH = {
  dao_hoa: { dang: 3, ve: dao },
  hoe_xanh: { dang: 4, ve: hoe },
  hoe_co_thu: { dang: 2, ve: coHoe },
  tung_van_mong: { dang: 3, ve: tung },
  truc_ven_song: { dang: 2, ve: truc },
  lieu_ha_thuy: { dang: 2, ve: lieu },
  dao_non: { dang: 3, ve: daoNon },
  kho_ben_da: { dang: 2, ve: cayKho },
  linh_moc_van_mong: { dang: 2, ve: linhMoc },
  co_xuan: { dang: 3, ve: co },
  hoa_dai: { dang: 3, ve: hoaDai },
  bui_thap: { dang: 3, ve: bui },
  lau_ven_song: { dang: 2, ve: lau },
  sen_ven_bo: { dang: 2, ve: sen },
  duong_xi_cao: { dang: 2, ve: duongXi },
  nam_do: { dang: 2, ve: nam },
  reu_da: { dang: 2, ve: reuDa },
  linh_thao_suong: { dang: 2, ve: linhThao },
  co_bai_cat: { dang: 2, ve: coCat },
  canh_dao_rung: { dang: 3, ve: (m, d) => canhRung(m, d) },
  cuc_chuong_bai: {
    dang: 3,
    ve: (m, d) => (m < 2 ? cucDai(BAI_CUC[m], d, LA_BAI) : hoaChuong(BAI_CHUONG[m - 2], d, LA_BAI)),
  },
  co_bong_li_ti: {
    dang: 3,
    ve: (m, d) =>
      m === 0 ? coBong(CO[2], [0xd8bc70, 0xfcf4cc], d) : hoaLiTi(BAI_LI_TI[m - 1], d, LA_BAI),
  },
  da_xam_tron: { dang: 4, ve: daNho(0) },
  da_phu_reu: { dang: 4, ve: daNho(1) },
  da_nut_van: { dang: 4, ve: daNho(2) },
  da_tang_lon: { dang: 3, ve: daLon },
  da_dai_ben_song: { dang: 3, ve: daDai },
  da_dung_ven_rung: { dang: 2, ve: daDung },
  bia_khong_chu: { dang: 1, ve: bia },
  den_da: { dang: 2, ve: den },
  mieu_ven_duong: { dang: 1, ve: mieu },
  ben_go_ha_thuy: { dang: 1, ve: benGo },
  cong_go_bac_mon: { dang: 1, ve: cong },
  gieng_lang: { dang: 1, ve: gieng },
};
export const CO_CAO = { so: 6, ve: coCao };
