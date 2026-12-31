import { afterEach, describe, expect, it } from "vitest";
import {
  DROP_TABLES,
  ITEM_VALUE,
  LINH_THU,
  NPC_BY_ID,
  SHOP_BY_NPC,
  countItem,
} from "@tien-gioi/shared";
import { dropLoot } from "./loot";
import { buy } from "./shop";
import { addMonster, addPlayer, makeWorld } from "./test-helpers";

const EGG = LINH_THU[0]!.eggItemId;
const NPC = "duoc_su";
const KIND = Object.keys(DROP_TABLES)[0]!;

// Chưa có nguồn trứng trong dữ liệu: nhét tạm vào bảng rơi / cửa hàng rồi gỡ.
const drops = [...DROP_TABLES[KIND]!];
const shop = [...SHOP_BY_NPC[NPC]!.itemIds];
const value = ITEM_VALUE[EGG]!;
afterEach(() => {
  ITEM_VALUE[EGG] = value;
  DROP_TABLES[KIND] = drops;
  SHOP_BY_NPC[NPC]!.itemIds.splice(0, Infinity, ...shop);
});

function setup(on: boolean) {
  const t = makeWorld();
  const { p, c } = addPlayer(t.w, "a");
  if (on) t.w.linhThu = { kinds: LINH_THU, now: Date.now, pickupAt: 0 };
  return { ...t, p, c };
}

describe("cờ LINH_THU tắt thì không phát trứng", () => {
  it.each([false, true])("rơi từ quái (cờ bật = %s): món khác vẫn rơi", (on) => {
    DROP_TABLES[KIND] = [
      { itemId: EGG, chance: 1, min: 1, max: 1 },
      { itemId: "hoi_huyet_dan", chance: 1, min: 1, max: 1 },
    ];
    const { w } = setup(on);
    const { mc } = addMonster(w, KIND, 100, 100);
    mc.damageBy.set("a", 1);
    dropLoot(w, mc, 100, 100);
    const got = [...w.state.loot.values()].map((l) => l.itemId).sort();
    expect(got).toEqual((on ? [EGG, "hoi_huyet_dan"] : ["hoi_huyet_dan"]).sort());
  });

  it.each([false, true])("mua ở cửa hàng (cờ bật = %s)", (on) => {
    SHOP_BY_NPC[NPC]!.itemIds.push(EGG);
    const { w, p, c } = setup(on);
    p.x = NPC_BY_ID[NPC]!.x + 10;
    p.y = NPC_BY_ID[NPC]!.y;
    c.coin = 100_000;
    ITEM_VALUE[EGG] = 100; // giá 0 thì không mua được, phép thử vô nghĩa
    buy(w, "a", NPC, EGG, 1);
    expect(countItem(c.inv, EGG)).toBe(on ? 1 : 0);
    expect(c.coin < 100_000).toBe(on);
  });
});
