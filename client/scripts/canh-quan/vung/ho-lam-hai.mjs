// Cảnh quan Hồ Lâm Hải vẽ RIÊNG từng loài (QUYET_DINH_M3 mục 96 điểm 5): mỗi màu của danh mục có nhiều DÁNG khác hẳn nhau (không đổi màu một khuôn).
// `HINH[slug] = { dang: số dáng, ve(màu, dáng) -> Tranh }`; `màu` là thứ tự ở cột `Biến thể` của docs/canh-quan/ho_lam_hai.md. Mọi điểm ảnh đặc hẳn (tờ không nhận bán trong suốt).
import { coBong, cucDai, hoaChuong, hoaLiTi } from "../bai-hoa.mjs";
import { bam, tong, Tranh, tron } from "../net.mjs";

const GO = [0x24161a, 0x40282a, 0x64423a, 0x8a6048, 0xb48a62];
const GO_XAM = [0x26222a, 0x443c40, 0x6a5e58, 0x948674, 0xc0b296];
const REU = [0x18261e, 0x26402a, 0x3c5e34, 0x5c8240, 0x86a850, 0xb4cc6c];
const DA = [0x2a2a32, 0x45464a, 0x66665e, 0x8c8a78, 0xb2ae96, 0xd4d0b4];
const DA_NAU = [0x2c2426, 0x4c3e3a, 0x74604e, 0x9c8464, 0xc4aa80, 0xe4cea0];
const DA_VACH = [0x241e22, 0x3e3432, 0x5c4c42, 0x7a6652, 0x988266, 0xb8a280];
const HO_PHACH = [0x8a3c14, 0xd8701c, 0xffa834, 0xffe08a];
const NEN_TOI = 0x3c5c34; // bóng tiếp đất: đốm rêu tối, đặc
const VIEN = 0x141216;

/** Bóng tiếp đất bằng đốm ĐẶC so le (tờ không nhận bán trong suốt), chỉ vào chỗ trống. */
function bong(v, cx, cy, rx, ry) {
  for (let y = Math.floor(cy - ry); y <= cy + ry; y++)
    for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
      const d = ((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2;
      if (d >= 1 || !v.s.inside(x, y) || v.s.alpha(x, y)) continue;
      if (d < 0.55 || (x + y) % 2 === 0) v.px(x, y, NEN_TOI);
    }
}
const vo =
  (R, hat, reu = 0) =>
  (x, y, s) => {
    const n = (bam(x, y >> 2, hat) - 0.5) * 0.22;
    if (
      reu &&
      s > 0.45 &&
      Math.sin(x * 0.8 + y * 0.4 + hat) + Math.sin(x * 0.3 - y * 0.55) > 1.5 - reu
    )
      return tong(REU, s * 0.85 + n);
    return tong(R, s * 0.92 + n);
  };
const la = (v, ds, R, a = 3) => {
  for (const [x, y] of ds) {
    if (!v.s.inside(x, y) || v.dac(x, y)) continue;
    v.px(x, y, R[a]);
    v.px(x + 1, y, R[Math.min(R.length - 1, a + 1)]);
  }
};
const LA_PHONG = [
  [
    [0, 0],
    [1, 0],
    [2, -1],
    [1, 1, 1],
  ],
  [
    [0, 0],
    [1, -1],
    [0, 1, 1],
  ],
  [
    [0, 0],
    [1, 0],
    [-1, 1, 1],
  ],
];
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

// ------------------------------------------------------------------ CÂY
const PHONG = [
  [0x3e1020, 0x7a1c20, 0xb23422, 0xdc5a26, 0xf4893a, 0xffc478, 0xfff0d0],
  [0x4a2414, 0x86481a, 0xbc7620, 0xe0a030, 0xf4c852, 0xffec9c, 0xfffbe0],
  [0x2a0c1c, 0x521224, 0x801a2a, 0xaa2c32, 0xd04e44, 0xf0866a, 0xffd0b0],
];
function phong(m, d) {
  const v = new Tranh(32, 48);
  const R = PHONG[m];
  const T = (cum, a, b, o) => v.tan(cum, R.slice(a, b), { dauLa: LA_PHONG, ...o });
  if (d === 0) {
    // tán thuôn như đuôi cáo dựng, chóp kem
    v.khoi(
      [
        [15.5, 46, 2.6, 16, 38, 1.8],
        [16, 38, 1.8, 14.5, 26, 1.3],
        [15.6, 34, 1.2, 21.5, 26, 0.8],
        [15, 32, 1, 9.5, 26, 0.7],
        [14, 46.4, 1.2, 10.5, 47, 0.6],
        [17, 46.4, 1.2, 21, 47, 0.6],
      ],
      vo(GO, 3),
      { dinh: 0.5, day: 2.4 },
    );
    T(
      [
        [22, 26, 7, 5],
        [8.5, 25, 6.5, 5],
      ],
      0,
      5,
      { hat: 11, sangThem: -0.1 },
    );
    T(
      [
        [15.5, 21, 10.5, 8],
        [11.5, 14.5, 7.5, 6.5],
        [20, 15, 7, 6.5],
      ],
      0,
      6,
      { hat: 5 },
    );
    T([[16, 9, 6, 5.5]], 1, 7, { hat: 8 });
    T([[18.8, 4.2, 2.6, 2.8]], 3, 7, { hat: 2, sangThem: 0.2 });
  } else if (d === 1) {
    // hai nhánh so le: tán thấp bên trái, tán cao bên phải, hở cành ở giữa
    v.khoi(
      [
        [17, 46.4, 2.8, 16, 36, 2],
        [16, 37, 1.7, 8, 27, 1],
        [16, 36, 1.8, 22, 20, 1.1],
        [18, 46.6, 1.3, 23, 47, 0.6],
        [15, 46.6, 1.2, 11, 47, 0.6],
      ],
      vo(GO, 5),
      { dinh: 0.5, day: 2.4 },
    );
    T(
      [
        [23, 21, 7, 5],
        [14, 18, 6, 4.5],
      ],
      0,
      4,
      { hat: 14, sangThem: -0.1 },
    );
    T(
      [
        [21, 13, 9, 7],
        [26, 17, 5, 4.5],
        [16, 9, 5.5, 4.5],
      ],
      0,
      6,
      { hat: 21 },
    );
    T([[22, 6, 5, 4.2]], 1, 7, { hat: 23 });
    T(
      [
        [8, 27, 7.5, 5.5],
        [6, 23, 4.5, 3.6],
      ],
      0,
      6,
      { hat: 25, sangThem: 0.04 },
    );
  } else if (d === 2) {
    // nghiêng theo gió: thân uốn, tán dạt sang phải thành từng lớp dẹt
    v.khoi(
      [
        [10, 46.4, 2.7, 11, 38, 1.9],
        [11, 38, 1.9, 17, 27, 1.4],
        [17, 27, 1.3, 20, 16, 0.9],
        [12, 36, 1, 7, 29, 0.6],
        [9, 46.6, 1.2, 5, 47, 0.6],
        [11.5, 46.6, 1.2, 16, 47, 0.6],
      ],
      vo(GO, 8),
      { dinh: 0.5, day: 2.4 },
    );
    T(
      [
        [23, 29, 7.5, 3.8],
        [7, 28, 5, 3.4],
      ],
      0,
      5,
      { hat: 31 },
    );
    T(
      [
        [13, 22, 8, 4.4],
        [24, 20.5, 7, 4.2],
      ],
      0,
      6,
      { hat: 33 },
    );
    T([[18, 13.5, 9, 4.8]], 0, 6, { hat: 35 });
    T([[22, 6.8, 6.5, 3.8]], 1, 7, { hat: 37, sangThem: 0.05 });
  } else {
    // cụm hai thân lùn, tán tròn rộng, lá phủ gần sát đất
    v.khoi(
      [
        [12, 46.6, 1.9, 10, 32, 1.2],
        [20, 46.6, 1.9, 22, 30, 1.2],
        [16, 46.8, 1.2, 16, 40, 0.8],
      ],
      vo(GO, 13),
      { dinh: 0.4, day: 2 },
    );
    T(
      [
        [7.5, 33, 6.5, 5],
        [25, 33, 6, 5],
      ],
      0,
      5,
      { hat: 41, sangThem: -0.06 },
    );
    T(
      [
        [16, 30, 10, 7],
        [9, 25, 7, 6],
        [23.5, 25, 7, 6],
      ],
      0,
      6,
      { hat: 43 },
    );
    T([[16, 20, 7.5, 5]], 1, 7, { hat: 45 });
  }
  v.vien(tron(R[0], 0x0c0810, 0.55));
  la(
    v,
    [
      [
        [4, 36],
        [27, 39],
        [24, 44],
        [6, 45],
      ],
      [
        [2, 38],
        [27, 34],
        [28, 44],
      ],
      [
        [25, 37],
        [21, 43],
        [28, 45],
      ],
      [
        [3, 45],
        [27, 44],
      ],
    ][d],
    R,
  );
  bong(v, [16, 17, 11, 16][d], 46.4, [9, 9, 8.5, 12][d], 1.7);
  return v;
}

const TRE = [
  [0x1c2c1c, 0x34502a, 0x54783a, 0x7ea24a, 0xb2ca6c, 0xe2eca4],
  [0x142420, 0x20403a, 0x2f5e4a, 0x4c8460, 0x7eac7c, 0xb8d8a4],
];
function tre(m, d) {
  const v = new Tranh(32, 48);
  const T = TRE[m];
  const chieu = (x, y, dai, h, doc, b) => {
    for (let i = 0; i < dai; i++) {
      const yy = y + i * doc + (i * i) / (dai * 5);
      v.px(x + h * i, yy, T[Math.min(5, b + (i < dai * 0.6 ? 1 : 0))]);
      if (i > 0 && i < dai - 2) v.px(x + h * i, yy + 1, T[b]);
    }
  };
  // [x gốc, y gốc, x ngọn, y ngọn, sáng, bán kính]
  const than = [
    [
      [24, 47, 29, 11, 0, 0.8],
      [8, 46, 3, 14, 0, 0.8],
      [18.5, 47, 21, 4, 1, 1.2],
      [12.5, 47, 9, 5, 1, 1.4],
    ],
    [
      [6, 46, 13, 16, 0, 0.8],
      [11, 47, 20, 9, 0, 0.8],
      [15, 47, 27, 5, 1, 1.3],
      [21, 47, 30, 19, 1, 1],
    ],
    [
      [20, 46, 24, 8, 0, 0.8],
      [10, 47, 7, 20, 0, 0.8],
      [14, 47, 14, 3, 1, 1.4],
    ],
  ][d];
  const ngon = [];
  than.forEach(([x0, y0, x1, y1, sang, r], i) => {
    for (let y = y0; y >= y1; y--) {
      const t = (y0 - y) / (y0 - y1);
      const cx = x0 + (x1 - x0) * t * t;
      const dot = (y + i * 3) % 7;
      const rr = t > 0.82 ? 0 : r;
      for (let k = -Math.round(rr); k <= Math.floor(rr); k++) {
        const b = 2 + sang + (k < 0 ? 1 : k > 0 ? -1 : 0) + (dot === 0 ? 1 : dot === 1 ? -1 : 0);
        v.px(cx + k, y, T[Math.max(0, Math.min(5, b))]);
      }
      if (t > (d === 2 ? 0.42 : 0.5) && dot === 1) ngon.push([cx, y, i, t]);
    }
    ngon.push([x1, y1 + 1, i, 1]);
  });
  if (d === 2) {
    // măng mới nhú ở gốc
    for (const [x, h] of [
      [25, 9],
      [5, 6],
      [28, 5],
    ])
      for (let k = 0; k < h; k++) {
        const w = k < h * 0.55 ? 1 : 0;
        for (let q = -w; q <= w; q++)
          v.px(x + q, 47 - k, k % 3 === 2 ? 0x8a6038 : q < 0 ? 0xe0c084 : 0xb48c50);
      }
  }
  v.vien(0x101c14, { sang: 0.7 });
  ngon.sort((p, q) => p[2] - q[2] || q[1] - p[1]);
  for (const [x, y, i, t] of ngon) {
    const b = (than[i][4] ? 2 : 1) + (t > 0.75 ? 1 : 0);
    const h = bam(Math.round(x), Math.round(y), i) > 0.5 ? 1 : -1;
    chieu(x + h, y, 7, h, 0.42, b);
    chieu(x - h, y + 1, 6, -h, 0.55, Math.max(0, b - 1));
    chieu(x + h, y - 1, 5, h, -0.25, b);
    if (t > 0.6) chieu(x, y, 5, -h, 1, Math.max(0, b - 1));
  }
  for (const [x, y] of [
    [4, 47],
    [6, 46],
    [16, 47],
    [22, 46],
    [27, 47],
  ]) {
    v.px(x, y, T[3]);
    v.px(x, y - 1, T[4]);
  }
  bong(v, 16, 46.6, 12, 1.5);
  return v;
}

const CO_THU = [REU, [0x2c1418, 0x522018, 0x7c3420, 0xa8522c, 0xd07c40, 0xf0b068]];
function hoc(v, x, y) {
  // hốc cáo: miệng tối, ánh hổ phách, đôi mắt
  v.da(
    [
      [x - 4, y + 3],
      [x - 2, y - 3],
      [x + 2, y - 3],
      [x + 5, y + 2],
      [x + 3, y + 6],
      [x - 2, y + 6],
    ],
    0x140c10,
  );
  v.da(
    [
      [x - 2, y + 4],
      [x, y],
      [x + 2.4, y],
      [x + 3, y + 4],
      [x + 0.6, y + 5.4],
    ],
    0x6a2c12,
  );
  v.px(x - 1, y + 2, 0xffc04a);
  v.px(x + 2, y + 2, 0xffc04a);
}
function coThu(m, d) {
  const v = new Tranh(64, 64);
  const R = CO_THU[m];
  const ong =
    d === 0
      ? [
          [31, 58, 7, 30, 46, 5.2],
          [30, 46, 5.2, 34, 34, 4.4],
          [33, 38, 3.2, 47, 27, 2],
          [31, 42, 3, 17, 30, 1.9],
          [28, 58, 4, 17, 62, 1.2],
          [34, 58, 4, 47, 62, 1.2],
          [31, 59, 4, 30, 63, 1.6],
          [25, 57, 2.4, 12, 60, 0.7],
          [38, 57, 2.4, 52, 59.6, 0.7],
        ]
      : [
          [24, 59, 5, 27, 46, 3.8],
          [38, 59, 5.2, 35, 46, 4],
          [27, 46, 3.8, 20, 30, 2.4],
          [35, 46, 4, 42, 26, 2.6],
          [40, 34, 2, 54, 30, 1.2],
          [23, 38, 2, 10, 33, 1.1],
          [31, 47, 4, 31, 36, 2.4],
          [22, 60, 3, 9, 62, 1],
          [40, 60, 3, 56, 62, 1],
          [36, 60, 2.6, 33, 63, 1.2],
        ];
  const T = (cum, a, b, o) => v.tan(cum, R.slice(a, b), { la: 2.7, ...o });
  if (d === 0)
    T(
      [
        [13, 26, 11, 8.5],
        [51, 25, 11, 8.5],
        [32, 26, 15, 9],
      ],
      0,
      4,
      { hat: 21, sangThem: -0.08 },
    );
  else
    T(
      [
        [12, 30, 10, 6.5],
        [32, 25, 12, 8],
        [52, 27, 10, 7],
      ],
      0,
      4,
      { hat: 22, sangThem: -0.08 },
    );
  v.khoi(ong, vo(GO, 17 + d, 0.9), { dinh: 0.9, day: 5 });
  hoc(v, 31, d === 0 ? 50 : 54);
  v.vien(0x120c10);
  if (d === 0)
    T(
      [
        [9, 21, 8.5, 6],
        [55, 20, 8.5, 6],
        [21, 24, 9, 5.5],
        [44, 23, 9, 5.5],
        [20, 14, 11, 7.5],
        [44, 13, 11, 7.5],
        [32, 17, 10, 6],
        [32, 8.5, 12, 7],
      ],
      0,
      6,
      { hat: 31, sangThem: 0.07 },
    );
  else
    T(
      [
        [10, 27, 9, 5.5],
        [55, 25, 8, 5.5],
        [24, 23, 8, 5],
        [18, 17, 10, 6],
        [42, 20, 10, 6],
        [50, 14, 9, 6],
        [30, 11, 10, 6],
        [42, 7, 9, 5.4],
      ],
      0,
      6,
      { hat: 47, sangThem: 0.07 },
    );
  const day =
    d === 0
      ? [
          [6, 26, 6],
          [14, 28, 8],
          [22, 29, 5],
          [41, 28, 6],
          [50, 28, 9],
          [58, 25, 6],
        ]
      : [
          [5, 31, 7],
          [12, 32, 4],
          [19, 28, 9],
          [45, 26, 7],
          [53, 30, 5],
          [60, 28, 9],
        ];
  for (const [x, y, n] of day) {
    for (let i = 0; i < n; i++) v.px(x + (i > n / 2 ? 1 : 0), y + i, i % 3 ? R[2] : R[4]);
    if (n > 5) {
      v.px(x + 1, y + n, 0xf08a24);
      v.px(x + 1, y + n + 1, 0xffd070);
    }
  }
  v.vien(0x101216, { sang: 0.66 });
  bong(v, 32, 61.5, 25, 2.4);
  return v;
}

const HOA_DAO = [
  [0xa84a34, 0xe07a4c, 0xf8a878, 0xffd4b0, 0xfff4e4],
  [0x9a5a18, 0xd88a24, 0xf6b444, 0xffdc80, 0xfff6cc],
];
function dao(m, d) {
  const v = new Tranh(32, 32);
  const H = HOA_DAO[m];
  const ong = [
    [
      [15, 30, 2, 14, 21, 1.4],
      [14, 22, 1.2, 6, 14, 0.7],
      [14, 21, 1.3, 22, 12, 0.8],
      [15, 18, 0.8, 14, 9, 0.5],
    ],
    [
      [10, 30, 2, 13, 23, 1.6],
      [13, 23, 1.5, 22, 17, 1],
      [21, 17, 1, 28, 18, 0.5],
      [13, 23, 1, 8, 14, 0.6],
    ],
    [
      [18, 30, 2, 19, 23, 1.5],
      [19, 23, 1.2, 10, 17, 0.9],
      [11, 17, 0.8, 5, 19, 0.5],
      [19, 23, 1.2, 24, 11, 0.7],
    ],
  ][d];
  v.khoi(ong, vo(GO, 60 + d), { dinh: 0.4, day: 2 });
  const cum = [
    [
      [7, 14, 5.5, 4.4],
      [23, 13, 6.5, 5],
      [14, 8.5, 7, 5],
    ],
    [
      [7.5, 12, 5.5, 4.6],
      [17, 12.5, 6, 4.4],
      [25.5, 16.5, 4.8, 4],
    ],
    [
      [6, 18.5, 4.6, 3.6],
      [13, 14, 6, 4.4],
      [24, 11, 6.4, 5.4],
    ],
  ][d];
  v.tan(cum, [REU[1], REU[2], H[0], H[1], H[2], H[3]], {
    hat: 71 + d,
    dauLa: LA_TRON,
    la: 2.2,
    sangThem: 0.12,
  });
  // bông nở rõ: bốn cánh quanh nhụy
  cum.forEach(([cx, cy, rx, ry], i) => {
    for (let k = 0; k < 4; k++) {
      const x = Math.round(cx + (bam(k, i, d + 3) - 0.5) * rx * 1.4);
      const y = Math.round(cy + (bam(k, i, d + 9) - 0.6) * ry * 1.3);
      if (!v.dac(x, y)) continue;
      for (const [a, b] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ])
        if (v.dac(x + a, y + b)) v.px(x + a, y + b, H[4]);
      v.px(x, y, H[0]);
    }
  });
  v.vien(0x2a1218);
  la(
    v,
    [
      [4, 28],
      [22, 29],
      [27, 26],
      [10, 31],
    ],
    H,
    2,
  );
  bong(v, [15, 11, 18][d], 30.4, 8, 1.4);
  return v;
}

const LIEU = [
  [0x4a3414, 0x7c5c1c, 0xb08a2c, 0xd8b444, 0xf2d870, 0xfff4b0],
  [0x20382c, 0x345c3c, 0x548450, 0x7cac64, 0xacd088, 0xdcf0b8],
];
function lieu(m, d) {
  const v = new Tranh(32, 48);
  const R = LIEU[m];
  const ong =
    d === 0
      ? [
          [17, 46.4, 2.8, 15, 32, 2],
          [15, 32, 2, 18, 14, 1.4],
          [15, 28, 1.2, 7, 14, 0.7],
          [18, 46.8, 1.2, 23, 47, 0.6],
        ]
      : [
          [22, 46.4, 2.8, 20, 34, 2.1],
          [20, 34, 2, 12, 18, 1.4],
          [18, 29, 1.2, 25, 15, 0.8],
          [21, 46.8, 1.2, 16, 47, 0.6],
        ];
  v.tan(d === 0 ? [[16, 14, 12, 8]] : [[14, 15, 12, 8]], R.slice(0, 3), { hat: 81 });
  v.khoi(ong, vo(GO, 80 + d, 0.6), { dinh: 0.5, day: 2.6 });
  v.vien(0x18120e);
  v.tan(
    d === 0
      ? [
          [8, 13, 7, 5],
          [23, 12, 7.5, 5.5],
          [15, 8, 9, 6],
        ]
      : [
          [7, 14, 6.5, 5],
          [24, 14, 6.5, 5],
          [14, 8.5, 9, 6],
        ],
    R,
    { hat: 83 + d, la: 2 },
  );
  // rèm lá rủ: sợi sau tối trước, sợi trước sáng sau, đầu sợi vót
  for (const lop of [0, 1])
    for (let x = lop; x < 32; x += 2) {
      const n = bam(x, d, 90 + lop);
      const giua = Math.abs(x - (d === 0 ? 16 : 18)) < 5;
      const y0 = 11 + Math.abs(x - 15.5) * 0.28;
      const dai = (giua ? 7 : 17) + n * 14;
      if (n < 0.16) continue;
      for (let i = 0; i < dai; i++) {
        const xx = x + Math.round(Math.sin(i * 0.16 + x) * 0.9);
        const b = lop + (i < 3 ? 2 : i > dai - 4 ? 3 : 1) + (i % 4 === 0 ? 1 : 0);
        if (xx >= 0 && xx < 32 && y0 + i < 46) v.px(xx, y0 + i, R[Math.min(5, b)]);
      }
    }
  v.vien(tron(R[0], 0x0c1010, 0.5), { sang: 0.5, khuat: 0.72 });
  bong(v, d === 0 ? 17 : 21, 46.5, 9, 1.6);
  return v;
}

function goc(m, d) {
  const v = new Tranh(32, 32);
  const R = m === 0 ? GO_XAM : [0x2c1416, 0x54281e, 0x82422c, 0xb0683e, 0xd89a62];
  if (d === 0) {
    // gốc gãy ngang, miệng toác, hốc cáo
    v.khoi(
      [
        [16, 28, 6, 15, 18, 5],
        [12, 29, 3, 5, 30.4, 0.8],
        [20, 29, 3, 28, 30.4, 0.8],
        [11, 18, 1.4, 9, 9, 0.5],
        [20, 18, 1.6, 22, 12, 0.5],
      ],
      vo(R, 91, 0.8),
      { dinh: 0.7, day: 4 },
    );
    v.da(
      [
        [11, 14],
        [15, 12.6],
        [20, 14],
        [18.6, 17],
        [13, 17],
      ],
      R[0],
    );
    hoc(v, 15, 22);
  } else {
    // cây khô cao trơ cành, hốc nhỏ giữa thân
    v.khoi(
      [
        [15, 29.4, 3.6, 16, 17, 2.4],
        [16, 17, 2.2, 13, 4, 0.7],
        [16, 15, 1.5, 25, 7, 0.6],
        [22, 9.6, 0.8, 23, 3, 0.4],
        [15, 19, 1.3, 6, 13, 0.6],
        [8, 14, 0.7, 5, 7, 0.4],
        [13, 30, 1.8, 6, 31, 0.6],
        [17, 30, 1.8, 25, 31, 0.6],
      ],
      vo(R, 93, 0.6),
      { dinh: 0.5, day: 3 },
    );
    v.da(
      [
        [14, 23],
        [15.6, 20],
        [17.4, 21],
        [17, 25],
        [14.6, 25.4],
      ],
      0x140c10,
    );
  }
  v.vien(0x120c10);
  for (const [x, y] of [
    [4, 29],
    [9, 31],
    [24, 30],
    [27, 31],
  ]) {
    v.px(x, y, REU[3]);
    v.px(x + 1, y, REU[4]);
  }
  bong(v, 16, 30.4, 13, 1.5);
  return v;
}

function linhMoc(m, d) {
  const v = new Tranh(32, 48);
  const H = m === 0 ? HO_PHACH : [0x7a1c1c, 0xd04420, 0xff8040, 0xffd0a0];
  const T = [0x1a1620, 0x2c2632, 0x443a48, 0x64546a, 0x8e7a92];
  const ong =
    d === 0
      ? [
          [16, 46, 3, 15, 34, 2],
          [15, 34, 2, 10, 20, 1.2],
          [15, 33, 1.8, 22, 18, 1.2],
          [10, 20, 1, 6, 11, 0.5],
          [22, 18, 1, 26, 9, 0.5],
          [14, 46.6, 1.2, 8, 47, 0.6],
          [18, 46.6, 1.2, 25, 47, 0.6],
        ]
      : [
          [14, 46, 3, 18, 36, 2.2],
          [18, 36, 2, 13, 25, 1.5],
          [13, 25, 1.4, 19, 12, 0.9],
          [14, 27, 1, 5, 21, 0.6],
          [16, 19, 0.9, 26, 17, 0.5],
          [16, 46.6, 1.2, 23, 47, 0.6],
        ];
  const cum =
    d === 0
      ? [
          [6.5, 13, 5.6, 4.4],
          [25, 12, 6, 4.6],
          [15.5, 8, 7.5, 5],
        ]
      : [
          [6, 20, 5.4, 3.6],
          [25.5, 16, 5.5, 3.8],
          [18, 9.5, 8, 5.4],
        ];
  v.tan(
    cum.map(([a, b, c, e]) => [a, b + 2, c, e]),
    [0x2a1c2c, 0x40283a, 0x5a3444],
    { hat: 101 },
  );
  v.khoi(ong, vo(T, 100 + d), { dinh: 0.6, day: 3 });
  // mạch sáng chạy dọc thân
  for (let i = 0; i < 3; i++) {
    const [x0, y0, , x1, y1] = ong[i];
    v.net(
      [
        [x0 - 0.6, y0 - 1],
        [x1 - 0.4, y1],
      ],
      (k, t) => (Math.sin(t * 14 + i) > -0.2 ? H[2] : H[1]),
    );
  }
  v.vien(0x0e0a12);
  v.tan(cum, [0x3a2234, H[0], H[1], H[2], H[3]], {
    hat: 103 + d,
    dauLa: LA_TRON,
    la: 2.6,
    sangThem: -0.04,
  });
  // quả đèn treo
  for (const [x, y] of d === 0
    ? [
        [5, 19],
        [27, 18],
        [18, 15],
      ]
    : [
        [4, 25],
        [28, 21],
        [12, 17],
      ]) {
    v.px(x, y, T[2]);
    v.px(x, y + 1, H[2]);
    v.px(x, y + 2, H[3]);
    v.px(x + 1, y + 2, H[2]);
  }
  v.vien(0x1a0e16, { sang: 0.6 });
  bong(v, 16, 46.6, 10, 1.6);
  return v;
}

const TUNG = [
  [0x10201e, 0x1c3830, 0x2c5442, 0x447652, 0x6c9c64, 0xa0c484],
  [0x1c2618, 0x34461f, 0x546628, 0x788838, 0xa4ae54, 0xd4d488],
];
function tung(m, d) {
  const v = new Tranh(32, 64);
  const R = TUNG[m];
  // thân vặn cao, tầng tán dẹt như mây
  const ong =
    d === 0
      ? [
          [16, 62, 3.2, 14, 46, 2.4],
          [14, 46, 2.4, 19, 30, 1.9],
          [19, 30, 1.8, 15, 10, 1],
          [15, 44, 1.2, 5, 37, 0.7],
          [18, 34, 1.2, 28, 28, 0.7],
          [14, 62.4, 1.5, 7, 63, 0.7],
          [18, 62.4, 1.5, 25, 63, 0.7],
        ]
      : [
          [12, 62, 3.2, 15, 48, 2.4],
          [15, 48, 2.3, 12, 32, 1.9],
          [12, 32, 1.8, 20, 12, 1],
          [14, 46, 1.2, 26, 40, 0.7],
          [12, 36, 1.2, 4, 28, 0.7],
          [14, 62.4, 1.5, 21, 63, 0.7],
          [10, 62.4, 1.5, 4, 63, 0.7],
        ];
  const tang =
    d === 0
      ? [
          [6, 37, 6, 3.2],
          [26, 28.5, 5.6, 3.2],
          [9, 23, 7.5, 3.8],
          [21, 17, 8, 4],
          [14, 8.5, 8, 4.4],
        ]
      : [
          [25, 40, 6, 3.2],
          [6, 28.5, 5.6, 3.4],
          [22, 27, 7.5, 3.6],
          [11, 18.5, 8, 4],
          [20, 9, 8, 4.6],
        ];
  v.khoi(ong, vo(GO, 110 + d, 0.7), { dinh: 0.5, day: 3 });
  v.vien(0x120c10);
  tang.forEach(([x, y, a, b], i) => {
    v.tan([[x, y + 1.2, a, b]], R.slice(0, 3), { hat: 115 + i });
    v.tan([[x, y, a, b]], R, { hat: 125 + i * 3 + d, la: 2, sangThem: 0.04 });
  });
  v.vien(0x0c1614, { sang: 0.62 });
  bong(v, d === 0 ? 16 : 12, 62.4, 10, 1.6);
  return v;
}

const NON = [
  [0x24401f, 0x3c6430, 0x5c8c40, 0x86b454, 0xb8d87c, 0xe4f4b4],
  [0x5a2018, 0x8c3a20, 0xc4602c, 0xe88c40, 0xffbc70, 0xffe8b8],
];
function non(m, d) {
  const v = new Tranh(32, 32);
  const R = NON[m];
  if (d === 0) {
    // ba cây non mảnh
    v.khoi(
      [
        [10, 30, 0.9, 9, 14, 0.6],
        [17, 30.4, 1.1, 18, 9, 0.6],
        [24, 30, 0.9, 25, 17, 0.5],
      ],
      vo(GO, 131),
      { dinh: 0.3, day: 1.4 },
    );
    v.tan(
      [
        [9, 13, 5, 5.4],
        [25, 17, 4.4, 4.8],
      ],
      R.slice(0, 5),
      { hat: 133, dauLa: LA_TRON },
    );
    v.tan([[18, 8, 5.4, 6]], R, { hat: 135, dauLa: LA_TRON });
  } else if (d === 1) {
    // bụi lớn nhiều vòm
    v.tan([[16, 22, 12, 7.5]], R.slice(0, 3), { hat: 137 });
    v.tan(
      [
        [8, 23, 6.5, 6],
        [24, 23.5, 6.5, 5.6],
        [16, 18, 8, 7],
        [15, 25.5, 7, 4.6],
      ],
      R,
      { hat: 139 },
    );
  } else {
    // cây con tán lệch
    v.khoi(
      [
        [14, 30, 1.6, 16, 19, 1],
        [15, 22, 0.8, 23, 16, 0.5],
      ],
      vo(GO, 141),
      { dinh: 0.4, day: 1.8 },
    );
    v.tan(
      [
        [13, 16, 8, 5.6],
        [24, 15, 5, 4],
        [16, 9.5, 6, 4.6],
      ],
      R,
      { hat: 143, dauLa: LA_PHONG },
    );
  }
  v.vien(tron(R[0], 0x0a0c0c, 0.5));
  la(
    v,
    [
      [5, 30],
      [21, 31],
      [27, 29],
    ],
    R,
    3,
  );
  bong(v, 16, 30.4, 11, 1.4);
  return v;
}

// Bãi cỏ trống: màu riêng cho bốn loài dùng chung ở `bai-hoa.mjs` (trắng / hồng / vàng, tím / lam: khác hẳn sắc cam của hoa đuôi cáo).
const CUC = [
  [0x8c94a4, 0xdce0dc, 0xfcfcf0, 0xf0b432],
  [0xa04a68, 0xe08ca4, 0xfcc8d0, 0xffdc74],
  [0xa87418, 0xf0c03c, 0xffe88c, 0xb0561c],
];
const CHUONG = [
  [0x4a3478, 0x7c5cb4, 0xb094e0, 0xdcccfc],
  [0x2c4c84, 0x4c80bc, 0x88b8e4, 0xd0ecfc],
];
const BONG_CO = [
  [0x9c8448, 0xe0cc88],
  [0x8c5c50, 0xd8a08c],
];
const LI_TI = [
  [0xb4bcc4, 0xfcfcf0],
  [0x7c5cb4, 0xc4acf0],
  [0xc88c24, 0xffdc74],
];

// ------------------------------------------------------------------ THẢM (16 x 16)
const o16 = () => new Tranh(16, 16);
/** Khóm lá: [gốc x, gốc y, ngọn x, ngọn y, uốn, bậc màu]. */
export function kho(v, ds, R) {
  for (const [x0, y0, x1, y1, u = 0, b = 2] of ds) {
    const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.4);
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      v.px(
        x0 + (x1 - x0) * t + u * 4 * t * (1 - t),
        y0 + (y1 - y0) * t,
        R[Math.max(0, Math.min(R.length - 1, b + (t > 0.7 ? 1 : t < 0.3 ? -1 : 0)))],
      );
    }
  }
}
const CO = [
  [0x34562c, 0x4a7436, 0x689444, 0x90b85a, 0xbcd880],
  [0x263f2c, 0x345838, 0x487648, 0x68985c, 0x94bc78],
  [0x5a5c24, 0x7c7e30, 0xa2a442, 0xc8c860, 0xe8e694],
];
function co(m, d) {
  const v = o16();
  const D = [
    [
      [8, 14, 3, 7, -1, 1],
      [8, 14, 13, 8, 1, 1],
      [7, 14, 6, 4, -0.6, 2],
      [9, 14, 10, 3, 0.8, 3],
      [6, 14, 1, 11, -0.5, 2],
      [10, 14, 15, 12, 0.5, 2],
    ],
    [
      [4, 15, 2, 10, 0, 1],
      [5, 15, 6, 9, 0, 3],
      [4, 15, 4, 8, -0.4, 2],
      [11, 9, 9, 4, 0, 1],
      [11, 9, 12, 3, 0.3, 3],
      [12, 9, 15, 6, 0.4, 2],
      [12, 15, 14, 12, 0, 2],
    ],
    [
      [2, 13, 1, 9, 0, 2],
      [4, 14, 5, 8, 0.4, 1],
      [7, 15, 6, 10, -0.3, 3],
      [9, 14, 11, 7, 0.6, 2],
      [12, 15, 11, 10, 0, 1],
      [13, 14, 15, 9, 0.4, 3],
    ],
  ][d];
  kho(v, D, CO[m]);
  if (d === 1) {
    v.px(6, 8, CO[m][4]);
    v.px(12, 2, CO[m][4]);
  }
  return v;
}
const HOA = [
  [0x9a3418, 0xd85a20, 0xf58c34, 0xffbc66, 0xfff2d4],
  [0x8a5214, 0xc8861c, 0xf0b432, 0xffdc74, 0xfffadc],
];
function hoaCao(m, d) {
  const v = o16();
  const C = HOA[m];
  const L = [0x2c4c22, 0x4a7a30, 0x7aac44];
  const bong_ = ([a, b, c], r0) => {
    for (let i = 0; i <= 22; i++) {
      const t = i / 22;
      const x = (1 - t) ** 2 * a[0] + 2 * t * (1 - t) * b[0] + t * t * c[0];
      const y = (1 - t) ** 2 * a[1] + 2 * t * (1 - t) * b[1] + t * t * c[1];
      const r = Math.sin(Math.PI * (0.1 + t * 0.8)) * r0;
      for (let dy = -2; dy <= 2; dy++)
        for (let dx = -2; dx <= 2; dx++) {
          if (dx * dx + dy * dy > r * r) continue;
          const k = t > 0.72 ? 4 : t > 0.35 ? 3 : 2;
          v.px(x + dx, y + dy, C[Math.max(0, k - (dx + dy > 0 ? 1 : 0))]);
        }
    }
  };
  const B = [
    [
      [
        [
          [4.4, 9.4],
          [2.6, 5],
          [0.9, 7],
        ],
        1.7,
      ],
      [
        [
          [12, 10.4],
          [12.4, 5.6],
          [15, 7.4],
        ],
        1.7,
      ],
      [
        [
          [8, 8.4],
          [6.6, 2.4],
          [10.6, 1.4],
        ],
        2.1,
      ],
    ],
    [
      [
        [
          [6, 9],
          [5, 3],
          [2, 4],
        ],
        1.9,
      ],
      [
        [
          [11, 11],
          [13, 7],
          [14.6, 9],
        ],
        1.5,
      ],
    ],
    [
      [
        [
          [9, 7],
          [10, 1.6],
          [13.6, 3.4],
        ],
        2,
      ],
      [
        [
          [4, 11],
          [2, 7.6],
          [1, 10],
        ],
        1.4,
      ],
      [
        [
          [13, 12],
          [14, 9.6],
          [15, 11.6],
        ],
        1.2,
      ],
    ],
  ][d];
  for (const [[a]] of B) v.net([[8, 15], [(8 + a[0]) / 2, 12], a], L[1]);
  for (const [p, r] of B) bong_(p, r);
  v.vien(tron(C[0], 0x180a0c, 0.5), { sang: 0.5, khuat: 0.7 });
  for (const [x, y, c] of [
    [3, 12, 1],
    [13, 13, 1],
    [5, 14, 2],
    [11, 14, 2],
  ])
    v.net(
      [
        [8, 15],
        [x, y],
      ],
      L[c],
    );
  return v;
}
const NAM = [
  [0x6e1e14, 0xb03a1a, 0xe2661e, 0xf99a3c, 0xffd488],
  [0x3e1414, 0x6c2418, 0x9c3c24, 0xc85c38, 0xf09a6c],
  [0x7a4410, 0xb47418, 0xe0a42c, 0xfccc58, 0xfff0b0],
];
function nam(m, d) {
  const v = o16();
  const M = NAM[m];
  const T = [0x8a6a54, 0xc8a888, 0xf0dcbc];
  const cay = (cx, cy, r, chan, ng) => {
    v.khoi(
      [[cx, cy + 1, r * 0.3, cx + ng, cy + chan, r * 0.36]],
      (x, y, s) => tong(T, y < cy + 2 ? 0.1 : s),
      { dinh: 0.4, day: 1.6 },
    );
    for (let y = Math.floor(cy - r); y <= cy + 1; y++)
      for (let x = Math.floor(cx - r - 1); x <= cx + r + 1; x++) {
        const nx = (x + 0.5 - cx) / (r + 0.5);
        const ny = (y + 0.5 - cy - 1) / (r + 0.6);
        if (nx * nx + ny * ny > 1 || ny > 0) continue;
        v.px(x, y, y >= cy ? M[1] : tong(M, 0.4 - nx * 0.34 - ny * 0.42));
      }
  };
  if (d === 0) {
    cay(12, 9, 2.6, 5, 0.3);
    cay(3.4, 11, 2, 3.4, -0.2);
    cay(7.4, 6, 4, 8.4, 0);
    for (const [x, y] of [
      [6, 4],
      [9, 5],
      [5, 6],
      [12, 8],
      [3, 10],
    ])
      v.px(x, y, 0xfff4dc);
  } else {
    // vòng nấm nhỏ
    for (const [x, y, r] of [
      [8, 3, 1.6],
      [3, 6, 1.7],
      [13, 6, 1.5],
      [2.6, 11, 1.8],
      [13, 11.4, 2],
      [8, 12.4, 2.2],
    ])
      cay(x, y, r, 2.6, 0);
  }
  v.vien(0x2a1210);
  for (const [x, y] of [
    [1, 15],
    [10, 15],
    [14, 15],
  ])
    v.px(x, y, 0x4c7830);
  return v;
}
const BUI = [
  [0x142018, 0x22391f, 0x34552c, 0x4c7438, 0x709848, 0x9cbc64],
  [0x223020, 0x38522a, 0x547438, 0x789848, 0xa4be62, 0xd0dc90],
];
function bui(m, d) {
  const v = o16();
  const R = BUI[m];
  const C = [
    [
      [5, 10, 4.6, 4],
      [11, 10.6, 4.4, 3.8],
      [8, 7.4, 4.6, 4],
    ],
    [
      [8, 10, 7, 4.6],
      [5, 7.6, 3.4, 3],
    ],
    [
      [4.4, 11.4, 3.6, 3],
      [11, 8.4, 4.4, 4.6],
    ],
  ][d];
  v.tan(C, R, { hat: 151 + d, la: 2, dauLa: LA_TRON });
  if (d === 1)
    for (const [x, y] of [
      [5, 8],
      [10, 10],
      [12, 8],
    ]) {
      v.px(x, y, 0xf08a34);
      v.px(x, y + 1, 0xa84a1c);
    }
  v.vien(0x0c1610);
  return v;
}
function laPhong(m, d) {
  const v = o16();
  const R = [PHONG[0], PHONG[1], [0x3a1c18, 0x5e2c1e, 0x84442a, 0xa8643a, 0xcc8c54, 0xe8b880]][m];
  // lá rụng rời từng chiếc: thân lá ba thuỳ + cuống
  const n = d === 0 ? 7 : 11;
  for (let i = 0; i < n; i++) {
    const x = 1 + Math.floor(bam(i * 7 + m * 31, d + 1, 3) * 13);
    const y = 1 + Math.floor(bam(d * 5 + 2, i * 13 + m, 77) * 13);
    const b = 2 + Math.floor(bam(i * 3 + d, m * 17, 29) * 3);
    if (d === 0 || i < 5) {
      const h = bam(i, 5, 7) > 0.5 ? 1 : -1;
      for (const [a, c, t] of [
        [0, 0, 0],
        [1, 0, 1],
        [0, 1, -1],
        [1, 1, 0],
        [h > 0 ? 2 : -1, 0, 0],
        [0, -1, 1],
        [h > 0 ? -1 : 2, 2, -2],
      ])
        v.px(x + a, y + c, R[Math.max(0, Math.min(5, b + t))]);
    } else {
      v.px(x, y, R[b]);
      v.px(x + 1, y, R[b - 1]);
    }
  }
  return v;
}
function duongXi(m, d) {
  const v = o16();
  const R = [
    [0x1e3822, 0x32582c, 0x4e7c3a, 0x78a44e, 0xacc870],
    [0x4a4c20, 0x72742e, 0xa0a044, 0xccca68, 0xf0eca4],
  ][m];
  const tau = (x0, y0, x1, y1, u) => {
    const n = 12;
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const x = x0 + (x1 - x0) * t;
      const y = y0 + (y1 - y0) * t - u * 4 * t * (1 - t);
      const l = Math.min(3.4, (1 - t) * 4.4) * Math.min(1, t * 5);
      const doc = Math.abs(x1 - x0) > Math.abs(y1 - y0);
      for (let k = 1; k <= l; k++)
        if (i % 2 === 0) {
          if (doc) {
            v.px(x, y - k, R[3]);
            v.px(x, y + k, R[1]);
          } else {
            v.px(x - k, y + k * 0.5, R[3]);
            v.px(x + k, y + k * 0.5, R[1]);
          }
        }
      v.px(x, y, R[t > 0.7 ? 4 : 2]);
    }
  };
  if (d === 0) {
    tau(8, 14, 1, 8, 1.6);
    tau(8, 14, 15, 9, 1.6);
    tau(8, 14, 5, 2, 0);
    tau(8, 14, 12, 3, 0);
  } else if (d === 1) {
    tau(4, 14, 14, 9, 2.4);
    tau(4, 14, 7, 2, 0);
    tau(4, 14, 1, 7, 0);
  } else {
    tau(11, 14, 2, 11, 2);
    tau(11, 14, 15, 5, 0);
    tau(11, 14, 8, 3, 0);
  }
  return v;
}
function reuDa(m, d) {
  const v = o16();
  const R = m === 0 ? REU.slice(1) : [0x5a3c18, 0x8a6424, 0xba9034, 0xe0bc54, 0xf8e08c];
  const C =
    d === 0
      ? [
          [6, 10, 5, 3],
          [11.4, 7, 3.4, 2.4],
          [12, 12.4, 2.4, 1.6],
        ]
      : [
          [9, 6, 5, 2.6],
          [4, 11, 3, 2],
          [10, 12, 4, 2],
        ];
  for (let y = 0; y < 16; y++)
    for (let x = 0; x < 16; x++)
      for (const [cx, cy, rx, ry] of C) {
        const q =
          ((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2 + (bam(x, y, 191) - 0.5) * 0.5;
        if (q < 1)
          v.px(
            x,
            y,
            R[Math.max(0, Math.min(4, Math.floor(3.6 - q * 2 - (y - cy) * 0.35 + bam(x, y, 193))))],
          );
      }
  return v;
}
function lau(m, d) {
  const v = o16();
  const L = [0x3a5428, 0x58783a, 0x84a04e];
  const B =
    m === 0 ? [0x7a4a24, 0xb07838, 0xdcac60, 0xf8dca0] : [0x6e7278, 0x9ca2a4, 0xccd0cc, 0xf6f6ec];
  const D = [
    [
      [4, 15, 3, 3],
      [8, 15, 9, 1],
      [12, 15, 14, 4],
    ],
    [
      [5, 15, 8, 2],
      [8, 15, 13, 4],
      [10, 15, 15, 8],
    ],
    [
      [3, 15, 1, 5],
      [6, 15, 5, 1],
      [10, 15, 11, 3],
      [13, 15, 14, 7],
    ],
  ][d];
  kho(
    v,
    D.map(([a, b, c, e]) => [a, b, c, e, 0, 1]),
    L,
  );
  kho(
    v,
    [
      [6, 15, 2, 9, -0.6, 2],
      [10, 15, 14, 10, 0.6, 1],
    ],
    L,
  );
  for (const [, , x, y] of D)
    for (let k = 0; k < 5; k++) {
      const w = k === 0 || k === 4 ? 0 : 1;
      for (let q = -w; q <= w; q++) v.px(x + q, y + k, B[q < 0 ? 3 : q > 0 ? 1 : 2]);
      if (k === 2) v.px(x + 2, y + k, B[0]);
    }
  return v;
}
function dauChan(m) {
  const v = o16();
  const c = m === 0 ? 0x7a5c3c : 0x523a28;
  for (const [x, y] of [
    [4, 12],
    [9, 8],
    [5, 4],
    [11, 1],
  ]) {
    v.px(x, y + 1, c);
    v.px(x + 1, y + 1, c);
    v.px(x, y + 2, c);
    v.px(x + 1, y + 2, c);
    v.px(x - 1, y, c);
    v.px(x + 2, y, c);
    v.px(x, y - 1, c);
    v.px(x + 1, y - 1, c);
  }
  return v;
}
function linhThao(m, d) {
  const v = o16();
  const H = m === 0 ? HO_PHACH : [0xa04a28, 0xe08050, 0xffb890, 0xffecd8];
  const L = [0x1e4038, 0x2e6450, 0x4c9070, 0x88c49a];
  if (d === 0) {
    kho(
      v,
      [
        [8, 15, 2, 10, -1, 1],
        [8, 15, 14, 10, 1, 1],
        [8, 15, 4, 5, -0.6, 2],
        [8, 15, 12, 5, 0.6, 2],
      ],
      L,
    );
    v.net(
      [
        [8, 15],
        [8, 5],
      ],
      L[2],
    );
    for (const [x, y] of [
      [8, 3],
      [4, 5],
      [12, 5],
    ]) {
      v.px(x, y, H[3]);
      v.px(x - 1, y, H[2]);
      v.px(x + 1, y, H[2]);
      v.px(x, y - 1, H[2]);
      v.px(x, y + 1, H[1]);
    }
  } else {
    // linh chi xếp tầng có viền sáng
    for (const [x, y, r] of [
      [9, 11, 5],
      [6, 7, 4],
      [10, 3.6, 3],
    ])
      for (let k = -r; k <= r; k++) {
        const e = Math.abs(k) > r - 1.2;
        v.px(x + k, y, e ? H[2] : H[3]);
        v.px(x + k, y + 1, e ? H[0] : H[2]);
        if (!e) v.px(x + k, y + 2, H[0]);
      }
    v.net(
      [
        [8, 15],
        [8, 13],
      ],
      0x6a4430,
    );
  }
  v.vien(0x141c1c);
  return v;
}
function canhGay(m, d) {
  const v = o16();
  const R = m === 0 ? GO : GO_XAM;
  if (d === 0)
    v.khoi(
      [
        [1.5, 11, 1.2, 13, 7, 1],
        [7, 9, 0.7, 9, 4, 0.4],
        [10, 8, 0.6, 14, 11, 0.4],
      ],
      vo(R, 201),
      { dinh: 0.3, day: 1.6 },
    );
  else if (d === 1)
    v.khoi(
      [
        [3, 4, 1, 12, 12, 1.2],
        [7, 7.6, 0.6, 5, 12, 0.4],
        [9, 9.4, 0.5, 14, 7, 0.4],
      ],
      vo(R, 203),
      { dinh: 0.3, day: 1.6 },
    );
  else {
    v.khoi([[8, 10, 4, 8, 12, 4]], vo(R, 205), { dinh: 0.4, day: 2.4 });
    // gốc cưa: vòng năm
    for (let y = 5; y < 12; y++)
      for (let x = 3; x < 13; x++) {
        const q = Math.hypot((x + 0.5 - 8) / 4, (y + 0.5 - 8.4) / 2.6);
        if (q < 1) v.px(x, y, q > 0.8 ? R[2] : Math.floor(q * 5) % 2 ? R[3] : R[4]);
      }
  }
  v.vien(0x16100e);
  for (const [x, y] of [
    [2, 13],
    [11, 14],
  ]) {
    v.px(x, y, REU[3]);
    v.px(x + 1, y, REU[4]);
  }
  return v;
}

/** CỎ CAO (ô có luật chơi riêng): sáu khóm khác dáng thay MỘT bụi lặp lại; cùng nhóm sắc lục sẫm + cao gần kín ô để vẫn nhận ra là cỏ cao. */
function coCao(d) {
  const v = o16();
  const R = BUI[d % 2];
  const C = [CO[1], CO[0]][d % 2];
  // chân khóm là một CUNG (giữa thấp, hai bên cao), không chạm bốn góc ô: đứng cạnh nhau không thành khối vuông
  const chan = (x) => 15 - ((x - 7.5) / 7.5) ** 2 * 3.4;
  if (d < 2) {
    const n = 13;
    for (let i = 0; i < n; i++) {
      const x = 4 + ((i * 5) % n) * 0.58;
      const h = (7 + bam(i * 7, d, 211) * 7) * (1 - Math.abs(x - 7.5) * 0.06);
      const ng = (x - 7.5) * 0.85 + (bam(i * 5, d, 213) - 0.5) * 2.4;
      kho(v, [[x, chan(x), x + ng, chan(x) - h, 0, i % 3]], [R[1], R[2], C[2], C[3], C[4]]);
    }
    if (d === 1)
      for (const [x, y] of [
        [4, 3],
        [8, 1],
        [12, 4],
      ])
        for (let k = 0; k < 4; k++) {
          v.px(x, y + k, 0xe0b068);
          v.px(x + 1, y + k, 0xa87034);
        }
  } else if (d < 4) {
    v.tan(
      d === 2
        ? [
            [5.4, 9, 3.8, 4.6],
            [11, 9.6, 3.8, 4.6],
            [8, 5.8, 4.2, 4.2],
            [8, 11.6, 5, 3],
          ]
        : [
            [8, 10.6, 5, 3.6],
            [5.4, 7.4, 3, 3.2],
            [10, 6.6, 3.2, 3.8],
          ],
      R,
      { hat: 215 + d, la: 2 },
    );
    if (d === 3)
      for (const [x, y] of [
        [4, 7],
        [11, 5],
        [9, 11],
        [13, 10],
      ]) {
        v.px(x, y, 0xffb450);
        v.px(x + 1, y, 0xd8641c);
      }
  } else {
    const T = [R[0], R[1], R[2], R[3], R[4]];
    for (const [x, y, u] of d === 4
      ? [
          [1, 7, 0],
          [15, 7, 0],
          [4, 2, 0],
          [12, 2, 0],
          [8, 0, 0],
        ]
      : [
          [0, 10, 1],
          [15, 10, 1],
          [3, 4, 0],
          [13, 5, 0],
          [9, 1, 0],
        ]) {
      // lá bản to xoè: gân sáng, hai mép tối
      for (let i = 0; i <= 14; i++) {
        const t = i / 14;
        const cx = 8 + (x - 8) * t;
        const cy = 15 + (y - 15) * t - u * 3 * t * (1 - t) * 2;
        const w = Math.sin(Math.PI * Math.min(1, t * 0.95 + 0.05)) * 1.9;
        for (let q = -Math.round(w); q <= Math.round(w); q++)
          v.px(cx + q, cy, T[q === 0 ? 4 : q < 0 ? 3 : 2]);
      }
    }
  }
  // khóm lá nhọn không viền (viền làm ngọn lá dính thành khối tròn)
  if (d > 1) v.vien(0x1a2c1a, { sang: 0.55, khuat: 0.72 });
  return v;
}

// ------------------------------------------------------------------ ĐÁ + CẢNH
/**
 * Khối đá vát: giao của `n` nửa mặt phẳng (dáng lồi không đều), mỗi mặt vát một tông theo hướng, mặt đỉnh sáng nhất. `reu` 0..1 = độ phủ rêu từ trên xuống.
 */
export function khoiDa(
  v,
  { cx, cy, rx, ry, hat, n = 7, R = DA, reu = 0, RR = REU, vat = 0.42, dayY = 99 },
) {
  const mat = [];
  for (let i = 0; i < n; i++) {
    const a = ((i + (bam(i, hat, 1) - 0.5) * 0.7) / n) * Math.PI * 2;
    mat.push([Math.cos(a), Math.sin(a), 0.78 + bam(i, hat, 2) * 0.24, 0.6 + bam(i, hat, 3) * 0.9]);
  }
  for (let y = Math.max(0, Math.floor(cy - ry - 1)); y <= Math.min(v.h - 1, cy + ry + 1); y++)
    for (let x = Math.max(0, Math.floor(cx - rx - 1)); x <= Math.min(v.w - 1, cx + rx + 1); x++) {
      if (y > dayY) continue;
      const px = (x + 0.5 - cx) / rx;
      const py = (y + 0.5 - cy) / ry;
      let min = 9;
      let k = -1;
      let trong = true;
      for (let i = 0; i < n; i++) {
        const [a, b, r, dd] = mat[i];
        const q = r - (a * px + b * py);
        if (q <= 0) {
          trong = false;
          break;
        }
        if (q / dd < min) {
          min = q / dd;
          k = i;
        }
      }
      if (!trong) continue;
      const dinh = min > vat;
      const [a, b] = mat[k];
      let l = dinh ? 0.7 : 0.44 - a * 0.26 - b * 0.34;
      l += (bam(x >> 1, y >> 1, hat) - 0.5) * 0.12 - (py > 0.6 ? 0.12 : 0);
      if (!dinh && min < 0.1 && b < 0) l += 0.12; // cạnh bắt sáng
      const m =
        reu &&
        -py * 0.6 + (bam(x, y >> 1, hat + 5) - 0.5) * 0.5 + Math.sin(x * 0.7 + hat) * 0.25 >
          0.75 - reu;
      v.px(x, y, m ? tong(RR, l * 0.95) : tong(R, l));
    }
}
function chanCo(v, ds, y0) {
  for (const x of ds) {
    v.px(x, y0, REU[2]);
    v.px(x, y0 - 1, REU[3]);
    v.px(x + 1, y0, REU[3]);
    v.px(x + 2, y0 - 1, REU[4]);
    v.px(x + 2, y0, REU[2]);
  }
}
function nutSang(v, pts) {
  // khe nứt hổ phách: lõi sáng, hai bên ám cam
  const q = new Tranh(v.w, v.h);
  q.net(pts, 1);
  for (let y = 0; y < v.h; y++)
    for (let x = 0; x < v.w; x++) {
      if (!v.dac(x, y)) continue;
      if (q.dac(x, y)) v.px(x, y, (x + y) % 5 ? 0xffc858 : 0xffeeb0);
      else if (
        [
          [1, 0],
          [-1, 0],
          [0, 1],
          [0, -1],
        ].some(([a, b]) => q.dac(x + a, y + b))
      )
        v.px(x, y, tron(v.mau(x, y), 0xd8701c, 0.55));
    }
}
function daReu(_m, d) {
  const v = o16();
  const D = [
    [{ cx: 8, cy: 9, rx: 7.6, ry: 6, hat: 1, reu: 0.6 }],
    [
      { cx: 10.4, cy: 8, rx: 5.4, ry: 7, hat: 12, reu: 0.45 },
      { cx: 4, cy: 11.6, rx: 3.8, ry: 3.6, hat: 5, reu: 0.3 },
    ],
    [
      { cx: 7, cy: 10.6, rx: 6.8, ry: 4.6, hat: 8, reu: 0.75 },
      { cx: 13, cy: 12.4, rx: 2.8, ry: 2.6, hat: 3 },
    ],
    [
      { cx: 5.6, cy: 8, rx: 5, ry: 7, hat: 22, n: 6, reu: 0.35 },
      { cx: 11.6, cy: 11, rx: 4.2, ry: 4.2, hat: 14, reu: 0.55 },
    ],
  ][d];
  for (const k of D) khoiDa(v, k);
  v.vien(VIEN);
  chanCo(
    v,
    [
      [1, 12],
      [0, 8],
      [3, 10],
      [1, 13],
    ][d],
    15,
  );
  return v;
}
function daHoPhach(_m, d) {
  const v = o16();
  const D = [
    [{ cx: 8, cy: 8.6, rx: 7, ry: 6.8, hat: 31, n: 6 }],
    [
      { cx: 6, cy: 10, rx: 5.6, ry: 5, hat: 33 },
      { cx: 12, cy: 8, rx: 3.6, ry: 6.4, hat: 34, n: 5 },
    ],
    [{ cx: 8, cy: 10.4, rx: 7.4, ry: 4.8, hat: 37, n: 8 }],
    [
      { cx: 9, cy: 7.6, rx: 5, ry: 7.4, hat: 39, n: 5 },
      { cx: 3.4, cy: 12.6, rx: 3, ry: 2.6, hat: 36 },
    ],
  ][d];
  for (const k of D) khoiDa(v, { R: DA_NAU, ...k });
  nutSang(
    v,
    [
      [
        [6, 1],
        [8, 5],
        [6, 8],
        [9, 11],
        [7, 15],
      ],
      [
        [3, 6],
        [6, 9],
        [5, 14],
      ],
      [
        [2, 9],
        [6, 10],
        [9, 8],
        [13, 11],
      ],
      [
        [10, 1],
        [8, 6],
        [11, 9],
        [9, 14],
      ],
    ][d],
  );
  v.vien(VIEN);
  chanCo(v, [[1], [11], [2, 12], [6]][d], 15);
  return v;
}
function cuoi(_m, d) {
  const v = o16();
  const ds = [
    [
      [4, 5, 2.8],
      [10, 4, 3],
      [13, 9, 2.6],
      [7, 9, 3.4],
      [3, 12, 2.8],
      [11, 13, 3],
    ],
    [
      [9.4, 7, 4.2],
      [4, 10.6, 3],
      [11, 12.6, 3],
      [3.4, 5.4, 1.8],
    ],
    [
      [5, 11, 4],
      [11, 10, 3.6],
      [8, 5.6, 3],
    ],
    [
      [3, 8, 2.4],
      [7, 12, 3.2],
      [12.6, 12, 2.6],
      [9, 6.6, 2.6],
      [13.4, 6, 1.8],
      [4, 3.4, 1.8],
    ],
  ][d];
  ds.sort((a, b) => a[1] - b[1]);
  ds.forEach(([x, y, r], i) =>
    v.khoi(
      [[x, y, r * 0.55, x + r * 0.45, y, r * 0.55]],
      (a, b, s) =>
        bam(a, b, d * 7 + i) > 0.86 && s > 0.5 ? REU[3] : tong(i % 3 === 1 ? DA_NAU : DA, s * 0.95),
      { dinh: 0.8, day: 2.4 },
    ),
  );
  v.vien(VIEN);
  return v;
}
function daTang(_m, d) {
  const v = new Tranh(32, 32);
  if (d === 0) {
    khoiDa(v, { cx: 23, cy: 16, rx: 8.6, ry: 12, hat: 41, reu: 0.4 });
    khoiDa(v, { cx: 12, cy: 18, rx: 12, ry: 12.6, hat: 42, n: 8, reu: 0.55 });
    v.da(
      [
        [8, 30],
        [9, 23],
        [12, 20],
        [16, 22],
        [18, 30],
      ],
      0x120e12,
    );
    v.px(11, 25, 0xffc04a);
    v.px(14, 25, 0xffc04a);
  } else if (d === 1) {
    khoiDa(v, { cx: 16, cy: 12, rx: 9, ry: 11, hat: 51, n: 6, reu: 0.5 });
    khoiDa(v, { cx: 8, cy: 21, rx: 8, ry: 9, hat: 45, reu: 0.35 });
    khoiDa(v, { cx: 23, cy: 23, rx: 8.6, ry: 7.6, hat: 46, n: 8, reu: 0.6 });
  } else {
    khoiDa(v, { cx: 16, cy: 17, rx: 15.4, ry: 13, hat: 57, n: 9, reu: 0.5 });
    nutSang(v, [
      [14, 4],
      [17, 10],
      [13, 16],
      [18, 22],
      [16, 30],
    ]);
    khoiDa(v, { cx: 27, cy: 27, rx: 4.6, ry: 4.4, hat: 48, reu: 0.4 });
  }
  v.vien(VIEN);
  chanCo(
    v,
    [
      [1, 20, 27],
      [2, 14, 27],
      [2, 9, 21],
    ][d],
    31,
  );
  return v;
}
function daDai(_m, d) {
  const v = new Tranh(32, 16);
  if (d === 0) {
    khoiDa(v, { cx: 22, cy: 9, rx: 9.4, ry: 6.4, hat: 61, reu: 0.4 });
    khoiDa(v, { cx: 9, cy: 8.4, rx: 9, ry: 7, hat: 62, n: 8, reu: 0.6 });
  } else if (d === 1) khoiDa(v, { cx: 16, cy: 9.6, rx: 15.6, ry: 5.8, hat: 64, n: 9, reu: 0.7 });
  else {
    khoiDa(v, { cx: 6, cy: 10, rx: 5.6, ry: 5, hat: 65, reu: 0.3 });
    khoiDa(v, { cx: 25, cy: 10.4, rx: 6.4, ry: 4.8, hat: 66, R: DA_NAU });
    khoiDa(v, { cx: 15.6, cy: 7.6, rx: 7, ry: 7.4, hat: 67, n: 6, reu: 0.5 });
  }
  v.vien(VIEN);
  chanCo(
    v,
    [
      [1, 15, 28],
      [3, 22],
      [10, 20],
    ][d],
    15,
  );
  return v;
}
function daDung(_m, d) {
  const v = new Tranh(16, 32);
  if (d === 0) khoiDa(v, { cx: 8, cy: 16, rx: 7, ry: 15.4, hat: 71, n: 8, reu: 0.45 });
  else {
    khoiDa(v, { cx: 9.6, cy: 11, rx: 5.6, ry: 10.6, hat: 73, n: 6, reu: 0.4 });
    khoiDa(v, { cx: 6, cy: 24, rx: 5.8, ry: 7, hat: 74, reu: 0.55 });
  }
  v.vien(VIEN);
  chanCo(v, d === 0 ? [1, 11] : [1, 10], 31);
  return v;
}
function vach(_m, d) {
  const v = new Tranh(32, 48);
  const cot =
    d === 0
      ? [
          [25, 24, 7, 20, 81],
          [8, 22, 8, 21, 82],
          [17, 21, 8, 20.6, 83],
          [16, 38, 15, 9.6, 84],
        ]
      : [
          [7, 27, 7.4, 17, 85],
          [24, 19, 8, 18.4, 86],
          [15, 28, 8, 17, 87],
          [22, 40, 9.6, 7.6, 88],
          [7, 41, 7.4, 6.6, 89],
        ];
  for (const [cx, cy, rx, ry, hat] of cot)
    khoiDa(v, {
      cx,
      cy,
      rx,
      ry,
      hat,
      n: 8,
      R: DA_VACH,
      reu: 0.4,
      vat: 0.36,
      RR: d ? REU : [0x3a2414, 0x6a4018, 0x9c6420, 0xd08c34, 0xf0bc5c, 0xffe09c],
    });
  // thớ đá ngang
  for (let y = 6; y < 46; y += 5)
    for (let x = 1; x < 31; x++) {
      const yy = y + Math.round(Math.sin(x * 0.5 + y) * 1.2);
      if (v.dac(x, yy) && bam(x >> 2, y, 89) > 0.5) v.px(x, yy, tron(v.mau(x, yy), 0x18121a, 0.42));
    }
  if (d === 0) {
    v.da(
      [
        [11, 47],
        [11, 38],
        [15, 33],
        [20, 36],
        [22, 47],
      ],
      0x100c12,
    );
    v.px(15, 41, 0xffb040);
    v.px(18, 41, 0xffb040);
  }
  v.vien(VIEN);
  chanCo(v, [1, 9, 24, 28], 47);
  return v;
}
function denTreo(v, x, y) {
  v.px(x, y, 0x3a2420);
  for (let k = 1; k <= 5; k++)
    for (let q = -2; q <= 2; q++)
      if (!(Math.abs(q) === 2 && (k === 1 || k === 5)))
        v.px(
          x + q,
          y + k,
          k === 1 || k === 5
            ? 0xa84a1c
            : q === -1 || q === 0
              ? 0xfff0b0
              : q === 2
                ? 0xe8842c
                : 0xffc454,
        );
  v.px(x, y + 6, 0xd84a24);
  v.px(x, y + 7, 0xa8321c);
}
const CAO = [
  "..s....s........",
  "..ss..ss........",
  "..gsssgt........",
  "..gggggt........",
  ".sgggggtt.......",
  "sgAggAgtt.......",
  "sgggggttt.......",
  ".kssgtttt....ss.",
  "..sssgttk...sgt.",
  "...ssgggt..sggt.",
  "...ssgggtt.sggt.",
  "..sssggggt.sgtt.",
  "..sssgggggtsgtk.",
  "..ssgggggttsgtk.",
  "..sgsgggggtggtk.",
  "..sgtsgggggtgtk.",
  "..sgtsggggttgtk.",
  "..sgtsgggttttk..",
  "..sgtsgggtttkk..",
  ".ssgtssggtttk...",
];
function tuongCao() {
  // tượng cáo ngồi, mặt mòn, rêu bám lưng: lưới ký tự (s sáng, g gốc, t tối, k khe, A mắt hổ phách)
  const v = new Tranh(16, 32);
  khoiDa(v, { cx: 8, cy: 28.2, rx: 7.8, ry: 3.8, hat: 91, n: 8, reu: 0.3 });
  const C = { s: DA[5], g: DA[4], t: DA[2], k: DA[1], A: 0xffb040 };
  CAO.forEach((h, y) =>
    [...h].forEach((c, x) => {
      if (c === ".") return;
      const reu = c !== "A" && c !== "k" && y > 6 && Math.sin(x * 0.9 + y * 0.45) > 0.62;
      v.px(x, y + 6, reu ? REU[c === "s" ? 5 : c === "g" ? 4 : 2] : C[c]);
    }),
  );
  v.vien(VIEN);
  chanCo(v, [0, 12], 31);
  return v;
}
function cong() {
  const v = new Tranh(32, 32);
  for (const x of [4.6, 27.4]) {
    for (let k = 0; k < 4; k++)
      khoiDa(v, {
        cx: x + (k % 2 ? 0.5 : -0.3),
        cy: 27.5 - k * 5.6,
        rx: 4.6 - k * 0.3,
        ry: 4,
        hat: 95 + k + x,
        n: 7,
        reu: k === 3 ? 0.6 : 0.25,
        vat: 0.5,
      });
  }
  // xà đá cong hai đầu
  for (let x = 0; x < 32; x++) {
    const c = Math.round(((x - 15.5) / 15.5) ** 2 * -2.4);
    for (let k = 0; k < 5; k++)
      v.px(
        x,
        5 + c + k,
        k === 0
          ? bam(x >> 1, 3, 9) > 0.4
            ? REU[4]
            : DA[5]
          : k === 1
            ? bam(x, 5, 9) > 0.6
              ? REU[3]
              : DA[4]
            : k === 4
              ? DA[1]
              : DA[3 - (x > 20 ? 1 : 0)],
      );
  }
  for (let x = 6; x < 26; x++) {
    v.px(x, 11, DA[3]);
    v.px(x, 12, DA[1]);
  }
  v.vien(VIEN);
  denTreo(v, 16, 13);
  for (const [x, n] of [
    [2, 7],
    [9, 5],
    [23, 8],
    [29, 5],
  ])
    for (let i = 0; i < n; i++) v.px(x + (i > 3 ? 1 : 0), 9 + i, i % 2 ? REU[3] : REU[2]);
  chanCo(v, [0, 7, 22, 29], 31);
  return v;
}
function tram() {
  const v = new Tranh(32, 32);
  const G = [0x2c1a1a, 0x4c2e28, 0x744a38, 0xa06c4a, 0xc89866];
  // sàn, cột, vách quây nửa
  for (let y = 26; y < 31; y++)
    for (let x = 2; x < 30; x++)
      v.px(
        x,
        y,
        y === 26
          ? G[4]
          : y === 30
            ? G[0]
            : (x + (y > 28 ? 3 : 0)) % 6 === 0
              ? G[1]
              : G[3 - (x > 20 ? 1 : 0)],
      );
  for (let y = 15; y < 26; y++)
    for (let x = 5; x < 27; x++) v.px(x, y, y < 20 ? 0x241820 : x % 4 === 0 ? G[1] : G[2]);
  for (let x = 5; x < 27; x++) v.px(x, 20, G[4]);
  for (const x of [4, 14, 26])
    for (let y = 14; y < 26; y++) {
      v.px(x, y, G[4]);
      v.px(x + 1, y, G[2]);
      v.px(x + 2, y, G[1]);
    }
  // mái cong phủ rêu
  for (let y = 2; y < 15; y++) {
    const t = (y - 2) / 12;
    const w = 5 + t * 9.6 + t ** 4 * 2;
    for (let x = Math.ceil(16 - w); x < 16 + w; x++) {
      const nga = (x + (y % 4 < 2 ? 0 : 1)) % 3;
      const r = Math.sin(x * 0.6 + y * 0.3) + Math.sin(x * 0.23 - y * 0.5) > 0.7;
      const l = 0.75 - (x - 10) * 0.018 - t * 0.2 - (nga === 0 ? 0.2 : 0);
      if (x >= 0 && x < 32)
        v.px(
          x,
          y,
          y === 14
            ? G[0]
            : r
              ? tong(REU, l)
              : tong([0x2a1c24, 0x443038, 0x64484c, 0x8a6660, 0xb48c7c], l),
        );
    }
  }
  for (const x of [0, 1, 30, 31]) {
    v.px(x, 12, 0x64484c);
    v.px(x, 13, 0x443038);
  }
  for (let x = 11; x < 21; x++) v.px(x, 1, 0xb48c7c);
  v.vien(VIEN);
  denTreo(v, 9, 14);
  denTreo(v, 22, 14);
  chanCo(v, [0, 29], 31);
  return v;
}
function denCot(_m, d) {
  const v = new Tranh(16, 32);
  if (d === 0) {
    v.khoi(
      [
        [5, 30.4, 1.5, 6, 6, 1.1],
        [6, 7, 1, 12, 6, 0.7],
        [3, 31, 1, 7.6, 31, 1],
      ],
      vo(GO, 301, 0.6),
      { dinh: 0.4, day: 1.8 },
    );
    v.vien(VIEN);
    denTreo(v, 11, 8);
  } else {
    // đèn đá ba tầng
    khoiDa(v, { cx: 8, cy: 28, rx: 6, ry: 3.6, hat: 303, reu: 0.4 });
    khoiDa(v, { cx: 8, cy: 21, rx: 2.8, ry: 6, hat: 304, n: 6 });
    for (let y = 10; y < 17; y++)
      for (let x = 4; x < 12; x++)
        v.px(x, y, x === 4 || x === 11 || y === 16 ? DA[2] : y < 12 ? 0xffc454 : 0xffeaa0);
    for (let y = 4; y < 11; y++) {
      const w = 1.4 + (y - 4) * 1.05;
      for (let x = Math.ceil(8 - w); x < 8 + w; x++)
        if (x >= 0 && x < 16)
          v.px(
            x,
            y,
            y < 7 ? REU[4 - (x > 8 ? 1 : 0)] : DA[4 - (x > 9 ? 2 : 0) - (y === 10 ? 1 : 0)],
          );
    }
    v.vien(VIEN);
  }
  chanCo(v, [1, 11], 31);
  return v;
}
function bia(_m, d) {
  const v = new Tranh(16, 32);
  khoiDa(v, { cx: 8, cy: 28.6, rx: 7.4, ry: 3.2, hat: 311, n: 8, reu: 0.5 });
  const ng = d === 0 ? 0 : 0.16;
  for (let y = 7; y < 28; y++)
    for (let x = 3; x < 13; x++) {
      const xx = Math.round(x + (28 - y) * ng - ng * 8);
      if (y < 9 && (x < 5 || x > 10)) continue;
      if (d === 1 && y < 13 && x > 4 + (y - 7) * 1.6) continue; // bia vỡ góc
      const l = x === 3 ? 0.9 : x === 12 ? 0.2 : 0.58 + (bam(x, y, 313) - 0.5) * 0.14;
      v.px(xx, y, y < 11 + bam(x, 1, 5) * 4 && x < 9 ? tong(REU, l) : tong(DA, l));
      // vạch khắc mòn (không phải chữ)
      if (y > 13 && y < 25 && (x === 6 || x === 9) && bam(x, y, 317) > 0.35) v.px(xx, y, DA[1]);
    }
  v.vien(VIEN);
  chanCo(v, [0, 12], 31);
  return v;
}
function mieu() {
  const v = new Tranh(16, 32);
  khoiDa(v, { cx: 8, cy: 28, rx: 7.8, ry: 3.8, hat: 321, n: 8, reu: 0.35 });
  for (let y = 15; y < 26; y++)
    for (let x = 3; x < 13; x++)
      v.px(x, y, x < 5 || x > 10 ? (x < 5 ? 0xc8542c : 0x8a2c20) : y < 17 ? 0x5a2420 : 0x1c1218);
  // tượng cáo vàng bên trong, hai ngọn nến
  for (const [x, y, c] of [
    [7, 21, 0xffd070],
    [8, 21, 0xffd070],
    [6, 20, 0xffa834],
    [9, 20, 0xffa834],
    [7, 22, 0xffc454],
    [8, 22, 0xe8842c],
    [7, 23, 0xffc454],
    [8, 23, 0xe8842c],
    [6, 24, 0xffa834],
    [9, 24, 0xd8701c],
    [7, 24, 0xffc454],
    [8, 24, 0xffa834],
  ])
    v.px(x, y, c);
  for (const x of [2, 13]) {
    v.px(x, 24, 0xfff4dc);
    v.px(x, 23, 0xffc454);
    v.px(x, 25, 0xe8dcc0);
  }
  for (let y = 7; y < 16; y++) {
    const t = (y - 7) / 8;
    const w = 2 + t * 5 + t ** 3 * 1.4;
    for (let x = Math.ceil(8 - w); x < 8 + w; x++)
      if (x >= 0 && x < 16)
        v.px(
          x,
          y,
          y === 15
            ? 0x3a1a1c
            : Math.sin(x * 1.1 + y * 0.6) > 0.55
              ? REU[4 - (x > 9 ? 1 : 0)]
              : tong(
                  [0x4a2024, 0x7a3430, 0xa85040, 0xd07c5c],
                  0.85 - x * 0.045 - (x % 3 === 0 ? 0.2 : 0),
                ),
        );
  }
  v.px(7, 6, 0xffd070);
  v.px(8, 6, 0xd8963a);
  v.px(7, 5, 0xffeaa0);
  v.vien(VIEN);
  chanCo(v, [0, 12], 31);
  return v;
}
function cau() {
  const v = new Tranh(32, 16);
  const G = [0x34241e, 0x5a3e2e, 0x84604a, 0xac8662, 0xd0ae82];
  for (let x = 1; x < 31; x++) {
    const tam = Math.floor(x / 4);
    const c = Math.round(-Math.sin((x / 31) * Math.PI) * 2.4);
    for (let y = 5; y < 13; y++)
      v.px(
        x,
        y + c,
        x % 4 === 3
          ? G[0]
          : y === 5
            ? G[4]
            : y === 12
              ? G[1]
              : bam(tam, y, 331) > 0.84
                ? REU[3]
                : G[2 + (bam(tam, 1, 333) > 0.5 ? 1 : 0)],
      );
    if (x % 9 === 2)
      for (let y = -4; y < 6; y++) {
        v.px(x, y + 5 + c, G[3]);
        v.px(x + 1, y + 5 + c, G[1]);
      }
  }
  for (let x = 2; x < 30; x++)
    v.px(x, 3 + Math.round(-Math.sin((x / 31) * Math.PI) * 2.4), x % 5 === 0 ? G[2] : G[4]);
  v.vien(VIEN);
  for (const x of [3, 12, 20, 27]) {
    v.px(x, 14, 0xcdeed6);
    v.px(x + 1, 14, 0x9ad0b8);
    v.px(x + 2, 15, 0xcdeed6);
  }
  return v;
}
function cayDo(_m, d) {
  const v = new Tranh(32, 16);
  v.khoi(
    d === 0
      ? [
          [4, 9.6, 4, 28, 9, 2.8],
          [18, 8, 1, 21, 2.4, 0.5],
          [25, 9, 0.8, 30, 4, 0.4],
        ]
      : [
          [27, 9.6, 4, 5, 10, 3],
          [12, 8, 1, 9, 2.4, 0.5],
        ],
    vo(GO, 341 + d, 1),
    { dinh: 0.5, day: 3.2 },
  );
  const cx = d === 0 ? 4 : 27.6;
  for (let y = 4; y < 15; y++)
    for (let x = Math.floor(cx - 3); x <= cx + 3; x++) {
      const q = Math.hypot((x + 0.5 - cx) / 2.8, (y + 0.5 - 9.6) / 4.2);
      if (q < 1)
        v.px(x, y, q > 0.82 ? GO[1] : q < 0.4 ? 0x1a1014 : Math.floor(q * 9) % 2 ? GO[4] : GO[3]);
    }
  v.vien(VIEN);
  for (const [x, y] of d === 0
    ? [
        [11, 5],
        [14, 6],
        [23, 6],
      ]
    : [
        [19, 5],
        [8, 7],
        [16, 6],
      ]) {
    v.px(x, y, 0xf99a3c);
    v.px(x + 1, y, 0xe2661e);
    v.px(x, y + 1, 0xf0dcbc);
  }
  chanCo(v, [1, 9, 20, 28], 15);
  return v;
}

/** slug -> { dang, ve(màu, dáng) }. */
export const HINH = {
  phong_do_long_cao: { dang: 4, ve: phong },
  tre_cao_rung_mi: { dang: 3, ve: tre },
  co_thu_ho_ly_reu_phu: { dang: 2, ve: coThu },
  dao_rung_cao_no: { dang: 3, ve: dao },
  lieu_ho_phach_ben_ao: { dang: 2, ve: lieu },
  goc_rong_lam_to_cao: { dang: 2, ve: goc },
  linh_moc_ho_phach: { dang: 2, ve: linhMoc },
  tung_gia_vat_reu: { dang: 2, ve: tung },
  cay_non_ven_rung: { dang: 3, ve: non },
  co_reu_rung_mi: { dang: 3, ve: co },
  hoa_cam_duoi_cao: { dang: 3, ve: hoaCao },
  nam_cam_duoi_tan: { dang: 2, ve: nam },
  bui_rung_tham: { dang: 3, ve: bui },
  la_phong_rung_tham: { dang: 2, ve: laPhong },
  duong_xi_long_cao: { dang: 3, ve: duongXi },
  reu_ho_phach_bam_da: { dang: 2, ve: reuDa },
  lau_long_cao_ven_ao: { dang: 3, ve: lau },
  dau_chan_cao_tren_dat: { dang: 1, ve: dauChan },
  linh_thao_ho_phach: { dang: 2, ve: linhThao },
  cuc_dai_ven_rung: { dang: 3, ve: (m, d) => cucDai(CUC[m], d) },
  chuong_tim_rung_mi: { dang: 3, ve: (m, d) => hoaChuong(CHUONG[m], d) },
  co_dai_tro_bong: { dang: 3, ve: (m, d) => coBong(CO[m], BONG_CO[m], d) },
  tham_hoa_li_ti: { dang: 3, ve: (m, d) => hoaLiTi(LI_TI[m], d) },
  canh_gay_goc_cua: { dang: 3, ve: canhGay },
  da_phu_reu_nhan: { dang: 4, ve: daReu },
  da_ho_phach_nut: { dang: 4, ve: daHoPhach },
  cuoi_xam_reu: { dang: 4, ve: cuoi },
  da_tang_hang_ho: { dang: 3, ve: daTang },
  da_dai_nam_nghieng: { dang: 3, ve: daDai },
  da_dung_nhu_moc: { dang: 2, ve: daDung },
  vach_da_yeu_vuc: { dang: 2, ve: vach },
  tuong_cao_da_reu: { dang: 1, ve: tuongCao },
  cong_da_hoi_coc: { dang: 1, ve: cong },
  tram_nghi_mi_anh: { dang: 1, ve: tram },
  den_long_ho_phach: { dang: 2, ve: denCot },
  bia_da_loi_rung: { dang: 2, ve: bia },
  mieu_tho_cao: { dang: 1, ve: mieu },
  cau_go_qua_ao: { dang: 1, ve: cau },
  cay_do_phu_nam: { dang: 2, ve: cayDo },
};
/** Khóm cỏ cao thay bụi lặp ở ô cỏ cao (`GID_BUSH`). */
export const CO_CAO = { so: 6, ve: coCao };
