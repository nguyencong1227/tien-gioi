// Khoá món trong túi (#3880): món đã khoá không vứt / bán / đổi / nộp nhiệm vụ / làm nguyên liệu / cất kho được; dùng vẫn được.
import { describe, expect, it } from "vitest";
import {
  ITEMS,
  MAX_LOCKED_ITEMS,
  NPC_BY_ID,
  QUEST_BY_ID,
  RECIPES,
  TRADE_BY_ID,
  TRAN_PHAP,
  type Inventory,
} from "@tien-gioi/shared";
import { addPlayer, makeWorld } from "./test-helpers";
import { giveItem, setItemLock, useItem } from "./inventory";
import { dropItem } from "./loot";
import { sell } from "./shop";
import { craft, trade, turnInQuest } from "./npc";

const PILL = "hoi_huyet_dan";
const count = (c: { inv: Inventory }, id: string) =>
  c.inv.reduce((n, s) => n + (s?.itemId === id ? s.qty : 0), 0);

function at(npcId: string) {
  const t = makeWorld();
  const { p, c } = addPlayer(t.w, "a", 9, 1);
  p.x = NPC_BY_ID[npcId]!.x + 10;
  p.y = NPC_BY_ID[npcId]!.y;
  c.coin = 1_000_000;
  const lock = (id: string, on = true) => setItemLock(t.w, "a", id, on);
  const toast = () => t.toasts.at(-1)?.msg.text ?? "";
  return { ...t, p, c, lock, toast };
}

describe("khoá món trong túi", () => {
  it("khoá / mở khoá, trả cả danh sách trong tin túi; bỏ id lạ và kiểu sai", () => {
    const { w, c, invs } = at("duoc_su");
    setItemLock(w, "a", PILL, true);
    setItemLock(w, "a", PILL, true);
    expect(invs.at(-1)!.msg.locked).toEqual([PILL]);
    for (const [id, on] of [
      ["constructor", true],
      ["khong_co", true],
      [PILL, "false"],
      [5, true],
    ])
      setItemLock(w, "a", id, on);
    expect(c.locked).toEqual([PILL]);
    setItemLock(w, "a", PILL, false);
    expect(c.locked).toEqual([]);
    expect(invs.at(-1)!.msg.locked).toEqual([]);
  });

  it("không quá trần số loại", () => {
    const { w, c } = at("duoc_su");
    for (const d of ITEMS.slice(0, MAX_LOCKED_ITEMS + 5)) setItemLock(w, "a", d.id, true);
    expect(c.locked).toHaveLength(MAX_LOCKED_ITEMS);
  });

  it("vứt và bán bị từ chối, mở khoá thì được", () => {
    const { w, c, lock, toast } = at("duoc_su");
    giveItem(w, "a", PILL, 3);
    lock(PILL);
    dropItem(w, "a", 0, 1);
    sell(w, "a", "duoc_su", 0, 1);
    expect(count(c, PILL)).toBe(3);
    expect(w.state.loot.size).toBe(0);
    expect(c.coin).toBe(1_000_000);
    expect(toast()).toContain("đang khoá");
    lock(PILL, false);
    dropItem(w, "a", 0, 1);
    sell(w, "a", "duoc_su", 0, 1);
    expect(count(c, PILL)).toBe(1);
  });

  it("dùng đan đã khoá vẫn được", () => {
    const { w, p, c, lock } = at("duoc_su");
    giveItem(w, "a", PILL, 1);
    lock(PILL);
    p.hp = 1;
    useItem(w, "a", 0);
    expect(count(c, PILL)).toBe(0);
  });

  it("đổi đồ: nguyên liệu khoá thì không đổi", () => {
    const t = Object.values(TRADE_BY_ID)[0]!;
    const { w, c, lock, toast } = at(t.npcId);
    for (const g of t.give) giveItem(w, "a", g.itemId, g.qty);
    const before = JSON.stringify(c.inv);
    lock(t.give[0]!.itemId);
    trade(w, "a", t.id);
    expect(JSON.stringify(c.inv)).toBe(before);
    expect(toast()).toContain("đang khoá");
    lock(t.give[0]!.itemId, false);
    trade(w, "a", t.id);
    expect(count(c, t.get.itemId)).toBeGreaterThan(0);
  });

  it("chế đồ: nguyên liệu khoá thì không mất nguyên liệu, không mất phí", () => {
    const rc = RECIPES.find((r) => !TRAN_PHAP.some((x) => x.itemId === r.output.itemId))!;
    const { w, c, lock, toast } = at(rc.npcId);
    for (const g of rc.inputs) giveItem(w, "a", g.itemId, g.qty);
    const before = JSON.stringify([c.inv, c.coin]);
    lock(rc.inputs[0]!.itemId);
    craft(w, "a", rc.id);
    expect(JSON.stringify([c.inv, c.coin])).toBe(before);
    expect(toast()).toContain("đang khoá");
    lock(rc.inputs[0]!.itemId, false);
    craft(w, "a", rc.id);
    expect(count(c, rc.output.itemId)).toBeGreaterThan(0);
  });

  it("trả nhiệm vụ nộp đồ: món khoá thì nhiệm vụ và đồ còn nguyên", () => {
    const q = Object.values(QUEST_BY_ID).find((d) => d.steps.every((s) => s.kind === "collect"))!;
    const { w, c, lock, toast } = at(q.giver);
    const need = q.steps.flatMap((s) => (s.kind === "collect" ? [s] : []));
    for (const s of need) giveItem(w, "a", s.itemId, s.count);
    c.quests.active.push({ id: q.id, progress: need.map((s) => s.count) });
    lock(need[0]!.itemId);
    turnInQuest(w, "a", q.id);
    expect(c.quests.active).toHaveLength(1);
    expect(count(c, need[0]!.itemId)).toBe(need[0]!.count);
    expect(toast()).toContain("đang khoá");
    lock(need[0]!.itemId, false);
    turnInQuest(w, "a", q.id);
    expect(c.quests.active).toHaveLength(0);
  });
});
