// Mị Ảnh Trạm ở Hồ Lâm Hải (#2943): trạm đầu rừng cáo, đèn thắp suốt đêm, quán trà của Bà Diệp, giá treo mặt nạ cáo. Bộ vẽ chung ở `do-tran.mjs`.
import { hop, vien } from "./net-chung.mjs";
import {
  coPhuon,
  DA,
  dayDen,
  denLong,
  DO,
  DONG,
  GO,
  khoi,
  khung,
  LUA,
  MUC,
  N,
  sap,
  TAU,
  to,
} from "./do-tran.mjs";

const HONG = [0x6a2440, 0xa83c60, 0xdc7090, 0xfcc4cc];
const LA = [0x6a3414, 0xa8561c, 0xe08c34, 0xfcd484];

/** Lá phong rơi: bốn lá thoi nhỏ so le. */
const laRoi = (x, y) =>
  [
    [4, 9],
    [8, 16],
    [4, 23],
    [8, 30],
  ].some(([a, b]) => Math.abs(x - a) * 1.1 + Math.abs(y - b) * 0.75 < 2.1);

/** Một mặt nạ cáo 13 x 14: tai nhọn, mắt xếch, vệt má. */
function matNa(t, cx, y0, g, R) {
  for (let y = 0; y < 15; y++)
    for (let x = -7; x <= 7; x++) {
      const a = Math.abs(x);
      const tai = y < 5 && a >= 3 && a <= 6 && y >= 5 - (a - 2) * 1.6 + (a > 5 ? 2 : 0);
      const mat = y >= 4 && y < 15 && a <= (y < 8 ? 6.4 : 6.4 - (y - 8) * 0.95);
      if (!tai && !mat) continue;
      let c = x < 0 ? 0xfffaf2 : 0xe4d8cc;
      if (tai && y < 4 && a > 3 && a < 6) c = R[2];
      if (y === 8 && a >= 2 && a <= 4) c = MUC;
      if (y === 7 && a >= 4 && a <= 5) c = MUC;
      if (y >= 10 && y <= 11 && a >= 3) c = R[1];
      if (y >= 5 && y <= 6 && a === 0) c = R[1];
      if (y === 13 && a < 1) c = MUC;
      t.px(cx + x + (g * y) / 15, y0 + y, c);
    }
}
/** Giá treo ba mặt nạ cáo, lắc lệch nhịp nhau. */
function giaMatNa(k) {
  const t = to(66, 54);
  for (const x of [4, 59]) {
    hop(t, x, 6, x + 2, 49, (a) => GO[a === x ? 3 : 1]);
    hop(t, x - 2, 48, x + 4, 51, (a, y) => DA[y === 48 ? 4 : a < x + 1 ? 3 : 1]);
  }
  hop(t, 1, 8, 64, 10, (x, y) => GO[y === 8 ? 4 : 2]);
  hop(t, 5, 40, 60, 41, (x, y) => GO[y === 40 ? 3 : 1]);
  [DO, LA, HONG].forEach((R, i) => {
    const g = Math.sin((k / N) * TAU + i * 2.1) * 1.6;
    const cx = 16 + i * 17;
    hop(t, cx, 11, cx, 16, GO[4]);
    matNa(t, cx, 16 + (i % 2) * 2, g, R);
    for (let y = 0; y < 6; y++) t.px(cx + g + Math.sin(y + k) * 0.4, 31 + (i % 2) * 2 + y, R[2]);
  });
  return vien(t, MUC);
}

/** Quán trà: hai ấm, chồng chén, bếp nhỏ. */
const tra = (t) => {
  for (const [x, R] of [
    [16, HONG],
    [41, LA],
  ]) {
    t.khoi([[x, 32, 5]], (a, b, s) => R[Math.min(3, Math.floor(s * 4))], { day: 4 });
    hop(t, x - 2, 26, x + 2, 27, R[1]);
    t.px(x, 25, DONG[3]);
    t.net(
      [
        [x + 4, 33],
        [x + 8, 29],
      ],
      R[2],
    );
  }
  for (let i = 0; i < 3; i++)
    hop(t, 26, 28 + i * 3, 32, 29 + i * 3, (x, y) => (y % 3 === 1 ? 0xf4f0e4 : 0xb8c4bc));
  hop(t, 9, 36, 49, 37, (x) => GO[x % 3 ? 2 : 1]);
};
const quanTra = (k) => {
  const t = sap(k, LA, tra);
  khoi(t, 24, 27, 22, k, 0xffffff, 1.2);
  return t;
};

const DEN = { MAI: LA, VO: HONG, SANG: LUA };
export const VAT = {
  den_long: { khung: khung((k) => denLong(k, DEN)), neo: [10, 59] },
  day_den: { khung: khung((k) => dayDen(k, { VO: LA })), neo: [40, 58] },
  co_phuon: {
    khung: khung((k) => coPhuon(k, { R: HONG, van: laRoi, VAN: HONG[3] })),
    neo: [6, 71],
  },
  gia_mat_na: { khung: khung(giaMatNa), neo: [32, 51] },
  quan_tra: { khung: khung(quanTra), neo: [29, 54] },
};
