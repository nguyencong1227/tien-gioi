/**
 * Công tắc bản GIAO DIỆN tự làm (#1830, 2D-6; `docs/KHAO_SAT_GIAO_DIEN.md` mục 4 và 6, cùng kiểu `fx-variant.ts` của 2D-5): lớp `gd-tulam` trên `<html>`.
 * **BẬT MẶC ĐỊNH từ lô đổi mặc định (người dùng duyệt 21/12/2026, QUYET_DINH_M3 mục 90)**; cửa thoát `?gd=cu` quay về giao diện cũ (từng người, không lưu hồ sơ,
 * không hiện trong cài đặt). `?gd=tulam` (giá trị cũ) vẫn bật, thiếu tham số / giá trị lạ cũng bật.
 * MỌI luật CSS của bản tự làm nằm ở `gd-tulam.css` và bắt đầu bằng `html.gd-tulam`: khi lớp bị gỡ (`?gd=cu`) thì không luật nào khớp và giao diện GIỐNG HỆT bản trước lô
 * này (ca canh `gd-tulam.test.ts`). `index.html` đã mang SẴN lớp (`<html class="gd-tulam">`) để KHÔNG có nhấp nháy giao diện cũ trong lúc tải gói JS; khi gặp `?gd=cu` lớp được GỠ
 * bằng đoạn script NỘI TUYẾN ở `<head>` (chạy trước lần vẽ đầu, cùng luật hàm này; `gd-first-paint.test.ts` chạy đúng đoạn đó), còn `main.ts` gọi `applyGdVariant` làm lớp
 * phòng thứ hai (idempotent). Đừng chuyển việc gỡ lớp về chỉ còn ở `main.ts`: gói JS chạy sau lần vẽ đầu 1-2 s ở mạng chậm nên giao diện đổi giữa chừng.
 * Còn lại của mục 6 (gỡ hẳn bản cũ: cặp `.gd-cu` / `.gd-moi`, gộp CSS, gỡ mô-đun này) làm SAU một bản phát hành có cửa thoát.
 */
export const GD_TU_LAM_CLASS = "gd-tulam";

/**
 * Hàm thuần: chuỗi truy vấn (`location.search`) -> có bật bản tự làm không. MẶC ĐỊNH BẬT: chỉ đúng giá trị `cu` mới tắt; thiếu / `tulam` / giá trị lạ / không phải chuỗi
 * (không đọc được truy vấn) -> bật (`gd=CU` hoa và `gd=cu2` KHÔNG phải cửa thoát: so khớp chính xác như `?scenery=0` / `?fx=goc`).
 */
export function parseGdTuLam(search: unknown): boolean {
  if (typeof search !== "string") return true;
  try {
    return new URLSearchParams(search).get("gd") !== "cu";
  } catch {
    return true;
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
