// Trấn Uyên Giao (T-31, id `tran_uyen_giao`), 116x112: TRÙM đàn tế giữa hồ ở Hàn Giao Lĩnh (#3434); người dùng đã duyệt hình (mục 127), chờ bản đồ `han_giao_linh` mới vào game.
// Giao KHÔNG có chân sau: thân dài cuộn khoanh, cổ dựng cao, sừng băng mọc nhánh như san hô, bờm sương, hai tay trước nhỏ ôm viên HÀN CHÂU trước ngực. Khác ba trùm Giao bốn chân ở Triều Khư.
// Đánh: ngả đầu lấy hơi rồi phun hàn khí thẳng xuống trước mặt (Hàn Giao Thổ Tức). Động tác riêng: NHẤT VẤN THÀNH BĂNG, nâng hàn châu lên cao, vòng dấu băng quay quanh người rồi khép lại, băng trồi hai bên. Chết: châu vỡ, khoanh thân lỏng ra, đầu gục xuống đất.
import { bam, tong, tron, Tranh } from "../so-sanh-opus-56/net.mjs";
import { lop } from "./bon-chan.mjs";
import { gai } from "./trum-thu.mjs";
import { veDauGiao, veMatGiao } from "./xuong-giao.mjs";
import { veDai } from "./xuong-nguoi.mjs";
import { bongRan, chanGai, phaCua, toThan, xuongRan } from "./xuong-ran.mjs";

const W = 116;
const H = 112;
const DAT = 105;
const PI = Math.PI;
const THAN = [0x0a0e22, 0x12193a, 0x1c2752, 0x2a3a6c, 0x40558a, 0x6480ac, 0xa4bcd4];
const BUNG = [0x6c7c94, 0x9cb0bc, 0xc8d8d8, 0xeef4ec];
const SUNG = [0x4c7ca4, 0x84b8d4, 0xbce4f0, 0xe8fcff, 0xffffff];
const BOM = [0x6c88b0, 0xa0bcd8, 0xd4e6f0, 0xffffff];
const BANG = [0x3c7cb4, 0x78bce4, 0xc4ecfc, 0xffffff];
const CHAU = [0x1c88a8, 0x5ce0e8, 0xf0ffff];
const VIEN = 0x060a1a;
const U = 7.4;

const SO_DO = {
  co_the: 2.8,
  dat: DAT,
  than: [15, 60],
  song: 30,
  bien: 8,
  dau: [70, 38],
  caoDau: 9.6,
  saiDi: 30,
  saiChay: 30,
  truDi: 1,
  truChay: 1,
  phanThan: 0.6,
  cuon: [48, 35, 14, 1.9],
  r: (s) => (s < 0.4 ? 1.6 + 8.2 * Math.sin((s / 0.4) * PI * 0.5) : 9.8 - (s - 0.4) * 5),
};
const CAO = { ...SO_DO, dau: [66, 31] };

// `chau` = [lệch x, lệch y, độ sáng] của hàn châu so với chỗ ôm; `tay` = hai tay vươn theo châu
const TU_THE = {
  tho: (k) => {
    const t = (k / 4) * 2 * PI;
    return {
      dau: [0.5 * Math.sin(t), -0.6 * Math.cos(t)],
      goc: 0.04 * Math.sin(t),
      phong: 0.6 - 0.6 * Math.cos(t),
      chau: [0, 0.7 * Math.sin(t), 0.4 + 0.2 * Math.cos(t)],
      mat: k === 3 ? 0 : 1,
    };
  },
  danh: (k) =>
    [
      { dau: [-1.6, 0.4], goc: 0.1, phong: 1, chau: [0, 0, 0.6] },
      { dau: [-5, 0.6], goc: 0.44, phong: 2.4, ham: 0.3, cong: 1.3, tuc: 1, chau: [-1, 1, 0.9] },
      { dau: [0, 0.6], goc: -0.3, phong: 1.4, ham: 0.9, tuc: 2, chau: [-1, 2, 1] },
      { dau: [2, 2], goc: -0.5, phong: 0.4, ham: 1, tuc: 3, chau: [-2, 2, 1] },
      { dau: [1.6, 1.8], goc: -0.44, ham: 0.8, tuc: 4, chau: [-1.6, 2, 0.8] },
      { dau: [0.2, 0.6], goc: -0.06, tuc: 5, chau: [0, 0, 0.5] },
    ][k],
  trung: (k) =>
    [
      { dau: [-5, 0], goc: 0.6, cong: 1.3, ham: 0.9, mat: 0, chau: [-3, -3, 0.1] },
      { dau: [-4.6, 2.6], goc: -0.16, cong: 1.5, ham: 0.4, mat: 0, chau: [-1, 3, 0.2] },
      { dau: [-1.6, 1], goc: 0, cong: 1.1, chau: [0, 1, 0.4] },
    ][k],
  chet: (k) =>
    [
      { cuon: 1, dau: [-3, -0.4], goc: 0.6, ham: 1, mat: 0, chau: [4, -5, 0.2] },
      { cuon: 1, dau: [-3, 4], goc: 0.2, cong: 1.3, ham: 0.8, mat: 0, chau: [9, 12, 0.1] },
      { cuon: 0.72, dau: [3, 13], goc: -0.3, ham: 0.7, mat: 0, vo: 1 },
      { cuon: 0.6, dau: [6, 20], goc: -0.12, cong: 0.8, ham: 0.6, mat: 0, vo: 2 },
      {
        cuon: 0.5,
        x: 1,
        dau: [6.4, 99],
        goc: -0.04,
        cong: 0.5,
        ham: 0.4,
        mat: 0,
        bien: 0.7,
        vo: 3,
      },
      { cuon: 0.56, x: 1, dau: [6.6, 99], goc: 0, cong: 0.4, ham: 0.24, mat: 0, bien: 0.55, vo: 4 },
    ][k],
  rieng: (k) =>
    [
      { dau: [-1, 1], goc: -0.16, chau: [2, -1, 0.7], van: 1 },
      { dau: [-2.6, 0], goc: 0, chau: [9, -9, 1], van: 2 },
      { dau: [-3.6, 0], goc: 0.14, ham: 0.4, phong: 1.6, chau: [13, -19, 1.4], van: 3 },
      { dau: [-3.6, 0], goc: 0.2, ham: 1, phong: 2.2, chau: [13, -20, 1.8], van: 4 },
      { dau: [-1, 0.4], goc: 0.06, ham: 0.6, phong: 1, chau: [9, -9, 1], van: 5 },
      { dau: [0, 0.4], goc: 0, chau: [1, -1, 0.5], van: 6 },
    ][k],
};
const xuong = (id, k) =>
  TU_THE[id]
    ? xuongRan("rieng", k, { ...CAO, rieng: () => ({ cuon: 1, ...TU_THE[id](k % 6) }) })
    : xuongRan(id, k, SO_DO);
const giu = ([a, b]) => [Math.max(2, Math.min(W - 3, a)), Math.max(2, Math.min(DAT, b))];
const trong = (a, b) => a > 1 && a < W - 2 && b > 1 && b <= DAT;

/** Sừng băng mọc nhánh: thân chính cong ra sau, ba nhánh chĩa lên. */
function sung(v, D, dx, xa) {
  const P = (a, b) => giu(D(dx + a, b));
  const doan = [
    [0, -5, 2.2, -4, -11, 1.9],
    [-4, -11, 1.9, -11, -16, 1.5],
    [-11, -16, 1.5, -20, -18, 0.6],
    [-3, -9.6, 1.5, -1, -17, 0.6],
    [-7.6, -13.8, 1.4, -7, -22, 0.6],
    [-14, -17, 1.2, -16, -24, 0.5],
  ];
  lop(
    v,
    (t) =>
      t.khoi(
        doan.map(([a, b, r, c, d, q]) => [...P(a, b), r, ...P(c, d), q]),
        (a, b, s) => tong(SUNG, s * 0.94 - (xa ? 0.26 : 0) - (bam(a, b, 421) > 0.8 ? 0.14 : 0)),
        { dinh: 0.35, day: 2 },
      ),
    { dam: 0.25 },
  );
}

/** Tay trước nhỏ: bắp, cẳng, ba vuốt khum quanh châu. */
function tay(v, goc, dich, toi) {
  const g = [(goc[0] + dich[0]) / 2 - 1, (goc[1] + dich[1]) / 2 + 3.4];
  lop(
    v,
    (t) => {
      t.khoi(
        [
          [...giu(goc), 3.4, ...giu(g), 2.5],
          [...giu(g), 2.5, ...giu(dich), 1.9],
        ],
        (a, b, s) => tong(THAN, s * 0.96 - toi),
        { dinh: 0.4, day: 2.4 },
      );
      for (const [a, b] of [
        [2, -2.4],
        [3, 0],
        [2, 2.2],
      ])
        t.net([giu(dich), giu([dich[0] + a, dich[1] + b])], BUNG[toi ? 1 : 3]);
    },
    { dam: 0.4 },
  );
}

/** Hàn châu: cầu băng có lõi sáng, quầng mờ theo độ sáng `l`. */
function veChau(v, [x, y], r, l) {
  const R = r + 3 + l * 5;
  for (let b = Math.floor(-R); b <= R; b++)
    for (let a = Math.floor(-R); a <= R; a++) {
      const d = Math.hypot(a, b);
      const [m, n] = [Math.round(x + a), Math.round(y + b)];
      if (!trong(m, n)) continue;
      if (d <= r)
        v.px(
          m,
          n,
          d > r - 0.9
            ? CHAU[0]
            : Math.hypot(a + r * 0.3, b + r * 0.34) < r * (0.3 + l * 0.2)
              ? CHAU[2]
              : CHAU[1],
        );
      else if (d < R) v.phu(m, n, CHAU[1], 0.5 * Math.min(1, l) * (1 - (d - r) / (R - r)));
    }
}

function ve(id, k) {
  const v = new Tranh(W, H);
  const x0 = xuong(id, k);
  const { p, diem } = x0;
  const t = phaCua(id, k);
  const x = { ...x0, gocDau: p.goc, t };
  const nam = id === "chet" && k > 3;
  const dam = Math.sin(t * 2 * PI);

  const chu = toThan(
    v,
    x,
    ({ s, dai, bung, ngang, sang }) => {
      if (bung) return tong(BUNG, sang * 0.86 + 0.12 - (Math.round(dai) % 5 === 0 ? 0.26 : 0));
      const hang = Math.floor((ngang + 1) * 3.2);
      const e = (((dai + (hang % 2) * 2.4) % 4.8) + 4.8) % 4.8;
      const o = Math.floor((dai + (hang % 2) * 2.4) / 4.8);
      // khoang sương trắng vắt ngang lưng, thưa dần về đầu
      const khoang = Math.sin(dai * 0.17 + Math.sin(dai * 0.05) * 2);
      if (khoang > 0.72 && ngang < 0.24 && bam(o, hang, 422) > 0.3)
        return tong(SUNG, sang * 0.8 - (e < 1 ? 0.2 : 0));
      return tong(THAN, sang * 0.94 + 0.02 - (e < 1 ? 0.16 : e > 3.6 && s > 0.1 ? -0.07 : 0));
    },
    { ngua: 0 },
  );

  // gai băng dọc sống lưng, cao nhất ở cổ
  const dai = diem.at(-1).dai;
  for (let f = 0.1; f < 0.9; f += 0.052) {
    const g = chanGai(v, x, chu, dai * f);
    if (!g) continue;
    const huong = Math.atan2(g.u[1] - g.t[1] * 0.7, g.u[0] - g.t[0] * 0.7);
    gai(v, DAT, [g.x, g.y], huong, (nam ? 0.6 : 1) * (3 + 5.4 * Math.sin(PI * f) ** 2), 1.9, BANG);
  }
  // chót đuôi: quạt băng ba lá
  {
    const [q, q1] = [diem[1], diem[5]];
    if (chu[Math.floor(q.y) * W + Math.floor(q.x)] < 12) {
      const g = Math.atan2(q.y - q1.y, q.x - q1.x);
      for (const [e, l] of [
        [-0.7, 9],
        [0.7, 9],
        [0, 12],
      ])
        gai(v, DAT, [q.x, q.y], g + e + dam * 0.08, l, 2.4, BANG);
    }
  }

  // tay + hàn châu gắn ở ngực
  const nguc = diem.reduce((a, b) => (Math.abs(b.s - 0.77) < Math.abs(a.s - 0.77) ? b : a));
  const ra = [-nguc.t[1], nguc.t[0]]; // hướng bụng
  const vaiTay = [nguc.x + ra[0] * nguc.r * 0.5, nguc.y + ra[1] * nguc.r * 0.5];
  const [cx, cy, cl] = p.chau ?? [0, 0.4 * dam, 0.5];
  const om = giu([vaiTay[0] + 14 + cx, vaiTay[1] + 5 + cy]);
  const buong = id === "chet" && k > 1;
  const roi = id === "chet" && k < 2;
  if (!nam) {
    const d = buong
      ? [vaiTay[0] + 8, vaiTay[1] + 9]
      : roi
        ? [vaiTay[0] + 10, vaiTay[1] + 2 + k * 5]
        : [om[0] - 3, om[1] + 1];
    tay(v, [vaiTay[0] + 1, vaiTay[1] - 3], [d[0] + 2, d[1] - 4], 0.24);
    if (!buong) veChau(v, om, 4.6, cl);
    tay(v, [vaiTay[0] - 2, vaiTay[1] + 1], [d[0], d[1] + 2], 0);
  } else tay(v, [vaiTay[0], DAT - 7], [vaiTay[0] + 10, DAT - 2.4], 0);

  // đầu: sừng xa, bờm sương sau má, rồi sừng gần
  const D = veDauGiao(v, x, {
    R: THAN,
    BUNG,
    u: U,
    mom: 0.92,
    sau: (_, D) => {
      if (!nam) sung(v, D, 3.4, true);
      const g = PI - p.goc;
      for (const [a, b, l, e] of [
        [-3, -4, [6, 6, 5], -0.1],
        [-4, 0, [6, 7, 6], -0.45],
        [-3, 4, [6, 6, 4], -0.8],
      ])
        veDai(
          v,
          giu(D(a, b)),
          nam ? l.slice(0, 2) : l,
          g + e,
          nam ? PI - 0.1 : g + e - 0.5 + dam * 0.14,
          [3, 0.6],
          BOM,
          DAT,
          0.3,
        );
    },
    truoc: (_, D) => sung(v, D, -1, false),
  });
  v.vien(VIEN, { sang: 0.76, khuat: 0.92 });
  veMatGiao(v, x, D, {
    R: THAN,
    u: U,
    mom: 0.92,
    mat: [0x5ce0e8, 0xffffff, 0x0c2c44],
    rau: { dai: nam ? 5 : 13, mau: [BOM[3], BOM[1]] },
    dat: DAT,
  });

  // mắt to, sáng cùng màu hàn châu: nhìn ra được ở cỡ trong game
  if (p.mat) {
    v.da([D(1.4, -2.6), D(6, -1.6), D(5.2, 0.8), D(1.8, 0.4)], CHAU[1]);
    v.net([D(2, -1.4), D(3.4, -1)], CHAU[2]);
    v.px(...D(4.2, -0.8).map(Math.floor), THAN[0]);
    v.net([D(0.8, -3), D(6.4, -1.8)], THAN[0]);
  }

  if (p.tuc) thoTuc(v, D(2 * U, 0.7 * U), p.tuc, k);
  if (p.van) hoiVan(v, p.van);
  if (p.vo) {
    // hàn châu vỡ: mảnh rơi nằm lại trước mặt
    const c = [96, DAT - 1];
    for (let i = 0; i < 13; i++) {
      const g = -PI * bam(i, 423);
      const l = (3 + bam(i, 424) * 13) * [0, 0.7, 1, 1.1, 1.1][p.vo];
      const cao = [0, 1, 0.5, 0, 0][p.vo];
      const [a, b] = giu([c[0] + Math.cos(g) * l, c[1] + Math.sin(g) * l * cao - (i % 2)]);
      if (p.vo === 4 && i % 4 === 0) continue;
      v.px(a, b, CHAU[i % 3]);
      v.px(Math.max(2, a - 1), b, CHAU[0]);
    }
  }
  // hơi lạnh rơi từ thân
  if (id !== "chet")
    for (let i = 0; i < 9; i++) {
      const f = (t + bam(i, 425)) % 1;
      const [a, b] = [Math.round(14 + bam(i, 426) * 70), Math.round(62 + f * 40)];
      if (trong(a, b) && !v.dac(a, b)) v.phu(a, b, BANG[2], 0.85 * Math.sin(PI * f));
    }
  bongRan(v, x, DAT, 5, 3);
  return v.s;
}

/** Hàn khí: hút vào, phun nón chúc xuống, băng trồi chỗ chạm đất. */
function thoTuc(v, [a0, b0], n, k) {
  if (n === 1) {
    for (let i = 0; i < 18; i++) {
      const g = -1 + bam(i, 427) * 2;
      const l = 5 + bam(i, 428) * 15;
      for (let j = 0; j < 4; j++) {
        const [a, b] = [a0 + Math.cos(g) * (l + j), b0 + Math.sin(g) * (l + j)];
        if (trong(a, b)) v.phu(a, b, BANG[Math.max(1, 3 - j)], 0.95 - j * 0.2);
      }
    }
    return;
  }
  const dich = [101, DAT - 3];
  if (n < 5) {
    const xa = [0, 0, 0.55, 1, 1][n];
    const L = Math.hypot(dich[0] - a0, dich[1] - b0);
    const g = Math.atan2(dich[1] - b0, dich[0] - a0);
    for (let i = 0; i < L * xa * 2; i++) {
      const q = i / (L * 2);
      const r = 1.6 + q * 9.6;
      for (let j = -r; j <= r; j += 0.7) {
        const rung = Math.sin(q * L * 0.5 - k * 2 + j * 0.4) * 1.4 * q;
        const [a, b] = [
          a0 + Math.cos(g) * q * L - Math.sin(g) * (j + rung),
          b0 + Math.sin(g) * q * L + Math.cos(g) * (j + rung),
        ];
        if (!trong(a, b)) continue;
        if (bam(Math.floor(a / 2), Math.floor(b / 2), k + 429) < q * 0.34) continue;
        const e = Math.abs(j) / r;
        v.phu(a, b, BANG[e < 0.36 ? 3 : e < 0.72 ? 2 : 1], (n === 4 ? 0.6 : 0.95) * (1 - e * 0.4));
      }
    }
  }
  if (n > 2)
    for (const [i, [a, l, g]] of [
      [90, 12, -1.9],
      [111, 12, -1.3],
      [95, 18, -1.74],
      [107, 18, -1.42],
      [101, 23, -1.55],
    ].entries())
      gai(
        v,
        DAT,
        [a, DAT + 0.4],
        g,
        l * [0, 0, 0, 0.6, 1, 0.45][n],
        3,
        i % 2 ? BANG : [BANG[0], BANG[0], BANG[1], BANG[2]],
      );
}

/** Vòng dấu băng: các mảnh gãy khúc (không phải chữ) quay quanh người, khép lại rồi hoá trụ băng hai bên. */
function hoiVan(v, n) {
  const r = [0, 0.5, 0.82, 1, 0.86, 0, 0][n];
  if (r) {
    const N = 12;
    for (let i = 0; i < N; i++) {
      const g = (i / N) * 2 * PI + n * 0.3;
      const [a, b] = [58 + Math.cos(g) * 51 * r, 66 + Math.sin(g) * 24 * r];
      const truoc = Math.sin(g) > 0;
      const net = [
        [-2, -3],
        [1.6, -1 + (i % 3)],
        [-1, 1],
        [2, 3],
      ].map(([m, o]) => [a + m, b + o]);
      for (const [m, o] of [
        ...net,
        ...net.slice(1).map((q, j) => [(q[0] + net[j][0]) / 2, (q[1] + net[j][1]) / 2]),
      ])
        for (const d of [0, 1]) {
          const [e, f] = [Math.round(m + d), Math.round(o)];
          if (trong(e, f) && (truoc || !v.dac(e, f)))
            v.phu(e, f, d ? CHAU[1] : CHAU[2], [0, 0.6, 0.85, 1, 1][n]);
        }
    }
    // vành mảnh nối các dấu
    for (let i = 0; i < 260; i++) {
      const g = (i / 260) * 2 * PI;
      const [a, b] = [Math.round(58 + Math.cos(g) * 51 * r), Math.round(66 + Math.sin(g) * 24 * r)];
      if (trong(a, b) && !v.dac(a, b) && i % 4) v.phu(a, b, CHAU[1], 0.5);
    }
  }
  const cao = [0, 0, 0, 0.3, 1, 0.8, 0.3][n];
  if (cao)
    for (const [i, [a, l, g, w]] of [
      [7, 20, -1.72, 3],
      [109, 20, -1.42, 3],
      [21, 17, -1.86, 3],
      [95, 17, -1.28, 3],
      [14, 34, -1.62, 4],
      [102, 34, -1.52, 4],
    ].entries())
      gai(
        v,
        DAT,
        [a, DAT + 0.4],
        g,
        l * cao,
        w,
        i < 4 ? [BANG[0], BANG[0], BANG[1], BANG[2]] : BANG,
      );
  if (n === 4)
    for (let i = 0; i < 40; i++) {
      const g = bam(i, 430) * 2 * PI;
      const l = 0.7 + bam(i, 431) * 0.5;
      const [a, b] = [Math.round(58 + Math.cos(g) * 50 * l), Math.round(58 + Math.sin(g) * 44 * l)];
      if (trong(a, b) && !v.dac(a, b)) v.phu(a, b, tron(BANG[3], BANG[1], bam(i, 432)), 0.95);
    }
}

export const TRAN_UYEN_GIAO = {
  ma: "T-31",
  the: { doi_tuong: "Trấn Uyên Giao", nhom: "T" },
  w: W,
  h: H,
  rieng: "Nhất Vấn Thành Băng",
  chu_thich:
    "Trấn Uyên Giao 116x112, 39 khung: giao thân cuộn, sừng băng mọc nhánh, tay ôm hàn châu; thở, trườn, phun hàn khí, trúng đòn, chết gục đầu, nâng châu gọi vòng dấu băng",
  ngay: "2026-12-29",
  soDo: SO_DO,
  xuong,
  ve,
};
