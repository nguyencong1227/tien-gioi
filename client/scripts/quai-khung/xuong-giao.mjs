// Khung xương GIAO (Q-25, 29, 30, 44, #2654): thân dài như rắn trên bốn chân ngắn. Hông, vai, chân, đầu lấy từ xương bốn chân của `bon-chan.mjs` (nên chân không trượt),
// sống lưng là MỘT đường cong liền từ chót đuôi qua hông, lưng, vai, cổ chữ S tới gáy, tô bằng `toThan` của họ rắn. Đầu có sừng / râu / vây gắn qua móc; mỗi loài vẽ riêng.
import { tong } from "../so-sanh-opus-56/net.mjs";
import { he, lop, xuong } from "./bon-chan.mjs";
import { DONG_TAC, lerp } from "./dong-tac.mjs";
import { hamDuoi } from "./xuong-ran.mjs";

const PI = Math.PI;
/** Điểm Catmull-Rom giữa b và c. */
const noi = (a, b, c, d, t) =>
  0.5 *
  (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);

/**
 * `sd` = số đo của `bon-chan.mjs` cộng: `rong` bề ngang khung, `duoi` = { dai: [độ dài từng đốt], goc (radian, dương = vểnh lên), cong (góc thêm mỗi đốt), song (biên độ uốn) },
 * `r` = { chot, hong, bung, vai, co } bán kính, `uon` = biên độ lưng uốn lúc đi, `coCong` = độ cong chữ S của cổ.
 * Trả thêm `diem` cho `toThan` / `chanGai`.
 */
export function xuongGiao(id, k0, sd) {
  const n = DONG_TAC.find((d) => d.id === id).khung;
  const k = k0 % n;
  const t = k / n;
  const x = xuong(id, k, sd);
  const { p, hong, vai, lung, dau } = x;
  const lap = id === "tho" || id === "di" || id === "chay";
  const xep = p.nam ?? 0; // 1 = nằm bẹp
  const r = sd.r;
  const san = (q, b) => Math.min(q, sd.dat - b);
  // đuôi: từng đốt quay thêm một góc, sóng chạy từ hông ra chót
  const duoi = [];
  let [a, b] = hong;
  let g = PI + lerp(sd.duoi.goc + p.duoi, -0.5, xep);
  sd.duoi.dai.forEach((l, i) => {
    const q = (i + 1) / sd.duoi.dai.length;
    const song = lap ? Math.sin((t - q * 0.7) * 2 * PI) : Math.sin(k * 0.9 - q * 3) * 0.6;
    g += lerp(sd.duoi.cong, 0, xep) + (sd.duoi.song * song * (1 - xep) + p.duoiCong * 0.06) * 0.7;
    const rr = lerp(r.hong * 0.9, r.chot, q ** 0.8);
    a = Math.max(rr + 2.4, a + Math.cos(g) * l);
    b = Math.max(rr + 2.4, san(b + Math.sin(g) * l, rr));
    duoi.unshift([a, b, rr]);
  });
  const uon = id === "di" || id === "chay" ? sd.uon * Math.sin(2 * PI * (t + 0.1)) : 0;
  const L = Math.hypot(dau[0] - vai[0], dau[1] - vai[1]);
  const vao = x.gocDau * 0.6; // hướng gáy chui vào sọ
  const c1 = [vai[0] + L * 0.42 * sd.coCong, vai[1] - L * 0.12];
  const c2 = [dau[0] - Math.cos(vao) * L * 0.42 * sd.coCong, dau[1] + Math.sin(vao) * L * 0.3 + 1];
  const nut = [
    ...duoi,
    [hong[0], hong[1], r.hong],
    [lung[0], lung[1] + uon, r.bung + p.tho * 0.4],
    [vai[0], vai[1], r.vai],
    [lerp(vai[0], c1[0], 0.6), lerp(vai[1], c1[1], 0.8) - L * 0.12, lerp(r.vai, r.co, 0.6)],
    [lerp(c1[0], c2[0], 0.6), lerp(c1[1], c2[1], 0.62), r.co],
    [dau[0], dau[1], r.co * 0.94],
  ].map(([m, o, rr]) => [m, san(o, rr), rr]);
  const diem = [];
  const B = 9;
  for (let i = 0; i + 1 < nut.length; i++) {
    const [q0, q1, q2, q3] = [
      nut[Math.max(0, i - 1)],
      nut[i],
      nut[i + 1],
      nut[Math.min(nut.length - 1, i + 2)],
    ];
    for (let j = 0; j < B; j++) {
      const f = j / B;
      const rr = lerp(q1[2], q2[2], f);
      diem.push({
        x: noi(q0[0], q1[0], q2[0], q3[0], f),
        y: san(noi(q0[1], q1[1], q2[1], q3[1], f), rr),
        r: rr,
        s: (i + f) / (nut.length - 1),
        z: i + f,
        dat: false,
      });
    }
  }
  let dai = 0;
  diem.forEach((q, i) => {
    const m = diem[Math.max(0, i - 1)];
    const o = diem[Math.min(diem.length - 1, i + 1)];
    dai += Math.hypot(q.x - m.x, q.y - m.y);
    q.dai = dai;
    const l = Math.hypot(o.x - m.x, o.y - m.y) || 1;
    q.t = [(o.x - m.x) / l, (o.y - m.y) / l];
  });
  const sHong = duoi.length / (nut.length - 1);
  return { ...x, t, k, diem, sHong, sVai: sHong + 2 / (nut.length - 1), chot: duoi[0] };
}

/** Chân ngắn kiểu rồng: đùi nở, ống thon, bàn xoè ba vuốt; `toi` làm tối chi ở xa. */
export function veChanGiao(v, c, { R, vuot, r, truoc, toi = 0 }) {
  lop(
    v,
    (t) => {
      t.khoi(
        [
          [...c.goc, r * (truoc ? 1.1 : 1.35), ...c.gap, r * 0.78],
          [...c.gap, r * 0.78, ...c.co, r * 0.62],
          [...c.co, r * 0.64, c.ban[0] + 0.8, c.ban[1] - 1.1, r * 0.66],
        ],
        (a, b, s) => tong(R, s * 0.9 - toi + 0.02),
        { dinh: 0.45, day: 2.8 },
      );
      for (const j of [-0.4, 1.2, 2.8]) {
        const [a, b] = [c.ban[0] + j, c.ban[1] - (j > 2 ? 0.6 : 0)];
        t.px(a, b, vuot[toi ? 0 : 1]);
        t.px(a + 1, b, vuot[toi ? 0 : 2]);
      }
    },
    { dam: toi ? 0.3 : 0.5 },
  );
}

/**
 * Đầu giao quay phải: sọ, mõm dài có u mũi, hàm dưới mở theo `p.ham`, mày xương. `u` = cỡ đầu (bán kính sọ).
 * `o` = { R, BUNG, u, mom: độ dài mõm (1 = thường), sau(v, D): vẽ SAU sọ (sừng xa, bờm), truoc(v, D): vẽ trước sọ (sừng gần) }.
 */
export function veDauGiao(v, x, o) {
  const { p } = x;
  const { R, BUNG, u } = o;
  const m = o.mom ?? 1; // độ dài mõm
  const D = he(x.dau, x.gocDau);
  const H = hamDuoi(D, -0.2 * u, 0.5 * u, p.ham * 0.6);
  o.sau?.(v, D);
  lop(
    v,
    (t) => {
      if (p.ham > 0.2) {
        t.da(
          [D(0, 0.2 * u), D(2.2 * u * m, 0.4 * u), H(1.9 * u * m, 0.7 * u), H(0, 0.9 * u)],
          0x4a1030,
        );
        t.da([D(0.3 * u, 0.6 * u), H(1.5 * u * m, 0.6 * u), H(0.3 * u, 0.8 * u)], 0xb04668);
      }
      t.khoi(
        [[...H(0, 0.72 * u), 0.46 * u, ...H(1.8 * u * m, 0.78 * u), 0.3 * u]],
        (a, b, s) => tong(BUNG, s * 0.8 + 0.1),
        {
          dinh: 0.35,
          day: 2,
        },
      );
      t.khoi(
        [
          [...D(-0.35 * u, -0.1 * u), u],
          [...D(0.2 * u, 0), 0.86 * u, ...D(1.9 * u * m, 0.26 * u), 0.5 * u],
          [...D(2.1 * u * m, 0), 0.46 * u],
        ],
        (a, b, s) => tong(R, s * 0.92 + 0.06),
        { dinh: 0.5, day: 3.6 },
      );
    },
    { dam: 0.45 },
  );
  // mày xương
  v.net([D(0, -0.62 * u), D(1.1 * u, -0.42 * u)], R[R.length - 1]);
  v.net([D(0.1 * u, -0.42 * u), D(1.1 * u, -0.24 * u)], R[1]);
  o.truoc?.(v, D);
  return D;
}
/** Mắt, mũi, răng, râu: vẽ SAU viền. `mat` = [quầng, sáng]; `rau` = { mau, dai } sợi râu lượn từ mũi ra sau. */
export function veMatGiao(v, x, D, { R, u, mom = 1, mat, rau, dat }) {
  const { p } = x;
  const cham = (a, b, c) => {
    const q = D(a, b).map(Math.floor);
    if (q[1] <= dat) v.px(q[0], q[1], c);
  };
  if (p.mat) {
    cham(0.5 * u, -0.2 * u, mat[1]);
    cham(0.5 * u + 1, -0.2 * u, mat[2] ?? 0x101018);
    cham(0.5 * u, -0.2 * u + 1, mat[0]);
  } else for (const a of [0, 1, 2]) cham(0.35 * u + a, -0.05 * u, R[0]);
  cham(2.3 * u * mom, -0.1 * u, R[0]);
  if (p.ham > 0.25)
    for (const [a, d] of [
      [2.1, 2],
      [1.4, 1],
    ])
      for (let i = 0; i < d; i++) cham(a * u * mom, 0.66 * u + i, 0xfdfbe8);
  if (rau)
    for (const [i, h] of [0.5, 1.1].entries()) {
      let [a, b] = D(2.2 * u * mom, 0.3 * u);
      for (let j = 0; j < rau.dai * 2; j++) {
        const q = j / (rau.dai * 2);
        const g =
          lerp(h, PI - 0.5, Math.min(1, q * 1.5)) +
          Math.sin((x.t + i * 0.4) * 2 * PI + q * 5) * 0.5;
        a += Math.cos(g) * 0.5;
        b += Math.sin(g) * 0.5;
        if (a > 1.5 && a < v.w - 2 && b <= dat && b > 1) v.px(a, b, rau.mau[i]);
      }
    }
}
/** Bóng đổ dưới bốn chân và đoạn thân chạm đất. */
export function bongGiao(v, x, dat, them = 5) {
  const xs = [
    ...x.chan.filter((c) => c.cham).map((c) => c.ban[0]),
    ...x.diem.filter((q) => q.y + q.r > dat - 2).map((q) => q.x),
  ];
  const [a, b] = [Math.min(...xs), Math.max(...xs)];
  v.bong((a + b) / 2 + 1, dat + 1, Math.min((b - a) / 2 + them, v.w / 2 - 1), 2.3, 78);
}
