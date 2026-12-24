// Ngân Hồ (Q-49), 40x40: cáo bạc nhẹ bước, chân và tai xám sẫm, MỘT đuôi bông rất lớn, trăng khuyết trên trán, bụi trăng rơi từ chóp đuôi.
// Đòn riêng: xoè đuôi quất vầng trăng khuyết ra trước. Động tác riêng: RẮC BỤI TRĂNG, đứng hai chân sau múa đuôi.
import { bam } from "../so-sanh-opus-56/net.mjs";
import { hat } from "./soi.mjs";
import { phaCua, veCao } from "./cao-lon.mjs";

const TRANG = [0x78b8e8, 0xc4ecff, 0xffffff];
const loai = {
  w: 40,
  h: 40,
  R: [0x3c4458, 0x626c84, 0x929cb2, 0xbcc6d6, 0xdee6f0, 0xffffff],
  tat: [0x161a28, 0x262c3e, 0x3c4458, 0x566078],
  yem: [0xa8b2c4, 0xdce4ee, 0xffffff],
  chop: [0xb8c8dc, 0xe4eef8, 0xffffff],
  vien: 0x161a28,
  mat: 0x38b8f8,
  longTai: 0x9098ac,
  mutTai: 0x20263a,
  rChan: [1.7, 2.5, 0.85],
  than: { hong: 3.3, lung: 2.7, nguc: 3.6, co: 3.2, gay: 2.2 },
  dau: { to: 0.96, taiCao: 6, taiRong: 2.8, mom: 6 },
  duoi: [{ len: 0.75, dai: 3.6, cong: 0.32, r: 1.34, vay: 0.16 }],
  bong: 10.6,
  soDo: {
    co_the: 0.9,
    haThem: 1,
    dat: 34.8,
    hong: [17, 23.4],
    vai: [25.4, 23],
    dui: [5, 4.8],
    tay: [4.8, 4.8],
    ban: [3.8, 2.4],
    co: [6.4, 0.8],
    chan: [26.8, 15.8, 24.4, 18.4],
    saiDi: 6.4,
    saiChay: 11,
    nhac: 3.2,
    danh(k, chan) {
      return [
        { x: -1, y: 1.6, co: -0.6, co_: -0.3, tai: 0.4, duoi: 0.4, chan: chan([0, 0, 0, 0]) },
        {
          x: -2,
          y: 2.4,
          nghieng: -0.2,
          co: -0.8,
          gu: 0.8,
          co_: -0.3,
          tai: 0.8,
          duoi: 1.6,
          duoiCong: 0.8,
          chan: chan([0.4, 0, 0.2, 0]),
        },
        {
          x: -2.4,
          y: 1.6,
          nghieng: -0.3,
          gu: 1.2,
          co_: -0.2,
          tai: 1,
          duoi: 2,
          duoiCong: 1.8,
          liem: 0.6,
          chan: chan([1, 0, 0.6, 0], [0, 1.6, 0, 1]),
        },
        {
          x: -2,
          y: 1.4,
          nghieng: -0.24,
          gu: 1,
          co_: -0.1,
          tai: 1,
          duoi: 1.8,
          duoiCong: 2,
          liem: 1,
          chan: chan([1, 0, 0.6, 0], [0, 0.6, 0, 0]),
        },
        {
          x: -1,
          y: 1.4,
          co_: -0.1,
          tai: 0.6,
          duoi: 0.8,
          duoiCong: 0.6,
          liem: 1.6,
          chan: chan([0.4, 0, 0, 0]),
        },
        { y: 0.6, tai: 0.2, duoi: 0.2, chan: chan([0.2, 0, 0, 0]) },
      ][k];
    },
    rieng(k, chan) {
      const dung = (m, d) => ({
        nghieng: 0.7 * m,
        x: -1.4 * m,
        y: -0.4 * m,
        co_: -0.3 * m,
        dau: -0.2 * m,
        duoi: 0.4 * m,
        duoiCong: d,
        bui: m,
        chan: chan(
          [1 * m, 1 * m, 0, 1.2 * m],
          [(8 + d) * m, 0, (8.6 - d) * m, 0],
          [-0.8 * m, 0, -0.7 * m, 0],
        ),
      });
      return [
        dung(0.35, 0),
        dung(0.85, 0.7),
        { ...dung(1, -0.6), mat: 0 },
        { ...dung(1, 0.9), mat: 0 },
        dung(0.85, -0.5),
        dung(0.35, 0),
      ][k];
    },
  },
  sau(v, x, D, k, id, chop) {
    const { p } = x;
    for (const [a, b] of [
      [0.6, -2.4],
      [-0.1, -1.9],
      [0, -1.2],
    ])
      v.px(...D(a, b).map(Math.floor), 0x58c0f8);
    const a = phaCua(id, k) / (Math.PI * 2);
    const [cx, cy] = chop[0].chop;
    if (!p.nam)
      for (let i = 0; i < (p.bui ? 14 : 5); i++) {
        // bụi trăng rơi từ chóp đuôi, mỗi hạt một chữ thập nhỏ lúc mới rơi
        const t = (bam(i, 111) + a) % 1;
        const rong = p.bui ? 30 : 5;
        const [px, py] = [
          cx + (bam(i, 112) - (p.bui ? 0.1 : 0.4)) * rong * (0.4 + t),
          cy + t * (p.bui ? 26 : 14),
        ];
        if (py > 35) continue;
        hat(v, px, py, TRANG[t < 0.5 ? 2 : 1], 1 - t * 0.6);
        if (t < 0.35)
          for (const [m, n] of [
            [1, 0],
            [-1, 0],
            [0, 1],
            [0, -1],
          ])
            hat(v, px + m, py + n, TRANG[0], 0.7);
      }
    if (p.liem) {
      const cuoi = Math.min(1, p.liem);
      for (let i = 0; i <= 60 * cuoi; i++) {
        const t = i / 60;
        const g = -1.9 + t * 2.7;
        const day = 3.4 * Math.sin(Math.PI * Math.min(1, t / cuoi)) + 0.4;
        for (let d = 0; d < day; d += 0.5)
          hat(
            v,
            25 + Math.cos(g) * (12.4 - d),
            20 + Math.sin(g) * (15 - d),
            TRANG[d < 0.9 ? 2 : d < 2 ? 1 : 0],
            p.liem > 1 ? 0.45 : 0.95,
          );
      }
    }
  },
};

export const NGAN_HO = {
  ma: "Q-49",
  w: 40,
  h: 40,
  rieng: "Rắc bụi trăng",
  chu_thich:
    "Ngân Hồ 40x40, 39 khung: thở, đi, chạy, quất đuôi chém trăng khuyết, trúng đòn, chết, đứng múa đuôi rắc bụi trăng; cáo bạc chân tai xám sẫm, một đuôi bông rất lớn, trăng khuyết trên trán",
  ngay: "2026-12-24",
  soDo: loai.soDo,
  ve: (id, k) => veCao(loai, id, k),
};
