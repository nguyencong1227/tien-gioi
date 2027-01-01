// ĐÒN QUÁI Mê Hạt Hoang, hai loài đánh gần (#3794), MẪU chờ duyệt, chưa nối vào game. Kiểu `dat`: hình mọc từ mặt đất dưới chân người bị đánh, tâm cách quái `cach` px.
// Cát văng dùng nâu sẫm và khói xám tím: cùng màu với nền thì chìm mất.
import { bam, cong, dan, doi, em, kep, mang, net, nhieu } from "../hieu-ung/but.mjs";
import { bui, chop, giotDoc, hon, manh } from "./don-quai-2.mjs";
import { moi, TAU, vien } from "./vt-but.mjs";

const { PI, sin, cos, hypot, atan2, floor } = Math;
const DET = 0.48; // mặt đất nhìn nghiêng

/** [sáng, chính, sẫm, viền] */
const DAT = [0x8e7464, 0x74543e, 0x4c3428, 0x20141a];
const KHOI = [0xf0ecf4, 0xc0b4c0, 0x8c7c88];

// ---- RẮN SỪNG BẬT KHỎI CÁT: đất nứt, hai hàm trồi lên hai bên rồi sập vào nhau như bẫy, cát phụt thành cột; ngoạm xong thì chìm xuống
/** [nanh, da sáng, da, da sẫm, viền, lợi, họng] */
const HAM = [0xffffff, 0xb48098, 0x7c4c64, 0x4c2840, 0x1c0c1c, 0xe02c58, 0x7c0c34];

/** Một hàm đứng, gốc (gx, gy), `s` = bên (-1 trái, 1 phải), `ngả` = góc nghiêng ra ngoài, dài `L`. */
function ham(m, gx, gy, s, nga, L) {
  const g = -PI / 2 + s * nga;
  const vao = g - (s * PI) / 2; // phía lòng miệng
  const o = (t, r) => doi(...doi(gx, gy, g, L * t), vao, r);
  // lưng cong ra ngoài, mũi cúp vào lòng
  const lung = cong(o(0, -7), o(0.42, -12), o(0.84, -6), o(1.02, 6), 30);
  const long = cong(o(0.95, 6), o(0.7, 2.5), o(0.35, 1), o(0, 4), 24);
  mang(m, [...lung, [...o(1.02, 6), 1], ...long], (u, v) => {
    const d = (u - gx) * cos(vao) + (v - gy) * sin(vao);
    const t = ((u - gx) * cos(g) + (v - gy) * sin(g)) / L;
    if (d > -0.4 + t * 2) return d > 1.4 + t * 2 ? HAM[5] : HAM[6];
    const vay = sin(t * 26 + d * 0.9) > 0.55;
    return vay ? HAM[3] : d < -6.2 ? HAM[1] : HAM[2];
  });
  // nanh lớn ở mũi, răng nhỏ dần xuống; hai bên so le để ngậm lại thì cài vào nhau
  const rang = s < 0 ? [[0.9, 13, 2.7], [0.6, 8.5, 2.3], [0.32, 7, 2]] : [[0.75, 11, 2.6], [0.46, 8, 2.2], [0.2, 6, 1.9]]; // prettier-ignore
  for (const [t, R, r] of rang) {
    const c = o(t, t > 0.8 ? 4 : 1.6);
    mang(m, [[...doi(...c, g, r), 1], [...doi(...doi(...c, vao, R), g, -2.4), 1], [...doi(...c, g, -r), 1]], (_u, v) => (v > c[1] + 1 ? 0xd4ccdc : HAM[0]), null, 255, 0.8); // prettier-ignore
  }
}

function ranBat(m, k, { X, Y, R }) {
  const mo = [1, 1, 1, 1, 1, 1, 0.9, 0.62, 0.3][k];
  // hố cát sụt: miệng tối, gờ đất, vết nứt toả ra
  const r = R * [0.5, 0.72, 0.95, 1, 1, 0.98, 0.9, 0.76, 0.6][k];
  for (let i = 0; i < 9; i++) {
    const g = (i / 9) * TAU + bam(i, 31) * 0.5;
    const L = R * [0.75, 1, 1.12, 1.15, 1.15, 1.1, 1, 0.9, 0.75][k] * (0.85 + bam(i, 32) * 0.2);
    const ds = Array.from({ length: 6 }, (_, j) => {
      const [u, v] = doi(0, 0, g + (bam(i, j, 33) - 0.5) * 0.45, (L * j) / 5);
      return [X + u, Y + v * DET];
    });
    net(m, ds, (t) => 1.5 * (1 - t * 0.7), [[0, DAT[3], 230 * mo]]);
  }
  m.to((u, v) => {
    const a = atan2((v - Y) / DET, u - X);
    const d =
      hypot(u - X, (v - Y) / DET) / (r * (0.86 + 0.14 * bam(floor((a / TAU + 1) * 15) % 15, 34)));
    if (d > 1) return null;
    return [d > 0.84 ? (v < Y ? DAT[1] : DAT[0]) : d > 0.72 ? DAT[2] : DAT[3], 235 * mo];
  });
  // hai hàm: há rộng lúc trồi, sập ở khung 3, chìm từ khung 5
  const cao = [0, 15, 35, 37, 36, 27, 12, 0, 0][k];
  const nga = [0, 0.5, 0.52, 0.02, 0.06, 0.1, 0.16][k];
  if (cao) {
    const n = moi(m.w, m.h);
    const chim = 37 - cao;
    // ngậm lại: họng sẫm lấp khe giữa hai hàm
    if (k > 2)
      n.to((u, v) =>
        Math.abs(u - X) < 6 && v > Y - 27 + chim && v < Y + 2 + chim ? [HAM[6], 255] : null,
      );
    for (const s of [-1, 1]) ham(n, X + s * (k < 3 ? 9 : 5), Y + 2 + chim, s, nga, 37);
    // phần dưới miệng hố bị đất che, mép che cong theo hố
    for (let y = 0; y < m.h; y++)
      for (let x = 0; x < m.w; x++) {
        const c = 1 - ((x + 0.5 - X) / (r * 0.8)) ** 2;
        if (y + 0.5 > Y + (c > 0 ? r * 0.7 * DET * c ** 0.5 : -3))
          n.data[(y * m.w + x) * 4 + 3] = 0;
      }
    const o = moi(m.w, m.h);
    vien(o, n, HAM[4]);
    dan(m, o, () => (k === 6 ? 0.8 : 1));
  }
  if (k === 3) chop(m, X, Y - 22, 20, 10, [0xffffff, 0xffc8d8, 0xff3c68], 0.2);
  // cát phụt: đất hòn bay vòng cung, khói cát nở ở chân
  if (k > 0 && k < 8)
    for (let i = 0; i < 14; i++) {
      const t = (k - 0.5) / 7.2;
      const g = -PI * (0.06 + (i / 13) * 0.88);
      const x = X + cos(g) * (R * 0.5 + 15 * t);
      const y = Y + 2 - (18 + 30 * bam(i, 35)) * 4 * t * (1 - t) * (0.5 + 0.5 * -sin(g)) + t * 3;
      hon(m, x, y, (1.5 + bam(i, 36) * 1.7) * (1 - t * 0.4), i + k * 0.8, 255 * kep((1 - t) * 3), DAT); // prettier-ignore
    }
  if (k > 0)
    for (let i = 0; i < 8; i++) {
      const t = (k - 0.6) / 7.6;
      const s = i % 2 ? 1 : -1;
      const x = X + s * (R * 0.45 + (i >> 1) * 2.5 + 7 * em(0, 0.9, t));
      bui(m, x, Y + 3 - (i >> 1) * 1.6 - t * 9, 2.8 + bam(i, 37) * 2 + t * 2, 215 * (1 - t), i, KHOI); // prettier-ignore
    }
}

// ---- LỐC ĐỘC: lốc lục dựng lên dưới chân, dải độc quấn xoắn, lông vũ đen xoay vòng; tan thì lốc đứt từng khoanh, lông rơi
/** [lõi, sáng, chính, sẫm, viền] */
const DOC = [0xf4ffc4, 0xb4ec3c, 0x5cb024, 0x286c20, 0x0c2c14];
const LONG = [0x8c7884, 0x4c3c48, 0x2c2030, 0x100a14];

/** Lông vũ: thân cong hai nửa sáng tối, sống lông nhạt; `lat` 0..1 = bề rộng khi lật. */
function longVu(m, x, y, g, L, lat, a = 255) {
  const r = 0.9 + 1.9 * lat;
  mang(m, [[...doi(x, y, g, L), 1], doi(...doi(x, y, g, L * 0.3), g + PI / 2, r), doi(...doi(x, y, g + PI, L * 0.5), g + PI / 2, r * 0.8), [...doi(x, y, g + PI, L), 1], doi(...doi(x, y, g + PI, L * 0.5), g - PI / 2, r * 0.8), doi(...doi(x, y, g, L * 0.3), g - PI / 2, r)], (u, v) => ((u - x) * -sin(g) + (v - y) * cos(g) > 0 ? LONG[1] : LONG[2]), LONG[3], a, 0.8); // prettier-ignore
  net(m, [doi(x, y, g + PI, L * 1.15), doi(x, y, g, L * 0.6)], () => 0.45, [[0, LONG[0], a]]);
}

function locDoc(m, k, { X, Y, R }) {
  const H = [9, 27, 43, 49, 50, 50, 48, 44, 38][k];
  const tan = kep((k - 5) / 3); // đứt khoanh
  const mo = [1, 1, 1, 1, 1, 1, 0.9, 0.66, 0.34][k];
  const be = (t) => (5.5 + 12.5 * t ** 0.8) * [0.8, 0.95, 1, 1, 1, 1, 1.02, 1.06, 1.1][k];
  const tam = (t) => X + sin(t * 4.2 - k * 0.9) * 2.2 * t;
  // vũng độc xoáy dưới chân
  m.to((u, v) => {
    const a = atan2((v - Y) / DET, u - X);
    const d = hypot(u - X, (v - Y) / DET) / (R * [0.6, 0.85, 1, 1, 1, 1, 0.95, 0.85, 0.7][k]);
    if (d > 0.9 + 0.1 * sin(a * 4 - k)) return null;
    const w = sin(a * 2 - d * 7 + k * 1.3);
    return [d > 0.8 ? DOC[4] : w > 0.5 ? DOC[2] : DOC[3], (d > 0.8 ? 190 : 170) * mo];
  });
  // lông vũ quay quanh lốc: nửa sau vẽ trước thân lốc
  const veLong = (truoc) => {
    for (let i = 0; i < 6; i++) {
      const g = (i / 6) * TAU + k * 0.95;
      if (sin(g) > 0 !== truoc) continue;
      const t = (0.22 + ((i * 0.37) % 0.72)) * (1 - tan * 0.55);
      if (k < 2 && t * 50 > H) continue;
      const r = be(t) + 3 + tan * 3;
      longVu(m, tam(t) + cos(g) * r, Y - t * H + sin(g) * r * 0.3, g + PI / 2 + cos(g) * 0.5 + i, 6.2, Math.abs(sin(g * 1.5 + i)), 255 * mo); // prettier-ignore
    }
  };
  veLong(false);
  // thân lốc: các dải xoắn chạy lên, khe giữa hai dải nhìn xuyên được
  const n = moi(m.w, m.h);
  n.to((u, v) => {
    const t = (Y + 2 - v) / H;
    if (t < 0 || t > 1) return null;
    const b = be(t) * (0.94 + 0.08 * sin(v * 1.1 + k * 2));
    const e = (u - tam(t)) / b;
    if (Math.abs(e) > 1) return null;
    const w = t * 5.2 - e * 0.62 - Math.sqrt(1 - e * e) * 0.34 + k * 0.42;
    const p = ((w % 1) + 1) % 1;
    const khoanh = floor(w - k * 0.42);
    if (tan && bam(khoanh + 9, floor(e * 3) + 5, 61) < tan * 0.75) return null;
    const h = nhieu(u / 3 + k * 2, v / 1.6, 62);
    if (p > 0.44 + h * 0.14) return [DOC[4], 46]; // khe rộng: còn thấy người đứng trong lốc
    return [p < 0.1 ? DOC[0] : p < 0.23 ? DOC[1] : p < 0.38 && e < 0.55 ? DOC[2] : DOC[3], 242];
  });
  const o = moi(m.w, m.h);
  vien(o, n, DOC[4]);
  // cú trúng (khung 2) đặc nhất; từ khung sau, phần lốc trước thân người mờ đi để còn thấy người đứng trong
  if (k > 2)
    for (let y = 0; y < m.h; y++)
      for (let x = 0; x < m.w; x++) {
        const ngang = kep((13 - Math.abs(x + 0.5 - X)) / 5);
        const doc = kep((y + 0.5 - (Y - 36)) / 6);
        o.data[(y * m.w + x) * 4 + 3] *= 1 - 0.45 * ngang * doc;
      }
  dan(m, o, () => mo);
  // miệng lốc loe: vành sáng
  if (k > 0 && k < 7) {
    const b = be(1);
    const ds = Array.from({ length: 31 }, (_, i) => {
      const g = PI * 0.08 + (i / 30) * TAU * 0.9 + k * 1.1;
      return [tam(1) + cos(g) * b, Y + 2 - H + sin(g) * b * 0.26];
    });
    net(m, ds, (t) => 0.5 + 1.5 * sin(PI * t), [[0.5, DOC[0], 255], [0.2, DOC[1], 255], [0, DOC[4], 230]]); // prettier-ignore
  }
  veLong(true);
  if (k === 2) chop(m, X, Y - 18, 17, 9, DOC, 0.4);
  // giọt độc và đất bị hất ra khỏi lốc
  if (k > 0)
    for (let i = 0; i < 9; i++) {
      const t = (((k - 1) / 8 + bam(i, 63)) % 1) * 0.92 + 0.06;
      if (k > 5 && t < (k - 5) * 0.2) continue;
      const s = i % 2 ? 1 : -1;
      const x = X + s * (7 + 18 * t);
      const y = Y - 4 - (22 + bam(i, 64) * 42) * t * (1.25 - t);
      const a = 255 * kep((1 - t) * 3) * mo;
      if (i % 3)
        giotDoc(m, x, y, s > 0 ? -0.5 + t * 1.3 : PI + 0.5 - t * 1.3, 2.2 - t * 0.8, DOC, a);
      else hon(m, x, Y + 2 - 22 * t * (1 - t) * 2, 2 - t * 0.6, i + k, a, DAT);
    }
  if (k > 5)
    for (let i = 0; i < 4; i++)
      manh(m, X - 12 + i * 8, Y - 12 - bam(i, k, 65) * 22, bam(i, k, 66) * TAU, 3.4, 0.9, DOC, 220 * mo); // prettier-ignore
}

export const DON_ME_HAT_3 = {
  "VQ-21": {
    ten: "Rắn sừng bật khỏi cát",
    loai: "sa_giac_xa",
    he: "tho",
    chu_thich: "đất nứt dưới chân, hai hàm nanh trồi lên sập vào nhau như bẫy, cát phụt, rồi chìm xuống",
    phan: [{ ten: "bật đớp", kieu: "dat", ve: ranBat, thap: [1, 2, 4, 7], w: 62, h: 66, neo: [31, 51], khung: 9, ms: 60, R: 22, cach: 23, tam: 45 }],
  },
  "VQ-22": {
    ten: "Kền kền dựng lốc độc",
    loai: "hu_cot_thuu",
    he: "doc",
    chu_thich: "lốc cát độc dựng dưới chân người, lông vũ đen xoay quanh, tan thì đứt từng khoanh",
    phan: [{ ten: "lốc độc", kieu: "dat", ve: locDoc, thap: [1, 3, 5, 8], w: 62, h: 74, neo: [31, 61], khung: 9, ms: 70, R: 20, cach: 25, tam: 45 }],
  },
}; // prettier-ignore
