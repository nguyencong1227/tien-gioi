/**
 * Kế hoạch hiệu ứng CÔNG PHÁP (M5.2, #329): điểm phát hạt dọc đường kiếm khí và ở hai đầu cung chém. Hàm thuần (không Phaser)
 * để test; `WorldScene` chỉ gọi và phát bằng `fx.play`. Không thêm tin / trường đồng bộ.
 */
import { attackOrigin } from "@tien-gioi/shared";
import type { FxPriority } from "./budget";
import { hatVuon } from "./recipes";

export interface FxPoint {
  recipe: string;
  x: number;
  y: number;
  /** Hướng (radian) cho công thức có hướng; thiếu = toả mọi hướng. */
  angle?: number;
  tint: number;
  priority: FxPriority;
  /** Trễ so với lúc ra đòn (ms), để hạt đi cùng ảnh kiếm khí đang bay. */
  delayMs: number;
  /** Hệ số cỡ hạt (thang hào nhoáng, #2842); thiếu = 1. */
  scale?: number;
}

/** Khoảng cách tối đa giữa hai điểm phát dọc đường kiếm khí (px) và số điểm tối đa (giữ chi phí cố định, kể cả khi tầm xa). */
export const QI_STEP_PX = 70;
export const QI_MAX_POINTS = 5;
/** Thời gian ảnh kiếm khí bay hết tầm (ms), khớp `stepTransientFx` trong WorldScene (220 ms). */
export const QI_TRAVEL_MS = 220;
/**
 * Số điểm `sword-qi` tối đa theo ngân sách emitter của hồ sơ chất lượng: mỗi điểm là MỘT lần phát = một emitter sống trong ~0,4 s.
 * Chia 3 để một đòn của mình (ưu tiên 2, được vượt trần tới gấp đôi) chỉ chiếm ~1/3 ngân sách, chừa chỗ cho người khác:
 * Thấp (4) -> 1 điểm + mũi = 2 emitter; Vừa (10) -> 3 + mũi; Cao (24) -> 5 (trần `QI_MAX_POINTS`) + mũi.
 */
export function qiPointsFor(emitterBudget: number): number {
  if (!Number.isFinite(emitterBudget)) return 1;
  return Math.max(1, Math.min(QI_MAX_POINTS, Math.floor(emitterBudget / 3)));
}

/** Số đầu cung chém phát tia lửa: bậc Thấp (<= 4 emitter) chỉ một đầu, còn lại hai. */
export function slashEdgesFor(emitterBudget: number): 1 | 2 {
  return Number.isFinite(emitterBudget) && emitterBudget <= 4 ? 1 : 2;
}

/** Nửa chiều dài ảnh `swordbeam` (48 x 16, tâm ở điểm bay): ảnh dừng sớm chừng này để MŨI kiếm tới đúng tầm, không thò ra ngoài (mục 128). */
export const QI_HALF_LEN = 24;

/**
 * Kiếm khí: `sword-qi` rải đều dọc đường bay (không điểm nào ở gốc, để khỏi chồng lên nhân vật) và `sword-tip` ở mũi.
 * Của mình ưu tiên 2 (không bị bỏ khi đông), người khác ưu tiên 1. `maxQi` (từ `qiPointsFor(emitterBudget)`) chặn số điểm qi
 * theo hồ sơ chất lượng để một đòn không nuốt hết ngân sách emitter ở bậc Thấp.
 */
export function planSwordBeam(
  x: number,
  y: number,
  angle: number,
  range: number,
  mine: boolean,
  tint: number,
  maxQi: number = QI_MAX_POINTS,
): FxPoint[] {
  if (!Number.isFinite(x + y + angle + range) || range <= 0) return [];
  const priority: FxPriority = mine ? 2 : 1;
  const cap = Math.max(1, Math.min(QI_MAX_POINTS, Math.floor(maxQi)));
  const n = Math.max(1, Math.min(cap, Math.ceil(range / QI_STEP_PX)));
  const gy = attackOrigin(x, y, angle).y;
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  const pts: FxPoint[] = [];
  for (let i = 1; i <= n; i++) {
    const d = (range * i) / (n + 1);
    pts.push({
      recipe: "sword-qi",
      x: x + c * d,
      y: gy + s * d,
      angle,
      tint,
      priority,
      delayMs: Math.round((QI_TRAVEL_MS * i) / (n + 1)),
    });
  }
  // lùi theo quãng hạt bay: chùm nổ ở mũi không văng quá tầm (mục 128)
  const mui = Math.max(range / 2, range - hatVuon("sword-tip"));
  pts.push({
    recipe: "sword-tip",
    x: x + c * mui,
    y: gy + s * mui,
    tint,
    priority,
    delayMs: QI_TRAVEL_MS,
  });
  return pts;
}

/** Cung chém: tia lửa ở hai đầu cung (trong góc ± nửa cung, tối đa 90 % tầm, lùi theo quãng hạt bay). (`x`, `y`) là gốc đòn `attackOrigin`. */
export function planSlashEdges(
  x: number,
  y: number,
  angle: number,
  range: number,
  arc: number,
  mine: boolean,
  tint: number,
  edges: 1 | 2 = 2,
): FxPoint[] {
  if (!Number.isFinite(x + y + angle + range + arc) || range <= 0) return [];
  const priority: FxPriority = mine ? 2 : 1;
  const vuon = hatVuon("slash-edge");
  const r = Math.min(range * 0.9, Math.max(range / 2, range - vuon));
  const half = Math.max(arc / 4, arc / 2 - Math.asin(Math.min(1, vuon / r)));
  return (edges === 1 ? [1] : [-1, 1]).map((sign) => {
    const a = angle + sign * half;
    return {
      recipe: "slash-edge",
      x: x + Math.cos(a) * r,
      y: y + Math.sin(a) * r,
      tint,
      priority,
      delayMs: 0,
    };
  });
}
