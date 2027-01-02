// `recipeKeepOf` (mức nguyên liệu giữ lại cho "Bán đồ thừa", #3883) + canh mã: chunk `menu-moi-dao-the` KHÔNG được tự import `RECIPES`.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { RECIPES } from "@tien-gioi/shared";
import { recipeKeepOf } from "./recipe-keep";

describe("recipeKeepOf", () => {
  it("lấy số NHIỀU NHẤT một lần rèn cần, qua mọi công thức; id lạ = 0", () => {
    const keep = recipeKeepOf([
      {
        inputs: [
          { itemId: "a", qty: 3 },
          { itemId: "b", qty: 1 },
        ],
      },
      { inputs: [{ itemId: "a", qty: 7 }] },
      { inputs: [] },
    ]);
    expect(keep("a")).toBe(7);
    expect(keep("b")).toBe(1);
    expect(keep("khong_co")).toBe(0);
    expect(keep("constructor")).toBe(0);
  });

  it("dữ liệu thật: long_tho cần 12 cho một lần rèn, mọi nguyên liệu của mọi công thức đều > 0", () => {
    const keep = recipeKeepOf(RECIPES);
    expect(keep("long_tho")).toBe(12);
    for (const r of RECIPES)
      for (const i of r.inputs) expect(keep(i.itemId), i.itemId).toBeGreaterThanOrEqual(i.qty);
  });
});

describe("không kéo RECIPES sang chunk menu-moi-dao-the", () => {
  const src = (f: string) => readFileSync(resolve(__dirname, f), "utf8");
  it("ban-do-thua-model / panel không import RECIPES (Rollup sẽ tách recipes-*.js thành chunk chung, +2 KB tổng JS)", () => {
    for (const f of ["ban-do-thua-model.ts", "panels/ban-do-thua.ts"]) {
      expect(src(f), f).not.toMatch(/\bRECIPES\b/);
      expect(src(f), f).not.toMatch(/recipe-keep"/); // mô hình nhận hàm qua ngữ cảnh, không tự nối
    }
  });
  it("cửa hàng (ui-panels) tự dựng hàm và đưa vào tấm", () => {
    const shop = src("panels/shop-forge-modal.ts");
    expect(shop).toContain("recipeKeepOf(RECIPES)");
    expect(shop).toMatch(/openSurplus\(shopNpcId, recipeKeep\)/);
  });
});
