/**
 * Công tắc bản hiệu ứng TỰ LÀM (#1829, 2D-5; A chốt ở #1893): tham số URL `?fx=goc` | `?fx=tulam`. **MẶC ĐỊNH `tulam` (BẬT) từ QUYET_DINH_M3 mục 81 (người dùng duyệt toàn bộ đồ hoạ tự làm 14/12/2026,
 * A chốt đổi mặc định, issue #2023)**; chỉ đúng `?fx=goc` mới quay về hiệu ứng cũ (để so sánh / lùi lại nếu bản chạy thật có vấn đề). Đọc ĐÚNG MỘT LẦN (lần gọi đầu, lúc dựng hệ hiệu ứng của
 * cảnh), không lưu hồ sơ, không hiện trong cài đặt (cùng kiểu `?perf=1`). Nhánh `goc` và mô-đun này CHƯA gỡ: chờ bản chạy thật chạy ổn vài ngày rồi một PR riêng gỡ (không để hai đường mã sống lâu).
 */
export type FxVariant = "goc" | "tulam";

/** Hàm thuần: chuỗi truy vấn (`location.search`) -> bản hiệu ứng. Chỉ đúng giá trị `goc` mới về bản cũ; thiếu / giá trị lạ / chuỗi hỏng -> bản TỰ LÀM (mặc định). */
export function parseFxVariant(search: unknown): FxVariant {
  if (typeof search !== "string") return "tulam";
  try {
    return new URLSearchParams(search).get("fx") === "goc" ? "goc" : "tulam";
  } catch {
    return "tulam";
  }
}

let cached: FxVariant | null = null;

/** Bản hiệu ứng của phiên này (đọc `location.search` một lần rồi nhớ; ngoài trình duyệt -> mặc định `tulam`). */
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
