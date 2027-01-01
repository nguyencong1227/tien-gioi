// Thanh Lân Xà (Q-57), 64x64, bảy động tác. Rắn đầm lạnh: thân thon lam nhạt có khoang, hai sừng nhú, vây má trong mờ, tinh thể lạnh quanh mình; động tác riêng: PHUN SƯƠNG GIÁ.
import { bam, tong, Tranh } from "../so-sanh-opus-56/net.mjs";
import { he, lop } from "./bon-chan.mjs";
import { bongRan, hamDuoi, phaCua, toThan, veLuoi, xuongRan } from "./xuong-ran.mjs";

const LAM = [0x12263e, 0x1f4560, 0x346e8a, 0x559cb0, 0x84c4cc, 0xb6e4e2, 0xeafcf6];
const BUNG = [0x6e8ea0, 0xa8c6cc, 0xd8eeea, 0xfafffc];
const SUNG = [0x5a6a88, 0xa8b8cc, 0xf0f6fa];
const VAY = [0x3c78c0, 0x78b8f0, 0xc8ecff];
const VIEN = 0x081424;

export const SO_DO = {
  co_the: 1.8,
  dat: 56.4,
  than: [5.6, 34],
  song: 14.6,
  bien: 4.8,
  dau: [42, 25],
  caoDau: 4.8,
  saiDi: 14.6,
  saiChay: 14.6,
  truDi: 1,
  truChay: 1,
  cuon: [27, 17, 7, 1.62],
  r: (s) => (s < 0.5 ? 0.8 + 3.8 * Math.sin((s / 0.5) * Math.PI * 0.5) : 4.6 - (s - 0.5) * 1.2),
  // hít vào ngửa cổ -> phồng họng -> chúi phun -> phun mạnh -> tàn -> về thế
  rieng(k) {
    return [
      { dau: [-2.6, -0.6], goc: 0.16, cong: 1.2, vay: 0.6 },
      { dau: [-5, -1.6], goc: 0.36, cong: 1.4, vay: 1, phong: 2.4 },
      { dau: [-1, 1], goc: -0.06, cong: 0.9, vay: 1, ham: 0.8, suong: 0.55, phong: 1 },
      { dau: [-0.4, 2], goc: -0.12, cong: 0.8, vay: 1, ham: 1, suong: 1 },
      { dau: [-1, 1.4], goc: -0.06, cong: 0.9, vay: 0.7, ham: 0.6, suong: 0.75 },
      { dau: [-0.8, 0.4], cong: 1, vay: 0.4, suong: 0.3 },
    ][k];
  },
};

export function veThanhLanXa(id, k) {
  const v = new Tranh(64, 64);
  const x = xuongRan(id, k, SO_DO);
  const { p, dau } = x;
  const t0 = phaCua(id, k);
  toThan(
    v,
    x,
    ({ s, dai, bung, ngang, sang, nz }) => {
      if (bung) return tong(BUNG, sang * 0.8 + 0.2 - (Math.round(dai) % 3 === 0 ? 0.2 : 0));
      const khoang = dai % 7.5 < 2.2 && ngang < 0.5; // khoang lam sẫm
      const bang = nz > 0.86 && bam(Math.round(dai / 2), Math.round(ngang * 3), 7) > 0.84;
      if (bang) return LAM[6];
      return tong(LAM, sang * 0.86 + 0.12 - (khoang ? 0.3 : 0) - (s < 0.1 ? 0.12 : 0));
    },
    { ngua: p.ngua },
  );

  const D = he(dau, p.goc);
  const T = (q) => q.map(([a, b]) => D(a, b));
  const xoe = p.ngua > 0 ? 0.1 : (p.vay ?? (id === "danh" ? 0.9 : id === "chay" ? 0.2 : 0.45));
  // vây má: ba tia xoè ra sau gáy, màng trong mờ
  const tia = [-0.5, 0.05, 0.6].map((g) => {
    const goc = Math.PI + g * (0.5 + xoe) - 0.25;
    const l = 5 + xoe * 4.4;
    return [-2.4 + Math.cos(goc) * l, 0.4 + Math.sin(goc) * l];
  });
  v.da(T([[-1.6, -2.4], tia[2], tia[1], tia[0], [-1.6, 2.8]]), VAY[0]);
  for (const c of tia) v.net(T([[-2, 0.4], c]), VAY[2]);
  lop(
    v,
    (t) => {
      const H = hamDuoi(D, -1.4, 1.7, p.ham * 0.7);
      if (p.ham > 0.25) t.da([D(-1.4, 0.8), D(8.2, 1), H(7.8, 2.2), H(-1.4, 2.8)], 0x5a1c4a);
      t.khoi([[...H(-1, 2.6), 1.6, ...H(6.6, 2.5), 1]], (a, b, s) => tong(BUNG, s * 0.7 + 0.26), {
        dinh: 0.4,
        day: 1.8,
      });
      // đầu thon dài
      t.khoi(
        [
          [...D(-2.2, -0.4), 3.9, ...D(0.8, -0.5), 3.9],
          [...D(0.8, -0.1), 3.3, ...D(7, 0.6), 1.9],
        ],
        (a, b, s) => tong(LAM, s * 0.86 + 0.16),
        { dinh: 0.7, day: 3.8 },
      );
      t.da(
        T([
          [-4.6, -0.6],
          [0.6, -0.8],
          [0.6, 0.2],
          [-4, 1],
        ]),
        LAM[2],
      );
    },
    { dam: 0.45 },
  );
  // hai sừng nhú cong ra sau
  for (const [a, c] of [
    [1, SUNG[0]],
    [-1.2, SUNG[1]],
  ]) {
    v.da(
      T([
        [a - 1.2, -3],
        [a - 2.6, -7.2],
        [a - 0.6, -5.6],
        [a + 1, -3],
      ]),
      c,
    );
    v.px(...D(a - 2, -6).map(Math.floor), SUNG[2]);
  }
  v.vien(VIEN, { sang: 0.7, khuat: 0.92 });

  const cham = (a, b, c) => v.px(...D(a, b).map(Math.floor), c);
  if (p.mat) {
    for (const [a, b, c] of [
      [1.4, -1.1, 0xa8d0ff],
      [2.4, -1, 0x101c5c],
      [3.3, -0.9, 0x3a6cf0],
      [1.6, -0.1, 0x3a6cf0],
      [2.5, 0, 0x101c5c],
      [0.8, -2, LAM[0]],
      [2, -1.9, LAM[0]],
      [3.2, -1.7, LAM[0]],
    ])
      cham(a, b, c);
  } else for (const a of [1, 2, 3]) cham(a, -0.4, LAM[0]);
  cham(7.6, -0.2, LAM[0]);
  if (p.ham > 0.25) for (const b of [2.2, 3]) cham(6, b, 0xffffff);
  else {
    v.net(
      T([
        [0, 1.8],
        [4, 2.1],
        [7.6, 1.8],
      ]),
      LAM[0],
    );
    if (p.luoi > 0) veLuoi(v, D(9.2, 1.4), p.luoi > 0.7 ? 6 : 3, SO_DO.dat, 0xc860d8);
  }

  // sương giá: luồng loe dần từ miệng, chạm đất thì toả
  if (p.suong) {
    const m = D(8, 2);
    for (let i = 0; i < 84 * p.suong; i++) {
      const xa = bam(i, k, 51) ** 0.7;
      const lech = bam(i, k, 53) - 0.5;
      // đầu luồng bo tròn, chừa chỗ cho hạt to nhất: dồn vào một cột thì nhìn như bị cắt ở mép khung
      const toi = 59 - (lech * 2) ** 2 * 7;
      const [a, b] = [
        m[0] + xa * (toi - m[0]) * Math.min(1, 0.5 + p.suong),
        Math.min(m[1] + xa * 16 + lech * (3 + xa * 17), SO_DO.dat - 1),
      ];
      const R = 1 + xa * 2.4 * bam(i, k, 55);
      for (let dy = -3; dy <= 3; dy++)
        for (let dx = -3; dx <= 3; dx++)
          if (Math.hypot(dx, dy) <= R && a + dx < 63)
            v.phu(a + dx, b + dy, Math.hypot(dx, dy) < R * 0.5 ? 0xffffff : 0xc4ecfc, 0.5);
    }
  }
  // tinh thể lạnh lơ lửng quanh mình, trôi lên theo pha
  if (p.ngua === 0)
    for (let i = 0; i < 4; i++) {
      const t = (t0 + i / 4) % 1;
      const a = [6, 20, 31, 55][i] + Math.sin((t + i) * 6.28) * 1.4;
      const b = 44 - t * 16 - (i % 2) * 6;
      const mo = Math.sin(t * Math.PI);
      if (mo < 0.25 || v.dac(Math.round(a), Math.round(b))) continue;
      v.phu(a, b, 0xffffff, 0.9 * mo);
      for (const [dx, dy] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ])
        v.phu(a + dx, b + dy, 0xb0ecff, 0.5 * mo);
    }
  bongRan(v, x, SO_DO.dat, 5);
  return v.s;
}

export const THANH_LAN_XA = {
  ma: "Q-57",
  w: 64,
  h: 64,
  rieng: "Phun sương giá",
  chu_thich:
    "Thanh Lân Xà 64x64, 39 khung: thở, trườn, lao, phóng cắn, trúng đòn, chết lật bụng, phun sương giá; thân thon lam nhạt có khoang, hai sừng nhú, vây má xoè",
  ngay: "2026-12-24",
  soDo: SO_DO,
  xuong: (id, k) => xuongRan(id, k, SO_DO),
  ve: veThanhLanXa,
};
