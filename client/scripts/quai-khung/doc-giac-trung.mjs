// Độc Giác Trùng (Mê Hạt Hoang, QUYET_DINH_M3 mục 134), 88x72: bọ cánh cứng sa mạc, loài MỚI của Tiên Giới, không theo nguồn nào. Vỏ vòm xanh đen bóng, sừng xương chẻ đôi, túi độc lục dưới cánh.
// Khác hẳn đám bọ cạp U Hồn Điện: sáu chân, không càng, không đuôi. Đánh: cúi sừng húc rồi hất ngược. Động tác riêng: PHUN ĐỘC, chổng đuôi, bật cánh cứng rồi phun vòi độc vòng qua lưng ra trước.
import { bam, tong, tron, Tranh } from "../so-sanh-opus-56/net.mjs";
import { he, lop } from "./bon-chan.mjs";
import { buocChan, khop, lerp } from "./dong-tac.mjs";

const W = 88;
const H = 72;
const DAT = 64;
const PI = Math.PI;
const VO = [0x0a0e1e, 0x111c38, 0x1a3156, 0x275078, 0x4486a4, 0xbfeae6];
const BUNG = [0x2a1a1c, 0x4c2e26, 0x7c4e32, 0xb07c48];
const CHAN = [0x1a1018, 0x40262a, 0x7c4a34, 0xbc7c48, 0xe6b47c];
const XUONG = [0x5e4a34, 0xa08458, 0xdcc690, 0xfff4d0];
const DOC = [0x3c6410, 0x7cb01a, 0xc4ec3c, 0xf6ffb4];
const CAT = [0xb08a50, 0xdcb878, 0xf6e0a8];
const VIEN = 0x080a14;
const SANG = [-0.52, -0.66, 0.54];
const sin = (t) => Math.sin(t * 2 * PI);
const cos = (t) => Math.cos(t * 2 * PI);

const TAM = [37, 42.5];
/** Gốc chân trên thân (trước, giữa, sau), chân gần; chân xa dịch tới 3 px. */
const GOC = [
  [16, 7],
  [5, 9],
  [-7, 8],
];
const SO_DO = { dat: DAT, chan: [65, 43, 15], saiDi: 9, saiChay: 15, truDi: 0.6, truChay: 0.5 };
const nghi = () => ({
  x: 0,
  y: 0,
  g: 0, // thân ngẩng (dương) / chúi
  dau: 0, // đầu và sừng hất
  lat: 1, // -1: lật ngửa
  mo: 0, // cánh cứng bật 0..1
  doc: 0.45, // túi độc sáng 0..1
  rau: 0,
  tho: 0,
  ham: 0,
  mat: 1,
  chan: Array.from({ length: 6 }, () => ({ x: 0, y: 0, cham: true })),
});
const cung = (xs, ys = []) => xs.map((x, i) => ({ x, y: ys[i] ?? 0, cham: (ys[i] ?? 0) === 0 }));
// Chân lúc lật ngửa: bàn chân theo thân, [dx, cao] so với tâm thân
const NGUA = [
  [
    [24, 24],
    [6, 27],
    [-14, 24],
    [20, 21],
    [3, 25],
    [-10, 22],
  ],
  [
    [17, 23],
    [4, 21],
    [-10, 25],
    [19, 17],
    [1, 22],
    [-9, 18],
  ],
  [
    [13, 17],
    [3, 18],
    [-5, 18],
    [15, 14],
    [1, 16],
    [-7, 15],
  ],
];
const BANG = {
  danh: [
    { x: -3, y: 2, g: -0.06, dau: -0.2, doc: 0.55, chan: cung([0, 0, 0, 0, 0, 0]) },
    { x: -7, y: 4, g: -0.16, dau: -0.5, doc: 0.7, rau: 0.5, chan: cung([-3, 0, 0, -2, 0, 0]) },
    {
      x: 2,
      y: 4,
      g: -0.14,
      dau: -0.56,
      doc: 0.8,
      rau: 1,
      ham: 0.6,
      gio: 1,
      chan: cung([8, 4, -2, 6, 5, 0], [0, 2, 0, 0, 0, 0]),
    },
    {
      x: 6,
      y: -2,
      g: 0.24,
      dau: 0.34,
      doc: 1,
      rau: -0.6,
      ham: 1,
      chem: 1,
      chan: cung([9, 3, 0, 7, 4, 1], [6, 0, 0, 8, 0, 0]),
    },
    {
      x: 4,
      y: -1,
      g: 0.18,
      dau: 0.42,
      doc: 0.8,
      rau: -0.3,
      ham: 0.4,
      chem: 2,
      chan: cung([8, 3, 0, 6, 4, 1], [2, 0, 0, 4, 0, 0]),
    },
    { x: 1, y: 1, g: 0.02, dau: 0.06, doc: 0.55, chan: cung([3, 1, 0, 2, 1, 0]) },
  ],
  trung: [
    {
      x: -6,
      y: -1,
      g: 0.26,
      dau: 0.4,
      mat: 0,
      ham: 1,
      rau: -1,
      doc: 0.1,
      mo: 0.16,
      toe: 1,
      chan: cung([2, 0, -2, 3, 0, -2], [6, 0, 0, 8, 0, 0]),
    },
    {
      x: -7,
      y: 5,
      g: -0.08,
      dau: -0.4,
      mat: 0,
      ham: 0.5,
      rau: 0.8,
      doc: 0.2,
      toe: 2,
      chan: cung([-3, -1, -2, -2, -1, -2]),
    },
    { x: -3, y: 2, g: 0, dau: -0.14, doc: 0.35, rau: 0.3, chan: cung([-1, 0, -1, -1, 0, -1]) },
  ],
  chet: [
    {
      x: -3,
      y: -3,
      g: 0.34,
      dau: 0.4,
      mat: 0,
      ham: 1,
      rau: -1,
      doc: 1,
      mo: 0.2,
      chan: cung([1, 0, -1, 2, 0, -1], [10, 0, 0, 12, 2, 0]),
    },
    {
      x: -2,
      y: -4,
      g: 0.72,
      dau: 0.3,
      mat: 0,
      ham: 0.8,
      rau: 0.4,
      doc: 0.7,
      mo: 0.3,
      chan: cung([-2, -2, 0, 0, -2, 1], [22, 9, 0, 25, 12, 0]),
    },
    { x: 0, y: -6, g: 0.4, dau: 0.1, lat: -1, mat: 0, ham: 0.6, doc: 0.5, ngua: 0 },
    { x: 1, y: 4.6, g: -0.05, dau: 0, lat: -1, mat: 0, ham: 0.6, doc: 0.35, ngua: 0, bui: 1 },
    { x: 1, y: 4, g: 0.07, dau: 0.1, lat: -1, mat: 0, ham: 0.3, doc: 0.2, ngua: 1, bui: 0.4 },
    { x: 1, y: 4.6, g: 0, dau: -0.06, lat: -1, mat: 0, ham: 0.1, doc: 0, ngua: 2 },
  ],
  rieng: [
    { x: 1, y: 3, g: -0.1, dau: -0.1, doc: 0.7, rau: 0.4 },
    { x: 2, y: 0, g: -0.3, dau: 0.1, doc: 0.9, mo: 0.45, rau: 0.8, chan: cung([1, 0, 1, 1, 0, 1]) },
    {
      x: 1,
      y: -1,
      g: -0.4,
      dau: 0.2,
      doc: 1,
      mo: 1,
      rau: 1,
      ham: 0.6,
      phun: 1,
      chan: cung([1, 0, 1, 1, 0, 1]),
    },
    {
      x: 0,
      y: -1,
      g: -0.42,
      dau: 0.24,
      doc: 1,
      mo: 0.92,
      rau: 0.6,
      ham: 1,
      phun: 2,
      chan: cung([1, 0, 1, 1, 0, 1]),
    },
    {
      x: 1,
      y: 0,
      g: -0.26,
      dau: 0.14,
      doc: 0.5,
      mo: 0.7,
      rau: 0.2,
      phun: 3,
      chan: cung([1, 0, 1, 1, 0, 1]),
    },
    { x: 0, y: 1, g: -0.06, dau: 0, doc: 0.15, mo: 0.16, phun: 4 },
  ],
};
function tuThe(id, k) {
  const p = nghi();
  const buoc = (t, tru, sai, nhac) =>
    [0, 0.5, 0, 0.5, 0, 0.5].map((f) => buocChan(t - f, tru, sai, nhac)); // ba chân một nhịp
  if (id === "tho") {
    const t = (k % 4) / 4;
    return {
      ...p,
      y: 0.5 * cos(t),
      tho: 0.5 - 0.5 * cos(t),
      dau: 0.05 * sin(t),
      doc: 0.5 - 0.35 * cos(t),
      rau: 0.5 * sin(t),
      ham: k % 4 === 1 ? 0.3 : 0,
    };
  }
  if (id === "di") {
    const t = (k % 8) / 8;
    return {
      ...p,
      y: 0.7 * cos(t * 2),
      g: 0.03 * sin(t * 2),
      dau: 0.06 * cos(t * 2),
      rau: 0.6 * sin(t),
      doc: 0.45 + 0.15 * sin(t),
      chan: buoc(t, SO_DO.truDi, SO_DO.saiDi, 5),
    };
  }
  if (id === "chay") {
    const t = (k % 6) / 6;
    return {
      ...p,
      x: 2,
      y: 1.4 * cos(t * 2) - 0.4,
      g: -0.06 + 0.05 * sin(t * 2),
      dau: -0.24 + 0.06 * cos(t * 2),
      rau: 1 + 0.3 * sin(t),
      mo: 0.1 + 0.05 * sin(t),
      doc: 0.6,
      ham: 0.3,
      gio: 1,
      pha: t,
      chan: buoc(t, SO_DO.truChay, SO_DO.saiChay, 7),
    };
  }
  return { ...p, ...BANG[id][k] };
}
function xuong(id, k) {
  const p = tuThe(id, k);
  const tam = [TAM[0] + p.x, TAM[1] + p.y];
  const D0 = he(tam, p.g);
  const B = (a, b) => D0(a, b * p.lat);
  const chan = Array.from({ length: 6 }, (_, i) => {
    const n = i % 3;
    const xa = i >= 3;
    const goc = B(GOC[n][0] + (xa ? 2 : 0), GOC[n][1] - (xa ? 1 : 0));
    const nga = p.ngua === undefined ? null : NGUA[p.ngua][i];
    const f = p.chan[i];
    const ban = nga
      ? [tam[0] + nga[0], tam[1] - nga[1]]
      : [SO_DO.chan[n] + (xa ? 5 : 0) + f.x, DAT - f.y - (xa ? 1.6 : 0)];
    const gap = khop(...goc, ...ban, 11, 14, (n === 0 ? 1 : -1) * p.lat);
    gap[1] = Math.min(gap[1], DAT - 3);
    return { goc, gap, ban, cham: !nga && f.cham };
  });
  return { p, tam, B, chan };
}
/** Khối bầu dục gắn vào thân: `mau(a, b, l)` với a, b trong -1..1 theo trục của khối, l = mức sáng 0..1 tính theo hướng thật trên màn hình. */
export function bau(v, [ox, oy], rx, ry, g, lat, mau) {
  const c = Math.cos(-g);
  const s = Math.sin(-g);
  const R = Math.max(rx, ry) + 1;
  for (let y = Math.floor(oy - R); y <= oy + R; y++)
    for (let x = Math.floor(ox - R); x <= ox + R; x++) {
      const [dx, dy] = [x + 0.5 - ox, y + 0.5 - oy];
      const a = (dx * c + dy * s) / rx;
      const q = (-dx * s + dy * c) / ry;
      const d = a * a + q * q;
      if (d >= 1 || y > DAT) continue;
      const l = (a * c - q * s) * SANG[0] + (a * s + q * c) * SANG[1] + Math.sqrt(1 - d) * SANG[2];
      const m = mau(a, q * lat, Math.max(0, Math.min(1, l * 0.66 + 0.32)));
      if (m != null) v.px(x, y, m);
    }
}
function veChan(v, c, xa) {
  lop(
    v,
    (t) =>
      t.khoi(
        [
          [...c.goc, 3.4, ...c.gap, 2.4],
          [...c.gap, 2.3, c.ban[0], c.ban[1] - 1, 1],
        ],
        (a, b, s) => (b > DAT ? null : tong(CHAN, s * (xa ? 0.55 : 0.94))),
        { dinh: 0.4, day: 2.4 },
      ),
    { dam: 0.5 },
  );
  // gai ống chân, vuốt chẻ
  for (const t of [0.35, 0.62]) {
    const [a, b] = [lerp(c.gap[0], c.ban[0], t), lerp(c.gap[1], c.ban[1], t)];
    v.px(a + 2, Math.min(DAT, b), CHAN[xa ? 1 : 3]);
  }
  const y = Math.min(DAT, c.ban[1]);
  for (const d of [0, 1, 2]) v.px(c.ban[0] + d, y, XUONG[xa ? 0 : d === 2 ? 2 : 1]);
}
/** Cánh cứng: vòm nửa trên, gân dọc và lỗ độc sáng; `mo` bật quanh bản lề sát ngực. */
function veCanh(v, x, xa) {
  const { p, B } = x;
  const goc = p.g - p.mo * (xa ? 1.12 : 0.86) * p.lat;
  const bl = B(11 + (xa ? 2 : 0), -8);
  const Dc = he(bl, goc);
  const tam = Dc(-15, 9 * p.lat);
  lop(v, (t) =>
    bau(t, tam, 21.5, 16 + p.tho * 0.5, goc, p.lat, (a, b, l) => {
      if (b > 0.26 - 0.1 * a * a) return null;
      const r = b < 0 ? Math.hypot(a * 0.55, b) : a * a * 0.3; // gân cong theo vòm
      const vach = (r * 5.2 + 0.2) % 1;
      if (b > 0.14 - 0.1 * a * a) return tong(VO, l * 0.5 + 0.3); // gờ mép
      let m = tong(VO, l * l * 0.98 - (vach < 0.2 ? 0.16 : 0) - (xa ? 0.16 : 0));
      const lo = b > -0.72 && vach < 0.3 && (a * 5 + 40) % 1.25 < 0.42 && a < 0.62;
      if (lo && !xa) m = p.doc > 0.08 ? tron(DOC[0], DOC[2], Math.min(1, p.doc * 1.1)) : VO[0];
      // cát bám trên đỉnh vòm
      if (!xa && b < -0.55 && p.lat > 0 && bam(Math.round(a * 20), Math.round(b * 17), 4) > 0.9)
        m = CAT[1];
      return m;
    }),
  );
}
function veThan(v, x) {
  const { p, B } = x;
  // bụng mềm chia đốt, túi độc hiện rõ khi cánh bật hoặc lật ngửa
  const moi = Math.max(p.mo, p.lat < 0 ? 0.7 : 0);
  lop(v, (t) =>
    bau(t, B(-5, 2.6), 18.6, 9.6 + p.tho * 0.4, p.g, p.lat, (a, b, l) => {
      const o = (((a * 18.6) % 4) + 4) % 4;
      if (moi > 0.1 && a < 0.5 && Math.abs(b + 0.3 * p.lat * (p.lat > 0 ? 1 : 0)) < 0.44 && o > 1.1)
        return p.doc > 0.05 ? tong(DOC, Math.min(0.74, l * 0.4 + p.doc * 0.36)) : BUNG[1];
      return tong(BUNG, l - (o < 1 ? 0.3 : 0) + 0.02);
    }),
  );
}
function veCanhLua(v, x, k) {
  const { p, B } = x;
  if (p.mo > 0.4) {
    // cánh lụa rung: hai mảng trong mờ có gân
    for (const [xa, lech] of [
      [1, 0.3],
      [0, 0],
    ]) {
      const g = p.g - p.mo * (0.24 + lech) + (k % 2 ? 0.07 : -0.07);
      const D = he(B(9, -6), g);
      for (let a = 0; a <= 32; a += 0.5) {
        const r = 6.5 * Math.sin(Math.min(1, a / 32 + 0.05) * PI * 0.86) * p.mo;
        for (let b = -r; b <= r * 0.7; b += 0.5) {
          const [m, n] = D(-a, b);
          const gan = Math.abs(b - Math.sin(a * 0.1) * 2) < 0.4 || Math.round(a) % 8 === 0;
          if (m > 2 && n > 2 && n < DAT)
            v.phu(m, n, gan ? 0xf4e8b0 : 0xc8dcc0, xa ? 0.4 : gan ? 0.9 : 0.58);
        }
      }
    }
  }
}
function veNguc(v, x) {
  const { p, B } = x;
  lop(v, (t) =>
    bau(t, B(15.4, -0.4), 9.4, 11.4, p.g, p.lat, (a, b, l) => {
      if (b > 0.5) return tong(BUNG, l);
      if (a < -0.66) return VO[0]; // khe giữa ngực và cánh
      if (b > 0.36) return tong(VO, l + 0.2);
      return tong(
        VO,
        l * l * 1.02 + 0.02 - (bam(Math.round(a * 9), Math.round(b * 11), 9) > 0.86 ? 0.16 : 0),
      );
    }),
  );
  // gai ngực ngắn chĩa tới
  sung(v, he(B(18, -8 * 1), p.g), p.lat, 8, 2.5, -0.5, 0.03);
}
/** Sừng xương cong lên: bước theo cung, mảnh dần, có khấc. Trả điểm chót. */
function sung(v, D, lat, dai, r0, g0, cong, che = false) {
  let [a, b, g] = [0, 0, g0];
  const diem = [];
  for (let e = 0; e <= dai; e += 0.4) {
    diem.push([a, b, g, e / dai]);
    a += Math.cos(g) * 0.4;
    b += Math.sin(g) * 0.4;
    g -= cong * 0.4;
  }
  lop(v, (t) => {
    for (const [m, n, h, q] of diem) {
      const r = r0 * (1 - q * 0.72);
      for (let d = -r; d <= r; d += 0.4) {
        const [c, f] = D(m - Math.sin(h) * d, (n + Math.cos(h) * d) * lat);
        if (f > DAT || f < 2 || c > W - 3) continue;
        const l =
          0.62 -
          (d / r) * 0.4 * lat +
          (q > 0.8 ? 0.2 : 0) -
          (Math.round(q * dai) % 4 === 0 && q < 0.75 ? 0.22 : 0);
        t.px(c, f, tong(XUONG, l));
      }
    }
    if (che) {
      const [m, n, h] = diem.at(-1);
      for (const e of [-0.72, 0.6])
        for (let i = 0; i < 6; i += 0.4)
          for (const d of i < 3.4 ? [-0.5, 0.5] : [0]) {
            const u = h + e * (1 - i * 0.05);
            const [c, f] = D(
              m + Math.cos(u) * i - Math.sin(u) * d,
              (n + Math.sin(u) * i + Math.cos(u) * d) * lat,
            );
            if (f > 1 && f <= DAT && c < W - 2) t.px(c, f, XUONG[i > 3.4 ? 3 : 2]);
          }
    }
  });
}
function veDau(v, x) {
  const { p, B } = x;
  const D = he(B(23, 3.4), p.g + p.dau * p.lat);
  const Dl = (a, b) => D(a, b * p.lat);
  // râu phiến
  for (const xa of [1, 0]) {
    const g = 0.5 - p.rau * 0.5 + xa * 0.3;
    const q = Dl(3 + Math.cos(g) * 7, 3 + Math.sin(g) * 5);
    v.net([Dl(3, 3), q], CHAN[xa ? 1 : 2]);
    for (const e of [0, 1, 2]) v.px(q[0] + e, Math.min(DAT, q[1] - 1 + e * 0.6), XUONG[xa ? 1 : 2]);
  }
  lop(v, (t) => {
    // hàm kẹp
    for (const e of [-1, 1]) {
      const h = 0.34 + e * p.ham * 0.34;
      for (let i = 0; i < 6; i += 0.4) {
        const [c, f] = Dl(
          4 + Math.cos(h) * i,
          3.4 + e * (0.6 + p.ham) + Math.sin(h) * i - e * i * 0.16,
        );
        if (f <= DAT) t.px(c, f, XUONG[i > 3.6 ? 3 : 1]);
      }
    }
    bau(t, Dl(1.6, 0.6), 6.4, 5.8, p.g + p.dau * p.lat, p.lat, (a, b, l) =>
      tong(b > 0.46 ? BUNG : VO, l * l + 0.06),
    );
  });
  sung(v, D, p.lat, 19, 2.9, -0.12, 0.06, true);
  return Dl;
}
function veDoc(v, x, n) {
  const { B } = x;
  const voi = B(-23.5, 1);
  const giot = (a, b, r, mo) => {
    for (let i = -r; i <= r; i++)
      for (let j = -r; j <= r; j++) {
        const d = Math.hypot(i, j) / (r + 0.3);
        if (d > 1 || b + j > DAT || b + j < 2 || a + i < 2 || a + i > W - 3) continue;
        v.phu(a + i, b + j, DOC[d < 0.4 && j <= 0 ? 3 : d < 0.72 ? 2 : 1], mo);
      }
  };
  if (n === 1) {
    for (let i = 0; i < 9; i++)
      giot(voi[0] - 2 + bam(i, 3) * 5, voi[1] - 2 - i * 1.3, i < 4 ? 2 : 1, 0.95);
    return;
  }
  // vòi: cung từ đuôi vòng qua lưng, rơi xuống trước mặt
  const cungVoi = (t) => [
    lerp(voi[0], 79, t),
    voi[1] - Math.sin(t * PI * 0.92) * (voi[1] - 7) * 1.0 + t * t * 26,
  ];
  if (n === 2)
    for (let t = 0; t <= 1; t += 0.008) {
      const [a, b] = cungVoi(t);
      const r = 1.2 + t * 2.2;
      for (let d = -r; d <= r; d += 0.6)
        if (b + d > 2 && b + d < DAT && a < W - 3)
          v.phu(
            a,
            b + d + Math.sin(t * 40) * 0.5,
            DOC[d < -r * 0.3 ? 3 : d < r * 0.4 ? 2 : 1],
            0.95 - t * 0.15,
          );
    }
  // giọt bắn + vũng độc
  const so = n === 2 ? 16 : n === 3 ? 20 : 9;
  for (let i = 0; i < so; i++) {
    const t = n === 2 ? 0.2 + bam(i, 7) * 0.8 : 0.45 + bam(i, 8) * 0.5;
    const [a, b] = cungVoi(t);
    const roi = n === 2 ? bam(i, 9) * 7 : 8 + bam(i, 9) * (n === 3 ? 30 : 46);
    giot(
      a + (bam(i, 10) - 0.5) * 8,
      Math.min(DAT - 1, b + roi),
      bam(i, 11) > 0.7 ? 2 : 1,
      n === 4 ? 0.7 : 0.9,
    );
  }
  const rong = [0, 0, 7, 12, 10][n];
  for (let a = -rong; a <= rong; a++)
    for (let b = -2; b <= 1; b++)
      if ((a / rong) ** 2 + ((b + 0.5) / 2) ** 2 < 1 && 73 + a < W - 2)
        v.phu(73 + a, DAT + b, DOC[b < 0 ? 2 : 1], n === 4 ? 0.6 : 0.85);
}
function hieuUng(v, x, id, k) {
  const { p } = x;
  const cat = (a, b, i, mo) => {
    if (a > 1 && a < W - 2 && b > 1 && b <= DAT && !v.dac(Math.round(a), Math.round(b)))
      v.phu(a, b, CAT[i % 3], mo);
  };
  if (p.gio)
    for (let i = 0; i < 16; i++) {
      const q = (i / 16 + (p.pha ?? k / 6)) % 1;
      cat(24 - q * 21, DAT - Math.sin(q * PI) * (3 + bam(i, 20) * 10), i, 0.95 - q * 0.6);
      cat(23 - q * 21, DAT - Math.sin(q * PI) * (3 + bam(i, 20) * 10), i + 1, 0.9 - q * 0.6);
    }
  if (p.bui)
    for (let i = 0; i < 26; i++)
      cat(6 + bam(i, 21) * 76, DAT - bam(i, 22) * 13 * p.bui, i, 0.4 + 0.5 * p.bui);
  if (p.toe)
    for (let i = 0; i < 9; i++) {
      // vụn vỏ và giọt độc văng
      const [a, b] = [52 + bam(i, 23) * 28 + p.toe * 2, 18 + bam(i, 24) * 26 + p.toe * 7];
      v.phu(a, b, i % 3 ? VO[4] : DOC[2], 0.95);
      v.phu(a + 1, b, i % 3 ? VO[3] : DOC[1], 0.95);
    }
  if (p.chem)
    for (let i = 0; i <= 44; i++) {
      // vệt hất từ dưới lên
      const q = i / 44;
      const g = lerp(0.75, -1.15, q);
      const day = (p.chem === 1 ? 7 : 3.4) * Math.sin(q * PI);
      for (let e = 0; e < day; e += 0.5) {
        const [a, b] = [53 + Math.cos(g) * (30 - e), 42 + Math.sin(g) * (31 - e)];
        if (a < W - 2 && b <= DAT && !v.dac(Math.round(a), Math.round(b)))
          v.phu(a, b, 0xfffbe0, (p.chem === 1 ? 0.95 : 0.6) * (1 - e / (day + 2)));
      }
    }
}
function ve(id, k) {
  const v = new Tranh(W, H);
  const x = xuong(id, k);
  const { p, chan } = x;
  for (const i of [5, 4, 3]) veChan(v, chan[i], true);
  veCanhNeuMo(v, x);
  veThan(v, x);
  if (p.lat < 0) veCanh(v, x, false);
  if (p.lat < 0) veThan(v, x);
  if (p.lat > 0) veCanh(v, x, false);
  veCanhLua(v, x, k);
  veNguc(v, x);
  const D = veDau(v, x);
  for (const i of [2, 1, 0]) veChan(v, chan[i], false);
  v.vien(VIEN, { sang: 0.74, khuat: 0.92 });
  // mắt hổ phách
  const c = (a, b, m) => {
    const [e, f] = D(a, b).map(Math.floor);
    if (f <= DAT) v.px(e, f, m);
  };
  for (const [a, b, m] of p.mat
    ? [
        [3, 0, 0xffa020],
        [4, 0, 0xffe070],
        [3, 1, 0xc85810],
        [4, 1, 0xffa020],
        [2, 0, VIEN],
        [5, 1, VIEN],
      ]
    : [
        [2, 0.6, VIEN],
        [3, 1, VIEN],
        [4, 0.6, VIEN],
      ])
    c(a, b, m);
  if (p.phun) veDoc(v, x, p.phun);
  hieuUng(v, x, id, k);
  v.bong(x.tam[0] + 3, DAT + 1.2, 33, 2.8, 76);
  return v.s;
}
function veCanhNeuMo(v, x) {
  if (x.p.mo > 0.05) veCanh(v, x, true);
}

export const DOC_GIAC_TRUNG = {
  ma: "Q-89",
  // quái mới: không có hình cũ để so, trang duyệt chỉ có phương án U
  the: { doi_tuong: "Độc Giác Trùng", nhom: "Q" },
  w: W,
  h: H,
  rieng: "Phun độc",
  chu_thich:
    "Độc Giác Trùng 88x72, 39 khung: bọ cánh cứng sa mạc vỏ xanh đen, sừng xương chẻ đôi; thở, bò sáu chân, chạy tung cát, húc hất, trúng đòn, chết lật ngửa, bật cánh phun độc qua lưng",
  ngay: "2027-01-01",
  dinh: { dung: 0.5, nam: 0.3 },
  soDo: SO_DO,
  xuong,
  ve,
};
