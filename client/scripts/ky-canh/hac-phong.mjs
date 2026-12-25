// Thanh Lộ Trạm ở Hắc Phong Cốc (#2943): trạm dừng trong thung lũng gió. Chong chóng quay, cờ và lửa cùng ngả theo một hướng gió. Bộ vẽ chung ở `do-tran.mjs`.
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

/** Giá binh khí: hai thương, đao, trường côn; tua đỏ phất theo gió. */
function giaKhi(k) {
  const t = to(50, 62);
  for (const [x, dai, loai] of [
    [10, 6, 0],
    [19, 12, 1],
    [28, 4, 0],
    [37, 14, 2],
  ]) {
    hop(t, x, dai + 8, x + 1, 55, (a) => GO[a === x ? 4 : 2]);
    if (loai === 0) {
      for (let y = 0; y < 10; y++) {
        const n = y < 6 ? y * 0.45 : (9 - y) * 0.7;
        for (let a = -Math.round(n); a <= Math.round(n) + 1; a++)
          t.px(x + a, dai + y, DA[a < 0 ? 4 : a < 1 ? 3 : 2]);
      }
      for (let i = 0; i < 8; i++)
        for (let b = 0; b < 3; b++)
          t.px(
            x + 1 + i,
            dai + 10 + b + i * 0.35 + Math.sin((k / N) * TAU - i * 0.7) * i * 0.22,
            DO[b === 0 ? 3 : 2 - (i % 2)],
          );
    } else if (loai === 1) {
      for (let y = 0; y < 18; y++) {
        const w = 2 + Math.sin((y / 18) * Math.PI) * 3;
        for (let a = 0; a < w; a++)
          t.px(x + a - 1, dai - 4 + y, DA[a < 1 ? 2 : a > w - 1.6 ? 4 : 3]);
      }
      hop(t, x - 2, dai + 14, x + 3, dai + 15, DONG[3]);
    } else for (const y of [dai + 8, 50]) hop(t, x - 1, y, x + 2, y + 2, DONG[y > 30 ? 2 : 3]);
  }
  for (const y of [30, 48])
    hop(t, 3, y, 46, y + 2, (x, b) => GO[b === y ? 4 : bam(x >> 2, y) > 0.7 ? 1 : 2]);
  for (const x of [3, 44]) hop(t, x, 26, x + 2, 58, (a) => GO[a === x ? 3 : 1]);
  for (const x of [0, 41]) hop(t, x, 57, x + 8, 59, (a, y) => GO[y === 57 ? 3 : 1]);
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
