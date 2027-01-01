// Động phủ (QUYET_DINH_M3 mục 121 B3, #3496): phòng riêng một người, khoét trong lòng núi. Nền phòng, bốn luống linh dược (trống / mọc / chín), rương cất đồ, đài bế quan và đồ bày.
// Người dùng đã duyệt (KC-42, KC-43, mục 132). Bảng Động phủ trong game đọc hai tờ do `dong-goi-dong-phu.mjs` xuất.
// Cỡ theo px nhìn (ô 16), game phóng x2; mọi điểm ảnh đặc hẳn. Ánh ngọc và hào quang là nét sáng đặc, không phải lớp mờ.
import { bam, tong, Tranh, tron } from "../net.mjs";
import { phan, vo } from "./u-hung-linh.mjs";

const { abs, atan2, ceil, cos, floor, hypot, max, min, PI, round, sin } = Math;
const VIEN = 0x1a1820;
const DA = [0x2b2c38, 0x424654, 0x5c626e, 0x7a8288, 0x9ca4a2, 0xc2c8be]; // đá vách, lạnh
const LAT = [0x5a5148, 0x746a5c, 0x8c8170, 0xa19683, 0xb6ab96, 0xcabfa8]; // đá lát, ấm
const NGOC = [0x1f5a5c, 0x2f8a86, 0x54bcae, 0x96e4d0, 0xe2fff2];
const GO = [0x2c1a18, 0x4c2e24, 0x704634, 0x966448, 0xbe8c62, 0xe0b888];
const SON = [0x4a1620, 0x74222a, 0xa23a36, 0xcc6048, 0xec9a70];
const DONG = [0x4a3418, 0x7c5a24, 0xb48a38, 0xe4c468, 0xfff0b0];
const DAT = [0x2a1c1a, 0x402b26, 0x583c30, 0x72503c, 0x8e684c];
const REU = [0x26402a, 0x3c6234, 0x5a8842, 0x86b254, 0xbcdc80];
const GIAY = [0x8c7c60, 0xc4b48e, 0xe8dcba, 0xfcf6e0];
const TAU = PI * 2;

/** Ô đá không đều: [số riêng của ô 0..1, khoảng cách tới khe, lệch x, lệch y so với tâm ô]. */
function oDa(x, y, gw, gh, hat) {
  const [cx, cy] = [floor(x / gw), floor(y / gh)];
  let [d1, d2, id, lx, ly] = [1e9, 1e9, 0, 0, 0];
  for (let j = -1; j < 2; j++)
    for (let i = -1; i < 2; i++) {
      const [a, b] = [cx + i, cy + j];
      const px = (a + 0.5 + (bam(a, b, hat) - 0.5) * 0.62 + (b & 1 ? 0.25 : -0.25)) * gw;
      const py = (b + 0.5 + (bam(a, b, hat + 1) - 0.5) * 0.5) * gh;
      const d = hypot((x - px) / gw, (y - py) / gh);
      if (d < d1) [d2, d1, id, lx, ly] = [d1, d, bam(a, b, hat + 2), (x - px) / gw, (y - py) / gh];
      else if (d < d2) d2 = d;
    }
  return [id, (d2 - d1) * min(gw, gh), lx, ly];
}
/** Bóng tiếp đất trên đá lát, đốm so le ở mép, chỉ vào chỗ trống. */
export const BONG = 0x4a423c;
function bong(v, cx, cy, rx, ry) {
  for (let y = floor(cy - ry); y <= cy + ry; y++)
    for (let x = floor(cx - rx); x <= cx + rx; x++) {
      const d = ((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2;
      if (d < 1 && v.s.inside(x, y) && !v.s.alpha(x, y) && (d < 0.55 || (x + y) % 2 === 0)) v.px(x, y, BONG); // prettier-ignore
    }
}
/** Khối hộp: cạnh trên và trái bắt sáng, phải và dưới khuất. */
function hop(v, x0, y0, x1, y1, R, hat = 1) {
  for (let y = y0; y <= y1; y++)
    for (let x = x0; x <= x1; x++) {
      const l = y === y0 || x === x0 ? 0.86 : x === x1 ? 0.22 : y === y1 ? 0.3 : 0.58;
      v.px(x, y, tong(R, l + (bam(x, y >> 1, hat) - 0.5) * 0.12));
    }
}
const elip = (v, cx, cy, rx, ry, to) => {
  for (let y = floor(cy - ry); y <= cy + ry; y++)
    for (let x = floor(cx - rx); x <= cx + rx; x++) {
      const [a, b] = [(x + 0.5 - cx) / rx, (y + 0.5 - cy) / ry];
      const d = hypot(a, b);
      const c = d < 1 ? (typeof to === "function" ? to(x, y, d, a, b) : to) : null;
      if (c != null) v.px(x, y, c);
    }
};

// ------------------------------------------------------------------ NỀN PHÒNG
/** Phòng 20 x 14 ô. `VAO` = ô cửa ra ở mép dưới; `CAO_VACH` = bề cao mặt vách phía sau (px nhìn). */
export const PHONG = { rong: 20, cao: 14, VAO: [9, 10], CAO_VACH: 46 };
/** Tâm rãnh nước (giữa cột ô 5); hai hàng ô có phiến đá bắc qua rãnh thì đi được. */
const KENH = 88;
export const CAU = [7, 10];
/** Ô nước phải chặn đi lại (nền vẽ liền một tấm): bể ở cuối rãnh và cả rãnh, trừ chỗ có phiến đá. */
export const CHAN_NUOC = [[4, 11], [5, 11], [6, 11], ...[4, 5, 6, 7, 8, 9, 10].filter((y) => !CAU.includes(y)).map((y) => [5, y])]; // prettier-ignore
const [W, H] = [PHONG.rong * 16, PHONG.cao * 16];
const TAM = [160, 134];
/** Mép nền đá quanh tâm theo góc: hang tròn vuông, gồ ghề nhẹ. */
function mep(x, y) {
  const [a, b] = [(x - TAM[0]) / 148, (y - TAM[1]) / 78];
  const g = atan2(b, a);
  const gho = sin(g * 7 + 1) * 0.012 + sin(g * 13 + 2) * 0.009 + sin(g * 29) * 0.005;
  return (abs(a) ** 3.4 + abs(b) ** 3.4) ** (1 / 3.4) + gho;
}
const cua = (x, y) => y > 190 && abs(x - 160) < 15 + (y - 190) * 0.06;
/** Điểm (px nhìn) có thuộc nền đi được không. */
export const laNen = (x, y) => y < H && (mep(x + 0.5, y + 0.5) < 1 || cua(x + 0.5, y + 0.5));
/** Vạt nắng từ giếng trời rọi xuống vườn. */
const nang = (x, y) => hypot((x - KENH) / 66, (y - 138) / 54);

export function nenPhong() {
  const v = new Tranh(W, H);
  const dinh = Array.from({ length: W }, (_, x) => {
    for (let y = 0; y < H; y++) if (laNen(x, y)) return y;
    return -1;
  });
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      if (laNen(x, y)) {
        const [id, khe, lx, ly] = oDa(x, y, 17, 13, 3);
        const s = nang(x, y);
        const xa = y - dinh[x]; // gần chân vách thì tối
        let l = 0.46 + (id - 0.5) * 0.22 - (lx + ly) * 0.12 + (bam(x, y, 4) - 0.5) * 0.05;
        const rang = s < 1 || (s < 1.1 && (x + y) % 2);
        if (rang) l += 0.2;
        if (xa < 5 || (xa < 10 && (x + y) % 2 === 0)) l -= 0.26;
        const e = mep(x, y);
        if (e > 0.965 || (e > 0.93 && (x + y) % 2)) l -= 0.16;
        if (khe < 1) l = s < 1 ? 0.2 : 0.04;
        else if (khe < 2 && lx + ly < 0) l += 0.16;
        v.px(x, y, rang ? tron(tong(LAT, l), 0xffe6a0, 0.26) : tong(LAT, l));
        // rêu bám khe quanh vườn
        if (khe < 1.6 && s < 1.25 && bam(x >> 2, y >> 2, 9) > 0.55) v.px(x, y, REU[khe < 1 ? 1 : 2]); // prettier-ignore
        continue;
      }
      const d = dinh[x];
      const cao = PHONG.CAO_VACH + sin(x * 0.09) * 2 + sin(x * 0.23 + 1) * 1.4;
      if (d > 0 && d < 130 && y < d && y > d - cao) {
        // mặt vách đứng: phiến đá dọc, trên sáng dưới tối
        const [id, khe, lx, ly] = oDa(x, y, 15, 21, 21);
        const t = (d - y) / cao;
        let l = 0.3 + id * 0.24 + t * 0.2 - lx * 0.24 - ly * 0.12 + (bam(x >> 1, y >> 1, 23) - 0.5) * 0.08; // prettier-ignore
        l -= abs(x - 160) > 118 ? (abs(x - 160) - 118) * 0.008 : 0;
        if (khe < 1) l = 0.06;
        if (t > 0.95) l = 0.95; // gờ trên bắt sáng
        if (d - y < 3) l = 0.02;
        v.px(x, y, tong(DA, l));
        continue;
      }
      // khối núi bao quanh: gần như đen, mép trong có gờ sáng
      const [id, khe] = oDa(x, y, 22, 17, 31);
      const gan = laNen(x, y - 2) || laNen(x - 2, y) || laNen(x + 2, y);
      v.px(x, y, gan ? (laNen(x, y - 1) ? DA[4] : DA[2]) : khe < 1 ? 0x101018 : id > 0.55 ? 0x20212b : 0x191a23); // prettier-ignore
    }
  // rêu và dây leo rủ từ gờ vách phía vườn
  for (let i = 0; i < 26; i++) {
    const x = 34 + floor(bam(i, 1, 41) * 108);
    const y0 = dinh[x] - PHONG.CAO_VACH + 1;
    const n = 5 + floor(bam(i, 2, 41) * 24);
    for (let k = 0; k < n; k++) {
      const a = x + round(sin(k * 0.35 + i) * 1.3);
      v.px(a, y0 + k, REU[k % 4 === 0 ? 3 : 1]);
      if (k % 3 === 1) v.px(a + (k % 2 ? 1 : -1), y0 + k, REU[bam(i, k) > 0.5 ? 2 : 3]);
    }
  }
  // mạch ngọc trong vách: ba chùm tinh thể mọc ở chân vách phía phải
  for (const [x, L] of [[262, 15], [269, 11], [256, 9], [292, 10], [298, 8], [46, 9]]) tinhThe(v, x, (dinh[x] ?? 60) + 2, L, x % 3 ? 0.25 : -0.22); // prettier-ignore
  // rãnh dẫn nước từ khe vách xuống giữa bốn luống, đổ vào bể tròn: nước sẫm, vài gợn ngang thưa
  const y0 = dinh[KENH];
  const NUOC = [0x1c4a56, 0x2a6672, 0x3f8894, 0x7cc4c8, 0xd8f6f2];
  for (let y = y0 - 32; y < 180; y++) {
    const doc = y < y0 - 1;
    const x = KENH + (doc ? round(sin(y * 0.22) * 0.8) : 0);
    const r = doc ? 1 : 2;
    for (let a = -r - 1; a <= r + 1; a++) {
      if (abs(a) === r + 1) {
        const khe = floor(y / 7) !== floor((y - 1) / 7);
        v.px(x + a, y, doc ? DA[0] : khe ? DA[1] : a < 0 ? DA[4] : DA[3]);
        if (!doc) v.px(x + a + (a < 0 ? -1 : 1), y, khe ? DA[0] : a < 0 ? DA[3] : DA[1]);
      } else if (doc) v.px(x + a, y, bam(a, y >> 2, 51) > 0.62 ? NUOC[4] : NUOC[a < 1 ? 3 : 2]);
      else {
        const gon = bam(y >> 1, 3, 52) > 0.8 && y % 2 === 0;
        v.px(x + a, y, a === -r ? NUOC[0] : gon && a < r ? NUOC[3] : NUOC[a > 0 ? 2 : 1]);
      }
    }
  }
  // phiến đá bắc qua rãnh: hai tấm lát kề nhau, dày 2 px, bóng đổ xuống nước
  for (const o of CAU) {
    const t = o * 16 + 1;
    for (let x = KENH - 8; x < KENH + 8; x++)
      for (let y = t; y < t + 15; y++) {
        const goc = (x === KENH - 8 || x === KENH + 7) && (y === t || y > t + 11);
        if (goc) continue;
        const mach = y - t === 6;
        const l = y === t || y === t + 7 ? 0.95 : x === KENH - 8 ? 0.86 : x === KENH + 7 ? 0.4 : 0.7 + (bam(x >> 1, y >> 1, 61) - 0.5) * 0.16; // prettier-ignore
        if (y < t + 12) v.px(x, y, mach ? LAT[0] : tong(LAT, l));
        else if (y < t + 14) v.px(x, y, DA[y === t + 12 ? 2 : 0]);
        else if (abs(x - KENH) < 3) v.px(x, y, NUOC[0]);
      }
    for (const [a, b] of [[-7, 11], [-6, 11], [-7, 10], [6, 1], [5, 1], [2, 6], [3, 6]]) v.px(KENH + a, t + b, REU[(a + b) % 2 ? 2 : 3]); // prettier-ignore
  }
  // bọt trắng chỗ nước rơi chạm rãnh
  for (const [a, b] of [[-3, 0], [-1, 1], [1, 1], [3, 0], [0, -1], [-2, -1], [2, -1]]) v.px(KENH + a, y0 + b, NUOC[4]); // prettier-ignore
  elip(v, KENH, 187, 15, 9, (x, y, d, a, b) => {
    if (d > 0.76) return tong(DA, abs(((atan2(b, a) / TAU + 0.5) * 16) % 1) < 0.1 ? 0.12 : 0.66 - b * 0.22 - a * 0.1); // prettier-ignore
    if (d > 0.68 && b < 0.2) return NUOC[0];
    return abs(d - 0.4) < 0.05 && a < 0.2 ? NUOC[3] : NUOC[b > 0.2 ? 2 : 1];
  });
  // hai lá sen nhỏ và một bông trong bể
  for (const [x, y] of [[KENH - 5, 189], [KENH + 5, 185]]) elip(v, x, y, 3.4, 2, (p, q, d, a, b) => (a > 0.2 && abs(b) < 0.25 ? null : REU[b < -0.1 ? 3 : 2])); // prettier-ignore
  for (const [a, b, c] of [[0, 0, 0xffe0ea], [1, 0, 0xf4a8c0], [-1, 0, 0xffe0ea], [0, -1, 0xffffff], [0, 1, 0xe07c9c]]) v.px(KENH - 5 + a, 187 + b, c); // prettier-ignore
  // bậc cửa ra: ba bậc sáng dần ra ngoài
  for (let y = 203; y < H; y++)
    for (let x = 145; x < 176; x++) {
      if (!laNen(x, y)) continue;
      const b = floor((y - 203) / 7);
      v.px(x, y, (y - 203) % 7 === 0 ? 0xfff6dc : (y - 203) % 7 === 6 ? LAT[1] : LAT[min(5, 3 + b)]); // prettier-ignore
    }
  return v;
}
function tinhThe(v, x, y, L, ngh) {
  for (let k = 0; k < L; k++) {
    const r = k > L - 4 ? (L - k) * 0.6 : 2.4;
    for (let a = -ceil(r); a <= r; a++) {
      const c = a < -r + 1 ? NGOC[3] : a < 0.5 ? NGOC[2] : NGOC[1];
      v.px(x + a + k * ngh, y - k, k === L - 1 ? NGOC[4] : c);
    }
  }
  v.px(x - 1 + (L >> 1) * ngh, y - (L >> 1), NGOC[4]);
}

// ------------------------------------------------------------------ LUỐNG LINH DƯỢC
/** Bốn loài cây, chỉ là hình: tên và công dụng do dữ liệu quyết. */
export const LOAI = ["nấm chi đỏ", "sâm lá xoè", "lan băng", "cúc vàng"];
export const TRANG_THAI = ["trống", "mọc", "chín"];
/** Chỗ sáu gốc trên luống: [x, y]. */
const GOC = [[7, 17], [16, 16], [25, 17], [7, 26], [16, 25], [25, 26]]; // prettier-ignore
const veGrid = (v, x, y, hang, C) => hang.forEach((g, j) => [...g].forEach((c, i) => c !== "." && v.px(x + i, y + j, C[c]))); // prettier-ignore

/** Cây non, mỗi loài một dáng để nhận ra ở cỡ thật: tai nấm tròn, hai lá xoè sát đất, chùm lá kiếm dựng đứng, bụi tròn có nụ. */
const NON = [
  (t, x, y) => veGrid(t, x - 2, y - 5, [".aa..", "abba.", "..c.a", "..cb.", "..c.."], { a: SON[4], b: SON[2], c: GIAY[1] }), // prettier-ignore
  (t, x, y) => veGrid(t, x - 4, y - 4, ["....d....", ".cc.b.cc.", "cbbcbcbba", ".aabbbaa.", "....a...."], { a: REU[1], b: REU[2], c: REU[3], d: REU[4] }), // prettier-ignore
  (t, x, y) => veGrid(t, x - 2, y - 8, ["..d..", "..d..", "..c.d", "d.c.c", "c.b.c", "cbbcb", ".bab.", ".aba.", "..a.."], { a: 0x2c6470, b: 0x4a90a0, c: 0x86c8d0, d: 0xe8fbff }), // prettier-ignore
  (t, x, y) => veGrid(t, x - 3, y - 6, ["..b.e..", ".ebcbb.", "bcbbcbe", "bbebbba", "abbbcba", ".aabaa.", "...a..."], { a: REU[0], b: REU[2], c: REU[3], e: 0xf4c840 }), // prettier-ignore
];
function mam(v, x, y, loai) {
  // đất vun quanh gốc
  elip(v, x + 0.5, y + 0.5, 3.6, 1.5, (p, q) => (q < y + 0.5 ? DAT[4] : DAT[0]));
  phan(v, (t) => NON[loai](t, x, y), { sang: 0.7 });
}
const CAY = [
  // nấm chi: hai tai nấm đỏ bóng xếp tầng, viền kem
  (v, x, y) => {
    veGrid(v, x - 4, y - 10, ["..eeee...", ".edddde..", "ebbccbbe.", ".aabbaa..", "...gf.eee", "...gfebcbe", "...gf.aba.", "...gffg...", "...gf....."], { a: SON[0], b: SON[1], c: SON[3], d: SON[2], e: 0xf6d8a0, f: GO[2], g: GO[4] }); // prettier-ignore
  },
  // sâm: năm lá xoè, chùm quả đỏ trên cọng
  (v, x, y) => {
    for (const [a, b] of [[-5, -4], [5, -4], [-4, -7], [4, -7], [-3, -2], [3, -2]])
      for (let k = 1; k <= 4; k++) {
        const [p, q] = [x + (a * k) / 4, y - 2 + ((b + 2) * k) / 4];
        v.px(p, q, REU[k > 2 ? 3 : 2]);
        v.px(p, q + 1, REU[1]);
      } // prettier-ignore
    for (let k = 0; k < 9; k++) v.px(x, y - k, REU[1]);
    for (const [a, b, c] of [[0, -11, 4], [-1, -10, 3], [1, -10, 2], [0, -10, 3], [-1, -9, 2], [1, -9, 1], [0, -9, 2]]) v.px(x + a, y + b, SON[c]); // prettier-ignore
  },
  // lan băng: lá kiếm, hai bông lam trắng
  (v, x, y) => {
    for (const [a, h] of [[-4, 6], [4, 5], [-2, 8], [2, 7]]) for (let k = 0; k < h; k++) v.px(x + (a * k * k) / (h * h), y - k, [0x2c6470, 0x4a90a0, 0x86c8d0][min(2, floor((k / h) * 3))]); // prettier-ignore
    for (const [p, q] of [[-2, -10], [2, -7]]) veGrid(v, x + p - 2, y + q - 2, [".a.a.", "abcba", ".cdc.", ".aba.", "..a.."], { a: 0xe8fbff, b: 0xa8dcf4, c: 0x6cb0e4, d: 0xfff0a0 }); // prettier-ignore
  },
  // cúc vàng: bụi thấp ba bông
  (v, x, y) => {
    elip(v, x + 0.5, y - 2, 5, 3.4, (p, q) => REU[bam(p, q, 5) > 0.6 ? 3 : q < y - 3 ? 2 : 1]);
    for (const [p, q] of [[-3, -5], [3, -5], [0, -9]]) veGrid(v, x + p - 2, y + q - 2, [".aaa.", "abbba", "abcba", "dbbbd", ".ddd."], { a: 0xfff0a0, b: 0xf4c840, c: 0xb8702c, d: 0xc88c28 }); // prettier-ignore
    v.px(x, y - 5, REU[2]);
  },
];
/** Luống 2 x 2 ô: bờ đá thấp, đất xới ba rãnh. `loai` 0..3, `tt` 0 trống, 1 mọc, 2 chín (có đốm linh khí báo thu được). */
function luong(loai, tt) {
  const v = new Tranh(32, 32);
  phan(v, (t) => {
    for (let y = 9; y < 31; y++)
      for (let x = 0; x < 32; x++) {
        const goc = (x < 2 || x > 29) && (y < 11 || y > 28);
        if ((x === 0 || x === 31) && (y === 9 || y === 30)) continue;
        const bo = x < 3 || x > 28 || y < 12 || y > 26;
        if (!bo) {
          const l = (y - 12) % 5;
          t.px(x, y, tong(DAT, [0.9, 0.62, 0.45, 0.24, 0.05][l] + (bam(x, y, 7) - 0.5) * 0.24 - (x < 4 ? 0.2 : 0))); // prettier-ignore
          continue;
        }
        const khe = y < 12 || y > 26 ? (x + (y > 26 ? 4 : 0)) % 8 === 7 : (y - 12) % 6 === 5;
        const l = y > 28 ? 0.3 : y === 9 || y === 27 || x === 0 ? 0.92 : x === 31 ? 0.35 : 0.66;
        t.px(x, y, khe && !goc ? DA[1] : tong(DA, l + (bam(x >> 1, y, 8) - 0.5) * 0.12));
      }
  }); // prettier-ignore
  for (const [x, y] of [[1, 29], [2, 30], [3, 29], [28, 10], [29, 9], [30, 10], [18, 30], [19, 29]]) v.px(x, y, REU[(x + y) % 2 ? 2 : 3]); // prettier-ignore
  if (tt === 0) {
    // thẻ gỗ cắm góc báo luống chưa gieo
    phan(v, (t) => {
      for (let y = 4; y < 15; y++) t.px(25, y, GO[y % 3 ? 4 : 3]);
      hop(t, 22, 3, 28, 8, GO, 3);
      t.net([[24, 5], [26, 5]], GO[1]); // prettier-ignore
      t.px(25, 6, REU[3]);
    });
    return v;
  }
  GOC.forEach(([x, y], i) => {
    if (tt === 1) return mam(v, x, y, loai);
    // đất tối quanh gốc cho cây tách khỏi nền
    elip(v, x + 0.5, y + 0.5, 4.4, 1.6, DAT[0]);
    phan(v, (t) => CAY[loai](t, x, y + (i % 2 ? 0 : -1)), { sang: 0.7 });
  });
  if (tt === 2)
    for (const [x, y] of [
      [3, 3],
      [21, 1],
      [29, 6],
      [11, 1],
    ]) {
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) v.px(x + a, y + b, NGOC[3]); // prettier-ignore
      v.px(x, y, NGOC[4]);
    }
  return v;
}

// ------------------------------------------------------------------ RƯƠNG, ĐÀI BẾ QUAN
/** Rương cất đồ sơn son nẹp đồng; dáng 1 là nắp mở, trong rương sáng ánh ngọc. */
function ruong(_m, d) {
  const v = new Tranh(32, 32);
  if (d)
    phan(v, (t) => {
      // nắp lật ra sau, thấy lòng nắp lót lụa
      for (let y = 3; y < 15; y++) {
        const r = 12 - (y < 5 ? 5 - y : 0);
        for (let x = 16 - r; x < 16 + r; x++) t.px(x, y, y < 5 || x < 16 - r + 2 || x > 16 + r - 3 ? tong(SON, 0.7 - (x - 4) * 0.012) : tong(SON, 0.16 + (y - 5) * 0.02)); // prettier-ignore
      }
      for (const x of [6, 25]) for (let y = 4; y < 15; y++) t.px(x, y, DONG[y % 4 ? 2 : 3]);
    });
  phan(v, (t) => {
    const y0 = d ? 14 : 8;
    for (let y = y0; y < 30; y++)
      for (let x = 3; x < 29; x++) {
        if (!d && y < 11 && (x < 3 + (11 - y) || x > 28 - (11 - y))) continue;
        const nap = !d && y < 17;
        const l = nap ? 0.86 - abs(y - 10.5) * 0.07 - (x - 3) * 0.01 : 0.56 - (y - 17) * 0.018 - (x - 3) * 0.008; // prettier-ignore
        t.px(x, y, (y === 17 && !d) || (y - y0) % 6 === 5 ? SON[0] : tong(SON, l + (bam(x >> 2, y, 6) - 0.5) * 0.1)); // prettier-ignore
      }
    // nẹp đồng góc, đai giữa, đinh tán
    for (const x of [3, 4, 27, 28]) for (let y = max(y0, 11); y < 30; y++) t.px(x, y, DONG[x === 3 ? 3 : x === 28 ? 1 : 2]); // prettier-ignore
    for (let x = 3; x < 29; x++) t.px(x, 29, DONG[1]);
    for (const x of [9, 22]) for (let y = d ? 15 : 8; y < 29; y++) t.px(x, y, DONG[y % 5 === 0 ? 4 : 2]); // prettier-ignore
    if (d)
      for (let y = 14; y < 18; y++) for (let x = 5; x < 27; x++) t.px(x, y, y === 14 ? DONG[3] : y === 17 ? NGOC[0] : (x * 5 + y * 3) % 7 < 2 ? NGOC[4] : NGOC[2]); // prettier-ignore
  });
  // khoá tròn hình mây
  if (!d) phan(v, (t) => elip(t, 16, 18.4, 3.6, 3.8, (x, y, q) => (x === 15 && y > 17 && y < 21 ? DONG[0] : q > 0.66 ? DONG[2] : DONG[4]))); // prettier-ignore
  else for (const [x, y] of [[9, 9], [16, 6], [22, 10], [13, 11], [19, 11]]) v.px(x, y, y < 8 ? NGOC[4] : NGOC[3]); // prettier-ignore
  bong(v, 16, 29.4, 15.6, 2.4);
  return v;
}

export const KHUNG_BE_QUAN = 8;
/** Đài bế quan 4 x 3 ô: hai bậc đá tròn khắc vòng trận, bồ đoàn cói ở giữa. Dáng 0 để không; dáng 1..8 là tám khung đang bế quan (vòng trận sáng chạy, linh khí bốc). */
function daiBeQuan(_m, d) {
  const v = new Tranh(64, 48);
  const [cx, cy] = [32, 27];
  phan(v, (t) => {
    // thành bậc dưới, mặt bậc dưới, thành bậc trên, mặt bậc trên
    for (const [y, rx, ry, R, l] of [
      [5, 30, 15.4, DA, 0.26],
      [1, 30, 15.4, DA, 0.68],
      [0, 24, 11.8, DA, 0.3],
      [-4, 24, 11.8, LAT, 0.8],
    ])
      // prettier-ignore
      elip(t, cx, cy + y, rx, ry, (x, q, e, a, b) => {
        const g = floor(((atan2(b, a) + PI) / TAU) * (rx > 25 ? 20 : 16));
        const khe = abs((((atan2(b, a) + PI) / TAU) * (rx > 25 ? 20 : 16)) % 1) < 0.07 && e > 0.8;
        const c = tong(R, (khe ? 0.1 : l) - a * 0.1 - b * 0.05 + (e > 0.95 ? 0.14 : 0) + (bam(g, rx, 3) - 0.5) * 0.1); // prettier-ignore
        // đang bế quan: mặt đài ngời ánh ngọc, đậm dần vào giữa
        return d && R === LAT ? tron(c, e < 0.6 ? NGOC[3] : NGOC[2], e < 0.6 ? 0.62 : 0.4) : c;
      });
  });
  // vòng trận khắc trên mặt đài: hai vòng, tám vạch quẻ trừu tượng
  const y0 = cy - 4;
  const sang = d > 0;
  const nua = 96;
  for (const [rx, ry] of [
    [20.4, 9.8],
    [14, 6.6],
  ])
    // prettier-ignore
    for (let i = 0; i < nua; i++) {
      const g = (i / nua) * TAU;
      const chay = sang && (((i / nua) * 4 - (d - 1) / KHUNG_BE_QUAN + 8) % 1) < 0.34;
      v.px(cx + cos(g) * rx - 0.5, y0 + sin(g) * ry - 0.5, sang ? (chay ? 0xffffff : NGOC[1]) : DA[2]); // prettier-ignore
    }
  for (let i = 0; i < 8; i++) {
    const g = (i / 8) * TAU + PI / 8;
    const [x, y] = [cx + cos(g) * 17.4, y0 + sin(g) * 8.3];
    const c = sang ? (i === (d - 1) % 8 ? NGOC[4] : NGOC[3]) : DA[1];
    for (const a of [-1, 0, 1]) if (a || i % 2) v.px(round(x + a - 0.5), round(y - 0.5), c);
  }
  // bồ đoàn: đệm cói xoắn, viền vải son
  phan(v, (t) => {
    elip(t, cx, y0 + 1, 10, 5.4, (x, y, e, a) =>
      tong(SON, 0.5 - a * 0.2 - (y > y0 + 2 ? 0.24 : 0)),
    );
    elip(t, cx, y0 - 1.6, 9.6, 4.8, (x, y, e, a, b) => (floor(e * 5.4 + (atan2(b, a) / TAU + 0.5)) % 2 ? 0xc8a25c : 0xecd090)); // prettier-ignore
    elip(t, cx, y0 - 1.8, 2.2, 1.2, 0xa87e40);
  });
  if (sang)
    for (let i = 0; i < 12; i++) {
      // sợi linh khí bốc thẳng từ vòng ngoài, tám khung khép vòng
      const g = (i / 12) * TAU + 0.2;
      const p = ((d - 1) / KHUNG_BE_QUAN + bam(i, 3)) % 1;
      const x = round(cx + cos(g) * 23);
      const y = round(y0 + sin(g) * 11 - p * 16);
      const n = p < 0.7 ? 5 : 2;
      for (let k = 0; k < n; k++) if (y + k > 0) v.px(x, y + k, k ? NGOC[k < 3 ? 3 : 2] : 0xffffff); // prettier-ignore
    }
  bong(v, 32, 32.6, 32, 15);
  return v;
}

// ------------------------------------------------------------------ ĐỒ BÀY
/** Kệ sách ba tầng: cuộn kinh, sách đóng gáy, bình. */
function keSach() {
  const v = new Tranh(32, 48);
  phan(v, (t) => {
    hop(t, 2, 4, 29, 46, GO, 5);
    for (let x = 0; x < 32; x++) for (let y = 2; y < 5; y++) t.px(x, y, GO[y === 2 ? 5 : y === 3 ? 4 : 2]); // prettier-ignore
    for (let i = 0; i < 3; i++) for (let y = 7 + i * 13; y < 17 + i * 13; y++) for (let x = 5; x < 27; x++) t.px(x, y, y === 7 + i * 13 ? 0x1c1214 : 0x2e1e1c); // prettier-ignore
    for (const x of [2, 29]) for (const y of [44, 45, 46]) t.px(x, y, GO[1]);
  });
  const cuon = (x, y, c) => veGrid(v, x, y, [".aa.", "abba", "abca", ".aa."], { a: GIAY[1], b: GIAY[3], c }); // prettier-ignore
  for (const [x, y, c] of [[5, 13, SON[2]], [9, 13, NGOC[1]], [13, 13, SON[2]], [7, 9, NGOC[1]], [11, 9, DONG[2]]]) cuon(x, y, c); // prettier-ignore
  const gay = [0x3c6a8c, SON[2], 0x4c7a4c, 0x3c6a8c, DONG[2], SON[1], 0x54487c];
  gay.forEach((c, i) => {
    const h = 7 + (i % 3 === 1 ? 1 : 0);
    for (let y = 30 - h; y < 30; y++) for (let a = 0; a < 2; a++) v.px(5 + i * 3 + a, y, a ? tron(c, VIEN, 0.4) : y === 31 - h ? GIAY[2] : c); // prettier-ignore
  });
  // bình ngọc, hộp gỗ ở tầng dưới; bình thuốc ở tầng trên bên phải
  phan(v, (t) => { elip(t, 10, 39.4, 3.6, 3.6, (x, y, e, a, b) => tong(NGOC, 0.62 - (a + b) * 0.3)); hop(t, 9, 34, 10, 36, NGOC, 2); }); // prettier-ignore
  phan(v, (t) => { hop(t, 16, 37, 25, 42, GO, 9); t.net([[16, 39], [25, 39]], DONG[3]); }); // prettier-ignore
  phan(v, (t) => { elip(t, 22, 14.4, 2.8, 2.8, (x, y, e, a, b) => tong(SON, 0.6 - (a + b) * 0.3)); hop(t, 21, 9, 22, 11, SON, 2); }); // prettier-ignore
  bong(v, 16, 46.4, 16, 1.8);
  return v;
}
/** Đèn dạ minh châu: trụ đá thấp, chén sen nâng viên ngọc sáng. */
function denNgoc() {
  const v = new Tranh(16, 32);
  phan(v, (t) => {
    elip(t, 8, 28.4, 6, 2.8, (x, y, e, a) => tong(DA, 0.6 - a * 0.3 - (y > 28 ? 0.2 : 0)));
    for (let y = 17; y < 28; y++) for (let x = 6; x < 10; x++) t.px(x, y, y % 5 === 0 ? DA[1] : tong(DA, 0.86 - (x - 6) * 0.2)); // prettier-ignore
    veGrid(t, 2, 12, ["a..bb..a..c", "ab.bbb.bbc.", ".abbbbbbc..", "..abbbbc...", "...abbc...."], { a: DA[5], b: DA[3], c: DA[2] }); // prettier-ignore
  });
  phan(v, (t) => elip(t, 7.6, 8.6, 4.8, 4.8, (x, y, e, a, b) => (e > 0.8 ? NGOC[2] : hypot(a + 0.3, b + 0.3) < 0.36 ? 0xffffff : e > 0.5 ? NGOC[3] : NGOC[4])), { vien: NGOC[1], sang: 0.5 }); // prettier-ignore
  bong(v, 8, 29, 7.8, 2.4);
  return v;
}
/** Bàn trà đá thấp với ấm, hai chén. */
function banTra() {
  const v = new Tranh(32, 32);
  phan(v, (t) => {
    for (const x of [6, 24]) hop(t, x, 20, x + 3, 28, GO, 3);
    elip(t, 16, 19.6, 14, 6.6, (x, y, e, a) => tong(GO, 0.36 - a * 0.14));
    elip(t, 16, 17, 14, 6.6, (x, y, e, a) => (e > 0.9 ? GO[5] : tong(GO, 0.72 - a * 0.1 + (sin(y * 2.4 + sin(x * 0.4)) > 0.72 ? -0.18 : 0)))); // prettier-ignore
  });
  phan(v, (t) => {
    // ấm đất: quai cong bên trái, vòi vểnh bên phải, núm nắp
    veGrid(t, 8, 6, ["......bb......", ".....dccb.....", ".aa.dcccbb..ba", "a..dcccccbb.b.", "a..dccccbbbbb.", "a..cccccbbbb..", ".aabcccbbba...", "....bbbbaa....", ".....aaaa....."], { a: 0x54241c, b: 0x8a3e2a, c: 0xb85c3c, d: 0xe8a070 }); // prettier-ignore
  });
  for (const [x, y] of [[24, 18], [9, 20]]) phan(v, (t) => veGrid(t, x - 2, y - 2, ["abbba", "cdddc", ".ccc."], { a: 0xffffff, b: 0x9cc48c, c: 0xb8c0bc, d: 0xe8eeea })); // prettier-ignore
  bong(v, 16, 27.6, 14.6, 3.2);
  return v;
}
/** Tùng kiểng trong chậu men. */
function tungKieng() {
  const v = new Tranh(32, 32);
  phan(v, (t) => t.khoi([[15, 23, 2.4, 13, 18, 2], [13, 18, 1.8, 18, 13, 1.5], [18, 13, 1.3, 15, 8, 1], [14, 18, 1.3, 8, 16, 0.8], [18, 14, 1.2, 25, 14, 0.8]], vo(GO, 4), { dinh: 0.6, day: 3 })); // prettier-ignore
  const L = [0x1c3a2c, 0x2a5638, 0x3f7846, 0x64a056, 0x9ccc74];
  for (const c of [[[8, 14, 6, 3]], [[25, 12, 5.6, 3]], [[15, 6, 7, 3.6], [18, 4.6, 4.4, 2.4]]]) phan(v, (t) => t.tan(c, L, { hat: c[0][0], la: 1.9, sangThem: 0.06 })); // prettier-ignore
  phan(v, (t) => {
    for (let y = 23; y < 31; y++) {
      const r = y === 23 ? 9 : 8 - (y - 23) * 0.35;
      for (let x = ceil(16 - r); x < 16 + r; x++) t.px(x, y, y === 23 ? 0xa4d0dc : y === 26 ? 0xe4eee8 : tong([0x1c3a52, 0x2c5f7c, 0x4a90a8, 0x8cc8cc], 0.72 - (x - 8) * 0.04)); // prettier-ignore
    }
  });
  bong(v, 16, 30, 11, 1.8);
  return v;
}

/** slug -> { dang, mau, ve(màu, dáng), ten, chan }: `chan` = số ô chặn đi lại [rộng, sâu] ở chân. `luong`: màu = loài cây, dáng = trạng thái. */
export const HINH = {
  luong: { dang: 3, mau: 4, ve: luong, ten: "Luống linh dược", chan: [2, 1] },
  ruong: { dang: 2, mau: 1, ve: ruong, ten: "Rương cất đồ", chan: [2, 1] },
  dai_be_quan: { dang: 1 + KHUNG_BE_QUAN, mau: 1, ve: daiBeQuan, ten: "Đài bế quan", chan: [0, 0] },
  ke_sach: { dang: 1, mau: 1, ve: keSach, ten: "Kệ sách", chan: [2, 1] },
  den_ngoc: { dang: 1, mau: 1, ve: denNgoc, ten: "Đèn dạ minh châu", chan: [1, 1] },
  ban_tra: { dang: 1, mau: 1, ve: banTra, ten: "Bàn trà", chan: [2, 1] },
  tung_kieng: { dang: 1, mau: 1, ve: tungKieng, ten: "Tùng kiểng", chan: [2, 1] },
};

/** Bày đồ trong phòng: [slug, ô x, ô y của góc trên trái]; luống: số thứ tự luống ở cuối. */
export const BAY = [
  ["tung_kieng", 6, 3],
  ["den_ngoc", 8, 3],
  ["ke_sach", 9, 2],
  ["ruong", 12, 3],
  ["den_ngoc", 14, 3],
  ["luong", 3, 5, 0],
  ["luong", 6, 5, 1],
  ["luong", 3, 8, 2],
  ["luong", 6, 8, 3],
  ["dai_be_quan", 13, 5],
  ["ban_tra", 13, 9],
  ["den_ngoc", 8, 11],
  ["den_ngoc", 11, 11],
];
/** Cảnh cả phòng (px nhìn): `tt` = trạng thái bốn luống (`null` = không vẽ luống), `beQuan` = khung đài bế quan (0 để không), `mo` = rương mở. */
export function canhPhong({ tt = [0, 1, 2, 2], beQuan = 0, mo = 0, them = [] } = {}) {
  const { s } = nenPhong();
  const vat = BAY.filter(([slug]) => tt || slug !== "luong").map(([slug, x, y, i]) => {
    const d =
      slug === "luong" ? tt[i] : slug === "dai_be_quan" ? beQuan : slug === "ruong" ? mo : 0;
    const h = HINH[slug].ve(i ?? 0, d).s;
    return { h, x: round(x * 16), y: round(y * 16), chan: slug === "dai_be_quan" ? 0 : round(y * 16) + h.h }; // prettier-ignore
  });
  for (const o of [...vat, ...them].sort((a, b) => a.chan - b.chan)) s.blit(o.h, o.x, o.y);
  return s;
}
