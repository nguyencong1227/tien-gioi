// Cảnh quan Linh Hư Bí Cảnh vẽ RIÊNG từng loài (QUYET_DINH_M3 mục 96 điểm 5, mục 100): cõi ngọc lam trong hang, cây trong như thuỷ tinh, đá có vân sáng.
// `HINH[slug] = { dang, ve(màu, dáng) -> Tranh }`, `màu` theo cột `Biến thể` của docs/canh-quan/bi_canh_linh_hu.md; mọi điểm ảnh đặc hẳn (tờ không nhận bán trong suốt).
// Dấu riêng của vùng: thân trúc ngọc có đốt (`dot`) và linh văn khắc sáng trên đá (`van`). Khác Thiên Môn Hạ (băng vàng, xích): ở đây lam lục, ẩm, có rêu và nấm sáng.
import { coBong, cucDai, hoaChuong, hoaLiTi } from "../bai-hoa.mjs";
import { bam, tong, Tranh } from "../net.mjs";
import { kho, khoiDa } from "./ho-lam-hai.mjs";
import { lop as lopGoc, tinh } from "./thien-mon-ha.mjs";

const VIEN = 0x061a22;
const NEN_TOI = 0x335f50; // bóng tiếp đất trên cỏ ngọc, đặc
const NGOC = [
  [0x0c3a48, 0x1c6474, 0x3494a0, 0x68c4c8, 0xa8ece4, 0xecfffa],
  [0x0e4034, 0x1f6c54, 0x3a9c78, 0x74cc9c, 0xb4f0c8, 0xf2fff0],
  [0x4a6c74, 0x7ca0a4, 0xaccccc, 0xd0e6e2, 0xecfaf6, 0xffffff],
];
const DA = [0x16303a, 0x2c4c58, 0x4a707a, 0x6f9498, 0x98bcbe, 0xc8e2e0];
const DA_SAM = [0x0e2430, 0x1e3c4a, 0x34586a, 0x4e7886, 0x749ca6, 0xa8ccd0];
const SANG = [0x1c7c84, 0x3cb8b4, 0x7fe3d4, 0xc8fff0, 0xffffff];
const REU = [0x1c5848, 0x2f8468, 0x54b48c, 0x8ce4b4, 0xd4ffdc];
const GO = [0x0a1a24, 0x162c38, 0x26424e, 0x426470, 0x6c929a];
const TIM = [0x4c3c7c, 0x7c68b0, 0xa898d8, 0xc8b6ff, 0xf0e8ff];
const LAM = [0x1c5c84, 0x3488b0, 0x62c4e8, 0xa4e8fc, 0xf0feff];
const CO = [
  [0x1a4c4c, 0x2a7470, 0x44a094, 0x7cd0bc, 0xd0fff0],
  [0x24563c, 0x3a8058, 0x60ac78, 0x9cd8a0, 0xe0ffd8],
  [0x143c4c, 0x1f5a6c, 0x347e90, 0x60acb8, 0xb4e8ec],
];
const BUI = [
  [0x123c34, 0x205c4c, 0x3d8f7a, 0x6cbc9c, 0xb0ecc8],
  [0x0c2c2c, 0x164844, 0x2f7565, 0x4c9c84, 0x8cd0b0],
];
const NAM = [
  [0x1c5c50, 0x3c9c84, 0x7fe3c6, 0xc0fce4, 0xffffff],
  LAM,
  [0x4c7c90, 0x8cb8c8, 0xc4e4ec, 0xe8fafc, 0xffffff],
];

const o16 = () => new Tranh(16, 16);
const lop = (v, ve, o = {}) => lopGoc(v, ve, { vien: VIEN, ...o });
/** Bóng tiếp đất bằng đốm đặc so le, chỉ vào chỗ trống. */
function bong(v, cx, cy, rx, ry) {
  for (let y = Math.floor(cy - ry); y <= cy + ry; y++)
    for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
      const d = ((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2;
      if (d >= 1 || !v.s.inside(x, y) || v.s.alpha(x, y)) continue;
      if (d < 0.5 || (x + y) % 2 === 0) v.px(x, y, NEN_TOI);
    }
}
const vo = (R, hat) => (x, y, s) => tong(R, s * 0.94 + (bam(x, y >> 2, hat) - 0.5) * 0.2);
/** Tảng đá có viền riêng: hai tảng chồng nhau vẫn còn khe. */
function da(v, cx, cy, rx, ry, hat, { R = DA, n = 7 } = {}) {
  lop(v, (q) => khoiDa(q, { cx, cy, rx, ry, hat, n, R }), { sang: 0.6, khuat: 0.84 });
}
/** Vân ngọc trên đá: nét sáng có mép tối phía dưới, chỉ vẽ lên chỗ đã đặc và không đè viền. */
function van(v, pts, R = SANG) {
  const t = new Tranh(v.w, v.h);
  t.net(pts, 1);
  const cho = (x, y) => v.dac(x, y) && v.dac(x - 1, y) && v.dac(x + 1, y) && v.dac(x, y + 1);
  for (let y = 0; y < v.h; y++)
    for (let x = 0; x < v.w; x++) {
      if (!t.dac(x, y) || !cho(x, y)) continue;
      v.px(x, y, R[(x * 3 + y) % 7 === 0 ? 3 : 2]);
      if (cho(x, y + 1) && !t.dac(x, y + 1)) v.px(x, y + 1, R[0]);
    }
}
/** Rêu sáng phủ mép trên của khối đá đã vẽ: dày theo `sau`, mép dưới răng cưa, vài giọt chảy. */
function phuReu(v, sau, hat, R = REU) {
  const cu = new Tranh(v.w, v.h);
  for (let x = 0; x < v.w; x++) for (let y = 0; y < v.h; y++) if (v.dac(x, y)) cu.px(x, y, 1);
  for (let x = 0; x < v.w; x++) {
    let y = 0;
    while (y < v.h && !cu.dac(x, y)) y++;
    if (y > v.h * 0.62) continue;
    const n = sau * (0.6 + bam(x >> 1, 3, hat) * 0.7) + (bam(x, 5, hat) < 0.14 ? 3 : 0);
    for (let k = 0; k < n && cu.dac(x, y + k); k++)
      v.px(
        x,
        y + k,
        R[k === 0 ? 0 : k === 1 ? 4 : k < n - 1.5 ? (bam(x, k, hat) < 0.3 ? 3 : 2) : 1],
      );
  }
}
/** Đốm linh khí: chấm sáng chữ thập nhỏ. */
function dom(v, x, y, R = SANG) {
  v.px(x, y, R[4]);
  for (const [a, b] of [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ])
    v.px(x + a, y + b, R[2]);
}

// ------------------------------------------------------------------ CÂY
/** Một thân trúc ngọc: từng lóng trong, đầu lóng sáng, đốt thắt có vành trắng. [x gốc, y gốc, x ngọn, y ngọn, rộng, cong] */
function dot(v, [x0, y0, x1, y1, r, u = 0], R, lech) {
  lop(
    v,
    (q) => {
      const n = Math.round(y0 - y1);
      for (let i = 0; i <= n; i++) {
        const t = i / n;
        const x = Math.round(x0 + (x1 - x0) * t + u * 4 * t * (1 - t));
        const y = y0 - i;
        const k = (i + lech) % 7;
        for (let a = 0; a < r; a++) {
          const mep = a === 0 ? 1 : a === r - 1 ? -1 : 0;
          const c = k === 0 ? 5 : k === 1 ? 1 : k < 4 ? 2 + mep : 3 + mep;
          q.px(x + a, y, R[Math.max(0, Math.min(5, c))]);
        }
      }
    },
    { sang: 0.7, khuat: 0.86 },
  );
}
/** Chùm lá trúc: cành con ngắn chìa ra từ đốt, đầu cành ba lá nhọn chúc xuống như chữ "cá". [x, y, hướng, dài lá] */
function laTruc(v, [x, y, h, l], L) {
  const [gx, gy] = [x + h * 3, y - 1.4];
  lop(
    v,
    (q) => {
      q.net(
        [
          [x, y],
          [gx, gy],
        ],
        L[1],
      );
      for (const [g, k, c] of [
        [84, 0.9, 1],
        [44, 1.1, 2],
        [4, 1, 3],
      ]) {
        const a = (g * Math.PI) / 180;
        for (let i = 0; i <= l * k * 2; i++) {
          const t = i / (l * k * 2);
          const [px, py] = [gx + h * Math.cos(a) * l * k * t, gy + Math.sin(a) * l * k * t];
          q.px(px, py, L[Math.min(4, t > 0.6 ? c + 1 : c)]);
          if (c === 3 && t > 0.2 && t < 0.6) q.px(px, py + 1, L[2]);
        }
      }
    },
    { sang: 0.7, khuat: 0.86 },
  );
}
const LA_TRUC = [
  [0x0c3a3c, 0x14585a, 0x1f7c78, 0x3cb09c, 0x90ecc8],
  [0x103c24, 0x1c5c34, 0x2f8448, 0x5cb868, 0xb4f09c],
  [0x1c3c54, 0x2c5c78, 0x44849c, 0x74b8c4, 0xc4f0f0],
];
/** Ngọc trúc (cây nền, cao 2): bụi ba bốn thân, thân thấp trước thân cao, lá chỉ ở nửa trên. */
function truc(m, d) {
  const v = new Tranh(32, 32);
  const R = NGOC[m];
  const S = [
    {
      than: [
        [13, 28, 11, 1, 3, -1],
        [19, 29, 23, 5, 2, 1],
        [8, 30, 5, 14, 2, -1],
      ],
    },
    {
      than: [
        [17, 28, 18, 2, 3, 2],
        [11, 29, 6, 7, 2, 0],
        [22, 30, 27, 13, 2, 1],
        [15, 30, 13, 19, 2, 0],
      ],
    },
    {
      // một thân gãy ngang, mầm măng cạnh gốc
      than: [
        [20, 28, 15, 1, 3, 3],
        [12, 29, 9, 15, 4, 0],
        [16, 30, 7, 8, 2, 1],
        [25, 30, 26, 20, 2, 0],
      ],
    },
    {
      // bụi ngả một bên
      than: [
        [9, 28, 17, 3, 3, -1],
        [14, 29, 25, 9, 2, -1],
        [7, 30, 5, 11, 2, 0],
        [19, 30, 28, 20, 2, 0],
      ],
    },
  ][d];
  S.than.forEach((t, i) => dot(v, t, R, i * 3 + d));
  if (d === 2)
    for (const x of [9, 10, 11, 12]) {
      v.px(x, 15 - (x % 2), R[5]); // miệng ống gãy
      if (x === 10 || x === 11) v.px(x, 15, R[0]);
    }
  // lá mọc so le hai bên ở nửa trên mỗi thân, chừa vài đốt trơn cho thấy lóng ngọc
  S.than.forEach(([x0, y0, x1, y1, , u], i) => {
    const n = y0 - y1 > 20 ? 3 : y0 - y1 > 14 ? 1 : 0;
    for (let k = 0; k < n; k++) {
      const t = 0.97 - k * 0.2;
      const h = (k + i + d) % 2 ? 1 : -1;
      laTruc(
        v,
        [
          x0 + (x1 - x0) * t + u * 4 * t * (1 - t) + (h > 0 ? 2 : 0),
          y0 + (y1 - y0) * t,
          h,
          5.6 - k * 0.4,
        ],
        LA_TRUC[m],
      );
    }
  });
  dom(
    v,
    ...[
      [27, 25],
      [3, 22],
      [4, 7],
      [23, 26],
    ][d],
    SANG,
  );
  kho(
    v,
    [
      [10, 31, 6, 28, -0.4, 1],
      [21, 31, 25, 28, 0.4, 1],
      [15, 31, 16, 27, 0, 2],
    ],
    CO[0],
  );
  bong(v, 16, 30.2, 13, 1.6);
  return v;
}
/** Linh mộc lưu ly: thân đen bóng uốn lượn, tán chia múi như đèn chùm, mảnh lưu ly rủ dưới gầm. */
function linhMoc(m, d) {
  const v = new Tranh(32, 48);
  const R =
    m === 0
      ? [0x0c2c48, 0x1a4c70, 0x2c7898, 0x54acc4, 0xa0e4ec]
      : [0x0c3834, 0x165a4e, 0x2a8870, 0x5cbc94, 0xb0f0c4];
  const S = [
    {
      ong: [
        [15, 46, 3, 18, 33, 2],
        [18, 34, 2, 14, 22, 1.4],
        [17, 32, 1.3, 25, 25, 0.9],
        [16, 29, 1.1, 7, 24, 0.8],
        [13, 46, 1.6, 8, 47, 0.8],
        [18, 46, 1.6, 24, 47, 0.8],
      ],
      tan: [
        [25, 21, 6, 5],
        [7, 20, 6.4, 5.2],
        [20, 12, 8, 6],
        [11, 10, 8, 6.4],
        [16, 5.6, 6.4, 5],
      ],
    },
    {
      ong: [
        [19, 46, 3, 14, 34, 2],
        [14, 35, 2, 19, 20, 1.4],
        [15, 32, 1.2, 6, 30, 0.8],
        [18, 25, 1.1, 27, 20, 0.8],
        [17, 46, 1.6, 11, 47, 0.8],
        [21, 46, 1.4, 27, 47, 0.8],
      ],
      tan: [
        [6.6, 26, 6, 4.6],
        [25.6, 15, 6, 5.4],
        [12, 15, 8, 6],
        [19, 7, 8.4, 6.4],
      ],
    },
  ][d];
  lop(v, (q) => q.khoi(S.ong, vo(GO, 5 + d), { dinh: 0.5, day: 2.4 }));
  van(
    v,
    d
      ? [
          [18, 44],
          [15, 35],
          [18, 24],
        ]
      : [
          [15, 44],
          [18, 34],
          [15, 24],
        ],
  );
  S.tan.forEach((c, i) => {
    const [x, y, rx, ry] = c;
    lop(v, (q) => {
      for (const k of [-0.55, 0.1, 0.6]) {
        const n = 3 + Math.floor(bam(i, k * 10, 23 + d) * 4);
        for (let j = 0; j < n; j++)
          q.px(x + rx * k, y + ry * 0.8 + j, j === n - 1 ? SANG[3] : R[2]);
      }
    });
    lop(v, (q) => q.tan([c], R, { hat: 11 + d * 7 + i, la: 2.4 }));
    for (let j = 0; j < 7; j++) {
      const u = (bam(i, j, 13 + d) - 0.5) * 1.6;
      const w = (bam(i, j, 17 + d) - 0.6) * 1.3;
      if (u * u + w * w < 0.8) v.px(x + rx * u, y + ry * w, SANG[j % 3 ? 2 : 4]);
    }
  });
  bong(v, 16, 46.4, 11, 1.6);
  return v;
}
/** Cổ thụ hoá ngọc: thân lớn trong, thấy vân gỗ chạy dọc bên trong; rễ như dây đá; tán mây ngọc xếp tầng. */
function coThu(m, d) {
  const v = new Tranh(64, 64);
  const R = NGOC[m === 0 ? 0 : 2];
  const L =
    m === 0
      ? [0x14505c, 0x227c80, 0x3caca0, 0x7cdcc4, 0xd4fff0]
      : [0x5c8c8c, 0x8cb8b4, 0xb8dcd4, 0xdcf4ec, 0xffffff];
  const ong = [
    [
      [32, 58, 9, 31, 41, 5.6],
      [30, 43, 4.2, 13, 28, 2],
      [33, 42, 4.2, 50, 25, 2],
      [32, 42, 4, 33, 18, 2],
      [25, 60, 3, 7, 62, 1.1],
      [39, 60, 3, 57, 62, 1.1],
      [31, 60, 3, 28, 63, 1.4],
    ],
    [
      [36, 58, 9, 29, 42, 5.6],
      [29, 43, 4.4, 46, 28, 2],
      [28, 43, 4, 12, 33, 1.9],
      [28, 41, 3.8, 26, 18, 2],
      [29, 60, 3, 10, 62, 1.1],
      [43, 60, 3, 58, 62, 1.1],
      [37, 60, 3, 40, 63, 1.4],
    ],
  ][d];
  lop(v, (q) =>
    q.khoi(
      ong,
      (x, y, s, f) => {
        if (f < 1.4) return tong(R.slice(2), s); // vỏ ngọc bắt sáng
        const tho = Math.sin(x * 1.05 + Math.sin(y * 0.17 + d) * 2.6);
        return tho > 0.62 ? R[4] : tho < -0.5 ? R[1] : R[s > 0.55 ? 3 : 2];
      },
      { dinh: 1, day: 6 },
    ),
  );
  // hốc sáng giữa thân
  const [hx, hy] = d ? [32, 49] : [32, 50];
  for (let y = -5; y <= 5; y++)
    for (let x = -3; x <= 3; x++) {
      const e = (x / 3.2) ** 2 + (y / 5.2) ** 2;
      if (e < 1) v.px(hx + x, hy + y, e > 0.62 ? R[0] : e > 0.26 ? SANG[1] : SANG[3]);
    }
  const cum = [
    [
      [31, 27, 12, 5.6],
      [11, 28, 10, 6],
      [53, 25, 10, 6],
      [20, 18, 12, 7],
      [44, 16, 12, 7],
      [32, 9.4, 13, 7.6],
    ],
    [
      [50, 28, 11, 6],
      [11, 32, 10, 5.6],
      [33, 24, 12, 6],
      [16, 21, 12, 7],
      [42, 15, 13, 7],
      [26, 9.6, 13, 7.6],
    ],
  ][d];
  cum.forEach((c, i) => {
    const [x, y, rx, ry] = c;
    // dây ngọc rủ dưới gầm từng tầng
    lop(v, (q) => {
      for (const k of [-0.7, -0.2, 0.35, 0.75]) {
        const n = 4 + Math.floor(bam(i, k * 10, 33 + d) * 6);
        for (let j = 0; j < n; j++)
          q.px(
            x + rx * k + (j > 4 ? 1 : 0),
            y + ry * 0.6 + j,
            j === n - 1 ? SANG[4] : L[j % 3 ? 2 : 3],
          );
      }
    });
    lop(v, (q) => q.tan([c], L, { hat: 37 + d * 9 + i, la: 2.8 }));
    for (let j = 0; j < 6; j++) {
      const u = (bam(i, j, 41 + d) - 0.5) * 1.5;
      const w = (bam(i, j, 43 + d) - 0.6) * 1.2;
      if (u * u + w * w < 0.75) v.px(x + rx * u, y + ry * w, m ? LAM[2] : SANG[4]);
    }
  });
  bong(v, 32, 61.6, 30, 2.4);
  return v;
}
/** Liễu bên hồ ngọc: thân cong chữ C, tán vòm chẻ làm các bó sợi toả hai bên, đầu sợi đọng giọt sáng. */
function lieu(m, d) {
  const v = new Tranh(32, 48);
  const R =
    m === 0
      ? [0x1c5040, 0x2f7c60, 0x54a880, 0x94d8a8, 0xe0ffe0]
      : [0x1c4c64, 0x30788c, 0x58a8b8, 0x98d8e0, 0xe8ffff];
  const h = d ? -1 : 1;
  const X = (x) => (d ? 31 - x : x);
  const dinh = [16, 7];
  lop(v, (q) =>
    q.khoi(
      [
        [X(12), 46, 3, X(10), 32, 2.2],
        [X(10), 33, 2.2, X(17), 9, 1.4],
        [X(12), 46, 1.4, X(6), 47, 0.7],
        [X(14), 46, 1.4, X(20), 47, 0.7],
      ],
      vo(GO, 51 + d),
      { dinh: 0.5, day: 2.4 },
    ),
  );
  const bo = d
    ? [
        [-13, 22],
        [13, 16],
        [-7, 32],
        [8, 29],
        [1, 18],
      ]
    : [
        [13, 27],
        [-12, 17],
        [7, 34],
        [-6, 24],
        [1, 15],
      ];
  bo.forEach(([lech, dai], b) =>
    lop(
      v,
      (q) => {
        for (let k = -2; k <= 2; k++) {
          const xa = lech + k * 1.3;
          const l = dai * (1 - Math.abs(k) * 0.13) * (0.9 + bam(k + 3, b, 53 + d) * 0.16);
          for (let i = 0; i <= l; i++) {
            const t = i / 9;
            const nga = t < 1 ? Math.sin((t * Math.PI) / 2) : 1;
            const x = dinh[0] + h * 0 + xa * nga;
            const y =
              dinh[1] -
              4 +
              Math.abs(k) * 0.4 +
              (t < 1 ? (1 - Math.cos((t * Math.PI) / 2)) * 7 : 7 + (i - 9));
            q.px(
              x,
              y,
              R[i > l - 1 ? 4 : bam(i, k + b * 7, 57) < 0.13 ? 4 : k < 0 ? 3 : k < 2 ? 2 : 1],
            );
          }
        }
      },
      { sang: 0.5, khuat: 0.74 },
    ),
  );
  for (const [x, y] of d
    ? [
        [3, 34],
        [26, 28],
      ]
    : [
        [28, 40],
        [5, 30],
      ])
    dom(v, x, y);
  bong(v, X(13), 46.4, 11, 1.6);
  return v;
}
/** Gốc khô kết tinh: thân cụt rỗng, gai tinh thể mọc từ lòng hốc và vai gốc. */
function goc(m, d) {
  const v = new Tranh(32, 32);
  const R = NGOC[m === 0 ? 0 : 2];
  const G = [0x1c2c34, 0x34484e, 0x54696c, 0x7c9090, 0xacbcb8];
  for (const t of d
    ? [
        [20, 19, 10, 15, 2.6],
        [17, 18, -16, 14, 2.4],
      ]
    : [
        [14, 16, -6, 14, 2.6],
        [18, 17, 20, 13, 2.4],
        [11, 18, -34, 9, 2],
      ])
    tinh(v, t, R);
  lop(v, (q) =>
    q.khoi(
      d
        ? [
            [19, 27, 6.4, 19, 19, 5],
            [14, 28, 2.4, 4, 30, 1],
            [23, 28, 2.4, 30, 30, 1],
          ]
        : [
            [15, 27, 6, 14, 18, 5],
            [11, 28, 2.4, 2, 29, 1],
            [20, 28, 2.4, 29, 30, 1],
          ],
      vo(G, 61 + d),
      { dinh: 0.7, day: 4 },
    ),
  );
  const x0 = d ? 19 : 14;
  for (let x = -4; x <= 4; x++) {
    const y = 15 + Math.round((x * x) / 9) + (bam(x, d, 63) < 0.4 ? 1 : 0);
    v.px(x0 + x, y, G[4]);
    v.px(x0 + x, y + 1, Math.abs(x) < 4 ? VIEN : G[3]);
  }
  for (const t of d
    ? [
        [9, 30, -20, 10, 2],
        [27, 30, 24, 8, 1.8],
        [13, 31, 8, 6, 1.6],
      ]
    : [
        [24, 30, 16, 12, 2.2],
        [28, 31, 34, 7, 1.6],
        [6, 31, -22, 7, 1.7],
      ])
    tinh(v, t, R);
  bong(v, 16, 30.4, 14, 1.5);
  return v;
}

// ------------------------------------------------------------------ THẢM (16 x 16)
/** Cỏ ngọc: lá mềm cong rủ, ngọn đọng một hạt sương. */
function co(m, d) {
  const v = o16();
  const D = [
    [
      [6, 14, 1, 9, -1.4, 1],
      [7, 14, 4, 4, -1, 2],
      [8, 14, 12, 5, 1.4, 2],
      [9, 14, 15, 10, 1.4, 1],
      [7, 14, 8, 7, 0, 3],
    ],
    [
      [4, 13, 1, 7, -0.8, 1],
      [5, 13, 9, 6, 1.2, 2],
      [11, 15, 7, 11, -0.6, 1],
      [12, 15, 14, 8, 0.8, 2],
    ],
    [
      [11, 13, 8, 4, -1, 2],
      [12, 13, 15, 7, 0.8, 1],
      [4, 15, 1, 11, -0.6, 1],
      [5, 15, 7, 9, 0.8, 2],
      [11, 13, 5, 8, -0.8, 1],
    ],
  ][d];
  kho(v, D, CO[m]);
  for (const [x, y, x1, y1, u] of D)
    kho(v, [[x + 1, y, x + 1 + (x1 - x) * 0.6, y - (y - y1) * 0.62, u * 0.5, 3]], CO[m]);
  D.forEach(([, , x, y], i) => i % 2 && v.px(x, y + 1, 0xffffff));
  return v;
}
/** Hoa linh khí: đài năm cánh rủ như đèn lồng, nhuỵ sáng, hạt linh khí bay lên. */
function hoa(m, d) {
  const v = o16();
  const H = m === 0 ? TIM : LAM;
  for (const [x, y, g, to] of [
    [
      [5, 5, 14, 1],
      [12, 9, 15, 0],
    ],
    [
      [11, 4, 13, 1],
      [4, 8, 15, 1],
    ],
    [
      [8, 6, 15, 1],
      [3, 4, 11, 0],
      [13, 10, 15, 0],
    ],
  ][d]) {
    for (let k = y; k <= g; k++) v.px(x, k, CO[0][1]);
    v.px(x - 1, g - 1, CO[0][3]);
    v.px(x - 2, g - 2, CO[0][3]);
    v.px(x + 1, g - 2, CO[0][2]);
    lop(
      v,
      (q) => {
        for (const [a, b, c] of to
          ? [
              [0, -3, 3],
              [-1, -2, 3],
              [0, -2, 3],
              [1, -2, 2],
              [-3, -1, 3],
              [-2, -1, 3],
              [-1, -1, 2],
              [1, -1, 2],
              [2, -1, 2],
              [3, -1, 1],
              [-2, 0, 2],
              [2, 0, 1],
              [-2, 1, 2],
              [-1, 1, 2],
              [1, 1, 1],
              [2, 1, 1],
            ]
          : [
              [0, -2, 3],
              [-1, -1, 3],
              [1, -1, 2],
              [-2, 0, 2],
              [2, 0, 1],
              [-1, 1, 2],
              [1, 1, 1],
            ])
          q.px(x + a, y + b, H[c]);
        for (const [a, b] of [
          [0, -1],
          [-1, 0],
          [0, 0],
          [1, 0],
          [0, 1],
        ])
          if (to || !(a || b)) q.px(x + a, y + b, a || b ? H[4] : 0xffffff);
          else q.px(x + a, y + b, H[3]);
      },
      { sang: 0.5, khuat: 0.76 },
    );
  }
  const [a, b] = [
    [10, 3],
    [6, 2],
    [12, 4],
  ][d];
  v.px(a, b, H[4]);
  v.px(a + 1, b - 2, H[2]);
  return v;
}
/** Nấm ngọc: mũ tròn trong, đốm trắng, vành sáng dưới mũ. */
function nam(m, d) {
  const v = o16();
  const M = NAM[m];
  for (const [cx, cy, r, g] of d === 0
    ? [
        [6, 6, 4.4, 14],
        [12.4, 9.4, 2.8, 15],
        [2.4, 11.6, 1.8, 15],
      ]
    : [
        [10, 5.4, 3.8, 13],
        [4.4, 8.6, 3.4, 15],
        [13, 11.6, 2, 15],
      ])
    lop(
      v,
      (q) => {
        for (let y = Math.floor(cy); y < g; y++) {
          q.px(cx - 1, y, M[3]);
          q.px(cx, y, M[1]);
        }
        for (let y = Math.floor(cy - r); y <= cy + 1; y++)
          for (let x = Math.floor(cx - r); x <= cx + r; x++) {
            const [a, b] = [(x + 0.5 - cx) / r, (y + 0.5 - cy - 0.6) / r];
            if (a * a + b * b > 1) continue;
            q.px(x, y, y >= cy ? M[4] : M[a + b < -0.7 ? 3 : a > 0.45 ? 1 : 2]);
          }
        q.px(cx - r * 0.4, cy - r * 0.45, 0xffffff);
        if (r > 3) {
          q.px(cx + r * 0.3, cy - r * 0.3, M[4]);
          q.px(cx, cy - r * 0.75, M[4]);
        }
      },
      { sang: 0.55, khuat: 0.75 },
    );
  return v;
}
/** Bụi dây leo: cuộn dây tròn, lá tim nhỏ hai bên, dây thò ra ngoài bụi. */
function bui(m, d) {
  const v = o16();
  const R = BUI[m];
  for (const [cx, cy, rx, ry] of [
    [[8, 10, 7, 5]],
    [
      [5, 8, 4.8, 4],
      [11, 12, 4.8, 3.4],
    ],
    [
      [11, 8, 4.8, 4.4],
      [4.4, 12, 4.2, 3.2],
    ],
  ][d])
    lop(v, (q) => q.tan([[cx, cy, rx, ry]], R, { hat: 71 + d * 5 + m, la: 2 }), {
      sang: 0.55,
      khuat: 0.78,
    });
  const day = [
    [
      [2, 12],
      [6, 8],
      [11, 9],
      [13, 5],
      [15, 3],
    ],
    [
      [1, 10],
      [5, 6],
      [9, 9],
      [13, 11],
      [15, 8],
    ],
    [
      [1, 14],
      [4, 10],
      [9, 9],
      [12, 5],
      [15, 6],
    ],
  ][d];
  v.net(day, R[4]);
  day.slice(1).forEach(([x, y], i) => {
    v.px(x, y - 1, R[3]);
    v.px(x + 1, y - 1, R[4]);
    if (i % 2) v.px(x, y, SANG[3]);
  });
  return v;
}
/** Sen ngọc: lá tròn có khe chữ V nổi sát nhau, một bông nở hoặc búp. */
function sen(m, d) {
  const v = o16();
  const H = m === 0 ? LAM : TIM;
  const L = [0x14483c, 0x247058, 0x409c78, 0x7cd0a0, 0xc8f8d0];
  const laSen = (cx, cy, rx, ry, goc) =>
    lop(
      v,
      (q) => {
        for (let y = 0; y < 16; y++)
          for (let x = 0; x < 16; x++) {
            const [a, b] = [(x + 0.5 - cx) / rx, (y + 0.5 - cy) / ry];
            const e = a * a + b * b;
            const g = Math.atan2(b, a);
            if (e > 1 || Math.abs(g - goc) < 0.26) continue;
            const gan = Math.abs(((g * 8) / Math.PI / 2 + 8) % 1) < 0.2 && e > 0.1;
            q.px(x, y, L[e > 0.76 ? (a + b < 0 ? 4 : 1) : gan ? 1 : a + b < 0 ? 3 : 2]);
          }
      },
      { sang: 0.6, khuat: 0.8 },
    );
  if (d) {
    laSen(11, 11.4, 4.6, 3.2, 0.6);
    laSen(4.4, 6, 4, 2.8, 2.4);
  } else {
    laSen(5.4, 10.8, 5, 3.6, -0.6);
    laSen(12.4, 13, 3.2, 2.2, 1.2);
  }
  const [x, y] = d ? [9, 6] : [10, 6];
  lop(
    v,
    (q) => {
      for (const [px, h, c] of [
        [-4, 1, 1],
        [4, 1, 1],
        [-3, 3, 3],
        [3, 3, 1],
        [-2, 4, 2],
        [2, 4, 2],
        [-1, 5, 3],
        [1, 5, 2],
        [0, 6, 3],
      ])
        for (let k = 0; k < h; k++)
          q.px(x + px, y + 1 - k + (Math.abs(px) > 3 ? -1 : 0), H[k === h - 1 ? 4 : c]);
      q.px(x, y, 0xffffff);
    },
    { sang: 0.55, khuat: 0.78 },
  );
  return v;
}
/** Dương xỉ: ba tàu lá lược cong, ngọn cuộn tròn. */
function duongXi(m, d) {
  const v = o16();
  const R = m === 0 ? CO[1] : [0x1c4c5c, 0x307888, 0x54a4b0, 0x94d4d8, 0xe0ffff];
  for (const [x1, y1, u] of d
    ? [
        [14, 5, 1.6],
        [8, 1, 0],
        [1, 7, -1.6],
      ]
    : [
        [2, 4, -1.4],
        [12, 2, 1.4],
        [15, 10, 1],
      ])
    for (let i = 0; i <= 14; i++) {
      const t = i / 14;
      const x = 8 + (x1 - 8) * t + u * 4 * t * (1 - t) * 0.6;
      const y = 15 + (y1 - 15) * t;
      const w = i % 2 ? 0 : Math.sin(t * Math.PI) * 2.6 + 0.4;
      for (let k = 1; k <= w; k++) {
        v.px(x - k, y + k * 0.5, R[k > 1 ? 3 : 2]);
        v.px(x + k, y + k * 0.5, R[k > 1 ? 2 : 1]);
      }
      v.px(x, y, R[t > 0.8 ? 4 : 1]);
      if (i === 14) {
        v.px(x + Math.sign(u || 1), y, R[4]);
        v.px(x + Math.sign(u || 1), y + 1, R[3]);
      }
    }
  return v;
}
function reu(m, d) {
  const v = o16();
  const R = m === 0 ? REU : [0x1f5c70, 0x3488a0, 0x60bccc, 0xa4e8f0, 0xecffff];
  for (const [cx, cy, r] of d === 0
    ? [
        [5, 5, 3.4],
        [10.6, 8, 3.8],
        [4.4, 11.6, 3],
        [13, 13, 1.8],
      ]
    : [
        [11, 4.6, 3.2],
        [6, 8, 4],
        [12, 11.6, 2.8],
        [3, 13.4, 1.6],
      ])
    for (let y = 0; y < 16; y++)
      for (let x = 0; x < 16; x++) {
        const [a, b] = [(x + 0.5 - cx) / r, ((y + 0.5 - cy) / r) * 1.3];
        const q = a * a + b * b + (bam(x, y, 101) - 0.5) * 0.44;
        if (q < 1)
          v.px(
            x,
            y,
            bam(x, y, 103) < 0.1 ? R[4] : tong(R.slice(0, 4), 0.72 - q * 0.4 - (a + b) * 0.16),
          );
      }
  return v;
}
/** Linh thảo: bốn lá dài úp vào nhau, gân phát sáng, giữa là hạt ngọc. */
function thao(m, d) {
  const v = o16();
  const G = m === 0 ? SANG : [0x8cb0b8, 0xb8d4d8, 0xe0f0f0, 0xffffff, 0xffffff];
  for (const [x0, y0, x1, y1] of d === 0
    ? [
        [8, 14, 2, 4],
        [8, 14, 14, 4],
        [8, 15, 1, 11],
        [8, 15, 15, 11],
      ]
    : [
        [7, 14, 5, 1],
        [8, 14, 13, 3],
        [7, 15, 0, 9],
        [9, 15, 15, 10],
      ])
    lop(
      v,
      (q) => {
        for (let i = 0; i <= 14; i++) {
          const t = i / 14;
          const w = Math.sin(t * Math.PI) * 1.7;
          const [x, y] = [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t - Math.sin(t * Math.PI) * 1.4];
          for (let k = -w; k <= w; k += 0.5) q.px(x + k, y, BUI[0][k < 0 ? 3 : 2]);
          q.px(x, y, G[3]);
        }
      },
      { sang: 0.55, khuat: 0.75 },
    );
  dom(v, 8, 11, G);
  return v;
}
/** Sáu khóm cỏ cao (ô có luật chơi riêng): lá bản rộng toả vòm, đầu lá cong, xen một hai bông nhỏ. */
function coCao(d) {
  const v = o16();
  const R = CO[d % 3];
  for (let i = 0; i < 15; i++) {
    const x = 1.4 + ((i * 7) % 15) * 0.88;
    const lech = (x - 7.5) / 7.5;
    const h = (7 + bam(i, d, 131) * 7) * (1 - lech * lech * 0.55);
    const g = 15 - lech * lech * 2.4;
    const x1 = Math.max(0, Math.min(15, x + lech * 2.4 + (bam(i, d, 133) - 0.5) * 4));
    kho(v, [[x, g, x1, g - h, x1 > x ? 1 : -1, i % 3]], R);
    if (i % 4 === 1) v.px(x1, g - h, d > 2 ? (d % 2 ? TIM[3] : SANG[3]) : 0xffffff);
  }
  return v;
}

const LA_BAI = [CO[0][0], CO[0][2], CO[0][3]];
const BAI = [
  [TIM[1], TIM[3], TIM[4], 0xf4ecb0],
  [0x7ca0a4, 0xd0e6e2, 0xffffff, 0xf4ecb0],
];
const BAI_CHUONG = [
  [LAM[0], LAM[1], LAM[2], LAM[4]],
  [TIM[0], TIM[1], TIM[2], TIM[4]],
];

// ------------------------------------------------------------------ ĐÁ + CẢNH
/** Đá nhẵn: khối tròn trịa bị nước mài, vân ngọc chạy ngang mặt. */
function daNhan(_m, d) {
  const v = o16();
  [
    [[8, 9, 7.4, 6, 141]],
    [
      [10.4, 7.6, 5.4, 6, 143],
      [4, 12, 3.8, 3.2, 145],
    ],
    [
      [5.6, 8, 5.4, 6.6, 147],
      [12.4, 11.6, 3.4, 3.4, 149],
    ],
    [[8, 10.4, 7.8, 4.8, 154]],
  ][d].forEach(([x, y, a, b, h]) => da(v, x, y, a, b, h, { n: 9 }));
  van(
    v,
    [
      [
        [1, 11],
        [5, 9],
        [9, 11],
        [15, 7],
      ],
      [
        [5, 9],
        [9, 6],
        [12, 8],
        [16, 5],
      ],
      [
        [1, 7],
        [4, 9],
        [7, 7],
        [11, 10],
      ],
      [
        [1, 12],
        [6, 9],
        [10, 11],
        [15, 9],
      ],
    ][d],
  );
  bong(v, 8, 14.6, 8, 1.4);
  return v;
}
/** Đá rêu phủ: đá sẫm, đỉnh đội mũ rêu sáng chảy xuống. */
function daReu(_m, d) {
  const v = o16();
  [
    [[8, 9.4, 7, 6, 153]],
    [
      [5, 8.6, 4.8, 6.4, 155],
      [11.8, 11.4, 4, 3.8, 157],
    ],
    [
      [11, 9, 4.8, 6, 159],
      [4.2, 11.4, 4, 3.8, 161],
    ],
    [[7.8, 10.6, 7.6, 4.8, 163]],
  ][d].forEach(([x, y, a, b, h]) => da(v, x, y, a, b, h, { R: DA_SAM }));
  phuReu(v, 4, 165 + d);
  bong(v, 8, 14.6, 8, 1.4);
  return v;
}
function cuoi(_m, d) {
  const v = o16();
  const N = NGOC[2];
  [
    [
      [5, 5, 3.8, 3],
      [11.6, 7, 3.8, 3.4],
      [6, 11.4, 4.6, 3.2],
      [12.6, 12.8, 2.4, 1.9],
    ],
    [
      [9, 4.4, 4.4, 2.9],
      [3.6, 8.8, 3.2, 2.8],
      [10.8, 10.6, 4.6, 3.6],
      [4.4, 13.2, 2.4, 1.7],
    ],
    [
      [4.2, 7, 3.8, 3.4],
      [11.6, 5, 3.6, 2.8],
      [10.4, 11.4, 4.8, 3.2],
    ],
    [
      [12, 8, 3.6, 3.4],
      [5.6, 6, 4.6, 3.4],
      [7, 12.2, 4.2, 2.6],
    ],
  ][d].forEach(([cx, cy, rx, ry], i) =>
    lop(
      v,
      (q) => {
        for (let y = 0; y < 16; y++)
          for (let x = 0; x < 16; x++) {
            const [a, b] = [(x + 0.5 - cx) / rx, (y + 0.5 - cy) / ry];
            if (a * a + b * b < 1)
              q.px(x, y, N[a + b < -0.7 ? 5 : a + b < 0.1 ? 4 : a + b < 0.75 ? 3 : 1]);
          }
        if ((i + d) % 3 === 0)
          for (let k = -1; k <= 2; k++) q.px(cx + k, cy + 1 - (k >> 1), SANG[1]);
      },
      { sang: 0.6, khuat: 0.84 },
    ),
  );
  bong(v, 8, 14.4, 8, 1.6);
  return v;
}
/** Đá tảng ngọc lam: khối lớn nứt lộ lõi ngọc sáng, đỉnh phủ rêu. */
function daLon(_m, d) {
  const v = new Tranh(32, 32);
  for (const [x, y, a, b, h, R] of [
    [
      [15, 15.6, 14, 13.6, 171],
      [27, 26, 4.6, 4.4, 173],
    ],
    [
      [21, 13, 10.4, 11.6, 175, DA_SAM],
      [10, 20.6, 9.6, 10, 177],
    ],
    [
      [16, 20, 15.4, 10.6, 179],
      [21, 9.6, 7.4, 7.8, 181, DA_SAM],
    ],
  ][d])
    da(v, x, y, a, b, h, { R: R ?? DA, n: 8 });
  phuReu(v, 5, 183 + d);
  for (const p of [
    [
      [
        [3, 20],
        [9, 15],
        [15, 18],
        [21, 12],
        [28, 14],
      ],
      [
        [15, 18],
        [18, 24],
        [16, 30],
      ],
    ],
    [
      [
        [1, 23],
        [7, 19],
        [12, 22],
        [19, 17],
      ],
      [
        [22, 8],
        [24, 15],
        [29, 18],
      ],
    ],
    [
      [
        [2, 22],
        [9, 18],
        [17, 23],
        [24, 18],
        [30, 20],
      ],
      [
        [17, 23],
        [14, 30],
      ],
    ],
  ][d])
    van(v, p);
  bong(v, 16, 30.4, 15, 1.6);
  return v;
}
/** Đá dài: phiến lót cũ gãy đôi, mặt còn khắc nửa vòng linh văn; hoặc hai tảng liền. */
function daDai(_m, d) {
  const v = new Tranh(32, 16);
  if (d) {
    da(v, 10, 8.4, 9.4, 6.4, 187);
    da(v, 24.6, 9.8, 6.6, 5.2, 189, { R: DA_SAM });
    phuReu(v, 3, 190);
    van(v, [
      [2, 11],
      [8, 8],
      [14, 11],
      [19, 8],
    ]);
  } else {
    for (const p of [
      [
        [1, 7],
        [6, 2],
        [17, 2],
        [14, 8],
        [16, 12],
        [2, 12],
      ],
      [
        [20, 4],
        [28, 3],
        [31, 9],
        [28, 14],
        [18, 13],
        [17, 9],
      ],
    ]) {
      lop(v, (q) =>
        q.da(
          p.map(([x, y]) => [x, y + 2]),
          DA[1],
        ),
      );
      lop(v, (q) => q.da(p, (x, y) => DA[bam(x >> 2, y >> 1, 191) < 0.3 ? 3 : 4]), {
        sang: 0.7,
        khuat: 0.5,
      });
    }
    van(v, [
      [3, 9],
      [7, 5],
      [13, 5],
    ]);
    van(v, [
      [21, 6],
      [26, 7],
      [27, 11],
    ]);
  }
  bong(v, 16, 14.6, 15.6, 1.4);
  return v;
}
/** Đá dựng: măng đá lam nhiều ngấn, hoặc chùm tinh thể ngọc. */
function daDung(_m, d) {
  const v = new Tranh(16, 32);
  if (d === 0) {
    for (const [cx, y0, r, h] of [
      [10.6, 14, 4, 3],
      [6.4, 2, 5, 0],
    ])
      lop(v, (q) => {
        for (let y = y0; y < 30; y++) {
          const t = (y - y0) / (30 - y0);
          const ngan = ((y + h) % 6) / 6;
          const w = r * (0.12 + t ** 0.7) + ngan * 1.1 - 0.4;
          for (let x = Math.ceil(cx - w); x <= cx + w; x++) {
            const a = (x - cx) / Math.max(1, w);
            q.px(x, y, ngan === 0 ? DA[5] : DA[a < -0.4 ? 4 : a < 0.35 ? 3 : ngan > 0.7 ? 1 : 2]);
          }
        }
      });
    van(v, [
      [5, 12],
      [7, 18],
      [5, 24],
      [7, 28],
    ]);
  } else {
    tinh(v, [11, 29, 15, 16, 2.6], NGOC[0]);
    tinh(v, [4, 29, -11, 15, 2.4], NGOC[0]);
    tinh(v, [8, 30, 2, 28, 3.8], NGOC[0]);
    tinh(v, [5, 31, -26, 8, 1.7], NGOC[0]);
    da(v, 11.4, 29, 4, 2.6, 195);
  }
  bong(v, 8, 30.4, 7.8, 1.6);
  return v;
}
/** Vách ngọc nứt hang: vách đá sẫm dựng, giữa toác khe tối viền sáng, thạch nhũ và rêu trên đỉnh. */
function vach(_m, d) {
  const v = new Tranh(32, 48);
  for (const [x, y, a, b, h] of d
    ? [
        [22, 17, 9.6, 16.6, 201],
        [9, 23, 8.8, 20, 203],
        [24, 35, 7.8, 11.6, 205],
        [8, 40, 7.6, 6.6, 207],
      ]
    : [
        [10, 17, 9.8, 16.4, 209],
        [23, 24, 8.8, 20, 211],
        [8, 35, 7.6, 11.4, 213],
        [24, 40, 7.6, 6.4, 215],
      ])
    da(v, x, y, a, b, h, { R: DA_SAM, n: 9 });
  const g = d ? 15 : 16;
  for (let y = 14; y < 46; y++) {
    const w = 0.6 + ((y - 14) / 32) * 3.6 + (bam(y >> 2, d, 217) - 0.5) * 1.6;
    const c = g + Math.sin(y * 0.28 + d) * 1.8;
    for (let x = Math.floor(c - w - 1); x <= c + w + 1; x++) {
      if (!v.dac(x, y)) continue;
      const mep = Math.abs(x + 0.5 - c) > w;
      v.px(
        x,
        y,
        mep ? (x < c ? SANG[1] : SANG[2]) : y > 36 && bam(x, y, 219) < 0.12 ? SANG[1] : VIEN,
      );
    }
  }
  phuReu(v, 6, 221 + d);
  van(
    v,
    d
      ? [
          [24, 10],
          [21, 18],
          [26, 26],
        ]
      : [
          [7, 10],
          [10, 18],
          [5, 26],
        ],
  );
  bong(v, 16, 46.6, 15.6, 1.4);
  return v;
}
/** Khối hộp phẳng có cạnh sáng trái, cạnh tối phải. */
function hop(v, x0, y0, x1, y1, R = DA) {
  for (let y = y0; y <= y1; y++)
    for (let x = x0; x <= x1; x++)
      v.px(x, y, tong(R, x === x0 || y === y0 ? 0.86 : x === x1 ? 0.2 : y === y1 ? 0.34 : 0.58));
}
/** Chữ linh văn tự nghĩ ra (nét gấp khúc, không phải chữ của ngôn ngữ nào). */
const LINH_VAN = ["#.#.#..##..#", ".#.##.#..##.", "##..#.##.#.#"];
function khac(v, x, y0, y1, hat, R = SANG) {
  for (let y = y0; y <= y1; y++) {
    const h = LINH_VAN[hat % 3][(y - y0) % 12];
    v.px(x, y, R[2]);
    if (h === "#") v.px(x + ((y >> 1) % 2 ? 1 : -1), y, R[(y + hat) % 4 ? 1 : 3]);
  }
}
/** Trụ linh văn: cột vuông bốn cạnh vát, linh văn sáng dọc thân, đầu trụ có viên ngọc hoặc đã gãy. */
function tru(_m, d) {
  const v = new Tranh(16, 32);
  lop(v, (q) => {
    hop(q, 2, 27, 13, 30);
    for (let y = d ? 9 : 7; y < 28; y++)
      for (let x = 4; x < 12; x++) {
        if (d && y < 9 + ((x * 7) % 5)) continue;
        q.px(x, y, DA[x === 4 ? 5 : x > 9 ? 2 : 4]);
      }
    if (!d) hop(q, 3, 6, 12, 8);
  });
  khac(v, 7, d ? 15 : 11, 25, d);
  if (d) phuReu(v, 3, 231);
  else {
    lop(v, (q) => {
      for (const [y, r] of [
        [1, 1],
        [2, 2],
        [3, 2],
        [4, 2],
        [5, 1],
      ])
        for (let x = -r; x <= r; x++) q.px(8 + x, y, SANG[x < 0 && y < 4 ? 4 : x > 0 ? 1 : 2]);
    });
  }
  if (d) da(v, 12.6, 29, 3, 2.4, 233);
  bong(v, 8, 30.6, 7.8, 1.4);
  return v;
}
/** Bia Cổng Vào: bia hẹp đầu tròn, vòng ấn sáng trên đỉnh, dòng khắc mờ, chân rêu. */
function bia() {
  const v = new Tranh(16, 32);
  lop(v, (q) => {
    hop(q, 1, 26, 14, 30, DA_SAM);
    for (let y = 3; y < 27; y++)
      for (let x = 3; x < 13; x++) {
        if (y < 8 && Math.hypot(x - 7.5, y - 8) > 5.2) continue;
        q.px(x, y, DA[x === 3 ? 5 : x === 12 ? 2 : 4]);
      }
  });
  for (let k = 0; k < 14; k++) {
    const a = (k / 14) * Math.PI * 2;
    v.px(7.5 + Math.cos(a) * 2.4, 8 + Math.sin(a) * 2.4, SANG[k % 4 ? 1 : 3]);
  }
  for (const y of [13, 16, 19, 22])
    for (let x = 5; x < 11; x++) if (bam(x, y, 241) > 0.26) v.px(x, y, DA[y < 19 ? 1 : 2]);
  for (const [x, y] of [
    [3, 25],
    [4, 26],
    [5, 27],
    [2, 27],
    [3, 26],
    [12, 28],
    [11, 28],
    [13, 27],
  ])
    v.px(x, y, REU[(x + y) % 2 ? 2 : 3]);
  bong(v, 8, 30.6, 7.8, 1.4);
  return v;
}
/** Đèn treo: lồng ngọc nhỏ. */
function denTreo(v, x, y) {
  v.px(x, y - 1, DA[1]);
  lop(v, (q) => {
    for (let k = 0; k < 5; k++)
      for (let a = -2; a <= 2; a++)
        if (Math.abs(a) < 2 || (k > 0 && k < 4))
          q.px(
            x + a,
            y + k,
            SANG[k === 0 || k === 4 ? 0 : Math.abs(a) + Math.abs(k - 2) < 2 ? 4 : 2],
          );
  });
}
/** Cổng đá ngọc: hai trụ khắc linh văn cao vượt xà, đầu trụ đội búp ngọc; xà là tấm biển đá trơn, đèn nhỏ treo giữa. */
function cong() {
  const v = new Tranh(32, 32);
  lop(v, (q) => {
    hop(q, 5, 9, 26, 14);
    hop(q, 8, 15, 23, 16, DA_SAM);
  });
  van(v, [
    [9, 12],
    [12, 11],
    [15, 12],
    [18, 11],
    [22, 12],
  ]);
  for (const x of [3, 24]) {
    lop(v, (q) => {
      hop(q, x - 2, 27, x + 6, 30, DA_SAM);
      for (let y = 6; y < 28; y++)
        for (let k = 0; k < 5; k++) q.px(x + k, y, DA[k === 0 ? 5 : k > 3 ? 2 : 4]);
      hop(q, x - 1, 5, x + 5, 6);
    });
    khac(v, x + 2, 9, 25, x);
    lop(v, (q) => {
      for (const [y, r] of [
        [0, 0],
        [1, 1],
        [2, 2],
        [3, 2],
        [4, 1],
      ])
        for (let k = -r; k <= r; k++) q.px(x + 2 + k, y, SANG[k < 0 ? 4 : k > 0 ? 1 : 3]);
    });
  }
  denTreo(v, 16, 18);
  bong(v, 5, 30.6, 5.6, 1.4);
  bong(v, 26, 30.6, 5, 1.4);
  return v;
}
/** Cầu đá ngọc: phiến bắc ngang nhìn từ trên, khe ghép, mép sáng, một góc sứt. */
function cau() {
  const v = new Tranh(32, 16);
  lop(v, (q) => {
    for (let x = 1; x < 31; x++) {
      const y0 = 4 - Math.round(Math.sin((x / 31) * Math.PI) * 2);
      if (x > 26 && y0 > 2 && x % 2) q.px(x, y0 + 9, DA[1]);
      for (let y = y0; y < y0 + 9; y++) {
        const k = x % 8;
        q.px(
          x,
          y,
          DA[
            y > y0 + 6
              ? 1
              : k === 7
                ? 1
                : y === y0 || k === 0
                  ? 5
                  : bam(x >> 1, y >> 1, 261) < 0.2
                    ? 3
                    : 4
          ],
        );
      }
    }
  });
  van(v, [
    [3, 8],
    [9, 6],
    [15, 8],
    [23, 5],
  ]);
  for (const x of [5, 6, 7, 18, 19]) v.px(x, x < 10 ? 2 : 2, REU[x % 2 ? 3 : 2]);
  for (let x = 2; x < 31; x += 3) v.px(x, 14, SANG[3]); // gợn sáng dưới gầm
  return v;
}
/** Đèn đá lưu ly: cột đá đốt trúc đỡ lồng lục giác ánh lam. */
function den(_m, d) {
  const v = new Tranh(16, 32);
  lop(v, (q) => {
    hop(q, 3, 28, 12, 30, DA_SAM);
    for (let y = 16; y < 28; y++)
      for (let x = 6; x < 10; x++)
        q.px(x, y, y % 5 === 0 ? DA[5] : DA[x === 6 ? 4 : x === 9 ? 1 : 3]);
  });
  lop(v, (q) => {
    for (let y = 6; y < 16; y++) {
      const r = d ? 4.6 * Math.sqrt(1 - ((y - 10.5) / 5.6) ** 2) : 4.4 - Math.max(0, y - 12) * 0.8;
      for (let x = Math.ceil(7.5 - r); x <= 7.5 + r; x++) {
        const e = Math.hypot(x - 7.5, (y - 10.5) * 0.8);
        q.px(x, y, !d && (x === 5 || x === 10) ? LAM[0] : LAM[e < 1.8 ? 4 : e < 3.2 ? 3 : 2]);
      }
    }
  });
  lop(v, (q) => {
    if (d) hop(q, 5, 4, 10, 5);
    else {
      hop(q, 2, 5, 13, 6);
      hop(q, 4, 3, 11, 4);
      hop(q, 6, 1, 9, 2);
    }
    hop(q, 4, 16, 11, 17);
  });
  for (const [x, y] of [
    [3, 25],
    [12, 26],
  ])
    v.px(x, y, LAM[3]);
  bong(v, 8, 30.6, 7, 1.4);
  return v;
}

/** slug -> { dang, ve(màu, dáng) }. */
export const HINH = {
  ngoc_truc_linh_hu: { dang: 4, ve: truc },
  linh_moc_luu_ly: { dang: 2, ve: linhMoc },
  co_thu_ngoc_hoa: { dang: 2, ve: coThu },
  lieu_ben_ho_ngoc: { dang: 2, ve: lieu },
  goc_kho_ket_tinh: { dang: 2, ve: goc },
  co_ngoc_lam_uot: { dang: 3, ve: co },
  hoa_tim_linh_khi: { dang: 3, ve: hoa },
  nam_ngoc_phat_sang: { dang: 2, ve: nam },
  bui_day_leo_ngoc: { dang: 3, ve: bui },
  sen_ngoc_ven_ho: { dang: 2, ve: sen },
  duong_xi_suong_lam: { dang: 2, ve: duongXi },
  reu_phat_sang_bam_da: { dang: 2, ve: reu },
  linh_thao_lam_ngoc: { dang: 2, ve: thao },
  cuc_chuong_linh_hu: {
    dang: 3,
    ve: (m, d) => (m < 2 ? cucDai(BAI[m], d, LA_BAI) : hoaChuong(BAI_CHUONG[m - 2], d, LA_BAI)),
  },
  co_bong_ngoc: {
    dang: 3,
    ve: (m, d) =>
      m === 0
        ? coBong(CO[0], [NGOC[2][2], 0xffffff], d)
        : hoaLiTi(m === 1 ? [LAM[2], LAM[3]] : [TIM[2], TIM[4]], d, LA_BAI),
  },
  da_lam_nhan_ngoc: { dang: 4, ve: daNhan },
  da_lam_reu_phu: { dang: 4, ve: daReu },
  cuoi_ngoc_trang: { dang: 4, ve: cuoi },
  da_tang_ngoc_lam: { dang: 3, ve: daLon },
  da_dai_linh_van: { dang: 2, ve: daDai },
  da_dung_mang_ngoc: { dang: 2, ve: daDung },
  vach_ngoc_nut_hang: { dang: 2, ve: vach },
  tru_da_linh_van: { dang: 2, ve: tru },
  bia_da_cong_vao: { dang: 1, ve: bia },
  cong_da_ngoc_vao: { dang: 1, ve: cong },
  cau_da_ngoc_ho: { dang: 1, ve: cau },
  den_da_luu_ly: { dang: 2, ve: den },
};
export const CO_CAO = { so: 6, ve: coCao };
