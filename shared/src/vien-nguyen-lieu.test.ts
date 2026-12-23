// Nguyên liệu riêng của Viên tộc ở Linh Viên Sơn (#2472 lát Viên-A3): Viên Mao / Viên Tâm Huyết / Xuyên Bích Giác và ba công thức rèn thay thế `*_vien` cho bộ V Hóa Thần.
// Phần "không thành đường tắt" kiểm ở `server/src/balance/ho-cop-duong-tat.test.ts`.
import { describe, expect, it } from "vitest";
import {
  DROP_TABLES,
  HOA_THAN_VIEN_RECIPES,
  HOA_THAN_RECIPES,
  ITEM_BY_ID,
  ITEM_VALUE,
  MONSTER_REALM,
  RECIPES,
} from "./index";

const VIEN_SOURCES: Record<string, readonly string[]> = {
  vien_mao: ["da_vien", "vien_con"],
  vien_tam_huyet: ["vien_linh", "thong_ty_vien"],
  xuyen_bich_giac: ["thong_ty_vien", "vien_tinh_anh"],
};
const VIEN = new Set(Object.keys(VIEN_SOURCES));
const LANG = new Set(["bi_lang_hoang", "nanh_nguyet", "cot_lang_vuong", "hon_tinh_thien_lang"]);

type Inputs = { itemId: string; qty: number }[];
const giaTri = (inputs: Inputs) => inputs.reduce((a, i) => a + ITEM_VALUE[i.itemId]! * i.qty, 0);
const soMon = (inputs: Inputs) => inputs.reduce((a, i) => a + i.qty, 0);

describe("nguyên liệu riêng Viên tộc (#2472 lát Viên-A3)", () => {
  it("mỗi nguyên liệu Viên CHỈ rơi từ loài Viên bậc Hóa Thần đã khai", () => {
    for (const [itemId, expected] of Object.entries(VIEN_SOURCES)) {
      expect(ITEM_BY_ID[itemId], itemId).toBeDefined();
      const got = Object.entries(DROP_TABLES)
        .filter(([, t]) => t.some((e) => e.itemId === itemId))
        .map(([m]) => m);
      expect(got.sort(), itemId).toEqual([...expected].sort());
      for (const m of got) expect(MONSTER_REALM[m], `${itemId} <- ${m}`).toBe(5);
    }
  });

  it("mỗi nguyên liệu Viên có nơi dùng ở công thức `*_vien`; công thức khác không đòi nguyên liệu Viên", () => {
    const used = new Set(HOA_THAN_VIEN_RECIPES.flatMap((r) => r.inputs.map((i) => i.itemId)));
    for (const id of VIEN) expect(used.has(id), id).toBe(true);
    for (const r of RECIPES.filter((x) => !x.id.endsWith("_vien")))
      expect(
        r.inputs.filter((i) => VIEN.has(i.itemId)),
        r.id,
      ).toEqual([]);
  });

  it("mỗi công thức gốc bộ V có đúng một bản `_vien`: cùng đầu ra / phí / NPC, không nhiều món hơn, không rẻ hơn, vẫn cần nguyên liệu Lang Hoang", () => {
    expect(HOA_THAN_VIEN_RECIPES.map((r) => r.id)).toEqual(
      HOA_THAN_RECIPES.map((r) => `${r.id}_vien`),
    );
    for (const base of HOA_THAN_RECIPES) {
      const r = RECIPES.find((x) => x.id === `${base.id}_vien`)!;
      expect(r, `${base.id}_vien có trong RECIPES`).toBeDefined();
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
