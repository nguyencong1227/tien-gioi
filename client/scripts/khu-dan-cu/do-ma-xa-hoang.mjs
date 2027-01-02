// Đồ và mốc cảnh của Ma Xà Hoang mở rộng (QUYET_DINH_M3 mục 131, 144; thẻ KC-66): mỗi khu mới một nhóm để nhìn là biết đang ở đâu.
// Cùng quy ước với `do-ho-lam-hai.mjs`: nửa cỡ, một ô = 16 điểm, chân hình là GIỮA CẠNH ĐÁY. Bản mẫu, chưa vào game. Không có chữ trên hình.
import { bam } from "../canh-quan/net.mjs";
import { MUC, to } from "../ky-canh/do-tran.mjs";
import { hop, maiVo, vien } from "../ky-canh/net-chung.mjs";
import { DA, DAT, DONG, GO, VAI, XUONG, da, daLo, dayLeo, go, goDat, reu, vui, xuong } from "./net-canh.mjs"; // prettier-ignore
import { chon, den, O } from "./nha-vung.mjs";

const { abs, ceil, cos, floor, hypot, max, min, PI, round, sin } = Math;
/** Đá rắn cổ: xám ngả lục, sáng ngà ở vảy lưng. */
const DA_XA = [0x252c2c, 0x3c4843, 0x586659, 0x7b8a72, 0xa3ae8e, 0xccd0b0];
const VAY = [0x18302a, 0x28533e, 0x3f7c50, 0x6aa862, 0xb0d888];
const NGOC = [0x6a2c10, 0xc4641c, 0xf4b23c, 0xfff0a0];
const TO = [0x7c8296, 0xaab0c0, 0xd2d6de, 0xf0f2f4, 0xffffff];
const DATN = [0x5c4434, 0x86664a, 0xab8762, 0xcbaa80, 0xe6cca4];
const ROM = [0x54401f, 0x80642e, 0xa98a44, 0xcdb066, 0xe8d494];
const THAN = [0x17151a, 0x26222a, 0x3a343c, 0x544c52, 0x746a6c];
const NGOI = [0x2a2428, 0x40363a, 0x5c4e50, 0x7c6c6a, 0x9c8c86];
const TRO = [0x4a464a, 0x6c6868, 0x928e8a, 0xb8b4ac];
const DOC = [0x35512c, 0x5f8c34, 0x9cc848, 0xe0f490];

const ong = (t, ds, mau, day = 4) => t.khoi(ds.slice(1).map((b, i) => [...ds[i], ...b]), mau, { day }); // prettier-ignore
const lang =
  (R, a = 0.4, b = 3.4) =>
  (_p, _q, s) =>
    chon(R, a + s * b);
/** Quầng sáng mềm quanh (x, y), vẽ sau viền, không đè lên hình. */
const quang = (t, x, y, r, mau, dam = 0.45) => {
  for (let b = -r; b <= r; b++)
    for (let a = -r; a <= r; a++) {
      const k = hypot(a, b) / r;
      if (k < 1 && !t.dac(round(x + a), round(y + b)))
        t.phu(x + a, y + b, mau, (1 - k) ** 1.4 * dam);
    }
};
/**
 * Thân rắn có vảy qua các nút `[x, y, r]` (nối cong mềm): vảy so le chạy dọc thân, sống lưng sáng, bụng khía ngang.
 * `R` là dải màu, `co` là cỡ vảy, `phia` = 1 thì bụng nằm bên phải chiều đi, -1 bên trái, 0 không thấy bụng; `vo` là phần vảy bong.
 */
const than = (t, nut, R, { co = 4, phia = 0, vo = 0, hat = 1, ghi = null } = {}) => {
  const mau_ = [];
  const lay = (i) => nut[max(0, min(nut.length - 1, i))];
  let dai = 0;
  for (let i = 0; i + 1 < nut.length; i++) {
    const [a, b, c, d] = [lay(i - 1), lay(i), lay(i + 1), lay(i + 2)];
    const n = ceil(hypot(c[0] - b[0], c[1] - b[1]));
    for (let k = 0; k < n; k++) {
      const u = k / n;
      const P = [0, 1, 2].map((j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * u + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * u * u + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * u ** 3)); // prettier-ignore
      const truoc = mau_.at(-1);
      if (truoc) dai += hypot(P[0] - truoc[0], P[1] - truoc[1]);
      mau_.push([P[0], P[1], max(0.6, P[2]), dai]);
    }
  }
  mau_.push([...nut.at(-1), dai + 1]);
  const [x0, y0, x1, y1] = t.hop(mau_, max(...nut.map((m) => m[2])) + 1);
  // mỗi điểm thuộc mẫu gần nhất (tính theo bán kính); chỉ quét quanh từng mẫu nên thân dài vẫn nhanh
  const rong = x1 - x0 + 1;
  const gan = new Float64Array(rong * (y1 - y0 + 1)).fill(9);
  const cua = new Int32Array(gan.length);
  for (const [i, [a, b, r]] of mau_.entries())
    for (let y = max(y0, ceil(b - r)); y <= min(y1, b + r); y++)
      for (let x = max(x0, ceil(a - r)); x <= min(x1, a + r); x++) {
        const o = (y - y0) * rong + x - x0;
        const k = hypot(x - a, y - b) / r;
        if (k < gan[o]) [gan[o], cua[o]] = [k, i];
      }
  for (let y = y0; y <= y1; y++)
    for (let x = x0; x <= x1; x++) {
      const [tot, j] = [gan[(y - y0) * rong + x - x0], cua[(y - y0) * rong + x - x0]];
      if (tot > 1) continue;
      const [cx, cy, r, l] = mau_[j];
      const [p, q] = [mau_[max(0, j - 1)], mau_[min(mau_.length - 1, j + 1)]];
      const g = hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const u = ((x - cx) * (p[1] - q[1]) + (y - cy) * (q[0] - p[0])) / g / r; // -1..1 ngang thân
      const sang = 0.62 - ((x - cx) * 0.42 + (y - cy) * 0.78) / r / 1.7 - max(0, tot - 0.72) * 0.9;
      const w = u * r;
      let m;
      if (phia && u * phia > 0.42) m = 1.4 + sang * 3.6 - (floor(l) % co === 0 ? 1.5 : 0);
      else {
        const hang = floor((w + 90) / (co * 0.8));
        const o = (l + (hang % 2) * co * 0.5) % co;
        const v = (w + 90) % (co * 0.8);
        m = 0.3 + sang * 4.6 + (o < 1 || v < 0.8 ? -1.15 : o < 2.1 ? 0.7 : 0);
        if (bam(hang, floor((l + (hang % 2) * co * 0.5) / co), hat) < vo) m = sang * 2.4;
      }
      t.px(x, y, chon(R, m));
      ghi?.(x, y, l);
    }
};
/** Đầu rắn nhìn nghiêng ở (x, y), dài `c`, quay về phía `n`; `mat` = màu mắt. */
const dauNho = (t, x, y, c, n, R, mat = NGOC[2], luoi = true) => {
  t.khoi([[x, y, c * 0.42, x + n * c * 0.72, y + c * 0.1, c * 0.24]], lang(R, 0.9, 3.6), { day: max(2, c * 0.3) }); // prettier-ignore
  t.net([[x + n * c * 0.25, y + c * 0.24], [x + n * c * 0.92, y + c * 0.2]], R[0]); // prettier-ignore
  t.px(round(x + n * c * 0.32), round(y - c * 0.08), mat);
  if (c > 10) t.px(round(x + n * (c * 0.32 + 1)), round(y - c * 0.08), mat);
  if (luoi) {
    const [a, b] = [x + n * (c * 0.98), y + c * 0.2];
    t.net([[a, b], [a + n * 3, b + 1]], VAI[3]); // prettier-ignore
    t.px(a + n * 4, b, VAI[3]);
    t.px(a + n * 4, b + 2, VAI[3]);
  }
};

// ------------------------------------------------------------------ ĐẦM XÀ QUẬT
/** Cầu ván ọp ẹp trên đầm, đi ngang, dài `dai` ô: cọc lệch, ván cong, `hat` 2 thủng một quãng giữa. Đặt liền thì đầu ván nối nhau. */
export function cauVan(dai = 4, hat = 1) {
  const w = dai * O;
  const t = to(w + 6, 36);
  const y = t.h - 14;
  for (let x = 8; x < w; x += 20) for (const b of [-9, 5]) ong(t, [[x + 2, y + b + 5, 2.4], [x + 2 + (bam(x, b, hat) - 0.5) * 3, y + b - 5 - bam(x, 3, hat) * 4, 2]], go, 2); // prettier-ignore
  for (const b of [-7, 6]) hop(t, 3, y + b, w + 2, y + b + 1, (_p, q) => GO[q === y + b ? 1 : 0]);
  for (let i = 0; i * 5 < w - 2; i++) {
    const [x, lech] = [3 + i * 5, (bam(i, 7, hat) - 0.5) * 3];
    const giua = abs(i * 5 - w / 2) < 9;
    if (hat === 2 && giua && bam(i, 2, 5) < 0.75) continue;
    const gay = bam(i, 5, hat) > 0.84 ? 6 : 0;
    hop(t, x, round(y - 9 + lech + gay), x + 3, round(y + 8 + lech * 0.4), (p, q) => chon(GO, (p === x ? 4 : 3) - (bam(p, q >> 2, 9) > 0.72 ? 1 : 0) - (bam(i, 1, hat) > 0.7 ? 0.8 : 0))); // prettier-ignore
  }
  reu(t, hat + 4, 0.25);
  return vien(t, MUC);
}

/** Cọc canh đầm: 1 = sọ rắn và dải vải, 2 = bùa vải và chuông, 3 = rắn sống quấn cọc. */
export function cocDam(hat = 1) {
  const t = to(40, 66);
  const [x, y] = [20, t.h - 5];
  const ng = [2, -3, 1][hat - 1];
  ong(t, [[x, y - 1, 3], [x + ng * 0.4, y - 24, 2.6], [x + ng, y - 48, 2]], go, 3); // prettier-ignore
  if (hat === 1) {
    t.khoi([[x + 1, y - 50, 6.4, x + 8, y - 45, 3.2], [x - 3, y - 48, 4]], xuong, { day: 4 }); // prettier-ignore
    for (const [a, b] of [[2, -50], [3, -50], [2, -49], [3, -49]]) t.px(x + a, y + b, MUC); // prettier-ignore
    for (const a of [6, 10]) t.net([[x + a, y - 43], [x + a - 1, y - 38]], XUONG[3]); // prettier-ignore
    t.da([[x - 2, y - 41], [x + 4, y - 40], [x + 9, y - 22], [x + 5, y - 25], [x + 2, y - 20]], (p, q) => chon(VAI, 2.4 - ((p + q) % 5 < 2 ? 1 : 0))); // prettier-ignore
  } else if (hat === 2) {
    ong(t, [[x - 11, y - 42, 1.7], [x + 7, y - 45, 1.7]], go, 2); // prettier-ignore
    for (const [a, d] of [[-10, 14], [-6, 19], [3, 13]]) t.da([[x + a - 2, y - 41], [x + a + 2, y - 41], [x + a + 2, y - 41 + d], [x + a, y - 43 + d], [x + a - 2, y - 41 + d]], (_p, q) => chon(ROM, q % 6 < 2 ? 1.6 : 3.4)); // prettier-ignore
    t.khoi([[x + 7, y - 38, 1.6, x + 7, y - 35, 3]], lang(DONG, 0.6, 3), { day: 2 });
    t.net([[x + 7, y - 44], [x + 7, y - 39]], DONG[1]); // prettier-ignore
  } else {
    for (const [a, b] of [[-1, -10], [0, -21], [0, -32]]) than(t, [[x - 6 + a, y + b + 3, 2.4], [x + a, y + b + 1, 3], [x + 6 + a, y + b - 3, 2.4]], VAY, { co: 3 }); // prettier-ignore
    than(t, [[x + 6, y - 35, 2.4], [x + 7, y - 41, 2.6], [x + 1, y - 46, 2.8], [x + 1, y - 52, 2.8]], VAY, { co: 3, phia: 1 }); // prettier-ignore
    dauNho(t, x + 1, y - 54, 9, 1, VAY);
  }
  goDat(t, x, y, 8);
  return vien(t, MUC);
}

/** Ổ trứng rắn: vành bùn lẫn cành khô, trứng ngà đốm lục; 2 = có quả nở, rắn con ló đầu. */
export function oTrung(hat = 1) {
  const t = to(56, 39);
  const [x, y] = [28, t.h - 9];
  const vanh = (truoc) => {
    for (let i = 0; i < 46; i++) {
      const g = (i / 46) * PI * 2;
      if (sin(g) > 0 !== truoc) continue;
      const [a, b] = [x + cos(g) * 20, y - 3 + sin(g) * 7];
      const r = g + PI / 2 + (bam(i, 3, hat) - 0.5) * 1.3;
      t.net([[a - cos(r) * 5, b - sin(r) * 2.4 + 1], [a + cos(r) * 5, b + sin(r) * 2.4 - 1]], GO[1 + floor(bam(i, 1, hat) * 4)]); // prettier-ignore
    }
  };
  for (let b = -8; b <= 8; b++) for (let a = -22; a <= 22; a++) if (hypot(a / 22, b / 8) < 1) t.px(x + a, y - 2 + b, chon(DAT, hypot(a / 18, b / 6) < 1 ? 0 : 1.6 - b * 0.1 + bam(a >> 1, b, 3) * 0.6)); // prettier-ignore
  vanh(false);
  for (const [i, [a, b, r]] of [
    [-10, -4, 5],
    [0, -7, 5.4],
    [10, -4, 5],
    [-4, 0, 5],
    [6, 1, 5],
  ].entries()) {
    // prettier-ignore
    const no = hat === 2 && i === 1;
    t.khoi([[x + a, y + b - (no ? 0 : 2), r * 0.78, x + a, y + b + 1, r * 0.9]], (p, q, s) => (bam(p >> 1, q >> 1, i + 4) > 0.86 ? DOC[1] : chon(XUONG, 0.9 + s * 2.6)), { day: 4 }); // prettier-ignore
    if (!no) continue;
    for (let p = -4; p <= 4; p++) t.px(x + a + p, y + b - 4 + (abs(p) % 2), MUC);
    than(t, [[x + a, y + b - 3, 1.8], [x + a + 1, y + b - 9, 2], [x + a + 1, y + b - 12, 2]], VAY, { co: 3 }); // prettier-ignore
    dauNho(t, x + a + 1, y + b - 14, 7, 1, VAY);
  }
  vanh(true);
  return vien(t, MUC);
}

/** Xác rắn lột: vỏ vảy bạc trong mờ vắt qua gốc cây mục. */
export function xacLot() {
  const t = to(86, 50);
  const y = t.h - 7;
  ong(t, [[38, y - 6, 11], [39, y - 15, 9], [37, y - 24, 8.4]], go, 6); // prettier-ignore
  for (const [a, b] of [[24, 0], [52, 1]]) ong(t, [[38, y - 5, 5], [a, y + b, 2.6]], go, 3); // prettier-ignore
  for (let b = -3; b <= 3; b++) for (let a = -8; a <= 8; a++) if (hypot(a / 8.4, b / 3.4) < 1) t.px(37 + a, y - 31 + b, GO[floor(hypot(a, b * 2.4)) % 3 === 0 ? 2 : 4]); // prettier-ignore
  const VO = [0x848a78, 0xa8ae98, 0xc8ccb4, 0xe2e4d0, 0xf6f6e8];
  than(t, [[8, y - 1, 2.4], [20, y - 5, 5], [30, y - 21, 6], [40, y - 32, 6.4], [51, y - 21, 6], [60, y - 5, 5.4], [70, y - 1, 4.4], [78, y - 4, 2.2]], VO, { co: 5, phia: 1, vo: 0.12 }); // prettier-ignore
  reu(t, 3, 0.18);
  return vien(t, MUC);
}

// ------------------------------------------------------------------ LÀNG THỜ XÀ
/** Lòng trống của cổng làng (ô). */
export const LONG_LANG = 3;
/** Cổng làng: hai cột gỗ có rắn quấn ngược chiều, đầu chầu nhau trên xà, mái rơm, lồng đèn và chuỗi trứng khô. */
export function congLang() {
  const t = to(98, 92);
  const [cx, y] = [49, t.h - 5];
  for (const n of [-1, 1]) {
    const x = cx + n * 34;
    hop(t, x - 7, y - 4, x + 7, y, (p, q) => DA[q === y - 4 ? 5 : p % 6 === 0 ? 1 : n * (p - x) > 2 ? 2 : 3]); // prettier-ignore
    ong(t, [[x, y - 5, 4.4], [x, y - 62, 4]], go, 4); // prettier-ignore
  }
  hop(t, cx - 44, y - 63, cx + 44, y - 59, (p, q) => chon(GO, q === y - 63 ? 4 : q === y - 59 ? 0 : 2 + (bam(p >> 3, q, 2) - 0.5))); // prettier-ignore
  for (let q = y - 82; q <= y - 64; q++) {
    const k = (q - y + 82) / 18;
    for (let p = -ceil(20 + k * 27); p <= 20 + k * 27; p++) {
      const le = k > 0.86 && bam(p + 60, 4, 1) < (k - 0.86) * 5;
      if (!le) t.px(cx + p, q, chon(ROM, 1 + bam(p + 60, q >> 3, 6) * 2.4 + (q % 6 < 1 ? -1 : 0.3) - (p > 0 ? 0.5 : 0) - (k < 0.1 ? -1 : 0))); // prettier-ignore
    }
  }
  for (const n of [-1, 1]) {
    const x = cx + n * 34;
    for (let i = 0; i < 4; i++) than(t, [[x - n * 6, y - 10 - i * 13, 2.8], [x, y - 13 - i * 13, 3.6], [x + n * 6, y - 18 - i * 13, 2.8]], VAY, { co: 4 }); // prettier-ignore
    than(t, [[x + n * 6, y - 57, 3], [x + n * 2, y - 66, 3.6], [x - n * 8, y - 68, 3.8], [x - n * 15, y - 75, 3.8]], VAY, { co: 4, phia: n }); // prettier-ignore
    dauNho(t, x - n * 17, y - 77, 12, -n, VAY);
    den(t, cx + n * 24, y - 48);
  }
  t.khoi([[cx, y - 78, 3.4]], lang(NGOC, 0.6, 2.8), { day: 3 });
  t.net(
    [-29, -14, 0, 14, 29].map((p) => [cx + p, y - 58 + cos(p * 0.05) * 4]),
    GO[1],
  );
  for (let p = -20; p <= 20; p++) if (p % 7 === 0) t.khoi([[cx + p, y - 56 + cos(p * 0.05) * 4, 1.6]], lang(XUONG, 1, 2.4), { day: 1 }); // prettier-ignore
  const v = vien(t, MUC);
  quang(v, cx, y - 78, 12, NGOC[2], 0.4);
  return v;
}

/** Miếu làng (khối chặn 5x3 ô): nền đá, vách đất nện sơn vòng vảy, mái rơm hai tầng, trong gian giữa có tượng rắn hổ mang bành và nến. */
export function mieuLang() {
  const t = to(112, 118);
  const [cx, y] = [56, t.h - 4];
  hop(t, cx - 43, y - 8, cx + 42, y, (p, q) => chon(DA, (q === y - 8 ? 5 : 3) - ((p + (q >> 2) * 5) % 13 === 0 || q === y - 4 ? 1.3 : 0))); // prettier-ignore
  const san = y - 9;
  hop(t, cx - 37, san - 38, cx + 36, san, (p, q) => {
    const m = 3.2 - (p > cx ? 0.7 : 0) + (bam(p >> 2, q >> 1, 2) - 0.5) * 0.8;
    const vay = q > san - 11 && q < san - 2;
    return vay ? VAY[(p + (floor(q / 3) % 2) * 3) % 6 < 1 || q % 3 === 0 ? 0 : p > cx ? 1 : 2] : chon(DATN, m); // prettier-ignore
  });
  // gian giữa tối, tượng rắn bành mang
  hop(t, cx - 16, san - 33, cx + 15, san, (_p, q) => (q > san - 3 ? 0x3a2420 : q < san - 26 ? 0x140f14 : 0x211820)); // prettier-ignore
  for (const a of [-18, 16]) hop(t, cx + a, san - 35, cx + a + 1, san, VAI[2]);
  hop(t, cx - 19, san - 36, cx + 18, san - 34, (_p, q) => VAI[q === san - 36 ? 3 : 1]);
  for (const [b, r] of [[-3, 10], [-8, 7.4]]) than(t, [[cx - r, san + b, 2.6], [cx, san + b + 1, 3.4], [cx + r, san + b, 2.6]], DONG, { co: 4 }); // prettier-ignore
  for (let b = 0; b <= 15; b++) {
    const r = 2.4 + sin(min(1, b / 15) * PI) ** 0.8 * 5.6;
    for (let a = -ceil(r); a <= r; a++) if (abs(a) <= r) t.px(cx + a, san - 11 - b, abs(a) < 2.2 ? DONG[b % 2 ? 3 : 2] : DONG[a < 0 ? 2 : 1]); // prettier-ignore
  }
  t.khoi([[cx, san - 27, 3.4]], lang(DONG, 1, 2.4), { day: 2 });
  for (const n of [-1, 1]) {
    t.px(cx + n * 2, san - 27, VAI[3]);
    hop(t, cx + n * 12 - 1, san - 6, cx + n * 12, san, XUONG[2]);
    for (const [b, c] of [[7, 1], [8, 2], [9, 3]]) t.px(cx + n * 12 - (n > 0 ? 1 : 0), san - b, NGOC[c]); // prettier-ignore
    ong(t, [[cx + n * 34, san, 3], [cx + n * 34, san - 38, 2.8]], go, 3); // prettier-ignore
  }
  // mái rơm hai tầng
  const rom = (yN, yD, a0, a1, h) => {
    for (let q = yN; q <= yD + 3; q++) {
      const k = min(1, (q - yN) / (yD - yN));
      const r = a0 + (a1 - a0) * k ** 0.8;
      for (let p = -ceil(r); p <= r; p++) {
        if (q > yD - 1 + bam(p + 70, h, 1) * 4) continue;
        const lop = (q + floor(bam((p + 70) >> 1, h, 4) * 3)) % 8;
        t.px(cx + p, q, chon(ROM, 0.8 + bam(p + 70, q >> 3, h) * 2.4 + (lop < 1 ? -1.2 : lop < 3 ? 0.8 : 0) - (p > 0 ? 0.5 : 0))); // prettier-ignore
      }
    }
  };
  rom(san - 62, san - 38, 26, 50, 3);
  hop(t, cx - 21, san - 68, cx + 20, san - 60, (p, q) =>
    chon(GO, q % 4 === 0 ? 0 : 1.6 + bam(p >> 2, q, 3)),
  );
  rom(san - 86, san - 67, 10, 33, 8);
  // rắn gỗ nằm vắt nóc, ngóc đầu
  than(t, [[cx - 24, san - 80, 1.4], [cx - 14, san - 88, 3], [cx, san - 88, 3.6], [cx + 10, san - 90, 3.4], [cx + 13, san - 95, 3.2]], VAY, { co: 4 }); // prettier-ignore
  dauNho(t, cx + 14, san - 97, 11, 1, VAY);
  for (const n of [-1, 1]) den(t, cx + (n > 0 ? 40 : -42), san - 32);
  return vien(t, MUC);
}

/** Trâu đá đầu làng, rắn đá quấn cổ: 1 = nằm quay trái, 2 = quay phải, mất một sừng. */
export function trauDa(hat = 1) {
  const t = to(70, 50);
  const n = hat % 2 ? -1 : 1;
  const X = (a) => 34.5 + n * a;
  const y = t.h - 4;
  hop(t, 6, y - 5, 63, y, (p, q) => chon(DA, (q === y - 5 ? 5 : 2.6) - (p % 15 === 0 ? 1.4 : 0) - (p > 42 ? 0.6 : 0))); // prettier-ignore
  t.khoi([[X(-16), y - 15, 10, X(6), y - 17, 10.4], [X(-22), y - 9, 5, X(-12), y - 8, 4], [X(4), y - 8, 4.4, X(18), y - 7, 3]], da, { day: 8 }); // prettier-ignore
  t.khoi([[X(12), y - 24, 6.6, X(20), y - 19, 4.6], [X(21), y - 17, 4]], da, { day: 5 }); // prettier-ignore
  const S = hat === 2 ? [[1, 7]] : [[1, 11], [-1, 11]]; // prettier-ignore
  for (const [h, c] of S) ong(t, [[X(12 + h), y - 29, 2.4], [X(9 + h * 7), y - 32, 2], [X(6 + h * 6), y - 31 - c * 0.9, 0.8]], lang(DA, 1.4, 3.8), 2); // prettier-ignore
  if (hat === 2) hop(t, round(X(7)) - 1, y - 31, round(X(7)) + 1, y - 29, DA[5]);
  t.px(round(X(17)), y - 24, MUC);
  t.px(round(X(18)), y - 24, MUC);
  t.px(round(X(24)), y - 18, MUC);
  than(t, [[X(0), y - 28, 2], [X(5), y - 20, 3], [X(10), y - 11, 3], [X(13), y - 9, 2.4]], DA_XA, { co: 3 }); // prettier-ignore
  reu(t, hat + 1, 0.35);
  return vien(t, MUC);
}

/** Đồ trong làng: 1 = chum rượu rắn xếp đôi, 2 = giàn phơi da rắn, 3 = lồng tre nhốt rắn. */
export function doLang(hat = 1) {
  const t = to([48, 64, 44][hat - 1], [40, 52, 42][hat - 1]);
  const y = t.h - 4;
  if (hat === 1) {
    const GOM = [0x3a2420, 0x66402e, 0x94603c, 0xbc8654, 0xe0b480];
    for (const [x, b, c] of [
      [14, -1, 1],
      [33, 1, 1.12],
    ]) {
      // prettier-ignore
      t.khoi([[x, y + b - 6 * c, 7.4 * c, x, y + b - 15 * c, 8.4 * c]], (p, q, s) => chon(GOM, 0.2 + s * 4 - (q === round(y + b - 13 * c) ? 1 : 0)), { day: 6 }); // prettier-ignore
      hop(t, round(x - 5), round(y + b - 27 * c), round(x + 5), round(y + b - 23 * c), (p, q) => chon(VAI, q < y + b - 25.5 * c ? 3 : p % 3 === 0 ? 0.6 : 2)); // prettier-ignore
      than(t, [[x - 6, y + b - 12, 1.4], [x, y + b - 9, 1.8], [x + 5, y + b - 13, 1.6]], VAY, { co: 3 }); // prettier-ignore
    }
  } else if (hat === 2) {
    for (const x of [7, 56]) ong(t, [[x, y, 2.4], [x, y - 42, 2]], go, 2); // prettier-ignore
    ong(t, [[3, y - 40, 1.8], [61, y - 39, 1.8]], go, 2); // prettier-ignore
    for (const [i, [x, d]] of [[17, 31], [28, 25], [38, 33], [48, 22]].entries()) than(t, [[x, y - 40, 3.2], [x + 1, y - 40 + d * 0.5, 4], [x - 1, y - 40 + d, 1]], [VAY, DATN, DA_XA, VAY][i], { co: 4, hat: i }); // prettier-ignore
  } else {
    hop(t, 5, y - 26, 38, y - 2, 0x1c1a1c);
    than(t, [[10, y - 7, 2], [18, y - 5, 3.4], [28, y - 7, 3.4], [31, y - 13, 3], [24, y - 15, 2.8]], VAY, { co: 4 }); // prettier-ignore
    dauNho(t, 21, y - 16, 8, -1, VAY, NGOC[2], false);
    for (let x = 5; x <= 38; x += 5) hop(t, x, y - 26, x + 1, y, (p) => ROM[p === x ? 4 : 2]);
    for (const q of [y - 28, y - 14, y - 2]) hop(t, 3, q, 41, q + 2, (p, b) => ROM[b === q ? 4 : p % 9 < 1 ? 0 : 2]); // prettier-ignore
    ong(t, [[16, y - 29, 1.2], [21, y - 34, 1.2], [27, y - 29, 1.2]], go, 1); // prettier-ignore
  }
  return vien(t, MUC);
}

// ------------------------------------------------------------------ CHÍN MIẾU TRO
/** Miếu cháy (khối chặn 5x3 ô), nền đá còn nguyên, ba mức đổ: 1 = còn mái thủng, 2 = mất mái trơ kèo, 3 = chỉ còn cột than và tượng rắn đen. */
export function mieuChay(muc = 1) {
  const t = to(108, [96, 92, 70][muc - 1]);
  const [cx, y] = [54, t.h - 5];
  const cot = (a, c, d = 0) =>
    ong(t, [[cx + a, san, 3.2], [cx + a + d, san - c, 2.6]], (p, q, s) => (q < san - c + 2 ? THAN[0] : bam(p, q >> 1, 4) > 0.95 && q > san - 16 ? NGOC[1] : chon(THAN, 0.4 + s * 3.4)), 3); // prettier-ignore
  hop(t, cx - 46, y - 8, cx + 45, y, (p, q) => chon(DA, (q === y - 8 ? 4.4 : 2.4) - ((p + (q >> 2) * 5) % 13 === 0 || q === y - 4 ? 1.2 : 0) - bam(p >> 3, q >> 2, 8) * 1.3)); // prettier-ignore
  const san = y - 9;
  const vach = (a0, a1, cao) => {
    for (let a = a0; a <= a1; a++) {
      const c = cao(a) - bam((a + 60) >> 2, muc, 5) * 7;
      for (let q = ceil(san - c); q <= san; q++) {
        const k = (san - q) / 36;
        t.px(cx + a, q, chon(DATN, 2.5 - k * 2.3 - (a > 0 ? 0.5 : 0) + (bam((a + 60) >> 1, q >> 1, 6) - 0.5) * 1.4)); // prettier-ignore
      }
    }
  };
  if (muc === 1) vach(-38, 36, (a) => (a < 12 ? 38 : 38 - (a - 12) * 0.8));
  else if (muc === 2)
    vach(-38, 36, (a) => (a < -14 ? 30 + a * 0.3 : a > 16 ? 12 + (a - 16) * 0.5 : 6));
  else vach(-38, -12, (a) => 4 + (-12 - a) * 0.5);
  if (muc === 1) {
    hop(t, cx - 15, san - 29, cx + 14, san, 0x120f14);
    for (const a of [-17, 15]) hop(t, cx + a, san - 31, cx + a + 1, san, THAN[3]);
  }
  // tượng rắn cháy đen giữa gian
  if (muc > 1)
    hop(t, cx - 12, san - 6, cx + 11, san, (p, q) => chon(DA, q === san - 6 ? 3.6 : 1.4));
  const yT = san - (muc > 1 ? 7 : 1);
  than(t, [[cx - 9, yT - 2, 2.4], [cx, yT - 1, 3.6], [cx + 8, yT - 4, 3], [cx + 1, yT - 8, 3], [cx - 2, yT - 14, 3], [cx + 1, yT - 20, 2.6]], THAN, { co: 4 }); // prettier-ignore
  dauNho(t, cx + 1, yT - 22, 9, muc === 2 ? -1 : 1, THAN, NGOC[2], false);
  if (muc === 1) for (const a of [-44, 43]) cot(a, 40);
  if (muc === 2) for (const [a, c, d] of [[-44, 52, 0], [-20, 50, 1], [22, 46, -2], [44, 34, 4]]) cot(a, c, d); // prettier-ignore
  if (muc === 3) for (const [a, c, d] of [[-44, 34, -2], [-18, 16, 1], [24, 40, 3], [44, 11, 0]]) cot(a, c, d); // prettier-ignore
  const keo = (ds) => ong(t, ds, lang(THAN, 0.3, 3.4), 3);
  if (muc === 1) {
    keo([[cx - 30, san - 46, 2.2], [cx, san - 64, 2.2], [cx + 32, san - 43, 2.2]]); // prettier-ignore
    maiVo(t, { NGOI, DONG: [THAN[0], THAN[1], THAN[2], THAN[3], THAN[4]] }, cx, 50, san - 37, san - 64, 6, 18, 0.55, 7); // prettier-ignore
  } else if (muc === 2) {
    keo([[cx - 48, san - 50, 2.4], [cx + 24, san - 47, 2.4]]); // prettier-ignore
    keo([[cx - 44, san - 50, 2.2], [cx - 12, san - 70, 2.4], [cx + 22, san - 48, 2]]); // prettier-ignore
    keo([[cx - 12, san - 70, 2], [cx - 12, san - 50, 2]]); // prettier-ignore
    keo([[cx + 20, san - 40, 2.2], [cx + 40, san - 2, 2.6]]); // prettier-ignore
  } else keo([[cx + 15, san - 13, 2.2], [cx + 37, san - 1, 2.6]]); // prettier-ignore
  // tro vùi ven nền, than còn đỏ
  vui(t, cx - 50, cx - 16, y, 7, TRO, muc);
  vui(t, cx + 14, cx + 50, y, 9, TRO, muc + 3);
  for (let i = 0; i < 9; i++) {
    const a = bam(i, muc, 31) < 0.5 ? -46 + bam(i, 1, 32) * 28 : 18 + bam(i, 1, 32) * 28;
    const q = round(y - 1 - bam(i, 2, 33) * 4);
    t.px(round(cx + a), q, NGOC[1 + (i % 2)]);
    t.px(round(cx + a) + 1, q, NGOC[1]);
  }
  return vien(t, MUC);
}

/** Lư hương tro: đỉnh đá ba chân, rắn làm quai; 1 = còn khói hương đỏ, 2 = đổ nghiêng, tro tràn. */
export function luTro(hat = 1) {
  const t = to(50, 52);
  const [x, y] = [25, t.h - 5];
  if (hat === 2) {
    // đổ nằm: miệng quay sang phải, ba chân chổng sang trái
    for (const [b, d] of [[-15, -19], [-9, -10], [-4, -2]]) ong(t, [[13, y + b, 3.2], [3.6, y + d, 2]], lang(DA_XA, 0.6, 3.8), 2); // prettier-ignore
    t.khoi([[17, y - 13, 8.4, 17, y - 8, 8.2]], lang(DA_XA, 0.2, 4.6), { day: 7 });
    than(t, [[14, y - 19, 1.8], [18, y - 25, 2], [25, y - 25, 2], [28, y - 22, 1.8]], DA_XA, { co: 3 }); // prettier-ignore
    for (let b = -12; b <= 12; b++) for (let a = -5; a <= 5; a++) if (hypot(a / 5, b / 12) < 1) t.px(27 + a, y - 11 + b, hypot((a - 0.6) / 3.2, b / 9.6) < 1 ? (b > 3 ? TRO[2] : 0x16151a) : DA_XA[a < 0 ? 5 : 3]); // prettier-ignore
    vui(t, 26, 48, y, 6, TRO, 2);
    for (const [a, b] of [[36, -3], [41, 0]]) t.net([[a, y + b], [a + 7, y + b - 2]], VAI[2]); // prettier-ignore
  } else {
    for (const a of [-9, 0, 9]) ong(t, [[x + a * 0.8, y - 9, 3.2], [x + a, y - 1, 2.2]], lang(DA_XA, 0.4, 3.8), 2); // prettier-ignore
    t.khoi([[x - 5, y - 15, 8.4, x + 5, y - 15, 8.4]], lang(DA_XA, 0.2, 4.6), { day: 7 });
    hop(t, x - 15, y - 25, x + 14, y - 22, (p, q) =>
      chon(DA_XA, q === y - 25 ? 5 : p > x ? 1.6 : 3),
    );
    hop(t, x - 12, y - 26, x + 11, y - 25, (p) => TRO[1 + (p % 3)]);
    for (const [a, c] of [
      [-6, 11],
      [0, 14],
      [5, 9],
    ]) {
      // prettier-ignore
      t.net([[x + a, y - 26], [x + a, y - 26 - c]], VAI[2]); // prettier-ignore
      t.px(x + a, y - 27 - c, NGOC[2]);
    }
    for (const n of [-1, 1]) {
      than(t, [[x + n * 11, y - 12, 1.8], [x + n * 17, y - 15, 2], [x + n * 18, y - 22, 2], [x + n * 15, y - 28, 2]], DA_XA, { co: 3 }); // prettier-ignore
      dauNho(t, x + n * 15, y - 30, 7, n, DA_XA, NGOC[2], false);
    }
  }
  return vien(t, MUC);
}

// ------------------------------------------------------------------ BÀN XÀ CỔ MIẾU
/** Lòng trống dưới cằm rắn đá (ô). */
export const LONG_CAM = 3;
/** Đầu rắn đá khổng lồ gác trên hai trụ vách, lối vào miếu luồn dưới cằm, giữa hai nanh. */
export function dauRanDa() {
  const t = to(140, 132);
  const [cx, y] = [70, t.h - 5];
  // hai khúc thân dựng hai bên làm trụ
  for (const n of [-1, 1]) {
    than(t, [[cx + n * 46, y - 12, 15], [cx + n * 49, y - 40, 15], [cx + n * 40, y - 70, 17], [cx + n * 18, y - 92, 20]], DA_XA, { co: 7, phia: -n, vo: 0.07, hat: n + 4 }); // prettier-ignore
    hop(t, cx + n * 46 - 17, y - 5, cx + n * 46 + 17, y, (p, q) => chon(DA, (q === y - 5 ? 4.6 : 2.4) - (p % 12 === 0 ? 1.3 : 0))); // prettier-ignore
  }
  // đầu: hộp sọ dẹt, má bạnh, mõm vát xuống
  const nua = (b) =>
    b < 20 ? 10 + 31 * sin((b / 20) * (PI / 2)) ** 0.62 : 41 - 15 * ((b - 20) / 42) ** 1.5;
  for (let b = 0; b <= 62; b++)
    for (let a = -ceil(nua(b)); a <= nua(b); a++) {
      if (abs(a) > nua(b)) continue;
      const u = a / nua(b);
      const [hx, hy] = [a + (floor(b / 6) % 2) * 4 + 80, b];
      let m = 4 - (u + 0.35) ** 2 * 2 - (b > 44 ? (b - 44) * 0.05 : 0) + (b < 4 ? 0.8 : 0);
      if (b < 42 && (hx % 8 < 1 || hy % 6 === 0)) m -= 1.1;
      if (bam((a + 80) >> 2, b >> 2, 3) > 0.9) m -= 0.9;
      if (abs(a) < 2 && b > 6 && b < 50) m += 0.9;
      t.px(cx + a, y - 114 + b, chon(DA_XA, m));
    }
  const Y = (b) => y - 114 + b;
  for (const n of [-1, 1]) {
    // gờ mày và mắt
    t.da([[cx + n * 9, Y(27)], [cx + n * 33, Y(14)], [cx + n * 36, Y(20)], [cx + n * 12, Y(33)]], DA_XA[n < 0 ? 5 : 4]); // prettier-ignore
    for (let b = -6; b <= 6; b++)
      for (let a = -10; a <= 10; a++) {
        // prettier-ignore
        const [p, q] = [a * 0.9 + n * b * 0.45, b - n * a * -0.4];
        const d = hypot(p / 9, q / 4.4);
        if (d < 1.12) t.px(cx + n * 24 + a, Y(28) + b, d > 0.88 ? MUC : abs(p) < 1.3 ? MUC : NGOC[d < 0.45 ? 3 : d < 0.72 ? 2 : 1]); // prettier-ignore
      }
    t.da(
      [
        [cx + n * 5, Y(47)],
        [cx + n * 10, Y(44)],
        [cx + n * 9, Y(49)],
      ],
      MUC,
    ); // lỗ mũi // prettier-ignore
  }
  // mép miệng và nanh chĩa xuống, chừa quá đầu người
  for (let a = -25; a <= 25; a++) for (let b = 0; b < 5; b++) t.px(cx + a, Y(58) + b + round(abs(a) * -0.12), b < 1 ? DA_XA[5] : b < 4 ? 0x3c1a20 : DA_XA[1]); // prettier-ignore
  for (const n of [-1, 1]) for (const [a, c, r] of [[19, 15, 3.4], [9, 7, 2.2]]) t.da([[cx + n * a - r, Y(57)], [cx + n * a + r, Y(57)], [cx + n * (a - 1), Y(57) + c]], (p) => XUONG[p < cx + n * a ? 3 : 2]); // prettier-ignore
  // chỏm sừng gãy, rêu, dây leo
  for (const [n, c] of [[-1, 14], [1, 7]]) ong(t, [[cx + n * 20, Y(5), 4.6], [cx + n * (22 + c * 0.3), Y(5) - c, c > 9 ? 1.4 : 3.4]], lang(DA_XA, 0.9, 4), 3); // prettier-ignore
  reu(t, 5, 0.34);
  for (const [a, b, d] of [[-38, 22, 26], [37, 26, 18], [-52, 62, 22], [54, 74, 24], [-30, 50, 13]]) dayLeo(t, cx + a, Y(b), d); // prettier-ignore
  daLo(t, [[6, 3.4], [134, 3]], y); // prettier-ignore
  const v = vien(t, MUC);
  return v;
}

/** Khúc thân rắn đá, chặn 3 ô ngang: 1 = gò lưng, 2 = nứt toác lòi lõi đá, 3 = thấp, cát vùi, 4 = chóp đuôi. Xếp so le nhau thành vòng cuộn. */
export function khucRan(hat = 1) {
  const t = to(72, 60);
  const y = t.h - 5;
  const NUT = [
    [[9, y - 9, 11], [24, y - 22, 15], [44, y - 24, 16], [62, y - 11, 12]],
    [[9, y - 11, 12], [26, y - 21, 15], [46, y - 20, 15], [62, y - 10, 11]],
    [[9, y - 7, 9], [26, y - 13, 13], [46, y - 13, 13], [63, y - 7, 9]],
    [[10, y - 9, 11], [27, y - 15, 11.5], [44, y - 12, 8], [56, y - 15, 5.6], [60, y - 28, 3.6], [55, y - 38, 1.2]],
  ][hat - 1]; // prettier-ignore
  than(t, NUT.map(([a, b, r]) => [min(max(a, r + 1), t.w - r - 2), b, r]), DA_XA, { co: 7, phia: 1, vo: 0.06, hat }); // prettier-ignore
  if (hat === 2) {
    const mep = (q) => 35 + sin(q * 0.5) * 2 + (bam(q >> 1, 2, 7) - 0.5) * 5;
    for (let q = y - 40; q < y; q++) {
      const r = 2 + (y - q) * 0.14;
      for (let p = floor(mep(q) - r); p <= mep(q) + r; p++) if (t.dac(p, q)) t.px(p, q, p < mep(q) - r + 1.4 ? DA_XA[5] : chon(DA, bam(p >> 1, q >> 1, 5) * 1.6)); // prettier-ignore
    }
    daLo(t, [[30, 3], [39, 3.6], [46, 2.2]], y); // prettier-ignore
  }
  // mặt đất nuốt chân: cắt phẳng rồi đắp đất
  for (let q = y + 1; q < t.h; q++) for (let p = 0; p < t.w; p++) t.s.set(p, q, 0, 0);
  vui(t, 3, 68, y, hat === 3 ? 7 : 3.4, DAT, hat);
  reu(t, hat + 6, 0.38);
  return vien(t, MUC);
}

/** Thân rắn đá cuộn quanh Cổ Miếu (ô): tâm, bán kính vòng trong, độ giãn mỗi vòng, số vòng, góc bắt đầu, độ dẹt, chân đầu rắn (`dauRanDa`). Miệng vòng ở phía tây, mở lên bắc. Bản phác và hình dùng chung. */
export const CUON = { tam: [97, 145], trong: 5.2, buoc: 6.4, dau: 0.3, vong: 2.073, goc: 2.639, dep: 1.1, dau_ran: [82, 145] }; // prettier-ignore
/** Nửa bề dày thân ở vòng thứ `k`: chóp đuôi trong cùng thon lại. */
export const dayCuon = (k) => 1.25 * min(1, 0.4 + (k - CUON.dau) * 2.6);
const diemCuon = (k) => {
  const [r, g] = [CUON.trong + CUON.buoc * k, CUON.goc + k * 2 * PI];
  return [CUON.tam[0] + cos(g) * r, CUON.tam[1] + (sin(g) * r) / CUON.dep];
};
let cuonDung = null;
/** Cả con rắn đá vẽ MỘT lần rồi cắt thành khúc dài chừng 5 ô, để ghép lại không lộ mối nối mà người đi trong vòng vẫn đứng đúng trước sau. Trả `[hình, [x, y] giữa chân (ô)][]`. */
export function khucCuon() {
  if (cuonDung) return cuonDung;
  const [X0, Y0, NHO] = [75, 124, 11]; // NHO: thân tròn nên lưng nhô lên trên vạch đất
  const t = to(44 * O, 42 * O);
  const nut = [];
  for (let i = 0; i <= 90; i++) {
    const k = CUON.dau + ((CUON.vong - CUON.dau) * i) / 90;
    const [x0, y] = diemCuon(k);
    // quãng cuối lượn vào đúng giữa bệ chân trái của đầu rắn
    const x = x0 + (CUON.dau_ran[0] - 48 / O - x0) * max(0, min(1, (k - CUON.vong + 0.06) / 0.05));
    nut.push([(x - X0) * O, (y - Y0) * O - NHO, dayCuon(k) * O + 1]);
  }
  const khuc = new Int16Array(t.w * t.h).fill(-1);
  than(t, nut, DA_XA, { co: 8, vo: 0.06, hat: 3, ghi: (x, y, l) => (khuc[y * t.w + x] = floor(l / 80)) }); // prettier-ignore
  // khúc lẻ ở chót đuôi nhập vào khúc trước
  const cuoi = khuc.reduce((a, b) => max(a, b), 0);
  for (let i = 0; i < khuc.length; i++) if (khuc[i] === cuoi) khuc[i] = cuoi - 1;
  reu(t, 9, 0.3);
  vien(t, MUC);
  for (let y = 1; y < t.h - 1; y++)
    for (let x = 1; x < t.w - 1; x++) {
      const i = y * t.w + x;
      if (!t.dac(x, y) || khuc[i] >= 0) continue;
      khuc[i] = -2 - max(...[-t.w, -1, 1, t.w].map((d) => khuc[i + d])); // nét viền theo ruột kề bên
    }
  // mút ngoài cắt phẳng ngay dưới bệ chân (hình bệ cách vạch chân 5 điểm): thân liền vào cổ, không thành một khúc rời
  for (let i = 0; i < ((CUON.dau_ran[1] - Y0) * O - 5) * t.w; i++) if ((khuc[i] < 0 ? -2 - khuc[i] : khuc[i]) >= cuoi - 1) khuc[i] = -1; // prettier-ignore
  // vòng trong nép hẳn sau chân phải: cắt phần ló vào lòng miệng rắn
  const [mx, my] = [(CUON.dau_ran[0] - X0) * O, (CUON.dau_ran[1] - Y0) * O - 5];
  for (let y = my - 72; y < my; y++) for (let x = mx - 20; x < mx + 38; x++) khuc[y * t.w + x] = -1; // prettier-ignore
  const hop_ = new Map();
  for (const [i, k0] of khuc.entries()) {
    if (k0 === -1) continue;
    const k = k0 < 0 ? -2 - k0 : k0;
    const [x, y] = [i % t.w, floor(i / t.w)];
    const h = hop_.get(k) ?? [x, y, x, y];
    hop_.set(k, [min(h[0], x), min(h[1], y), max(h[2], x), max(h[3], y)]);
  }
  cuonDung = [...hop_].sort((a, b) => a[0] - b[0]).map(([k, [x0, y0, x1, y1]]) => {
    const w = x1 - x0 + 1 + ((x1 - x0 + 1) % 2); // bề ngang chẵn: giữa chân rơi đúng mép điểm
    const s = to(w, y1 - y0 + 1);
    for (let y = y0; y <= y1; y++)
      for (let x = x0; x <= x1; x++) {
        const c = khuc[y * t.w + x];
        if (c !== -1 && (c < 0 ? -2 - c : c) === k) s.px(x - x0, y - y0, t.mau(x, y));
      }
    return [s, [X0 + (x0 + w / 2) / O, Y0 + (y1 + 1) / O]];
  }); // prettier-ignore
  return cuonDung;
}

/** Cột rắn: trụ đá có rắn đá quấn, đầu ngậm ngọc phát sáng (1) hoặc trụ gãy, rắn mất đầu (2). */
export function cotRan(hat = 1) {
  const t = to(44, hat === 1 ? 94 : 62);
  const [x, y] = [21, t.h - 4];
  const c = hat === 1 ? 62 : 36;
  hop(t, x - 13, y - 5, x + 13, y, (p, q) => chon(DA, (q === y - 5 ? 5 : p < x ? 3 : 1.6) - (p % 9 === 0 ? 1 : 0))); // prettier-ignore
  for (let p = -8; p <= 8; p++) {
    const dinh = y - 6 - c + (hat === 2 ? bam((p + 9) >> 1, 3, 4) * 9 : 0);
    for (let q = ceil(dinh); q < y - 5; q++) t.px(x + p, q, chon(DA, (q < dinh + 1.5 ? 4.6 : 3.4) - (p + 8) * 0.17 - (abs(p) % 4 === 3 ? 0.9 : 0) + (bam((p + 9) >> 1, q >> 2, 6) - 0.5) * 0.8)); // prettier-ignore
  }
  const n = hat === 1 ? 4 : 2;
  for (let i = 0; i < n; i++) than(t, [[x - 10, y - 9 - i * 14, 3.4], [x, y - 11 - i * 14, 4.6], [x + 10, y - 17 - i * 14, 3.4]], DA_XA, { co: 5, hat: i }); // prettier-ignore
  if (hat === 1) {
    hop(t, x - 11, y - 70, x + 11, y - 67, (p, q) => chon(DA, q === y - 70 ? 5 : p < x ? 3 : 1.6));
    than(t, [[x + 9, y - 60, 3.4], [x + 11, y - 68, 3.6], [x + 3, y - 74, 4], [x - 2, y - 80, 4]], DA_XA, { co: 5 }); // prettier-ignore
    dauNho(t, x - 2, y - 82, 13, 1, DA_XA, NGOC[2], false);
    t.khoi([[x + 12, y - 79, 3]], lang(DOC, 0.8, 2.6), { day: 2 });
  } else {
    than(t, [[x + 10, y - 31, 3.4], [x + 11, y - 38, 3.6], [x + 5, y - 43, 3.8]], DA_XA, { co: 5 }); // prettier-ignore
    t.khoi([[x + 4, y - 45, 2.6]], lang(DA, 0.6, 2), { day: 2 });
    daLo(t, [[36, 3], [5, 2.4]], y); // prettier-ignore
  }
  reu(t, hat + 2, 0.3);
  const v = vien(t, MUC);
  if (hat === 1) quang(v, x + 12, y - 79, 10, DOC[2], 0.5);
  return v;
}

// ------------------------------------------------------------------ RỪNG TƠ CHU TỘC
/** Cây khô một bên: thân cong, cành chĩa. */
const cayKho = (t, x, y, c, n, r = 5) => {
  ong(t, [[x, y - 2, r * 1.3], [x - n * 2, y - c * 0.45, r], [x + n * 1, y - c, r * 0.5]], go, 5); // prettier-ignore
  for (const a of [-1, 1]) ong(t, [[x, y - 6, r * 0.7], [x + a * r * 2, y, r * 0.3]], go, 3); // prettier-ignore
  for (const [k, d, l] of [[0.55, -n, 13], [0.72, n, 15], [0.9, -n, 11]]) ong(t, [[x - n * 1, y - c * k, r * 0.5], [x + d * l, y - c * k - l * 0.8, 0.9]], go, 2); // prettier-ignore
};
/** Lưới tơ tròn tâm (x, y): nan toả và vòng võng, điểm sương sáng. `r` bán kính, `rach` là cung bị rách. */
const luoi = (t, x, y, r, hat, rach = 0) => {
  const N = 11;
  const g = (i) => (i / N) * PI * 2 + (bam(i, hat, 1) - 0.5) * 0.25;
  const R = (i) => r * (0.86 + bam(i % N, hat, 2) * 0.16);
  for (let i = 0; i < N; i++) t.net([[x, y], [x + cos(g(i)) * R(i), y + sin(g(i)) * R(i)]], TO[2]); // prettier-ignore
  for (let v = 1; v <= 6; v++)
    for (let i = 0; i < N; i++) {
      if (i < rach && v > 2) continue;
      const k = v / 6.4;
      const j = (i + 1) % N;
      const [a, b] = [[x + cos(g(i)) * R(i) * k, y + sin(g(i)) * R(i) * k], [x + cos(g(j)) * R(j) * k, y + sin(g(j)) * R(j) * k]]; // prettier-ignore
      const giua = [(a[0] + b[0]) / 2 + (x - (a[0] + b[0]) / 2) * 0.14, (a[1] + b[1]) / 2 + (y - (a[1] + b[1]) / 2) * 0.14]; // prettier-ignore
      t.net([a, giua, b], TO[v % 2 ? 3 : 1]);
      if (bam(i, v, hat) > 0.8) t.px(round(b[0]), round(b[1]), TO[4]);
    }
};
/** Màng tơ trùm đầu cành: dải rủ sợi lưa thưa. */
const tua = (t, x0, x1, y, d, hat) => {
  for (let x = x0; x <= x1; x++) {
    const l =
      d * (0.3 + bam(x >> 1, hat, 5) * 0.8) * sin(((x - x0 + 1) / (x1 - x0 + 2)) * PI) ** 0.5;
    for (let q = 0; q < l; q++) if (q < l * 0.45 || x % 2) t.px(x, y + q, chon(TO, 3.4 - (q / l) * 2 - (x % 4 === 0 ? 0.8 : 0))); // prettier-ignore
  }
};

/** Cổng lưới: hai cây khô chụm đầu, lưới nhện căng kín ở giữa (chặn lối). Rộng 5 ô. 2 = lưới rách một góc. */
export function manLuoi(hat = 1) {
  const t = to(100, 98);
  const y = t.h - 7;
  const [cx, cy] = [50, y - 43];
  cayKho(t, 15, y, 82, 1, 5.4);
  cayKho(t, 85, y, 76, -1, 5);
  ong(t, [[16, y - 78, 2.6], [40, y - 86, 2], [62, y - 84, 1.8], [84, y - 72, 2.4]], go, 2); // prettier-ignore
  const v = vien(t, MUC);
  for (const [a, b] of [[17, y - 74], [83, y - 70], [17, y - 12], [83, y - 12], [50, y - 84], [18, y - 44], [82, y - 42]]) v.net([[cx, cy], [a, b]], TO[1]); // prettier-ignore
  luoi(v, cx, cy, 34, hat, hat === 2 ? 3 : 0);
  tua(v, 24, 44, y - 83, 11, hat);
  tua(v, 60, 78, y - 81, 9, hat + 3);
  // con mồi bọc tơ dính lưới
  v.khoi([[cx + 12, cy + 9, 3.4, cx + 15, cy + 15, 2.4]], (_p, q, s) => chon(TO, 0.6 + s * 3 - (q % 3 === 0 ? 1 : 0)), { day: 3 }); // prettier-ignore
  return v;
}

/** Kén tơ: 1 = cụm ba kén dựng, 2 = kén lớn rách, trong trống, 3 = kén treo cành thấp. */
export function kenTo(hat = 1) {
  const t = to([54, 48, 50][hat - 1], [48, 46, 66][hat - 1]);
  const y = t.h - 5;
  const ken = (x, yd, r, c, k) => {
    t.khoi([[x, yd - r, r, x, yd - c * 0.5, r * 1.12], [x, yd - c * 0.5, r * 1.12, x + 1, yd - c, r * 0.4]], (p, q, s) => chon(TO, 0.1 + s * 3.8 - ((q * 2 + p * (k % 2 ? 1 : -1) + 90) % 7 < 2 ? 1 : 0)), { day: 6 }); // prettier-ignore
  };
  if (hat === 1) {
    ken(15, y - 2, 7, 28, 1);
    ken(38, y - 1, 7.4, 32, 2);
    ken(27, y + 1, 6.4, 20, 3);
    for (const [a, b] of [[7, 1], [20, 2], [34, 2], [47, 1]]) t.net([[27, y - 4], [a, y + b]], TO[2]); // prettier-ignore
  } else if (hat === 2) {
    ken(24, y, 12, 32, 1);
    t.da([[21, y - 30], [29, y - 25], [31, y - 12], [25, y - 5], [19, y - 13], [22, y - 21]], (p, q) => (bam(p >> 1, q >> 2, 4) > 0.8 ? 0x3c3448 : 0x1c1820)); // prettier-ignore
    for (const [a, b, c] of [[20, y - 26, 5], [30, y - 21, 4], [20, y - 15, 5], [30, y - 9, 3]]) t.net([[a, b], [a + (a < 25 ? c : -c), b + 2]], TO[3]); // prettier-ignore
    tua(t, 8, 40, y - 3, 5, 2);
  } else {
    ong(t, [[9, y - 1, 4.6], [8, y - 30, 3.8], [13, y - 50, 3], [30, y - 56, 2], [45, y - 53, 1]], go, 3); // prettier-ignore
    for (const a of [3, 17]) ong(t, [[9, y - 5, 3], [a, y, 1.6]], go, 2); // prettier-ignore
    t.net([[32, y - 55], [32, y - 44]], TO[3]); // prettier-ignore
    ken(32, y - 14, 7, 28, 1);
    tua(t, 14, 26, y - 54, 9, 1);
  }
  return vien(t, MUC);
}

/** Cây tơ: cây khô xoè cành như bàn tay, tơ giăng từng nan giữa các cành, thân quấn tơ, lủng lẳng kén nhỏ; 1 = cao, 2 = thấp. */
export function cayTo(hat = 1) {
  const t = to(hat === 1 ? 112 : 92, hat === 1 ? 124 : 90);
  const [x, y] = [t.w / 2, t.h - 8];
  const c = hat === 1 ? 52 : 34;
  for (const [a, r] of [[-22, 3], [-12, 4], [14, 4], [25, 3]]) ong(t, [[x, y - 9, 5], [x + a, y, r * 0.6]], go, 3); // prettier-ignore
  ong(t, [[x, y - 3, 9], [x - 3, y - c * 0.5, 6.4], [x, y - c, 5.4]], go, 6); // prettier-ignore
  // cành: góc (độ, 90 là thẳng lên) và chiều dài; dài ngắn xen nhau để tán không tròn đều
  const CANH = hat === 1 ? [[166, 50], [143, 37], [114, 60], [80, 45], [55, 62], [32, 35], [7, 49]] : [[170, 41], [140, 29], [106, 47], [70, 33], [40, 46], [10, 30]]; // prettier-ignore
  const diem = (i, k) => {
    const [g, l] = CANH[i];
    const a = (g / 180) * PI;
    return [
      x + cos(a) * l * k + sin(k * PI) * cos(a) * 3,
      y - c - sin(a) * l * k + sin(k * PI) * 4,
    ];
  };
  for (const [i] of CANH.entries()) {
    ong(t, [0, 0.35, 0.7, 1].map((k) => [...diem(i, k), 4.4 - k * 3.4]), go, 3); // prettier-ignore
    const [a, b] = diem(i, 0.66);
    const n = CANH[i][0] > 90 ? -1 : 1;
    ong(t, [[a, b, 1.7], [a + n * 5, b - 9, 0.8]], go, 2); // prettier-ignore
  }
  // tơ quấn thân
  for (let q = y - c + 2; q < y - 10; q++) for (let p = 0; p < t.w; p++) if (t.dac(p, q) && (q * 2 + p + floor(sin(q * 0.3) * 2)) % 11 < 3 && bam(q >> 3, 2, hat) > 0.25) t.px(p, q, TO[(q * 2 + p) % 11 === 0 ? 1 : p > x ? 2 : 3]); // prettier-ignore
  const v = vien(t, MUC);
  const RACH = hat === 1 ? 3 : 2; // mảng tơ rách toạc, chỉ còn sợi rủ
  for (const [k, d] of [[0.5, 13], [0.68, 8], [0.86, 16]]) {
    const [a, b] = diem(RACH + 1, k);
    v.net([[a, b], [a - 2, b + d * 0.6], [a - 1, b + d]], TO[2]);
  } // prettier-ignore
  for (let i = 0; i + 1 < CANH.length; i++) {
    for (let m = 1; m <= 7; m++) {
      const k = 0.24 + m * 0.103;
      if (bam(i, m, hat) > 0.9) continue;
      if (i === RACH && m > 2) continue;
      const [a, b] = [diem(i, k), diem(i + 1, k)];
      const giua = [(a[0] + b[0]) / 2 * 0.84 + x * 0.16, (a[1] + b[1]) / 2 * 0.84 + (y - c) * 0.16]; // prettier-ignore
      v.net([a, giua, b], TO[m % 2 ? 3 : 2]);
      if (bam(i, m, 9) > 0.7) v.px(...giua, TO[4]);
    }
    // màng dày ở chạc cành
    const [a, b] = [diem(i, 0.34), diem(i + 1, 0.34)];
    v.da([[x, y - c], a, [(a[0] + b[0] + x) / 3, (a[1] + b[1] + y - c) / 3], b], (p, q) => ((p + q) % 3 ? TO[1 + ((p * 2 + q) % 3)] : null)); // prettier-ignore
  }
  // tơ rủ từ cành ngang, kén treo
  const cuoi = CANH.length - 1;
  for (const [i, k, d] of [
    [0, 0.45, 9],
    [0, 0.72, 17],
    [0, 0.96, 12],
    [cuoi, 0.5, 15],
    [cuoi, 0.74, 8],
    [cuoi, 0.97, 18],
  ]) {
    // prettier-ignore
    const [a, b] = diem(i, k);
    v.net([[a, b + 1], [a, b + d]], TO[2]); // prettier-ignore
    if (d < 13) continue;
    v.khoi([[a, b + d + 3, 3.4, a, b + d + 8, 2.4]], (_p, q, s) => chon(TO, 0.3 + s * 3.2 - (q % 3 === 0 ? 1.2 : 0)), { day: 3 }); // prettier-ignore
  }
  return v;
}
