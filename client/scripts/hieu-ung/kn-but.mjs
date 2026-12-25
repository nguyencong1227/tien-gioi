// Bút dùng chung cho các khoảnh khắc của nhân vật (`kn.mjs`, `kn-2.mjs`).
const { abs, hypot, min, max } = Math;

/** Khoét chỗ thân người khỏi những gì ĐÃ vẽ: lớp đó thành ra nằm SAU lưng (tờ hình chỉ có một lớp, vẽ đè lên người). Mép mềm 1 px. */
export function sauLung(m, nx, ny) {
  for (let y = 0; y < m.h; y++)
    for (let x = 0; x < m.w; x++) {
      const [dx, dy] = [abs(x + 0.5 - nx), y + 0.5 - ny];
      const dau = 9.5 - hypot(dx, dy + 37); // đầu
      const minh = min(10.5 - dx * (dy > -12 ? 1.05 : 1), dy + 32, 1.5 - dy); // thân áo
      const e = max(dau, minh);
      if (e > 0) m.data[(y * m.w + x) * 4 + 3] *= 1 - min(1, e);
    }
  return m;
}
