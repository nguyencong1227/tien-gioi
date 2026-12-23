// Cờ `AVATAR_LAYERS` (mục 81, `docs/THIET_KE_NGOAI_HINH.md` mục 9): nhân vật dựng theo LỚP thay bản chibi dựng sẵn. MẶC ĐỊNH TẮT trên bản chạy thật cho tới khi người dùng duyệt
// (bật mặc định = đổi ĐÚNG hằng `AVATAR_LAYERS_DEFAULT`). Tham số URL ghi đè hằng: `?avatar=lop` bật, `?avatar=cu` quay lại hình cũ (đọc ĐÚNG MỘT LẦN lúc dựng cảnh, không lưu hồ sơ,
// không hiện trong cài đặt: cùng kiểu `?fx=` / `?perf=1`). Cờ tắt = hành vi hôm nay NGUYÊN VẸN.

/** Trạng thái cờ khi URL không nói gì (thiếu `avatar` hoặc giá trị lạ). */
export const AVATAR_LAYERS_DEFAULT: boolean = false;

/** Hàm thuần: chuỗi truy vấn (`location.search`) -> bật hay không. `lop` bật, `cu` tắt; thiếu / lạ / hỏng -> `def`. */
export function parseAvatarLayers(search: unknown, def: boolean = AVATAR_LAYERS_DEFAULT): boolean {
  if (typeof search !== "string") return def;
  try {
    const value = new URLSearchParams(search).get("avatar");
    if (value === "lop") return true;
    if (value === "cu") return false;
    return def;
  } catch {
    return def;
  }
}

let cached: boolean | null = null;

/** Ngoại hình theo lớp có bật trong phiên này không (đọc `location.search` một lần rồi nhớ; ngoài trình duyệt -> TẮT). */
export function avatarLayersOn(): boolean {
  cached ??= parseAvatarLayers(typeof location === "undefined" ? "" : location.search);
  return cached;
}

/** CHỈ cho test: quên giá trị đã nhớ. */
export function resetAvatarLayersForTest(): void {
  cached = null;
}
