// Bạch Viên (Q-76), 40x40, bảy động tác. Vượn trắng CON đầu to: lúc nghỉ ngồi xếp chân lần chuỗi quả rừng đỏ, đi thì lon ton hai chân, chuỗi đung đưa.
// Đánh: quất chuỗi như roi; động tác riêng: NHẠI KINH, ngồi há miệng tụng, vòng âm toả ra.
// Bản hai nhịp ngồi trên phiến đá; ở đây bỏ phiến đá vì quái di chuyển thì đá sẽ trượt theo.
import { haiChan, haiTay, veVien, xuongVien } from "./xuong-vien.mjs";

const QUA = [0x5c0e18, 0xc02a28, 0xf05a48, 0xffb4a0];
const NGOI = { y: 4.4, chan: haiChan([5, 4]) };
const SO_DO = {
  rong: 40,
  dat: 34.4,
  hong: [16, 26.6],
  than: 1.4,
  dai: 6.4,
  co: [6.6, 0.02],
  dui: [4, 4.2],
  tay: [4.2, 4.4],
  chanX: [15.6, 18.6],
  tayV: [
    [5.6, 5],
    [7, 3.6],
  ],
  r: { hong: 4.6, bung: 4.8, vai: 4, so: 6.2, tay: 1.9, chan: 2.2 },
  saiDi: 5,
  saiChay: 7.6,
  truDi: 0.62,
  truChay: 0.5,
  nhac: 2.6,
  ngua: true,
  dong: {
    // ngồi lần chuỗi: hai tay nhích ngược nhau, gật gù
    tho: (k, t, p) => ({
      ...NGOI,
      y: NGOI.y - 0.4 * p.tho,
      dau: [0, -0.08, -0.12, -0.05][k],
      tay: haiTay([5, 4.4 + [0, 0.6, 1, 0.4][k]], [7.4, 3.8 - [0, 0.6, 1, 0.4][k]]),
    }),
    danh: (k) =>
      [
        { x: -1, y: 1, than: 0.1, tay: haiTay([-3, 6], [6, 4]) },
        {
          x: -1.6,
          y: 0.4,
          than: 0.24,
          dau: 0.1,
          ham: 0.5,
          chan: haiChan([-1.2, 1.4]),
          tay: haiTay([-5, -6], [7, 2]),
        },
        {
          x: 0.4,
          y: -0.4,
          than: -0.1,
          ham: 0.9,
          chan: haiChan([-1.8, 2]),
          tay: haiTay([4, -7.4], [-3, 6]),
        },
        {
          x: 1.2,
          y: 0.6,
          than: -0.3,
          dau: -0.06,
          ham: 1,
          chan: haiChan([-2.2, 2.6]),
          tay: haiTay([8.4, 0.6], [-5, 4]),
        },
        {
          x: 1,
          y: 1.2,
          than: -0.32,
          dau: -0.12,
          ham: 0.4,
          chan: haiChan([-1.8, 2.2]),
          tay: haiTay([7, 5], [-3, 6]),
        },
        { x: 0.2, y: 0.4, than: -0.06, tay: haiTay([6, 5], [5, 5]) },
      ][k],
    rieng: (k) => ({
      ...NGOI,
      than: [0, -0.06, 0.08, 0.02, 0.1, 0][k],
      dau: [-0.1, -0.16, 0.24, 0.1, 0.28, 0][k],
      ham: [0, 0.2, 1, 0.5, 1, 0.3][k],
      mat: k === 5 ? 1 : 0,
      tay: haiTay([5, 4.4 - (k % 2) * 0.8], [7.2, 3 + (k % 2) * 0.8]),
    }),
  },
};

/** Chuỗi quả từ `a` tới `b` võng xuống `vong`; `lech` 0..1 làm hạt trượt theo tay lần. */
function chuoi(v, a, b, vong, so, lech = 0) {
  for (let i = 0; i < so; i++) {
    const t = (i + lech) / so;
    const x = a[0] + (b[0] - a[0]) * t;
    const y = Math.min(33, a[1] + (b[1] - a[1]) * t + Math.sin(t * Math.PI) * vong);
    if (x < 1 || x > v.w - 3 || y < 1) continue;
    v.px(x, y, QUA[2]);
    v.px(x + 1, y, QUA[1]);
    v.px(x, y + 1, QUA[1]);
    v.px(x + 1, y + 1, QUA[0]);
    if (i % 3 === 0) v.px(x, y, QUA[3]);
  }
}

const VE = {
  w: 40,
  h: 40,
  soDo: SO_DO,
  R: [0x6a6258, 0x8e867a, 0xb4ac9e, 0xd2ccbe, 0xe8e4d8, 0xf6f4ec, 0xffffff],
  D: [0x6c3c30, 0xac7058, 0xd8987a, 0xf2bc9c, 0xffdcc4],
  mat: 0x7a4418,
  vien: 0x2a2224,
  duoi: { dai: [3, 3, 2.8, 2.4, 2], goc: 0.3, cong: -0.6, r: 1.1 },
  nguc: [0, 3.8, 3.6, 2.2],
  trenDau(v, x, D, r) {
    // chỏm lông tơ dựng trên đầu
    v.da([D(-1.8, -r + 1), D(-2.6, -r - 2.6), D(0, -r + 0.6)], this.R[4]);
    v.da([D(-0.6, -r + 1), D(0.6, -r - 2), D(1.4, -r + 0.8)], this.R[5]);
  },
  cam(v, x, k, id) {
    const [g, xa] = [x.chan[0].ban, x.chan[2].ban];
    if (id === "chet" && k > 1) return chuoi(v, [30, 32], [36, 32], 1, 4); // văng khỏi tay
    if (id === "danh" && k > 0 && k < 5) {
      const e = [
        null,
        [g[0] - 2, g[1] + 8, 1],
        [g[0] - 10, g[1] + 1, -3],
        [36, g[1] + 1, -2],
        [g[0] + 5, 32, 1],
      ][k];
      return chuoi(v, g, e, e[2], 6);
    }
    const lac =
      id === "di" || id === "chay" ? Math.sin((k / (id === "di" ? 8 : 6)) * 2 * Math.PI) : 0;
    chuoi(
      v,
      g,
      [xa[0] + 1, xa[1]],
      5 + lac * 0.8,
      6,
      id === "tho" || id === "rieng" ? (k % 2) * 0.5 : 0,
    );
  },
  sau(v, x, D, k, id) {
    if (id !== "rieng" || k < 2) return;
    // vòng âm: cung mở về phía trước miệng, lan xa dần
    const [a, b] = D(6, 3.4);
    for (const r of [k * 1.5, k * 1.5 + 3.4])
      for (let g = -0.8; g <= 0.8; g += 0.12) {
        const [m, n] = [a + Math.cos(g) * r, b + Math.sin(g) * r];
        if (m < 38 && n > 1) v.phu(m, n, 0xfff2c0, Math.max(0.15, 0.85 - r * 0.06));
      }
  },
};

export const BACH_VIEN = {
  ma: "Q-76",
  w: 40,
  h: 40,
  rieng: "Nhại kinh",
  chu_thich:
    "Bạch Viên 40x40, 39 khung: ngồi lần chuỗi, đi lon ton hai chân, chạy, quất chuỗi, trúng đòn, chết ngã ngửa chuỗi văng, nhại kinh toả vòng âm; vượn trắng con đầu to",
  ngay: "2026-12-24",
  soDo: SO_DO,
  xuong: (id, k) => xuongVien(id, k, SO_DO),
  ve: (id, k) => veVien(VE, id, k),
};
