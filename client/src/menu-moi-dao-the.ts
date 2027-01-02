/**
 * Cửa vào CHUNK NẠP THEO NHU CẦU `menu-moi-dao-the-<băm>.js` (A chốt ở #3879): bảng Đạo thể KIỂU MỚI (`?menu=moi`, `panels/dao-the-moi.ts`). Trần RIÊNG ở `static.lazyOnDemand["menu-moi-dao-the"]`
 * (tổng các dòng `menu-moi-*` <= 30 KiB). Chỉ nạp khi cờ bật và người chơi mở bảng Đạo thể; KHÔNG tải sẵn. Tên tệp quyết định tên chunk: ĐỪNG đổi tên. Không chung module với `menu-moi-khung.ts` /
 * `menu-moi-cong-phap.ts` (Rollup sẽ tách phần chung thành chunk vô danh tính vào tổng JS). Chỉ `ui.ts` (qua `panels-loader.ts`) được `import()` tệp này, và chỉ động.
 */
export * as daoTheMoi from "./panels/dao-the-moi";
