/**
 * Cỡ hạt của một lần phát (`FxOpts.scale`, dùng cho thang hào nhoáng #2842): hàm THUẦN (không Phaser) để test. `fx.ts` giữ MỘT emitter cho mỗi (công thức, cỡ đã
 * lượng tử hoá) và đặt cỡ ở CẤU HÌNH emitter; không gọi `setParticleScale` lúc phát vì với `scale` kiểu start / end của công thức nó vô hiệu (đo ở Chrome thật).
 */

/** Bước lượng tử hoá của hệ số cỡ hạt (`FxOpts.scale`): số emitter theo (công thức, cỡ) không phình, mỗi cỡ một emitter riêng. */
export const FX_SCALE_STEP = 0.05;
/** Trần số emitter (mọi công thức x mọi cỡ): quá thì phát ở cỡ 1 (emitter của công thức gốc), không tạo thêm. */
export const FX_MAX_EMITTERS = 96;

/**
 * Cỡ hạt đã làm sạch: không phải số hữu hạn dương thì 1, còn lại làm tròn tới `FX_SCALE_STEP` và kẹp vào 0,25..4. Cỡ phải đặt ở CẤU HÌNH emitter (`scale: { start, end }`
 * nhân `k`) chứ KHÔNG gọi `setParticleScale` lúc phát: với `scale` kiểu start / end của công thức, `setParticleScale` là vô hiệu (đo ở Chrome thật, #2842).
 */
export function fxScaleOf(k: number | undefined): number {
  if (typeof k !== "number" || !Number.isFinite(k) || k <= 0) return 1;
  const q = Math.round(Math.min(4, Math.max(0.25, k)) / FX_SCALE_STEP) * FX_SCALE_STEP;
  return Math.round(q * 100) / 100;
}

/** Khoá emitter: cỡ 1 giữ khoá cũ (id công thức), cỡ khác thêm hậu tố. */
export const fxEmitterKey = (id: string, q: number): string => (q === 1 ? id : `${id}@${q}`);
