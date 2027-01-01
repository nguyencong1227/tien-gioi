// Trạng thái thế cục của phòng đang đứng (mục 121 B2): giữ tin `theCuc` mới nhất, tách khỏi giao diện (hình cảnh sau này đọc ở đây).
// Máy chủ quyết định mọi thứ; client chỉ dùng để HIỆN. Đổi phòng thì `reset` (phòng mới chỉ gửi tin khi đang có thế cục).
import {
  LE_HOI_SHOPS,
  SHOP_BY_NPC,
  buyPrice,
  leHoiShopOf,
  type LeHoiShopDef,
  type TheCucMsg,
} from "@tien-gioi/shared";
import { linhThuEggHidden } from "./linh-thu-ui";

let current: TheCucMsg = null;

export function setTheCuc(msg: unknown): void {
  const m = msg as TheCucMsg;
  current = m && typeof m === "object" && typeof m.id === "string" ? m : null;
}

export const theCucNow = (): TheCucMsg => current;
export const resetTheCuc = (): void => void (current = null);

export interface ShopEntry {
  itemId: string;
  price: number;
  /** Chỉ có ở món lễ: số món tối đa mỗi người mỗi lượt. */
  limit?: number;
}

/** Món NPC đang bán: hàng thường, rồi món của quầy lễ đang mở (hàng thường trùng món thì giữ giá thường, như máy chủ). */
export function shopEntries(
  npcId: string,
  table: readonly LeHoiShopDef[] = LE_HOI_SHOPS,
): ShopEntry[] {
  const sold = SHOP_BY_NPC[npcId]?.itemIds ?? [];
  const out: ShopEntry[] = sold
    .filter((itemId) => !linhThuEggHidden(itemId))
    .map((itemId) => ({ itemId, price: buyPrice(itemId) }));
  if (current?.phase !== "dang_dien" || !current.quay) return out;
  for (const w of leHoiShopOf(current.id, npcId, table)?.wares ?? [])
    if (!sold.includes(w.itemId)) out.push({ itemId: w.itemId, price: w.price, limit: w.limit });
  return out;
}
