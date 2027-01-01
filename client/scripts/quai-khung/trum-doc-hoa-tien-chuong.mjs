// Độc Hoa Tiên Chưởng (T-38, TÊN TẠM), 124x116: TRÙM Mê Hạt Hoang (mục 134), CHỜ DUYỆT, chưa vào game. LOÀI MỚI của Tiên Giới, KHÔNG theo nguồn Vạn Kiếp.
// Cây tiên nhân chưởng nghìn năm thành tinh: thân cột nhiều múi đầy gai trắng, mặt là hốc cây há răng cưa, vòng hoa tím độc trên đầu, hai tay xương rồng, bốn rễ cái làm chân.
// Đánh: vung tay nện xuống, gai văng. Động tác riêng: VẠN CHÂM ĐỘC HOA, hoa khép rồi bung, gai bắn toả khắp phía lẫn phấn độc.
import { bam, tong, Tranh } from "../so-sanh-opus-56/net.mjs";
import { he } from "./bon-chan.mjs";
import { buocChan, DONG_TAC, khop } from "./dong-tac.mjs";
import { lopNho } from "./xuong-hat.mjs";

const W = 124;
const H = 116;
const DAT = 110;
const PI2 = Math.PI * 2;
const THAN = [0x0c1c18, 0x163428, 0x245438, 0x3a7a46, 0x60a255, 0x98c86c, 0xdcf0a4];
const RE = [0x1c1410, 0x38281c, 0x5c442c, 0x846440, 0xac885c, 0xd4b488];
const GAI = [0xa89468, 0xe8dcb0, 0xfffbe8];
const HOA = [0x4c0c48, 0x9c1c84, 0xe044b0, 0xff90d4, 0xffe4f4];
const NHUY = [0xc87c10, 0xffcc3c, 0xfff8c0];
const DOC = [0x4c1470, 0x9c38d8, 0xd888ff, 0xfcecff];
const CAT = [0x8a6a48, 0xb8945e, 0xdcbc80, 0xf6e2b0];

const SO_DO = {
  dat: DAT,
  hong: [60, 92],
  ban: [44, 74],
  saiDi: 15,
  saiChay: 20,
  truDi: 0.64,
  truChay: 0.54,
};

// tay: [góc bắp, góc cẳng] radian, 0 = sang phải, dương = lên; `hoa` độ nở (1 = thường)
const DONG = {
  danh: [
    { x: -2, y: 1, nghieng: 0.08, gan: [0.7, 1.9] },
    { x: -5, y: 3, nghieng: 0.18, gan: [1.7, 2.3], xa: [2.9, 2.2] },
    { x: 2, y: 1, nghieng: 0, gan: [0.9, 0.9], xa: [2.6, 1.2] },
    { x: 7, y: 3, nghieng: -0.22, gan: [-0.34, -0.9], xa: [2.2, 0.9], no: 1 },
    { x: 6, y: 3, nghieng: -0.18, gan: [-0.3, -0.76], xa: [2.3, 1], no: 2 },
    { x: 2, y: 1, nghieng: -0.05, gan: [-0.1, 0.5] },
  ],
  trung: [
    { x: -5, y: 0, nghieng: 0.24, gan: [1, 0.3], xa: [2.2, 3], mat: 0, hoa: 0.6, rung: 1 },
    { x: -5, y: 3, nghieng: -0.1, gan: [-0.4, 0.5], xa: [3.5, 2.6], mat: 0, hoa: 0.5, rung: 2 },
    { x: -2, y: 1, nghieng: 0.04, gan: [-0.1, 1.1], hoa: 0.8 },
  ],
  // khựng, mặt tắt -> ngả -> đổ ngang -> đập đất -> nảy nhẹ -> yên, hoa héo
  chet: [
    { x: -3, y: -1, nghieng: 0.14, gan: [0.9, 1.9], xa: [2.1, 1.3], mat: 0, hoa: 0.8 },
    { x: 6, y: 2, nghieng: 0.44, gan: [1.2, 1.6], xa: [2.5, 1.9], mat: 0, hoa: 0.6, nga: 0.4 },
    {
      x: 19,
      y: 5,
      nghieng: 0.98,
      gan: [1.3, 1.9],
      xa: [3, 2.4],
      mat: 0,
      hoa: 0.5,
      nga: 0.8,
      rung: 1,
    },
    {
      x: 30,
      y: 2,
      nghieng: 1.5,
      gan: [1.1, 2.4],
      xa: [3.1, 3.1],
      mat: 0,
      hoa: 0.4,
      nga: 1,
      bui: 1,
    },
    {
      x: 31,
      y: 1.6,
      nghieng: 1.5,
      gan: [0.6, 2.9],
      xa: [3.14, 3.1],
      mat: 0,
      hoa: 0.3,
      nga: 1,
      bui: 0.5,
    },
    { x: 31, y: 2, nghieng: 1.52, gan: [0.05, 3.14], xa: [3.14, 3.12], mat: 0, hoa: 0.22, nga: 1 },
  ],
  rieng: [
    { x: 0, y: 3, gan: [-0.5, 0.9], xa: [3.6, 2.2], hoa: 0.7 },
    { x: 0, y: 6, gan: [-0.7, 1.7], xa: [3.8, 1.5], hoa: 0.4, tu: 0.6 },
    { x: 0, y: 7, gan: [-0.8, 2], xa: [3.9, 1.2], hoa: 0.3, tu: 1 },
    { x: 0, y: 1, gan: [0.5, 0.9], xa: [2.6, 2.2], hoa: 1.5, ban: 1 },
    { x: 0, y: 2, gan: [0.4, 1], xa: [2.7, 2.1], hoa: 1.6, ban: 2 },
    { x: 0, y: 1, gan: [0, 1.2], xa: [3.1, 1.9], hoa: 1.25, ban: 3 },
  ],
};

function xuong(id, k0) {
  const n = DONG_TAC.find((d) => d.id === id).khung;
  const k = k0 % n;
  const t = k / n;
  let p = { x: 0, y: 0, nghieng: 0, mat: 1, hoa: 1, nga: 0, gan: [-0.12, 1.36], xa: [3.3, 1.72] };
  let buoc = Array.from({ length: 4 }, () => ({ x: 0, y: 0, cham: true }));
  const s = Math.sin(t * PI2);
  if (id === "tho") {
    p.y = 0.8 * Math.cos(t * PI2);
    p.gan = [-0.12 + 0.05 * s, 1.36 + 0.09 * s];
    p.xa = [3.3 - 0.05 * s, 1.72 - 0.09 * s];
    p.hoa = 1 + 0.1 * s;
  } else if (id === "di" || id === "chay") {
    const c = id === "chay";
    buoc = buoc.map((_, i) =>
      buocChan(
        t - ((i + (i > 1 ? 1 : 0)) % 2) * 0.5,
        c ? SO_DO.truChay : SO_DO.truDi,
        c ? SO_DO.saiChay : SO_DO.saiDi,
        c ? 9 : 7,
      ),
    );
    p.y = (c ? 2 : 1.4) * -Math.cos(t * 2 * PI2);
    p.nghieng = (c ? -0.1 : -0.02) + 0.05 * s;
    p.gan = [-0.12 + 0.2 * s, 1.3 + 0.26 * s - (c ? 0.3 : 0)];
    p.xa = [3.3 + 0.2 * s, 1.72 + 0.26 * s + (c ? 0.2 : 0)];
  } else p = { ...p, ...DONG[id][k] };
  const hong = [SO_DO.hong[0] + p.x, SO_DO.hong[1] + p.y];
  const B = he(hong, p.nghieng);
  const chan = buoc.map((f, i) => {
    const truoc = i % 2;
    const xa = i > 1;
    const g = B((truoc ? 8 : -8) + (xa ? 3 : 0), 2);
    let ban = [SO_DO.ban[truoc] + (xa ? 5 : 0) + f.x, DAT - 1 - (xa ? 1.4 : 0) - f.y];
    if (p.nga) {
      // đổ: rễ bật khỏi đất, đi theo thân
      const q = B((truoc ? 10 : -9) + (xa ? 3 : 0), 19 + (truoc ? 0 : 3));
      ban = [
        ban[0] * (1 - p.nga) + q[0] * p.nga,
        Math.min(DAT - 3, ban[1] * (1 - p.nga) + q[1] * p.nga),
      ];
    }
    const gap = khop(...g, ...ban, 12, 12, truoc ? -1 : 1);
    return { goc: g, gap: [gap[0], Math.min(DAT - 4, gap[1])], ban, cham: f.cham && !p.nga };
  });
  return { p, t, k, hong, B, chan };
}

function veRe(v, c, toi) {
  lopNho(
    v,
    [
      [...c.goc, 7, ...c.gap, 5.2],
      [...c.gap, 5.2, c.ban[0], c.ban[1] - 2.6, 4],
    ],
    (x, y, s) =>
      tong(RE, s * 0.86 - toi + ((x + Math.round(Math.sin(y * 0.5) * 1.4)) % 4 === 0 ? -0.12 : 0)),
    { dam: toi ? 0 : 0.6, dinh: 1, day: 5 },
  );
  // ngón rễ bò trên đất
  for (const d of [-6.5, -1, 6.5])
    lopNho(
      v,
      [[c.ban[0], c.ban[1] - 2, 2.2, c.ban[0] + d, c.ban[1] - 0.2, 0.8]],
      (x, y, s) => tong(RE, s * 0.8 - toi),
      { dam: 0.3, day: 2 },
    );
}

/** Một đốt xương rồng từ `a` tới `b`: múi dọc, túm gai trắng theo hàng. */
function veDot(v, a, b, r0, r1, toi, hat) {
  const g = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const tam = [];
  lopNho(
    v,
    [[...a, r0, ...b, r1]],
    (x, y, s) => {
      const [dx, dy] = [x + 0.5 - a[0], y + 0.5 - a[1]];
      const w = (-dx * Math.sin(g) + dy * Math.cos(g)) / Math.max(r0, r1);
      const u = dx * Math.cos(g) + dy * Math.sin(g);
      const q = Math.asin(Math.max(-1, Math.min(1, w))) * 2.1; // múi sát nhau dần về mép
      const e = Math.abs(q - Math.round(q)); // 0 = rãnh, 0.5 = sống múi
      if (e > 0.38 && (((Math.round(u) + Math.round(q * 2) * 3) % 6) + 6) % 6 === 0)
        tam.push([x, y, w]);
      return tong(THAN, s * 0.84 - toi + (e < 0.13 ? -0.2 : e > 0.36 ? 0.08 : 0));
    },
    { dam: 0.7, dinh: 0.6, day: Math.max(r0, r1) * 0.9 },
  );
  for (const [x, y] of tam) {
    v.px(x, y, GAI[toi ? 0 : 2]);
    if (bam(x, y, hat) > 0.4) v.px(x + 1, y - 1, GAI[toi ? 0 : 1]);
  }
  // gai thò ra mép
  for (let i = 0; i < L / 3.4; i++)
    for (const e of [-1, 1]) {
      const f = (i + 0.5) / (L / 3.4);
      const r = r0 + (r1 - r0) * f;
      const o = [a[0] + Math.cos(g) * L * f, a[1] + Math.sin(g) * L * f];
      for (let j = 0; j < 4; j++) {
        const m = [
          o[0] - Math.sin(g) * e * (r + j - 0.5) + Math.cos(g) * j * 0.4,
          o[1] + Math.cos(g) * e * (r + j - 0.5) + Math.sin(g) * j * 0.4,
        ].map(Math.floor);
        if (m[1] < DAT && (j < 1 || !v.dac(...m))) v.px(...m, GAI[j > 2 ? 2 : toi ? 0 : 1]);
      }
    }
}

/** Bông hoa năm cánh nhìn nghiêng; `no` 0 (nụ) .. 1,6 (bung hết). */
function veHoa(v, o, g, no, c, tat) {
  const H1 = he(o, g);
  const so = 5;
  for (let i = 0; i < so; i++) {
    const a = ((i - (so - 1) / 2) / so) * 2.5 * Math.min(1.25, no);
    const l = c * (0.8 + 0.3 * no);
    const A = (m, n) => H1(Math.sin(a) * m + Math.cos(a) * n, -Math.cos(a) * m + Math.sin(a) * n);
    const M = HOA.map((x) =>
      tat ? [0x2c1828, 0x4c2c40, 0x6c4458, 0x8c6070, 0xa88490][HOA.indexOf(x)] : x,
    );
    v.da(
      [A(0, -1), A(l * 0.5, -c * 0.32), A(l, 0), A(l * 0.5, c * 0.32), A(0, 1)],
      M[i % 2 ? 2 : 3],
    );
    v.net([A(1, 0), A(l, 0)], M[i % 2 ? 1 : 4]);
    v.px(...A(l, 0).map(Math.floor), M[4]);
  }
  if (no > 0.6 && !tat)
    for (const [m, n, q] of [
      [0, -2, 2],
      [-1.6, -3, 1],
      [1.6, -3, 1],
      [0, -4, 1],
      [0, -1, 0],
    ])
      v.px(...H1(m, n).map(Math.floor), NHUY[q]);
}

function ve(id, k0) {
  const x = xuong(id, k0);
  const { p, B, t, k } = x;
  const v = new Tranh(W, H);
  const giu = ([a, b], r) => [Math.max(r + 5, Math.min(W - r - 5, a)), Math.min(DAT - r, b)];
  veRe(v, x.chan[2], 0.24);
  veRe(v, x.chan[3], 0.24);
  const tay = (vai, [g1, g2], l1, l2, r, toi, hat) => {
    const q = p.nga ? 0 : p.nghieng * 0.5;
    const e = giu([vai[0] + Math.cos(g1 + q) * l1, vai[1] - Math.sin(g1 + q) * l1], r);
    const h = giu([e[0] + Math.cos(g2 + q) * l2, e[1] - Math.sin(g2 + q) * l2], r);
    veDot(v, vai, e, r * 0.86, r, toi, hat);
    veDot(v, e, h, r, r * 0.94, toi, hat + 1);
    return [e, h];
  };
  const [, hx] = tay(B(-10, -36), p.xa, 15, 21, 7, 0.16, 461);
  veHoa(v, [hx[0], hx[1] - 6], 0.1, p.hoa * 0.9, 7, p.nga === 1);
  // thân cột: hơi thắt ở eo
  const [goc, eo, dinh] = [giu(B(0, -2), 13), giu(B(0.6, -24), 14), giu(B(0, -59), 16)];
  veDot(v, goc, eo, 16, 15, 0, 463);
  veDot(v, eo, dinh, 15, 17.4, 0, 464);
  // nhánh con trên vai
  const nh = B(-13, -58);
  veDot(v, giu(nh, 4), giu(B(-19, -71), 4), 4.4, 5, 0.08, 465);
  veRe(v, x.chan[0], 0);
  veRe(v, x.chan[1], 0);
  // vòng hoa độc trên đầu, hai bên trước, giữa sau
  const nga = p.nga === 1;
  for (const [a, b, g, c] of [
    [-10, -74, 0.5, 8.5],
    [10, -73, -0.6, 8.5],
    [-18, -77, 0.5, 5.5],
    [0, -76, 0, 11],
  ]) {
    const o = giu(B(a, b), 4);
    veHoa(v, [o[0], Math.max(b < -75 ? 17 : 14, o[1])], g + p.nghieng, p.hoa, c, nga);
  }
  const vo = (P, c) =>
    v.da(
      P.map(([a, b]) => B(a, b)),
      c,
    );
  // mặt: hốc mắt xếch, miệng há răng cưa
  for (const [e, l] of [
    [2, 1],
    [13, 0.72],
  ]) {
    vo(
      [
        [e - 4.6 * l, -57],
        [e + 3.6 * l, -52.6],
        [e + 2.6 * l, -47.4],
        [e - 3 * l, -49.4],
      ],
      THAN[0],
    );
    if (p.mat) {
      vo(
        [
          [e - 2.6 * l, -54.4],
          [e + 2 * l, -52],
          [e + 1.4 * l, -49.4],
          [e - 1.6 * l, -50.6],
        ],
        HOA[2],
      );
      v.px(...B(e, -51.6).map(Math.floor), HOA[4]);
    }
  }
  const ha = p.ban ? 5 : p.tu ? -2 : id === "danh" && k === 2 ? 3 : 0;
  vo(
    [
      [-3, -43],
      [5, -44.6],
      [15, -43],
      [13, -35 + ha],
      [5, -32.6 + ha],
      [-1, -35 + ha],
    ],
    0x0a0c10,
  );
  if (p.ban || p.tu)
    vo(
      [
        [2, -41],
        [11, -41],
        [9, -36 + ha],
        [4, -36 + ha],
      ],
      DOC[1],
    );
  for (let i = 0; i < 5; i++) {
    const a = -1.4 + i * 3.6;
    vo(
      [
        [a - 1.5, -44],
        [a + 1.5, -44],
        [a, -39.6],
      ],
      GAI[1],
    );
    if (i < 4)
      vo(
        [
          [a + 0.2, -33.6 + ha],
          [a + 3.2, -33.6 + ha],
          [a + 1.8, -37 + ha],
        ],
        GAI[0],
      );
  }
  // sọ lữ khách mắc trên gai, dây thừng cũ
  v.net([B(-15, -27), B(0, -22.6), B(15, -25)], RE[4]);
  v.net([B(-15, -26), B(0, -21.6), B(15, -24)], RE[1]);
  const S = B(1, -18);
  lopNho(
    v,
    [
      [...S, 3.8],
      [S[0] + 0.4, S[1] + 3.4, 2.3],
    ],
    (a, b, s) => tong([0x6c5a40, 0xb8a078, 0xe8d8b0, 0xfffae4], s),
    { dam: 0.7, day: 3 },
  );
  for (const e of [-1.6, 1.6]) v.px(Math.floor(S[0] + e), Math.floor(S[1] + 0.4), 0x140c0c);

  const [, hg] = tay(giu(B(14, -24), 7), p.gan, 15, 23, 8, -0.04, 467);
  veHoa(v, [hg[0], Math.max(12, hg[1] - 7)], -0.1, p.hoa * 0.9, 7.5, nga);
  for (let y = DAT + 1; y < H; y++) for (let a = 0; a < W; a++) v.s.set(a, y, 0, 0);
  v.vien(0x06100c, { sang: 0.74, khuat: 0.92 });

  const phu = (a, b, m, d = 0.94, de = false) => {
    if (a < 2 || a > W - 3 || b < 2 || b > DAT + 1) return;
    if (de || !v.dac(Math.floor(a), Math.floor(b))) v.phu(Math.floor(a), Math.floor(b), m, d);
  };
  const kim = (o, g, l, M, de = false) => {
    for (let j = 0; j < l; j += 0.7)
      phu(
        o[0] + Math.cos(g) * j,
        o[1] - Math.sin(g) * j,
        M[j > l - 2 ? 2 : j > l * 0.4 ? 1 : 0],
        0.97,
        de,
      );
  };
  if (["tho", "di", "chay"].includes(id))
    for (let i = 0; i < 12; i++) {
      // phấn độc rơi lả tả quanh vòng hoa
      const f = (t + bam(i, 471)) % 1;
      phu(
        36 + bam(i, 472) * 52 + Math.sin(f * 5 + i) * 3,
        12 + f * 40,
        DOC[1 + (i % 3)],
        0.9 * (1 - f * 0.5),
      );
    }
  if (p.no) {
    // tay nện xuống: gai văng nan quạt, cát tung
    const o = [hg[0] + 2, DAT - 5];
    for (let i = 0; i < 15; i++) {
      const g = 0.15 + (i / 14) * 2.7;
      const l = (p.no === 1 ? 7 : 15) + bam(i, 473) * 6;
      kim([o[0] + Math.cos(g) * l, o[1] - Math.sin(g) * l], g, p.no === 1 ? 8 : 6, GAI);
    }
    for (let i = 0; i < 46; i++) {
      const u = (bam(i, 474) - 0.5) * 2;
      phu(
        o[0] + u * (16 + p.no * 5),
        DAT - bam(i, 475) * (p.no === 1 ? 9 : 5) * (1 - Math.abs(u) * 0.6),
        CAT[1 + (i % 3)],
      );
    }
  }
  if (p.rung || p.bui)
    for (let i = 0; i < 16; i++) {
      // cánh hoa rụng
      const [a, b] = [
        14 + bam(i, 476) * 92,
        p.rung ? 14 + bam(i, 477) * 62 + p.rung * 6 : DAT - bam(i, 477) * 30,
      ];
      phu(a, b, HOA[2 + (i % 2)]);
      phu(a + 1, b, HOA[1]);
      if (i % 2) phu(a, b + 1, HOA[3]);
    }
  if (p.bui)
    for (let i = 0; i < 120 * p.bui; i++)
      phu(6 + bam(i, 478) * 110, DAT - bam(i, 479) ** 2 * 16 * p.bui, CAT[1 + (i % 3)], 0.9);
  const tamHoa = [60, 52];
  if (p.tu)
    for (let i = 0; i < 46; i++) {
      // khí độc bị hút về vòng hoa
      const g = bam(i, 481) * PI2;
      const l = 52 - 20 * p.tu + bam(i, 482) * 12;
      const [a, b] = [tamHoa[0] + Math.cos(g) * l, tamHoa[1] - Math.sin(g) * l];
      for (let j = 0; j < 5; j++)
        phu(a + Math.cos(g) * j, b - Math.sin(g) * j, DOC[j < 2 ? 3 : 1], 0.9 - j * 0.1);
    }
  if (p.ban) {
    const n = 26;
    for (let i = 0; i < n; i++) {
      const g = -0.5 + (i / n) * 4.15 + (p.ban % 2) * 0.06;
      const l = [0, 31, 44, 54][p.ban] + bam(i, 483) * 6;
      kim(
        [tamHoa[0] + Math.cos(g) * l, tamHoa[1] - Math.sin(g) * l],
        g,
        p.ban === 3 ? 5 : 11,
        i % 2 ? GAI : [DOC[1], DOC[2], DOC[3]],
      );
    }
    for (let i = 0; i < 90; i++) {
      const g = bam(i, 484) * PI2;
      const l = 24 + bam(i, 485) * [0, 20, 32, 38][p.ban];
      const r = bam(i, 486) * (p.ban === 3 ? 1 : 1.9);
      for (let q = -2; q <= 2; q++)
        for (let e = -2; e <= 2; e++)
          if (Math.hypot(e, q) <= r)
            phu(
              tamHoa[0] + Math.cos(g) * l + e,
              tamHoa[1] - Math.sin(g) * l + q,
              DOC[1 + (i % 2)],
              p.ban === 3 ? 0.5 : 0.75,
            );
    }
  }
  const xs = x.chan.map((c) => c.ban[0]);
  v.bong(
    nga ? x.hong[0] - 34 : (Math.min(...xs) + Math.max(...xs)) / 2,
    DAT + 0.6,
    nga ? 44 : 30,
    3.4,
    80,
  );
  return v.s;
}

export const DOC_HOA_TIEN_CHUONG = {
  ma: "T-38",
  the: { doi_tuong: "Độc Hoa Tiên Chưởng", nhom: "T" },
  w: W,
  h: H,
  rieng: "Vạn Châm Độc Hoa",
  chu_thich:
    "Độc Hoa Tiên Chưởng 124x116, 39 khung: cây xương rồng thành tinh, mặt hốc cây, vòng hoa tím độc, rễ làm chân; đi, chạy, vung tay nện gai văng, đổ ngang, bung hoa bắn vạn gai",
  ngay: "2027-01-01",
  soDo: SO_DO,
  xuong,
  ve,
};
