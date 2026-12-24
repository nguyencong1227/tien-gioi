// Tàn Ảnh Giao (Q-44), 58x44: BÓNG của Giao tộc bị khoá dưới cửa trời: thân mờ sương trắng lam, lộ đốt sống sáng bên trong, cổ còn vòng cùm với khúc xích đứt, bờm khói, bốn chân tan vào sương.
// Đánh: gồng thấp rồi lao, kéo tàn ảnh dài. Động tác riêng: VÙNG XIỀNG, xích từ dưới đất căng ra giữ cổ, nó giật ba lần rồi xích tan.
import { bam, tong, tron, Tranh } from "../so-sanh-opus-56/net.mjs";
import { lop } from "./bon-chan.mjs";
import { lerp } from "./dong-tac.mjs";
import { theMoi } from "./xuong-nguoi.mjs";
import { bongGiao, veChanGiao, veDauGiao, veMatGiao, xuongGiao } from "./xuong-giao.mjs";
import { toThan } from "./xuong-ran.mjs";

const W = 58;
const H = 44;
const SUONG = [0x24384c, 0x3e5a74, 0x5e809c, 0x86aecb, 0xaccce0, 0xd2e8f2, 0xffffff];
const BUNG = [0x5c7c94, 0x8cacc0, 0xbcd4e0, 0xeaf6fa];
const XICH = [0x10141b, 0x343d4a, 0x626e7c, 0xa8b4c0];
const HON = [0x58a8e0, 0xb8f0ff, 0xffffff];

const SO_DO = {
  rong: W,
  co_the: 0.92,
  dat: 38,
  hong: [21.4, 29],
  vai: [33.4, 28],
  dui: [5.2, 4.6],
  tay: [4.8, 4.2],
  co: [11.6, 0.94],
  ban: [2, 1.8],
  chan: [34.6, 20.2, 37.2, 23],
  saiDi: 7.4,
  saiChay: 12,
  nhac: 2.4,
  uon: 2,
  haToiDa: 6.6,
  dauSan: 31.6,
  coCong: 1.25,
  duoi: { dai: [4.6, 4.4, 4.2, 4, 3.6, 3], goc: 0.24, cong: 0.12, song: 0.5 },
  r: { chot: 0.8, hong: 3.4, bung: 3.6, vai: 3.6, co: 2.5 },
  rieng: (k, chan) =>
    [
      { x: -0.4, y: 1, co_: -0.2, dau: -0.1, xich: 0.6, chan: chan([0, 0, 0, 0]) },
      {
        x: -2,
        y: 0,
        nghieng: 0.16,
        co_: 0.24,
        dau: 0.3,
        ham: 0.9,
        xich: 1,
        chan: chan([1, 0, 2, 0], [3, 0, 2, 0]),
      },
      {
        x: -0.6,
        y: 1.8,
        nghieng: -0.08,
        co_: -0.3,
        dau: -0.1,
        ham: 0.4,
        xich: 1,
        chan: chan([0, 0, 0, 0]),
      },
      {
        x: -2.4,
        y: -0.4,
        nghieng: 0.24,
        co_: 0.28,
        dau: 0.4,
        ham: 1,
        xich: 1,
        chan: chan([1, 0, 2, 0], [5, 0, 4, 0]),
      },
      {
        x: -1.6,
        y: 0.4,
        nghieng: 0.12,
        co_: 0.2,
        dau: 0.3,
        ham: 1,
        xich: 2,
        chan: chan([1, 0, 1, 0], [1.4, 0, 0, 0]),
      },
      { x: -0.4, y: 0.6, co_: 0, dau: 0, xich: 3, chan: chan([0, 0, 0, 0]) },
    ][k],
};
/** Dây xích mảnh: mắt nằm 3 px xen mắt nghiêng 2 px. */
function veXich(v, pts) {
  let i = 0;
  let con = 0;
  for (let j = 0; j + 1 < pts.length; j++) {
    const [[a, b], [c, d]] = [pts[j], pts[j + 1]];
    const l = Math.hypot(c - a, d - b);
    let q = con;
    for (; q <= l; q += 2.3) {
      const [m, n] = [lerp(a, c, q / l), lerp(b, d, q / l)].map(Math.round);
      if (m > 2 && n > 2 && m < W - 3 && n <= SO_DO.dat)
        if (i % 2) v.px(m, n, XICH[1]);
        else
          for (const [e, f, z] of [
            [-1, 0, 3],
            [1, 0, 1],
            [0, -1, 2],
            [0, 1, 1],
            [0, 0, 0],
          ])
            if (n + f <= SO_DO.dat) v.px(m + e, n + f, XICH[z]);
      i++;
    }
    con = q - l;
  }
}

function ve(id, k) {
  const v = new Tranh(W, H);
  const x = xuongGiao(id, k, SO_DO);
  const { p, chan, diem, t } = x;
  const chet = id === "chet" ? x.k : 0;
  const CH = { R: SUONG, vuot: [0x86aecb, 0xd2e8f2, 0xffffff], r: 1.8 };
  veChanGiao(v, chan[2], { ...CH, truoc: true, toi: 0.2 });
  veChanGiao(v, chan[3], { ...CH, truoc: false, toi: 0.2 });
  toThan(v, x, ({ s, dai, ngang, sang, nz }) => {
    // đốt sống sáng thấy xuyên qua thân, xương sườn mờ
    const dot = ((dai % 3) + 3) % 3;
    if (Math.abs(ngang + 0.1) < 0.24 && dot < 1.9) return s > 0.9 ? HON[1] : HON[dot < 0.9 ? 2 : 1];
    if (ngang > 0.1 && ngang < 0.72 && dot < 0.8 && s > 0.45 && s < 0.8) return SUONG[5];
    if (ngang > 0.56) return tong(BUNG, sang * 0.7 + 0.1);
    return tong(SUONG, sang * 0.6 + (nz > 0.9 ? 0.05 : 0));
  });
  // bờm khói dọc gáy và lưng, bay ngược về đuôi
  const dai = diem.at(-1).dai;
  if (chet < 4)
    for (let i = 0; i < 11; i++) {
      const d = dai * (0.42 + i * 0.054);
      const q = diem.reduce((a, b) => (Math.abs(b.dai - d) < Math.abs(a.dai - d) ? b : a));
      const l = (3 + (i / 11) * 4) * (id === "chay" ? 1.2 : 1);
      for (let j = 0; j < l; j += 0.5) {
        const w = Math.sin((t + i * 0.13) * 2 * Math.PI + j * 0.7) * 0.8;
        const [a, b] = [
          q.x + q.t[1] * (q.r + j * 0.6 + w) - q.t[0] * j * 0.9,
          q.y - q.t[0] * (q.r + j * 0.6 + w) - q.t[1] * j * 0.9,
        ];
        if (a > 1.5 && b > 1.5 && b < SO_DO.dat)
          v.px(a, b, SUONG[j > l * 0.6 ? 6 : j > l * 0.25 ? 5 : 4]);
      }
    }
  veChanGiao(v, chan[1], { ...CH, truoc: false });
  veChanGiao(v, chan[0], { ...CH, truoc: true });
  const u = 4;
  const sung = (D, dx, c) => {
    v.net([D(dx, -3.4), D(dx - 2.4, -6), D(dx - 6, -7.4)], SUONG[c]);
    v.net([D(dx - 1, -3.4), D(dx - 3, -5.4), D(dx - 6, -6.6)], SUONG[c - 1]);
    v.net([D(dx - 2.4, -6), D(dx - 2.6, -7.2)], SUONG[c]);
  };
  const D = veDauGiao(v, x, {
    R: SUONG,
    BUNG,
    u,
    mom: 1.1,
    sau: (_, D) => sung(D, 2, 3),
    truoc: (_, D) => sung(D, 0, 6),
  });
  // vòng cùm quanh cổ
  const c = diem[Math.round(diem.length * 0.86)];
  const [nx, ny] = [c.t[1], -c.t[0]];
  const vong = [
    [c.x + nx * (c.r + 1.4), c.y + ny * (c.r + 1.4)],
    [c.x - nx * (c.r + 1.4), Math.min(SO_DO.dat, c.y - ny * (c.r + 1.4))],
  ];
  lop(v, (m) => {
    for (const j of [-1.4, -0.7, 0, 0.7, 1.4])
      m.net(
        vong.map(([a, b]) => [a + c.t[0] * j, Math.min(SO_DO.dat, b + c.t[1] * j)]),
        XICH[j === 0 ? 3 : Math.abs(j) > 1 ? 0 : 1],
      );
  });
  const khoa = vong[1];
  const lac = Math.sin(t * 2 * Math.PI) * 1.8 - (id === "chay" ? 5 : id === "danh" ? 3 : 0);
  if (p.xich === undefined || p.xich === 3)
    // khúc xích đứt lủng lẳng
    veXich(v, [
      khoa,
      [khoa[0] + lac * 0.5, khoa[1] + 4],
      [khoa[0] + lac, Math.min(SO_DO.dat - 1, khoa[1] + 8)],
    ]);
  else {
    // xích ghìm xuống đất ngay trước mặt: chùng, căng, rồi đứt từng mắt
    const neo = [50, SO_DO.dat - 1];
    const chung = p.xich < 1 || x.k === 2 ? 3 : 0;
    const pts = Array.from({ length: 9 }, (_, i) => {
      const q = i / 8;
      return [
        lerp(khoa[0], neo[0], q),
        Math.min(SO_DO.dat - 1, lerp(khoa[1], neo[1], q) + Math.sin(q * Math.PI) * chung),
      ];
    });
    if (p.xich < 2) {
      veXich(v, pts);
      lop(v, (m) =>
        m.khoi(
          [[neo[0], SO_DO.dat - 1, 2.4]],
          (a, b, s) => (b > SO_DO.dat ? null : tong(XICH, s)),
          { dinh: 0.3, day: 2 },
        ),
      );
    }
  }
  v.vien(0x101c2a, { sang: 0.7, khuat: 0.88 });
  // hốc mắt tối cho đốm lửa hồn nổi lên
  for (const [a, b] of [
    [0.2, -0.3],
    [0.5, -0.36],
    [0.8, -0.2],
    [0.2, 0],
    [0.5, 0.05],
    [0.8, 0.05],
  ])
    v.px(...D(a * u, b * u).map(Math.floor), 0x142434);
  veMatGiao(v, x, D, {
    R: SUONG,
    u,
    mom: 1.1,
    mat: [HON[0], HON[2], HON[1]],
    rau: { dai: 9, mau: [HON[1], SUONG[3]] },
    dat: SO_DO.dat,
  });
  // từ bụng xuống và chót đuôi tan vào sương
  const than = [];
  for (let b = 1; b <= SO_DO.dat + 1; b++)
    for (let a = 1; a < W - 1; a++) if (v.dac(a, b)) than.push([a, b, v.mau(a, b)]);
  for (const [a, b, m] of than) {
    const thap = chet > 2 ? (chet - 2) * 0.1 : Math.max(0, (b - SO_DO.dat + 6) / 6);
    const song =
      0.5 + 0.5 * Math.sin(a * 0.8 + b * 0.5 + (t + bam(b >> 1, 41) * 0.15) * 2 * Math.PI);
    if (chet > 2) {
      if (bam(a >> 1, b >> 1, 43) < thap) v.s.set(a, b, tron(m, SUONG[5], 0.5), 150);
    } else if (thap > 0)
      v.s.set(a, b, tron(m, SUONG[5], thap * 0.35), Math.round(255 - thap * (60 + song * 90)));
  }
  // tàn ảnh kéo sau
  const keo = { chay: 5, danh: [2, 1, 5, 6, 3, 2][x.k], di: 3 }[id] ?? 2;
  if (chet < 3)
    for (const [m, dam] of [
      [1, 0.4],
      [2, 0.26],
    ])
      for (const [a, b, z] of than) {
        const i = a - keo * m;
        if (i < 1 || b > SO_DO.dat || v.s.alpha(i, b) || (m === 2 && (i + b) % 2)) continue;
        v.s.set(i, b, tron(z, SUONG[4], 0.5), Math.round(255 * dam));
      }
  // sương là là mặt đất
  for (let i = 0; i < 26; i++) {
    const f = (t + bam(i, 45)) % 1;
    const [a, b] = [6 + bam(i, 46) * 44 - f * 4, SO_DO.dat + 1 - bam(i, 47) * 4 - f * 2];
    if (a < 2 || a > W - 4 || v.dac(Math.round(a), Math.round(b))) continue;
    for (const e of [0, 1, 2])
      if (a + e < W - 2) v.phu(a + e, b, SUONG[5], 0.5 * Math.sin(f * Math.PI));
  }
  if (p.xich === 2 || p.xich === 3)
    // mắt xích vỡ bay
    for (let i = 0; i < 12; i++) {
      const q = bam(i, 48);
      const [a, b] = [lerp(khoa[0], 50, q), lerp(khoa[1], 36, q) - (p.xich - 1) * 4 * bam(i, 49)];
      if (a > 2 && a < W - 3) {
        v.px(a, b, p.xich === 2 ? XICH[3] : HON[1]);
        if (i % 2 && p.xich === 2) v.px(a + 1, b, XICH[1]);
      }
    }
  bongGiao(v, x, SO_DO.dat);
  return v.s;
}
export const TAN_ANH_GIAO = {
  ma: "Q-44",
  the: theMoi("Q-44", "Tàn Ảnh Giao", W, H),
  w: W,
  h: H,
  rieng: "Vùng xiềng",
  chu_thich:
    "Tàn Ảnh Giao 58x44, 39 khung: bóng giao mờ sương, đốt sống sáng, cổ mang cùm xích đứt; thở, bò, chạy kéo tàn ảnh, lao cắn, trúng đòn, chết tan sương, giật xích ghìm cổ tới khi vỡ",
  ngay: "2026-12-24",
  soDo: SO_DO,
  xuong: (id, k) => xuongGiao(id, k, SO_DO),
  ve,
};
