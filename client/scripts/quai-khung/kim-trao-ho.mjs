// Kim Trảo Hổ (Q-71), 48x48: hổ nâu sẫm vai u tay TO khác thường, bộ vuốt vàng dài lộ cả khi đi, lông gáy dựng.
// Đòn riêng: đứng thẳng bổ hai vuốt liên tiếp. Động tác riêng: ĐỨNG GẦM giương vuốt, lá rụng bay NGƯỢC lên.
import { bam } from "../so-sanh-opus-56/net.mjs";
import { hat } from "./soi.mjs";
import { phaCua, veHoLon } from "./ho-lon.mjs";

const KIM = [0xc87c14, 0xffc030, 0xfff0a0];
const LA = [0x5a8c34, 0xc8702c, 0xe0a83c];
const loai = {
  R: [0x34180c, 0x5a2e14, 0x86481c, 0xb06a2a, 0xd49444, 0xf0c078],
  V: [0x120a08, 0x1e100c, 0x321a10, 0x4a2a18],
  B: [0x6a4424, 0xa07440, 0xd0a468, 0xf0d4a0],
  vien: 0x160a06,
  mat: 0xffd83c,
  mui: 0xc86058,
  longTai: 0xd4a070,
  rChan: [3.9, 3.8, 2],
  khoangChan: 3,
  mauVuot: [KIM[0], KIM[1], KIM[2], KIM[2]],
  than: { hong: 5, lung: 4.8, nguc: 6.6, u: 5.4, uCao: 3, co: 5.4, gay: 4.4, bung: 4 },
  van: { buoc: 4.2, rong: 0.36, sau: [3.2, 0.6], xien: 0.8 },
  dau: { to: 0.98, tai: 1.8, ma: 3.6 },
  duoi: { dot: 4, dai: 2.5, goc: 0.5, r: 2, cong: [-0.2, -0.5, -0.5] },
  bong: 16,
  soDo: {
    co_the: 1.2,
    haToiDa: 8,
    dat: 41,
    hong: [16.6, 28],
    vai: [29.6, 25.4],
    dui: [5.8, 5.4],
    tay: [6.6, 6],
    ban: [3.6, 2.6],
    co: [6.6, 0.34],
    chan: [31.8, 15, 27.8, 18.6],
    saiDi: 7.6,
    saiChay: 12,
    nhac: 3,
    danh(k, chan) {
      const dung = (m) => ({
        nghieng: 0.72 * m,
        x: -3 * m,
        y: 0.6 * m,
        co_: -0.3 * m,
        dau: -0.14 * m,
      });
      return [
        {
          x: -1,
          y: 1.6,
          co: -0.6,
          co_: -0.1,
          ham: 0.2,
          tai: 0.6,
          vuot: 2,
          chan: chan([0, 0, 0, 0]),
        },
        {
          ...dung(0.9),
          ham: 0.7,
          tai: 1,
          vuot: 3,
          vuotXa: 3,
          chan: chan([-1, 1.2, 3, 1.6], [21, 0, 17, 0], [-1.7, 0, -1.4, 0]),
        },
        {
          ...dung(0.8),
          x: -2,
          ham: 1,
          tai: 1,
          vuot: 3,
          vuotXa: 3,
          bo: 1,
          chan: chan([5.4, 1, 1, 1.4], [11, 0, 21, 0], [-0.6, 0, -1.7, 0]),
        },
        {
          ...dung(0.5),
          x: -1.4,
          ham: 1,
          tai: 1,
          vuot: 3,
          vuotXa: 3,
          bo: 2,
          chan: chan([3, 0.4, 6, 0.8], [3, 0, 8, 0], [0, 0, -0.4, 0]),
        },
        {
          x: -0.8,
          y: 2,
          nghieng: -0.06,
          co_: -0.2,
          ham: 0.5,
          tai: 0.8,
          vuot: 2,
          chan: chan([1.6, 0, 1, 0]),
        },
        { y: 0.8, tai: 0.3, vuot: 2, chan: chan([0.4, 0, 0, 0]) },
      ][k];
    },
    rieng(k, chan) {
      const dung = (m, d) => ({
        nghieng: 0.86 * m,
        x: -2.6 * m,
        y: 0.8 * m,
        co_: -0.36 * m,
        dau: -0.2 * m,
        la: 1,
        vuot: 4,
        vuotXa: 4,
        chan: chan(
          [7 * m + d, 1.6 * m, 9.4 * m - d, 2 * m],
          [14.6 * m + d, 0, 22 * m - d, 0],
          [-0.5 * m, 0, -0.9 * m, 0],
        ),
      });
      return [
        { ...dung(0.35, 0), tai: 0.4 },
        { ...dung(0.8, 0), tai: 0.6, ham: 0.3 },
        { ...dung(1, 0.6), tai: 1, ham: 1 },
        { ...dung(1, -0.6), tai: 1, ham: 1, mat: 0 },
        { ...dung(0.95, 0.4), tai: 0.9, ham: 0.8 },
        { ...dung(0.35, 0), tai: 0.4 },
      ][k];
    },
  },
  // lông gáy dựng thành răng cưa từ vai lên gáy
  lung(v, x) {
    const { vai, dau, p } = x;
    const nam = p.nam ?? 0;
    for (let i = 0; i < 5; i++) {
      const t = i / 4;
      const a = vai[0] - 5 + (dau[0] - 2.4 - vai[0] + 5) * t;
      const b = vai[1] - 8 + (dau[1] - 3 - vai[1] + 8) * t + nam * 2.4;
      const h = (1 + (i % 2) * 1.8 + p.tai * 1.6) * (1 - nam * 0.8);
      v.da(
        [
          [a - 1.6, b + 2.4],
          [a - 3.2, Math.max(2, b - h)],
          [a + 1.8, b + 2],
        ],
        i % 2 ? loai.V[2] : loai.R[1],
      );
    }
  },
  sau(v, x, D, k, id) {
    const { p } = x;
    // vuốt vàng lộ cả khi bước
    if (!p.vuot)
      for (const c of [x.chan[0], x.chan[1]])
        for (let i = 0; i < 2; i++)
          v.px(
            Math.floor(c.ban[0] + 3 + i * 0.4),
            Math.floor(Math.min(loai.soDo.dat - 0.6, c.ban[1] - 0.8 + Math.sin(c.g) * 2.6 + i)),
            KIM[1 + i],
          );
    if (p.bo) {
      // ba vệt vuốt vàng bổ cong từ trên xuống
      for (let j = 0; j < 3; j++)
        for (let i = 0; i <= 22; i++) {
          const t = i / 22;
          const [gx, gy] = p.bo === 1 ? [35, 8] : [32, 13];
          hat(
            v,
            gx + j * 2.6 + Math.sin(t * Math.PI * 0.6) * 5,
            gy + t * 25 - j * 1.4,
            KIM[t > 0.75 ? 2 : t > 0.3 ? 1 : 0],
            0.5 + t * 0.5,
            t > 0.4,
          );
        }
    }
    if (p.la) {
      const a = phaCua(id, k) / (Math.PI * 2);
      for (let i = 0; i < 10; i++) {
        const t = (bam(i, 91) + a) % 1;
        const px = 4 + bam(i, 92) * 40 + Math.sin(t * 6 + i) * 2.4;
        const py = 39 - t * 37;
        const c = LA[i % 3];
        hat(v, px, py, c, 1);
        hat(v, px + 1, py - ((k + i) % 2), c, 1);
        hat(v, px + (i % 2 ? 2 : 1), py - 1, c, 0.8);
      }
    }
  },
};

export const KIM_TRAO_HO = {
  ma: "Q-71",
  w: 48,
  h: 48,
  rieng: "Đứng gầm giương vuốt",
  chu_thich:
    "Kim Trảo Hổ 48x48, 39 khung: thở, đi, chạy, đứng bổ hai vuốt vàng, trúng đòn, chết, đứng gầm giương vuốt giữa lá bay ngược; hổ nâu vai u, tay to, vuốt vàng dài, lông gáy dựng",
  ngay: "2026-12-24",
  soDo: loai.soDo,
  ve: (id, k) => veHoLon(loai, id, k),
};
