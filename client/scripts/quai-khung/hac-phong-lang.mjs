// Hắc Phong Lang (Q-14), 48x44: sói gió thấp dài như mũi tên, lông thẫm, BỜM là các dải gió trắng rạp về sau và luôn bay, đuôi dài vuốt nhọn.
// Đòn riêng: lướt chém kèm lưỡi gió. Động tác riêng: HOÁ GIÓ, thân kéo thành tàn ảnh rồi tụ lại.
import { bam, tron } from "../so-sanh-opus-56/net.mjs";
import { hat, veSoi } from "./soi.mjs";
import { DONG_TAC } from "./dong-tac.mjs";

const GIO = [0x6fa8a8, 0xb4dcd8, 0xf2fffc];
const loai = {
  R: [0x12171f, 0x222b36, 0x36434f, 0x52636e, 0x7e9298, 0xb6c6c6],
  vien: 0x080b11,
  mat: 0xb8fff4,
  trongTai: 0x5a7078,
  lungSam: 0.14,
  bungSang: 0.2,
  maSang: 0.2,
  tat: -0.12, // chân SẪM dần xuống bàn
  rChan: [2.2, 3.1, 0.95],
  than: [4.1, 3.4, 5, 4.2, 3.1],
  dau: { so: 3.1, mom: 7.2, taiCao: 3, taiRong: 2.2 },
  duoi: { goc: 0.2, dai: [4, 4, 3.4], cong: -0.1, r: [1.4, 1.9, 1.3, 0.4] },
  mauDuoi: (d) => (d > 0.6 ? 0.34 : 0.04),
  soDo: {
    co_the: 1.05,
    haToiDa: 7.4,
    dat: 37.6,
    hong: [17, 25.2],
    vai: [29.6, 25],
    dui: [5.6, 5.2],
    tay: [5.2, 5],
    ban: [4, 2.6],
    co: [7, 0.42],
    chan: [31, 15.4, 27.8, 18.6],
    saiDi: 8,
    saiChay: 14,
    nhac: 2.4,
    danh(k, chan) {
      return [
        {
          x: -1.6,
          y: 2.6,
          nghieng: 0.04,
          co: -1.2,
          co_: -0.2,
          tai: 0.8,
          duoi: 0.2,
          chan: chan([-0.4, 0.4, -0.4, 0.4]),
        },
        {
          x: -2,
          y: 3.6,
          nghieng: 0.02,
          co: -1.6,
          gu: 1,
          co_: -0.26,
          dau: 0.1,
          ham: 0.2,
          tai: 1,
          duoi: 0.5,
          chan: chan([-0.8, 0.8, -0.8, 0.8]),
        },
        {
          x: 0.4,
          y: 0.8,
          nghieng: 0.04,
          co: 1.4,
          co_: -0.3,
          dau: 0.1,
          ham: 0.8,
          tai: 1,
          duoi: 0.2,
          chem: 1,
          chan: chan([5, -4, 4, -3], [3.4, 1.6, 2.6, 1.2], [-0.5, 1, -0.4, 0.9]),
        },
        {
          x: 0.6,
          y: 1.4,
          nghieng: -0.06,
          co: 1.2,
          co_: -0.34,
          dau: 0,
          ham: 0.4,
          tai: 1,
          duoi: 0.3,
          chem: 2,
          chan: chan([3.4, -3, 2.4, -2], [0.6, 1.8, 0, 1.2], [-0.2, 1, 0, 0.9]),
        },
        {
          x: 0.2,
          y: 2,
          nghieng: -0.08,
          co_: -0.24,
          tai: 0.8,
          duoi: 0.2,
          chan: chan([1.4, 0, 0.6, 0.4]),
        },
        { y: 0.7, co_: -0.08, tai: 0.4, chan: chan([0.4, 0, 0, 0]) },
      ][k];
    },
    rieng(k, chan) {
      return [
        {
          x: -0.8,
          y: 2,
          co: -0.8,
          co_: -0.16,
          tai: 0.7,
          duoi: 0.3,
          tan: 0.1,
          chan: chan([0, 0.4, 0, 0.4]),
        },
        {
          x: 0,
          y: 1.2,
          nghieng: 0.04,
          co: 0.8,
          co_: -0.24,
          tai: 1,
          duoi: 0.2,
          tan: 0.45,
          chan: chan([3, -2, 2, -1.4], [2, 0.6, 1.4, 0], [-0.4, 0.8, -0.3, 0.7]),
        },
        {
          x: 0.6,
          y: 0.4,
          nghieng: 0.04,
          co: 1.4,
          co_: -0.28,
          tai: 1,
          duoi: 0.1,
          tan: 0.85,
          chan: chan([5, -4, 4, -3], [3, 2, 2.4, 1.6], [-0.5, 1, -0.4, 0.9]),
        },
        {
          x: 0.6,
          y: 0.4,
          nghieng: 0.02,
          co: 1.2,
          co_: -0.28,
          tai: 1,
          duoi: 0.2,
          tan: 0.8,
          chan: chan([4, -3, 3, -2], [2, 3, 1.4, 2.4], [-0.4, 1, -0.3, 0.9]),
        },
        {
          x: 0.2,
          y: 1.4,
          nghieng: -0.04,
          co_: -0.2,
          tai: 0.9,
          duoi: 0.2,
          tan: 0.4,
          chan: chan([1.6, -0.4, 0.8, 0]),
        },
        { y: 0.5, co_: -0.04, tai: 0.4, tan: 0.06, chan: chan([0.4, 0, 0, 0]) },
      ][k];
    },
  },
  // bờm: ba dải gió toả quạt rạp về sau, lượn theo pha khép kín của động tác
  lung(v, x, song, k, id) {
    const { p } = x;
    const { khung } = DONG_TAC.find((d) => d.id === id);
    const pha = ((k % khung) / khung) * Math.PI * 2;
    if (p.nam) return;
    for (let i = 0; i < 3; i++) {
      const s = song(1 - i * 0.05);
      const dai = 13 - i * 2 + p.tai * 1.6;
      for (let j = 0; j <= dai * 2; j++) {
        const t = j / (dai * 2);
        // gốc dải nằm trên cổ, chóp rời khỏi lưng: giữa hai dải luôn hở nền
        const px = s.x - t * dai + 1;
        const py =
          s.y + 0.6 + i * 2.2 - t * (3.2 - i * 3.4) + Math.sin(pha + i * 1.7 - t * 3.4) * t * 1.6;
        hat(v, px, py, GIO[t < 0.22 ? 0 : t < 0.55 ? 1 : 2], 1, true);
        if (t < 0.45) hat(v, px, py + 1, GIO[t < 0.3 ? 0 : 1], 1, true);
      }
    }
  },
  sau(v, x, D, k, id) {
    const { p, vai, hong } = x;
    if (p.chem) {
      // lưỡi gió lưỡi liềm trước mặt
      for (let i = 0; i <= 26; i++) {
        const a = -1.15 + (i / 26) * 2.3;
        const r = 9.4 + p.chem;
        for (let d = 0; d < 2.6 * Math.cos(a * 1.2); d += 0.6)
          hat(
            v,
            35 + Math.cos(a) * (r - d),
            vai[1] + 1 + Math.sin(a) * (r + 1),
            GIO[d < 0.7 ? 2 : 1],
            p.chem === 1 ? 0.95 : 0.6,
            true,
          );
      }
    }
    if (id === "chay" || p.chem)
      for (let i = 0; i < 4; i++) {
        const y = 15 + i * 5.4;
        const x0 = 2 + ((i * 11 + k * 7) % 14);
        for (let j = 0; j < 7; j++) hat(v, x0 + j, y, GIO[2], 0.25 + j * 0.07);
      }
    if (p.tan) {
      // thân rách thành sợi gió ngang: từng hàng trượt lùi lệch nhau, hoà về màu gió
      const cu = [];
      for (let y = 0; y < v.h; y++)
        for (let a = 0; a < v.w; a++) if (v.dac(a, y)) cu.push([a, y, v.mau(a, y)]);
      for (const [a, y] of cu) {
        const xa = (vai[0] + 9 - a) / 34; // nửa sau tan trước
        if (bam(a >> 2, y, 31) < p.tan * (0.35 + xa * 0.95)) v.s.set(a, y, 0, 0);
      }
      for (const [a, y, c] of cu) {
        if (v.dac(a, y) || bam(a, y, 32) > 0.75) continue;
        const lui = bam(y, 33) * 9 * p.tan;
        hat(v, a - lui, y, tron(c, GIO[1], 0.5 + p.tan * 0.4), 0.62);
      }
      for (let i = 0; i < 6; i++)
        for (let j = 0; j < 10 * p.tan; j++)
          hat(v, hong[0] - 12 + ((i * 7 + k * 5) % 12) + j, 13 + i * 4, GIO[2], 0.6);
    }
  },
};

export const HAC_PHONG_LANG = {
  ma: "Q-14",
  w: 48,
  h: 44,
  rieng: "Hoá gió",
  chu_thich:
    "Hắc Phong Lang 48x44, 39 khung: thở, đi, chạy, lướt chém lưỡi gió, trúng đòn, chết, hoá gió rồi tụ lại; sói thẫm thấp dài, bờm là dải gió bay về sau",
  ngay: "2026-12-24",
  soDo: loai.soDo,
  ve: (id, k) => veSoi(loai, id, k),
};
