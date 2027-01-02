// Cảnh quan Liệt Hổ Hoang vẽ RIÊNG từng loài (QUYET_DINH_M3 mục 96 điểm 5, #2714): trảng cỏ sắc khô nắng của Hổ tộc. Cách làm như `ho-lam-hai.mjs`:
// `HINH[slug] = { dang, ve(màu, dáng) -> Tranh }`, `màu` theo cột `Biến thể` của docs/canh-quan/liet_ho_hoang.md; mọi điểm ảnh đặc hẳn.
// Hai dấu riêng của vùng: tán cây DẸT xếp tầng như lọng, và đá phiến XẾP LỚP có vằn sẫm như vằn cọp (`phien`, `van`).
import { coBong, cucDai, hoaChuong, hoaLiTi } from "../bai-hoa.mjs";
import { bam, tong, Tranh, trongBai, tron } from "../net.mjs";
import { kho, khoiDa } from "./ho-lam-hai.mjs";

const DA = [0x3a2c20, 0x5c4833, 0x82694a, 0xa88b62, 0xccb083, 0xecd8ac];
const DA_CAM = [0x40241a, 0x6a3e26, 0x965c34, 0xbe8048, 0xdea968, 0xf6d49a];
const DA_XAM = [0x2c2826, 0x4a4440, 0x6c645a, 0x8f867a, 0xb4aa9a, 0xdad0bc];
const BUI_DAT = [0x9a7c40, 0xbc9a54, 0xdcbe78, 0xf4e2a8];
const GO = [0x24160f, 0x422a1b, 0x68452b, 0x926642, 0xbc8e60];
const GO_XAM = [0x25211f, 0x433c37, 0x675d54, 0x8e8274, 0xb8ab98];
const UA = [0x1d2410, 0x343d18, 0x525c24, 0x7a8034, 0xa8a64c, 0xd6cc76];
const SAM = [0x16201a, 0x273624, 0x3f5232, 0x617344, 0x8c985c, 0xbcc084];
const CAM = [0x44180e, 0x742c12, 0xa84a18, 0xd87428, 0xf4a548, 0xffd584];
const VANG = [0x4a3210, 0x7a5618, 0xac8024, 0xd8ac3c, 0xf4d368, 0xfff0a8];
const NEN_TOI = 0x80683a; // bóng tiếp đất trên cỏ khô
const VIEN = 0x1a1008;
const VAN = 0x2a1810; // vằn cọp

const o16 = () => new Tranh(16, 16);

/** Bóng tiếp đất bằng đốm ĐẶC so le, chỉ vào chỗ trống. */
function bong(v, cx, cy, rx, ry) {
  for (let y = Math.floor(cy - ry); y <= cy + ry; y++)
    for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
      const d = ((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2;
      if (d >= 1 || !v.s.inside(x, y) || v.s.alpha(x, y)) continue;
      if (d < 0.55 || (x + y) % 2 === 0) v.px(x, y, NEN_TOI);
    }
}
export const vo = (R, hat) => (x, y, s) => tong(R, s * 0.94 + (bam(x, y >> 2, hat) - 0.5) * 0.24);
/** Vẽ một PHẦN lên mặt riêng (có viền riêng) rồi đè lên `v`: phần trước đè phần sau mà vẫn tách lớp. */
export function phan(v, ve, { vien = VIEN, sang = 0.55 } = {}) {
  const t = new Tranh(v.w, v.h);
  ve(t);
  if (vien !== null) t.vien(vien, { sang, khuat: 0.8 });
  for (let y = 0; y < v.h; y++)
    for (let x = 0; x < v.w; x++) if (t.dac(x, y)) v.px(x, y, t.mau(x, y));
}
/** Cỏ sắc ôm chân vật: vài lá cong màu rơm, đầu lá sáng. */
function chanCo(v, ds, y0) {
  for (const x of ds) {
    const h = Math.floor(bam(x, y0, 5) * 3);
    kho(
      v,
      [
        [x, y0, x - 2, y0 - 2 - h, -0.4, 1],
        [x + 1, y0, x + 1, y0 - 4 - h, 0, 2],
        [x + 2, y0, x + 4, y0 - 3 + (h >> 1), 0.4, 2],
      ],
      [0x5e4a1c, 0x86692a, 0xb48e3a, 0xe0bc5c, 0xf8e498],
    );
  }
}

// ------------------------------------------------------------------ CÂY
const than = (v, ong, R, hat, dinh = 0.5, day = 2.6) =>
  phan(v, (t) => t.khoi(ong, vo(R, hat), { dinh, day }));
/** Các tầng tán dẹt (sau -> trước), mỗi tầng một viền riêng. */
const tang = (v, ds, R, hat, { la = 2.2, sangThem = 0.04, vien = VIEN } = {}) =>
  ds.forEach((c, i) => phan(v, (t) => t.tan(c, R, { hat: hat + i * 5, la, sangThem }), { vien }));

const XOAN = [
  {
    sau: [[[24, 21, 6, 2.8]]],
    ong: [
      [15, 46, 2.3, 17, 28, 1.5],
      [17, 28, 1.3, 9, 16, 0.7],
      [17, 28, 1.2, 25, 20, 0.6],
      [16, 24, 0.9, 18, 9, 0.6],
      [14, 46.5, 1, 9, 47, 0.5],
    ],
    tan: [
      [[8, 17, 7, 3.2]],
      [[24, 14, 6.6, 3]],
      [
        [16, 8, 10.4, 3.8],
        [13, 5.4, 6, 2.6],
      ],
    ],
  },
  {
    sau: [[[16, 18, 6, 3]]],
    ong: [
      [16, 46, 2.7, 16, 35, 2],
      [16, 35, 1.7, 7, 20, 0.8],
      [16, 35, 1.7, 24, 14, 0.8],
      [11, 28, 0.8, 4, 27, 0.5],
      [18, 46.5, 1.1, 24, 47, 0.5],
    ],
    tan: [
      [[4.6, 26, 4.2, 2.4]],
      [[8.6, 18, 8, 3.8]],
      [
        [22.6, 11.6, 9, 4.2],
        [24, 7.6, 5.6, 2.8],
      ],
    ],
  },
  {
    // ngả theo gió lưỡi dao, tán dồn một phía
    sau: [],
    ong: [
      [8, 46, 2.3, 10, 33, 1.6],
      [10, 33, 1.5, 20, 17, 0.8],
      [14, 26, 0.9, 25, 25, 0.5],
      [11, 30, 0.7, 4, 23, 0.4],
    ],
    tan: [
      [[25, 24.6, 6, 2.6]],
      [[13, 19, 5, 2.4]],
      [
        [21, 13.4, 10, 3.6],
        [24, 10, 6.6, 2.8],
      ],
    ],
  },
  {
    sau: [],
    ong: [
      [23, 42, 1.5, 24, 16, 0.7],
      [10, 46, 1.8, 9, 14, 0.8],
      [9.6, 30, 0.8, 16, 23, 0.5],
      [24, 28, 0.7, 28, 23, 0.4],
    ],
    tan: [
      [[25, 22, 5.6, 2.6]],
      [[24, 14.6, 6.6, 3.2]],
      [[15, 23, 4.4, 2.2]],
      [
        [8.6, 12, 8, 4],
        [9, 7.6, 5, 2.6],
      ],
    ],
  },
];
function xoan(m, d) {
  const v = new Tranh(32, 48);
  const R = m === 0 ? UA : SAM;
  const k = XOAN[d];
  tang(v, k.sau, R, 11 + d, { sangThem: -0.14 });
  than(v, k.ong, m === 0 ? GO : GO_XAM, 13 + d);
  tang(v, k.tan, R, 21 + d * 9 + m);
  // cành trụi thò khỏi tán: nắng gắt làm rụng một phần lá
  for (const [x0, y0, x1, y1] of [
    [[17, 6, 21, 1]],
    [[25, 7, 29, 2]],
    [[18, 11, 13, 6]],
    [[24, 12, 27, 6]],
  ][d])
    v.net(
      [
        [x0, y0],
        [x1, y1],
      ],
      GO_XAM[2],
    );
  chanCo(
    v,
    [
      [6, 20],
      [8, 21],
      [3, 14],
      [4, 21],
    ][d],
    47,
  );
  bong(v, [15, 16, 11, 16][d], 46.4, 11, 1.6);
  return v;
}
function keoLong(m, d) {
  // keo tán lọng 4 ô: thân trần cao, tán phẳng như mặt bàn nhô khỏi rừng
  const v = new Tranh(32, 64);
  const R = m === 0 ? SAM : UA;
  const k = [
    {
      ong: [
        [15, 62, 2.6, 17, 36, 1.7],
        [17, 36, 1.6, 7, 13, 0.7],
        [17, 36, 1.5, 26, 14, 0.7],
        [15, 28, 0.9, 17, 12, 0.6],
        [17, 44, 0.9, 26, 34, 0.5],
        [13, 62.4, 1.1, 8, 63, 0.5],
      ],
      sau: [[[16, 15, 13, 2.6]]],
      tan: [
        [[26, 33, 5, 2.4]],
        [
          [16, 10.4, 15, 3.6],
          [15, 7, 11, 3],
          [18, 5, 6, 2],
        ],
      ],
    },
    {
      ong: [
        [18, 62, 2.4, 14, 42, 1.7],
        [14, 42, 1.6, 21, 26, 1.1],
        [21, 26, 1, 16, 10, 0.7],
        [14, 42, 1.1, 5, 31, 0.6],
        [20, 27, 0.8, 28, 19, 0.5],
      ],
      sau: [],
      tan: [
        [[6, 30, 5.6, 2.6]],
        [[25, 20, 6.6, 2.8]],
        [
          [14, 9.4, 13, 3.6],
          [15, 6, 9, 2.8],
        ],
      ],
    },
  ][d];
  tang(v, k.sau, R, 31, { sangThem: -0.18 });
  than(v, k.ong, m === 0 ? GO : GO_XAM, 33 + d);
  tang(v, k.tan, R, 41 + d * 7);
  // tổ chim dồng dộc treo dưới tán
  for (const [x, y] of d === 0
    ? [
        [9, 15],
        [22, 16],
      ]
    : [
        [22, 24],
        [9, 13],
      ]) {
    v.px(x, y, GO[1]);
    for (const [a, b, c] of [
      [0, 1, 3],
      [-1, 2, 3],
      [0, 2, 2],
      [1, 2, 1],
      [-1, 3, 2],
      [0, 3, 0],
      [1, 3, 1],
    ])
      v.px(x + a, y + b, VANG[c]);
  }
  chanCo(v, d === 0 ? [5, 20] : [9, 22], 63);
  bong(v, 16, 62.2, 11, 1.6);
  return v;
}
function goi(m, d) {
  // cổ thụ gác rừng: thân vằn như lưng cọp, tán rực
  const v = new Tranh(64, 64);
  const R = m === 0 ? VANG : CAM;
  tang(
    v,
    d === 0
      ? [[[14, 32, 11, 4.6]], [[51, 31, 11, 4.6]], [[33, 24, 14, 6]]]
      : [[[12, 26, 10, 4]], [[50, 34, 12, 4.6]], [[36, 22, 14, 6]]],
    R,
    51,
    { sangThem: -0.2, la: 2.5 },
  );
  than(
    v,
    d === 0
      ? [
          [32, 58, 7, 31, 44, 5],
          [31, 44, 4.8, 36, 16, 2.2],
          [32, 42, 2.5, 12, 30, 1.3],
          [34, 38, 2.5, 53, 28, 1.2],
          [33, 27, 1.7, 21, 17, 1],
          [27, 59, 3.4, 12, 62, 1],
          [37, 59, 3.4, 52, 62, 1],
        ]
      : [
          [27, 59, 5.6, 25, 46, 4.4],
          [25, 46, 4.2, 16, 22, 2],
          [29, 48, 4.2, 43, 24, 2.2],
          [40, 32, 1.9, 54, 32, 1],
          [36, 59, 4.4, 31, 47, 3.8],
          [22, 60, 3, 7, 62, 1],
          [39, 60, 3, 56, 62, 1],
        ],
    [0x3c1e10, 0x6a3a1c, 0x9a5e2e, 0xc48848, 0xe6b878],
    53 + d,
    0.9,
    5,
  );
  // vằn: khía cong ăn từ hai mép vào giữa thân
  for (let y = 36; y < 60; y += 4)
    for (const h of [-1, 1]) {
      const yy = y + (h > 0 ? 2 : 0);
      const g = d === 0 ? 31 : 29;
      let x = g;
      while (v.dac(x + h, yy) && Math.abs(x - g) < 11) x += h;
      const n = 3 + Math.floor(bam(y, h, 55) * 4);
      for (let i = 0; i < n; i++)
        if (v.dac(x - h * i, yy + (i >> 1))) {
          v.px(x - h * i, yy + (i >> 1), VAN);
          if (i < n - 2) v.px(x - h * i, yy + 1 + (i >> 1), 0x5a2e16);
        }
    }
  tang(
    v,
    d === 0
      ? [
          [[10, 27, 10, 4]],
          [[55, 25, 8.4, 4]],
          [
            [21, 23, 11, 4.6],
            [16, 18, 8, 3.8],
          ],
          [
            [46, 20, 12, 5],
            [49, 15, 8, 3.6],
          ],
          [
            [32, 13, 15, 5.2],
            [35, 7.6, 10, 4],
          ],
        ]
      : [
          [[7.4, 25, 7, 3.6]],
          [[55, 30, 8.4, 4]],
          [
            [17, 18, 13, 5],
            [13, 12, 9, 4],
          ],
          [[36, 25, 8, 3.6]],
          [
            [45, 16.4, 14, 5.4],
            [47, 9.6, 10, 4.4],
          ],
        ],
    R,
    61 + d * 11 + m,
    { la: 2.5, sangThem: 0.06 },
  );
  // lá rụng quanh gốc
  for (let i = 0; i < 16; i++) {
    const x = 4 + bam(i, 67, d) * 56;
    const y = 58 + bam(i, 68, d) * 5;
    if (!v.dac(Math.round(x), Math.round(y))) v.px(x, y, R[3 + (i % 2)]);
  }
  chanCo(v, [3, 16, 44, 56], 63);
  bong(v, 32, 61.4, 26, 2.2);
  return v;
}
function gaoDo(m, d) {
  // gạo trụi lá, cành mọc vòng ngang, hoa to rực đầu cành
  const v = new Tranh(32, 48);
  const H =
    m === 0
      ? [0x5c100c, 0x9c2414, 0xd8431e, 0xff7a3a, 0xffc070]
      : [0x7a3408, 0xb8600e, 0xec9020, 0xffbe4c, 0xffeaa0];
  const T = [0x3a302c, 0x5e5048, 0x86766a, 0xae9e8c, 0xd6c8b2];
  const ong = [
    [
      [16, 46, 2.7, 16, 5, 0.8],
      [16, 33, 1, 5, 27, 0.6],
      [16, 31, 1, 27, 25, 0.6],
      [16, 21, 0.9, 7, 15, 0.5],
      [16, 19, 0.9, 25, 13, 0.5],
      [16, 11, 0.7, 11, 6, 0.4],
      [16, 11, 0.7, 21, 5, 0.4],
    ],
    [
      [13, 46, 2.6, 17, 25, 1.6],
      [17, 25, 1.4, 14, 7, 0.7],
      [15, 34, 1, 4, 30, 0.5],
      [16, 29, 1, 28, 21, 0.6],
      [17, 20, 0.8, 7, 14, 0.5],
      [16, 15, 0.8, 25, 9, 0.5],
    ],
    [
      [19, 46, 2.6, 15, 30, 1.8],
      [15, 30, 1.4, 7, 11, 0.7],
      [15, 30, 1.4, 23, 7, 0.7],
      [11, 21, 0.7, 3, 20, 0.4],
      [19, 18, 0.7, 28, 17, 0.4],
      [21, 12, 0.6, 15, 6, 0.4],
    ],
  ][d];
  than(v, ong, T, 71 + d, 0.4, 2.4);
  for (let y = 28; y < 45; y += 3) v.px(15 + ((y * 5) % 3), y, T[0]); // gai trên thân
  phan(
    v,
    (t) =>
      ong.slice(1).forEach(([x0, y0, , x1, y1], i) => {
        for (const [p, n] of [
          [1, 1],
          [0.58, 0],
          [0.26, 0],
        ]) {
          if (p < 0.3 && bam(i, d, 73) < 0.5) continue;
          const x = Math.round(x0 + (x1 - x0) * p);
          const y = Math.round(y0 + (y1 - y0) * p) - 1;
          for (const [a, b, c] of n
            ? [
                [-2, 0, 2],
                [-1, 0, 3],
                [0, 0, 1],
                [1, 0, 2],
                [2, 0, 1],
                [-1, -1, 4],
                [0, -1, 3],
                [1, -1, 3],
                [0, 1, 0],
                [-1, 1, 1],
                [1, 1, 0],
                [-2, -1, 3],
                [2, -1, 2],
              ]
            : [
                [-1, 0, 2],
                [0, 0, 1],
                [1, 0, 1],
                [-1, -1, 3],
                [0, -1, 4],
                [1, -1, 2],
              ])
            t.px(x + a, y + b, H[c]);
          if (n) t.px(x, y, 0xffe88a);
        }
      }),
    { sang: 0.45, vien: 0x30100a },
  );
  for (const [x, y] of [
    [6, 45],
    [24, 44],
    [26, 47],
    [10, 47],
  ]) {
    v.px(x, y, H[3]);
    v.px(x + 1, y, H[1]);
  }
  chanCo(v, d === 2 ? [10, 25] : [5, 20], 47);
  bong(v, [16, 13, 19][d], 46.4, 9, 1.5);
  return v;
}
function leVang(m, d) {
  // khóm le: lóng thẳng đốt sẫm, ngọn oằn, lá lưỡi mác
  const v = new Tranh(32, 48);
  const T =
    m === 0 ? [0x6a4a18, 0xa07a28, 0xd2ac44, 0xf4dc80] : [0x3a4218, 0x5e6a26, 0x8c983a, 0xbcc468];
  const L = m === 0 ? VANG : UA;
  const n = [7, 6, 8][d];
  for (let i = 0; i < n; i++) {
    const p = ((i * 3) % n) / (n - 1);
    const x0 = 11 + p * 10;
    const nga = (p - 0.5) * [22, 14, 26][d] + [0, 6, 0][d];
    const cao = 26 + bam(i, d, 81) * 15;
    phan(
      v,
      (t) => {
        let cu = [x0, 46];
        for (let k = 0; k <= cao; k++) {
          const q = k / cao;
          const x = x0 + nga * q * q;
          const y = 46 - k + q ** 5 * 6;
          t.px(x, y, k % 6 === 5 ? T[0] : T[2 + (i % 2)]);
          if (q < 0.8) t.px(x + 1, y, k % 6 === 5 ? T[0] : T[1]);
          cu = [x, y];
          if (q > 0.42 && k % 4 === i % 4)
            for (const h of [-1, 1])
              for (let j = 1; j < 5 + (k % 3); j++)
                t.px(x + h * j, y + j * 0.55 - 1, L[j < 2 ? 1 : h < 0 ? 4 : 3]);
        }
        for (let j = 0; j < 5; j++) t.px(cu[0] + (nga < 0 ? -j : j), cu[1] + j * 0.8, L[4]);
      },
      { sang: 0.4 },
    );
  }
  chanCo(v, [7, 21], 47);
  bong(v, 16, 46.2, 10, 1.6);
  return v;
}
function nucNac(m, d) {
  // bụi núc nác: nhiều thân, tán dẹt thưa, quả dài như lưỡi đao treo dưới tán
  const v = new Tranh(32, 32);
  const R = m === 0 ? UA : [0x3a200f, 0x5e3a18, 0x865a26, 0xb08038, 0xd6aa58, 0xf2d48c];
  than(
    v,
    [
      [
        [15, 30, 1.8, 8, 15, 0.8],
        [16, 30, 1.8, 24, 13, 0.8],
        [16, 28, 1.2, 16, 9, 0.7],
      ],
      [
        [12, 30, 2, 16, 18, 1.2],
        [16, 18, 1.1, 24, 10, 0.6],
        [15, 20, 1, 7, 12, 0.6],
      ],
      [
        [8, 30, 1.6, 7, 14, 0.7],
        [22, 30, 1.7, 24, 17, 0.8],
        [21, 26, 1, 15, 15, 0.6],
      ],
    ][d],
    GO,
    91 + d,
    0.4,
    2,
  );
  tang(
    v,
    [
      [[[7, 14.6, 6.6, 3.4]], [[25, 13, 6.4, 3.4]], [[16, 8, 9.4, 4.4]]],
      [[[7, 13, 6.4, 3.6]], [[22, 9.6, 9, 4.6]], [[14, 5.6, 6, 3]]],
      [[[24.6, 16, 6.8, 3.6]], [[8, 12, 7.4, 4]], [[17, 9, 6, 3.2]]],
    ][d],
    R,
    93 + d * 5 + m,
  );
  for (const [x, y, n] of [
    [
      [6, 17, 7],
      [10, 17, 5],
      [25, 16, 8],
    ],
    [
      [6, 16, 8],
      [25, 13, 7],
      [21, 14, 5],
    ],
    [
      [7, 15, 6],
      [24, 19, 7],
      [28, 18, 5],
    ],
  ][d])
    for (let i = 0; i < n; i++) {
      v.px(x + Math.round(Math.sin(i * 0.4) * 0.9), y + i, 0x3a1c10);
      v.px(x + 1 + Math.round(Math.sin(i * 0.4) * 0.9), y + i, i % 3 === 0 ? 0xc07838 : 0x8a4c22);
    }
  // gai nhọn đâm ra khỏi mép tán
  for (const [x, y, a] of [
    [
      [1, 11, -1],
      [30, 9, 1],
      [9, 3, -1],
    ],
    [
      [1, 9, -1],
      [30, 5, 1],
      [9, 2, -1],
    ],
    [
      [1, 8, -1],
      [30, 12, 1],
      [22, 5, 1],
    ],
  ][d]) {
    v.px(x, y, 0xf2e0b0);
    v.px(x - a, y + 1, GO[2]);
  }
  chanCo(v, [3, 23], 31);
  bong(v, 16, 30.2, 12, 1.6);
  return v;
}
function lieu(m, d) {
  const v = new Tranh(32, 32);
  const R = m === 0 ? VANG : [0x262c1c, 0x3e4830, 0x5e6a48, 0x848e66, 0xaeb48a, 0xd8dab4];
  const [gx, nx, r] = [
    [16, 17, 13],
    [9, 14, 12],
    [22, 16, 14],
  ][d];
  than(
    v,
    [
      [gx, 30, 2.4, nx, 9, 1.2],
      [nx, 15, 1, nx - 8, 9, 0.5],
      [nx, 13, 1, nx + 8, 8, 0.5],
    ],
    GO,
    101 + d,
  );
  // mành lá: dải rủ dài ngắn khác nhau từ vòm
  for (const lop of [0, 1])
    phan(
      v,
      (t) => {
        for (let i = 0; i < 17; i++) {
          const u = (i / 16) * 2 - 1;
          const x = nx + u * r + (lop ? 0 : 1);
          if (lop && Math.abs(u) < 0.32 && i % 2) continue;
          const y0 = 9 - Math.sqrt(1 - u * u) * 7.4 + lop * 1.6;
          const n = (lop ? 9 : 15) + bam(i, lop, 103 + d) * 7;
          for (let k = 0; k < n && y0 + k < 29; k++) {
            const g = Math.sin(k * 0.24 + i) * 0.9 + (k / n) * 1.6;
            t.px(
              x + g,
              y0 + k,
              R[
                Math.max(
                  0,
                  Math.min(
                    5,
                    (lop ? 3 : 1) - (u > 0.3 ? 1 : 0) + (k < 4 ? 1 : 0) + (i % 3 === 0 ? 1 : 0),
                  ),
                )
              ],
            );
            if (k % 3 === 1) t.px(x + g + 1, y0 + k, R[lop ? 2 : 1]);
          }
        }
        if (lop) t.tan([[nx, 5.4, r * 0.72, 4]], R, { hat: 105 + d, la: 2 });
      },
      { sang: 0.35 },
    );
  chanCo(v, [gx - 7, gx + 5], 31);
  bong(v, gx, 30.4, 9, 1.4);
  return v;
}
function cayNon(m, d) {
  const v = new Tranh(32, 32);
  const R = m === 0 ? SAM : CAM;
  than(
    v,
    [
      [
        [16, 30, 1.1, 17, 7, 0.6],
        [16.4, 20, 0.6, 9, 14, 0.4],
        [16.6, 16, 0.6, 24, 11, 0.4],
      ],
      [
        [9, 29, 1, 8, 12, 0.5],
        [23, 30, 1, 25, 9, 0.5],
        [24, 19, 0.5, 18, 14, 0.4],
      ],
      [
        [11, 30, 1, 20, 9, 0.6],
        [15, 21, 0.5, 9, 17, 0.4],
      ],
    ][d],
    GO,
    111,
    0.4,
    1.4,
  );
  tang(
    v,
    [
      [[[8, 14, 4.6, 2.6]], [[25, 11, 4.6, 2.6]], [[17, 6, 6, 3.4]]],
      [[[17, 14, 3.4, 2]], [[8, 11, 5.6, 3.8]], [[25, 8, 5.4, 4]]],
      [[[8, 16.6, 3.8, 2.2]], [[21, 8, 7, 4]]],
    ][d],
    R,
    113 + d * 3 + m,
    { la: 2 },
  );
  if (d === 2) {
    // cọc chống buộc dây
    for (let y = 12; y < 31; y++) {
      v.px(24 - (y - 12) * 0.1, y, GO[3]);
      v.px(25 - (y - 12) * 0.1, y, GO[1]);
    }
    for (let x = 17; x < 25; x++) v.px(x, 16 + ((x - 17) % 4 === 3 ? 1 : 0), 0xc85a2c);
  }
  chanCo(v, [[12], [6, 20], [8, 22]][d], 31);
  bong(v, [16, 16, 14][d], 30.4, 8, 1.3);
  return v;
}
function mua(m, d) {
  const v = new Tranh(32, 32);
  const H =
    m === 0 ? [0xa03614, 0xe06424, 0xff9a44, 0xffd890] : [0xb87838, 0xe8ae62, 0xfcd89a, 0xfff6dc];
  than(
    v,
    [
      [15, 30, 1.8, 8, 16, 0.8],
      [16, 30, 1.8, 24, 15, 0.8],
      [16, 28, 1.2, 15, 9, 0.7],
    ],
    GO,
    121 + d,
    0.4,
    2,
  );
  const C = [
    [[[7, 17, 6, 4.6]], [[25, 16, 6, 4.6]], [[16, 11, 9, 6.4]]],
    [[[24, 18, 7, 4.8]], [[9, 13, 8, 6]], [[20, 9, 6.6, 4.6]]],
    [[[16, 19, 8, 4]], [[7, 12, 6, 5]], [[23, 11, 8, 6]]],
  ][d];
  tang(v, C, SAM, 123 + d * 5, { sangThem: -0.06 });
  // hoa năm cánh rải theo từng tầng tán
  C.forEach(([[cx, cy, rx, ry]], i) => {
    for (let k = 0; k < 6 + i; k++) {
      const g = k * 2.4 + i;
      const r = Math.sqrt((k + 0.4) / (6 + i)) * 0.86;
      const x = Math.round(cx + Math.cos(g) * rx * r);
      const y = Math.round(cy + Math.sin(g) * ry * r - 0.6);
      for (const [a, b, c] of [
        [0, -1, 3],
        [-1, 0, 2],
        [1, 0, 1],
        [0, 1, 0],
      ])
        v.px(x + a, y + b, H[c]);
      v.px(x, y, 0xfff0a0);
    }
  });
  for (const [x, y] of [
    [5, 28],
    [25, 27],
    [22, 30],
  ])
    v.px(x, y, H[2]);
  chanCo(v, [4, 22], 31);
  bong(v, 16, 30.4, 10, 1.5);
  return v;
}
function khoKhom(m, d) {
  const v = new Tranh(32, 32);
  const R = m === 0 ? GO_XAM : [0x32120c, 0x5a2616, 0x884024, 0xb4643a, 0xdc9464];
  than(
    v,
    [
      [
        [9, 30, 3, 12, 20, 2.2],
        [12, 20, 2, 23, 14, 1.2],
        [23, 14, 1, 29, 18, 0.4],
        [19, 16, 0.9, 22, 5, 0.4],
        [15, 18, 0.9, 13, 7, 0.4],
        [24, 14, 0.7, 28, 8, 0.4],
        [10, 25, 0.9, 3, 19, 0.4],
      ],
      [
        [21, 30, 3, 19, 19, 2.2],
        [19, 19, 1.8, 9, 15, 1],
        [9, 15, 0.8, 3, 19, 0.4],
        [13, 16, 0.8, 9, 5, 0.4],
        [18, 18, 1, 20, 6, 0.4],
        [20, 21, 1, 28, 14, 0.4],
        [22, 30, 1.2, 29, 31, 0.5],
      ],
      [
        // gãy ngang, mảnh dằm chĩa nhọn
        [16, 30, 4, 16, 16, 2.8],
        [14.6, 16, 1, 13, 8, 0.3],
        [17, 16, 1.2, 19, 5, 0.3],
        [18, 22, 1.2, 28, 17, 0.4],
        [13, 30, 1.3, 5, 31, 0.5],
      ],
    ][d],
    R,
    131 + d,
    0.5,
    3,
  );
  // ba vệt vuốt cào lộ gỗ non
  const [cx, cy] = [
    [10, 23],
    [19, 22],
    [15, 20],
  ][d];
  for (const k of [0, 1, 2])
    for (let i = 0; i < 5; i++)
      if (v.dac(cx + k * 2 - (i >> 1), cy + i))
        v.px(cx + k * 2 - (i >> 1), cy + i, i === 0 ? 0xf6d8a0 : 0xd89c5c);
  chanCo(
    v,
    [
      [15, 2],
      [12, 26],
      [7, 22],
    ][d],
    31,
  );
  bong(v, [11, 20, 16][d], 30.4, 9, 1.4);
  return v;
}
function linhMoc(m, d) {
  // lá mọc thành ngọn lửa nhỏ, gân sáng chạy dọc thân
  const v = new Tranh(32, 48);
  const H =
    m === 0 ? [0x2c6a44, 0x4cac6c, 0x9cf0a4, 0xf4ffd8] : [0x1f5a7a, 0x3a9cc0, 0x8ce4f0, 0xf0fffa];
  const T = [0x1c1214, 0x34221f, 0x53382e, 0x7a5640, 0xa67e5c];
  const ong =
    d === 0
      ? [
          [16, 46, 2.8, 18, 32, 1.8],
          [18, 32, 1.7, 13, 18, 1.1],
          [13, 18, 1, 17, 7, 0.5],
          [18, 31, 1.1, 27, 20, 0.5],
          [15, 24, 1, 5, 17, 0.5],
          [14, 46.6, 1.1, 7, 47, 0.5],
        ]
      : [
          [15, 46, 3, 14, 31, 2],
          [14, 31, 1.7, 5, 14, 0.6],
          [14, 31, 1.7, 21, 19, 1],
          [21, 19, 0.9, 19, 7, 0.5],
          [20, 22, 0.8, 28, 15, 0.4],
          [17, 46.6, 1.1, 25, 47, 0.5],
        ];
  than(v, ong, T, 141 + d, 0.6, 3);
  for (let i = 0; i < 3; i++) {
    const [x0, y0, , x1, y1] = ong[i];
    v.net(
      [
        [x0, y0 - 1],
        [x1, y1],
      ],
      (_k, t) => (Math.sin(t * 13 + i) > -0.1 ? H[2] : H[1]),
    );
  }
  phan(
    v,
    (t) =>
      ong.slice(1, 5).forEach(([x0, y0, , x1, y1], i) => {
        for (let k = 0; k < 7; k++) {
          const p = 0.4 + k * 0.1;
          const x = x0 + (x1 - x0) * p + (bam(k, i, 143) - 0.5) * 7;
          const y = y0 + (y1 - y0) * p + (bam(k, i, 145) - 0.3) * 4;
          const n = 4 + bam(k, i, 147) * 4;
          for (let j = 0; j < n; j++) {
            const w = Math.sin(((j + 0.8) / n) * Math.PI) * 1.7;
            for (let q = -Math.round(w); q <= Math.round(w); q++)
              t.px(
                x + q + Math.sin(j * 0.9) * 0.6,
                y - j,
                H[Math.abs(q) >= w - 0.4 ? (q < 0 ? 1 : 0) : j < n * 0.4 && q === 0 ? 3 : 2],
              );
          }
        }
      }),
    { vien: 0x14241c, sang: 0.45 },
  );
  for (const [x, y] of [
    [5, 38],
    [26, 36],
    [28, 42],
    [4, 43],
  ]) {
    v.px(x, y, H[3]);
    v.px(x, y + 1, H[1]);
  }
  chanCo(v, [8, 21], 47);
  bong(v, 16, 46.4, 10, 1.6);
  return v;
}

// ------------------------------------------------------------------ THẢM (16 x 16)
const CO = [
  [0x6e4e18, 0x9c6e22, 0xcc9634, 0xf0c45c, 0xfff0b0],
  [0x4c3418, 0x725024, 0x9a7236, 0xc49a54, 0xeccc8c],
  [0x2a2618, 0x443e24, 0x665c34, 0x908450, 0xd0c084],
];
function co(m, d) {
  // lá dài cứng, ngả cùng một phía theo gió lưỡi dao, đầu lá bén sáng
  const v = o16();
  const D = [
    [
      [6, 15, 3, 6, -0.6, 1],
      [7, 15, 7, 2, 0.4, 2],
      [8, 15, 12, 4, 0.8, 2],
      [9, 15, 15, 8, 1, 1],
      [6, 15, 1, 11, -0.4, 1],
    ],
    [
      [4, 15, 3, 7, 0, 2],
      [5, 15, 9, 6, 0.6, 1],
      [11, 12, 9, 2, 0, 1],
      [11, 12, 14, 3, 0.6, 2],
      [12, 12, 15, 8, 0.6, 1],
    ],
    [
      [3, 14, 1, 8, 0, 1],
      [4, 14, 6, 5, 0.4, 2],
      [9, 15, 8, 8, 0, 1],
      [10, 15, 13, 4, 0.8, 2],
      [11, 15, 15, 10, 0.6, 1],
    ],
  ][d];
  kho(v, D, CO[m]);
  for (const [, , x, y] of D) v.px(x, y, CO[m][4]);
  return v;
}
function hoa(m, d) {
  // hoa vằn: cánh cam có sọc sẫm
  const v = o16();
  const H =
    m === 0 ? [0x7a2410, 0xd9642b, 0xff9a4a, 0xffd890] : [0xa8641c, 0xf0a04a, 0xffcc80, 0xfff2cc];
  const L = [0x343d18, 0x525c24, 0x7a8034];
  const D = [
    [
      [8, 4, 2],
      [3, 8, 1],
      [13, 9, 1],
    ],
    [
      [5, 6, 2],
      [12, 5, 2],
      [9, 11, 1],
    ],
    [
      [4, 5, 1],
      [10, 4, 2],
      [13, 11, 1],
    ],
  ][d];
  for (const [x, y] of D)
    v.net(
      [
        [8 + (x - 8) * 0.4, 15],
        [x, y],
      ],
      L[1],
    );
  kho(
    v,
    [
      [7, 15, 2, 12, 0, 1],
      [9, 15, 14, 13, 0, 2],
      [8, 15, 6, 10, 0, 2],
    ],
    L,
  );
  for (const [x, y, r] of D) {
    const P =
      r > 1
        ? [
            [-2, -1, 2],
            [-1, -2, 3],
            [0, -2, 0],
            [1, -2, 2],
            [2, -1, 1],
            [-1, -1, 3],
            [0, -1, 2],
            [1, -1, 0],
            [-2, 0, 0],
            [-1, 0, 2],
            [1, 0, 1],
            [2, 0, 1],
            [-1, 1, 1],
            [0, 1, 0],
            [1, 1, 1],
          ]
        : [
            [-1, 0, 2],
            [1, 0, 1],
            [0, -1, 3],
            [0, 1, 0],
            [-1, -1, 2],
            [1, -1, 0],
          ];
    for (const [a, b, c] of P) v.px(x + a, y + b, H[c]);
    v.px(x, y, 0xffe070);
  }
  v.vien(0x3a1c0c, { sang: 0.45, khuat: 0.65 });
  return v;
}
function duongXi(m, d) {
  const v = o16();
  const R =
    m === 0
      ? [0x243a22, 0x3e5e34, 0x64884a, 0x98b468, 0xe0d488]
      : [0x363a24, 0x545a38, 0x7c8054, 0xa8a874, 0xe4cc90];
  const tau = (x0, y0, x1, y1, u) => {
    for (let i = 0; i <= 12; i++) {
      const t = i / 12;
      const x = x0 + (x1 - x0) * t;
      const y = y0 + (y1 - y0) * t - u * 4 * t * (1 - t);
      const l = Math.min(3, (1 - t) * 4.2) * Math.min(1, t * 5);
      const doc = Math.abs(x1 - x0) > Math.abs(y1 - y0);
      if (i % 2 === 0)
        for (let k = 1; k <= l; k++) {
          const c = k + 1 > l ? 4 : 3; // viền lá khô
          v.px(doc ? x : x - k, doc ? y - k : y + k * 0.5, R[c]);
          v.px(doc ? x : x + k, doc ? y + k : y + k * 0.5, R[1]);
        }
      v.px(x, y, R[2]);
    }
  };
  for (const a of [
    [
      [8, 14, 1, 7, 1.8],
      [8, 14, 15, 8, 1.8],
      [8, 14, 9, 2, 0],
    ],
    [
      [11, 14, 1, 9, 2.6],
      [11, 14, 9, 2, 0],
      [11, 14, 15, 6, 0],
    ],
  ][d])
    tau(...a);
  return v;
}
function nam(m, d) {
  const v = o16();
  const M =
    m === 0
      ? [0x5e2c12, 0x94501e, 0xc87a34, 0xeca85c, 0xffdca0]
      : [0x3a1c12, 0x5e321e, 0x8a5030, 0xb47a4c, 0xe0b084];
  const T = [0x8a7450, 0xc8b080, 0xf2e2b8];
  const ds =
    d === 0
      ? [
          [12.4, 8, 2.6, 6],
          [3.2, 10.4, 2.2, 4],
          [7.6, 5, 4.2, 9],
        ]
      : [
          [5, 7, 3.6, 7],
          [11.6, 10, 3, 4],
          [12.4, 4.4, 2, 5],
        ];
  for (const [cx, cy, r, chan] of ds) {
    for (let y = 0; y < chan; y++) {
      v.px(cx - 1, cy + 1 + y, T[2]);
      v.px(cx, cy + 1 + y, T[y < 2 ? 0 : 1]);
    }
    for (let y = Math.floor(cy - r); y <= cy + 1; y++)
      for (let x = Math.floor(cx - r - 1); x <= cx + r + 1; x++) {
        const nx = (x + 0.5 - cx) / (r + 0.5);
        const ny = (y + 0.5 - cy - 1) / (r * 0.8 + 0.6);
        if (nx * nx + ny * ny > 1 || ny > 0) continue;
        // vằn đồng tâm trên mũ
        const vong = Math.abs(ny + nx * nx * 0.3 + 0.55) < 0.12;
        v.px(x, y, y >= cy ? M[0] : vong ? M[1] : tong(M, 0.44 - nx * 0.34 - ny * 0.42));
      }
  }
  v.vien(0x2a140a);
  return v;
}
function reu(m, d) {
  const v = o16();
  const R =
    m === 0 ? [0x3a4420, 0x56622c, 0x7c883e, 0xa8ae5c] : [0x4e3818, 0x745426, 0x9c783a, 0xc8a25c];
  const C =
    d === 0
      ? [
          [6, 10, 5, 3],
          [11.4, 6, 3.4, 2.2],
          [12, 12.6, 2.4, 1.6],
        ]
      : [
          [9, 6, 5, 2.6],
          [4, 11, 3, 2],
          [10.6, 12, 3.6, 2],
        ];
  for (let y = 0; y < 16; y++)
    for (let x = 0; x < 16; x++)
      for (const [cx, cy, rx, ry] of C) {
        const q =
          ((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2 + (bam(x, y, 153) - 0.5) * 0.5;
        if (q < 1)
          v.px(x, y, tong(R, 0.86 - q * 0.5 - (y - cy) * 0.08 + (bam(x, y, 155) - 0.5) * 0.3));
      }
  return v;
}
const GAI = [
  [0x14180e, 0x262e18, 0x404a24, 0x646e36, 0x949a54, 0xc8c484],
  [0x20260f, 0x3a441a, 0x5a662a, 0x84903e, 0xb4b85e, 0xe0dc90],
];
function bui(m, d) {
  const v = o16();
  const C = [
    [
      [5, 11, 4.4, 3.4],
      [11, 11.4, 4.2, 3.2],
      [8, 8.6, 4.8, 3.4],
    ],
    [
      [8, 10.8, 6.8, 3.8],
      [10.4, 8, 3.6, 2.8],
    ],
    [
      [4.6, 10.4, 3.8, 3.8],
      [11.4, 12, 3.6, 2.8],
    ],
  ][d];
  v.tan(C, GAI[m], { hat: 161 + d, la: 2 });
  v.vien(VIEN);
  // gai trắng ngà chĩa ra
  for (const [x, y, a] of [
    [
      [2, 5, -1],
      [8, 3, 0],
      [14, 6, 1],
    ],
    [
      [1, 6, -1],
      [7, 4, 0],
      [14, 4, 1],
    ],
    [
      [1, 5, -1],
      [6, 4, 0],
      [14, 8, 1],
    ],
  ][d]) {
    v.px(x, y, 0xfff0c4);
    v.px(x - a, y + 1, 0xc8a870);
  }
  if (d === 2)
    for (const [x, y] of [
      [4, 9],
      [11, 11],
      [6, 12],
    ])
      v.px(x, y, 0xe8602c);
  return v;
}
function lau(m, d) {
  const v = o16();
  const L = [0x5c5224, 0x887a34, 0xb8a450];
  const B =
    m === 0 ? [0x6c4a30, 0x9c7450, 0xc8a47c, 0xf0dab4] : [0x7a7468, 0xa8a294, 0xd4d0c0, 0xfffcec];
  const D = [
    [
      [4, 15, 1, 4],
      [8, 15, 7, 1],
      [12, 15, 13, 5],
    ],
    [
      [5, 15, 2, 7],
      [8, 15, 5, 2],
      [11, 15, 12, 3],
    ],
    [
      [4, 15, 4, 3],
      [10, 15, 10, 6],
      [12, 15, 14, 1],
    ],
  ][d];
  for (const [x0, y0, x1, y1] of D)
    kho(
      v,
      [
        [x0, y0, x1, y1, 0.4, 1],
        [x0 + 1, y0, x1 + 3, y1 + 7, 0.5, 2],
      ],
      L,
    );
  for (const [, , x, y] of D)
    for (let k = 0; k < 6; k++) {
      const w = k === 0 || k === 5 ? 0 : 1;
      for (let a = -w; a <= w; a++)
        v.px(x + a + k * 0.35, y + k, B[a < 0 ? 3 : a === 0 ? 2 : k % 2 ? 1 : 0]);
    }
  return v;
}
function thao(m, d) {
  const v = o16();
  const L = m === 0 ? [0x33502a, 0x5a7c3c, 0x90b45c] : [0x2c4e50, 0x4a7c7c, 0x80b4aa];
  const S = m === 0 ? [0xb4f48c, 0xfaffd4] : [0x8ce8f4, 0xeeffff];
  const D =
    d === 0
      ? [
          [8, 15, 2, 7, -1],
          [8, 15, 5, 3, -0.4],
          [8, 15, 11, 3, 0.4],
          [8, 15, 14, 8, 1],
        ]
      : [
          [7, 15, 1, 10, -1],
          [7, 15, 7, 2, 0],
          [8, 15, 13, 5, 1],
          [8, 15, 15, 11, 0.6],
        ];
  for (const [x0, y0, x1, y1, u] of D) {
    kho(
      v,
      [
        [x0, y0, x1, y1, u, 1],
        [x0 + 1, y0, x1 + 1, y1 + 1, u, 0],
      ],
      L,
    );
    v.px(x1, y1, S[1]);
    for (const [a, b] of [
      [0, -1],
      [-1, 0],
      [1, 0],
      [0, 1],
    ])
      v.px(x1 + a, y1 + b, S[0]);
  }
  return v;
}
function datNut(m, d) {
  // mảng đất nứt chân chim, mép vểnh bắt nắng
  const v = o16();
  const R =
    m === 0 ? [0x7a5a2c, 0xa27c40, 0xc8a05a, 0xe6c88a] : [0x5c4024, 0x825e36, 0xa67e4c, 0xcca874];
  const tam = [];
  for (let i = 0; i < 7; i++) tam.push([bam(i, d, 171) * 16, bam(i, d, 173) * 14 + 1]);
  for (let y = 0; y < 16; y++)
    for (let x = 0; x < 16; x++) {
      const q =
        ((x - 7.5) / 7.8) ** 2 +
        ((y - 8.5) / [5.4, 6.4, 4.6][d]) ** 2 +
        (bam(x >> 1, y >> 1, 175) - 0.5) * 0.4;
      if (q > 1) continue;
      const k = tam.map(([a, b]) => Math.hypot(x - a, (y - b) * 1.3)).sort((a, b) => a - b);
      const nut = k[1] - k[0];
      v.px(x, y, nut < 0.9 ? R[0] : nut < 1.9 ? R[3] : bam(x, y, 177) > 0.75 ? R[1] : R[2]);
    }
  return v;
}
function dauHo(m) {
  // dấu chân hổ: đệm lớn + bốn ngón tròn, không in vuốt
  const v = o16();
  const c = m === 0 ? 0x6a4a28 : 0x4c3420;
  const s = m === 0 ? 0xdcb47c : 0xb08a5c;
  for (const [x, y] of [
    [1, 8],
    [8, 1],
  ]) {
    for (const [a, b] of [
      [2, 3],
      [3, 3],
      [4, 3],
      [1, 4],
      [2, 4],
      [3, 4],
      [4, 4],
      [5, 4],
      [2, 5],
      [3, 5],
      [4, 5],
      [0, 2],
      [2, 0],
      [4, 0],
      [6, 2],
      [0, 1],
      [2, 1],
      [4, 1],
      [6, 1],
    ])
      v.px(x + a, y + b, c);
    for (const a of [2, 3, 4]) v.px(x + a, y + 6, s);
  }
  return v;
}
function canhGay(m, d) {
  const v = o16();
  const R = m === 0 ? GO : GO_XAM;
  phan(v, (t) =>
    t.khoi(
      [
        [
          [1, 11, 1, 14, 6, 0.8],
          [7, 9, 0.7, 6, 4, 0.4],
          [10, 7.4, 0.6, 13, 11, 0.4],
        ],
        [
          [2, 5, 0.9, 13, 11, 1],
          [8, 8, 0.6, 11, 4, 0.4],
        ],
        [
          [3, 13, 0.9, 11, 9, 0.8],
          [6, 5, 0.7, 14, 4, 0.6],
        ],
      ][d],
      vo(R, 181 + d),
      { dinh: 0.4, day: 1.4 },
    ),
  );
  for (let i = 0; i < 6; i++) {
    const x = Math.round(1 + bam(i, d, 183) * 13);
    const y = Math.round(3 + bam(i, d, 185) * 11);
    v.px(x, y, CAM[3 + (i % 2)]);
    v.px(x + 1, y, CAM[2]);
  }
  return v;
}
/** CỎ CAO: sáu khóm khác dáng, màu lục úa sẫm chân, ngọn vàng để vẫn nhận ra là cỏ cao. */
function coCao(d) {
  const v = o16();
  const C = [
    [0x3a3e18, 0x5c5e22, 0x8a842e, 0xc0ac44, 0xf6e08c],
    [0x4a3414, 0x74541e, 0xa47c2c, 0xd8ac48, 0xffe6a0],
  ][d % 2];
  const chan = (x) => 15 - ((x - 7.5) / 7.5) ** 2 * 3;
  const n = [15, 13, 14, 15, 12, 14][d];
  for (let i = 0; i < n; i++) {
    const x = 3.4 + ((i * 4) % n) * (8.4 / n);
    const h = (8 + bam(i * 7, d, 191) * 6.4) * (1 - Math.abs(x - 7.5) * 0.05);
    const ng =
      (x - 7.5) * [0.6, 0.9, 0.3, 1, 0.5, 0.7][d] +
      [1.6, 0, 3, -0.6, 2, 0.8][d] +
      (bam(i, d, 193) - 0.5) * 2;
    kho(v, [[x, chan(x), x + ng, chan(x) - h, 0.3, i % 3]], C);
    if (i % 2 === 0) v.px(x + ng, chan(x) - h, C[4]);
  }
  if (d >= 3)
    for (const [x, y] of [
      [
        [4, 3],
        [10, 1],
      ],
      [
        [6, 1],
        [12, 4],
      ],
      [
        [3, 5],
        [8, 2],
        [13, 3],
      ],
    ][d - 3])
      for (let k = 0; k < 4; k++) {
        v.px(x + k * 0.4, y + k, 0xf0c878);
        v.px(x + 1 + k * 0.4, y + k, 0xa8703c);
      }
  v.vien(0x2e2810, { sang: 0.4, khuat: 0.6 });
  return v;
}

// ------------------------------------------------------------------ ĐÁ + CẢNH
/** Vằn cọp: khía sẫm thưa ăn ngang mặt đá đã vẽ, đậm ở mép, đứt giữa. */
function van(v, hat, buoc = 5, y0 = 0) {
  for (let y = y0; y < v.h; y += buoc)
    for (let x = 0; x < v.w; x++) {
      const yy = Math.round(y + Math.sin(x * 0.45 + hat + y) * 1.3 + (bam(y, hat, 3) - 0.5) * 2);
      if (!v.dac(x, yy) || !v.dac(x, yy - 1) || bam(x >> 2, y, hat + 1) < 0.46) continue;
      v.px(x, yy, tron(v.mau(x, yy), VAN, 0.6));
    }
}
const da = (v, ds, chung = {}) => {
  for (const k of ds) khoiDa(v, { R: DA, RR: BUI_DAT, ...chung, ...k });
};
/** Nền đá dăm lẫn cát trải kín bề ngang ô: các ô đá cạnh nhau nối thành một bãi liền, không hở cỏ thành hàng. */
function nenDa(v, y0, hat) {
  for (let x = 0; x < v.w; x++) {
    const tren =
      y0 + Math.round(Math.sin((x / v.w) * Math.PI * 4 + hat) * 1.4 + bam(x >> 1, hat, 7) * 2);
    for (let y = tren; y < v.h; y++) {
      if (!trongBai(x, y, v.w, v.h, hat)) continue;
      const h = bam(x >> 1, y >> 1, hat);
      v.px(
        x,
        y,
        y === tren
          ? BUI_DAT[2]
          : h > 0.7
            ? DA[3]
            : h > 0.42
              ? BUI_DAT[0]
              : h > 0.16
                ? DA[2]
                : DA[1],
      );
    }
  }
}
/**
 * Phiến đá xếp lớp: mặt trên dẹt bắt nắng, vách trước có vân ngang và vằn sẫm. `[cx, tren, rx, cao, bảng màu, lệch vân]`, vẽ sau -> trước.
 */
function phien(v, ds, hat) {
  ds.forEach(([cx, tren, rx, cao, R = DA], i) =>
    phan(
      v,
      (t) => {
        const ry = Math.max(1.4, rx * 0.26);
        for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
          const u = (x + 0.5 - cx) / rx;
          if (Math.abs(u) > 1) continue;
          const c = Math.sqrt(1 - Math.abs(u) ** 3) * ry;
          const me = (bam(x >> 1, i, hat) - 0.5) * 1.4;
          const mep = tren + ry + c + me;
          const day = mep + cao * (1 - u ** 6 * 0.5) + (bam(x, i, hat + 2) - 0.5) * 1.6;
          for (let y = Math.floor(tren + ry - c + me * 0.5); y <= day; y++) {
            if (y <= mep) {
              t.px(x, y, bam(x >> 1, y, hat + 4) > 0.82 ? R[3] : y > mep - 1 ? R[5] : R[4]);
              continue;
            }
            const s = y - mep;
            const lop = Math.floor(s + Math.sin(x * 0.35 + i) * 0.8);
            let l =
              0.58 -
              u * 0.3 -
              (s / cao) * 0.18 +
              (lop % 4 === 0 ? -0.16 : lop % 4 === 1 ? 0.08 : 0);
            l += (bam(x, y >> 1, hat + 6) - 0.5) * 0.12;
            t.px(
              x,
              y,
              lop % 5 === 3 && bam(x >> 2, lop + i * 9, hat + 8) > 0.5
                ? tron(R[0], VAN, 0.6)
                : tong(R, l),
            );
          }
        }
      },
      { sang: 0.7 },
    ),
  );
}
function daNau(_m, d) {
  const v = o16();
  nenDa(v, 2, 601 + d);
  if (d === 0)
    phien(
      v,
      [
        [8, 5, 7.4, 4],
        [6.6, 1.6, 5.2, 3],
      ],
      201,
    );
  else if (d === 1)
    phien(
      v,
      [
        [11, 1, 4.6, 8, DA_CAM],
        [4.6, 7, 4.2, 4],
      ],
      203,
    );
  else if (d === 2) {
    da(v, [{ cx: 8, cy: 9, rx: 7.6, ry: 6, hat: 205, n: 6 }]);
    van(v, 206, 4, 3);
  } else
    phien(
      v,
      [
        [6, 2, 5.4, 6],
        [12, 7.4, 3.6, 3.6, DA_XAM],
      ],
      207,
    );
  v.vien(VIEN);
  if (d % 2) chanCo(v, [d === 1 ? 7 : 1], 15);
  return v;
}
function daBui(_m, d) {
  // bụi vàng trùm lưng đá, chỉ hở mặt phía dưới
  const v = o16();
  nenDa(v, 2, 611 + d);
  da(
    v,
    [
      [{ cx: 8, cy: 9, rx: 7.4, ry: 6.4, hat: 211, reu: 0.7 }],
      [
        { cx: 5.6, cy: 9.6, rx: 5.4, ry: 5.4, hat: 213, reu: 0.65, R: DA_XAM },
        { cx: 12, cy: 9, rx: 3.8, ry: 6, hat: 214, n: 5, reu: 0.6 },
      ],
      [{ cx: 8, cy: 10, rx: 7.6, ry: 5, hat: 217, n: 8, reu: 0.75, R: DA_CAM }],
      [
        { cx: 9.4, cy: 8, rx: 5.6, ry: 7, hat: 219, n: 5, reu: 0.6 },
        { cx: 3.4, cy: 12, rx: 3, ry: 3, hat: 216, reu: 0.7, R: DA_CAM },
      ],
    ][d],
  );
  van(v, 221 + d, 5, 7);
  v.vien(VIEN);
  return v;
}
function soi(_m, d) {
  const v = o16();
  nenDa(v, 4, 616 + d);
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
    phan(v, (t) =>
      t.khoi(
        [[x, y, r * 0.55, x + r * 0.45, y, r * 0.55]],
        (_a, _b, s) => tong([DA, DA_CAM, DA_XAM][i % 3], s * 0.98),
        { dinh: 0.8, day: 2.4 },
      ),
    ),
  );
  return v;
}
/** Bậc vách nền của khối đá 2 ô: nét chỉ phụ thuộc `x` theo chu kỳ 32 nên hai ô cạnh nhau (dáng nào cũng vậy) nối liền, không lộ đường ghép. */
function bacVach(v, hat) {
  const song = (x, k, p) => Math.sin(((x * k) / 32) * Math.PI * 2 + p);
  for (let x = 0; x < 32; x++) {
    const mep = 7 + Math.round(song(x, 1, 0.6) * 1.6 + song(x, 3, 2) * 0.9);
    const day = 28 + Math.round(song(x, 2, 1) * 1.2 + song(x, 5, 0) * 0.8);
    for (let y = 0; y < 32; y++) {
      if (!trongBai(x, y, 32, 32, hat)) continue;
      const h = bam(x >> 1, y >> 1, 641);
      if (y > day) v.px(x, y, h > 0.6 ? BUI_DAT[0] : h > 0.25 ? DA[2] : DA[1]);
      else if (y <= mep) v.px(x, y, y === mep ? DA[5] : h > 0.75 ? 0x826f54 : 0x9c8866);
      else {
        const lop = Math.floor(y - mep + song(x, 2, 3) * 0.9);
        const l =
          0.56 - ((y - mep) / 22) * 0.24 + (lop % 5 === 0 ? -0.18 : lop % 5 === 1 ? 0.1 : 0);
        v.px(
          x,
          y,
          lop % 7 === 4 && bam(x >> 2, lop, 643) > 0.5 ? VAN : tong(DA, l + (h - 0.5) * 0.1),
        );
      }
    }
  }
}
function daTang(_m, d) {
  const v = new Tranh(32, 32);
  bacVach(v, 651 + d);
  phien(
    v,
    [
      [
        [13, 1, 10.6, 8, DA_CAM],
        [22, 14, 8.4, 9],
      ],
      [
        [21, 0, 8.6, 17, DA_XAM],
        [10, 17, 8.6, 7, DA_CAM],
      ],
      [
        [16, 5, 14.4, 6],
        [9, 19, 6.6, 6, DA_XAM],
      ],
      [
        [8, 6, 6.6, 15, DA_CAM],
        [22, 18, 8.6, 6],
      ],
    ][d],
    231 + d * 7,
  );
  chanCo(
    v,
    [
      [1, 26],
      [18, 27],
      [3, 25],
      [0, 28],
    ][d],
    31,
  );
  return v;
}
function daDai(_m, d) {
  const v = new Tranh(32, 16);
  nenDa(v, 2, 621 + d);
  phien(
    v,
    [
      [
        [21, 3, 10, 6, DA_XAM],
        [10, 0, 9.6, 8],
      ],
      [
        [16, 4, 15.4, 4],
        [18, 0, 9, 3, DA_CAM],
      ],
      [
        [7, 3, 6.6, 7, DA_CAM],
        [25, 4, 6.6, 6],
        [16, 7, 6, 4, DA_XAM],
      ],
      [
        [10, 2, 9.8, 7, DA_CAM],
        [26, 6, 5.6, 5],
      ],
    ][d],
    241 + d * 5,
  );
  if (d !== 1) chanCo(v, [[25], [], [11], [18]][d], 15);
  return v;
}
function daDung(_m, d) {
  // cột đá gió bào: thân thắt, đội phiến mũ
  const v = new Tranh(16, 32);
  phien(
    v,
    d === 0
      ? [
          [8, 22, 7.4, 5, DA_XAM],
          [8.4, 14, 4.6, 9, DA_CAM],
          [7.6, 8, 5.4, 6],
          [8, 1, 7, 4, DA_CAM],
        ]
      : [
          [7, 21, 7, 6],
          [8.6, 9, 5.4, 13, DA_XAM],
          [9.4, 3, 4, 6, DA_CAM],
        ],
    251 + d * 5,
  );
  chanCo(v, [1, 11], 31);
  return v;
}
function vach(_m, d) {
  // vách hang hổ; dáng 0 có cửa hang và đôi mắt
  const v = new Tranh(32, 48);
  phien(
    v,
    d === 0
      ? [
          [23, 8, 8.6, 32, DA_XAM],
          [9, 12, 8.8, 28],
          [16, 2, 11, 12, DA_CAM],
          [16, 17, 14.8, 21],
        ]
      : [
          [9, 3, 8.4, 38, DA_CAM],
          [23, 13, 8.6, 27],
          [14, 24, 9, 17, DA_XAM],
          [22, 35, 9.4, 7, DA_CAM],
        ],
    261 + d * 9,
  );
  if (d === 0) {
    v.da(
      [
        [8, 47],
        [8, 38],
        [12, 32],
        [20, 31],
        [24, 37],
        [24, 47],
      ],
      0x140c0a,
    );
    // răng đá trên miệng hang
    for (const [x, n] of [
      [11, 4],
      [14, 3],
      [18, 4],
      [21, 3],
    ])
      for (let i = 0; i < n; i++)
        for (let a = 0; a < 2 - (i > 1); a++) v.px(x + a, 33 + i, a ? DA[2] : DA[4]);
    for (const x of [12, 18]) {
      v.px(x, 41, 0xffc040);
      v.px(x + 1, 41, 0xfff0a0);
    }
  }
  chanCo(v, d === 0 ? [1, 27] : [2, 13, 28], 47);
  return v;
}
function tuongHo() {
  // hổ ngồi thẳng, ngực nở, vằn khắc sâu, trước bệ chén hương
  const v = new Tranh(16, 32);
  phien(v, [[8, 23, 7.8, 4, DA_XAM]], 271);
  const to = (h) => (x, y, s) => tong(DA_CAM, s * 0.95 + (bam(x, y, h) - 0.5) * 0.12);
  phan(v, (t) =>
    t.khoi(
      [
        [12.6, 25, 1, 14.4, 17, 0.9],
        [14.4, 17, 0.9, 12.8, 14, 0.8],
      ],
      to(272),
      { dinh: 0.4, day: 1.4 },
    ),
  );
  phan(v, (t) =>
    t.khoi(
      [
        [8, 21.6, 5, 8, 15.4, 4.2],
        [5, 17, 1.8, 5, 25.4, 1.7],
        [11, 17, 1.8, 11, 25.4, 1.7],
      ],
      to(273),
      { dinh: 0.5, day: 3 },
    ),
  );
  phan(v, (t) =>
    t.khoi(
      [
        [6.2, 9.6, 3.6, 9.8, 9.6, 3.6],
        [3.6, 5.6, 1.4],
        [12.4, 5.6, 1.4],
        [6.6, 12, 1.7, 9.4, 12, 1.7],
      ],
      to(275),
      { dinh: 0.45, day: 2.6 },
    ),
  );
  for (const [x, y, c] of [
    // trán chữ ba vạch, má vằn, mắt, mũi, nanh
    [7, 6, VAN],
    [8, 6, VAN],
    [6, 7, VAN],
    [9, 7, VAN],
    [7, 8, VAN],
    [8, 8, VAN],
    [3, 9, VAN],
    [4, 10, VAN],
    [12, 9, VAN],
    [11, 10, VAN],
    [3, 12, VAN],
    [12, 12, VAN],
    [5, 9, 0xffe070],
    [10, 9, 0xffe070],
    [5, 10, VAN],
    [10, 10, VAN],
    [7, 11, 0x5a2016],
    [8, 11, 0x5a2016],
    [7, 13, VAN],
    [8, 13, VAN],
    [6, 13, 0xfff4d8],
    [9, 13, 0xfff4d8],
    // vằn thân
    [3, 17, VAN],
    [4, 18, VAN],
    [12, 17, VAN],
    [11, 18, VAN],
    [4, 21, VAN],
    [5, 21, VAN],
    [11, 21, VAN],
    [10, 21, VAN],
    [7, 18, DA_CAM[5]],
    [8, 18, DA_CAM[5]],
    [7, 20, DA_CAM[5]],
    [8, 20, DA_CAM[5]],
    [14, 20, VAN],
    [13, 23, VAN],
    // chén hương
    [7, 28, 0xb06a34],
    [8, 28, 0xd89450],
    [9, 28, 0x7a4424],
    [8, 27, 0xf0e4c8],
    [8, 26, 0xff8038],
  ])
    v.px(x, y, c);
  chanCo(v, [0, 11], 31);
  return v;
}
function bia(_m, d) {
  const v = new Tranh(16, 32);
  phien(v, [[8, 24, 7.6, 3, DA_XAM]], 281);
  phan(v, (t) => {
    for (let y = 3; y < 28; y++)
      for (let x = 3; x < 13; x++) {
        // dáng 0 đầu nhọn như mũi đao; dáng 1 bị chém vát một góc
        if (d === 0 && y < 9 && Math.abs(x + 0.5 - 8) > (y - 2) * 0.8) continue;
        if (d === 1 && y < 6 + (x - 3) * 0.9) continue;
        t.px(
          x,
          y,
          tong(DA, x === 3 ? 0.95 : x === 12 ? 0.22 : 0.62 + (bam(x, y, 283) - 0.5) * 0.14),
        );
      }
    // hai lưỡi đao bắt chéo khắc sâu, tô son còn sót
    for (let i = 0; i < 9; i++) {
      t.px(4 + i, 13 + i, i % 4 === 3 ? DA[1] : 0xb83c20);
      t.px(11 - i, 13 + i, i % 4 === 1 ? DA[1] : 0xd85a2c);
    }
    for (const x of [5, 6, 9, 10]) t.px(x, 24, DA[1]);
  });
  chanCo(v, [0, 11], 31);
  return v;
}
/** Đèn đá: hộp sáng vàng dưới mái phiến. */
function den(_m, d) {
  const v = new Tranh(16, 32);
  const y0 = d === 0 ? 7 : 13;
  phien(v, [[8, 25, 6, 3, DA_XAM]], 291);
  phan(v, (t) => {
    for (let y = y0 + 7; y < 27; y++)
      for (let x = 6; x < 10; x++) t.px(x, y, DA[x === 6 ? 4 : x === 9 ? 1 : y % 5 === 0 ? 1 : 3]);
    for (let y = y0; y < y0 + 8; y++)
      for (let x = 4; x < 12; x++)
        t.px(
          x,
          y,
          x === 4 || x === 11 || y === y0 + 7
            ? DA[x === 11 ? 1 : 2]
            : x === 7 && y > y0 + 1
              ? DA[1]
              : y < y0 + 3
                ? 0xf0a840
                : 0xffe49a,
        );
  });
  phien(v, [[8, y0 - 4, 6.4, 2, DA_CAM]], 293);
  v.px(8, y0 - 5, DA_CAM[4]);
  chanCo(v, [1, 11], 31);
  return v;
}
function dinh() {
  // đình lợp cỏ tranh, cột gỗ đỏ, rèm vằn
  const v = new Tranh(32, 32);
  const G = [0x34140c, 0x5e2412, 0x90401e, 0xbc6630, 0xe09a58];
  for (let y = 26; y < 31; y++)
    for (let x = 2; x < 30; x++)
      v.px(
        x,
        y,
        y === 26 ? DA[5] : y === 30 ? DA[0] : (x + (y > 28 ? 3 : 0)) % 6 === 0 ? DA[1] : DA[3],
      );
  for (let y = 15; y < 26; y++)
    for (let x = 6; x < 26; x++) v.px(x, y, y < 18 ? 0x1c100c : x % 5 === 0 ? 0x281810 : 0x362216);
  for (let x = 11; x < 21; x++)
    for (let y = 21; y < 26; y++) v.px(x, y, y === 21 ? G[4] : x % 3 === 0 ? G[1] : G[2]);
  for (const [x, y, c] of [
    [15, 20, 0xd89450],
    [16, 20, 0x8a5030],
    [15, 19, 0xff8038],
    [16, 18, 0xe0d4bc],
    [15, 17, 0xa89c88],
    [12, 20, 0xffd060],
    [19, 20, 0xffd060],
    [12, 19, 0xfff4c0],
    [19, 19, 0xfff4c0],
  ])
    v.px(x, y, c);
  for (const x of [4, 25])
    for (let y = 14; y < 26; y++) {
      v.px(x, y, G[4]);
      v.px(x + 1, y, G[3]);
      v.px(x + 2, y, G[1]);
    }
  for (let x = 7; x < 25; x++)
    for (let y = 14; y < 17 + (x % 4 === 0 ? 1 : 0); y++)
      v.px(x, y, (x + (y >> 1)) % 4 < 2 ? 0xe07a2c : VAN);
  phan(v, (t) => {
    // mái tranh ba lớp, mỗi lớp mép so le
    for (const [a, b, w0, w1] of [
      [9, 15, 12, 16],
      [5, 11, 8, 13],
      [1, 7, 4, 9],
    ])
      for (let y = a; y < b + 1; y++) {
        const w = w0 + ((w1 - w0) * (y - a)) / (b - a);
        for (let x = Math.ceil(16 - w); x < 16 + w; x++) {
          if (y >= b - (bam(x, a, 301) > 0.5 ? 1 : 0) + 1) continue;
          const l =
            0.86 - (x - 4) * 0.014 - ((y - a) / (b - a)) * 0.3 + (bam(x, a, 303) - 0.5) * 0.4;
          t.px(
            x,
            y,
            y === b ? 0x5a3c18 : tong([0x6a4a1c, 0x94702c, 0xbc9440, 0xdcb860, 0xf6de98], l),
          );
        }
      }
    for (let x = 11; x < 21; x++) t.px(x, 1, x % 3 === 0 ? VAN : 0xc87a34);
  });
  chanCo(v, [0, 28], 31);
  return v;
}
function cong() {
  const v = new Tranh(32, 32);
  for (const x of [4.8, 27.2])
    phien(
      v,
      [
        [x, 23, 4.6, 5, DA_XAM],
        [x + 0.3, 16.6, 4, 6, DA_CAM],
        [x - 0.2, 10, 4.2, 6],
        [x, 5, 3.8, 5, DA_CAM],
      ],
      311 + Math.floor(x),
    );
  // xà gỗ nguyên thân, đầu vát nhọn
  phan(v, (t) =>
    t.khoi(
      [
        [1, 6.4, 1.2, 5, 6, 2.2],
        [5, 6, 2.2, 27, 5.4, 2.2],
        [27, 5.4, 2.2, 31, 5, 1.2],
      ],
      vo(GO, 313),
      { dinh: 0.4, day: 2.4 },
    ),
  );
  for (const x of [5, 6, 26, 27])
    for (let y = 3; y < 10; y++) v.px(x, y, (x + y) % 2 ? 0xe0bc70 : 0x8c6a34);
  // dải da vằn rủ + hai lưỡi đao bắt chéo giữa xà
  for (const [x, n] of [
    [9, 8],
    [22, 9],
  ])
    for (let i = 0; i < n; i++)
      for (let a = 0; a < 3 - (i > n - 3 ? 1 : 0); a++)
        v.px(x + a, 8 + i, i % 3 === (a & 1) ? VAN : a === 2 ? 0xb4561c : 0xec8a34);
  phan(
    v,
    (t) => {
      for (let i = 0; i < 9; i++) {
        t.px(12 + i, 3 + i, i > 6 ? GO[3] : 0xf4ecd8);
        t.px(13 + i, 3 + i, i > 6 ? GO[2] : 0xa8a090);
        t.px(20 - i, 3 + i, i > 6 ? GO[3] : 0xe8e0cc);
        t.px(19 - i, 3 + i, i > 6 ? GO[2] : 0x989080);
      }
    },
    { sang: 0.9 },
  );
  chanCo(v, [0, 8, 22, 29], 31);
  return v;
}
function tanTich(_m, d) {
  const v = new Tranh(16, 32);
  const cot = (cx, y0, y1, r) =>
    phan(v, (t) => {
      for (let y = y0; y <= y1; y++)
        for (let x = Math.ceil(cx - r); x < cx + r; x++) {
          const u = (x + 0.5 - cx) / r;
          if (y < y0 + bam(x, 7, 321 + d) * 4) continue; // miệng gãy
          t.px(
            x,
            y,
            tong(DA, 0.66 - u * 0.36 - ((x + 40) % 2 ? 0.1 : 0) - (y % 8 === 7 ? 0.25 : 0)),
          );
        }
    });
  if (d === 0) {
    cot(9, 5, 28, 3.4);
    phien(v, [[4, 23, 3.8, 4, DA_CAM]], 323);
  } else if (d === 1) {
    cot(4, 14, 28, 2.8);
    cot(12, 9, 28, 2.8);
    phien(v, [[8, 25, 5.6, 2, DA_XAM]], 325);
  } else {
    // góc tường gạch còn nửa ô cửa tròn
    phan(v, (t) => {
      for (let y = 8; y < 30; y++)
        for (let x = 1; x < 15; x++) {
          if (y < 8 + Math.abs(x - 4) * 0.9 + bam(x, 3, 327) * 3) continue;
          const q = Math.hypot(x - 8.5, y - 21);
          if (q < 3.4) t.px(x, y, q > 2.6 ? DA[5] : 0x241610);
          else
            t.px(
              x,
              y,
              tong(DA_CAM, y % 4 === 3 || (x + (y >> 2) * 3) % 7 === 0 ? 0.22 : 0.62 - x * 0.02),
            );
        }
    });
  }
  chanCo(v, [0, 11], 31);
  return v;
}
function cayDo(_m, d) {
  const v = new Tranh(32, 16);
  than(
    v,
    d === 0
      ? [
          [4, 9, 3.6, 24, 9.4, 2.6],
          [24, 9.4, 1.4, 31, 5, 0.5],
          [18, 8, 1, 22, 2, 0.4],
        ]
      : [
          [28, 9.6, 3.4, 9, 9, 2.4],
          [9, 9, 1.4, 1, 6, 0.5],
          [14, 8, 1, 11, 2, 0.4],
        ],
    d === 0 ? GO_XAM : GO,
    331 + d,
    0.5,
    3.4,
  );
  const cx = d === 0 ? 4 : 28;
  for (let y = 4; y < 15; y++)
    for (let x = Math.floor(cx - 3); x <= cx + 3; x++) {
      const q = Math.hypot((x + 0.5 - cx) / 2.6, (y + 0.5 - 9.4) / 3.8);
      if (q < 1)
        v.px(x, y, q > 0.82 ? GO[1] : q < 0.4 ? 0x1c0f0a : Math.floor(q * 9) % 2 ? GO[4] : GO[3]);
    }
  // nấm tai mèo mọc trên thân
  for (const x of d === 0 ? [11, 15] : [18, 22])
    for (let a = 0; a < 3; a++) {
      v.px(x + a, 8, 0xf0b468);
      v.px(x + a, 9, 0xa85c28);
    }
  chanCo(v, d === 0 ? [8, 20] : [12, 23], 15);
  return v;
}
function goMoi(_m, d) {
  // gò mối đất đỏ nhiều chóp
  const v = new Tranh(16, 32);
  const R = [0x4a2010, 0x78381c, 0xa8582c, 0xd08048, 0xeeb078];
  phan(v, (t) =>
    t.khoi(
      [
        [
          [8, 28, 5.6, 8, 8, 1.4],
          [5, 28, 3, 3.6, 17, 1],
          [12, 28, 2.6, 12.6, 14, 1],
        ],
        [
          [7, 28, 5.4, 6, 14, 1.6],
          [12, 28, 2.8, 12, 19, 1.1],
        ],
        [
          [8, 28, 5, 9.6, 4, 1.1],
          [5, 28, 3, 5, 12, 1.1],
        ],
      ][d],
      (x, y, s) =>
        tong(
          R,
          s * 0.95 + (bam(x, y >> 1, 341 + d) - 0.5) * 0.22 - ((x * 2 + y) % 7 === 0 ? 0.14 : 0),
        ),
      { dinh: 0.7, day: 3.6 },
    ),
  );
  for (const [x, y] of [
    [
      [7, 20],
      [11, 24],
      [5, 25],
    ],
    [
      [6, 21],
      [9, 25],
    ],
    [
      [8, 15],
      [6, 22],
      [10, 25],
    ],
  ][d]) {
    v.px(x, y, 0x24100a);
    v.px(x, y + 1, 0x24100a);
    v.px(x + 1, y + 1, R[4]);
  }
  chanCo(v, [0, 11], 31);
  return v;
}
function xuongThu(_m, d) {
  const v = o16();
  const X = [0x8c7450, 0xc4ac80, 0xf0e2bc, 0xfffbe8];
  if (d === 0) {
    // lồng sườn nửa vùi cát
    for (const [x, h] of [
      [3, 6],
      [6, 9],
      [9, 9],
      [12, 7],
    ])
      for (let i = 0; i < h; i++) {
        const u = Math.sin((i / h) * 2.2) * 2.2;
        v.px(x + u - 1, 13 - i, X[i > h - 3 ? 3 : 2]);
        v.px(x + u, 13 - i, X[0]);
      }
    for (let x = 1; x < 15; x++) v.px(x, 13 + (x % 3 === 0 ? 1 : 0), X[x % 3 ? 2 : 1]);
  } else {
    // sọ thú sừng cong
    [
      "s.........s",
      "ss.......ss",
      ".ss.....ss.",
      "..ssxxxss..",
      "...xxxxx...",
      "...kxxkx...",
      "...kxxkg...",
      "....xxx....",
      "....xxg....",
      "....kxk....",
    ].forEach((h, y) =>
      [...h].forEach((c, x) => {
        if (c !== ".") v.px(2 + x, 4 + y, { s: 0xb8925c, x: X[2], g: X[1], k: 0x2c1a10 }[c]);
      }),
    );
  }
  v.vien(0x3c2814, { sang: 0.6, khuat: 0.8 });
  return v;
}

/** slug -> { dang, ve(màu, dáng) }. */
// Bãi cỏ trống: màu riêng của vùng cho bốn loài dùng chung ở `bai-hoa.mjs`; `LA_BAI` = ba bậc màu lá.
const LA_BAI = [0x4c4a1c, 0x7c7830, 0xaca44c];
const BAI_CUC = [
  [0xa87418, 0xf0c03c, 0xfff0a0, 0x7c3c18],
  [0x7c2018, 0xc84428, 0xf08858, 0xffdc74],
  [0xa89c7c, 0xece0c0, 0xfcf8e4, 0xe89c2c],
];
const BAI_CHUONG = [0x50387c, 0x8060b4, 0xb498dc, 0xe4d4f8];
const BAI_CO = [0x6c5820, 0x94782c, 0xbc9c40, 0xdcc060, 0xf4e494];
const BAI_BONG = [0xa87c40, 0xf4dca0];
const BAI_LI_TI = [
  [0xc8bc98, 0xfcf8e4],
  [0xc88c24, 0xffe070],
];

export const HINH = {
  cuc_nang: {
    dang: 3,
    ve: (m, d) => (m < 3 ? cucDai(BAI_CUC[m], d, LA_BAI) : hoaChuong(BAI_CHUONG, d, LA_BAI)),
  },
  co_duoi_ho: {
    dang: 3,
    ve: (m, d) => (m === 0 ? coBong(BAI_CO, BAI_BONG, d) : hoaLiTi(BAI_LI_TI[m - 1], d, LA_BAI)),
  },
  xoan_kho: { dang: 4, ve: xoan },
  keo_tan_long: { dang: 2, ve: keoLong },
  goi_vang_cam: { dang: 2, ve: goi },
  gao_do: { dang: 3, ve: gaoDo },
  le_vang: { dang: 2, ve: leVang },
  nuc_nac_gai: { dang: 3, ve: nucNac },
  lieu_gai: { dang: 2, ve: lieu },
  cay_non_kho: { dang: 3, ve: cayNon },
  mua_gai: { dang: 3, ve: mua },
  cay_kho_khom: { dang: 3, ve: khoKhom },
  linh_moc_kho: { dang: 2, ve: linhMoc },
  co_sac: { dang: 3, ve: co },
  hoa_cam_van: { dang: 3, ve: hoa },
  duong_xi_kho: { dang: 2, ve: duongXi },
  nam_nau_cam: { dang: 2, ve: nam },
  reu_da_nau: { dang: 2, ve: reu },
  bui_gai_thap: { dang: 3, ve: bui },
  lau_so_bo_nuoc: { dang: 3, ve: lau },
  thao_suong_kho: { dang: 2, ve: thao },
  dat_nut_chan_chim: { dang: 3, ve: datNut },
  dau_chan_ho: { dang: 1, ve: dauHo },
  canh_gay_la_kho: { dang: 3, ve: canhGay },
  da_nau_vang: { dang: 4, ve: daNau },
  da_phu_bui: { dang: 4, ve: daBui },
  da_soi_kho: { dang: 4, ve: soi },
  da_tang_lon: { dang: 4, ve: daTang },
  da_dai_van: { dang: 4, ve: daDai },
  da_dung_gio_bao: { dang: 2, ve: daDung },
  vach_hang_ho: { dang: 2, ve: vach },
  tuong_ho_da: { dang: 1, ve: tuongHo },
  bia_tranh_cuong: { dang: 2, ve: bia },
  dinh_tram: { dang: 1, ve: dinh },
  den_da_hoang: { dang: 2, ve: den },
  cong_xa_go: { dang: 1, ve: cong },
  tan_tich_mieu: { dang: 3, ve: tanTich },
  cay_do_muc: { dang: 2, ve: cayDo },
  go_moi: { dang: 3, ve: goMoi },
  xuong_thu: { dang: 2, ve: xuongThu },
};
/** Khóm cỏ cao thay bụi lặp ở ô cỏ cao (`GID_BUSH`). */
export const CO_CAO = { so: 6, ve: coCao };
