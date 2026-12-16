// Ngoại hình KHÁC NHAU cho người giả của `?crowd=N&looks=many` (chế độ mock / đo): kịch bản "Trấn đông 50 người, 50 ngoại hình khác nhau" của `perf:mobile`
// (thiết kế ngoại hình theo lớp mục 7, cổng đo bắt buộc trước khi bật `?avatar=lop` cho người chơi). Thuần, không DOM.
import { LOOK_PALETTE_MAX, defaultLook, encodeLook } from "@tien-gioi/shared";

/** `looks=many` có trong chuỗi truy vấn? (bất kỳ giá trị nào ngoài rỗng / `0` / `off`). */
export function mockLooksManyOn(search: string): boolean {
  const v = new URLSearchParams(search).get("looks");
  return v !== null && v !== "" && v !== "0" && v !== "off";
}

/** Ba bảng màu thay đổi theo chỉ số (đổi nhanh nhất ở trước): màu tóc, nhuộm A, nhuộm B (nhuộm có giá trị 0 = không nhuộm). */
const RADIX = [
  LOOK_PALETTE_MAX.hairColor + 1,
  LOOK_PALETTE_MAX.dyeA + 1,
  LOOK_PALETTE_MAX.dyeB + 1,
] as const;

/** Số ngoại hình khác nhau tối đa mà `mockLookOf` sinh được. */
export const MOCK_LOOK_COUNT = RADIX[0] * RADIX[1] * RADIX[2];

/**
 * Ngoại hình thứ `i` (>= 0): giới tính xen kẽ (`i` chẵn nam, lẻ nữ), ba ô màu đi theo hệ đếm hỗn hợp nên hai chỉ số khác nhau (trong `MOCK_LOOK_COUNT`) KHÔNG BAO GIỜ trùng
 * ngoại hình. Mã ngoại trang (tóc, mặt) giữ bộ khởi đầu của giới. `gender` theo mã của state công khai (0 nam, 1 nữ).
 */
export function mockLookOf(i: number): { look: string; gender: 0 | 1 } {
  const n = Math.max(0, Math.floor(i)) % MOCK_LOOK_COUNT;
  const gender: 0 | 1 = n % 2 === 0 ? 0 : 1;
  // `n` chẵn / lẻ đã dùng cho giới: lấy phần còn lại để bảng màu của hai giới cùng chạy hết dải
  const k = Math.floor(n / 2);
  const value = defaultLook(gender === 0 ? "nam" : "nu");
  value.hairColor = k % RADIX[0];
  value.dyeA = Math.floor(k / RADIX[0]) % RADIX[1];
  value.dyeB = Math.floor(k / (RADIX[0] * RADIX[1])) % RADIX[2];
  return { look: encodeLook(value), gender };
}
