/**
 * Hình NĂM khung hạt tự làm (#1829, 2D-5, mẫu M2; A chốt ở #1894: `dot`, `spark`, `ring`, `petal`, `ember`; `smoke` GIỮ bản mềm). Dữ liệu THUẦN, không Phaser, không canvas:
 * mỗi khung là lưới 16x16 Ô (ô 2x2 px trong khung 32x32), giá trị 0..3 = nấc độ trong (`HAT_ALPHA`), trắng thuần để công thức nhuộm bằng `tint`.
 * Hình này cũng được vẽ ở `client/scripts/gen-assets.mjs` (`hatTuLam`, cho ảnh so sánh / trang duyệt): hai nơi phải ra CÙNG từng điểm ảnh, ca canh `hat-tu-lam.test.ts`
 * so bản ở đây với PNG do kịch bản ghi (sửa một bên mà quên bên kia là đỏ).
 */
import type { FxFrame } from "./recipes";

export const HAT_GRID = 16;
export const HAT_PX = 32;
/** Độ trong của bốn nấc 0..3. */
export const HAT_ALPHA: readonly number[] = [0, 85, 170, 255];
/** Các khung có bản tự làm (thứ khác, vd `smoke`, giữ hình gốc). */
export const HAT_TU_LAM_FRAMES: readonly FxFrame[] = ["dot", "spark", "ring", "petal", "ember"];

/** Nấc độ trong (0..3) của ô (gx, gy) trong khung `name`; ô mép (0 và 15) luôn trống để không lem sang khung kề trong atlas. */
function level(name: FxFrame, gx: number, gy: number): number {
  if (gx < 1 || gy < 1 || gx > 14 || gy > 14) return 0;
  const dx = gx - 7.5;
  const dy = gy - 7.5;
  const ax = Math.abs(dx);
  const ay = Math.abs(dy);
  const r = Math.hypot(dx, dy);
  switch (name) {
    case "dot":
      // đốm ba bậc thang: lõi đặc, vành giữa, quầng ngoài
      return r <= 2.3 ? 3 : r <= 4.3 ? 2 : r <= 6.2 ? 1 : 0;
    case "spark": {
      // sao bốn cánh thu nhọn: lõi 4x4 ô (bốn ô góc mờ một nấc), cánh 1 ô dài tới mép, 2 ô ngoài cùng mờ một nấc
      const dai = Math.max(ax, ay);
      const ngang = Math.min(ax, ay);
      if (dai <= 6.5 && ngang < 1) return dai > 4.6 ? 2 : 3;
      if (dai <= 1.5) return 3;
      if (dai <= 2.5 && ngang <= 1.5) return 2;
      return 0;
    }
    case "ring":
      // vòng nét cứng 1 ô, không quầng
      return Math.abs(r - 5.6) <= 0.62 ? 3 : 0;
    case "petal": {
      // cánh hoa nghiêng: nửa trên đặc, bụng cánh mờ một nấc, hai đầu nhọn
      const u = dx * Math.cos(-0.5) + dy * Math.sin(-0.5);
      const v = -dx * Math.sin(-0.5) + dy * Math.cos(-0.5);
      if ((u / 6.2) ** 2 + (v / 2.9) ** 2 <= 1) return v > 0.6 ? 2 : 3;
      return 0;
    }
    case "ember":
      // tàn lửa: ô vuông 4x4 ô, lõi 2x2 đặc, vành mờ một nấc
      return ax < 2 && ay < 2 ? (ax < 1 && ay < 1 ? 3 : 2) : 0;
    default:
      return 0;
  }
}

/** Lưới 16x16 nấc (0..3) của một khung, hoặc `null` nếu khung đó không có bản tự làm. */
export function hatTuLamLevels(name: FxFrame): Uint8Array | null {
  if (!HAT_TU_LAM_FRAMES.includes(name)) return null;
  const out = new Uint8Array(HAT_GRID * HAT_GRID);
  for (let gy = 0; gy < HAT_GRID; gy++)
    for (let gx = 0; gx < HAT_GRID; gx++) out[gy * HAT_GRID + gx] = level(name, gx, gy);
  return out;
}

/** Ảnh RGBA 32x32 (trắng thuần, độ trong theo nấc) của một khung, hoặc `null` nếu khung đó không có bản tự làm. */
export function hatTuLamRgba(name: FxFrame): Uint8ClampedArray | null {
  const lv = hatTuLamLevels(name);
  if (!lv) return null;
  const out = new Uint8ClampedArray(HAT_PX * HAT_PX * 4);
  for (let y = 0; y < HAT_PX; y++)
    for (let x = 0; x < HAT_PX; x++) {
      const a = HAT_ALPHA[lv[(y >> 1) * HAT_GRID + (x >> 1)]!]!;
      if (!a) continue;
      const i = (y * HAT_PX + x) * 4;
      out[i] = out[i + 1] = out[i + 2] = 255;
      out[i + 3] = a;
    }
  return out;
}
