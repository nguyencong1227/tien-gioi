// Phân Thân Yêu Vương (Q-12), 36x36: mảnh hồn Linh Hư Yêu Vương xé ra: thú tím nhạt hai sừng ngà, gai lưng, mắt hoàng kim rỗng; bốn chân tan thành khói, lõi ma khí sáng trong ngực.
// Chỉ có bốn vệt khói chạm đất theo đúng nhịp chân. Đánh: cúi sừng húc hất. Động tác riêng: PHÌNH MA KHÍ, thân căng nứt sáng như sắp nổ, bóng đầu thứ hai trồi khỏi lưng rồi nhập lại (loài này về sau sẽ nổ).
import { bam, tong, tron, Tranh } from "../so-sanh-opus-56/net.mjs";
import { he, xuong } from "./bon-chan.mjs";
import { DONG_TAC } from "./dong-tac.mjs";
import { lopNho } from "./xuong-hat.mjs";
import { vetCao } from "./xuong-nguoi.mjs";

const W = 36;
const H = 36;
const DAT = 31;
const PI = Math.PI;
const TIM = [0x2a1450, 0x46248a, 0x6a40b4, 0x9068d4, 0xb898ec, 0xe0ccff];
const NGA = [0x8c7ca8, 0xd4c8e4, 0xffffff];
const KHI = [0x5c34a0, 0x9c74e0, 0xdcc4ff];
const VANG = [0xf0a020, 0xffe060, 0xffffff];
const soK = (id) => DONG_TAC.find((d) => d.id === id).khung;
const SO_DO = {
  co_the: 0.72,
  haToiDa: 8.4,
  haThem: 1.6,
  dat: DAT,
  hong: [10.4, 19.6],
  vai: [18.6, 18.6],
  dui: [4.6, 4.4],
  tay: [4.6, 4.4],
  ban: [1.8, 1.6],
  co: [6.2, 0.4],
  chan: [20, 9, 17.4, 12],
  saiDi: 5.4,
  saiChay: 9,
  nhac: 1.8,
  danh(k, chan) {
    return [
      { x: -0.6, y: 0.8, co_: -0.1, chan: chan([0, 0, 0, 0]) },
      {
        x: -1.4,
        y: 1.6,
        co: -1,
        gu: 0.8,
        co_: -0.4,
        dau: -0.3,
        duoi: 0.4,
        chan: chan([-0.4, 0.4, -0.4, 0.4]),
      },
      {
        x: -1.6,
        y: 2,
        co: -1.2,
        gu: 1,
        co_: -0.7,
        dau: -0.5,
        duoi: 0.7,
        chan: chan([-0.4, 0.6, -0.4, 0.6]),
      },
      {
        x: 1.2,
        y: -0.4,
        nghieng: 0.2,
        co: 1,
        co_: 0,
        dau: 0.4,
        ham: 1,
        duoi: 0.2,
        huc: 1,
        chan: chan([2.6, -2, 2, -1.4], [2.6, 0, 1.6, 0]),
      },
      {
        x: 1,
        y: 0,
        nghieng: 0.12,
        co: 0.6,
        co_: 0.1,
        dau: 0.36,
        ham: 0.5,
        duoi: 0.2,
        huc: 2,
        chan: chan([1.8, -1.4, 1.2, -1], [1.4, 0, 0, 0]),
      },
      { x: 0.2, y: 0.6, co_: -0.06, chan: chan([0.4, 0, 0.2, 0]) },
    ][k];
  },
  rieng(k, chan) {
    const n = [0.3, 0.7, 1, 1.15, 0.6, 0.2][k];
    return {
      y: -1.6 * n,
      gu: 0.6 * n,
      co_: 0.12 * n,
      dau: 0.1 * n,
      ham: n * 0.8,
      duoi: 0.5 * n,
      phinh: n,
      chan: chan([0.6 * n, -0.6 * n, 0.4 * n, -0.4 * n]),
    };
  },
};
function ve(id, k0) {
  const k = k0 % soK(id);
  const t = k / soK(id);
  const v = new Tranh(W, H);
  const x = xuong(id, k, SO_DO);
  const { p, hong, vai, chan } = x;
  const n = p.phinh ?? 0;
  const r = 4 + n * 1.3 + p.tho * 0.3;
  const san = (a, b) => [a[0], Math.min(a[1], DAT - b + 0.6)];
  const g = Math.atan2(hong[1] - vai[1], vai[0] - hong[0]);
  const T = he([(hong[0] + vai[0]) / 2, (hong[1] + vai[1]) / 2], g);
  // đuôi chót ngà
  let q = san(T(-7, -1), 1.4);
  let h = PI + 0.5 - (p.duoi ?? 0) * 0.6 - (p.nam ?? 0) * 0.9;
  for (let i = 0; i < 4; i++) {
    const m = san(
      [Math.max(3.4, q[0] + Math.cos(h) * 2.2), Math.max(3.4, q[1] + Math.sin(h) * 2.2)],
      1,
    );
    lopNho(
      v,
      [[...q, 1.7 - i * 0.2, ...m, 1.4 - i * 0.2]],
      (a, b, s) => (i === 3 ? tong(NGA, s) : tong(TIM, s * 0.8)),
      { day: 1.6, dinh: 0.3 },
    );
    q = m;
    h += 0.42 * (1 - (p.nam ?? 0));
  }
  // gốc đùi còn đặc, ống chân tan khói (vẽ sau viền)
  for (const i of [2, 3, 1, 0]) {
    const c = chan[i];
    lopNho(
      v,
      [[...san(c.goc, 2.4), 2.7, ...san(c.gap, 1.6), 1.7]],
      (a, b, s) => tong(TIM, s * 0.8 - (i > 1 ? 0.2 : 0)),
      { day: 2.4, dinh: 0.4 },
    );
  }
  lopNho(
    v,
    [
      [...san(hong, r - 0.2), r - 0.2, ...san(x.lung, r), r],
      [...san(x.lung, r), r, ...san(vai, r + 0.6), r + 0.6],
    ],
    (a, b, s) => {
      // vằn ma khí chạy chéo thân
      const u = (a - hong[0]) * 0.8 + (b - hong[1]) * 0.5;
      return tong(TIM, s * 0.86 + 0.04 - (Math.abs((((u % 4) + 4) % 4) - 2) < 0.5 ? 0.2 : 0));
    },
    { day: 4, dinh: 0.8 },
  );
  for (let i = 0; i < 4; i++) {
    const u = -6 + i * 3.2;
    const y0 = -r + 0.6 - p.gu * 0.6 * (i === 1 || i === 2 ? 1 : 0.3);
    v.da(
      [T(u - 1.3, y0), T(u - 1.4, y0 - 3.6 - n), T(u + 1.4, y0 + 0.2)],
      (a, b) => TIM[(a + b) % 3 ? 1 : 2],
    );
  }
  // đầu: sọ, mõm, hàm nanh, sừng ngà cong
  const dau = [Math.min(x.dau[0], W - 10), Math.max(12.4, Math.min(x.dau[1], DAT - 3.6))];
  const D = he(dau, x.gocDau);
  const sung = (dx, toi) => {
    let a = D(-0.6 + dx, -2.8);
    let gs = -PI / 2 - 1.25 + toi * 0.45 - x.gocDau - (p.nam ?? 0) * 0.8;
    for (let i = 0; i < 4; i++) {
      const b = [
        Math.max(3, Math.min(W - 4, a[0] + Math.cos(gs) * 2)),
        Math.max(2.4, a[1] + Math.sin(gs) * 2),
      ];
      lopNho(
        v,
        [[...a, 1.6 - i * 0.4, ...b, 1.2 - i * 0.36]],
        () => NGA[toi ? (i > 1 ? 1 : 0) : i > 1 ? 2 : 1],
        { dam: 0.3, day: 1, dinh: 0.2 },
      );
      a = b;
      gs += 0.5 * (1 - (p.nam ?? 0));
    }
  };
  const veDau = () => {
    sung(2.6, 1);
    const ha = (p.ham ?? 0) * 1.6;
    lopNho(
      v,
      [[...san(D(1.6, 2.4 + ha), 1.4), 1.6, ...san(D(4, 2.2 + ha), 1.2), 1.1]],
      (a, b, s) => tong(TIM, s * 0.7),
      { day: 1.6 },
    );
    lopNho(
      v,
      [
        [...D(0, 0), 4.1],
        [...D(2.4, 0.6), 2.9, ...D(5, 1.4), 2.1],
      ],
      (a, b, s) => tong(TIM, s * 0.92 + 0.06),
      { day: 3, dinh: 0.5 },
    );
    sung(-0.6, 0);
  };
  // bóng nhân đôi cần đúng dáng đầu của khung này: vẽ thêm một lượt lên mặt phụ
  const dauDac = new Set();
  if (n > 0.25) {
    const that = v.s;
    v.s = new Tranh(W, H).s;
    veDau();
    for (let b = 0; b < H; b++) for (let a = 0; a < W; a++) if (v.dac(a, b)) dauDac.add(a + b * W);
    v.s = that;
  }
  veDau();
  v.vien(0x120824, { sang: 0.7, khuat: 0.9 });
  const cham = (a, b, c) => v.px(...D(a, b).map(Math.floor), c);
  if (p.mat) {
    cham(1.6, -0.6, VANG[1]);
    cham(2.4, -0.6, VANG[n > 0.6 || p.huc ? 2 : 0]);
    for (const a of [0.8, 1.6, 2.4]) cham(a, -1.5, TIM[0]);
  } else for (const a of [1, 1.8, 2.6]) cham(a, -0.6, TIM[0]);
  cham(3.8, 2.6, NGA[2]);
  cham(3.8, 3.4, NGA[1]);
  cham(6, 0.6, TIM[0]);

  const trong = (a, b) => a > 1 && b > 1 && a < W - 2 && b <= DAT;
  // ống chân khói: đặc dần về mờ, loe thành cụm ở chỗ chạm đất
  const nam = p.nam ?? 0;
  for (const [i, c] of chan.entries()) {
    const [a0, b0] = c.gap;
    for (let j = 0; j <= 10; j++) {
      const s = j / 10;
      const a = a0 + (c.ban[0] - a0) * s + Math.sin((t + i * 0.25) * 2 * PI + s * 4) * 0.8 * s;
      const b = b0 + (c.ban[1] - b0) * s;
      const day = 1.7 - s * 0.5 + (c.cham && s > 0.8 ? 1.1 : 0);
      for (let m = -day; m <= day; m += 0.8)
        if (trong(a + m, b) && !v.dac(Math.round(a + m), Math.round(b)))
          v.phu(a + m, b, KHI[i > 1 ? 0 : s > 0.5 ? 1 : 0], (0.92 - s * 0.4) * (1 - nam * 0.5));
    }
  }
  // lõi ma khí trong ngực
  const L = T(3.2, 0.6);
  const rl = 1.2 + n * 1.6 + 0.4 * Math.sin(t * 2 * PI);
  if (id !== "chet" || k < 3)
    for (let b = -4; b <= 4; b++)
      for (let a = -4; a <= 4; a++) {
        const d = Math.hypot(a, b);
        if (d < rl && v.dac(Math.round(L[0] + a), Math.round(L[1] + b)))
          v.phu(L[0] + a, L[1] + b, d < rl * 0.5 ? VANG[1] : KHI[2], 0.85);
      }
  if (n > 0.5)
    // vết nứt sáng toả từ lõi
    for (let i = 0; i < 6; i++) {
      const gg = (i / 6) * 2 * PI + 0.3;
      for (let j = 2; j < 3 + n * 5; j++) {
        const [a, b] = [
          Math.round(L[0] + Math.cos(gg) * j + (j % 2)),
          Math.round(L[1] + Math.sin(gg) * j * 0.8),
        ];
        if (v.dac(a, b)) v.px(a, b, j < 4 ? VANG[1] : KHI[2]);
      }
    }
  // khói bốc quanh
  const day = id === "chet" ? 3 + k * 2 : n ? 12 : id === "chay" ? 9 : 5;
  for (let i = 0; i < day; i++) {
    const u = (t + bam(i, 3)) % 1;
    const a =
      hong[0] -
      4 +
      bam(i, 4) * 18 -
      (id === "chay" ? u * 7 : 0) +
      (n ? (bam(i, 5) - 0.5) * 12 * n : 0);
    const b = DAT - 4 - u * (id === "chet" ? 14 : 18);
    for (const [m, e] of [
      [0, 0],
      [1, 0],
      [0, 1],
      [1, 1],
    ])
      if (trong(a + m, b + e) && !v.dac(Math.round(a + m), Math.round(b + e)))
        v.phu(a + m, b + e, KHI[e ? 0 : 1], 0.7 * (1 - u * 0.6));
  }
  if (n > 0.25) {
    // bóng nhân đôi: cái đầu thứ hai của hồn trồi khỏi lưng, đè lên lưng nhưng không đè đầu thật (khung 36 không đủ chỗ cho cả thân)
    const [dx, dy] = [-Math.round(4 + 9 * Math.min(1, n)), -Math.round(2 * n)];
    const mat = [D(1.6, -0.6), D(2.4, -0.6)].map((q) => q.map(Math.floor).join());
    const co = (a, b) => dauDac.has(a + b * W);
    for (const i of dauDac) {
      const [a, b] = [i % W, Math.floor(i / W)];
      const [m, e] = [a + dx, b + dy];
      if (!trong(m, e) || co(m, e)) continue;
      if (mat.includes(`${a},${b}`)) v.phu(m, e, VANG[2], 1);
      else if (!co(a + 1, b) || !co(a - 1, b) || !co(a, b - 1) || !co(a, b + 1))
        v.phu(m, e, v.dac(m, e) ? TIM[1] : KHI[2], 0.85);
      else v.phu(m, e, KHI[2], 0.62);
    }
  }
  if (p.huc)
    vetCao(
      v,
      [22, 17],
      p.huc === 1 ? 11 : 11.6,
      0.7,
      p.huc === 1 ? -1 : -1.3,
      [KHI[1], VANG[2]],
      p.huc === 1 ? 3 : 2,
    );
  if (id === "trung")
    for (const [a, b, c] of [...Array(7)].map((_, i) => [
      26 - bam(i, 8) * 20,
      8 + bam(i, 9) * 18,
      KHI[i % 3],
    ]))
      if (trong(a, b)) v.phu(a, b, tron(c, 0xffffff, 0.2), 0.95 - t * 0.5);
  v.bong(16, DAT + 1, nam ? 13 : 9, 1.7, 60);
  return v.s;
}
export const PHAN_THAN_YEU_VUONG = {
  ma: "Q-12",
  w: W,
  h: H,
  rieng: "Phình ma khí",
  chu_thich:
    "Phân Thân Yêu Vương 36x36, 39 khung: chân khói, chạy kéo ma khí, cúi sừng húc hất, trúng đòn, chết sụp tan khói, thân căng nứt sáng, bóng đầu thứ hai trồi khỏi lưng rồi nhập lại; thú tím sừng ngà",
  ngay: "2026-12-24",
  soDo: SO_DO,
  ve,
};
