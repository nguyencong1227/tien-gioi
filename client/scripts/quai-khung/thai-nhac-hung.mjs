// Thái Nhạc Hùng (Q-66), 48x48: gấu như QUẢ NÚI, thân đá xám rộng bè sát đất, rêu phủ lưng, ba cây thông mọc trên sống lưng, mắt lam.
// Đòn riêng: giậm đất, cột đá trồi lên trước mặt. Động tác riêng: NGỦ HOÁ NÚI, phục xuống, chim đậu ngọn thông.
import { bam, tong } from "../so-sanh-opus-56/net.mjs";
import { hat } from "./soi.mjs";
import { phaCua } from "./ho-lon.mjs";
import { chom, veGau } from "./gau-lon.mjs";

const DA = [0x24262a, 0x3a3e40, 0x565a58, 0x767a72, 0x9a9c8e, 0xc0c0ae];
const REU = [0x24401c, 0x3c6428, 0x5e9038, 0x8cbc50];
const THONG = [0x0c2c28, 0x144438, 0x20624a, 0x38845c];
const CAY = [
  [-3.4, 6.4, 0],
  [2.6, 9, 1],
  [8.4, 6.8, 2],
]; // [vị trí dọc lưng, cao, số]
const loai = {
  R: DA,
  S: [0x5c4a3c, 0x8c7458, 0xb89c78, 0xdcc49c],
  vien: 0x0e1012,
  mat: 0x60f0ff,
  mat2: 0x2890b8,
  rChan: [4.2, 4.6, 3.1],
  than: { hong: 7.8, lung: 7.8, nguc: 7.4, u: 5.4, uCao: 1.4, co: 5.8, gay: 4.8, bung: 5 },
  dau: { to: 0.98, tai: 1.5 },
  mauThan(u, w, s) {
    if (w < -4 + Math.sin(u * 1.1) * 1.3)
      return tong(REU, s * 0.66 + bam(Math.floor(u + 30), Math.floor(w + 30), 8) * 0.24);
    // mảng đá phẳng có khe tối
    const m = Math.sin(u * 0.8 + 1) * 1.6 + w;
    if (Math.abs(m - 1.4) < 0.5 && u > -5 && u < 9) return DA[1];
    return undefined;
  },
  bong: 17.6,
  soDo: {
    co_the: 1.1,
    haToiDa: 5.8,
    dauSan: 35.6,
    dat: 41,
    hong: [16.8, 30],
    vai: [28.6, 30],
    dui: [4.6, 4],
    tay: [4.6, 4],
    ban: [2.6, 2.4],
    co: [7.4, -0.02],
    chan: [31, 14.6, 27, 18.8],
    saiDi: 4.8,
    saiChay: 8.2,
    nhac: 1.8,
    danh(k, chan) {
      return [
        { x: -1, y: 1, co_: 0.06, tai: 0.4, chan: chan([0, 0, 0, 0]) },
        chom(chan, 0.5, [0, 9], [0.6, 8], { ham: 0.5, cay: -0.3 }),
        chom(chan, 0.66, [1.4, 13], [1.6, 11], { ham: 1, tai: 1, cay: -0.45 }),
        {
          x: -1.4,
          y: 2.2,
          nghieng: -0.1,
          co_: 0.08,
          ham: 1,
          tai: 1,
          cay: 0.4,
          cot: 1,
          chan: chan([1, 0, 0.6, 0]),
        },
        {
          x: -1.6,
          y: 1.6,
          co_: 0.12,
          ham: 0.7,
          tai: 0.8,
          cay: -0.2,
          cot: 2,
          chan: chan([1, 0, 0.6, 0]),
        },
        { x: -0.8, y: 0.8, co_: 0.02, tai: 0.3, cot: 3, chan: chan([0.4, 0, 0, 0]) },
      ][k];
    },
    rieng(k, chan) {
      const xuong = [0.5, 1, 1, 1, 1, 0.5][k];
      return {
        x: -1 * xuong,
        y: 5.4 * xuong + (k === 2 || k === 3 ? 0.3 : 0),
        tho: [0, 0.2, 0.8, 1, 0.4, 0][k],
        co_: -0.5 * xuong,
        dau: 0.5 * xuong,
        mat: k === 0 || k === 5 ? 1 : 0,
        tai: 0.4 * xuong,
        nam: 0.5 * xuong,
        ngu: 1,
        chim: k,
        cay: Math.sin(k) * 0.05,
        chan: chan([2.6 * xuong, 2 * xuong, 2 * xuong, 1.4 * xuong]),
      };
    },
  },
  truocThan(v, x, k, id) {
    // ba cây thông mọc từ sống lưng, ngọn đưa theo bước; lúc chết đổ rạp về sau
    const { p } = x;
    const nam = p.ngu ? 0 : (p.nam ?? 0);
    const gio = p.cay ?? Math.sin(phaCua(id, k)) * 0.07;
    x.ngon = CAY.map(([u, cao, i]) => {
      const [gx, gy] = x.T(u, -x.day(u) + (u < 0 ? 1.8 : 1));
      const h = -Math.PI / 2 - x.p.nghieng * 0.6 + gio - nam * (1.24 + i * 0.14);
      const c = cao * (1 - nam * 0.2);
      const P = (t, d) => [
        gx + Math.cos(h) * t - Math.sin(h) * d,
        gy + Math.sin(h) * t + Math.cos(h) * d,
      ];
      v.net([P(-2, 0), P(3, 0)], 0x5c3820);
      for (let tang = 0; tang < 3; tang++) {
        const t0 = 1.4 + tang * (c / 3.4);
        const r = 3.4 - tang * 0.8;
        v.da([P(t0, -r), P(t0 + c / 2.1, 0), P(t0, r)], (a, b) => {
          const d = -(a + 0.5 - gx) * Math.sin(h) + (b + 0.5 - gy) * Math.cos(h);
          return THONG[d < -0.6 ? 3 : d < 0.8 ? 2 : 1];
        });
        v.net([P(t0, -r + 0.6), P(t0, r - 0.6)], THONG[0]);
      }
      return P(1.4 + (c / 3.4) * 2 + c / 2.1, 0);
    });
  },
  sau(v, x, D, k) {
    const { p } = x;
    if (p.cot) {
      // ba cột đá nhọn trồi lên trước mặt rồi lún xuống
      const m = [0, 1, 0.8, 0.3][p.cot];
      [
        [36, 7],
        [40.4, 13],
        [44.4, 9],
      ].forEach(([cx, cao], i) => {
        const h = cao * m * (p.cot === 1 && i === 2 ? 0.6 : 1);
        for (let y = 0; y < h; y++) {
          const r = 0.6 + (y / cao) * 2.6;
          for (let a = -Math.floor(r); a <= Math.floor(r); a++)
            hat(
              v,
              cx + a,
              41 - h + y,
              a === Math.floor(r) || y < 1 ? 0x2a1c14 : a < 0 ? 0xc89c6c : 0x8c6440,
              1,
              true,
            );
        }
      });
      for (let i = 0; i < 12; i++)
        hat(
          v,
          34 + bam(i, 85) * 13,
          41 - bam(i, 86) * 8 * p.cot,
          i % 2 ? 0xc8bc9c : DA[2],
          1 / p.cot + 0.1,
        );
      for (let i = 0; i < 14; i++) hat(v, 33 + i, 42, 0x1c1814, 1, true);
    }
    if (p.chim !== undefined) {
      // chim nhỏ sà xuống đậu ngọn thông giữa rồi bay đi; hơi thở bay lên từ mũi
      const [nx, ny] = x.ngon[1];
      const [dx, dy] = [
        [-13, -1],
        [-6, -2],
        [0, 0],
        [0, 0],
        [6, -2],
        [13, -1],
      ][p.chim];
      const [bx, by] = [nx + dx, Math.max(5, ny - 1 + dy)];
      for (const [a, b, m] of [
        [0, 0, 0xf08030],
        [-1, 0, 0x7a4a28],
        [-2, 0, 0x5c3820],
        [1, -1, 0x7a4a28],
        [0, -1, 0x7a4a28],
        [2, -1, 0xffd040],
      ])
        hat(v, bx + a, by + b, m, 1, true);
      if (dx)
        for (const i of [1, 2]) hat(v, bx - 1, by - i - (p.chim % 2 ? 0 : -3), 0x5c3820, 1, true);
      if (!p.mat) {
        const [mx, my] = D(7.4, -0.6);
        for (let i = 0; i < 3; i++)
          hat(v, mx + i + (k % 2), my - 1 - i * 2 - (k % 3), 0xe4f0f4, 0.75 - i * 0.16);
      }
    }
  },
};

export const THAI_NHAC_HUNG = {
  ma: "Q-66",
  w: 48,
  h: 48,
  rieng: "Ngủ hoá núi",
  chu_thich:
    "Thái Nhạc Hùng 48x48, 39 khung: thở, đi, chạy, giậm đất trồi cột đá, trúng đòn, chết thông đổ rạp, ngủ hoá núi có chim đậu; gấu đá xám bè rộng, rêu và ba cây thông trên lưng",
  ngay: "2026-12-24",
  soDo: loai.soDo,
  ve: (id, k) => veGau(loai, id, k),
};
