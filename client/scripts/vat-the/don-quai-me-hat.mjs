// ĐÒN QUÁI Mê Hạt Hoang (QUYET_DINH_M3 mục 134, 139.3), MẪU chờ duyệt, chưa nối vào game. Cùng khuôn với `don-quai-2.mjs` của N: mỗi đoạn khai ô, neo, khung, ms, kiểu, và `thap` = các khung giữ lại ở bậc đồ hoạ Thấp.
// Độc Giác Trùng phun theo lối bọ pháo: HAI tuyến dịch tách nhau, xoắn vào nhau trên đường bay, chạm đất thì trộn lại, sôi lên và ĂN MÒN thành hố.
// Nên khác hẳn nọc rắn (một cục nhớt, đọng vũng phẳng): đây có hai dây xoắn, hố thủng viền cháy sáng, hơi phụt thành cột.
// Vẽ hướng sang phải. `phut` ở chỗ đạn rời thân, `dan` đạn đang bay (hai đoạn này quay theo hướng), `trung` nằm trên mặt đất nên không quay.
import { bam, cong, doi, em, kep, mang, net, nhieu } from "../hieu-ung/but.mjs";
import { DON_ME_HAT_2 } from "./don-quai-me-hat-2.mjs";
import { DON_ME_HAT_3 } from "./don-quai-me-hat-3.mjs";
import { moi, TAU, vien } from "./vt-but.mjs";

const { PI, sin, cos, abs, min, hypot, atan2, floor } = Math;
/** [lõi, sáng, chính, sẫm, viền]: dịch vàng chanh, đúng màu túi độc trên lưng con bọ. */
const P = [0xfffff0, 0xf6ff9c, 0xc4ec3c, 0x6c9c18, 0x1c2c0c];
/** Dây thứ hai lục đậm: tách được khỏi dây vàng chanh mà không chìm vào nền cát (hổ phách thì chìm). */
const Q = [0xecffd8, 0xa4f05c, 0x44ac2c, 0x1e6420, 0x0c2210];
const HOI = [0xf2ffd4, 0xbce484, 0x5c8c3c];
const CAT = [0xf4dca4, 0xc89c60, 0x8c6438, 0x442c1c];

const luc = (m, ds, rong, C, mo = 1) =>
  net(
    m,
    ds,
    rong,
    [
      [0.88, C[0], 255],
      [0.66, C[1], 255],
      [0.26, C[2], 255],
      [0.07, C[3], 255],
      [0, C[4], 235],
    ],
    mo,
  );
const quang = (m, ds, rong, c, a = 70) =>
  net(m, ds, rong, [
    [0.45, c, a],
    [0, c, a * 0.45],
  ]);
/** Cụm hơi mép gồ ghề, sáng ở trên. */
const hoi = (m, x, y, r, a, hat) =>
  m.to((u, v) => {
    const h = nhieu(u / 2.4 + hat * 9, v / 2.4, hat);
    const d = hypot(u - x, (v - y) * 1.1) / r + (h - 0.5) * 0.6;
    if (d > 1) return null;
    return [
      (v - y) / r + h * 0.7 < 0 ? HOI[0] : d < 0.7 ? HOI[1] : HOI[2],
      a * (d > 0.75 ? 0.55 : 1),
    ];
  });
/** Giọt dịch: đầu tròn, đuôi nhọn ngược hướng bay. */
const giot = (m, x, y, g, r, C, a = 255) =>
  net(m, [doi(x, y, g + PI, r * 2.8), [x, y]], (t) => 0.7 + t * t * (r + 0.5), [
    [0.76, C[0], a],
    [0.46, C[2], a],
    [0, C[4], a],
  ]);
/** Chớp lệch cánh. */
const chop = (m, x, y, R, n, g0) =>
  m.to((u, v) => {
    const q = (((atan2(v - y, u - x) - g0) / TAU + 2) % 1) * n;
    const i = floor(q);
    const L = R * (0.5 + 0.5 * bam(i, 17));
    const d = hypot(u - x, v - y) / (L * (0.34 + 0.66 * (1 - abs(q - i - 0.5) * 2) ** 2.2));
    return d > 1 ? null : [d < 0.5 ? P[0] : d < 0.78 ? P[1] : P[2], 255];
  });

/** Phụt: hai tuyến bắn ra thành chữ V rồi chụm lại, hơi giật ngược về sau. */
function phut(m, k, { X, Y }) {
  const q = k / 4;
  for (let i = 0; i < 5; i++) {
    const g = PI + (i - 2) * 0.5;
    const r = 5 + 11 * em(-0.2, 1, q);
    hoi(m, ...doi(X, Y, g, r * (0.7 + bam(i, 3) * 0.5)), 3 + 3.4 * q, 210 * (1 - q) ** 0.7, i);
  }
  const [a, b] = [
    [0, 0.55],
    [0, 1],
    [0.3, 1],
    [0.6, 1],
    [0.84, 1],
  ][k];
  const r = [3.4, 4, 3.2, 2.2, 1.4][k];
  for (const [s, C] of [
    [-1, P],
    [1, Q],
  ]) {
    const ds = cong([X - 2, Y], [X + 9, Y + s * 2], [X + 29, Y + s * 13], null, 40).slice(
      floor(a * 40),
      floor(b * 40) + 1,
    );
    if (k < 3) quang(m, ds, () => r + 3, C[2], 80 - k * 15);
    luc(m, ds, (t) => r * (0.45 + 0.55 * sin(PI * (0.15 + t * 0.75))), C);
  }
  if (k === 0) chop(m, X + 2, Y, 13, 7, 0.2);
  for (let i = 0; i < 7; i++) {
    const g = (i - 3) * 0.26 + (bam(i, 5) - 0.5) * 0.2;
    const [x, y] = doi(X, Y, g, 6 + 23 * em(-0.2, 1, q) * (0.55 + bam(i, 6) * 0.5));
    giot(m, x, y, g, 1.5 - q * 0.6, i % 2 ? P : Q, 255 * kep((1 - q) * 2.4 + 0.2));
  }
}

/** Đạn bay: hai tuyến xoắn vào nhau thành dây bện, chụm ở đầu thành hạt dịch sôi hai màu. */
function bay(m, k, { X, Y }) {
  const g = (k / 8) * TAU;
  quang(m, [[X - 20, Y], [X, Y]], (t) => 3 + 7 * t, P[2], 70); // prettier-ignore
  const day = (s, L) =>
    Array.from({ length: 49 }, (_, i) => {
      const t = 1 - i / 48; // 1 = đuôi, 0 = đầu
      const pha = t * 8.4 - g + (s > 0 ? PI : 0);
      return [
        X - 1 - t * L,
        Y + sin(pha) * 5.4 * sin(min(1, t * 1.9) * PI * 0.5) * (1 - t * 0.25),
        cos(pha),
      ];
    });
  // dây khuất vẽ trước, dây nổi vẽ sau: từng khúc đổi chỗ trên dưới nên nhìn ra bện thật
  const doan = [];
  for (const [s, L, C] of [
    [-1, 41, P],
    [1, 37, Q],
  ]) {
    const ds = day(s, L);
    for (let i = 0; i + 6 < ds.length + 5; i += 6) {
      const c = ds.slice(i, i + 8);
      if (c.length > 1) doan.push([c[floor(c.length / 2)][2], c, i / 48, C]);
    }
  }
  doan.sort((a, b) => a[0] - b[0]);
  for (const [z, c, t, C] of doan)
    luc(
      m,
      c,
      () => (0.9 + 2.7 * t) * (z > 0 ? 1.08 : 0.86),
      z > 0 ? C : [C[1], C[2], C[3], C[3], C[4]],
    );
  // giọt văng và hơi bỏ lại phía sau
  for (let i = 0; i < 6; i++) {
    const t = (bam(i, 12) + k / 8) % 1;
    const a = 255 * kep((1 - t) * 2.4) * kep(t * 8);
    giot(
      m,
      X - 9 - t * 30,
      Y + (bam(i, 13) - 0.5) * 20 * (0.5 + t * 0.5),
      0,
      1.7 - t * 0.7,
      i % 2 ? P : Q,
      a,
    );
    if (i < 3) hoi(m, X - 14 - t * 26, Y - 3 - t * 7 + i * 3, 1.6 + t * 2.4, a * 0.5, i);
  }
  const n = moi(m.w, m.h);
  n.to((x, y) => {
    const [u, v] = [x - X, y - Y];
    const a = atan2(v, u);
    const d = hypot(u, v) / (5.6 + 0.5 * sin(a * 3 + g));
    if (d > 1) return null;
    const C = sin(a - g + hypot(u, v) * 0.45) > 0 ? P : Q; // hai màu còn quấy nhau trong hạt
    const s = d + (u * 0.4 + v * 0.9) / 12;
    return [s < 0.3 ? C[0] : s < 0.7 ? C[1] : s < 1.1 ? C[2] : C[3], 255];
  });
  vien(m, n, P[4]);
}

/** Trúng: toé lệch về phía trước, đất bị khoét thành hố có mép cháy sáng, hơi phụt thành ba cột, sôi lụi dần rồi chỉ còn vết cháy. */
function trung(m, k, { X, Y }) {
  const q = k / 9;
  const y0 = Y + 6;
  const R = [7, 12, 15.5, 17, 17.5, 17.5, 17, 16, 14][k];
  const mo = [1, 1, 1, 1, 1, 0.92, 0.78, 0.58, 0.34][k];
  const nong = kep(1.15 - q * 1.15); // độ nóng của mép hố
  // tia toé dính trên đất: thuỳ dài ngắn không đều
  const bien = (a) => 0.66 + 0.34 * bam(floor((a / TAU + 1) * 11) % 11, 61) * (1 + 0.5 * cos(a));
  m.to((x, y) => {
    const [u, v] = [(x - X) / R, (y - y0) / (R * 0.46)];
    const a = atan2(v, u);
    const t = ((a / TAU + 1) * 11) % 1;
    const d = hypot(u, v) / (0.62 + (bien(a) * 0.72 - 0.2) * sin(PI * t) ** 0.7);
    const ho = hypot(u, v) / 0.62 + (nhieu(x / 2.2, y / 1.6, 3) - 0.5) * 0.34;
    if (k > 1 && ho < 1) {
      // lòng hố: vách sau tối, đáy còn dịch sôi
      if (ho > 0.8) return [nong > 0.62 ? P[0] : nong > 0.36 ? P[2] : P[3], 255 * mo];
      if (v < -0.2) return [0x1a120c, 255 * mo];
      const s = nhieu(x / 2.2 + k * 0.7, y / 1.5, 7 + k);
      return [s > 0.66 && nong > 0.25 ? P[1] : s > 0.42 && nong > 0.1 ? P[3] : 0x2c3410, 255 * mo];
    }
    if (d > 1) return null;
    if (d > 0.86) return [v > 0 ? P[4] : P[3], 235 * mo];
    const loang = nhieu(x / 4, y / 2, 5);
    if (q > 0.5) return [loang > 0.55 ? P[3] : 0x3c3c18, 220 * mo];
    return [v < -0.35 ? P[1] : loang > 0.62 ? Q[2] : P[2], 250 * mo];
  });
  if (k === 0) chop(m, X, Y, 17, 9, 0.15);
  // vương miện toé: nghiêng về phía trước, hai màu xen nhau
  if (k < 4)
    for (let i = 0; i < 7; i++) {
      const t = (i / 6 - 0.5) * 2;
      const h = [7, 19, 21, 11][k] * (1 - t * t * 0.5) * (0.6 + bam(i, 21) * 0.5);
      const x = X + t * R * 0.66;
      const c = cong(
        [x, y0 - (1 - t * t) * 2],
        [x + t * 2, y0 - h * 0.6],
        [x + t * 11 + 3, y0 - h],
        null,
        20,
      );
      luc(m, c, (u) => [3, 3.2, 2.4, 1.5][k] * (1 - u * 0.72), i % 2 ? Q : P);
    }
  // giọt bay theo đường ném
  if (k > 0 && k < 7)
    for (let i = 0; i < 12; i++) {
      const t = (k - 0.4) / 6.2;
      const g = PI + (i + 0.5) * (PI / 12);
      const xa = (15 + bam(i, 23) * 11) * (1 + 0.15 * cos(g)) * (i % 4 === 3 ? 0.8 : 1);
      const cao = 12 + 30 * -sin(g) * (0.45 + bam(i, 24) * 0.75);
      const x = X + cos(g) * xa * em(-0.5, 1, t);
      const y = y0 - cao * 4 * t * (1 - t) + t * t * 5;
      const goc = atan2(-(1 - 2 * t), cos(g));
      const a = 255 * kep((1 - t) * 3);
      if (i % 4 === 3)
        mang(
          m,
          [0, 1, 2, 3, 4].map((j) => [
            ...doi(x, y, t * 8 + (j * TAU) / 5, (2.4 - t) * (0.8 + 0.3 * bam(j, i))),
            1,
          ]),
          (u, v) => (v < y ? CAT[0] : CAT[2]),
          CAT[3],
          a,
          0.7,
        );
      else giot(m, x, y, goc, 2.1 - t * 0.8, i % 2 ? P : Q, a);
    }
  // ba cột hơi phụt lên từ hố, lệch nhịp, ngả theo gió
  if (k > 1)
    for (let c = 0; c < 3; c++) {
      const t = kep((k - 1.4 - c * 0.5) / 6);
      if (!t) continue;
      const x = X + (c - 1) * 8 + (bam(c, 31) - 0.5) * 4;
      for (let i = 0; i < 5; i++) {
        const h = (i + 0.6) * (3 + 4.4 * em(0, 0.7, t)) * (c === 1 ? 1.15 : 0.85);
        const a = 220 * (1 - t) ** 0.8 * (1 - i * 0.13) * kep(t * 6);
        if (y0 - h > 5)
          hoi(
            m,
            x + sin(i * 0.9 + k * 0.8 + c) * 1.6 + h * 0.12,
            y0 - 2 - h,
            2 + i * 0.55 + t * 1.6,
            a,
            c * 5 + i,
          );
      }
    }
  // bọt phồng rồi vỡ trong hố
  if (k > 2 && k < 8)
    for (let i = 0; i < 4; i++) {
      const t = (bam(i, 33) + k * 0.31) % 1;
      const [x, y, r] = [X + (bam(i, 34) - 0.5) * 15, y0 + 1 + (bam(i, 35) - 0.5) * 4, 0.8 + 2 * t];
      m.to((u, v) => {
        const d = hypot(u - x, v - y);
        return d > r ? null : [d > r - 0.9 ? P[1] : P[3], 255 * mo];
      });
    }
}

/** Cùng khuôn `MAU_DON` của N. `the` = loài trong bộ quái nhiều khung (chưa có trong `MONSTERS`). */
export const DON_ME_HAT = {
  "DQ-11": {
    ten: "Bọ phun độc",
    loai: "doc_giac_trung",
    he: "doc",
    chu_thich:
      "hai tuyến dịch xoắn vào nhau khi bay; trúng thì toé lên, khoét đất thành hố mép cháy sáng, hơi phụt thành cột",
    phan: [
      { ten: "phụt", kieu: "phut", ve: phut, thap: [1, 3], w: 62, h: 46, neo: [25, 22], khung: 5, ms: 50, xoay: true },
      { ten: "bay", kieu: "dan", ve: bay, thap: [0, 4], w: 56, h: 26, neo: [45, 14], khung: 8, ms: 55, lap: true, xoay: true },
      { ten: "trúng, ăn mòn", kieu: "trung", ve: trung, thap: [0, 2, 4, 7], w: 50, h: 60, neo: [22, 43], khung: 9, ms: 70 },
    ],
  },
  ...DON_ME_HAT_2,
  ...DON_ME_HAT_3,
}; // prettier-ignore

/** Một khung của đoạn `p`. */
export function veDon(p, k) {
  const m = moi(p.w, p.h);
  p.ve(m, k, { X: p.neo[0], Y: p.neo[1], R: p.R });
  return m;
}
