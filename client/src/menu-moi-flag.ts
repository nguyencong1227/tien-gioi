/**
 * Cờ bảng menu KIỂU MỚI (QUYET_DINH_M3 mục 150 / 151, `docs/THIET_KE_MENU_TRUC_QUAN.md`): lớp `menu-moi` trên `<html>`.
 * MẶC ĐỊNH TẮT (`MENU_MOI_DEFAULT`) cho tới khi đủ bốn bảng đầu (Công pháp, Đạo thể + Túi, Nhiệm vụ, Menu) rồi mới bật mặc định (151: "đủ thì bật mặc định");
 * lúc đó đổi ĐÚNG hằng này và đổi cửa thoát thành `?menu=cu`. `?menu=moi` bật, `?menu=cu` tắt (từng người, không lưu hồ sơ, không hiện trong cài đặt: cùng kiểu `?gd=cu`,
 * `?avatar=lop`). MỌI luật CSS của kiểu mới bắt đầu bằng `html.menu-moi`: khi lớp vắng thì không luật nào khớp và giao diện GIỐNG HỆT bản trước (ca canh `panel-tabs.test.ts`).
 * Module LÁ nhỏ (nằm trong gói khởi động): phần nặng của kiểu mới nằm ở chunk nạp lười `ui-panels` (`panels/panel-tabs.ts`).
 */
export const MENU_MOI_CLASS = "menu-moi";

/** Trạng thái cờ khi URL không nói gì (thiếu `menu` hoặc giá trị lạ). */
export const MENU_MOI_DEFAULT: boolean = false;

/** Hàm thuần: chuỗi truy vấn (`location.search`) -> bật hay không. `moi` bật, `cu` tắt; thiếu / lạ / không phải chuỗi / hỏng -> `def`. So khớp chính xác (`MOI` hoa không tính). */
export function parseMenuMoi(search: unknown, def: boolean = MENU_MOI_DEFAULT): boolean {
  if (typeof search !== "string") return def;
  try {
    const value = new URLSearchParams(search).get("menu");
    if (value === "moi") return true;
    if (value === "cu") return false;
    return def;
  } catch {
    return def;
  }
}

/** Gắn (hoặc gỡ) lớp trên phần tử gốc theo chuỗi truy vấn. Trả về trạng thái sau khi áp. */
export function applyMenuMoi(
  root: { classList: { toggle(name: string, on: boolean): unknown } } | null | undefined,
  search: unknown,
): boolean {
  const on = parseMenuMoi(search);
  root?.classList.toggle(MENU_MOI_CLASS, on);
  return on;
}

let cached: boolean | null = null;

/** Kiểu mới có bật trong phiên này không (đọc `location.search` MỘT lần rồi nhớ; ngoài trình duyệt -> theo hằng). */
export function menuMoiOn(): boolean {
  cached ??= parseMenuMoi(typeof location === "undefined" ? "" : location.search);
  return cached;
}

/** CHỈ cho test: quên giá trị đã nhớ. */
export function resetMenuMoiForTest(): void {
  cached = null;
}
