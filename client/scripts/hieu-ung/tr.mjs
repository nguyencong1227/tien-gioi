// Bảng DẤU HIỆU TRẠNG THÁI (#2944, mục 100.4): mã `TR-xx` -> `{trang_thai, w, h, so_khung, neo, khung(k) -> Man, cho, ten, chu_thich, dong_tac}`.
// Mã đã giao người dùng KHÔNG đổi nghĩa; lô mới nối số ở cuối. Chỉ lên trang duyệt, game chưa đọc.
import { Man, mang } from "./but.mjs";
import { TR_CO_HAI } from "./tr-co-hai.mjs";

export const TR = { ...TR_CO_HAI };

/** Chấm đang dùng trong game (`PIP_STYLE` + `drawPips`, `client/src/monster-status.ts`; test `tr-tu-lam.test.ts` giữ khớp) để làm hình so sánh. */
export const CHAM_HIEN_TAI = {
  burn: ["triangle", 0xff8a3d],
  poison: ["circle", 0x8be04e],
  bleed: ["diamond", 0xff4d5e],
  chill: ["square", 0x7fdcff],
  sunder: ["cross", 0xffd34d],
  stun: ["star", 0xffffff],
  weaken: ["square", 0xb59cff],
};
/** Đa giác bán kính 1 của từng chấm (cùng công thức `pipPolygon`). */
export const DA_GIAC = {
  triangle: [
    [0, -1],
    [1, 0.8],
    [-1, 0.8],
  ],
  diamond: [
    [0, -1],
    [1, 0],
    [0, 1],
    [-1, 0],
  ],
  square: [
    [-0.8, -0.8],
    [0.8, -0.8],
    [0.8, 0.8],
    [-0.8, 0.8],
  ],
  cross: [
    [-0.38, -1],
    [0.38, -1],
    [0.38, -0.38],
    [1, -0.38],
    [1, 0.38],
    [0.38, 0.38],
    [0.38, 1],
    [-0.38, 1],
    [-0.38, 0.38],
    [-1, 0.38],
    [-1, -0.38],
    [-0.38, -0.38],
  ],
  star: Array.from({ length: 8 }, (_, i) => {
    const r = i % 2 ? 0.4 : 1;
    const a = -Math.PI / 2 + (i * Math.PI) / 4;
    return [Math.cos(a) * r, Math.sin(a) * r];
  }),
};
const R = 4;
/** Hình một chấm đang dùng, khung 14x14. */
export function chamHienTai(trangThai) {
  const [hinh, mau] = CHAM_HIEN_TAI[trangThai];
  const m = new Man(14, 14);
  const tron = (r, c, a) => m.to((x, y) => (Math.hypot(x - 7, y - 7) <= r ? [c, a] : null));
  tron(R + 2, 0, 178);
  if (hinh === "circle") tron(R * 0.85, mau, 255);
  else
    mang(
      m,
      DA_GIAC[hinh].map(([x, y]) => [7 + x * R, 7 + y * R, 1]),
      mau,
    );
  return m;
}
