// Bộ nét vẽ của bản thử Opus 5.6 (QUYET_DINH_M3 mục 93). Viết mới, chỉ dùng lại `Surface` (mặt vẽ + mã hoá PNG);
// không gọi mã vẽ của bản Fable hay Opus 5.5. Hai ý chính:
//  - KHỐI MỀM: nhiều ống / cầu hoà thành một trường độ cao, tô sáng theo pháp tuyến của cả khối (không thấy từng quả cầu rời);
//  - TÁN LÁ: ghép từ cụm lá vài điểm ảnh, mỗi cụm một tông theo vị trí trên tán, mép tán tự lởm chởm.
import { Surface } from "../avatar/surface.mjs";

/** Băm tất định 0..1. */
export function bam(a, b = 0, c = 0) {
  let h = Math.imul(a | 0, 374761393) ^ Math.imul(b | 0, 668265263) ^ Math.imul(c | 0, 2147483647);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
export function tron(a, b, t) {
  const k = (s) => Math.round(((a >> s) & 255) * (1 - t) + ((b >> s) & 255) * t);
  return (k(16) << 16) | (k(8) << 8) | k(0);
}
/** Chọn tông theo mức sáng 0..1 (mảng màu xếp tối -> sáng, tự chọn tay cho từng vật). */
export const tong = (R, l) => R[Math.max(0, Math.min(R.length - 1, Math.floor(l * R.length)))];

const SANG = [-0.52, -0.66, 0.54];

/**
 * Mép bãi đá `w x h`: điểm (x, y) có nằm trong bãi không. Bốn góc khuyết tròn, cạnh lởm chởm theo `hat`, nên nền bãi không thành ô vuông khi đứng riêng;
 * giữa cạnh chỉ hụt 0-1 điểm nên các bãi cạnh nhau vẫn liền.
 */
export function trongBai(x, y, w, h, hat) {
  const r = Math.min(w, h) * 0.34;
  const gx = Math.min(x + 0.5, w - x - 0.5);
  const gy = Math.min(y + 0.5, h - y - 0.5);
  const rang = bam(x >> 1, y >> 1, hat + 77) * 1.7;
  if (gx >= r || gy >= r) return Math.min(gx, gy) >= rang * 0.9;
  return Math.hypot(r - gx, r - gy) <= r - rang;
}
export class Tranh {
  constructor(w, h) {
    this.w = w;
    this.h = h;
    this.s = new Surface(w, h);
  }
  px(x, y, c, a = 255) {
    this.s.set(Math.round(x), Math.round(y), c, a);
  }
  dac(x, y) {
    return this.s.alpha(x, y) === 255;
  }
  mau(x, y) {
    return this.s.rgb(x, y);
  }
  /** Phủ màu bán trong suốt lên điểm đã có; chỗ trống thì để điểm mờ. */
  phu(x, y, c, a) {
    x = Math.round(x);
    y = Math.round(y);
    if (!this.s.inside(x, y)) return;
    if (this.dac(x, y)) this.s.set(x, y, tron(this.mau(x, y), c, a));
    else this.s.set(x, y, c, Math.max(this.s.alpha(x, y), Math.round(a * 255)));
  }
  /** Hộp bao các điểm `[x, y]`, nới `le` điểm mỗi phía, cắt theo khung: [x đầu, y đầu, x cuối, y cuối]. */
  hop(pts, le) {
    const xs = pts.map((p) => p[0]);
    const ys = pts.map((p) => p[1]);
    return [
      Math.max(0, Math.floor(Math.min(...xs) - le)),
      Math.max(0, Math.floor(Math.min(...ys) - le)),
      Math.min(this.w - 1, Math.ceil(Math.max(...xs) + le)),
      Math.min(this.h - 1, Math.ceil(Math.max(...ys) + le)),
    ];
  }
  /** Đa giác (tâm điểm ảnh), `to` là màu hoặc hàm (x, y). */
  da(pts, to) {
    // chỉ quét hộp bao (nới 1 điểm): ngoài hộp chắc chắn không nằm trong đa giác
    const [x0, y0, x1, y1] = this.hop(pts, 1);
    for (let y = y0; y <= y1; y++)
      for (let x = x0; x <= x1; x++) {
        let trong = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const [xi, yi] = pts[i];
          const [xj, yj] = pts[j];
          if (
            yi > y + 0.5 !== yj > y + 0.5 &&
            x + 0.5 < ((xj - xi) * (y + 0.5 - yi)) / (yj - yi) + xi
          )
            trong = !trong;
        }
        if (!trong) continue;
        const c = typeof to === "function" ? to(x, y) : to;
        if (c != null) this.px(x, y, c);
      }
  }
  /** Nét 1 điểm qua các điểm (không góc vuông thừa). */
  net(pts, c) {
    for (let i = 0; i + 1 < pts.length; i++) {
      const [x0, y0] = pts[i];
      const [x1, y1] = pts[i + 1];
      const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let k = 0; k <= n; k++)
        this.px(
          x0 + ((x1 - x0) * k) / n,
          y0 + ((y1 - y0) * k) / n,
          typeof c === "function" ? c(i, k / n) : c,
        );
    }
  }
  /**
   * Khối mềm: `ong` = [[x0, y0, r0, x1, y1, r1], ...] hoà với nhau (`dinh` càng lớn càng chảy vào nhau); `day` = bán kính vê mép.
   * `to(x, y, sang, f)` nhận mức sáng 0..1 (pháp tuyến cả khối) và khoảng cách tới mép, trả màu.
   */
  khoi(ong, to, { dinh = 1, day = 5 } = {}) {
    const f = (x, y) => {
      let s = 0;
      for (const [x0, y0, r0, x1 = x0, y1 = y0, r1 = r0] of ong) {
        const dx = x1 - x0;
        const dy = y1 - y0;
        const t = Math.max(
          0,
          Math.min(1, ((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1)),
        );
        s += Math.exp((r0 + (r1 - r0) * t - Math.hypot(x - x0 - dx * t, y - y0 - dy * t)) / dinh);
      }
      return dinh * Math.log(s || 1e-30);
    };
    const cao = (x, y) => {
      const d = Math.max(0, Math.min(day, f(x, y)));
      return Math.sqrt(d * (2 * day - d));
    };
    // Xa mọi ống hơn `bán kính + dinh * ln(số ống)` thì tổng các mũ <= 1, tức d <= 0: chỉ quét hộp bao, hình không đổi điểm nào.
    const rMax = Math.max(0, ...ong.map(([, , r0, , , r1 = r0]) => Math.max(r0, r1)));
    const [hx0, hy0, hx1, hy1] = this.hop(
      ong.flatMap(([x0, y0, , x1 = x0, y1 = y0]) => [
        [x0, y0],
        [x1, y1],
      ]),
      rMax + dinh * Math.log(ong.length || 1) + 1,
    );
    for (let y = hy0; y <= hy1; y++)
      for (let x = hx0; x <= hx1; x++) {
        const cx = x + 0.5;
        const cy = y + 0.5;
        const d = f(cx, cy);
        if (d <= 0) continue;
        const nx = cao(cx - 0.6, cy) - cao(cx + 0.6, cy);
        const ny = cao(cx, cy - 0.6) - cao(cx, cy + 0.6);
        const l = Math.hypot(nx, ny, 1.2);
        const s = (nx * SANG[0] + ny * SANG[1] + 1.2 * SANG[2]) / l;
        const c = to(x, y, Math.max(0, Math.min(1, s * 0.62 + 0.3)), d);
        if (c != null) this.px(x, y, c);
      }
  }
  /**
   * Tán lá: `cum` = [[cx, cy, rx, ry], ...] (sau -> trước). Nền tối, rồi rải cụm lá theo lưới lệch: tông theo độ sáng của cụm tán
   * chứa nó cộng độ cao trên toàn cây; cụm lá mép tán thò ra ngoài làm mép lởm chởm.
   */
  tan(cum, R, { hat = 1, la = 2.4, dauLa = null, sangThem = 0 } = {}) {
    const y0 = Math.min(...cum.map((c) => c[1] - c[3]));
    const y1 = Math.max(...cum.map((c) => c[1] + c[3]));
    cum.forEach(([cx, cy, rx, ry], i) => {
      for (let y = Math.floor(cy - ry); y <= cy + ry; y++)
        for (let x = Math.floor(cx - rx); x <= cx + rx; x++)
          if (((x + 0.5 - cx) / (rx - 0.6)) ** 2 + ((y + 0.5 - cy) / (ry - 0.6)) ** 2 < 1)
            this.px(x, y, y > cy + ry * 0.35 ? R[0] : R[1]);
      const diem = [];
      for (let gy = -ry; gy <= ry; gy += la * 0.8)
        for (let gx = -rx; gx <= rx; gx += la) {
          const k = Math.round(gx * 7 + gy * 131);
          const x = cx + gx + (bam(k, i, hat) - 0.5) * la;
          const y = cy + gy + (bam(k, i, hat + 9) - 0.5) * la;
          const nx = (x - cx) / rx;
          const ny = (y - cy) / ry;
          const d = nx * nx + ny * ny;
          if (d > 1) continue;
          const l =
            0.42 -
            nx * 0.26 -
            ny * 0.42 +
            (1 - (y - y0) / (y1 - y0)) * 0.2 -
            0.06 +
            (bam(k, i, hat + 5) - 0.5) * 0.2 +
            sangThem;
          if (l < 0.2 && bam(k, i, hat + 3) < 0.5) continue; // hở chỗ tối
          diem.push([x, y, l, bam(k, i, hat + 7)]);
        }
      diem.sort((a, b) => a[2] - b[2]);
      for (const [x, y, l, h] of diem) {
        const c = tong(R, l);
        const L = dauLa ?? LA;
        for (const [dx, dy, t] of L[Math.floor(h * L.length)])
          this.px(x + dx, y + dy, t ? tong(R, l - 0.17) : c);
      }
    });
  }
  /** Viền ngoài 1 điểm: màu kề trộn về `toi`; phía sáng (trên-trái) nhạt hơn phía khuất. */
  vien(toi, { sang = 0.62, khuat = 0.86 } = {}) {
    const ra = [];
    for (let y = 0; y < this.h; y++)
      for (let x = 0; x < this.w; x++) {
        if (this.dac(x, y)) continue;
        for (const [dx, dy, k] of [
          [0, -1, khuat],
          [-1, 0, khuat],
          [1, 0, sang],
          [0, 1, sang],
        ])
          if (this.dac(x + dx, y + dy)) {
            ra.push([x, y, tron(this.mau(x + dx, y + dy), toi, k)]);
            break;
          }
      }
    for (const [x, y, c] of ra) this.px(x, y, c);
  }
  /** Bóng tiếp đất, chỉ vào chỗ trống. */
  bong(cx, cy, rx, ry, a = 70) {
    for (let y = 0; y < this.h; y++)
      for (let x = 0; x < this.w; x++)
        if (((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2 < 1 && !this.s.alpha(x, y))
          this.s.set(x, y, 0x10140c, a);
  }
}
/** Dấu cụm lá: [dx, dy, tối hơn một bậc?]. */
const LA = [
  [
    [0, 0],
    [1, 0],
    [0, 1, 1],
  ],
  [
    [0, 0],
    [1, 0],
    [2, 0, 1],
    [1, 1, 1],
  ],
  [
    [0, 0],
    [-1, 1],
    [0, 1, 1],
  ],
  [
    [0, 0],
    [1, 1, 1],
    [1, 0],
  ],
];
