// Dịch chuyển trong bản đồ (mục 131, `docs/THIET_KE_MO_RONG_BAN_DO.md` mục 4). Điểm khai ở `MapDef.waypoints`.
// Client đứng cạnh một điểm đã mở thì chọn đích cùng bản đồ và gửi `waypoint {id}`; server kiểm lại mọi thứ, không đạt chỉ gửi `ToastMsg`.
// Điểm mở khi đi tới gần (server ghi vào hồ sơ); điểm nằm trong khu an toàn thì mở sẵn cho mọi người. Server gửi riêng cho chủ `waypoints {ids}`.

export const WAYPOINT_MSG = { go: "waypoint", list: "waypoints" } as const;

/** Đứng trong chừng này (px) quanh một điểm thì mở khoá điểm đó và được đi từ đó. */
export const WAYPOINT_USE_PX = 96;

/** Đánh trúng hay bị đánh trong bấy nhiêu ms thì chưa dịch chuyển được (cùng định nghĩa giao chiến của mục 130). */
export const WAYPOINT_CALM_MS = 10_000;

/** client -> server: tới điểm `id` của bản đồ đang đứng. */
export interface WaypointGoMsg {
  id: string;
}

/** server -> chủ: id các điểm đã mở CỦA BẢN ĐỒ đang đứng (gồm cả điểm mở sẵn). */
export interface WaypointListMsg {
  ids: readonly string[];
}
