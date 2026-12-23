// Nguyên liệu riêng của Hổ tộc ở Liệt Hổ Hoang (#2439 lát Hổ-A3, `docs/QUAI_YEU_TOC_DE_XUAT.md` mục 10.5): Hổ Bì / Hổ Nha / Hổ Cốt và ba công thức rèn thay thế `*_cop` cho bộ V Hóa Thần.
// Phần "không thành đường tắt" (thời gian gom) kiểm ở `server/src/balance/ho-cop-duong-tat.test.ts`.
import { describe, expect, it } from "vitest";
import {
  DROP_TABLES,
  HOA_THAN_COP_RECIPES,
  HOA_THAN_RECIPES,
  ITEM_BY_ID,
  ITEM_VALUE,
  MONSTER_REALM,
  RECIPES,
} from "./index";

const HO_SOURCES: Record<string, readonly string[]> = {
  ho_bi: ["ho_au", "bach_van_thieu_ho"],
  ho_nha: ["bach_van_thieu_ho", "ho_van"],
  ho_cot: ["ho_kim_cuong", "bach_van_manh_ho", "ho_liet_vuong", "bach_ngach_ho"],
};
const HO = new Set(Object.keys(HO_SOURCES));
const LANG = new Set(["bi_lang_hoang", "nanh_nguyet", "cot_lang_vuong", "hon_tinh_thien_lang"]);

type Inputs = { itemId: string; qty: number }[];
const giaTri = (inputs: Inputs) => inputs.reduce((a, i) => a + ITEM_VALUE[i.itemId]! * i.qty, 0);
const soMon = (inputs: Inputs) => inputs.reduce((a, i) => a + i.qty, 0);

describe("nguyên liệu riêng Hổ tộc (#2439 lát Hổ-A3)", () => {
  it("mỗi nguyên liệu Hổ CHỈ rơi từ loài Hổ bậc Hóa Thần đã khai", () => {
    for (const [itemId, expected] of Object.entries(HO_SOURCES)) {
      expect(ITEM_BY_ID[itemId], itemId).toBeDefined();
      const got = Object.entries(DROP_TABLES)
        .filter(([, t]) => t.some((e) => e.itemId === itemId))
        .map(([m]) => m);
      expect(got.sort(), itemId).toEqual([...expected].sort());
      for (const m of got) expect(MONSTER_REALM[m], `${itemId} <- ${m}`).toBe(5);
    }
  });

  it("mỗi nguyên liệu Hổ có nơi dùng ở công thức `*_cop`; công thức khác không đòi nguyên liệu Hổ", () => {
    const used = new Set(HOA_THAN_COP_RECIPES.flatMap((r) => r.inputs.map((i) => i.itemId)));
    for (const id of HO) expect(used.has(id), id).toBe(true);
    for (const r of RECIPES.filter((x) => !x.id.endsWith("_cop")))
      expect(
        r.inputs.filter((i) => HO.has(i.itemId)),
        r.id,
      ).toEqual([]);
  });

  it("mỗi công thức gốc bộ V có đúng một bản `_cop`: cùng đầu ra / phí / NPC, không nhiều món hơn, không rẻ hơn, vẫn cần nguyên liệu Lang Hoang", () => {
    expect(HOA_THAN_COP_RECIPES.map((r) => r.id)).toEqual(
      HOA_THAN_RECIPES.map((r) => `${r.id}_cop`),
    );
    for (const base of HOA_THAN_RECIPES) {
      const r = RECIPES.find((x) => x.id === `${base.id}_cop`)!;
      expect(r, `${base.id}_cop có trong RECIPES`).toBeDefined();
      expect(r.output, r.id).toEqual(base.output);
      expect(r.coin, r.id).toBe(base.coin);
      expect(r.npcId, r.id).toBe(base.npcId);
      expect(soMon(r.inputs), r.id).toBeLessThanOrEqual(soMon(base.inputs));
      expect(giaTri(r.inputs), r.id).toBeGreaterThanOrEqual(giaTri(base.inputs));
      expect(
        r.inputs.some((i) => LANG.has(i.itemId)),
        r.id,
      ).toBe(true);
    }
  });
});
