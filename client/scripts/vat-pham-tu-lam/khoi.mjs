// Nét dựng chung cho icon vật phẩm 24x24 tự làm: khối tròn, ống, lưới chữ, viền. Sáng từ trên-trái.

const { hypot, max, min, sqrt } = Math;
/** Dải màu năm bậc từ tối tới sáng; `l` trong khoảng -1..1. */
export const bac = (l) => (l > 0.86 ? 4 : l > 0.48 ? 3 : l > 0.06 ? 2 : l > -0.38 ? 1 : 0);

/** Tô mọi điểm mà `f(x, y)` trả `[dải màu, độ sáng]`; trả null thì bỏ qua. */
export function to(s, f) {
  for (let y = 1; y < 23; y++)
    for (let x = 1; x < 23; x++) {
      const r = f(x, y);
      if (r) s.set(x, y, r[0][bac(r[1])]);
    }
}
/** Khối tròn: `S` là dải màu hoặc hàm `(a, b)` theo toạ độ chuẩn hoá; `thon` > 0 là đầu trên nhọn lại. */
export function cau(s, cx, cy, rx, ry, S, thon = 0) {
  to(s, (x, y) => {
    const b = (y - cy) / ry;
    const a = (x - cx) / rx / max(0.12, 1 + thon * b);
    const d = a * a + b * b;
    if (d > 1) return null;
    const l = -0.5 * a - 0.62 * b + 0.6 * sqrt(1 - d);
    // vệt hắt ở mép dưới-phải cho khối tròn
    return [typeof S === "function" ? S(a, b, x, y) : S, d > 0.78 && a + b > 1 ? l + 0.42 : l];
  });
}
/** Ống theo đường gấp khúc `ds` = [x, y, bán kính]; `S` là dải màu hoặc hàm `(t, k)` với t dọc ống 0..1, k ngang -1..1. */
export function ong(s, ds, S) {
  const dai = ds.slice(1).map((p, i) => hypot(p[0] - ds[i][0], p[1] - ds[i][1]));
  const tong = dai.reduce((a, b) => a + b, 0);
  to(s, (x, y) => {
    let hay = null;
    let qua = 0;
    dai.forEach((L, i) => {
      const [p, q] = [ds[i], ds[i + 1]];
      const [ux, uy] = [(q[0] - p[0]) / L, (q[1] - p[1]) / L];
      const t = min(L, max(0, (x - p[0]) * ux + (y - p[1]) * uy));
      const [dx, dy] = [x - p[0] - ux * t, y - p[1] - uy * t];
      const r = p[2] + ((q[2] - p[2]) * t) / L;
      const d = hypot(dx, dy) / r;
      if (d <= 1 && (!hay || d < hay.d)) hay = { d, t: (qua + t) / tong, k: (dx * -uy + dy * ux) / r, dx: dx / r, dy: dy / r }; // prettier-ignore
      qua += L;
    });
    if (!hay) return null;
    const l = -0.55 * hay.dx - 0.68 * hay.dy + 0.55 * sqrt(max(0, 1 - hay.d * hay.d));
    return [typeof S === "function" ? S(hay.t, hay.k, x, y) : S, l];
  });
}
/** Lưới chữ: mỗi chữ một màu trong `C`, dấu chấm là trống. */
export const luoi = (s, x, y, hang, C) =>
  hang.forEach((g, j) => [...g].forEach((c, i) => c !== "." && s.set(x + i, y + j, C[c])));
export const diem = (s, mau, ds) => ds.forEach(([x, y]) => s.set(x, y, mau));
/** Viền tối 1 px quanh nét đặc (bóng đổ mờ không tính). */
export function vien(s, muc) {
  const dac = (x, y) =>
    x >= 0 && y >= 0 && x < 24 && y < 24 && s.data[(y * 24 + x) * 4 + 3] === 255;
  const o = [];
  for (let y = 0; y < 24; y++)
    for (let x = 0; x < 24; x++)
      if (!dac(x, y) && (dac(x - 1, y) || dac(x + 1, y) || dac(x, y - 1) || dac(x, y + 1)))
        o.push([x, y]);
  for (const [x, y] of o) s.set(x, y, muc);
}
