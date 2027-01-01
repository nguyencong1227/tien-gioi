// Hiệu ứng CHIÊU TRÙM Mê Hạt Hoang, lô 5 (#3683): năm chiêu của Mê Hạt Tế Tư, trùm chính nửa người nửa bọ cạp (giáp lam khớp vàng, kim tím, gậy chuông).
// Vẽ theo chuẩn mục 139.3: vận -> nổ -> dư chấn. `id` + `shape` theo bảng ở #3746.
import { Man, bam, cong, dan, doi, em, gay, kep, mang, net, nhieu } from "./but.mjs";
import { the, xenNon, xenTron } from "./ct-but.mjs";
import { dom, gomMau, lech, nem, nhat, suong, xuyen } from "./ct-chuan-139.mjs";

const { PI, abs, atan2, cos, floor, hypot, min, sin } = Math;
const TAU = PI * 2;
const LAM = [0xd8ecff, 0x8cb8e8, 0x4c7cc4, 0x28488c, 0x101c44];
const VANG = [0xfff4b0, 0xffc838, 0xc8801c, 0x683c10];
const TIM = [0xf8e0ff, 0xc878ff, 0x8434d8, 0x481888, 0x200c44];
const XUONG = [0xfff8e8, 0xe0d4b8, 0x9c8c70, 0x54483c];
const DA = [0xb8b0c0, 0x807890, 0x504860, 0x282038];
const CAT = [0xf6dda8, 0xd8aa6c, 0x9a6d40, 0x5c3c28];
const BANG = [...LAM, ...VANG, ...TIM, ...XUONG, ...DA, ...CAT];
const du = (x, n) => ((x % n) + n) % n;

/** Chuông nhỏ treo tại (x, y), cao `h`, lắc nghiêng `n` px ở miệng. */
function chuong(m, x, y, h, n) {
  const w = h * 0.42;
  mang(m, [[x - w * 0.35, y + h * 0.12], [x + w * 0.35, y + h * 0.12], [x + w * 0.75 + n * 0.6, y + h * 0.6], [x + w * 1.1 + n, y + h * 0.95, 1], [x - w * 1.1 + n, y + h * 0.95, 1], [x - w * 0.75 + n * 0.6, y + h * 0.6]], (u, v) => { const q = (u - x - (n * (v - y)) / h) / w; return v > y + h * 0.78 ? VANG[2] : q < -0.25 ? VANG[0] : q < 0.4 ? VANG[1] : VANG[2]; }, VANG[3], 255, 1); // prettier-ignore
  dom(m, x + n * 1.1 - 1, y + h, 2, VANG[1], VANG[3]);
}
/** Đuôi bọ cạp dọc `ds`: `n` đốt giáp lam khớp vàng, nửa bề rộng từ `r0` thon tới `r1`, cuối là bầu độc tím và ngòi cong về phía `s`. */
function duoiHat(m, ds, n, r0, r1, s) {
  const dai = [0];
  for (let i = 1; i < ds.length; i++) dai.push(dai[i - 1] + hypot(ds[i][0] - ds[i - 1][0], ds[i][1] - ds[i - 1][1])); // prettier-ignore
  const L = dai.at(-1);
  m.to((x, y) => {
    let [e, u, k] = [1e9, 0, 0];
    for (let i = 1; i < ds.length; i++) {
      const [ax, ay] = ds[i - 1];
      const [dx, dy] = [ds[i][0] - ax, ds[i][1] - ay];
      const t = kep(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1));
      const d = hypot(x - ax - dx * t, y - ay - dy * t);
      if (d < e) [e, u, k] = [d, dai[i - 1] + t * (dai[i] - dai[i - 1]), Math.sign(dx * (y - ay) - dy * (x - ax)) * d]; // prettier-ignore
    }
    const f = du((u / L) * n, 1);
    const r = (r0 + (r1 - r0) * (u / L)) * (1 - 0.3 * abs(2 * f - 1) ** 4);
    if (e > r) return null;
    if (e > r - 1.3) return [LAM[4], 255];
    if (f < 0.13 && u > L * 0.06) return [k / r < 0 ? VANG[1] : VANG[2], 255];
    if (f > 0.93) return [LAM[4], 255];
    const q = k / r;
    return [q < -0.45 ? (f < 0.6 ? LAM[0] : LAM[1]) : q < 0.05 ? LAM[1] : q < 0.5 ? LAM[2] : LAM[3], 255]; // prettier-ignore
  });
  const [a, b] = [ds.at(-2), ds.at(-1)];
  const g = atan2(b[1] - a[1], b[0] - a[0]);
  const R = r1 * 1.35;
  const o = doi(...b, g, R * 0.8);
  const mui = cong(doi(...o, g, R * 0.5), doi(...o, g - s * 0.35, R * 2.1), doi(...o, g + s * 0.25, R * 3.1), undefined, 14); // prettier-ignore
  net(m, mui, (t) => R * 0.62 * (1 - t) + 1.3, [[0, TIM[4], 255]]);
  m.to((x, y) => {
    const d = hypot(x - o[0], y - o[1]) / R;
    if (d > 1) return null;
    const q = (x - o[0] + (y - o[1]) * 1.4) / R;
    return [d > 0.86 ? TIM[4] : q < -0.7 ? TIM[0] : q < 0.2 ? TIM[1] : TIM[2], 255];
  });
  net(m, mui, (t) => R * 0.62 * (1 - t) + 0.3, [[0.5, TIM[1], 255], [0, TIM[2], 255]]); // prettier-ignore
  return mui.at(-1);
}

// ---------------------------------------------------------------- CT-157 Trấn Mộ Pháp Trượng (vòng r 90 dưới chân mục tiêu)
/** Gậy chuông cắm thẳng đứng: chân (x, y), cao `h`, chuông lắc `n` px. */
function gayChuong(m, x, y, h, n) {
  const d = y - h;
  net(
    m,
    [
      [x, y],
      [x, d + 26],
    ],
    () => 3.6,
    [[0, XUONG[3], 255]],
  );
  net(m, [[x, y], [x, d + 26]], () => 2.5, [[0.3, XUONG[1], 255], [0, XUONG[2], 255]]); // prettier-ignore
  net(
    m,
    [
      [x - 1, y - 2],
      [x - 1, d + 28],
    ],
    () => 0.7,
    [[0, XUONG[0], 255]],
  );
  for (let i = 0; i < 4; i++) net(m, [[x - 3, y - 18 - i * 17], [x + 3, y - 20 - i * 17]], () => 1.3, [[0, VANG[i % 2 ? 1 : 2], 255]]); // prettier-ignore
  const moc = cong([x, d + 36], [x - 20, d - 2], [x + 18, d - 14], [x + 42, d + 18], 30);
  const be = (t) => 1.6 + 3.4 * sin(PI * (0.1 + t * 0.8)) * (1 - t * 0.45);
  net(m, moc, (t) => be(t) + 1.3, [[0, VANG[3], 255]]);
  net(m, moc, be, [[0.55, VANG[1], 255], [0, VANG[2], 255]]); // prettier-ignore
  net(m, moc.map(([u, v]) => [u - 0.6, v - 1.2]), (t) => be(t) * 0.35, [[0, VANG[0], 255]]); // prettier-ignore
  for (const [t, h] of [
    [15, 13],
    [22, 17],
    [29, 13],
  ]) {
    const [u, v] = moc[t];
    net(
      m,
      [
        [u, v + 2],
        [u + n * 0.2, v + 7],
      ],
      () => 0.9,
      [[0, VANG[3], 255]],
    );
    chuong(m, u + n * 0.2, v + 6, h, n * (h > 15 ? 1 : 0.7));
  }
  // ngọc tím nơi cổ gậy
  m.to((u, v) => {
    const q = hypot(u - x, v - d - 38);
    return q > 6 ? null : [q > 4.8 ? TIM[4] : q > 2.6 ? TIM[1] : TIM[0], 255];
  });
}
/** Bia mộ đá cổ trồi nghiêng: chân (x, y), cao `h`, rộng `w`, ngả `n`; mặt bia chỉ có một con mắt tím, không có chữ. */
function bia(m, x, y, h, w, n, sang) {
  const P = (u, v) => [x + u * w + n * v, y - v * h];
  mang(m, [[...P(0.5, 0), 1], [...P(0.5, 0.78), 1], [...P(0.72, 0.84), 1], [...P(0.72, 0.06), 1]], DA[3], DA[3]); // prettier-ignore
  mang(m, [[...P(-0.5, 0), 1], [...P(-0.5, 0.76), 1], P(-0.28, 0.97), P(0.12, 1), [...P(0.5, 0.78), 1], [...P(0.5, 0), 1]], (u, v) => { const t = nhieu(u * 0.22, v * 0.22, 1701 + w); return t > 0.68 ? DA[0] : t > 0.34 ? DA[1] : DA[2]; }, DA[3]); // prettier-ignore
  const [a, b] = P(0, 0.6);
  m.to((u, v) => {
    const d = hypot((u - a) / (w * 0.27), (v - b) / (w * 0.15));
    return d > 1 ? null : [d < 0.42 && sang ? TIM[0] : d < 0.75 ? TIM[sang ? 1 : 3] : TIM[4], 255];
  });
  net(m, gay(P(0.3, 0.95), P(-0.1, 0.2), 4, 3, 1703 + w), () => 0.6, [[0, DA[3], 255]]);
}
const BIA = [[-2.62, 60, 33, 17, -4], [-0.5, 62, 31, 16, 5], [0.62, 58, 38, 19, 6], [2.45, 60, 36, 18, -6], [1.58, 64, 30, 20, 1]].map(([g, r, h, w, n]) => ({ x: cos(g) * r, y: sin(g) * r, h, w, n })).sort((a, b) => a.y - b.y); // prettier-ignore
const KHE = Array.from({ length: 10 }, (_, i) => ({ i, g: (TAU * i) / 10 + lech(i, 1705) * 0.24, L: 60 + bam(i, 1707) * 26 })); // prettier-ignore
function phapTruong(k) {
  const m = new Man(184, 184);
  const c = 92;
  const T = k - 2;
  if (T < 0) {
    // vận: bóng gậy đổ xuống phình dần, cát giật theo nhịp chuông, khe tím hé ra
    m.to((x, y) => {
      const d = hypot((x - c) / [12, 19][k], (y - c - 4) / [6, 9][k]);
      return d < 1 ? [CAT[3], 118] : null;
    });
    for (const q of KHE) net(m, gay(doi(c, c, q.g, 12), doi(c, c, q.g, 20 + k * 17 + q.L * 0.1), 3, 3, 1709 + q.i), (t) => 1.9 * (1 - t) + 0.3, [[0.5, TIM[1], 245], [0, TIM[3], 225]]); // prettier-ignore
    m.to((x, y) => {
      const g = atan2(y - c, x - c);
      const d = hypot(x - c, y - c) - [84, 66][k] - 4 * nhieu(cos(g) * 3 + 9, sin(g) * 3 + 9, 1711);
      return abs(d) > 1.5 || nhieu(cos(g) * 4 + 9, sin(g) * 4 + 9, 1713) < 0.4 ? null : [VANG[d < 0 ? 1 : 2], 235]; // prettier-ignore
    });
    return xenTron(gomMau(m, BANG, 40), [c, c], 88);
  }
  const mo = [1, 1, 1, 0.72, 0.34][T];
  // mặt cát lún quanh chân gậy, mép rách
  m.to((x, y) => {
    const [dx, dy] = [x - c, y - c];
    const g = atan2(dy, dx);
    const r = hypot(dx, dy);
    if (r > [74, 88, 88, 87, 85][T] - 20 * nhieu(cos(g) * 4 + 9, sin(g) * 4 + 9, 1715)) return null;
    const v = nhieu(g * 6 + 20, r * 0.05, 1717) * 0.6 + nhieu(x * 0.1, y * 0.1, 1719) * 0.4;
    return v > 0.58 ? [CAT[0], 108] : v < 0.42 ? [CAT[3], 112] : [CAT[2], 70];
  });
  for (const q of KHE) {
    const ds = gay(
      doi(c, c + 4, q.g, 4),
      doi(c, c, q.g, q.L * [0.8, 1, 1, 1, 1][T]),
      6,
      5,
      1721 + q.i,
    );
    net(m, ds, (t) => 3.5 * (1 - t) + 0.7, [[0, TIM[4], 235]]);
    net(m, ds, (t) => [2, 1.7, 1.2, 0.8, 0.4][T] * (1 - t) + 0.15, [[0.6, TIM[0], 255], [0, TIM[1], 250]]); // prettier-ignore
  }
  // tiếng chuông dội: hai cung vàng đứt quãng lan ra
  if (T < 3)
    for (const [j, r0] of [46, 24].entries()) {
      const R = r0 + T * 19;
      m.to((x, y) => {
        const g = atan2(y - c, x - c);
        const n = nhieu(cos(g) * 3 + 9, sin(g) * 3 + 9, 1723 + j);
        const d = hypot(x - c, y - c) - R + n * 6;
        const w = 9 * (n - 0.3);
        if (R > 88 || d > w * 0.4 || d < -w) return null;
        return [d > w * 0.4 - 1.3 ? VANG[3] : d > -w * 0.5 ? VANG[0] : VANG[1], [245, 200, 130][T]];
      });
    }
  // bia mộ trồi quanh, rồi lún lại
  const troi = [0.45, 1, 0.94, 0.7, 0.45][T];
  const ve = (q) => q.h * troi > 6 && bia(m, c + q.x, c + q.y + 10, q.h * troi, q.w, q.n * troi, T < 3); // prettier-ignore
  for (const q of BIA) if (q.y < 20) ve(q);
  gayChuong(m, c, c + 12 + [0, 2, 2, 4, 8][T], [86, 84, 84, 82, 78][T], [0, 6, -5, 3, 0][T]);
  for (const q of BIA) if (q.y >= 20) ve(q);
  for (let i = 0; i < 26; i++) {
    const t = (T + 0.6) / (2.8 + bam(i, 1725) * 1.8);
    if (t > 1) continue;
    const [x, y] = nem(c, c + 8, (TAU * i) / 26 + lech(i, 1727) * 0.2, 30 + bam(i, 1729) * 46, 24, t); // prettier-ignore
    dom(m, x, y, i % 3 ? 2 : 3, i % 4 ? CAT[i % 2] : TIM[1], i % 4 ? CAT[3] : TIM[4]);
  }
  nhat(gomMau(m, BANG, 40), () => mo);
  if (T >= 2) xuyen(m, 150);
  return xenTron(m, [c, c], 89.5);
}

// ---------------------------------------------------------------- CT-158 Độc Vĩ Châm (nón r 160, 120 độ)
/** Hố kim đâm: góc, xa. Khung nổ đuôi cắm vào hố đầu, khung sau quất sang hố cuối, rạch một đường độc nối các hố. */
const HO = [[-0.74, 128], [-0.36, 141], [0.04, 147], [0.43, 140], [0.8, 124]]; // prettier-ignore
function viCham(k) {
  const m = new Man(164, 280);
  const O = [3, 140];
  const T = k - 1;
  if (T < 0) {
    // vận: ngòi rụt về, năm đốm tím ngắm trên cát, vệt ngắm mảnh
    for (const [i, [g, r]] of HO.entries()) {
      const [x, y] = doi(...O, g, r);
      m.to((u, v) => {
        const d = hypot(u - x, (v - y) * 1.3);
        return d > 9 ? null : [d > 7 ? TIM[1] : TIM[3], d > 7 ? 240 : 115];
      });
      for (let j = 0; j < 5; j++) net(m, [doi(...O, g, 30 + j * 19), doi(...O, g, 39 + j * 19)], (t) => 0.5 + t, [[0, j % 2 ? TIM[1] : LAM[2], 225]]); // prettier-ignore
      if (i < 4) net(m, [doi(...O, g + 0.12, r), doi(...O, HO[i + 1][0] - 0.12, HO[i + 1][1])], () => 0.7, [[0, TIM[2], 200]]); // prettier-ignore
    }
    return xenNon(gomMau(m, BANG, 40), O, 158, PI / 3);
  }
  const mo = [1, 1, 0.8, 0.36][T];
  m.to((x, y) => {
    const [r, g] = [hypot(x - O[0], y - O[1]), atan2(y - O[1], x - O[0])];
    if (r < 20 || r > 157 - 16 * nhieu(g * 6 + 20, 3, 1731) || abs(g) > 1.03 - 0.12 * nhieu(r * 0.07, 5, 1733)) return null; // prettier-ignore
    const v = nhieu(g * 11 + 30, r * 0.028, 1735);
    return v > 0.62 ? [CAT[0], 108] : v < 0.36 ? [CAT[3], 108] : v < 0.46 ? [TIM[3], 75] : null;
  });
  // đường rạch độc: lưỡi liềm tím quét theo ngòi, mép trước sắc
  const toi = [-0.45, 0.95, 0.95, 0.95][T];
  m.to((x, y) => {
    const [r, g] = [hypot(x - O[0], y - O[1]), atan2(y - O[1], x - O[0])];
    if (g < -0.86 || g > toi) return null;
    const e = (g + 0.86) / (toi + 0.86); // 0 đuôi vệt .. 1 sát ngòi
    const R = 149 - 27 * ((g - 0.03) / 0.85) ** 2;
    const day = [30, 34, 15, 8][T] * e ** 0.7 * (0.75 + 0.5 * nhieu(g * 14 + 20, r * 0.05, 1737));
    const d = R - r;
    if (d < 0 || d > day) return null;
    const q = d / day;
    if (d < 1.4) return [TIM[4], 255];
    return q < 0.25 ? [TIM[0], 255] : q < 0.55 ? [TIM[1], T < 2 ? 235 : 150] : nhieu(g * 20 + 9, r * 0.1, 1739) > 0.45 ? [TIM[2], 140] : null; // prettier-ignore
  });
  // hố đâm: miệng nứt, tinh thể độc mọc chĩa ra ngoài
  for (const [i, [g, r]] of HO.entries()) {
    if (T === 0 && i > 1) continue;
    const [x, y] = doi(...O, g, r);
    for (let j = 0; j < 7; j++) {
      const a = (TAU * j) / 7 + lech(j, 1741 + i) * 0.3;
      net(m, [[x, y], doi(x, y, a, 11 + bam(j, 1743 + i) * 9)], (t) => 3.2 * (1 - t) + 0.4, [[0, TIM[4], 240]]); // prettier-ignore
    }
    const cao = [1, 1, 0.8, 0.5][T];
    for (let j = 0; j < 4; j++) {
      const [n, h] = [(j - 1.5) * 6, (17 + bam(j, 1745 + i) * 9) * cao * (j % 3 ? 1 : 0.65)];
      const [a, b] = [x + (j - 1.5) * 4, y + 3];
      mang(m, [[a - 3, b, 1], [a - 2 + n * 0.6, b - h * 0.7, 1], [a + n, b - h, 1], [a + 2.5 + n * 0.5, b - h * 0.6, 1], [a + 3, b, 1]], (u, v) => (u < a + (n * (b - v)) / h ? (b - v > h * 0.5 ? TIM[0] : TIM[1]) : TIM[2]), TIM[4]); // prettier-ignore
    }
  }
  // đuôi giáp: đâm thẳng hố đầu, rồi quật vòng sang hố cuối
  if (T < 2) {
    const [g, r] = T ? HO[4] : HO[1];
    const s = T ? 1 : -1;
    // vòng ra phía đối diện rồi bổ thẳng ra ngoài, ngòi chạm đúng miệng hố
    const ds = cong(doi(...O, -s * 0.9, 6), doi(...O, g - s * 1.25, r * 0.62), doi(...O, g - s * 0.5, r * 0.82), doi(...O, g - s * 0.06, r - 33), 26); // prettier-ignore
    duoiHat(m, ds, 8, 13, 7.5, s);
  }
  for (let i = 0; i < 24; i++) {
    const [g, r] = HO[i % 5];
    const t = (T - (i % 5 > 1 ? 1 : 0) + 0.6) / (2.2 + bam(i, 1747) * 1.5);
    if (t < 0 || t > 1) continue;
    const [x, y] = nem(...doi(...O, g, r), i * 2.4, 12 + bam(i, 1749) * 24, 20, t);
    dom(m, x, y, i % 3 ? 2 : 3, TIM[i % 2], TIM[3]);
  }
  nhat(gomMau(m, BANG, 40), () => mo);
  if (T >= 2) xuyen(m, 150);
  return xenNon(m, O, 158, PI / 3);
}

// ---------------------------------------------------------------- CT-159 Chuông Chiêu Hồn (vành 70-250, vẽ nửa cỡ)
const HON = Array.from({ length: 11 }, (_, i) => ({ i, g: (TAU * i) / 11 + lech(i, 1751) * 0.19, r: 80 + bam(i, 1753) * 20, R: 8 + bam(i, 1755) * 2.5 })).sort((a, b) => sin(a.g) - sin(b.g)); // prettier-ignore
/** Hồn áo trùm đeo mặt nạ trắng chấm tím như tế tư: dáng người đứng lơ lửng, hai tay áo dang, gấu áo rách tan thành khói. */
function hon(m, c, q, r, T) {
  const o = new Man(m.w, m.h);
  const [x, y0] = doi(c, c, q.g, r);
  const R = q.R;
  const y = y0 - R * 0.9;
  const n = -cos(q.g) * R * 0.5 + sin(T * 2 + q.i) * 1.5; // gấu áo bạt về phía chuông
  for (const s of [-1, 1]) {
    const tay = cong([x + s * R * 0.4, y + R * 0.7], [x + s * R * 1.2, y + R * 0.5], [x + s * R * 1.55, y + R * (1.15 + 0.3 * sin(T + q.i))], undefined, 10); // prettier-ignore
    net(o, tay, (t) => R * (0.26 + 0.2 * t) + 0.9, [[0, TIM[4], 255]]);
    net(o, tay, (t) => R * (0.26 + 0.2 * t), [[0.5, TIM[s < 0 ? 1 : 2], 255], [0, TIM[3], 255]]); // prettier-ignore
  }
  mang(o, [[x - R * 0.55, y + R * 0.3], [x + R * 0.55, y + R * 0.3], [x + R * 0.85 + n * 0.5, y + R * 1.5], [x + R * 0.95 + n, y + R * 2.5, 1], [x + R * 0.4 + n, y + R * 2.05, 1], [x + n * 1.3, y + R * 2.8, 1], [x - R * 0.4 + n, y + R * 2.1, 1], [x - R * 0.9 + n, y + R * 2.6, 1], [x - R * 0.85 + n * 0.5, y + R * 1.5]], (u) => { const e = (u - x) / R; return abs(e - 0.1) < 0.1 || abs(e + 0.5) < 0.08 ? TIM[3] : e < -0.1 ? TIM[1] : TIM[2]; }, TIM[4]); // prettier-ignore
  mang(o, [[x - R * 0.72, y + R * 0.5], [x - R * 0.78, y - R * 0.35], [x + R * 0.1, y - R * 1.25, 1], [x + R * 0.78, y - R * 0.35], [x + R * 0.72, y + R * 0.5], [x, y + R * 0.85]], (u, v) => (u - x + (v - y) * 0.4 < -R * 0.2 ? TIM[1] : TIM[2]), TIM[4]); // prettier-ignore
  o.to((u, v) => {
    const d = hypot((u - x) / (R * 0.5), (v - y - R * 0.05) / (R * 0.62));
    return d > 1 ? null : [d > 0.78 ? XUONG[2] : XUONG[0], 255];
  });
  for (const s of [-1, 1]) dom(o, x + s * R * 0.22 - 1, y - R * 0.18, 2, TIM[3], TIM[2]);
  dom(o, x - 0.5, y + R * 0.3, 1, TIM[3], TIM[3]);
  dan(m, o, (_u, v) => 1 - 0.75 * kep((v - y - R * 1.1) / (R * 1.7)));
}
function chieuHon(k) {
  const m = new Man(254, 254);
  const c = 127;
  const T = k - 1;
  /** Vòng âm vàng: nét gợn hình răng như mép chuông, chỗ dày chỗ đứt. */
  const am = (R, day, a, hat) =>
    m.to((x, y) => {
      const g = atan2(y - c, x - c);
      const n = nhieu(cos(g) * 3 + 9, sin(g) * 3 + 9, 1759 + hat);
      const d = hypot(x - c, y - c) - R - 3.2 * sin(g * 14 + hat * 2) * (0.4 + n);
      const w = day * (n - 0.27) * 1.6;
      if (d > w * 0.5 || d < -w * 0.5) return null;
      return [d > w * 0.5 - 1.2 ? VANG[3] : d > 0 ? VANG[0] : d > -w * 0.3 ? VANG[1] : VANG[2], a];
    });
  if (T < 0) {
    am(47, 7, 240, 1);
    for (const q of HON) net(m, [doi(c, c, q.g, 58), doi(c, c, q.g + 0.1, 76)], (t) => 2.4 * sin(PI * t), [[0.5, TIM[1], 240], [0, TIM[3], 220]]); // prettier-ignore
    return boTam(xenTron(gomMau(m, BANG, 40), [c, c], 124), c);
  }
  const mo = [1, 1, 0.78, 0.36][T];
  // cát rung thành vằn đồng tâm đứt đoạn
  m.to((x, y) => {
    const g = atan2(y - c, x - c);
    const r = hypot(x - c, y - c);
    const n = nhieu(cos(g) * 4 + 9, sin(g) * 4 + 9, 1761);
    if (r < 37 || r > [104, 123, 123, 120][T] - 15 * n) return null;
    const v = sin((r - T * 5) * 0.42 + n * 7);
    return v > 0.55 ? [CAT[0], 110] : v < -0.5 ? [nhieu(x * 0.06, y * 0.06, 1763) > 0.5 ? TIM[3] : CAT[3], 105] : null; // prettier-ignore
  });
  const A = [235, 200, 120, 90][T];
  am([62, 84, 104, 112][T], [15, 13, 10, 7][T], A, 1);
  if (T < 3) am([42, 62, 84][T], [11, 10, 8][T], A, 2);
  if (T === 0) am(96, 11, 245, 3);
  // vệt khói tím nối hồn với chuông
  for (const q of HON) net(m, [doi(c, c, q.g, 40), doi(c, c, q.g, q.r * 0.9)], (t) => 1 + 3.4 * t, [[0.6, TIM[2], 150], [0, TIM[3], 105]], T < 3 ? 1 : 0.6); // prettier-ignore
  // hồn bị gọi dậy, trôi ra ngoài rồi tan
  for (const q of HON) hon(m, c, q, q.r * [0.84, 1, 1.05, 1.08][T], T);
  for (let i = 0; i < 30; i++) {
    const [x, y] = doi(c, c, i * 2.4, 44 + bam(i, 1765) * 50 + T * 8);
    if (T < 3) dom(m, x, y - T * 3, i % 2 ? 2 : 1, i % 3 ? TIM[1] : VANG[0], i % 3 ? TIM[3] : VANG[2]); // prettier-ignore
  }
  nhat(gomMau(m, BANG, 40), () => mo);
  if (T >= 2) xuyen(m, 150);
  return boTam(xenTron(m, [c, c], 124.5), c);
}
/** Khoét lòng vành: đứng sát trùm (r < 70) không trúng. */
function boTam(m, c) {
  for (let y = 0; y < m.h; y++)
    for (let x = 0; x < m.w; x++)
      if (hypot(x + 0.5 - c, y + 0.5 - c) < 35.5) m.data[(y * m.w + x) * 4 + 3] = 0;
  return m;
}

// ---------------------------------------------------------------- CT-160 Vạn Hạt Triều Bái (đường 460 x 120, vẽ nửa cỡ)
const GIAP = [
  [LAM[1], LAM[2], LAM[4]],
  [XUONG[0], XUONG[1], XUONG[3]],
  [LAM[2], LAM[3], LAM[4]],
  [VANG[1], VANG[2], VANG[3]],
];
/** Hạt con nhìn từ trên xuống, chạy sang phải: tâm (x, y), cỡ `s` px, `p` = pha chân, `l` = phía đuôi uốn (-1 lên, 1 xuống). */
function hatCon(m, x, y, s, p, C, l) {
  const P = (u, v) => [x + u * s, y + v * s];
  // tám chân toả hai bên, chân chẵn lẻ bước so le
  for (const b of [-1, 1])
    for (let i = 0; i < 4; i++) {
      const d = 0.07 * sin(p * TAU + i * PI + (b > 0 ? PI : 0));
      const g = -0.18 + i * 0.12;
      net(m, [P(g, b * 0.1), P(g - 0.02 + (i - 1.5) * 0.08 + d, b * 0.28), P(g - 0.04 + (i - 1.5) * 0.15 + d * 2, b * 0.42)], (t) => 1.1 - 0.5 * t, [[0, C[2], 255]]); // prettier-ignore
    }
  // hai càng vươn trước
  for (const b of [-1, 1]) {
    net(m, [P(0.2, b * 0.08), P(0.34, b * 0.25), P(0.46, b * 0.22)], () => 1.2, [[0, C[2], 255]]);
    const [a, e] = P(0.5, b * 0.2);
    for (const q of [-0.5, 0.5]) net(m, [[a, e], doi(a, e, q - b * 0.15, s * 0.2)], (t) => s * 0.085 * (1 - t) + 0.7, [[0.3, C[0], 255], [0, C[2], 255]]); // prettier-ignore
  }
  // đuôi từng đốt uốn vòng, kim tím
  const ds = cong(P(-0.24, 0), P(-0.62, 0), P(-0.84, l * 0.14), P(-0.58, l * 0.34), 14);
  net(m, ds, (t) => s * 0.085 * (1 - t * 0.35) + 0.9, [[0, C[2], 255]]);
  for (let i = 1; i < 14; i += 2) { const R = s * 0.085 * (1 - (i / 14) * 0.35); m.to((u, v) => (hypot(u - ds[i][0], v - ds[i][1]) < R ? [v < ds[i][1] ? C[0] : C[1], 255] : null)); } // prettier-ignore
  net(m, [ds.at(-1), P(-0.34, l * 0.36)], (t) => s * 0.1 * (1 - t) + 0.5, [[0.5, TIM[1], 255], [0, TIM[2], 255]]); // prettier-ignore
  // mình bầu dục có ngấn đốt
  m.to((u, v) => {
    const [a, b] = [(u - x) / s, (v - y) / s];
    const d = hypot(a / 0.29, b / 0.165);
    if (d > 1) return null;
    if (d > 0.78) return [C[2], 255];
    return [du(a + 0.3, 0.13) < 0.035 ? C[2] : b < -0.02 ? C[0] : C[1], 255];
  });
  for (const b of [-1, 1]) m.phu(...P(0.2, b * 0.05), TIM[0], 255);
}
const DAN = Array.from({ length: 23 }, (_, i) => {
  const hang = i % 5;
  return { i, x: floor(i / 5) * 54 + hang * 21 + lech(i, 1771) * 9, y: 11.5 + hang * 9.8 + lech(i, 1773) * 1.5, s: 18 + bam(i, 1775) * 5, C: GIAP[[0, 2, 1, 0, 2, 0, 3][i % 7]] }; // prettier-ignore
}).sort((a, b) => a.y - b.y);
function trieuBai(k) {
  const m = new Man(252, 62);
  const T = k - 2;
  const cy = 31;
  /** Lớp cát bị cày: luống dọc đường chạy, mép rách. */
  const luong = (toi, a) =>
    m.to((x, y) => {
      const e = abs(y - cy) + 7 * nhieu(x * 0.07, y > cy ? 3 : 8, 1777);
      if (e > 30 || x > toi - 10 * nhieu(y * 0.2, 4, 1779)) return null;
      const v = nhieu(x * 0.035, y * 0.34, 1781);
      return v > 0.6 ? [CAT[0], a] : v < 0.42 ? [CAT[3], a] : [CAT[2], a * 0.55];
    });
  if (T < 0) {
    // vận: cát phập phồng thành gò chạy dọc đường, càng nhú lên trước
    luong(246, 60);
    for (let i = 0; i < 8 + k * 7; i++) {
      const [x, y] = [14 + bam(i, 1783) * 222, 13 + bam(i, 1785) * 42];
      const R = 4 + k * 1.5;
      m.to((u, v) => {
        const d = hypot((u - x) / R, (v - y) / (R * 0.5));
        return d > 1 ? null : [d > 0.75 ? CAT[3] : v < y ? CAT[0] : CAT[1], 240];
      });
      if (k && i % 2) for (const s of [-1, 1]) net(m, [[x + s, y - 1], [x + s * 3, y - 6]], (t) => 1.3 - t * 0.7, [[0, LAM[3], 245]]); // prettier-ignore
    }
    return gomMau(m, BANG, 40);
  }
  const mo = [1, 1, 1, 0.85, 0.55, 0.26][T];
  luong(249, 112);
  // đàn tràn qua: chạy tới, tới cuối đường thì chui xuống cát; người đứng giữa vẫn thấy vì đàn mỏng dần
  const con = [30, 30, 22, 15, 9, 5][T];
  for (const q of DAN) {
    if (bam(q.i, 1787) * 30 > con) continue;
    const x = du(q.x + T * 19, 250);
    const ra = em(4, 20, x) * em(246, 226, x); // mới trồi ở đầu đường, chui ở cuối đường
    const s = q.s * (0.55 + 0.45 * ra);
    if (x < 16 || x > 232) continue;
    if (T >= 2) suong(m, x - s, q.y, s * 0.6, 4, [CAT[0], CAT[1]], 150, 1789 + q.i);
    hatCon(
      m,
      x,
      q.y,
      s,
      T * 0.37 + q.i * 0.3,
      q.C,
      q.y < 20 ? 1 : q.y > 42 ? -1 : q.i % 2 ? 1 : -1,
    );
  }
  for (let i = 0; i < 22; i++) {
    const [x, y] = [du(bam(i, 1791) * 250 + T * 13, 250), 8 + bam(i, 1793) * 48];
    dom(m, x, y - (T % 3) * 2, i % 3 ? 1 : 2, CAT[i % 2], CAT[3]);
  }
  if (T >= 2) for (let i = 0; i < 7; i++) suong(m, 18 + i * 35 + T * 3, 30 + lech(i, 1795) * 12, 20, 11, [CAT[0], CAT[1]], [110, 100, 85, 70][T - 2], 1797 + i); // prettier-ignore
  nhat(gomMau(m, BANG, 40), () => mo);
  if (T >= 2) xuyen(m, 150);
  return nhat(m, (x, y) => (abs(y - cy) > 30.5 ? 0 : 1) * (x > 246 ? 0 : 1));
}

// ---------------------------------------------------------------- CT-161 Sa Giáp Hộ Thân (giáp quanh thân, khung 2-5 lặp)
/** Tấm giáp hạt hình khiên cong, tâm (x, y), nửa rộng `w`, nửa cao `h`; `sau` = mặt trong nhìn từ phía sau. */
function tamGiap(m, x, y, w, h, n, sau, sang) {
  const P = (u, v) => [x + u * w + n * v * 3, y + v * h];
  mang(m, [[...P(0, -1.12), 1], P(0.72, -0.92), [...P(1, -0.55), 1], P(0.92, 0.35), [...P(0, 1.15), 1], P(-0.92, 0.35), [...P(-1, -0.55), 1], P(-0.72, -0.92)], (u, v, e) => {
    if (sau) return e < 2.2 ? VANG[3] : (v - y) / h > 0.1 ? LAM[4] : LAM[3];
    if (e < 2.4) return VANG[u < x ? 1 : 2];
    const q = (u - x) / w;
    const t = (v - y) / h;
    if (abs(t - 0.28 + abs(q) * 0.5) < 0.07 || abs(t + 0.28 + abs(q) * 0.5) < 0.07) return LAM[4]; // gờ đốt giáp
    if (abs(q - t * 0.5 - sang) < 0.16) return LAM[0]; // ánh sáng lướt qua mặt giáp
    return q < -0.3 ? LAM[1] : q < 0.35 ? LAM[2] : LAM[3];
  }, sau ? LAM[4] : VANG[3], 255, 1.1); // prettier-ignore
  if (!sau)
    m.to((u, v) => {
      const d = hypot(u - x, (v - y + h * 0.1) * 0.9);
      return d > 3.4 ? null : [d > 2.4 ? TIM[4] : d > 1.3 ? TIM[1] : TIM[0], 255];
    });
}
function saGiap(k) {
  const m = new Man(120, 118);
  const c = 60;
  const p = du(k - 2, 4) / 4;
  const SO = 7;
  const len = [0.3, 0.75, 1, 1, 1, 1, 1, 1][k];
  const xoe = [0.75, 0.95, 1, 1, 1, 1, 1.06, 1.12][k];
  const mo = [1, 1, 1, 1, 1, 1, 0.6, 0.24][k];
  const ve = (truoc) => {
    const T = Array.from({ length: SO }, (_, i) => ({ i, g: (TAU * (i + p)) / SO + 0.2 })).sort((a, b) => sin(a.g) - sin(b.g)); // prettier-ignore
    for (const { i, g } of T) {
      if (sin(g) > -0.12 !== truoc) continue;
      const x = c + cos(g) * 44 * xoe;
      const y = 74 + sin(g) * 17 - 8 * len + (1 - len) * 24 + sin(p * TAU + i * 1.8) * 1.5;
      // nhìn nghiêng thì tấm giáp hẹp lại
      tamGiap(m, x, y, 5 + 7.5 * abs(sin(g)), 17 * (0.55 + 0.45 * len), cos(g), !truoc, du(p * 2 + i * 0.3, 2) - 1); // prettier-ignore
    }
  };
  /** Vành cát cuốn dưới chân giáp, nửa sau vẽ trước. */
  const vanh = (truoc) => {
    for (let i = 0; i < 9; i++) {
      const g = (TAU * (i + p)) / 9;
      if (sin(g) > 0 !== truoc) continue;
      const ds = Array.from({ length: 9 }, (_, j) => [c + cos(g - j * 0.07) * 52 * min(1, xoe), 98 + sin(g - j * 0.07) * 14]); // prettier-ignore
      net(m, ds, (t) => 3.4 * (1 - t) + 0.9, [[0, CAT[3], 225]]);
      net(m, ds, (t) => 2.5 * (1 - t) + 0.2, [[0.5, CAT[0], 250], [0, CAT[1], 240]]); // prettier-ignore
    }
  };
  vanh(false);
  ve(false);
  ve(true);
  vanh(true);
  // hạt cát bốc lên theo giáp
  for (let i = 0; i < 16; i++) {
    const t = du(p + bam(i, 1801), 1);
    const [x, y] = [c + cos(i * 2.4 + t) * (40 + bam(i, 1803) * 14), 96 - t * 76];
    dom(m, x, y, t < 0.5 ? 2 : 1, i % 4 ? CAT[i % 2] : VANG[0], i % 4 ? CAT[3] : VANG[2], 255 * (1 - t * 0.5)); // prettier-ignore
  }
  return nhat(gomMau(m, BANG, 40), () => mo);
}

const TT = "me_hat_te_tu";
const TEN = "Mê Hạt Tế Tư";
export const CT_TE_TU = {
  "CT-157": the(TT, "phap_truong", 184, 184, 7, [92, 92], phapTruong, `${TEN}: Trấn Mộ Pháp Trượng (circleAt)`, "gậy chuông vàng khổng lồ cắm xuống, năm bia mộ đá trồi quanh, khe tím toả, chuông lắc dội cung vàng", { van: 2 }), // prettier-ignore
  "CT-158": the(TT, "doc_vi_cham", 164, 280, 5, [3, 140], viCham, `${TEN}: Độc Vĩ Châm (cone)`, "đuôi giáp lam khớp vàng đâm rồi quật ngang, rạch lưỡi liềm tím qua năm hố mọc tinh thể độc", { van: 1 }), // prettier-ignore
  "CT-159": the(TT, "chuong_hon", 254, 254, 5, [127, 127], chieuHon, `${TEN}: Chuông Chiêu Hồn (ring)`, "sóng chuông vàng gợn răng, mười một hồn mũ trùm đeo mặt nạ lao ra (vẽ nửa cỡ)", { van: 1, ti_le: 2 }), // prettier-ignore
  "CT-160": the(TT, "trieu_bai", 252, 62, 8, [4, 31], trieuBai, `${TEN}: Vạn Hạt Triều Bái (line)`, "cát phập phồng rồi đàn hạt con tràn dọc đường, đuôi cong kim tím, chạy hết thì chui xuống cát (vẽ nửa cỡ)", { van: 2, ti_le: 2 }), // prettier-ignore
  "CT-161": the(TT, "sa_giap", 120, 118, 8, [60, 62], saGiap, `${TEN}: Sa Giáp Hộ Thân (buff)`, "bảy tấm giáp hạt lam viền vàng trồi lên quay quanh thân, vành cát cuốn dưới chân", { bam: true, pha: { lap: [2, 5] } }), // prettier-ignore
};
