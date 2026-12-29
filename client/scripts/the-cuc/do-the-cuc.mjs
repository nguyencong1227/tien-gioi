// Hình bốn thế cục (QUYET_DINH_M3 mục 121 B2, #3495): huyết nguyệt, bảo vật xuất thế, lễ hội, thú triều. CHỜ người dùng duyệt: game chưa đọc, không tờ nào vào `client/public/`.
// Cùng quy ước với `ky-canh/do-tran.mjs`: vẽ nửa cỡ (1 điểm = 2 px trong game), chân hình là GIỮA CẠNH ĐÁY, tám khung nối vòng.
// Vật đứng thì mọi điểm đặc hẳn; chỉ hình ÁNH SÁNG (tên trong `SANG_MO`) mới có điểm mờ.
import { bam, tron } from "../canh-quan/net.mjs";
import {
  coPhuon,
  DA,
  DO,
  DONG,
  GO,
  kep,
  LAM,
  LUA,
  MUC,
  N,
  TAU,
  to,
  tru,
} from "../ky-canh/do-tran.mjs";
import { hop, vien } from "../ky-canh/net-chung.mjs";

const { abs, atan2, cos, exp, floor, hypot, max, min, round, sin, sqrt } = Math;
const HONG = [0xa83c5c, 0xe07898, 0xf8b0c0, 0xffe4e8];
const NGOC = [0x1c5448, 0x2f8468, 0x5cbc8c, 0xa4e8b8, 0xe8fff0];
const TRANG = [0x4c1018, 0x7c1c20, 0xb03028, 0xdc5438, 0xf48a58, 0xffc890]; // mặt huyết nguyệt
const KHOI_DO = [0x5c2428, 0x8c3430, 0xb85444];
const BUI = [0x5c4a38, 0x86705a, 0xb09a7c, 0xd4c2a0];
const GACH = [0x3c3634, 0x5c524c, 0x7e7268, 0xa2958a, 0xc4b8a8];
const pha = (k, lech = 0) => (k / N) * TAU + lech;

/** Đèn lồng tròn treo ở (x, y): ruột sáng ở giữa, gân đứng, núm đồng, tua. */
function denTron(t, x, y, r, R, g = 0) {
  for (let b = -r - 2; b <= r + 7; b += 0.5)
    for (let a = -r - 1; a <= r + 1; a += 0.5) {
      const w = r * sqrt(max(0, 1 - (b / (r * 0.92)) ** 2));
      const u = w > 0 ? a / w : 9;
      let c = null;
      if (abs(u) < 1) {
        const s = 1 - hypot(a / r, (b - 1) / r);
        c =
          s > 0.68
            ? LUA[3]
            : s > 0.42
              ? LUA[2]
              : abs((abs(u) * 2.2) % 1) < 0.2
                ? R[1]
                : R[u < 0.1 ? 3 : 2];
      } else if (abs(abs(b) - r) < 1.2 && abs(a) < r * 0.42) c = DONG[b < 0 ? 3 : 2];
      else if (b > r && abs(a) < 0.8) c = R[floor(b) % 3 ? 2 : 1];
      if (c !== null) t.px(x + a * cos(g) - b * sin(g), y + r + b * cos(g) + a * sin(g), c);
    }
}
/** Lửa cháy từ (x, y) lên, nửa bề ngang `nua`, cao `h`. */
function lua(t, x, y, nua, h, k, S = LUA) {
  for (let b = 0; b < h; b++) {
    const v = b / h;
    const w = nua * (1 - v) ** 0.7 * (0.82 + 0.26 * sin(pha(k) * 2 - b * 0.6));
    const l = sin(pha(k) + b * 0.45) * v * 2.6;
    for (let a = -nua - 1; a <= nua + 1; a++) {
      const u = abs(a) / w;
      if (u > 1) continue;
      const s = (1 - u) * (1.25 - v);
      t.px(x + a + l, y - b, S[s > 0.72 ? 3 : s > 0.4 ? 2 : s > 0.16 ? 1 : 0]);
    }
  }
}

// ------------------------------------------------------------------ LỄ HỘI
const MAU_DEN = [DO, [0x7a4a10, 0xc07c1c, 0xf0b040, 0xffdc80], [0x1c4a5c, 0x2c7c8c, 0x58b4b4, 0xb0e8d8], [0x5a2050, 0x9c3c7c, 0xd870a8, 0xf8b4d0]]; // prettier-ignore

/** Dây đèn bắc ngang đường: hai cột, năm đèn, cờ đuôi nheo xen giữa. Chỉ hai chân cột chặn đường. */
export function dayDen(k) {
  const t = to(100, 72);
  for (const x of [5, 93]) {
    hop(t, x - 3, 67, x + 4, 70, (a, b) => DA[b === 67 ? 4 : a < x ? 3 : 1]);
    hop(t, x - 1, 6, x + 2, 67, (a, b) => (b > 20 && b < 26 ? DONG[a < x + 1 ? 3 : 1] : DO[a === x - 1 ? 3 : a < x + 2 ? 2 : 1])); // prettier-ignore
    t.khoi([[x + 1, 4.5, 3.2]], (_a, _b, s) => DONG[kep(1 + s * 3, 4)], { day: 3 });
  }
  const day = (x) =>
    9 + (1 - ((x - 50) / 43) ** 2) * 11 + sin(pha(k)) * 0.5 * (1 - abs(x - 50) / 43);
  for (let x = 8; x <= 92; x++) t.px(x, day(x), GO[1]);
  for (let i = 0; i < 6; i++) {
    const x = 14 + i * 14.4;
    const y = day(x);
    const g = sin(pha(k, i)) * 1.2;
    const C = MAU_DEN[(i * 3 + 1) % 4];
    t.da([[x - 3, y + 1], [x + 3, y + 1], [x + g, y + 9]], (a) => C[a < x ? 3 : 2]); // prettier-ignore
  }
  [21, 35.5, 50, 64.5, 79].forEach((x, i) => denTron(t, x, day(x) + 1, i === 2 ? 7 : 5.6, MAU_DEN[[1, 2, 0, 3, 1][i]], sin(pha(k, i * 0.8)) * 0.1)); // prettier-ignore
  return vien(t, MUC);
}

/** Tháp đèn bốn tầng giữa quảng trường: khung gỗ son, mặt giấy vẽ hoa sen, cá, mây; đỉnh là búp sen. Chặn 3 x 2 ô. */
export function thapDen(k) {
  const t = to(64, 128);
  const x = 32;
  hop(t, x - 24, 119, x + 24, 126, (a, b) => (b === 119 ? DA[4] : DA[kep((a < x - 6 ? 3 : a < x + 12 ? 2 : 1) - (b === 123 ? 1 : 0), 4)])); // prettier-ignore
  hop(t, x - 20, 114, x + 20, 118, (a, b) => (b === 114 ? DONG[4] : GO[a < x ? 3 : 1]));
  let y = 113;
  [
    [18, 24],
    [14.5, 21],
    [11, 18],
    [7.5, 15],
  ].forEach(([nua, cao], i) => {
    const y0 = y - cao;
    // mặt giấy ba ô, giữa sáng
    for (let q = y0 + 6; q <= y; q++)
      for (let p = round(x - nua); p <= x + nua; p++) {
        const u = (p + 0.5 - x) / nua;
        const khungDung = [-1, -0.42, 0.42, 1].some((m) => abs(u - m) < 0.7 / nua + 0.02) || q === y || q === y0 + 6; // prettier-ignore
        const s = 1 - hypot(u * 0.8, (q - (y0 + y + 6) / 2) / cao) + sin(pha(k, i)) * 0.05;
        const mat = abs(u) < 0.42 ? 0.12 : -0.12;
        t.px(p, q, khungDung ? DO[u < 0 ? 2 : 1] : s + mat > 0.92 ? LUA[3] : s + mat > 0.62 ? 0xffd070 : u > 0.42 ? 0xd88438 : 0xf0a848); // prettier-ignore
      }
    // hình cắt giấy ở ô giữa
    const [cx, cy] = [x, round((y0 + y + 6) / 2)];
    if (i === 0) for (const [a, b] of [[-3, 1], [0, 0], [3, 1]]) t.da([[cx + a - 2, cy + 4], [cx + a * 1.6, cy - 4 + abs(a)], [cx + a + 2, cy + 4 - b]], HONG[0]); // prettier-ignore
    else if (i === 1) for (let c = 0; c < 5; c++) t.khoi([[cx + 0.5 + cos((c / 5) * TAU - 1.57) * 2.7, cy + 0.5 + sin((c / 5) * TAU - 1.57) * 2.7, 1.5]], () => DO[1], { day: 1 }); // prettier-ignore
    else if (i === 2) for (const [a, b] of [[-2, 1], [-1, 0], [0, 1], [1, 0], [2, 1]]) t.px(cx + a, cy + b, LAM[1]); // prettier-ignore
    // mái: diềm cong hai đầu hếch, ngói lam
    for (let p = round(x - nua - 5); p <= x + nua + 5; p++) {
      const d = abs(p + 0.5 - x) / (nua + 5);
      const duoi = round(y0 + 7 - d ** 5 * 4);
      const tren = round(y0 + (d > 0.45 ? (d - 0.45) * 7 : 0));
      for (let q = tren; q <= duoi; q++) t.px(p, q, q === duoi ? DONG[p < x ? 3 : 2] : q === tren ? LAM[3] : LAM[p % 3 === 0 ? 0 : p < x ? 2 : 1]); // prettier-ignore
    }
    if (i < 3) for (const h of [-1, 1]) denTron(t, x + h * (nua + 3), y0 + 5, 2.6, MAU_DEN[(i + (h > 0 ? 1 : 0)) % 2], sin(pha(k, i + h)) * 0.16); // prettier-ignore
    y = y0 - 1;
  });
  // búp sen đỉnh tháp
  for (const [a, c] of [[-3.4, 0], [3.4, 1], [0, 2]]) t.da([[x - 3 + a * 0.5, y + 1], [x + a * 1.5, y - 7 - (a ? 0 : 3)], [x + 3 + a * 0.5, y + 1]], HONG[c + 1]); // prettier-ignore
  hop(t, x - 4, y + 1, x + 3, y + 2, (_a, b) => DONG[b === y + 1 ? 4 : 2]);
  return vien(t, MUC);
}

/** Trống hội trên giá: mặt da vẽ xoáy mây, tang son đinh đồng; rung ở hai khung đầu. */
export function trongHoi(khung) {
  const k = khung % N;
  const t = to(48, 52);
  const [x, y] = [24, 22 - (k === 0 ? 1 : 0)];
  for (const h of [-1, 1]) {
    t.khoi([[x + h * 10, 26, 1.8, x + h * 17, 48, 1.8]], (a, _b, s) => GO[kep(s * 4, 4)], {
      day: 2,
    });
    t.khoi([[x + h * 17, 12, 1.6, x + h * 15, 40, 1.8]], (a, _b, s) => DO[kep(s * 3.4, 3)], {
      day: 2,
    });
    t.khoi([[x + h * 17, 10, 2.4]], (_a, _b, s) => DONG[kep(1 + s * 3, 4)], { day: 2 });
  }
  hop(t, x - 18, 46, x + 18, 49, (a, b) => GO[b === 46 ? 4 : a < x ? 2 : 1]);
  for (let q = y - 17; q <= y + 17; q++)
    for (let p = x - 17; p <= x + 17; p++) {
      const d = hypot(p + 0.5 - x, q + 0.5 - y);
      if (d > 16.4) continue;
      const g = atan2(q + 0.5 - y, p + 0.5 - x);
      const dinh = d > 13 && d < 15 && abs(sin(g * 9)) > 0.86;
      const xoay = d < 9.4 && d > 1.6 && abs(sin(g * 1.5 + d * 0.62)) < 0.3;
      const l = p + q < x + y ? 1 : 0;
      t.px(p, q, dinh ? DONG[4] : d > 12.4 ? DO[1 + l + (d < 13.4 ? -1 : 0)] : xoay ? DO[1] : k < 2 && d < 11 ? 0xfff4d8 : [0xd8bc8c, 0xf0dcb0][l]); // prettier-ignore
    }
  return vien(t, MUC);
}

/** Hoa đăng thả trôi trên nước: đài sen giấy, ngọn nến, vệt sáng loang dưới đáy. */
export function hoaDang(k, mau = 0) {
  const t = to(32, 26);
  const C = [HONG, MAU_DEN[1], [0x4a5c9c, 0x7c98d8, 0xb4d0f8, 0xf0f8ff]][mau];
  const y = 17 + (sin(pha(k)) > 0.3 ? 1 : 0);
  /** Cánh sen: bầu ở giữa, nhọn đầu, gốc ở (16, y). */
  const canh = (dx, dy, rong, c) => {
    const l = hypot(dx, dy);
    const [ux, uy] = [dx / l, dy / l];
    for (let i = 0; i <= l; i += 0.5) {
      const w = rong * sin(min(1, (i / l) * 1.05 + 0.12) * Math.PI) ** 0.8;
      for (let a = -w; a <= w; a += 0.5) t.px(16 + ux * i - uy * a, y + uy * i + ux * a, C[kep(c + (i > l * 0.72 ? -1 : 0) + (abs(a) > w - 0.8 ? 0.6 : 0), 3)]); // prettier-ignore
    }
  };
  for (const [a, b, r, c] of [[-13, -3, 2.4, 1], [13, -3, 2.4, 1], [-9, -8, 2.8, 1], [9, -8, 2.8, 1], [0, -11, 3, 1]]) canh(a, b, r, c); // prettier-ignore
  // nến trong lòng hoa
  for (let q = -8; q <= -2; q++) for (let p = -3; p <= 3; p++) if (hypot(p / 3, (q + 5) / 3.6) < 1) t.px(16 + p, y + q, abs(p) < 1.5 ? LUA[3] : LUA[2]); // prettier-ignore
  for (const [a, b, r, c] of [[-10, 1, 2.6, 2], [10, 1, 2.6, 2], [-5.6, -4, 2.6, 3], [5.6, -4, 2.6, 2.4]]) canh(a, b, r, c); // prettier-ignore
  t.da([[9, y + 1], [23, y + 1], [20, y + 4], [12, y + 4]], (a) => [0x2c5c40, 0x4c8c54][a < 16 ? 1 : 0]); // prettier-ignore
  vien(t, MUC);
  return t;
}

/** Thiên đăng bay lên trời đêm. */
export function thienDang(k) {
  const t = to(18, 24);
  const s = sin(pha(k)) * 0.8;
  for (let b = 0; b < 17; b++) {
    const w = b < 4 ? 3.4 + b * 0.8 : 6.4 - (b - 4) * 0.16;
    for (let a = -7; a <= 7; a++) if (abs(a + 0.5) <= w) t.px(9 + a + s * (1 - b / 17), 2 + b, b > 13 ? LUA[3] : b > 9 ? 0xffd070 : b > 4 ? 0xf49a48 : a < 0 ? 0xe07838 : 0xb8502c); // prettier-ignore
  }
  hop(t, 5, 19, 13, 19, GO[1]);
  t.px(9, 20, LUA[(k & 1) + 2]);
  return vien(t, 0x4a2018);
}

const vanMay = (x, y) => abs(((y + 4) % 15) - 7 - sin(x * 0.85) * 2.2) < 1 || hypot(x - 6, ((y + 4) % 15) - 8) < 1.1; // prettier-ignore
/** Cờ hội: phướn hồng đào, vân mây trắng. */
export const coHoi = (k) => coPhuon(k, { R: HONG, van: vanMay, VAN: 0xfff4d8 });

// ------------------------------------------------------------------ THÚ TRIỀU
/** Phong hoả đài ở rìa trấn: đài gạch có mái hắt ngói lam, sàn gỗ, lửa hiệu và khói đỏ. Chặn 3 x 2 ô. */
export function phongHoaDai(k) {
  const t = to(76, 132);
  const [x, y] = [36, 130];
  const gach = (p, q) => {
    const h = floor(q / 4);
    const o = p + (h % 2) * 5;
    return GACH[kep((q % 4 === 3 || o % 10 === 9 ? 1 : 2.5) + (p < x - 9 ? 0.8 : p > x + 9 ? -0.9 : 0) + (bam(floor(o / 10), h, 3) - 0.5) * 0.9, 4)]; // prettier-ignore
  };
  /** Mái hắt ngói lam, hai đầu hếch. */
  const mai = (y0, cao, tren, duoi) => {
    for (let p = round(x - duoi); p <= x + duoi; p++) {
      const d = abs(p + 0.5 - x) / duoi;
      const day = round(y0 + cao - d ** 6 * 4);
      const dau = round(y0 + max(0, (d * duoi - tren) / (duoi - tren)) ** 0.8 * (cao - 5));
      for (let q = dau; q <= day; q++) t.px(p, q, q === day ? DO[p < x ? 2 : 1] : q === dau ? LAM[2] : LAM[p % 3 === 0 ? 0 : p < x + 4 ? 2 : 1]); // prettier-ignore
    }
  };
  // thân đài thu dần, chân đá
  for (let q = 84; q <= y; q++) {
    const nua = 17 + ((q - 84) / 46) ** 1.6 * 8;
    hop(t, round(x - nua), q, round(x + nua) - 1, q, (p) => (q > y - 6 ? DA[kep((q === y - 5 ? 4 : p % 9 === 0 ? 0.6 : 2.4) - (p > x + 9 ? 1 : 0), 4)] : gach(p, q))); // prettier-ignore
  }
  // sàn gỗ có lan can, cột son, lửa hiệu giữa sàn
  hop(t, x - 20, 78, x + 19, 81, (p, q) => GO[q === 78 ? 4 : p % 6 === 0 ? 1 : 2]);
  mai(81, 9, 18, 26);
  for (const a of [-18, 16]) hop(t, x + a, 58, x + a + 2, 78, (p) => DO[p === x + a ? 3 : 1]);
  for (const a of [-18, -10, -2, 6, 14]) hop(t, x + a, 70, x + a + 1, 78, GO[2]);
  hop(t, x - 20, 69, x + 19, 71, (_p, q) => GO[q === 69 ? 4 : 2]);
  tru(t, x, 60, 68, (q) => 11 - (q - 60) * 0.5, DA);
  // cửa gỗ hai cánh, cờ hiệu
  hop(t, x - 7, 109, x + 6, y, (p, q) => (q < 111 || p === x - 7 || p === x + 6 ? GO[0] : p === x - 1 || p === x ? GO[1] : (p - x + 20) % 3 === 0 ? GO[1] : hypot(p + 0.5 - x, (q - 120) * 1.2) > 3.4 && hypot(p + 0.5 - x, (q - 120) * 1.2) < 4.6 ? DONG[3] : GO[2])); // prettier-ignore
  hop(t, x - 4, 92, x + 3, 106, (p, q) => (q > 102 && abs(p + 0.5 - x) < (q - 102) * 1.1 ? gach(p, q) : q === 92 ? DONG[4] : p === x - 4 || p === x + 3 ? DONG[2] : [0, 2].some((m) => abs(p + 1 - x - m + 0.5 - (q - 97) * 0.2) < 0.7 && q > 94 && q < 102) ? 0xffe08a : DO[p < x ? 2 : 1])); // prettier-ignore
  lua(t, x, 61, 9, 20, k);
  vien(t, MUC);
  // khói đỏ sau lửa: cuộn mờ dần khi bốc cao
  for (let i = 0; i < 7; i++) {
    const v = (k / N + i) / 7;
    const cx = x + 2 + sin(v * 6 + 0.6) * 4 + v * v * 20;
    const cy = 42 - v * 36;
    const r = 3.4 + v * 7;
    for (let b = -11; b <= 11; b++)
      for (let a = -11; a <= 11; a++) {
        const [p, q] = [round(cx + a), round(cy + b)];
        const d = hypot(a, b * 1.1) / (r * (0.86 + bam(round(atan2(b, a) * 2), 1, 4) * 0.24));
        if (d < 1 && t.s.inside(p, q) && !t.dac(p, q)) t.phu(p, q, KHOI_DO[a + b < -r * 0.3 ? 2 : a + b < r * 0.5 ? 1 : 0], (1 - v) ** 0.7 * 0.8); // prettier-ignore
      }
  }
  return t;
}

/** Cự mã chắn đường: thân gỗ, cọc vót nhọn bắt chéo, dải vải đỏ. Chặn 3 x 1 ô. */
export function cuMa() {
  const t = to(56, 34);
  for (let i = 0; i < 5; i++) t.khoi([[7 + i * 10, 31, 1.7, 13 + i * 10, 5, 1.1]], (_a, b, s) => (b < 9 ? GO[4] : GO[kep(s * 2.6, 2)]), { day: 2 }); // prettier-ignore
  t.khoi([[4, 20, 3, 52, 20, 3]], (a, b, s) => (a % 13 === 6 ? DO[2] : GO[kep(s * 4.6 - (b % 3 === 0 ? 0.5 : 0), 4)]), { day: 3 }); // prettier-ignore
  for (let i = 0; i < 5; i++) t.khoi([[13 + i * 10 - 3, 31, 1.8, 3 + i * 10, 4, 1.1]], (_a, b, s) => (b < 9 ? GO[4] : GO[kep(s * 4.4, 3)]), { day: 2 }); // prettier-ignore
  for (const x of [6, 19, 32, 45]) t.net([[x, 23], [x - 1, 28]], DO[2]); // prettier-ignore
  return vien(t, MUC);
}

const vanVuot = (x, y) => y > 8 && y < 27 && [3, 6, 9].some((m) => abs(x - m - (y - 17) * 0.12) < 0.75 - abs(y - 17) * 0.03 + 0.2); // prettier-ignore
/** Cờ báo động: vải đen viền đồng, ba vệt vuốt đỏ, gió mạnh. */
export const coBao = (k) => coPhuon(k, { R: [0x1c181e, 0x322a32, 0x4c404a, 0x6c5c66], van: vanVuot, VAN: 0xf0483a, gio: 1.7 }); // prettier-ignore

/** Dấu chân thú in xuống đất, chỉ hướng thú tràn vào (vẽ hướng LÊN, client xoay theo hướng); sáng dần lần lượt. */
export function dauChan(k) {
  const t = to(36, 60);
  [
    [11, 48],
    [24, 34],
    [12, 18],
  ].forEach(([x, y], i) => {
    const s = max(0, cos(pha(k, -i * 1.5)));
    const c = tron(0x5a2420, 0xff6a48, s * 0.9);
    const e = tron(0x3a1a18, 0xb03028, s);
    t.khoi([[x - 2, y + 3, 3, x + 2, y + 3, 3], [x, y + 1, 3]], (_a, _b, v) => (v > 0.5 ? c : e), { day: 3 }); // prettier-ignore
    for (const [a, b] of [[-6, -2], [-2.2, -5.4], [2.2, -5.4], [6, -2]]) t.khoi([[x + a, y + b, 1.6, x + a * 1.2, y + b - 2.6, 0.6]], () => c, { day: 2 }); // prettier-ignore
  });
  return t;
}

/** Bụi mù cuốn tới, bóng thú và mắt đỏ lẫn bên trong: đặt ở mép rừng phía thú tràn ra. */
export function buiThu(k) {
  const t = to(144, 56);
  const dau = [[26, 34, 9], [60, 28, 12], [98, 32, 10], [124, 37, 7]]; // prettier-ignore
  for (let q = 0; q < 56; q++)
    for (let p = 0; p < 144; p++) {
      const mep = min(1, p / 22, (143 - p) / 22);
      const song = 20 + sin(p * 0.12 + pha(k)) * 5 + sin(p * 0.045 * TAU - pha(k)) * 4;
      const d = (q - song * (1.5 - mep * 0.6)) / 12;
      if (d <= 0 || mep <= 0) continue;
      const n = bam(p >> 1, q >> 1, 6);
      const a = min(0.85, d) * mep * (q > 46 ? (56 - q) / 10 : 1);
      if (a < 0.06) continue;
      const m = kep(1 + sin(p * 0.2 + q * 0.3 + pha(k)) * 0.9 + (n - 0.5) + (q < song + 10 ? 1 : 0), 3); // prettier-ignore
      t.px(p, q, BUI[m], round(a * 255));
    }
  dau.forEach(([x, y0, r], i) => {
    const y = y0 + round(sin(pha(k, i * 2)) * 1.4);
    // thú cúi đầu lao tới: vai và lưng gù cao hơn đầu, bờm dựng; con lẻ có sừng, con chẵn có tai
    const e = (p, q, a, b, u, v) => hypot((p - x - a * r) / (u * r), (q - y - b * r) / (v * r)) < 1;
    for (let q = 0; q < 54; q++)
      for (let p = round(x - r * 2.2); p <= x + r * 2.2; p++) {
        const lung = e(p, q + (bam(p >> 1, i, 2) - 0.5) * 3, 0.5, -0.5, 1.5, 1.1);
        const dau = e(p, q, 0, 0.25, 0.72, 0.66) || e(p, q, 0, 0.85, 0.42, 0.5);
        const d = abs(p - x) / r;
        const c = (q - y) / r;
        const sung = i % 2 ? d > 0.5 && d < 1.25 && abs(c + 0.1 + (d - 0.5) ** 1.5 * 1.3) < 0.2 * (1.45 - d) : d > 0.34 && d < 0.95 && c > -0.75 + (d - 0.34) * 0.1 && c < 0 && abs(d - 0.62 + c * 0.28 + 0.1) < (c + 0.8) * 0.34; // prettier-ignore
        if (sung) t.px(p, q, i % 2 ? 0xc8b48c : 0x1c1418);
        else if (dau) t.px(p, q, c > 1.1 ? 0x140e12 : 0x2c1e20);
        else if (lung && q < 48) t.phu(p, q, 0x43302c, 0.9);
      }
    for (const h of [-1, 1]) for (let a = 0; a < 3; a++) t.px(x + h * (r * 0.24 + a), y + r * 0.12 - a * 0.6, a === 1 ? 0xffe080 : 0xff3c28); // prettier-ignore
    for (const h of [-1, 1]) t.px(x + h * r * 0.24, y + r * 1.12, 0xe8dcc0);
  });
  // cuộn bụi trước chân thú
  for (let i = 0; i < 13; i++) {
    const v = (k / N + bam(i, 7)) % 1;
    const cx = 14 + i * 9.6 + (bam(i, 3) - 0.5) * 6;
    const r = (4 + bam(i, 9) * 5 + v * 2) * min(1, 0.5 + min(i, 12 - i) * 0.25);
    for (let b = -10; b <= 10; b++)
      for (let a = -11; a <= 11; a++) {
        const d = hypot(a / 1.25, b) / r;
        const [p, q] = [round(cx + a), round(47 + bam(i, 12) * 5 - v * 4 + b)];
        if (d < 1 && t.s.inside(p, q)) t.phu(p, q, BUI[a + b < -r * 0.35 ? 3 : a + b < r * 0.35 ? 2 : 1], (1 - v * 0.6) * 0.8 * min(1, (56 - q) / 5)); // prettier-ignore
      }
  }
  return t;
}

// ------------------------------------------------------------------ BẢO VẬT XUẤT THẾ
/** Đất nứt nhả ánh vàng, vòng khắc xoay quanh (nằm sát đất, vẽ dưới mọi vật). `manh` 0..1: lúc báo trước mờ, lúc diễn ra sáng. */
export function nenNut(k, manh = 1) {
  const t = to(112, 60);
  const [x, y] = [56, 30];
  for (let q = 0; q < 60; q++)
    for (let p = 0; p < 112; p++) {
      const [a, b] = [(p + 0.5 - x) / 54, (q + 0.5 - y) / 28];
      const d = hypot(a, b);
      if (d > 1) continue;
      const g = atan2(b, a);
      const nhip = 0.75 + 0.25 * sin(pha(k));
      // vết nứt toả tia, gãy khúc
      const tia = abs((((g / TAU) * 9 + sin(d * 13) * 0.16 + 9) % 1) - 0.5) * d;
      const vong = abs(d - 0.92) < 0.022 || abs(d - 0.76) < 0.014;
      const khac =
        d > 0.79 && d < 0.89 && abs(sin(g * 12 + pha(k))) > 0.72 && abs(sin(g * 36)) > 0.3;
      if (tia < 0.03 && d < 0.72 + bam(floor((g / TAU) * 9 + 9.5), 3) * 0.1)
        t.px(p, q, tia < 0.014 ? LUA[3] : LUA[1], round(255 * (manh * nhip * 0.6 + 0.4))); // prettier-ignore
      else if (vong || khac) t.px(p, q, vong ? DONG[3] : DONG[4], round(230 * manh * nhip));
      else if (manh > 0.5) t.px(p, q, 0xffd060, round(95 * exp(-d * 2.6) * nhip));
    }
  return t;
}
/** Cột sáng xuyên trời, hạt vàng bay lên. */
export function cotSang(k) {
  const t = to(56, 176);
  for (let q = 0; q < 176; q++)
    for (let p = 0; p < 56; p++) {
      const u = abs(p + 0.5 - 28) / (9 + (q / 176) * 7 + sin(pha(k) + q * 0.05) * 0.8);
      if (u > 1.6) continue;
      const tren = min(1, q / 70);
      const vach = 0.85 + 0.15 * sin(p * 1.7 + pha(k));
      const a = (u < 0.35 ? 0.86 : u < 1 ? 0.55 : 0.24) * tren * vach * min(1, (176 - q) / 14);
      if (a > 0.03) t.px(p, q, u < 0.35 ? 0xfffbe0 : u < 1 ? 0xffe08a : 0xf0b040, round(a * 255));
    }
  for (let i = 0; i < 14; i++) {
    const v = (k / N + bam(i, 2)) % 1;
    const p = 12 + bam(i, 5) * 32;
    const q = 170 - v * 40 - bam(i, 8) * 100;
    t.px(p, q, 0xffffff);
    t.px(p, q + 1, 0xffd060);
  }
  return t;
}
/** Hộp báu hé nắp lơ lửng: hộp ngọc bích nẹp vàng, linh châu nổi trên miệng hộp. */
export function hopBau(k) {
  const t = to(44, 50);
  const y = 26 + round(sin(pha(k)) * 1.6);
  const x = 22;
  // nắp hé phía sau
  t.da([[x - 15, y - 1], [x - 12, y - 9], [x + 13, y - 9], [x + 16, y - 1]], (p, q) => (q < y - 7 ? DONG[4] : q > y - 3 ? DONG[2] : NGOC[p < x ? 2 : 1])); // prettier-ignore
  hop(t, x - 13, y - 1, x + 13, y + 2, (p, q) => (q < y + 1 ? LUA[3] : LUA[2]));
  // thân hộp
  hop(t, x - 15, y + 3, x + 15, y + 17, (p, q) => {
    const [a, b] = [p - x, q - y];
    if (b === 3 || b === 17 || abs(a) === 15 || abs(abs(a) - 9) < 1)
      return DONG[b === 3 ? 4 : a < 0 ? 3 : 2];
    const hoa = abs(hypot(abs(a) - 12, b - 10) - 1.6) < 0.7;
    if (hoa) return DONG[2];
    return NGOC[
      kep(
        (a < -3 ? 2.6 : 1.7) +
          (b < 6 ? 0.8 : b > 14 ? -0.9 : 0) +
          (bam(p >> 1, q >> 1, 5) - 0.5) * 0.7,
        4,
      )
    ];
  });
  t.khoi([[x, y + 9, 3.6]], (_p, _q, s) => DONG[kep(1 + s * 3.2, 4)], { day: 3 });
  hop(t, x - 1, y + 9, x, y + 11, MUC);
  for (const h of [-1, 1]) hop(t, h < 0 ? x - 15 : x + 11, y + 17, h < 0 ? x - 11 : x + 15, y + 19, DONG[h < 0 ? 3 : 1]); // prettier-ignore
  // linh châu
  const c = y - 15 + round(sin(pha(k, 1)) * 1);
  t.khoi([[x, c, 5]], (_p, _q, s) => [0xc86a1c, 0xf0a030, 0xffd060, 0xfff0b0, 0xffffff][kep(s * 4.6, 4)], { day: 5 }); // prettier-ignore
  return vien(t, MUC);
}

// ------------------------------------------------------------------ HUYẾT NGUYỆT
/** Mặt trăng máu, dùng ở biển báo; `mayTroi` thì có mây vắt ngang. */
export function trang(k = 0, r = 26, mayTroi = true) {
  const n = r * 2 + 12;
  const t = to(n, n);
  const c = n / 2;
  const HO = [[-0.35, -0.2, 0.26], [0.28, 0.1, 0.32], [-0.1, 0.46, 0.2], [0.34, -0.46, 0.16], [-0.62, 0.3, 0.12]]; // prettier-ignore
  for (let q = 0; q < n; q++)
    for (let p = 0; p < n; p++) {
      const [a, b] = [(p + 0.5 - c) / r, (q + 0.5 - c) / r];
      const d = hypot(a, b);
      if (d > 1) {
        const m = 1 - (d - 1) / (6 / r);
        if (m > 0) t.px(p, q, 0xe8402c, round(m * m * (110 + 30 * sin(pha(k)))));
        continue;
      }
      let l = 3.5 - (a + b) * 0.9 - d ** 4 * 1.2 + (bam(p >> 1, q >> 1, 7) - 0.5) * 0.5;
      for (const [u, v, w] of HO) {
        const e = hypot(a - u, b - v) / w;
        if (e < 1) l -= 1.1;
        else if (e < 1.25 && a - u + b - v > 0) l += 0.6;
      }
      if (mayTroi && abs(b - 0.34 - sin(a * 3 + 1) * 0.08) < 0.09 - abs(a) * 0.04) l = 0.4;
      if (mayTroi && abs(b + 0.12 - sin(a * 2.4) * 0.07) < 0.06 - abs(a - 0.3) * 0.06) l = 0.8;
      t.px(p, q, TRANG[kep(l, 5)]);
    }
  return t;
}
/** Bóng trăng máu trên mặt nước: nửa trên còn tròn, nửa dưới vỡ dần thành vệt theo gợn sóng, càng xuống càng thưa. */
export function trangNuoc(k) {
  const t = to(84, 60);
  const g = trang(0, 26, false);
  for (let q = 0; q < 60; q++) {
    const v = q / 60;
    const l = (sin(q * 0.8 + pha(k)) + 0.6 * sin(q * 1.9 - pha(k))) * (0.3 + v * v * 8);
    const rong = 1 + v * v * 0.35;
    for (let p = 0; p < 84; p++) {
      // khoảng hở giữa các vệt: từ giữa trăng xuống mới có, càng xuống càng thưa
      if (sin(q * 0.8 - pha(k) + sin(p * 0.13) * 0.9) > 1.3 - v * 1.2) continue;
      const x = round((p - 42 - l) / rong) + 32;
      const y = q + 5;
      if (!g.dac(x, y)) continue;
      t.px(p, q, tron(g.mau(x, y), 0x5a3a5c, v * 0.35), round(225 * (1 - v ** 2 * 0.5)));
    }
  }
  return t;
}
/** Sát khí dưới chân quái lúc huyết nguyệt: quầng đỏ sát đất, tua khói bốc lên. */
export function satKhi(k) {
  const t = to(44, 30);
  for (let q = 0; q < 30; q++)
    for (let p = 0; p < 44; p++) {
      const d = hypot((p + 0.5 - 22) / 21, (q + 0.5 - 21) / 8.4);
      if (d < 1) t.px(p, q, d > 0.82 ? 0xff5038 : 0xa01c20, round(d > 0.82 ? 170 + 50 * sin(pha(k)) : 40 + 110 * d)); // prettier-ignore
    }
  for (let i = 0; i < 7; i++) {
    const v = (k / N + bam(i, 3)) % 1;
    const p = 4 + i * 6;
    for (let b = 0; b < 6 * (1 - v); b++) t.px(p + sin(v * 6 + i + b * 0.5), 21 + abs(3 - i) * -0.6 - v * 15 - b, b < 2 ? 0xff7a50 : 0xc02c28, round(255 * (1 - v * 0.7))); // prettier-ignore
  }
  return t;
}
/**
 * Phủ màu cả cảnh: nhân với một sắc rồi tối dần ra mép màn hình. Client làm cùng phép bằng một lớp MULTIPLY phủ khung nhìn, đèn lửa cộng thêm quầng sáng.
 * `nhan` sắc nhân, `dam` độ đậm, `vien` màu mép, `mep` độ đậm tối đa ở mép.
 */
export const PHU = {
  huyet_nguyet: { nhan: 0xb85460, dam: 0.88, vien: 0x30040e, mep: 0.55 },
  le_hoi: { nhan: 0x7c80b8, dam: 0.8, vien: 0x141238, mep: 0.35 },
};
/** Màu `c` sau khi phủ; `u` khoảng cách tới tâm màn hình (0 giữa, 1 góc), `sang` 0..1 là đèn soi tại chỗ. */
export function phuMau(c, { nhan, dam, vien: v, mep }, u, sang = 0) {
  const kenh = (s) => {
    const a = (c >> s) & 255;
    return min(255, round(a * (1 - dam * (1 - ((nhan >> s) & 255) / 255) * (1 - sang)) * (1 + sang * [0, 0.02, 0.16][s >> 3]))); // prettier-ignore
  };
  return tron((kenh(16) << 16) | (kenh(8) << 8) | kenh(0), v, (1 - sang) * mep * min(1, max(0, u - 0.45) / 0.55)); // prettier-ignore
}

// ------------------------------------------------------------------ BIỂN BÁO (HUD)
const NEN_BIEU = { thu_trieu: [0x3a2418, 0x6a3a24], huyet_nguyet: [0x240c18, 0x4c1424], bao_vat: [0x143038, 0x1f5458], le_hoi: [0x3c1830, 0x7c2c4c] }; // prettier-ignore
/** Huy hiệu tròn 32 x 32 của từng loại, đứng cạnh câu báo trước. */
export function bieu(loai) {
  const t = to(32, 32);
  const [tren, duoi] = NEN_BIEU[loai];
  for (let q = 0; q < 32; q++)
    for (let p = 0; p < 32; p++) {
      const d = hypot(p + 0.5 - 16, q + 0.5 - 16);
      if (d < 15) t.px(p, q, d > 12.6 ? DONG[kep(2.6 - (p + q - 31) * 0.09 - (d > 14 ? 1 : 0), 4)] : tron(tren, duoi, q / 32)); // prettier-ignore
    }
  if (loai === "huyet_nguyet") {
    const m = trang(0, 9, true);
    for (let q = 0; q < m.h; q++)
      for (let p = 0; p < m.w; p++) if (m.dac(p, q)) t.px(p + 1, q + 1, m.mau(p, q));
  } else if (loai === "thu_trieu") {
    t.khoi([[13, 20, 3.6, 19, 20, 3.6], [16, 17.6, 3.6]], (_a, _b, s) => LUA[kep(s * 3.6, 2)], { day: 4 }); // prettier-ignore
    for (const [a, b] of [[8.4, 14.6], [13, 10.6], [19, 10.6], [23.6, 14.6]]) t.khoi([[a, b, 2.2, a + (a - 16) * 0.08, b - 2, 1.4]], (_a, _b, s) => LUA[kep(s * 3.6, 2)], { day: 2 }); // prettier-ignore
  } else if (loai === "bao_vat") {
    for (let i = 0; i < 8; i++) t.net([[16 + cos((i / 8) * TAU) * 7, 15 + sin((i / 8) * TAU) * 7], [16 + cos((i / 8) * TAU) * 11, 15 + sin((i / 8) * TAU) * 11]], DONG[3]); // prettier-ignore
    hop(t, 9, 16, 22, 23, (p, q) => (q === 16 || p === 9 || p === 22 || q === 23 ? DONG[q === 16 ? 4 : 2] : p > 14 && p < 17 ? DONG[4] : NGOC[p < 14 ? 2 : 1])); // prettier-ignore
    t.khoi([[16, 11.5, 3.6]], (_p, _q, s) => [0xf0a030, 0xffd060, 0xfff0b0, 0xffffff][kep(s * 3.6, 3)], { day: 3 }); // prettier-ignore
  } else denTron(t, 16, 8, 7, DO);
  return t;
}

/** Mọi hình có khung: tên -> hàm vẽ khung `k`. */
export const HINH = {
  day_den: dayDen,
  thap_den: thapDen,
  trong_hoi: trongHoi,
  co_hoi: coHoi,
  hoa_dang: (k) => hoaDang(k, 0),
  hoa_dang_vang: (k) => hoaDang(k, 1),
  hoa_dang_lam: (k) => hoaDang(k, 2),
  thien_dang: thienDang,
  phong_hoa_dai: phongHoaDai,
  co_bao: coBao,
  cu_ma: cuMa,
  dau_chan: dauChan,
  bui_thu: buiThu,
  nen_nut: nenNut,
  cot_sang: cotSang,
  hop_bau: hopBau,
  trang_nuoc: trangNuoc,
  sat_khi: satKhi,
};
/** Hình ánh sáng / khói: được có điểm mờ. */
export const SANG_MO = ["phong_hoa_dai", "bui_thu", "nen_nut", "cot_sang", "trang_nuoc", "sat_khi"];
/** Hình không động: khung nào cũng như nhau. */
export const TINH = ["cu_ma"];
