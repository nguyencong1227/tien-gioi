// HIỆU ỨNG CHIÊU TRÙM, lô 3 (#2894, mục 100.4): Thiên Hàn Vương, sư tử băng lam thẫm bờm tinh thể (thủy + băng).
// Tinh thể băng ở đây có MẶT CẮT phẳng (sáng / vừa / tối), khác nước mềm của Hắc Giao. Chiêu vòng rộng vẽ nửa cỡ (`ti_le: 2`).
import { DAP_DAT_139 } from "./ct-chuan-139.mjs";
import { HAN_LONG_MOI } from "./ct-rong-ran.mjs";
import { Man, bam, cung, doi, gay, mang, net, nhieu } from "./but.mjs";
import { bui, manh, the, xenLan, xenTron } from "./ct-but.mjs";
import { VUNG_BANG_139 } from "./ct-chuan-139-lo3.mjs";

const { PI, abs, atan2, cos, floor, hypot, max, min, sin } = Math;
const TAU = PI * 2;
const B = {
  trang: 0xf8ffff,
  sang: 0xb8ecff,
  vua: 0x5cb4ec,
  lam: 0x2c70c0,
  toi: 0x163c78,
  vien: 0x081a38,
};
const bacBang = (a = 1) => [
  [0.93, B.trang, 250 * a],
  [0.62, B.sang, 235 * a],
  [0.28, B.vua, 200 * a],
  [0, B.lam, 130 * a],
];
const VUN = [B.trang, B.vua, B.toi];

/** Mũi tinh thể: gốc (x, y), hướng `g`, dài `L`, nửa rộng `r`; ba mặt cắt sáng / vừa / tối, viền sẫm. */
function gai(m, x, y, g, L, r, a = 255) {
  if (L < 2) return;
  const [c, s] = [cos(g), sin(g)];
  for (let j = floor(y - L - r - 2); j <= y + L + r + 2; j++)
    for (let i = floor(x - L - r - 2); i <= x + L + r + 2; i++) {
      const [dx, dy] = [i + 0.5 - x, j + 0.5 - y];
      const u = dx * c + dy * s;
      const n = -dx * s + dy * c;
      if (u < 0 || u > L) continue;
      const t = u / L;
      // thân thon: phình ở một phần ba rồi vuốt nhọn
      const w = r * (t < 0.3 ? 0.72 + t * 0.93 : (1 - t) / 0.7) + 0.35;
      if (abs(n) > w) continue;
      const q = (n / w) * (c >= -0.01 ? 1 : -1);
      const mau =
        w - abs(n) < 0.9 && r > 1.6
          ? B.vien
          : q < -0.35
            ? B.trang
            : q < 0.2
              ? B.sang
              : q < 0.62
                ? B.vua
                : B.lam;
      m.phu(i, j, mau, a);
    }
}
/** Hoa tuyết sáu cánh có nhánh. */
function hoaTuyet(m, x, y, R, g0, a = 1, day = 1) {
  for (let i = 0; i < 6; i++) {
    const g = g0 + (i * PI) / 3;
    net(m, [[x, y], doi(x, y, g, R)], (t) => day * (1 - t * 0.6), bacBang(), a);
    if (R > 6)
      for (const [t, l] of [
        [0.45, 0.3],
        [0.72, 0.2],
      ])
        for (const s of [-1, 1]) {
          const p = doi(x, y, g, R * t);
          net(
            m,
            [p, doi(p[0], p[1], g + s * 0.95, R * l)],
            (u) => day * 0.75 * (1 - u * 0.6),
            bacBang(),
            a,
          );
        }
  }
}

/** CT-13 Đập đất băng giá: chân sư tử giậm, hai vòng gai băng đâm lên nối nhau từ trong ra ngoài, sương giá nứt hình sao dưới đất, rồi vỡ vụn. */
function dapDatBangGia(k) {
  const m = new Man(204, 204);
  const [nx, ny] = [102, 102];
  const mo = [1, 1, 1, 0.95, 0.65, 0.3][k];
  // nứt sương toả từ chỗ giậm
  const L = [46, 82, 97, 97, 97, 97][k];
  for (let i = 0; i < 12; i++) {
    const g = (i / 12) * TAU + 0.13;
    const ds = gay(doi(nx, ny, g, 12), doi(nx, ny, g, L * (0.86 + bam(i, 1) * 0.14)), 7, 6, i);
    net(
      m,
      ds,
      (t) => 2.6 * (1 - t * 0.8),
      [
        [0.4, B.sang, 215],
        [0, B.lam, 150],
      ],
      mo,
    );
  }
  net(
    m,
    cung(nx, ny, 20, 20, 0, TAU, 60),
    (t) => 2 + sin(t * TAU * 6),
    bacBang(),
    k < 2 ? 1 : mo * 0.7,
  );
  // gai băng mọc theo hai vòng, vẽ từ xa tới gần để hàng trước đè hàng sau
  const G = [];
  for (const [n, R, cao, tre] of [
    [8, 40, 30, 0],
    [15, 79, 38, 1],
  ])
    for (let i = 0; i < n; i++) {
      const g = (i / n) * TAU + tre * 0.2 + 0.1;
      const [x, y] = doi(nx, ny, g, R + (bam(i, n) - 0.5) * 9);
      const t = k - tre;
      const h = [0.35, 1.04, 1, 0.92, 0.45, 0][t] ?? 0;
      G.push([x, y, g, cao * (0.75 + bam(i, n, 2) * 0.35) * (k >= 4 && !tre ? 0 : h), i]);
    }
  G.sort((a, b) => a[1] - b[1]);
  for (const [x, y, g, h, i] of G) {
    if (h <= 2) continue;
    const ng = -PI / 2 + cos(g) * 0.42; // ngả ra phía ngoài
    // gốc thấp hơn tâm để ngọn không vọt khỏi vùng trúng
    const by = y + h * 0.3;
    gai(m, x - 5, by + 1, ng - 0.42, h * 0.55, 3.2, 245 * mo);
    gai(m, x + 5, by + 1, ng + 0.42, h * 0.5, 3, 245 * mo);
    gai(m, x, by + 2, ng, h, 5 + bam(i, 3) * 1.4, 255 * mo);
  }
  // vụn băng
  if (k >= 1)
    for (let i = 0; i < 34; i++) {
      const [x, y] = doi(nx, ny, i * 2.4, min(95, 26 + bam(i, 4) * 62 + k * 5));
      manh(
        m,
        x,
        y - [0, 8, 11, 7, 1, 0][k] * bam(i, 6),
        max(1.5, 3.8 - k * 0.45),
        i + k,
        VUN,
        240 * mo,
      );
    }
  return xenTron(m, [nx, ny], 100);
}

/** CT-14 Hàn long lao tới: rồng băng ghép bằng tinh thể, đầu nhiều mặt cắt bờm gai, thân là chuỗi đốt nhọn; mặt đất phía sau đóng thành đường băng, cuối đường rồng vỡ tung. */
/** `longMoi(m, k)`: bản U thay con rồng (`ct-rong-ran.mjs`); bỏ trống là bản T. */
function hanLongLaoToi(k, longMoi = null) {
  const m = new Man(164, 100);
  const [nx, ny] = [116, 50];
  const chay = [0.12, 0.45, 0.8, 1, 1, 0.94, 0.75, 0.5][k];
  const mo = [0.9, 1, 1, 1, 1, 0.9, 0.62, 0.3][k];
  const x0 = nx - 8 - 100 * chay;
  // đường băng: mặt trong mờ, mép gãy cạnh
  m.to((x, y) => {
    if (x < x0 || x > nx + 6) return null;
    const v = abs(y - ny);
    const b =
      24 +
      (nhieu(floor(x / 7), y > ny ? 1 : 2, 4) - 0.5) * 12 -
      max(0, 14 - (x - x0)) * 0.9 -
      max(0, 12 - (nx + 6 - x)) ** 2 * 0.16;
    if (v > b) return null;
    if (b - v < 1.4) return [B.trang, 205 * mo];
    if (b - v < 3.2) return [B.vua, 175 * mo];
    const van = nhieu((x + y) * 0.09, (x - y) * 0.16, 8);
    return [van > 0.66 ? B.trang : van > 0.45 ? B.sang : B.vua, (van > 0.66 ? 115 : 80) * mo];
  });
  // gai băng mọc dọc hai mép đường, càng xa rồng càng cao
  for (let i = 0; i < 9; i++) {
    const x = nx - 16 - i * 10.5;
    if (x < x0 + 4) continue;
    for (const s of [-1, 1]) {
      const h = (7 + bam(i, s + 2) * 9) * min(1, (nx - x) / 40) * (k >= 6 ? 0.6 : 1);
      gai(m, x, ny + s * 23, s * (PI / 2 - 0.5), h, 2.8, 240 * mo);
    }
  }
  if (longMoi) longMoi(m, k);
  else if (k <= 5) {
    const a = [0.75, 1, 1, 1, 1, 0.55][k];
    // thân: các đốt hình mũi giáo nối đuôi, uốn nhẹ
    for (let i = 9; i >= 1; i--) {
      const x = nx - 6 - i * 9.2;
      if (x < x0 - 2) continue;
      const y = ny + sin(i * 0.75 - k * 1.3) * (1.5 + i * 0.75);
      const y2 = ny + sin((i - 1) * 0.75 - k * 1.3) * (1.5 + (i - 1) * 0.75);
      const g = atan2(y2 - y, 9.2);
      gai(m, x - 5, y, g, 17, 7.4 - i * 0.55, 255 * a * (1 - i * 0.055));
      for (const s of [-1, 1])
        gai(m, x, y, g + s * 2.2, 9 - i * 0.5, 2.2, 235 * a * (1 - i * 0.055));
    }
    // bờm gai xoè sau đầu
    for (const [g, L] of [
      [2.75, 24],
      [2.35, 25],
      [1.95, 21],
      [1.55, 14],
    ])
      for (const s of [-1, 1]) gai(m, nx + 2, ny + s * 4, s * g, L, 3.2, 255 * a);
    // đầu: hai nửa mặt cắt, hàm nhọn há
    const h = [1.5, 3, 5, 5, 4, 1][k];
    for (const s of [-1, 1]) {
      mang(
        m,
        [
          [nx - 8, ny, 1],
          [nx - 5, ny + s * 11, 1],
          [nx + 7, ny + s * 12.5, 1],
          [nx + 17, ny + s * (7 + h * 0.6), 1],
          [nx + 35, ny + s * (2.5 + h), 1],
          [nx + 15, ny + s * (1 + h * 0.3), 1],
          [nx + 9, ny, 1],
        ],
        (x, y) => {
          const v = (y - ny) * s;
          const mat = v > 7.5 - (x - nx) * 0.12 ? 2 : v > 3.5 ? 1 : 0;
          return s < 0 ? [B.sang, B.trang, B.sang][mat] : [B.vua, B.sang, B.lam][mat];
        },
        B.vien,
        255 * a,
        1.2,
      );
      mang(
        m,
        [
          [nx + 5, ny + s * 7, 1],
          [nx + 10, ny + s * 9.5],
          [nx + 13, ny + s * 7, 1],
          [nx + 9, ny + s * 6],
        ],
        0x10204a,
        B.trang,
        255 * a,
        0.8,
      );
      if (h > 2)
        for (const u of [22, 28])
          gai(m, nx + u, ny + s * (3 + h * 0.75), -s * (PI / 2 - 0.2), 5, 1.5, 255 * a);
    }
    // hơi lạnh phụt trước mũi
    if (k >= 1 && k <= 4)
      for (let i = 0; i < 5; i++) {
        const g = (i - 2) * 0.28;
        net(
          m,
          [doi(nx + 14, ny, g, 15), doi(nx + 14, ny, g, 24 + bam(i, k) * 4)],
          (t) => 1.8 * (1 - t) + 0.3,
          bacBang(),
          0.85,
        );
      }
  }
  // vỡ tung cuối đường
  if (k >= 5) {
    const q = k - 5;
    for (let i = 0; i < 14; i++) {
      const g = (i / 14) * TAU + 0.1;
      const [x, y] = doi(nx, ny, g, [15, 26, 34][q]);
      gai(
        m,
        x,
        y,
        g + (bam(i, 2) - 0.5) * 0.5,
        [19, 14, 7][q] * (0.75 + bam(i, 3) * 0.35),
        [4, 3, 1.8][q],
        250 * [1, 0.8, 0.45][q],
      );
    }
    for (let i = 0; i < 16; i++) {
      const [x, y] = doi(nx, ny, i * 2.4, 12 + q * 9 + bam(i, 5) * 15);
      manh(m, x, y, 3.2 - q * 0.6, i, VUN, 245 * mo);
    }
  }
  return xenLan(m, [nx, ny], 90);
}

/** CT-15 Mưa băng (MỘT giọt mưa): trụ băng ngược hình nanh rơi cắm phập, hoa tuyết sáu cánh bung dưới đất, trụ rạn rồi nổ thành mảnh. */
function muaBang(k) {
  const m = new Man(114, 114);
  const [nx, ny] = [57, 57];
  const mo = [1, 1, 1, 1, 1, 0.9, 0.6, 0.3][k];
  // bóng rơi
  if (k <= 1)
    m.to((x, y) => {
      const d = hypot((x - nx) / [15, 24][k], (y - ny - 14) / [7, 11][k]);
      return d < 1 ? [B.vien, d < 0.75 ? 110 : 65] : null;
    });
  // hoa tuyết in dưới đất
  if (k >= 2) {
    const R = [30, 50, 53, 53, 53, 53][k - 2];
    hoaTuyet(m, nx, ny + 4, R * 0.94, PI / 6, mo * (k >= 5 ? 0.8 : 1), 2.7);
    for (let i = 0; i < 6; i++) {
      const g = PI / 6 + (i * PI) / 3;
      const [p, q] = [doi(nx, ny + 4, g, R * 0.4), doi(nx, ny + 4, g + PI / 3, R * 0.4)];
      net(m, [p, q], () => 1.2, bacBang(), mo * 0.85);
    }
  }
  // trụ băng rơi, cắm, rạn
  if (k <= 4) {
    const y = [ny - 22, ny - 4, ny + 14, ny + 15, ny + 15][k];
    const run = k === 4 ? 1 : 0;
    const a = [215, 245, 255, 255, 255][k];
    const cao = [26, 38, 50, 48, 46][k];
    gai(m, nx - 8 + run, y - cao * 0.72, PI / 2 - 0.06, cao * 0.6, 4, a);
    gai(m, nx + 8 - run, y - cao * 0.78, PI / 2 + 0.06, cao * 0.56, 4, a);
    gai(m, nx, y - cao, PI / 2, cao, 8.4, a);
    if (k <= 1)
      for (const u of [-13, -5, 5, 13])
        net(
          m,
          [
            [nx + u, y - cao * 0.6],
            [nx + u * 0.9, max(3, y - cao - 12)],
          ],
          (t) => 1.5 * (1 - t),
          bacBang(),
          0.75,
        );
    if (k >= 3)
      for (let i = 0; i < k - 1; i++)
        net(
          m,
          gay(
            [nx - 5 + i * 3, y - cao * 0.9 + i * 5],
            [nx + 4 - i * 2, y - 12 + i * 2],
            6,
            3.4,
            i + 3,
          ),
          () => 0.8,
          [[0, B.vien, 235]],
        );
  }
  // vụn đất băng lúc cắm, rồi mảnh nổ
  if (k === 2 || k === 3)
    for (let i = 0; i < 12; i++) {
      const g = -PI * (0.06 + (i / 11) * 0.88);
      const [x, y] = doi(nx, ny + 12, g, [17, 29][k - 2] + bam(i, 2) * 8);
      gai(m, x, y, g, [9, 6][k - 2], 2, 245);
    }
  if (k >= 5) {
    const q = k - 5;
    for (let i = 0; i < 16; i++) {
      const g = (i / 16) * TAU + 0.12;
      const [x, y] = doi(nx, ny, g, [14, 27, 38][q] + bam(i, 7) * 8);
      gai(m, x, y, g, [16, 11, 6][q], [3.6, 2.7, 1.6][q], 250 * mo);
    }
    bui(m, nx, ny, [26, 32, 36][q], [80, 60, 35][q], B.sang);
  }
  return xenTron(m, [nx, ny], 55);
}

/** CT-16 Vùng băng giá: mặt băng ghép mảng cạnh thẳng đông lại từ tâm, rìa kết hoa băng, vệt loé quét qua và tuyết xoay chậm; hết thì rã từng mảng. */
function vungBangGia(k) {
  const m = new Man(144, 144);
  const [nx, ny] = [72, 72];
  const lap = (k + 2) % 4; // khung 2-5 là vòng lặp
  const vong = k >= 2 && k <= 5;
  const mo = [0.95, 1, 1, 1, 1, 1, 0.8, 0.42][k];
  // hạt mảng: hai vòng + tâm, mỗi điểm thuộc hạt gần nhất
  const H = [[nx, ny, 0]];
  for (const [n, R] of [
    [6, 28],
    [12, 54],
  ])
    for (let i = 0; i < n; i++) {
      const [x, y] = doi(
        nx,
        ny,
        (i / n) * TAU + R * 0.03 + bam(i, n) * 0.24,
        R + (bam(i, n, 2) - 0.5) * 9,
      );
      H.push([x, y, R]);
    }
  const ban = [30, 56, 66, 66, 66, 66, 66, 66][k];
  m.to((x, y) => {
    const g = atan2(y - ny, x - nx);
    // rìa đa giác mười một cạnh
    const goc = (((g / TAU) * 11) % 1) + 1;
    const bien = ban * (cos(PI / 11) / cos(((goc % 1) - 0.5) * (TAU / 11))) + 0.5;
    const r = hypot(x - nx, y - ny);
    if (r > bien) return null;
    let [d1, d2, i1] = [1e9, 1e9, 0];
    for (let i = 0; i < H.length; i++) {
      const d = hypot(x - H[i][0], y - H[i][1]);
      if (d < d1) [d2, d1, i1] = [d1, d, i];
      else if (d < d2) d2 = d;
    }
    if (k >= 6 && bam(i1, 11) < [0.35, 0.7][k - 6]) return null; // rã từng mảng
    if (bien - r < 1.4) return [B.trang, 225 * mo];
    if (bien - r < 3.4) return [B.vua, 185 * mo];
    if (d2 - d1 < 1.5) return [B.trang, 150 * mo];
    // vệt loé quét chéo, mỗi vòng lặp quét hết một lượt chu kỳ 40 px
    const s = (((x + y * 0.6) / 40 - (vong ? lap / 4 : 0)) % 1) + 1;
    if (s % 1 < 0.13) return [B.trang, 125 * mo];
    const v = bam(i1, 5);
    return [v > 0.62 ? B.sang : v > 0.28 ? B.vua : B.lam, 95 * mo];
  });
  // hoa băng kết ở rìa
  if (k >= 1 && k <= 6)
    for (let i = 0; i < 11; i++) {
      const g = ((i + 0.5) / 11) * TAU;
      const R = ban - 5;
      const [x, y] = doi(nx, ny, g, R - 4);
      const L = (k === 1 ? 6 : 10) * (0.8 + bam(i, 3) * 0.35);
      for (const s of [-0.7, 0.7]) gai(m, x, y, g + PI + s, L * 0.75, 2, 230 * mo);
      gai(m, x, y, g + PI, L, 2.6, 240 * mo);
    }
  // tuyết xoay chậm: sáu bông, một vòng lặp = dịch đúng một chỗ
  if (vong || k === 6)
    for (let i = 0; i < 6; i++) {
      const [x, y] = doi(nx, ny, ((i + (vong ? lap / 4 : 0)) / 6) * TAU, 32 + (vong ? 0 : 3));
      hoaTuyet(m, x, y - 3, 6.5, (lap * PI) / 12, mo, 1.2);
    }
  // tâm loé lúc đông lại
  if (k <= 1)
    for (let i = 0; i < 10; i++) {
      const g = (i / 10) * TAU;
      const [x, y] = doi(nx, ny, g, [8, 30][k]);
      gai(m, x, y, g, [19, 15][k], 3, 245);
    }
  return xenTron(m, [nx, ny], 70);
}

/** CT-17 Hàn khí bủa thân: hơi rét thở ra thành nhiều luồng tuyết cuộn, kim băng lớp trước lớp sau phóng toả, hoa tuyết lớn trôi giữa luồng; quanh thân lặng gió. */
function hanKhiBuaThan(k) {
  const m = new Man(234, 234);
  const [nx, ny] = [117, 117];
  const mo = [0.9, 1, 1, 0.92, 0.6, 0.26][k];
  const W = [52, 76, 98, 108, 112, 114][k];
  // sợi gió dài cuốn theo sau, mảnh, để thấy đất
  for (let i = 0; i < 21; i++) {
    const r1 = W - 12 - bam(i, 1) * 8;
    const r0 = max(41, r1 - [10, 30, 46, 54, 54, 46][k] * (0.6 + bam(i, 2) * 0.4));
    if (r1 - r0 < 5) continue;
    const g0 = (i / 21) * TAU + k * 0.13;
    const ds = Array.from({ length: 24 }, (_, j) => {
      const r = r0 + ((r1 - r0) * j) / 23;
      return doi(nx, ny, g0 + (r - 40) * 0.017, r);
    });
    net(
      m,
      ds,
      (t) => [1.2, 1.9, 0.9][i % 3] * sin(PI * (0.08 + t * 0.9)),
      [
        [0.5, B.sang, 215],
        [0, B.vua, 140],
      ],
      mo,
    );
  }
  // kim băng dài phóng qua kẽ mây, thò ra trước mép sóng
  for (let i = 0; i < 16; i++) {
    const g = (i / 16) * TAU + PI / 16 + k * 0.03;
    const L = [15, 26, 30, 24, 14, 7][k] * (0.85 + bam(i, 2) * 0.25);
    const r = min(114, W + 6);
    if (r - L < 40) continue;
    const [x, y] = doi(nx, ny, g, r - L);
    gai(m, x, y, g, L, [2.6, 3.4, 3.6, 3, 2.2, 1.6][k], 250 * mo);
  }
  // mặt sóng: hai lớp cụm mây tuyết phồng chen nhau, sáng từ trên, bụng lam, đuôi tan
  // năm đợt gió mạnh yếu: mặt sóng nhô ra thụt vào, không tròn vành vạnh
  const may = Array.from({ length: 38 }, (_, i) => {
    const g = (i / 38) * TAU + (bam(i, 9) - 0.5) * 0.1 + k * 0.03;
    const dot = (sin(g * 5 + k * 0.4) - 1) * [2, 6, 9, 9, 8, 7][k];
    return [
      ...doi(nx, ny, g, W - 12 + dot + (bam(i, 5) - 0.5) * 9),
      [6, 9, 11, 11, 9.5, 8][k] * (0.62 + bam(i, 6) * 0.55),
    ];
  });
  m.to((x, y) => {
    const R = hypot(x - nx, y - ny);
    if (abs(R - W + 20) > 30) return null;
    let e = -1e9;
    let trong = 0;
    for (const [a, b, r] of may) {
      const v = r - hypot(x - a, y - b);
      if (v > e) {
        e = v;
        trong = (-(y - b) * 0.8 - (x - a) * 0.4) / r; // 1 mặt hứng sáng .. -1 mặt khuất
      }
    }
    if (e < 0) return null;
    if (e < 1.2 && R > W - 12) return [B.lam, 235 * mo];
    if (trong > 0.35) return [B.trang, 240 * mo];
    if (trong > -0.1) return [B.sang, 215 * mo];
    return R > W - 15 || nhieu(x * 0.3, y * 0.3, k) > 0.5 ? [B.vua, 135 * mo] : null;
  });
  // hoa tuyết lớn
  for (let i = 0; i < 7; i++) {
    const r = 46 + (W - 60) * (0.35 + bam(i, 4) * 0.5);
    if (r < 50) continue;
    const [x, y] = doi(nx, ny, ((i + 0.5) / 7) * TAU + k * 0.1, r);
    hoaTuyet(m, x, y, 7.5, k * 0.25 + i, mo, 1.2);
  }
  for (let y = 0; y < m.h; y++)
    for (let x = 0; x < m.w; x++) {
      const r = hypot(x + 0.5 - nx, y + 0.5 - ny);
      if (r > 115 || r < 40) m.data[(y * m.w + x) * 4 + 3] = 0;
    }
  return m;
}

/** CT-18 Triệu Hàn Lang: hai nanh băng lớn trồi lên chụm thành cổng, trong cổng gió tuyết xoáy, loé đôi mắt sói; cổng vỡ cho sói bước ra (sói do quái thật vẽ). */
function trieuHanLang(k) {
  const m = new Man(96, 96);
  const [nx, ny] = [48, 70];
  const mo = [1, 1, 1, 1, 1, 0.95, 0.65, 0.32][k];
  const cao = [0.22, 0.62, 1, 1, 1, 0, 0, 0][k];
  // đất đóng băng quanh cổng
  m.to((x, y) => {
    const d = hypot((x - nx) / 38, (y - ny) / 15) + (nhieu(x * 0.2, y * 0.3, 2) - 0.5) * 0.4;
    const t = [0.55, 0.85, 1, 1, 1, 1, 1, 0.9][k];
    if (d > t) return null;
    return [d > t - 0.09 ? B.trang : d > t * 0.6 ? B.sang : B.vua, (d > t - 0.09 ? 200 : 115) * mo];
  });
  // gió tuyết trong lòng cổng
  if (k >= 1 && k <= 4) {
    const h = [0, 22, 40, 44, 44][k];
    m.to((x, y) => {
      const v = (ny - y) / h;
      if (v < 0 || v > 1) return null;
      const b = 17 * sin(PI * min(1, 0.28 + v * 0.72)) ** 0.7;
      if (abs(x - nx) > b) return null;
      const s = sin(
        Math.log(hypot(x - nx, (y - ny + h * 0.5) * 0.8) + 3) * 5 +
          atan2(y - ny + h * 0.5, x - nx) * 2 -
          k * 1.6,
      );
      return [s > 0.72 ? B.sang : s > 0 ? B.lam : B.toi, s > 0.72 ? 190 : 112];
    });
    // mắt sói
    if (k >= 3) {
      // bóng đầu tối hẳn lại quanh mắt
      m.to((x, y) => {
        const d = hypot((x - nx) / 15, (y - ny + 21) / 11);
        return d < 1 ? [B.vien, 200] : null;
      });
      for (const s of [-1, 1])
        mang(
          m,
          [
            [nx + s * 2.5, ny - 18, 1],
            [nx + s * 6, ny - 24],
            [nx + s * 12, ny - 27, 1],
            [nx + s * 9, ny - 18.5],
          ],
          B.trang,
          0x40e0ff,
          k === 3 ? 215 : 255,
          0.9,
        );
    }
  }
  // hai nanh băng cong chụm đỉnh
  if (cao)
    for (const s of [-1, 1]) {
      const X = (u) => nx + s * u;
      const Y = (v) => ny + 6 - v * cao;
      mang(
        m,
        [
          [X(30), Y(-1)],
          [X(31), Y(24)],
          [X(22), Y(48)],
          [X(2), Y(68), 1],
          [X(13), Y(44)],
          [X(18), Y(22)],
          [X(17), Y(-1)],
        ],
        (x, y, e) => {
          const q = (x - nx) * s;
          const van = floor((y + q * 0.7) / 9) % 2;
          return s < 0
            ? e < 3.4
              ? B.trang
              : van
                ? B.sang
                : B.vua
            : e < 2.6
              ? B.sang
              : van
                ? B.vua
                : B.lam;
        },
        B.vien,
        250,
        1.2,
      );
      for (const [u, g, L] of [
        [32, 0.75, 17],
        [23, 1.2, 12],
        [35, 0.35, 12],
      ])
        gai(m, X(u), ny + 7, s > 0 ? -g : -PI + g, L * cao, 3.2, 250);
    }
  // cổng vỡ
  if (k >= 5) {
    const q = k - 5;
    for (let i = 0; i < 15; i++) {
      const g = -PI * (0.02 + (i / 14) * 0.96);
      const r = [22, 32, 38][q] + bam(i, 3) * 6;
      const [x, y] = [nx + cos(g) * r, ny - 12 + sin(g) * r * 1.1 + q * q * 5];
      gai(m, x, y, g + (bam(i, 4) - 0.5), [15, 11, 7][q], [4, 3.2, 2.2][q], 250 * mo);
    }
    // hai gốc nanh gãy còn lại
    for (const s of [-1, 1])
      for (const [u, L] of [
        [20, 13],
        [27, 17],
        [33, 10],
      ])
        gai(m, nx + s * u, ny + 7, -PI / 2 + s * 0.12, L - q * 3, 4, 250 * mo);
    for (let i = 0; i < 3; i++)
      hoaTuyet(m, nx - 18 + i * 18, ny - 26 + (i % 2) * 11 + q * 6, 5, q + i, mo, 1.1);
  }
  return m;
}

export const CT_HAN_VUONG = {
  "CT-13": the(
    "thien_han_vuong",
    "dap_dat",
    204,
    204,
    6,
    [102, 102],
    dapDatBangGia,
    "Thiên Hàn Vương: Đập đất băng giá (circleAt)",
    "hai vòng gai băng đâm lên nối nhau từ trong ra ngoài, sương giá nứt hình sao, rồi vỡ vụn",
    { u: DAP_DAT_139 },
  ),
  "CT-14": the(
    "thien_han_vuong",
    "doi_lao",
    164,
    100,
    8,
    [116, 50],
    hanLongLaoToi,
    "Thiên Hàn Vương: Hàn long lao tới (charge)",
    "rồng ghép bằng tinh thể băng bờm gai, đất phía sau đóng thành đường băng, cuối đường vỡ tung",
    { bam: true, u: HAN_LONG_MOI((k, long) => hanLongLaoToi(k, long)) },
  ),
  "CT-15": the(
    "thien_han_vuong",
    "mua_bang",
    114,
    114,
    8,
    [57, 57],
    muaBang,
    "Thiên Hàn Vương: Mưa băng (rain)",
    "nanh băng rơi cắm phập, hoa tuyết sáu cánh bung dưới đất, trụ rạn rồi nổ (hình của MỘT vòng mưa)",
  ),
  "CT-16": the(
    "thien_han_vuong",
    "vung_bang",
    144,
    144,
    8,
    [72, 72],
    vungBangGia,
    "Thiên Hàn Vương: Vùng băng giá (pool)",
    "mặt băng ghép mảng đông lại từ tâm, rìa kết gai băng, vệt loé quét qua, tuyết xoay chậm",
    { pha: { lap: [2, 5] }, u: VUNG_BANG_139 },
  ),
  "CT-17": the(
    "thien_han_vuong",
    "han_khi",
    234,
    234,
    6,
    [117, 117],
    hanKhiBuaThan,
    "Thiên Hàn Vương: Hàn khí bủa thân (ring)",
    "luồng tuyết cuộn và kim băng hai lớp toả ra, hoa tuyết trôi giữa, quanh thân lặng gió (vẽ nửa cỡ)",
    { ti_le: 2 },
  ),
  "CT-18": the(
    "thien_han_vuong",
    "goi_han_lang",
    96,
    96,
    8,
    [48, 70],
    trieuHanLang,
    "Thiên Hàn Vương: Triệu Hàn Lang (summon)",
    "hai nanh băng trồi lên chụm thành cổng gió tuyết, loé đôi mắt sói rồi vỡ (hiện ở chỗ từng con ra)",
  ),
};
