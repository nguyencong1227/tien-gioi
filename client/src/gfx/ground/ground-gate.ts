/**
 * Cổng của nền tự nhiên (mục 100): phần DUY NHẤT nằm trong gói cảnh. Bộ vẽ, bảng màu và lớp mảnh (`ground-pack.ts`) là chunk riêng, chỉ tải khi bản đồ thật sự vẽ nền này.
 */

/** Bản đồ người dùng ĐÃ DUYỆT nền tự nhiên: đường người chơi vẽ nền này. Duyệt bản đồ nào thì thêm id vào đây. */
export const GROUND_APPROVED_MAPS: readonly string[] = [];

/** Có xin nền tự nhiên cho vùng này không: `?diahinh=1` xem mọi vùng đã làm, `?diahinh=0` tắt, còn lại chỉ vùng đã duyệt. */
export function groundWanted(search: string, artId: string): boolean {
  const v = new URLSearchParams(search).get("diahinh");
  return v === "1" || (v !== "0" && GROUND_APPROVED_MAPS.includes(artId));
}
