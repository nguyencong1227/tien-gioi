// Hàn Vân Trạm ở Hàn Vân Lĩnh (#2943): trạm giữa băng nguyên. Tuyết đọng trên mái, dây cờ gió, chuông đồng, hoả đàn. Bộ vẽ chung ở `do-tran.mjs`.
import { bam } from "../canh-quan/net.mjs";
import { hop, vien } from "./net-chung.mjs";
import {
  coPhuon,
  DA,
  denLong,
  DO,
  DONG,
  GO,
  hoaDan,
  khung,
  LAM,
  loRen,
  MUC,
  N,
  sap,
  TAU,
  to,
  tuyetPhu as phu,
} from "./do-tran.mjs";

const BANG = [0x24426c, 0x3a6ca4, 0x74aede, 0xd0ecfc];
const LONG = [0x5a4030, 0x8c6848, 0xc09c74, 0xf0dcbc];

/** Bông tuyết sáu cánh. */
const hoaTuyet = (x, y) =>
  [13, 26].some((o) => {
    const dx = x - 6;
    const dy = y - o;
    const r = Math.hypot(dx, dy);
    const a = Math.abs(((((Math.atan2(dy, dx) / TAU) * 6 + 6.5) % 1) - 0.5) * r);
    return r < 4.8 && a < 0.55;
  });

/** Chuông đồng treo khung gỗ, lắc nhẹ. */
function chuong(k) {
  const t = to(48, 66);
  for (const x of [5, 39]) {
    hop(t, x, 12, x + 3, 60, (a) => GO[a === x ? 3 : a < x + 2 ? 2 : 1]);
    hop(t, x - 2, 59, x + 5, 62, (a, y) => DA[y === 59 ? 4 : a < x + 1 ? 3 : 1]);
  }
  hop(t, 2, 14, 45, 17, (x, y) => GO[y === 14 ? 4 : y === 17 ? 1 : 2]);
  for (let i = 0; i < 5; i++)
    hop(t, 5 - i, 6 + i, 42 + i, 6 + i, (x) => LAM[i === 4 ? 0 : x % 4 === 0 ? 0 : i < 2 ? 2 : 1]);
  const g = Math.sin((k / N) * TAU) * 0.11;
  for (let y = 0; y < 34; y += 0.5)
    for (let x = -13; x <= 13; x += 0.5) {
      let c = null;
      const w = y < 5 ? 0 : y < 9 ? 5 + (y - 5) * 0.9 : 8.6 + ((y - 9) / 20) ** 3 * 3.4;
      if (y < 5) c = Math.abs(x) < 1.6 && (y < 2 || Math.abs(x) > 0.6) ? DA[2] : null;
      else if (y < 29 && Math.abs(x) <= w) {
        const u = x / w;
        const dai = (y > 13 && y < 14.6) || (y > 21 && y < 22.6) || y > 27;
        const num = y > 16 && y < 20 && Math.abs(Math.abs(x) - 5) < 1.5; // hai núm tròn
        c =
          DONG[
            Math.max(
              0,
              Math.min(4, Math.round((u < -0.3 ? 2.6 : u < 0.35 ? 2 : 1) + (dai || num ? 1 : 0))),
            )
          ];
      } else if (y >= 29 && y < 32 && Math.abs(x) < 1.6) c = DONG[1];
      if (c !== null)
        t.px(23.5 + x * Math.cos(g) - y * Math.sin(g), 17 + y * Math.cos(g) + x * Math.sin(g), c);
    }
  return vien(phu(t), MUC);
}

/** Dây cờ gió: hai cột, dây võng treo bảy lá cờ tam giác phấp phới. */
function dayCo(k) {
  const t = to(78, 60);
  for (const x of [4, 71]) {
    hop(t, x, 6, x + 2, 54, (a) => GO[a === x ? 3 : a === x + 1 ? 2 : 1]);
    hop(t, x - 2, 53, x + 4, 56, (a, y) => DA[y === 53 ? 4 : a < x + 1 ? 3 : 1]);
    t.khoi([[x + 1.5, 5, 2.4]], (a, b, s) => DONG[Math.min(4, Math.floor(1 + s * 4))], { day: 2 });
  }
  phu(t);
  const day = (x) => 10 + (1 - ((x - 38) / 33) ** 2) * 9;
  for (let x = 6; x < 72; x++) t.px(x, day(x), GO[4]);
  [BANG, DO, DONG, [0x8aa0b4, 0xc0d0dc, 0xe8f0f6, 0xffffff], BANG, DO, DONG].forEach((R, i) => {
    const x0 = 9 + i * 9;
    for (let y = 0; y < 13; y++) {
      const l = Math.sin((k / N) * TAU - y * 0.35 + i * 0.9) * y * 0.2;
      for (let a = 0; a < 7 - y * 0.5; a++)
        t.px(
          x0 + a + y * 0.25 + l,
          day(x0 + a) + 1 + y,
          R[y === 0 ? 0 : a < 1.5 ? 3 : (y + k) % 6 < 3 ? 2 : 1],
        );
    }
  });
  return vien(t, MUC);
}

/** Da thú, áo lông gấp chồng. */
const daThu = (t) => {
  [
    LONG,
    [0x8c98a8, 0xb4c0cc, 0xdce4ec, 0xffffff],
    [0x3c342c, 0x64564a, 0x8c7c6c, 0xc0b0a0],
    LONG,
  ].forEach((R, i) => {
    const x = 9 + i * 10;
    for (let y = 25 + (i % 2) * 3; y < 38; y++)
      for (let a = 0; a < 9; a++) {
        const mep = y === 25 + (i % 2) * 3 && a % 2;
        if (!mep)
          t.px(x + a, y, R[y % 4 === 3 ? 0 : bam(a, y, i) > 0.7 ? 3 : bam(a, y, i) > 0.3 ? 2 : 1]);
      }
  });
};

export const VAT = {
  den_long: { khung: khung((k) => denLong(k, { MAI: BANG, phu })), neo: [10, 59] },
  co_phuon: { khung: khung((k) => coPhuon(k, { R: BANG, van: hoaTuyet, phu })), neo: [6, 71] },
  day_co: { khung: khung(dayCo), neo: [38, 56] },
  chuong: { khung: khung(chuong), neo: [23, 62] },
  hoa_dan: { khung: khung((k) => hoaDan(k, { gio: 0.25, phu })), neo: [17, 55] },
  lo_ren: { khung: khung((k) => loRen(k, { phu })), neo: [30, 67] },
  sap_long: { khung: khung((k) => sap(k, BANG, daThu, { phu })), neo: [29, 54] },
};
