// Liệt Không Ưng (Hàn Giao Lĩnh, #3440), 104x100: ưng dáng đứng thẳng như chim cắt, lông mun ngực kem; hai cánh và đuôi là những LƯỠI GƯƠM mới tôi, màu thép chuyển lam -> tím -> vàng rơm về phía chót.
// Khép cánh thì gươm xếp như áo choàng, mở ra thì thành hai quạt gươm. Khác Phong Nha (nhỏ, xám, khom người) và Tàn Bằng Lão Tổ (bờm lông băng, cánh gãy).
// Đánh: vung cánh qua đầu chém xuống, một vầng đao gió bay đi. Động tác riêng: PHONG ẢNH TẬP SÁT, rạch trời chui vào khe nứt, chỉ còn bóng, rồi bổ xuống từ trên cao.
import { bam, tong, tron, Tranh } from "../so-sanh-opus-56/net.mjs";
import { he, lop } from "./bon-chan.mjs";
import { lerp } from "./dong-tac.mjs";
import { chanChim, longRung, soKhungChim, xuongChim } from "./xuong-chim.mjs";

const W = 104;
const H = 100;
const DAT = 91;
const PI = Math.PI;
const LONG = [0x14131c, 0x23222f, 0x363646, 0x4e4e60, 0x6c6b7c, 0x94909a];
const KEM = [0x6e5a50, 0xa08a74, 0xd2bd9c, 0xf2e4c6];
const THEP = [0x24364e, 0x3e5a7a, 0x6688a6, 0x9cbad0, 0xdceaf2, 0xffffff];
const TOI = [0x6a5cb0, 0xa86a9c, 0xe8b868]; // màu tôi: tím -> hồng -> vàng rơm ở chót
const VANG = [0x5c3a14, 0xa87024, 0xe4ac3c, 0xffe08a];
const KHE = [0x0c0a24, 0x2c2470, 0x6cd8f4, 0xffffff];
const VIEN = 0x0b0c14;

const SO_DO = {
  w: W,
  dat: DAT,
  than: [46, 56],
  dai: 10,
  goc: 0.86,
  co: [12, 1.2],
  dui: [13, 15],
  chanX: [44, 53],
  duoi: [24, 0],
  mo: 9,
  maoCao: 7,
  r: { than: 10.4, nguc: 9.4, co: 5.6, so: 6.8, dui: 5.4 },
  saiDi: 11,
  saiChay: 19,
  truDi: 0.62,
  truChay: 0.42,
  nhac: 5,
  // `ga`, `gb` = hướng cánh gần, cánh xa (đơn vị PI: 1,36 khép dọc lưng, 0,5 dựng đứng, 0 chĩa ra trước)
  dong: {
    tho: (k, t) => ({
      ga: 1.36 - 0.02 * Math.sin(t * 2 * PI),
      gb: 1.32,
      xoe: 0.05 * (1 - Math.cos(t * 2 * PI)),
    }),
    di: (k, t) => ({
      ga: 1.36 + 0.025 * Math.sin(t * 4 * PI),
      gb: 1.33 - 0.025 * Math.sin(t * 4 * PI),
      xoe: 0.08,
    }),
    chay: (k, t) => ({
      x: -1,
      y: -2 - 2 * Math.abs(Math.sin(t * 2 * PI)),
      nghieng: -0.62,
      co_: -0.1,
      vuon: 2,
      dau: 0.24,
      ga: 0.9 + 0.2 * Math.sin(t * 2 * PI),
      gb: 0.82 + 0.2 * Math.sin(t * 2 * PI),
      xoe: 0.8,
      gio: 1,
    }),
    danh: (k) =>
      [
        { x: -1, y: 2, nghieng: -0.1, ga: 1.24, gb: 1.2, xoe: 0.2 },
        {
          x: -4,
          y: 1,
          nghieng: 0.1,
          dau: -0.1,
          ga: 0.8,
          gb: 0.72,
          xoe: 0.6,
          chan: chanChim([-3, 1]),
        },
        {
          x: -4,
          y: -2,
          nghieng: 0.16,
          dau: -0.2,
          mo: 0.8,
          ga: 0.56,
          gb: 0.5,
          xoe: 0.8,
          chan: chanChim([-3, 1]),
        },
        {
          x: 0,
          y: 3,
          nghieng: -0.2,
          co_: 0.1,
          dau: 0.2,
          mo: 1,
          ga: -0.04,
          gb: 0.1,
          xoe: 0.5,
          dao: 1,
          chan: chanChim([-5, 5]),
          lat: -1,
        },
        {
          x: 0,
          y: 4,
          nghieng: -0.24,
          co_: 0.06,
          dau: 0.2,
          mo: 0.5,
          ga: -0.2,
          gb: -0.06,
          xoe: 0.3,
          dao: 2,
          chan: chanChim([-5, 5]),
          lat: -1,
        },
        { x: -1, y: 1.6, nghieng: -0.16, ga: 1.2, gb: 1.1, xoe: 0.3, chan: chanChim([-2, 2]) },
      ][k],
    trung: (k) =>
      [
        {
          x: -4,
          y: -1,
          nghieng: 0.24,
          co_: 0.2,
          dau: 0.4,
          mo: 1,
          mat: 0,
          ga: 0.86,
          gb: 0.7,
          xoe: 0.9,
        },
        {
          x: -5,
          y: 3,
          nghieng: -0.1,
          co_: -0.3,
          dau: -0.3,
          mo: 0.4,
          mat: 0,
          ga: 1.1,
          gb: 0.98,
          xoe: 0.6,
        },
        { x: -2, y: 1.6, nghieng: -0.06, dau: -0.1, ga: 1.28, gb: 1.22, xoe: 0.2 },
      ][k],
    chet: (k) =>
      [
        { x: -4, nghieng: 0.24, co_: 0.2, dau: 0.6, mo: 1, mat: 0, ga: 0.62, gb: 0.5, xoe: 1 },
        { x: -3, y: 5, nghieng: 0, co_: -0.1, dau: 0.2, mo: 0.8, mat: 0, ga: 0.8, gb: 0.7, xoe: 1 },
        {
          x: 0,
          y: 15,
          nghieng: -0.5,
          co_: -0.3,
          dau: 0,
          mo: 0.6,
          mat: 0,
          ga: 0.92,
          gb: 0.84,
          xoe: 0.9,
          chan: chanChim([3, -3]),
        },
        {
          x: 0,
          y: 26,
          nghieng: -0.84,
          co_: -0.3,
          dau: 0.2,
          mo: 0.5,
          mat: 0,
          ga: 0.96,
          gb: 0.9,
          xoe: 0.6,
          nam: 1,
          chan: chanChim([-6, -9]),
        },
        {
          x: 0,
          y: 26,
          nghieng: -0.88,
          co_: -0.46,
          dau: 0.34,
          mo: 0.3,
          mat: 0,
          ga: 1,
          gb: 0.94,
          xoe: 0.5,
          nam: 1,
          chan: chanChim([-8, -11]),
        },
        {
          x: 0,
          y: 26,
          nghieng: -0.9,
          co_: -0.52,
          dau: 0.4,
          mo: 0.2,
          mat: 0,
          ga: 1.01,
          gb: 0.96,
          xoe: 0.42,
          nam: 1,
          chan: chanChim([-8, -11]),
        },
      ][k],
    rieng: (k) =>
      [
        { x: -2, y: 5, nghieng: -0.2, dau: 0.1, ga: 0.96, gb: 0.86, xoe: 0.6, khe: 0.5 },
        {
          x: -6,
          y: -7,
          nghieng: 0.2,
          dau: 0.2,
          mo: 0.7,
          ga: 0.6,
          gb: 0.5,
          xoe: 1,
          khe: 1,
          chan: chanChim([0, 3], [12, 15]),
        },
        {
          x: -8,
          y: -10,
          nghieng: 0.1,
          ga: 0.7,
          gb: 0.6,
          xoe: 0.7,
          khe: 1,
          bong: 1,
          chan: chanChim([-2, 1], [15, 18]),
        },
        {
          x: 6,
          y: -8,
          nghieng: -1.5,
          co_: 0.3,
          dau: 0.3,
          mo: 0.6,
          ga: 0.76,
          gb: 0.68,
          xoe: 0.1,
          bo: 1,
          khe: 0.5,
          chan: chanChim([10, 14], [10, 13]),
        },
        {
          x: 5,
          y: 7,
          nghieng: -0.3,
          dau: 0.1,
          mo: 1,
          ga: -0.06,
          gb: 0.66,
          xoe: 0.5,
          bo: 2,
          chan: chanChim([-3, 9]),
        },
        { x: 1, y: 3, nghieng: -0.2, ga: 1.1, gb: 1, xoe: 0.4, bo: 3, chan: chanChim([0, 4]) },
      ][k],
  },
};

const huong = ([a, b], g, l) => [a + Math.cos(g) * l, b - Math.sin(g) * l];
/** Kéo điểm mút về trong khung theo đúng hướng. */
function trongKhung(o, d, r) {
  let m = 1;
  for (const [a, b, lo, hi] of [
    [o[0], d[0], r + 2, W - r - 3],
    [o[1], d[1], r + 2, DAT - r],
  ])
    if (b < lo) m = Math.min(m, Math.max(0.15, (a - lo) / (a - b || 1)));
    else if (b > hi) m = Math.min(m, Math.max(0.15, (hi - a) / (b - a || 1)));
  return [o[0] + (d[0] - o[0]) * m, Math.min(DAT - r, o[1] + (d[1] - o[1]) * m)];
}
/** Một lưỡi gươm: gốc `o`, hướng `g`, dài `l`, nửa bản `r`. Rãnh máu tối ở giữa, sống sáng một bên, chót vát chéo, màu tôi dồn về chót. */
function veGuom(v, o, g, l, r, toi = 0) {
  const d = trongKhung(o, huong(o, g, l), 1);
  const dai = Math.hypot(d[0] - o[0], d[1] - o[1]) || 1;
  const [ux, uy] = [(d[0] - o[0]) / dai, (d[1] - o[1]) / dai];
  lop(
    v,
    (t) => {
      const [x0, y0, x1, y1] = t.hop([o, d], r + 1);
      for (let y = y0; y <= y1; y++)
        for (let x = x0; x <= x1; x++) {
          const [dx, dy] = [x + 0.5 - o[0], y + 0.5 - o[1]];
          const [a, w] = [dx * ux + dy * uy, dx * uy - dy * ux];
          if (a < -1 || a > dai || y > DAT) continue;
          const q = a / dai;
          // bản gươm nở dần tới 70 % rồi vát về mũi
          const n = q < 0.7 ? lerp(r * 0.72, r, q / 0.7) : r * ((1 - q) / 0.3) ** 0.7;
          if (Math.abs(w) > n) continue;
          let m =
            w > n - 0.9
              ? THEP[5]
              : Math.abs(w) < 0.5 && q < 0.74
                ? THEP[0]
                : tong(THEP, (w > 0 ? 0.62 : 0.32) - toi);
          if (toi > 0.1 && w > n - 0.9) m = THEP[3];
          if (q > 0.56 && w <= n - 0.9)
            m = tron(m, TOI[q > 0.86 ? 2 : q > 0.72 ? 1 : 0], toi > 0.1 ? 0.45 : 0.68);
          t.px(x, y, m);
        }
    },
    { dam: 0.6 },
  );
}
/** Cánh: vai `S`, hướng `g` (rad), `xoe` 0..1, `lat` = -1 thì quạt mở xuống dưới (lúc vung ra trước, không che đầu). Năm gươm dài ở cổ cánh, bốn gươm ngắn dọc cẳng, lông mun phủ khớp. */
function veCanh(v, S, g, xoe, xa, lat = 1) {
  const toi = xa ? 0.2 : 0;
  const mo = Math.min(1, xoe * 1.4);
  const K = trongKhung(S, huong(S, g + 0.2, lerp(6, 11, mo)), 4);
  const C = trongKhung(K, huong(K, g - 0.1, lerp(5, 11, mo)), 4);
  for (let i = 3; i >= 0; i--) {
    const f = i / 3;
    veGuom(
      v,
      [lerp(K[0], S[0], f), lerp(K[1], S[1], f)],
      g + lat * (0.16 + xoe * 1.15 + f * (0.08 + 0.4 * xoe)),
      lerp(25, 18, f),
      3.2,
      toi + 0.06,
    );
  }
  for (let i = 4; i >= 0; i--) {
    const f = i / 4;
    veGuom(
      v,
      [lerp(C[0], K[0], f * 0.7), lerp(C[1], K[1], f * 0.7)],
      g + lat * (f * (0.24 + 1.1 * xoe) - 0.1),
      lerp(36, 27, f) - (i === 0 ? 3 : 0),
      3.4,
      toi,
    );
  }
  lop(v, (t) =>
    t.khoi(
      [
        [...S, 6.2, ...K, 4.6],
        [...K, 4.6, ...C, 3],
      ],
      (a, b, s) => {
        const vay = (a + 2 * b) % 5 === 0 ? 0.16 : 0;
        return b > DAT ? null : tong(LONG, s * 0.92 - toi * 0.8 + vay);
      },
      { dinh: 0.6, day: 3.4 },
    ),
  );
  // chuôi: chốt vàng ở cổ cánh
  if (!xa)
    for (const [a, b, c] of [
      [0, 0, 2],
      [1, 0, 3],
      [0, 1, 1],
      [1, 1, 2],
    ])
      v.px(C[0] + a, C[1] + b, VANG[c]);
}
function veChan(v, c, toi) {
  lop(
    v,
    (t) =>
      t.khoi(
        [[...c.gap, 2, c.ban[0], c.ban[1] - 1.6, 1.8]],
        (a, b, s) => tong(VANG, s - toi - (b % 3 === 0 ? 0.2 : 0)),
        { dinh: 0.3, day: 1.6 },
      ),
    { dam: 0.4 },
  );
  lop(v, (t) =>
    t.khoi(
      [[...c.goc, SO_DO.r.dui, ...c.gap, 2.8]],
      (a, b, s) =>
        b > DAT
          ? null
          : (Math.round(a) + Math.round(b) * 2) % 5 === 0
            ? tong(KEM, s * 0.6 - toi)
            : tong(LONG, s * 0.84 - toi),
      { dinh: 0.4, day: 3 },
    ),
  );
  const [x, y] = c.ban;
  for (const [d, l] of [
    [-1, 5],
    [1, 8],
    [1, 4],
  ]) {
    const e = [x + d * l, c.cham ? y - 0.2 : Math.min(DAT, y + 4)];
    v.net([[x, y - 1.6], [x + d * l * 0.6, y - 1.6], e], tong(VANG, 0.8 - toi));
    v.net(
      [
        [x, y - 0.6],
        [x + d * l * 0.6, y - 0.5],
      ],
      tong(VANG, 0.4 - toi),
    );
    for (const f of [0, 1])
      v.px(e[0] + d * f, Math.min(DAT, e[1] - f * 0.2), f ? THEP[4] : THEP[1]);
  }
}
/** Khe nứt trên trời: hình thoi răng cưa, trong lòng tối có sao, mép sáng. */
function veKhe(v, [cx, cy], cao, rong) {
  for (let i = -cao; i <= cao; i++) {
    const y = Math.round(cy + i);
    if (y < 2 || y >= DAT) continue;
    const n = rong * (1 - Math.abs(i) / cao) ** 0.8 + (bam(Math.round(i / 3), 7) - 0.4) * 2.4;
    const gx = cx - i * 0.22 + (bam(Math.round(i / 5), 9) - 0.5) * 3;
    for (let a = -Math.max(0, n) - 1; a <= Math.max(0, n) + 1; a++) {
      const x = Math.round(gx + a);
      if (x < 2 || x > W - 3) continue;
      const mep = Math.abs(a) >= n;
      v.px(
        x,
        y,
        mep
          ? KHE[Math.abs(i) < cao * 0.7 ? 3 : 2]
          : Math.abs(a) > n - 1.2
            ? KHE[2]
            : bam(x, y, 3) > 0.95
              ? KHE[3]
              : KHE[Math.abs(a) > n * 0.55 ? 1 : 0],
      );
    }
  }
}
/** Vầng đao gió: cung tròn tâm (cx, cy), bán kính r, góc từ a0 tới a1, bụng dày `day`. */
function vangDao(v, [cx, cy], r, a0, a1, day, mo) {
  for (let i = 0; i <= 120; i++) {
    const q = i / 120;
    const g = lerp(a0, a1, q);
    const n = day * Math.sin(q * PI);
    for (let e = 0; e <= n; e += 0.6) {
      const [a, b] = [cx + Math.cos(g) * (r - e), cy + Math.sin(g) * (r - e)];
      if (a > 2 && a < W - 2 && b > 2 && b < DAT)
        v.phu(
          a,
          b,
          e < 1.2 ? KHE[3] : e < n * 0.55 ? KHE[2] : THEP[3],
          mo * (e < 1.2 ? 1 : 0.85 - (e / (n + 1)) * 0.5),
        );
    }
  }
}

function veThan(v, x, id, k, t) {
  const { p, T, tam, nguc, dau, chan, g } = x;
  const { r } = SO_DO;
  const nam = p.nam;
  const S = T(6, -3);
  veCanh(v, [S[0] + 3, S[1] - 1], p.gb * PI, p.xoe, true, p.lat);
  // đuôi ba gươm
  const M = T(-SO_DO.dai * 0.9, -1);
  for (const i of [-1, 1, 0])
    veGuom(
      v,
      M,
      PI + (nam ? 0 : lerp(g, 1, 0.3)) + i * (0.13 + p.xoe * 0.12) - (p.duoi ?? 0) * 0.3,
      i ? 21 : 25,
      2.6,
      i ? 0.14 : 0.04,
    );
  veChan(v, chan[1], 0.24);
  lop(v, (s) =>
    s.khoi(
      [
        [...M, r.than * 0.56, ...tam, r.than + p.tho * 0.5],
        [...tam, r.than + p.tho * 0.5, ...nguc, r.nguc],
        [...nguc, r.co * 1.3, ...dau, r.co],
      ],
      (a, b, m) => {
        if (b > DAT) return null;
        const [dx, dy] = [a + 0.5 - tam[0], b + 0.5 - tam[1]];
        const u = dx * Math.cos(g) - dy * Math.sin(g);
        const w = dx * Math.sin(g) + dy * Math.cos(g);
        // yếm kem trước ngực, vạch mun đứt đoạn như ngực chim cắt
        if (w > 0.6 + Math.sin(u * 0.9) * 0.8) {
          const hang = Math.floor((u + 60) / 3);
          const vach = Math.floor((u + 60) % 3) === 0 && Math.floor(w + hang * 2) % 5 < 3;
          return vach ? LONG[2] : tong(KEM, m * 0.92 + 0.1);
        }
        const o = (((u + (Math.floor((w + 40) / 3) % 2) * 2.4) % 4.8) + 4.8) % 4.8;
        return tong(LONG, m * 0.84 + 0.06 - (o < 1 ? 0.14 : 0));
      },
      { dinh: 1, day: 5 },
    ),
  );
  veChan(v, chan[0], 0);

  const D = he(dau, x.gocDau);
  const R = r.so;
  const mo = p.mo * 0.5;
  const m0 = SO_DO.mo;
  // mào: ba phi đao chĩa ra sau gáy
  const pha = 0.05 * Math.sin(t * 2 * PI);
  for (const [i, l] of [11, 13, 9].entries())
    veGuom(
      v,
      D(-R * 0.3, -R * 0.5 + i * 2.4),
      PI + x.gocDau - 0.66 + i * 0.32 + pha + (nam ? 0.3 : 0),
      l,
      1.6,
      i === 1 ? 0 : 0.1,
    );
  if (mo > 0.05)
    v.da(
      [D(R * 0.4, R * 0.2), D(R * 0.7 + m0 * 0.6, R * 0.2 + m0 * 0.3 * mo), D(R * 0.4, R * 0.8)],
      0x7c1c2c,
    );
  v.da(
    [
      D(R * 0.3, R * 0.3),
      D(R * 0.6 + m0 * 0.66 * Math.cos(mo), R * 0.44 + m0 * 0.8 * Math.sin(mo)),
      D(R * 0.5 + m0 * 0.4 * Math.cos(mo), R * 0.8 + m0 * 0.5 * Math.sin(mo)),
      D(R * 0.2, R * 0.86),
    ],
    THEP[1],
  );
  const Dn = (a, b) => {
    const [dx, dy] = [a + 0.5 - dau[0], b + 0.5 - dau[1]];
    const [c, s] = [Math.cos(x.gocDau), Math.sin(x.gocDau)];
    return [dx * c - dy * s, dx * s + dy * c];
  };
  lop(v, (s) =>
    s.khoi(
      [
        [...dau, R],
        [...D(R * 0.34, R * 0.16), R * 0.74],
      ],
      (a, b, m) => {
        if (b > DAT) return null;
        const [u, w] = Dn(a, b);
        // mặt nạ mun, má kem, vệt râu mun kéo từ mắt xuống
        const ma = w > 0.6 && u < 4.4 && !(u > 0.4 && u < 2.8);
        return ma ? tong(KEM, m * 0.9 + 0.12) : tong(LONG, m * 0.86 + 0.08);
      },
      { dinh: 0.5, day: 3.4 },
    ),
  );
  // mỏ thép quặp, gốc mỏ vàng
  const q = -mo * 0.3;
  v.da(
    [
      D(R * 0.5, -R * 0.44),
      D(R * 0.6 + m0 * 0.5, -R * 0.5 + q * 5),
      D(R * 0.6 + m0 * 0.86, -R * 0.06 + q * 8),
      D(R * 0.6 + m0 * 0.86, R * 0.94 + q * 8),
      D(R * 0.6 + m0 * 0.56, R * 0.36 + q * 5),
      D(R * 0.5, R * 0.42),
    ],
    (a, b) => {
      const [u, w] = Dn(a, b);
      if (u < R * 0.6 + 2) return VANG[w < 0 ? 3 : 2];
      return w < -1.4 ? THEP[4] : w < 1 ? THEP[2] : THEP[1];
    },
  );
  // gươm rời cánh, rơi cắm xuống đất trước mặt
  if (nam)
    for (const [a, l, g] of [
      [90, 24, 1.42],
      [98, 17, 1.7],
    ].slice(0, k - 2))
      veGuom(v, huong([a, DAT], g, l), g + PI, l + 2, 2.6);
  veCanh(v, S, p.ga * PI, p.xoe, false, p.bo === 2 ? -1 : p.lat);
  v.vien(VIEN, { sang: 0.74, khuat: 0.92 });
  // mắt hổ phách dưới mày thép
  const [ex, ey] = D(R * 0.34, -R * 0.12).map(Math.floor);
  if (p.mat)
    for (const [a, b, c] of [
      [-1, 0, VIEN],
      [0, 0, 0xffb020],
      [1, 0, 0xfff0a0],
      [2, 0, VIEN],
      [0, 1, 0xc86810],
      [1, 1, VIEN],
    ])
      v.px(ex + a, ey + b, c);
  else for (const i of [-1, 0, 1, 2]) v.px(ex + i, Math.min(DAT, ey), KEM[0]);
  v.net([D(-R * 0.1, -R * 0.42), D(R * 0.8, -R * 0.24)], THEP[4]);
}

function ve(id, k0) {
  const n = soKhungChim(id);
  const k = k0 % n;
  const t = k / n;
  const v = new Tranh(W, H);
  const x = xuongChim(id, k, SO_DO);
  const { p } = x;
  // khe mở trước mặt để chui vào; lúc bổ xuống thì khe ở trên cao sau lưng
  if (p.khe) veKhe(v, p.bo ? [18, 28] : [84, 40], 10 + 24 * p.khe, 10 * p.khe);
  if (p.bo === 1)
    // vệt bổ từ khe nứt xuống
    for (let i = 0; i < 9; i++)
      for (let j = 0; j < 44; j++) {
        const [a, b] = [22 + j * 0.8 + i * 2.6, 8 + j * 0.9 - i * 1.4];
        if (a < W - 3 && b > 2) v.phu(a, b, i % 3 ? KHE[2] : KHE[3], (j / 44) * 0.7);
      }
  if (p.bong) {
    // đã chui vào khe: chỉ còn bóng tím và mắt sáng
    const b = new Tranh(W, H);
    veThan(b, x, id, k, t);
    for (const [d, mo] of [
      [16, 0.28],
      [8, 0.42],
      [0, 0.8],
    ])
      for (let y = 2; y < DAT; y++)
        for (let a = 2; a < W - 2 - d; a++) {
          if (!b.dac(a, y) || (d && (a + y) % 2)) continue;
          const m = b.mau(a, y);
          v.phu(a + d, y, tron(KHE[1], KHE[2], ((m >> 8) & 255) / 255), mo);
        }
    const [ex, ey] = he(x.dau, x.gocDau)(2, -1).map(Math.floor);
    for (const a of [0, 1, 2]) v.px(ex + a, ey, KHE[3]);
  } else veThan(v, x, id, k, t);
  hieuUng(v, x, id, k, t);
  const xs = [x.tam[0], ...x.chan.filter((c) => c.cham).map((c) => c.ban[0])];
  v.bong(
    (Math.min(...xs) + Math.max(...xs)) / 2,
    DAT + 1.4,
    p.nam ? 40 : p.y < -5 ? 14 : 20,
    2.6,
    76,
  );
  return v.s;
}
function hieuUng(v, x, id, k, t) {
  const { p } = x;
  if (p.gio)
    for (let i = 0; i < 5; i++) {
      const y = 18 + i * 13;
      for (let j = 0; j < 15; j++) {
        const a = 3 + ((i * 23 + k * 15) % 50) + j;
        if (!v.dac(a, y)) v.phu(a, y, tron(THEP[3], KHE[3], j / 15), 0.2 + j * 0.04);
      }
    }
  if (p.dao === 1) vangDao(v, [48, 56], 47, -1.1, 0.62, 7, 1);
  if (p.dao === 2) {
    vangDao(v, [56, 58], 44, -0.86, 0.7, 5, 0.75);
    for (let i = 0; i < 8; i++) v.phu(84 + bam(i, 2) * 15, 16 + i * 8, KHE[3], 0.8);
  }
  if (p.bo === 2) {
    vangDao(v, [50, 50], 48, -1.1, 0.86, 7, 1);
    vangDao(v, [96, 30], 58, 1.5, 2.5, 4, 0.85);
  }
  if (p.bo === 2 || p.bo === 3)
    // đất bị xé: rãnh sáng và đá vụn trước mặt
    for (let a = 58; a < W - 4; a++) {
      const h = Math.round((bam(a, 5) - 0.3) * 3);
      if (!v.dac(a, DAT))
        v.phu(a, DAT - (h > 0 ? 1 : 0), p.bo === 2 ? KHE[a % 3 ? 2 : 3] : KHE[1], 0.95);
      if (a % 6 === 0) {
        const y = DAT - 3 - bam(a, 8) * (p.bo === 2 ? 14 : 6);
        for (const e of [0, 1]) v.phu(a + e, y, LONG[4 + e], 0.95);
        v.phu(a, y + 1, LONG[2], 0.95);
      }
    }
  if (id === "trung" || (id === "chet" && k > 0 && k < 5))
    longRung(
      v,
      [x.tam[0], x.tam[1] - 12],
      8,
      id === "trung" ? t : k / 6,
      [LONG[2], THEP[3], KHE[3]],
      DAT,
      32,
    );
}

export const LIET_KHONG_UNG = {
  ma: "Q-86",
  // quái mới: không có hình cũ để so, trang duyệt chỉ có phương án U
  the: { doi_tuong: "Liệt Không Ưng", nhom: "Q" },
  w: W,
  h: H,
  rieng: "Phong ảnh tập sát",
  chu_thich:
    "Liệt Không Ưng 104x100, 39 khung: ưng mun ngực kem, cánh và đuôi là gươm thép mới tôi; vung cánh chém đao gió, rạch trời ẩn vào khe rồi bổ xuống, chết thì gươm rời cánh cắm quanh xác",
  ngay: "2026-12-29",
  soDo: SO_DO,
  xuong: (id, k) => xuongChim(id, k, SO_DO),
  ve,
};
