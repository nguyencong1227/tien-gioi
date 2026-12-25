// Hàn Vân Trạm ở Hàn Vân Lĩnh (#2943): trạm giữa băng nguyên. Tuyết đọng trên mái, dây cờ gió, chuông đồng, hoả đàn. Bộ vẽ chung ở `do-tran.mjs`.
import { bam } from "../canh-quan/net.mjs";
import { hop, vien } from "./net-chung.mjs";
import {
  chuong,
  coPhuon,
  DA,
  denLong,
  DO,
  DONG,
  GO,
  hoaDan,
  khung,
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
export const daThu = (t) => {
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
  chuong: { khung: khung((k) => chuong(k, { phu })), neo: [23, 62] },
  hoa_dan: { khung: khung((k) => hoaDan(k, { gio: 0.25, phu })), neo: [17, 55] },
  lo_ren: { khung: khung((k) => loRen(k, { phu })), neo: [30, 67] },
  sap_long: { khung: khung((k) => sap(k, BANG, daThu, { phu })), neo: [29, 54] },
};
