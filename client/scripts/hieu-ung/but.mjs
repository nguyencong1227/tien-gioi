// BỘ BÚT hiệu ứng chiêu (QUYET_DINH_M3 mục 96.2, #2380): chỉ là CÔNG CỤ vẽ (màn, trường sáng, nét thuôn, thanh kiếm, nhiễu),
// KHÔNG phải khuôn hiệu ứng: hình, chuyển động, bố cục, bảng màu của từng chiêu nằm ở `hu-<hệ>.mjs`, mỗi chiêu một hàm riêng.
// Tất định (không Math.random).

/** Băm tất định 0..1. */
export function bam(a, b, c = 0) {
  let h =
    (Math.imul(a | 0, 73856093) ^ Math.imul(b | 0, 19349663) ^ Math.imul(c | 0, 83492791)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 0x5bd1e995) >>> 0;
  return ((h ^ (h >>> 15)) >>> 0) / 4294967296;
}

/** Nhiễu mượt 0..1 (nội suy lưới băm), dùng cho mây, bụi, mép rách. */
export function nhieu(x, y, hat = 0) {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const m = (t) => t * t * (3 - 2 * t);
  const u = m(x - xi);
  const v = m(y - yi);
  const g = (i, j) => bam(xi + i, yi + j, hat);
  return (g(0, 0) * (1 - u) + g(1, 0) * u) * (1 - v) + (g(0, 1) * (1 - u) + g(1, 1) * u) * v;
}

export const kep = (t, a = 0, b = 1) => Math.max(a, Math.min(b, t));
/** Tiến độ 0..1 của `x` trong đoạn [a, b], vào ra mềm. */
export const em = (a, b, x) => {
  const t = kep((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};

/** Lấy mẫu đường Bezier bậc ba (hoặc bậc hai nếu bỏ `d`). */
export function cong(a, b, c, d, n = 48) {
  const out = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const s = 1 - t;
    out.push(
      d
        ? [0, 1].map(
            (j) => s ** 3 * a[j] + 3 * s * s * t * b[j] + 3 * s * t * t * c[j] + t ** 3 * d[j],
          )
        : [0, 1].map((j) => s * s * a[j] + 2 * s * t * b[j] + t * t * c[j]),
    );
  }
  return out;
}
/** Lấy mẫu cung elip từ góc `g0` tới `g1`. */
export function cung(cx, cy, rx, ry, g0, g1, n = 72) {
  return Array.from({ length: n + 1 }, (_, i) => {
    const g = g0 + ((g1 - g0) * i) / n;
    return [cx + Math.cos(g) * rx, cy + Math.sin(g) * ry];
  });
}

/** TRƯỜNG SÁNG: mỗi điểm giữ cường độ lớn nhất; đổ ra màn bằng bảng bậc nên mép luôn sắc, không nhoè. */
export class Truong {
  constructor(w, h) {
    this.w = w;
    this.h = h;
    this.f = new Float32Array(w * h);
  }
  /** Chấm tròn bán kính `r`, đỉnh `v`, giảm dần ra mép. */
  cham(x, y, r, v) {
    for (let j = Math.floor(y - r); j <= y + r; j++)
      for (let i = Math.floor(x - r); i <= x + r; i++) {
        if (i < 0 || j < 0 || i >= this.w || j >= this.h) continue;
        const d = ((i + 0.5 - x) ** 2 + (j + 0.5 - y) ** 2) / (r * r);
        if (d >= 1) continue;
        const k = j * this.w + i;
        const s = v * (1 - d);
        if (s > this.f[k]) this.f[k] = s;
      }
    return this;
  }
  /** Nét thuôn theo đường `ds`: `rong(t)` bán kính, `gia(t)` cường độ (t = 0 đầu đường .. 1 cuối). */
  net(ds, rong, gia = () => 1) {
    let tong = 0;
    const dai = [0];
    for (let i = 1; i < ds.length; i++)
      dai.push((tong += Math.hypot(ds[i][0] - ds[i - 1][0], ds[i][1] - ds[i - 1][1])));
    if (!tong) return this;
    let i = 1;
    for (let s = 0; s <= tong; s += 0.5) {
      while (i < ds.length - 1 && dai[i] < s) i++;
      const q = (s - dai[i - 1]) / (dai[i] - dai[i - 1] || 1);
      const t = s / tong;
      const r = rong(t);
      if (r <= 0.05) continue;
      this.cham(
        ds[i - 1][0] + (ds[i][0] - ds[i - 1][0]) * q,
        ds[i - 1][1] + (ds[i][1] - ds[i - 1][1]) * q,
        Math.max(0.75, r),
        gia(t),
      );
    }
    return this;
  }
  /** Nhân từng điểm với `fn(x, y)` (khoét, làm rách mép). */
  nhan(fn) {
    for (let y = 0; y < this.h; y++)
      for (let x = 0; x < this.w; x++) {
        const k = y * this.w + x;
        if (this.f[k]) this.f[k] *= fn(x + 0.5, y + 0.5);
      }
    return this;
  }
}

/** MÀN: khung RGBA, chồng lớp đúng công thức "over". */
export class Man {
  constructor(w, h) {
    this.w = w;
    this.h = h;
    this.data = new Uint8ClampedArray(w * h * 4);
  }
  phu(x, y, c, a = 255) {
    x = Math.floor(x);
    y = Math.floor(y);
    if (x < 0 || y < 0 || x >= this.w || y >= this.h || a <= 0) return;
    const i = (y * this.w + x) * 4;
    const s = Math.min(1, a / 255);
    const nen = this.data[i + 3] / 255;
    const ra = s + nen * (1 - s);
    for (let k = 0; k < 3; k++) {
      const m = (c >> (16 - 8 * k)) & 255;
      this.data[i + k] = Math.round((m * s + this.data[i + k] * nen * (1 - s)) / ra);
    }
    this.data[i + 3] = Math.round(ra * 255);
  }
  /** Đổ trường sáng theo bảng bậc `[[ngưỡng, màu, alpha], ...]` xếp từ ngưỡng CAO xuống thấp; `mo` nhân alpha. */
  do(T, bac, mo = 1) {
    for (let y = 0; y < this.h; y++)
      for (let x = 0; x < this.w; x++) {
        const v = T.f[y * this.w + x];
        if (v <= 0) continue;
        const b = bac.find(([n]) => v >= n);
        if (b) this.phu(x, y, b[1], b[2] * mo);
      }
    return this;
  }
  /** Tô mọi điểm mà `fn(x, y)` trả `[màu, alpha]`. */
  to(fn) {
    for (let y = 0; y < this.h; y++)
      for (let x = 0; x < this.w; x++) {
        const r = fn(x + 0.5, y + 0.5);
        if (r) this.phu(x, y, r[0], r[1]);
      }
    return this;
  }
  /** Đốm sáng chữ thập cỡ `n`. */
  sao(x, y, n, c, loi, a = 255) {
    for (let i = 1; i <= n; i++)
      for (const [dx, dy] of [
        [i, 0],
        [-i, 0],
        [0, i],
        [0, -i],
      ])
        this.phu(x + dx, y + dy, c, a * (1 - (i - 1) / (n + 1)));
    this.phu(x, y, loi, a);
  }
  /**
   * Thanh kiếm: mũi tại (x, y), hướng `g`, dài `L`, nửa rộng lưỡi `r`; hai mặt lưỡi sáng / tối, sống giữa, chắn tay, chuôi.
   * `P = {sang, giua, toi, chan, chuoi}`.
   */
  kiem(x, y, g, L, r, P, a = 255) {
    const c = Math.cos(g);
    const s = Math.sin(g);
    const luoi = L * 0.76;
    const chan = Math.max(1.4, L * 0.045);
    for (let j = Math.floor(y - L - 4); j <= y + L + 4; j++)
      for (let i = Math.floor(x - L - 4); i <= x + L + 4; i++) {
        const dx = i + 0.5 - x;
        const dy = j + 0.5 - y;
        const u = -(dx * c + dy * s); // 0 mũi .. L cuối chuôi
        const n = -dx * s + dy * c;
        const e = Math.abs(n);
        if (u < 0 || u > L) continue;
        const tren = n * (c >= 0 ? 1 : -1) < 0;
        if (u < luoi) {
          const rr = Math.max(0.55, r * kep(u / (r * 3.2)));
          if (e > rr) continue;
          this.phu(i, j, e < 0.5 && r > 1.6 ? P.giua : tren ? P.sang : P.toi, a);
        } else if (u < luoi + chan) {
          if (e <= r * 2.1 + 0.4) this.phu(i, j, tren ? P.sang : P.chan, a);
        } else if (u > L - 1.6) {
          if (e <= Math.max(0.9, r * 0.8)) this.phu(i, j, P.chan, a);
        } else if (e <= Math.max(0.6, r * 0.55)) this.phu(i, j, P.chuoi, a);
      }
    return this;
  }
}

// --- Phép vẽ hay dùng (từ lô Băng + Phong) ---
/** Điểm cách (x, y) đoạn `r` theo hướng `g`. */
export const doi = (x, y, g, r) => [x + Math.cos(g) * r, y + Math.sin(g) * r];
/** Đoạn [a, b] (0..1) của một đường đã lấy mẫu. */
export const khuc = (ds, a, b) =>
  ds.slice(Math.floor(kep(a) * (ds.length - 1)), Math.floor(kep(b) * (ds.length - 1)) + 1);
/** Một nét thuôn đổ thẳng ra màn. */
export const net = (m, ds, rong, bac, mo = 1, gia = undefined) => {
  if (ds.length > 1 && mo > 0) m.do(new Truong(m.w, m.h).net(ds, rong, gia), bac, mo);
};

// --- Phép vẽ gom từ lô Lôi + Âm và Vô sắc ---
/** Đường sét gãy khúc từ `a` tới `b`: `n` khúc, lệch ngang tối đa `lech`, `hat` đổi dáng. */
export function gay(a, b, n, lech, hat) {
  const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
  const L = Math.hypot(dx, dy) || 1;
  return Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n;
    const e = i === 0 || i === n ? 0 : (i % 2 ? 1 : -1) * (0.35 + bam(i, hat) * 0.65) * lech;
    return [a[0] + dx * t - (dy / L) * e, a[1] + dy * t + (dx / L) * e];
  });
}
/** Mờ dần `n` hàng trên cùng: thứ rơi từ ngoài khung vào không bị cắt ngang. */
export function moTren(m, n) {
  for (let y = 0; y < n; y++) for (let x = 0; x < m.w; x++) m.data[(y * m.w + x) * 4 + 3] *= y / n;
  return m;
}
/** Bậc màu ba nấc: lõi, thân, quầng. */
export const bac3 = (l, s, q, a = 255, aq = 150) => [
  [0.62, l, a],
  [0.3, s, a],
  [0, q, aq],
];

/** Khép một vòng điểm điều khiển thành đường cong mềm (Catmull-Rom); điểm có phần tử thứ ba = góc nhọn. */
export function vongMem(P, n = 7) {
  const out = [];
  const N = P.length;
  for (let i = 0; i < N; i++) {
    const [a, b, c, d] = [P[(i + N - 1) % N], P[i], P[(i + 1) % N], P[(i + 2) % N]];
    const t1 = [0, 1].map((j) => (b[2] ? 0 : (c[j] - a[j]) / 2));
    const t2 = [0, 1].map((j) => (c[2] ? 0 : (d[j] - b[j]) / 2));
    for (let q = 0; q < n; q++) {
      const t = q / n;
      const [t2_, t3] = [t * t, t * t * t];
      out.push(
        [0, 1].map(
          (j) =>
            (2 * t3 - 3 * t2_ + 1) * b[j] +
            (t3 - 2 * t2_ + t) * t1[j] +
            (3 * t2_ - 2 * t3) * c[j] +
            (t3 - t2_) * t2[j],
        ),
      );
    }
  }
  return out;
}
/** Tô kín một vòng mềm. `mau(x, y, e)` trả màu hoặc [màu, alpha]; `e` = khoảng cách tới mép (px). `vien` = màu viền. */
export function mang(m, P, mau, vien = null, a = 255, day = 1.1) {
  const V = vongMem(P);
  const xs = V.map((p) => p[0]);
  const ys = V.map((p) => p[1]);
  const [x0, x1] = [Math.max(0, Math.floor(Math.min(...xs))), Math.min(m.w - 1, Math.max(...xs))];
  const [y0, y1] = [Math.max(0, Math.floor(Math.min(...ys))), Math.min(m.h - 1, Math.max(...ys))];
  for (let y = y0; y <= y1; y++)
    for (let x = x0; x <= x1; x++) {
      const [u, v] = [x + 0.5, y + 0.5];
      let trong = false;
      let e = 1e9;
      for (let i = 0, j = V.length - 1; i < V.length; j = i++) {
        const [ax, ay] = V[i];
        const [bx, by] = V[j];
        if (ay > v !== by > v && u < ((bx - ax) * (v - ay)) / (by - ay) + ax) trong = !trong;
        const [dx, dy] = [bx - ax, by - ay];
        const t = kep(((u - ax) * dx + (v - ay) * dy) / (dx * dx + dy * dy || 1));
        e = Math.min(e, Math.hypot(u - ax - dx * t, v - ay - dy * t));
      }
      if (!trong) continue;
      const c = vien !== null && e < day ? vien : typeof mau === "function" ? mau(u, v, e) : mau;
      if (c === null) continue;
      if (Array.isArray(c)) m.phu(x, y, c[0], (c[1] * a) / 255);
      else m.phu(x, y, c, a);
    }
}
/** Dán màn `n` lên `m`, giữ điểm mà `loc(x, y)` cho qua (trả hệ số alpha). */
export function dan(m, n, loc = () => 1) {
  return m.to((x, y) => {
    const i = (Math.floor(y) * m.w + Math.floor(x)) * 4;
    if (!n.data[i + 3]) return null;
    const q = loc(x, y);
    return q > 0
      ? [(n.data[i] << 16) | (n.data[i + 1] << 8) | n.data[i + 2], n.data[i + 3] * q]
      : null;
  });
}
/** Giọt máu: đầu tròn dưới, đuôi nhọn theo hướng `g` ngược lại. */
export function giot(m, x, y, r, g, mo = 1, C = [0xff8c84, 0xc81830, 0x5c0818]) {
  net(
    m,
    [doi(x, y, g + Math.PI, r * 2.6), [x, y]],
    (t) => 0.3 + t * t * r,
    [
      [0.35, C[1], 255],
      [0, C[2], 245],
    ],
    mo,
  );
  if (r > 1.4) m.phu(x - r * 0.35, y - r * 0.35, C[0], 255 * mo);
}
