// Trần việc phụ theo cảnh giới (#2641): ca biên để trần có răng khi dữ liệu thật còn dư nhiều.
import { describe, expect, it } from "vitest";
import { expToNext } from "./realms";
import { QUEST_BY_ID, type QuestDef } from "./quests";
import { questExpCapSide, questSideCapViolations } from "./quest-caps";

const bar = (realm: number) => [0, 1, 2].reduce((a, t) => a + expToNext(realm, t), 0);
const side = (realm: number, exp: number): QuestDef => ({
  ...QUEST_BY_ID.mang_hoan,
  desc: "Việc phụ thử.",
  steps: [],
  minRealm: { realm, tier: 0 },
  rewards: { exp },
  daily: undefined,
});

describe("trần việc phụ theo cảnh giới", () => {
  it.each([
    [2, 0.08],
    [3, 0.08],
    [4, 0.05],
    [5, 0.06],
    [6, 0.05],
    [7, 0.05],
  ])("cảnh giới %i: trần %d, đúng trần thì qua, hơn 1 exp thì đỏ", (realm, cap) => {
    expect(questExpCapSide(realm)).toBe(cap);
    const max = Math.floor(cap * bar(realm));
    expect(questSideCapViolations([side(realm, max)])).toEqual([]);
    expect(questSideCapViolations([side(realm, max - 1), side(realm, 2)])).toHaveLength(1);
  });

  it("Luyện Khí tính đủ 9 tầng", () => {
    const all = Array.from({ length: 9 }, (_, t) => expToNext(1, t)).reduce((a, b) => a + b, 0);
    expect(questSideCapViolations([side(1, Math.floor(0.05 * all))])).toEqual([]);
    expect(questSideCapViolations([side(1, Math.floor(0.05 * all) + 1)])).toHaveLength(1);
  });

  it("dữ liệu thật sạch", () => {
    expect(questSideCapViolations()).toEqual([]);
  });
});
