// Cảnh quan Linh Viên Sơn vẽ RIÊNG từng loài (QUYET_DINH_M3 mục 96 điểm 5, #2714): núi chùa ẩm của Viên tộc. Cách làm như `ho-lam-hai.mjs`:
// `HINH[slug] = { dang, ve(màu, dáng) -> Tranh }`, `màu` theo cột `Biến thể` của docs/canh-quan/linh_vien_son.md; mọi điểm ảnh đặc hẳn.
// Dấu riêng của vùng: rêu rủ từ mọi mép ngang (`reuRu`), đá vôi dựng có khía dọc (`cotDa`), lá to kiểu rừng ẩm (cọ, chuối, dương xỉ thân gỗ), đồ chùa son vàng.
import { bam, tong, Tranh } from "../net.mjs";
import { kho, khoiDa } from "./ho-lam-hai.mjs";
import { phan as phanChung, vo } from "./liet-ho-hoang.mjs";

const DA = [0x24322e, 0x405650, 0x647c74, 0x8ca298, 0xb6c8bc, 0xe2eee2];
const DA_AM = [0x302e2a, 0x504e46, 0x767468, 0x9c9a8a, 0xc4c2b0, 0xe8e6d6];
const REU = [0x1e3a22, 0x346030, 0x548a40, 0x82b456, 0xb6d878, 0xe4f4ac];
// Rêu rủ trên tán: trầm hơn rêu đá, để rừng dày không loá mắt và quái / người đứng cạnh vẫn nổi (nhận xét của B ở #2738)
const REU_TAN = [0x1e3a22, 0x2c5430, 0x427440, 0x5c8e4a, 0x7ca65c, 0xa4c480];
const GO = [0x1e1614, 0x3a2a24, 0x5c4638, 0x846a54, 0xb09478];
const BACH = [
  [0x0e2620, 0x1a4234, 0x2c664a, 0x427e56, 0x5e9a68, 0x86b484],
  [0x14262e, 0x244450, 0x3c6874, 0x528088, 0x709a9e, 0x9abcba],
];
const XI = [
  [0x16401e, 0x2a6a30, 0x4a9644, 0x7cc05c, 0xc4e890],
  [0x1a3e34, 0x30644e, 0x528e6c, 0x84b88e, 0xc4e2ba],
];
const SON = [0x4c1210, 0x86201a, 0xbe3a28, 0xe8684a, 0xffa684];
const VANG = [0x5a3c10, 0x946818, 0xcc9c30, 0xf4cc5c, 0xfff2b0];
const HONG = [
  [0x9c3e62, 0xcc6488, 0xec94ac, 0xfcc4d0, 0xffeef0],
  [0x7c3458, 0xa85274, 0xcc7c94, 0xe6a8b6, 0xf8d6dc],
];
const NGOI = [0x16302e, 0x285048, 0x3e7464, 0x609c82, 0x94c8a4];
const NEN_TOI = 0x4c7c68; // bóng tiếp đất trên cỏ ngọc
const VIEN = 0x0c1810;

const o16 = () => new Tranh(16, 16);
const phan = (v, ve, o = {}) => phanChung(v, ve, { vien: VIEN, ...o });

/** Bóng tiếp đất bằng đốm ĐẶC so le, chỉ vào chỗ trống. */
function bong(v, cx, cy, rx, ry) {
  for (let y = Math.floor(cy - ry); y <= cy + ry; y++)
    for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
      const d = ((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2;
      if (d >= 1 || !v.s.inside(x, y) || v.s.alpha(x, y)) continue;
      if (d < 0.55 || (x + y) % 2 === 0) v.px(x, y, NEN_TOI);
    }
}
/** Rêu rủ: từ các mép dưới của phần đã vẽ thả sợi rêu dài ngắn (`day` = phần mép có rêu, `dai` = dài nhất). */
function reuRu(v, { day = 0.4, dai = 6, y0 = 0, y1 = 99, hat = 1, R = REU } = {}) {
  const ds = [];
  for (let x = 0; x < v.w; x++)
    for (let y = y0; y < Math.min(v.h - 1, y1); y++)
      if (v.dac(x, y) && !v.dac(x, y + 1) && bam(x, y, hat) < day)
        ds.push([x, y + 1, 2 + Math.floor(bam(x, y, hat + 1) * dai)]);
  for (const [x, y, n] of ds)
    for (let i = 0; i < n && y + i < v.h - 1; i++)
      v.px(x, y + i, R[i === n - 1 ? 4 : i < 2 ? 2 : 3]);
}
/** Khóm rêu + lá non ôm chân vật. */
function chanReu(v, ds, y0) {
  for (const x of ds) {
    const n = 4 + Math.floor(bam(x, y0, 5) * 3);
    for (let a = 0; a < n; a++) {
      v.px(x + a - 1, y0, REU[a % 3 === 0 ? 1 : 2]);
      if (a > 0 && a < n - 1) v.px(x + a - 1, y0 - 1, REU[a % 2 ? 3 : 4]);
    }
    kho(
      v,
      [
        [x + n - 1, y0, x + n + 1, y0 - 4, 0.3, 2],
        [x, y0 - 1, x - 1, y0 - 4, 0, 2],
      ],
      REU,
    );
  }
}
const than = (v, ong, R, hat, dinh = 0.5, day = 2.6) =>
  phan(v, (t) => t.khoi(ong, vo(R, hat), { dinh, day }));
const tang = (v, ds, R, hat, { la = 2.2, sangThem = 0.04 } = {}) =>
  ds.forEach((c, i) => phan(v, (t) => t.tan(c, R, { hat: hat + i * 5, la, sangThem })));

// ------------------------------------------------------------------ CÂY
/** Bách hình ngọn lửa: các lớp lá ôm thân, phình ở phần ba dưới, ngọn nhọn; `xe` = ngọn lệch theo gió. */
function motBach(v, { cx, goc, ngon, r, R, hat, xe = 0, day = 0.3 }) {
  than(
    v,
    [
      [cx, goc, 1.9, cx, goc - 12, 1.3],
      [cx - 1.4, goc + 0.4, 0.8, cx - 4, goc + 0.8, 0.4],
      [cx + 1.4, goc + 0.4, 0.8, cx + 4, goc + 0.8, 0.4],
    ],
    GO,
    hat,
  );
  const cao = goc - 9 - ngon;
  const n = Math.round(cao / 3.4);
  // ba khúc, mỗi khúc một viền: nhìn ra từng bậc lá chứ không thành một khối trơn
  for (let k = 2; k >= 0; k--)
    phan(v, (t) => {
      const cum = [];
      for (let i = n - 1; i >= 0; i--) {
        const p = i / (n - 1);
        if (Math.min(2, Math.floor(p * 3)) !== k) continue;
        const rr = r * Math.sin(Math.PI * (0.1 + 0.58 * p));
        cum.push([
          cx + xe * (1 - p) ** 1.5 + (bam(i, hat, 3) - 0.5) * 1.6,
          ngon + 3 + cao * p,
          rr,
          3.6,
        ]);
      }
      t.tan(cum, R, { hat: hat + k * 7, la: 2, sangThem: 0.04 - k * 0.05 });
      reuRu(t, { day: day * 0.7, dai: 5, hat: hat + k, R: REU_TAN });
    });
  v.px(cx + xe, ngon - 1, R[3]);
  v.px(cx + xe, ngon - 2, R[2]);
}
function tungReu(m, d) {
  const v = new Tranh(32, 48);
  const R = BACH[m];
  if (d === 0) motBach(v, { cx: 16, goc: 46, ngon: 4, r: 9.4, R, hat: 11 + m });
  else if (d === 1) {
    motBach(v, { cx: 23, goc: 42, ngon: 15, r: 6.4, R, hat: 21 + m });
    motBach(v, { cx: 11, goc: 46, ngon: 3, r: 7.6, R, hat: 23 + m });
  } else if (d === 2)
    motBach(v, { cx: 14, goc: 46, ngon: 8, r: 11.4, R, hat: 31 + m, xe: 6, day: 0.5 });
  else {
    // cây già gãy ngọn, trơ thân bạc phía trên
    than(
      v,
      [
        [17, 34, 1.7, 18, 9, 0.7],
        [17.6, 16, 0.6, 22, 12, 0.4],
        [17.4, 18, 0.6, 13, 15, 0.4],
      ],
      [0x34403c, 0x56645e, 0x7e8e84, 0xaab8ac, 0xd2dccc],
      41,
    );
    motBach(v, { cx: 16, goc: 46, ngon: 17, r: 11, R, hat: 43 + m, day: 0.6 });
  }
  chanReu(
    v,
    [
      [5, 20],
      [4, 20],
      [6, 19],
      [3, 22],
    ][d],
    47,
  );
  bong(v, 16, 46.4, 11, 1.6);
  return v;
}
/** Lá quạt của cọ: tia dài xoè quanh cuống, kẽ tia hở. */
function laQuat(t, x, y, g, r, R) {
  for (let k = -5; k <= 5; k++) {
    const a = g + k * 0.27;
    const n = r * (1 - Math.abs(k) * 0.045);
    for (let j = 0; j <= n; j += 0.5) {
      const xu = (j / n) ** 2 * 1.8;
      t.px(
        x + Math.cos(a) * j,
        y + Math.sin(a) * j + xu,
        R[j > n * 0.78 ? 4 : k % 2 ? 2 : Math.sin(a) < 0 ? 3 : 1],
      );
    }
  }
}
function coQuat(m, d) {
  // cọ 4 ô: thân mảnh cong, chùm lá quạt nhô khỏi rừng, váy lá khô
  const v = new Tranh(32, 64);
  const R = m === 0 ? BACH[0] : [0x243418, 0x3e5622, 0x668030, 0x94aa48, 0xc8d67c, 0xeef0b8];
  const mot = (x0, x1, y1, r, h) => {
    than(
      v,
      [
        [x0, 62, 2.1, (x0 + x1) / 2 + 1.5, (62 + y1) / 2, 1.5],
        [(x0 + x1) / 2 + 1.5, (62 + y1) / 2, 1.5, x1, y1, 1.2],
      ],
      GO,
      51 + h,
      0.5,
      2,
    );
    for (let y = y1 + 8; y < 60; y += 4)
      for (let x = 0; x < 32; x++) {
        const giua = x0 + ((x1 - x0) * (62 - y)) / (62 - y1) + 1;
        if (Math.abs(x - giua) < 3.4 && v.dac(x, y) && v.mau(x, y) !== VIEN) v.px(x, y, GO[1]);
      }
    phan(v, (t) => {
      for (let k = -3; k <= 3; k++)
        for (let j = 0; j < 7 - Math.abs(k); j++)
          t.px(x1 + k * 0.9, y1 + 2 + j, [0x6a5230, 0x947848, 0xbc9e68][(k + 9 + (j >> 1)) % 3]);
    });
    for (const [g, l, rr] of [
      [2.7, 6, 0.8],
      [0.45, 6, 0.8],
      [-2.9, 7, 1],
      [-0.25, 7, 1],
      [-2.2, 6, 0.95],
      [-0.95, 6, 0.95],
      [-1.57, 4, 0.9],
    ])
      phan(v, (t) => {
        const [x, y] = [x1 + Math.cos(g) * l, y1 + Math.sin(g) * l * 0.8];
        t.net(
          [
            [x1, y1],
            [x, y],
          ],
          REU[3],
        );
        laQuat(t, x, y, g, r * rr, R);
      });
  };
  if (d === 0) mot(14, 16, 15, 8, 0);
  else {
    mot(22, 23, 33, 5.4, 3);
    mot(11, 12, 14, 7.2, 5);
  }
  chanReu(v, [4, 20], 63);
  bong(v, 16, 62.2, 10, 1.6);
  return v;
}
function daCoThu(m, d) {
  // đa cổ thụ: thân bó từ nhiều rễ, rễ phụ thả xuống đất, buộc vải son
  const v = new Tranh(64, 64);
  const R = m === 0 ? BACH[0] : REU;
  const T = [0x26221e, 0x443c34, 0x6a5e50, 0x948672, 0xc0b298];
  tang(
    v,
    d === 0
      ? [[[12, 30, 11, 5]], [[52, 30, 11, 5]], [[32, 24, 16, 7]]]
      : [[[10, 26, 9, 5]], [[52, 33, 11, 5]], [[36, 22, 16, 7]]],
    R,
    61,
    { la: 2.4, sangThem: -0.2 },
  );
  than(
    v,
    d === 0
      ? [
          [27, 60, 4, 29, 30, 2.6],
          [33, 61, 4.4, 33, 26, 3],
          [39, 60, 3.6, 36, 32, 2.4],
          [31, 40, 2.4, 13, 28, 1.2],
          [35, 38, 2.4, 52, 27, 1.2],
          [33, 28, 2, 32, 14, 1],
          [24, 61, 2, 12, 62.4, 0.8],
          [42, 61, 2, 54, 62.4, 0.8],
        ]
      : [
          [22, 60, 4, 21, 34, 2.8],
          [28, 61, 4, 24, 36, 2.8],
          [34, 60, 3.4, 27, 38, 2.4],
          [22, 36, 2.4, 13, 22, 1.2],
          [25, 38, 2.6, 44, 24, 1.4],
          [38, 28, 1.6, 54, 31, 0.9],
          [18, 61, 2, 6, 62.4, 0.8],
          [37, 61, 2, 48, 62.4, 0.8],
        ],
    T,
    63 + d,
    0.5,
    3.2,
  );
  // rễ phụ thả từ cành ngang xuống đất
  phan(v, (t) => {
    for (const [x, y0, y1] of d === 0
      ? [
          [10, 30, 61],
          [14, 31, 62],
          [19, 33, 56],
          [46, 31, 62],
          [51, 30, 61],
          [55, 31, 52],
        ]
      : [
          [8, 26, 52],
          [12, 27, 61],
          [41, 28, 62],
          [46, 30, 61],
          [51, 33, 62],
          [55, 33, 50],
        ])
      for (let y = y0; y <= y1; y++) {
        const q = Math.round(Math.sin(y * 0.22 + x) * 0.8);
        t.px(x + q, y, T[y % 7 === 3 ? 2 : 3]);
      }
  });
  // vải son buộc ngang thân + hai dải rủ
  const [a, b] = d === 0 ? [25, 42] : [17, 33];
  for (let x = a; x < b; x++) {
    const y = 47 + Math.round(Math.sin(((x - a) / (b - a)) * Math.PI) * 1.6);
    if (!v.dac(x, y)) continue;
    v.px(x, y - 1, SON[3]);
    v.px(x, y, SON[2]);
    v.px(x, y + 1, SON[0]);
  }
  for (const [x, n] of [
    [a + 6, 7],
    [a + 8, 5],
  ])
    for (let i = 0; i < n; i++) v.px(x + (i > 3 ? 1 : 0), 49 + i, SON[i % 3 === 2 ? 1 : 2]);
  tang(
    v,
    d === 0
      ? [
          [[9, 25, 9, 4.6]],
          [[56, 24, 7.6, 4.6]],
          [
            [20, 20, 12, 5.6],
            [15, 14, 8, 4.4],
          ],
          [
            [46, 18, 12, 5.6],
            [49, 12, 8, 4.4],
          ],
          [
            [33, 12, 14, 6],
            [32, 6.6, 9, 4],
          ],
        ]
      : [
          [[8, 21, 7.4, 4.6]],
          [[55, 28, 8, 4.4]],
          [
            [17, 15, 12, 6],
            [15, 9, 8, 4.4],
          ],
          [[48, 20, 12, 5.4]],
          [
            [36, 13, 15, 6.2],
            [38, 7, 10, 4.4],
          ],
        ],
    R,
    71 + d * 9 + m,
    { la: 2.4 },
  );
  // đèn lồng nhỏ treo cành
  for (const [x, y] of d === 0
    ? [
        [23, 28],
        [43, 27],
      ]
    : [
        [33, 27],
        [15, 25],
      ]) {
    for (let i = 0; i < 3; i++) v.px(x, y - 3 + i, GO[1]);
    for (const [p, q, c] of [
      [-1, 0, SON[2]],
      [0, 0, SON[3]],
      [1, 0, SON[1]],
      [-2, 1, SON[2]],
      [-1, 1, VANG[3]],
      [0, 1, VANG[4]],
      [1, 1, VANG[2]],
      [2, 1, SON[0]],
      [-1, 2, SON[2]],
      [0, 2, SON[3]],
      [1, 2, SON[1]],
      [0, 3, VANG[2]],
      [0, 4, VANG[1]],
    ])
      v.px(x + p, y + q, c);
  }
  chanReu(v, [3, 17, 43, 56], 63);
  bong(v, 32, 61.8, 27, 2.2);
  return v;
}
function xiGo(m, d) {
  // dương xỉ thân gỗ: thân sần, tán tàu lá cong như lọng
  const v = new Tranh(32, 48);
  const R = m === 0 ? XI[0] : XI[1];
  const mot = (x0, x1, y1, r, h) => {
    than(
      v,
      [[x0, 46, 2.2, x1, y1, 1.5]],
      [0x1c1410, 0x34261c, 0x503c2c, 0x745a42, 0x9c8060],
      81 + h,
      0.4,
      2,
    );
    for (let y = y1 + 3; y < 45; y += 2) {
      const x = Math.round(x0 + ((x1 - x0) * (46 - y)) / (46 - y1));
      v.px(x + (y % 4 ? -1 : 1), y, 0x9c8060);
    }
    const G = [2.95, 0.2, -2.75, -0.4, -2.35, -0.8, -1.95, -1.2, -1.57];
    G.forEach((g, i) =>
      phan(
        v,
        (t) => {
          const n = Math.round(r * 1.5);
          for (let k = 0; k <= n; k++) {
            const p = k / n;
            const x = x1 + Math.cos(g) * r * p;
            const y = y1 + Math.sin(g) * r * 0.62 * p + p * p * r * 0.62;
            const l = Math.sin(Math.PI * Math.min(1, 0.18 + p * 0.82)) * 2.8;
            if (k % 2 === 0)
              for (let j = 1; j <= l; j++) {
                t.px(x - 0.4 * j, y + j, R[j + 1 > l ? 3 : 2]);
                t.px(x + 0.3 * j, y - j * 0.6, R[4]);
              }
            t.px(x, y, R[i < 2 ? 1 : 3]);
          }
        },
        { sang: 0.42 },
      ),
    );
    v.px(x1, y1 - 1, R[4]);
    // ngọn non cuộn
    for (const [a, b] of [
      [1, -3],
      [2, -4],
      [3, -3],
      [2, -2],
    ])
      v.px(x1 + a, y1 + b, REU[4]);
  };
  if (d === 0) mot(16, 16, 15, 15, 0);
  else if (d === 1) {
    mot(24, 24, 27, 8, 2);
    mot(10, 12, 13, 12, 3);
  } else mot(11, 18, 20, 13.4, 5);
  chanReu(
    v,
    [
      [6, 19],
      [4, 20],
      [3, 15],
    ][d],
    47,
  );
  bong(v, [16, 15, 12][d], 46.4, 9, 1.5);
  return v;
}
function trucReu(m, d) {
  const v = new Tranh(32, 32);
  const T =
    m === 0 ? [0x1e5038, 0x347850, 0x569c68, 0x8cc48c] : [0x34504a, 0x4e7068, 0x6e9286, 0x9cb8aa];
  const L = BACH[m];
  const n = [6, 5, 7][d];
  for (let i = 0; i < n; i++) {
    const p = ((i * 2) % n) / (n - 1);
    const x0 = 9 + p * 14;
    const nga = (p - 0.5) * [16, 10, 20][d] + [0, 7, -3][d];
    const cao = 20 + bam(i, d, 91) * 9;
    phan(
      v,
      (t) => {
        for (let k = 0; k <= cao; k++) {
          const q = k / cao;
          const x = x0 + nga * q * q;
          const y = 30 - k + q ** 6 * 5;
          t.px(x, y, (k + i * 2) % 5 === 4 ? T[0] : T[2 + (i % 2)]);
          if (q < 0.7) t.px(x + 1, y, (k + i * 2) % 5 === 4 ? T[0] : T[1]);
          if (q > 0.45 && k % 3 === i % 3)
            for (const h of [-1, 1])
              for (let j = 1; j < 5; j++)
                t.px(x + h * j, y + j * 0.8 - 1, L[j < 2 ? 2 : h < 0 ? 4 : 3]);
        }
      },
      { sang: 0.42 },
    );
  }
  // măng
  for (const x of [5, 25].slice(0, d === 1 ? 1 : 2))
    for (let k = 0; k < 5; k++)
      for (let a = 0; a <= (k > 2 ? 1 : 0) + (k > 0 ? 1 : 0); a++)
        v.px(x + a, 26 + k, a ? 0x7c6440 : 0xb89c68);
  chanReu(v, [3, 21], 31);
  bong(v, 16, 30.3, 12, 1.5);
  return v;
}
function hoaChua(m, d) {
  // mơ chùa: thân đen vặn, hoa thành đám mây hồng thưa
  const v = new Tranh(32, 32);
  const H = HONG[m];
  const ong = [
    [
      [15, 30, 2.2, 13, 21, 1.6],
      [13, 21, 1.4, 20, 14, 1],
      [13, 21, 1, 6, 13, 0.6],
      [19, 14, 0.8, 26, 9, 0.5],
      [18, 15, 0.8, 15, 6, 0.5],
    ],
    [
      [9, 30, 2.2, 12, 20, 1.6],
      [12, 20, 1.4, 23, 16, 0.9],
      [12, 20, 1, 9, 9, 0.6],
      [20, 17, 0.7, 23, 8, 0.4],
      [23, 16, 0.7, 29, 18, 0.4],
    ],
    [
      [21, 30, 2.2, 19, 21, 1.6],
      [19, 21, 1.4, 9, 16, 0.9],
      [19, 21, 1, 24, 10, 0.6],
      [12, 17, 0.7, 11, 7, 0.4],
      [9, 16, 0.6, 4, 19, 0.4],
    ],
  ][d];
  than(v, ong, [0x1c1418, 0x34262a, 0x54403e, 0x7c6058, 0xa88a7a], 101 + d, 0.4, 2);
  const C = [
    [[[6, 12, 5.4, 3.8]], [[26, 9.6, 5.4, 4]], [[15, 6, 7, 4.4]], [[21, 15, 4.4, 2.8]]],
    [[[28, 17.6, 3.6, 2.8]], [[9, 9, 7, 4.8]], [[22, 8.4, 7, 4.6]], [[16, 17, 4.4, 2.6]]],
    [[[4.6, 18, 4, 2.8]], [[11, 8, 7.4, 4.6]], [[24.6, 10, 6.4, 4.8]], [[15, 18, 4, 2.4]]],
  ][d];
  C.forEach((c, i) =>
    phan(v, (t) => t.tan(c, H, { hat: 103 + i + d * 5, la: 2.6, sangThem: 0.12 }), {
      vien: 0x3c1428,
      sang: 0.4,
    }),
  );
  C.forEach(([[cx, cy, rx, ry]], i) => {
    for (let k = 0; k < 4; k++) {
      const x = Math.round(cx + (bam(k, i, 107 + d) - 0.5) * rx * 1.4);
      const y = Math.round(cy + (bam(k, i, 109 + d) - 0.5) * ry * 1.3);
      for (const [a, b] of [
        [0, -1],
        [-1, 0],
        [1, 0],
        [0, 1],
      ])
        v.px(x + a, y + b, H[4]);
      v.px(x, y, VANG[3]);
    }
  });
  for (const [x, y] of [
    [4, 27],
    [25, 25],
    [27, 29],
    [8, 30],
    [22, 22],
  ])
    v.px(x, y, H[3]);
  chanReu(
    v,
    [
      [5, 19],
      [2, 14],
      [12, 25],
    ][d],
    31,
  );
  bong(v, [15, 10, 20][d], 30.4, 9, 1.4);
  return v;
}
function cayNon(m, d) {
  const v = new Tranh(32, 32);
  const R = m === 0 ? BACH[0] : [0x342818, 0x584426, 0x806a38, 0xaa9452, 0xd4c280, 0xf0e4b4];
  if (d === 0) motBach(v, { cx: 16, goc: 30, ngon: 5, r: 6, R, hat: 111 });
  else if (d === 1) {
    motBach(v, { cx: 23, goc: 28, ngon: 9, r: 4.4, R, hat: 113 });
    motBach(v, { cx: 9, goc: 30, ngon: 7, r: 4.8, R, hat: 115 });
  } else {
    // cây mới trồng: cọc chống, dải son
    than(
      v,
      [
        [12, 30, 1, 17, 9, 0.6],
        [14, 20, 0.5, 8, 15, 0.4],
      ],
      GO,
      117,
      0.4,
      1.4,
    );
    tang(v, [[[8, 14, 4, 2.8]], [[18, 8, 6.6, 4.6]]], R, 119);
    for (let y = 12; y < 31; y++) {
      v.px(23 - (y - 12) * 0.1, y, GO[4]);
      v.px(24 - (y - 12) * 0.1, y, GO[2]);
    }
    for (let x = 15; x < 24; x++) v.px(x, 16 + (x % 4 === 3 ? 1 : 0), SON[2]);
    for (let i = 0; i < 4; i++) v.px(23, 17 + i, SON[3]);
  }
  chanReu(v, [[12], [5, 19], [8, 20]][d], 31);
  bong(v, 16, 30.4, 9, 1.3);
  return v;
}
function lieuHo(m, d) {
  const v = new Tranh(32, 32);
  const R =
    m === 0
      ? [0x1c4a34, 0x2e6e48, 0x50986a, 0x80c088, 0xbce4ac]
      : [0x5a6c6c, 0x80948e, 0xa8bab0, 0xd0dcd0, 0xf4faf0];
  const [gx, nx, r] = [
    [15, 17, 13],
    [21, 15, 13.6],
  ][d];
  than(
    v,
    [
      [gx, 30, 2.4, nx, 8, 1.1],
      [nx, 14, 0.9, nx - 9, 8, 0.4],
      [nx, 12, 0.9, nx + 9, 8, 0.4],
    ],
    GO,
    121 + d,
  );
  // mành lá ba bó rủ tách nhau, hở thân ở giữa
  for (const [bo, lop] of [
    [-0.75, 1],
    [0.78, 1],
    [-0.32, 2],
    [0.3, 2],
    [0, 3],
  ])
    phan(
      v,
      (t) => {
        for (let i = -3; i <= 3; i++) {
          const x = nx + bo * r + i * 0.95;
          const y0 = 3 + Math.abs(bo) * 5 + Math.abs(i) * 0.7;
          const n =
            (lop === 3 ? 7 : 17 - Math.abs(bo) * 2) +
            bam(i, lop * 9 + bo * 7, 123 + d) * 7 -
            Math.abs(i);
          for (let k = 0; k < n && y0 + k < 29; k++) {
            const x1 = x + bo * k * 0.18 + Math.sin(k * 0.3 + i) * 0.5;
            t.px(
              x1,
              y0 + k,
              R[
                Math.max(
                  0,
                  Math.min(4, 3 - (i > 1 ? 1 : 0) - (k > n * 0.6 ? 1 : 0) + (i < -1 ? 1 : 0)),
                )
              ],
            );
            if (k % 4 === 2) t.px(x1 + 1, y0 + k, R[1]);
          }
        }
      },
      { sang: 0.4 },
    );
  chanReu(v, [gx - 8, gx + 5], 31);
  bong(v, gx, 30.4, 9, 1.4);
  return v;
}
function chuoi(m, d) {
  // chuối rừng: tàu lá to rách mép, bắp chuối son, buồng quả
  const v = new Tranh(32, 32);
  const R =
    m === 0
      ? [0x1a5a2a, 0x2e8638, 0x58b04c, 0x94d468, 0xd4f29c]
      : [0x3c5a22, 0x62822e, 0x92aa42, 0xc4cc66, 0xf0eea4];
  const la = (x0, y0, g, n, cong, rong) =>
    phan(v, (t) => {
      for (let k = 0; k <= n; k += 0.5) {
        const p = k / n;
        const x = x0 + Math.cos(g) * k;
        const y = y0 + Math.sin(g) * k + cong * p * p * n;
        const w = Math.sin(Math.PI * (0.1 + p * 0.86)) * rong;
        const nx = -Math.sin(g + p * cong);
        const ny = Math.cos(g + p * cong);
        for (let j = -w; j <= w; j += 0.5) {
          if (Math.abs(j) > w * 0.55 && Math.floor(k * 0.55 + (j > 0 ? 1 : 0)) % 3 === 0) continue; // rách
          const tr = ny * j < 0;
          t.px(
            x + nx * j,
            y + ny * j,
            R[Math.abs(j) < 0.5 ? 4 : tr ? 3 : Math.floor(k) % 3 ? 2 : 1],
          );
        }
      }
    });
  const goc = [[16], [11, 22], [19]][d];
  goc.forEach((x, i) => {
    const y1 = [15, i ? 19 : 14, 16][d];
    la(x, y1 + 1, -2.6, 11, 0.75, 2.6);
    la(x, y1 + 1, -0.5, 11, 0.75, 2.6);
    than(
      v,
      [[x, 30, 2.4, x, y1, 1.4]],
      [0x3a5a30, 0x5c8240, 0x8aac58, 0xb8d080, 0xe0ecae],
      131 + i,
      0.4,
      2.4,
    );
    for (let y = y1 + 4; y < 30; y += 4) v.px(x + (y % 8 ? 0 : -1), y, 0x7a5c38);
    la(x, y1, -2.05, 12, 0.55, 2.7);
    la(x, y1, -1.05, 12, 0.55, 2.7);
    la(x, y1, -1.6, 11, d === 2 ? 0.3 : 0.1, 2.3);
  });
  if (d !== 1) {
    const x = goc[0] + 5;
    phan(v, (t) => {
      t.net(
        [
          [x - 3, 17],
          [x, 18],
          [x, 22],
        ],
        REU[1],
      );
      for (const [a, b] of [
        [-2, 19],
        [-1, 20],
        [1, 19],
        [2, 20],
        [-2, 21],
        [1, 21],
      ]) {
        t.px(x + a, b, VANG[3]);
        t.px(x + a, b + 1, VANG[2]);
      }
      for (const [a, b, c] of [
        [0, 23, 2],
        [-1, 24, 3],
        [0, 24, 2],
        [1, 24, 1],
        [-1, 25, 2],
        [0, 25, 2],
        [1, 25, 0],
        [0, 26, 1],
      ])
        t.px(x + a, b, SON[c]);
    });
  }
  chanReu(
    v,
    [
      [7, 21],
      [3, 24],
      [10, 24],
    ][d],
    31,
  );
  bong(v, 16, 30.4, 11, 1.5);
  return v;
}
function cayKho(m, d) {
  const v = new Tranh(32, 32);
  const R = m === 0 ? [0x2c3a38, 0x4a5c58, 0x72847c, 0x9eb0a4, 0xcad8c8] : GO;
  than(
    v,
    [
      [
        [14, 30, 2.8, 17, 18, 1.8],
        [17, 18, 1.5, 9, 7, 0.5],
        [17, 18, 1.4, 25, 8, 0.5],
        [21, 13, 0.8, 30, 14, 0.4],
        [13, 13, 0.7, 4, 13, 0.4],
      ],
      [
        [19, 30, 3, 16, 19, 2],
        [16, 19, 1.6, 5, 14, 0.6],
        [15, 18, 1.2, 18, 5, 0.5],
        [17, 12, 0.7, 26, 9, 0.4],
        [18, 24, 1, 27, 20, 0.4],
      ],
    ][d],
    R,
    141 + d,
  );
  // rêu phủ lưng cành rồi rủ xuống
  for (let x = 0; x < 32; x++)
    for (let y = 1; y < 28; y++)
      if (v.dac(x, y) && !v.dac(x, y - 1) && bam(x >> 1, y >> 2, 143) < 0.55) v.px(x, y, REU[3]);
  reuRu(v, { day: 0.45, dai: 6, y1: 22, hat: 145 + d });
  chanReu(
    v,
    [
      [4, 19],
      [9, 24],
    ][d],
    31,
  );
  bong(v, 16, 30.4, 9, 1.4);
  return v;
}
function linhMoc(m, d) {
  // quả sáng như chuông nhỏ treo dưới cành ngang
  const v = new Tranh(32, 48);
  const H =
    m === 0 ? [0x2e7a4c, 0x5cc070, 0xb0f8a0, 0xf8ffe0] : [0x24648c, 0x44a8d0, 0x9ceaf8, 0xf4ffff];
  const T = [0x141c26, 0x263440, 0x3e525c, 0x607880, 0x90a8a8];
  const ong =
    d === 0
      ? [
          [16, 46, 2.8, 15, 28, 1.8],
          [15, 28, 1.6, 17, 9, 0.8],
          [15, 30, 1.1, 4, 23, 0.5],
          [16, 25, 1.1, 28, 19, 0.5],
          [17, 15, 0.9, 6, 11, 0.4],
          [17, 12, 0.8, 25, 7, 0.4],
        ]
      : [
          [14, 46, 2.8, 18, 30, 1.8],
          [18, 30, 1.6, 14, 10, 0.8],
          [18, 32, 1.1, 29, 26, 0.5],
          [17, 26, 1.1, 5, 20, 0.5],
          [15, 16, 0.9, 26, 12, 0.4],
          [14, 13, 0.8, 6, 7, 0.4],
        ];
  than(
    v,
    [...ong, [ong[0][0] - 2, 46.6, 1.1, 7, 47, 0.5], [ong[0][0] + 2, 46.6, 1.1, 25, 47, 0.5]],
    T,
    151 + d,
    0.6,
    3,
  );
  for (let i = 0; i < 2; i++) {
    const [x0, y0, , x1, y1] = ong[i];
    v.net(
      [
        [x0, y0 - 1],
        [x1, y1],
      ],
      (_k, t) => (Math.sin(t * 14 + i * 2) > 0 ? H[2] : H[1]),
    );
  }
  tang(
    v,
    ong
      .slice(2)
      .map(([, , , x, y], i) => [[x, y - 0.6, i < 2 ? 5.4 : 4.6, 2.8]])
      .concat([[[ong[1][3], ong[1][4] - 2, 6.4, 4]]]),
    [0x12322c, 0x1e5444, 0x347c60, 0x5cac80, H[2], H[3]],
    153 + d,
    { la: 2 },
  );
  ong.slice(2).forEach(([x0, y0, , x1, y1], i) => {
    for (const p of [0.55, 0.95]) {
      const x = Math.round(x0 + (x1 - x0) * p);
      const y = Math.round(y0 + (y1 - y0) * p) + 3;
      const n = 2 + ((i + (p > 0.7 ? 1 : 0)) % 3);
      for (let k = 0; k < n; k++) v.px(x, y + k, H[1]);
      for (const [a, b, c] of [
        [0, 0, 3],
        [-1, 1, 2],
        [0, 1, 3],
        [1, 1, 1],
        [-1, 2, 2],
        [0, 2, 2],
        [1, 2, 0],
      ])
        v.px(x + a, y + n + b, H[c]);
    }
  });
  chanReu(v, [6, 20], 47);
  bong(v, 15, 46.4, 10, 1.6);
  return v;
}

// ------------------------------------------------------------------ THẢM (16 x 16)
const CO = [
  [0x24604a, 0x368660, 0x56ac78, 0x8ad498, 0xd0f8c4],
  [0x2c5a24, 0x468034, 0x6ca648, 0x9ecc68, 0xdcf4a8],
  [0x4c706c, 0x6a928a, 0x92b6aa, 0xbcd8c8, 0xf0faec],
];
function co(m, d) {
  // cỏ mềm lá ngắn cong ra hai bên, có hạt sương
  const v = o16();
  const D = [
    [
      [7, 14, 2, 9, -1.4, 1],
      [7, 14, 5, 6, -0.6, 2],
      [8, 14, 10, 5, 0.6, 2],
      [9, 14, 14, 9, 1.4, 1],
    ],
    [
      [4, 13, 1, 8, -0.8, 2],
      [5, 13, 7, 7, 0.8, 1],
      [11, 15, 8, 10, -0.8, 1],
      [12, 15, 14, 9, 0.8, 2],
    ],
    [
      [5, 15, 1, 11, -1, 1],
      [6, 15, 5, 8, 0, 2],
      [7, 15, 11, 10, 1, 2],
      [12, 10, 10, 5, -0.4, 1],
      [12, 10, 15, 6, 0.6, 2],
    ],
  ][d];
  kho(v, D, CO[m]);
  v.px(D[1][2], D[1][3], 0xffffff);
  v.px(D[3][2], D[3][3], CO[m][4]);
  return v;
}
function hoa(m, d) {
  // sen cạn: bông cánh xoè, lá tròn
  const v = o16();
  const H = HONG[m];
  const D = [
    [
      [8, 5, 2],
      [3, 9, 1],
      [13, 10, 1],
    ],
    [
      [5, 7, 2],
      [12, 4, 1],
      [11, 11, 1],
    ],
    [
      [11, 6, 2],
      [4, 5, 1],
      [6, 11, 1],
    ],
  ][d];
  for (const [x, y] of D)
    v.net(
      [
        [8 + (x - 8) * 0.4, 15],
        [x, y],
      ],
      0x2e6a44,
    );
  for (const [x, y] of [
    [4, 14],
    [11, 14],
  ])
    for (let a = -2; a <= 2; a++) {
      v.px(x + a, y, 0x2e6a44);
      if (Math.abs(a) < 2) v.px(x + a, y - 1, a < 0 ? 0x86cc88 : 0x52a066);
    }
  for (const [x, y, r] of D)
    for (const [a, b, c] of r > 1
      ? [
          [0, -3, 4],
          [-1, -2, 3],
          [0, -2, 4],
          [1, -2, 2],
          [-3, -1, 3],
          [-2, -1, 2],
          [-1, -1, 4],
          [0, -1, 3],
          [1, -1, 3],
          [2, -1, 1],
          [3, -1, 2],
          [-2, 0, 2],
          [-1, 0, 1],
          [0, 0, 3],
          [1, 0, 1],
          [2, 0, 1],
          [-1, 1, 0],
          [0, 1, 1],
          [1, 1, 0],
        ]
      : [
          [0, -2, 4],
          [-1, -1, 3],
          [0, -1, 3],
          [1, -1, 2],
          [-1, 0, 2],
          [0, 0, 1],
          [1, 0, 1],
        ])
      v.px(x + a, y + b, H[c]);
  for (const [x, y, r] of D) if (r > 1) v.px(x, y - 1, VANG[3]);
  v.vien(0x3c1830, { sang: 0.4, khuat: 0.6 });
  return v;
}
function duongXi(m, d) {
  const v = o16();
  const R = m === 0 ? XI[0] : XI[1];
  const tau = (x0, y0, x1, y1, u) => {
    for (let i = 0; i <= 14; i++) {
      const t = i / 14;
      const x = x0 + (x1 - x0) * t;
      const y = y0 + (y1 - y0) * t - u * 4 * t * (1 - t);
      const l = Math.min(3, (1 - t) * 4.6) * Math.min(1, t * 5);
      if (i % 2 === 0)
        for (let k = 1; k <= l; k++) {
          v.px(x, y - k, R[k + 1 > l ? 4 : 3]);
          v.px(x, y + k, R[1]);
        }
      v.px(x, y, R[2]);
    }
    // đầu lá non cuộn
    v.px(x1, y1 + 1, R[4]);
  };
  for (const a of [
    [
      [8, 14, 1, 10, 2],
      [8, 14, 15, 9, 2],
      [8, 14, 3, 4, 1],
      [8, 14, 13, 3, 1],
    ],
    [
      [4, 14, 15, 10, 2.4],
      [4, 14, 12, 3, 1.4],
      [4, 14, 1, 6, 0.6],
    ],
  ][d])
    tau(...a);
  return v;
}
function nam(m, d) {
  const v = o16();
  const M = m === 0 ? REU.slice(1) : XI[1];
  const ds =
    d === 0
      ? [
          [12, 9, 2.4, 5],
          [3.4, 11, 2, 3],
          [7.6, 5.6, 3.8, 8],
        ]
      : [
          [4.6, 5.4, 3, 8],
          [11, 8.4, 3.4, 6],
          [7.6, 11.6, 1.8, 3],
        ];
  for (const [cx, cy, r, chan] of ds) {
    for (let y = 0; y < chan; y++) {
      v.px(cx - 1, cy + 1 + y, 0xf4f4dc);
      v.px(cx, cy + 1 + y, y < 2 ? 0x8a9a7c : 0xc4ceb0);
    }
    for (let y = Math.floor(cy - r - 1); y <= cy + 1; y++)
      for (let x = Math.floor(cx - r - 1); x <= cx + r + 1; x++) {
        const nx = (x + 0.5 - cx) / (r + 0.4);
        const ny = (y + 0.5 - cy - 1) / (r + 1.4);
        if (nx * nx + ny * ny > 1 || ny > 0) continue;
        v.px(
          x,
          y,
          y >= cy
            ? M[0]
            : bam(x, y, 161 + d) > 0.86
              ? 0xffffff
              : tong(M, 0.44 - nx * 0.34 - ny * 0.42),
        );
      }
  }
  v.vien(VIEN);
  return v;
}
function mangReu(m, d) {
  const v = o16();
  const R = m === 0 ? REU : [0x24604c, 0x3c8a68, 0x68b68a, 0x9cdcac, 0xd0f6d0, 0xf0ffe8];
  const C =
    d === 0
      ? [
          [6, 10, 5.4, 3.2],
          [11.6, 6, 3.2, 2.2],
          [12, 12.6, 2.4, 1.6],
        ]
      : [
          [9, 6.6, 5.4, 2.8],
          [4, 11.4, 3, 2],
          [11, 12, 3.4, 2],
        ];
  for (let y = 0; y < 16; y++)
    for (let x = 0; x < 16; x++)
      for (const [cx, cy, rx, ry] of C) {
        const q =
          ((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2 + (bam(x, y, 163) - 0.5) * 0.4;
        if (q < 1)
          v.px(x, y, tong(R, 0.8 - q * 0.45 - (y - cy) * 0.1 + (bam(x, y, 165) - 0.5) * 0.24));
      }
  for (const [x, y] of d === 0
    ? [
        [5, 8],
        [8, 9],
      ]
    : [
        [8, 5],
        [11, 6],
      ]) {
    v.px(x, y - 1, 0xf0a058);
    v.px(x, y, R[1]);
  }
  return v;
}
function buiTra(m, d) {
  // bụi trà cắt tròn, búp non vàng lục, hoa trắng nhụy vàng
  const v = o16();
  const R = m === 0 ? BACH[0] : BACH[1];
  const C = [
    [[[8, 10, 6.8, 5]]],
    [[[5, 11, 4.4, 3.8]], [[11, 9.6, 4.6, 5]]],
    [[[8, 11.4, 7, 3.6]], [[8, 7.6, 4.4, 3.2]]],
  ][d];
  tang(v, C, R, 167 + d, { la: 2 });
  for (const [x, y] of [
    [
      [5, 9],
      [10, 7],
      [11, 12],
    ],
    [
      [4, 10],
      [11, 7],
      [12, 12],
    ],
    [
      [7, 6],
      [4, 11],
      [11, 12],
    ],
  ][d]) {
    v.px(x - 1, y, 0xffffff);
    v.px(x + 1, y, 0xd8e4d4);
    v.px(x, y - 1, 0xffffff);
    v.px(x, y, VANG[3]);
  }
  return v;
}
function lau(m, d) {
  const v = o16();
  const L = [0x34684c, 0x589064, 0x8cbc80];
  const B =
    m === 0 ? [0x5c463a, 0x84685a, 0xb09486, 0xdcc8b8] : [0x74847e, 0xa4b4ac, 0xd2dcd2, 0xffffff];
  const D = [
    [
      [4, 15, 2, 5],
      [8, 15, 8, 1],
      [12, 15, 14, 4],
    ],
    [
      [4, 15, 1, 3],
      [9, 15, 10, 2],
      [12, 15, 15, 7],
    ],
    [
      [5, 15, 6, 2],
      [9, 15, 4, 6],
      [11, 15, 13, 3],
    ],
  ][d];
  for (const [x0, y0, x1, y1] of D)
    kho(
      v,
      [
        [x0, y0, x1, y1, -0.3, 1],
        [x0 - 1, y0, x1 - 3, y1 + 7, -0.5, 2],
      ],
      L,
    );
  for (const [, , x, y] of D)
    for (let k = 0; k < 6; k++) {
      v.px(x - k * 0.3, y + k, B[k % 2 ? 2 : 3]);
      if (k > 0 && k < 5) {
        v.px(x + 1 - k * 0.3, y + k, B[1]);
        v.px(x - 1 - k * 0.3, y + k, B[2]);
      }
    }
  return v;
}
function thao(m, d) {
  const v = o16();
  const L = m === 0 ? [0x28643c, 0x4c9454, 0x88cc78] : [0x245c6c, 0x40909c, 0x7cccc8];
  const S = m === 0 ? [0xb8fc94, 0xfcffdc] : [0x94ecfc, 0xf4ffff];
  // cuống cong, mỗi cuống treo một giọt sáng
  for (const [x0, y0, x1, y1, u] of d === 0
    ? [
        [7, 15, 2, 8, -2],
        [8, 15, 13, 7, 2],
        [8, 15, 8, 3, 0],
      ]
    : [
        [6, 15, 3, 5, -1.6],
        [8, 15, 14, 10, 1.6],
        [8, 15, 11, 3, 1],
      ]) {
    kho(
      v,
      [
        [x0, y0, x1, y1, u, 1],
        [x0, y0, (x0 + x1) / 2 + u, (y0 + y1) / 2 - 1, u, 2],
      ],
      L,
    );
    for (const [a, b, c] of [
      [0, 1, 1],
      [-1, 2, 0],
      [0, 2, 1],
      [1, 2, 0],
      [0, 3, 0],
    ])
      v.px(x1 + a, y1 + b - 1, S[c]);
  }
  return v;
}
function beo(m, d) {
  // lá súng tròn khuyết, một nụ
  const v = o16();
  const R =
    m === 0 ? [0x3c8464, 0x68b488, 0xa0dcac, 0xdcf8d4] : [0x3e5442, 0x62785a, 0x8ca07c, 0xbccaa4];
  for (const [cx, cy, r] of d === 0
    ? [
        [5, 6, 3.6],
        [11.4, 10, 3.8],
        [4, 12.6, 2.2],
      ]
    : [
        [9, 5.4, 3.8],
        [4, 10.6, 3],
        [12, 12, 2.6],
      ])
    for (let y = Math.floor(cy - r); y <= cy + r; y++)
      for (let x = Math.floor(cx - r); x <= cx + r; x++) {
        const [a, b] = [x + 0.5 - cx, (y + 0.5 - cy) * 1.5];
        const q = Math.hypot(a, b) / r;
        if (q > 1 || (a > 0.2 && Math.abs(b) < a * 0.4)) continue;
        v.px(
          x,
          y,
          q > 0.8 ? (b > 0 ? R[0] : R[3]) : Math.abs(a) < 0.6 || Math.abs(b) < 0.6 ? R[1] : R[2],
        );
      }
  if (d === 1)
    for (const [a, b, c] of [
      [9, 3, 4],
      [8, 4, 3],
      [9, 4, 3],
      [10, 4, 2],
      [9, 5, 1],
    ])
      v.px(a, b, HONG[0][c]);
  return v;
}
function canhHoa(m, d) {
  // thảm cánh hoa rụng
  const v = o16();
  const H = HONG[m];
  const n = [14, 10, 18][d];
  for (let i = 0; i < n; i++) {
    const g = i * 2.4 + d;
    const r = Math.sqrt((i + 0.5) / n);
    const x = Math.round(7.5 + Math.cos(g) * 7 * r);
    const y = Math.round(8.5 + Math.sin(g) * 5.4 * r);
    v.px(x, y, H[3 + (i % 2)]);
    if (i % 3 !== 2) v.px(x + (i % 2 ? 1 : -1), y, H[2]);
    if (i % 4 === 0) v.px(x, y + 1, H[1]);
  }
  return v;
}
function dauVuon(m) {
  // dấu bàn chân vượn: gót dài, bốn ngón khum, ngón cái choãi hẳn ra
  const v = o16();
  const c = m === 0 ? 0x4e5a40 : 0x3a4030;
  const H = ["#.#.#..", "#.#.#.#", "......#", ".###.#.", ".####..", ".###...", "..##..."];
  for (const [x0, y0, lat] of [
    [0, 8, false],
    [9, 1, true],
  ])
    H.forEach((h, y) =>
      [...h].forEach((k, x) => {
        if (k === "#") v.px(x0 + (lat ? 6 - x : x), y0 + y, c);
      }),
    );
  return v;
}
function quaRung(m, d) {
  // đào rừng rụng: quả nguyên, quả vượn cắn dở, lá
  const v = o16();
  const Q = m === 0 ? [SON[2], SON[3], SON[4], 0xffe4c4] : [VANG[1], VANG[2], VANG[3], VANG[4]];
  for (const [x, y, can] of d === 0
    ? [
        [4, 7, false],
        [10, 11, true],
      ]
    : [
        [9, 6, true],
        [4, 10, false],
        [10, 12, false],
      ]) {
    ["ab.", "bcd", "ced"].forEach((h, b) =>
      [...h].forEach((k, a) => {
        if (k === "." || (can && b === 0 && a === 1)) return;
        v.px(x + a, y + b, Q[{ a: 3, b: 2, c: 2, d: 1, e: 0 }[k]]);
      }),
    );
    if (can) v.px(x + 1, y + 1, GO[2]);
    v.px(x + 1, y - 1, REU[2]);
    v.px(x + 2, y - 1, REU[4]);
  }
  v.vien(0x3a1c1c, { sang: 0.4, khuat: 0.6 });
  return v;
}
/** CỎ CAO: sáu khóm lá bản to màu ngọc sẫm, khác hẳn cỏ thấp để vẫn nhận ra là cỏ cao. */
function coCao(d) {
  const v = o16();
  const C = [XI[1], XI[0]][d % 2];
  const n = [9, 7, 11, 9, 7, 11][d];
  for (let i = 0; i < n; i++) {
    const p = ((i * 4 + 1) % n) / (n - 1);
    const x = 4 + p * 8;
    const h = 8 + bam(i * 7, d, 171) * 5.6;
    const ng = (p - 0.5) * [10, 7, 12, 9, 6, 11][d] + [0, 2, -1, -3, 3, 1][d];
    const y0 = 15 - Math.abs(p - 0.5) * 2;
    // hai mép lá: sáng trái, tối phải => lá bản rộng
    kho(
      v,
      [
        [x + 1, y0, x + ng + 0.6, y0 - h + 1, ng * 0.16, 1],
        [x, y0, x + ng, y0 - h, ng * 0.16, 1 + (i % 3)],
      ],
      C,
    );
    if (i % 2) v.px(x + ng, y0 - h, C[4]);
  }
  if (d > 3)
    for (const [x, y] of [
      [4, 5],
      [11, 3],
    ])
      for (const [a, b, c] of [
        [0, 0, 4],
        [-1, 1, 3],
        [0, 1, 3],
        [1, 1, 2],
      ])
        v.px(x + a, y + b, HONG[0][c]);
  v.vien(0x0c2418, { sang: 0.4, khuat: 0.6 });
  return v;
}

// ------------------------------------------------------------------ ĐÁ + CẢNH
/** Nền sỏi lẫn rêu trải kín bề ngang ô để các ô đá cạnh nhau liền nhau. */
function nenDa(v, y0, hat) {
  for (let x = 0; x < v.w; x++) {
    const tren =
      y0 + Math.round(Math.sin((x / v.w) * Math.PI * 4 + hat) * 1.4 + bam(x >> 1, hat, 7) * 2);
    for (let y = tren; y < v.h; y++) {
      const h = bam(x >> 1, y >> 1, hat);
      v.px(
        x,
        y,
        y === tren ? REU[3] : h > 0.66 ? REU[2] : h > 0.4 ? REU[1] : h > 0.18 ? DA[2] : DA[1],
      );
    }
  }
}
/**
 * Đá vôi dựng: đỉnh tròn, mặt trước khía dọc như rèm đá, mũ rêu rủ thành tua. `[cx, tren, rx, day, bảng màu]`, vẽ sau -> trước.
 */
function cotDa(v, ds, hat, reu = 0.8) {
  ds.forEach(([cx, tren, rx, day, R = DA], i) =>
    phan(v, (t) => {
      for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
        const u = (x + 0.5 - cx) / rx;
        if (Math.abs(u) >= 1) continue;
        const y0 =
          tren +
          (1 - Math.sqrt(1 - u * u)) * Math.min(rx * 1.1, (day - tren) * 0.6) +
          (bam(x, i, hat) - 0.5) * 1.4;
        const khia = Math.sin(x * 1.5 + i * 2 + hat) * 0.13 + (bam(x, i, hat + 1) - 0.5) * 0.12;
        const tua = 2 + bam(x, i, hat + 2) * (day - tren) * 0.3 * reu + (1 - u * u) * 1.5;
        for (let y = Math.floor(y0); y <= day - Math.abs(u) ** 5 * 1.6; y++) {
          const p = (y - tren) / (day - tren);
          if (reu && y - y0 < tua) {
            t.px(x, y, REU[y - y0 < 1 ? 4 : y - y0 > tua - 1.2 ? 1 : u < 0.2 ? 3 : 2]);
            continue;
          }
          let l = 0.66 - u * 0.36 - p * 0.16 + khia;
          if (bam(x >> 1, y >> 2, hat + 3) > 0.9) l -= 0.24; // hốc
          t.px(x, y, tong(R, l));
        }
      }
    }),
  );
}
const da = (v, ds) => {
  for (const k of ds) khoiDa(v, { R: DA, RR: REU, ...k });
};
function daReuMong(_m, d) {
  const v = o16();
  nenDa(v, 2, 601 + d);
  cotDa(
    v,
    [
      [
        [11.4, 3, 4.4, 14],
        [5.4, 0, 5.2, 14.6],
      ],
      [
        [4, 5, 3.8, 14, DA_AM],
        [10.4, 1, 5.4, 14.6],
      ],
      [[8, 2, 7.4, 14.6]],
      [
        [4, 3, 3.6, 13],
        [12, 4, 3.8, 13.6, DA_AM],
        [8, 7, 4, 15],
      ],
    ][d],
    181 + d * 3,
    0.6,
  );
  return v;
}
function daReuDay(_m, d) {
  // rêu trùm gần kín, chỉ hở chân đá
  const v = o16();
  nenDa(v, 2, 611 + d);
  da(
    v,
    [
      [{ cx: 8, cy: 9, rx: 7.4, ry: 6.4, hat: 191, reu: 0.95 }],
      [
        { cx: 5.4, cy: 9.4, rx: 5.4, ry: 5.8, hat: 193, reu: 0.9, R: DA_AM },
        { cx: 12, cy: 10, rx: 3.8, ry: 4.8, hat: 194, reu: 0.95 },
      ],
      [{ cx: 8, cy: 10.4, rx: 7.6, ry: 4.8, hat: 197, n: 8, reu: 1 }],
      [
        { cx: 10, cy: 8, rx: 5.4, ry: 7, hat: 199, reu: 0.85 },
        { cx: 3.6, cy: 12, rx: 3.2, ry: 3, hat: 196, reu: 1, R: DA_AM },
      ],
    ][d],
  );
  v.vien(VIEN);
  if (d % 2 === 0)
    kho(
      v,
      [
        [8, 5, 5, 1, -0.4, 3],
        [8, 5, 11, 1, 0.4, 2],
      ],
      REU,
    );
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
        (a, b, s) =>
          i % 3 === 0 && b < y && bam(a, b, 201) > 0.3
            ? REU[3]
            : tong([DA, DA_AM][i % 2], s * 0.98),
        { dinh: 0.8, day: 2.4 },
      ),
    ),
  );
  return v;
}
/** Vách nền của khối đá 2 ô: nét chỉ phụ thuộc `x` theo chu kỳ 32 nên hai ô cạnh nhau (dáng nào cũng vậy) nối liền, không lộ đường ghép. */
function vachNen(v, cao = 32) {
  const song = (x, k, p) => Math.sin(((x * k) / 32) * Math.PI * 2 + p);
  for (let x = 0; x < 32; x++) {
    const mep = 6 + Math.round(song(x, 1, 0.4) * 1.8 + song(x, 3, 1) * 1.1);
    const tua = mep + 3 + Math.round(song(x, 5, 2) * 1.6 + song(x, 9, 0) * 1.2);
    const day = cao - 4 + Math.round(song(x, 2, 1) * 1.2);
    for (let y = 0; y < cao; y++) {
      const h = bam(x >> 1, y >> 1, 641);
      if (y > day) v.px(x, y, h > 0.5 ? REU[1] : h > 0.2 ? DA[2] : DA[1]);
      else if (y <= mep) v.px(x, y, y === mep ? REU[4] : h > 0.7 ? REU[3] : REU[2]);
      else if (y <= tua) v.px(x, y, REU[y === tua ? 1 : 2]);
      else
        v.px(
          x,
          y,
          tong(
            DA,
            0.46 +
              song(x, 6, 0) * 0.13 +
              song(x, 11, 1) * 0.08 -
              ((y - mep) / cao) * 0.26 +
              (h - 0.5) * 0.08,
          ),
        );
    }
  }
}
function daTang(_m, d) {
  const v = new Tranh(32, 32);
  vachNen(v);
  cotDa(
    v,
    [
      [
        [22, 2, 7, 24],
        [11, 0, 7.6, 27],
        [24, 17, 6, 30, DA_AM],
      ],
      [
        [9, 5, 6.4, 24, DA_AM],
        [20, 1, 9, 28],
        [8, 18, 5.6, 30],
      ],
      [
        [24, 0, 6.4, 25],
        [15, 8, 8, 28, DA_AM],
        [5, 15, 4.4, 28],
      ],
      [
        [16, 0, 9.4, 26],
        [6, 14, 5, 29],
        [26, 12, 5, 28, DA_AM],
      ],
    ][d],
    211 + d * 7,
  );
  chanReu(
    v,
    [
      [2, 14],
      [14, 25],
      [10, 22],
      [12, 20],
    ][d],
    31,
  );
  return v;
}
function daDai(_m, d) {
  const v = new Tranh(32, 16);
  nenDa(v, 2, 621 + d);
  cotDa(
    v,
    [
      [
        [24, 3, 7, 14, DA_AM],
        [15, 0, 6.6, 14],
        [6, 4, 5.8, 15],
      ],
      [
        [7, 1, 6.8, 14],
        [25, 1, 6.4, 14],
        [16, 5, 6.6, 15, DA_AM],
      ],
      [
        [10, 0, 9.4, 14.6],
        [25, 5, 6.4, 15],
      ],
      [
        [4, 5, 4, 14],
        [13, 1, 5.6, 14, DA_AM],
        [23, 0, 7.6, 15],
      ],
    ][d],
    221 + d * 5,
    0.7,
  );
  return v;
}
function daDung(_m, d) {
  // măng đá cao, dương xỉ bám kẽ
  const v = new Tranh(16, 32);
  cotDa(
    v,
    d === 0
      ? [
          [8.6, 0, 5.4, 29],
          [4.4, 14, 4, 30, DA_AM],
          [12, 19, 3.6, 30.6],
        ]
      : [
          [5, 7, 4, 29],
          [10, 1, 5, 30],
          [6, 20, 5, 30.6, DA_AM],
        ],
    231 + d * 5,
  );
  for (const [x, y] of d === 0
    ? [[12, 11]]
    : [
        [13, 14],
        [4, 16],
      ])
    kho(
      v,
      [
        [x, y, x + 3, y + 2, 0, 3],
        [x, y, x + 2, y - 3, 0.4, 4],
        [x, y, x - 2, y - 2, 0, 3],
      ],
      REU,
    );
  chanReu(v, [1, 9], 31);
  return v;
}
function vach(_m, d) {
  const v = new Tranh(32, 48);
  cotDa(
    v,
    d === 0
      ? [
          [7, 5, 7.4, 44],
          [25, 2, 7, 44, DA_AM],
          [16, 0, 7.6, 40],
          [4, 24, 4.4, 46],
          [27, 26, 5, 46],
        ]
      : [
          [24, 3, 8, 44, DA_AM],
          [8, 7, 8, 44],
          [17, 0, 9.6, 44],
          [28, 31, 4, 46],
          [4, 33, 4, 46],
        ],
    241 + d * 9,
  );
  if (d === 0) {
    // thác: ba dải nước rơi vào vũng, bọt trắng
    for (let y = 8; y < 43; y++)
      for (let x = 12; x < 21; x++) {
        const mep = (x === 12 || x === 20) && bam(x, y >> 2, 243) > 0.5;
        if (mep) continue;
        const s = bam(x, (y - x * 3) >> 2, 245);
        v.px(x, y, s > 0.66 ? 0xffffff : s > 0.36 ? 0xc8f0ec : s > 0.14 ? 0x88ccd0 : 0x549ca8);
      }
    for (let y = 41; y < 48; y++)
      for (let x = 6; x < 27; x++) {
        const q = ((x + 0.5 - 16.5) / 10.4) ** 2 + ((y + 0.5 - 44.4) / 3.6) ** 2;
        if (q < 1)
          v.px(
            x,
            y,
            q > 0.78
              ? 0x3e7c88
              : bam(x, y, 247) > (Math.abs(x - 16) < 6 ? 0.45 : 0.85)
                ? 0xf4ffff
                : (x + y * 2) % 7 === 0
                  ? 0xb4e8e4
                  : 0x6cb8c0,
          );
      }
  } else {
    // hốc thờ khoét vào vách: vượn đá ngồi, hai ngọn nến
    v.da(
      [
        [10, 42],
        [10, 25],
        [13, 20],
        [17, 18],
        [21, 20],
        [24, 25],
        [24, 42],
      ],
      0x101c1c,
    );
    for (const [x, y] of [
      [10, 42],
      [24, 42],
    ])
      for (let i = 0; i < 17; i++) v.px(x, y - i, DA[i % 6 === 0 ? 3 : 4]);
    phan(v, (t) =>
      t.khoi(
        [
          [17, 37, 4, 17, 32, 3],
          [17, 27.4, 2.8],
          [13.6, 38, 1.4, 20.4, 38, 1.4],
          [14, 32, 1.2, 13.6, 37, 1.1],
          [20, 32, 1.2, 20.4, 37, 1.1],
        ],
        (_x, _y, s) => tong(VANG, s * 0.92),
        { dinh: 0.45, day: 2.6 },
      ),
    );
    for (const [x, y, c] of [
      [16, 27, VIEN],
      [18, 27, VIEN],
      [16, 29, VANG[1]],
      [17, 29, VANG[0]],
      [18, 29, VANG[1]],
      [12, 40, 0xf8ecd0],
      [12, 39, 0xffb040],
      [12, 38, 0xfff0a0],
      [22, 40, 0xf8ecd0],
      [22, 39, 0xffb040],
      [22, 38, 0xfff0a0],
    ])
      v.px(x, y, c);
    for (let x = 9; x < 26; x++)
      for (let y = 41; y < 44; y++) v.px(x, y, y === 41 ? DA[5] : y === 42 ? DA[3] : DA[1]);
    for (const [x, n] of [
      [12, 5],
      [15, 3],
      [20, 4],
      [22, 6],
    ])
      for (let i = 0; i < n; i++)
        v.px(x, 20 + i + Math.abs(x - 17) * 0.5, REU[i === n - 1 ? 4 : 3]);
  }
  chanReu(v, d === 0 ? [0, 27] : [2, 13, 26], 47);
  return v;
}
function tuongVien() {
  // vượn đá ngồi thiền, tay dài úp gối, chuỗi hạt gỗ, trước bệ chén hương
  const v = new Tranh(16, 32);
  cotDa(v, [[8, 24, 7.6, 31, DA_AM]], 251, 0.4);
  const to = (R) => (x, y, s) => tong(R, s * 0.94 + (bam(x, y, 253) - 0.5) * 0.12);
  phan(v, (t) =>
    t.khoi(
      [
        [8, 21, 4.6, 8, 16, 4],
        [3.6, 24.6, 1.9, 12.4, 24.6, 1.9],
      ],
      to(DA),
      { dinh: 0.5, day: 3 },
    ),
  );
  phan(v, (t) =>
    t.khoi(
      [
        [3.8, 15, 1.7, 2.6, 20, 1.4],
        [2.6, 20, 1.4, 4.4, 24, 1.2],
      ],
      to(DA),
      { dinh: 0.4, day: 1.8 },
    ),
  );
  phan(v, (t) =>
    t.khoi(
      [
        [12.2, 15, 1.7, 13.4, 20, 1.4],
        [13.4, 20, 1.4, 11.6, 24, 1.2],
      ],
      to(DA),
      { dinh: 0.4, day: 1.8 },
    ),
  );
  phan(v, (t) =>
    t.khoi(
      [
        [8, 8.2, 4.8],
        [3.6, 9, 1.4],
        [12.4, 9, 1.4],
      ],
      to(DA),
      { dinh: 0.45, day: 2.8 },
    ),
  );
  // mặt tim nhạt, mắt khép, miệng hiền
  for (const [x, y] of [
    [5, 8],
    [6, 7],
    [7, 8],
    [8, 8],
    [9, 7],
    [10, 8],
    [5, 9],
    [6, 9],
    [7, 9],
    [8, 9],
    [9, 9],
    [10, 9],
    [6, 10],
    [7, 10],
    [8, 10],
    [9, 10],
    [6, 11],
    [7, 11],
    [8, 11],
    [9, 11],
    [6, 8],
    [9, 8],
  ])
    v.px(x, y, DA_AM[y > 10 ? 4 : 5]);
  for (const [x, y, c] of [
    [5, 9, DA[0]],
    [6, 9, DA[0]],
    [9, 9, DA[0]],
    [10, 9, DA[0]],
    [7, 10, DA[1]],
    [8, 10, DA[1]],
    [6, 12, DA[0]],
    [7, 12, DA[0]],
    [8, 12, DA[0]],
    [9, 12, DA[0]],
    [5, 15, GO[3]],
    [6, 17, SON[2]],
    [7, 18, GO[3]],
    [8, 18, SON[2]],
    [9, 17, GO[3]],
    [10, 15, SON[2]],
    [8, 19, VANG[3]],
    [7, 28, 0xa86a3c],
    [8, 28, 0xcc9058],
    [9, 28, 0x704428],
    [8, 27, 0xf0e8d0],
    [8, 26, 0xff8848],
    [3, 7, REU[4]],
    [4, 5, REU[3]],
    [5, 4, REU[4]],
    [6, 3, REU[3]],
    [2, 16, REU[3]],
    [3, 14, REU[4]],
  ])
    v.px(x, y, c);
  chanReu(v, [0, 10], 31);
  return v;
}
function bia(_m, d) {
  const v = new Tranh(16, 32);
  cotDa(v, [[8, 25, 7.4, 31]], 261, 0.5);
  phan(v, (t) => {
    for (let y = 4; y < 28; y++)
      for (let x = 3; x < 13; x++) {
        if (y < 8 && Math.hypot(x + 0.5 - 8, y - 8) > 5.2) continue;
        if (d === 1 && y < 13 && x > 6 + (y - 4) * 0.9) continue;
        t.px(
          x,
          y,
          tong(DA_AM, x === 3 ? 0.94 : x === 12 ? 0.22 : 0.62 + (bam(x, y, 263) - 0.5) * 0.12),
        );
      }
    // đoá sen khắc thếp vàng thay cho chữ, sóng nước dưới chân
    const c = d === 0 ? 0 : 3;
    for (const [x, y, k] of [
      [7, 13, 3],
      [8, 13, 3],
      [6, 14, 2],
      [7, 14, 4],
      [8, 14, 4],
      [9, 14, 2],
      [5, 15, 2],
      [6, 15, 3],
      [7, 15, 3],
      [8, 15, 2],
      [9, 15, 3],
      [10, 15, 1],
      [6, 16, 1],
      [7, 16, 2],
      [8, 16, 2],
      [9, 16, 1],
    ])
      t.px(x, y + c, VANG[k]);
    for (let x = 5; x < 11; x++) for (const y of [23]) t.px(x, y + (x % 3 === 0 ? 1 : 0), DA_AM[1]);
    for (let x = 3; x < 13; x++)
      for (let y = 3; y < 13; y++)
        if (t.dac(x, y) && !t.dac(x, y - 1))
          for (let i = 0; i < 1 + bam(x, d, 265) * 4; i++) t.px(x, y + i, REU[i ? 3 : 4]);
  });
  chanReu(v, [0, 10], 31);
  return v;
}
/** Đèn đá chùa: mái cong, hộp sáng, đôn sen. */
function den(_m, d) {
  const v = new Tranh(16, 32);
  const y0 = d === 0 ? 9 : 14;
  cotDa(v, [[8, 26, 6, 31]], 271, 0.5);
  phan(v, (t) => {
    for (let y = y0 + 7; y < 28; y++)
      for (let x = 6; x < 10; x++) t.px(x, y, DA[x === 6 ? 4 : x === 9 ? 1 : 3]);
    for (let y = y0; y < y0 + 8; y++)
      for (let x = 4; x < 12; x++)
        t.px(
          x,
          y,
          x === 4 || x === 11 || y === y0 + 7
            ? DA[x === 11 ? 1 : 3]
            : y === y0 + 3 || x === 8
              ? 0xc88830
              : y < y0 + 3
                ? 0xffc860
                : 0xfff0b0,
        );
  });
  phan(v, (t) => {
    for (let y = 0; y < 5; y++) {
      const w = 1.4 + y * 1.3;
      for (let x = Math.ceil(8 - w); x < 8 + w; x++)
        t.px(x, y0 - 5 + y, y < 2 ? REU[3 + (x % 2)] : NGOI[x < 8 ? 3 : 1]);
    }
    for (const x of [1, 14]) t.px(x, y0 - 2, NGOI[4]);
    t.px(7, y0 - 6, VANG[3]);
    t.px(8, y0 - 6, VANG[2]);
  });
  chanReu(v, [0, 10], 31);
  return v;
}
/** Một lớp mái ngói cong hai đầu hếch. */
function mai(t, { cx, y0, y1, w0, w1 }) {
  for (let y = y0; y <= y1; y++) {
    const p = (y - y0) / (y1 - y0);
    const w = w0 + (w1 - w0) * p ** 1.5;
    for (let x = Math.ceil(cx - w); x < cx + w; x++)
      t.px(
        x,
        y,
        y === y1
          ? VANG[x % 3 ? 2 : 3]
          : tong(NGOI, 0.84 - ((x - cx) / w1) * 0.22 - p * 0.24 - (x % 3 === 0 ? 0.24 : 0)),
      );
  }
  for (const h of [-1, 1])
    for (let i = 0; i < 3; i++) {
      const x = cx + h * (w1 + i) - (h > 0 ? 1 : 0);
      t.px(x, y1 - 1 - i, NGOI[i === 2 ? 4 : 2]);
      if (i < 2) t.px(x, y1 - i, VANG[2]);
    }
}
function dinh() {
  // chùa nhỏ hai tầng mái, cột son, khói hương
  const v = new Tranh(32, 32);
  for (let y = 27; y < 31; y++)
    for (let x = 2; x < 30; x++)
      v.px(
        x,
        y,
        y === 27 ? DA[5] : y === 30 ? DA[0] : (x + (y > 28 ? 3 : 0)) % 6 === 0 ? DA[1] : DA[3],
      );
  for (let y = 17; y < 27; y++)
    for (let x = 5; x < 27; x++)
      v.px(
        x,
        y,
        x < 11 || x > 20 ? (y === 21 || x % 3 === 0 ? SON[0] : VANG[y < 21 ? 3 : 2]) : 0x1c1210,
      );
  // tượng vàng nhỏ + nến trong gian giữa
  for (const [x, y, c] of [
    [15, 20, VANG[3]],
    [16, 20, VANG[2]],
    [14, 22, VANG[2]],
    [15, 21, VANG[4]],
    [16, 21, VANG[3]],
    [17, 22, VANG[1]],
    [15, 22, VANG[3]],
    [16, 22, VANG[2]],
    [14, 23, VANG[1]],
    [15, 23, VANG[2]],
    [16, 23, VANG[2]],
    [17, 23, VANG[1]],
    [12, 23, 0xffe490],
    [19, 23, 0xffe490],
    [12, 24, 0xf4ecd8],
    [19, 24, 0xf4ecd8],
  ])
    v.px(x, y, c);
  for (let x = 12; x < 20; x++) for (let y = 25; y < 27; y++) v.px(x, y, SON[y === 25 ? 3 : 1]);
  for (const x of [4, 10, 20, 26])
    for (let y = 16; y < 27; y++) {
      v.px(x, y, SON[3]);
      v.px(x + 1, y, SON[1]);
    }
  phan(v, (t) => mai(t, { cx: 16, y0: 10, y1: 17, w0: 9, w1: 13 }));
  phan(v, (t) => {
    for (let y = 7; y < 11; y++)
      for (let x = 10; x < 22; x++) t.px(x, y, x % 3 === 0 ? SON[1] : SON[3]);
  });
  phan(v, (t) => {
    mai(t, { cx: 16, y0: 2, y1: 7, w0: 4, w1: 9 });
    for (const [x, y, k] of [
      [15, 0, 4],
      [16, 0, 3],
      [15, 1, 3],
      [16, 1, 2],
    ])
      t.px(x, y, VANG[k]);
  });
  v.vien(VIEN);
  chanReu(v, [0, 26], 31);
  return v;
}
function cong() {
  // cổng chùa: hai cột son trên đá tảng, mái ngói, chuông nhỏ treo, biển gỗ chạm sen
  const v = new Tranh(32, 32);
  cotDa(
    v,
    [
      [5, 25, 4.6, 31],
      [27, 25, 4.6, 31],
    ],
    281,
    0.6,
  );
  phan(v, (t) => {
    for (const x of [3, 25])
      for (let y = 9; y < 28; y++)
        for (let a = 0; a < 4; a++)
          t.px(x + a, y, y > 24 ? VANG[a > 2 ? 1 : 2] : SON[a === 0 ? 3 : a === 3 ? 0 : 2]);
    for (let x = 1; x < 31; x++) for (const y of [11, 12]) t.px(x, y, SON[y === 11 ? 3 : 1]);
  });
  phan(v, (t) => mai(t, { cx: 16, y0: 1, y1: 9, w0: 9, w1: 13 }));
  phan(v, (t) => {
    for (let y = 9; y < 16; y++)
      for (let x = 11; x < 21; x++)
        t.px(x, y, x === 11 || x === 20 || y === 9 || y === 15 ? VANG[2] : 0x2c1c18);
    for (const [x, y, k] of [
      [15, 11, 4],
      [16, 11, 3],
      [14, 12, 3],
      [15, 12, 4],
      [16, 12, 3],
      [17, 12, 2],
      [13, 13, 2],
      [14, 13, 3],
      [15, 13, 3],
      [16, 13, 2],
      [17, 13, 2],
      [18, 13, 1],
    ])
      t.px(x, y, VANG[k]);
  });
  for (const x of [9, 22])
    for (const [a, b, c] of [
      [0, 13, GO[1]],
      [0, 14, VANG[3]],
      [-1, 15, VANG[3]],
      [0, 15, VANG[4]],
      [1, 15, VANG[1]],
      [-1, 16, VANG[2]],
      [0, 16, VANG[3]],
      [1, 16, VANG[1]],
      [0, 17, SON[2]],
      [0, 18, SON[3]],
    ])
      v.px(x + a, b, c);
  for (const [x, y] of [
    [4, 2],
    [9, 1],
    [24, 2],
  ])
    for (let i = 0; i < 4; i++) v.px(x + (x < 16 ? 3 : 0), y + i + 2, REU[i === 3 ? 2 : 3]);
  chanReu(v, [0, 7, 21, 27], 31);
  return v;
}
function tanTich(_m, d) {
  const v = new Tranh(16, 32);
  const cot = (cx, y0, r) =>
    phan(v, (t) => {
      for (let y = y0; y <= 29; y++)
        for (let x = Math.ceil(cx - r); x < cx + r; x++) {
          if (y < y0 + bam(x, 7, 291 + d) * 4) continue; // miệng gãy
          const u = (x + 0.5 - cx) / r;
          t.px(
            x,
            y,
            y > 25
              ? tong(DA, 0.7 - u * 0.36)
              : tong(SON, 0.5 - u * 0.3 - (bam(x, y >> 1, 293) > 0.75 ? 0.3 : 0)),
          );
        }
    });
  if (d === 0) {
    cot(10, 6, 2.8);
    cotDa(v, [[4, 22, 3.8, 31]], 295);
  } else if (d === 1) {
    // đầu tượng đá vỡ nằm nghiêng
    phan(v, (t) =>
      t.khoi(
        [[8, 23, 6, 9, 21, 5.4]],
        (x, y, s) => tong(DA, s * 0.95 + (bam(x, y, 297) - 0.5) * 0.12),
        { day: 4 },
      ),
    );
    for (const [x, y, c] of [
      [5, 22, 0],
      [6, 22, 0],
      [10, 21, 0],
      [11, 21, 0],
      [8, 24, 1],
      [9, 24, 1],
      [7, 26, 0],
      [8, 26, 0],
      [9, 26, 0],
      [10, 25, 0],
    ])
      v.px(x, y, DA[c]);
    for (let x = 3; x < 14; x++)
      for (let i = 0; i < 1 + bam(x, 3, 299) * 4; i++)
        if (v.dac(x, 17 + i)) v.px(x, 17 + i, REU[3 + (i ? 0 : 1)]);
  } else {
    phan(v, (t) => {
      for (let y = 9; y < 30; y++)
        for (let x = 1; x < 15; x++) {
          if (y < 9 + Math.abs(x - 11) * 0.9 + bam(x, 3, 301) * 3) continue;
          const q = Math.hypot(x - 7, y - 22);
          if (q < 3.6) t.px(x, y, q > 2.7 ? DA[4] : 0x182420);
          else
            t.px(
              x,
              y,
              y % 4 === 3 || (x + (y >> 2) * 3) % 7 === 0
                ? 0x5e5a40
                : y > 26
                  ? DA[2]
                  : tong(
                      [0x5e5a40, 0x827a54, 0xa0966c, 0xbcb48c],
                      0.8 - x * 0.03 - (bam(x >> 1, y >> 2, 305) > 0.7 ? 0.2 : 0),
                    ),
            );
        }
    });
  }
  reuRu(v, { day: 0.3, dai: 4, y1: 24, hat: 303 + d });
  chanReu(v, [0, 10], 31);
  return v;
}
function cayDo(_m, d) {
  const v = new Tranh(32, 16);
  than(
    v,
    d === 0
      ? [
          [4, 10, 3.4, 24, 10, 2.6],
          [24, 10, 1.4, 31, 6, 0.5],
          [17, 9, 1, 21, 3, 0.4],
        ]
      : [
          [28, 10, 3.4, 9, 10, 2.4],
          [9, 10, 1.4, 1, 7, 0.5],
          [15, 9, 1, 12, 3, 0.4],
        ],
    GO,
    311 + d,
    0.5,
    3.4,
  );
  for (let x = 0; x < 32; x++)
    for (let y = 2; y < 12; y++)
      if (v.dac(x, y) && !v.dac(x, y - 1)) {
        for (let i = 0; i < 2 + bam(x, d, 313) * 4; i++) v.px(x, y + i, REU[i ? 3 : 4]);
        break;
      }
  const cx = d === 0 ? 4 : 28;
  for (let y = 5; y < 15; y++)
    for (let x = Math.floor(cx - 3); x <= cx + 3; x++) {
      const q = Math.hypot((x + 0.5 - cx) / 2.6, (y + 0.5 - 10) / 3.6);
      if (q < 1)
        v.px(x, y, q > 0.82 ? GO[1] : q < 0.4 ? 0x140e0c : Math.floor(q * 9) % 2 ? GO[4] : GO[3]);
    }
  // mầm cây mọc trên thân mục
  for (const x of d === 0 ? [12] : [20])
    kho(
      v,
      [
        [x, 7, x, 2, 0, 3],
        [x, 4, x - 3, 1, 0, 4],
        [x, 4, x + 3, 2, 0, 3],
      ],
      REU,
    );
  chanReu(v, d === 0 ? [9, 21] : [11, 22], 15);
  return v;
}
function luHuong(_m, d) {
  // đỉnh đồng ba chân cắm hương, khói cuộn
  const v = new Tranh(16, 32);
  const D = [0x2c2a1c, 0x54502e, 0x868046, 0xbab26c, 0xeae6a4];
  cotDa(v, [[8, 27, 6.6, 31, DA_AM]], 321, 0.3);
  phan(v, (t) => {
    for (const [x, y0] of [
      [4, 24],
      [8, 25],
      [11, 24],
    ])
      for (let y = y0; y < 29; y++) for (let a = 0; a < 2; a++) t.px(x + a, y, D[a ? 1 : 3]);
    t.khoi([[6, 21, 3.6, 10, 21, 3.6]], (_x, _y, s) => tong(D, s * 0.95), { dinh: 0.5, day: 3 });
    for (let x = 2; x < 14; x++) for (const y of [16, 17]) t.px(x, y, D[y === 16 ? 4 : 2]);
    for (const x of [1, 14]) for (let y = 13; y < 18; y++) t.px(x, y, D[x === 1 ? 3 : 1]);
    for (const [x, y] of [
      [6, 20],
      [9, 20],
      [7, 22],
      [8, 22],
    ])
      t.px(x, y, D[4]);
  });
  for (const [x, y] of [
    [5, 11],
    [8, 9],
    [10, 11],
  ]) {
    for (let i = 1; i < 16 - y; i++) v.px(x, y + i, SON[i % 2 ? 2 : 1]);
    v.px(x, y, 0xffc060);
  }
  // khói: đốm đặc thưa dần khi lên cao
  for (let k = 0; k < 9; k++) {
    const x = Math.round(8 + Math.sin(k * 0.8 + d * 2) * (1 + k * 0.35) + (d ? 1 : 0));
    v.px(x, 8 - k, k < 5 ? 0xf4faf4 : 0xd4e6dc);
    if (k > 1 && k % 2) v.px(x + 1, 8 - k, 0xc4dacc);
  }
  chanReu(v, [0, 11], 31);
  return v;
}
function chuong() {
  // giá gỗ son treo chuông đồng
  const v = new Tranh(32, 32);
  phan(v, (t) => {
    for (const [x, h] of [
      [5, -1],
      [25, 1],
    ])
      for (let y = 8; y < 31; y++)
        for (let a = 0; a < 2; a++) t.px(x + a + h * (y - 8) * 0.09, y, SON[a ? 1 : 3]);
    for (let x = 6; x < 26; x++) for (const y of [11, 12]) t.px(x, y, SON[y === 11 ? 3 : 0]);
  });
  phan(v, (t) => mai(t, { cx: 16, y0: 2, y1: 9, w0: 8, w1: 12.4 }));
  phan(v, (t) => {
    const D = XI[1];
    for (let y = 14; y < 27; y++) {
      const w = y < 16 ? 3.4 + (y - 14) : 4.6 + (y - 16) * 0.13 + (y > 24 ? 1 : 0);
      for (let x = Math.ceil(16 - w); x < 16 + w; x++)
        t.px(
          x,
          y,
          y === 19 || y === 24
            ? D[1]
            : tong(D, 0.7 - ((x + 0.5 - 16) / w) * 0.4 + (y < 19 && x % 3 === 0 ? 0.2 : 0)),
        );
    }
    for (const [x, y] of [
      [15, 13],
      [16, 13],
      [15, 12],
      [16, 12],
    ])
      t.px(x, y, D[2]);
    for (const [x, y] of [
      [15, 21],
      [16, 21],
      [15, 22],
      [16, 22],
    ])
      t.px(x, y, VANG[3]);
  });
  // dùi gỗ treo ngang
  for (let x = 21; x < 25; x++) for (const y of [21, 22]) v.px(x, y, GO[y === 21 ? 4 : 2]);
  chanReu(v, [2, 24], 31);
  bong(v, 16, 30, 9, 1.4);
  return v;
}

/** slug -> { dang, ve(màu, dáng) }. */
export const HINH = {
  tung_reu_cao: { dang: 4, ve: tungReu },
  co_quat_vuot_tan: { dang: 2, ve: coQuat },
  cay_ngoc_co_thu: { dang: 2, ve: daCoThu },
  xi_than_go: { dang: 3, ve: xiGo },
  truc_reu: { dang: 3, ve: trucReu },
  cay_hoa_chua: { dang: 3, ve: hoaChua },
  cay_non_reu: { dang: 3, ve: cayNon },
  lieu_ho: { dang: 2, ve: lieuHo },
  chuoi_rung: { dang: 3, ve: chuoi },
  cay_kho: { dang: 2, ve: cayKho },
  linh_moc_reu: { dang: 2, ve: linhMoc },
  co_ngoc_reu: { dang: 3, ve: co },
  hoa_chua: { dang: 3, ve: hoa },
  duong_xi_reu: { dang: 2, ve: duongXi },
  nam_luc_reu: { dang: 2, ve: nam },
  reu_da: { dang: 2, ve: mangReu },
  bui_tra: { dang: 3, ve: buiTra },
  lau_so_bo_ho: { dang: 3, ve: lau },
  thao_suong: { dang: 2, ve: thao },
  beo_ho: { dang: 2, ve: beo },
  canh_hoa_rung: { dang: 3, ve: canhHoa },
  dau_chan_vuon: { dang: 1, ve: dauVuon },
  qua_rung_rung: { dang: 2, ve: quaRung },
  da_phu_reu: { dang: 4, ve: daReuMong },
  da_reu: { dang: 4, ve: daReuDay },
  da_soi_reu: { dang: 4, ve: soi },
  da_tang_lon: { dang: 4, ve: daTang },
  da_dai_reu: { dang: 4, ve: daDai },
  da_dung_mang_da: { dang: 2, ve: daDung },
  vach_thac_hoc_tho: { dang: 2, ve: vach },
  tuong_vien_da: { dang: 1, ve: tuongVien },
  bia_kinh: { dang: 2, ve: bia },
  chua_mai_ngoc: { dang: 1, ve: dinh },
  den_da: { dang: 2, ve: den },
  cong_chua: { dang: 1, ve: cong },
  tan_tich_mieu: { dang: 3, ve: tanTich },
  cay_do_reu: { dang: 2, ve: cayDo },
  lu_huong_dong: { dang: 2, ve: luHuong },
  chuong_chua: { dang: 1, ve: chuong },
};
/** Khóm cỏ cao thay bụi lặp ở ô cỏ cao (`GID_BUSH`). */
export const CO_CAO = { so: 6, ve: coCao };
