// Hàm so đồ dùng chung của menu kiểu mới (mục 151.5): "tốt hơn hẳn" = đủ cảnh giới + không chỉ số nào giảm + ít nhất một chỉ số tăng. Ghim từng cạnh của định nghĩa bằng món thử
// chèn vào `ITEM_BY_ID` (dọn sau mỗi ca), để số liệu đồ thật đổi cũng không làm đỏ.
import {
  EQUIP_SLOT_UNLOCK_REALM,
  ITEM_BY_ID,
  STAT_CAPS,
  TREASURES,
  type EquipSlot,
  type EquipStats,
  type ItemDef,
} from "@tien-gioi/shared";
import { afterEach, describe, expect, it } from "vitest";
import { equipmentOf } from "./equip-panel";
import { betterPicks, compareGear, isStrictlyBetter } from "./equip-better";

const KIM_DAN = EQUIP_SLOT_UNLOCK_REALM.treasure as number;

const injected: string[] = [];
function inject(
  id: string,
  slot: EquipSlot,
  stats: EquipStats,
  extra: { reqRealm?: number; reqTier?: number; treasure?: string } = {},
): string {
  ITEM_BY_ID[id] = {
    id,
    name: `Món ${id}`,
    type: "equip",
    stack: 1,
    color: 0x7fb6ff,
    rarity: 1,
    desc: "thử",
    equip: { slot, stats, reqRealm: extra.reqRealm ?? 0, reqTier: extra.reqTier ?? 0, ...extra },
  } as unknown as ItemDef;
  injected.push(id);
  return id;
}
afterEach(() => {
  for (const id of injected.splice(0)) delete ITEM_BY_ID[id];
});

describe("compareGear: các cạnh của 'tốt hơn hẳn'", () => {
  it("tăng một chỉ số, không giảm gì: better", () => {
    const a = inject("t_a", "weapon", { atk: 5 });
    const b = inject("t_b", "weapon", { atk: 9 });
    const c = compareGear(equipmentOf({ weapon: a }), b, 1, 0);
    expect(c.verdict).toBe("better");
    expect(c.up.map((x) => [x.key, x.d])).toEqual([["atk", 4]]);
    expect(c.down).toEqual([]);
  });

  it("ô đang trống: món có chỉ số là better; món không cộng gì là same (không có gì tăng)", () => {
    const a = inject("t_a", "robe", { hp: 20 });
    const z = inject("t_z", "robe", {});
    expect(compareGear(equipmentOf({}), a, 1, 0).verdict).toBe("better");
    expect(compareGear(equipmentOf({}), z, 1, 0).verdict).toBe("same");
  });

  it("được cái này mất cái kia: mixed, có CẢ up lẫn down, KHÔNG tự gợi ý", () => {
    const a = inject("t_a", "weapon", { atk: 5, speed: 10 });
    const b = inject("t_b", "weapon", { atk: 9, speed: 0 });
    const eq = equipmentOf({ weapon: a });
    const c = compareGear(eq, b, 1, 0);
    expect(c.verdict).toBe("mixed");
    expect(c.up.map((x) => x.key)).toEqual(["atk"]);
    expect(c.down.map((x) => x.key)).toEqual(["speed"]);
    expect(isStrictlyBetter(eq, b, 1, 0)).toBe(false);
  });

  it("chỉ giảm: worse; y hệt nhau hoặc chính món đang mặc: same", () => {
    const a = inject("t_a", "weapon", { atk: 9 });
    const b = inject("t_b", "weapon", { atk: 5 });
    const dup = inject("t_dup", "weapon", { atk: 9 });
    const eq = equipmentOf({ weapon: a });
    expect(compareGear(eq, b, 1, 0).verdict).toBe("worse");
    expect(compareGear(eq, dup, 1, 0).verdict).toBe("same");
    expect(compareGear(eq, a, 1, 0).verdict).toBe("same");
  });

  it("chưa đủ cảnh giới: locked kèm lời 'Cần ...', dù chỉ số vượt trội; đủ bậc thì better", () => {
    const a = inject("t_a", "weapon", { atk: 1 });
    const hi = inject("t_hi", "weapon", { atk: 99 }, { reqRealm: 1, reqTier: 2 });
    const eq = equipmentOf({ weapon: a });
    const lo = compareGear(eq, hi, 1, 1);
    expect(lo.verdict).toBe("locked");
    expect(lo.lockText).toMatch(/^Cần /);
    expect(isStrictlyBetter(eq, hi, 1, 1)).toBe(false);
    expect(compareGear(eq, hi, 1, 2).verdict).toBe("better");
    expect(compareGear(eq, hi, 2, 0).verdict).toBe("better"); // cảnh giới lớn hơn thì đủ bất kể bậc
  });

  it("ô chưa mở (pháp bảo trước Kim Đan): locked 'Mở ở ...', không bao giờ better", () => {
    const t = inject("t_tre", "treasure", { atk: 50 });
    const c = compareGear(equipmentOf({}), t, KIM_DAN - 1, 0);
    expect(c.verdict).toBe("locked");
    expect(c.lockText).toMatch(/^Mở ở /);
    expect(compareGear(equipmentOf({}), t, KIM_DAN, 0).verdict).toBe("better");
  });

  it("chỉ số phần trăm đã chạm trần STAT_CAPS: tăng thêm không đổi gì, không phải better", () => {
    const a = inject("t_a", "talisman", { crit: STAT_CAPS.crit });
    const b = inject("t_b", "talisman", { crit: STAT_CAPS.crit + 20 });
    const c = compareGear(equipmentOf({ talisman: a }), b, 1, 0);
    expect(c.verdict).toBe("same");
    expect(c.up).toEqual([]);
  });

  it("chỉ số tổng qua các ô: món ô khác không bị nhầm (so đúng ô của món)", () => {
    const w = inject("t_w", "weapon", { atk: 50 });
    const r = inject("t_r", "robe", { atk: 1 });
    // áo tăng công 1 so với áo trống, dù vũ khí đang mặc đã cộng 50
    expect(compareGear(equipmentOf({ weapon: w }), r, 1, 0).verdict).toBe("better");
  });

  it("id lạ / không phải trang bị / số hỏng: none, không ném lỗi", () => {
    const eq = equipmentOf({});
    for (const id of ["constructor", "__proto__", "", "khong_co", 7, null, undefined, {}])
      expect(compareGear(eq, id, 1, 0).verdict, String(id)).toBe("none");
    expect(compareGear(eq, "hoi_huyet_dan", 1, 0).verdict).toBe("none"); // đan dược
    const a = inject("t_a", "weapon", { atk: 5 });
    for (const bad of [Number.NaN, Infinity, -Infinity])
      expect(compareGear(eq, a, bad, 0).verdict, String(bad)).toBe("none");
    expect(compareGear(eq, a, 1, Number.NaN).verdict).toBe("none");
  });

  it("không đổi `eq` truyền vào", () => {
    const a = inject("t_a", "weapon", { atk: 5 });
    const b = inject("t_b", "weapon", { atk: 9 });
    const eq = equipmentOf({ weapon: a });
    const before = JSON.stringify(eq);
    compareGear(eq, b, 1, 0);
    betterPicks(eq, [b], 1, 0);
    expect(JSON.stringify(eq)).toBe(before);
  });
});

describe("compareGear: pháp bảo (nội tại bằng chữ, không có số để trừ)", () => {
  const [t0, t1] = TREASURES;

  it("ô trống rồi mặc pháp bảo có nội tại: better (gain), không mất gì", () => {
    const p = inject("t_p", "treasure", {}, { treasure: t0.id });
    const c = compareGear(equipmentOf({}), p, KIM_DAN, 0);
    expect(c.verdict).toBe("better");
    expect(c.treasure).toBe("gain");
  });

  it("cùng nội tại, chỉ số nhỉnh hơn: better; cùng nội tại, chỉ số kém: worse", () => {
    const a = inject("t_a", "treasure", { atk: 3 }, { treasure: t0.id });
    const hi = inject("t_hi", "treasure", { atk: 8 }, { treasure: t0.id });
    const lo = inject("t_lo", "treasure", { atk: 1 }, { treasure: t0.id });
    const eq = equipmentOf({ treasure: a });
    expect(compareGear(eq, hi, KIM_DAN, 0).verdict).toBe("better");
    expect(compareGear(eq, lo, KIM_DAN, 0).verdict).toBe("worse");
  });

  it("hai nội tại KHÁC nhau: mixed dù chỉ số cao hơn hẳn (không so được bằng số)", () => {
    const a = inject("t_a", "treasure", { atk: 1 }, { treasure: t0.id });
    const b = inject("t_b", "treasure", { atk: 99 }, { treasure: t1.id });
    const c = compareGear(equipmentOf({ treasure: a }), b, KIM_DAN, 0);
    expect(c.treasure).toBe("swap");
    expect(c.verdict).toBe("mixed");
  });

  it("hai nội tại khác nhau, chỉ số y hệt: vẫn mixed (được nội tại này, mất nội tại kia), không phải worse / same", () => {
    const a = inject("t_a", "treasure", { atk: 4 }, { treasure: t0.id });
    const b = inject("t_b", "treasure", { atk: 4 }, { treasure: t1.id });
    const c = compareGear(equipmentOf({ treasure: a }), b, KIM_DAN, 0);
    expect(c.up).toEqual([]);
    expect(c.down).toEqual([]);
    expect(c.verdict).toBe("mixed");
  });

  it("món mới mất nội tại của món cũ: không bao giờ better", () => {
    const a = inject("t_a", "treasure", { atk: 1 }, { treasure: t0.id });
    const b = inject("t_b", "treasure", { atk: 99 });
    const c = compareGear(equipmentOf({ treasure: a }), b, KIM_DAN, 0);
    expect(c.treasure).toBe("loss");
    expect(c.verdict).toBe("mixed"); // tăng công nhưng mất nội tại
  });
});

describe("betterPicks: nút 'Mặc N món tốt hơn'", () => {
  it("mỗi ô một món tốt hơn hẳn nhất; bỏ mixed / worse / locked / đan dược; đúng thứ tự ô", () => {
    const w0 = inject("t_w0", "weapon", { atk: 5 });
    const w1 = inject("t_w1", "weapon", { atk: 9 }); // tốt hơn w0
    const w2 = inject("t_w2", "weapon", { atk: 7 }); // cũng tốt hơn w0 nhưng kém w1
    const rMix = inject("t_rmix", "robe", { hp: 10, atk: -1 }); // mixed với áo trống (atk âm)
    const rOk = inject("t_rok", "robe", { hp: 10 });
    const bootsHi = inject("t_bhi", "boots", { speed: 9 }, { reqRealm: 5 }); // chưa đủ cảnh giới
    const eq = equipmentOf({ weapon: w0 });
    const bag = [w2, "hoi_huyet_dan", rMix, w1, rOk, bootsHi, "khong_co"];
    const picks = betterPicks(eq, bag, 1, 0);
    expect(picks.map((p) => [p.slot, p.itemId])).toEqual([
      ["weapon", w1],
      ["robe", rOk],
    ]);
  });

  it("kết quả theo thứ tự ô (lưới 3 x 2), không theo thứ tự trong túi", () => {
    const boots = inject("t_boots", "boots", { speed: 5 });
    const robe = inject("t_robe", "robe", { hp: 5 });
    const weapon = inject("t_weapon", "weapon", { atk: 5 });
    const picks = betterPicks(equipmentOf({}), [boots, robe, weapon], 1, 0);
    expect(picks.map((p) => p.slot)).toEqual(["weapon", "robe", "boots"]);
  });

  it("hai món cùng tốt hơn hẳn nhưng không hơn nhau: giữ món ĐẦU trong túi (ổn định)", () => {
    const a = inject("t_a", "weapon", { atk: 9 });
    const b = inject("t_b", "weapon", { speed: 9 });
    const eq = equipmentOf({});
    expect(betterPicks(eq, [a, b], 1, 0).map((p) => p.itemId)).toEqual([a]);
    expect(betterPicks(eq, [b, a], 1, 0).map((p) => p.itemId)).toEqual([b]);
  });

  it("túi rỗng / không có món hơn: mảng rỗng; nhận cả Set / generator", () => {
    const a = inject("t_a", "weapon", { atk: 9 });
    expect(betterPicks(equipmentOf({ weapon: a }), [a], 1, 0)).toEqual([]);
    expect(betterPicks(equipmentOf({}), [], 1, 0)).toEqual([]);
    expect(betterPicks(equipmentOf({}), new Set([a]), 1, 0)).toHaveLength(1);
  });
});
