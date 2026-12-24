// Bạch Ngạch Hổ (Q-74), 48x48: hổ xám nâu GẦY lưng võng, vai nhọn, đầu CÚI thấp rón bước, trán TRẮNG có vằn chữ V, mắt lục sáng, đuôi rủ sát đất.
// Đòn riêng: vụt từ bóng tối cắn cổ. Động tác riêng: TAN VÀO BÓNG, chỉ còn trán trắng, đôi mắt và đom đóm.
import { bam, tong } from "../so-sanh-opus-56/net.mjs";
import { hat } from "./soi.mjs";
import { phaCua, veHoLon } from "./ho-lon.mjs";

const DOM = [0x8cc838, 0xe4ff90];
const BONG = [0x14121e, 0x2a2438];
const loai = {
  R: [0x24201e, 0x443c36, 0x6a6056, 0x92867a, 0xb8ac9c, 0xdcd2c2],
  V: [0x0a0a0c, 0x141214, 0x262022, 0x3a3234],
  B: [0x6c6258, 0x9c9084, 0xc8beb0, 0xf0e8dc],
  vien: 0x0c0a0c,
  mat: 0xa8ff50,
  mui: 0xa86c6c,
  longTai: 0xa89890,
  rChan: [2.6, 3.3, 1.5],
  khoangChan: 5,
  than: { hong: 4.6, lung: 4, nguc: 5.2, u: 3.8, uCao: 3.6, co: 4.2, gay: 3.6, bung: 3 },
  van: { buoc: 2.6, rong: 0.42, sau: [3.4, 3, 1], xien: 0.5 },
  dau: {
    to: 0.98,
    tai: 1.8,
    mau(m, w, s) {
      if (w > -0.6 || m < -2.8) return undefined;
      const v = Math.abs(Math.abs(m + 0.2) - (-w - 1) * 0.8); // hai nét chéo gặp nhau giữa trán
      return v < 0.7 && w < -1
        ? tong(loai.V, s * 0.6)
        : tong([0xb0b0b8, 0xe4e4ea, 0xffffff], s + 0.2);
    },
  },
  duoi: { dot: 6, dai: 2.5, goc: 0.9, r: 1.4, cong: [0.3, 0, -0.3, -0.5, -0.4] },
  bong: 15.8,
  soDo: {
    co_the: 1.15,
    haToiDa: 7.4,
    dauSan: 35.6,
    dat: 41,
    hong: [17, 26.4],
    vai: [30.4, 27],
    dui: [6.4, 5.8],
    tay: [6, 5.4],
    ban: [3.8, 2.4],
    co: [6.8, -0.26],
    chan: [32.4, 15.6, 29, 19],
    saiDi: 7,
    saiChay: 13,
    nhac: 3.2,
    danh(k, chan) {
      return [
        { x: -2.6, y: 2.4, co: -1, gu: -0.6, tai: 0.8, toi: 0.5, chan: chan([0, 0, 0, 0]) },
        {
          x: -4,
          y: 3.4,
          co: -1.8,
          gu: 1.2,
          co_: 0.1,
          tai: 1,
          toi: 0.85,
          chan: chan([-1.4, 0.6, -1.4, 0.6]),
        },
        {
          x: 0.4,
          y: 0,
          nghieng: 0.06,
          co: 1.8,
          co_: 0.36,
          ham: 1,
          tai: 1,
          duoi: 0.7,
          vet: 1,
          chan: chan([5, -4.4, 4, -3.4], [5, 2, 4, 1.4], [-0.8, 1, -0.7, 0.9]),
        },
        {
          x: 0.4,
          y: 1.4,
          nghieng: -0.06,
          co: 1.2,
          co_: 0.1,
          ham: 0.1,
          tai: 1,
          duoi: 0.5,
          vet: 2,
          can: 1,
          chan: chan([3.6, -3, 2.4, -2], [0, 1, 0, 0.6], [0, 0.8, 0, 0.7]),
        },
        { x: -0.4, y: 1.8, co_: 0.04, dau: 0.1, ham: 0.3, tai: 0.8, chan: chan([1.6, 0, 0.8, 0]) },
        { x: -0.4, y: 0.8, tai: 0.3, chan: chan([0.4, 0, 0, 0]) },
      ][k];
    },
    rieng(k, chan) {
      const m = [0.2, 0.55, 0.9, 1, 0.7, 0.25][k];
      return {
        x: -0.6 * m,
        y: 2.4 * m,
        gu: -0.8 * m,
        co_: 0.1 * m,
        tai: 0.4 * m,
        mat: k === 3 ? 0 : 1,
        toi: m,
        dom: 1,
        chan: chan([1.2 * m, 0, -0.6 * m, 0.4 * m]),
      };
    },
  },
  sau(v, x, D, k, id) {
    const { p, dau } = x;
    if (p.toi) {
      // thân chìm vào bóng: sẫm dần rồi rách thành khói; trán trắng và mắt giữ sáng
      for (let y = 0; y < v.h; y++)
        for (let a = 0; a < v.w; a++) {
          if (!v.dac(a, y)) continue;
          const g = Math.hypot(a + 0.5 - dau[0] - 1, y + 0.5 - dau[1] + 1);
          if (g < 4.6) continue;
          const c = v.mau(a, y);
          const f = p.toi * Math.min(1, (g - 4.6) / 5);
          const kenh = [16, 8, 0].map((d) => {
            const [m, n] = [(c >> d) & 255, (BONG[(a + y) % 2] >> d) & 255];
            return Math.round(m + (n - m) * f * 0.92) << d;
          });
          v.px(a, y, kenh[0] | kenh[1] | kenh[2]);
          if (bam(a >> 1, y, 88) < (f - 0.45) * 0.9) v.s.set(a, y, BONG[1], 110);
        }
      const a = phaCua(id, k);
      for (let i = 0; i < 22; i++) {
        const g = bam(i, 89) * Math.PI;
        const r = 12 + bam(i, 90) * 8;
        hat(v, 21 + Math.cos(g) * r + Math.sin(a + i), 38 - Math.sin(g) * r, BONG[1], p.toi * 0.6);
      }
    }
    if (p.vet)
      for (let i = 0; i < 5; i++)
        for (let j = 0; j < 9; j++)
          hat(v, 2 + j + bam(i, 93) * 6, 20 + i * 4, BONG[1], 0.2 + j * 0.07);
    if (p.can) {
      const [mx, my] = D(6.6, 2);
      for (let i = 0; i < 5; i++)
        for (const h of [-1, 1]) hat(v, mx - i * 0.4, my + h * (1 + i), DOM[1], 0.95, true);
    }
    if (p.dom) {
      const a = phaCua(id, k);
      for (let i = 0; i < 7; i++) {
        const sang = 0.5 + 0.5 * Math.sin(a + i * 1.7);
        const px = 4 + bam(i, 94) * 39 + Math.cos(a + i) * 1.6;
        const py = 6 + bam(i, 95) * 28 + Math.sin(a + i * 2) * 1.6;
        hat(v, px, py, DOM[1], 0.35 + sang * 0.65, true);
        for (const [m, n] of [
          [1, 0],
          [-1, 0],
          [0, 1],
          [0, -1],
        ])
          hat(v, px + m, py + n, DOM[0], sang * 0.5);
      }
    }
  },
};

export const BACH_NGACH_HO = {
  ma: "Q-74",
  w: 48,
  h: 48,
  rieng: "Tan vào bóng",
  chu_thich:
    "Bạch Ngạch Hổ 48x48, 39 khung: thở, đi, chạy, vụt từ bóng tối cắn cổ, trúng đòn, chết, tan vào bóng giữa đom đóm; hổ xám gầy đầu cúi thấp, trán trắng vằn chữ V, mắt lục",
  ngay: "2026-12-24",
  dinh: { dung: 0.37, nam: 0.5 }, // đầu cúi thấp cả khi đứng
  soDo: loai.soDo,
  ve: (id, k) => veHoLon(loai, id, k),
};
