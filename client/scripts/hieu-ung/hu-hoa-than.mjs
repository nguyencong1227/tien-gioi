// HIỆU ỨNG RIÊNG TỪNG CHIÊU, 35 chiêu còn thiếu, LÔ 2 (#2870): sáu chiêu Hóa Thần (bậc 5), HU-100 .. HU-105. Quy ước như `hu-nhap-mon.mjs`.
// Chiêu bậc cao nên hào nhoáng hơn lô 1 (QUYET_DINH_M3 mục 102.6): hình lớn hơn, nhiều lớp hơn, vẫn giữ mỗi tờ <= 0,8 MB ảnh giải nén.
// Riêng HU-104 tầm thật 200 px vẽ ở 0,65 tầm cho vừa trần đó, game phóng lên. Tất định.
import {
  bac3,
  bam,
  cong,
  cung,
  dan,
  doi,
  gay,
  giot,
  kep,
  khuc,
  Man,
  moTren,
  mang,
  net,
  nhieu,
  Truong,
} from "./but.mjs";
import { chiecLa } from "./hu-nhap-mon.mjs";

const { PI, cos, sin, hypot, max, min, floor, abs, atan2 } = Math;
const TAU = PI * 2;

/** Lông vũ bằng gió theo sống `ds`: râu lông hai bên ngả về ngọn, có khe tách; `W` nửa rộng. */
function longVu(m, ds, W, C, mo, hat) {
  const N = ds.length - 1;
  const [vien, than] = [new Truong(m.w, m.h), new Truong(m.w, m.h)];
  for (let i = floor(N * 0.16); i <= N; i++) {
    const t = i / N;
    const [a, b] = [ds[max(0, i - 1)], ds[min(N, i + 1)]];
    const g = atan2(b[1] - a[1], b[0] - a[0]);
    for (const s of [-1, 1]) {
      if (bam(floor(i / 5), s + 3, hat) < 0.16 && t < 0.86) continue; // khe tách của lông
      const L = W * sin(PI * kep((t - 0.1) / 0.94) ** 0.75) ** 0.8 * (s < 0 ? 1 : 0.8);
      if (L < 1.2) continue;
      const giua = doi(...ds[i], g + s * 0.95, L * 0.6);
      const dau = doi(...giua, g + s * 0.45, L * 0.55);
      const r = [ds[i], giua, dau];
      vien.net(r, (q) => 2.1 * (1 - q * 0.6));
      than.net(
        r,
        (q) => 1.15 * (1 - q * 0.5),
        (q) => (i % 3 ? 0.5 : 0.8) * (1 - q * 0.45) + 0.1,
      );
    }
  }
  m.do(vien, [[0.05, C[3], 215]], mo);
  m.do(
    than,
    [
      [0.55, C[0], 245],
      [0.36, C[1], 235],
      [0.06, C[2], 225],
    ],
    mo,
  );
  net(m, ds, (t) => 1.9 * (1 - t) + 0.5, [
    [0.3, 0xffffff, 255 * mo],
    [0, C[1], 235 * mo],
  ]);
}

/** HU-100 Thanh Minh Phong Vũ: ba luồng thanh phong hoá BA CHIẾC LÔNG HẠC KHỔNG LỒ xoè như quạt múa, rồi khép lại cuốn mọi thứ vào giữa. */
function thanhMinhPhongVu(k) {
  const m = new Man(134, 186);
  const [nx, ny] = [6, 93];
  const mo = [1, 1, 1, 1, 1, 1, 0.8, 0.4][k];
  const C = [0xf4fffc, 0xa8f0e0, 0x54c4bc, 0x1c6c80];
  const L = [34, 66, 98, 118, 122, 116, 96, 0][k];
  const xoe = [0.1, 0.34, 0.58, 0.66, 0.6, 0.34, 0.1, 0][k];
  const cuonX = [0, 0, 0, 0, -0.12, -0.5, -0.8, 0][k]; // ngọn lông gập vào giữa
  // mặt gió nền giữa các lông: vệt cung mảnh lan ra
  if (k >= 1 && k <= 5)
    for (let i = 0; i < 4; i++) {
      const r = L * (0.5 + i * 0.16) + (k % 2) * 4;
      const G = xoe * (1.08 - i * 0.04);
      net(
        m,
        cung(nx, ny, r, r, -G, G, 60),
        (t) => 0.5 + abs(sin(t * PI * 2.5 + i + k)) * 1.1,
        [
          [0.5, 0xffffff, 150],
          [0, 0x8ce4d8, 105],
        ],
        mo,
      );
    }
  if (L)
    for (const s of [-1, 1, 0]) {
      const g = s * xoe;
      const goc = doi(nx, ny, g, 5);
      const giua = doi(nx, ny, g + s * 0.24 + (s ? 0 : 0.07 * cos(k)), L * 0.55);
      const ngon = doi(nx, ny, g + s * cuonX * 0.55 - (s ? 0 : 0.06), L);
      longVu(m, cong(goc, giua, ngon, undefined, 60), 8 + L * 0.105, C, mo, s + 5);
    }
  // cuốn vào giữa: xoáy gió dựng quanh điểm trên trục, kéo theo lông tơ
  if (k >= 4) {
    const lon = [0, 0, 0, 0, 0.5, 0.85, 1, 1.04][k];
    const vong = (i, truoc) => {
      const [x, y] = [88 + sin(i * 0.8 + k * 1.3) * 3 * lon, ny + 40 * lon - i * 13 * lon];
      const r = (7 + i * 5) * lon;
      const g0 = truoc ? 0.1 - (k % 2) * 0.25 : PI + 0.3;
      const ds = cung(x, y, r, r * 0.3, g0, g0 + (truoc ? PI * 0.98 : PI * 0.75), 60);
      const day = (t) => (truoc ? 0.6 + sin(PI * t ** 0.7) * (2 + i * 0.35) : sin(PI * t) * 1.3);
      net(m, ds, (t) => day(t) + 1, [[0, C[3], truoc ? 225 : 130]], mo);
      net(m, ds, day, bac3(0xffffff, C[1], C[2], truoc ? 250 : 170, truoc ? 235 : 130), mo);
    };
    for (let i = 0; i < 7; i++) vong(i, false);
    for (let i = 0; i < 7; i++) vong(i, true);
  }
  // lông tơ bay: lúc xoè bay ra, lúc khép bị hút về xoáy
  for (let i = 0; i < 16; i++) {
    const g = (bam(i, 1) - 0.5) * 2 * (xoe + 0.2);
    const r = 24 + bam(i, 2) * 88;
    let [x, y] = doi(nx, ny, g, min(r, L + 6));
    if (k >= 4) {
      const q = [0, 0, 0, 0, 0.2, 0.55, 0.8, 0.9][k];
      const h = bam(i, 3) * TAU + k * 1.4;
      [x, y] = [
        x + (92 + cos(h) * 26 - x) * q,
        y + (ny - 20 + bam(i, 4) * 50 + sin(h) * 6 - y) * q,
      ];
    }
    const h = bam(i, 5) * 6 + k * 0.6;
    net(m, [doi(x, y, h, -3.5), doi(x, y, h + 0.3, 3.5)], (t) => 0.4 + sin(PI * t) * 1.3, [
      [0.4, 0xffffff, 250 * mo],
      [0, C[2], 230 * mo],
    ]);
  }
  return m;
}

/** HU-101 Cửu U Hàn Ma Vực (khung 2..5 lặp): vực BĂNG ĐEN trải trên đất, chín sừng băng quanh miệng vực, dưới mặt băng một gương mặt MA mở mắt nhìn lên. */
function cuuUHanMaVuc(k) {
  const m = new Man(160, 152);
  const [cx, cy, RX, RY] = [80, 102, 58, 30];
  const lan = [0.38, 0.78, 1, 1, 1, 1, 1, 1][k];
  const mo = [1, 1, 1, 1, 1, 1, 0.82, 0.36][k];
  const q = ((k + 2) % 4) / 4; // pha vòng lặp: khung 2 = 0
  const vo = k >= 6 ? k - 5 : 0;
  const O = 13;
  const khe = (x, y) => {
    let [a, b, id] = [1e9, 1e9, 0];
    const [u0, v0] = [x, (y - cy) * 1.55 + 200];
    const [i0, j0] = [floor(u0 / O), floor(v0 / O)];
    for (let j = j0 - 1; j <= j0 + 1; j++)
      for (let i = i0 - 1; i <= i0 + 1; i++) {
        const d = hypot(u0 - (i + bam(i, j, 11)) * O, v0 - (j + bam(i, j, 12)) * O);
        if (d < a) [b, a, id] = [a, d, i * 61 + j];
        else if (d < b) b = d;
      }
    return [b - a, id];
  };
  m.to((x, y) => {
    const g = atan2((y - cy) / RY, (x - cx) / RX);
    const mep = lan * (0.93 + nhieu(cos(g) * 3 + 9, sin(g) * 3 + 9, 2) * 0.13);
    const d = hypot((x - cx) / RX, (y - cy) / RY) / mep;
    if (d > 1) return null;
    const [e, id] = khe(x, y);
    if (vo && bam(id, 21) < vo * 0.36) return null;
    if (d > 0.95) return [0xf0fcff, 245 * mo];
    if (d > 0.88) return [bam(floor(x), floor(y)) > 0.45 ? 0x9cd8f0 : 0x4c88b8, 240 * mo];
    const nut = e < 1.3;
    if (nut && (d > 0.5 || vo)) return [d > 0.7 ? 0x8ce4fc : 0x3c84b4, 235 * mo];
    const t = bam(id, 5);
    return [
      d > 0.74 ? (t > 0.5 ? 0x24406c : 0x1c3058) : t > 0.5 ? 0x141c3c : 0x0c1028,
      (d > 0.74 ? 225 : 238) * mo,
    ];
  });
  // đất quanh vực nứt toả ra tới hết tầm chiêu, khe nứt đóng băng
  const nutRa = [0, 0.35, 1, 1, 1, 1, 1, 0.9][k];
  if (nutRa)
    for (let i = 0; i < 17; i++) {
      const g = ((i + bam(i, 61) * 0.6) / 17) * TAU;
      const xa = 1.13 + (0.12 + bam(i, 62) * 0.12) * nutRa;
      const a = [cx + cos(g) * RX * 0.9, cy + sin(g) * RY * 0.9];
      const b = [cx + cos(g) * RX * xa, cy + sin(g) * RY * xa * 1.06];
      const ds = gay(a, b, 4, 2.6, i + 70);
      net(m, ds, (t) => 2.3 * (1 - t) + 0.7, [[0, 0x101a38, 235]], mo);
      net(m, ds, (t) => 1.1 * (1 - t) + 0.3, [[0, 0x8ce4fc, 245]], mo);
    }
  // gương mặt ma nằm dưới mặt băng (dẹt theo phối cảnh), mắt mở từ khung 2
  if (k >= 1 && k <= 6) {
    const hien = [0, 0.45, 1, 1, 1, 1, 0.5][k];
    const n = new Man(m.w, m.h);
    const P = (u, v, nhon) => [cx + u * 0.88, cy + 1 + v * 0.64, nhon];
    mang(
      n,
      [
        P(0, 38),
        P(12, 33),
        P(24, 16),
        P(30, -4),
        P(27, -20),
        P(44, -38, 1),
        P(18, -32),
        P(0, -27),
        P(-18, -32),
        P(-44, -38, 1),
        P(-27, -20),
        P(-30, -4),
        P(-24, 16),
        P(-12, 33),
      ],
      (_x, y, e) => (e < 3.5 ? 0x3c6ca8 : y < cy - 8 ? 0x28487c : 0x1c3464),
      0x68a8dc,
      230,
    );
    // má hóp, mũi, mày
    for (const s of [-1, 1]) {
      mang(n, [P(s * 24, 4), P(s * 14, 10), P(s * 14, 22), P(s * 20, 18)], 0x101c40, null, 235);
      net(n, [P(s * 25, -19), P(s * 5, -7)], (t) => 1.4 + t * 1.6, [[0, 0x84c4ec, 245]]);
      net(n, [P(s * 2, 2), P(s * 4, 11)], () => 1.1, [[0, 0x0c1430, 245]]);
    }
    // mắt: khe nhắm (1), mở sáng, nháy đậm nhạt theo vòng lặp
    const mo2 = k === 1 ? 0.15 : 0.8 + 0.2 * cos(q * TAU);
    for (const s of [-1, 1]) {
      mang(
        n,
        [P(s * 24, -11, 1), P(s * 15, -11 - 5 * mo2), P(s * 6, -2, 1), P(s * 15, -5 + 4.5 * mo2)],
        k === 1 ? 0x4c88b8 : 0x8cf4ff,
        k === 1 ? null : 0x1c84c4,
      );
      if (k > 1) mang(n, [P(s * 14, -11), P(s * 11, -6), P(s * 14, -1), P(s * 17, -6)], 0xffffff);
    }
    // miệng há, nanh
    mang(
      n,
      [P(-15, 18, 1), P(0, 15), P(15, 18, 1), P(9, 28), P(0, 31), P(-9, 28)],
      0x060818,
      0x68a8dc,
    );
    for (const u of [-10, -4, 4, 10])
      mang(n, [P(u - 2.4, 16.5, 1), P(u + 2.4, 16.5, 1), P(u, abs(u) > 5 ? 26 : 22, 1)], 0xd8f8ff);
    dan(m, n, () => hien * mo * 0.94);
  }
  // chín sừng băng đen quanh miệng vực: sau trước lần lượt
  const cao = [0, 0.4, 1, 1, 1, 1, 0.7, 0.45][k];
  const S = Array.from({ length: 9 }, (_, i) => {
    const g = -PI / 2 + (i / 9) * TAU; // giữa mép trước để trống cho thấy miệng ma
    return { i, x: cx + cos(g) * RX * 0.95 * lan, y: cy + sin(g) * RY * 0.95 * lan, g };
  }).sort((a, b) => a.y - b.y);
  if (cao)
    for (const { i, x, y, g } of S) {
      const H = (30 + bam(i, 31) * 8 - min(0, sin(g)) * 24) * cao; // sừng sau cao vút, sừng trước thấp cho thấy mặt
      const w = 6.5;
      const ng = cos(g) * 9 * cao; // ngả ra ngoài rồi cong ngọn vào trong
      if (vo && bam(i, 32) < vo * 0.3) continue;
      mang(
        m,
        [
          [x - w, y + 2, 1],
          [x - w * 0.6 + ng * 0.9, y - H * 0.5],
          [x + ng * 0.2, y - H, 1],
          [x + w * 0.55 + ng * 0.9, y - H * 0.5],
          [x + w, y + 2, 1],
          [x, y + 5],
        ],
        (u) => (u < x + ng * 0.6 - 1.5 ? 0x5c9cd0 : u < x + ng * 0.6 + 1.5 ? 0x284c84 : 0x121c40),
        0x0a1028,
        255 * mo,
      );
      net(
        m,
        cong(
          [x - w * 0.6, y - 1],
          [x - w * 0.35 + ng * 0.9, y - H * 0.5],
          [x + ng * 0.2, y - H + 2],
        ),
        (t) => 1.1 * (1 - t) + 0.4,
        [[0, 0xe8fcff, 255]],
        mo,
      );
    }
  // hơi lạnh bốc lên theo vòng lặp: mỗi sợi đi trọn một chu kỳ trong bốn khung
  if (k >= 1)
    for (let i = 0; i < 10; i++) {
      const t = (q + bam(i, 41)) % 1;
      const x = cx + (bam(i, 42) - 0.5) * RX * 1.5;
      const y = cy + (bam(i, 43) - 0.5) * RY - t * 44;
      const ds = Array.from({ length: 16 }, (_, j) => [
        x + sin(j * 0.4 + t * TAU + i) * (2 + j * 0.25),
        y - j * 1.2,
      ]);
      net(
        m,
        ds,
        (s) => sin(PI * s) * 2.4,
        [
          [0.5, 0xe0f8ff, 190],
          [0, 0x6cb0dc, 120],
        ],
        mo * sin(PI * t),
      );
    }
  if (vo)
    for (let i = 0; i < 26; i++) {
      const g = bam(i, 51) * TAU;
      const r = 0.5 + bam(i, 52) * 0.45;
      const [x, y] = [cx + cos(g) * RX * r, cy + sin(g) * RY * r - vo * (5 + bam(i, 53) * 12)];
      const z = 2 + bam(i, 54) * 2.5;
      mang(
        m,
        [
          [x, y - z * 1.4, 1],
          [x + z, y, 1],
          [x - z * 0.3, y + z, 1],
        ],
        i % 2 ? 0x1c3058 : 0x8cd4f0,
        null,
        250 * mo,
      );
    }
  return m;
}

/** Dấu bàn tay dựng (ngón lên) vào trường `T`: tâm lòng tay (x, y), cỡ `s` (1 = tay cao ~34 px). */
function banTay(T, x, y, s, vien = 0) {
  T.net(
    [
      [x, y - 5 * s],
      [x, y + 7 * s],
    ],
    (t) => (9.5 - t * 2) * s + vien,
  );
  for (const [dx, dy, g, L, r] of [
    [-7, -8, -1.95, 13, 2.5],
    [-2.6, -11, -1.68, 17, 2.7],
    [2.4, -11, -1.46, 16.5, 2.6],
    [7, -8.5, -1.2, 13, 2.3],
    [-8, 5, -2.75, 13, 2.9],
  ]) {
    const a = [x + dx * s, y + dy * s];
    T.net([a, doi(...a, g, L * s)], () => r * s + vien);
  }
  return T;
}

/** HU-102 Khô Hồn Ấn Thân: chưởng TRO in dấu tay lên kẻ địch; màng tro trong và vết khô nứt lan ra, sinh cơ xanh chảy ngược về người đánh, cỏ hoa quanh chân héo thành tro. */
function khoHonAnThan(k) {
  const m = new Man(122, 146);
  const [nx, ny] = [6, 73];
  const [fx, dat] = [86, 128];
  const [ax, ay] = [fx - 1, dat - 43]; // chỗ in dấu
  const mo = [1, 1, 1, 1, 1, 1, 0.85, 0.38][k];
  const heo = [0, 0, 0, 0.15, 0.5, 0.85, 1, 1][k];
  const xam = [0, 0, 0, 20, 42, 110, 110, 110][k];
  // KHÔNG vẽ thân kẻ trúng: mục tiêu thật phải hiện qua. Sinh cơ bị rút thấy ở màng tro trong, vết khô nứt lan từ dấu tay, và cỏ hoa héo quanh chân.
  const tro = [0x34343c, 0x5c5c64, 0x84848a, 0xacacac, 0xd4d2cc];
  // vòng cỏ hoa quanh chân: tươi, rồi héo rũ thành tro theo sóng từ phía dấu tay
  const CO = Array.from({ length: 15 }, (_, i) => {
    const g = (i / 15) * TAU + bam(i, 61) * 0.25;
    return { i, x: fx + cos(g) * 29, y: dat + sin(g) * 9, g };
  }).sort((a, b) => a.y - b.y);
  if (k >= 1)
    for (const { i, x, y } of CO) {
      const h = kep(heo * 2 - bam(i, 62) * 0.7);
      const L = (10 + bam(i, 63) * 6) * (1 - h * 0.3);
      const a = (k === 1 ? 0.7 : 1) * mo;
      for (const q of [-1, 0, 1]) {
        const ng = -PI / 2 + q * 0.42 + (bam(i, 64) - 0.5) * 0.3;
        const giua = doi(x, y, ng, L * 0.7);
        const ngon = doi(...giua, ng + (q || 1) * (0.2 + h * 2.1), L * 0.5);
        net(
          m,
          cong([x, y], giua, ngon),
          (t) => 1.7 * (1 - t) + 0.4,
          h < 0.45
            ? [
                [0.5, 0xb4e468, 255],
                [0, 0x3c8c3c, 255],
              ]
            : [
                [0.5, tro[3], 250],
                [0, tro[1], 245],
              ],
          a,
        );
        if (!q && i % 2)
          m.do(
            new Truong(m.w, m.h).cham(ngon[0], ngon[1], 2.8 - h * 0.8, 1),
            h < 0.45
              ? [
                  [0.6, 0xfff0a0, 255],
                  [0, 0xf07898, 255],
                ]
              : [[0, tro[2], 245]],
            a,
          );
      }
    }
  if (xam) {
    // màng tro trong suốt lan ra từ dấu tay
    m.to((x, y) => {
      const d = hypot((x - ax) / 0.62, y - ay) + (nhieu(x / 5, y / 5, 3) - 0.5) * 16;
      const e = hypot((x - fx) / 21, (y - dat + 46) / 47);
      if (d > xam || e > 0.86 + nhieu(x / 4, y / 4, 6) * 0.25) return null;
      if (k >= 6 && nhieu(x / 4, y / 4, 6) > (k === 6 ? 0.6 : 0.4)) return null;
      if (d > xam - 3 && xam < 100) return [0xe8f0c0, 190 * mo];
      const v = nhieu(x / 3, y / 5, 8);
      return v > 0.62 ? [tro[4], 135 * mo] : [tro[2], 88 * mo];
    });
    // vết khô nứt toả từ dấu tay như ruộng hạn
    const dai = min(1, xam / 44);
    for (let i = 0; i < 9; i++) {
      const g = (i / 9) * TAU + 0.3;
      const b = [ax + cos(g) * 19 * dai, ay + sin(g) * 40 * dai];
      const ds = gay(doi(ax, ay, g, 9), b, 6, 3, i + 90);
      net(m, ds, (t) => 1.1 * (1 - t) + 0.4, [[0, tro[0], 235]], mo);
      const c = ds[3];
      net(
        m,
        gay(c, doi(...c, g + (i % 2 ? 0.8 : -0.8), 9 * dai), 3, 1.5, i),
        () => 0.6,
        [[0, tro[0], 215]],
        mo,
      );
    }
  }
  const [ix, iy] = [ax, ay];
  // chưởng tro bay tới
  if (k <= 2) {
    const [hx, hy, s] = [
      [24, ny + 4, 0.62],
      [52, ny + 5, 1],
      [ix - 7, iy + 1, 1.16],
    ][k];
    for (let i = 0; i < 9; i += k === 2 ? 4 : 1) {
      const y = hy + (i - 4) * 5.2 * s;
      const L = (16 + bam(i, 1) * 20) * [0.7, 1.1, 2.6][k];
      net(
        m,
        cong(
          [hx - 6, y],
          [hx - L * 0.6, y + (bam(i, 2) - 0.5) * 9],
          [max(nx, hx - L), ny + (y - ny) * 0.5],
        ),
        (t) => (k === 2 ? 1.2 : 2.6) * (1 - t) + 0.3,
        [
          [0.5, 0xb8b4ac, 190],
          [0, 0x6c6870, 130],
        ],
      );
    }
    const V2 = new Truong(m.w, m.h);
    banTay(V2, hx, hy, s, 1.2);
    m.do(V2, [[0, 0x2c2a34, 255]]);
    const T = banTay(new Truong(m.w, m.h), hx, hy, s);
    T.nhan((x, y) => 0.62 + nhieu(x / 2.6, y / 2.6, 4) * 0.75);
    m.do(T, [
      [0.78, 0xeceae0, 255],
      [0.5, 0xbcb8b0, 255],
      [0.22, 0x8c8890, 255],
      [0, 0x5c5864, 255],
    ]);
    if (k === 2)
      for (let i = 0; i < 12; i++) {
        const g = (i / 12) * TAU + 0.1;
        net(
          m,
          [doi(hx, hy, g, 27), doi(hx, hy, g, 33 + bam(i, 3) * 15)],
          (t) => 1.8 * (1 - t) + 0.3,
          [
            [0.4, 0xf4f2e8, 250],
            [0, 0x98949c, 220],
          ],
        );
      }
  } else {
    // dấu tay còn hằn, chưa phai: viền sáng, lòng sẫm TRONG (mục tiêu vẫn hiện qua)
    const T = banTay(new Truong(m.w, m.h), ix, iy, 0.56);
    const V = banTay(new Truong(m.w, m.h), ix, iy, 0.56, 1.3);
    m.to((x, y) => {
      const q = floor(y) * m.w + floor(x);
      return T.f[q] > 0 ? [0x1c1a24, 92 * mo] : V.f[q] > 0 ? [0xe8e4d8, 235 * mo] : null;
    });
  }
  // sinh cơ: sợi xanh lá từ dấu tay chảy về tay người đánh
  if (k >= 3 && k <= 6) {
    const a1 = [0, 0, 0, 0.55, 1, 1, 1][k];
    const a0 = [0, 0, 0, 0, 0, 0.12, 0.6][k];
    for (let i = 0; i < 5; i++) {
      const s = i - 2;
      const ds = cong(
        [ix - 5, iy + s * 3],
        [ix - 26, iy + s * 15 + sin(k + i) * 5],
        [nx + 24, ny + s * 9 - sin(k + i) * 6],
        [nx + 5, ny + s],
      );
      const doan = khuc(ds, a0, a1);
      net(m, doan, (t) => 2.1 - t * 0.9, [[0, 0x1c6c34, 190]], mo);
      net(m, doan, (t) => 1.3 - t * 0.5, bac3(0xf4ffd0, 0xa4f078, 0x4cc454, 255, 230), mo);
      for (let j = 0; j < 3; j++) {
        const t = (j / 3 + k * 0.13 + bam(i, 9)) % 1;
        if (t > a1 || t < a0) continue;
        const [x, y] = ds[floor(t * 48)];
        m.sao(x, y, 2, 0x8cf070, 0xffffff, 255 * mo);
      }
    }
    if (k >= 4)
      m.do(
        new Truong(m.w, m.h).cham(nx + 6, ny, 6 + (k % 2), 1),
        bac3(0xffffff, 0xc4f890, 0x5cd060, 250, 190),
        mo,
      );
  }
  // tro bay
  if (k >= 4)
    for (let i = 0; i < [0, 0, 0, 0, 8, 16, 42, 40][k]; i++) {
      const x = fx - 10 + bam(i, 21) * 34 + (k - 5) * bam(i, 22) * 9;
      const y = dat - 92 + bam(i, 23) * 88 - (k - 4) * 4;
      if (x < 118 && y > 4) {
        m.phu(x, y, tro[1 + (i % 4)], 245 * mo);
        if (i % 3) m.phu(x + 1, y, tro[1 + ((i + 1) % 4)], 220 * mo);
        if (i % 4 === 0) m.phu(x, y + 1, tro[1], 220 * mo);
      }
    }
  return m;
}

/** HU-103 U, khung bay: lôi châu nhỏ lại vừa bề ngang trúng đòn (nửa 8 px + quầng 6), mây và tia sét đều vuốt RA SAU nên phía trước không còn tia nào chạm hụt. */
function loiChauGon(m, cx, cy, k) {
  for (let i = 0; i < 7; i++) {
    const s = i - 3;
    const L = 32 + bam(i, 1) * 18;
    const ds = Array.from({ length: 24 }, (_, j) => {
      const t = j / 23;
      return [
        cx - 3 - t * L,
        cy + s * 2.4 * (1 - t * 0.5) + sin(t * 5 - (k / 4) * TAU + i) * 2 * t,
      ];
    });
    net(m, ds, (t) => 3.4 * (1 - t) + 0.4, [
      [0.55, 0x8478c4, 235],
      [0, 0x3c2c74, 215],
    ]);
  }
  // hai tia dài ôm hai bên đuôi mây
  for (let i = 0; i < 2; i++) {
    const h = i ? 1 : -1;
    net(
      m,
      gay([cx - 5, cy + h * 6.5], [cx - 48, cy + h * 5], 8, 3.4, k * 3 + i),
      (t) => 1.5 * (1 - t) + 0.5,
      bac3(0xffffff, 0xffe878, 0xc48cff, 255, 220),
    );
  }
  // vỏ mây chín cụm quay quanh lõi vàng
  for (let i = 0; i < 9; i++) {
    const g = ((i + k * 0.25) / 9) * TAU;
    const [x, y] = doi(cx, cy, g, 7.6);
    m.do(new Truong(m.w, m.h).cham(x, y, 4.6, 1), [
      [0.45, sin(g) < 0 ? 0xa89ce4 : 0x6c5cb0, 255],
      [0, 0x2c2060, 255],
    ]);
  }
  m.do(new Truong(m.w, m.h).cham(cx, cy, 8, 1), [
    [0.5, 0xffffff, 255],
    [0.22, 0xfff0a0, 255],
    [0, 0xf0b438, 255],
  ]);
  // tia ngắn bật từ vỏ mây, ngả về sau
  for (let i = 0; i < 4; i++) {
    const h = i % 2 ? 1 : -1;
    const g = h * (1.5 + (i >> 1) * 0.6 + bam(i, k) * 0.3);
    const a = doi(cx, cy, g, 7);
    net(
      m,
      gay(a, [a[0] - 10 - bam(i, k, 2) * 5, cy + h * (9.6 + (i >> 1) * 0.8)], 4, 1.8, i + k * 5),
      (t) => 1.2 * (1 - t) + 0.4,
      bac3(0xffffff, 0xfff0a0, 0xd09cff, 255, 230),
    );
  }
  return m;
}

/** HU-103 Cửu Tiêu Thần Lôi: khung 0..3 lôi châu cuốn mây bay (lặp); trúng (4..8) CHÍN TẦNG MÂY xếp trên đầu địch lần lượt thủng, thần lôi vàng xuyên cả chín tầng giáng xuống, để lại dấu sét. */
function cuuTieuThanLoi(k, gon = false) {
  const m = new Man(120, 184);
  const [cx, cy] = [60, 156];
  if (k <= 3 && gon) return loiChauGon(m, cx, cy, k);
  if (k <= 3) {
    // đuôi mây dông + tia
    for (let i = 0; i < 7; i++) {
      const s = i - 3;
      const L = 30 + bam(i, 1) * 20;
      const ds = Array.from({ length: 24 }, (_, j) => {
        const t = j / 23;
        return [
          cx - 6 - t * L,
          cy + s * 3 * (1 - t * 0.4) + sin(t * 5 - (k / 4) * TAU + i) * 3.4 * t,
        ];
      });
      net(m, ds, (t) => 4.2 * (1 - t) + 0.4, [
        [0.55, 0x8478c4, 235],
        [0, 0x3c2c74, 215],
      ]);
    }
    for (let i = 0; i < 2; i++)
      net(
        m,
        gay([cx - 8, cy + (i ? 5 : -5)], [cx - 50, cy + (i ? 9 : -8)], 7, 5, k * 3 + i),
        (t) => 1.6 * (1 - t) + 0.5,
        bac3(0xffffff, 0xffe878, 0xc48cff, 255, 220),
      );
    // lôi châu: vỏ mây cuộn chín cụm quay quanh lõi vàng
    for (let i = 0; i < 9; i++) {
      const g = ((i + k * 0.25) / 9) * TAU;
      const [x, y] = doi(cx, cy, g, 10.5);
      m.do(new Truong(m.w, m.h).cham(x, y, 6.4, 1), [
        [0.45, sin(g) < 0 ? 0xa89ce4 : 0x6c5cb0, 255],
        [0, 0x2c2060, 255],
      ]);
    }
    m.do(new Truong(m.w, m.h).cham(cx, cy, 10.5, 1), [
      [0.5, 0xffffff, 255],
      [0.22, 0xfff0a0, 255],
      [0, 0xf0b438, 255],
    ]);
    for (let i = 0; i < 4; i++) {
      const g = (i / 4) * TAU + (k * TAU) / 16;
      net(
        m,
        gay(doi(cx, cy, g, 8), doi(cx, cy, g + 0.35, 20 + bam(i, k) * 4), 4, 3, i + k * 5),
        (t) => 1.3 * (1 - t) + 0.4,
        bac3(0xffffff, 0xfff0a0, 0xd09cff, 255, 230),
      );
    }
    return m;
  }
  const j = k - 4;
  const mo = [1, 1, 1, 0.85, 0.36][j];
  const thung = [0, 5, 9, 9, 9][j]; // số tầng đã thủng (từ trên)
  const TG = (i) => ({ y: 12 + i * 12.6, r: 53 - i * 3.2 - (i % 2 ? 13 : 0) });
  const trongSet = [0, 1.25, 1.35, 0.32, 0][j];
  const daySet = j === 1 ? TG(thung - 1).y + 9 : cy + 8;
  // nửa SAU của từng tầng mây, rồi sét, rồi nửa TRƯỚC: sét chui qua lòng mây
  const mayTang = (i, truoc) => {
    const { y, r } = TG(i);
    if (j === 0 && i > 6) return; // khung mở: mây còn đang tụ xuống
    const da = i < thung;
    const tan = j >= 3 ? (j - 2) * 7 : 0;
    const so = 12;
    const [nen, than] = [new Truong(m.w, m.h), new Truong(m.w, m.h)];
    for (let q = 0; q < so; q++) {
      const g = ((q + 0.5 + (bam(i, q) - 0.5) * 0.5) / so) * TAU + j * 0.1 * (i % 2 ? 1 : -1);
      if (sin(g) > 0 !== truoc) continue;
      const [x, z] = [cx + cos(g) * (r - 7 + tan * 0.5), y + sin(g) * 3];
      if (da && abs(x - cx) < (j >= 2 ? 11 : truoc ? 9 : 0) + tan) continue; // lỗ thủng: mây dạt khỏi luồng sét
      const to = 3.7 + bam(i, q, 3) * 1.7 - tan * 0.1;
      for (const [u, v, h] of [
        [0, -1.6, to],
        [-to, 0.8, to * 0.72],
        [to, 0.8, to * 0.72],
      ]) {
        const X = min(118 - h, max(h + 2, x + u));
        nen.cham(X, z + v, h + 1.2, 1);
        than.cham(X, z + v, h, 1);
      }
    }
    if (!da && !truoc)
      m.to((x, v) => (hypot((x - cx) / (r - 6), (v - y) / 4) < 1 ? [0x342866, 240 * mo] : null));
    m.do(nen, [[0, 0x1c1444, 245]], mo);
    // cả tầng một khối: gờ trên sáng, bụng tối
    const co = (x, v) => v >= 0 && than.f[floor(v) * m.w + floor(x)] > 0;
    m.to((x, v) =>
      !co(x, v)
        ? null
        : [
            !co(x, v - 2)
              ? da
                ? 0xfff4d0
                : 0xa49cd8
              : !co(x, v - 5)
                ? da
                  ? 0xc8a8f4
                  : 0x7468b4
                : da
                  ? 0x8460cc
                  : 0x4c3c88,
            250 * mo,
          ],
    );
  };
  for (let i = 8; i >= 0; i--) mayTang(i, false);
  if (trongSet) {
    const D = gay([cx, 3], [cx, daySet], j === 1 ? 6 : 11, 8, 40 + (j === 3 ? 2 : j));
    net(m, D, () => 7.4 * trongSet, [[0, 0xc89cff, 110]], mo);
    net(
      m,
      D,
      (t) => (5.4 + sin(t * 20) * 0.8) * trongSet,
      [
        [0.55, 0xffffff, 255],
        [0.3, 0xfff4b0, 255],
        [0.1, 0xffcc40, 255],
        [0, 0xb468f0, 245],
      ],
      mo,
    );
    // nhánh sét rẽ ra ở từng tầng
    for (let i = 1; i < (j === 1 ? 5 : 11); i++) {
      const s = i % 2 ? 1 : -1;
      const a = D[min(D.length - 1, i)];
      const b = [a[0] + s * (20 + bam(i, j) * 22), a[1] + 6 + bam(i, 7) * 14];
      net(
        m,
        gay(a, b, 5, 4, i * 3 + j),
        (t) => (1.9 * (1 - t) + 0.4) * min(1, trongSet),
        bac3(0xffffff, 0xffe070, 0xa860e8, 255, 220),
        mo,
      );
    }
  }
  for (let i = 0; i < 9; i++) mayTang(i, true);
  // sét còn đang xuyên mây: vòng ngắm mảnh khoá sẵn dưới chân địch
  if (j === 1) {
    for (let i = 0; i < 8; i++)
      net(
        m,
        cung(cx, cy + 10, 44, 12.5, (i / 8) * TAU, ((i + 0.62) / 8) * TAU, 14),
        () => 1.2,
        bac3(0xffffff, 0xffe070, 0xa860e8, 255, 230),
      );
    for (let i = 0; i < 6; i++)
      m.sao(cx - 30 + i * 12, cy - 6 - bam(i, 77) * 18, 2, 0xffe070, 0xffffff);
  }
  // chạm đất: loé, vành sóng, dấu sét
  if (j >= 2) {
    const R = [0, 0, 34, 46, 50][j];
    net(
      m,
      cung(cx, cy + 10, R, R * 0.28, 0, TAU, 90),
      () => (j === 2 ? 2.6 : 1.4),
      bac3(0xffffff, 0xffe070, 0xa860e8, 255, 230),
      mo,
    );
    if (j === 2) {
      m.to((x, y) => {
        const d = hypot((x - cx) / 32, (y - cy - 9) / 9);
        return d < 1 ? [d < 0.5 ? 0xffffff : 0xfff0a0, 235] : null;
      });
      for (let i = 0; i < 14; i++) {
        const g = -PI * ((i + 0.5) / 14);
        const a = [cx + cos(g) * 20, cy + 8 + sin(g) * 6];
        net(
          m,
          [a, doi(...a, g, 12 + bam(i, 5) * 16)],
          (t) => 2.3 * (1 - t) + 0.3,
          bac3(0xffffff, 0xffe070, 0xf0a030, 255, 235),
        );
      }
    } else {
      for (let i = 0; i < 7; i++) {
        const g = (i / 7) * TAU + 0.3;
        const a = [cx + cos(g) * 9, cy + 10 + sin(g) * 3];
        const b = [cx + cos(g) * (R - 6), cy + 10 + sin(g) * (R - 6) * 0.28];
        net(
          m,
          gay(a, b, 5, 2.4, i + 60),
          (t) => 1.6 * (1 - t) + 0.4,
          bac3(0xffffff, 0xd8a8ff, 0x5c2c98, 255, 235),
          mo,
        );
      }
      // dấu sét: ấn tròn có tia sét gãy ở giữa, treo trên đầu địch
      const [dx, dy] = [cx, cy - 22];
      m.do(new Truong(m.w, m.h).cham(dx, dy, 17, 1), [[0, 0x2c1454, 215]], mo);
      net(m, cung(dx, dy, 15, 15, 0, TAU, 80), () => 1.5, bac3(0xfffbe0, 0xffd850, 0xc88820), mo);
      mang(
        m,
        [
          [dx + 4, dy - 11, 1],
          [dx - 7, dy + 2, 1],
          [dx - 1, dy + 2, 1],
          [dx - 4, dy + 12, 1],
          [dx + 7, dy - 2, 1],
          [dx + 1, dy - 2, 1],
        ],
        0xfff4b0,
        0xffc030,
        255 * mo,
        0.8,
      );
    }
  }
  return moTren(m, 5);
}

/** HU-104 Tử Trúc Phi Diệp: bụi TRÚC TÍM mọc bên người, uốn cong như cung rồi bật, NĂM LÁ TRÚC dài như kiếm bay xoè; nơi lá qua để lại vết rạch rỉ nhựa tím không khép. */
function tuTrucPhiDiep(k, gon = false) {
  const m = new Man(134, 186);
  const [nx, ny] = [6, 93];
  const mo = [1, 1, 1, 1, 1, 1, 0.8, 0.3][k];
  const LA = [0xf4dcff, 0xbc84ec, 0x7c44b4, 0x301450];
  const HUONG = [-0.74, -0.37, 0, 0.37, 0.74];
  // ba thân trúc: đốt sáng, uốn về sau (trái) rồi bật tới trước. `gon`: bụi thấp ngang người (bản U, mục 128)
  const moc = [0.45, 1, 1, 1, 1, 0.94, 0.9, 0.9][k];
  const uon = [0, -9, 13, 6, 9, 7, 8, 8][k];
  const THAN = gon
    ? [
        [20, 35, 1.2, 1],
        [11, 40, 1.5, 2],
        [15, 46, 1.8, 3],
      ]
    : [
        [21, 118, 2.3, 1],
        [9, 140, 3, 2],
        [15, 158, 3.5, 3],
      ];
  for (const [x0, H, r, h] of THAN) {
    const day = (gon ? ny + 24 : 180) - h;
    const P = (t) => [x0 + uon * (gon ? 0.6 : 1) * t * t * (0.7 + h * 0.15), day - H * moc * t];
    const N = gon ? 5 : 7;
    for (let i = 0; i < N; i++) {
      const [a, b] = [P(i / N), P((i + 1) / N - 0.008)];
      const rr = r * (1 - (i / N) * 0.45);
      net(m, [a, b], () => rr + 1, [[0, 0x240c40, 255]], mo);
      net(
        m,
        [a, b],
        () => rr,
        [
          [0.7, i % 2 ? 0xb888e4 : 0xa878d8, 255],
          [0.3, 0x8450b8, 255],
          [0, 0x54287c, 255],
        ],
        mo,
      );
      net(
        m,
        [
          [b[0] - rr - 0.6, b[1]],
          [b[0] + rr + 0.6, b[1]],
        ],
        () => 0.8,
        [[0, 0xecccff, 255]],
        mo,
      );
      // chùm lá rủ ở đốt, ngọn có túm lá xoè
      if (moc > 0.8 && (i === N - 1 || (i >= 2 && bam(i, h) > 0.3)))
        for (const s of i === N - 1 ? [-1, 0, 1] : [-1, 1])
          for (let q = 0; q < (s ? 2 : 1); q++) {
            const g = PI / 2 - s * (i === N - 1 ? 1.75 - q * 0.7 : 1.05 - q * 0.55) + (s ? 0 : PI);
            const L = (13 + bam(i, h, q) * 7) * (gon ? 0.6 : 1);
            const [x, y] = doi(b[0], b[1], g, L * 0.52);
            if (x > L / 2 + 1 && y > L / 2 + 2)
              chiecLa(m, x, y, g, L, gon ? 1.5 : 2.1, s * 1.2, LA, mo);
          }
    }
  }
  const xa = [0, 16, 48, 86, 112, 112, 112, 112][k];
  for (let i = 0; i < 5; i++) {
    const g = HUONG[i];
    // vết rạch để lại trên đường bay: khe sẫm, mép tím, nhựa nhỏ giọt dài dần
    if (k >= 3) {
      const [r0, r1] = [44, min(118, xa + 4)];
      const a = doi(nx, ny, g, r0);
      const b = doi(nx, ny, g, r1);
      const day = [0, 0, 0, 1.2, 1.9, 2.4, 2.4, 2.2][k];
      net(
        m,
        [a, b],
        (t) => (day + 1.2) * sin(PI * (t * 0.94 + 0.03)) ** 0.6,
        [[0, 0xc88cf4, 235]],
        mo,
      );
      net(m, [a, b], (t) => day * sin(PI * (t * 0.94 + 0.03)) ** 0.7, [[0, 0x1c0830, 255]], mo);
      if (k >= 4)
        for (let q = 0; q < 3; q++) {
          const [x, y] = doi(nx, ny, g, r0 + 8 + q * 21 + bam(i, q) * 13);
          const dai = (k - 3) * (1.5 + bam(q, i, 5) ** 2 * 7);
          if (y + dai > 180) continue;
          net(
            m,
            [
              [x, y],
              [x, y + dai],
            ],
            () => 0.9,
            [[0, 0x9c4cd8, 245]],
            mo,
          );
          giot(m, x, y + dai, 1.7, PI / 2, mo, [0xf4dcff, 0xa858e4, 0x4c1c7c]);
        }
    }
    // lá kiếm
    if (k >= 1 && k <= 4) {
      const [x, y] = doi(nx, ny, g, xa);
      const L = k === 1 ? 26 : 48;
      if (k >= 2) {
        const v0 = doi(nx, ny, g, max(18, xa - 52));
        for (const s of [-1, 1])
          net(m, [doi(...v0, g + PI / 2, s * 1), doi(x, y, g + PI / 2, s * 4)], (t) => t * 1.5, [
            [0.4, 0xffffff, 220],
            [0, 0xc898f4, 150],
          ]);
      }
      const [ux, uy] = doi(x, y, g, -L * 0.28);
      chiecLa(m, ux, uy, g, L, k === 1 ? 2.8 : 4.4, (i % 2 ? 1 : -1) * 1.5, LA, 1);
    }
  }
  // lá vụn xoay rơi
  for (let i = 0; i < [2, 5, 9, 12, 14, 14, 12, 8][k]; i++) {
    const x = 30 + bam(i, 31) * 88 + k * 1.5;
    const y = 16 + ((bam(i, 32) * 150 + k * 9) % 150);
    if (k < 3 && x > xa + 30) continue;
    chiecLa(m, min(124, x), y, bam(i, 33) * 6 + k * 0.8, 8, 1.9, 0, LA, mo);
  }
  return m;
}

/** HU-105 Oán Hồn Xuy Phong: lá bùa cháy trong tay, BẢY OÁN HỒN đầu to há miệng khóc lệ đen tuôn ra theo gió, cắn rồi để lại dấu răng rỉ oán khí. */
function oanHonXuyPhong(k) {
  const m = new Man(124, 172);
  const [nx, ny] = [6, 86];
  const mo = [1, 1, 1, 1, 1, 0.92, 0.75, 0.38][k];
  // gió lạnh: sợi cong toả quạt
  if (k >= 1)
    for (let i = 0; i < 11; i++) {
      const g = ((i + 0.5) / 11 - 0.5) * 1.62;
      const L = [0, 46, 74, 96, 106, 110, 112, 112][k];
      const a0 = k >= 5 ? (k - 4) * 0.24 : 0;
      const ds = Array.from({ length: 40 }, (_, j) => {
        const t = j / 39;
        return doi(nx, ny, g + sin(t * 6 - k * 1.1 + i) * 0.07, 14 + t * (L - 14));
      });
      net(
        m,
        khuc(ds, a0, 1),
        (t) => 0.4 + sin(PI * t) * 1.5,
        [
          [0.5, 0xd8ece8, 118],
          [0, 0x6c8c94, 90],
        ],
        mo,
      );
    }
  // bùa giấy: nét ngoằn ngoèo vô nghĩa (không phải chữ), cháy dần từ trên
  if (k <= 4) {
    const chay = [0, 0.2, 0.45, 0.7, 0.9][k];
    const [bx, by] = [18, ny];
    const n = new Man(m.w, m.h);
    mang(
      n,
      [
        [bx - 8, by - 19, 1],
        [bx + 8, by - 19, 1],
        [bx + 8, by + 19, 1],
        [bx - 8, by + 19, 1],
      ],
      0xf0d070,
      0xa87828,
    );
    net(
      n,
      Array.from({ length: 30 }, (_, i) => [bx + sin(i * 0.75) * 4.6, by - 14 + i * 0.95]),
      () => 1.1,
      [[0, 0xb82420, 255]],
    );
    net(n, cung(bx, by - 1, 5.6, 5.6, 0, TAU, 30), () => 0.8, [[0, 0xb82420, 255]]);
    const yc = by - 20 + 40 * chay;
    dan(m, n, (x, y) => (y > yc + (nhieu(x / 3, k, 2) - 0.5) * 6 ? 1 : 0));
    if (k)
      for (let i = 0; i < 6; i++) {
        const x = bx - 7 + i * 2.8;
        const h = 7 + bam(i, k) * 9;
        net(
          m,
          cong([x, yc + 2], [x + 2, yc - h * 0.5], [x - 1 + bam(i, k, 2) * 3, yc - h]),
          (t) => 2.4 * (1 - t) + 0.3,
          [
            [0.55, 0xf0fff0, 255],
            [0.2, 0x7cecc0, 250],
            [0, 0x1c8c84, 235],
          ],
        );
      }
  }
  // oán hồn
  const HON = [
    [0, 106, 1.3, 0],
    [-0.44, 98, 1.05, 0.08],
    [0.46, 100, 1.1, 0.05],
    [-0.86, 96, 0.9, 0.2],
    [0.87, 94, 0.92, 0.16],
    [-0.21, 66, 0.8, 0.34],
    [0.24, 64, 0.78, 0.4],
  ];
  const tien = [0, 0.32, 0.6, 0.84, 1, 1, 1, 1][k];
  const ve = HON.map(([g, r, s, tre], i) => {
    const t = kep(tien * 1.15 - tre * 0.7);
    return {
      i,
      g: g + sin(k * 1.2 + i * 2) * 0.05,
      r: 22 + (r - 22) * t,
      s: s * (0.45 + 0.55 * t),
      t,
    };
  }).reverse();
  if (k >= 1 && k <= 6)
    for (const { i, g, r, s, t } of ve) {
      if (t < 0.12) continue;
      const [x, y] = doi(nx, ny, g, r - 11 * s);
      const can = k === 4 ? 0.25 : [1, 0.55, 0.85][(k + i) % 3]; // khung 4: cắn sập
      const a = k === 6 ? 0.22 : k === 5 ? 0.55 : 1;
      const n = new Man(m.w, m.h);
      // đuôi khói uốn về phía bùa, xé thành ba dải
      for (const q of [-1, 1, 0]) {
        const L = max(12, (r - 26) * (q ? 0.62 : 0.9));
        const ds = Array.from({ length: 26 }, (_, j) => {
          const u = j / 25;
          const p = doi(nx, ny, g, r - 11 * s - u * L);
          return doi(
            ...p,
            g + PI / 2,
            q * 6 * s * (1 - u * 0.3) + sin(u * 7 - k * 1.3 + i + q) * 4.2 * u,
          );
        });
        net(n, ds, (u) => (q ? 5.4 : 8.6) * s * (1 - u) ** 0.8 + 0.4, [
          [0.6, 0xbcdcd4, 235],
          [0.22, 0x7ca4a8, 215],
          [0, 0x3c5c6c, 205],
        ]);
      }
      // đầu: sọ to, cằm dài khi há
      const [c, d] = [cos(g), sin(g)];
      const P = (u, v, nh) => [x + (u * c * 0.35 + v) * s, y + (u + d * v * 0.4) * s, nh];
      const ha = 5 + can * 9;
      mang(
        n,
        [
          P(-13, 0),
          P(-9, 9),
          P(0, 11.5),
          P(ha * 0.7, 8.5),
          P(ha + 3, 5),
          P(ha + 4, 0),
          P(ha, -6),
          P(0, -10.5),
          P(-9, -9),
        ],
        (u, v, e) =>
          e < 2.4 ? 0xb0d4cc : (v - y) / s < -4 || (u - x) / s > 3 ? 0xf4fff8 : 0xd4ece4,
        0x2c4858,
      );
      for (const q of [-1, 1]) {
        // hốc mắt xếch + lệ đen chảy dài
        mang(
          n,
          [P(-6, q * 7.5 + 1), P(-1.5, q * 6.5 + 1), P(-0.5, q * 2.6 + 1), P(-4, q * 2 + 1)],
          0x0c1420,
        );
        net(n, [P(-1, q * 5 + 1), P(4 + can * 6, q * 6 + 1)], () => 0.9 * s, [[0, 0x142030, 255]]);
        n.phu(...P(-3, q * 4.8 + 1), 0xff5048);
        n.phu(P(-3, q * 4.8 + 1)[0] + 1, P(-3, q * 4.8 + 1)[1], 0xff5048);
      }
      mang(
        n,
        [P(2.4, -3.6), P(2, 1), P(2.4, 5.4), P(ha, 4.4), P(ha + 1.4, 1), P(ha, -2.6)],
        0x101824,
        0x2c4858,
        255,
        0.7,
      );
      for (const q of [-2, 1, 4]) {
        n.phu(...P(3, q), 0xffffff);
        n.phu(...P(ha - 0.5, q), 0xffffff);
      }
      dan(m, n, () => a * mo);
    }
  // dấu răng: hai cung vết cắn, oán khí đen tím rỉ và bốc lên
  if (k >= 5)
    for (let i = 0; i < 5; i++) {
      const [g, r, s] = HON[i];
      const [x, y] = doi(nx, ny, g, r - 6);
      const z = 9 * s;
      for (const q of [-1, 1])
        for (let j = 0; j < 5; j++) {
          const h = q * (PI / 2) + (j / 4 - 0.5) * 1.9;
          const p = [x + cos(h) * z, y + sin(h) * z * 0.8];
          net(
            m,
            [p, doi(...p, h + PI, 4.4)],
            (t) => 1.8 * (1 - t) + 0.4,
            [
              [0.5, 0x180828, 255],
              [0, 0x8c3cb0, 245],
            ],
            mo,
          );
        }
      if (k >= 5)
        for (let j = 0; j < 2; j++) {
          const h = 8 + (k - 4) * 5 + bam(i, j) * 6;
          const X = x + (j - 0.5) * 7;
          net(
            m,
            Array.from({ length: 14 }, (_, q) => [
              X + sin(q * 0.55 + k + j) * 2.4,
              y - (q / 13) * h,
            ]),
            (t) => 1.7 * (1 - t) + 0.4,
            [
              [0.5, 0xb878dc, 235],
              [0, 0x4c2070, 200],
            ],
            mo,
          );
        }
    }
  return m;
}

const NGAY = "2026-12-25";
export const HU_HOA_THAN = {
  "HU-100": {
    w: 134,
    h: 186,
    so_khung: 8,
    ngay: NGAY,
    neo: [6, 93],
    ve: thanhMinhPhongVu,
    ten: "Thanh Minh Phong Vũ (Phong, fan)",
    chu_thich:
      "Thanh Minh Phong Vũ (Phong, fan): VẼ RIÊNG: ba luồng gió hoá ba chiếc lông hạc khổng lồ xoè như quạt múa, rồi khép lại thành cột xoáy cuốn vào giữa",
  },
  "HU-101": {
    w: 160,
    h: 152,
    so_khung: 8,
    ngay: NGAY,
    neo: [80, 102],
    pha: { lap: [2, 5] },
    ve: cuuUHanMaVuc,
    ten: "Cửu U Hàn Ma Vực (Băng, zone)",
    chu_thich:
      "Cửu U Hàn Ma Vực (Băng, zone): VẼ RIÊNG, khung 2-5 lặp: vực băng đen trải ra, chín sừng băng quanh miệng, dưới mặt băng một gương mặt ma mở mắt nhìn lên",
  },
  "HU-102": {
    w: 122,
    h: 146,
    so_khung: 8,
    ngay: NGAY,
    neo: [6, 73],
    ve: khoHonAnThan,
    ten: "Khô Hồn Ấn Thân (Âm, cone)",
    chu_thich:
      "Khô Hồn Ấn Thân (Âm, cone): VẼ RIÊNG: chưởng tro in dấu tay giữa không trung, vết khô nứt lan ra, sinh cơ xanh chảy về người đánh, cỏ hoa quanh chân héo thành tro",
  },
  "HU-103": {
    w: 120,
    h: 184,
    so_khung: 9,
    ngay: NGAY,
    neo: [60, 156],
    pha: { bay: [0, 3], trung: [4, 8] },
    dung: true,
    ve: cuuTieuThanLoi,
    ten: "Cửu Tiêu Thần Lôi (Lôi, bolt)",
    chu_thich:
      "Cửu Tiêu Thần Lôi (Lôi, bolt): VẼ RIÊNG, 4 khung bay + 5 khung trúng: lôi châu cuốn mây; trúng thì chín tầng mây lần lượt thủng, thần lôi vàng giáng, để lại dấu sét",
    u: {
      ten: "lôi châu gọn, tia vuốt ra sau",
      ngay: "2026-12-29",
      ve: (k) => cuuTieuThanLoi(k, true),
      chu_thich:
        "Lôi châu lúc bay thu vừa bề ngang trúng đòn, tia sét vuốt ra sau: ở bản T, tia bật ra trước và hai bên nên có lúc chạm quái mà không trúng. Năm khung trúng (chín tầng mây, thần lôi) giữ nguyên",
    },
  },
  "HU-104": {
    w: 134,
    h: 186,
    so_khung: 8,
    ngay: NGAY,
    neo: [6, 93],
    ve: tuTrucPhiDiep,
    ten: "Tử Trúc Phi Diệp (Mộc, fan)",
    chu_thich:
      "Tử Trúc Phi Diệp (Mộc, fan): VẼ RIÊNG: bụi trúc tím uốn như cung rồi bật, năm lá trúc dài như kiếm bay xoè, để lại năm vết rạch rỉ nhựa tím không khép",
    u: {
      ten: "bụi trúc thấp ngang người",
      ngay: "2026-12-29",
      ve: (k) => tuTrucPhiDiep(k, true),
      chu_thich:
        "Bụi trúc thu còn ngang người: ở bản T, bụi trúc cao gấp năm lần người và nằm ngoài góc đánh nên đứng cạnh tưởng bị trúng. Năm lá kiếm và năm vết rạch giữ nguyên",
    },
  },
  "HU-105": {
    w: 124,
    h: 172,
    so_khung: 8,
    ngay: NGAY,
    neo: [6, 86],
    ve: oanHonXuyPhong,
    ten: "Oán Hồn Xuy Phong (Vô sắc, cone)",
    chu_thich:
      "Oán Hồn Xuy Phong (Vô sắc, cone): VẼ RIÊNG: bùa cháy trong tay, bảy oán hồn há miệng khóc lệ đen tuôn ra theo gió, cắn rồi để lại dấu răng rỉ oán khí",
  },
};
