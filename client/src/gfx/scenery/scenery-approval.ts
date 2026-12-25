/**
 * Bản đồ có cảnh quan tự vẽ NHƯNG người dùng chưa duyệt (#2612; QUYET_DINH_M3 mục 78: hình đang dùng giữ nguyên tới khi bản tự làm được duyệt).
 * Đường người chơi (chế độ `auto`) giữ cây mặc định ở các bản đồ này; `?scenery=1` vẫn xem được để duyệt.
 * Người dùng duyệt bản đồ nào thì XOÁ id của nó khỏi danh sách này (gói hình của I giữ nguyên). Mục 104 (25/12) đã duyệt mọi bản đồ nên danh sách đang rỗng; bản đồ mới chưa duyệt thì thêm vào đây.
 */
export const SCENERY_PENDING_MAPS: readonly string[] = [];

export const sceneryAwaitingApproval = (mapId: string): boolean =>
  SCENERY_PENDING_MAPS.includes(mapId);
