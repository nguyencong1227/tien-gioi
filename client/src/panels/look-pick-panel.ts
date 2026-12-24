// Bảng chọn ngoại hình ở màn tạo nhân vật, nạp LƯỜI trong chunk `ui-panels` (#2658, A chốt 24/12: đưa cụm `look-pick-*` ra khỏi gói khởi động). Gói khởi động chỉ giữ `look-pick-host.ts`
// (khung giữ chỗ); `auth-ui.ts` gọi `loadUiPanels()` rồi `lookPick.mountLookPick(host, groupId)`.
export { mountLookPick } from "../look-pick-ui";
export type { MountedLookPick } from "../look-pick-ui";
