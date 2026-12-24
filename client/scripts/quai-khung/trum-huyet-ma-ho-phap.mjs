// Huyết Ma Hộ Pháp (T-09), 88x80: TRÙM chương 6, giữ điện huyết trận. Ma tướng da đỏ khổng lồ, sừng ngà, hàm nanh trồi, giáp vai gai xương, đai vàng mặt quỷ, khố da, huyết văn phát sáng trên ngực, chuỳ gai sắt.
// Đánh: vung chuỳ qua đầu nện xuống, máu dưới đất dựng thành gai. Động tác riêng: HUYẾT TRÌ, giơ chuỳ gầm, vũng máu lan ra và những bàn tay máu vươn lên.
import { bam, tong } from "../so-sanh-opus-56/net.mjs";
import { lop } from "./bon-chan.mjs";
import { gai, giuKhung, phaThu } from "./trum-thu.mjs";
import { haiChan, haiTay, tuTheVien, xuongVien } from "./xuong-vien.mjs";
import { theMoi, veNguoi } from "./xuong-nguoi.mjs";

const DA = [0x2c060c, 0x5c1018, 0x8c1c20, 0xb83430, 0xd8584a, 0xf49078];
const TOI = [0x10060a, 0x24101a, 0x40202c, 0x643844, 0x8c5860];
const XUONG = [0x8c7458, 0xc4ac84, 0xecdcb4, 0xfffcec];
const SAT = [0x20222e, 0x3c4254, 0x646c84, 0x98a2b8, 0xd8e0ec, 0xffffff];
const VANG = [0x7c4c10, 0xc48820, 0xf4c84c, 0xfff0a0];
const MAU = [0x4c0410, 0x940c1c, 0xd8202c, 0xff6458, 0xffd0b8];
const DAT = 72;

const SO = {
  rong: 88,
  dat: DAT,
  hong: [36, 51.6],
  than: 1.3,
  dai: 17,
  co: [10, -0.42],
  dui: [9.4, 10.2],
  tay: [11.6, 11.4],
  chanX: [27.6, 45],
  tayV: [
    [16, 13],
    [8, 18],
  ],
  r: { hong: 8.2, bung: 10, vai: 13, so: 8.6, tay: 5.2, chan: 5 },
  saiDi: 13,
  saiChay: 20,
  truDi: 0.62,
  truChay: 0.42,
  nhac: 4,
  ngua: true,
  dong: {
    // tay gần vác chuỳ nên chỉ nhấp theo bước, tay xa vung tự nhiên
    di: (k, t, p) => ({
      tay: [
        { v: [16 + 1.8 * Math.sin(t * 2 * Math.PI), 12.4 + Math.cos(t * 4 * Math.PI)] },
        p.tay[1],
      ],
    }),
    chay: (k, t, p) => ({
      than: -0.24,
      tay: [{ v: [15 + 2 * Math.sin(t * 2 * Math.PI), 10] }, p.tay[1]],
      gay: 0.95,
    }),
    // bảng chết chung, chỉnh cho chi to: nâng hông và duỗi chân để gối không lún đất, gác tay lên bụng
    chet: (k) => {
      const p = tuTheVien("chet", k, { ...SO, dong: {} });
      if (k > 1) p.y = [0, 0, 7, 8, 11, 12][k];
      if (k > 3) {
        p.chan = haiChan([19, 17], [1.4, 1]);
        p.tay = haiTay([15, -3], [18, -5]);
      }
      return p;
    },
    danh: (k) =>
      [
        { x: -1, y: 2, tay: haiTay([13, 11], [12, 9]), gay: 0.6 },
        {
          x: -5,
          y: 3,
          than: 0.2,
          chan: haiChan([-4, 3]),
          tay: haiTay([-8, -8], [15, 3]),
          gay: -1.2,
        },
        {
          x: -4,
          y: 0,
          than: 0.26,
          dau: 0.2,
          ham: 0.8,
          chan: haiChan([-4, 4]),
          tay: haiTay([0, -17], [16, -5]),
          gay: -1,
        },
        {
          x: 0,
          y: 6,
          than: -0.5,
          dau: 0.2,
          ham: 1,
          chan: haiChan([-7, 6]),
          tay: haiTay([12, 13], [-12, -4]),
          gay: 2.05,
          nen: 1,
        },
        {
          x: 0,
          y: 5.6,
          than: -0.46,
          dau: 0.2,
          ham: 0.7,
          chan: haiChan([-7, 6]),
          tay: haiTay([12, 12.6], [-12, 0]),
          gay: 2.05,
          nen: 2,
        },
        {
          x: -0.6,
          y: 2,
          than: -0.12,
          chan: haiChan([-2.4, 2]),
          tay: haiTay([15, 8], [2, 16]),
          gay: 0.8,
          nen: 3,
        },
      ][k],
    rieng: (k) => {
      const n = [0, 0.4, 1, 1, 0.9, 0.2][k];
      return {
        x: -1.4 * n,
        y: [3, 2, 0.6, 0, 0.6, 1][k],
        than: 0.18 * n,
        dau: 0.3 * n,
        ham: [0, 0.3, 1, 1, 0.8, 0.1][k],
        tho: n,
        chan: haiChan([-3 * n, 3 * n]),
        tay: haiTay([16, 13 - 23 * n], [9 - 25 * n, 17 - 24 * n]),
        gay: 0.74 + 0.2 * n,
        tri: k,
      };
    },
  },
};

/** Bàn tay máu vươn khỏi vũng: cổ tay to dần, năm ngón cong; `cao` px. */
function tayMau(v, x0, cao, nga, i) {
  if (cao < 3) return;
  const giu = giuKhung(v, DAT - 1);
  const T = giu([x0 + nga * cao, DAT - cao]);
  const to = Math.min(1, cao / 18);
  lop(
    v,
    (t) => {
      t.khoi(
        [
          [x0, DAT - 2, 3.6 * to + 0.4, ...T, 1.6 * to + 0.4],
          [...T, 2.7 * to + 0.4],
        ],
        (a, b, s) => tong(MAU, s * 0.72 + (bam(a, b >> 1, 111) - 0.5) * 0.1),
        { dinh: 0.5, day: 3 },
      );
      for (let j = 0; j < 4; j++) {
        const g = -Math.PI / 2 + nga * 0.8 + (j - 1.5) * 0.52;
        const co = 0.3 * Math.sin(i + j * 1.3);
        const A = giu([T[0] + Math.cos(g) * 6 * to, T[1] + Math.sin(g) * 6 * to]);
        const B = giu([
          A[0] + Math.cos(g + 0.5 + co) * 4.4 * to,
          A[1] + Math.sin(g + 0.5 + co) * 4.4 * to,
        ]);
        t.khoi(
          [
            [...T, 1.5 * to, ...A, 1.2 * to],
            [...A, 1.2 * to, ...B, 0.4],
          ],
          (a, b, s) => tong(MAU, s * 0.86),
          { dinh: 0.3, day: 1.6 },
        );
      }
    },
    { dam: 0.3 },
  );
}

const VE = {
  w: 88,
  h: 80,
  soDo: SO,
  R: DA,
  D: DA,
  ao: null,
  quan: DA,
  giay: [0x0c0408, 0x1c0c14, 0x34202a, 0x503844],
  cheMat: true,
  vien: 0x12040a,
  mauThan(u, w, s) {
    // cơ ngực, múi bụng: rãnh tối theo hệ thân (u dọc thân, w ngang, dương = phía trước)
    const nguc = Math.abs(u - (5.4 - Math.abs(w - 2) * 0.16)) < 0.7 && w > -5;
    const giua = Math.abs(w - 4.4) < 0.6 && u < 13 && u > -9;
    const mui = u < 4 && w > -1 && Math.abs((((u + 9) % 4) + 4) % 4) < 0.8;
    // khối cơ: hai mảng ngực và cơ xô hứng sáng, eo và lưng tối dần
    const khoi = u > 5 ? 0.2 * Math.max(0, 1 - Math.hypot(u - 10, (w - 6) * 0.8) / 7) : -0.08;
    const xo = 0.14 * Math.max(0, 1 - Math.hypot(u - 6, w + 6) / 6);
    return tong(DA, s * 0.82 + 0.04 + khoi + xo - (nguc || giua || mui ? 0.18 : 0));
  },
  sauLung(v, x, k, id) {
    x.pha = phaThu(id, k);
    const { p } = x;
    const te = p.tri === undefined ? 0 : [0, 0.4, 0.8, 1, 0.85, 0.3][k];
    if (te) {
      // vũng máu lan trên mặt đất
      const r = 40 * Math.min(1, te + 0.1);
      for (let a = 3; a < v.w - 3; a++) {
        const m = 1 - ((a - 43.5) / r) ** 2;
        if (m <= 0) continue;
        const cao = 2.6 * Math.sqrt(m) + 0.8 * Math.sin(a * 0.7 + k * 1.4);
        for (let j = -1; j < cao; j++)
          v.phu(a, DAT - j, MAU[j > cao - 1.2 ? 3 : j > 0 ? 2 : 1], 0.92);
      }
      for (const [i, [a, c, g]] of [
        [10, 25, 0.12],
        [23, 34, -0.1],
        [64, 27, 0.14],
        [77, 32, -0.08],
      ].entries())
        tayMau(
          v,
          a,
          c * Math.max(0, te * 1.1 - 0.1 - (i % 2) * 0.12),
          g + 0.05 * Math.sin(k * 1.5 + i),
          i + k * 0.7,
        );
    }
    // bướu cơ lưng: vai nhô cao hơn gáy
    lop(v, (t) =>
      t.khoi(
        [[...x.T(9, -5), 9.4, ...x.T(14, 0), 9]].map((q) => [
          q[0],
          Math.min(q[1], DAT - 9),
          q[2],
          q[3],
          Math.min(q[4], DAT - 9),
          q[5],
        ]),
        (a, b, s) => tong(DA, s * 0.8),
        {
          dinh: 0.7,
          day: 6,
        },
      ),
    );
    // gai xương vai xa
    if (!(id === "chet" && k > 1)) {
      const o = x.chan[2].goc;
      gai(v, DAT, [o[0] + 3, o[1] - 6], -1.1, 9, 2.4, XUONG);
    }
    // sát khí đỏ bốc sau lưng
    if (!(id === "chet" && k > 2))
      for (let i = 0; i < 9; i++) {
        const t = (x.pha + bam(i, 112)) % 1;
        const a = x.vai[0] - 19 + bam(i, 113) * 36;
        const b = x.vai[1] + 12 - t * 34;
        for (let j = 0; j < 4; j++)
          if (b + j > 2 && a > 3 && a < v.w - 3)
            v.phu(a, b + j, MAU[j < 1 ? 3 : 2], (1 - t) * (0.8 - j * 0.16));
      }
  },
  trenThan(v, x) {
    const { T, hong, p } = x;
    const nam = (p.goc ?? 0) > 2;
    // huyết văn trên ngực: chữ thập móc, sáng theo nhịp thở
    const sang = p.tri > 1 || p.nen === 1 ? 4 : Math.sin(x.pha * 2 * Math.PI) > 0 ? 3 : 2;
    const Q = (u, w) => T(u, w);
    v.net([Q(13, 3.6), Q(9.6, 5), Q(5.6, 3.6)], MAU[sang]);
    v.net([Q(10.6, 0.6), Q(9.6, 5), Q(10, 8.4)], MAU[sang]);
    v.net([Q(7, -1), Q(7.4, 1.6)], MAU[Math.max(2, sang - 1)]);
    // ủng da đen bọc tới giữa ống chân, viền vàng
    const c = x.chan[1];
    const cao = [c.ban[0] + (c.gap[0] - c.ban[0]) * 0.56, c.ban[1] + (c.gap[1] - c.ban[1]) * 0.56];
    lop(v, (t) =>
      t.khoi(
        [
          [...cao, 5, c.ban[0], c.ban[1] - 2.4, 3.9],
          [c.ban[0] - 0.6, c.ban[1] - 1, 3, c.ban[0] + 4, c.ban[1] - 0.4, 2.5],
        ],
        // mép trên ủng một vòng vàng
        (a, b, s) =>
          Math.hypot(a - cao[0], b - cao[1]) > 3.4 && b < cao[1] - 2.4
            ? VANG[s > 0.6 ? 2 : 1]
            : tong(TOI, s * 0.74),
        { dinh: 0.5, day: 3.4 },
      ),
    );
    // khố da hai lớp
    const giu = ([a, b]) => [a, Math.min(b, DAT - 1)];
    const lac = Math.sin(x.pha * 2 * Math.PI) * 1.2;
    const [hx, hy] = hong;
    if (!nam)
      lop(v, (t) => {
        t.da(
          [
            [hx - 8, hy + 1],
            [hx + 9, hy + 1],
            [hx + 8, hy + 6.4],
            [hx + 4 + lac, hy + 12],
            [hx + 1, hy + 7.6],
            [hx - 3 + lac, hy + 10.6],
            [hx - 7, hy + 5.6],
          ].map(giu),
          (a, b) => tong(TOI, 0.72 - (b - hy) * 0.028 + Math.sin(a * 1.2) * 0.12),
        );
      });
    // đai vàng + mặt quỷ
    for (let w = -10; w <= 10; w += 0.5)
      for (let u = -9; u >= -12; u -= 0.6) {
        const [a, b] = T(u + 1, w).map(Math.round);
        if (v.dac(a, b) && b <= DAT) v.px(a, b, VANG[u > -9.6 ? 3 : u > -11 ? 2 : 1]);
      }
    const m = T(-9.4, 5).map(Math.round);
    if (!nam)
      lop(v, (t) => t.khoi([[...m, 3.4]], (a, b, s) => tong(VANG, s), { dinh: 0.4, day: 2.4 }));
    if (!nam)
      for (const [a, b] of [
        [-1, 0],
        [1, 0],
        [-1, 2],
        [0, 2],
        [1, 2],
      ])
        v.px(m[0] + a, m[1] + b, 0x3c0810);
  },
  trenDau(v, x, D, r) {
    const { p } = x;
    const g0 = -x.gocDau;
    const xep = (p.goc ?? 0) > 2.5 ? 0.66 : 1; // nằm ngửa thì sừng chúc xuống, không chĩa trời
    const ha = p.ham * 3.2;
    // hàm dưới bạnh, nhô ra trước
    if (p.ham > 0.2) v.da([D(0, 3), D(r * 1.05, 3), D(r * 0.95, 6 + ha), D(0, 6 + ha)], 0x30040c);
    lop(
      v,
      (t) =>
        t.khoi(
          [[...D(0.6, 5.4 + ha), 3.6, ...D(r * 0.74, 5.6 + ha), 3]],
          (a, b, s) => tong(DA, s * 0.84),
          { dinh: 0.4, day: 3 },
        ),
      { dam: 0.4 },
    );
    // gờ mày
    lop(v, (t) =>
      t.khoi(
        [[...D(r * 0.1, -2.6), 2.2, ...D(r * 0.86, -1.6), 1.8]],
        (a, b, s) => tong(DA, s * 0.96),
        {
          dinh: 0.4,
          day: 2,
        },
      ),
    );
    // hai sừng ngà cong lên
    for (const [a, l, w, e] of [
      [r * 0.5, 11, 2.6, 0.34],
      [-r * 0.5, 13, 3.2, -0.5],
    ]) {
      const o = D(a, -r * 0.66);
      const g = g0 - Math.PI / 2 + e - (1 - xep) * 1.5;
      const m = [o[0] + Math.cos(g) * l * 0.5, o[1] + Math.sin(g) * l * 0.5];
      lop(
        v,
        (t) =>
          t.khoi([[...o, w, ...m, w * 0.74]], (c, d, s) => tong(XUONG, s * 0.85), {
            dinh: 0.4,
            day: 2.4,
          }),
        { dam: 0.3 },
      );
      gai(v, DAT, m, g - e * 0.9, l * 0.62, w * 0.8, XUONG);
    }
    // tai nhọn
    gai(v, DAT, D(-r * 0.5, 0.6), g0 + Math.PI + 0.3, 6.4, 1.8, [DA[1], DA[2], DA[3], DA[4]]);
  },
  cam(v, x, k, id) {
    const { p } = x;
    const giu = giuKhung(v, DAT);
    const roi = id === "chet" && k > 1;
    const g = roi ? [0, 0, 1.2, 1.5, 1.57, 1.57][k] : (p.gay ?? 0.74);
    const o = roi ? [48, DAT - [0, 0, 14, 7, 3, 3][k]] : x.chan[0].ban;
    const [ux, uy] = [Math.sin(g), -Math.cos(g)];
    // chuỳ gai: cán bọc da, đầu sắt tám gai
    const C = [o[0] + ux * 20, o[1] + uy * 20];
    C[0] = Math.max(11, Math.min(v.w - 12, C[0]));
    C[1] = Math.max(11, Math.min(DAT - 5.6, C[1]));
    const A = giu([o[0] - ux * 7, o[1] - uy * 7]);
    lop(
      v,
      (t) =>
        t.khoi(
          [[...A, 1.5, ...C, 1.6]],
          (a, b, s) => tong(XUONG.slice(0, 2).concat(TOI[3]).reverse(), s),
          { dinh: 0.3, day: 1.6 },
        ),
      { dam: 0.3 },
    );
    for (let i = 0; i < 8; i++) {
      const h = g + (i * Math.PI) / 4 + 0.3;
      gai(v, DAT, [C[0] + Math.cos(h) * 4.4, C[1] + Math.sin(h) * 4.4], h, 5, 1.7, SAT.slice(2));
    }
    lop(v, (t) => t.khoi([[...C, 5.8]], (a, b, s) => tong(SAT, s * 0.86), { dinh: 0.6, day: 4 }));
    v.px(C[0] - 1, C[1] - 2, SAT[5]);
    // nắm tay
    if (!roi)
      lop(v, (t) =>
        t.khoi(
          [[...o, 4]],
          (a, b, s) => tong(DA, s * 0.95 - (Math.floor(a - o[0] + 9) % 3 === 0 ? 0.14 : 0)),
          {
            dinh: 0.4,
            day: 2.8,
          },
        ),
      );
    // bao cổ tay sắt
    if (!roi) {
      const c = x.chan[0];
      const h = Math.atan2(c.ban[1] - c.gap[1], c.ban[0] - c.gap[0]);
      const q = [c.ban[0] - Math.cos(h) * 5, c.ban[1] - Math.sin(h) * 5];
      lop(v, (t) =>
        t.khoi([[...q, 4.2]], (a, b, s) => tong(TOI, s * 0.95), { dinh: 0.4, day: 2.4 }),
      );
    }
    // giáp vai: bát sắt đen viền vàng, ba gai xương
    const [a, b0] = x.chan[0].goc;
    const b = Math.min(b0, DAT - 9);
    const nam = (p.goc ?? 0) > 2;
    for (const [e, l] of [
      [-2.5, 8],
      [-1.9, 11],
      [-1.25, 8],
    ])
      gai(
        v,
        DAT,
        [a - 1 + Math.cos(e) * 5, b - 1 + Math.sin(e) * 5],
        e,
        nam ? l * 0.6 : l,
        2.5,
        XUONG,
      );
    lop(v, (t) =>
      t.khoi(
        [[a - 1, b - 0.6, 7.6]],
        (m, n, s, f) =>
          f < 1.1 ? VANG[s > 0.5 ? 2 : 1] : f > 3.2 && f < 4.2 ? TOI[0] : tong(TOI, s * 1.05),
        { dinh: 1, day: 7.6 },
      ),
    );
    x.chuy = C;
  },
  sau(v, x, D, k, id) {
    const { p } = x;
    const { so: r } = SO.r;
    // mắt lửa dưới gờ mày
    if (p.mat)
      for (const e of [r * 0.2, r * 0.72]) {
        const [a, b] = D(e, 0.6).map(Math.floor);
        v.px(a, b, 0xfff8c0);
        v.px(a + 1, b, 0xffc030);
        v.px(a, b + 1, 0xf07818);
        v.phu(a - 1, b - 1, 0xffc030, 0.6);
      }
    else v.net([D(r * 0.1, 0.8), D(r * 0.8, 1.2)], DA[0]);
    // nanh: hai nanh dưới trồi lên, răng trên khi há
    const ha = p.ham * 3.2;
    for (const e of [r * 0.24, r * 0.8]) {
      const [a, b] = D(e, 4.2 + ha);
      v.da([D(e - 1.1, 5 + ha), D(e + 1.1, 5 + ha), [a, b - 4]], XUONG[3]);
    }
    if (p.ham > 0.35)
      for (const e of [0.05, 0.42, 0.66])
        v.da([D(r * e, 3), D(r * e + 1.8, 3), D(r * e + 0.9, 5.4)], XUONG[2]);
    else v.net([D(0.6, 4.4), D(r * 0.95, 4.2)], DA[0]);
    if (p.nen) {
      // đất nứt toé máu quanh đầu chuỳ
      const [cx] = x.chuy;
      const cao = [0, 1, 0.75, 0.3][p.nen];
      for (const [a, l, g] of [
        [-15, 12, -2],
        [-9, 18, -1.8],
        [9, 18, -1.3],
        [13, 11, -1.05],
      ])
        if (cx + a < v.w - 3)
          gai(v, DAT, [cx + a, DAT], g, l * cao, 2.6, [MAU[1], MAU[2], MAU[3], MAU[4]]);
      for (let i = 0; i < 20; i++) {
        const g = -Math.PI * bam(i, 114);
        const l = [0, 14, 21, 24][p.nen] * (0.5 + 0.6 * bam(i, 115));
        const [a, b] = [cx + Math.cos(g) * l, DAT - 3 + Math.sin(g) * l * 1.1];
        if (a < 3 || a > v.w - 4 || b < 3) continue;
        v.phu(a, b, MAU[3], 1 - p.nen * 0.18);
        v.phu(a, b + 1, MAU[2], 0.9 - p.nen * 0.18);
      }
    }
    if (p.tri > 1 && p.tri < 5) {
      // quầng gầm quanh đầu chuỳ giơ cao
      const [cx, cy] = x.chuy;
      for (let b = -13; b <= 13; b++)
        for (let a = -13; a <= 13; a++) {
          const d = Math.hypot(a, b);
          if (d < 9 || d > 12.4 || (Math.floor(Math.atan2(b, a) * 4 + k * 2) & 1) === 0) continue;
          const [m, n] = [cx + a, cy + b];
          if (m > 2 && m < v.w - 3 && n > 2) v.phu(m, n, MAU[3], 0.75 * (1 - (d - 9) / 4));
        }
    }
    if (id === "chet" && k > 2)
      for (let i = -k * 4; i <= k * 4; i++) v.phu(x.vai[0] + 8 + i, DAT + 0.6, MAU[1], 0.8);
  },
};

export const HUYET_MA_HO_PHAP = {
  ma: "T-09",
  the: { ...theMoi("T-09", "Huyết Ma Hộ Pháp", 88, 80), nhom: "T" },
  w: 88,
  h: 80,
  rieng: "Huyết trì",
  chu_thich:
    "Huyết Ma Hộ Pháp 88x80, 39 khung: thở, đi, chạy, nện chuỳ dựng gai máu, trúng đòn, chết ngã, giơ chuỳ gầm gọi bàn tay máu từ vũng; ma tướng da đỏ sừng ngà, giáp vai gai xương, chuỳ sắt",
  ngay: "2026-12-24",
  soDo: SO,
  xuong: (id, k) => xuongVien(id, k, SO),
  ve: (id, k) => veNguoi(VE, id, k),
};
