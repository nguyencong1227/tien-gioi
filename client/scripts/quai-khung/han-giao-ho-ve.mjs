// Hàn Giao Hộ Vệ (Q-30), 72x56: giao già canh cửa thuỷ phủ, mình dày như thùng, lưng lợp TẤM GIÁP xương phủ rêu, giáp gối, chuỳ gai ở đuôi, một sừng gãy, sẹo dài qua mắt.
// Đánh: hạ đầu húc tới rồi hất sừng. Động tác riêng: DỰNG GIÁP, trụ bốn chân, các tấm giáp bật lên lộ khe sáng lam rồi sập xuống.
import { bam, tong, tron, Tranh } from "../so-sanh-opus-56/net.mjs";
import { lop } from "./bon-chan.mjs";
import { vetCao } from "./xuong-nguoi.mjs";
import { bongGiao, veChanGiao, veDauGiao, veMatGiao, xuongGiao } from "./xuong-giao.mjs";
import { chanGai, toThan } from "./xuong-ran.mjs";

const W = 72;
const H = 56;
const LAM = [0x0e1a2c, 0x1a2e48, 0x2a4666, 0x3e6286, 0x5a82a4, 0x84a8c0, 0xb8d0dc];
const BUNG = [0x4c5c6c, 0x7c8c98, 0xacb8bc, 0xdce2dc];
const XUONG = [0x4a463e, 0x7c7564, 0xaca48c, 0xd6ceb4, 0xf4efdc];
const REU = [0x2f4a2c, 0x4c7040, 0x7c9c58];
const SANG = [0x3c90d0, 0x94dcfc, 0xffffff];

const SO_DO = {
  rong: W,
  co_the: 1.15,
  dat: 50,
  hong: [25, 35.4],
  vai: [42, 34.6],
  dui: [7, 6.6],
  tay: [6.8, 6.4],
  co: [12.6, 0.52],
  ban: [2.8, 2.6],
  chan: [43.4, 24, 47.4, 28],
  saiDi: 8.6,
  saiChay: 12.6,
  nhac: 2.8,
  uon: 0.8,
  haToiDa: 8.6,
  dauSan: 41,
  coCong: 0.9,
  duoi: { dai: [5, 4.8, 4.4, 4], goc: -0.5, cong: 0.16, song: 0.16 },
  r: { chot: 1.8, hong: 6.8, bung: 7.8, vai: 7.4, co: 4.6 },
  danh: (k, chan) =>
    [
      { x: -1.4, y: 1, nghieng: -0.03, co_: -0.3, dau: -0.1, tai: 1, chan: chan([0, 0, 0, 0]) },
      {
        x: -4,
        y: 1.8,
        nghieng: -0.06,
        co_: -0.62,
        dau: -0.1,
        duoi: 0.3,
        chan: chan([-1, 0, -1, 0]),
      },
      {
        x: -2,
        y: 1.4,
        nghieng: -0.08,
        co_: -0.6,
        dau: -0.06,
        duoi: 0.4,
        chan: chan([2, -2, 0, -1], [2, 0, 0, 0]),
      },
      {
        x: 0.4,
        y: 0,
        nghieng: 0.1,
        co_: 0.12,
        dau: 0.3,
        ham: 0.7,
        duoi: 0.2,
        chan: chan([4, -3, 3, -2]),
      },
      {
        x: 0,
        y: 0.6,
        nghieng: 0.06,
        co_: 0.1,
        dau: 0.16,
        ham: 0.5,
        chan: chan([3.4, -2.4, 2.4, -1.6]),
      },
      { x: -0.6, y: 0.6, co_: -0.1, chan: chan([1, -0.6, 0.6, -0.4]) },
    ][k],
  rieng: (k, chan) => {
    const n = [0.25, 0.7, 1, 1, 0.5, 0][k];
    return {
      x: -1.6 * n,
      y: 1.6 * n + (k === 5 ? 1.2 : 0),
      co_: -0.34 * n,
      dau: 0.1 * n,
      ham: k === 2 || k === 3 ? 0.8 : 0,
      duoi: 0.3 * n,
      tho: 1.4 * n,
      giap: k === 5 ? 0 : n,
      sap: k === 5,
      chan: chan([1.4 * n, -1.4 * n, 1.4 * n, -1.4 * n]),
    };
  },
};

function ve(id, k) {
  const v = new Tranh(W, H);
  const x = xuongGiao(id, k, SO_DO);
  const { p, chan, diem, t, sHong } = x;
  const giap = p.giap ?? 0;
  const CH = { R: LAM, vuot: [0x7c7564, 0xd6ceb4, 0xf4efdc], r: 3.3 };
  veChanGiao(v, chan[2], { ...CH, truoc: true, toi: 0.24 });
  veChanGiao(v, chan[3], { ...CH, truoc: false, toi: 0.24 });
  const chu = toThan(v, x, ({ dai, ngang, sang }) => {
    if (ngang > 0.5) return tong(BUNG, sang * 0.76 + 0.16 - (Math.round(dai) % 5 === 0 ? 0.26 : 0));
    // da dày: vảy to, thưa, vài vảy nứt
    const hang = Math.floor((ngang + 1) * 2.6);
    const o = (((dai + (hang % 2) * 2.2) % 4.4) + 4.4) % 4.4;
    const nut = bam(Math.floor(dai / 4.4), hang, 31) > 0.86;
    return tong(LAM, sang * 0.88 + 0.03 - (o < 1 ? 0.15 : 0) - (nut ? 0.1 : 0));
  });
  // chuỳ gai ở chót đuôi
  {
    const q = diem[0];
    const c = [
      Math.max(8.6, q.x - q.t[0] * 2),
      Math.min(SO_DO.dat - 4, Math.max(8, q.y - q.t[1] * 2)),
    ];
    lop(v, (m) => {
      for (let i = 0; i < 7; i++) {
        const g = (i / 7) * 2 * Math.PI + 0.3;
        const [a, b] = [Math.cos(g), Math.sin(g)];
        m.da(
          [
            [c[0] + a * 3 - b * 1.4, c[1] + b * 3 + a * 1.4],
            [c[0] + a * 6, Math.min(SO_DO.dat + 0.6, c[1] + b * 6)],
            [c[0] + a * 3 + b * 1.4, c[1] + b * 3 - a * 1.4],
          ],
          XUONG[b < 0 ? 4 : 2],
        );
      }
      m.khoi([[...c, 3.7]], (a, b, s) => tong(XUONG, s * 0.8), { dinh: 0.3, day: 3 });
    });
  }
  // tấm giáp lưng lợp từ đuôi lên cổ, tấm trước đè tấm sau; `giap` bật mép sau lên lộ khe sáng
  const dai = diem.at(-1).dai;
  const buoc = 6.2;
  const tam = [];
  for (let d = 14; d < dai - 2; d += buoc) {
    const g = chanGai(v, x, chu, d);
    if (g) tam.push(g);
  }
  for (const [i, g] of tam.entries()) {
    const co = Math.min(1, 0.55 + Math.max(0, 1 - Math.abs(g.s - sHong - 0.16) * 2) * 0.6);
    const L = (l, w) => [
      g.x + g.t[0] * l + g.u[0] * w,
      Math.max(2, Math.min(SO_DO.dat, g.y + g.t[1] * l + g.u[1] * w)),
    ];
    const bat = giap * 4.6;
    const day = 5.4 * co;
    lop(
      v,
      (m) => {
        if (giap > 0.2) m.da([L(-4, 0), L(-4, bat), L(3, 1.4), L(3, -1)], SANG[giap > 0.9 ? 1 : 0]);
        m.da(
          [
            L(-4.4, 0.6 + bat),
            L(-3, 3 + bat),
            L(2.6, 2.6 + bat * 0.3),
            L(4, 0),
            L(2.4, -day),
            L(-3.2, -day + bat * 0.8),
          ],
          (a, b) => {
            const w = (a + 0.5 - g.x) * g.u[0] + (b + 0.5 - g.y) * g.u[1];
            const l = (a + 0.5 - g.x) * g.t[0] + (b + 0.5 - g.y) * g.t[1];
            if (w > 0.6 + bat * 0.5 && bam(a >> 1, b, 33 + (i % 2)) > 0.42)
              return REU[w > 2 + bat * 0.6 ? 2 : 1];
            if (Math.abs(l) < 0.5) return XUONG[1];
            return tong(XUONG, 0.62 + w * 0.06 - l * 0.02);
          },
        );
      },
      { dam: 0.6 },
    );
  }
  veChanGiao(v, chan[1], { ...CH, truoc: false });
  veChanGiao(v, chan[0], { ...CH, truoc: true });
  // giáp gối
  for (const c of [chan[1], chan[0]])
    lop(
      v,
      (m) =>
        m.khoi(
          [[c.gap[0], Math.min(c.gap[1], SO_DO.dat - 3), 2.7]],
          (a, b, s) => tong(XUONG, s * 0.86),
          { dinh: 0.3, day: 2.2 },
        ),
      { dam: 0.6 },
    );
  const u = 5.2;
  const D = veDauGiao(v, x, {
    R: LAM,
    BUNG,
    u,
    mom: 0.92,
    sau: (_, D) => {
      // sừng xa còn nguyên, to và cong ra trước
      v.da([D(2, -4), D(-2, -8), D(-1.8, -11), D(1.2, -8.4), D(4.4, -4.4)], XUONG[1]);
      // gai gáy
      for (const [a, b] of [
        [-4, -3],
        [-5, 0],
        [-4.4, 3],
      ])
        v.da([D(a + 2, b - 1.4), D(a - 4, b - 1.6), D(a + 2, b + 1.6)], XUONG[2]);
    },
    truoc: (_, D) => {
      // sừng gần GÃY cụt, mặt gãy sáng
      v.da([D(-3, -3.8), D(-4.6, -7), D(-1.6, -8), D(0.8, -4.2)], XUONG[2]);
      v.net([D(-4.4, -7), D(-1.8, -7.8)], XUONG[4]);
      // mặt nạ xương trên sống mũi
      v.da([D(1.4, -3.6), D(6, -2.8), D(9.4, -1.4), D(6, -1.2), D(2, -1.8)], XUONG[3]);
    },
  });
  v.vien(0x070c16, { sang: 0.74, khuat: 0.92 });
  veMatGiao(v, x, D, { R: LAM, u, mom: 0.92, mat: [0xc87820, 0xffc848], dat: SO_DO.dat });
  // sẹo chéo qua mắt
  v.net([D(1.2, -2.6), D(3, 0), D(3.6, 2.4)], 0xd8a49c);
  if (p.ham < 0.25) for (const a of [3, 6]) v.px(...D(a, 0.72 * u).map(Math.floor), 0xfdfbe8);
  if (id === "danh" && x.k === 3) vetCao(v, [48, 30], 20, 0.7, -1.1, [SANG[0], SANG[2]], 3.6);
  if (giap > 0.6)
    for (let i = 0; i < 9; i++) {
      const [a, b] = [16 + bam(i, 35) * 36, 26 - bam(i, 36 + x.k) * 14];
      if (!v.dac(Math.round(a), Math.round(b))) v.phu(a, b, SANG[1 + (i % 2)], 0.85);
    }
  if (p.sap)
    // giáp sập: bụi rêu bật ra
    for (let i = 0; i < 14; i++) {
      const [a, b] = [10 + i * 3.4, 24 - bam(i, 37) * 7 + Math.abs(i - 7) * 0.8];
      if (!v.dac(Math.round(a), Math.round(b))) v.phu(a, b, i % 2 ? REU[2] : XUONG[3], 0.8);
    }
  if (id === "chay" || (id === "danh" && x.k > 1 && x.k < 5))
    for (let i = 0; i < 6; i++) {
      // bước nặng tung bụi
      const f = (t + i / 6) % 1;
      const [a, b] = [22 - f * 10 + (i % 3) * 9, SO_DO.dat - f * 5];
      if (!v.dac(Math.round(a), Math.round(b)))
        v.phu(a, b, tron(XUONG[3], 0xffffff, 0.2), 0.55 * (1 - f));
    }

  bongGiao(v, x, SO_DO.dat, 6);
  return v.s;
}
export const HAN_GIAO_HO_VE = {
  ma: "Q-30",
  w: W,
  h: H,
  rieng: "Dựng giáp",
  chu_thich:
    "Hàn Giao Hộ Vệ 72x56, 39 khung: thở, bước nặng, chạy tung bụi, hạ đầu húc rồi hất sừng, trúng đòn, chết gục, dựng tấm giáp lưng lộ khe sáng; giáp xương rêu, chuỳ đuôi, sừng gãy, sẹo mắt",
  ngay: "2026-12-24",
  soDo: SO_DO,
  xuong: (id, k) => xuongGiao(id, k, SO_DO),
  ve,
};
