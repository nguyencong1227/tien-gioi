/**
 * Cửa vào CHUNK UI NẠP THEO NHU CẦU `ui-sect-panel-<băm>.js` (#2576, `docs/BAO_CAO_UI_PANELS_23_12.md` ứng viên 2 / E3): hai tab Kho đồ / Nội vụ của bảng Tông môn
 * (`panels/sect-tabs.ts`, kéo `sect-hall`, `sect-hall-ui`, `sect-vault`). Chỉ `panels-loader.ts` được `import()` tệp này (và chỉ động). Tách khỏi `ui-panels` vì chỉ người ĐÃ vào tông môn
 * dùng: KHÔNG tải sẵn lúc rảnh cho mọi người như `ui-panels`, chỉ hẹn tải sẵn khi người chơi có tông môn (`prefetchSectPanelWhenIdle`, gọi ở `onSect`). Tên tệp quyết định tên chunk:
 * `check:budget` nhận theo `static.lazyOnDemand` (trần RIÊNG cho từng chunk theo nhu cầu), ĐỪNG đổi tên.
 */
export * as sectTabs from "./panels/sect-tabs";
