// Chiêu TRÙM vẽ lại theo chuẩn mục 139.3, lô 5 (QUYET_DINH_M3 mục 144): bốn chiêu của hai trùm Hàn Giao Lĩnh (Trấn Uyên Giao, Phúc Hải Giao). Bản đồ toàn tuyết nên hình băng
// phải có viền chàm đậm và mảng tối làm nền, trắng chỉ để điểm sáng.
import { Man, bam, dan, doi, em, gay, mang, net, nhieu } from "./but.mjs";
import { xenNon } from "./ct-but.mjs";
import { dom, gomMau, lech, nem, nhat, suong, xuyen } from "./ct-chuan-139.mjs";
import { gonAm, nenXoay, troi } from "./ct-chuan-139-lo2.mjs";

const { PI, abs, atan2, cos, floor, hypot, min, sin } = Math;
const TAU = PI * 2;
const BANG = [0xffffff, 0xc4ecff, 0x6cc0f0, 0x2c78c0, 0x143c78, 0x08163c];
/** Chỉ giữ phần trong vành [r0, r]. */
const vanh = (m, c, r0, r) => nhat(m, (x, y) => { const d = hypot(x - c, y - c); return d < r0 || d > r ? 0 : 1; }); // prettier-ignore
/** Vệt khí hút về: từ ngoài vào, cong theo chiều xoáy. */
const hutVanh = (m, c, r0, r1, so, C, hat) => {
  for (let i = 0; i < so; i++) {
    const g = (TAU * i) / so + lech(i, hat) * 0.25;
    const [a, b] = [r1 - bam(i, hat + 1) * 14, r0 + bam(i, hat + 2) * 8];
    const ds = Array.from({ length: 12 }, (_, q) => doi(c, c, g + q * 0.035, a + ((b - a) * q) / 11)); // prettier-ignore
    net(m, ds, (t) => 0.4 + 1.9 * sin(PI * t * 0.9), [[0.5, C[0], 240], [0, C[1], 200]]); // prettier-ignore
  }
};

// ---------------------------------------------------------------- CT-127 Hàn Giao Thổ Tức (Trấn Uyên Giao, nón r 150)
/** Tinh thể băng nằm rạp theo luồng hơi: gốc (x, y), hướng `g`, dài `L`, rộng `w`; nửa trên sáng, nửa dưới tối. */
function tinhThe(m, x, y, g, L, w, a = 255) {
  const P = (u, v) => [...doi(...doi(x, y, g, u * L), g + PI / 2, v * w), 1];
  mang(m, [P(0, -0.3), P(0.55, -0.5), P(1, 0), P(0.6, 0.5), P(0, 0.3)], BANG[2], BANG[5], a, 1.3);
  mang(m, [P(0.04, -0.2), P(0.55, -0.36), P(0.93, 0), P(0.5, -0.02)], BANG[0], null, a);
  mang(m, [P(0.04, 0.16), P(0.5, 0.06), P(0.9, 0.02), P(0.6, 0.38)], BANG[3], null, a);
}
const TINH = Array.from({ length: 15 }, (_, i) => ({
  i,
  g: -0.9 + (1.8 * ((i * 0.618) % 1)) + lech(i, 903) * 0.04,
  r: 36 + ((i * 0.382) % 1) * 66,
  L: 26 + bam(i, 905) * 22,
  w: 8 + bam(i, 907) * 6,
})).sort((a, b) => a.r - b.r); // prettier-ignore
function thoTuc(k) {
  const m = new Man(154, 262);
  const O = [3, 131];
  const [nx, ny] = O;
  const T = k - 2;
  if (T < 0) {
    for (let i = 0; i < 11; i++) {
      const g = -0.92 + i * 0.184 + lech(i, 911) * 0.09;
      const r = 92 - k * 32 + lech(i, 913) * 18;
      const ds = Array.from({ length: 14 }, (_, q) => doi(nx, ny, g + sin(q * 0.5 + i) * 0.05, r - q * 2.2)); // prettier-ignore
      net(m, ds, (t) => 1.2 + t * 2.1, [[0, BANG[4], 200]]);
      net(m, ds, (t) => 0.4 + t * 1.7, [[0.5, BANG[0], 255], [0, BANG[2], 220]]); // prettier-ignore
    }
    return xenNon(gomMau(m, BANG, 40), O, 148, PI / 3);
  }
  const mo = [1, 1, 1, 1, 0.85, 0.6, 0.32][T];
  const dau = [66, 120, 146, 147, 147, 147, 147][T];
  // mặt đất đóng băng sẫm, nứt trắng
  m.to((x, y) => {
    const [r, g] = [hypot(x - nx, y - ny), atan2(y - ny, x - nx)];
    const R = dau - 6 - 20 * nhieu(g * 7 + 20, 3, 915);
    if (r > R || abs(g) > 1.0 + 0.045 * nhieu(r * 0.12, 5, 916)) return null;
    if (R - r < 2) return [BANG[1], 235 * mo];
    const n = nhieu(x * 0.05 + 9, y * 0.05 + 9, 917);
    const s = nhieu(g * 9 + 20, r * 0.035 - T * 0.8, 919);
    if (T < 3 && s > 0.56) return [s > 0.72 ? BANG[0] : s > 0.64 ? BANG[1] : BANG[2], 245 * mo];
    return [abs(n - 0.5) < 0.02 ? BANG[1] : n > 0.5 ? BANG[3] : BANG[4], [235, 200, 165, 140, 130, 125, 120][T] * mo]; // prettier-ignore
  });
  // tinh thể mọc rạp theo luồng hơi, gần trước xa sau, rồi gãy vụn
  for (const q of TINH) {
    const len = em(0, 1, (dau - q.r) / 40) * [0.6, 1, 1.1, 1.1, 1.05, 1, 1][T];
    const [x, y] = doi(nx, ny, q.g, q.r);
    const L = min(q.L * len, 144 - q.r);
    if (len < 0.15) continue;
    if (T < 5 || (T === 5 && q.i % 3)) tinhThe(m, x, y, q.g + lech(q.i, 921) * 0.25, L, q.w * min(1, len), 255 * mo); // prettier-ignore
    if (T >= 4)
      for (let j = 0; j < 4; j++) dom(m, ...nem(x, y, q.g + lech(q.i * 4 + j, 923) * 1.4, 12 + bam(j, 925 + q.i) * 20, 9, (T - 3) / 4), 2, BANG[j % 3], BANG[4], 255 * mo); // prettier-ignore
  }
  // bụi tuyết cuộn ở mặt sóng
  if (T < 5)
    for (let i = 0; i < 9; i++) {
      const [x, y] = doi(nx, ny, -0.88 + i * 0.22, dau - 20 - bam(i, 927) * 12);
      suong(m, x, y - T, 14 + bam(i, 929) * 6, 11, [BANG[0], BANG[1]], [245, 235, 190, 130, 80][T], 931 + i); // prettier-ignore
    }
  gomMau(m, BANG, 40);
  if (T >= 3) xuyen(m);
  return xenNon(m, O, 148, PI / 3);
}

// ---------------------------------------------------------------- CT-129 Giao Long Ngâm (Trấn Uyên Giao, vòng r 100)
const LOC = [[-2.5, 60, 62, 15], [-1.05, 62, 50, 12], [-0.1, 64, 66, 16], [0.95, 62, 76, 19], [2.2, 62, 70, 17]].map(([g, r, h, w], i) => ({ i, g, r, h, w })); // prettier-ignore
/** Vòi rồng tuyết: chân nhọn chạm đất, miệng loe, vằn xoắn trôi theo `p`. */
function voiRong(m, x, y, h, w, p, hat, ro = 0) {
  for (let v = 0; v < h; v++) {
    const t = v / h;
    const nua = w * (0.16 + 0.84 * t ** 1.25) * (1 + 0.1 * sin(v * 0.45 + p * 2));
    const ox = x + 5 * sin(t * 3.6 + p + hat) * t;
    for (let u = -Math.ceil(nua); u <= nua; u++) {
      const e = u / nua;
      if (abs(e) > 1) continue;
      if (ro && nhieu(u * 0.2 + 20, v * 0.16 + 20, hat + 941) < ro) continue;
      const s = (((v * 0.085 + e * 0.42 + 0.14 * e * e - p * 0.5) % 1) + 1) % 1;
      const mau = abs(e) > 1 - 1.7 / nua ? BANG[5] : s < 0.26 ? BANG[0] : s < 0.46 ? BANG[1] : s < 0.7 ? BANG[2] : e > 0.35 ? BANG[4] : BANG[3]; // prettier-ignore
      m.phu(ox + u, y - v, mau);
    }
  }
  // miệng phễu
  const [mx, my] = [x + 5 * sin(3.6 + p + hat), y - h];
  if (!ro)
    m.to((u, v) => {
      const d = hypot((u - mx) / (w * 1.04), (v - my) / (w * 0.3));
      return d > 1 ? null : [d > 0.84 ? BANG[5] : d > 0.6 ? BANG[0] : d > 0.4 ? BANG[2] : BANG[4], 255]; // prettier-ignore
    });
}
function longNgamTuyet(k) {
  const m = new Man(204, 204);
  const c = 102;
  const T = k - 3;
  const cho = (q, t) => doi(c, c + 16, q.g + t * 0.16, q.r);
  if (T < 0) {
    hutVanh(m, c, 46 - k * 6, 92 - k * 10, 12, [BANG[0], BANG[3]], 943);
    for (const q of LOC) {
      const [x, y] = cho(q, k - 3);
      net(m, [[x - 9 - k * 2, y], [x, y + 2], [x + 9 + k * 2, y]], () => 1.6, [[0, BANG[3], 210]]); // prettier-ignore
      if (k) voiRong(m, x, y, 10 + k * 9, 4 + k * 2, k * 1.4 + q.i, q.i, 0.3);
    }
    return vanh(gomMau(m, BANG, 40), c, 0, 96);
  }
  const mo = [1, 1, 0.8, 0.62, 0.45, 0.28][T];
  nenXoay(m, c, 0, [99, 99, 99, 96, 90, 84][T], { xoay: -T * 0.5, van: 0.03, a: [205, 150, 125, 95, 70, 46][T], hat: 945, C: [BANG[0], BANG[2], BANG[3], BANG[4]], day: [0.1, 0.18, 0.28, 0.36, 0.42, 0.48][T] }); // prettier-ignore
  // tiếng ngâm: sóng âm lan ra
  for (let j = 0; j < 3; j++) {
    const R = 44 + (T - j) * 26;
    if (R > 30 && R < 92) gonAm(m, c, R, [5, 4.4, 3.4, 2.4, 1.8, 1.2][T], BANG, 250 * mo, 947 + j, 0.28); // prettier-ignore
  }
  if (T === 0) gonAm(m, c, 90, 4.4, BANG, 250, 949, 0.2);
  for (const q of [...LOC].sort((a, b) => sin(a.g + T * 0.16) - sin(b.g + T * 0.16))) {
    const [x, y] = cho(q, T);
    const h = min(q.h * [0.72, 1, 0.95, 0.8][T], troi(c, 98, x, y, q.w + 5) - 5);
    if (T < 4) {
      const n = new Man(m.w, m.h);
      voiRong(n, x, y, h, q.w * [0.85, 1, 1, 1.05][T], T * 1.4 + q.i, q.i, [0, 0, 0.3, 0.5][T]);
      dan(m, n, () => [1, 1, 0.75, 0.5][T]);
    }
    // tuyết bốc ở chân vòi rồng, mảnh băng bị cuốn quanh
    suong(m, x, y + 1, 15 + T * 2.5, 7 + T, [BANG[0], BANG[2]], [235, 200, 130, 95, 62, 36][T], 951 + q.i); // prettier-ignore
    for (let j = 0; j < 7; j++) {
      const w = j * 0.9 + T * 1.3 + q.i;
      const v = bam(j, 953 + q.i) * h;
      const [px, py] = [x + cos(w) * (q.w * (0.5 + v / h) + 4 + T * 2), y - v * (T < 3 ? 1 : 0.5) + sin(w) * 4]; // prettier-ignore
      dom(m, px, py, j % 3 ? 2 : 3, BANG[j % 2], BANG[4], 255 * mo);
    }
  }
  gomMau(m, BANG, 40);
  if (T >= 2) xuyen(m);
  return vanh(m, c, 0, 99.5);
}

// ---------------------------------------------------------------- CT-130 Nhất Vấn Thành Băng (Trấn Uyên Giao, vành 60..200, vẽ nửa cỡ)
const TUONG = [[-2.3, 70, 0.95], [-1.25, 74, 0.86], [-0.25, 68, 1.02], [0.72, 70, 1.14], [1.72, 70, 1.2], [2.72, 68, 1.08]].map(([g, r, z], i) => ({ i, z, s: i % 2 ? -1 : 1, x: cos(g) * r, y: sin(g) * r + 15 })).sort((a, b) => a.y - b.y); // prettier-ignore
/** Khối băng dựng đứng nhốt bóng một võ sĩ giơ thương; chân ở (x, y), cao ~50. `cao` 0..1 = băng đã dâng tới đâu. */
function tuongBang(m, x, y, z, s, cao, i) {
  const q = (L) => L.map(([u, v, n]) => [x + u * z * s, y + v * z, n ?? 1]);
  const n = new Man(m.w, m.h);
  // bóng người: chân dạng, thân giáp thắt eo, vai rộng, đầu mũ có ngù, tay giơ thương chéo
  const B = BANG[5];
  const t2 = (L) => q(L).map((p) => [p[0], p[1]]);
  net(n, t2([[-9, -14], [10, -45]]), () => 0.9 * z, [[0, B, 255]]); // prettier-ignore
  mang(
    n,
    q([
      [8.6, -42],
      [13, -51],
      [12, -42],
    ]),
    B,
    null,
  );
  for (const d of [-1, 1]) net(n, t2([[d * 1.6, -14], [d * 3.6, -7], [d * 4.6, 0]]), (t) => (2.5 - t * 0.7) * z, [[0, B, 255]]); // prettier-ignore
  mang(
    n,
    q([
      [-3, -12],
      [-2.6, -17],
      [-6.4, -25],
      [6.4, -25],
      [2.6, -17],
      [3, -12],
    ]),
    B,
    null,
  );
  net(
    n,
    t2([
      [5.6, -24],
      [8.4, -29],
      [4.6, -35.4],
    ]),
    () => 1.7 * z,
    [[0, B, 255]],
  );
  net(
    n,
    t2([
      [-5.6, -24],
      [-8, -19],
      [-4.6, -20.6],
    ]),
    () => 1.7 * z,
    [[0, B, 255]],
  );
  mang(n, q([[-3.4, -27, 0], [-3.6, -32, 0], [0, -35, 0], [3.6, -32, 0], [3.4, -27, 0]]), B, null); // prettier-ignore
  net(
    n,
    t2([
      [0, -34],
      [-1, -38],
      [-4.6, -39.5],
    ]),
    (t) => (1.6 - t) * z,
    [[0, B, 255]],
  );
  // khối băng lệch, ba mặt
  const K = [[-13, 2], [-15, -18], [-9 - lech(i, 961) * 3, -44], [-1, -54 - bam(i, 963) * 4], [9, -50], [15, -26], [13, 2], [0, 5]]; // prettier-ignore
  const giua = (v) => x + s * z * (4 + sin(v * 0.1 + i) * 1.4);
  const day = y - 58 * z * cao;
  const o = new Man(m.w, m.h);
  mang(o, q(K), (u, v) => ((u - giua(v)) * s < -9 * z ? BANG[1] : (u - giua(v)) * s < 5 * z ? BANG[2] : BANG[3]), BANG[5], 255, 1.5); // prettier-ignore
  dan(m, n, () => 1);
  dan(m, o, (u, v) => {
    if (v < day) return 0;
    const p = (floor(v) * n.w + floor(u)) * 4;
    return n.data[p + 3] ? 0.22 : 0.97; // bóng người hiện qua lớp băng
  });
  // ánh loé trên mặt băng
  for (const [a, b] of [[[-11, -12], [-6, -40]], [[-8, -8], [-5, -22]], [[9, -44], [11, -28]]]) // prettier-ignore
    if (y + b[1] * z > day) net(m, q([a, b]).map((p) => [p[0], p[1]]), (t) => 1.5 * sin(PI * t) + 0.2, [[0, BANG[0], 255]]); // prettier-ignore
  // chân băng lởm chởm
  for (let j = -2; j < 3; j++) {
    const u = j * 6 + lech(j + 5, 965 + i) * 2;
    mang(m, q([[u - 3.4, 3], [u + lech(j, 967) * 3, -6 - bam(j + 4, 969 + i) * 8 * cao], [u + 3.4, 3.4]]), BANG[j < 0 ? 0 : 2], BANG[5], 255, 1); // prettier-ignore
  }
}
function nhatVan(k) {
  const m = new Man(206, 206);
  const c = 103;
  const T = k - 2;
  const [r0, r1] = [30.5, 99.5];
  if (T < 0) {
    // vận: giá lạnh bò trên đất tới sáu chỗ, bóng người hiện lờ mờ
    for (const q of TUONG) {
      const [x, y] = [c + q.x, c + q.y];
      for (let j = 0; j < 5; j++) {
        const ds = gay([x, y], doi(x, y, (TAU * j) / 5 + lech(q.i * 5 + j, 971), 10 + k * 7), 4, 3, q.i * 5 + j); // prettier-ignore
        net(m, ds, (t) => 1.9 * (1 - t) + 0.8, [[0, BANG[4], 220]]);
        net(m, ds, (t) => 1 * (1 - t) + 0.3, [[0, BANG[0], 245]]);
      }
      if (k) {
        const n = new Man(m.w, m.h);
        tuongBang(n, x, y, q.z * 0.8, q.s, 0.35, q.i);
        dan(m, n, () => 0.62);
      }
    }
    return vanh(gomMau(m, BANG, 40), c, r0, 97);
  }
  const mo = [1, 1, 0.9, 0.7, 0.45][T];
  nenXoay(m, c, r0, [r1, r1, 98, 92, 84][T], { xoay: 1, van: 0.006, a: [225, 160, 130, 95, 52][T], hat: 973, C: [BANG[0], BANG[2], BANG[3], BANG[4]], day: [0.08, 0.14, 0.22, 0.32, 0.42][T], co: 0.06 }); // prettier-ignore
  // mặt băng nứt từ chân từng khối
  for (let i = 0; i < 13; i++) {
    const g = (TAU * i) / 13 + lech(i, 975) * 0.2;
    const ds = gay(doi(c, c, g, 34), doi(c, c, g + lech(i, 977) * 0.3, [82, 92, 92, 86, 78][T]), 6, 5, i + 981); // prettier-ignore
    net(m, ds, (t) => 1.8 * (1 - t) + 0.7, [[0, BANG[5], 200]], mo);
    net(m, ds, (t) => 0.8 * (1 - t) + 0.3, [[0, BANG[1], 240]], mo);
  }
  if (T === 0) gonAm(m, c, 90, 5, BANG, 255, 983, 0.2);
  if (T === 1) gonAm(m, c, 62, 4, BANG, 235, 985, 0.35);
  for (const q of TUONG) {
    const [x, y] = [c + q.x, c + q.y];
    const san = q.y > 0 && abs(q.x) < 32 ? (q.y - 33) / 58 : 9; // khối phía trước không chạm chỗ trùm đứng
    const z = min(q.z * [0.95, 1.08, 1.05][T] || 0, (troi(c, 98, x, y, 12) - 1) / 58, san);
    if (T < 2) tuongBang(m, x, y, z, q.s, [0.72, 1][T], q.i);
    else {
      // băng vỡ: bóng người tan theo, mảnh lớn văng lên rồi rơi
      const t = (T - 1) / 3.4;
      for (let j = 0; j < 15; j++) {
        const [u, v] = nem(x + lech(j, 987) * 9, y - bam(j, 989 + q.i) * 44 * (1 - t), lech(j, 991 + q.i) * PI, 8 + bam(j, 993) * 22, 16, t); // prettier-ignore
        const R = (4.5 + bam(j, 995 + q.i) * 7) * (1 - t * 0.4);
        mang(m, [0, 1, 2].map((e) => [...doi(u, v, e * 2.1 + j + T, R * (0.6 + bam(e, j) * 0.7)), 1]), j % 3 ? BANG[2] : BANG[0], BANG[5], 255 * mo, 0.9); // prettier-ignore
      }
    }
    suong(m, x, y + 2, 15 + T * 3, 6 + T * 1.5, [BANG[0], BANG[1]], [225, 170, 140, 90, 46][T], 997 + q.i); // prettier-ignore
  }
  gomMau(m, BANG, 40);
  if (T >= 2) xuyen(m);
  return vanh(m, c, r0, [r1, r1, 98, 92, 84][T]);
}

// ---------------------------------------------------------------- CT-135 Long Tức Phúc Hải (Phúc Hải Giao, vành, vẽ nửa cỡ)
const HO = [0xfff4cc, 0xffcc60, 0xe88c28, 0xa44c18, 0x501c10];
const NGOC = [0xf0fff8, 0x9cf0d4, 0x3cb8a0, 0x187078, 0x0c3c50, 0x061c2c];
const VAY = [[-2.25, 88, 0.95], [-1.0, 92, 0.85], [0.1, 84, 1.08], [1.2, 84, 1.3], [2.45, 86, 1.2]].map(([g, r, z], i) => ({ i, g, r, z })); // prettier-ignore
/** Vây buồm hổ phách rẽ nước: gốc (x, y), cao ~50, ngả về sau theo `s`; gai vây nâu, màng trong sáng dần lên mép. */
function vayBuom(m, x, y, z, s, w) {
  const q = (L) => L.map(([u, v, n]) => [x + u * z * s, y + v * z, n ?? 0]);
  const dinh = [[17, -13], [14, -29], [5, -43], [-8, -51], [-19, -44], [-25, -30]]; // prettier-ignore
  const mep = [];
  for (const [i, p] of dinh.entries()) {
    mep.push([p[0] + sin(w + i) * 1.2, p[1], 1]);
    const t = dinh[i + 1];
    if (t) mep.push([(p[0] + t[0]) / 2 - 1.5, (p[1] + t[1]) / 2 + 4.5]);
  }
  mang(m, q([[20, 1, 1], ...mep, [-22, 2, 1], [0, 4]]), (u, v) => {
    const t = (y - v) / z / 48;
    const b = nhieu(u * 0.1 + 20, v * 0.14 + 20, 1003);
    return t + b * 0.3 > 0.92 ? HO[0] : t + b * 0.3 > 0.55 ? HO[1] : t + b * 0.3 > 0.3 ? HO[2] : HO[3];
  }, HO[4], 255, 1.5); // prettier-ignore
  for (const [i, p] of dinh.entries()) {
    const g = [[9 - i * 4.4, 1], [(p[0] + 9 - i * 4.4) / 2 + 2.5, p[1] * 0.5], [p[0] + sin(w + i) * 1.2, p[1] + 1]]; // prettier-ignore
    net(m, q(g).map((a) => [a[0], a[1]]), (t) => (2.3 - t * 1.3) * z, [[0.55, HO[2], 255], [0, HO[4], 255]]); // prettier-ignore
  }
}
/** Kéo vây vào trong cho tới khi cả cánh buồm (dời xuống `chim`) nằm gọn trong vòng `R`: vây không bị mép vùng chiêu cắt cụt. */
const GOC_VAY = [[20, 1], [18, -14], [15, -31], [6, -45], [-9, -53], [-21, -46], [-27, -31], [-24, 2]]; // prettier-ignore
const vayGon = (c, g, r, z, s, chim, R) => {
  for (let q = r; q > 62; q--) {
    const [x, y] = doi(c, c + 17, g, q);
    if (GOC_VAY.every(([u, v]) => hypot(x + u * z * s - c, min(y, y + chim + v * z) - c) < R)) return [x, y]; // prettier-ignore
  }
  return doi(c, c + 17, g, 62);
};
function longTucHai(k) {
  const m = new Man(242, 242);
  const c = 121;
  const T = k - 2;
  const [r0, r1] = [35.5, 119];
  if (T < 0) {
    hutVanh(m, c, 58, 96 - k * 6, 13, [NGOC[0], NGOC[2]], 1005);
    for (const q of VAY) {
      const s = cos(q.g + PI / 2) < 0 ? -1 : 1;
      const [x, y] = vayGon(c, q.g + T * 0.2, q.r, q.z * 0.9, s, [34, 22][k] * q.z, 102);
      // chỉ mới nhô chóp vây, nước gợn quanh
      const n = new Man(m.w, m.h);
      vayBuom(n, x, y + [34, 22][k] * q.z, q.z * 0.9, s, k);
      dan(m, n, (_u, v) => (v < y ? 0.58 : 0)); // vây mờ: người đứng đó chưa bị che
      for (let j = 0; j < 2; j++) net(m, [[x - 16 - j * 6, y + j * 4], [x, y + 3 + j * 4], [x + 16 + j * 6, y + j * 4]], (t) => 1.8 * sin(PI * t) + 0.2, [[0, NGOC[j + 1], j ? 140 : 215]]); // prettier-ignore
    }
    return vanh(gomMau(m, [...HO, ...NGOC], 40), c, r0, 104);
  }
  const mo = [1, 1, 0.85, 0.6, 0.34][T];
  const R = [r1, r1, 108, 96, 84][T];
  nenXoay(m, c, r0, R, { xoay: -T * 0.45, van: 0.028, a: [230, 158, 125, 92, 50][T], hat: 1007, C: [NGOC[1], NGOC[2], NGOC[3], NGOC[4]], day: [0.06, 0.12, 0.22, 0.34, 0.44][T] }); // prettier-ignore
  for (const [j, r] of [52, 78, 106].entries())
    if (T < 4 && r < R - 4) gonAm(m, c, r + T * 2, [3.6, 3.2, 2.4, 1.6][T], NGOC, 245 * mo, 1009 + j, 0.42); // prettier-ignore
  for (const q of [...VAY].sort((a, b) => sin(a.g + T * 0.2) - sin(b.g + T * 0.2))) {
    const s = cos(q.g + T * 0.2 + PI / 2) < 0 ? -1 : 1;
    const z = q.z * 1.02;
    const [x, y] = vayGon(c, q.g + T * 0.2, q.r, z, s, 0, [116, 116, 106, 96, 86][T]); // xoáy rút thì vây trôi dần vào tâm
    const xa = hypot(x - c, y - c - 17);
    // bọt rẽ hai bên và vệt đuôi dài phía sau
    const duoi = Array.from({ length: 12 }, (_, i) => doi(c, c + 17, q.g + T * 0.2 - i * 0.055, xa + 2)); // prettier-ignore
    net(m, duoi, (t) => 6.5 * (1 - t) + 0.6, [[0.5, NGOC[0], 245], [0, NGOC[1], 220]], mo); // prettier-ignore
    const chim = [6, 0, 16, 34, 60][T] * z; // lặn dần
    if (T < 4) {
      const n = new Man(m.w, m.h);
      vayBuom(n, x, y + chim, z, s, T * 1.3 + q.i);
      dan(m, n, (_u, v) => (v < y + 1 ? [1, 1, 0.9, 0.7][T] : 0));
    }
    for (let j = 0; j < 9; j++) {
      const [u, v] = nem(x + lech(j, 1011) * 12, y, lech(j, 1013 + q.i) * PI, 12 + bam(j, 1015) * 16, 15, [0.3, 0.55, 0.75, 0.9, 1][T]); // prettier-ignore
      dom(m, u, v, j % 3 ? 2 : 3, NGOC[j % 2], NGOC[3], 255 * mo);
    }
    net(m, [[x - 19 * z, y - 1], [x - 6, y + 4], [x + 8, y + 3], [x + 20 * z, y - 2]], (t) => 3 * sin(PI * t) + 0.5, [[0.4, NGOC[0], 255], [0, NGOC[1], 235]], mo); // prettier-ignore
  }
  gomMau(m, [...HO, ...NGOC], 40);
  if (T >= 2) xuyen(m);
  return vanh(m, c, r0, [r1, r1, 108, 98, 90][T]); // nền nước tự rút theo `R`, vây và bọt thì giữ nguyên hình
}

const NGAY = "2027-01-02";
const the = (ten, ve, van, so_khung, chu_thich) => ({ ten: `chuẩn mục 139: ${ten}`, ngay: NGAY, so_khung, van, ve, chu_thich }); // prettier-ignore
export const THO_TUC_139 = the("hơi lạnh phụt, tinh thể băng mọc rạp theo gió", thoTuc, 2, 9, "Hơi lạnh hút về rồi phụt ra, đất đóng băng sẫm, tinh thể băng to nhỏ mọc rạp theo luồng gió, bụi tuyết cuộn ở đầu sóng, rồi băng gãy vụn"); // prettier-ignore
export const LONG_NGAM_TUYET_139 = the("năm vòi rồng tuyết", longNgamTuyet, 3, 9, "Tuyết bị hút xoáy về năm chỗ, tiếng ngâm bật lên thành năm vòi rồng tuyết cao thấp khác nhau trôi quanh thân, cuốn theo mảnh băng rồi rã"); // prettier-ignore
export const NHAT_VAN_139 = the("sáu võ sĩ bị đóng băng", nhatVan, 2, 7, "Giá lạnh bò trên đất, băng dâng lên nhốt bóng sáu võ sĩ giơ thương, khối băng đông cứng rồi vỡ tung, mảnh băng rơi (vẽ nửa cỡ)"); // prettier-ignore
export const LONG_TUC_HAI_139 = the("vây buồm hổ phách rẽ xoáy nước ngọc", longTucHai, 2, 7, "Chóp vây nhô lên giữa nước gợn, xoáy nước ngọc dâng kín vành, năm vây buồm hổ phách rẽ nước đuổi nhau, bọt tung, rồi lặn xuống (vẽ nửa cỡ)"); // prettier-ignore
