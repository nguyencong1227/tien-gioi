// Xích Diễm Lang (Q-16), 48x44: sói lửa vạm vỡ, bờm và đuôi LÀ LỬA cháy lay từng khung, chân than hồng nứt sáng, ức vàng.
// Đòn riêng: đớp phụt lửa. Động tác riêng: BÙNG LỬA, thu mình rồi vòng lửa toả sát đất.
import { bam } from "../so-sanh-opus-56/net.mjs";
import { hat, veSoi } from "./soi.mjs";
import { DONG_TAC } from "./dong-tac.mjs";

const LUA = [0xb82810, 0xf0601c, 0xffac30, 0xffee90];
const pha = (id, k) => (k / DONG_TAC.find((d) => d.id === id).khung) * Math.PI * 2;
/** Một lưỡi lửa gốc (x, y) cao `h`, ngả về sau `nga`: ba lớp đỏ, cam, vàng. */
function luoi(v, x, y, h, nga, rong, de) {
  for (let j = 0; j <= h * 1.6; j++) {
    const t = j / (h * 1.6);
    const r = rong * (1 - t) ** 0.7 * (0.7 + 0.5 * Math.sin(Math.min(1, t * 2.4) * Math.PI));
    const cx = x - nga * t * t - t * 0.6;
    for (let d = -r; d <= r; d += 0.5) {
      const q = Math.abs(d) / (r + 0.01) + t * 0.7;
      hat(v, cx + d, y - t * h, LUA[q < 0.45 ? 3 : q < 0.85 ? 2 : q < 1.25 ? 1 : 0], 1, de);
    }
  }
}
const loai = {
  R: [0x2c100c, 0x601c14, 0x9c3018, 0xd05224, 0xf08a40, 0xffd48a],
  vien: 0x1a0806,
  mat: 0xfff060,
  hong: 0xffa030,
  trongTai: 0xffb060,
  lungSam: 0.2,
  bungSang: 0.28,
  maSang: 0.26,
  tat: -0.3, // chân than đen
  rChan: [2.7, 3.5, 1.2],
  than: [4.9, 4.4, 5.6, 4.8, 3.6],
  dau: { so: 3.6, mom: 6, taiCao: 3.8, taiRong: 2.4 },
  duoi: { goc: -0.1, dai: [3.2, 3, 2.4], cong: -0.35, r: [1.7, 2, 1.6, 0.6] },
  mauDuoi: (d) => d * 0.3,
  soDo: {
    co_the: 1.1,
    haToiDa: 8,
    dat: 37.6,
    hong: [17, 24.2],
    vai: [29.2, 23.8],
    dui: [5.8, 5.4],
    tay: [5.4, 5.2],
    ban: [4, 2.6],
    co: [7.4, 0.8],
    chan: [30.8, 15.4, 27.4, 18.8],
    saiDi: 7.4,
    saiChay: 12.4,
    nhac: 2.8,
    danh(k, chan) {
      return [
        {
          x: -1,
          y: 1.4,
          nghieng: 0.02,
          co: -0.8,
          co_: 0,
          dau: 0.1,
          ham: 0.2,
          tai: 0.6,
          chan: chan([0, 0, 0, 0]),
        },
        {
          x: -2,
          y: 1,
          nghieng: 0.14,
          co: -1,
          co_: 0.16,
          dau: 0.16,
          ham: 0.5,
          tai: 1,
          lua: 0.7,
          chan: chan([-0.6, 0.4, -0.4, 0.4]),
        },
        {
          x: -3,
          y: 0.8,
          nghieng: -0.02,
          co: 0.2,
          co_: -0.4,
          dau: 0,
          ham: 1,
          tai: 1,
          lua: 1,
          phut: 0.6,
          chan: chan([2.4, -1, 1.2, -0.6]),
        },
        {
          x: -3.8,
          y: 1.2,
          nghieng: -0.04,
          co: 0,
          co_: -0.44,
          dau: 0,
          ham: 1,
          tai: 1,
          lua: 1,
          phut: 1,
          chan: chan([2.4, -1.2, 1.2, -0.8]),
        },
        {
          x: -0.6,
          y: 1.6,
          nghieng: -0.06,
          co_: -0.3,
          ham: 0.4,
          tai: 0.8,
          lua: 0.5,
          chan: chan([1.2, 0, 0.6, 0]),
        },
        { y: 0.6, co_: -0.06, tai: 0.4, chan: chan([0.4, 0, 0, 0]) },
      ][k];
    },
    rieng(k, chan) {
      return [
        { y: 1.6, co: -0.6, gu: 0.6, co_: -0.3, tai: 0.6, lua: 0.2, chan: chan([0, 0.4, 0, 0.4]) },
        {
          y: 3.4,
          co: -1.4,
          gu: 1.6,
          co_: -0.6,
          dau: -0.1,
          tai: 1,
          lua: -0.4,
          mat: 0,
          chan: chan([-1, 1, -0.8, 1]),
        },
        {
          y: 0.2,
          nghieng: 0.08,
          co: 0.6,
          co_: 0.1,
          dau: 0.2,
          ham: 1,
          tai: 1,
          lua: 1.2,
          vong: 0.45,
          chan: chan([1, -0.6, 0.6, -0.4]),
        },
        {
          y: 0,
          nghieng: 0.1,
          co: 0.8,
          co_: 0.14,
          dau: 0.24,
          ham: 1,
          tai: 1,
          lua: 1.6,
          vong: 0.8,
          chan: chan([1, -0.8, 0.6, -0.6]),
        },
        {
          y: 0.4,
          nghieng: 0.06,
          co: 0.4,
          co_: 0.04,
          dau: 0.1,
          ham: 0.5,
          tai: 0.8,
          lua: 1,
          vong: 1,
          chan: chan([0.8, -0.4, 0.4, 0]),
        },
        { y: 0.5, co_: -0.06, tai: 0.4, lua: 0.3, chan: chan([0.2, 0, 0, 0]) },
      ][k];
    },
  },
  lung(v, x, song, k, id) {
    const { p } = x;
    const a = pha(id, k);
    const m = Math.max(0.3, 1 + (p.lua ?? 0) * 0.42 + p.tai * 0.12) * (1 - (p.nam ?? 0) * 0.72);
    for (let i = 0; i < 7; i++) {
      const s = song(0.4 + i * 0.1);
      const h = (3.4 + (i % 2) * 1.7 + Math.sin(a + i * 2.2) * 1.1 + i * 0.24) * m;
      luoi(v, s.x, s.y + 1.4, Math.min(h, s.y - 1.2), 2.2 + Math.sin(a + i) * 0.8, 1.7, true);
    }
  },
  sau(v, x, D, k, id, dot) {
    const { p } = x;
    const a = pha(id, k);
    const m = (1 + (p.lua ?? 0) * 0.3) * (1 - (p.nam ?? 0) * 0.7);
    // ngọn lửa cuối đuôi
    const c = dot.at(-1);
    for (let i = 0; i < 3; i++) {
      const g = dot[1 + i];
      luoi(
        v,
        Math.max(4, g[0]),
        g[1] + 0.6,
        Math.min((3 + i * 0.8 + Math.sin(a + i * 2) * 0.9) * m, g[1] - 1.4),
        1 + Math.cos(a + i) * 0.7,
        1.5,
        true,
      );
    }
    // vết nứt than hồng ở cẳng chân gần
    for (const q of [x.chan[0], x.chan[1]]) {
      const [mx, my] = [(q.gap[0] + q.co[0]) / 2, (q.gap[1] + q.co[1]) / 2];
      hat(v, mx, my, LUA[2], 1, true);
      hat(v, (mx + q.co[0]) / 2, (my + q.co[1]) / 2 + 0.6, LUA[1], 1, true);
    }
    // tàn lửa bay lên
    if (!p.nam)
      for (let i = 0; i < 4; i++) {
        const t = (bam(i, 51) + k / DONG_TAC.find((d) => d.id === id).khung) % 1;
        hat(v, 6 + bam(i, 52) * 24 - t * 3, 20 - t * 17, LUA[t < 0.5 ? 3 : 1], 1 - t * 0.6);
      }
    if (p.phut) {
      const [mx, my] = D(6.8, 1.8);
      for (let i = 0; i < 260; i++) {
        const t = bam(i, 53) * p.phut;
        const py = my + t * 8 + (bam(i, 54, k) - 0.5) * (1.6 + t * 11);
        const q = Math.abs(py - my - t * 8) / (1 + t * 5) + t * 0.6;
        if (py < 38.4) hat(v, mx + t * 12, py, LUA[q < 0.4 ? 3 : q < 0.8 ? 2 : 1], 0.95);
      }
    }
    if (p.vong) {
      // vòng lửa ê líp sát đất toả từ chân
      const rx = 7 + p.vong * 14;
      for (let i = 0; i < 64; i++) {
        const g = (i / 64) * Math.PI * 2;
        const [px, py] = [23.4 + Math.cos(g) * rx, 35.9 + Math.sin(g) * rx * 0.13];
        luoi(
          v,
          px,
          py,
          1.4 + bam(i, 55, k) * 4.4 * (1.25 - p.vong * 0.7),
          0,
          0.8,
          Math.sin(g) > 0.1,
        );
      }
    }
    if (p.nam > 0.5)
      for (let i = 0; i < 3; i++) hat(v, c[0] + 6 + i * 7, 24 - i - k * 1.4, 0x9a8a84, 0.55); // khói tàn
  },
};

export const XICH_DIEM_LANG = {
  ma: "Q-16",
  w: 48,
  h: 44,
  rieng: "Bùng lửa",
  chu_thich:
    "Xích Diễm Lang 48x44, 39 khung: thở, đi, chạy, đớp phụt lửa, trúng đòn, chết (lửa tắt dần), bùng vòng lửa; bờm và đuôi là lửa cháy lay, chân than hồng",
  ngay: "2026-12-24",
  soDo: loai.soDo,
  ve: (id, k) => veSoi(loai, id, k),
};
