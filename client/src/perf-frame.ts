/**
 * Thời gian khung THẬT cho lớp đo hiệu năng (`?perf=1`, `window.__tgPerf`; #2156).
 *
 * Vì sao không dùng `delta` Phaser đưa vào `update(time, delta)`: đó là `delta` đã qua `TimeStep.smoothDelta`, mà
 * trong `_coolDown` (= `panicMax` = 120 khung đầu) Phaser kẹp `delta = Math.min(delta, 16,67 ms)`. Máy yếu (GPU phần
 * mềm, khung 60-100 ms) nên báo 60 FPS GIẢ suốt 120 khung (~3-12 s tuỳ bậc) rồi mới tụt về tốc độ thật: số `fpsAvg` /
 * `frameP95Ms` của `perf:mobile` sai, và hai vai của một cặp đo bị lấy mẫu ở hai bên vạch 120 khung nên trông chênh
 * (C cô lập ở #2217; `smoothDelta` ở `node_modules/phaser/src/core/TimeStep.js`).
 *
 * Vì sao không dùng `game.loop.rawDelta`: ở chế độ giới hạn 30 FPS (`fpsLimitFor`, đường `stepLimitFPS`) `update` chỉ
 * chạy cách khung rAF, còn `rawDelta` là khoảng cách giữa hai lần rAF gần nhất (16,7 ms) nên máy bị giới hạn 30 FPS vẫn
 * báo 60. Khoảng cách giữa HAI LẦN `update` liên tiếp theo mốc `time` thô (mốc rAF, tham số thứ nhất của `update`) đúng ở
 * cả hai đường và không bị kẹp / làm mượt.
 */

/**
 * Thời gian (ms) từ lần `update` trước tới lần này, theo mốc `time` thô của Phaser. Lần đầu (chưa có mốc trước), mốc
 * không hợp lệ hoặc không tăng thì rơi về `fallback` (`delta` của Phaser) để không bao giờ ghi NaN / số âm / 0 vào
 * lịch sử khung.
 */
export function perfFrameMs(now: number, prev: number | undefined, fallback: number): number {
  if (typeof prev === "number" && Number.isFinite(prev) && Number.isFinite(now) && now > prev) {
    return now - prev;
  }
  return fallback;
}
