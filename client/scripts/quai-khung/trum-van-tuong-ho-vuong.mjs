// Vạn Tướng Hồ Vương (T-23), 72x72: TRÙM Hồ Lâm Hải. Hồ vương lông vàng kim chân cao đi tất nâu, yếm ngực bạc, mặt giấu sau MẶT NẠ trắng vân vàng chỉ lộ khe mắt đỏ, dây tua đỏ sau tai.
// Chín đuôi xoè quạt chót bạc; sau lưng luôn có hai bóng đầu hồ bằng sương nhìn theo. Đánh: gom đuôi rồi phóng năm đuôi vòng qua đầu đâm xuống trước mặt.
// Động tác riêng: HUYỄN ẢNH VẠN TƯỚNG, chín mặt nạ tách từ chót đuôi, xếp vòng quanh mình rồi cùng mở mắt.
import { bam, tong, tron } from "../so-sanh-opus-56/net.mjs";
import { lop } from "./bon-chan.mjs";
import { gai, giuKhung, veThu } from "./trum-thu.mjs";

const W = 72;
const DAT = 63;
const PI = Math.PI;
const VANG = [0x5a2a10, 0x94501c, 0xc88030, 0xecb050, 0xfcd884, 0xfff4c8];
const BAC = [0x6c6480, 0xa8a0b8, 0xd8d4e0, 0xf8f8fc, 0xffffff];
const TAT = [0x2c140c, 0x4c2414, 0x74381c, 0x9c5428];
const NA = [0xa09088, 0xd4c8bc, 0xf4eee4, 0xffffff];
const DO = [0x801018, 0xe02c28, 0xff9470];
const SUONG = [0xb8a4c8, 0xe4d8ec, 0xfffaf0];
const HOA = [0xd84818, 0xffa030, 0xfff0a0];

/** Một đuôi theo các điểm `P`: phồng ở hai phần ba, chót bạc; `toi` = tối đi cho đuôi phía khuất. */
function duoiBong(v, P, r, toi, bac = 0.77) {
  const n = P.length - 1;
  const R = (t) => Math.max(0.5, r * (0.42 + 0.72 * Math.sin(PI * Math.min(1, t * 0.86) ** 1.5)));
  const [a0, b0] = P[0];
  const tong_ = P.slice(1).reduce((s, q, i) => s + Math.hypot(q[0] - P[i][0], q[1] - P[i][1]), 0);
  lop(
    v,
    (t) =>
      t.khoi(
        P.slice(1).map((q, i) => [...P[i], R(i / n), ...q, i === n - 1 ? 0.4 : R((i + 1) / n)]),
        (x, y, s) => {
          // chỗ này nằm ở mấy phần của đuôi: theo đốt gần nhất
          let [m, d0] = [0, 1e9];
          for (let i = 0; i <= n; i++) {
            const d = Math.hypot(x + 0.5 - P[i][0], y + 0.5 - P[i][1]);
            if (d < d0) [d0, m] = [d, i / n];
          }
          const rang = bam(Math.round(x + y), Math.round(a0 + b0), 471) * 0.1;
          if (m + rang > bac) return tong(BAC, s * 0.95 + 0.08 - toi * 0.6);
          return tong(VANG, s * 0.82 + 0.12 - toi - (1 - Math.min(1, m * 2.4)) * 0.2);
        },
        { dinh: 0.4, day: 3 },
      ),
    { toi: 0x3c1a08, dam: 0.62 },
  );
  return tong_;
}

/** Quạt đuôi của khung: [hướng giữa, độ xoè, dài, độ uốn]. */
const QUAT = {
  danh: [
    [-2, 1.8, 25, 0.02],
    [-1.75, 1.1, 27, 0.02],
    [-2.5, 1.9, 19, 0.05],
    [-2.6, 1.9, 17, 0.05],
    [-2.4, 2, 19, 0.05],
    [-2.1, 2.2, 24, 0.03],
  ],
  trung: [
    [-2.2, 2.7, 19, -0.02],
    [-2.4, 2.4, 19, 0.04],
    [-2.12, 2.3, 24, 0.03],
  ],
  chet: [
    [-2.3, 2.4, 21, 0.04],
    [-2.5, 2, 21, 0],
    [-2.7, 1.6, 20, -0.05],
    [-2.9, 1.5, 21, -0.06],
    [-2.88, 1.6, 23, -0.07],
    [-2.9, 1.58, 23, -0.08],
  ],
  rieng: [
    [-2.08, 2.2, 24, 0.03],
    [-2, 1.6, 23, 0.02],
    [-2.05, 2.3, 26, 0.02],
    [-2.05, 2.6, 27, 0.01],
    [-2.06, 2.55, 27, 0.01],
    [-2.08, 2.3, 25, 0.03],
  ],
};
const quat = (id, k) =>
  QUAT[id]?.[k] ??
  (id === "chay"
    ? [-2.86, 1.05, 21, 0]
    : id === "di"
      ? [-2.2, 2.1, 24, 0.03]
      : [-2.08, 2.3, 25, 0.03]);

/** Bóng đầu hồ bằng sương, mắt đỏ. */
function dauSuong(v, [x, y], c, mo, mat) {
  const trong = (a, b) => {
    const [p, q] = [(a - x) / c, (b - y) / c];
    const so = Math.hypot(p / 5.4, q / 4.6) < 1;
    const mom = p > 0 && p < 10 && Math.abs(q - 1.4) < 3 * (1 - p / 10);
    const tai = [-3, 1.6].some(
      (t) => q < -1 && q > -11 && Math.abs(p - t - (q + 1) * 0.08) < 2.7 * (1 + (q + 1) / 10),
    );
    const tan = q > 0 && q < 10 && Math.abs(p + 2 + Math.sin(q) * 0.8) < 4 * (1 - q / 10);
    return so || mom || tai || tan;
  };
  for (let b = Math.floor(y - 12 * c); b < y + 11 * c; b++)
    for (let a = Math.floor(x - 7 * c); a < x + 11 * c; a++) {
      if (a < 2 || a > W - 3 || b < 2 || !trong(a, b)) continue;
      const mep = !trong(a - 1, b) || !trong(a, b - 1);
      const h = Math.max(0, (b - y) / (10 * c));
      v.phu(
        a,
        b,
        SUONG[mep ? 2 : b < y ? 1 : 0],
        Math.min(0.94, mo * (mep ? 1.25 : 0.85) * (1 - h * 0.8)),
      );
    }
  if (!mat) return;
  for (const [p, q] of [
    [0, -0.6],
    [1, 0],
    [3.6, 0],
    [4.6, -0.6],
  ])
    v.phu(x + p * c, y + q * c, DO[1], Math.min(0.94, mo * 1.6));
}

/** Mặt nạ hồ nhỏ nhìn thẳng (9x9), `mo` mắt 0..1. */
const HINH_NA = [
  "o.......o",
  "wo.....ow",
  "wwo...oww",
  "wwwwgwwww",
  "wwwwgwwww",
  "weewgweew",
  ".wwwwwww.",
  "..gwwwg..",
  "...wkw...",
];
function matNa(v, x, y, sang, mo) {
  const [x0, y0] = [Math.round(x) - 4, Math.round(y) - 4];
  const mau = { o: 0xc88030, w: 0xf8f2e8, g: 0xe8a030, k: 0x3c2014, e: sang ? 0xff2818 : 0x5c4038 };
  const dac = (i, j) => (HINH_NA[j]?.[i] ?? ".") !== ".";
  for (let j = -1; j <= 9; j++)
    for (let i = -1; i <= 9; i++) {
      const [a, b] = [x0 + i, y0 + j];
      if (a < 2 || a > W - 3 || b < 2 || b > DAT) continue;
      if (mo < 0.5 && v.dac(a, b)) continue;
      if (dac(i, j)) v.phu(a, b, i > 5 && HINH_NA[j][i] === "w" ? NA[1] : mau[HINH_NA[j][i]], mo);
      else if (dac(i - 1, j) || dac(i + 1, j) || dac(i, j - 1) || dac(i, j + 1))
        v.phu(a, b, 0x5a2a10, mo * 0.9);
    }
}

const loai = {
  w: W,
  h: 72,
  R: VANG,
  B: [0x946030, 0xd8b078, 0xf4e0b8, 0xfffcec],
  vuot: [0xe8dcc8, 0xffffff],
  vien: 0x2c1408,
  mat: [0x801018, 0xff3020, 0xffc0a0],
  may: 0xd89028,
  mui: 0x201010,
  hong: 0x78182c,
  luoi: 0xe87080,
  tat: { cao: 7, R: TAT },
  rChan: [2.9, 4, 1.5],
  than: { hong: 5, lung: 4.3, nguc: 5.9, u: 3.6, uCao: 1, co: 4.4, gay: 3.7, bung: 3.4 },
  // đuôi giữa của `veThu` chỉ là gốc đuôi, quạt chín đuôi vẽ ở `truocThan`
  duoi: { dai: [1.4, 1.2], goc: -0.3, cong: -0.1, r: [2.4, 2], le: 4 },
  dau: {
    to: 0.86,
    mom: 9.4,
    momR: 2.3,
    ha: 2.2,
    mau(m, w, s) {
      // mặt nạ phủ từ trán tới mõm; viền vàng, vân vàng ở trán và má
      const mep = -1.6 + Math.abs(w) * 0.24;
      if (m < mep) return undefined;
      if (m < mep + 1.2) return VANG[s > 0.6 ? 1 : 0];
      if (w > 4.4) return undefined;
      if (Math.abs(w + 4.6 - m * 0.3) < 0.5 && m < 5) return VANG[3];
      if (Math.abs(w - 2.9) < 0.55 && m > 0.6 && m < 5.4) return VANG[2];
      return tong(NA, s * 0.95 + 0.16);
    },
  },
  bong: 19,
  soDo: {
    co_the: 1.4,
    dat: DAT,
    hong: [26, 41.4],
    vai: [43, 39.4],
    dui: [9.4, 9.2],
    tay: [9.6, 9.4],
    ban: [5.4, 3.6],
    co: [14.4, 0.95],
    chan: [43.6, 22.6, 49, 28.4],
    saiDi: 12,
    saiChay: 19,
    nhac: 5,
    dauSan: 56,
    haThem: 5.4,
    haToiDa: 16.8,
    danh: (k, chan) =>
      [
        { x: -1, y: 2, co_: -0.16, dau: -0.1, chan: chan([0, 0, 0, 0]) },
        { x: -3, y: 5, nghieng: -0.06, co: -1.4, co_: -0.34, dau: 0.1, chan: chan([-1, 1, -1, 1]) },
        {
          x: -5,
          y: 4,
          nghieng: -0.12,
          co: 1,
          co_: -0.6,
          dau: 0.2,
          ham: 0.6,
          phong: 0.66,
          chan: chan([3, -3, 2, -2]),
        },
        {
          x: -7,
          y: 5,
          nghieng: -0.14,
          co: 1.4,
          co_: -0.66,
          dau: 0.24,
          ham: 1,
          phong: 1,
          chan: chan([4, -3, 2, -2]),
        },
        {
          x: -5,
          y: 4,
          nghieng: -0.1,
          co: 1,
          co_: -0.5,
          dau: 0.16,
          ham: 0.5,
          phong: 0.82,
          chan: chan([3, -2, 2, -1]),
        },
        { y: 1.4, co_: -0.14, chan: chan([1, -1, 0.6, -0.6]) },
      ][k],
    rieng: (k, chan) => ({
      y: [1, 3, 0, -0.6, -0.6, 0.4][k],
      nghieng: [0, -0.04, 0.06, 0.1, 0.1, 0][k],
      co_: [-0.1, -0.44, 0.06, 0.16, 0.16, 0][k],
      dau: [-0.1, -0.24, 0.04, 0.06, 0.04, 0][k],
      mat: k === 1 ? 0 : 1,
      ham: 0,
      tho: [0, 0.6, 1, 0.6, 0.4, 0][k],
      chan: chan([0, 0, 0, 0]),
    }),
  },
  nen(v, x, k, id) {
    // hai bóng đầu hồ bằng sương trôi sau lưng; đánh thì dồn tới trước, chết thì tan
    const mo = id === "chet" ? [0.6, 0.46, 0.3, 0.14, 0, 0][k] : 0.86;
    if (!mo || id === "rieng") return;
    const t = x.pha * 2 * PI;
    const lui = id === "chay" ? -3 : 0;
    dauSuong(v, [40 + lui + Math.sin(t) * 0.9, 13 - Math.cos(t) * 0.9], 0.95, mo, true);
    dauSuong(v, [25 + lui - Math.sin(t) * 0.9, 13 + Math.cos(t) * 0.8], 0.86, mo * 0.8, true);
  },
  truocThan(v, x, k, id) {
    const giu = giuKhung(v, DAT - 3.6);
    const [giua, xoe, dai, uon] = quat(id, k);
    const t = x.pha * 2 * PI;
    const lap = id === "tho" || id === "di" || id === "chay" ? 1 : 0;
    const goc = x.dotDuoi.at(-1);
    x.chot = [];
    for (const i of [0, 8, 1, 7, 2, 6, 3, 5, 4]) {
      if (x.p.phong && i % 2 === 0) continue; // các đuôi này đang đâm ra trước
      const e = (i - 4) / 8;
      const h0 = giua - e * xoe + lap * 0.07 * Math.sin(t + i * 0.8);
      const l0 = dai * (1 - Math.abs(e) * 0.24);
      // không để chót bị dồn vào mép trái
      const l = Math.min(l0, (goc[0] - 4.4) / Math.max(0.2, -Math.cos(h0)));
      const P = [[goc[0] + 1, goc[1] - 0.4]];
      const n = 7;
      let h = h0 - uon * 3 + e * 0.16;
      for (let j = 0; j < n; j++) {
        const [a, b] = P[j];
        P.push(giu([a + (Math.cos(h) * l) / n, b + (Math.sin(h) * l) / n]));
        h += uon + lap * 0.03 * Math.sin(t - j * 0.7 + i) - e * 0.05;
      }
      x.chot[i] = P[n];
      duoiBong(v, P, 3, 0.16 - (0.5 - Math.abs(e)) * 0.3);
    }
  },
  lung(v, x) {
    // yếm ngực bạc: ba tầng túm lông rủ
    const { vai, dau, p } = x;
    const nam = p.nam ?? 0;
    const g = Math.atan2(dau[1] - vai[1], dau[0] - vai[0]);
    const M = [BAC[0], BAC[1], BAC[2], BAC[4]];
    for (let i = 5; i >= 0; i--) {
      const f = i / 5;
      const o = [
        vai[0] + 3 + Math.cos(g) * 10 * f - Math.sin(g) * 1.6,
        vai[1] + 1.4 + Math.sin(g) * 10 * f + Math.cos(g) * 1.6,
      ];
      gai(v, DAT, o, PI * 0.42 + (i % 2) * 0.3 - nam * 0.5, 7.4 - f * 2, 2.6, M);
    }
  },
  sauDau(v, x, k) {
    const { D, p } = x;
    const g = -x.gocDau;
    if (p.phong) {
      // năm đuôi vòng qua đầu, đâm xuống trước mặt
      const goc = x.dotDuoi.at(-1);
      for (const i of [4, 0, 3, 1, 2]) {
        const [dx, dy] = [60 + i * 1.6, [DAT - 1, 58, 52, 45, 37][i]];
        const [c1, c2] = [
          [goc[0] - 4 + i * 0.6, 14 - i * 3.6],
          [48 + i * 5.6, 14 - i * 5],
        ];
        const P = [];
        for (let j = 0; j <= 14; j++) {
          const f = (j / 14) * p.phong;
          const q = 1 - f;
          const B = (a) =>
            q ** 3 * goc[a] + 3 * q * q * f * c1[a] + 3 * q * f * f * c2[a] + f ** 3 * [dx, dy][a];
          P.push([Math.max(4, Math.min(W - 5, B(0))), Math.max(4, Math.min(DAT - 1, B(1)))]);
        }
        duoiBong(v, P, 2.1, i % 2 ? 0.1 : 0, 0.8);
      }
    }
    // tai xa
    gai(v, DAT, D(2.2, -5), g - 1.42 - (p.nam ?? 0) * 1.1, 9, 3, [
      VANG[0],
      VANG[1],
      VANG[2],
      TAT[0],
    ]);
    // dây tua đỏ buộc mặt nạ, bay sau gáy
    const gio = k % 2 ? 0.5 : -0.3;
    for (const [l, m] of [
      [9, 0],
      [7, 1],
    ]) {
      const o = D(-4, 1 + m * 1.6);
      const c = [o[0] - l * 0.6, o[1] + 1.6 + m + gio];
      const e = [o[0] - l, Math.min(DAT - 1, o[1] + 5 + m * 2 - gio)];
      v.net([o, c, e], DO[m ? 0 : 1]);
      v.da(
        [
          [e[0] - 1.6, e[1]],
          [e[0] + 1.4, e[1]],
          [e[0] + 0.6, Math.min(DAT, e[1] + 4)],
          [e[0] - 2, Math.min(DAT, e[1] + 4)],
        ],
        DO[m ? 0 : 1],
      );
    }
  },
  trenDau(v, x) {
    // tai gần cao nhọn, lòng tai đỏ sẫm, chót nâu
    const { D } = x;
    const g = -x.gocDau - (x.p.nam ?? 0) * 1.05;
    gai(v, DAT, D(-3, -4), g - 1.72, 10.4, 3.7, [VANG[1], VANG[2], VANG[4], TAT[0]]);
    gai(v, DAT, D(-2.6, -4.4), g - 1.7, 7, 1.7, [0x6c1c18, 0x98302c, 0x6c1c18, TAT[0]]);
    // túm lông má bạc
    gai(v, DAT, D(-1.4, 4), 2.3 - x.gocDau, 5, 1.8, [BAC[0], BAC[1], BAC[3], BAC[4]]);
  },
  sau(v, x, k, id) {
    const { p, D } = x;
    // khe mắt mặt nạ: xếch, sâu, lửa đỏ bên trong; nhắm thì chỉ còn khe tối
    v.da([D(0.6, -2.6), D(5.8, -1), D(5.4, 1.9), D(0.8, 1.5)], NA[2]);
    v.net([D(0.4, -2.2), D(5.4, 0.7)], TAT[0]);
    v.net([D(1.2, -0.8), D(4.6, 1.3)], p.mat ? DO[1] : TAT[1]);
    if (p.mat) v.px(...D(3.6, 0.7).map(Math.floor), HOA[1]);
    if (id === "chet" && k > 3) {
      // mặt nạ nứt: vết đen chạy từ trán xuống má
      v.net([D(1.4, -5), D(2.6, -3), D(1.8, -1.6), D(3.4, 2.6)], 0x3c2014);
    }
    if (p.phong > 0.9 || (p.phong && k === 4)) {
      // chỗ đuôi đâm: lửa hồ toé lên từ đất
      for (let i = 0; i < 16; i++) {
        const l = (k === 3 ? 3 : 6) + bam(i, 472) * 9;
        const g = -PI * (0.15 + 0.7 * bam(i, 473));
        const [a, b] = [58 + Math.cos(g) * l * 0.9, DAT - 1 + Math.sin(g) * l];
        for (let j = 0; j < 3; j++) {
          const [m, n] = [a - Math.cos(g) * j, b - Math.sin(g) * j];
          if (m > 2 && m < W - 3 && n > 2) v.phu(m, n, HOA[2 - j], k === 3 ? 1 : 0.7);
        }
      }
    }
    if (id === "rieng" && k > 0) {
      // chín mặt nạ: từ chót đuôi bay ra xếp vòng, khung 3-4 cùng mở mắt
      const f = [0, 0.1, 0.42, 1, 1, 0.75][k];
      const mo = [0, 0.8, 1, 1, 1, 0.4][k];
      for (let i = 0; i < 9; i++) {
        const g = -PI / 2 + ((i - 4) / 9) * 2 * PI + (k === 4 ? 0.12 : 0);
        const q = [35.5 + Math.cos(g) * 29, 35 + Math.sin(g) * 28];
        const c = x.chot[8 - i] ?? q;
        const [a, b] = [c[0] + (q[0] - c[0]) * f, c[1] + (q[1] - c[1]) * f];
        matNa(v, a, Math.min(DAT - 5, b), k === 3 || k === 4, mo);
        if (k === 3)
          for (const e of [-3, -2, 2, 3])
            if (a + e > 2 && a + e < W - 3) v.phu(a + e, Math.min(DAT - 5, b), DO[2], 0.9);
      }
    }
    // đốm hồ hoả bay lên từ chót đuôi
    if (id === "chet" && k > 3) return;
    for (let i = 0; i < 7; i++) {
      const t = (x.pha + bam(i, 474)) % 1;
      const [a, b] = [Math.round(5 + bam(i, 475) * 34), Math.round(40 - t * 34)];
      if (b < 3 || v.dac(a, b)) continue;
      v.phu(a, b, HOA[2], 0.95 * (1 - t));
      if (!v.dac(a, b + 1)) v.phu(a, b + 1, tron(HOA[1], HOA[0], t), 0.8 * (1 - t));
    }
  },
};

export const VAN_TUONG_HO_VUONG = {
  ma: "T-23",
  w: W,
  h: 72,
  rieng: "Huyễn Ảnh Vạn Tướng",
  chu_thich:
    "Vạn Tướng Hồ Vương 72x72, 39 khung: hồ vương vàng kim, mặt nạ trắng khe mắt đỏ, chín đuôi xoè quạt chót bạc, bóng hồ sương sau lưng; phóng đuôi đâm qua đầu, chín mặt nạ xếp vòng, chết thì đuôi rũ",
  ngay: "2026-12-25",
  soDo: loai.soDo,
  ve: (id, k) => veThu(loai, id, k),
};
