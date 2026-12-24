// Hổ Ấu (Q-68), 48x48: hổ CON đầu to hơn thân, chân ngắn mập, tai tròn lớn, vằn nâu còn mờ, đuôi dựng ngoắc.
// Đòn riêng: nhảy cẫng bổ hai vuốt rồi ngã sấp. Động tác riêng: VỜN BƯỚM, đứng hai chân khua vuốt.
import { hat } from "./soi.mjs";
import { phaCua, veHoLon } from "./ho-lon.mjs";

const loai = {
  R: [0x4c2410, 0x7c4218, 0xb06a28, 0xd8963e, 0xf0bc66, 0xffe0a0],
  V: [0x3c1c10, 0x5c2e16, 0x84481e, 0x9c5c2a],
  B: [0x9a6c44, 0xc89c68, 0xeccc98, 0xfff0d0],
  vien: 0x2c140c,
  mat: 0x5cd8b0,
  mui: 0xf08a90,
  longTai: 0xf4b8a0,
  rChan: [2.6, 3, 1.7],
  khoangChan: 3,
  than: { hong: 5, lung: 4.7, nguc: 5, u: 3.6, uCao: 1, co: 4.4, gay: 4, bung: 2.4 },
  van: { buoc: 3.6, rong: 0.34, sau: [0.6, -1.4], xien: 0.6 },
  dau: { to: 1.3, tai: 2.7, ma: 3.4, nanh: 1 },
  duoi: { dot: 6, dai: 2.3, goc: -0.7, r: 1.7, cong: [-0.4, -0.3, -0.2, 0.3, 0.6] },
  bong: 13,
  soDo: {
    co_the: 0.8,
    haToiDa: 5.6,
    dat: 41.4,
    hong: [17, 31.2],
    vai: [27, 30.4],
    dui: [4.2, 3.8],
    tay: [4.4, 3.8],
    ban: [2.8, 2],
    co: [5.6, 0.9],
    chan: [28.6, 16, 25.6, 18.6],
    saiDi: 5.4,
    saiChay: 8.4,
    nhac: 2.6,
    danh(k, chan) {
      return [
        { x: -2, y: 2, co: -1, gu: 1, co_: -0.3, tai: 0.4, duoi: 0.3, chan: chan([0, 0, 0, 0]) },
        {
          x: -3,
          y: 0.4,
          nghieng: 0.5,
          co_: -0.1,
          dau: -0.1,
          ham: 0.5,
          tai: 0.6,
          duoi: -0.2,
          chan: chan([1, 0, 1.6, 0.4], [10, 0, 11.6, 0], [-1.4, 0, -1.2, 0]),
        },
        {
          x: 0,
          y: -5,
          nghieng: 0.24,
          co: 0.6,
          co_: -0.3,
          dau: -0.1,
          ham: 1,
          tai: 0.8,
          duoi: 0.2,
          vuot: 1,
          chan: chan([5, -2, 4.4, -1], [12, 4.6, 13, 4], [-1.2, 0.8, -1.1, 0.7]),
        },
        {
          x: 2.4,
          y: 1.6,
          nghieng: -0.24,
          co: 0.6,
          co_: -0.4,
          ham: 0.8,
          tai: 1,
          duoi: 0.4,
          vuot: 1,
          sao: 1,
          chan: chan([5, 0, 4, 0.6], [0, 2.4, 0, 1.4], [-0.3, 0.7, -0.2, 0.5]),
        },
        {
          x: 1.6,
          y: 4.2,
          nghieng: -0.1,
          co_: -0.5,
          dau: 0.1,
          mat: 0,
          tai: 0.9,
          duoi: 0.6,
          sao: 2,
          chan: chan([4.4, -1.6, 3.4, -1]),
        },
        { x: 0.4, y: 1.2, co_: -0.16, tai: 0.3, chan: chan([1, 0, 0.4, 0]) },
      ][k];
    },
    rieng(k, chan) {
      const dung = (m, a, b) => ({
        nghieng: 0.72 * m,
        x: -2 * m,
        y: 0.8 * m,
        co_: -0.16 * m,
        dau: -0.1 * m,
        duoi: -0.5 * m,
        chan: chan(
          [a, 1.4 * m, b, 1.6 * m],
          [11 * m + a, 0, 11 * m + b, 0],
          [-1.3 * m, 0, -1.1 * m, 0],
        ),
      });
      return [
        { y: 1.6, co_: 0.1, dau: 0.2, buom: 1, chan: chan([0, 0, 0, 0]) },
        { ...dung(0.6, 1, 0), buom: 1 },
        { ...dung(1, 3, -1), ham: 0.5, buom: 1, vuot: 1 },
        { ...dung(1, -1, 3), ham: 0.5, buom: 1, vuotXa: 1 },
        { ...dung(0.9, 3, 0), ham: 0.6, mat: 0, buom: 1, vuot: 1 },
        { ...dung(0.35, 0, 0), co_: 0.1, buom: 1 },
      ][k];
    },
  },
  sau(v, x, D, k, id) {
    const { p } = x;
    const a = phaCua(id, k);
    if (p.buom) {
      // bướm lượn vòng trước mặt, cánh đập theo khung
      const bx = 40 + Math.cos(a) * 3.4;
      const by = 12 + Math.sin(a) * 4.4;
      const mo = k % 2 ? 1 : 2;
      for (const h of [-1, 1])
        for (let i = 1; i <= mo; i++) {
          hat(v, bx + h * i, by - i * 0.7, 0x9ad8ff, 1, true);
          hat(v, bx + h * i, by + 1 - i * 0.4, 0xeaf8ff, 1, true);
        }
      hat(v, bx, by, 0x3a4a7a, 1, true);
      hat(v, bx, by + 1, 0x3a4a7a, 1, true);
    }
    if (p.sao)
      // bụi bốc lúc ngã sấp
      for (let i = 0; i < 6; i++)
        hat(
          v,
          x.chan[0].ban[0] + 3 + (i % 3) * 2 * p.sao,
          40.6 - (i % 4) * p.sao,
          i % 2 ? 0xe8dcb8 : 0xcabb90,
          0.9 / p.sao,
        );
  },
};

export const HO_AU = {
  ma: "Q-68",
  w: 48,
  h: 48,
  rieng: "Vờn bướm",
  chu_thich:
    "Hổ Ấu 48x48, 39 khung: thở, đi, chạy, nhảy cẫng bổ hai vuốt, trúng đòn, chết, đứng hai chân vờn bướm; hổ con đầu to chân ngắn, vằn còn mờ, thiếu một răng nanh",
  ngay: "2026-12-24",
  dinh: { dung: 0.36, nam: 0.5 }, // hổ con thấp hơn các loài khác
  soDo: loai.soDo,
  ve: (id, k) => veHoLon(loai, id, k),
};
