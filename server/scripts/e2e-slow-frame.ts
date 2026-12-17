// Giả lập KHUNG CHẬM cho các kịch bản E2E viết bằng TypeScript (`server/scripts/e2e-*.ts`). Bản TS của `client/scripts/slow-frame.mjs` (module JS thuần không kèm .d.ts nên KHÔNG
// import được trong TS); giữ NGUYÊN bản chất: mỗi `requestAnimationFrame` làm bận luồng chính `ms` ms. `--slow-frame <ms>` / `TG_SLOW_FRAME_MS` bật, 0 = tắt.
// Runner GitHub chạy WebGL phần mềm (khung đo được ~28-45 ms): kịch bản có kiểm thời gian / khung hình phải xanh cả ở dải này (AGENTS.md mục Test).
// `--slow-frame` là cờ do TỪNG kịch bản tự nhận: kịch bản gọi `slowFrameSource(slowFrameMs())` rồi nối vào mã khởi tạo trang (`Page.addScriptToEvaluateOnNewDocument`).

/** Số ms bận mỗi khung từ `--slow-frame <ms>` hoặc `TG_SLOW_FRAME_MS`; 0 = tắt. Giá trị sai / âm / quá lớn (> 2000) coi là tắt. */
export function slowFrameMs(argv: string[] = process.argv, env = process.env): number {
  const idx = argv.indexOf("--slow-frame");
  const raw = idx >= 0 ? argv[idx + 1] : env.TG_SLOW_FRAME_MS;
  const n = Number(raw);
  return Number.isFinite(n) && n > 0 && n <= 2000 ? Math.floor(n) : 0;
}

/**
 * Mã chạy ở MỖI trang mới: mỗi `requestAnimationFrame` làm bận luồng chính `ms` ms. Giữ bản `performance.now` GỐC từ lúc nạp: kịch bản có thể tạm dừng đồng hồ
 * trang (`performance.now = () => t`) mà vòng bận này không treo.
 */
export function slowFrameSource(ms: number): string {
  if (!ms) return "";
  return `(() => {
    const real = performance.now.bind(performance);
    const spin = () => {
      const t = real();
      while (real() - t < ${ms}) { /* bận luồng chính */ }
      requestAnimationFrame(spin);
    };
    requestAnimationFrame(spin);
  })();`;
}
