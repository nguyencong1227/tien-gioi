// Xương Rồng Tinh (Mê Hạt Hoang, QUYET_DINH_M3 mục 134), 92x84: cây xương rồng cổ thụ hút độc sa mạc mà thành tinh, loài MỚI của Tiên Giới, không theo nguồn nào.
// Dáng đứng, thân cột có múi, hai tay cong lên, chân là rễ bện, hoa đỏ trên đỉnh: khác hẳn bọ cạp U Hồn Điện và Độc Giác Trùng bò sát đất.
// Đánh: ngả ra sau rồi quật tay gai xuống đất. Động tác riêng: NỞ HOA PHÓNG GAI, co mình, phồng lên, hoa bung và gai độc bắn toả quanh thân.
import { bam, tong, tron, Tranh } from "../so-sanh-opus-56/net.mjs";
import { lop } from "./bon-chan.mjs";
import { buocChan, khop, lerp } from "./dong-tac.mjs";

const W = 92;
const H = 84;
const DAT = 76;
const PI = Math.PI;
const XANH = [0x0a221e, 0x123e36, 0x1c6248, 0x328a54, 0x68b662, 0xbce690];
const HEO = [0x1c2018, 0x35382a, 0x56593a, 0x7c7c4c, 0xa4a068, 0xcfc890];
const RE = [0x26161a, 0x4a2c24, 0x7a4e32, 0xae7c4c, 0xdcb47c];
const HOA = [0x560a34, 0x9c1650, 0xe03672, 0xff84aa, 0xffd6dc];
const NHUY = [0xc87810, 0xffc830, 0xfff4a8];
const GAI = [0x3c1446, 0x9a48b8, 0xfff2cc];
const NHUA = [0x4c7414, 0x9ccc2c, 0xe6f88c];
const CAT = [0xb08a50, 0xdcb878, 0xf6e0a8];
const VIEN = 0x0a1214;
const SANG = [-0.52, -0.66, 0.54];
const DAI = 42; // chiều cao thân
const GOC = [41, 65]; // gốc thân lúc đứng
const SO_DO = { dat: DAT, chan: [34, 47], saiDi: 9, saiChay: 15, truDi: 0.62, truChay: 0.5 };
const sin = (t) => Math.sin(t * 2 * PI);
const cos = (t) => Math.cos(t * 2 * PI);

/** Tay: [góc đoạn gốc, góc đoạn ngọn] so với trục ngang của thân, dương = chĩa lên. Tay sau hướng trái, tay trước hướng phải. */
const nghi = () => ({
  x: 0,
  y: 0,
  g: 0, // thân ngả tới (dương) / ngả sau
  cong: 0, // thân uốn thêm tới ngọn
  nen: 1, // ép thấp (<1) / vươn (>1)
  phong: 1, // phồng ngang
  sau: [0.1, 1.5],
  truoc: [0.16, 1.42],
  hoa: 0.72, // hoa nở 0..1
  gai: 1, // độ dài gai
  ham: 0.25,
  mat: 1,
  heo: 0,
  chan: [0, 1].map(() => ({ x: 0, y: 0, cham: true })),
});
const cung = (xs, ys = [0, 0]) => xs.map((x, i) => ({ x, y: ys[i], cham: ys[i] === 0 }));
const BANG = {
  danh: [
    { x: -1, y: 1, g: -0.1, cong: -0.1, truoc: [0.5, 1.7], sau: [-0.05, 1.3], ham: 0.4 },
    {
      x: -1,
      y: 1,
      g: -0.24,
      cong: -0.26,
      nen: 1.04,
      truoc: [1.3, 2.0],
      sau: [-0.3, 0.9],
      ham: 0.7,
      gai: 1.5,
      chan: cung([-2, 1]),
    },
    {
      x: 0,
      y: -1,
      g: 0.02,
      cong: 0.14,
      nen: 1.05,
      truoc: [1.1, 0.9],
      sau: [0, 1.1],
      ham: 1,
      gai: 1.6,
      quat: 1,
      chan: cung([-2, 7], [0, 5]),
    },
    {
      x: 5,
      y: 2,
      g: 0.3,
      cong: 0.5,
      nen: 0.96,
      truoc: [-0.1, -0.5],
      sau: [0.5, 1.7],
      ham: 1,
      gai: 1.6,
      quat: 2,
      chan: cung([-3, 8]),
    },
    {
      x: 5,
      y: 3,
      g: 0.32,
      cong: 0.42,
      nen: 0.92,
      truoc: [-0.16, -0.36],
      sau: [0.4, 1.6],
      ham: 0.5,
      gai: 1.3,
      quat: 3,
      chan: cung([-3, 8]),
    },
    { x: 2, y: 1, g: 0.12, cong: 0.12, truoc: [-0.1, 0.9], sau: [0.16, 1.5], chan: cung([-1, 3]) },
  ],
  trung: [
    {
      x: -1,
      y: 0,
      g: -0.26,
      cong: -0.34,
      truoc: [0.5, 0.9],
      sau: [0.5, 1.1],
      hoa: 0.8,
      mat: 0,
      ham: 1,
      toe: 1,
      chan: cung([-1, 3], [0, 4]),
    },
    {
      x: -2,
      y: 3,
      g: -0.1,
      cong: 0.34,
      nen: 0.9,
      phong: 1.06,
      truoc: [-0.3, 0.9],
      sau: [-0.3, 1.0],
      hoa: 0.2,
      mat: 0,
      ham: 0.6,
      toe: 2,
      chan: cung([-3, 0]),
    },
    {
      x: -2,
      y: 1,
      g: -0.03,
      cong: 0.1,
      nen: 0.96,
      truoc: [0, 1.2],
      sau: [0, 1.3],
      hoa: 0.35,
      chan: cung([-1, 0]),
    },
  ],
  // lảo đảo -> ngả ngửa -> đổ -> nảy -> nứt thân, hoa héo
  chet: [
    {
      x: 1,
      y: 0,
      g: -0.2,
      cong: -0.3,
      truoc: [0.7, 1.2],
      sau: [0.5, 1.2],
      hoa: 1,
      mat: 0,
      ham: 1,
      roi: 1,
      chan: cung([-1, 3], [0, 3]),
    },
    {
      x: 5,
      y: -1,
      g: -0.66,
      cong: -0.3,
      truoc: [0.6, 1.0],
      sau: [0.7, 1.3],
      hoa: 0.8,
      mat: 0,
      ham: 1,
      roi: 2,
      heo: 0.15,
      chan: cung([-1, 9], [0, 10]),
    },
    {
      x: 15,
      y: -3,
      g: -1.16,
      cong: -0.24,
      truoc: [0.5, 0.2],
      sau: [1.1, 1.5],
      hoa: 0.6,
      mat: 0,
      ham: 0.7,
      roi: 3,
      heo: 0.35,
      chan: cung([14, 25], [7, 15]),
    },
    {
      x: 20,
      y: 0.6,
      g: -1.53,
      cong: 0.02,
      phong: 1.05,
      truoc: [-0.1, -0.9],
      sau: [1.3, 1.5],
      hoa: 0.4,
      mat: 0,
      ham: 0.5,
      roi: 4,
      bui: 1,
      nut: 0.4,
      heo: 0.55,
      chan: cung([27, 29], [4, 12]),
    },
    {
      x: 20,
      y: 0,
      g: -1.5,
      cong: -0.06,
      truoc: [-0.5, -1.3],
      sau: [1.3, 1.5],
      hoa: 0.2,
      mat: 0,
      ham: 0.4,
      roi: 5,
      bui: 0.5,
      nut: 0.8,
      heo: 0.75,
      chan: cung([27, 30], [1, 8]),
    },
    {
      x: 20,
      y: 1,
      g: -1.54,
      cong: -0.02,
      phong: 0.94,
      truoc: [-0.75, -1.7],
      sau: [1.3, 1.5],
      hoa: 0,
      mat: 0,
      ham: 0.3,
      gai: 0.7,
      roi: 6,
      nut: 1,
      heo: 1,
      chan: cung([28, 31], [0, 4]),
    },
  ],
  rieng: [
    {
      y: 2,
      nen: 0.86,
      phong: 1.07,
      truoc: [-0.3, 1.2],
      sau: [-0.3, 1.2],
      hoa: 0.1,
      ham: 0,
      gai: 0.5,
    },
    {
      y: 1,
      nen: 0.95,
      phong: 1.16,
      truoc: [0, 1.0],
      sau: [0, 1.0],
      hoa: 0.5,
      ham: 0.3,
      gai: 1.7,
      chan: cung([-1, 1]),
    },
    {
      y: -1,
      nen: 1.06,
      phong: 1.1,
      truoc: [0.5, 1.0],
      sau: [0.5, 1.0],
      hoa: 1,
      ham: 1,
      gai: 2.4,
      phun: 1,
      chan: cung([-2, 2]),
    },
    {
      y: -1,
      nen: 1.08,
      phong: 1,
      truoc: [0.6, 0.8],
      sau: [0.6, 0.8],
      hoa: 1,
      ham: 1,
      gai: 0.2,
      phun: 2,
      chan: cung([-2, 2]),
    },
    {
      y: 0,
      nen: 1.02,
      phong: 0.95,
      truoc: [0.3, 1.0],
      sau: [0.3, 1.0],
      hoa: 0.85,
      ham: 0.6,
      gai: 0.3,
      phun: 3,
      chan: cung([-1, 1]),
    },
    {
      y: 1,
      nen: 0.97,
      phong: 0.97,
      truoc: [0.1, 1.3],
      sau: [0, 1.4],
      hoa: 0.65,
      ham: 0.2,
      gai: 0.7,
      phun: 4,
    },
  ],
};
function tuThe(id, k) {
  const p = nghi();
  if (id === "tho") {
    const t = (k % 4) / 4;
    return {
      ...p,
      cong: 0.05 * sin(t),
      nen: 1 - 0.018 * cos(t),
      phong: 1 + 0.025 * cos(t),
      truoc: [0.16 + 0.05 * sin(t), 1.42 + 0.08 * cos(t)],
      sau: [0.1 - 0.05 * sin(t), 1.5 - 0.08 * cos(t)],
      hoa: 0.72 + 0.12 * cos(t),
      ham: 0.3 + 0.08 * sin(t),
    };
  }
  if (id === "di") {
    // lạch bạch: thân đổ sang bên chân trụ, tay đánh ngược
    const t = (k % 8) / 8;
    return {
      ...p,
      y: 1 * cos(t * 2),
      g: 0.05 + 0.07 * sin(t),
      cong: -0.1 * sin(t - 0.1),
      truoc: [0.12 + 0.2 * sin(t), 1.36 + 0.16 * sin(t - 0.12)],
      sau: [0.1 - 0.2 * sin(t), 1.45 - 0.16 * sin(t - 0.12)],
      chan: [0, 0.5].map((f) => buocChan(t - f, SO_DO.truDi, SO_DO.saiDi, 5)),
    };
  }
  if (id === "chay") {
    const t = (k % 6) / 6;
    return {
      ...p,
      x: -3,
      y: 1.8 * cos(t * 2) - 0.6,
      g: 0.2 + 0.05 * sin(t),
      cong: 0.12 + 0.07 * cos(t * 2),
      nen: 1 + 0.03 * sin(t * 2),
      truoc: [0.3 + 0.34 * sin(t), 1.2 + 0.2 * sin(t - 0.1)],
      sau: [0.5 - 0.34 * sin(t), 1.1 - 0.2 * sin(t - 0.1)],
      hoa: 0.6,
      ham: 0.7,
      gio: 1,
      pha: t,
      chan: [0, 0.5].map((f) => buocChan(t - f, SO_DO.truChay, SO_DO.saiChay, 8)),
    };
  }
  return { ...p, ...BANG[id][k] };
}
function xuong(id, k) {
  const p = tuThe(id, k);
  const goc = [GOC[0] + p.x, GOC[1] + p.y];
  // trục thân: bước nửa điểm từ gốc tới ngọn, góc đổi đều
  const truc = [];
  let [x, y] = goc;
  const n = Math.round(DAI * p.nen * 2);
  for (let i = 0; i <= n; i++) {
    const a = p.g + (p.cong * i) / n;
    truc.push([x, y, a]);
    x += Math.sin(a) * 0.5;
    y -= Math.cos(a) * 0.5;
  }
  /** Điểm trên thân: `u` 0..1 từ gốc lên ngọn, `w` ngang (dương = phía mặt). */
  const P = (u, w = 0) => {
    const [a, b, g] = truc[Math.max(0, Math.min(n, Math.round(u * n)))];
    return [a + Math.cos(g) * w, b + Math.sin(g) * w, g];
  };
  const chan = [0, 1].map((i) => {
    const hong = P(0.06, i ? 5 : -5);
    const f = p.chan[i];
    const ban = [SO_DO.chan[i] + f.x, DAT - f.y - (i ? 1.4 : 0)];
    const gap = khop(hong[0], hong[1], ...ban, 7.5, 7.5, -1);
    return { goc: hong, gap: [gap[0], Math.min(gap[1], DAT - 4)], ban, cham: f.cham };
  });
  return { p, goc, P, truc, chan };
}
const trong = (x, y) => x >= 2 && y >= 2 && x <= W - 3 && y <= DAT + 0.49;
const mauCay = (l, heo) => (heo ? tron(tong(XANH, l), tong(HEO, l), heo) : tong(XANH, l));

/** Ống có múi: `truc` = [[x, y, góc], ...] cách nửa điểm, bán kính `r(q)`, `mui` số múi nhìn thấy. Trả các gốc gai để vẽ sau viền. */
function veOng(v, truc, r, mui, { heo = 0, toi = 0, hat = 1, dam = 0.6 } = {}) {
  const n = truc.length - 1;
  const gai = [];
  lop(
    v,
    (t) => {
      for (let i = 0; i <= n; i++) {
        const [x, y, a] = truc[i];
        const q = i / n;
        const R = r(q);
        if (R < 0.3) continue;
        const doc = Math.max(-2, Math.min(2, (R - r(Math.min(1, q + 1 / n))) * 2));
        for (let w = -R; w <= R; w += 0.35) {
          const na = w / R;
          const nz = Math.sqrt(Math.max(0, 1 - na * na));
          const d = Math.hypot(1, doc);
          const [cx, sx] = [Math.cos(a), Math.sin(a)];
          const nx = (na * cx + doc * sx) / d;
          const ny = (na * sx - doc * cx) / d;
          const l = (nx * SANG[0] + ny * SANG[1] + (nz * SANG[2]) / d) * 0.6 + 0.34;
          const m = (((Math.asin(na) / PI + 0.5) * mui) % 1) + 0; // 0..1 trong một múi
          const ranh = m < 0.16 || m > 0.9 ? -0.24 : m < 0.5 ? 0.1 : -0.03;
          const [px, py] = [x + cx * w, y + sx * w];
          if (trong(px, py)) t.px(px, py, mauCay(Math.max(0, l * 0.94 + ranh - toi), heo));
        }
      }
    },
    { dam },
  );
  // chùm gai: trên sống múi (chấm sáng) và hai mép (chĩa ra)
  for (let i = 3; i < n; i += 7) {
    const [x, y, a] = truc[i];
    const R = r(i / n);
    if (R < 2) continue;
    for (const e of [-1, 1])
      gai.push([
        x + Math.cos(a) * R * e,
        y + Math.sin(a) * R * e,
        (e < 0 ? PI : 0) + a - e * 0.5,
        1,
      ]);
    for (let j = 0; j < mui; j++) {
      const w = Math.sin(((j + 0.42) / mui - 0.5) * PI) * R;
      const b = truc[Math.min(n, i + (j % 2 ? 4 : 0))];
      if (bam(i, j, hat) > 0.14)
        gai.push([b[0] + Math.cos(b[2]) * w, b[1] + Math.sin(b[2]) * w, a - PI / 2, 0]);
    }
  }
  // ngọn
  const [x, y, a] = truc[n];
  for (const e of [-0.7, 0, 0.7]) gai.push([x, y, a - PI / 2 + e, 1]);
  return gai;
}
function veGai(v, gai, dai) {
  for (const [x, y, g, mep] of gai) {
    if (!mep) {
      if (dai > 0.25 && trong(x, y)) {
        v.px(x, y, GAI[2]);
        if (trong(x + 1, y + 1)) v.px(x + 1, y + 1, XANH[0]);
        if (dai > 1.4 && trong(x, y - 1)) v.px(x, y - 1, GAI[1]);
      }
      continue;
    }
    const L = 2.3 * dai;
    for (let i = 0; i <= L; i += 0.5) {
      const [a, b] = [x + Math.cos(g) * (i + 0.6), y + Math.sin(g) * (i + 0.6)];
      if (trong(a, b)) v.px(a, b, i > L * 0.62 ? GAI[i > L * 0.85 ? 0 : 1] : GAI[2]);
    }
  }
}
/** Tay cong: từ nách thân, đoạn gốc 11, đoạn ngọn 15, bo tròn ở khuỷu. `e` -1 tay sau, 1 tay trước. */
function trucTay(x, e) {
  const { p, P } = x;
  const [a1, a2] = e < 0 ? p.sau : p.truoc;
  const [ox, oy, g] = P(e < 0 ? 0.42 : 0.5, 7.5 * e);
  const huong = (a) => [Math.cos(a) * e, -Math.sin(a)];
  const quay = ([a, b]) => [a * Math.cos(g) - b * Math.sin(g), a * Math.sin(g) + b * Math.cos(g)];
  const h1 = quay(huong(a1));
  const h2 = quay(huong(a2));
  const A = [ox, oy];
  const B = [ox + h1[0] * 11.5, oy + h1[1] * 11.5];
  const C = [B[0] + h2[0] * 15, B[1] + h2[1] * 15];
  // bo khuỷu bằng Bezier giữa hai đoạn
  const B0 = [lerp(A[0], B[0], 0.42), lerp(A[1], B[1], 0.42)];
  const B1 = [lerp(B[0], C[0], 0.4), lerp(B[1], C[1], 0.4)];
  const diem = [];
  const doan = (f, n) => {
    for (let i = 0; i < n; i++) diem.push(f(i / n));
  };
  doan((t) => [lerp(A[0], B0[0], t), lerp(A[1], B0[1], t)], 10);
  doan((t) => {
    const [a, b, c] = [(1 - t) ** 2, 2 * t * (1 - t), t * t];
    return [a * B0[0] + b * B[0] + c * B1[0], a * B0[1] + b * B[1] + c * B1[1]];
  }, 24);
  doan((t) => [lerp(B1[0], C[0], t), lerp(B1[1], C[1], t)], 20);
  return diem.map(([a, b], i) => {
    const [c, d] = diem[Math.min(diem.length - 1, i + 1)];
    const [c0, d0] = diem[Math.max(0, i - 1)];
    return [a, b, Math.atan2(c - c0, -(d - d0))];
  });
}
const rTay = (q) =>
  q > 0.84 ? 5 * Math.sqrt(Math.max(0, 1 - ((q - 0.84) / 0.16) ** 2)) : 3.9 + q * 1.3;
const rThan = (p) => (q) => {
  const R = 11.4 * p.phong;
  const b = 0.84 + 0.2 * Math.sin(Math.min(1, q * 1.25 + 0.1) * PI);
  const dinh = 0.8;
  const day = q < 0.1 ? Math.sqrt(1 - (1 - q / 0.1) ** 2 * 0.6) : 1;
  return R * b * day * (q > dinh ? Math.sqrt(Math.max(0, 1 - ((q - dinh) / (1 - dinh)) ** 2)) : 1);
};
/** Chân rễ: ống gỗ ngắn có thớ xoắn, bàn chân xoè bốn rễ bám đất. */
function veChan(v, c, xa) {
  const toi = xa ? 0.24 : 0;
  lop(
    v,
    (t) =>
      t.khoi(
        [
          [c.goc[0], c.goc[1], 5, ...c.gap, 4.2],
          [...c.gap, 4.2, c.ban[0], c.ban[1] - 2.4, 3],
        ],
        (a, b, s) =>
          trong(a, b)
            ? tong(RE, s * 0.96 - toi - (((Math.round(a + b * 0.5) % 4) + 4) % 4) * 0.05)
            : null,
        { dinh: 0.6, day: 3.4 },
      ),
    { dam: 0.5 },
  );
  for (const [d, cao, day] of [
    [-7, 0, 1.4],
    [-3, 1, 1.6],
    [3, 1, 1.7],
    [8, 0, 1.6],
  ])
    lop(
      v,
      (t) => {
        for (let q = 0; q <= 1; q += 0.06) {
          const a = c.ban[0] + d * q;
          const b = c.ban[1] - 2.6 * (1 - q) ** 2 - Math.sin(q * PI) * cao;
          const r = day * (1 - q * 0.6);
          for (let e = -r; e <= r; e += 0.5)
            if (trong(a, b + e - 0.6))
              t.px(a, b + e - 0.6, tong(RE, 0.72 - (e / r) * 0.3 - toi - (q > 0.8 ? -0.1 : 0)));
        }
      },
      { dam: 0.3 },
    );
}
/** Hoa: cánh xoè quạt quanh trục ngọn, `no` 0 nụ khép .. 1 bung hết. */
function veHoa(v, [x, y, g], no, co, heo = 0) {
  const canh = (goc, dai, rong, sang) =>
    lop(
      v,
      (t) => {
        const a = g + goc;
        for (let i = 0; i <= dai; i += 0.4) {
          const q = i / dai;
          const r = rong * Math.sin(Math.min(1, q * 0.9 + 0.1) * PI) ** 0.9;
          for (let w = -r; w <= r; w += 0.4) {
            const [m, n] = [
              x + Math.sin(a) * i + Math.cos(a) * w,
              y - Math.cos(a) * i + Math.sin(a) * w,
            ];
            if (!trong(m, n)) continue;
            const c = tong(HOA, 0.2 + q * 0.5 + sang - (w / r) * 0.16);
            t.px(m, n, heo ? tron(c, 0x6a4a34, heo * 0.8) : c);
          }
        }
      },
      { toi: 0x3a0622, dam: 0.62 },
    );
  const mo = 0.16 + no * 1.16;
  const dai = co * (0.8 + no * 0.34);
  for (const e of [-0.55, 0.55, 0]) canh(e * mo, dai, co * 0.3, -0.12);
  // nhuỵ
  if (no > 0.3 && !heo)
    for (let i = 0; i < 7; i++) {
      const a = g + (i / 6 - 0.5) * mo * 1.1;
      const L = co * (0.62 + 0.14 * (i % 2));
      for (let j = L * 0.3; j <= L; j += 0.5) {
        const [m, n] = [x + Math.sin(a) * j, y - Math.cos(a) * j];
        if (trong(m, n)) v.px(m, n, NHUY[j > L - 1 ? 2 : j > L * 0.6 ? 1 : 0]);
      }
    }
  for (const e of [-1, 1, -0.42, 0.42])
    canh(
      e * mo,
      dai * (Math.abs(e) > 0.5 ? 0.98 : 0.56),
      co * 0.28,
      Math.abs(e) > 0.5 ? 0.04 : 0.16,
    );
}
/** Mặt khoét trong thân: hai hốc mắt xếch có đốm sáng, miệng răng cưa. */
function veMat(v, x) {
  const { p, P } = x;
  const cham = (u, w, m) => {
    const [a, b] = P(u, w * p.phong);
    if (trong(a, b)) v.px(a, b, m);
  };
  const moi = 1 / (DAI * p.nen);
  const U = 0.66;
  for (const [w0, rong] of [
    [-3.4, 3.4],
    [5, 2.9],
  ]) {
    const trongMat = w0 < 3 ? 1 : -1;
    for (let b = -3.2; b <= 3.2; b += 0.4)
      for (let a = -rong; a <= rong; a += 0.4) {
        const xech = a * trongMat * 0.5; // đuôi mắt phía ngoài vểnh lên
        if (p.mat) {
          if ((a / rong) ** 2 + ((b + xech * 0.6) / 3) ** 2 > 1 || b + xech > 1.9) continue;
          cham(U + b * moi, w0 + a, XANH[0]);
        } else if (Math.abs(b - Math.abs(a) * 0.5 + 0.6) < 0.6) cham(U + b * moi, w0 + a, XANH[0]);
      }
    if (p.mat) {
      for (const [b, a, m] of [
        [-0.2, -0.4, 0xff7a1c],
        [-0.2, 0.6, NHUY[1]],
        [-0.2, 1.6, NHUY[2]],
        [-1.2, 0.6, 0xff7a1c],
        [-1.2, 1.6, NHUY[1]],
      ])
        cham(U + b * moi, w0 + a, m);
    }
  }
  // miệng: mép trên và dưới răng cưa so le
  const ho = 1 + p.ham * 3.2;
  for (let w = -4.8; w <= 6.4; w += 0.35) {
    const q = (w + 4.8) / 11.2;
    const rang = Math.abs((((w + 20) % 2.8) / 2.8) * 2 - 1);
    const cao = ho * Math.sin(Math.min(1, q * 0.9 + 0.08) * PI) ** 0.6;
    const giua = -7.4 + Math.sin(q * PI) * -0.8;
    for (let b = -cao; b <= cao; b += 0.35) {
      const vaoRang = Math.abs(b) > cao - (b > 0 ? rang : 1 - rang) * Math.min(2, ho * 0.62);
      cham(
        U + (giua + b) * moi,
        w,
        vaoRang && ho > 1.6 ? GAI[2] : b < -cao * 0.3 && ho > 2.4 ? HOA[1] : XANH[0],
      );
    }
  }
}
function hieuUng(v, x, k) {
  const { p, P, goc } = x;
  const hat = (a, b, m, mo) => {
    if (trong(a, b) && !v.dac(Math.round(a), Math.round(b))) v.phu(a, b, m, mo);
  };
  if (p.gio)
    for (let i = 0; i < 18; i++) {
      const q = (i / 18 + p.pha) % 1;
      const [a, b] = [28 - q * 24, DAT - Math.sin(q * PI) * (3 + bam(i, 20) * 9)];
      hat(a, b, CAT[i % 3], 0.95 - q * 0.5);
      hat(a + 1, b, CAT[(i + 1) % 3], 0.95 - q * 0.5);
    }
  if (p.quat === 2 || p.quat === 1) {
    // vệt quật của tay gai từ trên xuống
    const [g0, g1] = p.quat === 1 ? [-1.7, -0.8] : [-1.25, 0.72];
    for (let i = 0; i <= 60; i++) {
      const q = i / 60;
      const g = lerp(g0, g1, q);
      const day = (p.quat === 1 ? 4 : 7) * q ** 0.7 * Math.min(1, (1 - q) * 7);
      for (let e = 0; e < day; e += 0.5)
        hat(
          48 + Math.cos(g) * (37 - e),
          44 + Math.sin(g) * (36 - e),
          e < 1.4 ? 0xffffff : 0xd8f4b0,
          0.95 * (1 - e / (day + 2)),
        );
    }
  }
  if (p.quat > 1)
    for (let i = 0; i < 30; i++) {
      const a = 74 + (bam(i, 1) - 0.5) * 32;
      const cao = bam(i, 2) * (p.quat === 2 ? 13 : 19);
      hat(a, DAT - cao, i % 5 === 0 ? GAI[1] : CAT[i % 3], p.quat === 2 ? 0.95 : 0.7);
      if (i % 2) hat(a + 1, DAT - cao, CAT[(i + 1) % 3], p.quat === 2 ? 0.95 : 0.7);
    }
  if (p.toe) {
    // gai gãy, giọt nhựa văng khỏi ngực
    const [cx, cy] = P(0.56, 11);
    for (let i = 0; i < 12; i++) {
      const g = -1.25 + bam(i, 4) * 1.9;
      const L = 7 + bam(i, 5) * 9 + p.toe * 6;
      const [a, b] = [cx + Math.cos(g) * L, cy + Math.sin(g) * L + p.toe * p.toe * 2];
      if (i % 3) {
        hat(a, b, NHUA[1 + (i % 2)], 1);
        hat(a + 1, b, NHUA[1], 1);
        hat(a, b + 1, NHUA[0], 1);
      } else
        for (const d of [0, 1, 2]) hat(a + Math.cos(g) * d, b + Math.sin(g) * d, GAI[2 - d], 1);
    }
  }
  if (p.phun) {
    const [cx, cy] = P(0.55, 0);
    const n = p.phun;
    if (n < 4)
      for (let i = 0; i < 26; i++) {
        // gai bắn toả quanh thân, mỗi mũi kéo vệt tím
        const g = (i / 26) * 2 * PI + 0.12;
        const R = [0, 19, 31, 38][n] + bam(i, 6) * 5;
        const [a, b] = [cx + Math.cos(g) * R * 1.06, cy + Math.sin(g) * R * 0.94];
        if (b > DAT - 2) continue;
        const L = n === 1 ? 4 : n === 2 ? 11 : 6;
        for (let d = 0; d <= L; d += 0.5) {
          const [m, o] = [a - Math.cos(g) * d, b - Math.sin(g) * d];
          const c = d < 1 ? GAI[0] : d < 3 ? GAI[2] : GAI[1];
          hat(m, o, c, d < 3.4 ? 1 : 0.95 - d * 0.05);
          if (d >= 1 && d < 2.4) hat(m, o + 1, GAI[1], 0.9);
        }
      }
    // phấn hoa độc toả từ ngọn
    const [hx, hy] = P(1, 0);
    for (let i = 0; i < 22; i++) {
      const g = -PI * bam(i, 12);
      const R = 7 + bam(i, 13) * (6 + n * 5);
      hat(
        hx + Math.cos(g) * R * 1.3,
        hy - 3 + Math.sin(g) * R * 0.6 + n * n * 0.8,
        NHUY[1 + (i % 2)],
        1 - n * 0.16,
      );
    }
    if (n > 2)
      for (const a of [8, 15, 23, 66, 75, 83]) {
        // gai cắm xuống cát
        for (let d = 0; d < 5; d++)
          hat(
            a + (a < 44 ? -d : d) * -0.5,
            DAT - d,
            GAI[d > 2 ? 2 : d > 1 ? 1 : 0],
            n === 3 ? 1 : 0.7,
          );
      }
  }
  if (p.roi)
    for (let i = 0; i < 9; i++) {
      // cánh hoa rụng
      const q = Math.min(1, p.roi / 6 + bam(i, 14) * 0.3);
      const [a, b] = [
        18 + bam(i, 15) * 52 + Math.sin(q * 7 + i) * 3,
        Math.min(DAT - 0.4, lerp(12, DAT + 4, q * (0.75 + bam(i, 16) * 0.5))),
      ];
      hat(a, b, HOA[2 + (i % 2)], 1);
      hat(a + 1, b, HOA[2], 1);
      if (i % 2) hat(a, b - 1, HOA[1], 1);
    }
  if (p.bui)
    for (let i = 0; i < 34; i++)
      hat(4 + bam(i, 21) * 82, DAT - bam(i, 22) * 15 * p.bui, CAT[i % 3], 0.4 + 0.5 * p.bui);
  if (p.nut) {
    // thân nứt, nhựa độc rỉ thành vũng
    let w = 2;
    for (let u = 0.24; u < 0.24 + 0.36 * p.nut; u += 0.012) {
      w += (bam(Math.round(u * 90), 31) - 0.5) * 2.4;
      w = Math.max(-3, Math.min(6, w));
      const [a, b] = P(u, w);
      if (!trong(a, b + 1)) continue;
      v.px(a, b, NHUA[2]);
      v.px(a, b + 1, NHUA[1]);
      v.px(a, b - 1, XANH[0]);
    }
    const R = 15 * p.nut;
    for (let a = -R; a <= R; a += 1)
      for (const b of [-1, 0])
        if ((a / R) ** 2 + (b / 1.6) ** 2 < 0.9 && trong(goc[0] - 20 + a, DAT + b))
          v.px(goc[0] - 20 + a, DAT + b, NHUA[b < 0 || a % 5 === 0 ? 1 : 0]);
  }
  void k;
}
function ve(id, k) {
  const v = new Tranh(W, H);
  const x = xuong(id, k);
  const { p, P, truc, chan } = x;
  const o = { heo: p.heo };
  const gai = [];
  const sau = trucTay(x, -1);
  const truoc = trucTay(x, 1);
  veChan(v, chan[1], true);
  gai.push(...veOng(v, sau, rTay, 4, { ...o, toi: 0.06, hat: 5 }));
  veChan(v, chan[0], false);
  gai.push(...veOng(v, truc, rThan(p), 7, { ...o, hat: 2 }));
  veMat(v, x);
  veHoa(v, P(0.975), p.hoa, 10.5, p.heo);
  const gaiTruoc = veOng(v, truoc, rTay, 4, { ...o, hat: 8, dam: 0.7 });
  // nụ nhỏ trên ngọn tay sau
  veHoa(v, sau.at(-3), p.hoa * 0.6, 4.6, p.heo);
  v.vien(VIEN, { sang: 0.72, khuat: 0.92 });
  // chùm gai bị tay trước, hoa hay mặt che thì bỏ
  const [mx, my] = P(0.58, 0.8);
  veGai(
    v,
    gai.filter(
      ([a, b, , mep]) =>
        (mep || Math.hypot((a - mx) / 8.4, (b - my) / 8.8) > 1) &&
        !truoc.some(([c, d], i) => i > 4 && Math.hypot(a - c, b - d) < 5.4),
    ),
    p.gai,
  );
  veGai(v, gaiTruoc, p.gai);
  hieuUng(v, x, k);
  const nga = Math.min(1, Math.abs(p.g) / 1.5);
  v.bong(lerp(x.goc[0], x.goc[0] - 20, p.g < -0.4 ? nga : 0), DAT + 1.2, lerp(21, 36, nga), 3, 76);
  return v.s;
}

export const XUONG_RONG_TINH = {
  ma: "Q-90",
  // quái mới: không có hình cũ để so, trang duyệt chỉ có phương án U
  the: { doi_tuong: "Xương Rồng Tinh", nhom: "Q" },
  w: W,
  h: H,
  rieng: "Nở hoa phóng gai",
  chu_thich:
    "Xương Rồng Tinh 92x84, 39 khung: cây xương rồng thành tinh, hoa đỏ trên đỉnh, chân rễ bện; thở, đi lạch bạch, chạy, quật tay gai, trúng đòn, đổ ngửa nứt thân, nở hoa phóng gai độc quanh mình",
  ngay: "2027-01-01",
  soDo: SO_DO,
  xuong,
  ve,
};
