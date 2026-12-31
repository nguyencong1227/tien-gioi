// Hải Ca Ngư Cơ (T-32, id `hai_ca_ngu_co`), 112x96: TRÙM Đầm Sen Lạnh ở Hàn Giao Lĩnh (#3434); người dùng đã duyệt hình (mục 127), chờ bản đồ `han_giao_linh` mới vào game.
// Ngư nữ áo tay rộng kín cổ, đuôi cá màu sen, tóc rong biển dài, ngồi trên đoá SEN BĂNG lướt theo sóng; không có chân nên dùng xương riêng, gợn sóng dưới sen là chỗ tựa.
// Đánh: vốc nước thành chĩa ba rồi phóng tới (Thủy Xoa Thích). Động tác riêng: HẢI CA MÊ HỒN, ngửa mặt hát, sen nở bung, vòng sóng âm và cánh sen lan ra. Chết: sen héo rũ, ngả người xuống đài sen.
import { bam, tong, tron, Tranh } from "../so-sanh-opus-56/net.mjs";
import { he, lop } from "./bon-chan.mjs";
import { lerp } from "./dong-tac.mjs";
import { veVuKhi } from "./giap.mjs";
import { soKhung, veDai } from "./xuong-nguoi.mjs";

const W = 112;
const H = 96;
const DAT = 89;
const PI = Math.PI;
const DA = [0x7088a0, 0xa4c0cc, 0xd2e6e4, 0xf4fcf6];
const TOC = [0x0a2428, 0x123e42, 0x1c5e5e, 0x328682, 0x6cbcae];
const AO = [0x17143c, 0x262260, 0x3a3688, 0x5552ac, 0x8486d0];
const DUOI = [0x3a1a44, 0x642e62, 0x984e80, 0xc87c9e, 0xf0b4c0];
const SEN = [0x7c84b4, 0xacb8d8, 0xd4def0, 0xf2f6fc, 0xffffff];
const HONG = [0xc47ca4, 0xe8a8c4, 0xfcd8e4];
const LA = [0x123c38, 0x1e5a4c, 0x328064, 0x5caa80];
const VANG = [0x9c6c28, 0xe0b048, 0xfce890];
const NUOC = [0x1c5684, 0x3488b8, 0x78c8e4, 0xe0f8ff];
const VIEN = 0x0c0e20;
const SONG = 24;
const TAM = 52; // tâm đài sen

const SO_DO = { dat: DAT, saiDi: SONG, saiChay: SONG, truDi: 1, truChay: 1 };

// `than` góc thân (PI/2 = thẳng), `dau` góc ngẩng đầu, `tay` = [gần, xa] tính từ vai, `no` độ nở của sen, `heo` độ héo 0..1
const nghi = {
  x: 0,
  y: 0,
  than: 1.5,
  dau: 0,
  ham: 0,
  mat: 1,
  tay: [
    [13, 12],
    [12, 15],
  ],
  no: 1,
  heo: 0,
  duoi: 0,
  gio: 0,
};
const TU_THE = {
  tho: (k, t) => ({
    y: -0.8 * Math.sin(t * PI) ** 2,
    dau: 0.05 * Math.sin(t * 2 * PI),
    duoi: Math.sin(t * 2 * PI),
    no: 1 + 0.04 * Math.sin(t * 2 * PI),
    mat: k === 3 ? 0 : 1,
  }),
  di: (k, t) => ({
    y: -1.5 + 1.2 * Math.cos(t * 2 * PI),
    than: 1.46 + 0.04 * Math.sin(t * 2 * PI),
    duoi: 1.2 * Math.sin(t * 2 * PI),
    gio: 0.5,
  }),
  chay: (k, t) => ({
    y: -2 + 1.6 * Math.cos(t * 2 * PI),
    than: 1.24,
    dau: 0.1,
    no: 0.86,
    tay: [
      [18, 5 + Math.sin(t * 2 * PI)],
      [-6, 15],
    ],
    duoi: 1.6 * Math.sin(t * 2 * PI),
    gio: 1,
  }),
  danh: (k) =>
    [
      {
        than: 1.56,
        tay: [
          [8, 14],
          [10, 14],
        ],
        xoa: 1,
      },
      {
        than: 1.74,
        dau: 0.06,
        tay: [
          [-15, -8],
          [16, 4],
        ],
        xoa: 2,
        duoi: -1,
      },
      {
        than: 1.82,
        dau: 0.08,
        tay: [
          [-17, -10],
          [18, 2],
        ],
        xoa: 3,
        duoi: -1.4,
      },
      {
        than: 1.16,
        dau: 0.12,
        ham: 0.6,
        tay: [
          [19, 0],
          [6, 14],
        ],
        xoa: 4,
        duoi: 1.4,
        gio: 0.8,
      },
      {
        than: 1.12,
        dau: 0.12,
        ham: 0.4,
        tay: [
          [19, 3],
          [4, 15],
        ],
        xoa: 5,
        duoi: 1,
        gio: 0.5,
      },
      {
        than: 1.4,
        tay: [
          [16, 9],
          [11, 15],
        ],
        duoi: 0.4,
      },
    ][k],
  trung: (k) =>
    [
      {
        x: -2,
        than: 1.86,
        dau: 0.4,
        ham: 0.8,
        mat: 0,
        no: 0.8,
        tay: [
          [13, -7],
          [10, -10],
        ],
        duoi: 2,
      },
      {
        x: -3,
        y: 1,
        than: 1.68,
        dau: -0.2,
        ham: 0.4,
        mat: 0,
        no: 0.74,
        tay: [
          [7, 6],
          [9, 9],
        ],
        duoi: 1,
      },
      { x: -1, than: 1.56, dau: -0.06, no: 0.9, duoi: 0.4 },
    ][k],
  chet: (k) =>
    [
      {
        than: 1.8,
        dau: 0.5,
        ham: 1,
        mat: 0,
        tay: [
          [12, -10],
          [8, -13],
        ],
        duoi: 2,
      },
      {
        y: 2,
        than: 2.05,
        dau: 0.2,
        ham: 0.6,
        mat: 0,
        tay: [
          [5, -14],
          [14, 4],
        ],
        heo: 0.25,
        duoi: 1,
      },
      {
        y: 6,
        than: 2.45,
        dau: 0.1,
        ham: 0.5,
        mat: 0,
        tay: [
          [2, -13],
          [13, 2],
        ],
        heo: 0.55,
        duoi: 0.4,
      },
      {
        y: 11,
        than: 2.84,
        dau: 0,
        ham: 0.4,
        mat: 0,
        tay: [
          [8, 6],
          [-8, 9],
        ],
        heo: 0.85,
        duoi: -0.6,
      },
      {
        y: 13,
        than: 3.02,
        dau: -0.1,
        ham: 0.2,
        mat: 0,
        tay: [
          [13, 3],
          [-9, 8],
        ],
        heo: 1,
        duoi: -1,
      },
      {
        y: 13.6,
        than: 3.08,
        dau: -0.16,
        mat: 0,
        tay: [
          [14, 4],
          [-9, 9],
        ],
        heo: 1,
        duoi: -1.3,
      },
    ][k],
  rieng: (k) => ({
    y: [0, -1, -2.4, -3, -2, 0][k],
    than: [1.42, 1.54, 1.62, 1.66, 1.6, 1.5][k],
    dau: [-0.2, 0.1, 0.34, 0.42, 0.3, 0.04][k],
    ham: [0, 0.5, 1, 1, 0.8, 0][k],
    mat: k === 5 ? 1 : 0,
    tay: [
      [
        [6, 9],
        [9, 11],
      ],
      [
        [8, 5],
        [14, 2],
      ],
      [
        [7, 5],
        [19, -6],
      ],
      [
        [7, 5],
        [18, -10],
      ],
      [
        [8, 6],
        [18, -4],
      ],
      [
        [12, 11],
        [12, 14],
      ],
    ][k],
    no: [0.9, 1.05, 1.2, 1.28, 1.16, 1][k],
    duoi: [0, 0.6, 1.4, 0.6, -0.4, 0][k],
    gio: [0, 0.2, 0.5, 0.6, 0.4, 0][k],
    ca: k,
  }),
};

function xuong(id, k) {
  const t = k / soKhung(id);
  const p = { ...nghi, ...TU_THE[id](k, t) };
  const hong = [TAM - 4 + p.x, 64 + p.y];
  const vai = [hong[0] + Math.cos(p.than) * 18, Math.min(DAT - 9, hong[1] - Math.sin(p.than) * 18)];
  const g = p.than - 0.1;
  const dau = [vai[0] + Math.cos(g) * 12.6, Math.min(DAT - 8, vai[1] - Math.sin(g) * 12.6)];
  const di = id === "di" || id === "chay";
  // gợn sóng dưới đài sen: sen đi tới thì sóng lùi đều, mỗi chu kì đúng một bước sóng
  const chan = [0, 1, 2, 3].map((i) => ({
    ban: [TAM - 24 + i * SONG - (di ? t * SONG : 0), DAT],
    cham: true,
  }));
  return { p, t, hong, vai, dau, gocDau: p.dau + (p.than - PI / 2) * 0.85, chan };
}
const giu = ([a, b]) => [Math.max(2.4, Math.min(W - 3.4, a)), Math.max(2.4, Math.min(DAT, b))];
const trong = (a, b) => a > 1 && a < W - 2 && b > 1 && b <= DAT + 1;

/** Một cánh sen: hình thoi cong, chót hồng, gân giữa sáng; `toi` làm tối cánh ở xa. */
function canh(v, [x, y], g, l, r, toi) {
  const [ux, uy] = [Math.cos(g), Math.sin(g)];
  const P = (a, b) => giu([x + ux * a * l - uy * b * r, y + uy * a * l + ux * b * r]);
  lop(
    v,
    (t) => {
      t.da(
        [P(0, -0.4), P(0.34, -1), P(0.68, -0.8), P(1, 0), P(0.68, 0.8), P(0.34, 1), P(0, 0.4)],
        (a, b) => {
          const q = ((a - x) * ux + (b - y) * uy) / l;
          const w = (-(a - x) * uy + (b - y) * ux) / r;
          if (q > 0.86) return HONG[toi > 0.1 ? 0 : 1];
          if (q > 0.72) return HONG[toi > 0.1 ? 1 : 2];
          return tong(SEN, 0.34 + q * 0.6 - Math.abs(w) * 0.12 - w * ux * 0.1 - toi);
        },
      );
      t.net([P(0.1, 0), P(0.8, 0)], SEN[toi > 0.1 ? 3 : 4]);
    },
    { dam: 0.42 },
  );
}
/** Sen: `sau` = lớp cánh sau lưng, còn lại là lớp trước. Héo thì cánh rũ ngang, ngắn lại, hai cánh rụng. */
function sen(v, x, sau) {
  const { p } = x;
  const o = [TAM + p.x, DAT - 5 + p.y * (1 - p.heo) * 0.6];
  const n = sau ? 7 : 6;
  for (const i of sau ? [0, 6, 1, 5, 2, 4, 3] : [0, 5, 1, 4, 2, 3]) {
    const e = (i / (n - 1)) * 2 - 1; // -1..1
    const xoe = (sau ? 1.12 : 1.3) * p.no;
    const g = -PI / 2 + e * Math.min(1.5, lerp(xoe, 1.52, p.heo));
    const l = (sau ? 29 : 21) * lerp(1, 0.86, p.heo) * (1 - Math.abs(e) * 0.08);
    canh(v, [o[0] + e * (sau ? 11 : 13), o[1] - (sau ? 2 : 0)], g, l, sau ? 6.4 : 6, sau ? 0.2 : 0);
  }
}

/** Mặt nước dưới sen: đĩa nước, lá sen, gợn sóng chạy theo điểm tựa. */
function nuoc(v, x) {
  const { t, chan } = x;
  lop(v, (s) =>
    s.khoi(
      [[TAM - 26, DAT - 2.6, 2.6, TAM + 26, DAT - 2.6, 2.6]],
      (a, b, l) => (Math.abs(a - TAM) % 9 === 0 ? LA[1] : tong(LA, l * 0.9)),
      { dinh: 0.4, day: 2 },
    ),
  );
  for (let a = 4; a < W - 4; a++) {
    const d = Math.abs(a - TAM) / 48;
    if (d > 1) continue;
    const pha = ((a - chan[0].ban[0]) / SONG) * 2 * PI;
    const h = (1 + Math.cos(pha)) * 1.9 * (1 - d * d) + 0.6;
    for (let j = 0; j <= h; j++) {
      const b = Math.round(DAT + 1 - j);
      v.phu(a, b, NUOC[j > h - 1 ? 3 : j > h - 2.4 ? 2 : 1], v.dac(a, b) ? 0.9 : 0.8);
    }
  }
  for (let i = 0; i < 6; i++) {
    // giọt bắn theo nhịp
    const f = (t + bam(i, 441)) % 1;
    const [a, b] = [Math.round(8 + i * 18), Math.round(DAT - 3 - 9 * Math.sin(PI * f))];
    if (trong(a, b) && !v.dac(a, b)) v.phu(a, b, NUOC[3], 0.9 * (1 - f));
  }
}

/** Đuôi cá: từ hông vắt qua mép sen, cong lên, vây quạt mỏng. */
function duoiCa(v, x) {
  const { hong, p } = x;
  const e = p.duoi;
  const ha = p.heo * 7;
  const D = [
    [hong[0], hong[1], 7.4],
    [hong[0] + 13, hong[1] - 1 + ha * 0.6, 7],
    [hong[0] + 24, hong[1] + 6 + ha * 0.4, 5.4],
    [hong[0] + 34, Math.min(DAT - 5, hong[1] + 9 + ha * 0.4), 3.8],
    [hong[0] + 42, Math.min(DAT - 4, hong[1] + 5 + e + ha * 1.4), 2.4],
  ];
  for (const q of D) q[1] = Math.min(q[1], DAT - q[2] - 0.4); // nằm xuống vẫn không lún
  const [m, n] = D.at(-1);
  // vây: năm tia xoè, màng mỏng sáng dần ra mép
  const g0 = lerp(-0.9, 0.1, p.heo) + e * 0.1;
  const tia = [-0.95, -0.45, 0.05, 0.5, 0.95].map((a, i) => {
    const l = [15, 14, 11, 13, 13][i];
    return giu([m + Math.cos(g0 + a) * l, n + Math.sin(g0 + a) * l]);
  });
  lop(
    v,
    (s) => {
      s.da([[m - 2, n - 1.6], ...tia, [m - 1, n + 2]], (a, b) =>
        tong(DUOI, 0.34 + Math.hypot(a - m, b - n) * 0.045),
      );
      for (const q of tia) s.net([[m, n], q], DUOI[1]);
    },
    { dam: 0.3 },
  );
  lop(v, (s) =>
    s.khoi(
      D.slice(1).map((q, i) => [...D[i], ...q]),
      (a, b, l) => {
        // vảy so le hình quạt
        const h = Math.floor((a - hong[0]) / 3);
        const o = (((b + (h % 2) * 1.5) % 3) + 3) % 3;
        return tong(DUOI, l * 0.92 + 0.04 - (o < 1 && (a - hong[0]) % 3 < 1.2 ? 0.2 : 0));
      },
      { dinh: 0.8, day: 4 },
    ),
  );
}

/** Váy phủ kín hông: các tà dài xếp lớp từ đai xuống mép sen, gấu viền vàng. */
function vay(v, x, lay) {
  const { hong, p } = x;
  const nam = p.heo > 0.7;
  const o = [hong[0] + Math.cos(p.than) * 3, hong[1] - Math.sin(p.than) * 3];
  const TA = nam
    ? [
        [0.55, 15],
        [0.3, 19],
        [0.05, 17],
      ]
    : [
        [2.35, 15],
        [0.3, 23],
        [2, 19],
        [0.72, 23],
        [1.62, 21],
        [1.16, 23],
      ];
  for (const [i, [g0, l]] of TA.entries()) {
    const g = g0 + (nam ? 0 : lay * 0.03 + p.gio * 0.1);
    const [ux, uy] = [Math.cos(g), Math.sin(g)];
    const P = (a, b) => giu([o[0] + ux * a - uy * b, Math.min(DAT - 3, o[1] + uy * a + ux * b)]);
    lop(
      v,
      (t) =>
        t.da(
          [
            P(-1, -3.4),
            P(l * 0.6, -4.8),
            P(l, -5.4),
            P(l + 1.6, 0),
            P(l, 5.4),
            P(l * 0.6, 4.8),
            P(-1, 3.4),
          ],
          (a, b) => {
            const q = (a + 0.5 - o[0]) * ux + (b + 0.5 - o[1]) * uy;
            const w = -(a + 0.5 - o[0]) * uy + (b + 0.5 - o[1]) * ux;
            if (q > l - 0.8) return VANG[w > 2 ? 0 : 1];
            if (q > l - 3.4 && q < l - 2.2) return AO[4];
            return tong(AO, 0.56 + Math.sin(w * 1.3 + i) * 0.16 - (nam ? 0 : i % 2 ? 0.12 : 0));
          },
        ),
      { dam: 0.5 },
    );
  }
  // đai lưng đè lên mép váy
  const T = he(o, p.than);
  v.da([T(-2, -6), T(2, -5.4), T(2, 5.4), T(-2, 6)], (a, b) => ((a + b) % 4 ? VANG[1] : VANG[2]));
}

/** Tay áo rộng: bắp thon, cổ tay loe dài, bàn tay nhỏ. */
function tayAo(v, vai, d, toi, heo) {
  const ban = giu([vai[0] + d[0], Math.min(DAT - 3, vai[1] + d[1])]);
  const g = [
    (vai[0] + ban[0]) / 2 - d[1] * 0.12,
    (vai[1] + ban[1]) / 2 + Math.abs(d[0]) * 0.16 + 1.4,
  ];
  const ru = giu([ban[0] - 3.4, Math.min(DAT - 3, ban[1] + (heo > 0.6 ? 2 : 8))]);
  lop(
    v,
    (t) => {
      t.khoi([[...ban, 2.2]], (a, b, s) => tong(DA, s * 0.95 - toi * 0.6), { dinh: 0.4, day: 1.8 });
      const C = [lerp(g[0], ban[0], 0.72), lerp(g[1], ban[1], 0.72)];
      t.khoi(
        [
          [...vai, 3.5, ...g, 3.3],
          [...g, 3.3, ...C, 3.4],
          [...C, 3, ...ru, 2.4],
        ],
        (a, b, s, f) =>
          b > ru[1] - 0.6 && f < 1.6
            ? VANG[1]
            : tong(AO, s * 0.86 - toi + ((a + b) % 5 === 0 ? -0.08 : 0)),
        { dinh: 0.9, day: 3 },
      );
    },
    { dam: 0.46 },
  );
  return ban;
}

/** Chĩa ba bằng nước ở tay hoặc đang bay. */
function chiaNuoc(v, o, g, dai, dam) {
  const t = new Tranh(W, H);
  veVuKhi(t, o, g, dai * 0.4, dai, 6, DAT, (i, j) => {
    const q = dai - i;
    const a = Math.abs(j);
    if (q < 8 && a <= Math.min(1.6, q * 0.4)) return NUOC[a < 0.6 ? 3 : 2];
    if (q >= 8 && q < 10.4 && a < 5.6) return NUOC[j < 0 ? 3 : 2];
    if (q > 1.8 && q < 9 && Math.abs(a - 4.8) < Math.min(1.1, (q - 1.8) * 0.4))
      return NUOC[j < 0 ? 3 : 2];
    return a < 1.2 ? NUOC[j < 0 ? 3 : i % 5 < 2 ? 1 : 2] : null;
  });
  for (let b = 0; b < H; b++)
    for (let a = 0; a < W; a++) if (t.dac(a, b)) v.phu(a, b, t.mau(a, b), dam);
}

function ve(id, k0) {
  const k = k0 % soKhung(id);
  const v = new Tranh(W, H);
  const x = xuong(id, k);
  const { p, t, hong, vai, dau } = x;
  const D = he(dau, x.gocDau);
  const lay = Math.sin(t * 2 * PI);
  const nam = p.heo > 0.7;

  sen(v, x, true);
  // tóc sau lưng: năm lọn dài, gió thổi thì bay ngang
  for (const [i, [a, b, l]] of [
    [-5, -3, 13],
    [-6, 0, 14],
    [-5, 3, 13],
    [-3, 5, 11],
    [-1, 5, 9],
  ].entries()) {
    const g = nam ? PI - 0.2 - i * 0.16 : PI / 2 + 0.34 + p.gio * 0.62 - i * 0.05;
    veDai(
      v,
      giu(D(a, b)),
      nam ? [l * 0.34, l * 0.3] : [l, l, l * 0.7],
      g,
      nam ? PI / 2 + 0.6 : g + 0.34 * Math.sin((t + i * 0.16) * 2 * PI) * 0.6 + p.gio * 0.2,
      [4.2, 1],
      i % 2 ? TOC : TOC.slice(0, 4),
      DAT - 2,
      0.34,
    );
  }
  tayAo(v, [vai[0] + 2, vai[1] + 2], p.tay[1], 0.24, p.heo);
  sen(v, x, false);
  duoiCa(v, x);

  // thân áo: cổ cao, vạt chéo viền hồng, đai vàng, tà áo phủ hông
  const T = he([(hong[0] + vai[0]) / 2, (hong[1] + vai[1]) / 2], p.than);
  lop(v, (s) => {
    s.khoi(
      [
        [...hong, 6.4, ...T(1, 0.4), 4.8],
        [...T(1, 0.4), 4.9, ...vai, 5.8],
      ],
      (a, b, l) => {
        const [dx, dy] = [a + 0.5 - (hong[0] + vai[0]) / 2, b + 0.5 - (hong[1] + vai[1]) / 2];
        const u = dx * Math.cos(p.than) - dy * Math.sin(p.than);
        const w = dx * Math.sin(p.than) + dy * Math.cos(p.than);
        if (u < -1 && u > -4.6) return VANG[1];
        if (u > 0 && Math.abs(w - 4.4 + u * 0.44) < 1) return VANG[1];
        return tong(AO, l * 0.92);
      },
      { dinh: 0.8, day: 4 },
    );
  });
  vay(v, x, lay);
  // cổ + cổ áo
  lop(
    v,
    (s) =>
      s.khoi([[...vai, 3, ...D(-0.6, 4), 2.5]], (a, b, l) => tong(DA, l * 0.8), {
        dinh: 0.4,
        day: 2,
      }),
    { dam: 0.2 },
  );
  v.net([giu([vai[0] - 3, vai[1] - 3.4]), giu([vai[0] + 3.6, vai[1] - 2.8])], VANG[1]);

  // đầu
  lop(
    v,
    (s) =>
      s.khoi(
        [
          [...D(0.4, -0.4), 6.2],
          [...D(2, 2.4), 4],
        ],
        (a, b, l) => tong(DA, l * 0.8 + 0.2),
        { dinh: 0.5, day: 3 },
      ),
    { dam: 0.3 },
  );
  // vây tai
  v.da([D(-2, -1), D(-7.6, -5.6), D(-6.4, -1), D(-7.6, 2.6), D(-2.4, 2.6)], (a, b) =>
    (a + b) % 3 === 0 ? DUOI[2] : DUOI[4],
  );
  // tóc mái + búi
  lop(
    v,
    (s) => {
      s.khoi(
        [
          [...D(-1.6, -3.6), 5.8],
          [...D(-4, -0.4), 4],
          [...D(-3.4, -9), 3.4],
        ],
        (a, b, l) => tong(TOC, l * 0.9 + (Math.round(a * 0.7 - b) % 3 === 0 ? 0.12 : 0)),
        { dinh: 0.5, day: 3 },
      );
      s.da([D(-1, -8), D(5.8, -5.6), D(6.4, -2.4), D(3.2, -3.8), D(0, -2.4)], (a, b) =>
        tong(TOC, 0.5 + ((a + b) % 3) * 0.1),
      );
    },
    { dam: 0.36 },
  );
  // mũ san hô nhánh + ngọc trai
  for (const [a, b, c, d] of [
    [0.6, -8.4, 1.4, -15],
    [1, -11, 4.4, -14],
    [-1.6, -9.4, -4.4, -17],
    [-3, -13, -7.4, -15.4],
    [3.4, -7.6, 6.8, -11.6],
  ]) {
    v.net([giu(D(a, b)), giu(D(c, d))], HONG[0]);
    v.net([giu(D(a + 1, b)), giu(D(c + 0.6, d))], HONG[1]);
  }
  v.net([D(-3.4, -7), D(5, -6)], VANG[1]);
  v.px(...D(3, -6.6).map(Math.floor), VANG[2]);

  const ban = tayAo(v, [vai[0] - 2, vai[1] + 2.4], p.tay[0], 0, p.heo);
  v.vien(VIEN, { sang: 0.72, khuat: 0.9 });

  // mặt: mày, mắt, môi, vảy má
  const cham = (a, b, c) => v.px(...D(a, b).map(Math.floor), c);
  for (const e of [1.4, 5]) {
    cham(e, -1.8, TOC[1]);
    cham(e + 1, -1.8, TOC[1]);
    if (p.mat) {
      cham(e, -0.2, 0x2a9c98);
      cham(e, 0.8, 0x0c2c40);
      cham(e + 1, -0.2, 0xffffff);
      cham(e + 1, 0.8, 0x2a9c98);
    } else {
      cham(e, 0.8, TOC[0]);
      cham(e + 1, 0.8, TOC[0]);
    }
  }
  cham(0.4, 2.6, HONG[1]);
  if (p.ham > 0.3) {
    for (const [a, b] of [
      [3.6, 4],
      [4.4, 4],
      [3.6, 5],
      [4.4, 5],
    ])
      cham(a, b, p.ham > 0.7 || b < 5 ? 0x7c2040 : DA[2]);
  } else {
    cham(3.6, 4.2, 0xc05478);
    cham(4.6, 4.2, 0xc05478);
  }

  nuoc(v, x);
  if (p.xoa) xoaNuoc(v, p.xoa, ban);
  if (p.ca !== undefined) haiCa(v, p.ca, D(6, 4));
  if (p.heo > 0.2)
    // cánh sen rụng trên mặt nước
    for (let i = 0; i < Math.round(p.heo * 5); i++) {
      const a = [9, 97, 20, 88, 103][i];
      for (const [d, e, c] of [
        [0, 0, 2],
        [1, 0, 2],
        [2, 0, 1],
        [1, -1, 2],
        [3, 0, 0],
      ])
        v.px(a + d, DAT - 1 + e - (i % 2), HONG[c]);
    }
  v.bong(TAM, DAT + 1, 44, 2.4, 60);
  return v.s;
}

/** Thủy Xoa: nước tụ ở tay thành chĩa -> phóng đi -> vỡ toé. */
function xoaNuoc(v, n, [a, b]) {
  if (n === 1)
    for (let i = 0; i < 16; i++) {
      const g = (i / 16) * 2 * PI;
      const l = 4 + bam(i, 442) * 8;
      const [m, o] = [Math.round(a + Math.cos(g) * l), Math.round(b + Math.sin(g) * l)];
      if (trong(m, o)) v.phu(m, o, NUOC[2 + (i % 2)], 0.9);
    }
  if (n === 2 || n === 3) {
    // tay giơ ra SAU đầu, chĩa dựng chếch: mặt và mũ san hô lộ trọn
    chiaNuoc(v, [a, b], n === 2 ? -1.6 : -1.75, n === 2 ? 17 : 23, n === 2 ? 0.8 : 1);
    // bàn tay nắm đè lên cán
    for (const [d, e, c] of [
      [-1, -1, 3],
      [0, -1, 3],
      [1, -1, 2],
      [-1, 0, 3],
      [0, 0, 2],
      [1, 0, 1],
      [-1, 1, 1],
      [0, 1, 1],
    ])
      v.px(a + d, b + e, DA[Math.min(c, DA.length - 1)]);
  }
  if (n === 4 || n === 5) {
    const o = n === 4 ? [88, 47] : [94, 52];
    // vệt nước xoắn sau chĩa
    for (let i = 0; i < (n === 4 ? 30 : 16); i += 0.5)
      for (const s of [-1, 1]) {
        const [m, q] = [
          Math.round(o[0] - 6 - i),
          Math.round(o[1] - 1 - i * 0.24 + s * Math.sin(i * 0.5) * (1 + i * 0.09)),
        ];
        if (trong(m, q) && !v.dac(m, q)) v.phu(m, q, NUOC[s > 0 ? 3 : 2], 0.9 * (1 - i / 32));
      }
    if (n === 4) chiaNuoc(v, o, 0.24, 18, 1);
    else
      for (let i = 0; i < 46; i++) {
        const g = bam(i, 443) * 2 * PI;
        const l = 2 + bam(i, 444) * 15;
        const [m, q] = [o[0] + 4 + Math.cos(g) * l * 0.8, o[1] + 4 + Math.sin(g) * l];
        if (trong(m, q) && trong(m + 1, q)) {
          v.phu(m, q, NUOC[3], 0.95);
          if (i % 3) v.phu(m + 1, q, NUOC[2], 0.8);
        }
      }
  }
}

/** Hải ca: sóng âm hình cung lan từ miệng, cánh sen bay theo. */
function haiCa(v, k, [x, y]) {
  const n = [0, 1, 2, 3, 3, 0][k];
  for (let c = 0; c < n; c++) {
    const r = 9 + c * 11 + (k === 4 ? 9 : 0) + k;
    for (let i = 0; i <= 240; i++) {
      const g = -1.15 + (i / 240) * 2;
      const rung = Math.sin(g * 5 + k) * 0.8;
      for (let d = 0; d < 2; d++) {
        const [a, b] = [
          Math.round(x + Math.cos(g) * (r + rung + d)),
          Math.round(y + Math.sin(g) * (r + rung + d)),
        ];
        if (trong(a, b) && !v.dac(a, b))
          v.phu(
            a,
            b,
            d ? NUOC[2] : tron(HONG[2], 0xffffff, 0.4),
            (k === 4 ? 0.55 : 0.95) * (1 - c * 0.16) * Math.sin(PI * (0.08 + (i / 240) * 0.84)),
          );
      }
    }
  }
  if (k > 0 && k < 5)
    for (let i = 0; i < 16; i++) {
      const g = (i / 16) * 2 * PI + k * 0.34;
      const [a, b] = [
        Math.round(TAM + Math.cos(g) * (26 + k * 6)),
        Math.round(56 + Math.sin(g) * (10 + k * 5) - k * 3),
      ];
      for (const [d, e, c] of [
        [0, 0, 2],
        [1, 0, 1],
        [1, 1, 0],
      ])
        if (trong(a + d, b + e) && !v.dac(a + d, b + e)) v.px(a + d, b + e, HONG[c]);
    }
}

export const HAI_CA_NGU_CO = {
  ma: "T-32",
  the: { doi_tuong: "Hải Ca Ngư Cơ", nhom: "T" },
  w: W,
  h: H,
  rieng: "Hải Ca Mê Hồn",
  chu_thich:
    "Hải Ca Ngư Cơ 112x96, 39 khung: ngư nữ ngồi sen băng lướt sóng; thở, lướt, lướt nhanh, phóng chĩa nước, trúng đòn, sen héo ngả xuống, hát gọi sóng âm và cánh sen",
  ngay: "2026-12-29",
  soDo: SO_DO,
  xuong,
  ve,
};
