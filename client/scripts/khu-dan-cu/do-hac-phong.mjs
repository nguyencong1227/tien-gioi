// Đồ và mốc cảnh của Hắc Phong Cốc mở rộng (QUYET_DINH_M3 mục 131, 134; thẻ KC-58): mỗi khu mới một nhóm để nhìn là biết đang ở đâu.
// Cùng quy ước với `do-mieu.mjs`, `do-giao.mjs`: nửa cỡ, một ô = 16 điểm, chân hình là GIỮA CẠNH ĐÁY. Bản mẫu, chưa vào game.
import { bam } from "../canh-quan/net.mjs";
import { MUC, to } from "../ky-canh/do-tran.mjs";
import { hop, vien } from "../ky-canh/net-chung.mjs";
import { chon, O } from "./nha-vung.mjs";

const { abs, cos, floor, hypot, max, min, PI, round, sin } = Math;
const DA = [0x2a2b36, 0x41434f, 0x5f626d, 0x838690, 0xaaacb2, 0xcfd0d0];
const REU = [0x3a4a34, 0x566b42, 0x7c9058];
const SAT = [0x23272f, 0x3d444f, 0x626c78, 0x97a2ac, 0xd3dade];
const RI = [0x5a3626, 0x86502f, 0xb07242];
const GO = [0x2c2420, 0x4a3b30, 0x6d5744, 0x94795c, 0xb89c78];
const VAI = [0x4c1a20, 0x7c2a2c, 0xa8413a, 0xcf6a52];
const DAT = [0x4c4034, 0x6e5d48, 0x917c5e];
const DONG = [0x5c4420, 0x94702e, 0xcca64c, 0xf0d888];
const LA = [0x1d3a36, 0x2b5548, 0x43735a, 0x6b9870, 0x9bbd88];
const DA_RAN = [0x5f6a52, 0x8c9672, 0xb9bf98, 0xdfe2c4];
const XUONG = [0x7c7468, 0xaea48f, 0xd9d0b8, 0xf3ecd8];

const go = (p, q, s) => chon(GO, 0.5 + s * 3.6 - (bam(p >> 1, q >> 2, 4) > 0.8 ? 0.8 : 0));
const xuong = (p, q, s) => chon(XUONG, 0.3 + s * 3.4 - (bam(p >> 1, q >> 2, 6) > 0.88 ? 1 : 0));
/** Đá xám: khối tối dần sang phải, sứt mẻ theo mảng. */
const da = (p, q, s) => chon(DA, 0.3 + s * 4.6 + (bam(p >> 1, q >> 1, 3) - 0.5) * 0.9);
/** Rêu / cỏ bám trên mặt ngửa. */
const reu = (t, hat, tyLe = 0.5, mau = REU) => {
  const dinh = [];
  for (let y = 1; y < t.h; y++)
    for (let x = 0; x < t.w; x++)
      if (t.dac(x, y) && !t.dac(x, y - 1) && bam(x >> 2, hat, y >> 3) < tyLe) dinh.push([x, y]);
  for (const [x, y] of dinh) {
    t.px(x, y, mau[2]);
    if (t.dac(x, y + 1)) t.px(x, y + 1, mau[bam(x, y, hat) < 0.5 ? 1 : 0]);
  }
};
/** Đất xới che chỗ cắm, (x, y) là giữa chân: vài cục đất lệch nhau, cỏ mọc ven. */
const goDat = (t, x, y, r) => {
  const cuc = [[-0.55, 0.4, 2.4], [0.05, -0.8, 3], [0.6, 0.3, 2.2], [0.95, 1, 1.4], [-0.95, 1, 1.3]]; // prettier-ignore
  t.khoi(cuc.map(([a, b, d]) => [x + a * r, y + b, d]), (p, q, s) => chon(DAT, s * 3.2 - (bam(p, q, 2) > 0.75 ? 0.9 : 0)), { day: 2 }); // prettier-ignore
  for (const a of [-1.05, -0.7, 0.75, 1.1])
    for (const k of [-1, 0, 1]) t.net([[x + a * r, y + 2], [x + a * r + k * 2, y - 3 + abs(k)]], REU[k + 1]);
}; // prettier-ignore
/**
 * Cột đá núi: chân (x, y), nửa bề ngang `r`, cao `cao`, ngả `ng`. Mặt đá chia phiến dọc có cạnh gãy, gờ ngang nhô ra, mép lởm chởm; `nhon` = độ thuôn (0 đầu bằng, 1 đầu nhọn).
 */
function cotDa(t, x, y, r, cao, hat, { ng = 0, nhon = 0.8 } = {}) {
  // gờ đá mỗi phiến một nhịp riêng, cao thấp không đều: không thành vòng đều như tháp xây
  const PHIEN = [0, 1, 2, 3].map((i) => {
    const g = [-floor(bam(i, hat, 70) * 14)];
    while (g.at(-1) < cao + 30) g.push(g.at(-1) + 9 + floor(bam(g.length, hat * 7 + i, 71) * 24));
    return g;
  });
  const o = (i, q) => PHIEN[i].findIndex((g) => g > q) - 1;
  for (let q = 0; q <= cao; q++) {
    const k = q / cao;
    const than = r * (1 - nhon * k ** 1.5) + max(0, 0.14 - k) * r * 1.7;
    const tho = (i) => (bam(o(i, q), hat * 3 + i, 72) - 0.5) * r * 0.5 * (1 - k * 0.4);
    const cx = x + ng * k + sin(q * 0.05 + hat) * r * 0.12;
    const [a, b] = [
      max(1, than + tho(0)) + bam(q >> 1, hat, 73),
      max(1, than + tho(3)) + bam(q >> 1, hat, 74),
    ];
    const canh = [-0.4, 0.1, 0.52].map((c, i) => (c + (bam(floor(q / 17), hat, 75 + i) - 0.5) * 0.28) * (than / r)); // prettier-ignore
    for (let p = -a; p <= b; p++) {
      const u = p / r;
      const phien = canh.filter((c) => u > c).length;
      const l = o(phien, q);
      const [duoi, tren] = [q - PHIEN[phien][l], PHIEN[phien][l + 1] - q];
      let m = [3.6, 2.8, 1.7, 0.8][phien] + (bam(l, hat * 5 + phien, 78) - 0.5) * 0.9 + (bam(round(p + 60) >> 1, q >> 2, hat) - 0.5) * 0.8; // prettier-ignore
      if (canh.some((c) => abs(u - c) * r < 0.55)) m -= 0.8;
      if (duoi < 1) m -= 1.4;
      if (tren <= 2) m += 1.1;
      if (q > cao - 2) m = 4.4;
      t.px(round(cx + p), round(y - q), chon(DA, m - max(0, 0.16 - k) * 5));
    }
  }
}
/** Dây leo rủ từ (x, y) dài `d`, chỉ mọc trên đá. */
const dayLeo = (t, x, y, d) => {
  for (let k = 0; k < d; k++) {
    const [p, q] = [x + round(sin(k * 0.5)), y + k];
    if (!t.dac(p, q)) continue;
    t.px(p, q, LA[k % 3 ? 2 : 3]);
    if (k % 3 === 0) t.px(p + (k % 2 ? 1 : -1), q, LA[4]);
  }
};
/** Đá lở quanh chân. */
const daLo = (t, ds, y) => {
  for (const [x, r] of ds) t.khoi([[x - r * 0.3, y + 0.6 - r, r, x + r * 0.3, y + 0.6 - r, r * 0.9]], da, { day: 3 }); // prettier-ignore
};

/** Một thanh kiếm cắm đất: gốc (x, y), nghiêng `g` rad, lưỡi lộ `dai`; `gay` = mất chuôi, đầu gãy răng cưa. */
function kiem(t, x, y, g, dai, { gay = false, ban = 2.4, ri = 0.2, dai2 = false } = {}) {
  const [c, s] = [cos(g), sin(g)];
  const X = (a, b) => x + s * a + c * b;
  const Y = (a, b) => y - c * a + s * b;
  const mep = gay ? [[dai - 2, -ban], [dai + 3, -ban * 0.2], [dai - 1, ban * 0.3], [dai + 1, ban]] : [[dai, -ban], [dai, ban]]; // prettier-ignore
  const luoi = [[-2, -ban], ...mep, [-2, ban]].map(([a, b]) => [X(a, b), Y(a, b)]);
  t.da(luoi, (p, q) => {
    const b = (p - x) * c + (q - y) * s;
    if (bam(p >> 1, q >> 1, 41) < ri) return RI[b < 0 ? 1 : 0];
    return abs(b) < 0.6 ? SAT[1] : b < 0 ? SAT[4] : SAT[2];
  });
  if (gay) return;
  // chắn tay, chuôi quấn vải, đốc
  const r = ban * 2.3;
  t.khoi([[X(dai, -r), Y(dai, -r), 1.5, X(dai, r), Y(dai, r), 1.5]], (_p, _q, v) => chon(DONG, 0.3 + v * 3), { day: 2 }); // prettier-ignore
  t.khoi([[X(dai + 1, 0), Y(dai + 1, 0), 1.3, X(dai + 9, 0), Y(dai + 9, 0), 1.3]], (_p, q, v) => (q % 3 === 0 ? GO[0] : chon(GO, 1 + v * 3)), { day: 2 }); // prettier-ignore
  t.khoi([[X(dai + 10, 0), Y(dai + 10, 0), 2]], (_p, _q, v) => chon(DONG, 0.5 + v * 3), { day: 2 });
  if (dai2) {
    const [a, b] = [X(dai + 8, 0), Y(dai + 8, 0)];
    t.khoi([[a, b, 1.3, a + 6, b + 3, 1.5], [a + 6, b + 3, 1.5, a + 9, b + 9, 1.2], [a, b, 1.2, a + 2, b + 8, 1.2]], (_p, _q, v) => chon(VAI, 0.6 + v * 3), { day: 2 }); // prettier-ignore
  }
}

// ------------------------------------------------------------------ BÃI KIẾM GÃY
/** Kiếm cắm đất: 1 = còn nguyên, buộc dải vải; 2 = lưỡi gãy; 3 = hai thanh bắt chéo; 4 = đại đao rỉ. */
export function kiemCam(hat = 1) {
  const t = to(34, 46);
  const y = t.h - 5;
  if (hat === 1) kiem(t, 15, y, 0.16, 24, { dai2: true });
  else if (hat === 2) {
    kiem(t, 14, y, -0.22, 20, { gay: true, ban: 2.8 });
    t.da([[20, y + 1], [31, y - 3], [32, y - 1], [22, y + 3]], (p, q) => (bam(p >> 1, q, 5) < 0.3 ? RI[1] : SAT[3])); // prettier-ignore
  } else if (hat === 3) {
    kiem(t, 22, y, -0.42, 22, { ri: 0.3 });
    kiem(t, 11, y, 0.4, 20, { ban: 2.1 });
  } else {
    kiem(t, 17, y, 0.1, 25, { ban: 4.2, ri: 0.45 });
  }
  goDat(t, 16, y + 1, 9);
  return vien(t, MUC);
}

/** Cự kiếm: thanh kiếm sắt cao gấp ba người cắm giữa bãi, lưỡi nứt, xích đứt, đá nền bật lên quanh chân. */
export function cuKiem() {
  const t = to(74, 138);
  const [x, y] = [37, t.h - 16];
  const LU = 11;
  const [d0, d1] = [44, y]; // đỉnh lưỡi (chỗ chắn tay) và chân
  const lech = (q) => (d1 - q) * 0.06;
  for (let q = d0; q <= d1; q++)
    for (let p = -LU; p <= LU; p++) {
      if (abs(p) > LU - (bam(q >> 2, p < 0 ? 1 : 2, 51) < 0.22 ? 2 : 0)) continue; // mẻ lưỡi
      const u = p / LU;
      let m = u < -0.72 ? 4 : u < -0.16 ? 2.9 : u < 0.16 ? 0.9 : u < 0.72 ? 1.9 : 1.2;
      m += (bam((p + 20) >> 2, q >> 2, 52) - 0.5) * 0.7 - ((q - d0) / (d1 - d0)) * 0.5;
      const ri = bam((p + 20) >> 1, q >> 1, 53) + ((q - d0) / (d1 - d0)) * 0.3 > 1.02;
      t.px(round(x + lech(q) + p), q, ri ? RI[u < 0 ? 1 : 0] : chon(SAT, m));
    }
  // rãnh giữa có vết khắc sóng, còn tàn sáng xanh
  for (let q = d0 + 12; q < d1 - 12; q++) {
    const p = round(x + lech(q) + sin(q * 0.42) * 1.5);
    t.px(p, q, q % 7 < 5 ? 0x6fb6a8 : 0x2f5a5a);
  }
  // vết nứt chéo
  t.net(
    [
      [x - 7, 84],
      [x - 2, 79],
      [x + 2, 83],
      [x + 11, 74],
    ],
    MUC,
  );
  t.net(
    [
      [x - 2, 80],
      [x + 1, 90],
    ],
    MUC,
  );
  // chắn tay hai đầu vểnh, chuôi, đốc vòng
  const [cx, cy] = [x + lech(d0), d0];
  t.khoi([[cx - 21, cy - 5, 2.6, cx - 9, cy, 4.2], [cx - 9, cy, 4.2, cx + 9, cy, 4.2], [cx + 9, cy, 4.2, cx + 21, cy - 5, 2.6]], (_p, _q, s) => chon(DONG, s * 3.4), { day: 4 }); // prettier-ignore
  t.khoi([[cx, cy - 2, 6]], (_p, _q, s) => chon(VAI, 0.4 + s * 3.4), { day: 4 });
  t.khoi([[cx + 0.5, cy - 6, 3.6, cx + 1.8, cy - 28, 3.2]], (p, q, s) => ((q + (p >> 1)) % 6 < 2 ? GO[0] : chon(GO, 0.8 + s * 3.4)), { day: 3 }); // prettier-ignore
  const vong = Array.from({ length: 13 }, (_, k) => [cx + 2.2 + sin((k / 6) * PI) * 5, cy - 35 + cos((k / 6) * PI) * 5]); // prettier-ignore
  t.khoi(vong.slice(1).map((b, i) => [...vong[i], 1.7, ...b, 1.7]), (_p, _q, s) => chon(DONG, 0.2 + s * 3.2), { day: 2 }); // prettier-ignore
  // xích đứt quấn lưỡi
  for (const [x0, y0, x1, y1] of [
    [x - 12, 103, x + 14, 96],
    [x + 14, 96, x + 27, y + 2],
    [x - 12, 103, x - 24, y + 1],
  ]) {
    // prettier-ignore
    const n = round(hypot(x1 - x0, y1 - y0) / 4);
    for (let k = 0; k <= n; k++) {
      const [a, b] = [x0 + ((x1 - x0) * k) / n, y0 + ((y1 - y0) * k) / n + sin((k / n) * PI) * 3];
      t.khoi([[a, b, k % 2 ? 1.5 : 2.2]], (_p, _q, s) => chon(SAT, 0.3 + s * 3), { day: 2 });
    }
  }
  // đất nứt, đá nền bật nghiêng quanh chân
  for (const [a, b, r, g] of [
    [-15, 3, 8, -0.5],
    [15, 3, 8, 0.45],
    [-25, 8, 6, -0.25],
    [25, 8, 6.5, 0.3],
    [-5, 8, 7, -0.12],
    [9, 9, 5.5, 0.15],
  ]) {
    // prettier-ignore
    const Q = (u, v) => [x + a + cos(g) * u - sin(g) * v, y + b + sin(g) * u + cos(g) * v];
    t.da([Q(-r, 2), Q(-r + 1, -2), Q(r - 2, -3), Q(r, 1), Q(r - 1, 3)], (p, q) => chon(DA, 3.2 + (bam(p >> 1, q, 8) - 0.5))); // prettier-ignore
    t.da([Q(-r, 2), Q(r, 1), Q(r - 1, 5), Q(-r + 1, 5)], DA[1]);
  }
  reu(t, 7, 0.12);
  return vien(t, MUC);
}

/** Cờ trận rách: cán tre nghiêng, lá cờ đỏ sẫm te tua. `hat` đổi chiều bay. */
export function coTran(hat = 1) {
  const t = to(44, 62);
  const n = hat % 2 ? 1 : -1;
  const [x, y] = [22 - n * 9, t.h - 5];
  t.khoi([[x, y, 1.6, x + n * 4, 7, 1.3]], go, { day: 2 });
  for (let i = 0; i < 24; i++) {
    const a = x + n * (5 + i);
    const song = sin(i * 0.42) * 2;
    const duoi =
      31 - i * 0.35 + floor(bam(i >> 1, hat, 61) * 9) * (i > 7 ? 1 : 0.3) - (i > 16 ? 6 : 0);
    for (let q = 10; q < duoi; q++) {
      if (bam(i >> 2, q >> 2, 62 + hat) < 0.07 && i > 3) continue; // lỗ thủng
      t.px(a, round(q + song), q < 12 ? VAI[3] : chon(VAI, 2 + cos(i * 0.42) * 1 - (q > duoi - 3 ? 0.8 : 0))); // prettier-ignore
    }
  }
  // vòng gió trên cờ
  t.net(
    [
      [x + n * 11, 24],
      [x + n * 15, 18],
      [x + n * 20, 20],
      [x + n * 19, 25],
      [x + n * 15, 24],
    ],
    DONG[2],
  );
  goDat(t, x, y + 1, 8);
  return vien(t, MUC);
}

/** Mộ kiếm: đá xếp đống, giữa cắm một chuôi kiếm, chén sành đổ. */
export function moKiem() {
  const t = to(44, 50);
  const y = t.h - 5;
  kiem(t, 21, y - 9, 0.06, 15, { dai2: true });
  for (const [a, b, r] of [
    [10, -4, 6],
    [32, -3, 6],
    [16, -11, 5],
    [27, -11, 5.4],
    [21, -4, 7],
  ])
    t.khoi([[a - 1, y + b, r, a + 1, y + b, r]], da, { day: 5 });
  reu(t, 3, 0.4);
  t.khoi([[38, y, 2.6, 40, y + 0.5, 2.2]], (_p, _q, s) => chon(DAT, s * 3), { day: 2 });
  return vien(t, MUC);
}

// ------------------------------------------------------------------ KHE GIÓ HÚ
/** Độ sâu khối chặn của một mảnh vách gió (ô). */
export const SAU_GIO = 3;
/** Vách gió rộng `rong` ô: đá phiến gió mài thành lớp dày mỏng thụt thò, đỉnh chia bậc, khe nứt đứng, hốc hú. Chặn `rong` x 3 ô; `hat` đổi dáng. */
export function vachGio(rong = 3, hat = 1) {
  const w = rong * O;
  const LAN = 3;
  const t = to(w + LAN * 2 + 2, SAU_GIO * O + 18);
  const y = t.h - 3;
  // ranh các lớp đá tính từ chân lên: lớp mỏng 3 điểm tới lớp dày 12 điểm
  const ranh = [0];
  while (ranh.at(-1) < t.h + 20)
    ranh.push(ranh.at(-1) + 3 + floor(bam(ranh.length, 5, 90) ** 1.5 * 10));
  const sapXep = (p) => sin(p * 0.07 + hat * 2) * 3.4 + sin(p * 0.21 + hat) * 1.1;
  // đỉnh: vài khối cao thấp
  const khoi = [];
  for (let a = 0, i = 0; a < t.w; i++) {
    let r = 14 + floor(bam(i, hat, 1) * 12);
    if (t.w - a - r < 12) r = t.w - a; // khối cuối không hẹp như ống khói
    khoi.push([a, a + r, 5 + bam(i, hat, 2) * 9]);
    a += r;
  }
  const nut = khoi.slice(1).map(([a]) => a);
  const dinh = (p) => {
    const mep = max(0, 7 - min(p, t.w - 1 - p)) * 1.6;
    return round(khoi.find(([a, b]) => p >= a && p < b)[2] + mep + abs(sin(p * 0.5)) * 1.4);
  };
  const hoc = nut
    .map((a, i) => [
      a + (bam(i, hat, 3) - 0.5) * 8,
      30 + bam(i, hat, 4) * 14,
      3.4 + bam(i, hat, 5) * 3,
      2.8 + bam(i, hat, 6) * 2.4,
    ])
    .slice(0, hat % 4 === 0 ? 0 : 1); // nhiều nhất một hốc: hai hốc ngang nhau trông như mặt người // prettier-ignore
  for (let p = 1; p < t.w - 1; p++) {
    const d = dinh(p);
    for (let q = d; q <= y - floor(bam(p >> 2, hat, 8) * 3); q++) {
      const c = y - q + sapXep(p) + 8;
      const l = ranh.findIndex((r) => r > c) - 1;
      const [duoi, tren] = [c - ranh[l], ranh[l + 1] - c];
      const an = (ben) => floor(bam(l, hat, ben) * 4.99 + bam(q >> 2, hat, ben + 2) * 1.5);
      if (p < an(9) || p >= t.w - an(10)) continue;
      const mong = ranh[l + 1] - ranh[l] < 6;
      let m = 2.6 - ((q - d) / (y - d)) * 1.2 + (bam(l, hat, 13) - 0.5) * 1.2 - (mong ? 0.7 : 0);
      m += tren <= 1.2 && !mong ? 1.2 : duoi <= 1.3 ? -1.5 : 0;
      m += (bam((p + l * 5) >> 3, l, hat) - 0.5) * 1.1 + (bam(p >> 1, q >> 1, hat) - 0.5) * 0.6;
      const k = nut.find((a) => abs(p - a - sin(q * 0.3 + a) * 1.2) < 1.1);
      if (k !== undefined && q < d + 20 + bam(k, hat, 14) * 26) m = p < k ? 0.9 : 0;
      if (q < d + 4) m = q < d + 1 ? 4.7 : 3.9 - (q - d) * 0.15;
      else if (q === d + 4) m = 0.6;
      t.px(p, q, chon(DA, m));
    }
  }
  for (const [a, b, rx, ry] of hoc)
    for (let q = floor(b - ry - 2); q <= b + ry + 2; q++)
      for (let p = floor(a - rx - 2); p <= a + rx + 2; p++) {
        const k = hypot((p - a) / rx, (q - b) / ry) + (bam(p >> 1, q >> 1, 15) - 0.5) * 0.25;
        if (!t.dac(p, q) || k > 1.35) continue;
        t.px(p, q, k < 1 ? (q > b + ry * 0.4 && k > 0.6 ? DA[1] : MUC) : q > b ? DA[4] : DA[0]);
      }
  for (let k = 0; k <= rong * 2; k++) {
    if (bam(k, hat, 16) < 0.4) continue;
    const r = 2.6 + bam(k, hat, 17) * 3;
    daLo(t, [[min(t.w - r * 1.3 - 2, max(r * 1.3 + 2, k * 8 + bam(k, hat, 18) * 6)), r]], y);
  }
  reu(t, hat, 0.3);
  return vien(t, MUC);
}

/** Đá hú: vòm đá gió khoét thủng hai lỗ, thân nghiêng theo chiều gió, hơi trắng luồn qua. */
export function daHu(hat = 1) {
  const t = to(74, 68);
  const n = hat % 2 ? 1 : -1;
  const X = (a) => 37 + n * a;
  const y = t.h - 5;
  const lop = (p, q, s) => {
    const l = q + sin(p * 0.16) * 2.4;
    return chon(DA, 0.3 + s * 4.1 + (bam(floor(l / 6), 3, 84) - 0.5) * 1.3 - (((l % 6) + 6) % 6 < 1.2 ? 1.4 : 0) + (bam(p >> 1, q >> 1, 3) - 0.5) * 0.7); // prettier-ignore
  };
  const than = [[-20, 7, 9, -23, 28, 7.5], [-23, 28, 7.5, -12, 44, 7], [-12, 44, 7, 8, 50, 7.5], [8, 50, 7.5, 23, 40, 6], [23, 40, 6, 20, 24, 5], [20, 24, 5, 23, 6, 7.5], [-1, 46, 5, 3, 24, 4], [3, 24, 4, 1, 6, 6.5], [-24, 3, 5, 26, 3, 5]]; // prettier-ignore
  t.khoi(than.map(([a, b, r, c, d, r1]) => [X(a), y - b, r, X(c), y - d, r1]), lop, { day: 6, dinh: 1.4 }); // prettier-ignore
  reu(t, hat + 2, 0.45);
  daLo(t, [[X(-32), 3], [X(33), 2.6], [X(13), 3]], y); // prettier-ignore
  const v = vien(t, MUC);
  for (const [b, d, a0] of [[-34, 19, -8], [-29, 24, -4], [-22, 17, 8], [-17, 21, 12]]) // prettier-ignore
    for (let k = -d; k < d; k++) if (bam((k + 40) >> 2, b, 9) < 0.8) t.phu(X(a0 + k), y + b + sin(k * 0.22) * 2, 0xe8f2f2, 0.6 * (1 - abs(k) / d) + 0.1); // prettier-ignore
  return v;
}

/** Cột phong linh: cọc gỗ, xà ngang treo chuông đồng và dải vải, người qua khe nghe chuông mà biết gió. */
export function phongLinh(hat = 1) {
  const t = to(44, 66);
  const n = hat % 2 ? 1 : -1;
  const [x, y] = [22 - n * 9, t.h - 4];
  const X = (a) => x + n * a;
  t.khoi([[x, y, 2.4, x, 9, 2]], go, { day: 3 });
  t.khoi([[X(-7), 15, 1.6, X(24), 12, 1.5]], go, { day: 2 });
  t.net(
    [
      [X(1), 27],
      [X(11), 14],
    ],
    GO[1],
  );
  for (const [a, d, c] of [
    [7, 9, 5],
    [14, 6, 4.4],
    [21, 11, 5],
  ]) {
    const [cx, cy] = [X(a + 1.5), 14 + d];
    t.net(
      [
        [X(a), 14],
        [cx, cy],
      ],
      GO[0],
    );
    t.da([[cx - 1.5, cy], [cx + 1.5, cy], [cx + c * 0.62, cy + c + 1], [cx - c * 0.62, cy + c + 1]], (p) => DONG[p < cx - 0.5 ? 3 : p < cx + 1 ? 2 : 1]); // prettier-ignore
    t.net(
      [
        [cx, cy + c + 2],
        [cx + n * 2, cy + c + 6],
        [cx + n * 5, cy + c + 10],
      ],
      VAI[2],
    );
    t.net(
      [
        [cx + 1, cy + c + 2],
        [cx + n * 2 + 1, cy + c + 6],
      ],
      VAI[1],
    );
  }
  // dải vải buộc đầu cọc bay theo gió
  t.khoi([[x, 10, 1.4, X(-6), 6, 1.5], [X(-6), 6, 1.5, X(-11), 9, 1.2]], (_p, _q, s) => chon(VAI, 0.6 + s * 3), { day: 2 }); // prettier-ignore
  for (const [a, r] of [
    [-5, 4],
    [5, 4.4],
    [0, 3.6],
  ])
    t.khoi([[x + a, y - 1, r]], da, { day: 3 });
  return vien(t, MUC);
}

// ------------------------------------------------------------------ ĐẦM MÃNG
/** Lau sậy ven đầm: cọng cao, bông nâu, gốc chìm trong nước. */
export function lauSay(hat = 1) {
  const t = to(40, 42);
  const y = t.h - 4;
  const N = 15;
  for (let i = 0; i < N; i++) {
    const a = 5 + (i / (N - 1)) * 25;
    const cao = 15 + bam(i, hat, 1) * 17 - abs(a - 17) * 0.35;
    const n = (bam(i, hat, 2) - 0.35) * 9;
    const c = bam(i, hat, 3);
    t.net(
      [
        [a, y],
        [a + n * 0.35, y - cao * 0.6],
        [a + n, y - cao],
      ],
      LA[1 + floor(c * 3.9)],
    );
    if (c > 0.52) t.khoi([[a + n * 0.9, y - cao + 1, 1.3, a + n, y - cao - 4, 1.1]], (_p, _q, s) => chon(RI, 0.4 + s * 2.4), { day: 2 }); // prettier-ignore
    else t.net([[a + n * 0.35, y - cao * 0.6], [a + n * 0.35 + (c < 0.26 ? -5 : 5), y - cao * 0.6 + 2]], LA[3]); // prettier-ignore
  }
  hop(t, 7, y, 28, y + 1, (p) => LA[p % 3 ? 0 : 1]);
  const v = vien(t, MUC);
  for (let p = 2; p < 34; p++) if (bam(p >> 2, hat, 4) < 0.7) t.px(p, y + 3, 0xb9d4dc, 200);
  return v;
}

/** Ổ mãng: vành cành khô và lau bện tròn, lòng trũng, trứng vỏ da loang lổ, một quả đã nở. */
export function oMang() {
  const t = to(78, 48);
  const [cx, cy] = [39, 29];
  const que = (i, truoc) => {
    const a = (i / 54) * PI * 2;
    if (sin(a) > 0.05 !== truoc) return;
    const k = 0.86 + bam(i, 2, 9) * 0.22;
    const [x, y] = [cx + cos(a) * 30 * k, cy + sin(a) * 11 * k];
    const [dx, dy] = [-sin(a) * 8 + (bam(i, 3, 9) - 0.5) * 7, cos(a) * 3 + (bam(i, 4, 9) - 0.5) * 6];
    t.khoi([[x - dx, y - dy, 1.3, x + dx, y + dy, 0.9]], (_p, _q, s) => chon(i % 5 === 0 ? REU : GO, 0.7 + s * 3 + (bam(i, 5, 9) - 0.5) * 1.6), { day: 2 }); // prettier-ignore
  }; // prettier-ignore
  const vanh = (truoc) => {
    const ds = Array.from({ length: 17 }, (_, i) => (i / 16) * PI + (truoc ? 0 : PI));
    const P = (a) => [cx + cos(a) * 29, cy + sin(a) * 10];
    t.khoi(ds.slice(1).map((a, i) => [...P(ds[i]), truoc ? 6 : 4.5, ...P(a), truoc ? 6 : 4.5]), (p, q, s) => chon(GO, s * 3.2 - (bam(p >> 1, q, 8) > 0.55 ? 1 : 0)), { day: 4 }); // prettier-ignore
    for (let i = 0; i < 54; i++) que(i, truoc);
  };
  for (let b = -10; b <= 10; b++) for (let a = -29; a <= 29; a++) if (hypot(a / 29, b / 10) < 1) t.px(cx + a, cy + b, GO[0]); // prettier-ignore
  vanh(false);
  for (const [a, b, r] of [[-13, -7, 5.6], [12, -8, 5.8], [-1, -11, 6.6], [-7, -2, 6.2], [7, -2, 6.4]])
    t.khoi([[cx + a, cy + b - r * 0.5, r * 0.8, cx + a, cy + b + r * 0.2, r]], (p, q, s) => (bam(p >> 1, q >> 1, 31) > 0.82 ? REU[1] : chon(DA_RAN, 0.3 + s * 3.5)), { day: 5 }); // prettier-ignore
  // quả giữa đã nở: vỏ toác răng cưa
  t.da([[cx - 7, cy - 15], [cx - 4, cy - 12], [cx - 1, cy - 16], [cx + 2, cy - 12], [cx + 5, cy - 15], [cx + 5, cy - 20], [cx - 7, cy - 20]], MUC); // prettier-ignore
  for (let p = cx - 9; p <= cx + 7; p++)
    for (let q = cy - 22; q < cy - 16; q++) t.s.set(p, q, 0, 0);
  vanh(true);
  return vien(t, MUC);
}

/** Da rắn lột: ống da khô uốn ba khúc vắt qua đá, hoa văn thoi trên lưng, miệng rách toác. */
export function daLot() {
  const t = to(108, 49);
  const y = t.h - 8;
  const P = (k) => [6 + k * 88, y - 9 - sin(k * PI * 2.6 + 0.2) * 9 * (1 - k * 0.25)];
  daLo(t, [[24, 7], [34, 5], [78, 6]], y); // prettier-ignore
  const K = Array.from({ length: 40 }, (_, i) => i / 39);
  const R = (k) => 1.2 + sin(min(1, k * 1.6) * PI * 0.5) * 5.4;
  const ong = K.slice(1).map((k, i) => [...P(K[i]), R(K[i]), ...P(k), R(k)]);
  t.khoi(ong, (p, q, s) => {
    const k = (p - 6) / 88;
    const v = q - P(k)[1]; // độ lệch khỏi sống lưng
    const thoi = abs(((p + 200) % 9) - 4) + abs(v + 1.5) * 1.1;
    if (thoi < 3.2) return thoi < 1.6 ? 0x6f6a44 : 0x8f8c5c;
    return chon(DA_RAN, 0.5 + s * 3.2 - ((p + (q % 2)) % 3 === 0 ? 0.7 : 0) - (v > R(k) * 0.4 && p % 2 ? 0.6 : 0)); // prettier-ignore
  }, { day: 5 }); // prettier-ignore
  const [mx, my] = P(1);
  t.da([[mx - 3, my - 7], [mx + 6, my - 6], [mx + 3, my - 3], [mx + 9, my - 1], [mx + 4, my + 2], [mx + 7, my + 6], [mx - 3, my + 7]], DA_RAN[1]); // prettier-ignore
  t.da(
    [
      [mx - 3, my - 4],
      [mx + 3, my - 3],
      [mx + 1, my],
      [mx + 2, my + 3],
      [mx - 3, my + 4],
    ],
    MUC,
  );
  return vien(t, MUC);
}

/** Xương mãng: sọ rắn há miệng và hàng xương sườn ngập dần xuống bùn. */
export function xuongMang() {
  const t = to(122, 60);
  const y = t.h - 5;
  // sống lưng nhô lên hụp xuống, sườn hai bên
  const S = (k) => [44 + k * 68, y - 12 - sin(k * PI * 0.95 + 0.25) * 15 + k * 7];
  for (let i = 10; i >= 0; i--) {
    const k = i / 10;
    const [a, b] = S(k);
    const r = (1 - k * 0.55) * 15;
    t.khoi([[a, b, 1.7, a + 5, b + r * 0.45, 1.5], [a + 5, b + r * 0.45, 1.5, a + 2, min(y, b + r * 1.5), 0.9]], xuong, { day: 2 }); // prettier-ignore
    t.khoi([[a, b, 2.9 - k]], xuong, { day: 3 });
    t.da(
      [
        [a - 1.5, b - 2],
        [a + 1.5, b - 2],
        [a + 1, b - 6 + k * 2],
      ],
      XUONG[2],
    );
  }
  // sọ: hàm trên, hàm dưới, răng nanh, hốc mắt
  t.khoi(
    [
      [38, y - 20, 7.5, 24, y - 22, 6],
      [24, y - 22, 6, 9, y - 18, 3.6],
    ],
    xuong,
    { day: 6 },
  );
  t.khoi(
    [
      [38, y - 12, 4, 22, y - 4, 2.8],
      [22, y - 4, 2.8, 10, y - 4, 2],
    ],
    xuong,
    { day: 3 },
  );
  t.da(
    [
      [32, y - 15],
      [13, y - 14],
      [13, y - 8],
      [24, y - 8],
    ],
    MUC,
  );
  for (const [a, d] of [[12, 9], [17, 6], [22, 4]]) t.da([[a - 1.6, y - 16], [a + 1.6, y - 16], [a + 1, y - 16 + d]], XUONG[3]); // prettier-ignore
  for (const [a, d] of [[14, 5], [19, 4]]) t.da([[a - 1.4, y - 5], [a + 1.4, y - 5], [a, y - 5 - d]], XUONG[2]); // prettier-ignore
  t.da(
    [
      [27, y - 25],
      [33, y - 26],
      [34, y - 21],
      [29, y - 20],
    ],
    MUC,
  );
  t.px(30, y - 23, 0x8fd08a);
  t.px(31, y - 23, 0x8fd08a);
  hop(t, 9, y - 20, 10, y - 19, MUC);
  // bùn và rong
  t.khoi([[20, y, 3, 108, y, 3]], (p, q, s) => (bam(p >> 2, q, 12) < 0.25 ? REU[1] : chon(DAT, s * 2.6)), { day: 3 }); // prettier-ignore
  reu(t, 9, 0.22);
  return vien(t, MUC);
}

// ------------------------------------------------------------------ RỪNG TÙNG NGHIÊNG
/** Tùng cổ nghiêng: thân to ngả gần nằm ngang, tán bậc, hai cọc chống buộc vải đỏ. */
export function tungCo() {
  const t = to(138, 117);
  const y = t.h - 10;
  const than = [[28, y, 9], [33, y - 22, 7.5], [46, y - 42, 6.6], [66, y - 54, 5.6], [88, y - 62, 4.4], [108, y - 76, 3]]; // prettier-ignore
  const vo = (p, q, s) => chon(GO, 0.3 + s * 4 - ((p * 2 + q + floor(bam(p >> 2, q >> 2, 5) * 4)) % 7 < 2 ? 1.1 : 0)); // prettier-ignore
  // một tầng tán: cụm lá dẹt, mặt trên sáng, mép dưới răng cưa
  const tan = (x, b, r, c) => {
    for (let p = -r; p <= r; p++) {
      const u = p / r;
      const tren = -c * Math.sqrt(1 - u * u) - sin(p * 0.9 + x) * 1.1;
      const duoi = 3.2 * (1 - u * u) + (bam((p + 60) >> 1, x, 3) < 0.5 ? 2 : 0);
      for (let q = round(tren); q <= duoi; q++) {
        const v = (q - tren) / (duoi - tren);
        const kim = (p * 2 + q * 3 + 300) % 5 === 0;
        t.px(round(x + p), round(b + q), chon(LA, 4.3 - v * 4 - u * 0.6 + (kim ? 0.9 : 0) + (bam((p + 60) >> 1, q + 40, 4) - 0.5))); // prettier-ignore
      }
    }
  };
  tan(52, y - 68, 21, 9);
  // cọc chống
  for (const [a, b] of [
    [70, y - 52],
    [96, y - 64],
  ]) {
    t.khoi([[a + 6, y, 1.9, a, b, 1.7]], go, { day: 2 });
    t.khoi([[a - 8, b + 5, 1.6, a + 8, b + 2, 1.6]], go, { day: 2 });
  }
  t.khoi(
    than.slice(1).map((b, i) => [...than[i], ...b]),
    vo,
    { day: 6 },
  );
  t.khoi([[46, y - 42, 4, 44, y - 60, 2.6], [66, y - 54, 3.4, 74, y - 74, 2], [88, y - 62, 2.6, 104, y - 54, 1.6]], vo, { day: 3 }); // prettier-ignore
  t.khoi(
    [
      [28, y - 2, 5, 12, y, 3],
      [28, y - 2, 5, 44, y, 3.4],
    ],
    vo,
    { day: 4 },
  );
  // dải vải đỏ và túi cầu an quấn thân
  t.khoi([[38, y - 37, 1.9, 50, y - 32, 1.9]], (_p, _q, s) => chon(VAI, 0.8 + s * 3), { day: 2 });
  t.net(
    [
      [48, y - 31],
      [50, y - 22],
      [48, y - 17],
    ],
    VAI[2],
  );
  t.net(
    [
      [46, y - 32],
      [45, y - 24],
    ],
    VAI[1],
  );
  tan(78, y - 82, 23, 10);
  tan(112, y - 82, 21, 9);
  tan(104, y - 57, 15, 6);
  tan(40, y - 76, 14, 6);
  reu(t, 6, 0.06);
  return vien(t, MUC);
}

/** Thân tùng đổ mọc nấm và dương xỉ; một đầu còn bộ rễ. */
export function tungDo(hat = 1) {
  const t = to(82, 40);
  const n = hat % 2 ? 1 : -1;
  const X = (a) => 41 + n * a;
  const y = t.h - 5;
  const vo = (p, q, s) => chon(GO, 0.4 + s * 3.7 - ((q * 2 + floor(sin(p * 0.11) * 3) + 40) % 5 < 1.5 ? 1 : 0)); // prettier-ignore
  for (const [a, b] of [[-38, -20], [-37, -2], [-33, -25], [-39, -11]]) t.khoi([[X(-27), y - 9, 3, X(a), y + b, 1.1]], vo, { day: 2 }); // prettier-ignore
  t.khoi([[X(-27), y - 8, 8.4, X(26), y - 6, 6]], vo, { day: 6 });
  t.khoi([[X(4), y - 12, 2.4, X(11), y - 24, 1.6]], vo, { day: 2 });
  // mặt cắt thấy vòng gỗ
  for (let q = -6; q <= 6; q++)
    for (let p = -3; p <= 3; p++) {
      const k = hypot(p / 3.2, q / 6);
      if (k <= 1)
        t.px(X(29 + p * 1), y - 6 + q, k > 0.82 ? GO[1] : floor(k * 5) % 2 ? GO[3] : GO[4]);
    }
  reu(t, hat, 0.55);
  for (const [a, b, r] of [
    [-12, -15, 3.4],
    [-6, -14, 2.5],
    [15, -11, 3],
  ]) {
    hop(t, round(X(a)) - 1, y + b, round(X(a)), y + b + 3, XUONG[2]);
    t.da([[X(a) - r - 0.5, y + b], [X(a) - r * 0.5, y + b - r], [X(a) + r * 0.5, y + b - r], [X(a) + r + 0.5, y + b]], (p) => VAI[p < X(a) ? 3 : 2]); // prettier-ignore
    t.px(X(a), y + b - 2, XUONG[3]);
  }
  for (const a of [-20, 20])
    for (let k = -3; k <= 3; k++) t.net([[X(a), y + 2], [X(a) + k * 2.6, y - 7 + abs(k) * 1.6]], LA[2 + (abs(k) % 3)]); // prettier-ignore
  return vien(t, MUC);
}

// ------------------------------------------------------------------ HOANG THẠCH LÂM
/** Trụ đá rừng đá: 1 = trụ nhọn, 2 = cụm ba trụ, 3 = trụ cụt đầu bằng có cỏ. */
export function truDa(hat = 1) {
  const t = to([0, 50, 76, 50][hat], [0, 112, 122, 62][hat]);
  const y = t.h - 3;
  if (hat === 1) {
    cotDa(t, 29, y, 9, 62, 5, { ng: 4 });
    cotDa(t, 21, y, 12, 100, 3, { ng: 3, nhon: 0.72 });
    daLo(t, [[7, 4], [42, 5], [34, 3]], y); // prettier-ignore
  } else if (hat === 2) {
    cotDa(t, 52, y, 11, 84, 8, { ng: 5, nhon: 0.75 });
    cotDa(t, 30, y, 14, 112, 11, { ng: -3, nhon: 0.7 });
    cotDa(t, 42, y, 9, 46, 6, { ng: 2, nhon: 0.6 });
    daLo(t, [[11, 5], [66, 5.5], [57, 3.4]], y); // prettier-ignore
  } else {
    cotDa(t, 24, y, 16, 46, 9, { ng: 2, nhon: 0.22 });
    daLo(t, [[6, 3.6], [42, 5]], y); // prettier-ignore
  }
  reu(t, hat * 2 + 1, 0.55);
  for (const [a, b, d] of [[], [[18, 34, 26], [30, 60, 20]], [[28, 30, 30], [52, 56, 22], [41, 84, 16]], [[16, 20, 24], [30, 22, 16]]][hat]) dayLeo(t, a, b, d); // prettier-ignore
  return vien(t, MUC);
}

/** Đá chồng: năm tảng xếp chênh vênh, tảng trên khắc vòng xoáy cổ. */
export function daChong() {
  const t = to(48, 76);
  const y = t.h - 4;
  for (const [x, b, rx, r] of [[24, -7, 9, 8], [22, -22, 6, 7.4], [26, -35, 8, 6.4], [23, -47, 3, 6], [25, -58, 3, 4.6]])
    t.khoi([[x - rx, y + b, r, x + rx, y + b, r]], da, { day: 6 }); // prettier-ignore
  let truoc = null;
  for (let k = 0; k < 26; k++) {
    const a = k * 0.55;
    const d = [22 + cos(a) * k * 0.24, y - 22 + sin(a) * k * 0.2];
    if (truoc) t.net([truoc, d], DA[0]);
    truoc = d;
  }
  reu(t, 4, 0.4);
  return vien(t, MUC);
}

/** Cửa đá: hai trụ nghiêng đội một tảng ngang, lòng đi được 3 ô. */
export function cuaDa() {
  const t = to(136, 100);
  const [cx, y] = [68, t.h - 3];
  cotDa(t, cx - 48, y, 13, 72, 4, { ng: 9, nhon: 0.3 });
  cotDa(t, cx + 46, y, 12.5, 66, 7, { ng: -8, nhon: 0.3 });
  // tảng đội trên đầu: phiến dày lệch một bên, mặt trên sáng
  const tren = [[16, 27], [25, 16], [52, 9], [82, 7], [108, 15], [120, 26], [114, 35], [88, 36], [66, 32], [45, 37], [22, 37]]; // prettier-ignore
  t.da(tren, (p, q) => {
    const mep = 15 + abs(p - 68) * 0.14 + sin(p * 0.3) * 1.4;
    const phien = bam(floor((p + q * 0.3) / 13), 2, 80);
    return chon(DA, q < mep ? 4.1 - (bam(p >> 1, q, 81) > 0.7 ? 0.9 : 0) : 2.9 - p * 0.014 + (phien - 0.5) * 1.5 - (q - mep) * 0.05 - (floor(p + q * 0.3) % 13 === 0 ? 1.4 : 0) - (q > 31 ? 0.9 : 0)); // prettier-ignore
  });
  daLo(t, [[6, 3], [37, 3], [102, 2.6], [127, 4]], y); // prettier-ignore
  reu(t, 8, 0.55);
  for (const [a, b, d] of [[30, 30, 26], [48, 30, 9], [88, 28, 10], [109, 30, 30]]) dayLeo(t, a, b, d); // prettier-ignore
  for (const [a, d] of [[59, 13], [75, 9], [80, 15]]) for (let k = 0; k < d; k++) t.px(a + round(sin(k * 0.6)), 34 + k, LA[k % 3 ? 2 : 4]); // prettier-ignore
  return vien(t, MUC);
}
