// Huyết Vĩ Hạt (Q-34), 83x58, bảy động tác. Thân nâu sẫm, ĐUÔI ĐỎ MÁU to dần về chót, ngòi nhỏ giọt máu.
// Động tác riêng: MƯA MÁU, đuôi quật vòng qua đầu vẩy ra một vạt giọt máu.
import { bam, tron } from "../so-sanh-opus-56/net.mjs";
import { DONG_TAC } from "./dong-tac.mjs";
import { haiCang, soDoHat, veHatKhung, xuongHat } from "./xuong-hat.mjs";

const NAU = [0x1a100c, 0x32221a, 0x503828, 0x70523a, 0x927052, 0xb49070, 0xd8b898];
const DO = [0x30060c, 0x5c0c18, 0x941624, 0xc82834, 0xec5050, 0xff8c80, 0xffd0c0];
const MAU = [0x8c1420, 0xd82c38, 0xff7468];
const SO_DO = soDoHat(0.86, 83, {
  than: [16.6, 7.2],
  daiDuoi: 60,
  vuon: 0.7,
  rDuoi: [3.6, 4],
  goc: [2.25, -0.85],
  dong: {
    rieng: [
      { x: -2, y: 2, d0: 0.35, d1: 0.9, cang: haiCang([-3, 0, 0.2, 0.2]) },
      { x: -2.4, y: 2.4, d0: 0.5, d1: 1.7, cang: haiCang([-3, 0, 0.2, 0.2]) },
      { x: 0, y: 0, nghieng: 0.04, d0: -0.1, d1: 1.3, cang: haiCang([0, -2, 0.2, 0.7]) },
      { x: 2, y: 0, d0: -0.5, d1: 0.5, cang: haiCang([1, 0, 0, 0.8]) },
      { x: 2.4, y: 1, d0: -0.55, d1: 0, cang: haiCang([1, 1, -0.1, 0.5]) },
      { x: 0.6, y: 0.4, d0: -0.15, cang: haiCang([0, 0]) },
    ],
  },
});
const VE = {
  w: 83,
  h: 58,
  soDo: SO_DO,
  R: NAU,
  BU: [0x6a4a38, 0x98705a, 0xc49c80, 0xe4c8ac],
  ngoi: [0x48060e, 0xa01420, 0xe83840, 0xffa898],
  mat: 0xff5a4a,
  vien: 0x0e0608,
  mauDot: (t) => NAU.map((c, i) => tron(c, DO[i], Math.min(1, 0.25 + t * 1.1))),
  // gân đỏ mờ lan từ đuôi vào lưng
  trenThan(v, x) {
    for (let i = 0; i < 9; i++) {
      const [a, b] = x.B(-15 + i * 1.7, (-3 + Math.sin(i * 1.3) * 1.2) * x.len);
      if (v.dac(Math.round(a), Math.round(b))) v.phu(a, b, 0xd02a36, 0.75 - i * 0.07);
    }
  },
  sau(v, x, D, k, id) {
    const [a, b] = x.kim;
    const n = DONG_TAC.find((d) => d.id === id).khung;
    const giot = (m, y, to) => {
      if (m < 1 || m > v.w - 3 || y < 1 || y > SO_DO.dat) return;
      v.px(m, y, MAU[1]);
      if (to) {
        v.px(m, y + 1, MAU[0]);
        v.px(m, y - 1, MAU[2]);
      }
    };
    if (id === "rieng") {
      // vạt máu: mỗi giọt một vận tốc, bay ra phía trước rồi rơi theo trọng lực
      if (k < 2 || k > 4) return;
      const t = k - 1;
      for (let i = 0; i < 24; i++) {
        const [vx, vy] = [i * 0.62 - 1.5, -4 + bam(i, 7) * 5];
        giot(46 + vx * t, 11 + vy * t + 2.1 * t * t, i % 2 === 0);
      }
      return;
    }
    if (id === "chet" && k > 2) {
      // vũng máu nhỏ dưới ngòi
      for (let i = -3 - k; i <= 3 + k; i++) if (a + i > 1) v.phu(a + i, SO_DO.dat, MAU[0], 0.75);
      return;
    }
    if (id === "danh" && k === 3)
      for (const [i, j] of [
        [3, -2],
        [5, 1],
        [-3, -1],
        [2, 4],
        [6, -4],
      ])
        giot(a + i, b + j, i > 4);
    // giọt nhỏ xuống theo chu kì
    const t = (k % n) / n;
    giot(a, b + 2 + t * t * 16, true);
  },
};
export const HUYET_VI_HAT = {
  ma: "Q-34",
  w: 83,
  h: 58,
  rieng: "Mưa máu",
  chu_thich:
    "Huyết Vĩ Hạt 83x58, 39 khung: thở, bò, chạy, càng chộp rồi đuôi chích, trúng đòn, chết lật ngửa, quật đuôi vẩy mưa máu; thân nâu sẫm, đuôi đỏ máu to dần, ngòi nhỏ giọt",
  ngay: "2026-12-24",
  soDo: SO_DO,
  xuong: (id, k) => xuongHat(id, k, SO_DO),
  ve: (id, k) => veHatKhung(VE, id, k),
};
