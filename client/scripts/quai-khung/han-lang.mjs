// Hàn Lang (Q-07), 48x44: sói băng nặng vai, sống lưng mọc TINH THỂ BĂNG cao dần về gáy, chóp đuôi đóng băng, hơi thở lạnh. Động tác riêng: PHUN HƠI BĂNG.
import { bam } from "../so-sanh-opus-56/net.mjs";
import { hat, veSoi } from "./soi.mjs";

const BANG = [0x3f86c0, 0x8fd2f0, 0xe4fbff];
const loai = {
  R: [0x1b2c4a, 0x31507c, 0x547ca8, 0x86aece, 0xb8d8ea, 0xe8f6fc],
  vien: 0x0c1730,
  mat: 0x5cf0ff,
  hong: 0x3a5c90,
  trongTai: 0x9cb0d8,
  lungSam: 0.2,
  bungSang: 0.22,
  maSang: 0.26,
  tat: 0.2,
  rChan: [2.6, 3.4, 1.15],
  than: [4.7, 4.2, 5.9, 5, 3.8],
  dau: { so: 3.7, mom: 6.6, taiCao: 3.3, taiRong: 2.7 },
  duoi: { goc: 0.55, dai: [3.8, 3.6, 2.6], cong: 0.25, r: [1.8, 2.5, 2.2, 0.8] },
  mauDuoi: (d) => (d > 0.66 ? 0.3 : 0),
  soDo: {
    co_the: 1.1,
    dat: 37.6,
    hong: [16.4, 23.6],
    vai: [29.4, 22.6],
    dui: [6, 5.6],
    tay: [5.8, 5.4],
    ban: [4.2, 2.6],
    co: [7.4, 0.68],
    chan: [31, 14.8, 27.6, 18.2],
    saiDi: 7.6,
    saiChay: 12,
    nhac: 2.6,
    // hít sâu ngửa cổ -> chúi đầu phun -> giữ luồng hơi -> ngậm lại
    rieng(k, chan) {
      return [
        {
          x: -0.6,
          y: 0.6,
          nghieng: 0.06,
          co_: 0.1,
          dau: 0.1,
          tai: 0.4,
          tho: 0.6,
          chan: chan([0, 0, 0, 0]),
        },
        {
          x: -1.4,
          y: 0.4,
          nghieng: 0.14,
          co_: 0.24,
          dau: 0.2,
          ham: 0.2,
          tai: 0.7,
          tho: 1.4,
          gai: 0.6,
          mat: 0,
          chan: chan([0.2, 0, 0, 0]),
        },
        {
          x: -2.4,
          y: 1.4,
          nghieng: -0.08,
          co_: -0.34,
          dau: -0.1,
          ham: 1,
          tai: 1,
          gai: 1,
          hoi: 0.45,
          chan: chan([1.4, -0.6, 0.6, -0.4]),
        },
        {
          x: -2.8,
          y: 1.8,
          nghieng: -0.1,
          co_: -0.4,
          dau: -0.14,
          ham: 1,
          tai: 1,
          gai: 1,
          hoi: 1,
          chan: chan([1.4, -0.8, 0.6, -0.6]),
        },
        {
          x: -2.4,
          y: 1.6,
          nghieng: -0.08,
          co_: -0.36,
          dau: -0.1,
          ham: 0.7,
          tai: 0.8,
          gai: 0.7,
          hoi: 0.7,
          chan: chan([1.2, -0.6, 0.4, -0.4]),
        },
        { x: -0.8, y: 0.8, co_: -0.1, ham: 0.2, tai: 0.4, gai: 0.2, chan: chan([0.4, 0, 0, 0]) },
      ][k];
    },
  },
  // tinh thể băng: mỗi mũi hai mặt (sáng trái, xanh phải), ngả về sau, mọc cao khi `gai` / tai cụp
  lung(v, x, song) {
    const { p } = x;
    const cao = [3.2, 4.6, 4, 6, 5.2];
    cao.forEach((c, i) => {
      const s = song(0.12 + i * 0.19);
      const h = c * (0.9 + p.tai * 0.14 + (p.gai ?? 0) * 0.34) * (p.nam ? 0.5 : 1);
      const [tx, ty] = [-s.ny, s.nx];
      const chop = [s.x + s.nx * h - tx * h * 0.38, Math.max(1.6, s.y + s.ny * h - ty * h * 0.38)];
      const goc = [s.x - s.nx, s.y - s.ny];
      v.da([[goc[0] - tx * 1.8, goc[1] - ty * 1.8], chop, goc], BANG[2]);
      v.da([goc, chop, [goc[0] + tx * 1.6, goc[1] + ty * 1.6]], i % 2 ? BANG[0] : BANG[1]);
    });
  },
  sau(v, x, D, k, id, dot) {
    const { p } = x;
    // chóp đuôi: ba mảnh băng nhỏ
    const c = dot.at(-1);
    hat(v, c[0] - 1, c[1] - 0.6, BANG[2], 1, true);
    hat(v, c[0], c[1] - 1.6, BANG[1], 1, true);
    if (p.hoi) {
      // luồng hơi nón từ hàm chúi xuống đất trước mặt
      const [mx, my] = D(7.4, 1.8);
      for (let i = 0; i < 90; i++) {
        const t = bam(i, 1) * p.hoi;
        const r = 0.8 + t * 5.2;
        const a = x.gocDau - 0.5 + (bam(i, 2) - 0.5) * 0.4;
        const px = mx + Math.cos(a) * t * 11;
        const py = my - Math.sin(a) * t * 11 + (bam(i, 3, k) - 0.5) * r * 1.6;
        if (py < 38.6) hat(v, px, py, bam(i, 4) < 0.4 ? BANG[2] : BANG[1], 0.8 - t * 0.35);
      }
      for (let i = 0; i < 5; i++)
        hat(v, 40 + i * 1.6 - (1 - p.hoi) * 3, 37 - ((i * 7 + k) % 3), BANG[2], 0.9);
    } else if (id === "tho" && k === 2) {
      const [mx, my] = D(8.4, 1.4); // hơi thở lạnh
      hat(v, mx, my, BANG[2], 0.6);
      hat(v, mx + 1, my - 1, BANG[2], 0.4);
    }
    // hạt tuyết rơi khỏi lông khi động mạnh
    if (id === "chay" || id === "danh")
      for (let i = 0; i < 5; i++)
        hat(v, 5 + ((i * 9 + k * 5) % 36), 8 + ((i * 11 + k * 6) % 28), BANG[2], 0.7);
  },
};

export const HAN_LANG = {
  ma: "Q-07",
  w: 48,
  h: 44,
  rieng: "Phun hơi băng",
  chu_thich:
    "Hàn Lang 48x44, 39 khung: thở, đi, chạy, vồ cắn, trúng đòn, chết, phun hơi băng; sói lam vai nặng, tinh thể băng dọc sống lưng mọc cao khi giận",
  ngay: "2026-12-24",
  soDo: loai.soDo,
  ve: (id, k) => veSoi(loai, id, k),
};
