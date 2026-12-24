// Nịch Hồn (Q-26), 50x46: hồn chết đuối không lên được bờ: nửa thân quấn áo liệm rách sũng nước chồm khỏi vũng, mặt trắng bệch, tóc rong dài che nửa mặt, hai tay dài lê đất.
// Không có chân: đi bằng cách CHỐNG TAY kéo cả vũng nước theo. Đánh: gồng thấp rồi vươn cả hai tay vồ tới. Động tác riêng: BÀN TAY MÉP NƯỚC, ba bàn tay lạ thò lên quanh vũng.
import { bam, tong, Tranh } from "../so-sanh-opus-56/net.mjs";
import { he, lop } from "./bon-chan.mjs";
import { haiTay, xuongVien } from "./xuong-vien.mjs";
import { soKhung, theMoi, veDai, vetCao } from "./xuong-nguoi.mjs";
import { veVung } from "./nuoc.mjs";

const W = 50;
const H = 46;
const DAT = 40;
const DA = [0x4a4a6a, 0x76789a, 0xa4a8c4, 0xccd0e2, 0xe8ecf6, 0xffffff];
const VAI = [0x1e2438, 0x323c56, 0x4a5876, 0x687a98, 0x90a2ba, 0xb8c6d6]; // áo liệm bạc màu
const TOC = [0x0c2228, 0x163c40, 0x24585a, 0x3a7c78, 0x62a69c];
const NUOC = [0x1c4c60, 0x3c8494, 0x7cc4cc, 0xd8f8f8];
const PI = Math.PI;
const bamTay = (a, b) => [
  { x: a[0], y: a[1], cham: a[1] === 0 },
  { x: b[0], y: b[1], cham: b[1] === 0 },
];
const SO_DO = {
  rong: W,
  dat: DAT,
  hong: [16, 36],
  than: 0.98,
  dai: 12,
  co: [7, 0.16],
  dui: [3, 3],
  tay: [9, 9.4],
  chanX: [14, 18],
  tayX: [35, 31],
  phaTay: [0, 0.5],
  r: { hong: 4.8, bung: 4, vai: 4.4, so: 5.4, tay: 1.7, chan: 1 },
  saiDi: 8,
  saiChay: 12,
  truDi: 0.62,
  truChay: 0.5,
  nhac: 5,
  dong: {
    di: (k, t, p) => ({
      than: 0.05 * Math.cos(t * 4 * PI),
      y: 0,
      x: 0.8 * Math.cos(t * 4 * PI),
      chan: p.tay,
      dau: 0.08 * Math.sin(t * 4 * PI),
    }),
    chay: (k, t, p) => ({
      than: -0.3 + 0.14 * Math.cos(t * 2 * PI),
      dau: 0.3,
      ham: 0.5,
      y: 0,
      x: -1 + Math.cos(t * 2 * PI),
      chan: p.tay,
    }),
    danh: (k) =>
      [
        { x: -1, than: -0.1, dau: -0.06, tay: bamTay([-2, 0], [-2, 0]) },
        { x: -3, than: -0.34, dau: 0.26, ham: 0.3, tay: bamTay([-6, 0], [-7, 0]) },
        { x: -2, than: 0.5, dau: 0.1, ham: 0.8, tay: haiTay([3, -15], [8, -12]) },
        { x: -1.6, than: -0.4, dau: 0.34, ham: 1, tay: haiTay([17, 1], [17, -5]) },
        { x: -1.4, than: -0.5, dau: 0.2, ham: 0.7, tay: haiTay([15, 8], [16, 4]) },
        { x: 0, than: -0.16, dau: 0.04, ham: 0.2, tay: bamTay([0, 0], [1, 0]) },
      ][k],
    trung: (k) =>
      [
        { x: -1.6, than: 0.6, dau: 0.4, ham: 1, mat: 0, tay: haiTay([11, -9], [12, -4]) },
        { x: -2.4, than: 0.36, dau: -0.3, ham: 0.4, mat: 0, tay: haiTay([10, 4], [11, 7]) },
        { x: -1, than: 0.1, dau: -0.14, ham: 0.1, tay: bamTay([-2, 0], [-1, 0]) },
      ][k],
    chet: (k) =>
      [
        { x: -0.6, than: 0.46, dau: 0.5, ham: 1, mat: 0, tay: haiTay([10, -13], [14, -9]) },
        { x: -1, than: 0.2, dau: 0.1, ham: 0.7, mat: 0, tay: haiTay([14, -8], [15, 2]) },
        { x: -1, than: -0.4, dau: -0.1, ham: 0.5, mat: 0, tay: haiTay([16, 2], [16, 6]) },
        { x: -2, than: -0.8, dau: -0.2, ham: 0.4, mat: 0, tay: haiTay([15, 7], [16, 5]) },
        { x: -2.8, than: -0.98, dau: -0.3, ham: 0.2, mat: 0, tay: haiTay([15, 6], [17, 4]) },
        { x: -3.4, than: -1.04, dau: -0.4, ham: 0.1, mat: 0, tay: haiTay([14, 6], [17, 5]) },
      ][k],
    rieng: (k) => {
      const n = [0.25, 0.65, 1, 0.9, 0.5, 0.15][k];
      return {
        than: 0.34 * n,
        dau: 0.3 * n,
        ham: n * 0.8,
        tay: haiTay([10 + 2 * n, 9 - 13 * n], [12 - 14 * n, 8 - 14 * n]),
        goi: n,
      };
    },
  },
};

/** Cánh tay: ống áo liệm rách tới khuỷu, cẳng tay gầy trắng bệch, bàn tay xoè ba ngón dài. */
function veTay(v, c, toi) {
  v.khoi(
    [
      [...c.goc, 2, ...c.gap, 1.35],
      [...c.gap, 1.5, ...c.ban, 1.25],
    ],
    (x, y, s) => tong(DA, s * 0.92 - toi),
    { dinh: 0.35, day: 2 },
  );
  const m = [c.goc[0] + (c.gap[0] - c.goc[0]) * 0.9, c.goc[1] + (c.gap[1] - c.goc[1]) * 0.9];
  v.khoi([[...c.goc, 2.5, ...m, 2.7]], (x, y, s) => tong(VAI, s * 0.95 - toi), {
    dinh: 0.35,
    day: 2.6,
  });
  const bamDat = c.ban[1] > DAT - 3.4;
  const g = bamDat ? 0.12 : Math.atan2(c.ban[1] - c.gap[1], c.ban[0] - c.gap[0]);
  v.khoi([[...c.ban, 1.7]], (x, y, s) => tong(DA, s - toi), { dinh: 0.3, day: 1.6 });
  for (const h of bamDat ? [-0.24, 0.16] : [-0.6, 0, 0.6])
    for (let j = 1; j <= 3; j++) {
      const [a, b] = [c.ban[0] + Math.cos(g + h) * (j + 1), c.ban[1] + Math.sin(g + h) * (j + 1)];
      if (a > 1 && b > 1 && a < W - 2 && b <= DAT) v.px(a, b, j === 3 ? DA[1] : DA[toi ? 2 : 4]);
    }
}

function ve(id, k0) {
  const n = soKhung(id);
  const k = k0 % n;
  const t = k / n;
  const v = new Tranh(W, H);
  const x = xuongVien(id, k, SO_DO);
  const { p, hong, vai, chan } = x;
  const chet = id === "chet" ? k : 0;
  const r = SO_DO.r;
  lop(v, (q) => veTay(q, chan[2], 0.24));
  // thân: áo liệm quấn chéo từng dải, gấu loe ra thành nước ở chỗ chạm vũng
  lop(v, (q) =>
    q.khoi(
      [
        [...hong, r.hong, ...x.T(-1, 0), r.bung - 0.7],
        [...x.T(-1, 0), r.bung - 0.7 + p.tho * 0.3, ...vai, r.vai],
      ],
      (a, b, s) => {
        const g = Math.atan2(hong[1] - vai[1], vai[0] - hong[0]);
        const [dx, dy] = [a + 0.5 - vai[0], b + 0.5 - vai[1]];
        const u = dx * Math.cos(g) - dy * Math.sin(g);
        const w = dx * Math.sin(g) + dy * Math.cos(g);
        const dai = (((u * 0.9 + w * 0.55) % 3.4) + 3.4) % 3.4; // mép dải vải quấn chéo
        if (bam(Math.round(u / 2), Math.round(w / 2), 11) > 0.93) return VAI[0]; // lỗ thủng
        return tong(VAI, s * 0.95 - (dai < 0.9 ? 0.24 : 0) + 0.02);
      },
      { dinh: 0.7, day: 3.6 },
    ),
  );
  // tóc sau gáy: hai lọn dài rủ dọc lưng, chạy thì bay ngược
  const D = he(x.dau, x.gocDau);
  const gio = { chay: 0.95, di: 0.3, danh: [0.1, 0.2, -0.2, 0.9, 0.6, 0.2][k] }[id] ?? 0;
  const lac = Math.sin(t * 2 * PI) * 0.16;
  const h0 = PI * (0.86 + 0.1 * gio);
  for (const [i, dai] of [
    [0, [5, 5, 5, 4]],
    [1, [4, 5, 4, 3]],
  ])
    veDai(
      v,
      D(-r.so * 0.5, -r.so * 0.3 + i * 2.6),
      dai,
      h0 + lac,
      PI * (0.56 + 0.4 * gio) - lac + i * 0.2,
      [2.3 - i * 0.3, 0.9],
      TOC,
      DAT,
    );
  // sọ hẹp cằm dài, hốc mắt sâu
  const ha = p.ham * 2.6;
  lop(v, (q) =>
    q.khoi(
      [
        [...D(0, -0.6), r.so],
        [...D(1.8, 3 + ha * 0.6), 2.9],
      ],
      (a, b, s) => tong(DA, s * 0.9 + 0.08),
      { dinh: 0.5, day: 3.6 },
    ),
  );
  // tóc trùm đỉnh đầu, một lọn rủ trước mặt
  lop(
    v,
    (q) =>
      q.khoi(
        [
          [...D(-2.4, -3.4), 3.2, ...D(0.8, -4.8), 1.7],
          [...D(-3.8, 0), 2.6],
        ],
        (a, b, s) => tong(TOC, s * 0.9 + Math.sin(a * 1.7) * 0.07),
        { dinh: 0.4, day: 2.8 },
      ),
    { dam: 0.3 },
  );
  veDai(v, D(-1.6, -1), [3, 3.4, 3], PI * 0.5, PI * (0.56 + gio * 0.3), [1.1, 0.7], TOC, DAT, 0.2);
  lop(v, (q) => veTay(q, chan[0], 0));
  v.vien(0x141830, { sang: 0.72, khuat: 0.9 });

  // mặt: hốc mắt đen có đốm lam, miệng há dài
  const cham = (a, b, c) => v.px(...D(a, b).map(Math.floor), c);
  for (const [a, w] of [
    [0.6, 1],
    [4, 1],
  ]) {
    for (let i = 0; i <= w; i++) for (const j of [-0.6, 0.5]) cham(a + i, j, 0x181430);
    if (p.mat) cham(a + 0.6, 0.4, id === "danh" || p.goi > 0.4 ? 0xffffff : NUOC[2]);
  }
  for (let j = 0; j <= 0.4 + ha; j += 0.8) for (const a of [2, 3, 3.8]) cham(a, 3.2 + j, 0x181430);

  // vũng nước ôm chân thân
  const cx = hong[0] + 1.6;
  const rong = chet > 2 ? 17 : 12.4 + (p.goi ?? 0) * 5 + (id === "chay" ? 1.6 : 0);
  veVung(v, Math.max(rong + 2, cx), DAT, rong, 2.5, NUOC, t, chet > 2 ? 0.4 : 0.7);
  if (id === "chay" || id === "di")
    for (let i = 0; i < (id === "chay" ? 7 : 3); i++) {
      const q = (t + i / 7) % 1;
      const a = cx - 6 - q * 9 + bam(i, 3) * 6;
      if (a > 2) v.phu(a, DAT - 1 - Math.sin(q * PI) * (3 + bam(i, 5) * 5), NUOC[2 + (i & 1)], 0.8);
    }
  if (p.goi)
    // ba bàn tay thò lên khỏi nước
    for (const [i, [a, cao]] of [
      [5.5, 8],
      [27, 11],
      [36, 7.4],
    ].entries()) {
      const c = Math.max(0, cao * Math.min(1, p.goi * 1.15 - i * 0.08));
      const ng = Math.sin((t + i * 0.33) * 2 * PI) * 1.4;
      if (c < 2) continue;
      for (let j = 0; j < c; j++)
        for (const e of [0, 1]) {
          const [m, y] = [Math.round(a + (ng * j) / c) + e, DAT - Math.round(j)];
          if (!v.dac(m, y)) v.s.set(m, y, DA[e ? 2 : 4], 250);
        }
      for (const [e, f] of [
        [-1, 1],
        [0, 2.4],
        [1, 2.8],
        [2, 1.6],
      ])
        for (let j = 0; j < f; j++) {
          const [m, y] = [Math.round(a + ng) + e, DAT - Math.round(c) - Math.round(j)];
          if (!v.dac(m, y)) v.s.set(m, y, DA[e < 1 ? 4 : 3], 250);
        }
      veVung(v, a + 0.5, DAT + 0.4, 4, 1.4, NUOC, t + i / 3, 0.7);
    }
  if (id === "danh" && k === 3) vetCao(v, [30, 28], 16, -0.9, 0.5, [NUOC[1], NUOC[3]], 3.4);
  // giọt nước rỏ từ tay và cằm
  if (id === "tho" || id === "trung" || (id === "danh" && k === 2))
    for (const [i, q] of [chan[0].gap, D(3, 6)].entries()) {
      const y = q[1] + 2 + ((t + i * 0.5) % 1) * 9;
      if (y < DAT) v.phu(q[0], y, NUOC[3], 0.9);
    }
  v.bong(cx + 6, DAT + 1, 15, 1.8, 60);
  return v.s;
}

export const NICH_HON = {
  ma: "Q-26",
  the: theMoi("Q-26", "Nịch Hồn", W, H),
  w: W,
  h: H,
  rieng: "Bàn tay mép nước",
  chu_thich:
    "Nịch Hồn 50x46, 39 khung: chồm khỏi vũng nước, chống tay lê đi, bò nhanh, gồng rồi vồ hai tay, trúng đòn, chết úp mặt xuống vũng, gọi ba bàn tay thò lên từ nước; tóc rong dài che mặt",
  ngay: "2026-12-24",
  soDo: SO_DO,
  // không có chân: hai bàn chân của khung xương chép nhịp hai bàn tay chống đất
  xuong: (id, k) => xuongVien(id, k, SO_DO),
  ve,
};
