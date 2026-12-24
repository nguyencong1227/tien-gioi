// Dã Viên (Q-75), 40x40, bảy động tác. Vượn hoang nhỏ chạy bốn chân, đuôi dài móc câu, túi vải xanh trên lưng; đánh bằng NÉM ĐÁ; động tác riêng: GIẬT ĐỒ nhét vào túi.
import { tong } from "../so-sanh-opus-56/net.mjs";
import { lop } from "./bon-chan.mjs";
import { haiChan, haiTay, veVien, xuongVien } from "./xuong-vien.mjs";

const TUI = [0x1a2440, 0x2c3e68, 0x45609a, 0x6c8cc4, 0xa4c0e6];
const DA = [0x30343a, 0x5c636c, 0x8c949c, 0xc4ccd2];

const SO_DO = {
  rong: 40,
  dat: 34.4,
  hong: [14, 25],
  than: 0.28,
  dai: 10,
  co: [6.2, 0.5],
  dui: [5, 5.4],
  tay: [5.6, 6.2],
  chanX: [12.5, 16.5],
  tayX: [25, 28.5],
  r: { hong: 4.4, bung: 4.2, vai: 4.3, so: 5.1, tay: 2.1, chan: 2.3 },
  saiDi: 7,
  saiChay: 10,
  truDi: 0.62,
  truChay: 0.34,
  nhac: 2.6,
  dong: {
    // chồm dậy -> ngả người lấy đà -> vung -> đá bay -> hạ tay -> về bốn chân
    danh: (k) =>
      [
        { x: -1, y: -0.6, than: 0.55, dau: 0.05, tay: haiTay([-1, 7], [7, 6]) },
        {
          x: -1.4,
          y: -0.8,
          than: 0.95,
          dau: 0.1,
          ham: 0.4,
          tay: haiTay([-6, -6], [8, 1]),
          duoi: 0.6,
        },
        { x: 0, y: -0.8, than: 0.7, ham: 0.9, tay: haiTay([5, -9], [5, 5]), duoi: 0.3 },
        { x: 1, than: 0.4, dau: -0.08, ham: 1, tay: haiTay([10.5, 0], [-2, 8]), duoi: 0 },
        { x: 0.6, y: 0.4, than: 0.1, dau: -0.12, ham: 0.4, tay: haiTay([8, 7], null) },
        { x: 0.2, y: 0.2, than: 0.02 },
      ][k],
    // rình, vươn tay -> chộp (loé sáng) -> giật về -> ngồi nhét vào túi -> vỗ túi, cười
    rieng: (k) =>
      [
        { x: 0.6, y: 1.4, than: -0.16, dau: 0.1, duoi: -0.3, tay: haiTay([5, 7], null) },
        { x: 1, y: 0.4, than: 0.1, ham: 0.2, duoi: 0.2, tay: haiTay([11.4, 1.6], null) },
        {
          x: -0.4,
          y: -0.2,
          than: 0.6,
          dau: 0.1,
          ham: 0.5,
          duoi: 0.6,
          tay: haiTay([8, -3], [6, 7]),
        },
        {
          x: -1,
          y: 2.4,
          than: 0.75,
          dau: 0.1,
          duoi: 0.8,
          chan: haiChan([2.4, 2]),
          tay: haiTay([-3, -5], [6, 6]),
        },
        {
          x: -1,
          y: 2.6,
          than: 0.7,
          dau: 0.25,
          ham: 0.9,
          mat: 0,
          duoi: 1,
          chan: haiChan([2.4, 2]),
          tay: haiTay([-5, -1], [6, 6]),
        },
        { x: -0.4, y: 1, than: 0.3, dau: 0.1, ham: 0.6, duoi: 0.5, tay: haiTay([4, 7], null) },
      ][k],
  },
};

/** Hòn đá: đang cầm, hoặc đang bay ở khung ném. */
function hon(v, x, y, r) {
  v.khoi([[x, y, r]], (a, b, s) => tong(DA, s * 0.95), { dinh: 0.4, day: 2 });
}

const DA_VIEN_VE = {
  w: 40,
  h: 40,
  soDo: SO_DO,
  R: [0x2a1a12, 0x45301f, 0x64472e, 0x855f3e, 0xa67c52, 0xc89d6e, 0xe6c496],
  D: [0x4c2c22, 0x8c5a42, 0xba8060, 0xdca683, 0xf4ccaa],
  mat: 0xffe070,
  vien: 0x140c0a,
  duoi: { dai: [4, 4, 3.6, 3, 2.6, 2.2], goc: -0.75, cong: -0.42, r: 1.25 },
  dauTruoc: true,
  nguc: [1, 4.4, 4, 1.6],
  trenThan(v, x, k, id) {
    // túi buộc trên lưng, xóc theo nhịp; lúc nhét đồ thì phồng thêm
    const day = id === "rieng" && k >= 4 ? 0.5 : 0;
    // chết: túi xẹp, tụt xuống lưng
    const xoc =
      id === "chet"
        ? Math.min(3.4, k * 0.9)
        : id === "chay"
          ? 0.6 * Math.sin((k / 6) * 2 * Math.PI)
          : 0;
    const [a, b] = x.T(0.4, -5.6 + xoc);
    const [c, d] = x.T(1.6, -9.8 + xoc);
    lop(v, (t) => {
      t.khoi(
        [
          [a, b, 3.8 + day],
          [...x.T(-1.6, -4.6 + xoc), 3 + day],
        ],
        (i, j, s) => tong(TUI, s * 0.85),
        { dinh: 0.6, day: 3.4 },
      );
      t.khoi([[c, d, 1.3]], (i, j, s) => tong(TUI, s * 0.7 + 0.2), { dinh: 0.4, day: 1.4 });
    });
    v.net([x.T(0.2, -8.7 + xoc), x.T(2.8, -8.3 + xoc)], 0xe0bc5c);
    v.net([x.T(3, -4.4), x.T(4, 0), x.T(3.4, 3.4)], TUI[1]);
  },
  cam(v, x, k, id) {
    const [a, b] = x.chan[0].ban;
    if (id === "chet" && k > 0) return hon(v, 36, 32.8, 1.8); // rơi khỏi tay, nằm lại trên đất
    if (id === "danh" && k === 3) return hon(v, 36.2, b - 1.6, 2);
    if (id === "danh" && k > 3) return;
    if (id === "rieng") {
      if (k !== 2 && k !== 3) return;
      // món đồ giật được: đồng tiền sáng
      v.khoi(
        [[a + 1, b - 1.4, 1.9]],
        (i, j, s) => tong([0x8a5a18, 0xe0a830, 0xffe078, 0xfffbd8], s),
        { dinh: 0.4, day: 1.6 },
      );
      return;
    }
    hon(v, a + 1.2, b - (id === "danh" ? 1.8 : 0.4), 1.9);
  },
  sau(v, x, D, k, id) {
    const [a, b] = x.chan[0].ban;
    if (id === "danh" && k === 3)
      for (const [i, y] of [
        [3, -1],
        [5, -2],
        [4, 0],
      ])
        v.phu(36 - i, b + y, 0xf4f0e0, 0.6);
    if (id === "rieng" && k === 1)
      for (const [i, j, q] of [
        [3, 0, 1],
        [3, -3, 0.8],
        [3, 3, 0.8],
        [0, -3, 0.7],
        [1, 0, 0.9],
        [3, -1.4, 0.9],
        [3, 1.4, 0.9],
      ])
        if (a + i < 38) v.phu(a + i, b + j, 0xfff0a0, q);
  },
};

export const DA_VIEN = {
  ma: "Q-75",
  w: 40,
  h: 40,
  rieng: "Giật đồ",
  chu_thich:
    "Dã Viên 40x40, 39 khung: thở, đi, phi bốn chân, chồm dậy ném đá, trúng đòn, chết gục sấp, giật đồ nhét túi; vượn hoang nhỏ, đuôi móc câu, túi vải xanh trên lưng",
  ngay: "2026-12-24",
  soDo: SO_DO,
  dinh: { dung: 0.4, nam: 0.5 },
  xuong: (id, k) => xuongVien(id, k, SO_DO),
  ve: (id, k) => veVien(DA_VIEN_VE, id, k),
};
