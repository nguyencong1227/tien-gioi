// Cửu Vĩ Thiên Hồ (Q-54), 48x48: thiên hồ vàng nhạt cao quý, cổ vươn, CHÍN đuôi xoè vầng như chín cành đèn lụa, chóp nâu vàng sáng luân phiên, vòng ngọc đỏ ở cổ.
// Đòn riêng: chín tia sáng bắn từ chóp đuôi. Động tác riêng: NGỒI TOẠ thắp đủ chín đèn.
import { bam } from "../so-sanh-opus-56/net.mjs";
import { hat } from "./soi.mjs";
import { ngoi, phaCua, veCao } from "./cao-lon.mjs";

const SANG = [0xf8b830, 0xffec90, 0xffffff];
const SO = 9;
const loai = {
  w: 48,
  h: 48,
  R: [0x6c4c34, 0xa88058, 0xd8b484, 0xf0d8ac, 0xfcf0d0, 0xffffff],
  tat: [0x7c4818, 0xb0742c, 0xdca04c, 0xf4c880],
  yem: [0xdcc8b0, 0xfaf0e0, 0xffffff],
  chop: [0x8c5018, 0xc88030, 0xf0b050, 0xffdc90],
  mucChop: 0.7,
  lungSam: 0.04,
  vien: 0x3c2414,
  mat: 0xe83c28,
  longTai: 0xe8a070,
  mutTai: 0xb87430,
  rChan: [2.1, 3, 1],
  than: { hong: 4, lung: 3.5, nguc: 4.5, co: 3.7, gay: 2.6 },
  dau: { to: 1.1, taiCao: 6.2, taiRong: 2.7, mom: 5.8 },
  // vầng đuôi: từ dựng đứng tới rủ ngang, vẽ đuôi trên trước
  duoi: Array.from({ length: SO }, (_, i) => ({
    len: 2.15 - i * 0.29,
    dai: 4.1 - Math.abs(i - 4) * 0.1,
    cong: 0.04,
    r: 0.62,
    toi: 0.22 - i * 0.025,
    lech: i * 0.7,
    vay: 0.06,
  })),
  bong: 14.6,
  xepDuoi: 0.05,
  soDo: {
    co_the: 1.05,
    haToiDa: 9,
    dat: 41.4,
    hong: [21, 27.6],
    vai: [30.6, 26.6],
    dui: [6, 5.8],
    tay: [6, 5.8],
    ban: [4.2, 2.6],
    co: [7.4, 1],
    chan: [32, 19.6, 29, 22.8],
    saiDi: 6.8,
    saiChay: 11.6,
    nhac: 3.4,
    danh(k, chan) {
      return [
        { x: -0.8, y: 0.8, co_: -0.1, tai: 0.2, den: 0.4, chan: chan([0, 0, 0, 0]) },
        {
          x: -1.6,
          y: 1.4,
          co: -0.4,
          co_: -0.2,
          tai: 0.4,
          mat: 0,
          den: 1,
          chan: chan([0, 0, 0, 0]),
        },
        {
          x: -1.8,
          y: 0.6,
          nghieng: 0.08,
          co_: 0,
          ham: 0.4,
          tai: 0.6,
          den: 1,
          tia: 0.5,
          chan: chan([1.4, 0, 0, 0], [6, 0, 0, 0], [-0.8, 0, 0, 0]),
        },
        {
          x: -1.8,
          y: 0.6,
          nghieng: 0.08,
          co_: 0,
          ham: 0.5,
          tai: 0.7,
          den: 1,
          tia: 1,
          chan: chan([1.6, 0, 0, 0], [6.6, 0, 0, 0], [-0.8, 0, 0, 0]),
        },
        { x: -1, y: 0.8, co_: -0.1, tai: 0.4, den: 0.5, tia: 1.5, chan: chan([0.6, 0, 0, 0]) },
        { y: 0.3, tai: 0.1, chan: chan([0, 0, 0, 0]) },
      ][k];
    },
    rieng(k, chan) {
      const m = [0.45, 0.9, 1, 1, 0.9, 0.45][k];
      return {
        ...ngoi(chan, m, 1.1),
        mat: k === 2 || k === 3 ? 0 : 1,
        tho: k === 3 ? 1 : 0,
        den: [0.3, 0.7, 1, 1, 0.7, 0.3][k],
        quang: k > 0 && k < 5 ? 1 : 0,
      };
    },
  },
  lung(v, x) {
    // vòng ngọc đỏ quanh cổ
    const { vai, dau } = x;
    const [cx, cy] = [vai[0] * 0.45 + dau[0] * 0.55 - 0.4, vai[1] * 0.45 + dau[1] * 0.55 + 0.6];
    const g = Math.atan2(dau[1] - vai[1], dau[0] - vai[0]) + Math.PI / 2;
    for (let i = -3; i <= 3; i++)
      hat(
        v,
        cx + Math.cos(g) * i,
        cy + Math.sin(g) * i + (3 - Math.abs(i)) * 0.35,
        i % 2 ? 0xffd860 : 0xd83028,
        1,
        true,
      );
  },
  sau(v, x, D, k, id, chop) {
    const { p } = x;
    v.px(...D(0.4, -2.4).map(Math.floor), 0xe83c28);
    v.px(...D(0.8, -1.6).map(Math.floor), 0xe83c28);
    if (p.nam > 0.5) return;
    const a = phaCua(id, k);
    for (const [i, c] of chop.entries()) {
      const [px, py] = c.chop;
      // đèn sáng luân phiên; `den` = mức sáng chung
      const sang = Math.max(p.den ?? 0, 0.5 + 0.5 * Math.cos(a - (i / SO) * Math.PI * 2) - 0.25);
      if (sang < 0.3) continue;
      hat(v, px, py, SANG[2], 1, true);
      for (const [m, n] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ]) {
        hat(v, px + m, py + n, SANG[1], 1, true);
        if (sang > 0.65) hat(v, px + m * 2, py + n * 2, SANG[0], sang * 0.8);
      }
      if (p.tia) {
        // tia sáng uốn từ chóp đuôi hội về trước mặt
        // đầu tia nằm trên vòng cung: dừng cùng một cột thì nhìn như bị cắt ở mép khung
        const [dx, dy] = [45.8 - ((i - 4.4) / 4.4) ** 2 * 7, 7 + i * 3.8];
        const [t0, t1] = p.tia > 1 ? [0.55, 1] : [0, p.tia];
        for (let j = 0; j <= 46; j++) {
          const t = j / 46;
          if (t < t0 || t > t1) continue;
          const qx = px + (dx - px) * t;
          const qy = py + (dy - py) * t * t - Math.sin(t * Math.PI) * (3.4 - i * 0.3);
          if (qy < 1.5) continue;
          hat(
            v,
            qx,
            qy,
            SANG[t > t1 - 0.2 ? 2 : (i + j) % 3 ? 1 : 0],
            p.tia > 1 ? 0.5 : 0.95,
            t > 0.7,
          );
        }
      }
    }
    if (p.quang)
      for (let i = 0; i < 9; i++) {
        const t = (bam(i, 121) + a / (Math.PI * 2)) % 1;
        hat(v, 5 + bam(i, 122) * 38, 38 - t * 34, SANG[i % 2 ? 1 : 2], Math.sin(t * Math.PI));
      }
  },
};

export const CUU_VI_THIEN_HO = {
  ma: "Q-54",
  w: 48,
  h: 48,
  rieng: "Thắp chín đèn",
  chu_thich:
    "Cửu Vĩ Thiên Hồ 48x48, 39 khung: thở, đi, chạy, chín tia sáng từ chóp đuôi, trúng đòn, chết, ngồi toạ thắp đủ chín đèn; thiên hồ vàng nhạt, chín đuôi xoè, chóp sáng luân phiên, vòng ngọc đỏ",
  ngay: "2026-12-24",
  soDo: loai.soDo,
  ve: (id, k) => veCao(loai, id, k),
};
