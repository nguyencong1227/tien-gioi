// Chiêu TRÙM vẽ lại theo chuẩn mục 139.3, lô 2 (QUYET_DINH_M3 mục 144). Cùng luật với `ct-chuan-139.mjs`: ba nhịp, hình lệch tự nhiên, vật đứng dựng thẳng, không vượt vùng trúng, sau hai khung bùng nhất thì nhìn xuyên được.
import { Man, bam, dan, doi, gay, kep, mang, net, nhieu } from "./but.mjs";
import { xenTron } from "./ct-but.mjs";
import { dom, gomMau, lech, nem, nhat, suong, xuyen } from "./ct-chuan-139.mjs";

const { PI, abs, cos, floor, hypot, max, min, sin, sqrt } = Math;
const TAU = PI * 2;
/** Chỉ giữ phần trong vành [r0, r]. */
const vanh = (m, c, r0, r) => nhat(m, (x, y) => { const d = hypot(x - c, y - c); return d < r0 || d > r ? 0 : 1; }); // prettier-ignore
/** Chỗ trống phía trên điểm (x, y) tới mép vòng bán kính `R` tâm `c`, chừa `w` px hai bên. */
export const troi = (c, R, x, y, w = 6) => y - c + sqrt(max(0, R ** 2 - (abs(x - c) + w) ** 2));
/** Nền xoáy trong vành: nhiễu vặn theo bán kính, năm màu `C` từ sáng tới tối, mép rách. */
export const nenXoay = (m, c, r0, r1, { xoay = 0, van = 0.02, a, hat, C, day = 0.3, co = 0.045 }) =>
  m.to((x, y) => {
    const [dx, dy] = [x - c, y - c];
    const r = hypot(dx, dy);
    if (r < r0 || r > r1) return null;
    const q = r * van + xoay;
    const [u, v] = [dx * cos(q) - dy * sin(q), dx * sin(q) + dy * cos(q)];
    const s = nhieu(u * co + 30, v * co + 30, hat) * 0.7 + nhieu(u * co * 3 + 50, v * co * 3 + 50, hat + 1) * 0.3; // prettier-ignore
    const d = s - day - 0.3 * kep((r - r1 + 14) / 14) ** 2;
    if (d < 0) return null;
    return d < 0.03 ? [C[0], a * 1.25] : d < 0.12 ? [C[1], a] : d < 0.24 ? [C[2], a] : [C[3], a];
  });
/** Gợn sóng âm: vòng méo dày mỏng, đứt quãng. */
export const gonAm = (m, c, R, day, C, a, hat, dut = 0) =>
  m.to((x, y) => {
    const d = hypot(x - c, y - c);
    if (abs(d - R) > R * 0.07 + day * 1.7) return null;
    const [cg, sg] = [(x - c) / d, (y - c) / d];
    const n = nhieu(cg * 3 + 20, sg * 3 + 20, hat);
    const w = day * (0.4 + n * 1.2) * kep((n - dut) / 0.1);
    const t = abs(d - R - (n - 0.5) * R * 0.13);
    return n < dut || t > w ? null : [t < w * 0.5 ? C[0] : C[1], a];
  });

// ---------------------------------------------------------------- CT-110 Sơn Hà Chấn Địa (Viên Lão Tổ, vành, vẽ nửa cỡ)
const DA = [0xf4f4ec, 0xb4bcb4, 0x7c8c88, 0x4c5c60, 0x283438, 0x10181c];
const XANH = [0xa4d870, 0x5ca04c, 0x2c6440];
const SONG = [0xffffff, 0xa0ecff, 0x40a8dc, 0x1c6098];
const DAT = [0xdcb880, 0x9c7448, 0x5c4028, 0x301c14];
const NUI = [[-2.2, 84, 62, 30], [-1.25, 90, 44, 24], [-0.35, 82, 56, 27], [0.55, 88, 48, 26], [1.5, 84, 66, 33], [2.35, 92, 46, 24], [3.1, 80, 54, 26]].map(([g, r, h, w], i) => ({ i, h, w, x: cos(g) * r, y: sin(g) * r + 14 })).sort((a, b) => a.y - b.y); // prettier-ignore
/** Ngọn núi đá dựng đứng, chân giữa (x, y): sườn trái sáng, sườn phải tối, sống gãy khúc, chóp tuyết, chân xanh. `vo` 0..1 = lở dần từ đỉnh. */
function nui(m, x, y, h, w, hat, vo = 0) {
  const dinh = lech(hat, 311) * 0.22;
  const cao = (u) => {
    const d = u < dinh ? (dinh - u) / (1 + dinh) : (u - dinh) / (1 - dinh);
    const vai = 0.26 * max(0, 1 - abs(u - (dinh > 0 ? -0.48 : 0.5)) / 0.3); // vai núi phụ
    return max((1 - d) ** 1.25, vai + (1 - d) * 0.45) * (1 - 0.16 * nhieu(u * 9 + 20, hat, 313));
  };
  for (let px = -w; px <= w; px++) {
    const u = px / w;
    const H = h * cao(u) * (1 - vo * (0.5 + 0.5 * nhieu(u * 6 + 9, hat, 315)));
    if (H < 1) continue;
    for (let v = -2 * (1 - u * u); v <= H; v++) {
      const song = dinh + (nhieu(v * 0.16, hat, 317) - 0.5) * 0.5 * (1 - v / h); // đường sống
      const khe = nhieu(u * 7 + 20, v * 0.07 + 20, hat + 319);
      const mep = v > H - 1.5 || abs(u) > 0.96;
      const sang = u < song;
      const mau =
        mep ? DA[5]
        : v > h * 0.62 - khe * 9 && !vo ? (sang ? DA[0] : DA[1])
        : v < h * 0.1 + khe * 6 ? (sang ? XANH[0] : XANH[2])
        : v < h * 0.16 + khe * 8 ? (sang ? XANH[1] : XANH[2])
        : sang ? (khe > 0.6 ? DA[1] : khe > 0.38 ? DA[2] : DA[3])
        : khe > 0.58 ? DA[3] : DA[4]; // prettier-ignore
      m.phu(x + px, y - v, mau);
    }
  }
}
function sonHa(k) {
  const m = new Man(232, 232);
  const c = 116;
  const T = k - 2;
  const [r0, r1] = [R0.son, 115];
  const dongSong = (a, n) => {
    // sông vỡ bờ: dòng chảy uốn không đều giữa các chân núi
    const ds = Array.from({ length: 90 }, (_, q) => {
      const g = (TAU * q) / 89 - 0.6;
      return doi(c, c, g, 54 + 13 * sin(g * 3 + 0.6) + 7 * sin(g * 5 + 2));
    });
    const r = (t) => n * (4.4 + 2.4 * nhieu(cos(t * TAU) * 3 + 9, sin(t * TAU) * 3 + 9, 321));
    net(m, ds, r, [[0.55, SONG[1], a], [0.14, SONG[2], a], [0, SONG[3], a]]); // prettier-ignore
    for (let i = 0; i < 26; i++) {
      const p = ds[floor(bam(i, 323 + k) * 84)];
      dom(m, p[0] + lech(i, 325) * 4, p[1] + lech(i, 327) * 3 - 1, 2, SONG[0], SONG[1], a);
    }
  };
  const nut = (L, sang) => {
    for (const q of NUI) {
      const p = [c + q.x, c + q.y];
      for (let j = 0; j < 4; j++) {
        const ds = gay(p, doi(...p, (TAU * j) / 4 + lech(q.i * 4 + j, 329), L * (0.7 + bam(j, q.i) * 0.6)), 4, 4, q.i * 5 + j); // prettier-ignore
        net(m, ds, (t) => 2.2 * (1 - t) + 0.7, [[0, DAT[3], 240]]);
        if (sang && j % 2) net(m, ds, (t) => 0.9 * (1 - t) + 0.2, [[0, DAT[0], 220]]);
      }
    }
  };
  if (T < 0) {
    // vận: đất phồng nứt ở chỗ núi sắp trồi, đá con nảy
    nut([9, 15][k], true);
    for (const q of NUI) {
      if (k) nui(m, c + q.x, c + q.y, q.h * 0.2, q.w * 0.6, q.i);
      for (let j = 0; j < 4; j++) dom(m, c + q.x + lech(j, 331 + q.i) * 14, c + q.y - 3 - bam(j, 333 + q.i) * (8 + k * 9), 2 + (j % 2), DAT[j % 2], DAT[3]); // prettier-ignore
    }
    return vanh(gomMau(m, [...DAT, ...DA, ...XANH]), c, r0, 102);
  }
  const a = [215, 165, 125, 88, 50][T];
  nenXoay(m, c, r0, [r1, r1, 112, 102, 92][T], { xoay: -T * 0.06, van: 0.008, a, hat: 335, C: [DAT[0], DAT[1], DAT[2], DAT[3]], day: [0.12, 0.2, 0.3, 0.38, 0.45][T] }); // prettier-ignore
  nut([34, 38, 38, 32, 24][T], T < 2);
  if (T < 4) dongSong([245, 235, 200, 130][T], [0.8, 1, 0.9, 0.6][T]);
  for (const q of NUI) {
    const [x, y] = [c + q.x, c + q.y];
    const h = min(q.h * [0.72, 1.12, 1, 1][T], troi(c, 113, x, y, q.w * 0.35));
    if (T < 2) nui(m, x, y, h, q.w, q.i);
    else if (T === 2) {
      const n = new Man(m.w, m.h);
      nui(n, x, y, h, q.w, q.i, 0.55);
      dan(m, n, () => 0.7);
    }
    // bụi quanh chân núi
    for (let j = -1; j < 2; j++) suong(m, x + j * (q.w * 0.7 + T * 3), y + 2 - T, 9 + T * 2.5, 5 + T * 1.5, [DAT[0], DAT[1]], [200, 150, 110, 70, 40][T], 337 + q.i * 3 + j); // prettier-ignore
    // đá lở văng theo đường rơi
    for (let j = 0; j < 7; j++) {
      const t = [0.2, 0.5, 0.75, 0.95, 1][T];
      const [u, v] = nem(x + lech(j, 347) * 8, y - h * 0.3 * (1 - t), (TAU * j) / 7 + lech(j, 341 + q.i) * 0.4, 24 + bam(j, 343 + q.i) * 16, 16, t); // prettier-ignore
      const R = (2 + bam(j, 345) * 2.6) * (T > 2 ? 0.8 : 1);
      if (T && (T < 4 || j % 2)) mang(m, [0, 1, 2, 3].map((e) => [...doi(u, v, e * 1.57 + j, R * (0.7 + bam(e, j) * 0.5)), 1]), (_p, w) => (w < v ? DA[1] : DA[3]), DA[5], [255, 255, 220, 160, 90][T]); // prettier-ignore
    }
  }
  if (T >= 2) xuyen(m, [0, 0, 158, 135, 90][T]);
  return vanh(gomMau(m, [...DA, ...XANH, ...SONG, ...DAT]), c, r0, [r1, r1, 112, 102, 92][T]);
}

// ---------------------------------------------------------------- CT-30 Thiên Lang Khiếu (Thiên Lang Vương, vành, vẽ nửa cỡ)
const TRANG = [0xffffff, 0xd4ecff, 0x8cbcf4, 0x4c78cc, 0x26408c, 0x101c48];
/** Sói ngồi tru trăng nhìn nghiêng, mõm hất lên; đơn vị ~40 cao, chân ở (0, 0). */
const SOI = [[-13, 0, 1], [-15, -8], [-12, -17], [-6, -24], [-3, -31], [-4, -37, 1], [0, -36], [3, -38], [9, -47, 1], [11, -45, 1], [8, -39, 1], [12, -41, 1], [12, -38, 1], [8, -33], [6, -26], [7, -16], [6, -8], [9, 0, 1], [3, 0, 1], [1, -8], [-2, -7], [-1, 0, 1]]; // prettier-ignore
const DUOI = [
  [-12, -2, 1],
  [-20, -3],
  [-26, -10],
  [-25, -18, 1],
  [-20, -12],
  [-13, -8, 1],
];
function soi(m, x, y, z, s, a, hat) {
  const q = (P) => P.map(([u, v, n]) => [x + u * z * s, y + v * z, n ?? 0]);
  const long = (u, v) => {
    const [p, r] = [((u - x) * s) / z, (v - y) / z];
    const b = nhieu(p * 0.3 + 20, r * 0.16 + 20, hat);
    if (p > 2.5 && r > -33 && r < -8 && b > 0.35) return TRANG[0]; // ức trắng
    return b > 0.62 ? TRANG[1] : b > 0.4 ? TRANG[2] : p < -4 ? TRANG[4] : TRANG[3];
  };
  mang(m, q(DUOI), long, TRANG[5], a, 1.2);
  mang(m, q(SOI), long, TRANG[5], a, 1.2);
  const e = q([[4.4, -37]])[0];
  dom(m, floor(e[0]), floor(e[1]), 2, 0xfff0a0, TRANG[5], a);
}
const BAY_SOI = [[-2.25, 88, 1], [-0.95, 92, 0.92], [0.12, 92, 1.12], [1.35, 84, 1.3], [2.72, 90, 1.2]].map(([g, r, z], i) => ({ i, z: z * 0.98, s: cos(g) < 0 ? -1 : 1, x: cos(g) * r, y: sin(g) * r + 20 })).sort((a, b) => a.y - b.y); // prettier-ignore
/** Lưỡi trăng khuyết bay ra, hướng `g`. */
const luoiTrang = (m, x, y, R, g, a) =>
  m.to((u, v) => {
    const d = hypot(u - x, v - y);
    const e = hypot(u - x + cos(g) * R * 0.5, v - y + sin(g) * R * 0.5);
    if (d > R || e < R * 0.92) return null;
    return [d > R - 1.2 || e < R * 0.92 + 0.9 ? TRANG[3] : d > R * 0.8 ? TRANG[0] : TRANG[1], a];
  });
function langKhieu(k) {
  const m = new Man(254, 254);
  const c = 127;
  const T = k - 2;
  const [r0, r1] = [R0.lang, 126.5];
  if (T < 0) {
    // vận: ánh trăng rót xuống năm chỗ, bóng sói hiện dần
    for (const q of BAY_SOI) {
      const [x, y] = [c + q.x, c + q.y];
      for (let j = -1; j < 2; j++) net(m, [[x + j * 7 + 9, y - 28 - bam(q.i, j + 3) * 7], [x + j * 7, y]], (t) => (j ? 1 : 2) * (0.5 + t), [[0.5, TRANG[0], 215], [0, TRANG[2], 165]]); // prettier-ignore
      m.to((u, v) => { const d = hypot((u - x) / 17, (v - y) / 6); return d > 1 ? null : [d > 0.75 ? TRANG[2] : TRANG[5], d > 0.75 ? 190 : 110]; }); // prettier-ignore
      if (k) { const n = new Man(m.w, m.h); soi(n, x, y, q.z * 0.74, q.s, 255, 361 + q.i); dan(m, n, () => 0.6); } // prettier-ignore
    }
    return vanh(gomMau(m, TRANG), c, r0, 118);
  }
  nenXoay(m, c, r0, [r1, r1, 117, 98, 90][T], { xoay: -T * 0.4, van: 0.03, a: [200, 155, 120, 84, 48][T], hat: 363, C: [TRANG[0], TRANG[2], TRANG[3], TRANG[4]], day: [0.26, 0.34, 0.4, 0.46, 0.53][T] }); // prettier-ignore
  // tiếng tru: sóng âm trăng nối nhau ra mép
  for (let j = 0; j < 3; j++) {
    const R = 52 + (T - j) * 30 + 8;
    if (R > r0 + 6 && R < 122) gonAm(m, c, R, [4.6, 4, 3, 2, 1.4][T], TRANG, [255, 240, 200, 140, 80][T], 365 + j, [0, 0.3, 0.38, 0.45, 0.5][T]); // prettier-ignore
  }
  if (T === 0) gonAm(m, c, 114, 4, TRANG, 245, 371, 0.25);
  if (T < 4)
    for (let i = 0; i < 9; i++) {
      const g = (TAU * i) / 9 + lech(i, 373) * 0.3 + 0.35;
      const r = [66, 88, 96, 85][T] + lech(i, 375) * 7;
      luoiTrang(m, ...doi(c, c, g, r), (9 + bam(i, 377) * 6) * [1, 1.15, 1, 0.7][T], g + 0.2, [255, 245, 190, 120][T]); // prettier-ignore
    }
  for (const q of BAY_SOI) {
    const [x, y] = [c + q.x, c + q.y];
    const z = min(
      q.z * [1, 1.14, 1.1][T] || 0,
      troi(c, T === 2 ? 116 : 124, x + 9 * q.s, y, 4) / 48,
    );
    if (T < 2) soi(m, x, y, z, q.s, 255, 361 + q.i);
    else if (T === 2) { const n = new Man(m.w, m.h); soi(n, x, y, z, q.s, 255, 361 + q.i); dan(m, n, (u, v) => (nhieu(u * 0.14, v * 0.14, 379) > 0.42 ? 0.66 : 0)); } // prettier-ignore
    if (T >= 1)
      for (let j = 0; j < 10; j++) {
        const t = [0, 0.3, 0.55, 0.8, 1][T];
        dom(m, x + lech(j, 381 + q.i) * (14 + t * 12), y - bam(j, 383 + q.i) * 40 - t * 12, j % 3 && T < 4 ? 2 : 1, TRANG[j % 2], TRANG[3], [0, 255, 210, 150, 90][T]); // prettier-ignore
      }
  }
  if (T >= 2) xuyen(m, [0, 0, 158, 130, 85][T]);
  return vanh(gomMau(m, [...TRANG, 0xfff0a0]), c, r0, [r1, r1, 117, 98, 90][T]);
}

// ---------------------------------------------------------------- CT-87 Hổ Uy Áp (Hổ Hoàng tàn hồn, vòng r 100)
const HO = [0xfff8dc, 0xffd070, 0xf09830, 0xb05c1c, 0x5c2c14, 0x200c0c];
const MIENG = [0xff8c6c, 0xb82c28, 0x4c0c14];
/** Đầu hổ gầm nhìn thẳng, tâm (x, y), cỡ `z`; `ha` 0..1 = miệng há. */
function dauHo(m, x, y, z, ha, a = 255) {
  const q = (P, s = 1) => P.map(([u, v, n]) => [x + u * s * z, y + v * z, n ?? 0]);
  const d = 12 * ha;
  const nua = [[0, -25], [8, -26], [13, -31], [20, -33], [25, -27], [23, -19], [27, -9], [33, -3, 1], [27, 1], [31, 9, 1], [24, 10], [25, 18, 1], [17, 17 + d * 0.5], [10, 21 + d], [0, 23 + d]]; // prettier-ignore
  mang(m, [...q(nua), ...q(nua.slice(1, -1).reverse(), -1)], (u, v) => {
    const [p, r] = [(u - x) / z, (v - y) / z];
    const b = nhieu(p * 0.16 + 20, r * 0.3 + 20, 401) * 0.5;
    const l = abs(p) * 0.03 + b + (p > 0 ? 0.16 : 0) - r * 0.004;
    return l > 0.95 ? HO[3] : l > 0.6 ? HO[2] : HO[1];
  }, HO[5], a, 2); // prettier-ignore
  for (const s of [-1, 1]) {
    const M = (P, c, v = null, day = 1.2) => mang(m, q(P, s), c, v, a, day);
    M(
      [
        [13, -25, 1],
        [18, -30],
        [22, -26],
        [19, -19, 1],
      ],
      MIENG[1],
    ); // lòng tai
    M(
      [
        [9, -3],
        [20, -1],
        [27, 6],
        [21, 12],
        [9, 12],
      ],
      HO[0],
    ); // má trắng
    M(
      [
        [3, -12],
        [9, -18],
        [16, -17, 1],
        [11, -11],
        [5, -8],
      ],
      HO[0],
    ); // mày trắng
    // vằn: mỗi bên một bộ lệch nhau
    const e = s > 0 ? 1.5 : 0;
    for (const V of [[[24, -14 + e, 1], [13, -13 + e], [24, -9 + e, 1]], [[29, -4 + e, 1], [18, -5 + e], [27, 0 + e, 1]], [[27, 7 + e, 1], [18, 4 + e], [24, 10 + e, 1]], [[10, -25, 1], [7, -17 - e], [5, -25, 1]]]) M(V, HO[5]); // prettier-ignore
    // mắt xếch rực
    M(
      [
        [4, -4, 1],
        [8, -9],
        [16, -11, 1],
        [13, -4],
        [8, -2],
      ],
      HO[5],
    );
    M(
      [
        [6, -4.4, 1],
        [9, -7.6],
        [13.6, -9, 1],
        [11.6, -4.8],
        [8.4, -3.4],
      ],
      0xfff460,
    );
    M(
      [
        [9.2, -7.6, 1],
        [10.6, -7.8, 1],
        [10.4, -4, 1],
        [9.4, -3.8, 1],
      ],
      HO[5],
    );
    for (let j = 0; j < 3; j++) net(m, q([[10, 7 + j * 2.4], [22, 5 + j * 4], [34, 4 + j * 7]], s), (t) => 0.9 * (1 - t) + 0.3, [[0, 0xffffff, 235]], a / 255); // prettier-ignore
  }
  mang(
    m,
    q([
      [-1.6, -29, 1],
      [1.8, -29, 1],
      [1, -14, 1],
    ]),
    HO[5],
    null,
    a,
  ); // vằn trán
  mang(
    m,
    q([
      [-7, -23, 1],
      [7, -22, 1],
      [6, -19.5, 1],
      [-6, -20, 1],
    ]),
    HO[5],
    null,
    a,
  );
  // miệng: hàm há, lưỡi, răng nanh
  if (ha > 0) {
    mang(m, q([[-13, 8, 1], [0, 6], [13, 8, 1], [11, 15 + d * 0.5], [6, 18 + d], [-6, 18 + d], [-11, 15 + d * 0.5]]), (_u, v) => (v > y + (14 + d * 0.3) * z ? MIENG[1] : MIENG[2]), HO[5], a, 1.6); // prettier-ignore
    mang(m, q([[-5, 17 + d, 0], [-5, 12 + d * 0.6], [0, 11 + d * 0.5], [5, 12 + d * 0.6], [5, 17 + d]]), MIENG[0], null, a); // prettier-ignore
    for (const s of [-1, 1]) {
      mang(
        m,
        q(
          [
            [5.6, 7, 1],
            [11, 8, 1],
            [8, 17 + d * 0.25, 1],
          ],
          s,
        ),
        HO[0],
        HO[5],
        a,
        0.8,
      );
      mang(m, q([[6, 18 + d, 1], [10, 15 + d * 0.7, 1], [7.6, 10 + d * 0.45, 1]], s), HO[0], HO[5], a, 0.8); // prettier-ignore
    }
  } else
    net(
      m,
      q([
        [-9, 12],
        [0, 9],
        [9, 12],
      ]),
      () => 1.3,
      [[0, HO[5], 255]],
      a / 255,
    );
  mang(m, q([[-5, 0, 1], [5, 0, 1], [2.6, 4.4], [0, 6, 1], [-2.6, 4.4]]), MIENG[1], HO[5], a, 1); // prettier-ignore
}
function hoUyAp(k) {
  const m = new Man(202, 202);
  const c = 101;
  const T = k - 3;
  if (T < 0) {
    // vận: khói tối dồn về, đôi mắt hổ mở dần trong khói
    for (let i = 0; i < 12; i++) {
      const g = (TAU * i) / 12 + lech(i, 403) * 0.25 + k * 0.45;
      const ds = Array.from({ length: 13 }, (_, q) => doi(c, c, g + q * 0.06, [88, 76, 64][k] + lech(i, 405) * 7 - q * 1.9)); // prettier-ignore
      net(m, ds, (t) => 0.4 + 2.8 * t * (1.25 - t), [
        [0.5, HO[1], 235],
        [0, HO[3], 190],
      ]);
    }
    for (let j = 0; j < 5; j++) suong(m, c + lech(j, 407) * 24, c - 42 + lech(j, 409) * 11, 20 + k * 3, 12 + k * 2, [HO[4], HO[5]], [90, 115, 118][k], 411 + j); // prettier-ignore
    const mo = [0.3, 0.7, 1.1][k];
    for (const s of [-1, 1]) {
      const e = (P, C) => mang(m, P.map(([u, v, n]) => [c + s * u, c - 42 + v * mo, n ?? 0]), C, null); // prettier-ignore
      e(
        [
          [7, 2, 1],
          [15, -7],
          [29, -11, 1],
          [24, 3],
          [14, 6],
        ],
        HO[5],
      );
      e(
        [
          [10, 1.6, 1],
          [16, -4.6],
          [26, -8, 1],
          [22, 2],
          [14, 4],
        ],
        k ? 0xfff460 : HO[2],
      );
      e(
        [
          [16.6, -5, 1],
          [19, -5.6, 1],
          [18.6, 3.4, 1],
          [17, 3.6, 1],
        ],
        HO[5],
      );
    }
    return xenTron(gomMau(m, [...HO, 0xfff460]), [c, c], 98);
  }
  const R = [98, 99, 98, 95, 90, 82][T];
  nenXoay(m, c, 0, R, { xoay: -T * 0.2, van: 0.006, a: [205, 160, 120, 90, 60, 32][T], hat: 413, C: [HO[0], HO[2], HO[3], HO[4]], day: [0.14, 0.22, 0.32, 0.4, 0.46, 0.52][T] }); // prettier-ignore
  // uy áp: sóng gầm dồn ra mép, đất rạn theo
  for (let i = 0; i < 11; i++) {
    const g = (TAU * i) / 11 + lech(i, 415) * 0.3;
    const ds = gay(doi(c, c, g, 30), doi(c, c, g, 68 + bam(i, 417) * 24), 6, 6, 51 + i);
    net(m, ds, (t) => 3.6 * (1 - t) + 0.9, [[0, HO[5], 240]], [1, 1, 0.8, 0.6, 0.4, 0.2][T]);
    if (T < 3) net(m, ds, (t) => 1.5 * (1 - t) + 0.3, [[0, HO[1], 250]], [1, 0.9, 0.5][T]);
  }
  for (let j = 0; j < 3; j++) {
    const r = 62 + (T - j) * 17;
    if (T < 5 && r > 40 && r < 95) gonAm(m, c, r, [4.4, 3.8, 2.8, 2, 1.4][T], [HO[0], HO[1]], [255, 235, 190, 130, 80][T], 419 + j, [0.1, 0.28, 0.36, 0.44, 0.5][T]); // prettier-ignore
  }
  if (T === 0) gonAm(m, c, 90, 4, [HO[0], HO[1]], 250, 425, 0.2);
  if (T < 2) dauHo(m, c, c - [34, 36][T], [1.35, 1.6][T], [0.5, 1][T]);
  else if (T === 2) { const n = new Man(m.w, m.h); dauHo(n, c, c - 36, 1.68, 1); dan(m, n, (u, v) => (nhieu(u * 0.1, v * 0.1, 427) > 0.36 ? 0.62 : 0)); } // prettier-ignore
  // đất đá và than hồng bật lên quanh vành
  for (let i = 0; i < 26; i++) {
    const g = (TAU * i) / 26 + lech(i, 429) * 0.2;
    const t = [0.15, 0.4, 0.65, 0.88, 1, 1][T];
    const [x, y] = nem(...doi(c, c, g, 44), g, 24 + bam(i, 431) * 22, 18, t);
    if (T < 4 || i % 2) dom(m, x, y, i % 3 ? 2 : 3, i % 3 ? HO[i % 2] : HO[4], HO[5], [255, 255, 215, 160, 110, 60][T]); // prettier-ignore
  }
  if (T >= 2) xuyen(m, [0, 0, 158, 135, 100, 60][T]);
  return xenTron(gomMau(m, [...HO, ...MIENG, 0xfff460, 0xffffff]), [c, c], R + 0.5);
}

// ---------------------------------------------------------------- CT-114 Tâm Viên Ý Mã (Thính Pháp Viên Vương, vành, vẽ nửa cỡ)
const KIM = [0xfffce8, 0xffe48c, 0xf4b040, 0xb87020, 0x643410, 0x281008];
const LUA = [0xfff4c0, 0xffa048, 0xe0502c];
const q2 = (x, y, z, s) => (P) => P.map(([u, v, n]) => [x + u * z * s, y + v * z, n ?? 0]);
/** Ngựa khí vàng phi nước đại, nhìn ngang, bụng ở (x, y - 10z), dài ~56; `s` = 1 quay phải; `n` nhịp chân 0 / 1. */
function ngua(m, x, y, z, s, n, hat) {
  const q = q2(x, y, z, s);
  const to = (u, v) => {
    const r = (v - y) / z;
    const b = nhieu(((u - x) * s) / z / 6 + 20, r / 5 + 20, hat) * 9;
    return r + b < -17 ? KIM[0] : r + b < -9 ? KIM[1] : r + b < -3 ? KIM[2] : KIM[3];
  };
  const chan = n
    ? [[[10, -8], [18, -3], [14, 4, 1], [11, 4, 1], [13, -2], [6, -4]], [[-12, -9], [-16, -2], [-9, 5, 1], [-12, 6, 1], [-20, -2], [-17, -10]]]
    : [[[11, -9], [22, -8], [31, -2, 1], [29, 1, 1], [20, -4], [8, -3]], [[-11, -9], [-20, -2], [-29, 4, 1], [-31, 1, 1], [-22, -6], [-17, -12]]]; // prettier-ignore
  for (const P of chan)
    mang(m, q(P.map(([u, v, e]) => [u - 4, v + 1, e])), KIM[3], KIM[5], 255, 1.1);
  // đuôi lửa
  net(m, q([[-16, -15], [-24, -20], [-33, -17], [-41, -22]]), (t) => 4.6 * z * (1 - t) ** 0.7 + 0.4, [[0.55, LUA[0], 250], [0.2, LUA[1], 245], [0, LUA[2], 235]]); // prettier-ignore
  mang(m, q([[27, -25, 1], [26, -20], [20, -19], [16, -12], [15, -5], [5, -4], [-7, -4], [-15, -5], [-19, -12], [-13, -19], [-2, -17], [7, -20], [13, -30], [16, -36, 1], [18, -31], [23, -28]]), to, KIM[5], 255, 1.2); // prettier-ignore
  for (const P of chan) mang(m, q(P), to, KIM[5], 255, 1.1);
  // bờm lửa bay ngược
  for (let i = 0; i < 4; i++) net(m, q([[13 - i * 3, -32 + i * 4], [6 - i * 3, -35 + i * 4 + lech(i, hat)], [-2 - i * 3, -33 + i * 4]]), (t) => 3 * z * (1 - t) + 0.3, [[0.5, LUA[0], 250], [0, LUA[1], 240]]); // prettier-ignore
  const e = q([[19, -27]])[0];
  dom(m, floor(e[0]), floor(e[1]), 2, LUA[2], KIM[5]);
}
/** Vượn lông nâu vàng chồm tới: lưng gù, đầu to thấp trước vai, tay dài quá gối vung bấu, chân ngắn. */
function vuon(m, x, y, z, s, n, hat) {
  const q = q2(x, y, z, s);
  const LONG = [KIM[2], KIM[3], KIM[4]];
  const ong = (P, r0, r1, l) => { const w = (t) => (r0 + (r1 - r0) * t) * z; net(m, q(P), (t) => w(t) + 1.2, [[0, KIM[5], 255]]); net(m, q(P), w, [[0.5, LONG[l], 255], [0, LONG[l + 1], 255]]); }; // prettier-ignore
  const tay = n
    ? [
        [
          [6, -20],
          [18, -27],
          [29, -24],
          [33, -18],
        ],
        [
          [3, -18],
          [14, -12],
          [25, -7],
        ],
      ]
    : [
        [
          [6, -20],
          [18, -14],
          [26, -3],
        ],
        [
          [3, -20],
          [9, -34],
          [20, -40],
          [27, -36],
        ],
      ];
  const chan = n ? [[[-11, -9], [-17, -3], [-25, 1]], [[-9, -7], [-4, 0], [-10, 4]]] : [[[-11, -9], [-7, 0], [-14, 3]], [[-9, -7], [1, -3], [-1, 4]]]; // prettier-ignore
  net(m, q([[-14, -12], [-24, -12], [-29, -22], [-23, -30], [-18, -26]]), () => 1.7 * z, [[0.4, KIM[3], 255], [0, KIM[5], 255]]); // prettier-ignore
  ong(tay[1], 3.6, 2.4, 1);
  for (const P of chan) ong(P, 4.4, 2.6, 1);
  // thân gù, ngực rộng, bụng sáng
  mang(m, q([[11, -22], [9, -12], [0, -6], [-10, -4], [-16, -9], [-15, -18], [-7, -27], [3, -30]]), (u, v) => {
    const b = nhieu(u * 0.24, v * 0.16, hat) * 9 + (v - y) / z + ((u - x) * s) / z * 0.15; // prettier-ignore
    return b < -17 ? LONG[0] : b < -7 ? LONG[1] : LONG[2];
  }, KIM[5], 255, 1.3); // prettier-ignore
  ong(tay[0], 4.2, 2.8, 0);
  // đầu: chỏm lông, mặt trái tim sáng, mõm nhô, nanh
  mang(m, q([[4, -30], [7, -38], [14, -41], [21, -37], [22, -30], [24, -25], [19, -20], [10, -21]]), (_u, v) => (v < y - 35 * z ? LONG[0] : LONG[1]), KIM[5], 255, 1.3); // prettier-ignore
  mang(m, q([[12, -35], [16, -34], [20, -35], [21, -30], [24, -26], [19, -22], [12, -24], [11, -30]]), KIM[1], null); // prettier-ignore
  net(
    m,
    q([
      [11.5, -34],
      [16, -32.4],
      [21, -34],
    ]),
    () => 1.1 * z,
    [[0, KIM[5], 255]],
  );
  for (const u of [13.6, 18.6]) { const [a, b] = q([[u, -31]])[0]; dom(m, floor(a), floor(b), 2, LUA[2], KIM[5]); } // prettier-ignore
  mang(
    m,
    q([
      [14, -27],
      [22, -27.4],
      [20, -22.6],
      [15, -23],
    ]),
    HUYET_TOI,
    null,
  );
  mang(
    m,
    q([
      [15, -27, 1],
      [17, -27, 1],
      [16, -24.6, 1],
    ]),
    0xffffff,
    null,
  );
  const c0 = q([[5, -30]])[0];
  m.to((u, v) => { const d = hypot(u - c0[0], v - c0[1]) / z; return d > 3.4 ? null : [d > 2.3 ? KIM[5] : KIM[1], 255]; }); // prettier-ignore
}
const HUYET_TOI = 0x6c1420;
const DOAN = [[-2.45, 88, 0], [-1.35, 92, 1], [-0.35, 88, 0], [0.75, 90, 1], [1.7, 86, 0], [2.75, 90, 1]].map(([g, r, l], i) => ({ i, g, r, l })); // prettier-ignore
function tamVien(k) {
  const m = new Man(252, 252);
  const c = 126;
  const T = k - 2;
  const [r0, r1] = [36, 125.5];
  const dan1 = (g0, z, mo, ro = 0) => {
    const D = DOAN.map((q) => {
      // ngựa chạy vòng ngoài một chiều, vượn đuổi vòng trong chiều kia
      const g = q.g + (q.l ? -1 : 1) * g0;
      const [x, y] = doi(c, c, g, q.l ? q.r - 22 : q.r);
      return { ...q, x, y: y + 12, s: (q.l ? 1 : -1) * (sin(g) > 0 ? 1 : -1), g };
    }).sort((a, b) => a.y - b.y);
    for (const q of D) {
      const w = (q.l ? 32 : 44) * z;
      const dat = min(1, troi(c, 123, q.x, q.y, w * 0.62) / (44 * z));
      const x = q.x + (c - q.x) * kep((abs(q.x - c) + w - 118) / 100);
      const n = new Man(m.w, m.h);
      (q.l ? vuon : ngua)(
        n,
        x,
        q.y,
        z * (q.l ? 1.12 : 1.22) * max(0.5, dat),
        q.s,
        (k + q.i) % 2,
        451 + q.i,
      );
      dan(m, n, (u, v) => (ro && nhieu(u * 0.13, v * 0.13, 453) < ro ? 0 : mo));
    }
  };
  if (T < 0) {
    // vận: khói hương cuộn lên thành vệt, bóng ngựa vượn chập chờn
    for (let i = 0; i < 10; i++) {
      const g = (TAU * i) / 10 + lech(i, 455) * 0.3 + k * 0.3;
      const ds = Array.from({ length: 16 }, (_, q) => doi(c, c, g + q * 0.075 * (i % 2 ? 1 : -1), 74 + (i % 3) * 12 + 4 * sin(q * 0.7 + i))); // prettier-ignore
      net(m, ds, (t) => 0.3 + 2.4 * sin(PI * t), [
        [0.5, KIM[0], 225],
        [0, KIM[2], 180],
      ]);
    }
    if (k) dan1(-0.22, 0.62, 0.6);
    return vanh(gomMau(m, [...KIM, ...LUA]), c, r0, 108);
  }
  nenXoay(m, c, r0, [r1, r1, 116, 100][T], { xoay: T * 0.3, van: -0.022, a: [200, 155, 118, 70][T], hat: 457, C: [KIM[0], KIM[2], KIM[3], KIM[4]], day: [0.18, 0.28, 0.38, 0.48][T] }); // prettier-ignore
  if (T < 3) gonAm(m, c, [110, 114, 104][T], [4.4, 3.6, 2.4][T], [KIM[0], KIM[1]], [250, 230, 180][T], 459 + T, [0.2, 0.34, 0.42][T]); // prettier-ignore
  if (T < 3) dan1([0, 0.16, 0.26][T], [0.94, 1.06, 0.98][T], [1, 1, 0.66][T], [0, 0, 0.42][T]);
  // bụi vó và đốm vàng
  for (let i = 0; i < 40; i++) {
    const g = (TAU * i) / 40 + lech(i, 461) * 0.2 + T * 0.1;
    const t = [0.2, 0.5, 0.8, 1][T];
    const [x, y] = nem(...doi(c, c, g, 60 + bam(i, 463) * 34), g, 20, 16, t);
    dom(m, x, y, i % 3 ? 2 : 3, i % 2 ? KIM[1] : LUA[1], KIM[4], [255, 255, 200, 110][T]);
  }
  if (T >= 2) xuyen(m, [0, 0, 158, 110][T]);
  return vanh(gomMau(m, [...KIM, ...LUA, HUYET_TOI, 0xffffff]), c, r0, [r1, r1, 116, 100][T]);
}

// ---------------------------------------------------------------- CT-48 Giao Long Ngâm (Trầm Uyên Lão Giao, vòng r 100)
const VUC = [0xe4fff4, 0x7cf0d0, 0x2ca898, 0x1c5c68, 0x103040, 0x081420];
const BIA = [0xd4dccc, 0x94a49c, 0x5c7074, 0x344850, 0x141c28];
/** Ba đợt bia đá: trong ít, ngoài nhiều; mỗi tấm một cỡ, một độ nghiêng. */
const BIA_DA = [[32, 3, 0.95], [58, 5, 0.6], [83, 8, 0.15]].flatMap(([R, n, l], o) => Array.from({ length: n }, (_, i) => {
  const e = o * 20 + i;
  const g = (TAU * (i + l + lech(e, 471) * 0.2)) / n;
  const r = R + lech(e, 473) * 4;
  return { o, e, x: cos(g) * r, y: sin(g) * r + 8, h: [46, 40, 30][o] * (0.8 + bam(e, 475) * 0.45), w: [10, 9, 7.5][o] + bam(e, 477) * 3, ng: lech(e, 479) * 0.2 }; // prettier-ignore
})).sort((a, b) => a.y - b.y); // prettier-ignore
/** Bia đá dựng, mặt khắc nét sóng sáng xanh; `len` 0..1 = phần đã trồi khỏi đất. */
function bia(m, x, y, h, w, ng, e, len, sang) {
  const H = h * len;
  const P = [[-w, 0], [-w * 0.94, -H * 0.9], [-w * 0.3 + lech(e, 481) * 3, -H, 1], [w * 0.5, -H * 0.94, 1], [w, -H * 0.8], [w, 1], [0, 4]].map(([u, v, n]) => [x + u - v * ng, y + v, n ?? 0]); // prettier-ignore
  mang(m, P, (u, v) => {
    const p = u - x - (y - v) * ng;
    const b = nhieu(u * 0.09 + 9, v * 0.13 + 9, 483 + e);
    if (p > w * 0.5) return b > 0.5 ? BIA[3] : BIA[4];
    return b > 0.66 ? BIA[0] : b > 0.36 ? BIA[1] : BIA[2];
  }, BIA[4], 255, 1.3); // prettier-ignore
  if (sang && H > 14)
    for (let j = 0; j < 3; j++) {
      const v = y - H * (0.28 + j * 0.2);
      const u = x + (y - v) * ng - w * 0.18;
      const l = w * 0.48;
      net(m, [[u - l, v], [u - l * 0.3, v - 3], [u + l * 0.3, v + 1.5], [u + l, v - 1.5]], () => 1.5, [[0, j === e % 3 ? VUC[0] : VUC[1], sang]]); // prettier-ignore
    }
}
function longNgamDa(k) {
  const m = new Man(204, 204);
  const c = 102;
  const T = k - 3;
  if (T < 0) {
    // vận: nước vực rỉ lên qua khe đất, ánh ngọc dồn vào giữa
    for (const q of BIA_DA) {
      if (q.o > k) continue;
      net(m, gay([c + q.x - q.w * 1.3, c + q.y + lech(q.e, 485) * 3], [c + q.x + q.w * 1.3, c + q.y + lech(q.e, 487) * 3], 3, 2, q.e), () => 2, [[0.5, VUC[1], 235], [0, VUC[4], 235]]); // prettier-ignore
      for (let j = 0; j < 3; j++) dom(m, c + q.x + lech(j, q.e) * q.w, c + q.y - 4 - bam(j, 489 + q.e) * (5 + k * 5), 2, BIA[j % 2], BIA[4]); // prettier-ignore
    }
    for (let i = 0; i < 7; i++) {
      const g = (TAU * i) / 7 + lech(i, 491) * 0.3 - k * 0.5;
      const ds = Array.from({ length: 12 }, (_, q) => doi(c, c, g - q * 0.09, [84, 64, 46][k] + lech(i, 493) * 5 - q * 1.6)); // prettier-ignore
      net(m, ds, (t) => 0.4 + 2.4 * t * (1.3 - t), [
        [0.5, VUC[0], 235],
        [0, VUC[2], 190],
      ]);
    }
    return xenTron(gomMau(m, [...VUC, ...BIA]), [c, c], 98);
  }
  const R = [99.5, 99.5, 98, 94, 88, 80][T];
  nenXoay(m, c, 0, R, { xoay: T * 0.3, van: -0.026, a: [205, 160, 120, 90, 60, 32][T], hat: 495, C: [VUC[1], VUC[2], VUC[3], VUC[4]], day: [0.14, 0.24, 0.33, 0.41, 0.47, 0.53][T] }); // prettier-ignore
  for (let j = 0; j < 3; j++) {
    const r = 34 + (T - j) * 27;
    if (r > 26 && r < 97 && T < 5) gonAm(m, c, r, [4.4, 4, 3, 2.2, 1.5][T], [VUC[0], VUC[1]], [255, 235, 190, 130, 80][T], 497 + j, [0.1, 0.26, 0.34, 0.42, 0.5][T]); // prettier-ignore
  }
  if (T === 0) gonAm(m, c, 90, 4, [VUC[0], VUC[1]], 250, 503, 0.2);
  for (const q of BIA_DA) {
    // mỗi đợt tiếng ngâm đẩy một vòng bia bật lên, vòng ngoài trễ hơn
    const t = T - q.o * 0.5;
    const len = t < 0 ? 0.42 : t < 1 ? 1 : t < 2 ? 1.05 : t < 3 ? 0.7 : 0;
    const [x, y] = [c + q.x, c + q.y];
    if (len && T < 4) {
      const h = min(q.h, troi(c, 97, x + q.h * q.ng, y, q.w) / 1.05);
      const n = new Man(m.w, m.h);
      bia(n, x, y, h, q.w, q.ng, q.e, len, T < 3 ? 255 : 0);
      dan(m, n, () => [1, 1, 0.7, 0.5][T]);
      if (T < 3) for (const s of [-1, 1]) suong(m, x + s * q.w, y + 1, 7 + T * 2, 4 + T, [VUC[0], VUC[2]], [190, 130, 90][T], 505 + q.e); // prettier-ignore
    }
    for (let j = 0; j < 4; j++) {
      if (T < 1 || T > 4) continue;
      const [u, v] = nem(x, y - q.h * 0.4 * (1 - T / 5), (TAU * j) / 4 + bam(j, q.e) * 1.4, 8 + bam(j, 507 + q.e) * 16, 14, kep(T * 0.28)); // prettier-ignore
      dom(m, u, v, j % 2 ? 2 : 3, BIA[j % 2], BIA[4], [0, 255, 215, 150, 90][T]);
    }
  }
  if (T >= 2) xuyen(m, [0, 0, 158, 135, 100, 60][T]);
  return xenTron(gomMau(m, [...VUC, ...BIA]), [c, c], R);
}

// ---------------------------------------------------------------- CT-51 Giao Long Ngâm (Long Huyết Giao Vương, vòng r 100)
const HUYET = [0xffdcc8, 0xff6c5c, 0xd42434, 0x8c1028, 0x4c081c, 0x1c0410];
const BAY_GIAO = [[-2.35, 56, 1, 1], [-0.8, 58, -1, 0.95], [0.3, 56, 1, 1.15], [1.3, 57, -1, 0.95], [2.8, 56, -1, 1.2]].map(([g, r, s, z], i) => ({ i, z, s: cos(g) < 0 || i === 3 ? -1 : 1, u: s, x: cos(g) * r, y: sin(g) * r + 14, g })).sort((a, b) => a.y - b.y); // prettier-ignore
/** Giao long máu: cổ uốn chữ S dựng từ đất, lưng vảy vàng, đầu há miệng quay ra ngoài. `len` 0..1 = đã vươn. */
function giaoMau(m, x, y, z, s, len, hat) {
  const H = 52 * z * len;
  const ds = Array.from({ length: 24 }, (_, i) => {
    const t = i / 23;
    return [
      x + s * (sin(t * 4.4 + hat) * 9 * z * (0.5 + t * 0.5) + t * t * 20 * z * len),
      y - H * t,
    ];
  });
  const r = (t) => (8.5 - 3.6 * t) * z;
  net(m, ds, (t) => r(t) + 1.4, [[0, HUYET[5], 255]]);
  net(m, ds, r, [
    [0.66, HUYET[1], 255],
    [0.3, HUYET[2], 255],
    [0, HUYET[3], 255],
  ]);
  for (let i = 2; i < 22; i += 2) {
    const [a, b] = ds[i];
    const w = r(i / 23);
    mang(
      m,
      [
        [a - s * w * 0.7, b + 2.4, 1],
        [a - s * (w + 5 * z), b - 3.4, 1],
        [a - s * w * 0.7, b - 2.6, 1],
      ],
      KIM[1],
      KIM[4],
      255,
      0.8,
    ); // gai lưng vàng
    net(
      m,
      [
        [a + s * w * 0.1, b],
        [a + s * w * 0.9, b - 1],
      ],
      () => 0.8,
      [[0, HUYET[0], 190]],
    );
  }
  const [hx, hy] = ds[23];
  const q = q2(hx, hy, z * 1.02, s);
  mang(m, q([[-5, 1], [-6, -7], [-16, -14, 1], [-3, -11], [-8, -22, 1], [3, -12], [12, -11], [21, -7, 1], [20, -4], [9, -3], [5, 0]]), (_u, v) => (v < hy - 8 * z ? HUYET[1] : HUYET[2]), HUYET[5], 255, 1.3); // prettier-ignore
  mang(
    m,
    q([
      [-3, 0],
      [5, -1],
      [10, 3],
      [18, 6, 1],
      [10, 8],
      [1, 7],
    ]),
    HUYET[3],
    HUYET[5],
    255,
    1.2,
  );
  mang(
    m,
    q([
      [6, -2, 1],
      [16, -3, 1],
      [12, 4, 1],
    ]),
    KIM[0],
    null,
  );
  for (const u of [11, 16])
    mang(
      m,
      q([
        [u, -4, 1],
        [u + 2.4, -4, 1],
        [u + 1, 0.6, 1],
      ]),
      0xffffff,
      null,
    );
  const e = q([[4.5, -9]])[0];
  dom(m, floor(e[0]), floor(e[1]), z > 1 ? 3 : 2, KIM[1], HUYET[5]);
}
function longNgamHuyet(k) {
  const m = new Man(204, 204);
  const c = 102;
  const T = k - 3;
  if (T < 0) {
    // vận: máu rút về năm chỗ, đùn thành bọt
    for (let i = 0; i < 10; i++) {
      const g = (TAU * i) / 10 + lech(i, 511) * 0.3 + k * 0.35;
      const ds = Array.from({ length: 14 }, (_, q) => doi(c, c, g + 0.07 * sin(q * 0.45 + i) + q * 0.035, [88, 74, 60][k] - q * 2.2)); // prettier-ignore
      net(m, ds, (t) => 0.5 + 2.4 * t, [
        [0.5, HUYET[1], 240],
        [0, HUYET[3], 220],
      ]);
    }
    for (const q of BAY_GIAO) {
      const [x, y] = [c + q.x, c + q.y];
      const r = 6 + k * 3.5;
      m.to((u, v) => { const d = hypot((u - x) / (r * 1.5), (v - y) / (r * 0.7)) + (nhieu(u * 0.2, v * 0.2, 513) - 0.5) * 0.4; return d > 1 ? null : [d > 0.75 ? HUYET[1] : d > 0.4 ? HUYET[2] : HUYET[3], 245]; }); // prettier-ignore
      for (let j = 0; j < 3; j++) dom(m, x + lech(j, 515 + q.i) * r, y - 3 - bam(j, 517 + q.i) * (4 + k * 7), 2 + (j % 2), HUYET[1], HUYET[4]); // prettier-ignore
    }
    return xenTron(gomMau(m, HUYET), [c, c], 96);
  }
  const R = [99.5, 99.5, 98, 94, 88, 80][T];
  nenXoay(m, c, 0, R, { xoay: -T * 0.25, van: 0.024, a: [205, 158, 118, 90, 60, 32][T], hat: 519, C: [HUYET[1], HUYET[2], HUYET[3], HUYET[4]], day: [0.14, 0.24, 0.33, 0.41, 0.47, 0.53][T] }); // prettier-ignore
  // ba đợt sóng âm vàng
  for (let j = 0; j < 3; j++) {
    const r = 44 + (T - j) * 26;
    if (r > 30 && r < 97 && T < 5) gonAm(m, c, r, [4, 3.8, 3, 2.2, 1.5][T], [KIM[0], KIM[1]], [255, 235, 190, 130, 80][T], 521 + j, [0.15, 0.32, 0.38, 0.44, 0.5][T]); // prettier-ignore
  }
  if (T === 0) gonAm(m, c, 91, 3.8, [KIM[0], KIM[1]], 250, 527, 0.3);
  for (const q of BAY_GIAO) {
    const [x, y] = [c + q.x, c + q.y];
    if (T < 3) {
      const z = min(q.z, troi(c, 96, x + q.s * 26, y, 10) / 76);
      const n = new Man(m.w, m.h);
      giaoMau(n, x + q.s * T * 3, y, max(0.6, z), q.s, [0.72, 1, 0.94][T], q.i * 1.3);
      dan(m, n, (u, v) => (T < 2 ? 1 : nhieu(u * 0.12, v * 0.12, 529) > 0.42 ? 0.66 : 0));
      for (const s of [-1, 1])
        suong(
          m,
          x + s * 9,
          y + 2,
          12 + T * 3,
          6 + T,
          [HUYET[1], HUYET[3]],
          [220, 150, 100][T],
          531 + q.i,
        ); // máu toé quanh chân
    }
    // giao long đổ thành mưa máu
    for (let j = 0; j < 9; j++) {
      if (T > 3 && j % 2) continue;
      const t = [0.15, 0.4, 0.6, 0.85, 1, 1][T];
      const [u, v] = nem(x, y - 30 * (1 - t), (TAU * j) / 9 + lech(j, 533 + q.i) * 0.4, 22 + bam(j, 535 + q.i) * 24, 20, t); // prettier-ignore
      dom(
        m,
        u,
        v,
        j % 3 ? 2 : 3,
        j % 4 ? HUYET[1] : KIM[1],
        HUYET[4],
        [255, 255, 215, 150, 100, 55][T],
      );
    }
  }
  if (T >= 2) xuyen(m, [0, 0, 158, 135, 100, 60][T]);
  return xenTron(gomMau(m, [...HUYET, ...KIM, 0xffffff]), [c, c], R);
}

/** Bán kính trong của từng vành, theo px của tờ. */
const R0 = { son: 31, lang: 36 };
const NGAY = "2027-01-02";
export const SON_HA_139 = { ten: "chuẩn mục 139: núi đá trồi lên, sông vỡ bờ", ngay: NGAY, so_khung: 7, van: 2, ve: sonHa, chu_thich: "Đất phồng nứt, bảy ngọn núi đá to nhỏ khác nhau trồi lên, sông vỡ bờ uốn giữa chân núi, rồi núi lở thành đá và bụi (vẽ nửa cỡ)" }; // prettier-ignore
export const LANG_KHIEU_139 = { ten: "chuẩn mục 139: năm hồn sói tru trăng", ngay: NGAY, so_khung: 6, van: 2, ve: langKhieu, chu_thich: "Ánh trăng rót xuống năm chỗ, hồn sói hiện ra ngửa cổ tru, sóng âm và lưỡi trăng khuyết bay ra mép, sói tan thành bụi trăng (vẽ nửa cỡ)" }; // prettier-ignore
export const HO_UY_139 = { ten: "chuẩn mục 139: đầu hổ gầm rạn đất", ngay: NGAY, so_khung: 9, van: 3, ve: hoUyAp, chu_thich: "Mắt hổ mở dần trong khói, đầu hổ khổng lồ há miệng gầm, sóng gầm dồn ra mép làm đất rạn, hồn hổ tan dần thành than hồng" }; // prettier-ignore
export const TAM_VIEN_139 = { ten: "chuẩn mục 139: ngựa lửa và vượn vàng đuổi nhau", ngay: NGAY, so_khung: 6, van: 2, ve: tamVien, chu_thich: "Khói hương cuộn thành bóng, ba con ngựa bờm lửa phi vòng ngoài, ba con vượn nhảy đuổi ngược vòng trong, bụi vó vàng cuộn kín vành rồi tan (vẽ nửa cỡ)" }; // prettier-ignore
export const LONG_NGAM_DA_139 = { ten: "chuẩn mục 139: ba đợt bia đá trồi lên", ngay: NGAY, so_khung: 9, van: 3, ve: longNgamDa, chu_thich: "Nước vực rỉ qua khe đất, tiếng ngâm đẩy ba đợt bia đá khắc nét sóng bật dựng từ trong ra ngoài, rồi bia sụt vỡ thành đá vụn" }; // prettier-ignore
export const LONG_NGAM_HUYET_139 = { ten: "chuẩn mục 139: năm giao long máu", ngay: NGAY, so_khung: 9, van: 3, ve: longNgamHuyet, chu_thich: "Máu rút về năm chỗ rồi đùn lên thành năm giao long gai vàng há miệng gầm, sóng âm vàng lan ra mép, giao long đổ xuống thành mưa máu" }; // prettier-ignore
