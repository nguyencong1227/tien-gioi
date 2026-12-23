// #2439 / #2472 / #2526: công thức rèn thay thế `*_cop` (nguyên liệu Hổ) và `*_vien` (nguyên liệu Viên) KHÔNG được là đường tắt so với công thức gốc: thời gian gom nguyên liệu không ngắn hơn quá 10 %.
import { describe, expect, it } from "vitest";
import {
  DROP_TABLES,
  HOA_THAN_COP_RECIPES,
  HOA_THAN_RECIPES,
  HOA_THAN_VIEN_RECIPES,
  MONSTER_BY_ID,
  NGUYEN_ANH_HUNG_RECIPES,
  NGUYEN_ANH_RECIPES,
  getMap,
  type RecipeDef,
} from "@tien-gioi/shared";
import { withHoaThan } from "./hoa-than-kinh-te";
import { withNguyenAnh } from "./nguyen-anh-kinh-te";
import { huntRate } from "./simulate";

const HOA_THAN = 5;
const bai = ["lang_hoang", "liet_ho_hoang", "linh_vien_son"].flatMap((id) =>
  Object.keys(getMap(id)!.def.monsterCap ?? {}),
);

/** Giây săn trung bình cho MỘT món `itemId` ở loài cho nhanh nhất trong hai bãi (bậc `tier` Hóa Thần, đánh một mình). */
function giayMotMon(itemId: string, tier: number, khu = bai, bac = HOA_THAN): number {
  let best = Infinity;
  for (const id of khu) {
    const d = DROP_TABLES[id]?.find((e) => e.itemId === itemId);
    const h = d && huntRate(MONSTER_BY_ID[id]!, bac, tier);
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

// Hùng-A3 (#2526): bản thay thế bộ IV Nguyên Anh, đo trên bãi Hàn Vân + U Hùng Lĩnh
const HUNG_BAI = ["han_van", "u_hung_linh"].flatMap((id) =>
  Object.keys(getMap(id)!.def.monsterCap ?? {}),
);
const NGUYEN_ANH = 4;
// Thiên Hàn châu rơi từ trùm (săn đội), giống nhau ở bản gốc và bản thay thế nên không tính
const giayGomHung = (r: RecipeDef, tier: number) =>
  r.inputs
    .filter((i) => i.itemId !== "thien_han_chau")
    .reduce((a, i) => a + i.qty * giayMotMon(i.itemId, tier, HUNG_BAI, NGUYEN_ANH), 0);

describe("công thức `*_hung` không phải đường tắt (#2526)", () => {
  it("thời gian gom bản thay thế >= 90 % bản gốc ở mọi bậc Nguyên Anh săn được", () => {
    let doDuoc = 0; // số cặp đo được tỉ lệ thật, để ca không rỗng
    withNguyenAnh(() => {
      for (const tier of [0, 1, 2])
        for (const base of NGUYEN_ANH_RECIPES) {
          const moi = NGUYEN_ANH_HUNG_RECIPES.find((r) => r.id === `${base.id}_hung`)!;
          const goc = giayGomHung(base, tier);
          const gom = giayGomHung(moi, tier);
          // Nguyên liệu từ quái chưa săn solo được (vd Độc Tước) cho thời gian vô hạn: bản thay thế cũng không được mở đường solo
          if (!Number.isFinite(goc))
            expect(Number.isFinite(gom), `${moi.id} bậc ${tier}: bản gốc chưa gom được`).toBe(
              false,
            );
          else {
            doDuoc++;
            expect(gom / goc, `${moi.id} bậc ${tier}`).toBeGreaterThanOrEqual(0.9);
          }
        }
    });
    expect(doDuoc).toBeGreaterThanOrEqual(8);
  });
});
