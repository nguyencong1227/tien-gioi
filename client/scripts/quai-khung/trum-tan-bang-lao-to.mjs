// Tàn Bằng Lão Tổ (T-19), 108x84: TRÙM, đời cuối của Bằng tộc, một cánh gãy từ trận Đoạn Thiên chưa liền. Chim săn mồi khổng lồ già nua: thân xanh bão, bờm lông băng quanh cổ, mào dài, lông mày bạc rủ, mỏ móc và chân vàng.
// Cánh xa còn lành, xoè rất lớn; cánh gần GÃY, lòi xương, lông rách kéo lê sát đất. Khớp lấy từ `xuongChim`, hình vẽ riêng ở đây.
// Đánh: PHỦ ĐIỂU, nhún nhảy lên rồi bổ vuốt xuống. Động tác riêng: BĂNG TUYẾT VŨ, quạt cánh lành hất lông băng lên trời cho rơi xuống như mưa.
import { bam, tong, tron, Tranh } from "../so-sanh-opus-56/net.mjs";
import { he, lop } from "./bon-chan.mjs";
import { lerp } from "./dong-tac.mjs";
import { chanChim, longRung, soKhungChim, tuTheChim, xuongChim } from "./xuong-chim.mjs";

const W = 108;
const H = 84;
const DAT = 75;
const PI = Math.PI;
const LONG = [0x18243a, 0x283c58, 0x3e5e82, 0x5e88ac, 0x8cb4cc, 0xc0dce6, 0xf0fafc];
const CANH = [0x141c2c, 0x222e44, 0x344862, 0x4c6886, 0x7090aa, 0xa0bccc];
const BANG = [0x5c9cc8, 0x9cd4ec, 0xd8f4fc, 0xffffff];
const VANG = [0x6c4010, 0xb47820, 0xe8b440, 0xffe48c];
const XUONG = [0x8c7c68, 0xd0c0a0, 0xf8f0dc];
const MAU = 0x7c1c2c;

const SO_DO = {
  w: W,
  dat: DAT,
  than: [56, 46],
  dai: 11,
  goc: 0.3,
  co: [19, 0.86],
  dui: [12, 14.5],
  chanX: [53, 65],
  duoi: [26, 0.1],
  mo: 13,
  maoCao: 7,
  r: { than: 12, nguc: 10, co: 5.4, so: 6.6, dui: 5 },
  saiDi: 12,
  saiChay: 20,
  truDi: 0.62,
  truChay: 0.42,
  nhac: 6,
  dong: {
    tho: (k, t) => ({
      tho: (1 - Math.cos(t * 2 * PI)) / 2,
      y: -1.4 * Math.sin(t * PI) ** 2,
      canh: 0.34 + 0.1 * Math.sin(t * 2 * PI),
      xoe: 0.7,
      dau: 0.05 * Math.sin(t * 2 * PI),
      re: 0.1 * Math.sin(t * 2 * PI),
    }),
    // khập khiễng: người nghiêng về phía cánh gãy ở nửa sau chu kì
    di: (k, t) => ({
      y: -0.6 * Math.cos(t * 4 * PI) + 1.4 * Math.max(0, Math.sin(t * 2 * PI)),
      vuon: 1.6 * Math.sin(t * 4 * PI),
      co_: 0.07 * Math.cos(t * 4 * PI),
      nghieng: -0.04 * Math.sin(t * 2 * PI),
      canh: 0.42 + 0.14 * Math.sin(t * 2 * PI),
      xoe: 0.7,
      re: 0.24 * Math.sin(t * 2 * PI),
    }),
    // chạy: vỗ cánh lành lấy đà, cánh gãy bay ngược ra sau
    chay: (k, t) => ({
      y: -1 - 2 * Math.abs(Math.sin(t * 2 * PI)),
      nghieng: -0.2,
      co_: -0.3,
      vuon: 3,
      dau: 0.24,
      canh: 0.56 + 0.44 * Math.cos(t * 2 * PI),
      xoe: 1,
      re: -0.7 + 0.16 * Math.sin(t * 2 * PI),
    }),
    // bảng chết chung, gối đầu nghiêng lên cho mỏ nằm trên mặt đất
    chet: (k) => {
      const p = tuTheChim("chet", k, { ...SO_DO, dong: {} });
      if (k > 2) p.dau = [0.3, 0.62, 0.66][k - 3];
      if (k > 3) p.co_ = -0.9 - 0.06 * (k - 4);
      return p;
    },
    danh: (k) =>
      [
        { y: 5, nghieng: -0.1, co_: -0.3, canh: 0.1, xoe: 0.5, re: 0.1 },
        {
          x: -3,
          y: 2,
          nghieng: 0.3,
          co_: 0.2,
          canh: 0.9,
          xoe: 1,
          mo: 0.4,
          re: -0.3,
          chan: chanChim([0, 1], [0, 3]),
        },
        {
          x: 0,
          y: -10,
          nghieng: 0.42,
          co_: -0.1,
          dau: -0.3,
          canh: 1.1,
          xoe: 1,
          mo: 0.8,
          re: -0.8,
          chan: chanChim([10, 14], [15, 18]),
        },
        {
          x: 0,
          y: 2,
          nghieng: -0.24,
          co_: -0.6,
          dau: -0.1,
          vuon: 3,
          canh: -0.1,
          xoe: 1,
          mo: 1,
          re: -0.5,
          chan: chanChim([9, 14], [0, 0]),
          bo: 1,
        },
        {
          x: 0,
          y: 5,
          nghieng: -0.26,
          co_: -0.7,
          dau: -0.16,
          vuon: 2,
          canh: 0,
          xoe: 0.9,
          mo: 0.5,
          re: 0.2,
          chan: chanChim([9, 14], [0, 0]),
          bo: 2,
        },
        {
          x: 0,
          y: 2,
          nghieng: -0.06,
          co_: -0.2,
          canh: 0.3,
          xoe: 0.7,
          re: 0.2,
          chan: chanChim([4, 6], [0, 0]),
        },
      ][k],
    rieng: (k) => ({
      x: [0, -2, -3, 1, 0, 0][k],
      y: [2, 1, -1, 2, 0, 0][k],
      nghieng: [0, 0.2, 0.34, -0.06, 0.16, 0][k],
      co_: [-0.2, 0.2, 0.4, 0, 0.3, 0][k],
      dau: [0, 0.2, 0.44, 0, 0.3, 0][k],
      mo: [0, 0.4, 1, 0.8, 0.5, 0][k],
      canh: [0.1, 0.8, 1.1, 0, 0.6, 0.36][k],
      xoe: [0.5, 1, 1, 1, 1, 0.7][k],
      re: [0.1, -0.2, -0.4, 0.3, -0.1, 0][k],
      vu: k,
    }),
  },
};

const huong = ([a, b], g, l) => [a + Math.cos(g) * l, b - Math.sin(g) * l];
/** Kéo điểm mút về trong khung theo đúng hướng, để không lông nào bị cắt thẳng ở mép hay lún xuống đất. */
function trongKhung(o, d, r) {
  let m = 1;
  for (const [a, b, lo, hi] of [
    [o[0], d[0], r + 2.4, W - r - 4],
    [o[1], d[1], r + 2.4, DAT - r + 0.4],
  ])
    if (b < lo) m = Math.min(m, Math.max(0.1, (a - lo) / (a - b || 1)));
    else if (b > hi) m = Math.min(m, Math.max(0.1, (hi - a) / (b - a || 1)));
  return [o[0] + (d[0] - o[0]) * m, Math.min(DAT - r + 0.4, o[1] + (d[1] - o[1]) * m)];
}
/** Một chiếc lông: phiến thuôn, sống lông sáng, chót sẫm. */
function veLong(v, o, g, l, [r0, r1], R, toi = 0, dam = 0.45) {
  const d = trongKhung(o, huong(o, g, l), r1);
  lop(
    v,
    (t) =>
      t.khoi(
        [[...o, r0, ...d, r1]],
        (a, b, s) => {
          const q = Math.hypot(a - o[0], b - o[1]) / l;
          const e = (a + 0.5 - o[0]) * Math.sin(g) + (b + 0.5 - o[1]) * Math.cos(g);
          if (Math.abs(e) < 0.5 && q < 0.86) return tong(R, 0.92 - toi);
          return tong(R, s * 0.86 - toi - (q > 0.8 ? 0.22 : 0));
        },
        { dinh: 0.3, day: 1.8 },
      ),
    { dam },
  );
  return d;
}

/** Cánh lành (phía xa): vai -> khuỷu -> cổ cánh; lông ống toả từ cổ cánh, lông cánh thứ dọc cẳng, ba hàng lông phủ. `u` 0 = khép, 1 = giương cao, âm = đập xuống. */
function canhLanh(v, S, u, xoe) {
  const e1 = lerp(PI * 1.04, PI * 0.68, u);
  const e2 = lerp(PI * 1.0, PI * 0.72, u);
  const K = trongKhung(S, huong(S, e1, 14), 4);
  const C = trongKhung(K, huong(K, e2, 13), 4);
  const n = 8;
  for (let i = 0; i < n; i++) {
    // lông ống: từ ngoài cùng (cao) xuống
    const f = i / (n - 1);
    veLong(
      v,
      C,
      e2 - 0.12 + f * (0.5 + 0.62 * xoe),
      lerp(30, 21, f) + (i % 2) * 2,
      [2.6, 1.3],
      CANH,
      0.02,
    );
  }
  for (let i = 0; i < 8; i++) {
    const f = i / 7;
    const o =
      f < 0.5
        ? [lerp(C[0], K[0], f * 2), lerp(C[1], K[1], f * 2)]
        : [lerp(K[0], S[0], f * 2 - 1), lerp(K[1], S[1], f * 2 - 1)];
    veLong(v, o, e2 + 0.62 * xoe + 0.36 + f * 0.24, lerp(23, 17, f), [2.8, 1.5], CANH, -0.04);
  }
  for (const [h, l, R] of [
    [0.5, 13, LONG.slice(0, 5)],
    [0.7, 8, LONG.slice(1, 6)],
  ])
    for (let i = 0; i < 9; i++) {
      const f = i / 8;
      const o =
        f < 0.5
          ? [lerp(C[0], K[0], f * 2), lerp(C[1], K[1], f * 2)]
          : [lerp(K[0], S[0], f * 2 - 1), lerp(K[1], S[1], f * 2 - 1)];
      veLong(v, o, e2 + h + 0.3 * xoe + f * 0.2, l, [2.6, 1.7], R, 0.04, 0.34);
    }
  lop(v, (t) =>
    t.khoi(
      [
        [...S, 4.6, ...K, 3.6],
        [...K, 3.6, ...C, 2.6],
      ],
      (a, b, s) => tong(LONG, s * 0.9),
      { dinh: 0.5, day: 2.6 },
    ),
  );
}
/** Cánh gãy (phía gần): bắp cánh cụt, xương gãy lòi ra, nửa ngoài treo lủng lẳng, lông rách kéo lê. `re` = góc đung đưa, `nam` = đã nằm xuống. */
function canhGay(v, S, g0, re, nam) {
  const K = trongKhung(S, huong(S, PI * 1.2 + g0 * 0.4 - nam * 0.2, 11), 4);
  const g = (nam ? PI * 1.12 : PI * 1.5) + re; // re âm = gió hất ra sau (góc giảm về PI)
  const C = trongKhung(K, huong(K, nam ? g : g + (re < 0 ? 2 * re : 0) * 0.3, 8), 3);
  for (let i = 0; i < 6; i++) {
    // lông còn sót: so le, có chỗ trụi
    if (i === 3) continue;
    const l = [22, 19, 23, 0, 16, 12][i];
    veLong(
      v,
      i < 3 ? C : [lerp(C[0], K[0], (i - 2) / 4), lerp(C[1], K[1], (i - 2) / 4)],
      g - 0.36 + i * 0.16,
      l,
      [2.4, 1 + bam(i, 371) * 0.7],
      CANH,
      0.02 + bam(i, 372) * 0.12,
    );
  }
  lop(v, (t) =>
    t.khoi([[...K, 2.6, ...C, 2.2]], (a, b, s) => tong(LONG, s * 0.7), { dinh: 0.4, day: 2 }),
  );
  for (let i = 0; i < 5; i++)
    veLong(
      v,
      [lerp(S[0], K[0], i / 4), lerp(S[1], K[1], i / 4)],
      PI * 1.24 + i * 0.05 + re * 0.2,
      10 - i,
      [2.8, 1.6],
      LONG.slice(1, 6),
      0.02,
      0.34,
    );
  lop(v, (t) =>
    t.khoi([[...S, 6, ...K, 4]], (a, b, s) => tong(LONG, s * 0.92), { dinh: 0.5, day: 3 }),
  );
  // đầu xương gãy + vết thương cũ + băng bám
  const [a, b] = K;
  v.da(
    [
      [a - 2.4, b - 1.6],
      [a + 2.6, b - 2],
      [a + 3, b + 2],
      [a - 1.6, b + 2.4],
    ],
    MAU,
  );
  for (const [d, l] of [
    [-1, 7],
    [1.2, 5],
  ]) {
    const e = huong([a + d, b], PI * 0.94 + d * 0.1, l);
    v.net([[a + d, b], e], XUONG[1]);
    v.net(
      [
        [a + d, b - 1],
        [e[0] + 1.4, e[1] - 1],
      ],
      XUONG[2],
    );
  }
}
/** Chân đại bàng: đùi phủ lông, cẳng vàng có vảy, ba móng cong. */
function veChan(v, c, toi) {
  const R = SO_DO.r.dui;
  lop(
    v,
    (t) =>
      t.khoi(
        [[...c.gap, 1.9, c.ban[0], c.ban[1] - 1.4, 1.7]],
        (a, b, s) => tong(VANG, s - toi - (b % 3 === 0 ? 0.18 : 0)),
        { dinh: 0.3, day: 1.6 },
      ),
    { dam: 0.4 },
  );
  lop(v, (t) =>
    t.khoi([[...c.goc, R, ...c.gap, R * 0.5]], (a, b, s) => tong(LONG, s * 0.82 - toi), {
      dinh: 0.4,
      day: 3,
    }),
  );
  const [x, y] = c.ban;
  for (const [d, l] of [
    [-1, 4],
    [1, 7],
    [1, 4],
  ]) {
    // nhấc chân thì vuốt cụp xuống
    const e = [x + d * l, c.cham ? y - 0.2 : Math.min(DAT, y + 3)];
    v.net([[x, y - 1.6], [x + d * l * 0.6, y - 1.4], e], tong(VANG, 0.8 - toi));
    v.net(
      [
        [x, y - 0.6],
        [x + d * l * 0.6, y - 0.4],
      ],
      tong(VANG, 0.4 - toi),
    );
    v.px(e[0] + d, Math.min(DAT, e[1]), 0x1c1820);
    v.px(e[0], Math.min(DAT, e[1]), 0x1c1820);
  }
}

function ve(id, k0) {
  const n = soKhungChim(id);
  const k = k0 % n;
  const t = k / n;
  const v = new Tranh(W, H);
  const x = xuongChim(id, k, SO_DO);
  const { p, T, tam, nguc, dau, chan, g } = x;
  const { r } = SO_DO;
  const chet = id === "chet" ? k : 0;
  const nam = chet > 2 ? 1 : 0;
  const S = T(5, -6);
  canhLanh(
    v,
    [S[0] + 2, S[1]],
    id === "chet" ? [1, 0.7, 0.4, -0.06, -0.12, -0.14][k] : p.canh,
    p.xoe,
  );
  // đuôi: năm lông dài
  const M = T(-SO_DO.dai * 1.1, 0);
  for (const i of [4, 0, 3, 1, 2]) {
    const h = PI + g + SO_DO.duoi[1] - (p.duoi ?? 0) * 0.5 + (i - 2) * 0.17 + (nam ? 0.04 - g : 0);
    veLong(v, M, h, 26 - Math.abs(i - 2) * 3, [3.6, 2], LONG.slice(0, 6), i === 2 ? 0 : 0.1);
  }
  veChan(v, chan[1], 0.24);
  lop(v, (s) =>
    s.khoi(
      [
        [...M, r.than * 0.62, ...tam, r.than + p.tho * 0.5],
        [...tam, r.than + p.tho * 0.5, ...nguc, r.nguc],
      ],
      (a, b, m) => {
        // vảy lông: hàng so le, mép dưới sẫm; bụng nhạt dần
        const [dx, dy] = [a + 0.5 - tam[0], b + 0.5 - tam[1]];
        const u = dx * Math.cos(g) - dy * Math.sin(g);
        const w = dx * Math.sin(g) + dy * Math.cos(g);
        const hang = Math.floor((w + 40) / 3.6);
        const o = (((u + (hang % 2) * 2.2) % 4.4) + 4.4) % 4.4;
        const mep = w + 40 - hang * 3.6 < 0.9 + Math.abs(o - 2.2) * 0.5;
        return tong(LONG, m * 0.86 + (w > 3 ? 0.14 : 0) - (mep ? 0.13 : 0));
      },
      { dinh: 1, day: 5 },
    ),
  );
  veChan(v, chan[0], 0);
  // cổ, rồi bờm lông băng ba tầng phủ từ gáy xuống ngực
  lop(v, (s) =>
    s.khoi([[...nguc, r.co * 1.5, ...dau, r.co * 0.9]], (a, b, m) => tong(LONG, m * 0.9 + 0.06), {
      dinh: 0.6,
      day: 3.4,
    }),
  );
  const gc = Math.atan2(nguc[1] - dau[1], dau[0] - nguc[0]);
  for (let h = 0; h < 4; h++)
    for (const i of [0, 4, 1, 3, 2]) {
      const f = 0.02 + h * 0.2;
      const c = [lerp(nguc[0], dau[0], f), lerp(nguc[1], dau[1], f)];
      const ngang = (i - 2) * lerp(4, 2.2, f);
      const o = [c[0] + Math.sin(gc) * ngang, c[1] + Math.cos(gc) * ngang];
      const phat = id === "chay" ? -0.5 : 0.08 * Math.sin((t + i * 0.2 + h * 0.13) * 2 * PI);
      veLong(
        v,
        o,
        gc + PI + (i - 2) * -0.24 + phat * (nam ? 0 : 1),
        lerp(13, 8, f),
        [2.6, 0.8],
        BANG,
        0.1 + (h === 0 ? 0.1 : 0),
        0.34,
      );
    }
  // đầu
  const D = he(dau, x.gocDau);
  const R = r.so;
  const pha = 0.12 * Math.sin(t * 2 * PI);
  for (const [i, l] of [15, 18, 14].entries())
    veLong(
      v,
      D(-R * 0.4, -R * 0.4),
      PI + x.gocDau - 0.62 + i * 0.3 + pha + (nam ? 0.5 : id === "chay" ? 0.24 : 0),
      l,
      [2.4, 0.9],
      i === 1 ? LONG.slice(1) : BANG,
      0.05,
    );
  const mo = p.mo * 0.5;
  const m0 = SO_DO.mo;
  // mỏ dưới, trong miệng đỏ
  if (mo > 0.05)
    v.da(
      [D(R * 0.4, R * 0.2), D(R * 0.7 + m0 * 0.6, R * 0.2 + m0 * 0.3 * mo), D(R * 0.4, R * 0.8)],
      MAU,
    );
  v.da(
    [
      D(R * 0.3, R * 0.3),
      D(R * 0.6 + m0 * 0.7 * Math.cos(mo), R * 0.44 + m0 * 0.8 * Math.sin(mo)),
      D(R * 0.5 + m0 * 0.4 * Math.cos(mo), R * 0.8 + m0 * 0.5 * Math.sin(mo)),
      D(R * 0.2, R * 0.86),
    ],
    VANG[1],
  );
  lop(v, (s) =>
    s.khoi(
      [
        [...D(0, 0), R],
        [...D(R * 0.34, R * 0.16), R * 0.74],
      ],
      (a, b, m) => tong(LONG, m * 0.8 + 0.24),
      { dinh: 0.5, day: 3.4 },
    ),
  );
  const q = -mo * 0.3;
  v.da(
    [
      D(R * 0.5, -R * 0.5),
      D(R * 0.6 + m0 * 0.5, -R * 0.62 + q * 6),
      D(R * 0.6 + m0 * 0.86, -R * 0.2 + q * 10),
      D(R * 0.6 + m0 * 0.94, R * 0.9 + q * 10),
      D(R * 0.6 + m0 * 0.66, R * 0.36 + q * 6),
      D(R * 0.5, R * 0.42),
    ],
    (a, b) => {
      const y = b - D(R * 0.6 + (a - dau[0] - R * 0.6), 0)[1];
      return y < -2.4 ? VANG[3] : y < 0.4 ? VANG[2] : VANG[1];
    },
  );
  v.px(...D(R * 0.6 + m0 * 0.3, -R * 0.24).map(Math.floor), VANG[0]);
  canhGay(
    v,
    T(3, -3),
    g,
    p.re ?? (id === "trung" ? [-0.5, 0.2, 0.1][k] : ([-0.6, -0.3, 0.1, 0, 0, 0][k] ?? 0)),
    nam,
  );
  v.vien(0x0c101c, { sang: 0.74, khuat: 0.92 });
  // mắt sáng dưới hàng mày bạc rủ dài
  const [ex, ey] = D(R * 0.36, -R * 0.14).map(Math.floor);
  if (p.mat) {
    for (const [a, b, c] of [
      [0, 0, 0x0c1420],
      [1, 0, 0x54e0ff],
      [2, 0, 0xffffff],
      [3, 0, 0x0c1420],
      [1, 1, 0x0c1420],
      [2, 1, 0x3090c0],
    ])
      v.px(ex + a - 1, ey + b, c);
  } else for (const i of [-1, 0, 1, 2]) v.px(ex + i, ey, 0x0c1420);
  v.net(
    [D(R * 0.7, -R * 0.42), D(R * 0.1, -R * 0.36), D(-R * 0.3, R * 0.1), D(-R * 0.36, R * 0.9)],
    BANG[3],
  );
  v.net([D(R * 0.6, -R * 0.56), D(R * 0.06, -R * 0.5), D(-R * 0.46, R * 0.06)], BANG[2]);
  hieuUng(v, x, id, k, t);
  const xs = [tam[0], ...chan.filter((c) => c.cham).map((c) => c.ban[0])];
  v.bong((Math.min(...xs) + Math.max(...xs)) / 2, DAT + 1.4, nam ? 42 : 22, 2.4, 76);
  return v.s;
}

/** Mảnh lông băng nhọn hướng `g`, tâm `o`, dài `l`. */
function longBang(v, [x, y], g, l, a) {
  for (let i = -l; i <= l; i += 0.5) {
    const m = (1 - Math.abs(i) / l) * 1.5;
    for (let j = -m; j <= m; j += 0.5) {
      const [p, q] = [x + Math.cos(g) * i - Math.sin(g) * j, y + Math.sin(g) * i + Math.cos(g) * j];
      if (p > 2 && p < W - 3 && q > 2 && q < DAT)
        v.phu(p, q, BANG[j < 0 ? 3 : i > l * 0.4 ? 0 : 1], a);
    }
  }
}
function hieuUng(v, x, id, k, t) {
  const { p, dau, chan } = x;
  // sương băng lất phất
  for (let i = 0; i < 9; i++) {
    const q = (t + bam(i, 381)) % 1;
    const [a, b] = [
      Math.round(6 + bam(i, 382) * 96 - q * 8),
      Math.round(8 + bam(i, 383) * 50 + q * 14),
    ];
    if (a > 2 && !v.dac(a, b)) {
      v.phu(a, b, BANG[3], 0.8 * (1 - q));
      v.phu(a + 1, b, BANG[1], 0.6 * (1 - q));
    }
  }
  if (id === "chay" || (id === "danh" && k === 2))
    for (let i = 0; i < 5; i++) {
      // vệt gió
      const y = 14 + i * 12;
      for (let j = 0; j < 16; j++) {
        const a = 4 + ((i * 23 + k * 17) % 60) + j;
        if (!v.dac(a, y)) v.phu(a, y, tron(BANG[1], BANG[3], j / 16), 0.15 + j * 0.035);
      }
    }
  if (p.bo) {
    // vuốt bổ xuống: đất đóng băng nứt, gai băng dựng trước mặt
    const [c] = chan[1].ban;
    for (let i = 0; i < 7; i++) {
      const l = (5 + 9 * bam(i, 384)) * (p.bo === 1 ? 0.8 : 1.15);
      const a = c + 6 + i * 5;
      for (let j = 0; j < l; j++) {
        const m = (1 - j / l) * 2;
        for (let o = -m; o <= m; o += 0.7)
          if (a + o + j * 0.3 < W - 3 && !v.dac(Math.round(a + o + j * 0.3), Math.round(DAT - j)))
            v.phu(a + o + j * 0.3, DAT - j, BANG[o < 0 ? 3 : j < 2 ? 0 : 1], 0.92);
      }
    }
    if (p.bo === 1)
      for (let i = 0; i < 3; i++)
        for (let j = 0; j <= 40; j++) {
          // ba vệt vuốt cong
          const h = -1.5 + (j / 40) * 1.5;
          const [a, b] = [c - 18 + i * 5 + Math.cos(h) * 27, DAT - 6 + Math.sin(h) * 34 + i * 2];
          if (a < W - 3 && !v.dac(Math.round(a), Math.round(b))) {
            v.phu(a, b, BANG[3], 0.3 + (j / 40) * 0.6);
            v.phu(a - 1, b, BANG[1], 0.2 + (j / 40) * 0.5);
          }
        }
  }
  if (p.vu !== undefined) {
    const { vu } = p;
    if (vu === 1 || vu === 2)
      for (let i = 0; i < 9; i++)
        longBang(
          v,
          [10 + bam(i, 385) * 84, 58 - vu * 14 - bam(i, 386) * 34],
          -PI / 2 + (bam(i, 387) - 0.5) * 0.5,
          3 + vu,
          0.85,
        );
    if (vu > 2)
      for (let i = 0; i < 13; i++) {
        const y = 4 + ((bam(i, 388) * 60 + (vu - 3) * 27) % 70);
        longBang(v, [6 + i * 7.9, y], PI / 2 + 0.24, 4.6, vu === 5 ? 0.45 : 0.92);
        if (y > 56)
          for (const d of [-3, 0, 3]) v.phu(5 + i * 7.9 + d, DAT - (d ? 1 : 3), BANG[3], 0.8);
      }
    if (vu === 2 || vu === 3)
      for (let i = 0; i < 3; i++)
        for (let j = 0; j < 60; j++) {
          // tiếng thét: ba vòng cung từ mỏ
          const h = -0.9 + (j / 60) * 1.1;
          const [a, b] = [
            dau[0] + 12 + Math.cos(h) * (8 + i * 5),
            dau[1] + Math.sin(h) * (8 + i * 5),
          ];
          if (a < W - 3 && b > 2 && !v.dac(Math.round(a), Math.round(b)))
            v.phu(a, b, BANG[2], 0.75 - i * 0.18);
        }
  }
  if (id === "trung" || (id === "chet" && k < 5))
    longRung(
      v,
      [x.tam[0], x.tam[1] - 14],
      9,
      id === "trung" ? k / 3 : k / 5,
      [CANH[2], LONG[4], BANG[3]],
      DAT,
      34,
    );
}

export const TAN_BANG_LAO_TO = {
  ma: "T-19",
  w: W,
  h: H,
  rieng: "Băng Tuyết Vũ",
  chu_thich:
    "Tàn Bằng Lão Tổ 108x84, 39 khung: đại bàng già bờm lông băng, một cánh lành xoè lớn, một cánh gãy kéo lê; đi khập khiễng, nhảy bổ vuốt, quạt lông băng rơi như mưa, chết phủ phục rụng lông",
  ngay: "2026-12-25",
  soDo: SO_DO,
  xuong: (id, k) => xuongChim(id, k, SO_DO),
  ve,
};
