// Hùng Ấu (Q-61), 48x48: gấu CON đen xù, đầu to tai tròn lớn, chỏm tuyết trên đỉnh đầu và mông, chân ngắn lạch bạch.
// Đòn riêng: chồm tát rồi mất đà ngã chúi. Động tác riêng: NGỒI ÔM TỔ ONG liếm mật, ong vây quanh.
import { bam, tong } from "../so-sanh-opus-56/net.mjs";
import { hat } from "./soi.mjs";
import { phaCua } from "./ho-lon.mjs";
import { chom, veGau } from "./gau-lon.mjs";

const TUYET = [0x8ca4c8, 0xc4d8ee, 0xeaf4ff, 0xffffff];
const loai = {
  R: [0x15121c, 0x262231, 0x3a3546, 0x544d60, 0x756c7e, 0x9a90a0],
  S: [0x6c4c38, 0xa07c5c, 0xccaa84, 0xe8d0ac],
  vien: 0x0c0a12,
  mat: 0xffd860,
  chum: 6,
  mauChum: 0xeaf4ff,
  rChan: [2.9, 3.4, 2.1],
  than: { hong: 6, lung: 5.4, nguc: 5.4, u: 3.6, uCao: 1, co: 4.6, gay: 4.4, bung: 3 },
  dau: {
    to: 1.14,
    tai: 2.6,
    mau(m, w, s) {
      if (w < -2.1 + Math.sin(m * 2.2) * 0.6) return tong(TUYET, s * 0.8 + 0.2);
    },
  },
  mauThan(u, w, s) {
    if (w < -2.8 + Math.sin(u * 1.7) * 0.8 && u < 5) return tong(TUYET, s * 0.7 + 0.1);
  },
  bong: 13,
  soDo: {
    co_the: 0.8,
    haToiDa: 4.2,
    dat: 41.4,
    hong: [17, 32],
    vai: [26.4, 31.6],
    dui: [4, 3.6],
    tay: [4, 3.8],
    ban: [2.6, 2.2],
    co: [5.8, 0.82],
    chan: [27.4, 15.4, 24.4, 18.4],
    saiDi: 5,
    saiChay: 8,
    nhac: 2.6,
    danh(k, chan) {
      return [
        { x: -1.6, y: 1.4, co: -0.6, co_: -0.2, tai: 0.4, chan: chan([0, 0, 0, 0]) },
        chom(chan, 0.8, [-1, 14], [1, 9], { ham: 0.6, vuot: 1 }),
        chom(chan, 1, [2, 19], [1.6, 9], { ham: 1, vuot: 2, x: -1.4 }),
        {
          x: 2,
          y: 0.8,
          nghieng: -0.1,
          co_: -0.2,
          ham: 1,
          tai: 0.8,
          vuot: 2,
          cao: 1,
          chan: chan([8, 0, 2, 0.6], [7, 1, 0, 0], [0.2, 0.4, 0, 0]),
        },
        {
          x: 2,
          y: 3.4,
          nghieng: -0.2,
          co_: -0.5,
          tai: 1,
          mat: 0,
          bui: 1,
          chan: chan([5, -0.6, 3, 0.2], [0, 1.4, 0, 0], [0, 0.6, 0, 0]),
        },
        { x: 0.6, y: 1, co_: -0.16, tai: 0.4, bui: 2, chan: chan([1, 0, 0.4, 0]) },
      ][k];
    },
    rieng(k, chan) {
      // ngồi bệt, hai tay ôm tổ ong đưa lên miệng
      const len = [0, 0.6, 1, 1, 0.8, 0.2][k];
      return {
        nghieng: 0.78,
        x: -1.4,
        y: 2.2,
        co_: [-0.5, -0.4, -0.3, -0.2, -0.3, -0.5][k],
        dau: [-0.5, -0.4, -0.2, -0.1, -0.2, -0.5][k],
        ham: [0, 0.4, 0.7, 0.3, 0.7, 0][k],
        mat: k === 3 ? 0 : 1,
        tai: k % 2 ? 0.3 : 0,
        to: len,
        chan: chan(
          [3.4, 7.4, 5, 7.4],
          [8 + len * 3.4, 0.6, 8.4 + len * 3.4, 0.4],
          [-0.8, -1, -0.8, -1],
        ),
      };
    },
  },
  trenDau(v, x) {
    if (x.p.to === undefined) return;
    // tổ ong: ba bậc vàng, một lỗ tối, giọt mật chảy
    const cx = (x.chan[0].ban[0] + x.chan[2].ban[0]) / 2 + 2.6;
    const cy = x.chan[0].ban[1] - 2.6;
    v.khoi([[cx, cy - 1.2, 2.2, cx, cy + 1.4, 3]], (a, b, s) =>
      (b - Math.floor(cy) + 20) % 2 === 0
        ? tong([0x8c4c10, 0xc87c1c, 0xf0b030, 0xffdc70], s * 0.85)
        : tong([0x6c380c, 0xa86014, 0xd89424, 0xf0b030], s * 0.8),
    );
    v.px(cx, cy + 0.4, 0x3a1c08);
    v.px(cx + 1, cy + 0.4, 0x3a1c08);
    v.px(cx, cy + 1.4, 0x3a1c08);
  },
  sau(v, x, D, k, id) {
    const { p } = x;
    if (p.to !== undefined) {
      const a = phaCua(id, k);
      for (let i = 0; i < 4; i++) {
        const g = a * (i % 2 ? 1 : -1) + i * 1.7;
        const bx = 37 + Math.cos(g) * (5 + i * 0.7);
        const by = 20 + Math.sin(g * 1 + i) * (4 + i);
        hat(v, bx, by, 0xffd030, 1, true);
        hat(v, bx + 1, by, 0x2a1a08, 1, true);
        hat(v, bx, by - 1, 0xe8f4ff, 0.8, true);
      }
      const gx = (x.chan[0].ban[0] + x.chan[2].ban[0]) / 2 + 3;
      for (let i = 0; i < 1 + (k % 3); i++)
        hat(v, gx, x.chan[0].ban[1] + 1.4 + i, i ? 0xffc040 : 0xffe490, 1, true);
    }
    if (p.cao)
      for (let i = 0; i < 26; i++)
        for (const r of [10.4, 13]) {
          const g = -1.3 + i * 0.062;
          hat(v, 30 + Math.cos(g) * r, 30 + Math.sin(g) * r, 0xf6f0ff, 0.9 - i * 0.018);
        }
    if (p.bui)
      for (let i = 0; i < 7; i++)
        hat(
          v,
          x.chan[0].ban[0] + 3 + bam(i, 51) * 5 * p.bui,
          40.6 - bam(i, 52) * 4 * p.bui,
          i % 2 ? 0xffffff : 0xc4d8ee,
          0.95 / p.bui,
        );
  },
};

export const HUNG_AU = {
  ma: "Q-61",
  w: 48,
  h: 48,
  rieng: "Ôm tổ ong",
  chu_thich:
    "Hùng Ấu 48x48, 39 khung: thở, đi, chạy, chồm tát rồi ngã chúi, trúng đòn, chết, ngồi bệt ôm tổ ong liếm mật; gấu con đen xù đầu to, chỏm tuyết trên đầu và lưng",
  ngay: "2026-12-24",
  dinh: { dung: 0.4, nam: 0.5 }, // gấu con thấp hơn các loài khác
  soDo: loai.soDo,
  ve: (id, k) => veGau(loai, id, k),
};
