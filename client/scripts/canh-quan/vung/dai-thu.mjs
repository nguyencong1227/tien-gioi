// Đồ cảnh giới ĐẠI THỤ THÔNG THIÊN (KC-47 đã duyệt cho một giới sau, QUYET_DINH_M3 mục 139.1; #3669): người sống trên cành của một cái cây khổng lồ nên mọi thứ đều to quá khổ. CHỜ duyệt: chưa vào `client/public/`.
// Khác rừng Nhân Giới: không có cây thường, không đá, không nhà gỗ; nhà là nụ hoa, đèn là quả, cầu là rễ, sương đọng to bằng người. Cỡ theo px nhìn (ô 16), game phóng x2; mọi điểm ảnh đặc hẳn.
import { bam, tong, Tranh, tron } from "../net.mjs";
import { denQua as denQuaGoc, HOA, LUA, namO as namOGoc, nhaNu as nhaNuGoc, REU, sangTru, tru, VO, vom } from "../phac-linh-gioi.mjs"; // prettier-ignore
import { khung, taoBong } from "./gioi-noi.mjs";
import { phan } from "./u-hung-linh.mjs";

const { abs, cos, floor, hypot, max, min, PI, sin } = Math;
export const VIEN = 0x1c1420;
/** Bóng trên rêu. */
export const BONG = 0x2c6044;
const bong = taoBong(BONG);
const TIA = [0x5c3c8c, 0x8458b4, 0xb084d8, 0xd8b4f0, 0xf8e8ff];
const SUONG = [0x2c6c8c, 0x50a0bc, 0x8cd4dc, 0xc8f4ec, 0xffffff];
const HPHACH = [0x6c2c10, 0xa85018, 0xe08828, 0xfcc050, 0xfff0a8];
const NAM = [0x8c7c84, 0xbcaca4, 0xe4d8c4, 0xfcf4e0];
/** Vân vỏ cây: sọc dọc lượn, mặt ngửa mọc rêu. */
const voCay =
  (hat, doc = 0.55) =>
  (x, y, s) => {
    const van = sin(x * doc + sin(y * 0.11 + hat) * 2.2 + bam(x >> 2, y >> 3, hat) * 1.4);
    if (s > 0.66 && bam(x >> 2, y >> 1, hat + 3) > 0.5) return tong(REU, s * 0.95);
    return tong(VO, s * 0.95 + (van > 0.72 ? -0.18 : van < -0.8 ? 0.08 : 0));
  };
/** Cửa sổ khoét trong thân, có đèn vàng. */
const cuaSang = (v, x, y, a, b) => {
  for (let q = -b - 2; q <= b; q++)
    for (let p = -a - 2; p <= a + 2; p++) {
      const r = hypot(p / a, min(0, q + b * 0.2) / (b * 0.8));
      const ngoai = hypot(p / (a + 2), min(0, q + b * 0.2) / (b * 0.8 + 2));
      if (r < 1) v.px(x + p, y + q, LUA[r < 0.45 ? 3 : r < 0.8 ? 2 : 1]);
      else if (ngoai < 1) v.px(x + p, y + q, VO[p < 0 ? 5 : 1]);
    }
};
/** Một mũ nấm: nửa bầu dục, mép dưới có chấm sáng. */
const muNam = (v, x, y, rx, ry, R, hat = 0) =>
  phan(v, (t) => vom(t, x, y, rx, ry, (u, k, a, b) => (k < 0 ? ((a + b) % 3 ? R[0] : LUA[2]) : bam(a >> 1, b >> 1, hat) > 0.9 ? R[4] : tong(R.slice(0, 4), 0.9 - u * 0.3 - (1 - k) * 0.26))), { vien: VIEN }); // prettier-ignore

// ------------------------------------------------------------------ NHÀ VÀ ĐÈN
/** Cây nhà: chồi non của đại thụ, thân khoét thành nhà ba tầng, tán rêu tròn trên đầu. */
function cayNha() {
  const v = new Tranh(128, 176);
  phan(v, (t) => t.khoi([[64, 148, 22, 62, 60, 15], [56, 154, 15, 22, 169, 5], [72, 154, 15, 106, 170, 5], [66, 156, 16, 66, 168, 9], [66, 82, 9, 100, 58, 6], [58, 96, 8, 26, 72, 5]], voCay(3, 0.5), { dinh: 4, day: 15 }), { vien: VIEN }); // prettier-ignore
  for (const [x, y, a, b] of [[64, 150, 8, 14], [70, 116, 5, 8], [56, 90, 4, 7]]) cuaSang(v, x, y, a, b); // prettier-ignore
  // bậc nấm leo quanh thân
  for (const [x, y] of [[43, 138], [41, 128], [43, 118], [84, 112], [83, 102], [80, 92]]) muNam(v, x, y, 7, 4, HOA); // prettier-ignore
  for (const [i, [cx, cy, rx, ry]] of [[27, 58, 20, 14], [101, 46, 21, 15], [64, 42, 31, 21], [44, 26, 22, 15], [84, 22, 23, 15], [62, 17, 20, 12]].entries()) // prettier-ignore
    phan(v, (t) => t.tan([[cx, cy, rx, ry]], REU, { hat: i + 5, la: 3, sangThem: 0.04 }), { vien: tron(REU[0], VIEN, 0.5) }); // prettier-ignore
  for (const [x, y] of [[22, 74], [48, 62], [92, 62], [108, 64]]) { phan(v, (t) => t.khoi([[x, y, 3.4]], (_x, _y, s) => tong(LUA, 0.3 + s * 0.8), { dinh: 0.4, day: 3.4 })); v.px(x, y - 4, REU[1]); } // prettier-ignore
  bong(v, 64, 171.4, 50, 3.4);
  return v;
}
const nhaNu = (m, d) => khung(nhaNuGoc(m ? TIA : HOA, d), 80, 96, 92, bong, 20);
const denQua = (_m, d) => khung(denQuaGoc(d), 48, 64, 61, bong, 9, 1.8, d ? -6 : 6);
const namO = (_m, d) => khung(namOGoc(d), 80, 80, 77, bong, 15);

// ------------------------------------------------------------------ CÂY CỎ QUÁ KHỔ
/** Dương xỉ lớn: tàu lá cong, đầu cuộn tròn như ốc. */
function duongXi(_m, d) {
  const v = new Tranh(64, 48);
  const T = d ? [[9, 25, -1], [55, 21, 1], [20, 11, -1], [45, 8, 1]] : [[8, 21, -1], [56, 26, 1], [19, 8, -1], [43, 11, 1], [31, 5, 1]]; // prettier-ignore
  for (const [i, [ex, ey, h]] of T.entries())
    phan(v, (t) => {
      const P = (k) => [32 + (ex - 32) * k, 45 - (45 - ey) * sin(k * PI * 0.56) * 1.02];
      for (let k = 0; k <= 1; k += 0.01) {
        const [x, y] = P(k);
        t.px(x, y, REU[2]);
        t.px(x, y + 1, REU[1]);
        // lá chét hai bên, ngắn dần về ngọn
        const dai = 9 * sin(min(1, k * 1.25 + 0.05) * PI) ** 0.7;
        if (floor(k * 100 + 0.5) % 8 === 0 && k > 0.16)
          for (const b of [-1, 1])
            for (const day of [0, 1])
              t.net([[x, y + day], [x + h * dai * 0.5, y + b * dai * 0.62 + 1 + day]], (_i, q) => tong(REU, 0.5 + q * 0.34 - (b > 0 ? 0.18 : 0) - day * 0.14)); // prettier-ignore
      }
      // ngọn cuộn
      const [x, y] = P(1);
      for (let g = 0; g < 9; g += 0.2) t.px(x + h * (cos(g) * (4.4 - g * 0.45) - 3.4), y + sin(g) * (4.4 - g * 0.45) + 2, REU[g < 4 ? 4 : 3]); // prettier-ignore
    }, { vien: tron(REU[0], VIEN, 0.6), sang: 0.3 + i * 0.05 }); // prettier-ignore
  bong(v, 32, 45.6, 11, 1.8);
  return v;
}
/** Nấm cụm: ba bốn cây nấm con chen nhau. */
function namCum(m, d) {
  const v = new Tranh(32, 32);
  const R = m ? [0x1c4c6c, 0x2c7c94, 0x50b0b4, 0x94dcc8, 0xf0fff0] : HOA;
  for (const [x, y, rx] of d
    ? [
        [8, 17, 6],
        [23, 14, 7],
        [15, 21, 7],
      ]
    : [
        [23, 18, 6],
        [13, 10, 8],
        [8, 21, 5.4],
        [19, 23, 5],
      ]) {
    // prettier-ignore
    phan(v, (t) => tru(t, x, y, 29, rx * 0.26, rx * 0.34, (u) => tong(NAM, sangTru(u)), 0.2), { vien: VIEN }); // prettier-ignore
    muNam(v, x, y, rx, rx * 0.8, R, x);
  }
  bong(v, 15, 30, 13, 1.6);
  return v;
}
/** Cỏ rêu: búi rêu dài, lẫn bào tử vàng. */
function coReu(_m, d) {
  const v = new Tranh(16, 16);
  for (let i = 0; i < 12; i++) {
    const u = i / 11 - 0.5;
    const cao = (d ? 7 : 9) - abs(u) * 7 + bam(i, d) * 3;
    const [ex, ey] = [7.6 + u * 11, 15 - cao];
    v.net([[8 + u * 6, 15], [ex, ey]], (_i, k) => tong(REU, 0.24 + k * 0.56 - u * 0.14)); // prettier-ignore
    if (i % 4 === d) v.px(ex, ey - 1, LUA[3]);
  }
  bong(v, 8, 15, 6.4, 1);
  return v;
}
/** Hoa giọt: hoa nhỏ bốn cánh, giữa đọng giọt sương. */
function hoaGiot(m, d) {
  const v = new Tranh(16, 16);
  const R = m ? TIA : HOA;
  for (const [x, y] of d
    ? [
        [5, 6],
        [11, 9],
      ]
    : [
        [10, 4],
        [4, 8],
        [12, 11],
      ]) {
    // prettier-ignore
    v.net([[8 + (x - 8) * 0.3, 15], [x, y + 2]], REU[2]); // prettier-ignore
    for (const [a, b, c] of [[-2, 0, 2], [-1, 0, 3], [1, 0, 2], [2, 0, 1], [0, -2, 3], [0, -1, 3], [0, 1, 2], [0, 2, 1], [-1, -1, 2], [1, 1, 1]]) v.px(x + a, y + b, R[c]); // prettier-ignore
    v.px(x, y, SUONG[4]);
  }
  bong(v, 8, 15, 5, 1);
  return v;
}
/** Tua leo: thân leo vươn lên rồi xoắn lò xo, mang hai lá tim. */
function tuaLeo(_m, d) {
  const v = new Tranh(32, 64);
  const h = d ? -1 : 1;
  const P = (k) => [16 + h * sin(k * 5.4) * 5.5 * (1 - k * 0.3), 61 - k * 42];
  phan(v, (t) => { for (let k = 0; k <= 1; k += 0.006) { const [x, y] = P(k); const r = 2.4 - k * 1.1; for (let q = -r; q <= r; q++) t.px(x + q, y, tong(REU, 0.66 - (q / r) * 0.28)); } }, { vien: tron(REU[0], VIEN, 0.6) }); // prettier-ignore
  const [x0, y0] = P(1);
  for (let g = 0; g < 11; g += 0.12) { const r = 6 - g * 0.5; v.px(x0 + h * (cos(g) * r - 6), y0 - sin(g) * r, REU[g < 5 ? 4 : 3]); } // prettier-ignore
  for (const [k, b] of [
    [0.3, -1],
    [0.58, 1],
  ]) {
    // prettier-ignore
    const [x, y] = P(k);
    phan(v, (t) => { for (let q = -4; q <= 5; q++) for (let p = 0; p < 9; p++) { const w = 4.4 * sin(min(1, p / 8.6) * PI) ** 0.6; if (abs(q) < w) t.px(x + h * b * (p + 1), y + q - p * 0.3, abs(q) < 0.6 ? REU[4] : tong(REU, 0.64 - q * 0.05)); } }, { vien: tron(REU[0], VIEN, 0.6) }); // prettier-ignore
  }
  bong(v, 16, 61.4, 8, 1.4);
  return v;
}

// ------------------------------------------------------------------ CỦA ĐẠI THỤ
/** Rễ vòng: rễ khí sinh vồng lên thành cổng, chui qua được. */
function reVong() {
  const v = new Tranh(112, 80);
  phan(v, (t) => t.khoi([[18, 73, 11, 20, 42, 8.6], [20, 42, 8.6, 40, 19, 7.4], [40, 19, 7.4, 68, 15, 7], [68, 15, 7, 90, 38, 8.4], [90, 38, 8.4, 95, 73, 11], [20, 46, 5, 8, 30, 2], [84, 28, 5, 98, 14, 2]], voCay(7, 0.34), { dinh: 2.4, day: 8 }), { vien: VIEN }); // prettier-ignore
  for (const [x, n] of [
    [36, 12],
    [48, 17],
    [57, 9],
    [69, 15],
    [77, 10],
  ]) {
    // prettier-ignore
    let y = 16;
    while (y < 60 && v.dac(x, y)) y++;
    for (let q = 0; q < n; q++) v.px(x + sin(q * 0.5) * 0.9, y + q, REU[q > n - 3 ? 4 : 2]);
  }
  muNam(v, 29, 47, 6, 4, HOA);
  muNam(v, 84, 54, 6, 4, HOA);
  bong(v, 18, 76.4, 15, 2.2);
  bong(v, 95, 76.4, 15, 2.2);
  return v;
}
/** Giọt sương khổng lồ đọng trên lá, trong suốt, phản chiếu trời. */
function giotSuong(_m, d) {
  const v = new Tranh(48, 48);
  phan(v, (t) => { for (let y = 34; y < 46; y++) for (let x = 2; x < 46; x++) { const [a, b] = [(x + 0.5 - 24) / 21, (y + 0.5 - 40) / 5]; if (a * a + b * b < 1) t.px(x, y, abs(b + a * 0.3) < 0.12 ? REU[4] : tong(REU, 0.66 - b * 0.18 - a * 0.1 + ((x + y * 2) % 7 === 0 ? -0.14 : 0))); } }, { vien: tron(REU[0], VIEN, 0.6) }); // prettier-ignore
  const [cx, cy, r] = d ? [26, 26, 13] : [22, 24, 15];
  phan(v, (t) => {
    for (let y = floor(cy - r); y <= cy + r * 0.92; y++) for (let x = floor(cx - r); x <= cx + r; x++) {
      const [a, b] = [(x + 0.5 - cx) / r, (y + 0.5 - cy) / (r * 0.92)];
      const q = hypot(a, b);
      if (q >= 1) continue;
      const loe = hypot(a + 0.42, b + 0.46);
      t.px(x, y, loe < 0.2 ? SUONG[4] : loe < 0.3 ? SUONG[3] : q > 0.84 ? SUONG[b > 0.2 ? 3 : 1] : b > 0.42 ? SUONG[3] : b > 0.1 ? SUONG[2] : tron(SUONG[1], REU[2], 0.25)); // prettier-ignore
    }
  }, { vien: SUONG[0] }); // prettier-ignore
  const nho = d ? [9, 36, 4] : [40, 35, 4.4];
  phan(v, (t) => t.khoi([nho], (_x, _y, s) => tong(SUONG, 0.3 + s * 0.8), { dinh: 0.4, day: 4 }), { vien: SUONG[0] }); // prettier-ignore
  bong(v, 24, 45.6, 21, 1.8);
  return v;
}
/** Nhựa hổ phách: khối nhựa rỉ ra từ vỏ, giữa có vật bị giữ lại. */
function hoPhach(_m, d) {
  const v = new Tranh(32, 32);
  phan(v, (t) => t.khoi(d ? [[10, 23, 7], [21, 21, 8], [15, 13, 5]] : [[12, 20, 9], [23, 24, 5.6], [10, 10, 4]], (x, y, s, f) => (f > 5.4 && s > 0.4 ? HPHACH[4] : tong(HPHACH, s * 1.02 + 0.04)), { dinh: 2, day: 7 }), { vien: HPHACH[0] }); // prettier-ignore
  const [cx, cy] = d ? [20, 20] : [13, 19];
  for (const [a, b] of d ? [[0, 0], [0, 1], [0, 2], [-1, -1], [1, -1], [-2, -2], [2, -2], [-1, 1], [1, 1]] : [[-2, 0], [-1, 0], [0, 0], [1, 0], [2, 0], [0, -1], [0, 1], [1, -2], [-1, -2], [-2, 2], [2, 2]]) v.px(cx + a, cy + b, HPHACH[0]); // prettier-ignore
  for (const [x, y] of d ? [[13, 11], [18, 16]] : [[8, 15], [9, 14], [9, 8]]) v.px(x, y, HPHACH[4]); // prettier-ignore
  bong(v, 16, 30, 13, 1.6);
  return v;
}
/** Mảnh vỏ: tấm vỏ cây dựng nghiêng, nấm tầng mọc thành kệ. */
function manhVo(_m, d) {
  const v = new Tranh(48, 48);
  const h = d ? -1 : 1;
  const X = (x) => 24 + h * (x - 24);
  phan(v, (t) => t.khoi([[X(14), 40, 7, X(20), 12, 5], [X(25), 41, 7, X(31), 17, 5], [X(35), 42, 5, X(38), 28, 3]], voCay(d + 11, 0.7), { dinh: 2, day: 6 }), { vien: VIEN }); // prettier-ignore
  for (const [x, y, r] of [[17, 22, 7], [27, 30, 8], [15, 35, 6]]) muNam(v, X(x), y, r, 3.4, d ? HPHACH : HOA); // prettier-ignore
  bong(v, X(25), 45.6, 18, 1.8);
  return v;
}
/** Vỏ quả: quả khô khổng lồ nứt đôi, lòng đầy hạt phát sáng. */
function voQua(_m, d) {
  const v = new Tranh(48, 32);
  const C = [0x3c2430, 0x6c4038, 0xa06848, 0xd09c64, 0xf0d09c];
  phan(v, (t) => { for (let y = 4; y < 30; y++) for (let x = 3; x < 45; x++) { const [a, b] = [(x + 0.5 - 24) / 20, (y + 0.5 - 17) / 12]; const q = a * a + b * b; if (q < 1) t.px(x, y, tong(C, 0.78 - b * 0.34 - a * 0.16 - (((x + floor(abs(b) * 4)) % 6) === 0 ? 0.16 : 0))); } }, { vien: VIEN }); // prettier-ignore
  const le = d ? 3 : -3;
  for (let y = 5; y < 22; y++) for (let x = 6; x < 42; x++) { const [a, b] = [(x + 0.5 - 24 - le) / 15, (y + 0.5 - 13) / 7]; const q = a * a + b * b + (bam(x >> 1, d) - 0.5) * 0.24; if (q < 1) v.px(x, y, q > 0.8 ? C[4] : q > 0.66 ? C[0] : 0x281420); } // prettier-ignore
  for (const [i, [x, y]] of [[16, 13], [22, 15], [28, 13], [33, 15], [25, 11], [19, 10]].entries()) { const u = x + le - 1; for (const [a, b, c] of [[0, 0, 3], [1, 0, 2], [0, 1, 2], [1, 1, 1], [0, -1, 2]]) v.px(u + a, y + b, i % 3 === 0 ? SUONG[c] : LUA[c]); } // prettier-ignore
  bong(v, 24, 29.6, 18, 1.8);
  return v;
}
/** Lá cầu: lá lớn nổi trên khoảng không, nối các cành. */
function laCau(_m, d) {
  const v = new Tranh(48, 32);
  const h = d ? -1 : 1;
  phan(v, (t) => {
    for (let y = 2; y < 24; y++) for (let x = 2; x < 46; x++) {
      const a = (h * (x + 0.5 - 24)) / 20;
      const giua = 12 - a * 3;
      const w = 8.6 * max(0, 1 - a * a) ** 0.62 * (1 - a * 0.22);
      const b = y + 0.5 - giua;
      if (abs(a) >= 1 || abs(b) >= w) continue;
      const gan = abs(b) < 0.7 || (floor(x - h * abs(b) * 1.1 + 60) % 7 === 0 && abs(b) < w - 1);
      t.px(x, y, gan ? REU[4] : tong(REU, 0.68 - b * 0.03 - (b > w - 2.2 ? 0.22 : 0)));
    }
  }, { vien: tron(REU[0], VIEN, 0.6) }); // prettier-ignore
  for (const [x, y] of [[16, 9], [30, 13]]) { v.px(x, y, SUONG[4]); v.px(x + 1, y, SUONG[2]); v.px(x, y + 1, SUONG[2]); } // prettier-ignore
  bong(v, 24, 29.6, 14, 1.6);
  return v;
}

/** Cùng khuôn với `dao-ngoc.mjs`; `chan` của rễ vòng tính cả nhịp giữa, bản đồ muốn cho chui qua thì khai hai ô chặn ở hai chân. */
export const HINH = {
  cay_nha: { dang: 1, mau: 1, ve: cayNha, khu: "nha", ten: "Cây nhà", chan: [6, 1] },
  nha_nu: { dang: 2, mau: 2, ve: nhaNu, khu: "nha", ten: "Nhà nụ hoa", chan: [2, 1] },
  den_qua: { dang: 2, mau: 1, ve: denQua, khu: "nha", ten: "Đèn quả", chan: [1, 1] },
  nam_o: { dang: 2, mau: 1, ve: namO, khu: "nha", ten: "Nấm ô", chan: [1, 1] },
  duong_xi: { dang: 2, mau: 1, ve: duongXi, khu: "cay", ten: "Dương xỉ lớn", chan: [0, 0] },
  nam_cum: { dang: 2, mau: 2, ve: namCum, khu: "cay", ten: "Nấm cụm", chan: [1, 1] },
  co_reu: { dang: 2, mau: 1, ve: coReu, khu: "cay", ten: "Cỏ rêu", chan: [0, 0] },
  hoa_giot: { dang: 2, mau: 2, ve: hoaGiot, khu: "cay", ten: "Hoa giọt", chan: [0, 0] },
  tua_leo: { dang: 2, mau: 1, ve: tuaLeo, khu: "cay", ten: "Tua leo", chan: [1, 1] },
  re_vong: { dang: 1, mau: 1, ve: reVong, khu: "thu", ten: "Rễ vòng", chan: [6, 1] },
  giot_suong: { dang: 2, mau: 1, ve: giotSuong, khu: "thu", ten: "Giọt sương lớn", chan: [3, 1] },
  ho_phach: { dang: 2, mau: 1, ve: hoPhach, khu: "thu", ten: "Nhựa hổ phách", chan: [2, 1] },
  manh_vo: { dang: 2, mau: 1, ve: manhVo, khu: "thu", ten: "Mảnh vỏ", chan: [2, 1] },
  vo_qua: { dang: 2, mau: 1, ve: voQua, khu: "thu", ten: "Vỏ quả", chan: [3, 1] },
  la_cau: { dang: 2, mau: 1, ve: laCau, khu: "thu", ten: "Lá cầu", chan: [0, 0], noi: true },
}; // prettier-ignore
