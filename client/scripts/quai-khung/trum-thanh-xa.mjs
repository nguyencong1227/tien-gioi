// Thanh Xà (T-05), 64x64: TRÙM cầm đường ở Lạc Hà. Rắn lục già đầu nêm, mày sừng, dọc lưng mọc lá rừng, chót đuôi hoá chuỳ đá, sườn cắm nửa mũi tên của lính canh.
// Đánh: thu mình rồi phóng cắn. Động tác riêng: QUẬT ĐUÔI, vung chuỳ đuôi lên cao rồi nện vỡ đá.
import { bam, tong, Tranh } from "../so-sanh-opus-56/net.mjs";
import { he, lop } from "./bon-chan.mjs";
import { bongRan, chanGai, hamDuoi, phaCua, toThan, veLuoi, xuongRan } from "./xuong-ran.mjs";

const LUC = [0x08201c, 0x103c2c, 0x1c5c38, 0x2e8244, 0x54a850, 0x90d068];
const BUNG = [0x6c7430, 0xa8a84c, 0xdcd480, 0xfaf4c0];
const LA = [0x1c4c1c, 0x3c7c24, 0x74b030, 0xc0e058];
const DA = [0x3c3c44, 0x64646c, 0x94949c, 0xc8c8cc];
const GO = [0x5c3418, 0xa8703c];
const VIEN = 0x04120e;

export const SO_DO = {
  co_the: 1.8,
  dat: 57,
  than: [9, 38],
  song: 16.4,
  bien: 5,
  dau: [43, 29],
  caoDau: 5.6,
  saiDi: 16.4,
  saiChay: 16.4,
  truDi: 1,
  truChay: 1,
  phanThan: 0.7,
  cuon: [30, 18, 7, 1.6],
  r: (s) => (s < 0.4 ? 1.5 + 4.1 * Math.sin((s / 0.4) * Math.PI * 0.5) : 5.6 - (s - 0.4) * 2.2),
  // cong đuôi -> vung cao -> đỉnh -> nện xuống, đá vỡ -> đuôi nảy -> hạ
  rieng(k) {
    return [
      { dau: [-1, 1], goc: 0.04, nhac: 0.45 },
      { dau: [-2, 2.4], goc: 0.1, nhac: 0.85, ham: 0.3 },
      { dau: [-2.4, 2.8], goc: 0.16, nhac: 1.15, ham: 0.8 },
      { dau: [1, 0], goc: 0.04, nhac: 0.02, dap: 1, ham: 1, bien: 0.8 },
      { dau: [0.4, 0.4], nhac: 0.22, dap: 2, ham: 0.5 },
      { dau: [0, 0], nhac: 0.12, dap: 3 },
    ][k];
  },
};

/** Đuôi vung: dựng đoạn thân sau cùng thành cung quay quanh chỗ rời đất. `n` 0..1,15 = độ nhấc. */
function vungDuoi(x, n) {
  const { diem } = x;
  const goc = diem.findIndex((q) => q.s > 0.3);
  const o = diem[goc];
  const xa = [];
  for (let i = goc - 1; i >= 0; i--)
    xa.push(Math.hypot(diem[i].x - diem[i + 1].x, diem[i].y - diem[i + 1].y));
  let [a, b] = [o.x, o.y];
  const dan = 0.92 + Math.max(0, n - 0.4) * 0.75; // vung mạnh thì đuôi duỗi dài ra
  xa.forEach((l, j) => {
    const q = diem[goc - 1 - j];
    const t = (j + 1) / xa.length;
    // rời đất đi ra sau rồi vút lên, ngọn cong về phía đầu khi nhấc cao
    const g = Math.PI + n * (0.75 + t * 1.15);
    a += Math.cos(g) * l * dan;
    b += Math.sin(g) * l * dan;
    q.x = Math.max(7, a);
    q.y = Math.min(Math.max(8, b), SO_DO.dat - q.r);
    q.dat = false;
    q.z += n > 0.6 ? 0 : 1;
  });
  diem.forEach((q, i) => {
    const m = diem[Math.max(0, i - 1)];
    const p = diem[Math.min(diem.length - 1, i + 1)];
    const l = Math.hypot(p.x - m.x, p.y - m.y) || 1;
    q.t = [(p.x - m.x) / l, (p.y - m.y) / l];
  });
}

function ve(id, k) {
  const v = new Tranh(64, 64);
  const x = xuongRan(id, k, SO_DO);
  const { p, dau, diem } = x;
  const t0 = phaCua(id, k);
  if (id === "tho") vungDuoi(x, 0.42 + 0.08 * Math.sin(t0 * 2 * Math.PI));
  else if (p.nhac !== undefined) vungDuoi(x, p.nhac);
  const chu = toThan(
    v,
    x,
    ({ s, dai, bung, ngang, sang }) => {
      if (bung) return tong(BUNG, sang * 0.85 + 0.14 - (Math.round(dai) % 3 === 0 ? 0.24 : 0));
      // vằn lá: chữ V sẫm chĩa về đầu, giữa hai vằn là đốm sáng
      const o = (((dai + Math.abs(ngang + 0.2) * 5) % 8) + 8) % 8;
      const hang = Math.floor((ngang + 1) * 3.2);
      const e = (((dai + (hang % 2) * 1.5) % 3) + 3) % 3;
      if (s > 0.08 && o < 2.2) return tong(LUC, sang * 0.5);
      return tong(LUC, sang * 0.92 + 0.06 + (o > 4.4 && o < 6 ? 0.12 : 0) - (e < 1 ? 0.12 : 0));
    },
    { ngua: p.ngua },
  );
  const tongDai = diem.at(-1).dai;

  // lá rừng dọc lưng: mỗi lá có gân sáng, rung theo pha; chết thì rụng bớt
  for (let d = tongDai * 0.24, i = 0; d < tongDai - 5; d += 4.6, i++) {
    if (p.ngua > 0 && i % 2) continue;
    const g = chanGai(v, x, chu, d);
    if (!g) continue;
    const dai = (4.2 + (i % 3) * 1.1) * (p.ngua > 0 ? 0.6 : 1);
    const nga = 0.85 + (i % 2) * 0.4 + 0.16 * Math.sin((t0 + i * 0.23) * 2 * Math.PI);
    const l = Math.hypot(1, nga);
    const u = [(g.u[0] - g.t[0] * nga) / l, (g.u[1] - g.t[1] * nga) / l];
    const N = (a, w) => [g.x + u[0] * a - u[1] * w, g.y + u[1] * a + u[0] * w];
    v.da(
      [N(-0.6, -0.8), N(dai * 0.45, -1.9), N(dai, 0), N(dai * 0.45, 1.9), N(-0.6, 0.8)],
      LA[i % 2 ? 1 : 2],
    );
    v.net([N(0, 0), N(dai - 1, 0)], LA[i % 2 ? 2 : 3]);
  }

  // chuỳ đá ở chót đuôi: ba cục đá dính nhau, rêu bám mặt trên
  {
    const q = diem[1];
    const c = [q.x - q.t[0] * 2.4, Math.min(SO_DO.dat - 4, q.y - q.t[1] * 2.4)];
    c[0] = Math.max(8.4, c[0]);
    c[1] = Math.max(7, c[1]);
    lop(v, (t) =>
      t.khoi(
        [
          [...c, 4],
          [c[0] - 2 * q.t[1] - 1, c[1] + 1.6 * q.t[0], 2.6],
          [c[0] + 2.4 * q.t[0], c[1] + 2 * q.t[1] - 1, 2.6],
        ],
        (a, b, s) =>
          b < c[1] - 1.4 && bam(a, b, 3) < 0.55
            ? LA[bam(b, a, 4) < 0.5 ? 1 : 2]
            : tong(DA, s * 0.95 + (bam(a >> 1, b >> 1, 5) - 0.5) * 0.24),
        { dinh: 0.35, day: 3.2 },
      ),
    );
  }

  const D = he(dau, p.goc);
  const T = (q) => q.map(([a, b]) => D(a, b));
  lop(
    v,
    (t) => {
      const H = hamDuoi(D, -2, 2.2, p.ham * 0.76);
      if (p.ham > 0.25) {
        t.da([D(-2, 1), D(9, 1.2), H(8.4, 2.8), H(-2, 3.6)], 0x6c1424);
        t.da([D(-0.4, 2.2), H(6, 2.2), H(-0.4, 3.2)], 0xe05c68);
      }
      t.khoi([[...H(-1.8, 3), 2.2, ...H(6.6, 3), 1.4]], (a, b, s) => tong(BUNG, s * 0.8 + 0.12), {
        dinh: 0.4,
        day: 2.4,
      });
      // đầu nêm rắn lục: má bạnh rộng, mõm ngắn hếch
      t.khoi(
        [
          [...D(-4, 0.8), 4.6, ...D(-0.6, -0.8), 4.8],
          [...D(0.6, 0), 4.2, ...D(7, 0.4), 2.7],
          [...D(8, -0.8), 1.7],
        ],
        (a, b, s) => tong(LUC, s * 0.95 + 0.08),
        { dinh: 0.7, day: 5 },
      );
      // sọc sẫm sau mắt, vệt sáng trên môi
      t.da(
        T([
          [-7, 0.4],
          [1, -0.6],
          [1, 0.8],
          [-6, 2.6],
        ]),
        LUC[1],
      );
      t.net(
        T([
          [-3, 2.4],
          [3, 2],
          [8, 1.6],
        ]),
        LUC[5],
      );
      // hai mày sừng dựng
      for (const [dx, c] of [
        [2.2, 1],
        [0, 2],
      ])
        t.da(
          T([
            [-0.6 + dx, -3.4],
            [-3.2 + dx, -8.4],
            [0.4 + dx, -6],
            [2.6 + dx, -3],
          ]),
          LA[c],
        );
      t.net(
        T([
          [-2.6, -7.4],
          [0.6, -4],
        ]),
        LA[3],
      );
    },
    { dam: 0.5, toi: VIEN },
  );
  v.vien(VIEN, { sang: 0.74, khuat: 0.92 });

  // nửa mũi tên cắm sườn: gắn vào một chỗ cố định trên thân, rung theo thân
  {
    const q = diem.reduce((a, b) => (Math.abs(b.s - 0.84) < Math.abs(a.s - 0.84) ? b : a));
    const nam = p.ngua > 0;
    const g = nam ? -1.9 : -2.5 + 0.08 * Math.sin(t0 * 2 * Math.PI);
    const u = nam ? [0, -1] : [q.t[1], -q.t[0]];
    const [a, b] = [q.x + u[0] * (q.r - 2.4), q.y + u[1] * (q.r - 2.4)];
    const M = (l, w = 0) => [
      Math.max(2, a + Math.cos(g) * l - Math.sin(g) * w),
      Math.max(2, Math.min(SO_DO.dat, b + Math.sin(g) * l + Math.cos(g) * w)),
    ];
    v.net([M(0, 1), M(12, 1)], GO[0]);
    v.net([M(0), M(13)], GO[1]);
    // lông vũ: hai phiến trắng ngà, một phiến xơ
    for (const w of [-1.8, 1.8]) v.net([M(9, w * 0.5), M(13, w)], w < 0 ? 0xf4ecd8 : 0xc84838);
    v.net([M(10, -1.6), M(13.6, -1)], 0xf4ecd8);
    v.px(...M(0).map(Math.floor), 0x8c1c24);
    v.px(...M(-1, 1).map(Math.floor), 0xc03038);
  }

  const cham = (a, b, c) => v.px(...D(a, b).map(Math.floor), c);
  if (p.mat) {
    for (const [a, b, c] of [
      [1.6, -1.6, 0xffe050],
      [2.6, -1.6, 0x141008],
      [3.6, -1.4, 0xffe050],
      [2, -0.6, 0xf09820],
      [3, -0.6, 0xf09820],
      [0.8, -2.6, LUC[0]],
      [1.8, -2.6, LUC[0]],
      [2.8, -2.4, LUC[0]],
      [3.8, -2.2, LUC[0]],
    ])
      cham(a, b, c);
  } else for (const a of [1.4, 2.4, 3.4]) cham(a, -1, LUC[0]);
  cham(8.6, -0.8, LUC[0]);
  if (p.ham > 0.25)
    for (const [a, b] of [
      [7.4, 2.8],
      [7.4, 3.8],
      [6.8, 4.8],
      [4.4, 2.8],
      [4.4, 3.8],
    ])
      cham(a, b, 0xfffbe8);
  else {
    v.net(
      T([
        [-2, 3],
        [3.6, 2.8],
        [9, 2.4],
      ]),
      LUC[0],
    );
    if (p.luoi > 0) veLuoi(v, D(10.4, 2.2), p.luoi > 0.7 ? 5 : 3, SO_DO.dat);
  }

  if (p.dap) {
    // đá vỡ quanh chuỳ: vệt nứt trên đất + mảnh bay theo cung, khung sau xa hơn
    const c = [Math.max(9, diem[1].x), SO_DO.dat];
    if (p.dap < 3)
      for (const [e, l] of [
        [-1, 6],
        [1, 9],
      ])
        for (let i = 0; i < l; i++)
          v.phu(c[0] + e * (3 + i), c[1] + 1 - (i % 3 === 1 ? 1 : 0), DA[0], 0.9);
    // bụi đất phụt hai bên, to dần rồi nhạt
    for (const [i, e] of [-1, 1, 1].entries()) {
      const R = [0, 3.4, 4.6, 3.6][p.dap] - i * 0.5;
      const [m, o] = [c[0] + e * (4 + i * 3 + p.dap * 1.6), c[1] - R * 0.5];
      for (let y = -4; y <= 4; y++)
        for (let q = -5; q <= 5; q++) {
          const [a, b] = [Math.round(m + q), Math.round(o + y)];
          if (Math.hypot(q / 1.2, y) < R && a > 1 && a < 62 && b <= SO_DO.dat + 1 && !v.dac(a, b))
            v.phu(a, b, y < 0 ? 0xf0e4c0 : 0xc8b48c, [0, 0.9, 0.7, 0.4][p.dap]);
        }
    }
    const n = p.dap === 3 ? 10 : 24;
    for (let i = 0; i < n; i++) {
      const g = -Math.PI * (0.08 + 0.84 * bam(i, 21));
      const l = [0, 13, 19, 22][p.dap] * (0.6 + bam(i, 22) * 0.6);
      const a = Math.round(c[0] + Math.cos(g) * l * 0.8);
      const b = Math.round(c[1] - 2 + Math.sin(g) * l + (p.dap - 1) * 3.4);
      if (a < 2 || a > 60 || b < 3 || b > SO_DO.dat - 1) continue;
      const m = DA[1 + (i % 3)];
      v.px(a, b, m);
      v.px(a + 1, b, m);
      if (i % 2) {
        v.px(a, b + 1, DA[0]);
        v.px(a + 1, b + 1, DA[0]);
      }
      if (i % 3 === 0 && p.dap < 3) v.px(a, b - 1, DA[3]);
    }
  }
  if (id === "rieng" && k === 3)
    // vệt quật: cung sáng mảnh từ trên xuống chuỳ
    for (let i = 0; i <= 40; i++) {
      const t = i / 40;
      const g = -1.25 - t * 1.75;
      const [a, b] = [22 + Math.cos(g) * 16, 50 + Math.sin(g) * 34];
      for (let w = 0; w < 1 + t * 2.4; w++)
        if (a + w > 2 && !v.dac(Math.round(a + w), Math.round(b)))
          v.phu(a + w, b, w < 1 ? 0xf4ffd8 : LA[3], 0.85);
    }
  bongRan(v, x, SO_DO.dat, 6, 2.8);
  return v.s;
}

export const THANH_XA = {
  ma: "T-05",
  w: 64,
  h: 64,
  rieng: "Quật đuôi",
  chu_thich:
    "Thanh Xà 64x64, 39 khung: thở vểnh đuôi, trườn, lao, phóng cắn, trúng đòn, chết lật bụng, vung chuỳ đuôi nện vỡ đá; lá rừng dọc lưng, mày sừng, sườn cắm nửa mũi tên",
  ngay: "2026-12-24",
  the: {
    doi_tuong: "Thanh Xà",
    nhom: "T",
    hien_tai: {
      anh: "T-05/hien-tai.png",
      chu_thich: "hình đang dùng trong game, một thế đứng",
      co_goc: [64, 64],
    },
  },
  soDo: SO_DO,
  xuong: (id, k) => xuongRan(id, k, SO_DO),
  ve,
};
