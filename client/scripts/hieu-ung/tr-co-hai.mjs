// DẤU HIỆU TRẠNG THÁI, lô 1 (#2944, mục 100.4): bảy trạng thái CÓ HẠI có bit công khai ở `STATUS_BIT` (`shared/src/skills.ts`).
// Một quái mang tối đa `MAX_STATUSES` = 4 trạng thái cùng lúc, nên MỖI trạng thái giữ một CHỖ RIÊNG quanh thân (xem `cho`) và một dáng riêng:
//   choáng = vành sao trên trán | độc = bọt bên trái | bỏng = lửa bên phải | chảy máu = ba vết vuốt ngực trái | vỡ giáp = khiên nứt ngực phải
//   suy yếu = mũi tên chúc xuống hai bên hông | tê cóng = tinh thể băng dưới chân.
// Khung 56x44, neo (28, 22) = gốc thực thể (giữa thân). Bỏ trống ba hàng trên cùng: thanh máu của quái nhỏ nhất (`-radius - 10`) nằm ở đó.
import { Man, Truong, mang } from "./but.mjs";

const { PI, abs, cos, floor, hypot, max, sin } = Math;
const TAU = PI * 2;
export const W = 56;
export const H = 44;
export const NEO = [28, 22];
export const KHUNG = 8;
const VIEN = 0x140c14;

/** Viền tối một điểm quanh nét đặc: đọc được trên cả tuyết lẫn cỏ sẫm. */
export function vien(m, c = VIEN, a = 190) {
  const { w, h } = m;
  const cu = m.data.slice();
  const dac = (x, y) => x >= 0 && y >= 0 && x < w && y < h && cu[(y * w + x) * 4 + 3] > 170;
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++)
      if (!dac(x, y) && (dac(x - 1, y) || dac(x + 1, y) || dac(x, y - 1) || dac(x, y + 1)))
        m.phu(x, y, c, a);
  return m;
}
const frac = (v) => v - floor(v);

/** TR-01 Bỏng: ba lưỡi lửa bám hông phải, lưỡi giữa cao nhất, tàn lửa bay lên. */
function bong(k) {
  const m = new Man(W, H);
  const t = k / KHUNG;
  const T = new Truong(W, H);
  for (const [i, [x, cao, r]] of [
    [43.5, 9, 2.1],
    [47.5, 15.5, 3.1],
    [51.2, 8.5, 1.9],
  ].entries()) {
    const c = cao * (0.84 + 0.16 * sin(TAU * (t * 2 + i * 0.37)));
    const ds = Array.from({ length: 13 }, (_, j) => {
      const u = j / 12;
      return [x + sin(TAU * (t + i * 0.3) - u * 4.2) * 2.4 * u, 24 - c * u];
    });
    T.net(
      ds,
      (u) => r * (1 - u) ** 0.75 * (0.75 + u * 0.8) + 0.3,
      (u) => 1 - u * 0.45,
    );
  }
  m.do(T, [
    [0.74, 0xfff2a8, 255],
    [0.46, 0xffb63a, 255],
    [0.16, 0xff6a1e, 255],
    [0, 0xc42a10, 235],
  ]);
  vien(m, 0x3a0a04);
  for (let i = 0; i < 3; i++) {
    const u = frac(t + i / 3);
    m.phu(
      43 + i * 4 + sin(TAU * u + i) * 1.6,
      12 - u * 8,
      u < 0.5 ? 0xffd868 : 0xff7a28,
      255 * (1 - u * 0.6),
    );
  }
  return m;
}

/** TR-02 Độc: bốn bọt lục sủi từ hông trái lên, to dần rồi vỡ thành vành hở, mỗi bọt có vành sẫm riêng nên chạm nhau vẫn tách. */
function doc(k) {
  const m = new Man(W, H);
  const t = k / KHUNG;
  for (const [i, [x, r, lui]] of [
    [4.4, 2.7, 0],
    [11, 3.6, 0.36],
    [5.6, 2.2, 0.52],
    [13.2, 2.3, 0.86],
  ].entries()) {
    const u = frac(t + lui);
    const cx = x + sin(TAU * u + i * 2) * 1.1;
    const cy = 23 - u * 14;
    const R = r * (0.45 + 0.55 * Math.min(1, u * 2));
    const X = floor(cx) + 0.5;
    const Y = floor(cy) + 0.5;
    const vo = u > 0.86;
    m.to((px, py) => {
      const d = hypot(px - X, py - Y);
      if (vo) {
        const g = Math.atan2(py - Y, px - X);
        return abs(d - R - 0.6) < 0.7 && sin(g * 5 + 0.6) > 0 ? [0xb8f070, 255] : null;
      }
      if (d > R + 1) return null;
      if (d > R) return [0x16400c, 255];
      if (d > R - 1.05) return [0x4f9a2a, 255];
      return [px + py < X + Y - R * 0.55 ? 0xf0ffc0 : 0x8be04e, 255];
    });
  }
  return m;
}

/** TR-03 Chảy máu: ba vết vuốt mảnh trên ngực trái, máu ứa thành giọt to rơi xuống bụng. */
function mau(k) {
  const m = new Man(W, H);
  const t = k / KHUNG;
  const dap = 0.5 + 0.5 * cos(TAU * t);
  for (const i of [0, 1, 2]) {
    const L = i === 1 ? 9 : 7;
    for (let j = 0; j < L; j++) {
      const x = 16.5 + i * 3.6 + j * 0.5;
      const y = 14.5 + (i === 1 ? -1 : 0) + j;
      const giua = j > 1 && j < L - 2;
      m.phu(x, y, giua && dap > 0.5 ? 0xff8078 : 0xe8283c, 255);
      if (giua) m.phu(x + 1, y, 0x9c0c20, 255);
    }
  }
  for (const [i, x] of [18, 23.5].entries()) {
    const u = frac(t + i * 0.5);
    const y = 23 + u * u * 7;
    for (const [dx, dy, c] of [
      [0, -3, 0xb8142a],
      [0, -2, 0xe8283c],
      [-1, -1, 0xe8283c],
      [0, -1, 0xff5a60],
      [1, -1, 0xb8142a],
      [-1, 0, 0xffb0a8],
      [0, 0, 0xff5a60],
      [1, 0, 0xb8142a],
      [0, 1, 0xb8142a],
    ])
      m.phu(x + dx, y + dy, c, u > 0.8 ? 180 : 255);
  }
  return vien(m, 0x2a0408);
}

/** TR-04 Tê cóng: chùm tinh thể băng mọc quanh chân, ánh sáng chạy từ trái sang phải, hơi lạnh bò sát đất. */
function bang(k) {
  const m = new Man(W, H);
  const t = k / KHUNG;
  m.to((x, y) => {
    const d = hypot((x - 28) / 23, (y - 38) / 4.4);
    const s = sin(x * 0.42 - TAU * t) * 0.12;
    return d < 1 + s && d > 0.5 ? [0xc8f4ff, 110] : null;
  });
  const G = [
    [9, 4, -0.42],
    [15, 9, -0.25],
    [21, 6.5, -0.1],
    [28, 5, 0.05],
    [34.5, 7, 0.12],
    [41, 9.5, 0.28],
    [47, 4, 0.45],
  ];
  const sang = t * 7;
  for (const [i, [x, cao, ng]] of G.entries()) {
    const y = 41 - (abs(x - 28) / 19) * 2.4;
    const [tx, ty] = [x + ng * cao, y - cao];
    const gan = Math.min(abs(sang - i), 7 - abs(sang - i)) < 0.8;
    mang(
      m,
      [
        [tx, ty, 1],
        [x + 2.4, y - 2.4, 1],
        [x + 1.6, y, 1],
        [x - 1.6, y, 1],
        [x - 2.4, y - 2.4, 1],
      ],
      (u, v) => {
        const g = u - (x + ng * (y - v));
        if (gan) return g < 0.4 ? 0xffffff : 0xb8f0ff;
        return g < -0.3 ? 0xd4f8ff : g < 1 ? 0x7fdcff : 0x3c98d8;
      },
    );
  }
  return vien(m, 0x0a2c50);
}

/** TR-05 Vỡ giáp: khiên vàng nhỏ nứt đôi trên ngực phải, hai nửa giật ra rồi khép lại, mảnh vụn văng xuống. */
function vo(k) {
  const m = new Man(W, H);
  const t = k / KHUNG;
  const ho = [0, 1, 2, 2, 2, 1, 1, 0][k % KHUNG];
  const tren = 17;
  for (const s of [-1, 1]) {
    const cx = 35 + s * (0.5 + ho * 0.6);
    const dy = s > 0 ? ho * 0.5 : 0;
    // đường nứt gãy khúc chung của hai nửa
    const nut = (y) => [0, 0.8, 1.4, 0.4, -0.8, -1.2, -0.2, 0.6, 0.6, 0][floor(y - tren)] ?? 0;
    m.to((x, y) => {
      const v = y - dy - tren;
      if (v < 0 || v > 10) return null;
      const u = (x - cx - nut(y - dy)) * s;
      const rong = v < 4.5 ? 4.6 : 4.6 * Math.sqrt(max(0, 1 - ((v - 4.5) / 5.6) ** 2));
      if (u < 0 || u > rong - (v < 1 ? 1 : 0)) return null;
      const mep = u > rong - 1.2 || v < 1;
      return [mep ? 0xfff0a0 : u < 1 ? 0x8a5a10 : s < 0 ? 0xffd34d : 0xd8a02c, 255];
    });
  }
  for (let i = 0; i < 3; i++) {
    const u = frac(t - 0.15 + i * 0.08);
    if (u > 0.62) continue;
    const x = 35 + (i - 1) * (2 + u * 7);
    const y = 25 + u * u * 16 - u * 4;
    m.phu(x, y, 0xffe07a, 255);
    m.phu(x + 1, y, 0xb87c1c, 255);
  }
  return vien(m, 0x2c1a04);
}

/** Sao năm cánh ba cỡ (xa, ngang, gần), chấm từng điểm để cỡ nhỏ vẫn ra hình sao. */
const SAO = [
  ["..a..", "aaaaa", ".awa.", ".a.a."],
  ["...a...", "..awa..", "aawwwaa", ".aawaa.", ".aa.aa.", ".a...a."],
  ["....a....", "...awa...", "aaawwwaaa", ".aawwwaa.", "..aawaa..", ".aaa.aaa.", ".a.....a."],
];

/** TR-06 Choáng: bốn ngôi sao vàng chạy trên vành nghiêng trước trán, sao ở phía sau nhỏ và mờ hơn. */
function choang(k) {
  const m = new Man(W, H);
  const t = k / KHUNG;
  const [cx, cy, rx, ry] = [28, 10.4, 15, 3];
  m.to((x, y) => {
    const d = hypot((x - cx) / rx, (y - cy) / ry);
    return abs(d - 1) < 0.13 ? [0xfff6c8, y < cy ? 70 : 135] : null;
  });
  const sao = Array.from({ length: 4 }, (_, i) => TAU * (t / 4 + i / 4)).sort(
    (a, b) => sin(a) - sin(b),
  );
  for (const g of sao) {
    const gan = (sin(g) + 1) / 2;
    const [x, y] = [floor(cx + cos(g) * rx), floor(cy + sin(g) * ry)];
    const S = SAO[gan > 0.7 ? 2 : gan > 0.28 ? 1 : 0];
    for (const [j, h] of S.entries())
      for (let i = 0; i < h.length; i++) {
        const c = h[i];
        const [px, py] = [x + i - (h.length >> 1), y + j - (S.length >> 1)];
        if (c !== ".") m.phu(px, py, c === "w" ? 0xffffff : gan > 0.28 ? 0xffe25a : 0xd8b040);
      }
  }
  return vien(m, 0x3a2a06);
}

/** TR-07 Suy yếu: mỗi bên hông một cột mũi tên tím chúc xuống, tối dần khi rơi. */
function suy(k) {
  const m = new Man(W, H);
  const t = k / KHUNG;
  for (const cx of [9.5, 46.5])
    for (let i = 0; i < 2; i++) {
      const u = frac(t + i / 2);
      const y = 25.5 + u * 9;
      const a = u < 0.12 || u > 0.88 ? 190 : 255;
      for (let d = -3; d <= 3; d++)
        for (let j = 0; j < 2; j++)
          m.phu(cx + d, y + 3 - abs(d) + j, j ? 0x6a3ed0 : u < 0.5 ? 0xe0d0ff : 0xb59cff, a);
    }
  return vien(m, 0x1c0c3c);
}

const the = (trang_thai, ten, khung, y, cho, n = KHUNG, ms = 100) => ({
  trang_thai,
  w: W,
  h: H,
  so_khung: n,
  neo: NEO,
  khung,
  cho,
  ten: `Trạng thái: ${ten}`,
  chu_thich: y,
  dong_tac: [{ ten, khung: n, ms, lap: true }],
  ngay: "2026-12-25",
});

/** `cho` = [x0, y0, x1, y1]: chỗ riêng của trạng thái trong khung (kể cả viền). Hai chỗ chỉ được chạm nhau ở mép. */
export const TR_CO_HAI = {
  "TR-01": the("burn", "Bỏng", bong, "ba lưỡi lửa bám hông phải, tàn lửa bay lên", [38, 3, 56, 28]),
  "TR-02": the(
    "poison",
    "Độc",
    doc,
    "bọt lục sủi từ hông trái lên, to dần rồi vỡ thành vành hở",
    [0, 2, 18, 28],
  ),
  "TR-03": the(
    "bleed",
    "Chảy máu",
    mau,
    "ba vết vuốt trên ngực trái, máu ứa thành giọt rơi xuống",
    [14, 11, 28, 32],
  ),
  "TR-04": the(
    "chill",
    "Tê cóng",
    bang,
    "tinh thể băng mọc quanh chân, ánh sáng chạy ngang, hơi lạnh sát đất",
    [2, 29, 54, 43],
  ),
  "TR-05": the(
    "sunder",
    "Vỡ giáp",
    vo,
    "khiên vàng nhỏ nứt đôi trên ngực phải, hai nửa giật ra, mảnh vụn rơi",
    [26, 11, 44, 32],
  ),
  "TR-06": the(
    "stun",
    "Choáng",
    choang,
    "bốn ngôi sao vàng quay trên vành nghiêng trước trán",
    [7, 4, 49, 18],
  ),
  "TR-07": the(
    "weaken",
    "Suy yếu",
    suy,
    "mũi tên tím chúc xuống hai bên hông, tối dần khi rơi",
    [2, 24, 54, 41],
    4,
    130,
  ),
};
