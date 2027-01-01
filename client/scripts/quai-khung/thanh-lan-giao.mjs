// Thanh Lân Giao (Hàn Giao Lĩnh, #3440), 108x90: giao vảy ngọc bích nằm dưới thác, nước rơi trúng lưng thì đóng băng. Mình rắn dài chỉ có hai chân trước, cổ dựng cao, MỘT sừng ngọc, râu dài;
// lưng còn cắm cây thương gãy của kẻ đến trước, quanh chỗ cắm băng phủ thành mỏm. Khác Phúc Hải Giao (không chân, vây buồm cam) và các loài Giao bốn chân ở Triều Khư.
// Đánh: ngả cổ ra sau rồi bổ xuống cắn. Động tác riêng: THÁC BĂNG, gọi thác đổ lên lưng, nước đông thành trụ băng rồi nổ tung.
import { bam, tong, Tranh } from "../so-sanh-opus-56/net.mjs";
import { he, lop } from "./bon-chan.mjs";
import { buocChan, khop, lerp } from "./dong-tac.mjs";

const W = 108;
const H = 90;
const DAT = 81;
const PI = Math.PI;
const NGOC = [0x0a2c2c, 0x124a44, 0x1b7060, 0x2f9c7c, 0x62c89c, 0xaeecc6, 0xe6fcec];
const BUNG = [0x86744a, 0xc0ae72, 0xe6d9a0, 0xfbf5d2];
const BANG_ = [0x3480b0, 0x78c6e6, 0xc2f0fb, 0xffffff];
const BOM = [0x3c8c94, 0x84ccc8, 0xc8f0e4];
const SUNG = [0x1c6a58, 0x4cb890, 0xa4f0c8, 0xf0fff4];
const GO = [0x33241c, 0x5e4230, 0x8c6848];
const THEP = [0x4c5864, 0x94a4b0, 0xdce6ec];
const VAI_DO = [0x5c1820, 0xa42c34];
const VIEN = 0x08181c;
const sin = (t) => Math.sin(t * 2 * PI);
const cos = (t) => Math.cos(t * 2 * PI);

const SO_DO = { dat: DAT, chan: [60, 69], saiDi: 11, saiChay: 17, truDi: 0.64, truChay: 0.46 };
/** Trục thân lúc đứng, từ gáy tới chót đuôi. */
const TRUC = [
  [77, 25],
  [68, 32],
  [66, 47],
  [57, 62],
  [43, 60],
  [32, 63],
  [21, 73],
  [10, 65],
];
const DAY = [5.6, 6.8, 8.8, 9.4, 8.6, 7, 4.4, 1.2];
const nghi = () => ({
  doi: [], // lệch từng điểm trục
  gd: 0,
  ham: 0,
  mat: 1,
  song: 0,
  pha: 0,
  rau: 0, // râu, bờm bay ngược ra sau
  thuong: 0, // cán thương nghiêng thêm
  chan: [0, 1].map(() => ({ x: 0, y: 0, cham: true })),
});
const cung = (xs, ys = [0, 0]) => xs.map((x, i) => ({ x, y: ys[i], cham: ys[i] === 0 }));
/** Lệch cả trục: `dau` cho gáy và cổ, `than` cho phần còn lại, nhạt dần về đuôi. */
const lech = (dau, co, nguc, lung = [0, 0]) => [
  dau,
  co,
  nguc,
  [(nguc[0] + lung[0]) / 2, (nguc[1] + lung[1]) / 2],
  lung,
  [lung[0] * 0.6, lung[1] * 0.6],
];

const BANG = {
  danh: [
    { doi: lech([-6, 1], [-3, 1], [-1, 2]), gd: 0.05, rau: 0.1 },
    {
      doi: lech([-18, 1], [-11, -1], [-5, 1], [-1, -2]),
      gd: 0.16,
      ham: 0.4,
      rau: -0.2,
      thuong: 0.06,
      chan: cung([-1, 1]),
    },
    {
      doi: lech([-20, -5], [-13, -5], [-6, -2], [-1, -3]),
      gd: 0.3,
      ham: 1,
      rau: -0.3,
      thuong: 0.1,
      chan: cung([-1, 3], [0, 8]),
    },
    {
      doi: lech([9, 26], [8, 14], [5, 5], [3, 1]),
      gd: -0.3,
      ham: 0.7,
      rau: 0.9,
      thuong: -0.14,
      can: 1,
      chan: cung([4, 9]),
    },
    {
      doi: lech([8, 29], [7, 16], [4, 6], [3, 1]),
      gd: -0.24,
      ham: 0.1,
      rau: 0.5,
      thuong: -0.08,
      can: 2,
      chan: cung([4, 9]),
    },
    { doi: lech([0, 9], [1, 5], [1, 3]), gd: -0.05, rau: 0, chan: cung([2, 4]) },
  ],
  trung: [
    {
      doi: lech([-12, -2], [-8, -1], [-4, 0], [-1, -4]),
      gd: 0.6,
      ham: 1,
      mat: 0,
      rau: -0.5,
      thuong: 0.2,
      chan: cung([1, 3], [3, 5]),
    },
    {
      doi: lech([-14, 12], [-8, 6], [-5, 4], [-2, 1]),
      gd: -0.3,
      ham: 0.4,
      mat: 0,
      rau: 0.4,
      thuong: -0.1,
      chan: cung([-2, -1]),
    },
    { doi: lech([-5, 5], [-3, 3], [-2, 2]), gd: -0.1, rau: 0.1, thuong: 0.04 },
  ],
  chet: [
    {
      doi: lech([-9, -5], [-7, -4], [-4, -3], [0, -4]),
      gd: 0.8,
      ham: 1,
      mat: 0,
      rau: -0.4,
      thuong: 0.1,
      chan: cung([2, 5], [7, 11]),
    },
    {
      doi: lech([-2, 3], [-3, 3], [-2, 4], [0, 1]),
      gd: 0.4,
      ham: 0.8,
      mat: 0,
      rau: 0.2,
      thuong: -0.05,
      chan: cung([1, 3]),
    },
    {
      doi: lech([4, 24], [3, 17], [1, 11], [0, 5]),
      gd: -0.1,
      ham: 0.7,
      mat: 0,
      rau: -0.4,
      thuong: 0.16,
      chan: cung([5, 8]),
    },
    {
      doi: lech([10, 47], [7, 39], [2, 25], [0, 11]),
      gd: -0.1,
      ham: 0.5,
      mat: 0,
      rau: 0.1,
      thuong: 0.3,
      bui: 1,
      nam: 1,
      chan: cung([12, 14]),
    },
    {
      doi: lech([10, 48.4], [7, 41], [2, 26.4], [0, 13]),
      gd: 0,
      ham: 0.3,
      mat: 0,
      rau: 0,
      thuong: 0.4,
      bui: 0.5,
      nam: 1,
      chan: cung([13, 15]),
    },
    {
      doi: lech([10, 48.8], [7, 41.6], [2, 26.8], [0, 13.6]),
      gd: 0.02,
      ham: 0.14,
      mat: 0,
      rau: -0.02,
      thuong: 0.44,
      nam: 1,
      chan: cung([13, 15]),
    },
  ],
  rieng: [
    { doi: lech([-4, 12], [-3, 7], [-1, 4], [0, 3]), gd: -0.2, rau: 0.1, thac: 0 },
    { doi: lech([-7, -4], [-5, -3], [-3, -1], [0, 0]), gd: 0.5, ham: 0.9, rau: -0.3, thac: 1 },
    {
      doi: lech([-6, -3], [-4, -2], [-3, 0], [0, 3]),
      gd: 0.36,
      ham: 0.6,
      rau: -0.1,
      thac: 2,
      thuong: 0.04,
    },
    { doi: lech([-4, 4], [-3, 3], [-2, 3], [0, 4]), gd: 0, mat: 0, rau: 0, thac: 3 },
    {
      doi: lech([4, 3], [2, 1], [1, 0], [0, -4]),
      gd: 0.1,
      ham: 1,
      rau: -0.6,
      thac: 4,
      thuong: -0.1,
      chan: cung([1, 5]),
    },
    { doi: lech([1, 4], [0, 2], [0, 1]), gd: 0, ham: 0.3, rau: 0.1, thac: 5 },
  ],
};
function tuThe(id, k) {
  const p = nghi();
  if (id === "tho") {
    const t = (k % 4) / 4;
    return {
      ...p,
      doi: lech([0, 0.9 * sin(t)], [0, 0.5 * sin(t)], [0, 0], [0, -0.7 * (1 - cos(t))]),
      gd: 0.04 * sin(t),
      song: 0.8,
      pha: t,
      rau: 0.1 * sin(t),
      mat: k % 4 === 3 ? 0 : 1,
    };
  }
  if (id === "di") {
    const t = (k % 8) / 8;
    return {
      ...p,
      doi: lech(
        [1.6 * sin(t * 2), 0.8 * cos(t * 2)],
        [0.8 * sin(t * 2), 0.6 * cos(t * 2)],
        [0, 0.8 * cos(t * 2)],
      ),
      gd: 0.04 * cos(t * 2),
      song: 2.6,
      pha: t,
      rau: 0.2 + 0.1 * sin(t * 2),
      chan: [0, 0.5].map((f) => buocChan(t - f, SO_DO.truDi, SO_DO.saiDi, 6)),
    };
  }
  if (id === "chay") {
    const t = (k % 6) / 6;
    return {
      ...p,
      doi: lech(
        [8, 15 + 1.6 * cos(t * 2)],
        [6, 8 + cos(t * 2)],
        [3, 3 + 1.4 * cos(t * 2)],
        [0, -1],
      ),
      gd: 0.04 * sin(t),
      ham: 0.3,
      song: 4.6,
      pha: t,
      rau: 0.9 + 0.1 * sin(t * 2),
      thuong: 0.06 * sin(t * 2),
      gio: 1,
      chan: [0, 0.5].map((f) => buocChan(t - f, SO_DO.truChay, SO_DO.saiChay, 9)),
    };
  }
  return { ...p, ...BANG[id][k] };
}
/** Đường cong mượt qua các điểm: `n` mẫu mỗi đoạn, kèm bán kính. */
function duongCong(P, R, n = 7) {
  const kq = [];
  const lay = (i) => P[Math.max(0, Math.min(P.length - 1, i))];
  for (let i = 0; i + 1 < P.length; i++)
    for (let j = 0; j < n; j++) {
      const t = j / n;
      const [a, b, c, d] = [lay(i - 1), lay(i), lay(i + 1), lay(i + 2)];
      const q = [0, 1].map(
        (e) =>
          0.5 *
          (2 * b[e] +
            (c[e] - a[e]) * t +
            (2 * a[e] - 5 * b[e] + 4 * c[e] - d[e]) * t * t +
            (3 * b[e] - a[e] - 3 * c[e] + d[e]) * t ** 3),
      );
      kq.push([...q, lerp(R[i], R[i + 1], t)]);
    }
  kq.push([...P.at(-1), R.at(-1)]);
  return kq;
}
function xuong(id, k) {
  const p = tuThe(id, k);
  const P = TRUC.map(([a, b], i) => {
    const [dx, dy] = p.doi[i] ?? [0, 0];
    // sóng thân chạy dần về đuôi, không làm lay cổ
    const s = i > 3 ? p.song * sin(p.pha - i * 0.22) * [1, 1, 0.9, 1.5][i - 4] : 0;
    return [Math.max(5, a + dx), Math.min(DAT - DAY[i] + 0.4, b + dy + s)];
  });
  const truc = duongCong(P, DAY).map(([a, b, r]) => [a, Math.min(DAT - r + 0.5, b), r]);
  const chan = p.chan.map((f, i) => {
    const goc = [P[2][0] - 3 + i * 5, Math.min(DAT - 5, P[2][1] + 7)];
    const ban = [SO_DO.chan[i] + f.x, DAT - f.y - i];
    const gap = khop(...goc, ban[0], ban[1] - 2, 14, 15, 1);
    gap[1] = Math.min(gap[1], DAT - 4);
    return { goc, gap, ban, cham: f.cham };
  });
  return { p, P, truc, chan };
}

function veChan(v, c, toi) {
  lop(
    v,
    (t) =>
      t.khoi(
        [
          [...c.goc, 6, ...c.gap, 4],
          [...c.gap, 3.9, c.ban[0] - 1, c.ban[1] - 2.4, 2.7],
          [c.ban[0] - 1, c.ban[1] - 1.9, 2.3, c.ban[0] + 3, c.ban[1] - 1.7, 2],
        ],
        (a, b, s) =>
          b > DAT ? null : tong(NGOC, s * 0.86 + 0.02 - toi - ((a + b * 2) % 5 === 0 ? 0.12 : 0)),
        { dinh: 0.5, day: 4 },
      ),
    { dam: 0.5 },
  );
  // tua vây ở khuỷu, vuốt ngà
  for (let i = 0; i < 3; i++)
    v.net(
      [
        [c.gap[0] - 3, c.gap[1] - 1 + i * 1.6],
        [c.gap[0] - 8 + i, Math.min(DAT, c.gap[1] - 3.4 + i * 2.6)],
      ],
      BOM[toi ? 0 : 2 - (i % 2)],
    );
  for (const d of [0, 2.6, 5.2]) {
    const y = Math.min(DAT, c.cham ? c.ban[1] : c.ban[1] + 1);
    v.px(c.ban[0] + d, y, BUNG[3]);
    v.px(c.ban[0] + d + 1, y, BUNG[toi ? 1 : 2]);
  }
}
/** Thân: mỗi điểm ảnh lấy mẫu trục gần nhất, có toạ độ dọc `u` và ngang `w` (dương = bụng). */
function veThan(v, x) {
  const T = x.truc;
  let dai = 0;
  const doc = T.map((q, i) => (dai += i ? Math.hypot(q[0] - T[i - 1][0], q[1] - T[i - 1][1]) : 0));
  const huong = T.map((_, i) => {
    const [a, b] = [T[Math.max(0, i - 1)], T[Math.min(T.length - 1, i + 1)]];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  });
  // vây lưng nhỏ như ngọn lửa, bỏ trống chỗ băng phủ
  lop(v, (t) => {
    for (let i = 3; i < T.length - 3; i += 2) {
      const [a, b, r] = T[i];
      const [ux, uy] = huong[i];
      const [nx, ny] = [-uy, ux]; // pháp tuyến phía lưng
      const cao = 3.4 + r * 0.42;
      const D = ([m, n]) => [Math.max(3, m), Math.max(3, Math.min(DAT, n))];
      t.da(
        [
          D([a + nx * (r - 1.6) - ux * 2.6, b + ny * (r - 1.6) - uy * 2.6]),
          D([a + nx * (r + cao) + ux * 3.4, b + ny * (r + cao) + uy * 3.4]),
          D([a + nx * (r - 1.6) + ux * 2.6, b + ny * (r - 1.6) + uy * 2.6]),
        ],
        (m, n) => BOM[(m + n) % 3 === 0 ? 1 : 2],
      );
    }
  });
  lop(v, (t) => {
    for (let y = 2; y <= DAT; y++)
      for (let a = 2; a < W - 2; a++) {
        let [n, tot] = [-1, 1e9];
        for (let i = 0; i < T.length; i++) {
          const d = Math.hypot(a + 0.5 - T[i][0], y + 0.5 - T[i][1]) - T[i][2];
          if (d < tot) [n, tot] = [i, d];
        }
        if (tot > 0) continue;
        const [cx, cy, r] = T[n];
        const [dx, dy] = [a + 0.5 - cx, y + 0.5 - cy];
        const w = dx * huong[n][1] - dy * huong[n][0];
        const u = doc[n] + dx * huong[n][0] + dy * huong[n][1];
        const s = 0.6 - ((dx * 0.5 + dy * 0.72) / r) * 0.42;
        if (w > r * 0.36) {
          // khoanh bụng
          t.px(a, y, tong(BUNG, s + 0.18 - (((u % 3.6) + 3.6) % 3.6 < 1 ? 0.3 : 0)));
          continue;
        }
        // vảy ngọc so le: mép tối, giữa có đốm sáng
        const hang = Math.floor((w + 30) / 3.2);
        const o = (((u + (hang % 2) * 2.2) % 4.4) + 4.4) % 4.4;
        const h = w + 30 - hang * 3.2;
        const mep = Math.hypot(o - 2.2, h - 1.6) > 2;
        const loe = Math.abs(o - 1.8) < 0.8 && h < 1.6 && h > 0.6;
        t.px(a, y, tong(NGOC, s - (mep ? 0.17 : 0) + (loe ? 0.16 : 0)));
      }
  });
  return huong;
}
function veDau(v, x) {
  const { p, truc } = x;
  const g = [truc[0][0] + 1, Math.min(DAT - 6, truc[0][1])];
  const D = he(g, p.gd);
  const bay = p.rau;
  // bờm rong ở gáy và má
  lop(v, (t) => {
    for (let i = 0; i < 7; i++) {
      const [a0, b0] = [-3 - (i % 2) * 1.4, -5 + i * 1.9];
      const g0 = PI * (0.82 + i * 0.08) - bay * 0.12 * (i - 2);
      const l = 10 - Math.abs(i - 2);
      const [m, n, q] = [
        D(a0, b0),
        D(a0 + Math.cos(g0) * l * 0.6, b0 - Math.sin(g0) * l * 0.6),
        D(a0 + Math.cos(g0 + 0.3) * l, b0 - Math.sin(g0 + 0.3) * l),
      ];
      for (const [e, c] of [
        [0, 2],
        [1, 1],
        [2, 0],
      ])
        t.net(
          [m, n, q].map(([f, h]) => [f, Math.min(DAT, h + e * 0.9)]),
          BOM[c],
        );
    }
  });
  const h = p.ham * 0.56;
  const Ha = (a, b) =>
    D(
      -1 + (a + 1) * Math.cos(h) - (b - 3) * Math.sin(h),
      3 + (a + 1) * Math.sin(h) + (b - 3) * Math.cos(h),
    );
  lop(v, (t) => {
    t.khoi(
      [[...Ha(-1, 4), 3.4, ...Ha(12, 4), 2]],
      (a, b, s) => (b > DAT ? null : tong(BUNG, s * 0.9 + 0.06)),
      { dinh: 0.4, day: 3 },
    );
    if (p.ham > 0.2) {
      t.da([D(0, 2), D(14, 2), Ha(13, 3), Ha(0, 3.6)], 0x7a2030);
      t.net([Ha(2, 2.6), Ha(9, 1.8), Ha(12, 0.6)], 0xd85c68);
    }
    // sọ, sống mũi dài, lỗ mũi gồ
    t.khoi(
      [
        [...D(0, -0.6), 6.4],
        [...D(4, 0), 5, ...D(12, 0.8), 3.2],
        [...D(13, -1.2), 2.4],
        [...D(3, -4), 2.6],
      ],
      (a, b, s) =>
        b > DAT ? null : tong(NGOC, s * 0.9 + 0.08 - ((a * 2 + b) % 6 === 0 ? 0.1 : 0)),
      { dinh: 0.7, day: 4 },
    );
    if (p.ham > 0.2)
      for (const a of [6, 9.4, 13]) {
        for (const e of [0, 1]) t.px(...D(a, 3 + e), 0xfffbe8);
        t.px(...Ha(a - 0.6, 2), 0xfffbe8);
      }
    else for (const a of [8, 12.6]) t.px(...D(a, 4), 0xfffbe8);
  });
  // sừng ngọc độc nhất: cong ra sau, có khấc, chót sáng
  lop(v, (t) => {
    for (let e = 0; e <= 17; e += 0.4) {
      const q = e / 17;
      const [a, b] = [2.4 - e * 0.62 - q * q * 3, -5 - e * 0.74 + q * q * 3.4];
      const r = 2.3 * (1 - q) + 0.5;
      for (let d = -r; d <= r; d += 0.5) {
        const [m, n] = D(a + d * 0.76, b - d * 0.62 + r * 0.2);
        if (n > 2 && n <= DAT)
          t.px(
            m,
            n,
            Math.round(e) % 4 === 0 && q < 0.8 ? SUNG[0] : SUNG[q > 0.72 ? 3 : d < 0 ? 2 : 1],
          );
      }
    }
  });
  return D;
}
function veRau(v, D, p, t) {
  // hai râu dài từ mũi, bay theo đà
  for (const [l, y0, c] of [
    [21, 1, 2],
    [15, 2.4, 1],
  ]) {
    let [a, b] = [13, y0];
    let g = lerp(-0.7, -PI * 0.9, Math.max(0, Math.min(1, p.rau)));
    for (let e = 0; e < l; e += 0.7) {
      a += Math.cos(g) * 0.7;
      b -= Math.sin(g) * 0.7;
      g += (p.rau > 0.5 ? 0.02 : -0.07) + 0.06 * Math.sin(e * 0.5 + t * 2 * PI);
      const [m, n] = D(a, b);
      if (m > W - 4 || n > DAT || m < 3) break;
      v.px(m, n, BOM[c]);
    }
  }
}
/** Cây thương gãy cắm ở gù lưng, giẻ đỏ bạc màu bay ở cán; băng đông thành mỏm quanh chỗ cắm. */
function veThuong(v, x, huong) {
  const { p, truc } = x;
  const i = 27;
  const [a, b, r] = truc[i];
  const [ux, uy] = huong[i];
  const goc = [a + uy * -(r - 2), b + ux * (r - 2)];
  const g = PI * 0.64 + p.thuong * PI * 0.9;
  const dinh = (e) => [goc[0] + Math.cos(g) * e, goc[1] - Math.sin(g) * e];
  lop(v, (t) => {
    for (let e = -1; e < 27; e += 0.5)
      for (const d of e > 23 ? [-1, 0, 1] : [0, 1]) {
        const [m, n] = dinh(e);
        const [c, f] = [m + d * Math.sin(g), n + d * Math.cos(g)];
        if (f > DAT || c < 3 || f < 3) continue;
        t.px(
          c,
          f,
          e < 4 || e > 23
            ? THEP[d === 1 ? 0 : d === 0 ? 1 : 2]
            : Math.round(e) % 5 === 0
              ? GO[0]
              : GO[d === 0 ? 2 : 1],
        );
      }
  });
  // giẻ đỏ
  for (let e = 0; e < 11; e++)
    for (const f of [0, 1, 2]) {
      const [m, n] = dinh(16 + f);
      const [c, h] = [
        m - e * 0.9,
        n + e * (0.5 - p.rau * 0.4) + Math.sin(e * 0.8 + p.pha * 2 * PI) * 0.9,
      ];
      if (c > 3 && h < DAT && !(e > 8 && f === 1))
        v.px(c, h, VAI_DO[f === 1 ? 1 : e % 3 === 0 ? 0 : 1]);
    }
  // vỏ băng trên lưng: mỏm nhọn mọc quanh
  if (p.thac === 4) return;
  lop(v, (t) => {
    for (const [j, l] of [
      [22, 5],
      [24, 8],
      [26, 7],
      [28, 10],
      [30, 7],
      [32, 5],
    ]) {
      const [m, n, q] = truc[j];
      const [hx, hy] = huong[j];
      const [nx, ny] = [-hy, hx];
      for (let e = -2.6; e <= l; e += 0.5) {
        const bk = 2.7 * (1 - Math.max(0, e) / (l + 0.4));
        for (let d = -bk; d <= bk; d += 0.5) {
          const [c, f] = [m + nx * (q - 1 + e) + hx * d, n + ny * (q - 1 + e) + hy * d];
          if (c > 2 && f > 2 && f <= DAT)
            t.px(c, f, BANG_[d > bk * 0.4 ? 3 : d > -bk * 0.3 ? 2 : 1]);
        }
      }
    }
  });
}

function mai(v, [x, y], g, l, r, mo = 1) {
  for (let e = 0; e <= l; e += 0.6) {
    const n = r * (1 - e / l);
    for (let d = -n; d <= n; d += 0.6) {
      const [a, b] = [x + Math.cos(g) * e + Math.sin(g) * d, y - Math.sin(g) * e + Math.cos(g) * d];
      if (a > 2 && a < W - 3 && b > 2 && b <= DAT)
        v.phu(a, b, BANG_[d < -n * 0.3 ? 3 : d < n * 0.4 ? 2 : 0], mo);
    }
  }
}
/** Thác đổ lên lưng: 1 bắt đầu rơi, 2 đổ mạnh, 3 đông thành trụ, 4 nổ tung, 5 vụn đọng. */
function veThac(v, n, truoc) {
  const cx = 40;
  if (n === 1 || n === 2) {
    const day = n === 1 ? 34 : 60;
    const r = n === 1 ? 6 : 10;
    if (!truoc)
      for (let y = 2; y < day; y++)
        for (let a = -r; a <= r; a++) {
          const soc = bam(a, 3) * 9;
          if (y > day - soc * (n === 1 ? 1.6 : 0.3)) continue;
          const c = (y + Math.round(bam(a, 5) * 12) + n * 3) % 9;
          v.px(
            cx + a,
            y,
            Math.abs(a) === r ? BANG_[3] : c < 2 ? BANG_[3] : bam(a, 1) > 0.5 ? BANG_[2] : BANG_[1],
          );
        }
    else if (n === 2)
      for (let i = 0; i < 26; i++) {
        const g = 0.15 + bam(i, 41) * (PI - 0.3);
        const r1 = 9 + bam(i, 42) * 12;
        v.phu(cx + Math.cos(g) * r1 * 1.5, 56 - Math.sin(g) * r1 * 0.9, BANG_[i % 3 ? 3 : 1], 0.95);
      }
    return;
  }
  if (n === 3) {
    if (truoc) {
      for (const [a, l, g] of [
        [14, 15, 1.75],
        [22, 22, 1.64],
        [58, 18, 1.46],
        [90, 14, 1.4],
        [97, 20, 1.5],
      ])
        mai(v, [a, DAT], g, l, 3.4);
      return;
    }
    for (const [a, y, g, l] of [
      [-9, 14, -2.5, 13],
      [9, 12, -0.6, 12],
      [-7, 30, -2.3, 12],
      [8, 27, -0.8, 10],
      [-9, 47, -2.6, 13],
    ])
      mai(v, [cx + a, y], g, l, 3.6);
    for (let y = 3; y < 60; y++) {
      const r = 14 - 6 * Math.sin((y / 60) * PI) + (bam(Math.floor(y / 5), 8) - 0.5) * 3;
      for (let a = -Math.round(r); a <= r; a++) {
        const o = Math.floor((a + 60 + y * 0.22 * (a < 0 ? 1 : -1)) / 3.4);
        v.px(
          cx + a,
          y,
          Math.abs(a) > r - 1.4
            ? BANG_[a < 0 ? 3 : 0]
            : BANG_[o % 3 === 0 ? 3 : o % 3 === 1 ? 2 : 1],
        );
      }
    }
    return;
  }
  if (!truoc) return;
  for (let i = 0; i < (n === 4 ? 22 : 13); i++) {
    if (n === 5) {
      mai(v, [7 + i * 7.4, DAT], PI / 2 + (bam(i, 52) - 0.5) * 1.4, 3 + bam(i, 53) * 5, 1.9, 0.9);
      continue;
    }
    const g = (i / 22) * PI * 1.24 - 0.36;
    const r = 24 + bam(i, 51) * 22;
    const o = [cx + 4 + Math.cos(g) * r * 1.16, 48 - Math.sin(g) * r];
    if (o[1] < DAT - 2) mai(v, o, g, 5 + bam(i, 54) * 5, 2.2);
  }
}

/** Đầu trên cột nước / trụ băng: bỏ viền tối, mờ dần lên mép khung cho khỏi bị cắt phẳng. Mình, đầu, sừng của giao (kể cả viền) đè lên cột thì giữ nguyên. */
function moDinhThac(v, x0) {
  const giao = new Tranh(W, H);
  veThan(giao, x0);
  veDau(giao, x0);
  giao.vien(VIEN);
  const CAO = 18;
  for (let y = 0; y < CAO; y++)
    for (let x = 2; x < 60; x++) {
      if (!v.s.alpha(x, y) || giao.s.alpha(x, y)) continue;
      const m = v.mau(x, y);
      const vien = ((m >> 8) & 255) < 110; // viền tối: thay bằng lam băng
      v.px(x, y, vien ? BANG_[1] : m, Math.round(255 * (y / CAO) ** 1.2 * (vien ? 0.6 : 1)));
    }
}

function ve(id, k) {
  const v = new Tranh(W, H);
  const x = xuong(id, k);
  const { p, chan, truc } = x;
  const t = p.pha;
  if (p.thac) veThac(v, p.thac, false);
  veChan(v, chan[1], 0.2);
  const huong = veThan(v, x);
  veThuong(v, x, huong);
  // chót đuôi: chùm lông rong
  const [ax, ay] = truc.at(-1);
  const [ux, uy] = huong.at(-3);
  for (const e of [-0.7, -0.35, 0, 0.35, 0.7]) {
    const g = Math.atan2(uy, ux) + e;
    const l = 8 - Math.abs(e) * 3;
    v.net(
      [
        truc.at(-3).slice(0, 2),
        [Math.max(3, ax + Math.cos(g) * l * 0.5), Math.min(DAT, ay + Math.sin(g) * l * 0.5)],
        [
          Math.max(3, ax + Math.cos(g + 0.2) * l),
          Math.max(3, Math.min(DAT, ay + Math.sin(g + 0.2) * l)),
        ],
      ],
      BOM[e === 0 ? 2 : Math.abs(e) > 0.5 ? 0 : 1],
    );
  }
  veChan(v, chan[0], 0);
  const D = veDau(v, x);
  v.vien(VIEN, { sang: 0.74, khuat: 0.92 });
  veRau(v, D, p, t);
  // mắt vàng rực dưới gờ mày
  const c = (a, b, m) => {
    const [e, f] = D(a, b).map(Math.floor);
    if (f <= DAT) v.px(e, f, m);
  };
  if (p.mat)
    for (const [a, b, m] of [
      [3, -1.4, VIEN],
      [4, -1.4, 0xffd648],
      [5, -1.4, 0xfff6b0],
      [6, -1.4, VIEN],
      [4, -0.4, 0xd88a18],
      [5, -0.4, VIEN],
    ])
      c(a, b, m);
  else for (const a of [3, 4, 5, 6]) c(a, -1, VIEN);
  for (let a = 1.4; a < 7; a += 0.6) c(a, -2.6, NGOC[5]);
  c(13.4, -1.6, VIEN);
  if (p.ham <= 0.2) for (let a = 2; a < 14; a += 0.7) c(a, 3, NGOC[0]);
  if (p.thac) veThac(v, p.thac, true);
  if (p.thac > 0 && p.thac < 4) moDinhThac(v, x);
  hieuUng(v, x, id, k);
  const xs = [truc.at(-1)[0] + 6, chan[0].ban[0], chan[1].ban[0], p.nam ? 92 : 0].filter(Boolean);
  v.bong(
    (Math.min(...xs) + Math.max(...xs)) / 2,
    DAT + 1.2,
    (Math.max(...xs) - Math.min(...xs)) / 2 + 4,
    2.6,
    76,
  );
  return v.s;
}
function hieuUng(v, x, id, k) {
  const { p, truc } = x;
  // hơi lạnh rỏ từ mỏm băng trên lưng
  if (id === "tho" || id === "di")
    for (let i = 0; i < 5; i++) {
      const q = (p.pha + i * 0.2) % 1;
      const [a, b] = [34 + bam(i, 61) * 16, 46 - q * 16];
      if (!v.dac(Math.round(a), Math.round(b))) v.phu(a - q * 4, b, BANG_[2], 0.8 * (1 - q));
    }
  if (p.gio)
    for (let i = 0; i < 12; i++) {
      // nước bắn hai bên thân trườn
      const q = (i / 12 + p.pha) % 1;
      const [a, b] = [50 - q * 44, DAT - bam(i, 62) * 13 * Math.sin(q * PI) - 0.5];
      if (!v.dac(Math.round(a), Math.round(b))) v.phu(a, b, BANG_[i % 2 ? 3 : 1], 0.95 - q * 0.5);
    }
  if (p.can) {
    const [cx, cy] = [Math.min(W - 9, truc[0][0] + 16), Math.min(DAT - 6, truc[0][1] + 5)];
    if (p.can === 1)
      // hai vệt nanh khép vào nhau
      for (const ben of [-1, 1])
        for (let i = 0; i <= 26; i++) {
          const q = i / 26;
          const [a, b] = [cx - 9 + Math.sin(q * PI) * 13, cy + ben * (16 - q * 15)];
          for (let e = 0; e < 2.4 * Math.sin(q * PI); e += 0.6)
            if (a - e < W - 3 && b < DAT) v.phu(a - e, b, BANG_[e < 1 ? 3 : 1], 0.95);
        }
    for (let i = 0; i < 7; i++)
      mai(
        v,
        [cx - 8 + i * 2.6, DAT],
        PI / 2 - (i - 3) * 0.2,
        (p.can === 1 ? 5 : 8) + bam(i, 63) * 4,
        1.8,
        p.can === 1 ? 0.95 : 0.8,
      );
  }
  if (id === "trung" && k < 2)
    for (let i = 0; i < 9; i++) {
      // vảy ngọc bong
      const [a, b] = [58 + bam(i, 64) * 36, 24 + bam(i, 65) * 30 + k * 6];
      v.phu(a, b, NGOC[4 + (i % 2)], 0.95);
      v.phu(a + 1, b, NGOC[3], 0.95);
    }
  if (p.bui)
    for (let i = 0; i < 18; i++)
      v.phu(
        6 + bam(i, 66) * 96,
        DAT - bam(i, 67) * 14 * p.bui,
        BANG_[2 + (i % 2)],
        0.5 + 0.4 * p.bui,
      );
}

export const THANH_LAN_GIAO = {
  ma: "Q-88",
  // quái mới: không có hình cũ để so, trang duyệt chỉ có phương án U
  the: { doi_tuong: "Thanh Lân Giao", nhom: "Q" },
  w: W,
  h: H,
  rieng: "Thác băng",
  chu_thich:
    "Thanh Lân Giao 108x90, 39 khung: giao vảy ngọc bích hai chân trước, một sừng ngọc, lưng cắm thương gãy phủ băng; trườn, ngả cổ bổ xuống cắn, gọi thác đổ lên lưng đông thành trụ rồi nổ tung",
  ngay: "2027-01-01",
  soDo: SO_DO,
  xuong,
  ve,
};
