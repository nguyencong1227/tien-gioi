// Tranh Cường Trạm ở Liệt Hổ Hoang (#2943): trạm của thợ săn, chuộng sức mạnh. Trống trận, mộc nhân tập võ, giá binh khí. Bộ vẽ chung ở `do-tran.mjs`.
import { bam } from "../canh-quan/net.mjs";
import { hop, vien } from "./net-chung.mjs";
import {
  coPhuon,
  DA,
  denLong,
  DO,
  DONG,
  giaKhi,
  GO,
  hoaDan,
  khung,
  MUC,
  N,
  TAU,
  to,
} from "./do-tran.mjs";

const HO = [0x7a3410, 0xb85c18, 0xe89434, 0xfcd080];
const DAU = [0x3a2c20, 0x5e4a34, 0x8c7450, 0xc4ac7c];

/** Vằn hổ: các vệt nhọn đâm từ hai mép vào giữa. */
const vanHo = (x, y) => {
  if (y < 6 || y > 33) return false;
  const h = Math.floor((y - 6) / 5);
  const d = h % 2 ? x - 1 : 11 - x;
  return d < 7 && Math.abs(((y - 6) % 5) - 2 - (d - 3) * 0.2) < 1.3 - d * 0.16;
};

/** Trống trận đứng: mặt da rung sau mỗi nhịp, hai dùi treo hai bên. */
export function trongTran(k) {
  const t = to(60, 66);
  for (const s of [-1, 1])
    for (const d of [0, 1, 2])
      t.net(
        [
          [30 + s * 19 + d - 1, 14],
          [30 + s * 24 + d - 1, 61],
        ],
        GO[d === 0 ? 3 : d === 1 ? 2 : 1],
      );
  hop(t, 6, 50, 54, 52, (x, y) => GO[y === 50 ? 4 : 2]);
  const rung = k < 4 ? [1, 0.55, 0.3, 0.12][k] : 0;
  for (let y = 0; y < 48; y++)
    for (let x = 6; x < 54; x++) {
      const r = Math.hypot(x - 29.5, y - 28);
      if (r > 21) continue;
      const a = Math.atan2(y - 28, x - 29.5);
      let c;
      if (r > 16.5) {
        c = DO[r > 20 ? 0 : a < -0.4 && a > -2.8 ? 3 : Math.abs(a) > 2.2 ? 2 : 1];
        if (r > 17.6 && r < 19.6 && Math.abs((((a / TAU) * 18 + 18) % 1) - 0.5) < 0.2) c = DONG[4]; // đinh đồng
      } else {
        const song = rung && Math.abs(((r + k * 3) % 6) - 3) < rung * 1.6;
        c = song ? 0xfff6dc : r > 15 ? 0xb89868 : x + y < 54 ? 0xf0dcb0 : 0xdcc090;
        if (Math.abs(r - 7) < 0.7) c = HO[1];
      }
      t.px(x, y, c);
    }
  // hai dùi
  for (const s of [-1, 1]) {
    const x = 29.5 + s * 25;
    const g = Math.sin((k / N) * TAU) * 1.2 * s;
    for (let y = 0; y < 18; y++) t.px(x + (g * y) / 18, 24 + y, GO[4]);
    t.khoi([[x + g, 43, 2.8]], (a, b, v) => DO[Math.min(3, Math.floor(1 + v * 3))], { day: 2 });
  }
  return vien(t, MUC);
}

/** Mộc nhân: thân gỗ ba tầng tay đòn, xoay qua lại như vừa bị đánh. */
function mocNhan(k) {
  const t = to(44, 66);
  hop(t, 11, 57, 32, 62, (x, y) => DA[y === 57 ? 4 : x < 18 ? 3 : 1]);
  hop(
    t,
    17,
    8,
    26,
    57,
    (x, y) =>
      DAU[Math.max(0, (x < 19 ? 3 : x < 23 ? 2 : 1) - (bam(x >> 1, y >> 2, 4) > 0.82 ? 1 : 0))],
  );
  for (const y of [14, 32, 46])
    hop(t, 16, y, 27, y + 2, (x, b) => DO[b === y ? 3 : x < 20 ? 2 : 1]);
  const g = (k / N) * TAU;
  for (const [y, p, dai] of [
    [20, 0, 17],
    [27, 2.1, 17],
    [40, 4.2, 14],
  ]) {
    const w = Math.cos(Math.sin(g + p) * 0.9 + (p > 2 ? 0.35 : 0)) * dai;
    const s = p === 2.1 ? -1 : 1;
    const x1 = 21.5 + s * w;
    for (let x = Math.min(21.5, x1); x <= Math.max(21.5, x1); x++)
      for (let b = 0; b < 4; b++) t.px(x, y + b, GO[b === 0 ? 4 : b < 3 ? 3 : 1]);
    hop(t, Math.round(x1) - 1, y - 1, Math.round(x1) + 1, y + 4, GO[1]);
  }
  t.khoi([[21.5, 7, 5.4]], (x, y, s) => DAU[Math.min(3, Math.floor(s * 4))], { day: 4 });
  hop(t, 16, 7, 27, 8, DO[2]);
  return vien(t, MUC);
}

const DEN = { MAI: HO, VO: HO };
export const VAT = {
  den_long: { khung: khung((k) => denLong(k, DEN)), neo: [10, 59] },
  co_phuon: {
    khung: khung((k) => coPhuon(k, { R: HO, van: vanHo, VAN: MUC, gio: 1.3 })),
    neo: [6, 71],
  },
  trong_tran: { khung: khung(trongTran), neo: [30, 62] },
  moc_nhan: { khung: khung(mocNhan), neo: [21, 62] },
  gia_khi: { khung: khung(giaKhi), neo: [25, 58] },
  hoa_dan: { khung: khung((k) => hoaDan(k, { gio: 0.5 })), neo: [17, 55] },
};
