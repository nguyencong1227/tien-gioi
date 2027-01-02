// Đồ và mốc cảnh của Hắc Phong Cốc mở rộng (QUYET_DINH_M3 mục 131, 134; thẻ KC-58): mỗi khu mới một nhóm để nhìn là biết đang ở đâu.
// Cùng quy ước với `do-mieu.mjs`, `do-giao.mjs`: nửa cỡ, một ô = 16 điểm, chân hình là GIỮA CẠNH ĐÁY. Bản mẫu, chưa vào game.
import { bam } from "../canh-quan/net.mjs";
import { MUC, to } from "../ky-canh/do-tran.mjs";
import { hop, vien } from "../ky-canh/net-chung.mjs";
import { chon, O } from "./nha-vung.mjs";
import {
  DA,
  REU,
  SAT,
  RI,
  GO,
  VAI,
  DAT,
  DONG,
  LA,
  DA_RAN,
  XUONG,
  go,
  xuong,
  da,
  reu,
  goDat,
  cotDa,
  dayLeo,
  daLo,
  vui,
} from "./net-canh.mjs";

const { abs, cos, floor, hypot, max, min, PI, round, sin } = Math;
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

/** Sườn khe: rộng 8 ô, dựng từ bản đồ độ cao rồi cắt thành các khúc 8 ô (1 đầu bắc, 2 giữa, 3 đầu nam có vách cao, 4 giữa dáng khác). Khúc giữa lặp lại được vì hoa văn tuần hoàn theo đúng bề dài khúc. */
export const KHUC_KHE = 8;
const caSuon = (khac = false) => {
  const L = KHUC_KHE * O;
  const t = to(L + 14, L * 3 + 6);
  const y = t.h - 3;
  const CAO = 46; // đỉnh cao gần ba ô
  const TAU = (PI * 2) / L;
  const song = (q, n, pha) => sin(q * TAU * n + pha);
  // ba bậc đá: mỗi bậc một đường mép trái, phải uốn theo chiều dọc; hai đầu bo tròn
  const bac = [
    { z: 20, mep: 4, lan: [5, 2.4] },
    { z: 34, mep: 17, lan: [6, 3] },
    { z: CAO, mep: 32, lan: [6, 3] },
  ];
  // tầng đỉnh ngắt thành mỏm: khúc nào cũng có hai khe lõm [tâm theo chiều dọc, nửa bề dài]
  const lom = khac ? [[30, 9], [87, 30]] : [[30, 9], [92, 13]]; // prettier-ignore
  // dáng khác: mép phình và thắt ở lòng khúc giữa, tắt dần về hai đầu để vẫn nối khít
  const phinh = (q) => {
    const k = (q - (L + 6 + CAO + 4)) / (L - CAO - 6);
    return khac && k > 0 && k < 1 ? sin(k * PI) ** 2 : 0;
  };
  const dau = CAO + 4; // mép bắc của chân, chừa chỗ cho đỉnh nhô lên
  const caoO = (p, q) => {
    let z = 0;
    for (const [i, b] of bac.entries()) {
      const rang = (bam(((q + L * 8) % L) >> 2, i, 31) - 0.5) * 2.4;
      const tr =
        5 +
        b.mep +
        b.lan[0] * song(q, 1, i * 2) +
        b.lan[1] * song(q, 3, i * 3 + 1) +
        rang +
        phinh(q) * (i * 8 - 5);
      const ph = t.w - 6 - b.mep - b.lan[0] * song(q, 1, i * 2.6 + 1) - b.lan[1] * song(q, 2, i * 1.7) - rang - phinh(q) * (10 - i * 9); // prettier-ignore
      const r = 24 - i * 3;
      const bo = (k) => (k < r ? r - Math.sqrt(max(0, r * r - (r - k) ** 2)) : 0);
      const [bac0, nam] = [q - dau - b.mep * 0.8 - 3 * sin(p * 0.12), y - b.mep * 0.3 - 2.5 - 2.5 * sin(p * 0.1 + i * 2) - q]; // prettier-ignore
      const g = (((q + sin(p * 0.13) * 6) % L) + L) % L;
      if (i === 2 && lom.some(([c, d]) => abs(g - c) < d)) continue;
      if (bac0 < 0 || nam < 0) continue;
      const o = max(bo(bac0), bo(nam) * 0.5);
      if (p >= tr + o && p <= ph - o) z = b.z;
    }
    return z;
  };
  // tấm đá nứt: điểm gieo trên lưới 26 điểm, tuần hoàn theo chiều dọc
  const G = L / 5;
  const tam = (p, q) => {
    let [a, b, ma] = [1e9, 1e9, 0];
    const [u, w] = [floor(p / G), floor(q / G)];
    for (let j = w - 1; j <= w + 1; j++)
      for (let i = u - 1; i <= u + 1; i++) {
        const m = ((j % 5) + 5) % 5;
        const d = hypot((i + bam(i, m, 32)) * G - p, ((j + bam(i, m, 33)) * G - q) * 1.4);
        if (d < a) [a, b, ma] = [d, a, bam(i, m, 34)];
        else if (d < b) b = d;
      }
    return [b - a, ma];
  };
  const vong = (q) => ((q % L) + L) % L;
  for (let p = 1; p < t.w - 1; p++)
    for (let q = 0; q <= y; q++) {
      const z = caoO(p, q);
      if (!z) continue;
      const g = vong(q);
      const [nut, ma] = tam(p, g);
      let m =
        2.2 +
        (z / CAO) * 1.1 +
        (ma - 0.5) * 0.45 +
        (bam(p >> 1, g >> 1, 35) - 0.5) * 0.45 +
        sin(p * 0.05 + song(q, 2, 1)) * 0.35;
      if (nut < 1.3 && bam(p >> 3, g >> 3, 42) < 0.62) m -= 1.2;
      else if (nut > 1.3 && nut < 2.6 && bam(p >> 3, g >> 3, 42) < 0.5) m += 0.5;
      // mép tây, bắc đón sáng; mép đông khuất
      if (caoO(p - 1, q) < z || caoO(p, q - 1) < z) m = 4.3;
      else if (caoO(p + 2, q) < z) m = 1.3;
      else if (caoO(p - 3, q) > z) m -= 1.1; // bóng của bậc trên đổ sang đông
      t.px(p, q - z, chon(DA, m));
      const duoi = caoO(p, q + 1);
      // mặt đứng quay về nam: lớp đá gió mài, gờ trên sáng
      for (let k = 0; k < z - duoi; k++) {
        const c = z - k + sin(p * 0.08 + 1) * 2.6;
        const l = floor(c / 6);
        let n =
          2.3 -
          k * 0.018 +
          (bam(l, p >> 4, 36) - 0.5) * 1.3 +
          (bam(p >> 1, k >> 1, 37) - 0.5) * 0.5;
        if (c - l * 6 < 1.1) n -= 1.1;
        if (bam(p >> 1, 5, 38) < 0.07 && k > 2) n -= 1.2;
        t.px(p, q - z + k + 1, chon(DA, k < 2 ? 4.5 - k : n));
      }
    }
  for (let k = 0; k < 15; k++) {
    if (bam(k, 3, 39) < 0.3) continue;
    const r = 2.6 + bam(k, 3, 40) * 3;
    daLo(t, [[min(t.w - r * 1.3 - 12, max(r * 1.3 + 10, k * 9 + bam(k, 3, 41) * 6)), r]], y);
  }
  // cỏ bám mặt bậc, tuần hoàn như hoa văn đá
  for (let k = 0; k < 3; k++)
    for (let i = 0; i < 13; i++) {
      const [p, q] = [floor(bam(i, 1, 43) * (t.w - 24)) + 12, floor(bam(i, 2, 43) * L) + k * L];
      for (let e = -4; e <= 4; e++) {
        const cao = floor(bam(e + 9, i, 44) * 4) + (abs(e) < 3 ? 1 : 0);
        for (let j = 0; j < cao; j++) if (t.dac(p + e, q - j) && t.dac(p + e, q + 2)) t.px(p + e, q - j, REU[j === cao - 1 ? 2 : 1]); // prettier-ignore
      }
    }
  return vien(t, MUC);
};
const suonDa = {};
export function vachKhe(so = 1) {
  const suon = (suonDa[so === 4] ??= caSuon(so === 4));
  const khuc = so === 4 ? 2 : so;
  const L = KHUC_KHE * O;
  const cuoi = suon.h - (3 - khuc) * L;
  const dau = khuc === 1 ? 0 : cuoi - L;
  const t = to(suon.w, cuoi - dau);
  for (let q = dau; q < cuoi; q++)
    for (let p = 0; p < t.w; p++) if (suon.dac(p, q)) t.px(p, q - dau, suon.mau(p, q));
  return t;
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
  const R = (k) => 1.2 + sin(min(1, k * 1.6) * PI * 0.5) * 5.4 - max(0, k - 0.64) * 11; // mỏng dần về chỗ rách
  const ong = K.slice(1).map((k, i) => [...P(K[i]), R(K[i]), ...P(k), R(k)]);
  t.khoi(ong, (p, q, s) => {
    const k = (p - 6) / 88;
    const v = q - P(k)[1]; // độ lệch khỏi sống lưng
    const thoi = abs(((p + 200) % 9) - 4) + abs(v + 1.5) * 1.1;
    if (thoi < 3.2) return thoi < 1.6 ? 0x6f6a44 : 0x8f8c5c;
    return chon(DA_RAN, 0.5 + s * 3.2 - ((p + (q % 2)) % 3 === 0 ? 0.7 : 0) - (v > R(k) * 0.4 && p % 2 ? 0.6 : 0)); // prettier-ignore
  }, { day: 5 }); // prettier-ignore
  // đầu rách mỏng dính, tưa hai sợi lệch nhau
  const [mx, my] = P(1);
  t.da([[mx - 3, my - 3], [mx + 5, my - 5], [mx + 1, my - 1], [mx + 9, my + 1], [mx, my + 2], [mx - 3, my + 3]], (p) => DA_RAN[p % 3 ? 2 : 1]); // prettier-ignore
  // vết rách dọc sống lưng: lộ lòng rỗng, mép da trắng quăn
  for (let k = 0.34; k < 0.62; k += 0.004) {
    const [x, b] = P(k);
    const h = sin(((k - 0.34) / 0.28) * PI) * 2.6 + bam(floor(x / 2), 3, 9) * 0.8;
    for (let q = -h; q <= h * 0.6; q++) t.px(x, b - 1.5 + q, MUC);
    t.px(x, b - 2.5 - h, DA_RAN[3]);
    t.px(x, b - 0.5 + h * 0.6, DA_RAN[floor(x) % 3 ? 3 : 2]);
  }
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
  vui(t, 8, 116, y, 6, DAT, 2);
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
    [72, y - 56],
    [98, y - 69],
  ]) {
    t.khoi([[a + 5, y, 2.3, a, b, 2]], go, { day: 2 });
    vui(t, a, a + 5, y, 5, DAT, 2);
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
