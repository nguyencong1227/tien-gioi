// Vọng Sương Trạm ở Âm Sương Trạch (#2943): trạm của dân chài giữa đầm sương. Giá phơi cá, nồi canh, đèn chài xanh. Bộ vẽ chung ở `do-tran.mjs`.
import { bam } from "../canh-quan/net.mjs";
import { hop, vien } from "./net-chung.mjs";
import {
  coPhuon,
  DA,
  denLong,
  GO,
  khoi,
  khung,
  loRen,
  LUA,
  MUC,
  N,
  sap,
  TAU,
  to,
  tru,
} from "./do-tran.mjs";

const RONG = [0x143a3c, 0x1f5f5c, 0x3c948a, 0x92d4c0];
const CAT = [0x4c4030, 0x80704c, 0xb4a474, 0xe6dcac];
const CA = [0x44586c, 0x7890a4, 0xb0c4cc, 0xeaf2ee];

/** Vảy cá xếp lớp. */
const vay = (x, y) =>
  y > 6 &&
  y < 34 &&
  Math.abs(Math.hypot(((x + (Math.floor(y / 5) % 2) * 3) % 6) - 2.5, y % 5) - 3) < 0.55;

/** Con cá treo đuôi: đầu chúc xuống. */
function ca(t, x, y, dai, g) {
  for (let i = 0; i < dai; i++) {
    const v = i / (dai - 1);
    const nua = v < 0.18 ? 2.4 - v * 9 : Math.sin(((v - 0.12) / 0.92) * Math.PI) * 3;
    const l = Math.sin(g) * i * 0.18;
    for (let a = -Math.round(nua); a <= Math.round(nua); a++)
      t.px(x + a + l, y + i, CA[a < -1 ? 3 : a < 1 ? 2 : (i + a) % 3 ? 1 : 0]);
    if (i === dai - 4) t.px(x - 1 + l, y + i, MUC);
  }
}

/** Giá phơi cá: hai cột chéo, sào ngang treo năm con cá đung đưa, tấm lưới vắt bên phải. */
export function giaCa(k) {
  const t = to(62, 58);
  for (const x of [6, 54])
    for (const s of [-1, 1])
      for (const d of [0, 1])
        t.net(
          [
            [x + s * -2 + d, 8],
            [x + s * 5 + d, 54],
          ],
          GO[d ? 1 : 3],
        );
  hop(t, 1, 12, 60, 14, (x, y) => GO[y === 12 ? 4 : bam(x >> 2, y) > 0.6 ? 1 : 2]);
  for (let i = 0; i < 4; i++) ca(t, 13 + i * 7, 16, 17 + (i % 2) * 3, Math.sin((k / N) * TAU + i));
  for (let y = 12; y < 42; y++)
    for (let x = 40; x < 54; x++) {
      const l = Math.sin((k / N) * TAU + y * 0.12) * (y - 12) * 0.05;
      const luoi = (x + y) % 5 === 0 || (x - y + 60) % 5 === 0;
      if (y < 40 - Math.abs(x - 47) * 0.6 && luoi) t.px(x + l, y, CAT[y < 15 ? 3 : 2]);
    }
  for (const x of [42, 47, 52])
    hop(t, x, 40 - Math.abs(x - 47), x + 1, 42 - Math.abs(x - 47), DA[2]);
  return vien(t, MUC);
}

/** Nồi canh lớn treo trên lửa, hơi trắng bốc lên. */
function noiCanh(k) {
  const t = to(44, 62);
  for (const [a, b] of [
    [21, 3],
    [22, 40],
  ])
    for (const d of [0, 1])
      t.net(
        [
          [a + d, 16],
          [b + d, 58],
        ],
        GO[d ? 1 : 3],
      );
  hop(t, 21, 14, 23, 17, GO[4]);
  hop(t, 22, 18, 22, 30, DA[1]);
  for (let x = 13; x < 32; x++) {
    const h = 3 + bam(x >> 1, k, 3) * 7 * (1 - Math.abs(x - 22) / 11);
    for (let y = 0; y < h; y++) t.px(x, 56 - y, LUA[y < 2 ? 3 : y < 5 ? 2 : 1]);
  }
  hop(t, 10, 56, 34, 59, (x, y) => ((x >> 2) % 2 ? GO : DA)[y === 56 ? 3 : 1]);
  tru(t, 22, 33, 49, (y) => 12.5 - Math.max(0, (y - 39) / 10) ** 2 * 6, DA.slice(0, 4));
  hop(t, 8, 31, 36, 33, (x, y) => DA[y === 31 ? 4 : x < 17 ? 3 : 1]);
  for (let x = 11; x < 34; x++) t.px(x, 31, (x + k) % 5 === 0 ? CAT[3] : CAT[2]);
  vien(t, MUC);
  khoi(t, 22, 27, 20, k, 0xf2f6f0, 1.5);
  return t;
}

/** Quầy cá: ba khay, cá nằm, sò ốc. */
const quayCa = (t) => {
  for (let i = 0; i < 3; i++) {
    const x = 9 + i * 14;
    hop(t, x, 35, x + 12, 37, (a, y) => GO[y === 35 ? 4 : a % 3 ? 2 : 1]);
    if (i < 2)
      // hai con mỗi khay, đuôi xoè, quay đầu ngược nhau
      for (const [y, d] of [
        [27, 1],
        [33, -1],
      ])
        for (let a = 0; a < 13; a++) {
          const n = a < 9 ? Math.sin(((a + 1) / 10.5) * Math.PI) * 2.6 : (a - 9) * 0.9 + 0.4;
          const o = d > 0 ? x + a : x + 12 - a;
          for (let b = -Math.round(n); b <= Math.round(n); b++)
            t.px(
              o,
              y + b,
              a === 2 && b === -1 ? MUC : CA[b < -1 ? 1 : b < 0 ? 2 : b < 1 && a > 3 ? 1 : 3],
            );
        }
    else
      for (const [a, b] of [
        [3, 33],
        [9, 33],
        [6, 30],
      ])
        t.khoi(
          [[x + a, b, 2.8]],
          (u, v, s) =>
            (u % 2 ? CAT : [0, 0xa86a5c, 0xe0a890, 0xf8dcc8])[1 + Math.min(2, Math.floor(s * 3))],
          { day: 2 },
        );
  }
};

const DEN = { MAI: CAT, VO: RONG, SANG: [0x2f8a7c, 0x6fd0b4, 0xc4f4d8, 0xffffff] };
export const VAT = {
  den_chai: { khung: khung((k) => denLong(k, DEN)), neo: [10, 59] },
  co_phuon: { khung: khung((k) => coPhuon(k, { R: RONG, van: vay, VAN: RONG[3] })), neo: [6, 71] },
  gia_ca: { khung: khung(giaCa), neo: [30, 54] },
  noi_canh: { khung: khung(noiCanh), neo: [22, 58] },
  lo_ren: { khung: khung(loRen), neo: [30, 67] },
  sap_ca: { khung: khung((k) => sap(k, RONG, quayCa)), neo: [29, 54] },
};
