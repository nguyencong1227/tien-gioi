// Hải U Linh (Q-27), 50x46: hồn thuỷ thủ thuyền đắm: nón lá rách, áo tơi kết rong, từ gối xuống là sương biển; chống sào treo chiếc đèn ma dụ thuyền vào bãi đá ngầm.
// Đánh (đứng xa phóng đạn): vụt sào, ngọn lửa đèn bay ra. Động tác riêng: ĐÈN DỤ THUYỀN, giơ đèn lên cao, quầng sáng nở rộng và sương tràn ra hai bên.
import { bam, tong, tron } from "../so-sanh-opus-56/net.mjs";
import { lop } from "./bon-chan.mjs";
import { haiChan, haiTay, xuongVien } from "./xuong-vien.mjs";
import { soKhung, theMoi, veCau, veNguoi, vetCao } from "./xuong-nguoi.mjs";
import { soDoNga } from "./giap.mjs";

const W = 50;
const H = 46;
const DAT = 40;
const PI = Math.PI;
const AO = [0x1a1430, 0x2c2450, 0x443a74, 0x5e5496, 0x8074b8, 0xa89cd8, 0xd4ccf2];
const TOI = [0x2a2a20, 0x4a4a34, 0x6e6c4a, 0x969068, 0xc0b88c]; // rơm mục
const RONG = [0x16383a, 0x2a6058, 0x4c9080];
const DEN = [0x6a58d8, 0xa8a0ff, 0xf4f0ff];
const SUONG = [0x8a86c8, 0xc8c8f0];
const GO = [0x2c2024, 0x5a443c, 0x8a6c58];
const NGA = [0, 1, 2, 4, 4, 4];
const SO_DO = {
  rong: W,
  dat: DAT,
  hong: [18, 27.6],
  than: 1.42,
  dai: 8.6,
  co: [6.4, -0.1],
  dui: [5.8, 6.4],
  tay: [5.6, 6],
  chanX: [15.6, 21],
  tayV: [
    [8, 2.4],
    [6, 5],
  ],
  r: { hong: 4.6, bung: 4.8, vai: 4.9, so: 4.6, tay: 1.9, chan: 1.8 },
  saiDi: 6.4,
  saiChay: 11,
  truDi: 0.62,
  truChay: 0.42,
  nhac: 1.2,
  ngua: true,
  dong: {
    di: (k, t) => ({
      y: -0.7 + 0.7 * Math.cos(t * 2 * PI),
      than: -0.04,
      tay: haiTay([8, 2.4 + 0.6 * Math.sin(t * 2 * PI)], [6, 5]),
      sao: -0.95 + 0.06 * Math.sin(t * 2 * PI),
    }),
    chay: (k, t) => ({
      y: -0.6 + 0.8 * Math.cos(t * 2 * PI),
      than: -0.36,
      dau: 0.16,
      tay: haiTay([9, 3], [-6, 4]),
      sao: -0.5 + 0.06 * Math.sin(t * 2 * PI),
    }),
    danh: (k) =>
      [
        { x: -0.6, y: 0.6, than: 0.02, tay: haiTay([6, 1], [6, 4]), sao: -1.3 },
        { x: -2, y: 1.6, than: 0.16, tay: haiTay([-1, -5], [4, 3]), sao: -2.1, to: 0.5 },
        { x: -2.4, y: 1.4, than: 0.2, tay: haiTay([-3, -7], [4, 2]), sao: -2.4, to: 1 },
        {
          x: 0.4,
          y: 1,
          than: -0.26,
          dau: 0.1,
          chan: haiChan([-2, 3]),
          tay: haiTay([9, 0], [-5, 4]),
          sao: -0.16,
          tat: 1,
        },
        {
          x: 0.4,
          y: 1.4,
          than: -0.22,
          dau: 0.06,
          chan: haiChan([-2, 3]),
          tay: haiTay([8.6, 3], [-4, 5]),
          sao: 0.12,
          tat: 1,
        },
        { x: 0, y: 0.4, than: -0.06, tay: haiTay([8, 3], [5, 5]), sao: -0.6, tat: 0.5 },
      ][k],
    rieng: (k) => {
      const n = [0.3, 0.7, 1, 1, 0.7, 0.3][k];
      return {
        y: -1.2 * n,
        than: 0.08 * n,
        dau: 0.2 * n,
        tay: haiTay([8, 2.4 - 8 * n], [6 - 8 * n, 5 - 4 * n]),
        sao: -0.95 - 0.1 * n,
        du: n + (k === 3 ? 0.12 : 0),
      };
    },
  },
};
/** Quầng sáng tròn quanh đèn, chỉ phủ mờ. */
function quang(v, [cx, cy], r, dam) {
  for (let y = Math.ceil(cy - r); y <= cy + r; y++)
    for (let x = Math.ceil(cx - r); x <= cx + r; x++) {
      const d = Math.hypot(x - cx, y - cy) / r;
      if (d > 1 || x < 1 || y < 1 || x > W - 2 || y > DAT) continue;
      const m = dam * (d > 0.72 ? 0.5 : 1);
      v.phu(x, y, DEN[1], v.dac(x, y) ? m * 0.5 : m);
    }
}
/** Đèn ma: khung sắt sáu cạnh, lửa tím bên trong; `sang` 0..1. */
function veDen(v, [cx, cy], sang) {
  for (let j = -4; j <= 4; j++)
    for (let i = -3; i <= 3; i++) {
      if (Math.abs(i) + Math.max(0, Math.abs(j) - 2) > 3) continue;
      const vien = Math.abs(i) === 3 || Math.abs(j) >= 3;
      const c = vien
        ? AO[Math.abs(j) === 4 ? 1 : i < 0 ? 4 : 2]
        : sang < 0.2
          ? AO[0]
          : Math.hypot(i, j - 0.5) < 1.5
            ? DEN[2]
            : tron(DEN[0], DEN[1], sang);
      v.px(cx + i, Math.min(DAT, cy + j), c);
    }
}
const VE = {
  w: W,
  h: H,
  soDo: SO_DO,
  R: AO,
  D: [0x161226, 0x2c2846, 0x54507c, 0x8a88b4, 0xc0c0e0],
  quan: AO,
  giay: AO,
  vay: { toi: 0.8, r: [4.8, 4], gau: [AO[1], AO[2], RONG[1]] },
  loe: 1.4,
  cheMat: true,
  mat: DEN[2],
  vien: 0x0a0818,
  mauThan(u, w) {
    if (Math.abs(u + 2.6 + w * 0.12) < 0.9) return GO[(Math.round(w) & 1) + 1]; // dây thừng thuyền
    return null;
  },
  trenThan(v, x) {
    // áo tơi: hai lớp rơm tua tủa choàng vai, rong bám rủ xuống
    lop(v, (t) => {
      for (const [u0, dai, m] of [
        [1.4, 7, 0],
        [4.4, 5, 0.16],
      ])
        for (let w = -6; w <= 6; w += 0.5) {
          const l = dai - Math.abs(w) * 0.25 + (bam(Math.round(w * 2), dai) - 0.5) * 3;
          for (let i = 0; i < l; i += 0.6) {
            const [a, b] = x.T(u0 - i, w * (0.72 + i * 0.05));
            if (b <= DAT && a > 1 && a < W - 2)
              t.px(
                a,
                b,
                tong(TOI, 0.72 + m - i * 0.07 - w * 0.03 - (Math.round(w * 2) % 3 ? 0 : 0.2)),
              );
          }
        }
    });
    for (const [w, l] of [
      [-3.4, 9],
      [1.4, 7],
      [4, 10],
    ])
      for (let i = 0; i < l; i++) {
        const [a, b] = x.T(4 - i, w + Math.sin(i * 0.9 + w) * 0.7);
        if (b < DAT) v.px(a, b, RONG[i % 3 === 0 ? 2 : 1]);
      }
  },
  trenDau(v, x, D, r) {
    // mặt tối trong bóng nón, khăn quấn cổ
    v.khoi([[...D(r * 0.3, r * 0.3), r * 0.86]], () => 0x0c0a1c, { dinh: 0.3 });
    lop(
      v,
      (t) => {
        // nón lá chóp thấp rộng vành, mép sứt
        for (let j = 0; j <= 7; j++) {
          const n = 0.8 + j * 1.28;
          for (let i = -n; i <= n; i += 0.5) {
            if (j === 7 && bam(Math.round(i), 3) > 0.72) continue;
            const q = 0.86 - (i / 9) * 0.34 - j * 0.03;
            const [a, b] = D(i + 0.2 - (x.p.xep === 1 ? 1.8 : 0), -r * 1.7 + j);
            if (b > DAT) continue;
            t.px(a, b, tong(TOI, q - (j % 3 === 2 ? 0.2 : 0)));
            t.px(a, Math.min(DAT, b + 0.5), tong(TOI, q - (j % 3 === 2 ? 0.2 : 0)));
          }
        }
      },
      { dam: 0.3 },
    );
  },
  cam(v, x, k, id) {
    const chet = id === "chet" ? k : 0;
    const t = k / soKhung(id);
    const g = x.chan[0].ban;
    let den;
    if (chet > 2) {
      // sào rơi nằm đất, đèn lăn ra trước, tắt dần
      v.net(
        [
          [26, DAT],
          [43, DAT - 1],
        ],
        GO[1],
      );
      den = [43, DAT - 4];
    } else {
      const goc =
        x.p.sao ??
        (id === "chet" ? [-1.2, -1, -0.5][k] : id === "trung" ? [-1.5, -1.2, -1][k] : -0.95);
      const [ux, uy] = [Math.cos(goc), Math.sin(goc)];
      const dai = Math.min(
        12,
        uy < 0 ? (g[1] - 4) / -uy : 99,
        ux > 0 ? (W - 6.4 - g[0]) / ux : (g[0] - 6.4) / Math.max(0.01, -ux),
      );
      const dau = [g[0] + ux * dai, g[1] + uy * dai];
      const duoi = [g[0] - ux * 7, Math.min(DAT, g[1] - uy * 7)];
      lop(v, (q) => {
        q.net([duoi, dau], GO[2]);
        q.net(
          [
            [duoi[0], duoi[1] + 1],
            [dau[0], dau[1] + 1],
          ].map(([a, b]) => [a, Math.min(DAT, b)]),
          GO[1],
        );
      });
      const du =
        id === "chay" ? -2 : id === "danh" ? [0, 1.4, 1, -1, 1, 0][k] : Math.sin(t * 2 * PI) * 0.8;
      den = [Math.max(5.4, Math.min(W - 6.4, dau[0] + du)), Math.min(DAT - 4, dau[1] + 6)];
      v.net([dau, [den[0], den[1] - 4]], GO[2]);
      v.khoi([[...g, 1.6]], (a, b, s) => tong(VE.D, s), { dinh: 0.3, day: 1.6 });
    }
    x.den = den.map(Math.round);
    veDen(v, x.den, chet > 4 ? 0 : chet > 3 ? 0.4 : 1);
  },
  sau(v, x, D, k, id) {
    const n = soKhung(id);
    const t = k / n;
    const chet = id === "chet" ? k : 0;
    const r = SO_DO.r.so;
    if (chet < 3)
      for (const e of [r * 0.2, r * 0.8]) {
        const [a, b] = D(e, r * 0.3).map(Math.floor);
        v.px(a, b, x.p.mat ? DEN[2] : DEN[0]);
        if (x.p.mat) v.px(a, b + 1, DEN[0]);
      }
    if (id !== "chet") {
      // từ gối xuống loãng thành sương biển
      for (let y = DAT - 9; y <= DAT + 2; y++)
        for (let a = 1; a < W - 1; a++) {
          if (!v.dac(a, y) || Math.hypot(a - x.den[0], y - x.den[1]) < 5) continue;
          const q = (y - DAT + 9) / 9;
          const s = 0.5 + 0.5 * Math.sin(a * 0.8 + (t + y * 0.07) * 2 * PI);
          v.s.set(a, y, tron(v.mau(a, y), SUONG[0], q * 0.6), Math.round(255 - q * (70 + s * 110)));
        }
      const tran = (x.p.du ?? 0) * 9;
      for (let i = 0; i < 9; i++) {
        const q = (t + i / 9) % 1;
        const rong = 11 + tran;
        const a = x.hong[0] + (i / 4 - 1) * rong - (id === "chay" ? q * 6 : 0);
        for (let j = -3; j <= 3; j++) {
          const [m, y] = [a + j, DAT - (i % 2) - Math.sin(q * PI) * 2];
          if (m > 1 && m < W - 2 && !v.dac(Math.round(m), Math.round(y)))
            v.phu(m, y, SUONG[Math.abs(j) < 2 ? 1 : 0], 0.55 - Math.abs(j) * 0.09);
        }
      }
    }
    // quầng đèn thở theo nhịp
    if (chet < 4 && !x.p.tat)
      quang(v, x.den, 7 + Math.sin(t * 2 * PI) * 0.8 + (x.p.to ?? 0) * 2 + (x.p.du ?? 0) * 6, 0.24);
    if (x.p.du > 0.6)
      for (let i = 0; i < 8; i++) {
        // tia sáng quay quanh đèn
        const g = ((i + t * 2) / 8) * 2 * PI;
        for (let j = 7; j < 7 + 7 * x.p.du; j++) {
          const [a, b] = [x.den[0] + Math.cos(g) * j, x.den[1] + Math.sin(g) * j];
          if (a > 1 && b > 1 && a < W - 2 && b < DAT)
            v.phu(a, b, DEN[j % 3 ? 1 : 2], v.dac(Math.round(a), Math.round(b)) ? 0.3 : 0.75);
        }
      }
    if (id === "danh" && k === 3) {
      vetCao(v, [24, 24], 19, -1.5, 0.1, [DEN[0], DEN[2]], 3.4);
      veCau(v, [43, 17], 3, DEN, 4);
    }
    if (id === "danh" && k === 4) veCau(v, [44, 17], 2.4, DEN, 9);
    if (chet > 2)
      for (let i = 0; i < 6; i++) {
        // hồn thoát lên thành đốm lửa ma
        const [a, b] = [10 + i * 5, 32 - (k - 3) * 7 - bam(i, 4) * 7];
        v.phu(a, b, DEN[1], 0.8 - (k - 3) * 0.15);
        v.phu(a, b + 1, DEN[0], 0.6);
      }
  },
};
export const HAI_U_LINH = {
  ma: "Q-27",
  the: theMoi("Q-27", "Hải U Linh", W, H),
  w: W,
  h: H,
  rieng: "Đèn dụ thuyền",
  chu_thich:
    "Hải U Linh 50x46, 39 khung: thuỷ thủ ma nón lá, áo tơi, sào treo đèn; lướt trên sương, vụt sào phóng lửa đèn, trúng đòn, chết đèn lăn tắt dần, giơ đèn cao cho quầng sáng và sương nở ra",
  ngay: "2026-12-24",
  soDo: SO_DO,
  xuong: (id, k) => xuongVien(id, k, soDoNga(SO_DO, id, k, NGA)),
  ve: (id, k) => veNguoi({ ...VE, soDo: soDoNga(SO_DO, id, k, NGA) }, id, k),
};
