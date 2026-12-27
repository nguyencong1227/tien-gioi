// Hồ sơ lưu trước khi có khu dân cư (mục 114, #3175): chỗ đứng cũ nay nằm trong nhà, tường hay gốc cây thì vào game phải được dời ra chỗ gần, đi lại được.
import { describe, expect, it } from "vitest";
import { MAPS, PLAYER_RADIUS, TILE, getMap } from "@tien-gioi/shared";
import { adoptTiledMapFiles } from "@tien-gioi/shared/src/map-files";
import { safeSpot } from "./movement";
import { reachableFromTown } from "./walk-reach";

adoptTiledMapFiles();
const KHU = MAPS.filter((d) => d.walls).map((d) => d.id);

describe("hồ sơ cũ đứng trong nhà, tường của khu dân cư", () => {
  it.each(KHU)("%s: mọi ô tường đều dời ra chỗ gần, đi bộ tới được từ tâm trấn", (id) => {
    const map = getMap(id)!;
    let so = 0;
    for (const q of map.def.walls!)
      for (let y = q.y; y < q.y + q.h; y++)
        for (let x = q.x; x < q.x + q.w; x++) {
          const cho = safeSpot(map, (x + 0.5) * TILE, (y + 0.5) * TILE);
          const o = `ô ${x},${y}`;
          expect(cho.moved?.to, o).toBe("near");
          expect(cho.moved!.dist, o).toBeLessThanOrEqual(4 * TILE);
          expect(map.circleBlocked(cho.x, cho.y, PLAYER_RADIUS), o).toBe(false);
          expect(reachableFromTown(map, cho.x, cho.y), o).toBe(true);
          so++;
        }
    expect(so).toBeGreaterThan(50);
  });
});
