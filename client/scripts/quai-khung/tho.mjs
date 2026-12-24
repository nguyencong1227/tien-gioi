// Linh Thố (Q-01), 32x32, bảy động tác. Thỏ trắng ngà: mông tròn to, tai dài đung đưa TRỄ sau thân, đuôi bông, đốm linh quang trên trán.
// Thỏ không bước mà NHẢY: hai chân sau cùng đạp, bay, hai chân trước đón rồi chân sau đáp vượt lên. Đòn đánh riêng: tung cước hai chân sau.
// Động tác riêng: đứng hai chân nghe ngóng, linh quang trên trán loé sáng.
import { tong, Tranh } from "../so-sanh-opus-56/net.mjs";
import { he, lop, xuong } from "./bon-chan.mjs";
import { buocChan } from "./dong-tac.mjs";

const R = [0x6a5450, 0x9c8474, 0xc9b498, 0xe8dabf, 0xf8f0de, 0xffffff];
const VIEN = 0x2e2430;
const LINH = 0x58e0c0;
const TAU = Math.PI * 2;

/** Một chu kì nhảy: `t` 0..1, `tru` phần chạm đất, `sai` quãng lùi, `bay` độ cao thân. */
function nhay(t, tru, sai, bay, vuon) {
  const cao = Math.max(0, Math.sin((t - tru + 0.06) * TAU * 0.98)); // vọt lên ngay khi chân sau rời đất
  const thu = Math.cos((t - 0.1) * TAU); // 1: thu mình, -1: vươn dài
  return {
    y: 1.1 * Math.max(0, thu) - bay * cao,
    co: -vuon * thu,
    gu: 1.1 * thu,
    nghieng: 0.26 * Math.cos((t - tru) * TAU),
    co_: -0.12 * thu,
    dau: -0.18 * Math.cos((t - tru) * TAU),
    tai: 0.45 - 0.45 * Math.cos((t - tru + 0.32) * TAU),
    chan: [0.52, 0, 0.58, 0.03].map((f) => buocChan(t - f, tru, sai, bay * 0.9 + 1)),
  };
}

export const SO_DO = {
  co_the: 0.62,
  haToiDa: 4.2,
  dat: 27.4,
  hong: [11, 20.6],
  vai: [18, 20.8],
  dui: [3.7, 3.6],
  tay: [2.7, 2.8],
  ban: [1.7, 1.5],
  co: [4.9, 0.74],
  chan: [19.4, 11.6, 17.8, 13],
  saiDi: 4.6,
  saiChay: 6.4,
  truDi: 0.4,
  truChay: 0.34,
  nhac: 2,
  tho(k) {
    return [
      { tai: 0.1 },
      { tho: 0.6, y: -0.25, tai: 0, dau: 0.03 },
      { tho: 1, y: -0.5, tai: 0.05, tai2: 0.5, dau: 0.06 }, // vẩy một tai
      { tho: 0.5, y: -0.2, tai: 0.2, tai2: 0.1 },
    ][k % 4];
  },
  di: (k) => nhay((k % 8) / 8, 0.4, 4.6, 3.4, 0.9),
  chay: (k) => nhay((k % 6) / 6, 0.34, 6.4, 4.4, 1.6),
  danh(k, chan) {
    return [
      { x: -0.6, y: 1.8, co: -1, gu: 0.8, co_: -0.2, tai: 0.6, chan: chan([0, 0, 0, 0]) },
      {
        x: -0.8,
        y: 0.2,
        nghieng: 0.5,
        co: -0.6,
        tai: 0.9,
        chan: chan([0, 0.6, 0, 0.6], [3.6, 0, 3, 0]),
      },
      {
        x: -1.4,
        y: -2.6,
        nghieng: 0.86,
        gu: -0.6,
        co_: -0.2,
        dau: -0.3,
        tai: 0.8,
        dap: 1,
        chan: chan([-1, 9, -2, 8], [10, 7, 9, 4.6], [0, -0.9, 0, -0.9]),
      },
      {
        x: -0.6,
        y: -2,
        nghieng: 0.7,
        gu: -0.8,
        co_: -0.2,
        dau: -0.3,
        tai: 0.3,
        dap: 2,
        chan: chan([-0.6, 12.6, -1.6, 11.8], [9, 8.4, 8, 6], [0, -1.1, 0, -1.1]),
      },
      { x: 0, y: 1.2, nghieng: 0.1, co: -0.8, gu: 0.8, tai: 0.1, chan: chan([0.4, 1.4, 0, 1]) },
      { y: 0.6, tai: 0.3, gu: 0.3, chan: chan([0, 0.4, 0, 0.2]) },
    ][k];
  },
  rieng(k, chan) {
    const dung = (nghieng, m) => ({
      nghieng,
      x: -1.2 * m,
      y: -0.3 * m,
      gu: -0.4 * m,
      dau: -0.5 * m,
      co_: -0.1 * m,
      chan: chan(
        [-1.6 * m, 1.4 * m, -2 * m, 1.4 * m],
        [6 * m, 0, 5.4 * m, 0],
        [0.6 * m, 0, 0.6 * m, 0],
      ),
    });
    return [
      { ...dung(0.3, 0.35), tai: 0.3 },
      { ...dung(0.66, 0.85), tai: 0.1, loe: 0.3 },
      { ...dung(0.76, 1), tai: 0, tai2: 0.4, loe: 0.7 },
      { ...dung(0.78, 1), tai: 0.4, tai2: 0, loe: 1, dau: -0.36 },
      { ...dung(0.7, 0.9), tai: 0.1, tai2: 0.2, loe: 0.5 },
      { ...dung(0.24, 0.3), tai: 0.4, loe: 0.1 },
    ][k];
  },
};

function chanSau(v, c, toi) {
  // đùi tròn to, bàn chân DÀI nằm bẹt: gót ở sau, mũi ở trước
  const q = Math.cos(c.g);
  const z = Math.sin(c.g);
  v.khoi(
    [
      [...c.goc, 2.9, ...c.gap, 1.9],
      [...c.gap, 1.7, ...c.co, 1],
      [
        c.ban[0] - 1.6 * q,
        c.ban[1] - 0.7 - 1.6 * z,
        1,
        c.ban[0] + 2 * q,
        c.ban[1] - 0.6 + 2 * z,
        0.9,
      ],
    ],
    (x, y, s) => tong(R, s * 0.84 - toi + (y > c.ban[1] - 1.8 ? 0.12 : 0)),
    { dinh: 0.5, day: 3 },
  );
}
function chanTruoc(v, c, toi) {
  v.khoi(
    [
      [...c.goc, 1.7, ...c.gap, 1.15],
      [...c.gap, 1.1, ...c.co, 0.85],
      [...c.co, 0.85, c.ban[0] + 0.7, c.ban[1] - 0.5, 0.9],
    ],
    (x, y, s) => tong(R, s * 0.84 - toi + 0.05),
    { dinh: 0.5, day: 2 },
  );
}

export function veTho(id, k) {
  const v = new Tranh(32, 32);
  const x = xuong(id, k, SO_DO);
  const { p, hong, vai, lung, dau } = x;
  const nam = p.nam ?? 0;
  lop(v, (t) => chanSau(t, x.chan[3], 0.3), { dam: 0 });
  lop(v, (t) => chanTruoc(t, x.chan[2], 0.3), { dam: 0 });
  // đuôi bông
  const ngang = Math.atan2(vai[1] - hong[1], vai[0] - hong[0]);
  const dx = hong[0] - Math.cos(ngang) * 4.6;
  const dy = Math.min(hong[1] - Math.sin(ngang) * 4.6 - 0.4, SO_DO.dat - 2);
  lop(v, (t) =>
    t.khoi(
      [
        [dx, dy, 1.9],
        [dx - 0.8, dy - 0.7, 1.3],
      ],
      (a, b, s) => tong(R, s * 0.6 + 0.42),
      { dinh: 0.4, day: 2 },
    ),
  );
  // thân quả trứng: mông tròn cao, vai thấp
  lop(v, (t) =>
    t.khoi(
      [
        [hong[0], hong[1], 4.2, lung[0], lung[1], 3.8],
        [lung[0], lung[1], 3.8, vai[0], vai[1] + 0.2, 3.3 + p.tho * 0.4],
        [vai[0], vai[1] - 0.4, 3, dau[0] - 0.8, dau[1] + 0.8, 2.4],
      ],
      (a, b, s) => {
        const w = -(a + 0.5 - hong[0]) * Math.sin(ngang) + (b + 0.5 - hong[1]) * Math.cos(ngang);
        return tong(R, s * 0.86 + (w < -2.4 ? -0.12 : w > 1.8 ? 0.14 : 0));
      },
      { dinh: 0.8, day: 4.4 },
    ),
  );
  lop(v, (t) => chanSau(t, x.chan[1], 0.03), { dam: 0.34 });
  lop(v, (t) => chanTruoc(t, x.chan[0], 0), { dam: 0.34 });

  const D = he(dau, x.gocDau);
  // tai dài hai đốt: gốc đi theo đầu, chóp ngả trễ ra sau theo `tai`
  const tai = (ox, nga, mau, long) => {
    const a1 = 1.62 + nga * 0.9;
    const m = [ox + Math.cos(a1) * 3.4, -2 - Math.sin(a1) * 3.4];
    const a2 = a1 + 0.1 + nga * 0.55;
    const c = [m[0] + Math.cos(a2) * 3.4, m[1] - Math.sin(a2) * 3.4];
    const [G, M, C] = [D(ox, -2), D(...m), D(...c)];
    v.khoi(
      [
        [...G, 0.95, ...M, 1.35],
        [...M, 1.35, ...C, 0.55],
      ],
      (a, b, s) => tong(R, s * 0.8 + mau),
      { dinh: 0.35, day: 1.6 },
    );
    if (long)
      v.net(
        [D(ox + 0.1, -3), M, [(M[0] + C[0]) / 2, (M[1] + C[1]) / 2]].map((q) => q.map(Math.floor)),
        0xf0a6b0,
      );
  };
  tai(1.3, p.tai * 0.9 - 0.12 + nam * 0.7, -0.26, false);
  lop(
    v,
    (t) =>
      t.khoi(
        [
          [...D(0, 0), 3.1],
          [...D(1.8, 0.8), 2.2],
          [...D(-0.4, 1.2), 2.4],
        ],
        (a, b, s) => {
          const w =
            (a + 0.5 - dau[0]) * Math.sin(x.gocDau) + (b + 0.5 - dau[1]) * Math.cos(x.gocDau);
          return tong(R, s * 0.84 + (w > 1 ? 0.2 : 0.02));
        },
        { dinh: 0.5, day: 3 },
      ),
    { dam: 0.3 },
  );
  tai(-0.7, Math.max(p.tai, p.tai2 ?? 0) + nam * 0.5, 0.06, true);
  v.vien(VIEN, { sang: 0.74, khuat: 0.9 });

  const cham = (a, b, c) => v.px(...D(a, b).map(Math.floor), c);
  if (p.mat) {
    cham(1.7, -0.6, 0x7a1224);
    cham(1.7, 0.4, 0xe8304a);
    cham(0.8, -0.6, 0xffffff);
  } else {
    cham(0.9, 0.2, R[0]);
    cham(1.8, 0.4, R[0]);
  }
  cham(3.6, 0.7, 0xf08c98);
  cham(0.6, 1.6, 0xf6c4c0);
  if (p.ham > 0.3) cham(3, 2.2, 0x9a3848);
  // đốm linh quang trên trán
  cham(0.9, -2.4, LINH);
  if (p.loe) {
    const [lx, ly] = D(0.9, -2.4).map(Math.floor);
    v.px(lx, ly, p.loe > 0.6 ? 0xffffff : 0xb8fff0);
    const r = Math.round(1 + p.loe * 3);
    for (let i = 1; i <= r; i++)
      for (const [a, b] of [
        [1, 0],
        [-1, 0],
        [0, -1],
        [0, 1],
      ])
        if (v.s.inside(lx + a * i, ly + b * i))
          v.phu(lx + a * i, ly + b * i, LINH, 0.75 - (i / (r + 1)) * 0.55);
  }
  // vệt gió của cú đạp
  if (p.dap) {
    const [a, b] = x.chan[1].ban;
    for (const o of [-2.4, 0, 2.4])
      for (let i = 1; i < 3 + p.dap; i++) {
        const [gx, gy] = [Math.floor(a - i * 1.2 - 1), Math.floor(b + o + i * 0.7)];
        if (v.s.inside(gx, gy) && !v.dac(gx, gy)) v.phu(gx, gy, 0xffffff, 0.6 - i * 0.1);
      }
  }
  const cao = Math.max(0, SO_DO.dat - Math.max(...x.chan.map((c) => c.ban[1])));
  v.bong((hong[0] + vai[0]) / 2 + 0.4, 28.2, 8.6 - cao * 0.5 + nam, 1.5, 76);
  return v.s;
}

export const THO = {
  ma: "Q-01",
  w: 32,
  h: 32,
  rieng: "Nghe ngóng",
  chu_thich:
    "Linh Thố 32x32, 39 khung: thở, nhảy đi, phóng chạy, tung cước hai chân sau, trúng đòn, chết, đứng hai chân nghe ngóng loé linh quang; tai dài đung đưa trễ",
  ngay: "2026-12-24",
  soDo: SO_DO,
  ve: veTho,
};
