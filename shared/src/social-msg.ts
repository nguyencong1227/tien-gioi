// TÊN TIN NHẮN của M9 Xã hội (tách khỏi `social.ts` ở #2425 để `social.ts` chỉ còn là tệp xuất lại, xem đó). Hợp đồng chung: xem đầu `social.ts`.
// ---------- Tên tin nhắn ----------

export const SOCIAL_MSG = {
  /** Client -> server: xin một bảng (giới hạn tần suất). */
  boardsGet: "boardsGet",
  /** Server -> client (chỉ người hỏi). */
  boards: "boards",
  /**
   * Client -> server (không tải): xin trạng thái trùm thế giới MỘT lần (lúc mở tab "Sự kiện", người ở BẤT KỲ phòng nào). Server trả MỘT tin `worldBoss` cho lần xảy ra đang diễn ra (`live`) hoặc sắp tới nhất
   * (`soon`, `startsInMs` BẤT KỲ độ lớn); không có lịch (rỗng / `WORLD_BOSS=off`) thì `phase: "none"` (client phân biệt "chưa có sự kiện" với "chưa nhận được tin"). Giới hạn tần suất.
   */
  worldBossGet: "worldBossGet",
  /**
   * Server -> client: sự kiện trùm thế giới. Gửi cho MỌI người chơi trực tuyến ở MỌI phòng (qua `Hub`) ở các mốc: báo trước (`soon`, 10 / 5 / 1 phút theo `announceMin`), xuất hiện (`live`), hạ gục / bỏ chạy /
   * huỷ (`ended`); trong lúc `live`, người đang Ở PHÒNG ĐÍCH nhận thêm bản cập nhật `hpPct` / `top` / `mine` mỗi `WORLD_BOSS_BOARD_EVERY_MS` (người phòng khác chỉ nhận khi hỏi bằng `worldBossGet`).
   * Thời gian luôn TƯƠNG ĐỐI (client cộng mốc nhận tin), kể cả khi ở phòng khác.
   */
  worldBoss: "worldBoss",
  /**
   * Client -> server: đeo / gỡ danh hiệu. KHÔNG có tin trả lời riêng: server LUÔN gửi lại `achievements` (có `title` hiện tại) sau mỗi `titleSet`, thành công hay bị từ chối (chưa mở danh hiệu / id lạ);
   * client vẽ từ tin đó, không đoán trước.
   */
  titleSet: "titleSet",
  /** Client -> server: xin sổ thành tựu (lúc mở bảng). */
  achievementsGet: "achievementsGet",
  /** Server -> client (chỉ chủ). */
  achievements: "achievements",
  /** Server -> client (chỉ chủ): vừa đạt một thành tựu (toast). */
  achievementNew: "achievementNew",
} as const;
