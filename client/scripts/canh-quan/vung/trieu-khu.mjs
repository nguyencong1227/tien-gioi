// Cảnh quan Triều Khư vẽ RIÊNG từng loài (QUYET_DINH_M3 mục 96 điểm 5, mục 100): đáy biển lộ ra khi triều rút, muối bạc trên cao, rêu ướt dưới chân.
// `HINH[slug] = { dang, ve(màu, dáng) -> Tranh }`, `màu` theo cột `Biến thể` của docs/canh-quan/trieu_khu.md; mọi điểm ảnh đặc hẳn (tờ không nhận bán trong suốt).
// Dấu riêng của vùng: ngấn triều (`ngan`: phần dưới vạch nước ướt rêu, bám hà), vũng nước đọng ở chân (`vung`), hình mượn sinh vật biển.
import { coBong, cucDai, hoaChuong, hoaLiTi } from "../bai-hoa.mjs";
import { bam, tong, Tranh } from "../net.mjs";
import { kho, khoiDa } from "./ho-lam-hai.mjs";

const VIEN = 0x0e1a18;
const NEN_TOI = 0x64807a; // bóng tiếp đất: tông tối của mặt cỏ, đặc
const MUOI = [0x6a7c78, 0x94a8a2, 0xbccdc7, 0xdfebe6, 0xffffff];
const DA = [0x1e2824, 0x3c4a43, 0x5f6f64, 0x86958a, 0xaebbaf, 0xd8e2d8];
const GO = [0x1a1814, 0x332e27, 0x544b3f, 0x7c7060, 0xa89c86];
const GO_BAC = [0x3a3c38, 0x66685f, 0x959688, 0xc2c2b2, 0xe8e8dc];
const REU = [0x182620, 0x27382f, 0x3c5a48, 0x51785f, 0x76a07e, 0xaccba0];
const LAM_TOI = [0x101f22, 0x1c3438, 0x2c4e50, 0x44706c, 0x6c9a90, 0xa8c8bc];
const TAO = [0x123430, 0x1e5a50, 0x2f8a78, 0x5cc0a4, 0xb4f4dc];
const NGOC = [0x143c48, 0x206478, 0x3498a8, 0x68ccd0, 0xc4f8f0];
const HONG = [0x84505a, 0xb87c84, 0xdcaaa8, 0xf4d4cc, 0xffffff];
const BUN = [0x2c261e, 0x4c4234, 0x74664e, 0x9c8c6c, 0xc4b694];
const NUOC = [0x4c7880, 0x6fa0a6, 0xbfe0e0];
const GI = [0x2a1a16, 0x553028, 0x84503c, 0xb07c5c];
const NGOI = [0x12302e, 0x1f504c, 0x347a70, 0x58a698, 0x94d4c0];
const DEN_LUA = [0xb06c1c, 0xf0ac3c, 0xffdc80, 0xfffbe0];
const CO = [
  [0x2c4438, 0x456856, 0x648c74, 0x8cb094, 0xc0dcb8],
  [0x1c3228, 0x2e4e3c, 0x44704f, 0x68966a, 0xa0c494],
  [0x40382a, 0x62583f, 0x887c5a, 0xb0a47c, 0xdcd2ac],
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
/** Vũng nước đọng: chỉ vào chỗ trống, có vệt sáng ngang. */
function vung(v, cx, cy, rx, ry) {
  for (let y = Math.floor(cy - ry); y <= cy + ry; y++)
    for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
      const q = ((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2;
      if (q >= 1 || !v.s.inside(x, y) || v.s.alpha(x, y)) continue;
      v.px(x, y, NUOC[q > 0.72 ? 0 : (y * 2 + (x >> 2)) % 5 === 0 ? 2 : 1]);
    }
}
/** Con hà: chóp trắng 2 x 2 có lỗ tối. */
function ha(v, x, y) {
  if (!v.dac(x, y) || !v.dac(x + 1, y + 1)) return;
  v.px(x, y, MUOI[4]);
  v.px(x + 1, y, MUOI[3]);
  v.px(x, y + 1, MUOI[2]);
  v.px(x + 1, y + 1, DA[0]);
}
/** Ngấn triều: từ `y0` xuống ngả sang màu rêu ướt, ngay vạch có vệt muối, rải `n` con hà. */
function ngan(v, y0, n, hat, giu = () => false) {
  for (let x = 0; x < v.w; x++) {
    const vach = y0 + Math.round(Math.sin(x * 0.8 + hat));
    for (let y = vach; y < v.h; y++) {
      if (!v.dac(x, y) || v.mau(x, y) === VIEN || giu(x, y)) continue;
      const c = v.mau(x, y);
      const l = (((c >> 16) & 255) * 0.3 + ((c >> 8) & 255) * 0.59 + (c & 255) * 0.11) / 255;
      v.px(x, y, y === vach && bam(x >> 1, hat, 7) < 0.7 ? MUOI[3] : tong(REU, l * 0.95));
    }
  }
  for (let i = 0, k = 0; k < n && i < 90; i++) {
    const x = Math.floor(bam(i, hat, 3) * v.w);
    const y = Math.floor(y0 + 1 + bam(i, hat, 5) * (v.h - y0 - 5));
    if (!v.dac(x, y) || !v.dac(x + 1, y + 1) || v.mau(x, y) === VIEN || giu(x, y)) continue;
    ha(v, x, y);
    k++;
  }
}
/** Rong biển rủ từ điểm (x, y): dải mảnh lượn sóng. */
function rong(v, x, y, dai, R, hat = 0) {
  for (let k = 0; k < dai; k++) {
    const dx = Math.round(Math.sin(k * 0.7 + hat) * 0.8);
    if (!v.s.inside(x + dx, y + k)) continue;
    v.px(x + dx, y + k, R[k === 0 ? 4 : k > dai - 3 ? 3 : k % 3 === 0 ? 1 : 2]);
  }
}
/** Chân rong cỏ biển sát vật. */
function chanCo(v, ds, y0) {
  for (const x of ds) {
    v.px(x, y0, CO[1][0]);
    v.px(x + 1, y0, CO[1][1]);
    v.px(x, y0 - 1, CO[1][2]);
    v.px(x - 1, y0 - 2, CO[0][3]);
    v.px(x + 2, y0 - 1, CO[0][3]);
    v.px(x + 2, y0, CO[1][0]);
  }
}

// ------------------------------------------------------------------ CÂY
/** Cây chết: thân gỗ trôi bạc muối cong như sống cá, nhánh hai bên như xương sườn. */
function cayChet(m, d) {
  const v = new Tranh(32, 48);
  const R = [
    [0x6a706a, 0x9aa49c, 0xc8d2ca, 0xeaf2ec, 0xffffff],
    GO_BAC,
    [0x3c342a, 0x6a5e4c, 0x9a8c74, 0xc8bca0, 0xece4cc],
  ][m];
  const song = [
    [
      [12, 46],
      [17, 34],
      [15, 20],
      [20, 4],
    ],
    [
      [18, 46],
      [11, 35],
      [11, 22],
      [23, 7],
    ],
    [
      [14, 46],
      [15, 32],
      [20, 19],
      [11, 5],
    ],
  ][d];
  const diem = (q) => {
    const [a, b, c, e] = song;
    const p = 1 - q;
    const f = (i) => a[i] * p ** 3 + 3 * b[i] * p * p * q + 3 * c[i] * p * q * q + e[i] * q ** 3;
    return [f(0), f(1)];
  };
  const ong = [];
  for (let k = 0; k < 6; k++) {
    const [x0, y0] = diem(k / 6);
    const [x1, y1] = diem((k + 1) / 6);
    ong.push([x0, y0, 3.8 - k * 0.5, x1, y1, 3.3 - k * 0.5]);
  }
  for (let k = 0; k < 5; k++) {
    const [x, y] = diem(0.36 + k * 0.13);
    const l = [11, 10, 9, 7, 5][k];
    for (const h of [-1, 1]) {
      if ((k + d) % 4 === 3 && h === 1) continue; // nhánh đã gãy
      const xa = Math.max(1, Math.min(30, x + h * l));
      ong.push(
        [x, y, 1.1, (x + xa) / 2 + h, y - 1.6, 0.8],
        [(x + xa) / 2 + h, y - 1.6, 0.8, xa, y + 2.6, 0.5],
      );
    }
  }
  ong.push([10, 46.4, 1.4, 4, 47, 0.6], [17, 46.4, 1.4, 24, 47, 0.6]);
  v.khoi(ong, vo(R, 11 + m), { dinh: 0.4, day: 3 });
  v.vien(VIEN);
  ngan(v, 38, 3, d);
  const [rx, ry] = [
    [24, 27],
    [3, 25],
    [26, 23],
  ][d];
  rong(v, rx, ry, 8, TAO, d);
  vung(v, [22, 8, 23][d], 46, 8, 1.8);
  chanCo(v, [[4], [24], [5]][d], 47);
  bong(v, 15, 46.4, 12, 1.6);
  return v;
}
/** San hô khô: gạc nhánh, quạt lưới, chùm ống. */
function sanHo(m, d) {
  const v = new Tranh(32, 32);
  const R = [MUOI, HONG, [0x40544a, 0x64806e, 0x90ac94, 0xbcd2b8, 0xeaf6e2]][m];
  if (d === 0) {
    const ong = [];
    const moc = (x, y, a, l, r, sau) => {
      const x1 = x + Math.sin(a) * l;
      const y1 = y - Math.cos(a) * l;
      ong.push([x, y, r, x1, y1, r * 0.8]);
      if (!sau) return;
      moc(x1, y1, a - 0.5, l * 0.74, r * 0.8, sau - 1);
      moc(x1, y1, a + 0.52, l * 0.7, r * 0.8, sau - 1);
    };
    moc(15, 30, -0.45, 9, 2, 3);
    moc(17, 30, 0.6, 8.6, 1.9, 3);
    v.khoi(ong, vo(R, 21), { dinh: 0.2, day: 2 });
    v.vien(VIEN);
  } else if (d === 1) {
    // quạt san hô: gân toả, lưới ngang thủng lỗ
    lop(v, (t) => {
      for (let y = 2; y < 30; y++)
        for (let x = 1; x < 31; x++) {
          const [dx, dy] = [x - 15.5, 30 - y];
          const r = Math.hypot(dx, dy * 0.94);
          const a = Math.atan2(dx, dy);
          if (r > 26 - Math.abs(a) * 5 + Math.sin(a * 9) * 1.4 || Math.abs(a) > 1.12) continue;
          const gan = Math.abs(((((a * 8.4 + Math.sin(r * 0.4) * 0.3) % 1) + 1) % 1) - 0.5) < 0.2;
          if (!gan && r > 7 && Math.floor(r) % 4 !== 0) {
            if (r > 11) continue;
          }
          t.px(x, y, gan ? tong(R, 0.6 + r * 0.013 - dx * 0.012) : R[1]);
        }
    });
  } else
    [
      [6, 14, 3.4],
      [25, 12, 3.6],
      [12, 4, 3.8],
      [19, 9, 3.4],
      [10, 18, 3],
      [22, 20, 3],
      [15, 15, 3.4],
    ].forEach(([x, y0, r], i) =>
      lop(v, (t) => {
        const g = 16 + (x - 16) * 0.5;
        for (let y = y0; y < 31; y++) {
          const k = (y - y0) / (31 - y0);
          const cx = x + (g - x) * k * k;
          const w = r * (1 - k * 0.3) * (Math.floor((y + i) / 3) % 2 ? 1 : 0.9);
          for (let q = Math.ceil(cx - w); q <= cx + w; q++)
            t.px(q, y, tong(R, 0.72 - ((q - cx) / w) * 0.3 - k * 0.2));
        }
        for (let q = -r + 1; q < r; q++) t.px(x + q, y0 + 1, R[0]);
        for (let q = -r; q <= r; q++) t.px(x + q, y0 + (Math.abs(q) > r - 1 ? 1 : 0), R[4]);
      }),
    );
  ngan(v, 27, 2, d + 4);
  vung(v, 16, 30.4, 13, 1.6);
  chanCo(v, [[3, 25], [6], [2]][d], 31);
  bong(v, 16, 30.4, 14, 1.4);
  return v;
}
/** Tùng muối: gió biển bẻ thân, các mảng tán dạt về một phía, đóng muối trên mặt. */
function tung(m, d) {
  const v = new Tranh(32, 48);
  const R = m === 0 ? REU : LAM_TOI;
  v.khoi(
    [
      [
        [8, 46, 3, 9, 34, 2.2],
        [9, 34, 2, 16, 22, 1.5],
        [16, 22, 1.4, 25, 11, 0.8],
        [10, 32, 1, 22, 31, 0.6],
      ],
      [
        [22, 46, 3, 20, 32, 2.2],
        [20, 32, 2, 11, 24, 1.4],
        [11, 24, 1.3, 13, 9, 0.8],
        [20, 32, 1, 27, 24, 0.6],
      ],
      [
        [13, 46, 3, 17, 36, 2.2],
        [17, 36, 2, 12, 24, 1.5],
        [12, 24, 1.3, 19, 8, 0.8],
        [16, 34, 1, 27, 33, 0.6],
      ],
    ][d],
    vo(GO, 31 + d),
    { dinh: 0.4, day: 2.8 },
  );
  v.vien(VIEN);
  ngan(v, 39, 3, d + 7);
  [
    [
      [22, 30, 8, 4],
      [9, 26, 6, 3.6],
      [21, 20, 9, 5],
      [22, 10, 8.6, 6],
    ],
    [
      [25, 24, 6, 4],
      [8, 25, 7, 4.4],
      [15, 17, 9, 5],
      [12, 8, 9, 5.6],
    ],
    [
      [24, 32, 6.6, 4],
      [9, 26, 7.6, 4.6],
      [19, 18, 9, 5],
      [17, 8, 7.6, 5.6],
    ],
  ][d].forEach((c, i) => {
    lop(v, (t) => {
      t.tan([c, [c[0] - c[2] * 0.4, c[1] + 1, c[2] * 0.6, c[3] * 0.8]], R, {
        hat: 33 + d * 5 + i,
        la: 2,
      });
      // muối đóng mặt trên
      for (let x = 0; x < 32; x++)
        for (let y = 1; y < 46; y++)
          if (t.dac(x, y) && !t.dac(x, y - 1)) {
            if (bam(x >> 1, i, 35 + d) < 0.42) t.px(x, y, MUOI[3]);
            break;
          }
    });
    rong(
      v,
      Math.round(c[0] + (i % 2 ? -3 : 3)),
      Math.round(c[1] + c[3] - 1),
      4 + (i % 3) * 2,
      TAO,
      i,
    );
  });
  chanCo(v, [[14], [14], [5, 21]][d], 47);
  bong(v, 14, 46.4, 11, 1.6);
  return v;
}
/** Đước cổ: thân nâng khỏi bùn trên vòm rễ chống, nước đọng dưới vòm. */
function duoc(m, d) {
  const v = new Tranh(64, 64);
  const R = m === 0 ? GO : [0x1a2418, 0x34442c, 0x556844, 0x7c8e60, 0xacb884];
  const L = m === 0 ? [0x20281c, 0x3a4630, 0x5a6844, 0x7e8c5c, 0xa8b47c, 0xd4dca8] : REU;
  const goc = d ? [30, 41] : [33, 40];
  const ong = [];
  for (const [x1, cao] of d
    ? [
        [4, 5],
        [13, 2],
        [23, 0],
        [36, 0],
        [47, 3],
        [59, 6],
      ]
    : [
        [6, 4],
        [17, 1],
        [28, 0],
        [40, 0],
        [50, 2],
        [60, 5],
      ]) {
    const h = Math.sign(x1 - goc[0]);
    const xg = goc[0] + (x1 - goc[0]) * 0.62;
    const yg = goc[1] + 4 - cao;
    ong.push(
      [goc[0] + h * 2, goc[1] - 2 - cao, 2.2, xg, yg, 1.8],
      [xg, yg, 1.8, x1, 54, 1.5],
      [x1, 54, 1.5, x1 + h, 61.6, 1.2],
    );
  }
  ong.push(
    ...(d
      ? [
          [30, 42, 5.4, 34, 26, 4],
          [34, 27, 3.4, 48, 17, 1.6],
          [33, 28, 3.4, 20, 14, 1.8],
          [31, 32, 1.8, 11, 27, 1],
        ]
      : [
          [33, 42, 5.4, 28, 28, 4],
          [28, 29, 3.2, 14, 18, 1.8],
          [29, 28, 3.2, 40, 13, 1.8],
          [31, 32, 1.8, 52, 25, 1],
        ]),
  );
  v.khoi(ong, vo(R, 41 + d), { dinh: 0.5, day: 5 });
  v.vien(VIEN);
  ngan(v, 51, 9, d + 9);
  (d
    ? [
        [12, 26, 10, 6],
        [50, 19, 12, 8],
        [22, 13, 14, 9],
        [38, 9, 13, 7.4],
      ]
    : [
        [52, 25, 10, 6.4],
        [13, 19, 12, 8],
        [43, 13, 14, 8.6],
        [27, 9, 13, 7.4],
      ]
  ).forEach((c, i) => {
    lop(v, (t) =>
      t.tan(
        [
          c,
          [c[0] - 6, c[1] + 2, c[2] * 0.6, c[3] * 0.7],
          [c[0] + 6, c[1] + 2, c[2] * 0.6, c[3] * 0.7],
        ],
        L,
        { hat: 43 + d * 7 + i, la: 3 },
      ),
    );
    // trụ mầm rủ xuống
    for (const q of [-0.6, 0.1, 0.66])
      rong(
        v,
        Math.round(c[0] + c[2] * q),
        Math.round(c[1] + c[3] * 0.8),
        5 + ((i + Math.round(q * 9)) & 3) * 2,
        m === 0 ? CO[2] : TAO,
        i,
      );
  });
  chanCo(v, [8, 30, 52], 63);
  vung(v, 32, 60, 30, 3.4);
  bong(v, 32, 61.6, 30, 2.4);
  return v;
}
/** Mầm đước: trụ quả thuôn cắm bùn, đội chùm lá dày. */
function mam(m, d) {
  const v = new Tranh(32, 32);
  const L = m === 0 ? [0x2a4a34, 0x44704c, 0x68986a, 0x98c48c, 0xd0ecb8] : BUN;
  const cay = [
    [
      [13, 30, 14, 12, 7],
      [23, 30, 22, 21, 4],
    ],
    [
      [18, 30, 15, 14, 6.6],
      [7, 30, 8, 18, 4.6],
    ],
    [
      [10, 30, 9, 16, 5.4],
      [17, 30, 18, 9, 6],
      [26, 30, 25, 20, 4],
    ],
  ][d];
  for (const [x0, y0, x1, y1, r] of cay) {
    lop(v, (t) =>
      t.khoi(
        [
          [x0, y0, 0.8, (x0 + x1) / 2, (y0 + y1) / 2 + 2, 1.9],
          [(x0 + x1) / 2, (y0 + y1) / 2 + 2, 1.9, x1, y1, 0.8],
        ],
        vo(m === 0 ? REU : GO, 51),
        {
          dinh: 0.3,
          day: 1.2,
        },
      ),
    );
    lop(v, (t) => {
      for (const a of [-1.45, 1.45, -0.7, 0.7, 0])
        for (let k = 0; k < r; k += 0.5) {
          const w = Math.sin((k / r) * Math.PI) * r * 0.24 + 0.3;
          for (let q = -w; q <= w; q += 0.5)
            t.px(
              x1 + Math.sin(a) * k + Math.cos(a) * q,
              y1 - Math.cos(a) * k * 0.9 + Math.sin(a) * q,
              L[Math.abs(q) < 0.4 ? 1 : q < 0 ? 3 : 2],
            );
        }
      t.px(x1 - 1, y1 - 2, L[4]);
    });
  }
  vung(v, 15, 30.4, 11, 1.6);
  chanCo(v, [[4], [22], [13]][d], 31);
  bong(v, 15, 30.4, 12, 1.4);
  return v;
}
/** Liễu nước mặn: lá là những dải tảo bẹ rộng lượn sóng. */
function lieu(m, d) {
  const v = new Tranh(32, 48);
  const R = m === 0 ? LAM_TOI.slice(1) : [0x4c5c58, 0x748884, 0x9cb2ac, 0xc4d6d0, 0xeef8f4];
  v.khoi(
    d
      ? [
          [20, 46, 3, 14, 32, 2.2],
          [14, 32, 2, 17, 11, 1.3],
        ]
      : [
          [11, 46, 3, 17, 33, 2.2],
          [17, 33, 2, 14, 11, 1.3],
        ],
    vo(GO, 61),
    { dinh: 0.5, day: 2.8 },
  );
  v.vien(VIEN);
  for (const lp of [0, 1]) {
    const n = lp ? 5 : 7;
    for (let k = 0; k < n; k++) {
      const x0 = 3 + (k * 26) / (n - 1);
      const a = (x0 - 16) / 13;
      if (lp && Math.abs(a) < 0.1) continue;
      const y0 = 9 + a * a * 6;
      const dai = (lp ? 16 : 26) + bam(k, d, 63 + lp) * 9 - (d && k % 2 ? 9 : 0);
      lop(
        v,
        (t) => {
          for (let i = 0; i < dai && y0 + i < 46; i++) {
            const x = x0 + Math.sin(i * 0.36 + k * 1.7 + d) * 1.5;
            const w = i > dai - 4 ? (dai - i) * 0.3 : 1.3;
            for (let q = Math.round(x - w); q <= x + w; q++)
              t.px(
                q,
                y0 + i,
                R[
                  Math.min(
                    4,
                    (q < x - 0.4 ? 3 : q < x + 0.6 ? 2 : 1) + (i % 6 === 0 ? 1 : 0) - (lp ? 0 : 1),
                  )
                ],
              );
          }
        },
        { vien: R[0], sang: 0.9, khuat: 0.9 },
      );
    }
  }
  lop(v, (t) =>
    t.tan(
      d
        ? [
            [7, 12, 6, 5],
            [24, 10, 7, 6],
            [14, 6, 9, 5],
          ]
        : [
            [8, 9, 7, 5.6],
            [25, 13, 6, 5],
            [18, 6, 9, 5],
          ],
      [LAM_TOI[0], ...R],
      { hat: 65 + d, la: 2 },
    ),
  );
  vung(v, 16, 46, 14, 1.8);
  chanCo(v, [3, 24], 47);
  return v;
}
/** Trúc trôi dạt: ống ngà gãy vát, nghiêng tựa nhau, chỉ còn vài lá. */
function truc(m, d) {
  const v = new Tranh(32, 48);
  const R = m === 0 ? [0x7c7460, 0xb0a88c, 0xdcd6bc, 0xf4f0de, 0xffffff] : BUN;
  (d
    ? [
        [5, 46, 13, 5],
        [12, 46, 6, 14],
        [18, 47, 19, 9],
        [23, 46, 29, 16],
      ]
    : [
        [8, 46, 3, 10],
        [14, 47, 23, 4],
        [20, 46, 14, 15],
        [25, 47, 28, 24],
      ]
  ).forEach(([x0, y0, x1, y1], i) =>
    lop(v, (t) => {
      for (let y = y1; y <= y0; y++) {
        const x = Math.round(x0 + ((x1 - x0) * (y0 - y)) / (y0 - y1));
        const dot = (y + i * 5) % 11;
        for (let q = 0; q < 4; q++) {
          if (y - y1 < q * 1.2) continue;
          t.px(x + q, y, dot === 0 ? R[0] : dot === 1 ? R[4] : R[[3, 3, 2, 1][q]]);
        }
        if (y === y1 + 5) t.px(x + 1, y, R[0]);
      }
      const x = Math.round(x0 + (x1 - x0) * 0.62);
      const y = Math.round(y0 + (y1 - y0) * 0.62);
      for (let k = 0; k < 7; k++) {
        t.px(x + (i % 2 ? -1 - k : 4 + k), y - 2 + k * 0.7, REU[k < 3 ? 3 : 4]);
        if (k < 5) t.px(x + (i % 2 ? -1 - k : 4 + k), y - 1 + k * 0.7, REU[2]);
      }
    }),
  );
  ngan(v, 38, 5, d + 13);
  vung(v, 17, 46, 13, 1.8);
  chanCo(v, [2, 28], 47);
  return v;
}
/** Hải đường: bụi tròn lá sẫm, đoá năm cánh to đếm được. */
function haiDuong(m, d) {
  const v = new Tranh(32, 32);
  const H = m === 0 ? MUOI : HONG;
  v.khoi(
    [
      [
        [14, 30, 2.2, 12, 20, 1.6],
        [16, 30, 2, 22, 19, 1.2],
      ],
      [
        [17, 30, 2.4, 18, 20, 1.6],
        [16, 26, 1.4, 7, 21, 0.8],
      ],
      [
        [12, 30, 2.2, 9, 18, 1.4],
        [13, 27, 1.6, 23, 23, 1],
      ],
    ][d],
    vo(GO, 71),
    { dinh: 0.4, day: 1.8 },
  );
  v.vien(VIEN);
  ngan(v, 27, 1, d + 15);
  lop(v, (t) =>
    t.tan(
      [
        [
          [9, 16, 7.4, 5.6],
          [22, 15, 8, 6],
          [15, 9, 8.6, 6],
        ],
        [
          [8, 19, 6, 4.6],
          [20, 14, 10, 7],
          [17, 7.6, 7, 5],
        ],
        [
          [10, 11, 9, 8],
          [24, 20, 6.4, 5],
          [19, 14, 6, 5],
        ],
      ][d],
      LAM_TOI,
      { hat: 73 + d, la: 2 },
    ),
  );
  for (const [x, y] of [
    [
      [7, 14],
      [15, 7],
      [24, 12],
      [14, 16],
      [23, 19],
    ],
    [
      [7, 18],
      [16, 6],
      [25, 11],
      [16, 14],
      [23, 18],
    ],
    [
      [7, 7],
      [14, 11],
      [6, 15],
      [21, 15],
      [26, 20],
    ],
  ][d])
    for (const [a, b, c] of [
      [0, -2, 4],
      [1, -2, 3],
      [-2, -1, 4],
      [-1, -1, 4],
      [0, -1, 3],
      [1, -1, 3],
      [2, -1, 2],
      [-2, 0, 3],
      [-1, 0, 3],
      [2, 0, 1],
      [1, 0, 2],
      [-1, 1, 2],
      [0, 1, 2],
      [1, 1, 1],
      [-1, 2, 1],
      [1, 2, 0],
      [0, 0, -1],
    ])
      v.px(x + a, y + b, c < 0 ? DEN_LUA[1] : H[c]);
  chanCo(v, [[5], [23], [18]][d], 31);
  vung(v, 16, 30.4, 10, 1.4);
  bong(v, 15, 30.4, 11, 1.4);
  return v;
}
/** Linh mộc: tán là cái dù sứa sáng, tua rủ quanh thân đen. */
function linhMoc(m, d) {
  const v = new Tranh(32, 48);
  const R = m === 0 ? NGOC : TAO;
  v.khoi(
    d
      ? [
          [18, 46, 3, 13, 33, 2],
          [13, 33, 1.8, 16, 16, 1.4],
        ]
      : [
          [13, 46, 3, 19, 34, 2],
          [19, 34, 1.8, 16, 16, 1.4],
        ],
    vo([0x0c1618, 0x1a2a2c, 0x2e4444, 0x4a6660], 81),
    { dinh: 0.4, day: 2.6 },
  );
  v.vien(VIEN);
  const [cy, rx, ry] = d ? [17, 13, 13] : [15, 15, 11.6];
  for (let k = 0; k < 8; k++) {
    const x = 3 + k * 3.6;
    rong(
      v,
      Math.round(x),
      cy + 1,
      9 + Math.floor(bam(k, d, 83) * 13),
      [R[0], R[1], R[2], R[3], R[4]],
      k,
    );
  }
  lop(
    v,
    (t) => {
      for (let y = Math.floor(cy - ry); y <= cy + 3; y++)
        for (let x = 0; x < 32; x++) {
          const a = (x + 0.5 - 16) / rx;
          const b = (y + 0.5 - cy) / ry;
          if (
            y <= cy
              ? a * a + b * b > 1
              : Math.abs(a) > 0.97 || y - cy > 1 + Math.abs(Math.sin(a * 8)) * 2
          )
            continue;
          const mui = Math.abs(Math.sin(a * 6.2 * (1 + b * 0.24))) < 0.2;
          t.px(
            x,
            y,
            y > cy
              ? R[3]
              : mui
                ? R[1]
                : tong(R, 0.62 - b * 0.42 - a * 0.22 - (y > cy - 2 ? 0.3 : 0)),
          );
        }
    },
    { vien: R[0] },
  );
  for (const [x, y] of [
    [10, cy - 6],
    [20, cy - 7],
    [15, cy - 3],
    [24, cy - 3],
    [7, cy - 2],
  ]) {
    v.px(x, y, R[4]);
    v.px(x + 1, y, R[4]);
    v.px(x, y + 1, R[4]);
    v.px(x + 1, y + 1, R[3]);
  }
  ngan(v, 41, 2, d + 17);
  chanCo(v, [d ? 5 : 23], 47);
  bong(v, 15, 46.4, 10, 1.6);
  return v;
}

// ------------------------------------------------------------------ THẢM (16 x 16)
const o16 = () => new Tranh(16, 16);
/** Cỏ biển: khóm dải bản rộng, bóng, đổ rạp theo một hướng nước. */
function co(m, d) {
  const v = o16();
  const R = CO[m];
  for (const [x0, y0, x1, y1, vong] of [
    [
      [3, 14, 13, 11, 5],
      [3, 14, 11, 6, 4],
      [2, 14, 5, 4, 1],
      [3, 14, 15, 14, 2],
    ],
    [
      [5, 13, 15, 8, 4],
      [4, 13, 9, 3, 2],
      [4, 13, 1, 7, 1],
      [5, 13, 14, 13, 3],
    ],
    [
      [2, 12, 12, 7, 4],
      [2, 12, 6, 3, 1],
      [8, 15, 15, 9, 3],
      [2, 13, 9, 13, 2],
    ],
  ][d])
    for (let k = 0; k <= 14; k++) {
      const q = k / 14;
      const x = x0 + (x1 - x0) * q;
      const y = y0 + (y1 - y0) * q - Math.sin(q * Math.PI) * vong;
      v.px(x, y + 1, R[q < 0.3 ? 0 : 1]);
      v.px(x, y, R[q > 0.88 ? 4 : q > 0.45 ? 3 : 2]);
    }
  return v;
}
/** Hoa muối: vỏ sò quạt úp trên cỏ, có gân. */
function hoaMuoi(m, d) {
  const v = o16();
  const H = m === 0 ? MUOI : HONG;
  for (const [x, y, r] of [
    [
      [5, 7, 3],
      [11, 12, 2],
    ],
    [
      [10, 6, 3],
      [4, 12, 2],
    ],
    [
      [7, 9, 3],
      [12, 4, 2],
    ],
  ][d]) {
    lop(
      v,
      (t) => {
        for (let j = -r; j <= 1; j++)
          for (let i = -r - 1; i <= r + 1; i++) {
            if ((i / (r + 0.6)) ** 2 + (j / (r + 0.4)) ** 2 > 1 || (j > 0 && Math.abs(i) > 1))
              continue;
            t.px(x + i, y + j, H[j > 0 ? 1 : (i + 9) % 2 ? 4 : i > 0 ? 2 : 3]);
          }
      },
      { sang: 0.7, khuat: 0.85 },
    );
    v.px(x - r - 1, y + 2, CO[0][1]);
    v.px(x + r + 1, y + 1, CO[0][3]);
    v.px(x + r + 1, y + 2, CO[0][1]);
  }
  return v;
}
/** Bụi úng: lá tròn đen bóng, rễ nổi, chân có nước. */
function buiUng(m, d) {
  const v = o16();
  const R = m === 0 ? REU : [0x201c14, 0x3a3224, 0x564c34, 0x786c48, 0xa09468, 0xd0c898];
  const cx = [7.5, 6.6, 8.6][d];
  for (const h of [-1, 1])
    v.net(
      [
        [cx, 10],
        [cx + h * 5, 11],
        [cx + h * 6.5, 15],
      ],
      GO[2],
    );
  lop(v, (t) => {
    for (let i = 0; i < 13; i++) {
      const a = (i / 13) * Math.PI * 2 + d;
      const r = i % 3 ? 4.6 : 2;
      const x = Math.round(cx + Math.cos(a) * r);
      const y = Math.round(7 + Math.sin(a) * r * 0.72);
      for (const [p, q, c] of [
        [0, 0, 2],
        [-1, 0, 3],
        [1, 0, 1],
        [0, -1, 3],
        [-1, -1, 5],
        [0, 1, 1],
        [1, -1, 2],
        [1, 1, 0],
        [-1, 1, 1],
      ])
        t.px(x + p, y + q, R[c]);
    }
  });
  vung(v, cx, 14, 6.6, 1.8);
  return v;
}
/** Nấm tảo: mũ dù mỏng như tảo mũ, chấm sáng. */
function nam(m, d) {
  const v = o16();
  const R = m === 0 ? [TAO[1], 0x5f917f, 0x86c0a4, 0xccf0dc] : NGOC;
  for (const [cx, cy, r, h] of d
    ? [
        [5, 5, 3.4, 9],
        [11.6, 9, 3, 6],
      ]
    : [
        [10, 4, 3.8, 10],
        [4.6, 8, 3, 6],
        [13, 11, 1.8, 3],
      ]) {
    for (let k = 0; k < h; k++) v.px(cx + Math.sin(k * 0.5) * 0.7, cy + k, R[k < 2 ? 1 : 3]);
    for (let i = -Math.ceil(r); i <= r; i++) {
      const y = cy + (i / r) ** 2 * 2;
      v.px(cx + i, y - 1, R[3]);
      v.px(cx + i, y, R[i < 0 ? 2 : 1]);
      if (Math.abs(i) < r - 0.6) v.px(cx + i, y - 2, R[(i + 8) % 2 ? 2 : 3]);
      else v.px(cx + i, y + 1, R[1]);
    }
  }
  v.vien(VIEN, { sang: 0.7, khuat: 0.85 });
  return v;
}
function reu(m, d) {
  const v = o16();
  const R =
    m === 0 ? [REU[1], 0x34644c, 0x4e8a64, 0x88bc88] : [REU[2], 0x587468, 0x7c988a, 0xb4ccbc];
  for (const [cx, cy, rx, ry] of [
    [
      [6, 6, 5.6, 4],
      [11.4, 11, 4, 3],
    ],
    [
      [9.6, 6.6, 5.6, 3.6],
      [4, 11.6, 3.4, 2.8],
    ],
  ][d]) {
    for (let y = 0; y < 16; y++)
      for (let x = 0; x < 16; x++) {
        const q =
          Math.hypot((x + 0.5 - cx) / rx, (y + 0.5 - cy) / ry) + (bam(x, y >> 1, 111) - 0.5) * 0.36;
        if (q < 1) v.px(x, y, R[q > 0.76 ? 0 : (x + y * 2) % 5 === 0 ? 3 : (x + y) % 2 ? 2 : 1]);
      }
    for (const k of [-0.6, 0, 0.6]) {
      v.px(cx + k * rx, cy + ry, R[1]);
      v.px(cx + k * rx, cy + ry + 1, R[2]);
    }
  }
  return v;
}
function say(m, d) {
  const v = o16();
  const B = m === 0 ? [MUOI[1], MUOI[3], MUOI[4]] : [BUN[1], BUN[3], BUN[4]];
  const D = [
    [
      [3, 14, 4, 2, 0, 2],
      [6, 14, 9, 3, 0.6, 1],
      [9, 14, 13, 5, 0.8, 2],
    ],
    [
      [4, 14, 2, 4, -0.6, 2],
      [7, 14, 7, 1, 0, 1],
      [9, 14, 13, 3, 0.8, 2],
    ],
  ][d];
  vung(v, 7.5, 14, 7.4, 1.9);
  kho(v, [...D, [5, 14, 1, 9, -0.6, 3], [8, 14, 15, 11, 0.8, 3]], CO[0]);
  // bông rũ ướt gục đầu
  for (const [, , x, y] of D)
    for (let k = 0; k < 5; k++) {
      const x1 = x + Math.min(2, k);
      v.px(x1, y + Math.max(0, k - 1), B[k < 2 ? 2 : 1]);
      v.px(x1, y + 1 + Math.max(0, k - 1), B[k < 3 ? 1 : 0]);
    }
  return v;
}
const XUONG_CA = [
  "...........2....",
  "2..2.2.2..232...",
  ".2232323232332..",
  "..333333333303..",
  ".2212121213332..",
  "2..1.1.1..122...",
];
/** Xương và vỏ sò: bộ xương cá, vỏ ốc xoắn, mảnh sò. */
function xuongSo(m, d) {
  const v = o16();
  const R = [[0x8c8672, 0xbcb69c, 0xe4dec6, 0xfffcec], MUOI.slice(0, 4), HONG.slice(0, 4)][m];
  if (d === 0) {
    lop(
      v,
      (t) =>
        XUONG_CA.forEach((h, y) =>
          [...h].forEach((c, x) => c !== "." && t.px(x, y + 3, c === "0" ? VIEN : R[Number(c)])),
        ),
      { sang: 0.7, khuat: 0.85 },
    );
    for (const [x, y] of [
      [3, 12],
      [11, 13],
    ]) {
      v.px(x, y, R[3]);
      v.px(x + 1, y, R[2]);
      v.px(x, y + 1, R[1]);
      v.px(x + 1, y + 1, R[0]);
    }
  } else if (d === 1) {
    // ốc xoắn
    lop(
      v,
      (t) => {
        for (let y = 3; y < 13; y++)
          for (let x = 2; x < 13; x++) {
            const [dx, dy] = [x + 0.5 - 7, (y + 0.5 - 8) * 1.1];
            const r = Math.hypot(dx, dy);
            if (r > 5 || (r > 4.4 && dx > 2)) continue;
            const xo = (((r - (Math.atan2(dy, dx) / Math.PI) * 1.2) % 2.4) + 2.4) % 2.4;
            t.px(x, y, xo < 0.7 ? R[0] : tong(R, 0.8 - (dx + dy) * 0.06));
          }
        for (let k = 0; k < 4; k++) {
          t.px(11 + k, 11 - (k >> 1), R[2]);
          t.px(11 + k, 12 - (k >> 1), R[1]);
        }
      },
      { sang: 0.7, khuat: 0.85 },
    );
    v.px(14, 4, R[3]);
    v.px(15, 4, R[1]);
    v.px(2, 14, R[2]);
  } else
    for (const [x, y] of [
      [3, 4],
      [11, 6],
      [6, 12],
      [13, 13],
    ]) {
      // sao biển nhỏ xen mảnh sò
      const sao = (x + y) % 2;
      for (const [a, b, c] of sao
        ? [
            [0, -2, 3],
            [0, -1, 3],
            [-2, 0, 3],
            [-1, 0, 2],
            [0, 0, 2],
            [1, 0, 2],
            [2, 0, 1],
            [-1, 1, 1],
            [1, 1, 1],
            [-2, 2, 1],
            [2, 2, 0],
          ]
        : [
            [-1, -1, 3],
            [0, -1, 3],
            [1, -1, 2],
            [-1, 0, 2],
            [0, 0, 1],
            [1, 0, 1],
            [0, 1, 0],
          ])
        v.px(x + a, y + b, R[c]);
    }
  return v;
}
/** Bãi muối: mảng nứt đa giác, mép vệt triều. */
function baiMuoi(m, d) {
  const v = o16();
  const R = m === 0 ? MUOI.slice(1) : [DA[3], DA[4], MUOI[2], MUOI[3]];
  const T = [
    [3, 4],
    [10, 3],
    [14, 9],
    [6, 10],
    [11, 13],
    [2, 14],
  ].map(([x, y]) => (d ? [15 - x, y] : [x, y]));
  for (let y = 0; y < 16; y++)
    for (let x = 0; x < 16; x++) {
      const q =
        Math.hypot((x + 0.5 - 8) / 7.6, (y + 0.5 - 8) / 6) +
        (bam(x >> 1, y >> 1, 121 + d) - 0.5) * 0.34;
      if (q > 1) continue;
      const k = T.map(([a, b]) => Math.hypot(x - a, y - b)).sort((a, b) => a - b);
      v.px(x, y, q > 0.86 ? R[0] : k[1] - k[0] < 0.9 ? R[1] : R[k[0] < 2.4 ? 3 : 2]);
    }
  return v;
}
function xi(m, d) {
  const v = o16();
  const R = m === 0 ? REU.slice(1) : CO[2];
  vung(v, 7.5, 14, 6.6, 1.6);
  for (const [a, l] of d
    ? [
        [-1.4, 7],
        [-0.5, 10],
        [0.4, 9],
        [1.2, 9],
      ]
    : [
        [-1.5, 8],
        [-0.9, 9],
        [-0.1, 10],
        [0.7, 10],
        [1.4, 8],
      ])
    for (let k = 0; k < l; k++) {
      const x = 7.5 + Math.sin(a) * k;
      const y = 13 - Math.cos(a) * k + (k * k * Math.abs(a)) / 20;
      v.px(x, y, R[1]);
      if (k < 2) continue;
      v.px(x - 1, y + (a < 0 ? 1 : -1), R[k % 2 ? 3 : 2]);
      v.px(x + 1, y + (a < 0 ? -1 : 1), R[k % 2 ? 4 : 2]);
    }
  return v;
}
/** Thảo ngọc: chùm bọt nước sáng trên cuống lá mảnh. */
function thaoNgoc(m, d) {
  const v = o16();
  const R = m === 0 ? TAO : MUOI;
  const D = d
    ? [
        [4, 6, 2],
        [10, 4, 2],
        [13, 9, 1],
        [7, 10, 1],
      ]
    : [
        [8, 3, 2],
        [3, 8, 1],
        [12, 7, 2],
        [6, 10, 1],
      ];
  for (const [x, y] of D)
    v.net(
      [
        [7.5, 15],
        [(x + 7.5) / 2, y + 5],
        [x, y + 1],
      ],
      REU[3],
    );
  lop(
    v,
    (t) => {
      for (const [x, y, r] of D)
        for (let j = -r; j <= r; j++)
          for (let i = -r; i <= r; i++)
            if (Math.hypot(i, j) < r + 0.6)
              t.px(x + i, y + j, R[i < 0 && j < 0 ? 4 : i + j > r - 1 ? 1 : j > 0 ? 2 : 3]);
    },
    { vien: m === 0 ? TAO[0] : DA[1] },
  );
  for (const [x, y] of [
    [4, 13],
    [10, 13],
    [11, 14],
  ]) {
    v.px(x, y, REU[4]);
    v.px(x + 1, y + 1, REU[2]);
  }
  return v;
}
/** Sáu khóm cỏ cao (ô có luật chơi riêng): rong toả từ gốc, vài khóm có bọt nước. */
function coCao(d) {
  const v = o16();
  // dải rong toả từ gốc, giữa cao rìa thấp: các ô cạnh nhau không thành khối vuông
  for (let i = 0; i < 11; i++) {
    const x0 = 1.6 + ((i * 7) % 11) * 1.2;
    const lech = (x0 - 7.6) / 7.6;
    const day = Math.round(15 - lech * lech * 2.6);
    const h = 6 + bam(i, d, 131) * 7 - Math.abs(lech) * 2.5;
    const R = CO[(d + (i % 4 === 0 ? 1 : 0)) % 2];
    const pha = bam(i, d, 132) * 6;
    for (let k = 0; k < h; k++) {
      const x = x0 + lech * k * 0.26 + Math.sin(k * 0.6 + pha) * 0.9;
      if (x < 0 || x > 15) continue;
      v.px(
        x,
        day - k,
        R[Math.min(4, (k > h - 2 ? 3 : k > h * 0.45 ? 2 : 1) + (i % 3 === 2 ? 1 : 0))],
      );
      if (k < h * 0.6 && x < 15) v.px(x + 1, day - k, R[0]);
    }
  }
  if (d > 2)
    for (const [x, y] of [
      [3 + d, 4],
      [12 - d, 8],
    ]) {
      v.px(x, y, TAO[4]);
      v.px(x + 1, y, TAO[3]);
      v.px(x, y + 1, TAO[3]);
      v.px(x + 1, y + 1, TAO[2]);
    }
  return v;
}

// Bãi cỏ trống: bốn loài dùng chung ở `bai-hoa.mjs`, gộp thành hai loại (trần 28 loại ở bậc Vừa), màu của vùng.
const LA_BAI = [REU[2], REU[3], REU[4]];
const BAI_CUC = [
  [MUOI[2], MUOI[3], 0xffffff, DEN_LUA[1]],
  [HONG[0], HONG[1], HONG[3], DEN_LUA[2]],
];
const BAI_CHUONG = [
  [NGOC[1], NGOC[2], NGOC[3], NGOC[4]],
  [0x4c4870, 0x7470a0, 0xa09ecc, 0xd8d6f0],
];
const BAI_LI_TI = [
  [MUOI[3], 0xffffff],
  [HONG[1], HONG[2]],
];

// ------------------------------------------------------------------ ĐÁ + CẢNH
/** Tảng đá biển: viền riêng nên hai tảng chồng nhau vẫn còn khe. */
function da(v, cx, cy, rx, ry, hat, them = {}) {
  lop(v, (t) => khoiDa(t, { cx, cy, rx, ry, hat, R: DA, RR: REU.slice(1), n: 9, ...them }), {
    sang: 0.72,
    khuat: 0.88,
  });
}
/** Mũ muối kết ở mặt trên, chảy nhỏ xuống. */
function phuMuoi(v, ti, hat, den = v.h) {
  const G = [];
  for (let x = 0; x < v.w; x++)
    for (let y = 1; y < den; y++)
      if (v.dac(x, y) && !v.dac(x, y - 1) && bam(x >> 1, y >> 2, hat) < ti) G.push([x, y]);
  for (const [x, y] of G) {
    const l = 1 + Math.floor(bam(x, y, hat + 1) * 3);
    for (let k = 0; k <= l; k++)
      if (v.dac(x, y + k)) v.px(x, y + k, k === 0 ? MUOI[4] : k < l ? MUOI[3] : MUOI[2]);
  }
}
/** Rong rủ từ mép trên khối đá. */
function rongDa(v, ds, R = TAO) {
  ds.forEach(([x, y, l], i) => {
    for (let k = 0; k < l; k++) {
      const x1 = x + Math.round(Math.sin(k * 0.6 + i));
      if (v.dac(x1, y + k)) v.px(x1, y + k, R[k > l - 2 ? 3 : k % 3 ? 2 : 1]);
      if (k < l - 2 && v.dac(x1 + 1, y + k)) v.px(x1 + 1, y + k, R[1]);
    }
  });
}
function daMuoi(_m, d) {
  const v = o16();
  if (d === 0) da(v, 8, 8.6, 7.4, 6.2, 3);
  else if (d === 1) {
    da(v, 5.4, 8, 5.2, 6.2, 5);
    da(v, 12, 10.8, 3.8, 4.2, 7);
  } else if (d === 2) da(v, 7.6, 8.4, 6.6, 6.8, 9, { n: 6 });
  else {
    da(v, 11, 7.8, 4.8, 6.4, 11);
    da(v, 4.4, 11, 4.2, 4, 13);
  }
  phuMuoi(v, 0.92, 141 + d, 10);
  vung(v, 8, 14.4, 7.6, 1.5);
  chanCo(v, [[1], [9], [12], [7]][d], 15);
  return v;
}
function daHa(_m, d) {
  const v = o16();
  if (d === 0) da(v, 8, 8.2, 7, 6.8, 21);
  else if (d === 1) {
    da(v, 9.8, 7.4, 5.8, 6.4, 23);
    da(v, 4, 11.6, 3.8, 3.4, 25);
  } else if (d === 2) da(v, 8, 9.2, 7.6, 5.4, 27);
  else {
    da(v, 6, 7.4, 5.6, 6.4, 29);
    da(v, 12.2, 11.4, 3.6, 3.6, 31);
  }
  for (let i = 0; i < 26; i++) {
    const x = Math.floor(bam(i, d, 143) * 14);
    const y = 2 + Math.floor(bam(i, d, 145) * 11);
    if (v.dac(x, y) && v.dac(x + 1, y) && v.dac(x + 1, y + 1) && v.mau(x, y) !== MUOI[4])
      ha(v, x, y);
  }
  vung(v, 8, 14.4, 7, 1.5);
  chanCo(v, [[11], [1], [2], [8]][d], 15);
  return v;
}
function cuoi(_m, d) {
  const v = o16();
  vung(v, 8, 9, 7.8, 6.4);
  [
    [
      [4.6, 5, 3.6, 2.8],
      [11, 5.4, 4, 3.2],
      [6.4, 10.6, 4.4, 3.2],
      [12.4, 11.6, 2.8, 2.4],
    ],
    [
      [8, 4.4, 4.4, 3],
      [3.6, 9.4, 3.2, 2.8],
      [11, 10, 4.2, 3.6],
    ],
    [
      [11.4, 4.8, 3.6, 3],
      [5, 6.6, 4.4, 3.4],
      [9.6, 11.4, 4.6, 3],
    ],
    [
      [4.4, 5, 3.6, 3],
      [12, 7.6, 3.4, 3.4],
      [6, 11.4, 4.8, 3],
    ],
  ][d].forEach(([x, y, a, b], i) => {
    da(v, x, y, a, b, 41 + d * 7 + i, { n: 12, vat: 0.2 });
    v.px(x - 1, y - b + 1.4, 0xffffff); // ánh ướt
    v.px(x, y - b + 1.4, 0xffffff);
  });
  return v;
}
function daTao(_m, d) {
  const v = new Tranh(32, 32);
  for (const [x, y, a, b, h] of [
    [
      [20, 13, 11, 12, 51],
      [8.6, 20, 8, 9.4, 53],
      [25, 25.6, 5.6, 4.6, 55],
    ],
    [
      [11, 14, 10.4, 12.6, 57],
      [23.4, 19.6, 8, 9.6, 59],
    ],
    [
      [16, 11, 13.6, 10, 61],
      [14.4, 22.4, 13.6, 8, 63],
    ],
  ][d])
    da(v, x, y, a, b, h);
  phuMuoi(v, 0.4, 147 + d, 14);
  rongDa(
    v,
    [
      [
        [13, 5, 11],
        [16, 3, 9],
        [24, 3, 13],
        [27, 7, 8],
        [4, 14, 9],
        [9, 12, 11],
      ],
      [
        [5, 5, 12],
        [9, 3, 9],
        [14, 3, 14],
        [21, 11, 10],
        [27, 13, 9],
      ],
      [
        [6, 4, 10],
        [12, 3, 12],
        [18, 2, 8],
        [25, 5, 11],
        [9, 16, 9],
        [22, 17, 8],
      ],
    ][d],
  );
  ngan(v, 26, 4, d + 21);
  vung(v, 16, 29.6, 15, 2);
  chanCo(v, [[2, 27], [28], [3]][d], 31);
  return v;
}
function daDai(_m, d) {
  const v = new Tranh(32, 16);
  for (const [x, y, a, b, h] of [
    [
      [8.6, 7.8, 8, 6.6, 71],
      [22.6, 9, 8.6, 5.8, 73],
    ],
    [
      [25.4, 8, 6, 6.6, 75],
      [6, 9, 5.8, 5.6, 77],
      [15.6, 9.6, 6, 5.2, 79],
    ],
    [
      [19, 7.6, 12, 6.8, 81],
      [4.6, 10.8, 4.2, 4, 83],
    ],
  ][d])
    da(v, x, y, a, b, h);
  phuMuoi(v, 0.6, 149 + d, 8);
  rongDa(
    v,
    [
      [
        [19, 5, 7],
        [6, 4, 6],
      ],
      [
        [24, 4, 7],
        [14, 6, 6],
      ],
      [
        [13, 3, 8],
        [25, 5, 6],
      ],
    ][d],
  );
  vung(v, 16, 14.4, 15.6, 1.5);
  chanCo(v, [[14], [10], [8]][d], 15);
  return v;
}
/** Đá dựng: trụ đá triều khoét thủng một lỗ nhìn xuyên qua. */
function daDung(_m, d) {
  const v = new Tranh(16, 32);
  da(v, d ? 7.4 : 8.4, 10, 6.6, 9.6, 91 + d);
  da(v, d ? 8.6 : 7.4, 22, 6.8, 8.6, 95 + d);
  const [hx, hy] = d ? [7, 9] : [8, 13];
  for (let y = hy - 4; y <= hy + 4; y++)
    for (let x = hx - 3; x <= hx + 3; x++) {
      const q = ((x - hx) / 2.6) ** 2 + ((y - hy) / 3.8) ** 2;
      if (q < 0.62) v.s.set(x, y, 0, 0);
      else if (q < 1.1) v.px(x, y, x < hx || y < hy - 1 ? VIEN : DA[5]);
    }
  phuMuoi(v, 0.6, 151 + d, 8);
  rongDa(
    v,
    d
      ? [
          [11, 14, 9],
          [4, 16, 7],
        ]
      : [
          [4, 17, 8],
          [12, 18, 7],
        ],
  );
  ngan(v, 26, 3, d + 23);
  vung(v, 8, 30, 7.6, 1.6);
  chanCo(v, [d ? 1 : 11], 31);
  return v;
}
/** Vách triều khoét: tầng đá ngang lượn, chân khoét hang đọng nước sáng. */
function vach(_m, d) {
  const v = new Tranh(32, 48);
  lop(
    v,
    (t) => {
      for (let y = 2; y < 47; y++) {
        const k = (y - 2) / 45;
        const l = 3 + Math.sin(y * 0.22 + d * 2) * 2 - (y < 9 ? y - 9 : 0) * (d ? 0.2 : 1.1);
        const r = 28 + Math.sin(y * 0.26 + 1 + d) * 2.4 + (y < 9 ? y - 9 : 0) * (d ? 1.1 : 0.2);
        for (let x = Math.round(l); x <= Math.min(31, r); x++) {
          const tang = (y + Math.sin(x * 0.24 + d) * 2.4) % 7;
          const a = (x - 16) / 15;
          t.px(
            x,
            y,
            tong(
              DA,
              0.7 -
                a * 0.26 -
                k * 0.12 +
                (tang < 1 ? -0.34 : tang < 2.2 ? 0.2 : 0) +
                (bam(x >> 2, y >> 1, 153) - 0.5) * 0.18,
            ),
          );
        }
      }
    },
    { sang: 0.72, khuat: 0.88 },
  );
  const cx = d ? 12 : 19;
  for (let y = 28; y < 46; y++)
    for (let x = 0; x < 32; x++) {
      const q = ((x + 0.5 - cx) / 8.4) ** 2 + Math.max(0, (42 - y) / 13) ** 2;
      if (q < 1 && v.dac(x, y))
        v.px(x, y, y > 42 ? NUOC[y === 43 ? 2 : 1] : q > 0.74 ? DA[1] : y > 40 ? TAO[1] : VIEN);
    }
  for (const [x, y] of [
    [cx - 3, 37],
    [cx + 3, 39],
    [cx + 1, 35],
  ])
    v.px(x, y, TAO[4]); // tảo sáng trong hang
  phuMuoi(v, 0.7, 155 + d, 14);
  rongDa(
    v,
    d
      ? [
          [24, 10, 16],
          [28, 14, 12],
          [6, 12, 11],
          [15, 22, 8],
        ]
      : [
          [6, 8, 17],
          [3, 14, 10],
          [25, 10, 13],
          [13, 20, 9],
        ],
  );
  ngan(
    v,
    38,
    5,
    d + 25,
    (x, y) => ((x + 0.5 - cx) / 8.4) ** 2 + Math.max(0, (42 - y) / 13) ** 2 < 1,
  );
  vung(v, 16, 46, 15, 1.8);
  chanCo(v, [2, 27], 47);
  return v;
}
/** Cọc neo: gỗ đen buộc thừng, mắt xích gỉ buông xuống bùn. */
function coc(_m, d) {
  const v = new Tranh(16, 32);
  const x0 = d ? 7 : 5;
  lop(v, (t) => {
    for (let y = 5; y < 31; y++) {
      const x = x0 + Math.round((d ? 1 : -1) * (y - 30) * 0.08);
      for (let q = 0; q < 5; q++)
        t.px(
          x + q,
          y,
          tong(GO, [0.8, 0.66, 0.5, 0.34, 0.2][q] + (bam(q, y >> 2, 161) - 0.5) * 0.2),
        );
      if (y === 5 || y === 6)
        for (let q = 0; q < 5; q++) t.px(x + q, y, y === 5 ? MUOI[3] : MUOI[2]);
    }
  });
  const xc = x0 + (d ? -1 : 1);
  for (let y = 11; y < 15; y++)
    for (let q = -1; q < 6; q++)
      v.px(xc + q, y, (q + y * 2) % 4 === 0 ? BUN[1] : BUN[y < 13 ? 4 : 3]);
  // xích
  const h = d ? -1 : 1;
  for (let k = 0; k < 6; k++) {
    const x = xc + (d ? 0 : 4) + h * Math.min(4, k * 1.3);
    const y = 14 + k * 3;
    if (k % 2) {
      v.px(x, y, GI[3]);
      v.px(x, y + 1, GI[2]);
      v.px(x, y + 2, GI[1]);
    } else
      for (const [a, b, c] of [
        [0, 0, 3],
        [-1, 1, 3],
        [1, 1, 1],
        [0, 2, 1],
        [-1, 0, 2],
        [1, 2, 0],
        [0, 1, 0],
      ])
        v.px(x + a, y + b, GI[c]);
  }
  ngan(v, 24, 2, d + 27, (x) => (d ? x < 6 : x > 10));
  vung(v, 8, 30, 7.4, 1.6);
  chanCo(v, [d ? 12 : 0], 31);
  return v;
}
function bia() {
  const v = new Tranh(16, 32);
  lop(v, (t) => hop(t, 1, 26, 14, 30, DA, 171));
  lop(v, (t) => {
    hop(t, 3, 7, 12, 27, DA, 173);
    for (const [x, y] of [
      [3, 7],
      [12, 7],
      [4, 7],
      [11, 7],
      [3, 8],
      [12, 8],
    ])
      t.s.set(x, y, 0, 0);
  });
  // hình con đò và sóng khắc mòn, không phải chữ
  for (const [x, y, l] of [
    [5, 14, 6],
    [6, 15, 4],
    [7, 11, 1],
    [7, 12, 2],
    [7, 13, 1],
    [4, 18, 3],
    [8, 18, 3],
    [5, 20, 5],
  ])
    for (let k = 0; k < l; k++) v.px(x + k, y, DA[1]);
  phuMuoi(v, 0.8, 175, 9);
  rongDa(v, [
    [4, 8, 6],
    [11, 8, 9],
  ]);
  ngan(v, 22, 4, 29);
  vung(v, 8, 30, 7.6, 1.6);
  chanCo(v, [0, 12], 31);
  return v;
}
/** Mái điện chìm: đầu hồi ngói xanh nghiêng lún trong bùn, góc mái cong vểnh. */
function maiDien() {
  const v = new Tranh(32, 32);
  lop(v, (t) => {
    for (let y = 7; y < 30; y++)
      for (let x = 0; x < 32; x++) {
        const u = x + (y - 18) * 0.2; // nghiêng
        const k = (y - 7) / 19;
        const l = 9 - k * 10 + Math.max(0, k - 0.7) * 6;
        const r = 23 + k * 9;
        if (u < l || u > r || k > 1.1) continue;
        const o = ((((u - 16) / (1 + k * 0.6)) % 4) + 4) % 4;
        const hang = (y - 7) % 4 === 3;
        t.px(
          x,
          y,
          o < 0.9 ? NGOI[0] : tong(NGOI, 0.78 - (o - 1) * 0.16 - k * 0.2 - (hang ? 0.26 : 0)),
        );
      }
  });
  // sống mái và hai góc cong
  lop(v, (t) => {
    for (let x = 5; x < 28; x++) {
      const y = 6 - (x - 16) * 0.14 - Math.max(0, Math.abs(x - 16) - 8) * 0.9;
      for (let q = 0; q < 3; q++) t.px(x, y + q, [MUOI[3], DA[4], DA[2]][q]);
    }
  });
  lop(v, (t) => {
    for (let k = 0; k < 7; k++) {
      t.px(k, 21 - (6 - k) * (6 - k) * 0.18, NGOI[4]);
      t.px(k, 22 - (6 - k) * (6 - k) * 0.18, NGOI[2]);
      t.px(k, 23 - (6 - k) * (6 - k) * 0.18, GO[1]);
    }
  });
  // mảng ngói mất lộ rui
  for (let y = 14; y < 20; y++)
    for (let x = 19; x < 25; x++)
      if ((x - 22) ** 2 + (y - 17) ** 2 < 9) v.px(x, y, x % 3 === 0 ? GO[3] : VIEN);
  rongDa(v, [
    [10, 9, 9],
    [27, 14, 8],
    [15, 10, 5],
  ]);
  phuMuoi(v, 0.4, 181, 8);
  ngan(v, 24, 4, 31);
  // bùn ngập chân
  for (let x = 0; x < 32; x++)
    for (let y = 28 + Math.round(Math.sin(x * 0.5)); y < 31; y++)
      v.px(x, y, BUN[y < 29 ? 3 : (x + y) % 4 ? 2 : 1]);
  vung(v, 16, 31, 15, 1.6);
  chanCo(v, [2, 24], 31);
  return v;
}
/** Xương thuyền: sống đáy cong, hàng sườn như lồng ngực, vài ván còn sót. */
function xuongThuyen() {
  const v = new Tranh(32, 32);
  const day = (x) => 26 - Math.max(0, x - 20) ** 2 * 0.11 - Math.max(0, 7 - x) ** 2 * 0.1;
  for (let k = 0; k < 6; k++) {
    const x = 5 + k * 4.4;
    lop(v, (t) =>
      t.khoi(
        [
          [x + 1, day(x) - 1, 0.9, x + 3, day(x) - 9, 0.9],
          [x + 3, day(x) - 9, 0.9, x + 1.6, day(x) - 14 + (k % 3) * 2, 0.7],
        ],
        vo(GO, 191),
        { dinh: 0.3, day: 1 },
      ),
    );
  }
  lop(v, (t) => {
    for (const [y0, a, b] of [
      [-9, 3, 17],
      [-5, 6, 27],
    ])
      for (let x = a; x < b; x++)
        for (let q = 0; q < 3; q++) t.px(x, day(x) + y0 + q, GO[q === 0 ? 4 : q === 1 ? 3 : 1]);
  });
  lop(v, (t) => {
    for (let x = 1; x < 31; x++)
      for (let q = -1; q < 3; q++) t.px(x, day(x) + q, tong(GO, 0.8 - q * 0.2));
    for (let k = 0; k < 9; k++)
      for (let q = 0; q < 3; q++) t.px(28 + (k >> 2) + q - 1, 14 - k, tong(GO, 0.8 - q * 0.25)); // mũi thuyền
  });
  phuMuoi(v, 0.4, 193, 14);
  rong(v, 9, 17, 6, TAO, 1);
  rong(v, 21, 21, 5, TAO, 2);
  ngan(v, 24, 5, 33);
  vung(v, 16, 29, 15, 2.8);
  chanCo(v, [1, 26], 31);
  return v;
}
function cau() {
  const v = new Tranh(32, 16);
  vung(v, 16, 10, 16, 5.8);
  lop(v, (t) => {
    for (let k = 0; k < 7; k++) {
      if (k === 4) continue; // tấm ván đã trôi
      const lech = Math.round((bam(k, 2, 201) - 0.5) * 3);
      hop(t, 2 + k * 4, 4 + lech, 5 + k * 4, 11 + lech, GO_BAC, 203 + k);
    }
  });
  for (const y of [5, 10])
    for (let x = 2; x < 30; x++) if (x < 17 || x > 22) v.px(x, y, x % 4 === 1 ? BUN[1] : BUN[4]);
  for (const x of [0, 29]) lop(v, (t) => hop(t, x, 1, x + 2, 13, GO));
  ha(v, 4, 9);
  ha(v, 25, 8);
  return v;
}
/** Đèn bến: cột gỗ uốn, lồng giấy vàng treo lệch, neo nhỏ dưới chân. */
function den() {
  const v = new Tranh(16, 32);
  lop(v, (t) => {
    for (let y = 3; y < 31; y++)
      for (let q = 0; q < 3; q++)
        t.px(3 + q, y, tong(GO, 0.84 - q * 0.3 + (y % 6 === 0 ? -0.2 : 0)));
    for (let x = 2; x < 13; x++)
      for (let q = 0; q < 2; q++) t.px(x, 4 + q - (x > 10 ? 1 : 0), GO[q ? 1 : 4]);
  });
  v.px(10, 6, GO[1]);
  v.px(10, 7, GO[1]);
  lop(
    v,
    (t) => {
      for (let y = 8; y < 18; y++) {
        const w = y === 8 || y === 17 ? 2 : [3, 4, 4.4, 4.4, 4.4, 4.4, 4, 3][y - 9];
        for (let x = Math.ceil(10 - w); x < 10.6 + w && x < 16; x++) {
          const a = (x - 10) / 4.4;
          t.px(
            x,
            y,
            y === 8 || y === 17
              ? GI[1]
              : Math.abs(a) < 0.3
                ? DEN_LUA[y > 10 && y < 15 ? 3 : 2]
                : (y % 3 === 0 ? 1 : 0) + Math.abs(a) > 0.8
                  ? DEN_LUA[a > 0 ? 0 : 1]
                  : DEN_LUA[2],
          );
        }
      }
    },
    { vien: 0x4a2410 },
  );
  for (let k = 0; k < 4; k++) v.px(10, 18 + k, k % 2 ? GI[2] : GI[3]);
  ngan(v, 24, 2, 35);
  vung(v, 7, 30, 6.6, 1.6);
  chanCo(v, [8], 31);
  return v;
}
/** Cổng bến: hai trụ gỗ đen bọc hà, dây chão võng treo phao và chuông gỉ. */
function cong() {
  const v = new Tranh(32, 32);
  for (const x of [2, 25]) {
    lop(v, (t) => {
      for (let y = 2; y < 31; y++)
        for (let q = 0; q < 5; q++)
          t.px(x + q, y, tong(GO, 0.86 - q * 0.17 + (bam(q, y >> 2, 211 + x) - 0.5) * 0.2));
    });
    for (let y = 6; y < 9; y++)
      for (let q = -1; q < 6; q++) v.px(x + q, y, (q + y) % 3 === 0 ? BUN[1] : BUN[4]);
  }
  for (const [y0, sau] of [
    [6, 5],
    [8, 8],
  ])
    for (let x = 7; x < 25; x++) {
      const y = y0 + sau * (1 - ((x - 15.5) / 9) ** 2);
      v.px(x, y, x % 3 ? BUN[4] : BUN[2]);
      v.px(x, y + 1, BUN[0]);
    }
  // phao thuỷ tinh và chuông
  for (const x of [10, 20])
    lop(v, (t) => {
      const y = 15;
      for (let j = -2; j <= 2; j++)
        for (let i = -2; i <= 2; i++)
          if (Math.hypot(i, j) < 2.5) t.px(x + i, y + j, NGOC[i + j < -1 ? 4 : i + j > 1 ? 1 : 2]);
    });
  lop(v, (t) => {
    for (let y = 15; y < 21; y++) {
      const w = 1.4 + (y - 15) * 0.42;
      for (let x = Math.ceil(15.5 - w); x <= 15.5 + w; x++)
        t.px(x, y, GI[y === 20 ? 1 : x < 15 ? 3 : 2]);
    }
    t.px(15, 21, GI[0]);
    t.px(16, 21, GI[0]);
  });
  phuMuoi(v, 0.9, 213, 4);
  ngan(v, 20, 7, 37, (x) => x > 7 && x < 25);
  vung(v, 4, 30, 5, 1.6);
  vung(v, 27, 30, 5, 1.6);
  chanCo(v, [8, 21], 31);
  return v;
}
/** Lán dân chài: nhà sàn mái cỏ biển, lưới phơi có phao, cửa sáng đèn. */
function lan() {
  const v = new Tranh(32, 32);
  for (const x of [4, 13, 22, 27]) lop(v, (t) => hop(t, x, 24, x + 1, 30, GO));
  lop(v, (t) => {
    hop(t, 4, 13, 28, 24, [GO[0], GO[1], GO[2], GO[3]], 221);
    for (let x = 7; x < 28; x += 3) for (let y = 14; y < 24; y++) t.px(x, y, GO[1]);
    hop(t, 2, 23, 30, 25, GO_BAC);
  });
  for (let y = 16; y < 23; y++)
    for (let x = 7; x < 12; x++)
      v.px(x, y, x === 7 || y === 16 ? GO[0] : DEN_LUA[x < 9 ? 1 : y > 18 ? 2 : 1]);
  lop(v, (t) => {
    for (let y = 2; y < 16; y++) {
      const k = (y - 2) / 13;
      for (let x = Math.round(12 - k * 11); x <= 20 + k * 11; x++) {
        if (y > 13 && (x + y) % 3 === 0) continue;
        t.px(
          x,
          y,
          tong(
            CO[1],
            0.74 -
              k * 0.22 -
              (x - 16) * 0.012 +
              (y % 4 === 1 ? -0.24 : 0) +
              (bam(x, y >> 1, 223) - 0.5) * 0.3,
          ),
        );
      }
    }
  });
  // lưới phơi trên vách phải
  for (let y = 15; y < 27; y++)
    for (let x = 16; x < 27; x++)
      if ((x + y) % 4 === 0 || (x - y + 40) % 4 === 0) v.px(x, y, BUN[4]);
  for (const x of [16, 20, 24]) {
    v.px(x, 26, HONG[1]);
    v.px(x + 1, 26, HONG[2]);
    v.px(x, 27, HONG[0]);
  }
  phuMuoi(v, 0.3, 225, 8);
  vung(v, 16, 30, 14, 1.6);
  chanCo(v, [0, 17], 31);
  return v;
}
/** Tượng giao: thân cuộn quanh trụ, đầu ngẩng có sừng cụt. */
const GIAO = [
  ".......4..4.....",
  "......54.43.....",
  "....555544......",
  "...55544443.....",
  "..5514444433....",
  ".55544444333....",
  ".4433..44433....",
  "..32...54433....",
  ".......54433....",
  "......554433....",
  "....5554443.....",
  "..55554443......",
  ".5554443......5.",
  "5554433......54.",
  "5544433.....543.",
  "554443355555433.",
  ".54444444444333.",
  "..4333333333321.",
  "...11222222111..",
];
function tuong() {
  const v = new Tranh(16, 32);
  lop(v, (t) => hop(t, 0, 26, 15, 30, DA, 231));
  lop(
    v,
    (t) =>
      GIAO.forEach((h, y) => [...h].forEach((c, x) => c !== "." && t.px(x, y + 7, DA[Number(c)]))),
    { sang: 0.7, khuat: 0.88 },
  );
  for (const [x, y] of [
    [9, 15],
    [8, 17],
    [3, 20],
    [5, 23],
    [9, 23],
  ])
    v.px(x, y, DA[2]); // vảy
  v.px(4, 11, TAO[4]); // mắt còn ánh tảo
  rongDa(v, [
    [11, 12, 7],
    [2, 20, 5],
  ]);
  phuMuoi(v, 0.4, 233, 12);
  ngan(v, 26, 4, 39);
  vung(v, 8, 31, 7.6, 1.4);
  chanCo(v, [12], 31);
  return v;
}

/** slug -> { dang, ve(màu, dáng) }. */
export const HINH = {
  cay_chet_bac_muoi: { dang: 3, ve: cayChet },
  rang_san_ho_kho: { dang: 3, ve: sanHo },
  tung_muoi_coi: { dang: 3, ve: tung },
  duoc_co_re_chong: { dang: 2, ve: duoc },
  mam_duoc_non: { dang: 3, ve: mam },
  lieu_nuoc_man: { dang: 2, ve: lieu },
  truc_troi_dat: { dang: 2, ve: truc },
  hai_duong_bac_muoi: { dang: 3, ve: haiDuong },
  linh_moc_tao_sang: { dang: 2, ve: linhMoc },
  co_bien_xam_luc: { dang: 3, ve: co },
  hoa_muoi_vo_so: { dang: 3, ve: hoaMuoi },
  bui_ung_nuoc: { dang: 3, ve: buiUng },
  nam_tao_xanh: { dang: 2, ve: nam },
  reu_nuoc_bam_da: { dang: 2, ve: reu },
  say_muoi_ven_bai: { dang: 2, ve: say },
  xuong_va_vo_so: { dang: 3, ve: xuongSo },
  bai_muoi_trang: { dang: 2, ve: baiMuoi },
  xi_bai_ngap: { dang: 2, ve: xi },
  thao_ngoc_trieu: { dang: 2, ve: thaoNgoc },
  cuc_chuong_trieu: {
    dang: 3,
    ve: (m, d) => (m < 2 ? cucDai(BAI_CUC[m], d, LA_BAI) : hoaChuong(BAI_CHUONG[m - 2], d, LA_BAI)),
  },
  co_bong_muoi: {
    dang: 3,
    ve: (m, d) =>
      m === 0 ? coBong(CO[2], [MUOI[3], 0xffffff], d) : hoaLiTi(BAI_LI_TI[m - 1], d, LA_BAI),
  },
  da_ran_muoi_trang: { dang: 4, ve: daMuoi },
  da_bam_ha_bien: { dang: 4, ve: daHa },
  cuoi_mon_nuoc_trieu: { dang: 4, ve: cuoi },
  tang_da_phu_tao: { dang: 3, ve: daTao },
  da_dai_rong_phu: { dang: 3, ve: daDai },
  da_dung_thung_lo: { dang: 2, ve: daDung },
  vach_da_trieu_khoet: { dang: 2, ve: vach },
  coc_neo_xich_gi: { dang: 2, ve: coc },
  bia_ben_do_mon: { dang: 1, ve: bia },
  mai_dien_chim_nua: { dang: 1, ve: maiDien },
  xuong_thuyen_muc: { dang: 1, ve: xuongThuyen },
  cau_van_bac_bai: { dang: 1, ve: cau },
  den_long_ben_do: { dang: 1, ve: den },
  cong_phao_chuong: { dang: 1, ve: cong },
  lan_dan_chai: { dang: 1, ve: lan },
  tuong_giao_da_mon: { dang: 1, ve: tuong },
};
export const CO_CAO = { so: 6, ve: coCao };
