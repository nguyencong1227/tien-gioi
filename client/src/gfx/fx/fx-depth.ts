/**
 * Độ sâu vẽ của hiệu ứng theo KIỂU HOÀ TRỘN. Tách khỏi `fx.ts` để test được không cần Phaser.
 *
 * Mỗi lần đổi kiểu hoà trộn (thường <-> cộng sáng) WebGL phải vẽ xong lô đang gom rồi mở lô mới. Mọi emitter từng nằm CÙNG một độ sâu nên thứ tự vẽ là thứ tự
 * hiệu ứng nào phát TRƯỚC trong phiên chơi: cổng (cộng sáng) < cát (thường) < thiền (cộng sáng) tốn thêm 2 lệnh vẽ mỗi khung so với hai nhóm liền nhau, lúc có lúc không.
 * Nhóm cộng sáng luôn nằm trên nhóm thường thì chỉ còn MỘT lần đổi, bất kể thứ tự phát.
 */
import type { FxParticles } from "./recipes";

/** Phần nâng của nhóm cộng sáng: trên hiệu ứng thường (`base`), dưới chữ bay (`base + 1`). */
export const FX_ADD_LIFT = 0.5;

/** `blend` bỏ trống = cộng sáng (mặc định của công thức hạt, xem `buildEmitterConfig`). */
export function fxLayerDepth(base: number, blend: FxParticles["blend"]): number {
  return blend === "normal" ? base : base + FX_ADD_LIFT;
}
