// Liệt Hổ Tướng (Q-73), 48x48: hổ đỏ dáng TƯỚNG, đầu ngẩng cổ thẳng, KHĂN CHOÀNG lam rách tung sau vai cài khuy vàng, sẹo đao chéo mắt.
// Đòn riêng: chém vuốt chữ X lửa. Động tác riêng: NGỒI OAI, khăn tung, khí nóng bốc.
import { bam, tong } from "../so-sanh-opus-56/net.mjs";
import { hat } from "./soi.mjs";
import { phaCua, veHoLon } from "./ho-lon.mjs";

const KHAN = [0x141c38, 0x24345e, 0x3c5488, 0x6480b4];
const LUA = [0xc83818, 0xff8a28, 0xffe08a];
const loai = {
  R: [0x3c0e0c, 0x6c1c14, 0xa03420, 0xc85030, 0xe47c4c, 0xf8b884],
  V: [0x100808, 0x1c0c0c, 0x341414, 0x4c2020],
  B: [0x8c5c48, 0xc49478, 0xecc8a8, 0xfff0dc],
  vien: 0x180606,
  mat: 0xffcc30,
  mui: 0x50201c,
  longTai: 0xecb898,
  rChan: [3, 3.7, 1.6],
  khoangChan: 4,
  than: { hong: 5.2, lung: 4.7, nguc: 6.2, u: 4.4, uCao: 2, co: 4.6, gay: 4, bung: 3.8 },
  van: { buoc: 3.4, rong: 0.42, sau: [4, 1.6], xien: 2.2 },
  dau: { to: 1, tai: 1.9 },
  duoi: { dot: 6, dai: 2.6, goc: -0.1, r: 1.6, cong: [-0.5, -0.4, -0.2, 0.5, 0.7] },
  bong: 15.6,
  soDo: {
    co_the: 1.15,
    dat: 41,
    hong: [17.4, 26.8],
    vai: [29.4, 25],
    dui: [6.2, 5.8],
    tay: [6.4, 5.8],
    ban: [3.8, 2.4],
    co: [8, 0.94],
    chan: [30.8, 16, 27.4, 19.4],
    saiDi: 8,
    saiChay: 12.4,
    nhac: 3.4,
    danh(k, chan) {
      return [
        { x: -1, y: 1.4, co: -0.6, co_: -0.4, tai: 0.5, chan: chan([1, 0, 0, 0], [2, 0, 0, 0]) },
        {
          x: -3,
          y: 0.4,
          nghieng: 0.4,
          co_: -0.6,
          tai: 0.8,
          duoi: 0.2,
          chan: chan([1, 1.2, 2, 1.4], [16, 0, 9, 0], [-1.5, 0, -1, 0]),
        },
        {
          x: -2,
          y: 0.4,
          nghieng: 0.24,
          co_: -0.7,
          ham: 0.6,
          tai: 1,
          duoi: 0.4,
          vuot: 2,
          chem: 1,
          chan: chan([6, 0, 1, 0.4], [6, 0, 12, 0], [-0.7, 0, -1.4, 0]),
        },
        {
          x: -1.4,
          y: 1.2,
          nghieng: 0,
          co_: -0.7,
          ham: 1,
          tai: 1,
          duoi: 0.4,
          vuotXa: 2,
          chem: 2,
          chan: chan([2, -0.6, 7, -0.2], [0, 0, 5, 0], [0, 0.2, -0.6, 0]),
        },
        { x: -0.8, y: 1.2, co_: -0.3, ham: 0.2, tai: 0.6, chem: 3, chan: chan([1.4, 0, 1, 0]) },
        { y: 0.5, co_: -0.1, tai: 0.2, chan: chan([0.4, 0, 0, 0]) },
      ][k];
    },
    rieng(k, chan) {
      const ngoi = (m) => ({
        nghieng: 0.56 * m,
        x: -0.6 * m,
        y: 3.2 * m,
        co: -1.4 * m,
        co_: -0.36 * m,
        dau: -0.2 * m,
        duoi: 0.3 * m,
        khi: m,
        gio: m,
        chan: chan([-2 * m, 3.4 * m, -1.8 * m, 3.2 * m]),
      });
      return [
        ngoi(0.4),
        ngoi(0.85),
        { ...ngoi(1), tho: 0.8 },
        { ...ngoi(1), tho: 1.4, mat: 0 },
        { ...ngoi(1), tho: 0.8 },
        ngoi(0.4),
      ][k];
    },
  },
  // khăn choàng: phủ từ gáy qua lưng, vạt rách bay phía sau theo pha
  lung(v, x, k, id) {
    const { vai, hong, dau, p } = x;
    const nam = p.nam ?? 0;
    const a = phaCua(id, k);
    const bay = id === "chay" ? 1 : id === "di" || p.gio ? 0.6 : 0.25;
    const co = [vai[0] + (dau[0] - vai[0]) * 0.5, vai[1] - 2 + (dau[1] - vai[1]) * 0.5];
    const N = 16;
    for (let i = 0; i <= N * 2; i++) {
      const t = i / (N * 2);
      // mép trên theo sống lưng rồi rời thân bay ra sau
      const mx = co[0] - 2.6 - t * 17;
      const lung = co[1] - 1.4 + (hong[1] - 6.4 - co[1]) * Math.min(1, t * 1.7);
      const my = Math.max(2, lung - bay * t * 3.4 + Math.sin(a - t * 5) * t * 1.5 + nam * 1.2);
      if (mx < 1.6) break;
      const rach = t > 0.8 ? bam(i >> 1, 85) * 5 : 0;
      const dai = (7.4 - t * 2.2 - rach) * (1 - nam * 0.35);
      for (let d = 0; d < dai; d += 0.6) {
        const nep = Math.sin(t * 13 + d * 0.3 - a);
        const y = Math.min(39.6, my + d);
        hat(v, mx - d * 0.18, y, tong(KHAN, 0.66 - (d / 8) * 0.4 + nep * 0.2), 1, true);
      }
    }
    // khuy vàng
    for (const [i, j, c] of [
      [0, 0, 0xffe07a],
      [1, 0, 0xe8a828],
      [0, 1, 0xe8a828],
      [1, 1, 0xa86c14],
    ])
      hat(v, co[0] - 0.4 + i, co[1] + 3.4 + j, c, 1, true);
  },
  sau(v, x, D, k, id) {
    const { p } = x;
    for (const [a, b] of [
      [-0.2, -3],
      [0.8, -2],
      [3, 1],
      [3.8, 2],
    ])
      v.px(...D(a, b).map(Math.floor), 0xffd8c0);
    if (p.chem) {
      // hai nhát vuốt lửa bắt chéo
      for (const h of p.chem === 1 ? [1] : [1, -1])
        for (let j = 0; j < 3; j++)
          for (let i = 0; i <= 44; i++) {
            const t = i / 44;
            const px = 40.4 + h * (t - 0.5) * 11 + j * 1.6 - 1.6;
            const py = 15 + t * 20;
            const q = Math.sin(t * Math.PI);
            hat(
              v,
              px,
              py,
              LUA[q > 0.8 ? 2 : q > 0.4 ? 1 : 0],
              p.chem === 3 ? 0.4 : 0.95,
              p.chem < 3,
            );
          }
    }
    if (p.khi) {
      const a = phaCua(id, k) / (Math.PI * 2);
      for (let i = 0; i < 12; i++) {
        const t = (bam(i, 86) + a) % 1;
        const px = 5 + bam(i, 87) * 38 + Math.sin(t * 7 + i) * 1.4;
        for (let j = 0; j < 3; j++)
          hat(v, px, 40 - t * 34 + j, LUA[t < 0.4 ? 2 : t < 0.7 ? 1 : 0], (1 - t) * p.khi);
      }
    }
  },
};

export const LIET_HO_TUONG = {
  ma: "Q-73",
  w: 48,
  h: 48,
  rieng: "Ngồi oai",
  chu_thich:
    "Liệt Hổ Tướng 48x48, 39 khung: thở, đi, chạy, chém vuốt chữ X lửa, trúng đòn, chết, ngồi oai khí nóng bốc; hổ đỏ đầu ngẩng, khăn choàng lam rách cài khuy vàng, sẹo đao chéo mắt",
  ngay: "2026-12-24",
  soDo: loai.soDo,
  ve: (id, k) => veHoLon(loai, id, k),
};
