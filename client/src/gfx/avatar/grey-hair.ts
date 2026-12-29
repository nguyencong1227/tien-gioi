// Tóc bạc theo tuổi (QUYET_DINH_M3 mục 118, `docs/THIET_KE_THO_NGUYEN.md` mục 2.5, #3351): bạc dần theo SẮC của dải `hair` lúc nhuộm, không thêm tệp hình.
// Cả bốn sắc sáng dần ở mọi mức để ba mức tăng ĐỀU (mục 120.4: bản đầu đổi từng sắc một nên mức 1, 2 khó thấy, mức 3 nhảy vọt).
// Mức 1 trộn nhẹ, tóc màu còn nhận ra màu cũ; mức 2 hoa râm; mức 3 gần trắng. Mực viền sáng theo vì lọn tóc buông của nhiều kiểu vẽ toàn bằng mực, nhưng vẫn đủ tối để tách khỏi nền và để thấy mắt, mày.
// Râu dùng chung dải `hair` nên bạc theo. Phần ghép nhận mức qua `AvatarLookSpec.grey` (từ `Player.grey`, qua `AvatarSystem.lookKeyFor`).
import type { GreyStage } from "@tien-gioi/shared";
import { mixRgb, type Ramp, type Rgb } from "./dye";

/** Trắng ngả lam rất nhẹ: màu tóc bạc sáng nhất. */
const SILVER: Rgb = 0xf2f5fa;

/** Theo mức, cho [sáng, gốc, tối, mực]: `[độ sáng tối thiểu 0..255, phần trộn về bạc 0..1]`. */
type Step = readonly [number, number];
type Steps = readonly [Step, Step, Step, Step];
const STEPS: Readonly<Record<1 | 2 | 3, Steps>> = {
  1: [
    [228, 0.7],
    [147, 0.5],
    [89, 0.5],
    [54, 0.5],
  ],
  2: [
    [228, 0.95],
    [165, 0.9],
    [122, 0.9],
    [72, 0.85],
  ],
  3: [
    [248, 1],
    [222, 1],
    [180, 0.95],
    [104, 0.9],
  ],
};

/** Độ sáng cảm nhận (Rec. 601), 0..255. */
export const lumaOf = (c: Rgb): number =>
  0.299 * (c >> 16) + 0.587 * ((c >> 8) & 255) + 0.114 * (c & 255);

/** Đưa `c` về bạc: không bao giờ tối hơn màu đang có (tóc vàng, tóc bạch phát không bị sạm đi). */
function toSilver(c: Rgb, [floor, k]: Step): Rgb {
  const level = Math.max(lumaOf(c), floor) / lumaOf(SILVER);
  return mixRgb(c, mixRgb(0x000000, SILVER, Math.min(1, level)), k);
}

/** Mức bạc an toàn: chỉ 1, 2, 3 là có bạc; thiếu / số lạ (máy chủ mới hơn client) là 0. */
export const greyStageOf = (v: unknown): GreyStage => (v === 1 || v === 2 || v === 3 ? v : 0);

/** Dải tóc ở mức bạc `stage`. Mức 0 và số lạ (máy chủ mới hơn client) trả ĐÚNG dải cũ, không cấp phát. */
export function greyHairRamp(hair: Ramp, stage: number): Ramp {
  const s = greyStageOf(stage);
  if (s === 0) return hair;
  const steps = STEPS[s];
  const at = (i: 0 | 1 | 2 | 3): Rgb => toSilver(hair[i], steps[i]);
  return [at(0), at(1), at(2), at(3)];
}
