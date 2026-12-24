// Huyết Mị (Q-22), 50x48: bóng máu dáng thiếu nữ, tóc đen dài chấm lưng cài trâm, váy hồng thẫm dài chấm đất, tay áo rộng.
// Đánh (đạn máu chậm): vuốt tay áo tụ cầu máu rồi hất đi. Động tác riêng: HUYẾT VŨ, xoay người, dải lụa máu lượn quanh.
import { tong } from "../so-sanh-opus-56/net.mjs";
import { lop } from "./bon-chan.mjs";
import { haiChan, haiTay, xuongVien } from "./xuong-vien.mjs";
import { soKhung, theMoi, veCau, veDai, veNguoi } from "./xuong-nguoi.mjs";

const VAY = [0x2c0818, 0x541030, 0x821c4a, 0xb03064, 0xd45484, 0xf088ac, 0xffc4d6];
const TOC = [0x0a0610, 0x1a1020, 0x30203a, 0x584060];
const LUA = [0x8c1030, 0xe02c50, 0xff90a0];
const NGOC = [0x9c6a1c, 0xe8c058, 0xfff0b0];
const SO_DO = {
  rong: 50,
  dat: 42,
  hong: [21, 30],
  than: 1.52,
  dai: 8.4,
  co: [7.2, 0.02],
  dui: [5.4, 5.8],
  tay: [5.2, 5.4],
  chanX: [19.4, 23],
  tayV: [
    [5, 6.4],
    [7.4, 4.6],
  ],
  r: { hong: 3.8, bung: 3.5, vai: 3.9, so: 5.4, tay: 1.7, chan: 1.9 },
  saiDi: 5.6,
  saiChay: 9,
  truDi: 0.64,
  truChay: 0.44,
  nhac: 1.6,
  ngua: true,
  dong: {
    danh: (k) =>
      [
        { x: -0.6, y: 0.4, than: 0.04, tay: haiTay([3, 6], [6, 3]) },
        { x: -1.6, y: 0.8, than: 0.16, dau: 0.08, tay: haiTay([-6, -1], [4, -5]) },
        { x: -1, y: 0.4, than: 0.1, dau: 0.1, ham: 0.4, tay: haiTay([-4, -7.4], [6, -6]) },
        {
          x: 1.4,
          y: 0.8,
          than: -0.2,
          ham: 0.6,
          chan: haiChan([-2, 2.6]),
          tay: haiTay([10, -1.6], [-6, 4]),
        },
        {
          x: 1.4,
          y: 1,
          than: -0.22,
          dau: -0.04,
          ham: 0.4,
          chan: haiChan([-2, 2.6]),
          tay: haiTay([10, 2.6], [-7, 2]),
        },
        { x: 0.4, y: 0.4, than: -0.06, tay: haiTay([6.6, 5.6], [2, 7]) },
      ][k],
    rieng: (k) =>
      [
        { y: 0.4, than: 0.02, dau: -0.06, mat: 0, tay: haiTay([3, -4], [4, -6]) },
        { y: -0.4, than: 0.1, dau: 0.1, mat: 0, tay: haiTay([-7, -6], [8, -7]) },
        { y: -0.8, than: 0.14, dau: 0.16, mat: 0, tay: haiTay([-9.4, 0], [10, -1]) },
        { y: -0.6, than: 0.04, dau: 0.06, tay: haiTay([9.6, -4], [-9, -4]) },
        { y: 0, than: -0.04, dau: 0, tay: haiTay([8, 2], [-7, 3]) },
        { y: 0.4, tay: haiTay([5, 5], [6, 5.4]) },
      ][k],
  },
};
const VE = {
  w: 50,
  h: 48,
  soDo: SO_DO,
  R: VAY,
  D: [0x6a4048, 0xb88088, 0xe4b8b4, 0xf8dcd4, 0xfff4ee],
  quan: VAY,
  giay: [0x2c0818, 0x541030, 0x821c4a, 0xb03064],
  vay: { toi: 0.86, r: [3.8, 3.7], gau: [0x9c3c60, 0xe88cac, 0xffd8e4] },
  loe: 1.55,
  mat: 0xd01040,
  may: 0x2a1424,
  rang: 0xffffff,
  vien: 0x14060e,
  sauLung(v, x, k, id) {
    // tóc dài: buông xuống lưng, bay ra sau khi chạy / lao; nằm thì xoã trên đất
    const n = soKhung(id);
    const lac = Math.sin((k / n) * 2 * Math.PI);
    const bay =
      {
        di: 0.25,
        chay: 1,
        danh: [0, -0.1, 0.1, 0.9, 0.5, 0.2][k],
        rieng: [0, 0.4, 0.9, 0.8, 0.5, 0.1][k],
      }[id] ?? 0;
    const r = SO_DO.r.so;
    const [a, b] = x.dau;
    const nam = id === "chet" && k > 2;
    const h0 = nam ? 2.9 : Math.PI / 2 + 0.34 + bay * 0.5;
    const h1 = nam ? 2.6 : Math.PI / 2 + 0.06 + bay * 1.1 + lac * 0.16;
    veDai(
      v,
      [a - r * 0.4, b - r * 0.1],
      nam ? [3, 2.4] : [4, 4.4, 4.4, 4, 3.4],
      h0,
      h1,
      [r * 0.66, 1.1],
      TOC,
      SO_DO.dat,
    );
  },
  trenThan(v, x) {
    const { T } = x;
    // cổ áo chéo trắng, thắt lưng rộng có nơ vàng
    v.net([T(4.6, 1.6), T(1.4, 3), T(-1, 2)], 0xffe8ee);
    v.net([T(4.6, 0.4), T(1.4, 1.8), T(-1, 0.8)], VAY[1]);
    for (let w = -4; w <= 4.2; w += 0.5)
      for (const [u, c] of [
        [-1.8, NGOC[1]],
        [-2.8, LUA[0]],
        [-3.8, NGOC[0]],
      ]) {
        const [a, b] = T(u, w);
        if (v.dac(Math.round(a), Math.round(b))) v.px(a, b, c);
      }
  },
  trenDau(v, x, D, r) {
    lop(
      v,
      (t) => {
        t.khoi(
          [
            [...D(-r * 0.4, -r * 0.5), r * 0.7, ...D(r * 0.24, -r * 0.76), r * 0.42],
            [...D(-r * 0.7, r * 0.16), r * 0.46],
            [...D(-r * 0.5, -r * 1.24), r * 0.4],
          ],
          (a, b, s) => tong(TOC, s * 0.86),
          { dinh: 0.35, day: 2.4 },
        );
        // lọn mai trước tai
        t.net([D(r * 0.16, -r * 0.3), D(r * 0.02, r * 0.5), D(r * 0.1, r * 1.05)], TOC[1]);
      },
      { dam: 0.3 },
    );
    // trâm vàng + bông hoa máu
    v.net([D(-r * 0.94, -r * 1.16), D(-r * 0.1, -r * 1.02)], NGOC[1]);
    for (const [a, b, c] of [
      [-0.05, -1.05, LUA[2]],
      [0.12, -1.2, LUA[1]],
      [0.14, -0.92, LUA[1]],
      [-0.96, -0.94, NGOC[2]],
    ])
      v.px(...D(a * r, b * r), c);
  },
  sau(v, x, D, k, id) {
    const r = SO_DO.r.so;
    v.px(...D(r * 0.62, r * 0.56).map(Math.floor), x.p.ham > 0.35 ? 0x5a0818 : LUA[1]); // môi đỏ
    const g = x.chan[0].ban;
    if (id === "danh") {
      if (k === 1 || k === 2) veCau(v, [g[0] + 1, g[1] - 3], k === 1 ? 1.6 : 2.8, LUA);
      if (k === 3) veCau(v, [Math.min(43, g[0] + 5), g[1] - 0.6], 3, LUA, 5);
      if (k === 4) veCau(v, [45, g[1] - 4], 2.2, LUA, 8);
      return;
    }
    if (id === "rieng" && k > 0 && k < 5) {
      // hai dải lụa máu lượn vòng quanh thân, phần sau lưng bị thân che
      const [cx, cy] = [x.hong[0] + 0.6, x.hong[1] - 3];
      for (const h of [0, 1])
        for (let i = 0; i < 90; i++) {
          const u = i / 90;
          const q = h * Math.PI + k * 1.25 + u * 4.2;
          const m = cx + Math.cos(q) * (11 + 6 * u);
          const n = cy + Math.sin(q) * 4 - 9 + u * 18 + h * 2;
          if (m < 2 || m > v.w - 3 || n < 2 || n > SO_DO.dat) continue;
          if (Math.sin(q) < 0 && v.dac(Math.round(m), Math.round(n))) continue;
          v.px(m, n, LUA[u < 0.12 ? 2 : 1]);
          if (u < 0.85) v.px(m, n + 1, LUA[0]);
        }
      return;
    }
    if (id === "chet" && k > 2)
      for (let i = -k * 2.4; i <= k * 2.4; i++)
        v.phu(x.vai[0] + 2 + i, SO_DO.dat + 0.6, LUA[0], 0.75);
  },
};
export const HUYET_MI = {
  ma: "Q-22",
  the: theMoi("Q-22", "Huyết Mị", 50, 48),
  w: 50,
  h: 48,
  rieng: "Huyết vũ",
  chu_thich:
    "Huyết Mị 50x48, 39 khung: thở, đi, chạy tóc bay, tụ cầu máu hất đi, trúng đòn, chết ngã ngửa tóc xoã, múa xoay dải lụa máu; thiếu nữ váy hồng thẫm, tóc đen dài cài trâm",
  ngay: "2026-12-24",
  soDo: SO_DO,
  xuong: (id, k) => xuongVien(id, k, SO_DO),
  ve: (id, k) => veNguoi(VE, id, k),
};
