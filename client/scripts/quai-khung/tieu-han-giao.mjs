// Tiểu Hàn Giao (Hàn Giao Lĩnh, #3440), 80x52: giao mới nở còn ở dạng ấu trùng nước lạnh: mình mềm chưa có vảy, da tím nhạt trong thấy mạch, đầu bè miệng rộng, ba cặp mang tua san hô, vây lụa chạy suốt lưng tới đuôi mái chèo.
// Khác Hàn Giao Ấu (đã ra dáng rồng: sừng, vảy lam). Đánh: rạp mình rồi phóng tới đớp. Động tác riêng: KÉN BĂNG, cuộn tròn cho băng bọc kín rồi bung vỡ.
import { bam, tong, Tranh } from "../so-sanh-opus-56/net.mjs";
import { he, lop } from "./bon-chan.mjs";
import { buocChan, khop, lerp } from "./dong-tac.mjs";

const W = 80;
const H = 52;
const DAT = 46;
const PI = Math.PI;
const DA = [0x4a3a68, 0x6e5a94, 0x9a86bc, 0xc2b0d8, 0xe0d4ec, 0xf8f2fc];
const BUNG = [0x9a84a8, 0xd0bccc, 0xf2e2e4, 0xfff8f4];
const MANG = [0x7c1e4c, 0xc03a68, 0xf0708c, 0xffb4b8];
const VAY = [0x3c88b0, 0x6cc4dc, 0xb0ecf4, 0xeefeff];
const BANG_ = [0x3c90bc, 0x86d0ec, 0xc8f2fc, 0xffffff];
const VIEN = 0x1a1230;
const sin = (t) => Math.sin(t * 2 * PI);
const cos = (t) => Math.cos(t * 2 * PI);

const SO_DO = {
  dat: DAT,
  chan: [47, 28, 52, 33], // bàn chân [trước gần, sau gần, trước xa, sau xa]
  saiDi: 7,
  saiChay: 11,
  truDi: 0.64,
  truChay: 0.46,
};
const nghi = () => ({
  x: 0,
  y: 0,
  nguc: 0, // ngực nhấc lên
  dau: [0, 0], // đầu lệch
  gd: 0, // góc đầu
  ham: 0,
  mat: 1,
  duoi: 0.3, // góc gốc đuôi, dương = vểnh
  song: 0, // độ lượn của đuôi
  pha: 0,
  mang: 0, // mang xoè (dương) hay cụp (âm)
  chan: [0, 1, 2, 3].map(() => ({ x: 0, y: 0, cham: true })),
});
const cung = (xs, ys = [0, 0, 0, 0]) => xs.map((x, i) => ({ x, y: ys[i], cham: ys[i] === 0 }));

const BANG = {
  danh: [
    { x: -3, y: 1.4, dau: [-2, 2], mang: -0.3, duoi: 0.6, song: 0.3 },
    {
      x: -6,
      y: 2.4,
      dau: [-3, 4],
      gd: 0.1,
      mang: -0.7,
      duoi: 1,
      song: 0.5,
      chan: cung([-2, -2, -2, -2]),
    },
    {
      x: 4,
      y: -3,
      nguc: 3,
      dau: [2, -2],
      gd: 0.2,
      ham: 1,
      mang: 0.6,
      duoi: 0.1,
      song: 0.1,
      lao: 1,
      chan: cung([7, -3, 7, -2], [6, 1, 7, 0]),
    },
    {
      x: 4,
      y: 0,
      nguc: 0,
      dau: [2, 1],
      gd: -0.1,
      ham: 0.15,
      mang: 0.9,
      duoi: 0.2,
      song: 0.2,
      dop: 1,
      chan: cung([5, 1, 5, 1]),
    },
    {
      x: 3.4,
      y: 1.4,
      dau: [0, 2],
      gd: -0.06,
      ham: 0.4,
      mang: 0.3,
      duoi: 0.5,
      song: 0.3,
      dop: 2,
      chan: cung([5, 1, 5, 1]),
    },
    { x: 3, y: 0.6, mang: 0, duoi: 0.4, song: 0.3, chan: cung([4, 1, 4, 1]) },
  ],
  trung: [
    {
      x: -4,
      y: -1,
      nguc: 3,
      dau: [-3, -2],
      gd: 0.5,
      ham: 0.8,
      mat: 0,
      mang: 1,
      duoi: -0.2,
      song: 0.6,
      chan: cung([1, 0, 1, 0], [3, 0, 2, 0]),
    },
    {
      x: -6,
      y: 2,
      dau: [-3, 3],
      gd: -0.2,
      ham: 0.3,
      mat: 0,
      mang: -0.9,
      duoi: 0.1,
      song: 0.8,
      pha: 0.4,
      chan: cung([-2, -2, -2, -2]),
    },
    { x: -2.4, y: 1, dau: [-1, 1], mang: -0.4, duoi: 0.3, song: 0.4 },
  ],
  chet: [
    {
      x: -3,
      y: -1,
      nguc: 5,
      dau: [-2, -4],
      gd: 0.7,
      ham: 1,
      mat: 0,
      mang: 1,
      duoi: 0,
      song: 0.5,
      chan: cung([2, 0, 2, 0], [6, 0, 5, 0]),
    },
    {
      x: -2,
      y: 1,
      nguc: 2,
      dau: [0, 0],
      gd: 0.3,
      ham: 0.8,
      mat: 0,
      mang: 0.4,
      duoi: 0.4,
      song: 0.7,
      pha: 0.3,
      chan: cung([1, 0, 1, 0]),
    },
    {
      x: -1,
      y: 4,
      dau: [1, 6],
      gd: -0.1,
      ham: 0.6,
      mat: 0,
      mang: -0.4,
      duoi: 0,
      song: 0.5,
      pha: 0.6,
      chan: cung([4, -4, 4, -3]),
    },
    {
      x: 0,
      y: 6,
      dau: [2, 9],
      gd: -0.16,
      ham: 0.4,
      mat: 0,
      mang: -1.1,
      duoi: -0.26,
      song: 0.2,
      nam: 0.5,
      chan: cung([7, -8, 6, -6]),
    },
    {
      x: 0,
      y: 6.6,
      dau: [2, 10.6],
      gd: -0.1,
      ham: 0.24,
      mat: 0,
      mang: -1.3,
      duoi: -0.3,
      song: 0.1,
      nam: 0.8,
      chan: cung([8, -9, 7, -7]),
    },
    {
      x: 0,
      y: 6.8,
      dau: [2, 11],
      gd: -0.08,
      ham: 0.1,
      mat: 0,
      mang: -1.4,
      duoi: -0.32,
      song: 0.06,
      nam: 1,
      chan: cung([8, -9, 7, -7]),
    },
  ],
  rieng: [
    {
      x: -2,
      y: 2,
      dau: [-4, 6],
      gd: -0.5,
      mat: 0,
      mang: -0.6,
      duoi: 1.2,
      song: 1.1,
      chan: cung([-2, 2, -2, 2]),
    },
    { cuon: 1 },
    { cuon: 2 },
    { cuon: 3 },
    {
      x: -2,
      y: -4,
      nguc: 4,
      dau: [-1, -3],
      gd: 0.35,
      ham: 1,
      mang: 1.1,
      duoi: 0.7,
      song: 0.4,
      bung: 1,
      chan: cung([5, -3, 6, -2], [7, 3, 8, 4]),
    },
    { x: 0, y: 1, ham: 0.3, mang: 0.4, duoi: 0.5, song: 0.3, bung: 2 },
  ],
};
function tuThe(id, k) {
  const p = nghi();
  if (id === "tho") {
    const t = (k % 4) / 4;
    return {
      ...p,
      y: -0.4 * (1 - cos(t)),
      dau: [0, 0.6 * sin(t)],
      mang: 0.22 * sin(t),
      song: 0.35,
      pha: t,
      mat: k % 4 === 3 ? 0 : 1,
    };
  }
  if (id === "di") {
    const t = (k % 8) / 8;
    return {
      ...p,
      chan: [0.25, 0, 0.75, 0.5].map((f) => buocChan(t - f, SO_DO.truDi, SO_DO.saiDi, 3)),
      y: -0.5 * cos(t * 2),
      dau: [0.8 * sin(t * 2), 0.6 * cos(t * 2)],
      gd: 0.05 * sin(t),
      mang: 0.2 * sin(t * 2),
      song: 0.5,
      pha: t,
    };
  }
  if (id === "chay") {
    const t = (k % 6) / 6;
    return {
      ...p,
      chan: [0.5, 0, 0, 0.5].map((f) => buocChan(t - f, SO_DO.truChay, SO_DO.saiChay, 4)),
      y: -1 - 1.2 * cos(t * 2),
      dau: [3, 1 + cos(t * 2)],
      gd: 0.04 * sin(t),
      ham: 0.25,
      mang: -0.8 + 0.14 * sin(t * 2),
      duoi: 0.14,
      song: 0.7,
      pha: t,
      gio: 1,
    };
  }
  return { ...p, ...BANG[id][k] };
}
function xuong(id, k) {
  const p = tuThe(id, k);
  const O = (a, b) => [a + p.x, b + p.y];
  const nguc = O(45, 35 - p.nguc);
  const giua = O(35, 37 - p.nguc * 0.4);
  const hong = O(26, 36.6);
  const dau = [57 + p.x + p.dau[0], 29.6 + p.y - p.nguc + p.dau[1]];
  for (const d of [nguc, giua, hong]) d[1] = Math.min(d[1], DAT - 6);
  dau[1] = Math.min(dau[1], DAT - 7.6);
  // đuôi: chuỗi năm đốt, lượn sóng chạy dần ra chót
  const duoi = [hong];
  let g = PI - p.duoi;
  for (let i = 1; i <= 6; i++) {
    g += p.song * 0.5 * sin(p.pha - i * 0.16);
    const [a, b] = duoi[i - 1];
    duoi.push([
      Math.max(5, a + Math.cos(g) * 4.6),
      Math.max(6, Math.min(DAT - 2.4, b - Math.sin(g) * 4.6)),
    ]);
  }
  const chan = p.chan.map((f, i) => {
    const xa = i >= 2;
    const [a, b] = i % 2 ? hong : nguc;
    const goc = [a + (xa ? 3 : 0), Math.min(DAT - 3, b + 3)];
    const ban = [SO_DO.chan[i] + f.x, DAT - f.y - (xa ? 1 : 0)];
    const gap = khop(...goc, ban[0], ban[1] - 1.4, 5, 5, i % 2 ? 1 : -1);
    gap[1] = Math.min(gap[1], DAT - 2);
    return { goc, gap, ban, cham: f.cham };
  });
  return { p, nguc, giua, hong, dau, duoi, chan };
}

function veChan(v, c, toi) {
  lop(
    v,
    (t) =>
      t.khoi(
        [
          [...c.goc, 3.4, ...c.gap, 2.4],
          [...c.gap, 2.3, c.ban[0], c.ban[1] - 1.3, 1.8],
        ],
        (a, b, s) => (b > DAT ? null : tong(DA, s * 0.9 - toi)),
        { dinh: 0.4, day: 2.6 },
      ),
    { dam: 0.4 },
  );
  // ngón tròn, đầu ngón hồng
  for (const d of [-1, 1, 3]) {
    v.px(c.ban[0] + d, c.ban[1], toi ? MANG[1] : MANG[2]);
    v.px(c.ban[0] + d, c.ban[1] - 1, DA[toi ? 2 : 4]);
  }
}
/** Dải vây lụa mỏng theo xương sống: `diem` = [[x, y, cao trên, cao dưới], ...], tia vây so le. */
function veVay(v, diem) {
  const ria = (h, i) => {
    const [a, b] = diem[i];
    const [c, d] = diem[Math.min(i + 1, diem.length - 1)];
    const [e, f] = diem[Math.max(i - 1, 0)];
    const l = Math.hypot(c - e, d - f) || 1;
    return [a - ((d - f) / l) * h, b + ((c - e) / l) * h];
  };
  const tren = diem.map((q, i) => ria(-q[2], i));
  const duoi = diem.map((q, i) => ria(-q[3], i));
  const kep = ([a, b]) => [Math.max(3, a), Math.max(3, Math.min(DAT, b))];
  lop(
    v,
    (t) => {
      t.da([...tren, ...duoi.reverse()].map(kep), (a, b) => VAY[(a * 2 + b) % 5 === 0 ? 1 : 2]);
      // mép vây sáng
      for (let i = 0; i + 1 < tren.length; i++) t.net([kep(tren[i]), kep(tren[i + 1])], VAY[3]);
    },
    { dam: 0.3 },
  );
}
/** Mang tua: ba cọng cong toả sau gáy, mỗi cọng có tua hai bên. */
function veMang(v, D, p, xa) {
  for (const i of xa ? [0, 1] : [0, 1, 2]) {
    const g0 =
      PI * (0.6 + i * 0.2) -
      p.mang * (p.mang < 0 ? 0.95 : 0.34) * (1 - i * 0.2) -
      (p.mang < 0 ? p.mang * (2 - i) * -0.16 : 0) +
      (xa ? -0.18 : 0);
    let [a, b] = [-4.6 + (xa ? 3 : 0), -4.6 + i * 3.4];
    let g = g0;
    const dai = [12, 12.6, 10][i] - (xa ? 2 : 0);
    for (let e = 0; e < dai; e += 0.7) {
      a += Math.cos(g) * 0.7;
      b -= Math.sin(g) * 0.7;
      g += 0.045 + (p.mang < 0 ? 0.03 : 0);
      const [m, n] = D(a, b);
      if (n > DAT || m < 3 || n < 3) continue;
      const q = e / dai;
      const tua = (1 - Math.abs(q - 0.5) * 1.1) * 3.4;
      if (Math.round(e / 0.7) % 3 === 0 && e > 1.6)
        for (const ben of [-1, 1])
          for (let r = 1; r <= tua; r++) {
            const [c, d] = D(a + Math.cos(g + ben * 1.1) * r, b - Math.sin(g + ben * 1.1) * r);
            if (d <= DAT && d > 2) v.px(c, d, MANG[xa ? 1 : r > tua - 1 ? 3 : 2]);
          }
      v.px(m, n, MANG[xa ? 0 : 1]);
      if (q < 0.55) v.px(m, Math.min(DAT, n + 1), MANG[xa ? 0 : 1]);
    }
  }
}
function veDau(v, x) {
  const { p, dau } = x;
  const D = he(dau, p.gd);
  const nguoc = (a, b) => {
    const [dx, dy] = [a + 0.5 - dau[0], b + 0.5 - dau[1]];
    return [dx * Math.cos(p.gd) - dy * Math.sin(p.gd), dx * Math.sin(p.gd) + dy * Math.cos(p.gd)];
  };
  veMang(v, D, p, true);
  const h = p.ham * 0.62;
  const Ha = (a, b) =>
    D(
      -3 + (a + 3) * Math.cos(h) - (b - 3) * Math.sin(h),
      3 + (a + 3) * Math.sin(h) + (b - 3) * Math.cos(h),
    );
  lop(v, (t) => {
    // hàm dưới, lòng miệng, lưỡi
    t.khoi(
      [[...Ha(-2, 4), 3.4, ...Ha(7.4, 3.8), 2.6]],
      (a, b, s) => (b > DAT ? null : tong(BUNG, s * 0.9 + 0.1)),
      { dinh: 0.4, day: 3 },
    );
    if (p.ham > 0.2) {
      t.da([D(-2, 1.6), D(9.4, 1.4), Ha(9, 2.6), Ha(-2, 3.4)], MANG[0]);
      t.net([Ha(0, 2.4), Ha(5, 2.2)], MANG[2]);
    }
    t.khoi(
      [
        [...D(-1.4, -0.6), 7.6],
        [...D(4, 0), 6.4, ...D(6.8, 0.6), 4.8],
      ],
      (a, b, s) => {
        const [u, w] = nguoc(a, b);
        if (b > DAT || (w > 2.6 && u > -3)) return null;
        // đốm hoa da trên trán
        const dom =
          Math.hypot(u + 2, w + 5) < 1.6 ||
          Math.hypot(u - 2.6, w + 4.6) < 1 ||
          Math.hypot(u + 5.4, w + 1.6) < 1.2;
        return dom ? DA[1] : tong(DA, s * 0.9 + 0.12);
      },
      { dinh: 0.8, day: 5 },
    );
    if (p.ham > 0.2)
      for (const a of [3, 5.4, 7.8]) {
        t.px(...D(a, 2.6), 0xffffff);
        t.px(...Ha(a - 0.6, 2), 0xffffff);
      }
  });
  veMang(v, D, p, false);
  return D;
}
function veMat(v, D, p) {
  const c = (a, b, m) => {
    const [x, y] = D(a, b).map(Math.floor);
    if (y <= DAT) v.px(x, y, m);
  };
  if (p.mat) {
    for (const [a, b, m] of [
      [3, -2, 0x120c28],
      [4, -2, 0x120c28],
      [3, -1, 0x120c28],
      [4, -1, 0x120c28],
      [3, 0, VAY[0]],
      [4, 0, VAY[1]],
      [3, -2, 0xffffff],
    ])
      c(a, b, m);
  } else for (const a of [2, 3, 4, 5]) c(a, a === 2 || a === 5 ? -1 : 0, VIEN);
  // má hồng, lỗ mũi, khoé miệng cười
  c(1.6, 1.4, MANG[3]);
  c(2.6, 1.4, MANG[3]);
  c(9.4, -0.8, DA[0]);
  if (p.ham <= 0.2) for (let a = 2; a < 11; a += 0.8) c(a, a < 3 ? 2 : 3, DA[0]);
}
/** Khối băng nhọn: tâm, hướng, dài. */
function maiBang(v, [x, y], g, l, r, mo = 1) {
  for (let e = 0; e <= l; e += 0.6) {
    const n = r * (1 - e / l);
    for (let d = -n; d <= n; d += 0.6) {
      const [a, b] = [x + Math.cos(g) * e + Math.sin(g) * d, y - Math.sin(g) * e + Math.cos(g) * d];
      if (a > 2 && a < W - 3 && b > 2 && b <= DAT)
        v.phu(a, b, BANG_[d < -n * 0.3 ? 3 : d < n * 0.4 ? 2 : 0], mo);
    }
  }
}
/** Cuộn tròn: thân thành vành khuyên, đầu gối lên đuôi; `muc` 2 băng bám, 3 kén kín. */
function veCuon(v, muc) {
  const [cx, cy] = [40, DAT - 12.6];
  const vong = (g, r) => [cx + Math.cos(g) * r * 1.16, cy - Math.sin(g) * r];
  const cham = [];
  for (let i = 0; i < 9; i++) {
    const [g0, g1] = [0.1 + i * 0.6, 0.1 + (i + 1) * 0.6].map((g) => g + PI * 0.05);
    const [r0, r1] = [lerp(6.4, 3, i / 9), lerp(6.4, 3, (i + 1) / 9)];
    cham.push([...vong(g0, 6.6), r0, ...vong(g1, 6.6), r1]);
  }
  veVay(
    v,
    [...Array(10).keys()]
      .map((i) => [...vong(0.5 + i * 0.45, 9.4), -3.6, 0])
      .map(([a, b, t]) => [a, b, t, 0]),
  );
  lop(v, (t) =>
    t.khoi(
      cham,
      (a, b, s) => (b > DAT ? null : tong(DA, s * 0.92 + ((a + b * 2) % 7 === 0 ? -0.12 : 0.06))),
      { dinh: 0.7, day: 4 },
    ),
  );
  const p = { ...nghi(), mat: 0, mang: -0.5, gd: -0.24 };
  const D = veDau(v, { p, dau: [cx + 6, cy + 4] });
  v.vien(VIEN, { sang: 0.74, khuat: 0.92 });
  veMat(v, D, p);
  if (muc === 1) return;
  const R = 16;
  for (let y = 2; y <= DAT; y++)
    for (let x = 2; x < W - 2; x++) {
      const [u, w] = [(x + 0.5 - cx) / 1.12, y + 0.5 - cy];
      const g = Math.atan2(w, u);
      const n = R + (Math.abs(((g * 5) / PI + 10) % 1) - 0.5) * 2.4;
      const d = Math.hypot(u, w);
      if (d > n || (muc === 2 && w < 3 - bam(Math.round(x / 4), 5) * 9)) continue;
      const mep = d > n - 1.3;
      // mặt cắt: các mảng tam giác sáng tối xen nhau
      const mat = (Math.floor((g * 5) / PI + 10) + (d > 9 ? 1 : 0)) % 2;
      const loe = u + w * 0.7 > -13 && u + w * 0.7 < -10;
      v.phu(
        x,
        y,
        mep ? BANG_[u + w < 0 ? 3 : 1] : loe ? BANG_[3] : BANG_[mat ? 2 : 1],
        mep ? 1 : loe ? 0.85 : muc === 3 ? 0.62 : 0.5,
      );
      if (mep) v.px(x, y, BANG_[u + w < 0 ? 3 : 0]);
    }
  if (muc === 3)
    for (const [g, l] of [
      [0.3, 8],
      [0.95, 9],
      [1.6, 10],
      [2.2, 9],
      [2.85, 8],
    ])
      maiBang(v, [cx + Math.cos(g) * 16.6, cy - Math.sin(g) * 14.6], g, l, 2.8);
}

function ve(id, k) {
  const v = new Tranh(W, H);
  const x = xuong(id, k);
  const { p, nguc, giua, hong, dau, duoi, chan } = x;
  if (p.cuon) {
    veCuon(v, p.cuon);
    v.bong(40, DAT + 0.8, 17, 2.2, 76);
    return v.s;
  }
  const nam = p.nam ?? 0;
  veChan(v, chan[3], 0.22);
  veChan(v, chan[2], 0.22);
  // vây lưng nối liền vây đuôi
  const cao = 1 - nam * 0.5;
  veVay(v, [
    [nguc[0] - 2, nguc[1] - 5, -1, 0],
    [giua[0], giua[1] - 5, -5 * cao, 0],
    [hong[0], hong[1] - 4, -6 * cao, 0],
    ...duoi
      .slice(1)
      .map(([a, b], i) => [
        a,
        b,
        -[7.4, 8.4, 8.6, 7.6, 5.4, 0.6][i] * cao,
        [2, 4.4, 5.6, 5.4, 4, 0.6][i],
      ]),
  ]);
  lop(v, (t) =>
    t.khoi(
      [
        [...dau, 5.6, ...nguc, 6.8],
        [...nguc, 6.8, ...giua, 6.8],
        [...giua, 6.8, ...hong, 5.8],
        ...duoi
          .slice(1)
          .map(([a, b], i) => [
            ...duoi[i],
            [5.4, 4.4, 3.6, 2.8, 2, 1.4][i],
            a,
            b,
            [4.4, 3.6, 2.8, 2, 1.4, 0.8][i],
          ]),
      ],
      (a, b, s) => {
        if (b > DAT) return null;
        const u = a - p.x;
        // bụng nhạt dưới đường hông, nếp sườn mờ, đốm da trên lưng
        const giuaY = lerp(hong[1], nguc[1], Math.max(0, Math.min(1, (a - hong[0]) / 19)));
        if (a > hong[0] - 6 && b > giuaY + 2.6) return tong(BUNG, s * 0.95 + 0.08);
        if (bam(Math.floor(u / 3), Math.floor((b - p.y) / 3), 12) > 0.8 && b < giuaY)
          return tong(DA, s * 0.9 - 0.2);
        const suon = Math.round(u) % 4 === 0 && b > giuaY - 2 ? 0.1 : 0;
        return tong(DA, s * 0.9 + 0.08 - suon);
      },
      { dinh: 0.9, day: 4.6 },
    ),
  );
  veChan(v, chan[1], 0);
  veChan(v, chan[0], 0);
  const D = veDau(v, x);
  v.vien(VIEN, { sang: 0.74, khuat: 0.92 });
  veMat(v, D, p);
  hieuUng(v, x, id, k);
  v.bong(40 + p.x, DAT + 0.8, 24, 2.2, 76);
  return v.s;
}
function hieuUng(v, x, id, k) {
  const { p, dau } = x;
  if (p.gio || p.lao)
    for (let i = 0; i < 9; i++) {
      // giọt nước lạnh bắn sau bước chân
      const q = (i / 9 + (k % 6) / 6) % 1;
      const [a, b] = [24 - q * 18, DAT - bam(i, 3) * 11 * Math.sin(q * PI) - 0.6];
      if (!v.dac(Math.round(a), Math.round(b))) v.phu(a, b, BANG_[i % 2 ? 3 : 1], 0.95 - q * 0.5);
    }
  if (p.dop) {
    // chỗ đớp: hoa băng sáu cánh nở trước mõm
    const [cx, cy] = [Math.min(W - 9, dau[0] + 13), dau[1] + 3];
    for (let i = 0; i < 6; i++) {
      const g = (i / 6) * 2 * PI + 0.5;
      maiBang(
        v,
        [cx + Math.cos(g) * (p.dop - 1) * 3, cy - Math.sin(g) * (p.dop - 1) * 3],
        g,
        p.dop === 1 ? 7 : 4.6,
        p.dop === 1 ? 1.5 : 1.1,
        p.dop === 1 ? 1 : 0.75,
      );
    }
  }
  if (p.bung)
    // kén vỡ: mảnh băng văng ra bốn phía
    for (let i = 0; i < 15; i++) {
      const g = p.bung === 1 ? (i / 15) * 2 * PI + bam(i, 4) * 0.3 : 0.4 + bam(i, 6) * 2.2;
      const r = p.bung === 1 ? 19 + bam(i, 5) * 11 : 0;
      const o =
        p.bung === 1
          ? [40 + Math.cos(g) * r * 1.1, 28 - Math.sin(g) * r * 0.86]
          : [7 + i * 4.6, DAT];
      maiBang(
        v,
        o,
        g,
        p.bung === 1 ? 4 + bam(i, 8) * 3 : 2 + bam(i, 8) * 3,
        1.7,
        p.bung === 1 ? 1 : 0.85,
      );
    }
  if (id === "trung" && k < 2)
    for (let i = 0; i < 7; i++)
      v.phu(
        dau[0] + 4 + bam(i, 21) * 14,
        dau[1] - 10 + bam(i, 22) * 18 + k * 3,
        BANG_[i % 2 ? 3 : 1],
        0.95,
      );
  if (id === "chet" && k > 2)
    // sương giá bò lên mình rồi đọng thành hoa băng quanh chỗ nằm
    for (let i = 0; i < 26; i++) {
      const [a, b] = [Math.round(12 + bam(i, 31) * 54), Math.round(DAT - bam(i, 32) * 15)];
      if (v.dac(a, b) && i < (k - 2) * 9) {
        v.phu(a, b, BANG_[3], 0.7);
        v.phu(a + 1, b, BANG_[2], 0.6);
      }
      if (i < (k - 2) * 4)
        maiBang(
          v,
          [6 + ((i * 17) % 68), DAT],
          PI / 2 + (bam(i, 33) - 0.5),
          2 + bam(i, 34) * 3,
          1.3,
          0.9,
        );
    }
}

export const TIEU_HAN_GIAO = {
  ma: "Q-87",
  // quái mới: không có hình cũ để so, trang duyệt chỉ có phương án U
  the: { doi_tuong: "Tiểu Hàn Giao", nhom: "Q" },
  w: W,
  h: H,
  rieng: "Kén băng",
  chu_thich:
    "Tiểu Hàn Giao 80x52, 39 khung: giao ấu trùng da tím nhạt, mang tua san hô, vây lụa, đuôi mái chèo; bò lượn đuôi, phóng tới đớp, cuộn trong kén băng rồi bung vỡ, chết thì sương giá phủ mình",
  ngay: "2027-01-01",
  soDo: SO_DO,
  xuong,
  ve,
};
