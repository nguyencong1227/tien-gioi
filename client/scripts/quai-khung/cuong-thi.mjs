// Cương Thi (Q-21), 62x60: xác quan lại da xám xanh cứng như sắt, mũ quan, bùa vàng dán trán, hai tay duỗi thẳng ra trước, NHẢY cứng cả hai chân cùng lúc.
// Đánh: giơ hai tay rồi bổ móng xuống. Động tác riêng: BÙA RUNG, lá bùa bật lên, mắt xanh loé, thở ra thi khí.
import { bam, tong } from "../so-sanh-opus-56/net.mjs";
import { lop } from "./bon-chan.mjs";
import { buocChan } from "./dong-tac.mjs";
import { haiChan, haiTay, xuongVien } from "./xuong-vien.mjs";
import { veMong, veNguoi, vetCao } from "./xuong-nguoi.mjs";

const AO = [0x0e1620, 0x1a2836, 0x283c4c, 0x3a5464, 0x52707e, 0x74949c, 0xa0bcbc];
const DAI = [0x4a3414, 0x8a6a28, 0xc8a048, 0xf0d488];
const MU = [0x08080e, 0x16161e, 0x2a2a36, 0x46465a];
const BUA = [0xc89830, 0xf0cc58, 0xffeca0];
const MONG = [0x9ab88c, 0xe4f4c0];
const KHI = [0xa89a50, 0xf0e8a4];
// tay duỗi thẳng ra trước, gần như không gập khuỷu
const DUOI = (y = 0, dx = 0) => haiTay([15 + dx, y + 0.6], [15.4 + dx, y - 1]);
const nhay = (id) => (k, t) => {
  // cả hai chân cùng pha: chạm đất thì lùi đều, rồi bật cả người lên
  const chay = id === "chay";
  const tru = chay ? 0.5 : 0.62;
  const sai = chay ? SO_DO.saiChay : SO_DO.saiDi;
  const c = buocChan(t, tru, sai, chay ? 7 : 4.4);
  const bat = t < tru ? 0 : Math.sin(((t - tru) / (1 - tru)) * Math.PI);
  const nen = t < tru ? Math.sin((t / tru) * Math.PI) : 0;
  return {
    chan: [c, { ...c }],
    y: 1.7 * nen - bat * (chay ? 5.6 : 3.4),
    than:
      (chay ? -0.12 : -0.04) +
      (t < tru ? 0.09 * (0.5 - t / tru) * -2 : 0.09 * (1 - 2 * ((t - tru) / (1 - tru)))),
    dau: -0.05 * nen,
    tay: DUOI(1.6 * nen - bat * 1.6 + (chay ? -1.4 : 0)),
  };
};
const SO_DO = {
  rong: 62,
  dat: 53,
  hong: [22, 38.6],
  than: 1.54,
  dai: 11.6,
  co: [8.8, 0.04],
  dui: [6.6, 7],
  tay: [7.8, 8],
  chanX: [20.6, 25],
  tayV: [
    [15, 0.6],
    [15.4, -1],
  ],
  r: { hong: 6, bung: 6.2, vai: 6.2, so: 6.8, tay: 2.8, chan: 3 },
  saiDi: 7.4,
  saiChay: 9.6,
  truDi: 0.62,
  truChay: 0.5,
  nhac: 4,
  ngua: true,
  dong: {
    tho: (k) => ({ dau: [0, -0.03, -0.05, -0.02][k], mat: 1, tay: DUOI([0, 0.5, 0.9, 0.4][k]) }),
    di: nhay("di"),
    chay: nhay("chay"),
    danh: (k) =>
      [
        { x: -1, y: 1.4, than: 0.05, tay: DUOI(-4, -1) },
        {
          x: -2.4,
          y: 1.6,
          than: 0.16,
          dau: 0.1,
          ham: 0.6,
          tay: haiTay([7.4, -13.4], [9.4, -12.4]),
        },
        { x: -0.6, y: 0.4, than: 0.04, dau: 0.04, ham: 1, tay: haiTay([11.4, -10.6], [13, -9]) },
        {
          x: 2.6,
          y: 1.6,
          than: -0.28,
          dau: 0.06,
          ham: 1,
          chan: haiChan([-1.4, 3]),
          tay: haiTay([14, 6.4], [15, 4]),
        },
        {
          x: 2.6,
          y: 2.2,
          than: -0.32,
          dau: 0,
          ham: 0.6,
          chan: haiChan([-1.4, 3]),
          tay: haiTay([11.4, 10], [13, 8.6]),
        },
        { x: 0.6, y: 0.6, than: -0.08, tay: DUOI(4) },
      ][k],
    trung: (k) =>
      [
        { x: -2.4, than: 0.22, dau: 0.26, ham: 0.8, tay: DUOI(-6.4, -1) },
        { x: -3, y: 0.6, than: 0.14, dau: 0.1, ham: 0.3, tay: DUOI(-3) },
        { x: -1.2, y: 0.4, than: 0.04, tay: DUOI(-1) },
      ][k],
    // cứng đờ như khúc gỗ: chao -> nghiêng -> đổ thẳng ra sau, tay vẫn duỗi rồi mới buông
    chet: (k) => {
      const h = SO_DO.dat - SO_DO.hong[1] - SO_DO.r.hong;
      return [
        { x: -0.6, than: 0.12, dau: 0.2, ham: 1, mat: 0, tay: DUOI(-5, -1) },
        {
          x: 0.6,
          y: h * 0.1,
          than: 0.34,
          dau: 0.05,
          ham: 0.6,
          mat: 0,
          chan: haiChan([0.6, 1]),
          tay: haiTay([12, -8], [12.6, -8.6]),
        },
        {
          x: 4,
          y: h * 0.5,
          goc: 2.2,
          dau: 0,
          ham: 0.5,
          mat: 0,
          chan: haiChan([6, 5.4], [3, 1.6]),
          tay: haiTay([8.6, -12], [9.4, -11.6]),
        },
        {
          x: 10.8,
          y: h,
          goc: 2.86,
          dau: 0,
          ham: 0.4,
          mat: 0,
          chan: haiChan([15.4, 13.4], [7, 5]),
          tay: haiTay([4, -14.4], [6, -13.8]),
        },
        {
          x: 10.8,
          y: h,
          goc: 3.06,
          dau: 0,
          ham: 0.4,
          mat: 0,
          chan: haiChan([16.4, 14.6], [3, 2]),
          tay: haiTay([4.4, -13.6], [7, -12.6]),
        },
        {
          x: 10.8,
          y: h + 0.4,
          goc: 3.1,
          dau: -0.05,
          ham: 0.3,
          mat: 0,
          chan: haiChan([16.6, 15], [2.4, 1.4]),
          tay: haiTay([12.6, -3], [13.4, -4.6]),
        },
      ][k];
    },
    rieng: (k) =>
      [
        { dau: -0.12, y: 0.4, tay: DUOI(1.4) },
        { dau: 0.1, y: -0.4, than: 0.05, ham: 0.4, tay: DUOI(-1.6) },
        { dau: 0.26, y: -0.8, than: 0.1, ham: 1, tay: DUOI(-4) },
        { dau: 0.2, y: -0.6, than: 0.06, ham: 1, tay: DUOI(-4.6) },
        { dau: 0.04, y: 0, ham: 0.6, tay: DUOI(-2) },
        { dau: -0.06, y: 0.4, tay: DUOI(1) },
      ][k],
  },
};
/** Lá bùa bật lên khỏi mặt bao nhiêu (0 = rủ, 1 = bay ngang). */
const bua = (id, k) =>
  ({
    tho: [0, 0.08, 0.12, 0.05],
    di: [0.1, 0.1, 0.16, 0.2, 0.1, 0.4, 0.55, 0.3],
    chay: [0.3, 0.3, 0.4, 0.7, 0.9, 0.6],
    danh: [0.2, 0.1, 0.5, 0.9, 0.5, 0.2],
    trung: [1, 0.6, 0.2],
    chet: [0.9, 0.5, 0.2, 0, 0, 0],
    rieng: [0.1, 0.5, 1.1, 0.8, 1.05, 0.4],
  })[id][k];
const VE = {
  w: 62,
  h: 60,
  soDo: SO_DO,
  R: AO,
  D: [0x26342c, 0x465a48, 0x6e8468, 0x98ac86, 0xc0ceaa],
  quan: AO,
  giay: [0x060608, 0x121218, 0x24242e, 0x3c3c4a],
  vay: { toi: 0.55, r: [6, 4.4], gau: DAI },
  loe: 1.4,
  mat: 0x50ffb0,
  trong: 0xd8ffe8,
  rang: 0xf4f0d8,
  vien: 0x06080c,
  trenThan(v, x) {
    const { T } = x;
    // bổ tử (ô vuông trước ngực), đai, cúc giữa
    lop(
      v,
      (t) =>
        t.da([T(4, 1.2), T(4, 6), T(-0.8, 6), T(-0.8, 1.2)], (a, b) =>
          v.dac(a, b) ? DAI[1 + ((a + b) % 2)] : null,
        ),
      { dam: 0 },
    );
    for (const [u, w] of [
      [2.4, 3.2],
      [1, 4.2],
      [1.4, 2.6],
      [2.6, 4.6],
    ])
      v.px(...T(u, w), 0x8c2a20);
    for (let w = -6; w <= 6.4; w += 0.5)
      for (const [u, c] of [
        [-4.4, DAI[2]],
        [-5.4, DAI[0]],
      ]) {
        const [a, b] = T(u, w);
        if (v.dac(Math.round(a), Math.round(b))) v.px(a, b, c);
      }
  },
  trenDau(v, x, D, r) {
    // tóc mai + mũ quan: vành rộng, chóp cao, ngù đỏ
    lop(
      v,
      (t) => {
        t.khoi(
          [[...D(-r * 0.66, r * 0.05), r * 0.36, ...D(-r * 0.7, r * 0.7), r * 0.2]],
          (a, b, s) => tong(MU, s * 0.7),
          { dinh: 0.4, day: 2 },
        );
        t.khoi(
          [[...D(-r * 0.4, -r * 0.95), r * 0.56, ...D(r * 0.26, -r * 0.95), r * 0.56]],
          (a, b, s) => tong(MU, s),
          { dinh: 0.4, day: 3 },
        );
        t.khoi(
          [[...D(-r * 1.1, -r * 0.56), r * 0.17, ...D(r * 1, -r * 0.56), r * 0.17]],
          (a, b, s) => tong(MU, s + 0.1),
          { dinh: 0.3, day: 1 },
        );
      },
      { dam: 0.3 },
    );
    for (const [a, b, c] of [
      [-0.05, -1.56, 0xe04030],
      [-0.2, -1.5, 0xa01c18],
      [0.1, -1.5, 0xa01c18],
      [-0.4, -0.78, 0x8c2a20],
      [0, -0.78, 0xb83828],
      [0.4, -0.78, 0x8c2a20],
    ])
      v.px(...D(a * r, b * r), c);
  },
  cam(v, x) {
    veMong(v, x.chan[2], MONG, 4, 0.34);
    veMong(v, x.chan[0], MONG, 4, 0.34);
  },
  sau(v, x, D, k, id) {
    const r = SO_DO.r.so;
    const m = bua(id, k);
    // bùa vàng: gốc ở vành mũ, rủ xuống che giữa mặt; bật lên thì vểnh ra trước. Nét đỏ là hoa văn, không phải chữ
    const [gx, gy] = [r * 0.36, -r * 0.5];
    const goc = Math.PI / 2 - m * 1.35;
    for (let i = 0; i <= r * 1.35; i += 0.5) {
      const cong = goc + Math.sin(i * 0.5) * 0.12 * m;
      for (let j = -1.5; j <= 1.5; j += 0.5) {
        const [a, b] = D(
          gx + Math.cos(cong) * i - Math.sin(cong) * j,
          gy + Math.sin(cong) * i + Math.cos(cong) * j,
        );
        if (a > v.w - 3 || b < 1) continue;
        const net = Math.abs(j) < 0.3 ? i % 3 > 0.6 : Math.abs(j) < 1.1 && Math.round(i) % 3 === 1;
        v.px(a, b, net && i > 1 ? 0xb82818 : BUA[Math.abs(j) > 1.2 ? 0 : i < 2 ? 2 : 1]);
      }
    }
    if (id === "rieng" && k > 1 && k < 5) {
      // thi khí thở ra, lan dài dần
      const [a, b] = D(r * 1.1, r * 0.6);
      const xa = [0, 0, 7, 13, 17][k];
      for (let i = 0; i < 26; i++) {
        const u = bam(i, 5);
        const q = 0.8 + u * 2.4;
        const [m0, n0] = [a + 1 + u * xa, b + (bam(i, 6) - 0.5) * (2 + u * 9) + u * 2];
        for (let e = Math.floor(-q); e <= q; e++)
          for (let f = Math.floor(-q); f <= q; f++)
            if (
              Math.hypot(e, f) <= q &&
              m0 + e < v.w - 2 &&
              m0 + e > 1 &&
              n0 + f > 1 &&
              !v.dac(Math.round(m0 + e), Math.round(n0 + f))
            )
              v.phu(m0 + e, n0 + f, KHI[f < 0 ? 1 : 0], k === 4 ? 0.5 : 0.8);
      }
    }
    if (id === "danh" && k === 3) {
      const [a, b] = x.chan[0].ban;
      vetCao(v, [a - 9, b - 2], 14, -1.3, 0.5, MONG, 2.6);
    }
    if (id === "chet" && k === 3)
      for (let i = 0; i < 12; i++) v.phu(4 + i * 3.2, SO_DO.dat - bam(i, 9) * 3, 0xc8b890, 0.6);
  },
};
export const CUONG_THI = {
  ma: "Q-21",
  the: {
    doi_tuong: "Cương Thi",
    nhom: "Q",
    hien_tai: {
      anh: "Q-21/hien-tai.png",
      chu_thich: "hình đang dùng trong game, một thế đứng",
      co_goc: [62, 60],
    },
  },
  w: 62,
  h: 60,
  rieng: "Bùa rung",
  chu_thich:
    "Cương Thi 62x60, 39 khung: đứng tay duỗi, nhảy cứng hai chân, nhảy nhanh, bổ móng, trúng đòn, chết đổ như khúc gỗ, bùa bật lên thở thi khí; áo quan xanh sẫm, mũ quan, bùa trán",
  ngay: "2026-12-24",
  soDo: SO_DO,
  xuong: (id, k) => xuongVien(id, k, SO_DO),
  ve: (id, k) => veNguoi(VE, id, k),
};
