// Miếu Xà (Q-56), 64x64, bảy động tác. Rắn thần làng: trăn già thân to như cột đình, đốm yên ngựa sẫm, cổ buộc lụa đỏ; động tác riêng: HƯƠNG KHÓI (khoanh tròn, khói hương quấn quanh, mắt sáng).
import { tong, tron, Tranh } from "../so-sanh-opus-56/net.mjs";
import { he, lop } from "./bon-chan.mjs";
import { bongRan, hamDuoi, phaCua, toThan, veLuoi, xuongRan } from "./xuong-ran.mjs";

const LUNG = [0x1a1e10, 0x30381c, 0x4c5a2a, 0x6e7c3c, 0x929c54, 0xb8bc78, 0xdcd8a4];
const BUNG = [0x6a5636, 0xa48c5c, 0xd4be88, 0xf4e6bc];
const LUA = [0x6c0e1c, 0xb01c28, 0xe23a38, 0xff7a64];
const VIEN = 0x0e100a;

export const SO_DO = {
  co_the: 1.7,
  dat: 56.4,
  than: [8, 30],
  song: 21,
  bien: 3.2,
  dau: [38.6, 21],
  caoDau: 7,
  saiDi: 21,
  saiChay: 21,
  truDi: 1,
  truChay: 1,
  cuon: [28, 17, 6.4, 1.62],
  r: (s) => (s < 0.4 ? 1.1 + 6.9 * Math.sin((s / 0.4) * Math.PI * 0.5) : 8 - (s - 0.4) * 2.6),
  rieng(k) {
    return [
      { cuon: 0.5, dau: [-2, 0.6], khoi: 0.2 },
      { cuon: 1, dau: [-4, 0], khoi: 0.5, duoi: 0.4 },
      { cuon: 1, dau: [-4.4, -1.6], goc: 0.1, khoi: 0.9, sang: 1, duoi: 0.7 },
      { cuon: 1, dau: [-4.4, -2.2], goc: 0.14, khoi: 1, sang: 1, ham: 0.5, duoi: 0.5 },
      { cuon: 1, dau: [-4, -0.8], goc: 0.04, khoi: 0.8, sang: 0.6, duoi: 0.7 },
      { cuon: 0.5, dau: [-2, 0.4], khoi: 0.3 },
    ][k];
  },
};

export function veMieuXa(id, k) {
  const v = new Tranh(64, 64);
  const x = xuongRan(id, k, SO_DO);
  const { p, dau, diem } = x;
  const t0 = phaCua(id, k);
  toThan(
    v,
    x,
    ({ dai, bung, ngang, sang, nz }) => {
      if (bung) return tong(BUNG, sang * 0.8 + 0.2 - (Math.round(dai) % 4 === 0 ? 0.24 : 0));
      // đốm yên ngựa: bầu dục sẫm viền sáng, cách đều dọc lưng
      const e = Math.hypot((((dai % 12) + 12) % 12) / 4.6 - 1.3, (ngang + 0.34) / 0.5);
      const hat = (Math.round(dai) + Math.round(ngang * 5)) % 2 === 0 ? 0.05 : 0;
      const l = sang * 0.86 + 0.06 - hat;
      if (e < 0.82) return tong(LUNG, l - 0.32);
      if (e < 1.08 && nz > 0.35) return tong(LUNG, l + 0.16);
      return tong(LUNG, l);
    },
    { ngua: p.ngua },
  );

  const D = he(dau, p.goc);
  const T = (q) => q.map(([a, b]) => D(a, b));
  lop(
    v,
    (t) => {
      const H = hamDuoi(D, -2, 2.6, p.ham * 0.62);
      if (p.ham > 0.25) {
        t.da([D(-2, 1.4), D(8.8, 1.8), H(8.4, 3.4), H(-2, 4)], 0x5e1026);
        t.da([D(0, 2.6), H(6, 2.6), H(0, 3.6)], 0xa83850);
      }
      t.khoi(
        [[...H(-1.6, 3.8), 2.4, ...H(6.6, 3.8), 1.8]],
        (a, b, s) => tong(BUNG, s * 0.75 + 0.2),
        {
          dinh: 0.4,
          day: 2.6,
        },
      );
      // đầu trăn: tròn, mõm tù
      t.khoi(
        [
          [...D(-3.4, -0.8), 5.8, ...D(0.6, -0.8), 5.6],
          [...D(1, 0), 4.9, ...D(6.8, 0.8), 3.5],
        ],
        (a, b, s) => tong(LUNG, s * 0.88 + 0.12),
        { dinh: 0.9, day: 5.4 },
      );
      t.da(
        T([
          [-7.6, -0.6],
          [0.6, -1.2],
          [1, 0.4],
          [-6.8, 1.6],
        ]),
        LUNG[1],
      ); // vệt sau mắt
      t.da(
        T([
          [-5, -5.8],
          [2.4, -5.2],
          [6.4, -2.4],
          [1, -3.2],
        ]),
        LUNG[2],
      ); // mảng đỉnh đầu
    },
    { dam: 0.45 },
  );

  // lụa đỏ: vòng ôm cổ + nút + hai dải buông đung đưa; chết thì rũ xuống
  const co = diem.filter((q) => q.s > 0.8 && q.s < 0.9);
  const g = co[Math.floor(co.length / 2)];
  const phap = [-g.t[1], g.t[0]];
  for (let o = -g.r - 0.6; o <= g.r + 0.6; o += 0.5)
    for (let w = -1.5; w <= 1.5; w += 0.5) {
      const cong = (1 - (o / g.r) ** 2) * -1.2; // vòng vải võng theo khối tròn của cổ
      const a = g.x + phap[0] * o + g.t[0] * (w + cong);
      const b = g.y + phap[1] * o + g.t[1] * (w + cong);
      if (b < SO_DO.dat) v.px(Math.floor(a), Math.floor(b), tong(LUA, 0.62 - o * 0.05 - w * 0.12));
    }
  const nut = [g.x + phap[0] * (g.r - 0.8), g.y + phap[1] * (g.r - 0.8)];
  const ru = p.ngua > 0 ? 0.3 : 1;
  for (const [lech, dai] of [
    [0, 10],
    [2.4, 7],
  ])
    for (let i = 0; i < dai * ru; i++) {
      const dua =
        Math.sin(i * 0.55 - t0 * Math.PI * 2) * (0.3 + i * 0.16) - (id === "chay" ? i * 0.7 : 0);
      const [a, b] = [nut[0] + lech + dua, nut[1] + i];
      if (b > SO_DO.dat - 0.5) break;
      v.px(Math.floor(a), Math.floor(b), LUA[2]);
      v.px(Math.floor(a) + 1, Math.floor(b), LUA[1]);
    }
  v.khoi([[...nut, 1.9]], (a, b, s) => tong(LUA, s), { day: 1.8 });
  v.vien(VIEN, { sang: 0.72, khuat: 0.92 });

  const cham = (a, b, c) => v.px(...D(a, b).map(Math.floor), c);
  if (p.mat) {
    const m = p.sang ? 0xfffbd0 : 0xffc040;
    for (const [a, b, c] of [
      [1.8, -1.9, m],
      [2.8, -1.8, 0x140e08],
      [3.8, -1.7, m],
      [1.9, -0.9, tron(m, 0x8a4a10, 0.35)],
      [2.9, -0.8, 0x140e08],
      [1, -3, LUNG[0]],
      [2.2, -2.9, LUNG[0]],
      [3.4, -2.7, LUNG[0]],
    ])
      cham(a, b, c);
  } else for (const a of [1.4, 2.4, 3.4, 4.4]) cham(a, -1.3, LUNG[0]);
  cham(8.6, -0.8, LUNG[0]);
  if (p.ham > 0.25)
    for (const [a, b] of [
      [7, 3.4],
      [7, 4.3],
      [4, 3.6],
      [1.4, 3.4],
    ])
      cham(a, b, 0xfffbe8);
  else {
    v.net(
      T([
        [-1, 2.8],
        [4, 3.2],
        [9.2, 2.6],
      ]),
      LUNG[0],
    );
    if (p.luoi > 0) veLuoi(v, D(11, 2), p.luoi > 0.7 ? 6 : 3, SO_DO.dat);
  }

  // khói hương: ba dải bán trong suốt; lúc thường mảnh, động tác riêng thì dày và quấn quanh thân
  const day = p.ngua > 0 || id === "trung" ? 0 : (p.khoi ?? 0.25);
  if (day > 0)
    for (const [x0, y0, y1, pha] of [
      [9, 48, 10, 0],
      [27, 44, 3, 0.37],
      [52, 48, 14, 0.7],
    ])
      for (let y = y0; y > lerpSo(y0, y1, 0.45 + day * 0.55); y--) {
        const len = (y0 - y) / (y0 - y1);
        const xx = x0 + Math.sin(y * 0.2 + (pha + t0) * Math.PI * 2) * (1.4 + len * 4 * day);
        const mo = (0.3 + 0.45 * day) * (1 - len * 0.7);
        v.phu(xx, y, 0xf6f0e0, mo);
        if (day > 0.4) v.phu(xx + 1, y, 0xddd6cc, mo * 0.7);
      }
  bongRan(v, x, SO_DO.dat, 7);
  return v.s;
}
const lerpSo = (a, b, t) => a + (b - a) * t;

export const MIEU_XA = {
  ma: "Q-56",
  w: 64,
  h: 64,
  rieng: "Hương khói",
  chu_thich:
    "Miếu Xà 64x64, 39 khung: thở, trườn, lao, phóng cắn, trúng đòn, chết lật bụng, khoanh tròn trong khói hương; trăn thần thân to, đốm yên ngựa, lụa đỏ buộc cổ",
  ngay: "2026-12-24",
  soDo: SO_DO,
  xuong: (id, k) => xuongRan(id, k, SO_DO),
  ve: veMieuXa,
};
