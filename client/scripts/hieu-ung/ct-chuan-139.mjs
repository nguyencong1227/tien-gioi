// Chiêu TRÙM vẽ lại theo chuẩn mục 139.3 (QUYET_DINH_M3): ba nhịp (vận đòn -> nổ -> dư chấn rồi tan), hình LỆCH tự nhiên thay cho con dấu đối xứng, vật đứng thì dựng THẲNG
// trên đất, có lõi sáng, viền tối, mảnh văng theo đường rơi. Bốn mẫu: CT-02, CT-13, CT-89, CT-119 (phương án U, chờ người dùng xem). Hình không vượt vùng trúng của máy chủ.
// `van` = số khung VẬN đầu tờ: client cho chúng chạy trước lúc đòn nổ, khung số `van` rơi đúng lúc nổ.
import { Man, bam, dan, doi, em, gay, kep, mang, net, nhieu } from "./but.mjs";
import { xenNon, xenTron } from "./ct-but.mjs";

const { PI, abs, atan2, cos, floor, hypot, max, min, sin } = Math;
const TAU = PI * 2;
export const lech = (i, h) => bam(i, h) * 2 - 1;

/** Mảnh văng theo đường ném: từ (x, y) ra hướng `g` quãng `xa`, nhô cao `cao` ở giữa đường; `t` 0..1. */
export const nem = (x, y, g, xa, cao, t) => {
  const [a, b] = doi(x, y, g, xa * t);
  return [a, b - 4 * cao * t * (1 - t)];
};
/** Đốm vuông `r` px có viền tối dưới. */
export const dom = (m, x, y, r, c, v, a = 255) => {
  for (let j = 0; j < r; j++) for (let i = 0; i < r; i++) m.phu(x + i, y + j, c, a);
  for (let i = 0; i < r; i++) m.phu(x + i, y + r, v, a * 0.8);
};
/** Xoá bớt alpha theo `f(x, y)`. */
export const nhat = (m, f) => {
  for (let y = 0; y < m.h; y++)
    for (let x = 0; x < m.w; x++) {
      const i = (y * m.w + x) * 4 + 3;
      if (m.data[i]) m.data[i] *= kep(f(x + 0.5, y + 0.5));
    }
  return m;
};
/** Đưa mọi điểm về màu gần nhất trong bảng `C` và alpha về ít bậc: lớp trong suốt chồng nhau không đẻ ra hàng nghìn màu lẻ, hình phẳng nét, tệp nhẹ. */
export const gomMau = (m, C, mo = 50) => {
  for (let i = 0; i < m.data.length; i += 4) {
    const a = m.data[i + 3];
    if (!a) continue;
    let [gan, tot] = [Infinity, 0];
    for (const c of C) {
      const d = (m.data[i] - (c >> 16)) ** 2 + (m.data[i + 1] - ((c >> 8) & 255)) ** 2 + (m.data[i + 2] - (c & 255)) ** 2; // prettier-ignore
      if (d < gan) [gan, tot] = [d, c];
    }
    m.data[i] = tot >> 16;
    m.data[i + 1] = (tot >> 8) & 255;
    m.data[i + 2] = tot & 255;
    m.data[i + 3] = a > 230 ? 255 : max(14, Math.round(a / mo) * mo);
  }
  return m;
};
/** Trần alpha: lớp nào cũng nhìn xuyên được, không che người đứng trong vùng. */
export const xuyen = (m, a = 155) => {
  for (let p = 3; p < m.data.length; p += 4) m.data[p] = min(m.data[p], a);
  return m;
};
/** Khói / sương: cụm nhiễu dẹt, mép rách, bậc alpha cứng. */
export const suong = (m, x, y, rx, ry, C, a, hat) =>
  m.to((u, v) => {
    const d = hypot((u - x) / rx, (v - y) / ry);
    if (d > 1.1) return null;
    const n = nhieu(u * 0.16, v * 0.24, hat) * 0.75 + nhieu(u * 0.4, v * 0.5, hat + 7) * 0.25;
    const q = n + 0.42 - d;
    return q < 0.18 ? null : [q > 0.55 ? C[0] : C[1], a * (q > 0.36 ? 1 : 0.55)];
  });

// ---------------------------------------------------------------- CT-13 Đập đất băng giá (Thiên Hàn Vương, vòng r 100)
const BANG = [0xffffff, 0xc4f0ff, 0x6cc0ec, 0x2c74b8, 0x123a6c];
/** Gai băng dựng đứng, chân ở (x, y), cao `h`, rộng `w`, ngả `n` px: mặt trái sáng, mặt phải tối, sống trắng. */
export function gaiBang(m, x, y, h, w, n, vo = 0) {
  const P = [
    [x - w / 2, y - 1, 1],
    [x - w * 0.42 + n * 0.45, y - h * 0.55, 1],
    [x + n, y - h, 1],
    [x + w * 0.4 + n * 0.5, y - h * 0.5, 1],
    [x + w / 2, y, 1],
    [x, y + w * 0.22, 1],
  ];
  const song = (v) => x + n * kep((y - v) / h) + w * 0.04;
  mang(
    m,
    P,
    (u, v) => {
      if (vo && nhieu(u * 0.35, v * 0.35, 31) < vo) return null;
      const s = u - song(v);
      const cao = (y - v) / h;
      if (abs(s) < 0.7) return BANG[0];
      if (s < 0) return cao > 0.6 || s < -w * 0.3 ? BANG[0] : BANG[1];
      return s > w * 0.26 ? BANG[3] : BANG[2];
    },
    vo > 0.4 ? null : BANG[4],
  );
}
const GAI = Array.from({ length: 23 }, (_, i) => {
  // ba đợt lan ra, góc và xa lệch ngẫu nhiên nên không thành vành đều
  const vong = i < 4 ? 0 : i < 11 ? 1 : 2;
  const so = [4, 7, 12][vong];
  const j = i - [0, 4, 11][vong];
  const g = (TAU * (j + lech(i, 3) * 0.28)) / so + vong * 0.7;
  const r = [20, 50, 80][vong] + lech(i, 5) * [5, 9, 9][vong];
  const h = [30, 27, 25][vong] + bam(i, 9) * 15;
  return { vong, x: cos(g) * r, y: sin(g) * r + (sin(g) < 0 ? -sin(g) * r * 0.24 : 0), g, h, w: 9 + bam(i, 11) * 7, n: cos(g) * (5 + bam(i, 13) * 7) };
}).sort((a, b) => a.y - b.y); // prettier-ignore
const NUT = Array.from({ length: 9 }, (_, i) => {
  const g = (TAU * (i + lech(i, 21) * 0.34)) / 9;
  return { g, L: 76 + bam(i, 23) * 21, re: 0.35 + bam(i, 25) * 0.3, lr: (bam(i, 27) < 0.5 ? -1 : 1) * 0.6 };
}); // prettier-ignore
const DAT = [0xd8c8a0, 0x9c8458, 0x64502f, 0x33271a];
/** Mảng đất bị dội bật lên giữa các đường nứt: `g` hướng, `r` cách tâm, `R` cỡ, `n` độ nhấc. */
const MANG = NUT.flatMap((q, i) => {
  const g = q.g + TAU / 18 + lech(i, 31) * 0.1;
  return [0, 1].map((j) => ({ g: g + lech(i, 33 + j) * 0.12, r: [46, 76][j] + lech(i, 35 + j) * 5, R: [11, 14][j] + bam(i, 37 + j) * 4, n: 7 + bam(i, 39 + j) * 7, j, i })); // prettier-ignore
}).sort((a, b) => sin(a.g) * a.r - sin(b.g) * b.r);
/** Một mảng đất nghiêng: mép phía tâm hất cao `cao` px, lộ vách đất tối bên dưới, mặt trên bám sương. */
function mangDat(m, c, q, cao, a, T) {
  const P = Array.from({ length: 6 }, (_, i) => {
    const g = q.g + (TAU * (i + lech(q.i * 6 + i, 47) * 0.28)) / 6;
    const [x, y] = doi(c + cos(q.g) * q.r, c + sin(q.g) * q.r, g, q.R * (0.8 + bam(q.i * 6 + i, 49) * 0.35));
    return [x, y, cos(g - q.g)];
  }); // prettier-ignore
  const len = P.map(([x, y, h]) => [x, y - cao * (0.55 - h * 0.45), 1]);
  mang(m, P.map(([x, y]) => [x, y + 2, 1]), () => DAT[3], null, 170 * a); // prettier-ignore
  for (let i = 0; i < 6 && T < 5; i++) {
    const j = (i + 1) % 6;
    mang(m, [len[i], len[j], [P[j][0], P[j][1], 1], [P[i][0], P[i][1], 1]], i % 2 ? DAT[2] : DAT[3], null, 255 * a); // prettier-ignore
  }
  const [x0, y0] = len.reduce(([u, v], [x, y]) => [u + x / 6, v + y / 6], [0, 0]);
  mang(
    m,
    len,
    (x, y) => {
      const n = nhieu(x * 0.16, y * 0.16, 51 + q.i);
      const s = (y0 - y - (x - x0) * 0.5) / q.R;
      if (T > 3) return DAT[1];
      return n > 0.56 ? BANG[1] : s > 0.3 ? DAT[0] : s > -0.35 ? DAT[1] : DAT[2];
    },
    DAT[3],
    255 * a,
  );
}
function dapDat(k) {
  const m = new Man(204, 204);
  const c = 102;
  const T = k - 3; // 0 = lúc nổ
  if (T < 0) {
    // vận: sương lạnh xoáy tụ về chân trùm, đất rạn sáng dần
    const t = (k + 1) / 3;
    for (let i = 0; i < 9; i++) {
      const g = (TAU * i) / 9 + lech(i, 41) * 0.3 + t * 0.9;
      const r0 = 92 - t * 56 + lech(i, 43) * 9;
      const ds = Array.from({ length: 14 }, (_, q) => {
        const p = q / 13;
        return doi(c, c, g + p * 0.55, r0 * (1 - p * 0.42));
      });
      net(m, ds, (p) => 0.4 + p * 2.1, [[0.7, BANG[0], 255], [0.3, BANG[1], 230], [0, BANG[2], 150]]); // prettier-ignore
    }
    for (const n of NUT.slice(0, 3 + k * 3))
      net(m, gay([c, c], doi(c, c, n.g, 14 + t * 20), 4, 3, 50), () => 0.9, [[0, BANG[1], 230]]);
    suong(m, c, c + 3, 22 + t * 8, 13 + t * 4, [BANG[0], BANG[1]], 120 + t * 90, 5 + k);
    return xenTron(m, [c, c], 99);
  }
  // đất rạn gãy khúc, rẽ nhánh: dài dần rồi nhạt
  const dai = [0.8, 1, 1, 1, 1, 1, 1][T];
  const moNut = [1, 1, 1, 0.85, 0.6, 0.36, 0.16][T];
  const rong = [1.3, 1.5, 1.2, 1, 1, 0.9, 0.8][T];
  for (const [i, n] of NUT.entries()) {
    const ds = gay(doi(c, c, n.g, 5), doi(c, c, n.g, n.L * dai), 7, 5, 60 + i);
    net(m, ds, (t) => rong * (4.6 * (1 - t) + 1.3), [[0, BANG[4], 215]], moNut);
    if (T < 5) net(m, ds, (t) => rong * (2 * (1 - t) + 0.4), [[0.3, T < 3 ? BANG[0] : BANG[2], 255], [0, BANG[2], 220]], moNut); // prettier-ignore
    const a = ds[floor(n.re * 7) + 1];
    if (T > 0 && T < 5)
      net(m, gay(a, doi(a[0], a[1], n.g + n.lr, 24), 4, 3, 80 + i), (t) => 1.6 - t, [[0, BANG[3], 210]], moNut); // prettier-ignore
  }
  // lực dội: mảng đất giữa các đường nứt bật nghiêng lên, khựng, rồi sụp xuống
  for (const q of MANG) {
    const s = T - q.j;
    const cao = s < 0 ? 0 : [1.25, 1, 0.7, 0.4, 0.2, 0.1, 0][s];
    const a = T < 3 ? 1 : [0.5, 0.32, 0.18, 0.08][T - 3];
    if (s >= 0) mangDat(m, c, q, q.n * cao, a, T);
  }
  // sóng chấn động: vành sương rách, chỉ ba khung đầu
  if (T < 3) {
    const r = [56, 84, 95][T];
    m.to((x, y) => {
      const g = atan2(y - c, x - c);
      const d = hypot(x - c, y - c) - r - lech(floor(g * 9), 90) * 2.5;
      const n = nhieu(x * 0.14, y * 0.14, 33 + T);
      if (d > 5 || d < -[15, 12, 6][T] || n < 0.28 + T * 0.1 - d * 0.012) return null;
      return d > 1.5 ? [BANG[0], 235 - T * 50] : [BANG[1], 130 - T * 30];
    });
  }
  if (T === 0) {
    // lõi nổ: chớp nhọn lệch, không tròn đều
    const P = Array.from({ length: 16 }, (_, i) => [
      ...doi(c, c, (TAU * i) / 16, i % 2 ? 11 : 24 + bam(i, 71) * 16),
      1,
    ]);
    mang(m, P, (x, y) => (hypot(x - c, y - c) < 17 ? BANG[0] : BANG[1]), BANG[2]);
  }
  // gai mọc theo đợt, mọc quá đà một khung rồi vỡ từ trong ra
  for (const [i, q] of GAI.entries()) {
    const s = T - q.vong;
    const cao = s < 0 ? 0 : s === 0 ? 0.72 : s === 1 ? 1.08 : s === 2 ? 0.96 : 0;
    const [x, y] = [c + q.x, c + q.y];
    if (cao) {
      const h = min(q.h * cao, q.y + Math.sqrt(max(0, 97 ** 2 - (q.x + q.n) ** 2)));
      m.to((u, v) => (hypot((u - x) / (q.w * 0.95), (v - y) / 3.6) < 1 ? [BANG[4], 90] : null)); // bóng chân
      gaiBang(m, x, y, h, q.w, q.n, s === 2 ? 0.34 : 0);
      if (s === 0) for (const z of [-1, 1]) dom(m, x + z * q.w * 0.8, y - 3, 2, BANG[0], BANG[3]);
    } else if (s >= 3) {
      // gốc gai gãy + mảnh văng
      const a = [1, 0.7, 0.35, 0.12][min(3, s - 3)];
      mang(m, [[x - q.w / 2, y, 1], [x - 2, y - 7, 1], [x + 1, y - 3, 1], [x + q.w / 2, y - 5, 1], [x + 3, y + 2, 1]], (u) => (u < x ? BANG[1] : BANG[2]), BANG[4], 255 * a); // prettier-ignore
      for (let j = 0; j < (T < 5 ? 3 : 2); j++) {
        const t = (s - 2) / 4;
        const [u, v] = nem(x, y - q.h * 0.5, q.g + lech(i * 3 + j, 97), 20, 12, t);
        dom(m, u, v + t * q.h * 0.5, t < 0.6 ? 2 : 1, BANG[j % 2], BANG[3], 255 * a);
      }
    }
  }
  // đất đá và vụn băng hất tung: bay cao ở hai khung đầu rồi rơi lộp độp
  if (T < 4)
    for (let i = 0; i < 20; i++) {
      const g = (TAU * i) / 20 + lech(i, 121) * 0.2;
      const t = (T + 0.7) / (3.4 + bam(i, 123) * 1.6);
      if (t > 1) continue;
      const [x, y] = nem(c + cos(g) * 22, c + sin(g) * 18, g, 36 + bam(i, 125) * 34, 22 + bam(i, 127) * 22, t); // prettier-ignore
      const R = (2.2 + bam(i, 129) * 2.8) * (T < 3 ? 1 : 0.75);
      const C = i % 3 ? DAT : [BANG[0], BANG[1], BANG[2], BANG[4]];
      const P = Array.from({ length: 5 }, (_, j) => [...doi(x, y, (TAU * j) / 5 + T * 0.9 + i, R * (0.75 + bam(i * 5 + j, 131) * 0.5)), 1]); // prettier-ignore
      if (T < 3) net(m, [[x, y], [x - cos(g) * 7, y - sin(g) * 5 + (t < 0.5 ? 7 : -7)]], (q) => R * 0.7 * (1 - q), [[0, C[1], 120]]); // prettier-ignore
      mang(m, P, (u, v) => (v - y < (u - x) * 0.4 - 0.4 ? C[0] : C[1]), C[3], T < 3 ? 255 : 150);
    }
  if (T >= 3)
    for (let i = 0; i < (T < 5 ? 5 : 2); i++)
      suong(m, c + lech(i, 101) * 58, c + lech(i, 103) * 52 - T, 24, 10, [BANG[0], BANG[1]], [120, 90, 55, 28][T - 3], 110 + i + T); // prettier-ignore
  if (T >= 3) xuyen(m, 150);
  return xenTron(gomMau(m, [...BANG, ...DAT, 0x8c9ca0]), [c, c], 100);
}

// ---------------------------------------------------------------- CT-02 Phun độc bủa vũng (Xích Mãng, vũng r 68, lặp 5 giây)
const DOC = [0xf4ffb0, 0xb4f03c, 0x5cb41c, 0x2c7414, 0x10380c];
/** Gờ mép vũng ngả vàng chanh, để không lẫn nền cỏ. */
const CHANH = [0xf0f46c, 0xc4d42c];
const boVung = (g, nho) =>
  nho * (61 + 5 * nhieu(cos(g) * 1.6 + 9, sin(g) * 1.6 + 9, 3) - 15 * nhieu(cos(g) * 4.6 + 5, sin(g) * 4.6 + 5, 8) ** 1.5); // prettier-ignore
function phunDoc(k) {
  const m = new Man(144, 144);
  const c = 72;
  const T = k - 3;
  if (T < 0) {
    // vận: luồng nọc phun vồng qua đầu rồi đổ thẳng xuống, bóng sẫm dưới đất lớn dần theo
    const t = (k + 1) / 3;
    m.to((x, y) => {
      const d = hypot((x - c) / (10 + 20 * t), (y - c - 3) / (5 + 11 * t));
      return d < 1 ? [DOC[4], 80 + 90 * t * (1 - d * 0.4)] : null;
    });
    const day = [c - 34, c - 14, c + 2][k];
    const ds = Array.from({ length: 20 }, (_, q) => {
      const p = q / 19;
      const y = c - 68 + (day - c + 68) * p;
      return [c + 15 * (1 - (y - c + 68) / 70) ** 2 + sin(p * 9 + k * 2.1) * 1.3, y];
    });
    const to = (p) => 5 + 8 * p ** 1.4 + nhieu(p * 7 - k * 1.7, 3, 79) * 3;
    net(m, ds, (p) => to(p) + 2.4, [[0, DOC[4], 255]]);
    net(m, ds, to, [[0.84, DOC[0], 255], [0.55, DOC[1], 255], [0, DOC[2], 255]]); // prettier-ignore
    // vệt chảy sẫm trong luồng
    net(m, ds.map(([x, y], q) => [x + 2.5 + sin(q * 0.9 + k) * 1.2, y]), (p) => 1.6 * sin(PI * p), [[0, DOC[3], 200]]); // prettier-ignore
    // giọt tách khỏi luồng
    for (let i = 0; i < 7; i++) {
      const y = day - 6 - bam(i, 81 + k) * (day - c + 60);
      const x = c + 6 + (i % 2 ? 1 : -1) * (10 + bam(i, 83 + k) * 9);
      net(m, [[x, y], [x, y - 7]], (q) => 3 * (1 - q) + 0.8, [[0.45, DOC[0], 255], [0, DOC[2], 255]]); // prettier-ignore
    }
    if (k === 2)
      for (let i = 0; i < 9; i++) {
        // chạm đất: tia đầu tiên bắn ngang
        const g = (TAU * i) / 9 + lech(i, 85) * 0.25;
        const [x, y] = [c + cos(g) * 9, c + 5 + sin(g) * 5];
        net(m, [[x, y], [x + cos(g) * 12, y + sin(g) * 7 - 5], [x + cos(g) * 20, y + sin(g) * 12 - 3]], (q) => 3.6 * (1 - q) + 0.5, [[0.5, DOC[0], 255], [0, DOC[1], 255]]); // prettier-ignore
      }
    if (k === 2) xuyen(m); // khung sát lúc nổ: luồng nọc trong, còn thấy người bên dưới
    return xenTron(m, [c, c], 68);
  }
  const lap = k >= 5 && k <= 10; // sáu khung lặp
  const phi = lap ? ((k - 5) / 6) * TAU : 0;
  const nho = T === 0 ? 0.5 : T === 1 ? 0.86 : 1;
  const tan = k <= 10 ? 0 : k === 11 ? 0.3 : 0.5;
  // thân vũng: mép dày nổi, lòng sẫm trong, gợn chảy
  m.to((x, y) => {
    const [dx, dy] = [x - c, y - c];
    const r = hypot(dx, dy);
    const b = boVung(atan2(dy, dx), nho);
    // đất quanh vũng bị ăn mòn cháy sém, phủ kín tới mép vùng trúng
    if (r > b) return T > 0 && r < 66 - 5 * nhieu(x * 0.3, y * 0.3, 57) ? [0x2c2410, tan ? 90 - tan * 120 : 150] : null; // prettier-ignore
    const e = b - r;
    if (tan && nhieu(x * 0.12, y * 0.12, 55) < tan + 0.12) return null;
    const a = tan ? 0.9 - tan : 1;
    if (e < 2.2) return [DOC[4], 245 * a];
    // mép phồng như chất lỏng đặc: phía dưới trái bắt sáng, phía trên phải chìm, chuyển dần chứ không cắt ngang
    const sang = (dy - dx * 0.35) / b + (nhieu(x * 0.15, y * 0.15, 41) - 0.5) * 0.7;
    if (e < 5.6) return [sang > 0.5 ? CHANH[0] : sang > -0.1 ? CHANH[1] : DOC[2], 235 * a];
    if (e < 8) return [sang > 0.45 ? DOC[2] : DOC[4], 155 * a];
    // dòng nọc cuộn: bẻ toạ độ bằng nhiễu rồi mới lấy vân nên không lộ ô lưới
    const [ux, uy] = [x * 0.045 + y * 0.018, y * 0.06 - x * 0.02];
    const w1 = nhieu(ux * 1.3 + cos(phi) * 0.35 + 40, uy * 1.3 + 40, 12) * 2.6;
    const w2 = nhieu(ux * 1.3 + 70, uy * 1.3 + sin(phi) * 0.35 + 70, 14) * 2.6;
    const s = nhieu(ux * 2 + w1 + 20, uy * 2 + w2 + 20, 16) * 0.7 + nhieu(ux * 5 + w2 + 20, uy * 5 + w1 + 20, 18) * 0.3; // prettier-ignore
    if (abs(s - 0.57) < 0.018) return [DOC[1], 140 * a];
    return s > 0.57 ? [DOC[2], 132 * a] : s > 0.36 ? [DOC[3], 138 * a] : [DOC[4], 142 * a];
  });
  // nọc bắn toé sát đất tới tận mép vùng: gốc là lưỡi nọc ngắn, ra xa vỡ thành chuỗi giọt nhỏ dần
  if (T < 2)
    for (let i = 0; i < 17; i++) {
      const g = (TAU * i) / 17 + lech(i, 141) * 0.16;
      const L = 42 + bam(i, 143) * 21;
      const w = 2.6 + bam(i, 147) * 2.4;
      if (T === 0) {
        const ds = Array.from({ length: 6 }, (_, q) => doi(c, c, g + lech(i, 145) * 0.02 * q, 10 + (L * 0.66 - 10) * (q / 5))); // prettier-ignore
        net(m, ds, (t) => w * (1.7 - t * 1.35) + 1.4, [[0, DOC[4], 255]]);
        net(m, ds, (t) => w * (1.7 - t * 1.35), [[0.6, DOC[0], 255], [0.2, DOC[1], 255], [0, DOC[2], 255]]); // prettier-ignore
      }
      for (let q = T; q < 3; q++) {
        const t = q / 2;
        const [x, y] = doi(c, c, g + lech(i * 4 + q, 149) * 0.07, min(64, L * (T ? 0.82 + t * 0.24 : [0.74, 0.89, 1][q]))); // prettier-ignore
        const R = (w * (0.72 - t * 0.34) + 0.4) * (T ? 0.9 : 1);
        m.to((u, v) => {
          const a = (u - x) * cos(g) + (v - y) * sin(g);
          const d = hypot(a * 0.72, (v - y) * cos(g) - (u - x) * sin(g));
          if (d > R + 1) return null;
          return [d > R ? DOC[4] : hypot(u - x + R * 0.3, v - y + R * 0.35) < R * 0.45 ? DOC[0] : DOC[1], 255]; // prettier-ignore
        });
      }
    }
  // giọt văng quanh mép
  for (let i = 0; i < 9; i++) {
    const g = (TAU * i) / 9 + lech(i, 61) * 0.3;
    const b = boVung(g, nho);
    const [x, y] = doi(c, c, g, min(65, b + 3.5));
    if (T > 0 && !tan) m.to((u, v) => (hypot(u - x, (v - y) * 1.3) < 1.4 + bam(i, 63) ? [v < y ? DOC[1] : DOC[3], 240] : null)); // prettier-ignore
  }
  if (T === 0 || T === 1) {
    // vương miện bắn lên: màng nọc rách thành tia nhọn cong ra; khung sau tia đứt thành giọt rơi
    for (let i = 0; i < 13; i++) {
      const g = (TAU * i) / 13 + lech(i, 65) * 0.2;
      if (T === 0) {
        const [x, y] = [c + cos(g) * 18, c + 3 + sin(g) * 11];
        const h = (sin(g) < 0 ? 46 : 26) * (0.6 + bam(i, 67) * 0.6);
        const dx = cos(g) * (9 + bam(i, 68) * 9);
        const ds = [[x, y], [x + dx * 0.25, y - h * 0.55], [x + dx * 0.7, y - h * 0.9], [x + dx * 1.3, y - h * 0.95]]; // prettier-ignore
        net(m, ds, (t) => 6.4 * (1 - t) + 1.2, [[0, DOC[4], 255]]);
        net(m, ds, (t) => 5 * (1 - t) + 0.3, [[0.8, DOC[0], 255], [0.45, DOC[1], 255], [0, DOC[2], 255]]); // prettier-ignore
      } else
        for (const q of [0, 1]) {
          const [x, y] = nem(
            c + cos(g) * 14,
            c + sin(g) * 10,
            g + q * 0.2,
            30 + bam(i, 69 + q) * 22,
            26,
            0.55 + q * 0.27,
          );
          const r = 1.5 + bam(i, 70 + q) * 1.9;
          m.to((u, v) => { const d = hypot(u - x, (v - y) * 0.8); return d > r + 1 ? null : [d > r ? DOC[4] : v < y ? DOC[0] : DOC[1], 255]; }); // prettier-ignore
        }
    }
    if (T === 0) m.to((x, y) => { const d = hypot(x - c, (y - c) * 1.5); return d < 15 ? [d < 9 ? DOC[0] : DOC[1], 255] : null; }); // prettier-ignore
  }
  if (T >= 1 && !tan) {
    // bọt phồng rồi vỡ, lệch pha từng cái; hơi độc uốn lên
    for (let i = 0; i < 8; i++) {
      const g = i * 2.4 + 0.5;
      const r = 12 + ((i * 17) % 40);
      const [x, y] = [c + cos(g) * r, c + sin(g) * r * 0.9];
      const p = (((k - 5 + i * 2) % 6) + 6) % 6;
      const R = 2 + p * 0.9 + (i % 3) * 0.7;
      if (p < 4) {
        m.to((u, v) => { const d = hypot(u - x, v - y + R * 0.5); return d > R ? null : d > R - 1.1 ? [v < y - R * 0.5 ? DOC[0] : DOC[4], 245] : [DOC[2], 170]; }); // prettier-ignore
        m.phu(x - R * 0.4, y - R * 0.95, 0xffffff, 255);
      } else
        for (let j = 0; j < 5; j++) {
          const [u, v] = doi(x, y - 2, -PI * (j + 0.5) / 5, R * (p - 2.6)); // prettier-ignore
          dom(m, u, v, 1, DOC[0], DOC[3]);
        }
    }
    // hai bọt lớn phồng thành vòm khỏi mặt vũng rồi nổ, lệch nhau nửa vòng lặp
    for (const [i, [bx, by]] of [
      [-24, 12],
      [22, -10],
    ].entries()) {
      const p = (((k - 5 + i * 3) % 6) + 6) % 6;
      const [x, y] = [c + bx, c + by];
      if (p < 4) {
        const [R, H] = [4 + p * 2.2, 3 + p * 3.4];
        m.to((u, v) => {
          const dy = v - y;
          const d = hypot((u - x) / R, dy / (dy < 0 ? H : R * 0.45));
          if (d > 1) return null;
          if (d > 1 - 1.5 / R) return [DOC[4], 250];
          if (hypot(u - x + R * 0.35, (dy + H * 0.5) * 1.2) < R * 0.24) return [0xffffff, 255];
          return [u < x - R * 0.1 && dy < 0 ? CHANH[0] : dy < H * 0.1 ? DOC[1] : DOC[2], 150];
        });
      } else {
        // vành miệng bọt vừa vỡ và giọt tung lên
        m.to((u, v) => { const d = hypot((u - x) / 11, (v - y) / 5); return d > 1 || d < 0.62 ? null : [v > y ? CHANH[0] : DOC[4], 235]; }); // prettier-ignore
        for (let j = 0; j < 7; j++) {
          const [u, v] = nem(x, y - 6, -PI * (j + 0.5) / 7, 15, 9, (p - 3) * 0.42); // prettier-ignore
          dom(m, u, v, p === 4 ? 2 : 1, j % 2 ? CHANH[0] : DOC[0], DOC[4]);
        }
      }
    }
    for (let i = 0; i < 5; i++) {
      const x = c - 38 + i * 19 + lech(i, 73) * 5;
      const p = (((k - 5) / 6 + i * 0.31) % 1 + 1) % 1; // prettier-ignore
      const y = c + 26 - ((i * 23) % 40) - p * 20;
      const ds = Array.from({ length: 10 }, (_, q) => [
        x + sin(q * 0.8 + p * TAU) * 3,
        y - q * 1.7,
      ]);
      net(m, ds, (t) => 1.9 * sin(PI * kep(t + 0.08)), [[0.4, DOC[1], 130], [0, DOC[2], 80]], sin(PI * p)); // prettier-ignore
    }
  }
  if (tan) nhat(m, () => 0.75);
  return xenTron(m, [c, c], 68);
}

// ---------------------------------------------------------------- CT-119 Bạch Hổ Liệt Sát (Bạch Sát Hổ Vương, vành 70-240, vẽ nửa cỡ 35-120)
const THEP = [0xffffff, 0xdcecff, 0x8cb4e4, 0x40588c, 0x141830];
const RACH = [0xff8c6c, 0xd42c34, 0x6c0c1c, 0x1c0408];
/** Ba lần vồ: `g` hướng từ thân ra giữa cụm vệt, `ch` chiều vồ, `t` khung bắt đầu. */
const VO = [
  { g: -1.25, ch: 1, t: 0 },
  { g: 0.95, ch: 1, t: 1 },
  { g: 2.95, ch: 1, t: 2 },
];
/** Ba vuốt song song mỗi lần vồ: cách tâm, nửa dài, xê dọc. */
const VUOT = [
  [47, 74, -6],
  [70, 92, 3],
  [95, 62, 10],
];
/** Vệt vuốt: gần thẳng, hơi vồng ra, vào ngọt ra gắt như vuốt thật (không phải cung tròn quanh tâm). */
function vet(c, v, i, j) {
  const [d, L, xe] = VUOT[j];
  const g = v.g + lech(i, 3) * 0.06 + (j - 1) * 0.05;
  return Array.from({ length: 48 }, (_, n) => {
    const t = n / 47;
    const u = ((t - 0.5) * 2 * L + xe) * v.ch;
    const ra = d + 9 * sin(PI * t) - 7 * t + lech(floor(n / 4), i * 3 + j) * 0.5;
    return [c + cos(g) * ra - sin(g) * u, c + sin(g) * ra + cos(g) * u];
  });
}
function lietSat(k) {
  const m = new Man(242, 242);
  const c = 121;
  const T = k - 2;
  if (T < 0) {
    // vận: gió rút vào thân, ba cụm ánh vuốt loé ở chỗ sắp vồ
    for (let i = 0; i < 16; i++) {
      const g = (TAU * i) / 16 + lech(i, 7) * 0.3;
      const r = 98 - k * 28 + lech(i, 9) * 8;
      const ds = Array.from({ length: 16 }, (_, q) =>
        doi(c, c, g + q * 0.022, r - q * (1.2 + bam(i, 8))),
      );
      net(m, ds, (t) => 0.4 + 1.9 * t * (1.25 - t), [[0.5, THEP[0], 230], [0, THEP[2], 150]]); // prettier-ignore
    }
    // ánh vuốt chỉ loé ở khung sát lúc nổ
    for (const [i, v] of k ? VO.entries() : [])
      for (const j of [0, 1, 2]) {
        const ds = vet(c, v, i, j).slice(6, 17);
        net(m, ds, (t) => 0.5 + t * 1.6, [[0.3, THEP[0], 255], [0, THEP[2], 220]]); // prettier-ignore
        m.sao(...ds.at(-1), 3 + k * 2, THEP[1], THEP[0]);
      }
    return vanh(m, c);
  }
  // máy chủ tính trúng CẢ vành ngay khung nổ: gió xé quét kín vòng ở đúng khung đó, ba vồ nối nhau là phần lực
  if (T === 0)
    for (let i = 0; i < 30; i++) {
      const g = (TAU * i) / 30 + lech(i, 91) * 0.09;
      const r = [49, 73, 96][i % 3] + lech(i, 93) * 7;
      const dai = 30 + bam(i, 95) * 20;
      const ds = Array.from({ length: 20 }, (_, q) => {
        const t = q / 19;
        return doi(c, c, g + (t * dai) / r, r + 5 * t * t + lech(floor(q / 4), 97 + i) * 0.5);
      });
      const day = (t) => min(1, t * 3) * (1 - t) ** 0.6 * (1.7 + bam(i, 99) * 1.1);
      net(m, ds, (t) => day(t) + 0.9, [[0, THEP[4], 200]]);
      net(m, ds, day, [[0.35, THEP[0], 255], [0, THEP[2], 240]]); // prettier-ignore
    }
  for (const [i, v] of VO.entries()) {
    const s = T - v.t;
    if (s < 0) continue;
    for (const j of [0, 1, 2]) {
      const ds = vet(c, v, i, j);
      const day = [4.3, 6.1, 4.7][j];
      const thon = (t) => min(1, t * 2.4) ** 0.8 * (t > 0.72 ? (1 - t) / 0.28 : 1); // nhọn đầu, phình, rồi giật nhọn
      if (s === 0) {
        // quầng thép lệch về phía sau đường vồ, thân vệt trắng loá, viền tối
        const sau = ds.map(([x, y]) => [x - cos(v.g) * 3.4, y - sin(v.g) * 3.4]);
        net(m, sau, (t) => day * 1.15 * thon(t) + 1.2, [[0, THEP[4], 240]]);
        net(m, ds, (t) => day * thon(t) + 1.2, [[0, THEP[4], 240]]);
        net(m, sau, (t) => day * 1.05 * thon(t), [[0.3, THEP[2], 250], [0, THEP[3], 245]]); // prettier-ignore
        net(m, ds, (t) => day * 0.82 * thon(t), [[0.4, THEP[0], 255], [0, THEP[1], 255]]); // prettier-ignore
        // tia xước bắn khỏi đầu vệt
        const g = atan2(ds[47][1] - ds[40][1], ds[47][0] - ds[40][0]);
        for (let n = 0; n < 4; n++) {
          const a = doi(...ds[44], g + lech(n, 27 + j) * 0.7, 4);
          net(m, [a, doi(...a, g + lech(n, 27 + j) * 0.7, 7 + bam(n, 29) * 9)], (t) => 1.5 * (1 - t) + 0.3, [[0, n % 2 ? THEP[0] : RACH[0], 255]]); // prettier-ignore
        }
      } else if (s <= 4) {
        // không khí bị xé: khe đen răng cưa, mép đỏ rực, khép dần và đứt khúc
        const a = [0, 1, 0.62, 0.48, 0.24][s] * (T === 4 ? 0.5 : 1);
        const hep = [0, 0.95, 0.7, 0.48, 0.34][s];
        // mép răng cưa; về sau khe khép lại từng đoạn, hai đầu đoạn thuôn nhọn
        const r = (t) => {
          const khep =
            s < 3 ? 1 : kep((nhieu(t * 7 + 9, i * 3 + j + 2, 5) - (s === 3 ? 0.3 : 0.42)) * 4);
          return day * hep * thon(t) * (0.6 + 0.7 * bam(floor(t * 31), i * 3 + j, 5)) * khep;
        };
        const ro = (q) => (t) => (r(t) > 0.35 ? r(t) + q : 0);
        const khe = new Man(m.w, m.h); // vẽ đặc rồi mới nhạt cả khe: chồng ba nét mờ thì thành đặc, che người đứng trong vùng
        net(khe, ds, ro(2.1), [[0, RACH[2], 235]]);
        net(khe, ds, ro(1), [[0, s === 1 ? RACH[0] : RACH[1], 255]]);
        net(khe, ds, r, [[0, RACH[3], 255]]);
        dan(m, khe, () => a);
        // mảnh vụn và giọt máu văng theo chiều vồ rồi rơi
        for (let n = 0; n < 7; n++) {
          const [x, y] = ds[8 + floor(bam(n, i * 3 + j, 19) * 38)];
          const [u, w] = nem(
            x,
            y,
            v.g + PI / 2 + lech(n, 31) * 0.9,
            12 + bam(n, 33) * 18,
            7,
            kep(s / 4),
          );
          const z = s < 3 && n % 2 ? 2 : 1;
          dom(m, u, w, z, [RACH[1], THEP[1], RACH[0]][n % 3], RACH[3], 255 * a);
        }
      }
    }
    if (s >= 1 && s <= 4)
      for (let n = 0; n < 4; n++) {
        const [x, y] = vet(c, v, i, n % 3)[14 + n * 10];
        suong(m, x + cos(v.g) * s * 3, y + sin(v.g) * s * 3, 15 + s * 2, 8 + s, [0xf0ece4, 0xb8b0a8], [0, 150, 115, 70, 30][s], 130 + i * 5 + n); // prettier-ignore
      }
  }
  // khung cuối đã rất nhạt: bỏ rìa ngoài cho nhẹ bộ nhớ hình
  return vanh(m, c, T === 4 ? 103 : 119.5);
}
/** Chỉ giữ trong vành trúng [35, 120] px của tờ nửa cỡ. */
const vanh = (m, c, R = 119.5) =>
  nhat(m, (x, y) => { const r = hypot(x - c, y - c); return r < 35 || r > R ? 0 : 1; }); // prettier-ignore

// ---------------------------------------------------------------- CT-89 Yêu Hoàng Lâm Thế (Tàn hồn Yêu Hoàng, nón r 170, 120 độ)
const LUA = [0xfffbe0, 0xffdc5c, 0xff9420, 0xdc3c14, 0x781020, 0x2c0818];
/** Đầu thú hồn lao tới: há hàm, sừng ngả sau, mắt rỗng; hướng `g`, cỡ `z`. */
function dauThu(m, x, y, g, z, a = 1) {
  const P = (u, v) => [x + (cos(g) * u - sin(g) * v) * z, y + (sin(g) * u + cos(g) * v) * z];
  const Q = (ds) => ds.map(([u, v, n]) => [...P(u, v), ...(n ? [1] : [])]);
  const mau = (u, v) => {
    const t = ((u - x) * cos(g) + (v - y) * sin(g)) / z;
    return t > 3 ? LUA[0] : t > -4 ? LUA[1] : LUA[2];
  };
  for (const s of [-1, 1]) {
    mang(m, Q([[-3, 5 * s], [-9, 9 * s], [-17, 10 * s, 1], [-10, 5 * s], [-5, 2 * s]]), LUA[2], LUA[5], 255 * a); // prettier-ignore
    mang(m, Q([[-5, 1 * s], [-4, 6 * s], [3, 6.5 * s], [9, 5 * s], [14, 6 * s, 1], [9, 2.6 * s], [4, 1.5 * s]]), mau, LUA[5], 255 * a); // prettier-ignore
    for (const u of [6, 9.5]) { const [p, q] = P(u, 2.2 * s); m.phu(p, q, 0xffffff, 255 * a); m.phu(...P(u, 1.4 * s), 0xffffff, 255 * a); } // prettier-ignore
    const [p, q] = P(-0.5, 3.9 * s);
    dom(m, p - 1, q - 1, max(2, floor(z * 2)), LUA[5], LUA[5], 255 * a);
  }
}
const THU = [
  { g: -0.78, r: 0.8, z: 0.95 },
  { g: -0.33, r: 0.99, z: 1.1 },
  { g: 0.08, r: 0.86, z: 1.4 },
  { g: 0.5, r: 1.0, z: 1.05 },
  { g: 0.86, r: 0.76, z: 0.9 },
];
function lamThe(k) {
  const m = new Man(170, 294);
  const [nx, ny] = [1, 147];
  const T = k - 2;
  if (T < 0) {
    // vận: lửa hồn bị hút ngược về trước ngực trùm, tụ thành lõi
    for (let i = 0; i < 11; i++) {
      const g = -0.95 + (1.9 * i) / 10 + lech(i, 5) * 0.08;
      const r = 96 - k * 34 + lech(i, 7) * 18;
      const ds = Array.from({ length: 14 }, (_, q) =>
        doi(nx, ny, g + sin(q * 0.5 + i) * 0.05, r - q * 2.3),
      );
      net(m, ds, (t) => 0.5 + t * 2.4, [[0.6, LUA[1], 255], [0.25, LUA[2], 235], [0, LUA[4], 170]]); // prettier-ignore
    }
    m.to((x, y) => {
      const d = hypot(x - nx - 12, y - ny) / (9 + k * 5) + nhieu(x * 0.3, y * 0.3, k) * 0.4;
      return d < 1.1 ? [d < 0.5 ? LUA[0] : d < 0.8 ? LUA[1] : LUA[3], 250] : null;
    });
    return xenNon(m, [nx, ny], 169, PI / 3);
  }
  const dau = [62, 118, 156, 163, 165, 166, 166, 166][T]; // mặt sóng
  const duoi = [0, 6, 46, 92, 122, 150, 166, 166][T]; // chỗ lửa đã cháy hết
  const mo = [1, 1, 1, 0.68, 0.6, 0.5, 0.36, 0.2][T];
  // vệt cháy xém để lại trên đất: nứt than hồng theo tia, gãy khúc
  if (T >= 2)
    for (let i = 0; i < 9; i++) {
      const g = -0.9 + i * 0.225 + lech(i, 31) * 0.07;
      const ds = gay(doi(nx, ny, g, 30 + bam(i, 33) * 26), doi(nx, ny, g + lech(i, 35) * 0.1, min(duoi + 24, 120 + bam(i, 37) * 42)), 7, 5, 40 + i); // prettier-ignore
      const a = T < 5 ? 1 : [0.7, 0.42, 0.2][T - 5];
      net(m, ds, (t) => 3.4 * sin(PI * t) ** 0.6 + 0.4, [[0, LUA[5], 200]], a);
      net(m, ds, (t) => 1.5 * sin(PI * t) + 0.2, [[0.4, T < 5 ? LUA[2] : LUA[3], 255], [0, LUA[3], 230]], a); // prettier-ignore
    }
  // biển lửa: trường nhiễu bị kéo dài theo tia, lưỡi lửa liếm không đều ở mặt sóng
  if (T < 6)
    m.to((x, y) => {
      const [dx, dy] = [x - nx, y - ny];
      const r = hypot(dx, dy);
      const g = atan2(dy, dx);
      const luoi = nhieu(g * 7 + 20, T * 0.45, 3) * 34;
      const R = min(167, dau - 30 + luoi);
      if (r > R || abs(g) > 1.03) return null;
      const n = nhieu(g * 10 + 30, r * 0.035 - T * 1.1, 9) * 0.62 + nhieu(g * 24 + 30, r * 0.085 - T * 2, 13) * 0.38; // prettier-ignore
      const gan = em(0, 30, R - r); // mép ngoài loãng
      const het = em(duoi - 26, duoi + 26, r); // đuôi cháy hết trước
      const ria = em(0, 0.22, 1.05 - abs(g));
      const v = n * 1.25 * (0.55 + 0.45 * gan) * het * (0.4 + 0.6 * ria) + (T < 2 ? 0.16 : 0);
      const giua = 1 - r / 190;
      if (v < 0.4) return null;
      const a = (T < 2 ? 1 : 0.9) * mo;
      if (v < 0.445) return [LUA[4], 215 * a];
      if (v < 0.53) return [LUA[3], (T < 2 ? 235 : 150) * a];
      if (v < 0.64) return [LUA[2], (T < 2 ? 245 : 165) * a];
      return [v + giua * 0.1 > 0.8 ? LUA[0] : LUA[1], 250 * a];
    });
  // năm hồn thú cưỡi đầu sóng, tới nơi thì cắn hụt rồi vỡ thành than hồng
  for (const [i, h] of THU.entries()) {
    const r = min(dau * h.r, 152) - 6;
    const [x, y] = doi(nx, ny, h.g, r);
    if (T < 5) {
      const ds = Array.from({ length: 16 }, (_, q) => doi(nx, ny, h.g + sin(q * 0.55 + T * 1.5 + i) * 0.035 * (1 - q / 15), r - 52 + q * 3)); // prettier-ignore
      net(m, ds.filter((p) => hypot(p[0] - nx, p[1] - ny) > 16), (t) => t * 6.5 * h.z + 0.6, [[0, LUA[5], 200]], T === 4 ? 0.6 : 1); // prettier-ignore
      net(m, ds.filter((p) => hypot(p[0] - nx, p[1] - ny) > 16), (t) => t * 5 * h.z, [[0.5, LUA[1], 255], [0.2, LUA[2], 245], [0, LUA[3], 220]], T === 4 ? 0.6 : 1); // prettier-ignore
      dauThu(m, x, y, h.g, h.z * (T === 0 ? 0.75 : 1), T === 4 ? 0.8 : 1);
    } else
      for (let j = 0; j < 9; j++) {
        const t = (T - 4) / 4;
        const [u, v] = nem(x, y, h.g + lech(i * 9 + j, 51) * 1.9, 10 + bam(j, 53) * 26, 9, t);
        dom(m, u, v - t * 8, T < 6 && j % 2 ? 2 : 1, LUA[1 + (j % 3)], LUA[4], 255 * (1 - t * 0.7));
      }
  }
  // tàn lửa bay
  for (let i = 0; i < 26; i++) {
    const r = (bam(i, 57) * 0.75 + 0.2) * dau;
    const [x, y] = doi(nx, ny, lech(i, 59) * 0.95, r);
    if (T > 0)
      dom(m, x, y - T * (1 + bam(i, 61) * 2), 1 + (i % 4 === 0), LUA[i % 3], LUA[4], 235 * mo);
  }
  if (T === 0) net(m, [[nx, ny], [nx + 46, ny]], (t) => 11 * (1 - t) + 1, [[0.35, LUA[0], 255], [0, LUA[1], 240]]); // prettier-ignore
  if (T >= 4)
    for (let i = 0; i < 7; i++) {
      const [x, y] = doi(nx, ny, -0.8 + i * 0.27, 58 + bam(i, 63) * 74);
      suong(m, x, y - (T - 4) * 5, 15, 9, [0x584450, 0x382430], [110, 80, 48, 22][T - 4], 140 + i);
    }
  // sau hai khung bùng nhất thì mọi lớp nhìn xuyên được: không che người đứng trong vùng
  if (T >= 3) xuyen(m);
  return xenNon(m, [nx, ny], 169, PI / 3);
}

const NGAY = "2027-01-01";
/** Phương án U của bốn thẻ: trường `u` ở `the(...)`. */
export const PHUN_DOC_139 = { ten: "chuẩn mục 139: luồng nọc đổ xuống, tia bắn toé, vũng sôi", ngay: NGAY, so_khung: 13, van: 3, pha: { lap: [5, 10] }, ve: phunDoc, chu_thich: "Luồng nọc đổ từ trên cao, chạm đất thì bắn toé sát mép vùng, loang thành vũng lởm chởm giữa đất cháy sém, bọt lớn phồng rồi vỡ; hết giờ thì khô rách từng mảng" }; // prettier-ignore
export const DAP_DAT_139 = { ten: "chuẩn mục 139: đất nứt toác, mảng đất bật lên, gai băng mọc lan", ngay: NGAY, so_khung: 10, van: 3, ve: dapDat, chu_thich: "Sương lạnh tụ vào chân, đất nứt toác, mảng đất bật nghiêng, đá văng cao, gai băng mọc lan ba đợt từ trong ra rồi vỡ vụn, sương tan chậm" }; // prettier-ignore
export const LIET_SAT_139 = { ten: "chuẩn mục 139: ba lần vồ xé toạc không khí", ngay: NGAY, so_khung: 7, van: 2, ve: lietSat, chu_thich: "Gió rút vào, ánh vuốt loé, rồi gió xé quét kín vành, ba lần vồ nối nhau; mỗi vồ ba vệt trắng thép, để lại khe rách đen mép đỏ, bụi cuộn (vẽ nửa cỡ)" }; // prettier-ignore
export const LAM_THE_139 = { ten: "chuẩn mục 139: biển lửa hồn và năm đầu thú", ngay: NGAY, so_khung: 10, van: 2, ve: lamThe, chu_thich: "Lửa hồn hút ngược về ngực trùm rồi phụt thành biển lửa, năm hồn thú há hàm cưỡi đầu sóng, tới nơi vỡ thành than hồng, đất xém nứt đỏ" }; // prettier-ignore
