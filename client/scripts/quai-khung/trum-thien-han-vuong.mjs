// Thiên Hàn Vương (T-03), 88x80: TRÙM sư tử băng. Bờm là hai tầng gai băng xoè quanh mặt, đội vương miện băng, gai dọc lưng, chót đuôi là mũi thương, chân đóng băng tới cổ.
// Đánh: chồm dậy giậm hai chân trước, băng nứt trồi lên (Đập đất băng giá). Động tác riêng: MƯA BĂNG, ngửa đầu gầm cho nhũ băng rơi quanh mình.
import { bam } from "../so-sanh-opus-56/net.mjs";
import { gai, giuKhung, veThu } from "./trum-thu.mjs";

const LAM = [0x081428, 0x10264a, 0x1c4070, 0x2e6298, 0x4c8cc0, 0x84bce0];
const BANG = [0x3c7cb4, 0x78bce4, 0xc4ecfc, 0xffffff];
const BANGT = [0x204c80, 0x3c7cb0, 0x68a8d8, 0xa8dcf4];
const DAT = 72;

const loai = {
  w: 88,
  h: 80,
  R: LAM,
  B: [0x2c5478, 0x5c8cb0, 0x98c4dc, 0xd4ecf4],
  vuot: [0x9cd8f4, 0xffffff],
  vien: 0x040a18,
  mat: [0x58c8f8, 0xf4ffff, 0x0c3c78],
  may: 0x081428,
  mui: 0x0c1420,
  hong: 0x243c78,
  luoi: 0x78a0e0,
  tat: { cao: 1.4, R: [0x3c7cb4, 0x68acd8, 0x98d4f0, 0xd4f4ff, 0xffffff] },
  rChan: [5.6, 7, 3.5],
  than: { hong: 9.4, lung: 9, nguc: 11.4, u: 8.4, uCao: 3.4, co: 8.6, gay: 7, bung: 6.6 },
  duoi: { dai: [5, 5, 4.6, 4.4], goc: 0.34, cong: -0.36, r: [2.8, 1.5], le: 6 },
  dau: { to: 1.12, mom: 6 },
  bong: 27,
  soDo: {
    co_the: 1.9,
    dat: DAT,
    hong: [27, 48.6],
    vai: [49, 45.4],
    dui: [12.4, 11],
    tay: [12, 10.6],
    ban: [7, 4.4],
    co: [17.4, 0.76],
    chan: [51, 24, 45, 30],
    saiDi: 14,
    saiChay: 22,
    nhac: 4.8,
    dauSan: 60,
    haToiDa: 12.6,
    danh: (k, chan) =>
      [
        { x: -2, y: 2.4, co: -1.4, co_: -0.2, tai: 0.6, chan: chan([0, 0, 0, 0]) },
        {
          x: -6,
          y: -0.6,
          nghieng: 0.34,
          co_: 0,
          dau: -0.1,
          ham: 0.4,
          duoi: 0.3,
          chan: chan([-1, 1, 1, 1], [17, 0, 13, 0], [-0.7, 0, -0.6, 0]),
        },
        {
          x: -6.6,
          y: -2,
          nghieng: 0.46,
          co_: -0.06,
          dau: 0,
          ham: 0.9,
          duoi: 0.4,
          vuot: 1,
          chan: chan([1, 1, 4, 1], [24, 0, 20, 0], [-0.5, 0, -0.4, 0]),
        },
        {
          x: -1,
          y: 3.4,
          nghieng: -0.1,
          co_: -0.34,
          dau: 0,
          ham: 1,
          duoi: 0.6,
          vuot: 1,
          nut: 1,
          chan: chan([5, -3, 2, -2]),
        },
        {
          x: -1,
          y: 3,
          nghieng: -0.07,
          co_: -0.26,
          ham: 0.6,
          duoi: 0.3,
          nut: 2,
          chan: chan([4.4, -2.4, 1.6, -1.6]),
        },
        { x: -0.6, y: 1.2, co_: -0.1, ham: 0.1, nut: 3, chan: chan([1.6, -1, 0.6, -0.6]) },
      ][k],
    rieng: (k, chan) => {
      const n = [0.3, 0.8, 1, 1, 0.8, 0.25][k];
      return {
        x: -3 * n,
        y: 2 * n,
        nghieng: 0.1 * n,
        co_: 0.16 * n,
        dau: 0.34 * n,
        ham: [0, 0.4, 1, 1, 0.8, 0.1][k],
        tho: 1.6 * n,
        duoi: 0.4 * n,
        xoe: n,
        mua: k,
        chan: chan([2 * n, -2 * n, 2 * n, -2 * n]),
      };
    },
  },
  // hàn khí: vầng mờ sau lưng, chỉ vào chỗ trống
  nen(v, x, k, id) {
    if (id === "chet" && k > 2) return;
    for (let i = 0; i < 9; i++) {
      const t = (x.pha + bam(i, 61)) % 1;
      const a = 10 + bam(i, 62) * 62;
      const b = DAT - 4 - t * 44;
      for (const [dx, dy] of [
        [0, 0],
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ])
        v.phu(
          a + dx,
          b + dy,
          dx || dy ? BANG[1] : BANG[3],
          (dx || dy ? 0.55 : 0.95) * (1 - t * 0.6),
        );
    }
  },
  truocThan(v, x) {
    // mũi thương băng ở chót đuôi: bản chính + hai ngạnh
    const d = x.dotDuoi;
    const [a, b] = [d.at(-2), d.at(-1)];
    const g = Math.atan2(b[1] - a[1], b[0] - a[0]);
    gai(v, DAT, b, g + 0.9, 5, 1.6, BANGT);
    gai(v, DAT, b, g - 0.9, 5, 1.6, BANG);
    gai(v, DAT, b, g, 11, 2.8, BANG);
  },
  lung(v, x, k, id) {
    // gai lưng: cao thấp xen kẽ, ngả ra sau; gục thì gãy còn nửa
    const co = (x.p.nam ?? 0) > 0.5 ? 0.5 : 1 + (x.p.xoe ?? 0) * 0.35;
    for (let i = 0; i < 8; i++) {
      const s = x.song(0.02 + i * 0.088);
      const l = (i % 2 ? 6 : 9.6) + i * 0.35;
      gai(v, DAT, [s.o[0], s.o[1] + 1.6], s.g - 0.34, l * co, 2.2, i % 2 ? BANGT : BANG);
    }
    // mảng băng bám sườn
    for (const [a, b, r] of [
      [0.24, 7, 2.8],
      [0.42, 9, 2.2],
      [0.12, 11, 2],
    ]) {
      const s = x.song(a);
      const o = [s.o[0] - Math.cos(s.g) * b, s.o[1] - Math.sin(s.g) * b];
      v.da(
        [
          [o[0] - r * 1.5, o[1]],
          [o[0], o[1] - r],
          [o[0] + r * 1.4, o[1] - 0.6],
          [o[0] + 0.4, o[1] + r],
        ],
        BANGT[1],
      );
      v.net(
        [
          [o[0] - r, o[1] - 0.4],
          [o[0], o[1] - r + 1],
        ],
        BANG[2],
      );
    }
  },
  sauDau(v, x, k, id) {
    const { D, p } = x;
    const nam = p.nam ?? 0;
    const xoe = 1 + (p.xoe ?? 0) * 0.28 + p.tho * 0.05;
    const goc0 = -x.gocDau;
    const tam = D(-2.6, 0.8);
    const lay = 0.05 * Math.sin(x.pha * 2 * Math.PI);
    // bờm tầng sau: gai dài sậm; tầng trước: gai ngắn sáng. Góc chạy từ đỉnh đầu vòng ra sau rồi xuống ức
    for (const [n, r0, l0, rong, M] of [
      [10, 5, 15, 4.2, BANGT],
      [8, 5, 9.4, 3.6, BANG],
    ])
      for (let i = 0; i < n; i++) {
        const f = i / (n - 1);
        const g = goc0 - 1.1 - (f + (n === 8 ? 0.02 : 0)) * 3.6 + lay * (i % 2 ? 1 : -1);
        const l = l0 * (0.8 + 0.3 * bam(i, n)) * xoe * (f > 0.75 ? 0.86 : 1) * (1 - nam * 0.3);
        const o = [tam[0] + Math.cos(g) * r0, tam[1] + Math.sin(g) * r0];
        gai(v, DAT, o, g, l, rong, M);
      }
  },
  trenDau(v, x) {
    const { D, p } = x;
    const g0 = -x.gocDau - Math.PI / 2;
    const xep = (p.nam ?? 0) > 0.5 ? 0.6 : 1;
    // vương miện: năm chóp, giữa cao nhất
    for (const [a, l, w] of [
      [-6, 6, 1.6],
      [2.2, 6, 1.6],
      [-4.2, 9.4, 1.9],
      [0.6, 9, 1.9],
      [-1.8, 13, 2.3],
    ])
      gai(v, DAT, D(a, -5.4), g0 + (a + 1.8) * 0.07, l * xep, w, BANG);
    v.net([D(-7, -4.8), D(-2, -6), D(3.4, -4.6)], BANG[3]);
    v.net([D(-7, -4), D(-2, -5.2), D(3.6, -3.8)], BANG[0]);
    // râu nhũ băng dưới cằm
    for (const [a, l] of [
      [0, 6],
      [2.4, 8],
      [4.6, 5],
    ])
      gai(v, DAT, x.H(a, 7), Math.PI / 2 - x.gocDau * 0.4, l * xep, 1.3, BANG);
  },
  sau(v, x, k, id) {
    const { p, D } = x;
    const giu = giuKhung(v, DAT);
    // hơi lạnh từ mũi
    if (!p.nam)
      for (let i = 0; i < 5; i++) {
        const t = (x.pha + i / 5) % 1;
        const [a, b] = D(10 + t * 7, 3 + t * 3 + Math.sin(i * 2) * 1.2);
        if (a < v.w - 3) v.phu(a, b, BANG[3], 0.8 * (1 - t));
      }
    if (p.nut) {
      // băng trồi trước chân: ba cụm chéo ra hai phía, khung sau vỡ vụn
      const cao = [0, 1, 0.8, 0.3][p.nut];
      for (const [i, [a, l, g]] of [
        [58, 13, -1.9],
        [80, 11, -1.1],
        [64, 19, -1.7],
        [75, 17, -1.25],
        [70, 23, -1.5],
      ].entries())
        gai(v, DAT, giu([a, DAT + 0.6]), g, l * cao, 2.6 + (i > 2 ? 0.8 : 0), i % 2 ? BANGT : BANG);
      for (let i = 0; i < 14; i++) {
        const g = -Math.PI * bam(i, 64);
        const l = [0, 12, 18, 20][p.nut] * (0.6 + 0.6 * bam(i, 65));
        const [a, b] = [68 + Math.cos(g) * l, DAT - 4 + Math.sin(g) * l * 1.1];
        if (a > 40 && a < v.w - 4 && b > 3) {
          v.px(a, b, BANG[2 + (i % 2)]);
          v.px(a + 1, b, BANG[1]);
        }
      }
    }
    if (p.mua !== undefined)
      // nhũ băng rơi: mỗi nhũ một thời điểm; chạm đất thì vỡ
      for (let i = 0; i < 9; i++) {
        const a = [7, 80, 18, 70, 12, 76, 3.6, 84, 63][i];
        const t = (p.mua - 1 - (i % 3) * 0.7) / 2;
        if (t < 0 || t > 1.5) continue;
        if (t < 1) {
          const b = 4 + t * (DAT - 16);
          gai(v, DAT, giu([a, b]), Math.PI / 2, 11, 1.8, BANG);
          for (let j = 1; j < 6; j++)
            if (b - j * 1.6 > 2) v.phu(a, b - j * 1.6, BANG[1], 0.6 - j * 0.1);
        } else
          for (let j = 0; j < 7; j++) {
            const g = -Math.PI * (0.1 + 0.8 * bam(i, j, 67));
            const q = giu([a + Math.cos(g) * 6, DAT + Math.sin(g) * 7 * bam(j, i, 68)]);
            v.px(...q.map(Math.floor), BANG[1 + (j % 3)]);
          }
      }
  },
};

export const THIEN_HAN_VUONG = {
  ma: "T-03",
  w: 88,
  h: 80,
  rieng: "Mưa băng",
  chu_thich:
    "Thiên Hàn Vương 88x80, 39 khung: thở, đi, chạy, chồm giậm đất cho băng trồi, trúng đòn, chết gục, ngửa đầu gầm gọi mưa băng; sư tử băng bờm gai hai tầng, vương miện, đuôi mũi thương",
  ngay: "2026-12-24",
  soDo: loai.soDo,
  ve: (id, k) => veThu(loai, id, k),
};
