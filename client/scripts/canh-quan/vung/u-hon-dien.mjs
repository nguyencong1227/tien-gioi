// Cảnh quan U Hồn Điện vẽ RIÊNG từng loài (QUYET_DINH_M3 mục 96 điểm 5, mục 100): sa mạc đêm, mặt đón sáng vàng đồng, mặt khuất ngả chàm.
// `HINH[slug] = { dang, ve(màu, dáng) -> Tranh }`, `màu` theo cột `Biến thể` của docs/canh-quan/u_hon_dien.md; mọi điểm ảnh đặc hẳn (tờ không nhận bán trong suốt).
// Dấu riêng của vùng: bậc tối của MỌI dải màu là chàm (trời đêm hắt xuống), cát vùi chân vật (`vui`), đá xếp thớ ngang (`tho`), hình con hạt.
import { coBong, cucDai, hoaChuong, hoaLiTi } from "../bai-hoa.mjs";
import { bam, tong, Tranh } from "../net.mjs";
import { kho, khoiDa } from "./ho-lam-hai.mjs";

const VIEN = 0x15132a;
const NEN_TOI = 0xb39a68; // bóng tiếp đất: tông tối của mặt cát, đặc
const CAT = [0xa88c5c, 0xc3a76a, 0xe0cda1, 0xf6ebc8];
const DA = [0x25213f, 0x4c3f4c, 0x7e6450, 0xab8658, 0xd2ae74, 0xf2d8a2];
const DA_DO = [0x25213f, 0x54384a, 0x8a5444, 0xb8764e, 0xdca070, 0xf4cca0];
const GO = [0x1e1a34, 0x3e2f3a, 0x664a3c, 0x927050, 0xc4a070];
const VANG = [0x2a223c, 0x5c4338, 0x94703c, 0xc89c50, 0xf0cc80];
const XAM = [0x2a2a44, 0x55525e, 0x868078, 0xb6ae9c, 0xe4dcc8];
const LUC = [0x141c30, 0x22383c, 0x385a4a, 0x5a8260, 0x8eb07e, 0xcadca8];
const UA = [0x241f38, 0x4a3c34, 0x786238, 0xa88e48, 0xd6c070, 0xf6eab0];
const LUC_NHAT = [0x1c2438, 0x344850, 0x587668, 0x84a084, 0xb8cca4, 0xe4ecc8];
const CHAM = [0x141638, 0x262c62, 0x424c94, 0x7484c8, 0xb8c8f4, 0xffffff];
const BAC = [0x2c2e4a, 0x5c6080, 0x949ab4, 0xc8cede, 0xf4f6ff, 0xffffff];
const DONG = [0x2a1c30, 0x643c30, 0xa0663c, 0xd49a54, 0xf8d890];
const GI_DONG = [0x2c5c58, 0x54988c];
const DEN_LUA = [0xb4601c, 0xf4a43c, 0xffd880, 0xfffbe0];
const DO = [0x30182c, 0x6a2c30, 0xa04c38, 0xd07c50, 0xf4b888];
const NGA = [0x9c8c70, 0xd0c098, 0xf0e6c4, 0xffffff];
const CO = [
  [0x5c4a34, 0x86693c, 0xa8844c, 0xd0ac68, 0xf6dc9c],
  [0x3e2c34, 0x643f34, 0x8c5e40, 0xb48458, 0xe0b888],
  [0x50505a, 0x747068, 0x989080, 0xbcb498, 0xe8e2c8],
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
/** Cát vùi chân vật: đụn thoải hai bên, mặt gợn sóng, đỉnh bắt sáng. */
function vui(v, cx, day, r, cao) {
  for (let x = Math.ceil(cx - r); x <= cx + r; x++) {
    const a = (x - cx) / r;
    const h = cao * (1 - a * a) ** 1.4 + Math.sin(x * 0.9 + cx) * 0.4;
    const y0 = Math.round(day - Math.max(0, h));
    for (let y = y0; y <= day; y++)
      v.px(
        x,
        y,
        CAT[
          y === y0 ? (a < 0.2 ? 3 : 2) : (x + y * 2) % 6 === 0 || y === day ? 0 : a > 0.5 ? 1 : 2
        ],
      );
  }
}
/** Cỏ gai khô sát vật. */
function chanCo(v, ds, y0) {
  for (const x of ds) {
    v.px(x, y0, CO[0][0]);
    v.px(x + 1, y0, CO[0][0]);
    v.px(x, y0 - 1, CO[0][1]);
    v.px(x - 1, y0 - 2, CO[0][2]);
    v.px(x + 1, y0 - 1, CO[0][2]);
    v.px(x + 1, y0 - 2, CO[0][3]);
    v.px(x + 2, y0 - 1, CO[1][1]);
  }
}
/** Thớ đá ngang: xen lằn tối và lằn sáng lên các điểm thuộc dải `R`. */
function tho(v, R, hat, day = 4) {
  for (let y = 0; y < v.h; y++)
    for (let x = 0; x < v.w; x++) {
      if (!v.dac(x, y)) continue;
      const i = R.indexOf(v.mau(x, y));
      if (i < 1) continue;
      const k = (((Math.round(y + Math.sin(x * 0.28 + hat) * 1.2) + hat) % day) + day) % day;
      if (k === 0) v.px(x, y, R[i - 1]);
      else if (k === 1 && i < R.length - 1 && bam(x >> 2, y, hat) < 0.7) v.px(x, y, R[i + 1]);
    }
}
/** Đốm sao bốn cánh. */
function sao(v, x, y, R = CHAM) {
  v.px(x, y, R[5]);
  for (const [a, b] of [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ])
    v.px(x + a, y + b, R[4]);
}

// ------------------------------------------------------------------ CÂY
/** Cây khô: thân vặn thừng, cành ngang gấp khuỷu như khung giàn. */
function cayKho(m, d) {
  const v = new Tranh(32, 48);
  const R = [VANG, GO, XAM][m];
  v.khoi(
    [
      [
        [12, 45, 3.6, 17, 32, 2.6],
        [17, 32, 2.4, 13, 18, 1.8],
        [13, 18, 1.6, 17, 5, 0.8],
        [15, 27, 1.5, 26, 25, 1.1],
        [26, 25, 1, 28, 17, 0.6],
        [14, 19, 1.3, 4, 17, 0.9],
        [4, 17, 0.8, 3, 10, 0.5],
        [15, 11, 0.9, 24, 9, 0.5],
      ],
      [
        [19, 45, 3.6, 13, 34, 2.6],
        [13, 34, 2.4, 18, 21, 1.8],
        [18, 21, 1.5, 10, 11, 1],
        [10, 11, 0.8, 11, 4, 0.5],
        [18, 22, 1.4, 28, 20, 0.9],
        [28, 20, 0.8, 27, 11, 0.5],
        [14, 31, 1.3, 4, 28, 0.8],
        [4, 28, 0.7, 5, 22, 0.4],
      ],
      [
        [15, 45, 4, 15, 33, 3],
        [14, 34, 2.2, 7, 22, 1.4],
        [17, 34, 2.2, 23, 20, 1.5],
        [7, 22, 1.1, 9, 8, 0.6],
        [7, 22, 0.8, 2, 19, 0.5],
        [23, 20, 1.2, 20, 7, 0.7],
        [23, 20, 1, 30, 15, 0.6],
        [21, 12, 0.7, 27, 7, 0.4],
      ],
    ][d],
    (x, y, s) =>
      tong(
        R,
        s * 0.98 +
          (Math.sin(x * 1.1 + y * 0.8) > 0.45 ? -0.24 : 0.04) +
          (bam(x, y >> 2, 11) - 0.5) * 0.14,
      ),
    { dinh: 0.4, day: 2.8 },
  );
  v.vien(VIEN);
  vui(v, [13, 18, 15][d], 47, 11, 4);
  chanCo(v, [[24], [5], [26]][d], 47);
  bong(v, 15, 46.4, 14, 1.6);
  return v;
}
/** Keo gai: thân xoè nan quạt, tán mỏng dẹt như mặt bàn, gai nhạt dưới mép. */
function keo(m, d) {
  const v = new Tranh(32, 32);
  const R = m === 0 ? LUC_NHAT : UA;
  const [g, tan] = [
    [14, [[15.5, 9, 15, 4.6]]],
    [
      17,
      [
        [9, 13, 8.6, 3.4],
        [20, 7.6, 11, 4],
      ],
    ],
    [
      13,
      [
        [23, 14, 8.4, 3.2],
        [11.6, 8, 11, 4.2],
      ],
    ],
    [
      16,
      [
        [6.6, 15, 6.4, 2.8],
        [25, 13, 6.6, 3],
        [15.5, 7, 9.6, 4],
      ],
    ],
  ][d];
  const ong = [[g, 30, 2.2, g, 24, 1.8]];
  for (const [cx, cy, rx] of tan)
    for (const q of [-0.6, 0, 0.6]) ong.push([g, 25, 1.1, cx + rx * q, cy + 2, 0.6]);
  v.khoi(ong, vo(GO, 21 + d), { dinh: 0.3, day: 1.8 });
  v.vien(VIEN);
  tan.forEach(([cx, cy, rx, ry], i) => {
    lop(v, (t) => {
      for (let x = Math.ceil(cx - rx); x < cx + rx; x++) {
        const a = (x + 0.5 - cx) / rx;
        const cao = ry * (1 - Math.abs(a) ** 3) ** 0.7 + bam(x >> 1, i, 23 + d) * 1.2;
        const y1 = cy + 1.6 - a * a * 1.2 - (x % 3 === 0 ? 1 : 0);
        for (let y = Math.round(cy - cao); y <= y1; y++)
          t.px(
            x,
            y,
            tong(
              R,
              0.2 +
                ((y1 - y) / (cao + 1.6)) * 0.7 -
                a * 0.14 +
                (bam(x >> 1, y, 25 + i) - 0.5) * 0.36,
            ),
          );
      }
    });
    for (const q of [-0.8, -0.3, 0.3, 0.8]) {
      const [x, y] = [Math.round(cx + rx * q), Math.round(cy + 3)];
      if (v.s.inside(x, y) && !v.dac(x, y)) v.px(x, y, NGA[2]);
    }
  });
  vui(v, g, 31, 8, 2.4);
  chanCo(v, [[24], [5], [25], [26]][d], 31);
  bong(v, g, 30.4, 13, 1.4);
  return v;
}
/** Cổ thụ hóa đá: thân đá vân vòng gãy bậc, lõi nứt lộ tinh thể chàm. */
function coThu(m, d) {
  const v = new Tranh(64, 64);
  const R = m === 0 ? DA : [0x1c1a34, 0x352c3c, 0x5a4640, 0x826448, 0xb08c60, 0xdcc090];
  v.khoi(
    [
      [
        [30, 58, 13, 31, 34, 9],
        [28, 36, 7, 22, 12, 5.4],
        [37, 36, 6, 45, 19, 4.4],
        [44, 26, 2.4, 56, 23, 1.8],
        [23, 26, 2.4, 10, 22, 1.8],
        [18, 60, 4, 5, 62, 1.4],
        [42, 60, 4, 58, 62, 1.4],
      ],
      [
        [33, 58, 13, 31, 40, 9.6],
        [35, 40, 7.4, 41, 11, 5.4],
        [26, 42, 5.4, 16, 25, 4],
        [17, 28, 2.2, 6, 27, 1.6],
        [40, 24, 2.4, 53, 18, 1.8],
        [20, 60, 4, 6, 62, 1.4],
        [46, 60, 4, 60, 62, 1.4],
      ],
    ][d],
    (x, y, s) => {
      const van = Math.sin(x * 0.9 + Math.sin(y * 0.18 + d) * 3) > 0.6 ? -0.24 : 0;
      return tong(
        R,
        s * 1.02 + van + (y % 9 < 1 ? -0.18 : 0) + (bam(x >> 1, y >> 2, 31) - 0.5) * 0.16,
      );
    },
    { dinh: 1, day: 9 },
  );
  v.vien(VIEN);
  // mặt gãy phẳng lộ vòng tuổi
  for (const [cx, cy, rx] of d
    ? [
        [42, 7.6, 5],
        [15, 22.6, 3.6],
      ]
    : [
        [21, 8.4, 5],
        [46, 16, 4],
      ])
    lop(v, (t) => {
      for (let y = Math.floor(cy - 2.4); y <= cy + 2.4; y++)
        for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
          const q = Math.hypot((x + 0.5 - cx) / rx, (y + 0.5 - cy) / 2.4);
          if (q < 1.05) t.px(x, y, R[q < 0.3 ? 2 : q < 0.6 ? 5 : q < 0.8 ? 3 : 4]);
        }
    });
  // khe nứt lộ tinh thể
  const [nx, ny] = d ? [32, 47] : [30, 45];
  for (let y = ny - 11; y <= ny + 10; y++) {
    const w = 3.6 * (1 - Math.abs(y - ny) / 11) ** 0.7;
    const cx = nx + Math.sin(y * 0.5) * 1.6;
    for (let x = Math.round(cx - w); x <= cx + w; x++)
      if (v.dac(x, y))
        v.px(
          x,
          y,
          x < cx - w + 1
            ? VIEN
            : CHAM[(x * 2 + y) % 5 === 0 ? 4 : (x + y) % 3 === 0 ? 3 : (x + y) % 2 ? 2 : 1],
        );
  }
  sao(v, nx, ny - 2);
  sao(v, nx + 1, ny + 4);
  vui(v, 32, 63, 31, 6);
  vui(v, d ? 12 : 52, 63, 11, 3);
  chanCo(v, [8, 24, 50], 63);
  bong(v, 32, 61.6, 31, 2.4);
  return v;
}
/** Liễu muối: chùm lông mảnh như đuôi ngựa, ngọn trắng muối. */
function lieu(m, d) {
  const v = new Tranh(32, 48);
  const R = m === 0 ? LUC : LUC_NHAT;
  const ong = d
    ? [
        [18, 46, 2.6, 13, 30, 1.8],
        [13, 30, 1.6, 18, 12, 0.9],
        [14, 32, 1.4, 5, 19, 0.7],
        [15, 26, 1.2, 25, 17, 0.7],
      ]
    : [
        [13, 46, 2.6, 17, 32, 1.8],
        [17, 32, 1.6, 13, 11, 0.9],
        [16, 34, 1.4, 26, 21, 0.7],
        [16, 26, 1.2, 6, 18, 0.7],
      ];
  v.khoi(ong, vo(GO, 41), { dinh: 0.4, day: 2.2 });
  v.vien(VIEN);
  const chum = d
    ? [
        [5, 19, 9],
        [25, 17, 11],
        [18, 11, 13],
        [12, 24, 8],
      ]
    : [
        [26, 21, 9],
        [6, 18, 10],
        [13, 10, 13],
        [19, 23, 8],
      ];
  chum.forEach(([cx, cy, r], c) =>
    lop(
      v,
      (t) => {
        for (let i = 0; i < 15; i++) {
          const a = -1.75 + (i / 14) * 3.5;
          const l = r * (0.72 + bam(i, c, 43 + d) * 0.4);
          for (let k = 0; k < l; k += 0.7) {
            const x = cx + Math.sin(a) * k * 0.8;
            const y = cy - Math.cos(a) * k * 0.62 + (k * k) / (r * 1.6);
            if (x < 0 || x > 31 || y > 44) break;
            t.px(
              x,
              y,
              k > l - 1.4
                ? NGA[3]
                : R[
                    Math.min(
                      5,
                      (k < l * 0.3 ? 1 : k < l * 0.65 ? 2 : 3) +
                        (i % 3 === 0 ? 1 : 0) -
                        (a > 1 ? 1 : 0),
                    )
                  ],
            );
          }
        }
      },
      { vien: R[0], sang: 0.8, khuat: 0.9 },
    ),
  );
  vui(v, 15, 47, 10, 2);
  chanCo(v, [4, 24], 47);
  bong(v, 15, 46.4, 11, 1.6);
  return v;
}
/** Chà là: thân bẹ vảy cong, vài tàu lá xơ rũ, buồng quả đỏ. */
function chaLa(m, d) {
  const v = new Tranh(32, 48);
  const R = m === 0 ? UA : LUC;
  const [x0, x1, yn] = d ? [21, 14, 13] : [11, 17, 10];
  lop(v, (t) => {
    for (let y = yn; y < 46; y++) {
      const q = (46 - y) / (46 - yn);
      const cx = x0 + (x1 - x0) * Math.sin((q * Math.PI) / 2);
      const w = 2.4 + (1 - q) ** 3 * 1.6;
      for (let x = Math.round(cx - w); x <= cx + w; x++) {
        const o = (y + (x > cx ? 2 : 0)) % 4;
        t.px(x, y, tong(GO, 0.74 - ((x - cx) / w) * 0.34 + (o === 0 ? -0.34 : o === 1 ? 0.2 : 0)));
      }
    }
  });
  const la = d ? [-2.2, -1.5, -0.5, 0.7, 1.6, 2.3] : [-2.3, -1.4, -0.7, 0.4, 1.3, 2.1];
  la.forEach((a, i) =>
    lop(
      v,
      (t) => {
        const l = 13 - (i % 3) * 2;
        for (let k = 1; k < l; k += 0.5) {
          const x = x1 + Math.sin(a) * k;
          const y = yn - Math.cos(a) * k * 0.7 + (k * k) / 22;
          t.px(x, y, R[4]);
          const h = Math.min(4, (l - k) * 0.5 + 0.6) * (Math.floor(k * 2) % 3 ? 1 : 0.4);
          for (let j = 1; j <= h; j++)
            t.px(x + (a < 0 ? -0.4 : 0.4) * j, y + j, R[j < h - 1 ? 2 : 3]);
        }
      },
      { vien: R[0] },
    ),
  );
  // buồng quả
  for (let k = 0; k < 9; k++) {
    const [x, y] = [x1 + (d ? 1 : -3) + (k % 3), yn + 3 + Math.floor(k / 3) + (k % 2)];
    v.px(x, y, DO[k % 3 === 0 ? 4 : 3]);
    v.px(x, y + 1, DO[2]);
  }
  vui(v, x0, 47, 10, 3);
  chanCo(v, [d ? 6 : 23], 47);
  bong(v, x0, 46.4, 11, 1.6);
  return v;
}
/** Gai non: thân quấn vải, nhánh gai so le, chỏm lá con. */
function gaiNon(m, d) {
  const v = new Tranh(32, 32);
  const R = m === 0 ? LUC_NHAT : UA;
  const nhanh = [
    [
      [15, 30, 1.7, 15, 9, 0.9],
      [15, 19, 0.9, 23, 12, 0.5],
      [15, 16, 0.8, 8, 10, 0.5],
    ],
    [
      [13, 30, 1.7, 16, 17, 1.1],
      [16, 17, 0.9, 11, 7, 0.5],
      [16, 17, 0.9, 24, 9, 0.5],
    ],
    [
      [17, 30, 1.7, 14, 18, 1.1],
      [14, 18, 0.9, 20, 6, 0.5],
      [15, 21, 0.8, 6, 15, 0.5],
    ],
  ][d];
  v.khoi(nhanh, vo(GO, 51 + d), { dinh: 0.3, day: 1.4 });
  const [g0, , , g1] = nhanh[0];
  for (let y = 21; y < 29; y++) {
    const x = Math.round(g0 + ((g1 - g0) * (30 - y)) / 13 / (d === 0 ? 1.6 : 1));
    for (let q = -2; q < 4; q++) v.px(x + q, y, DO[(y + q) % 3 === 0 ? 1 : q < 1 ? 3 : 2]);
  }
  v.vien(VIEN);
  for (const [a, b, , c, e] of nhanh)
    for (const q of [0.45, 0.7, 1]) {
      const [x, y] = [Math.round(a + (c - a) * q), Math.round(b + (e - b) * q)];
      if (y > 19) continue;
      for (const [i, j, k] of [
        [-1, -1, 4],
        [0, -2, 4],
        [1, -1, 3],
        [-2, 0, 3],
        [2, 0, 2],
        [-1, 1, 2],
        [1, 1, 1],
        [0, -1, 3],
        [-1, 0, 3],
        [1, 0, 2],
      ])
        v.px(x + i, y + j, R[k]);
      if (v.s.inside(x + 3, y - 2) && !v.dac(x + 3, y - 2)) v.px(x + 3, y - 2, NGA[2]);
      if (v.s.inside(x - 3, y - 2) && !v.dac(x - 3, y - 2)) v.px(x - 3, y - 2, NGA[2]);
    }
  vui(v, g0, 31, 8, 2.4);
  bong(v, g0, 30.4, 10, 1.4);
  return v;
}
/** Quỳnh cát: thân mọng có sống gai, đoá hoa đêm to xoè trên đỉnh. */
function quynh(m, d) {
  const v = new Tranh(32, 32);
  const H =
    m === 0 ? [0x8c84a0, 0xc8bccc, 0xf0e6dc, 0xffffff] : [0xa07840, 0xd4b060, 0xf4dc94, 0xfff8d8];
  const cot = [
    [
      [15, 30, 4, 14],
      [23, 27, 2.8, 18],
      [7, 28, 2.6, 21],
    ],
    [
      [11, 30, 3.8, 16],
      [20, 30, 3.4, 12],
    ],
    [
      [18, 30, 4, 17],
      [9, 29, 3.2, 12],
      [26, 28, 2.4, 22],
    ],
  ][d];
  for (const [cx, y1, r, y0] of cot)
    lop(v, (t) => {
      for (let y = y0; y <= y1; y++) {
        const w = r * Math.min(1, Math.sqrt((y - y0 + 0.8) / r));
        for (let x = Math.ceil(cx - w); x <= cx + w; x++) {
          const a = (x - cx) / r;
          const song = (((x - cx) % 3) + 3) % 3 === 1;
          t.px(
            x,
            y,
            song && y % 3 === 0 ? NGA[2] : tong(LUC, 0.56 - a * 0.34 + (song ? 0.16 : -0.06)),
          );
        }
      }
    });
  for (const [cx, cy, r] of [
    [
      [15, 10, 6.4],
      [23, 16, 3.6],
    ],
    [
      [20, 8, 6.4],
      [10, 14, 4],
    ],
    [
      [9, 8.6, 6.4],
      [19, 15, 4.4],
    ],
  ][d])
    lop(
      v,
      (t) => {
        for (let i = 0; i < 9; i++) {
          const a = (i / 9) * Math.PI * 2 - Math.PI / 2;
          for (let k = 0; k < r; k += 0.5) {
            const w = Math.sin((k / r) * Math.PI * 0.8) * 1.2;
            for (let q = -w; q <= w; q += 0.5)
              t.px(
                cx + Math.cos(a) * k - Math.sin(a) * q,
                cy + (Math.sin(a) * k + Math.cos(a) * q) * 0.8,
                H[
                  Math.max(
                    0,
                    (k > r * 0.55 ? 3 : 2) -
                      (Math.sin(a) > 0.4 ? 1 : 0) -
                      (Math.abs(q) > 0.9 ? 1 : 0),
                  )
                ],
              );
          }
        }
        for (const [a, b] of [
          [0, 0],
          [-1, 0],
          [1, 0],
          [0, -1],
        ])
          t.px(cx + a, cy + b, DEN_LUA[a ? 1 : 2]);
      },
      { vien: H[0], sang: 0.8, khuat: 0.9 },
    );
  vui(v, 16, 31, 13, 2.6);
  chanCo(v, [[27], [27], [2]][d], 31);
  bong(v, 16, 30.4, 13, 1.4);
  return v;
}
/** Mộc ánh sao: tán là mảng đêm chàm, sao nối nhau thành chòm. */
function mocSao(m, d) {
  const v = new Tranh(32, 48);
  const R = m === 0 ? CHAM : BAC;
  v.khoi(
    d
      ? [
          [19, 46, 3, 13, 34, 2],
          [13, 34, 1.8, 18, 20, 1.2],
          [14, 32, 1, 5, 25, 0.6],
        ]
      : [
          [12, 46, 3, 18, 33, 2],
          [18, 33, 1.8, 14, 20, 1.2],
          [17, 32, 1, 27, 26, 0.6],
        ],
    vo([0x0e0c20, 0x1c1834, 0x322c50, 0x544c78], 61),
    { dinh: 0.4, day: 2.8 },
  );
  v.vien(0x0a0818);
  (d
    ? [
        [6, 23, 6, 4],
        [23, 20, 8, 5],
        [11, 14, 9, 6],
        [20, 8, 9.6, 6],
      ]
    : [
        [26, 24, 5.6, 4],
        [8, 19, 7.6, 5],
        [21, 14, 9.6, 6.4],
        [12, 8, 9.6, 6],
      ]
  ).forEach((c, i) =>
    lop(
      v,
      (t) => t.tan([c], [R[0], R[0], R[1], R[1], R[2], R[3]], { hat: 63 + d * 5 + i, la: 3 }),
      { vien: 0x0a0818 },
    ),
  );
  const S = d
    ? [
        [6, 22],
        [11, 13],
        [19, 6],
        [25, 11],
        [24, 20],
      ]
    : [
        [26, 23],
        [23, 14],
        [13, 6],
        [7, 11],
        [8, 19],
      ];
  for (let i = 1; i < S.length; i++) {
    const [[a, b], [c, e]] = [S[i - 1], S[i]];
    const n = Math.max(Math.abs(c - a), Math.abs(e - b));
    for (let k = 1; k < n; k++)
      if (k % 2) v.px(Math.round(a + ((c - a) * k) / n), Math.round(b + ((e - b) * k) / n), R[3]);
  }
  for (const [x, y] of S) sao(v, x, y, R);
  for (const [x, y] of [
    [4, 33],
    [28, 35],
    [25, 40],
    [7, 39],
  ])
    if (!v.dac(x, y)) v.px(x, y, R[3]);
  vui(v, 15, 47, 10, 3);
  bong(v, 15, 46.4, 12, 1.6);
  return v;
}

// ------------------------------------------------------------------ THẢM (16 x 16)
const o16 = () => new Tranh(16, 16);
/** Cỏ cát: búi lá cứng xoè từ gò cát nhỏ, ngọn sáng quặp nhẹ. */
function co(m, d) {
  const v = o16();
  const cx = [7, 5, 10][d];
  kho(
    v,
    [
      [
        [6, 14, 3, 4, 0.6, 2],
        [7, 14, 8, 1, 0, 1],
        [8, 14, 12, 5, 0.8, 1],
        [6, 14, 0, 9, 0.8, 2],
        [8, 14, 15, 10, 0.8, 2],
      ],
      [
        [4, 14, 2, 5, 0, 2],
        [5, 14, 8, 2, 0.8, 1],
        [6, 14, 13, 7, 1, 1],
        [5, 14, 11, 12, 0.6, 3],
      ],
      [
        [9, 14, 6, 3, 0.8, 1],
        [10, 14, 12, 4, 0, 2],
        [9, 14, 2, 8, 1, 1],
        [11, 14, 15, 8, 0.6, 2],
        [9, 14, 4, 12, 0.6, 3],
      ],
    ][d],
    CO[m],
  );
  vui(v, cx, 15, 5, 1.6);
  return v;
}
/** Hoa sa mạc: lá mọng ép đất, đoá hình sao năm cánh. */
function hoaSaMac(m, d) {
  const v = o16();
  const H = m === 0 ? NGA : [0x9c7434, 0xc9a050, 0xf0d484, 0xfff8d0];
  for (const [x, y] of [
    [
      [5, 6],
      [11, 11],
    ],
    [
      [10, 5],
      [4, 11],
    ],
    [
      [8, 8],
      [13, 4],
      [2, 13],
    ],
  ][d]) {
    for (const [a, b, c] of [
      [-3, 1, 2],
      [-2, 2, 1],
      [3, 1, 2],
      [2, 2, 1],
      [0, 3, 1],
      [-1, 3, 3],
      [1, 3, 2],
    ])
      v.px(x + a, y + b, LUC[c]);
    for (const [a, b, c] of [
      [0, -3, 3],
      [0, -2, 3],
      [-1, -1, 2],
      [0, -1, 2],
      [1, -1, 2],
      [-3, -1, 3],
      [-2, -1, 3],
      [3, -1, 2],
      [2, -1, 2],
      [-1, 0, 2],
      [1, 0, 1],
      [-2, 2, 2],
      [-1, 1, 2],
      [1, 1, 1],
      [2, 2, 1],
      [0, 1, 1],
    ])
      v.px(x + a, y + b, H[c]);
    v.px(x, y, DO[3]);
  }
  return v;
}
/** Bụi sa mạc: cành gai toả tia từ gốc, ruột rối màu chàm. */
function bui(m, d) {
  const v = o16();
  const R =
    m === 0
      ? [GO[0], GO[1], 0x5a4236, 0x80604a, 0xaa8860, 0xd4b482]
      : [0x1c2438, 0x303e44, 0x4c5e54, 0x6e8068, 0x98a884, 0xc4d0a8];
  const [cx, r] = [
    [8, 6.6],
    [7.2, 5.6],
    [8.2, 7],
  ][d];
  // ruột bụi: đám cành rối tối màu, thấp
  for (let y = 9; y < 15; y++)
    for (let x = 1; x < 15; x++) {
      const q = Math.hypot((x + 0.5 - cx) / (r * 0.8), (y + 0.5 - 13) / 4);
      if (q < 0.95 - bam(x, y, 83 + d) * 0.4) v.px(x, y, R[bam(x, y, 84 + d) < 0.35 ? 1 : 0]);
    }
  // cành toả tia từ gốc, dài ngắn không đều, mỗi cành đâm một hai gai
  for (let i = 0; i < 9; i++) {
    const g = 0.12 + (i / 8) * 0.76 + (bam(i, d, 85) - 0.5) * 0.08;
    const dai = r * (0.95 + bam(i, d, 86) * 0.5);
    const [ux, uy] = [-Math.cos(g * Math.PI), -Math.sin(g * Math.PI)];
    for (let k = 1; k < dai; k += 0.5) {
      const [x, y] = [cx + ux * k * 1.05, 13.4 + uy * k + (k / dai) ** 2 * 1.2];
      if (x < 0 || x >= 16 || y < 0) continue;
      v.px(x, y, R[k > dai * 0.75 ? 5 : k > dai * 0.4 ? 4 - (i % 2) : 2]);
    }
    const k = dai * (0.45 + bam(i, d, 87) * 0.25);
    const [x, y] = [cx + ux * k * 1.05 + (i % 2 ? 1 : -1), 13.2 + uy * k];
    if (x >= 0 && x < 16 && !v.dac(x, y)) v.px(x, y, R[3]);
  }
  vui(v, cx, 15, 7, 1.6);
  return v;
}
/** Vỏ hạt: càng, khoang giáp, đuôi có ngòi. */
const VO_HAT = [
  [
    "..33.....",
    ".3443..3.",
    "34..33.34",
    "34...3334",
    ".3444433.",
    "..34432..",
    "...32....",
    "..32.....",
    "..2......",
  ],
  [
    "......44.",
    ".....4334",
    ".........",
    "...443..3",
    "..43333..",
    ".433332..",
    ".3333322.",
    "..22222..",
    "3..1.1..2",
  ],
  [
    "..333....",
    ".34..33..",
    ".3....33.",
    ".......34",
    "......343",
    ".....343.",
    "...4432..",
    "..4332...",
    ".332.....",
  ],
];
function voHat(m, d) {
  const v = o16();
  const R = [DO, VANG, [0x15132a, 0x2a2640, 0x443e58, 0x6a6480, 0xa8a4bc]][m];
  lop(
    v,
    (t) =>
      VO_HAT[d].forEach((h, y) =>
        [...h].forEach((c, x) => c !== "." && t.px(x + 3, y + 3, R[Number(c)])),
      ),
    { sang: 0.65, khuat: 0.8 },
  );
  for (const [x, y] of [
    [
      [2, 12],
      [13, 13],
    ],
    [
      [13, 5],
      [1, 5],
    ],
    [
      [2, 13],
      [13, 11],
    ],
  ][d]) {
    v.px(x, y, R[3]);
    v.px(x + 1, y, R[2]);
    v.px(x, y + 1, R[1]);
  }
  vui(v, [6, 9, 5][d], 15, 5, 1.4);
  return v;
}
function nam(m, d) {
  const v = o16();
  const M = m === 0 ? VANG : DO;
  for (const [cx, cy, r, h] of d
    ? [
        [4.6, 9, 3, 5],
        [11, 5.6, 3.8, 9],
      ]
    : [
        [6, 5, 4, 9],
        [12, 10, 2.6, 4],
      ]) {
    for (let y = Math.floor(cy); y < Math.min(15, cy + h); y++)
      for (let q = -1; q < 2; q++) v.px(cx + q, y, NGA[q < 0 ? 3 : q ? 0 : 2]);
    // mũ tròn như quả trứng chưa bung
    for (let y = Math.floor(cy - r); y <= cy + 1; y++)
      for (let x = Math.floor(cx - r); x <= cx + r; x++) {
        const [a, b] = [(x + 0.5 - cx) / r, (y + 0.5 - cy) / r];
        if (a * a + b * b > 1 && !(b > 0 && Math.abs(a) < 0.96)) continue;
        v.px(
          x,
          y,
          y > cy ? M[1] : (x + y * 2) % 5 === 0 ? M[4] : tong(M, 0.66 - a * 0.26 - b * 0.1),
        );
      }
  }
  v.vien(VIEN, { sang: 0.65, khuat: 0.8 });
  vui(v, 8, 15, 7, 1.4);
  return v;
}
/** Địa y: vảy cam xếp ngói từng cụm hoa thị. */
function diaY(m, d) {
  const v = o16();
  const R =
    m === 0 ? [0x84442c, 0xc06c38, 0xe89c58, 0xfcd49c] : [CO[0][0], CO[0][1], CO[0][3], CO[0][4]];
  for (const [cx, cy, r] of [
    [
      [5, 6, 4],
      [11, 10, 3.6],
      [12, 4, 2],
      [4, 12, 2],
    ],
    [
      [9.6, 6, 4.4],
      [4, 10.6, 3],
      [11.6, 13, 2],
    ],
  ][d])
    for (let y = 0; y < 16; y++)
      for (let x = 0; x < 16; x++) {
        const [dx, dy] = [x + 0.5 - cx, (y + 0.5 - cy) * 1.15];
        const q = Math.hypot(dx, dy) / r;
        const thuy = Math.cos(Math.atan2(dy, dx) * 6) * 0.16;
        if (q > 0.94 + thuy) continue;
        v.px(x, y, R[q > 0.72 + thuy ? 0 : q < 0.24 ? 3 : thuy < -0.06 ? 1 : 2]);
      }
  return v;
}
function lau(m, d) {
  const v = o16();
  const R = m === 0 ? LUC.slice(1) : CO[0];
  const D = [
    [
      [4, 15, 2, 2, -0.4, 2],
      [7, 15, 8, 0, 0, 1],
      [9, 15, 13, 3, 0.6, 2],
    ],
    [
      [4, 15, 4, 1, 0, 1],
      [8, 15, 10, 3, 0.4, 2],
      [10, 15, 14, 5, 0.8, 1],
    ],
  ][d];
  kho(
    v,
    [
      ...D,
      [5, 15, 0, 8, -0.8, 2],
      [6, 15, 5, 7, 0, 3],
      [9, 15, 15, 9, 0.8, 2],
      [8, 15, 11, 9, 0.4, 3],
    ],
    R,
  );
  for (const [, , x, y] of D)
    for (let k = 0; k < 6; k++) {
      v.px(x, y + k, k % 2 ? CAT[1] : CAT[3]);
      v.px(x + 1, y + k, k < 5 ? CAT[k % 2 ? 0 : 2] : CO[0][0]);
      if (k > 1 && k < 5) v.px(x - 1, y + k, CAT[2]);
    }
  return v;
}
/** Vệt cát: ba gợn lưỡi liềm sáng đỉnh, bóng chàm dưới sườn. */
function vetCat(m, d) {
  const v = o16();
  const R = m === 0 ? [0xb09a6c, 0xe8d8ac, 0xfcf2d0] : [0x9c8058, 0xc8ac78, 0xe8d4a4];
  for (const [x0, y0, l, h] of [
    [
      [0, 5, 12, 2.4],
      [3, 10, 13, 2.6],
      [1, 14, 9, 1.6],
    ],
    [
      [4, 4, 12, 2.2],
      [0, 9, 13, 2.8],
      [6, 13, 9, 1.6],
    ],
  ][d])
    for (let k = 0; k < l; k++) {
      const y = Math.round(y0 - Math.sin((k / (l - 1)) * Math.PI) * h);
      v.px(x0 + k, y, R[2]);
      if (k > 1 && k < l - 2) v.px(x0 + k, y + 1, R[1]);
      if (k > 0 && k < l - 1) v.px(x0 + k, y + (k > 1 && k < l - 2 ? 2 : 1), R[0]);
    }
  return v;
}
/** Linh thảo cát lạnh: hoa thị lá mọng nhọn, viền sáng lạnh. */
function linhThao(m, d) {
  const v = o16();
  const R = m === 0 ? CHAM.slice(1) : BAC.slice(1);
  const n = d ? 6 : 8;
  lop(
    v,
    (t) => {
      for (const lp of [0, 1])
        for (let i = 0; i < n; i++) {
          const a = (i / n) * Math.PI * 2 + lp * (Math.PI / n);
          const l = lp ? 4 : 7;
          for (let k = 0; k < l; k += 0.5) {
            const w = Math.min(1.3, (l - k) * 0.5);
            for (let q = -w; q <= w; q += 0.5)
              t.px(
                7.5 + Math.cos(a) * k - Math.sin(a) * q,
                8 + (Math.sin(a) * k + Math.cos(a) * q) * 0.8,
                R[k > l - 1.6 ? 4 : q < 0 ? 2 + lp : 1 + lp],
              );
          }
        }
    },
    { vien: m === 0 ? CHAM[0] : BAC[0] },
  );
  v.px(7, 7, 0xffffff);
  v.px(8, 7, 0xffffff);
  v.px(7, 8, 0xffffff);
  v.px(8, 8, R[3]);
  return v;
}
/** Sáu khóm cỏ cao (ô có luật chơi riêng): cỏ gai đồng kín ô, bông khô sáng đầu ngọn. */
function coCao(d) {
  const v = o16();
  const R = CO[d % 2];
  for (let i = 0; i < 16; i++) {
    const x = 1.4 + ((i * 7) % 16) * 0.82;
    const lech = (x - 7.5) / 7.5;
    const h = (8 + bam(i, d, 91) * 6) * (1 - lech * lech * 0.55);
    const g = 15 - lech * lech * 2.2;
    const x1 = Math.max(0, Math.min(15, x + lech * 2 + (bam(i, d, 93) - 0.5) * 3.6));
    kho(v, [[x, g, x1, g - h, x1 > x ? 0.6 : -0.6, 1 + (i % 3)]], R);
    if (d > 2 && i % 5 === 0)
      for (let k = 0; k < 4; k++) {
        v.px(x1, g - h + k, CAT[k % 2 ? 1 : 3]);
        v.px(Math.min(15, x1 + 1), g - h + k, CAT[2]);
      }
  }
  return v;
}

// Bãi cỏ trống: bốn loài dùng chung ở `bai-hoa.mjs`, gộp thành hai loại (trần 28 loại ở bậc Vừa), màu của vùng.
const LA_BAI = [LUC[2], LUC[3], LUC[4]];
const BAI_CUC = [
  [NGA[1], 0xffffff, 0xffffff, DEN_LUA[1]],
  [DO[1], DO[2], DO[3], DEN_LUA[2]],
];
const BAI_CHUONG = [
  [CHAM[1], CHAM[2], CHAM[3], CHAM[4]],
  [0x5a3468, 0x8a549a, 0xb888c4, 0xe8ccec],
];
const BAI_LI_TI = [
  [0xf4ecd0, 0xffffff],
  [CHAM[2], CHAM[3]],
];

// ------------------------------------------------------------------ ĐÁ + CẢNH
/** Tảng sa thạch: khối góc cạnh phủ thớ ngang, viền riêng. */
function da(v, cx, cy, rx, ry, hat, { R = DA, day = 4, ...them } = {}) {
  lop(
    v,
    (t) => {
      khoiDa(t, { cx, cy, rx, ry, hat, R, RR: CO[0], ...them });
      if (day) tho(t, R, hat, day);
    },
    { sang: 0.72, khuat: 0.88 },
  );
}
function daVang(_m, d) {
  const v = o16();
  if (d === 0) da(v, 8, 8, 7.4, 6.4, 3);
  else if (d === 1) {
    da(v, 5.6, 7.6, 5.4, 6.4, 5);
    da(v, 12, 10.4, 3.8, 4.2, 7);
  } else if (d === 2) da(v, 8, 8.4, 6.4, 6.8, 9, { n: 6 });
  else {
    da(v, 10.6, 7.6, 5, 6.4, 11);
    da(v, 4.2, 10.6, 4, 4.4, 13);
  }
  vui(v, [10, 7, 9, 6][d], 15, 7, 2.4);
  chanCo(v, [[1], [13], [2], [12]][d], 15);
  return v;
}
/** Đá bào lớp: chồng đĩa đá mỏng lệch nhau. */
function daBao(_m, d) {
  const v = o16();
  [
    [
      [8, 12, 7, 2.4],
      [7, 9, 5.4, 2],
      [8.6, 6, 6.4, 2],
      [7, 3, 4, 1.8],
    ],
    [
      [7, 12, 6.4, 2.4],
      [8.4, 9, 6.6, 2],
      [6.4, 6, 4, 2],
    ],
    [
      [8, 12, 7.4, 2.4],
      [9, 9, 5, 2],
      [10, 6, 4, 2],
      [9, 3.4, 5.4, 1.8],
    ],
    [
      [6, 11.6, 5.6, 2.4],
      [5, 8.6, 4.4, 2],
      [12, 12, 3.6, 2],
      [6, 5.6, 5, 2],
    ],
  ][d].forEach(([cx, cy, rx, ry], i) =>
    lop(
      v,
      (t) => {
        for (let y = Math.floor(cy - ry); y <= cy + ry; y++)
          for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
            const [a, b] = [(x + 0.5 - cx) / rx, (y + 0.5 - cy) / ry];
            if (Math.abs(a) ** 3 + Math.abs(b) ** 2 > 1) continue;
            t.px(
              x,
              y,
              tong(
                i % 2 ? DA_DO : DA,
                0.62 - a * 0.22 - b * 0.3 + (bam(x >> 1, y, 101 + i) - 0.5) * 0.14,
              ),
            );
          }
      },
      { sang: 0.75, khuat: 0.9 },
    ),
  );
  vui(v, [11, 5, 5, 9][d], 15, 7, 2);
  return v;
}
function cuoi(_m, d) {
  const v = o16();
  [
    [
      [5, 4.6, 3.8, 3],
      [11.6, 6, 3.6, 3.4],
      [6, 10.8, 4.4, 3.4],
      [12.6, 12, 2.6, 2.4],
    ],
    [
      [9, 4.4, 4.2, 3.2],
      [3.6, 8.4, 3.2, 3],
      [10.6, 10.6, 4.6, 3.6],
    ],
    [
      [4.6, 5.6, 4, 3.4],
      [12, 5.4, 3.2, 3],
      [8.6, 11.4, 5, 3.4],
    ],
    [
      [11, 4.6, 4, 3.2],
      [4.6, 7.6, 4, 3.6],
      [11.6, 11.4, 3.8, 3.2],
    ],
  ][d].forEach(([x, y, a, b], i) =>
    da(v, x, y, a, b, 41 + d * 7 + i, { n: 12, vat: 0.2, day: 0, R: DA_DO }),
  );
  vui(v, [3, 5, 14, 5][d], 15, 5, 1.6);
  return v;
}
/** Đá tảng xói mòn: khối lớn thủng hốc tổ ong. */
function daTang(_m, d) {
  const v = new Tranh(32, 32);
  for (const [x, y, a, b, h] of [
    [
      [19, 13, 12, 12, 51],
      [8, 20.6, 7.6, 8.6, 53],
    ],
    [
      [12, 13, 11.4, 12, 57],
      [24.4, 20, 7, 9, 59],
    ],
    [
      [16, 14, 15, 13, 61],
      [26, 25, 5.4, 5, 63],
    ],
  ][d])
    da(v, x, y, a, b, h, { n: 8, day: 6 });
  for (let i = 0, k = 0; i < 60 && k < 9; i++) {
    const cx = 3 + bam(i, d, 111) * 26;
    const cy = 5 + bam(i, d, 113) * 19;
    const [rx, ry] = [1.4 + bam(i, d, 115) * 1.6, 1.2 + bam(i, d, 117) * 1.4];
    if (
      [-1, 1].some(
        (q) =>
          !v.dac(Math.round(cx + q * (rx + 1.4)), Math.round(cy)) ||
          !v.dac(Math.round(cx), Math.round(cy + q * (ry + 1.4))),
      )
    )
      continue;
    if (DA.indexOf(v.mau(Math.round(cx), Math.round(cy))) < 2) continue;
    for (let y = Math.floor(cy - ry); y <= cy + ry + 1; y++)
      for (let x = Math.floor(cx - rx); x <= cx + rx + 1; x++) {
        const q = ((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2;
        if (q < 1) v.px(x, y, y > cy + ry * 0.2 ? DA[1] : DA[0]);
        else if (q < 2 && y > cy) v.px(x, y, DA[5]);
      }
    k++;
  }
  vui(v, [22, 9, 12][d], 31, 13, 5);
  vui(v, [6, 26, 27][d], 31, 6, 2);
  chanCo(v, [[1], [18], [24]][d], 31);
  return v;
}
/** Đá dài: gờ đá vuốt thon theo gió, một đầu tù một đầu nhọn. */
function daDai(_m, d) {
  const v = new Tranh(32, 16);
  [
    [[1, 30, 12.6, 0]],
    [
      [12, 31, 10.6, 1],
      [0, 14, 7.6, 0],
    ],
    [
      [0, 21, 11.6, 1],
      [19, 31, 6.4, 0],
    ],
  ][d].forEach(([x0, x1, cao, nguoc], i) =>
    lop(
      v,
      (t) => {
        for (let x = x0; x <= x1; x++) {
          const q0 = (x - x0) / (x1 - x0);
          const q = nguoc ? 1 - q0 : q0;
          const h =
            cao * Math.min(1, (q * 7) ** 0.6) * (1 - q ** 2.4 * 0.82) +
            (bam(x >> 2, i, 121 + d) - 0.5) * 1.4;
          for (let y = Math.round(15 - h); y < 15; y++) {
            const k = (15 - y) / cao;
            t.px(x, y, tong(DA, 0.34 + k * 0.44 - q0 * 0.16 + (bam(x >> 1, y, 123) - 0.5) * 0.12));
          }
        }
        tho(t, DA, 7 + d + i, 3);
      },
      { sang: 0.72, khuat: 0.88 },
    ),
  );
  vui(v, [24, 9, 15][d], 15, 9, 2.4);
  chanCo(v, [[6], [27], [28]][d], 15);
  return v;
}
/** Đá dựng: nấm đá, thân thót, mũ đá nặng đội trên. */
function daDung(_m, d) {
  const v = new Tranh(16, 32);
  lop(
    v,
    (t) => {
      for (let y = 9; y < 31; y++) {
        const w = 2.4 + Math.abs(y - (d ? 17 : 19)) ** 1.3 * 0.17;
        const cx = d ? 8.6 : 7.4;
        for (let x = Math.ceil(cx - w); x < cx + w; x++)
          t.px(x, y, tong(DA, 0.66 - ((x - cx) / w) * 0.32 + (bam(x, y >> 1, 131) - 0.5) * 0.14));
      }
      tho(t, DA, 3 + d, 4);
    },
    { sang: 0.72, khuat: 0.88 },
  );
  if (d) {
    da(v, 7.6, 6, 7.2, 5, 133, { R: DA_DO, day: 3 });
  } else {
    da(v, 8, 8.4, 7.4, 4, 135, { R: DA_DO, day: 3 });
    da(v, 7, 3.6, 4.6, 3, 137, { day: 0 });
  }
  vui(v, 8, 31, 7.6, 3.4);
  chanCo(v, [d ? 1 : 12], 31);
  return v;
}
/** Vách tầng: các bậc vàng nâu đỏ xen kẽ, thụt dần lên đỉnh phẳng. */
function vach(_m, d) {
  const v = new Tranh(32, 48);
  lop(
    v,
    (t) => {
      for (let y = 2; y < 47; y++) {
        const bac = Math.floor((y - 2) / 9);
        const [l, r] = d
          ? [
              [12, 30],
              [8, 30],
              [8, 31],
              [3, 31],
              [0, 31],
            ][bac]
          : [
              [2, 19],
              [2, 24],
              [1, 24],
              [0, 29],
              [0, 31],
            ][bac];
        for (
          let x = l + (bam(y >> 1, d, 141) < 0.4 ? 1 : 0);
          x <= r - (bam(y >> 1, d, 143) < 0.4 ? 1 : 0);
          x++
        ) {
          const g = (y - 2) % 9;
          const ran =
            Math.abs((((x + bac * 5) % 9) + 9) % 9) === 0 && bam(x >> 3, bac, 145) < 0.7
              ? -0.26
              : 0;
          t.px(
            x,
            y,
            tong(
              bac % 2 ? DA_DO : DA,
              (g === 0 ? 0.96 : g === 8 ? 0.14 : g === 4 ? 0.42 : 0.66) -
                ((x - l) / (r - l)) * 0.26 +
                ran +
                (bam(x >> 1, y, 147) - 0.5) * 0.12,
            ),
          );
        }
      }
    },
    { sang: 0.72, khuat: 0.88 },
  );
  // cát đọng trên bậc
  for (let x = 1; x < 31; x++)
    for (let y = 3; y < 44; y++)
      if (v.dac(x, y) && !v.dac(x, y - 1) && bam(x >> 2, d, 149) < 0.6) {
        v.px(x, y, CAT[3]);
        v.px(x, y + 1, CAT[2]);
      }
  da(v, d ? 6 : 26, 42, 5, 4.4, 151);
  vui(v, d ? 20 : 10, 47, 12, 5);
  chanCo(v, [d ? 1 : 24], 47);
  return v;
}
/** Cột điện: thân khía rãnh, đế vuông, gãy ba kiểu. */
function cot(_m, d) {
  const v = new Tranh(16, 32);
  const [y0, nghieng] = [
    [6, 0],
    [2, 0],
    [9, 0.12],
  ][d];
  lop(v, (t) => {
    for (let y = y0; y < 30; y++)
      for (let q = -4; q <= 4; q++) {
        if (y < y0 + (d === 0 ? (q + 4) * 0.8 : d === 2 ? Math.abs(q - 1) : 0) + bam(q, d, 161))
          continue;
        const x = Math.round(7.5 + (30 - y) * nghieng) + q;
        t.px(
          x,
          y,
          (q + 8) % 3 === 0 ? DA[1] : tong(DA, 0.92 - (q + 4) * 0.066 + (y % 8 === 0 ? -0.24 : 0)),
        );
      }
  });
  if (d === 1)
    lop(v, (t) => {
      hop(t, 1, 1, 14, 3, DA, 163);
      hop(t, 2, 4, 13, 6, DA_DO, 165);
    });
  else da(v, d ? 3 : 12.6, 27, 3, 2.8, 167, { day: 0 });
  // khảm sao đồng giữa thân
  const xs = Math.round(7.5 + 14 * nghieng);
  if (d) {
    v.px(xs, 16, CHAM[4]);
    for (const [a, b] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ])
      v.px(xs + a, 16 + b, CHAM[2]);
  }
  vui(v, d ? 9 : 6, 31, 7, 4);
  chanCo(v, [d ? 1 : 12], 31);
  return v;
}
/** Con hạt khắc chìm: càng, thân đốt, đuôi vòng. */
const HAT_KHAC = [
  "......111..",
  ".....1..11.",
  "11.......1.",
  "1.1.....11.",
  ".11.11111..",
  "...11111...",
  ".11.11111..",
  "1.1.1.1.1..",
  "11.........",
];
function tuongDien() {
  const v = new Tranh(32, 32);
  lop(v, (t) => {
    for (let y = 3; y < 30; y++)
      for (let x = 1; x < 31; x++) {
        if (y < [4, 4, 5, 6, 6, 9, 13, 18][x >> 2] + bam(x >> 1, 1, 171) * 1.6) continue;
        const [hang, bx] = [Math.floor(y / 6), (x + (Math.floor(y / 6) % 2) * 5) % 10];
        const vien = y > 7 && y < 22 && x > 3 && x < 20;
        t.px(
          x,
          y,
          !vien && (bx === 0 || y % 6 === 0)
            ? DA[1]
            : tong(
                DA,
                (vien ? 0.56 : 0.66) -
                  x * 0.007 +
                  (bam(hang, Math.floor(x / 10), 173) - 0.5) * 0.18 +
                  (y < 6 ? 0.2 : 0),
              ),
        );
      }
  });
  HAT_KHAC.forEach((h, y) =>
    [...h].forEach((c, x) => {
      if (c === ".") return;
      v.px(x + 6, y + 10, DA_DO[1]);
      if (HAT_KHAC[y + 1]?.[x] !== "1") v.px(x + 6, y + 11, DA[5]);
    }),
  );
  da(v, 25, 25.6, 5, 4.4, 175);
  da(v, 18, 27.6, 3, 2.6, 177, { day: 0, R: DA_DO });
  vui(v, 8, 31, 12, 4);
  vui(v, 27, 31, 7, 2);
  chanCo(v, [15], 31);
  return v;
}
function bia() {
  const v = new Tranh(16, 32);
  lop(v, (t) => {
    hop(t, 3, 4, 12, 28, DA_DO, 181);
    for (const [x, y] of [
      [3, 4],
      [12, 4],
    ])
      t.s.set(x, y, 0, 0);
  });
  lop(v, (t) => {
    hop(t, 2, 2, 13, 4, DA, 183);
    t.px(1, 1, DA[4]);
    t.px(14, 1, DA[3]);
    t.px(1, 2, DA[3]);
    t.px(14, 2, DA[2]);
  });
  // cánh cửa khắc và bóng người chắn trước cửa, không phải chữ
  for (let y = 8; y < 20; y++)
    for (let x = 5; x < 11; x++) v.px(x, y, x === 5 || x === 10 || y === 8 ? DA_DO[1] : DA_DO[2]);
  for (let y = 11; y < 20; y++) for (let x = 7; x < 9; x++) v.px(x, y, DEN_LUA[y < 13 ? 2 : 1]);
  for (const x of [6, 9]) v.px(x, 14, DEN_LUA[1]);
  for (const y of [22, 24])
    for (let x = 5; x < 11; x++) if (x !== 7 + (y % 3)) v.px(x, y, DA_DO[1]);
  vui(v, 9, 31, 7, 3.6);
  // vỏ hạt chôn dưới chân
  for (const [x, y, c] of [
    [2, 28, 3],
    [3, 27, 4],
    [4, 28, 3],
    [2, 29, 2],
    [4, 29, 1],
  ])
    v.px(x, y, DO[c]);
  chanCo(v, [12], 31);
  return v;
}
/** Tượng Hạt: con hạt đá nhìn nghiêng, càng chìa trước, đuôi vòng cung qua lưng, mắt khảm chàm. */
const HAT = [
  ".....55544......",
  "...554..4443....",
  "..54......443...",
  "..54.......43...",
  "..4........433..",
  "...........433..",
  "..........443...",
  ".........4443...",
  ".555....4443....",
  "55.55..55443....",
  "5...5.5555443...",
  ".5.55555554433..",
  "...55555544433..",
  "....5545444333..",
  ".555.4.4.4.3.3..",
  "55.54.4.4..3..3.",
  "5...4.4..4..3..3",
  ".5.4.4...4...3..",
];
function tuongHat() {
  const v = new Tranh(16, 32);
  lop(v, (t) => {
    hop(t, 1, 24, 14, 26, DA_DO, 191);
    hop(t, 0, 27, 15, 30, DA, 193);
  });
  lop(
    v,
    (t) =>
      HAT.forEach((h, y) => [...h].forEach((c, x) => c !== "." && t.px(x, y + 6, DA[Number(c)]))),
    { sang: 0.6, khuat: 0.8 },
  );
  v.px(6, 16, CHAM[4]);
  v.px(3, 9, CHAM[3]); // ngòi khảm
  for (const x of [4, 7, 10]) v.px(x, 25, DONG[3]);
  for (const [x, y] of [
    [9, 16],
    [9, 17],
    [11, 17],
    [11, 18],
  ])
    v.px(x, y, DA[2]); // khớp giáp
  vui(v, 11, 31, 6, 2.4);
  chanCo(v, [1], 31);
  return v;
}
/** Cổng cát: hai trụ thuôn, xà vượt đầu cong, giữa treo đĩa đồng hình sao. */
function cong() {
  const v = new Tranh(32, 32);
  for (const x0 of [2, 23])
    lop(v, (t) => {
      for (let y = 7; y < 31; y++) {
        const w = Math.round((y - 7) * 0.05);
        for (let x = x0 - w; x <= x0 + 6 + w; x++)
          t.px(
            x,
            y,
            y % 8 === 6
              ? DA[1]
              : tong(
                  DA,
                  0.8 -
                    ((x - x0 + w) / (6 + w * 2)) * 0.5 +
                    (y % 8 === 7 ? 0.16 : 0) +
                    (bam(x, y, 201) - 0.5) * 0.1,
                ),
          );
      }
    });
  lop(v, (t) => {
    hop(t, 1, 4, 30, 7, DA_DO, 203);
    hop(t, 3, 1, 28, 3, DA, 205);
    for (const [x, y] of [
      [0, 3],
      [0, 4],
      [31, 3],
      [31, 4],
      [0, 5],
      [31, 5],
    ])
      t.px(x, y, DA_DO[x ? 2 : 4]);
  });
  v.px(15, 8, DONG[1]);
  v.px(16, 8, DONG[1]);
  lop(v, (t) => {
    for (let y = 9; y < 16; y++)
      for (let x = 12; x < 20; x++)
        if (Math.hypot(x - 15.5, y - 12) < 3.8)
          t.px(x, y, DONG[x + y < 26 ? 4 : x + y < 30 ? 3 : 2]);
  });
  sao(v, 15, 12, [0, 0, 0, 0, CHAM[2], CHAM[1]]);
  for (const x of [4, 26]) {
    v.px(x, 12, CHAM[3]);
    v.px(x + 1, 12, CHAM[2]);
    v.px(x, 13, CHAM[2]);
    v.px(x + 1, 13, CHAM[1]);
  }
  vui(v, 5, 31, 8, 5);
  vui(v, 27, 31, 6, 3);
  chanCo(v, [14], 31);
  return v;
}
/** Lán da: mái da hai chóp căng dây, sọc đỏ, bao cát chắn gió, đèn trong. */
function lan() {
  const v = new Tranh(32, 32);
  lop(v, (t) => {
    for (let y = 13; y < 30; y++)
      for (let x = 5; x < 27; x++)
        t.px(x, y, tong([GO[0], GO[1], GO[2]], 0.5 + (x % 4 === 0 ? -0.3 : 0)));
  });
  for (let y = 16; y < 30; y++)
    for (let x = 11; x < 20; x++) {
      const q = Math.hypot(x - 15, (y - 21) * 0.8);
      v.px(
        x,
        y,
        q < 1.4
          ? DEN_LUA[3]
          : q < 2.8
            ? DEN_LUA[2]
            : q < 4.6
              ? DEN_LUA[1]
              : q < 6
                ? DEN_LUA[0]
                : DO[1],
      );
    }
  lop(v, (t) => {
    for (let x = 0; x < 32; x++) {
      const nhon = Math.min(Math.abs(x - 10), Math.abs(x - 21));
      const y0 = 3 + nhon ** 0.8 * 1.35 + (x < 10 || x > 21 ? nhon * 0.16 : 0);
      const y1 = 15 + (x % 4 < 2 ? 1 : 0) + Math.sin(x * 0.4) * 0.8;
      for (let y = Math.round(y0); y <= y1; y++)
        t.px(
          x,
          y,
          tong(
            x % 6 < 2 ? DO : [GO[1], 0x8a6448, 0xb48c60, 0xdcb884, 0xf6dcac],
            0.84 - (y - y0) * 0.05 - (x > 21 ? 0.2 : 0) - (x > 10 && x < 16 ? 0.12 : 0),
          ),
        );
    }
  });
  for (const x of [10, 21])
    for (let y = 0; y < 3; y++) {
      v.px(x, y, y ? GO[3] : DONG[4]);
      v.px(x + 1, y, GO[1]);
    }
  for (const [x, y] of [
    [25, 27],
    [29, 27],
    [27, 24],
  ])
    lop(v, (t) => {
      for (let j = -1; j <= 2; j++)
        for (let i = -2; i <= 2; i++)
          if (Math.abs(i) + Math.abs(j - 0.5) < 3.4 && x + i < 32)
            t.px(x + i, y + j, CAT[j < 0 ? 3 : i > 1 ? 0 : j > 1 ? 0 : 2]);
    });
  vui(v, 5, 31, 8, 3);
  vui(v, 24, 31, 8, 1.6);
  return v;
}
/** Đèn đồng: đuôi hạt bằng đồng uốn cong, ngòi treo bầu đèn. */
function den() {
  const v = new Tranh(16, 32);
  lop(v, (t) => {
    const D = [
      [6, 29],
      [5, 24],
      [4, 19],
      [4, 14],
      [5, 9],
      [8, 5],
      [12, 5],
    ];
    D.forEach(([x, y], i) => {
      const r = 2.8 - i * 0.24;
      for (let j = -3; j <= 3; j++)
        for (let k = -3; k <= 3; k++)
          if (Math.hypot(k, j) <= r) t.px(x + k, y + j, tong(DONG, 0.66 - k * 0.12 - j * 0.1));
    });
    for (let i = 1; i < D.length; i++)
      t.px((D[i][0] + D[i - 1][0]) / 2, (D[i][1] + D[i - 1][1]) / 2 + 0.5, DONG[1]);
  });
  for (const [x, y] of [
    [3, 21],
    [3, 22],
    [5, 26],
    [4, 16],
    [6, 8],
  ])
    v.px(x, y, GI_DONG[y % 2]);
  v.px(12, 7, DONG[1]);
  v.px(12, 8, DONG[1]);
  lop(v, (t) => {
    for (let y = 9; y < 17; y++) {
      const w = [1, 2.4, 3, 3, 3, 3, 2.4, 1][y - 9];
      for (let x = Math.ceil(12 - w); x <= 12 + w && x < 16; x++)
        t.px(
          x,
          y,
          y === 9 || y === 16
            ? DONG[2]
            : Math.abs(x - 12) > 2
              ? DONG[1]
              : DEN_LUA[Math.abs(x - 12) < 1 && y > 10 && y < 15 ? 3 : 2],
        );
    }
  });
  vui(v, 7, 31, 6.6, 3);
  chanCo(v, [12], 31);
  return v;
}

/** slug -> { dang, ve(màu, dáng) }. */
export const HINH = {
  cay_kho_cat_vang: { dang: 3, ve: cayKho },
  keo_gai_tan_det: { dang: 4, ve: keo },
  co_thu_hoa_da: { dang: 2, ve: coThu },
  lieu_muoi_oc_dao: { dang: 2, ve: lieu },
  cha_la_cut_ngon: { dang: 2, ve: chaLa },
  gai_non_ven_loi: { dang: 3, ve: gaiNon },
  quynh_cat_no_dem: { dang: 3, ve: quynh },
  moc_anh_sao_dem: { dang: 2, ve: mocSao },
  co_cat_kho_rap: { dang: 3, ve: co },
  hoa_sa_mac_nhat: { dang: 3, ve: hoaSaMac },
  bui_sa_mac_sam: { dang: 3, ve: bui },
  vo_hat_kho: { dang: 3, ve: voHat },
  nam_cat_nau: { dang: 2, ve: nam },
  dia_y_cam_bam_da: { dang: 2, ve: diaY },
  lau_oc_dao: { dang: 2, ve: lau },
  vet_cat_gio_xoay: { dang: 2, ve: vetCat },
  linh_thao_cat_lanh: { dang: 2, ve: linhThao },
  cuc_chuong_cat: {
    dang: 3,
    ve: (m, d) => (m < 2 ? cucDai(BAI_CUC[m], d, LA_BAI) : hoaChuong(BAI_CHUONG[m - 2], d, LA_BAI)),
  },
  co_bong_cat: {
    dang: 3,
    ve: (m, d) =>
      m === 0 ? coBong(CO[1], [NGA[2], 0xffffff], d) : hoaLiTi(BAI_LI_TI[m - 1], d, LA_BAI),
  },
  da_sa_thach_vang: { dang: 4, ve: daVang },
  da_cat_bao_lop: { dang: 4, ve: daBao },
  cuoi_dong_nung: { dang: 4, ve: cuoi },
  da_tang_xoi_mon: { dang: 3, ve: daTang },
  da_dai_gio_vuot: { dang: 3, ve: daDai },
  da_dung_hinh_nam: { dang: 2, ve: daDung },
  vach_sa_thach_tang: { dang: 2, ve: vach },
  cot_dien_gay: { dang: 3, ve: cot },
  tuong_dien_sup: { dang: 1, ve: tuongDien },
  bia_hoang_chan_cua: { dang: 1, ve: bia },
  tuong_hat_da: { dang: 1, ve: tuongHat },
  cong_dia_sao: { dang: 1, ve: cong },
  lan_da_vong_quan: { dang: 1, ve: lan },
  den_dong_vong_quan: { dang: 1, ve: den },
};
export const CO_CAO = { so: 6, ve: coCao };
