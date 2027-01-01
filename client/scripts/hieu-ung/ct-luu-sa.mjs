// Hiệu ứng CHIÊU TRÙM Mê Hạt Hoang, lô 2 (#3683): ba chiêu của Lưu Sa Nghĩ Sư, kiến sư tử sống dưới cát (hàm liềm nâu đỏ, độc hổ phách).
// Vẽ theo chuẩn mục 139.3: vận -> nổ -> dư chấn. Cát vẽ trên nền cát nên mọi khối đều có gờ sáng và chân tối. `id` + `shape` theo bảng ở #3746.
import { Man, bam, cong, dan, doi, mang, net, nhieu } from "./but.mjs";
import { the, xenNon, xenTron } from "./ct-but.mjs";
import { dom, gomMau, lech, nem, suong, xuyen } from "./ct-chuan-139.mjs";

const { PI, abs, atan2, cos, hypot, max, min, sin } = Math;
const TAU = PI * 2;
const CAT = [0xfff0c4, 0xecca88, 0xb88850, 0x7c5230, 0x442a1c];
const HAM = [0xf0a068, 0xb45c34, 0x7c3422, 0x481c18, 0x200e10];
const HP = [0xfff6b0, 0xffc838, 0xd08414];
/** Màu trung gian của cát: lớp bụi chồng nhau không bị kéo sang cam của hàm hay vàng của độc. */
const BANG = [...CAT, 0xf6dda8, 0xd8aa6c, 0x9a6d40, 0xe0b880, 0xc89c60, ...HAM, ...HP];
/** Góc lệch nhỏ nhất giữa hai hướng. */
const goc = (g) => atan2(sin(g), cos(g));

/** Chùm cát phụt lên: chân (x, y), cao `h`, xoè `w`, ngả `n` px; nhiều tia cong như vòi nước, gốc quyện thành khối, ngọn tách thành hạt. `ro` 0..1 = rã dần. */
function cotCat(m, x, y, h, w, n, hat, ro = 0, a = 255) {
  const TIA = Array.from({ length: 7 }, (_, i) => {
    const q = (i - 3) / 3 + lech(i, 1301 + hat) * 0.14;
    const cao = h * (1 - 0.42 * q * q) * (0.82 + bam(i, 1303 + hat) * 0.26);
    return { q, ds: cong([x + q * w * 0.28, y + 1 - abs(q)], [x + q * w * 0.45 + n * 0.3, y - cao * 0.75], [x + q * w * 1.5 + n, y - cao * (1.02 - 0.22 * abs(q))], undefined, 16) };
  }).sort((u, v) => abs(v.q) - abs(u.q)); // prettier-ignore
  const day = w * (0.3 - 0.12 * ro);
  const be = (t) => day * (1 - t) ** 0.8 + 0.5;
  const o = new Man(m.w, m.h);
  for (const { ds } of TIA) net(o, ds, (t) => be(t) + 0.9, [[0, CAT[3], a]]);
  for (const { q, ds } of TIA) {
    const C = q < -0.35 ? [CAT[0], CAT[1]] : q < 0.4 ? [CAT[0], CAT[2]] : [CAT[1], CAT[3]];
    net(o, ds, be, [[0.5, C[0], a], [0, C[1], a]]); // prettier-ignore
  }
  // càng lên cao càng vỡ thành hạt, không còn là cọng liền
  dan(m, o, (u, v) => {
    const t = (y - v) / h;
    const r = bam(u >> 1, v >> 1, 1309 + hat) * 0.5 + nhieu(u * 0.3, v * 0.22, 1311 + hat) * 0.5;
    return r > t * 0.72 - 0.06 + ro * 0.3 ? 1 : 0;
  });
  for (let i = 0; i < 16; i++) {
    const { ds } = TIA[i % 7];
    const [u, v] = ds.at(-1);
    dom(m, u + lech(i, 1305 + hat) * (3 + 5 * ro), v + lech(i, 1307 + hat) * 4 + ro * 8, i % 3 ? 1 : 2, CAT[i % 2], CAT[3], a); // prettier-ignore
  }
  suong(m, x, y - 1, w * 0.95, w * 0.42, [CAT[0], CAT[1]], a * 0.95, 1313 + hat); // bụi cuộn che chân
}
/** Viên sỏi / cục cát vón có mặt sáng, mặt tối. */
const soi = (m, x, y, R, q, a = 255) =>
  mang(m, [0, 1, 2, 3, 4].map((j) => [...doi(x, y, j * 1.256 + q, R * (0.75 + bam(j, 1305 + (R * 9) | 0) * 0.5)), 1]), (u, v) => (v - y < (x - u) * 0.5 ? CAT[1] : CAT[3]), CAT[4], a, 1); // prettier-ignore

// ---------------------------------------------------------------- CT-146 Cuồng Sa Mê Nhãn (nón r 150, 120 độ)
const LUOI = [
  { g: -0.72, r: 138, a: 0.27, d: 46 },
  { g: -0.18, r: 146, a: 0.31, d: 58 },
  { g: 0.42, r: 141, a: 0.29, d: 50 },
  { g: 0.86, r: 124, a: 0.17, d: 36 },
  { g: -0.46, r: 92, a: 0.24, d: 34 },
  { g: 0.14, r: 88, a: 0.26, d: 36 },
  { g: 0.66, r: 84, a: 0.22, d: 30 },
];
/** Lưỡi cát cong như đầu sóng: mép trước sắc sáng, sau lưng kéo vệt hạt mịn. */
function luoiCat(m, O, q, r, mo, i, T) {
  m.to((x, y) => {
    const R = hypot(x - O[0], y - O[1]);
    const e = goc(atan2(y - O[1], x - O[0]) - q.g) / q.a;
    if (abs(e) > 1) return null;
    const mep = r - 17 * e * e - 7 * sin(e * 4 + i) * 0.5; // đầu sóng vồng ra, hai cánh lượn về sau
    const d = mep - R;
    const day = q.d * (1 - e * e) ** 0.7;
    // bóng đổ trước mép sóng: cát trên nền cát vẫn tách lớp
    if (d < 0 && d > -6 * (1 - e * e)) return [CAT[4], 150 * mo];
    if (d < 0 || d > day) return null;
    if (d < 1.4) return [CAT[4], 255 * mo];
    const van = nhieu(e * 9 + 20, R * 0.05 + T, 1311 + i);
    const p = d / day;
    if (p < 0.16) return [CAT[0], 255 * mo];
    if (p < 0.34) return [van > 0.5 ? CAT[1] : CAT[0], 250 * mo];
    if (van < p * 0.8 - 0.12) return null;
    return [p < 0.52 ? CAT[2] : van > 0.66 ? CAT[1] : CAT[3], (p < 0.6 ? 235 : 185) * mo];
  });
}
function hatSa(k) {
  const m = new Man(154, 262);
  const O = [3, 131];
  const T = k - 2;
  if (T < 0) {
    // vận: cát bị hai chân trước cào ngược về, dồn thành ụ trước mũi
    for (let i = 0; i < 13; i++) {
      const g = -0.95 + i * 0.158 + lech(i, 1313) * 0.06;
      const r = 118 - k * 34 - bam(i, 1315) * 30;
      net(m, [doi(...O, g, r), doi(...O, g * 0.94, r - 13), doi(...O, g * 0.85, r - 27)], (t) => 0.4 + 2 * t, [[0.45, CAT[0], 240], [0, CAT[3], 220]]); // prettier-ignore
    }
    for (let i = 0; i < 4 + k * 3; i++) {
      const g = -0.6 + bam(i, 1317) * 1.2;
      cotCat(m, ...doi(...O, g, 30 + bam(i, 1319) * 10), 9 + k * 8, 5 + k * 2, 3, i, 0.1, 235); // prettier-ignore
    }
    return xenNon(gomMau(m, BANG, 40), O, 148, PI / 3);
  }
  const mo = [1, 1, 0.7, 0.36][T];
  // mặt cát bị quét thành luống theo gió
  m.to((x, y) => {
    const [r, g] = [hypot(x - O[0], y - O[1]), atan2(y - O[1], x - O[0])];
    if (r < 22 || r > 146 - 12 * nhieu(g * 7 + 20, 3, 1321) || abs(g) > 1.03 - 0.1 * nhieu(r * 0.08, 5, 1323)) return null; // prettier-ignore
    const v = nhieu(g * 15 + 30, r * 0.022, 1325);
    const mon = 0.2 * (r / 146) ** 4; // luống tan dần về phía xa
    return v > 0.62 + mon ? [CAT[0], 110 * mo] : v < 0.38 - mon ? [CAT[3], 105 * mo] : null;
  });
  // lưỡi cát cuộn lao ra, hàng sau nối hàng trước
  for (const [i, q] of LUOI.entries()) {
    const sau = q.r < 100;
    const r = q.r + (sau ? [0, 32, 48, 54][T] : [-6, 0, 1, 1][T]);
    if (T < 3) luoiCat(m, O, q, min(147, r), [1, sau ? 1 : 0.75, 0.55][T], i, T);
  }
  // sỏi và hạt cát găm vào mắt: vệt bay thẳng
  if (T < 3)
    for (let i = 0; i < 26; i++) {
      const g = -0.97 + bam(i, 1331) * 1.94;
      const r = 40 + bam(i, 1333) * 74 + T * 15;
      const [x, y] = doi(...O, g, r);
      if (i % 3)
        net(m, [doi(...O, g, r - 13), [x, y]], (t) => 0.3 + 1.4 * t, [[0.4, i % 2 ? HP[0] : CAT[0], 255], [0, CAT[4], 220]], mo); // prettier-ignore
      else soi(m, x, y, 2.6 + bam(i, 1335) * 2.4, i + T, 255 * mo);
    }
  if (T >= 1)
    for (let i = 0; i < 9; i++) {
      const [x, y] = doi(...O, -0.86 + i * 0.215, 66 + bam(i, 1337) * 56);
      suong(m, x, y - T * 4, 19 + T * 5, 11 + T, [CAT[0], CAT[1]], [0, 130, 130, 80][T], 1339 + i);
    }
  gomMau(m, BANG, 40);
  if (T >= 2) xuyen(m, 150);
  return xenNon(m, O, 148, PI / 3);
}

// ---------------------------------------------------------------- CT-147 Độn Sa Phục Kích (chỗ đáp r 90)
/** Hàm liềm trồi từ cát: chân (x, y), cao `h`, `s` = phía (-1 trái, 1 phải), `khep` 0..1 cụp vào giữa. */
function hamLiem(m, x, y, h, s, khep) {
  const P = (u, v) => [x + s * u * h, y - v * h];
  const v0 = khep * 0.42;
  const ds = cong(P(0.02, 0), P(0.42 - v0 * 0.2, 0.34), P(0.34 - v0, 0.86), P(-0.14 - v0, 1), 26);
  for (const [i, t] of [0.42, 0.56, 0.7, 0.82].entries()) {
    const [a, b] = [ds[Math.floor(t * 26)], ds[Math.floor(t * 26) + 1]];
    const g = atan2(b[1] - a[1], b[0] - a[0]) - s * 1.35;
    const L = h * (0.23 - i * 0.03);
    net(m, [a, doi(...a, g, L)], (q) => 3.4 * (1 - q) + 1.1, [[0, HAM[4], 255]]);
    net(m, [a, doi(...a, g, L - 1)], (q) => 2.3 * (1 - q) + 0.3, [[0, CAT[i % 2], 255]]);
  }
  const be = (t) => h * (0.125 - 0.1 * t ** 1.6);
  net(m, ds, (t) => be(t) + 1.5, [[0, HAM[4], 255]]);
  net(m, ds, be, [[0, HAM[2], 255]]);
  net(m, ds.map(([u, v]) => [u - 1.3, v - 0.8]), (t) => be(t) * 0.72, [[0.3, HAM[1], 255]]); // prettier-ignore
  net(m, ds.map(([u, v]) => [u - 2, v - 1.6]), (t) => be(t) * 0.34, [[0.2, HAM[0], 255]]); // prettier-ignore
  const [u, v] = ds.at(-1);
  dom(m, u - 1, v, 3, HP[1], HP[2]); // giọt độc ở mũi
  return [u, v];
}
const COT = [[-2.72, 64, 38, 11], [-1.95, 62, 30, 10], [-1.2, 64, 34, 11], [-0.38, 66, 42, 12], [0.42, 64, 52, 14], [1.2, 60, 62, 15], [2.02, 62, 56, 15], [2.72, 64, 46, 12]].map(([g, r, h, w], i) => ({ i, g, h, w, x: cos(g) * r, y: sin(g) * r + 10 })).sort((a, b) => a.y - b.y); // prettier-ignore
function donSa(k) {
  const m = new Man(184, 184);
  const c = 92;
  const T = k - 2;
  if (T < 0) {
    // vận: cát gợn vòng, giữa đội lên thành ụ nứt, vệt đào chạy tới
    for (let j = 0; j < 2 + k; j++) {
      const R = 26 + j * 19 + k * 4;
      m.to((x, y) => {
        const g = atan2(y - c, x - c);
        const d = hypot(x - c, y - c) - R - 5 * (nhieu(cos(g) * 2 + 9, sin(g) * 2 + 9, 1341 + j) - 0.5) * 2; // prettier-ignore
        if (abs(d) > 2.6 || nhieu(cos(g) * 3 + 9, sin(g) * 3 + 9, 1343 + j) < 0.36) return null;
        return [d < 0 ? CAT[0] : CAT[3], j ? 115 : 200];
      });
    }
    const [rx, ry] = [[19, 29][k], [11, 18][k]];
    m.to((x, y) => {
      const d = hypot((x - c) / rx, (y - c) / ry);
      const n = nhieu(x * 0.13, y * 0.17, 1345);
      if (d > 0.9 + n * 0.25) return null;
      const s = (x - c) / rx + (y - c) / ry + (n - 0.5);
      return [
        d > 0.9 + n * 0.25 - 0.1 ? CAT[4] : s < -0.5 ? CAT[0] : s < 0.3 ? CAT[1] : CAT[2],
        240,
      ];
    });
    for (let i = 0; i < 5; i++) net(m, [[c, c - 3], doi(c, c - 3, i * 1.3 + 0.4, 9 + k * 7)], (t) => 1.7 * (1 - t) + 0.4, [[0, CAT[4], 240]]); // prettier-ignore
    return xenTron(gomMau(m, BANG, 40), [c, c], 88);
  }
  const mo = [1, 1, 0.8, 0.55, 0.28][T];
  // hố lở: lòng tối, vách bậc thang, bờ cát hất ra thành tia không đều
  const Rh = [44, 52, 50, 44, 38][T];
  m.to((x, y) => {
    const [dx, dy] = [x - c, y - c - 4];
    const g = atan2(dy, dx);
    const r = hypot(dx, dy * 1.12);
    const n = nhieu(cos(g) * 3 + 9, sin(g) * 3 + 9, 1351);
    const b = Rh * (0.86 + n * 0.28);
    if (r < b) {
      const q = r / b + (nhieu(x * 0.12, y * 0.12, 1353) - 0.5) * 0.16;
      const C = q > 0.93 ? CAT[0] : q > 0.8 ? CAT[2] : q > 0.55 ? CAT[3] : CAT[4];
      return [C, (q > 0.93 ? 235 : 118) * mo];
    }
    const tia = nhieu(g * 7 + 30, 3, 1355);
    if (r > b + 6 + 44 * tia ** 1.4 || hypot(dx, dy + 4) > 88) return null;
    const s = nhieu(g * 16 + 40, r * 0.04, 1357);
    return s > 0.58 ? [CAT[0], 115 * mo] : s < 0.4 ? [CAT[3], 110 * mo] : [CAT[2], 70 * mo];
  });
  const cot = (q) => {
    if (T > 2) return;
    const san = (q.y + c) - (c - Math.sqrt(max(0, 87 ** 2 - (abs(q.x) + q.w + 4) ** 2))); // trần trong vòng
    const h = min(q.h * [0.78, 1.12, 0.66][T], san - 4);
    cotCat(m, c + q.x, c + q.y, h, q.w * [0.9, 1.1, 1.3][T], cos(q.g) * 8, q.i, [0, 0.12, 0.5][T]);
  }; // prettier-ignore
  for (const q of COT) if (q.y < 14) cot(q);
  // đôi hàm liềm bập lên hai bên chỗ trồi
  if (T < 3)
    for (const s of [-1, 1])
      hamLiem(m, c + s * 34, c + [22, 20, 34][T], [58, 66, 46][T] * (s > 0 ? 1.06 : 1), s, [0, 1, 0.9][T]); // prettier-ignore
  for (const q of COT) if (q.y >= 14) cot(q);
  // cục cát vón văng theo đường ném
  for (let i = 0; i < 24; i++) {
    const t = (T + 0.6) / (3 + bam(i, 1361) * 2);
    if (t > 1) continue;
    const g = (TAU * i) / 24 + lech(i, 1363) * 0.2;
    const [x, y] = nem(c + cos(g) * 24, c + sin(g) * 18, g, 34 + bam(i, 1365) * 24, 26, t);
    soi(m, x, y, (2.2 + bam(i, 1367) * 3) * (1 - t * 0.3), i + T, 255 * mo);
  }
  if (T >= 2)
    for (let i = 0; i < 7; i++) {
      const [x, y] = doi(c, c, i * 0.92 + 0.3, 42 + bam(i, 1369) * 22);
      suong(m, x, y - T * 4, 19 + T * 3, 10 + T, [CAT[0], CAT[1]], [130, 85, 48][T - 2], 1371 + i); // prettier-ignore
    }
  gomMau(m, BANG, 40);
  if (T >= 2) xuyen(m, 150);
  return xenTron(m, [c, c], 89.5);
}

// ---------------------------------------------------------------- CT-148 Lưu Sa Phễu (kéo r 220, nổ r 80, vẽ nửa cỡ)
function luuSa(k) {
  const m = new Man(222, 222);
  const c = 111;
  const T = k - 2;
  const quay = k * 0.62;
  const R = [84, 98, 109, 108, 104, 96][k];
  const sau = [0.35, 0.7, 1, 1, 0.7, 0.4][k];
  const mo = [0.8, 0.9, 1, 1, 0.72, 0.36][k];
  /** Cánh cát trôi xoắn ốc vào tâm: pha theo góc và log bán kính. */
  const SO = 5;
  m.to((x, y) => {
    const [dx, dy] = [x - c, y - c];
    const r = hypot(dx, dy);
    const g = atan2(dy, dx);
    if (r > R - 9 * nhieu(cos(g) * 4 + 9, sin(g) * 4 + 9, 1381)) return null;
    const n = nhieu(x * 0.06, y * 0.06, 1383) - 0.5;
    const pha = (g * SO) / TAU + Math.log(r + 7) * 1.75 + quay + n * 0.42;
    const f = pha - Math.floor(pha);
    const t = r / R; // 1 ở miệng, 0 ở đáy
    // vách phễu: phía dưới trái bắt sáng, phía trên phải chìm trong bóng
    const nghieng = (dy * 0.8 - dx * 0.5) / (r + 1);
    const mep = 0.07 + 0.05 * t;
    if (r < 9 * sau) return [CAT[4], 245 * mo];
    if (T >= -1 && f < mep) return [CAT[0], (T < 0 ? 200 : 245) * mo];
    if (f < mep * 2.1) return [nghieng > 0 ? CAT[1] : CAT[2], (T < 0 ? 105 : 215) * mo];
    if (f > 0.9) return [CAT[4], (T < 0 ? 110 : 215) * mo];
    if (T < 0) return f > 0.72 ? [CAT[3], 80] : null;
    const toi = nghieng * 0.5 + t * 0.7 + n;
    return [toi > 0.72 ? CAT[1] : toi > 0.4 ? CAT[2] : toi > 0.1 ? CAT[3] : CAT[4], 112 * mo];
  });
  // vật bị cuốn trôi: sỏi, mảnh xương, chân cây khô trượt theo cánh xoáy
  for (let i = 0; i < 20; i++) {
    const t = (bam(i, 1385) + k * 0.13) % 1;
    const r = (R - 8) * (1 - t * 0.82);
    const g = (TAU * i) / 20 + t * 2.3;
    const [x, y] = doi(c, c, g, r);
    const d = doi(c, c, g - 9 / r, r + 2.5);
    net(m, [d, [x, y]], (q) => 1.6 * q, [[0, CAT[0], 190]], mo);
    soi(m, x, y, 1.7 + bam(i, 1387) * 2.2, i + k, 255 * mo);
  }
  if (T === 0) for (const s of [-1, 1]) hamLiem(m, c + s * 11, c + 13, 27, s, 0);
  if (T === 1) {
    // đáy phễu nổ: cát phụt thành chùm, sóng vành vừa đúng tầm nổ
    m.to((x, y) => {
      const g = atan2(y - c, x - c);
      const d = hypot(x - c, y - c) - 36 + 5 * nhieu(cos(g) * 4 + 9, sin(g) * 4 + 9, 1391);
      return d > 2.6 || d < -5 ? null : [d > 1 ? CAT[4] : d > -2.4 ? CAT[0] : CAT[1], 250];
    });
    for (const [x, y, h, w, n] of [[-15, 2, 36, 7, -13], [14, 0, 40, 7, 12], [-1, -3, 54, 9, 2], [-21, 14, 24, 6, -12], [20, 15, 26, 6, 13], [2, 18, 30, 8, -3]]) cotCat(m, c + x, c + y, h, w, n, x + 40); // prettier-ignore
  }
  if (T >= 1)
    for (let i = 0; i < 16; i++) {
      const t = (T - 0.4) / (2.3 + bam(i, 1393));
      if (t > 1) continue;
      const g = (TAU * i) / 16 + lech(i, 1395) * 0.2;
      const [x, y] = nem(c, c, g, 14 + bam(i, 1397) * 24, 17, t);
      if (i % 4) soi(m, x, y, 1.6 + bam(i, 1399) * 1.8, i, 255 * mo);
      else dom(m, x, y, 2, HP[1], HP[2], 255 * mo);
    }
  if (T >= 2)
    for (let i = 0; i < 8; i++) {
      const [x, y] = doi(c, c, i * 0.8, 14 + bam(i, 1401) * 44);
      suong(m, x, y, 18, 10, [CAT[0], CAT[1]], [130, 70][T - 2], 1403 + i);
    }
  gomMau(m, BANG, 40);
  if (T >= 2) xuyen(m, 150);
  return xenTron(m, [c, c], 109.5);
}

const LS = "luu_sa_nghi_su";
const TEN = "Lưu Sa Nghĩ Sư";
const van = { van: 2 };
export const CT_LUU_SA = {
  "CT-146": the(LS, "hat_sa", 154, 262, 6, [3, 131], hatSa, `${TEN}: Cuồng Sa Mê Nhãn (cone)`, "cát bị cào dồn về rồi hất tung thành các lưỡi cát cong như đầu sóng, sỏi bay thành vệt, bụi mù", van), // prettier-ignore
  "CT-147": the(LS, "don_sa", 184, 184, 7, [92, 92], donSa, `${TEN}: Độn Sa Phục Kích (blink)`, "mặt cát gợn vòng rồi đội lên, hố cát vỡ tung, cột cát phụt quanh, đôi hàm liềm bập vào nhau", van), // prettier-ignore
  "CT-148": the(LS, "luu_sa", 222, 222, 6, [111, 111], luuSa, `${TEN}: Lưu Sa Phễu (pull)`, "phễu cát xoắn ốc sụt dần kéo sỏi đá trượt vào đáy, hàm liềm há chờ, rồi cát nổ phụt lên (vẽ nửa cỡ)", { ...van, ti_le: 2 }), // prettier-ignore
};
