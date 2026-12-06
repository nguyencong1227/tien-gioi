/**
 * Dòng gợi ý dưới tiêu đề Sơn Hà Đồ theo CÁCH NHẬP (`data-input` của `<html>`): THUẦN, test được. Chuột / bàn phím / thiếu / lạ giữ đúng chữ cũ (có "Lăn chuột", "chụm hai ngón" cho bàn di chuột);
 * cảm ứng không có chuột để lăn (chơi thử người mới 06/12: điện thoại đọc "Lăn chuột hoặc chụm hai ngón").
 */
export const MAP_HINT_MOUSE =
  "Mũi tên xanh là đạo hữu, đầu nhọn chỉ hướng nhìn. Lăn chuột hoặc chụm hai ngón để phóng to, kéo để di chuyển";
export const MAP_HINT_TOUCH =
  "Mũi tên xanh là đạo hữu, đầu nhọn chỉ hướng nhìn. Chụm hai ngón để phóng to, kéo để di chuyển";

export function mapHint(input: string | null | undefined): string {
  return input === "touch" ? MAP_HINT_TOUCH : MAP_HINT_MOUSE;
}
