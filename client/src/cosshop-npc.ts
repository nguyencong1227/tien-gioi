// Nhận ra người bán phục sức trên bản đồ (#2658 d). Tách khỏi `cosshop-model.ts` như `salon-npc.ts`: `WorldScene` (chunk game) chỉ kéo MỘT hàm nhỏ này, mô hình / hộp thoại ở lại chunk UI nạp lười.
import { COSMETIC_NPCS, type CosmeticNpcDef } from "@tien-gioi/shared";

/**
 * `npcId` có phải người bán phục sức không (có dòng vai `shop` trong `COSMETIC_NPCS`). So khớp chính xác theo id (không tiền tố, không khoá lạ như `constructor`);
 * Thợ Tóc (chỉ vai `salon`) KHÔNG phải người bán phục sức. Máy chủ vẫn kiểm lại vai và tầm NPC ở `lookBuy`.
 */
export function isCosShopNpc(
  npcId: string | null | undefined,
  npcs: readonly CosmeticNpcDef[] = COSMETIC_NPCS,
): boolean {
  return typeof npcId === "string" && npcs.some((n) => n.role === "shop" && n.npcId === npcId);
}
