// Hủ Cốt Thứu (Mê Hạt Hoang, mục 134), 108x84: kền kền ăn xác của sa mạc độc. Lưng gù, cánh rách khoác như áo choàng cũ, cổ trụi dài võng chữ S màu thịt bầm,
// vòng lông bờm bẩn quanh gốc cổ, mặt là tấm sọ xương liền với mỏ quặp lớn, dãi độc xanh nhỏ giọt. Loài mới của Tiên Giới.
// Khác Liệt Không Ưng (đứng thẳng, cánh gươm) và Độc Tước (chim nhỏ). Đánh: rụt cổ rồi phóng mỏ mổ tới, dãi độc bắn ra. Động tác riêng: quạt hai cánh dựng cuộn cát độc trước mặt.
import { bam, tong, Tranh } from "../so-sanh-opus-56/net.mjs";
import { he, lop } from "./bon-chan.mjs";
import { lerp } from "./dong-tac.mjs";
import { chanChim, longRung, soKhungChim, xuongChim } from "./xuong-chim.mjs";

const W = 108;
const H = 84;
const DAT = 76;
const PI = Math.PI;
const LONG = [0x1c1216, 0x33211f, 0x50352b, 0x73503a, 0x9a7350, 0xc49c6c];
const BOM = [0x6a5444, 0xa08a6c, 0xd0bc96, 0xf0e4c4];
const THIT = [0x4a1a30, 0x7c2e42, 0xac4c54, 0xd47c6c, 0xf0ac90];
const XUONG = [0x5c4a3c, 0x94806a, 0xccb896, 0xeee2c4, 0xfffaea];
const DOC = [0x24501c, 0x4c9a24, 0x9ce03c, 0xecff9c];
const CAT = [0x8a6438, 0xc09452, 0xe8c47c];
const CHAN = [0x3e3430, 0x6c5c50, 0xa08c76];
const VIEN = 0x120a0e;

/** `canh`: 0 khép như áo choàng, 1 dựng cao sau lưng, -1 đập xuống trước; `thu` cổ võng thêm. */
const SO_DO = {
  w: W,
  dat: DAT,
  than: [41, 46],
  dai: 10,
  goc: 0.2,
  co: [27, 0.42],
  dui: [12, 15],
  chanX: [38, 46],
  duoi: [16, 0],
  mo: 11,
  maoCao: 6,
  r: { than: 11.4, nguc: 8.6, co: 3.4, so: 5.4, dui: 5.6 },
  saiDi: 10,
  saiChay: 18,
  truDi: 0.62,
  truChay: 0.42,
  nhac: 4,
  dong: {
    tho: (k, t) => ({ canh: 0.03 * Math.sin(t * 2 * PI), thu: Math.sin(t * 2 * PI) }),
    di: (k, t) => ({
      canh: 0.04 * Math.sin(t * 4 * PI),
      thu: 2 * Math.sin(t * 4 * PI),
      vuon: 2.4 * Math.cos(t * 4 * PI),
    }),
    chay: (k, t) => ({
      y: -3 - 2 * Math.sin(t * 2 * PI),
      nghieng: -0.1,
      co_: -0.16,
      vuon: 3,
      dau: 0.2,
      canh: 0.42 + 0.5 * Math.sin(t * 2 * PI),
      thu: -2,
    }),
    danh: (k) =>
      [
        { x: -3, y: 2, co_: 0.3, vuon: -6, canh: 0.2, thu: 4 },
        { x: -6, y: 1, nghieng: 0.14, co_: 0.7, vuon: -10, dau: -0.5, canh: 0.5, thu: 7 },
        { x: -6, y: 0, nghieng: 0.2, co_: 0.9, vuon: -9, dau: -0.6, mo: 0.9, canh: 0.66, thu: 7 },
        {
          x: 0,
          y: 5,
          nghieng: -0.24,
          co_: -0.52,
          vuon: 4,
          dau: -0.1,
          mo: 1,
          canh: 0.8,
          thu: -3,
          ban: 1,
          chan: chanChim([-5, 7]),
        },
        {
          x: 0,
          y: 6,
          nghieng: -0.28,
          co_: -0.5,
          vuon: 3,
          dau: 0.06,
          mo: 0.3,
          canh: 0.6,
          thu: -2,
          ban: 2,
          chan: chanChim([-5, 7]),
        },
        { x: 1, y: 3, co_: -0.1, vuon: -3, canh: 0.24, thu: 3, chan: chanChim([-2, 3]) },
      ][k],
    trung: (k) =>
      [
        { x: -6, y: -2, nghieng: 0.24, co_: 0.7, vuon: -6, dau: 0.5, mo: 1, mat: 0, canh: 0.7 },
        { x: -6, y: 4, co_: 0.1, vuon: -7, dau: -0.5, mo: 0.5, mat: 0, canh: 0.36, thu: 5 },
        { x: -2, y: 2, vuon: -3, dau: -0.2, canh: 0.12, thu: 3 },
      ][k],
    chet: (k) =>
      [
        { x: -5, y: -2, nghieng: 0.3, co_: 0.8, vuon: -4, dau: 0.7, mo: 1, mat: 0, canh: 0.95 },
        { x: -3, y: 5, co_: 0.3, vuon: -5, dau: 0, mo: 0.9, mat: 0, canh: 0.7, thu: 4 },
        { y: 12, nghieng: -0.2, co_: -0.3, vuon: -2, dau: -0.3, mo: 0.7, mat: 0, canh: 0.4 },
        { y: 20, nghieng: -0.3, co_: -0.24, dau: 0.1, mo: 0.6, mat: 0, canh: 0.16, nam: 1 },
        {
          y: 22,
          nghieng: -0.26,
          co_: -0.26,
          vuon: 1,
          dau: 0.2,
          mo: 0.4,
          mat: 0,
          canh: -0.06,
          nam: 1,
        },
        {
          y: 22,
          nghieng: -0.26,
          co_: -0.3,
          vuon: 2,
          dau: 0.26,
          mo: 0.3,
          mat: 0,
          canh: -0.1,
          nam: 1,
        },
      ][k],
    rieng: (k) =>
      [
        { x: -2, y: 4, vuon: -6, thu: 5, canh: 0.3, xoay: 0 },
        { x: -5, y: -1, nghieng: 0.2, co_: 0.3, vuon: -5, mo: 0.6, canh: 1, xoay: 0.15 },
        { x: -5, y: -2, nghieng: 0.24, co_: 0.36, vuon: -6, mo: 1, canh: 1.1, xoay: 0.35 },
        { x: -3, y: 3, nghieng: -0.06, vuon: -6, dau: 0.1, mo: 1, canh: -0.9, xoay: 0.75 },
        { x: -4, y: 0, nghieng: 0.14, co_: 0.2, vuon: -6, mo: 0.8, canh: 0.8, xoay: 1 },
        { x: -2, y: 3, vuon: -6, thu: 3, canh: -0.5, xoay: 0.6, tan: 1 },
      ][k],
  },
};
for (const id of ["danh", "trung", "chet", "rieng"]) {
  const goc = SO_DO.dong[id];
  // chân mặc định đứng yên, chết thì duỗi ra sau
  SO_DO.dong[id] = (k, t) => ({
    ...(id === "chet" && k > 1 ? { chan: chanChim([-2 * k, -2 * k - 4]) } : {}),
    ...goc(k, t),
  });
}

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
/** Một lông cánh rách: nửa bản `r`, sống lông sáng, chót xơ chẻ hai, mép có vết khuyết. */
function veLong(v, o, g, l, r, toi, h) {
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
          const n = q < 0.75 ? lerp(r * 0.7, r, q / 0.75) : r * (1 - (q - 0.75) * 1.5);
          if (Math.abs(w) > n) continue;
          if (q > 0.84 && Math.abs(w) < (q - 0.84) * 7) continue; // chót chẻ
          if (w < -n + 1.5 && Math.abs(q - 0.5 - bam(h, 3) * 0.2) < 0.045) continue; // vết khuyết
          t.px(
            x,
            y,
            q > 0.78
              ? tong(LONG, 0.16 - toi * 0.5)
              : w > n - 1
                ? tong(LONG, 0.96 - toi)
                : Math.abs(w) < 0.5
                  ? tong(LONG, 0.72 - toi)
                  : tong(LONG, (w > 0 ? 0.54 : 0.34) - toi),
          );
        }
    },
    { dam: 0.6 },
  );
}
// Ba thế cánh: khớp cổ tay K, chót C (lệch so với vai), hướng lông ở chót và ở nách.
const THE = {
  dap: { K: [8, 3], C: [20, 9], h: [-0.3, -1.9], l: [25, 17] },
  khep: { K: [1, -9], C: [-6, -6], h: [PI + 0.5, PI + 0.72], l: [36, 22] },
  gio: { K: [-7, -11], C: [-5, -23], h: [1.66, 3.3], l: [25, 24] },
};
function veCanh(v, S, canh, xa) {
  const [A, B] = [THE.khep, canh >= 0 ? THE.gio : THE.dap];
  const q = Math.min(1.1, Math.abs(canh));
  // hướng lông của thế đập quay qua phía dưới: cộng 2 PI để nội suy đúng chiều
  const hB = canh >= 0 ? B.h : B.h.map((e) => e + 2 * PI);
  const tr = (a, b) => lerp(a, b, q);
  const K = trongKhung(S, [S[0] + tr(A.K[0], B.K[0]), S[1] + tr(A.K[1], B.K[1])], 4);
  const C = trongKhung(K, [S[0] + tr(A.C[0], B.C[0]), S[1] + tr(A.C[1], B.C[1])], 3);
  const h = [0, 1].map((i) => tr(A.h[i], hB[i]));
  const l = [0, 1].map((i) => tr(A.l[i], B.l[i]));
  const toi = xa ? 0.24 : 0;
  const n = 8;
  for (let i = n - 1; i >= 0; i--) {
    const f = i / (n - 1);
    const o =
      f < 0.5
        ? [lerp(C[0], K[0], f * 2), lerp(C[1], K[1], f * 2)]
        : [lerp(K[0], S[0], f * 2 - 1), lerp(K[1], S[1], f * 2 - 1)];
    const ngan = [1, 1, 0.74, 1, 0.94, 0.7, 1, 0.86][i]; // lông gãy, lông thiếu
    veLong(v, o, lerp(h[0], h[1], f), lerp(l[0], l[1], f) * ngan, 2.7, toi, i + (xa ? 20 : 0));
  }
  // lông phủ ngắn: một hàng vảy sáng che gốc lông dài
  for (let i = 5; i >= 0; i--) {
    const f = i / 5;
    const o =
      f < 0.5
        ? [lerp(C[0], K[0], f * 2), lerp(C[1], K[1], f * 2)]
        : [lerp(K[0], S[0], f * 2 - 1), lerp(K[1], S[1], f * 2 - 1)];
    veLong(v, o, lerp(h[0], h[1], f), 12 - (i % 2) * 2, 2.6, toi - 0.1, i + 40);
  }
  lop(v, (t) =>
    t.khoi(
      [
        [...S, 6.4, ...K, 5],
        [...K, 5, ...C, 3],
      ],
      (a, b, s) =>
        b > DAT ? null : tong(LONG, s * 0.9 - toi + ((a * 2 + b * 3) % 7 < 1 ? 0.18 : 0)),
      { dinh: 0.6, day: 3.4 },
    ),
  );
  // vuốt xương ở cổ tay
  if (!xa) {
    const e = trongKhung(K, [K[0] + 3, K[1] - 7], 1);
    v.da([[K[0] - 1.6, K[1] - 3], [K[0] + 2.4, K[1] - 2.4], e], XUONG[3]);
    v.net([[K[0] + 2, K[1] - 2.4], e], XUONG[1]);
  }
}
function veChan(v, c, toi) {
  lop(
    v,
    (t) =>
      t.khoi(
        [[...c.gap, 1.9, c.ban[0], c.ban[1] - 1.4, 1.6]],
        (a, b, s) => tong(CHAN, s - toi - (b % 3 === 0 ? 0.22 : 0)),
        { dinh: 0.3, day: 1.6 },
      ),
    { dam: 0.4 },
  );
  // quần lông xù, gấu rách
  lop(v, (t) =>
    t.khoi(
      [[...c.goc, SO_DO.r.dui, ...c.gap, 3]],
      (a, b, s) => (b > DAT - 2 ? null : tong(LONG, s * 0.8 - toi + (a % 3 === 0 ? 0.1 : 0))),
      { dinh: 0.4, day: 3 },
    ),
  );
  const [x, y] = c.ban;
  for (const [d, l] of [
    [-1, 4],
    [1, 7],
    [1, 4],
  ]) {
    const e = [x + d * l, c.cham ? y - 0.2 : Math.min(DAT, y + 3)];
    v.net([[x, y - 1.4], [x + d * l * 0.6, y - 1.4], e], tong(CHAN, 0.85 - toi));
    v.px(e[0], e[1], XUONG[toi ? 1 : 3]);
  }
}

function veThan(v, x, id, k, t) {
  const { p, T, tam, nguc, dau, chan, g } = x;
  const { r } = SO_DO;
  const S = T(5, -5);
  veCanh(v, [S[0] + 4, S[1] - 1], p.canh * 0.92, true);
  const M = T(-SO_DO.dai * 0.9, 1);
  for (const i of [-1, 1, 0])
    veLong(v, M, PI + (p.nam ? 0.06 : 0.5) + i * 0.2, i ? 15 : 18, 2.7, i ? 0.2 : 0.1, i + 60);
  veChan(v, chan[1], 0.26);
  lop(v, (s) =>
    s.khoi(
      [
        [...M, r.than * 0.6, ...tam, r.than + p.tho * 0.5],
        [...tam, r.than + p.tho * 0.5, ...nguc, r.nguc],
      ],
      (a, b, m) => {
        if (b > DAT) return null;
        const [dx, dy] = [a + 0.5 - tam[0], b + 0.5 - tam[1]];
        const u = dx * Math.cos(g) - dy * Math.sin(g);
        const w = dx * Math.sin(g) + dy * Math.cos(g);
        // sườn trụi lông: da bầm với ba nan xương lộ
        if (((u - 3) / 6) ** 2 + ((w - 4.6) / 4.4) ** 2 < 1)
          return Math.floor(u + 30 - w * 0.3) % 3 === 0
            ? XUONG[m > 0.5 ? 3 : 2]
            : tong(THIT, m * 0.5);
        const o = (((u + (Math.floor((w + 40) / 3) % 2) * 2.4) % 4.8) + 4.8) % 4.8;
        return tong(LONG, m * 0.84 + 0.04 - (o < 1 ? 0.16 : 0));
      },
      { dinh: 1, day: 5 },
    ),
  );
  veChan(v, chan[0], 0);

  // cổ trụi võng chữ S: đường cong bậc ba từ ngực tới gáy
  const D = he(dau, x.gocDau);
  const R = r.so;
  const vo = 7 + (p.thu ?? 0);
  const gay = D(-R * 0.5, R * 0.2);
  const P = [nguc, [nguc[0] + 9, nguc[1] + vo * 0.9], [gay[0] - 8, gay[1] + vo], gay];
  const diem = Array.from({ length: 9 }, (_, i) => {
    const q = i / 8;
    const e = 1 - q;
    const c = [e ** 3, 3 * e * e * q, 3 * e * q * q, q ** 3];
    return [0, 1].map((j) => c.reduce((s, m, n) => s + m * P[n][j], 0));
  }).map(([a, b]) => [a, Math.min(b, DAT - r.co)]);
  lop(v, (s) =>
    s.khoi(
      diem
        .slice(1)
        .map((d, i) => [...diem[i], lerp(5, r.co, i / 7), ...d, lerp(5, r.co, (i + 1) / 7)]),
      (a, b, m) => {
        if (b > DAT) return null;
        // nếp nhăn ngang cổ
        const gan = diem.reduce(
          (z, d, i) => {
            const e = Math.hypot(a - d[0], b - d[1]);
            return e < z[0] ? [e, i] : z;
          },
          [99, 0],
        );
        return tong(THIT, m * 0.9 + 0.06 - (gan[1] % 2 && gan[0] < 1.6 ? 0.22 : 0));
      },
      { dinh: 0.5, day: 3 },
    ),
  );
  // vòng bờm lông bẩn quanh gốc cổ: các chỏm nhọn toả ra
  for (let i = 0; i < 9; i++) {
    const e = 1.9 - i * 0.44;
    const o = [nguc[0] + 2 + Math.cos(e) * 3, nguc[1] + 1 - Math.sin(e) * 4.6];
    const d = trongKhung(o, huong(o, e + 0.25, 7.4 + (i % 2) * 2.4), 1);
    v.da([huong(o, e + PI / 2, 2.6), d, huong(o, e - PI / 2, 2.6)], BOM[i < 3 ? 3 : i < 6 ? 2 : 1]);
    v.net([o, d], BOM[i < 3 ? 2 : i < 6 ? 1 : 0]);
  }
  lop(v, (s) =>
    s.khoi([[nguc[0] + 1, Math.min(nguc[1] + 1, DAT - 6), 6]], (a, b, m) => tong(BOM, m * 0.9), {
      dinh: 0.5,
      day: 3,
    }),
  );

  // đầu: da bầm phía sau, mặt nạ sọ xương và mỏ quặp
  const mo = p.mo * 0.55;
  const m0 = SO_DO.mo;
  const Dn = (a, b) => {
    const [dx, dy] = [a + 0.5 - dau[0], b + 0.5 - dau[1]];
    const [c, s] = [Math.cos(x.gocDau), Math.sin(x.gocDau)];
    return [dx * c - dy * s, dx * s + dy * c];
  };
  if (mo > 0.05)
    v.da(
      [D(R * 0.3, R * 0.2), D(R + m0 * 0.5, R * 0.3 + m0 * 0.3 * mo), D(R * 0.3, R * 0.9)],
      DOC[0],
    );
  v.da(
    [
      D(R * 0.2, R * 0.36),
      D(R * 0.6 + m0 * 0.8 * Math.cos(mo), R * 0.5 + m0 * 0.8 * Math.sin(mo)),
      D(R * 0.4 + m0 * 0.4 * Math.cos(mo), R * 0.9 + m0 * 0.5 * Math.sin(mo)),
      D(R * 0.1, R),
    ],
    XUONG[1],
  );
  lop(v, (s) =>
    s.khoi(
      [[...dau, R]],
      (a, b, m) => {
        if (b > DAT) return null;
        const [u, w] = Dn(a, b);
        return u > -1.4 - w * 0.3 && w < 3 ? tong(XUONG, m * 0.8 + 0.2) : tong(THIT, m * 0.9);
      },
      { dinh: 0.5, day: 3 },
    ),
  );
  // mào xương: gai cong sau đỉnh sọ
  for (const [a, l, e] of [
    [-0.5, 8, 0.5],
    [0.1, 6, 0.75],
  ])
    v.da(
      [
        D(R * a - 1.4, -R * 0.7),
        D(R * a - l * Math.cos(e), -R * 0.7 - l * Math.sin(e)),
        D(R * a + 2, -R * 0.84),
      ],
      XUONG[a < 0 ? 2 : 3],
    );
  const q = -mo * 0.3;
  v.da(
    [
      D(R * 0.3, -R * 0.66),
      D(R * 0.6 + m0 * 0.5, -R * 0.56 + q * 5),
      D(R * 0.6 + m0 * 0.94, -R * 0.02 + q * 8),
      D(R * 0.6 + m0 * 0.94, R * 1.3 + q * 8),
      D(R * 0.6 + m0 * 0.6, R * 0.46 + q * 5),
      D(R * 0.3, R * 0.46),
    ],
    (a, b) => {
      const [u, w] = Dn(a, b);
      if (u > R * 0.6 + m0 * 0.66) return w < 0 ? 0x5a4038 : 0x2e1e20;
      return w < -1.4 ? XUONG[4] : w < 1 ? XUONG[3] : XUONG[1];
    },
  );
  veCanh(v, S, p.canh, false);
  v.vien(VIEN, { sang: 0.74, khuat: 0.92 });
  // hốc mắt đen, tròng xanh độc; lỗ mũi trên mỏ
  const [ex, ey] = D(R * 0.16, -R * 0.14).map(Math.floor);
  for (const [a, b] of [
    [-1, 0],
    [0, -1],
    [1, -1],
    [2, 0],
    [0, 1],
    [1, 1],
    [0, 0],
    [1, 0],
  ])
    v.px(ex + a, Math.min(DAT, ey + b), VIEN);
  if (p.mat) {
    v.px(ex, ey, DOC[2]);
    v.px(ex + 1, ey, DOC[3]);
  }
  v.px(...D(R * 0.6 + m0 * 0.3, -R * 0.1 + q * 3), XUONG[0]);
  // dãi độc nhỏ từ mép mỏ, dài ngắn theo nhịp
  const dx = D(R * 0.6 + m0 * 0.5, R * 0.9 + m0 * 0.4 * mo);
  const dl = p.nam ? 2 : 3 + Math.round(2 * (1 + Math.sin(t * 2 * PI)));
  for (let i = 0; i < dl; i++) v.px(dx[0], Math.min(DAT, dx[1] + i), DOC[i === dl - 1 ? 3 : 2]);
}

/** Cuộn cát độc: các vành elip chồng lên nhau, rộng dần lên trên, xoay theo `k`. */
function veCuon(v, cx, cao, rong, k, mo) {
  for (let y = 0; y < cao; y++) {
    const q = y / cao;
    const n = rong * (0.25 + 0.75 * q ** 0.8);
    const c = cx + Math.sin(q * 5 + k * 1.7) * 2.4;
    for (let a = -n; a <= n; a++) {
      const e = a / n;
      // vành xoắn võng xuống ở giữa nên nhìn ra khối tròn, không phải sọc phẳng
      // nhịp vành lúc dày lúc thưa, mỗi vành đứt ở một đoạn khác nhau: ra gió chứ không ra lò xo
      const pha = y * 0.5 + Math.sin(y * 0.21 + k * 1.3) * 1.7;
      const song =
        Math.sin(pha + e * 1.3 + Math.sqrt(1 - e * e) * n * 0.3 + k * 2.1) -
        0.55 * bam(Math.floor(pha / 6.3), Math.floor((e + 1) * 2.5), k);
      const mep = Math.abs(e) > 0.8;
      if (y > cao - 2 - 5 * bam(Math.round(a), k, 2)) continue; // miệng cuộn tơi ra
      if (mep && bam(y, Math.round(a), k) > 0.55) continue;
      const m =
        song > 0.78
          ? DOC[3]
          : song > 0.42
            ? DOC[2]
            : song < -1.1
              ? DOC[0]
              : tong(CAT, 0.75 - e * 0.5 + song * 0.15);
      const [px, py] = [Math.round(c + a), DAT - y];
      if (px > 2 && px < W - 3 && py > 2) v.phu(px, py, m, mo * (mep ? 0.6 : 0.92));
    }
  }
}
function hieuUng(v, x, id, k, t) {
  const { p, dau } = x;
  const D = he(dau, x.gocDau);
  const cham = (a, b, m, mo = 0.95) => {
    if (a > 2 && a < W - 3 && b > 2 && b <= DAT) v.phu(a, b, m, mo);
  };
  if (id === "chay")
    for (let i = 0; i < 9; i++) {
      const q = (i / 9 + t) % 1;
      cham(34 - q * 28, DAT - bam(i, 4) * 7 * q, CAT[i % 3], 0.9 * (1 - q * 0.6));
      cham(35 - q * 28, DAT - bam(i, 4) * 7 * q, CAT[i % 3], 0.9 * (1 - q * 0.6));
    }
  if (p.ban) {
    // mổ trúng: dãi độc toé hình quạt quanh chót mỏ
    const o = D(SO_DO.r.so + 9, 3);
    for (let i = 0; i < 15; i++) {
      const e = lerp(-1.5, 1.3, i / 14);
      const l = (p.ban === 1 ? 6 : 11) + bam(i, 6) * 8;
      for (let j = p.ban === 1 ? 2 : l - 4; j < l; j++)
        cham(o[0] + Math.cos(e) * j, o[1] - Math.sin(e) * j, DOC[j > l - 2 ? 3 : i % 2 ? 2 : 1]);
    }
  }
  if (p.xoay) {
    const q = p.xoay;
    veCuon(v, lerp(82, 88, q), Math.round(10 + 50 * q), 5 + 10 * q, k, p.tan ? 0.55 : 0.95);
    // cát bị cuốn quanh chân cuộn: vệt ngắn chạy theo vòng dẹt trên mặt đất
    for (let i = 0; i < 16; i++) {
      const e = i * 0.9 + k * 1.1;
      const r = (7 + bam(i, 12) * 13) * (0.4 + 0.6 * q);
      for (let j = 0; j < 4; j++) {
        const g = e + j * 0.09;
        cham(
          86 + Math.cos(g) * r,
          DAT - 3 + Math.sin(g) * r * 0.22,
          CAT[(i + (j > 1)) % 3],
          0.9 - j * 0.15,
        );
      }
    }
    for (let i = 0; i < 12; i++) {
      const e = i * 2.4 + k;
      cham(86 + Math.cos(e) * 18 * q, DAT - 4 - bam(i, k) * 50 * q, i % 2 ? CAT[2] : DOC[2]);
    }
  }
  if (id === "trung" || (id === "chet" && k > 0 && k < 5))
    longRung(
      v,
      [x.tam[0], x.tam[1] - 10],
      7,
      id === "trung" ? t : k / 6,
      [LONG[1], LONG[3], LONG[5]],
      DAT,
      30,
    );
}
function ve(id, k0) {
  const n = soKhungChim(id);
  const k = k0 % n;
  const v = new Tranh(W, H);
  const x = xuongChim(id, k, SO_DO);
  veThan(v, x, id, k, k / n);
  hieuUng(v, x, id, k, k / n);
  const xs = [x.tam[0], ...x.chan.filter((c) => c.cham).map((c) => c.ban[0])];
  v.bong((Math.min(...xs) + Math.max(...xs)) / 2, DAT + 1.4, x.p.nam ? 36 : 20, 2.4, 76);
  return v.s;
}

export const HU_COT_THUU = {
  ma: "Q-93",
  // quái mới: không có hình cũ để so, trang duyệt chỉ có phương án U
  the: { doi_tuong: "Hủ Cốt Thứu", nhom: "Q" },
  w: W,
  h: H,
  rieng: "Quạt cuộn cát độc",
  chu_thich:
    "Hủ Cốt Thứu 108x84, 39 khung: kền kền lưng gù, cánh rách, cổ trụi võng, mặt sọ xương; phóng mỏ mổ dãi độc, quạt cánh dựng cuộn cát độc",
  ngay: "2027-01-01",
  soDo: SO_DO,
  xuong: (id, k) => xuongChim(id, k, SO_DO),
  ve,
};
