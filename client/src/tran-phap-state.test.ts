import { describe, expect, it } from "vitest";
import { RECIPES, TRAN_PHAP } from "@tien-gioi/shared";
import { setTranLive, tranRecipeHidden } from "./tran-phap-state";

describe("ẩn công thức trận bàn (mục 121 B5)", () => {
  it("chưa bật thì ẩn đúng các công thức trận bàn, bật thì hiện hết", () => {
    const hidden = () =>
      RECIPES.filter((r) => tranRecipeHidden(r.output.itemId))
        .map((r) => r.output.itemId)
        .sort();
    setTranLive(false);
    expect(hidden()).toEqual(TRAN_PHAP.map((t) => t.itemId).sort());
    setTranLive(true);
    expect(hidden()).toEqual([]);
    setTranLive(false);
  });
});
