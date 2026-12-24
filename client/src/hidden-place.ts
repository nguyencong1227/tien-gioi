// Vùng ẩn (#2663, docs/THIET_KE_VUNG_AN.md mục 6): không lộ vị trí qua giao diện.
import { isHiddenMap } from "@tien-gioi/shared";

/** `mapId` máy chủ gửi thay cho đồng đội / đồng môn đang ở vùng ẩn (`server/src/systems/hidden-zone.ts`). */
export const HIDDEN_PLACE_ID = "?";
export const HIDDEN_PLACE_LABEL = "Nơi không rõ";

/** Đang đứng ở bản đồ này thì không vẽ bản đồ nhỏ / lớn. */
export function hidesMap(mapId: string): boolean {
  return isHiddenMap(mapId);
}
