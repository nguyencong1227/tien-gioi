// HIỆU ỨNG CHIÊU TRÙM, lô 2 (#2894, mục 100.4): Hắc Giao (thủy, đen biếc) và Linh Hư Yêu Vương (yêu khí tím, vuốt ngà).
// Chiêu tầm quá lớn (đường 440, vòng 200-230) vẽ NỬA CỠ, khai `ti_le: 2`: game phóng x2 (pixel gấp đôi), mọi toạ độ dưới đây là toạ độ ĐÃ thu nửa.
import { SONG_NUOC_MOI } from "./ct-rong-ran.mjs";
import { Man, bam, cong, cung, doi, em, gay, kep, mang, net, nhieu } from "./but.mjs";
import { DAT, bui, manh, thanRan, the, xenLan, xenTron } from "./ct-but.mjs";

const { PI, abs, atan2, cos, floor, hypot, max, min, sin } = Math;
const TAU = PI * 2;
/** Vảy Hắc Giao (đá đen ánh lam) theo bản U của T-02. */
const GIAO = {
  vien: 0x0a1420,
  toi: 0x1c2e40,
  than: 0x2e4a60,
  sang: 0x4fb8c8,
  kim: 0x8cf0f0,
  bung: 0xb8d8d8,
};
const NUOC = [0xf0ffff, 0x6fdcf0, 0x2090c0, 0x0c4878];
/** Yêu khí Linh Hư Yêu Vương theo bản U của T-04: tím, vuốt sừng ngà, mắt vàng. */
const YEU = {
  loi: 0xf6e0ff,
  sang: 0xc070ff,
  than: 0x7a2cd8,
  toi: 0x3c1078,
  vien: 0x180430,
  nga: 0xf4ecdc,
  bong: 0xa898a8,
  mat: 0xffd428,
};
const bacNuoc = (a = 1) => [
  [0.94, NUOC[0], 245 * a],
  [0.7, NUOC[1], 225 * a],
  [0.34, NUOC[2], 190 * a],
  [0, NUOC[3], 130 * a],
];
const bacYeu = (a = 1) => [
  [0.93, YEU.loi, 245 * a],
  [0.64, YEU.sang, 230 * a],
  [0.28, YEU.than, 200 * a],
  [0, YEU.toi, 140 * a],
];
/** Giọt nước có đuôi. */
const giotNuoc = (m, x, y, r, g, a = 1) =>
  net(
    m,
    [doi(x, y, g + PI, r * 2.8), [x, y]],
    (t) => 0.3 + t * r,
    [
      [0.5, NUOC[0], 240],
      [0, NUOC[1], 200],
    ],
    a,
  );

/** Đầu giao nhìn từ trên, mõm sang phải: hai sừng bạc vuốt ngược, mắt lam sáng, râu nước. */
function dauGiao(m, x, y, q, a, goc = 0) {
  const [c, s0] = [cos(goc), sin(goc)];
  const P = (u, v, ...nhon) => [x + (u * c - v * s0) * q, y + (u * s0 + v * c) * q, ...nhon];
  for (const s of [-1, 1])
    net(
      m,
      cong(P(-4, s * 6), P(-14, s * 17), P(-30, s * 13)),
      (t) => 2.6 * q * (1 - t) + 0.4,
      [
        [0.5, 0xf4fcff, 255],
        [0, 0x7890a0, 255],
      ],
      a,
    );
  mang(
    m,
    [
      P(-14, -7),
      P(-3, -11),
      P(9, -6),
      P(22, -5),
      P(27, 0),
      P(22, 5),
      P(9, 6),
      P(-3, 11),
      P(-14, 7),
    ],
    (u, v, e) =>
      abs((v - y) * c - (u - x) * s0) < 1.3
        ? GIAO.kim
        : e < 2.4
          ? GIAO.than
          : (v - y) * c < (u - x) * s0
            ? 0x3f7088
            : GIAO.toi,
    GIAO.vien,
    255 * a,
  );
  for (const s of [-1, 1]) {
    m.to((u, v) =>
      hypot(u - P(4, s * 6.4)[0], v - P(4, s * 6.4)[1]) < 1.9 * q + 0.4 ? [NUOC[0], 255 * a] : null,
    );
    net(
      m,
      cong(P(22, s * 4), P(26, s * 13), P(10, s * 17)),
      (t) => 1.1 * (1 - t) + 0.3,
      [[0, NUOC[1], 235]],
      a,
    );
  }
}

/** CT-07 Sóng nước xé đường (Hắc Giao): con giao bằng nước lao dọc đường, đầu sừng bạc rẽ đất thành khe, hai vách sóng dựng hai bên rồi đổ sập. */
/** `giaoMoi(m, k, F)`: bản U thay con giao (`ct-rong-ran.mjs`); bỏ trống là bản T. */
function songNuocXeDuong(k, giaoMoi = null) {
  const m = new Man(250, 60);
  const [nx, ny] = [2, 30];
  const F = [30, 84, 144, 200, 222, 222, 222, 222][k];
  const tan = max(0, k - 4); // sau khi tới cuối đường thì rút từ gốc ra ngọn
  const dau = [0, 0, 4, 22, 46, 84, 110, 140][k];
  const mo = [1, 1, 1, 1, 1, 0.85, 0.6, 0.3][k];
  // khe đất ướt giữa đường
  const khe = Array.from({ length: 60 }, (_, i) => {
    const x = nx + 2 + ((F - 8) * i) / 59;
    return [x, ny + (nhieu(x * 0.13, 1, 3) - 0.5) * 7];
  });
  net(
    m,
    khe,
    (t) => 4.4 * sin(PI * kep(t * 0.92 + 0.06)) ** 0.5,
    [
      [0.6, 0x081c30, 200],
      [0.2, 0x1c4058, 150],
      [0, DAT[1], 110],
    ],
    mo,
  );
  // hai vách sóng: mép ngoài đứng, bọt trắng cuộn ở đỉnh, cao dần về phía đầu giao
  for (const s of [-1, 1]) {
    const V = [];
    for (let x = max(nx + 6, dau); x <= F - 6; x += 2) {
      const q = (x - dau) / (F - dau);
      V.push([
        x,
        ny + s * (13 + 8 * q ** 0.6 * (tan ? 1 - tan * 0.12 : 1) + sin(x * 0.19 + k * 1.7) * 2.2),
      ]);
    }
    if (V.length < 3) continue;
    const day = (t) => (1 + 5 * t ** 0.7) * (1 - em(0.93, 1, t) * 0.6);
    // vách trong suốt, chỉ đặc ở ngọn sóng đang cuộn sát đầu giao
    net(m, V, day, bacNuoc(0.58), mo);
    const n0 = floor(V.length * 0.68);
    if (k <= 4 && V.length - n0 > 2)
      net(m, V.slice(n0), (t) => day(0.68 + t * 0.32), bacNuoc(), mo);
    for (let i = 2; i < V.length; i += 4) {
      const [x, y] = V[i];
      const r = 1.4 + bam(i, s + 3, k) * 1.8;
      m.to((u, v) =>
        hypot(u - x, v - y - s * 3) < r
          ? [
              v * s < (y + s * 3) * s ? NUOC[1] : NUOC[0],
              (i > V.length * 0.68 && k <= 4 ? 235 : 145) * mo,
            ]
          : null,
      );
      if (i % 8 === 2) giotNuoc(m, x - 3, y - s * (5 + bam(i, k) * 4), 1.3, s > 0 ? 0.6 : -0.6, mo);
    }
  }
  // thân giao lượn trong khe, tan dần về đuôi
  if (giaoMoi) giaoMoi(m, k, F);
  else if (k <= 4) {
    const L = [22, 62, 84, 88, 74][k];
    const ds = Array.from({ length: 40 }, (_, i) => {
      const t = i / 39;
      return [F - 12 - t * L, ny + sin(t * 6.5 + k * 1.6) * 7 * t ** 0.6];
    });
    thanRan(m, ds, (t) => 6.4 * (1 - t) ** 0.7 + 0.6, GIAO, {
      vay: 5,
      troi: k * 4,
      mo: (t) => [0.9, 1, 1, 1, 0.55][k] * (1 - em(0.55, 1, t) * 0.8),
    });
    // vây lưng dựng thành hàng
    for (let i = 5; i < 32; i += 5) {
      const [x, y] = ds[i];
      mang(
        m,
        [
          [x + 3, y, 1],
          [x - 1, y - 2],
          [x - 7, y, 1],
          [x - 1, y + 2],
        ],
        NUOC[1],
        NUOC[3],
        230,
        0.7,
      );
    }
    dauGiao(m, F - 2, ny, [0.72, 0.85, 0.9, 0.9, 0.9][k], [0.85, 1, 1, 1, 0.7][k]);
  }
  // cuối đường: nước đập toé hình quạt rồi rơi thành giọt
  if (k >= 4) {
    const q = k - 4;
    for (let i = 0; i < 13; i++) {
      const g = (i / 12 - 0.5) * 2.7;
      const r = [15, 21, 24, 25][q] * (0.82 + bam(i, 6) * 0.18);
      const a = doi(F, ny, g, r * [0.35, 0.6, 0.8, 0.9][q]);
      net(m, [a, doi(F, ny, g, r)], (t) => (4 - q * 0.8) * (0.3 + t * 0.7), bacNuoc(), mo);
    }
    for (let i = 0; i < 24; i++) {
      const x = dau + bam(i, 1) * (F - dau);
      giotNuoc(m, x, ny + (bam(i, 2, k) - 0.5) * 38, 1.2 + bam(i, 3) * 0.6, PI / 2, mo);
    }
  }
  return xenLan(m, [F, ny], 55);
}

/** CT-08 Vực xoáy nuốt người (Hắc Giao): ba dòng nước xoáy siết vào tâm, thân giao đen cuộn theo một dòng, mắt vực tối; rồi tâm vực phụt cột nước vòng cung. */
function vucXoayNuotNguoi(k) {
  const m = new Man(204, 204);
  const [nx, ny] = [102, 102];
  const mo = [0.75, 1, 1, 1, 0.8, 0.55, 0.36, 0.2][k];
  const ngoai = [99, 98, 92, 82, 72, 78, 84, 88][k];
  const quay = k * 0.75;
  const xoan = (g0, r0, r1, n = 70) =>
    Array.from({ length: n }, (_, i) => {
      const r = r0 + ((r1 - r0) * i) / (n - 1);
      return doi(nx, ny, g0 + quay + Math.log(99 / r) * 2.1, r);
    });
  const trong = k >= 4 ? 40 : [44, 24, 14, 13][k];
  // sợi dòng chảy mờ, để thấy đất
  for (let i = 0; i < 12; i++) {
    const g = (i / 12) * TAU + 0.2;
    const r0 = ngoai * (0.7 + bam(i, 2) * 0.28);
    net(
      m,
      xoan(g, r0, max(trong, r0 * 0.5), 30),
      () => 0.8,
      [[0, i % 2 ? NUOC[1] : NUOC[2], 125]],
      mo,
    );
  }
  // ba dòng xoáy lớn: bụng lam, mép bọt trắng
  for (let i = 0; i < 3; i++) {
    const ds = xoan((i / 3) * TAU, ngoai, trong);
    net(m, ds, (t) => 1 + 5.2 * sin(PI * (0.12 + t * 0.8)), bacNuoc(), mo);
    for (let j = 4; j < 64; j += 6) {
      const [x, y] = ds[j];
      const g = atan2(y - ny, x - nx);
      const [u, v] = doi(x, y, g, 5 + bam(j, i, k) * 2);
      if (hypot(u - nx, v - ny) < 97) m.sao(u, v, 1, NUOC[1], NUOC[0], 230 * mo);
    }
  }
  // thân giao cuộn giữa hai dòng, đầu chúi vào tâm
  if (k <= 3) {
    const dai = xoan(PI / 3, [80, 72, 62, 54][k], [50, 34, 24, 22][k], 60).reverse();
    const a = [0.7, 1, 1, 0.8][k];
    thanRan(m, dai, (t) => 6 * (1 - t) ** 0.6 + 0.7, GIAO, { vay: 5, mo: () => a });
    const [p, q] = [dai[0], dai[3]];
    dauGiao(m, p[0], p[1], 0.72, a, atan2(p[1] - q[1], p[0] - q[0]));
  }
  // mắt vực
  const mat = [6, 11, 14, 16, 0, 0, 0, 0][k];
  if (mat)
    m.to((x, y) => {
      const d = hypot(x - nx, y - ny) + sin(atan2(y - ny, x - nx) * 7 - quay * 3) * 0.45;
      return d < mat
        ? [d < mat - 3 ? 0x04101c : NUOC[3], (d < mat - 3 ? 150 : 225) * mo]
        : d < mat + 2
          ? [NUOC[0], 230 * mo]
          : null;
    });
  // nổ quanh tâm (bán kính 70 thật = 35 ở đây): vành nước + các cột phụt lên, giữa rỗng
  if (k >= 4) {
    const q = k - 4;
    const r = [23, 31, 33, 33][q];
    const a = [1, 0.9, 0.55, 0.25][q];
    net(
      m,
      cung(nx, ny, r, r, 0, TAU, 80),
      (t) => [4.6, 3.4, 2, 1.2][q] + sin(t * TAU * 7) * 1.1,
      bacNuoc(),
      a,
    );
    if (q <= 2)
      for (let i = 0; i < 11; i++) {
        const g = (i / 11) * TAU + 0.15;
        const [x, y] = [nx + cos(g) * r * 0.86, ny + sin(g) * r * 0.86];
        const cao = [30, 24, 11][q] * (0.7 + bam(i, 4) * 0.3);
        net(
          m,
          cong([x, y], [x + cos(g) * 2, y - cao * 0.7], [x + cos(g) * 9, y - cao]),
          (t) => [3.4, 2.4, 1.4][q] * (1 - t * 0.75),
          bacNuoc(),
          a,
        );
      }
    for (let i = 0; i < 20; i++) {
      const g = i * 2.4;
      const [x, y] = doi(nx, ny, g, 14 + q * 9 + bam(i, 8) * 14);
      giotNuoc(
        m,
        x,
        y - [14, 12, 4, 0][q],
        1.6 - q * 0.2,
        q < 2 ? -PI / 2 + cos(g) * 0.5 : PI / 2,
        a,
      );
    }
  }
  return xenTron(m, [nx, ny], 100);
}

/** CT-09 Vảy giáp hộ thân (Hắc Giao): vảy đen biếc to bằng bàn tay bay tới lợp thành mai quanh thân, ánh nước chạy vòng theo mép vảy; hết thì vảy rụng. */
function vayGiapHoThan(k) {
  const m = new Man(116, 114);
  const [cx, cy] = [58, 61];
  const lap = (k + 1) % 4; // khung 3-6 là vòng lặp
  const vong = k >= 3 && k <= 6;
  // một vảy: gốc phẳng, bụng tròn, gờ sáng ở mép dưới
  const vay = (x, y, r, sang, a) =>
    m.to((u, v) => {
      const [dx, dy] = [(u - x) / r, (v - y) / (r * 1.15)];
      const d = dy > 0 ? hypot(dx, dy) : max(abs(dx), -dy * 1.5);
      if (d > 1) return null;
      const e = (1 - d) * r;
      if (e < 1) return [GIAO.vien, a];
      if (e < 2.3 && dy > -0.1) return [sang > 0.5 ? NUOC[0] : sang > 0 ? GIAO.kim : GIAO.sang, a];
      if (abs(dx) < 0.14 && dy < 0.45) return [sang > 0 ? GIAO.kim : 0x4a7890, a];
      return [dy < -0.15 ? 0x142436 : dx < 0 ? GIAO.than : GIAO.toi, a];
    });
  // hàng vây lưng biếc dựng trên đỉnh mai, vây giữa cao nhất
  if (k >= 1 && k <= 6)
    for (const i of [-3, -2, -1, 0, 1, 2, 3]) {
      const [x, y] = [cx + i * 10.5, cy - 40 + i * i * 2.6];
      const L = (17 - abs(i) * 2.2) * (k === 1 ? 0.5 : 1);
      mang(
        m,
        [
          [x - 5, y + 6],
          [x - 3 + i, y - L * 0.45],
          [x + i * 2.4, y - L, 1],
          [x + 4 + i, y - L * 0.3],
          [x + 5, y + 6],
        ],
        (u) => (u < x + i ? NUOC[1] : 0x2a98a8),
        k === 2 ? NUOC[0] : GIAO.vien,
        [0, 235, 255, 225, 225, 225, 225][k],
      );
    }
  // lợp như vảy cá: hàng dưới trước, hàng trên đè lên; chỉ giữ vành ngoài của mai, giữa rỗng cho thấy trùm
  for (let hang = 9; hang >= 0; hang--)
    for (let cot = -4; cot <= 4; cot++) {
      const [ox, oy] = [(cot + (hang % 2) / 2) * 12.6, -41 + hang * 9.2];
      const n = hypot(ox / 50, oy / 45);
      // mai hở phía trước ngực: áo giáp khoác, không phải vòng tròn kín
      if (n > 1 || n < 0.64 || (oy > 14 && abs(ox) < 27)) continue;
      const i = hang * 9 + cot;
      const g = atan2(oy, ox);
      const den = k === 0 ? 0.42 + bam(i, 1) * 0.2 : k === 1 ? 0.8 + bam(i, 1) * 0.12 : 1;
      const pha = ((g + PI / 2) / TAU) * 2 - lap / 4; // hai vệt sáng đối nhau chạy vòng
      const p = pha - floor(pha);
      const sang = k === 2 ? 1 : vong ? (p < 0.16 ? 1 : p < 0.34 ? 0.4 : 0) : 0;
      if (k === 7 && bam(i, 9) < 0.4) continue;
      vay(
        cx + ox * den,
        cy + oy * den + (k === 7 ? 2 + bam(i, 5) * 7 : 0),
        [4.6, 6.2, 7.4, 7.4, 7.4, 7.4, 7.4, 6.6][k],
        sang,
        [170, 235, 255, 225, 225, 225, 225, 90][k],
      );
    }
  // chớp khép giáp + tia nước bắn ra kẽ vảy
  if (k === 2)
    for (let i = 0; i < 12; i++) {
      const g = (i / 12) * TAU + 0.13;
      net(
        m,
        [
          [cx + cos(g) * 26, cy + sin(g) * 24],
          [cx + cos(g) * 34, cy + sin(g) * 31],
        ],
        (t) => 1.8 * t + 0.3,
        bacNuoc(),
      );
    }
  // hơi nước mảnh cuộn dưới chân
  if (k >= 1)
    for (const s of [-1, 1]) {
      const p = vong ? (lap * TAU) / 4 : k;
      const ds = Array.from({ length: 26 }, (_, i) => [
        cx + s * (6 + i * 1.35),
        cy + 36 + sin(i * 0.5 - p) * 2 - (i / 26) ** 2 * 12,
      ]);
      net(
        m,
        ds,
        (t) => 1.7 * sin(PI * t) + 0.2,
        [
          [0.5, NUOC[0], 190],
          [0, NUOC[1], 130],
        ],
        k === 7 ? 0.4 : 1,
      );
    }
  return m;
}

/** CT-10 Vòng nổ yêu khí (Linh Hư Yêu Vương): tường lửa tím hình vuốt cuộn toả ra ngoài, sau lưng để lại vằn hổ cháy âm ỉ; trong lòng vòng yên lặng. */
function vongNoYeuKhi(k) {
  const m = new Man(234, 234);
  const [nx, ny] = [117, 117];
  const W = [48, 70, 92, 106, 109, 111][k];
  const mo = [0.9, 1, 1, 0.9, 0.55, 0.24][k];
  // vằn hổ trên đất: nét nhọn hai đầu, hai bên so le
  for (let i = 0; i < 26; i++) {
    const g = (i / 26) * TAU + 0.1;
    const r0 = 40 + (i % 2) * 17 + bam(i, 1) * 5;
    const r1 = min(W - 9, r0 + 25 + bam(i, 2) * 16);
    if (r1 - r0 < 6) continue;
    const ds = cong(
      doi(nx, ny, g, r0),
      doi(nx, ny, g + 0.17, (r0 + r1) / 2),
      doi(nx, ny, g + 0.02, r1),
    );
    net(
      m,
      ds,
      (t) => 3 * sin(PI * t) ** 0.8 + 0.2,
      [
        [0.3, YEU.vien, 215],
        [0, YEU.toi, 170],
      ],
      mo,
    );
    if (k < 5) net(m, ds, (t) => 1.1 * sin(PI * t), [[0, k < 3 ? YEU.sang : YEU.than, 235]], mo);
  }
  // tường lửa: hai chục lưỡi nhọn cuốn theo một chiều, chân sáng, ngọn sẫm
  const H = [13, 22, 26, 22, 15, 8][k];
  m.to((x, y) => {
    const r = hypot(x - nx, y - ny);
    const d = r - (W - H * 0.62);
    if (d < -9 || d > H) return null;
    const g = (atan2(y - ny, x - nx) / TAU + 1) * 20 - (d / H) * 0.85 + k * 0.4;
    const i = floor(g) % 20;
    const rang = 1 - abs((g - floor(g)) * 2 - 1);
    const cao = H * (0.34 + 0.66 * rang ** 0.8) * (0.72 + bam(i, 3) * 0.28);
    if (d > cao) return null;
    if (d < 0)
      return k < 5 && nhieu(x * 0.22, y * 0.22, k) > 0.42 - d * 0.03
        ? [YEU.toi, (130 + d * 11) * mo]
        : null;
    const q = d / cao;
    if (cao - d < 1.3) return [YEU.vien, 225 * mo];
    return q < 0.2
      ? [YEU.sang, 235 * mo]
      : q < 0.34
        ? [YEU.loi, 245 * mo]
        : q < 0.62
          ? [YEU.sang, 240 * mo]
          : [YEU.than, 235 * mo];
  });
  // chín bộ vuốt ngà nhô ra khỏi lửa, cào theo chiều cuốn
  for (let i = 0; i < 9; i++)
    for (let j = 0; j < 3; j++) {
      const g = (i / 9) * TAU + j * 0.085 + k * 0.05;
      const R = min(114, W + 5 - abs(j - 1) * 3);
      net(
        m,
        cong(doi(nx, ny, g, W - H * 0.45), doi(nx, ny, g + 0.02, R), doi(nx, ny, g + 0.17, R)),
        (t) => [2, 2.8, 3, 2.6, 1.8, 1][k] * (1 - t) ** 0.7 + 0.3,
        [
          [0.6, 0xffffff, 255],
          [0.2, YEU.nga, 255],
          [0, YEU.vien, 235],
        ],
        mo,
      );
    }
  // tàn yêu khí bay ngược vào
  for (let i = 0; i < 30; i++) {
    const [x, y] = doi(nx, ny, i * 2.4 + k * 0.2, max(38, W - 14 - bam(i, 6, k) * 34));
    m.sao(x, y, i % 3 ? 1 : 2, YEU.sang, YEU.loi, 225 * mo);
  }
  // xén trong / ngoài vành
  for (let y = 0; y < m.h; y++)
    for (let x = 0; x < m.w; x++) {
      const r = hypot(x + 0.5 - nx, y + 0.5 - ny);
      if (r > 115 || r < 35) m.data[(y * m.w + x) * 4 + 3] = 0;
    }
  return m;
}

/** CT-11 Truy kích kẻ đứng xa (Linh Hư Yêu Vương): bàn chân thú khổng lồ bằng yêu khí giáng từ trời xuống, bốn vuốt ngà bập đất, để lại dấu chân cháy tím. */
function truyKich(k) {
  const m = new Man(144, 144);
  const [nx, ny] = [72, 72];
  const mo = [1, 1, 1, 1, 0.95, 0.8, 0.55, 0.28][k];
  // năm đệm: đệm lớn + bốn ngón xoè xuống phía trước, vuốt chìa ra
  const NGON = [-0.95, -0.33, 0.33, 0.95];
  const ban = (oy, q, tomau, vien, a) => {
    const X = (u) => nx + u * q;
    const Y = (v) => ny + oy + v * q;
    mang(
      m,
      [
        [X(-24), Y(-2)],
        [X(-17), Y(-20)],
        [X(0), Y(-25)],
        [X(17), Y(-20)],
        [X(24), Y(-2)],
        [X(12), Y(5)],
        [X(0), Y(1)],
        [X(-12), Y(5)],
      ],
      tomau,
      vien,
      a,
      1.5,
    );
    for (const g of NGON) {
      const [u, v] = [sin(g) * 33, cos(g) * 25 - 3];
      mang(
        m,
        [
          [X(u - 9), Y(v)],
          [X(u), Y(v - 10)],
          [X(u + 9), Y(v)],
          [X(u + 6), Y(v + 9)],
          [X(u - 6), Y(v + 9)],
        ],
        tomau,
        vien,
        a,
        1.5,
      );
    }
  };
  const vuot = (oy, q, a, dai = 1) => {
    for (const g of NGON) {
      const [u, v] = [nx + sin(g) * 33 * q, ny + oy + (cos(g) * 25 + 4) * q];
      const h = PI / 2 - g * 0.75;
      net(
        m,
        cong([u, v], doi(u, v, h - 0.25, 9 * q * dai), doi(u, v, h + 0.1, 18 * q * dai)),
        (t) => 4 * q * (1 - t) ** 0.8 + 0.4,
        [
          [0.55, 0xffffff, 255],
          [0.2, YEU.nga, 255],
          [0, YEU.bong, 255],
        ],
        a,
      );
    }
  };
  // bóng đổ báo chỗ rơi
  if (k <= 1)
    m.to((x, y) => {
      const d = hypot((x - nx) / [30, 48][k], (y - ny) / [26, 42][k]);
      return d < 1 ? [YEU.vien, d < 0.8 ? 95 : 60] : null;
    });
  // nứt đất toả ra dưới vuốt
  if (k >= 2)
    for (let i = 0; i < 11; i++) {
      const g = (i / 11) * TAU + 0.25;
      const L = [54, 66, 67, 67, 67, 67][k - 2] * (0.82 + bam(i, 2) * 0.18);
      const ds = gay(doi(nx, ny, g, 24), doi(nx, ny, g, L), 5, 4, i);
      net(m, ds, (t) => 2.8 * (1 - t) + 0.4, [[0, YEU.vien, 230]], mo);
      if (k <= 5) net(m, ds, (t) => 1.3 * (1 - t), [[0, YEU.sang, 245]], mo);
    }
  // dấu chân lõm cháy
  if (k >= 3)
    ban(
      4,
      1,
      (_x, _y, e) => (e < 3.4 && k <= 5 ? [YEU.than, 220] : [YEU.vien, 140]),
      k <= 5 ? YEU.sang : YEU.toi,
      255 * mo,
    );
  // bàn chân đang giáng: mờ ở trên cao, đặc lúc chạm; khói yêu khí kéo dài phía cổ chân
  if (k <= 3) {
    const oy = [-26, -12, 3, -6][k];
    const a = [120, 190, 235, 85][k];
    for (let i = 0; i < 7; i++) {
      const x = nx - 18 + i * 6;
      net(
        m,
        cong(
          [x, ny + oy - 14],
          [x + sin(i * 2 + k) * 6, ny + oy - 30],
          [nx + (x - nx) * 0.6, ny + oy - 44 + abs(i - 3) * 3],
        ),
        (t) => 4.6 * (1 - t * 0.8),
        bacYeu(0.8),
        a / 255,
      );
    }
    if (k < 3) {
      const q = [0.84, 0.94, 1.06][k];
      ban(
        oy,
        q,
        (x, y, e) => (e < 3 ? YEU.sang : nhieu(x * 0.25, y * 0.5, 7) > 0.62 ? YEU.toi : YEU.than),
        YEU.vien,
        a,
      );
      vuot(oy, q, a / 255);
    }
  }
  // chạm đất: vành xung lực
  if (k === 2 || k === 3) {
    const r = k === 2 ? 52 : 65;
    net(
      m,
      cung(nx, ny, r, r, 0, TAU, 90),
      (t) => (k === 2 ? 3.4 : 2) + sin(t * TAU * 9) * 0.8,
      bacYeu(),
      k === 2 ? 1 : 0.8,
    );
  }
  if (k >= 2)
    for (let i = 0; i < 18; i++) {
      const q = k - 2;
      const [x, y] = doi(nx, ny, i * 2.4, min(64, 34 + q * 9 + bam(i, 4) * 14));
      manh(
        m,
        x,
        y - [6, 9, 7, 3, 0, 0][q],
        max(1.6, 4 - q * 0.5),
        i + q,
        [YEU.sang, YEU.toi, YEU.vien],
        245 * mo,
      );
    }
  if (k >= 3)
    for (let i = 0; i < 5; i++)
      bui(m, nx - 34 + i * 17, ny + 14 - (k - 3) * 4 - (i % 2) * 14, 11, 75 * mo, 0x9a70c0);
  return xenTron(m, [nx, ny], 70);
}

/** CT-12 Dịch chuyển chớp (Linh Hư Yêu Vương): không gian rách một khe dọc, trong khe loé đôi mắt vàng và cặp sừng ngà, rồi sét đen tím phóng tám hướng, sóng xung toả tới mép. */
function chopDen(k) {
  const m = new Man(194, 194);
  const [nx, ny] = [97, 97];
  const mo = [1, 1, 1, 0.85, 0.55, 0.26][k];
  // nét khí bị hút vào khe trước khi rách
  if (k === 0)
    for (let i = 0; i < 26; i++) {
      const g = (i / 26) * TAU + 0.06;
      const r = 52 + bam(i, 1) * 34;
      net(
        m,
        [doi(nx, ny, g, r), doi(nx, ny, g + 0.1, r - 22)],
        (t) => 0.4 + t * 1.6,
        bacYeu(),
        0.9,
      );
    }
  // sét đen viền tím phóng ra tám hướng, dài dần, có nhánh
  const L = [0, 72, 88, 91, 91, 91][k];
  if (L)
    for (let i = 0; i < 8; i++) {
      const g = (i / 8) * TAU + 0.22;
      const ds = gay(
        doi(nx, ny, g, 16),
        doi(nx, ny, g, L * (0.88 + bam(i, 2) * 0.12)),
        8,
        7,
        i * 3 + min(k, 2),
      );
      const nh = ds[4];
      const nhanh = gay(nh, doi(nh[0], nh[1], g + (i % 2 ? 0.7 : -0.7), L * 0.3), 4, 4, i + 40);
      for (const [d, w] of [
        [ds, 1],
        [nhanh, 0.6],
      ]) {
        net(
          m,
          d,
          (t) => (5 - k * 0.5) * w * (1 - t * 0.7),
          [
            [0.45, YEU.sang, 235],
            [0, YEU.than, 130],
          ],
          mo,
        );
        net(m, d, (t) => 1.9 * w * (1 - t * 0.6), [[0, k <= 2 ? YEU.vien : YEU.toi, 250]], mo);
        if (k <= 2) net(m, d, () => 0.5, [[0, 0xffffff, 235]], mo * 0.8);
      }
    }
  // sóng xung: vành đứt đoạn như mảnh gương
  if (k >= 1) {
    const r = [0, 46, 74, 89, 91, 92][k];
    for (let i = 0; i < 14; i++) {
      const g = (i / 14) * TAU + k * 0.07;
      net(
        m,
        cung(nx, ny, r, r, g, g + 0.3, 12),
        (t) => [0, 4, 4, 3, 2, 1.2][k] * sin(PI * t) + 0.3,
        bacYeu(),
        mo,
      );
    }
  }
  // khe rách: thoi dọc đen, mép tím răng cưa; khép lại dần
  const rong = [5, 21, 17, 7, 2, 0][k];
  const cao = [48, 66, 60, 46, 30, 0][k];
  if (rong) {
    m.to((x, y) => {
      const v = abs(y - ny) / cao;
      if (v >= 1) return null;
      const b = rong * (1 - v) ** 0.75 * (0.82 + nhieu(y * 0.33, x > nx ? 1 : 9, 5) * 0.4) + 0.8;
      const e = b - abs(x - nx);
      if (e < 0) return e > -2.2 ? [YEU.sang, 170 * mo] : null;
      return e < 1.6 ? [YEU.loi, 250 * mo] : e < 3.6 ? [YEU.than, 245 * mo] : [0x0a0216, 240 * mo];
    });
    // mắt + sừng trong khe
    if (k === 1 || k === 2)
      for (const s of [-1, 1]) {
        mang(
          m,
          [
            [nx + s * 3, ny - 1, 1],
            [nx + s * 7, ny - 6],
            [nx + s * 13, ny - 9, 1],
            [nx + s * 9, ny - 2],
          ],
          YEU.mat,
          0xff8a10,
          255,
          0.8,
        );
        net(
          m,
          cong([nx + s * 5, ny - 14], [nx + s * 17, ny - 22], [nx + s * 8, ny - 43]),
          (t) => 3.4 * (1 - t) + 0.4,
          [
            [0.5, 0xffffff, 255],
            [0.15, YEU.nga, 255],
            [0, YEU.bong, 255],
          ],
        );
      }
  }
  // mảnh không gian vỡ
  if (k >= 1)
    for (let i = 0; i < 18; i++) {
      const [x, y] = doi(nx, ny, i * 2.4, min(86, 20 + k * 15 + bam(i, 5) * 18));
      manh(
        m,
        x,
        y,
        max(1.6, 5.4 - k * 0.8),
        i * 1.3 + k * 0.5,
        [YEU.loi, YEU.sang, YEU.toi],
        240 * mo,
      );
    }
  return xenTron(m, [nx, ny], 95);
}

export const CT_GIAO_YEU = {
  "CT-07": the(
    "hac_giao",
    "song_nuoc",
    250,
    60,
    8,
    [2, 30],
    songNuocXeDuong,
    "Hắc Giao: Sóng nước xé đường (line)",
    "giao nước sừng bạc lao rẽ đất thành khe, hai vách sóng dựng hai bên rồi đổ sập (vẽ nửa cỡ)",
    { ti_le: 2, u: SONG_NUOC_MOI((k, giao) => songNuocXeDuong(k, giao)) },
  ),
  "CT-08": the(
    "hac_giao",
    "vuc_xoay",
    204,
    204,
    8,
    [102, 102],
    vucXoayNuotNguoi,
    "Hắc Giao: Vực xoáy nuốt người (pull)",
    "ba dòng xoáy siết vào mắt vực, thân giao cuộn theo, rồi tâm vực phụt vành cột nước (vẽ nửa cỡ)",
    { ti_le: 2 },
  ),
  "CT-09": the(
    "hac_giao",
    "vay_giap",
    116,
    114,
    8,
    [58, 88],
    vayGiapHoThan,
    "Hắc Giao: Vảy giáp hộ thân (buff)",
    "vảy đen biếc dựng lên lợp thành mai quanh thân, ánh nước chạy vòng mép vảy, hết thì vảy rụng",
    { bam: true, pha: { lap: [3, 6] } },
  ),
  "CT-10": the(
    "yeu_vuong",
    "vong_no",
    234,
    234,
    6,
    [117, 117],
    vongNoYeuKhi,
    "Linh Hư Yêu Vương: Vòng nổ yêu khí (ring)",
    "tường lửa tím hình vuốt toả ra, để lại vằn hổ cháy âm ỉ, trong lòng vòng yên (vẽ nửa cỡ)",
    { ti_le: 2 },
  ),
  "CT-11": the(
    "yeu_vuong",
    "truy_kich",
    144,
    144,
    8,
    [72, 72],
    truyKich,
    "Linh Hư Yêu Vương: Truy kích kẻ đứng xa (circleAt)",
    "bàn chân thú yêu khí giáng từ trời, bốn vuốt ngà bập đất, để lại dấu chân cháy tím",
  ),
  "CT-12": the(
    "yeu_vuong",
    "chop_den",
    194,
    194,
    6,
    [97, 97],
    chopDen,
    "Linh Hư Yêu Vương: Dịch chuyển chớp (blink)",
    "không gian rách khe dọc loé mắt vàng sừng ngà, sét đen tím phóng tám hướng, sóng xung toả tới mép",
  ),
};
