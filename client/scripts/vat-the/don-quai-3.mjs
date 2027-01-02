// ĐÒN GẦN của quái thường, đợt hai (QUYET_DINH_M3 mục 139, 144): cùng khuôn và cùng luật với sáu bộ mẫu ở `don-quai-2.mjs`, mỗi họ loài một hàm vẽ riêng.
// Vẽ hướng sang phải, không điểm nào vượt `tam` = tầm của loài ngắn nhất trong họ (loài tầm dài hơn thì game dời hình ra trước).
import { bam, cong, cung, doi, em, kep, khuc, mang, net } from "../hieu-ung/but.mjs";
import { bui, chop, giotDoc, hon, luc, MAU, manh, quang } from "./don-quai-2.mjs";
import { moi, TAU, vien } from "./vt-but.mjs";

const { PI, sin, cos, hypot, atan2, abs, ceil, floor, min, max } = Math;

/** Dán màn phụ lên `m` với độ đục `mo` (cả hình mờ đều, không chồng đậm). */
export function dan(m, o, mo = 1) {
  for (let i = 0; i < o.data.length; i += 4) {
    const c = (o.data[i] << 16) | (o.data[i + 1] << 8) | o.data[i + 2];
    m.phu((i / 4) % m.w, floor(i / 4 / m.w), c, o.data[i + 3] * mo);
  }
}

// ---- GẤU VẢ: cả bàn chân to bạt ngang, năm vuốt kéo một dải dày; đất đá văng theo tay
/** Bàn chân gấu hiện bằng khí: lòng bàn, bốn ngón, vuốt. `g` = hướng ngón. */
function banChan(m, x, y, g, c, P, a = 255) {
  const n = moi(m.w, m.h);
  const dem = [[x, y, 8 * c, 9.5 * c]];
  for (let i = 0; i < 4; i++) {
    const h = g + (i - 1.5) * 0.52;
    dem.push([...doi(x, y, h, 11.5 * c), 4 * c, 3.5 * c]);
  }
  n.to((u, v) => {
    for (const [i, [px, py, rx, ry]] of dem.entries()) {
      const [du, dv] = [u - px, v - py];
      const d = hypot((du * cos(g) + dv * sin(g)) / rx, (-du * sin(g) + dv * cos(g)) / ry);
      if (d > 1) continue;
      const s = d * 0.6 + (du * 0.35 + dv * 0.9) / (i ? 9 : 17);
      return [s < 0.12 ? P[0] : s < 0.46 ? P[1] : s < 0.82 ? P[2] : P[3], a];
    }
    return null;
  });
  for (let i = 0; i < 4; i++) {
    const h = g + (i - 1.5) * 0.5;
    const [u, v] = doi(x, y, h, 14.5 * c);
    mang(n, [[...doi(u, v, h, 7 * c), 1], doi(u, v, h + PI / 2, 2.1 * c), doi(u, v, h - PI / 2, 2.1 * c)], () => P[0], P[3], a, 0.8); // prettier-ignore
  }
  vien(m, n, P[4]);
}
function gauVa(m, k, { X, Y, P, tam }) {
  const g0 = -1.15;
  const g1 = 0.72;
  const goc = [-1.15, -0.45, 0.4, 0.72][k];
  if (k === 0) {
    banChan(m, ...doi(X, Y, g0, tam - 24), g0 + 0.5, 0.85, P, 235);
    for (let i = 0; i < 3; i++) {
      const c = cung(X, Y, tam - 12 - i * 9, tam - 12 - i * 9, g0 - 0.3, g0 + 0.05, 12);
      net(m, c, (t) => 0.4 + 1.1 * t, [[0, P[1], 200]]);
    }
    return;
  }
  const q = kep((k - 3) / 5);
  const mo = kep((1 - q) * 1.5);
  // dải quét: bốn rãnh vuốt dày, khoét rỗng dần từ đuôi
  const dau = k < 3 ? goc : g1;
  const duoi = k < 3 ? g0 - 0.1 : g0 + (g1 - g0) * (0.1 + q * 0.62);
  if (k < 5)
    m.to((u, v) => {
      const r = hypot(u - X, v - Y);
      const g = atan2(v - Y, u - X);
      if (r > tam - 3 || r < tam - 33 || g > dau || g < duoi) return null;
      return [P[2], 105 * ((g - duoi) / (dau - duoi + 0.01)) * mo];
    });
  for (let i = 0; i < 4; i++) {
    const r = tam - 5 - i * 8.2;
    const c = cung(X, Y, r, r, duoi + i * 0.05, dau - i * 0.03, 50);
    const day = [0, 3.6, 4, 3.5, 2.9, 2.3, 1.7, 1.1][k] * (i === 1 || i === 2 ? 1.12 : 0.9);
    luc(m, c, (t) => day * sin(PI * (0.04 + t * 0.86)) ** 0.8, P, mo);
  }
  if (k < 3) banChan(m, ...doi(X, Y, goc, tam - 25), goc + 0.45, 1, P);
  if (k > 1) {
    // trúng: chớp ở giữa tầm, đất đá và khí văng theo chiều bạt (xuống dưới, ra trước)
    const s = (k - 2) / 6;
    const [hx, hy] = doi(X, Y, 0.3, tam - 17);
    if (k === 2) chop(m, hx, hy, 17, 9, P, 0.1);
    for (let i = 0; i < 9; i++) {
      const g = 0.1 + i * 0.26 + (bam(i, 91) - 0.5) * 0.3;
      const L = 7 + (11 + bam(i, 92) * 10) * em(0, 0.9, s);
      const [u, v] = doi(hx - 4, hy, g, L);
      const a = 255 * kep((1 - s) * 2);
      if (i % 3 === 1)
        hon(m, u, v + s * s * 4, 3.2 - s * 1.2, i + s * 5, a, [P[1], P[2], P[3], P[4]]);
      else manh(m, u, v, g, 5.5 * (1 - s * 0.6), 1.7 * (1 - s * 0.5), P, a);
    }
    for (let i = 0; i < 4; i++)
      bui(m, hx - 12 + i * 8, hy + 14 + bam(i, 93) * 4 - s * 4, 3.5 + s * 2.5, 150 * (1 - s), i);
  }
}

// ---- CÁO CÀO CHÉO: hai nhát mảnh nối nhau thành chữ X, mỗi nhát hai vuốt; tàn lửa hồn rời đầu vuốt lượn lên
function caoCao(m, k, { X, Y, P, tam }) {
  const cx = X + tam - 18;
  const nhat = [
    cong([cx - 14, Y - 20], [cx + 7, Y - 9], [cx + 11, Y + 19], null, 60),
    cong([cx - 15, Y + 16], [cx + 9, Y + 8], [cx + 12, Y - 19], null, 60),
  ];
  for (const [i, ds0] of nhat.entries()) {
    const t = k - i * 2; // nhát sau chậm hai khung
    if (t < 0) continue;
    const dau = [0.55, 1][t] ?? 1;
    const duoi = [0, 0, 0.1, 0.28, 0.5, 0.68, 0.82, 0.9, 0.94][t];
    const day = [2.4, 3.8, 3.3, 2.6, 2, 1.4, 1.1, 0.9, 0.8][t];
    for (const lech of [1, 0]) {
      const ds = khuc(ds0, duoi, dau).map(([u, v]) => [u - lech * 5, v + lech * (i ? -6 : 6)]);
      const r = (s) => day * (lech ? 0.55 : 1) * sin(PI * (0.06 + s * 0.84)) ** 0.8;
      if (t < 4 && !lech) quang(m, ds, (s) => r(s) + 3.5, P[2], 80 - t * 16);
      luc(m, ds, r, P, t > 4 ? 0.7 : 1);
    }
    if (t < 2) m.sao(...khuc(ds0, duoi, dau).at(-1), 3, P[1], P[0]);
  }
  if (k === 3) chop(m, cx + 4, Y + 1, 14, 7, P, 0.6);
  if (k > 4)
    for (let i = 0; i < 4; i++) {
      // đốm hồn hỏa: đầu tròn, đuôi vểnh, lượn lên
      const s = (k - 5) / 4;
      const g = [-2.75, -2.1, -0.9, 2.5][i];
      const L = 14 + (6 + bam(i, 97) * 4) * em(0, 0.9, s);
      const x = cx + cos(g) * L + sin(s * 5 + i * 2) * 2;
      const y = Y + 4 + sin(g) * L * 0.8 - s * 7;
      const a = 255 * kep((1 - s) * 2);
      net(m, [[x + 3, y - 8], [x - 1, y - 4], [x, y]], (t) => 0.5 + 2.7 * t * (1 - s * 0.45), [[0.72, P[0], a], [0.42, P[1], a], [0.14, P[2], a], [0, P[4], a]]); // prettier-ignore
    }
}

// ---- RẮN ĐỚP: thân chữ S duỗi phắt, hai cặp nanh cong khép lại ở đầu tầm; để lại hai vết cắm và giọt nhớt
function ranDop(m, k, { X, Y, P, tam }) {
  const cx = X + [14, 20, tam - 13][min(k, 2)];
  const mo = kep(1.15 - kep((k - 3) / 5));
  // vệt phóng: dợn sóng lúc lấy đà, căng thẳng lúc trúng, rồi đứt dần từ đuôi
  if (k < 7) {
    const song = [7, 4.5, 0.8, 1, 1.8, 2.6, 3.2][k];
    const goc = [0, 0, 0, 0.2, 0.42, 0.6, 0.76][k];
    const than = Array.from({ length: 41 }, (_, i) => {
      const t = goc + ((1 - goc) * i) / 40;
      return [X + (cx - X - 1) * t, Y + sin(t * TAU + 0.5) * song * (1 - t * 0.6)];
    });
    if (k < 4) quang(m, than, (t) => 3 + 4 * t, P[2], 80);
    luc(m, than, (t) => [2.6, 3.2, 3.8, 2.8, 2.1, 1.5, 1][k] * (0.2 + 0.8 * t), P, mo);
  }
  if (k === 2) chop(m, cx + 1, Y, 15, 9, P, 0.25);
  if (k < 5) {
    // hai hàm: lợi cong dày và cặp nanh; `ho` = nửa khoảng há
    const ho = [9, 13, 2.5, 2, 4][k];
    for (const s of [-1, 1]) {
      const n = moi(m.w, m.h);
      const y = Y + s * ho;
      const loi = cong([cx - 8, y + s * 1], [cx, y + s * 7], [cx + 9, y + s * 1.5], null, 24);
      net(n, loi, (t) => 1.2 + 2 * sin(PI * t), [[0.72, P[1], 255], [0.34, P[2], 255], [0, P[3], 255]]); // prettier-ignore
      for (const [dx, R] of [
        [6, s < 0 ? 12 : 8],
        [-1, s < 0 ? 7 : 5],
      ])
        // prettier-ignore
        mang(
          n,
          [
            [cx + dx - 2, y + s * 3, 1],
            [cx + dx + 1.2, y - s * R * 0.4],
            [cx + dx - 2.4, y - s * R, 1],
            [cx + dx - 1.6, y - s * R * 0.3],
            [cx + dx - 4.6, y + s * 3, 1],
          ],
          (u) => (u > cx + dx - 2 ? 0xffffff : P[1]),
          null,
          255,
          0.8,
        );
      const o = moi(m.w, m.h); // dán qua màn phụ để cả hàm mờ đều
      vien(o, n, P[4]);
      dan(m, o, k === 4 ? 0.55 : 1);
    }
  }
  if (k > 2) {
    // hai vết cắm còn sáng, giọt nhớt văng ra rồi rơi
    const q = (k - 3) / 5;
    for (const dx of [-3, 4]) {
      m.sao(cx + dx, Y + 1, q < 0.5 ? 2 : 1, P[2], P[0], 255 * mo);
      net(m, [[cx + dx, Y + 1], [cx + dx - 0.5, Y + 3 + q * 9]], (t) => 0.8 + 1 * t, [[0.5, P[1], 255 * mo], [0, P[3], 255 * mo]]); // prettier-ignore
    }
    for (let i = 0; i < 7; i++) {
      const g = -2.75 + i * 0.4;
      if (k === 3 && i % 2) continue;
      const t = kep(q * 0.95 + 0.08 + bam(i, 98) * 0.3);
      const x = cx + cos(g) * 19 * t - 2;
      const y = Y - 3 + sin(g) * 27 * t + t * t * 26;
      giotDoc(m, x, y, atan2(sin(g) * 20 + 44 * t, cos(g) * 14), 2.7 - t, P, 255 * kep((1.1 - t) * 2.6)); // prettier-ignore
    }
  }
}

// ---- SÓI CẮN GIẬT: hai hàm dài răng cưa táp lại, ngoạm rồi giật ngược, xé ra ba đường rách lởm chởm
function soiCan(m, k, { X, Y, P, tam }) {
  const ho = [0.5, 0.72, 0.1, 0.06, 0.1][k]; // góc há
  const giat = [-5, -1, 0, -4, -7][k] ?? 0; // ngoạm xong giật lùi
  const gx = X + tam - 27 + giat;
  if (k > 2) {
    // đường rách: gãy khúc, ruột tối, kéo theo chiều giật
    const q = (k - 3) / 5;
    for (let i = 0; i < 3; i++) {
      const y = Y - 9 + i * 9;
      const ds = Array.from({ length: 9 }, (_, j) => [
        X + tam - 4 - j * 3.1 - i,
        y + (i - 1) * j * 0.5 + (bam(j, i, 101) - 0.5) * 4.5 - j * 0.5,
      ]);
      const c = khuc(ds, q * 0.55, kep(0.5 + q * 2.5));
      luc(m, c, (t) => (2.6 - q * 1.5) * sin(PI * (0.1 + t * 0.85)), P, kep((1 - q) * 1.7));
    }
  }
  if (k < 5)
    for (const s of [1, -1]) {
      const n = moi(m.w, m.h);
      const g = s * ho;
      const L = s < 0 ? 25 : 22;
      const trong = g - (s * PI) / 2;
      const goc = [gx, Y + s * 2];
      const mui = doi(...goc, g, L);
      // mõm: thuôn, mép trong thẳng, lưng cong
      const lung = cong(doi(...goc, trong, -6.5), doi(...doi(...goc, g, L * 0.6), trong, -6), mui, null, 20); // prettier-ignore
      mang(
        n,
        [...lung.map(([u, v], i) => (i % 20 ? [u, v] : [u, v, 1])), [...goc, 1]],
        (u, v) => {
          const d = (u - goc[0]) * cos(trong) + (v - goc[1]) * sin(trong);
          return d > -1.6 ? P[3] : d > -4 ? P[2] : P[1];
        },
        null,
        255,
        0.8,
      );
      // nanh lớn sát mũi, răng cưa nhỏ dần vào trong
      for (const [t, R, r] of [
        [0.84, s < 0 ? 9.5 : 8, 2],
        [0.62, 4.5, 1.7],
        [0.43, 5, 1.8],
        [0.24, 3.8, 1.6],
      ]) {
        // prettier-ignore
        const c = doi(...goc, g, L * t + (s > 0 ? -2.5 : 0));
        mang(n, [[...doi(...c, g, r), 1], [...doi(...doi(...c, trong, R), g, -1), 1], [...doi(...c, g, -r), 1]], () => 0xffffff, null, 255, 0.8); // prettier-ignore
      }
      const o = moi(m.w, m.h);
      vien(o, n, P[4]);
      dan(m, o, k === 4 ? 0.5 : 1);
    }
  if (k === 2) chop(m, X + tam - 13, Y, 16, 9, P, 0.4);
  if (k > 1)
    for (let i = 0; i < 8; i++) {
      const q = (k - 2) / 6;
      const g = -2.6 + i * 0.75;
      const L = 9 + 15 * em(0, 0.9, q) * (0.7 + bam(i, 102) * 0.5);
      const [x, y] = doi(X + tam - 15, Y, g, L);
      manh(m, x, y + q * q * 7, g, 4.6 * (1 - q * 0.7), 1.3, P, 255 * kep((1 - q) * 2));
    }
}

// ---- GIAO LONG QUẬT ĐUÔI: đuôi vảy có vây quất vòng từ trên xuống, kéo màn nước / băng, đập tung toé
function giaoQuat(m, k, { X, Y, P, tam }) {
  const gd = [-1.25, -0.55, 0.42, 0.7][k] ?? 0.7;
  const q = kep((k - 3) / 5);
  const mo = kep((1 - q) * 1.5);
  // màn nước: dải cong có sóng, rách dần từ đuôi
  if (k > 0) {
    const g1 = k < 3 ? gd : 0.72;
    const g0 = k < 3 ? gd - [0, 0.6, 1.5][k] : -1.1 + q * 1.3;
    for (let i = 0; i < 4; i++) {
      const r = tam - 4 - i * 6;
      const c = cung(X, Y, r, r, g0 + i * 0.1, g1 - i * 0.05, 44).map(([u, v], j) =>
        doi(u, v, atan2(v - Y, u - X), -1 - sin(j * 0.45 + i * 2 + k) * (0.6 + q * 2)),
      );
      const day = [0, 2.6, 3.4, 3.2, 2.6, 2, 1.5, 1.1, 0.8][k] * [1.15, 0.9, 0.7, 0.5][i];
      luc(m, c, (t) => day * sin(PI * (0.05 + t * 0.85)) ** 0.8, P, mo * (1 - i * 0.14));
    }
  }
  if (k < 4) {
    // đuôi: khúc thuôn cong, vảy so le, chót có vây quạt
    const n = moi(m.w, m.h);
    const R = tam - 14;
    const ds = cong([X + 1, Y], doi(X, Y, gd - 0.75, R * 0.72), doi(X, Y, gd, R), null, 48);
    const day = (t) => 5.4 * (1 - t * 0.62);
    net(n, ds, day, [[0.66, P[1], 255], [0.3, P[2], 255], [0, P[3], 255]]); // prettier-ignore
    for (let j = 5; j < 44; j += 5) {
      const [u, v] = ds[j];
      n.phu(u + (j % 2), v - 1, P[3]);
      n.phu(u + 1 + (j % 2), v, P[3]);
    }
    const [a, b] = [ds.at(-4), ds.at(-1)];
    const g = atan2(b[1] - a[1], b[0] - a[0]);
    for (const [d, L] of [[-0.75, 10], [0, 12.5], [0.75, 10]]) // prettier-ignore
      mang(n, [[...doi(...b, g + d, L), 1], doi(...doi(...b, g + d, L * 0.45), g + d + PI / 2, 2.6), [...b, 1], doi(...doi(...b, g + d, L * 0.45), g + d - PI / 2, 2.6)], (u, v) => ((u - b[0]) * -sin(g + d) + (v - b[1]) * cos(g + d) > 0 ? P[2] : P[0]), null, 255, 0.8); // prettier-ignore
    const o = moi(m.w, m.h);
    vien(o, n, P[4]);
    dan(m, o, k === 3 ? 0.5 : 1);
  }
  if (k > 1) {
    const s = (k - 2) / 6;
    const [hx, hy] = doi(X, Y, 0.42, tam - 15);
    if (k === 2) chop(m, hx, hy, 16, 9, P, 0.2);
    for (let i = 0; i < 8; i++) {
      const g = -2.5 + i * 0.5;
      const t = kep(s + 0.24 + bam(i, 104) * 0.16);
      const x = hx + cos(g) * (25 + bam(i, 103) * 8) * t;
      const y = hy + sin(g) * 34 * t + 34 * t * t;
      const a = 255 * kep((1 - s) * 2.2);
      if (i % 3) giotDoc(m, x, y, atan2(sin(g) * 34 + 68 * t, cos(g) * 22), 3 - t * 1.2, P, a);
      else manh(m, x, y, g + t * 3, 5 * (1 - s * 0.5), 2, P, a);
    }
  }
}

// ---- THỎ ĐÁ: hai bàn chân sau bật thẳng, vòng khí dẹt, cỏ đất tung lên
function thoDa(m, k, { X, Y, P, tam }) {
  const hx = X + [8, 17, tam - 9, tam - 10, tam - 12, tam - 14][k];
  if (k < 4)
    for (const s of [-1, 1]) {
      const y = Y + s * 7;
      for (let i = 0; i < 2; i++)
        net(m, [[X + 1 + i * 4, y + i * 3 - 1.5], [hx - 7, y + i * 3 - 1.5]], (t) => 0.5 + 1.3 * t, [[0.5, P[0], 220], [0, P[2], 200]], k === 3 ? 0.5 : 1); // prettier-ignore
      // một cẳng chân duỗi thẳng, cuối là bàn chân dựng đứng: gan bàn quay về phía bị đá, ba ngón ở trên
      const n = moi(m.w, m.h);
      const fx = hx + (s > 0 ? 1 : -2);
      const g = [fx - 1, y + 3];
      mang(n, [[max(X + 1, fx - 15), Y + s * 5.5 - 1], [g[0], g[1] - 3.2], [g[0], g[1] + 2.4], [max(X + 1, fx - 15), Y + s * 5.5 + 4]], (u, v) => (v < y + 1.5 ? P[0] : P[1]), null, 255, 0.8); // prettier-ignore
      n.to((u, v) => {
        const [du, dv] = [u - fx + (v - y) * 0.16, v - y];
        const ngon = [-6, -3.2, -0.6].some((e, i) => hypot(du - 2.4 + i * 0.3, dv - e) < 1.7);
        if (!ngon && hypot(du / 3, (dv + 0.4) / 6.6) > 1) return null;
        return [du > 1.8 ? 0xf2a898 : du > 0.4 ? P[1] : P[0], 255];
      });
      for (const e of [-4.6, -1.9]) n.phu(fx + 3, y + e, P[3]); // kẽ ngón
      const o = moi(m.w, m.h);
      vien(o, n, P[4]);
      dan(m, o, k === 3 ? 0.5 : 1);
    }
  if (k === 2) chop(m, hx + 1, Y, 13, 8, P, 0.3);
  if (k > 1) {
    const q = (k - 2) / 4;
    const r = 6 + 8 * em(0, 0.9, q);
    for (const [a, b] of [[-1.2, -0.2], [0.3, 1.3], [1.9, 2.6], [3.6, 4.5]]) // prettier-ignore
      luc(m, cung(hx - 1, Y, r * 0.62, r, a, b, 18), (t) => (2.4 - q * 1.5) * sin(PI * (0.1 + t * 0.8)), P, kep((1 - q) * 1.6)); // prettier-ignore
    for (let i = 0; i < 5; i++) {
      const g = -2.6 + i * 0.5;
      const t = q + 0.15;
      hon(m, hx - 3 + cos(g) * 14 * t, Y + 6 + sin(g) * 26 * t + 24 * t * t, 2 - q * 0.8, i + q * 4, 255 * kep((1 - q) * 2)); // prettier-ignore
    }
  }
}
// ---- ĐAO TRẢM: lưỡi đao hiện rõ bổ chéo, kéo trăng khuyết dày ở mũi, gió lưỡi cắt đôi rồi vỡ thành mảnh thép
function daoTram(m, k, { X, Y, P, tam }) {
  const gd = [-1.35, -0.7, 0.35, 0.62][k] ?? 0.62;
  const q = kep((k - 3) / 5);
  const mo = kep((1 - q) * 1.5);
  if (k > 0) {
    const dau = k < 3 ? gd : 0.66;
    const duoi = k < 3 ? gd - [0, 0.6, 1.65][k] : -1.2 + q * 1.25;
    const rong = [0, 11, 17, 14, 10, 7, 4.5, 3][k];
    // trăng khuyết: mép ngoài tròn đúng tầm, mép trong khoét sâu dần về đuôi
    m.to((u, v) => {
      const r = hypot(u - X, v - Y);
      const g = atan2(v - Y, u - X);
      if (g < duoi || g > dau) return null;
      const t = (g - duoi) / (dau - duoi);
      const day = rong * sin(PI * (0.06 + t * 0.82)) ** 0.9;
      const e = (tam - 2 - r) / day;
      if (e < 0 || e > 1) return null;
      return [
        e < 0.14 ? P[1] : e < 0.44 ? P[0] : e < 0.7 ? P[1] : P[2],
        (e > 0.7 ? 130 : 250) * mo,
      ];
    });
    const vn = cung(X, Y, tam - 1.5, tam - 1.5, duoi, dau, 50);
    net(m, vn, () => 0.8, [[0, P[3], 230]], mo);
    // vết chém sẫm chạy giữa lưỡi gió khi nó bắt đầu tách
    if (k > 3 && k < 7)
      net(m, cung(X, Y, tam - 7, tam - 7, duoi + 0.1, dau - 0.1, 40), (t) => 1.3 * sin(PI * t), [[0, P[4], 220]], mo); // prettier-ignore
  }
  if (k < 4) {
    const n = moi(m.w, m.h);
    const at = (r, e) => doi(...doi(X, Y, gd, r), gd + PI / 2, e);
    const R = tam - 5;
    // lưỡi: sống thẳng, bụng cong, mũi vát
    mang(n, [[...at(13, -1.8), 1], [...at(R - 7, -2.4), 1], [...at(R, 1.5), 1], at(R - 9, 4), at(26, 3.2), [...at(13, 1.8), 1]], (u, v) => ((u - X) * -sin(gd) + (v - Y) * cos(gd) > 1.3 ? P[0] : (u - X) * -sin(gd) + (v - Y) * cos(gd) > -0.6 ? P[1] : P[2]), null, 255, 0.8); // prettier-ignore
    mang(n, [[...at(11, -4), 1], [...at(13, -4), 1], [...at(13, 4), 1], [...at(11, 4), 1]], () => P[3], null, 255, 0.8); // prettier-ignore
    const o = moi(m.w, m.h);
    vien(o, n, P[4]);
    dan(m, o, k === 3 ? 0.45 : 1);
  }
  if (k > 1) {
    const s = (k - 2) / 6;
    const [hx, hy] = doi(X, Y, 0.12, tam - 15);
    if (k === 2) chop(m, hx, hy, 17, 6, P, 0.9);
    for (let i = 0; k > 2 && i < 7; i++) {
      const g = -0.9 + i * 0.5;
      const L = 8 + (13 + bam(i, 111) * 8) * em(0, 0.9, s);
      const [x, y] = doi(hx - 5, hy, g, L);
      manh(m, x, y, g + s * 2, 6 * (1 - s * 0.6), 1.6, P, 255 * kep((1 - s) * 2));
    }
  }
}

// ---- TƯỢNG ĐẤM: nắm đấm đá tảng thúc thẳng, vòng ép không khí dẹt, đá ở nắm tay vỡ ra
/** Đá mộc của tượng không mang hệ: bảng đỏ `none` tô lên nắm đấm thì ra gạch nung. */
const DA_MOC = [0xffffff, 0xe4e2d4, 0xaaa898, 0x66665e, 0x24262a];
function tuongDam(m, k, { X, Y, P: mau, tam }) {
  const P = mau === MAU.none ? DA_MOC : mau;
  const hx = X + [11, 20, tam - 13, tam - 14, tam - 15, tam - 15, tam - 15, tam - 15][k];
  const q = kep((k - 2) / 5);
  if (k > 0 && k < 5)
    for (let i = 0; i < 4; i++) {
      // vệt gió thẳng sau nắm đấm
      const y = Y - 9 + i * 6;
      const x0 = X + 1 + bam(i, 112) * 8 + (k > 2 ? (k - 2) * 7 : 0);
      if (x0 < hx - 10)
        net(m, [[x0, y], [hx - 8, y]], (t) => 0.4 + 1.7 * t, [[0.55, P[0], 235], [0, P[2], 210]], k > 2 ? 0.6 : 1); // prettier-ignore
    }
  if (k > 1 && k < 7) {
    // vòng ép: hai cung dẹt lệch nhau nở ra quanh chỗ đấm, đứt ở giữa
    const r = [0, 0, 10, 16, 20, 22, 23][k];
    for (const [a, b] of [[-1.5, -0.35], [0.45, 1.45], [1.75, 2.9], [3.4, 4.5]]) // prettier-ignore
      luc(m, cung(hx + 1, Y, r * 0.5, r, a, b, 22), (t) => (3.4 - q * 2.4) * sin(PI * (0.08 + t * 0.84)), P, kep((1 - q) * 1.7)); // prettier-ignore
  }
  if (k < 4) {
    // nắm đấm vuông vức: mặt đốt ngón, kẽ ngón, ngón cái đè ngang, mặt trên hắt sáng
    const n = moi(m.w, m.h);
    const c = [0.85, 0.95, 1, 1][k];
    const t = (a, b) => [hx + a * c, Y + b * c];
    mang(
      n,
      [
        [...t(-11, -8), 1],
        [...t(5, -10), 1],
        [...t(10, -7), 1],
        [...t(11, 7), 1],
        [...t(6, 10), 1],
        [...t(-10, 8), 1],
      ],
      (u, v) => {
        // prettier-ignore
        const [a, b] = [(u - hx) / c, (v - Y) / c];
        if (a > 4 && (abs(b + 4.5) < 0.7 || abs(b) < 0.7 || abs(b - 4.5) < 0.7)) return P[4];
        if (abs(a - 4) < 0.6) return P[3];
        if (b < -6.5) return P[0];
        const s = b * 0.06 + (bam(floor(a / 2.4) + 20, floor(b / 2.4) + 20, 113) - 0.5) * 0.5;
        return a > 4 ? (s < 0.15 ? P[1] : P[2]) : s < 0 ? P[2] : P[3];
      },
      null,
      255,
      0.8,
    );
    // vết rạn nhỏ toả từ mép sau: nét ngắn rời nhau, không gấp khúc (gấp khúc thì trông như chữ)
    for (const [a, b, u, v] of [[-10, -3, -5, -2], [-9, 4, -4, 6]]) net(n, [t(a, b), t(u, v)], (e) => 0.9 - 0.5 * e, [[0, P[4], 255]]); // prettier-ignore
    const o = moi(m.w, m.h);
    vien(o, n, P[4]);
    dan(m, o, k === 3 ? 0.6 : 1);
  }
  if (k === 2) chop(m, hx + 9, Y, 15, 9, P, 0.3);
  if (k > 2)
    for (let i = 0; i < 9; i++) {
      const s = (k - 2) / 6;
      const g = -2.5 + i * 0.56;
      const t = s + 0.14;
      const x = hx + 2 + cos(g) * 24 * t;
      const y = Y + sin(g) * 30 * t + 26 * t * t;
      hon(m, x, y, 3.6 - (i % 3) * 0.8 - s * 1.2, i + s * 6, 255 * kep((1 - s) * 2), [P[1], P[2], P[3], P[4]]); // prettier-ignore
    }
  if (k > 2)
    for (let i = 0; i < 3; i++)
      bui(m, hx - 9 + i * 9, Y + 12 - bam(i, 114) * 5, 3.5 + q * 4, 140 * (1 - q), i);
}

// ---- THI QUỶ: ba bàn tay ma trồi từ đất chộp lấy, đất rách ra, âm khí bốc; tay chìm lại để hố đen
function tayMa(m, k, { X, Y, P, R }) {
  const det = 0.5;
  const mo = k < 6 ? 1 : [0.85, 0.6, 0.35][k - 6];
  // hố âm khí loang trên đất
  const r = R * [0.45, 0.75, 0.95, 0.95, 0.92, 0.9, 0.82, 0.7, 0.55][k];
  m.to((u, v) => {
    const a = atan2((v - Y) / det, u - X);
    const d = hypot(u - X, (v - Y) / det) / (r * (0.88 + 0.12 * sin(a * 5 + k * 0.5)));
    if (d > 1) return null;
    return [d > 0.86 ? P[2] : d > 0.7 ? P[3] : P[4], (d > 0.86 ? 200 : 225) * mo];
  });
  const cao = [0, 11, 27, 30, 29, 23, 13, 4, 0][k];
  const nam = [0, 0, 0, 0.55, 0.75, 0.75, 0.75, 0.6, 0.6][k]; // 0 xoè, 1 nắm
  for (const [dx, dy, c, ng] of [
    [-17, -2, 0.72, -0.12],
    [17, 0, 0.78, 0.12],
    [0, 4, 1, 0.04],
  ]) {
    // prettier-ignore
    const h = cao * c;
    if (h < 3) continue;
    const n = moi(m.w, m.h);
    const [gx, gy] = [X + dx, Y + dy];
    const g = -PI / 2 + ng * (1 - nam * 3);
    const co = doi(gx, gy, g, h * 0.62);
    net(n, cong([gx, gy], doi(gx, gy, -PI / 2, h * 0.35), co, null, 20), (t) => (2.9 - 1.3 * sin(PI * t * 0.8)) * c, [[0.78, P[0], 255], [0.5, P[1], 255], [0.1, P[2], 255], [0, P[3], 255]]); // prettier-ignore
    n.to((u, v) => {
      const d = hypot(u - co[0], v - co[1]) / (3.6 * c);
      return d > 1 ? null : [u + v < co[0] + co[1] - 1 ? P[1] : d < 0.8 ? P[2] : P[3], 255];
    });
    if (h > 9)
      for (let i = 0; i < 4; i++) {
        // ngón dài khẳng khiu, hai đốt, chót nhọn; nắm lại thì đốt ngoài gập vào
        const e = (i - 1.5) * (0.62 - nam * 0.1);
        const a = doi(...co, g + e, 7 * c);
        const b = doi(...a, g + e * (1 - nam) + (i < 2 ? 1 : -1) * nam * 1.5, 6.5 * c);
        net(n, [co, a, b], (t) => (1.3 - 0.9 * t) * c + 0.3, [[0.5, i % 2 ? P[0] : P[1], 255], [0, i % 2 ? P[1] : P[2], 255]]); // prettier-ignore
      }
    // phần dưới miệng hố bị đất che
    for (let v = ceil(gy); v < m.h; v++)
      for (let u = 0; u < m.w; u++) n.data[(v * m.w + u) * 4 + 3] = 0;
    const o = moi(m.w, m.h);
    vien(o, n, P[4]);
    dan(m, o, mo);
  }
  if (k === 3) chop(m, X, Y - 17, 15, 8, P, 0.2);
  if (k > 0 && k < 5)
    for (let i = 0; i < 8; i++) {
      // đất bật lên quanh miệng hố
      const g = -PI + (i * PI) / 7;
      const t = (k - 0.6) / 4.4;
      hon(m, X + cos(g) * R * (0.55 + 0.4 * t), Y + sin(g) * 34 * t * (1 - t) * 1.6 + 3, 2.4 - t, i + k, 255 * kep((1 - t) * 3)); // prettier-ignore
    }
  if (k > 2)
    for (let i = 0; i < 4; i++) {
      // âm khí bốc thành sợi
      const t = (bam(i, 115) + k * 0.17) % 1;
      const x = X - 15 + i * 10;
      const y = Y - 2 - t * 22;
      const a = 230 * (1 - t) * mo;
      net(m, [[x, y + 7], [x + 2.5 * sin(k + i), y + 3], [x - 2 * sin(k + i), y - 3]], (w) => 2 * sin(PI * (0.1 + w * 0.8)), [[0.5, P[1], a], [0, P[2], a]]); // prettier-ignore
    }
}

/** Cùng khuôn với `MAU_DON`; `cac_he` = các hệ cần màu riêng, mỗi hệ một hàng khung. */
export const DON_3 = {
  "VQ-12": {
    ten: "Gấu vả", loai: "thiet_bi_hung", he: "tho", cac_he: ["tho", "bang"],
    chu_thich: "cả bàn chân bạt ngang, bốn rãnh vuốt dày, đất đá văng theo tay",
    phan: [{ ten: "vả", kieu: "gan", ve: gauVa, thap: [1, 2, 4, 6], w: 54, h: 88, neo: [1, 48], khung: 8, ms: 50, xoay: true, tam: 51 }],
  },
  "VQ-13": {
    ten: "Cáo cào chéo", loai: "cuu_vi_thien_ho", he: "hoa", cac_he: ["moc", "hoa"],
    chu_thich: "hai nhát mảnh nối nhau, lửa hồn bén dọc vết cào rồi lượn lên",
    phan: [{ ten: "cào chéo", kieu: "gan", ve: caoCao, thap: [1, 3, 5, 6], w: 46, h: 60, neo: [1, 31], khung: 9, ms: 45, xoay: true, tam: 45 }],
  },
  "VQ-14": {
    ten: "Rắn đớp", loai: "bich_lan_xa", he: "moc", cac_he: ["none", "moc", "thuy", "tho"],
    chu_thich: "thân chữ S duỗi phắt, hai nanh dài cắm xuống, giọt nhớt văng",
    phan: [{ ten: "đớp", kieu: "gan", ve: ranDop, thap: [1, 2, 4, 6], w: 48, h: 46, neo: [7, 22], khung: 8, ms: 45, xoay: true, tam: 39 }],
  },
  "VQ-15": {
    ten: "Sói cắn giật", loai: "xich_diem_lang", he: "hoa", cac_he: ["none", "thuy", "hoa", "phong"],
    chu_thich: "hai hàm răng cưa táp lại, ngoạm rồi giật ngược, xé ra ba đường rách",
    phan: [{ ten: "cắn", kieu: "gan", ve: soiCan, thap: [1, 2, 4, 6], w: 46, h: 54, neo: [1, 27], khung: 8, ms: 50, xoay: true, tam: 43 }],
  },
  "VQ-16": {
    ten: "Giao long quật đuôi", loai: "han_giao_ho_ve", he: "bang", cac_he: ["thuy", "bang"],
    chu_thich: "đuôi vảy có vây quất vòng, kéo màn nước hoặc băng, đập tung toé",
    phan: [{ ten: "quật", kieu: "gan", ve: giaoQuat, thap: [1, 2, 4, 6], w: 64, h: 82, neo: [13, 44], khung: 8, ms: 50, xoay: true, tam: 49 }],
  },
  "VQ-17": {
    ten: "Thỏ đá", loai: "tho", he: "none", cac_he: ["none"],
    chu_thich: "hai bàn chân sau bật thẳng, vòng khí dẹt, đất tung lên",
    phan: [{ ten: "đá", kieu: "gan", ve: thoDa, thap: [1, 2, 4], w: 46, h: 36, neo: [7, 18], khung: 6, ms: 55, xoay: true, tam: 37 }],
  },
  "VQ-18": {
    ten: "Đao trảm", loai: "am_binh", he: "am", cac_he: ["kim", "hoa", "am"],
    chu_thich: "lưỡi đao bổ chéo kéo trăng khuyết, gió lưỡi cắt đôi rồi vỡ thành mảnh thép",
    phan: [{ ten: "chém", kieu: "gan", ve: daoTram, thap: [1, 2, 4, 6], w: 56, h: 90, neo: [5, 50], khung: 8, ms: 45, xoay: true, tam: 49 }],
  },
  "VQ-19": {
    ten: "Tượng đấm", loai: "thach_quy", he: "tho", cac_he: ["none", "kim", "moc", "tho"],
    chu_thich: "nắm đấm đá tảng thúc thẳng, vòng ép không khí, đá vỡ văng ra",
    phan: [{ ten: "đấm", kieu: "gan", ve: tuongDam, thap: [1, 2, 4, 6], w: 48, h: 54, neo: [1, 27], khung: 8, ms: 50, xoay: true, tam: 45 }],
  },
  "VQ-20": {
    ten: "Tay ma", loai: "cuong_thi", he: "am", cac_he: ["none", "tho", "am"],
    chu_thich: "ba bàn tay trồi khỏi hố đen chộp lại, âm khí bốc, rồi chìm xuống",
    phan: [{ ten: "chộp", kieu: "dat", ve: tayMa, thap: [1, 2, 4, 6], w: 60, h: 50, neo: [30, 37], khung: 9, ms: 50, R: 21, cach: 24, tam: 45 }],
  },
}; // prettier-ignore
