// Ba bản phác không khí Linh Giới cho trang duyệt (QUYET_DINH_M3 mục 134, 135, #3669): `node client/scripts/canh-quan/phac-linh-gioi.mjs <thư mục ra>` ghi may.png, sao.png, moc.png.
// Chỉ là ảnh ý tưởng để người dùng chọn trời / đất / kiến trúc: chưa phải đồ cảnh dùng được trong game. Nhân Giới có đất liền, nhà gỗ mái ngói cong; ở đây đất là mảng lơ lửng, nhà không có mái ngói, trời nhìn thấy ở dưới chân.
/* global process */
import fs from "node:fs";
import path from "node:path";
import { composeFrame, LOOKS } from "../avatar/compose.mjs";
import { SIZES } from "../avatar/rig.mjs";
import { Surface } from "../avatar/surface.mjs";
import { bam, tong, Tranh, tron } from "./net.mjs";
import { nhieu } from "./phac-me-hat-hoang.mjs";
import { phan } from "./vung/u-hung-linh.mjs";

const { abs, atan2, cos, floor, hypot, max, min, PI, round, sin, sqrt } = Math;
const [RONG, CAO] = [560, 340];

// ------------------------------------------------------------------ KHUNG CHUNG
/** Hoà `c` vào điểm đang có của mặt vẽ. */
function phu(s, x, y, c, a) {
  [x, y] = [round(x), round(y)];
  if (s.inside(x, y) && s.alpha(x, y)) s.set(x, y, tron(s.rgb(x, y), c, a));
}
/** Quầng sáng bốn nấc quanh một điểm. */
function quang(s, cx, cy, r, c, a) {
  for (let y = floor(cy - r); y <= cy + r; y++)
    for (let x = floor(cx - r); x <= cx + r; x++) {
      const k = 1 - hypot(x - cx, y - cy) / r;
      if (k > 0) phu(s, x, y, c, (max(0, floor(k * 4 + (bam(x, y) - 0.5) * 0.5)) / 4) * a);
    }
}
/** Đất nổi: `dao` = [[cx, cy, rx, ry], ...]; trả hàm > 0 ở trong đảo, mép lượn. */
const matDao = (dao, go) => (x, y) => {
  let k = -9;
  for (const [cx, cy, rx, ry] of dao) k = max(k, 1 - hypot((x - cx) / rx, (y - cy) / ry));
  return k + (nhieu(x, y, 22, 31) - 0.5) * go + (nhieu(x, y, 7, 32) - 0.5) * go * 0.3;
};
/** Vẽ trời, sườn đảo thõng xuống rồi mặt đảo. `suon(x, y, k, u)`: k = độ sâu dưới mép, u = 0..1 xuống đáy. */
function datNoi(s, trong, sau, troi, dat, suon) {
  for (let x = 0; x < RONG; x++) {
    let mep = -999;
    for (let y = -40; y < CAO; y++) {
      const t = trong(x, y);
      if (t > 0) {
        mep = y;
        if (y >= 0) s.set(x, y, dat(x, y, t));
        continue;
      }
      if (y < 0) continue;
      const k = y - mep;
      const dai = sau * (0.45 + nhieu(x, 0, 16, 40) * 0.6 + nhieu(x, 0, 5, 41) * 0.25) * min(1, 0.35 + trong(x, mep - 14) * 5); // prettier-ignore
      s.set(x, y, k <= dai ? suon(x, y, k, k / dai) : troi(x, y));
    }
  }
}
/** Trụ tròn: từ hàng `y0` tới `y1`, nửa rộng `r0` -> `r1`; `to(u, v, x, y)` với u = -1..1, v = 0..1. */
export function tru(t, cx, y0, y1, r0, r1, to, cong = 0.28) {
  const R = max(r0, r1);
  for (let x = floor(cx - R); x <= cx + R; x++)
    for (let y = floor(y0); y <= y1 + R * cong; y++) {
      const v = min(1, max(0, (y - y0) / (y1 - y0)));
      const r = r0 + (r1 - r0) * v;
      const u = (x + 0.5 - cx) / r;
      if (abs(u) >= 1) continue;
      const vong = sqrt(1 - u * u) * r * cong;
      if (y > y1 + vong || y < y0 + vong * 0.4) continue;
      const c = to(u, (y - vong - y0) / (y1 - y0), x, y);
      if (c != null) t.px(x, y, c);
    }
}
/** Vòm: nửa bầu dục, đáy cong ra trước. */
export function vom(t, cx, day, rx, ry, to) {
  for (let y = floor(day - ry); y <= day + rx * 0.28; y++)
    for (let x = floor(cx - rx); x <= cx + rx; x++) {
      const u = (x + 0.5 - cx) / rx;
      if (abs(u) >= 1) continue;
      const q = sqrt(1 - u * u);
      if (y < day - q * ry || y > day + q * rx * 0.28) continue;
      const c = to(u, (day - y) / ry, x, y);
      if (c != null) t.px(x, y, c);
    }
}
/** Vòng lơ lửng: bầu dục dày `day`, `nua` = -1 chỉ nửa sau, 1 nửa trước, 0 cả hai. */
export function vong(v, cx, cy, rx, ry, day, R, nua = 0, xoay = 0) {
  phan(v, (t) => {
    const n = round((rx + ry) * 5);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * PI * 2;
      if (nua * sin(a) < 0) continue;
      const [p, q] = [cos(a) * rx, sin(a) * ry];
      const [x, y] = [cx + p * cos(xoay) - q * sin(xoay), cy + p * sin(xoay) + q * cos(xoay)];
      for (let k = 0; k < day; k++) t.px(x, y + k, tong(R, 0.92 - (p / rx + 1) * 0.24 - k * 0.22 + (sin(a) > 0 ? 0.08 : -0.12))); // prettier-ignore
    }
  });
}
export const sangTru = (u) => 0.74 - u * 0.3 - max(0, abs(u) - 0.7) * 0.7;

// ------------------------------------------------------------------ BẢN 1: ĐẢO NGỌC TRÊN BIỂN MÂY
export const NGOC = [0x6c86a4, 0x94b0c4, 0xbcd4dc, 0xdcecec, 0xf6fcf8];
export const VANG = [0x7c5020, 0xb07c30, 0xe0b048, 0xf8dc7c, 0xfff6c8];
export const THIEN = [0x2c7c9c, 0x4cacc4, 0x84dce0, 0xc8f8f0, 0xffffff];
export const DAO = [0x6c4484, 0x9860a8, 0xc888c8, 0xe8b0dc, 0xfcdcf0];

/** Bảo tháp ngọc: bốn thân tròn thu dần, khe hở giữa các tầng có vòng vàng lơ lửng. */
export function thapNgoc() {
  const v = new Tranh(96, 148);
  const X = 48;
  const tang = [[118, 138, 21, 25], [92, 109, 16, 19], [69, 84, 12, 14.5], [49, 61, 8.5, 10.5]]; // prettier-ignore
  for (const [i, [y0, y1, a, b]] of tang.entries()) {
    phan(v, (t) => {
      tru(
        t,
        X,
        y0,
        y1,
        a,
        b,
        (u, k, x) => {
          const cot = floor((Math.asin(u) / PI + 0.5) * 9);
          const cua = i === 0 ? abs(u) < 0.24 && k > 0.22 : cot % 2 === 0 && k > 0.3 && k < 0.76 && abs(u) < 0.86; // prettier-ignore
          if (cua) return THIEN[i === 0 ? (abs(x + 0.5 - X) < 3 ? 4 : 3) : 2];
          return tong(NGOC, sangTru(u) - (k > 0.88 ? 0.14 : 0) + (k < 0.12 ? 0.2 : 0));
        },
        0.3,
      );
      // vành đĩa trên đầu mỗi tầng
      vom(t, X, y0 + 1, a + 4, 5 - i * 0.6, (u, k) => (k < 0 ? tong(VANG, sangTru(u)) : tong(NGOC, 0.95 - u * 0.25 - k * 0.1))); // prettier-ignore
    });
    if (i) vong(v, X, y1 + 6, b + 9, (b + 9) * 0.27, 2, VANG);
  }
  phan(v, (t) => t.khoi([[X, 41, 4.4], [X, 34, 2.4, X, 22, 0.8]], (_x, _y, s) => tong(VANG, s * 1.1), { dinh: 0.8, day: 4 })); // prettier-ignore
  phan(v, (t) => t.da([[X, 3], [X + 5, 11], [X, 20], [X - 5, 11]], (x, y) => THIEN[x < X ? (y < 11 ? 4 : 3) : y < 11 ? 2 : 1])); // prettier-ignore
  return v.s;
}
/** Điện vòm: vòm ngọc lớn kẹp hai vòm nhỏ, hàng cột tròn, không mái ngói. */
export function dienVom() {
  const v = new Tranh(136, 96);
  const mot = (cx, day, rx, ry, cao) =>
    phan(v, (t) => {
      tru(
        t,
        cx,
        day,
        day + cao,
        rx - 2,
        rx - 1,
        (u, k, x) => {
          const g = (Math.asin(u) / PI + 0.5) * round(rx / 2.6);
          const cua = abs(x + 0.5 - cx) < rx * 0.2;
          if (k > 0.9) return tong(NGOC, sangTru(u) - 0.2);
          if (cua) return k > 0.12 ? THIEN[abs(x + 0.5 - cx) < rx * 0.1 ? 4 : 3] : VANG[3];
          return g % 1 < 0.42 ? tong(NGOC, sangTru(u) + 0.08) : tong(THIEN, 0.34 - u * 0.2);
        },
        0.22,
      );
      vom(t, cx, day, rx, ry, (u, k) => {
        if (k < 0.07) return tong(VANG, sangTru(u) + 0.06);
        const mui = abs(((Math.asin(min(1, max(-1, u / sqrt(max(0.02, 1 - k * k))))) / PI + 0.5) * 7) % 1); // prettier-ignore
        return tong(NGOC, 0.9 - u * 0.34 - (1 - k) * 0.24 - (mui < 0.12 ? 0.2 : 0));
      });
      t.khoi([[cx, day - ry - 1, 2.6], [cx, day - ry - 4, 1.4, cx, day - ry - 9, 0.6]], (_x, _y, s) => tong(VANG, s * 1.1), { dinh: 0.5, day: 2.4 }); // prettier-ignore
    });
  mot(25, 62, 19, 17, 17);
  mot(111, 62, 19, 17, 17);
  mot(68, 54, 34, 36, 24);
  vong(v, 68, 30, 46, 10, 2, VANG, 1);
  // bậc thềm
  phan(v, (t) => { for (let i = 0; i < 4; i++) for (let x = 54 - i * 3; x < 82 + i * 3; x++) for (let y = 0; y < 2; y++) t.px(x, 86 + i * 2 + y, y ? NGOC[2] : NGOC[4]); }); // prettier-ignore
  return v.s;
}
/** Cổng vòng: vòng ngọc đứng lơ lửng, lòng như mặt nước. */
export function congVong() {
  const v = new Tranh(64, 72);
  for (let y = 4; y < 60; y++) for (let x = 6; x < 58; x++) { const r = hypot(x + 0.5 - 32, y + 0.5 - 32); if (r < 23) v.px(x, y, THIEN[sin(r * 0.9 + atan2(y - 32, x - 32) * 2) > 0.3 ? 3 : 2]); } // prettier-ignore
  phan(v, (t) => {
    for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) {
      const [a, b] = [x + 0.5 - 32, y + 0.5 - 32];
      const r = hypot(a, b);
      if (r < 22 || r > 28.5) continue;
      const goc = ((atan2(b, a) / PI + 1) * 8) % 1;
      if (goc < 0.07) continue; // khe giữa tám đoạn vòng
      t.px(x, y, r < 23.4 ? VANG[3] : tong(NGOC, 0.72 - (a + b) * 0.008 - (r - 25) * 0.06));
    }
  }); // prettier-ignore
  phan(v, (t) => tru(t, 32, 64, 67, 15, 18, (u) => tong(NGOC, sangTru(u)), 0.18));
  return v.s;
}
/** Cây mây: thân ngọc trắng, tán hồng tím cuộn tròn như mây. */
export function cayMay(d) {
  const v = new Tranh(64, 72);
  phan(v, (t) => t.khoi([[32, 68, 4.4, 30, 50, 2.6], [30, 50, 2.6, 18, 36, 1.6], [30, 52, 2.4, 44, 34, 1.6], [31, 50, 2, 32, 30, 1.4]], (_x, _y, s) => tong(NGOC, s * 1.05), { dinh: 1, day: 4 })); // prettier-ignore
  const C = d ? [[46, 30, 14, 9], [17, 33, 14, 9], [32, 18, 17, 11]] : [[16, 28, 13, 9], [47, 33, 14, 9], [30, 17, 18, 12]]; // prettier-ignore
  for (const [cx, cy, rx, ry] of C)
    phan(v, (t) => t.tan([[cx, cy, rx, ry]], DAO, { hat: d + cx, la: 2.6, sangThem: 0.06 }));
  return v.s;
}
function may(s, x0, y0, r, mau, hat) {
  for (let i = 0; i < 9; i++) {
    const [cx, cy] = [x0 + (i / 8 - 0.5) * r * 4.4, y0 - sin((i / 8) * PI) * r * 0.5 + (bam(i, hat) - 0.5) * r * 0.5]; // prettier-ignore
    const q = r * (0.5 + sin((i / 8) * PI) * 0.45 + bam(i, hat, 2) * 0.15);
    for (let y = floor(cy - q); y < y0 + r * 0.55; y++)
      for (let x = floor(cx - q); x <= cx + q; x++) {
        const k = hypot(x - cx, y - cy) / q;
        if (k > 1 || !s.inside(x, y)) continue;
        const l = (y - cy) / q + (x - cx) / q * 0.3; // prettier-ignore
        const c = mau[l < -0.55 ? 3 : l < -0.05 ? 2 : l < 0.5 ? 1 : 0];
        s.set(x, y, c);
      }
  }
}

export function banMay() {
  const troi = new Surface(RONG, CAO);
  for (let y = 0; y < CAO; y++) for (let x = 0; x < RONG; x++) { const k = floor((y / CAO) * 9 + bam(x, y) * 0.7) / 9; troi.set(x, y, k < 0.5 ? tron(0x6cb4e0, 0xa8dcec, k * 2) : tron(0xa8dcec, 0xfce4d0, k * 2 - 1)); } // prettier-ignore
  for (let i = 0; i < 44; i++) {
    const y = -6 + i * 8.6;
    may(troi, bam(i, 1) * RONG, y, 11 + bam(i, 2) * 13, i % 3 === 0 ? [0xc8b8dc, 0xe4cce0, 0xfce4e0, 0xfffaf0] : [0x98c0e0, 0xbcdcf0, 0xe0f2f8, 0xffffff], i); // prettier-ignore
  }
  const s = new Surface(RONG, CAO);
  const trong = matDao([[176, 138, 168, 92], [452, 112, 92, 62], [440, 262, 104, 52], [60, 306, 74, 30], [246, 300, 52, 24]], 0.34); // prettier-ignore
  const CO = [0x4ca49c, 0x64bcac, 0x84d4bc, 0xa8e8cc];
  const duong = (x, y) => min(abs(hypot((x - 176) / 1.55, y - 152) - 44), abs(y - 152 - sin(x * 0.03) * 7) + (x > 250 && x < 560 ? 0 : 99), abs(x - 176) + (y > 112 && y < 152 ? 0 : 99)); // prettier-ignore
  datNoi(s, trong, 46, (x, y) => troi.rgb(x, y), (x, y, t) => {
    if (t < 0.022) return NGOC[4];
    if (t < 0.045) return NGOC[2];
    const san = duong(x, y);
    if (san < 9) {
      const [a, b] = [floor(x / 12 + (floor(y / 8) % 2) / 2), floor(y / 8)];
      if (san > 7.6) return VANG[2];
      return y % 8 === 0 || floor((x + (b % 2) * 6) % 12) === 0 ? NGOC[2] : tron(NGOC[3], NGOC[4], floor(bam(a, b) * 3) / 2); // prettier-ignore
    }
    const mach = abs(nhieu(x, y, 40, 50) - 0.5);
    if (mach < 0.012) return 0xd8fff0;
    if (mach < 0.03) return 0x9cf0d8;
    const n = nhieu(x, y, 18, 51) + (bam(x, y) - 0.5) * 0.12;
    if (bam(x, y, 8) > 0.994) return [0xf8b8e0, 0xfff0a0, 0xffffff][floor(bam(x, y, 9) * 3)];
    return CO[n < 0.34 ? 0 : n < 0.54 ? 1 : n < 0.76 ? 2 : 3];
  }, (x, y, k, u) => {
    if (k < 3) return 0x3c8c8c;
    const l = 0.86 - u * 0.5 - (nhieu(x, y * 0.35, 8, 52) - 0.4) * 0.7;
    if (bam(x >> 1, y >> 2, 53) > 0.985) return THIEN[3];
    return tong([0x7c78a8, 0x9c9cc4, 0xbcc4dc, 0xdce4ec], l);
  }); // prettier-ignore
  // thác chảy NGƯỢC lên: từ biển mây dâng về mép đảo
  for (const [cx, y0, dai] of [[108, 214, 70], [472, 306, 34], [500, 168, 50]]) for (let y = 0; y < dai; y++) for (let x = -7; x < 8; x++) { const r = 7 - (y / dai) * 4; if (abs(x) > r) continue; const c = sin(x * 1.7) + sin(y * 0.35 + x * 2.1) * 0.6; phu(s, cx + x, y0 + y, c > 0.7 ? 0xffffff : c > -0.3 ? 0xb8f4f4 : 0x70d0e0, 0.95 - (y / dai) * 0.6); } // prettier-ignore
  // cầu phiến ngọc lơ lửng nối các đảo
  const cau = [];
  for (const [x0, y0, x1, y1] of [[312, 156, 384, 126], [300, 196, 352, 242], [92, 232, 72, 282]]) for (let i = 0; i <= 6; i++) cau.push([x0 + ((x1 - x0) * i) / 6, y0 + ((y1 - y0) * i) / 6 + sin((i / 6) * PI) * 5]); // prettier-ignore
  const phien = new Tranh(20, 14);
  phan(phien, (t) => tru(t, 10, 4, 8, 7, 5.6, (u, k) => (k < 0.16 ? NGOC[4] : tong(NGOC, sangTru(u) - 0.25)), 0.3)); // prettier-ignore
  return { s, duoi: cau.map(([x, y]) => [phien.s, x, y + 7]), vat: [[dienVom(), 176, 118], [thapNgoc(), 452, 149], [thapNgoc(), 60, 176], [congVong(), 372, 268], [cayMay(0), 96, 108], [cayMay(1), 270, 122], [cayMay(1), 510, 128], [cayMay(0), 398, 124], [cayMay(0), 484, 278], [cayMay(1), 250, 212], [cayMay(0), 118, 216], [cayMay(1), 40, 312], [cayMay(0), 250, 306]], nguoi: [[176, 168, "nam", "up"], [214, 186, "nu", "down"], [398, 274, "nam", "down"]], sang: [[176, 92, 60, 0xfff4c0, 0.3], [372, 236, 44, 0xc8fff8, 0.34]], bong: 0x3c8c90 }; // prettier-ignore
}

// ------------------------------------------------------------------ BẢN 2: HƯ KHÔNG TINH HÀ
export const DEM = [0x0c0c24, 0x181a3c, 0x282c5c, 0x404880, 0x6470a8, 0x98a8d4];
export const LAM = [0x1c4c8c, 0x2c84c4, 0x50c4ec, 0xa4f0fc, 0xffffff];
export const TIM = [0x3c1c6c, 0x6c34a8, 0xa45cdc, 0xd8a0f8, 0xfff0ff];

/** Bia sao: trụ đá đen khắc hình chòm sao sáng, đỉnh tách rời lơ lửng. */
export function biaSao(R) {
  const v = new Tranh(40, 104);
  const mat = (pts, l) => phan(v, (t) => t.da(pts, (x, y) => tong(DEM, l + (bam(x >> 1, y >> 2, 3) - 0.5) * 0.1))); // prettier-ignore
  mat([[8, 96], [20, 101], [20, 34], [11, 31]], 0.62); // prettier-ignore
  mat([[20, 101], [32, 96], [29, 31], [20, 34]], 0.3); // prettier-ignore
  mat([[11, 31], [20, 34], [29, 31], [20, 28]], 0.9); // prettier-ignore
  // hình chòm sao: chấm sao nối nét mảnh, không xếp hàng đều để khỏi giống chữ
  for (const [ds, sang] of [[[[13, 42], [17, 50], [12, 58], [16, 69], [11, 77], [15, 88]], 3], [[[27, 46], [23, 56], [28, 63], [24, 78], [29, 86]], 2]]) { v.net(ds, R[0]); for (const [n, [x, y]] of ds.entries()) { v.px(x, y, R[sang + (n % 2)]); if (n % 2 === 0) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) v.px(x + a, y + b, R[sang - 1]); } } // prettier-ignore
  phan(v, (t) => t.da([[20, 2], [29, 17], [20, 26], [11, 17]], (x, y) => R[x < 20 ? (y < 16 ? 4 : 2) : y < 16 ? 3 : 1])); // prettier-ignore
  return v.s;
}
/** Thiên nghi: ba vòng lồng nhau quay quanh một ngôi sao, trên bệ tròn. */
export function thienNghi() {
  const v = new Tranh(96, 104);
  phan(v, (t) => { tru(t, 48, 88, 94, 24, 28, (u) => tong(DEM, sangTru(u) * 0.8), 0.26); tru(t, 48, 82, 88, 15, 18, (u) => tong(DEM, sangTru(u) * 0.95), 0.26); tru(t, 48, 74, 82, 4, 7, (u) => tong(VANG, sangTru(u)), 0.26); }); // prettier-ignore
  const [X, Y] = [48, 42];
  vong(v, X, Y, 37, 13, 3, VANG, -1, 0.35);
  vong(v, X, Y, 30, 30, 3, [0x54381c, 0x8c6028, 0xc89440, 0xecc468], 0, 0);
  vong(v, X, Y, 12, 34, 2, VANG, -1, 0.5); // prettier-ignore
  phan(v, (t) => t.khoi([[X, Y, 10]], (_x, _y, s) => tong(LAM, s * 1.15), { dinh: 0.5, day: 9 }));
  vong(v, X, Y, 12, 34, 2, VANG, 1, 0.5);
  vong(v, X, Y, 37, 13, 3, VANG, 1, 0.35);
  for (const [a, r] of [[0.3, 35], [2.4, 33], [4.1, 34]]) phan(v, (t) => t.khoi([[X + cos(a) * r, Y + sin(a) * r * 0.5, 3]], (_x, _y, s) => tong(TIM, s * 1.2), { dinh: 0.4, day: 3 })); // prettier-ignore
  return v.s;
}
/** Tinh điện: ba bậc khối đá đen chồng lên nhau nhưng không chạm, ánh sao rỉ qua khe. */
export function tinhDien() {
  const v = new Tranh(152, 124);
  const khoi = (cy, rx, cao, l) => {
    const X = 76;
    const ry = rx * 0.3;
    const mat = (p, k, tr) => phan(v, (t) => t.da(p, (x, y) => (tr && tr(x, y)) || tong(DEM, l + k + (bam(x >> 2, y >> 1, 5) - 0.5) * 0.08))); // prettier-ignore
    const soc = (d) => (x, y) => { const m = cy + ry - (abs(x - X) / rx) * ry; const q = y - m; return abs(q - cao * 0.3) < 0.8 ? LAM[2] : (x + 400) % 11 < 1 && q > cao * 0.3 ? LAM[d] : null; }; // prettier-ignore
    mat([[X - rx, cy], [X, cy + ry], [X, cy + ry + cao], [X - rx, cy + cao]], 0.2, soc(1)); // prettier-ignore
    mat([[X, cy + ry], [X + rx, cy], [X + rx, cy + cao], [X, cy + ry + cao]], -0.04, soc(0)); // prettier-ignore
    mat([[X, cy - ry], [X + rx, cy], [X, cy + ry], [X - rx, cy]], 0.46); // prettier-ignore
  };
  const khe = (cy, rx) => { for (let x = 76 - rx; x < 76 + rx; x++) for (let y = 0; y < 5; y++) v.px(x, cy + y + (1 - abs(x - 76) / rx) * rx * 0.3, LAM[y === 2 ? 4 : 3]); }; // prettier-ignore
  khoi(82, 70, 17, 0.3);
  khe(72, 42);
  khoi(54, 48, 16, 0.34);
  khe(46, 24);
  khoi(30, 28, 14, 0.38); // prettier-ignore
  // cửa: khối sáng dựng ở mặt trước
  phan(v, (t) => t.da([[64, 92], [76, 84], [88, 92], [88, 114], [76, 120], [64, 114]], (x) => LAM[abs(x - 76) < 4 ? 4 : abs(x - 76) < 8 ? 3 : 2])); // prettier-ignore
  phan(v, (t) => t.da([[76, 1], [84, 13], [76, 24], [68, 13]], (x, y) => TIM[x < 76 ? (y < 13 ? 4 : 3) : y < 13 ? 3 : 1])); // prettier-ignore
  return v.s;
}
/** Cụm tinh thạch. */
export function tinhThach(R, d) {
  const v = new Tranh(40, 40);
  const G = d ? [[13, 36, -0.35, 20, 4], [27, 36, 0.4, 17, 4], [20, 37, 0.06, 31, 5]] : [[11, 36, -0.5, 16, 4], [28, 36, 0.3, 24, 4.4], [18, 37, -0.08, 28, 5]]; // prettier-ignore
  for (const [x, y, g, dai, r] of G) {
    const [a, b] = [sin(g), -cos(g)];
    const P = (k, q) => [x + a * dai * k - b * q, y + b * dai * k + a * q];
    phan(v, (t) => { t.da([P(0, r), P(0.74, r), P(1, 0), P(0, 0)], R[1]); t.da([P(0, -r), P(0.74, -r), P(1, 0), P(0, 0)], R[3]); t.da([P(0, -r), P(0.74, -r), P(0.74, -r * 0.3), P(0, -r * 0.3)], R[2]); t.net([P(0.1, 0), P(1, 0)], R[4]); }); // prettier-ignore
  }
  return v.s;
}
function banSao() {
  const s = new Surface(RONG, CAO);
  const song = (x, y) => (y - 176 + (x - 280) * 0.5) / 104 + (nhieu(x, y, 44, 60) - 0.5) * 1.1;
  const troi = (x, y) => {
    const g = max(0, 1 - abs(song(x, y))) * (0.62 + nhieu(x, y, 26, 61) * 0.8) + (bam(x, y, 62) - 0.5) * 0.07; // prettier-ignore
    const R = [0x080818, 0x10102c, 0x1e1848, 0x382468, 0x5c388c, 0x9458b0, 0xd48cc4];
    const b = bam(x, y, 63);
    if (b > 0.9975 - g * 0.006) return b > 0.9992 ? 0xffffff : [0xc8dcff, 0xfff0d0, 0x8cb4f4][floor(bam(x, y, 64) * 3)]; // prettier-ignore
    return tong(R, 0.06 + g * 0.92);
  };
  const trong = matDao([[284, 130, 156, 82], [84, 82, 74, 44], [86, 246, 88, 50], [484, 246, 84, 54], [284, 288, 66, 30], [512, 78, 56, 32]], 0.22); // prettier-ignore
  datNoi(s, trong, 40, troi, (x, y, t) => {
    if (t < 0.02) return LAM[2];
    // phiến đá lục giác lệch hàng, khe rỉ ánh sao
    const hang = floor(y / 13);
    const [a, b] = [(((x + (hang % 2) * 11) % 22) + 22) % 22, y % 13];
    const khe = a < 1 || b < 1;
    const o = bam(floor((x + (hang % 2) * 11) / 22), hang, 65);
    const tran = hypot((x - 284) / 1.7, y - 156);
    if (abs(tran - 34) < 1 || abs(tran - 29) < 0.6) return LAM[3];
    const goc = ((atan2(y - 156, (x - 284) / 1.7) / PI + 1) * 12) % 1;
    if (tran > 29 && tran < 34 && goc < 0.3) return LAM[2];
    if (khe) return o > 0.66 ? LAM[1] : DEM[0];
    if (o > 0.93 && a > 7 && a < 15 && b > 3 && b < 10 && (a + b) % 3 === 0) return LAM[2];
    return tong(DEM, 0.34 + o * 0.16 + (a < 2 || b < 2 ? 0.16 : 0) + (bam(x, y, 66) - 0.5) * 0.06);
  }, (x, y, k, u) => {
    if (k < 2) return LAM[1];
    const m = nhieu(x, y * 0.4, 9, 67);
    if (abs(m - 0.5) < 0.03) return u < 0.7 ? LAM[2] : LAM[1];
    return tong([0x0c0a20, 0x18163c, 0x282454, 0x383470], 0.9 - u * 0.7 + (m - 0.5) * 0.5);
  }); // prettier-ignore
  // mảnh đá vỡ trôi trong hư không
  for (let i = 0; i < 46; i++) { const [x, y, r] = [bam(i, 70) * RONG, bam(i, 71) * CAO, 1.5 + bam(i, 72) * 4]; if (trong(x, y) > -0.25) continue; for (let q = -5; q < 7; q++) for (let p = -5; p < 6; p++) if (abs(p) + abs(q) * 0.8 < r) s.set(round(x + p), round(y + q), q < -r * 0.3 ? DEM[4] : p < 0 ? DEM[3] : DEM[1]); } // prettier-ignore
  const bac = new Tranh(24, 12);
  phan(bac, (t) => t.da([[3, 4], [20, 4], [18, 8], [5, 8]], (_x, y) => LAM[y < 5 ? 4 : y < 7 ? 3 : 1]), { vien: LAM[0] }); // prettier-ignore
  const cau = [];
  for (const [x0, y0, x1, y1] of [[158, 96, 142, 92], [152, 168, 138, 222], [420, 168, 436, 214], [284, 218, 284, 256], [424, 110, 462, 90]]) { const n = max(2, round(hypot(x1 - x0, y1 - y0) / 11)); for (let i = 0; i <= n; i++) cau.push([bac.s, x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n + 6]); } // prettier-ignore
  return { s, duoi: cau, vat: [[tinhDien(), 284, 130], [thienNghi(), 84, 254], [biaSao(LAM), 176, 142], [biaSao(LAM), 392, 142], [biaSao(TIM), 468, 236], [biaSao(TIM), 528, 244], [biaSao(LAM), 66, 110], [tinhThach(TIM, 0), 118, 92], [tinhThach(LAM, 1), 508, 90], [tinhThach(TIM, 1), 540, 82], [tinhThach(LAM, 0), 206, 178], [tinhThach(TIM, 1), 366, 182], [tinhThach(LAM, 1), 314, 296], [tinhThach(TIM, 0), 148, 264], [tinhThach(LAM, 0), 498, 282]], nguoi: [[284, 168, "nam", "up"], [248, 184, "nu", "down"], [452, 262, "nam", "down"]], sang: [[284, 116, 66, 0x60c8ff, 0.34], [84, 194, 54, 0x60c8ff, 0.4], [468, 220, 40, 0xa060f0, 0.24], [528, 228, 40, 0xa060f0, 0.24]], bong: 0x0c0c20 }; // prettier-ignore
}

// ------------------------------------------------------------------ BẢN 3: ĐẠI THỤ THÔNG THIÊN
export const VO = [0x2c1c28, 0x4c3034, 0x744c40, 0x9c7050, 0xc49c6c, 0xe8cc98];
export const REU = [0x1c4c44, 0x2c6c4c, 0x4c9050, 0x80b454, 0xbcd868, 0xecf4a0];
export const LUA = [0xa04818, 0xe08828, 0xfcc850, 0xfff0a0, 0xffffff];
export const HOA = [0x8c2c58, 0xc04870, 0xe87c8c, 0xfcb4a8, 0xffe4d0];

/** Thân nhánh lớn chọc thẳng lên trời, có nhà khoét trong thân và cầu thang xoắn. */
function thanLon() {
  const v = new Tranh(136, 196);
  phan(v, (t) =>
    t.khoi([[68, 150, 32, 68, -20, 25], [60, 160, 22, 18, 186, 7], [76, 160, 22, 120, 188, 7], [68, 160, 24, 64, 190, 12], [84, 60, 14, 132, 18, 9], [50, 88, 11, 6, 56, 6]], (x, y, s) => {
      const van = sin(x * 0.55 + sin(y * 0.06) * 3 + nhieu(x, y, 12, 80) * 3);
      if (s > 0.62 && nhieu(x, y, 10, 81) > 0.6) return tong(REU, s);
      return tong(VO, s * 0.95 + (van > 0.72 ? -0.2 : van < -0.8 ? 0.08 : 0));
    }, { dinh: 5, day: 22 }),
  ); // prettier-ignore
  // cửa sổ sáng khoét trong thân
  for (const [x, y, a, b] of [
    [62, 142, 9, 15],
    [86, 106, 5, 8],
    [54, 92, 5, 8],
    [74, 62, 5, 8],
    [58, 34, 4, 7],
  ]) {
    // prettier-ignore
    for (let q = -b - 2; q <= b; q++) for (let p = -a - 2; p <= a + 2; p++) { const r = hypot(p / a, min(0, q + b * 0.2) / (b * 0.8)); const ngoai = hypot(p / (a + 2), min(0, q + b * 0.2) / (b * 0.8 + 2)); if (r < 1) v.px(x + p, y + q, LUA[r < 0.45 ? 3 : r < 0.8 ? 2 : 1]); else if (ngoai < 1) v.px(x + p, y + q, VO[p < 0 ? 5 : 1]); } // prettier-ignore
  }
  // bậc nấm mọc xoắn quanh thân
  for (let i = 0; i < 17; i++) { const a = i * 0.42; const x = 68 - cos(a) * 31; const y = 164 - i * 9; if (sin(a) < -0.12 || (abs(x - 62) < 19 && y > 118)) continue; phan(v, (t) => vom(t, x, y, 7, 4, (u, k) => (k < 0 ? HOA[0] : tong(HOA, 0.85 - u * 0.3)))); } // prettier-ignore
  return v.s;
}
/** Nhà nụ hoa: nụ khổng lồ trên cuống, cánh hé làm cửa. */
export function nhaNu(R, d) {
  const v = new Tranh(64, 88);
  phan(v, (t) => t.khoi([[32, 84, 5, 32, 62, 3.4], [32, 84, 3.4, 20, 86, 1.6], [32, 84, 3.4, 45, 86, 1.6]], (_x, _y, s) => tong(REU, s * 0.9), { dinh: 1.4, day: 4 })); // prettier-ignore
  const canh = (g, rx, l) => phan(v, (t) => t.khoi([[32 + g * 0.55, 52, rx, 32 + g * 0.9, 34, rx * 0.72], [32 + g * 0.9, 34, rx * 0.72, 32 + g * 0.2, 10 + abs(g) * 0.35, 1]], (x, y, s) => tong(R, s * 0.9 + l + (sin((x - 32) * 0.9 - g) > 0.8 ? -0.12 : 0) - (y > 56 ? 0.16 : 0)), { dinh: 2, day: 10 })); // prettier-ignore
  canh(0, 14, -0.18);
  canh(-17, 10, 0);
  canh(17, 10, -0.1);
  // lòng nụ sáng đèn
  for (let y = 34; y < 64; y++) for (let x = 20; x < 45; x++) { const r = hypot((x + 0.5 - 32) / 8, min(0, y - 52) / 16); if (r < 1 && y < 62) v.px(x, y, LUA[r < 0.4 ? 3 : r < 0.76 ? 2 : 1]); } // prettier-ignore
  // đài lá đỡ nụ
  for (const g of d ? [-1, 1, 0.2] : [1, -1, -0.2]) phan(v, (t) => t.da([[32 + g * 2, 70], [32 + g * 15, 66], [32 + g * 26, 55], [32 + g * 15, 61], [32 - g * 3, 62]], (x, y) => tong(REU, 0.72 - (y - 55) * 0.03 - (x - 32) * 0.008))); // prettier-ignore
  return v.s;
}
/** Đèn quả: cuống cong treo một quả phát sáng. */
export function denQua(d) {
  const v = new Tranh(32, 56);
  const g = d ? -1 : 1;
  phan(v, (t) => t.khoi([[16 - g * 6, 53, 1.8, 16 - g * 7, 24, 1.2], [16 - g * 7, 24, 1.2, 16 + g, 11, 1], [16 + g, 11, 1, 16 + g * 7, 18, 0.9]], (_x, _y, s) => tong(REU, s), { dinh: 0.8, day: 2 })); // prettier-ignore
  phan(v, (t) => t.khoi([[16 + g * 7, 25, 5], [16 + g * 7, 31, 2.4]], (_x, _y, s) => tong(LUA, 0.25 + s * 0.85), { dinh: 1, day: 5 })); // prettier-ignore
  phan(v, (t) => t.da([[16 - g * 6, 54], [16 - g * 14, 48], [16 - g * 8, 46]], REU[3])); // prettier-ignore
  return v.s;
}
/** Nấm ô: to bằng mái đình, đốm sáng dưới tán. */
export function namO(d) {
  const v = new Tranh(72, 64);
  phan(v, (t) => tru(t, 36, 28, 59, 5, 7, (u, k) => tong([0x8c7c84, 0xbcacA4, 0xe4d8c4, 0xfcf4e0], sangTru(u) - (k < 0.3 ? 0.25 : 0)), 0.25)); // prettier-ignore
  phan(v, (t) => vom(t, 36, 28, 32, 24, (u, k, x, y) => {
    if (k < 0) return (x * 3 + y) % 5 === 0 ? LUA[2] : HOA[0];
    const dom = bam(floor((x + y) / 7), floor((y * 1.6 - x * 0.4) / 7), d) > 0.72 && hypot(((x + y) % 7) - 3.5, ((y * 1.6 - x * 0.4 + 700) % 7) - 3.5) < 2.6; // prettier-ignore
    return dom ? HOA[4] : tong(d ? [0x1c4c6c, 0x2c7c94, 0x50b0b4, 0x94dcc8] : HOA.slice(0, 4), 0.86 - u * 0.3 - (1 - k) * 0.3);
  })); // prettier-ignore
  return v.s;
}
function banMoc() {
  const s = new Surface(RONG, CAO);
  const troi = (x, y) => {
    // tán lá ở rất sâu phía dưới, ánh vàng xuyên từ góc trái
    const xa = nhieu(x, y, 34, 90) * 0.6 + nhieu(x, y, 12, 91) * 0.3 + nhieu(x, y, 5, 92) * 0.14;
    const nang = max(0, 1 - hypot(x - 60, y * 1.2) / 460);
    const c = tong([0x143c44, 0x1c5450, 0x2c7058, 0x4c8c58, 0x84ac58], xa * 0.78 + nang * 0.26 - 0.06 + (bam(x, y) - 0.5) * 0.05); // prettier-ignore
    const tia = sin((x + y * 0.55) * 0.045) + sin((x + y * 0.55) * 0.019 + 2);
    return tia > 1 ? tron(c, 0xf8e088, 0.2 + nang * 0.16) : tron(c, 0xf0d070, nang * 0.16);
  };
  const trong = matDao([[178, 150, 150, 60], [60, 120, 92, 44], [300, 196, 110, 40], [436, 168, 110, 62], [520, 110, 60, 32], [404, 300, 120, 34], [120, 300, 104, 32]], 0.2); // prettier-ignore
  datNoi(s, trong, 30, troi, (x, y, t) => {
    // mặt cành: thớ vỏ chạy dọc theo cành, rêu phủ giữa
    const tho = sin(y * 0.8 + nhieu(x, y, 30, 93) * 9 + x * 0.05);
    const reu = nhieu(x, y, 26, 94) * 0.7 + nhieu(x, y, 8, 95) * 0.3 + min(0.24, t * 0.9);
    if (reu > 0.56) {
      if (bam(x, y, 96) > 0.992) return [0xffe080, 0xfcb4c8, 0xffffff][floor(bam(x, y, 97) * 3)];
      return tong(REU, 0.26 + (reu - 0.56) * 1.3 + (bam(x, y, 98) - 0.5) * 0.14);
    }
    if (reu > 0.535) return REU[0];
    return tong(VO, 0.58 + (tho > 0.7 ? -0.2 : tho < -0.6 ? 0.14 : 0) + (t < 0.04 ? 0.16 : 0));
  }, (x, y, k, u) => {
    const tho = sin(k * 0.9 + nhieu(x, y, 26, 99) * 7);
    if (bam(x, 7) > 0.9 && k > 4) return REU[u < 0.5 ? 3 : 2]; // dây leo thõng
    return tong(VO, 0.56 - u * 0.46 + (tho > 0.6 ? -0.12 : 0));
  }); // prettier-ignore
  // cầu dây lá nối hai cành
  const la = new Tranh(24, 14);
  phan(la, (t) => t.da([[2, 7], [9, 3], [21, 6], [14, 11]], (x, y) => (abs(y - 7 + (x - 12) * 0.05) < 0.8 ? REU[5] : REU[y < 7 ? 4 : 3]))); // prettier-ignore
  const cau = [];
  for (const [x0, y0, x1, y1] of [[196, 204, 166, 272], [420, 222, 412, 272], [216, 306, 296, 304]]) { const n = round(hypot(x1 - x0, y1 - y0) / 12); for (let i = 0; i <= n; i++) cau.push([la.s, x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n + sin((i / n) * PI) * 6 + 7]); } // prettier-ignore
  return { s, duoi: cau, vat: [[thanLon(), 442, 195], [nhaNu(HOA, 0), 92, 146], [nhaNu([0x5c3c8c, 0x8458b4, 0xb084d8, 0xd8b4f0, 0xf8e8ff], 1), 236, 168], [nhaNu(HOA, 1), 84, 306], [namO(0), 160, 140], [namO(1), 332, 200], [namO(1), 470, 312], [denQua(0), 34, 138], [denQua(1), 198, 196], [denQua(0), 284, 210], [denQua(1), 356, 306], [denQua(0), 146, 310], [denQua(1), 520, 128]], nguoi: [[172, 178, "nam", "up"], [206, 168, "nu", "down"], [400, 306, "nam", "down"]], sang: [[92, 112, 40, 0xffd860, 0.3], [236, 134, 40, 0xffd860, 0.3], [84, 272, 40, 0xffd860, 0.3], [434, 150, 44, 0xffd860, 0.34], ...[[41, 108], [191, 166], [291, 180], [349, 276], [153, 280], [513, 98]].map(([x, y]) => [x, y, 24, 0xffe070, 0.34])], bong: 0x1c3c3c }; // prettier-ignore
}

// ------------------------------------------------------------------ DỰNG
/** Cảnh ở cỡ nhìn 1:1 -> phóng 2; `vat` = [hình, cột giữa, hàng chân], xếp lớp theo hàng chân; người vẽ sẵn đúng cỡ game. */
export function dung({ s, duoi, vat, nguoi, sang, bong }) {
  for (const [h, x, y] of duoi) s.blit(h, round(x - h.w / 2), round(y - h.h));
  for (const [h, x, y] of vat) { const r = h.w * 0.34; for (let q = -6; q < 7; q++) for (let p = -ceilR(r); p <= r; p++) if (hypot(p / r, q / 6) < 1) phu(s, x + p + 3, y - 3 + q, bong, 0.4); } // prettier-ignore
  const to = s.scale(2);
  const lop = [
    ...vat.map(([h, x, y]) => ({ y, h: h.scale(2), x: round(x * 2 - h.w), t: (y - h.h) * 2 })),
    ...nguoi.map(([x, y, bo, huong]) => {
      const h = composeFrame(SIZES.S, LOOKS[bo], huong, "idle", 0);
      for (let q = -4; q < 5; q++) for (let p = -11; p < 12; p++) if (hypot(p / 11, q / 4) < 1) phu(to, x * 2 + p, y * 2 - 2 + q, bong, 0.5); // prettier-ignore
      return { y, h, x: x * 2 - (h.w >> 1), t: y * 2 - h.h + 2 };
    }),
  ].sort((a, b) => a.y - b.y);
  for (const l of lop) to.blit(l.h, l.x, l.t);
  for (const [x, y, r, c, a] of sang) quang(to, x * 2, y * 2, r * 2, c, a);
  return to;
}
const ceilR = (r) => floor(r) + 1;
export const BAN = { may: banMay, sao: banSao, moc: banMoc };

if (process.argv[1]?.endsWith("phac-linh-gioi.mjs")) {
  const ra = process.argv[2];
  if (!ra) throw new Error("thiếu thư mục ra");
  fs.mkdirSync(ra, { recursive: true });
  for (const [t, f] of Object.entries(BAN)) if (!process.argv[3] || process.argv[3] === t) fs.writeFileSync(path.join(ra, `${t}.png`), dung(f()).toPNG()); // prettier-ignore
}
