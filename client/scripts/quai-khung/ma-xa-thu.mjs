// Ma Xà Thủ (Q-59), 64x64, bảy động tác. Hổ mang đen bóng như sơn mài: mang bạnh lòng đỏ, ba đốm lửa của ba ngôi miếu bay quanh; động tác riêng: BẠNH MANG gọi lửa.
import { tong, tron, Tranh } from "../so-sanh-opus-56/net.mjs";
import { he, lop } from "./bon-chan.mjs";
import { bongRan, hamDuoi, phaCua, toThan, veLuoi, xuongRan } from "./xuong-ran.mjs";

const DEN = [0x07060c, 0x14121e, 0x242234, 0x3a3850, 0x5c5a78, 0x8e8eae, 0xe0e4f4];
const BUNG = [0x3a2a34, 0x6a4c58, 0x9c7c82, 0xd0b4ae];
const DO = [0x2c0610, 0x5c0c1c, 0x981828, 0xd03a38];
const VIEN = 0x030308;

export const SO_DO = {
  co_the: 1.75,
  dat: 56.4,
  than: [6, 32],
  song: 17.4,
  bien: 3.8,
  dau: [39.6, 23],
  caoDau: 5,
  saiDi: 17.4,
  saiChay: 17.4,
  truDi: 1,
  truChay: 1,
  cuon: [27, 17, 7, 1.62],
  r: (s) => (s < 0.42 ? 0.9 + 5.1 * Math.sin((s / 0.42) * Math.PI * 0.5) : 6 - (s - 0.42) * 3.2),
  // vươn cao -> mang bạnh dần -> bạnh hết, lửa xoay nhanh và bùng -> rít -> thu
  rieng(k) {
    return [
      { dau: [-1, -1], mang: 0.6, lua: 0.2 },
      { dau: [-2.4, -3], mang: 0.9, goc: 0.08, lua: 0.5 },
      { dau: [-3, -4.4], mang: 1.25, goc: 0.12, lua: 0.9 },
      { dau: [-1, -3.6], mang: 1.35, goc: -0.02, ham: 1, lua: 1 },
      { dau: [-0.6, -2.4], mang: 1.1, goc: -0.04, ham: 0.6, lua: 0.7 },
      { dau: [-0.6, -0.6], mang: 0.7, luoi: 1, lua: 0.3 },
    ][k];
  },
};
const MANG = { tho: 0.55, di: 0.45, chay: 0.12, danh: 0.8, trung: 0.3, chet: 0 };

/** Mang bạnh: hai cánh da quanh đoạn cổ; phía bụng lòng đỏ có gân, phía lưng đen bóng, mép viền sáng. */
function veMang(v, x, do_) {
  const co = x.diem.filter((q) => q.s > 0.7 && q.s < 0.985);
  if (do_ < 0.05) return;
  for (let b = 0; b < v.h; b++)
    for (let a = 0; a < v.w; a++) {
      let q = null;
      let d = 9e9;
      for (const c of co) {
        const h = Math.hypot(a + 0.5 - c.x, b + 0.5 - c.y);
        if (h < d) [d, q] = [h, c];
      }
      const doc = (a + 0.5 - q.x) * q.t[0] + (b + 0.5 - q.y) * q.t[1];
      if (Math.abs(doc) > 1.2 || b > SO_DO.dat - 1) continue;
      const ngang = -(a + 0.5 - q.x) * q.t[1] + (b + 0.5 - q.y) * q.t[0];
      const u = (q.s - 0.7) / 0.285;
      const rong =
        q.r +
        Math.sin(Math.PI * Math.min(1, u * 0.92 + 0.06)) ** 0.8 *
          7.4 *
          do_ *
          (ngang > 0 ? 0.72 : 0.9);
      if (Math.abs(ngang) >= rong) continue;
      const e = ngang / rong;
      if (e > -0.12 && e < 0.86) {
        const gan = Math.round(q.dai) % 3 === 0 ? 0.2 : 0;
        v.px(a, b, tong(DO, 0.86 - Math.abs(e - 0.36) * 0.9 - gan));
      } else
        v.px(
          a,
          b,
          tong(
            DEN,
            e >= 0.86 ? 0.62 : 0.34 + (e < -0.62 && e > -0.8 ? 0.42 : 0) - (e < -0.86 ? 0.2 : 0),
          ),
        );
    }
}

/** Đốm lửa miếu: giọt lửa ba lớp, lưỡi lay theo pha. */
function veLua(v, x, y, co, pha, tan) {
  const lay = Math.sin(pha * Math.PI * 4) * 0.9;
  for (const [r, c] of [
    [2.5, 0xc42a18],
    [1.8, 0xff7a24],
    [1, 0xffe27a],
  ])
    for (let b = -8; b <= 3; b++)
      for (let a = -4; a <= 4; a++) {
        const R = r * co;
        const w = b > 0 ? Math.sqrt(Math.max(0, R * R - b * b)) : R * (1 + b / (R * 3));
        if (Math.abs(a - (b < 0 ? (lay * -b) / 5 : 0)) < w)
          if (tan) v.phu(x + a, y + b, c, 0.5);
          else if (x + a > 1 && x + a < 62 && y + b > 1) v.px(x + a, y + b, c);
      }
}

export function veMaXaThu(id, k) {
  const v = new Tranh(64, 64);
  const x = xuongRan(id, k, SO_DO);
  const { p, dau } = x;
  const t0 = phaCua(id, k);
  const chet = id === "chet" ? k : -1;
  // ba đốm lửa đi trên vòng elip quanh cổ: nửa sau vẽ trước thân, nửa trước vẽ sau
  const lua = [0, 1, 2].map((i) => {
    const g = (t0 * (id === "rieng" ? 1 : 1 / 3) + i / 3) * Math.PI * 2;
    return {
      x: 32 + Math.cos(g) * 23,
      y: ({ chay: 39, danh: 37 }[id] ?? 31) + Math.sin(g) * 7 + Math.max(0, chet) * 4,
      truoc: Math.sin(g) > 0,
      co: (1 + (p.lua ?? 0) * 0.55) * (chet < 0 ? 1 : Math.max(0, 1 - chet * 0.27)),
      pha: t0 + i / 3,
    };
  });
  const veCac = (truoc) => {
    for (const l of lua)
      if (l.truoc === truoc && l.co > 0.3)
        veLua(v, Math.round(l.x), Math.round(l.y), l.co, l.pha, chet > 1);
  };

  toThan(
    v,
    x,
    ({ dai, bung, ngang, sang, nz }) => {
      if (bung) return tong(BUNG, sang * 0.75 + 0.18 - (Math.round(dai) % 4 === 0 ? 0.24 : 0));
      // sơn mài: vệt loé gắt ở vai sáng, còn lại gần đen, viền đốt mờ
      const loe = Math.abs(ngang + 0.5) < 0.13 && dai % 9 > 2;
      if (loe && nz > 0.4) return tong(DEN, sang * 0.5 + 0.5);
      return tong(DEN, sang * 0.62 + 0.03 - (Math.round(dai) % 5 === 0 ? 0.08 : 0));
    },
    { ngua: p.ngua },
  );
  lop(v, (t) => veMang(t, x, p.mang ?? MANG[id] * (1 + p.phong * 0.12)), { dam: 0.5 });

  const D = he(dau, p.goc);
  const T = (q) => q.map(([a, b]) => D(a, b));
  lop(
    v,
    (t) => {
      const H = hamDuoi(D, -1.6, 1.9, p.ham * 0.74);
      if (p.ham > 0.25) {
        t.da([D(-1.6, 1), D(8, 1.2), H(7.6, 2.4), H(-1.6, 3)], 0x8a1430);
        t.da([D(0, 2), H(5.4, 2), H(0, 2.8)], 0xe05a70);
      }
      t.khoi(
        [[...H(-1.4, 2.9), 1.8, ...H(6, 2.7), 1.2]],
        (a, b, s) => tong(BUNG, s * 0.75 + 0.16),
        {
          dinh: 0.4,
          day: 2,
        },
      );
      t.khoi(
        [
          [...D(-2.8, -0.4), 4.3, ...D(0.4, -0.6), 4.3],
          [...D(0.6, -0.1), 3.8, ...D(6.2, 0.5), 2.6],
        ],
        (a, b, s) => tong(DEN, s * 0.78 + 0.05),
        { dinh: 0.8, day: 4.4 },
      );
      t.da(
        T([
          [-3.4, -3.8],
          [1.6, -3.9],
          [1, -3],
          [-2.6, -2.8],
        ]),
        DEN[5],
      ); // vệt loé đỉnh đầu
    },
    { dam: 0.3 },
  );
  v.vien(VIEN, { sang: 0.7, khuat: 0.94 });

  const cham = (a, b, c) => v.px(...D(a, b).map(Math.floor), c);
  if (p.mat) {
    const m = tron(0xff2c2c, 0xffd080, Math.max(0, (p.lua ?? 0) - 0.4));
    for (const [a, b, c] of [
      [1.4, -1.1, m],
      [2.4, -0.9, 0xfff0c0],
      [3.4, -0.7, m],
      [2.4, 0, 0x8c1018],
      [0.6, -1.8, DEN[0]],
    ])
      cham(a, b, c);
  } else for (const a of [1.2, 2.2, 3.2]) cham(a, -0.5, DEN[5]);
  cham(7.6, -0.4, DEN[0]);
  if (p.ham > 0.25) {
    for (const b of [2.3, 3.1]) cham(6.2, b, 0xfffbe8);
    if (p.ham > 0.7) cham(6.2, 4, 0xfffbe8);
  } else {
    v.net(
      T([
        [0, 2],
        [4, 2.3],
        [8, 2],
      ]),
      DEN[4],
    );
    if (p.luoi > 0) veLuoi(v, D(9.4, 1.6), p.luoi > 0.7 ? 6 : 3, SO_DO.dat, 0xff4a5a);
  }
  veCac(true);
  // đốm ở nửa sau chỉ hiện ở chỗ thân không che
  const che = new Uint8Array(v.w * v.h);
  for (let i = 0; i < che.length; i++) che[i] = v.s.data[i * 4 + 3] === 255 ? 1 : 0;
  const sau = new Tranh(64, 64);
  for (const l of lua)
    if (!l.truoc && l.co > 0.3) veLua(sau, Math.round(l.x), Math.round(l.y), l.co, l.pha, chet > 1);
  for (let i = 0; i < che.length; i++)
    if (!che[i] && sau.s.data[i * 4 + 3])
      v.s.data.set(sau.s.data.subarray(i * 4, i * 4 + 4), i * 4);
  bongRan(v, x, SO_DO.dat, 6);
  return v.s;
}

export const MA_XA_THU = {
  ma: "Q-59",
  w: 64,
  h: 64,
  rieng: "Bạnh mang gọi lửa",
  chu_thich:
    "Ma Xà Thủ 64x64, 39 khung: thở, trườn, lao, phóng cắn, trúng đòn, chết (lửa tắt dần), bạnh mang gọi lửa; hổ mang đen bóng, lòng mang đỏ, ba đốm lửa miếu bay quanh",
  ngay: "2026-12-24",
  soDo: SO_DO,
  xuong: (id, k) => xuongRan(id, k, SO_DO),
  ve: veMaXaThu,
};
