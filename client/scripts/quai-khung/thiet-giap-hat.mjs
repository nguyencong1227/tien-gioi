// Thiết Giáp Hạt (Q-33), 96x68, bảy động tác. Bọ cạp bọc giáp tấm SẮT có đinh tán và vệt gỉ, càng RẤT TO, đuôi dày.
// Động tác riêng: THỦ GIÁP, thu chân, hai càng khép trước mặt như khiên, ánh thép quét qua.
import { tong } from "../so-sanh-opus-56/net.mjs";
import { haiCang, soDoHat, tamChan, veHatKhung, xuongHat } from "./xuong-hat.mjs";

const thu = (y, mo, them = {}) => ({
  x: -3,
  y,
  d0: 0.35,
  d1: -0.35,
  chan: tamChan(-2, -1.6),
  cang: haiCang([-4, -1, 0.9, mo], [-4, 5, 0.7, mo]),
  ...them,
});
const SO_DO = soDoHat(1, 96, {
  tx: 36,
  than: [18.5, 9.4],
  cang: 1.5,
  daiDuoi: 54,
  rDuoi: [5.6, 3.9],
  goc: [2.15, -0.75],
  rChan: 2,
  saiDi: 7.6,
  saiChay: 12,
  dong: {
    rieng: [
      { x: -1, y: 1, cang: haiCang([-2, -3, 0.4, 0.8]) },
      thu(4, 0.3),
      thu(6, 0),
      thu(6.4, 0, { d1: -0.45 }),
      thu(6, 0, { d1: -0.4 }),
      { x: 0, y: 1, d1: 0.2, cang: haiCang([0, -2, 0.1, 0.9]) },
    ],
  },
});
const VE = {
  w: 96,
  h: 68,
  soDo: SO_DO,
  R: [0x14161c, 0x2a2e38, 0x444a56, 0x646c7a, 0x8c96a4, 0xb8c2cc, 0xeef4f8],
  BU: [0x5c4c34, 0x8c7850, 0xb8a47a, 0xdccca0],
  ngoi: [0x14141a, 0x3a3034, 0x7a4a34, 0xd08a50],
  mat: 0xffb040,
  vien: 0x08090c,
  tam: 5,
  // thép: vệt phản quang hẹp trên sống tấm
  mauVo(u, w, s) {
    return tong(this.R, w < -0.62 && w > -0.8 ? 0.99 : s * 0.86);
  },
  trenThan(v, x) {
    const { B, len } = x;
    for (let i = 0; i < 5; i++) {
      const u = -15 + i * 7.6;
      // đinh tán hai hàng + vệt gỉ chảy
      for (const w of [-4.6, 0.6]) {
        const [a, b] = B(u, w * len).map(Math.floor);
        if (!v.dac(a, b)) continue;
        v.px(a, b, 0xf0f4f8);
        v.px(a + 1, b, 0x8c96a4);
        v.px(a, b + 1, 0x1c1e26);
        v.px(a + 1, b + 1, 0x1c1e26);
      }
      for (let j = 0; j < 3 + (i % 2) * 2; j++)
        v.phu(...B(u + 0.6, (2 + j) * len), 0xa8542c, 0.75 - j * 0.12);
    }
  },
  truocVien(v, x) {
    // đinh trên bàn kìm
    for (const c of x.cang.slice(0, 1)) {
      const [a, b] = c.co.map(Math.floor);
      for (const [i, j] of [
        [1, -1],
        [5, -2],
      ]) {
        v.px(a + i, b + j, 0xf0f4f8);
        v.px(a + i, b + j + 1, 0x2a2e38);
      }
    }
  },
  sau(v, x, D, k, id) {
    if (id !== "rieng" || k < 2 || k > 4) return;
    // ánh thép quét chéo qua người
    const g = [0, 0, 18, 44, 70][k];
    for (let y = 8; y < 62; y++)
      for (let d = 0; d < 4; d++) {
        const a = Math.round(g + (62 - y) * 0.45 + d);
        if (v.dac(a, y)) v.phu(a, y, 0xffffff, d === 1 || d === 2 ? 0.62 : 0.3);
      }
    const [a, b] = x.cang[0].co;
    for (const [i, j] of [
      [8, -12],
      [12, -8],
      [10, 6],
    ])
      v.net(
        [
          [a + i - 1, b + j],
          [a + i + 1, b + j],
        ],
        0xfff4d0,
      );
  },
};
export const THIET_GIAP_HAT = {
  ma: "Q-33",
  w: 96,
  h: 68,
  rieng: "Thủ giáp",
  chu_thich:
    "Thiết Giáp Hạt 96x68, 39 khung: thở, bò, chạy, càng chộp rồi đuôi chích, trúng đòn, chết lật ngửa, thu mình khép càng làm khiên; giáp tấm sắt đinh tán vệt gỉ, càng rất to",
  ngay: "2026-12-24",
  soDo: SO_DO,
  xuong: (id, k) => xuongHat(id, k, SO_DO),
  ve: (id, k) => veHatKhung(VE, id, k),
};
