// Bích Lân Xà (Q-58), 64x64, bảy động tác. Rắn lục miếu hoang: xanh biếc, dải răng cưa vàng chanh dọc lưng, đầu tam giác, chóp đuôi quấn nén hương; động tác riêng: PHUN NỌC.
import { bam, tong, Tranh } from "../so-sanh-opus-56/net.mjs";
import { he, lop } from "./bon-chan.mjs";
import { bongRan, hamDuoi, phaCua, toThan, veLuoi, xuongRan } from "./xuong-ran.mjs";

const LUC = [0x06281a, 0x0a4a2a, 0x127a3c, 0x22a84c, 0x52cc58, 0x9ae870, 0xdcffa8];
const BUNG = [0x7a8430, 0xb4bc4c, 0xe0e27c, 0xfbf8bc];
const CHANH = [0x8aa020, 0xc8e038, 0xf2ff84];
const VIEN = 0x04140e;

export const SO_DO = {
  co_the: 1.8,
  dat: 56.4,
  than: [9, 34],
  song: 15.6,
  bien: 4.2,
  dau: [42, 28],
  caoDau: 5,
  saiDi: 15.6,
  saiChay: 15.6,
  truDi: 1,
  truChay: 1,
  cuon: [28, 16.4, 7, 1.62],
  r: (s) => (s < 0.5 ? 1.1 + 4.1 * Math.sin((s / 0.5) * Math.PI * 0.5) : 5.2 - (s - 0.5) * 3.4),
  // khoanh thân -> ngửa cổ, ép tuyến độc -> bắn tia -> tia thứ hai -> nọc rơi loang -> về thế
  rieng(k) {
    return [
      { dau: [-2, 0], cong: 1.2, bien: 1.2, goc: 0.1 },
      { dau: [-5.4, -1.4], cong: 1.6, bien: 1.35, goc: 0.34, ham: 0.5, phong: 1.6 },
      { dau: [-1, -0.6], cong: 1, bien: 1.1, goc: 0.2, ham: 1, noc: 1 },
      { dau: [-1.6, 0.2], cong: 1.1, bien: 1.15, goc: 0.12, ham: 0.9, noc: 2 },
      { dau: [-1.6, 0.6], cong: 1.1, goc: 0, ham: 0.4, noc: 3 },
      { dau: [-0.8, 0.4], luoi: 1, noc: 4 },
    ][k];
  },
};

export function veBichLanXa(id, k) {
  const v = new Tranh(64, 64);
  const x = xuongRan(id, k, SO_DO);
  const { p, dau, diem } = x;
  const t0 = phaCua(id, k);
  const chet = id === "chet" ? k : -1;

  // chóp đuôi cong lên quấn nén hương (vẽ trước thân). Đuôi rũ, hương đổ và tắt dần khi chết
  const d0 = diem[0];
  const nga =
    chet < 0 ? -0.12 + 0.1 * Math.sin(t0 * Math.PI * 2) : -0.12 - Math.min(1, chet / 3) * 1.3;
  const [hx, hy] = [Math.sin(nga), -Math.cos(nga)];
  const cao = chet >= 3 ? 4 : 10;
  const nut = [Math.max(d0.x - 1.4, 5.4), Math.min(d0.y - cao, SO_DO.dat - 2.6)];
  const G = (l) => [Math.max(2, nut[0] + hx * l), Math.min(nut[1] + hy * l, SO_DO.dat - 1)];
  v.net([G(-5), G(12)], 0x7c2c34);
  v.net(
    [
      [G(-5)[0] + 1, G(-5)[1]],
      [G(12)[0] + 1, G(12)[1]],
    ],
    0xd0584c,
  );
  lop(v, (t) =>
    t.khoi(
      [
        [d0.x + 1, d0.y, 1.9, nut[0] - 1.6, nut[1] + 4, 1.6],
        [nut[0] - 1.6, nut[1] + 4, 1.6, nut[0] + 2, nut[1] + 1, 1.4],
        [nut[0] + 2, nut[1] + 1, 1.3, nut[0] - 1.2, nut[1] - 1.6, 1],
      ],
      (a, b, s) => tong(LUC, s * 0.9),
      { dinh: 0.3, day: 1.8 },
    ),
  );

  toThan(
    v,
    x,
    ({ dai, bung, ngang, sang }) => {
      if (bung) return tong(BUNG, sang * 0.8 + 0.2 - (Math.round(dai) % 3 === 0 ? 0.2 : 0));
      // dải răng cưa chạy dọc lưng
      const rang = Math.abs((((dai % 7) + 7) % 7) - 3.5) / 3.5;
      if (Math.abs(ngang + 0.42) < 0.12 + rang * 0.26) return tong(CHANH, sang * 0.9 + 0.1);
      const o = (Math.round(dai * 0.7) + Math.round((ngang + 1) * 3)) % 2 ? 0.08 : 0;
      return tong(LUC, sang * 0.92 + 0.02 - o);
    },
    { ngua: p.ngua },
  );

  const D = he(dau, p.goc);
  const T = (q) => q.map(([a, b]) => D(a, b));
  lop(
    v,
    (t) => {
      const H = hamDuoi(D, -2.4, 2, p.ham * 0.85);
      if (p.ham > 0.25) {
        t.da([D(-2.4, 1), D(7.8, 1), H(7.2, 2.4), H(-2.4, 3.2)], 0x7a1038);
        t.da([D(-1, 1.8), H(5, 1.9), H(-1, 2.8)], 0xd05878);
      }
      t.khoi([[...H(-2.2, 2.8), 2, ...H(5.8, 2.7), 1]], (a, b, s) => tong(BUNG, s * 0.75 + 0.2), {
        dinh: 0.4,
        day: 2,
      });
      // đầu tam giác: hai tuyến độc phình sau má, mõm nhọn
      t.khoi(
        [
          [...D(-3.4, 0.4), 4.5 + p.phong * 0.4],
          [...D(-1.4, -0.8), 4.2],
          [...D(0, -0.3), 3.7, ...D(6.6, 0.8), 1.5],
        ],
        (a, b, s) => tong(LUC, s * 0.92 + 0.1),
        { dinh: 0.8, day: 4.2 },
      );
      t.da(
        T([
          [-6.6, 1],
          [0.4, 0.2],
          [5.6, 1.2],
          [0, 1.6],
          [-5.6, 2.4],
        ]),
        CHANH[1],
      ); // vệt vàng dọc mép
      t.da(
        T([
          [-0.6, -3.8],
          [4, -2.2],
          [3.8, -1.2],
          [-0.2, -2.4],
        ]),
        LUC[1],
      ); // gờ mày
    },
    { dam: 0.45 },
  );
  v.vien(VIEN, { sang: 0.72, khuat: 0.92 });

  const cham = (a, b, c) => v.px(...D(a, b).map(Math.floor), c);
  if (p.mat) {
    for (const [a, b, c] of [
      [1.2, -1, 0xff8a5a],
      [2.2, -0.9, 0x200408],
      [3.1, -0.8, 0xff3a28],
      [2.2, 0, 0xc01c1c],
    ])
      cham(a, b, c);
  } else for (const a of [1, 2, 3]) cham(a, -0.5, LUC[0]);
  if (p.ham > 0.25) {
    for (const b of [2.2, 3.1, 4]) cham(5.6, b, 0xfffde8);
    cham(5.6, 5, 0xc8ff50); // giọt nọc đầu nanh
  } else {
    v.net(
      T([
        [0, 2],
        [7, 2],
      ]),
      LUC[0],
    );
    if (p.luoi > 0) veLuoi(v, D(8.6, 1.6), p.luoi > 0.7 ? 6 : 3, SO_DO.dat);
  }

  // đầu hương đỏ + khói mảnh; chết thì tắt
  if (chet < 3) {
    const [a, b] = G(13).map(Math.floor);
    v.px(a, b, 0xffe88a);
    v.px(a + 1, b, 0xff7a2c);
    for (let i = 1; i < 12; i++)
      v.phu(
        a + 0.5 + Math.sin(i * 0.6 - t0 * Math.PI * 2) * (0.4 + i * 0.14),
        b - i,
        0xece8e0,
        0.6 - i * 0.045,
      );
  }

  // tia nọc: vòng cung giọt lớn nhỏ, sau đó loang trên đất
  if (p.noc) {
    const m = D(6.4, 2.4);
    const bay = (t) => [
      m[0] + t * (59 - m[0]),
      m[1] - Math.sin(t * Math.PI) * 5 + t * t * (SO_DO.dat - 2 - m[1]),
    ];
    if (p.noc <= 3)
      for (let i = 0; i < 9; i++) {
        const t = i / 9 + (p.noc - 1) * 0.32 - (p.noc > 1 ? 0.1 : 0);
        if (t > 1 || (p.noc === 1 && t > 0.62)) continue;
        const [a, b] = bay(t);
        v.px(Math.floor(a), Math.floor(b), 0xd8ff5a);
        if (i % 3 === 0)
          for (const [dx, dy] of [
            [1, 0],
            [0, 1],
            [1, 1],
          ])
            v.px(Math.floor(a) + dx, Math.floor(b) + dy, 0x7ac82a);
      }
    if (p.noc >= 2)
      for (let i = 0; i < 14; i++)
        v.phu(
          52 + bam(i, 61) * 9,
          SO_DO.dat - 1 + bam(i, 63) * 2 - (i % 4 === 0 ? p.noc : 0),
          0xa8f03c,
          p.noc === 4 ? 0.45 : 0.75,
        );
  }
  bongRan(v, x, SO_DO.dat, 5);
  return v.s;
}

export const BICH_LAN_XA = {
  ma: "Q-58",
  w: 64,
  h: 64,
  rieng: "Phun nọc",
  chu_thich:
    "Bích Lân Xà 64x64, 39 khung: thở, trườn, lao, phóng cắn, trúng đòn, chết (hương tắt), phun nọc; xanh biếc, răng cưa vàng chanh, chóp đuôi quấn nén hương",
  ngay: "2026-12-24",
  soDo: SO_DO,
  xuong: (id, k) => xuongRan(id, k, SO_DO),
  ve: veBichLanXa,
};
