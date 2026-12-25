// Khung xương CHIM (Q-08, Q-10, #2654): thân quả trứng nghiêng, cổ + đầu có mỏ mở được, hai cánh xoè quạt, đuôi, hai chân gập ra sau.
// Mỗi loài đưa số đo + bảng màu + móc vẽ riêng (mào, túi, kiểu lông cánh); tư thế riêng khai ở `sd.dong[id](k, t)`.
import { tong, Tranh } from "../so-sanh-opus-56/net.mjs";
import { he } from "./bon-chan.mjs";
import { buocChan, DONG_TAC, khop, lerp } from "./dong-tac.mjs";
import { lopNho } from "./xuong-hat.mjs";

const PI = Math.PI;
const sin = (t) => Math.sin(t * 2 * PI);
const cos = (t) => Math.cos(t * 2 * PI);
export const soKhungChim = (id) => DONG_TAC.find((d) => d.id === id).khung;

const nghi = () => ({
  x: 0,
  y: 0,
  nghieng: 0, // dương = ngực ngẩng
  co_: 0, // góc cổ thêm
  vuon: 0, // cổ vươn thêm (px)
  dau: 0,
  mo: 0, // mỏ mở 0..1
  canh: 0, // 0 = khép dọc lưng, PI/2 = giơ thẳng lên, âm = đập xuống
  xoe: 0, // 0 = lông chập, 1 = quạt mở hết
  duoi: 0,
  mat: 1,
  tho: 0,
  nam: 0, // 1 = đã nằm hẳn: mào rạp xuống
  chan: [
    { x: 0, y: 0, cham: true },
    { x: 0, y: 0, cham: true },
  ],
});
/** Hai bàn chân (gần, xa) lệch `xs`, nhấc `ys`. */
export const chanChim = (xs, ys = [0, 0]) => xs.map((x, i) => ({ x, y: ys[i], cham: !ys[i] }));

/** Trúng đòn và chết dùng chung: bật ngửa xù cánh -> khuỵu; chết: giãy cánh -> đổ sấp, cánh rũ hai bên. */
function bang(id, k, h) {
  if (id === "trung")
    return [
      {
        x: -2,
        y: -1,
        nghieng: 0.4,
        co_: 0.3,
        dau: 0.4,
        mo: 1,
        mat: 0,
        canh: 1,
        xoe: 0.8,
        duoi: -0.3,
      },
      {
        x: -2.4,
        y: 1.4,
        nghieng: 0.1,
        co_: -0.3,
        dau: -0.3,
        mo: 0.4,
        mat: 0,
        canh: 0.4,
        xoe: 0.5,
        duoi: -0.2,
      },
      { x: -1, y: 0.8, co_: -0.1, dau: -0.1, canh: 0.12, xoe: 0.15 },
    ][k];
  return [
    {
      x: -1,
      y: -0.6,
      nghieng: 0.44,
      co_: 0.3,
      dau: 0.6,
      mo: 1,
      mat: 0,
      canh: 1.3,
      xoe: 1,
      duoi: -0.3,
    },
    {
      x: -1,
      y: 1.4,
      nghieng: 0.2,
      co_: 0.1,
      dau: 0.2,
      mo: 0.8,
      mat: 0,
      canh: 0.9,
      xoe: 0.9,
      duoi: -0.1,
    },
    {
      y: h * 0.5,
      nghieng: -0.1,
      co_: -0.4,
      dau: -0.1,
      mo: 0.6,
      mat: 0,
      canh: 0.5,
      xoe: 0.8,
      duoi: 0.2,
      chan: chanChim([1.6, -1.6]),
    },
    {
      x: 0.4,
      y: h * 0.86,
      nghieng: -0.2,
      co_: -0.8,
      dau: -0.1,
      mo: 0.5,
      mat: 0,
      canh: 0.24,
      nam: 0.6,
      xoe: 0.7,
      duoi: 0.2,
      chan: chanChim([2.6, -3]),
    },
    {
      x: 0.4,
      y: h,
      nghieng: -0.1,
      co_: -1.1,
      dau: 0,
      mo: 0.3,
      mat: 0,
      canh: 0.02,
      nam: 1,
      tho: -3.4,
      xoe: 0.5,
      duoi: 0.05,
      chan: chanChim([-4, -5]),
    },
    {
      x: 0.4,
      y: h + 0.3,
      nghieng: -0.06,
      co_: -1.2,
      dau: 0.06,
      mo: 0.2,
      mat: 0,
      canh: -0.08,
      nam: 1,
      tho: -3.4,
      xoe: 0.4,
      duoi: 0,
      chan: chanChim([-5, -6]),
    },
  ][k];
}
export function tuTheChim(id, k0, sd) {
  const k = k0 % soKhungChim(id);
  const t = k / soKhungChim(id);
  const p = nghi();
  if (id === "tho") {
    p.tho = (1 - cos(t)) / 2;
    p.y = -0.4 * p.tho;
    p.dau = [0, 0.06, 0.16, -0.08][k];
    p.co_ = 0.05 * sin(t);
    p.duoi = [0, 0.1, 0.24, 0.06][k];
    p.mat = k === 3 ? 0 : 1;
  } else if (id === "di") {
    // chân gần / xa lệch nửa chu kì; đầu gật ra trước mỗi bước
    p.chan = [0, 0.5].map((f) => buocChan(t - f, sd.truDi, sd.saiDi, sd.nhac));
    p.y = -0.4 * cos(t * 2);
    p.vuon = 0.9 * sin(t * 2);
    p.co_ = 0.1 * cos(t * 2);
    p.duoi = 0.12 * sin(t);
  } else if (id === "chay") {
    p.chan = [0, 0.5].map((f) => buocChan(t - f, sd.truChay, sd.saiChay, sd.nhac * 1.6));
    p.y = -0.6 - 0.7 * Math.abs(sin(t));
    p.nghieng = -0.24;
    p.co_ = -0.3;
    p.dau = 0.3;
    p.vuon = 1.2;
    p.canh = 0.75 + 0.5 * cos(t);
    p.xoe = 0.65;
    p.duoi = 0.1 * sin(t);
  } else if (!sd.dong[id]) Object.assign(p, bang(id, k, sd.dat - sd.r.than + 0.8 - sd.than[1]));
  if (sd.dong[id]) Object.assign(p, sd.dong[id](k, t, p));
  return p;
}

/**
 * Khớp. `sd`: `w`, `dat`, `than` [x, y] tâm thân, `dai` nửa chiều dài thân, `goc` độ ngẩng lúc nghỉ, `co` [dài, góc], `dui` [l1, l2], `chanX` [gần, xa],
 * `r` { than, nguc, co, so, dui }. `chan` trả bốn phần tử (hai chân lặp lại) cho khớp bộ kiểm chung.
 */
export function xuongChim(id, k, sd) {
  const p = tuTheChim(id, k, sd);
  const g = sd.goc + p.nghieng;
  const tam = [sd.than[0] + p.x, Math.min(sd.than[1] + p.y, sd.dat - sd.r.than + 0.8)];
  const T = he(tam, g); // (ra trước, xuống bụng)
  const nguc = T(sd.dai, 0);
  nguc[1] = Math.min(nguc[1], sd.dat - sd.r.nguc + 0.8);
  const gc = sd.co[1] + p.co_ + p.nghieng;
  const dau = [
    Math.min(sd.w - sd.r.so - sd.mo - 2.4, nguc[0] + Math.cos(gc) * (sd.co[0] + p.vuon)),
    Math.max(
      sd.r.so + (sd.maoCao ?? 2),
      Math.min(nguc[1] - Math.sin(gc) * (sd.co[0] + p.vuon), sd.dat - sd.r.so + 0.4),
    ),
  ];
  const chan = p.chan.map((f, i) => {
    const goc = T(-sd.dai * 0.1 + (i ? 1.4 : 0), sd.r.than * 0.5);
    goc[1] = Math.min(goc[1], sd.dat - 2);
    const ban = [sd.chanX[i] + f.x, sd.dat - f.y - i * 0.6];
    const gap = khop(...goc, ...ban, ...sd.dui, 1);
    gap[1] = Math.min(gap[1], sd.dat - 0.8);
    return { goc, gap, ban, cham: f.cham };
  });
  return {
    p,
    T,
    g,
    tam,
    nguc,
    dau,
    gocDau: p.dau + p.co_ * 0.4 + p.nghieng * 0.4,
    chan: [...chan, ...chan],
  };
}

/** Cánh: `n` lông toả quạt từ vai. `loai.canh` = { n, dai: [ngắn, dài], day, buoc }; móc `loai.long(v, tu, den, i, toi)` thay kiểu lông. */
function veCanh(v, L, x, xa) {
  const { n, dai, day, buoc } = L.canh;
  const { p, T, g } = x;
  const sd = L.soDo;
  const S = T(sd.dai * 0.45 + (xa ? 1.4 : 0), -sd.r.than * 0.42);
  const toi = xa ? 0.24 : 0;
  for (let i = n - 1; i >= 0; i--) {
    // lông 0 = ngoài cùng (cao nhất khi giơ), lông sau thấp dần và ngắn dần
    const h = PI + g - p.canh * (xa ? 0.9 : 1) - (xa ? 0.12 : 0) + i * (0.07 + buoc * p.xoe);
    const l = lerp(dai[1], dai[0], i / (n - 1));
    const den = [S[0] + Math.cos(h) * l, S[1] - Math.sin(h) * l];
    // không ra khỏi khung: rút ngắn theo đúng hướng lông
    let m = 1;
    for (const [a, b, lo, hi] of [
      [S[0], den[0], 3, v.w - 4],
      [S[1], den[1], 3, sd.dat - 0.6],
    ])
      if (b < lo) m = Math.min(m, (a - lo) / (a - b));
      else if (b > hi) m = Math.min(m, Math.max(0.2, (hi - a) / (b - a)));
    den[0] = S[0] + (den[0] - S[0]) * m;
    den[1] = Math.min(sd.dat - 0.4, S[1] + (den[1] - S[1]) * m);
    if (L.long) L.long(v, S, den, i, toi);
    else
      lopNho(
        v,
        [[S[0], S[1], day, ...den, day * 0.5]],
        (a, b, s) => {
          const q = Math.hypot(a - S[0], b - S[1]) / l;
          return tong(L.R, s * 0.8 - toi + (q > 0.7 ? -0.16 : q > 0.45 ? 0.1 : 0));
        },
        { dam: 0.4, day: 1.8, dinh: 0.3 },
      );
  }
  // bả vai phủ lông tơ che gốc lông cánh
  lopNho(
    v,
    [[...S, day * 1.35, ...T(-sd.dai * 0.1, -sd.r.than * 0.3 - p.canh * 1.4), day]],
    (a, b, s) => tong(L.R, s * 0.86 - toi),
    { dam: 0.3, day: 2.4, dinh: 0.4 },
  );
}
function veChan(v, L, c, toi) {
  const [d0, d1] = L.mauChan;
  lopNho(
    v,
    [[...c.goc, L.soDo.r.dui, ...c.gap, L.soDo.r.dui * 0.5]],
    (a, b, s) => tong(L.R, s * 0.8 - toi),
    { dam: 0.3, day: 2 },
  );
  const m = toi ? d0 : d1;
  for (const d of [0, 1])
    v.net(
      [
        [c.gap[0] + d, c.gap[1]],
        [c.ban[0] + d, c.ban[1]],
      ],
      d ? d0 : m,
    );
  // ba ngón trước, một ngón sau; nhấc chân thì ngón cụp
  const y = c.ban[1];
  for (let i = -2; i <= 3; i++)
    v.px(c.ban[0] + i, c.cham ? y : y + (Math.abs(i) > 1 ? 1 : 0), i === 3 || i === -2 ? d0 : m);
}

/**
 * Vẽ một khung. `L` = loài: `w`, `h`, `soDo`, `R` lông (6 tông), `bung` (màu bụng, 4 tông), `mo` [tối, sáng], `mauChan` [tối, sáng], `mat`, `vien`, `canh`,
 * móc `duoi`, `long`, `mauThan(u, w, s)`, `trenDau(v, x, D, r)`, `truocVien`, `sau`.
 */
export function veChim(L, id, k0) {
  const k = k0 % soKhungChim(id);
  const sd = L.soDo;
  const v = new Tranh(L.w, L.h);
  const x = xuongChim(id, k, sd);
  const { p, T, tam, nguc, dau, chan } = x;
  const { r } = sd;
  veCanh(v, L, x, true);
  // đuôi: ba lông xoè từ mông
  const M = T(-sd.dai * 0.8, 0);
  for (const i of [2, 0, 1]) {
    const h = PI + x.g + sd.duoi[1] - p.duoi + (i - 1) * 0.22;
    const l = sd.duoi[0] * (i === 1 ? 1 : 0.82);
    lopNho(
      v,
      [
        [
          ...M,
          r.than * 0.42,
          Math.max(3.4, M[0] + Math.cos(h) * l),
          Math.max(3, Math.min(sd.dat - 1, M[1] - Math.sin(h) * l)),
          1,
        ],
      ],
      (a, b, s) => tong(L.R, s * 0.7 - (i === 1 ? 0 : 0.1)),
      { dam: 0.4, day: 2 },
    );
  }
  veChan(v, L, chan[1], 0.22);
  lopNho(
    v,
    [
      [...M, r.than * 0.6, ...tam, r.than + p.tho * 0.4],
      [...tam, r.than + p.tho * 0.4, ...nguc, r.nguc + Math.min(0, p.tho) * 0.3],
    ],
    (a, b, s) => {
      const c = Math.cos(x.g);
      const q = Math.sin(x.g);
      const [dx, dy] = [a + 0.5 - tam[0], b + 0.5 - tam[1]];
      const u = dx * c - dy * q;
      const w = dx * q + dy * c;
      const rieng = L.mauThan?.(u, w, s);
      if (rieng != null) return rieng;
      return w > r.than * 0.12 + Math.sin(u * 1.7) * 0.5
        ? tong(L.bung, s * 0.95 + 0.06)
        : tong(L.R, s * 0.86);
    },
    { dinh: 0.8, day: 4 },
  );
  veChan(v, L, chan[0], 0);
  // cổ + sọ + mỏ
  const D = he(dau, x.gocDau);
  const mo = p.mo * 0.5;
  const mep = r.so * 0.62;
  const [c0, c1] = L.mo;
  v.da(
    [
      D(mep, r.so * 0.1),
      D(mep + sd.mo * 0.8 * Math.cos(mo), r.so * 0.3 + sd.mo * 0.8 * Math.sin(mo)),
      D(mep - 0.6, r.so * 0.8),
    ],
    c0,
  );
  lopNho(
    v,
    [
      [...nguc, r.co * 1.25, ...dau, r.co],
      [...dau, r.so],
    ],
    (a, b, s) => tong(L.mauCo ?? L.R, s * 0.9 + 0.03),
    { dinh: 0.6, day: 3 },
  );
  const [m0, m1] = [-mo * 0.4, r.so * 0.1];
  v.da(
    [
      D(mep - 0.8, -r.so * 0.42),
      D(mep + sd.mo * 0.7, -r.so * 0.3 + m0 * sd.mo),
      D(mep + sd.mo, m1 + (sd.quap ?? 0) + m0 * sd.mo),
      D(mep + sd.mo * 0.62, m1 + m0 * sd.mo * 0.6),
      D(mep - 0.6, r.so * 0.34),
    ],
    (a, b) => (b < D(mep, -r.so * 0.06)[1] ? c1 : c0),
  );
  L.trenDau?.(v, x, D, r.so);
  veCanh(v, L, x, false);
  L.truocVien?.(v, x, D, k, id);
  v.vien(L.vien, { sang: 0.74, khuat: 0.92 });
  // mắt
  const [ex, ey] = D(r.so * 0.3, -r.so * 0.16).map(Math.floor);
  if (p.mat) {
    v.px(ex, ey, L.mat);
    v.px(ex + 1, ey, 0x0c0a10);
    v.px(ex, ey - 1, L.vien);
    v.px(ex + 1, ey - 1, L.vien);
    v.px(ex - 1, ey - 1, L.vien);
  } else for (const i of [-1, 0, 1]) v.px(ex + i, ey, L.vien);
  L.sau?.(v, x, D, k, id);
  const xs = [tam[0], ...chan.filter((c) => c.cham).map((c) => c.ban[0])];
  v.bong(
    (Math.min(...xs) + Math.max(...xs)) / 2,
    sd.dat + 1,
    id === "chet" && k > 2 ? L.w * 0.4 : sd.dai + 4,
    1.8,
    76,
  );
  return v.s;
}
/** Lông vũ rụng: `n` sợi bay quanh (cx, cy), pha `q` 0..1. */
export function longRung(v, [cx, cy], n, q, mau, dat, tamR = 12) {
  for (let i = 0; i < n; i++) {
    const g = (i / n) * 2 * PI + 0.4;
    const [a, b] = [
      cx + Math.cos(g) * tamR * (0.5 + q * 0.6),
      cy + Math.sin(g) * tamR * 0.6 * (0.5 + q * 0.5) + q * 5,
    ];
    const n1 = i % 2 ? 1 : -1;
    for (const [j, c] of [
      [-1, mau[0]],
      [0, mau[1]],
      [1, mau[2]],
    ])
      if (a + j > 1 && a + j < v.w - 2 && b > 2 && b < dat) v.phu(a + j, b + j * n1 * 0.6, c, 0.92);
  }
}
