/**
 * Công tắc bản hiệu ứng TỰ LÀM (#1829, 2D-5; A chốt ở #1893): tham số URL `?fx=tulam`, mặc định TẮT. Đọc ĐÚNG MỘT LẦN (lần gọi đầu, lúc dựng hệ hiệu ứng của cảnh),
 * không lưu hồ sơ, không hiện trong cài đặt (cùng kiểu `?perf=1`). Khi TẮT mọi thứ phải GIỐNG HỆT hiện nay (ca canh ở `fx-variant.test.ts` + `atlas.test.ts`).
 * Khi người dùng tick các mẫu ở trang duyệt: một PR nhỏ đổi mặc định rồi GỠ nhánh cũ + mô-đun này (không để hai đường mã sống lâu).
 */
export type FxVariant = "goc" | "tulam";

/** Hàm thuần: chuỗi truy vấn (`location.search`) -> bản hiệu ứng. Chỉ đúng giá trị `tulam` mới bật; thiếu / giá trị lạ / chuỗi hỏng -> bản gốc. */
export function parseFxVariant(search: unknown): FxVariant {
  if (typeof search !== "string") return "goc";
  try {
    return new URLSearchParams(search).get("fx") === "tulam" ? "tulam" : "goc";
  } catch {
    return "goc";
  }
}

let cached: FxVariant | null = null;

/** Bản hiệu ứng của phiên này (đọc `location.search` một lần rồi nhớ; ngoài trình duyệt -> bản gốc). */
export function fxVariant(): FxVariant {
  cached ??= parseFxVariant(typeof location === "undefined" ? "" : location.search);
  return cached;
}

/** Đang bật bản tự làm? */
export function fxTuLam(): boolean {
  return fxVariant() === "tulam";
}

/** CHỈ cho test: quên giá trị đã nhớ. */
export function resetFxVariantForTest(): void {
  cached = null;
}
