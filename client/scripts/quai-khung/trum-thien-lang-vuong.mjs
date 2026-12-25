// Thiên Lang Vương (T-07), 88x80: TRÙM chúa Lang Hoang. Thiên lang bạc lam chân cao, bờm và đuôi là dải lông dài bay về sau như đuôi sao chổi, vương miện vàng nạm ngọc lam, vành trăng khuyết sau vai, ấn sao trên sườn.
// Đánh: rạp mình rồi lao tới vung lưỡi trăng (Xé nát). Động tác riêng: PHỆ NGUYỆT, trăng tròn hiện trước mặt, chồm dậy ngoạm khuyết rồi trăng vỡ thành mảnh.
import { bam, tong } from "../so-sanh-opus-56/net.mjs";
import { lop } from "./bon-chan.mjs";
import { gai, giuKhung, veThu } from "./trum-thu.mjs";

const BAC = [0x1a2650, 0x344c88, 0x5c7cb8, 0x94b2e4, 0xd0e4ff, 0xffffff];
const DAI = [0x3c549c, 0x6484d0, 0x9cbcf4, 0xdcecff, 0xffffff];
const DAIT = [0x2a3a78, 0x4460ac, 0x6c8cd4, 0x9cbcf0, 0xc4dcff];
const VANG = [0x8c5a18, 0xd09428, 0xf8cc50, 0xfff4b0];
const NGOC = [0x1890b0, 0x58e0f0, 0xe0ffff];
const TRANG = [0x7ca4f0, 0xb8d4ff, 0xe8f4ff, 0xffffff];
const DAT = 70;

/** Dải lông dài: gốc `o`, hướng `g`, uốn sóng theo pha; thuôn dần về chót. */
function dai(v, o, g, l, r, pha, M, cong = 0.05, phong = 0) {
  const giu = giuKhung(v, DAT - 2);
  const n = Math.max(4, Math.round(l / 3));
  const d = [[...giu(o), phong ? r * 0.6 : r]];
  let [a, b] = o;
  for (let i = 1; i <= n; i++) {
    const t = i / n;
    const h = g + cong * i + 0.34 * t * Math.sin(2 * Math.PI * (pha - t * 0.8));
    a += (Math.cos(h) * l) / n;
    b += (Math.sin(h) * l) / n;
    // `phong` > 0: phồng ở giữa rồi mới thuôn (đuôi)
    const q = t < phong ? 0.6 + (0.4 * t) / phong : ((1 - t) / (1 - phong)) ** 0.7;
    const [c, e] = giu([a, b]);
    d.push([Math.max(r * q + 3, c), Math.min(DAT - r * q, e), r * q + 0.35]);
  }
  lop(v, (t) =>
    t.khoi(
      d.slice(1).map((q, i) => [...d[i], ...q]),
      (p, q, s) => tong(M, s * 0.95),
      { dinh: 0.5, day: 3 },
    ),
  );
  return d.at(-1);
}

/** Trăng tròn tâm `o` bán kính `r`; `khuyet` = các miệng cắn [góc, sâu]. */
function trang(v, o, r, can, dam) {
  for (let y = -Math.ceil(r) - 3; y <= r + 3; y++)
    for (let x = -Math.ceil(r) - 3; x <= r + 3; x++) {
      const d = Math.hypot(x, y);
      const [a, b] = [o[0] + x, o[1] + y];
      if (d > r + 3 || a < 2 || a > v.w - 3 || b < 2 || b > DAT) continue;
      if (can.some(([p, q, c]) => Math.hypot(x - p * r, y - q * r) < c * r)) continue;
      if (d > r) v.phu(a, b, TRANG[0], 0.4 * dam * (1 - (d - r) / 3));
      else {
        const lom =
          Math.hypot(x + r * 0.3, y + r * 0.2) < r * 0.22 ||
          Math.hypot(x - r * 0.3, y - r * 0.35) < r * 0.28;
        v.phu(a, b, TRANG[d > r - 1.2 ? 3 : lom ? 1 : 2], dam);
      }
    }
}

const loai = {
  w: 88,
  h: 80,
  R: BAC,
  B: [0x5c6c98, 0x98a8cc, 0xd0daf0, 0xffffff],
  vuot: [0xc8f0ff, 0xffffff],
  vien: 0x101830,
  mat: [0x40c8f0, 0xf0ffff, 0x1050a0],
  may: 0x26345c,
  mui: 0x141c34,
  hong: 0x30407c,
  luoi: 0x7cb0e8,
  tat: { cao: 0.6, R: [0x384878, 0x5c74ac, 0x88a4d8, 0xb8d0f4, 0xe4f0ff] },
  rChan: [4.4, 5.6, 2.5],
  than: { hong: 7, lung: 6, nguc: 9.2, u: 5.8, uCao: 2.6, co: 7, gay: 5.6, bung: 4.4 },
  duoi: { dai: [4.4, 4.4, 4], goc: 0.1, cong: -0.16, r: [2.6, 3], le: 15 },
  dau: { to: 1, mom: 9.4, momR: 3, ha: 2.4 },
  bong: 26,
  soDo: {
    co_the: 1.6,
    dat: DAT,
    hong: [33, 45],
    vai: [54, 42],
    dui: [13, 12.6],
    tay: [13, 12.4],
    ban: [6, 4],
    co: [16.4, 0.74],
    chan: [54, 27, 61, 35],
    saiDi: 14,
    saiChay: 22,
    nhac: 5,
    dauSan: 60,
    haToiDa: 15.6,
    danh: (k, chan) =>
      [
        {
          x: -4,
          y: 4,
          co: -1.4,
          co_: -0.3,
          dau: 0.1,
          ham: 0.2,
          duoi: 0.3,
          chan: chan([0, 0, 0, 0]),
        },
        {
          x: -7,
          y: 7,
          nghieng: -0.1,
          co: -2,
          co_: -0.42,
          dau: 0.16,
          ham: 0.5,
          duoi: 0.6,
          chan: chan([-1, 1, -2, 1]),
        },
        {
          x: -3,
          y: -1,
          nghieng: 0.3,
          co: 1.8,
          co_: -0.1,
          dau: 0.06,
          ham: 1,
          vuot: 1,
          duoi: -0.1,
          chan: chan([4, -4, 3, -3], [18, 0, 13, 0], [-0.6, 0.2, -0.5, 0.2]),
        },
        {
          x: -3,
          y: 3,
          nghieng: -0.06,
          co: 1.6,
          co_: -0.3,
          ham: 0.9,
          duoi: 0.4,
          chem: 1,
          chan: chan([5, -5, 3, -4]),
        },
        {
          x: -2,
          y: 2.4,
          co: 0.6,
          co_: -0.2,
          ham: 0.4,
          duoi: 0.2,
          chem: 2,
          chan: chan([3, -3, 2, -2]),
        },
        { x: -1, y: 1, co_: -0.08, chan: chan([1.2, -1, 0.6, -0.6]) },
      ][k],
    rieng: (k, chan) => {
      const n = [0, 0.3, 0.9, 1, 0.5, 0.2][k];
      return {
        x: -5 * n - 2,
        y: [2, 5, 0, 0, 2, 1][k],
        nghieng: [0, -0.06, 0.34, 0.38, 0.12, 0][k],
        co_: [0, -0.24, 0.04, 0, 0.1, 0][k],
        dau: [0.1, 0.24, 0.1, -0.06, 0.16, 0.05][k],
        ham: [0.1, 0.5, 1.1, 0.24, 0.7, 0.1][k],
        tho: n,
        duoi: 0.4 * n,
        vuot: k === 2 || k === 3 ? 1 : 0,
        chan:
          k === 2 || k === 3
            ? chan([1, 1, 4, 1], [19, 0, 14, 0], [-0.6, 0, -0.5, 0])
            : chan([n, -n, n, -n]),
      };
    },
  },
  nen(v, x, k, id) {
    const nam = x.p.nam ?? 0;
    // vành trăng khuyết lơ lửng sau vai: dấu hiệu chúa Lang Hoang; gục thì tắt
    if (nam < 0.5) {
      const o = [x.vai[0] - 12, x.vai[1] - 12];
      const r = 20 + Math.sin(x.pha * 2 * Math.PI) * 0.6;
      const no = id === "chet" ? 1 - k * 0.3 : 1;
      for (let b = 2; b < DAT - 4; b++)
        for (let a = 2; a < v.w - 3; a++) {
          const d = Math.hypot(a - o[0], b - o[1]);
          const e = Math.hypot(a - o[0] - 6.4, b - o[1] - 3.4);
          if (d < r && e > r - 2.6) v.phu(a, b, TRANG[d > r - 1.2 ? 3 : 1], 0.8 * no);
          else if (d < r + 2 && d >= r && e > r - 0.6) v.phu(a, b, TRANG[0], 0.35 * no);
        }
    }
    if (id === "chet" && k > 2) return;
    // bụi sao: chớp tắt chữ thập
    for (let i = 0; i < 7; i++) {
      const t = (x.pha + bam(i, 91)) % 1;
      const a = Math.round(8 + bam(i, 92) * 70);
      const b = Math.round(DAT - 8 - bam(i, 93) * 50 - t * 5);
      const m = Math.sin(Math.PI * t);
      v.phu(a, b, TRANG[3], m);
      if (m > 0.6)
        for (const [p, q] of [
          [1, 0],
          [-1, 0],
          [0, 1],
          [0, -1],
        ])
          v.phu(a + p, b + q, TRANG[1], m * 0.6);
    }
  },
  truocThan(v, x) {
    // đuôi sao chổi: ba dải lông dài chập gốc, tách chót
    const b = x.dotDuoi.at(-1);
    const nam = x.p.nam ?? 0;
    // hướng lấy thẳng từ tư thế, không lấy từ hai đốt cuối: đốt bị kẹp ở mép trái làm góc nhảy giữa hai khung
    const g = Math.PI + (0.62 + x.p.duoi * 0.7) * (1 - nam) - 0.4 * nam;
    for (const [lech, l, r, M, tre] of [
      [-0.2, 17, 2.8, DAIT, 0.1],
      [0.34, 18, 2.8, DAIT, 0.2],
      [0.08, 21, 3.8, DAI, 0],
    ])
      dai(
        v,
        b,
        g + lech * (1 - nam * 0.6),
        l * (1 - nam * 0.3),
        r,
        x.pha + tre,
        M,
        0.07 * (1 - nam),
        0.4,
      );
  },
  lung(v, x) {
    const nam = x.p.nam ?? 0;
    // chòm sao trên sườn: năm điểm nối nhau, sáng lần lượt
    if (nam < 0.5) {
      const Q = [
        [0.1, 5],
        [0.24, 8.4],
        [0.38, 5.4],
        [0.52, 8.6],
        [0.6, 5],
      ].map(([t, l]) => {
        const s = x.song(t);
        return [s.o[0] - Math.cos(s.g) * l, s.o[1] - Math.sin(s.g) * l];
      });
      v.net(Q, DAI[1]);
      Q.forEach(([a, b], i) => {
        const [p, q] = [Math.floor(a), Math.floor(b)];
        v.px(p, q, NGOC[2]);
        if (Math.floor(x.pha * 4 + i) % 2 === 0)
          for (const [e, f] of [
            [1, 0],
            [-1, 0],
            [0, 1],
            [0, -1],
          ])
            v.px(p + e, q + f, NGOC[1]);
      });
    }
    // lông lưng hất về sau
    for (let i = 0; i < 6; i++) {
      const s = x.song(0.05 + i * 0.1);
      const l = (5 + i * 0.8 + (i % 2) * 1.6) * (1 - nam * 0.4);
      gai(v, DAT, [s.o[0], s.o[1] + 1.4], s.g - 0.95, l, 1.9, i % 2 ? DAI : DAIT);
    }
  },
  sauDau(v, x) {
    const { p, vai, dau } = x;
    const nam = p.nam ?? 0;
    const l0 = 1 - nam * 0.35;
    gai(v, DAT, x.D(1.4, -5), -x.gocDau - 1.75, 9, 2.2, [BAC[0], BAC[0], BAC[1], BAC[2]]);
    // yếm lông ức
    const uc = [(vai[0] + dau[0]) / 2 + 2.6, (vai[1] + dau[1]) / 2 + 4.6];
    for (let i = 0; i < 5; i++)
      gai(
        v,
        DAT,
        [uc[0] - 4 + i * 1.7, uc[1] + 4 - i * 1.8],
        2 - i * 0.22 + 0.06 * Math.sin(x.pha * 2 * Math.PI + i),
        (9 - i * 0.7) * l0,
        2.2,
        i % 2 ? [BAC[2], BAC[3], BAC[4], BAC[5]] : DAI,
      );
    // bờm: dải dài bay về sau, lớp sậm dưới, lớp sáng trên
    for (const [M, n, l, r, tre] of [
      [DAIT, 4, 21, 2.7, 0.35],
      [DAI, 4, 17, 2.5, 0],
    ])
      for (let i = n - 1; i >= 0; i--) {
        const s = x.song(0.98 - i * 0.105 - tre * 0.1);
        dai(
          v,
          [s.o[0] + 1, s.o[1] + 2.4],
          s.g - 1.02 + nam * 0.1,
          (l - i * 1.6) * l0,
          r,
          x.pha + tre + i * 0.17,
          M,
          -0.03,
        );
      }
  },
  trenDau(v, x) {
    const { D, p } = x;
    const nam = p.nam ?? 0;
    // tai gần
    const o = D(-3.2, -4);
    const g = -x.gocDau - 2.05 - nam * 0.5;
    gai(v, DAT, o, g, 10, 2.6, [BAC[1], BAC[3], BAC[4], BAC[5]]);
    gai(v, DAT, [o[0] + Math.cos(g) * 1.6, o[1] + Math.sin(g) * 1.6], g, 5.4, 0.9, [
      DAIT[0],
      DAIT[0],
      DAIT[1],
      DAIT[1],
    ]);
    // vương miện vàng ba chóp, ngọc lam giữa
    const g0 = -x.gocDau - Math.PI / 2;
    for (const [a, l, w] of [
      [-2, 5, 1.6],
      [4.6, 5, 1.6],
      [1.4, 8, 2],
    ])
      gai(v, DAT, D(a, -5.4), g0 + (a - 1.4) * 0.06, l * (1 - nam * 0.2), w, VANG);
    v.net([D(-3.4, -5), D(1.4, -6), D(6, -4.4)], VANG[2]);
    v.net([D(-3.4, -4), D(1.4, -5), D(6, -3.4)], VANG[0]);
    const n = D(1.4, -6.6).map(Math.floor);
    v.px(n[0], n[1], NGOC[2]);
    v.px(n[0] + 1, n[1], NGOC[1]);
    v.px(n[0], n[1] + 1, NGOC[1]);
    v.px(n[0] + 1, n[1] + 1, NGOC[0]);
    // lông má
    for (let i = 0; i < 3; i++)
      gai(
        v,
        DAT,
        D(-3.2 + i * 1.3, 2.6 + i * 1.3),
        -x.gocDau + 2.7 - i * 0.3,
        6.4,
        1.8,
        i % 2 ? DAI : [BAC[2], BAC[3], BAC[4], BAC[5]],
      );
  },
  sau(v, x, k, id) {
    const { p, D } = x;
    if (p.chem) {
      // lưỡi trăng lớn chém trước mặt
      const o = [x.dau[0] - 6, x.dau[1] + 8];
      const r = p.chem === 1 ? 24 : 26;
      for (let b = 3; b < DAT; b++)
        for (let a = 40; a < v.w - 3; a++) {
          const d = Math.hypot(a - o[0], b - o[1]);
          const e = Math.hypot(a - o[0] + 6, b - o[1]);
          if (d > r || e < r - (p.chem === 1 ? 1 : -2.4) || a < o[0] + 8) continue;
          if (p.chem === 2 && bam(a >> 1, b >> 1, 94) < 0.45) continue;
          v.phu(a, b, TRANG[d > r - 1.4 ? 3 : e > r + 2 ? 2 : 1], p.chem === 1 ? 0.95 : 0.6);
        }
    }
    if (id === "rieng") {
      const o = [74, 21];
      if (k < 3) trang(v, o, [5, 9, 10.5][k], [], [0.6, 0.9, 1][k]);
      if (k === 3)
        trang(
          v,
          o,
          10.5,
          [
            [-1.02, 0.1, 0.78],
            [-0.62, 0.8, 0.5],
          ],
          1,
        );
      if (k === 3 || k === 4)
        for (let i = 0; i < 16; i++) {
          const g = (i / 16) * 2 * Math.PI + bam(i, 95);
          const l = (k === 3 ? 6 : 10) + bam(i, 96) * (k === 3 ? 4 : 9);
          const c = k === 3 ? D(11, 2) : o;
          const [a, b] = [c[0] + Math.cos(g) * l, c[1] + Math.sin(g) * l];
          if (a < 3 || a > v.w - 5 || b < 3) continue;
          v.phu(a, b, TRANG[3], 1);
          v.phu(a + 1, b, TRANG[1], 0.9);
          if (k === 4) v.phu(a, b + 1, TRANG[1], 0.8);
        }
      if (k === 4) trang(v, [o[0] + 2, o[1]], 9, [[-0.5, 0.1, 1]], 0.7);
    }
  },
};

export const THIEN_LANG_VUONG = {
  ma: "T-07",
  w: 88,
  h: 80,
  rieng: "Phệ nguyệt",
  chu_thich:
    "Thiên Lang Vương 88x80, 39 khung: thở, đi, chạy, lao vung lưỡi trăng, trúng đòn, chết gục, chồm dậy ngoạm vỡ trăng tròn; sói bạc lam, bờm dải lông dài, vương miện vàng ngọc lam, vành trăng sau vai",
  ngay: "2026-12-24",
  the: {
    doi_tuong: "Thiên Lang Vương",
    nhom: "T",
    hien_tai: {
      anh: "T-07/hien-tai.png",
      chu_thich: "hình đang dùng trong game, một thế đứng",
      co_goc: [88, 80],
    },
  },
  soDo: loai.soDo,
  ve: (id, k) => veThu(loai, id, k),
};
