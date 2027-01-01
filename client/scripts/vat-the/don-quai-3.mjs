// ĐÒN GẦN của quái thường, đợt hai (QUYET_DINH_M3 mục 139, 144): cùng khuôn và cùng luật với sáu bộ mẫu ở `don-quai-2.mjs`, mỗi họ loài một hàm vẽ riêng.
// Vẽ hướng sang phải, không điểm nào vượt `tam` = tầm của loài ngắn nhất trong họ (loài tầm dài hơn thì game dời hình ra trước).
import { bam, cong, cung, doi, em, kep, khuc, mang, net } from "../hieu-ung/but.mjs";
import { bui, chop, giotDoc, hon, luc, manh, quang } from "./don-quai-2.mjs";
import { moi, TAU, vien } from "./vt-but.mjs";

const { PI, sin, cos, hypot, atan2, min } = Math;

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
      const L = 7 + (12 + bam(i, 92) * 12) * em(0, 0.9, s);
      const [u, v] = doi(hx - 4, hy, g, L);
      const a = 255 * kep((1 - s) * 2);
      if (i % 3 === 1)
        hon(m, u, v + s * s * 8, 3.2 - s * 1.2, i + s * 5, a, [P[1], P[2], P[3], P[4]]);
      else manh(m, u, v, g, 5.5 * (1 - s * 0.6), 1.7 * (1 - s * 0.5), P, a);
    }
    for (let i = 0; i < 4; i++)
      bui(m, hx - 12 + i * 8, hy + 15 + bam(i, 93) * 6 - s * 3, 3.5 + s * 4, 150 * (1 - s), i);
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
      for (let v = 0; v < m.h; v++)
        for (let u = 0; u < m.w; u++) {
          const i = (v * m.w + u) * 4;
          const c = (o.data[i] << 16) | (o.data[i + 1] << 8) | o.data[i + 2];
          m.phu(u, v, c, o.data[i + 3] * (k === 4 ? 0.55 : 1));
        }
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

/** Cùng khuôn với `MAU_DON`; `cac_he` = các hệ cần màu riêng, mỗi hệ một hàng khung. */
export const DON_3 = {
  "VQ-12": {
    ten: "Gấu vả", loai: "thiet_bi_hung", he: "tho", cac_he: ["tho", "bang"],
    chu_thich: "cả bàn chân bạt ngang, bốn rãnh vuốt dày, đất đá văng theo tay",
    phan: [{ ten: "vả", kieu: "gan", ve: gauVa, thap: [1, 2, 4, 6], w: 54, h: 82, neo: [1, 44], khung: 8, ms: 50, xoay: true, tam: 51 }],
  },
  "VQ-13": {
    ten: "Cáo cào chéo", loai: "cuu_vi_thien_ho", he: "hoa", cac_he: ["moc", "hoa"],
    chu_thich: "hai nhát mảnh nối nhau, lửa hồn bén dọc vết cào rồi lượn lên",
    phan: [{ ten: "cào chéo", kieu: "gan", ve: caoCao, thap: [1, 3, 5, 6], w: 46, h: 60, neo: [1, 31], khung: 9, ms: 45, xoay: true, tam: 45 }],
  },
  "VQ-14": {
    ten: "Rắn đớp", loai: "bich_lan_xa", he: "moc", cac_he: ["none", "moc", "thuy"],
    chu_thich: "thân chữ S duỗi phắt, hai nanh dài cắm xuống, giọt nhớt văng",
    phan: [{ ten: "đớp", kieu: "gan", ve: ranDop, thap: [1, 2, 4, 6], w: 42, h: 46, neo: [1, 22], khung: 8, ms: 45, xoay: true, tam: 39 }],
  },
}; // prettier-ignore
