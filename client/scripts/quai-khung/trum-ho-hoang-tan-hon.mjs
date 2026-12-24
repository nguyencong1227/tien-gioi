// Hổ Hoàng Tàn Hồn (T-20), 126x88: TRÙM, hồn Hổ Hoàng chết dưới cửa trời mà lửa trong mình chưa tắt. Hổ khổng lồ bằng THAN: da đen nứt, vằn là khe dung nham sáng theo nhịp thở, bờm lửa cháy dọc sống lưng, nanh kiếm, bàn chân nung đỏ.
// Nửa sau thân không còn nguyên: rã thành than vụn bay về sau, đuôi cháy thành ngọn lửa. Đi tới đâu vệt lửa ma bám tới đó.
// Đánh: chồm lên vả vuốt, ba vệt lửa xé (Bạch Hổ Liệt Sát). Động tác riêng: HỔ UY ÁP, hút tàn lửa vào ngực rồi gầm, bờm bùng cao, sóng ép toả ra.
import { bam, tong, tron } from "../so-sanh-opus-56/net.mjs";
import { lop } from "./bon-chan.mjs";
import { gai, giuKhung, veThu } from "./trum-thu.mjs";

const W = 126;
const H = 88;
const DAT = 77;
const PI = Math.PI;
const THAN = [0x0c0a10, 0x1a161e, 0x2c2630, 0x443a44, 0x625460, 0x8a7880];
const LUA = [0x8c1c0c, 0xd8400c, 0xff8420, 0xffc848, 0xfff6c0];
const MA = [0x3c1450, 0x7c2c88]; // mép lửa ma

/** Ngọn lửa đặc: gốc `o`, hướng `g`, dài `l`, nửa rộng `r`, uốn theo pha; lớp ngoài đỏ, trong vàng trắng. */
function lua(v, o, g, l, r, pha, tat = 0) {
  if (l < 1.5) return;
  const giu = giuKhung(v, DAT);
  const lopMau = tat ? [LUA[0], MA[0]] : [LUA[1], LUA[2], LUA[3], LUA[4]];
  lopMau.forEach((m, i) => {
    const q = 1 - i * 0.24;
    const [L, R] = [l * q, r * (1 - i * 0.2)];
    for (let j = 0; j <= L; j += 0.6) {
      const t = j / l;
      const h = g + 0.5 * t * Math.sin(2 * PI * (pha - t * 0.9));
      const x = o[0] + Math.cos(h) * j;
      const y = o[1] + Math.sin(h) * j;
      const n =
        R * Math.sqrt(Math.max(0, 1 - j / L)) * (0.86 + 0.2 * Math.sin(t * 9 - pha * 2 * PI));
      for (let e = -n; e <= n; e += 0.6)
        v.px(...giu([x - Math.sin(h) * e, y + Math.cos(h) * e]).map(Math.floor), m);
    }
  });
}

/** Độ nóng của khe dung nham 0..1 ở khung này. */
const nong = (x, id, k) =>
  id === "chet"
    ? [1, 0.7, 0.5, 0.3, 0.15, 0.05][k]
    : id === "rieng"
      ? [0.3, 0.6, 0.9, 1, 1, 0.6][k]
      : id === "danh"
        ? [0.5, 0.7, 1, 1, 0.8, 0.5][k]
        : 0.55 + 0.25 * Math.sin(x.pha * 2 * PI);
/** Cỡ bờm lửa: 1 = bình thường. */
const coBom = (id, k) =>
  id === "chet"
    ? [1, 0.8, 0.6, 0.35, 0.18, 0][k]
    : id === "rieng"
      ? [0.8, 0.6, 1.15, 1.7, 1.5, 1.1][k]
      : id === "danh"
        ? [0.9, 0.9, 1.2, 1.25, 1.1, 1][k]
        : 1;
let nhiet = 0.5; // độ nóng khung đang vẽ, cho các hàm màu của `veThu`

const loai = {
  w: W,
  h: H,
  R: THAN,
  B: [0x1c1418, 0x38282c, 0x5c4440, 0x8c6c5c],
  vuot: [0xffd890, 0xffffff],
  vien: 0x08060a,
  mat: [0xf07010, 0xfff0a0, 0x5c1408],
  may: 0x100c12,
  mui: 0x2c1418,
  hong: 0xb82c08,
  luoi: 0xffa030,
  tat: { cao: 4, R: [0x2c1014, 0x5c1c14, 0x98300f, 0xd8581c, 0xffa040] },
  rChan: [6.4, 7.8, 3.7],
  than: { hong: 10, lung: 9.4, nguc: 13.4, u: 8.6, uCao: 5.4, co: 10.6, gay: 8.8, bung: 7.6 },
  duoi: { dai: [7, 7, 6.6, 6], goc: 0.3, cong: -0.4, r: [3.4, 2.4], le: 8 },
  dau: {
    to: 1.3,
    mom: 7,
    momR: 4.5,
    ha: 3.6,
    mau(m, w, s) {
      // vằn trán và má: khe sáng
      const van =
        (m > -5 && m < 1 && Math.abs(((w + 9 + m * 0.3) % 2.8) - 1.4) < 0.36 && w < -2.4) ||
        (m < -2.4 && w > 0 && Math.abs(((w + m * 0.5 + 20) % 3) - 1.5) < 0.4);
      if (van) return LUA[nhiet > 0.7 ? 3 : nhiet > 0.35 ? 2 : 0];
      if (w > 1.6 && m > 3) return tong([0x2c2024, 0x4c3a3c, 0x74605c, 0xa08c80], s * 0.9 + 0.1);
      return undefined;
    },
  },
  bong: 41,
  soDo: {
    co_the: 2.2,
    dat: DAT,
    hong: [49, 46],
    vai: [79, 43.6],
    dui: [15.4, 14.8],
    tay: [15.4, 14.6],
    ban: [7, 4.6],
    co: [18, 0.4],
    chan: [79, 43, 88, 52],
    saiDi: 17,
    saiChay: 28,
    nhac: 6,
    dauSan: 67,
    haToiDa: 18.6,
    danh: (k, chan) =>
      [
        {
          x: -4,
          y: 4,
          co: -1.4,
          co_: -0.2,
          dau: 0.08,
          ham: 0.3,
          duoi: 0.2,
          chan: chan([0, 0, 0, 0]),
        },
        {
          x: -7,
          y: 7,
          nghieng: -0.08,
          co: -2,
          co_: -0.3,
          dau: 0.14,
          ham: 0.6,
          duoi: 0.5,
          chan: chan([-1, 1, -2, 1]),
        },
        {
          x: -4,
          y: 0,
          nghieng: 0.34,
          co: 1.4,
          co_: 0.02,
          dau: -0.02,
          ham: 1.5,
          vuot: 2,
          duoi: -0.1,
          chan: chan([8, -4, 4, -3], [30, 0, 20, 0], [-0.7, 0.2, -0.5, 0.2]),
        },
        {
          x: 0,
          y: 4,
          nghieng: -0.08,
          co: 1.8,
          co_: -0.2,
          dau: -0.04,
          ham: 1.4,
          vuot: 2,
          duoi: 0.4,
          chem: 1,
          chan: chan([12, -5, 5, -4]),
        },
        {
          x: 0,
          y: 5,
          nghieng: -0.1,
          co: 1.4,
          co_: -0.22,
          ham: 0.6,
          vuot: 1,
          duoi: 0.3,
          chem: 2,
          chan: chan([11, -4, 4, -3]),
        },
        { x: -1, y: 1.6, co_: -0.08, ham: 0.2, chan: chan([3, -1, 1, -0.6]) },
      ][k],
    rieng: (k, chan) => ({
      x: [0, -3, -5, -6, -6, -2][k],
      y: [1, 5, 3, 2, 2, 1][k],
      nghieng: [0, -0.04, 0.12, 0.04, 0.06, 0][k],
      co_: [0, -0.3, 0.24, 0.02, 0.06, 0][k],
      dau: [0, -0.1, 0.24, 0.06, 0.1, 0][k],
      ham: [0, 0, 0.7, 1.7, 1.55, 0.3][k],
      tho: [0.2, 1, 1.4, 0.4, 0.2, 0][k],
      duoi: [0, 0.2, 0.5, 0.6, 0.5, 0.1][k],
      vuot: k > 2 ? 1 : 0,
      chan: chan(
        [
          [0, 0, 0, 0],
          [-1, 1, -1, 1],
          [-1, 1, -1, 1],
          [4, -3, 3, -3],
          [4, -3, 3, -3],
          [1, -1, 1, -1],
        ][k],
      ),
    }),
  },
  mauThan(u, w, s, x) {
    // vằn dung nham: khe lượn từ lưng xuống, thuôn dần; hai bên khe da ửng đỏ
    const c = (((u + 1.8 * Math.sin(w * 0.36 + 1) + 40) % 8.6) + 8.6) % 8.6;
    const i = Math.floor((u + 1.8 * Math.sin(w * 0.36 + 1) + 40) / 8.6);
    const dai = 3 + bam(i, 391) * 9;
    const f = (w + 14) / (dai + 14);
    const d = Math.abs(c - 4.3);
    if (f < 1 && d < 1.7 * (1 - f * 0.7))
      return LUA[Math.max(0, Math.min(4, Math.round(nhiet * 4 - d * 1.1 + 0.3)))];
    if (f < 1.05 && d < 2.6 && nhiet > 0.2) return tron(tong(THAN, s * 0.8), LUA[0], 0.5 * nhiet);
    // khe nứt nhỏ
    if (bam(Math.round(u / 2 + w), Math.round(w / 2), 392) < 0.03 && x.p.nam !== 1) return LUA[1];
    return undefined;
  },
  nen(v, x, k, id) {
    // vệt lửa ma dưới đất, sau lưng
    const n = id === "chay" ? 9 : id === "di" ? 7 : id === "chet" ? 0 : 5;
    for (let i = 0; i < n; i++) {
      const a = 8 + i * (id === "chay" ? 9 : 11) + bam(i, 393) * 5;
      const l = 5 + 5 * bam(i, 394) + 2.4 * Math.sin((x.pha + bam(i, 395)) * 2 * PI);
      lua(v, [a, DAT], -PI / 2 - (id === "chay" ? 0.6 : 0.15), l, 2.4, x.pha + i * 0.3);
    }
  },
  truocThan(v, x, k, id) {
    // chót đuôi là ngọn lửa lớn
    const [a, b] = x.dotDuoi.at(-1);
    const m = coBom(id, k);
    lua(
      v,
      [a, b + 3],
      id === "chay" ? -PI * 0.7 : -PI / 2 - 0.05,
      17 * m,
      5 * Math.min(1, m),
      x.pha + 0.3,
    );
  },
  lung(v, x, k, id) {
    // bờm lửa dọc sống lưng, cao dần về gáy, hất ra sau
    const m = coBom(id, k);
    const gio = id === "chay" ? 0.75 : id === "di" ? 0.35 : 0.2;
    for (let i = 0; i < 11; i++) {
      const s = x.song(0.06 + i * 0.088);
      const l =
        (6 + i * 1.15 + (i % 2) * 3.4) * m * (0.9 + 0.16 * Math.sin((x.pha + i * 0.31) * 2 * PI));
      lua(
        v,
        [s.o[0], s.o[1] + 2.6],
        -PI / 2 - gio - (id === "rieng" && k > 2 ? 0.2 : 0),
        l,
        3.1,
        x.pha + i * 0.23,
      );
    }
  },
  sauDau(v, x, k, id) {
    const m = coBom(id, k);
    const g = -x.gocDau;
    // tai xa, vành lửa quanh gáy, túm lông than ở má
    lop(v, (t) =>
      t.khoi([[...x.D(1.4, -6.6), 2.8]], (a, b, s) => tong(THAN, s * 0.6), { dinh: 0.4, day: 2 }),
    );
    for (let i = 0; i < 7; i++)
      lua(
        v,
        x.D(-3.4 - i * 0.5, -4.4 + i * 2),
        g - 2.1 - i * 0.26 - (id === "chay" ? 0.3 : 0),
        (12 - Math.abs(i - 2)) * m,
        3,
        x.pha + i * 0.19,
      );
    for (let i = 0; i < 5; i++)
      gai(v, DAT, x.D(-3.6 + i * 1.1, 2.6 + i * 1.2), g + 2.7 - i * 0.28, 9 - i * 0.6, 2.4, [
        THAN[1],
        THAN[2],
        THAN[3],
        THAN[5],
      ]);
  },
  trenDau(v, x) {
    const { D } = x;
    // tai tròn gần, lòng tai rực
    const o = D(-3.6, -6.4);
    lop(v, (t) => t.khoi([[...o, 3.7]], (a, b, s) => tong(THAN, s), { dinh: 0.4, day: 2.4 }));
    lop(
      v,
      (t) =>
        t.khoi([[o[0] + 0.6, o[1] + 0.6, 1.8]], () => LUA[nhiet > 0.4 ? 1 : 0], {
          dinh: 0.4,
          day: 1,
        }),
      { dam: 0 },
    );
    // mõm vuông: hai má mép gồ lên
    lop(
      v,
      (t) =>
        t.khoi(
          [[...D(8.4, 0.8), 3.3]],
          (a, b, s) => tong([0x2c2024, 0x4c3a3c, 0x74605c, 0xa08c80, 0xc4b4a4], s),
          { dinh: 0.4, day: 3 },
        ),
      { dam: 0.3 },
    );
  },
  sau(v, x, k, id) {
    const { p, D } = x;
    const nam = p.nam ?? 0;
    if (p.ham > 0.4 && !nam) {
      // họng rực lửa giữa hai hàm, nhìn thấy cả lúc nhỏ
      const { H: ha } = x;
      v.da([D(1.4, 4), D(9.4, 4.6), ha(7.4, 2.6), ha(2, 3)], LUA[0]);
      v.da([D(2.2, 4.8), D(8, 5.2), ha(6, 2.4), ha(2.6, 2.6)], LUA[2]);
      v.da([D(2.8, 5.4), D(6, 5.8), ha(4.2, 2.2)], LUA[4]);
      v.da([ha(6, 3), ha(8, 3), ha(7.4, 0.4)], 0xfffcec);
    }
    // hai nanh kiếm dài qua cằm
    for (const [a, l] of [
      [9, 9.6],
      [5.6, 8],
    ]) {
      const c = D(a + 0.4, 4 + l * (nam ? 0.6 : 1));
      c[1] = Math.min(c[1], DAT - 0.4);
      v.da([D(a - 1.4, 3.6), D(a + 1.5, 3.6), D(a + 1.2, 4 + l * 0.5), c], (m) =>
        m < D(a, 0)[0] ? 0xe0ccb0 : 0xfffcec,
      );
      v.net([D(a - 1.6, 3.4), c], 0x3c2820);
    }
    // nửa sau rã thành than vụn, càng về sau càng thưa
    const goc = 54;
    const troi = k * 2;
    const da = [];
    for (let b = 2; b < DAT + 3; b++)
      for (let a = 2; a < goc; a++) if (v.dac(a, b)) da.push([a, b, v.mau(a, b)]);
    const bot = id === "chet" ? 0.2 : 0.62;
    for (const [a, b, c] of da) {
      const q = Math.max(0, Math.min(1, (goc - 13 - a) / 28)); // đùi trước còn đặc, mép sau mới rã
      const sangLua = c >> 16 > 0xb0; // lửa thì giữ
      if (sangLua || b < 22) continue;
      const h = bam((a + troi) >> 1, b >> 1, 396);
      if (h < q * bot) v.s.set(a, b, c, 0);
      else if (h < q * bot + 0.1) v.s.set(a, b, LUA[(1 + ((h * 97) % 2)) | 0], 255);
    }
    for (let i = 0; i < 26; i++) {
      const q = (x.pha + bam(i, 397)) % 1;
      const a = Math.round(goc - 6 - bam(i, 398) * 24 - q * 22);
      const b = Math.round(x.hong[1] - 8 + bam(i, 399) * 32 - q * 10);
      if (a < 3 || b < 3 || b > DAT - 2 || (id === "chet" && k > 3 && i % 2)) continue;
      const [m, n] = i % 3 ? [THAN[2], THAN[4]] : [LUA[2], LUA[3]];
      for (const [d, e] of [
        [0, 0],
        [1, 0],
        [0, 1],
        [1, 1],
      ])
        v.phu(a + d, b + e, d + e ? m : n, 1 - q * 0.6);
    }
    // tàn lửa bay lên
    for (let i = 0; i < 14; i++) {
      const q = (x.pha + bam(i, 401)) % 1;
      const [a, b] = [Math.round(16 + bam(i, 402) * 80 - q * 8), Math.round(44 - q * 40)];
      if (b > 2 && !v.dac(a, b) && !(id === "chet" && k > 3))
        v.phu(a, b, LUA[2 + (i % 2)], 0.95 * (1 - q));
    }
    if (p.chem) {
      // ba vết vuốt lửa xé chéo từ trên xuống, giữa phình hai đầu nhọn
      const tan = p.chem === 2;
      for (let i = 0; i < 3; i++)
        for (let j = 0; j <= 120; j++) {
          const f = j / 120;
          const [a0, b0] = [
            W - 33 + i * 9 + f * 9 + 5 * Math.sin(PI * f),
            14 + i * 3 + f * (56 - i * 5),
          ];
          const day = 3.4 * Math.sin(PI * f) ** 0.8 * (tan ? 0.55 : 1);
          if (tan && bam(j >> 3, i, 403) < 0.35) continue;
          for (let e = -day; e <= day; e += 0.5) {
            const [a, b] = [Math.round(a0 + e), Math.round(b0)];
            if (a < W - 2) v.phu(a, b, LUA[Math.abs(e) < 1 ? 4 : e > 0 ? 1 : 2], tan ? 0.6 : 0.97);
          }
        }
      for (let i = 0; i < 7; i++)
        lua(
          v,
          [x.chan[0].ban[0] + 6 + i * 3.6, DAT],
          -PI / 2 + 0.2,
          (p.chem === 1 ? 5 : 8) + bam(i, 404) * 5,
          2,
          i * 0.2 + k * 0.4,
        );
    }
    if (id === "rieng") {
      const c = D(10, 4);
      if (k === 1 || k === 2)
        // hút tàn lửa về miệng
        for (let i = 0; i < 18; i++) {
          const g = (i / 18) * 2 * PI;
          const l = (k === 1 ? 26 : 15) + bam(i, 405) * 10;
          for (let j = 0; j < 5; j++) {
            const [a, b] = [c[0] + Math.cos(g) * (l + j), c[1] + Math.sin(g) * (l + j)];
            if (a > 2 && a < W - 3 && b > 2 && b < DAT && !v.dac(Math.round(a), Math.round(b)))
              v.phu(a, b, LUA[4 - Math.min(3, j)], 0.9 - j * 0.15);
          }
        }
      if (k > 2 && k < 5)
        // sóng ép: ba vòng cung dày toả từ miệng, đất nứt sáng dưới chân
        for (let i = 0; i < 3; i++) {
          const r = 7 + i * 6 + (k - 3) * 3;
          for (let j = 0; j <= 80; j++) {
            const h = -0.95 + (j / 80) * 1.9;
            for (const [e, m] of [
              [0, LUA[4]],
              [1, LUA[3]],
              [2, LUA[1]],
            ]) {
              const [a, b] = [c[0] + Math.cos(h) * (r - e), c[1] + Math.sin(h) * (r - e)];
              if (a < W - 3 && b > 2 && b < DAT && !v.dac(Math.round(a), Math.round(b)))
                v.phu(a, b, m, (0.95 - i * 0.2) * (k === 3 ? 1 : 0.7));
            }
          }
        }
      if (k > 2 && k < 5)
        for (let a = 20; a < W - 4; a++) {
          const h = bam(a >> 1, 406);
          if (h > 0.35 && !v.dac(a, DAT + 1)) v.phu(a, DAT + 1, LUA[h > 0.7 ? 3 : 2], 0.95);
        }
    }
  },
};

export const HO_HOANG_TAN_HON = {
  ma: "T-20",
  w: W,
  h: H,
  rieng: "Hổ Uy Áp",
  chu_thich:
    "Hổ Hoàng Tàn Hồn 126x88, 39 khung: hổ than khổng lồ vằn dung nham, bờm lửa, nanh kiếm, nửa sau rã tàn tro; đi để vệt lửa, chồm vả ba vệt vuốt lửa, hút tàn lửa rồi gầm bùng bờm, chết thì lửa tắt",
  ngay: "2026-12-25",
  soDo: loai.soDo,
  ve(id, k0) {
    const k = k0 % { tho: 4, di: 8, chay: 6, danh: 6, trung: 3, chet: 6, rieng: 6 }[id];
    nhiet = nong({ pha: k / { tho: 4, di: 8, chay: 6 }[id] || 0 }, id, k);
    return veThu(loai, id, k);
  },
};
