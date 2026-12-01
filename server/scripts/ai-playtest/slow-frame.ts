// Giả lập KHUNG CHẬM cho bộ chơi thử AI (#1780; A: dải 25-50 ms cho phần giữ W / đứng im): mỗi `requestAnimationFrame` làm bận luồng chính của trang `ms` ms,
// cùng cách `client/scripts/slow-frame.mjs` (các script `check-*.mjs`; khác `--cpu-throttle` của CDP: ở đây KHUNG dài ra đúng ms, không chỉ chậm theo hệ số). THUẦN.

/** Số ms bận mỗi khung từ `--slow-frame <ms>` hoặc `TG_SLOW_FRAME_MS`; 0 = tắt. Sai / âm / > 2000 coi là tắt. */
export function slowFrameMs(
  argv: readonly string[],
  env: Record<string, string | undefined> = {},
): number {
  const i = argv.indexOf("--slow-frame");
  const raw = i >= 0 ? argv[i + 1] : env.TG_SLOW_FRAME_MS;
  const n = Number(raw);
  return Number.isFinite(n) && n > 0 && n <= 2000 ? Math.floor(n) : 0;
}

/**
 * Mã chạy ở MỖI trang mới (`Page.addScriptToEvaluateOnNewDocument`): vòng `requestAnimationFrame` làm bận luồng chính `ms` ms mỗi khung.
 * Dùng `performance.now` GỐC lấy lúc nạp (script kiểm có thể tạm dừng đồng hồ trang). Rỗng khi `ms` = 0.
 */
export function slowFrameSource(ms: number): string {
  if (!ms) return "";
  return `(() => {
    const real = performance.now.bind(performance);
    const spin = () => {
      const t = real();
      while (real() - t < ${ms}) {
        // bận luồng chính
      }
      requestAnimationFrame(spin);
    };
    requestAnimationFrame(spin);
  })();`;
}
