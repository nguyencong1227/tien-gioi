// Ngũ Vĩ Yêu Hồ (Q-53), 48x48: yêu hồ đỏ rượu gầm gừ, đầu chúi vai gồ, năm đuôi xoè, mỗi chóp đuôi mang một MẶT NẠ người trắng bệch.
// Đòn riêng: ba mặt nạ lao ra cắn. Động tác riêng: MẶT NẠ GÀO, năm mặt đồng loạt há miệng.
import { hat } from "./soi.mjs";
import { veCao } from "./cao-lon.mjs";

const loai = {
  w: 48,
  h: 48,
  R: [0x280c18, 0x4a1628, 0x74283c, 0x9c4254, 0xc46c74, 0xeca8a0],
  tat: [0x100810, 0x1e0e1a, 0x341a28, 0x4c2c3a],
  yem: [0xa88888, 0xdcc4bc, 0xfff4ec],
  chop: [0x380c1c, 0x5c1c30, 0x883848],
  vien: 0x18060e,
  mat: 0xf0ff40,
  longTai: 0xb05868,
  mutTai: 0x180810,
  rChan: [2.4, 3.2, 1.1],
  than: { hong: 4.1, lung: 3.6, nguc: 5, co: 4.4, gay: 3 },
  dau: { to: 1.16, taiCao: 5.4, taiRong: 2.5, mom: 6 },
  duoi: [
    { len: 1.95, dai: 3.3, cong: 0.1, r: 0.76, toi: 0.24, lech: 0, vay: 0.09 },
    { len: 1.5, dai: 3.8, cong: 0.08, r: 0.78, toi: 0.18, lech: 1.3, vay: 0.09 },
    { len: 1.02, dai: 3.9, cong: 0.08, r: 0.8, toi: 0.12, lech: 2.6, vay: 0.09 },
    { len: 0.52, dai: 3.7, cong: 0.1, r: 0.8, toi: 0.06, lech: 3.9, vay: 0.09 },
    { len: 0, dai: 3.4, cong: 0.12, r: 0.8, lech: 5.2, vay: 0.09 },
  ],
  bong: 14.6,
  xepDuoi: 0.13,
  soDo: {
    co_the: 1.1,
    haToiDa: 8.4,
    dat: 41.4,
    hong: [20, 27.4],
    vai: [30.4, 26.6],
    dui: [6, 5.8],
    tay: [6, 5.8],
    ban: [4.2, 2.6],
    co: [6.8, 0.26],
    chan: [32, 18.4, 28.8, 21.8],
    saiDi: 7.4,
    saiChay: 12.4,
    nhac: 3,
    danh(k, chan) {
      return [
        {
          x: -1.6,
          y: 1.4,
          co: -0.6,
          co_: -0.1,
          ham: 0.4,
          tai: 0.6,
          keu: 0.3,
          chan: chan([0, 0, 0, 0]),
        },
        {
          x: -3,
          y: 2.6,
          co: -1,
          gu: 1,
          co_: 0,
          ham: 0.6,
          tai: 1,
          duoi: 0.3,
          duoiCong: 0.6,
          keu: 1,
          chan: chan([-0.4, 0.4, -0.4, 0.4]),
        },
        {
          x: -3,
          y: 1.4,
          nghieng: 0.04,
          co_: -0.1,
          ham: 1,
          tai: 1,
          duoi: 0.6,
          duoiCong: 1,
          keu: 1,
          lao: 0.45,
          chan: chan([1, 0, 0, 0]),
        },
        {
          x: -2.6,
          y: 1.6,
          nghieng: 0.02,
          co_: -0.1,
          ham: 1,
          tai: 1,
          duoi: 0.6,
          duoiCong: 1,
          keu: 1,
          lao: 1,
          chan: chan([1, 0, 0, 0]),
        },
        {
          x: -1.6,
          y: 1.4,
          co_: 0,
          ham: 0.4,
          tai: 0.7,
          duoi: 0.2,
          keu: 0.4,
          chan: chan([0.4, 0, 0, 0]),
        },
        { x: -0.4, y: 0.6, ham: 0.2, tai: 0.3, chan: chan([0, 0, 0, 0]) },
      ][k];
    },
    rieng(k, chan) {
      const m = [0.3, 0.7, 1, 1, 0.8, 0.3][k];
      return {
        x: -1 * m,
        y: 1.6 * m,
        nghieng: -0.06 * m,
        gu: 0.8 * m,
        co_: -0.1 * m,
        ham: 0.8 * m,
        tai: m,
        duoi: 0.12 * m,
        duoiCong: k % 2 ? 0.3 : -0.3,
        keu: m,
        am: m > 0.6 ? m : 0,
        chan: chan([0.6 * m, 0, 0, 0.4 * m]),
      };
    },
  },
  sau(v, x, D, k, id, chop) {
    const { p } = x;
    const nam = p.nam ?? 0;
    const matNa = (cx, cy, keu, tat) => {
      const [i0, j0] = [Math.floor(cx), Math.floor(cy)];
      for (let b = -4; b <= 4; b++)
        for (let m = -3; m <= 3; m++) {
          const d = (m / 2.9) ** 2 + ((b - (b > 0 ? 0 : 0.2)) / (3.4 + keu * 0.7)) ** 2;
          if (d > 1.25) continue;
          const vien = d > 0.8;
          hat(
            v,
            i0 + m,
            j0 + b,
            vien ? 0x3c2428 : tat ? 0xa09890 : m > 0 ? 0xf8f0e4 : 0xd4c4b8,
            1,
            true,
          );
        }
      const cham = (m, b, c) => hat(v, i0 + m, j0 + b, c, 1, true);
      cham(-1, -1, tat ? 0x5c5450 : 0x1a0a10);
      cham(1, -1, tat ? 0x5c5450 : 0x1a0a10);
      if (tat) return;
      if (keu > 0.5) {
        for (const b of [1, 2])
          for (const m of [-1, 0, 1]) cham(m, b, b === 1 ? 0x2a0810 : 0xb01c30);
      } else cham(0, 1, 0xc02838);
    };
    const kep = (q) => [Math.max(4.5, Math.min(42.5, q[0])), Math.max(5.5, Math.min(37, q[1]))];
    for (const [i, c] of chop.entries()) {
      let q = kep(c.chop);
      if (p.lao && i < 3) {
        // mặt nạ rời đuôi lao ra trước theo vòng cung
        const t = p.lao;
        const dich = [
          [41.5, 12],
          [42.5, 23],
          [41.5, 34],
        ][i];
        q = kep([
          q[0] + (dich[0] - q[0]) * t,
          q[1] + (dich[1] - q[1]) * t - Math.sin(t * Math.PI) * 5,
        ]);
        for (let j = 1; j < 7; j++)
          hat(v, q[0] - 3 - j, q[1] + Math.sin(j + i) * 0.8, 0xe06878, 0.75 - j * 0.1);
      }
      matNa(q[0], q[1], p.keu ?? 0, nam > 0.8);
    }
    if (p.am)
      // tiếng gào: vạch ngắn toả ra ngoài từ từng mặt nạ, xa dần theo khung
      for (const c of chop) {
        const [mx, my] = kep(c.chop);
        const g = Math.atan2(my - c.goc[1], mx - c.goc[0]);
        for (const o of [-0.5, 0, 0.5])
          for (let j = 0; j < 2; j++) {
            const r = 5.4 + (k % 2) + j;
            hat(v, mx + Math.cos(g + o) * r, my + Math.sin(g + o) * r, 0xffc0c8, 0.9 * p.am);
          }
      }
  },
};

export const NGU_VI_YEU_HO = {
  ma: "Q-53",
  w: 48,
  h: 48,
  rieng: "Mặt nạ gào",
  chu_thich:
    "Ngũ Vĩ Yêu Hồ 48x48, 39 khung: thở, đi, chạy, ba mặt nạ lao ra cắn, trúng đòn, chết, năm mặt nạ cùng gào; yêu hồ đỏ rượu đầu chúi, năm đuôi xoè mang mặt nạ người",
  ngay: "2026-12-24",
  dinh: { dung: 0.3, nam: 0.46 }, // năm đuôi xoè nên xác cao hơn
  soDo: loai.soDo,
  ve: (id, k) => veCao(loai, id, k),
};
