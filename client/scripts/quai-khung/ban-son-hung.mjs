// Bàn Sơn Hùng (Q-64), 48x48: gấu nâu vai rộng CÕNG TẢNG ĐÁ phủ rêu trên lưng, chân trước to như cột.
// Đòn riêng: chồm dậy nhấc đá qua đầu rồi giáng xuống. Động tác riêng: TUNG ĐÁ đứng hai chân cử tảng đá.
import { bam, tong } from "../so-sanh-opus-56/net.mjs";
import { hat } from "./soi.mjs";
import { chom, veGau } from "./gau-lon.mjs";

const DA = [0x30323a, 0x4c5058, 0x6c727a, 0x8e969c, 0xb4bcc0];
const REU = [0x2c4818, 0x467024, 0x6a9c34, 0x98c850];
/** Hai bàn tay đỡ dưới tảng đá đang ở `da`: đổi vị trí tuyệt đối ra độ lệch so với chỗ chân nghỉ. */
const nhac = (chan, m, da, them = {}) =>
  chom(chan, m, [da[0] + 4.4 - 31, 41 - da[1] - 4.6], [da[0] - 3.4 - 26.4, 41 - da[1] - 5], {
    da,
    chan: chan(
      [da[0] + 4.4 - 31, 1.4 * m, da[0] - 3.4 - 26.4, 1.6 * m],
      [36.4 - da[1], 0, 36 - da[1], 0],
      [-1.5, 0, -1.6, 0],
    ),
    ...them,
  });
const loai = {
  R: [0x24140e, 0x3e2618, 0x5e3c24, 0x805634, 0xa4764c, 0xc89c6c],
  S: [0x745038, 0xa87c58, 0xd4ac80, 0xf0d0a4],
  vien: 0x140a08,
  mat: 0xffc030,
  tayTruocDau: true,
  rChan: [4.4, 3.9, 2.9],
  than: { hong: 6.4, lung: 6.4, nguc: 7.4, u: 5.4, uCao: 1.4, co: 5.8, gay: 4.8, bung: 4.6 },
  dau: { to: 0.98, tai: 1.7 },
  mauThan(u, w, s, x) {
    if (w > 1 && Math.hypot(u - x.dai, w - 5) < 4) return tong(loai.R, s * 0.7 + 0.24); // ngực nâu nhạt
  },
  bong: 16.6,
  soDo: {
    co_the: 1.1,
    haToiDa: 8,
    dauSan: 35.4,
    dat: 41,
    hong: [16.4, 30],
    vai: [28.6, 26.6],
    dui: [5.2, 4.8],
    tay: [6, 5.4],
    ban: [2.8, 2.6],
    co: [6.8, 0.02],
    chan: [31, 15, 26.4, 18.6],
    saiDi: 5.6,
    saiChay: 9.2,
    nhac: 2.2,
    danh(k, chan) {
      return [
        { x: -1.4, y: 1.8, gu: 1, co_: -0.2, tai: 0.4, chan: chan([0, 0, 0, 0]) },
        nhac(chan, 0.9, [24, 10.4], { ham: 0.5 }),
        nhac(chan, 1.1, [29, 7.8], { ham: 1, tai: 1 }),
        {
          x: 0.4,
          y: 1.4,
          nghieng: -0.06,
          co: 0.6,
          co_: 0.04,
          ham: 1,
          tai: 1,
          da: [38.6, 34.6],
          dap: 1,
          chan: chan([3.4, -0.6, 6, 0], [11, 0, 11, 0], [-0.6, 0, -0.6, 0]),
        },
        {
          x: 0.2,
          y: 1.8,
          co_: 0,
          ham: 0.5,
          tai: 0.8,
          da: [38.6, 35.4],
          dap: 2,
          chan: chan([3.4, -0.4, 6, 0], [10, 0, 10, 0], [-0.4, 0, -0.4, 0]),
        },
        nhac(chan, 0.7, [24, 11.4]),
      ][k];
    },
    rieng(k, chan) {
      if (k === 0) return { y: 2, gu: 1, co_: -0.2, roi: k, chan: chan([0, 0, 0, 0]) };
      const len = [0, 0.4, 1, 0.3, 1, 0][k];
      return nhac(chan, [0, 1, 1.2, 1.05, 1.2, 0.8][k], [25.4 + len * 1.4, 11.2 - len * 3.4], {
        y: [0, 0.6, -0.4, 0.8, -0.4, 1.4][k],
        ham: [0, 0.4, 1, 0.4, 1, 0.2][k],
        mat: k === 3 ? 0 : 1,
        roi: k,
      });
    },
  },
  truocVien(v, x, D, k, id) {
    // tảng đá: mặc định nằm trên lưng, `da` = vị trí tuyệt đối khi đang nhấc
    const { p } = x;
    const nam = p.nam ?? 0;
    let [cx, cy] = p.da ?? x.T(x.dai * 0.42, -x.day(5) - 3.6);
    if (!p.da && nam) [cx, cy] = [cx - nam * 3, Math.min(36, cy + 1.6)];
    if (id === "chet" && k > 2) [cx, cy] = [10, 35.6]; // đá lăn khỏi lưng, nằm sau mông
    const goc = p.da ? 0.1 : -p.nghieng;
    const [c, s0] = [Math.cos(goc), Math.sin(goc)];
    const P = (a, b) => [cx + a * c - b * s0, cy + a * s0 + b * c];
    v.khoi(
      [
        [...P(-4.4, 0.8), 3.6, ...P(4, 1), 3.4],
        [...P(-1.4, -1.6), 4.2, ...P(2.6, -1.2), 3.6],
      ],
      (a, b, s) => {
        const dx = a + 0.5 - cx;
        const dy = b + 0.5 - cy;
        const m = dx * c + dy * s0;
        const w = -dx * s0 + dy * c;
        const vet = Math.abs(m - 1.6 + Math.sin(w * 0.9) * 1.1) < 0.55 && w > -3.4;
        if (w < -2.6 + Math.sin(m * 1.3) * 1.1)
          return tong(REU, s * 0.76 + bam(Math.floor(m + 20), Math.floor(w + 20), 5) * 0.2);
        if (vet) return DA[0];
        // mặt đá bẹt: chia mảng thay vì vê tròn
        return tong(DA, s * 0.72 + (Math.floor((m + w * 0.6 + 20) / 3) % 2 ? 0.06 : -0.08));
      },
      { dinh: 0.5, day: 3.4 },
    );
    // rêu rủ xuống
    for (const [a, n] of [
      [-5, 2],
      [-2, 3],
      [4, 2],
    ])
      for (let i = 0; i < n; i++) v.px(...P(a, -1.6 + i).map(Math.floor), REU[2 - (i > 1 ? 1 : 0)]);
    if (p.da && !p.dap) {
      // ngón tay bấu mép dưới tảng đá
      for (const a of [-3.4, -2, 3, 4.4]) v.px(...P(a, 3.4).map(Math.floor), 0xf4e8cc);
    }
  },
  sau(v, x) {
    const { p } = x;
    if (p.dap)
      for (let i = 0; i < 18; i++) {
        const h = i % 2 ? 1 : -1;
        const a = 38 + h * (4 + bam(i, 81) * 6 * p.dap);
        const b = 41.4 - bam(i, 82) * (p.dap === 1 ? 7 : 12);
        hat(v, a, b, DA[2 + (i % 3)], 1, i % 3 === 0);
        if (i % 2) hat(v, a + 1, b, DA[1], 1);
      }
    if (p.dap) for (let i = 0; i < 16; i++) hat(v, 30 + i, 42 + (i % 3 === 1), 0x241c14, 1, true);
    if (p.roi !== undefined)
      for (let i = 0; i < 6; i++) {
        const t = (p.roi / 6 + i / 6) % 1;
        hat(v, 15 + bam(i, 83) * 20, 14 + t * 26, DA[3 - (i % 2)], 1, i % 2 === 0);
      }
  },
};

export const BAN_SON_HUNG = {
  ma: "Q-64",
  w: 48,
  h: 48,
  rieng: "Cử đá",
  chu_thich:
    "Bàn Sơn Hùng 48x48, 39 khung: thở, đi, chạy, nhấc đá qua đầu giáng xuống, trúng đòn, chết đá lăn khỏi lưng, đứng cử đá; gấu nâu cõng tảng đá phủ rêu, tay to như cột",
  ngay: "2026-12-24",
  soDo: loai.soDo,
  ve: (id, k) => veGau(loai, id, k),
};
