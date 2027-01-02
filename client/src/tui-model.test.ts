// Mô hình của bảng Túi đồ kiểu mới (`tui-model.ts`). Đồ thử chèn vào `ITEM_BY_ID` (dọn sau mỗi ca) để số liệu đồ thật đổi cũng không làm đỏ.
import {
  ITEM_BY_ID,
  type EquipSlot,
  type EquipStats,
  type InvSlot,
  type ItemDef,
  type ItemType,
} from "@tien-gioi/shared";
import { afterEach, describe, expect, it } from "vitest";
import { equipmentOf } from "./equip-panel";
import {
  betterSlots,
  effectiveFilter,
  fallbackSelection,
  filterCounts,
  lockUi,
  slotAria,
  stripSlotAria,
  tuiView,
  TUI_FILTERS,
  TUI_SORTS,
} from "./tui-model";

const injected: string[] = [];
function item(
  id: string,
  type: ItemType,
  rarity: 0 | 1 | 2 | 3 | 4 = 0,
  equip?: { slot: EquipSlot; stats: EquipStats; reqRealm?: number },
): string {
  ITEM_BY_ID[id] = {
    id,
    name: `Món ${id}`,
    type,
    stack: type === "equip" ? 1 : 99,
    color: 0x7fb6ff,
    rarity,
    desc: "thử",
    ...(equip
      ? {
          equip: {
            slot: equip.slot,
            stats: equip.stats,
            reqRealm: equip.reqRealm ?? 0,
            reqTier: 0,
          },
        }
      : {}),
  } as unknown as ItemDef;
  injected.push(id);
  return id;
}
afterEach(() => {
  for (const id of injected.splice(0)) delete ITEM_BY_ID[id];
});
const bag = (...ids: (string | null)[]): (InvSlot | null)[] =>
  ids.map((id) => (id ? { itemId: id, qty: 1 } : null));
const none = new Set<number>();

describe("betterSlots: ô có món tốt hơn hẳn", () => {
  it("mọi món tốt hơn đều có dấu (không chỉ món tốt nhất mỗi ô trang bị); món kém / ngang / được-mất / chưa đủ cảnh giới thì không", () => {
    const w0 = item("t_w0", "equip", 0, { slot: "weapon", stats: { atk: 5, speed: 10 } });
    const w1 = item("t_w1", "equip", 1, { slot: "weapon", stats: { atk: 9, speed: 10 } }); // tốt hơn hẳn
    const w2 = item("t_w2", "equip", 1, { slot: "weapon", stats: { atk: 20, speed: 10 } }); // cũng tốt hơn hẳn
    const w3 = item("t_w3", "equip", 1, { slot: "weapon", stats: { atk: 9 } }); // mất tốc độ: được-mất
    const w4 = item("t_w4", "equip", 1, { slot: "weapon", stats: { atk: 99 } }); // tăng mạnh nhưng mất tốc độ
    const cao = item("t_cao", "equip", 3, {
      slot: "weapon",
      stats: { atk: 500, speed: 10 },
      reqRealm: 5,
    });
    const dan = item("t_dan", "consumable");
    const eq = equipmentOf({ weapon: w0 });
    const inv = bag(w1, dan, w2, w3, w4, cao, w0, null);
    expect([...betterSlots(eq, inv, 1, 0)]).toEqual([0, 2]);
  });

  it("túi rỗng / đồ lạ / ô trống: không có ô nào", () => {
    expect(betterSlots(equipmentOf({}), [], 1, 0).size).toBe(0);
    expect(betterSlots(equipmentOf({}), bag(null, "không_tồn_tại"), 1, 0).size).toBe(0);
  });
});

describe("filterCounts", () => {
  it("đếm theo loại, bỏ ô trống và đồ lạ; 'Tất cả' = số món thật; 'Tốt hơn' = số ô có dấu", () => {
    const a = item("t_a", "equip", 0, { slot: "robe", stats: { hp: 5 } });
    const b = item("t_b", "consumable");
    const c = item("t_c", "consumable");
    const d = item("t_d", "book");
    const e = item("t_e", "material");
    const c1 = filterCounts(bag(a, b, null, c, d, e, "lạ"), new Set([0]));
    expect(c1).toEqual({ all: 5, better: 1, equip: 1, consumable: 2, book: 1, material: 1 });
  });
});

describe("tuiView: lọc + sắp xếp XEM (ô thật không đổi)", () => {
  const set = () => {
    const a = item("t_a", "material", 0);
    const b = item("t_b", "equip", 3, { slot: "robe", stats: { hp: 5 } });
    const c = item("t_c", "consumable", 1);
    const d = item("t_d", "book", 3);
    const e = item("t_e", "equip", 0, { slot: "boots", stats: { speed: 1 } });
    return bag(a, null, b, c, d, null, e);
  };

  it("'Theo ô' + 'Tất cả': thứ tự máy chủ nguyên vẹn, kể cả ô trống xen giữa, không ô nào ẩn", () => {
    const v = tuiView(set(), "all", "slot", none);
    expect(v.order).toEqual([0, 1, 2, 3, 4, 5, 6]);
    expect(v.visible.size).toBe(7);
  });

  it("lọc theo loại: chỉ ô đúng loại hiện, ô trống và loại khác ẩn và xuống cuối; thứ tự ô giữ nguyên", () => {
    const v = tuiView(set(), "equip", "slot", none);
    expect([...v.visible]).toEqual([2, 6]);
    expect(v.order).toEqual([2, 6, 0, 1, 3, 4, 5]);
  });

  it("lọc 'Tốt hơn': chỉ ô có dấu", () => {
    const v = tuiView(set(), "better", "slot", new Set([6]));
    expect([...v.visible]).toEqual([6]);
    expect(v.order[0]).toBe(6);
  });

  it("'Theo phẩm': phẩm cao trước, cùng phẩm theo ô, ô trống cuối", () => {
    const v = tuiView(set(), "all", "rarity", none);
    expect(v.order).toEqual([2, 4, 3, 0, 6, 1, 5]);
  });

  it("'Theo loại': trang bị, đan dược, kinh quyển, nguyên liệu; trong loại phẩm cao trước; ô trống cuối", () => {
    const v = tuiView(set(), "all", "type", none);
    expect(v.order).toEqual([2, 6, 3, 4, 0, 1, 5]);
  });

  it("kết quả luôn là hoán vị của mọi ô (không mất, không lặp ô nào) với mọi tổ hợp lọc / sắp xếp", () => {
    const inv = set();
    for (const f of TUI_FILTERS)
      for (const s of TUI_SORTS) {
        const v = tuiView(inv, f.id, s.id, new Set([2, 6]));
        expect([...v.order].sort((x, y) => x - y)).toEqual([0, 1, 2, 3, 4, 5, 6]);
        // ô hiện luôn đứng trước ô ẩn
        const firstHidden = v.order.findIndex((i) => !v.visible.has(i));
        if (firstHidden >= 0)
          expect(v.order.slice(firstHidden).every((i) => !v.visible.has(i))).toBe(true);
      }
  });

  it("không sửa túi đầu vào", () => {
    const inv = set();
    const copy = JSON.stringify(inv);
    tuiView(inv, "equip", "rarity", none);
    expect(JSON.stringify(inv)).toBe(copy);
  });
});

describe("effectiveFilter", () => {
  it("bộ lọc hết món thì về 'Tất cả' (không kẹt ở danh sách trống); còn món thì giữ", () => {
    const base = { all: 3, better: 0, equip: 1, consumable: 0, book: 2, material: 0 };
    expect(effectiveFilter("better", base)).toBe("all");
    expect(effectiveFilter("consumable", base)).toBe("all");
    expect(effectiveFilter("book", base)).toBe("book");
    expect(effectiveFilter("all", { ...base, all: 0 })).toBe("all");
  });
});

describe("fallbackSelection: ô đang chọn bị bộ lọc ẩn", () => {
  const inv = () => {
    const a = item("t_a", "consumable");
    const b = item("t_b", "equip", 2, { slot: "robe", stats: { hp: 5 } });
    const c = item("t_c", "equip", 1, { slot: "boots", stats: { speed: 1 } });
    return bag(a, null, b, c);
  };

  it("ô đang chọn còn hiện thì giữ nguyên (null)", () => {
    const i = inv();
    expect(fallbackSelection(tuiView(i, "all", "slot", none), i, 0)).toBeNull();
    expect(fallbackSelection(tuiView(i, "equip", "slot", none), i, 2)).toBeNull();
  });

  it("ô đang chọn bị ẩn thì chuyển tới ô hiện ĐẦU TIÊN có món theo thứ tự XEM (sau sắp xếp)", () => {
    const i = inv();
    expect(fallbackSelection(tuiView(i, "equip", "slot", none), i, 0)).toBe(2);
    expect(fallbackSelection(tuiView(i, "equip", "rarity", none), i, 0)).toBe(2); // phẩm 2 trước phẩm 1
    expect(fallbackSelection(tuiView(i, "equip", "rarity", none), i, 1)).toBe(2); // ô trống đang chọn cũng bị ẩn
  });

  it("thứ tự XEM quyết định, không phải số ô: phẩm cao ở ô sau vẫn được chọn trước khi sắp xếp theo phẩm", () => {
    const a = item("t_a", "consumable");
    const b = item("t_b", "equip", 0, { slot: "robe", stats: { hp: 5 } });
    const c = item("t_c", "equip", 3, { slot: "boots", stats: { speed: 1 } });
    const i = bag(a, null, b, c);
    expect(tuiView(i, "equip", "rarity", none).order.slice(0, 2)).toEqual([3, 2]);
    expect(fallbackSelection(tuiView(i, "equip", "rarity", none), i, 0)).toBe(3);
    expect(fallbackSelection(tuiView(i, "equip", "slot", none), i, 0)).toBe(2);
  });

  it("không còn ô nào hiện có món: null (không có chỗ để chuyển tới)", () => {
    const i = bag(null, null);
    expect(fallbackSelection(tuiView(i, "equip", "slot", none), i, 0)).toBeNull();
  });
});

describe("khoá món: lockUi, slotAria", () => {
  const a = () => item("t_a", "consumable");

  it("ô trống / món lạ: nút mờ, không có loại món", () => {
    for (const slot of [null, undefined, { itemId: "không_tồn_tại", qty: 1 }]) {
      const u = lockUi(new Set(), slot);
      expect(u).toMatchObject({ itemId: null, locked: false, disabled: true, dropNote: "" });
    }
  });

  it("chưa khoá: nút 'Khoá', câu đọc nói khoá theo LOẠI và vẫn dùng / mặc được; đã khoá: 'Mở khoá' + lý do mờ Vứt", () => {
    const id = a();
    const off = lockUi(new Set(), { itemId: id, qty: 3 });
    expect(off).toMatchObject({
      itemId: id,
      locked: false,
      label: "Khoá",
      disabled: false,
      dropNote: "",
    });
    expect(off.aria).toContain("mọi ô cùng loại");
    expect(off.aria).toContain("vẫn dùng và mặc được");
    const on = lockUi(new Set([id, "khác"]), { itemId: id, qty: 1 });
    expect(on).toMatchObject({ locked: true, label: "Mở khoá", disabled: false });
    expect(on.dropNote).toBe("Món t_a đang khoá: mở khoá trước khi vứt.");
    expect(on.aria).toContain("Mở khoá Món t_a");
  });

  it("khoá của LOẠI khác không làm món này khoá", () => {
    const id = a();
    expect(lockUi(new Set(["loại_khác"]), { itemId: id, qty: 1 }).locked).toBe(false);
  });

  it("nhãn đọc: gốc + tốt hơn + đã khoá; gắn lại nhiều lần không nhân đuôi; bỏ dấu thì về gốc", () => {
    expect(slotAria("Kiếm", true, true)).toBe("Kiếm, tốt hơn món đang mặc, đã khoá");
    expect(slotAria("Kiếm", false, true)).toBe("Kiếm, đã khoá");
    expect(slotAria("Kiếm", false, false)).toBe("Kiếm");
    const once = slotAria("Kiếm", true, true);
    expect(slotAria(once, true, true)).toBe(once);
    expect(slotAria(once, false, false)).toBe("Kiếm");
    expect(stripSlotAria("Kiếm, đã khoá, tốt hơn món đang mặc")).toBe("Kiếm");
  });
});
