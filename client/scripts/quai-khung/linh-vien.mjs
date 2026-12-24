// Linh Viên (Q-77), 40x40, bảy động tác. Vượn lông xanh rêu đi HAI chân, vòng lá trên trán, váy lá; một tay nâng quả cầu linh khí.
// Đánh: ném cầu linh khí; động tác riêng: TỤ LINH, hai tay nâng cầu lớn dần, lá xoay quanh.
import { bam, tong, tron } from "../so-sanh-opus-56/net.mjs";
import { lop } from "./bon-chan.mjs";
import { haiChan, haiTay, veVien, xuongVien } from "./xuong-vien.mjs";

const LA = [0x1c4018, 0x347028, 0x5aa83c, 0x8ed85c, 0xd4ff9c];
const TAY_CAU = [8.4, 3.8];
const SO_DO = {
  rong: 40,
  dat: 34.4,
  hong: [14.6, 25.6],
  than: 1.36,
  dai: 7.4,
  co: [6.4, 0.06],
  dui: [4.4, 4.6],
  tay: [4.6, 5],
  chanX: [14.6, 18],
  tayV: [TAY_CAU, [-1.6, 8.4]],
  r: { hong: 4.5, bung: 4.6, vai: 4.2, so: 5.5, tay: 1.9, chan: 2.3 },
  saiDi: 6,
  saiChay: 9,
  truDi: 0.62,
  truChay: 0.5,
  nhac: 2.6,
  ngua: true,
  dong: {
    // tay nâng cầu giữ yên khi đi, chạy: chỉ tay xa đung đưa
    di: (k, t, p) => ({
      tay: [{ v: [TAY_CAU[0], TAY_CAU[1] + 0.5 * Math.sin(t * 4 * Math.PI)] }, p.tay[1]],
    }),
    chay: (k, t, p) => ({
      tay: [{ v: [TAY_CAU[0] - 0.6, TAY_CAU[1] + 0.8 * Math.sin(t * 4 * Math.PI)] }, p.tay[1]],
    }),
    // kéo cầu ra sau -> xoay vai -> đẩy cầu đi -> cầu bay nổ -> thu tay, cầu mới nhen
    danh: (k) =>
      [
        { x: -1, y: 0.6, than: 0.12, tay: haiTay([-1, 6], [6, 3]) },
        {
          x: -1.8,
          y: 1,
          than: 0.26,
          dau: 0.1,
          ham: 0.3,
          chan: haiChan([-1.4, 1.6]),
          tay: haiTay([-7, 1.4], [8, 0]),
        },
        {
          x: 0.4,
          y: 0.4,
          than: -0.16,
          ham: 0.8,
          chan: haiChan([-2, 2.4]),
          tay: haiTay([4, -8], [-4, 6]),
        },
        {
          x: 1.4,
          y: 0.8,
          than: -0.34,
          dau: -0.06,
          ham: 1,
          chan: haiChan([-2.6, 3]),
          tay: haiTay([9.2, 0.4], [-6, 5]),
        },
        {
          x: 0.8,
          y: 0.6,
          than: -0.2,
          ham: 0.4,
          chan: haiChan([-1.6, 2]),
          tay: haiTay([8, 4], [-4, 6.6]),
        },
        { x: 0.2, y: 0.2, than: -0.05, tay: haiTay([8, 4.6], null) },
      ][k],
    // chụm tay -> nhắm mắt, cầu nhen -> nâng dần -> giơ quá đầu, lá xoay rộng -> toả sáng -> hạ xuống
    rieng: (k) =>
      [
        { y: 1, than: -0.06, dau: -0.12, mat: 0, tay: haiTay([7.4, 5.4], [8, 4.8]) },
        { y: 1.4, than: -0.08, dau: -0.1, mat: 0, tay: haiTay([8.2, 4], [8.6, 3.4]) },
        { y: 0.4, than: 0.06, dau: 0.12, mat: 0, tay: haiTay([9, 0.6], [9.4, 0]) },
        { y: -0.6, than: 0.1, dau: 0.3, tay: haiTay([5.8, -7], [7.4, -6]) },
        { y: -0.8, than: 0.12, dau: 0.34, ham: 0.8, tay: haiTay([6, -7.2], [7.6, -6.2]) },
        { y: 0, than: 0.02, dau: 0.05, tay: haiTay([8.8, 2], [3, 7]) },
      ][k],
  },
};

const SANG_CAU = [0x3c8c2c, 0x74d048, 0xb4f878, 0xecffc4, 0xffffff];
/** Cầu linh khí bán kính `r` tâm (cx, cy): lõi trắng, quầng mờ; không vẽ sát mép khung. */
function cau(v, cx, cy, r) {
  for (let y = Math.floor(cy - r - 2); y <= cy + r + 2; y++)
    for (let x = Math.floor(cx - r - 2); x <= cx + r + 2; x++) {
      if (x < 1 || y < 1 || x > v.w - 2 || y > v.h - 2) continue;
      const d = Math.hypot(x + 0.5 - cx, y + 0.5 - cy);
      const lech = Math.hypot(x + 0.5 - cx + r * 0.25, y + 0.5 - cy + r * 0.3) / r;
      if (d <= r) v.px(x, y, tong(SANG_CAU, 1.02 - lech * 0.72));
      else if (d <= r + 1.7 && !v.dac(x, y)) v.phu(x, y, 0xa8f878, 0.42 - (d - r) * 0.16);
    }
}

const VE = {
  w: 40,
  h: 40,
  soDo: SO_DO,
  R: [0x16241a, 0x263c28, 0x3a5836, 0x527648, 0x6e965c, 0x94b878, 0xc0dca0],
  D: [0x4a3022, 0x84583e, 0xb07c5a, 0xd4a27c, 0xeec8a4],
  mat: 0xd8ff90,
  vien: 0x0a140c,
  duoi: { dai: [3.4, 3.4, 3, 2.6, 2.2], goc: 0.35, cong: -0.62, r: 1.15 },
  nguc: [0.6, 3.6, 4, 2.4],
  trenThan(v, x) {
    // váy lá quanh hông, lật theo góc thân
    for (let i = 0; i < 6; i++) {
      const w = -4.6 + i * 1.9;
      const lac = (i % 2) * 0.8;
      v.da([x.T(-2.2, w - 1), x.T(-2, w + 1.5), x.T(-7 - lac, w + 0.5)], (a, b) =>
        tong(LA, 0.32 + (i % 3) * 0.16 + (bam(a, b, 2) - 0.5) * 0.12),
      );
    }
    v.net([x.T(-1.8, -4.4), x.T(-1.8, 4.4)], LA[1]);
  },
  trenDau(v, x, D, r) {
    // vòng lá trên trán: dải + năm lá
    lop(
      v,
      (t) => {
        for (const [a, g, c] of [
          [-0.9, -0.75, 0.4],
          [-0.48, -0.3, 0.55],
          [0, 0, 0.75],
          [0.44, 0.35, 0.6],
          [0.8, 0.8, 0.45],
        ]) {
          const y = -r * (0.72 - Math.abs(a) * 0.3);
          t.da(
            [D(r * a - 1.3, y + 0.8), D(r * a + 1.3, y + 0.8), D(r * a + g * 2.4, y - 3.4)],
            tong(LA, c),
          );
        }
        t.net([D(-r * 0.9, -r * 0.36), D(0, -r * 0.62), D(r * 0.86, -r * 0.42)], LA[1]);
      },
      { dam: 0.3 },
    );
  },
  sau(v, x, D, k, id) {
    const [a, b] = x.chan[0].ban;
    const nhip = { tho: 4, di: 8, chay: 6 }[id];
    let q = [a + 0.8, b - 4.4, 2.9 + (nhip ? 0.5 * Math.sin((k / nhip) * 2 * Math.PI) : 0)];
    if (id === "danh")
      q = [
        q,
        [a, b - 4, 3.4],
        [a + 2, b - 3.6, 3.2],
        [34, b - 0.6, 3.4],
        [35.4, b - 3.4, 1.6],
        [a + 0.8, b - 3.8, 1.8],
      ][k];
    if (id === "trung")
      q = [
        [a + 1, b - 3, 1.7],
        [a + 1, b - 3.4, 1.4],
        [a + 0.8, b - 4, 2.2],
      ][k];
    if (id === "chet") q = k < 3 ? [30 + k, 14 - k * 2, 2.2 - k * 0.6] : null;
    if (id === "rieng") {
      const [c, d] = x.chan[2].ban;
      q = [
        (a + c) / 2 + 0.6,
        Math.max(6.4, (b + d) / 2 - [2.6, 3.4, 4.2, 4.4, 4.6, 4][k]),
        [1.8, 2.6, 3.4, 4.2, 4.8, 3.2][k],
      ];
    }
    if (!q) return;
    cau(v, ...q);
    if (id === "danh" && k === 4)
      for (let i = 0; i < 8; i++)
        v.phu(
          Math.min(38, q[0] + Math.cos(i * 0.785) * 3.4),
          q[1] + Math.sin(i * 0.785) * 4,
          0xd4ff9c,
          0.8,
        );
    if (id === "danh" && k === 3)
      for (let i = 4; i < 8; i++) v.phu(q[0] - i, q[1] + (i % 2), 0xb4f878, 0.8 - i * 0.07);
    if (id === "rieng" && k > 0)
      for (let i = 0; i < 6; i++) {
        // lá xoay quanh cầu theo đường bầu dục
        const g = i * 1.047 + k * 0.6;
        const [i0, j0] = [q[0] + Math.cos(g) * (q[2] + 3), q[1] + Math.sin(g) * (q[2] + 1.4)];
        if (i0 < 1.5 || i0 > 37 || j0 < 1.5) continue;
        v.px(i0, j0, LA[3]);
        v.px(i0 + 1, j0, tron(LA[3], LA[1], 0.5));
      }
  },
};

export const LINH_VIEN = {
  ma: "Q-77",
  w: 40,
  h: 40,
  rieng: "Tụ linh",
  chu_thich:
    "Linh Viên 40x40, 39 khung: thở, đi hai chân, chạy, ném cầu linh khí, trúng đòn, chết ngã ngửa cầu tan, tụ linh nâng cầu lớn; vượn xanh rêu, vòng lá và váy lá",
  ngay: "2026-12-24",
  soDo: SO_DO,
  khungCham: 4, // khung 3 cầu linh khí còn bay, khung 4 mới nổ
  xuong: (id, k) => xuongVien(id, k, SO_DO),
  ve: (id, k) => veVien(VE, id, k),
};
