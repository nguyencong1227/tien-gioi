// FX-01 vệt chém, bản Opus 5.6. Đọc ô / lề / mũi kiếm / sắc từ `slash.json` đang có để khớp bộ đọc của client.
// Vệt = lưỡi liềm quét quanh một tâm: đầu vệt dày và trắng ở mũi kiếm, đuôi mảnh dần và tách thành sợi gió.
import fs from "node:fs";
import { fileURLToPath, URL } from "node:url";
import { bam, Tranh } from "./net.mjs";

export const BANG = JSON.parse(
  fs.readFileSync(
    fileURLToPath(new URL("../../../docs/art/ngoai-hinh/fx/40x52/slash.json", import.meta.url)),
    "utf-8",
  ),
);
export const SAC = BANG.sac.map((c) => Number.parseInt(c.slice(1), 16));
const [LX, LY] = BANG.le;
const P = Math.PI;

/**
 * Cung theo hướng: tâm + bán kính (toạ độ thân 40x52), góc đuôi -> góc đầu của khung bổ (khung 2); y xuống nên góc tăng = quay phải xuống.
 */
const CUNG = {
  down: { c: [20, 29], r: [25, 21], tu: P * 1.12, toi: P * 0.2 },
  right: { c: [17, 27], r: [25, 24], tu: -P * 0.72, toi: P * 0.2 },
  up: { c: [20, 24], r: [25, 23], tu: -P * 0.1, toi: -P * 1.14 },
};
/** Mỗi khung có vệt: [đuôi, đầu] theo phần cung, bề dày, mức tan. */
const KHUNG = { 2: [0, 1, 7.4, 0], 3: [0.34, 1.1, 5, 0.42], 4: [0.68, 1.14, 2.6, 0.8] };

export function oVet(dir, f, ramp = SAC) {
  const [w, h] = BANG.khung;
  const v = new Tranh(w, h);
  if (!BANG.slash[dir][f].co_vet) return v.s;
  const { c, r, tu, toi } = CUNG[dir];
  const [a, b, day, tan] = KHUNG[f];
  const chieu = Math.sign(toi - tu);
  const dai = Math.abs(toi - tu);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const dx = (x + 0.5 - LX - c[0]) / r[0];
      const dy = (y + 0.5 - LY - c[1]) / r[1];
      let g = (Math.atan2(dy, dx) - tu) * chieu;
      while (g < -0.4) g += 2 * P;
      while (g > 2 * P - 0.4) g -= 2 * P;
      const u = (g / dai - a) / (b - a); // 0 đuôi .. 1 đầu vệt
      if (u < 0 || u > 1) continue;
      // lưỡi liềm: dày nhất ở ~3/4, vuốt nhọn hai đầu; mép ngoài là cung chuẩn, dày vào trong
      const d = day * Math.sin(P * Math.min(1, u ** 1.7 * 0.94 + 0.03)) ** 0.8;
      const trong = (1 - Math.hypot(dx, dy)) * ((r[0] + r[1]) / 2);
      if (trong < 0 || trong > d) continue;
      const k = trong / d;
      // đuôi / khung tàn: tách thành sợi dọc theo cung
      const soi = Math.floor(trong / 1.3);
      if (
        soi > 0 &&
        u < 0.5 + tan * 0.5 &&
        bam(soi, Math.floor(u * 5 + soi * 1.7), f) < 0.34 + tan * 0.4
      )
        continue;
      const nhat = k * 1.5 + (1 - u) * 0.7 + tan * 0.7;
      v.px(x, y, ramp[nhat < 0.75 ? 0 : nhat < 1.45 ? 1 : 2]);
    }
  // tia lửa ở đầu vệt khung bổ, bụi sáng ở khung tàn
  const dau = (t, k) => {
    const g = tu + chieu * dai * t;
    return [c[0] + LX + Math.cos(g) * r[0] * k, c[1] + LY + Math.sin(g) * r[1] * k];
  };
  const hat =
    f === 2
      ? [
          [1.03, 1.08],
          [0.9, 1.1],
          [0.7, 1.09],
        ]
      : f === 3
        ? [
            [1.12, 1.06],
            [0.85, 1.12],
            [0.55, 1.08],
            [0.4, 1.02],
          ]
        : [
            [1.0, 1.14],
            [0.8, 1.08],
            [0.55, 1.05],
          ];
  hat.forEach(([t, k], i) => v.px(...dau(t, k).map(Math.floor), ramp[i ? 1 : 0]));
  return v.s;
}
