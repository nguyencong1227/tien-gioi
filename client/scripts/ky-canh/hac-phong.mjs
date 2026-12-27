// Thanh Lộ Trạm ở Hắc Phong Cốc (#2943): trạm dừng trong thung lũng gió. Chong chóng quay, cờ và lửa cùng ngả theo một hướng gió. Bộ vẽ chung ở `do-tran.mjs`.
import { hop, vien } from "./net-chung.mjs";
import {
  coPhuon,
  DA,
  denLong,
  DONG,
  giaKhi,
  GO,
  hoaDan,
  khung,
  LUA,
  MUC,
  N,
  sap,
  TAU,
  to,
} from "./do-tran.mjs";

const REU = [0x1f3a34, 0x33604f, 0x5a9070, 0xa4cda0];
const TIM = [0x30263f, 0x4c3c62, 0x74608c, 0xb0a0c4];

/** Vân gió: ba vệt cong chạy chéo, dài ngắn khác nhau. */
const vanGio = (x, y) =>
  [
    [12, 3, 10],
    [19, 2, 8],
    [26, 4, 10],
  ].some(
    ([o, a, b]) => x >= a && x <= b && Math.abs(y - o + (x - 6) * 0.7 - ((x - 6) / 4) ** 2) < 0.7,
  );

/** Chong chóng gió trên cột cao: sáu cánh vải, quay đúng một cánh sau một vòng khung. */
function chongGio(k) {
  const t = to(44, 78);
  hop(t, 17, 71, 27, 75, (x, y) => DA[y === 71 ? 4 : x < 21 ? 3 : 1]);
  hop(t, 21, 20, 23, 71, (x) => GO[x === 21 ? 3 : x === 22 ? 2 : 1]);
  for (const y of [44, 58]) hop(t, 20, y, 24, y + 1, (x) => DONG[x < 22 ? 3 : 1]);
  const g = (k / N) * (TAU / 6);
  for (let y = 1; y < 41; y++)
    for (let x = 2; x < 43; x++) {
      const dx = x - 22;
      const dy = y - 21;
      const r = Math.hypot(dx, dy);
      if (r > 19 || r < 2) continue;
      const v = (((Math.atan2(dy, dx) - g) / TAU) * 6 + 12) % 6;
      const canh = Math.floor(v);
      const u = v - canh;
      // cánh hình buồm: mép trước thẳng (nan gỗ), mép sau cong
      if (u > 0.2 + 0.42 * Math.sin((r / 19) * Math.PI * 0.8)) continue;
      const R = canh % 2 ? TIM : REU;
      t.px(x, y, u * r < 1.2 ? GO[4] : r > 17.4 ? R[3] : R[u < 0.3 ? 2 : 1]);
    }
  t.khoi([[22.5, 21.5, 2.6]], (x, y, s) => DONG[Math.min(4, Math.floor(1 + s * 4))], { day: 2 });
  return vien(t, MUC);
}

/** Bình thuốc, bó thảo dược, túi vải của lái buôn. */
const thuoc = (t) => {
  [REU, TIM, DONG, REU].forEach((R, i) => {
    const x = 13 + i * 10;
    t.khoi([[x, 33.5, 4.2]], (a, b, s) => R[Math.min(3, Math.floor(s * 4))], { day: 3 });
    hop(t, x - 1, 27, x + 1, 29, R[2]);
    hop(t, x - 1, 26, x + 1, 26, i % 2 ? LUA[2] : GO[4]);
  });
};

const DEN = { MAI: TIM, VO: [0x2c4a44, 0x3f7466, 0x64a88c, 0xa8dcb8] };
export const VAT = {
  den_long: { khung: khung((k) => denLong(k, DEN)), neo: [10, 59] },
  co_phuon: {
    khung: khung((k) => coPhuon(k, { R: TIM, van: vanGio, VAN: TIM[3], gio: 1.6 })),
    neo: [6, 71],
  },
  chong_gio: { khung: khung(chongGio), neo: [22, 74] },
  hoa_dan: { khung: khung((k) => hoaDan(k, { gio: 0.8 })), neo: [17, 55] },
  gia_khi: { khung: khung(giaKhi), neo: [25, 58] },
  sap_thuoc: { khung: khung((k) => sap(k, REU, thuoc)), neo: [29, 54] },
};
