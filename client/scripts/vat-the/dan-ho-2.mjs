// Năm họ đạn quái thường đợt hai (#3807), MẪU chờ duyệt, chưa nối vào game. Cùng khuôn và cùng luật với `dan-ho.mjs` (nơi gộp cả chín họ).
import { bam, cong, dan, doi, em, kep, mang, net, nhieu } from "../hieu-ung/but.mjs";
import { bui, chop, hon, luc, manh, quang } from "./don-quai-2.mjs";
import { moi, TAU, vien } from "./vt-but.mjs";
const { PI, sin, cos, hypot, atan2, floor } = Math;
const DET = 0.46;
// ---- U HỒN (hồn ma cầm đèn, quỷ núi tuyết): đốm lửa ma có mặt, đuôi lửa liếm về sau; trúng thì mặt quỷ phình to gào lên rồi tan, lửa nhỏ chạy vòng quanh chân
/** Mặt ma: hai hốc mắt xếch và miệng há; `r` cỡ mặt, `ha` độ há miệng. */
function matMa(m, x, y, r, ha, c, sang, a = 255) {
  for (const s of [-1, 1]) {
    mang(m, [[x + s * r * 0.14, y + r * 0.06, 1], [x + s * r * 0.36, y - r * 0.44], [x + s * r * 0.74, y - r * 0.4, 1], [x + s * r * 0.5, y + r * 0.1]], c, null, a); // prettier-ignore
    if (r > 8) m.sao(x + s * r * 0.42, y - r * 0.14, 1, sang, sang, a);
  }
  m.to((u, v) => (hypot((u - x) / (r * 0.3), (v - y - r * 0.46) / (r * (0.14 + ha * 0.3))) < 1 ? [c, a] : null)); // prettier-ignore
}
function honBay(m, k, { X, Y, P }) {
  const g = (k / 8) * TAU;
  quang(m, [[X - 20, Y], [X, Y]], (t) => 4 + 8 * t, P[2], 70); // prettier-ignore
  // ba lưỡi lửa liếm về sau, chót quăn lên
  for (const [e, L, r] of [
    [-1, 27, 3],
    [1, 25, 2.8],
    [0, 37, 4.4],
  ]) {
    // prettier-ignore
    const ds = Array.from({ length: 31 }, (_, i) => {
      const t = i / 30;
      return [X - 1 - t * L, Y + e * 5.2 * sin(PI * kep(t * 0.9 + 0.1)) - t * t * 3 + sin(t * 5.6 - g + e * 2.1) * 3.4 * t];
    });
    luc(m, ds, (t) => r * (1 - t) ** 0.7 + 0.3, P);
  }
  // tàn hồn rơi lại
  for (let i = 0; i < 6; i++) {
    const t = (bam(i, 72) + k / 8) % 1;
    const a = 255 * kep((1 - t) * 3) * kep(t * 9);
    const [x, y] = [X - 9 - t * 29, Y + (bam(i, 73) - 0.5) * 18 - t * 4];
    net(m, [[x - 2.5, y - 1.5], [x, y]], (u) => 0.3 + 1.2 * u * (1 - t * 0.5), [[0.5, P[0], a], [0, P[2], a]]); // prettier-ignore
  }
  const n = moi(m.w, m.h);
  n.to((u, v) => {
    const [p, q] = [u - X, v - Y];
    const d = hypot(p, q) / (7 + 0.5 * sin(atan2(q, p) * 4 + g));
    if (d > 1) return null;
    const s = d * 0.8 + (q + 3) / 16 + (nhieu(u / 2.4 + cos(g), v / 2.4 + sin(g), 74) - 0.5) * 0.2;
    return [s < 0.5 ? P[0] : s < 0.9 ? P[1] : P[2], 255];
  });
  matMa(n, X + 1, Y - 0.4, 6.4, 0.5 + 0.5 * sin(g), P[4], P[0]);
  vien(m, n, P[4]);
}
function honTrung(m, k, { X, Y, P }) {
  const y0 = Y + 4;
  const mo = [1, 1, 1, 1, 0.95, 0.85, 0.68, 0.46, 0.22][k];
  const R = [8, 14, 18, 20, 21, 21, 21, 21, 20][k];
  // quầng lạnh trên đất, vân như nước đọng
  m.to((u, v) => {
    const d = hypot((u - X) / R, (v - y0) / (R * DET));
    if (d > 1) return null;
    const h = sin(d * 11 - k * 1.1) + (nhieu(u / 3, v / 1.6, 75) - 0.5) * 1.6;
    return [d > 0.88 ? P[3] : h > 0.5 ? P[2] : P[4], (d > 0.88 ? 190 : h > 0.5 ? 170 : 130) * mo];
  });
  // mặt quỷ: phình lên từ chỗ trúng, há miệng gào, trôi lên rồi rã thành dải
  const r = [7, 12, 16, 17.5, 18, 18, 18, 18, 18][k];
  const cy = Y - [3, 9, 14, 17, 19, 20, 21, 22, 23][k];
  const dac = [1, 1, 0.92, 0.55, 0.46, 0.38, 0.27, 0.15, 0][k];
  if (dac) {
    const n = moi(m.w, m.h);
    const ra = kep((k - 3) / 4);
    n.to((u, v) => {
      const [p, w] = [(u - X) / r, (v - cy) / r];
      // đỉnh tròn, dưới thót lại thành các tua
      const be = w < 0.1 ? Math.sqrt(kep(1 - (w - 0.1) ** 2 * 1.25)) : 1 - (w - 0.1) * 0.42;
      const day = 0.85 + 0.35 * sin(p * 9 + k * 1.2);
      if (Math.abs(p) > be * 0.86 || w > day || w < -0.8) return null;
      if (ra && nhieu(u / 2.2, v / 4 + k, 76) < ra * 0.62) return null;
      const s = Math.abs(p) / be + (w + 0.4) * 0.35;
      return [s < 0.45 ? P[0] : s < 0.85 ? P[1] : P[2], 255];
    });
    matMa(n, X, cy, r * 0.92, [0.2, 0.6, 1, 1, 0.95, 0.8, 0.6, 0.4, 0][k], P[4], P[0]);
    const o = moi(m.w, m.h);
    vien(o, n, P[3]);
    dan(m, o, () => dac);
  }
  if (k === 0) chop(m, X, Y - 2, 14, 8, P, 0.2);
  // lửa ma nhỏ chạy vòng quanh chân: nửa trước vẽ sau cùng
  if (k > 0)
    for (const truoc of [false, true])
      for (let i = 0; i < 6; i++) {
        const g = (i / 6) * TAU + k * 0.55;
        if (sin(g) > 0 !== truoc) continue;
        const [x, y] = [X + cos(g) * R * 0.92, y0 + sin(g) * R * DET * 0.9];
        const h = (8 + bam(i, 77) * 4) * [0, 0.6, 1, 1.1, 1, 0.9, 0.75, 0.6, 0.4][k];
        luc(m, cong([x, y], [x + 2.4, y - h * 0.5], [x - 1.5 + sin(k * 1.8 + i) * 2, y - h], null, 14), (t) => 2.5 * (1 - t) ** 0.8 + 0.2, P, mo); // prettier-ignore
      }
}

// ---- VƯỢN NÉM: tảng linh thạch lăn tít, vết nứt phát sáng, đá vụn xoay theo; trúng thì đất lún nứt toả, phiến đá bật dựng, bụi cuộn vành
const NUI = [0xf0e8dc, 0xb8a890, 0x86745e, 0x54443a, 0x221a1c];
/** Tảng đá bảy cạnh quay góc `g`: mặt sáng theo hướng trên, gân sáng màu hệ. */
function tang(m, x, y, r, g, P) {
  const n = moi(m.w, m.h);
  const goc = Array.from({ length: 7 }, (_, i) => r * (0.86 + 0.2 * bam(i, 81)));
  n.to((u, v) => {
    const a = (((atan2(v - y, u - x) - g) / TAU + 2) % 1) * 7;
    const i = floor(a);
    const t = a - i;
    // cạnh thẳng giữa hai đỉnh
    const [r1, r2, b] = [goc[i], goc[(i + 1) % 7], TAU / 7];
    const bien = (r1 * r2 * sin(b)) / (r1 * sin(t * b) + r2 * sin((1 - t) * b));
    const d = hypot(u - x, v - y) / bien;
    if (d > 1) return null;
    // gân nứt: toả từ lõi ra ba đỉnh
    if (i % 2 === 0 && d * r * sin(t * b) < 0.85 && d > 0.12) return [d < 0.6 ? P[0] : P[1], 255];
    if (d < 0.26) return [P[0], 255];
    const huong = g + ((i + 0.5) / 7) * TAU;
    const s = -sin(huong) * 0.7 - cos(huong) * 0.15 + (d > 0.72 ? -0.15 : 0.1);
    return [s > 0.5 ? NUI[0] : s > 0.05 ? NUI[1] : s > -0.45 ? NUI[2] : NUI[3], 255];
  });
  vien(m, n, NUI[4]);
}
function daBay(m, k, { X, Y, P }) {
  const g = (k / 8) * TAU;
  quang(m, [[X - 20, Y], [X, Y]], (t) => 4 + 7 * t, P[2], 75); // prettier-ignore
  // hai vệt linh khí chéo nhau kéo sau tảng đá
  for (const s of [-1, 1]) {
    const ds = Array.from({ length: 29 }, (_, i) => {
      const t = i / 28; // 0 = chót đuôi
      return [X - 36 + t * 32, Y + s * (1.5 + 4.6 * t) + sin((1 - t) * 6 - g + s) * 2.4 * (1 - t)];
    });
    luc(m, ds, (t) => 0.3 + 2.3 * t, P, 0.95);
  }
  for (let i = 0; i < 5; i++) {
    const t = (bam(i, 82) + k / 8) % 1;
    bui(m, X - 9 - t * 27, Y + (bam(i, 83) - 0.5) * 13, 2 + t * 2.4, 170 * kep((1 - t) * 1.6) * kep(t * 7), i); // prettier-ignore
  }
  tang(m, X, Y, 7.4, g, P);
  // đá vụn bay vòng quanh trục
  for (let i = 0; i < 3; i++) {
    const h = g + (i / 3) * TAU;
    hon(m, X - 7 - i * 4, Y + sin(h) * 9.5, 1.9, h);
  }
}
function daTrung(m, k, { X, Y, P }) {
  const q = k / 8;
  const y0 = Y + 4;
  const mo = [1, 1, 1, 1, 1, 0.94, 0.8, 0.56, 0.28][k];
  const R = [9, 16, 20, 21, 21, 21, 21, 21, 20][k];
  // hố lún
  m.to((u, v) => {
    const g = atan2(v - y0, u - X);
    const d = hypot((u - X) / (R * 0.66), (v - y0) / (R * 0.66 * DET)) / (0.88 + 0.12 * bam(floor((g / TAU + 1) * 11) % 11, 84)); // prettier-ignore
    if (d > 1) return null;
    return [d > 0.82 ? (v < y0 ? NUI[3] : NUI[1]) : d > 0.6 ? NUI[3] : NUI[4], 235 * mo];
  });
  // vết nứt toả, lòng nứt còn sáng màu hệ
  const nong = kep(1.25 - q * 1.5);
  for (let i = 0; i < 9; i++) {
    const g = (i / 9) * TAU + bam(i, 85) * 0.4;
    const L = R * (0.85 + bam(i, 86) * 0.3);
    const ds = Array.from({ length: 6 }, (_, j) => {
      const [u, v] = doi(0, 0, g + (bam(i, j, 87) - 0.5) * 0.5, (L * j) / 5);
      return [X + u, y0 + v * DET];
    });
    net(m, ds, (t) => 1.7 * (1 - t * 0.7), [[0, NUI[4], 235 * mo]]);
    if (nong) net(m, ds.slice(1, 5), (t) => 0.9 * (1 - t * 0.6), [[0, nong > 0.6 ? P[0] : P[2], 255 * nong * mo]]); // prettier-ignore
  }
  // phiến đá bật dựng quanh hố, nghiêng ra ngoài; cái sau vẽ trước
  const len = [0, 0.7, 1, 1.04, 1, 0.98, 0.9, 0.74, 0.5][k];
  for (const [e, s, H, be] of [
    [-0.5, -1, 12, 4.4],
    [0.56, -1, 10, 4.4],
    [-1.08, -0.1, 9, 4.6],
    [1.06, 0, 12, 5],
  ]) {
    // prettier-ignore
    if (!len) break;
    const [x, y] = [X + e * 15.5, y0 + s * 6];
    const h = H * len;
    const ng = e * 7 * len;
    const n = moi(m.w, m.h);
    mang(n, [[x - be * 0.8, y + 1, 1], [x + ng - be * 0.35, y - h * 0.82, 1], [x + ng + be * 0.3, y - h, 1], [x + ng * 0.7 + be * 0.75, y - h * 0.5, 1], [x + be * 0.8, y + 1.4, 1]], (u, v) => {
      const t = (y - v) / h;
      const p = u - x - ng * t;
      if (Math.abs(p - sin(t * 7 + e * 5) * 0.8) < 0.5 && t < 0.75 && nong > 0.15) return P[1];
      return p < -0.6 ? (t > 0.7 ? NUI[0] : NUI[1]) : p < 1.2 ? NUI[2] : NUI[3];
    }); // prettier-ignore
    const o = moi(m.w, m.h);
    vien(o, n, NUI[4]);
    dan(m, o, () => mo);
  }
  // chính tảng đá cắm nửa thân xuống đất trước chân, rồi nứt đôi: nhìn là biết bị ném đá, khác vành gai của họ khác
  if (k > 0) {
    const ho = [0, 0, 0, 0.8, 1.8, 2.8, 3.6, 4.2, 4.6][k];
    const n = moi(m.w, m.h);
    const yd = y0 + 6;
    for (const s of [-1, 1]) {
      const t = moi(m.w, m.h);
      tang(t, X + s * ho, yd - 3 + ho * 0.5, 12.5, 0.5 + s * ho * 0.07, P);
      n.to((u, v) => {
        const i = (floor(v) * m.w + floor(u)) * 4;
        const a = t.data[i + 3];
        const khe = X + sin(v * 1.3) * 1.1 + s * ho;
        if (!a || v > yd + 1.5 || (u - khe) * s < 0) return null;
        if (ho && (u - khe) * s < 1.1) return [nong > 0.3 ? P[1] : NUI[4], a];
        return [(t.data[i] << 16) | (t.data[i + 1] << 8) | t.data[i + 2], a];
      });
    }
    dan(m, n, () => mo);
  }
  if (k < 2) chop(m, X, Y - 1, [15, 18][k], 8, P, 0.15);
  // mảnh vỡ của tảng đá văng theo đường ném, lẫn mảnh linh khí
  if (k > 0 && k < 7)
    for (let i = 0; i < 12; i++) {
      const t = (k - 0.4) / 6.2;
      const g = -PI * (0.04 + (i / 11) * 0.92);
      const x = X + cos(g) * (6 + 18 * em(-0.5, 1, t));
      const y = y0 - 2 - (12 + 26 * -sin(g) * (0.35 + bam(i, 88) * 0.7)) * 4 * t * (1 - t) + t * 3;
      const a = 255 * kep((1 - t) * 3);
      if (i % 3) hon(m, x, y, (1.5 + bam(i, 89) * 1.6) * (1 - t * 0.35), i + k, a, NUI);
      else manh(m, x, y, g + t * 4, 3.6 * (1 - t * 0.5), 1.2, P, a);
    }
  // bụi cuộn thành vành sát đất
  if (k > 0)
    for (let i = 0; i < 10; i++) {
      const g = (i / 10) * TAU + 0.2;
      const t = (k - 0.5) / 7.6;
      const r = 8 + 14 * em(-0.35, 0.7, t);
      bui(m, X + cos(g) * r, y0 + sin(g) * r * DET - t * 4, 2.6 + bam(i, 90) * 1.5 + t, 200 * (1 - t) ** 0.9, i); // prettier-ignore
    }
}

// ---- KIẾM KHÍ (kiếm thành tinh): kiếm cổ bay thẳng, hai bóng kiếm trễ nhịp hai bên; trúng thì chém chéo hai nhát, kiếm cắm đứng giữa vòng kiếm khí
/** Kiếm dài `L`, mũi tại (x, y): lưỡi hai mặt, chắn tay, chuôi quấn vải. */
function kiem(m, x, y, g, L, r, P, a = 255, bongMo = false) {
  y += 0.07; // lệch khỏi giữa điểm ảnh: góc quay về 0 không đúng tuyệt đối thì mép lưỡi khỏi nhấp nháy
  const n = moi(m.w, m.h);
  const [c, s] = [cos(g), sin(g)];
  n.to((u, v) => {
    const t = ((x - u) * c + (y - v) * s) / L;
    const e = (v - y) * c - (u - x) * s;
    if (t < 0 || t > 1) return null;
    if (t < 0.7) {
      const rong = r * kep(t * 7) * (0.86 + t * 0.2);
      if (Math.abs(e) > rong) return null;
      if (bongMo) return [Math.abs(e) < rong * 0.45 ? P[0] : P[1], 255];
      return [Math.abs(e) < 0.5 ? P[1] : e < 0 ? 0xffffff : t < 0.12 ? 0xffffff : 0xa8b8d0, 255];
    }
    if (t < 0.76) return Math.abs(e) < r * 2.1 ? [bongMo ? P[1] : P[2], 255] : null;
    if (t < 0.95) return Math.abs(e) < r * 0.5 ? [bongMo ? P[2] : floor(t * 50) % 2 ? 0x8c2430 : 0x54141c, 255] : null; // prettier-ignore
    return Math.abs(e) < r * 0.85 ? [P[2], 255] : null;
  });
  const o = moi(m.w, m.h);
  if (bongMo) o.data.set(n.data);
  else vien(o, n, 0x1c2034);
  dan(m, o, () => a / 255);
}
function kiemBay(m, k, { X, Y, P }) {
  const g = (k / 8) * TAU;
  quang(m, [[X - 30, Y], [X + 4, Y]], (t) => 2 + 6 * t, P[2], 80); // prettier-ignore
  for (const s of [-1, 1])
    kiem(m, X - 7 - 2.5 * sin(g + s), Y + s * (10 + sin(g) * 0.8), 0, 29, 2, P, 215, true);
  // kiếm khí rẽ hai bên mũi
  for (const s of [-1, 1]) {
    const ds = Array.from({ length: 25 }, (_, i) => {
      const t = i / 24;
      return [X + 5 - t * 38, Y + s * (1 + 5 * t ** 0.6) + sin(t * 7 - g) * 0.8 * t];
    });
    luc(m, ds, (t) => 1.9 * (1 - t) ** 0.6 * kep(t * 8) + 0.1, P, 0.9);
  }
  kiem(m, X + 7, Y, sin(g) * 0.03, 40, 2.7, P);
  const t = (k / 8 + 0.2) % 1;
  m.sao(X + 5 - t * 22, Y - 1, 2, P[1], 0xffffff, 255 * sin(PI * t));
}
function kiemTrung(m, k, { X, Y, P }) {
  const q = k / 8;
  const y0 = Y + 4;
  const mo = [1, 1, 1, 1, 1, 0.92, 0.76, 0.5, 0.24][k];
  const R = [7, 13, 18, 21, 22, 22, 22, 22, 21][k];
  // đất bị chém thành hai rãnh chéo, lòng rãnh còn rực; ba cung kiếm khí xoay quanh, đứt dần
  const nong = kep(1.3 - q * 1.5);
  for (const s of [-1, 1]) {
    const L = R * (s < 0 ? 1 : 0.92);
    const ds = [[X - L, y0 - s * L * 0.3], [X - 1, y0 + s * 0.6], [X + L, y0 + s * L * 0.3]]; // prettier-ignore
    net(m, ds, (t) => 0.7 + 2.5 * sin(PI * t), [[0.45, 0x1c1410, 240 * mo], [0, 0x54402c, 215 * mo]]); // prettier-ignore
    if (nong) net(m, ds, (t) => 0.2 + 1.3 * sin(PI * t) * nong, [[0, nong > 0.6 ? P[0] : P[2], 255 * nong]]); // prettier-ignore
  }
  for (let i = 0; i < 3; i++) {
    const dau = k * 0.5 + (i / 3) * TAU;
    const ds = Array.from({ length: 21 }, (_, j) => {
      const g = dau - (1 - j / 20) * 1.35 * (1 - q * 0.5);
      return [X + cos(g) * R, y0 + sin(g) * R * DET];
    });
    luc(m, ds, (t) => 2 * sin(PI * t) * (1 - q * 0.5), P, mo);
  }
  // hai nhát chém chéo nối nhau
  for (const [i, [a, b, c]] of [
    [
      [-20, -27],
      [4, -16],
      [19, 3],
    ],
    [
      [20, -25],
      [-3, -14],
      [-19, 4],
    ],
  ].entries()) {
    // prettier-ignore
    const t0 = k - i;
    if (t0 < 0 || t0 > 4) continue;
    const ds = cong([X + a[0], Y + a[1]], [X + b[0], Y + b[1]], [X + c[0], Y + c[1]], null, 40);
    const c0 = ds.slice([0, 0, 8, 18, 28][t0], [24, 41, 41, 41, 41][t0]);
    luc(m, c0, (t) => [3, 3.4, 2.4, 1.5, 0.8][t0] * sin(PI * (0.06 + 0.88 * t)), P, 1 - t0 * 0.12);
  }
  // kiếm cắm: rơi xuống giữa vòng, rung, rồi rã thành điểm sáng
  if (k > 0) {
    const roi = [0, 13, 3][k] ?? 0;
    const g = PI / 2 + (k > 2 && k < 6 ? (sin(k * 2.7) * 0.2) / (k - 1) : 0);
    kiem(m, X + 10, y0 + 1 - roi, g, 33, 2.6, P, 255 * kep((1.02 - q) * 2.9));
  }
  if (k === 2) chop(m, X + 10, y0, 13, 8, P, 0.2);
  if (k > 2)
    for (let i = 0; i < 10; i++) {
      const t = kep((k - 2.6 - bam(i, 91)) / 5);
      if (!t) continue;
      m.sao(X + 10 + (bam(i, 92) - 0.5) * 16, y0 - 4 - bam(i, 93) * 20 - t * 9, t < 0.5 ? 1 : 0, P[1], P[0], 255 * (1 - t)); // prettier-ignore
    }
  if (k > 0 && k < 6)
    for (let i = 0; i < 8; i++) {
      const t = k / 6;
      const g = -PI * (0.05 + (i / 7) * 0.9);
      manh(m, X + cos(g) * (9 + 15 * t), y0 - 3 + sin(g) * 25 * t * (1.2 - t), g, 4 * (1 - t * 0.6), 0.9, P, 255 * kep((1 - t) * 3)); // prettier-ignore
    }
}

// ---- NHẬT LUÂN (linh thể nắng): bánh xe nắng mười hai nan xoay tít kéo vệt sáng; trúng thì cột nắng giáng, vành nan trải trên đất rồi nguội dần
function nhatBay(m, k, { X, Y, P }) {
  const g = (k / 8) * (TAU / 6); // mười hai nan: quay hai nan là khép vòng
  const n8 = (k / 8) * TAU;
  quang(m, [[X - 22, Y], [X, Y]], (t) => 4 + 9 * t, P[1], 75); // prettier-ignore
  for (const [e, L] of [
    [-1, 29],
    [0, 39],
    [1, 31],
  ]) {
    // prettier-ignore
    const ds = Array.from({ length: 25 }, (_, i) => {
      const t = i / 24; // 0 = chót đuôi
      return [X - L + t * (L - 2), Y + e * 5.4 * t ** 0.6 + sin((1 - t) * 5 - n8 + e) * 1.5 * (1 - t)];
    });
    luc(m, ds, (t) => 0.3 + (e ? 1.9 : 3) * t, P, 0.95);
  }
  for (let i = 0; i < 6; i++) {
    const t = (bam(i, 101) + k / 8) % 1;
    m.sao(X - 9 - t * 29, Y + (bam(i, 102) - 0.5) * 21, t < 0.5 ? 1 : 0, P[1], P[0], 255 * kep((1 - t) * 2.5) * kep(t * 9)); // prettier-ignore
  }
  const n = moi(m.w, m.h);
  n.to((u, v) => {
    const d = hypot(u - X, v - Y);
    const a = (((atan2(v - Y, u - X) + g) / TAU + 2) * 12) % 1;
    const i = floor(((atan2(v - Y, u - X) + g) / TAU + 2) * 12) % 2;
    const nan = 1 - Math.abs(a - 0.5) * 2;
    if (d < 2.6) return [0xffffff, 255];
    if (d < 3.7) return [P[3], 255];
    if (d < 5.2) return [d < 4.5 ? P[0] : P[1], 255];
    if (d < 6.6 + (i ? 0.9 : 0) && nan > (d - 5) / 3) return [i ? P[2] : P[1], 255];
    return null;
  });
  vien(m, n, P[4]);
}
function nhatTrung(m, k, { X, Y, P }) {
  const q = k / 8;
  const y0 = Y + 4;
  const mo = [1, 1, 1, 1, 0.97, 0.88, 0.72, 0.48, 0.22][k];
  const R = [8, 15, 20, 22, 22.5, 22.5, 22.5, 22, 21][k];
  const nguoi = kep((k - 3) / 4);
  // nhật luân trải trên đất: lõi, vành, mười hai nan nhọn dài ngắn xen nhau
  m.to((u, v) => {
    const [a, b] = [u - X, (v - y0) / DET];
    const d = hypot(a, b) / R;
    const t = ((atan2(b, a) + k * 0.07) / TAU + 2) * 12;
    const nan = 1 - Math.abs((t % 1) - 0.5) * 2;
    const dai = floor(t) % 2 ? 1 : 0.8;
    const C =
      nguoi > 0.6 ? [P[2], P[3], P[3], 0x54402c] : nguoi > 0.2 ? [P[1], P[2], P[3], P[3]] : P;
    if (d < 0.3) return [d > 0.25 ? C[3] : C[0], 240 * mo];
    if (d < 0.44) return [d > 0.4 ? C[3] : C[1], 240 * mo];
    if (d > dai || nan < (d - 0.42) / (dai - 0.42)) return null;
    return [nan - (d - 0.42) / (dai - 0.42) < 0.16 ? P[4] : t % 1 < 0.5 ? C[1] : C[2], 235 * mo];
  });
  // cột nắng: bung ở khung 1-2 rồi khép thành sợi, rìa có tia
  const rong = [5, 12, 9, 5.5, 3, 1.4][k];
  if (rong) {
    const a = [235, 230, 190, 145, 130, 110][k];
    m.to((u, v) => {
      if (v > y0 || v < 3) return null;
      const e =
        Math.abs(u - X + sin(v * 0.5 + k) * 0.5) / (rong * (0.75 + 0.25 * kep((y0 - v) / 30)));
      const mep = kep((v - 3) / 10);
      if (e > 1) return null;
      // rìa vàng sẫm: lõi trắng chìm hẳn trên nền tuyết nếu không có viền
      return [e < 0.3 ? 0xffffff : e < 0.55 ? P[0] : e < 0.8 ? P[1] : P[2], a * mep];
    });
    for (let i = 0; i < 4; i++) {
      const x = X + (i - 1.5) * rong * 1.15;
      const h = 14 + bam(i, k, 103) * 18;
      if (k < 4) net(m, [[x, y0 - 4], [x, y0 - 4 - h]], (t) => 1.1 * (1 - t), [[0.3, P[1], 230], [0, P[2], 200]]); // prettier-ignore
    }
  }
  if (k < 2) chop(m, X, y0 - 3, [15, 20][k], 12, P, 0.1);
  // tàn nắng bay lên
  if (k > 1)
    for (let i = 0; i < 12; i++) {
      const t = kep((k - 1.5 - bam(i, 104) * 1.5) / 5.4);
      if (!t || t >= 1) continue;
      const x = X + (bam(i, 105) - 0.5) * 38 + sin(t * 6 + i) * 2;
      m.sao(x, y0 - 2 - t * (16 + bam(i, 106) * 16), i % 3 ? 1 : 2, t < 0.5 ? P[1] : P[2], P[0], 255 * (1 - t)); // prettier-ignore
    }
  if (q > 0.5) for (let i = 0; i < 4; i++) bui(m, X + (i - 1.5) * 9, y0 - 3 - (k - 4) * 2.4 - bam(i, 107) * 4, 2.6 + k * 0.25, 110 * (1 - q) + 10, i); // prettier-ignore
}

// ---- HỒ BĂNG (cáo sương): hoa tuyết sắc cạnh kéo ba đuôi cáo bằng sương giá; trúng thì gai băng mọc thành chùm, ba đuôi sương quét vòng rồi băng vỡ
const BANG_MO = [0xffffff, 0xe4fbff, 0xa8e4f4, 0x5c9cc8, 0x1c3c64];
function bangBay(m, k, { X, Y, P }) {
  const g = (k / 8) * TAU;
  quang(m, [[X - 22, Y], [X, Y]], (t) => 4 + 8 * t, P[2], 70); // prettier-ignore
  for (const [s, L, r] of [
    [-1, 33, 2.3],
    [1, 33, 2.3],
    [0, 41, 2.9],
  ]) {
    // prettier-ignore
    // đuôi cáo bằng sương: phồng ở giữa, lông tua, chót trắng
    const ds = Array.from({ length: 33 }, (_, i) => {
      const t = i / 32;
      return [X - 2 - t * L, Y + s * 13.5 * t ** 0.9 * (1 - t * 0.25) + sin(t * 5.2 - g + s * 1.1) * 2.6 * t];
    });
    net(m, ds, (t) => r * (0.5 + 0.95 * sin(PI * t ** 1.15)) * (1 - t * 0.3) * (0.86 + 0.28 * (floor(t * 11) % 2)), [[0.7, BANG_MO[1], 255], [0.34, BANG_MO[2], 250], [0.1, BANG_MO[3], 240], [0, BANG_MO[4], 205]]); // prettier-ignore
  }
  for (let i = 0; i < 6; i++) {
    const t = (bam(i, 111) + k / 8) % 1;
    m.sao(X - 9 - t * 33, Y + (bam(i, 112) - 0.5) * 24 + t * 3, t < 0.5 ? 1 : 0, P[1], 0xffffff, 255 * kep((1 - t) * 2.5) * kep(t * 9)); // prettier-ignore
  }
  // hoa tuyết sáu cánh xoay một phần sáu vòng là khép
  const n = moi(m.w, m.h);
  const q = g / 6;
  for (let i = 0; i < 6; i++) {
    const h = q + (i / 6) * TAU;
    mang(n, [[...doi(X, Y, h, 7.6), 1], [...doi(X, Y, h + 0.42, 4.6), 1], [...doi(X, Y, h + 0.52, 2), 1], [...doi(X, Y, h - 0.52, 2), 1], [...doi(X, Y, h - 0.42, 4.6), 1]], (u, v) => ((u - X) * -sin(h) + (v - Y) * cos(h) < 0 ? 0xffffff : P[2]), null, 255, 0.9); // prettier-ignore
  }
  n.to((u, v) => (hypot(u - X, v - Y) < 2.7 ? [u + v < X + Y ? 0xffffff : P[1], 255] : null));
  vien(m, n, P[4]);
}
function bangTrung(m, k, { X, Y, P }) {
  const y0 = Y + 4;
  const mo = [1, 1, 1, 1, 1, 0.94, 0.8, 0.55, 0.26][k];
  const R = [8, 15, 20, 21.5, 22, 22, 22, 21, 20][k];
  // mảng băng trên đất: mép gãy khúc, vân nứt trắng
  m.to((u, v) => {
    const [a, b] = [(u - X) / R, (v - y0) / (R * DET)];
    const g = atan2(b, a);
    const d = hypot(a, b) / (0.78 + 0.22 * bam(floor((g / TAU + 1) * 12) % 12, 113));
    if (d > 1) return null;
    const van = Math.abs(sin(g * 3 + sin(d * 5) * 0.7)) * d * R;
    return [d > 0.88 ? P[3] : van < 1.2 ? 0xffffff : nhieu(u / 3, v / 1.6, 114) > 0.55 ? P[1] : P[2], (d > 0.88 ? 230 : 200) * mo]; // prettier-ignore
  });
  // ba đuôi sương quét vòng quanh lúc mới trúng
  if (k < 6)
    for (let i = 0; i < 3; i++) {
      const dau = k * 1.05 + (i / 3) * TAU;
      const ds = Array.from({ length: 27 }, (_, j) => {
        const g = dau - (1 - j / 26) * 1.7;
        const r = R * (0.8 + 0.25 * (j / 26));
        return [X + cos(g) * r, y0 - 4 - i * 2 - k * 1.3 + sin(g) * r * DET];
      });
      net(m, ds, (t) => 3.3 * sin(PI * (0.08 + 0.84 * t)) * (1 - k * 0.11), [[0.6, BANG_MO[0], 235], [0.25, BANG_MO[1], 225], [0, BANG_MO[3], 200]], 1 - k * 0.13); // prettier-ignore
    }
  // gai băng: cụm lệch hai bên, mọc nhanh, đứng rồi vỡ từ ngọn
  const len = [0.15, 0.7, 1.06, 1, 1, 0.97, 0.72, 0.4, 0.16][k];
  for (const [e, s, H, be, ng] of [
    [-0.4, -1, 15, 4.4, -2],
    [0.44, -1, 17, 4.6, 3],
    [-0.9, 0, 25, 5.4, -7],
    [-0.62, 0.5, 15, 4, -3],
    [0.94, 0.1, 22, 5.2, 7],
    [0.64, 0.6, 12, 4, 4],
    [-0.1, 1, 7, 4.4, -1],
  ]) {
    // prettier-ignore
    const [x, y] = [X + e * 16, y0 + s * 6];
    const h = H * len;
    const n = moi(m.w, m.h);
    mang(n, [[x - be * 0.7, y, 1], [x + ng * len * 0.6 - be * 0.6, y - h * 0.62, 1], [x + ng * len, y - h, 1], [x + ng * len * 0.7 + be * 0.55, y - h * 0.56, 1], [x + be * 0.7, y + 0.8, 1]], (u, v) => {
      const p = u - x - (ng * len * (y - v)) / h;
      return p < -be * 0.22 ? 0xffffff : p < be * 0.16 ? P[1] : (y - v) / h > 0.6 ? P[2] : P[3];
    }); // prettier-ignore
    const o = moi(m.w, m.h);
    vien(o, n, P[4]);
    dan(m, o, () => mo);
  }
  if (k < 2) chop(m, X, Y - 2, [13, 17][k], 6, P, 0);
  // mảnh băng vỡ rơi, tuyết lất phất
  if (k > 4)
    for (let i = 0; i < 10; i++) {
      const t = (k - 4.5) / 4;
      const e = (bam(i, 116) - 0.5) * 2;
      manh(m, X + e * (15 + 8 * t), y0 - (9 + bam(i, 117) * 15) * (1 - t * t), i * 1.3 + t * 5, 3.4 * (1 - t * 0.5), 1.2, P, 255 * kep((1 - t) * 2.5)); // prettier-ignore
    }
  if (k > 0)
    for (let i = 0; i < 8; i++) {
      const t = (k - 0.5) / 7.8;
      const g = -PI * (0.05 + (i / 7) * 0.9);
      m.sao(X + cos(g) * (9 + 16 * em(-0.4, 0.8, t)), Y - 6 + sin(g) * 20 * em(-0.5, 0.6, t) + t * t * 15, t < 0.6 ? 1 : 0, P[1], 0xffffff, 240 * kep((1 - t) * 2)); // prettier-ignore
    }
}
export const DAN_HO_2 = {
  "DQ-18": {
    ten: "U hồn",
    loai: { hai_u_linh: "am", han_son_quy: "bang" },
    chu_thich: "đốm lửa ma có mặt, đuôi lửa liếm về sau; trúng thì mặt quỷ phình to gào lên rồi rã, lửa nhỏ chạy quanh chân",
    phan: [
      { ten: "bay", kieu: "dan", ve: honBay, thap: [0, 4], w: 60, h: 32, neo: [46, 17], khung: 8, ms: 55, lap: true },
      { ten: "trúng, quỷ gào", kieu: "trung", ve: honTrung, thap: [0, 2, 4, 7], w: 56, h: 62, neo: [28, 46], khung: 9, ms: 65 },
    ],
  },
  "DQ-19": {
    ten: "Vượn ném",
    loai: { vien_linh: "moc", thong_ty_vien: "kim", thinh_kinh_bach_vien: "tho" },
    chu_thich: "tảng linh thạch lăn tít, vết nứt phát sáng theo hệ; trúng thì tảng đá cắm xuống đất nứt đôi, phiến đá bật quanh, bụi cuộn vành",
    phan: [
      { ten: "bay", kieu: "dan", ve: daBay, thap: [0, 4], w: 56, h: 32, neo: [44, 16], khung: 8, ms: 55, lap: true },
      { ten: "trúng, bật đá", kieu: "trung", ve: daTrung, thap: [0, 2, 4, 7], w: 62, h: 58, neo: [31, 42], khung: 9, ms: 60 },
    ],
  },
  "DQ-20": {
    ten: "Kiếm khí",
    loai: { kiem_linh: "kim" },
    chu_thich: "kiếm cổ bay thẳng, hai bóng kiếm trễ nhịp hai bên; trúng thì chém chéo hai nhát, kiếm cắm xuống đất rồi rã",
    phan: [
      { ten: "bay", kieu: "dan", ve: kiemBay, thap: [0, 4], w: 58, h: 36, neo: [44, 18], khung: 8, ms: 50, lap: true },
      { ten: "trúng, chém chéo", kieu: "trung", ve: kiemTrung, thap: [0, 2, 4, 7], w: 58, h: 60, neo: [29, 43], khung: 9, ms: 60 },
    ],
  },
  "DQ-21": {
    ten: "Nhật luân",
    loai: { hao_quang_linh: "kim" },
    chu_thich: "bánh xe nắng mười hai nan xoay tít; trúng thì cột nắng giáng xuống, vành nan trải trên đất rồi nguội dần",
    phan: [
      { ten: "bay", kieu: "dan", ve: nhatBay, thap: [0, 4], w: 58, h: 30, neo: [44, 15], khung: 8, ms: 55, lap: true },
      { ten: "trúng, cột nắng", kieu: "trung", ve: nhatTrung, thap: [0, 1, 4, 7], w: 58, h: 58, neo: [29, 42], khung: 9, ms: 60 },
    ],
  },
  "DQ-22": {
    ten: "Hồ băng",
    loai: { suong_ho: "bang" },
    chu_thich: "hoa tuyết sắc cạnh kéo ba đuôi cáo bằng sương; trúng thì gai băng mọc thành chùm, đuôi sương quét vòng rồi băng vỡ",
    phan: [
      { ten: "bay", kieu: "dan", ve: bangBay, thap: [0, 4], w: 62, h: 40, neo: [48, 20], khung: 8, ms: 55, lap: true },
      { ten: "trúng, mọc gai", kieu: "trung", ve: bangTrung, thap: [0, 2, 4, 7], w: 62, h: 58, neo: [31, 42], khung: 9, ms: 60 },
    ],
  },
}; // prettier-ignore
