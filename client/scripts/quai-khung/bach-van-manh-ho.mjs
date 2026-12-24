// Bạch Văn Mãnh Hổ (Q-72), 48x48: hổ trắng ĐỒ SỘ như trâu, u vai cao, bờm má dày thành vành, vằn thưa bản to, một vằn ngang giữa trán, đuôi ngắn mập.
// Đòn riêng: chồm giậm nứt đất. Động tác riêng: RUNG MÌNH xù bờm, đá vụn nảy lên.
import { bam, tong } from "../so-sanh-opus-56/net.mjs";
import { hat } from "./soi.mjs";
import { phaCua, veHoLon } from "./ho-lon.mjs";

const DA = [0x4a4238, 0x84786a, 0xbcb09c];
const loai = {
  R: [0x58586c, 0x8c8ca0, 0xbcbcca, 0xe0e0e8, 0xf6f6fa, 0xffffff],
  V: [0x0e0e18, 0x1a1a2a, 0x2c2e44, 0x484c66],
  B: [0x9890a0, 0xccc4cc, 0xf0eaec, 0xffffff],
  vien: 0x12121c,
  mat: 0x50c0ff,
  mui: 0xe88890,
  longTai: 0xdcb8c0,
  rChan: [3.8, 4.2, 2.1],
  khoangChan: 3,
  than: { hong: 6, lung: 6, nguc: 7, u: 6, uCao: 3.4, co: 6, gay: 5, bung: 4.4 },
  van: { buoc: 4.6, rong: 0.4, sau: [4, 1.4], xien: 1 },
  dau: {
    to: 1.12,
    tai: 1.7,
    ma: 4,
    mau(m, w, s) {
      if (w > -3 && w < -1.7 && m > -3 && m < 2.4) return tong(loai.V, s * 0.7); // một vằn ngang đậm giữa trán
      if (w <= -1.7) return tong(loai.R, s * 0.78 + 0.06);
    },
  },
  duoi: { dot: 4, dai: 2.3, goc: 1.1, r: 2, cong: [0.1, -0.2, -0.5] },
  bong: 17.4,
  soDo: {
    co_the: 1.2,
    haToiDa: 9,
    dauSan: 34.6,
    dat: 41,
    hong: [16.4, 26.6],
    vai: [29.4, 24.4],
    dui: [6, 5.4],
    tay: [6.8, 6],
    ban: [3.4, 2.6],
    co: [7, 0.02],
    chan: [31.4, 15, 27.2, 18.8],
    saiDi: 6.6,
    saiChay: 11,
    nhac: 2.4,
    danh(k, chan) {
      return [
        { x: -1, y: 1.4, co: -0.6, co_: 0.1, ham: 0.2, tai: 0.4, chan: chan([0, 0, 0, 0]) },
        {
          x: -3,
          y: 0.4,
          nghieng: 0.42,
          co: -0.6,
          co_: 0,
          ham: 0.6,
          tai: 0.8,
          duoi: 0.3,
          chan: chan([0, 1.4, -1, 1.6], [12, 0, 10.6, 0], [-0.6, 0, -0.5, 0]),
        },
        {
          x: -2.8,
          y: 0,
          nghieng: 0.52,
          co_: 0.06,
          ham: 1,
          tai: 1,
          duoi: 0.4,
          chan: chan([1.4, 1.6, 0, 1.8], [15, 0, 13.6, 0], [-0.9, 0, -0.8, 0]),
        },
        {
          x: -0.8,
          y: 3,
          nghieng: -0.14,
          co: 0.4,
          co_: 0.02,
          ham: 1,
          tai: 1,
          nut: 1,
          chan: chan([1.8, 0, 1, 0.2]),
        },
        {
          x: -0.6,
          y: 2.4,
          nghieng: -0.1,
          co_: 0.02,
          ham: 0.6,
          tai: 0.8,
          nut: 2,
          chan: chan([1.6, 0, 0.8, 0]),
        },
        { y: 0.9, tai: 0.3, chan: chan([0.4, 0, 0, 0]) },
      ][k];
    },
    rieng(k, chan) {
      const lac = [0, -0.8, 0.9, -0.9, 0.8, 0][k];
      return {
        x: lac * 0.9 - 0.6,
        y: [0.8, 1.6, 1, 1.2, 1, 0.6][k],
        nghieng: lac * 0.03,
        co_: [0, -0.1, 0.16, 0.06, 0.16, 0.04][k],
        dau: lac * 0.14,
        ham: [0, 0.2, 0.9, 1, 0.8, 0.2][k],
        tai: [0.2, 0.7, 1, 1, 0.8, 0.2][k],
        mat: k === 1 || k === 3 ? 0 : 1,
        duoi: lac * 0.4,
        xu: [0.2, 0.7, 1, 1, 0.8, 0.3][k],
        da: 1,
        chan: chan([0, 0, 0, 0]),
      };
    },
  },
  trenDau(v, x, D, k) {
    // vành bờm má: lông nhọn toả sau má xuống ức, xù lên khi gầm
    const { p } = x;
    const xu = (p.xu ?? p.tai * 0.4) * (1 - (p.nam ?? 0));
    for (let i = 0; i < 7; i++) {
      const g = 2.0 + i * 0.36; // từ dưới cằm vòng ra sau gáy
      const r = 6 + xu * 1.8 + (i % 2) * 1 + (p.xu ? ((i + k) % 2) * 0.6 : 0);
      const san = ([a, b]) => [a, Math.min(39.4, b)];
      const c = (q, rr) => san(D(-0.8 + Math.cos(q) * rr, 0.6 + Math.sin(q) * rr));
      v.da(
        [c(g - 0.26, 3.6), c(g + 0.05, r), c(g + 0.28, 3.6)],
        i % 3 === 1 ? loai.V[2] : loai.R[i % 2 ? 3 : 4],
      );
    }
  },
  sau(v, x, D, k, id) {
    const { p } = x;
    if (p.nut) {
      // đất nứt hai phía và mảnh đá văng
      for (const [h, gx] of [
        [1, 34],
        [-1, 27],
      ])
        for (let i = 0; i < 7 + p.nut * 3; i++) {
          const y = 42 + Math.floor(bam(i, 95) * 2);
          hat(v, gx + h * i, y, 0x2a2018, 1, true);
          if (i % 3 === 1 && y === 42) hat(v, gx + h * i, y + 1, 0x2a2018, 1, true);
        }
      for (let i = 0; i < 16; i++) {
        // mảnh đá bật lên ở hai bên chân trước
        const phai = i % 3 > 0;
        const a = (phai ? 37 : 24) + (phai ? 1 : -1) * bam(i, 96) * (4 + p.nut * 2);
        const b = 41 - bam(i, 97) * (p.nut === 1 ? 8 : 14);
        hat(v, a, b, DA[i % 3], 1, true);
        hat(v, a + 1, b, DA[(i + 1) % 3], 1, true);
        if (i % 2) hat(v, a, b + 1, DA[0], 1, true);
      }
    }
    if (p.da) {
      // đá vụn nảy quanh chân theo pha khép kín
      const a = phaCua(id, k);
      for (let i = 0; i < 10; i++) {
        const nay = Math.abs(Math.sin(a / 2 + i * 0.9)) * (3 + bam(i, 98) * 6);
        const px = 3 + bam(i, 99) * 42;
        hat(v, px, 41 - nay, DA[i % 3], 1);
        hat(v, px + 1, 41 - nay, DA[(i + 1) % 3], 1);
      }
    }
  },
};

export const BACH_VAN_MANH_HO = {
  ma: "Q-72",
  w: 48,
  h: 48,
  rieng: "Rung mình xù bờm",
  chu_thich:
    "Bạch Văn Mãnh Hổ 48x48, 39 khung: thở, đi, chạy, chồm giậm nứt đất, trúng đòn, chết, rung mình xù bờm; hổ trắng đồ sộ, u vai cao, vành bờm má, một vằn ngang giữa trán",
  ngay: "2026-12-24",
  soDo: loai.soDo,
  ve: (id, k) => veHoLon(loai, id, k),
};
