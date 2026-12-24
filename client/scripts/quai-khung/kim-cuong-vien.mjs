// Kim Cương Viên (Q-79), 48x48, bảy động tác. Vượn đồng vai rộng chống nắm đấm: da KIM LOẠI bóng, hai hàng sẹo hương trên lưng, đai sắt đinh tán.
// Đánh: chồm lên giáng hai nắm đấm; động tác riêng: ĐẤM NGỰC, tiếng đồng vang thành vòng.
import { tong } from "../so-sanh-opus-56/net.mjs";
import { haiTay, veVien, xuongVien } from "./xuong-vien.mjs";

const SAT = [0x1c2026, 0x4a525c, 0x8a949e, 0xd4dce4];
const SO_DO = {
  rong: 48,
  dat: 41.4,
  hong: [16, 30.4],
  than: 0.66,
  dai: 12,
  co: [8, -0.3],
  dui: [5.4, 5.6],
  tay: [8, 8.6],
  chanX: [14.4, 19.4],
  tayX: [31, 36.4],
  r: { hong: 5.8, bung: 7, vai: 7.6, so: 5.6, tay: 3.6, chan: 3.3 },
  saiDi: 7,
  saiChay: 11,
  truDi: 0.62,
  truChay: 0.34,
  nhac: 2.6,
  dong: {
    danh: (k) =>
      [
        { x: -1.4, y: 1.2, than: -0.04, dau: -0.1, ham: 0.2 },
        { x: -1.6, y: -0.6, than: 0.5, dau: 0.1, ham: 0.6, tay: haiTay([4, -9], [8, -8]) },
        { x: -0.6, y: -1.2, than: 0.62, dau: 0.2, ham: 1, tay: haiTay([5, -12.6], [9, -11]) },
        { x: 0.8, y: 1.4, than: -0.2, dau: -0.12, ham: 1, tay: haiTay([12.4, 12], [14, 10]) },
        { x: 0.8, y: 2, than: -0.26, dau: -0.16, ham: 0.6, tay: haiTay([12, 14], [14, 13]) },
        { x: 0.2, y: 0.6, than: -0.06, dau: -0.04 },
      ][k],
    // dựng người -> đấm trái phải xen kẽ bốn nhịp -> gầm, hạ xuống
    rieng: (k) => {
      if (k === 0)
        return { x: -1, y: -0.4, than: 0.4, dau: 0.1, ham: 0.3, tay: haiTay([9, 3], [12, 2]) };
      if (k === 5) return { x: -0.4, than: 0.2, dau: 0.2, ham: 1, tay: haiTay([10, 8], [13, 7]) };
      const trai = k % 2 === 1;
      return {
        x: -1.4,
        y: -1,
        than: 0.62 + (trai ? 0.04 : 0),
        dau: 0.24,
        ham: k > 2 ? 1 : 0.6,
        mat: k === 4 ? 0 : 1,
        tay: haiTay(trai ? [5.4, 5] : [11, -1], trai ? [13, -3] : [8, 4]),
      };
    },
  },
};

const VE = {
  w: 48,
  h: 48,
  soDo: SO_DO,
  R: [0x2c1410, 0x54281a, 0x844226, 0xb06436, 0xd88e4e, 0xf8c47c, 0xfff2cc],
  D: [0x3c1c14, 0x743a22, 0xa45c34, 0xcc8650, 0xf0bc84],
  mat: 0xff5030,
  vien: 0x160a0a,
  dauTruoc: true,
  // kim loại: dải tương phản mạnh, vệt loé hẹp ở chỗ sáng nhất
  mauThan(u, w, s) {
    return tong(
      this.R,
      s > 0.86 ? 0.99 : s * 0.86 - (w > 4 ? 0.1 : 0) + (Math.abs(w + 3.4) < 0.7 ? 0.1 : 0),
    );
  },
  trenThan(v, x) {
    // sẹo hương đốt: hai hàng trên lưng, tâm tối viền sáng
    for (let i = 0; i < 4; i++)
      for (const w of [-5, -2]) {
        const [a, b] = x.T(-0.6 + i * 2.6, w).map(Math.floor);
        if (!v.dac(a, b)) continue;
        v.px(a, b, 0x3c120e);
        v.px(a + 1, b, 0xffdcae);
      }
    // đai sắt quanh hông, đinh tán
    const n = 22;
    for (let i = 0; i <= n; i++) {
      const w = -8 + (i * 16) / n;
      for (const [du, c] of [
        [0.9, SAT[3]],
        [0, i % 5 === 2 ? 0xffe8b0 : SAT[2]],
        [-0.9, SAT[0]],
      ]) {
        const [a, b] = x.T(-3.4 + du - w * 0.12, w).map(Math.floor);
        if (v.dac(a, b)) v.px(a, b, c);
      }
    }
  },
  trenDau(v, x, D, r) {
    // sọ nhô thành mào + gờ mày sắt
    v.khoi(
      [[...D(-r * 0.3, -r * 0.75), r * 0.5, ...D(r * 0.1, -r * 0.8), r * 0.36]],
      (a, b, s) => tong(this.R, s * 0.9 + 0.05),
      {
        dinh: 0.4,
        day: 2.4,
      },
    );
    v.net([D(-r * 0.05, -r * 0.5), D(r * 0.7, -r * 0.48)], this.R[1]);
  },
  sau(v, x, D, k, id) {
    const vong = (cx, cy, r, c, a) => {
      for (let g = 0; g < 6.28; g += 1.6 / r) {
        const [m, n] = [cx + Math.cos(g) * r, cy + Math.sin(g) * r];
        if (m > 1 && m < v.w - 2 && n > 1 && n < SO_DO.dat && !v.dac(Math.round(m), Math.round(n)))
          v.phu(m, n, c, a);
      }
    };
    if (id === "rieng" && k > 0 && k < 5) {
      const [a, b] = x.T(3, 5);
      vong(a, b, 9 + k * 2.2, 0xffe0a0, 0.75 - k * 0.08);
      if (k > 1) vong(a, b, 14 + k * 2.2, 0xffe0a0, 0.4);
      // tia lửa ở nắm đấm chạm ngực
      const [m, n] = x.chan[k % 2 === 1 ? 0 : 2].ban;
      for (const [i, j] of [
        [4, -2],
        [5, 1],
        [3, -4],
        [2, 4],
      ])
        v.px(Math.min(45, m + i), n + j, 0xfff8d8);
    }
    if (id === "danh" && (k === 3 || k === 4)) {
      const m = x.chan[0].ban[0];
      const h = k === 4 ? 1.5 : 1;
      for (const [i, j] of [
        [-7, -2],
        [-5, -5],
        [6, -4],
        [7, -1],
        [3, -7],
        [-9, -1],
      ]) {
        const n = m + i * h;
        if (n > 1 && n < 45) {
          v.px(n, 41 + j * h, k === 4 ? 0x9c8c70 : 0xe4d0a4);
          v.px(n + 1, 41 + j * h, 0x6c5c48);
        }
      }
    }
  },
};

export const KIM_CUONG_VIEN = {
  ma: "Q-79",
  w: 48,
  h: 48,
  rieng: "Đấm ngực",
  chu_thich:
    "Kim Cương Viên 48x48, 39 khung: thở, đi chống nắm đấm, phi, giáng hai nắm đấm, trúng đòn, chết gục sấp, đấm ngực vang vòng đồng; da đồng bóng, sẹo hương, đai sắt đinh tán",
  ngay: "2026-12-24",
  soDo: SO_DO,
  xuong: (id, k) => xuongVien(id, k, SO_DO),
  ve: (id, k) => veVien(VE, id, k),
};
