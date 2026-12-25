// Thông Tý Viên (Q-78), 40x40, bảy động tác. Vượn vàng nâu thân nhỏ, hai TAY rất dài: chống hai tay như nạng rồi đu thân qua; ấn đồng vuông trước ngực.
// Đánh: hai tay vung qua đầu nện xuống đất; động tác riêng: CỐI XAY TAY, hai tay quay tròn thành vòng gió.
import { lop } from "./bon-chan.mjs";
import { haiChan, haiTay, veVien, xuongVien } from "./xuong-vien.mjs";

const DONG = [0x3c2410, 0x7a5020, 0xb88434, 0xe4b858, 0xfff0b0];
const SO_DO = {
  rong: 40,
  dat: 34.4,
  hong: [14.4, 25],
  than: 1.06,
  dai: 8.8,
  co: [6, -0.12],
  dui: [4.2, 4.6],
  tay: [8.8, 9],
  chanX: [13, 17],
  tayX: [27.6, 31],
  r: { hong: 4, bung: 4.4, vai: 4.4, so: 5, tay: 2, chan: 2.2 },
  saiDi: 8,
  saiChay: 11,
  truDi: 0.62,
  truChay: 0.34,
  nhac: 2.8,
  phaTay: [0.5, 0.6], // hai tay chống gần như cùng lúc: đi kiểu chống nạng
  dong: {
    danh: (k) =>
      [
        { x: -1.4, y: 0.8, than: 0.1, tay: haiTay([4, 12], [8, 11]) },
        { x: -1.6, y: -0.4, than: 0.45, dau: 0.2, ham: 0.4, tay: haiTay([-9, -5], [-5, -8]) },
        { x: -0.6, y: -1, than: 0.4, dau: 0.2, ham: 0.8, tay: haiTay([2, -13], [6, -12]) },
        {
          x: 1,
          y: 1.2,
          than: -0.3,
          dau: -0.1,
          ham: 1,
          chan: haiChan([-1.4, 1]),
          tay: haiTay([13, 10.6], [14, 9]),
        },
        {
          x: 1,
          y: 1.8,
          than: -0.4,
          dau: -0.16,
          ham: 0.5,
          chan: haiChan([-1.4, 1]),
          tay: haiTay([12.4, 13], [14, 12]),
        },
        { x: 0.2, y: 0.6, than: -0.1, tay: haiTay([9.6, 12], null) },
      ][k],
    // co mình -> hai tay đối nhau quay sáu nhịp, thân dựng thẳng -> chống tay
    rieng: (k) => {
      if (k === 0) return { y: 1.4, than: -0.06, dau: -0.1, tay: haiTay([-6, 8], [10, 7]) };
      if (k === 5) return { y: 0.8, than: 0.06, ham: 0.4, tay: haiTay([10, 11], [13, 9]) };
      const g = -0.6 - k * 1.05;
      const vong = (a) => [Math.cos(a) * 13.4, Math.sin(a) * 12.4];
      return {
        x: -0.6 + (k % 2) * 0.4,
        y: -0.4,
        than: 0.42,
        dau: 0.06,
        ham: 0.7,
        tay: haiTay(vong(g), vong(g + Math.PI)),
      };
    },
  },
};

const VE = {
  w: 40,
  h: 40,
  soDo: SO_DO,
  R: [0x2c1a0c, 0x4e3216, 0x745020, 0x9a7030, 0xbe9246, 0xdcb668, 0xf4dc9c],
  D: [0x4c2a20, 0x8a563e, 0xba7e5c, 0xdca47e, 0xf6ccaa],
  mat: 0xffe050,
  vien: 0x160e08,
  nguc: [-0.6, 3, 4.4, 2.2],
  // vẽ sau tay gần: ấn là dấu nhận ra loài, không để tay dài che mất
  cam(v, x) {
    // dây đỏ + ấn đồng: khối vuông, mặt khắc hình thoi rỗng (hoa văn, không phải chữ)
    const o = x.T(0.6, 4.4).map(Math.round);
    const [a, b] = [o[0], Math.min(o[1], 30)]; // nằm sấp thì ấn tì lên đất, không lún
    v.net([x.T(4.6, -1.6), [a, b - 2]], 0xc03428);
    v.net([x.T(5.4, 3.4), [a + 1, b - 2]], 0x8c2018);
    lop(v, (t) => {
      for (let j = -2; j <= 3; j++)
        for (let i = -2; i <= 3; i++)
          t.px(a + i, b + j, j < 0 ? DONG[4] : i > 2 || j > 2 ? DONG[1] : DONG[3]);
      t.px(a, b - 3, DONG[2]);
      t.px(a + 1, b - 3, DONG[2]);
      for (const [i, j] of [
        [0, 0],
        [1, 0],
        [-1, 1],
        [2, 1],
        [0, 2],
        [1, 2],
      ])
        t.px(a + i, b + j, DONG[1]);
    });
  },
  sau(v, x, D, k, id) {
    const gio = (cx, cy, r0, r1, g0, g1, c) => {
      for (let g = g0; g < g1; g += 0.06) {
        const a = cx + Math.cos(g) * r0;
        const b = cy + Math.sin(g) * r1;
        if (a > 1 && a < 38 && b > 1 && b < 33 && !v.dac(Math.round(a), Math.round(b)))
          v.phu(a, b, c, 0.25 + ((g - g0) / (g1 - g0)) * 0.55);
      }
    };
    const [a, b] = x.vai;
    if (id === "rieng" && k > 0 && k < 5)
      for (const them of [0, Math.PI]) {
        const g = -0.6 - k * 1.05 + them;
        // vệt gió theo sau bàn tay (quay ngược chiều kim đồng hồ: vệt nằm ở góc lớn hơn)
        for (let i = 0; i < 16; i++) {
          const q = g + 0.22 + i * 0.055;
          const [m, n] = [a + Math.cos(q) * 13.6, b + Math.sin(q) * 12.6];
          if (m > 1 && m < 38 && n > 1 && n < 33 && !v.dac(Math.round(m), Math.round(n)))
            v.phu(m, n, 0xfff4c8, 0.8 - i * 0.045);
        }
      }
    if (id === "danh" && k === 3) gio(a, b, 15, 14, -1.5, 0.5, 0xfff4c8);
    if (id === "danh" && (k === 3 || k === 4)) {
      // đất toé quanh nắm đấm
      const [m] = x.chan[0].ban;
      for (const [i, j] of [
        [-5, -2],
        [-4, -4],
        [4, -3],
        [5, -1],
        [2, -5],
      ]) {
        const h = k === 4 ? 1.7 : 1;
        const n = m + i * (k === 4 ? 1.25 : 1);
        if (n > 1 && n < 38) v.px(n, 34 + j * h, k === 4 ? 0xb8a078 : 0xe8d4a4);
      }
    }
  },
};

export const THONG_TY_VIEN = {
  ma: "Q-78",
  w: 40,
  h: 40,
  rieng: "Cối xay tay",
  chu_thich:
    "Thông Tý Viên 40x40, 39 khung: thở, đi chống tay như nạng, phi, hai tay nện đất, trúng đòn, chết gục sấp, quay tay thành vòng gió; vượn vàng nâu tay rất dài, ấn đồng trước ngực",
  ngay: "2026-12-24",
  soDo: SO_DO,
  xuong: (id, k) => xuongVien(id, k, SO_DO),
  ve: (id, k) => veVien(VE, id, k),
};
