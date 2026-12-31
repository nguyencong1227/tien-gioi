// Sáu linh thú đợt đầu (QUYET_DINH_M3 mục 121 B4, #3504). Đóng gói vào game: `dong-goi.mjs`.
// Tên và nét theo bản sao Vạn Kiếp (`enemies/yeu_thu`, `items/ngu_linh/trung_linh_thu`); hình tự vẽ. Mọi con đeo dây đỏ + chuông vàng để không lẫn với quái.
import { HUONG, kep, Khoi } from "./khoi.mjs";

const { abs, cos, hypot, max, PI, sin } = Math;
const TAU = 2 * PI;
export const DONG_TAC = { nghi: 4, di: 8 };
export { HUONG };

const TRANG = [0x8088a4, 0xb0b8cc, 0xdce2ec, 0xf6f8fc, 0xffffff];
const HONG = [0xb05068, 0xdc7c8c, 0xf4a8b0, 0xffd0d0];
const VANG = [0x8c5414, 0xc08424, 0xe8b440, 0xfcdc78, 0xfff4b8];
const BUNG_VANG = [0xb88c50, 0xdcb478, 0xf4d8a4, 0xfff0cc];
const BAC = [0x5c688c, 0x8896b4, 0xb0bed4, 0xd6e0ee, 0xf4f8fe];
const VAN = [0x20242e, 0x30343f, 0x444a58];
const NGOC = [0x0c5044, 0x18806a, 0x30b08c, 0x6cdcb0, 0xc0fce0];
const BUNG_NGOC = [0x58a890, 0x90d8b8, 0xc8f4dc, 0xf0fff4];
const CHAN_HAC = [0x4c5470, 0x6c7694, 0x8c98b4];
const DEN = [0x1c2030, 0x2c3248, 0x444c68];
const DO = [0x8c1c20, 0xc83030, 0xec5444];
const CHUONG = { v: 0xffd850, t: 0xb87818, s: 0xfff8d0 };

/** Dây đỏ quanh cổ ở `c` bán kính `R`, chuông trước ngực. */
function vongCo(k, [f, r, u], R, nga = 0.5) {
  const n = 14;
  const nut = Array.from({ length: n + 1 }, (_, i) => {
    const g = (i / n) * TAU;
    return [f + cos(g) * R * nga, r + sin(g) * R, u - cos(g) * R * 0.75, 0.75];
  });
  k.chuoi(nut, DO);
  const c = [f + R * nga + 0.7, r, u - R * 0.75 - 0.6];
  k.chuoi([[...c, 1.15]], [CHUONG.t, CHUONG.v, CHUONG.v, CHUONG.s]);
}

/** Bước chân: pha 0..1 -> [lệch tới / lui, nhấc]. */
const buoc = (p, sai, nhac) => {
  const q = ((p % 1) + 1) % 1;
  return q < 0.55 ? [sai * (0.5 - q / 0.55), 0] : [sai * ((q - 0.55) / 0.45 - 0.5), sin(((q - 0.55) / 0.45) * PI) * nhac]; // prettier-ignore
};

/** Thú con bốn chân. `c` số đo loài. */
function bonChan(k, c, dt, i) {
  const di = dt === "di";
  const pha = i / DONG_TAC[dt];
  const nhun = di ? abs(sin(pha * TAU)) * 0.9 : 0;
  const tho = di ? 0 : [0, 0.25, 0.5, 0.25][i];
  const uT = c.chan + c.than * 0.72 + nhun;
  const L = c.dai / 2;
  // chân: chéo cặp
  [
    [L * 0.8, -1, 0],
    [L * 0.8, 1, 0.5],
    [-L * 0.8, -1, 0.5],
    [-L * 0.8, 1, 0],
  ].forEach(([f, b, l]) => {
    const [x, y] = di ? buoc(pha + l, c.sai, c.nhac) : [0, 0];
    const r = b * c.than * (f < 0 ? 0.74 : 0.6);
    k.chuoi([[f, r, uT - 1, c.rChan * 1.15], [f + x * 0.5, r, c.chan * 0.55 + y, c.rChan], [f + x + 0.5, r, c.rChan * 0.8 + y, c.rChan]], c.S, { hoa: c.hoaChan, nen: b < 0 ? -0.5 : 0 }); // prettier-ignore
  });
  // đuôi
  k.chuoi(c.duoi(pha, di).map(([f, r, u, R]) => [f - L, r, u + uT, R]), c.Sduoi ?? c.S, { hoa: c.hoaDuoi }); // prettier-ignore
  // thân
  k.chuoi([[-L, 0, uT + (c.mong ?? 0), c.than * 1.16], [0, 0, uT + tho * 0.4, c.than * 0.95 + tho * 0.4], [L, 0, uT + 0.4, c.than * 0.98]], c.S, { hoa: c.hoaThan, nen: 0.6 }); // prettier-ignore
  // đầu
  const gat = di ? sin(pha * TAU * 2) * 0.35 : tho * 0.6;
  const [df, du] = [L + c.dau[0], uT + c.dau[1] + gat];
  vongCo(
    k,
    [L + 1.4 + (c.toiCo ?? 0), 0, uT + c.dau[1] * 0.1 + (c.nangCo ?? 0)],
    c.than * 1.06,
    0.85,
  );
  // nơ ở gáy: nhìn từ sau lưng vẫn thấy dấu linh thú. Một khối LIỀN: hai chấm đỏ rời thì ra đôi mắt
  k.chuoi([[L - 2.2, -2.5, uT + c.than + 0.9, 1.3], [L - 2.2, 0, uT + c.than + (c.noGiua ?? 0.5), 1.1], [L - 2.2, 2.5, uT + c.than + 0.9, 1.3]], DO); // prettier-ignore
  const R = c.rDau;
  const o = (f, r, u, m) => [df + f * R, r * R, du + u * R, m * R];
  for (const b of [-1, 1]) {
    const tai = c.tai.map(([f, r, u, m]) => o(f, r * b, u, m));
    k.chuoi(tai, c.Stai ?? c.S, { hoa: c.hoaTai && ((p, t, n) => c.hoaTai(p, t, n)) });
  }
  const mat = (p, t, n) => c.hoaDau?.([(p[0] - df) / R, p[1] / R, (p[2] - du) / R], t, n) ?? null;
  k.chuoi([o(0, 0, 0, 1)], c.S, { hoa: mat });
  for (const b of c.ma ? [-1, 1] : []) k.chuoi([o(c.ma[0], c.ma[1] * b, c.ma[2], c.ma[3])], c.S, { hoa: mat, gop: true }); // prettier-ignore
  k.chuoi(c.mom.map((m) => o(...m)), c.Smom ?? c.S, { gop: true }); // prettier-ignore
  const nham = !di && i === 3 && c.nhay;
  for (const b of [-1, 1]) k.cham(o(c.mat[0], c.mat[1] * b, c.mat[2], 0), nham ? ["..", "dd"] : [c.S === VANG ? "sd" : "dd", "md"], { s: 0xffffff, d: 0x1c1824, m: c.mauMat }); // prettier-ignore
  const m = c.mom.at(-1);
  k.cham(o(m[0] + m[3], 0, m[2] + m[3] * 0.35, 0), k.huong === "down" ? ["mm"] : ["m"], { m: c.mui ?? 0x3c2430 }); // prettier-ignore
  c.them?.(k, o, i, di);
}

/** Đuôi xù: các nút từ gốc ra chóp, ve vẩy theo pha; `lech` nghiêng chóp hẳn về một bên để nhìn từ sau không thành cục giữa lưng. */
const duoiXu = (ds, lac, lech = 0) => (pha, di) =>
  ds.map(([f, u, R], j) => [f, sin(pha * TAU - j * 0.5) * lac * (j / ds.length) * (di ? 1.2 : 1) + (lech * j) / (ds.length - 1), u, R]); // prettier-ignore
const tapChong = (t, S) => (_p, q) => (q > t ? S : null);

const HO_LY = {
  S: TRANG,
  dai: 8,
  than: 3.6,
  chan: 4,
  rChan: 1.15,
  sai: 5,
  nhac: 1.8,
  rDau: 5.3,
  dau: [2.4, 5.2], // prettier-ignore
  mauMat: 0xe89020,
  mat: [0.86, 0.46, 0.06],
  mom: [[0.7, 0, -0.34, 0.42], [1.2, 0, -0.42, 0.24]], // prettier-ignore
  tai: [
    [-0.1, 0.62, 0.55, 0.42],
    [-0.12, 0.92, 1.1, 0.26],
    [-0.14, 1.08, 1.5, 0.1],
  ],
  hoaTai: (_p, t, n) => (n[0] > 0.45 && t < 0.7 ? HONG : null),
  duoi: duoiXu([[0, 0.5, 1.2], [-3, 1.6, 2.2], [-5.4, 4.6, 2.9], [-5.6, 8, 2.4], [-4.2, 10.6, 1.1]], 2.4), // prettier-ignore
  hoaDuoi: tapChong(0.72, HONG),
  nhay: true,
};
const SOI = {
  S: BAC,
  dai: 8.6,
  than: 3.9,
  chan: 4.4,
  rChan: 1.45,
  sai: 5.4,
  nhac: 2,
  rDau: 5.5,
  dau: [2.6, 5], // prettier-ignore
  mauMat: 0x58c8f0,
  mat: [0.86, 0.46, 0.04],
  Smom: TRANG,
  mom: [[0.7, 0, -0.36, 0.48], [1.24, 0, -0.38, 0.32]], // prettier-ignore
  tai: [
    [-0.1, 0.66, 0.55, 0.42],
    [-0.12, 0.98, 1.36, 0.14],
  ],
  hoaTai: (_p, t, n) => (n[0] > 0.5 && t < 0.6 ? VAN : null),
  hoaThan: (_p, _t, n) => (n[2] < -0.35 ? TRANG : n[2] > 0.72 ? -1.2 : null),
  hoaDau: ([, r, u]) =>
    u < -0.42 || (abs(r) > 0.62 && u < -0.05) ? TRANG : u > 0.3 && abs(r) < 0.62 ? -1.7 : null,
  duoi: duoiXu(
    [
      [0, 0.8, 1.2],
      [-2.6, 1.6, 1.9],
      [-4.8, 3.6, 2],
      [-5.8, 6.4, 1.3],
    ],
    1.4,
    4.6,
  ),
  hoaDuoi: tapChong(0.62, TRANG),
  // vệt trăng non giữa trán, hai đầu cong lên
  them: (k, o) => k.cham(o(0.72, 0, 0.62, 0), k.huong === "down" ? ["w..w", ".ww."] : ["w.", ".w"], { w: 0xffffff }, { hut: 3 }), // prettier-ignore
  nhay: true,
};
// quanh nơ (nửa trước của lưng) không có vằn: có thì nhìn từ sau ra khuôn mặt
const vanHo = ([f, r], _t, n) => (n[2] > -0.35 && !(f > -1.5 && n[2] > 0.45) && ((f + 20 + abs(r) * 0.35) % 3.1) < 1.05 && abs(r) > 0.5 ? VAN : null); // prettier-ignore
const HO = {
  S: TRANG,
  noGiua: 1.1, // đầu gật không che mất giữa nơ (I góp ý ở #3505)
  dai: 7.6,
  than: 4.2,
  chan: 3.4,
  rChan: 1.7,
  sai: 4.4,
  nhac: 1.6,
  rDau: 5.9,
  dau: [2.6, 4.8], // prettier-ignore
  mauMat: 0x48b8d8,
  mui: 0xe87c8c,
  mat: [0.84, 0.44, 0.06],
  mom: [[0.72, 0, -0.34, 0.42], [0.86, 0, -0.34, 0.36]], // prettier-ignore
  tai: [
    [-0.05, 0.78, 0.6, 0.34],
    [-0.05, 0.88, 0.78, 0.32],
  ],
  hoaTai: (_p, _t, n) => (n[0] > 0.6 ? HONG : n[0] < 0.1 ? VAN : null),
  hoaThan: vanHo,
  hoaDau: ([f, r, u]) => {
    // ba vạch rời trên trán và vạch ở má, cố ý không nối thành chữ
    if (u > 0.5 && f > -0.6 && (abs(r) < 0.1 || abs(abs(r) - 0.42) < 0.11) && f < 0.62) return VAN;
    if (abs(r) > 0.74 && abs(((u + 1) % 0.5) - 0.25) < 0.1) return VAN;
    return null;
  },
  hoaChan: (_p, t) => (t > 0.3 && t < 0.5 ? VAN : null),
  duoi: duoiXu([[0, 1, 1.2], [-2.8, 1.6, 1.2], [-4.8, 4, 1.2], [-4.6, 7, 1.3], [-3.2, 8.4, 1.2]], 1.4, 5), // prettier-ignore
  hoaDuoi: (_p, t) => (t > 0.86 || (t * 5.2) % 1 < 0.36 ? VAN : null),
  nhay: true,
};
const CHUOT = {
  S: VANG,
  dai: 4.6,
  than: 3.2,
  chan: 2.2,
  rChan: 1,
  sai: 3,
  nhac: 1,
  rDau: 4.1,
  dau: [1.8, 2.7],
  mong: 0.5,
  nangCo: 0.2,
  toiCo: 1.3, // prettier-ignore
  mauMat: 0x4c2c18,
  mui: 0xe8788c,
  mat: [0.84, 0.5, 0.22],
  mom: [[0.75, 0, -0.2, 0.42], [1.16, 0, -0.24, 0.24]], // prettier-ignore
  ma: [0.42, 0.62, -0.34, 0.6],
  tai: [
    [-0.25, 0.86, 0.72, 0.46],
    [-0.25, 0.98, 0.84, 0.46],
  ],
  hoaTai: (_p, _t, n) => (n[0] > 0.5 ? HONG : null),
  hoaThan: (_p, _t, n) => (n[2] < -0.3 ? BUNG_VANG : null),
  hoaDau: ([, , u]) => (u < -0.3 ? BUNG_VANG : null),
  Sduoi: [0xa8604c, 0xd88c74, 0xf4b8a0, 0xffd8c4],
  // đuôi dài gấp đôi thân, kéo lượn phía sau rồi ngoắc lên
  duoi: (pha) => Array.from({ length: 12 }, (_, j) => {
    const t = j / 11;
    return [-t * 11, sin(pha * TAU - t * 5) * 2.2 * t, -2.6 * sin(min1(t * 1.6) * PI * 0.5) + max(0, t - 0.55) * 17, 0.95 - t * 0.35];
  }), // prettier-ignore
  nhay: true,
};
function min1(v) {
  return v < 1 ? v : 1;
}

/** Thanh Ngọc Linh Xà: thân lượn sát đất, cổ ngóc. Nghỉ thì cuộn một vòng. */
function ran(k, dt, i) {
  const di = dt === "di";
  const pha = i / DONG_TAC[dt];
  const N = 40;
  const nut = [];
  const tho = di ? 0 : sin(pha * TAU) * 0.35;
  // đi xuống: hạ đầu, đẩy tới và kéo dài thân ra sau, không thì đầu che hết thân; dây đỏ lùi ra sau gáy cho khỏi thành cái mũi
  const xuong = di && k.huong === "down";
  const [cf, cu] = di ? (xuong ? [9, 5] : [6.4, 7.2]) : [3.4, 9 + tho];
  for (let j = 0; j <= N; j++) {
    const t = j / N; // 0 chóp đuôi, 1 chân cổ
    const R = kep(0.5 + t * 3.4, 0.5, 2.35);
    if (di)
      nut.push([
        xuong ? -33 + t * 38 : -13 + t * 17,
        sin(t * TAU * (xuong ? 1.5 : 1.35) - pha * TAU) * 5.6 * (1 - t * 0.6),
        R * 0.9,
        R,
      ]);
    else {
      const g = -1.2 + t * TAU * 1.55;
      const ban = 7.4 - t * 3.6;
      nut.push([cos(g) * ban - 0.5, sin(g) * ban, R * 0.9 + max(0, t - 0.55) * 4.4, R]);
    }
  }
  const da = (p, t, n) =>
    n[2] < -0.25 ? BUNG_NGOC : n[2] > 0.55 && (t * 13) % 1 < 0.34 ? 1.2 : null;
  // hai khối để vòng trên có viền trong trên vòng dưới
  k.chuoi(nut.slice(0, 23), NGOC, { hoa: (p, t, n) => da(p, t * 0.56, n) });
  k.chuoi(nut.slice(22), NGOC, { hoa: (p, t, n) => da(p, 0.56 + t * 0.44, n) });
  const g = nut.at(-1);
  const lac = di ? sin(pha * TAU + 0.6) * 0.8 : 0;
  k.chuoi([g, [(g[0] + cf) / 2 + 0.6, (g[1] + lac) / 2, (g[2] + cu) / 2 - 0.6, 2.1], [cf, lac, cu, 1.9]], NGOC, { gop: true, hoa: (_p, _t, n) => (n[0] > 0.35 ? BUNG_NGOC : null) }); // prettier-ignore
  if (xuong) {
    const [f, r, u] = nut[30]; // khúc cổ ngay trên đầu, chỗ còn nhìn thấy
    vongCo(k, [f, r, u + 0.6], 2.9, 0.4);
  } else vongCo(k, [cf - 0.1, lac, cu - 1.6], 2.3, 0.9);
  const d = (f, r, u, R) => [cf + 0.6 + f, lac + r, cu + 1.4 + u, R];
  for (const b of [-1, 1]) k.chuoi([d(-0.4, 1.7 * b, 2.4, 0.8), d(-0.7, 2 * b, 3.1, 0.55)], VANG); // prettier-ignore
  k.chuoi([d(0, 0, 0, 3), d(2.4, 0, -0.5, 2)], NGOC, { hoa: (_p, _t, n) => (n[2] < -0.3 ? BUNG_NGOC : null) }); // prettier-ignore
  for (const b of [-1, 1]) k.cham(d(2, 1.7 * b, 0.9, 0), !di && i === 3 ? ["..", "dd"] : ["sd", "md"], { s: 0xffffff, d: 0x10241c, m: 0xf8c840 }); // prettier-ignore
  // lưỡi thè ở một khung
  if (i === 1 && k.huong !== "up") k.chuoi([d(4.4, 0, -1.2, 0.5), d(6, 0, -1.4, 0.5)], [0xd83850]);
}

/** Bạch Hạc Linh: nghỉ co một chân; đi thì sải chân, cổ đưa theo nhịp. */
function hac(k, dt, i) {
  const di = dt === "di";
  const pha = i / DONG_TAC[dt];
  const uT = 13.4 + (di ? abs(sin(pha * TAU)) * 0.7 : [0, 0.2, 0.4, 0.2][i]);
  [-1, 1].forEach((b) => {
    const r = b * 3.2;
    const [x, y] = di ? buoc(pha + (b > 0 ? 0.5 : 0), 7, 3) : [0, 0];
    if (!di && b > 0) return k.chuoi([[0, r, uT - 2, 0.6], [3.4, r, uT - 5.4, 0.55], [0.4, r, uT - 7.6, 0.55], [1.8, r, uT - 8.2, 0.55]], CHAN_HAC); // prettier-ignore
    const c = x;
    const rr = di ? r : r * 0.4;
    k.chuoi([[0, r, uT - 2, 0.6], [c * 0.5 - 0.8 + y * 0.6, rr, uT * 0.42 + y * 0.6, 0.55], [c, rr, 0.6 + y, 0.55], [c + 2, rr, 0.5 + y * 0.8, 0.55]], CHAN_HAC); // prettier-ignore
  });
  // lông đuôi đen, thân, cánh gập
  k.chuoi(
    [
      [-4.4, 0, uT + 0.4, 2.2],
      [-7.4, 0, uT - 1.4, 1.7],
      [-9, 0, uT - 3.2, 0.8],
    ],
    DEN,
  );
  k.chuoi(
    [
      [-3.6, 0, uT, 3.2],
      [0, 0, uT + 0.4, 4.2],
      [2.8, 0, uT + 1.4, 3],
    ],
    TRANG,
  );
  for (const b of [-1, 1]) k.chuoi([[1.6, 2.7 * b, uT + 1.4, 2.4], [-2.4, 2.8 * b, uT + 0.6, 2.3], [-6, 1.7 * b, uT - 0.8, 1.2]], TRANG, { hoa: (p, t) => (t > 0.8 ? DEN : (p[0] + 20) % 2.4 < 0.7 && p[2] < uT + 1 ? -1.4 : null) }); // prettier-ignore
  const dua = di ? sin(pha * TAU * 2) * 0.9 : 0;
  const ng = di ? 0 : [0, 0, 0.3, 0.3][i];
  const dau = [6.4 + dua, 0, uT + 12.6 + ng];
  const co = [[3.6, 0, uT + 2.4, 2.2], [5.8 + dua * 0.3, 0, uT + 4.6, 1.45], [5.2 + dua * 0.6, 0, uT + 7.6, 1.2], [4.6 + dua, 0, uT + 10.4 + ng, 1.2], [dau[0] - 0.6, 0, dau[2], 1.5]]; // prettier-ignore
  k.chuoi(co, TRANG);
  vongCo(k, [5.5 + dua * 0.4, 0, uT + 5], 1.7, 0.9);
  k.chuoi([[...dau, 2]], TRANG, { hoa: (_p, _t, n) => (n[2] > 0.5 ? DO : null) });
  k.chuoi([[dau[0] + 1.6, 0, dau[2] - 0.4, 0.8], [dau[0] + 5, 0, dau[2] - 1.2, 0.5]], [0x7c7048, 0xa89c60, 0xd0c488]); // prettier-ignore
  for (const b of [-1, 1]) k.cham([dau[0] + 1.2, 1.4 * b, dau[2] + 0.2], ["d"], { d: 0x1c1824 });
}

// ------------------------------------------------------------------ TRỨNG
/** Trứng đứng: chồng cầu theo trục; `hoa(gocQuanh, cao 0..1, n)`. */
function trung(S, { cao = 15, R = 5.6, hoa = null, nam = false, long = false, vien }) {
  const k = new Khoi(26, 26, 22, "down", vien);
  const nut = Array.from({ length: 24 }, (_, j) => {
    const t = j / 23;
    const r = R * Math.sqrt(max(0.02, 1 - (2 * t - 1) ** 2)) * (1.08 - t * 0.28);
    return nam ? [0, (t - 0.5) * (cao - 2), R * 0.8 + t * 1.4, r] : [0, 0, R * 0.55 + t * (cao - R * 0.55), r]; // prettier-ignore
  });
  const c = cao / 2 + 1;
  k.chuoi(nut, S, { hoa: (p) => hoa?.(nam ? [p[1] / (cao / 2), (p[2] - R * 0.8) / R] : [p[1] / R, (p[2] - c) / (cao / 2)], p) ?? null }); // prettier-ignore
  const s = k.xong();
  // lông tơ: viền đứt quãng, cứ vài điểm lại một sợi sáng chìa ra
  for (let i = 0; long && i < 14; i++) {
    const g = (i / 14) * TAU + 0.2;
    let q = 11;
    while (q > 0 && !s.alpha(Math.round(12.5 + cos(g) * q), Math.round(14 + sin(g) * q))) q -= 0.25;
    s.set(Math.round(12.5 + cos(g) * q), Math.round(14 + sin(g) * q), S[2]);
    s.set(Math.round(12.5 + cos(g) * (q + 1)), Math.round(14 + sin(g) * (q + 1)), S[i % 2 ? 1 : 3]);
  }
  return s;
}
const lom = (a, b, m) => (Math.floor(a * 3.4 + 40) * 7 + Math.floor(b * 5 + 40) * 13) % m === 0;

export const LINH_THU = [
  { id: "bach_linh_ho", ten: "Bạch Linh Hồ", the: "LT-01", vien: 0x3a3450, ve: (k, dt, i) => bonChan(k, HO_LY, dt, i), trung: { S: TRANG, long: true, hoa: ([, b]) => (b < -0.45 ? HONG : null) } }, // prettier-ignore
  { id: "kim_mao_thu", ten: "Kim Mao Thử", the: "LT-02", vien: 0x4a2810, ve: (k, dt, i) => bonChan(k, CHUOT, dt, i), trung: { S: BUNG_VANG, cao: 10, R: 4, hoa: ([a, b]) => (lom(a, b, 3) ? VANG : null) } }, // prettier-ignore
  { id: "ngan_nguyet_au_lang", ten: "Ngân Nguyệt Ấu Lang", the: "LT-03", vien: 0x202842, ve: (k, dt, i) => bonChan(k, SOI, dt, i), trung: { S: BAC, hoa: ([a, b]) => (hypot(a, b * 1.3) < 0.62 && hypot(a - 0.24, (b - 0.14) * 1.3) > 0.5 ? [0xffffff] : null) } }, // prettier-ignore
  { id: "bach_van_au_ho", ten: "Bạch Văn Ấu Hổ", the: "LT-04", vien: 0x2a2c38, ve: (k, dt, i) => bonChan(k, HO, dt, i), trung: { S: TRANG, R: 6, hoa: ([a, b]) => ((b * 1.9 + a * 0.5 + 10 + (a > 0 ? 0.5 : 0)) % 1 < 0.42 * (abs(a) - 0.12) ? VAN : null) } }, // prettier-ignore
  { id: "thanh_ngoc_linh_xa", ten: "Thanh Ngọc Linh Xà", the: "LT-05", vien: 0x08302c, ve: ran, trung: { S: NGOC, nam: true, cao: 16, R: 4.8, hoa: ([a, b]) => (abs(a) < 0.62 && abs(b - 0.3 - 0.34 * sin(a * 7)) < 0.2 ? -1.3 : 0.7) } }, // prettier-ignore
  { id: "bach_hac_linh", ten: "Bạch Hạc Linh", the: "LT-06", vien: 0x343a54, ve: hac, trung: { S: [0xa89c84, 0xd0c4a8, 0xf0e8d0, 0xfffcf0], cao: 17, R: 5 } }, // prettier-ignore
];
export const KHUNG = { w: 48, h: 50, dat: 39 };

/** Một khung: `dt` nghi / di, `huong` down / up / ngang (mặt sang phải; bên kia lật gương). */
export function ve(id, dt, huong, i) {
  const c = LINH_THU.find((l) => l.id === id);
  const k = new Khoi(KHUNG.w, KHUNG.h, KHUNG.dat, huong, c.vien);
  c.ve(k, dt, i);
  return k.xong();
}
export function veTrung(id) {
  const c = LINH_THU.find((l) => l.id === id);
  return trung(c.trung.S, { ...c.trung, vien: c.vien });
}
