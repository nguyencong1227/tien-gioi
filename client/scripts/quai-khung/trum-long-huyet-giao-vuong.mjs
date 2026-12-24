// Long Huyết Giao Vương (T-11), 94x82: TRÙM nhỏ, giao đỏ mận còn một dòng long huyết. Mình thon cao, ngực ưỡn; bờm lửa huyết chảy từ gáy xuống lưng, mạch long huyết sáng chạy dọc sườn, đầu mới nhú hai mầm sừng ngà.
// Đánh: dựng mình bằng hai chân sau rồi giậm sập xuống, đất nứt phun huyết quang. Động tác riêng: YÊU HUYẾT TÁI SINH, huyết từ đất tụ về ngực, cặp sừng rồng bằng huyết quang mọc trên hai mầm.
import { bam, tong, Tranh } from "../so-sanh-opus-56/net.mjs";
import { lop } from "./bon-chan.mjs";
import { gai } from "./trum-thu.mjs";
import { bongGiao, veChanGiao, veDauGiao, veMatGiao, xuongGiao } from "./xuong-giao.mjs";
import { theMoi, veDai } from "./xuong-nguoi.mjs";
import { chanGai, toThan } from "./xuong-ran.mjs";

const W = 94;
const H = 82;
const DAT = 76;
const DO = [0x1c0612, 0x360c20, 0x541830, 0x762642, 0x9a3a56, 0xc05e74, 0xe49aa0];
const BUNG = [0x8c5448, 0xc08c70, 0xe8c4a0, 0xfcecd0];
const BOM = [0x8c1428, 0xd02838, 0xf4583c, 0xfc9c58, 0xffe0a0];
const HUYET = [0x74081c, 0xc0142c, 0xf43c48, 0xff8c80, 0xffe8d0];
const NGA = [0x8c7450, 0xc8b080, 0xf0e0b4, 0xffffff];

const SO_DO = {
  rong: W,
  co_the: 1.4,
  dat: DAT,
  hong: [30, 55.6],
  vai: [51.6, 52],
  dui: [11, 10.4],
  tay: [11.4, 10.8],
  co: [26, 1.2],
  ban: [3.6, 3.2],
  chan: [54, 28, 59.6, 33.4],
  saiDi: 13,
  saiChay: 20,
  nhac: 4.8,
  uon: 2,
  haToiDa: 13,
  dauSan: 65,
  coCong: 1.3,
  duoi: { dai: [6.4, 6.2, 6, 5.6, 5.2, 4.8], goc: -0.16, cong: 0.34, song: 0.22 },
  r: { chot: 1.8, hong: 7.4, bung: 7.6, vai: 8.4, co: 5.2 },
  // thu mình -> dựng lên -> cao nhất -> giậm sập -> đất phun -> thu
  danh: (k, chan) =>
    [
      { x: -2, y: 2.6, nghieng: -0.04, co_: 0.1, dau: -0.1, duoi: 0.1, chan: chan([0, 0, 0, 0]) },
      {
        x: -4,
        y: 0,
        nghieng: 0.36,
        co_: 0.1,
        dau: -0.3,
        ham: 0.4,
        duoi: -0.1,
        chan: chan([-1, 0, 1, 0], [10, 0, 7, 0], [0.7, 0, 0.6, 0]),
      },
      {
        x: -4,
        y: -1,
        nghieng: 0.56,
        co_: 0,
        dau: -0.34,
        ham: 1,
        duoi: -0.2,
        chan: chan([2, 0, 3, 0], [19, 0, 14, 0], [0.8, 0, 0.6, 0]),
      },
      {
        x: 2,
        y: 4,
        nghieng: -0.14,
        co_: -0.34,
        dau: 0,
        ham: 0.9,
        duoi: 0.5,
        dap: 1,
        chan: chan([6, 0, 5, 0]),
      },
      {
        x: 1,
        y: 3,
        nghieng: -0.08,
        co_: -0.24,
        dau: 0,
        ham: 0.6,
        duoi: 0.36,
        dap: 2,
        chan: chan([6, 0, 5, 0]),
      },
      { x: 0, y: 1, co_: -0.1, dau: 0, duoi: 0.1, dap: 3, chan: chan([2, 0, 1.6, 0]) },
    ][k],
  rieng: (k, chan) => {
    const n = [0.5, 1, 1, 0.8, 0.7, 0.2][k];
    return {
      y: [2.6, 4.4, 4, 1, 0.6, 0.4][k],
      nghieng: [-0.04, -0.06, 0, 0.12, 0.14, 0.02][k],
      co_: [-0.2, -0.36, -0.2, 0.06, 0.1, 0][k],
      dau: [-0.2, -0.3, -0.16, 0.2, 0.3, 0][k],
      ham: [0, 0, 0.2, 0.8, 1, 0.1][k],
      tho: 1.6 * n,
      duoi: [0.05, 0.1, 0.2, 0.3, 0.36, 0.1][k],
      tu: k + 1,
      chan: chan([1.6 * n, -1.6 * n, 1.6 * n, -1.6 * n]),
    };
  },
};

const giu = ([a, b]) => [Math.max(2, Math.min(W - 3, a)), Math.max(2, Math.min(DAT + 0.6, b))];

/** Giọt huyết trên đường bay từ đất `a` vòng ra ngoài (phình `phinh`) rồi tụ về `b`; `q` 0..1 quãng đã bay. Đầu tròn viền sẫm, đuôi mảnh kéo theo đường. */
function giot(v, a, b, phinh, q, r) {
  const o = (f) => {
    const e = Math.max(0, f);
    return [
      a[0] + (b[0] - a[0]) * e ** 1.6 + phinh * Math.sin(Math.PI * e ** 0.8),
      a[1] + (b[1] - a[1]) * e ** 0.85,
    ];
  };
  const cham = ([x, y], c) => {
    if (x > 2 && x < W - 3 && y > 2 && y < DAT + 0.6) v.px(Math.floor(x), Math.floor(y), c);
  };
  for (let i = 14; i > 0; i--) cham(o(q - i * 0.016), HUYET[i > 9 ? 1 : i > 4 ? 2 : 3]);
  const [x, y] = o(q);
  for (let d = -r - 1; d <= r + 1; d++)
    for (let c = -r - 1; c <= r + 1; c++) {
      const l = Math.hypot(c, d);
      if (l <= r + 0.9)
        cham([x + c, y + d], HUYET[l > r ? 0 : c + d < -r * 0.5 ? 4 : l < r * 0.6 ? 3 : 2]);
    }
}

function ve(id, k0) {
  const v = new Tranh(W, H);
  const x = xuongGiao(id, k0, SO_DO);
  const { p, chan, diem, t, k } = x;
  const chet = id === "chet" ? k : 0;
  const nam = chet > 2;
  const tu = p.tu ?? 0;
  const ruc = tu > 2 && tu < 6 ? 1 : p.dap === 1 || p.ham > 0.8 ? 0.7 : 0; // bờm bùng, mạch rực
  const CH = { R: DO, vuot: [0x8c7450, 0xe0cc98, 0xffffff], r: 4.1 };
  veChanGiao(v, chan[2], { ...CH, truoc: true, toi: 0.2 });
  veChanGiao(v, chan[3], { ...CH, truoc: false, toi: 0.2 });
  const chu = toThan(v, x, ({ s, dai, ngang, sang }) => {
    if (ngang > 0.4) return tong(BUNG, sang * 0.84 + 0.14 - (Math.round(dai) % 5 === 0 ? 0.28 : 0));
    // mạch long huyết: một đường gấp nhẹ dọc sườn, xung sáng chạy từ đuôi lên đầu
    const giua = 0.12 + 0.13 * Math.sin(dai * 0.42);
    const l = Math.abs(ngang - giua);
    if (s > 0.08 && l < 0.2) {
      const xung = Math.sin((t - dai / 48) * 2 * Math.PI);
      if (chet > 3) return HUYET[l < 0.1 ? 1 : 0];
      if (l < 0.1) return HUYET[ruc || xung > 0.35 ? 4 : xung > -0.4 ? 3 : 2];
      return HUYET[ruc || xung > 0.35 ? 2 : 1];
    }
    const hang = Math.floor((ngang + 1) * 4);
    const e = (((dai + (hang % 2) * 2) % 4) + 4) % 4;
    return tong(DO, sang * 0.92 + 0.06 - (e < 1 ? 0.13 : 0));
  });

  // bờm lửa huyết: từng lọn thuôn mọc dọc sống lưng, dài nhất ở gáy, ngả về sau và lượn theo gió
  const dai = diem.at(-1).dai;
  const lon = [];
  for (let i = 0; i < 13; i++) {
    const f = 0.3 + (i / 12) * 0.66;
    const g = chanGai(v, x, chu, dai * f);
    if (g) lon.push({ g, f, i });
  }
  for (const { g, f, i } of lon) {
    const goc = Math.atan2(-g.t[1], -g.t[0]); // hướng về đuôi
    const mo = (0.8 + ruc * 0.3) * (nam ? 0.5 : 1);
    const d = goc + mo + 0.12 * Math.sin((t - f * 1.4) * 2 * Math.PI);
    const l = (5.4 + 6.4 * f ** 1.6) * (1 + ruc * 0.2) * (nam ? 0.7 : 1) * (i % 2 ? 0.8 : 1);
    veDai(
      v,
      giu([g.x - g.u[0], g.y + 1 - g.u[1]]),
      [l * 0.4, l * 0.36, l * 0.34],
      d,
      d - 0.5,
      [2.5, 0.4],
      nam ? BOM.slice(0, 4) : BOM,
      DAT,
      0.3,
    );
  }

  // chót đuôi: ngọn lửa huyết ba lưỡi chập gốc
  {
    const q = diem[1];
    const g = Math.atan2(-q.t[1], -q.t[0]);
    const lay = nam ? 0 : 0.2 * Math.sin((t + 0.2) * 2 * Math.PI);
    const o = [Math.max(6, q.x), Math.min(DAT - 3, q.y)];
    for (const [e, l] of [
      [0.5, 3],
      [-0.42, 3],
      [0, 4.2],
    ])
      veDai(
        v,
        o,
        [l, l, l * 0.8],
        g + e * 0.6 + lay * 0.4,
        g + e + 0.5 + lay,
        [2.8, 0.4],
        BOM,
        DAT,
        0.25,
      );
  }
  veChanGiao(v, chan[1], { ...CH, truoc: false });
  veChanGiao(v, chan[0], { ...CH, truoc: true });
  // lọn lửa nhỏ sau khuỷu
  for (const c of [chan[1], chan[0]])
    gai(
      v,
      DAT,
      [c.gap[0] - 1.6, Math.min(DAT - 4, c.gap[1])],
      Math.PI + 0.35 + (nam ? 0 : 0.14 * Math.sin(t * 2 * Math.PI)),
      6,
      1.9,
      [BOM[1], BOM[2], BOM[3], BOM[4]],
    );

  const u = 7;
  const mam = (D, dx, mo) => {
    // mầm sừng: ngắn, tù, còn bọc gốc nhung đỏ
    const Q = [
      [0, -5.2, 2.2],
      [-2.4, -8.6, 1.8],
      [-3.4, -11.4, 0.9],
    ].map(([a, b, r]) => [...giu(D(a + dx, b)), r]);
    lop(
      v,
      (m) =>
        m.khoi(
          Q.slice(1).map((q, i) => [...Q[i], ...q]),
          (a, b, s) =>
            Math.hypot(a - Q[0][0], b - Q[0][1]) < 2.8
              ? tong(BOM, s * 0.6)
              : tong(NGA, s * 0.95 - (mo ? 0.22 : 0)),
          { dinh: 0.4, day: 2.4 },
        ),
      { dam: 0.25 },
    );
  };
  const D = veDauGiao(v, x, {
    R: DO,
    BUNG,
    u,
    mom: 0.86,
    sau: (_, D) => {
      mam(D, 3.4, true);
      // bờm gáy: năm lọn dài hất ra sau
      const g = Math.PI + 0.1 - x.gocDau;
      for (const [a, b, e, l] of [
        [-3, -5, 0.42, 5],
        [-4, 4.4, -0.62, 4],
        [-4.6, -2.4, 0.2, 5.6],
        [-4.8, 2.4, -0.3, 4.8],
        [-5, 0, -0.04, 5.8],
      ])
        veDai(
          v,
          D(a, b),
          [l, l, l * 0.8],
          g + e * (1 + ruc * 0.5),
          g + e * 0.4 + 0.24 * Math.sin((t + e) * 2 * Math.PI) + (nam ? -0.4 : 0.2),
          [2.8, 0.4],
          BOM,
          DAT,
          0.3,
        );
    },
    truoc: (_, D) => mam(D, -1, false),
  });
  v.vien(0x14040c, { sang: 0.8, khuat: 0.94 });
  veMatGiao(v, x, D, {
    R: DO,
    u,
    mom: 0.86,
    mat: [0xf4583c, 0xfff4b0, 0x3c0410],
    rau: { dai: nam ? 7 : 15, mau: [BOM[3], BOM[2]] },
    dat: DAT,
  });
  // mắt vàng rực có quầng đỏ, nanh ló
  if (p.mat)
    for (const [a, b, c] of [
      [0.28, -0.14, 0xf43c48],
      [0.42, -0.16, 0xffd860],
      [0.56, -0.16, 0xfff8d0],
      [0.7, -0.14, 0x3c0410],
      [0.84, -0.08, 0xffd860],
      [0.5, 0.02, 0xf4583c],
    ])
      v.px(...D(a * u, b * u).map(Math.floor), c);
  if (p.ham < 0.25)
    for (const a of [5.4, 10.4]) {
      v.px(...giu(D(a, 0.72 * u)).map(Math.floor), 0xffffff);
      v.px(...giu(D(a, 0.72 * u + 1)).map(Math.floor), 0xe8d8c0);
    }

  if (p.dap) {
    // giậm: vết nứt loang hai bên, cột huyết quang nhọn dựng dọc vết nứt
    const cao = [0, 0.7, 1, 0.34][p.dap];
    const xa = [0, 0.6, 1, 1][p.dap];
    for (const [a, l, g] of [
      [71, 15, -1.5],
      [79, 21, -1.35],
      [87, 13, -1.15],
      [66, 9, -1.7],
      [75, 11, -1.6],
      [83, 10, -1.3],
    ])
      if ((a - 60) / 30 < xa)
        gai(v, DAT, [a, DAT + 0.4], g, l * cao, 2.6, [HUYET[1], HUYET[2], HUYET[3], HUYET[4]]);
    for (let a = 58; a < 58 + 33 * xa; a++) {
      const b = DAT - (bam(a >> 2, 141) > 0.5 ? 1 : 0);
      v.px(a, b, HUYET[p.dap === 3 ? 2 : 4]);
      v.px(a, b + 1 > DAT ? DAT : b + 1, HUYET[1]);
    }
    if (p.dap < 3)
      for (let i = 0; i < 18; i++) {
        const g = -Math.PI * (0.08 + 0.8 * bam(i, 142));
        const l = 9 + bam(i, 143) * (p.dap === 1 ? 10 : 18);
        const [a, b] = giu([72 + Math.cos(g) * l, DAT - 4 + Math.sin(g) * l]);
        if (!v.dac(Math.round(a), Math.round(b))) v.phu(a, b, HUYET[2 + (i % 3)], 0.95);
      }
  }
  if (tu) {
    const tim = [diem.at(-20).x + 1, diem.at(-20).y]; // ngực
    // vũng huyết dưới đất: loang rồi cạn dần
    const vung = [16, 34, 38, 30, 16, 5][tu - 1];
    for (let a = -vung; a <= vung; a++)
      for (let b = -1; b <= 1; b++) {
        const m = Math.round(45 + a);
        if (Math.abs(a) > vung * (b ? 0.8 : 1) || m < 3 || m > W - 4) continue;
        if (b < 0 && v.dac(m, DAT + b)) continue;
        v.px(m, Math.min(DAT + 1, DAT + b), HUYET[bam(m >> 1, k, 144) > 0.75 ? 3 : b ? 1 : 2]);
      }
    if (tu > 1 && tu < 5) {
      // giọt huyết bật khỏi vũng, bay vòng ngoài thân rồi tụ về ngực
      for (let i = 0; i < 14; i++) {
        const q = (tu - 1) * 0.34 - 0.05 - bam(i, 148) * 0.42;
        if (q < 0.04 || q > 0.94) continue;
        const ben = i % 2 ? 1 : -1;
        giot(
          v,
          [45 + ben * (12 + bam(i, 149) * 24), DAT - 1],
          tim,
          ben * (8 + bam(i, 150) * 16),
          q,
          i % 3 ? 1.2 : 1.9,
        );
      }
    }
    if (tu > 2 && tu < 6) {
      // tim huyết sáng ở ngực
      const r = [0, 0, 0, 3.4, 5, 3.6][tu];
      for (let b = -r; b <= r; b++)
        for (let a = -r; a <= r; a++) {
          const l = Math.hypot(a, b) / r;
          if (l <= 1)
            v.px(
              Math.round(tim[0] + a),
              Math.round(tim[1] + b),
              HUYET[l < 0.45 ? 4 : l < 0.75 ? 3 : 2],
            );
        }
    }
    if (tu === 4 || tu === 5) {
      // sừng rồng bằng huyết quang mọc trên mầm: thân cong ra sau, hai nhánh dựng; giữ hướng thẳng dù đầu ngẩng
      const m = tu === 4 ? 0.62 : 1;
      for (const [dx, mo] of [
        [3.4, 1],
        [-1, 0],
      ]) {
        const o = D(-3 + dx, -10);
        const L = ([a, b, r]) => [...giu([o[0] + a * m, o[1] + b * m]), r * (0.6 + 0.4 * m)];
        const than = [
          [0, 0, 1.9],
          [-5, -4.4, 1.7],
          [-11, -6, 1.4],
          [-17, -11, 0.6],
        ].map(L);
        const nhanh = [
          [
            [-4, -3.6, 1.4],
            [-3, -11, 0.5],
          ],
          [
            [-10, -5.6, 1.2],
            [-10, -12.6, 0.5],
          ],
        ].map((c) => c.map(L));
        lop(
          v,
          (g) =>
            g.khoi(
              [than, ...nhanh].flatMap((c) => c.slice(1).map((q, i) => [...c[i], ...q])),
              (a, b, s) => HUYET[Math.max(1, (s > 0.62 ? 4 : s > 0.36 ? 3 : 2) - mo)],
              { dinh: 0.5, day: 2 },
            ),
          { dam: 0.3 },
        );
      }
    }
    if (tu >= 5)
      for (let i = 0; i < 22; i++) {
        // tàn huyết quang bay lên quanh mình
        const g = 2 * Math.PI * bam(i, 145);
        const l = 22 + bam(i, 146) * 14 + (tu === 6 ? 4 : 0);
        const [a, b] = giu([46 + Math.cos(g) * l * 1.15, 44 + Math.sin(g) * l]);
        if (v.dac(Math.round(a), Math.round(b)) || b > DAT - 2) continue;
        v.phu(a, b, HUYET[tu === 6 ? 3 : 4], 0.95);
        if (tu === 5 || i % 2) v.phu(a, b + 1, HUYET[2], 0.85);
      }
  }
  if (chet < 3 && !tu && !p.dap)
    for (let i = 0; i < 6; i++) {
      // tàn lửa huyết bay khỏi bờm
      const f = (t + bam(i, 147)) % 1;
      const [a, b] = [22 + i * 6 - f * 7, 42 - i * 3 - f * 12];
      if (a > 2 && b > 2 && !v.dac(Math.round(a), Math.round(b)))
        v.phu(a, b, BOM[2 + (i % 3)], 0.9 * (1 - f * 0.6));
    }
  bongGiao(v, x, DAT, 7);
  return v.s;
}

export const LONG_HUYET_GIAO_VUONG = {
  ma: "T-11",
  the: { ...theMoi("T-11", "Long Huyết Giao Vương", W, H), nhom: "T" },
  w: W,
  h: H,
  rieng: "Yêu Huyết Tái Sinh",
  chu_thich:
    "Long Huyết Giao Vương 94x82, 39 khung: thở, đi, chạy, dựng mình giậm nứt đất, trúng đòn, chết gục, tụ huyết hồi thân mọc sừng rồng huyết quang; bờm lửa, mạch long huyết, hai mầm sừng",
  ngay: "2026-12-24",
  soDo: SO_DO,
  xuong: (id, k) => xuongGiao(id, k, SO_DO),
  ve,
};
