// Cốt Tượng (Q-09), 56x52: voi xương đứng dậy từ băng nguyên: lồng sườn rỗng, gai đốt sống phủ tuyết, chân cột, vòi là chuỗi đốt xương, hốc mắt than hồng.
// Đánh: chồm hai chân trước rồi GIẬM (khớp đòn đập đất của loài). Động tác riêng: RỐNG TUYẾT, vòi vươn lên trời, tuyết trên lưng rũ xuống.
import { bam, tong, Tranh } from "../so-sanh-opus-56/net.mjs";
import { he, xuong } from "./bon-chan.mjs";
import { buocChan, DONG_TAC } from "./dong-tac.mjs";
import { lopNho } from "./xuong-hat.mjs";
import { vetCao } from "./xuong-nguoi.mjs";

const W = 56;
const H = 52;
const DAT = 46;
const PI = Math.PI;
const XUONG = [0x4c3e38, 0x7c6a58, 0xa89478, 0xd0bf9c, 0xeee2c4, 0xfffaea];
const RONG = [0x140e14, 0x241a22, 0x382a30]; // khoang trong lồng sườn
const TUYET = [0xa8c4dc, 0xdcecf8, 0xffffff];
const THAN = [0xa81c10, 0xff5c28, 0xffd070];
const soK = (id) => DONG_TAC.find((d) => d.id === id).khung;
const SO_DO = {
  co_the: 1.1,
  haToiDa: 12.4,
  haThem: 3,
  dat: DAT,
  hong: [16, 25.6],
  vai: [32, 24.6],
  dui: [8.4, 8.2],
  tay: [8.4, 8.4],
  ban: [2.6, 2.6],
  co: [8.4, 0.16],
  chan: [33.4, 15.6, 30, 20],
  saiDi: 7,
  saiChay: 11,
  truDi: 0.68,
  truChay: 0.52,
  nhac: 2.6,
  di(k) {
    const t = (k % 8) / 8;
    return {
      y: -0.4 * Math.cos(t * 4 * PI),
      nghieng: 0.02 * Math.sin(t * 4 * PI),
      co_: -0.05 + 0.06 * Math.sin(t * 4 * PI),
      voi: [1.5 + 0.2 * Math.sin(t * 2 * PI), 0.05 + 0.08 * Math.cos(t * 2 * PI)],
      duoi: 0.4 * Math.sin(t * 2 * PI),
      chan: [0.25, 0, 0.75, 0.5].map((f) => buocChan(t - f, 0.68, 7, 2.6)),
    };
  },
  chay(k) {
    // voi không phi: bước rảo, chân chéo cùng nhấc, đầu cúi chĩa ngà
    const t = (k % 6) / 6;
    return {
      x: 0.6,
      y: -0.8 * Math.cos(t * 4 * PI),
      nghieng: -0.05 + 0.05 * Math.sin(t * 4 * PI),
      co_: -0.2,
      ham: 0.5,
      voi: [0.9 + 0.12 * Math.sin(t * 4 * PI), -0.16],
      duoi: 0.9,
      chan: [0, 0.5, 0.5, 0].map((f) => buocChan(t - f, 0.52, 11, 4)),
    };
  },
  danh(k, chan) {
    return [
      { y: 1, nghieng: -0.03, co_: -0.1, voi: [1.6, 0.12], chan: chan([0, 0, 0, 0]) },
      {
        x: -1.6,
        y: -0.4,
        nghieng: 0.24,
        co_: 0.12,
        ham: 0.4,
        voi: [0.4, -0.3],
        duoi: 0.5,
        chan: chan([1, 0, 1, 0], [5, 0, 3.6, 0], [0.5, 0, 0.4, 0]),
      },
      {
        x: -2.4,
        y: -1,
        nghieng: 0.42,
        co_: 0.16,
        ham: 1,
        voi: [-0.5, -0.3],
        duoi: 0.8,
        chan: chan([2, 0, 2, 0], [12, 0, 10, 0], [0.8, 0, 0.6, 0]),
      },
      {
        x: 0.6,
        y: 1.8,
        nghieng: -0.1,
        co_: -0.3,
        ham: 0.8,
        voi: [1.1, -0.1],
        duoi: 0.2,
        giam: 1,
        chan: chan([1.6, 0, 1.6, 0]),
      },
      {
        x: 0.4,
        y: 2.2,
        nghieng: -0.08,
        co_: -0.24,
        ham: 0.3,
        voi: [1.4, 0],
        giam: 2,
        chan: chan([1.6, 0, 1.6, 0]),
      },
      {
        x: 0.2,
        y: 0.8,
        nghieng: -0.02,
        co_: -0.06,
        voi: [1.5, 0.06],
        chan: chan([0.6, 0, 0.6, 0]),
      },
    ][k];
  },
  rieng(k, chan) {
    const n = [0.25, 0.7, 1, 1, 0.6, 0.15][k];
    return {
      y: 0.8 * (1 - n),
      nghieng: 0.06 * n,
      co_: 0.24 * n,
      ham: n,
      voi: [1.5 - 2.5 * n + (k === 3 ? 0.16 : 0), 0.06 - 0.12 * n],
      duoi: 0.9 * n,
      rong: k,
      chan: chan([0, 0, 0, 0]),
    };
  },
};
/** Vòi mặc định theo động tác: [góc gốc (y xuống dương), độ cong mỗi đốt]. */
const voiCua = (id, k, p) =>
  p.voi ??
  {
    tho: [1.5, [0.04, 0.1, 0.16, 0.1][k]],
    trung: [
      [-0.4, -0.2],
      [1, -0.2],
      [1.4, 0],
    ][k],
    chet: [
      [-0.5, -0.3],
      [0.6, -0.2],
      [1, -0.2],
      [0.8, -0.14],
      [0.7, -0.12],
      [0.7, -0.1],
    ][k],
  }[id];

function veChan(v, c, truoc, toi) {
  const m = (a, b, s) => tong(XUONG, s * 0.84 - toi + 0.02);
  const goi = [...c.gap, 2.9];
  lopNho(
    v,
    [
      [...c.goc, 3.4, ...c.gap, 2.3],
      [...c.gap, 2.3, c.co[0], c.co[1], 2.6],
    ],
    m,
    { day: 3, dinh: 0.4 },
  );
  lopNho(v, [goi], (a, b, s) => tong(XUONG, s * 0.95 - toi + 0.04), { day: 2.6, dam: 0.4 });
  // bàn chân cột, ba móng
  const y = c.ban[1] - 2.2;
  lopNho(v, [[c.ban[0] - 0.8, y, 2.7, c.ban[0] + 1, y, 2.7]], m, { day: 2.6, dam: 0.4 });
  for (const i of [-1.6, 0.6, 2.6]) v.px(c.ban[0] + i, c.ban[1] - 0.4, XUONG[toi ? 1 : 5]);
}

function ve(id, k0) {
  const k = k0 % soK(id);
  const t = k / soK(id);
  const v = new Tranh(W, H);
  const x = xuong(id, k, SO_DO);
  const { p, hong, vai, chan } = x;
  const g = Math.atan2(hong[1] - vai[1], vai[0] - hong[0]);
  const T = he([(hong[0] + vai[0]) / 2, (hong[1] + vai[1]) / 2], g);
  const nua = Math.hypot(vai[0] - hong[0], vai[1] - hong[1]) / 2;
  const san = (a, r = 1) => [a[0], Math.min(a[1], DAT - r + 0.6)];
  veChan(v, chan[2], true, 0.26);
  veChan(v, chan[3], false, 0.26);
  // đuôi: năm đốt xương rủ
  let q = T(-nua - 5, -3);
  let h = PI - 0.9 + (p.duoi ?? 0) * 0.5;
  for (let i = 0; i < 5; i++) {
    const m = san([Math.max(3.4, q[0] + Math.cos(h) * 2.6), q[1] + Math.sin(h) * 2.6], 1);
    lopNho(v, [[...q, 1.3 - i * 0.1, ...m, 1.1 - i * 0.1]], (a, b, s) => tong(XUONG, s * 0.8), {
      day: 1.4,
      dinh: 0.3,
    });
    q = m;
    h -= 0.16;
  }
  // khoang rỗng rồi bốn xương sườn cong ôm ra trước
  const tho = p.tho * 0.4;
  lopNho(
    v,
    [[...san(T(-nua * 0.7, 1.4), 7), 7 + tho, ...san(T(nua * 0.7, 1.4), 7.4), 7.4 + tho]],
    (a, b, s) => tong(RONG, s),
    { day: 5, dam: 0 },
  );
  for (let i = 0; i < 4; i++) {
    // mỗi sườn một vệt mảnh, giữa hai sườn hở khoang tối
    const u = -nua * 0.62 + i * nua * 0.42;
    const d = [];
    for (let j = 0; j <= 7; j++) {
      const s = j / 7;
      d.push(san(T(u + Math.sin(s * PI) * 1.6 - s * 1.4, -5 + s * (12.6 + tho)), 1));
    }
    v.net(
      d.map(([m, n]) => [m + 1, n]),
      (j) => XUONG[j < 4 ? 2 : 1],
    );
    v.net(d, (j) => XUONG[j < 2 ? 5 : j < 5 ? 4 : 3]);
  }
  // xương chậu, bả vai
  lopNho(
    v,
    [[...san(T(-nua - 0.6, 0), 5.6), 5.4, ...san(T(-nua + 1.4, 4), 3.4), 3]],
    (a, b, s) => tong(XUONG, s * 0.9),
    { day: 4, dinh: 0.6 },
  );
  lopNho(
    v,
    [[...san(T(nua + 0.4, -1), 5), 5, ...san(T(nua + 1.6, 4.6), 3.2), 3]],
    (a, b, s) => tong(XUONG, s * 0.92),
    { day: 4, dinh: 0.6 },
  );
  v.px(...T(-nua - 0.4, 0.6), RONG[2]);
  // sống lưng + gai từng đốt
  lopNho(
    v,
    [
      [...T(-nua - 3.4, -4.4), 2.1, ...T(0, -6.4 - p.gu * 0.4 + 1.6 * (p.nam ?? 0)), 2.4],
      [...T(0, -6.4 - p.gu * 0.4 + 1.6 * (p.nam ?? 0)), 2.4, ...T(nua + 3, -4.8), 2.3],
    ],
    (a, b, s) => tong(XUONG, s * 0.95),
    { day: 2.4, dinh: 0.5 },
  );
  const rung = p.rong > 2 || id === "chet" ? 1 : 0; // tuyết đã rũ
  for (let i = 0; i < 7; i++) {
    const u = -nua - 2 + i * ((nua * 2 + 4) / 6);
    const y0 = -6.4 + 1.6 * (p.nam ?? 0) - Math.cos((u / (nua + 3)) * 1.3) * 1.4;
    v.da(
      [
        T(u - 1.5, y0),
        T(u - 1.1, y0 - (4.6 - Math.abs(i - 3) * 0.4) * (1 - 0.36 * (p.nam ?? 0))),
        T(u + 1.4, y0),
      ],
      (a, b) => XUONG[(a + b) % 4 === 0 ? 3 : 4],
    );
    if (!rung)
      for (let j = -1.6; j <= 1.8; j += 0.7) {
        v.px(...T(u + j + 1.2, y0 - 0.2), TUYET[2]);
        v.px(...T(u + j + 1.2, y0 + 0.8), TUYET[j > 0.6 ? 0 : 1]);
      }
  }
  veChan(v, chan[1], false, 0);
  veChan(v, chan[0], true, 0);

  // đầu: sọ vòm cao, hàm, ngà cong, vòi chuỗi đốt
  const dau = san([Math.min(x.dau[0], W - 14), Math.max(10, x.dau[1])], 6.4);
  const D = he(dau, x.gocDau);
  const [v0, vc] = voiCua(id, k, p);
  const nga = (dx, toi) => {
    let a = D(3.4 + dx, 5.4);
    let gn = 0.95 - x.gocDau;
    for (let i = 0; i < 6; i++) {
      const b = [
        Math.min(W - 3.4, a[0] + Math.cos(gn) * 1.9),
        Math.min(DAT - 0.4, a[1] + Math.sin(gn) * 1.9),
      ];
      lopNho(
        v,
        [[...a, 1.5 - i * 0.18, ...b, 1.3 - i * 0.18]],
        () => XUONG[toi ? 3 : i > 3 ? 5 : 4],
        { dam: 0.3, day: 1, dinh: 0.2 },
      );
      a = b;
      gn -= 0.34;
    }
  };
  nga(1.6, true);
  let c = D(5.4, 3);
  let gv = v0;
  const dot = [];
  for (let i = 0; i < 8; i++) {
    const b = [
      Math.max(4, Math.min(W - 4, c[0] + Math.cos(gv) * 2.5)),
      Math.max(3.4, Math.min(DAT - 1.2, c[1] + Math.sin(gv) * 2.5)),
    ];
    dot.push([c, b, 2.3 - i * 0.16]);
    c = b;
    gv += vc;
  }
  for (const [i, [a, b, r]] of dot.entries())
    lopNho(v, [[...a, r, ...b, r * 0.86]], (m, n, s) => tong(XUONG, s * 0.9 - (i % 2 ? 0.14 : 0)), {
      dam: 0.7,
      day: 1.8,
      dinh: 0.3,
    });
  const ha = (p.ham ?? 0) * 2;
  lopNho(
    v,
    [[...san(D(-0.6, 5.4 + ha), 2), 2, ...san(D(3, 6.4 + ha), 1.6), 1.5]],
    (a, b, s) => tong(XUONG, s * 0.74),
    { day: 1.8 },
  );
  lopNho(
    v,
    [
      [...D(-1.2, -1.6), 5.8],
      [...D(3, 1.8), 4, ...D(5.2, 3), 2.7],
    ],
    (a, b, s) => tong(XUONG, s * 0.92 + 0.04),
    { day: 4.4, dinh: 0.7 },
  );
  nga(0, false);
  if (!rung)
    for (let i = -4; i <= 2; i++)
      for (const j of [0, 1]) v.px(...D(i, -7 + Math.abs(i + 1) * 0.5 + j), TUYET[j ? 1 : 2]);
  v.vien(0x18101a, { sang: 0.72, khuat: 0.92 });

  // hốc mắt, hốc mũi, vết nứt
  const cham = (a, b, m) => v.px(...D(a, b).map(Math.floor), m);
  for (let i = -2; i <= 2; i++)
    for (let j = -2; j <= 2; j++) if (Math.hypot(i, j) < 2.5) cham(1.4 + i, -0.6 + j, RONG[0]);
  if (p.mat || id === "chet") {
    const tat = id === "chet" ? k : 0;
    if (tat < 4) {
      cham(1.8, -0.6, tat > 2 ? THAN[0] : THAN[1]);
      cham(2.6, -0.6, THAN[tat > 1 ? 0 : 1]);
      if (tat < 2) cham(1.8, -1.4, THAN[2]);
    }
  }
  cham(6, 1.4, RONG[1]);
  cham(6.6, 2.2, RONG[1]);
  for (const [a, b] of [
    [-3.6, -3.4],
    [-3, -2.4],
    [-3.6, -1.4],
    [-2.8, -0.6],
  ])
    cham(a, b, XUONG[1]);

  // hiệu ứng
  const trong = (a, b) => a > 1 && b > 1 && a < W - 2 && b <= DAT + 1;
  if (p.giam) {
    const q0 = p.giam === 1 ? 6 : 11;
    for (let i = 0; i < 16; i++) {
      const s = i % 2 ? 1 : -1;
      const [a, b] = [34 + s * (q0 + bam(i, 2) * 7), DAT - bam(i, p.giam) * (p.giam === 1 ? 9 : 5)];
      for (const [m, n] of [
        [0, 0],
        [1, 0],
        [0, -1],
      ])
        if (trong(a + m, b + n)) v.phu(a + m, b + n, i % 3 ? TUYET[1] : XUONG[2], 0.9);
    }
    if (p.giam === 1) vetCao(v, [33, DAT - 2], 17, -0.5, 0.05, [TUYET[0], TUYET[2]], 2.6);
  }
  if (p.rong > 0 && p.rong < 5) {
    // tuyết rũ khỏi lưng, sóng rống toả từ chót vòi
    for (let i = 0; i < 16; i++) {
      const [a, b] = [8 + i * 2.1, 17 + (p.rong - 1) * 7 + bam(i, 5) * 7];
      if (trong(a, b) && b < DAT) {
        v.phu(a, b, TUYET[2], 0.95);
        v.phu(a + 1, b, TUYET[1], 0.7);
      }
    }
    const cv = dot.at(-1)[1];
    if (p.rong > 1 && p.rong < 4)
      for (const r of [4, 7])
        for (let i = -4; i <= 4; i++) {
          const gg = gv + i * 0.16;
          const [a, b] = [cv[0] + Math.cos(gg) * r, cv[1] + Math.sin(gg) * r];
          if (trong(a, b) && !v.dac(Math.round(a), Math.round(b)))
            v.phu(a, b, TUYET[1], 0.85 - r * 0.05);
        }
  }
  if (id === "trung" || (id === "chet" && k > 0 && k < 5))
    for (let i = 0; i < 9; i++) {
      // mảnh xương vụn
      const gg = -PI * bam(i, 6);
      const r = 10 + t * 14 + bam(i, 7) * 6;
      const [a, b] = [26 + Math.cos(gg) * r, 26 + Math.sin(gg) * r * 0.8 + t * 12];
      if (trong(a, b) && trong(a + 1, b)) {
        v.px(a, b, XUONG[4]);
        v.px(a + 1, b, XUONG[2]);
      }
    }
  v.bong(27, DAT + 1, id === "chet" && k > 2 ? 24 : 20, 2.2, 78);
  return v.s;
}
export const COT_TUONG = {
  ma: "Q-09",
  w: W,
  h: H,
  rieng: "Rống tuyết",
  chu_thich:
    "Cốt Tượng 56x52, 39 khung: bước cột nặng, rảo chân chĩa ngà, chồm hai chân trước rồi giậm đất, trúng đòn văng vụn, chết sụp, vươn vòi rống rũ tuyết; voi xương lồng sườn rỗng",
  ngay: "2026-12-24",
  soDo: SO_DO,
  ve,
};
