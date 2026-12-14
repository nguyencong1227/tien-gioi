// Giới tính nhân vật (NV-02 "Người chơi (nữ)", docs/THIET_KE_GIOI_TINH_NHAN_VAT.md): CHỈ hình thức, không đổi chỉ số / cân bằng.
//
// Hợp đồng giữa client và máy chủ:
//  - Chọn MỘT LẦN lúc tạo nhân vật (`JoinOptions.gender`, chỉ có tác dụng khi máy chủ tạo hồ sơ mới), cố định sau đó; hồ sơ cũ = nam.
//  - Máy chủ lưu `SavedPlayer.gender` và đồng bộ `Player.gender` (số `uint8`, công khai) = chỉ số trong `GENDERS`.
//  - Mọi giá trị đến từ client / tệp lưu là KHÔNG TIN: `sanitizeGender` / `genderOfCode` kẹp về `DEFAULT_GENDER`, không bao giờ ném lỗi.

/** THỨ TỰ = mã số trong state (`Player.gender`): chỉ được THÊM Ở CUỐI, không đổi chỗ, không xoá. */
export const GENDERS = ["nam", "nu"] as const;

export type Gender = (typeof GENDERS)[number];

/** Dáng hiện có của mọi nhân vật trước khi có lựa chọn: hồ sơ cũ, giá trị lạ, client cũ đều về đây. */
export const DEFAULT_GENDER: Gender = "nam";

/** Chữ cho giao diện chọn. */
export const GENDER_NAMES: Record<Gender, string> = { nam: "Nam", nu: "Nữ" };

/** Đúng MỘT giá trị trong `GENDERS` (so khớp chính xác: không dùng `in`, nên "constructor" / "__proto__" không lọt). */
export function isGender(v: unknown): v is Gender {
  return typeof v === "string" && (GENDERS as readonly string[]).includes(v);
}

/** Giá trị không tin (tin nhắn vào phòng, tệp lưu) -> `Gender` hợp lệ; không hợp lệ thì `DEFAULT_GENDER`. */
export function sanitizeGender(v: unknown): Gender {
  return isGender(v) ? v : DEFAULT_GENDER;
}

/** Mã số đồng bộ trong state (`Player.gender`): chỉ số của `g` trong `GENDERS` (0 = nam, 1 = nữ). */
export function genderCode(g: Gender): number {
  return GENDERS.indexOf(g);
}

/** Mã số trong state -> `Gender`; không phải số nguyên trong khoảng thì `DEFAULT_GENDER` (client cũ / state hỏng). */
export function genderOfCode(n: unknown): Gender {
  return typeof n === "number" && Number.isInteger(n) && n >= 0 && n < GENDERS.length
    ? GENDERS[n]
    : DEFAULT_GENDER;
}
