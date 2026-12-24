// Huyết Sát Chân Truyền (Q-24), 54x52: chân truyền Kết Đan, tóc trắng buộc cao, mặt trắng bệch vệt máu dọc, áo bào đỏ tươi cổ trắng, áo choàng đen lót đỏ.
// Đánh: vung tay hất lưỡi liềm máu. Động tác riêng: LIẾM MÁU trên mu bàn tay, ngửa mặt cười, sát khí bốc lên.
import { bam, tong } from "../so-sanh-opus-56/net.mjs";
import { lop } from "./bon-chan.mjs";
import { haiChan, haiTay, xuongVien } from "./xuong-vien.mjs";
import { soKhung, theMoi, veDai, veMong, veNguoi, vetCao } from "./xuong-nguoi.mjs";

const AO = [0x3a060a, 0x660c12, 0x96161c, 0xc42828, 0xe44c40, 0xf88468, 0xffc4a4];
const CHOANG = [0x08060c, 0x16101a, 0x281c2c, 0x443044];
const TOC = [0x7c7480, 0xaca6b0, 0xd8d4da, 0xf6f4f6, 0xffffff];
const TRANG = [0x9c8c88, 0xd8ccc4, 0xf8f0e8];
const MAU = [0xb01020, 0xff5048];
const SO_DO = {
  rong: 54,
  dat: 46,
  hong: [22.6, 33.4],
  than: 1.54,
  dai: 9.6,
  co: [7.8, 0.04],
  dui: [5.6, 6],
  tay: [6, 6.2],
  chanX: [20.4, 25.6],
  tayV: [
    [5.4, 7.6],
    [8, 5.4],
  ],
  r: { hong: 4.6, bung: 4.7, vai: 5.2, so: 5.8, tay: 2.2, chan: 2.4 },
  saiDi: 7.6,
  saiChay: 12,
  truDi: 0.62,
  truChay: 0.42,
  nhac: 2.4,
  ngua: true,
  dong: {
    danh: (k) =>
      [
        { x: -0.8, y: 0.8, than: 0, tay: haiTay([2, 7], [6, 4]) },
        {
          x: -2.6,
          y: 1.8,
          than: 0.18,
          dau: -0.04,
          chan: haiChan([-2, 1.4]),
          tay: haiTay([-9, -5], [7, 2]),
        },
        {
          x: -0.6,
          y: 0.8,
          than: 0.02,
          ham: 0.4,
          chan: haiChan([-2.4, 2.6]),
          tay: haiTay([-3, -11], [-4, 5]),
        },
        {
          x: 2.4,
          y: 1.8,
          than: -0.32,
          dau: 0.06,
          ham: 0.9,
          chan: haiChan([-3.6, 4.6]),
          tay: haiTay([11, -1], [-8, 3]),
        },
        {
          x: 2.4,
          y: 2.2,
          than: -0.36,
          dau: 0.06,
          ham: 0.6,
          chan: haiChan([-3.6, 4.6]),
          tay: haiTay([8, 8], [-9, 1]),
        },
        { x: 0.8, y: 0.8, than: -0.1, chan: haiChan([-1.2, 1.6]), tay: haiTay([4, 8.4], [4, 7]) },
      ][k],
    rieng: (k) =>
      [
        { y: 0.2, dau: -0.08, tay: haiTay([6.6, -1], [5, 8]) },
        { y: 0.4, than: 0.02, dau: -0.12, mat: 0, ham: 0.5, tay: haiTay([7, -5.6], [4, 9]) },
        { y: 0.2, than: 0.06, dau: 0.06, mat: 0, ham: 0.5, tay: haiTay([7.4, -7.4], [3, 9]) },
        { y: -0.4, than: 0.16, dau: 0.4, ham: 1, tay: haiTay([-8, 4], [9, 4]) },
        { y: -0.6, than: 0.2, dau: 0.46, ham: 0.7, tay: haiTay([-9, 1], [10, 1]) },
        { y: 0.2, than: 0.04, dau: 0.1, tay: haiTay([2, 8], [8, 5]) },
      ][k],
  },
};
const VE = {
  w: 54,
  h: 52,
  soDo: SO_DO,
  R: AO,
  D: [0x6c5458, 0xb09a98, 0xdccac4, 0xf6ebe4, 0xffffff],
  quan: CHOANG,
  giay: CHOANG,
  vay: { toi: 0.5, r: [4.8, 3.7], gau: TRANG },
  loe: 1.5,
  mat: 0xd00c1c,
  trong: 0xffd8d0,
  may: 0x5a4a54,
  rang: 0xffffff,
  vien: 0x10060a,
  sauLung(v, x, k, id) {
    const lac = Math.sin((k / soKhung(id)) * 2 * Math.PI);
    const bay =
      {
        di: 0.3,
        chay: 1,
        danh: [0, 0.1, 0.4, 1, 0.8, 0.3][k],
        rieng: [0, 0, 0.1, 0.5, 0.7, 0.2][k],
      }[id] ?? 0;
    const nam = id === "chet" && k > 2;
    const [a, b] = x.vai;
    // áo choàng: mảng rộng từ hai vai xuống gần gót, mép dưới răng cưa, lót đỏ ở mép trong
    const dat = SO_DO.dat;
    const day = nam ? dat - 0.4 : Math.min(dat - 1, b + 21 - bay * 6);
    const lui = nam ? -6 : 4 + bay * 9 + lac * 1.2;
    const X = (m) => Math.max(2.6, m);
    const P = [
      [a + 3, b - 2],
      [a - 4, b - 3],
      [X(a - 5.6 - lui * 0.5), (b + day) / 2],
      [X(a - 6 - lui), day - 1],
      [X(a - 3.6 - lui), day - 3],
      [X(a - 1.4 - lui * 0.8), day],
      [X(a + 1 - lui * 0.6), day - 2.4],
      [a + 3 - lui * 0.3, day - 0.4],
    ];
    lop(v, (t) =>
      t.da(P, (m, n) => tong(CHOANG, 0.72 - (n - b) * 0.012 + Math.sin(m * 1.1 + n * 0.16) * 0.18)),
    );
    v.net([P[7], [a + 1.4 - lui * 0.1, (b + day) / 2], P[0]], AO[2]);
    // đuôi tóc trắng buộc cao
    const r = SO_DO.r.so;
    const g = nam ? [x.dau[0] - r * 0.6, x.dau[1] - 1] : [x.dau[0] - r * 0.8, x.dau[1] - r * 0.9];
    veDai(
      v,
      g,
      nam ? [3, 2] : [3, 4, 4.4, 4.4, 3.6],
      nam ? 2.9 : 2.3 + bay * 0.6,
      nam ? 2.6 : 1.45 + bay * 1.2 + lac * 0.14,
      [1.7, 0.7],
      TOC,
      dat,
      0.2,
    );
  },
  trenThan(v, x) {
    const { T } = x;
    lop(
      v,
      (t) =>
        t.da([T(5.6, -1), T(5.6, 4.4), T(-1.6, 3), T(-1.6, 1.4)], (a, b) =>
          v.dac(a, b) ? TRANG[2] : null,
        ),
      { dam: 0.2 },
    );
    v.net([T(5, 1.8), T(1.6, 2.2), T(-1.6, 2.2)], AO[2]);
    for (let w = -5; w <= 5.2; w += 0.5)
      for (const [u, c] of [
        [-3.4, CHOANG[2]],
        [-4.4, CHOANG[0]],
      ]) {
        const [a, b] = T(u, w);
        if (v.dac(Math.round(a), Math.round(b))) v.px(a, b, w > 1.4 && w < 3.4 ? 0xe8c050 : c);
      }
  },
  trenDau(v, x, D, r) {
    lop(
      v,
      (t) =>
        t.khoi(
          [
            [...D(-r * 0.44, -r * 0.5), r * 0.68, ...D(r * 0.2, -r * 0.8), r * 0.42],
            [...D(-r * 0.76, r * 0.1), r * 0.4],
            [...D(-r * 0.76, -r * 1.06), r * 0.34],
          ],
          (a, b, s) => tong(TOC, s * 0.9),
          { dinh: 0.35, day: 2.4 },
        ),
      { dam: 0.3 },
    );
    // dải buộc tóc đỏ + ba lọn tối cho thấy đây là tóc chải ngược
    v.net([D(-r * 0.5, -r * 1.2), D(-r * 0.96, -r * 0.62)], MAU[0]);
    for (const i of [0, 1, 2])
      v.net(
        [
          D(r * (0.4 - i * 0.24), -r * (0.86 - i * 0.2)),
          D(-r * (0.36 + i * 0.12), -r * (0.8 - i * 0.34)),
        ],
        TOC[1],
      );
    // vệt máu vẽ dọc từ trán qua mắt
    v.net([D(r * 0.62, -r * 0.62), D(r * 0.66, r * 0.4)], MAU[0]);
  },
  cam(v, x) {
    veMong(v, x.chan[2], MAU, 2);
    veMong(v, x.chan[0], MAU, 3);
  },
  sau(v, x, D, k, id) {
    const [a, b] = x.chan[0].ban;
    if (id === "danh") {
      if (k === 1 || k === 2)
        for (let i = 0; i < 9; i++) {
          const g = i * 0.7 + k;
          v.px(
            Math.max(2, a + Math.cos(g) * (5 - k)),
            Math.max(2, b + Math.sin(g) * (5 - k)),
            MAU[i % 2],
          );
        }
      if (k === 3) vetCao(v, [a - 10, b], 17, -1.2, 0.9, MAU, 4);
      // lưỡi liềm máu rời tay bay đi
      if (k === 4) vetCao(v, [a - 5, b - 8], 14.6, -0.8, 0.8, MAU, 3);
      return;
    }
    if (id === "rieng") {
      if (k === 1 || k === 2) {
        const m = D(SO_DO.r.so * 0.9, SO_DO.r.so * 0.66).map(Math.floor);
        v.px(...m, 0xff7080); // lưỡi
        v.px(m[0] + 1, m[1], 0xe04860);
      }
      if (k > 2)
        for (let i = 0; i < 16; i++) {
          // sát khí: vệt đỏ bốc thẳng quanh thân
          const m = x.hong[0] - 15 + i * 2;
          const cao = (4 + bam(i, k) * 15) * (k === 5 ? 0.4 : 1);
          const n = SO_DO.dat - bam(i, 3) * 14;
          for (let j = 0; j < cao; j++) {
            const y = Math.round(n - j);
            if (m > 1 && m < v.w - 2 && y > 1 && !v.dac(Math.round(m), y))
              v.phu(m, y, MAU[j < 3 ? 1 : 0], 0.75 * (1 - j / cao) + 0.1);
          }
        }
      return;
    }
    if (id === "chet" && k > 2)
      for (let i = -k * 2.4; i <= k * 2.4; i++)
        v.phu(x.vai[0] + 2 + i, SO_DO.dat + 0.6, 0x8c0c18, 0.75);
  },
};
export const HUYET_SAT_CHAN_TRUYEN = {
  ma: "Q-24",
  the: theMoi("Q-24", "Huyết Sát Chân Truyền", 54, 52),
  w: 54,
  h: 52,
  rieng: "Liếm máu",
  chu_thich:
    "Huyết Sát Chân Truyền 54x52, 39 khung: thở, đi, chạy, hất lưỡi liềm máu, trúng đòn, chết ngã trên áo choàng, liếm máu trên tay rồi cười bốc sát khí; tóc trắng, áo đỏ, choàng đen",
  ngay: "2026-12-24",
  soDo: SO_DO,
  xuong: (id, k) => xuongVien(id, k, SO_DO),
  ve: (id, k) => veNguoi(VE, id, k),
};
