// Luyện Huyết Đệ Tử (Q-19), 50x48: đệ tử ngoại môn áo đỏ thẫm viền vàng, tóc búi, mười móng nhuộm máu, một mắt đỏ rực.
// Đánh: gồng thấp rồi lao cào. Động tác riêng: HUYẾT TẾ, quỳ xuống rạch ngực, máu xoáy lên quanh thân.
import { bam, tong } from "../so-sanh-opus-56/net.mjs";
import { lop } from "./bon-chan.mjs";
import { haiChan, haiTay, xuongVien } from "./xuong-vien.mjs";
import { soKhung, veMong, veNguoi, vetCao } from "./xuong-nguoi.mjs";

const AO = [0x2a0a10, 0x4c1018, 0x741a22, 0x9c2a2c, 0xc04238, 0xdc6a50, 0xf0a080];
const VANG = [0x6a4010, 0xb07c20, 0xe8bc48, 0xffe898];
const MAU = [0xb0101c, 0xff4a48];
const TOC = [0x0e0a12, 0x1e1822, 0x36303c, 0x5a5464];
const SO_DO = {
  rong: 50,
  dat: 42,
  hong: [20.6, 30.6],
  than: 1.5,
  dai: 8.6,
  co: [7.4, 0.06],
  dui: [5, 5.4],
  tay: [5.4, 5.8],
  chanX: [18.8, 23.4],
  tayV: [
    [6.6, 5.6],
    [8.6, 3.6],
  ],
  r: { hong: 4.6, bung: 4.6, vai: 4.8, so: 5.6, tay: 2.1, chan: 2.3 },
  saiDi: 7,
  saiChay: 11,
  truDi: 0.62,
  truChay: 0.42,
  nhac: 2.4,
  ngua: true,
  dong: {
    danh: (k) =>
      [
        { x: -1.4, y: 1.4, than: -0.12, chan: haiChan([-1.4, 1]), tay: haiTay([-2, 5], [7, 3]) },
        {
          x: -2.6,
          y: 3,
          than: -0.3,
          dau: 0.14,
          ham: 0.4,
          chan: haiChan([-3, 1.6]),
          tay: haiTay([-8.6, -3], [6.6, 4]),
        },
        {
          x: 1.6,
          y: 1.4,
          than: -0.42,
          dau: 0.2,
          ham: 1,
          chan: haiChan([-4.4, 5]),
          tay: haiTay([2, -10], [-6, 4]),
        },
        {
          x: 4,
          y: 2,
          than: -0.5,
          dau: 0.16,
          ham: 1,
          chan: haiChan([-4.6, 6.4]),
          tay: haiTay([10, 2.6], [-8, 1]),
        },
        {
          x: 3.6,
          y: 2.4,
          than: -0.44,
          dau: 0.1,
          ham: 0.5,
          chan: haiChan([-4, 6]),
          tay: haiTay([6, 8.4], [-6, 4]),
        },
        { x: 1.2, y: 1, than: -0.16, chan: haiChan([-1.4, 2]), tay: haiTay([4, 7.6], [6, 5]) },
      ][k],
    // giơ móng -> cào ngực, khuỵu -> quỳ ngửa mặt, máu xoáy -> bung tay -> đứng lên -> yên
    rieng: (k) =>
      [
        { y: 0.4, dau: 0.1, tay: haiTay([5, -6], [7, -3]) },
        {
          y: 4,
          than: -0.16,
          dau: -0.2,
          mat: 0,
          ham: 0.6,
          chan: haiChan([-2.4, 1]),
          tay: haiTay([3.4, 3], [4.6, 1.6]),
        },
        {
          y: 6,
          than: 0.1,
          dau: 0.4,
          mat: 0,
          ham: 1,
          chan: haiChan([-3.4, 1.4]),
          tay: haiTay([4, 3.6], [5, 2.4]),
        },
        {
          y: 5.4,
          than: 0.18,
          dau: 0.5,
          ham: 1,
          chan: haiChan([-3.4, 1.4]),
          tay: haiTay([-7.4, -5], [9.4, -5]),
        },
        {
          y: 2,
          than: 0.06,
          dau: 0.2,
          ham: 0.4,
          chan: haiChan([-1.6, 1]),
          tay: haiTay([-5.6, 2], [9.6, 0]),
        },
        { y: 0.4, than: 0, tay: haiTay([5, 7], [8.4, 4]) },
      ][k],
  },
};
const VE = {
  w: 50,
  h: 48,
  soDo: SO_DO,
  R: AO,
  D: [0x5a2c28, 0x9c6450, 0xd09a78, 0xecc4a0, 0xfce4c8],
  quan: [0x120c14, 0x221a26, 0x362c3a, 0x4e4252],
  giay: [0x0e0a10, 0x1e1820, 0x342c36, 0x50465a],
  vay: { toi: 0.42, r: [4.6, 3.5], gau: VANG },
  loe: 1.35,
  mat: 0xff2a20,
  trong: 0xffb0a0,
  may: 0x1a1018,
  rang: 0xfff8f0,
  vien: 0x12060a,
  sauLung(v, x, k, id) {
    // hai dải đai bay sau lưng
    const bay = { di: 2, chay: 6, danh: 4 }[id] ?? 0;
    const lac = Math.sin((k / soKhung(id)) * 2 * Math.PI);
    const [a, b] = x.T(-3.4, -4);
    for (const i of [0, 1])
      v.net(
        [
          [a, b + i],
          [a - 2.4 - bay * 0.5, Math.min(SO_DO.dat, b + 4 + i - bay * 0.3 + lac)],
          [Math.max(2, a - 3 - bay), Math.min(SO_DO.dat, b + 8.4 + i * 1.6 - bay * 0.8 - lac)],
        ],
        VANG[1 + i],
      );
  },
  trenThan(v, x) {
    const { T } = x;
    // vạt áo chéo + đai vàng
    v.net([T(5, 2.4), T(1, 3.4), T(-3, 1.6)], VANG[2]);
    v.net([T(5, 1), T(1, 2.2), T(-3, 0.4)], AO[1]);
    for (let w = -4.6; w <= 4.8; w += 0.5) {
      const [a, b] = T(-3.8, w);
      if (v.dac(Math.round(a), Math.round(b))) {
        v.px(a, b, VANG[w > 1 ? 3 : 2]);
        v.px(...T(-4.8, w), VANG[1]);
      }
    }
  },
  trenDau(v, x, D, r) {
    lop(
      v,
      (t) => {
        t.khoi(
          [
            [...D(-r * 0.42, -r * 0.52), r * 0.68, ...D(r * 0.2, -r * 0.78), r * 0.44],
            [...D(-r * 0.74, r * 0.1), r * 0.42],
            [...D(-r * 0.44, -r * 1.5), r * 0.36],
          ],
          (a, b, s) => tong(TOC, s * 0.8),
          { dinh: 0.35, day: 2.4 },
        );
      },
      { dam: 0.3 },
    );
    v.px(...D(-r * 0.6, -r * 1.16), VANG[2]);
    v.px(...D(-r * 0.3, -r * 1.16), VANG[3]);
    v.net([D(r * 0.6, -r * 0.8), D(r * 0.84, -r * 0.3)], TOC[1]); // lọn tóc trước trán
  },
  cam(v, x) {
    veMong(v, x.chan[2], MAU, 2);
    veMong(v, x.chan[0], MAU, 3);
  },
  sau(v, x, D, k, id) {
    const [a, b] = x.chan[0].ban;
    if (id === "danh" && k === 3) vetCao(v, [a - 8, b - 1], 13, -1.35, 0.7, MAU, 3);
    if (id === "danh" && k === 4) vetCao(v, [a - 7, b - 6], 12, -0.6, 0.9, MAU, 1.6);
    if (id === "tho" || id === "di") {
      // giọt máu rơi khỏi đầu móng
      const t = k / soKhung(id);
      const y = b + 3 + t * t * 12;
      if (y < SO_DO.dat) v.px(a + 2.6, y, MAU[0]);
    }
    if (id === "rieng" && k > 0 && k < 5) {
      const cao = [0, 10, 24, 34, 20][k];
      for (let i = 0; i < 90; i++) {
        const u = i / 90;
        const g = u * 15 + k * 1.2;
        const [m, n] = [
          x.hong[0] + 1 + Math.cos(g) * (13 - u * 5),
          SO_DO.dat - u * cao + Math.sin(g) * 2,
        ];
        if (n < 2 || (Math.sin(g) < 0 && v.dac(Math.round(m), Math.round(n)))) continue;
        v.phu(m, n, MAU[bam(i, 3) > 0.6 ? 1 : 0], 0.95 - u * 0.4);
        v.phu(m, n - 1, MAU[0], 0.6 - u * 0.3);
      }
    }
    if (id === "chet" && k > 2)
      for (let i = -k * 2; i <= k * 2; i++) v.phu(x.vai[0] + i, SO_DO.dat + 0.6, 0x7c0c18, 0.7);
  },
};
const the = (doi_tuong, ma, co_goc) => ({
  doi_tuong,
  nhom: "Q",
  hien_tai: {
    anh: `${ma}/hien-tai.png`,
    chu_thich: "hình đang dùng trong game, một thế đứng",
    co_goc,
  },
});
export const LUYEN_HUYET_DE_TU = {
  ma: "Q-19",
  the: the("Luyện Huyết Đệ Tử", "Q-19", [50, 48]),
  w: 50,
  h: 48,
  rieng: "Huyết tế",
  chu_thich:
    "Luyện Huyết Đệ Tử 50x48, 39 khung: thở, đi, chạy, gồng rồi lao cào, trúng đòn, chết ngã ngửa, quỳ huyết tế máu xoáy quanh thân; áo đỏ thẫm viền vàng, tóc búi, móng máu",
  ngay: "2026-12-24",
  soDo: SO_DO,
  xuong: (id, k) => xuongVien(id, k, SO_DO),
  ve: (id, k) => veNguoi(VE, id, k),
};
