/**
 * Hai hàm định dạng chữ dùng chung của nhiều bảng (số có dấu chấm ngăn nghìn, đồng hồ đếm ngược): module LÁ, không import gì.
 * Trước đây nằm ở `world-boss-view.ts`, nên `arena-hud-view.ts` / `ambush-view.ts` / `skill-mastery.ts` (ở gói khởi động) kéo cả `world-boss-view.ts` về gói khởi động
 * dù chỉ dùng hai hàm này (#2383 ứng viên 4). `world-boss-view.ts` vẫn xuất lại để import cũ và test không đổi.
 */

export const DASH = "—";

export const isNum = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);

/** Số nguyên có dấu chấm ngăn nghìn ("12.345"); không hợp lệ -> "—". */
export function fmtInt(n: unknown): string {
  return isNum(n) ? Math.max(0, Math.floor(n)).toLocaleString("vi-VN") : DASH;
}

/**
 * Đếm ngược: dưới 1 giờ "mm:ss"; từ 1 giờ "H giờ MM phút" (giây không còn ý nghĩa ở thang giờ). Âm / không hợp lệ -> "00:00".
 * Làm tròn LÊN theo giây (còn 0,4 s vẫn hiện "00:01") để chữ chỉ về 00:00 khi thật sự hết.
 */
export function countdownText(ms: unknown): string {
  const s = isNum(ms) && ms > 0 ? Math.ceil(ms / 1000) : 0;
  if (s >= 3600) {
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    return `${h} giờ ${String(m).padStart(2, "0")} phút`;
  }
  const mm = Math.floor(s / 60);
  return `${String(mm).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
}
