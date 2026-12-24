/**
 * Bản đồ có cảnh quan tự vẽ NHƯNG người dùng chưa duyệt (#2612; QUYET_DINH_M3 mục 78: hình đang dùng giữ nguyên tới khi bản tự làm được duyệt).
 * Đường người chơi (chế độ `auto`) giữ cây mặc định ở các bản đồ này; `?scenery=1` vẫn xem được để duyệt.
 * Người dùng duyệt bản đồ nào thì XOÁ id của nó khỏi danh sách này (gói hình của I giữ nguyên).
 */
export const SCENERY_PENDING_MAPS: readonly string[] = [
  "u_hung_linh",
  "liet_ho_hoang",
  "linh_vien_son",
];

export const sceneryAwaitingApproval = (mapId: string): boolean =>
  SCENERY_PENDING_MAPS.includes(mapId);
