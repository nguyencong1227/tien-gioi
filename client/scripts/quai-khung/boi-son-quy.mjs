// Bối Sơn Quy (Hàn Giao Lĩnh, #3440), 104x88: rùa già cõng cả một ngọn núi tuyết. Đứng yên bên bờ hồ băng thì tưởng là hòn đảo: vách đá, thông, thác đã đóng băng, một tổ chim trên mỏm.
// Khác Thạch Quy (mai ghép phiến đá, thu mai): con này mai ngọc sẫm có diềm băng rủ, lưng là NÚI thật, râu rêu dài. Chim trong tổ chỉ yên khi rùa đi chậm; rùa chạy hay đánh thì chim bay lên.
// Đánh: rụt cổ rồi lao húc. Động tác riêng: BỐI SƠN TRẤN HẢI, chồm hai chân trước rồi dập xuống, tuyết trên núi lở, băng dựng quanh mình. Chết: núi sập thành đống đá.
import { bam, tong, Tranh } from "../so-sanh-opus-56/net.mjs";
import { he, lop } from "./bon-chan.mjs";
import { buocChan, khop } from "./dong-tac.mjs";

const W = 104;
const H = 88;
const DAT = 79;
const PI = Math.PI;
const DA = [0x1f262e, 0x333e49, 0x4c5a66, 0x6b7a85, 0x8e9ca3, 0xb3bec1];
const TUYET = [0x8fb0c8, 0xc4dbe8, 0xeaf4f8, 0xffffff];
const MAI = [0x10201e, 0x1c3834, 0x2d574d, 0x467a68, 0x6ea08a, 0xa6ccb0];
const THIT = [0x241d18, 0x43362a, 0x685440, 0x917857, 0xb99f76, 0xdcc89e];
const REU = [0x24432c, 0x3c6a38, 0x64944a, 0x9cbf6c];
const RAU = [0x5f7a6c, 0x93ab98, 0xc6d6c4];
const THONG = [0x122a24, 0x1f463a, 0x33684e];
const BANG_ = [0x2f7fa8, 0x6cc0e0, 0xb8ecfa, 0xffffff];
const TO = [0x3a281a, 0x6b4a2c, 0xa07a48];
const VIEN = 0x0d1216;
const sin = (t) => Math.sin(t * 2 * PI);
const cos = (t) => Math.cos(t * 2 * PI);

const SO_DO = {
  dat: DAT,
  mai: [41, 59], // giữa vành mai lúc đứng
  chan: [59, 25, 52, 32], // bàn chân [trước gần, sau gần, trước xa, sau xa]
  goc: [17, -16, 11, -10],
  saiDi: 9,
  saiChay: 14,
  truDi: 0.72,
  truChay: 0.54,
};

const nghi = () => ({
  x: 0,
  y: 0,
  nghieng: 0,
  vuon: 0, // cổ vươn thêm (px)
  co: 0.42,
  dau: 0,
  ham: 0,
  mat: 1,
  duoi: 0,
  nui: 1, // núi còn nguyên 1, sập hẳn 0
  chim: 0, // 0 nằm tổ, > 0 đã bay lên (độ cao)
  chan: [0, 1, 2, 3].map(() => ({ x: 0, y: 0, cham: true })),
});
const cung = (xs, ys = [0, 0, 0, 0]) => xs.map((x, i) => ({ x, y: ys[i], cham: ys[i] === 0 }));

const BANG = {
  danh: [
    { x: -2, y: 1, vuon: -4, co: 0.5, dau: -0.1 },
    { x: -4, y: 2.6, nghieng: 0.04, vuon: -8, co: 0.4, dau: -0.2, duoi: 0.5, chim: 0.3 },
    {
      x: 3,
      y: -1.4,
      nghieng: 0.06,
      vuon: 2,
      co: 0.16,
      dau: -0.2,
      ham: 0.4,
      duoi: 0.8,
      chim: 0.6,
      lao: 1,
      chan: cung([5, -1, 4, 0], [4, 0, 3, 0]),
    },
    {
      x: 6,
      y: 1.6,
      nghieng: -0.08,
      vuon: 5,
      co: -0.04,
      dau: -0.22,
      ham: 1,
      duoi: 0.6,
      chim: 0.9,
      huc: 1,
      chan: cung([7, 1, 5, 2]),
    },
    {
      x: 5,
      y: 2.4,
      nghieng: -0.05,
      vuon: 2,
      ham: 0.5,
      co: 0.04,
      chim: 1,
      huc: 2,
      chan: cung([7, 1, 5, 2]),
    },
    { x: 2, y: 1, vuon: -1, co: 0.3, chim: 0.5, chan: cung([3, 0, 2, 1]) },
  ],
  trung: [
    {
      x: -3,
      y: 0.6,
      nghieng: 0.08,
      vuon: -3,
      co: 0.8,
      dau: 0.4,
      ham: 0.9,
      mat: 0,
      duoi: -0.5,
      chim: 0.4,
      rung: 1,
    },
    {
      x: -3.6,
      y: 3,
      nghieng: 0.02,
      vuon: -7,
      co: 0.2,
      dau: -0.1,
      ham: 0.3,
      mat: 0,
      duoi: -0.8,
      chim: 0.8,
      rung: 2,
    },
    { x: -1.4, y: 1.4, vuon: -3, co: 0.3, duoi: -0.3, chim: 0.5 },
  ],
  // ngẩng kêu -> khuỵu trước -> khuỵu sau, đỉnh núi gãy -> mai đập đất, núi sập -> đầu gục -> nằm yên
  chet: [
    {
      x: -1,
      nghieng: 0.07,
      vuon: 1,
      co: 0.95,
      dau: 0.4,
      ham: 1,
      mat: 0,
      chim: 0.5,
      nui: 1,
      chan: cung([1, 0, 1, 0], [3, 0, 0, 0]),
    },
    {
      x: 0,
      y: 5,
      nghieng: -0.13,
      vuon: 1,
      co: 0.2,
      dau: -0.1,
      ham: 0.7,
      mat: 0,
      chim: 1,
      nui: 0.86,
      chan: cung([5, 0, 5, 0]),
    },
    {
      x: -1,
      y: 10,
      nghieng: 0.06,
      vuon: 2,
      co: 0,
      dau: -0.1,
      ham: 0.5,
      mat: 0,
      chim: 1.5,
      nui: 0.6,
      chan: cung([7, -4, 8, -3]),
    },
    {
      x: -1,
      y: 14,
      vuon: 3,
      co: -0.2,
      dau: -0.1,
      ham: 0.4,
      mat: 0,
      chim: 2,
      nui: 0.56,
      duoi: -0.6,
      chan: cung([9, -6, 10, -5]),
    },
    {
      x: -1,
      y: 15,
      vuon: 4,
      co: -0.5,
      dau: 0.3,
      ham: 0.3,
      mat: 0,
      nui: 0.52,
      duoi: -0.8,
      chan: cung([10, -7, 11, -6]),
    },
    {
      x: -1,
      y: 15.4,
      vuon: 4.4,
      co: -0.6,
      dau: 0.45,
      ham: 0.12,
      mat: 0,
      nui: 0.5,
      duoi: -0.9,
      chan: cung([10, -7, 11, -6]),
    },
  ],
  rieng: [
    { x: -1, y: 3, nghieng: -0.03, vuon: -4, co: 0.2, dau: -0.1, duoi: 0.3, chim: 0.3 },
    {
      x: -3,
      y: -0.6,
      nghieng: 0.12,
      vuon: 0,
      co: 0.5,
      dau: 0.1,
      ham: 0.4,
      duoi: 0.2,
      chim: 0.7,
      chan: cung([1, 0, 1, 0], [5, 0, 5, 0]),
    },
    {
      x: -4,
      y: -1.6,
      nghieng: 0.21,
      vuon: 2,
      co: 0.6,
      dau: 0.2,
      ham: 1,
      duoi: 0,
      chim: 1.2,
      chan: cung([3, 0, 3, 0], [11, 0, 12, 0]),
    },
    {
      x: 1,
      y: 4,
      nghieng: -0.05,
      vuon: 1,
      co: 0.1,
      dau: -0.2,
      ham: 0.8,
      duoi: 0.8,
      chim: 1.6,
      tran: 1,
      chan: cung([3, 0, 3, 0]),
    },
    {
      x: 0.6,
      y: 3.4,
      nghieng: -0.03,
      vuon: 0,
      co: 0.16,
      dau: -0.1,
      ham: 0.3,
      duoi: 0.5,
      chim: 1.8,
      tran: 2,
      chan: cung([3, 0, 3, 0]),
    },
    { x: 0, y: 1.2, vuon: -1, co: 0.34, chim: 1, tran: 3, chan: cung([1, 0, 1, 0]) },
  ],
};

function tuTheQuy(id, k) {
  const p = nghi();
  if (id === "tho") {
    const t = k / 4;
    p.y = -0.6 * (1 - cos(t));
    p.vuon = 0.9 * sin(t);
    p.co += 0.05 * cos(t);
    p.duoi = 0.3 * sin(t);
    p.mat = k % 4 === 3 ? 0 : 1;
    return p;
  }
  if (id === "di") {
    const t = k / 8;
    p.chan = [0.25, 0, 0.75, 0.5].map((f) => buocChan(t - f, SO_DO.truDi, SO_DO.saiDi, 4));
    p.y = -0.8 * cos(t * 2);
    p.nghieng = 0.022 * sin(t * 2);
    p.vuon = 1 + 1.6 * sin(t * 2 + 0.2);
    p.co += 0.05 * cos(t * 2);
    p.duoi = 0.5 * sin(t);
    return p;
  }
  if (id === "chay") {
    const t = k / 6;
    p.chan = [0.5, 0, 0, 0.5].map((f) => buocChan(t - f, SO_DO.truChay, SO_DO.saiChay, 6));
    p.y = -0.6 - 1.6 * cos(t * 2 + 0.1);
    p.nghieng = -0.02 + 0.04 * sin(t);
    p.vuon = 3;
    p.co = 0.14 + 0.07 * sin(t * 2);
    p.ham = 0.3;
    p.duoi = 0.6 + 0.3 * sin(t);
    p.chim = 0.9 + 0.2 * sin(t);
    p.bui = 1;
    return p;
  }
  return { ...p, ...BANG[id][k] };
}

export function xuongQuy(id, k) {
  const p = tuTheQuy(id, k);
  const mai = [SO_DO.mai[0] + p.x, SO_DO.mai[1] + p.y];
  // chồm lên thì quay quanh hông sau, không quay quanh giữa mai
  if (p.nghieng > 0.1) mai[1] -= Math.sin(p.nghieng) * 12;
  const M = he(mai, p.nghieng);
  const chan = p.chan.map((f, i) => {
    const goc = M(SO_DO.goc[i], 4);
    const ban = [SO_DO.chan[i] + f.x, DAT - f.y - (i >= 2 ? 1.4 : 0)];
    const gap = khop(goc[0], goc[1], ban[0], ban[1] - 4, 7.6, 7.6, i % 2 === 0 ? 1 : -1);
    gap[1] = Math.min(gap[1], DAT - 5);
    return { goc, gap, ban, cham: f.cham };
  });
  const co0 = M(22, 0);
  const g = p.co + p.nghieng;
  const dai = 17 + p.vuon;
  const dau = [co0[0] + Math.cos(g) * dai, co0[1] - Math.sin(g) * dai];
  dau[1] = Math.min(dau[1], DAT - 6);
  return { p, mai, M, chan, co0, dau, gocDau: p.dau + g * 0.3 };
}

function veChan(v, c, toi) {
  v.khoi(
    [
      [...c.goc, 6.4, ...c.gap, 5.6],
      [...c.gap, 5.6, c.ban[0], c.ban[1] - 4.4, 5],
      [c.ban[0] - 2, c.ban[1] - 2.4, 2.8, c.ban[0] + 3, c.ban[1] - 2.4, 2.8],
    ],
    (x, y, s) => {
      if (y > DAT + 0.6) return null;
      const [a, b] = [Math.round(x - c.ban[0]), Math.round(y - c.ban[1])];
      // vảy voi: gạch so le từng hàng ba điểm
      const vay = b % 3 === 0 || (a + (Math.floor(b / 3) % 2) * 2) % 4 === 0 ? 0.12 : 0;
      return tong(THIT, s * 0.84 + 0.06 - toi - vay);
    },
    { dinh: 0.5, day: 5 },
  );
  for (const d of [-1, 2, 5])
    for (const e of [0, 1])
      v.px(
        c.ban[0] + d - e * 0.4,
        c.ban[1] - 0.6 - e,
        toi > 0.15 ? THIT[3] : e ? 0xf4ecd2 : 0xc8b892,
      );
}

/** Các đỉnh núi, xếp từ xa tới gần: [chân, đỉnh, rộng trái, rộng phải, độ tối]. Hệ toạ độ mai. */
const DINH = [
  [-14, -35, 11, 12, 0.14],
  [8, -30, 10, 9, 0.14],
  [-2, -47, 15, 16, 0],
  [16, -17, 9, 9, -0.02],
  [-16, -19, 9, 9, -0.02],
];
const CHAN_NUI = -5;

/** Bề mặt núi tại (u, w): màu, hoặc null khi ngoài núi. `nui` < 1 thì núi lún và cụt đỉnh. */
function mauNui(u, w, nui, trut) {
  let kq = null;
  DINH.forEach(([a, b0, l, r, toi], i) => {
    const b = CHAN_NUI + (b0 - CHAN_NUI) * nui;
    if (w < b || w > CHAN_NUI + 3) return;
    const q = (w - b) / (CHAN_NUI - b); // 0 ở đỉnh, 1 ở chân
    const no = 1 + (1 - nui) * 0.8;
    const gay = (bam(Math.round(w / 2.4), i, 5) - 0.5) * 3.4;
    // vách: dốc đứng ở gần đỉnh, choãi ra ở chân
    const R = q ** 0.86 * (u < a ? l : r) * no + 0.8 + gay * Math.min(1, q * 2);
    if (Math.abs(u - a) > R) return;
    if (nui < 0.9 && q < (1 - nui) * 0.3 + bam(Math.round(u / 2), i) * 0.12) return;
    // sống núi ngoằn ngoèo chia mặt sáng (trái) và mặt khuất (phải)
    const song = a + (bam(Math.floor(w / 4), i, 2) - 0.4) * 4 * q + q * 2.4;
    const d = u - song;
    const nep = Math.abs(((u * 0.8 + w * 0.55 + i * 3 + 60) % 6) - 3) < 0.8;
    let s = d < 0 ? 0.76 + (d / R) * 0.2 : 0.3 - (d / R) * 0.12;
    s +=
      (nep ? -0.14 : 0.03) +
      (bam(Math.round(u / 2), Math.round(w / 2), i) - 0.5) * 0.16 -
      toi -
      q * 0.06;
    let m = tong(DA, s);
    // tuyết: phủ chóp, chảy xuống theo khe thành răng cưa; lở (`trut`) thì chỉ còn chóp mỏng
    const day = (i > 2 ? 0.34 : 0.46) - trut * 0.3;
    const rang = bam(Math.round(u / 2.2), i, 8) * 0.24 + (nep ? 0.1 : 0);
    if (q < day + rang - 0.12 && nui > 0.3) m = d < 0 ? TUYET[nep ? 2 : 3] : TUYET[nep ? 0 : 1];
    else if (q > 0.72 && bam(Math.round(u / 1.5), Math.round(w), 13) > 0.66) m = REU[d < 0 ? 1 : 0];
    kq = m;
  });
  return kq;
}

/** Thông nhỏ trên sườn: gốc (u, w), cao `c`. */
const CAY = [
  [-23, -5, 10],
  [-8, -6, 12],
  [-12.6, -4, 8],
  [5.5, -5, 11],
  [22.4, -4, 8],
];

function veMai(v, x) {
  const { p, mai } = x;
  const [c, s] = [Math.cos(p.nghieng), Math.sin(p.nghieng)];
  const vao = (a, b) => {
    const [dx, dy] = [a + 0.5 - mai[0], b + 0.5 - mai[1]];
    return [dx * c - dy * s, dx * s + dy * c];
  };
  const trut = p.tran ? [0, 0.7, 1, 0.8][p.tran] : p.rung ? 0.3 : 0;
  // núi
  lop(v, (t) => {
    for (let b = 2; b < Math.min(H, DAT + 1); b++)
      for (let a = 2; a < W - 2; a++) {
        const m = mauNui(...vao(a, b), p.nui, trut);
        if (m != null) t.px(a, b, m);
      }
  });
  // thác băng giữa hai ngọn: đổ từ khe xuống vành mai
  for (let w = -26 * p.nui; w < 0; w += 0.5) {
    const u0 = 6 + Math.sin(w * 0.35) * 1.2;
    const r = 1.4 + ((w + 26) / 26) * 1.5;
    if (p.nui < 0.7) break;
    for (let u = -r; u <= r; u += 0.5) {
      const vach = Math.round(u * 1.4 + 9) % 2;
      const [a, b] = x.M(u0 + u, w).map(Math.floor);
      v.px(a, b, p.tran ? BANG_[vach ? 3 : 2] : u > r - 0.8 ? BANG_[0] : BANG_[vach ? 2 : 1]);
    }
  }
  // mai ngọc: dải vảy lớn dưới chân núi, vành loe
  lop(
    v,
    (t) => {
      for (let b = 0; b <= DAT; b++)
        for (let a = 2; a < W - 2; a++) {
          const [u, w] = vao(a, b);
          const vom = -13 * Math.sqrt(Math.max(0, 1 - (u / 28.4) ** 2)) * 0.86;
          if (w > 0 && w <= 6 && Math.abs(u) < 30 - Math.max(0, w - 3) * 1.6) {
            const o = (((u + 33) % 7) + 7) % 7;
            t.px(
              a,
              b,
              tong(
                MAI,
                0.72 -
                  u * 0.006 -
                  (w > 4 ? 0.3 : 0) +
                  (w < 1.4 ? 0.2 : 0) -
                  (o < 1.1 ? 0.36 : o < 2.2 ? -0.1 : 0),
              ),
            );
          } else if (
            w <= 0 &&
            Math.abs(u) < 28.4 &&
            w > Math.max(vom, -9.4 + Math.sin(u * 0.7) * 1.3)
          ) {
            const lech = w < -4.6 ? 4 : 0;
            const o = (((u + 40 + lech) % 8) + 8) % 8;
            const h = w < -4.6 ? w + 9.4 : w + 4.6;
            const khe = o < 1 || h > 3.7;
            t.px(
              a,
              b,
              khe
                ? MAI[0]
                : tong(
                    MAI,
                    0.58 -
                      u * 0.009 -
                      (o - 4) * 0.05 -
                      h * 0.06 +
                      (Math.abs(o - 4.4) < 1 && h > 1 && h < 3 ? -0.18 : 0),
                  ),
            );
          }
        }
    },
    { dam: 0.6 },
  );
  // tuyết đọng trên mép núi giáp mai, diềm băng rủ dưới vành
  for (let i = 0; i < 15; i++) {
    const u = -27 + i * 3.9;
    const dai = 1.5 + bam(i, 41) * 4.6;
    for (let e = 0; e < dai; e++) {
      const [a, b] = x.M(u, 6 + e).map(Math.floor);
      if (b > DAT) break;
      v.px(a, b, BANG_[e < 1 ? 1 : e > dai - 1.4 ? 3 : 2]);
      if (e < dai * 0.45) v.px(a + 1, b, BANG_[0]);
    }
  }
  if (p.nui > 0.7)
    lop(v, (t) => {
      for (const [u, w, cao] of CAY)
        for (let e = 0; e < cao; e++) {
          const r = e < 1.6 ? 0.5 : (((cao - e) % 3.4) / 3.4) * 1.5 + (cao - e) * 0.26;
          for (let d = -r; d <= r; d += 0.5) {
            const [a, b] = x.M(u + d, w - e).map(Math.floor);
            t.px(
              a,
              b,
              e < 1.6
                ? TO[0]
                : (cao - e) % 3.4 < 1 && d < 0.4
                  ? TUYET[2]
                  : THONG[d < -0.4 ? 2 : d < 1 ? 1 : 0],
            );
          }
        }
    });
  if (p.nui > 0.8) veTo(v, x);
}

/** Tổ chim trên mỏm phải. */
function veTo(v, x) {
  const T = (a, b) => x.M(16 + a, -19 + b);
  lop(v, (t) => {
    for (let b = 0; b < 4; b++)
      for (let a = -4 + b * 0.7; a <= 4 - b * 0.7; a += 0.5) {
        const [m, n] = T(a, b).map(Math.floor);
        t.px(m, n, TO[b === 0 ? 2 : (Math.round(a * 1.5) + b * 2) % 3 === 0 ? 2 : b > 2 ? 0 : 1]);
      }
  });
  for (const [a, b] of [
    [-5, -0.6],
    [5, -1],
    [-4.4, 2],
    [4.4, 1.6],
  ])
    v.px(...T(a, b).map(Math.floor), TO[1]);
  // trong tổ: chim ấp, hoặc hai quả trứng khi chim đã bay
  if (x.p.chim > 0)
    for (const a of [-2, 1.4])
      for (const e of [0, 1]) v.px(...T(a + e, -1).map(Math.floor), e ? 0xb8dce4 : 0xf2fafa);
}
/** Chim trắng mỏ vàng đầu đỏ: nằm tổ, hoặc đập cánh bay phía trên. */
function veChim(v, x, id, k) {
  const { p } = x;
  if (p.nui < 0.53) return;
  const bay = p.chim > 0;
  const [cx, cy] = bay
    ? [
        Math.min(W - 14, x.M(16, -24)[0] + 4 + p.chim * 6),
        Math.max(9, x.M(16, -24)[1] - 4 - p.chim * 7),
      ]
    : x.M(16, -21.6);
  lop(
    v,
    (t) => {
      t.khoi(
        [
          [cx - 3, cy + 0.6, 1.5, cx + 1.4, cy, 2],
          [cx + 2.4, cy - 1.4, 1, cx + 3.2, cy - 3, 1.3],
        ],
        (a, b, s) => tong([0x7c95a8, 0xb8ccd8, 0xe8f1f5, 0xffffff], s),
        { dinh: 0.5, day: 2 },
      );
      if (bay) {
        const len = k % 2 === 0 ? -1 : 0.7;
        for (const [d, m] of [
          [1.4, 0xb4c6d2],
          [-0.6, 0xf8fcff],
        ])
          t.da(
            [
              [cx + d + 1.6, cy],
              [cx + d - 1.6, cy + 0.8],
              [cx + d - 5, cy + len * 7],
              [cx + d - 2, cy + len * 5],
            ],
            m,
          );
        t.px(cx - 4.6, cy + len * 6, 0x2a3440);
      } else for (const e of [0, 1]) t.px(cx - 5 + e, cy + 0.6, 0x2a3440);
    },
    { dam: 0.3 },
  );
  v.px(cx + 5, cy - 3, 0xe8a828);
  v.px(cx + 3.4, cy - 4.4, 0xd8382c);
  v.px(cx + 3.8, cy - 3.2, 0x141820);
}

function veDau(v, x) {
  const { p, co0, dau } = x;
  const D = he(dau, x.gocDau);
  const [dx, dy] = [dau[0] - co0[0], dau[1] - co0[1]];
  const L = Math.hypot(dx, dy) || 1;
  // cổ: da nhăn thành khoanh, dưới cổ rủ yếm
  lop(v, (t) =>
    t.khoi(
      [
        [...co0, 7.4, ...D(-2, 1), 5],
        [
          co0[0] + dx * 0.3,
          co0[1] + dy * 0.3 + 3,
          5,
          co0[0] + dx * 0.6,
          co0[1] + dy * 0.6 + 2.4,
          3.6,
        ],
      ],
      (a, b, s) => {
        if (b > DAT) return null;
        const doc = ((a - co0[0]) * dx + (b - co0[1]) * dy) / L + Math.abs(b - co0[1]) * 0.12;
        return tong(THIT, s * 0.84 - (((Math.round(doc) % 4) + 4) % 4 === 0 ? 0.2 : 0));
      },
      { dinh: 0.4, day: 6 },
    ),
  );
  lop(v, (t) => {
    const h = p.ham * 0.5;
    const Ha = (a, b) => {
      const [m, n] = [a + 2, b - 2.4];
      return D(-2 + m * Math.cos(h) - n * Math.sin(h), 2.4 + m * Math.sin(h) + n * Math.cos(h));
    };
    const datDuoi = (a, b, s) => (b > DAT ? null : tong(THIT, s * 0.66 + 0.16));
    if (p.ham > 0.25) t.da([D(-1, 1.6), D(9, 1.6), Ha(8.4, 3.4), Ha(-1, 3.6)], 0x7c2a30);
    t.khoi([[...Ha(-1.6, 3.8), 2.8, ...Ha(7.6, 3.6), 1.7]], datDuoi, { dinh: 0.4, day: 2.8 });
    // râu rêu rủ dưới cằm, đung đưa ngược chiều đi
    for (let i = 0; i < 5; i++) {
      const [a0, b0] = Ha(-1 + i * 2, 5.4);
      const dai = 7 - Math.abs(i - 1.6) * 1.5;
      for (let e = 0; e < dai; e++) {
        const [a, b] = [a0 - e * 0.22 - p.duoi * e * 0.16, b0 + e];
        if (b <= DAT) for (const g of [0, 1]) t.px(a + g, b, RAU[e > dai - 2 ? 2 : g ? 0 : 1]);
      }
    }
    t.khoi(
      [
        [...D(-2, -0.6), 6],
        [...D(2, 0), 5, ...D(7.4, 0.6), 3.2],
        [...D(9.6, 1.8), 1.9],
      ],
      (a, b, s) => (b > DAT ? null : tong(THIT, s * 0.88 + 0.1)),
      { dinh: 0.5, day: 5 },
    );
    // sừng trán ngắn và gờ mày tuyết: rùa già
    const T = (q) => q.map(([a, b]) => D(a, b));
    t.da(
      T([
        [-6, -3],
        [-4, -7.6],
        [0, -7.4],
        [4.6, -4],
        [1, -2.8],
      ]),
      MAI[2],
    );
    t.da(
      T([
        [-5.2, -3.8],
        [-3.6, -7],
        [-0.2, -6.8],
        [-1.4, -4.6],
      ]),
      MAI[4],
    );
    t.da(
      T([
        [-5, -5],
        [-10, -9.4],
        [-2.6, -7.4],
      ]),
      MAI[3],
    );
  });
  // mắt lam dưới gờ mày
  const cham = (a, b, c) => {
    const [m, n] = D(a, b).map(Math.floor);
    if (n <= DAT && v.dac(m, n)) v.px(m, n, c);
  };
  for (let a = 1; a < 6.4; a += 0.5) cham(a, -2.4, TUYET[2]);
  for (const a of [2, 3, 4]) {
    cham(a, -1.2, p.mat ? BANG_[a === 3 ? 3 : 2] : THIT[0]);
    if (p.mat) cham(a, -0.2, a === 3 ? 0x0c2030 : BANG_[0]);
  }
  cham(9.4, 0, THIT[0]);
  if (p.ham <= 0.25) for (let a = 2; a < 9; a += 0.8) cham(a, 2.6, THIT[1]);
}

function hieuUng(v, x, id, k) {
  const { p } = x;
  const da = (a, b, r) => {
    if (a > 4 && a < W - 5 && b > 5)
      v.khoi([[a, Math.min(b, DAT - r + 0.4), r]], (m, n, s) => tong(DA, s), { dinh: 0.3, day: 2 });
  };
  if (p.bui || p.lao)
    for (let i = 0; i < 12; i++) {
      const q = (i / 12 + (k % 6) / 6) % 1;
      const [a, b] = [22 - q * 17, DAT - bam(i, 31) * 9 * q - 0.5];
      v.phu(a, b, i % 2 ? TUYET[2] : TUYET[1], 0.95 - q * 0.6);
      v.phu(a + 1, b, TUYET[1], 0.8 - q * 0.6);
    }
  if (p.huc) {
    // chỗ húc: tia băng toé từ mỏ
    const [cx, cy] = [Math.min(W - 9, x.dau[0] + 11), x.dau[1] + 1];
    for (let i = 0; i < 11; i++) {
      const g = -PI * 0.62 + (i / 10) * PI * 1.24;
      const r0 = p.huc === 1 ? 2 : 5;
      for (let r = r0; r < r0 + 3 + bam(i, 2) * 5; r++) {
        const [a, b] = [cx + Math.cos(g) * r * 0.8, cy + Math.sin(g) * r * 1.5];
        if (a < W - 2 && b < DAT) v.phu(a, b, BANG_[r - r0 < 2 ? 3 : 2], p.huc === 1 ? 1 : 0.7);
      }
    }
  }
  if (p.rung)
    for (let i = 0; i < 14; i++) {
      const [a, b] = x.M(-24 + i * 3.6, -28 + bam(i, 4) * 14 + p.rung * 6);
      v.phu(a, b, TUYET[3], 0.95);
      v.phu(a, b + 1, TUYET[1], 0.7);
    }
  if (p.tran) {
    const n = p.tran;
    // tuyết lở: cuộn từ sườn xuống hai bên mai
    for (let i = 0; i < (n === 3 ? 8 : 20); i++) {
      const ben = i % 2 ? 1 : -1;
      const q = Math.min(1, bam(i, 51) * 0.6 + n * 0.22);
      const [a, b] = x.M(ben * (8 + q * 28), -30 + q * q * 40);
      const r = 1.4 + bam(i, 53) * 2.4;
      if (a > r + 3 && a < W - r - 3)
        v.khoi([[a, Math.min(b, DAT - r), r]], (m, y, s) => tong(TUYET, s + 0.15), {
          dinh: 0.4,
          day: 2,
        });
    }
    // cột băng dựng hai bên, cao dần ra ngoài rồi rạn
    const cao = [0, 0.55, 1, 0.45][n];
    for (const [a, h, r] of [
      [7, 27, 3.4],
      [14, 17, 3],
      [20, 9, 2.4],
      [80, 12, 2.6],
      [88, 20, 3.2],
      [96, 30, 3.6],
    ])
      lop(v, (t) => {
        const nga = a < 50 ? -0.12 : 0.12;
        for (let e = 0; e < h * cao; e++)
          for (let d = -r; d <= r; d += 0.5) {
            const q = 1 - e / (h * cao);
            if (Math.abs(d) > r * Math.min(1, q * 1.7)) continue;
            t.px(
              Math.max(2, Math.min(W - 3, a + d + nga * e)),
              DAT - e,
              BANG_[d < -r * 0.3 ? 3 : d < r * 0.2 ? 2 : d < r * 0.7 ? 1 : 0],
            );
          }
      });
    if (n < 3)
      for (let a = 4; a < W - 4; a++)
        if (bam(a, n, 6) > 0.35 && !v.dac(a, DAT + 1)) v.phu(a, DAT + 1, BANG_[a % 3 ? 2 : 3], 0.9);
  }
  if (id === "chet" && k > 0) {
    // đá núi rơi rồi nằm thành đống quanh mai
    for (let i = 0; i < 4 + k * 4; i++) {
      const r = 1.4 + bam(i, 6) * (k > 2 ? 4.4 : 2);
      const a = 7 + bam(i, 8) * 78;
      da(a, k < 3 ? 24 + bam(i, 9) * 30 + k * 10 : DAT - r + 0.4, r);
    }
    if (k > 1 && k < 5)
      for (let i = 0; i < 22; i++)
        v.phu(
          6 + bam(i, 14) * 88,
          DAT - bam(i, 15) * (34 - k * 4),
          TUYET[1 + (i % 2)],
          0.8 - (k - 2) * 0.2,
        );
  }
}

export function veQuy(id, k) {
  const v = new Tranh(W, H);
  const x = xuongQuy(id, k);
  const { p, M, chan } = x;
  lop(v, (t) => veChan(t, chan[3], 0.24), { dam: 0 });
  lop(v, (t) => veChan(t, chan[2], 0.24), { dam: 0 });
  // đuôi ngắn có gai
  const g = PI + 0.4 - p.duoi * 0.5;
  const d0 = M(-26, 4);
  const d1 = [Math.max(4.6, d0[0] + Math.cos(g) * 9), Math.min(d0[1] - Math.sin(g) * 9, DAT - 1.4)];
  v.khoi([[...d0, 4, ...d1, 1.1]], (a, b, s) => (b > DAT ? null : tong(THIT, s * 0.8)), {
    dinh: 0.4,
    day: 3,
  });
  lop(v, (t) =>
    t.khoi(
      [[...M(-18, 6), 5, ...M(19, 6), 5]],
      (a, b, s) => (b > DAT ? null : tong(THIT, s * 0.56 + 0.1)),
      { dinh: 0.5, day: 4 },
    ),
  );
  lop(v, (t) => veChan(t, chan[1], 0));
  veDau(v, x);
  lop(v, (t) => veChan(t, chan[0], 0));
  veMai(v, x);
  veChim(v, x, id, k);
  v.vien(VIEN, { sang: 0.74, khuat: 0.92 });
  hieuUng(v, x, id, k);
  v.bong(43 + p.x, DAT + 0.8, 34, 3.2, 76);
  return v.s;
}

export const BOI_SON_QUY = {
  ma: "Q-85",
  // quái mới: không có hình cũ để so, trang duyệt chỉ có phương án U
  the: { doi_tuong: "Bối Sơn Quy", nhom: "Q" },
  w: W,
  h: H,
  rieng: "Bối sơn trấn hải",
  chu_thich:
    "Bối Sơn Quy 104x88, 39 khung: rùa già cõng núi tuyết có thông, thác băng, tổ chim; đi chậm, lao húc, chồm lên dập đất cho tuyết lở và băng dựng, chết thì núi sập thành đống đá",
  ngay: "2026-12-29",
  soDo: SO_DO,
  xuong: xuongQuy,
  ve: veQuy,
};
