import { describe, expect, it } from "vitest";
import { LINH_DUOC, checkLinhDuocNoProfit } from "./dong-phu-data";
import { linhDuocViolations } from "./dong-phu";
import { sellPrice } from "./currency";
import { ITEMS, DROP_TABLES } from "./items";
import { RECIPES } from "./recipes";

// Bốn thảo dược, ĐÚNG THỨ TỰ khớp hình động phủ Dev N vẽ (LOAI 0..3): nấm chi đỏ / sâm / lan băng / cúc vàng.
const HERB_IDS = ["nam_chi_do", "sam", "lan_bang", "cuc_vang"] as const;

// Mọi công thức luyện đan ở Lò đan (`lao_dan`).
const LAO_DAN_RECIPES = RECIPES.filter((r) => r.npcId === "lao_dan");

// Đồ rơi từ BẤT KỲ quái nào — khẳng định thảo dược KHÔNG lấy từ rơi (trồng trong luống, không săn).
const ANY_DROP_ITEMS = new Set<string>();
for (const entries of Object.values(DROP_TABLES))
  for (const e of entries) ANY_DROP_ITEMS.add(e.itemId);

describe("bảng linh dược Động phủ (#3560)", () => {
  it("đúng 4 loại, đúng thứ tự hình N (LOAI 0..3), đủ khung, không trùng id, vật phẩm đều có thật", () => {
    expect(LINH_DUOC.length, `phải đúng 4 loại (hình N chỉ đủ 4 dáng)`).toBe(4);
    LINH_DUOC.forEach((h, i) =>
      expect(h.itemId, `${h.id}: thứ tự phải khớp LOAI ${i}`).toBe(HERB_IDS[i]),
    );
    expect(
      linhDuocViolations(
        LINH_DUOC,
        ITEMS.map((i) => i.id),
      ),
    ).toEqual([]);
  });

  it("KHÔNG bán được cho NPC: sellPrice === 0 (không sinh Linh thạch); gieo rồi bán lại không lời", () => {
    for (const h of LINH_DUOC) expect(sellPrice(h.itemId), `${h.id}: bán được?`).toBe(0);
    // Bất biến giữ lại (với sellPrice 0 -> seedCost >= 0 luôn đúng): chốt chặn phòng ai cho thảo dược giá bán > 0.
    expect(checkLinhDuocNoProfit(LINH_DUOC)).toEqual([]);
  });

  it("mỗi loại là nguyên liệu của >= 1 công thức Lò đan ra đan đã có; KHÔNG rơi từ quái nào", () => {
    for (const h of LINH_DUOC) {
      // Không lấy từ đồ rơi (trồng trong luống).
      expect(ANY_DROP_ITEMS.has(h.itemId), `${h.id} -> ${h.itemId} không được rơi từ quái`).toBe(
        false,
      );
      // Là nguyên liệu của >= 1 công thức Lò đan.
      const recs = LAO_DAN_RECIPES.filter((r) => r.inputs.some((i) => i.itemId === h.itemId));
      expect(
        recs.length,
        `${h.id}: phải là nguyên liệu của >= 1 công thức Lò đan`,
      ).toBeGreaterThanOrEqual(1);
      for (const r of recs) {
        // Đầu ra là đan (consumable) ĐÃ CÓ.
        const out = ITEMS.find((it) => it.id === r.output.itemId);
        expect(out?.type, `${r.id}: đầu ra phải là đan consumable`).toBe("consumable");
        // Luyện rồi bán KHÔNG lời: phí coin >= giá bán thành phẩm (thảo dược sellPrice 0).
        expect(
          r.coin ?? 0,
          `${r.id}: coin >= sellPrice(${r.output.itemId})=${sellPrice(r.output.itemId)}`,
        ).toBeGreaterThanOrEqual(sellPrice(r.output.itemId));
      }
    }
  });
});
