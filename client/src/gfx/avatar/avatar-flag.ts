// Cờ `AVATAR_LAYERS` (mục 81, `docs/THIET_KE_NGOAI_HINH.md` mục 9): nhân vật dựng theo LỚP thay bản chibi dựng sẵn. MẶC ĐỊNH BẬT từ #2638 (mục 94.4, người dùng duyệt)
// (đổi mặc định = đổi ĐÚNG hằng `AVATAR_LAYERS_DEFAULT`). Tham số URL ghi đè hằng: `?avatar=lop` bật, `?avatar=cu` quay lại hình cũ (đọc ĐÚNG MỘT LẦN lúc dựng cảnh, không lưu hồ sơ,
// không hiện trong cài đặt: cùng kiểu `?fx=` / `?perf=1`). Cờ tắt = đường bản dựng sẵn cũ NGUYÊN VẸN.

/** Trạng thái cờ khi URL không nói gì (thiếu `avatar` hoặc giá trị lạ). */
export const AVATAR_LAYERS_DEFAULT: boolean = true;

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

/** Ngoại hình theo lớp có bật trong phiên này không (đọc `location.search` một lần rồi nhớ; ngoài trình duyệt -> theo hằng). */
export function avatarLayersOn(): boolean {
  cached ??= parseAvatarLayers(typeof location === "undefined" ? "" : location.search);
  return cached;
}

/** CHỈ cho test: quên giá trị đã nhớ. */
export function resetAvatarLayersForTest(): void {
  cached = null;
}

/**
 * Cờ `?avatar8=1` (#2987, mục 108): dùng gói hình TÁM HƯỚNG (v2, `v2-pack.ts`) cho ngoại hình có đủ tờ ở v2. MẶC ĐỊNH TẮT: gói v2 còn thiếu món và chưa được người dùng duyệt đưa vào chơi thật; bật bằng URL để thử.
 * Chỉ có tác dụng khi ngoại hình theo lớp đang bật (`avatarLayersOn`). Thiếu / lạ / hỏng -> tắt.
 */
export function parseAvatar8(search: unknown): boolean {
  if (typeof search !== "string") return false;
  try {
    return new URLSearchParams(search).get("avatar8") === "1";
  } catch {
    return false;
  }
}

let cached8: boolean | null = null;

/** Tám hướng có bật trong phiên này không (đọc `location.search` một lần rồi nhớ; ngoài trình duyệt -> tắt). */
export function avatar8On(): boolean {
  cached8 ??= parseAvatar8(typeof location === "undefined" ? "" : location.search);
  return cached8;
}

/** CHỈ cho test: quên giá trị đã nhớ. */
export function resetAvatar8ForTest(): void {
  cached8 = null;
}
