// Dã Lang (Q-13), 48x44: sói đồng cỏ gầy, chân cao lêu nghêu, eo thắt, TAI RẤT TO, mõm dài nhọn, đuôi rủ ngắn; yên lông sẫm và khoang ngà.
// Đòn riêng: đớp thấp rồi giằng lắc. Động tác riêng: ĐÀO ĐẤT, đất văng ra sau.
import { bam, tong } from "../so-sanh-opus-56/net.mjs";
import { hat, veSoi } from "./soi.mjs";

const R = [0x3a2a20, 0x664a34, 0x9a744c, 0xc89e6a, 0xe6c898, 0xfaf0d8];
const DAT = [0x5a4028, 0x86643e, 0xb08a58];
const loai = {
  R,
  vien: 0x1c120e,
  mat: 0xffb030,
  trongTai: 0xc88a78,
  lungSam: 0.16,
  bungSang: 0.26,
  maSang: 0.28,
  tat: 0.18,
  rChan: [2, 2.8, 0.9],
  than: [3.9, 3, 4.6, 4, 2.9],
  dau: { so: 3.1, mom: 6.8, taiCao: 5.6, taiRong: 3.5 },
  duoi: { goc: 0.95, dai: [3.4, 3.4, 2.6], cong: 0.1, r: [1.3, 2, 1.7, 0.6] },
  mauDuoi: (d) => (d > 0.74 ? -0.34 : 0), // chóp đuôi ĐEN
  // yên lông sẫm trên vai và lưng, khoang ngà sau vai
  mauThan(u, w, s) {
    if (w < 0.6 - Math.abs(u - 9) * 0.22 && w < 0.4)
      return tong(R, s * 0.6 - 0.16 + (bam(Math.round(u), Math.round(w), 6) - 0.5) * 0.2);
    if (u > 9.6 && u < 11.6 && w > 0) return tong(R, s * 0.7 + 0.3);
    return null;
  },
  soDo: {
    co_the: 1,
    dat: 37.6,
    hong: [16.4, 21.6],
    vai: [28, 21],
    dui: [6.6, 6.2],
    tay: [6.6, 6.2],
    ban: [4.8, 3],
    co: [7.6, 0.62],
    chan: [29.4, 14.6, 26.4, 17.8],
    saiDi: 8.6,
    saiChay: 13,
    nhac: 3.2,
    danh(k, chan) {
      return [
        {
          x: -0.8,
          y: 1.6,
          nghieng: -0.08,
          co: -0.6,
          co_: -0.5,
          dau: 0,
          ham: 0.2,
          tai: 0.6,
          chan: chan([0, 0, 0, 0]),
        },
        {
          x: 0.8,
          y: 3,
          nghieng: -0.2,
          co: 0.8,
          co_: -0.8,
          dau: 0.1,
          ham: 1,
          tai: 1,
          duoi: 0.6,
          chan: chan([2.4, 0, 1.4, 0]),
        },
        {
          x: 1,
          y: 3.2,
          nghieng: -0.2,
          co: 0.9,
          co_: -0.86,
          dau: 0.1,
          ham: 0.1,
          tai: 1,
          duoi: 0.8,
          chan: chan([2.6, -0.4, 1.6, -0.2]),
        },
        {
          x: -0.4,
          y: 2.2,
          nghieng: -0.02,
          co: -0.2,
          gu: 0.6,
          co_: -0.3,
          dau: 0.3,
          ham: 0.1,
          tai: 1,
          duoi: 0.5,
          lac: 1,
          chan: chan([1.6, 0.4, 1, 0.6]),
        },
        {
          x: -0.8,
          y: 2.6,
          nghieng: -0.12,
          co: -0.4,
          gu: 0.8,
          co_: -0.62,
          dau: -0.2,
          ham: 0.35,
          tai: 1,
          duoi: 0.6,
          lac: 1,
          chan: chan([1.4, 0.4, 0.8, 0.6]),
        },
        { y: 0.8, co_: -0.2, tai: 0.3, chan: chan([0.4, 0, 0.2, 0]) },
      ][k];
    },
    // hai chân trước thay nhau cào, mông cao đầu thấp
    rieng(k, chan) {
      const cao = k % 2;
      if (k === 0)
        return {
          x: -0.6,
          y: 1,
          nghieng: -0.1,
          co_: -0.6,
          dau: -0.1,
          tai: 0.2,
          chan: chan([0.6, 0, 0, 0]),
        }; // ngửi đất
      if (k === 5) return { y: 0.4, co_: 0.02, dau: 0.05, tai: 0, chan: chan([0.4, 0, 0, 0]) }; // ngẩng lên dỏng tai
      return {
        x: -0.4,
        y: 2.6,
        nghieng: -0.24 + cao * 0.04,
        co_: -0.62 - cao * 0.08,
        dau: -0.06,
        tai: 0.4,
        duoi: 0.6,
        duoiCong: cao ? 0.8 : -0.8,
        dao: k,
        chan: chan(
          cao ? [3.4, -0.4, -3, -0.2] : [-3.4, -0.4, 3, -0.2],
          cao ? [1.4, 0, 0, 0] : [0, 0, 1.4, 0],
          cao ? [-0.4, 0, 0.8, 0] : [0.8, 0, -0.4, 0],
        ),
      };
    },
  },
  // lông gáy lởm chởm thấp dọc yên
  lung(v, x, song) {
    const { p } = x;
    for (let i = 0; i < 8; i++) {
      const s = song(0.42 + i * 0.075);
      const h = 1.3 + (i % 2) * 0.7 + p.tai * 1.3 - (p.nam ?? 0) * 0.9;
      const [tx, ty] = [-s.ny, s.nx];
      v.da(
        [
          [s.x - tx * 1.2 - s.nx, s.y - ty * 1.2 - s.ny],
          [s.x + s.nx * h - tx * 1.3, s.y + s.ny * h - ty * 1.3],
          [s.x + tx * 1.2 - s.nx, s.y + ty * 1.2 - s.ny],
        ],
        i % 2 ? R[0] : R[1],
      );
    }
  },
  sau(v, x, D, k) {
    const { p } = x;
    if (p.lac) {
      // vệt lắc đầu
      const [mx, my] = D(8.6, 0);
      for (let i = -2; i <= 2; i++)
        hat(v, mx + 1.2 - Math.abs(i) * 0.5, my + i * 1.6 * (k === 3 ? 1 : -1), 0xffffff, 0.5);
    }
    if (p.dao) {
      // hố + mô đất, đất văng cầu vồng ra sau giữa hai chân
      for (let i = -4; i <= 4; i++)
        hat(v, 31 + i, 37.4 + (Math.abs(i) < 3 ? 0.8 : 0), DAT[0], 0.95, false);
      for (let i = 0; i < 24; i++) {
        const t = (bam(i, 5) + p.dao * 0.27) % 1;
        const px = 27 - t * 22 * (0.6 + bam(i, 6) * 0.5);
        const py = 36 - Math.sin(t * Math.PI) * (3 + bam(i, 7) * 9);
        hat(v, px, py, DAT[i % 3], 0.95, i % 4 === 0);
        if (i % 3 === 0) hat(v, px + 1, py, DAT[(i + 1) % 3], 0.95);
      }
      const mo = Math.min(3, p.dao);
      for (let j = 0; j < mo; j++)
        for (let i = -4 + j * 1.4; i <= 4 - j * 1.4; i++) hat(v, 9 + i, 37.4 - j, DAT[j], 1);
    }
  },
};

export const DA_LANG = {
  ma: "Q-13",
  w: 48,
  h: 44,
  rieng: "Đào đất",
  chu_thich:
    "Dã Lang 48x44, 39 khung: thở, đi, chạy, đớp thấp rồi giằng lắc, trúng đòn, chết, đào đất văng ra sau; sói đồng cỏ gầy cao chân, tai rất to, yên lông sẫm",
  ngay: "2026-12-24",
  soDo: loai.soDo,
  ve: (id, k) => veSoi(loai, id, k),
};
