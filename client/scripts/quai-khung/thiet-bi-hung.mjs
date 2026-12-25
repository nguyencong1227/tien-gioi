// Thiết Bì Hùng (Q-63), 48x48: gấu xám chân ngắn, lưng da sắt bốn lớp xếp như ngói có đinh tán, trán bọc tấm sắt, mắt đỏ, bước nặng.
// Đòn riêng: cúi trán HÚC tới, toé lửa. Động tác riêng: DỰNG GIÁP, từng lớp sắt bật lên theo sóng.
import { bam, tong } from "../so-sanh-opus-56/net.mjs";
import { hat } from "./soi.mjs";
import { veGau } from "./gau-lon.mjs";

const SAT = [0x20262e, 0x3a444e, 0x586470, 0x788692, 0xa2b0ba, 0xdce8ee];
const LUA = [0xffffff, 0xffe070, 0xff9430];
const LOP = 4;
const BUOC = 5;
const U0 = -6;
const loai = {
  R: [0x24222a, 0x3a383e, 0x545054, 0x726c6c, 0x948c86, 0xb8b0a4],
  S: [0x5c4438, 0x92705a, 0xc4a080, 0xe4c8a4],
  vien: 0x101218,
  mat: 0xff3c28,
  mat2: 0xff8060,
  rChan: [3.6, 4.1, 2.7],
  than: { hong: 7.2, lung: 7, nguc: 7, u: 5.4, uCao: 1.8, co: 5.6, gay: 4.8, bung: 4.6 },
  dau: {
    to: 1,
    tai: 1.6,
    mau(m, w, s) {
      if (w < -1.6 && m > -1.8) return tong(SAT, s * 0.8 + (w > -2.4 ? -0.24 : 0.04)); // tấm sắt trán
    },
  },
  mauThan(u, w, s) {
    if (w > 1.8 || u < U0 || u > U0 + LOP * BUOC) return;
    const t = (u - U0) / BUOC;
    const f = t - Math.floor(t);
    if (w > 0.8) return SAT[0]; // mép dưới của tấm
    if (f < 0.2) return SAT[0]; // khe giữa hai lớp
    if (Math.abs(w + 1) < 0.6 && f > 0.55 && f < 0.75) return SAT[5]; // đinh tán
    return tong(SAT, s * 0.72 + (f < 0.45 ? 0.1 : -0.04));
  },
  bong: 16.6,
  soDo: {
    co_the: 1.1,
    haToiDa: 7.2,
    dauSan: 35.4,
    dat: 41,
    hong: [16.6, 28.6],
    vai: [28.8, 28],
    dui: [5, 4.6],
    tay: [5, 4.6],
    ban: [2.6, 2.4],
    co: [7, 0.06],
    chan: [30.6, 15, 26.6, 19],
    saiDi: 5.4,
    saiChay: 9.4,
    nhac: 2,
    danh(k, chan) {
      return [
        { x: -1.6, y: 1, co: -0.8, co_: -0.2, dau: -0.2, tai: 0.6, chan: chan([0, 0, 0, 0]) },
        {
          x: -2.6,
          y: 2.2,
          co: -1.4,
          gu: 1,
          co_: -0.5,
          dau: -0.36,
          tai: 1,
          dung: 0.5,
          bui: 1,
          chan: chan([-0.6, 0.6, -0.6, 0.6]),
        },
        {
          x: 0.8,
          y: 1,
          nghieng: -0.06,
          co: 1,
          co_: -0.44,
          dau: -0.3,
          tai: 1,
          gio: 1,
          chan: chan([3, -2.4, 1.6, -1.6], [2.4, 0, 0, 0], [-0.4, 0.5, 0, 0.4]),
        },
        {
          x: 1.8,
          y: 0.6,
          nghieng: -0.04,
          co: 1.2,
          co_: -0.28,
          dau: -0.26,
          tai: 1,
          mat: 0,
          hut: 1,
          dung: 0.3,
          chan: chan([2.4, -3, 1.6, -2.2], [0, 0.5, 0, 0], [0, 0.7, 0, 0.5]),
        },
        {
          x: 0.6,
          y: 0.8,
          nghieng: 0.06,
          co_: 0.1,
          dau: 0.1,
          ham: 0.7,
          tai: 0.7,
          hut: 2,
          chan: chan([1.6, -0.6, 0.8, -0.6]),
        },
        { x: 0.2, y: 0.4, co_: -0.06, tai: 0.3, chan: chan([0.4, 0, 0, 0]) },
      ][k];
    },
    rieng(k, chan) {
      return {
        y: [0.6, 1.4, 1.2, 1, 0.8, 0.3][k],
        gu: [0.4, 1.2, 1, 0.8, 0.6, 0.2][k],
        co_: [-0.1, -0.24, -0.1, 0.04, 0.1, 0][k],
        ham: [0, 0, 0.4, 0.9, 1, 0.2][k],
        tai: [0.3, 1, 1, 1, 0.8, 0.3][k],
        song: k,
        chan: chan([0, 0, 0, 0]),
      };
    },
  },
  lung(v, x) {
    // mép ngói sắt nhô khỏi sống lưng; `dung` / `song` bật tấm lên
    const { p } = x;
    const nam = p.nam ?? 0;
    for (let i = 0; i < LOP; i++) {
      const u = U0 + i * BUOC + 1;
      if (u > x.dai + 3) continue;
      const mo =
        p.song === undefined
          ? (p.dung ?? 0)
          : Math.max(0, 1 - Math.abs(p.song * 0.95 - 0.5 - i) / 1.4);
      const r = x.day(u) - (u < 0 ? (u * u) / 13 : 0);
      const cao = 1 + mo * 4.4 * (1 - nam);
      v.da(
        [
          x.T(u - 0.6, -r + 2.4),
          x.T(u - 1.4 - mo * 0.6, -r - cao),
          x.T(u + 1.4, -r - cao * 0.7),
          x.T(u + 4, -r + 1.4),
        ],
        (a) => (a < x.T(u, -r)[0] ? SAT[4] : SAT[mo > 0.5 ? 4 : 3]),
      );
      if (mo > 0.5) v.net([x.T(u - 0.2, -r + 1), x.T(u + 3.6, -r + 1.6)], 0xffa040); // ánh lửa trong khe
    }
  },
  sau(v, x, D, k) {
    const { p } = x;
    if (p.song !== undefined && k > 0 && k < 5) {
      const [a, b] = x.T(U0 + (p.song * 0.95 - 0.1) * BUOC, -x.day(4) - 4);
      for (let i = 0; i < 9; i++)
        hat(v, a + (bam(i, k, 3) - 0.5) * 12, b - bam(i, k, 4) * 6 + 1, LUA[i % 3], 1, true);
    }
    if (p.gio)
      for (let i = 0; i < 5; i++)
        for (let j = 0; j < 5 + (i % 2) * 3; j++)
          hat(v, 1 + j, 20 + i * 4, 0xe8f0f4, 0.6 - j * 0.06);
    if (p.hut) {
      const [cx, cy] = D(5.4, -2.6);
      for (let i = 0; i < 18; i++) {
        const g = -1.9 + (i / 17) * 3.4;
        const r = p.hut * 2 + bam(i, 71) * 4 * p.hut;
        hat(v, cx + Math.cos(g) * r, cy + Math.sin(g) * r, LUA[i % 3], p.hut === 1 ? 1 : 0.7, true);
      }
      if (p.hut === 1)
        for (const [a, b] of [
          [0, 0],
          [1, 0],
          [-1, 0],
          [0, 1],
          [0, -1],
          [2, 0],
          [0, -2],
          [0, 2],
        ])
          hat(v, cx + 1 + a, cy + b, 0xffffff, 1, true);
    }
    if (p.bui)
      for (let i = 0; i < 6; i++)
        hat(v, 3 + bam(i, 73) * 8, 41 - bam(i, 74) * 4, i % 2 ? 0xb8a888 : 0x8c7c64, 0.9);
  },
};

export const THIET_BI_HUNG = {
  ma: "Q-63",
  w: 48,
  h: 48,
  rieng: "Dựng giáp",
  chu_thich:
    "Thiết Bì Hùng 48x48, 39 khung: thở, đi, chạy, cúi trán húc toé lửa, trúng đòn, chết, dựng giáp theo sóng; gấu xám lưng da sắt bốn lớp có đinh tán, trán bọc sắt, mắt đỏ",
  ngay: "2026-12-24",
  dinh: { dung: 0.36, nam: 0.5 },
  soDo: loai.soDo,
  ve: (id, k) => veGau(loai, id, k),
};
