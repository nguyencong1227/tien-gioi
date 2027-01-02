/**
 * Cửa vào CHUNK NẠP THEO NHU CẦU `menu-moi-nhiem-vu-<băm>.js` (A chốt ở #3879): bảng Nhiệm vụ KIỂU MỚI (`?menu=moi`, `panels/nhiem-vu-moi.ts`, #3881). Trần RIÊNG ở `static.lazyOnDemand["menu-moi-nhiem-vu"]`
 * (tổng các dòng `menu-moi-*` <= 30 KiB). Chỉ nạp khi cờ bật và người chơi mở bảng Nhiệm vụ; KHÔNG tải sẵn. Tên tệp quyết định tên chunk: ĐỪNG đổi tên. Không chung module với các chunk `menu-moi-*` khác
 * (Rollup sẽ tách phần chung thành chunk vô danh tính vào tổng JS). Chỉ `ui.ts` (qua `panels-loader.ts`) được `import()` tệp này, và chỉ động.
 */
export * as nhiemVuMoi from "./panels/nhiem-vu-moi";
