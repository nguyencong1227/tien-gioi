// Huyễn Hồ (Q-52), 40x40: cáo TÍM ba đuôi xoè quạt, tai rất dài, chân sẫm như mực, luôn có bóng ảo mờ hai bên.
// Đòn riêng: bóng ảo lao lên cắn trước, thân thật theo sau. Động tác riêng: ĐỔI BÓNG, ba thân tráo chỗ.
import { tron } from "../so-sanh-opus-56/net.mjs";
import { hat } from "./soi.mjs";
import { phaCua, veCao } from "./cao-lon.mjs";

const BONG = [0x58d0c8, 0xe070d8];
const loai = {
  w: 40,
  h: 40,
  R: [0x24143c, 0x40246a, 0x643c9c, 0x8c60c8, 0xb890ec, 0xe4ccff],
  tat: [0x0e0818, 0x1c1030, 0x301c4c, 0x4c306c],
  yem: [0x8c74b0, 0xc8b4e4, 0xf4ecff],
  chop: [0x9c48b8, 0xd880e4, 0xffc8fc],
  mucChop: 0.62,
  vien: 0x10081e,
  mat: 0xffe848,
  longTai: 0xd080d8,
  mutTai: 0x1c1030,
  rChan: [1.6, 2.4, 0.8],
  than: { hong: 3.2, lung: 2.5, nguc: 3.5, co: 3, gay: 2 },
  dau: { to: 0.92, taiCao: 8, taiRong: 2.6, mom: 6.6 },
  duoi: [
    { len: 1.5, dai: 3.1, cong: 0.1, r: 0.8, toi: 0.2, lech: 0 },
    { len: 0.95, dai: 3.2, cong: 0.14, r: 0.86, toi: 0.1, lech: 2 },
    { len: 0.4, dai: 3.1, cong: 0.2, r: 0.86, lech: 4 },
  ],
  bong: 10.6,
  soDo: {
    co_the: 0.9,
    haThem: 1,
    dat: 34.8,
    hong: [17.4, 23],
    vai: [24.6, 23.2],
    dui: [5, 5],
    tay: [5, 4.8],
    ban: [3.8, 2.4],
    co: [6, 0.6],
    chan: [26.4, 16, 24, 18.8],
    saiDi: 6.2,
    saiChay: 10.6,
    nhac: 3,
    danh(k, chan) {
      return [
        { x: -1.4, y: 1.6, co: -0.6, co_: -0.2, tai: 0.5, bay: 0.2, chan: chan([0, 0, 0, 0]) },
        {
          x: -2.6,
          y: 2.4,
          co: -1.2,
          gu: 0.8,
          co_: -0.2,
          ham: 0.5,
          tai: 0.9,
          duoi: 0.3,
          bay: 0.6,
          chan: chan([-0.4, 0.4, -0.4, 0.4]),
        },
        {
          x: -2.4,
          y: 1,
          nghieng: 0.06,
          co: 0.4,
          co_: -0.1,
          ham: 1,
          tai: 1,
          duoi: 0.4,
          bay: 1.3,
          chan: chan([1.6, -1, 0.8, -0.6], [2, 0, 0, 0]),
        },
        {
          x: 0.4,
          y: 0.8,
          nghieng: -0.04,
          co: 0.8,
          co_: -0.3,
          ham: 0.8,
          tai: 1,
          duoi: 0.3,
          bay: 0.5,
          dop: 1,
          chan: chan([3, -2, 2, -1.4], [0, 0.6, 0, 0]),
        },
        { x: 0.6, y: 1.4, co_: -0.2, ham: 0.2, tai: 0.7, bay: 0.2, chan: chan([1.4, 0, 0.6, 0]) },
        { y: 0.5, tai: 0.2, chan: chan([0.4, 0, 0, 0]) },
      ][k];
    },
    rieng(k, chan) {
      return {
        y: [0.4, 1, 1.2, 1.2, 1, 0.4][k],
        co_: [0, -0.1, 0.1, 0.2, 0.1, 0][k],
        tai: [0.1, 0.4, 0.6, 0.6, 0.4, 0.1][k],
        duoi: [0.1, 0.4, 0.6, 0.6, 0.4, 0.1][k],
        mat: k === 2 || k === 3 ? 0 : 1,
        doi: k,
        chan: chan([0, 0, 0, 0]),
      };
    },
  },
  sau(v, x, D, k, id) {
    const { p } = x;
    const nam = p.nam ?? 0;
    const hinh = [];
    for (let y = 0; y < v.h; y++)
      for (let a = 0; a < v.w; a++) if (v.dac(a, y)) hinh.push([a, y, v.mau(a, y)]);
    const ao = (dx, dy, mau, dam) => {
      for (const [a, y, c] of hinh) {
        const [i, j] = [a + Math.round(dx), y + Math.round(dy)];
        if (i < 1 || j < 1 || i > 38 || j > 36 || v.s.alpha(i, j)) continue;
        v.s.set(i, j, tron(c, mau, 0.55), Math.round(dam * 255));
      }
    };
    const a = phaCua(id, k);
    if (p.doi !== undefined) {
      // hai bóng chạy vòng quanh, thân thật mờ đi khi bóng rõ lên
      const g = a;
      ao(Math.cos(g) * 7, -1 + Math.sin(g) * 2, BONG[0], 0.7);
      ao(-Math.cos(g) * 7, -1 - Math.sin(g) * 2, BONG[1], 0.7);
      const mo = Math.sin(a / 2);
      for (const [m, y, c] of hinh)
        v.s.set(m, y, tron(c, BONG[1], mo * 0.3), Math.round(255 - mo * 95));
    } else if (p.bay) {
      ao(p.bay * 7, 0, BONG[1], 0.72);
      ao(-p.bay * 3, 0, BONG[0], 0.5);
    } else if (!nam) {
      ao(3 + Math.sin(a), -1, BONG[1], 0.34);
      ao(-3 + Math.sin(a), 0, BONG[0], 0.34);
    }
    if (p.dop) {
      const [mx, my] = D(7.4, 1.6);
      for (let i = 0; i < 4; i++)
        for (const h of [-1, 1]) hat(v, mx - i * 0.5, my + h * (1 + i), 0xffe8ff, 1, true);
    }
  },
};

export const HUYEN_HO = {
  ma: "Q-52",
  w: 40,
  h: 40,
  rieng: "Đổi bóng",
  chu_thich:
    "Huyễn Hồ 40x40, 39 khung: thở, đi, chạy, bóng ảo lao cắn trước, trúng đòn, chết, ba bóng tráo chỗ; cáo tím ba đuôi xoè quạt, tai rất dài, hai bóng ảo mờ đi kèm",
  ngay: "2026-12-24",
  soDo: loai.soDo,
  ve: (id, k) => veCao(loai, id, k),
};
