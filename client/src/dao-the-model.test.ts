// Mô hình của bảng Đạo thể kiểu mới (`dao-the-model.ts`). Đồ thử chèn vào `ITEM_BY_ID` (dọn sau mỗi ca) để số liệu đồ thật đổi cũng không làm đỏ.
import {
  EQUIP_SLOTS,
  EQUIP_SLOT_UNLOCK_REALM,
  ITEM_BY_ID,
  REALMS,
  equipBonus,
  statsFor,
  type EquipSlot,
  type EquipStats,
  type InvSlot,
  type ItemDef,
} from "@tien-gioi/shared";
import { afterEach, describe, expect, it } from "vitest";
import {
  bagPicks,
  lifeSections,
  slotCards,
  splitSides,
  statBars,
  wearAllLabel,
} from "./dao-the-model";
import { equipmentOf } from "./equip-panel";

const KIM_DAN = EQUIP_SLOT_UNLOCK_REALM.treasure as number;

const injected: string[] = [];
function inject(
  id: string,
  slot: EquipSlot,
  stats: EquipStats,
  extra: { reqRealm?: number; reqTier?: number } = {},
): string {
  ITEM_BY_ID[id] = {
    id,
    name: `Món ${id}`,
    type: "equip",
    stack: 1,
    color: 0x7fb6ff,
    rarity: 1,
    desc: "thử",
    equip: { slot, stats, reqRealm: extra.reqRealm ?? 0, reqTier: extra.reqTier ?? 0 },
  } as unknown as ItemDef;
  injected.push(id);
  return id;
}
afterEach(() => {
  for (const id of injected.splice(0)) delete ITEM_BY_ID[id];
});
const bag = (...ids: (string | null)[]): (InvSlot | null)[] =>
  ids.map((id) => (id ? { itemId: id, qty: 1 } : null));

describe("bagPicks: món tốt hơn hẳn + chỉ số ô túi để gửi `equip`", () => {
  it("trả đúng ô túi của món, mỗi ô trang bị tối đa một món, theo thứ tự ô", () => {
    const w1 = inject("t_w1", "weapon", { atk: 5 });
    const w2 = inject("t_w2", "weapon", { atk: 9 });
    const r1 = inject("t_r1", "robe", { hp: 30 });
    const eq = equipmentOf({ weapon: w1 });
    const picks = bagPicks(eq, bag(null, r1, "không_phải_đồ", w2), 1, 0);
    expect(picks.map((p) => [p.slot, p.itemId, p.index])).toEqual([
      ["weapon", w2, 3],
      ["robe", r1, 1],
    ]);
    expect(picks.every((p) => p.name.startsWith("Món t_"))).toBe(true);
  });

  it("hai bản cùng id: lấy ô ĐẦU TIÊN; túi rỗng / toàn ô trống: không có món nào", () => {
    const w = inject("t_w", "weapon", { atk: 5 });
    expect(bagPicks(equipmentOf({}), bag(null, w, w), 1, 0).map((p) => p.index)).toEqual([1]);
    expect(bagPicks(equipmentOf({}), [], 1, 0)).toEqual([]);
    expect(bagPicks(equipmentOf({}), bag(null, null), 1, 0)).toEqual([]);
  });

  it("KHÔNG gợi ý món chưa đủ cảnh giới, món được-mất, món ngang bằng", () => {
    const cao = inject("t_cao", "weapon", { atk: 50 }, { reqRealm: 3 });
    const a = inject("t_a", "weapon", { atk: 5, speed: 10 });
    const b = inject("t_b", "weapon", { atk: 9 }); // tăng atk nhưng mất speed
    const eq = equipmentOf({ weapon: a });
    expect(bagPicks(eq, bag(cao, b, a), 1, 0)).toEqual([]);
  });

  it("chỉ số ô túi của món khác KHÔNG đổi sau khi máy chủ đổi chỗ từng món (gửi lần lượt từng `index` là đúng)", () => {
    const w1 = inject("t_w1", "weapon", { atk: 5 });
    const w2 = inject("t_w2", "weapon", { atk: 9 });
    const r1 = inject("t_r1", "robe", { hp: 30 });
    const r2 = inject("t_r2", "robe", { hp: 60 });
    const inv = bag(r2, null, w2, r1);
    const eq = equipmentOf({ weapon: w1 });
    const picks = bagPicks(eq, inv, 1, 0);
    // mô phỏng `equip()` của máy chủ: `inv[i] = món cũ` rồi mặc món mới
    const after = [...inv];
    const worn = { ...eq };
    for (const p of picks) {
      expect(after[p.index]?.itemId).toBe(p.itemId); // chỉ số còn trỏ đúng món
      const old = worn[p.slot];
      after[p.index] = old ? { itemId: old, qty: 1 } : null;
      worn[p.slot] = p.itemId;
    }
    expect(worn.weapon).toBe(w2);
    expect(worn.robe).toBe(r2);
    expect(after[0]).toBeNull(); // r2 đã mặc, ô trống vì ô áo trước đó trống
    expect(after[2]?.itemId).toBe(w1); // món cũ về đúng ô túi
    expect(bagPicks(equipmentOf(worn), after, 1, 0)).toEqual([]); // mặc xong: hết món tốt hơn
  });
});

describe("slotCards: sáu ô kèm dấu tốt hơn", () => {
  it("sáu thẻ đúng thứ tự EQUIP_SLOTS; ô có món tốt hơn mang `better` và câu đọc có tên món", () => {
    const w2 = inject("t_w2", "weapon", { atk: 9 });
    const cards = slotCards(equipmentOf({}), bag(w2), KIM_DAN, 0);
    expect(cards.map((c) => c.slot)).toEqual([...EQUIP_SLOTS]);
    const weapon = cards.find((c) => c.slot === "weapon")!;
    expect(weapon.better?.itemId).toBe(w2);
    expect(weapon.aria).toContain("tốt hơn");
    expect(weapon.aria).toContain("Món t_w2");
    expect(cards.filter((c) => c.better).length).toBe(1);
  });

  it("ô CHƯA MỞ không bao giờ có `better` (món trong túi không mặc được ở ô đó)", () => {
    const t = inject("t_tb", "treasure", { atk: 5 });
    expect(EQUIP_SLOT_UNLOCK_REALM.treasure).toBeGreaterThan(1);
    const cards = slotCards(equipmentOf({}), bag(t), 1, 0);
    const card = cards.find((c) => c.slot === "treasure")!;
    expect(card.locked).toBe(true);
    expect(card.better).toBeNull();
    expect(card.aria).not.toContain("tốt hơn");
  });

  it("splitSides: ba + ba; lẻ thì bên trái nhiều hơn một", () => {
    expect(splitSides([1, 2, 3, 4, 5, 6])).toEqual({ left: [1, 2, 3], right: [4, 5, 6] });
    expect(splitSides([1, 2, 3, 4, 5])).toEqual({ left: [1, 2, 3], right: [4, 5] });
    expect(splitSides([])).toEqual({ left: [], right: [] });
  });
});

describe("statBars: bốn thanh chỉ số", () => {
  it("số khớp `statsFor` / `equipBonus`, thanh trong [0, 1], phần trang bị nằm trong thanh", () => {
    const w = inject("t_w", "weapon", { atk: 20, hp: 50 });
    const eq = equipmentOf({ weapon: w });
    const bars = statBars(2, 3, eq);
    const s = statsFor(2, 3, eq);
    const b = equipBonus(eq, 2);
    expect(bars.map((x) => x.key)).toEqual(["hp", "mp", "atk", "speed"]);
    expect(bars.map((x) => x.value)).toEqual([s.maxHp, s.maxMp, s.atk, s.speed]);
    expect(bars.map((x) => x.bonus)).toEqual([b.hp, b.mp, b.atk, b.speed]);
    for (const x of bars) {
      expect(x.fill).toBeGreaterThan(0);
      expect(x.fill).toBeLessThanOrEqual(1);
      expect(x.bonusFill).toBeGreaterThanOrEqual(0);
      expect(x.bonusFill).toBeLessThanOrEqual(x.fill);
      expect(x.aria).toContain(x.label);
    }
    expect(bars.find((x) => x.key === "atk")!.aria).toContain("trang bị cộng 20");
    expect(bars.find((x) => x.key === "mp")!.aria).not.toContain("trang bị");
  });

  it("tu lên thì thanh dài ra trong cùng một cảnh giới; mặc đồ thì phần trang bị hiện", () => {
    const eq = equipmentOf({});
    const lo = statBars(2, 1, eq).find((x) => x.key === "hp")!;
    const hi = statBars(2, 6, eq).find((x) => x.key === "hp")!;
    expect(hi.fill).toBeGreaterThan(lo.fill);
    expect(lo.bonusFill).toBe(0);
    const w = inject("t_w", "weapon", { hp: 80 });
    expect(
      statBars(2, 1, equipmentOf({ weapon: w })).find((x) => x.key === "hp")!.bonusFill,
    ).toBeGreaterThan(0);
  });

  it("cảnh giới cuối và số lạ: không vượt 1, không NaN", () => {
    const last = REALMS.length - 1;
    for (const x of statBars(last, 0, equipmentOf({}))) {
      expect(x.fill).toBeLessThanOrEqual(1);
      expect(Number.isFinite(x.fill)).toBe(true);
    }
    for (const x of statBars(1, 0, equipmentOf({ weapon: "không_tồn_tại" }))) {
      expect(Number.isFinite(x.fill)).toBe(true);
      expect(Number.isFinite(x.bonusFill)).toBe(true);
    }
  });
});

describe("wearAllLabel", () => {
  it("nhãn theo số món; 0 / số lạ thì không có nút", () => {
    expect(wearAllLabel(1)).toBe("Mặc 1 món tốt hơn");
    expect(wearAllLabel(4)).toBe("Mặc 4 món tốt hơn");
    expect(wearAllLabel(0)).toBeNull();
    expect(wearAllLabel(-1)).toBeNull();
    expect(wearAllLabel(1.5)).toBeNull();
    expect(wearAllLabel(Number.NaN)).toBeNull();
  });
});

describe("lifeSections: Thọ nguyên + Thần thức / Đạo tâm", () => {
  it("chưa có tin (cờ tắt): hai nhóm rỗng, bảng không chừa khung", () => {
    expect(lifeSections(null, null, 3)).toEqual({ life: [], thuc: [] });
  });

  it("có tin thọ nguyên: dòng tuổi + thọ tối đa + ghi chú; thọ không giới hạn (Luyện Hư trở lên) bỏ dòng tối đa", () => {
    const a = lifeSections({ age: 1234, max: 5000, stage: 0 }, null, 3);
    expect(a.life[0]).toMatch(/^Tuổi: /);
    expect(a.life[1]).toMatch(/^Thọ tối đa: /);
    expect(a.life).toHaveLength(3);
    expect(a.thuc).toEqual([]);
    const b = lifeSections({ age: 9, max: null, stage: 0 }, null, 6);
    expect(b.life.some((l) => l.startsWith("Thọ tối đa"))).toBe(false);
    expect(b.life).toHaveLength(2);
  });

  it("có tin Thần thức: dòng Thần thức, Đạo tâm và ghi chú; nhóm còn lại rỗng", () => {
    const t = lifeSections(null, { thanThuc: 10, daoTam: 5 }, 3);
    expect(t.life).toEqual([]);
    expect(t.thuc[0]).toMatch(/^Thần thức: /);
    expect(t.thuc[1]).toMatch(/^Đạo tâm: /);
    expect(t.thuc).toHaveLength(3);
  });
});
