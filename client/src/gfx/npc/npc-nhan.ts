/** Chỗ đặt nhãn NPC (px thế giới, so với gốc NPC): chức danh phải nằm trên đỉnh đầu, chỗ cao nhất là -35 (#3985). */
export const NHAN_TEN_Y = -49;
export const NHAN_HIEU_Y = -37;
/** Chân dấu nhiệm vụ: ngay trên dòng tên. */
export const QUEST_MARK_Y = -56;
/** Tâm dấu nhiệm vụ bằng chữ, dùng khi chưa có tờ hình. */
export const DAU_CHU_Y = -63;

/** Độ nét chữ trong cảnh: đúng bằng zoom camera thì một điểm chữ là một điểm màn hình. Zoom dưới 1 (bậc Thấp) vẽ nhỏ hơn không nét thêm nên giữ 1. */
export function netChu(zoom: number): number {
  return zoom > 1 ? zoom : 1;
}
