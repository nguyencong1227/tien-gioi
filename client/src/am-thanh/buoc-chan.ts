/** Tiếng bước chân của chính mình (#3243): tổng hợp theo loại ô dưới chân, nhịp theo quãng đường ĐI ĐƯỢC. Lớp THUẦN. */
import { T } from "@tien-gioi/shared";
import type { SfxRecipe } from "../sfx-recipes";

/** Quãng đường (px) giữa hai bước: tốc độ gốc 150 px / giây là ~3 bước mỗi giây */
export const STEP_PX = 52;

/** Ô đi được -> [lọc thông thấp của nhiễu (Hz), biên độ nhiễu, độ dài (giây), cao độ tiếng chạm (Hz)] */
const GROUND: Partial<Record<T, readonly [number, number, number, number]>> = {
  [T.Grass]: [1800, 0.08, 0.1, 95],
  [T.TallGrass]: [3400, 0.08, 0.17, 95],
  [T.Dirt]: [700, 0.13, 0.09, 80],
  [T.Stone]: [2600, 0.07, 0.05, 230],
  [T.Sand]: [1100, 0.11, 0.15, 60],
};

/** Hai chân lệch cao độ một chút, không thì nghe như máy gõ. */
export function stepSfx(tile: T, left: boolean): SfxRecipe | null {
  const g = GROUND[tile];
  if (!g) return null;
  const k = left ? 1 : 1.15;
  const [lp, vol, dur, hz] = g;
  return {
    partials: [{ wave: "triangle", f0: hz * k, f1: hz * k * 0.6, at: 0, dur: 0.05, vol: 0.05 }],
    noise: { at: 0, dur, vol, lp: lp * k },
  };
}

export class Strides {
  private gone = 0;
  left = false;

  /** Vừa đi thêm `px`; true = đặt chân xuống. Bị chặn thì `px` là 0 nên im. */
  walk(px: number): boolean {
    this.gone += px;
    if (this.gone < STEP_PX) return false;
    this.gone %= STEP_PX;
    this.left = !this.left;
    return true;
  }
}
