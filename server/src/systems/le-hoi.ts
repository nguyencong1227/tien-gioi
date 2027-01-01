// Quầy lễ hội (mục 121 B2.3): cửa hàng tạm ở NPC có sẵn trong lúc lễ diễn ra. Tiền và túi đồ đi qua `shop.buy`.
// Sổ hạn mức nằm trong `TheCucRuntime`, chỉ mở khi phòng thấy lúc lễ BẮT ĐẦU: phòng dựng giữa lượt không mở quầy, để khởi động lại không cấp lại hạn mức.
import {
  LE_HOI_SHOPS,
  leHoiShopOf,
  theCucAt,
  type LeHoiShopDef,
  type TheCucNow,
} from "@tien-gioi/shared";
import type { PlayerCtrl, World } from "../world";

export interface LeHoiStall {
  slot: number;
  /** `linh hồn:vật phẩm` -> số đã mua trong lượt. */
  bought: Map<string, number>;
}

export const openLeHoi = (cur: TheCucNow): LeHoiStall => ({ slot: cur.slot, bought: new Map() });

/** Quầy lễ đang mở ở NPC này (hỏi lại lịch: tin tới muộn giữa hai nhịp tick không mua được món của lễ đã tan). */
export function leHoiShopAt(w: World, npcId: string): LeHoiShopDef | undefined {
  const rt = w.theCuc;
  if (!rt?.leHoi) return undefined;
  const cur = theCucAt(w.now, rt.events);
  if (cur?.phase !== "dang_dien" || cur.slot !== rt.leHoi.slot) return undefined;
  return leHoiShopOf(cur.event.id, npcId, rt.shops ?? LE_HOI_SHOPS);
}

/** Món lễ `itemId` mà người này mua được ở NPC `npcId` lúc này; `null` = quầy không bán. */
export function leHoiWare(
  w: World,
  c: PlayerCtrl,
  npcId: string,
  itemId: string,
): { price: number; left: number; mark: (qty: number) => void } | null {
  const stall = w.theCuc?.leHoi;
  const soul = c.identity.soulKey;
  if (!stall || !soul) return null;
  const ware = leHoiShopAt(w, npcId)?.wares.find((x) => x.itemId === itemId);
  if (!ware) return null;
  const key = `${soul}:${itemId}`;
  const used = stall.bought.get(key) ?? 0;
  return {
    price: ware.price,
    left: ware.limit - used,
    mark: (qty) => stall.bought.set(key, used + qty),
  };
}
