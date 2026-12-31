// Lễ hội vùng (mục 121 B2.3, `docs/THIET_KE_DOT_5.md`): cửa hàng tạm ở một NPC CÓ SẴN, chỉ mở lúc lễ đang diễn ra.
// Module này chỉ giữ hợp đồng; máy chủ kiểm lễ, hạn mức và tiền. Client hiện món từ bảng này theo tin `theCuc`.
import { buyPrice } from "./currency";
import { ITEM_BY_ID } from "./items";
import { DEFAULT_MAP_ID } from "./map";
import { NPC_BY_ID } from "./npcs";
import type { TheCucDef } from "./the-cuc";

export interface LeHoiWare {
  /** Vật phẩm CÓ SẴN, chỉ đan dược hoặc nguyên liệu (không đan tu vi). */
  itemId: string;
  /** Linh thạch một món: không thấp hơn `buyPrice`, nên mua rồi bán lại luôn lỗ. */
  price: number;
  /** Số món tối đa mỗi linh hồn mỗi lượt lễ. */
  limit: number;
}

export interface LeHoiShopDef {
  /** `id` của một sự kiện `le_hoi` trong bảng thế cục. */
  eventId: string;
  /** NPC đứng trong bản đồ của lễ; không cần là chủ cửa hàng thường. */
  npcId: string;
  wares: LeHoiWare[];
}

export const LE_HOI_WARES_MAX = 4;
export const LE_HOI_LIMIT_MAX = 5;
export const LE_HOI_PRICE_MAX = 100_000;

/** Bảng quầy lễ. Rỗng cho tới khi có dữ liệu đã mô phỏng thu nhập. */
export const LE_HOI_SHOPS: readonly LeHoiShopDef[] = [];

/** Quầy lễ của NPC `npcId` trong sự kiện `eventId`; `undefined` nếu không có. */
export function leHoiShopOf(
  eventId: string,
  npcId: string,
  list: readonly LeHoiShopDef[] = LE_HOI_SHOPS,
): LeHoiShopDef | undefined {
  return list.find((s) => s.eventId === eventId && s.npcId === npcId);
}

const own = <T>(table: Record<string, T>, id: string): T | undefined =>
  Object.prototype.hasOwnProperty.call(table, id) ? table[id] : undefined;

/** Lỗi của bảng quầy lễ (rỗng = hợp lệ). */
export function leHoiShopViolations(
  list: readonly LeHoiShopDef[],
  events: readonly TheCucDef[],
): string[] {
  const out: string[] = [];
  const seen = new Set<string>();
  for (const s of list) {
    const bad = (m: string) => out.push(`${s.eventId}/${s.npcId}: ${m}`);
    const key = `${s.eventId}/${s.npcId}`;
    if (seen.has(key)) bad("trùng quầy");
    seen.add(key);
    const event = events.find((e) => e.id === s.eventId);
    if (event?.loai !== "le_hoi") bad("không phải sự kiện lễ hội");
    const npc = own(NPC_BY_ID, s.npcId);
    if (!npc) bad("NPC lạ");
    else if (event && (npc.mapId ?? DEFAULT_MAP_ID) !== event.mapId) bad("NPC ở bản đồ khác");
    if (s.wares.length < 1 || s.wares.length > LE_HOI_WARES_MAX) bad("số món");
    const items = new Set<string>();
    for (const w of s.wares) {
      const badWare = (m: string) => bad(`${w.itemId}: ${m}`);
      if (items.has(w.itemId)) badWare("trùng món");
      items.add(w.itemId);
      const item = own(ITEM_BY_ID, w.itemId);
      if (!item) badWare("vật phẩm lạ");
      else if (item.type !== "consumable" && item.type !== "material")
        badWare("loại không được bán");
      else if (item.effect?.kind === "exp") badWare("không bán tu vi");
      const floor = buyPrice(w.itemId);
      if (floor <= 0) badWare("vật phẩm không có giá");
      if (!Number.isInteger(w.price) || w.price < floor || w.price > LE_HOI_PRICE_MAX)
        badWare(`giá phải là số nguyên từ ${floor}`);
      if (!Number.isInteger(w.limit) || w.limit < 1 || w.limit > LE_HOI_LIMIT_MAX)
        badWare("hạn mức");
    }
  }
  return out;
}
