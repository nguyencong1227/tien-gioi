// Sa Hạt (Q-31), 69x49, bảy động tác. Bọ cạp cát NHỎ thon vàng cát, càng mảnh, đuôi mảnh; chân khua cát khi chạy. Động tác riêng: ẨN CÁT, lún mình xuống cát rồi trồi lên.
import { bam, tron } from "../so-sanh-opus-56/net.mjs";
import { haiCang, soDoHat, veHatKhung, xuongHat } from "./xuong-hat.mjs";

const CAT = [0xa8803e, 0xd4ae68, 0xf0d69a, 0xfff2cc];
const lun = (y, them = {}) => ({ y, cang: haiCang([-3, 1, 0.1, 0.2]), ...them });
const SO_DO = soDoHat(0.72, 69, {
  than: [16.5, 6.2],
  cang: 0.92,
  daiDuoi: 54,
  rDuoi: [3.5, 2.5],
  rChan: 1.35,
  dong: {
    rieng: [
      lun(3, { d0: 0.1, d1: 0.2 }),
      lun(8, { d0: 0.3, d1: 0.1, mat: 0 }),
      lun(9, { d0: 0.5, d1: -0.3, mat: 0 }),
      lun(9, { d0: 0.6, d1: -0.7, mat: 0 }),
      {
        x: 3,
        y: -3,
        nghieng: 0.2,
        d0: -0.2,
        d1: 0.7,
        cang: haiCang([0, -8, 0.7, 1], [0, -9, 0.8, 1]),
      },
      { x: 1, y: 0.6, d0: 0.05, d1: 0.1, cang: haiCang([0, -1, 0.1, 0.5]) },
    ],
  },
});
/** Hạt cát bay: `n` hạt quanh (cx), cao tối đa `cao`. */
function tung(v, cx, rong, cao, n, hat) {
  for (let i = 0; i < n; i++) {
    const x = cx + (bam(i, hat, 1) - 0.5) * rong;
    const y = SO_DO.dat - bam(i, hat, 2) * cao;
    if (x > 1 && x < v.w - 2 && y > 1) v.px(x, y, CAT[1 + Math.floor(bam(i, hat, 3) * 3)]);
  }
}
const VE = {
  w: 69,
  h: 49,
  soDo: SO_DO,
  R: [0x3a2412, 0x64421e, 0x8f662e, 0xb98c48, 0xd9b06a, 0xf0d092, 0xfff0c8],
  BU: [0x9c7c4c, 0xd0b07c, 0xf0dcae, 0xfff6dc],
  ngoi: [0x2c1a10, 0x5c3418, 0x9c6028, 0xe0a050],
  mat: 0x201008,
  vien: 0x1c1008,
  tam: 6,
  sau(v, x, D, k, id) {
    const lui = x.tam[0] - 16;
    if (id === "di") tung(v, lui, 12, 3, 4, k);
    if (id === "chay") tung(v, lui - 2, 18, 7, 11, k);
    if (id !== "rieng") return;
    // đụn cát phủ thân: cao dần rồi vỡ tung
    const cao = [2, 9, 13, 13.6, 4, 1][k];
    const c = x.tam[0] + 5;
    for (let a = 2; a < v.w - 2; a++) {
      const d = Math.abs(a - c) / 25;
      if (d >= 1) continue;
      const h = cao * (1 - d * d) + (bam(a, 5) - 0.5) * 1.6;
      if (h < 1.6) continue;
      for (let b = 0; b < h; b++) {
        const t = b / Math.max(1, h);
        const l = t * 0.9 + (bam(a, b, 8) - 0.5) * 0.35 + (a < c ? 0.12 : -0.08);
        v.px(
          a,
          SO_DO.dat + 0.6 - b,
          tron(CAT[0], CAT[t > 0.8 ? 3 : 2], Math.max(0, Math.min(1, l))),
        );
      }
    }
    if (k === 4) tung(v, c, 56, 32, 46, k);
    else if (k > 0 && k < 4) tung(v, c, 50, cao + 4, 10, k);
  },
};
export const SA_HAT = {
  ma: "Q-31",
  w: 69,
  h: 49,
  rieng: "Ẩn cát",
  chu_thich:
    "Sa Hạt 69x49, 39 khung: thở, bò tám chân, chạy tung cát, càng chộp rồi đuôi chích, trúng đòn, chết lật ngửa, ẩn mình dưới cát rồi trồi lên; bọ cạp cát nhỏ thon",
  ngay: "2026-12-24",
  soDo: SO_DO,
  xuong: (id, k) => xuongHat(id, k, SO_DO),
  ve: (id, k) => veHatKhung(VE, id, k),
};
