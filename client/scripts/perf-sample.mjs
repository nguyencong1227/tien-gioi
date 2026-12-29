/**
 * Điều khiển cửa sổ lấy mẫu ổn định cho `measure-mobile-perf.mjs` (mục 126, Bench hằng đêm 52441298868).
 *
 * Nguyên nhân đỏ ở attempt 1 của lượt 52441298868 (`han-van-high-4x` 27.1 ms, `han-van-cay-high-4x` 22.8 ms):
 * - Cửa sổ đo cố định 5 s trên runner SwiftShader chậm (3.6-3.9 FPS) chỉ thu được đúng 20 khung: 1 khung GC / khựng VM
 *   chiếm trọn đuôi 5% khiến `p95` nhảy vọt (ở attempt 2 có 25-26 khung, cùng commit lại xanh 13.9 / 10.5 ms).
 * - `han-van-cay-high-4x` bật `visual=1` (có `GroundLayer` nền tự nhiên) và dịch camera tới cụm cây dày nhất rồi chỉ chờ
 *   1,5 s (~5-6 khung trên CI) trước khi `reset()`: mảnh nền quanh vị trí mới còn chưa vẽ xong đã tràn vào cửa sổ đo.
 *
 * Module này chứa hằng và hàm thuần (không Chrome / không CDP) để kiểm bằng test đơn vị ở `perf-sample.test.ts`.
 */

/** Số khung tối thiểu cần có trong cửa sổ đo để `p95` có ít nhất 2 khung đuôi (5% của 40 = 2 khung). */
export const MIN_SAMPLE_FRAMES = 40;

/** Trần thời gian tối đa (ms) khi kéo dài cửa sổ để gom đủ `MIN_SAMPLE_FRAMES` trên runner SwiftShader chậm. */
export const MAX_SAMPLE_MS = 12000;

/** Nhịp hỏi lại số khung (ms) sau khi hết thời gian đo cơ sở `sampleDurationMs`. */
export const SAMPLE_POLL_MS = 500;

/** Chờ lớp nền tự nhiên (`window.__scene.ground.missing === 0`) trước khi `reset()` (tối đa 25 x 200 ms = 5 s). */
export const GROUND_SETTLE_MAX_POLLS = 25;
export const GROUND_SETTLE_POLL_MS = 200;

/**
 * Đã cần chờ thêm một bước nữa hay dừng cửa sổ đo.
 * - Chế độ `--quick`: không kéo dài sau `targetMs`.
 * - Chế độ thường: khi đã qua `targetMs`, tiếp tục chờ tới khi `frames >= minFrames` hoặc `elapsedMs >= maxMs`.
 *   Nếu `frames` không phải số hợp lệ (trang bị treo / không có `__tgPerf`) thì dừng ngay để không phí thêm thời gian.
 * @param {number | null | undefined} frames số khung đã ghi nhận trong `window.__tgPerf`
 * @param {number} elapsedMs thời gian thực đã trôi qua từ lúc bắt đầu cửa sổ đo (ms)
 * @param {{ targetMs: number, minFrames?: number, maxMs?: number, isQuick?: boolean }} opts
 */
export function shouldContinueSampling(
  frames,
  elapsedMs,
  { targetMs, minFrames = MIN_SAMPLE_FRAMES, maxMs = MAX_SAMPLE_MS, isQuick = false },
) {
  if (isQuick) return false;
  if (typeof frames !== "number" || !Number.isFinite(frames) || frames < 0) return false;
  if (elapsedMs < targetMs) return true;
  if (frames >= minFrames) return false;
  return elapsedMs < Math.max(targetMs, maxMs);
}
