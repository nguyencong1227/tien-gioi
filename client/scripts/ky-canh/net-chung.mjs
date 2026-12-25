// Nét dùng chung của các kỳ cảnh (#2964).
import { Tranh, bam } from "../canh-quan/net.mjs";

/** Viền sẫm quanh hình (chỗ trống kề điểm đặc). */
export function vien(t, c = 0x141a2c) {
  const cho = [];
  for (let y = 0; y < t.h; y++)
    for (let x = 0; x < t.w; x++)
      if (
        !t.dac(x, y) &&
        (t.dac(x - 1, y) || t.dac(x + 1, y) || t.dac(x, y - 1) || t.dac(x, y + 1))
      )
        cho.push([x, y]);
  for (const [x, y] of cho) t.px(x, y, c);
  return t;
}
/** Hình chữ nhật (kể cả hai mép). */
export function hop(t, x0, y0, x1, y1, to) {
  for (let y = y0; y <= y1; y++)
    for (let x = x0; x <= x1; x++) t.px(x, y, typeof to === "function" ? to(x, y) : to);
}

/** Mây: `cum` là các múi; đáy phẳng, tan mép dưới. */
export function may(w, h, cum, a, R = [0xb7c9dc, 0xd3e0ec, 0xe9f1f8, 0xffffff]) {
  const t = new Tranh(w, h);
  t.khoi(cum, (x, y, s) => R[Math.min(3, Math.floor(s * 4.4))], { dinh: 1.6, day: 7 });
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++)
      if (t.dac(x, y)) {
        const d = Math.min(1, (h - 1 - y) / (h * 0.35));
        t.px(x, y, t.mau(x, y), Math.round(255 * a * (0.35 + 0.65 * d)));
      }
  return t;
}

/** Mái cong vỡ, ngói `NGOI` (5 sắc) diềm `DONG` (5 sắc): `lo` = mức vỡ 0..1 (thủng lỗ, sứt diềm). */
export function maiVo(t, { NGOI, DONG }, cx, nua, yMai, yNoc, venh, noc, lo, seed) {
  for (let x = cx - nua; x <= cx + nua; x++) {
    const d = Math.abs(x + 0.5 - cx);
    const s = d / nua;
    const duoi = Math.round(yMai - venh * s ** 4);
    const k = Math.max(0, (d - noc) / (nua - noc));
    const tren = Math.round(yNoc + (duoi - 3 - yNoc) * Math.min(1, k ** 0.62));
    for (let y = tren; y <= duoi; y++) {
      const g = bam(Math.floor((x + (y >> 2)) / 4), Math.floor(y / 4), seed);
      const mep = Math.hypot(
        (x - cx - nua * 0.5) / (nua * 0.34),
        (y - (yMai + yNoc) / 2) / ((yMai - yNoc) * 0.62),
      );
      if (lo > 0 && mep < 0.75 + g * 0.5 * lo + (lo - 0.5)) continue; // lỗ thủng lớn lệch một bên
      if (lo > 0 && g > 1 - lo * 0.1) continue;
      const v = (y - tren) / Math.max(1, duoi - tren);
      const song = (((x - cx) % 4) + 4) % 4;
      let c = NGOI[song < 1 ? 0 : song < 2 ? 3 : 2];
      if (v > 0.55 && song >= 1) c = NGOI[song < 2 ? 2 : 1];
      if (y === duoi) c = DONG[1];
      else if (y === duoi - 1) c = song < 2 && song >= 1 ? DONG[4] : DONG[2];
      else if (y === tren) c = DONG[2];
      t.px(x, y, c);
    }
  }
  for (const h of [-1, 1]) {
    const x = cx + h * nua;
    const y = yMai - venh;
    t.net(
      [
        [x, y],
        [x + h * 2, y - 2],
        [x + h * 2, y - 5],
      ],
      DONG[3],
    );
  }
}
