// U Lĩnh Hùng (Q-67, id `hung_u_lanh`), 48x48: gấu xanh xám CAO CẲNG, u vai nhô, dãy phiến băng dọc lưng, vuốt băng dài, dây thề đỏ quấn cổ bay phất phơ.
// Đòn riêng: cào chéo để lại ba vệt băng. Động tác riêng: CẮM VUỐT GỌI BĂNG, gai băng mọc quanh chân.
import { bam, tong } from "../so-sanh-opus-56/net.mjs";
import { lop } from "./bon-chan.mjs";
import { hat } from "./soi.mjs";
import { phaCua } from "./ho-lon.mjs";
import { chom, veGau } from "./gau-lon.mjs";

const BANG = [0x2c6ca8, 0x58a8dc, 0x98d8f8, 0xd8f6ff, 0xffffff];
const DAY = [0x5c1018, 0x8c1c24, 0xc02c34, 0xe85850];
const loai = {
  R: [0x141a28, 0x243044, 0x3a4a62, 0x566a84, 0x7a90a8, 0xa4b8cc],
  S: [0x5c5450, 0x94887c, 0xc8b8a4, 0xe8dccc],
  vien: 0x0a0e18,
  mat: 0x60e8ff,
  mat2: 0xd0faff,
  mauVuot: 0xb8ecff,
  chum: 5,
  rChan: [3.2, 3.8, 2.1],
  than: { hong: 5.4, lung: 5.2, nguc: 6.2, u: 4.4, uCao: 3, co: 4.6, gay: 4, bung: 3.4 },
  dau: { to: 0.94, tai: 1.7 },
  bong: 15.4,
  soDo: {
    co_the: 1.1,
    haToiDa: 9.6,
    haThem: 1,
    dauSan: 35.4,
    dat: 41,
    hong: [15.4, 27],
    vai: [28.4, 23.6],
    dui: [6.2, 5.6],
    tay: [7.4, 6.4],
    ban: [3.2, 2.6],
    co: [7, 0.16],
    chan: [30.4, 13.8, 26.2, 17.6],
    saiDi: 7.2,
    saiChay: 11.4,
    nhac: 3,
    danh(k, chan) {
      return [
        { x: -1.4, y: 1.8, co: -0.8, co_: -0.2, tai: 0.5, chan: chan([0, 0, 0, 0]) },
        chom(chan, 0.7, [-3, 19], [0, 6], { ham: 0.5, vuot: 2, tai: 0.8 }),
        chom(chan, 0.8, [3, 25], [1, 7], { ham: 1, vuot: 2, tai: 1, x: -1.6 }),
        {
          x: 0.6,
          y: 1.2,
          nghieng: 0,
          co: 0.6,
          co_: -0.1,
          ham: 1,
          tai: 1,
          vuot: 2,
          cao: 1,
          chan: chan([8.6, -1.4, 1, 0], [8, 0.4, 0, 0], [0.5, 0.5, 0, 0]),
        },
        {
          x: 0.4,
          y: 1.8,
          nghieng: -0.08,
          co_: -0.2,
          ham: 0.6,
          tai: 0.8,
          vuot: 1,
          cao: 2,
          chan: chan([4, -0.6, 0.6, 0], [1, 0, 0, 0], [0.3, 0, 0, 0]),
        },
        { x: 0.2, y: 0.8, co_: -0.08, tai: 0.3, cao: 3, chan: chan([1, 0, 0, 0]) },
      ][k];
    },
    rieng(k, chan) {
      if (k === 0) return chom(chan, 0.5, [1, 12], [1, 11], { ham: 0.4, vuot: 1, vuotXa: 1 });
      const m = [0, 0.5, 1, 1, 0.8, 0.3][k];
      return {
        x: -0.6,
        y: [0, 3.4, 3, 2.6, 2, 0.8][k],
        nghieng: [0, -0.2, -0.14, -0.1, -0.08, -0.02][k],
        gu: 0.8,
        co_: [0, -0.1, 0.2, 0.42, 0.4, 0.1][k],
        dau: [0, -0.1, 0.1, 0.16, 0.14, 0][k],
        ham: [0, 0.4, 0.9, 1, 1, 0.2][k],
        tai: [0, 1, 1, 1, 0.8, 0.3][k],
        gai: m,
        chan: chan([2, 0, 1.4, 0]),
      };
    },
  },
  lung(v, x, k, id) {
    const { p } = x;
    const nam = p.nam ?? 0;
    // phiến băng nhọn dọc lưng, phiến giữa cao nhất
    for (let i = 0; i < 6; i++) {
      const u = -4 + i * 2.9;
      const r = x.day(u) - (u < 0 ? (u * u) / 10 : 0);
      const cao = ([2.6, 3.8, 5.2, 4.6, 5.6, 3.6][i] + (p.gai ?? 0) * 1.6) * (1 - nam * 0.4);
      const dinh = x.T(u - 1.8, -r - cao);
      v.da([x.T(u - 1.5, -r + 1), dinh, x.T(u + 1.7, -r + 0.8)], (a) =>
        a + 0.5 < dinh[0] + 1 ? BANG[3] : BANG[1 + (i % 2)],
      );
      v.px(...dinh.map(Math.floor), BANG[4]);
    }
    // dây thề đỏ: vòng qua cổ, hai đuôi dây bay ra sau theo pha
    const a = phaCua(id, k);
    const [cx, cy] = [(x.vai[0] + x.dau[0]) / 2 + 0.4, (x.vai[1] + x.dau[1]) / 2 + 0.6];
    const bay = id === "chay" ? 1.6 : id === "di" ? 1 : 0.7;
    const roi = nam ? 3 : 0;
    lop(v, (t) => {
      for (const [h, dai] of [
        [0, 5],
        [1, 4],
      ]) {
        const dot = [[cx - 1, cy - 3]];
        for (let i = 1; i <= dai; i++)
          dot.push([
            cx - 1 - i * 2,
            Math.min(
              39,
              cy - 3 + h * i * 0.9 + Math.sin(a - i * 0.9 + h) * bay + i * 0.2 + (roi * i) / 3,
            ),
          ]);
        t.khoi(
          dot.slice(1).map((q, i) => [...dot[i], 1.1, ...q, 0.9]),
          (m, n, s) => tong(DAY, s * 0.8),
          { dinh: 0.3, day: 1.4 },
        );
      }
      t.khoi(
        [[cx - 1.4, cy - 4, 1.4, cx + 0.4, cy + 4.4, 1.5]],
        (m, n, s) => ((m + n) % 3 ? tong(DAY, s * 0.8) : DAY[0]),
        { dinh: 0.3, day: 1.6 },
      );
    });
  },
  sau(v, x) {
    const { p } = x;
    if (p.cao && p.cao < 3)
      // ba vệt cào băng cong trước mặt
      for (const j of [0, 1, 2])
        for (let i = 0; i < 40; i++) {
          const g = -1.35 + i * 0.048;
          const r = 11.6 + j * 3.4;
          const [a, b] = [26 + Math.cos(g) * r + p.cao, 27 + Math.sin(g) * r];
          const day = i > 9 && i < 31;
          hat(v, a, b, day ? 0xffffff : BANG[2], p.cao === 1 ? 1 : 0.55, true);
        }
    if (p.cao)
      for (let i = 0; i < 9; i++)
        hat(
          v,
          36 + bam(i, 87) * 10,
          14 + bam(i, 88) * 20 + p.cao * 2,
          BANG[2 + (i % 3)],
          1.1 - p.cao * 0.25,
        );
    if (p.gai)
      // gai băng mọc từ đất quanh hai bàn tay
      [
        [36, 6, 1],
        [39.4, 10, 1],
        [43, 7, 1],
        [23, 6, -1],
        [9, 6, -1],
        [5, 9, -1],
      ].forEach(([cx, cao, h], i) => {
        const c = cao * p.gai * (0.85 + (i % 2) * 0.15);
        for (let y = 0; y < c; y++) {
          const r = 0.4 + (y / cao) * 2.6;
          for (let m = -Math.floor(r); m <= Math.floor(r); m++)
            hat(
              v,
              cx + m + (1 - y / c) * h * 1.6,
              41.4 - c + y,
              m === Math.floor(r) && m ? BANG[0] : m < 0 ? BANG[3] : BANG[2],
              1,
              h > 0,
            );
        }
      });
  },
};

export const U_LINH_HUNG = {
  ma: "Q-67",
  w: 48,
  h: 48,
  rieng: "Cắm vuốt gọi băng",
  chu_thich:
    "U Lĩnh Hùng 48x48, 39 khung: thở, đi, chạy, cào ba vệt băng, trúng đòn, chết, cắm vuốt gọi gai băng; gấu xanh xám cao cẳng, phiến băng dọc lưng, dây thề đỏ quấn cổ",
  ngay: "2026-12-24",
  soDo: loai.soDo,
  ve: (id, k) => veGau(loai, id, k),
};
