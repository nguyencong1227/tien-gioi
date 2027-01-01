// Khung chung của linh thú (#3504): dải màu, dây đỏ + chuông (mọi con đều đeo để không lẫn với quái), bước chân và dáng bốn chân. Loài ở `linh-thu.mjs` và `loai-dot-2.mjs`.
import { HUONG } from "./khoi.mjs";

const { abs, cos, PI, sin } = Math;
export const TAU = 2 * PI;
export const DONG_TAC = { nghi: 4, di: 8 };
export { HUONG };

export const TRANG = [0x8088a4, 0xb0b8cc, 0xdce2ec, 0xf6f8fc, 0xffffff];
export const HONG = [0xb05068, 0xdc7c8c, 0xf4a8b0, 0xffd0d0];
export const VANG = [0x8c5414, 0xc08424, 0xe8b440, 0xfcdc78, 0xfff4b8];
export const BUNG_VANG = [0xb88c50, 0xdcb478, 0xf4d8a4, 0xfff0cc];
export const BAC = [0x5c688c, 0x8896b4, 0xb0bed4, 0xd6e0ee, 0xf4f8fe];
export const VAN = [0x20242e, 0x30343f, 0x444a58];
export const NGOC = [0x0c5044, 0x18806a, 0x30b08c, 0x6cdcb0, 0xc0fce0];
export const BUNG_NGOC = [0x58a890, 0x90d8b8, 0xc8f4dc, 0xf0fff4];
export const CHAN_HAC = [0x4c5470, 0x6c7694, 0x8c98b4];
export const DEN = [0x1c2030, 0x2c3248, 0x444c68];
export const DO = [0x8c1c20, 0xc83030, 0xec5444];
export const CHUONG = { v: 0xffd850, t: 0xb87818, s: 0xfff8d0 };

/** Dây đỏ quanh cổ ở `c` bán kính `R`, chuông trước ngực. */
export function vongCo(k, [f, r, u], R, nga = 0.5) {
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
export const buoc = (p, sai, nhac) => {
  const q = ((p % 1) + 1) % 1;
  return q < 0.55 ? [sai * (0.5 - q / 0.55), 0] : [sai * ((q - 0.55) / 0.45 - 0.5), sin(((q - 0.55) / 0.45) * PI) * nhac]; // prettier-ignore
};

/** Thú con bốn chân. `c` số đo loài. */
export function bonChan(k, c, dt, i) {
  const di = dt === "di";
  const pha = i / DONG_TAC[dt];
  const nhun = di ? abs(sin(pha * TAU)) * 0.9 : 0;
  const tho = di ? 0 : [0, 0.25, 0.5, 0.25][i];
  const uT = c.chan + c.than * 0.72 + nhun;
  const L = c.dai / 2;
  const vai = c.vai ?? 0; // vai cao hơn mông (khỉ chống tay)
  // chân: chéo cặp
  [
    [L * 0.8, -1, 0],
    [L * 0.8, 1, 0.5],
    [-L * 0.8, -1, 0.5],
    [-L * 0.8, 1, 0],
  ].forEach(([f, b, l]) => {
    const [x, y] = di ? buoc(pha + l, c.sai, c.nhac) : [0, 0];
    const r = b * c.than * (f < 0 ? 0.74 : 0.6);
    k.chuoi([[f, r, uT - 1 + (f > 0 ? vai : 0), c.rChan * 1.15], [f + x * 0.5, r, c.chan * 0.55 + y, c.rChan], [f + x + 0.5, r, c.rChan * 0.8 + y, c.rChan]], c.S, { hoa: c.hoaChan, nen: b < 0 ? -0.5 : 0 }); // prettier-ignore
  });
  // đuôi
  k.chuoi(c.duoi(pha, di).map(([f, r, u, R]) => [f - L, r, u + uT, R]), c.Sduoi ?? c.S, { hoa: c.hoaDuoi }); // prettier-ignore
  // thân
  k.chuoi([[-L, 0, uT + (c.mong ?? 0), c.than * 1.16], [0, 0, uT + tho * 0.4, c.than * 0.95 + tho * 0.4], [L, 0, uT + 0.4 + vai, c.than * 0.98]], c.S, { hoa: c.hoaThan, nen: 0.6 }); // prettier-ignore
  // đầu
  const gat = di ? sin(pha * TAU * 2) * 0.35 : tho * 0.6;
  const [df, du] = [L + c.dau[0], uT + vai + c.dau[1] + gat];
  vongCo(
    k,
    [L + 1.4 + (c.toiCo ?? 0), 0, uT + vai + c.dau[1] * 0.1 + (c.nangCo ?? 0)],
    c.than * 1.06,
    0.85,
  );
  // nơ ở gáy: nhìn từ sau lưng vẫn thấy dấu linh thú. Một khối LIỀN: hai chấm đỏ rời thì ra đôi mắt
  k.chuoi([[L - 2.2, -2.5, uT + vai * 0.7 + c.than + 0.9, 1.3], [L - 2.2, 0, uT + vai * 0.7 + c.than + (c.noGiua ?? 0.5), 1.1], [L - 2.2, 2.5, uT + vai * 0.7 + c.than + 0.9, 1.3]], DO); // prettier-ignore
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
  for (const b of [-1, 1]) k.cham(o(c.mat[0], c.mat[1] * b, c.mat[2], 0), nham ? ["..", "dd"] : c.kieuMat ?? [c.S === VANG ? "sd" : "dd", "md"], { s: 0xffffff, d: 0x1c1824, m: c.mauMat }); // prettier-ignore
  const m = c.mom.at(-1);
  k.cham(o(m[0] + m[3], 0, m[2] + m[3] * 0.35, 0), k.huong === "down" ? ["mm"] : ["m"], { m: c.mui ?? 0x3c2430 }); // prettier-ignore
  c.them?.(k, o, i, di, { L, uT, pha, df, du });
}

/** Đuôi xù: các nút từ gốc ra chóp, ve vẩy theo pha; `lech` nghiêng chóp hẳn về một bên để nhìn từ sau không thành cục giữa lưng. */
export const duoiXu = (ds, lac, lech = 0) => (pha, di) =>
  ds.map(([f, u, R], j) => [f, sin(pha * TAU - j * 0.5) * lac * (j / ds.length) * (di ? 1.2 : 1) + (lech * j) / (ds.length - 1), u, R]); // prettier-ignore
export const tapChong = (t, S) => (_p, q) => (q > t ? S : null);
