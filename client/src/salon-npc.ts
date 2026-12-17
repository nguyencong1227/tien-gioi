// Nhận ra Thợ Tóc trên bản đồ (#2000 L5 phần 3 lát 3). Tách khỏi `salon-model.ts` để `WorldScene` (chunk game) chỉ kéo MỘT hàm nhỏ này, còn mô hình / hộp thoại ở lại chunk UI nạp lười.
import { COSMETIC_NPCS, type CosmeticNpcDef } from "@tien-gioi/shared";

/**
 * `npcId` có phải Thợ Tóc không (có dòng vai `salon` trong `COSMETIC_NPCS`, dữ liệu của E: RỖNG tới khi E thêm NPC thật). So khớp chính xác theo id (không tiền tố, không khoá lạ như `constructor`);
 * NPC chỉ có vai `shop` (bán phục sức) KHÔNG phải Thợ Tóc. Máy chủ vẫn kiểm lại vai và tầm NPC ở `lookSalon`.
 */
export function isSalonNpc(
  npcId: string | null | undefined,
  npcs: readonly CosmeticNpcDef[] = COSMETIC_NPCS,
): boolean {
  return typeof npcId === "string" && npcs.some((n) => n.role === "salon" && n.npcId === npcId);
}
