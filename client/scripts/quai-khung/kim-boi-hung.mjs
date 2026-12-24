// Kim Bối Hùng (Q-65), 48x48: gấu nâu sẫm lưng dựng LÔNG CỨNG VÀNG như nhím, một thanh kiếm gãy còn cắm giữa lưng, đầu chúi thấp.
// Đòn riêng: cúi mình bắn gai vàng tới trước. Động tác riêng: RUNG GAI, ánh kim chạy dọc lưng.
import { bam, tong, tron } from "../so-sanh-opus-56/net.mjs";
import { hat } from "./soi.mjs";
import { phaCua } from "./ho-lon.mjs";
import { veGau } from "./gau-lon.mjs";

const KIM = [0x6c3c0c, 0xa06414, 0xd09424, 0xf0bc3c, 0xffe078, 0xfff8cc];
const loai = {
  R: [0x1c0e0c, 0x321c16, 0x4c2e22, 0x6a4430, 0x8a6044, 0xac8464],
  S: [0x64402c, 0x986c4c, 0xc89c70, 0xe8c898],
  vien: 0x120806,
  mat: 0xffe040,
  rChan: [3.8, 4.1, 2.6],
  than: { hong: 7, lung: 6.8, nguc: 7, u: 5.4, uCao: 2.6, co: 5.4, gay: 4.6, bung: 4.4 },
  dau: { to: 1, tai: 1.7 },
  mauThan(u, w, s) {
    if (w < -2.4 + Math.sin(u * 1.4) * 1.2)
      return tong(KIM, s * 0.6 + bam(Math.floor(u + 30), Math.floor(w + 30), 6) * 0.16);
  },
  bong: 16.4,
  soDo: {
    co_the: 1.1,
    haToiDa: 7.6,
    dauSan: 35.4,
    dat: 41,
    hong: [16.8, 29],
    vai: [28.4, 28.6],
    dui: [5, 4.6],
    tay: [5.2, 4.8],
    ban: [2.6, 2.4],
    co: [7, -0.12],
    chan: [30, 15.4, 26, 19.2],
    saiDi: 5.8,
    saiChay: 9.6,
    nhac: 2.2,
    danh(k, chan) {
      return [
        { x: -1, y: 1, co_: -0.1, tai: 0.5, gai: 0.2, chan: chan([0, 0, 0, 0]) },
        { x: -2, y: 2.4, gu: 1.4, co_: -0.3, tai: 1, gai: 0.7, chan: chan([-0.4, 0.4, -0.4, 0.4]) },
        {
          x: -1.4,
          y: 2.6,
          nghieng: -0.12,
          gu: 1.8,
          co_: -0.3,
          ham: 0.7,
          tai: 1,
          gai: 1,
          ban: 1,
          chan: chan([1, 0.4, 0.6, 0.4]),
        },
        {
          x: -0.4,
          y: 2.2,
          nghieng: -0.18,
          gu: 1.4,
          co_: -0.2,
          ham: 1,
          tai: 1,
          gai: 0.8,
          ban: 2,
          chan: chan([1.4, -0.4, 1, 0]),
        },
        {
          x: -0.6,
          y: 1.4,
          co_: -0.1,
          ham: 0.6,
          tai: 0.8,
          gai: 0.4,
          ban: 3,
          chan: chan([1, 0, 0.6, 0]),
        },
        { y: 0.6, tai: 0.3, gai: 0.1, chan: chan([0.4, 0, 0, 0]) },
      ][k];
    },
    rieng(k, chan) {
      const lac = [0.3, -1, 1, -1, 1, -0.3][k];
      return {
        x: lac * 0.8,
        y: 1 + (k % 2) * 0.5,
        nghieng: lac * 0.025,
        gu: 0.8,
        co_: 0.1 + lac * 0.06,
        dau: lac * 0.12,
        ham: [0, 0.4, 0.8, 1, 0.6, 0.1][k],
        tai: 0.7,
        mat: k === 1 || k === 4 ? 0 : 1,
        gai: [0.3, 0.8, 1, 1, 0.7, 0.2][k],
        rung: lac,
        anh: k,
        chan: chan([0, 0, 0, 0]),
      };
    },
  },
  lung(v, x, k, id) {
    const { p } = x;
    const nam = p.nam ?? 0;
    const dung = p.gai ?? 0;
    const lay = p.rung ?? Math.sin(phaCua(id, k)) * 0.5;
    const kiem = () => {
      // kiếm gãy cắm chéo giữa lưng: lưỡi thép, chắn tay, chuôi quấn đỏ
      const u = 5;
      const w = -x.day(u) + 1;
      const n = (t, d = 0) => x.T(u - 1.6 * t * 0.3 + d, w - t);
      const cao = 1 - nam * 0.62; // lúc gục thanh kiếm lún sâu, chỉ còn chuôi
      for (let i = 0; i < 8; i++) {
        v.px(...n(i * cao).map(Math.floor), 0xe8f2fa);
        v.px(...n(i * cao, 1).map(Math.floor), 0x8494a8);
      }
      for (const d of [-2, -1, 0, 1, 2]) v.px(...n(8 * cao, d).map(Math.floor), 0xc89030);
      for (let i = 9; i < 12; i++) v.px(...n(i * cao).map(Math.floor), i % 2 ? 0xa02828 : 0x5c1414);
    };
    // ba hàng gai, hàng xa sau trước; gai ngả về mông, `gai` dựng thẳng và dài ra
    for (const hang of [0, 1, 2]) {
      if (hang === 2) kiem();
      for (let i = 0; i < 9; i++) {
        const u = -5 + i * 2 + hang * 0.7;
        const r = x.day(u) - (u < 0 ? (u * u) / 12 : 0) - hang * 2.2;
        const dai =
          (3.4 + bam(i, hang, 91) * 2.4 + dung * 1.8 + (i === 4 ? 0.6 : 0)) * (1 - nam * 0.45);
        const nga = (0.9 - dung * 0.7) * dai + lay * (0.4 + bam(i, hang, 92) * 0.5);
        const mau = tong(KIM, 0.32 + hang * 0.16 + bam(i, hang, 93) * 0.24);
        const sang = p.anh !== undefined && Math.abs(u + 5 - p.anh * 4) < 2.4;
        v.da([x.T(u - 1.3, -r + 1.4), x.T(u - nga, -r - dai), x.T(u + 1.3, -r + 1)], (a, b) => {
          const t = Math.hypot(a - x.T(u, -r)[0], b - x.T(u, -r)[1]) / dai;
          if (sang) return t > 0.4 ? 0xffffff : 0xfff4b8;
          return t > 0.7 ? tron(mau, 0xfff4c0, 0.5) : mau;
        });
      }
    }
  },
  sau(v, x, D, k, id) {
    const { p } = x;
    if (p.ban) {
      // loạt gai bay thành nan quạt qua đầu, càng xa càng thưa
      const t = p.ban;
      for (let i = 0; i < 9; i++) {
        const g = -0.62 + i * 0.14;
        const r = [0, 15, 23, 30][t] + bam(i, 94) * 4;
        const [ox, oy] = [22, 20];
        const [bx, by] = [ox + Math.cos(g) * r, oy + Math.sin(g) * r + t * t * 0.6];
        for (let j = 0; j < 5; j++)
          hat(
            v,
            bx - Math.cos(g) * j,
            by - Math.sin(g) * j,
            j === 0 ? 0xffffff : j < 3 ? KIM[4] : KIM[2],
            t === 3 ? 0.7 : 1,
            true,
          );
      }
    }
    if (p.anh !== undefined) {
      const a = phaCua(id, k);
      for (let i = 0; i < 7; i++) {
        const [u, w] = x.T(-6 + i * 3, -13 - Math.sin(a + i * 2) * 2);
        hat(v, u, w, i % 2 ? KIM[4] : 0xffffff, 0.9);
      }
    }
  },
};

export const KIM_BOI_HUNG = {
  ma: "Q-65",
  w: 48,
  h: 48,
  rieng: "Rung gai vàng",
  chu_thich:
    "Kim Bối Hùng 48x48, 39 khung: thở, đi, chạy, cúi mình bắn gai vàng, trúng đòn, chết, rung gai ánh kim chạy dọc lưng; gấu nâu sẫm lưng gai vàng, kiếm gãy còn cắm",
  ngay: "2026-12-24",
  soDo: loai.soDo,
  ve: (id, k) => veGau(loai, id, k),
};
