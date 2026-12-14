/**
 * Công tắc bản GIAO DIỆN tự làm (#1830, 2D-6; đề nghị ở `docs/KHAO_SAT_GIAO_DIEN.md` mục 4, cùng kiểu `fx-variant.ts` của 2D-5): tham số URL `?gd=tulam`, mặc định TẮT.
 * Bật thì gắn lớp `gd-tulam` lên `<html>`; MỌI luật CSS của bản tự làm nằm ở `gd-tulam.css` và bắt đầu bằng `html.gd-tulam` nên khi không có lớp thì không luật nào khớp:
 * giao diện GIỐNG HỆT hiện nay (ca canh `gd-tulam.test.ts`). Không lưu hồ sơ, không hiện trong cài đặt.
 * Khi người dùng tick mẫu ở trang duyệt: một PR nhỏ đổi mặc định rồi gỡ luật cũ + mô-đun này.
 */
export const GD_TU_LAM_CLASS = "gd-tulam";

/** Hàm thuần: chuỗi truy vấn (`location.search`) -> có bật bản tự làm không. Chỉ đúng giá trị `tulam` mới bật; thiếu / giá trị lạ / chuỗi hỏng -> tắt. */
export function parseGdTuLam(search: unknown): boolean {
  if (typeof search !== "string") return false;
  try {
    return new URLSearchParams(search).get("gd") === "tulam";
  } catch {
    return false;
  }
}

/** Gắn (hoặc gỡ) lớp trên phần tử gốc theo chuỗi truy vấn. Trả về trạng thái sau khi áp. */
export function applyGdVariant(
  root: { classList: { toggle(name: string, on: boolean): unknown } } | null | undefined,
  search: unknown,
): boolean {
  const on = parseGdTuLam(search);
  root?.classList.toggle(GD_TU_LAM_CLASS, on);
  return on;
}
