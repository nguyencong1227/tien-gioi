// Thương Nguyệt Lang (Q-17), 48x44: sói GIÀ đồ sộ xanh ngọc, bờm bạc dày trùm cổ và ức như áo choàng, râu cằm, sẹo chéo qua mắt, đuôi chổi to rủ.
// Đòn riêng: giậm hai chân trước, sóng trăng toả. Động tác riêng: NGỒI hứng trăng khuyết.
import { bam, tong } from "../so-sanh-opus-56/net.mjs";
import { hat, veSoi } from "./soi.mjs";

const BAC = [0x4a6a6e, 0x86a6a4, 0xbcd4cc, 0xeefaf0];
const TRANG = [0x4fc4ac, 0xa4f4d8, 0xf4fff4];
const loai = {
  R: [0x10262a, 0x1f474a, 0x34706c, 0x58998c, 0x8cc4ae, 0xcceed6],
  vien: 0x08161a,
  mat: 0xfff0a0,
  trongTai: 0x9cc8b4,
  lungSam: 0.2,
  bungSang: 0.18,
  maSang: 0.3,
  tat: 0.22,
  rChan: [3.2, 3.6, 1.2],
  than: [5, 5, 6, 5, 4],
  dau: { so: 4.2, mom: 6, taiCao: 2.8, taiRong: 2.6 },
  duoi: { goc: 1.05, dai: [3.2, 3.4, 3.2], cong: 0.16, r: [2, 3, 2.7, 0.9] },
  mauDuoi: (d) => (d > 0.55 ? 0.36 : -0.04),
  soDo: {
    co_the: 1.1,
    haToiDa: 8,
    dat: 37.6,
    hong: [16.6, 24.4],
    vai: [28.4, 23.2],
    dui: [5.8, 5.2],
    tay: [5.8, 5.4],
    ban: [4, 2.6],
    co: [7.2, 0.5],
    chan: [30.4, 15, 26.8, 18.4],
    saiDi: 6.4,
    saiChay: 11.4,
    nhac: 2.2,
    danh(k, chan) {
      return [
        { x: -1, y: 1.4, co: -0.6, co_: -0.1, ham: 0.2, tai: 0.5, chan: chan([0, 0, 0, 0]) },
        {
          x: -3,
          y: 0.2,
          nghieng: 0.34,
          co: -0.8,
          co_: -0.06,
          ham: 0.5,
          tai: 0.9,
          chan: chan([-0.4, 1.4, -1, 1.6], [10, 0, 9, 0], [-0.4, 0, -0.4, 0]),
        },
        {
          x: -3.2,
          y: 0.6,
          nghieng: 0.46,
          co: -0.4,
          co_: 0,
          ham: 0.8,
          tai: 1,
          chan: chan([0.6, 1.6, -0.6, 1.8], [14, 0, 12, 0], [-0.7, 0, -0.6, 0]),
        },
        {
          x: -1.4,
          y: 2.4,
          nghieng: -0.12,
          co: 0.4,
          co_: -0.3,
          ham: 1,
          tai: 1,
          song: 1,
          chan: chan([1.6, 0, 0.8, 0.2]),
        },
        {
          x: -1,
          y: 2,
          nghieng: -0.08,
          co_: -0.26,
          ham: 0.5,
          tai: 0.8,
          song: 2,
          chan: chan([1.4, 0, 0.6, 0]),
        },
        { y: 0.7, co_: -0.06, tai: 0.4, chan: chan([0.4, 0, 0, 0]) },
      ][k];
    },
    rieng(k, chan) {
      // ngồi: hông hạ sát đất, chân sau gập ra trước, chân trước chống thẳng
      const ngoi = (m) => ({
        nghieng: 0.52 * m,
        x: -0.6 * m,
        y: 3 * m,
        co: -1.6 * m,
        co_: 0.04 * m,
        dau: 0.1 * m,
        duoi: 0.16 * m,
        chan: chan([-2.4 * m, 3.2 * m, -2.2 * m, 3 * m]),
      });
      return [
        { ...ngoi(0.4), trang: 0.25 },
        { ...ngoi(0.85), trang: 0.6, tai: 0.2 },
        { ...ngoi(1), trang: 0.9, mat: 0, dau: 0.16 },
        { ...ngoi(1), trang: 1, mat: 0, dau: 0.24, tho: 1.2 },
        { ...ngoi(0.9), trang: 0.7, mat: 0, tho: 0.6 },
        { ...ngoi(0.4), trang: 0.25 },
      ][k];
    },
  },
  // bờm bạc: ba tầng lọn lông dày trùm từ gáy qua vai xuống ức
  lung(v, x, song, k) {
    const { p, vai, dau } = x;
    const nam = p.nam ?? 0;
    const lay = Math.sin(k * 1.6) * 0.4;
    for (let i = 0; i < 6; i++) {
      const s = song(0.6 + i * 0.075);
      const h = (2.6 + (i % 2) * 1.2 + p.tai * 0.8) * (1 - nam * 0.6);
      v.da(
        [
          [s.x - 2.2, s.y + 2.2],
          [s.x + s.nx * h - 3 - lay, Math.max(1.6, s.y + s.ny * h)],
          [s.x + 2, s.y + 1.6],
        ],
        BAC[i % 2 ? 3 : 2],
      );
    }
    for (let j = 0; j < 3; j++)
      for (let i = 0; i < 4 - (j > 1); i++) {
        const t = (i + 0.4 + (j % 2) * 0.4) / 4;
        const a = dau[0] - 3.6 + (vai[0] - dau[0] + 1.4) * t - j * 0.4 + 0.8;
        const b = dau[1] + 1 + (vai[1] - dau[1]) * t * 0.7 + j * 2.7;
        const dai = (4.2 - j * 0.4) * (1 - nam * 0.45);
        v.da(
          [
            [a - 1.9, b - 1.6],
            [a + 1.9, b - 1.2],
            [a - 0.6 - lay, Math.min(35.4, b + dai)],
          ],
          BAC[(i + j * 2) % 3 === 0 ? 1 : (i + j) % 2 ? 3 : 2],
        );
      }
  },
  // lông bụng dài rủ thành tua sau chân gần
  truocThan(v, x, k) {
    if (x.p.nam) return;
    const { hong, vai } = x;
    for (let i = 0; i < 6; i++) {
      const t = (i + 0.5) / 6;
      const a = hong[0] + 2 + (vai[0] - hong[0] - 2) * t;
      const b = hong[1] + 3 + (vai[1] - hong[1]) * t;
      v.da(
        [
          [a - 1.8, b],
          [a + 1.8, b],
          [a - 0.8 - Math.sin(k * 1.6) * 0.4, Math.min(35.6, b + 5 + (i % 2) * 1.6)],
        ],
        loai.R[i % 2 ? 4 : 3],
      );
    }
  },
  trenDau(v, x, D) {
    // râu cằm bạc
    const h = x.p.ham * 1.6;
    const san = (a, b) => D(a, b).map((q, i) => (i ? Math.min(35.4, q) : q)); // râu không cắm xuống đất
    v.da([D(0.4, 3), D(3.6, 3 + h * 0.6), san(0.8, 6.2 + h)], BAC[3]);
    v.da([D(-1.6, 2.4), D(1.2, 3), san(-1.6, 6)], BAC[2]);
  },
  sau(v, x, D, k) {
    const { p } = x;
    // sẹo chéo từ trán qua gò má, chừa con mắt
    for (const [a, b] of [
      [0.2, -3],
      [0.8, -2.2],
      [2.6, 1.2],
      [3.2, 2],
    ])
      v.px(...D(a, b).map(Math.floor), 0xe8a898);
    if (p.song) {
      // hai cánh sóng trăng dựng từ chỗ giậm chân
      const rx = p.song === 1 ? 6 : 10;
      const cao = p.song === 1 ? 9 : 5;
      for (const [huong, tam] of [
        [1, 32],
        [-1, 30],
      ])
        for (let i = 0; i <= 20; i++) {
          const t = i / 20;
          const px = tam + huong * (rx + 4 * Math.sin(t * Math.PI * 0.5));
          for (let d = 0; d < 3 * (1 - t) + 0.6; d += 0.6)
            hat(v, px - huong * d, 37 - t * cao, TRANG[d < 0.8 ? 2 : d < 1.8 ? 1 : 0], 0.95, true);
        }
      for (let i = 0; i < 9; i++) {
        const g = bam(i, 61) * Math.PI;
        const r = rx + bam(i, 62) * 6;
        hat(v, 31 + Math.cos(g) * r, 35 - Math.sin(g) * r * 0.8, TRANG[1], 0.9);
      }
    }
    if (p.trang) {
      // trăng khuyết ngọc treo trước mặt, đốm sáng trôi về trán
      const [cx, cy, r] = [40, 8.6, 6];
      for (let b = 1; b < 18; b++)
        for (let a = 30; a < 47; a++) {
          const d = Math.hypot(a + 0.5 - cx, b + 0.5 - cy);
          const trong = Math.hypot(a + 0.5 - cx + 2.6, b + 0.5 - cy + 1.6);
          if (d < r && trong > r - 0.8) hat(v, a, b, TRANG[d > r - 1.3 ? 2 : 1], p.trang);
          else if (d < r + 1.6 && trong > r) hat(v, a, b, TRANG[0], p.trang * 0.35);
        }
      const [mx, my] = D(1, -2);
      for (let i = 0; i < 7; i++) {
        const t = (bam(i, 63) + k / 6) % 1;
        hat(
          v,
          cx + (mx - cx) * t + Math.sin(i * 2 + t * 5) * 3,
          cy + 7 + (my - cy - 7) * t + Math.cos(i * 3) * 4,
          TRANG[2],
          p.trang * 0.9,
        );
      }
    }
  },
  mauThan: (u, w, s) =>
    // lông già lốm đốm bạc trên lưng
    bam(Math.floor(u / 2), Math.floor(w / 2), 64) < 0.13 && w < 1
      ? tong(loai.R, s * 0.78 + 0.22)
      : undefined,
};

export const THUONG_NGUYET_LANG = {
  ma: "Q-17",
  w: 48,
  h: 44,
  rieng: "Ngồi hứng trăng",
  chu_thich:
    "Thương Nguyệt Lang 48x44, 39 khung: thở, đi, chạy, giậm chân toả sóng trăng, trúng đòn, chết, ngồi hứng trăng khuyết; sói già xanh ngọc, bờm bạc trùm vai, râu cằm, sẹo qua mắt",
  ngay: "2026-12-24",
  soDo: loai.soDo,
  ve: (id, k) => veSoi(loai, id, k),
};
