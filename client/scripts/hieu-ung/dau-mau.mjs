// MẪU ĐẦU RỒNG và ĐẦU RẮN (QUYET_DINH_M3 mục 106 điểm 5, #2986): đầu nhìn nghiêng có KHỐI (sáng tối theo mặt cong), dùng chung cho các chiêu
// có rồng / rắn SAU KHI người dùng duyệt mẫu; mỗi chiêu tự chọn bảng màu, góc há, dáng thân, chi tiết phụ.
// Cách vẽ: tô trên màn mịn gấp `MIN` lần rồi gộp mỗi ô về MỘT màu có sẵn trong bảng (màu chiếm nhiều nhất) nên nét vẫn sắc, không nhoè.
// Toạ độ đầu: gốc (0, 0) ở chỗ nối cổ, x hướng ra mõm (~100 đơn vị), y xuống dưới. Tất định (không Math.random).
import { cong, em, kep, Man, vongMem } from "./but.mjs";

const { PI, sin, cos, max, min, floor, hypot, atan2, sqrt, abs } = Math;
const TAU = PI * 2;
const MIN = 4;
/** Hướng ánh sáng trên màn hình: từ trên, hơi lệch trái. */
const SANG = [-0.42, -0.91];

/** Màn mịn: mỗi điểm giữ một màu 24 bit (hoặc -1 = trống). */
class ManMin {
  constructor(w, h) {
    [this.w, this.h] = [w * MIN, h * MIN];
    this.c = new Int32Array(this.w * this.h).fill(-1);
  }
  cham(x, y, c) {
    if (c >= 0 && x >= 0 && y >= 0 && x < this.w && y < this.h) this.c[y * this.w + x] = c;
  }
  /** Gộp về màn thật; thêm viền ngoài một điểm màu `vien`. */
  gop(m, vien, mo = 1) {
    const [W, H] = [m.w, m.h];
    const ra = new Int32Array(W * H).fill(-1);
    const dem = new Map();
    for (let y = 0; y < H; y++)
      for (let x = 0; x < W; x++) {
        dem.clear();
        let dac = 0;
        for (let j = 0; j < MIN; j++)
          for (let i = 0; i < MIN; i++) {
            const c = this.c[(y * MIN + j) * this.w + x * MIN + i];
            if (c < 0) continue;
            dac++;
            dem.set(c, (dem.get(c) ?? 0) + 1);
          }
        if (dac < (MIN * MIN) / 2) continue;
        let [tot, n] = [-1, 0];
        for (const [c, k] of dem) if (k > n) [tot, n] = [c, k];
        ra[y * W + x] = tot;
      }
    const co = (x, y) => x >= 0 && y >= 0 && x < W && y < H && ra[y * W + x] >= 0;
    for (let y = 0; y < H; y++)
      for (let x = 0; x < W; x++) {
        if (ra[y * W + x] >= 0) m.phu(x, y, ra[y * W + x], 255 * mo);
        else if (co(x - 1, y) || co(x + 1, y) || co(x, y - 1) || co(x, y + 1))
          m.phu(x, y, vien, 255 * mo);
      }
    return m;
  }
}

/** Chọn bậc màu trong dải `B` (sáng -> tối) theo độ sáng `l` 0..1. */
const bac = (B, l) => B[min(B.length - 1, max(0, floor((1 - l) * B.length)))];

/** Bút theo khung toạ độ của đầu: đổi điểm đầu -> màn mịn, tô khối và nét. */
class But {
  constructor(n, x, y, s, goc, lat) {
    Object.assign(this, { n, s: s * MIN, x: x * MIN, y: y * MIN, c: cos(goc), d: sin(goc), lat });
  }
  p([u, v]) {
    const a = u * this.lat;
    return [this.x + (a * this.c - v * this.d) * this.s, this.y + (a * this.d + v * this.c) * this.s]; // prettier-ignore
  }
  /**
   * Tô KHỐI kín: `B` dải màu sáng -> tối, `bo` bề rộng phần bo cong (đơn vị đầu), `sang` độ sáng mặt phẳng.
   * `vien` = màu nét ngăn giữa các khối (rộng gần một điểm thật), `them(u, v, l)` chỉnh độ sáng (vảy, nếp).
   */
  khoi(P, B, { bo = 12, sang = 0.62, vien = null, them = null } = {}) {
    const V = vongMem(P.map((q) => [...this.p(q), q[2]]));
    // Cạnh trải phẳng [x, y, dx, dy, dài²]: vòng trong chạy trên mảng số cho nhanh.
    const C = new Float64Array(V.length * 5);
    for (let i = 0; i < V.length; i++) {
      const [a, b] = [V[i], V[(i + 1) % V.length]];
      const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
      C.set([a[0], a[1], dx, dy, dx * dx + dy * dy || 1], i * 5);
    }
    const xs = V.map((q) => q[0]);
    const ys = V.map((q) => q[1]);
    const R = bo * this.s;
    for (let y = max(0, floor(min(...ys))); y <= min(this.n.h - 1, max(...ys)); y++)
      for (let x = max(0, floor(min(...xs))); x <= min(this.n.w - 1, max(...xs)); x++) {
        const [u, v] = [x + 0.5, y + 0.5];
        let trong = false;
        for (let i = 0; i < C.length; i += 5)
          if (
            C[i + 1] > v !== C[i + 1] + C[i + 3] > v &&
            u < (C[i + 2] * (v - C[i + 1])) / C[i + 3] + C[i]
          )
            // prettier-ignore
            trong = !trong;
        if (!trong) continue;
        let [e, ex, ey] = [1e18, 0, 0];
        for (let i = 0; i < C.length; i += 5) {
          const [a, c] = [u - C[i], v - C[i + 1]];
          const t = kep((a * C[i + 2] + c * C[i + 3]) / C[i + 4]);
          const qx = C[i + 2] * t - a;
          const qy = C[i + 3] * t - c;
          const d = qx * qx + qy * qy;
          if (d < e) [e, ex, ey] = [d, qx, qy];
        }
        e = sqrt(e);
        if (vien !== null && e < MIN * 0.8) {
          this.n.cham(x, y, vien);
          continue;
        }
        const ng = (1 - min(1, e / R)) ** 1.3;
        let l = sang + ((ex * SANG[0] + ey * SANG[1]) / (e || 1)) * ng * 0.5;
        if (them) l = them(...this.nguoc(u, v), l);
        this.n.cham(x, y, typeof l === "number" && l >= 2 ? l : bac(B, l));
      }
  }
  /** Điểm màn mịn -> toạ độ đầu. */
  nguoc(x, y) {
    const [a, b] = [(x - this.x) / this.s, (y - this.y) / this.s];
    return [(a * this.c + b * this.d) * this.lat, -a * this.d + b * this.c];
  }
  /** Nét ỐNG thuôn có sáng tối: `rong(t)` nửa bề ngang (đơn vị đầu), tối thiểu nửa điểm thật; `vien` viền ngăn. */
  ong(ds, rong, B, { vien = null, sang = 0.6 } = {}) {
    const D = ds.map((q) => this.p(q));
    const ve = (them, mau) => {
      for (let i = 0; i < D.length - 1; i++) {
        const [a, b] = [D[i], D[i + 1]];
        const L = hypot(b[0] - a[0], b[1] - a[1]) || 1;
        const [nx, ny] = [-(b[1] - a[1]) / L, (b[0] - a[0]) / L];
        for (let k = 0; k < L; k++) {
          const t = (i + k / L) / (D.length - 1);
          const r = max(MIN * 0.5, rong(t) * this.s) + them;
          const [x, y] = [a[0] + ((b[0] - a[0]) * k) / L, a[1] + ((b[1] - a[1]) * k) / L];
          for (let j = floor(y - r); j <= y + r; j++)
            for (let g = floor(x - r); g <= x + r; g++) {
              const [dx, dy] = [g + 0.5 - x, j + 0.5 - y];
              if (dx * dx + dy * dy > r * r) continue;
              if (mau !== null) this.n.cham(g, j, mau);
              else {
                const q = (dx * nx + dy * ny) / r;
                this.n.cham(g, j, bac(B, sang + q * (nx * SANG[0] + ny * SANG[1]) * 0.55));
              }
            }
        }
      }
    };
    if (vien !== null) ve(MIN * 0.8, vien);
    ve(0, null);
  }
  /** Mảng phẳng một màu. */
  mang(P, c) {
    this.khoi(P, [c]);
  }
  /** Chấm tròn dẹt. */
  tron(u, v, rx, ry, c) {
    this.mang(
      Array.from({ length: 8 }, (_, i) => [u + cos((i / 8) * TAU) * rx, v + sin((i / 8) * TAU) * ry]), // prettier-ignore
      c,
    );
  }
}

const quay =
  (o, g) =>
  ([u, v, n]) => {
    const [a, b] = [u - o[0], v - o[1]];
    return [o[0] + a * cos(g) - b * sin(g), o[1] + a * sin(g) + b * cos(g), n];
  };
/** Răng nhọn: gốc rộng `r` quanh (u, v), chóp lệch (du, dv). */
const rang = (b, f, u, v, r, du, dv, P) =>
  b.khoi([[u - r, v, 1], [u + du, v + dv, 1], [u + r, v, 1]].map(f), P.rang, { bo: r * 1.4, sang: 0.8 }); // prettier-ignore

/** Độ sáng của lớp VẢY xếp mái ngói tại (a dọc, b ngang), cỡ vảy `k`: mép vảy tối, đỉnh vảy sáng. */
function vayNgoi(a, b, k) {
  const hang = floor(a / k);
  const t = a / k - hang;
  const lech = b / k + (hang & 1 ? 0.5 : 0);
  const u = lech - floor(lech) - 0.5;
  const cung = 0.4 + 0.6 * sqrt(max(0, 1 - 4 * u * u));
  const d = t - cung;
  return abs(d) < 0.11 ? -0.24 : d < 0 && d > -0.32 ? 0.08 : 0;
}

/**
 * THÂN dài có khối, vẽ từ đuôi tới cổ theo `ds` (điểm màn thật): lưng vảy ngói, bụng đốt ngang, tuỳ chọn gai lưng (`gai`) và hoa văn (`hoa`).
 * `rong(t)` nửa bề ngang (điểm thật); `lung` = 1 / -1: phía nào của đường là lưng.
 */
export function thanKhoi(n, ds, rong, P, { lung = -1, gai = null, hoa = null, vay = 5 } = {}) {
  const D = ds.map(([x, y]) => [x * MIN, y * MIN]);
  const N = D.length - 1;
  let dai = 0;
  const buoc = [];
  for (let i = 0; i < N; i++) {
    const L = hypot(D[i + 1][0] - D[i][0], D[i + 1][1] - D[i][1]);
    buoc.push([dai, L]);
    dai += L;
  }
  const o = (i, k) => {
    const [a, b] = [D[i], D[i + 1]];
    // Hướng nội suy giữa hai đốt để vảy không gãy.
    const g0 = atan2(b[1] - a[1], b[0] - a[0]);
    const c = D[min(N, i + 2)];
    let g1 = c === b ? g0 : atan2(c[1] - b[1], c[0] - b[0]);
    if (g1 - g0 > PI) g1 -= TAU;
    if (g0 - g1 > PI) g1 += TAU;
    return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, g0 + (g1 - g0) * k];
  };
  if (gai) {
    const moi = gai.cach * MIN;
    for (let s = moi / 2, i = 0; s < dai - moi * 0.3; s += moi) {
      while (i < N - 1 && buoc[i][0] + buoc[i][1] < s) i++;
      const [x, y, g] = o(i, (s - buoc[i][0]) / buoc[i][1]);
      const r = rong(s / dai) * MIN;
      const h = r * gai.cao;
      const but = new But(n, x / MIN, y / MIN, 1 / MIN, g, 1);
      but.khoi(
        [
          [-moi * 0.55, lung * r * 0.7, 1],
          [-moi * 0.75, lung * (r + h), 1],
          [moi * 0.6, lung * r * 0.7, 1],
        ],
        gai.mau,
        { bo: h * 0.6, vien: P.vien },
      );
    }
  }
  for (const vien of [true, false])
    for (let i = 0; i < N; i++) {
      const [s0, L] = buoc[i];
      for (let k = 0; k < L; k++) {
        const s = s0 + k;
        const [x, y, g] = o(i, k / L);
        const r = rong(s / dai) * MIN + (vien ? MIN * 0.8 : 0);
        const [nx, ny] = [-sin(g), cos(g)];
        const chieu = nx * SANG[0] + ny * SANG[1];
        // Quét vuông góc thân, dày hai điểm mịn để không hở ở chỗ cong.
        for (let q = -r; q <= r; q += 0.5) {
          const [u, v] = [floor(x + nx * q), floor(y + ny * q)];
          let c = P.vien;
          if (!vien) {
            const e = q / r;
            const lg = e * lung; // > 0: phía lưng
            const l = 0.56 + e * abs(e) * chieu * 0.5;
            if (lg < -0.42) {
              const d = (s / (vay * 1.15 * MIN)) % 1;
              c = bac(P.bung, l + 0.12 - (d < 0.24 ? 0.32 : 0));
            } else {
              const h = hoa?.(s / MIN, lg, s / dai);
              c = bac(h ?? P.da, l + vayNgoi(1e5 - s, asinMem(e) * r, vay * MIN));
            }
          }
          for (const [i1, j1] of [[0, 0], [1, 0], [0, 1]]) n.cham(u + i1, v + j1, c); // prettier-ignore
        }
      }
    }
}
/** Trải mặt trụ: vảy sát mép hẹp lại như quấn quanh thân. */
const asinMem = (e) => Math.asin(kep(e, -1, 1)) * 0.8;

/**
 * ĐẦU RỒNG phương Đông nhìn nghiêng. `s` điểm thật mỗi đơn vị (đầu dài 100 đơn vị), `goc` góc ngẩng, `lat` 1 nhìn phải / -1 nhìn trái,
 * `ha` 0..1 độ há, `t` 0..1 nhịp bay của bờm và râu. `P` bảng màu (xem `RONG_VANG`).
 * `kieu`: "long" sừng nhánh + bờm lọn (mẫu DM-01); "giao" một sừng trơn vuốt sau + vây màng; "bang" sừng và bờm là gai băng thẳng;
 * "tuyet" sừng tinh thể, bờm lọn mềm; "loi" sừng và bờm là tia sét gãy khúc.
 */
export function dauRong(n, x, y, s, P, { goc = 0, lat = 1, ha = 0.6, t = 0, kieu = "long" } = {}) {
  const b = new But(n, x, y, s, goc, lat);
  const to = s >= 0.55; // đủ lớn mới vẽ vảy, nếp mũi
  const V = P.vien;
  const song = (i, bien) => sin(t * TAU + i * 1.1) * bien;
  const mo = quay([20, 12], ha * 0.62);
  const ngua = quay([10, 4], -ha * 0.2);
  // Sừng bên kia (tối hơn), rồi bờm gáy: từng lọn thuôn tạt ra sau.
  const sung = (dx, dy, B) => {
    const goc_ = (q) => ngua([q[0] + dx, q[1] + dy]);
    if (kieu === "giao") {
      b.ong(cong([14, -24], [-2, -46], [-34, -46], [-66, -62]).map(goc_), (q) => 6 * (1 - q) + 0.7, B, { vien: V }); // prettier-ignore
      return;
    }
    if (kieu === "loi") {
      b.ong([[12, -24], [4, -46], [-10, -44], [-20, -70], [-32, -66], [-46, -96]].map(goc_), (q) => 5 * (1 - q) + 0.7, B, { vien: V }); // prettier-ignore
      return;
    }
    if (kieu === "bang" || kieu === "tuyet") {
      for (const [u, v, a, c, r] of [
        [-6, -20, -58, -62, 6],
        [12, -25, -16, -78, 6.5],
      ])
        b.khoi([[u - r, v + 2, 1], [a, c, 1], [u + r, v - 1, 1]].map(goc_), B, { bo: 5, sang: 0.7, vien: V }); // prettier-ignore
      return;
    }
    const than = cong([14, -24], [6, -44], [-14, -50], [-34, -86]).map(goc_);
    b.ong(cong([-2, -46], [2, -60], [12, -68], [8, -84]).map(goc_), (q) => 3.1 * (1 - q) + 0.5, B, { vien: V }); // prettier-ignore
    b.ong(cong([-15, -58], [-28, -62], [-40, -58], [-52, -66]).map(goc_), (q) => 2.7 * (1 - q) + 0.5, B, { vien: V }); // prettier-ignore
    b.ong(than, (q) => 4.8 * (1 - q) + 0.7, B, { vien: V });
  };
  sung(15, -1, P.sung.slice(1));
  const lon = [
    [6, -20, -40, -34, 5.5],
    [2, -16, -58, -30, 7],
    [0, -9, -70, -16, 7.5],
    [-2, -2, -60, -2, 7],
    [0, 4, -72, 12, 8],
    [2, 10, -56, 24, 7.5],
    [6, 16, -50, 42, 7],
    [12, 20, -30, 48, 6.5],
  ];
  for (const [i, [u, v, du, dv, r]] of lon.entries()) {
    const k = song(i, 7);
    const L = hypot(du, dv);
    const [nx, ny] = [-dv / L, du / L];
    const uon = (q, g) => [u + du * q + nx * g, v + dv * q + ny * g];
    if (kieu === "loi") {
      if (i % 2) continue; // thưa để từng tia đọc được
      const g = 15 + song(i + 2, 5);
      const D = [[...uon(0, 0)], uon(0.34, g), uon(0.42, -g * 0.7), uon(0.76, g * 0.7), uon(0.82, -g * 0.5), uon(1.12, 4)]; // prettier-ignore
      b.ong(D.map(ngua), (q) => r * (1 - q) + 0.6, P.bom, { vien: V, sang: 0.7 });
      continue;
    }
    if (kieu === "bang") {
      const z = 0.86 + 0.14 * sin(t * TAU + i * 2.1);
      b.khoi([[...uon(0, -r * 0.9), 1], [...uon(z, 0), 1], [...uon(0, r * 0.9), 1]].map(ngua), P.bom, { bo: 5, sang: 0.66, vien: V }); // prettier-ignore
      continue;
    }
    if (kieu === "giao") {
      // Vây màng: ba tia xoè, mép lõm giữa hai tia.
      if (i % 3 === 1)
        b.khoi([[...uon(0, -9), 1], [...uon(0.95, -24 + k), 1], uon(0.62, -9 + k), [...uon(1.05, 2 + k), 1], uon(0.6, 12 + k), [...uon(0.85, 26 + k), 1], [...uon(0, 10), 1]].map(ngua), P.bom, { bo: 9, sang: 0.6, vien: V }); // prettier-ignore
      continue;
    }
    const ds = cong([u, v], uon(0.4, 13 + k * 0.4), uon(0.7, -12 + k), uon(1, 9 + k));
    b.ong(ds.map(ngua), (q) => r * (1 - q) ** 0.75 * (0.7 + 0.55 * sin(min(1, q * 1.5) * PI)) + 0.3, P.bom, { vien: V, sang: 0.62 }); // prettier-ignore
  }
  // Khoang miệng, lưỡi.
  const than_ = (P0, f) => P0.map(f);
  b.khoi(
    [...than_([[16, 6, 1], [60, 2], [92, 2, 1]], ngua), ...than_([[84, 12, 1], [50, 18], [18, 20, 1]], mo)], // prettier-ignore
    P.mieng,
    { bo: 9, sang: 0.35 },
  );
  if (ha > 0.25) {
    const g = quay([20, 12], ha * 0.34);
    const uon = song(2, 2);
    b.ong(cong([26, 13], [48, 14], [62, 4 + uon], [84, 9 + uon]).map(g), (q) => 4.6 * (1 - q) + 1.2, P.luoi, { sang: 0.66 }); // prettier-ignore
  }
  // Hàm dưới: răng mọc lên trước, rồi khối hàm và chòm râu cằm.
  for (const [u, h] of [[40, 7], [50, 7], [59, 8], [68, 8]]) rang(b, mo, u, 15, 2.6, 0.6, -h, P); // prettier-ignore
  rang(b, mo, 78, 13, 3.4, 2, -16, P);
  for (const [i, [u, v, du, dv]] of [
    [74, 20, -12, 26],
    [62, 23, -16, 24],
    [48, 24, -20, 20],
  ].entries())
    // prettier-ignore
    b.ong(
      cong([u, v], [u - 2, v + dv * 0.5], [u + du, v + dv * 0.8], [u + du * 1.5 + song(i, 4), v + dv]).map(mo), // prettier-ignore
      (q) => 4.2 * sqrt(1 - q) + 0.3,
      P.bom,
      { vien: V },
    );
  b.khoi(
    than_([[12, 10], [34, 16], [56, 16], [74, 13], [83, 7, 1], [89, 13], [84, 21], [66, 25], [42, 27], [20, 26], [6, 20]], mo), // prettier-ignore
    P.da,
    { bo: 9, sang: 0.5, vien: V },
  );
  b.khoi(than_([[20, 21], [44, 22], [68, 20], [84, 16, 1], [80, 21], [62, 25], [40, 27], [22, 26]], mo), P.bung, { bo: 5, sang: 0.62 }); // prettier-ignore
  // Hàm trên: răng thòng xuống, nanh lớn phía trước.
  for (const [u, h] of [[42, 7], [51, 7], [60, 8], [69, 8]]) rang(b, ngua, u, 5, 2.7, 0.4, h, P); // prettier-ignore
  rang(b, ngua, 82, 4, 3.8, -2, 18, P);
  // Tai nhọn sau gáy.
  b.khoi(than_([[6, -18], [-8, -30], [-32, -36 + song(1, 2), 1], [-20, -22], [-4, -12]], ngua), P.da, { bo: 6, vien: V }); // prettier-ignore
  b.khoi(than_([[0, -19], [-10, -27], [-25, -32 + song(1, 2), 1], [-15, -22]], ngua), P.bung, { bo: 5, sang: 0.45 }); // prettier-ignore
  // Khối sọ + mõm dài, sống mũi võng, chóp mũi hếch, mép trên lượn sóng.
  b.khoi(
    than_(
      [[-6, -12], [8, -25], [26, -29], [42, -24], [54, -13], [68, -13], [80, -22], [92, -22], [100, -12], [101, 0], [93, 7], [82, 2], [70, 7], [58, 2], [46, 8], [32, 7], [22, 15], [4, 18]], // prettier-ignore
      ngua,
    ),
    P.da,
    {
      bo: 13,
      sang: 0.6,
      vien: V,
      them: to
        ? (u, v, l) => (u < 27 ? l + vayNgoi(-u + 60, v, 7.5) * (1 - em(20, 27, u)) : l)
        : null,
    },
  );
  // Môi trên: dải sáng viền mép, cuộn lên sau mũi.
  b.ong([[30, 6], [38, 7], [46, 5], [57, 0], [69, 4], [81, -1], [92, 3], [97, -1]].map(ngua), () => 2, P.bung, { sang: 0.7 }); // prettier-ignore
  if (to)
    for (const u of [56, 63, 70])
      b.ong(cong([u, -12], [u + 4, -8], [u + 2, -4]).map(ngua), () => 0.7, [P.da[3]]);
  // Cánh mũi cuộn và lỗ mũi.
  b.khoi(than_([[80, -10], [84, -18], [93, -18], [97, -10], [91, -4], [83, -4]], ngua), P.da, { bo: 6, sang: 0.72, vien: P.da[4] }); // prettier-ignore
  b.tron(...ngua([91, -10]).slice(0, 2), 3, 2.4, V);
  // Má: tấm vảy lớn và ba gai má tạt sau.
  for (const [u, v, du, dv] of [[8, -2, -26, -8], [6, 7, -28, 4], [10, 15, -22, 16]]) // prettier-ignore
    b.khoi(than_([[u + 8, v - 5], [u + du, v + dv + song(v, 1.5), 1], [u + 8, v + 5]], ngua), P.bung, { bo: 5, vien: V }); // prettier-ignore
  b.khoi(than_([[6, -8], [18, -10], [27, -2], [25, 9], [13, 14], [4, 6]], ngua), P.da, { bo: 10, sang: 0.66, them: (u, v, l) => l + (to ? vayNgoi(-u + 60, v, 7.5) : 0) }); // prettier-ignore
  // Hốc mắt tối, mắt sáng con ngươi dọc, chân mày lửa đè lên.
  b.khoi(than_([[27, -14], [34, -21], [46, -19], [52, -12], [42, -8], [32, -8]], ngua), [P.vien], {}); // prettier-ignore
  b.khoi(than_([[28, -16], [36, -17], [44, -14], [50, -10, 1], [41, -8], [32, -9]], ngua), P.mat, { bo: 6, sang: 0.7 }); // prettier-ignore
  b.khoi(than_([[39.5, -18, 1], [42.6, -13], [40.5, -7, 1], [37.4, -13]], ngua), [P.vien], {}); // prettier-ignore
  b.tron(...ngua([34, -14]).slice(0, 2), 1.6, 1.4, 0xffffff);
  b.khoi(than_([[56, -12, 1], [48, -22], [32, -27], [14, -30], [-6, -42 + song(0, 3), 1], [4, -26], [18, -19], [36, -18]], ngua), P.may ?? P.bom, { bo: 6, sang: 0.68, vien: V }); // prettier-ignore
  sung(0, 0, P.sung);
  // Râu dài: hai sợi thuôn từ cánh mũi, uốn theo gió.
  const w = song(0, 6);
  for (const ds of [
    cong([97, -6], [122, -10], [112, 26 + w], [136, 30 + w]),
    cong([90, -20], [96, -46], [66, -44 - w], [58, -68 - w]),
  ])
    b.ong(ds.map(ngua), (q) => 2.3 * (1 - q) + 0.5, P.rau, { vien: V });
}

/** ĐẦU RẮN hổ mang nhìn nghiêng: hàm há rộng, nanh dài cong, mắt khe, lưỡi chẻ. Tham số như `dauRong`. */
export function dauRan(n, x, y, s, P, { goc = 0, lat = 1, ha = 1, t = 0 } = {}) {
  const b = new But(n, x, y, s, goc, lat);
  const V = P.vien;
  const to = s >= 0.55;
  const len = quay([8, 6], -ha * 0.38);
  const mo = quay([10, 10], ha * 0.55);
  const f = (P0, g) => P0.map(g);
  const uon = sin(t * TAU) * 5;
  // Vòm miệng và sàn miệng hồng, màng họng căng giữa hai hàm, họng tối.
  b.khoi(
    [...f([[2, 0, 1], [46, 0], [88, 0, 1], [80, 9], [62, 14]], len), [50 - ha * 6, 14], ...f([[62, 3], [80, 6], [84, 9, 1], [48, 16], [10, 20, 1]], mo)], // prettier-ignore
    P.mieng,
    { bo: 11, sang: 0.52, vien: V },
  );
  b.khoi([[10, 4], [28, 4], [38 - ha * 3, 13], [28, 22], [10, 20]], P.mieng.slice(2), { bo: 8, sang: 0.4 }); // prettier-ignore
  // Lưỡi chẻ thò ra.
  if (ha > 0.2) {
    const L = 30 + ha * 40;
    const g = quay([20, 10], 0.05);
    const c = [52 + L * 0.72, 12 + uon * 0.6];
    b.ong(cong([26, 15], [44, 20], [56 + L * 0.3, 4 + uon], c).map(g), () => 2, P.luoi, {
      vien: V,
    });
    for (const k of [-1, 1])
      b.ong(cong(c, [c[0] + 9, c[1] + k * 2], [c[0] + 18, c[1] + k * 9 + uon * 0.4]).map(g), (q) => 1.6 * (1 - q) + 0.5, P.luoi, { vien: V }); // prettier-ignore
  }
  for (const u of [58, 66]) rang(b, mo, u, 10, 2, 0, -7, P);
  rang(b, mo, 75, 9, 2.6, -2, -12, P);
  // Hàm dưới mỏng, bụng sáng.
  b.khoi(f([[0, 8], [22, 14], [46, 11], [68, 8], [82, 4], [87, 9], [80, 15], [58, 20], [32, 24], [8, 24], [-6, 18]], mo), P.da, { bo: 8, sang: 0.55, vien: V }); // prettier-ignore
  b.khoi(f([[6, 19], [30, 18], [58, 15], [84, 9, 1], [78, 15], [56, 20], [32, 24], [8, 24]], mo), P.bung, { bo: 5, sang: 0.66 }); // prettier-ignore
  // Nanh: bao nanh hồng rồi nanh cong về sau, có giọt nọc.
  // Miệng khép thì nanh gập ra sau vào vòm miệng, há mới dựng thẳng.
  const gap = 1 - em(0.25, 0.8, ha);
  for (const [u, sau] of [
    [66, 1],
    [74, 0],
  ]) {
    // prettier-ignore
    const dung = (q) => len(quay([u, 1], gap * 0.95)([q[0], 1 + (q[1] - 1) * (1 - gap * 0.4)]));
    b.ong(cong([u, 1], [u + 3, 10], [u - 1, 22], [u - 9, 32]).map(dung), (q) => 3.7 * (1 - q) ** 0.8 + 0.3, sau ? P.rang.slice(1) : P.rang, { vien: V, sang: 0.8 }); // prettier-ignore
    b.khoi(
      f(
        [
          [u - 6, -1],
          [u + 6, -1],
          [u + 5, 6],
          [u, 9],
          [u - 5, 6],
        ],
        len,
      ),
      P.loi,
      { bo: 5 },
    );
  }
  const [gu, gv] = len([65, 34 + (t % 1) * 9]);
  if (ha > 0.6) b.khoi([[gu, gv - 5, 1], [gu + 2.4, gv + 1], [gu, gv + 3], [gu - 2.4, gv + 1]], P.noc, { bo: 2 }); // prettier-ignore
  // Sọ: tam giác bè ở má, mõm vát, gờ mày nhô.
  b.khoi(
    f([[-10, -8], [2, -22], [20, -30], [40, -30], [56, -25], [72, -20], [86, -12], [92, -3], [88, 4], [70, 3], [50, 4], [32, 8], [16, 17], [-2, 18], [-12, 8]], len), // prettier-ignore
    P.da,
    {
      bo: 14,
      sang: 0.6,
      vien: V,
      them: to ? (u, v, l) => l + vayNgoi(-u + 100, v, 8) * (1 - em(26, 34, u)) : null,
    },
  );
  // Môi trên: tấm vảy môi sáng, vạch ngăn.
  b.khoi(f([[24, 6], [48, -3], [70, -4], [91, -3], [88, 4], [70, 3], [50, 4], [32, 8]], len), P.bung, { bo: 5, sang: 0.62 }); // prettier-ignore
  if (to) {
    for (const u of [42, 52, 62, 72, 81]) b.ong([[u, -3], [u - 1, 3]].map(len), () => 0.6, [P.da[3]]); // prettier-ignore
    // Tấm vảy lớn trên đỉnh đầu.
    b.ong(cong([34, -30], [42, -22], [58, -20], [70, -20]).map(len), () => 0.7, [P.da[3]]);
  }
  // Vệt chạy qua mắt ra sau má.
  b.khoi(f([[50, -12, 1], [36, -8], [16, -2], [-8, 8, 1], [-6, 0], [12, -10], [34, -15]], len), P.hoa, { bo: 6, sang: 0.5 }); // prettier-ignore
  // Hố nhiệt + lỗ mũi.
  b.tron(...len([66, -8]).slice(0, 2), 2.6, 1.8, V);
  b.tron(...len([83, -8]).slice(0, 2), 2, 1.5, V);
  // Mắt khe dưới gờ mày.
  b.tron(...len([48, -15]).slice(0, 2), 8.6, 7.4, V);
  b.khoi(
    f(
      [
        [41, -15],
        [48, -21],
        [55, -15],
        [48, -9],
      ],
      len,
    ),
    P.mat,
    { bo: 6, sang: 0.72 },
  );
  b.khoi(
    f(
      [
        [49.6, -22, 1],
        [51.2, -15],
        [49.6, -8, 1],
        [47.4, -15],
      ],
      len,
    ),
    [V],
    {},
  );
  b.tron(...len([45, -17.5]).slice(0, 2), 1.5, 1.5, 0xffffff);
  b.khoi(f([[62, -17, 1], [52, -23], [38, -26], [26, -26, 1], [36, -19], [50, -18]], len), P.da, { bo: 5, sang: 0.8, vien: V }); // prettier-ignore
}

export const taoManMin = (w, h) => new ManMin(w, h);

// --- Bảng màu mẫu (sáng -> tối, đúng năm bậc cho da) ---
export const RONG_VANG = {
  da: [0xfff0a8, 0xf2c04a, 0xd08a26, 0x96541c, 0x5a2c18],
  bung: [0xfffbe0, 0xffe6a0, 0xe6b45c, 0xa8703a],
  bom: [0xffc07a, 0xf0702c, 0xc03a20, 0x7c1a1e],
  sung: [0xfff6dc, 0xe4cfa0, 0xb08c62, 0x6e4c3a],
  rau: [0xfff3c0, 0xf0b848, 0xa86420],
  mieng: [0xd8505a, 0x98283c, 0x561428, 0x360c1c],
  luoi: [0xff9aa0, 0xe05068, 0xa82c4c],
  rang: [0xffffff, 0xf0e8d0, 0xc0ae90],
  mat: [0xe8fff4, 0x8cffe0, 0x34e4c4, 0x109888],
  vien: 0x2a1218,
};
export const RONG_BANG = {
  ...RONG_VANG,
  da: [0xf0ffff, 0xa4e0f4, 0x58a8dc, 0x3068ac, 0x1c3a70],
  bung: [0xffffff, 0xd8f4ff, 0x9cc8e8, 0x5c88b8],
  bom: [0xffffff, 0xc4ecff, 0x7cb4e8, 0x3e68b0],
  rau: [0xffffff, 0xb0e4ff, 0x4c84c4],
  mat: [0xffffff, 0xfff0a0, 0xffc030, 0xc07818],
  vien: 0x101c3c,
};
export const RAN_LUC = {
  da: [0xd8f890, 0x84cc4c, 0x46983e, 0x226438, 0x123c2c],
  bung: [0xfffce0, 0xf0eca8, 0xc4c070, 0x7e8a48],
  hoa: [0x3a6a34, 0x1c4830, 0x102c24],
  mieng: [0xffb0b0, 0xe06c80, 0x9c3450, 0x54162c],
  loi: [0xffc4c0, 0xec8c94, 0xb85468],
  luoi: [0xff7a70, 0xd82840, 0x8c1030],
  rang: [0xffffff, 0xf4ecd4, 0xc4b494],
  noc: [0xf4ffb0, 0xb4f050, 0x60b030],
  mat: [0xfffbd0, 0xffdc40, 0xf09a1c, 0xb45410],
  vien: 0x0c1c18,
};
export const RAN_LUA = {
  ...RAN_LUC,
  da: [0xffd890, 0xf08a3c, 0xc04a28, 0x842424, 0x4c141e],
  bung: [0xfff4d0, 0xffd890, 0xe0a058, 0x9c5c38],
  hoa: [0x702028, 0x4c121e, 0x300c18],
  mat: [0xffffff, 0xe0ff70, 0x9cdc28, 0x4c8c18],
  vien: 0x220a10,
};

// --- Hai tấm mẫu: một đầu lớn để xem kỹ, một đầu cỡ trong game (đổi màu, quay trái) ---
export const MAU_W = 276;
export const MAU_H = 176;
export const MAU_KHUNG = 8;
const nhip = (k) => k / MAU_KHUNG;

/** Đường mềm hở qua các điểm `P`. */
const duong = (P) => vongMem([[...P[0], 1], ...P.slice(1, -1), [...P.at(-1), 1]], 10).slice(0, (P.length - 1) * 10 + 1); // prettier-ignore

function veRong(k) {
  const m = new Man(MAU_W, MAU_H);
  const t = nhip(k);
  const ha = 0.3 + 0.7 * (0.5 - 0.5 * cos(t * TAU));
  const w = sin(t * TAU);
  for (const [cx, cy, s, P, lat] of [
    [93, 74, 0.72, RONG_VANG, 1],
    [225, 122, 0.38, RONG_BANG, -1],
  ]) {
    const n = taoManMin(MAU_W, MAU_H);
    const q = s / 0.72;
    const d = (u, v) => [cx + u * lat * q, cy + v * q];
    const y = w * 2;
    const ds = duong([[74, 58 - w * 3], [56, 74 - w], [26, 80 + w], [-14, 76 + w], [-48, 54], [-58, 22 + w], [-34, 0 + y], [4, 2 + y]].map((o) => d(...o))); // prettier-ignore
    thanKhoi(n, ds, (u) => (3 + 14 * sin(min(1, u * 1.25) * PI * 0.5)) * q, P, {
      lung: lat > 0 ? -1 : 1,
      gai: { cach: 9 * max(0.6, q), cao: 0.6, mau: P.bom },
      vay: 5.5 * max(0.8, q),
    });
    dauRong(n, cx, cy + y * q, s, P, { goc: lat * (-0.04 + w * 0.03), lat, ha, t });
    n.gop(m, P.vien);
  }
  return m;
}

function veRan(k) {
  const m = new Man(MAU_W, MAU_H);
  const t = nhip(k);
  const ha = 0.25 + 0.75 * em(0.1, 0.45, t) * (1 - em(0.75, 1, t));
  const w = sin(t * TAU);
  for (const [cx, cy, s, P, lat] of [
    [82, 58, 0.8, RAN_LUC, 1],
    [227, 112, 0.42, RAN_LUA, -1],
  ]) {
    const n = taoManMin(MAU_W, MAU_H);
    const q = s / 0.8;
    const d = (u, v) => [cx + u * lat * q, cy + v * q];
    const y = w * 2;
    const ds = duong([[78, 76 - w * 4], [58, 92 - w], [26, 98 + w], [-14, 94], [-48, 76], [-60, 42 + w], [-36, 12 + y], [4, 4 + y]].map((o) => d(...o))); // prettier-ignore
    // Hoa văn cổ: thoi tối viền sáng dọc lưng.
    const hoa = (a, lg) => {
      const o = abs(((a / (17 * q)) % 1) - 0.5) * 2;
      const e = o + abs(lg - 0.35) * 1.5;
      return e < 0.62 ? P.hoa : e < 0.86 ? P.bung : null;
    };
    thanKhoi(n, ds, (u) => (2 + 14 * sin(min(1, u * 1.3) * PI * 0.5)) * q, P, { lung: lat > 0 ? -1 : 1, hoa, vay: 5 * max(0.8, q) }); // prettier-ignore
    dauRan(n, cx, cy + y * q, s, P, { goc: lat * (-0.04 + w * 0.03), lat, ha, t: t * 2 });
    n.gop(m, P.vien);
  }
  return m;
}

export const DAU_MAU = {
  "DM-01": {
    ten: "MẪU đầu rồng (cho mọi chiêu có rồng, giao long)",
    ve: veRong,
    chu_thich:
      "MẪU xem trước: sừng nhánh, bờm uốn, râu dài, mõm có răng nanh, thân vảy có khối. Bên phải là cỡ trong game, đổi màu băng. Ưng mẫu thì mới dựng từng chiêu, mỗi chiêu một dáng.",
    chu_thich_cu: "Đầu rồng cũ ở Long Tượng Hộ Thể và Hàn Triều Phúc Hải",
  },
  "DM-02": {
    ten: "MẪU đầu rắn (cho mọi chiêu có rắn, mãng xà)",
    ve: veRan,
    chu_thich:
      "MẪU xem trước: hàm há rộng, nanh cong nhỏ nọc, mắt khe, lưỡi chẻ, hoa văn thoi từ cổ xuống lưng. Bên phải là cỡ trong game, đổi màu lửa. Ưng mẫu thì mới dựng từng chiêu.",
    chu_thich_cu: "Đầu rắn cũ ở Xà xung lao tới và Triền Xà Tỏa Hầu",
  },
};
