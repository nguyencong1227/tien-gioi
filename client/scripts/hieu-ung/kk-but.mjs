// BÚT CHUNG của khoảnh khắc trùm (#2900): khung, neo, và phép vẽ dùng ở nhiều họ (thân dài có vảy, vảy, vết nứt, đá vụn).
// Hình của từng khoảnh khắc nằm ở `khoanh-khac*.mjs`, mỗi khoảnh khắc một hàm riêng.
import { bam, dan, gay, Man, mang, net } from "./but.mjs";

const { PI, sin, cos, max, min, floor, hypot, atan2 } = Math;
const TAU = PI * 2;
export const RONG = 152;
export const CAO = 156;
export const NEO = [76, 122];
const [CX, CY] = NEO;
export const moi = () => new Man(RONG, CAO);

/** Thân rắn / giao có vảy theo đường `ds` (vẽ từ đuôi tới đầu): `rong(t)` nửa bề ngang; `P = {sang, giua, toi, bung, vien}`. */
export function than(m, ds, rong, P, mo = 1, loc = undefined) {
  if (ds.length < 2 || mo <= 0) return;
  const n = moi();
  const N = ds.length - 1;
  const huong = (i) => {
    const [a, b] = [ds[max(0, i - 1)], ds[min(N, i + 1)]];
    return atan2(b[1] - a[1], b[0] - a[0]);
  };
  for (const vien of [true, false])
    for (let i = 0; i <= N; i++) {
      const r = rong(i / N) + (vien ? 1.1 : 0);
      const [x, y] = ds[i];
      const g = huong(i);
      for (let v = floor(y - r); v <= y + r; v++)
        for (let u = floor(x - r); u <= x + r; u++) {
          const [dx, dy] = [u + 0.5 - x, v + 0.5 - y];
          if (hypot(dx, dy) > r) continue;
          if (vien) {
            n.phu(u, v, P.vien, 255);
            continue;
          }
          const q = (-dx * sin(g) + dy * cos(g)) * (cos(g) >= 0 ? 1 : -1); // < 0: lưng, > 0: bụng
          const e = q / r;
          const vay = (floor(i / 3) + floor((q + 40) / 2.4)) % 2 === 0;
          n.phu(u, v, e > 0.45 ? P.bung : e < -0.5 ? P.sang : vay ? P.giua : P.toi, 255);
        }
    }
  dan(m, n, loc ? (x, y) => mo * loc(x, y) : () => mo);
}

/** Một chiếc vảy nhọn đuôi, tâm (x, y), quay góc `g`, dài `s`; `lat` 0..1 là độ nghiêng (vảy lật khi bay). */
export function vay(m, x, y, s, g, lat, C, a = 255) {
  const d = (u, v) => [
    x + cos(g) * u * s - sin(g) * v * s * lat,
    y + sin(g) * u * s + cos(g) * v * s * lat,
  ];
  mang(
    m,
    [
      [...d(-1, 0), 1],
      [...d(-0.35, -0.72)],
      [...d(0.45, -0.5)],
      [...d(1.05, 0), 1],
      [...d(0.45, 0.5)],
      [...d(-0.35, 0.72)],
    ],
    (u, v) => ((u - x) * -sin(g) + (v - y) * cos(g) < 0 ? C[0] : C[1]),
    s > 2.6 ? C[2] : null,
    a,
    0.8,
  );
}

/** Vết nứt toả quanh chân trên mặt đất (dẹt theo phối cảnh): `n` nhánh dài `R`, lõi sáng `loi`, mép `mep`. */
export function nut(m, n, R, hat, loi, mep, mo) {
  for (let i = 0; i < n; i++) {
    const g = ((i + bam(i, hat) * 0.6) / n) * TAU;
    const L = R * (0.62 + bam(i, hat, 1) * 0.38);
    const ds = gay(
      [CX + cos(g) * 9, CY + sin(g) * 4],
      [CX + cos(g) * L, CY + sin(g) * L * 0.42],
      5,
      5,
      i + hat,
    );
    net(m, ds, (t) => 2.3 * (1 - t) + 0.7, [[0, mep, 235]], mo);
    if (loi !== null) net(m, ds, (t) => 1.2 * (1 - t) + 0.3, [[0, loi, 255]], mo);
  }
}

/** Đá vụn nảy lên rồi rơi: `t` 0..1 theo đời, `R` tầm văng ngang. */
export function daVun(m, n, t, R, cao, C, mo) {
  for (let i = 0; i < n; i++) {
    const g = (i / n) * TAU + bam(i, 71);
    const v = 0.55 + bam(i, 72) * 0.45;
    const [x, y] = [
      CX + cos(g) * (12 + R * t * v),
      CY + sin(g) * (5 + R * 0.4 * t * v) - 4 * t * (1 - t) * cao * v,
    ];
    const s = 1.4 + bam(i, 73) * 2.2;
    mang(
      m,
      [
        [x - s, y + s * 0.5, 1],
        [x - s * 0.4, y - s, 1],
        [x + s, y - s * 0.3, 1],
        [x + s * 0.6, y + s, 1],
      ],
      (_u, w) => (w < y ? C[0] : C[1]),
      null,
      255 * mo,
    );
  }
}

const NGAY = "2026-12-25";
/** Khai một khoảnh khắc: tên thẻ, hàm vẽ, chú thích (<= 200 ký tự), lớp vẽ so với thân trùm (`truoc` | `sau` lưng). */
export const muc = (ten, ve, chu_thich, lop = "truoc", u = undefined) => ({
  w: RONG,
  h: CAO,
  so_khung: 8,
  neo: NEO,
  ms: 95,
  ngay: NGAY,
  ten,
  chu_thich,
  lop,
  ve,
  /** Phương án U (tuỳ chọn): `{ten, ve, chu_thich}`, khung và lớp như T. */
  ...(u && { u }),
});
