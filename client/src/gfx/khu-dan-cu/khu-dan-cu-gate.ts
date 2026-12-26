/** Cổng của khu dân cư (mục 114, #3175): phần DUY NHẤT nằm trong gói cảnh; lớp vẽ là chunk nạp lười. */

/** Bản đồ đã có tờ hình khu dân cư. */
export const KHU_DAN_CU_MAPS: readonly string[] = ["lac_ha", "uy_van"];
/** Bản đồ người dùng ĐÃ DUYỆT: vẽ cho mọi người chơi. Chỉ thêm cùng lúc với va chạm và ô nền mới của nó. */
export const KHU_DAN_CU_APPROVED: readonly string[] = [];

/** Có vẽ khu dân cư không: `?khudancu=1` xem trước, `?khudancu=0` tắt. KHÔNG xét bậc đồ hoạ: nhà chặn đường nên bậc Thấp cũng phải thấy. */
export function khuDanCuWanted(search: string, mapId: string): boolean {
  if (!KHU_DAN_CU_MAPS.includes(mapId)) return false;
  const v = new URLSearchParams(search).get("khudancu");
  return v === "1" || (v !== "0" && KHU_DAN_CU_APPROVED.includes(mapId));
}
