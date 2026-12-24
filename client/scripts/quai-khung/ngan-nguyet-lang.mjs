// Ngân Nguyệt Lang (Q-18), 48x44: sói bạc THANH MẢNH chân cao cổ vươn, bờm trắng là dải lụa dài lượn, đuôi dài cong vút, trăng khuyết tím trên trán.
// Đòn riêng: hất đầu chém bán nguyệt tím. Động tác riêng: VŨ TRĂNG, tung mình qua vầng trăng khuyết.
import { bam } from "../so-sanh-opus-56/net.mjs";
import { hat, veSoi } from "./soi.mjs";
import { DONG_TAC } from "./dong-tac.mjs";

const LUA = [0xa89cd0, 0xe0d8f6, 0xffffff];
const TIM = [0x6a3ce0, 0xa884ff, 0xf0e6ff];
const pha = (id, k) => (k / DONG_TAC.find((d) => d.id === id).khung) * Math.PI * 2;
const loai = {
  R: [0x2c2a44, 0x605e88, 0x9896bc, 0xc8c6e0, 0xe8e6f4, 0xfbfaff],
  vien: 0x1a1830,
  mat: 0x7a3cff,
  trongTai: 0xc8a8e8,
  lungSam: 0.26,
  bungSang: 0.22,
  maSang: 0.2,
  tat: 0.2,
  rChan: [2, 2.7, 0.9],
  than: [3.7, 2.9, 4.5, 3.4, 2.6],
  dau: { so: 3, mom: 6.4, taiCao: 4.4, taiRong: 2 },
  duoi: { goc: -0.5, dai: [3.4, 3.4, 3, 2.4], cong: -0.5, r: [1.2, 1.8, 2, 1.5, 0.4] },
  mauDuoi: (d) => 0.06 + d * 0.3,
  soDo: {
    co_the: 1.05,
    haThem: 2.6,
    dat: 37.6,
    hong: [18.4, 22.8],
    vai: [29.2, 22.2],
    dui: [6.4, 6.2],
    tay: [6.6, 6.2],
    ban: [3.8, 2.4],
    co: [8.2, 0.9],
    chan: [30.4, 17, 27.6, 20],
    saiDi: 7.6,
    saiChay: 13.4,
    nhac: 3.6,
    danh(k, chan) {
      return [
        { x: -1, y: 1.6, co: -0.6, co_: -0.4, dau: -0.1, tai: 0.5, chan: chan([0, 0, 0, 0]) },
        {
          x: -2,
          y: 2.8,
          nghieng: -0.1,
          co: -1,
          co_: -0.9,
          dau: -0.2,
          tai: 0.8,
          duoi: 0.2,
          chan: chan([0.6, 0, 0.4, 0]),
        },
        {
          x: -2,
          y: 0.6,
          nghieng: 0.08,
          co: 0.4,
          co_: -0.2,
          dau: 0.1,
          ham: 0.5,
          tai: 1,
          liem: 0.5,
          chan: chan([1.6, -0.6, 0.8, -0.4]),
        },
        {
          x: -2.2,
          y: 0,
          nghieng: 0.16,
          co: 0.4,
          co_: 0.12,
          dau: 0.2,
          ham: 0.8,
          tai: 1,
          liem: 1,
          chan: chan([2, -0.8, 1, -0.4], [2, 0, 0, 0], [-0.4, 0, 0, 0]),
        },
        {
          x: -1,
          y: 0.6,
          nghieng: 0.04,
          co_: 0,
          tai: 0.7,
          liem: 1.6,
          chan: chan([0.8, 0, 0.4, 0]),
        },
        { y: 0.5, co_: -0.06, tai: 0.3, chan: chan([0.2, 0, 0, 0]) },
      ][k];
    },
    rieng(k, chan) {
      return [
        {
          x: -2,
          y: 3.4,
          co: -1,
          gu: 0.8,
          co_: -0.4,
          tai: 0.6,
          trang: 0.3,
          chan: chan([0, 0, 0, 0]),
        },
        {
          x: -2,
          y: -1.4,
          nghieng: 0.4,
          co: 0.6,
          co_: -0.2,
          tai: 0.8,
          trang: 0.7,
          chan: chan([1, -2, 0, -1], [10, 0, 8, 0], [-1, 0.4, -0.8, 0.4]),
        },
        {
          x: -0.6,
          y: -6,
          nghieng: 0.16,
          co: 1.2,
          co_: -0.2,
          tai: 1,
          trang: 1,
          chan: chan([3, -4, 1, -2], [13, 8, 11, 7], [-0.8, 1, -0.6, 0.9]),
        },
        {
          x: 0,
          y: -6,
          nghieng: -0.12,
          co: 1,
          co_: -0.12,
          tai: 1,
          trang: 1,
          chan: chan([4, -4, 2, -2], [9, 12, 8, 11], [-0.4, 1.1, -0.3, 1]),
        },
        {
          x: 0,
          y: 0.4,
          nghieng: -0.24,
          co: 0.2,
          co_: 0,
          tai: 0.8,
          trang: 0.7,
          chan: chan([1.6, -1, 0.4, 0], [0, 7, 0, 6], [0, 0.9, 0, 0.8]),
        },
        { x: -0.6, y: 2.4, co: -0.6, co_: -0.16, tai: 0.4, trang: 0.3, chan: chan([0.4, 0, 0, 0]) },
      ][k];
    },
  },
  // bờm lụa: bốn dải trắng dài từ gáy lượn về sau
  lung(v, x, song, k, id) {
    const nam = x.p.nam ?? 0;
    const a = pha(id, k);
    for (let i = 0; i < 4; i++) {
      const s = song(1 - i * 0.09);
      const dai = (11 - i * 1.6) * (1 - nam * 0.4);
      for (let j = 0; j <= dai * 2; j++) {
        const t = j / (dai * 2);
        const px = s.x - t * dai + 0.8;
        const py = Math.min(
          36,
          s.y +
            0.4 -
            Math.sin(t * Math.PI) * 2.4 * (1 - nam) +
            t * (2.6 + i) +
            Math.sin(a - t * 4 + i) * t * 1.3,
        );
        const day = 1.5 * (1 - t) + 0.5;
        for (let d = 0; d <= day; d += 0.5)
          hat(v, px, py + d, LUA[d > day - 0.6 ? 0 : i % 2 ? 1 : 2], 1, true);
      }
    }
  },
  sau(v, x, D, k) {
    const { p } = x;
    // trăng khuyết tím trên trán
    for (const [a, b] of [
      [0.4, -2.6],
      [-0.4, -2],
      [-0.6, -1],
      [0, -0.2],
    ])
      v.px(...D(a, b).map(Math.floor), TIM[0]);
    if (p.liem) {
      // bán nguyệt tím hất từ dưới lên trước mặt
      const cuoi = Math.min(1, p.liem);
      const mo = p.liem > 1 ? 0.5 : 0.95;
      for (let i = 0; i <= 44 * cuoi; i++) {
        const t = i / 44;
        const g = 1.25 - t * 2.5;
        const day = 4 * Math.sin(Math.PI * Math.min(1, t / cuoi)) + 0.4;
        for (let d = 0; d < day; d += 0.5)
          hat(
            v,
            34 + Math.cos(g) * (12 - d),
            20 + Math.sin(g) * (14.5 - d),
            TIM[d < 0.9 ? 2 : d < 2.2 ? 1 : 0],
            mo,
            p.liem <= 1,
          );
      }
    }
    if (p.trang) {
      // vầng trăng khuyết nằm ngửa sau thân, sói tung mình vượt qua
      const [cx, cy, r] = [24, 23, 13];
      for (let b = 8; b < 38; b++)
        for (let a = 8; a < 41; a++) {
          const d = Math.hypot(a + 0.5 - cx, b + 0.5 - cy);
          const trong = Math.hypot(a + 0.5 - cx, b + 0.5 - cy + 5);
          if (d < r && trong > r - 0.6) hat(v, a, b, TIM[d > r - 1.4 ? 2 : 1], p.trang * 0.9);
        }
      for (let i = 0; i < 8; i++) {
        const t = (bam(i, 71) + k / 6) % 1;
        hat(v, 5 + bam(i, 72) * 38, 34 - t * 28, TIM[i % 2 ? 2 : 1], p.trang * (1 - t * 0.5));
      }
    }
  },
};

export const NGAN_NGUYET_LANG = {
  ma: "Q-18",
  w: 48,
  h: 44,
  rieng: "Vũ trăng",
  chu_thich:
    "Ngân Nguyệt Lang 48x44, 39 khung: thở, đi, chạy, hất chém bán nguyệt tím, trúng đòn, chết, tung mình qua vầng trăng; sói bạc thanh mảnh, bờm lụa trắng lượn, đuôi dài cong, trăng khuyết tím trên trán",
  ngay: "2026-12-24",
  soDo: loai.soDo,
  ve: (id, k) => veSoi(loai, id, k),
};
