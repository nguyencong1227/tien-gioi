// Huyết Nguyệt Lang (Q-15), 48x44: sói gù hung dữ, nửa thân trước đồ sộ, hông lép thấp, lông đỏ sẫm tua rách, trăng khuyết đỏ trên trán, đuôi cụt xơ.
// Đòn riêng: chồm cào hai vuốt chéo. Động tác riêng: đứng hai chân TRU dưới TRĂNG MÁU.
import { bam } from "../so-sanh-opus-56/net.mjs";
import { hat, veSoi } from "./soi.mjs";

const MAU = [0x8a1020, 0xd8283a, 0xff7a6a];
const R = [0x1e0e16, 0x3a1822, 0x5e2830, 0x864040, 0xb06a5e, 0xdca894];
const loai = {
  R,
  vien: 0x10060a,
  mat: 0xff3040,
  hong: 0xa01828,
  trongTai: 0x8a3a40,
  lungSam: 0.18,
  bungSang: 0.16,
  maSang: 0.2,
  tat: -0.1,
  rChan: [3, 2.9, 1.2],
  than: [3.8, 4, 6.6, 5.6, 4],
  dau: { so: 3.7, mom: 6, taiCao: 3.4, taiRong: 2.2 },
  duoi: { goc: 0.8, dai: [3, 2.8, 2.2], cong: 0.35, r: [1.4, 1.9, 1.3, 0.4] },
  mauDuoi: () => -0.06,
  soDo: {
    co_the: 1.1,
    dat: 37.6,
    hong: [17.6, 25],
    vai: [29.2, 21.6],
    dui: [5.4, 5.2],
    tay: [6.6, 6],
    ban: [4, 2.6],
    co: [6.8, 0.4],
    chan: [31.4, 15.8, 27.6, 19],
    saiDi: 7.4,
    saiChay: 12,
    nhac: 2.8,
    danh(k, chan) {
      return [
        {
          x: -1,
          y: 1.2,
          nghieng: 0.06,
          co: -0.6,
          co_: -0.1,
          ham: 0.2,
          tai: 0.7,
          chan: chan([1, 0, 0, 0], [2, 0, 0, 0]),
        },
        {
          x: -2,
          y: -0.4,
          nghieng: 0.36,
          co: -0.8,
          co_: 0,
          dau: -0.1,
          ham: 0.7,
          tai: 1,
          duoi: 0.3,
          chan: chan([1, 1, 2.6, 1.4], [13, 0, 10, 0], [-1.2, 0, -1, 0]),
        },
        {
          x: 0,
          y: 0,
          nghieng: 0.22,
          co: 0.4,
          co_: -0.14,
          dau: -0.1,
          ham: 1,
          tai: 1,
          duoi: 0.3,
          cao: 1,
          chan: chan([6.6, 0, 1, 0.6], [7, 0, 11, 0], [-1, 0.2, -1.2, 0]),
        },
        {
          x: 0.4,
          y: 0.8,
          nghieng: 0.04,
          co: 0.6,
          co_: -0.24,
          dau: 0,
          ham: 1,
          tai: 1,
          duoi: 0.2,
          cao: 2,
          chan: chan([3, -1, 7.4, -0.4], [0, 0, 5, 0], [0, 0.4, -0.8, 0.2]),
        },
        {
          x: 0.2,
          y: 1.8,
          nghieng: -0.08,
          co_: -0.3,
          ham: 0.4,
          tai: 0.8,
          chan: chan([1.6, 0, 1.2, 0]),
        },
        { y: 0.6, co_: -0.06, ham: 0.1, tai: 0.4, chan: chan([0.4, 0, 0.2, 0]) },
      ][k];
    },
    rieng(k, chan) {
      const dung = (m) => ({
        nghieng: 0.78 * m,
        x: -2.4 * m,
        y: 0.6 * m,
        co_: 0.02,
        dau: 0.1 * m,
        chan: chan(
          [-3 * m, 1.6 * m, -4 * m, 1.6 * m],
          [12 * m, 0, 10 * m, 0],
          [0.5 * m, 0, 0.6 * m, 0],
        ),
      });
      return [
        { ...dung(0.3), tai: 0.4, trang: 0.3 },
        { ...dung(0.75), tai: 0.7, trang: 0.7, ham: 0.2 },
        { ...dung(0.95), tai: 1, trang: 1, ham: 0.7, mat: 0, dau: 0.34 },
        { ...dung(1), tai: 1, trang: 1, ham: 1, mat: 0, dau: 0.42, tho: 1 },
        { ...dung(0.9), tai: 0.9, trang: 0.85, ham: 0.7, dau: 0.2 },
        { ...dung(0.3), tai: 0.4, trang: 0.3, ham: 0.2 },
      ][k];
    },
  },
  // bờm tua rách: lông dài sẫm xen đỏ máu, chĩa ngược, rủ cả xuống ức
  lung(v, x, song) {
    const { p } = x;
    for (let i = 0; i < 10; i++) {
      const s = song(0.36 + i * 0.066);
      const h = (2 + bam(i, 41) * 2.4 + p.tai * 1.2) * (1 - (p.nam ?? 0) * 0.72);
      const [tx, ty] = [-s.ny, s.nx];
      v.da(
        [
          [s.x - tx * 1.4 - s.nx, s.y - ty * 1.4 - s.ny],
          [s.x + s.nx * h - tx * 2, Math.max(1.4, s.y + s.ny * h - ty * 2)],
          [s.x + tx * 1.3 - s.nx, s.y + ty * 1.3 - s.ny],
        ],
        i % 3 === 1 ? MAU[0] : i % 3 ? R[2] : R[1],
      );
    }
    if (p.nam) return;
    for (let i = 0; i < 4; i++) {
      const [a, b] = [x.vai[0] + 2.2 + i * 0.9, x.vai[1] + 3.4 - i * 1.5];
      v.da(
        [
          [a - 1.4, b - 1.6],
          [a + 1.2, b - 1.2],
          [a + 0.6, b + 2.4 + (i % 2)],
        ],
        i % 2 ? R[4] : R[3],
      );
    }
  },
  sau(v, x, D, k) {
    const { p } = x;
    // trăng khuyết trên trán
    for (const [a, b] of [
      [0.2, -3.2],
      [-0.6, -2.4],
      [-0.6, -1.4],
      [0.2, -0.8],
    ])
      v.px(...D(a, b).map(Math.floor), MAU[1]);
    if (p.cao) {
      // ba vệt cào chéo, đợt hai ngược chiều
      const ng = p.cao === 1 ? 1 : -1;
      for (let j = 0; j < 3; j++)
        for (let i = 0; i <= 14; i++) {
          const t = i / 14;
          hat(
            v,
            39 + j * 2 + ng * (t - 0.5) * 5,
            19 + t * 14,
            t > 0.3 && t < 0.8 ? MAU[2] : MAU[1],
            0.95,
            true,
          );
        }
    }
    if (p.trang) {
      // trăng máu mọc SAU thân (chỉ vào chỗ trống), quầng mờ quanh trăng
      const [cx, cy, r] = [34, 13.4, 9.4];
      for (let y = 1; y < 30; y++)
        for (let a = 18; a < 47; a++) {
          const d = Math.hypot(a + 0.5 - cx, y + 0.5 - cy);
          if (d > r + 2 || v.s.alpha(a, y)) continue;
          const lo = bam(a >> 1, y >> 1, 42) < 0.2 && d < r - 1;
          if (d < r)
            v.s.set(a, y, lo ? MAU[0] : d > r - 1.4 ? MAU[2] : MAU[1], Math.round(225 * p.trang));
          else v.s.set(a, y, MAU[1], Math.round(70 * p.trang));
        }
    }
    if (x.p.ham > 0.6 && k > 1)
      for (let i = 0; i < 3; i++) hat(v, ...D(5 + i, 4 + i * 1.4), MAU[1], 0.9);
  },
};

export const HUYET_NGUYET_LANG = {
  ma: "Q-15",
  w: 48,
  h: 44,
  rieng: "Tru trăng máu",
  chu_thich:
    "Huyết Nguyệt Lang 48x44, 39 khung: thở, đi, chạy, chồm cào hai vuốt, trúng đòn, chết, đứng tru dưới trăng máu; sói gù đỏ sẫm, bờm tua rách, trăng khuyết trên trán",
  ngay: "2026-12-24",
  soDo: loai.soDo,
  ve: (id, k) => veSoi(loai, id, k),
};
