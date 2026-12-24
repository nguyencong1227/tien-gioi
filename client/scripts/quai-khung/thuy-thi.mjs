// Thủy Thi (Q-28), 68x58: xác chết đuối ngâm lâu dưới đáy hồ, bụng trương phềnh, da xanh nhợt, một mắt lồi, rong quấn khắp người; nước rỉ tới đâu đi tới đó.
// Đánh: dang hai tay rồi ÔM sập tới. Động tác riêng: Ộc NƯỚC, bụng phồng căng rồi phun ra một luồng nước đục.
import { bam, tong } from "../so-sanh-opus-56/net.mjs";
import { lop } from "./bon-chan.mjs";
import { haiChan, haiTay, xuongVien } from "./xuong-vien.mjs";
import { soKhung, theMoi, veNguoi } from "./xuong-nguoi.mjs";
import { soDoNga } from "./giap.mjs";
import { veToe, veVung } from "./nuoc.mjs";

const W = 68;
const H = 58;
const DAT = 51;
const PI = Math.PI;
const DA = [0x1e3436, 0x34524f, 0x4e736c, 0x6e968a, 0x94b8a8, 0xbcd6c4, 0xe0eedc];
const QUAN = [0x181c2c, 0x283048, 0x3c4864, 0x566684, 0x7486a0];
const RONG = [0x14302a, 0x24563c, 0x3e8050, 0x6cae6c];
const NUOC = [0x23544e, 0x44867a, 0x86c0ac, 0xdcf4e4];
const NGA = [0, 1, 3, 4, 4, 4];
const SO_DO = {
  rong: W,
  dat: DAT,
  hong: [28, 34.6],
  than: 1.12,
  dai: 11,
  co: [9.4, -0.36],
  dui: [7.4, 8.4],
  tay: [9.6, 10.4],
  chanX: [23, 32],
  tayV: [
    [7, 17],
    [10, 15],
  ],
  r: { hong: 8.6, bung: 11, vai: 7.4, so: 6.8, tay: 3, chan: 4 },
  saiDi: 8,
  saiChay: 12,
  truDi: 0.7,
  truChay: 0.56,
  nhac: 3,
  ngua: true,
  dong: {
    di: (k, t) => ({
      y: 0.8 - 0.8 * Math.cos(t * 4 * PI),
      than: 0.06 * Math.sin(t * 2 * PI),
      dau: -0.12 * Math.sin(t * 2 * PI + 0.6),
      tay: haiTay([7 - 5 * Math.cos(t * 2 * PI), 17], [10 + 4 * Math.cos(t * 2 * PI), 15]),
      tho: 0.5 + 0.5 * Math.cos(t * 4 * PI),
    }),
    chay: (k, t) => ({
      y: 0.4 - 1.2 * Math.abs(Math.sin(t * 2 * PI)),
      than: -0.16 + 0.05 * Math.sin(t * 2 * PI),
      dau: 0.2,
      ham: 0.6,
      tay: haiTay([15, 4 + 2 * Math.sin(t * 2 * PI)], [17, 1 - 2 * Math.sin(t * 2 * PI)]),
      tho: 1 - Math.abs(Math.sin(t * 2 * PI)),
    }),
    danh: (k) =>
      [
        { x: -1, y: 1, than: 0.06, ham: 0.2, tay: haiTay([10, 11], [13, 8]) },
        { x: -3, y: 2, than: 0.24, dau: 0.1, ham: 0.6, tay: haiTay([4, -12], [13, -12]) },
        { x: -3, y: 1, than: 0.32, dau: 0.2, ham: 1, tay: haiTay([8, -15], [15, -12]) },
        {
          x: 1,
          y: 3,
          than: -0.24,
          dau: 0.16,
          ham: 1,
          chan: haiChan([-3, 5]),
          tay: haiTay([18, 3], [18, -1]),
        },
        {
          x: 1,
          y: 4,
          than: -0.3,
          dau: 0.06,
          ham: 0.5,
          chan: haiChan([-3, 5]),
          tay: haiTay([12, 9], [13, 6]),
        },
        { x: 0, y: 1.6, than: -0.08, chan: haiChan([-1, 2]), tay: haiTay([9, 15], [12, 12]) },
      ][k],
    rieng: (k) =>
      [
        { y: 1, than: 0.02, dau: -0.1, tho: 2, tay: haiTay([12, 9], [14, 7]) },
        { x: -2, y: 1.6, than: 0.2, dau: 0.1, tho: 5, ham: 0.2, tay: haiTay([12, 7], [13, 5]) },
        { x: -2, y: 1, than: 0.3, dau: 0.26, tho: 7, ham: 0.4, tay: haiTay([11, 5], [12, 3]) },
        {
          x: -1,
          y: 2,
          than: -0.2,
          dau: 0.1,
          tho: -1,
          ham: 1.5,
          tay: haiTay([-4, 14], [10, 15]),
          oc: 1,
        },
        {
          x: -1,
          y: 2.6,
          than: -0.26,
          dau: 0,
          tho: -3,
          ham: 1.5,
          tay: haiTay([-3, 15], [10, 15]),
          oc: 2,
        },
        { y: 1.6, than: -0.1, dau: -0.2, tho: -2, ham: 0.5, oc: 3 },
      ][k],
  },
};
const VE = {
  w: W,
  h: H,
  R: DA,
  D: [0x2c4a48, 0x4e736c, 0x7aa294, 0xa8c8b4, 0xd4e6d2],
  ao: DA,
  quan: QUAN,
  giay: [0x2c4a48, 0x4e736c, 0x7aa294, 0xa8c8b4],
  loe: 0.92,
  mat: 0x101418,
  vien: 0x0a1618,
  cheMat: true,
  mauThan(u, w, s) {
    // cạp quần rách + dây thừng, da bụng căng có gân tím, khâu ngực áo còn sót
    if (u < -7.4 - Math.sin(w * 1.1) * 0.9) return tong(QUAN, s * 0.92);
    if (u < -6.2 - Math.sin(w * 1.1) * 0.9) return 0x8a7450;
    if (u > 4.4 + Math.sin(w * 1.6) * 1.3) return tong(QUAN, s * 0.9 + 0.12); // vai áo rách
    const gan =
      Math.abs(w - 2 - Math.sin(u * 0.8) * 1.6) < 0.5 ||
      Math.abs(w + 3 + Math.sin(u * 0.9 + 2) * 1.8) < 0.5;
    if (gan && u > -5 && bam(Math.round(u), Math.round(w), 9) < 0.7) return 0x5c7c86;
    return tong(DA, s * 0.88 + (w > 1 ? 0.1 : 0) + 0.02);
  },
  trenThan(v, x, k, id) {
    // rong quấn chéo thân và rủ dưới bụng, đung đưa
    const lac = Math.sin((k / soKhung(id)) * 2 * PI);
    for (const [u0, w0, l] of [
      [6, -5, 15],
      [6, 0, 11],
      [3, 5, 9],
      [-4, -7, 8],
    ])
      for (let i = 0; i < l; i++) {
        const [a, b] = x.T(u0 - i, w0 + Math.sin(i * 0.7 + u0) * 1.1 + (lac * i) / l);
        if (b >= DAT || a < 3 || a > W - 4) continue;
        v.px(a, b, RONG[i % 4 === 0 ? 3 : 2]);
        v.px(a + 1, b, RONG[i % 3 === 0 ? 0 : 1]);
      }
  },
  trenDau(v, x, D, r) {
    // má xệ, tóc rong bết xuống gáy
    lop(v, (t) =>
      t.khoi(
        [[...D(r * 0.3, r * 0.6 + x.p.ham * r * 0.3), r * 0.62]],
        (a, b, s) => tong(VE.D, s * 0.8),
        { dinh: 0.4, day: 2.4 },
      ),
    );
    lop(
      v,
      (t) =>
        t.khoi(
          [
            [...D(-r * 0.5, -r * 0.62), r * 0.56, ...D(r * 0.4, -r * 0.92), r * 0.26],
            [...D(-r * 0.8, -r * 0.2), r * 0.4, ...D(-r * 0.96, r * 0.8), r * 0.24],
          ],
          (a, b, s) => tong(RONG, s * 0.9 + Math.sin(a * 1.4) * 0.1),
          { dinh: 0.4, day: 2.2 },
        ),
      { dam: 0.4 },
    );
  },
  sau(v, x, D, k, id) {
    const r = SO_DO.r.so;
    const t = k / soKhung(id);
    const chet = id === "chet" ? k : 0;
    const cham = (a, b, c) => v.px(...D(a, b).map(Math.floor), c);
    // mắt gần lồi to trắng đục, mắt xa híp
    if (x.p.mat) {
      for (let j = -2; j <= 2; j++)
        for (let i = -2; i <= 2; i++) {
          const d = Math.hypot(i, j);
          if (d < 2.4)
            cham(
              r * 0.3 + i,
              -r * 0.16 + j,
              d > 1.7 ? DA[1] : i < 0 && j < 0 ? 0xffffff : 0xe8ecc8,
            );
        }
      cham(r * 0.3 + 0.6, -r * 0.1, 0x101418);
      cham(r * 0.3 + 0.6, -r * 0.1 + 1, 0x101418);
    } else
      for (const i of [-1.6, -0.8, 0, 0.8, 1.6])
        cham(r * 0.3 + i, -r * 0.1 + Math.abs(i) * 0.4, DA[0]);
    cham(r * 0.9, -r * 0.1, DA[0]);
    cham(r * 0.9, r * 0.04, x.p.mat ? 0xe8ecc8 : DA[1]);
    // miệng trễ, rỉ nước
    const ha = Math.max(0, x.p.ham) * r * 0.4;
    for (let j = 0; j <= ha + 0.4; j += 0.7)
      for (let i = r * 0.3; i <= r * 0.92; i += 0.7) cham(i, r * 0.5 + j, 0x14141e);
    if (ha > 1) for (const i of [r * 0.36, r * 0.8]) cham(i, r * 0.5, 0xd8dcb0);
    const mieng = D(r * 0.95, r * 0.6 + ha * 0.6);
    // vũng nước theo chân
    const cx = chet > 2 ? 32 : x.hong[0] + 1;
    veVung(
      v,
      cx,
      DAT + 0.4,
      chet > 2 ? 24 + (k - 3) * 2 : 15 + (x.p.oc ? 4 : 0),
      1.9,
      NUOC,
      t,
      0.35,
    );
    // nước rỏ từ bụng, khuỷu tay, cằm
    if (chet < 3)
      for (const [i, q] of [x.chan[0].ban, x.T(-6, 9), mieng].entries()) {
        const y = q[1] + 2 + ((t + i / 3) % 1) * 10;
        if (y < DAT) {
          v.phu(q[0], y, NUOC[3], 0.95);
          v.phu(q[0], y - 1, NUOC[2], 0.7);
        }
      }
    if (id === "chay" || id === "di")
      for (const c of [x.chan[1], x.chan[3]])
        if (c.cham) veToe(v, [c.ban[0], DAT], 3, (t * 2) % 1, 5, NUOC, DAT);
    if (id === "danh" && k === 3) {
      veToe(v, [52, 34], 9, 0.9, 13, NUOC, DAT);
      for (let i = -5; i <= 5; i++) {
        // hai cánh tay khép sập: vệt nước vòng cung trước mặt
        const g = i * 0.17;
        for (const d of [0, 1])
          v.phu(45 + Math.cos(g) * (15 + d), 27 + Math.sin(g) * 14, NUOC[3 - d], 0.85);
      }
    }
    if (id === "danh" && k === 4) veToe(v, [52, 36], 7, 0.6, 9, NUOC, DAT);
    if (chet === 3) veToe(v, [30, DAT - 2], 12, 1, 17, NUOC, DAT);
    if (chet === 4) veToe(v, [30, DAT - 2], 8, 0.7, 9, NUOC, DAT);
    if (x.p.oc && x.p.oc < 3) {
      // luồng nước đục vọt ra rồi rơi thành vũng
      const xa = x.p.oc === 1 ? 14 : 19;
      const [mx, my] = mieng;
      for (let i = 0; i < xa; i += 0.5) {
        const y = my + (i / xa) ** 2 * (DAT - my) * (x.p.oc === 1 ? 0.55 : 1);
        const day = 1.2 + (i / xa) * 2;
        for (let j = -day; j <= day; j++) {
          const [a, b] = [mx + i, y + j];
          if (a < W - 2 && b <= DAT + 1)
            v.phu(
              a,
              b,
              NUOC[j < -day * 0.4 ? 3 : bam(Math.round(i), Math.round(j), k) > 0.6 ? 1 : 2],
              0.94,
            );
        }
      }
      veToe(v, [Math.min(W - 9, mx + xa), x.p.oc === 1 ? 40 : DAT], 7, 0.8, 8, NUOC, DAT);
    }
    if (x.p.oc > 1) veVung(v, 56, DAT + 0.6, 9, 1.6, NUOC, t, 0.5);
  },
};
/** Nằm xuống thì nước thoát, bụng xẹp dần. */
const soDo = (id, k) => {
  const s = soDoNga(SO_DO, id, k, NGA);
  const b = id === "chet" ? [11, 11, 10.4, 9.6, 8.8, 8.4][k % 6] : 11;
  return { ...s, r: { ...s.r, bung: b, hong: Math.min(s.r.hong, b - 0.4) } };
};
export const THUY_THI = {
  ma: "Q-28",
  the: theMoi("Q-28", "Thủy Thi", W, H),
  w: W,
  h: H,
  rieng: "Ộc nước",
  chu_thich:
    "Thủy Thi 68x58, 39 khung: xác trương bụng căng quấn rong, lê bước rỉ nước, chạy vươn tay, dang tay ôm sập, trúng đòn, chết ngã bụng xẹp nước tràn, phồng bụng rồi ộc luồng nước đục",
  ngay: "2026-12-24",
  soDo: SO_DO,
  xuong: (id, k) => xuongVien(id, k, soDo(id, k)),
  ve: (id, k) => veNguoi({ ...VE, soDo: soDo(id, k) }, id, k),
};
