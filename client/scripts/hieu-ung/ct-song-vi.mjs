// Hiệu ứng CHIÊU TRÙM Mê Hạt Hoang, lô 1 (#3683): ba chiêu của Song Vĩ Cốt Hạt, bọ cạp xương hai đuôi (ngòi lục, ngòi tím), vỏ đỏ sẫm.
// Vẽ theo chuẩn mục 139.3: vận -> nổ -> dư chấn. Nền bản đồ là cát vàng nên nọc có viền sẫm, xương ngà có viền nâu đen. `id` + `shape` theo bảng ở #3746.
import { Man, bam, doi, gay, kep, mang, net, nhieu } from "./but.mjs";
import { the, xenNon, xenTron } from "./ct-but.mjs";
import { dom, gomMau, lech, nem, suong, xuyen } from "./ct-chuan-139.mjs";

const { PI, abs, atan2, cos, hypot, max, min, sin } = Math;
const TAU = PI * 2;
const NGA = [0xfff8e4, 0xe8d8b0, 0xc0a478, 0x7c6048, 0x38241c];
const VO = [0xe88058, 0xb04c34, 0x782a22, 0x4a1818, 0x240c10];
const LUC = [0xf4ffb0, 0xb4f048, 0x60b81c, 0x2c7414, 0x143c10];
const TIM = [0xf8e0ff, 0xc880ff, 0x9038e0, 0x581c98, 0x280c50];
const CAT = [0xecd49c, 0xa87c48, 0x5c3c20, 0x2c1c10];
const BANG = [...NGA, ...VO, ...LUC, ...TIM, ...CAT];

/** Đuôi xương nhiều đốt dọc `ds`, to dần nhỏ từ `r0` tới `r1`; đốt phình giữa, khe đốt tối. Cuối đuôi là bọng nọc và ngòi cong màu `N`. */
function duoi(m, ds, r0, r1, N, a = 255, khe = 0) {
  const dai = [0];
  for (let i = 1; i < ds.length; i++)
    dai.push(dai[i - 1] + hypot(ds[i][0] - ds[i - 1][0], ds[i][1] - ds[i - 1][1]));
  const L = dai.at(-1);
  const DOT = 21;
  m.to((x, y) => {
    let [e, u, n] = [1e9, 0, 0];
    for (let i = 1; i < ds.length; i++) {
      const [ax, ay] = ds[i - 1];
      const [dx, dy] = [ds[i][0] - ax, ds[i][1] - ay];
      const t = kep(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1));
      const d = hypot(x - ax - dx * t, y - ay - dy * t);
      if (d >= e) continue;
      e = d;
      u = dai[i - 1] + t * (dai[i] - dai[i - 1]);
      n = Math.sign(dx * (y - ay) - dy * (x - ax)) * d;
    }
    const f = (u / DOT) % 1;
    const r = (r0 + (r1 - r0) * (u / L)) * (0.74 + 0.26 * sin(PI * f) ** 0.6);
    if (e > r || (khe && f < khe)) return null;
    if (e > r - 1.3 || f < 0.07) return [NGA[4], a];
    const q = n / r;
    return [q < -0.45 ? NGA[0] : q < 0.15 ? NGA[1] : q < 0.6 ? NGA[2] : NGA[3], a];
  });
  const [b, c] = [ds.at(-1), ds.at(-3)];
  ngoi(m, b[0], b[1], atan2(b[1] - c[1], b[0] - c[0]), r1 * 1.5, N, a);
}
/** Bọng nọc + ngòi cong: gốc (x, y), hướng `g`, cỡ `R`. */
function ngoi(m, x, y, g, R, N, a = 255) {
  const P = (u, v, n) => [...doi(...doi(x, y, g, u * R), g + PI / 2, v * R), n ?? 0];
  mang(m, [P(-0.5, -0.5), P(0.4, -0.95), P(1.4, -0.6), P(2.5, 0.05), P(3.5, 0.75, 1), P(2.1, 0.62), P(1.1, 0.85), P(0.1, 0.8)], (u, v) => {
    const [dx, dy] = [u - x, v - y];
    const s = (dy * cos(g) - dx * sin(g)) / R;
    return s < -0.42 ? N[0] : s < 0.05 ? N[1] : s < 0.48 ? N[2] : N[3];
  }, N[4], a, 1.5); // prettier-ignore
}
/** Giọt nọc tròn viền sẫm, có đốm sáng. */
const giotNoc = (m, x, y, R, N, a = 255) =>
  m.to((u, v) => {
    const d = hypot(u - x, v - y);
    if (d > R + 1) return null;
    return [d > R ? N[4] : hypot(u - x + R * 0.3, v - y + R * 0.35) < R * 0.45 ? N[0] : N[1], a];
  });
/** Vết nọc loang dẹt trên cát, mép rách. */
const loang = (m, x, y, rx, ry, N, a, hat) =>
  m.to((u, v) => {
    const g = atan2((v - y) / ry, (u - x) / rx);
    const d = hypot((u - x) / rx, (v - y) / ry) + 0.45 * nhieu(cos(g) * 2 + 9, sin(g) * 2 + 9, hat);
    if (d > 1) return null;
    return [d > 0.88 ? N[4] : d > 0.72 ? N[2] : nhieu(u * 0.15, v * 0.2, hat + 1) > 0.55 ? N[2] : N[3], d > 0.72 ? a : a * 0.72]; // prettier-ignore
  });

// ---------------------------------------------------------------- CT-143 Độc Vĩ Châm (đường 320 x 80)
const RANH = [
  { y: 27, N: LUC, hat: 1101 },
  { y: 56, N: TIM, hat: 1103 },
];
/** Đường đi của một đuôi: vồng từ thân trùm rồi đâm sát đất tới `xa`. */
const quyDao = (s, xa, vong) =>
  Array.from({ length: 30 }, (_, i) => {
    const t = i / 29;
    return [4 + xa * t, 41 + (RANH[s].y - 41) * min(1, t * 2.2) - vong * sin(PI * t) * (s ? -0.5 : 1)]; // prettier-ignore
  });
function songVi(k) {
  const m = new Man(340, 82);
  const T = k - 2;
  if (T < 0) {
    // vận: hai đuôi rụt lại run rẩy trước thân, nọc ứa ra, cát trên đường đâm bắt đầu lún thành hai vệt
    for (const [s, q] of RANH.entries()) {
      const ds = gay([18, q.y], [[150, 250][k], q.y + lech(s, 1105) * 3], 12, 2.5, q.hat);
      net(m, ds, (t) => 2.6 * (1 - t) + 0.6, [[0, CAT[2], 190]]);
      for (let i = 0; i < 4 + k * 4; i++) dom(m, 30 + bam(i, q.hat) * [110, 210][k], q.y - 4 - bam(i, q.hat + 1) * 7, 2, CAT[0], CAT[1], 230); // prettier-ignore
      duoi(m, quyDao(s, [30, 46][k], 3), 9, 7, q.N, 235);
      giotNoc(m, [70, 88][k], q.y + 5 + s, 1.5 + k, q.N);
    }
    return gomMau(m, BANG, 40);
  }
  const mo = [1, 1, 0.75, 0.4][T];
  // rãnh cát bị xé dọc theo hai đường ngòi, nọc đọng trong rãnh: cả đường trúng cùng lúc nên rãnh đủ dài ngay khung nổ
  for (const [s, q] of RANH.entries()) {
    const som = T === 0 && s; // đuôi tím tới sau một nhịp: mới là vệt nứt
    const ds = Array.from({ length: 33 }, (_, i) => [12 + i * 9.97, q.y + 2 + (nhieu(i * 0.33, 4, q.hat + 2) - 0.5) * 9 + lech(i, q.hat + 7) * 0.9]); // prettier-ignore
    const day = (t) => 0.45 + 0.75 * nhieu(t * 11, 6, q.hat + 8);
    net(m, ds, (t) => (som ? 3 : 10.5) * day(t) * (1 - t * 0.25) + 1, [[0.4, CAT[3], som ? 200 : 118], [0, CAT[1], 115]], mo); // prettier-ignore
    if (!som) net(m, ds, (t) => max(0, 9 * day(t) - 3.4 - T * 0.7), [[T < 2 ? 0.72 : 9, q.N[0], 235], [0.4, q.N[1], 235], [0, q.N[2], 225]], mo); // prettier-ignore
    for (let i = 0; i < 13; i++) {
      const x = 30 + i * 23 + lech(i, q.hat + 3) * 8;
      const g = (i % 2 ? -1 : 1) * (0.9 + bam(i, q.hat + 4) * 0.5);
      net(m, gay([x, q.y + 2], doi(x, q.y + 2, g, 11 + bam(i, q.hat + 5) * 9), 3, 2, i), (t) => 1.8 * (1 - t) + 0.5, [[0, CAT[2], 215]], mo); // prettier-ignore
      // cát và giọt nọc văng khỏi rãnh
      const t = (T - s + 0.6) / 3.2;
      if (t <= 0 || t > 1) continue;
      const [u, v] = nem(x, q.y, g, 6 + bam(i, q.hat + 6) * 15, 13, t);
      if (i % 3 === 0) giotNoc(m, u, max(4, min(77, v)), 2.6 - t, q.N, 255 * mo);
      else dom(m, u, max(2, min(76, v)), T < 2 ? 3 : 2, CAT[i % 2], CAT[2], 255 * mo);
    }
  }
  if (T >= 1)
    for (let i = 0; i < 5; i++) {
      const q = RANH[i % 2];
      loang(
        m,
        58 + i * 61 + lech(i, 1109) * 12,
        q.y + 3,
        17 + bam(i, 1110) * 15,
        7 + bam(i, 1108) * 5,
        q.N,
        [0, 200, 190, 120][T],
        1111 + i,
      );
    }
  // hai đuôi đâm nối nhau: lục trước, tím sau; đuôi đã đâm thì rụt về
  if (T === 0) {
    net(m, quyDao(0, 300, 9).map(([x, y]) => [x - 12, y - 7]), (t) => 5 * t, [[0.4, LUC[0], 150], [0, LUC[1], 110]]); // prettier-ignore
    duoi(m, quyDao(0, 292, 6), 11, 7.5, LUC);
    duoi(m, quyDao(1, 76, 8), 11, 8, TIM);
  }
  if (T === 1) {
    duoi(m, quyDao(0, 130, 10), 10, 7, LUC, 205);
    net(m, quyDao(1, 300, 9).map(([x, y]) => [x - 12, y + 7]), (t) => 4 * t, [[0.4, TIM[0], 150], [0, TIM[1], 110]]); // prettier-ignore
    duoi(m, quyDao(1, 292, 6), 11, 7.5, TIM);
  }
  if (T < 2) {
    // chỗ ngòi cắm xuống: nọc toé hình quạt
    const q = RANH[T];
    for (let i = 0; i < 9; i++) {
      const g = -1.9 + i * 0.47;
      const a = doi(318, q.y + 4, g, 4);
      const b = doi(318, q.y + 4, g, 10 + bam(i, 1121 + T) * 9);
      net(m, [a, b], (t) => 2.6 * (1 - t) + 0.5, [[0.5, q.N[0], 255], [0, q.N[2], 255]]); // prettier-ignore
    }
  } else
    for (let i = 0; i < 6; i++)
      suong(m, 40 + i * 54, 38 + lech(i, 1123) * 14 - (T - 2) * 4, 24, 11, i % 2 ? [TIM[1], TIM[2]] : [LUC[1], LUC[2]], [110, 60][T - 2], 1125 + i); // prettier-ignore
  gomMau(m, BANG, 40);
  if (T >= 2) xuyen(m, 150);
  return m;
}

// ---------------------------------------------------------------- CT-144 Cốt Kìm Giảo Sát (nón r 140, 90 độ)
/** Một chiếc kìm: cánh tay, bàn kìm liền ngón ngoài, ngón trong động đậy; vỏ đỏ, đầu ngón xương ngà, mặt trong có răng. `g` hướng, `s` = phía lưng (-1 trên / 1 dưới), `h` độ há. */
function kim(m, O, g, L, s, h, a = 255) {
  const diem = (L0) => L0.map(([u, v, n]) => [...doi(...doi(...O, g, u * L), g + PI / 2, v * L * s), n ?? 0]); // prettier-ignore
  /** Tô khối tròn theo trục giữa `truc(u)`, nửa bề `be`; từ `dau` trở ra là xương ngà. */
  const khoi = (truc, be, dau) => (x, y) => {
    const u = ((x - O[0]) * cos(g) + (y - O[1]) * sin(g)) / L;
    const v = (((y - O[1]) * cos(g) - (x - O[0]) * sin(g)) / L) * s;
    const q = ((v - truc(u)) * s) / be;
    const C = u > dau + 0.03 * sin(v * 90) ? NGA : VO;
    if (C === VO && abs(u - dau) < 0.035) return VO[3];
    return q < -0.5 ? C[0] : q < 0.15 ? C[1] : q < 0.65 ? C[2] : C[3];
  };
  const giua = (A) => (u) => {
    let i = 1;
    while (i < A.length - 1 && A[i][0] < u) i++;
    const t = kep((u - A[i - 1][0]) / (A[i][0] - A[i - 1][0]));
    return A[i - 1][1] + (A[i][1] - A[i - 1][1]) * t;
  };
  const rang = (A, ra) => {
    for (let i = 0; i < 5; i++) {
      const u = 0.66 + i * 0.058;
      const v = giua(A)(u);
      mang(m, diem([[u - 0.028, v - ra, 1], [u + 0.012, v + ra * (1.5 - i * 0.12), 1], [u + 0.03, v - ra, 1]]), NGA[0], NGA[4], a, 0.9); // prettier-ignore
    }
  };
  for (const [u, v] of [[0.36, 0.11], [0.47, 0.125], [0.59, 0.135], [0.7, 0.145 + 0.2 * h]]) // prettier-ignore
    mang(m, diem([[u - 0.03, v - 0.02, 1], [u - 0.005, v + 0.065, 1], [u + 0.035, v - 0.02, 1]]), NGA[1], NGA[4], a, 1); // prettier-ignore
  mang(m, diem([[0.06, -0.04], [0.18, -0.055], [0.31, -0.05], [0.31, 0.055], [0.18, 0.06], [0.06, 0.045]]), khoi(() => 0, 0.055, 9), VO[4], a, 1.5); // prettier-ignore
  // ngón trong trước, bàn kìm đè lên khớp
  const mt = [[0.58, -0.02], [0.7, -0.05 - h * 0.12], [0.84, -0.07 - h * 0.45], [0.98, -0.04 - h * 0.74]]; // prettier-ignore
  rang(mt, 0.02);
  mang(m, diem([[0.46, -0.06], [0.6, -0.16 - h * 0.2], [0.8, -0.17 - h * 0.6], [0.98, -0.045 - h * 0.75, 1], [0.84, -0.07 - h * 0.45], [0.7, -0.05 - h * 0.12], [0.56, 0]]), khoi((u) => -0.1 - h * kep((u - 0.5) * 1.4), 0.06, 0.8), VO[4], a, 1.6); // prettier-ignore
  const mn = [[0.6, -0.02], [0.72, 0.035 + h * 0.2], [0.85, 0.05 + h * 0.3], [1, -0.02 + h * 0.4]]; // prettier-ignore
  rang(mn, -0.02);
  mang(m, diem([[0.26, -0.045], [0.38, -0.105], [0.51, -0.1], [0.61, -0.02], [0.72, 0.035 + h * 0.2], [0.85, 0.05 + h * 0.3], [1, -0.02 + h * 0.4, 1], [0.9, 0.11 + h * 0.4], [0.74, 0.145 + h * 0.25], [0.54, 0.135], [0.37, 0.1], [0.27, 0.05]]), khoi((u) => (u < 0.5 ? 0.02 : 0.02 + (u - 0.5) * 0.3 + h * kep((u - 0.5) * 0.7)), 0.1, 0.82), VO[4], a, 1.6); // prettier-ignore
}
/** Vệt quét của một kìm: cung từ góc `a` tới `b`, nét chém to nhỏ không đều. */
function vetQuet(m, O, a, b, mo, hat) {
  const d = b > a ? 1 : -1;
  m.to((x, y) => {
    const r = hypot(x - O[0], y - O[1]);
    const g = atan2(y - O[1], x - O[0]);
    const t = ((g - a) * d) / abs(b - a);
    if (t < 0 || t > 1 || r < 40 || r > 139) return null;
    const van = nhieu(r * 0.13, t * 1.3, hat);
    if (van < 0.62 - t * 0.42) return null;
    return [van > 0.72 ? NGA[0] : van > 0.5 ? NGA[1] : CAT[1], (40 + 42 * t) * mo];
  });
}
function cotKim(k) {
  const m = new Man(146, 204);
  const O = [3, 102];
  const T = k - 2;
  if (T < 0) {
    // vận: hai kìm há rộng ở hai mép nón, còn mờ; bụi cát bị hút vào giữa
    for (let i = 0; i < 9; i++) {
      const g = -0.62 + i * 0.155 + lech(i, 1133) * 0.05;
      const r = 128 - k * 30 - bam(i, 1135) * 24;
      net(m, [doi(...O, g, r), doi(...O, g, r - 24)], (t) => 0.5 + 1.6 * t, [[0, CAT[1], 220]]); // prettier-ignore
    }
    for (const s of [-1, 1]) kim(m, O, s * [0.36, 0.47][k], [96, 108][k], s, [0.08, 0.17][k], [84, 118][k]); // prettier-ignore
    return xenNon(gomMau(m, BANG, 40), O, 139, PI / 4);
  }
  const mo = [1, 1, 0.9, 0.7, 0.42, 0.2][T];
  // cát bị xới nhẹ, mép rách; lúc kìm còn quét thì nhạt để vệt quét nổi lên
  const cat = T < 2 ? 0.34 : mo;
  m.to((x, y) => {
    const [r, g] = [hypot(x - O[0], y - O[1]), atan2(y - O[1], x - O[0])];
    const n = nhieu(x * 0.07, y * 0.07, 1139);
    if (r > 138 - 26 * nhieu(g * 6 + 20, 2, 1137) || abs(g) > 0.77 - 0.2 * nhieu(r * 0.07, g > 0 ? 3 : 7, 1138) || r < 26) return null; // prettier-ignore
    return n > 0.6 ? [CAT[0], 110 * cat] : n > 0.34 ? [CAT[1], 95 * cat] : [CAT[1], 118 * cat];
  });
  // rãnh cày cong của từng ngón kìm, khép dần về giữa và sâu nhất ở chỗ nghiến
  for (const s of [-1, 1])
    for (const [j, r] of [64, 92, 121].entries()) {
      const toi = [0.3, 0.05, 0, 0, 0, 0][T];
      const ds = Array.from({ length: 18 }, (_, i) => {
        const t = i / 17;
        return doi(...O, s * (0.7 - j * 0.03 + (toi + 0.03 * s - 0.7) * t), r + 12 * t + s * 5 + 2.5 * lech(i, 1143 + j));
      }); // prettier-ignore
      net(m, ds.map(([x, y]) => [x - 2, y - 2]), (t) => 0.5 + (4.6 - j * 0.5) * t, [[0, CAT[0], 215]], mo); // prettier-ignore
      net(m, ds, (t) => 0.5 + (3.8 - j * 0.5) * t, [[0.45, CAT[3], 235], [0, CAT[2], 225]], mo); // prettier-ignore
    }
  if (T < 2) {
    vetQuet(m, O, -0.77, [-0.2, 0.02][T], [1, 0.55][T], 1151);
    vetQuet(m, O, 0.77, [0.26, 0.04][T], [1, 0.55][T], 1153);
    // kìm dưới gần người xem hơn nên to hơn và khép sau một chút
    kim(m, O, [-0.38, -0.13][T], 134, -1, [0.33, 0.01][T]);
    kim(m, O, [0.43, 0.16][T], 138, 1, [0.3, 0.02][T]);
  }
  if (T === 1) {
    // hai kìm nghiến vào nhau: chớp nhọn lệch ở chỗ chạm
    const [x, y] = doi(...O, 0.02, 108);
    const P = Array.from({ length: 14 }, (_, i) => [...doi(x, y, (TAU * i) / 14 + 0.2, i % 2 ? 6 : 13 + bam(i, 1155) * 14), 1]); // prettier-ignore
    mang(m, P, (u, v) => (hypot(u - x, v - y) < 8 ? NGA[0] : 0xffd070), VO[1], 255, 1.3);
  }
  // mảnh xương, vỏ đỏ văng ra từ chỗ nghiến
  if (T >= 1)
    for (let i = 0; i < 20; i++) {
      const t = (T - 0.5) / (3.2 + bam(i, 1157) * 1.6);
      if (t > 1) continue;
      const g = lech(i, 1159) * PI;
      const [x, y] = nem(...doi(...O, 0.02, 100), g, 12 + bam(i, 1161) * 48, 16, t);
      const R = (3 + bam(i, 1163) * 4.5) * (1 - t * 0.4);
      const C = i % 3 ? NGA : VO;
      mang(m, [0, 1, 2, 3].map((j) => [...doi(x, y, j * 1.57 + T + i, R * (j % 2 ? 0.5 : 1.1)), 1]), (_u, v) => (v < y ? C[0] : C[2]), C[4], 255 * mo, 1); // prettier-ignore
    }
  if (T >= 2)
    for (let i = 0; i < 7; i++) {
      const [x, y] = doi(...O, -0.6 + i * 0.2, 62 + bam(i, 1165) * 52);
      suong(m, x, y - T * 2, 20 + T * 2, 11, [CAT[0], CAT[1]], [170, 130, 85, 45][T - 2], 1167 + i); // prettier-ignore
    }
  gomMau(m, BANG.concat(0xffd070), 40);
  if (T >= 2) xuyen(m, 150);
  return xenNon(m, O, 139, PI / 4);
}

// ---------------------------------------------------------------- CT-145 Song Độc Giao Châm (mưa, mỗi vòng r 55)
/** Hai ngòi xoắn nhau cắm xiên xuống (x, y): `h` = phần còn nhô lên, `p` = pha xoắn. */
function giaoCham(m, x, y, h, a = 255) {
  for (const z of [0, 1])
    for (let v = h; v >= 0; v -= 0.5) {
      const t = v / 52;
      const g = v * 0.17;
      for (const s of [-1, 1]) {
        const sau = cos(g) * s < 0;
        if (sau === (z === 1)) continue; // sợi phía sau vẽ trước
        const N = s < 0 ? LUC : TIM;
        // đuôi kim vuốt nhọn, hai sợi so le nhau, không cụt phẳng
        const con = (h - v - (s > 0 ? h * 0.12 : 0)) / (h * 0.34);
        if (con <= 0) continue;
        const r = (1.1 + 4.2 * t ** 0.8) * Math.min(1, con) ** 0.7;
        const ox = x + t * 9 + sin(g) * s * (1 + 5.5 * t);
        for (let u = -Math.ceil(r + 1); u <= r + 1; u++) {
          const e = u / r;
          m.phu(ox + u, y - v, abs(u) > r ? N[4] : e < -0.35 ? N[0] : e < 0.25 ? N[1] : e < 0.7 ? N[2] : N[3], a); // prettier-ignore
        }
      }
    }
}
const KIM = Array.from({ length: 9 }, (_, i) => ({ g: (TAU * i) / 9 + lech(i, 1171) * 0.25, r: 27 + bam(i, 1173) * 17, h: 9 + bam(i, 1175) * 7, N: i % 2 ? TIM : LUC })).sort((a, b) => sin(a.g) * a.r - sin(b.g) * b.r); // prettier-ignore
function muaCham(k) {
  const m = new Man(114, 114);
  const c = 57;
  const T = k - 2;
  const cy = c + 8;
  if (T < 0) {
    // vận: bóng sẫm lớn dần, đầu kim lao xuống từ trên
    m.to((x, y) => {
      const d = hypot((x - c) / [9, 17][k], (y - cy) / [4.5, 8][k]);
      return d < 1 ? [CAT[3], [90, 135][k]] : null;
    });
    for (let i = 0; i < 5 + k * 3; i++) {
      const x = c + lech(i, 1177) * 26;
      const y = 22 + bam(i, 1179 + k) * 30;
      net(m, [[x + 3, y - 12], [x, y]], (t) => 0.4 + 1.3 * t, [[0.4, i % 2 ? TIM[1] : LUC[1], 235], [0, i % 2 ? TIM[3] : LUC[3], 210]]); // prettier-ignore
    }
    giaoCham(m, c, [26, 46][k], [20, 38][k], 235);
    return xenTron(gomMau(m, BANG, 40), [c, c], 54);
  }
  const mo = [1, 1, 0.85, 0.65, 0.42, 0.2][T];
  // vũng hai nọc cuộn vào nhau như thái cực lệch
  m.to((x, y) => {
    const [dx, dy] = [x - c, y - c];
    const r = hypot(dx, dy);
    const g = atan2(dy, dx);
    const R = [50, 54, 54, 53, 51, 48][T] - 9 * nhieu(cos(g) * 3 + 9, sin(g) * 3 + 9, 1181);
    if (r > R || (T > 2 && nhieu(x * 0.14, y * 0.14, 1183) < (T - 2) * 0.14)) return null;
    const N = sin(g * 1 - r * 0.075 - T * 0.35 + 0.5) + (nhieu(x * 0.09, y * 0.09, 1185) - 0.5) * 0.7 > 0 ? LUC : TIM; // prettier-ignore
    if (R - r < 2) return [N[4], 235 * mo];
    if (R - r < 5) return [N[1], 220 * mo];
    const v = nhieu(r * 0.16, g * 2.5 + 20 - r * 0.03, 1187);
    return [v > 0.62 ? N[1] : v > 0.4 ? N[2] : N[3], (v > 0.66 && T < 2 ? 235 : 118) * mo];
  });
  for (let i = 0; i < 8; i++) {
    const g = (TAU * i) / 8 + lech(i, 1189) * 0.3;
    net(m, gay(doi(c, cy, g, 4), doi(c, c, g, 32 + bam(i, 1191) * 17), 5, 4, i + 1193), (t) => 2.6 * (1 - t) + 0.6, [[0, CAT[3], 220]], mo); // prettier-ignore
  }
  // nọc toé lên thành vương miện hai màu, thấp dần
  if (T < 2)
    for (let i = 0; i < 12; i++) {
      const g = (TAU * i) / 12 + lech(i, 1195) * 0.2;
      const N = i % 2 ? TIM : LUC;
      const [x, y] = [c + cos(g) * 13, cy + sin(g) * 7];
      const L = (12 + bam(i, 1197) * 13) * [1, 0.75][T];
      const d = [x + cos(g) * L * 0.9, y + sin(g) * L * 0.45 - L * 0.7];
      net(m, [[x, y], [(x + d[0]) / 2, (y + d[1]) / 2 - 3], d], (t) => 3.4 * (1 - t) + 0.9, [[0, N[4], 255]]); // prettier-ignore
      net(m, [[x, y], [(x + d[0]) / 2, (y + d[1]) / 2 - 3], d], (t) => 2.3 * (1 - t) + 0.4, [[0.5, N[0], 255], [0, N[1], 255]]); // prettier-ignore
    }
  // kim nhỏ găm quanh, rung rồi tan
  for (const [i, q] of KIM.entries()) {
    const [x, y] = [c + cos(q.g) * q.r, c + 4 + sin(q.g) * q.r * 0.95];
    const h = q.h * [0.7, 1, 1, 0.8, 0.5, 0][T];
    if (h) {
      const ds = [
        [x, y],
        [x + 3 + lech(i + T, 1199), y - h],
      ];
      net(m, ds, (t) => 1.2 + 1.7 * t, [[0, q.N[4], 255 * mo]]);
      net(m, ds, (t) => 0.4 + 1.3 * t, [[0.5, q.N[0], 255 * mo], [0, q.N[1], 255 * mo]]); // prettier-ignore
    }
    if (T > 1) dom(m, x + lech(i, 1201) * 5, y - 5 - T * 3, 2, q.N[0], q.N[3], 255 * mo);
  }
  if (T < 4) {
    // kim lớn cắm phập rồi tan chảy từ trên xuống
    const h = [50, 46, 30, 13][T];
    giaoCham(m, c, cy, h, [255, 255, 200, 160][T]);
    if (T > 1) for (const s of [-1, 1]) giotNoc(m, c + 7 + s * 5, cy - h + 2, 2.4, s < 0 ? LUC : TIM); // prettier-ignore
  }
  if (T >= 2)
    for (let i = 0; i < 4; i++)
      suong(m, c + lech(i, 1203) * 24, c + lech(i, 1205) * 20 - T * 2, 17, 9, i % 2 ? [TIM[1], TIM[2]] : [LUC[1], LUC[2]], [120, 95, 65, 35][T - 2], 1207 + i); // prettier-ignore
  gomMau(m, BANG, 40);
  if (T >= 2) xuyen(m, 150);
  return xenTron(m, [c, c], 54.5);
}

const SV = "song_vi_cot_hat";
const TEN = "Song Vĩ Cốt Hạt";
const van = { van: 2 };
export const CT_SONG_VI = {
  "CT-143": the(SV, "doc_vi_cham", 340, 82, 6, [4, 41], songVi, `${TEN}: Độc Vĩ Châm (line)`, "hai đuôi xương ngòi lục, ngòi tím rụt lại rồi đâm nối nhau dọc đường, xé cát thành hai rãnh đọng nọc", van), // prettier-ignore
  "CT-144": the(SV, "cot_kim", 146, 204, 8, [3, 102], cotKim, `${TEN}: Cốt Kìm Giảo Sát (cone)`, "hai kìm vỏ đỏ ngón xương há ở hai mép nón, quét vào nghiến nhau toé lửa, mảnh xương văng", van), // prettier-ignore
  "CT-145": the(SV, "giao_cham", 114, 114, 8, [57, 57], muaCham, `${TEN}: Song Độc Giao Châm (rain)`, "kim nọc xoắn đôi lục tím cắm phập, nọc toé thành vương miện, hai màu cuộn vào nhau, kim nhỏ găm quanh", van), // prettier-ignore
};
