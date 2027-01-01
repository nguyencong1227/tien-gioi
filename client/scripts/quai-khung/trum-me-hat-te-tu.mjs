// Mê Hạt Tế Tư (T-39, TÊN TẠM), 150x122: TRÙM CHÍNH Mê Hạt Hoang (mục 134), CHỜ DUYỆT, chưa vào game. LOÀI MỚI của Tiên Giới, KHÔNG theo nguồn Vạn Kiếp.
// Nửa người nửa bọ cạp: thân hạt vỏ men lam vẽ hoa văn trắng, từ ngực mọc lên thân người khoác áo tế đỏ sậm trùm đầu, mặt nạ xương ba khe mắt tím, gậy chuông móc ngòi.
// Đánh: gậy bổ xuống rồi đuôi đâm qua vai. Động tác riêng: VẠN HẠT TRIỀU BÁI, cắm gậy rung chuông, vòng âm lan ra, đàn hạt con từ cát chui lên hai bên chầu về.
import { bam, tong, tron } from "../so-sanh-opus-56/net.mjs";
import { he } from "./bon-chan.mjs";
import { khop } from "./dong-tac.mjs";
import { gai } from "./trum-thu.mjs";
import { haiCang, lopNho, soDoHat, tamChan, veHatKhung, xuongHat } from "./xuong-hat.mjs";

const W = 150;
const H = 122;
const K1 = 1.4;
const DAT = 115;
const LAM = [0x070c1e, 0x101c40, 0x1c3264, 0x2c5090, 0x4a7cc0, 0x8ab4e4, 0xe0f0ff];
const MEN = [0x5c7ca4, 0x9cbcdc, 0xd4e6f4, 0xffffff];
const AO = [0x1c060c, 0x3c0c18, 0x641424, 0x902030, 0xbc3c40, 0xe07858];
const VANG = [0x6c4008, 0xb87c14, 0xf4c030, 0xfff4b0];
const XUONG = [0x4c3c30, 0x94806a, 0xd0c0a0, 0xf4ead0, 0xffffff];
const DA = [0x3c2430, 0x6c4a50, 0x9c7470, 0xc8a090];
const DOC = [0x4c1470, 0x9c38d8, 0xd888ff, 0xfcecff];
const CAT = [0x8a6a48, 0xb8945e, 0xdcbc80, 0xf6e2b0];

// người: `ng` góc ngả thân (dương = ngửa ra sau), `gay` [x, y tay cầm so với vai, góc gậy], `tx` [x, y] tay kia
const nguoi = (ng, gay, tay, them = {}) => ({ ng, gay, tay, ...them });
const SO_DO = soDoHat(K1, W, {
  dat: DAT,
  tx: 42,
  ty: DAT / K1 - 15.4,
  than: [17, 8],
  cang: 1.16,
  dot: 6,
  vuon: 0.5,
  daiDuoi: 70,
  rDuoi: [4.6, 3.1],
  goc: [2.42, -0.28],
  dui: [12, 15],
  rChan: 1.7,
  saiDi: 13,
  saiChay: 20,
  dong: {
    danh: [
      {
        x: -3,
        y: 1,
        nghieng: 0.06,
        d0: 0.1,
        d1: 0.2,
        cang: haiCang([-2, -2, 0.2, 0.7]),
        ...nguoi(0.14, [3, -12, 0.5], [12, 4]),
      },
      {
        x: -3,
        y: 2,
        nghieng: 0.1,
        d0: 0.1,
        d1: 0.4,
        cang: haiCang([-2, -4, 0.5, 0.9]),
        ...nguoi(0.26, [-3, -19, 1.1], [14, 2]),
      },
      {
        x: 4,
        y: 0,
        nghieng: -0.04,
        d1: 0.3,
        cang: haiCang([4, 1, -0.1, 0.5]),
        ...nguoi(-0.16, [9, -4, -0.7], [6, 8], { chem: 1 }),
      },
      {
        x: 5,
        y: 1,
        nghieng: -0.08,
        d0: -0.5,
        d1: 0.1,
        cang: haiCang([3, 3, -0.2, 0.1]),
        ...nguoi(-0.32, [5, 8, -1.2], [2, 10], { chem: 2 }),
      },
      {
        x: 4,
        y: 1,
        nghieng: -0.06,
        d0: -0.62,
        d1: -0.06,
        cang: haiCang([2, 2, -0.1, 0.2]),
        ...nguoi(-0.2, [6, 9, -0.9], [4, 10], { dam: 1 }),
      },
      {
        x: 1,
        y: 0.4,
        d0: -0.16,
        d1: 0.1,
        cang: haiCang([0, 0, 0, 0.4]),
        ...nguoi(-0.05, [10, 4, -0.2], [7, 10]),
      },
    ],
    trung: [
      {
        x: -4,
        y: -2,
        nghieng: 0.14,
        d0: 0.2,
        d1: 0.5,
        mat: 0,
        cang: haiCang([-3, -6, 0.8, 1]),
        ...nguoi(0.5, [6, -6, 0.6], [16, -4]),
      },
      {
        x: -5,
        y: 3,
        nghieng: -0.03,
        d0: 0.1,
        d1: -0.2,
        mat: 0,
        cang: haiCang([-4, 2, -0.3, 0.1]),
        chan: tamChan(0, 1.6),
        ...nguoi(-0.3, [11, 10, -0.5], [9, 12]),
      },
      {
        x: -2,
        y: 1.2,
        d0: 0.05,
        cang: haiCang([-2, 1, 0, 0.3]),
        ...nguoi(-0.06, [10, 6, -0.1], [7, 10]),
      },
    ],
    // ngửa mặt lên trời -> khuỵu -> buông gậy, người gục tới trước -> đuôi đổ -> áo trùm kín -> yên
    chet: [
      {
        x: -3,
        y: -2,
        nghieng: 0.14,
        d0: 0.1,
        d1: 0.6,
        mat: 0,
        cang: haiCang([-3, -6, 0.9, 1]),
        ...nguoi(0.5, [8, -14, 0.5], [16, -12]),
      },
      {
        x: -1,
        y: 4,
        nghieng: 0.02,
        d0: 0.2,
        d1: 0.4,
        mat: 0,
        chan: tamChan(0, 1.6),
        cang: haiCang([-2, 3, -0.2, 0.6]),
        ...nguoi(0.1, [14, 2, -0.3], [12, 8]),
      },
      {
        x: 0,
        y: 6,
        nghieng: -0.02,
        d0: 0.5,
        d1: 0.1,
        bep: 0.86,
        mat: 0,
        chan: tamChan(0, 2.6),
        cang: haiCang([-1, 6, -0.2, 0.4]),
        ...nguoi(-0.62, null, [14, 10], { roi: 0.5 }),
      },
      {
        x: 0,
        y: 7.4,
        d0: 0.78,
        d1: -0.3,
        bep: 0.68,
        mat: 0,
        chan: tamChan(0, 3.4),
        cang: haiCang([0, 8, -0.1, 0.2]),
        ...nguoi(-1.1, null, [12, 12], { roi: 1 }),
      },
      {
        x: 0,
        y: 8,
        d0: 0.94,
        d1: -0.8,
        bep: 0.54,
        mat: 0,
        chan: tamChan(0, 3.8),
        cang: haiCang([0, 9, 0, 0.12]),
        ...nguoi(-1.36, null, [12, 12], { roi: 1 }),
      },
      {
        x: 0,
        y: 8.4,
        d0: 1,
        d1: -1.1,
        bep: 0.46,
        mat: 0,
        chan: tamChan(0, 4),
        cang: haiCang([0, 9.4, 0, 0.05]),
        ...nguoi(-1.44, null, [12, 12], { roi: 1, tat: 1 }),
      },
    ],
    // giơ gậy -> cắm xuống -> chuông rung, vòng một -> đàn hạt trồi -> chầu về, vòng hai -> lặn
    rieng: [
      {
        x: -1,
        y: 1,
        d1: 0.2,
        cang: haiCang([-2, 0, 0.1, 0.3]),
        ...nguoi(0.12, [8, -14, 0], [13, -4]),
      },
      {
        x: 0,
        y: 2,
        d1: 0.1,
        cang: haiCang([-2, 2, 0, 0.1]),
        chan: tamChan(0, 1),
        ...nguoi(-0.08, [13, 7, 0], [9, 2], { chuong: 0.3, cam: 1 }),
      },
      {
        x: 0,
        y: 2.4,
        d0: 0.05,
        d1: 0.3,
        cang: haiCang([-2, 0, 0.3, 0.6]),
        chan: tamChan(0, 1.2),
        ...nguoi(0.06, [12, 5, 0], [13, -10], { chuong: 0.6, dan: 0.35, cam: 1 }),
      },
      {
        x: 0,
        y: 2,
        d0: 0.08,
        d1: 0.5,
        cang: haiCang([-1, -4, 0.6, 1]),
        chan: tamChan(0, 1.2),
        ...nguoi(0.16, [12, 4, 0], [15, -15], { chuong: 0.9, dan: 0.8, cam: 1 }),
      },
      {
        x: 0,
        y: 2,
        d0: 0.06,
        d1: 0.4,
        cang: haiCang([-1, -3, 0.5, 0.8]),
        chan: tamChan(0, 1.2),
        ...nguoi(0.1, [12, 4.6, 0], [14, -13], { chuong: 1.2, dan: 1, cam: 1 }),
      },
      {
        x: 0,
        y: 1,
        d1: 0.15,
        cang: haiCang([0, 0, 0.1, 0.4]),
        ...nguoi(0, [11, 4, 0], [9, 4], { dan: 0.4, cam: 1 }),
      },
    ],
  },
});

/** Gậy tế: cán xương quấn vàng, đầu uốn móc thành ngòi hạt, hai chuông treo. `o` = chỗ tay cầm. */
function veGay(v, o, g, cam, lac) {
  const G = he(o, g);
  const duoi = cam ? [o[0], DAT] : G(0, 25);
  duoi[1] = Math.min(DAT, duoi[1]);
  const dinh = G(0, -25);
  lopNho(
    v,
    [[...duoi, 1.3, ...dinh, 1.6]],
    (a, b, s) => ((a + b) % 9 === 0 ? VANG[2] : tong(XUONG, s * 0.8)),
    { dam: 0.6, day: 1.5 },
  );
  const P = [
    [0, -24],
    [-3.4, -30],
    [1, -36],
    [9, -36],
    [14, -29],
  ]
    .map(([a, b]) => G(a, b))
    .map(([a, b]) => [Math.max(4, Math.min(W - 5, a)), Math.max(4, Math.min(DAT - 1, b))]);
  lopNho(
    v,
    P.slice(1).map((q, i) => [...P[i], [2.2, 2.6, 2.6, 2][i], ...q, [2.6, 2.6, 2, 0.6][i]]),
    (a, b, s) => tong(VANG, s * 0.9),
    { dam: 0.6, day: 2.4, dinh: 0.4 },
  );
  for (const [a, b, l] of [
    [3, -33, 7],
    [9.4, -34, 6],
  ]) {
    const m = G(a, b);
    const c = [m[0] + lac * 2.4, m[1] + l];
    v.net([m, c], VANG[1]);
    lopNho(
      v,
      [[c[0], c[1] + 1, 1.5, c[0] + lac * 0.6, c[1] + 4, 2.7]],
      (e, f, s) => tong(VANG, s),
      { dam: 0.6, day: 2 },
    );
    v.px(Math.floor(c[0] + lac * 1.2), Math.floor(c[1] + 7), DOC[2]);
  }
}

function veTay(v, vai, tay, toi) {
  const ung = [1, -1].map((h) => khop(...vai, ...tay, 12, 12, h));
  const gap = ung[0][1] > ung[1][1] ? ung[0] : ung[1];
  // ống tay áo loe về cổ tay
  lopNho(
    v,
    [[...tay, 2.5, tay[0] + (tay[0] - gap[0]) * 0.16, tay[1] + (tay[1] - gap[1]) * 0.16, 2.3]],
    (a, b, s) => tong(DA, s - toi),
    { dam: 0.5, day: 2 },
  );
  const co = [gap[0] * 0.22 + tay[0] * 0.78, gap[1] * 0.22 + tay[1] * 0.78];
  lopNho(
    v,
    [
      [...vai, 4.4, ...gap, 4],
      [...gap, 4, ...co, 5],
    ],
    (a, b, s) => tong(AO, s * 0.9 - toi + 0.04),
    { dam: 0.65, day: 4, dinh: 0.7 },
  );
  const g = Math.atan2(tay[1] - gap[1], tay[0] - gap[0]);
  for (let i = -5; i <= 5; i++) {
    const m = [
      co[0] + Math.cos(g) * 4 - Math.sin(g) * i,
      co[1] + Math.sin(g) * 4 + Math.cos(g) * i,
    ].map(Math.floor);
    if (v.dac(...m)) v.px(...m, VANG[i < 0 ? 2 : 1]);
  }
}

const VE = {
  w: W,
  h: H,
  soDo: SO_DO,
  R: LAM,
  BU: [0x2c3c54, 0x54708c, 0x8cacc0, 0xc8dce4],
  ngoi: DOC,
  mat: DOC[2],
  vien: 0x05060e,
  tam: 7,
  cheMat: true,
  mauDot: (t) => LAM.map((c, i) => tron(c, MEN[Math.min(3, i >> 1)], t > 0.75 ? 0.3 : 0.04)),
  // men lam: mỗi tấm một dải hoa văn trắng lượn + gờ trắng mép dưới
  mauVo(u, w, s, i) {
    if (w > 0.26 && w < 0.4) return tong(MEN, s);
    const f = Math.sin(u * 0.62 + i * 1.9) * 0.24 - 0.32;
    if (Math.abs(w - f) < 0.075) return tong(MEN, s * 0.9 + 0.1);
    if (w < -0.1 && Math.hypot(u * 0.14, w + 0.02) < 0.16) return MEN[2];
    return tong(LAM, s * 0.92 + 0.03);
  },
  sauDuoi(v, x) {
    for (let i = 1; i < SO_DO.dot; i++) {
      // vòng vàng ở khớp đuôi
      const [a, b] = x.duoi[i];
      const h = (x.huong[i - 1] + x.huong[i]) / 2;
      const r = x.rDuoi(i);
      for (let d = -r + 0.6; d <= r - 0.6; d += 0.4) {
        const m = [a + Math.sin(h) * d, b + Math.cos(h) * d].map(Math.floor);
        if (v.dac(...m)) v.px(...m, VANG[d < -r * 0.4 ? 3 : d < r * 0.3 ? 2 : 1]);
      }
    }
  },
  trenDau(v, x, D, k, id) {
    const { p } = x;
    const n = { tho: 4, di: 8, chay: 6 }[id];
    const t = n ? k / n : 0;
    const s = n ? Math.sin(t * 6.283) : 0;
    const chay = id === "chay";
    const ng = p.ng ?? (chay ? -0.26 : 0) + 0.03 * s;
    const goc = D(-3, -5);
    const T0 = he(goc, ng);
    const T = (a, b) => {
      const [m, q] = T0(a, b);
      return [Math.max(5, Math.min(W - 6, m)), Math.max(5, q)];
    };
    const san = (q, r) => [q[0], Math.min(DAT - r, q[1])];
    const gay = p.gay === undefined ? [10, 5 + 0.8 * s, chay ? -0.35 : -0.06 + 0.04 * s] : p.gay;
    const tay = p.tay ?? [7, 10 - 1.4 * s];
    x.vaiX = san(T(7, -23), 5);
    const V = san(T(-4, -22), 5);
    const lac = p.chuong ? (k % 2 ? 1 : -1) : s;
    // tay xa: nâng quầng độc
    const tx = san([x.vaiX[0] + tay[0], x.vaiX[1] + tay[1]], 3);
    veTay(v, x.vaiX, tx, 0.16);
    x.tayX = tx;
    // mảng áo sau lưng phủ xuống thân hạt
    const ta = p.roi ? 0 : Math.sin(t * 6.283 + 0.8) * 1.6;
    lopNho(
      v,
      [
        [...san(T(-5, -24), 7), 6.4, ...san([goc[0] - 13, goc[1] - 6], 6), 7],
        [...san([goc[0] - 13, goc[1] - 6], 6), 7, ...san([goc[0] - 23 + ta, goc[1] + 3], 5), 4.6],
      ],
      (a, b, q) => tong(AO, q * 0.74 + Math.sin(a * 0.7 + b * 0.5) * 0.1 - 0.02),
      { dam: 0.7, day: 6, dinh: 1 },
    );
    // thân áo
    lopNho(
      v,
      [
        [...san(T(0, 2), 8), 8.4, ...san(T(0.6, -10), 7), 6.8],
        [...san(T(0.6, -10), 7), 6.8, ...san(T(1, -21), 8), 8.6],
      ],
      (a, b, q) => tong(AO, q * 0.9 + 0.02 + Math.sin(a * 0.9) * 0.06),
      { dam: 0.7, day: 7, dinh: 1 },
    );
    // tà trước phủ ngực hạt, viền vàng
    const P = [
      T(-5, -2),
      T(7, -2),
      san([goc[0] + 9 + ta * 0.6, goc[1] + 15], 0),
      san([goc[0] + 3, goc[1] + 19], 0),
      san([goc[0] - 5 + ta * 0.4, goc[1] + 15], 0),
    ];
    v.da(P, (a, b) => tong(AO, 0.56 + Math.sin(a * 0.8 + b * 0.1) * 0.16 - (b - goc[1]) * 0.008));
    v.net([P[1], P[2], P[3], P[4]], VANG[2]);
    for (let i = 0; i < 3; i++) v.px(...[goc[0] + 2, goc[1] + 3 + i * 4].map(Math.floor), VANG[3]);
    // đai vàng + chuỗi hạt ngực
    for (let i = -6; i <= 7; i++) {
      v.px(...T(i, -6).map(Math.floor), VANG[i < -2 ? 3 : i < 4 ? 2 : 1]);
      v.px(...T(i, -5).map(Math.floor), VANG[i < 2 ? 1 : 0]);
    }
    for (let i = 0; i <= 8; i++)
      v.px(
        ...T(-4 + i * 1.5, -19 + Math.sin((i / 8) * Math.PI) * 6).map(Math.floor),
        i % 2 ? XUONG[3] : DOC[2],
      );
    // đầu: trùm áo nhọn, mặt nạ xương
    const C = he(san(T(3, -36), 9), ng * 0.8);
    lopNho(
      v,
      [
        [...C(-1, 0), 9.4, ...C(-3.4, 7), 7.6],
        [...C(-4, -5), 6, ...C(-10, -11), 1.6],
      ],
      (a, b, q) => tong(AO, q * 0.92 + 0.03),
      { dam: 0.75, day: 7, dinh: 1 },
    );
    v.da([C(1, -7.4), C(7, -4.4), C(9, 1), C(6.4, 8), C(2.4, 9.6), C(0, 3)], (a, b) =>
      tong(XUONG, 0.78 - (a - C(4, 0)[0]) * 0.03 - (b - C(4, 0)[1]) * 0.03),
    );
    v.net([C(1, -7.4), C(0, 3), C(2.4, 9.6)], VANG[2]);
    for (const [b, l] of [
      [-3, 3.4],
      [0, 4],
      [3, 3],
    ]) {
      v.net([C(3, b), C(3 + l, b + 0.8)], p.mat ? DOC[1] : XUONG[0]);
      if (p.mat) v.px(...C(3 + l * 0.6, b + 0.4).map(Math.floor), DOC[3]);
    }
    v.net([C(3.4, 6), C(6, 6.6)], XUONG[0]);
    // hai sừng vàng như càng khép trên trán
    if (!p.roi || p.roi < 1)
      for (const [a, g, l] of [
        [-2, -2.0, 11],
        [3.4, -1.1, 10],
      ])
        gai(v, DAT, C(a, -7.4), g - ng, l, 2, VANG);
    // tay gần cầm gậy
    if (gay) {
      const o = [V[0] + gay[0] + 9, V[1] + gay[1]];
      veGay(v, o, gay[2], p.cam, lac);
      x.gay = o;
      veTay(v, V, o, 0);
    } else {
      const o = san([V[0] + 14, DAT - 4], 3);
      veTay(v, V, o, 0);
    }
  },
  truocVien(v, x) {
    // gậy rơi nằm trên đất
    if (x.p.roi)
      veGay(
        v,
        [x.p.roi < 1 ? 112 : 104, x.p.roi < 1 ? 92 : DAT - 3],
        x.p.roi < 1 ? -0.9 : -1.5,
        false,
        0,
      );
    for (let y = DAT + 1; y < H; y++) for (let a = 0; a < W; a++) v.s.set(a, y, 0, 0);
  },
  sau(v, x, _D, k, id) {
    const { p } = x;
    const phu = (a, b, c, d = 0.94, de = false) => {
      if (a < 2 || a > W - 3 || b < 2 || b > DAT + 1) return;
      if (de || !v.dac(Math.floor(a), Math.floor(b))) v.phu(Math.floor(a), Math.floor(b), c, d);
    };
    const n = { tho: 4, di: 8, chay: 6 }[id];
    if (n || id === "rieng") {
      // quầng độc trên tay xa
      const t = n ? k / n : k / 6;
      const o = [x.tayX[0] + 3, x.tayX[1] - 6];
      const r = id === "rieng" ? 3 + k * 0.7 : 3.2;
      for (let b = -6; b <= 6; b++)
        for (let a = -6; a <= 6; a++) {
          const l = Math.hypot(a, b) / r;
          if (l <= 1) phu(o[0] + a, o[1] + b, DOC[l < 0.35 ? 3 : l < 0.75 ? 2 : 1], 0.96, true);
        }
      for (let i = 0; i < 8; i++) {
        const f = (t + i / 8) % 1;
        phu(
          o[0] + Math.sin(f * 6 + i) * 4,
          o[1] - 3 - f * 12,
          DOC[1 + (i % 2)],
          0.85 * (1 - f * 0.6),
        );
      }
      if (n) {
        const f = t;
        phu(x.kim[0], x.kim[1] + 2 + f * f * 22, DOC[3]);
        phu(x.kim[0], x.kim[1] + 3 + f * f * 22, DOC[1]);
      }
    }
    if (p.chem) {
      // vệt gậy: cung tím vàng từ trên đầu xuống trước mặt
      const o = x.vaiX;
      const [g0, g1] = p.chem === 1 ? [1.5, 0.35] : [0.9, -0.75];
      for (let i = 0; i <= 90; i++) {
        const f = i / 90;
        const g = g0 + (g1 - g0) * f;
        for (let w = 0; w < 6.5 * Math.sin(f * Math.PI) ** 0.7; w += 0.5)
          phu(
            o[0] - 4 + Math.cos(g) * (48 - w),
            o[1] + 4 - Math.sin(g) * (46 - w),
            w < 1.4 ? DOC[3] : w < 3.6 ? DOC[2] : DOC[1],
            0.95,
          );
      }
    }
    if (p.chem === 2 || p.dam)
      for (let i = 0; i < 46; i++) {
        const u = (bam(i, 501) - 0.5) * 2;
        phu(
          122 + u * 22,
          DAT - bam(i, 502) * 11 * (1 - Math.abs(u) * 0.7),
          i % 3 ? CAT[1 + (i % 3)] : DOC[2],
        );
      }
    if (p.dam)
      for (let i = 0; i < 34; i++) {
        const g = -2.6 + bam(i, 503) * 3.6;
        const l = 3 + bam(i, 504) * 17;
        const [a, b] = [x.kim[0] + Math.cos(g) * l, x.kim[1] + Math.sin(g) * l];
        for (const [e, q, m] of [
          [0, 0, 3],
          [1, 0, 2],
          [0, 1, 2],
          [-1, 0, 1],
        ])
          phu(a + e, b + q, DOC[m]);
      }
    if (p.chuong) {
      // vòng âm của chuông: ba vành nét đứt lan ra
      const o = [x.gay[0] + 6, x.gay[1] - 28];
      for (let j = 0; j < 3; j++) {
        const r = p.chuong * 34 - j * 10 + 6;
        if (r < 6) continue;
        for (let i = 0; i < 200; i++) {
          const g = (i / 200) * 6.283;
          if ((i + j * 6) % 20 > 13) continue;
          phu(
            o[0] + Math.cos(g) * r,
            o[1] + Math.sin(g) * r * 0.9,
            j ? VANG[2] : VANG[3],
            0.95 - j * 0.15,
          );
          if (!j)
            phu(o[0] + Math.cos(g) * (r - 1), o[1] + Math.sin(g) * (r - 1) * 0.9, VANG[1], 0.9);
        }
      }
    }
    if (p.dan) {
      // đàn hạt con trồi khỏi cát: đụn cát, mình, hai càng, đuôi cong; quay về phía tế tư
      for (let i = 0; i < 7; i++) {
        const a = [9, 24, 37, 112, 123, 134, 143][i];
        const h = i < 3 ? 1 : -1;
        const len = Math.max(0, Math.min(1, p.dan * 1.3 - bam(i, 506) * 0.3));
        const y = DAT + 1 - len * 3;
        for (let u = -7; u <= 7; u++)
          for (let q = 0; q < 3.4 * Math.sqrt(1 - (u / 7.4) ** 2); q++)
            phu(a + u, DAT + 1 - q, CAT[q > 2 ? 3 : 1 + ((u + q + 20) % 2)], 1, true);
        if (len < 0.3) continue;
        const M = [LAM[1], LAM[3], LAM[5]];
        for (let u = -4; u <= 4; u++)
          for (let q = -1; q <= 1; q++)
            if (Math.abs(u) + Math.abs(q) * 2 < 5.4)
              phu(a + u, y + q, M[q < 0 ? 2 : q ? 0 : 1], 1, true);
        for (const [e, q] of [
          [5, -1],
          [6, -2],
          [7, -2],
          [5, 1],
          [6, 1],
          [7, 0],
        ])
          phu(a + e * h, y + q, M[1], 1, true);
        for (const [e, q] of [
          [-4, -2],
          [-5, -3],
          [-5, -4],
          [-5, -5],
          [-4, -6],
          [-3, -7],
          [-2, -7],
        ])
          phu(a + e * h, y + q * len, M[q < -5 ? 2 : 1], 1, true);
        phu(a - h, y - 6 * len, DOC[2], 1, true);
        phu(a + 3 * h, y - 1, DOC[3], 1, true);
      }
    }
    if (p.tat)
      for (let i = 0; i < 9; i++) {
        // khí độc cuối cùng bay khỏi mặt nạ
        phu(104 + Math.sin(i * 1.3) * 4, DAT - 30 - i * 3.4, DOC[1 + (i % 2)], 0.7 - i * 0.05);
      }
  },
};

export const ME_HAT_TE_TU = {
  ma: "T-39",
  the: { doi_tuong: "Mê Hạt Tế Tư", nhom: "T" },
  w: W,
  h: H,
  rieng: "Vạn Hạt Triều Bái",
  chu_thich:
    "Mê Hạt Tế Tư 150x122, 39 khung: nửa người nửa bọ cạp men lam, áo tế đỏ, mặt nạ xương, gậy chuông; đi, chạy, bổ gậy rồi đuôi đâm, chết gục, rung chuông gọi đàn hạt con",
  ngay: "2027-01-01",
  soDo: SO_DO,
  xuong: (id, k) => xuongHat(id, k, SO_DO),
  ve: (id, k) => veHatKhung(VE, id, k),
};
