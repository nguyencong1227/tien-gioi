// Xích Mãng con (Q-11), 32x32, bảy động tác. Rắn đỏ non: thân mập ngắn, vảy lưng có chấm vàng, bụng ngà, đầu to so với thân; động tác riêng: CUỘN MÌNH rung đuôi.
import { tong, Tranh } from "../so-sanh-opus-56/net.mjs";
import { he, lop } from "./bon-chan.mjs";
import { toThan, xuongRan } from "./xuong-ran.mjs";

const DO = [0x3a0a14, 0x6a1220, 0x9c1c28, 0xcc3034, 0xea5644, 0xff9066];
const NGA = [0x8a5a3c, 0xc89a62, 0xecd096, 0xfff2cc];
const VIEN = 0x1c0610;

export const SO_DO = {
  co_the: 1,
  dat: 27.4,
  than: [3.6, 16.4],
  song: 8.4,
  bien: 1.9,
  dau: [20.6, 12.6],
  caoDau: 2.6,
  saiDi: 8.4,
  saiChay: 8.4,
  cuon: [13.4, 8.4, 3.5, 1.62],
  r: (s) => (s < 0.5 ? 0.7 + 2.4 * Math.sin((s / 0.5) * Math.PI * 0.5) : 3.1 - (s - 0.5) * 1.9),
  // cuộn: rút thân -> khoanh -> đầu thu giữa vòng, rung đuôi, thè lưỡi -> duỗi ra
  rieng(k) {
    return [
      { cuon: 0.45, dau: [-2.4, 0.6], cong: 1, luoi: 0 },
      { cuon: 1, dau: [-3.4, 0.2], cong: 0.8, goc: -0.05, duoi: 0.7 },
      { cuon: 1, dau: [-3.8, 1.2], cong: 0.8, goc: 0.05, duoi: 1.15, luoi: 1, phong: 1 },
      { cuon: 1, dau: [-3, 0.6], cong: 0.8, goc: 0.1, duoi: 0.8, ham: 0.6, phong: 1 },
      { cuon: 1, dau: [-3.8, 1.3], cong: 0.8, goc: 0.02, duoi: 1.2, luoi: 0.6, phong: 0.6 },
      { cuon: 0.5, dau: [-2.4, 1], cong: 1, duoi: 0.3 },
    ][k];
  },
};
const BUOC = { di: { tru: 1, sai: SO_DO.saiDi }, chay: { tru: 1, sai: SO_DO.saiChay } };

export function veRanCon(id, k) {
  const v = new Tranh(32, 32);
  const x = xuongRan(id, k, SO_DO);
  const { p, dau } = x;
  toThan(
    v,
    x,
    ({ s, dai, bung, ngang, sang, nz }) => {
      if (bung) return tong(NGA, sang * 0.75 + 0.24 - (Math.round(dai) % 3 === 0 ? 0.24 : 0));
      // chấm vàng dọc lưng, cách đều theo thân; đuôi sẫm dần
      if (Math.abs(ngang + 0.35) < 0.3 && dai % 5 < 1.3 && nz > 0.6 && s > 0.12 && s < 0.94)
        return 0xffc84a;
      return tong(DO, sang * 0.92 - (s < 0.14 ? 0.14 : 0) - (Math.round(dai) % 2 ? 0.05 : 0));
    },
    { ngua: p.ngua },
  );

  const D = he(dau, p.goc);
  lop(
    v,
    (t) => {
      const h = p.ham * 0.75;
      const H = (a, b) =>
        D(
          -0.4 + (a + 0.4) * Math.cos(h) - (b - 1) * Math.sin(h),
          1 + (a + 0.4) * Math.sin(h) + (b - 1) * Math.cos(h),
        );
      if (p.ham > 0.25) t.da([D(-0.4, 0.4), D(4.6, 0.4), H(4.2, 1.4), H(-0.4, 1.8)], 0x7a1030);
      t.khoi([[...H(-0.2, 1.5), 1.1, ...H(3.2, 1.4), 0.7]], (a, b, s) => tong(NGA, s * 0.7 + 0.2), {
        dinh: 0.3,
        day: 1.3,
      });
      t.khoi(
        [
          [...D(-1.2, -0.2), 2.6, ...D(0.6, -0.2), 2.5],
          [...D(0.6, 0), 2.2, ...D(3.8, 0.2), 1.3],
        ],
        (a, b, s) => tong(DO, s * 0.9 + 0.08),
        { dinh: 0.5, day: 2.6 },
      );
    },
    { dam: 0.4 },
  );
  v.vien(VIEN, { sang: 0.72, khuat: 0.92 });

  const cham = (a, b, c) => v.px(...D(a, b).map(Math.floor), c);
  if (p.mat) {
    cham(0.4, -1.4, DO[0]);
    cham(1.5, -1.2, DO[0]);
    cham(1.7, -0.2, 0x240608);
    cham(0.8, -0.3, 0xffd63e);
  } else {
    cham(0.7, -0.3, DO[0]);
    cham(1.7, -0.1, DO[0]);
  }
  cham(-1.6, -1.6, 0xffc84a);
  if (p.ham > 0.25) {
    cham(3.6, 1.5, 0xfff8e8);
    if (p.ham > 0.7) cham(3.6, 2.3, 0xfff8e8);
  } else if (p.luoi > 0) {
    // lưỡi chẻ, vẽ sau viền
    const g = D(5.2, 1).map(Math.floor);
    const dai = p.luoi > 0.7 ? 3 : 2;
    for (let i = 0; i < dai; i++) v.px(Math.min(30, g[0] + i), g[1], 0xff5a86);
    if (p.luoi > 0.7) {
      v.px(Math.min(30, g[0] + dai), g[1] - 1, 0xff5a86);
      v.px(Math.min(30, g[0] + dai), Math.min(g[1] + 1, 28), 0xff5a86);
    }
  }
  const xs = x.diem.filter((q) => q.dat).map((q) => q.x);
  const [a, b] = [Math.min(...xs), Math.max(...xs)];
  v.bong((a + b) / 2 + 0.5, 27.8, (b - a) / 2 + 3, 1.6, 76);
  return v.s;
}

export const RAN_CON = {
  ma: "Q-11",
  w: 32,
  h: 32,
  rieng: "Cuộn mình",
  chu_thich:
    "Xích Mãng con 32x32, 39 khung: thở thè lưỡi, trườn, lao, phóng cắn, trúng đòn, chết lật bụng, cuộn mình rung đuôi; đỏ son chấm vàng, bụng ngà",
  ngay: "2026-12-24",
  soDo: SO_DO,
  buoc: BUOC,
  xuong: (id, k) => xuongRan(id, k, SO_DO),
  ve: veRanCon,
};
