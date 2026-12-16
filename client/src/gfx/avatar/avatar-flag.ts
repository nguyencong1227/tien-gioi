// Cờ `AVATAR_LAYERS` (mục 81, `docs/THIET_KE_NGOAI_HINH.md` mục 9): nhân vật dựng theo LỚP thay bản chibi dựng sẵn. MẶC ĐỊNH TẮT trên bản chạy thật cho tới khi người dùng duyệt;
// bật bằng tham số URL `?avatar=lop` (đọc ĐÚNG MỘT LẦN lúc dựng cảnh, không lưu hồ sơ, không hiện trong cài đặt: cùng kiểu `?fx=` / `?perf=1`). Cờ tắt = hành vi hôm nay NGUYÊN VẸN.

/** Hàm thuần: chuỗi truy vấn (`location.search`) -> bật hay không. Chỉ đúng giá trị `lop` mới bật; thiếu / lạ / hỏng -> TẮT. */
export function parseAvatarLayers(search: unknown): boolean {
  if (typeof search !== "string") return false;
  try {
    return new URLSearchParams(search).get("avatar") === "lop";
  } catch {
    return false;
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
