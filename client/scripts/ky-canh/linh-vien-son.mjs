// Thính Kinh Trạm ở Linh Viên Sơn (#2943): trạm dưới núi vượn nghe kinh. Dây phơi tranh cuộn, bàn chép, chuông đồng. Bộ vẽ chung ở `do-tran.mjs`.
import { hop, vien } from "./net-chung.mjs";
import {
  banViet,
  chuong,
  coPhuon,
  DA,
  denLong,
  dinhHuong,
  DO,
  DONG,
  GO,
  khung,
  MUC,
  N,
  TAU,
  to,
} from "./do-tran.mjs";

const NGOC = [0x14463c, 0x24705c, 0x4ca888, 0xa8e4c8];

/** Vân mây: hai cụm cung tròn chồng nhau. */
const vanMay = (x, y) =>
  [14, 27].some(
    (o) =>
      y <= o &&
      ([
        [3.4, 2.4],
        [8.6, 2.4],
      ].some(([a, r]) => Math.abs(Math.hypot(x - a, y - o) - r) < 0.55) ||
        (y < o - 1.5 && Math.abs(Math.hypot(x - 6, y - o + 2) - 3) < 0.55)),
  );

/** Dây phơi ba bức tranh cuộn vừa vẽ: núi mây bằng mực loãng (không có chữ), phất nhẹ. */
function giaTranh(k) {
  const t = to(72, 60);
  for (const x of [4, 65]) {
    hop(t, x, 6, x + 2, 54, (a) => GO[a === x ? 3 : 1]);
    hop(t, x - 2, 53, x + 4, 56, (a, y) => DA[y === 53 ? 4 : a < x + 1 ? 3 : 1]);
  }
  hop(t, 1, 8, 70, 9, (x, y) => GO[y === 8 ? 4 : 2]);
  for (let i = 0; i < 3; i++) {
    const x0 = 10 + i * 18;
    const dai = 32 - (i % 2) * 5;
    hop(t, x0 - 1, 11, x0 + 14, 12, (x, y) => DO[y === 11 ? 3 : 1]);
    for (let y = 0; y < dai; y++) {
      const l = Math.sin((k / N) * TAU - y * 0.17 + i * 1.7) * (y / dai) * 1.8;
      for (let x = 0; x < 14; x++) {
        const nui =
          dai -
          8 -
          7 * Math.exp(-(((x - 4 - i) / 3) ** 2)) -
          11 * Math.exp(-(((x - 9.5 + i) / 2.6) ** 2));
        const may = Math.abs(y - dai * 0.62 - Math.sin(x * 0.7 + i) * 1.2) < 1.2;
        let c = x < 1 || x > 12 ? NGOC[2] : 0xfaf4e0;
        if (x >= 1 && x <= 12) {
          if (y > nui && y < dai - 5 && !may) c = y < nui + 2.5 ? 0x4c5c58 : 0x94a49c;
          if (Math.hypot(x - (i % 2 ? 4 : 10), y - 5) < 1.8) c = DO[2]; // mặt trời son
          if (c === 0xfaf4e0 && Math.cos((k / N) * TAU - y * 0.17 + i * 1.7) < -0.5) c = 0xe4dcc0;
        }
        t.px(x0 + x + l, 13 + y, c);
      }
    }
    const l = Math.sin((k / N) * TAU - dai * 0.17 + i * 1.7) * 1.8;
    hop(
      t,
      Math.round(x0 - 1 + l),
      13 + dai,
      Math.round(x0 + 14 + l),
      14 + dai,
      (x, y) => GO[y === 13 + dai ? 4 : 1],
    );
  }
  return vien(t, MUC);
}

const DEN = { MAI: NGOC, VO: DO };
export const VAT = {
  den_long: { khung: khung((k) => denLong(k, DEN)), neo: [10, 59] },
  co_phuon: {
    khung: khung((k) => coPhuon(k, { R: NGOC, van: vanMay, VAN: DONG[4] })),
    neo: [6, 71],
  },
  gia_tranh: { khung: khung(giaTranh), neo: [35, 56] },
  ban_chep: { khung: khung((k) => banViet(k, { R: NGOC })), neo: [26, 44] },
  chuong: { khung: khung((k) => chuong(k)), neo: [23, 62] },
  dinh_huong: { khung: khung(dinhHuong), neo: [17, 53] },
};
