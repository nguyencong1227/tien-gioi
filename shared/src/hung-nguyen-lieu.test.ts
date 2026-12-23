// Nguyên liệu riêng của Hùng tộc ở U Hùng Lĩnh (#2526 lát Hùng-A3): Tuyết Hùng Bì / Hùng Đảm / Hùng Chưởng / Thái Nhạc Hùng Đởm và năm công thức rèn thay thế `*_hung` cho bộ IV Nguyên Anh.
// Phần "không thành đường tắt" kiểm ở `server/src/balance/ho-cop-duong-tat.test.ts`.
import { describe, expect, it } from "vitest";
import {
  DROP_TABLES,
  NGUYEN_ANH_HUNG_RECIPES,
  NGUYEN_ANH_RECIPES,
  ITEM_BY_ID,
  ITEM_VALUE,
  MONSTER_REALM,
  RECIPES,
} from "./index";

const HUNG_SOURCES: Record<string, readonly string[]> = {
  hung_bi: ["hung_au", "hung_non"],
  hung_dam: ["thiet_bi_hung", "ban_son_hung", "hung_u_lanh"],
  hung_chuong: ["kim_boi_hung", "thai_nhac_hung"],
  thai_nhac_dam: ["thai_nhac_hung"],
};
const HUNG = new Set(Object.keys(HUNG_SOURCES));
const HAN = new Set(["han_lang_mao", "phong_nha_vu", "tuong_cot", "doc_tuoc_nang"]);

type Inputs = { itemId: string; qty: number }[];
const giaTri = (inputs: Inputs) => inputs.reduce((a, i) => a + ITEM_VALUE[i.itemId]! * i.qty, 0);
const soMon = (inputs: Inputs) => inputs.reduce((a, i) => a + i.qty, 0);

describe("nguyên liệu riêng Hùng tộc (#2526 lát Hùng-A3)", () => {
  it("mỗi nguyên liệu Hùng CHỈ rơi từ loài Hùng bậc Nguyên Anh đã khai", () => {
    for (const [itemId, expected] of Object.entries(HUNG_SOURCES)) {
      expect(ITEM_BY_ID[itemId], itemId).toBeDefined();
      const got = Object.entries(DROP_TABLES)
        .filter(([, t]) => t.some((e) => e.itemId === itemId))
        .map(([m]) => m);
      expect(got.sort(), itemId).toEqual([...expected].sort());
      for (const m of got) expect(MONSTER_REALM[m], `${itemId} <- ${m}`).toBe(4);
    }
  });

  it("mỗi nguyên liệu Hùng có nơi dùng ở công thức `*_hung`; công thức khác không đòi nguyên liệu Hùng", () => {
    const used = new Set(NGUYEN_ANH_HUNG_RECIPES.flatMap((r) => r.inputs.map((i) => i.itemId)));
    for (const id of HUNG) expect(used.has(id), id).toBe(true);
    for (const r of RECIPES.filter((x) => !x.id.endsWith("_hung")))
      expect(
        r.inputs.filter((i) => HUNG.has(i.itemId)),
        r.id,
      ).toEqual([]);
  });

  it("mỗi công thức gốc bộ IV có đúng một bản `_hung`: cùng đầu ra / phí / NPC, không nhiều món hơn, không rẻ hơn, vẫn cần nguyên liệu Hàn Vân", () => {
    expect(NGUYEN_ANH_HUNG_RECIPES.map((r) => r.id)).toEqual(
      NGUYEN_ANH_RECIPES.map((r) => `${r.id}_hung`),
    );
    for (const base of NGUYEN_ANH_RECIPES) {
      const r = RECIPES.find((x) => x.id === `${base.id}_hung`)!;
      expect(r, `${base.id}_hung có trong RECIPES`).toBeDefined();
      expect(r.output, r.id).toEqual(base.output);
      expect(r.coin, r.id).toBe(base.coin);
      expect(r.npcId, r.id).toBe(base.npcId);
      expect(soMon(r.inputs), r.id).toBeLessThanOrEqual(soMon(base.inputs));
      expect(giaTri(r.inputs), r.id).toBeGreaterThanOrEqual(giaTri(base.inputs));
      expect(
        r.inputs.some((i) => HAN.has(i.itemId)),
        r.id,
      ).toBe(true);
    }
  });
});
