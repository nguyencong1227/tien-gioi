// Ngọc Diện Hồ Cơ (T-22), 64x64: TRÙM nhỏ Hồ Lâm Hải, hồ nữ hoá hình ba trăm năm, từng làm chủ mẫu một thế gia: dáng đài các, áo lụa hồng nhiều lớp kín cổ, tay áo rộng, váy chấm đất.
// Mặt trắng như ngọc, tai cáo, búi tóc đen cài trâm vàng có tua, tóc sau buông dài, quạt vàng cầm tay, ba đuôi cáo kem chót trắng xoè sau lưng, hồ hoả hồng bay quanh.
// Đánh: xoè quạt hất một vầng gió hồng kèm hồ hoả. Động tác riêng: HUYỄN ẢNH, che quạt xoay mình, hai ảo ảnh tách ra hai bên rồi nhập lại. Chết: khuỵu xuống giữa vạt váy, quạt rơi, hồ hoả tắt.
import { bam, tong, tron } from "../so-sanh-opus-56/net.mjs";
import { lop } from "./bon-chan.mjs";
import { soKhung, veDai, veNguoi } from "./xuong-nguoi.mjs";
import { haiTay, xuongVien } from "./xuong-vien.mjs";

const W = 64;
const H = 64;
const DAT = 57;
const PI = Math.PI;
const LUA = [0x4c1434, 0x7c2450, 0xac3c70, 0xd4608e, 0xec8cae, 0xf8b4c8, 0xffdce4]; // lụa hồng
const LOT = [0x8c7890, 0xb8a4b8, 0xdccdd8, 0xf4ecf0, 0xffffff]; // áo lót, tà trong
const DA = [0x9c7078, 0xd0a8a8, 0xecd4cc, 0xf8ece4, 0xffffff];
const TOC = [0x0e0814, 0x1e1428, 0x342440, 0x54406a, 0x8470a0];
const VANG = [0x7c4c14, 0xc08828, 0xf0c850, 0xfff0a8];
const LONG = [0x7c4c3c, 0xb47c5c, 0xdcac84, 0xf4d8b4, 0xfff4e0]; // lông đuôi
const HOA = [0xc82c7c, 0xff78b4, 0xffd8ec, 0xffffff];
const DAI = [0x6c1020, 0xb0203c, 0xe04860];

const song = (t) => Math.sin(t * 2 * PI);
const SO_DO = {
  rong: W,
  dat: DAT,
  hong: [33, 38],
  than: 1.54,
  dai: 10.6,
  co: [8.4, -0.04],
  dui: [9, 9.4],
  tay: [7.6, 7.4],
  chanX: [31, 36],
  tayV: [
    [5, 11],
    [9, 8],
  ],
  r: { hong: 4.6, bung: 4.4, vai: 5, so: 5.4, tay: 2.3, chan: 1.9 },
  saiDi: 7,
  saiChay: 13,
  truDi: 0.62,
  truChay: 0.42,
  nhac: 2,
  dong: {
    tho: (k, t) => ({
      tho: (1 - Math.cos(t * 2 * PI)) / 2,
      y: 0.5 - 0.5 * Math.cos(t * 2 * PI),
      than: 0,
      mat: 1,
      quat: 1,
      vk: -0.5 + 0.18 * song(t),
    }),
    di: (k, t) => ({
      y: 0.4 * Math.cos(t * 4 * PI),
      than: -0.04,
      tay: haiTay([4 + 1.4 * song(t), 12], [9, 8]),
      quat: 0.8,
      vk: -0.4 + 0.12 * song(t),
    }),
    chay: (k, t) => ({
      y: 1 + 0.6 * Math.cos(t * 4 * PI),
      than: -0.3,
      dau: 0.12,
      tay: haiTay([-9, 9 + song(t)], [-6, 11 - song(t)]),
      quat: 0.3,
      vk: 2.6,
    }),
    // khép quạt -> kéo ra sau -> xoè lớn -> hất ra trước -> gió loang -> thu
    danh: (k) =>
      [
        { x: -1, than: 0.04, tay: haiTay([4, 8], [9, 6]), quat: 0.3, vk: -1 },
        { x: -3, y: 1, than: 0.14, dau: -0.1, tay: haiTay([-10, 0], [10, 3]), quat: 0.6, vk: -2.4 },
        { x: -3, than: 0.16, dau: -0.1, tay: haiTay([-3, -13], [11, 2]), quat: 1.15, vk: -1.7 },
        { x: -1, y: 1, than: -0.24, dau: 0.1, tay: haiTay([13, -2], [-6, 9]), quat: 1.2, vk: -0.1 },
        {
          x: -1,
          y: 1.4,
          than: -0.28,
          dau: 0.08,
          tay: haiTay([12, 5], [-7, 8]),
          quat: 1.2,
          vk: 0.5,
        },
        { than: -0.08, tay: haiTay([8, 9], [4, 11]), quat: 0.9, vk: -0.1 },
      ][k],
    trung: (k) => ({
      x: [-3, -3, -1][k],
      y: [0, 1.4, 0.6][k],
      than: [0.32, 0.12, 0.04][k],
      dau: [0.4, -0.24, -0.08][k],
      tay: [haiTay([11, -2], [12, -5]), haiTay([8, 6], [6, 8]), haiTay([6, 10], [9, 8])][k],
      quat: [0.5, 0.7, 0.9][k],
      vk: [-1.2, -0.6, -0.5][k],
    }),
    // ngửa -> loạng choạng -> khuỵu -> đổ về trước -> nằm -> im
    chet: (k) => ({
      x: [-2, -2, 0, -1, -3, -3][k],
      y: [0, 2, 8, 12, 13.8, 14][k],
      than: [0.34, 0.1, -0.16, -0.7, -1.14, -1.22][k],
      dau: [0.4, -0.3, -0.4, -0.4, -0.1, -0.12][k],
      mat: k < 2 ? 1 : 0,
      tho: 0,
      tay: [
        haiTay([10, -6], [12, -8]),
        haiTay([6, 7], [8, 6]),
        haiTay([8, 9], [10, 7]),
        haiTay([11, 8], [12, 5]),
        haiTay([13, 4], [14, 2]),
        haiTay([14, 4], [14, 2]),
      ][k],
      quat: [0.8, 0.6, 0, 0, 0, 0][k],
      vk: [-1.4, 0.2, 0, 0, 0, 0][k],
    }),
    // che quạt -> tụ -> tách bóng -> bóng xa -> nhập -> thu
    rieng: (k) => ({
      y: [0.4, 1, -1, -2, 0, 0.4][k],
      than: [0, -0.06, 0.06, 0.1, 0, 0][k],
      dau: [0, -0.12, 0.08, 0.14, 0, 0][k],
      tay: [
        haiTay([7, 3], [8, 8]),
        haiTay([8, 0], [9, 5]),
        haiTay([2, -12], [7, 5]),
        haiTay([1, -13], [7, 4]),
        haiTay([7, 1], [10, 4]),
        haiTay([6, 8], [9, 8]),
      ][k],
      quat: [0.9, 1.1, 1.1, 1.2, 1, 1][k],
      vk: [-1, -1.2, -1.5, -1.65, -1.1, -0.7][k],
    }),
  },
};
const gioCua = (id) => ({ chay: 1, di: 0.35, danh: 0.15 })[id] ?? 0;
const trong = (a, b) => a > 1 && a < W - 2 && b > 1 && b < DAT + 1;

/** Quạt xếp: `o` = tay cầm, `g` = hướng giữa quạt, `xoe` 0..1.2, bán kính `l`. */
function quat(v, o, g, xoe, l) {
  const nua = 0.12 + xoe * 0.92;
  lop(
    v,
    (s) => {
      const P = [o];
      for (let i = 0; i <= 10; i++) {
        const h = g - nua + (2 * nua * i) / 10;
        P.push([
          Math.max(3, Math.min(W - 4, o[0] + Math.cos(h) * l)),
          Math.max(3, Math.min(DAT, o[1] + Math.sin(h) * l)),
        ]);
      }
      s.da(P, (a, b) => {
        const [dx, dy] = [a + 0.5 - o[0], b + 0.5 - o[1]];
        const d = Math.hypot(dx, dy) / l;
        const h = Math.atan2(Math.sin(Math.atan2(dy, dx) - g), Math.cos(Math.atan2(dy, dx) - g));
        if (d > 0.84) return HOA[2];
        if (d < 0.42) return VANG[0];
        const q = ((h + nua) / (2 * nua)) * 7;
        if (d > 0.56 && d < 0.72 && Math.floor(q) % 3 === 1) return DAI[2]; // hoa vẽ trên mặt quạt
        return VANG[q % 1 < 0.34 ? 1 : 2];
      });
    },
    { dam: 0.3 },
  );
}

/** Ngọn hồ hoả hồng nhỏ, `r` ~2-3. */
function hoHoa(v, x, y, r, t, mo = 1) {
  for (let j = -Math.ceil(r * 2.4); j <= r; j++)
    for (let i = -Math.ceil(r); i <= r; i++) {
      const q = j < 0 ? 1 + j / (r * 2.4) : Math.sqrt(Math.max(0, 1 - (j / r) ** 2));
      const e = Math.abs(i - (j < 0 ? song(t - j * 0.08) * 0.9 : 0)) / Math.max(0.3, r * q);
      if (q <= 0 || e > 1) continue;
      const [a, b] = [Math.round(x + i), Math.round(y + j)];
      if (trong(a, b))
        v.phu(a, b, HOA[e < 0.4 && j > -r ? 3 : e < 0.7 && j > -r * 1.4 ? 2 : j < -r ? 0 : 1], mo);
    }
}

const VE = {
  w: W,
  h: H,
  soDo: SO_DO,
  R: LUA,
  D: DA,
  ao: LUA,
  loe: 1.9,
  quan: Array(7).fill(null),
  giay: DAI,
  cheMat: true,
  mat: VANG[2],
  vien: 0x240a1c,
  mauThan(u, w, s) {
    // vạt chéo kín cổ: viền trắng, dải vàng
    const e = w - 1.4 + u * 0.42;
    if (u > -2 && Math.abs(e) < 0.7) return LOT[4];
    if (u > -2 && e > 0.7 && e < 1.6) return VANG[2];
    return tong(LUA, s * 0.86 + 0.06);
  },
  sauLung(v, x, k, id) {
    const t = k / soKhung(id);
    const gio = gioCua(id);
    const chet = id === "chet" ? k : 0;
    const [hx, hy] = x.hong;
    // ba đuôi lớn, to ở giữa, thuôn chót trắng; đuôi giữa cao nhất
    for (const [i, [g0, g1, l]] of [
      [3.7, 5, 6.4],
      [2.7, 3.9, 6],
      [3.15, 4.5, 6.6],
    ].entries()) {
      const ha = chet > 1 ? Math.min(1, (chet - 1) / 3) : 0;
      let [a, b] = [hx - 1, Math.min(hy + 1, DAT - 5)];
      const doan = [];
      const ve =
        0.16 * song(t + i * 0.3) +
        (id === "danh" && k > 1 && k < 5 ? 0.24 : 0) +
        (id === "rieng" && k > 1 && k < 4 ? 0.3 : 0);
      for (let j = 0; j < 6; j++) {
        const q = j / 5;
        let h = g0 + (g1 - g0) * q + ve * (0.4 + q);
        h = h * (1 - gio * 0.6) + (3.05 + i * 0.1) * gio * 0.6;
        h = h * (1 - ha) + (3.1 - i * 0.1) * ha;
        const r = [1.6, 2.4, 3.2, 3.7, 3.3, 1.6][j];
        const r2 = [2.4, 3.2, 3.7, 3.3, 1.6, 0.6][j];
        const buoc = l * (j > 4 ? 0.6 : 0.86);
        const p = Math.max(4 + r2, a + Math.cos(h) * buoc);
        const n = Math.max(4 + r2, Math.min(DAT - r2 + 0.4, b + Math.sin(h) * buoc));
        doan.push([a, b, r, p, n, r2]);
        [a, b] = [p, n];
      }
      const c = doan[3];
      const dx = doan[5][3] - c[0];
      const dy = doan[5][4] - c[1];
      const dl = Math.hypot(dx, dy) || 1;
      lop(
        v,
        (s) =>
          s.khoi(
            doan,
            (m, n, f) => {
              const q = ((m - c[0]) * dx + (n - c[1]) * dy) / (dl * dl) + 0.1 * ((m + n) % 3);
              const rg = 0.07 * Math.sin((m - n) * 1.2);
              return q > 0.42
                ? tong([0xb0a0ac, 0xd8ccd4, 0xf4ecf0, 0xffffff], f + 0.12)
                : tong(LONG, f * 0.94 + rg);
            },
            { dinh: 0.6, day: 4 },
          ),
        { dam: 0.45 },
      );
    }
    // tóc sau buông dài
    const [m, n] = x.dau;
    for (const [i, d] of [0, 2].entries())
      veDai(
        v,
        [m - 3 + d, n + 1 + d * 0.4],
        [4.4, 4.4, 4.4, 4, 3.4],
        PI * (0.6 - i * 0.03) + gio * 0.6 + 0.08 * song(t + i * 0.2),
        PI * (0.52 + gio * 0.32) + 0.2 * song(t + 0.3),
        [2.8, 0.9],
        TOC,
        DAT - 1,
        0.2,
      );
  },
  trenThan(v, x, k, id) {
    const t = k / soKhung(id);
    const chet = id === "chet" ? k : 0;
    const [hx, hy] = x.hong;
    const y0 = Math.min(hy - 4, DAT - 8);
    const y1 = DAT - (chet > 1 ? 0 : 0.6);
    const cao = y1 - y0;
    // vạt váy theo hai bàn chân nên bước đi thấy váy đung đưa
    const c = x.chan;
    const truoc = Math.max(c[1].ban[0], c[3].ban[0]);
    const sau = Math.min(c[1].ban[0], c[3].ban[0]);
    const loe = chet > 1 ? 10 + chet * 0.8 : 8.6;
    const gio = gioCua(id) * 3;
    const trai = (q) =>
      hx - 4.6 + (sau - loe - gio - hx + 4.6) * q ** 0.9 + 0.8 * q * song(t - q * 0.4);
    const phai = (q) =>
      hx + 4.6 + (truoc + loe - 1 - gio * 0.6 - hx - 4.6) * q ** 1.1 + 0.8 * q * song(t - q * 0.4);
    lop(
      v,
      (s) => {
        const P = [];
        for (let i = 0; i <= 8; i++) P.push([Math.max(4, trai(i / 8)), y0 + (cao * i) / 8]);
        for (let i = 1; i < 8; i++)
          P.push([trai(1) + ((phai(1) - trai(1)) * i) / 8, y1 + (i % 2 ? 0.9 : 0)]);
        for (let i = 8; i >= 0; i--) P.push([Math.min(W - 5, phai(i / 8)), y0 + (cao * i) / 8]);
        s.da(P, (a, b) => {
          const q = Math.max(0, Math.min(1, (b - y0) / cao));
          const e = ((a + 0.5 - trai(q)) / (phai(q) - trai(q))) * 2 - 1;
          const nep = 0.13 * Math.sin(e * 11 + q) * Math.min(1, q * 3);
          const m = Math.abs(e - 0.3) - 0.2 - q * 0.1;
          if (q > 0.93) return e > 0.6 ? VANG[1] : VANG[2];
          if (m < 0) return tong(LOT, 0.86 - q * 0.2 + nep);
          if (m < 0.09) return LUA[6];
          if (q > 0.62 && bam(Math.round(e * 7), Math.round(q * 9), 451) < 0.12) return LUA[6]; // cánh hoa thêu
          return tong(LUA, 0.7 - 0.18 * e - 0.26 * e * e + nep);
        });
      },
      { dam: 0.4 },
    );
    // đai đỏ, tua vàng buông trước
    const o = x.T(-1.6, 0);
    const g = Math.atan2(x.vai[1] - hy, x.vai[0] - hx) + PI / 2;
    const D = (a, b) => [
      o[0] + a * Math.cos(g) - b * Math.sin(g),
      Math.min(DAT - 1, o[1] + a * Math.sin(g) + b * Math.cos(g)),
    ];
    lop(v, (s) =>
      s.da([D(-5, -1.6), D(5, -1.6), D(5.2, 1.6), D(-5.2, 1.6)], (a, b) => DAI[b % 2 ? 1 : 2]),
    );
    if (chet < 3) {
      const d = 9 + song(t);
      v.net(
        [
          D(2.4, 1.4),
          [D(2.4, 0)[0] - gio * 1.2 + 0.8 * song(t + 0.2), Math.min(DAT - 4, o[1] + d)],
        ],
        VANG[2],
      );
      v.px(Math.round(D(2.4, 0)[0]), Math.round(o[1]), VANG[3]);
    }
  },
  trenDau(v, x, D, r) {
    lop(
      v,
      (s) => {
        // tai cáo xa, tóc ôm đầu, tai gần
        s.da([D(r * 0.2, -r * 0.8), D(r * 0.8, -r * 2.05), D(r * 1.04, -r * 0.62)], () => LONG[1]);
        s.khoi(
          [
            [...D(-r * 0.24, -r * 0.3), r * 1.06],
            [...D(-r * 0.7, r * 0.5), r * 0.62],
          ],
          (a, b, f) => tong(TOC, f * 0.72 + 0.05 * Math.sin(a * 1.6)),
          { dinh: 0.5, day: 3 },
        );
        // búi tóc cao phía sau
        s.khoi([[...D(-r * 0.86, -r * 1.02), r * 0.62]], (a, b, f) => tong(TOC, f * 0.82), {
          dinh: 0.4,
          day: 2.4,
        });
        // mặt ngọc
        s.da(
          [
            D(-r * 0.16, -r * 0.42),
            D(r * 0.36, -r * 0.62),
            D(r * 0.98, -r * 0.4),
            D(r * 1.02, r * 0.2),
            D(r * 0.76, r * 0.78),
            D(r * 0.44, r * 1.02),
            D(r * 0.02, r * 0.62),
          ],
          (a, b) =>
            tong(
              DA,
              0.98 - Math.max(0, x.dau[0] + 1 - a) * 0.16 - Math.max(0, b - x.dau[1] - 3) * 0.1,
            ),
        );
        s.da(
          [D(-r * 0.8, -r * 0.72), D(-r * 0.42, -r * 2.15), D(r * 0.12, -r * 0.86)],
          () => LONG[3],
        );
      },
      { dam: 0.5 },
    );
    v.da([D(-r * 0.56, -r * 0.94), D(-r * 0.4, -r * 1.66), D(-r * 0.1, -r * 0.98)], LUA[4]);
    // trâm vàng xuyên búi, tua rủ
    v.net([D(-r * 1.7, -r * 1.3), D(r * 0.1, -r * 0.86)], VANG[2]);
    v.khoi([[...D(-r * 1.6, -r * 1.24), 1.2]], () => VANG[3], { dinh: 0.4, day: 1 });
    v.net([D(-r * 1.6, -r), [D(-r * 1.6, 0)[0], D(-r * 1.6, -r * 0.1)[1]]], DAI[2]);
    // lọn mai trước tai
    v.net([D(-r * 0.12, -r * 0.3), D(-r * 0.06, r * 0.9)], TOC[1]);
  },
  cam(v, x, k) {
    const c = x.chan[0];
    const { quat: xoe, vk } = x.p;
    // viền cổ tay áo
    const g = Math.atan2(c.ban[1] - c.gap[1], c.ban[0] - c.gap[0]);
    const o = [c.ban[0] - Math.cos(g) * 1.6, c.ban[1] - Math.sin(g) * 1.6];
    v.net(
      [
        [o[0] - Math.sin(g) * 3.4, o[1] + Math.cos(g) * 3.4],
        [o[0] + Math.sin(g) * 3.4, o[1] - Math.cos(g) * 3.4],
      ],
      LOT[4],
    );
    if (xoe) quat(v, c.ban, vk, xoe, 10.4);
    else quat(v, [[0, 0, 50, 52, 52, 52][k], DAT - 1], -0.5, 0.5, 8); // quạt rơi trên đất
    v.khoi([[...c.ban, 1.6]], (a, b, f) => tong(DA, f), { dinh: 0.4, day: 1.4 });
  },
  sau(v, x, D, k, id) {
    const t = k / soKhung(id);
    const r = SO_DO.r.so;
    const chet = id === "chet" ? k : 0;
    // mắt phượng kẻ đỏ, hoa điền giữa trán, môi son
    const cham = (a, b, c) => v.px(...D(a, b).map(Math.floor), c);
    for (const a of [r * 0.18, r * 0.72]) {
      cham(a, r * 0.02, x.p.mat ? 0x5c1c10 : TOC[1]);
      cham(a + 1, r * 0.02, x.p.mat ? VANG[2] : TOC[1]);
      cham(a - 0.8, -r * 0.18, DAI[2]);
    }
    cham(r * 0.56, -r * 0.4, DAI[1]);
    cham(r * 0.6, r * 0.6, DAI[1]);
    if (id === "rieng" && k > 0 && k < 5) aoAnh(v, k, x.hong);
    // ba ngọn hồ hoả bay quanh; đánh thì lao theo gió quạt, chết thì tắt
    if (id === "danh" && k > 2 && k < 5) {
      gioQuat(v, x.chan[0].ban, k);
      for (let i = 0; i < 3; i++)
        hoHoa(v, [51, 56][k - 3] + [0, 2, -1][i], 17 + i * 13, 2.2, t + i * 0.3, k === 3 ? 1 : 0.7);
    } else if (chet < 4)
      for (let i = 0; i < 3; i++) {
        const g = (t * (id === "rieng" ? 1 : 1 / 3) + i / 3) * 2 * PI + 0.5;
        const [a, b] = [32 + Math.cos(g) * 25, 28 + Math.sin(g) * 17 + chet * 5];
        if (Math.sin(g) > -0.2 || !v.dac(Math.round(a), Math.round(b)))
          hoHoa(v, a, b, 2.5 - chet * 0.5, t * 2 + i * 0.3, 1 - chet * 0.2);
      }
    // cánh hoa rơi
    for (let i = 0; i < (chet > 2 ? 14 : 6); i++) {
      const q = (t + bam(i, 461)) % 1;
      const [a, b] = [
        Math.round(6 + bam(i, 462) * 50 + 3 * Math.sin(q * 6 + i)),
        Math.round(8 + q * 46),
      ];
      if (!trong(a, b) || v.dac(a, b)) continue;
      v.phu(a, b, HOA[1], 0.9 * Math.sin(PI * q));
      if (trong(a + 1, b)) v.phu(a + 1, b, HOA[2], 0.7 * Math.sin(PI * q));
    }
  },
};

/** Vầng gió hồng quét ra từ quạt: ba lớp lưỡi liềm. */
function gioQuat(v, [ox, oy], k) {
  for (let i = 0; i < 3; i++)
    for (let j = 0; j <= 70; j++) {
      const f = j / 70;
      const g = -1.15 + f * 2.3;
      const l = (k === 3 ? 10 : 13) + i * 3.6;
      for (let e = 0; e < 2.8 * Math.sin(PI * f); e += 0.6) {
        const [a, b] = [
          Math.round(ox - 2 + Math.cos(g) * (l - e)),
          Math.round(oy + Math.sin(g) * (l - e) * 1.3),
        ];
        if (trong(a, b))
          v.phu(a, b, HOA[e < 0.6 ? 2 : i === 2 ? 0 : 1], (k === 3 ? 0.9 : 0.55) - i * 0.12);
      }
    }
}

/** Huyễn ảnh: chép chính hình đang vẽ, nhuộm hồng tím, đẩy ra hai bên; mờ dần ở sát mép khung, chỉ hiện sau thân thật. */
function aoAnh(v, k, [hx, hy]) {
  const lech = [0, 8, 16, 18, 9][k];
  const mo = [0, 0.7, 0.92, 0.85, 0.6][k];
  const goc = [];
  for (let b = 2; b <= DAT; b++)
    for (let a = Math.round(hx - 11); a < hx + 12; a++)
      // bỏ ba đuôi: ảo ảnh chỉ là dáng người

      if (v.dac(a, b) && (a > hx - 7 || b > hy + 5)) goc.push([a, b, v.mau(a, b)]);
  const daVe = new Set();
  for (const d of [-lech, lech])
    for (const [a, b, c] of goc) {
      const m = a + d;
      if (m < 3 || m > W - 4 || v.dac(m, b) || daVe.has(m * 100 + b)) continue;
      const sang = (((c >> 16) & 255) + ((c >> 8) & 255) + (c & 255)) / 765;
      const mep = Math.min(1, (Math.min(m, W - 1 - m) - 1) / 5);
      daVe.add(m * 100 + b);
      v.s.set(
        m,
        b,
        tron(tong([0x5c1c60, 0xa03c90, 0xe078c0, 0xffd0f0], sang), c, 0.12),
        Math.round(255 * mo * mep),
      );
    }
}

export const NGOC_DIEN_HO_CO = {
  ma: "T-22",
  w: W,
  h: H,
  rieng: "Huyễn Ảnh",
  chu_thich:
    "Ngọc Diện Hồ Cơ 64x64, 39 khung: hồ nữ đài các áo lụa hồng, mặt ngọc tai cáo, búi tóc trâm vàng, chùm đuôi kem, quạt vàng; hất quạt ra gió hồng và hồ hoả, tách hai ảo ảnh, chết khuỵu giữa vạt váy",
  ngay: "2026-12-25",
  soDo: SO_DO,
  xuong: (id, k) => xuongVien(id, k, SO_DO),
  ve: (id, k) => veNguoi(VE, id, k),
};
