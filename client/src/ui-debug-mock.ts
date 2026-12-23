/**
 * Cửa vào CHUNK MÃ GỠ LỖI / GIẢ LẬP `ui-debug-mock-<băm>.js` (#2516, báo cáo `docs/BAO_CAO_UI_PANELS_23_12.md` ứng viên E4b): tin mẫu cho script kiểm (`?debug=1`, `panels/debug-samples.ts`) và máy chủ giả
 * chặn đường (`?ambush=mock`, `ambush-mock.ts`). Người chơi thật KHÔNG dùng: chỉ `main.ts` `import()` động tệp này khi một trong hai cờ bật, KHÔNG prefetch lúc rảnh như `ui-panels`
 * (nên tách khỏi `ui-panels.ts`: trước đây hai mô-đun này làm chunk UI nặng thêm ~2 KB gzip cho MỌI người chơi). Không đặt tên `ui-panels-*` (sẽ bị tính vào trần `lazyUiGzipKb`): xem
 * `LAZY_UI_CHUNK_RE` ở `check-perf-budget.mjs`; byte của chunk này tính vào `totalJsGzipKb`. KHÔNG dùng `import.meta.env.DEV` để cắt: hơn 50 script `check-*.mjs` chạy trên `client/dist` với các cờ này.
 */
export * as debugSamples from "./panels/debug-samples";
export * as ambushMock from "./ambush-mock";
