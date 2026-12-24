// Hạt Hoàng Thủ Lăng (T-14), 149x105: TRÙM chương 8, mẹ của cả Hạt tộc. Vỏ hoá đá đen nứt lộ mạch vàng, vương miện vàng, đuôi bảy đốt đai vàng; trên lưng cõng cỗ QUAN TÀI ĐÁ xích vàng mà nó canh ba nghìn năm.
// Đánh: dựng mình giương hai càng rồi giáng xuống, cọc đá mọc dọc đất trước mặt. Động tác riêng: PHONG LĂNG ĐỘC VỰC, nắp quan tài bật mở, cột sáng ngọc dựng lên, vòng độc loang ra ngoài.
// Chết: không lật ngửa như hạt thường mà gục sấp, càng ôm đất, vẫn cõng quan tài; mạch vàng tắt.
import { bam, tong } from "../so-sanh-opus-56/net.mjs";
import { gai } from "./trum-thu.mjs";
import { haiCang, lopNho, soDoHat, tamChan, veHatKhung, xuongHat } from "./xuong-hat.mjs";
import { theMoi } from "./xuong-nguoi.mjs";

const W = 149;
const H = 105;
const VO = [0x08070a, 0x141216, 0x232024, 0x353033, 0x4c4442, 0x6e6156, 0xb09a78];
const VANG = [0x6c4008, 0xb87c14, 0xf4c030, 0xfff4b0];
const DA = [0x24242c, 0x3c3e48, 0x585c66, 0x7a7e86, 0xa2a6a8, 0xd0d2cc];
const NGOC = [0x0c5444, 0x1c9870, 0x58e0a0, 0xe0fff0];

const SO_DO = soDoHat(1.552, W, {
  tx: 38,
  ty: 47.4,
  than: [19.5, 9.8],
  cang: 1.4,
  dot: 7,
  vuon: 0.5,
  daiDuoi: 74,
  rDuoi: [5, 3.7],
  goc: [2.14, -0.72],
  dui: [11.5, 14.5],
  rChan: 2.1,
  saiDi: 8 * 1.552,
  saiChay: 12 * 1.552,
  dong: {
    // thu mình -> dựng đầu, càng giương cao -> cao nhất -> giáng xuống -> cọc đá mọc -> thu
    danh: [
      { x: -2, y: 1, nghieng: 0.04, d1: 0.1, cang: haiCang([-3, -1, 0.3, 0.5]) },
      { x: -3, y: -1, nghieng: 0.12, d0: 0.05, d1: 0.3, cang: haiCang([-3, -8, 0.8, 0.9]) },
      { x: -3, y: -2, nghieng: 0.17, d0: 0.1, d1: 0.4, cang: haiCang([-3, -11, 1, 1.1]) },
      { x: 3, y: 2, nghieng: -0.05, d0: -0.16, d1: 0.2, no: 1, cang: haiCang([4, 6, -0.4, 0.1]) },
      { x: 3, y: 2.4, nghieng: -0.05, d0: -0.1, d1: 0, no: 2, cang: haiCang([4, 7, -0.4, 0]) },
      { x: 1, y: 1, d1: 0.1, no: 3, cang: haiCang([1, 1, 0, 0.3]) },
    ],
    // hạ mình -> nắp hé -> bật nắp -> cột sáng cao nhất -> vòng độc loang -> khép
    rieng: [
      {
        x: 0,
        y: 2,
        d1: 0.1,
        nap: 0,
        vong: 0,
        chan: tamChan(0, 0.8),
        cang: haiCang([-2, 1, 0, 0.2]),
      },
      {
        x: 0,
        y: 3,
        d0: 0.14,
        d1: 0.2,
        nap: 0.3,
        cot: 0.4,
        chan: tamChan(0, 1.2),
        cang: haiCang([-3, 2, 0.1, 0.1]),
      },
      {
        x: 0,
        y: 2.6,
        d0: 0.24,
        d1: 0.3,
        nap: 0.8,
        cot: 0.8,
        vong: 0.34,
        chan: tamChan(0, 1.2),
        cang: haiCang([-2, -3, 0.5, 0.7]),
      },
      {
        x: 0,
        y: 2,
        d0: 0.28,
        d1: 0.4,
        nap: 1,
        cot: 1,
        vong: 0.68,
        chan: tamChan(0, 1.2),
        cang: haiCang([-1, -5, 0.7, 1]),
      },
      {
        x: 0,
        y: 2.4,
        d0: 0.2,
        d1: 0.3,
        nap: 0.7,
        cot: 0.5,
        vong: 1,
        chan: tamChan(0, 1),
        cang: haiCang([-1, -2, 0.4, 0.8]),
      },
      { x: 0, y: 1.2, d0: 0.06, d1: 0.1, nap: 0.12, vong: 1.2, cang: haiCang([-1, 0, 0.1, 0.4]) },
    ],
    // giật dựng -> khuỵu chân -> sụp -> gục sấp -> đuôi đổ -> yên
    chet: [
      { x: -3, y: -2, nghieng: 0.16, d0: 0.1, d1: 0.7, mat: 0, cang: haiCang([-3, -6, 0.9, 1]) },
      {
        x: -1,
        y: 4,
        nghieng: 0.03,
        d0: 0.2,
        d1: 0.5,
        mat: 0,
        tat: 0.3,
        chan: tamChan(0, 1.6),
        cang: haiCang([-2, 3, -0.2, 0.6]),
      },
      {
        x: 0,
        y: 6.4,
        nghieng: -0.03,
        d0: 0.5,
        d1: 0.2,
        bep: 0.9,
        mat: 0,
        tat: 0.6,
        chan: tamChan(0, 2.6),
        cang: haiCang([-1, 6, -0.2, 0.4]),
      },
      {
        x: 0,
        y: 8,
        d0: 0.8,
        d1: -0.3,
        bep: 0.72,
        mat: 0,
        tat: 0.85,
        chan: tamChan(0, 3.4),
        cang: haiCang([0, 8, -0.1, 0.2]),
      },
      {
        x: 0,
        y: 8.6,
        d0: 0.96,
        d1: -0.8,
        bep: 0.56,
        mat: 0,
        tat: 1,
        chan: tamChan(0, 3.8),
        cang: haiCang([0, 9, 0, 0.12]),
      },
      {
        x: 0,
        y: 9,
        d0: 1,
        d1: -1.1,
        bep: 0.48,
        mat: 0,
        tat: 1,
        chan: tamChan(0, 4),
        cang: haiCang([0, 9.4, 0, 0.05]),
      },
    ],
  },
});
const DAT = SO_DO.dat;
const trong = (a, b) => a >= 2 && a <= W - 3 && b >= 2 && b <= DAT + 0.6;

/** Quan tài đá trên lưng, hệ toạ độ thân (đơn vị gốc). `nap` 0..1 = nắp bật lên quanh bản lề phía đuôi. */
function quanTai(v, x, nap, tat) {
  const Q = (a, b) => x.B(a, b);
  const [t, p, d, c] = [-14.4, 8.6, -7.4, -15.6]; // trái, phải, đáy, miệng
  const phang = (P, mau) => v.da(P, mau);
  // thân hòm: mặt bên thuôn về hai đầu, đáy tối, khắc hàng dấu
  phang([Q(t, c), Q(p, c), Q(p - 1.4, d), Q(t + 1.4, d)], (a, b) => {
    const h = (Q(0, d)[1] - b) / (Q(0, d)[1] - Q(0, c)[1]);
    return tong(DA, 0.22 + 0.5 * h + (bam(a >> 1, b >> 1, 251) - 0.5) * 0.12);
  });
  v.net([Q(t, c), Q(t + 1.4, d)], DA[4]);
  v.net([Q(p, c), Q(p - 1.4, d)], DA[0]);
  // dấu khắc ngọc dọc hòm
  for (let i = 0; i < 5; i++) {
    const a = -11 + i * 4.1;
    const M = tat > 0.8 ? DA[1] : NGOC[nap > 0.2 || i % 2 ? 2 : 1];
    v.net([Q(a - 1, -10.4), Q(a, -13), Q(a + 1, -10.4)], M);
  }
  // lòng hòm rực lên khi mở
  if (nap > 0.05) phang([Q(t + 1, c - 1.4), Q(p - 1, c - 1.4), Q(p - 1, c), Q(t + 1, c)], NGOC[3]);
  // nắp: phiến dày gờ sáng, quay quanh mép trái
  const g = nap * 0.62;
  const N = (a, b) => {
    const [m, n] = [a - t, b]; // `b` tính từ miệng hòm
    return Q(t + m * Math.cos(g) + n * Math.sin(g), c - m * Math.sin(g) + n * Math.cos(g));
  };
  phang([N(t - 1.4, 0), N(t - 0.4, -2.6), N(p + 0.4, -2.6), N(p + 1.4, 0)], DA[3]);
  phang([N(t + 1.6, -2.6), N(t + 3.4, -4.4), N(p - 3.4, -4.4), N(p - 1.6, -2.6)], DA[4]);
  v.net([N(t - 0.4, -2.6), N(p + 0.4, -2.6)], DA[5]);
  v.net([N(t - 1.4, 0), N(p + 1.4, 0)], DA[0]);
  // xích vàng quấn hai vòng, đứt khi nắp bật
  if (nap < 0.2)
    for (const a of [-9, 2.6]) {
      const [m, n] = [Q(a, -20), Q(a + 0.6, d + 1)];
      const l = Math.hypot(n[0] - m[0], n[1] - m[1]);
      for (let i = 0; i < l; i++) {
        const [e, f] = [m[0] + ((n[0] - m[0]) * i) / l, m[1] + ((n[1] - m[1]) * i) / l].map(
          Math.floor,
        );
        v.px(e, f, VANG[i % 3 === 2 ? 0 : 2]);
        v.px(e + 1, f, VANG[i % 3 === 2 ? 1 : 3]);
        v.px(e + 2, f, VANG[i % 3 === 2 ? 0 : 1]);
      }
    }
}

const VE = {
  w: W,
  h: H,
  soDo: SO_DO,
  R: VO,
  BU: [0x3c2c1c, 0x6c5030, 0xa07c48, 0xd0ac6c],
  ngoi: [0x5c3408, 0xb87814, 0xf8c838, 0xfff8c8],
  mat: 0xffe060,
  vien: 0x060404,
  tam: 7,
  // đá nứt: mạch vàng ngoằn ngoèo, mép dưới tấm có gờ vàng cũ
  mauVo(u, w, s, i) {
    if (w > 0.26 && w < 0.4) return tong(VANG, 0.1 + s * 0.6);
    const f = u * 0.16 + Math.sin(w * 7 + i * 2.3) * 0.5 + i * 0.37;
    const nut = Math.abs(f - Math.floor(f) - 0.5);
    if (nut < 0.055 && w < 0.2) return VANG[s > 0.5 ? 2 : 1];
    return tong(VO, s * 0.9 + 0.04);
  },
  sauDuoi(v, x) {
    // đai vàng ở mỗi khớp đuôi
    for (let i = 1; i < SO_DO.dot; i++) {
      const [a, b] = x.duoi[i];
      const h = (x.huong[i - 1] + x.huong[i]) / 2;
      const r = x.rDuoi(i);
      for (let d = -r + 0.4; d <= r - 0.4; d += 0.4)
        for (const e of [-0.7, 0.3]) {
          const [m, n] = [
            a + Math.sin(h) * d + Math.cos(h) * e,
            b + Math.cos(h) * d - Math.sin(h) * e,
          ];
          const q = (d + r) / (2 * r);
          if (v.dac(Math.floor(m), Math.floor(n)))
            v.px(Math.floor(m), Math.floor(n), VANG[q < 0.3 ? 3 : q < 0.65 ? 2 : q < 0.85 ? 1 : 0]);
        }
    }
  },
  trenThan(v, x) {
    quanTai(v, x, x.p.nap ?? 0, x.p.tat ?? 0);
  },
  trenDau(v, x, D) {
    const K = x.k;
    // vành vàng + năm mũi vương miện
    for (const [a, l, e] of [
      [-3.2, 9, -2.2],
      [5, 8, -0.95],
      [-1.2, 13, -1.95],
      [3.2, 12, -1.25],
      [1.1, 17, -1.6],
    ])
      gai(v, DAT, D(a * K, (-6.4 + Math.abs(a - 1) * 0.35) * K), e - x.p.nghieng, l, 2.6, VANG);
    lopNho(
      v,
      [[...D(-3.8 * K, -6 * K), 1.7, ...D(5.4 * K, -5 * K), 1.7]],
      (a, b, s) => tong(VANG, s),
      {
        dam: 0.6,
        day: 1.6,
      },
    );
    // hai hàng mắt vàng
    for (const [a, b, r] of [
      [4.2, -1.8, 1.8],
      [7.2, -0.2, 1.3],
      [1, -2.4, 1.1],
      [4.4, 1.6, 0.8],
    ])
      for (let q = -3; q <= 3; q++)
        for (let p = -3; p <= 3; p++) {
          const l = Math.hypot(p, q);
          if (l > r + 0.8) continue;
          const [m, n] = D(a * K + p, b * K + q);
          v.px(
            Math.floor(m),
            Math.floor(n),
            !x.p.mat || l > r ? VO[0] : l < 0.8 ? 0xffffff : VANG[2],
          );
        }
  },
  cheMat: true,
  sau(v, x, _D, k, id) {
    const { p } = x;
    const phu = (a, b, c, d = 0.92, de = false) => {
      if (trong(a, b) && (de || !v.dac(Math.floor(a), Math.floor(b)))) v.phu(a, b, c, d);
    };
    if (p.no) {
      // cọc đá mọc dọc đất trước mặt, chân cọc rực vàng
      const cao = [0, 0.6, 1, 0.45][p.no];
      for (const [a, l, g] of [
        [106, 13, -1.8],
        [115, 21, -1.5],
        [125, 28, -1.35],
        [135, 20, -1.2],
        [142, 11, -1.0],
        [120, 12, -1.7],
        [130, 13, -1.3],
      ])
        gai(v, DAT, [a, DAT + 0.4], g, l * cao, 3.4, [DA[1], DA[3], DA[5], 0xffffff]);
      for (let a = 100; a < W - 4; a++)
        phu(a, DAT, VANG[1 + (bam(a >> 1, k, 252) > 0.5 ? 1 : 0)], 1, true);
      if (p.no < 3)
        for (let i = 0; i < 26; i++) {
          const g = -Math.PI * (0.1 + 0.8 * bam(i, 253));
          const l = 14 + bam(i, 254) * 20 * p.no;
          const [a, b] = [122 + Math.cos(g) * l, DAT - 4 + Math.sin(g) * l];
          phu(a, b, DA[3 + (i % 3)]);
          phu(a + 1, b, DA[2]);
          phu(a, b + 1, DA[1]);
        }
    }
    if (p.cot) {
      // cột sáng ngọc từ lòng quan tài, thưa dần lên cao; hồn khói lượn trong cột
      const [cx, cy] = x.B(-1, -15.6);
      for (let b = 2; b < cy; b++) {
        const f = (cy - b) / cy;
        if (f > p.cot * 1.05) continue;
        const r = 14 * (1 - f * 0.25) + 1.6 * Math.sin(b * 0.4 + k * 2);
        for (let a = -r; a <= r; a++) {
          const e = Math.abs(a) / r;
          const van = Math.sin(a * 0.5 + Math.sin(b * 0.16 + k) * 3);
          phu(
            cx + a,
            b,
            NGOC[e < 0.25 ? 3 : van > 0.3 ? 2 : 1],
            (0.85 - 0.5 * f) * (1 - e * 0.5) * (0.5 + 0.5 * p.cot),
          );
        }
      }
    }
    if (p.vong) {
      // vòng độc loang trên mặt đất: nửa sau khuất thân, nửa trước chỉ là dải thấp sát đất
      const [rx, ry] = [30 + 41 * Math.min(1, p.vong), 5 + 3 * Math.min(1, p.vong)];
      const nhat = p.vong > 1 ? 0.5 : 0.92;
      for (let i = 0; i < 520; i++) {
        const g = (i / 520) * 6.283;
        const cao = (p.vong > 1 ? 2 : 5) + 4 * bam(i >> 3, k, 255) * p.vong;
        const [a, b] = [74 + Math.cos(g) * rx, DAT - 7 + Math.sin(g) * ry];
        const truoc = Math.sin(g) > 0;
        for (let q = 0; q < (truoc ? cao * 0.45 : cao); q++)
          phu(
            a,
            b - q,
            NGOC[q < 1 ? 1 : q < cao * 0.5 ? 2 : 3],
            nhat * (1 - (q / cao) * 0.4),
            truoc && q < 2,
          );
      }
    }
    if (["tho", "di", "chay"].includes(id)) {
      // khói ngọc rỉ qua khe nắp
      const t = k / { tho: 4, di: 8, chay: 6 }[id];
      for (let i = 0; i < 7; i++) {
        const f = (t + bam(i, 256)) % 1;
        const [a, b] = x.B(-13 + i * 3.4 - f * 2, -20 - f * 7);
        phu(a, b, NGOC[2 + (i % 2)], 0.8 * (1 - f * 0.6));
        phu(a + 1, b, NGOC[1], 0.6 * (1 - f * 0.6));
      }
    }
    if (p.tat > 0.5)
      for (let i = 0; i < 14; i++) {
        // mảnh vỏ đá rụng quanh xác
        const [a, b] = [10 + bam(i, 257) * 128, DAT - (i % 2)];
        phu(a, b, DA[3], 1);
        phu(a + 1, b, DA[1], 1);
        phu(a, b - 1, DA[4], 1);
      }
  },
};

export const HAT_HOANG_THU_LANG = {
  ma: "T-14",
  the: { ...theMoi("T-14", "Hạt Hoàng Thủ Lăng", W, H), nhom: "T" },
  w: W,
  h: H,
  dinh: { dung: 0.3, nam: 0.47 }, // gục sấp vẫn cõng quan tài nên đỉnh hình cao hơn loài nằm bẹp
  rieng: "Phong Lăng Độc Vực",
  chu_thich:
    "Hạt Hoàng Thủ Lăng 149x105, 39 khung: thở, bò, chạy, giáng càng mọc cọc đá, trúng đòn, chết gục sấp, bật nắp quan tài toả vòng độc; vỏ đá đen mạch vàng, cõng quan tài xích vàng",
  ngay: "2026-12-24",
  soDo: SO_DO,
  xuong: (id, k) => xuongHat(id, k, SO_DO),
  ve: (id, k) => veHatKhung(VE, id, k),
};
