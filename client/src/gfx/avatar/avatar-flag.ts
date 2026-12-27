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
 * Tám hướng (gói v2, `v2-pack.ts`) có BẬT khi URL không nói gì không. MẶC ĐỊNH BẬT từ mục 108 điểm 4 (người dùng duyệt mẫu tám hướng NV-23..26, 26/12) vì gói v2 đã phủ MỌI món đang có trong game
 * (mọi tệp gói bản 1 đều có tờ v2 cùng tên, đủ ba nhóm tờ; `goi-avatar-v2-game.test.ts` canh) và ngoại hình nào thiếu một tờ v2 thì CẢ ngoại hình ở lại bản 1 (`eligibleForV2`), người chơi không bao giờ mất hình.
 * Đổi mặc định = đổi ĐÚNG hằng này.
 */
export const AVATAR8_DEFAULT: boolean = true;

/**
 * Cờ `?avatar8=1` / `?avatar8=0` (#2987, mục 108): URL ghi đè hằng `AVATAR8_DEFAULT` (`1` bật, `0` tắt = quay lại bốn hướng bản 1); thiếu / lạ / hỏng -> theo hằng.
 * Chỉ có tác dụng khi ngoại hình theo lớp đang bật (`avatarLayersOn`).
 */
export function parseAvatar8(search: unknown, def: boolean = AVATAR8_DEFAULT): boolean {
  if (typeof search !== "string") return def;
  try {
    const value = new URLSearchParams(search).get("avatar8");
    if (value === "1") return true;
    if (value === "0") return false;
    return def;
  } catch {
    return def;
  }
}

let cached8: boolean | null = null;

/** Tám hướng có bật trong phiên này không (đọc `location.search` một lần rồi nhớ; ngoài trình duyệt -> theo hằng). */
export function avatar8On(): boolean {
  cached8 ??= parseAvatar8(typeof location === "undefined" ? "" : location.search);
  return cached8;
}

/** CHỈ cho test: quên giá trị đã nhớ. */
export function resetAvatar8ForTest(): void {
  cached8 = null;
}
