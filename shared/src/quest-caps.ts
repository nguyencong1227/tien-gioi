// Trần thưởng tu vi VIỆC PHỤ mỗi cảnh giới (mục 94.3, #2641): tổng exp một lần của mọi việc phụ (không `daily`) <= tỉ lệ này của tổng thanh cảnh giới.
import { expToNext, REALMS } from "./realms";
import { QUESTS, type QuestDef } from "./quests";

/** Trần chung (mục 90). */
export const QUEST_EXP_CAP_SIDE_DEFAULT = 0.05;
/** Cảnh giới được nới riêng: 2 Trúc Cơ, 3 Kim Đan, 5 Hóa Thần. */
export const QUEST_EXP_CAP_SIDE_BY_REALM: Readonly<Record<number, number>> = {
  2: 0.08,
  3: 0.08,
  5: 0.06,
};

export function questExpCapSide(realm: number): number {
  return QUEST_EXP_CAP_SIDE_BY_REALM[realm] ?? QUEST_EXP_CAP_SIDE_DEFAULT;
}

/** Cảnh giới của nhiệm vụ: bước `reachRealm` cuối, không có thì `minRealm`. */
function realmOf(q: QuestDef): number {
  const reach = [...q.steps].reverse().find((s) => s.kind === "reachRealm");
  return reach?.kind === "reachRealm" ? reach.realm : (q.minRealm?.realm ?? 1);
}

/** Cảnh giới có tổng exp việc phụ vượt trần (rỗng = sạch). */
export function questSideCapViolations(quests: readonly QuestDef[] = QUESTS): string[] {
  const sums = new Map<number, number>();
  for (const q of quests) {
    if (q.daily || !q.rewards.exp || !q.desc.startsWith("Việc phụ")) continue;
    sums.set(realmOf(q), (sums.get(realmOf(q)) ?? 0) + q.rewards.exp);
  }
  const out: string[] = [];
  for (const [realm, sum] of sums) {
    const tiers = REALMS[realm]?.tiers.length ?? 0;
    let bar = 0;
    for (let t = 0; t < tiers; t++) bar += expToNext(realm, t);
    if (!(sum <= questExpCapSide(realm) * bar))
      out.push(`cảnh giới ${realm}: việc phụ ${sum}/${bar} vượt trần ${questExpCapSide(realm)}`);
  }
  return out;
}
