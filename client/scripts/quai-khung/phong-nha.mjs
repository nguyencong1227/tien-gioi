// Phong Nha (Q-08), 44x44: chim săn nanh thép: lông cánh là những lưỡi dao thép có sống sáng, mỏ quặp, mào gáy nhọn, vuốt vàng.
// Đánh (đứng xa phóng đạn): giương cánh lấy đà rồi quạt mạnh, ba lưỡi lông thép bay ra. Động tác riêng: MÀI NANH, xoè hết hai cánh cho lông thép cọ nhau toé lửa.
import { bam, tong } from "../so-sanh-opus-56/net.mjs";
import { lopNho } from "./xuong-hat.mjs";
import { chanChim, longRung, soKhungChim, veChim, xuongChim } from "./xuong-chim.mjs";
import { vetCao } from "./xuong-nguoi.mjs";

const R = [0x2c3442, 0x4a5566, 0x6e7c90, 0x98a6b6, 0xc2ccd6, 0xe8eef2];
const THEP = [0x3a4658, 0x66788e, 0x9cb0c2, 0xd8e4ec, 0xffffff];
const LUA = [0xf07c2c, 0xffd060, 0xffffff];
const DAT = 38;
const SO_DO = {
  w: 44,
  dat: DAT,
  than: [20, 25.4],
  dai: 5,
  goc: 0.42,
  co: [5.6, 0.86],
  dui: [5.6, 6.4],
  chanX: [20, 23],
  duoi: [10, 0.1],
  mo: 6,
  quap: 2.2,
  maoCao: 5,
  r: { than: 6, nguc: 5.4, co: 3.2, so: 4, dui: 2.8 },
  saiDi: 7,
  saiChay: 12,
  truDi: 0.6,
  truChay: 0.42,
  nhac: 3,
  dong: {
    danh: (k) =>
      [
        { x: -0.6, y: 1, nghieng: 0.05, co_: -0.1, canh: 0.5, xoe: 0.3 },
        {
          x: -2,
          y: 1.8,
          nghieng: 0.24,
          co_: 0,
          dau: -0.1,
          canh: 1.2,
          xoe: 0.7,
          duoi: -0.2,
          chan: chanChim([-1.6, 1]),
        },
        {
          x: -2.4,
          y: 0.6,
          nghieng: 0.36,
          co_: 0.1,
          dau: -0.16,
          mo: 0.5,
          canh: 1.7,
          xoe: 0.9,
          duoi: -0.3,
          chan: chanChim([-1.6, 1]),
        },
        {
          x: 1,
          y: 1.4,
          nghieng: -0.3,
          co_: -0.3,
          dau: 0.3,
          mo: 1,
          canh: -0.5,
          xoe: 0.8,
          duoi: 0.3,
          ban: 1,
          chan: chanChim([-2.4, 2]),
        },
        {
          x: 0.8,
          y: 1.6,
          nghieng: -0.24,
          co_: -0.2,
          dau: 0.2,
          mo: 0.6,
          canh: -0.3,
          xoe: 0.5,
          duoi: 0.2,
          ban: 2,
          chan: chanChim([-2.4, 2]),
        },
        { x: 0, y: 0.6, nghieng: -0.05, canh: 0.1, xoe: 0.2 },
      ][k],
    rieng: (k) => {
      const n = [0.3, 0.7, 1, 0.9, 1, 0.35][k];
      return {
        y: 1 - n,
        nghieng: 0.2 * n,
        dau: 0.16 * n,
        mo: k === 2 || k === 4 ? 0.9 : 0.2,
        canh: 0.5 + n * [1, 1, 1, 0.62, 1.1, 1][k],
        xoe: n * [1, 1, 1, 0.5, 1, 1][k],
        duoi: -0.2 * n,
        mai: k,
      };
    },
  },
};
const VE = {
  w: 44,
  h: 44,
  soDo: SO_DO,
  R,
  bung: [0x7c8a9c, 0xaebac6, 0xd4dce4, 0xf4f6f8],
  mo: [0x9c6418, 0xf0b040],
  mauChan: [0x9c6418, 0xf0b040],
  mat: 0xffd040,
  vien: 0x10141e,
  canh: { n: 6, dai: [10, 18], day: 1.9, buoc: 0.25 },
  // lưỡi dao thép: bản rộng dần rồi vát nhọn ở chót, sống dao sáng trắng
  long(v, S, den, i, toi) {
    const [dx, dy] = [den[0] - S[0], den[1] - S[1]];
    const l = Math.hypot(dx, dy) || 1;
    const [ux, uy] = [dx / l, dy / l];
    const giua = [S[0] + dx * 0.72, S[1] + dy * 0.72];
    lopNho(
      v,
      [
        [...S, 1.3, ...giua, 2],
        [...giua, 1.9, ...den, 0.5],
      ],
      (a, b, s) => {
        const w = (a + 0.5 - S[0]) * uy - (b + 0.5 - S[1]) * ux;
        return tong(
          THEP,
          (Math.abs(w) < 0.55 ? 0.95 : w > 0 ? 0.62 : 0.36) - toi * 1.3 + (s - 0.6) * 0.2,
        );
      },
      { dam: 0.6, day: 1.6, dinh: 0.25 },
    );
  },
  mauThan(u, w, s) {
    if (w > 1 && Math.floor(u * 0.6 + 30) % 2 === 0 && Math.floor(w * 0.8) % 2 === 0)
      return tong(R, s * 0.7); // ngực lốm đốm
    return null;
  },
  trenDau(v, x, D, r) {
    // mào gáy ba lưỡi nhọn, má trắng
    for (const [a, l] of [
      [-0.2, 6.4],
      [0.28, 7.4],
      [0.72, 5.4],
    ]) {
      const G = D(-r * 0.4, -r * 0.5 + a * 3);
      const c = [Math.cos(Math.PI - 0.5 + a + x.gocDau), -Math.sin(Math.PI - 0.5 + a + x.gocDau)];
      v.da(
        [
          [G[0] + c[1] * 1.4, G[1] - c[0] * 1.4],
          [G[0] + c[0] * l, G[1] + c[1] * l],
          [G[0] - c[1] * 1.4, G[1] + c[0] * 1.4],
        ],
        (p, q) => R[(p + q) % 3 ? 2 : 3],
      );
    }
    v.khoi([[...D(r * 0.24, r * 0.46), r * 0.4]], (a, b, s) => tong(VE.bung, s + 0.1), {
      dinh: 0.3,
      day: 1.4,
    });
  },
  sau(v, x, D, k, id) {
    const t = k / soKhungChim(id);
    const { p } = x;
    if (id === "chay" || id === "tho")
      for (let i = 0; i < 3; i++) {
        // vệt gió sau cánh
        const a0 = 2 + ((k * 3 + i * 4) % 6);
        for (let j = 0; j < (id === "chay" ? 7 : 4); j++)
          if (!v.dac(a0 + j, 16 + i * 6)) v.phu(a0 + j, 16 + i * 6, 0xe8f2f6, 0.3 + j * 0.08);
      }
    if (p.ban) {
      if (p.ban === 1) vetCao(v, [22, 24], 19, -0.7, 0.8, [THEP[2], 0xffffff], 3.4);
      for (const i of [-1, 0, 1]) {
        // ba lưỡi lông thép xoè tia
        const a0 = p.ban === 1 ? 32 : 35;
        for (let j = 0; j < 6; j++) {
          const [a, b] = [a0 + j, 25 + i * (p.ban === 1 ? 4 : 6.6) + j * i * 0.3];
          if (a > 41) continue;
          v.phu(a, b, j > 3 ? 0xffffff : THEP[3], 0.96);
          if (j < 4) v.phu(a, b + 1, THEP[1], 0.9);
        }
      }
    }
    if (p.mai === 2 || p.mai === 4)
      for (let i = 0; i < 12; i++) {
        const g = -Math.PI * (0.45 + bam(i, k) * 0.6);
        const r = 7 + bam(i, k, 2) * 11;
        const [a, b] = [18 + Math.cos(g) * r, 22 + Math.sin(g) * r];
        if (a > 1 && b > 1) {
          v.px(a, b, LUA[i % 3]);
          if (i % 3 === 0 && b > 2) v.phu(a, b - 1, LUA[1], 0.8);
        }
      }
    if (id === "trung" || (id === "chet" && k > 0))
      longRung(v, x.tam, id === "chet" ? 7 : 5, t, [THEP[1], THEP[3], 0xffffff], DAT, 14);
  },
};
export const PHONG_NHA = {
  ma: "Q-08",
  w: 44,
  h: 44,
  rieng: "Mài nanh",
  chu_thich:
    "Phong Nha 44x44, 39 khung: gật đầu bước, chạy vỗ cánh, giương cánh rồi quạt ba lưỡi lông thép, trúng đòn rụng lông, chết sấp cánh rũ, xoè cánh mài lông thép toé lửa",
  ngay: "2026-12-24",
  soDo: SO_DO,
  xuong: (id, k) => xuongChim(id, k, SO_DO),
  ve: (id, k) => veChim(VE, id, k),
};
