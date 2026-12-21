// Bộ nét vẽ điểm ảnh riêng của bản thử Opus (QUYET_DINH_M3 mục 88, #2369). Chỉ dùng lại `Surface`
// (mặt vẽ RGBA + mã hoá PNG) của repo; mọi hình, khối, viền tự vẽ ở đây, không gọi mã vẽ của bản Fable.
import { Surface } from "../avatar/surface.mjs";

/** Trộn hai màu hex theo tỉ lệ t (0 = a, 1 = b). */
export function mix(a, b, t) {
  const c = (s) => Math.round(((a >> s) & 255) * (1 - t) + ((b >> s) & 255) * t);
  return (c(16) << 16) | (c(8) << 8) | c(0);
}

/** Thang màu n bậc từ tối tới sáng quanh màu gốc: bóng ngả lạnh / tím, sáng ngả ấm (đổi sắc, không chỉ đổi độ sáng). */
export function thang(
  goc,
  n = 5,
  { toi = 0x1a1030, sang = 0xfff4dc, sau = 0.62, cao = 0.55 } = {},
) {
  const out = [];
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1);
    out.push(
      t < 0.5 ? mix(toi, goc, 1 - (0.5 - t) * 2 * sau) : mix(goc, sang, (t - 0.5) * 2 * cao),
    );
  }
  return out;
}

export class Ve {
  constructor(w, h) {
    this.s = new Surface(w, h);
    this.w = w;
    this.h = h;
  }
  px(x, y, c, a = 255) {
    this.s.set(Math.round(x), Math.round(y), c, a);
  }
  /** Hoà một điểm bán trong suốt lên điểm đang có (giữ alpha lớn hơn). */
  hoa(x, y, c, a) {
    x = Math.round(x);
    y = Math.round(y);
    if (!this.s.inside(x, y)) return;
    const cu = this.s.alpha(x, y);
    if (!cu) return this.s.set(x, y, c, a);
    this.s.set(x, y, mix(this.s.rgb(x, y), c, a / 255), Math.max(cu, a));
  }
  co(x, y) {
    return this.s.alpha(x, y) > 0;
  }
  mau(x, y) {
    return this.s.rgb(x, y);
  }
  /** Tô elip theo tâm điểm ảnh; `fn(x, y, nx, ny)` trả màu (nx, ny là pháp tuyến chuẩn hoá -1..1). */
  elip(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x + 0.5 - cx) / rx;
        const ny = (y + 0.5 - cy) / ry;
        if (nx * nx + ny * ny > 1) continue;
        const c = typeof fn === "function" ? fn(x, y, nx, ny) : fn;
        if (c != null) this.px(x, y, c);
      }
  }
  /** Tô đa giác (kiểm tâm điểm ảnh). */
  da(pts, fn) {
    const ys = pts.map((p) => p[1]);
    for (let y = Math.floor(Math.min(...ys)); y <= Math.ceil(Math.max(...ys)); y++) {
      const cy = y + 0.5;
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const [x0, y0] = pts[i];
        const [x1, y1] = pts[(i + 1) % pts.length];
        if (y0 <= cy !== y1 <= cy) xs.push(x0 + ((cy - y0) / (y1 - y0)) * (x1 - x0));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2)
        for (let x = Math.ceil(xs[k] - 0.5); x <= Math.floor(xs[k + 1] - 0.5); x++) {
          const c = typeof fn === "function" ? fn(x, y) : fn;
          if (c != null) this.px(x, y, c);
        }
    }
  }
  chunhat(x0, y0, x1, y1, fn) {
    for (let y = y0; y <= y1; y++)
      for (let x = x0; x <= x1; x++) {
        const c = typeof fn === "function" ? fn(x, y) : fn;
        if (c != null) this.px(x, y, c);
      }
  }
  /** Nét thẳng một điểm ảnh (Bresenham). */
  net(x0, y0, x1, y1, c) {
    x0 = Math.round(x0);
    y0 = Math.round(y0);
    x1 = Math.round(x1);
    y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0);
    const dy = -Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1;
    const sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      this.px(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) {
        e += dy;
        x0 += sx;
      }
      if (e2 <= dx) {
        e += dx;
        y0 += sy;
      }
    }
  }
  /**
   * Viền chọn lọc: mỗi điểm trống kề (4 hướng) điểm đặc nhận màu của điểm đặc đó trộn về `toi`
   * (viền ngả theo màu khối, không đen trơn). `mo` > 0 thì viền phía dưới-phải đậm hơn phía trên-trái.
   */
  vien(toi, { dam = 0.72, mo = 0.12 } = {}) {
    const them = [];
    for (let y = 0; y < this.h; y++)
      for (let x = 0; x < this.w; x++) {
        if (this.co(x, y)) continue;
        let nguon = -1;
        let huong = 0;
        for (const [dx, dy] of [
          [-1, 0],
          [1, 0],
          [0, -1],
          [0, 1],
        ])
          if (this.s.alpha(x + dx, y + dy) === 255) {
            nguon = this.mau(x + dx, y + dy);
            huong += -dx - dy;
          }
        if (nguon < 0) continue;
        them.push([x, y, mix(nguon, toi, Math.min(1, dam + (huong > 0 ? mo : 0)))]);
      }
    for (const [x, y, c] of them) this.px(x, y, c);
  }
  /** Bóng đổ mờ dưới chân (elip bán trong suốt, chỉ vào chỗ trống). */
  bong(cx, cy, rx, ry, a = 80, c = 0x000000) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x + 0.5 - cx) / rx;
        const ny = (y + 0.5 - cy) / ry;
        const d = nx * nx + ny * ny;
        if (d > 1 || this.co(x, y)) continue;
        this.px(x, y, c, Math.round(a * (d < 0.45 ? 1 : 0.6)));
      }
  }
}

/** Mức sáng Lambert cho pháp tuyến (nx, ny) với ánh sáng từ trên-trái, có chiều sâu z. */
export function sang(nx, ny, { lx = -0.55, ly = -0.65 } = {}) {
  const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
  const lz = Math.sqrt(Math.max(0, 1 - lx * lx - ly * ly));
  return Math.max(0, nx * lx + ny * ly + nz * lz);
}

/** Chọn bậc trong thang theo mức sáng 0..1, có hoà sắc Bayer 2x2 ở mép bậc để chuyển mềm. */
const BAYER = [
  [0, 2],
  [3, 1],
];
export function bac(R, l, x, y, hoaSac = 0.18) {
  const v = l * (R.length - 1) + (BAYER[y & 1][x & 1] / 4 - 0.375) * hoaSac * 2;
  return R[Math.max(0, Math.min(R.length - 1, Math.round(v)))];
}
