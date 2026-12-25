// U Hùng Vương (T-29), 96x88: TRÙM U Hùng Lĩnh. Gấu nâu khổng lồ đứng thẳng hai chân, bụng phệ vai núi, đá phủ tuyết mọc trên vai, trán có sẹo cũ, mắt hổ phách.
// Giữa ngực khắc THỆ ẤN Tuyết Bằng: bóng chim xoè cánh sáng băng, thở theo nhịp, là lời thề nó giữ với chim tuyết.
// Đánh: HÁM SƠN TRỌNG CHƯỞNG, vung tay quá đầu rồi giáng xuống, đất nứt trồi đá băng. Động tác riêng: TUYẾT BẰNG THỆ ẤN, dang tay gầm, đôi cánh băng khổng lồ xoè sau lưng.
import { bam, tong, tron } from "../so-sanh-opus-56/net.mjs";
import { lop } from "./bon-chan.mjs";
import { toLongChi } from "./trum-dai-thanh-vien.mjs";
import { phaThu } from "./trum-thu.mjs";
import { haiChan, haiTay, tuTheVien, veVien, xuongVien } from "./xuong-vien.mjs";

const W = 96;
const H = 88;
const DAT = 79;
const PI = Math.PI;
const LONG = [0x1c110b, 0x342216, 0x4e3522, 0x6a4a30, 0x886242, 0xa88058, 0xc8a47c];
const CHAN = [0x241610, 0x3e291c, 0x5a3e2a, 0x7a583c, 0x987450]; // bàn tay, bàn chân
const MOM = [0x5c4028, 0x8c6844, 0xb8925f, 0xdcbc88, 0xf4dcb0];
const DA = [0x2c3038, 0x545a64, 0x80868e, 0xa8aeb4, 0xccd2d6];
const TUYET = [0xa8c4dc, 0xdcecf8, 0xffffff];
const BANG = [0x2c6c98, 0x58b0dc, 0x9fe4ff, 0xe4faff];
const VUOT = [0x94805c, 0xe8dcc0, 0xfffaec];

const CHUNG = {
  rong: W,
  dat: DAT,
  hong: [40, 57],
  than: 1.44,
  dai: 21,
  co: [17, -0.42],
  dui: [11.4, 11.4],
  tay: [15, 15],
  chanX: [28, 57],
  tayV: [
    [-18, 21],
    [25, 12],
  ],
  r: { hong: 15, bung: 18.6, vai: 16.4, so: 11, tay: 8.6, chan: 9.4 },
  saiDi: 12,
  saiChay: 18,
  truDi: 0.62,
  truChay: 0.5,
  nhac: 4,
  ngua: true,
  dong: {},
};
const SO_DO = {
  ...CHUNG,
  dong: {
    // thở nặng: hít vào ưỡn ngực hai tay dang, thở ra trùng gối gục đầu
    tho: (k, t, p) => ({
      tho: 2 * p.tho,
      y: 1.4 - 2.4 * p.tho,
      than: 0.09 * p.tho - 0.04,
      dau: [-0.14, -0.05, 0.08, -0.02][k],
      ham: [0, 0, 0.1, 0.4][k],
      tay: haiTay([-17 - 3 * p.tho, 22 - 4 * p.tho], [24 + 1.6 * p.tho, 14 - 4 * p.tho]),
    }),
    // bảng chung của họ vượn, sửa tay để không che mặt, dời vào giữa khung vì gấu to
    trung: (k) => ({
      ...tuTheVien("trung", k, CHUNG),
      ...(k < 2 && { tay: [haiTay([-20, 6], [24, 6]), haiTay([-16, 18], [22, 14])][k] }),
    }),
    chet: (k) => {
      const p = tuTheVien("chet", k, CHUNG);
      return {
        ...p,
        x: p.x + [0, 1, 3, 6, 8, 8][k],
        dau: [0.3, 0.1, -0.1, -0.5, -0.36, -0.42][k],
        co_: [0, 0, 0, 0.2, 0.7, 0.8][k],
        tay: [
          haiTay([-19, 8], [24, 4]),
          haiTay([-20, 2], [24, 6]),
          haiTay([-14, 18], [24, 8]),
          haiTay([4, 22], [26, 6]),
          haiTay([14, 18], [27, 4]),
          haiTay([15, 19], [27, 8]),
        ][k],
      };
    },
    danh: (k) =>
      [
        { x: -1, y: 1, than: 0.06, ham: 0.2, tay: haiTay([-16, 10], [21, 14]) },
        { x: -4, y: 1, than: 0.2, dau: 0.1, ham: 0.7, tay: haiTay([-15, -17], [20, 10]) },
        {
          x: -2,
          y: -1,
          than: 0.12,
          dau: 0.1,
          ham: 1,
          chan: haiChan([0, 5], [0, 5]),
          tay: haiTay([-5, -27], [22, 6]),
        },
        {
          x: 0,
          y: 5,
          than: -0.42,
          dau: -0.16,
          ham: 1,
          chan: haiChan([-3, 6]),
          tay: haiTay([22, 21], [18, 22]),
          dap: 1,
        },
        {
          x: 0,
          y: 5.4,
          than: -0.44,
          dau: -0.16,
          ham: 0.6,
          chan: haiChan([-3, 6]),
          tay: haiTay([21, 22], [18, 22]),
          dap: 2,
        },
        { x: -1, y: 2, than: -0.14, tay: haiTay([4, 25], [23, 14]), dap: 3 },
      ][k],
    rieng: (k) =>
      [
        { y: 1.4, dau: -0.14, tay: haiTay([12, 17], [15, 14]), an: 0.4 },
        { y: 4, than: -0.16, dau: -0.3, mat: 0, tay: haiTay([15, 13], [15, 11]), an: 0.8 },
        { y: 0, than: 0.1, dau: 0.16, ham: 0.8, tay: haiTay([-21, 2], [26, 4]), an: 1, canh: 0.5 },
        {
          y: -1,
          than: 0.16,
          dau: 0.3,
          ham: 1.2,
          tay: haiTay([-23, -9], [27, -2]),
          an: 1,
          canh: 1,
        },
        {
          y: -0.6,
          than: 0.16,
          dau: 0.26,
          ham: 1.1,
          tay: haiTay([-23, -7], [27, 0]),
          an: 1,
          canh: 0.94,
        },
        {
          y: 0.4,
          than: 0.04,
          dau: 0.06,
          ham: 0.3,
          tay: haiTay([-17, 17], [25, 6]),
          an: 0.7,
          canh: 0.4,
        },
      ][k],
  },
};

const trong = (a, b) => a > 1 && a < W - 2 && b > 1 && b <= DAT + 1;
const giu = ([a, b]) => [Math.max(2, Math.min(W - 3, a)), Math.max(2, Math.min(DAT + 0.6, b))];

/** Mỏm đá nhọn phủ tuyết: gốc `o`, hướng `g`, dài `l`, nửa rộng `r`; mặt trái sáng, mặt phải khuất, chóp trắng. */
function mom(v, o, g, l, r) {
  const N = (d, w) =>
    giu([o[0] + Math.cos(g) * d - Math.sin(g) * w, o[1] + Math.sin(g) * d + Math.cos(g) * w]);
  lop(
    v,
    (t) => {
      t.da([N(-2, -r), N(l * 0.55, -r * 0.8), N(l, 0), N(l * 0.4, r * 0.95), N(-2, r)], DA[1]);
      t.da([N(-2, -r), N(l * 0.55, -r * 0.8), N(l, 0), N(-2, r * 0.1)], DA[3]);
      t.net([N(0, r * 0.1), N(l * 0.6, 0)], DA[4]);
      t.net([N(l * 0.1, r * 0.6), N(l * 0.36, r * 0.3)], DA[0]);
      // tuyết đọng nửa trên, mép dưới răng cưa
      t.da(
        [
          N(l * 0.42, -r * 0.86),
          N(l * 0.56, -r * 0.84),
          N(l, 0),
          N(l * 0.46, r * 0.9),
          N(l * 0.6, r * 0.34),
          N(l * 0.44, 0),
          N(l * 0.62, -r * 0.36),
        ],
        TUYET[2],
      );
      t.net([N(l * 0.94, r * 0.1), N(l * 0.5, r * 0.8)], TUYET[0]);
    },
    { dam: 0.5 },
  );
}

/** Bốn vuốt cong ở đầu chi: tâm `o`, hướng `g`, dài `l`. */
function vuot(v, o, g, l) {
  for (let i = 0; i < 4; i++) {
    const w = (i - 1.5) * 2.9;
    const P = (d, e) =>
      giu([o[0] + Math.cos(g) * d - Math.sin(g) * e, o[1] + Math.sin(g) * d + Math.cos(g) * e]);
    v.da([P(2.6, w - 1.2), P(2.6, w + 1.2), P(4.4 + l, w + 0.9), P(4 + l * 0.5, w - 1)], VUOT[1]);
    v.net([P(3, w - 0.8), P(4 + l * 0.8, w + 0.4)], VUOT[2]);
    v.net([P(2.6, w + 1.4), P(4.2 + l, w + 1.1)], VUOT[0]);
  }
}
/** Hướng của cẳng tay. */
const huongTay = (c) => Math.atan2(c.ban[1] - c.gap[1], c.ban[0] - c.gap[0]);

/** Thệ ấn: chim xoè cánh trên ngực, toạ độ thân [ngang, dọc]; cánh phía xa ngắn lại theo mặt cong của ngực. */
const CANH = [
  [0, 2.4],
  [3, 3.4],
  [7, 7.6],
  [14.4, 10.4],
  [13, 7],
  [14, 6],
  [11, 4],
  [11.4, 2.4],
  [8, 0.8],
  [4, -1],
  [2.4, -3.4],
  [4.4, -8.4],
  [0, -6.4],
];
const DAU_CHIM = [
  [-1.8, 2],
  [-1.8, 6],
  [0.4, 8],
  [2.2, 7.4],
  [5, 5.8],
  [2, 5],
  [1.8, 2],
];
function theAn(v, x, sang, tat) {
  const P = ([a, b]) => x.T(b - 1.6, 7.4 + a * (a > 0 ? 0.62 : 0.84));
  const nua = CANH.map((q) => P(q));
  const kia = CANH.map(([a, b]) => P([-a, b])).reverse();
  const hinh = [...nua, ...kia];
  // ấn khắc trên da: phần vẽ ra ngoài thân thì xoá lại
  const ngoai = [];
  const [m0, n0] = P([0, 0]).map(Math.round);
  for (let b = n0 - 18; b <= n0 + 18; b++)
    for (let a = m0 - 18; a <= m0 + 18; a++) if (!v.dac(a, b)) ngoai.push([a, b]);
  // sẹo tối quanh ấn
  for (const [a, b] of [
    [-1, 0],
    [1, 0],
    [0, -1],
    [0, 1],
  ])
    for (const h of [hinh, DAU_CHIM.map(P)])
      v.da(
        h.map(([m, n]) => [m + a, n + b]),
        LONG[0],
      );
  const c = P([0, 0]);
  v.da(hinh, (a, b) => {
    const d = Math.hypot(a - c[0], b - c[1]);
    // rãnh lông cánh
    const q = d > 4 && (Math.round((a - c[0]) * 0.5 + (b - c[1]) * 1.1 + 40) & 3) === 0;
    return tron(
      tron(q ? BANG[0] : d < 5 ? BANG[2] : BANG[1], BANG[3], q ? sang * 0.3 : sang * 0.8),
      LONG[1],
      tat,
    );
  });
  v.da(DAU_CHIM.map(P), tron(tron(BANG[2], 0xffffff, sang * 0.7), LONG[1], tat));
  for (const [a, b] of ngoai) if (v.dac(a, b)) v.s.set(a, b, 0, 0);
}

/** Đầu gấu quay phải, hệ `D` gắn ở sọ bán kính `r`. */
function dauGau(v, x, D, r) {
  const { p } = x;
  const mauLong = (a, b, s) =>
    tong(
      LONG,
      s * 0.84 +
        0.05 +
        (bam(Math.floor((a - x.dau[0] + 60) / 2), Math.floor((b - x.dau[1] + 60) / 3), 621) - 0.5) *
          0.16,
    );
  const ha = p.ham * r * 0.4;
  // tai xa
  lop(v, (t) =>
    t.khoi([[...D(r * 0.44, -r * 0.92), r * 0.32]], (a, b, s) => tong(LONG, s * 0.62), {
      dinh: 0.4,
      day: 2,
    }),
  );
  lop(v, (t) => {
    // hàm dưới
    t.khoi(
      [[...D(r * 0.3, r * 0.56 + ha * 0.4), r * 0.5, ...D(r * 1.06, r * 0.62 + ha), r * 0.3]],
      (a, b, s) => tong(MOM, s * 0.66),
      { dinh: 0.4, day: 2.4 },
    );
    if (ha > 1) {
      t.da(
        [
          D(r * 0.5, r * 0.4),
          D(r * 1.42, r * 0.5),
          D(r * 1.2, r * 0.5 + ha),
          D(r * 0.5, r * 0.56 + ha * 0.7),
        ],
        0x5a1218,
      );
      t.da(
        [
          D(r * 0.7, r * 0.5 + ha * 0.6),
          D(r * 1.14, r * 0.46 + ha * 0.9),
          D(r * 0.6, r * 0.6 + ha),
        ],
        0xd06070,
      );
    }
    // sọ rộng, má xệ
    t.khoi(
      [
        [...D(0, 0), r],
        [...D(-r * 0.3, r * 0.42), r * 0.84],
        [...D(r * 0.34, r * 0.1), r * 0.76],
      ],
      mauLong,
      { dinh: 0.6, day: 5 },
    );
  });
  // mõm vuông nhô ra
  lop(
    v,
    (t) =>
      t.khoi(
        [[...D(r * 0.74, r * 0.24), r * 0.5, ...D(r * 1.32, r * 0.2), r * 0.42]],
        (a, b, s) => tong(MOM, s * 0.92),
        { dinh: 0.5, day: 3 },
      ),
    { dam: 0.4 },
  );
  // mũi to đen
  v.da(
    [
      D(r * 1.3, -r * 0.26),
      D(r * 1.76, -r * 0.18),
      D(r * 1.78, r * 0.12),
      D(r * 1.56, r * 0.24),
      D(r * 1.36, r * 0.06),
    ],
    0x18100c,
  );
  v.px(...D(r * 1.5, -r * 0.12).map(Math.floor), 0x8c7c74);
  if (ha > 1) {
    for (const [a, l] of [
      [1.44, 5],
      [0.98, 3.6],
    ])
      v.da(
        [D(r * a - 1.3, r * 0.52), D(r * a + 1.3, r * 0.52), D(r * a + 0.1, r * 0.52 + l)],
        0xfff8e4,
      );
    v.da(
      [
        D(r * 1.1 - 1, r * 0.6 + ha),
        D(r * 1.1 + 1.2, r * 0.6 + ha),
        D(r * 1.1 + 0.4, r * 0.6 + ha - 3.4),
      ],
      0xe8dcc0,
    );
  } else {
    v.net([D(r * 0.6, r * 0.62), D(r * 1.2, r * 0.6), D(r * 1.6, r * 0.42)], LONG[0]);
    v.da([D(r * 1.24, r * 0.5), D(r * 1.44, r * 0.5), D(r * 1.36, r * 0.82)], 0xfff8e4);
  }
  // tai gần tròn, lòng tai sáng
  lop(v, (t) =>
    t.khoi([[...D(-r * 0.52, -r * 0.82), r * 0.4]], (a, b, s) => tong(LONG, s * 0.9), {
      dinh: 0.4,
      day: 2.4,
    }),
  );
  lop(
    v,
    (t) => t.khoi([[...D(-r * 0.46, -r * 0.76), r * 0.2]], () => LONG[1], { dinh: 0.4, day: 1 }),
    { dam: 0 },
  );
  // mắt hổ phách dưới mày sụp
  v.da(
    [D(r * 0.26, -r * 0.36), D(r * 0.86, -r * 0.12), D(r * 0.8, r * 0.06), D(r * 0.3, -r * 0.02)],
    LONG[0],
  );
  if (p.mat) {
    v.da(
      [D(r * 0.4, -r * 0.18), D(r * 0.74, -r * 0.06), D(r * 0.7, r * 0.04), D(r * 0.42, -r * 0.02)],
      0xffb030,
    );
    v.px(...D(r * 0.62, -r * 0.06).map(Math.floor), 0xfff0b0);
  } else v.net([D(r * 0.36, -r * 0.08), D(r * 0.74, r * 0.02)], LONG[2]);
  v.da(
    [D(r * 0.1, -r * 0.52), D(r * 0.92, -r * 0.2), D(r * 0.88, -r * 0.06), D(r * 0.2, -r * 0.3)],
    LONG[1],
  );
  // sẹo cũ chéo trán
  v.net([D(-r * 0.06, -r * 0.8), D(r * 0.4, -r * 0.4)], MOM[3]);
  v.net([D(r * 0.02, -r * 0.84), D(r * 0.44, -r * 0.48)], LONG[0]);
}

/** Một lông cánh băng dài: gốc `o`, hướng `g`, dài `l`, nửa rộng `r`; chỉ hiện ở chỗ trống sau lưng gấu. */
function longVu(v, o, g, l, r, mo) {
  for (let j = 0; j <= l; j += 0.5) {
    const f = j / l;
    const h = g;
    const n = r * Math.sin(PI * Math.min(1, 0.16 + f * 0.84)) ** 0.6;
    for (let e = -n; e <= n; e += 0.5) {
      const a = Math.round(o[0] + Math.cos(h) * j - Math.sin(h) * e);
      const b = Math.round(o[1] + Math.sin(h) * j + Math.cos(h) * e);
      if (!trong(a, b) || v.dac(a, b)) continue;
      const mep = Math.abs(e) > n - 1;
      v.phu(a, b, mep ? BANG[0] : Math.abs(e) < 0.6 ? BANG[3] : BANG[2], mo * (mep ? 0.94 : 0.8));
    }
  }
}

const VE = {
  w: W,
  h: H,
  soDo: SO_DO,
  R: LONG,
  D: CHAN,
  mat: 0xffb030,
  vien: 0x120a06,
  mauThan(u, w, s) {
    // bụng lông nhạt phía trước, lông từng lọn xếp ngói
    const l = (((u + bam(Math.round(w / 2.6), 622) * 5) % 5) + 5) % 5;
    const lech = l < 1.1 ? -0.12 : l > 3.8 ? 0.08 : 0;
    const bung =
      ((u + 9) / 11.5) ** 2 + ((w - 7) / 11) ** 2 + (bam(Math.round(w), 623) - 0.5) * 0.3;
    if (bung < 1) return tong(MOM, s * 0.6 + lech * 0.8);
    return tong(LONG, s * 0.84 + 0.02 + lech);
  },
  truocThan(v, x, k, id) {
    // đá mọc sau vai, thò ra khỏi lưng và cổ
    const g = Math.atan2(x.vai[1] - x.hong[1], x.vai[0] - x.hong[0]);
    const lon = 1 + 0.24 * (x.p.canh ?? 0);
    const con = id === "chet" ? [1, 1, 0.9, 0.7, 0.6, 0.6][k] : 1;
    for (const [u, w, e, l, r] of [
      [3, -15, -1.05, 13, 4.4],
      [9, -12, -0.7, 17, 5.2],
      [14, -5, -0.34, 15, 4.6],
    ])
      mom(v, x.T(u, w), g + e, l * lon * con, r);
  },
  trenThan(v, x, k, id) {
    const nhip = 0.24 + 0.2 * Math.sin(phaThu(id, k) * 2 * PI);
    const sang = x.p.an ?? (id === "chet" ? [0.4, 0.2, 0, 0, 0, 0][k] : x.p.dap ? 0.6 : nhip);
    // chết: lời thề tắt dần, chỉ còn vết sẹo
    theAn(v, x, sang, id === "chet" ? [0, 0.1, 0.25, 0.42, 0.58, 0.7][k] : 0);
  },
  trenDau(v, x, D, r) {
    dauGau(v, x, D, r);
  },
  cam(v, x, k, id) {
    const { chan, p } = x;
    toLongChi(
      v,
      [
        [chan[1], SO_DO.r.chan],
        [chan[0], SO_DO.r.tay],
      ],
      LONG,
    );
    const nam = p.xep ?? 0;
    // vuốt: tay theo hướng cẳng tay, chân hướng ra trước
    vuot(v, chan[2].ban, huongTay(chan[2]), 4.6);
    vuot(v, chan[0].ban, huongTay(chan[0]), 5);
    for (const i of [3, 1]) {
      const [a, b] = chan[i].ban;
      for (let j = 0; j < 3; j++) {
        const o = [a + 2 + j * 3, b + 0.6 - nam * 2];
        v.da(
          [
            giu([o[0], o[1] - 2]),
            giu([o[0] + 2, o[1] - 2]),
            giu([o[0] + 2.8, o[1] + 2]),
            giu([o[0] + 0.6, o[1] + 1]),
          ],
          VUOT[i === 1 ? 1 : 0],
        );
      }
    }
    // đá vai gần mọc đè lên gốc tay
    const g = Math.atan2(x.vai[1] - x.hong[1], x.vai[0] - x.hong[0]);
    const con = id === "chet" && k > 2 ? 0.6 : 1;
    mom(v, x.T(13.4, -10), g - 0.62, 11 * con, 3.8);
    mom(v, x.T(10, -14), g - 1.0, 8.6 * con, 3.2);
    // chụp lại phần đặc: `veMat` của khung vượn sẽ chấm mắt vượn lên, `sau` trả lại hình gấu
    v.chup = [];
    const [m, n] = x.dau.map(Math.round);
    for (let b = n - 22; b < n + 24; b++)
      for (let a = m - 22; a < m + 24; a++) if (v.dac(a, b)) v.chup.push([a, b, v.mau(a, b)]);
  },
  sau(v, x, D, k, id) {
    for (const [a, b, c] of v.chup) v.px(a, b, c);
    const { p, dau } = x;
    const t = phaThu(id, k);
    if (p.canh) {
      // đôi cánh Tuyết Bằng xoè sau lưng
      const mo = Math.min(0.94, p.canh);
      const q0 = 0.45 + 0.55 * p.canh;
      for (const e of [-1, 1]) {
        // xương cánh: từ vai vươn lên rồi gập ngang ra chót; lông xoè từ thẳng đứng ở chót tới rủ xuống ở gốc
        const B = (f) => [
          x.vai[0] + 2 + e * (8 + 30 * f) * q0,
          x.vai[1] - (30 * Math.sin(Math.min(1, f * 1.5) * PI * 0.5) - 8 * f) * q0,
        ];
        for (let i = 0; i < 9; i++) {
          const f = i / 8;
          const g = PI / 2 - e * (0.1 + 0.95 * f ** 1.6);
          longVu(v, B(f), g, (36 - 14 * f) * q0, 3, mo);
        }
        for (let i = 0; i <= 80; i++) {
          const [a, b] = B(i / 80);
          for (let d = -2; d <= 1; d++) {
            const [m, n] = [Math.round(a), Math.round(b + d)];
            if (trong(m, n) && !v.dac(m, n)) v.phu(m, n, d < -1 ? BANG[0] : BANG[3], mo);
          }
        }
      }
    }
    if (p.dap) {
      // chỗ chưởng giáng: đá băng trồi lên, đất nứt, tuyết bụi
      const m = 80;
      const cao = [0, 1, 0.86, 0.36][p.dap];
      for (const [a, l, ng, r] of [
        [66, 9, -0.5, 2.6],
        [91, 13, 0.3, 3],
        [86, 27, 0.14, 4.4],
        [74, 17, -0.3, 3.6],
        [79, 9, 0, 3],
      ])
        mom(v, [Math.min(W - 6, a), DAT], -PI / 2 + ng, l * cao, r);
      for (let i = 0; i < 26 && p.dap < 3; i++) {
        const g = -PI * (0.06 + 0.88 * bam(i, 624));
        const l = (p.dap === 1 ? 13 : 21) * (0.5 + 0.6 * bam(i, 625));
        const [a, b] = [
          Math.round(m + Math.cos(g) * l * 1.1),
          Math.round(DAT - 2 + Math.sin(g) * l),
        ];
        if (!trong(a, b) || v.dac(a, b)) continue;
        v.phu(a, b, TUYET[2], 0.94);
        v.phu(a + 1, b, TUYET[1], 0.9);
        if (i % 2) v.phu(a, b + 1, TUYET[0], 0.9);
      }
      for (let a = 56; a < W - 3; a++)
        if (!v.dac(a, DAT + 1) && bam(a >> 1, 626) < 0.75)
          v.phu(a, DAT + 1, p.dap < 3 ? BANG[2] : BANG[0], 0.9);
    }
    if (p.ham > 0.7 && id !== "chet" && id !== "trung")
      // tiếng gầm: ba cung hơi lạnh trước miệng
      for (let i = 0; i < 3; i++)
        for (let j = -9; j <= 9; j++) {
          const h = -x.gocDau * 0.8 + 0.2 + j * 0.07;
          const l = 21 + i * 4 + (k % 2) * 1.6;
          const [a, b] = [dau[0] + Math.cos(h) * l, dau[1] + 3 + Math.sin(h) * l].map(Math.round);
          if (trong(a, b) && !v.dac(a, b)) v.phu(a, b, i ? TUYET[1] : TUYET[2], 0.9 - i * 0.2);
        }
    // tuyết rơi lất phất quanh mình
    for (let i = 0; i < 14; i++) {
      const q = (t + bam(i, 627)) % 1;
      const a = Math.round(4 + bam(i, 628) * 86 + Math.sin((q + bam(i, 629)) * 2 * PI) * 2);
      const b = Math.round(3 + ((bam(i, 630) * 50 + q * 26) % 74));
      if (!trong(a, b) || v.dac(a, b)) continue;
      const mo = Math.sin(PI * q);
      v.phu(a, b, TUYET[2], 0.94 * mo);
      if (i % 3 === 0 && !v.dac(a + 1, b)) v.phu(a + 1, b, TUYET[1], 0.7 * mo);
    }
  },
};

// trút hơi: hai khung cuối bụng xẹp xuống
const XEP = { ...VE, soDo: { ...SO_DO, r: { ...SO_DO.r, bung: 14.4, hong: 12.6, vai: 14 } } };

export const U_HUNG_VUONG = {
  ma: "T-29",
  w: W,
  h: H,
  rieng: "Tuyết Bằng Thệ Ấn",
  chu_thich:
    "U Hùng Vương 96x88, 39 khung: gấu nâu khổng lồ đứng thẳng, thệ ấn chim băng trên ngực, đá phủ tuyết trên vai; giáng chưởng trồi đá băng, gầm xoè đôi cánh băng sau lưng, chết ngã ngửa",
  ngay: "2026-12-25",
  soDo: SO_DO,
  xuong: (id, k) => xuongVien(id, k, SO_DO),
  ve(id, k) {
    const s = veVien(id === "chet" && k > 3 ? XEP : VE, id, k);
    // bàn chân, bàn tay tì đất: cắt phẳng phần lún
    for (let a = 0; a < W; a++) {
      if (s.alpha(a, DAT + 3) === 255) s.set(a, DAT + 2, VE.vien, 255);
      for (let b = DAT + 3; b < H; b++) if (s.alpha(a, b) === 255) s.set(a, b, 0, 0);
    }
    return s;
  },
};
