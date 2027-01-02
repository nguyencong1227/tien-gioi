/**
 * Lớp `menu-moi` trên `<html>` của bảng menu KIỂU MỚI (QUYET_DINH_M3 mục 150 / 151, `docs/THIET_KE_MENU_TRUC_QUAN.md`). Từ khi bốn bảng đầu (Công pháp, Đạo thể + Túi, Nhiệm vụ, Menu) đủ và bảng CŨ bị xoá
 * (bật mặc định, A chốt 02/01/2027), lớp LUÔN được gắn: không còn cờ `?menu=moi` / `?menu=cu` (không còn bảng cũ để quay lại; tham số thừa trong URL bị bỏ qua). MỌI luật CSS của kiểu mới bắt đầu bằng
 * `html.menu-moi`, nên lớp này là thứ duy nhất bật chúng. Module LÁ nhỏ nằm trong gói khởi động.
 */
export const MENU_MOI_CLASS = "menu-moi";

/** Gắn lớp trên phần tử gốc (idempotent). */
export function applyMenuMoi(
  root: { classList: { add(name: string): unknown } } | null | undefined,
): void {
  root?.classList.add(MENU_MOI_CLASS);
}
