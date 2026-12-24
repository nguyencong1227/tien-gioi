// Nhị Vĩ Linh Hồ (Q-50), 40x40: hồ TRẮNG nhỏ tròn, má phính, hai đuôi chóp HỒNG xoè chữ V, vệt son trên trán.
// Đòn riêng: hai đuôi búng hai đốm hồ hoả hồng. Động tác riêng: NGỒI NGOAN như mèo nhắm mắt cười, rồi mở mắt đỏ lạnh.
import { bam } from "../so-sanh-opus-56/net.mjs";
import { hat } from "./soi.mjs";
import { ngoi, phaCua, veCao } from "./cao-lon.mjs";

const HOA = [0xe04878, 0xff90b0, 0xffe4ec];
const loai = {
  w: 40,
  h: 40,
  R: [0x6c5460, 0xa08894, 0xccb8bc, 0xe8dcda, 0xf8f2ee, 0xffffff],
  tat: [0xa06870, 0xd89098, 0xf4b8bc, 0xffd8d8],
  yem: [0xd8c8c8, 0xf6eeec, 0xffffff],
  chop: [0xb04460, 0xe07890, 0xf8acbc, 0xffd8e0],
  mucChop: 0.58,
  lungSam: 0.06,
  vien: 0x3c2430,
  mat: 0xe02038,
  longTai: 0xf09cac,
  mutTai: 0xd87088,
  rChan: [1.8, 2.7, 0.95],
  than: { hong: 3.6, lung: 3.2, nguc: 3.7, co: 3.2, gay: 2.5 },
  dau: { to: 1.14, taiCao: 5, taiRong: 2.6, mom: 4.9 },
  duoi: [
    { len: 1.35, dai: 3.2, cong: 0.16, r: 0.96, toi: 0.14, lech: 0 },
    { len: 0.35, dai: 3.2, cong: 0.3, r: 1, lech: 2.4 },
  ],
  bong: 10.6,
  soDo: {
    co_the: 0.85,
    haToiDa: 6.4,
    dat: 34.8,
    hong: [17, 25],
    vai: [24.6, 24.8],
    dui: [4.4, 4.2],
    tay: [4.2, 4],
    ban: [3.2, 2.2],
    co: [6, 0.96],
    chan: [26, 15.6, 23.6, 18.2],
    saiDi: 5.6,
    saiChay: 9.4,
    nhac: 2.8,
    danh(k, chan) {
      return [
        { x: -0.8, y: 1, co_: -0.1, tai: 0.3, duoi: 0.3, chan: chan([0, 0, 0, 0]) },
        {
          x: -1.4,
          y: 1.6,
          co: -0.6,
          gu: 0.8,
          co_: -0.2,
          tai: 0.6,
          duoi: 0.8,
          duoiCong: 1,
          hoa: 0.01,
          mat: 0,
          chan: chan([0, 0, 0, 0]),
        },
        {
          x: -1.6,
          y: 0.4,
          nghieng: 0.1,
          co_: 0.1,
          ham: 0.6,
          tai: 0.9,
          duoi: 0.8,
          duoiCong: 2.4,
          hoa: 0.4,
          chan: chan([1, 0, 0, 0], [3, 0, 0, 0], [-0.6, 0, 0, 0]),
        },
        {
          x: -1.6,
          y: 0.6,
          nghieng: 0.06,
          co_: 0,
          ham: 0.8,
          tai: 1,
          duoi: 0.6,
          duoiCong: 2,
          hoa: 0.8,
          chan: chan([1, 0, 0, 0], [1, 0, 0, 0]),
        },
        {
          x: -1,
          y: 1,
          co_: -0.1,
          ham: 0.2,
          tai: 0.6,
          duoi: 0.3,
          hoa: 1,
          chan: chan([0.4, 0, 0, 0]),
        },
        { y: 0.4, tai: 0.2, chan: chan([0, 0, 0, 0]) },
      ][k];
    },
    rieng(k, chan) {
      return [
        { ...ngoi(chan, 0.5, 0.9), mat: 1 },
        { ...ngoi(chan, 1, 0.9), mat: 0, cuoi: 1, duoiCong: 0.4 },
        { ...ngoi(chan, 1, 0.9), mat: 0, cuoi: 1, duoiCong: -0.4, tho: 0.8 },
        { ...ngoi(chan, 1, 0.9), mat: 0, cuoi: 1, duoiCong: 0.4 },
        { ...ngoi(chan, 1, 0.9), lanh: 1, tai: 0.5, dau: -0.3 },
        { ...ngoi(chan, 0.5, 0.9), lanh: 0.5 },
      ][k];
    },
  },
  sau(v, x, D, k, id, chop) {
    const { p } = x;
    for (const [a, b] of [
      [0.4, -2.6],
      [0.4, -1.7],
      [-0.6, -2.1],
      [1.4, -2.1],
    ])
      v.px(...D(a, b).map(Math.floor), 0xe03850);
    if (p.cuoi) {
      // mắt cong như trăng non, má hồng
      v.px(...D(1.2, -0.4).map(Math.floor), loai.R[0]);
      v.px(...D(2.1, -0.8).map(Math.floor), loai.R[0]);
      v.px(...D(0.6, 1.2).map(Math.floor), 0xff9cac);
    }
    if (p.lanh)
      for (const [a, b, o] of [
        [3, -0.6, 0.8],
        [4, -1, 0.5],
        [0.4, -0.8, 0.7],
      ])
        v.phu(...D(a, b), 0xff2040, o * p.lanh);
    // đốm hồ hoả: lượn quanh chóp đuôi, lúc đánh thì bay vòng ra trước
    const a = phaCua(id, k);
    if (p.nam) return;
    for (const [i, c] of chop.entries()) {
      let [px, py] = [c.chop[0] + Math.cos(a + i * 3) * 1.4, c.chop[1] - 3.2 + Math.sin(a + i * 3)];
      const t = p.hoa ?? 0;
      if (t) {
        px += (35.4 - px) * t;
        py += (17 + i * 9 - py) * t - Math.sin(t * Math.PI) * (6 - i * 4);
      }
      const r = t ? 2.5 : 1.3;
      for (let b = -4; b <= 3; b++)
        for (let m = -3; m <= 3; m++) {
          const d = Math.hypot(m, b < 0 ? b * 0.66 : b) + (bam(m + 5, b + 5 + k, 113) - 0.5) * 0.7;
          if (d < r)
            hat(v, px + m, py + b, HOA[d < r * 0.4 ? 2 : d < r * 0.75 ? 1 : 0], 0.95, true);
        }
      if (t > 0.2)
        for (let j = 1; j < 6; j++)
          hat(v, px - j * 1.7, py - Math.sin(j) * 1.2, HOA[1], 0.8 - j * 0.12);
    }
  },
};

export const NHI_VI_LINH_HO = {
  ma: "Q-50",
  w: 40,
  h: 40,
  rieng: "Ngồi ngoan, mở mắt lạnh",
  chu_thich:
    "Nhị Vĩ Linh Hồ 40x40, 39 khung: thở, đi, chạy, búng hai đốm hồ hoả, trúng đòn, chết, ngồi cười rồi mở mắt đỏ; hồ trắng nhỏ tròn, hai đuôi chóp hồng, vệt son trên trán",
  ngay: "2026-12-24",
  soDo: loai.soDo,
  ve: (id, k) => veCao(loai, id, k),
};
