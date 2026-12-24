// Thanh Lân Mãng (Q-55), 64x64, bảy động tác. Mãng xanh ngọc: vảy so le ánh ngọc, hàng gai lưng trong mờ dần về đuôi, mày xương; động tác riêng: DỰNG GAI, ánh ngọc chạy dọc sống lưng.
import { tong, tron, Tranh } from "../so-sanh-opus-56/net.mjs";
import { he, lop } from "./bon-chan.mjs";
import { toThan, xuongRan } from "./xuong-ran.mjs";

const XANH = [0x08262a, 0x0f4042, 0x1a6158, 0x2c8a72, 0x4cb48c, 0x86d8a8, 0xc8f4cc];
const BUNG = [0x5c7050, 0x90a272, 0xc4cf96, 0xeaf0c0];
const GAI = [0x1c6e74, 0x3cb0a0, 0x9af0d0];
const VIEN = 0x061418;

export const SO_DO = {
  co_the: 1.9,
  dat: 56.4,
  than: [7, 33],
  song: 17,
  bien: 4,
  dau: [42, 25],
  caoDau: 5.2,
  saiDi: 17,
  saiChay: 17,
  cuon: [27, 17, 7, 1.62],
  r: (s) => (s < 0.45 ? 0.9 + 4.9 * Math.sin((s / 0.45) * Math.PI * 0.5) : 5.8 - (s - 0.45) * 2.4),
  // dựng gai: thu cổ -> ngẩng cao -> gai xoè, ánh ngọc chạy từ đuôi lên gáy -> rít -> hạ dần
  rieng(k) {
    return [
      { dau: [-2, 0], goc: 0.05, cong: 1.2, bien: 1.1, gai: 0.3 },
      { dau: [-3.6, -2], goc: 0.18, cong: 1.3, bien: 1.2, gai: 0.8, phong: 0.6, sang: 0.12 },
      { dau: [-3.4, -3], goc: 0.24, cong: 1.3, bien: 1.25, gai: 1.3, phong: 1, sang: 0.42 },
      { dau: [-1, -2], goc: 0.1, cong: 1, bien: 1.25, gai: 1.5, phong: 1, sang: 0.74, ham: 1 },
      { dau: [-0.4, -1], goc: 0.04, cong: 1, bien: 1.1, gai: 1.1, sang: 1, ham: 0.7 },
      { dau: [-0.6, 0], cong: 1, gai: 0.4, luoi: 1 },
    ][k];
  },
};
const BUOC = { di: { tru: 1, sai: SO_DO.saiDi }, chay: { tru: 1, sai: SO_DO.saiChay } };

export function veThanhLanMang(id, k) {
  const v = new Tranh(64, 64);
  const x = xuongRan(id, k, SO_DO);
  const { p, dau, diem } = x;
  const tongDai = diem.at(-1).dai;
  // vệt ánh ngọc: gần 1 ở chỗ sáng đang chạy qua
  const vet = (s) => (p.sang === undefined ? 0 : Math.max(0, 1 - Math.abs(s - p.sang) / 0.16));
  const chu = toThan(
    v,
    x,
    ({ s, dai, bung, ngang, sang, nz }) => {
      if (bung) return tong(BUNG, sang * 0.8 + 0.2 - (Math.round(dai) % 4 === 0 ? 0.26 : 0));
      // vảy: lưới so le bám thân, mép dưới vảy tối, đỉnh vảy sáng; khoang sẫm cách quãng trên lưng
      const hang = Math.floor((ngang + 1) * 3.4);
      const o = (((dai + (hang % 2) * 1.7) % 3.4) + 3.4) % 3.4;
      const khoang = ngang < 0.15 && dai % 13 < 5 ? 0.16 : 0;
      const l =
        sang * 0.9 + 0.04 - khoang - (o < 0.95 ? 0.13 : 0) + (o > 2.4 && nz > 0.6 ? 0.07 : 0);
      const m = tong(XANH, l - (s < 0.1 ? 0.1 : 0));
      return ngang < 0.1 ? tron(m, 0xb8ffe0, vet(s) * 0.6) : m;
    },
    { ngua: p.ngua },
  );

  // gai lưng: chỉ mọc ở chỗ lưng còn thấy (không bị khúc trước che); dựng theo `gai`, rạp khi trườn, sụp khi chết
  const dung = p.ngua > 0 ? 0 : (p.gai ?? (id === "danh" ? 0.8 : id === "chay" ? 0.35 : 0.5));
  if (dung > 0)
    for (let d = 5; d < tongDai - 2; d += 5.2) {
      const q = diem.reduce((a, b) => (Math.abs(b.dai - d) < Math.abs(a.dai - d) ? b : a));
      const [ux, uy] = q.dat ? [0, -1] : [q.t[1], -q.t[0]];
      const gx = q.x + ux * (q.r - 1.4);
      const gy = q.y + uy * (q.r - 1.4);
      const i = chu[Math.floor(gy) * v.w + Math.floor(gx)] ?? -1;
      if (i < 0 || Math.abs(diem[i].dai - q.dai) > q.r) continue;
      const cao = (2 + 3.6 * dung) * Math.min(1, 0.35 + q.s * 1.3);
      const rong = 1.5;
      const nga = 1.6 + (1.4 - dung) * 1.2; // ngả về đuôi
      const chop = [gx + ux * (cao + 1.4) - q.t[0] * nga, gy + uy * (cao + 1.4) - q.t[1] * nga];
      const a = [gx - q.t[0] * rong, gy - q.t[1] * rong];
      const b = [gx + q.t[0] * rong, gy + q.t[1] * rong];
      const s = vet(q.s);
      v.da([a, chop, b], tron(GAI[0], 0xe8fff4, s * 0.8));
      v.da([[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], chop, b], tron(GAI[1], 0xffffff, s * 0.8));
      v.px(Math.floor(chop[0]), Math.floor(chop[1]), tron(GAI[2], 0xffffff, s));
    }

  const D = he(dau, p.goc);
  const T = (q) => q.map(([a, b]) => D(a, b));
  lop(
    v,
    (t) => {
      const h = p.ham * 0.72;
      const H = (a, b) =>
        D(
          -1.6 + (a + 1.6) * Math.cos(h) - (b - 2) * Math.sin(h),
          2 + (a + 1.6) * Math.sin(h) + (b - 2) * Math.cos(h),
        );
      if (p.ham > 0.25) {
        t.da([D(-1.6, 0.8), D(8.6, 1), H(8.2, 2.4), H(-1.6, 3.4)], 0x6a1230);
        t.da([D(-0.6, 1.8), H(6.4, 1.8), H(-0.6, 2.8)], 0xb03a58);
      }
      t.khoi([[...H(-1.2, 3), 2, ...H(6.6, 2.9), 1.2]], (a, b, s) => tong(BUNG, s * 0.75 + 0.2), {
        dinh: 0.4,
        day: 2.2,
      });
      // sọ hình nêm: gáy rộng, má phồng (tuyến độc), mõm vuông
      t.khoi(
        [
          [...D(-3, -0.6), 4.6, ...D(0.4, -0.6), 4.6],
          [...D(-1.6, 1), 3.6],
          [...D(0.4, -0.2), 4.1, ...D(7, 0.4), 2.6],
        ],
        (a, b, s) => tong(XANH, s * 0.92 + 0.08),
        { dinh: 0.8, day: 4.6 },
      );
      // mày xương + vệt sẫm sau mắt
      t.da(
        T([
          [-0.4, -3.6],
          [4.6, -2.6],
          [4.4, -1.5],
          [0, -2.1],
        ]),
        XANH[5],
      );
      t.da(
        T([
          [-5.6, -0.4],
          [0.2, -0.9],
          [0.2, 0.4],
          [-5, 1.2],
        ]),
        XANH[1],
      );
    },
    { dam: 0.45 },
  );
  // hai gai gáy
  if (p.ngua < 0.5)
    for (const [a, b] of [
      [-3.4, -4],
      [-1, -4.4],
    ]) {
      const c = 2.4 + dung * 2.6;
      v.da(
        T([
          [a - 1.3, b + 0.8],
          [a - 2.6 - (1 - dung), b - c],
          [a + 1.3, b + 0.8],
        ]),
        GAI[1],
      );
      v.px(...D(a - 2.4 - (1 - dung), b - c + 1).map(Math.floor), GAI[2]);
    }
  v.vien(VIEN, { sang: 0.72, khuat: 0.92 });

  const cham = (a, b, c) => v.px(...D(a, b).map(Math.floor), c);
  if (p.mat) {
    for (const [a, b, c] of [
      [1.6, -1, 0xffe45a],
      [2.6, -1, 0x14100a],
      [3.6, -0.9, 0xffc830],
      [1.8, 0, 0xe89a20],
      [2.7, 0, 0x14100a],
    ])
      cham(a, b, c);
  } else for (const a of [1.4, 2.4, 3.4]) cham(a, -0.4, XANH[0]);
  cham(7.6, -0.8, XANH[0]);
  if (p.ham > 0.25) {
    // nanh cong trên, răng nhỏ dưới
    for (const b of [2.6, 3.5]) cham(6.6, b, 0xfffbe8);
    if (p.ham > 0.6) cham(6.2, 4.4, 0xfffbe8);
    cham(4.4, 2.8, 0xe8e0c0);
  } else {
    v.net(
      T([
        [0, 2.2],
        [4, 2.6],
        [8, 2.2],
      ]),
      XANH[0],
    );
    if (p.luoi > 0) {
      const g = D(9.8, 1.8).map(Math.floor);
      const n = p.luoi > 0.7 ? 5 : 3;
      for (let i = 0; i < n; i++) v.px(g[0] + i, g[1], 0xf0486e);
      for (const e of [-1, 1]) v.px(g[0] + n, Math.min(g[1] + e, 57), 0xf0486e);
    }
  }
  const xs = diem.filter((q) => q.dat).map((q) => q.x);
  const [a, b] = [Math.min(...xs), Math.max(...xs)];
  v.bong((a + b) / 2 + 1, 57.4, (b - a) / 2 + 6, 2.6, 76);
  return v.s;
}

export const THANH_LAN_MANG = {
  ma: "Q-55",
  w: 64,
  h: 64,
  rieng: "Dựng gai",
  chu_thich:
    "Thanh Lân Mãng 64x64, 39 khung: thở thè lưỡi, trườn, lao, phóng cắn, trúng đòn, chết lật bụng, dựng gai ánh ngọc chạy dọc lưng; vảy ngọc so le",
  ngay: "2026-12-24",
  soDo: SO_DO,
  buoc: BUOC,
  xuong: (id, k) => xuongRan(id, k, SO_DO),
  ve: veThanhLanMang,
};
