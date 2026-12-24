// Hồng Diệp Hồ (Q-51), 48x48: cáo ĐỎ lá phong mình dài, chân đen, lá phong cài gáy, một đuôi to chóp trắng rực than hồng.
// Đòn riêng: hất đống lá cháy. Động tác riêng: VÙI MÌNH trong lá phong rồi bật tai nhổm lên.
import { bam } from "../so-sanh-opus-56/net.mjs";
import { hat } from "./soi.mjs";
import { phaCua, veCao } from "./cao-lon.mjs";

const LA = [0x9c2410, 0xd84818, 0xf88828, 0xffc850];
/** Lá phong nhỏ tâm (x, y), `q` 0..3 đổi hướng. */
function la(v, x, y, q, a = 1, de = true) {
  const c = LA[1 + (q % 2)];
  for (const [i, j, m] of [
    [0, 0, LA[3]],
    [1, 0, c],
    [-1, 0, c],
    [0, -1, c],
    [q % 2 ? 1 : -1, -1, LA[2]],
    [q % 2 ? -1 : 1, 1, LA[0]],
  ])
    hat(v, x + i, y + j, m, a, de);
}
const loai = {
  w: 48,
  h: 48,
  R: [0x4c140c, 0x80280f, 0xb84418, 0xdc6426, 0xf48c40, 0xffbc78],
  tat: [0x140c10, 0x241820, 0x3c2a30, 0x54404a],
  yem: [0xc89c84, 0xf4dcc8, 0xffffff],
  chop: [0xd8b4a0, 0xf8e8dc, 0xffffff],
  mucChop: 0.7,
  vien: 0x280a08,
  mat: 0xffd040,
  longTai: 0x301418,
  mutTai: 0x201014,
  rChan: [2.1, 3.2, 1.05],
  than: { hong: 4.4, lung: 3.7, nguc: 4.6, co: 4, gay: 3 },
  dau: { to: 1.2, taiCao: 5.8, taiRong: 2.7, mom: 6.4 },
  duoi: [{ len: 0.3, dai: 4, cong: 0.42, r: 1.36, vay: 0.14 }],
  bong: 14.6,
  soDo: {
    co_the: 1.1,
    dat: 41.4,
    hong: [18.6, 28],
    vai: [29.4, 27.8],
    dui: [6, 5.6],
    tay: [5.6, 5.4],
    ban: [4.2, 2.6],
    co: [7.2, 0.6],
    chan: [31, 17, 27.8, 20.4],
    saiDi: 7.6,
    saiChay: 13,
    nhac: 3,
    danh(k, chan) {
      return [
        { x: -2, y: 1.6, co: -0.6, co_: -0.2, tai: 0.4, dong: 1, chan: chan([0, 0, 0, 0]) },
        {
          x: -4,
          y: 3.4,
          nghieng: -0.16,
          co: -1,
          co_: -0.3,
          tai: 0.8,
          duoi: 0.6,
          dong: 1,
          chan: chan([2, 0, -2, 0]),
        },
        {
          x: -4,
          y: 1.4,
          nghieng: 0.1,
          co: 0.6,
          co_: 0,
          ham: 0.6,
          tai: 1,
          duoi: 0.8,
          tung: 0.4,
          chan: chan([5, -1, 0, 0], [8, 0, 0, 0], [-1, 0, 0, 0]),
        },
        {
          x: -4.4,
          y: 1.2,
          nghieng: 0.08,
          co: 0.6,
          co_: 0,
          ham: 1,
          tai: 1,
          duoi: 0.6,
          tung: 1,
          chan: chan([5, -1, 0, 0], [5, 0, 0, 0], [-0.6, 0, 0, 0]),
        },
        { x: -2.4, y: 1.4, co_: -0.1, ham: 0.2, tai: 0.6, tung: 1.6, chan: chan([1, 0, 0, 0]) },
        { x: -0.6, y: 0.6, tai: 0.2, chan: chan([0.2, 0, 0, 0]) },
      ][k];
    },
    rieng(k, chan) {
      const vui = (m) => ({
        x: -1.4 * m,
        y: 7.6 * m,
        co: 0.6 * m,
        co_: -0.5 * m,
        dau: 0.2 * m,
        tai: 0.9 * m,
        duoi: -0.4 * m,
        dong: m,
        chan: chan([4 * m, 3 * m, 2.6 * m, 2 * m]),
      });
      return [
        vui(0.4),
        { ...vui(0.9), mat: 0 },
        { ...vui(1), mat: 0 },
        { ...vui(1), tai: 0, co_: -0.2, dau: 0 },
        { ...vui(0.55), tai: 0, co_: 0.06, no: 1 },
        { ...vui(0.2), tai: 0.2, no: 0.5 },
      ][k];
    },
  },
  trenDau(v, x, D) {
    la(v, ...D(-3.6, -2.4), 1);
  },
  sau(v, x, D, k, id, chop) {
    const { p } = x;
    const a = phaCua(id, k);
    // tàn lửa bay lên từ đuôi
    if (!p.nam)
      for (let i = 0; i < 6; i++) {
        const t = (bam(i, 114) + a / (Math.PI * 2)) % 1;
        const [cx, cy] = chop[0].than;
        hat(
          v,
          cx - 3 + bam(i, 115) * 12 + Math.sin(t * 6 + i),
          cy - t * 18,
          LA[t < 0.5 ? 3 : 2],
          1 - t * 0.7,
        );
      }
    if (p.dong) {
      // đống lá phong che chân, cao dần theo mức vùi
      for (let i = 0; i < 26; i++) {
        const lop2 = i % 3;
        const px = 4 + ((i * 11.3) % 39);
        const py = 41.6 - lop2 * 2.4 * p.dong - bam(i, 116) * 1.4;
        la(v, px, py, i, 1);
      }
    }
    if (p.tung) {
      const t = p.tung;
      for (let i = 0; i < 15; i++) {
        const g = -0.5 + bam(i, 117) * 1.5;
        const r = 3 + (4 + bam(i, 118) * 8) * t;
        const [px, py] = [33 + Math.cos(g) * r, 36 - Math.sin(g) * r * 1.6 + t * t * 3];
        if (t > 1.2 && i % 2) continue;
        la(v, Math.min(45.5, px), Math.max(3, Math.min(41, py)), i + k, 1, i % 3 > 0);
      }
    }
    if (p.no)
      for (let i = 0; i < 10; i++)
        la(v, 6 + bam(i, 119) * 36, 34 - bam(i, 120) * 22 * p.no, i, 0.95, false);
  },
};

export const HONG_DIEP_HO = {
  ma: "Q-51",
  w: 48,
  h: 48,
  rieng: "Vùi mình trong lá",
  chu_thich:
    "Hồng Diệp Hồ 48x48, 39 khung: thở, đi, chạy, hất lá phong cháy, trúng đòn, chết, vùi mình trong lá rồi nhổm lên; cáo đỏ chân đen, đuôi to chóp trắng vương than hồng, lá phong cài gáy",
  ngay: "2026-12-24",
  soDo: loai.soDo,
  ve: (id, k) => veCao(loai, id, k),
};
