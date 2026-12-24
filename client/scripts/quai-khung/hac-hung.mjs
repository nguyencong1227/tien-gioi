// Hắc Hùng (Q-62, id `hung_non`), 48x48: gấu đen ĐỨNG HAI CHÂN, tay dài buông trước ngực, yếm trăng khuyết trắng, mắt cam, thở ra khói. Chỉ lúc chạy mới chống bốn chân.
// Đòn riêng: giơ hai tay bổ xuống. Động tác riêng: ĐẤM NGỰC gầm.
import { bam, tong } from "../so-sanh-opus-56/net.mjs";
import { buocChan } from "./dong-tac.mjs";
import { hat } from "./soi.mjs";
import { phaCua } from "./ho-lon.mjs";
import { veGau } from "./gau-lon.mjs";

const TRANG = [0xa89878, 0xdccca4, 0xf8f0d4, 0xffffff];
const vong = (t) => Math.sin(t * Math.PI * 2);
/** Đứng thẳng: tay gần / xa đặt theo [x, độ cao, góc]. */
const dung = (chanSau, tay, xa, them = {}) => ({
  nghieng: 1.12,
  x: -1,
  y: -4.6,
  co: 1,
  co_: -0.34,
  dau: -0.98,
  chan: [
    { x: tay[0], y: tay[1], g: tay[2] ?? 0.5, cham: false },
    chanSau[0],
    { x: xa[0], y: xa[1], g: xa[2] ?? 0.5, cham: false },
    chanSau[1],
  ],
  ...them,
});
const yen = (x, y = 0, g = 0) => ({ x, y, g, cham: y === 0 });

const loai = {
  R: [0x0e0c14, 0x1c1a26, 0x2e2b3a, 0x46424f, 0x666070, 0x8c8494],
  S: [0x6c4c34, 0xa07850, 0xccaa7c, 0xe8d0a4],
  vien: 0x08060c,
  mat: 0xff8c28,
  mat2: 0xffc060,
  chum: 7,
  tayTruocDau: true,
  rChan: [2.9, 4, 2.2],
  than: { hong: 6.6, lung: 6.4, nguc: 6.6, u: 4.4, uCao: 1.6, co: 5, gay: 4.4, bung: 9 },
  dau: { to: 1, tai: 1.9 },
  mauThan(u, w, s, x) {
    // yếm trăng khuyết trên ngực (mặt bụng của thân, sát vai)
    const r = Math.hypot(u - x.dai - 5.4, w - 2);
    if (r > 3.8 && r < 5.6 && u < x.dai + 4 && w > -3) return tong(TRANG, s * 0.7 + 0.25);
  },
  bong: 13,
  soDo: {
    co_the: 1,
    haToiDa: 7.6,
    dat: 41,
    hong: [17.4, 28.4],
    vai: [29, 27.4],
    dui: [5.4, 5],
    tay: [6, 5.6],
    ban: [2.8, 2.4],
    co: [6.4, 0.3],
    chan: [29.6, 17.4, 26.4, 21.4],
    saiDi: 6.4,
    saiChay: 10.4,
    nhac: 2.6,
    tho(k) {
      const t = k / 4;
      return dung([yen(0), yen(0)], [1.6, 14 + vong(t) * 0.7], [4.6, 15 - vong(t) * 0.7], {
        tho: (1 - Math.cos(t * 2 * Math.PI)) / 2,
        y: -4.6 - 0.5 * (1 - Math.cos(t * 2 * Math.PI)) * 0.5,
        khoi: 1,
      });
    },
    di(k) {
      const t = k / 8;
      // hai chân sau bước so le, tay vung ngược chân, thân lắc theo nhịp nặng
      const [a, b] = [0, 0.5].map((f) => buocChan(t - f, 0.62, 6.4, 2.6));
      return dung([a, b], [2 + vong(t) * 2.4, 14 + vong(t)], [4 - vong(t) * 2.4, 14.6 - vong(t)], {
        y: -4.4 + 0.5 * Math.cos(t * 4 * Math.PI),
        nghieng: 1.12 + 0.04 * vong(t),
        dau: -1 + 0.05 * vong(t + 0.2),
        khoi: 1,
      });
    },
    danh(k) {
      return [
        dung([yen(-0.4), yen(0.4)], [1, 17, 0], [3, 17, 0], { y: -3.6, ham: 0.3 }),
        dung([yen(-0.6), yen(0.6)], [0, 27, -1], [4, 27.4, -1], {
          y: -4.8,
          x: -2,
          ham: 0.7,
          vuot: 1,
          vuotXa: 1,
          tai: 0.6,
        }),
        dung([yen(-0.6), yen(1)], [4.4, 28, -0.9], [8, 28, -0.9], {
          y: -5,
          x: -1.6,
          ham: 1,
          vuot: 2,
          vuotXa: 2,
          tai: 1,
        }),
        dung([yen(-1.4), yen(1.6)], [9.6, 8, 0.7], [11, 9.6, 0.6], {
          nghieng: 0.62,
          y: -1.4,
          x: 0.4,
          co_: -0.3,
          dau: -0.5,
          ham: 1,
          vuot: 2,
          vuotXa: 2,
          tai: 1,
          bo: 1,
        }),
        dung([yen(-1), yen(1.4)], [8, 4, 0.5], [9.4, 5, 0.5], {
          nghieng: 0.5,
          y: -0.4,
          x: 0.2,
          co_: -0.3,
          dau: -0.4,
          ham: 0.5,
          tai: 0.7,
          bo: 2,
        }),
        dung([yen(-0.4), yen(0.4)], [4, 11], [6, 12], { nghieng: 0.9, y: -3, dau: -0.8 }),
      ][k];
    },
    trung(k) {
      return [
        dung([yen(-1), yen(0.6)], [4, 18, -0.4], [7, 20, -0.4], {
          nghieng: 1.36,
          x: -3,
          dau: -0.7,
          ham: 0.9,
          mat: 0,
          tai: 1,
        }),
        dung([yen(-2), yen(0.4)], [0, 12], [2, 13], {
          nghieng: 1.2,
          x: -3.4,
          y: -3,
          mat: 0,
          tai: 1,
        }),
        dung([yen(-1), yen(0.2)], [1, 13], [4, 14], { nghieng: 1.12, x: -2, y: -4, tai: 0.5 }),
      ][k];
    },
    chet(k, chan) {
      return [
        dung([yen(-1), yen(1)], [4, 20, -0.5], [7, 21, -0.5], {
          nghieng: 1.32,
          x: -2,
          dau: -0.6,
          ham: 1,
          mat: 0,
          tai: 1,
        }),
        dung([yen(-1.4), yen(1.4)], [2, 9], [5, 9], {
          nghieng: 0.84,
          y: 0,
          x: -1,
          dau: -1.1,
          ham: 0.6,
          mat: 0,
          tai: 1,
        }),
        {
          x: -0.4,
          y: 3.4,
          nghieng: 0.2,
          co_: -0.7,
          dau: -0.2,
          ham: 0.4,
          tai: 1,
          mat: 0,
          chan: chan([3, -1, 1, 0.4], [0, 0, 0, 0], [0, 0.4, 0, 0.3]),
        },
        ...[0.7, 1, 1].map((nam, i) => ({
          x: -2.4,
          y: [6.6, 7.4, 7.8][i],
          co_: [-0.8, -0.94, -1][i],
          dau: [0.2, 0.44, 0.5][i],
          ham: [0.4, 0.2, 0][i],
          tai: 0.8,
          mat: 0,
          nam,
          chan: chan([5, 4, 2, 2], [0, 0, 0, 0], [-1.2, -1.2, -1, -1]),
        })),
      ][k];
    },
    rieng(k) {
      const dap = [0, 1, 0, 1, 0, 0][k];
      const mo = [0, 1, 1, 1, 1, 0][k];
      return dung(
        [yen(-0.8), yen(0.8)],
        mo ? (dap ? [-0.4, 17, 0.9] : [6.4, 19, -0.4]) : [2, 14],
        mo ? (dap ? [9.4, 20, -0.4] : [2.4, 17, 0.9]) : [4.6, 15],
        {
          y: -4.8 + dap * 0.5,
          ham: [0.2, 0.7, 1, 1, 1, 0.4][k],
          dau: [-0.98, -0.9, -0.7, -0.66, -0.7, -0.9][k],
          mat: k === 3 ? 0 : 1,
          tai: 0.5,
          dam: mo ? 1 + dap : 0,
          khoi: 2,
        },
      );
    },
  },
  sau(v, x, D, k, id) {
    const { p } = x;
    const a = phaCua(id, k);
    if (p.khoi) {
      // khói thở phụt khỏi mõm, to dần rồi tan, khép theo pha
      const [mx, my] = D(8, 0.4);
      for (let i = 0; i < 4 * p.khoi; i++) {
        const t = (a / (Math.PI * 2) + i / (4 * p.khoi)) % 1;
        const r = 0.5 + t * 1.6;
        for (let y = -2; y <= 2; y++)
          for (let q = -2; q <= 2; q++)
            if (Math.hypot(q, y) < r)
              hat(
                v,
                mx + t * 6 + q,
                my - t * (3 + (i % 3) * 2) + y,
                0xdfe8ec,
                (1 - t) * 0.6 + 0.08,
              );
      }
    }
    if (p.bo === 1)
      for (let i = 0; i < 34; i++)
        for (const r of [13, 16]) {
          const g = -1.15 + i * 0.052;
          hat(v, 27 + Math.cos(g) * r, 27 + Math.sin(g) * r, r === 16 ? 0xffffff : 0xffc078, 0.9);
        }
    if (p.bo)
      for (let i = 0; i < 9; i++)
        hat(
          v,
          37 + bam(i, 61) * 8,
          41 - bam(i, 62) * 6 * p.bo,
          i % 2 ? 0x8c7c64 : 0xc8b894,
          1 / p.bo,
          true,
        );
    if (p.dam === 2) {
      const [cx, cy] = [x.vai[0] + 5, x.vai[1] + 3];
      for (let i = 0; i < 8; i++) {
        const g = (i / 8) * Math.PI * 2;
        hat(v, cx + Math.cos(g) * 6, cy + Math.sin(g) * 6, 0xffe0a0, 0.9, i % 2 === 0);
      }
    }
  },
};

export const HAC_HUNG = {
  ma: "Q-62",
  w: 48,
  h: 48,
  rieng: "Đấm ngực",
  chu_thich:
    "Hắc Hùng 48x48, 39 khung: thở, đi hai chân, chạy bốn chân, giơ hai tay bổ xuống, trúng đòn, chết, đấm ngực gầm; gấu đen đứng thẳng, yếm trăng khuyết trắng, thở ra khói",
  ngay: "2026-12-24",
  soDo: loai.soDo,
  ve: (id, k) => veGau(loai, id, k),
};
