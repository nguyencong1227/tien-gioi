// Đồ và mốc cảnh của Âm Sương Trạch mở rộng (QUYET_DINH_M3 mục 131, 134; thẻ KC-59): mỗi khu mới một nhóm để nhìn là biết đang ở đâu.
// Cùng quy ước với `do-hac-phong.mjs`: nửa cỡ, một ô = 16 điểm, chân hình là GIỮA CẠNH ĐÁY. Bản mẫu, chưa vào game.
import { bam } from "../canh-quan/net.mjs";
import { MUC, to } from "../ky-canh/do-tran.mjs";
import { hop, vien } from "../ky-canh/net-chung.mjs";
import { DA, DAT, DONG, GO, LA, RI, SAT, VAI, XUONG, da, daLo, dayLeo, go, goDat, reu } from "./net-canh.mjs"; // prettier-ignore
import { chon, O } from "./nha-vung.mjs";

const { abs, ceil, cos, floor, hypot, max, min, PI, round, sin } = Math;
const NUOC = [0x2f5a70, 0x42788e, 0x68a0b0, 0x9cc8d0, 0xd2eaec, 0xf6fcfa];
/** Gỗ ngâm nước mặn: bạc và xanh hơn gỗ rừng. */
const GO_BAC = [0x2a2a2c, 0x47474a, 0x696864, 0x8f8c82, 0xb6b2a2];
const LUOI = [0x6a7468, 0x98a290];
const TRANH = [0x3c3626, 0x5e5538, 0x85794e, 0xaa9c68];
const SO = [0x8a6a5c, 0xb8937c, 0xdcbfa4, 0xf5e6d0];
const SAN_HO = [0x7a3444, 0xb25462, 0xdc8482, 0xf4b8a8];
const SUONG = 0xdcecec;

const bac = (p, q, s) => chon(GO_BAC, 0.3 + s * 3.8 - (bam(p >> 2, q >> 1, 4) > 0.78 ? 0.9 : 0));
/** Xương già phủ rêu muối. */
const xuong = (p, q, s) => chon(XUONG, 0.2 + s * 3.5 - (bam(p >> 1, q >> 2, 6) > 0.86 ? 1 : 0));
/** Ống cong qua các điểm `ds` = [x, y, r]. */
const ong = (t, ds, mau, day = 4) => t.khoi(ds.slice(1).map((b, i) => [...ds[i], ...b]), mau, { day }); // prettier-ignore
/** Bọt nước loang quanh chân, vẽ sau viền. */
const bot = (t, x0, x1, y, hat) => {
  for (let p = x0; p <= x1; p++) {
    if (bam(p >> 2, hat, 4) < 0.7) t.phu(p, y + (bam(p >> 3, hat, 5) < 0.5 ? 0 : 1), NUOC[4], 0.8);
    if (bam(p >> 2, hat, 6) < 0.35) t.phu(p, y - 2, NUOC[3], 0.6);
  }
};
/** Dải sương mỏng vắt ngang, vẽ sau viền. */
const suong = (t, x, y, d, dam = 0.45) => {
  for (let k = -d; k <= d; k++)
    for (let b = 0; b < 3; b++)
      t.phu(
        x + k,
        y + b + sin(k * 0.13) * 2,
        SUONG,
        dam * (1 - (k / d) ** 2) * (b === 1 ? 1 : 0.5),
      );
};

/** Ụ cát / đất vùi chân từ `x0` tới `x1`: lưng nhấp nhô, hai đầu thoai thoải, cao nhất `cao` điểm trên mặt `y`. */
const vui = (t, x0, x1, y, cao, R, hat) => {
  for (let p = x0; p <= x1; p++) {
    const mep = min(1, (p - x0) / 9, (x1 - p) / 9) ** 0.7;
    const h =
      mep * cao * (0.62 + 0.38 * sin(p * 0.17 + hat) * cos(p * 0.071 + hat * 2)) +
      bam(p >> 1, hat, 81);
    const d = mep * 1.8 + (bam(p >> 2, hat, 82) < 0.5 ? 0.6 : 0);
    for (let q = round(y - h); q <= y + d; q++) {
      const v = q - (y - h);
      t.px(p, q, chon(R, v < 1.2 ? 2.4 : v < 3 ? 1.6 - bam(p >> 1, q, 83) * 0.7 : 0.7 + bam(p >> 1, q >> 1, 84) * 0.7)); // prettier-ignore
    }
  }
};
const CAT = [0x8a7c5a, 0xaa9c76, 0xc8bc94];

// ------------------------------------------------------------------ GHỀNH SƯƠNG
/** Độ sâu khối chặn của vách thác (ô). */
export const SAU_THAC = 3;
/** Thác hai bậc đổ giữa vách đá rêu: rộng 7 ô, lòng nước 2 ô; chân là bọt trắng nối vào ô nước phía dưới. */
export function thac() {
  const t = to(7 * O + 8, 126);
  const [cx, y] = [t.w / 2, t.h - 4];
  // vách: các khối đá tảng chồng lệch, cao dần về giữa, chừa lòng thác
  const KHOI = [
    [cx - 24, 40, 15, 24], [cx + 25, 37, 15, 24], [cx - 40, 58, 13, 20], [cx + 41, 55, 13, 21], [cx, 32, 16, 14],
    [cx - 27, 72, 14, 20], [cx + 28, 70, 14, 20], [cx - 45, 90, 11, 17], [cx + 46, 88, 11, 18], [cx - 29, 100, 13, 14], [cx + 30, 100, 13, 14], [cx, 76, 18, 16],
  ]; // prettier-ignore
  for (const [i, [a, b, rx, ry]] of KHOI.entries()) {
    const goc = Array.from({ length: 9 }, (_, k) => {
      const g = (k / 9) * PI * 2 + 0.3;
      const r = 0.86 + bam(k, i, 21) * 0.3;
      return [a + Math.sign(cos(g)) * abs(cos(g)) ** 0.7 * rx * r, b + Math.sign(sin(g)) * abs(sin(g)) ** 0.7 * ry * r]; // prettier-ignore
    });
    const n1 = (bam(i, 1, 22) - 0.3) * rx * 0.5;
    t.da(goc, (p, q) => {
      const u = (p - a - n1) / rx;
      const v = (q - b) / ry;
      const nut = abs(u - sin(q * 0.16 + i) * 0.09) * rx < 0.7;
      const mat = v < -0.62 + sin(p * 0.35 + i) * 0.08 ? 4.2 : u < -0.02 ? 2.8 : 1.6;
      return chon(DA, mat - max(0, v) * 0.9 - (nut && v > -0.62 ? 1.1 : 0) + (bam(p >> 1, q >> 1, i) - 0.5) * 0.9 - (bam(p >> 3, q >> 2, i + 9) > 0.8 ? 0.7 : 0)); // prettier-ignore
    });
    t.net([...goc.slice(0, 5)], DA[0]); // cạnh dưới tối: tách khối nọ với khối kia
  }
  reu(t, 5, 0.62);
  // nước: bậc trên hẹp, bậc dưới loe; sợi trắng dọc, mép gờ sáng
  const doan = [
    [24, 70, 11, 12, 0],
    [70, y - 3, 15, 17, 1],
  ];
  for (const [q0, q1, r0, r1, k] of doan)
    for (let q = q0; q <= q1; q++) {
      const v = (q - q0) / (q1 - q0);
      const r = r0 + (r1 - r0) * v;
      for (let p = -ceil(r); p <= ceil(r); p++) {
        if (abs(p) > r - bam(q >> 2, p < 0 ? 1 : 2, k) * 2) continue;
        const soi = bam(p + 40, floor((q + bam(p + 40, 3, k) * 30) / 13), 31 + k);
        let m = 1.3 + soi * 2.6 + v * 0.7 - (abs(p) > r - 3 ? 1 : 0);
        if (q < q0 + 3) m = 4.6;
        else if (q > q1 - 9 + bam(p >> 1, k, 7) * 7) m = 4.3 + bam(p, q, 8) * 1.2;
        t.px(round(cx + p), q, chon(NUOC, m));
      }
    }
  // đá nhô chẻ dòng ở bậc giữa
  t.khoi([[cx - 5, 72, 4, cx - 1, 73, 3.4]], da, { day: 3 });
  t.khoi([[cx + 10, 71, 3]], da, { day: 3 });
  // vũng bọt và đá chân thác
  for (const [a, r] of [[-44, 6], [-31, 7], [31, 7], [45, 5.5], [-21, 4.4], [22, 4.6]]) t.khoi([[cx + a - 1, y - r + 1, r, cx + a + 2, y - r + 1, r]], da, { day: 5 }); // prettier-ignore
  for (let i = 0; i < 9; i++) t.khoi([[cx - 15 + i * 3.8, y - 3 - bam(i, 2, 33) * 4, 2.6 + bam(i, 1, 33) * 1.8]], (_p, _q, s) => chon(NUOC, 2.9 + s * 2.6), { day: 3 }); // prettier-ignore
  for (const [a, b, d] of [[18, 50, 22], [cx + 19, 34, 24], [cx - 20, 60, 20], [cx + 36, 68, 20]]) dayLeo(t, round(a), b, d); // prettier-ignore
  const v = vien(t, MUC);
  suong(t, cx, y - 14, 42, 0.5);
  suong(t, cx - 12, y - 24, 26, 0.35);
  suong(t, cx + 16, 62, 24, 0.3);
  return v;
}

/** Đá ghềnh giữa dòng: tảng bị nước mài, mặt ướt bóng, rêu trên đầu, bọt quanh chân. */
export function daGhenh(hat = 1) {
  const t = to([0, 46, 60, 36][hat], [0, 34, 44, 26][hat]);
  const y = t.h - 6;
  const DS = [[], [[16, 10, 10], [31, 7, 7]], [[20, 15, 13], [39, 10, 10], [49, 5, 5]], [[13, 7, 8], [24, 5, 5]]][hat]; // prettier-ignore
  for (const [a, b, r] of DS) {
    t.khoi([[a - 2, y - b, r * 0.72, a + 2, y - r * 0.4, r]], (p, q, s) => {
      if (q > y + 2) return null; // mặt nước cắt ngang
      const uot = q > y - 5;
      return chon(DA, 0.2 + s * 4.7 + (bam(p >> 1, q >> 1, 3) - 0.5) * 0.9 - (uot ? 1 : 0) - (abs(((p * 2 + q * 5 + 90) % 37) - 2) < 1 ? 1 : 0)); // prettier-ignore
    }, { day: 7 }); // prettier-ignore
  }
  hop(t, 7, y, t.w - 9, y + 1, DA[0]);
  reu(t, hat, 0.6);
  const v = vien(t, MUC);
  bot(t, 1, t.w - 2, y + 3, hat);
  return v;
}

/** Đèn đá dẫn đường trong sương: trụ đá, lồng đá mái cong, lửa xanh nhạt toả quầng. */
export function denSuong(hat = 1) {
  const t = to(34, 56);
  const [x, y] = [16, t.h - 4];
  const ng = hat % 2 ? 0 : 2.5; // dáng hai nghiêng, mái mẻ
  const X = (q) => x + ((y - q) / 46) * ng;
  hop(t, x - 8, y - 4, x + 8, y, (p, q) => DA[q === y - 4 ? 4 : p < x ? 3 : 2]);
  hop(t, x - 6, y - 7, x + 6, y - 5, (p, q) => DA[q === y - 7 ? 4 : p < x ? 3 : 1]);
  for (let q = y - 24; q < y - 7; q++) for (let p = -3; p <= 3; p++) t.px(X(q) + p, q, chon(DA, 3.4 - (p + 3) * 0.42 - (bam(p, q >> 2, 3) > 0.8 ? 1 : 0))); // prettier-ignore
  const c = X(y - 30);
  hop(
    t,
    round(c) - 8,
    y - 26,
    round(c) + 8,
    y - 24,
    (p, q) => DA[q === y - 26 ? 4 : p < c ? 3 : 1],
  );
  for (let q = y - 37; q < y - 26; q++) for (let p = -6; p <= 6; p++) {
    const cot = abs(p) > 4;
    const s = 1 - hypot(p / 4.6, (q - y + 31) / 6);
    t.px(c + p, q, cot ? DA[p < 0 ? 3 : 1] : s > 0.62 ? 0xf8fff0 : s > 0.3 ? 0xbdf0d8 : 0x62b0a4);
  } // prettier-ignore
  for (let q = 0; q < 8; q++) {
    const r = 3 + q * 1.15 + (q === 7 ? 1.4 : 0);
    for (let p = -floor(r); p <= r; p++) if (!(ng && p > 6 && q > 4)) t.px(c + p, y - 45 + q, chon(DA, q === 7 ? 1 : 3.8 - (p / r + 1) * 0.9 - (p % 4 === 0 ? 0.8 : 0))); // prettier-ignore
  }
  t.khoi([[c, y - 47, 2.4]], da, { day: 2 });
  reu(t, hat + 3, 0.5);
  daLo(t, [[x - 10, 3], [x + 11, 2.6]], y); // prettier-ignore
  const v = vien(t, MUC);
  for (let b = -9; b <= 9; b++) for (let a = -13; a <= 13; a++) {
    const k = hypot(a / 13, b / 9);
    if (k < 1 && !t.dac(round(c + a), y - 31 + b)) t.phu(c + a, y - 31 + b, 0xbdf0d8, (1 - k) * 0.5);
  } // prettier-ignore
  return v;
}

// ------------------------------------------------------------------ RỪNG ĐƯỚC NGẬP
/** Một rễ chống: vòng cung từ thân ra rồi cắm thẳng xuống nước. */
const re = (t, x0, y0, x1, y1, r, mau = go) => {
  const ds = Array.from({ length: 6 }, (_, i) => {
    const k = i / 5;
    return [x0 + (x1 - x0) * sin((k * PI) / 2), y0 + (y1 - y0) * (1 - cos((k * PI) / 2)), r * (1 - k * 0.4)]; // prettier-ignore
  });
  ong(t, ds, mau, 3);
};
/** Đước tổ: bộ rễ cao hơn đầu người dựng thành vòm, tán dẹt rộng, dây rủ treo bùa vải và đèn vỏ ốc. */
export function duocTo() {
  const t = to(150, 136);
  const [x, y] = [74, t.h - 7];
  const TAN = [0x17302e, 0x22483e, 0x35664e, 0x548760, 0x80ab70, 0xb2cc8a];
  // tán sau
  t.tan([[x - 34, 42, 26, 15], [x + 36, 40, 27, 15], [x, 26, 34, 17]], TAN, { hat: 3, la: 3, sangThem: -0.14 }); // prettier-ignore
  // rễ sau tối hơn
  const sau = (p, q, s) => chon(GO, s * 2.6);
  for (const a of [-40, -24, 25, 41]) re(t, x + a * 0.15, y - 50, x + a, y - 5, 2.6, sau);
  const vo = (p, q, s) => chon(GO, 0.4 + s * 3.9 - ((p * 3 + floor(q / 3) + floor(sin(q * 0.2) * 2) + 90) % 8 < 2 ? 1 : 0)); // prettier-ignore
  ong(t, [[x + 2, y - 44, 9], [x - 2, y - 62, 7.6], [x + 3, y - 86, 6.4]], vo, 6); // prettier-ignore
  ong(t, [[x - 1, y - 66, 5], [x - 20, y - 80, 3.6], [x - 36, y - 88, 2.4]], vo, 4); // prettier-ignore
  ong(t, [[x + 2, y - 72, 4.6], [x + 22, y - 84, 3.4], [x + 40, y - 90, 2.2]], vo, 4); // prettier-ignore
  for (const [a, h, r] of [[-60, 46, 3.4], [-46, 40, 3.2], [-31, 50, 3.8], [-15, 40, 3.6], [14, 42, 3.6], [30, 50, 3.8], [47, 42, 3.2], [60, 47, 3.4]])
    re(t, x + a * 0.12, y - h, x + a, y - abs(a % 7) * 0.5, r, vo); // prettier-ignore
  // rễ nhánh
  for (const [a, b, c] of [[-44, 26, -52], [44, 28, 54], [-26, 24, -20], [27, 22, 20]]) re(t, x + a, y - b, x + c, y - 1, 1.8, vo); // prettier-ignore
  t.tan([[x - 44, 50, 22, 11], [x + 46, 49, 23, 11], [x - 18, 38, 27, 14], [x + 20, 36, 28, 14], [x + 1, 20, 27, 13]], TAN, { hat: 8, la: 3 }); // prettier-ignore
  // trụ mầm và dây rủ
  for (const [a, b, d] of [
    [-54, 58, 16],
    [-36, 58, 24],
    [-12, 50, 13],
    [34, 57, 20],
    [57, 57, 15],
  ])
    // prettier-ignore
    for (let k = 0; k < d; k++) t.px(x + a + round(sin(k * 0.45)), b + k, LA[k % 3 === 0 ? 4 : 2]);
  // dải vải buộc thân và hai đèn vỏ ốc
  t.khoi([[x - 9, y - 55, 2, x + 7, y - 52, 2]], (_p, _q, s) => chon(VAI, 0.6 + s * 3), { day: 2 });
  t.net([[x + 6, y - 51], [x + 9, y - 42], [x + 7, y - 36]], VAI[2]); // prettier-ignore
  t.net([[x + 4, y - 51], [x + 5, y - 41]], VAI[1]); // prettier-ignore
  for (const [a, b] of [
    [-25, 72],
    [23, 70],
  ]) {
    t.net([[x + a, b - 22], [x + a, b - 4]], GO[1]); // prettier-ignore
    t.khoi([[x + a, b, 4]], (p, q, s) => (hypot(p - x - a, q - b - 1) < 1.8 ? 0xfff4c0 : chon(SO, 0.8 + s * 2.8)), { day: 3 }); // prettier-ignore
  }
  const v = vien(t, MUC);
  bot(t, x - 66, x + 66, y + 3, 3);
  return v;
}

/** Cụm rễ thở: chông rễ nhọn nhô khỏi bùn, dáng hai có cây đước non. */
export function reTho(hat = 1) {
  const t = to(44, 44);
  const y = t.h - 6;
  const sau = [];
  for (let i = 0; i < 15; i++) sau.push([5 + bam(i, hat, 1) * 33, y - 5 + (i / 14) * 5, 5 + bam(i, hat, 2) * 9, i]); // prettier-ignore
  t.khoi([[9, y, 3, 34, y, 3]], (p, q, s) => chon(DAT, s * 2.4 - (bam(p >> 1, q, 3) > 0.6 ? 0.7 : 0)), { day: 3 }); // prettier-ignore
  if (hat % 2 === 0) {
    for (const a of [-7, -3, 4, 8]) re(t, 22, y - 13, 22 + a, y, 1.3);
    t.khoi([[22, y - 12, 1.5, 23, y - 20, 1.2]], go, { day: 2 });
    for (const [a, b] of [[-6, -20], [6, -22], [-4, -25], [4, -27], [0, -22], [0, -28]]) t.khoi([[23 + a * 0.5, y + b + 2, 1.6, 23 + a, y + b, 1.9]], (_p, _q, s) => chon(LA, 1 + s * 3.4), { day: 2 }); // prettier-ignore
  }
  for (const [a, b, h, i] of sau) t.khoi([[a, b, 1.5, a + (bam(i, hat, 5) - 0.5) * 3, b - h, 0.8]], go, { day: 2 }); // prettier-ignore
  const v = vien(t, MUC);
  bot(t, 2, t.w - 3, y + 4, hat);
  return v;
}

/** Cầu khỉ: thân tre vắt qua nước trên các chạc chéo, một tay vịn. Dài `dai` ô, đi ngang; chỉ là cảnh, không chặn. */
export function cauKhi(dai = 5) {
  const t = to(dai * O + 10, 48);
  const y = t.h - 6;
  const TRE = [0x3e4226, 0x66693a, 0x969550, 0xc4bd76];
  const tre = (p, _q, s) => (p % 13 === 0 ? TRE[0] : chon(TRE, 0.2 + s * 3.2));
  const n = round(dai / 2) + 1;
  const X = (i) => 11 + (i * (t.w - 22)) / (n - 1);
  const vong = (p) => sin(((p - 5) / (t.w - 10)) * PI) * 3.5;
  for (let i = 0; i < n; i++) {
    const a = X(i);
    t.khoi([[a - 6, y, 1.8, a + 4, y - 23, 1.5]], go, { day: 2 });
    t.khoi([[a + 6, y + 1, 1.8, a - 4, y - 36, 1.5]], go, { day: 2 });
  }
  const day = (q, r, hs) => ong(t, Array.from({ length: 9 }, (_, i) => [5 + (i * (t.w - 11)) / 8, q + vong(5 + (i * (t.w - 11)) / 8) * hs, r]), tre, 2); // prettier-ignore
  day(y - 34, 1.3, 1.1);
  day(y - 17, 1.9, 1);
  day(y - 14, 1.9, 1);
  for (let i = 0; i < n; i++) for (const b of [-34, -16]) hop(t, round(X(i)) - 2, round(y + b + vong(X(i))) - 1, round(X(i)) + 2, round(y + b + vong(X(i))) + 1, (p) => DONG[p % 2 ? 1 : 2]); // prettier-ignore
  const v = vien(t, MUC);
  for (let i = 0; i < n; i++)
    bot(t, max(0, round(X(i)) - 10), min(t.w - 1, round(X(i)) + 10), y + 4, i);
  return v;
}

/** Lờ bắt cá: ống tre đan miệng loe dựng bên cọc, hai con cá khô treo. */
export function loCa(hat = 1) {
  const t = to(52, 48);
  const n = hat % 2 ? 1 : -1;
  const X = (a) => 26 + n * a;
  const y = t.h - 7;
  t.khoi([[X(-14), y, 1.8, X(-12), 5, 1.5]], go, { day: 2 });
  t.khoi([[X(-16), 10, 1.3, X(6), 8, 1.2]], go, { day: 2 });
  for (const [a, d] of [
    [-6, 0],
    [2, 2],
  ]) {
    t.net([[X(a), 9], [X(a), 14]], GO[1]); // prettier-ignore
    t.khoi([[X(a), 17 + d, 2.6, X(a), 22 + d, 1.4]], (_p, _q, s) => chon(SAT, 1 + s * 3), {
      day: 2,
    });
    t.da([[X(a), 22 + d], [X(a) - 3, 27 + d], [X(a) + 3, 27 + d]], SAT[2]); // prettier-ignore
  }
  // lờ nằm nghiêng: ống thuôn, nan dọc, đai ngang
  const [x0, x1] = [-8, 17];
  for (let a = x0; a <= x1; a++) {
    const k = (a - x0) / (x1 - x0);
    const r = 3 + 6 * k ** 0.6 + (k > 0.9 ? 1.5 : 0);
    for (let b = -ceil(r); b <= r; b++) {
      const u = b / r;
      const dai = a % 7 === 0 || a === x1;
      const nan = abs(((u * 4 + 8) % 1) - 0.5) < 0.24;
      t.px(X(a), y - 9 + b, dai ? DONG[u < 0 ? 2 : 1] : nan ? TRANH[u < -0.2 ? 3 : u < 0.5 ? 2 : 1] : GO[0]); // prettier-ignore
    }
  }
  for (let b = -7; b <= 7; b++) for (let a = -2; a <= 2; a++) if (hypot(a / 2.4, b / 7.4) < 1) t.px(X(18 + a), y - 9 + b, MUC); // prettier-ignore
  goDat(t, X(-13), y + 1, 6);
  return vien(t, MUC);
}

// ------------------------------------------------------------------ MỘ RỒNG
/** Sọ rồng: cao gấp đôi người, sừng hươu vểnh ra sau, hốc mắt còn đốm lân tinh, hàm há, nằm nghiêng trên gò xương. */
export function soRong() {
  const t = to(140, 104);
  const y = t.h - 7;
  // sừng xa
  const sungSau = (p, q, s) => chon(XUONG, s * 2.3);
  ong(t, [[92, y - 50, 4], [104, y - 68, 3.2], [122, y - 80, 1.6]], sungSau, 3); // prettier-ignore
  ong(t, [[104, y - 68, 2.6], [104, y - 86, 1.2]], sungSau, 3); // prettier-ignore
  // hàm dưới
  ong(t, [[96, y - 22, 9], [70, y - 9, 6], [40, y - 6, 4.4], [20, y - 10, 3]], xuong, 5); // prettier-ignore
  // khoang miệng
  t.da([[90, y - 32], [22, y - 34], [20, y - 13], [44, y - 10], [72, y - 14], [88, y - 22]], MUC); // prettier-ignore
  // hộp sọ, mõm dài, gờ mày, gò má
  t.khoi([[98, y - 42, 17, 82, y - 46, 15], [82, y - 46, 14, 54, y - 42, 9.5], [54, y - 42, 9.5, 24, y - 40, 7.5], [98, y - 38, 14, 92, y - 26, 9]], xuong, { day: 11, dinh: 1.6 }); // prettier-ignore
  t.khoi([[90, y - 57, 4.4, 62, y - 51, 3]], xuong, { day: 4 });
  t.khoi([[26, y - 46, 5, 19, y - 42, 4.6]], xuong, { day: 4 });
  // sống mũi: gai nhỏ
  for (const [a, b] of [[36, -47], [44, -49], [52, -52]]) t.da([[a - 3, y + b + 1], [a + 3, y + b], [a + 3, y + b - 5]], XUONG[2]); // prettier-ignore
  // hốc mắt, hốc mũi
  t.da([[70, y - 46], [80, y - 51], [88, y - 47], [86, y - 39], [77, y - 37]], MUC); // prettier-ignore
  t.net([[69, y - 47], [80, y - 53], [90, y - 48]], XUONG[3]); // prettier-ignore
  for (const [a, b, c] of [[78, -44, 0x8fe8c8], [79, -44, 0xe8fff0], [80, -44, 0x8fe8c8], [79, -45, 0x8fe8c8], [79, -43, 0x3f9a88]]) t.px(a, y + b, c); // prettier-ignore
  t.da([[22, y - 43], [29, y - 45], [30, y - 41], [25, y - 39]], MUC); // prettier-ignore
  // khớp nứt
  t.net([[95, y - 58], [99, y - 48], [96, y - 40], [102, y - 32]], XUONG[0]); // prettier-ignore
  t.net([[56, y - 47], [60, y - 42], [57, y - 36]], XUONG[0]); // prettier-ignore
  // răng: trên to, dưới nhỏ
  for (const [a, d] of [[22, 15], [29, 10], [37, 9], [45, 12], [53, 8], [61, 9], [69, 7], [77, 6]]) t.da([[a - 3, y - 34], [a + 3, y - 34], [a + 1, y - 34 + d]], (p) => XUONG[p < a ? 3 : 1]); // prettier-ignore
  for (const [a, d] of [[25, 11], [33, 7], [41, 8], [49, 7], [57, 8], [65, 6]]) t.da([[a - 2.4, y - 9], [a + 2.4, y - 9], [a - 0.5, y - 9 - d]], (p) => XUONG[p < a ? 3 : 1]); // prettier-ignore
  // sừng gần: ba chạc
  ong(t, [[98, y - 54, 5.4], [112, y - 66, 4.4], [126, y - 70, 3], [134, y - 82, 1.4]], xuong, 4); // prettier-ignore
  ong(t, [[108, y - 63, 3.4], [112, y - 80, 2.4], [108, y - 92, 1.2]], xuong, 3); // prettier-ignore
  ong(t, [[122, y - 69, 2.6], [133, y - 64, 1.2]], xuong, 3); // prettier-ignore
  // bờm xương sau má
  for (const [a, b, c, d] of [[106, -32, 128, -40], [106, -26, 126, -27], [102, -20, 120, -14]]) ong(t, [[a, y + b, 4], [c, y + d, 1]], xuong, 3); // prettier-ignore
  // gò đất xương vụn
  vui(t, 8, 131, y, 7, DAT, 1);
  daLo(t, [[12, 4], [88, 5], [128, 4.6]], y); // prettier-ignore
  reu(t, 9, 0.2);
  return vien(t, MUC);
}

/** Vòm sườn rồng: cặp xương sườn cong chụm đầu, lòng trống 3 ô để đi qua; `hat` 2 gãy một bên. */
export function suonRong(hat = 1) {
  const t = to(92, 92);
  const [cx, y] = [46, t.h - 6];
  for (const n of [-1, 1]) {
    const gay = hat === 2 && n === 1;
    const ds = Array.from({ length: 11 }, (_, i) => {
      const k = i / 10;
      const g = -0.34 + k * 1.72;
      return [cx + n * (cos(g) * 36 - 2), y - 27 - sin(g) * 47, 5.4 - k * 3.4];
    });
    ong(t, gay ? ds.slice(0, 6) : ds.slice(0, 11), xuong, 5);
    if (gay) {
      const [a, b] = ds[5];
      t.da([[a - 5, b + 1], [a - 3, b - 7], [a, b - 3], [a + 3, b - 8], [a + 4, b + 2]], XUONG[3]); // prettier-ignore
    }
    // vành xương ở gốc và dấu mòn
    const [a, b] = ds[0];
    t.khoi([[a, b, 7.4, a - n * 1, b + 7, 6]], xuong, { day: 5 });
    for (const i of [2, 4]) t.net([[ds[i][0] - 4, ds[i][1] + 1], [ds[i][0] + 3, ds[i][1] - 1]], XUONG[0]); // prettier-ignore
  }
  if (hat === 1) t.khoi([[cx - 5, y - 73, 4.4, cx + 5, y - 73, 4.4]], xuong, { day: 4 }); // đốt sống khoá đỉnh
  for (const n of [-1, 1]) {
    t.khoi([[cx + n * 36 - 5, y, 3, cx + n * 36 + 4, y, 3]], (p, q, s) => chon(DAT, s * 2.8), { day: 3 }); // prettier-ignore
    daLo(t, [[cx + n * 41 - (n > 0 ? 1 : -1), 2.4]], y);
  }
  reu(t, hat, 0.24);
  if (hat === 1) for (const [a, b, d] of [[22, 30, 16], [70, 30, 20]]) dayLeo(t, a, b, d); // prettier-ignore
  const v = vien(t, MUC);
  return v;
}

/** Sống lưng rồng: chuỗi đốt sống có gai nhô khỏi đất rồi chìm dần, nằm ngang. */
export function songRong(hat = 1) {
  const t = to(112, 40);
  const n = hat % 2 ? 1 : -1;
  const X = (a) => 56 + n * a;
  const y = t.h - 5;
  for (let i = 9; i >= 0; i--) {
    const k = i / 9;
    const a = -42 + k * 84;
    const b = y - 9 - sin(k * PI * 0.8 + 0.5) * 6 + k * 5;
    const r = 6.4 - k * 3;
    t.da([[X(a) - r * 0.7, b - r * 0.5], [X(a) + r * 0.7, b - r * 0.5], [X(a + r * 0.9), b - r * 2.5]], (p) => XUONG[p < X(a) ? 3 : 1]); // prettier-ignore
    t.khoi([[X(a - r * 0.5), b, r, X(a + r * 0.5), b, r]], xuong, { day: 4 });
    for (let q = -r; q < r; q++) t.px(X(a + r * 0.95), b + q, XUONG[0]);
    ong(t, [[X(a), b + r * 0.4, 1.9], [X(a + 3), min(y, b + r + 5), 1.1]], xuong, 2); // prettier-ignore
  }
  vui(t, 4, 107, y, 6, DAT, hat);
  reu(t, hat + 4, 0.26);
  return vien(t, MUC);
}

/** Bia Hắc Giao: bia đá đen nứt, rồng nổi cuộn quanh, hai đĩa nến xanh. Không có chữ. */
export function biaRong() {
  const t = to(58, 82);
  const [x, y] = [28, t.h - 4];
  const HAC = [0x16181f, 0x262a34, 0x3a404c, 0x565f6c, 0x7d8894, 0xa9b4bc];
  const hac = (p, q, s) => chon(HAC, 0.5 + s * 4 + (bam(p >> 1, q >> 1, 2) - 0.5) * 0.7);
  hop(
    t,
    x - 20,
    y - 6,
    x + 20,
    y,
    (p, q) => HAC[q === y - 6 ? 5 : p % 10 === 0 ? 0 : p < x ? 3 : 2],
  );
  hop(t, x - 16, y - 11, x + 16, y - 7, (p, q) => HAC[q === y - 11 ? 5 : p < x ? 3 : 2]);
  t.da([[x - 12, y - 11], [x - 13, y - 58], [x - 8, y - 66], [x + 5, y - 68], [x + 10, y - 61], [x + 13, y - 55], [x + 12, y - 11]], (p, q) => chon(HAC, 2.3 - (p - x) * 0.04 + (bam(p >> 1, q >> 1, 5) - 0.5) * 0.9 + (q < y - 62 ? 1.4 : 0))); // prettier-ignore
  // rồng quấn bia: thân uốn qua lại, đoạn khuất sau bia không vẽ
  const P = (k) => [x + sin(k * PI * 3.4) * 15, y - 14 - k * 46, 3 + sin(k * PI) * 1.4];
  for (let i = 0; i < 48; i++) {
    const [k, k2] = [i / 48, (i + 1) / 48];
    if (cos(k * PI * 3.4) < -0.35) continue;
    t.khoi([[...P(k), ...P(k2)]], (p, q, s) => ((p + q * 2) % 5 === 0 ? 0x1f4a48 : chon([0x24504c, 0x3a7a6c, 0x62a88e, 0xa6d8b6], 0.3 + s * 3)), { day: 3 }); // prettier-ignore
  }
  const [hx, hy] = P(1);
  t.khoi([[hx, hy, 4.2, hx - 9, hy + 2, 3]], (_p, _q, s) => chon([0x24504c, 0x3a7a6c, 0x62a88e, 0xa6d8b6], 0.4 + s * 3), { day: 4 }); // prettier-ignore
  for (const b of [-4, -2]) ong(t, [[hx + 1, hy + b, 1.4], [hx + 8, hy + b * 2.4, 0.9]], xuong, 2); // prettier-ignore
  t.px(hx - 4, hy, 0xffe08a);
  t.px(hx - 5, hy, 0xffe08a);
  // vết nứt
  t.net([[x + 9, y - 60], [x + 4, y - 50], [x + 7, y - 42], [x + 1, y - 33]], HAC[0]); // prettier-ignore
  for (const n of [-1, 1]) {
    t.khoi([[x + n * 22 - 2, y - 2, 2.4, x + n * 22 + 2, y - 2, 2.4]], hac, { day: 2 });
    hop(t, x + n * 22 - 1, y - 9, x + n * 22 + 1, y - 4, (p) => XUONG[p < x + n * 22 ? 3 : 2]);
    for (const [b, c] of [[-10, 0xe8fff0], [-11, 0x8fe8c8], [-12, 0x4fb8a0]]) t.px(x + n * 22, y + b, c); // prettier-ignore
  }
  reu(t, 2, 0.3);
  return vien(t, MUC);
}

// ------------------------------------------------------------------ BÃI TRIỀU RÚT
/** Xác thuyền buồm mắc cạn: thân nghiêng, hông vỡ lộ sườn, cột gãy còn mảnh buồm, chân vùi cát. */
export function xacThuyen() {
  const t = to(176, 126);
  const y = t.h - 7;
  // boong nghiêng: mép trên từ đuôi cao (trái) xuống giữa, lại vểnh mũi phải
  const mep = (p) => y - 30 - 20 * max(0, (54 - p) / 46) ** 1.3 - 24 * max(0, (p - 84) / 78) ** 1.6;
  const trai = (q) => 10 + (q - (y - 50)) * 0.24;
  const phai = (q) => 164 - max(0, q - (y - 54)) * 0.72;
  // cột buồm và buồm rách, vẽ trước để thân che chân cột
  t.khoi([[86, y - 26, 3.6, 77, 22, 2.6]], bac, { day: 3 });
  t.da([[74, 24], [77, 12], [79, 19], [81, 14], [81, 25]], GO_BAC[4]); // prettier-ignore
  t.khoi([[46, 40, 2, 116, 30, 1.8]], bac, { day: 2 });
  for (let p = 50; p <= 112; p++) {
    const u = (p - 50) / 62;
    const q0 = 42 - u * 9;
    const dai =
      30 - 12 * abs(u - 0.35) + floor(bam(p >> 2, 1, 41) * 15) - (u > 0.55 ? (u - 0.55) * 42 : 0);
    for (let q = q0; q < q0 + dai; q++) {
      if (bam(p >> 2, q >> 2, 43) < 0.06 && q > q0 + 5) continue;
      const nan = floor(q + p * 0.145) % 11 === 0;
      t.px(p, q, nan ? TRANH[1] : chon([0x6e6250, 0x978a70, 0xbcae8e, 0xdacfb0], 2 + sin(p * 0.35) * 0.9 - (q > q0 + dai - 3 ? 0.9 : 0))); // prettier-ignore
    }
  }
  t.net([[77, 24], [112, 32], [150, y - 46]], GO_BAC[1]); // prettier-ignore
  t.net([[77, 24], [30, y - 46]], GO_BAC[1]); // prettier-ignore
  // thân: ván ngang cong theo mép
  const VO = [
    [62, 74, 15],
    [112, 120, 13],
  ]; // hai lỗ vỡ: [x0, x1, nửa cao] // prettier-ignore
  for (let p = 6; p <= 168; p++)
    for (let q = floor(mep(p)); q <= y; q++) {
      if (p < trai(q) || p > phai(q)) continue;
      const d = q - mep(p);
      const lo = VO.some(([a, b, r], i) => {
        const c = (a + b) / 2;
        return hypot((p - c) / ((b - a) * 0.5 + 9), (q - (y - 13)) / r) + (bam(p >> 2, q >> 2, 44 + i) - 0.5) * 0.3 < 1; // prettier-ignore
      });
      const van = floor(d / 5);
      if (lo) {
        // trong lỗ: tối, lộ sườn thuyền
        t.px(p, q, (p + floor(d * 0.15)) % 9 < 2 ? GO_BAC[(p + floor(d * 0.15)) % 9 ? 1 : 2] : MUC);
        continue;
      }
      let m =
        2.9 - van * 0.22 + (bam(van, p >> 5, 45) - 0.5) * 1.1 + (bam(p >> 2, q, 46) - 0.5) * 0.6;
      if (d % 5 < 1) m -= 1.6;
      if (d < 3) m = d < 1 ? 4.4 : 3.5;
      else if (d < 5) m = 0.5;
      if (bam(van, (p + van * 9) >> 4, 47) > 0.86) m -= 1.3; // ván mục
      const ha = q > y - 9 - bam(p >> 1, 3, 48) * 5;
      t.px(p, q, ha && bam(p >> 1, q >> 1, 49) < 0.5 ? chon(SO, 1 + bam(p, q, 50) * 1.6) : chon(GO_BAC, m)); // prettier-ignore
    }
  // mép ván vỡ nhọn
  for (const [a, b, c] of [[58, -24, 6], [64, -25, 8], [72, -24, 7], [110, -23, 7], [118, -22, 6]]) t.da([[a - 2, y + b - 1], [a + 3, y + b - 1], [a + 1, y + b + c]], GO_BAC[3]); // prettier-ignore
  // lan can đuôi, bánh lái, mũi thuyền chạm gỗ đầu giao
  for (let a = 12; a < 50; a += 8)
    hop(t, a, round(mep(a)) - 9, a + 1, round(mep(a)) - 1, (p) => GO_BAC[p === a ? 4 : 2]);
  ong(t, [[11, mep(11) - 9, 1.5], [30, mep(30) - 9, 1.5], [46, mep(46) - 9, 1.5]], bac, 2); // prettier-ignore
  ong(t, [[158, mep(158) + 4, 4.6], [167, mep(164) - 7, 3.8], [165, mep(164) - 15, 2.4], [158, mep(164) - 15, 1.6]], bac, 4); // prettier-ignore
  // rong biển vắt mạn
  for (const [a, d] of [[24, 22], [44, 15], [96, 18], [134, 17], [147, 12]]) for (let k = 0; k < d; k++) for (const e of [0, 1]) t.px(a + e + round(sin(k * 0.5)), mep(a) + 2 + k, LA[e ? 1 : k % 4 ? 2 : 3]); // prettier-ignore
  // cát vùi chân
  vui(t, 5, 152, y, 9, CAT, 5);
  return vien(t, MUC);
}

/** Vỏ ốc và san hô: 1 = ốc xoắn to, 2 = sò hé ngọc, 3 = san hô cành, 4 = ốc nằm + sao biển. */
export function voOc(hat = 1) {
  const t = to(40, 38);
  const y = t.h - 4;
  const so = (p, q, s) => chon(SO, 0.2 + s * 3.5);
  if (hat === 1 || hat === 4) {
    const cao = hat === 1 ? 1 : 0.68;
    for (let i = 5; i >= 0; i--) {
      const k = i / 5;
      const r = 9.6 - k * 7.4;
      const [a, b] = [
        17 + k * 12 * (hat === 1 ? 0.55 : 1.15),
        y - 9 - k * 21 * cao * (hat === 1 ? 1 : 0.45),
      ];
      t.khoi([[a - r * 0.3, b, r * 0.86, a + r * 0.3, b - 1, r * 0.86]], (p, q, s) => ((p * 2 - q * 3 + 120) % 11 < 2 ? SAN_HO[1] : so(p, q, s)), { day: 5 }); // prettier-ignore
      if (i < 5 && i % 2 === 0) t.khoi([[a - r, b - r * 0.5, 1.6, a - r - 2, b - r * 0.5 - 3, 0.9]], so, { day: 2 }); // prettier-ignore
    }
    t.da([[7, y - 12], [14, y - 13], [17, y - 6], [13, y - 1], [8, y - 3]], (p, q) => chon(SAN_HO, 0.4 + ((q - y + 13) / 13) * 2)); // prettier-ignore
    t.net([[6, y - 12], [14, y - 14], [18, y - 6]], SO[3]); // prettier-ignore
    if (hat === 4) for (let i = 0; i < 5; i++) t.khoi([[32, y - 4, 2.2, 32 + cos(i * 1.257 - 1.57) * 5.6, y - 4 + sin(i * 1.257 - 1.57) * 3.6, 1]], (_p, _q, s) => chon(SAN_HO, 0.8 + s * 2.6), { day: 2 }); // prettier-ignore
  } else if (hat === 2) {
    // mảnh trên dựng, mảnh dưới nằm, ngọc ở giữa
    for (let q = 0; q < 17; q++) for (let p = -15; p <= 15; p++) {
      const k = hypot(p / 15, (q - 16) / 16);
      if (k > 1 - (bam(floor(Math.atan2(q - 17, p) * 5), 1, 3) > 0.5 ? 0.05 : 0)) continue;
      const tia = floor((Math.atan2(17 - q, p) / PI) * 13) % 2;
      t.px(19 + p, y - 25 + q, chon(SO, 1.1 + tia * 1.1 + k * 1 - p * 0.03));
    } // prettier-ignore
    t.khoi([[9, y - 5, 4.6, 30, y - 5, 4.6]], (p, q, s) => (p % 5 === 0 && q > y - 5 ? SO[0] : so(p, q, s)), { day: 4 }); // prettier-ignore
    hop(t, 8, y - 9, 31, y - 8, SAN_HO[0]);
    t.khoi([[19.5, y - 10.5, 4]], (p, q, s) => (s > 0.86 ? 0xffffff : chon([0x8fa4b4, 0xbfd0da, 0xe4eef2], s * 2.8)), { day: 4 }); // prettier-ignore
  } else {
    const nhanh = (x, b, g, d, r, c) => {
      const [x1, b1] = [x + sin(g) * d, b - cos(g) * d];
      t.khoi([[x, b, r, x1, b1, r * 0.82]], (p, q, s) => (bam(p, q, 9) > 0.9 ? SAN_HO[3] : chon(SAN_HO, 0.2 + s * 3)), { day: 3 }); // prettier-ignore
      if (c) for (const e of [-0.52, 0.48]) nhanh(x1, b1, g + e, d * 0.74, r * 0.78, c - 1);
    };
    nhanh(17, y - 2, -0.2, 10, 2.7, 2);
    nhanh(23, y - 2, 0.35, 9, 2.4, 2);
    daLo(t, [[12, 3], [19, 4.4], [27, 3.4]], y); // prettier-ignore
  }
  vui(t, 3, 36, y, 2.6, CAT, hat);
  return vien(t, MUC);
}

/** Mỏ neo sắt rỉ cắm nghiêng trong cát, còn đoạn xích. */
export function moNeo() {
  const t = to(58, 62);
  const y = t.h - 5;
  const sat = (p, q, s) =>
    bam(p >> 1, q >> 1, 41) < 0.42 ? chon(RI, s * 2.8) : chon(SAT, 0.2 + s * 3.4);
  const [c, s] = [cos(0.3), sin(0.3)];
  const P = (a, b) => [25 + a * c + b * s, y - 9 + a * s - b * c]; // trục neo nghiêng phải, b hướng lên
  const noi = (ds, d = 3) => ong(t, ds.map(([a, b, r]) => [...P(a, b), r]), sat, d); // prettier-ignore
  noi([[0, 0, 3.4], [0, 36, 2.6]]); // prettier-ignore
  noi([[-11, 31, 2.4], [11, 31, 2.4]]); // prettier-ignore
  noi([[-19, 12, 2], [-15, 4, 3], [-7, -2, 3.4], [0, -3, 3.8], [7, -2, 3.4], [15, 4, 3], [19, 12, 2]]); // prettier-ignore
  for (const n of [-1, 1]) t.da([P(n * 24, 9), P(n * 19, 19), P(n * 13, 11)], (p, q) => sat(p, q, 0.7)); // prettier-ignore
  noi(Array.from({ length: 11 }, (_, k) => [sin((k / 10) * PI * 2) * 4.4, 41 - cos((k / 10) * PI * 2) * 4.4, 1.5]), 2); // prettier-ignore
  const [a, b] = P(4, 42);
  for (let k = 0; k <= 9; k++) t.khoi([[min(t.w - 5, a + k * 1.5 + sin(k) * 1.2), b + 2 + (k / 9) ** 1.4 * (y - b - 4), k % 2 ? 1.5 : 2.2]], sat, { day: 2 }); // prettier-ignore
  vui(t, 5, 53, y, 6, CAT, 3);
  return vien(t, MUC);
}

/** Gỗ trôi: gốc cây bạc trắng dạt bờ, cành trụi. */
export function goTroi(hat = 1) {
  const t = to(74, 42);
  const n = hat % 2 ? 1 : -1;
  const X = (a) => 37 + n * a;
  const y = t.h - 5;
  const trang = (p, q, s) => chon(GO_BAC, 1 + s * 3.5 - ((q * 2 + floor(sin(p * 0.13) * 4) + 60) % 7 < 1.6 ? 1 : 0)); // prettier-ignore
  ong(t, [[X(-28), y - 3, 3], [X(-8), y - 6, 5], [X(14), y - 7, 6.2], [X(24), y - 11, 7]], trang, 5); // prettier-ignore
  for (const [a, b, c, d] of [[22, -12, 31, -26], [24, -12, 32, -14], [25, -8, 32, -2], [20, -14, 20, -27]]) ong(t, [[X(a), y + b, 3], [X(c), y + d, 1]], trang, 3); // prettier-ignore
  ong(t, [[X(-4), y - 8, 2.8], [X(-12), y - 20, 2], [X(-9), y - 30, 1]], trang, 3); // prettier-ignore
  ong(t, [[X(-11), y - 18, 1.7], [X(-21), y - 24, 0.9]], trang, 2); // prettier-ignore
  for (const a of [-16, 6])
    for (let k = 0; k < 6; k++) t.px(X(a) + round(sin(k)), y - 8 + k, LA[k % 2 ? 2 : 3]);
  return vien(t, MUC);
}

// ------------------------------------------------------------------ XÓM CHÀI BỎ HOANG
/** Chòi chài bỏ hoang: sàn cọc 4 ô, mái tranh sập một góc lộ rui, cửa treo lệch, lưới vắt hiên. `hat` 2 lật chiều sập. Chặn 4 x 2 ô. */
export function choiHoang(hat = 1) {
  const t = to(88, 96);
  const n = hat % 2 ? 1 : -1;
  const cx = 44;
  const X = (a) => cx + n * a;
  const y = t.h - 4;
  const ySan = y - 15;
  // gầm tối, cọc
  hop(t, cx - 29, ySan, cx + 29, y - 4, (p, q) =>
    q > y - 7 && bam(p >> 1, q, 1) < 0.5 ? DAT[0] : MUC,
  );
  for (const a of [-29, -10, 10, 29]) t.khoi([[X(a), y, 2.5, X(a) + (a === 29 ? -n * 2 : 0), ySan, 2.2]], bac, { day: 2 }); // prettier-ignore
  t.khoi([[X(-29), y - 3, 1.2, X(-10), ySan + 3, 1.2]], bac, { day: 2 });
  // vách ván dọc, mất vài tấm
  const yTren = ySan - 27;
  for (let p = cx - 28; p <= cx + 28; p++) {
    const tam = floor((p - cx + 56) / 5);
    const mat = bam(tam, 7, 52) < 0.14;
    for (let q = yTren; q < ySan; q++) {
      const nut = (p - cx + 56) % 5 === 0;
      const gay = mat && q > yTren + 9 && q < ySan - 3 - bam(p, 3, 5) * 4;
      t.px(p, q, gay || nut ? (gay ? MUC : GO_BAC[0]) : chon(GO_BAC, 2.3 + (bam(tam, 2, 53) - 0.5) * 1.5 + (bam(p, q >> 3, 54) - 0.5) * 0.8 - (q < yTren + 6 ? 1.3 : 0))); // prettier-ignore
    }
  }
  // cửa: lỗ tối, cánh treo lệch một bản lề
  const c = round(X(-6));
  hop(t, c - 6, ySan - 21, c + 6, ySan - 1, MUC);
  for (const p of [c - 7, c + 7]) hop(t, p, ySan - 22, p, ySan - 1, GO_BAC[3]);
  hop(t, c - 8, ySan - 23, c + 8, ySan - 22, GO_BAC[4]);
  t.da([[c + n * 7, ySan - 20], [c + n * 16, ySan - 16], [c + n * 13, ySan + 3], [c + n * 4, ySan]], (p, q) => chon(GO_BAC, (p + 2 * n) % 4 === 0 ? 1 : 3 - (q % 9 === 0 ? 1 : 0))); // prettier-ignore
  // cửa sổ vỡ
  const w = round(X(18));
  hop(t, w - 5, ySan - 18, w + 5, ySan - 9, MUC);
  for (const a of [-5, 5]) hop(t, w + a, ySan - 18, w + a, ySan - 9, GO_BAC[3]);
  hop(t, w - 6, ySan - 9, w + 6, ySan - 8, GO_BAC[4]);
  t.net([[w - 4, ySan - 17], [w + 3, ySan - 10]], GO_BAC[2]); // prettier-ignore
  // sàn hiên
  hop(t, cx - 33, ySan, cx + 33, ySan + 3, (p, q) =>
    p % 9 === 0 ? GO_BAC[0] : GO_BAC[q === ySan ? 4 : q === ySan + 3 ? 1 : 3],
  );
  // thang gãy
  for (const a of [-11, -1]) t.khoi([[X(a), ySan + 2, 1.3, X(a - 1), y, 1.4]], bac, { day: 2 });
  for (const b of [6, 13]) hop(t, round(min(X(-12), X(-1))), ySan + b, round(max(X(-12), X(-1))), ySan + b + 1, (_p, q) => GO_BAC[q === ySan + b ? 4 : 2]); // prettier-ignore
  // mái tranh: nóc ngang, dốc xoè; góc `n` sập thủng lộ rui
  const [yNoc, yMai] = [10, yTren + 9];
  for (let q = yNoc; q <= yMai + 6; q++) {
    const v = (q - yNoc) / (yMai - yNoc);
    const nua = 20 + 18 * v ** 0.85;
    for (let p = -ceil(nua); p <= nua; p++) {
      const a = p * n; // phía dương là phía sập
      const sap = max(0, a - 8) * 0.16;
      const duoi = yMai + sap * 0.9 + bam((p + 60) >> 1, 1, 55) * 4;
      if (q < yNoc + sap * 1.1 + bam((p + 60) >> 2, 2, 55) * 1.5 || q > duoi) continue;
      const k = hypot((a - 21) / 10, (q - yNoc - 17) / 10) + (bam(p >> 2, q >> 2, 56) - 0.5) * 0.45;
      if (k < 1) {
        const rui = abs(((p + 60) % 7) - 3) < 1 || q % 9 === 0;
        t.px(cx + p, q, rui ? GO_BAC[q % 9 === 0 ? 3 : 2] : MUC);
        continue;
      }
      const lop = (q - yNoc + floor(bam((p + 60) >> 1, 4, 57) * 4)) % 8;
      t.px(cx + p, q, chon(TRANH, 2.5 - v * 0.5 + (lop === 0 ? -1.7 : lop < 3 ? 0.7 : 0) + (bam(p + 60, q >> 2, 58) - 0.5) * 1.3 - (q > duoi - 2 ? 0.9 : 0))); // prettier-ignore
    }
  }
  t.khoi([[X(-22), yNoc - 1, 2.6, X(7), yNoc, 2.6], [X(7), yNoc, 2.6, X(20), yNoc + 4, 2]], (p, _q, s) => (p % 8 < 2 ? GO[1] : chon(TRANH, 0.6 + s * 3)), { day: 2 }); // prettier-ignore
  for (const a of [-20, -12, -4]) ong(t, [[X(a - 3), yNoc + 4, 1.3], [X(a + 2), yNoc - 5, 1]], go, 2); // prettier-ignore
  // lưới vắt lan can hiên
  for (let p = 21; p <= 33; p++) for (let q = -11; q < 12 - abs(p - 27) * 0.8; q++) if ((p + q + 40) % 4 === 0 || (p - q + 40) % 4 === 0 || q === -11) t.px(X(p), ySan + q, LUOI[(p + q) % 3 ? 1 : 0]); // prettier-ignore
  hop(
    t,
    round(min(X(20), X(34))),
    ySan - 12,
    round(max(X(20), X(34))),
    ySan - 11,
    (_p, q) => GO_BAC[q === ySan - 12 ? 4 : 2],
  );
  for (const a of [21, 33]) hop(t, round(X(a)), ySan - 11, round(X(a)), ySan, GO_BAC[3]);
  reu(t, hat + 5, 0.14);
  goDat(t, X(-29), y, 4);
  return vien(t, MUC);
}

/** Giàn phơi lưới: ba cọc chạc, sào ngang, lưới võng rách, phao gỗ và cá khô. */
export function gianLuoi(hat = 1) {
  const t = to(82, 54);
  const n = hat % 2 ? 1 : -1;
  const X = (a) => 41 + n * a;
  const y = t.h - 5;
  const COC = [-32, 0, 31];
  const day = (a) => 12 + sin(((a + 32) / 31.5) * PI) ** 2 * 3;
  for (let a = -31; a <= 30; a++) {
    const d = day(a);
    const duoi =
      d +
      20 +
      sin(((a + 32) / 31.5) * PI) ** 2 * 8 -
      (a > 10 ? floor(bam(a >> 2, hat, 61) * 14) : 0);
    for (let q = floor(d); q <= duoi; q++) {
      if (hypot((a + 12) / 5, (q - 27) / 5) < 1) continue; // lỗ rách
      const b = q - floor(d);
      if ((a + b + 80) % 5 === 0 || (a - b + 160) % 5 === 0 || q >= duoi - 1) t.px(X(a), q, LUOI[bam(a >> 1, q >> 1, 62) < 0.4 ? 0 : 1]); // prettier-ignore
    }
  }
  for (const a of COC) {
    ong(t, [[X(a), y, 2.2], [X(a + (a ? 0 : 1)), 10, 1.7]], go, 2); // prettier-ignore
    for (const e of [-1, 1]) ong(t, [[X(a), 13, 1.4], [X(a + e * 3), 6, 1]], go, 2); // prettier-ignore
  }
  ong(t, [[X(-37), 10, 1.5], [X(-10), 12, 1.5], [X(14), 11, 1.5], [X(36), 12, 1.4]], go, 2); // prettier-ignore
  for (const a of [-24, -14, 10, 22]) t.khoi([[X(a), day(a) + 1, 2.2]], (_p, _q, s) => chon(VAI, 0.8 + s * 2.8), { day: 2 }); // prettier-ignore
  for (const a of COC) goDat(t, X(a), y + 1, 4);
  return vien(t, MUC);
}

/** Thuyền nan úp trên hai khúc kê, mái chèo dựa bên, một lỗ thủng. */
export function thuyenUp(hat = 1) {
  const t = to(80, 42);
  const n = hat % 2 ? 1 : -1;
  const X = (a) => 40 + n * a;
  const y = t.h - 5;
  for (const a of [-16, 16]) t.khoi([[X(a) - 3, y - 2, 3, X(a) + 3, y - 2, 3]], go, { day: 3 });
  for (let a = -34; a <= 34; a++) {
    const u = a / 34;
    const cao = 19 * (1 - abs(u) ** 2.6) + 2;
    const day = y - 5 - abs(u) ** 3 * 5;
    for (let q = floor(day - cao); q <= day; q++) {
      const v = (day - q) / cao; // 1 ở sống thuyền
      const d = floor(v * 5 + 0.2);
      let m = 1 + v * 2.6 + (bam(d, a >> 4, 63) - 0.5) * 0.9 - u * n * 0.4;
      if ((v * 5 + 0.2) % 1 < 0.2) m -= 1.3;
      if (v > 0.9) m = 4;
      if (q > day - 2) m = 3.6;
      if (hypot((a - 13) / 6, (q - y + 14) / 4) + (bam(a >> 1, q >> 1, 64) - 0.5) * 0.4 < 1) m = -9;
      t.px(X(a), q, m < -5 ? MUC : chon(GO_BAC, m));
    }
  }
  // mái chèo
  ong(t, [[X(-35), y, 1.3], [X(-14), y - 28, 1.2]], go, 2); // prettier-ignore
  t.da([[X(-13), y - 26], [X(-16), y - 32], [X(-10), y - 35], [X(-8), y - 31]], GO[3]); // prettier-ignore
  reu(t, hat + 2, 0.22);
  return vien(t, MUC);
}

/** Chum vại và giỏ cá: 1 = hai chum một vỡ, 2 = chồng giỏ đan. */
export function chumGio(hat = 1) {
  const t = to(44, 36);
  const y = t.h - 4;
  if (hat === 1) {
    const SANH = [0x3a2622, 0x5e3c30, 0x8a5a42, 0xb88060, 0xdcae88];
    for (const [a, r, h] of [
      [14, 9, 22],
      [30, 7, 15],
    ]) {
      t.khoi([[a, y - r + 1, r, a, y - h + 6, r * 0.72]], (p, q, s) => (abs(q - y + h * 0.55 + sin(p * 0.8)) < 0.8 ? SANH[1] : chon(SANH, 0.2 + s * 4)), { day: 7 }); // prettier-ignore
      hop(t, a - round(r * 0.6), y - h - 1, a + round(r * 0.6), y - h + 1, (p, q) => (q === y - h ? MUC : SANH[q < y - h ? 4 : 2])); // prettier-ignore
    }
    t.da([[26, y - 18], [31, y - 11], [33, y - 14], [37, y - 8], [38, y - 18]], MUC); // prettier-ignore
    t.da([[36, y], [41, y - 3], [40, y + 1]], SANH[3]); // prettier-ignore
  } else {
    for (const [a, b, r, h] of [
      [13, 0, 10, 12],
      [31, 0, 9, 11],
      [21, -12, 9, 11],
    ]) {
      for (let q = 0; q < h; q++)
        for (let p = -floor(r * (0.78 + (q / h) * 0.22)); p <= r * (0.78 + (q / h) * 0.22); p++)
          t.px(a + p, y + b - q, q > h - 3 ? TRANH[p < 0 ? 3 : 2] : chon(TRANH, 2.2 - p * 0.09 + ((p >> 1) + (q >> 1)) % 2 - 0.6)); // prettier-ignore
      hop(t, a - r + 2, y + b - h, a + r - 2, y + b - h + 1, MUC);
    }
    for (const [a, b] of [[17, -24], [22, -25], [26, -24]]) t.khoi([[a, y + b + 1, 1.8, a + 2, y + b - 2, 1.4]], (_p, _q, s) => chon(SAT, 1.2 + s * 3), { day: 2 }); // prettier-ignore
  }
  return vien(t, MUC);
}

/** Cầu tàu gãy vươn xuống nước (nhìn dọc): ván thưa dần, cọc nghiêng. Rộng 2 ô, dài 5 ô, người đi được ba ô đầu. */
export function cauGay() {
  const t = to(48, 98);
  const cx = 24;
  const y1 = t.h - 8;
  for (const [a, b, g] of [[-15, 20, 0], [15, 20, 0], [-15, 48, 0], [15, 46, 1]]) hop(t, cx + a - 1, b, cx + a + 1, b + 22 + g, (p) => GO_BAC[p < cx + a ? 2 : 1]); // prettier-ignore
  for (let i = 0; i < 14; i++) {
    const q = 7 + i * 6;
    const k = i / 13;
    if (i > 6 && bam(i, 3, 71) < (k - 0.4) * 1.2) continue;
    const g = (bam(i, 1, 71) - 0.5) * (k > 0.45 ? 7 : 1.5);
    const [x0, x1] = [-16 + bam(i, 2, 71) * 3 + (i > 8 ? bam(i, 5, 71) * 12 : 0), 16 - bam(i, 4, 71) * 3 - (i > 8 ? bam(i, 6, 71) * 9 : 0)]; // prettier-ignore
    for (let p = round(x0); p <= x1; p++) for (let b = 0; b < 5; b++) t.px(cx + p, q + b + (p / 16) * g * 0.5, b === 4 ? GO_BAC[0] : chon(GO_BAC, 3.1 - (b === 0 ? -1 : 0) + (bam(i, p >> 4, 72) - 0.5) * 1.2 - (bam(p >> 2, q + b, 73) > 0.85 ? 1 : 0))); // prettier-ignore
  }
  for (const a of [-12, 12]) for (let q = 8; q < y1 - 6; q++) for (const e of [0, 1]) if (!t.dac(cx + a + e, q)) t.px(cx + a + e, q, GO_BAC[1]); // prettier-ignore
  for (const [a, b, g] of [[-17, 4, 0], [17, 4, 0], [-17, 42, -1], [17, 42, 1], [-14, 78, -3], [15, 74, 4]]) ong(t, [[cx + a, b + 16, 2.4], [cx + a + g, b + 1, 2.2]], bac, 2); // prettier-ignore
  const v = vien(t, MUC);
  for (const [a, q] of [[-17, 62], [17, 62], [-14, 96], [15, 92]]) bot(t, cx + a - 6, cx + a + 6, min(t.h - 2, q), a + 20); // prettier-ignore
  return v;
}
