// Hương Hỏa Trạm ở Ma Xà Hoang (#2943): trạm chùa trấn bãi rắn. Vòng hương treo, miếu nhỏ, đỉnh hương; khói hương là thứ chuyển động chính. Bộ vẽ chung ở `do-tran.mjs`.
import { bam } from "../canh-quan/net.mjs";
import { hop, vien } from "./net-chung.mjs";
import {
  coPhuon,
  DA,
  denLong,
  dinhHuong,
  DO,
  DONG,
  GO,
  khoi,
  khung,
  LUA,
  MUC,
  N,
  TAU,
  to,
} from "./do-tran.mjs";

const VANG = [0x6e4a14, 0xa87820, 0xdcac3c, 0xfce494];

/** Hoa văn ô thoi lồng nhau. */
const oThoi = (x, y) =>
  [13, 26].some((o) => {
    const r = Math.abs(x - 6) + Math.abs(y - o) * 0.8;
    return Math.abs(r - 4) < 0.6 || r < 1.2;
  });

/** Khung treo hai vòng hương xoắn hình nón, đầu cháy đỏ, khói bay. */
function vongHuong(k) {
  const t = to(62, 66);
  for (const x of [4, 55]) {
    hop(t, x, 10, x + 2, 60, (a) => GO[a === x ? 3 : 1]);
    hop(t, x - 2, 59, x + 4, 62, (a, y) => DA[y === 59 ? 4 : a < x + 1 ? 3 : 1]);
  }
  hop(t, 0, 12, 61, 14, (x, y) => GO[y === 12 ? 4 : bam(x >> 2, y) > 0.7 ? 1 : 2]);
  for (let i = 0; i < 4; i++)
    hop(t, 3 - i, 7 + i, 58 + i, 7 + i, DO[i === 3 ? 0 : i === 0 ? 3 : 1]);
  const dau = [];
  [18, 43].forEach((cx, i) => {
    const xoay = (k / N) * TAU + i * 2;
    hop(t, cx, 15, cx, 20, GO[4]);
    for (let y = 0; y < 26; y++) {
      const w = 1 + y * 0.36;
      for (let x = -Math.round(w); x <= Math.round(w); x++) {
        const u = x / w;
        const v = (y + u * 1.2 + (xoay / TAU) * 4) % 4;
        if (v < 1.5) continue; // khe giữa các vòng
        t.px(
          cx + x,
          20 + y,
          VANG[Math.max(0, Math.min(3, Math.round(2 - u * 1.2 + (v < 2.3 ? 0.6 : 0))))],
        );
      }
    }
    dau.push([cx + Math.round(Math.cos(xoay) * 8), 46]);
  });
  vien(t, MUC);
  dau.forEach(([x, y], i) => {
    hop(t, x, y, x + 1, y, LUA[(k + i) % 3 ? 1 : 2]);
    khoi(t, [18, 43][i], 20, 18, (k + i * 4) % N, 0xf0ecdc, 1.1);
  });
  return t;
}

/** Miếu nhỏ trên bệ đá: mái cong, hai nến, lư hương; bên trong là đài sen (không tượng người). */
function mieu(k) {
  const t = to(52, 66);
  hop(t, 4, 54, 47, 61, (x, y) => DA[y === 54 ? 4 : y === 58 ? 1 : x < 18 ? 3 : x < 36 ? 2 : 1]);
  hop(t, 9, 28, 42, 53, (x, y) =>
    x < 12 || x > 39 ? DO[x < 12 ? 2 : 1] : y < 31 ? DONG[2] : 0x2a1418,
  );
  // hào quang + đài sen
  const s = 0.5 + 0.5 * Math.sin((k / N) * TAU);
  for (let y = 32; y < 48; y++)
    for (let x = 15; x < 37; x++) {
      const r = Math.hypot(x - 25.5, y - 41);
      if (r < 7 + s) t.px(x, y, r < 3.5 ? DONG[4] : r < 5.5 ? DONG[3] : DONG[1]);
    }
  for (let i = -3; i <= 3; i++)
    for (let y = 0; y < 6 - Math.abs(i) * 0.7; y++)
      for (let d = 0; d < 3; d++)
        t.px(
          25 + i * 3 + d,
          48 - y,
          [0xf4b0bc, 0xfce0e0, 0xd87c94][(y > 3 ? 1 : 0) || (d === 2 ? 2 : 0)],
        );
  hop(t, 13, 49, 38, 53, (x, y) => GO[y === 49 ? 4 : x % 6 === 0 ? 1 : 2]);
  for (const x of [15, 35]) {
    hop(t, x, 44, x + 1, 48, 0xf4e8cc);
    t.px(x, 43, LUA[3]);
    t.px(x + (k % 4 > 1 ? 1 : 0), 42, LUA[2]);
  }
  // mái hai lớp cong
  for (let x = 0; x < 52; x++) {
    const u = Math.abs(x - 25.5) / 26;
    const day = 28 - u ** 4 * 6;
    const dinh = 11 + u * 11 - (u > 0.8 ? (u - 0.8) * 16 : 0);
    for (let y = Math.round(dinh); y <= day; y++)
      t.px(
        x,
        y,
        y >= day - 1 ? DONG[2] : VANG[x % 4 === 0 ? 0 : y < dinh + 2 ? 3 : y < dinh + 7 ? 2 : 1],
      );
  }
  t.khoi([[25.5, 9, 3.2]], (x, y, v) => DONG[Math.min(4, Math.floor(1 + v * 4))], { day: 3 });
  vien(t, MUC);
  return t;
}

const DEN = { MAI: DO, VO: VANG };
export const VAT = {
  den_long: { khung: khung((k) => denLong(k, DEN)), neo: [10, 59] },
  co_phuon: { khung: khung((k) => coPhuon(k, { R: DO, van: oThoi, VAN: DONG[4] })), neo: [6, 71] },
  vong_huong: { khung: khung(vongHuong), neo: [30, 62] },
  mieu: { khung: khung(mieu), neo: [25, 61] },
  dinh_huong: { khung: khung(dinhHuong), neo: [17, 53] },
};
