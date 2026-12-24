// Mê Hạt Vệ (Q-32), 73x52, bảy động tác. Bọ cạp canh mộ: MẶT NẠ XƯƠNG trắng, hàng gai xương trên lưng, dải vải tang rách bay theo bước.
// Động tác riêng: GỌI HỒN, dựng mình giương càng, hốc mắt rực, ba đốm hồn lam bay lên.
import { tong } from "../so-sanh-opus-56/net.mjs";
import { DONG_TAC } from "./dong-tac.mjs";
import { haiCang, lopNho, soDoHat, veHatKhung, xuongHat } from "./xuong-hat.mjs";

const XUONG = [0x5a5040, 0x948870, 0xcabfa4, 0xece4d0, 0xffffff];
const HON = [0x4068c0, 0x80b0ff, 0xd0ecff];
const giuong = (y, g, them = {}) => ({
  x: -2,
  y,
  nghieng: 0.24,
  d0: 0.35,
  d1: 0.7,
  cang: haiCang([-3, -9, g, 1], [-2, -11, g + 0.1, 1]),
  ...them,
});
const SO_DO = soDoHat(0.76, 73, {
  than: [17, 7.6],
  dong: {
    rieng: [
      { x: -1, y: 2, nghieng: -0.05, d1: -0.2, mat: 0, cang: haiCang([-2, 2, -0.2, 0.1]) },
      giuong(-1, 0.8, { mat: 0 }),
      giuong(-2, 1),
      giuong(-2.6, 0.9, { d1: 0.85 }),
      giuong(-2, 1.05, { d1: 0.75 }),
      { x: 0, y: 0, nghieng: 0.05, d1: 0.2, cang: haiCang([0, -2, 0.2, 0.6]) },
    ],
  },
});
const pha = (id, k) => (k / DONG_TAC.find((d) => d.id === id).khung) * 2 * Math.PI;
const VE = {
  w: 73,
  h: 52,
  soDo: SO_DO,
  R: [0x20140e, 0x3c281a, 0x5e422c, 0x826040, 0xa68058, 0xc8a478, 0xe8cca0],
  BU: [0x6c5840, 0x9c8462, 0xc8b08c, 0xe8d8b8],
  ngoi: [0x1c1412, 0x4a3a30, 0x9c8c74, 0xe8dcc4],
  mat: 0xa8c8ff,
  vien: 0x0e0a0a,
  cheMat: true,
  trenThan(v, x, k, id) {
    const { B, len, p } = x;
    // gai xương dọc lưng, giương cao khi gọi hồn
    const cao = id === "rieng" && k > 0 && k < 5 ? 6.6 : 4.4;
    if (p.lat < 0.5)
      for (let i = 0; i < 5; i++) {
        const u = -12 + i * 5.6;
        const day = -7 + Math.abs(i - 2) * 0.4;
        lopNho(
          v,
          [[...B(u, day * len), 1.3 * x.k, ...B(u - 2, (day - cao) * len), 0.5]],
          (a, b, s) => tong(XUONG, s * 0.9 + 0.15),
          { dam: 0.5, day: 1.4 },
        );
      }
    // hai dải vải tang vắt ngang lưng
    const lac = Math.sin(pha(id, k)) * (id === "chay" ? 2.4 : 1);
    const bay = id === "chay" ? 4 : id === "di" ? 1.4 : 0;
    for (const [u, dai, c] of [
      [-5, 11, 0x54446a],
      [1, 9, 0x6c5a84],
    ]) {
      const [g, h] = [B(u, -5 * len), B(u + 2.6, -5 * len)];
      const c0 = Math.min(SO_DO.dat - 0.6, B(u, (dai - 4) * len)[1]);
      v.da(
        [
          g,
          h,
          [h[0] - bay + lac * 0.5, c0],
          [(g[0] + h[0]) / 2 - bay + lac, c0 - 2.4],
          [g[0] - bay + lac, c0 + 0.4],
        ],
        (a, b) => ((a + b) % 5 === 0 ? 0x3a2e4c : c),
      );
    }
  },
  truocVien(v, x, k, id) {
    // mặt nạ sọ che trước đầu
    const { p, k: K } = x;
    const [a, b] = [x.dauNguc[0] + 1.8 * K, x.dauNguc[1] - 1.4 * K * x.len];
    lopNho(
      v,
      [
        [a, b, 5 * K],
        [a + 1.6 * K, b + 3 * K * x.len, 3 * K],
      ],
      (m, n, s) => tong(XUONG, s * 0.98 + 0.06),
      { dam: 0.6, dinh: 0.5, day: 4 * K },
    );
    const rực = id === "rieng" && k > 1;
    for (const d of [-1.4, 1.8]) {
      const [m, n] = [Math.floor(a + d * K), Math.floor(b - 0.4 * K)];
      for (const [i, j] of [
        [0, 0],
        [1, 0],
        [0, 1],
        [1, 1],
      ])
        v.px(m + i, n + j, 0x1a1420);
      if (p.mat) v.px(m + (rực ? 0 : 1), n, HON[rực ? 2 : 1]);
      if (p.mat && rực) v.px(m + 1, n + 1, HON[1]);
    }
    for (let i = 0; i < 3; i++) v.px(a + (i * 1.5 + 0.2) * K, b + 3.6 * K * x.len, 0x5a5040);
  },
  sau(v, x, D, k, id) {
    if (id !== "rieng" || k < 1 || k > 4) return;
    // ba đốm hồn bay lên, đuôi mờ kéo xuống
    for (let i = 0; i < 3; i++) {
      const a = x.tam[0] - 12 + i * 13 + Math.sin(k * 1.3 + i * 2) * 2;
      const b = 33 - k * 5.4 - i * 2.4;
      for (let y = -2; y <= 5; y++)
        for (let m = -2; m <= 2; m++) {
          const d = Math.hypot(m, y > 0 ? y * 0.45 : y);
          const [e, f] = [
            Math.round(a + m + (y > 1 ? Math.sin(y + k) * 0.8 : 0)),
            Math.round(b + y),
          ];
          if (d > 2.1 || f < 1 || e < 1 || e > v.w - 2) continue;
          if (d < 1) v.px(e, f, HON[2]);
          else v.phu(e, f, HON[1], 0.85 - d * 0.28);
        }
    }
  },
};
export const ME_HAT_VE = {
  ma: "Q-32",
  w: 73,
  h: 52,
  rieng: "Gọi hồn",
  chu_thich:
    "Mê Hạt Vệ 73x52, 39 khung: thở, bò, chạy, càng chộp rồi đuôi chích, trúng đòn, chết lật ngửa, dựng mình gọi hồn; bọ cạp canh mộ đeo mặt nạ xương, gai xương, vải tang rách",
  ngay: "2026-12-24",
  soDo: SO_DO,
  xuong: (id, k) => xuongHat(id, k, SO_DO),
  ve: (id, k) => veHatKhung(VE, id, k),
};
