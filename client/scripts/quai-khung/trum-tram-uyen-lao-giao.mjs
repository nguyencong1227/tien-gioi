// Trầm Uyên Lão Giao (T-10), 86x76: TRÙM nhỏ, giao già canh cửa đá dưới vực. Mình thấp nặng nề, lưng mọc phiến đá cổ khắc dấu phát sáng, phủ rêu và rong; râu mày trắng dài, một sừng gãy, sẹo qua mắt, chót đuôi hoá đá.
// Đánh: rụt cổ lấy hơi rồi phun hàn khí chúc xuống, đất đóng băng (Hàn Giao Thổ Tức). Động tác riêng: HÀN TRIỀU PHÚC HẢI, gọi sóng lớn dựng sau lưng, cuộn qua đầu rồi đổ sập ra trước.
import { bam, tong, Tranh } from "../so-sanh-opus-56/net.mjs";
import { lop } from "./bon-chan.mjs";
import { gai } from "./trum-thu.mjs";
import { bongGiao, veChanGiao, veDauGiao, veMatGiao, xuongGiao } from "./xuong-giao.mjs";
import { theMoi, veDai } from "./xuong-nguoi.mjs";
import { chanGai, toThan } from "./xuong-ran.mjs";

const W = 86;
const H = 76;
const DAT = 70;
const XAM = [0x0c161e, 0x1a2a36, 0x2c4250, 0x425e6e, 0x5e7e8c, 0x86a4ae, 0xb8ccd0];
const BUNG = [0x4c5c60, 0x7c8c8c, 0xb0bcb4, 0xdce4d8];
const DA = [0x24282a, 0x3c4442, 0x5a645e, 0x7e8a80, 0xa8b2a4];
const REU = [0x24401c, 0x3c6428, 0x64903c, 0x98bc5c];
const RAU = [0x8c98a0, 0xbcc8cc, 0xe4ecec, 0xffffff];
const XUONG = [0x6c6454, 0xa09880, 0xd0c8ac, 0xf4f0dc];
const AN = [0x1c7888, 0x48d0d8, 0xc8fff8];
const NUOC = [0x123454, 0x1c5684, 0x3488b8, 0x78c8e4, 0xe0f8ff];
const BANG = [0x3c7cb4, 0x78bce4, 0xc4ecfc, 0xffffff];

const SO_DO = {
  rong: W,
  co_the: 1.5,
  dat: DAT,
  hong: [29, 54.4],
  vai: [49, 52.6],
  dui: [8.6, 8.4],
  tay: [8.8, 8.4],
  co: [18.6, 0.92],
  ban: [3.4, 3],
  chan: [50.6, 26, 56, 32],
  saiDi: 10,
  saiChay: 15.4,
  nhac: 3.6,
  uon: 1.4,
  haToiDa: 9,
  dauSan: 59,
  coCong: 1.1,
  duoi: { dai: [6, 5.8, 5.4, 5, 4.6], goc: -0.16, cong: 0.2, song: 0.16 },
  r: { chot: 2.4, hong: 8.4, bung: 9.8, vai: 9.2, co: 6 },
  danh: (k, chan) =>
    [
      { x: -2, y: 1, co_: 0.2, dau: -0.1, duoi: 0.1, chan: chan([0, 0, 0, 0]) },
      {
        x: -6,
        y: 2.4,
        nghieng: 0.1,
        co_: 0.5,
        dau: 0.1,
        ham: 0.3,
        tho: 1.6,
        duoi: 0.2,
        tuc: 1,
        chan: chan([-1, 1, -1, 1]),
      },
      {
        x: -7,
        y: 1.6,
        nghieng: 0.12,
        co_: 0.3,
        dau: -0.5,
        ham: 0.9,
        tho: 1,
        duoi: 0.24,
        tuc: 2,
        chan: chan([0, 0, -1, 0]),
      },
      {
        x: -6,
        y: 1.4,
        nghieng: 0.06,
        co_: 0.1,
        dau: -0.6,
        ham: 1,
        duoi: 0.3,
        tuc: 3,
        chan: chan([1.4, -1, 1, -1]),
      },
      {
        x: -5,
        y: 1.4,
        nghieng: 0.04,
        co_: 0.06,
        dau: -0.5,
        ham: 0.8,
        duoi: 0.24,
        tuc: 4,
        chan: chan([1.4, -1, 1, -1]),
      },
      { x: -2, y: 0.8, co_: 0.02, dau: -0.1, tuc: 5, chan: chan([0.6, -0.4, 0.4, -0.4]) },
    ][k],
  rieng: (k, chan) => {
    const n = [0.3, 0.7, 1, 1, 0.4, 0.1][k];
    return {
      x: -2 * n + (k === 4 ? 2 : 0),
      y: 3 * n,
      nghieng: k === 4 ? -0.06 : 0.1 * n,
      co_: [-0.16, 0.06, 0.24, 0.3, -0.36, -0.1][k],
      dau: [-0.1, 0.14, 0.34, 0.4, -0.04, 0][k],
      ham: [0, 0.4, 0.9, 1, 0.9, 0.1][k],
      tho: 1.4 * n,
      duoi: 0.4 * n,
      song: k + 1,
      chan: chan([1.6 * n, -1.6 * n, 1.6 * n, -1.6 * n]),
    };
  },
};

const giu = ([a, b]) => [Math.max(2, Math.min(W - 3, a)), Math.max(2, Math.min(DAT + 0.6, b))];

/** Sóng triều: gò nước tâm `cx`, cao `cao`, có lưỡi sóng cuộn về phía trước; `cuon` 0..1 mức cuộn. */
function veSong(v, cx, cao, rong, cuon, k, dam) {
  const mep = (a) => Math.min(1, (a - 1) / 9, (W - 2 - a) / 9);
  for (let a = 2; a < W - 2; a++) {
    const d = (a - cx) / (a < cx ? rong * 1.35 : rong * 0.75);
    const h = cao * Math.exp(-d * d) * Math.max(0, mep(a)) + 1.2 * Math.sin(a * 0.6 + k * 1.7);
    for (let j = 0; j < h; j++) {
      const van = Math.sin(a * 0.35 + j * 0.42 - k * 1.3 + Math.sin(j * 0.2) * 2);
      const m = j > h - 1.6 ? 4 : j > h - 4 ? 3 : van > 0.72 ? 3 : van > -0.2 ? 2 : 1;
      v.phu(a, DAT - j, NUOC[m], dam);
    }
  }
  if (cuon > 0) {
    // lưỡi sóng: cung bọt dày ở gốc, mảnh dần, quặp xuống phía trước
    const r = cao * 0.26;
    const [ox, oy] = [cx + r * 0.7, DAT - cao + r * 0.92];
    for (let i = 0; i <= 90; i++) {
      const t = i / 90;
      const g = -Math.PI * 0.95 + t * Math.PI * (0.7 + 0.75 * cuon);
      const day = 5.4 * (1 - t) + 1.4;
      for (let j = 0; j < day; j += 0.7) {
        const [a, b] = [ox + Math.cos(g) * (r - j + 1), oy + Math.sin(g) * (r - j + 1)];
        if (a > 2 && a < W - 3 && b > 2 && b < DAT)
          v.phu(a, b, NUOC[j < 1.5 ? 4 : j < 3 ? 3 : 2], dam);
      }
    }
    for (let i = 0; i < 16; i++) {
      const [a, b] = [ox + r * (0.4 + bam(i, k, 121)), oy - r * 0.6 + bam(i, k, 122) * r * 2];
      if (a > 2 && a < W - 3 && b > 2 && b < DAT) v.phu(a, b, NUOC[4], 0.9);
    }
  }
}

function ve(id, k0) {
  const v = new Tranh(W, H);
  const x = xuongGiao(id, k0, SO_DO);
  const { p, chan, diem, t, k } = x;
  const chet = id === "chet" ? k : 0;
  const lay = Math.sin(t * 2 * Math.PI);
  const CH = { R: XAM, vuot: [0x6c7478, 0xb8c4c4, 0xffffff], r: 4.5 };
  veChanGiao(v, chan[2], { ...CH, truoc: true, toi: 0.2 });
  veChanGiao(v, chan[3], { ...CH, truoc: false, toi: 0.2 });
  const chu = toThan(v, x, ({ dai, ngang, sang }) => {
    if (ngang > 0.42)
      return tong(BUNG, sang * 0.84 + 0.12 - (Math.round(dai) % 5 === 0 ? 0.24 : 0));
    // vảy to bản xếp ngói, loang rêu ở nửa trên, vài vỏ hà bám sườn
    const hang = Math.floor((ngang + 1) * 3.4);
    const e = (((dai + (hang % 2) * 2.4) % 4.8) + 4.8) % 4.8;
    const o = Math.floor((dai + (hang % 2) * 2.4) / 4.8);
    if (ngang < -0.1 && bam(o, hang, 123) > 0.62)
      return tong(REU, sang * 0.86 - (e < 1 ? 0.16 : 0));
    if (ngang > 0 && bam(o, hang, 124) > 0.86 && e > 1.4 && e < 4) return BUNG[e < 2.6 ? 3 : 1];
    return tong(XAM, sang * 0.92 + 0.03 - (e < 1 ? 0.16 : 0));
  });

  // phiến đá cổ trên lưng: hình thang nghiêng, mặt khắc dấu sáng theo nhịp thở, mép trên phủ rêu
  const dai = diem.at(-1).dai;
  const co = chet > 2 ? 0.6 : 1;
  const phien = [];
  for (const [f, cao, r] of [
    [0.26, 5, 3],
    [0.36, 7.6, 3.6],
    [0.47, 10.6, 4.4],
    [0.585, 11.4, 4.6],
    [0.7, 8, 3.6],
    [0.8, 5.4, 2.8],
  ]) {
    const g = chanGai(v, x, chu, dai * f);
    if (g) phien.push({ g, cao: cao * co, r, f });
  }
  for (const { g, cao, r, f } of phien) {
    const N = (l, w) => {
      const n = -0.28; // ngả về sau
      return giu([
        g.x + (g.u[0] + g.t[0] * n) * l + g.t[0] * w,
        g.y + 1.4 + (g.u[1] + g.t[1] * n) * l + g.t[1] * w,
      ]);
    };
    lop(v, (m) =>
      m.da(
        [
          N(-1, -r),
          N(cao * 0.7, -r * 0.9),
          N(cao, -r * 0.3),
          N(cao * 0.88, r * 0.5),
          N(cao * 0.5, r * 0.9),
          N(-1, r),
        ],
        (a, b) => tong(DA, 0.86 - (a - g.x + r) * 0.07 - (bam(a >> 1, b >> 1, 125) - 0.5) * 0.18),
      ),
    );
    // dấu khắc: vạch gãy khúc trừu tượng, không phải chữ
    if (cao > 6 && chet < 3) {
      const sang = p.song > 1 || p.tuc > 1 ? 2 : Math.sin((t + f) * 2 * Math.PI) > -0.2 ? 1 : 0;
      v.net([N(cao * 0.72, -r * 0.4), N(cao * 0.5, r * 0.2), N(cao * 0.24, -r * 0.3)], AN[sang]);
      v.px(...N(cao * 0.34, r * 0.4).map(Math.floor), AN[sang]);
    }
    // rêu phủ đỉnh, rong rủ
    v.net([N(cao * 0.74, -r * 0.9), N(cao, -r * 0.3), N(cao * 0.88, r * 0.5)], REU[2]);
    v.net([N(cao * 0.6, -r * 0.9), N(cao * 0.3, -r + 0.12 * lay)], REU[1]);
  }

  // chót đuôi hoá đá: một khối chuỳ sần có mấu
  {
    const q = diem[1];
    const o = [Math.max(7.4, q.x), Math.min(DAT - 5, q.y)];
    for (let i = 0; i < 6; i++) {
      const g = i * 1.05 + 0.3;
      gai(v, DAT, [o[0] + Math.cos(g) * 3, o[1] + Math.sin(g) * 3], g, 3.4, 1.8, [
        DA[1],
        DA[2],
        DA[3],
        DA[4],
      ]);
    }
    lop(v, (m) =>
      m.khoi(
        [[...o, 4.8]],
        (a, b, s) => tong(DA, s * 0.95 - (bam(a >> 1, b >> 1, 132) > 0.7 ? 0.2 : 0)),
        { dinh: 0.6, day: 3.6 },
      ),
    );
    v.net(
      [giu([o[0] - 3.4, o[1] - 2.4]), giu([o[0], o[1] - 4]), giu([o[0] + 2.6, o[1] - 2.8])],
      REU[2],
    );
  }
  veChanGiao(v, chan[1], { ...CH, truoc: false });
  veChanGiao(v, chan[0], { ...CH, truoc: true });
  // rong biển vắt qua vai và khuỷu
  for (const [i, c] of [chan[0], chan[1]].entries())
    for (const [w, l] of [
      [-2.4, 7],
      [0.6, 9],
      [2.8, 6],
    ]) {
      const [a, b] = [c.goc[0] + w, c.goc[1] - 1 + Math.abs(w) * 0.3];
      v.net(
        [
          [a, b],
          giu([a - 0.6 + lay * 0.7, Math.min(DAT - 2, b + l * 0.5)]),
          giu([a - 1.2 + lay * 1.2 + i * 0.4, Math.min(DAT - 1, b + l)]),
        ],
        (j, q) => REU[q > 0.6 ? 2 : 1],
      );
    }

  const u = 6.6;
  const rauDai = (goc, l, r, h0, h1) => veDai(v, goc, l, h0, h1, r, RAU, DAT, 0.3);
  const nam = chet > 2;
  // sừng: gần gãy cụt, xa còn nguyên cong ra sau
  const sung = (D, dx, mo, gay) => {
    const Q = [
      [0, -4.6, 1.9],
      [-3.6, -8.4, 1.7],
      ...(gay
        ? []
        : [
            [-9, -10.4, 1.3],
            [-14.6, -14.6, 0.6],
          ]),
    ].map(([a, b, r]) => [...giu(D(a + dx, nam ? -4 + (b + 4) * 0.4 : b)), r]);
    lop(
      v,
      (m) =>
        m.khoi(
          Q.slice(1).map((q, i) => [...Q[i], ...q]),
          (a, b, s) =>
            tong(XUONG, s * 0.94 - (mo ? 0.24 : 0) - (Math.floor(a + b) % 4 === 0 ? 0.14 : 0)),
          { dinh: 0.4, day: 2.2 },
        ),
      { dam: 0.25 },
    );
    if (gay)
      v.net([giu([Q[1][0] - 1.4, Q[1][1] - 0.6]), giu([Q[1][0] + 1, Q[1][1] - 1.4])], XUONG[3]);
  };
  const D = veDauGiao(v, x, {
    R: XAM,
    BUNG,
    u,
    mom: 0.84,
    sau: (_, D) => {
      sung(D, 3, true, false);
      // bờm râu trắng sau má, buông dài xuống cổ
      const g = nam ? 2.7 : 1.9;
      for (const [a, b, l] of [
        [-4.6, -3, [4, 4, 4, 3]],
        [-3.6, 1.6, [4, 4, 4.4, 4, 3]],
        [-0.6, 4.4, [4, 4, 4, 3.4]],
      ])
        rauDai(D(a, b), nam ? l.slice(0, 2) : l, [2.5, 0.5], g, nam ? 2.9 : 1.6 + lay * 0.12);
    },
    truoc: (_, D) => sung(D, -1.2, false, true),
  });
  // râu cằm: một chòm rậm ba lớp chập gốc, uốn về ngực, tách chót
  const lui = id === "chay" ? 0.5 : 0;
  for (const [a, l, r, e] of [
    [0.3, [4, 4, 3.6, 3], 2.6, 0.12],
    [1.3, [4, 4, 3.6, 3], 2.4, -0.1],
    [0.84, [4, 4.4, 4.4, 4, 3.4], 3.3, 0],
  ])
    rauDai(
      D(a * u, 0.98 * u + p.ham * (1 + a * 2)),
      nam ? [3, 2.4] : l,
      [r, 0.5],
      (nam ? 2.6 : 1.6 + e) + lui,
      (nam ? 3 : 2.1 + e + lay * 0.16) + lui,
    );
  v.vien(0x060c12, { sang: 0.8, khuat: 0.94 });
  veMatGiao(v, x, D, {
    R: XAM,
    u,
    mom: 0.84,
    mat: [0x48d0d8, 0xf0fffc, 0x0c3844],
    rau: { dai: nam ? 4 : 7, mau: [RAU[3], RAU[1]] },
    dat: DAT,
  });
  // mày bạc rậm rủ qua thái dương, sẹo dọc qua mắt
  v.net(
    [D(1.1 * u, -0.5 * u), D(0.3 * u, -0.66 * u), D(-0.9 * u, -0.3 * u), giu(D(-1.4 * u, 0.3 * u))],
    RAU[3],
  );
  v.net([D(1 * u, -0.36 * u), D(0.2 * u, -0.5 * u), D(-0.8 * u, -0.1 * u)], RAU[1]);
  v.net([D(0.86 * u, -0.9 * u), D(0.74 * u, 0.5 * u)], 0xd8a8a0);
  if (p.mat) {
    v.px(...D(0.44 * u, -0.12 * u).map(Math.floor), 0xf0fffc);
    v.px(...D(0.6 * u, -0.12 * u).map(Math.floor), AN[1]);
  }

  if (p.tuc) {
    const [a0, b0] = D(1.9 * u, 0.7 * u);
    if (p.tuc === 1)
      // hút hàn khí vào miệng
      for (let i = 0; i < 14; i++) {
        const g = -1.1 + bam(i, 126) * 2.2;
        const l = 5 + bam(i, 127) * 11;
        for (let j = 0; j < 3; j++) {
          const [a, b] = [a0 + Math.cos(g) * (l + j), b0 + Math.sin(g) * (l + j)];
          if (a < W - 3 && b < DAT) v.phu(a, b, BANG[3 - j], 0.9 - j * 0.25);
        }
      }
    if (p.tuc > 1 && p.tuc < 5) {
      // luồng hàn khí chúc xuống rồi loang sát đất
      const xa = [0, 0, 0.62, 1, 1][p.tuc];
      const dam = [0, 0, 0.95, 0.95, 0.6][p.tuc];
      const g0 = Math.atan2(DAT - 4 - b0, W - 12 - a0);
      const L = Math.hypot(DAT - 4 - b0, W - 12 - a0) * xa;
      for (let i = 0; i < L * 2; i++) {
        const q = i / (L * 2);
        const r = 1.4 + q * 8;
        for (let j = -r; j <= r; j += 0.7) {
          const l = q * L;
          const rung = Math.sin(l * 0.6 - k * 2 + j * 0.5) * 1.2 * q;
          const [a, b] = [
            a0 + Math.cos(g0) * l - Math.sin(g0) * (j + rung),
            b0 + Math.sin(g0) * l + Math.cos(g0) * (j + rung),
          ];
          if (a < 2 || a > W - 3 || b > DAT || b < 2) continue;
          if (bam(Math.floor(a / 2), Math.floor(b / 2), k + 128) < q * 0.42) continue;
          const e = Math.abs(j) / r;
          v.phu(a, b, BANG[e < 0.34 ? 3 : e < 0.7 ? 2 : 1], dam * (1 - e * 0.4));
        }
      }
    }
    if (p.tuc > 2) {
      // tinh thể băng trồi ở chỗ luồng khí chạm đất
      const cao = [0, 0, 0, 0.7, 1, 0.5][p.tuc];
      for (const [i, [a, l, g]] of [
        [62, 9, -1.9],
        [82, 9, -1.2],
        [67, 13, -1.7],
        [77, 13, -1.35],
        [72, 16, -1.5],
      ].entries())
        gai(
          v,
          DAT,
          [a, DAT + 0.4],
          g,
          l * cao,
          2.4,
          i % 2 ? BANG.map((c, j) => BANG[Math.max(0, j - 1)]) : BANG,
        );
    }
  }
  if (p.song) {
    const S = [
      null,
      [16, 9, 20, 0],
      [13, 27, 17, 0.2],
      [20, 45, 19, 0.6],
      [32, 58, 21, 1],
      null,
      null,
    ][p.song];
    if (S) {
      // sóng dựng SAU lưng: chỉ hiện ở chỗ trống
      const sau = new Tranh(W, H);
      veSong(sau, ...S, k, 0.92);
      for (let b = 0; b < H; b++)
        for (let a = 0; a < W; a++)
          if (sau.s.alpha(a, b) && !v.dac(a, b)) v.s.set(a, b, sau.s.rgb(a, b), sau.s.alpha(a, b));
    }
    if (p.song === 5) {
      // đổ sập ra TRƯỚC mặt: chỉ phủ chân trước, thân và râu vẫn thấy
      veSong(v, 70, 20, 13, 0.7, k, 0.9);
      for (let i = 0; i < 34; i++) {
        const g = -Math.PI * (0.05 + 0.9 * bam(i, 129));
        const l = 16 + bam(i, 130) * 22;
        const [a, b] = [66 + Math.cos(g) * l, DAT - 8 + Math.sin(g) * l * 1.2];
        if (a < 3 || a > W - 4 || b < 3) continue;
        v.phu(a, b, NUOC[4], 0.95);
        v.phu(a, b + 1, NUOC[3], 0.8);
      }
    }
    if (p.song === 6) veSong(v, 50, 6, 34, 0, k, 0.8);
  }
  if (chet < 3 && !p.song)
    for (let i = 0; i < 6; i++) {
      // nước nhỏ giọt từ rong rêu
      const f = (t + bam(i, 131)) % 1;
      const [a, b] = [18 + i * 7.4, 52 + f * 16];
      if (!v.dac(Math.round(a), Math.round(b))) v.phu(a, b, NUOC[3], 0.85 * (1 - f * 0.6));
    }
  bongGiao(v, x, DAT, 7);
  return v.s;
}

export const TRAM_UYEN_LAO_GIAO = {
  ma: "T-10",
  the: { ...theMoi("T-10", "Trầm Uyên Lão Giao", W, H), nhom: "T" },
  w: W,
  h: H,
  rieng: "Hàn Triều Phúc Hải",
  chu_thich:
    "Trầm Uyên Lão Giao 86x76, 39 khung: thở, đi, chạy, phun hàn khí đóng băng đất, trúng đòn, chết gục, gọi sóng lớn cuộn qua đầu đổ sập; giao già râu trắng, sừng gãy, lưng phiến đá phủ rêu",
  ngay: "2026-12-24",
  soDo: SO_DO,
  xuong: (id, k) => xuongGiao(id, k, SO_DO),
  ve,
};
