// Hiệu ứng CHIÊU TRÙM Mê Hạt Hoang, lô 3 (#3683): bốn chiêu của Thôi Nhật Giáp Trùng, bọ hung vỏ lam ngọc lăn quả cầu gạch cổ có mặt trời lục bên trong.
// Vẽ theo chuẩn mục 139.3: vận -> nổ -> dư chấn. Gạch ngà nâu viền tối để nổi trên cát, lửa lục chỉ ở khe nứt. `id` + `shape` theo bảng ở #3746.
import { Man, bam, cong, doi, em, gay, kep, mang, net, nhieu } from "./but.mjs";
import { the, xenLan, xenTron } from "./ct-but.mjs";
import { dom, gomMau, lech, nem, nhat, suong, xuyen } from "./ct-chuan-139.mjs";

const { PI, abs, atan2, cos, floor, hypot, max, min, sin } = Math;
const TAU = PI * 2;
const GACH = [0xf0e0bc, 0xc4ac84, 0x907454, 0x5c4838, 0x2a2220];
const LUC = [0xf0ffd0, 0xa0f458, 0x40bc34, 0x1c6c28, 0x0c3018];
const LAM = [0xb4f4e0, 0x54b8a8, 0x2c8084, 0x1c5064, 0x0e2638];
const VANG = [0xffe89c, 0xf0ac3c, 0xa8641c];
const CAT = [0xfff0c4, 0xecca88, 0xb88850, 0x7c5230, 0x442a1c];
const BANG = [...GACH, ...LUC, ...LAM, ...VANG, ...CAT, 0xf6dda8, 0xd8aa6c, 0x9a6d40, 0xe0b880];
const du = (a, b) => ((a % b) + b) % b;

/** Quả cầu gạch tâm (x, y) bán kính `R`, lăn góc `p`: gạch xếp vành, xương cắm lẫn, mặt trời lục ở giữa toả khe nứt. `s` 0..1 = khe nứt sáng rộng tới đâu. */
function cauGach(m, x, y, R, p, s, a = 255) {
  m.to((u, v) => {
    const [dx, dy] = [(u - x) / R, (v - y) / R];
    const r = hypot(dx, dy);
    if (r > 1) return null;
    if (r > 1 - 1.5 / R) return [GACH[4], a];
    const g = atan2(dy, dx) - p;
    const r1 = Math.asin(r) / (PI / 2); // phồng như mặt cầu
    // khe nứt từ mặt trời toả ra, uốn theo nhiễu
    const tia = abs(du(g * 5 + 1.6 * nhieu(r1 * 5 + 9, 3, 1501), TAU) - PI) / 5;
    const sau = (0.035 + 0.1 * s) * (1.15 - r1);
    if (r1 < 0.17 + 0.07 * s) return [r1 < 0.1 + 0.05 * s ? LUC[0] : LUC[1], a];
    if (PI / 5 - tia < sau * 2.4 / max(0.25, r1) * 0.5 && r1 < 0.55 + 0.45 * s) return [s > 0.5 && r1 < 0.6 ? LUC[0] : r1 < 0.75 ? LUC[1] : LUC[2], a]; // prettier-ignore
    // vành gạch so le
    const q = r1 * 4.4;
    const vong = floor(q);
    const n = 4 + vong * 4;
    const o = du(g / TAU * n + vong * 0.5, 1);
    const mach = q - vong < 0.17 || o < 0.022 * n * 0.45;
    const so = bam(floor(du(g / TAU * n + vong * 0.5, n)), vong, 1503);
    const sang = -dx * 0.55 - dy * 0.8 + (so - 0.5) * 0.35;
    if (mach) return [sang > 0.1 ? GACH[3] : GACH[4], a];
    if (so > 0.9 && vong > 1) return [sang > -0.2 ? 0xfff0c4 : GACH[0], a]; // mẩu xương cắm trong cầu
    return [sang > 0.5 ? GACH[0] : sang > 0.08 ? GACH[1] : sang > -0.42 ? GACH[2] : GACH[3], a];
  }); // prettier-ignore
}
/** Viên gạch khối đứng / nằm nghiêng: tâm (x, y), nửa dài `L`, xoay `q`, dày `d` px; khe nứt lục nếu `luc`. */
function vienGach(m, x, y, L, q, d, a = 255, luc = false) {
  const goc4 = [[-1, -0.52], [1, -0.52], [1, 0.52], [-1, 0.52]].map(([u, v]) => [x + (u * cos(q) - v * sin(q)) * L, y + (u * sin(q) + v * cos(q)) * L * 0.78]); // prettier-ignore
  const o = new Man(m.w, m.h);
  for (let i = 0; i < 4; i++) {
    const [A, B] = [goc4[i], goc4[(i + 1) % 4]];
    if (A[0] > B[0]) mang(o, [[...A, 1], [...B, 1], [B[0], B[1] + d, 1], [A[0], A[1] + d, 1]], A[1] > B[1] ? GACH[3] : GACH[2], GACH[4], 255, 0.9); // prettier-ignore
  }
  mang(o, goc4.map((p) => [...p, 1]), (u, v) => (nhieu(u * 0.5, v * 0.5, 1505) > 0.62 ? GACH[2] : (u - x) * 0.5 + (v - y) < 0 ? GACH[0] : GACH[1]), GACH[4], 255, 0.9); // prettier-ignore
  if (luc) net(o, gay(doi(x, y, q + 0.3, -L * 0.8), doi(x, y, q + 0.3, L * 0.8), 4, 1.6, floor(x)), () => 0.7, [[0, LUC[1], 255]]); // prettier-ignore
  m.to((u, v) => {
    const i = (floor(v) * m.w + floor(u)) * 4;
    return o.data[i + 3] ? [(o.data[i] << 16) | (o.data[i + 1] << 8) | o.data[i + 2], a] : null;
  });
}
/** Lửa lục: lưỡi lửa nhọn từ (x, y) cao `h`. */
const luaLuc = (m, x, y, h, n, mo = 1) => {
  const ds = [[x, y], [x + n * 0.3, y - h * 0.5], [x + n, y - h]]; // prettier-ignore
  net(m, ds, (t) => h * 0.2 * (1 - t) + 1, [[0, LUC[3], 235]], mo);
  net(m, ds, (t) => h * 0.15 * (1 - t) + 0.3, [[0.5, LUC[0], 255], [0, LUC[1], 255]], mo); // prettier-ignore
};

// ---------------------------------------------------------------- CT-149 Thôi Nhật Lăn Cầu (đường lao 400 x 100, đi theo trùm)
function lanCau(k) {
  const m = new Man(192, 102);
  const [nx, ny] = [140, 51];
  const T = max(0, k - 4); // > 0 = cầu đã vỡ
  const mo = [1, 1, 1, 1, 1, 0.8, 0.5, 0.22][k];
  const dai = [44, 88, 122, 134, 134, 134, 134, 134][k];
  // vệt lăn: lòng đường bị nén in dấu gạch, hai bờ cát đùn cao thấp
  m.to((x, y) => {
    const u = nx + 16 - x;
    if (u < 0 || u > dai) return null;
    const xa = 1 - em(dai * 0.4, dai, u);
    const e = y - ny - 2 * sin(x * 0.06 + k);
    const bo = 30 + 5 * nhieu(x * 0.09 + k * 2, e > 0 ? 3 : 8, 1511);
    if (abs(e) > bo + 9 * xa || u < 10 + 20 * (e / 40) ** 2) return null; // đầu vệt bo tròn theo cầu
    if (abs(e) > bo) return [abs(e) > bo + 6 * xa ? CAT[3] : e > 0 ? CAT[1] : CAT[0], 225 * mo * (0.25 + 0.75 * xa)];
    if (abs(e) > bo - 3) return [CAT[4], 190 * mo * xa];
    const o = du(x + k * 9 + floor((e + 60) / 9) * 7, 15);
    if (o < 1.6 || du(e + 60, 9) < 1.4) return [CAT[3], 150 * mo * xa];
    return nhieu(x * 0.08, y * 0.1, 1513) > 0.5 ? [CAT[2], 105 * mo * xa] : null;
  }); // prettier-ignore
  // than lục rơi lại trong vệt lăn
  for (let i = 0; i < 8; i++) {
    const u = du(i * 31 + k * 17, 126) + 14;
    if (u < dai)
      luaLuc(m, nx + 8 - u, ny + lech(i, 1515) * 24, 11 - u * 0.05, -5 - (i % 3) * 2, mo);
  }
  // cát bắn hai bên cầu, lùi dần ra sau
  for (let i = 0; i < 14; i++) {
    const t = du(i * 0.37 + k * 0.29, 1);
    const s = i % 2 ? 1 : -1;
    const [x, y] = [nx + 24 - t * (48 + bam(i, 1517) * 40), ny + s * (22 + t * 19) - 10 * sin(PI * t) * (1 - t)]; // prettier-ignore
    dom(m, x, y, t < 0.5 ? 3 : 2, CAT[i % 3 ? 0 : 1], CAT[3], 255 * mo * (1 - t * 0.5));
  }
  const cx = nx + 21;
  if (!T) {
    // vệt nhoè theo hướng lăn rồi tới cầu
    for (const [d, c, r] of [[14, GACH[2], 19], [9, GACH[1], 12], [16, LUC[1], 4]]) // prettier-ignore
      net(m, [[cx - 46, ny + d - 14], [cx - 8, ny + d - 14]], (t) => r * t * 0.6, [[0, c, 110]]); // prettier-ignore
    cauGach(m, cx, ny - 1, 26, k * 1.05, 0.25 + k * 0.17);
    for (let i = 0; i < 5; i++) {
      const g = k * 1.05 + i * 1.257;
      const [x, y] = doi(cx, ny - 1, g, 25);
      if (x < cx + 14 && k > 1) luaLuc(m, x, y, 9 + k * 2, -8);
    }
  } else {
    // cầu vỡ: mặt trời lục bung, gạch văng ngược về sau và sang hai bên
    if (T === 1) {
      const P = Array.from({ length: 18 }, (_, i) => [...doi(cx - 3, ny, (TAU * i) / 18, i % 2 ? 10 : 20 + bam(i, 1519) * 8), 1]); // prettier-ignore
      mang(m, P, (x, y) => (hypot(x - cx + 3, y - ny) < 10 ? LUC[0] : LUC[1]), LUC[3], 255, 1.4);
    }
    for (let i = 0; i < 17; i++) {
      const g = PI + lech(i, 1521) * 2.1;
      const t = (T - 0.35) / 3.2;
      const [x, y] = nem(cx - 6, ny, g, 24 + bam(i, 1523) * 70, 14, t);
      vienGach(m, x, max(10, min(88, y)), 4 + bam(i, 1525) * 4.5, i + T * 0.8, 3, 255 * mo, i % 4 === 0); // prettier-ignore
    }
  }
  if (T >= 1) for (let i = 0; i < 5; i++) suong(m, nx - 6 - i * 24, ny + lech(i, 1527) * 20, 20, 12, [CAT[0], CAT[1]], [0, 150, 120, 60][T], 1529 + i); // prettier-ignore
  gomMau(m, BANG, 40);
  return xenLan(m, [nx, ny], 99);
}

// ---------------------------------------------------------------- CT-150 Phế Gạch Phi Tán (vành 70..230, vẽ nửa cỡ)
const VIEN = Array.from({ length: 19 }, (_, i) => {
  const g = (TAU * i) / 19 + lech(i, 1531) * 0.17;
  return { i, g, r: [56, 92, 74][i % 3] + lech(i, 1533) * 8, L: 7 + bam(i, 1535) * 5.5, q: bam(i, 1537) * 3, tre: i % 3 === 1 ? 0.25 : 0 }; // prettier-ignore
}).sort((a, b) => sin(a.g) * a.r - sin(b.g) * b.r);
function toaiGach(k) {
  const m = new Man(232, 232);
  const c = 116;
  const T = k - 2;
  const [r0, r1] = [35.5, 114.5];
  const giu = () => nhat(m, (x, y) => (hypot(x - c, y - c) < r0 || hypot(x - c, y - c) > r1 ? 0 : 1)); // prettier-ignore
  if (T < 0) {
    // vận: gạch vụn quanh thân rung bần bật, khe lục loé, bụi kéo vào
    for (const q of VIEN) {
      if (q.i % 3 === 2 && !k) continue;
      const [x, y] = doi(c, c, q.g + 0.1, 46 + (q.i % 4) * 5 - k * 2);
      vienGach(m, x, y - k * (3 + (q.i % 3) * 3), q.L * 0.62, q.q + k * 0.5, 3, 255, k === 1);
      net(m, [doi(c, c, q.g, 104 - k * 16), doi(c, c, q.g - 0.05, 90 - k * 16)], (t) => 1.5 * t, [[0, CAT[0], 190]]); // prettier-ignore
    }
    gomMau(m, BANG, 40);
    return giu();
  }
  const mo = [1, 1, 0.72, 0.36][T];
  // cát rạp thành tia theo sức bung
  m.to((x, y) => {
    const [dx, dy] = [x - c, y - c];
    const [r, g] = [hypot(dx, dy), atan2(dy, dx)];
    const n = nhieu(cos(g) * 9 + 20, sin(g) * 9 + 20, 1541);
    if (r > r1 - 16 * (1 - n)) return null;
    const mon = 0.25 * ((r - r0) / 80) ** 3;
    return n > 0.6 + mon ? [CAT[0], 112 * mo] : n < 0.36 - mon ? [CAT[3], 112 * mo] : null;
  });
  // vòng chấn rách
  if (T < 2)
    m.to((x, y) => {
      const g = atan2(y - c, x - c);
      const n = nhieu(cos(g) * 4 + 9, sin(g) * 4 + 9, 1543);
      const d = hypot(x - c, y - c) - [84, 109][T] + n * 9;
      const w = 11 * (n - 0.24); // dày mỏng theo nhiễu, vuốt nhọn ở chỗ đứt
      if (d > w * 0.45 || d < -w) return null;
      return [d > w * 0.45 - 1.3 ? CAT[4] : d > -w * 0.5 ? CAT[0] : CAT[1], [245, 200][T]];
    });
  for (const q of VIEN) {
    const r = T === 0 ? q.r * (0.86 - q.tre) : q.r;
    const cao = T === 0 ? 15 : 0;
    const [x, y0] = doi(c, c, q.g, max(44, r));
    const y = y0 - cao;
    if (T === 0) {
      // đang bay: bóng dưới đất, vệt bụi và lửa lục kéo từ thân trùm
      m.to((u, v) =>
        hypot((u - x) / q.L, (v - y0 - 3) / (q.L * 0.45)) < 1 ? [CAT[4], 130] : null,
      );
      const d = doi(c, c, q.g, max(36, r - 34));
      net(m, [[d[0], d[1] - 5], [x, y]], (t) => q.L * 0.62 * t, [[0.45, q.i % 3 ? CAT[0] : LUC[1], 235], [0, q.i % 3 ? CAT[2] : LUC[2], 200]]); // prettier-ignore
      vienGach(m, x, y, q.L, q.q, 5, 255, q.i % 3 === 0);
      continue;
    }
    // găm xuống: hố dẹt, tia cát, gạch nứt đôi rồi vụn
    m.to((u, v) => {
      const e = hypot((u - x) / (q.L * 1.5), (v - y - 3) / (q.L * 0.8)) + 0.4 * (nhieu(u * 0.25, v * 0.25, 1545) - 0.5); // prettier-ignore
      return e > 1 ? null : [e > 0.78 ? CAT[0] : CAT[4], (e > 0.78 ? 235 : 190) * mo];
    });
    if (T === 1) {
      vienGach(m, x, y - 2, q.L, q.q + 0.35, 5, 255, q.i % 3 === 0);
      for (let j = 0; j < 5; j++) net(m, [doi(x, y, -2.9 + j * 0.66, q.L * 0.9), doi(x, y - 2, -2.9 + j * 0.66, q.L * 1.5 + bam(j, q.i) * 4)], (t) => 1.8 * (1 - t) + 0.3, [[0, CAT[0], 255]]); // prettier-ignore
    } else
      for (let j = 0; j < 4; j++) {
        const [u, v] = doi(x, y, j * 1.6 + q.i, q.L * (0.4 + 0.25 * T));
        vienGach(m, u, v, q.L * (0.5 - (T - 2) * 0.12), j + q.q, 2, 255 * mo);
      }
    if (T >= 2) suong(m, x, y - T * 3, 13, 7, [CAT[0], CAT[1]], [110, 60][T - 2], 1547 + q.i);
  }
  gomMau(m, BANG, 40);
  if (T >= 2) xuyen(m, 150);
  return giu();
}

// ---------------------------------------------------------------- CT-151 Nhật Luân Toái Địa (vòng r 130 quanh thân, vẽ nửa cỡ)
const TIA = Array.from({ length: 11 }, (_, i) => ({ i, g: (TAU * i) / 11 + lech(i, 1551) * 0.2, L: 46 + bam(i, 1553) * 17, h: 13 + bam(i, 1555) * 13 })); // prettier-ignore
/** Mũi pha lê lục mọc xiên từ khe đất. */
function pha(m, x, y, h, w, n, mo = 1) {
  mang(m, [[x - w, y, 1], [x + n - w * 0.3, y - h * 0.72, 1], [x + n, y - h, 1], [x + n * 0.8 + w * 0.6, y - h * 0.6, 1], [x + w, y, 1], [x, y + 2]], (u, v) => (u < x + (n * (y - v)) / h ? (y - v > h * 0.55 ? LUC[0] : LUC[1]) : LUC[2]), LUC[4], 255 * mo, 1); // prettier-ignore
}
function toaiDia(k) {
  const m = new Man(134, 134);
  const c = 67;
  const T = k - 2;
  const cy = c + 6;
  if (T < 0) {
    // vận: cầu nâng quá đầu, khe lục sáng dần, bóng cầu loang dưới đất, tia nắng lục rọi
    m.to((x, y) => {
      const d = hypot((x - c) / [13, 17][k], (y - cy - 6) / [5, 7][k]);
      return d < 1 ? [CAT[4], 130] : null;
    });
    for (let i = 0; i < 8; i++) net(m, [doi(c, 34 - k * 5, i * 0.785 + k * 0.3, 17), doi(c, 34 - k * 5, i * 0.785 + k * 0.3, 20 + k * 4)], () => 0.8, [[0, LUC[i % 2 ? 1 : 2], 230]]); // prettier-ignore
    cauGach(m, c, 34 - k * 5, 14, 0.4, 0.3 + k * 0.5);
    return xenTron(gomMau(m, BANG, 40), [c, c], 65);
  }
  const mo = [1, 1, 0.85, 0.65, 0.42, 0.2][T];
  const R = [58, 64.5, 64.5, 63, 60, 56][T];
  // đất bật vỡ: nền sẫm rách mép, nhẹ để thấy người
  m.to((x, y) => {
    const g = atan2(y - c, x - c);
    const n = nhieu(cos(g) * 4 + 9, sin(g) * 4 + 9, 1557);
    const r = hypot(x - c, y - c);
    if (r > R - 9 * n) return null;
    const v = nhieu(x * 0.09, y * 0.09, 1559);
    return v > 0.58 ? [CAT[2], 105 * mo] : v > 0.4 ? [CAT[3], 105 * mo] : [CAT[4], 90 * mo];
  });
  // khe nứt như tia nắng: dài ngắn lệch nhau, lửa lục bên trong
  for (const q of TIA) {
    const ds = gay(doi(c, cy - 3, q.g, 6), doi(c, c, q.g, q.L * [0.9, 1, 1, 1, 1, 1][T]), 6, 4, 1561 + q.i); // prettier-ignore
    net(m, ds, (t) => 4.4 * (1 - t) + 1.2, [[0, CAT[4], 235]], mo);
    if (T < 4) net(m, ds, (t) => ([2.9, 2.6, 1.9, 1.1][T] * (1 - t)) + 0.4, [[0.5, T < 2 ? LUC[0] : LUC[1], 255], [0, LUC[2], 245]], mo); // prettier-ignore
  }
  if (T < 2)
    m.to((x, y) => {
      const g = atan2(y - c, x - c);
      const n = nhieu(cos(g) * 3 + 9, sin(g) * 3 + 9, 1563);
      const d = hypot(x - c, y - c) - [47, 64][T] + n * 7;
      // vòng chấn đứt quãng giữa các khe như vầng lửa mặt trời, không phải vòng tròn trơn
      const khe = max(...TIA.map((q) => cos(g - q.g))) ** 14;
      const w = 9 * (n - 0.22) * [0.35 + khe * 0.75, 0.15 + khe * 0.95][T];
      return d > w * 0.5 || d < -w ? null : [d > w * 0.5 - 1.2 ? LUC[3] : d > -w * 0.4 ? LUC[0] : LUC[1], [250, 190][T]]; // prettier-ignore
    });
  // mũi pha lê trồi theo khe, vòng trong trước vòng ngoài sau, rồi gãy
  for (const q of [...TIA].sort((a, b) => sin(a.g) - sin(b.g)))
    for (const [j, r] of [0.52, 0.86].entries()) {
      const s = T - j;
      if (s < 0 || s > 3) continue;
      const [x, y] = doi(c, c, q.g, q.L * r);
      const h = min(q.h * (j ? 0.75 : 1) * [0.7, 1, 0.55, 0.2][s], y - c + Math.sqrt(max(0, 62 ** 2 - (x - c) ** 2)) - 3); // prettier-ignore
      if (h > 3) pha(m, x, y, h, 3.2 - j * 0.5, cos(q.g) * 4, mo);
      if (s > 1) for (let e = 0; e < 3; e++) dom(m, ...nem(x, y - h, lech(q.i * 3 + e, 1565) * PI, 7 + bam(e, q.i) * 6, 6, (s - 1) / 2.6), 1, LUC[e % 2], LUC[3], 255 * mo); // prettier-ignore
    }
  // cầu gạch nện lún, nứt rồi vỡ vụn
  if (T < 2) cauGach(m, c, cy - 6 + T * 2, 15, 0.7, [0.8, 1][T]);
  if (T >= 2)
    for (let i = 0; i < 15; i++) {
      const t = (T - 1.1) / (3 + bam(i, 1567) * 1.5);
      if (t > 1) continue;
      const [x, y] = nem(
        c,
        cy,
        (TAU * i) / 15 + lech(i, 1569) * 0.2,
        16 + bam(i, 1571) * 30,
        17,
        t,
      );
      vienGach(m, x, y, 2.4 + bam(i, 1573) * 2, i + T, 2, 255 * mo);
    }
  if (T >= 2) for (let i = 0; i < 6; i++) suong(m, ...doi(c, c - T * 2, i * 1.05, 24 + bam(i, 1575) * 22), 14, 8, [CAT[0], CAT[1]], [105, 85, 60, 32][T - 2], 1577 + i); // prettier-ignore
  gomMau(m, BANG, 40);
  if (T >= 2) xuyen(m, 150);
  return xenTron(m, [c, c], 64.8);
}

// ---------------------------------------------------------------- CT-152 Sa Giáp Hộ Thân (giáp quanh thân, khung 2-5 lặp)
/** Cánh cứng khổng lồ một bên thân (`s` = -1 trái, 1 phải), `mo` 0..1 = khép tới đâu, `dy` = tụt xuống. */
function canhCung(m, s, khep, p, dy, a) {
  const c = 59;
  const X = (u) => c + s * (u + (1 - khep) * 5);
  // cánh hình lưỡi liềm ôm thân: lưng ngoài cong, bụng trong chừa chỗ trùm đứng
  const P = [[9, 10, 1], [31, 15], [48, 36], [53, 62], [47, 90], [33, 108, 1], [37, 88], [39, 64], [34, 42], [22, 25]]; // prettier-ignore
  mang(m, P.map(([u, v, n]) => [X(u), v + dy, n ?? 0]), (x, y) => {
    const u = abs(x - c) - (1 - khep) * 5;
    const v = y - dy;
    // toạ độ dọc cánh (0 đỉnh .. 1 chân) và ngang cánh (0 bụng .. 1 lưng)
    const t = kep((v - 10) / 98);
    const giua = 9 + 44 * sin(PI * min(1, t * 1.02)) ** 0.62;
    const e = (giua - u) / 15;
    const gan = du(e * 2.1 + 0.2, 1);
    if (gan < 0.24) {
      // rãnh gân: ánh vàng chạy từ chân lên đỉnh
      const d = du(t + p + floor(e * 2.1 + 0.2) * 0.27, 1);
      return d < 0.12 ? VANG[0] : d < 0.26 ? VANG[1] : LAM[4];
    }
    const sang = (s < 0 ? 0.25 : -0.1) + 0.55 - t * 0.75 + (0.5 - e) * 0.25;
    return sang > 0.62 ? LAM[0] : sang > 0.3 ? LAM[1] : sang > -0.05 ? LAM[2] : LAM[3];
  }, LAM[4], a, 1.6); // prettier-ignore
  // mép trong viền vàng cam như vỏ trùm
  net(m, cong([X(10), 12 + dy], [X(30), 28 + dy], [X(43), 62 + dy], [X(34), 105 + dy], 40), () => 0.9, [[0, VANG[1], a]]); // prettier-ignore
}
function saGiap(k) {
  const m = new Man(118, 118);
  const c = 59;
  const p = du(k - 2, 4) / 4;
  const mo = [0.75, 1, 1, 1, 1, 1, 0.62, 0.22][k];
  const khep = [0.1, 0.7, 1, 1, 1, 1, 0.6, 0][k];
  // vành cát + gạch xoay thấp quanh chân: nửa sau vẽ trước, nửa trước vẽ sau
  const vanhCat = (truoc) => {
    for (let i = 0; i < 12; i++) {
      const g = (TAU * i) / 12 + (p * TAU) / 6 + (k < 2 ? k * 0.4 : 0);
      if (sin(g) > 0 !== truoc) continue;
      const r = 50 * (0.7 + 0.3 * khep);
      const [x, y] = [c + cos(g) * r, 98 + sin(g) * 12];
      if (i % 2) vienGach(m, x, y - 2 - 2 * sin(g * 3), 3.6, g, 2, 255 * mo);
      else net(m, cong([x, y], [c + cos(g - 0.15) * r, 98 + sin(g - 0.15) * 12], [c + cos(g - 0.36) * r, 98 + sin(g - 0.36) * 12]), (t) => 2.6 * (1 - t) + 0.3, [[0.5, CAT[0], 250], [0, CAT[2], 235]], mo); // prettier-ignore
    }
  };
  vanhCat(false);
  const dy = [34, 8, 0, 0, 0, 0, 5, 12][k];
  for (const s of [-1, 1]) canhCung(m, s, khep, p, dy, 255 * mo);
  // mặt trời lục ngậm giữa hai đỉnh cánh, thở theo nhịp
  if (k >= 1 && k <= 6) {
    const R = [0, 4, 6, 7, 6.6, 6.2, 4, 0][k];
    for (let i = 0; i < 9; i++) net(m, [doi(c, 15 + dy, (TAU * i) / 9 + (p * TAU) / 9, R + 1), doi(c, 15 + dy, (TAU * i) / 9 + (p * TAU) / 9, R + 3.5 + (i % 2) * 2)], (t) => 1.3 * (1 - t) + 0.4, [[0, LUC[1], 255]], mo); // prettier-ignore
    m.to((x, y) => {
      const d = hypot(x - c, y - 15 - dy) / R;
      return d > 1 ? null : [d > 0.8 ? LUC[3] : d > 0.5 ? LUC[1] : LUC[0], 255 * mo];
    });
  }
  vanhCat(true);
  // cánh tan: bụi vỏ rơi
  if (k >= 6) for (let i = 0; i < 14; i++) dom(m, c + (i % 2 ? 1 : -1) * (30 + bam(i, 1581) * 18), 26 + bam(i, 1583) * 70 + (k - 6) * 6, 2, LAM[i % 3], LAM[4], 255 * mo); // prettier-ignore
  // lúc trồi lên: phần chưa ra khỏi cát bị giấu sau gờ cát
  if (k < 2) {
    nhat(m, (x, y) => (y > 109 - 10 * ((x - c) / 59) ** 2 ? 0 : 1));
    for (const t of [-1, 1]) for (let i = 0; i < 2; i++) suong(m, c + t * (38 + i * 8), 103 - i * 4, 13, 6, [CAT[0], CAT[1]], 230 * mo, 1585 + i); // prettier-ignore
  }
  return gomMau(m, BANG, 30);
}

const GT = "thoi_nhat_giap_trung";
const TEN = "Thôi Nhật Giáp Trùng";
export const CT_GIAP_TRUNG = {
  "CT-149": the(GT, "lan_cau", 192, 102, 8, [140, 51], lanCau, `${TEN}: Thôi Nhật Lăn Cầu (charge)`, "cầu gạch cổ lăn trước mũi, khe lục sáng dần rồi vỡ bung, sau lưng vệt lăn in dấu gạch và than lục", { bam: true }), // prettier-ignore
  "CT-150": the(GT, "toai_gach", 232, 232, 6, [116, 116], toaiGach, `${TEN}: Phế Gạch Phi Tán (ring)`, "gạch vụn rung lên rồi văng ra bốn phía kéo vệt bụi, găm xuống cát thành hố, nứt vụn (vẽ nửa cỡ)", { van: 2, ti_le: 2 }), // prettier-ignore
  "CT-151": the(GT, "toai_dia", 134, 134, 8, [67, 67], toaiDia, `${TEN}: Nhật Luân Toái Địa (circleAt)`, "cầu nâng cao nện xuống, đất nứt như tia nắng, pha lê lục trồi theo khe (vẽ nửa cỡ)", { van: 2, ti_le: 2 }), // prettier-ignore
  "CT-152": the(GT, "sa_giap", 118, 118, 8, [59, 62], saGiap, `${TEN}: Sa Giáp Hộ Thân (buff)`, "đôi cánh cứng lam ngọc dựng hai bên ôm thân, ánh vàng chạy trong gân, gạch và cát xoay quanh chân", { bam: true, pha: { lap: [2, 5] } }), // prettier-ignore
};
