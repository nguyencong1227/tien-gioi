/**
 * Rung màn hình qua MỘT cổng (#2842 lát 2, nit của A ở #2945): `Camera.shake` của Phaser BỎ QUA lệnh mới khi camera đang rung, nên một rung nhẹ (chiêu của mình bậc 4 trở lên:
 * 120-200 ms, biên 0,002-0,004) có thể nuốt rung MẠNH hơn tới sau nó (chí mạng, trùm chuyển pha). Quy tắc: lệnh mới chỉ được bỏ qua khi rung đang chạy mạnh bằng hoặc hơn;
 * mạnh hơn thì khởi động lại (`force`). Hàm thuần theo giao diện nhỏ để test không cần Phaser.
 */

/** Phần của `Phaser.Cameras.Scene2D.Camera` mà cổng cần. */
export interface ShakeCamera {
  shake(duration: number, intensity: number, force?: boolean): unknown;
  /** Có sẵn ở Phaser 3.60+; thiếu thì coi như không đang rung. */
  shakeEffect?: { isRunning: boolean; intensity: { x: number; y: number } };
}

/** `true` = nên rung (không đang rung, hoặc lệnh mới mạnh hơn hẳn rung đang chạy). */
export function shouldShake(running: boolean, currentAmp: number, newAmp: number): boolean {
  if (!(newAmp > 0) || !Number.isFinite(newAmp)) return false;
  if (!running) return true;
  return newAmp > (Number.isFinite(currentAmp) ? currentAmp : 0);
}

/** Rung camera `ms` ms với biên `amp` theo `shouldShake`; trả `true` nếu đã gọi `shake`. */
export function shakeCamera(cam: ShakeCamera, ms: number, amp: number): boolean {
  const e = cam.shakeEffect;
  const cur = e ? Math.max(e.intensity.x, e.intensity.y) : 0;
  if (!shouldShake(Boolean(e?.isRunning), cur, amp)) return false;
  cam.shake(ms, amp, true);
  return true;
}
