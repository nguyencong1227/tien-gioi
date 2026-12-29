// Hàn Sơn Quỷ (Hàn Giao Lĩnh, #3440), 80x76: hồn cả đoàn người vượt núi chết cóng dính lại thành một bóng trắng cao lênh khênh.
// Thân áo liệm bám băng, trong ngực còn hằn mặt những người đã chết; tay dài quá gối, sương tuyết phủ vai, nhũ băng rủ ở tay áo và cằm.
// Đánh (đứng xa): ngả người hít hơi rồi hú, hơi lạnh toả thành nón và một viên băng bay ra. Động tác riêng: HÚ LỞ TUYẾT, ngửa mặt hú, tảng tuyết trên vách đổ xuống hai bên.
import { bam, tong, tron } from "../so-sanh-opus-56/net.mjs";
import { lop } from "./bon-chan.mjs";
import { soDoNga } from "./giap.mjs";
import { haiChan, haiTay, xuongVien } from "./xuong-vien.mjs";
import { soKhung, veCau, veMong, veNguoi } from "./xuong-nguoi.mjs";

const W = 80;
const H = 76;
const DAT = 68;
const PI = Math.PI;
const AO = [0x33415f, 0x506489, 0x7690b2, 0x9fb8d0, 0xc6dae6, 0xe4f0f4, 0xffffff];
const DA = [0x2c3a5c, 0x4e6690, 0x7c9cbe, 0xb0cce0, 0xdceef6];
const TUYET = [0x9cb8d0, 0xc8dcea, 0xeef6fa, 0xffffff];
const BANG = [0x3c86b4, 0x74c4e0, 0xc4f0f8, 0xffffff];
const HOC = 0x141c38;
const NGA = [0, 1, 2, 5, 6, 6];
const SO_DO = {
  rong: W,
  dat: DAT,
  hong: [28, 43],
  than: 1.34,
  dai: 18,
  co: [8.4, -0.72],
  dui: [12.4, 13],
  tay: [13.4, 14],
  chanX: [25, 33],
  tayV: [
    [13, 21],
    [9, 24],
  ],
  r: { hong: 6, bung: 7.2, vai: 7, so: 5.2, tay: 1.7, chan: 1.9 },
  saiDi: 11,
  saiChay: 19,
  truDi: 0.62,
  truChay: 0.42,
  nhac: 3.4,
  ngua: true,
  dong: {
    chay: (k, t) => ({
      than: -0.34,
      dau: 0.24,
      ham: 0.6,
      y: 1 - 1.2 * Math.abs(Math.sin(t * 2 * PI)),
      tay: haiTay(
        [15 + 5 * Math.cos(t * 2 * PI), 13 + 4 * Math.sin(t * 2 * PI)],
        [15 - 5 * Math.cos(t * 2 * PI), 11 - 4 * Math.sin(t * 2 * PI)],
      ),
    }),
    danh: (k) =>
      [
        { x: -0.6, y: 0.6, than: 0.04, dau: 0.1, tay: haiTay([9, 20], [8, 20]) },
        { x: -2, y: 2, than: 0.16, dau: 0.34, ham: 0.3, tay: haiTay([4, 21], [12, 15]), hit: 1 },
        { x: -2.6, y: 2.4, than: 0.24, dau: 0.5, ham: 0.5, tay: haiTay([1, 21], [11, 13]), hit: 2 },
        {
          x: 1,
          y: 1.4,
          than: -0.3,
          dau: 0.3,
          ham: 1,
          chan: haiChan([-2, 4]),
          tay: haiTay([-9, 17], [-3, 20]),
          hu: 1,
        },
        {
          x: 1,
          y: 1.8,
          than: -0.34,
          dau: 0.26,
          ham: 0.9,
          chan: haiChan([-2, 4]),
          tay: haiTay([-8, 18], [-2, 21]),
          hu: 2,
        },
        { x: 0.2, y: 0.8, than: -0.1, dau: 0.06, ham: 0.2, tay: haiTay([3, 23], [2, 23]) },
      ][k],
    rieng: (k) => {
      const n = [0.25, 0.7, 1, 1, 0.8, 0.3][k];
      return {
        y: 2.6 * (k === 0 ? 1 : 0.4) - 0.6 * n,
        than: 0.14 * n,
        dau: 0.7 * n,
        ham: k ? 0.5 + 0.5 * n : 0.1,
        tay: haiTay([6 + 9 * n, 23 - 36 * n], [3 - 12 * n, 24 - 34 * n]),
        lo: k,
      };
    },
  },
};

/** Nhũ băng rủ thẳng xuống từ (a, b), dài `l`. */
function nhu(v, a, b, l) {
  for (let j = 0; j < l; j++) {
    const y = b + j;
    if (y >= DAT || a < 2 || a > W - 4) return;
    v.px(a, y, BANG[j < l - 1 ? 2 : 3]);
    if (j < l * 0.5) v.px(a + 1, y, BANG[1]);
  }
}
/** Mặt chết cóng hằn trong áo: [dọc trục thân (px từ vai), ngang, nghiêng]. */
const MAT = [
  [8, 0.4, 0.3],
  [19, -0.6, -0.3],
  [30.5, 2.6, 0.2],
];
/** Màu tại điểm (a, b) của khuôn mặt (gốc giữa mặt, b dương = xuống cằm); null = ngoài mặt. */
function mauMat(a, b, mo) {
  const d = (a / 3.9) ** 2 + (b / 5) ** 2;
  if (d > 1) return null;
  if (Math.abs(Math.abs(a) - 1.7) < 0.95 && b > -2 && b < 0.5) return HOC;
  if (Math.abs(a) < 0.9 + mo * 0.4 && b > 1.4 && b < 2.6 + mo * 1.6) return HOC;
  if (d > 0.7) return a + b < -1 ? null : AO[2]; // chỉ hằn bóng ở má và cằm: mặt nổi lên từ trong vải
  return b < -2.4 && a < 1 ? AO[5] : a > 1.4 ? AO[3] : AO[4];
}
/** Tấm áo liệm liền một mảnh từ vai tới gấu, gấu rách tua, bám theo thân rồi theo hai chân. */
function veAo(v, x, mo) {
  const { vai, hong, chan, p } = x;
  const g = [chan[1], chan[3]].map((c) => [
    c.gap[0] + (c.ban[0] - c.gap[0]) * 0.52,
    c.gap[1] + (c.ban[1] - c.gap[1]) * 0.52,
  ]);
  const gau = [(g[0][0] + g[1][0]) / 2, Math.min(DAT - 4, (g[0][1] + g[1][1]) / 2)];
  const moRong = Math.abs(g[0][0] - g[1][0]) * 0.42;
  const doan = [
    [vai, hong],
    [hong, gau],
  ].map(([m, n]) => {
    const l = Math.hypot(n[0] - m[0], n[1] - m[1]) || 1;
    return { m, l, u: [(n[0] - m[0]) / l, (n[1] - m[1]) / l] };
  });
  const L0 = doan[0].l;
  const L = L0 + doan[1].l;
  lop(v, (t) => {
    for (let y = 2; y <= DAT; y++)
      for (let a = 2; a < W - 2; a++) {
        // chiếu lên hai đoạn trục, lấy đoạn gần hơn
        let tot = null;
        doan.forEach((d, i) => {
          const [dx, dy] = [a + 0.5 - d.m[0], y + 0.5 - d.m[1]];
          const doc = dx * d.u[0] + dy * d.u[1];
          const ke = Math.max(i ? 0 : -6, Math.min(d.l + (i ? 5 : 0), doc));
          const xa = Math.hypot(dx - d.u[0] * ke, dy - d.u[1] * ke);
          if (!tot || xa < tot.xa)
            tot = { xa, doc: ke + (i ? L0 : 0), ngang: dx * d.u[1] - dy * d.u[0], du: doc - ke };
        });
        const q = tot.doc / L;
        const rong =
          q < 0.1 ? 6.4 - (0.1 - q) * 14 : 6.6 + q * 1.9 + Math.max(0, q - 0.5) * moRong * 2;
        if (tot.xa > rong || tot.xa > 90) continue;
        const n = tot.ngang / rong; // -1 = lưng, 1 = ngực
        const rach = (bam(Math.floor((n + 1) * 4.4), 3) - 0.5) * 7;
        if (tot.doc > L + rach) continue;
        const M = MAT.map(([d, w, ng]) => {
          const [e, f] = [tot.ngang - w, tot.doc - d];
          return mauMat(
            e * Math.cos(ng) + f * Math.sin(ng),
            f * Math.cos(ng) - e * Math.sin(ng),
            mo,
          );
        }).find((c) => c != null);
        if (M != null) {
          t.px(a, y, M);
          continue;
        }
        const nep = tot.doc > 12 && Math.sin(n * 7.5 + tot.doc * 0.07) > 0.72 ? -0.17 : 0;
        const suong = tot.doc > L + rach - 2.4 ? 0.3 : 0; // mép gấu đóng sương
        t.px(
          a,
          y,
          tong(AO, 0.8 - Math.abs(n + 0.35) * 0.42 - q * 0.08 + nep + suong + p.tho * 0.02),
        );
      }
  });
}

const VE = {
  w: W,
  h: H,
  soDo: SO_DO,
  R: AO,
  D: DA,
  quan: AO.slice(0, 5),
  giay: DA,
  loe: 1.35,
  cheMat: true,
  mat: BANG[3],
  vien: 0x141a30,
  sauLung(v, x, k, id) {
    const t = k / soKhung(id);
    if ((x.p.xep ?? 0) > 0.5) return;
    // ba cánh tay chết cóng của những người bị dính vào, vẫn chới với
    for (const [i, [u, g, l]] of [
      [14, 1.1, 14],
      [6, 0.92, 15],
      [-2, 1.04, 10],
    ].entries()) {
      const goc = x.T(u, -4);
      const h = PI * g + 0.12 * Math.sin((t + i * 0.3) * 2 * PI) + (id === "rieng" ? 0.3 : 0);
      const gap = [goc[0] + Math.cos(h) * l * 0.55, goc[1] + Math.sin(h) * l * 0.55];
      const h2 = h + (i === 1 ? 0.7 : -0.5 + i * 0.4);
      const ban = [gap[0] + Math.cos(h2) * l * 0.6, gap[1] + Math.sin(h2) * l * 0.6];
      ban[0] = Math.max(6, ban[0]);
      gap[0] = Math.max(5, gap[0]);
      if (Math.max(gap[1], ban[1]) > DAT - 3) continue;
      lop(v, (q) =>
        q.khoi(
          [
            [...goc, 2.2, ...gap, 1.5],
            [...gap, 1.5, ...ban, 1.2],
          ],
          (m, n, s) => tong(DA, s * 0.85),
          { dinh: 0.35, day: 2 },
        ),
      );
      veMong(v, { gap, ban }, [DA[2], DA[4]], 2, 0.6);
    }
  },
  trenThan(v, x, k, id) {
    veAo(v, x, id === "rieng" || x.p.hu || id === "trung" ? 1 : 0);
    // gai băng mọc dọc lưng gù
    for (const [u, l] of [
      [4, 5],
      [10, 8],
      [16, 7],
    ]) {
      const [g0, g1, g2] = [x.T(u - 1.8, -5.6), x.T(u + 1.6, -5.6), x.T(u + 2.6, -5.6 - l)];
      if (g2[1] > 2 && g2[0] > 2 && Math.max(g0[1], g1[1], g2[1]) < DAT)
        v.da([g0, g1, g2], (a, b) => BANG[(a - b) % 3 === 0 ? 3 : a < (g0[0] + g1[0]) / 2 ? 1 : 2]);
    }
    // tuyết đọng trên vai
    lop(
      v,
      (t) =>
        t.khoi(
          [
            [x.vai[0] - 4.6, x.vai[1] - 3.4, 2.7, x.vai[0] + 2, x.vai[1] - 4.6, 2.9],
            [x.vai[0] - 6, x.vai[1] - 0.8, 1.9],
          ],
          (a, b, s) => tong(TUYET, s + 0.12),
          { dinh: 0.4, day: 2.4 },
        ),
      { dam: 0.25 },
    );
  },
  trenDau(v, x, D, r) {
    // mặt nạ băng dài, khăn trùm cứng đơ có tuyết đọng, chóp gãy ra sau
    const ha = x.p.ham * 4.2;
    lop(
      v,
      (t) =>
        t.khoi(
          [
            [...D(1, -0.8), r * 0.84],
            [...D(1.9, 3.4 + ha * 0.6), 2.9],
          ],
          (a, b, s) => tong(DA, s * 0.9 + 0.14),
          { dinh: 0.5, day: 3.2 },
        ),
      { dam: 0.3 },
    );
    lop(
      v,
      (t) =>
        t.khoi(
          [
            [...D(-1.6, -3.6), 3.7, ...D(1.4, -4.6), 2.1],
            [...D(-2.4, -3), 3.6, ...D(-4, 3.6), 3],
            [...D(-3, -4.6), 2.6, ...D(-7.4, -4.8), 1],
          ],
          (a, b, s, f) => tong(AO, s * 0.88 + (f < 0.8 ? 0.12 : 0)),
          { dinh: 0.5, day: 3 },
        ),
      { dam: 0.45 },
    );
  },
  cam(v, x, k, id) {
    for (const c of [x.chan[2], x.chan[0]]) veMong(v, c, [DA[2], BANG[3]], 4, 0.42);
    // nhũ băng ở khuỷu tay áo
    if (id !== "chet" || k < 3)
      for (const [i, c] of [x.chan[0], x.chan[2]].entries()) {
        const m = [(c.gap[0] + c.ban[0]) / 2, (c.gap[1] + c.ban[1]) / 2];
        nhu(v, Math.round(c.gap[0]), Math.round(c.gap[1] + 2), 5 - i);
        nhu(v, Math.round(m[0]) - 1, Math.round(m[1] + 2), 4 - i);
      }
  },
  sau(v, x, D, k, id) {
    const n = soKhung(id);
    const t = k / n;
    const { p } = x;
    const chet = id === "chet" ? k : 0;
    // mặt: hai hốc mắt sâu có đốm lam, miệng rách dài
    const cham = (a, b, c) => {
      const [m, y] = D(a, b).map(Math.floor);
      if (y <= DAT) v.px(m, y, c);
    };
    for (const e of [0.4, 3.8]) {
      for (const i of [0, 1]) for (const j of [-1.8, -0.9, 0]) cham(e + i, j, HOC);
      if (p.mat && chet === 0) {
        cham(e + 0.6, -0.8, BANG[3]);
        cham(e + 0.6, 0, BANG[1]);
      }
    }
    const ha = p.ham * 4.2;
    for (let j = 0; j <= 0.8 + ha; j += 0.8)
      for (const a of ha > 1.4 ? [1.2, 2, 2.8, 3.4] : [1.8, 2.6, 3.4]) cham(a, 2.8 + j, HOC);
    if (ha > 1.4) for (const a of [1.2, 3.2]) cham(a, 2.8, BANG[3]);

    if (chet < 3) {
      // chân loãng thành tuyết cuốn
      for (let i = 0; i < 16; i++) {
        const q = (t + i / 16) % 1;
        const a = x.hong[0] + 2 + Math.cos((q + i * 0.37) * 2 * PI) * (9 + (i % 4) * 2.6);
        const b = DAT - 1 - q * (id === "chay" ? 15 : 10) - bam(i, 2) * 3;
        if (a > 2 && a < W - 3) v.phu(a, b, TUYET[1 + (i % 3)], 0.9 - q * 0.45);
      }
    } else {
      // đổ xuống thì tuyết phủ dần thành gò
      const cao = [0, 0, 0, 3, 6, 8][k];
      const [a0, a1] = [5, W - 6];
      for (let a = a0; a <= a1; a++) {
        const q = (a - a0) / (a1 - a0);
        const dinh = Math.sin(q * PI) * (cao + 1 + Math.sin(a * 0.55));
        // gò lấn xuống hai hàng để che bóng đổ của thân
        const lun = q * (1 - q) > 0.13 ? 2 : q * (1 - q) > 0.05 ? 1 : 0;
        for (let j = -lun; j < dinh; j++)
          v.px(a, DAT - j, TUYET[j < 0 ? 0 : j > dinh - 1.4 ? 3 : j > dinh - 3 ? 2 : 1]);
      }
      for (let i = 0; i < 7; i++)
        // từng linh hồn tách ra bay lên
        v.phu(
          10 + i * 7,
          54 - (k - 3) * 9 - bam(i, 4) * 10,
          BANG[2 + (i & 1)],
          0.9 - (k - 3) * 0.2,
        );
    }
    if (p.hit)
      // hít hơi: tuyết bị hút về miệng
      for (let i = 0; i < 12; i++) {
        const g = -0.8 + (i / 11) * 1.7;
        const r = (p.hit === 1 ? 17 : 10) - bam(i, 6) * 5;
        const [a, b] = D(4 + Math.cos(g) * r, 4 + Math.sin(g) * r);
        if (a < W - 3 && b > 2) {
          v.phu(a, b, BANG[2], 0.95);
          v.phu(a + 1, b, BANG[1], 0.7);
        }
      }
    if (p.hu) {
      // hơi lạnh toả thành nón trước miệng, viên băng ở đầu nón
      const [mx, my] = D(5, 5);
      const dai = W - 4 - mx;
      for (let i = 1; i < dai; i++) {
        const rong = 1 + i * 0.52;
        for (let j = -rong; j <= rong; j++) {
          const song = Math.sin(i * 0.8 - p.hu * 2 + Math.abs(j) * 0.4);
          const [a, b] = [mx + i, my + j + i * 0.22];
          if (b < 2 || b >= DAT) continue;
          if (song > 0.35 && !v.dac(Math.round(a), Math.round(b)))
            v.phu(a, b, BANG[song > 0.8 ? 3 : 2], (p.hu === 1 ? 0.95 : 0.6) * (1 - i / dai / 3));
        }
      }
      veCau(v, [p.hu === 1 ? W - 12 : W - 7, my + 4], p.hu === 1 ? 4 : 3, BANG.slice(1), 5);
    }
    if (p.lo > 0) loTuyet(v, k, x);
    if (id === "trung")
      for (let i = 0; i < 12; i++) {
        // vụn băng văng khỏi thân
        const g = bam(i, 8) * 2 * PI;
        const r = 9 + k * 5 + bam(i, 9) * 4;
        const [a, b] = [x.vai[0] + Math.cos(g) * r, x.vai[1] + 8 + Math.sin(g) * r];
        if (a > 2 && a < W - 3 && b > 2 && b < DAT) v.phu(a, b, BANG[1 + (i % 3)], 1 - k * 0.2);
      }
  },
};
/** Tảng tuyết trên vách đổ xuống hai bên: rơi ở khung 1-3, vỡ thành gò ở khung 4-5. */
function loTuyet(v, k, x) {
  for (const [i, [a, tre, r]] of [
    [6, 0, 4.4],
    [73, 0.5, 4.2],
    [13, 1, 3],
    [65, 1.4, 3.4],
  ].entries()) {
    const roi = (k - 0.6 - tre) * 26;
    const y = Math.min(DAT - r + 0.6, 9 + roi);
    if (roi < 0) continue;
    if (y < DAT - r) {
      for (let j = 0; j < 12; j++) {
        const [m, b] = [a + (bam(i, j) - 0.5) * r * 1.6, y - r - 1 - j * 1.4];
        if (b > 2 && m > 2 && m < W - 3 && !v.dac(Math.round(m), Math.round(b)))
          v.phu(m, b, TUYET[2], 0.8 - j * 0.05);
      }
      lop(v, (t) =>
        t.khoi(
          [
            [a, y, r - 0.4],
            [a + 1, y - r * 0.5, r * 0.6],
          ],
          (m, b, s) => tong(TUYET, s),
          { dinh: 0.5, day: 3 },
        ),
      );
    } else
      for (let m = -r * 1.5; m <= r * 1.5; m++) {
        const cao = (1 - (m / (r * 1.6)) ** 2) * (r + 1.4) + bam(Math.round(m), i) * 1.6;
        for (let j = 0; j < cao; j++)
          if (a + m > 1 && a + m < W - 2)
            v.px(a + m, DAT - j, TUYET[j > cao - 1.4 ? 3 : j > cao - 3 ? 2 : 1]);
      }
  }
  // sóng hú toả lên từ miệng
  for (const r of [8 + k * 2, 14 + k * 2])
    for (let i = 0; i <= 24; i++) {
      const g = -PI * (0.12 + (i / 24) * 0.56);
      const [a, b] = [x.dau[0] + 4 + Math.cos(g) * r, x.dau[1] + Math.sin(g) * r];
      if (a > 2 && a < W - 3 && b > 2 && !v.dac(Math.round(a), Math.round(b)))
        v.phu(a, b, tron(BANG[1], BANG[3], 0.5), 0.75);
    }
}
export const HAN_SON_QUY = {
  ma: "Q-82",
  // quái mới: không có hình cũ để so, trang duyệt chỉ có phương án U
  the: { doi_tuong: "Hàn Sơn Quỷ", nhom: "Q" },
  w: W,
  h: H,
  rieng: "Hú lở tuyết",
  chu_thich:
    "Hàn Sơn Quỷ 80x76, 39 khung: bóng trắng cao lênh khênh, ngực hằn mặt người; đi, lao tới, hít hơi rồi hú nón lạnh kèm viên băng, trúng đòn, chết thành gò tuyết, ngửa mặt hú lở tuyết",
  ngay: "2026-12-29",
  soDo: SO_DO,
  xuong: (id, k) => xuongVien(id, k, soDoNga(SO_DO, id, k, NGA)),
  ve: (id, k) => veNguoi({ ...VE, soDo: soDoNga(SO_DO, id, k, NGA) }, id, k),
};
