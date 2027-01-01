// Thôi Nhật Giáp Trùng (T-37, TÊN TẠM), 150x108: TRÙM Mê Hạt Hoang (mục 134), CHỜ DUYỆT, chưa vào game. LOÀI MỚI của Tiên Giới, KHÔNG theo nguồn Vạn Kiếp.
// Bọ hung vỏ sơn đen ánh xanh viền đồng, sừng cong, đẩy quả CẦU vo từ phế tích: gạch thành, xương, mạch độc lục. Cầu LĂN khớp quãng bước (hoa văn đối xứng bốn phần, mỗi chu kì lăn đúng một phần tư vòng).
// Đánh: húc cầu bật tới đè người. Động tác riêng: NHẬT LUÂN TOÁI ĐỊA, nhấc cầu qua đầu, cầu rực lên như mặt trời lục, nện xuống nứt đất phun độc.
import { bam, tong, tron, Tranh } from "../so-sanh-opus-56/net.mjs";
import { he } from "./bon-chan.mjs";
import { DONG_TAC } from "./dong-tac.mjs";
import { gai } from "./trum-thu.mjs";
import { lopNho } from "./xuong-hat.mjs";
import { sauChan, veChanTrung, xuongTrung } from "./xuong-con-trung.mjs";

const W = 150;
const H = 108;
const DAT = 102;
const R_CAU = 23;
const QUANG = (Math.PI / 2) * R_CAU; // một phần tư vòng cầu
const VO = [0x05080e, 0x0c1622, 0x12283a, 0x1a4454, 0x2a6c74, 0x54a89c, 0xb8f0d8];
const CHAN = [0x08080c, 0x16161e, 0x282a34, 0x40444e, 0x626870, 0x94a0a0, 0xd4e0d8];
const DONG = [0x40200c, 0x7c4416, 0xbc7828, 0xeab850, 0xfff0b0];
const DA = [0x2c241e, 0x4c4034, 0x6e5e4a, 0x948064, 0xb8a482, 0xdccba6, 0xf6ecd0];
const DOC = [0x12401c, 0x2c9434, 0x7ce84c, 0xf0ffc8];

const SO_DO = {
  dat: DAT,
  tam: [50, 66],
  hong: [
    [-9, 10],
    [4, 11],
    [17, 8],
  ],
  ban: [24, 49, 71],
  xa: 6,
  dui: [21, 26],
  truDi: 0.6,
  truChay: 0.5,
  saiDi: QUANG * 0.6,
  saiChay: QUANG * 0.5,
  nhac: 7,
  dong: {
    // `cau` [x, y lên, góc quay thêm] so với chỗ nghỉ; `bep` = cầu vỡ 0..1
    danh: [
      { x: -4, y: 2, nghieng: -0.1, cau: [-2, 0, -0.1] },
      { x: -7, y: 5, nghieng: -0.22, cau: [-4, 0, -0.2], chan: sauChan(0, 3) },
      { x: 5, y: -2, nghieng: 0.14, cau: [6, 10, 0.5], chan: sauChan(0, 2) },
      { x: 9, y: -1, nghieng: 0.2, cau: [13, 0, 1.0], no: 1, chan: sauChan(0, 2) },
      { x: 6, y: 1, nghieng: 0.06, cau: [12, 3, 1.3], no: 2 },
      { x: 2, y: 0.6, cau: [5, 0, 1.45] },
    ],
    trung: [
      { x: -6, y: -2, nghieng: 0.2, mat: 0, canh: 0.5, cau: [2, 0, 0.2] },
      { x: -6, y: 6, nghieng: -0.08, mat: 0, canh: 0.2, cau: [4, 0, 0.35], chan: sauChan(0, 4) },
      { x: -2, y: 2, cau: [1, 0, 0.1] },
    ],
    // giật ngửa, buông cầu -> chới với -> lật -> ngửa hẳn, cầu nứt -> cầu sụp -> yên, mạch độc tắt
    chet: [
      { x: -7, y: -6, nghieng: 0.44, mat: 0, canh: 0.7, cau: [5, 0, 0.3] },
      { x: -9, y: 2, nghieng: 0.7, mat: 0, canh: 1, cau: [11, 0, 0.6], chan: sauChan(-2, 2) },
      { x: -5, y: 9, nghieng: 0.2, mat: 0, lat: 1, canh: 0.5, cau: [14, 0, 0.8], nut: 1 },
      {
        x: -2,
        y: 15,
        nghieng: -0.05,
        mat: 0,
        lat: 1,
        canh: 0.2,
        cau: [15, 0, 0.9],
        bep: 0.4,
        co: 0.85,
        nut: 1,
      },
      {
        x: 0,
        y: 17,
        nghieng: 0.04,
        mat: 0,
        lat: 1,
        canh: 0.1,
        cau: [15, 0, 0.9],
        bep: 0.8,
        co: 0.7,
        nut: 1,
      },
      {
        x: 0,
        y: 17.6,
        nghieng: 0,
        mat: 0,
        lat: 1,
        canh: 0,
        cau: [15, 0, 0.9],
        bep: 1,
        co: 0.6,
        nut: 1,
        tat: 1,
      },
    ],
    rieng: [
      { x: -2, y: 5, nghieng: -0.12, cau: [-4, 2, 0], ruc: 0.2, chan: sauChan(0, 3) },
      { x: 0, y: 0, nghieng: 0.3, cau: [-14, 24, 0.2], ruc: 0.5, nang: 1, chan: sauChan(0, 4) },
      {
        x: 0,
        y: -3,
        nghieng: 0.42,
        cau: [-24, 48, 0.4],
        ruc: 1,
        nang: 1,
        canh: 0.8,
        chan: sauChan(0, 5),
      },
      {
        x: 6,
        y: 1,
        nghieng: 0.06,
        cau: [12, 0, 1.1],
        ruc: 0.7,
        no: 3,
        canh: 0.5,
        chan: sauChan(0, 4),
      },
      { x: 5, y: 2, nghieng: 0, cau: [11, 4, 1.3], ruc: 0.3, no: 4 },
      { x: 2, y: 1, cau: [4, 0, 1.5], no: 5 },
    ],
  },
};
const xuong = (id, k) => xuongTrung(id, k, SO_DO);

/** Quả cầu phế tích: gạch xếp vành, sọ và xương kẹt giữa, mạch độc chia bốn múi. `quay` radian (lăn sang phải = dương). */
function veCau(v, cx, cy, quay, { ruc = 0, nut = 0, bep = 0, tat = 0 }) {
  const r = R_CAU;
  if (bep >= 0.3) {
    // sụp thành đống gạch vụn
    const cao = r * 2 * (1 - bep * 0.52);
    const rong = r * (1 + bep * 0.32);
    for (let i = 0; i < 74; i++) {
      const f = i / 74;
      const b = (1 - f) ** 1 * 0; // gạch rải từ xa tới gần
      const u = (bam(i, 411) - 0.5) * 2;
      const len = bam(i, 412) * cao * (1 - Math.abs(u) ** 1.6) * (1 - f * 0.3) + b;
      const [a, y] = [cx + u * rong, DAT - 2 - len];
      const g = bam(i, 413) * 3.14;
      const [l, d] = [3 + bam(i, 414) * 3.6, 2.2 + bam(i, 415) * 1.8];
      const Q = he([a, Math.min(y, DAT - d)], g * 0.5 - 0.6);
      const s = 0.25 + bam(i, 416) * 0.5;
      const P = [Q(-l, -d), Q(l, -d), Q(l, d), Q(-l, d)].map(([m, n]) => [
        m,
        Math.min(DAT + 0.4, n),
      ]);
      v.da(P, (m, n) => tong(DA, s + (n < y - d * 0.3 ? 0.26 : n > y + d * 0.4 ? -0.18 : 0)));
      v.net([P[2], P[3]], DA[0]);
    }
    for (let i = 0; i < 12; i++) {
      const o = [cx + (bam(i, 417) - 0.5) * rong * 1.5, DAT - 2 - bam(i, 418) * cao * 0.5];
      v.net([o, [o[0] + 3, o[1] + 2]], tat ? DOC[0] : DOC[2]);
    }
    return;
  }
  const s0 = Math.floor(cx - r) - 1;
  for (let y = Math.floor(cy - r) - 1; y <= cy + r + 1; y++)
    for (let x = s0; x <= cx + r + 1; x++) {
      const [dx, dy] = [x + 0.5 - cx, y + 0.5 - cy];
      const l = Math.hypot(dx, dy) / r;
      const g0 = Math.atan2(dy, dx) - quay;
      if (l > 1 + (bam(Math.round(((((g0 / (Math.PI / 2)) % 1) + 1) % 1) * 9), 421) - 0.6) * 0.07)
        continue;
      // ánh sáng theo mặt cầu, hoa văn theo góc quay
      const z = Math.sqrt(Math.max(0, 1 - l * l));
      const sang = Math.max(0, Math.min(1, ((-dx * 0.5 - dy * 0.66) / r) * 0.62 + z * 0.42 + 0.2));
      const mui = (((g0 / (Math.PI / 2)) % 1) + 1) % 1; // 0..1 trong múi, bốn múi như nhau
      const vanh = l < 0.3 ? 0 : l < 0.56 ? 1 : l < 0.8 ? 2 : 3;
      const so = [1, 1, 2, 3][vanh];
      const o = mui * so + vanh * 0.37;
      const vien = Math.min(o - Math.floor(o), 1 - (o - Math.floor(o))) * (1.57 / so) * l * r;
      const bien =
        [0.3, 0.56, 0.8].some((q) => Math.abs(l - q) * r < 0.62) || (vanh > 0 && vien < 0.62);
      const mach =
        Math.abs(mui - 0.5 + Math.sin(l * 9) * 0.07) * 1.57 * l * r < 0.9 + ruc * 1.2 && l > 0.2;
      let c;
      if (l < 0.24 + ruc * 0.1 || mach)
        c = tron(
          DOC[l < 0.14 + ruc * 0.1 ? 3 : 2 - (sang < 0.32 && ruc < 0.5 ? 1 : 0)],
          0x0c1810,
          ruc > 0.4 ? 0 : 0.16,
        );
      else if (bien) c = ruc > 0.6 ? DOC[1] : tong(DA, sang * 0.4);
      else {
        const m = bam(Math.floor(o) % so, vanh, 422) * 0.22 - 0.1;
        c = tong(
          DA,
          sang * 0.95 + m + (bam(Math.round(dx), Math.round(dy), 423) > 0.93 ? -0.16 : 0),
        );
      }
      if (ruc > 0.3 && !mach) c = tron(c, DOC[2], (ruc - 0.3) * 0.34);
      v.px(x, y, c);
    }
  // bốn khúc xương ống thò ra khỏi mặt cầu
  for (let i = 0; i < 4; i++) {
    const g = quay + i * (Math.PI / 2) + 0.36;
    const A = (l, w) => [
      cx + Math.cos(g) * l - Math.sin(g) * w,
      Math.min(DAT, cy + Math.sin(g) * l + Math.cos(g) * w),
    ];
    lopNho(
      v,
      [
        [...A(r * 0.62, 3), 1.5, ...A(r * 0.92, 0), 1.3],
        [...A(r * 0.95, 1), 1.9],
        [...A(r * 0.95, -1.4), 1.7],
      ],
      (m, n, s) => tong([DA[1], DA[4], DA[5], DA[6], 0xfffdf0], s),
      { dam: 0.6, day: 1.6 },
    );
  }
  if (nut) {
    const P = [
      [-0.5, -0.8],
      [-0.1, -0.35],
      [-0.3, 0.05],
      [0.2, 0.4],
      [0.05, 0.85],
    ].map(([a, b]) => [cx + a * r, cy + b * r]);
    v.net(P, 0x0c0a08);
    v.net(
      P.map(([a, b]) => [a + 1, b]),
      DOC[2],
    );
    v.net([P[1], [cx + r * 0.6, cy - r * 0.5]], 0x0c0a08);
  }
}

function veThan(v, x) {
  const { p, B } = x;
  const L = p.lat ? -1 : 1;
  const canh = p.canh ?? 0;
  // cánh màng xoè khi vỏ hé
  if (canh > 0.15 && !p.lat)
    for (const [g, l] of [
      [2.3, 30],
      [2.62, 34],
      [2.95, 30],
    ]) {
      const o = B(-4, -13);
      const gg = g - canh * 0.24;
      const A = (a, w) => [
        Math.max(3, o[0] + Math.cos(gg) * a - Math.sin(gg) * w),
        Math.max(3, o[1] - Math.sin(gg) * a * canh - Math.cos(gg) * w),
      ];
      v.da([A(0, 0), A(l * 0.5, 5), A(l, 2), A(l * 0.9, -4), A(l * 0.4, -4)], (m, n) =>
        (m + n) % 5 === 0 ? 0x6c9c9c : 0xa8d0c4,
      );
      v.net([A(0, 0), A(l, 0)], 0x3c6c70);
    }
  // bụng dưới
  lopNho(
    v,
    [[...B(-16, 5 * L), 13, ...B(12, 5 * L), 12.4]],
    (m, n, s) =>
      Math.round(m - x.tam[0] + 200) % 7 === 0 ? CHAN[0] : tong(CHAN, s * 0.9 + (p.lat ? 0.1 : 0)),
    { dam: 0.5, day: 9 },
  );
  if (p.lat) for (const i of [-14, -7, 0, 7]) v.net([B(i - 1, -5), B(i + 1, 3)], DONG[1]);
  // vỏ cánh: vòm cao, rãnh dọc, ánh xanh, viền đồng
  const V = he(B(6, -4 * L), p.nghieng + canh * 0.26);
  const vom = [
    [...V(-36, 3 * L), 8.5, ...V(-24, -1.5 * L), 16],
    [...V(-24, -1.5 * L), 16, ...V(-8, -3 * L), 19],
  ];
  const t0 = V(-16, 0);
  lopNho(
    v,
    vom,
    (m, n, s, f) => {
      const c = Math.cos(p.nghieng);
      const q = Math.sin(p.nghieng);
      const u = (m - t0[0]) * c - (n - t0[1]) * q;
      const w = ((m - t0[0]) * q + (n - t0[1]) * c) * L;
      if (w > 12.5) return null;
      if (w > 9.6) return tong(DONG, s * 0.8 + 0.2);
      const ranh = Math.abs(((w + 24 + u * 0.1) % 6) - 3) < 0.5;
      const anh = s > 0.7 && f > 2 && Math.abs(u + 4 + w * 0.5) < 7;
      if (ranh) return tong(VO, s * 0.62);
      return tong(VO, s * 0.92 + (anh ? 0.1 : 0) - 0.02);
    },
    { dam: 0.7, dinh: 1.2, day: 12 },
  );
  // ngực: khiên tròn, hai đốm đồng
  const N = B(18, -3 * L);
  lopNho(v, [[...N, 14, ...B(23, -1 * L), 12.4]], (m, n, s) => tong(VO, s * 0.95 + 0.05), {
    dam: 0.8,
    day: 10,
  });
  for (let i = 0; i < 26; i++) {
    const g = 1.9 + (i / 26) * 2.5;
    const o = B(18 + Math.cos(g) * 13, (-3 - Math.sin(g) * 13) * L).map(Math.floor);
    if (v.dac(...o)) v.px(...o, DONG[i % 4 === 0 ? 4 : 2]);
  }
  // đầu: mũi xẻng răng cưa + sừng cong
  const D = he(B(34, 1 * L), p.nghieng * 1.1 - 0.16 * L);
  lopNho(v, [[...D(0, 0), 8, ...D(5, 2 * L), 6]], (m, n, s) => tong(VO, s * 0.95 + 0.06), {
    dam: 0.8,
    day: 6,
  });
  for (const [a, b, g] of [
    [6.5, 7, -0.9],
    [9, 4, -0.45],
    [10.4, 0.6, 0],
  ])
    gai(v, DAT, D(a, b * L), (-g - p.nghieng) * 1, 5, 1.8, [VO[1], DONG[1], DONG[2], DONG[4]]);
  const S = [
    [2, -6],
    [6, -14],
    [4, -22],
    [-3, -28],
    [-11, -30],
  ].map(([a, b]) => D(a, b * L));
  lopNho(
    v,
    S.slice(1).map((q, i) => [...S[i], [4, 3.3, 2.5, 1.7][i], ...q, [3.3, 2.5, 1.7, 0.6][i]]),
    (m, n, s) => tong(DONG, s * 0.85 + 0.08),
    { dam: 0.7, day: 3, dinh: 0.4 },
  );
  x.mat = D(3, -2.4 * L);
}

function ve(id, k0) {
  const n = DONG_TAC.find((d) => d.id === id).khung;
  const k = k0 % n;
  const v = new Tranh(W, H);
  const x = xuong(id, k);
  const { p, t } = x;
  const lan = id === "di" || id === "chay" ? t * (Math.PI / 2) : 0;
  const [cx0, cy0, g0] = p.cau ?? [0, 0, 0];
  const c = [
    Math.min(W - 4 - R_CAU * (1 + (p.bep ?? 0) * 0.32) - (p.bep ? 7 : 0), 104 + cx0),
    DAT - R_CAU + 0.4 - cy0,
  ];
  // tay ôm cầu: hai chân trước đặt lên mặt cầu (đòn không lặp) hoặc đạp đất (đi, chạy)
  const om = (i) => {
    const e = x.chan[i];
    const dich = [
      c[0] - R_CAU * (p.nang ? 0.25 : 0.86) + (i > 2 ? 3 : 0),
      c[1] + (p.nang ? R_CAU * 0.9 : i > 2 ? -11 : 3),
    ];
    return {
      ...e,
      gap: [(e.hong[0] + dich[0]) / 2 + 1, (e.hong[1] + dich[1]) / 2 - (p.nang ? 2 : 7)],
      ban: dich,
    };
  };
  const giuCau = !p.lat && !["di", "chay", "chet"].includes(id) && !p.no;
  for (const i of [3, 4]) veChanTrung(v, x.chan[i], 3, CHAN, 0.22);
  veChanTrung(v, giuCau ? om(5) : x.chan[5], 2.8, CHAN, 0.2);
  const cau = () => veCau(v, c[0], c[1], lan + g0, p);
  if (!p.nang) cau();
  veThan(v, x);
  if (p.nang) cau();
  for (const i of [0, 1]) veChanTrung(v, x.chan[i], 3.5, CHAN, 0, [CHAN[2], CHAN[5]]);
  veChanTrung(v, giuCau ? om(2) : x.chan[2], 3.2, CHAN, 0, [CHAN[2], CHAN[5]]);
  for (let y = DAT + 1; y < H; y++) for (let a = 0; a < W; a++) v.s.set(a, y, 0, 0);
  v.vien(0x04060a, { sang: 0.76, khuat: 0.92 });
  if (!p.nang) {
    const [mx, my] = x.mat.map(Math.floor);
    for (let b = -2; b <= 2; b++)
      for (let a = -2; a <= 2; a++) {
        const l = Math.hypot(a, b);
        if (l < 2.5) v.px(mx + a, my + b, !p.mat || l > 1.6 ? VO[0] : l < 0.8 ? DOC[3] : DOC[2]);
      }
  }

  const phu = (a, b, m, d = 0.94, de = false) => {
    if (a < 2 || a > W - 3 || b < 2 || b > DAT + 1) return;
    if (de || !v.dac(Math.floor(a), Math.floor(b))) v.phu(Math.floor(a), Math.floor(b), m, d);
  };
  if (["tho", "di", "chay"].includes(id))
    for (let i = 0; i < 12; i++) {
      // khói độc rỉ khỏi cầu
      const f = (t + bam(i, 431)) % 1;
      const a = c[0] - 14 + bam(i, 432) * 30 - f * 7;
      phu(a, c[1] - R_CAU * 0.7 - f * 15, DOC[f > 0.6 ? 1 : 2], 0.85 * (1 - f * 0.7));
      phu(a + 1, c[1] - R_CAU * 0.7 - f * 15, DOC[1], 0.7 * (1 - f * 0.7));
    }
  if (id === "di" || id === "chay")
    for (let i = 0; i < 12; i++) {
      const f = (t + bam(i, 433)) % 1;
      phu(
        c[0] - 6 - f * 16 - bam(i, 434) * 8,
        DAT - Math.sin(f * 3.1416) * (2 + bam(i, 435) * 5),
        DA[4 + (i % 3)],
        0.9,
      );
    }
  if (p.ruc >= 0.5 && !p.no)
    for (let i = 0; i < 20; i++) {
      // hào quang mặt trời lục
      const g = (i / 20) * 6.283 + k * 0.1;
      const l1 = R_CAU + 3 + (i % 2 ? 8 : 4) * p.ruc;
      for (let l = R_CAU + 2; l < l1; l += 0.7) {
        const q = [c[0] + Math.cos(g) * l, c[1] + Math.sin(g) * l];
        phu(q[0], q[1], DOC[i % 2 ? 2 : 1], 0.95);
        if (i % 2) phu(q[0] + 1, q[1], DOC[1], 0.8);
      }
    }
  const khoi = (so, rong, cao, M, hat) => {
    for (let i = 0; i < so; i++) {
      const u = (bam(i, hat) - 0.5) * 2;
      const r = 2 + bam(i, hat + 1) * 3.6;
      const [a, b] = [c[0] + u * rong, DAT - r * 0.6 - bam(i, hat + 2) * cao * (1 - u * u * 0.6)];
      for (let q = -6; q <= 6; q++)
        for (let e = -6; e <= 6; e++)
          if (Math.hypot(e, q) <= r)
            phu(a + e, b + q, M[e + q < -r * 0.5 ? 3 : e + q < r * 0.6 ? 2 : 1], 0.9);
    }
  };
  const BUI = [DA[2], DA[3], DA[5], DA[6]];
  if (p.no === 1) khoi(15, 30, 9, BUI, 441);
  if (p.no === 2) khoi(9, 32, 5, BUI, 444);
  if (p.no === 3 || p.no === 4) {
    const cao = p.no === 3 ? 1 : 0.6;
    khoi(20, 42, 12 * cao, BUI, 447);
    for (const [a, l, g] of [
      [-38, 15, -2.1],
      [-30, 24, -1.95],
      [-22, 17, -1.8],
      [20, 22, -1.3],
      [26, 15, -1.1],
    ]) {
      // độc phun lên từ khe nứt
      const o = Math.min(W - 6, c[0] + a);
      for (let j = 0; j < l * cao; j++) {
        const r = 2.4 * (1 - j / (l * cao)) + 0.6;
        for (let e = -r; e <= r; e++)
          phu(
            o + Math.cos(g) * j + e,
            DAT - j,
            DOC[Math.abs(e) < r * 0.4 ? 3 : Math.abs(e) < r * 0.75 ? 2 : 1],
            0.95,
            a < 0,
          );
      }
    }
  }
  if (p.no >= 3)
    for (let a = -46; a < 34; a++) {
      const m = c[0] + a;
      const e = bam(Math.floor(a / 3), 450) * 1.6;
      phu(m, DAT - e, DOC[p.no === 5 ? 1 : 2], 0.95, true);
      phu(m, DAT + 1 - e, DA[0], 0.95, true);
    }
  v.bong(x.tam[0], DAT + 0.6, 38, 3.4, 80);
  v.bong(c[0], DAT + 0.6, R_CAU * (cy0 > 20 ? 0.6 : 0.95 + (p.bep ?? 0) * 0.3), 3.2, 80);
  return v.s;
}

export const THOI_NHAT_GIAP_TRUNG = {
  ma: "T-37",
  the: { doi_tuong: "Thôi Nhật Giáp Trùng", nhom: "T" },
  w: W,
  h: H,
  rieng: "Nhật Luân Toái Địa",
  chu_thich:
    "Thôi Nhật Giáp Trùng 150x108, 39 khung: bọ hung vỏ sơn xanh viền đồng đẩy cầu gạch phế tích mạch độc; cầu lăn theo bước, húc cầu, chết ngửa cầu sụp, nâng cầu nện nứt đất",
  ngay: "2027-01-01",
  soDo: SO_DO,
  xuong,
  ve,
};
