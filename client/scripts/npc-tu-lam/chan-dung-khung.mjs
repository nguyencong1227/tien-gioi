// Bộ khung vẽ CHÂN DUNG 128x128 bằng mã (#2378, CD-01..07): hình = đường cong kín, tô bằng ánh sáng trên-trái theo độ PHỒNG của hình
// (khoảng cách tới mép -> pháp tuyến), rồi ép về dải màu ít bậc nên ra mảng màu pixel gọn, không chuyển sắc mịn. Tất định, không ngẫu nhiên.
import { Surface } from "../avatar/surface.mjs";

export const CO = 128;
const N = CO * CO;

/** Dải màu tối -> sáng nội suy từ ba mốc (tối, giữa, sáng), sáu bậc. */
export function dai(toi, giua, sang) {
  const tron = (a, b, t) => {
    let o = 0;
    for (const s of [16, 8, 0]) {
      const p = (a >> s) & 255;
      const q = (b >> s) & 255;
      o |= Math.round(p + (q - p) * t) << s;
    }
    return o;
  };
  return [toi, tron(toi, giua, 0.5), tron(toi, giua, 0.8), giua, tron(giua, sang, 0.5), sang];
}

/** Đường cong Catmull-Rom qua các điểm. */
export function cong(pts, kin = true, buoc = 8) {
  const n = pts.length;
  const o = [];
  const lay = (i) => (kin ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))]);
  for (let i = 0; i < (kin ? n : n - 1); i++) {
    const [a, b, c, d] = [lay(i - 1), lay(i), lay(i + 1), lay(i + 2)];
    for (let k = 0; k < buoc; k++) {
      const t = k / buoc;
      o.push(
        [0, 1].map(
          (j) =>
            0.5 *
            (2 * b[j] +
              (c[j] - a[j]) * t +
              (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t +
              (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t),
        ),
      );
    }
  }
  if (!kin) o.push(pts[n - 1]);
  return o;
}

/** Mặt nạ (Uint8Array) của một đa giác, lấy mẫu ở tâm điểm ảnh. */
function matNa(poly) {
  const m = new Uint8Array(N);
  for (let y = 0; y < CO; y++) {
    const xs = [];
    for (let i = 0; i < poly.length; i++) {
      const [x0, y0] = poly[i];
      const [x1, y1] = poly[(i + 1) % poly.length];
      if (y0 <= y !== y1 <= y) xs.push(x0 + ((y - y0) * (x1 - x0)) / (y1 - y0));
    }
    xs.sort((a, b) => a - b);
    for (let i = 0; i + 1 < xs.length; i += 2)
      for (let x = Math.max(0, Math.ceil(xs[i])); x <= Math.min(CO - 1, xs[i + 1]); x++)
        m[y * CO + x] = 1;
  }
  return m;
}

/** Khoảng cách tới mép hình (chamfer); mép khung ảnh KHÔNG tính là mép hình, nên vai chạy ra ngoài khung không bị bo. */
function xaMep(m) {
  const d = new Float32Array(N);
  const D = [
    [-1, 0, 1],
    [0, -1, 1],
    [-1, -1, 1.414],
    [1, -1, 1.414],
  ];
  for (let i = 0; i < N; i++) d[i] = m[i] ? 999 : 0;
  for (const s of [1, -1])
    for (let k = 0; k < N; k++) {
      const i = s > 0 ? k : N - 1 - k;
      if (!m[i]) continue;
      const x = i % CO;
      const y = (i / CO) | 0;
      for (const [dx, dy, w] of D) {
        const u = x + dx * s;
        const v = y + dy * s;
        if (u >= 0 && v >= 0 && u < CO && v < CO) d[i] = Math.min(d[i], d[v * CO + u] + w);
      }
    }
  return d;
}

const DEN = [-0.5, -0.62, 0.6];
const MOC = [0.1, 0.3, 0.5, 0.72, 0.88];

/** Bướu sáng / tối hình bầu dục, để nặn gò má, hốc mắt... [x, y, rx, ry, lượng]. */
export const buou = (ds) => (x, y) => {
  let t = 0;
  for (const [cx, cy, rx, ry, a] of ds) {
    const e = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2;
    if (e < 6) t += a * Math.exp(-e);
  }
  return t;
};

/** Nếp vải: dọc theo mỗi đường, một bên tối, bên kia hắt sáng. [điểm[], bề rộng, lượng]. */
export function nep(ds) {
  const duong = ds.map(([p, w, a]) => [cong(p, false, 6), w, a]);
  return (x, y) => {
    let t = 0;
    for (const [p, w, a] of duong) {
      let gan = 1e9;
      let ben = 1;
      let cuoi = 0;
      for (let i = 0; i + 1 < p.length; i++) {
        const [x0, y0] = p[i];
        const dx = p[i + 1][0] - x0;
        const dy = p[i + 1][1] - y0;
        const k = Math.max(
          0,
          Math.min(1, ((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1)),
        );
        const e = Math.hypot(x - x0 - k * dx, y - y0 - k * dy);
        if (e < gan) {
          gan = e;
          ben = dx * (y - y0) - dy * (x - x0) > 0 ? 1 : -1;
          cuoi = (i + k) / (p.length - 1);
        }
      }
      // thuôn dần về cuối nếp
      const luc = a * (1 - cuoi * 0.7) * Math.exp(-((gan / w) ** 2));
      t += ben > 0 ? -luc : luc * 0.55;
    }
    return t;
  };
}

/** Sợi (tóc, râu): dải sáng tối chạy dọc theo `u(x, y)` không đổi. */
export const soi =
  (u, tan = 1, luc = 0.22) =>
  (x, y) => {
    const k = u(x, y) * tan;
    return luc * (Math.sin(k * 6.3) * 0.6 + Math.sin(k * 14.9 + 1.3) * 0.5);
  };
export const cung =
  (...f) =>
  (x, y) =>
    f.reduce((t, g) => t + g(x, y), 0);

export class Tranh {
  constructor() {
    this.s = new Surface(CO, CO);
  }
  /**
   * Tô một hình kín. `mau` = dải sáu bậc; `phong` = bán kính phồng (nhỏ = phẳng, chỉ vát mép); `them(x, y)` cộng vào độ sáng;
   * `trong` = chỉ vẽ trong mặt nạ này; `vien` = màu viền (`null` = không viền); `thang` = giữ góc nhọn. Trả mặt nạ đã vẽ.
   */
  hinh(pts, mau, { phong = 10, them, trong, vien = VIEN, thang = false, nen = 0 } = {}) {
    const m = matNa(thang ? pts : cong(pts));
    const d = xaMep(m);
    let h = new Float32Array(N);
    for (let i = 0; i < N; i++) {
      const t = Math.min(1, d[i] / phong);
      h[i] = phong * Math.sqrt(1 - (1 - t) * (1 - t)) * 0.9;
    }
    // làm mượt để không thấy sống nhọn giữa hình
    for (let lan = 0; lan < 2; lan++) {
      const g = new Float32Array(N);
      for (let y = 0; y < CO; y++)
        for (let x = 0; x < CO; x++) {
          let t = 0;
          let c = 0;
          for (let v = Math.max(0, y - 1); v <= Math.min(CO - 1, y + 1); v++)
            for (let u = Math.max(0, x - 1); u <= Math.min(CO - 1, x + 1); u++) {
              t += h[v * CO + u];
              c++;
            }
          g[y * CO + x] = t / c;
        }
      h = g;
    }
    for (let y = 0; y < CO; y++)
      for (let x = 0; x < CO; x++) {
        const i = y * CO + x;
        if (!m[i] || (trong && !trong[i])) {
          m[i] = 0;
          continue;
        }
        const hx = h[y * CO + Math.min(CO - 1, x + 1)] - h[y * CO + Math.max(0, x - 1)];
        const hy = h[Math.min(CO - 1, y + 1) * CO + x] - h[Math.max(0, y - 1) * CO + x];
        const l = Math.hypot(hx / 2, hy / 2, 1);
        const sang = ((-hx / 2) * DEN[0] + (-hy / 2) * DEN[1] + DEN[2]) / l;
        const t = sang + nen + (them ? them(x, y) : 0);
        let b = 0;
        while (b < 5 && t > MOC[b]) b++;
        this.s.set(x, y, mau[b]);
      }
    if (vien !== null) {
      for (let y = 0; y < CO; y++)
        for (let x = 0; x < CO; x++) {
          const i = y * CO + x;
          if (!m[i]) continue;
          if (
            (x > 0 && !m[i - 1]) ||
            (x < CO - 1 && !m[i + 1]) ||
            (y > 0 && !m[i - CO]) ||
            (y < CO - 1 && !m[i + CO])
          )
            this.s.set(x, y, vien);
        }
    }
    return m;
  }
  /** Nét cọ: `rong` là số hoặc [đầu, giữa, cuối]. */
  net(pts, mau, rong = 1, trong) {
    const p = cong(pts, false, 14);
    const r = typeof rong === "number" ? [rong, rong, rong] : rong;
    p.forEach(([x, y], i) => {
      const t = (i / (p.length - 1)) * 2;
      const w = t < 1 ? r[0] + (r[1] - r[0]) * t : r[1] + (r[2] - r[1]) * (t - 1);
      const b = w / 2;
      for (let v = Math.round(y - b + 0.01); v <= Math.round(y + b - 0.51); v++)
        for (let u = Math.round(x - b + 0.01); u <= Math.round(x + b - 0.51); u++) {
          if (u < 0 || v < 0 || u >= CO || v >= CO) continue;
          if (w > 2.4 && Math.hypot(u - x + 0.2, v - y + 0.2) > b) continue;
          if (!trong || trong[v * CO + u]) this.s.set(u, v, mau);
        }
    });
  }
  /** Đóng dấu hình chữ; `bang` = ký tự -> màu, ký tự lạ thì bỏ qua. */
  dau(x, y, hang, bang) {
    hang.forEach((h, j) =>
      [...h].forEach((c, i) => {
        if (bang[c] !== undefined) this.s.set(x + i, y + j, bang[c]);
      }),
    );
  }
  bauDuc(cx, cy, rx, ry, mau, opt) {
    const p = [];
    for (let i = 0; i < 28; i++) {
      const g = (i / 28) * Math.PI * 2;
      p.push([cx + Math.cos(g) * rx, cy + Math.sin(g) * ry]);
    }
    return this.hinh(p, mau, { thang: true, ...opt });
  }
}
export const VIEN = 0x1a1220;
