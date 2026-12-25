// Đồ trấn dùng chung (#2943): cột đèn lồng, cờ phướn, đỉnh hương, lò rèn, lò đan, sạp hàng, bảng màu và khói. Vẽ ở nửa cỡ (1 điểm = 2 px trong game); khung cuối nối liền khung đầu.
import { Tranh, bam, tron } from "../canh-quan/net.mjs";
import { hop, vien } from "./net-chung.mjs";

export const GO = [0x3a2018, 0x5c3524, 0x855034, 0xad7446, 0xd3a068];
export const DA = [0x3c4048, 0x5a6068, 0x7f868c, 0xa6acac, 0xced0c8];
export const DO = [0x5e1520, 0x962430, 0xcb3b3a, 0xf0705a];
export const LAM = [0x1c3a52, 0x2c5f7c, 0x4a90a8, 0x8cc8cc];
export const DONG = [0x4a3418, 0x7c5a24, 0xb48a38, 0xe4c468, 0xfff0b0];
export const LUA = [0xb0301c, 0xec6a24, 0xffb23c, 0xfff0a8];
const KHOI = 0xe8ebe6;
export const MUC = 0x231820;
export const TAU = Math.PI * 2;
export const N = 8;
export const kep = (v, n) => Math.max(0, Math.min(n, Math.round(v)));

/** Khối tròn đứng (trụ, chum): sáng từ trái. */
export const tru = (t, cx, y0, y1, nua, R) =>
  hop(t, Math.ceil(cx - nua(y0)) - 9, y0, Math.floor(cx + nua(y0)) + 9, y1, (x, y) => {
    const u = (x + 0.5 - cx) / nua(y);
    return Math.abs(u) <= 1
      ? R[kep((1 - u) * 0.5 * (R.length - 1) + (Math.abs(u + 0.45) < 0.15 ? 0.6 : 0), R.length - 1)]
      : null;
  });
/** `hop` không bỏ điểm trống: bọc lại để hàm màu trả `null` là chừa. */
function bao(t) {
  const px = t.px.bind(t);
  t.px = (x, y, c, a) => c != null && px(x, y, c, a);
  return t;
}
const nguyen = (t) => t;

/** Tuyết đọng trên mọi mặt trên đủ rộng (từ 4 điểm liền nhau). */
export function tuyetPhu(t) {
  const cho = [];
  for (let y = 1; y < t.h; y++)
    for (let x = 0; x < t.w; x++) {
      if (!t.dac(x, y) || t.dac(x, y - 1)) continue;
      let a = x;
      while (t.dac(a, y) && !t.dac(a, y - 1)) a++;
      if (a - x >= 4)
        for (let i = x; i < a; i++) {
          const mep = i === x || i === a - 1;
          if (!mep) cho.push([i, y - 1, 0xffffff]);
          cho.push([i, y, bam(i >> 1, y, 5) > 0.3 ? 0xe4eef8 : 0xffffff]);
          if (bam(i >> 1, y, 9) > 0.55) cho.push([i, y + 1, 0xb8cce0]);
        }
      x = a;
    }
  for (const [x, y, c] of cho) t.px(x, y, c);
  return t;
}
export const to = (w, h) => bao(new Tranh(w, h));

/** Khói / hơi: ba cuộn bay lên, to dần rồi tan; khép vòng sau `N` khung. */
export function khoi(t, cx, y0, cao, k, mau = KHOI, dam = 1) {
  for (let i = 0; i < 3; i++) {
    const v = (k / N + i / 3) % 1;
    const x = cx + Math.sin(v * 5 + i) * (1 + v * 3);
    const y = y0 - v * cao;
    const r = 1.6 + v * 3;
    for (let b = -5; b <= 5; b++)
      for (let a = -5; a <= 5; a++)
        if (Math.hypot(a, b * 1.15) < r && t.s.inside(Math.round(x + a), Math.round(y + b)))
          t.phu(x + a, y + b, mau, (1 - v) * 0.5 * dam * (a + b < 0 ? 1 : 0.75));
  }
}

/** Cột gỗ chân đá, đòn ngang treo một đèn lồng đung đưa. `MAI` màu mái che, `VO` màu vỏ đèn, `SANG` lửa bên trong. */
export function denLong(k, { MAI = LAM, VO = DO, SANG = LUA, phu = nguyen } = {}) {
  const t = to(34, 62);
  hop(t, 6, 56, 14, 59, (x, y) => DA[y === 56 ? 4 : x < 9 ? 3 : 1]);
  hop(t, 9, 8, 11, 56, (x) => GO[x === 9 ? 3 : x === 10 ? 2 : 1]);
  hop(t, 6, 10, 27, 11, (x, y) => GO[y === 10 ? 4 : 2]);
  t.net(
    [
      [12, 18],
      [18, 12],
    ],
    GO[1],
  );
  // mái che nhỏ
  for (let i = 0; i < 4; i++)
    hop(t, 7 - i, 5 + i, 13 + i, 5 + i, MAI[i === 0 ? 3 : i === 3 ? 0 : 1]);
  const g = Math.sin((k / N) * TAU) * 0.16;
  const at = (x, y) => [
    25 + x * Math.cos(g) - y * Math.sin(g),
    12 + y * Math.cos(g) + x * Math.sin(g),
  ];
  for (let y = 0; y < 27; y += 0.5)
    for (let x = -7; x <= 7; x += 0.5) {
      let c = null;
      const u = x / (6.4 * Math.sqrt(Math.max(0, 1 - ((y - 11) / 8.4) ** 2)) || 1);
      if (y < 4 && Math.abs(x) < 0.5) c = GO[1];
      else if ((Math.abs(y - 3.5) < 1 || Math.abs(y - 18.5) < 1) && Math.abs(x) < 3)
        c = DONG[y < 10 ? 3 : 2];
      else if (y > 4 && y < 18 && Math.abs(u) < 1) {
        const s = 1 - Math.hypot(x / 6, (y - 12) / 7);
        c =
          Math.abs((Math.abs(u) * 2.4) % 1) < 0.16
            ? VO[1]
            : s > 0.62
              ? SANG[3]
              : s > 0.38
                ? SANG[2]
                : VO[u < 0.1 ? 3 : 2];
      } else if (y >= 19 && Math.abs(x) < 1.2) c = VO[Math.floor(y) % 3 ? 2 : 1];
      if (c !== null) t.px(...at(x, y), c);
    }
  return vien(phu(t), MUC);
}

const vanNuoc = (x, y) => [12, 19, 26].some((o) => Math.abs(y - o - Math.sin(x * 0.9) * 1.6) < 0.8);
/** Cờ phướn dọc bay nhẹ, không có chữ. `R` màu vải, `van(x, y)` hoa văn (mặc định vân nước của Lạc Hà), `gio` sức gió. */
export function coPhuon(k, { R = LAM, van = vanNuoc, VAN = 0xeaf6ee, gio = 1, phu = nguyen } = {}) {
  const t = to(gio > 1 ? 38 : 30, 74);
  hop(t, 3, 68, 9, 71, (x, y) => DA[y === 68 ? 4 : 2]);
  hop(t, 5, 4, 6, 68, (x) => GO[x === 5 ? 3 : 1]);
  t.khoi([[5.5, 3, 2.4]], (x, y, s) => DONG[kep(1 + s * 3, 4)], { day: 2 });
  hop(t, 5, 8, 21, 8, GO[3]);
  for (let y = 0; y < 44; y++) {
    const bien = (y / 44) ** 1.4;
    const lech = Math.sin((k / N) * TAU - y * 0.16) * 3.2 * bien + bien * (2 + (gio - 1) * 8);
    for (let x = 0; x < 13; x++) {
      if (y > 36 && Math.abs(x - 6) < (y - 36) * 0.75) continue; // đuôi cờ xẻ
      const nep = Math.cos((k / N) * TAU - y * 0.16 + x * 0.12);
      const mep = x === 0 || x === 12 || y < 2;
      const song = x > 1 && x < 11 && van(x, y);
      t.px(
        8 + x + lech,
        9 + y,
        mep ? DONG[nep > 0 ? 3 : 2] : song ? VAN : R[nep > 0.45 ? 2 : nep > -0.5 ? 1 : 0],
      );
    }
  }
  return vien(phu(t), MUC);
}

/** Đỉnh hương ba chân: ba nén hương cháy đỏ, khói mảnh. */
export function dinhHuong(k) {
  const t = to(34, 56);
  hop(t, 4, 49, 29, 53, (x, y) => DA[y === 49 ? 4 : x < 14 ? 3 : 2]);
  for (const x of [9, 16, 23]) hop(t, x, 43, x + 2, 49, (a) => DONG[a === x ? 3 : 1]);
  tru(t, 17, 32, 44, (y) => 11 - ((y - 36) / 8) ** 2 * 3, DONG.slice(0, 4));
  hop(t, 4, 30, 29, 32, (x, y) => DONG[y === 30 ? 4 : x < 14 ? 3 : 1]);
  for (const x of [4, 27]) hop(t, x, 25, x + 2, 30, (a, y) => DONG[y === 25 ? 4 : a === x ? 3 : 1]);
  for (let x = 9; x < 26; x++) if ((x >> 1) % 2) t.px(x, 38 + (x % 4 === 3 ? 1 : 0), DONG[4]);
  for (const [x, h] of [
    [12, 21],
    [17, 18],
    [22, 21],
  ]) {
    hop(t, x, h, x, 30, GO[3]);
    t.px(x, h, LUA[(k + x) % 3 ? 1 : 2]);
  }
  vien(t, MUC);
  khoi(t, 17, 17, 15, k, KHOI, 0.8);
  return t;
}

/** Lò rèn: lò đá có ống khói, miệng lò rực theo nhịp, đe và búa phía trước, tàn lửa bay. */
export function loRen(k, { phu = nguyen, SANG = LUA } = {}) {
  const t = to(58, 72);
  const n = 0.5 + 0.5 * Math.sin((k / N) * TAU);
  const gach = (x, y) => {
    const h = Math.floor(y / 5);
    const o = x + (h % 2) * 4;
    return DA[
      kep(
        (y % 5 === 4 || o % 8 === 7 ? 0.6 : 2.6) +
          (x < 24 ? 0.7 : x > 38 ? -0.8 : 0) +
          (bam(o >> 3, h, 3) - 0.5) * 1.2,
        4,
      )
    ];
  };
  hop(t, 26, 16, 37, 32, gach); // ống khói
  hop(t, 24, 14, 39, 16, (x, y) => DA[y === 14 ? 4 : 1]);
  for (let y = 30; y < 64; y++) {
    const nua = 19 - Math.max(0, 38 - y) * 0.9;
    hop(t, Math.round(32 - nua), y, Math.round(32 + nua) - 1, y, gach);
  }
  // miệng lò
  for (let y = 42; y < 62; y++)
    for (let x = 22; x < 42; x++) {
      const u = Math.abs(x + 0.5 - 32) / 9;
      if (u > 1.12 || y < 51 - Math.sqrt(Math.max(0, 1.25 - u * u)) * 8) continue;
      const s =
        (y - 42) / 20 + (bam(x >> 1, (y + k * 3) >> 1, 7) - 0.5) * 0.5 - u * 0.35 + n * 0.15;
      t.px(
        x,
        y,
        u > 0.95 || y < 52 - Math.sqrt(Math.max(0, 1 - u * u)) * 8
          ? DA[0]
          : s > 0.75
            ? SANG[3]
            : s > 0.5
              ? SANG[2]
              : s > 0.22
                ? SANG[1]
                : SANG[0],
      );
    }
  // đe trên khúc gỗ, thanh sắt nung
  hop(t, 5, 59, 14, 67, (x, y) => GO[y === 59 ? 4 : x < 8 ? 3 : x < 12 ? 2 : 1]);
  hop(t, 2, 52, 17, 55, (x, y) => DA[y === 52 ? 4 : 1]);
  hop(t, 6, 56, 13, 58, DA[1]);
  hop(t, 8, 51, 18, 51, (x) => SANG[x > 14 ? 1 : n > 0.5 ? 3 : 2]);
  // chum nước tôi
  tru(t, 51, 57, 67, (y) => 5 + Math.sin(((y - 57) / 10) * 3) * 1.4, GO);
  hop(t, 47, 57, 54, 57, LAM[2]);
  vien(phu(t), MUC);
  khoi(t, 32, 12, 11, k, 0x9a9490, 1.1);
  for (let i = 0; i < 4; i++) {
    const v = (k / N + bam(i, 5)) % 1;
    t.px(26 + bam(i, 2) * 12 + Math.sin(v * 6 + i) * 2, 48 - v * 20, SANG[v < 0.5 ? 3 : 1], 255);
  }
  return t;
}

/** Lò đan: đỉnh đồng nắp chóp trên bếp lửa, hơi thuốc xanh; giá phơi thuốc bên cạnh. */
export function loDan(k) {
  const t = to(58, 66);
  // giá phơi hai tầng
  for (const x of [38, 54]) hop(t, x, 28, x + 1, 62, (a) => GO[a === x ? 3 : 1]);
  for (const y of [34, 48]) {
    hop(t, 35, y, 57, y + 2, (x, b) => GO[b === y ? 4 : 2]);
    for (let x = 36; x < 57; x++) {
      const c = (x - 36) / 7;
      const h = Math.sin((c % 1) * Math.PI) * 4;
      for (let b = 1; b < h; b++)
        t.px(
          x,
          y - b,
          [
            [0x4f7a3a, 0x7fae4e],
            [0xa0522e, 0xd68a4a],
            [0x7a5c9a, 0xb094cc],
          ][(Math.floor(c) + (y > 40 ? 1 : 0)) % 3][bam(x, b, y) > 0.45 ? 1 : 0],
        );
    }
  }
  // bếp lửa
  hop(t, 6, 58, 31, 62, (x, y) => DA[y === 58 ? 4 : x < 15 ? 3 : 1]);
  for (let x = 11; x < 27; x++) {
    const h = 3 + bam(x >> 1, k, 3) * 5 * (1 - Math.abs(x - 18.5) / 10);
    for (let y = 0; y < h; y++) t.px(x, 57 - y, LUA[y < 2 ? 3 : y < 4 ? 2 : 1]);
  }
  for (const x of [8, 27]) hop(t, x, 48, x + 2, 58, (a) => DONG[a === x ? 3 : 1]);
  // thân đỉnh
  tru(t, 18.5, 30, 51, (y) => 12.5 - Math.abs(y - 41) ** 1.6 * 0.09, DONG.slice(0, 4));
  hop(t, 7, 37, 30, 38, (x, y) => DONG[y === 37 ? 4 : 1]);
  for (const x of [13, 18, 23]) hop(t, x, 42, x + 1, 45, LUA[(k + x) % 4 < 2 ? 2 : 1]); // khe lửa
  for (const x of [4, 30]) hop(t, x, 32, x + 2, 36, (a, y) => DONG[y === 32 ? 4 : 2]);
  // nắp chóp
  for (let y = 21; y < 31; y++)
    hop(
      t,
      Math.round(18.5 - (y - 19) * 0.95),
      y,
      Math.round(17.5 + (y - 19) * 0.95),
      y,
      (x) => DONG[x < 16 ? 3 : x < 21 ? 2 : 1],
    );
  t.khoi([[18.5, 19, 2.8]], (x, y, s) => DONG[kep(1 + s * 3, 4)], { day: 2 });
  vien(t, MUC);
  khoi(t, 18.5, 14, 11, k, 0xb8e8c8, 1.3);
  return t;
}

/** Sạp hàng: bốn cột, mái vải sọc phập phồng, quầy bày hàng. */
export function sap(k, R, hang, { phu = nguyen } = {}) {
  const t = to(58, 58);
  for (const x of [6, 49]) hop(t, x, 14, x + 2, 54, (a) => GO[a === x ? 3 : 1]);
  hop(t, 8, 20, 49, 34, (x, y) => tron(GO[0], 0x120c10, 0.35 + (y - 20) * 0.01)); // bóng râm dưới mái
  hang(t);
  hop(t, 4, 38, 53, 41, (x, y) => GO[y === 38 ? 4 : 3]);
  hop(t, 6, 42, 51, 53, (x, y) =>
    x % 9 === 5 ? GO[0] : GO[x % 9 === 6 ? 3 : bam(x >> 2, y >> 2, 4) > 0.75 ? 1 : 2],
  );
  for (let x = 0; x < 58; x++) {
    const p = Math.sin((k / N) * TAU + x * 0.3) * 1;
    const nep = (x + 1) % 7; // nếp vải rủ theo gân mái
    const day = 21 + p + Math.sin((((x + 1) % 14) / 14) * Math.PI) * 2;
    const dau = 6 + Math.max(0, Math.abs(x - 28.5) - 20) * 1.1;
    for (let y = Math.round(dau); y < day; y++) {
      const l = y < dau + 2 ? 3 : (nep === 0 ? 0 : nep < 3 ? 2 : 1) + (y < 13 && nep > 0 ? 0.6 : 0);
      t.px(x, y, y > day - 3 ? DONG[nep === 0 ? 1 : nep < 3 ? 3 : 2] : R[kep(l, 3)]);
    }
  }
  return vien(phu(t), MUC);
}
export const vai = (t) => {
  // cuộn vải dựng và súc vải xếp
  [
    DO,
    LAM,
    DONG,
    [0x3a5a34, 0x5c8a48, 0x90bc68, 0xc8e09a],
    [0x5a3a6a, 0x8a5c9c, 0xb88cc8, 0xe4c4ec],
  ].forEach((R, i) => {
    const x = 9 + i * 8;
    hop(
      t,
      x,
      27 + (i % 2) * 3,
      x + 6,
      37,
      (a, y) => R[y === 27 + (i % 2) * 3 ? 3 : a < x + 2 ? 3 : a < x + 5 ? 2 : 1],
    );
  });
};
export const qua = (t) => {
  [
    [0xb0301c, 0xf07048],
    [0xc07818, 0xffc84c],
    [0x4a7c30, 0x9cc858],
    [0x8a3a6a, 0xe08cb8],
  ].forEach((c, i) => {
    const x = 9 + i * 10;
    for (const [a, b] of [
      [2, 35],
      [5, 35],
      [8, 35],
      [3.5, 32],
      [6.5, 32],
      [5, 29.5],
    ])
      t.khoi([[x + a, b, 1.9]], (u, v, s) => (s > 0.72 ? c[1] : tron(c[0], c[1], s * 0.6)), {
        day: 2,
      });
    hop(t, x, 36, x + 9, 38, (u, y) => GO[y === 36 ? 4 : u % 2 ? 2 : 3]);
  });
};

/** Dựng đủ `N` khung của một vật. */
export const khung = (ve) => Array.from({ length: N }, (_, k) => ve(k));

/** Hoả đàn: chậu lửa trên giá ba chân, ngọn lửa ngả theo gió `gio`. */
export function hoaDan(k, { gio = 0, KIM = DA, phu = nguyen, SANG = LUA } = {}) {
  const t = to(34, 58);
  for (const [a, b] of [
    [9, 5],
    [17, 17],
    [24, 28],
  ])
    for (const d of [0, 1])
      t.net(
        [
          [a + d, 36],
          [b + d, 55],
        ],
        KIM[d ? 0 : 2],
      );
  hop(t, 8, 46, 26, 46, KIM[1]);
  tru(t, 17, 29, 37, (y) => 11.5 - ((y - 29) / 8) ** 2 * 5, KIM);
  hop(t, 4, 27, 29, 29, (x, y) => KIM[y === 27 ? 4 : x < 13 ? 3 : 1]);
  vien(phu(t), MUC);
  for (let y = 0; y < 23; y++) {
    const cao = y / 23;
    const lech = cao ** 1.3 * gio * 9 + Math.sin((k / N) * TAU + y * 0.42) * cao * 2.4;
    const nua = 8.5 * (1 - cao) ** 0.75 * (0.8 + 0.28 * Math.sin((k / N) * TAU * 2 - y * 0.55));
    for (let x = -10; x <= 10; x++) {
      const u = Math.abs(x) / nua;
      if (u > 1) continue;
      const s = (1 - u) * (1.25 - cao);
      t.px(17 + x + lech, 27 - y, SANG[s > 0.72 ? 3 : s > 0.4 ? 2 : s > 0.16 ? 1 : 0]);
    }
  }
  for (let i = 0; i < 3; i++) {
    const v = (k / N + i / 3) % 1;
    t.px(17 + gio * v * 13 + Math.sin(v * 7 + i * 2) * 3, 14 - v * 12, SANG[v < 0.5 ? 2 : 1]);
  }
  return t;
}

/** Chuông đồng treo khung gỗ, lắc nhẹ. */
export function chuong(k, { phu = nguyen } = {}) {
  const t = to(48, 66);
  for (const x of [5, 39]) {
    hop(t, x, 12, x + 3, 60, (a) => GO[a === x ? 3 : a < x + 2 ? 2 : 1]);
    hop(t, x - 2, 59, x + 5, 62, (a, y) => DA[y === 59 ? 4 : a < x + 1 ? 3 : 1]);
  }
  hop(t, 2, 14, 45, 17, (x, y) => GO[y === 14 ? 4 : y === 17 ? 1 : 2]);
  for (let i = 0; i < 5; i++)
    hop(t, 5 - i, 6 + i, 42 + i, 6 + i, (x) => LAM[i === 4 ? 0 : x % 4 === 0 ? 0 : i < 2 ? 2 : 1]);
  const g = Math.sin((k / N) * TAU) * 0.11;
  for (let y = 0; y < 34; y += 0.5)
    for (let x = -13; x <= 13; x += 0.5) {
      let c = null;
      const w = y < 5 ? 0 : y < 9 ? 5 + (y - 5) * 0.9 : 8.6 + ((y - 9) / 20) ** 3 * 3.4;
      if (y < 5) c = Math.abs(x) < 1.6 && (y < 2 || Math.abs(x) > 0.6) ? DA[2] : null;
      else if (y < 29 && Math.abs(x) <= w) {
        const u = x / w;
        const dai = (y > 13 && y < 14.6) || (y > 21 && y < 22.6) || y > 27;
        const num = y > 16 && y < 20 && Math.abs(Math.abs(x) - 5) < 1.5; // hai núm tròn
        c =
          DONG[
            Math.max(
              0,
              Math.min(4, Math.round((u < -0.3 ? 2.6 : u < 0.35 ? 2 : 1) + (dai || num ? 1 : 0))),
            )
          ];
      } else if (y >= 29 && y < 32 && Math.abs(x) < 1.6) c = DONG[1];
      if (c !== null)
        t.px(23.5 + x * Math.cos(g) - y * Math.sin(g), 17 + y * Math.cos(g) + x * Math.sin(g), c);
    }
  return vien(phu(t), MUC);
}

/** Giá binh khí: hai thương, đao, trường côn; tua đỏ phất theo gió. */
export function giaKhi(k) {
  const t = to(50, 62);
  for (const [x, dai, loai] of [
    [10, 6, 0],
    [19, 12, 1],
    [28, 4, 0],
    [37, 14, 2],
  ]) {
    hop(t, x, dai + 8, x + 1, 55, (a) => GO[a === x ? 4 : 2]);
    if (loai === 0) {
      for (let y = 0; y < 10; y++) {
        const n = y < 6 ? y * 0.45 : (9 - y) * 0.7;
        for (let a = -Math.round(n); a <= Math.round(n) + 1; a++)
          t.px(x + a, dai + y, DA[a < 0 ? 4 : a < 1 ? 3 : 2]);
      }
      for (let i = 0; i < 8; i++)
        for (let b = 0; b < 3; b++)
          t.px(
            x + 1 + i,
            dai + 10 + b + i * 0.35 + Math.sin((k / N) * TAU - i * 0.7) * i * 0.22,
            DO[b === 0 ? 3 : 2 - (i % 2)],
          );
    } else if (loai === 1) {
      for (let y = 0; y < 18; y++) {
        const w = 2 + Math.sin((y / 18) * Math.PI) * 3;
        for (let a = 0; a < w; a++)
          t.px(x + a - 1, dai - 4 + y, DA[a < 1 ? 2 : a > w - 1.6 ? 4 : 3]);
      }
      hop(t, x - 2, dai + 14, x + 3, dai + 15, DONG[3]);
    } else for (const y of [dai + 8, 50]) hop(t, x - 1, y, x + 2, y + 2, DONG[y > 30 ? 2 : 3]);
  }
  for (const y of [30, 48])
    hop(t, 3, y, 46, y + 2, (x, b) => GO[b === y ? 4 : bam(x >> 2, y) > 0.7 ? 1 : 2]);
  for (const x of [3, 44]) hop(t, x, 26, x + 2, 58, (a) => GO[a === x ? 3 : 1]);
  for (const x of [0, 41]) hop(t, x, 57, x + 8, 59, (a, y) => GO[y === 57 ? 3 : 1]);
  return vien(t, MUC);
}

/** Dây đèn: hai cột, dây võng treo bốn lồng đèn tròn, sáng lần lượt. */
export function dayDen(k, { VO = DO, SANG = LUA } = {}) {
  const t = to(82, 62);
  for (const x of [4, 75]) {
    hop(t, x, 5, x + 2, 56, (a) => GO[a === x ? 3 : a === x + 1 ? 2 : 1]);
    hop(t, x - 2, 55, x + 4, 58, (a, y) => DA[y === 55 ? 4 : a < x + 1 ? 3 : 1]);
    t.khoi([[x + 1.5, 4.5, 2.4]], (a, b, s) => DONG[kep(1 + s * 3, 4)], { day: 2 });
  }
  const day = (x) => 9 + (1 - ((x - 40) / 35) ** 2) * 7;
  for (let x = 6; x < 76; x++) t.px(x, day(x), GO[4]);
  for (let i = 0; i < 4; i++) {
    const g = Math.sin((k / N) * TAU + i * 1.3) * 1.3;
    const cx = 16 + i * 16;
    const y0 = day(cx);
    const sang = 0.5 + 0.5 * Math.sin((k / N) * TAU - i * 1.6);
    for (let y = 1; y < 5; y++) t.px(cx + (g * y) / 14, y0 + y, GO[3]);
    for (let y = 0; y < 13; y++)
      for (let x = -6; x <= 6; x++) {
        const r = Math.hypot(x / 6, (y - 6) / 6.4);
        if (r > 1) continue;
        const c =
          y < 1 || y > 11
            ? DONG[3]
            : r < 0.34 + sang * 0.16
              ? SANG[3]
              : r < 0.62
                ? SANG[2]
                : VO[x < 1 ? 3 : 2];
        t.px(cx + x + (g * (y + 5)) / 14, y0 + 5 + y, c);
      }
    for (let y = 0; y < 5; y++) t.px(cx + (g * (y + 18)) / 14, y0 + 18 + y, VO[y % 2 ? 1 : 2]);
  }
  return vien(t, MUC);
}

/** Bàn viết: sổ mở có trang lật theo gió, nến, ống bút. Trang giấy chỉ có vệt mực nhoè, không có chữ. */
export function banViet(k, { R = DO, phu = nguyen } = {}) {
  const t = to(52, 48);
  for (const x of [5, 43]) hop(t, x, 26, x + 3, 44, (a) => GO[a === x ? 3 : 1]);
  hop(t, 8, 27, 43, 38, (x, y) => (y > 36 ? DONG[2] : R[x % 8 === 0 ? 0 : x % 8 < 4 ? 2 : 1])); // khăn trải
  hop(t, 2, 22, 49, 25, (x, y) => GO[y === 22 ? 4 : y === 25 ? 1 : 3]);
  // sổ mở
  for (let x = 14; x < 34; x++) {
    const v = Math.abs(x - 23.5) / 10;
    const y0 = Math.round(18 - Math.sin(v * Math.PI) * 1.8);
    for (let y = y0; y < 22; y++)
      t.px(x, y, y > 20 ? 0x9c8458 : v < 0.08 ? 0xb8a47c : y === y0 ? 0xfffaf0 : 0xeadfc4);
  }
  const g = (k / N) * Math.PI; // một trang lật từ phải sang trái
  for (let r = 0; r < 9; r += 0.5)
    for (const d of [0, 1])
      t.px(23.5 + Math.cos(g) * r, 17 - Math.sin(g) * r * 0.8 + d, d ? 0xd8caa8 : 0xfffaf0);
  // nến
  hop(t, 41, 15, 43, 21, (x) => (x === 41 ? 0xfff6e0 : 0xe0cfa8));
  hop(t, 39, 21, 45, 21, DONG[3]);
  const h = 4 + Math.sin((k / N) * TAU) * 1;
  for (let y = 0; y < h; y++)
    for (let x = -1; x <= 1; x++)
      if (y < h - 2 || x === 0)
        t.px(42 + x + (y > 2 && k % 4 > 1 ? 1 : 0), 14 - y, LUA[y < 2 && x === 0 ? 3 : 2]);
  // ống bút
  hop(t, 6, 15, 10, 21, (x) => LAM[x < 8 ? 2 : 1]);
  for (const [x, y] of [
    [6, 9],
    [8, 7],
    [10, 10],
  ])
    hop(t, x, y, x, 14, GO[y % 2 ? 4 : 3]);
  return vien(phu(t), MUC);
}

/** Thuyền nhỏ kê trên giá, mũi cong, chèo gác ngang, đèn mũi thuyền đung đưa. */
export function thuyen(k, { R = GO, SANG = LUA, phu = nguyen } = {}) {
  const t = to(76, 48);
  for (const x of [18, 52]) {
    hop(t, x, 38, x + 5, 44, (a, y) => DA[y === 38 ? 4 : a < x + 2 ? 3 : 1]);
  }
  const l = Math.sin((k / N) * TAU) * 0.012;
  const at = (x, y) => [x, y + (x - 38) * l];
  for (let x = 3; x < 73; x++) {
    const u = Math.abs(x - 38) / 35;
    const tren = 26 - u ** 3 * 13;
    const day = 39 - u ** 2.4 * 16;
    for (let y = tren; y <= day; y++) {
      const v = (y - tren) / Math.max(1, day - tren);
      const c =
        y < tren + 1.6
          ? R[4]
          : v > 0.82
            ? R[0]
            : Math.abs(v - 0.45) < 0.05
              ? R[1]
              : R[bam(x >> 3, Math.floor(v * 2), 6) > 0.7 ? 1 : v < 0.45 ? 3 : 2];
      t.px(...at(x, y), c);
    }
  }
  // mui cói
  for (let x = 24; x < 48; x++) {
    const cao = Math.sqrt(1 - ((x - 36) / 12.5) ** 2) * 13;
    for (let y = 25 - cao; y < 25; y++)
      t.px(
        ...at(x, y),
        (x + Math.floor(y / 2) * 2) % 4 < 2 ? 0xc8a868 : y < 25 - cao + 3 ? 0xe4cc90 : 0x9c7c48,
      );
  }
  // chèo
  t.net([at(50, 30), at(70, 6)], GO[4]);
  t.net([at(51, 30), at(71, 6)], GO[2]);
  hop(t, 69, 2, 72, 9, (x) => GO[x < 71 ? 4 : 2]);
  // đèn mũi
  const g = Math.sin((k / N) * TAU + 1) * 1.2;
  hop(t, 8, 4, 8, 20, GO[2]);
  hop(t, 8, 4, 13, 4, GO[3]);
  for (let y = 0; y < 9; y++)
    for (let x = -3; x <= 3; x++)
      if (Math.hypot(x / 3.4, (y - 4) / 4.6) <= 1)
        t.px(13 + x + (g * y) / 9, 6 + y, Math.hypot(x, y - 4) < 2 ? SANG[3] : SANG[2]);
  return vien(phu(t), MUC);
}

/** Bia đá cổ trên bệ: mép sứt, rêu; `khac(x, y)` là nét khắc phát sáng theo nhịp (hình, không phải chữ). */
export function biaDa(k, { R = DA, SANG = LUA, khac, phu = nguyen }) {
  const t = to(40, 66);
  hop(t, 3, 53, 36, 61, (x, y) => R[y === 53 ? 4 : y === 57 ? 1 : x < 13 ? 3 : x < 26 ? 2 : 1]);
  const n = 0.5 + 0.5 * Math.sin((k / N) * TAU);
  for (let y = 4; y < 53; y++)
    for (let x = 7; x < 33; x++) {
      const vai = 8 - Math.sqrt(Math.max(0, 1 - ((x - 19.5) / 14) ** 2)) * 5;
      if (y < vai + bam(x >> 1, 1, 8) * 2 || (x > 27 && y < 15 && bam(x, y >> 1, 3) > 0.35))
        continue;
      const net = khac(x - 19.5, y - 27);
      const nen =
        R[kep((x < 10 ? 3.4 : x > 29 ? 0.8 : 2.2) + (bam(x >> 2, y >> 2, 5) - 0.5) * 1.1, 4)];
      const reu = y > 44 - bam(x >> 1, 7) * 9 && bam(x, y, 2) > 0.45;
      t.px(x, y, net ? SANG[n > 0.66 ? 3 : n > 0.25 ? 2 : 1] : reu ? 0x5e7a48 : nen);
    }
  return vien(phu(t), MUC);
}
