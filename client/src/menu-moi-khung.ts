/**
 * Cửa vào CHUNK NẠP THEO NHU CẦU `menu-moi-khung-<băm>.js` (A chốt ở #3879, QUYET_DINH_M3 mục 151): mã bảng KIỂU MỚI (`?menu=moi`) KHÔNG vào `ui-panels` (trần `lazyUiGzipKb` đã sát, không nâng)
 * mà ở chunk riêng, có trần RIÊNG `static.lazyOnDemand["menu-moi-khung"]` (`check-perf-budget.mjs`). Chunk này = thanh thẻ dưới đáy (`panels/panel-tabs.ts`) dùng chung bốn bảng chính;
 * mỗi bảng kiểu mới thêm MỘT chunk `menu-moi-<bảng>` (cửa vào riêng, vd `menu-moi-cong-phap.ts`). Chỉ nạp khi cờ bật VÀ người chơi mở một bảng chính: KHÔNG tải sẵn lúc rảnh.
 * Tên tệp quyết định tên chunk (`<tên>-<băm>.js`): ĐỪNG đổi tên. Hai cửa vào KHÔNG được chung module với nhau (Rollup sẽ tách phần chung thành chunk vô danh tính vào tổng JS).
 * Chỉ `ui.ts` (qua `panels-loader.ts`) được `import()` tệp này, và chỉ động.
 */
export * as panelTabs from "./panels/panel-tabs";
