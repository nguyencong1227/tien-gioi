// Quỷ Diện Chu (Mê Hạt Hoang, QUYET_DINH_M3 mục 134), 104x72: nhện sa mạc chân dài, lưng bụng có vằn trắng hình MẶT QUỶ, loài MỚI của Tiên Giới, không theo nguồn nào.
// Tám chân khoang cong cao hơn thân, bụng đỏ sẫm tròn nhô sau: không lẫn với bọ cạp (không càng, không đuôi) hay Độc Giác Trùng (vỏ cứng, chân ngắn).
// Đánh: chồm dậy rồi bổ hai chân trước xuống. Động tác riêng: GIĂNG LƯỚI, cong bụng qua lưng, mặt quỷ mở mắt rồi phóng lưới tơ ra trước.
import { bam, tong, tron, Tranh } from "../so-sanh-opus-56/net.mjs";
import { he, lop } from "./bon-chan.mjs";
import { bau } from "./doc-giac-trung.mjs";
import { buocChan, khop, lerp } from "./dong-tac.mjs";

const W = 104;
const H = 72;
const DAT = 64;
const PI = Math.PI;
const DO = [0x1c0812, 0x3c0e20, 0x6c1830, 0xa42c38, 0xdc604a, 0xffb484];
const DEN = [0x120c16, 0x281c2a, 0x463244, 0x6e5060, 0x9c7c80];
const NGA = [0x7c5c50, 0xc09c7c, 0xecd8b0, 0xfffae4];
const LUA = [0xd8400c, 0xff9a1c, 0xfff0a0];
const TO = [0xa8b4c8, 0xe4ecf4, 0xffffff];
const MAU = [0x4c7414, 0x9ccc2c, 0xe6f88c];
const CAT = [0xb08a50, 0xdcb878, 0xf6e0a8];
const VIEN = 0x0c0810;
const sin = (t) => Math.sin(t * 2 * PI);
const cos = (t) => Math.cos(t * 2 * PI);

const TAM = [51, 43]; // tâm ngực
// bốn chân mỗi bên, trước -> sau: gốc trên ngực, hai đoạn, chiều gập
const CHAN = [
  { goc: [8, 2], l: [23, 33], h: -1 },
  { goc: [4, 4], l: [18, 26], h: -1 },
  { goc: [-2, 4], l: [13, 21], h: 1 },
  { goc: [-6, 3], l: [17, 29], h: 1 },
];
const SO_DO = {
  dat: DAT,
  chan: [82, 65, 34, 14],
  saiDi: 10,
  saiChay: 17,
  truDi: 0.6,
  truChay: 0.5,
};
const cung = (xs, ys = []) => xs.map((x, i) => ({ x, y: ys[i] ?? 0, cham: (ys[i] ?? 0) === 0 }));
const nghi = () => ({
  x: 0,
  y: 0,
  g: 0, // thân ngẩng (dương) / chúi
  lat: 1, // -1: lật ngửa
  bung: 0, // bụng quay quanh eo, âm = cong lên
  tho: 0,
  ham: 0.2, // nanh mở
  lo: 0.35, // mắt mặt quỷ sáng
  mat: 1,
  chan: cung([0, 0, 0, 0, 0, 0, 0, 0]),
});
// chân co quắp lúc chết: bàn chân so với tâm ngực [dx, cao], gần rồi xa
const NGUA = [
  [
    [31, 27],
    [13, 32],
    [-11, 31],
    [-29, 26],
    [26, 30],
    [8, 33],
    [-7, 32],
    [-23, 29],
  ],
  [
    [22, 25],
    [10, 28],
    [-7, 27],
    [-20, 24],
    [18, 27],
    [6, 29],
    [-3, 29],
    [-14, 26],
  ],
  [
    [14, 11],
    [7, 14],
    [-3, 14],
    [-12, 11],
    [11, 14],
    [4, 16],
    [0, 16],
    [-8, 14],
  ],
];
const BANG = {
  danh: [
    { x: -3, y: 3, g: 0.06, bung: 0.1, ham: 0.4, chan: cung([-4, 0, 0, 0, -3, 0, 0, 0]) },
    {
      x: -6,
      y: -1,
      g: 0.44,
      bung: 0.22,
      ham: 0.8,
      lo: 0.7,
      chan: cung([-1, 1, 0, 0, -8, 0, 0, 0], [49, 7, 0, 0, 54, 0, 0, 0]),
    },
    {
      x: 0,
      y: -4,
      g: 0.5,
      bung: 0.1,
      ham: 1,
      lo: 1,
      chan: cung([10, 7, 2, 2, 3, 6, 2, 2], [47, 13, 0, 0, 55, 10, 0, 0]),
    },
    {
      x: 7,
      y: 3,
      g: -0.16,
      bung: -0.24,
      ham: 1,
      lo: 1,
      chem: 1,
      chan: cung([11, 8, 4, 2, 8, 8, 4, 3]),
    },
    {
      x: 7,
      y: 5,
      g: -0.2,
      bung: -0.16,
      ham: 0.2,
      lo: 0.8,
      chem: 2,
      chan: cung([11, 8, 4, 2, 8, 8, 4, 3]),
    },
    { x: 3, y: 2, g: -0.04, bung: 0, lo: 0.5, chan: cung([5, 3, 1, 0, 4, 3, 1, 0]) },
  ],
  trung: [
    {
      x: -6,
      y: -3,
      g: 0.3,
      bung: 0.3,
      mat: 0,
      ham: 1,
      lo: 0,
      toe: 1,
      chan: cung([-4, -2, 0, 0, -2, 0, 0, 0], [22, 6, 0, 0, 15, 0, 0, 0]),
    },
    {
      x: -7,
      y: 7,
      g: -0.08,
      bung: -0.14,
      mat: 0,
      ham: 0.6,
      lo: 0.1,
      toe: 2,
      chan: cung([-3, 2, -4, -2, 0, 3, -3, 0]),
    },
    { x: -3, y: 2, g: 0, bung: 0.04, lo: 0.3, chan: cung([-1, 0, -1, 0, 0, 0, -1, 0]) },
  ],
  // giật ngửa -> hất lên -> lật -> rơi -> chân co quắp -> nằm im
  chet: [
    {
      x: -4,
      y: -3,
      g: 0.4,
      bung: 0.24,
      mat: 0,
      ham: 1,
      lo: 1,
      chan: cung([-6, -2, 0, 0, -3, 0, 0, 0], [30, 9, 0, 0, 24, 5, 0, 0]),
    },
    {
      x: -5,
      y: -9,
      g: 0.86,
      bung: 0.1,
      mat: 0,
      ham: 1,
      lo: 0.7,
      chan: cung([-10, 4, -2, 4, -6, 6, 0, 6], [50, 34, 0, 0, 54, 38, 4, 0]),
    },
    { x: 0, y: -3, g: 0.3, lat: -1, mat: 0, ham: 0.8, lo: 0.5, ngua: 0 },
    { x: 1, y: 1, g: -0.03, lat: -1, mat: 0, ham: 0.6, lo: 0.3, ngua: 0, bui: 1 },
    { x: 1, y: 0.6, g: 0.04, lat: -1, mat: 0, ham: 0.4, lo: 0.1, ngua: 1, bui: 0.4 },
    { x: 1, y: 1, g: 0, lat: -1, mat: 0, ham: 0.2, lo: 0, ngua: 2 },
  ],
  rieng: [
    { x: 1, y: 5, g: -0.06, bung: 0.06, lo: 0.5, chan: cung([2, 2, -1, -2, 2, 2, -1, -2]) },
    { x: 2, y: 2, g: -0.16, bung: -0.7, lo: 0.8, chan: cung([3, 2, -1, -2, 3, 2, -1, -2]) },
    {
      x: 1,
      y: 2,
      g: -0.2,
      bung: -1.26,
      lo: 1,
      ham: 0.8,
      luoi: 1,
      chan: cung([3, 2, -1, -2, 3, 2, -1, -2]),
    },
    {
      x: -1,
      y: 3,
      g: -0.16,
      bung: -1.16,
      lo: 1,
      ham: 1,
      luoi: 2,
      chan: cung([1, 1, -2, -3, 1, 1, -2, -3]),
    },
    {
      x: -1,
      y: 3,
      g: -0.1,
      bung: -0.66,
      lo: 0.7,
      ham: 0.5,
      luoi: 3,
      chan: cung([1, 1, -1, -2, 1, 1, -1, -2]),
    },
    { x: 0, y: 1, g: -0.02, bung: -0.16, lo: 0.45, luoi: 4 },
  ],
};
function tuThe(id, k) {
  const p = nghi();
  const buoc = (t, tru, sai, nhac) =>
    [0, 0.5, 0.25, 0.75, 0.5, 0, 0.75, 0.25].map((f) => buocChan(t - f, tru, sai, nhac));
  if (id === "tho") {
    const t = (k % 4) / 4;
    return {
      ...p,
      y: 1 * cos(t),
      bung: 0.05 * sin(t),
      tho: 0.5 - 0.5 * cos(t),
      lo: 0.35 - 0.3 * cos(t),
      ham: 0.3 + 0.25 * sin(t),
    };
  }
  if (id === "di") {
    const t = (k % 8) / 8;
    return {
      ...p,
      y: 0.9 * cos(t * 2),
      g: 0.03 * sin(t * 2),
      bung: 0.07 * sin(t * 2 - 0.15),
      lo: 0.35 + 0.15 * sin(t),
      chan: buoc(t, SO_DO.truDi, SO_DO.saiDi, 8),
    };
  }
  if (id === "chay") {
    const t = (k % 6) / 6;
    return {
      ...p,
      y: 2.5 + 1.6 * cos(t * 2),
      g: -0.07 + 0.05 * sin(t * 2),
      bung: -0.14 + 0.1 * sin(t * 2 - 0.15),
      lo: 0.7,
      ham: 0.7,
      gio: 1,
      pha: t,
      chan: buoc(t, SO_DO.truChay, SO_DO.saiChay, 11),
    };
  }
  return { ...p, ...BANG[id][k] };
}
function xuong(id, k) {
  const p = tuThe(id, k);
  const tam = [TAM[0] + p.x, TAM[1] + p.y];
  const D0 = he(tam, p.g);
  const B = (a, b) => D0(a, b * p.lat);
  const eo = B(-7, -1);
  const gBung = p.g + p.bung * p.lat;
  const Db = he(eo, gBung);
  const tamBung = Db(-14, -5.5 * p.lat);
  const chan = Array.from({ length: 8 }, (_, i) => {
    const c = CHAN[i % 4];
    const xa = i > 3;
    const goc = B(c.goc[0] + (xa ? 2 : 0), c.goc[1] - (xa ? 2 : 0));
    const nga = p.ngua === undefined ? null : NGUA[p.ngua][i];
    const f = p.chan[i];
    const ban = nga
      ? [tam[0] + nga[0], tam[1] - nga[1]]
      : [SO_DO.chan[i % 4] + (xa ? 5 : 0) + f.x, DAT - f.y - (xa ? 2 : 0)];
    // bàn chân sát gốc hơn hiệu hai đoạn thì tam giác khớp không tồn tại (đùi bị kéo dài): rút ngắn ống, như chân đang hướng về phía người xem
    const d = Math.hypot(ban[0] - goc[0], ban[1] - goc[1]);
    const ong = Math.min(c.l[1], c.l[0] + d - 0.5);
    const gap = khop(...goc, ...ban, c.l[0], ong, c.h * p.lat);
    return { goc, gap: [gap[0], Math.min(gap[1], DAT - 3)], ban, cham: !nga && f.cham };
  });
  return { p, tam, B, Db, tamBung, gBung, chan };
}
const trong = (x, y) => x >= 2 && y >= 2 && x <= W - 3 && y <= DAT + 0.49;
/** Chân: đùi đỏ sẫm, ống khoang đen / ngà, lông tơ, mũi nhọn. */
function veChan(v, c, xa) {
  const toi = xa ? 0.26 : 0;
  const doan = (a, b, r0, r1, mau) =>
    lop(
      v,
      (t) => {
        const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
        const [ux, uy] = [(b[0] - a[0]) / L, (b[1] - a[1]) / L];
        // mặt sáng của ống quay về phía trên trái
        const s = -uy * -0.52 + ux * -0.66 > 0 ? 1 : -1;
        for (let i = 0; i <= L; i += 0.4) {
          const r = lerp(r0, r1, i / L);
          for (let d = -r; d <= r; d += 0.4) {
            const [x, y] = [a[0] + ux * i - uy * d, a[1] + uy * i + ux * d];
            if (trong(x, y)) t.px(x, y, mau(i / L, 0.5 + ((d * s) / r) * 0.36 - toi));
          }
        }
      },
      { dam: 0.5 },
    );
  doan(c.gap, c.ban, 2, 0.7, (q, l) =>
    (q > 0.12 && q < 0.3) || (q > 0.5 && q < 0.66) ? tong(NGA, l + 0.08) : tong(DEN, l + 0.06),
  );
  doan(c.goc, c.gap, 2.7, 2.1, (q, l) => (q > 0.84 ? tong(NGA, l) : tong(DO, l + 0.04)));
  // lông cứng trên đùi
  for (const q of [0.3, 0.5, 0.7]) {
    const [x, y] = [lerp(c.goc[0], c.gap[0], q), lerp(c.goc[1], c.gap[1], q)];
    if (trong(x, y - 3)) v.px(x + 0.5, y - 3, DEN[xa ? 1 : 2]);
  }
}
/** Mặt quỷ trên bụng: trả màu hoặc null. (a, b) trong -1..1 theo bụng, a dương về phía eo. */
function matQuy(a, b, l, lo) {
  const x = (a + 0.06) / 0.72;
  const y = (b + 0.1) / 0.78;
  const m = Math.abs(x);
  // khuôn mặt: trán rộng, má hóp, cằm nhọn
  const rong = y < -0.1 ? 0.96 - (y + 0.1) ** 2 * 0.9 : 0.96 - (y + 0.1) ** 1.5 * 0.72;
  if (m > rong || y < -0.92 || y > 0.94) return null;
  // sừng trán khoét giữa
  if (y < -0.5 - m * 0.42 && m < 0.5) return null;
  // hốc mắt xếch
  const ey = y + 0.18 + (m - 0.44) * 0.62;
  if (((m - 0.44) / 0.34) ** 2 + (ey / 0.21) ** 2 < 1) {
    if (lo > 0.2 && ((m - 0.4) / 0.19) ** 2 + (ey / 0.13) ** 2 < 1)
      return lo > 0.85 && ((m - 0.38) / 0.1) ** 2 + (ey / 0.08) ** 2 < 1
        ? LUA[2]
        : LUA[lo > 0.55 ? 1 : 0];
    return DO[0];
  }
  if (m < 0.1 && y > 0.06 && y < 0.24) return DO[1]; // mũi
  // miệng nhe răng
  const my = y - 0.5 + m * m * 0.5;
  if (Math.abs(my) < 0.17 && m < 0.6)
    return Math.abs(my) < 0.05 || (x * 6.4 + 20) % 1 < 0.3 ? DO[0] : NGA[3];
  return tong(NGA, l * 0.9 + 0.16);
}
function veBung(v, x) {
  const { p, tamBung, gBung } = x;
  lop(v, (t) =>
    bau(t, tamBung, 17.5 + p.tho * 0.6, 14.5 + p.tho * 0.5, gBung, p.lat, (a, b, l) => {
      const m = matQuy(a, b, l, p.lo);
      if (m != null) return m;
      const soi = bam(Math.round(a * 17), Math.round(b * 14), 3);
      return tong(DO, l * l * 0.96 + 0.05 + (soi > 0.84 ? 0.12 : soi < 0.1 ? -0.12 : 0));
    }),
  );
  // núm tơ ở chóp
  const n = x.Db(-31, -4.5 * p.lat);
  for (const [a, b] of [
    [0, -1],
    [0, 0],
    [0, 1],
    [-1, 0],
    [1, 0],
    [-2, 0],
  ])
    if (trong(n[0] + a, n[1] + b)) v.px(n[0] + a, n[1] + b, NGA[a < 0 ? 2 : 1]);
}
function veNguc(v, x) {
  const { p, B } = x;
  lop(v, (t) =>
    bau(t, B(0, 0), 11.5, 7.6, p.g, p.lat, (a, b, l) => {
      if (Math.abs(b + 0.3) < 0.1 && a < 0.5) return NGA[1]; // sọc lưng
      return tong(
        DEN,
        l * 0.9 + 0.06 - (Math.abs(a * 2.4 - Math.round(a * 2.4)) < 0.12 ? 0.14 : 0),
      );
    }),
  );
}
function veDau(v, x) {
  const { p, B } = x;
  // nanh: gốc to, móc cong, chót độc
  for (const e of [1, 0]) {
    const o = B(15 - e * 1.5, 3);
    const g = 1.15 - p.ham * 0.62 + e * 0.2;
    lop(v, (t) => {
      for (let i = 0; i <= 9; i += 0.4) {
        const u = -p.g + (g + i * 0.06) * p.lat;
        const r = 2.3 * (1 - i / 11);
        for (let d = -r; d <= r; d += 0.4) {
          const [a, b] = [
            o[0] + Math.cos(u) * i - Math.sin(u) * d,
            o[1] + Math.sin(u) * i + Math.cos(u) * d,
          ];
          if (trong(a, b))
            t.px(
              a,
              b,
              i > 6.6
                ? MAU[i > 8 ? 2 : 1]
                : i > 4.6
                  ? NGA[2]
                  : tong(DO, 0.56 - (d / r) * 0.24 - e * 0.2),
            );
        }
      }
    });
  }
  lop(v, (t) => bau(t, B(12, -0.6), 6.4, 5.8, p.g, p.lat, (a, b, l) => tong(DEN, l + 0.02)));
  // râu xúc giác
  for (const e of [0, 1]) {
    const q = [B(14, 2), B(20 + e, -1 - p.ham * 2 + e * 2), B(23 + e, 4 + e)];
    if (q.every(([a, b]) => trong(a, b))) v.net(q, DEN[e ? 3 : 2]);
  }
}
/** Lưới tơ: tâm, hai bán trục, độ mờ. */
function veLuoi(v, cx, cy, rx, ry, mo) {
  const to = (a, b, m) => {
    if (trong(a, b)) v.phu(a, b, m, mo);
  };
  const N = 10;
  for (let i = 0; i < N; i++) {
    const g = (i / N) * 2 * PI + 0.2;
    for (let q = 0; q <= 1.06; q += 0.03)
      to(cx + Math.cos(g) * rx * q, cy + Math.sin(g) * ry * q, TO[1]);
    for (const r of [0.34, 0.66, 1])
      for (let t = 0; t <= 1; t += 0.06) {
        const h = g + (t / N) * 2 * PI;
        const vong = r * (1 - Math.sin(t * PI) * 0.13); // sợi võng giữa hai nan
        to(cx + Math.cos(h) * rx * vong, cy + Math.sin(h) * ry * vong, TO[r === 1 ? 2 : 1]);
      }
  }
}
function hieuUng(v, x, k) {
  const { p, tamBung } = x;
  const hat = (a, b, m, mo) => {
    if (trong(a, b) && !v.dac(Math.round(a), Math.round(b))) v.phu(a, b, m, mo);
  };
  if (p.gio)
    for (let i = 0; i < 20; i++) {
      const q = (i / 20 + p.pha) % 1;
      const [a, b] = [26 - q * 23, DAT - Math.sin(q * PI) * (2 + bam(i, 20) * 8)];
      hat(a, b, CAT[i % 3], 0.95 - q * 0.5);
      hat(a + 1, b, CAT[(i + 1) % 3], 0.95 - q * 0.5);
    }
  if (p.chem) {
    // hai vệt bổ song song của chân trước
    if (p.chem === 1)
      for (const [dx, r] of [
        [0, 1],
        [-8, 0.86],
      ])
        for (let i = 0; i <= 50; i++) {
          const q = i / 50;
          const g = lerp(-1.25, 0.5, q);
          for (let e = 0; e < 5 * q ** 0.6 * Math.min(1, (1 - q) * 6); e += 0.5)
            hat(
              56 + dx + Math.cos(g) * (43 * r - e),
              44 + Math.sin(g) * (39 * r - e),
              e < 1.4 ? 0xffffff : 0xffd0a0,
              0.95 - e * 0.12,
            );
        }
    for (let i = 0; i < 26; i++) {
      const a = 90 + (bam(i, 1) - 0.5) * 24;
      const b = DAT - bam(i, 2) * (p.chem === 1 ? 10 : 16);
      hat(a, b, CAT[i % 3], p.chem === 1 ? 0.95 : 0.65);
      if (i % 2) hat(a + 1, b, CAT[(i + 1) % 3], p.chem === 1 ? 0.95 : 0.65);
    }
  }
  if (p.toe)
    for (let i = 0; i < 12; i++) {
      const g = -1.3 + bam(i, 4) * 1.7;
      const L = 9 + bam(i, 5) * 8 + p.toe * 6;
      const [a, b] = [
        x.tam[0] + 12 + Math.cos(g) * L,
        x.tam[1] - 2 + Math.sin(g) * L + p.toe * p.toe * 2,
      ];
      const m = i % 3 ? MAU[1 + (i % 2)] : DO[4];
      hat(a, b, m, 1);
      hat(a + 1, b, m, 1);
      hat(a, b + 1, i % 3 ? MAU[0] : DO[2], 1);
    }
  if (p.bui)
    for (let i = 0; i < 34; i++)
      hat(4 + bam(i, 21) * 94, DAT - bam(i, 22) * 14 * p.bui, CAT[i % 3], 0.4 + 0.5 * p.bui);
  if (p.luoi) {
    const num = x.Db(-32.6, -4.5);
    if (p.luoi === 1) {
      // tơ túa ra thành búi sáng ở núm
      for (let i = 0; i < 26; i++) {
        const g = -PI * 0.5 + (bam(i, 6) - 0.3) * 2.4;
        const L = 2 + bam(i, 7) * 9;
        for (let d = 0; d < L; d += 0.7)
          hat(num[0] + Math.cos(g) * d, num[1] + Math.sin(g) * d, TO[i % 3], 1 - d / 14);
      }
    } else if (p.luoi === 2) {
      // sợi dẫn và lưới đang bung
      const [cx, cy] = [86, 27];
      for (let t = 0; t <= 1; t += 0.015) {
        const a = lerp(num[0], cx - 9, t);
        const b = lerp(num[1], cy, t) - Math.sin(t * PI) * 5;
        hat(a, b, TO[2], 1);
        if (t > 0.3) hat(a, b + 1 + t * 3, TO[1], 0.85);
      }
      veLuoi(v, cx, cy, 12, 17, 1);
    } else
      veLuoi(
        v,
        84,
        DAT - 2.5,
        p.luoi === 3 ? 17 : 15,
        p.luoi === 3 ? 5 : 3,
        p.luoi === 3 ? 0.95 : 0.5,
      );
  }
  if (p.lo > 0.95 && p.lat > 0)
    // tàn lửa bốc từ mắt mặt quỷ
    for (let i = 0; i < 7; i++)
      hat(
        tamBung[0] - 12 + bam(i, 30 + k) * 22,
        tamBung[1] - 15 - bam(i, 31 + k) * 7,
        LUA[i % 3],
        0.9,
      );
}
function ve(id, k) {
  const v = new Tranh(W, H);
  const x = xuong(id, k);
  const { p, B, chan, tam } = x;
  const ngua = p.lat < 0;
  for (const i of [7, 6, 5, 4]) veChan(v, chan[i], true);
  if (!ngua) for (const i of [3]) veChan(v, chan[i], false);
  veBung(v, x);
  veNguc(v, x);
  // đùi trước đi sau đầu để tám mắt và nanh luôn thấy
  for (const i of ngua ? [3, 2, 1, 0] : [2, 1, 0]) veChan(v, chan[i], false);
  veDau(v, x);
  v.vien(VIEN, { sang: 0.74, khuat: 0.92 });
  // tám mắt chụm: hai mắt chính to
  const cham = (a, b, m) => {
    const q = B(a, b).map(Math.floor);
    if (trong(...q)) v.px(...q, m);
  };
  if (p.mat)
    for (const [a, b, m] of [
      [14, -2, LUA[1]],
      [15, -2, LUA[2]],
      [14, -1, LUA[0]],
      [15, -1, LUA[1]],
      [12, -3, LUA[0]],
      [17, -2, LUA[1]],
      [12, -1, LUA[0]],
      [16, 0.4, LUA[0]],
    ])
      cham(a, b, m);
  else
    for (const [a, b] of [
      [13, -2],
      [14, -1],
      [15, -2],
      [16, -1],
    ])
      cham(a, b, tron(DEN[4], NGA[1], 0.5));
  hieuUng(v, x, k);
  v.bong(tam[0] - 3, DAT + 1.2, ngua ? 32 : 40, 3, 76);
  return v.s;
}

export const QUY_DIEN_CHU = {
  ma: "Q-91",
  // quái mới: không có hình cũ để so, trang duyệt chỉ có phương án U
  the: { doi_tuong: "Quỷ Diện Chu", nhom: "Q" },
  w: W,
  h: H,
  rieng: "Giăng lưới",
  chu_thich:
    "Quỷ Diện Chu 104x72, 39 khung: nhện sa mạc chân dài khoang ngà, bụng đỏ sẫm có vằn mặt quỷ; thở, bò, chạy, chồm bổ hai chân trước, trúng đòn, chết lật ngửa co chân, cong bụng phóng lưới tơ",
  ngay: "2027-01-01",
  dinh: { dung: 0.5, nam: 0.3 },
  soDo: SO_DO,
  xuong,
  ve,
};
