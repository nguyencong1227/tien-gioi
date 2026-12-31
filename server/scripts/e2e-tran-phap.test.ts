// Kiểm đơn vị cho các hàm thuần của `e2e-tran-phap.ts` (#3633): tìm điểm đặt trận ngoài trấn và kiểm công thức Bàn phù.
import { describe, expect, it } from "vitest";
import { ITEM_BY_ID, TRAN_BAN_RECIPES, TRAN_PORTAL_PX, getMap } from "@tien-gioi/shared";
import { adoptTiledMapFiles } from "@tien-gioi/shared/src/map-files";
import { findOpenTranSpot, findTranRecipeIssues } from "./e2e-tran-phap";

adoptTiledMapFiles();

describe("e2e-tran-phap: hàm thuần", () => {
  it("findOpenTranSpot trả vị trí ngoài trấn, không kẹt và đủ xa mọi cổng ở Lạc Hà", () => {
    const map = getMap("lac_ha")!;
    const spot = findOpenTranSpot(map);
    expect(map.inTown(spot.x, spot.y)).toBe(false);
    expect(map.circleBlocked(spot.x, spot.y, 16)).toBe(false);
    for (const pt of map.portals) {
      expect(Math.hypot(spot.x - pt.x, spot.y - pt.y)).toBeGreaterThanOrEqual(TRAN_PORTAL_PX);
    }
  });

  it("findTranRecipeIssues kiểm đúng cả hai chiều (cờ bật hiện đủ, cờ tắt không lộ)", () => {
    const names = TRAN_BAN_RECIPES.map((r) => ITEM_BY_ID[r.output.itemId]!.name);
    expect(findTranRecipeIssues(["Phù Hỏa", ...names], TRAN_BAN_RECIPES, true)).toEqual([]);
    expect(findTranRecipeIssues(["Phù Hỏa"], TRAN_BAN_RECIPES, false)).toEqual([]);

    const missing = findTranRecipeIssues(["Phù Hỏa", names[0]!], TRAN_BAN_RECIPES, true);
    expect(missing).toHaveLength(TRAN_BAN_RECIPES.length - 1);
    const leaked = findTranRecipeIssues(["Phù Hỏa", names[0]!], TRAN_BAN_RECIPES, false);
    expect(leaked).toHaveLength(1);
    expect(leaked[0]).toContain("cờ tắt vẫn lộ");
  });
});
