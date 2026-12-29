// Phúc Hải Giao (HG-04), 138x100: TRÙM Cao nguyên Gọi Triều ở Hàn Giao Lĩnh (#3434), CHỜ DUYỆT, chưa vào game; mã và số đo còn chờ bảng #3425.
// Giao khổng lồ KHÔNG chân, KHÔNG sừng: thân lục ngọc xám nhô thành từng khúc như sóng, vây BUỒM hổ phách dựng dọc lưng, vây má xoè, râu trê, hàm rộng. Chỗ nó nằm đất đóng băng thành hình vảy.
// Đánh: dựng cổ rồi quật cả đầu xuống đất, băng vỡ toé. Động tác riêng: BĂNG LÂN PHONG HẢI, giương hết buồm, các tấm băng hình vảy trồi lên thành hàng hai phía. Chết: đổ dài, buồm xẹp.
import { bam, tong, Tranh } from "../so-sanh-opus-56/net.mjs";
import { lop } from "./bon-chan.mjs";
import { veDauGiao, veMatGiao } from "./xuong-giao.mjs";
import { theMoi } from "./xuong-nguoi.mjs";
import { bongRan, phaCua, toThan, xuongRan } from "./xuong-ran.mjs";

const W = 138;
const H = 100;
const DAT = 92;
const PI = Math.PI;
const THAN = [0x0c2224, 0x163a38, 0x24564e, 0x3a7668, 0x5c9a84, 0x90c0a4, 0xcce4c8];
const BUNG = [0x70746a, 0xa4a694, 0xd2d2b8, 0xf4f0da];
const BUOM = [0x4a2014, 0x823c1c, 0xbc6428, 0xe4964a, 0xf8c884];
const GAN = 0x3a1810;
const BANG = [0x3c7cb4, 0x78bce4, 0xc4ecfc, 0xffffff];
const VIEN = 0x060f12;
const U = 8.6;
const MOM = 1.02;

const SO_DO = {
  co_the: 2.6,
  dat: DAT,
  than: [16, 82],
  song: 42,
  bien: 11.5,
  dau: [100, 42],
  caoDau: 11.4,
  saiDi: 42,
  saiChay: 42,
  truDi: 1,
  truChay: 1,
  phanThan: 0.66,
  cuon: [60, 30, 10, 1],
  r: (s) => (s < 0.42 ? 1.8 + 8.8 * Math.sin((s / 0.42) * PI * 0.5) : 10.6 - (s - 0.42) * 4.4),
};

// độ lệch đầu chia cho `co_the` lúc tính, nên số ở đây nhỏ; `buom` = độ giương của vây lưng
const TU_THE = {
  tho: (k) => {
    const t = (k / 4) * 2 * PI;
    return {
      dau: [0.4 * Math.sin(t), -0.6 * Math.cos(t)],
      goc: 0.05 * Math.sin(t),
      phong: 0.5 - 0.5 * Math.cos(t),
      bien: 1 + 0.05 * Math.cos(t),
      duoi: 0.3 + 0.3 * Math.sin(t),
      buom: 1 + 0.06 * Math.sin(t),
      mat: k === 3 ? 0 : 1,
    };
  },
  danh: (k) =>
    [
      { dau: [-2, -1], goc: 0.14, cong: 1.2, buom: 1.05 },
      { dau: [-6, -5], goc: 0.44, cong: 1.5, ham: 0.5, bien: 1.15, buom: 1.2 },
      { dau: [-4.4, -6.4], goc: 0.3, cong: 1.3, ham: 1, bien: 1.2, buom: 1.25 },
      { dau: [2.4, 12], goc: -0.08, cong: 0.8, ham: 0.6, bien: 0.8, buom: 0.9, quat: 1 },
      { dau: [2.6, 13.8], goc: -0.1, cong: 0.8, ham: 0.4, bien: 0.8, buom: 0.86, quat: 2 },
      { dau: [0, 4], goc: 0, cong: 1, ham: 0.1, bien: 0.94, quat: 3 },
    ][k],
  trung: (k) =>
    [
      { dau: [-5, -2], goc: 0.6, cong: 1.4, ham: 0.9, mat: 0, bien: 1.2, buom: 0.7 },
      { dau: [-5, 2.6], goc: -0.12, cong: 1.6, ham: 0.4, mat: 0, bien: 1.2, buom: 0.6 },
      { dau: [-1.6, 1.2], goc: 0, cong: 1.1, buom: 0.86 },
    ][k],
  chet: (k) =>
    [
      { dau: [-3, -5], goc: 0.7, cong: 0.9, ham: 1, mat: 0, bien: 1.1, buom: 0.8 },
      { dau: [-4, 1], goc: 0.34, cong: 1.4, ham: 0.8, mat: 0, bien: 1.05, buom: 0.64 },
      { dau: [0.6, 9], goc: -0.16, cong: 1, ham: 0.6, mat: 0, bien: 0.86, buom: 0.46 },
      { dau: [2.4, 99], goc: 0.02, cong: 0.5, ham: 0.3, mat: 0, bien: 0.62, buom: 0.32, quat: 2 },
      { dau: [2.8, 99], goc: 0, cong: 0.4, ham: 0.36, mat: 0, bien: 0.42, buom: 0.24 },
      { dau: [2.8, 99], goc: 0, cong: 0.4, ham: 0.24, mat: 0, bien: 0.32, buom: 0.2 },
    ][k],
  rieng: (k) =>
    [
      { dau: [-2, 3], goc: -0.2, cong: 1.3, bien: 0.9, buom: 0.7, van: 1 },
      { dau: [-3, -1], goc: 0.14, cong: 1.3, ham: 0.4, bien: 1.1, buom: 1.16, van: 2 },
      { dau: [-3, -5], goc: 0.36, cong: 1.2, ham: 1, bien: 1.2, buom: 1.4, van: 3 },
      { dau: [-2.6, -5.6], goc: 0.4, cong: 1.2, ham: 1, bien: 1.24, buom: 1.5, van: 4 },
      { dau: [-1.6, -3], goc: 0.2, cong: 1.1, ham: 0.6, bien: 1.1, buom: 1.24, van: 5 },
      { dau: [-0.4, 0], goc: 0, ham: 0.1, buom: 1.05, van: 6 },
    ][k],
};
const xuong = (id, k) =>
  TU_THE[id]
    ? xuongRan("rieng", k, { ...SO_DO, rieng: () => ({ pha: 0.42, ...TU_THE[id](k % 6) }) }) // pha 0,42: khúc giữa lưng nhô cao, buồm lộ rõ
    : xuongRan(id, k, SO_DO);
const giu = ([a, b]) => [Math.max(2, Math.min(W - 3, a)), Math.max(2, Math.min(DAT, b))];
const trong = (a, b) => a > 1 && a < W - 2 && b > 1 && b <= DAT;

/** Vây buồm: màng hổ phách căng giữa các gai, mép khuyết giữa hai gai, gợn theo pha `t`. */
function buom(v, x, cao, t, nga) {
  const { diem } = x;
  const chan = [];
  for (const q of diem) {
    if (q.s < 0.14 || q.s > 0.93) continue;
    const e = (q.s - 0.14) / 0.79;
    // cao nhất giữa lưng, một đỉnh nữa ở gáy
    const h = (17 * Math.sin(PI * e) ** 0.8 + 7 * Math.exp(-(((e - 0.86) / 0.1) ** 2))) * cao;
    const u = [q.t[1], -q.t[0]]; // phía lưng
    if (u[0] > 0.45) continue; // cổ gập ngược: phía này là ngực, không có buồm
    const nghieng = 0.34 + 0.1 * Math.sin((t - e) * 2 * PI) + nga;
    chan.push({ q, h, u: [u[0] - q.t[0] * nghieng, u[1] - q.t[1] * nghieng] });
  }
  const BUOC = 7.4;
  lop(
    v,
    (s) => {
      const gan = []; // gân vẽ sau cùng bằng nét 1 điểm: chỗ lưng cong gân không xoè thành mảng
      let truoc = null;
      for (let i = 0; i + 1 < chan.length; i++) {
        const [a, b] = [chan[i], chan[i + 1]];
        for (let f = 0; f < 1; f += 0.05) {
          const g = (m, n) => m + (n - m) * f;
          const dai = g(a.q.dai, b.q.dai);
          const o = (((dai % BUOC) + BUOC) % BUOC) / BUOC;
          const h = g(a.h, b.h) * (1 - 0.3 * Math.sin(PI * o)) + g(a.q.r, b.q.r);
          const so = Math.floor(dai / BUOC);
          if (truoc !== null && so !== truoc) {
            const diemGan = (l) => [
              g(a.q.x, b.q.x) + g(a.u[0], b.u[0]) * l,
              g(a.q.y, b.q.y) + g(a.u[1], b.u[1]) * l,
            ];
            gan.push([giu(diemGan(0)), giu(diemGan(h * 0.9))]);
          }
          truoc = so;
          for (let l = 0; l < h; l += 0.4) {
            const [m, n] = [
              g(a.q.x, b.q.x) + g(a.u[0], b.u[0]) * l,
              g(a.q.y, b.q.y) + g(a.u[1], b.u[1]) * l,
            ];
            if (!trong(m, n)) continue;
            const p = l / h;
            s.px(
              m,
              n,
              l > h - 1.3 ? BUOM[4] : tong(BUOM, 0.2 + p * 0.66 - Math.abs(o - 0.5) * 0.16),
            );
          }
        }
      }
      for (const q of gan) s.net(q, BUOM[1]);
    },
    { dam: 0.3 },
  );
}

/** Quạt vây nhiều tia ở `o`, hướng `g`; dùng cho má và chót đuôi. */
function quat(v, o, g, l, xoe, n) {
  const tia = Array.from({ length: n }, (_, i) => {
    const e = (i / (n - 1)) * 2 - 1;
    const d = l * (1 - Math.abs(e) * 0.2);
    return giu([o[0] + Math.cos(g + e * xoe) * d, o[1] + Math.sin(g + e * xoe) * d]);
  });
  const mep = tia.flatMap((q, i) =>
    i + 1 < n
      ? [
          q,
          [
            ((q[0] + tia[i + 1][0]) / 2) * 0.86 + o[0] * 0.14,
            ((q[1] + tia[i + 1][1]) / 2) * 0.86 + o[1] * 0.14,
          ],
        ]
      : [q],
  );
  lop(
    v,
    (s) => {
      s.da([giu(o), ...mep], (a, b) =>
        tong(BUOM, 0.26 + (Math.hypot(a - o[0], b - o[1]) / l) * 0.6),
      );
      for (const q of tia) s.net([giu(o), q], GAN);
      for (const q of tia) s.px(q[0], q[1], BUOM[4]);
    },
    { dam: 0.4 },
  );
}

function ve(id, k) {
  const v = new Tranh(W, H);
  const x0 = xuong(id, k);
  const { p, diem } = x0;
  const t = phaCua(id, k);
  const x = { ...x0, gocDau: p.goc, t };
  const nam = id === "chet" && k > 2;
  const lay = Math.sin(t * 2 * PI);

  if (p.van) banLan(v, p.van, false);
  buom(v, x, p.buom ?? (id === "chay" ? 0.76 : 1), t, id === "chay" ? 0.3 : nam ? 0.8 : 0);
  // chót đuôi
  {
    const [q, q1] = [diem[1], diem[6]];
    quat(v, [q.x, q.y], Math.atan2(q.y - q1.y, q.x - q1.x) + lay * 0.08, nam ? 10 : 14, 0.8, 5);
  }
  toThan(v, x, ({ s, dai, bung, ngang, sang }) => {
    if (bung || ngang > 0.62)
      return tong(BUNG, sang * 0.86 + 0.12 - (Math.round(dai) % 5 === 0 ? 0.26 : 0));
    const hang = Math.floor((ngang + 1) * 2.8);
    const e = (((dai + (hang % 2) * 2.8) % 5.6) + 5.6) % 5.6;
    const o = Math.floor((dai + (hang % 2) * 2.8) / 5.6);
    // đường bên sáng chạy suốt thân, điểm vảy đồng
    if (Math.abs(ngang - 0.3) < 0.11 && Math.round(dai) % 6 < 4) return BUOM[3];
    if (bam(o, hang, 451) > 0.9 && e > 1 && s > 0.1) return THAN[5];
    return tong(THAN, sang * 0.94 + 0.02 - (e < 1.1 ? 0.18 : 0) - (ngang < -0.4 ? 0.06 : 0));
  });

  // đầu rộng, không sừng: vây má xoè, mào lưng thấp
  const D = veDauGiao(v, x, {
    R: THAN,
    BUNG,
    u: U,
    mom: MOM,
    sau: (_, D) => {
      const xoe = (p.buom ?? 1) > 1.1 ? 1 : nam ? 0.5 : 0.8;
      quat(v, D(-3, -3), PI + 0.7 - p.goc, 17 * (nam ? 0.7 : 1), xoe * 0.7, 5);
    },
    truoc: (_, D) =>
      quat(v, D(-4.4, 2.4), PI - 0.36 - p.goc + lay * 0.06, nam ? 9 : 14, nam ? 0.4 : 0.75, 5),
  });
  v.vien(VIEN, { sang: 0.76, khuat: 0.92 });
  veMatGiao(v, x, D, {
    R: THAN,
    u: U,
    mom: MOM,
    mat: [0xffb030, 0xfff0b0, 0x1c0c08],
    rau: { dai: nam ? 6 : 16, mau: [BUOM[4], BUOM[3]] },
    dat: DAT,
  });
  if (p.mat) {
    v.da([D(1.6, -3), D(6.8, -1.8), D(6, 1), D(2, 0.6)], 0xffb030);
    v.net([D(2.4, -1.6), D(3.8, -1.2)], 0xfff0b0);
    v.net([D(4.6, -1.8), D(4.4, 0.2)], 0x1c0c08);
    v.net([D(0.8, -3.6), D(7.2, -2.2)], THAN[0]);
  }
  // răng thưa dọc hàm trên
  for (const a of [0.7, 1.1, 1.5, 1.9]) {
    const [m, n] = D(a * U * MOM, 0.62 * U);
    if (n < DAT) v.px(m, n, 0xf8f4dc);
  }

  if (p.van) banLan(v, p.van, true);
  if (p.quat) vaDat(v, p.quat);
  // váng băng hình vảy dưới thân, loang theo nhịp
  for (let a = 4; a < W - 4; a++) {
    const o = ((a % 9) - 4) / 4.5;
    const n = Math.round(DAT + 1 - (1 - o * o) * (1.6 + 0.5 * lay));
    if (Math.abs(a - 66) < 58 && !v.dac(a, n)) v.phu(a, n, BANG[2], 0.8);
  }
  bongRan(v, x, DAT, 6, 3);
  return v.s;
}

/** Băng vỡ khi quật đầu xuống đất. */
function vaDat(v, n) {
  const c = 114;
  for (let i = 0; i < 30; i++) {
    const g = -PI * (0.04 + 0.92 * bam(i, 452));
    const l = [0, 13, 23, 27][n] * (0.45 + 0.6 * bam(i, 453));
    const [a, b] = [c + Math.cos(g) * l, DAT - 2 + Math.sin(g) * l * 0.9 + (n - 1) * 3];
    if (n === 3 && i % 2) continue;
    for (const [d, e, m] of [
      [0, 0, 3],
      [1, 0, 2],
      [0, 1, 1],
      [1, 1, 1],
    ])
      if (trong(a + d, b + e) && !v.dac(Math.round(a + d), Math.round(b + e)))
        v.phu(a + d, b + e, BANG[m], 1);
  }
  // vết nứt chạy sát đất
  for (let a = 84; a < W - 3; a++)
    if (Math.abs(a - c) < [0, 16, 26, 22][n] && bam(a >> 1, n, 454) > 0.3)
      v.phu(a, DAT, BANG[a % 3 ? 2 : 3], 0.9);
}

/** Tấm băng hình vảy trồi thành hai hàng: hàng sau vẽ trước thân, hàng trước vẽ đè chân thân. */
function banLan(v, n, truoc) {
  const lan = [0, 0.16, 0.42, 0.8, 1, 0.86, 0.3][n];
  const TAM = truoc ? [13, 32, 107, 124] : [13, 27, 41, 55, 69, 83, 97, 111, 124];
  for (const [i, c] of TAM.entries()) {
    const xa = Math.abs(c - 69) / 69;
    // trồi lần lượt từ giữa ra ngoài
    const q = Math.max(0, Math.min(1, lan * 1.7 - xa * 0.7));
    const cao = q * (truoc ? 14 : 25 + (i % 2) * 9 + xa * 7);
    const r = truoc ? 8.6 : 9.4;
    if (cao < 2) continue;
    lop(
      v,
      (s) => {
        for (let b = Math.floor(DAT - cao); b <= DAT; b++)
          for (let a = Math.floor(c - r); a <= c + r; a++) {
            if (!trong(a, b)) continue;
            const w = (a - c) / r;
            const h = DAT - b;
            // đỉnh vòm nhọn như vảy
            const dinh = cao * (1 - Math.abs(w) ** 2.4 * 0.8);
            if (h > dinh || Math.abs(w) > 1) continue;
            // vân vảy: các vòm lồng nhau, nửa trái sáng nửa phải tối
            const muc = Math.floor(dinh - h);
            s.px(
              a,
              b,
              muc < 2 ? BANG[3] : muc % 7 === 6 ? BANG[2] : BANG[w < 0.1 && muc % 7 < 4 ? 1 : 0],
            );
          }
      },
      { dam: 0.3 },
    );
  }
}

export const PHUC_HAI_GIAO = {
  ma: "HG-04",
  the: { ...theMoi("HG-04", "Phúc Hải Giao", W, H), nhom: "T" },
  w: W,
  h: H,
  rieng: "Băng Lân Phong Hải",
  chu_thich:
    "Phúc Hải Giao 138x100, 39 khung: giao không chân, lưng vây buồm; thở, trườn, quật đầu vỡ băng, trúng đòn, chết đổ dài buồm xẹp, giương buồm gọi tấm băng hình vảy",
  ngay: "2026-12-29",
  soDo: SO_DO,
  xuong,
  ve,
};
