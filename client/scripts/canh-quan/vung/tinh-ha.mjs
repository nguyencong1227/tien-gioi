// Đồ cảnh HƯ KHÔNG TINH HÀ (KC-46 đã duyệt cho khoảng không giữa các giới, QUYET_DINH_M3 mục 139.1; #3669): phiến đá đen trôi giữa trời sao, sáng bằng ánh sao lam và tím. CHỜ duyệt: chưa vào `client/public/`.
// Khác U Hồn Điện (cũng tối): không cát, không lăng mộ, không lửa ma; đá cắt cạnh phẳng, nguồn sáng là sao, mảnh vỡ trôi lơ lửng. Cỡ theo px nhìn (ô 16), game phóng x2; mọi điểm ảnh đặc hẳn.
import { bam, tong, Tranh, tron } from "../net.mjs";
import { biaSao as biaSaoGoc, DEM, LAM, sangTru, thienNghi as thienNghiGoc, tinhDien as tinhDienGoc, tinhThach as tinhThachGoc, TIM, tru, VANG } from "../phac-linh-gioi.mjs"; // prettier-ignore
import { khung, taoBong } from "./gioi-noi.mjs";
import { phan } from "./u-hung-linh.mjs";

const { abs, atan2, cos, floor, hypot, min, PI, sin } = Math;
export const VIEN = 0x060612;
/** Bóng trên phiến đá đen. */
export const BONG = 0x14163a;
const MAU = [LAM, TIM];
const bong = taoBong(BONG);

/** Khối đá cắt cạnh: mặt trên sáng, hai mặt bên lệch sáng, khe rỉ ánh sao. `p` = [giữa, hàng mặt trên, nửa rộng, cao]. */
function khoiDa(v, [cx, y, rx, cao], l, R, khe = 1) {
  const ry = rx * 0.34;
  const mat = (ds, k) => phan(v, (t) => t.da(ds, (a, b) => tong(DEM, l + k + (bam(a >> 1, b >> 1, cx) - 0.5) * 0.1)), { vien: VIEN }); // prettier-ignore
  mat([[cx - rx, y], [cx, y + ry], [cx, y + ry + cao], [cx - rx, y + cao]], 0.14); // prettier-ignore
  mat([[cx, y + ry], [cx + rx, y], [cx + rx, y + cao], [cx, y + ry + cao]], -0.1); // prettier-ignore
  mat([[cx, y - ry], [cx + rx, y], [cx, y + ry], [cx - rx, y]], 0.4); // prettier-ignore
  if (khe) v.net([[cx - rx + 2, y + cao * 0.5], [cx, y + ry + cao * 0.5], [cx + rx - 2, y + cao * 0.5]], (_i, q) => R[q < 0.5 ? 2 : 1]); // prettier-ignore
}
/** Chấm sao chữ thập. */
const sao = (v, x, y, R, to = 1) => {
  v.px(x, y, R[4]);
  for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) for (let q = 1; q <= to; q++) v.px(x + a * q, y + b * q, R[q === 1 ? 3 : 2]); // prettier-ignore
};

// ------------------------------------------------------------------ CÂY SAO
/** Cây sao: cành đá đen chẻ góc gãy, mỗi đầu cành nở một ngôi sao. */
function caySao(m, d) {
  const v = new Tranh(48, 64);
  const R = MAU[m];
  const h = d ? -1 : 1;
  const X = (x) => 24 + h * (x - 24);
  const C = [[24, 61, 3.4, 23, 44, 2.4], [23, 44, 2.2, 13, 33, 1.5], [23, 46, 2.2, 35, 35, 1.5], [23, 44, 2, 25, 24, 1.3], [13, 33, 1.3, 9, 21, 0.9], [13, 33, 1.2, 18, 20, 0.8], [35, 35, 1.3, 40, 24, 0.9], [35, 35, 1.2, 32, 17, 0.8], [25, 24, 1.1, 24, 10, 0.8]].map(([a, b, r, c, e, q]) => [X(a), b, r, X(c), e, q]); // prettier-ignore
  phan(v, (t) => t.khoi(C, (x, y, s) => (bam(x >> 1, y >> 1, 9) > 0.93 ? R[2] : tong(DEM, s * 0.92 + 0.06)), { dinh: 0.5, day: 2.6 }), { vien: VIEN }); // prettier-ignore
  for (const [i, [a, b]] of [
    [9, 20],
    [18, 19],
    [40, 23],
    [32, 16],
    [24, 9],
    [11, 28],
    [37, 30],
  ].entries()) {
    // prettier-ignore
    const [x, y] = [X(a), b - 1];
    if (i < 5) for (let q = -3; q < 4; q++) for (let p = -3; p < 4; p++) if (abs(p) + abs(q) < 4) v.px(x + p, y + q, R[abs(p) + abs(q) < 2 ? 4 : abs(p) + abs(q) < 3 ? 3 : 1]); // prettier-ignore
    if (i < 5) sao(v, x, y, R, 4);
    else sao(v, x, y, R);
  }
  bong(v, 24, 61.4, 13, 2);
  return v;
}
/** Cỏ sao: lá mảnh tối, ngọn đọng chấm sáng. */
function coSao(m, d) {
  const v = new Tranh(16, 16);
  for (let i = 0; i < 9; i++) {
    const u = i / 8 - 0.5;
    const cao = (d ? 8 : 10) - abs(u) * 8 + bam(i, d) * 3;
    const [ex, ey] = [7.6 + u * 11, 15 - cao];
    v.net([[8 + u * 5, 15], [ex, ey]], (_i, k) => (k > 0.7 ? MAU[m][1] : tong(DEM, 0.56 + k * 0.5))); // prettier-ignore
    if (i % 2 === d) v.px(ex, ey - 1, MAU[m][4]);
    else v.px(ex, ey, MAU[m][2]);
  }
  bong(v, 8, 15, 6, 1);
  return v;
}
/** Hoa tinh vân: năm cánh xoáy, tâm trắng, mọc sát phiến đá. */
function hoaTinhVan(m, d) {
  const v = new Tranh(16, 16);
  const R = MAU[m];
  for (let y = 0; y < 13; y++)
    for (let x = 1; x < 15; x++) {
      const [a, b] = [x + 0.5 - 8, (y + 0.5 - 7) * 1.25];
      const r = hypot(a, b);
      const canh = 0.62 + 0.38 * cos(atan2(b, a) * 5 + r * 0.5 + d * 1.4);
      if (r / 6.6 < canh) v.px(x, y, R[r < 1.6 ? 4 : r < 3 ? 3 : r < 4.8 ? 2 : 1]);
    }
  v.vien(VIEN, { sang: 0.5, khuat: 0.84 });
  v.net([[8, 12], [8, 15]], DEM[3]); // prettier-ignore
  bong(v, 8, 15, 5, 1);
  return v;
}
/** Tinh thạch: cụm lăng trụ của bản phác. */
const tinhThach = (m, d) => khung(tinhThachGoc(MAU[m], d), 48, 48, 45, bong, 15);

// ------------------------------------------------------------------ ĐÁ TRÔI
/** Mảnh đá trôi: khối vỡ góc cạnh lơ lửng, mạch sáng chạy giữa. */
function daTroi(m, d) {
  const v = new Tranh(32, 32);
  const R = MAU[m];
  const y0 = d ? 3 : 1;
  const P = d ? [[6, 8], [17, 2], [27, 9], [22, 20], [12, 18]] : [[9, 3], [21, 5], [26, 14], [15, 23], [5, 13]]; // prettier-ignore
  const giua = d ? [16, 10] : [15, 12];
  P.forEach((p, i) => {
    const q = P[(i + 1) % P.length];
    const l = 0.62 - (p[0] + q[0] - 32) * 0.012 - (p[1] + q[1] - 22) * 0.022;
    phan(v, (t) => t.da([[p[0], p[1] + y0], [q[0], q[1] + y0], [giua[0], giua[1] + y0]], (x, y) => tong(DEM, l + (bam(x >> 1, y >> 1, i) - 0.5) * 0.12)), { vien: VIEN, sang: 0.3 }); // prettier-ignore
  });
  v.net([[P[0][0] + 1, P[0][1] + y0 + 1], [giua[0], giua[1] + y0], [P[2][0] - 2, P[2][1] + y0]], (_i, q) => R[q < 0.5 ? 3 : 2]); // prettier-ignore
  sao(v, giua[0], giua[1] + y0, R);
  bong(v, 16, 30, 8, 1.4);
  return v;
}
/** Bậc sáng: phiến ánh sao mỏng, nối thành cầu qua hư không. */
function bacSang(m, d) {
  const v = new Tranh(32, 16);
  const R = MAU[m];
  const le = d ? 2 : 0;
  phan(v, (t) => t.da([[4 + le, 4], [28 - le, 4], [25 - le, 9], [7 + le, 9]], (x, y) => R[y < 5 ? 4 : y < 7 ? 3 : y < 8 ? 2 : 1]), { vien: R[0] }); // prettier-ignore
  for (const x of d ? [11, 20] : [9, 16, 23]) v.px(x, 11, R[2]);
  bong(v, 16, 14, 9, 1.2);
  return v;
}
/** Vết nứt hư không: khe rách trên mặt phiến đá, thấy trời sao bên dưới. */
function vetNut(m, d) {
  const v = new Tranh(48, 16);
  const R = MAU[m];
  for (let x = 2; x < 46; x++) {
    const u = (x - 2) / 43;
    const giua = 8 + sin(u * 7 + d * 2.4) * 2.4 + (bam(x >> 2, d, 4) - 0.5) * 2;
    const r = sin(u * PI) * (3.2 + bam(x >> 1, d, 5) * 1.6);
    for (let y = floor(giua - r); y <= giua + r; y++) {
      const mep = min(y - (giua - r), giua + r - y);
      v.px(x, y, mep < 1 ? R[y < giua ? 3 : 2] : bam(x, y, 6) > 0.93 ? 0xffffff : bam(x >> 1, y, 7) > 0.7 ? 0x382468 : VIEN); // prettier-ignore
    }
  }
  for (const [x, y] of d ? [[12, 2], [34, 14]] : [[9, 13], [30, 2]]) v.px(x, y, R[3]); // prettier-ignore
  return v;
}
/** Hố sao rơi: miệng hố đá bật vành, lõi sao còn cháy trong lòng. */
function hoSao(m, d) {
  const v = new Tranh(48, 32);
  const R = MAU[m];
  for (let y = 6; y < 30; y++)
    for (let x = 2; x < 46; x++) {
      const k = hypot((x + 0.5 - 24) / 21, (y + 0.5 - 20) / 9.4) + (bam(floor((atan2(y - 20, (x - 24) * 0.45) + PI) * 3), d, 8) - 0.5) * 0.16; // prettier-ignore
      if (k > 1) continue;
      v.px(x, y, k > 0.78 ? tong(DEM, 0.84 - (y - 11) * 0.03 - (x - 24) * 0.006) : k > 0.66 ? DEM[y < 20 ? 0 : 3] : k > 0.4 ? tron(DEM[1], R[1], 0.5) : R[k > 0.24 ? 1 : 2]); // prettier-ignore
    }
  v.vien(VIEN, { sang: 0.5, khuat: 0.84 });
  phan(v, (t) => t.khoi([[24, 18, 4.4]], (_x, _y, s) => R[s > 0.62 ? 4 : s > 0.36 ? 3 : 2], { dinh: 0.4, day: 4.4 }), { vien: R[0] }); // prettier-ignore
  sao(v, 24, 17, R, 7);
  for (const [x, y] of d ? [[14, 9], [35, 12], [20, 5]] : [[32, 6], [13, 13], [37, 11]]) v.px(x, y, R[3]); // prettier-ignore
  bong(v, 24, 28, 22, 2.6);
  return v;
}

// ------------------------------------------------------------------ DI TÍCH SAO
const biaSao = (m) => khung(biaSaoGoc(MAU[m]), 48, 112, 108, bong, 15);
const thienNghi = () => khung(thienNghiGoc(), 96, 112, 108, bong, 30, 2.6);
const tinhDien = () => khung(tinhDienGoc(), 160, 128, 124, bong, 40, 2.4);
/** Cổng sao: hai trụ đá xiên không chạm nhau, giữa là màn sao xoáy. */
function congSao(m) {
  const v = new Tranh(80, 96);
  const R = MAU[m];
  for (let y = 10; y < 88; y++)
    for (let x = 10; x < 70; x++) {
      const [a, b] = [(x + 0.5 - 40) / 22, (y + 0.5 - 49) / 36];
      const r = hypot(a, b);
      if (r > 1) continue;
      const g = sin(r * 8 - atan2(b, a) * 2);
      v.px(x, y, r > 0.93 ? R[4] : bam(x, y, 12) > 0.985 ? 0xffffff : g > 0.55 ? R[2] : g > 0 ? R[1] : g > -0.6 ? R[0] : 0x140c34); // prettier-ignore
    }
  for (const h of [-1, 1]) {
    const X = (x) => 40 + h * x;
    const l = h < 0 ? 0.66 : 0.36;
    for (const ds of [
      [
        [20, 91],
        [34, 91],
        [33, 62],
        [23, 60],
      ],
      [
        [24, 56],
        [34, 58],
        [30, 32],
        [22, 34],
      ],
      [
        [21, 29],
        [29, 27],
        [18, 6],
        [13, 10],
      ],
    ]) {
      // prettier-ignore
      phan(v, (t) => t.da(ds.map(([x, y]) => [X(x), y]), (x, y) => tong(DEM, l + (bam(x >> 1, y >> 2, 13) - 0.5) * 0.12)), { vien: VIEN }); // prettier-ignore
      const [cx, cy] = [0, 1].map((k) => ds.reduce((t, p) => t + p[k], 0) / 4);
      v.net([[X(cx), cy - 6], [X(cx + 1), cy], [X(cx - 1), cy + 6]], (_i, q) => R[q < 0.5 ? 3 : 2]); // prettier-ignore
    }
  }
  bong(v, 40, 92, 36, 2.4);
  return v;
}
/** Đèn sao: cọc đá nhọn đỡ vòng vàng, ngôi sao treo giữa vòng. */
function denSao(m, d) {
  const v = new Tranh(32, 48);
  const R = MAU[m];
  phan(v, (t) => t.da([[13, 24], [19, 24], [21, 45], [11, 45]], (x) => tong(DEM, x < 16 ? 0.72 : 0.4)), { vien: VIEN }); // prettier-ignore
  v.net([[16, 28], [d ? 15 : 17, 34], [16, 41]], R[2]); // prettier-ignore
  phan(v, (t) => {
    for (let y = 1; y < 26; y++) for (let x = 3; x < 29; x++) {
      const [a, b] = [x + 0.5 - 16, y + 0.5 - 13];
      const r = d ? abs(a) + abs(b) : hypot(a, b);
      if (r < (d ? 9.6 : 8.6) || r > (d ? 12 : 11)) continue;
      t.px(x, y, tong(VANG, 0.74 - (a + b) * 0.03));
    }
  }, { vien: VIEN }); // prettier-ignore
  for (let q = -3; q < 4; q++) for (let p = -3; p < 4; p++) if (abs(p) + abs(q) < 4) v.px(16 + p, 13 + q, R[abs(p) + abs(q) < 2 ? 4 : 3]); // prettier-ignore
  sao(v, 16, 13, R, 6);
  bong(v, 16, 45.4, 9, 1.6);
  return v;
}
/** Khối vỡ: bậc thềm của điện cũ, khối trên đã tách ra trôi lệch. */
function khoiVo(m, d) {
  const v = new Tranh(48, 48);
  const R = MAU[m];
  khoiDa(v, d ? [26, 30, 19, 8] : [22, 30, 19, 8], 0.3, R);
  khoiDa(v, d ? [18, 12, 10, 7] : [30, 11, 11, 7], 0.36, R);
  for (const [x, y] of d ? [[32, 21], [12, 24]] : [[14, 20], [36, 25]]) khoiDa(v, [x, y, 3, 3], 0.4, R, 0); // prettier-ignore
  bong(v, d ? 26 : 22, 45, 20, 2);
  return v;
}
/** Neo hư không: trụ thấp buộc xích sao, xích vươn lên trời rồi đứt giữa chừng. */
function neoXich(m, d) {
  const v = new Tranh(32, 64);
  const R = MAU[m];
  const h = d ? -1 : 1;
  phan(v, (t) => tru(t, 16, 52, 60, 8, 10, (u, k) => (abs(k - 0.4) < 0.1 ? R[2] : tong(DEM, sangTru(u) * 0.95)), 0.26), { vien: VIEN }); // prettier-ignore
  for (let i = 0; i < (d ? 6 : 7); i++) {
    const [x, y] = [16 + h * (i * 1.1 + sin(i * 0.8)), 47 - i * 6.6];
    phan(v, (t) => {
      for (let q = -4; q <= 4; q++) for (let p = -3; p <= 3; p++) { const r = hypot(p / (i % 2 ? 1.4 : 2.8), q / 4); if (r < 1.1 && r > (i % 2 ? 0 : 0.55)) t.px(x + p, y + q, i > 4 ? R[3] : tong(DEM, 0.84 - p * 0.1)); } // prettier-ignore
    }, { vien: VIEN }); // prettier-ignore
  }
  bong(v, 16, 61.4, 12, 1.8);
  return v;
}

/** Cùng khuôn với `HINH` của `dao-ngoc.mjs`; `mau` 0 = lam, 1 = tím; `phang` = nằm trên mặt đất, không có bóng. */
export const HINH = {
  cay_sao: { dang: 2, mau: 2, ve: caySao, khu: "cay", ten: "Cây sao", chan: [1, 1] },
  co_sao: { dang: 2, mau: 2, ve: coSao, khu: "cay", ten: "Cỏ sao", chan: [0, 0] },
  hoa_tinh_van: { dang: 2, mau: 2, ve: hoaTinhVan, khu: "cay", ten: "Hoa tinh vân", chan: [0, 0] },
  tinh_thach: { dang: 2, mau: 2, ve: tinhThach, khu: "da", ten: "Tinh thạch", chan: [2, 1] },
  da_troi: { dang: 2, mau: 2, ve: daTroi, khu: "da", ten: "Mảnh đá trôi", chan: [0, 0], noi: true },
  bac_sang: { dang: 2, mau: 2, ve: bacSang, khu: "da", ten: "Bậc sáng", chan: [0, 0], noi: true },
  vet_nut: { dang: 2, mau: 2, ve: vetNut, khu: "da", ten: "Vết nứt hư không", chan: [0, 0], phang: true },
  ho_sao: { dang: 2, mau: 2, ve: hoSao, khu: "da", ten: "Hố sao rơi", chan: [3, 1] },
  bia_sao: { dang: 1, mau: 2, ve: biaSao, khu: "tich", ten: "Bia sao", chan: [2, 1] },
  thien_nghi: { dang: 1, mau: 1, ve: thienNghi, khu: "tich", ten: "Thiên nghi", chan: [4, 1] },
  tinh_dien: { dang: 1, mau: 1, ve: tinhDien, khu: "tich", ten: "Tinh điện", chan: [9, 3] },
  cong_sao: { dang: 1, mau: 2, ve: congSao, khu: "tich", ten: "Cổng sao", chan: [5, 1] },
  den_sao: { dang: 2, mau: 2, ve: denSao, khu: "tich", ten: "Đèn sao", chan: [1, 1] },
  khoi_vo: { dang: 2, mau: 2, ve: khoiVo, khu: "tich", ten: "Khối vỡ", chan: [2, 1] },
  neo_xich: { dang: 2, mau: 2, ve: neoXich, khu: "tich", ten: "Neo hư không", chan: [1, 1] },
}; // prettier-ignore
