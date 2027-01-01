import { afterEach, describe, expect, it } from "vitest";
import { SHOP_BY_NPC, type LeHoiShopDef, type TheCucMsg } from "@tien-gioi/shared";
import { resetTheCuc, setTheCuc, shopEntries, theCucNow } from "./the-cuc-state";
import { linhThuEggHidden } from "./linh-thu-ui";

const table: LeHoiShopDef[] = [
  {
    eventId: "hoi",
    npcId: "duoc_su",
    wares: [
      { itemId: "hoi_huyet_dan", price: 999, limit: 1 }, // đã bán thường
      { itemId: "dai_hoi_huyet_dan", price: 500, limit: 2 },
    ],
  },
];
const msg: TheCucMsg = {
  id: "hoi",
  loai: "le_hoi",
  title: "Hội",
  bao: "Hội tới.",
  mapId: "lac_ha",
  phase: "dang_dien",
  leftMs: 1000,
  quay: true,
};
// Trứng linh thú bị ẩn khi cờ LINH_THU tắt (live=false trong test) — `shopEntries` lọc ra, nên đếm số món THẬT sự hiện, không đếm thô `itemIds`.
const normal = SHOP_BY_NPC.duoc_su!.itemIds.filter((id) => !linhThuEggHidden(id)).length;

afterEach(resetTheCuc);

describe("trạng thái thế cục phía client", () => {
  it("quầy mở: thêm món lễ sau hàng thường, món trùng giữ giá thường", () => {
    setTheCuc(msg);
    const list = shopEntries("duoc_su", table);
    expect(list).toHaveLength(normal + 1);
    expect(list.at(-1)).toEqual({ itemId: "dai_hoi_huyet_dan", price: 500, limit: 2 });
    expect(list.filter((e) => e.itemId === "hoi_huyet_dan")).toHaveLength(1);
    expect(list.find((e) => e.itemId === "hoi_huyet_dan")!.price).not.toBe(999);
  });

  it("không có quầy (báo trước, thiếu cờ, đã tan, đổi phòng) thì chỉ hàng thường", () => {
    for (const m of [{ ...msg, phase: "bao_truoc" }, { ...msg, quay: undefined }, null, "x"]) {
      setTheCuc(m);
      expect(shopEntries("duoc_su", table)).toHaveLength(normal);
    }
    setTheCuc(msg);
    resetTheCuc();
    expect(theCucNow()).toBeNull();
    expect(shopEntries("truong_tran", table)).toEqual([]);
  });
});
