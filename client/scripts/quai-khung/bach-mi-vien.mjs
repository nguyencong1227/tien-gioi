// Bạch Mi Viên Tôn (Q-81), 48x48, bảy động tác. Vượn xám bạc LƯNG CÒNG, bờm gáy dựng, LÔNG MÀY trắng dài bay theo từng cử động, móng dài.
// Đánh: cào hai nhịp; động tác riêng: MÀY BẠC, lông mày vươn thành hai roi dài quất tới. Bản hai nhịp có vách đá; ở đây bỏ vì quái di chuyển.
import { tong } from "../so-sanh-opus-56/net.mjs";
import { lop } from "./bon-chan.mjs";
import { haiChan, haiTay, veVien, xuongVien } from "./xuong-vien.mjs";

const MAY = [0x9ca6bc, 0xdce2f0, 0xffffff];
const SO_DO = {
  rong: 48,
  dat: 41.4,
  hong: [17.4, 31],
  than: 0.86,
  dai: 11.4,
  co: [7.4, -0.5],
  dui: [5.4, 5.6],
  tay: [7.4, 7.8],
  chanX: [16, 21],
  tayV: [
    [6.4, 11.4],
    [9, 10],
  ],
  r: { hong: 5.6, bung: 6.6, vai: 6.2, so: 6, tay: 2.8, chan: 3 },
  saiDi: 7,
  saiChay: 11,
  truDi: 0.62,
  truChay: 0.5,
  nhac: 2.6,
  dong: {
    // chạy khom, hai tay vung sau trước
    danh: (k) =>
      [
        { x: -1.4, y: 1, than: 0.1, tay: haiTay([-3, 6], [10, 6]) },
        {
          x: -1.6,
          y: 0,
          than: 0.34,
          dau: 0.1,
          ham: 0.6,
          chan: haiChan([-1.4, 1.6]),
          tay: haiTay([-4, -10], [11, 2]),
        },
        {
          x: 0.8,
          y: 0.6,
          than: -0.02,
          ham: 1,
          chan: haiChan([-2.4, 2.6]),
          tay: haiTay([12.6, -2], [2, -10]),
        },
        {
          x: 1.4,
          y: 1.4,
          than: -0.16,
          dau: -0.06,
          ham: 1,
          chan: haiChan([-3, 3.2]),
          tay: haiTay([10, 9], [13.6, -1]),
        },
        {
          x: 1.2,
          y: 1.8,
          than: -0.22,
          dau: -0.1,
          ham: 0.5,
          chan: haiChan([-2.6, 3]),
          tay: haiTay([5, 11], [12, 9]),
        },
        { x: 0.2, y: 0.6, than: -0.06, tay: haiTay([6, 11], null) },
      ][k],
    // cúi thu mình -> ngẩng phắt -> mày vươn -> quất hết cỡ -> cuộn về -> yên
    rieng: (k) =>
      [
        { x: -0.8, y: 1.6, than: -0.16, dau: -0.3, mat: 0, tay: haiTay([4, 10], [8, 10]) },
        { x: -1.2, y: 0.8, than: 0.16, dau: 0.24, ham: 0.5, tay: haiTay([-5, 6], [9, 8]) },
        { x: -2.6, y: 0.4, than: 0.3, dau: 0.1, ham: 1, tay: haiTay([-7, 4], [-3, 9]) },
        { x: -3, y: 0.8, than: 0.36, dau: 0.04, ham: 1, tay: haiTay([-8, 3], [-5, 8]) },
        { x: -1.6, y: 0.8, than: 0.16, dau: -0.06, ham: 0.4, tay: haiTay([-3, 9], [4, 11]) },
        { y: 0.3, than: 0.02, dau: 0, tay: haiTay([5, 11.4], [8, 10.4]) },
      ][k],
  },
};

const VE = {
  w: 48,
  h: 48,
  soDo: SO_DO,
  R: [0x24262e, 0x3e424e, 0x5c6270, 0x7e8696, 0xa2aaba, 0xc6cedc, 0xeaf0f8],
  D: [0x442c2c, 0x7c5450, 0xa87a70, 0xcca094, 0xe8c8ba],
  mat: 0xffd040,
  vien: 0x101218,
  nguc: [0, 4.6, 5, 2.2],
  trenThan(v, x, k, id) {
    // bờm gáy + sống lưng dựng thành chùm, giận thì dựng cao
    const cao = id === "rieng" || id === "danh" ? 1.6 : id === "chet" ? -1.6 : 0;
    lop(
      v,
      (t) => {
        for (let i = 0; i < 6; i++) {
          const u = -5.4 + i * 2.5;
          const day = -5.2 - Math.sin(((i + 0.6) / 6) * Math.PI) * 1.3;
          t.da(
            [x.T(u - 1.5, day + 1.6), x.T(u + 1.7, day + 1.4), x.T(u - 1.6, day - 3 - cao)],
            tong(this.R, i % 2 ? 0.3 : 0.5),
          );
        }
      },
      { dam: 0.3 },
    );
  },
  trenDau(v, x, D, r) {
    // tóc bạc sau gáy, râu cằm
    lop(
      v,
      (t) => {
        t.da([D(-r * 0.4, -r * 0.9), D(-r * 1.5, -r * 0.9), D(-r * 0.86, -r * 0.1)], this.R[4]);
        t.da([D(-r * 0.7, -r * 0.4), D(-r * 1.6, 0), D(-r * 0.7, r * 0.4)], this.R[3]);
        if (x.p.goc === undefined)
          t.da([D(r * 0.3, r * 0.8), D(r * 0.95, r * 0.8), D(r * 0.5, r * 1.6)], MAY[0]);
      },
      { dam: 0.3 },
    );
  },
  sau(v, x, D, k, id) {
    const r = SO_DO.r.so;
    const nhip = { tho: 4, di: 8, chay: 6 }[id];
    const lac = nhip ? Math.sin((k / nhip) * 2 * Math.PI) : 0;
    // hướng rủ: đứng yên rơi thẳng xuống, chạy bay ra sau; `rieng` vươn thành roi
    const bay = { di: 0.25, chay: 0.95, trung: -0.5 }[id] ?? 0;
    const roi = id === "rieng" ? [0, 0.15, 0.6, 1, 0.45, 0][k] : 0;
    const dat = SO_DO.dat - 0.6;
    for (const [i, goc] of [D(r * 0.25, -r * 0.5), D(r * 0.95, -r * 0.44)].entries()) {
      const n = Math.round(14 + roi * 10);
      let [a, b] = goc;
      for (let j = 0; j < n; j++) {
        const t = j / n;
        // cong ra ngoài rồi rủ xuống; roi thì lượn sóng về phía trước
        const h0 =
          (i ? 0.5 : 2.6) * (1 - Math.min(1, t * 2.4)) +
          1.57 * Math.min(1, t * 2.4) +
          bay * t * 1.5 +
          lac * 0.3 * t;
        const h1 = (i ? -1 : 1) * (0.95 - t * 1.5) + Math.sin(t * 9 + k * 2) * 0.55;
        const h = h0 * (1 - Math.min(1, roi * 1.4)) + h1 * Math.min(1, roi * 1.4);
        a += Math.cos(h);
        b = Math.min(dat, b + Math.sin(h));
        if (a < 1.5 || a > 45.4 || b < 1.5) break;
        v.px(a, b, MAY[t > 0.85 ? 1 : 2]);
        if (t < 0.72) v.px(a, b + (Math.abs(Math.cos(h)) > 0.6 ? 1 : 0), MAY[1]);
        if (t < 0.6 && Math.abs(Math.cos(h)) <= 0.6) v.px(a + 1, b, MAY[0]);
      }
    }
    // móng dài ở hai tay
    if (id !== "chet")
      for (const i of [2, 0]) {
        const c = x.chan[i];
        const h = Math.atan2(c.ban[1] - c.gap[1], c.ban[0] - c.gap[0]);
        for (const d of [-0.5, 0, 0.5]) {
          const [m, n] = [c.ban[0] + Math.cos(h + d) * 2.6, c.ban[1] + Math.sin(h + d) * 2.6];
          for (const e of [0, 1]) {
            const [p, q] = [m + Math.cos(h) * e, n + Math.sin(h) * e];
            if (p > 1 && p < 45.4 && q < dat) v.px(p, q, i ? MAY[0] : MAY[2]);
          }
        }
      }
    // vệt cào: ba cung song song
    if (id === "danh" && (k === 2 || k === 3 || k === 4)) {
      const tay = x.chan[k === 3 ? 2 : 0].ban;
      const [m, n] = [tay[0] - 12, tay[1] - 3];
      for (const d of [0, 3, 6])
        for (let g = -1.2; g < 0.5; g += 0.06) {
          const [p, q] = [m + Math.cos(g) * (10 + d), n + Math.sin(g) * (10 + d)];
          if (p < 45.4 && q > 1 && q < dat && !v.dac(Math.round(p), Math.round(q)))
            v.phu(p, q, 0xf4f8ff, (k === 4 ? 0.35 : 0.85) * (0.4 + (g + 1.2) * 0.35));
        }
    }
  },
};

export const BACH_MI_VIEN = {
  ma: "Q-81",
  w: 48,
  h: 48,
  rieng: "Mày bạc",
  chu_thich:
    "Bạch Mi Viên Tôn 48x48, 39 khung: thở, đi khom, chạy, cào hai nhịp, trúng đòn, chết gục sấp, lông mày vươn thành hai roi; vượn xám bạc lưng còng, bờm gáy dựng, móng dài",
  ngay: "2026-12-24",
  soDo: SO_DO,
  xuong: (id, k) => xuongVien(id, k, SO_DO),
  ve: (id, k) => veVien(VE, id, k),
};
