// Hắc Giao (T-02), 80x72: TRÙM giao đen vực sâu, cổ cao, vây lưng căng như buồm có nan, sừng hươu bạc, đuôi xoè quạt, đốm lân quang chạy dọc sườn.
// Đánh: vươn cổ táp, bọt nước bắn. Động tác riêng: VỰC XOÁY, trụ chân gầm, nước cuộn thành vành quanh mình rồi nổ.
import { bam, tong, Tranh } from "../so-sanh-opus-56/net.mjs";
import { lop } from "./bon-chan.mjs";
import { bongGiao, veChanGiao, veDauGiao, veMatGiao, xuongGiao } from "./xuong-giao.mjs";
import { chanGai, toThan } from "./xuong-ran.mjs";

const W = 80;
const H = 72;
const DEN = [0x04060e, 0x0a101c, 0x121c2c, 0x1c2c40, 0x2c4458, 0x486a7e, 0x84acb8];
const BUNG = [0x2c4450, 0x54747c, 0x8cacac, 0xc4dcd4];
const VAY = [0x0c3444, 0x145c70, 0x1c8c9c, 0x4cc4c8, 0xa8f0e8];
const BAC = [0x5c6474, 0x98a0b0, 0xd0d8e0, 0xffffff];
const NUOC = [0x143c64, 0x20689c, 0x40a0d0, 0x98dcf0, 0xffffff];

const SO_DO = {
  rong: W,
  co_the: 1.35,
  dat: 65,
  hong: [24.4, 48.6],
  vai: [43.4, 46.4],
  dui: [9, 8.4],
  tay: [9, 8.6],
  co: [22, 1.12],
  ban: [3, 2.8],
  chan: [45.8, 22.8, 50.4, 27.4],
  saiDi: 11.4,
  saiChay: 17,
  nhac: 4,
  uon: 1.8,
  haToiDa: 10.4,
  dauSan: 56,
  coCong: 1.25,
  duoi: { dai: [6, 5.8, 5.4, 5, 4.6, 4.2], goc: 0.02, cong: 0.27, song: 0.2 },
  r: { chot: 1.5, hong: 6.8, bung: 7.6, vai: 7.4, co: 4.7 },
  // rụt cổ chữ S -> dồn sau -> phóng -> táp sập xuống -> ghì -> thu
  danh: (k, chan) =>
    [
      { x: -1.6, y: 1, nghieng: 0.04, co_: 0.24, dau: -0.1, duoi: 0.1, chan: chan([0, 0, 0, 0]) },
      {
        x: -4,
        y: 2.4,
        nghieng: 0.1,
        co_: 0.44,
        dau: -0.2,
        ham: 0.5,
        vay: 1.2,
        duoi: 0.3,
        chan: chan([0, 0.6, 0, 0.6]),
      },
      {
        x: -1.6,
        y: -0.4,
        nghieng: 0.02,
        co_: -0.4,
        dau: 0.12,
        ham: 1,
        vay: 1.25,
        duoi: 0.36,
        chan: chan([5, -2, 3, -1], [5, 0, 3, 0], [-0.5, 0.3, -0.4, 0.2]),
      },
      {
        x: -3,
        y: 1.4,
        nghieng: -0.08,
        co_: -0.74,
        dau: -0.06,
        ham: 0.15,
        vay: 1.1,
        duoi: 0.3,
        chan: chan([5, -3, 3, -2]),
      },
      {
        x: -2,
        y: 1.8,
        nghieng: -0.05,
        co_: -0.5,
        dau: 0,
        ham: 0.45,
        chan: chan([4, -2, 2.4, -1.4]),
      },
      { x: 0, y: 0.8, co_: -0.14, chan: chan([1.4, -0.6, 0.8, -0.4]) },
    ][k],
  // hạ mình tụ nước -> vành nước dâng -> gầm, vành siết -> xoáy cao nhất -> nổ -> rút
  rieng: (k, chan) =>
    [
      { y: 2, co_: -0.2, dau: -0.1, vay: 0.8, xoay: 0.25, chan: chan([1, -1, 1, -1]) },
      { y: 3, co_: -0.04, dau: 0, vay: 1, xoay: 0.55, chan: chan([1.6, -1.6, 1.6, -1.6]) },
      {
        y: 2,
        nghieng: 0.05,
        co_: 0.16,
        dau: 0.26,
        ham: 0.8,
        vay: 1.25,
        xoay: 0.85,
        chan: chan([1.6, -1.6, 1.6, -1.6]),
      },
      {
        y: 1.4,
        nghieng: 0.08,
        co_: 0.2,
        dau: 0.36,
        ham: 1,
        vay: 1.4,
        xoay: 1,
        chan: chan([1.6, -1.6, 1.6, -1.6]),
      },
      {
        y: 2.6,
        co_: -0.12,
        dau: 0.05,
        ham: 0.7,
        vay: 1.3,
        no: 1,
        chan: chan([1.6, -1.6, 1.6, -1.6]),
      },
      { y: 1, co_: -0.06, vay: 0.9, no: 2, chan: chan([0.8, -0.8, 0.8, -0.8]) },
    ][k],
};
const DO_VAY = { tho: 0.9, di: 0.8, chay: 0.55, danh: 0.9, trung: 0.6, chet: 0.7, rieng: 1 };

const trongKhung = ([a, b]) => [
  Math.max(2, Math.min(W - 3, a)),
  Math.max(2, Math.min(SO_DO.dat + 0.6, b)),
];

/** Nửa xoáy nước quanh thân: `truoc` = nửa gần mắt. Mỗi tầng ba dải nước đầu dày đuôi mảnh đuổi nhau trên elip, tầng cao hẹp dần. */
function veXoay(v, muc, k, truoc) {
  for (const [tang, cao, co] of [
    [0, 0, 1],
    [1, 10, 0.9],
    [2, 20, 0.76],
  ]) {
    const m = Math.max(0, Math.min(1, muc * 3 - tang * 0.75));
    if (m <= 0) continue;
    for (let i = 0; i < 420; i++) {
      const g = (i / 420) * 2 * Math.PI;
      if (Math.sin(g) >= 0 !== truoc) continue;
      const f = (((i / 420 - k * 0.11 + tang * 0.13) * 3) % 3) + 3;
      // dày dần tới đầu dải; nửa trước của hai tầng trên chỉ là sợi nước mảnh để không che thân
      const day = (truoc && tang ? 2.2 : truoc ? 4.4 : 6.4) * m * (f % 1) ** 1.6 * co;
      if (day < 0.5) continue;
      const x = Math.round(38 + Math.cos(g) * 35.5 * co);
      const y = SO_DO.dat - 6 - cao + Math.sin(g) * 6.6 * co - day / 2 - (f % 1) * 2.4;
      for (let q = 0; q < day; q++) {
        const b = Math.round(y + q);
        if (x < 2 || x > W - 3 || b < 2 || b > SO_DO.dat + 1) continue;
        v.phu(x, b, q < 1 ? NUOC[4] : NUOC[q < 2.2 ? 3 : q < 4 ? 2 : 1], truoc ? 0.94 : 0.85);
      }
    }
  }
}

function ve(id, k) {
  const v = new Tranh(W, H);
  const x = xuongGiao(id, k, SO_DO);
  const { p, chan, diem, t } = x;
  const chet = id === "chet" ? x.k : 0;
  const cang = (p.vay ?? DO_VAY[id]) * (chet > 2 ? 0.45 : 1);
  const CH = { R: DEN, vuot: [0x5c6474, 0xb8c4cc, 0xffffff], r: 3.5 };
  veChanGiao(v, chan[2], { ...CH, truoc: true, toi: 0.2 });
  veChanGiao(v, chan[3], { ...CH, truoc: false, toi: 0.2 });
  const chu = toThan(v, x, ({ s, dai, ngang, sang, nz }) => {
    if (ngang > 0.46)
      return tong(BUNG, sang * 0.85 + 0.14 - (Math.round(dai) % 4 === 0 ? 0.26 : 0));
    // đốm lân quang: một hàng giọt sáng dọc sườn, sáng dần theo nhịp thở
    const o = ((((dai % 8) + 8) % 8) - 4) / 2;
    const w = (ngang - 0.14) / 0.24;
    const giot = o * o + w * w;
    if (s > 0.12 && s < 0.94 && chet < 4) {
      const nhip = 0.5 + 0.5 * Math.sin((t - dai / 60) * 2 * Math.PI);
      if (giot < 0.45) return VAY[3 + (nhip > 0.6 ? 1 : 0)];
      if (giot < 1.2) return VAY[1];
    }
    const hang = Math.floor((ngang + 1) * 4);
    const e = (((dai + (hang % 2) * 1.8) % 3.6) + 3.6) % 3.6;
    return tong(DEN, sang * 0.94 + 0.04 - (e < 1 ? 0.1 : 0) + (e > 2.6 && nz > 0.7 ? 0.05 : 0));
  });

  // vây lưng: màng căng giữa các nan, cao nhất trên vai; mép màng võng giữa hai nan
  const dai = diem.at(-1).dai;
  const nan = [];
  for (let d = dai * 0.2; d < dai - 6; d += 5) {
    const g = chanGai(v, x, chu, d);
    if (!g) {
      nan.push(null);
      continue;
    }
    const f = (d / dai - 0.2) / 0.75;
    const cao = (3.6 + 14 * Math.sin(Math.PI * Math.min(1, f * 0.9 + 0.12)) ** 1.2) * cang;
    const nga = 0.7 + (1.3 - cang) * 0.9 + 0.12 * Math.sin((t - f) * 2 * Math.PI);
    const l = Math.hypot(1, nga);
    const h = [(g.u[0] - g.t[0] * nga) / l, (g.u[1] - g.t[1] * nga) / l];
    nan.push({ g: [g.x, g.y + 0.8], d: trongKhung([g.x + h[0] * cao, g.y + h[1] * cao]) });
  }
  for (let i = 0; i + 1 < nan.length; i++) {
    const [a, b] = [nan[i], nan[i + 1]];
    if (!a || !b || Math.hypot(a.g[0] - b.g[0], a.g[1] - b.g[1]) > 9) continue;
    const giua = [
      (a.d[0] + b.d[0]) * 0.5 * 0.72 + (a.g[0] + b.g[0]) * 0.5 * 0.28,
      (a.d[1] + b.d[1]) * 0.5 * 0.72 + (a.g[1] + b.g[1]) * 0.5 * 0.28,
    ];
    const cao = Math.hypot(b.d[0] - b.g[0], b.d[1] - b.g[1]) || 1;
    v.da([a.g, a.d, giua, b.d, b.g], (X, Y) => {
      const q = Math.hypot(X + 0.5 - (a.g[0] + b.g[0]) / 2, Y + 0.5 - (a.g[1] + b.g[1]) / 2) / cao;
      return VAY[q > 0.72 ? 3 : q > 0.38 ? 2 : 1];
    });
  }
  for (const n of nan) if (n) v.net([n.g, n.d], (i, q) => VAY[q > 0.7 ? 4 : 0]);

  // đuôi xoè quạt ba thuỳ
  {
    const q = diem[1];
    const g0 = Math.atan2(-q.t[1], -q.t[0]);
    const lay = chet > 2 ? 0 : 0.16 * Math.sin(t * 2 * Math.PI);
    for (const [e, l] of [
      [0.85, 9],
      [-0.85, 9],
      [0, 11],
    ]) {
      const g = g0 + e + lay;
      const N = (r, w) =>
        trongKhung([
          q.x + Math.cos(g) * r - Math.sin(g) * w,
          q.y + Math.sin(g) * r + Math.cos(g) * w,
        ]);
      v.da(
        [N(0, -1.4), N(l * 0.6, -2.8), N(l, 0), N(l * 0.6, 2.8), N(0, 1.4)],
        (X, Y) => VAY[Math.hypot(X - q.x, Y - q.y) > l * 0.62 ? 3 : 2],
      );
      v.net([N(0, 0), N(l - 1, 0)], VAY[0]);
    }
  }
  veChanGiao(v, chan[1], { ...CH, truoc: false });
  veChanGiao(v, chan[0], { ...CH, truoc: true });
  // vây khuỷu: màng nhỏ sau ống chân
  for (const c of [chan[1], chan[0]]) {
    const y = Math.min(c.gap[1], SO_DO.dat - 5);
    v.da(
      [[c.gap[0] - 1, y - 1.6], trongKhung([c.gap[0] - 7, y - 3.4]), [c.gap[0] - 1, y + 2.4]],
      VAY[2],
    );
    v.px(...trongKhung([c.gap[0] - 6, y - 3]).map(Math.floor), VAY[4]);
  }

  const u = 5.9;
  // sừng hươu bạc: thân cong ra sau, một nhánh dựng; chết thì ngả sát gáy
  const sung = (D, dx, mo) => {
    const c = mo ? -0.35 : 0;
    const doan = (q) =>
      q
        .map(([a, b, r]) => [...trongKhung(D(a + dx, chet > 2 ? -4 + (b + 4) * 0.7 : b)), r])
        .reduce((o, m, i, all) => {
          if (i) o.push([...all[i - 1], ...m]);
          return o;
        }, []);
    lop(
      v,
      (m) =>
        m.khoi(
          [
            ...doan([
              [0, -4, 1.4],
              [-4, -7.4, 1.2],
              [-9, -8.6, 0.95],
              [-13.4, -12.4, 0.6],
            ]),
            ...doan([
              [-4, -7.4, 0.95],
              [-3.4, -13, 0.6],
            ]),
          ],
          (a, b, s) => tong(BAC, s * 0.95 + 0.08 + c),
          { dinh: 0.3, day: 1.8 },
        ),
      { dam: 0.25 },
    );
  };
  const D = veDauGiao(v, x, {
    R: DEN,
    BUNG,
    u,
    mom: 0.9,
    sau: (_, D) => {
      sung(D, 2.8, true);
      // vây má: ba nan xoè sau hàm
      const xoe = 0.5 + cang * 0.5;
      const G = [
        [-8, -6],
        [-11.5, -1],
        [-9, 4.6],
      ].map(([a, b]) => trongKhung(D(a * xoe - 1, b)));
      v.da([D(-1, -4), G[0], D(-6, -2.6), G[1], D(-5.6, 2), G[2], D(-1, 4.4)], VAY[2]);
      for (const g of G) v.net([D(-1, 0), g], VAY[4]);
    },
    truoc: (_, D) => sung(D, -1, false),
  });
  v.vien(0x03060c, { sang: 0.8, khuat: 0.94 });
  veMatGiao(v, x, D, {
    R: DEN,
    u,
    mom: 0.9,
    mat: [0x2cb4bc, 0xe8fffc, 0x0c3444],
    rau: { dai: chet > 2 ? 6 : 12, mau: [VAY[4], VAY[2]] },
    dat: SO_DO.dat,
  });
  if (p.mat)
    for (const [a, b, c] of [
      [0.34, -0.16, 0x2cb4bc],
      [0.52, -0.16, 0xe8fffc],
      [0.7, -0.14, 0xe8fffc],
      [0.86, -0.08, 0x0c3444],
      [0.6, 0.04, 0x4cc4c8],
    ])
      v.px(...D(a * u, b * u).map(Math.floor), c);
  if (p.ham < 0.25) for (const a of [4, 9]) v.px(...D(a, 0.74 * u).map(Math.floor), 0xffffff);

  if (p.xoay) {
    // nửa sau chỉ hiện ở chỗ trống (sau lưng), nửa trước đè lên thân
    const sau = new Tranh(W, H);
    veXoay(sau, p.xoay, k, false);
    for (let b = 0; b < H; b++)
      for (let a = 0; a < W; a++)
        if (sau.s.alpha(a, b) && !v.dac(a, b)) v.s.set(a, b, sau.s.rgb(a, b), sau.s.alpha(a, b));
    veXoay(v, p.xoay, k, true);
  }
  if (p.no) {
    // nổ: các ngọn nước nhọn dựng quanh chân, khung sau rã thành giọt
    if (p.no === 1)
      for (const [i, c] of [6, 15, 25, 36, 47, 58, 68, 74].entries()) {
        const cao = 10 + bam(i, 41) * 9 + Math.abs(c - 38) * 0.3;
        const nga = (c - 38) * 0.1;
        for (const [r, m] of [
          [4.6, 1],
          [3, 2],
          [1.4, 3],
        ])
          v.da(
            [
              trongKhung([c - r, SO_DO.dat + 1]),
              trongKhung([c + nga, SO_DO.dat - cao * (r / 4.6) ** 0.25]),
              trongKhung([c + r, SO_DO.dat + 1]),
            ],
            NUOC[m],
          );
        v.px(...trongKhung([c + nga, SO_DO.dat - cao]).map(Math.floor), NUOC[4]);
      }
    for (let i = 0; i < 30; i++) {
      const g = Math.PI * (1 + bam(i, 44));
      const l = 20 + bam(i, 42) * (p.no === 1 ? 14 : 18);
      const [a, b] = [38 + Math.cos(g) * l * 1.1, SO_DO.dat - 6 + Math.sin(g) * l];
      if (a > 2 && a < W - 4 && b > 3 && !v.dac(Math.round(a), Math.round(b))) {
        v.phu(a, b, NUOC[3 + (i % 2)], 0.95);
        v.phu(a, b + 1, NUOC[2], 0.9);
      }
    }
    for (let a = 4; a < W - 4; a++)
      if (bam(a >> 1, k, 43) < (p.no === 1 ? 0.9 : 0.5)) v.phu(a, SO_DO.dat + 1, NUOC[3], 0.8);
  }
  if (id === "danh" && (x.k === 3 || x.k === 4)) {
    const [a, b] = D(2.2 * u, 0.8 * u);
    for (let i = 0; i < 16; i++) {
      const g = -Math.PI * (0.05 + 1.1 * bam(i, 45));
      const l = (x.k === 3 ? 4 : 8) + bam(i, 46) * 5;
      const [m, n] = [a + Math.cos(g) * l, b + Math.sin(g) * l];
      if (m > 2 && m < W - 3 && n > 2 && n <= SO_DO.dat) {
        v.px(m, n, NUOC[3 + (i % 2)]);
        if (i % 3 === 0 && m < W - 4) v.px(m + 1, n, NUOC[2]);
      }
    }
  }
  if (chet < 3)
    for (let i = 0; i < 6; i++) {
      // nước nhỏ giọt từ bụng, vây
      const f = (t + bam(i, 47)) % 1;
      const [a, b] = [16 + i * 7, 50 + f * 14];
      if (!v.dac(Math.round(a), Math.round(b))) v.phu(a, b, NUOC[3], 0.85 * (1 - f * 0.6));
    }
  bongGiao(v, x, SO_DO.dat, 7);
  return v.s;
}
export const HAC_GIAO = {
  ma: "T-02",
  w: W,
  h: H,
  rieng: "Vực xoáy",
  chu_thich:
    "Hắc Giao 80x72, 39 khung: thở, bò uốn lưng, chạy, vươn cổ táp, trúng đòn, chết gục, gầm gọi vực xoáy quanh mình rồi nổ; vây lưng căng buồm, sừng hươu bạc, đốm lân quang, đuôi quạt",
  ngay: "2026-12-24",
  soDo: SO_DO,
  xuong: (id, k) => xuongGiao(id, k, SO_DO),
  ve,
};
