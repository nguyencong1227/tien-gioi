// Nước dùng chung cho thuỷ quái (Q-26..28): vũng nước sát đất có gợn trôi theo pha, giọt bắn. Luôn vẽ bán trong suốt nên không tính là phần thân.
/** Vũng ê-líp tâm (cx, cy); `f` = pha 0..1 của gợn; `mau` = 4 tông tối -> sáng; `dac` = độ phủ lên phần thân đã có (thân chìm trong nước). */
export function veVung(v, cx, cy, rx, ry, mau, f, dac = 0.6) {
  for (let y = Math.ceil(cy - ry); y <= cy + ry; y++)
    for (let x = Math.max(1, Math.ceil(cx - rx)); x <= Math.min(v.w - 2, cx + rx); x++) {
      const d = Math.hypot((x - cx) / rx, (y - cy) / ry);
      if (d > 1) continue;
      const gon = Math.sin((d * 2 - f) * 2 * Math.PI);
      const c = mau[d > 0.86 ? 0 : gon > 0.72 ? 2 : 1];
      if (v.dac(x, y)) {
        if (y > cy - ry * 0.75) v.phu(x, y, c, dac);
      } else v.phu(x, y, c, 0.86);
    }
  // vệt sáng mặt nước
  for (let i = -2; i <= 1; i++)
    if (cx - rx * 0.4 + i > 1) v.phu(cx - rx * 0.4 + i, cy - ry * 0.4, mau[3], 0.7);
}
/** Giọt nước bắn toé từ (x, y): `n` giọt, `q` 0..1 là đà bay, `cao` px. */
export function veToe(v, [x, y], n, q, cao, mau, dat) {
  for (let i = 0; i < n; i++) {
    const g = -Math.PI * (0.12 + (0.76 * (i + 0.5)) / n);
    const r = cao * (0.5 + 0.5 * ((i * 7) % 5) * 0.25) * q;
    const a = x + Math.cos(g) * r * 1.1;
    const b = y + Math.sin(g) * r + q * q * cao * 0.4;
    if (a > 1 && a < v.w - 2 && b > 1 && b < dat + 1) {
      v.phu(a, b, mau[3], 0.95);
      v.phu(a, b + 1, mau[2], 0.7);
    }
  }
}
