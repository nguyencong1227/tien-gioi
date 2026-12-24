// Huyền Băng Giao (Q-29), 66x50: giao trưởng thành thân lam huyền, dài và thấp, lưng mọc một hàng TINH THỂ BĂNG cao dần về cổ, sừng pha lê chẻ nhánh, mắt trắng lạnh, đuôi kết thành mũi thương băng.
// Đánh: lao tới bổ cả đầu sừng. Động tác riêng: BĂNG TRỤ, giậm chân cho một hàng trụ băng trồi lên trước mặt rồi vỡ.
import { bam, tong, Tranh } from "../so-sanh-opus-56/net.mjs";
import { bongGiao, veChanGiao, veDauGiao, veMatGiao, xuongGiao } from "./xuong-giao.mjs";
import { chanGai, toThan } from "./xuong-ran.mjs";

const W = 66;
const H = 50;
const LAM = [0x0a1034, 0x141e58, 0x203080, 0x3048a8, 0x4c6ccc, 0x7e9ce8, 0xbcd0fa];
const BUNG = [0x3c4c88, 0x6c80b8, 0x9cb2dc, 0xd4e2f8];
const BANG = [0x4c8cc8, 0x8cc8f0, 0xccf0ff, 0xffffff];

const SO_DO = {
  rong: W,
  co_the: 1.05,
  dat: 44,
  hong: [24, 34],
  vai: [38.6, 33],
  dui: [5.6, 5],
  tay: [5.2, 4.8],
  co: [13, 0.86],
  ban: [2.2, 2],
  chan: [39.8, 22.6, 43, 25.8],
  saiDi: 8.4,
  saiChay: 13,
  nhac: 2.8,
  uon: 1.6,
  haToiDa: 6.4,
  dauSan: 37.4,
  coCong: 1.05,
  duoi: { dai: [5, 4.8, 4.4, 4, 3.6, 3.2], goc: -0.16, cong: 0.24, song: 0.2 },
  r: { chot: 1.1, hong: 4.6, bung: 4.9, vai: 4.9, co: 3.2 },
  rieng: (k, chan) =>
    [
      { x: -1, y: 0.6, co_: 0.1, chan: chan([0, 0, 0, 0]) },
      {
        x: -2.6,
        y: 0,
        nghieng: 0.24,
        co_: 0.16,
        dau: 0.1,
        duoi: 0.2,
        chan: chan([0, 0.4, 1, 0.4], [6, 0, 4.4, 0], [-0.6, 0, -0.5, 0]),
      },
      {
        x: -2.4,
        y: -0.4,
        nghieng: 0.3,
        co_: 0.2,
        dau: 0.2,
        ham: 0.8,
        duoi: 0.3,
        chan: chan([1, 0.4, 1.6, 0.4], [7.4, 0, 5.4, 0], [-0.7, 0, -0.5, 0]),
      },
      {
        x: -2,
        y: 2,
        nghieng: -0.08,
        co_: -0.1,
        dau: -0.1,
        ham: 0.4,
        tru: 1,
        chan: chan([0, 0, 0, 0]),
      },
      {
        x: -2,
        y: 1.8,
        nghieng: -0.06,
        co_: -0.04,
        dau: 0,
        ham: 0.6,
        tru: 2,
        chan: chan([0, 0, 0, 0]),
      },
      { x: -1, y: 0.8, co_: 0, tru: 3, chan: chan([0, 0, 0, 0]) },
    ][k],
};
/** Một tinh thể: gốc (x, y), hướng (ux, uy), cao, nửa rộng; mặt trái sáng, mặt phải tối, sống trắng. */
function veTinhThe(v, [x, y], [ux, uy], cao, rong) {
  const giu = ([a, b]) => [
    Math.max(2, Math.min(W - 3, a)),
    Math.max(2, Math.min(SO_DO.dat + 0.6, b)),
  ];
  const chop = giu([x + ux * cao, y + uy * cao]);
  const [px, py] = [-uy * rong, ux * rong];
  const [a, b] = [giu([x - px, y - py]), giu([x + px, y + py])];
  const giua = giu([x + ux * cao * 0.1, y + uy * cao * 0.1]);
  const [trai, phai] = a[0] < b[0] ? [a, b] : [b, a];
  v.da([trai, chop, giua], BANG[2]);
  v.da([giua, chop, phai], BANG[0]);
  v.net([giua, chop], BANG[1]);
  v.px(chop[0], chop[1], BANG[3]);
}

function ve(id, k) {
  const v = new Tranh(W, H);
  const x = xuongGiao(id, k, SO_DO);
  const { p, chan, diem, t, sVai } = x;
  const chet = id === "chet" ? x.k : 0;
  const CH = { R: LAM, vuot: [0x5c84b0, 0xacdcf8, 0xffffff], r: 2.3 };
  veChanGiao(v, chan[2], { ...CH, truoc: true, toi: 0.24 });
  veChanGiao(v, chan[3], { ...CH, truoc: false, toi: 0.24 });
  const chu = toThan(v, x, ({ dai, ngang, sang, nz }) => {
    if (ngang > 0.5) return tong(BUNG, sang * 0.8 + 0.2 - (Math.round(dai) % 4 === 0 ? 0.24 : 0));
    const hang = Math.floor((ngang + 1) * 3.4);
    const o = (((dai + (hang % 2) * 1.7) % 3.4) + 3.4) % 3.4;
    // vân băng: vệt sáng gãy khúc chạy chéo thân, thưa
    const van = Math.abs(((dai * 0.5 + ngang * 4 + Math.sin(dai * 0.9)) % 7) - 3) < 0.35;
    if (van && ngang < 0.3 && nz > 0.35) return BANG[0];
    return tong(LAM, sang * 0.9 + 0.03 - (o < 0.95 ? 0.13 : 0) + (o > 2.5 && nz > 0.7 ? 0.08 : 0));
  });
  // tinh thể dọc lưng, cao nhất ở vai; chết thì gãy còn gốc
  const co = chet > 2 ? 0.45 : 1;
  const dai = diem.at(-1).dai;
  for (let d = 6, i = 0; d < dai - 3; d += 4.6, i++) {
    const g = chanGai(v, x, chu, d);
    if (!g) continue;
    const gan = Math.max(0, 1 - Math.abs(g.s - sVai) / 0.62);
    const cao = (2.6 + 6.4 * gan ** 1.3) * co * (i % 2 ? 0.72 : 1);
    const nga = 0.45;
    const l = Math.hypot(g.u[0] - g.t[0] * nga, g.u[1] - g.t[1] * nga);
    veTinhThe(
      v,
      [g.x, g.y + 0.6],
      [(g.u[0] - g.t[0] * nga) / l, (g.u[1] - g.t[1] * nga) / l],
      cao + 1.4,
      1.2 + gan * 0.9,
    );
  }
  // mũi thương băng ở chót đuôi
  {
    const q = diem[0];
    veTinhThe(v, [q.x + q.t[0], q.y + q.t[1]], [-q.t[0], -q.t[1]], 7, 2.2);
    veTinhThe(
      v,
      [q.x + q.t[0] * 2, q.y + q.t[1] * 2],
      [-q.t[0] * 0.5 - q.t[1] * 0.8, -0.8],
      4,
      1.2,
    );
  }
  veChanGiao(v, chan[1], { ...CH, truoc: false });
  veChanGiao(v, chan[0], { ...CH, truoc: true });
  const u = 4.3;
  // sừng pha lê: thân chính vút ra sau, một nhánh dựng
  const sung = (D, dx, mo) => {
    const w = (pts, c) =>
      v.da(
        pts.map(([a, b]) => D(a + dx, b)).map(([a, b]) => [Math.max(2, a), Math.max(2, b)]),
        c,
      );
    w(
      [
        [-1, -3],
        [-5.4, -8.4],
        [-9.4, -9.6],
        [-4.4, -5.6],
        [1.4, -3.4],
      ],
      BANG[mo ? 0 : 1],
    );
    w(
      [
        [-3.4, -5.6],
        [-3.4, -11],
        [-1.6, -5.4],
      ],
      BANG[mo ? 0 : 2],
    );
    if (!mo) v.net([D(dx + 0.4, -3.6), D(dx - 4.8, -7.6)], BANG[3]);
  };
  const D = veDauGiao(v, x, {
    R: LAM,
    BUNG,
    u,
    sau: (_, D) => sung(D, 2.2, true),
    truoc: (_, D) => {
      sung(D, -0.6, false);
      // gai băng ở má
      for (const [b, l] of [
        [0.2, 5],
        [2.2, 4],
      ])
        v.da([D(-1.6, b - 1), D(-2 - l, b + 0.6), D(-1.6, b + 1)], BANG[1]);
    },
  });
  v.vien(0x050818, { sang: 0.74, khuat: 0.92 });
  veMatGiao(v, x, D, {
    R: LAM,
    u,
    mat: [0x9ce4ff, 0xffffff, 0xffffff],
    rau: { dai: 8, mau: [BANG[2], BANG[0]] },
    dat: SO_DO.dat,
  });
  if (p.tru) {
    // ba trụ băng trồi trước mặt, gần thấp xa cao; khung cuối vỡ thành mảnh
    for (const [i, a] of [50, 56, 61].entries()) {
      const cao = [0, [9, 5, 3], [10, 15, 11], [3, 4, 3]][p.tru][i];
      veTinhThe(v, [a, SO_DO.dat + 0.6], [i === 2 ? 0.14 : -0.08, -0.99], cao, 2.6);
      veTinhThe(v, [a - 2.4, SO_DO.dat + 0.6], [-0.4, -0.9], cao * 0.5, 1.4);
    }
    if (p.tru === 3)
      for (let i = 0; i < 12; i++) {
        const [a, b] = [46 + bam(i, 21) * 17, SO_DO.dat - 4 - bam(i, 22) * 15];
        v.px(a, b, BANG[1 + (i % 3)]);
        if (i % 2) v.px(a + 1, b, BANG[0]);
      }
  }
  if (id === "danh" && (x.k === 3 || x.k === 4)) {
    const [a, b] = D(1.8 * u, 0.8 * u);
    for (let i = 0; i < 8; i++) {
      const g = bam(i, 23) * 2 * Math.PI;
      const l = (x.k === 3 ? 3 : 6) + bam(i, 24) * 3;
      const [m, n] = [a + Math.cos(g) * l, b + Math.sin(g) * l];
      if (m > 2 && m < W - 3 && n > 2 && n <= SO_DO.dat) v.px(m, n, BANG[2 + (i % 2)]);
    }
  }
  if (chet < 3)
    for (let i = 0; i < 5; i++) {
      // bụi băng lấp lánh rơi quanh thân
      const f = (t + i / 5) % 1;
      const [a, b] = [10 + i * 9 - f * 3, 22 + f * 20];
      if (!v.dac(Math.round(a), Math.round(b))) v.phu(a, b, BANG[3], 0.8 * (1 - f));
    }
  bongGiao(v, x, SO_DO.dat);
  return v.s;
}
export const HUYEN_BANG_GIAO = {
  ma: "Q-29",
  w: W,
  h: H,
  rieng: "Băng trụ",
  chu_thich:
    "Huyền Băng Giao 66x50, 39 khung: thở, bò uốn lưng, chạy, lao bổ sừng, trúng đòn, chết gục gãy băng, chồm giậm chân cho trụ băng trồi lên; tinh thể băng dọc lưng, sừng pha lê chẻ nhánh",
  ngay: "2026-12-24",
  soDo: SO_DO,
  xuong: (id, k) => xuongGiao(id, k, SO_DO),
  ve,
};
