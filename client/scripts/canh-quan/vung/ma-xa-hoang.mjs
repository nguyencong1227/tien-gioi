// Cảnh quan Ma Xà Hoang vẽ RIÊNG từng loài (QUYET_DINH_M3 mục 96 điểm 5, mục 100): bãi hoang của Xà tộc, cỏ vàng úa, nọc lục và hoa tím, đâu cũng thấy bóng rắn.
// `HINH[slug] = { dang, ve(màu, dáng) -> Tranh }`, `màu` theo cột `Biến thể` của docs/canh-quan/ma_xa_hoang.md; mọi điểm ảnh đặc hẳn (tờ không nhận bán trong suốt).
// Dấu riêng của vùng: thân cong tròn như mình rắn (`ran`), vảy khắc trên đá (`vay`), bụi vàng phủ mặt trên (`phuBui`), giọt nọc lục (`noc`).
import { coBong, cucDai, hoaChuong, hoaLiTi } from "../bai-hoa.mjs";
import { bam, tong, Tranh } from "../net.mjs";
import { kho, khoiDa } from "./ho-lam-hai.mjs";

const VIEN = 0x15140a;
const NEN_TOI = 0x7e8046; // bóng tiếp đất: tông tối của mặt cỏ, đặc
const DA = [0x28261a, 0x4a4632, 0x706a4e, 0x989070, 0xbeb694, 0xe2dcbe];
const DA_SAM = [0x1e2018, 0x363a2a, 0x545a42, 0x787e60, 0xa0a484, 0xcccca8];
const BUI = [0x8c7834, 0xb89c48, 0xdcc470, 0xf4e4a0];
const GO = [0x1c160e, 0x3a2e1e, 0x5e4c34, 0x867050, 0xb49c74];
const GO_DEN = [0x16140e, 0x2a281c, 0x444030, 0x666048, 0x908868];
const VO_BAC = [0x4a4434, 0x82795e, 0xb8ae8c, 0xdcd4b4, 0xf6f0d8];
const NOC = [0x34501a, 0x5c8424, 0x94c034, 0xd0ec60, 0xf6ffb8];
const TIM = [0x2e1a44, 0x54307c, 0x8450b0, 0xb484dc, 0xe0c0f8];
const TIM_NHAT = [0x463058, 0x74548c, 0xa884c0, 0xd0b4e4, 0xf2e4fc];
const LA_UA = [0x2a2c10, 0x464a1a, 0x6c7226, 0x969c38, 0xc0c458, 0xe8e690];
const LA_NAU = [0x2c1e10, 0x4c3618, 0x745424, 0x9c7834, 0xc4a050, 0xe8cc84];
const LA_THAM = [0x122014, 0x203620, 0x34522c, 0x50743a, 0x78984c, 0xacc070];
const LA_XAM = [0x20261e, 0x384032, 0x566048, 0x7a8464, 0xa4aa84, 0xd2d4ae];
const LAM = [0x1c4048, 0x347480, 0x64b0b4, 0xa8e4dc, 0xeafff4];
const DO_NAU = [0x301610, 0x5c2a1a, 0x8c4428, 0xb86c3e, 0xe0a068];
const LOT = [0xa89c70, 0xd4caa0, 0xf4eecc]; // xác rắn lột
const CO = [
  [0x544e1e, 0x7a7028, 0xa89838, 0xd4c258, 0xf4e890],
  [0x5a3e16, 0x86601e, 0xb48830, 0xdcb450, 0xf8dc8c],
  [0x403a28, 0x625a40, 0x8a8060, 0xb4a884, 0xdcd2ae],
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
/** Bụi vàng đọng ở mặt trên: điểm đặc nào phía trên trống thì phủ, thưa theo `ti`. */
function phuBui(v, ti, hat, tu = 0, den = v.h) {
  const G = [];
  for (let x = 0; x < v.w; x++)
    for (let y = Math.max(1, tu); y < den; y++)
      if (v.dac(x, y) && !v.dac(x, y - 1) && bam(x >> 1, y >> 2, hat) < ti) G.push([x, y]);
  for (const [x, y] of G) {
    v.px(x, y, BUI[2]);
    if (v.dac(x, y + 1)) v.px(x, y + 1, BUI[1]);
  }
}
/** Vảy rắn: hàng so le 4 x 3, trả độ lệch sáng. */
const vay = (x, y) => {
  const h = Math.floor(y / 3);
  const [a, b] = [(((x + (h % 2) * 2) % 4) + 4) % 4, ((y % 3) + 3) % 3];
  return b === 2 ? (a === 0 ? 0 : -0.26) : a === 0 ? -0.26 : a === 1 && b === 0 ? 0.2 : 0;
};
/** Đường cong trơn qua các điểm (Catmull-Rom), mỗi mẫu cách nhau chừng nửa điểm ảnh. */
function cong_(pts) {
  const D = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const [a, b, c, d] = [
      pts[Math.max(0, i - 1)],
      pts[i],
      pts[i + 1],
      pts[Math.min(pts.length - 1, i + 2)],
    ];
    const n = Math.max(2, Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) * 2));
    for (let k = 0; k < n; k++) {
      const t = k / n;
      D.push(
        [0, 1].map(
          (q) =>
            0.5 *
            (2 * b[q] +
              (c[q] - a[q]) * t +
              (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t +
              (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t ** 3),
        ),
      );
    }
  }
  D.push(pts[pts.length - 1]);
  return D;
}
/**
 * Mình rắn / thân cuộn: ống tròn chạy theo đường cong, bụng sáng lưng tối, khoang sẫm cách đều.
 * Vẽ từng khúc có viền riêng nên chỗ bắt chéo vẫn đọc ra khúc nào đè khúc nào.
 */
function ran(v, pts, r0, r1, R, { khoang = 5, khuc = 14, vien = R[0], mem = false } = {}) {
  const D = cong_(pts);
  for (let s = 0; s < D.length; s += khuc)
    lop(
      v,
      (t) => {
        for (let i = s; i < Math.min(D.length, s + khuc + 3); i++) {
          const q = i / (D.length - 1);
          const r = r0 + (r1 - r0) * q;
          const [cx, cy] = D[i];
          for (let y = Math.floor(cy - r); y <= cy + r; y++)
            for (let x = Math.floor(cx - r); x <= cx + r; x++) {
              const [a, b] = [(x + 0.5 - cx) / r, (y + 0.5 - cy) / r];
              if (a * a + b * b > 1) continue;
              const vet = khoang && Math.floor(i / khoang) % 2 === 0 && b < 0.3 ? -0.2 : 0;
              t.px(
                x,
                y,
                tong(R, 0.6 - a * 0.26 - b * 0.26 + vet + (mem ? 0 : (bam(x, y, 9) - 0.5) * 0.14)),
              );
            }
        }
      },
      { vien, sang: 0.8, khuat: 0.85 },
    );
}
/** Giọt nọc: chấm sáng rồi vệt lục nhỏ xuống. */
function noc(v, ds) {
  for (const [x, y, l = 2] of ds) {
    for (let k = 0; k < l; k++) v.px(x, y + k, NOC[k === 0 ? 2 : 3]);
    v.px(x, y + l, NOC[4]);
  }
}

// ------------------------------------------------------------------ CÂY
/** Tràm: thân vỏ bạc bong từng dải, tán thưa từng búi dựng, hở thân ở giữa. */
function tram(m, d) {
  const v = new Tranh(32, 48);
  const R = m === 0 ? LA_UA : LA_XAM;
  const than = [
    [
      [15, 46, 3, 16, 24, 2],
      [16, 24, 2, 15, 7, 0.8],
      [16, 28, 1, 25, 19, 0.6],
      [15.6, 22, 1, 7, 15, 0.6],
    ],
    [
      [18, 46, 3, 14, 26, 2],
      [14, 26, 2, 18, 8, 0.8],
      [15, 30, 1, 6, 23, 0.6],
      [15, 22, 1, 25, 15, 0.6],
    ],
    [
      [12, 46, 2.6, 10, 12, 0.8],
      [19, 46, 2.6, 21, 8, 0.8],
      [20, 26, 0.9, 27, 20, 0.5],
      [11, 28, 0.9, 5, 24, 0.5],
    ],
  ][d];
  v.khoi(
    than,
    (x, y, s) => {
      const bong_ = bam(x >> 1, y >> 2, 11 + d);
      return bong_ < 0.16
        ? GO[2]
        : tong(VO_BAC, s * 0.9 + (y % 5 === 0 ? -0.24 : 0) + (bong_ - 0.5) * 0.2);
    },
    { dinh: 0.4, day: 3 },
  );
  v.vien(VIEN);
  const T = [
    [
      [7, 15, 5.6, 4.6],
      [25, 18, 5.4, 4.6],
      [10, 26, 5, 3.4],
      [16, 6, 6, 5.4],
      [18, 14, 4.6, 3.4],
    ],
    [
      [6, 22, 5, 4.4],
      [25, 14, 5.6, 4.8],
      [22, 25, 4.4, 3.2],
      [17, 6, 6, 5.2],
      [11, 13, 4.6, 3.6],
    ],
    [
      [5, 23, 4.4, 4],
      [27, 19, 4.2, 4.2],
      [9, 11, 6, 5.6],
      [22, 6.6, 6.4, 5.6],
      [15, 18, 4.4, 3.2],
    ],
  ][d];
  T.forEach(([x, y, a, b], i) =>
    lop(v, (t) => {
      t.tan([[x, y, a, b]], R, { hat: 13 + d * 7 + i, la: 2 });
      // lá kim dựng ở mép trên búi
      for (let k = -a + 1; k < a; k += 1.6)
        t.px(x + k, y - b * Math.sqrt(1 - (k / a) ** 2) - 1, R[4]);
    }),
  );
  chanCo(
    v,
    [
      [6, 21],
      [9, 24],
      [5, 23],
    ][d],
    47,
  );
  bong(v, 15, 46.4, 12, 1.6);
  return v;
}
/** Gốc xoắn: thân cuộn vòng như rắn dựng mình, trụi lá, ngọn rẽ hai như lưỡi. */
function goXoan(m, d) {
  const v = new Tranh(32, 32);
  const R = m === 0 ? [0x2a2618, 0x5a523a, 0x8a8060, 0xb4aa84, 0xd8d0ac] : GO_DEN;
  const P = [
    [
      [6, 29],
      [18, 28],
      [22, 22],
      [14, 18],
      [8, 14],
      [14, 8],
      [22, 6],
    ],
    [
      [25, 29],
      [14, 29],
      [9, 23],
      [17, 18],
      [23, 13],
      [17, 7],
      [8, 8],
    ],
    [
      [16, 30],
      [10, 25],
      [15, 19],
      [21, 15],
      [16, 10],
      [12, 3],
    ],
    [
      [4, 28],
      [10, 22],
      [17, 27],
      [24, 22],
      [20, 14],
      [25, 6],
    ],
  ][d];
  ran(v, P, 3.6, 1.2, R, { khoang: 6, khuc: 12, vien: VIEN });
  const [x, y] = P[P.length - 1];
  const nh = [
    [
      [x, y, x + 5, y - 3],
      [x, y, x + 4, y + 3],
      [9, 13, 3, 9],
    ],
    [
      [x, y, x - 5, y - 3],
      [x, y, x - 4, y + 4],
      [22, 13, 28, 8],
    ],
    [
      [x, y, x - 4, y - 1],
      [x, y, x + 3, y - 2],
      [21, 15, 28, 11],
      [11, 24, 4, 19],
    ],
    [
      [x, y, x - 3, y - 4],
      [x, y, x + 4, y - 3],
      [10, 22, 5, 14],
      [5, 14, 2, 13],
    ],
  ][d];
  for (const [a, b, c, e] of nh) {
    v.net(
      [
        [a, b + 1],
        [c, e + 1],
      ],
      VIEN,
    );
    v.net(
      [
        [a, b],
        [c, e],
      ],
      R[3],
    );
  }
  noc(v, [[[8, 16, 2]], [[23, 15, 2]], [[21, 17, 3]], [[20, 16, 2]]][d]);
  chanCo(v, [[25], [3], [22], [27]][d], 31);
  bong(v, 15, 30.4, 13, 1.4);
  return v;
}
/** Lát hoa: cổ thụ tán bằng rộng nhiều tầng, thân múi khế; xác rắn lột vắt qua cành. */
function latHoa(m, d) {
  const v = new Tranh(64, 64);
  const R = m === 0 ? LA_THAM : LA_NAU;
  const g = d ? -1 : 1;
  const X = (x) => 32 + (x - 32) * g;
  v.khoi(
    [
      [X(31), 58, 9.6, X(33), 40, 6.6],
      [X(33), 40, 5, X(18), 24, 2.6],
      [X(33), 40, 5, X(46), 22, 2.8],
      [X(33), 38, 3.6, X(32), 16, 2],
      [X(24), 61, 3, X(8), 62.4, 1],
      [X(38), 61, 3, X(56), 62.4, 1],
      [X(30), 62, 3, X(27), 63, 1.4],
    ],
    (x, y, s) =>
      tong(
        GO,
        s +
          (Math.abs(((x - 32 + (y >> 3)) % 5) - 2) < 1 ? -0.26 : 0.04) +
          (bam(x, y >> 2, 21) - 0.5) * 0.16,
      ),
    { dinh: 0.8, day: 6 },
  );
  v.vien(VIEN);
  (d
    ? [
        [
          [11, 26, 10, 5.6],
          [18, 23, 8, 5],
        ],
        [
          [52, 22, 11, 6],
          [44, 25, 8, 4.6],
        ],
        [
          [20, 15, 13, 6.6],
          [32, 18, 9, 5],
        ],
        [
          [41, 11, 14, 7],
          [30, 8, 11, 6],
        ],
      ]
    : [
        [
          [53, 28, 10, 5.6],
          [46, 25, 8, 5],
        ],
        [
          [11, 21, 10.6, 6],
          [19, 25, 8, 4.6],
        ],
        [
          [45, 16, 14, 6.6],
          [32, 19, 9, 5],
        ],
        [
          [22, 11, 14, 7],
          [33, 7.4, 11, 6],
        ],
      ]
  ).forEach((c, i) =>
    lop(v, (t) => {
      t.tan(c, R, { hat: 23 + d * 5 + i, la: 3 });
      // chùm hoa vàng nhạt li ti
      for (let k = 0; k < 7; k++) {
        const [cx, cy, a, b] = c[k % 2];
        const [x, y] = [
          Math.round(cx + (bam(k, i, 25) - 0.5) * a * 1.5),
          Math.round(cy + (bam(k, i, 27) - 0.6) * b),
        ];
        if (t.dac(x, y)) {
          t.px(x, y, BUI[3]);
          t.px(x + 1, y + 1, BUI[2]);
        }
      }
    }),
  );
  // xác rắn lột buông từ tầng tán thấp
  const x0 = X(40);
  ran(
    v,
    [
      [x0, 29],
      [x0 + 3 * g, 34],
      [x0 - g, 39],
      [x0 + 2 * g, 45],
      [x0 + 5 * g, 47],
    ],
    1.7,
    0.7,
    [0x5a5030, ...LOT],
    { khoang: 3, khuc: 60, mem: true },
  );
  chanCo(v, [4, 20, 46, 57], 63);
  bong(v, 32, 61.6, 30, 2.4);
  return v;
}
/** Vông: tán bán cầu xoè, thân gai, hoa cong như móc. */
function vong(m, d) {
  const v = new Tranh(32, 32);
  const R = m === 0 ? LA_UA : [DO_NAU[0], ...DO_NAU];
  v.khoi(
    [
      [
        [15, 30, 2.6, 16, 14, 1.8],
        [16, 20, 1, 7, 12, 0.6],
        [16, 19, 1, 25, 12, 0.6],
      ],
      [
        [18, 30, 2.6, 13, 14, 1.8],
        [15, 21, 1, 24, 14, 0.6],
        [14, 18, 1, 6, 13, 0.6],
      ],
    ][d],
    vo(GO, 31 + d),
    { dinh: 0.6, day: 2.4 },
  );
  for (let y = 18; y < 28; y += 3) {
    v.px((d ? 14 : 13) + ((y - 18) >> (d ? 2 : 4)), y, GO[4]);
    v.px((d ? 18 : 18) + ((y - 18) >> (d ? 2 : 4)), y + 1, GO[4]);
  }
  v.vien(VIEN);
  lop(v, (t) =>
    t.tan(
      d
        ? [
            [21, 11, 9, 4.6],
            [9, 9.6, 8, 5],
            [15, 7, 9, 5],
          ]
        : [
            [8, 12, 7.4, 4],
            [23, 11, 7.6, 5],
            [16, 8, 11, 6],
          ],
      R,
      { hat: 33 + d, la: 3 },
    ),
  );
  for (const [x, y] of d
    ? [
        [5, 7],
        [14, 4],
        [22, 9],
        [10, 12],
        [27, 11],
      ]
    : [
        [8, 9],
        [16, 4],
        [24, 8],
        [13, 11],
        [20, 13],
      ]) {
    v.px(x, y, DO_NAU[3]);
    v.px(x + 1, y, DO_NAU[4]);
    v.px(x + 2, y + 1, DO_NAU[3]);
    v.px(x + 2, y + 2, DO_NAU[2]);
  }
  chanCo(v, [d ? 7 : 22], 31);
  bong(v, 15, 30.4, 11, 1.4);
  return v;
}
/** Trúc lùn ven đầm: ống mảnh cong đổ một phía, lá rủ chấm nước. */
function truc(m, d) {
  const v = new Tranh(32, 32);
  const R = m === 0 ? [0x4a4012, 0x7e6e1e, 0xb4a030, 0xdcca58, 0xf6ec9c] : LA_XAM.slice(1);
  const g = d ? -1 : 1;
  const X = (x) => 15.5 + (x - 15.5) * g;
  const ong = d
    ? [
        [10, 30, 11, 14, 5, 5],
        [14, 31, 16, 12, 14, 2],
        [18, 30, 22, 14, 25, 6],
      ]
    : [
        [8, 30, 8, 12, 16, 3],
        [13, 31, 14, 14, 24, 7],
        [18, 30, 20, 18, 29, 13],
        [11, 31, 5, 18, 2, 11],
      ];
  for (const [a, b, c, e, f, h] of ong)
    lop(
      v,
      (t) =>
        cong_([
          [X(a), b],
          [X(c), e],
          [X(f), h],
        ]).forEach(([x, y], i) => {
          t.px(x, y, R[i % 9 === 0 ? 0 : 3]);
          t.px(x + 1, y, R[i % 9 === 0 ? 0 : 1]);
        }),
      { vien: R[0] },
    );
  lop(
    v,
    (t) =>
      ong.forEach(([, , c, e, f, h], i) => {
        for (let k = 0; k < 5; k++) {
          const q = 0.1 + k * 0.22;
          const [x, y] = [X(c + (f - c) * q), e + (h - e) * q];
          for (let j = 0; j < 7; j++)
            t.px(x + (k % 2 ? 1 : -1) * j * 0.6, y + j, R[j < 2 ? 1 : (i + k) % 2 ? 2 : 3]);
        }
      }),
    { vien: R[0] },
  );
  chanCo(v, [3, 23], 31);
  bong(v, 14, 30.4, 11, 1.4);
  return v;
}
/** Mua rừng: bụi thân thấp, hoa tím năm cánh to, nhị vàng cong. */
function mua(m, d) {
  const v = new Tranh(32, 32);
  const H = m === 0 ? TIM : TIM_NHAT;
  v.khoi(
    [
      [
        [15, 30, 2, 15, 20, 1.4],
        [15, 22, 1.2, 7, 14, 0.7],
        [15, 21, 1.2, 23, 13, 0.7],
      ],
      [
        [12, 30, 2, 16, 19, 1.4],
        [16, 20, 1.2, 25, 16, 0.7],
        [15, 21, 1.2, 9, 10, 0.7],
      ],
      [
        [10, 30, 1.6, 8, 17, 0.8],
        [18, 30, 1.8, 22, 14, 0.9],
        [20, 22, 0.9, 14, 12, 0.6],
      ],
    ][d],
    vo(GO, 41 + d),
    { dinh: 0.4, day: 1.8 },
  );
  v.vien(VIEN);
  const T = [
    [
      [7, 15, 6, 5],
      [24, 14, 6.6, 5.4],
      [15, 9, 8, 5.6],
    ],
    [
      [24, 18, 6.4, 4.6],
      [9, 11, 7.4, 6],
      [19, 9, 6, 4.4],
    ],
    [
      [7, 18, 5.6, 5],
      [23, 15, 7, 6],
      [14, 10, 5.4, 4.4],
    ],
  ][d];
  T.forEach((c, i) => lop(v, (t) => t.tan([c], LA_THAM, { hat: 43 + d * 3 + i, la: 2 })));
  const hoa = (x, y) => {
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI / 2 + (i * Math.PI * 2) / 5;
      const [cx, cy] = [x + Math.cos(a) * 1.9, y + Math.sin(a) * 1.7];
      for (const [p, q] of [
        [0, 0],
        [1, 0],
        [0, 1],
        [-1, 0],
      ])
        v.px(cx + p, cy + q, H[i < 2 || i === 4 ? 3 : 2]);
      v.px(cx, cy, H[4]);
    }
    v.px(x, y, BUI[2]);
    v.px(x + 1, y, BUI[3]);
  };
  for (const [x, y] of [
    [
      [8, 14],
      [15, 7],
      [24, 12],
      [18, 13],
    ],
    [
      [7, 9],
      [14, 13],
      [23, 17],
      [20, 7],
    ],
    [
      [7, 17],
      [14, 9],
      [21, 13],
      [27, 17],
    ],
  ][d])
    hoa(x, y);
  for (const [x, y] of [
    [6, 28],
    [25, 29],
    [21, 27],
  ])
    if (!v.dac(x, y)) v.px(x, y, H[3]);
  chanCo(v, [[20], [18], [24]][d], 31);
  bong(v, 15, 30.4, 11, 1.4);
  return v;
}
/** Cây mầm: thân non cuộn ngọn như đuôi rắn, vài lá đôi. */
function mam(m, d) {
  const v = new Tranh(32, 32);
  const R = m === 0 ? LA_THAM.slice(1) : LA_UA.slice(1);
  const P = [
    [
      [14, 30],
      [15, 22],
      [12, 14],
      [16, 7],
      [22, 9],
      [21, 14],
      [17, 13],
    ],
    [
      [18, 30],
      [15, 22],
      [19, 15],
      [16, 8],
      [9, 7],
      [8, 12],
      [12, 13],
    ],
    [
      [13, 30],
      [17, 23],
      [14, 17],
      [18, 12],
      [24, 13],
      [23, 18],
      [20, 17],
    ],
  ][d];
  ran(v, P, 1.9, 0.8, R, { khoang: 0, khuc: 80, vien: VIEN, mem: true });
  const la = (x, y, h) =>
    lop(
      v,
      (t) => {
        for (let k = 0; k < 8; k++) {
          const w = Math.sin(((k + 0.6) / 8) * Math.PI) * 1.3;
          for (let q = -w; q <= w; q++)
            t.px(x + h * k, y - k * 0.9 + k * k * 0.07 + q, R[q < -0.4 ? 4 : q < 0.6 ? 3 : 2]);
        }
      },
      { vien: R[0] },
    );
  for (const [x, y, h] of [
    [
      [15, 23, 1],
      [13, 21, -1],
      [12, 15, -1],
      [14, 15, 1],
    ],
    [
      [17, 24, -1],
      [17, 21, 1],
      [19, 15, 1],
      [17, 15, -1],
    ],
    [
      [16, 24, 1],
      [15, 21, -1],
      [14, 16, -1],
    ],
  ][d])
    la(x, y, h);
  if (d === 2) la(12, 27, -1);
  chanCo(v, [[20], [8], [20]][d], 31);
  bong(v, 15, 30.4, 9, 1.4);
  return v;
}
/** Cây khô khom: thân gập thành vòm, cành rủ như xương ngón tay. */
function khom(m, d) {
  const v = new Tranh(32, 32);
  const R = m === 0 ? GO_DEN : DO_NAU;
  const g = d ? -1 : 1;
  const X = (x) => 15.5 + (x - 15.5) * g;
  ran(
    v,
    (d
      ? [
          [6, 30],
          [5, 18],
          [12, 9],
          [22, 10],
        ]
      : [
          [7, 30],
          [5, 17],
          [11, 6],
          [20, 6],
          [26, 11],
        ]
    ).map(([x, y]) => [X(x), y]),
    3.2,
    1,
    R,
    { khoang: 0, khuc: 90, vien: VIEN },
  );
  for (const [x, y, l] of d
    ? [
        [13, 10, 10],
        [17, 9, 14],
        [21, 10, 9],
        [24, 11, 6],
      ]
    : [
        [13, 7, 9],
        [17, 6, 14],
        [21, 7, 12],
        [25, 10, 9],
      ]) {
    const p = [
      [X(x), y],
      [X(x + 2), y + l * 0.45],
      [X(x + 0.5), y + l],
    ];
    v.net(
      p.map(([a, b]) => [a + 1, b]),
      VIEN,
    );
    v.net(p, R[3]);
    v.px(X(x + 2), y + l * 0.45, R[4]);
  }
  chanCo(v, [X(16)], 31);
  bong(v, X(8), 30.4, 8, 1.4);
  return v;
}
/** Linh mộc chướng: thân xoắn, tán là những bọng khí tròn chồng nhau, mỗi bọng có lõi sáng. */
function linhMoc(m, d) {
  const v = new Tranh(32, 48);
  const R =
    m === 0
      ? [0x2e3c1c, 0x5a7038, 0x8aa056, 0xbccc86, 0xecf4c8]
      : [0x24404a, 0x44707a, 0x74a0a4, 0xaccecc, 0xe6f6ee];
  const g = d ? -1 : 1;
  const X = (x) => 15.5 + (x - 15.5) * g;
  ran(
    v,
    [
      [10, 46],
      [18, 41],
      [12, 35],
      [18, 29],
      [14, 22],
    ].map(([x, y]) => [X(x), y]),
    3,
    1.4,
    GO_DEN,
    { khoang: 6, khuc: 14, vien: VIEN },
  );
  for (const [x, y, r] of d
    ? [
        [25, 24, 4],
        [6, 21, 5],
        [22, 15, 6],
        [10, 11, 6.6],
        [20, 6, 4.4],
        [28, 8, 2],
      ]
    : [
        [5, 25, 4],
        [25, 22, 5.6],
        [8, 15, 6],
        [20, 12, 7],
        [11, 5, 4],
        [26, 3, 2],
      ])
    lop(
      v,
      (t) => {
        for (let b = Math.floor(y - r); b <= y + r; b++)
          for (let a = Math.floor(X(x) - r); a <= X(x) + r; a++) {
            const [p, q] = [(a + 0.5 - X(x)) / r, (b + 0.5 - y) / r];
            const k = p * p + q * q;
            if (k > 1) continue;
            const l = Math.hypot(p + 0.35, q + 0.4);
            t.px(
              a,
              b,
              l < 0.2
                ? R[4]
                : k + (bam(a >> 1, b >> 1, 97) - 0.5) * 0.5 > 0.6 === (a + b) % 2 > 0
                  ? R[p + q > 0.1 ? 1 : 3]
                  : R[q > 0.4 ? 1 : l < 0.6 ? 3 : 2],
            );
          }
      },
      { vien: R[0] },
    );
  noc(
    v,
    m === 0
      ? [
          [X(6), 30, 2],
          [X(25), 29, 3],
        ]
      : [],
  );
  for (const [x, y] of [
    [3, 9],
    [29, 32],
    [2, 34],
    [23, 38],
  ])
    if (!v.dac(X(x), y)) v.px(X(x), y, R[3]);
  chanCo(v, [X(24)], 47);
  bong(v, 15, 46.4, 10, 1.6);
  return v;
}

// ------------------------------------------------------------------ THẢM (16 x 16)
const o16 = () => new Tranh(16, 16);
/** Cỏ khô: ngọn cong rũ xuống, bông hạt nặng ở đầu. */
function co(m, d) {
  const v = o16();
  const D = [
    [
      [7, 15, 2, 6, -1.6, 2],
      [7, 15, 11, 3, 1.6, 1],
      [8, 15, 15, 9, 1.6, 2],
      [6, 15, 1, 11, -1, 3],
      [8, 15, 7, 5, 0, 3],
    ],
    [
      [9, 15, 5, 2, -1.4, 1],
      [9, 15, 14, 5, 1.6, 2],
      [8, 15, 1, 8, -1.6, 2],
      [10, 15, 14, 11, 1, 3],
    ],
    [
      [4, 14, 1, 6, -0.8, 2],
      [5, 14, 9, 4, 1.4, 1],
      [11, 15, 14, 6, 1.2, 2],
      [11, 15, 8, 9, -0.8, 3],
      [12, 15, 15, 11, 0.6, 3],
    ],
  ][d];
  kho(v, D, CO[m]);
  for (const [, , x, y] of D.slice(0, 3)) {
    const h = x > 7 ? 1 : -1;
    for (let k = 0; k < 3; k++) v.px(x + (k > 1 ? h : 0), y + k, CO[m][k ? 3 : 4]);
  }
  return v;
}
/** Hoa ô đầu: chuỗi mũ trùm tím leo dọc cuống, họng nhỏ nọc. */
function hoaTim(m, d) {
  const v = o16();
  const H = m === 0 ? TIM : TIM_NHAT;
  for (const [x, y0, y1, h] of [
    [
      [5, 15, 2, 1],
      [11, 15, 6, -1],
    ],
    [
      [10, 15, 2, -1],
      [4, 15, 7, 1],
    ],
    [
      [4, 15, 5, 1],
      [9, 15, 2, 1],
      [13, 15, 8, -1],
    ],
  ][d]) {
    for (let y = y1; y <= y0; y++) v.px(x, y, LA_THAM[y > 11 ? 3 : 4]);
    v.px(x - 1, 13, LA_THAM[3]);
    v.px(x - 2, 12, LA_THAM[4]);
    v.px(x + 1, 14, LA_THAM[2]);
    v.px(x + 2, 13, LA_THAM[3]);
    for (let k = 0; y1 + k * 3 < 11; k++) {
      const [a, b, s] = [x + (k % 2 ? -h : h) * (k ? 1 : 0), y1 + k * 3, k % 2 ? -h : h];
      v.px(a, b, H[3]);
      v.px(a + s, b, H[4]);
      v.px(a - s, b + 1, H[1]);
      v.px(a, b + 1, H[2]);
      v.px(a + s, b + 1, H[3]);
      v.px(a + s * 2, b + 1, k ? NOC[3] : H[2]);
      v.px(a, b + 2, H[1]);
    }
  }
  return v;
}
/** Nấm: mũ chuông cao, viền rỏ nọc. */
function nam(m, d) {
  const v = o16();
  const M = m === 0 ? NOC : [LA_THAM[0], 0x3c5a20, 0x5e8030, 0x88a848, 0xc0d480];
  for (const [cx, y0, r, h] of d
    ? [
        [5, 2, 3.6, 7],
        [11.6, 6, 3, 5],
        [8, 11, 1.8, 3],
      ]
    : [
        [10, 1, 3.8, 8],
        [4, 6, 3, 5],
        [13.6, 10, 1.8, 3],
      ]) {
    for (let y = y0 + h - 1; y < 15; y++)
      for (let q = -1; q < 1; q++) v.px(cx + q, y, VO_BAC[q ? 3 : 1]);
    for (let y = 0; y < h; y++) {
      const w = r * Math.sqrt((y + 0.8) / h) * (y === h - 1 ? 1.12 : 1);
      for (let x = Math.ceil(cx - w - 0.5); x < cx + w; x++)
        v.px(x, y0 + y, M[y === h - 1 ? 1 : x < cx - w * 0.3 ? 4 : x < cx + w * 0.4 ? 3 : 2]);
    }
    v.px(cx, y0 + (h >> 1), M[0]);
    v.px(cx - r * 0.5, y0 + h - 2, M[0]);
  }
  v.vien(VIEN, { sang: 0.7, khuat: 0.85 });
  noc(
    v,
    d
      ? [
          [2, 9, 2],
          [14, 11, 1],
        ]
      : [
          [7, 9, 2],
          [13, 9, 1],
        ],
  );
  return v;
}
/** Bụi gai: vòng dây gai cuộn rối vào nhau. */
function bui(m, d) {
  const v = o16();
  const R = m === 0 ? LA_THAM : [0x1e200e, 0x34381a, 0x505628, 0x747a3c, 0xa0a45a];
  [
    [
      [5, 9, 4.4, 4.6],
      [11, 10, 4, 4.2],
      [8, 6.6, 4.6, 3.6],
    ],
    [
      [8, 10, 6.6, 4.4],
      [6, 7, 3.6, 3.6],
      [11, 8, 3, 3],
    ],
    [
      [4.6, 11, 3.8, 3.4],
      [10.6, 8, 4.6, 5.4],
      [7, 9, 3, 3.6],
    ],
  ][d].forEach(([cx, cy, a, b], i) =>
    lop(
      v,
      (t) => {
        for (let k = 0; k < 40; k++) {
          const g = (k / 40) * Math.PI * 2;
          const [x, y] = [cx + Math.cos(g) * a, cy + Math.sin(g) * b];
          t.px(x, y, R[y < cy ? 3 : 2]);
          if (k % 7 === i) t.px(x + Math.cos(g) * 1.4, y + Math.sin(g) * 1.4, R[4]);
        }
      },
      { vien: R[0] },
    ),
  );
  for (let x = 3; x < 13; x += 2) v.px(x, 15, R[1]);
  if (m === 1) v.px([8, 5, 11][d], [4, 5, 4][d], TIM[3]);
  return v;
}
/** Lau: cờ lau dài uốn một phía như đuôi cáo. */
function lau(m, d) {
  const v = o16();
  const R = m === 0 ? [0x544834, 0x847458, 0xb8a684] : [0x80806c, 0xb4b49c, 0xe8e6d0];
  const D = d
    ? [
        [7, 15, 3, 5, -1, 1],
        [8, 15, 9, 3, 0.4, 2],
        [10, 15, 14, 7, 1, 1],
        [6, 15, 1, 11, -1, 3],
        [11, 15, 15, 13, 0.5, 3],
      ]
    : [
        [5, 15, 4, 3, 0, 1],
        [7, 15, 10, 5, 0.8, 2],
        [9, 15, 14, 8, 1, 1],
        [5, 15, 0, 10, -1, 3],
        [8, 15, 13, 13, 1, 3],
      ];
  kho(v, D, CO[2]);
  for (const [, , x, y] of D.slice(0, 3))
    for (let k = 0; k < 6; k++) {
      const a = x + (d ? -1 : 1) * Math.round(k * k * 0.1);
      v.px(a, y - 2 + k, R[2]);
      v.px(a + (d ? 1 : -1), y - 1 + k, R[k < 3 ? 1 : 0]);
    }
  return v;
}
/** Rêu vàng: mảng tròn chồng như vảy cá. */
function reu(m, d) {
  const v = o16();
  const R =
    m === 0 ? [0x4a5a20, 0x6a7c2c, 0x909e40, 0xbcc468] : [0x7a661e, 0xa28a2c, 0xc8b048, 0xead880];
  const O = d
    ? [
        [4, 5, 3.4],
        [9, 4, 2.6],
        [12, 8, 3.2],
        [7, 10, 3.6],
        [12, 13, 2.2],
      ]
    : [
        [11, 4, 3],
        [5, 6, 3.8],
        [10, 9, 3.4],
        [4, 12, 2.6],
        [13, 13, 2],
      ];
  for (const [cx, cy, r] of O)
    for (let y = 0; y < 16; y++)
      for (let x = 0; x < 16; x++) {
        const [a, b] = [(x + 0.5 - cx) / r, (y + 0.5 - cy) / (r * 0.74)];
        const q = a * a + b * b;
        if (q < 1) v.px(x, y, R[q > 0.62 && b > 0 ? 0 : q < 0.2 ? 3 : (x + y) % 2 ? 1 : 2]);
      }
  return v;
}
/** Dương xỉ: ba bốn tàu lá xoè quạt, lá chét so le. */
function xi(m, d) {
  const v = o16();
  const R =
    m === 0
      ? [0x1c4430, 0x2e6a48, 0x4c9464, 0x84c08c]
      : [LA_XAM[1], LA_XAM[2], LA_XAM[3], LA_XAM[4]];
  for (const [x1, y1] of d
    ? [
        [0, 9],
        [4, 2],
        [11, 2],
        [15, 8],
      ]
    : [
        [1, 5],
        [8, 1],
        [15, 6],
        [14, 12],
      ]) {
    const D = cong_([
      [7.5, 15],
      [(7.5 + x1) / 2, Math.min(y1, 9) + 1],
      [x1, y1],
    ]);
    D.forEach(([x, y], i) => {
      v.px(x, y, R[2]);
      if (i % 3 || i < 3) return;
      const l = Math.max(1, 3 - (i / D.length) * 3);
      for (let k = 1; k <= l; k++) {
        v.px(x - k * 0.7, y - k * 0.7, R[3]);
        v.px(x + k * 0.7, y + k * 0.7, R[1]);
      }
    });
  }
  v.px(7, 15, R[0]);
  v.px(8, 15, R[0]);
  return v;
}
/** Thảo sương: hoa thị lá mỏng, mỗi đầu lá đọng một giọt sáng. */
function thao(m, d) {
  const v = o16();
  const R = m === 0 ? NOC : LAM;
  lop(
    v,
    (t) => {
      for (let i = 0; i < (d ? 5 : 7); i++) {
        const a = Math.PI * (d ? 0.1 + i * 0.2 : 0.04 + i * 0.153);
        for (let k = 0; k < 7; k += 0.5) {
          const [x, y] = [7.5 - Math.cos(a) * k, 13 - Math.sin(a) * k * 1.3 + k * k * 0.05];
          t.px(x, y, R[k > 4 ? 3 : 2]);
          if (k < 4) t.px(x, y + 1, R[1]);
        }
      }
    },
    { vien: R[0] },
  );
  for (let i = 0; i < (d ? 5 : 7); i++) {
    const a = Math.PI * (d ? 0.1 + i * 0.2 : 0.04 + i * 0.153);
    v.px(7.5 - Math.cos(a) * 7, 13 - Math.sin(a) * 9 + 2, R[4]);
  }
  return v;
}
/** Bèo: lá tròn khuyết từng đám nổi sát nhau. */
function beo(m, d) {
  const v = o16();
  const R =
    m === 0 ? [0x5a6a1c, 0x8c9c2c, 0xbccc4c, 0xe4ee90] : [0x3e4424, 0x626a38, 0x8c9454, 0xbcc282];
  for (const [cx, cy, r] of d
    ? [
        [4, 5, 2.6],
        [9, 3, 1.8],
        [12, 7, 2.8],
        [6, 11, 3],
        [12, 13, 1.8],
      ]
    : [
        [8, 4, 3],
        [3, 8, 2],
        [13, 9, 2.4],
        [8, 12, 2.8],
        [3, 13, 1.4],
      ])
    for (let y = Math.floor(cy - r); y <= cy + r; y++)
      for (let x = Math.floor(cx - r); x <= cx + r; x++) {
        const [a, b] = [(x + 0.5 - cx) / r, (y + 0.5 - cy) / (r * 0.74)];
        if (a * a + b * b > 1 || (a > 0.1 && Math.abs(b) < 0.24)) continue;
        v.px(x, y, R[b > 0.5 ? 0 : a < -0.2 && b < 0 ? 3 : a < 0.4 ? 2 : 1]);
      }
  if (m === 0) v.px(d ? 5 : 9, d ? 10 : 3, TIM[4]);
  return v;
}
/** Nấm mục: tai nấm mọc bậc thang trên mẩu gốc mục. */
function namMuc(m, d) {
  const v = o16();
  const M =
    m === 0 ? [0x24381c, 0x3e5a28, 0x64863c, 0x9cb864] : [0x3a3418, 0x5e5a28, 0x88863e, 0xb8b468];
  lop(v, (t) => {
    if (d) {
      for (let y = 8; y < 14; y++)
        for (let x = 1; x < 15; x++)
          if (!(x > 12 && y < 9))
            t.px(x, y, tong(GO, 0.8 - (y - 8) * 0.12 + (x % 4 === 0 ? -0.16 : 0)));
      for (let y = 8; y < 14; y++)
        for (let x = 1; x < 4; x++) t.px(x, y, (x - 2) ** 2 + (y - 10.5) ** 2 < 2 ? GO[1] : GO[4]);
    } else
      for (let y = 4; y < 15; y++)
        for (let x = 4; x < 12; x++)
          if (y > 4 + bam(x, 1, 61) * 3)
            t.px(x, y, tong(GO, 0.8 - (x - 4) * 0.08 + (x % 3 === 0 ? -0.16 : 0)));
  });
  for (const [x, y, r] of d
    ? [
        [6, 8, 2.8],
        [11, 9, 2.4],
        [8, 12, 2],
      ]
    : [
        [4, 7, 3],
        [11, 9, 3],
        [6, 12, 2.6],
      ])
    lop(
      v,
      (t) => {
        for (let k = -r; k <= r; k++) {
          t.px(x + k, y - 1, M[3]);
          t.px(x + k, y, M[k < 0 ? 2 : 1]);
        }
        for (let k = -r + 1; k <= r - 1; k++) t.px(x + k, y - 2, M[2]);
      },
      { vien: M[0] },
    );
  return v;
}
/** Sáu khóm cỏ cao (ô có luật chơi riêng): cỏ vàng kín ô, ngọn trĩu hạt. */
function coCao(d) {
  const v = o16();
  const R = CO[d % 2];
  for (let i = 0; i < 16; i++) {
    const x = 1.4 + ((i * 7) % 16) * 0.82;
    const lech = (x - 7.5) / 7.5;
    const h = (7 + bam(i, d, 131) * 7) * (1 - lech * lech * 0.55);
    const g = 15 - lech * lech * 2.2;
    const x1 = Math.max(0, Math.min(15, x + lech * 2 + (bam(i, d, 133) - 0.5) * 3.6));
    kho(v, [[x, g, x1, g - h, x1 > x ? 1 : -1, 1 + (i % 3)]], R);
    if (i % 4 === 0) {
      v.px(x1, g - h, R[4]);
      v.px(x1, g - h + 1, R[3]);
    }
    if (d > 3 && i === 6) v.px(x1, g - h, TIM[3]);
  }
  return v;
}

// Bãi cỏ trống: bốn loài dùng chung ở `bai-hoa.mjs`, gộp thành hai loại (trần 28 loại ở bậc Vừa), màu của vùng.
const LA_BAI = [LA_THAM[2], LA_THAM[3], LA_THAM[4]];
const BAI_CUC = [
  [0xb0a880, 0xece6c4, 0xffffff, BUI[1]],
  [0x9c6c14, 0xd8a028, 0xfcdc6c, DO_NAU[2]],
];
const BAI_CHUONG = [
  [TIM[1], TIM[2], TIM[3], TIM[4]],
  [NOC[0], NOC[1], NOC[3], NOC[4]],
];
const BAI_LI_TI = [
  [0xf0ecd0, 0xffffff],
  [TIM[2], TIM[4]],
];

// ------------------------------------------------------------------ ĐÁ + CẢNH
/** Tảng đá: viền riêng nên hai tảng chồng nhau vẫn còn khe. `coVay` thì khắc vảy lên mặt sáng. */
function da(v, cx, cy, rx, ry, hat, { coVay = false, ...them } = {}) {
  lop(
    v,
    (t) => {
      khoiDa(t, { cx, cy, rx, ry, hat, R: DA, RR: CO[0], ...them });
      if (!coVay) return;
      const R = them.R ?? DA;
      for (let y = Math.floor(cy - ry); y < cy + ry * 0.5; y++)
        for (let x = Math.floor(cx - rx * 0.8); x < cx + rx * 0.8; x++) {
          const i = t.dac(x, y) ? R.indexOf(t.mau(x, y)) : -1;
          const k = vay(x, y);
          if (i > 0 && k) t.px(x, y, R[Math.max(1, Math.min(5, i + (k > 0 ? 1 : -1)))]);
        }
    },
    { sang: 0.72, khuat: 0.88 },
  );
}
function daVang(_m, d) {
  const v = o16();
  if (d === 0) da(v, 8, 8.4, 7.4, 6, 3, { n: 8, coVay: true });
  else if (d === 1) {
    da(v, 5.4, 6.6, 5, 5, 5, { n: 7, coVay: true });
    da(v, 11.6, 10.6, 4, 3.8, 7, { n: 8 });
  } else if (d === 2) {
    da(v, 8, 5, 5.6, 4.2, 9, { n: 7, coVay: true });
    da(v, 7.4, 10.8, 7, 3.8, 11, { n: 9 });
  } else {
    da(v, 11, 6.4, 4.6, 5.4, 13, { n: 7, coVay: true });
    da(v, 4.4, 10.4, 4, 4, 15, { n: 8 });
  }
  chanCo(v, [[2], [1], [12], [11]][d], 15);
  return v;
}
/** Đá phủ bụi: khối sẫm bẹt, bụi vàng dày trên đỉnh chảy thành vệt. */
function daBui(_m, d) {
  const v = o16();
  const [cx, cy, rx, ry, n] = [
    [8, 8.6, 7.2, 5.6, 6],
    [8, 7.6, 5.6, 6.8, 7],
    [7.6, 9.4, 7.4, 4.8, 9],
    [8.4, 8, 6.6, 6.4, 5],
  ][d];
  da(v, cx, cy, rx, ry, 21 + d * 2, { n, R: DA_SAM });
  for (let x = 1; x < 15; x++) {
    const l = 2 + Math.round(bam(x >> 1, d, 63) * 4);
    let y = 0;
    while (y < 13 && !v.dac(x, y)) y++;
    for (let k = 1; k < l; k++)
      if (v.dac(x, y + k)) v.px(x, y + k, BUI[k === 1 ? 3 : k < 3 ? 2 : 1]);
  }
  chanCo(v, [[1], [11], [12], [2]][d], 15);
  return v;
}
function daSoi(_m, d) {
  const v = o16();
  [
    [
      [4.6, 5, 3.8, 3],
      [11.4, 5.4, 3.6, 3.2],
      [7.6, 10.8, 4.4, 3.4],
      [13, 11.8, 2.2, 2.2],
    ],
    [
      [8, 4.6, 4.4, 3.2],
      [3.6, 9.6, 3, 3],
      [11.4, 10.4, 4, 3.6],
    ],
    [
      [12, 5.6, 3.4, 3.4],
      [5, 6, 4.2, 3.4],
      [9.4, 11.4, 4.6, 3.2],
    ],
    [
      [4.4, 11.6, 3.8, 2.8],
      [11.6, 11.4, 3.8, 3],
      [8, 5.6, 4, 3.4],
    ],
  ][d].forEach(([x, y, a, b], i) =>
    da(v, x, y, a, b, 41 + d * 7 + i, { n: 11, vat: 0.2, R: (i + d) % 3 === 1 ? DA_SAM : DA }),
  );
  // ổ trứng rắn nép bên cuội
  if (d === 3)
    for (const [x, y] of [
      [6, 11],
      [9, 12],
      [7, 13],
    ]) {
      for (const [a, b, c] of [
        [0, 0, 2],
        [1, 0, 2],
        [0, 1, 1],
        [1, 1, 0],
      ])
        v.px(x + a, y + b, LOT[c]);
    }
  chanCo(v, [[1], [5], [2], [13]][d], 15);
  return v;
}
/** Đá tảng: hai khối chồng, mặt khối lớn nổi hình rắn cuộn hóa thạch. */
function daTang(_m, d) {
  const v = new Tranh(32, 32);
  const K = [
    [
      [21, 9, 9.6, 8, 51, DA_SAM],
      [12, 19, 11.6, 10.4, 53, DA],
      [26, 25, 5.4, 5, 55, DA],
    ],
    [
      [11, 9, 10, 8, 57, DA_SAM],
      [20, 19, 11.4, 10.6, 59, DA],
      [5, 25, 4.6, 4.6, 61, DA],
    ],
    [
      [16, 8, 9, 7.4, 63, DA],
      [7, 21, 6.8, 8, 65, DA_SAM],
      [21, 20, 10.4, 9.6, 67, DA],
    ],
  ][d];
  for (const [x, y, a, b, hat, R] of K)
    da(v, x, y, a, b, hat, { n: 9, R, coVay: d !== 1 && a > 9 });
  // chỉ một dáng có hóa thạch, để bãi đá không lặp một hình
  const [ox, oy] = [
    [11, 17],
    [19, 17],
    [20, 19],
  ][d];
  for (let k = 0; d === 1 && k < 74; k++) {
    const a = k * 0.21;
    const r = 0.6 + k * 0.082;
    const [x, y] = [ox + Math.cos(a) * r, oy + Math.sin(a) * r * 0.86];
    if (!v.dac(Math.floor(x), Math.floor(y + 1))) continue;
    v.px(x, y + 1, DA[1]);
    v.px(x, y, k % 5 === 0 ? DA[2] : DA[5]);
  }
  phuBui(v, 0.5, 71 + d, 0, 12);
  noc(v, [[[25, 14, 2]], [[7, 14, 2]], [[8, 23, 2]]][d]);
  chanCo(v, [[1, 20], [12, 28], [14]][d], 31);
  return v;
}
/** Đá dài: gờ đá như sống lưng rắn trồi lên, hàng gai dẹt trên đỉnh. */
function daDai(_m, d) {
  const v = new Tranh(32, 16);
  const doan = [
    [[2, 30, 8]],
    [
      [1, 15, 6],
      [18, 31, 7],
    ],
    [
      [0, 22, 7],
      [24, 32, 4],
    ],
  ][d];
  for (const [x0, x1, h] of doan)
    lop(
      v,
      (t) => {
        for (let x = x0; x < x1; x++) {
          const q = (x - x0 + 0.5) / (x1 - x0);
          const c = h * Math.sin(q * Math.PI) ** 0.45;
          const gai = c > 3 && (x - x0) % 5 < 3 ? 2 - Math.abs(((x - x0) % 5) - 1) : 0;
          for (let y = Math.round(13 - c - gai); y < 14; y++) {
            const k = (13 - y) / Math.max(1, c);
            t.px(
              x,
              y,
              k > 1 ? DA[(x - x0) % 5 === 0 ? 5 : 3] : tong(DA, 0.26 + k * 0.46 + vay(x, y) * 0.8),
            );
          }
        }
      },
      { sang: 0.72, khuat: 0.88 },
    );
  chanCo(v, [[14], [15], [22]][d], 15);
  return v;
}
/** Đá dựng: răng nanh đá cong, mũi nhọn, rãnh nọc dọc thân. */
function daDung(_m, d) {
  const v = new Tranh(16, 32);
  for (const [cx, y0, y1, r, k] of d
    ? [
        [4.6, 11, 29, 3.4, 3],
        [10.6, 1, 30, 4.4, -5],
      ]
    : [
        [12, 15, 29, 3, -3],
        [6, 1, 30, 5, 6],
      ])
    lop(
      v,
      (t) => {
        for (let y = y0; y < y1; y++) {
          const q = (y - y0) / (y1 - y0);
          const w = r * q ** 0.62;
          const c = cx + k * (1 - q) ** 2;
          for (let x = Math.ceil(c - w - 0.5); x <= c + w; x++) {
            const a = (x - c) / Math.max(1, w);
            t.px(
              x,
              y,
              tong(
                DA,
                0.72 -
                  a * 0.34 +
                  (Math.abs(a - 0.2) < 0.16 && q > 0.3 ? -0.26 : 0) +
                  ((y + (x >> 2)) % 7 === 0 ? -0.14 : 0) +
                  (q < 0.2 ? 0.2 : 0),
              ),
            );
          }
        }
      },
      { sang: 0.72, khuat: 0.88 },
    );
  noc(v, d ? [[10, 18, 4]] : [[7, 16, 5]]);
  chanCo(v, [d ? 1 : 11], 31);
  return v;
}
/** Tượng Xà: người áo dài, rắn quấn từ chân lên vai rồi ngóc đầu cạnh mặt, đĩa hương dưới chân. */
const XA_NHO = [
  ".....555........",
  "....55554.......",
  "....54443.......",
  "....54443.......",
  ".....443........",
  "...5554433......",
  "..555544333.....",
  "..5.554433.3....",
  "..54.55433.33...",
  "...54.543.33....",
  "....5555333.....",
  "....554433......",
  "....554433......",
  "...5554433......",
  "...55444333.....",
  "...55444333.....",
  "...55444333.....",
  "..555444333.....",
  "..5554443333....",
];
function tuong() {
  const v = new Tranh(16, 32);
  lop(v, (t) => hop(t, 1, 26, 14, 30, DA, 73));
  lop(
    v,
    (t) =>
      XA_NHO.forEach((h, y) =>
        [...h].forEach((c, x) => c !== "." && t.px(x, y + 7, DA[Number(c)])),
      ),
    { sang: 0.65, khuat: 0.85 },
  );
  ran(
    v,
    [
      [3, 25],
      [11, 23],
      [10, 20],
      [3, 18],
    ],
    1.4,
    1.3,
    LA_THAM.slice(1),
    { khoang: 3, khuc: 90, vien: LA_THAM[0], mem: true },
  );
  ran(
    v,
    [
      [11, 16],
      [13, 12],
      [12, 7],
      [13, 4],
      [11, 3],
    ],
    1.3,
    1.5,
    LA_THAM.slice(1),
    { khoang: 3, khuc: 90, vien: LA_THAM[0], mem: true },
  );
  v.px(10, 2, NOC[4]);
  v.px(8, 4, DO_NAU[3]);
  v.px(9, 4, DO_NAU[3]);
  for (let x = 5; x < 10; x++) v.px(x, 27, BUI[x === 5 ? 3 : 1]);
  chanCo(v, [12], 31);
  bong(v, 8, 30.6, 8, 1.2);
  return v;
}
/** Miếu nhỏ: mái ngói cong hai tầng, hốc thờ sáng đèn dầu, ba nén hương. */
function mieu() {
  const v = new Tranh(16, 32);
  lop(v, (t) => hop(t, 1, 27, 15, 31, DA, 75));
  lop(v, (t) => {
    for (let y = 14; y < 27; y++)
      for (let x = 3; x < 13; x++) t.px(x, y, x === 3 || x === 12 ? GO[x === 3 ? 4 : 2] : GO[1]);
  });
  for (let y = 17; y < 26; y++)
    for (let x = 5; x < 11; x++)
      v.px(
        x,
        y,
        (x - 7.5) ** 2 + (y - 22) ** 2 < 5
          ? BUI[2]
          : (x - 7.5) ** 2 + (y - 22) ** 2 < 11
            ? 0x7a5420
            : 0x1e1408,
      );
  // tượng rắn nhỏ trong hốc
  for (const [x, y] of [
    [7, 24],
    [8, 24],
    [9, 23],
    [8, 22],
    [7, 21],
    [7, 20],
    [8, 19],
  ])
    v.px(x, y, LA_THAM[1]);
  const mai = (y0, w, cao) =>
    lop(v, (t) => {
      for (let y = 0; y < cao; y++) {
        const r = w - (cao - 1 - y) * 1.3;
        for (let x = Math.ceil(7.5 - r); x <= 7.5 + r; x++) {
          const lech = Math.abs(x - 7.5) > w - 2 ? -1 : 0;
          t.px(x, y0 + y + lech, y === cao - 1 ? DA_SAM[1] : DA_SAM[x % 2 ? 4 : 2]);
        }
      }
    });
  mai(9, 8, 5);
  mai(4, 5, 4);
  v.px(7, 2, DO_NAU[3]);
  v.px(8, 2, DO_NAU[2]);
  v.px(7, 3, DO_NAU[2]);
  v.px(8, 3, DO_NAU[1]);
  for (const x of [6, 8, 10]) {
    v.px(x, 28, DO_NAU[2]);
    v.px(x, 27, DO_NAU[4]);
  }
  chanCo(v, [0], 31);
  return v;
}
/** Đèn đá: trụ có rắn đá bò lên, đầu đèn vuông ánh vàng lạt. */
function den() {
  const v = new Tranh(16, 32);
  lop(v, (t) => hop(t, 3, 27, 12, 31, DA, 77));
  lop(v, (t) => hop(t, 6, 15, 9, 27, DA, 79));
  ran(
    v,
    [
      [5, 26],
      [10, 23],
      [6, 20],
      [10, 16],
    ],
    1.2,
    0.9,
    DA_SAM.slice(1),
    { khoang: 0, khuc: 12, vien: VIEN, mem: true },
  );
  lop(v, (t) => {
    hop(t, 4, 8, 11, 14, DA);
    for (let y = 9; y < 14; y++)
      for (let x = 5; x < 11; x++) t.px(x, y, x === 7 ? GO[2] : BUI[y > 10 ? 3 : 2]);
    for (let y = 4; y < 8; y++)
      for (let x = 7 - (y - 3) * 1.4; x < 8.6 + (y - 3) * 1.4; x++)
        t.px(x, y, DA[y === 7 ? 2 : x < 7 ? 5 : 4]);
  });
  v.px(7, 3, DA[5]);
  v.px(8, 3, DA[3]);
  phuBui(v, 0.4, 81, 0, 9);
  chanCo(v, [11], 31);
  bong(v, 8, 30.6, 7, 1.2);
  return v;
}
/** Bia không chữ: mặt trơn, trán bia hai đầu rắn chầu, đế rắn cuộn. */
function bia() {
  const v = new Tranh(16, 32);
  lop(v, (t) => {
    for (let y = 3; y < 27; y++)
      for (let x = 3; x < 13; x++)
        if (!(y === 3 && (x < 5 || x > 10)))
          t.px(
            x,
            y,
            x === 3
              ? DA[5]
              : x === 12
                ? DA[2]
                : y > 8 && x > 4 && x < 11
                  ? tong(DA, 0.74 - (y - 8) * 0.008 + (bam(x, y >> 2, 83) - 0.5) * 0.06)
                  : DA[3],
          );
  });
  for (const [x, y] of [
    [5, 6],
    [6, 5],
    [7, 6],
    [8, 6],
    [9, 5],
    [10, 6],
  ]) {
    v.px(x, y, DA[1]);
    v.px(x, y - 1, DA[5]);
  }
  v.px(7, 4, NOC[3]);
  v.px(8, 4, NOC[2]);
  v.net(
    [
      [11, 10],
      [9, 14],
      [10, 18],
    ],
    DA[1],
  );
  ran(
    v,
    [
      [2, 29],
      [13, 29],
      [12, 26],
      [4, 26],
      [2, 23],
    ],
    1.7,
    1,
    LA_XAM.slice(1),
    { khoang: 4, khuc: 16, vien: LA_XAM[0], mem: true },
  );
  phuBui(v, 0.5, 85, 0, 8);
  chanCo(v, [11], 31);
  bong(v, 8, 30.6, 8, 1.2);
  return v;
}
/** Cổng hoang: hai trụ đá thô mỗi trụ một con rắn quấn, đầu ngóc chầu vào thanh ngang. */
function cong() {
  const v = new Tranh(32, 32);
  for (const [x0, s] of [
    [3, 87],
    [22, 89],
  ])
    lop(v, (t) => hop(t, x0, 7, x0 + 6, 31, DA, s));
  lop(v, (t) => {
    for (let x = 0; x < 32; x++)
      for (let y = 4; y < 8; y++)
        if ((x > 0 || y > 4) && (x < 31 || y > 4))
          t.px(x, y, tong(DA, 0.9 - (y - 4) * 0.16 + (bam(x >> 1, y, 91) - 0.5) * 0.16));
  });
  lop(v, (t) => hop(t, 13, 2, 18, 9, DA_SAM));
  // mắt đá lục giữa xà
  for (const [x, y, c] of [
    [15, 4, 3],
    [16, 4, 4],
    [14, 5, 1],
    [15, 5, 0],
    [16, 5, 0],
    [17, 5, 2],
    [15, 6, 2],
    [16, 6, 1],
  ])
    v.px(x, y, NOC[c]);
  for (const g of [1, -1]) {
    const X = (x) => 15.5 + (x - 15.5) * g;
    ran(
      v,
      [
        [2, 29],
        [10, 26],
        [3, 21],
        [10, 17],
        [4, 13],
        [10, 11],
        [12, 13],
      ].map(([x, y]) => [X(x), y]),
      1.5,
      1.3,
      g > 0 ? LA_THAM.slice(1) : LA_NAU.slice(1),
      { khoang: 4, khuc: 13, vien: VIEN, mem: true },
    );
    v.px(X(12), 12, NOC[4]);
    v.px(X(14), 14, DO_NAU[3]);
  }
  phuBui(v, 0.5, 93, 0, 8);
  chanCo(v, [0, 21, 28], 31);
  return v;
}
/** Tàn tích: cột gãy lưng chừng, xác rắn lột vắt trên đỉnh, đá vụn dưới chân. */
function tanTich() {
  const v = new Tranh(16, 32);
  lop(v, (t) => {
    for (let y = 4; y < 29; y++)
      for (let x = 4; x < 12; x++) {
        if (y < 4 + (x - 4) * 0.7 + bam(x, 1, 95) * 2) continue;
        t.px(
          x,
          y,
          tong(DA, 0.86 - (x - 4) * 0.09 + ((x - 4) % 3 === 2 ? -0.18 : 0) + (y === 20 ? -0.3 : 0)),
        );
      }
    for (let y = 27; y < 30; y++) for (let x = 2; x < 14; x++) t.px(x, y, DA[y === 27 ? 5 : 3]);
  });
  ran(
    v,
    [
      [2, 17],
      [5, 12],
      [8, 7],
      [12, 11],
      [13, 17],
      [11, 23],
    ],
    1.5,
    0.7,
    [0x5a5030, ...LOT],
    { khoang: 3, khuc: 90, mem: true },
  );
  da(v, 12.4, 28, 3, 2.6, 97, { n: 7, R: DA_SAM });
  chanCo(v, [1], 31);
  bong(v, 8, 30.4, 8, 1.4);
  return v;
}

/** slug -> { dang, ve(màu, dáng) }. */
export const HINH = {
  tram_dam_doc: { dang: 3, ve: tram },
  go_xoan_kho_doc: { dang: 4, ve: goXoan },
  lat_hoa_cao: { dang: 2, ve: latHoa },
  vong_dong_doc: { dang: 2, ve: vong },
  truc_doc_ven_dam: { dang: 2, ve: truc },
  mua_rung_doc: { dang: 3, ve: mua },
  cay_mam_doc: { dang: 3, ve: mam },
  cay_kho_khom: { dang: 2, ve: khom },
  linh_moc_chuong: { dang: 2, ve: linhMoc },
  co_kho_vang_xin: { dang: 3, ve: co },
  hoa_tim_doc_dai: { dang: 3, ve: hoaTim },
  nam_luc_doc: { dang: 2, ve: nam },
  bui_gai_ua: { dang: 3, ve: bui },
  lau_so_ven_dam: { dang: 2, ve: lau },
  reu_vang_da: { dang: 2, ve: reu },
  duong_xi_ua: { dang: 2, ve: xi },
  thao_suong_doc: { dang: 2, ve: thao },
  beo_vang_bo_nuoc: { dang: 2, ve: beo },
  nam_muc_goc: { dang: 2, ve: namMuc },
  cuc_chuong_hoang: {
    dang: 3,
    ve: (m, d) => (m < 2 ? cucDai(BAI_CUC[m], d, LA_BAI) : hoaChuong(BAI_CHUONG[m - 2], d, LA_BAI)),
  },
  co_bong_hoang: {
    dang: 3,
    ve: (m, d) =>
      m === 0 ? coBong(CO[0], [0xf0ecd0, 0xffffff], d) : hoaLiTi(BAI_LI_TI[m - 1], d, LA_BAI),
  },
  da_xam_vang: { dang: 4, ve: daVang },
  da_phu_bui: { dang: 4, ve: daBui },
  da_soi_kho: { dang: 4, ve: daSoi },
  da_tang_lon_kho: { dang: 3, ve: daTang },
  da_dai_song_ran: { dang: 3, ve: daDai },
  da_dung_rang_nanh: { dang: 2, ve: daDung },
  tuong_xa_nho: { dang: 1, ve: tuong },
  mieu_huong_hoa: { dang: 1, ve: mieu },
  den_da_hoang: { dang: 1, ve: den },
  bia_khong_chu: { dang: 1, ve: bia },
  cong_da_hoang: { dang: 1, ve: cong },
  tan_tich_miieu: { dang: 1, ve: tanTich },
};
export const CO_CAO = { so: 6, ve: coCao };
