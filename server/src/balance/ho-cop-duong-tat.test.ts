// #2439 / #2472: công thức rèn thay thế `*_cop` (nguyên liệu Hổ) và `*_vien` (nguyên liệu Viên) KHÔNG được là đường tắt so với công thức gốc: thời gian gom nguyên liệu không ngắn hơn quá 10 %.
import { describe, expect, it } from "vitest";
import {
  DROP_TABLES,
  HOA_THAN_COP_RECIPES,
  HOA_THAN_RECIPES,
  HOA_THAN_VIEN_RECIPES,
  MONSTER_BY_ID,
  getMap,
  type RecipeDef,
} from "@tien-gioi/shared";
import { withHoaThan } from "./hoa-than-kinh-te";
import { huntRate } from "./simulate";

const HOA_THAN = 5;
const bai = ["lang_hoang", "liet_ho_hoang", "linh_vien_son"].flatMap((id) =>
  Object.keys(getMap(id)!.def.monsterCap ?? {}),
);

/** Giây săn trung bình cho MỘT món `itemId` ở loài cho nhanh nhất trong hai bãi (bậc `tier` Hóa Thần, đánh một mình). */
function giayMotMon(itemId: string, tier: number): number {
  let best = Infinity;
  for (const id of bai) {
    const d = DROP_TABLES[id]?.find((e) => e.itemId === itemId);
    const h = d && huntRate(MONSTER_BY_ID[id]!, HOA_THAN, tier);
    if (d && h) best = Math.min(best, h.secPerKill / ((d.chance * (d.min + d.max)) / 2));
  }
  return best;
}

const giayGom = (r: RecipeDef, tier: number) =>
  r.inputs.reduce((a, i) => a + i.qty * giayMotMon(i.itemId, tier), 0);

describe.each([
  ["_cop", HOA_THAN_COP_RECIPES],
  ["_vien", HOA_THAN_VIEN_RECIPES],
])("công thức `*%s` không phải đường tắt (#2439, #2472)", (hau, thayThe) => {
  it("thời gian gom bản thay thế >= 90 % bản gốc ở mọi bậc Hóa Thần săn được", () => {
    withHoaThan(() => {
      for (const tier of [0, 1, 2])
        for (const base of HOA_THAN_RECIPES) {
          const moi = thayThe.find((r) => r.id === `${base.id}${hau}`)!;
          const goc = giayGom(base, tier);
          expect(Number.isFinite(goc), base.id).toBe(true);
          expect(Number.isFinite(giayGom(moi, tier)), moi.id).toBe(true);
          expect(giayGom(moi, tier) / goc, `${moi.id} bậc ${tier}`).toBeGreaterThanOrEqual(0.9);
        }
    });
  });
});
