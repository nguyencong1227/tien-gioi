/**
 * Cửa vào CHUNK NẠP THEO NHU CẦU `menu-moi-dao-the-<băm>.js` (A chốt ở #3879): các bảng KIỂU MỚI (`?menu=moi`) của Đạo thể (`panels/dao-the-moi.ts`), Túi đồ (`panels/tui-moi.ts`, #3880 là MỘT việc "Đạo thể + Túi") VÀ tấm Menu (`panels/menu-moi.ts`, #3882, dùng chung `equip-better` để đếm món mặc được ngay).
 * Cùng một chunk vì hai bảng dùng chung `equip-better.ts` / `equip-panel.ts`: đặt ở hai chunk thì Rollup tách phần chung thành chunk vô danh tính vào tổng JS. Trần RIÊNG ở `static.lazyOnDemand["menu-moi-dao-the"]`
 * (tổng các dòng `menu-moi-*` <= 30 KiB). Chỉ nạp khi cờ bật và người chơi mở Đạo thể hoặc Túi đồ; KHÔNG tải sẵn. Tên tệp quyết định tên chunk: ĐỪNG đổi tên. Không chung module với `menu-moi-khung.ts` / `menu-moi-cong-phap.ts`.
 * Chỉ `ui.ts` (qua `panels-loader.ts`) được `import()` tệp này, và chỉ động.
 */
export * as daoTheMoi from "./panels/dao-the-moi";
export * as tuiMoi from "./panels/tui-moi";
export * as menuMoi from "./panels/menu-moi";
// Thẻ mặc nhanh ở màn chơi (#3884): KHÔNG phụ thuộc cờ `?menu=moi`, nạp khi túi vừa thêm trang bị; ở đây vì dùng chung `equip-better`
export * as macNhanh from "./panels/mac-nhanh";
// "Bán đồ thừa" của cửa hàng (#3883): CÙNG chunk vì dùng `equip-better` (so đồ kém hơn đồ đang mặc); KHÔNG phụ thuộc cờ `?menu=moi`, chỉ nạp khi bấm nút.
export * as banDoThua from "./panels/ban-do-thua";
