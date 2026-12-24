// Cổ Chiến Khôi Binh (Q-38), 44x54: lính KHÔI LỖI giáp xám bạc, mũ khối có mào, mắt vàng, lõi vàng giữa ngực, kiếm ngắn + khiên; bước cứng như máy.
// Đánh: khiên che, bổ kiếm từ trên xuống. Động tác riêng: THIẾT BÍCH, cắm khiên quỳ thủ, màn chắn vàng loé lên.
import { tong } from "../so-sanh-opus-56/net.mjs";
import { lop } from "./bon-chan.mjs";
import { haiChan, haiTay, xuongVien } from "./xuong-vien.mjs";
import { theMoi, veNguoi, vetCao } from "./xuong-nguoi.mjs";
import { giapVai, matLua, veKhien, veKiem, soDoNga } from "./giap.mjs";

const BAC = [0x1c1e24, 0x363a44, 0x565c68, 0x7c8390, 0xa4abb6, 0xccd2da, 0xf2f5f8];
const VANG = [0x7a4c10, 0xc88c24, 0xf6cc58, 0xfff4c0];
const KIEM = { sat: [0x5c6470, 0x9aa4b0, 0xc8d2dc, 0xffffff], chan: [0x3a2c20, 0xc88c24] };
const NGA = [0, 0, 1, 2, 3, 3]; // dời ra trước khi ngã
const SO_DO = {
  rong: 44,
  dat: 47,
  hong: [17.4, 34.4],
  than: 1.56,
  dai: 9.2,
  co: [7.2, 0],
  dui: [5.8, 6.2],
  tay: [5.6, 5.8],
  chanX: [15.4, 20.4],
  tayV: [
    [1.6, 9.4],
    [9, 4.6],
  ],
  r: { hong: 4.8, bung: 4.6, vai: 5.4, so: 5, tay: 2.1, chan: 2.6 },
  saiDi: 6.8,
  saiChay: 10,
  truDi: 0.64,
  truChay: 0.46,
  nhac: 3,
  ngua: true,
  dong: {
    // máy: thở là rung nhẹ đầu và lõi sáng lên, không phập phồng ngực
    tho: (k) => ({ tho: 0, y: 0, than: 0, dau: [0, 0, 0.08, 0.08][k], mat: 1, vk: 2.45 }),
    di: (k, t) => ({
      tay: haiTay([1 + 2.6 * Math.cos(t * 2 * Math.PI), 9], [9, 4.6]),
      vk: 2.45 - 0.12 * Math.cos(t * 2 * Math.PI),
      dau: 0,
    }),
    chay: (k, t) => ({
      than: -0.2,
      tay: haiTay([-4 + 3 * Math.cos(t * 2 * Math.PI), 7], [10, 3]),
      vk: 2.8,
    }),
    danh: (k) =>
      [
        { x: -0.6, y: 0.8, tay: haiTay([-1, 7], [10, 3]), vk: -1.3 },
        {
          x: -2.4,
          y: 2,
          than: 0.14,
          chan: haiChan([-2.4, 1.6]),
          tay: haiTay([-5, -8.6], [9.6, 3]),
          vk: -2.1,
        },
        {
          x: -2,
          y: 0.6,
          than: 0,
          chan: haiChan([-3, 3.6]),
          tay: haiTay([4, -8.6], [5, 6]),
          vk: -1.1,
        },
        {
          x: -2.4,
          y: 2.4,
          than: -0.34,
          dau: 0.06,
          chan: haiChan([-4, 6]),
          tay: haiTay([9, 3.4], [-1, 8]),
          vk: 0.3,
        },
        {
          x: -2.4,
          y: 3,
          than: -0.38,
          dau: 0.02,
          chan: haiChan([-4, 6]),
          tay: haiTay([7.6, 8], [0, 8]),
          vk: 0.7,
        },
        { x: -0.6, y: 1, than: -0.1, chan: haiChan([-1, 2]), tay: haiTay([1, 9], [8, 5]), vk: 1.5 },
      ][k],
    rieng: (k) =>
      [
        { y: 1.4, tay: haiTay([0, 9], [10.4, 1]), vk: 2.5 },
        {
          y: 5,
          than: -0.1,
          chan: haiChan([-3.4, 2]),
          tay: haiTay([-2, 8], [10.6, 2]),
          vk: 2.5,
          man: 0.35,
        },
        {
          y: 6.4,
          than: -0.14,
          dau: -0.1,
          chan: haiChan([-3.6, 2]),
          tay: haiTay([-3, 7], [10.8, 2]),
          vk: 2.5,
          man: 0.8,
        },
        {
          y: 6.4,
          than: -0.14,
          dau: 0,
          chan: haiChan([-3.6, 2]),
          tay: haiTay([-3, 7.4], [10.8, 2]),
          vk: 2.5,
          man: 1,
        },
        {
          y: 5.6,
          than: -0.1,
          dau: 0.04,
          chan: haiChan([-3.2, 2]),
          tay: haiTay([-2, 8], [10.6, 2]),
          vk: 2.5,
          man: 0.55,
        },
        { y: 1.6, tay: haiTay([1, 9], [9.6, 3.4]), vk: 2.5 },
      ][k],
  },
};
const VE = {
  w: 44,
  h: 54,
  soDo: SO_DO,
  R: BAC,
  D: [0x14161c, 0x24272f, 0x3a3e48, 0x5a606c, 0x7c8390],
  quan: [0x24272f, 0x3a3e48, 0x565c68, 0x7c8390, 0xa4abb6],
  giay: BAC,
  vay: { toi: 0.05, r: [5, 3.2], gau: VANG },
  cheMat: true,
  mat: VANG[2],
  vien: 0x0a0b10,
  mauThan(u, w, s) {
    // tấm ngực liền, khe ngang ở eo, đinh tán
    if (Math.abs(u + 1.8) < 0.5 || Math.abs(u + 4.2) < 0.5) return BAC[0];
    return tong(BAC, s * 0.95 + (u > 1 ? 0.05 : -0.04));
  },
  trenThan(v, x, k, id) {
    const tat = id === "chet" && k > 2;
    const sang = id === "rieng" || (id === "tho" && k > 1);
    for (const [u, w, c] of [
      [2, 1.6, sang ? 0xffffff : VANG[3]],
      [2, 2.6, VANG[2]],
      [1, 1.6, VANG[2]],
      [1, 2.6, VANG[1]],
      [3, 1.8, VANG[1]],
      [2, 0.6, VANG[1]],
      [1.4, 3.6, VANG[0]],
    ])
      v.px(...x.T(u, w), tat ? BAC[1] : c);
    // khiên ở tay xa, che trước thân
    if (id !== "chet" || k < 3) {
      const [a, b] = x.chan[2].ban;
      this.khien(v, [Math.min(a, 37), b]);
    }
  },
  khien(v, c, a = 4.4, b = 8) {
    veKhien(v, c, a, b, BAC, VANG[1], SO_DO.dat, (u, w) =>
      Math.abs(u) + Math.abs(w) * 1.6 < 0.36 ? VANG[2] : Math.abs(u) < 0.14 ? BAC[2] : null,
    );
  },
  trenDau(v, x, D, r) {
    // mũ khối vuông: hai tấm má, khe mắt đen, mào giữa
    lop(
      v,
      (t) => {
        t.da(
          [
            D(-r * 0.96, -r * 1.04),
            D(r * 0.86, -r * 1.04),
            D(r * 1.04, -r * 0.1),
            D(r * 0.8, r * 0.98),
            D(-r * 0.9, r * 0.98),
          ],
          (a, b) => {
            const [o, q] = x.dau;
            return tong(BAC, 0.66 - (a - o) * 0.035 - (b - q) * 0.05);
          },
        );
        t.da(
          [D(-r * 0.7, -r * 1), D(-r * 0.4, -r * 1.66), D(r * 0.5, -r * 1.4), D(r * 0.6, -r * 1)],
          VANG[1],
        );
        t.net([D(-r * 0.4, -r * 1.6), D(r * 0.46, -r * 1.36)], VANG[2]);
      },
      { dam: 0.4 },
    );
    v.da(
      [D(-r * 0.3, -r * 0.3), D(r * 1.04, -r * 0.3), D(r * 1, r * 0.3), D(-r * 0.3, r * 0.3)],
      0x08080c,
    );
    v.net([D(r * 0.4, r * 0.4), D(r * 0.4, r * 0.9)], BAC[1]);
    v.px(...D(-r * 0.66, r * 0.6), BAC[6]);
    v.px(...D(-r * 0.66, -r * 0.7), BAC[6]);
  },
  cam(v, x, k, id) {
    const g = x.chan[0].ban;
    if (id === "chet" && k > 2) {
      veKiem(v, [24, SO_DO.dat - 0.6], 0.02, 14, 1.2, SO_DO.dat, KIEM);
      this.khien(v, [36.4, SO_DO.dat - 2], 5, 2.4);
    } else {
      const goc = x.p.vk ?? (id === "chet" ? [-1.6, -1.2, -0.6][k] : [2.9, 2.7, 2.5][k]);
      veKiem(v, g, goc, 15, 1.4, SO_DO.dat, KIEM);
      v.khoi([[...g, 1.8]], (a, b, s) => tong(BAC, s * 0.9), { dinh: 0.4, day: 1.6 });
    }
    giapVai(v, x, BAC, 3.3, VANG[1], SO_DO.dat);
  },
  sau(v, x, D, k, id) {
    const tat = id === "chet" ? k : 0;
    if (tat < 3)
      matLua(
        v,
        D,
        SO_DO.r.so,
        [VANG[1], tat === 2 ? VANG[0] : VANG[2], tat === 2 ? VANG[1] : VANG[3]],
        { chay: 0 },
      );
    const [a, b] = x.chan[0].ban;
    if (id === "danh" && k === 3)
      vetCao(v, [a - 8, b - 1], 17, -1.2, 0.3, [VANG[1], 0xffffff], 3.4);
    if (id === "chet" && k > 0 && k < 5)
      // tia lửa ở khớp gãy
      for (let i = 0; i < 6; i++) {
        const g = i * 1.1 + k;
        const [m, n] = [x.vai[0] + Math.cos(g) * (3 + i), x.vai[1] + Math.sin(g) * (2 + i)];
        if (m > 2 && m < v.w - 3 && n > 2 && n < SO_DO.dat) v.px(m, n, VANG[2 + (i % 2)]);
      }
    if (x.p.man) {
      // màn chắn vàng: cung trước khiên + khung lục giác thưa
      const [cx, cy] = [x.hong[0] + 4, SO_DO.dat - 13];
      for (let i = 0; i <= 60; i++) {
        const g = -1.45 + (i / 60) * 2.75;
        for (const [r, m, d] of [
          [19, VANG[3], 0.95],
          [18, VANG[2], 0.7],
          [15, VANG[1], (i >> 2) % 3 === 0 ? 0.7 : 0],
        ]) {
          const [p, q] = [cx + Math.cos(g) * r * 0.94, cy + Math.sin(g) * r];
          if (d && p < v.w - 2 && q > 2 && q <= SO_DO.dat) v.phu(p, q, m, d * x.p.man);
        }
      }
    }
  },
};
export const CO_CHIEN_KHOI_BINH = {
  ma: "Q-38",
  the: theMoi("Q-38", "Cổ Chiến Khôi Binh", 44, 54),
  w: 44,
  h: 54,
  rieng: "Thiết bích",
  chu_thich:
    "Cổ Chiến Khôi Binh 44x54, 39 khung: đứng gác, đi tuần cứng như máy, chạy che khiên, bổ kiếm, trúng đòn, chết đổ tắt lõi, quỳ cắm khiên dựng màn chắn; giáp bạc, mũ khối, mắt vàng",
  ngay: "2026-12-24",
  soDo: SO_DO,
  xuong: (id, k) => xuongVien(id, k, soDoNga(SO_DO, id, k, NGA)),
  ve: (id, k) => veNguoi({ ...VE, soDo: soDoNga(SO_DO, id, k, NGA) }, id, k),
};
