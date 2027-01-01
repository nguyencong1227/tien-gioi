// Hiệu ứng CHIÊU TRÙM Mê Hạt Hoang, lô 4 (#3683): bốn chiêu của Độc Hoa Tiên Chưởng, xương rồng khổng lồ đội vương miện hoa hồng tím.
// Vẽ theo chuẩn mục 139.3: vận -> nổ -> dư chấn. `id` + `shape` theo bảng ở #3746.
import { Man, bam, cong, dan, doi, kep, mang, net, nhieu } from "./but.mjs";
import { the, xenNon, xenTron } from "./ct-but.mjs";
import { dom, gomMau, lech, nem, nhat, suong, xuyen } from "./ct-chuan-139.mjs";

const { PI, abs, atan2, cos, floor, hypot, min, sin } = Math;
const TAU = PI * 2;
const THAN = [0xc0e880, 0x74bc4c, 0x3a8844, 0x1c5438, 0x0c2622];
const HOA = [0xffe8f8, 0xff9cd8, 0xf048b0, 0xa82080, 0x501048];
const NHUY = [0xfff4b0, 0xffc838, 0xc87818];
const GAI = [0xfffae4, 0xe4d09c, 0x8c6c40];
const TIM = [0xf0d0ff, 0xc078f0, 0x8038c4, 0x481c7c];
const NUOC = [0xf4ffff, 0xa4f0ff, 0x4cbcec, 0x2070bc, 0x123a6c];
const CAT = [0xf6dda8, 0xd8aa6c, 0x9a6d40, 0x5c3c28];
const BANG = [...THAN, ...HOA, ...NHUY, ...GAI, ...TIM, ...CAT];
const du = (x, n) => ((x % n) + n) % n;

/** Bông hoa xương rồng nhìn chếch: hai lớp cánh thuôn, nhuỵ vàng. `no` 0..1 = nở tới đâu, `q` = quay. Cánh vẽ viền trước nên hoa nhỏ vẫn sáng màu. */
function hoa(m, x, y, R, no, q = 0, a = 255) {
  const o = new Man(m.w, m.h);
  const lop = (n, r, C, lc) => {
    const P = Array.from({ length: n }, (_, i) => (TAU * (i + lech(i, 1601) * 0.14)) / n + q + lc);
    P.sort((u, v) => sin(u) - sin(v));
    const ds = P.map((g) => {
      const L = r * (0.5 + 0.5 * no) * (0.9 + 0.1 * cos(g * 3));
      const nang = R * 0.55 * (1 - no); // nụ khép thì cánh dựng lên
      return [0.15, 0.6, 1].map((t) => [x + cos(g) * L * t * (0.4 + 0.6 * no), y + sin(g) * L * t * 0.74 - nang * t]); // prettier-ignore
    });
    const w = (t) => r * 0.27 * sin(PI * (0.16 + 0.8 * t)) + 0.15;
    for (const d of ds) net(o, d, (t) => w(t) + (R > 7 ? 1.1 : 0.8), [[0, HOA[4], 255]]);
    for (const d of ds) net(o, d, w, [[0.55, C[0], 255], [0.15, C[1], 255], [0, C[2], 255]]); // prettier-ignore
  };
  lop(8, R, [HOA[1], HOA[2], HOA[3]], 0);
  if (R > 6) lop(6, R * 0.62, [HOA[0], HOA[1], HOA[2]], 0.35);
  if (no > 0.5) {
    const z = R > 15 ? 3 : R > 7 ? 2 : 1;
    for (let i = 0; i < 6; i++) dom(o, ...doi(x - z / 2, y - z / 2, i * 1.05, R * 0.14), z, NHUY[i % 2], NHUY[2]); // prettier-ignore
  }
  dan(m, o, () => a / 255);
}
/** Cánh hoa rơi: một mảnh cong nhỏ hai sắc. */
const canh = (m, x, y, r, g, a = 255) =>
  mang(m, [[...doi(x, y, g, r), 1], doi(x, y, g + PI / 2, r * 0.5), [...doi(x, y, g + PI, r * 0.7), 1], doi(x, y, g - PI / 2, r * 0.5)], (_u, v) => (v < y ? HOA[1] : HOA[2]), r > 2.5 ? HOA[4] : null, a); // prettier-ignore
/** Kim gai: mũi tại (x, y) bay theo hướng `g`, dài `L`; thon cả hai đầu, mũi nhọn dài. */
const kim = (m, x, y, g, L, w = 1.5, a = 255) => {
  const ds = [doi(x, y, g + PI, L), [x, y]];
  const be = (t) => w * (t < 0.22 ? 0.35 + t * 2.9 : 1.27 * (1 - t));
  net(m, ds, (t) => be(t) + 0.75, [[0, THAN[4], a * 0.85]]);
  net(m, ds, be, [[0.4, GAI[0], a], [0, GAI[1], a]]); // prettier-ignore
};
/** Cánh tay xương rồng dọc `ds`, nửa bề rộng `rong(t)`: gờ dọc thân, gai trắng hai mép, đầu tròn. */
function tayGai(m, ds, rong, a, hat) {
  const dai = [0];
  for (let i = 1; i < ds.length; i++) dai.push(dai[i - 1] + hypot(ds[i][0] - ds[i - 1][0], ds[i][1] - ds[i - 1][1])); // prettier-ignore
  const L = dai.at(-1);
  // gai đâm ra hai bên, vẽ trước để gốc gai nằm dưới thân
  for (let i = 2; i < ds.length - 1; i++) {
    const g = atan2(ds[i + 1][1] - ds[i - 1][1], ds[i + 1][0] - ds[i - 1][0]);
    for (const s of [-1, 1]) {
      const r = rong(dai[i] / L);
      kim(m, ...doi(...ds[i], g + s * (1.25 + lech(i, hat) * 0.25), r + 4 + bam(i, hat + s) * 3), g + s * 1.3, 7, 1, a); // prettier-ignore
    }
  }
  m.to((x, y) => {
    let [e, u, n] = [1e9, 0, 0];
    for (let i = 1; i < ds.length; i++) {
      const [ax, ay] = ds[i - 1];
      const [dx, dy] = [ds[i][0] - ax, ds[i][1] - ay];
      const t = kep(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1));
      const d = hypot(x - ax - dx * t, y - ay - dy * t);
      if (d < e) [e, u, n] = [d, dai[i - 1] + t * (dai[i] - dai[i - 1]), Math.sign(dx * (y - ay) - dy * (x - ax)) * d]; // prettier-ignore
    }
    const r = rong(u / L);
    if (e > r) return null;
    if (e > r - 1.4) return [THAN[4], a];
    const q = n / r; // -1 mép trên .. 1 mép dưới
    const go = du((q + 1) * 2.6, 1);
    if (go > 0.3 && go < 0.62 && du(u + floor((q + 1) * 2.6) * 4, 9) < 1.6) return [GAI[0], a];
    if (go < 0.2) return [q < 0 ? THAN[3] : THAN[4], a];
    return [q < -0.5 ? THAN[0] : q < 0 ? THAN[1] : q < 0.5 ? THAN[2] : THAN[3], a];
  });
}

// ---------------------------------------------------------------- CT-153 Tiên Chưởng Loạn Kích (nón r 150, 120 độ)
/** Năm cú nện liên tiếp: `luc` = khung nện, `r` = chỗ nắm tay chạm đất, `c` = cánh tay vòng lên hay vòng xuống. */
const CU = [
  { g: -0.68, r: 118, luc: 0, c: -1, w: 12 },
  { g: 0.24, r: 126, luc: 0, c: 1, w: 13 },
  { g: 0.85, r: 121, luc: 1, c: 1, w: 11 },
  { g: -0.22, r: 124, luc: 1, c: -1, w: 13 },
];
const canhTay = (O, q, dai) =>
  cong(doi(...O, q.g * 0.4, 8), doi(...O, q.g + q.c * 0.42, q.r * 0.62 * dai), doi(...O, q.g, q.r * dai), undefined, 18); // prettier-ignore
function loanKich(k) {
  const m = new Man(154, 262);
  const O = [3, 131];
  const T = k - 2;
  if (T < 0) {
    // vận: bóng bốn nắm tay phình dần trên cát, gai dựng hướng ra
    for (const [i, q] of CU.entries()) {
      const [x, y] = doi(...O, q.g, q.r);
      const R = 9 + k * 6;
      m.to((u, v) => {
        const d = hypot((u - x) / R, (v - y) / (R * 0.7)) + 0.2 * nhieu(u * 0.2, v * 0.2, 1611 + i);
        return d > 1 ? null : [d > 0.86 ? HOA[2] : THAN[4], d > 0.86 ? 115 : 100];
      });
      for (let j = 0; j < 3; j++) {
        const [a, b] = [doi(...O, q.g + (j - 1) * 0.09, 26 + k * 14), doi(...O, q.g + (j - 1) * 0.06, 44 + k * 26 + j * 5)]; // prettier-ignore
        net(m, [a, b], (t) => 0.5 + 1.6 * t, [
          [0.5, GAI[0], 240],
          [0, THAN[3], 220],
        ]);
      }
    }
    return xenNon(gomMau(m, BANG, 40), O, 148, PI / 3);
  }
  const mo = [1, 1, 0.78, 0.38][T];
  // mặt cát xới tung: nền loang rách mép, luống toả từ chỗ trùm đứng
  m.to((x, y) => {
    const [r, g] = [hypot(x - O[0], y - O[1]), atan2(y - O[1], x - O[0])];
    if (r < 20 || r > 147 - 16 * nhieu(g * 6 + 20, 3, 1613) || abs(g) > 1.03 - 0.12 * nhieu(r * 0.07, 5, 1615)) return null; // prettier-ignore
    const v = nhieu(g * 12 + 30, r * 0.03, 1617);
    return v > 0.6 ? [CAT[0], 110] : v < 0.4 ? [CAT[3], 110] : [CAT[2], 50];
  });
  // hố nện: miệng nứt toè, mép hất cát
  for (const [i, q] of CU.entries()) {
    const s = T - q.luc;
    if (s < 0) continue;
    const [x, y] = doi(...O, q.g, q.r);
    for (let j = 0; j < 8; j++) {
      const g = (TAU * j) / 8 + lech(j, 1619 + i) * 0.3;
      const L = (17 + bam(j, 1621 + i) * 13) * [0.85, 1, 1, 1][s];
      net(m, cong([x, y], doi(x, y, g + 0.3, L * 0.5), doi(x, y, g, L), undefined, 8), (t) => 3.4 * (1 - t) + 0.5, [[0, CAT[3], 235]]); // prettier-ignore
    }
    if (s < 2)
      for (let j = 0; j < 11; j++) {
        const g = (TAU * j) / 11 + lech(j, 1623 + i) * 0.25;
        const r = 20 + s * 9 + bam(j, 1625 + i) * 7;
        kim(m, ...doi(x, y, g, r), g, 9 + bam(j, 1627) * 5, 1.4, 255);
      }
  }
  if (T >= 2)
    for (const [i, q] of CU.entries()) {
      const [x, y] = doi(...O, q.g, q.r - 8);
      suong(m, x, y - T * 3, 25 + T * 3, 15 + T, [CAT[0], CAT[1]], [120, 70][T - 2], 1639 + i);
    }
  // cánh tay: cú đang nện thì đậm, cú vừa xong rút về chỉ còn bóng
  for (const q of CU) {
    const s = T - q.luc;
    if (s < 0 || s > 1) continue;
    const ds = canhTay(O, q, s ? 0.6 : 1);
    const o = new Man(m.w, m.h);
    tayGai(o, ds, (t) => q.w * (0.62 + 0.38 * t), 255, 1629 + q.r);
    hoa(o, ...doi(...ds.at(-1), q.g, 4), q.w + 4, 1, q.g);
    dan(m, o, () => (s ? 0.5 : 1));
  }
  // cánh hoa và giọt độc tím văng theo đường ném
  for (let i = 0; i < 30; i++) {
    const q = CU[i % 4];
    const t = (T - q.luc + 0.7) / (2.6 + bam(i, 1631) * 1.6);
    if (t < 0 || t > 1) continue;
    const g = (TAU * i) / 30 + lech(i, 1633);
    const [x, y] = nem(...doi(...O, q.g, q.r), g, 16 + bam(i, 1635) * 26, 20, t);
    if (i % 3) canh(m, x, y, 3 + bam(i, 1637) * 2.4, i + T, 255);
    else dom(m, x, y, 2, TIM[1], TIM[3], 255);
  }
  nhat(gomMau(m, BANG, 40), () => mo);
  if (T >= 2) xuyen(m, 150);
  return xenNon(m, O, 148, PI / 3);
}

// ---------------------------------------------------------------- CT-154 Độc Hoa Phấn Vụ (vùng r 85, 6 giây; khung 3-6 lặp)
const BONG = [
  { x: -38, y: -34, R: 21 },
  { x: 22, y: -53, R: 14 },
  { x: 47, y: -8, R: 24 },
  { x: -61, y: 13, R: 13 },
  { x: -36, y: 46, R: 23 },
  { x: 35, y: 48, R: 17 },
  { x: 2, y: -11, R: 11 },
].sort((a, b) => a.y - b.y);
/** Dây gai bò ngoằn ngoèo từ bông này sang bông khác, không có gốc chung. */
const DAY = [[-61, 13, -38, -34, 16], [-38, -34, 22, -53, -18], [22, -53, 47, -8, 15], [2, -11, 47, -8, -14], [-61, 13, -36, 46, -15], [-36, 46, 35, 48, 17], [35, 48, 47, -8, -19], [-36, 46, 2, -11, 13]]; // prettier-ignore
/** Vẽ dây tới tỉ lệ `dai` (0..1). */
function dayGai(m, c, dai, mo) {
  for (const [i, [a, b, u, v, e]] of DAY.entries()) {
    const L = hypot(u - a, v - b);
    const [nx, ny] = [(-(v - b) / L) * e, ((u - a) / L) * e];
    const ds = cong([c + a, c + b], [c + a + (u - a) * 0.35 + nx * 1.5, c + b + (v - b) * 0.35 + ny * 1.5], [c + a + (u - a) * 0.65 - nx, c + b + (v - b) * 0.65 - ny], [c + u, c + v], 24).slice(0, floor(24 * dai) + 1); // prettier-ignore
    net(m, ds, () => 2.5, [[0, THAN[4], 235]], mo);
    net(m, ds, () => 1.5, [[0.5, THAN[0], 255], [0, THAN[2], 255]], mo); // prettier-ignore
    for (let j = 4; j < ds.length - 1; j += 4) kim(m, ...doi(...ds[j], j * 1.7 + i, 6), j * 1.7 + i, 6, 0.9, 255 * mo); // prettier-ignore
  }
}
function phanVu(k) {
  const m = new Man(174, 174);
  const c = 87;
  const T = k - 2;
  const p = du(k - 3, 4) / 4; // pha vòng lặp
  if (T < 0) {
    // vận: rễ gai bò ra dưới cát, nụ hoa đội đất
    dayGai(m, c, [0.45, 1][k], 0.9);
    for (const [i, q] of BONG.entries()) hoa(m, c + q.x, c + q.y, q.R * [0.25, 0.45][k], 0.1, i);
    return xenTron(gomMau(m, BANG, 40), [c, c], 84);
  }
  const mo = T === 5 ? 0.4 : 1;
  const R = T === 0 ? 74 : 84;
  // mây phấn tím hồng cuộn quanh tâm: hai lớp nhiễu đi vòng tròn nên nối kín sau bốn khung
  const [lx, ly] = [cos(p * TAU) * 0.5, sin(p * TAU) * 0.5];
  m.to((x, y) => {
    const [dx, dy] = [x - c, y - c];
    const r = hypot(dx, dy);
    const g = atan2(dy, dx);
    const mep = R - 13 * nhieu(cos(g) * 3 + 9 + lx * 0.5, sin(g) * 3 + 9 + ly * 0.5, 1641);
    if (r > mep) return null;
    const n = nhieu(x * 0.05 + lx, y * 0.07 + ly, 1643) * 0.65 + nhieu(x * 0.13 - ly, y * 0.17 + lx, 1645) * 0.35; // prettier-ignore
    const e = (mep - r) / R;
    if (e < 0.025) return [TIM[2], 150];
    if (n > 0.66) return [HOA[1], 112];
    if (n > 0.54) return [TIM[1], 105];
    if (n > 0.4) return [TIM[2], 112];
    return [TIM[3], e < 0.12 ? 125 : 112];
  });
  dayGai(m, c, 1, 1);
  // bông nở phun phấn: từng bông phập phồng lệch nhịp
  for (const [i, q] of BONG.entries()) {
    const tho = sin(p * TAU + i * 1.9);
    hoa(m, c + q.x, c + q.y, q.R * (T === 0 ? 0.85 : 0.96 + tho * 0.07), T === 0 ? 0.6 : 0.92 + tho * 0.08, i * 0.7, 255); // prettier-ignore
    for (let j = 0; j < 5; j++) {
      const t = du(p + j / 5 + i * 0.13, 1);
      const [u, v] = [c + q.x + sin(t * 5 + j + i) * (3 + t * 8), c + q.y - 5 - t * 24];
      if (T > 0) dom(m, u, v, t < 0.5 ? 2 : 1, j % 2 ? NHUY[0] : HOA[1], j % 2 ? NHUY[2] : HOA[3], 255 * (1 - t * 0.5)); // prettier-ignore
    }
  }
  // lúc nổ: bảy bông bung cùng lúc, phấn vàng bắn thành chùm
  if (T === 0)
    for (let i = 0; i < 54; i++) {
      const q = BONG[i % 7];
      const g = i * 2.4;
      const [x, y] = doi(c + q.x, c + q.y, g, q.R + 2 + bam(i, 1647) * 12);
      net(m, [doi(x, y, g, -6), [x, y]], (t) => 0.3 + t, [[0, i % 3 ? NHUY[0] : HOA[0], 255]]);
    }
  nhat(gomMau(m, BANG, 30), () => mo);
  return xenTron(m, [c, c], 84.5);
}

// ---------------------------------------------------------------- CT-155 Vạn Châm Độc Hoa (vành 60-220, vẽ nửa cỡ)
/** Bảy chùm kim, mỗi chùm quạt ra một hướng, chùm dày chùm thưa. */
const CHAM = Array.from({ length: 63 }, (_, i) => {
  const b = i % 7;
  const g = (TAU * b) / 7 + lech(b, 1651) * 0.16 + lech(i, 1653) * 0.47;
  const h = 7 + bam(i, 1659) * 6;
  // kim phía trên cắm lùi vào để đuôi kim (và bông hoa) không chạm mép vòng
  const r = min(50 + 57 * bam(i, 1655) ** 0.7, 107 + min(0, sin(g)) * h * 1.3 - (i % 5 ? 0 : 7));
  return { i, b, g, r, L: 12 + bam(i, 1657) * 9, h }; // prettier-ignore
}).sort((a, b) => sin(a.g) * a.r - sin(b.g) * b.r);
function vanCham(k) {
  const m = new Man(222, 222);
  const c = 111;
  const T = k - 2;
  if (T < 0) {
    // vận: gai dựng tua tủa quanh thân, chùm nào sắp bắn thì rung dài ra
    for (const q of CHAM) kim(m, ...doi(c, c, q.g, 46 + k * 9 + (q.i % 4) * 3), q.g, 11 + k * 4, 1.1, 235); // prettier-ignore
    return boTam(xenTron(gomMau(m, BANG, 40), [c, c], 109), c);
  }
  const mo = [1, 1, 0.85, 0.4][T];
  // luồng độc tím theo từng chùm: vệt quạt trên cát, tan dần
  m.to((x, y) => {
    const [r, g] = [hypot(x - c, y - c), atan2(y - c, x - c)];
    const n = nhieu(cos(g) * 5 + 9, sin(g) * 5 + 9, 1661);
    if (r < 33 || r > [84, 108, 108, 104][T] - 15 * n) return null;
    const v = nhieu(cos(g) * 15 + 30, sin(g) * 15 + r * 0.035 + 30, 1663);
    return v > 0.68 ? [HOA[3], 112 * mo] : v > 0.57 ? [TIM[2], 105 * mo] : v < 0.36 ? [CAT[3], 100 * mo] : null; // prettier-ignore
  });
  for (const q of CHAM) {
    const nhanh = T === 0 ? (q.i % 3 === 0 ? 1 : 0.62 + bam(q.i, 1665) * 0.25) : 1;
    const r = 34 + (q.r - 34) * nhanh;
    const [x, y] = doi(c, c, q.g, r);
    if (T === 0) {
      // đang bay: đuôi hồng dài, mũi trắng
      net(m, [doi(x, y, q.g, -q.L * 1.9), [x, y]], (t) => 2.3 * sin(PI * t * 0.7), [[0.5, HOA[1], 245], [0, HOA[3], 200]]); // prettier-ignore
      kim(m, x, y, q.g, q.L * 1.25, 2);
      continue;
    }
    // găm nghiêng xuống cát: chân ở (x, y), đuôi chổng về phía trùm, có bóng
    const d = [x - cos(q.g) * q.h * 0.9, y - sin(q.g) * q.h * 0.35 - q.h * (T === 1 ? 1 : 0.9)];
    net(
      m,
      [
        [x, y],
        [x + 5, y + 2],
      ],
      () => 0.8,
      [[0, CAT[3], 190]],
      mo,
    );
    net(
      m,
      [d, [x, y]],
      (t) => 0.9 + 1.5 * sin(PI * (0.15 + t * 0.6)) * (1 - t * 0.5),
      [[0, THAN[4], 245]],
      mo,
    );
    net(
      m,
      [d, [x, y]],
      (t) => 0.2 + 1.35 * sin(PI * (0.15 + t * 0.6)) * (1 - t * 0.6),
      [
        [0.3, GAI[0], 255],
        [0, GAI[1], 255],
      ],
      mo,
    );
    if (T === 1 && q.i % 2) for (const s of [-1, 1]) net(m, [[x, y], [x + s * 5, y - 4]], (t) => 1.2 - t, [[0, CAT[0], 255]]); // prettier-ignore
    // kim nào ngấm độc thì đuôi trổ hoa
    if (T >= 1 && q.i % 5 === 0) hoa(m, ...d, [0, 6, 9, 9][T], [0, 0.55, 1, 0.9][T], q.i, 255 * mo); // prettier-ignore
  }
  if (T >= 1 && T < 3)
    for (let i = 0; i < 26; i++) {
      const [x, y] = doi(c, c, (TAU * i) / 26 + lech(i, 1667) * 0.2, 46 + bam(i, 1669) * 52);
      canh(m, x, y - 4 + T * 2, 2 + bam(i, 1671) * 1.6, i + T * 0.8, 255 * mo);
    }
  gomMau(m, BANG, 40);
  if (T >= 2) xuyen(m, 150);
  return boTam(xenTron(m, [c, c], 109.5), c);
}
/** Khoét lòng vành: đứng sát trùm (r < 60) không trúng. */
function boTam(m, c) {
  for (let y = 0; y < m.h; y++)
    for (let x = 0; x < m.w; x++)
      if (hypot(x + 0.5 - c, y + 0.5 - c) < 30.5) m.data[(y * m.w + x) * 4 + 3] = 0;
  return m;
}

// ---------------------------------------------------------------- CT-156 Tích Thuỷ Hồi Sinh (hồi máu quanh thân, khung 2-5 lặp)
function tichThuy(k) {
  const m = new Man(118, 118);
  const c = 59;
  const p = du(k - 2, 4) / 4;
  const mo = [0.8, 1, 1, 1, 1, 1, 0.65, 0.25][k];
  const len = [0.25, 0.65, 1, 1, 1, 1, 1, 1][k]; // dải nước dâng tới đâu
  const day = 99;
  // rễ bò trên cát, hạt nước chạy ngược rễ về gốc
  for (let i = 0; i < 9; i++) {
    const g = (TAU * i) / 9 + lech(i, 1681) * 0.2;
    const r = 44 + bam(i, 1683) * 9;
    const D = (t, e) => [c + cos(g + e) * r * t, day + sin(g + e) * r * t * 0.3];
    const ds = cong(D(0.25, 0), D(0.65, 0.35), D(1, 0), undefined, 20);
    net(m, ds, (t) => 2.9 * (1 - t) + 0.9, [[0, THAN[4], 245]]);
    net(m, ds, (t) => 1.8 * (1 - t) + 0.3, [[0, THAN[1], 250]]);
    for (let j = 0; j < 2; j++) {
      const [x, y] = ds[floor((1 - du(p + j / 2 + i * 0.3, 1)) * 20)];
      dom(m, x - 1, y - 2, 2, NUOC[0], NUOC[3], 255);
    }
  }
  // hai dải nước xoắn quanh thân: nửa sau mờ, nửa trước đậm, sóng chạy lên
  const dai = (pha, truoc) => {
    const o = new Man(118, 118);
    for (let q = 0; q < 480 * len; q++) {
      const t = q / 480;
      const g = t * TAU * 1.5 + pha + (p * TAU) / 2;
      if (sin(g) > 0 !== truoc) continue;
      const r = 46 - 13 * t;
      const [x, y] = [c + cos(g) * r, day - 6 - t * 76 + sin(g) * 9];
      const w =
        (4.6 - 2.4 * t) *
        (0.2 + 0.8 * abs(sin(g))) *
        kep((len - t) * 9) *
        kep(t * 12) *
        (1 + 0.16 * sin(t * 24 - p * TAU));
      for (let j = floor(-w); j <= w; j++) {
        const e = j / w;
        o.phu(x, y + j, e < -0.62 ? NUOC[0] : e < -0.1 ? NUOC[1] : e < 0.55 ? NUOC[2] : NUOC[3]);
      }
    }
    dan(m, o, () => (truoc ? 1 : 0.5));
  };
  for (const s of [0, PI]) dai(s, false);
  for (const s of [0, PI]) dai(s, true);
  // giọt nước đọng trên cao rồi nhỏ xuống
  if (k >= 1)
    for (let i = 0; i < 8; i++) {
      const t = du(p + bam(i, 1685), 1);
      const [x, y] = [c - 46 + i * 13.2 + lech(i, 1687) * 3, 9 + bam(i, 1689) * 10 + t * t * 42];
      net(m, [[x, y - 6], [x, y]], (u) => 0.4 + 2.1 * u * u, [[0.45, NUOC[1], 255], [0, NUOC[3], 250]], 1 - t * 0.4); // prettier-ignore
      m.phu(x - 1, y - 1, NUOC[0], 255);
    }
  // chỗ nào nước tới thì trổ hoa mới
  for (const [i, [x, y, R]] of [
    [15, 90, 11],
    [102, 91, 12],
    [34, 104, 10],
    [83, 105, 11],
  ].entries()) {
    const no = [0, 0.25, 0.7, 0.85, 1, 0.85, 0.8, 0.6][k];
    if (k) hoa(m, x, y, R, kep(no - (i % 2) * 0.12), i, 255);
  }
  return nhat(gomMau(m, [...BANG, ...NUOC], 40), () => mo);
}

const DH = "doc_hoa_tien_chuong";
const TEN = "Độc Hoa Tiên Chưởng";
const van = { van: 2 };
export const CT_DOC_HOA = {
  "CT-153": the(DH, "tien_chuong", 154, 262, 6, [3, 131], loanKich, `${TEN}: Tiên Chưởng Loạn Kích (cone)`, "bốn cánh tay xương rồng đầu đội hoa nện hai đợt, đất nứt toè, gai và cánh hoa văng", van), // prettier-ignore
  "CT-154": the(DH, "doc_phan", 174, 174, 8, [87, 87], phanVu, `${TEN}: Độc Hoa Phấn Vụ (pool)`, "rễ gai bò ra, bảy bông hoa trổ trên cát phun phấn vàng, mây độc tím hồng cuộn quanh", { van: 2, pha: { lap: [3, 6] } }), // prettier-ignore
  "CT-155": the(DH, "van_cham", 222, 222, 6, [111, 111], vanCham, `${TEN}: Vạn Châm Độc Hoa (ring)`, "bảy chùm kim gai đuôi hồng bắn ra, găm nghiêng xuống cát rồi trổ hoa ở đuôi (vẽ nửa cỡ)", { van: 2, ti_le: 2 }), // prettier-ignore
  "CT-156": the(DH, "tich_thuy", 118, 118, 8, [59, 62], tichThuy, `${TEN}: Tích Thuỷ Hồi Sinh (heal)`, "rễ hút hạt nước về gốc, hai dải nước xoắn dâng quanh thân, giọt nước nhỏ xuống, hoa mới trổ", { pha: { lap: [2, 5] } }), // prettier-ignore
};
