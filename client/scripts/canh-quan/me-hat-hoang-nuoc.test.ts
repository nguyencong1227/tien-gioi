import { readFileSync } from "node:fs";
import { adoptTiledMaps, getMap, T } from "@tien-gioi/shared";
import { describe, expect, it } from "vitest";
import { CLOSED_TILED_MAP_FILES } from "../../../shared/src/map-files-closed";
import { npcSpotsOf, placeScenery } from "../../src/gfx/scenery/scenery-place";
import { sanitizeScenery } from "../../src/gfx/scenery/scenery-data";
import { DEFAULT_SCENERY_LIMITS } from "../../src/gfx/scenery/scenery-types";

const TEP = new URL("../../public/packs/map-me_hat_hoang/scenery.json", import.meta.url);

describe("ốc đảo Mê Hạt Hoang (#3746)", () => {
  it("mép nước chỉ có cây ưa nước: không xương rồng, gai khô ở mọi bậc đồ hoạ; bậc Thấp vẫn có chà là", () => {
    adoptTiledMaps(CLOSED_TILED_MAP_FILES);
    const m = getMap("me_hat_hoang")!;
    const r = sanitizeScenery(JSON.parse(readFileSync(TEP, "utf8")), m.def.id, DEFAULT_SCENERY_LIMITS); // prettier-ignore
    if (!r.ok) throw new Error(r.error);
    for (const bac of ["low", "mid", "high", "ultra"] as const) {
      const dem: Record<string, number> = {};
      for (const p of placeScenery(m, r.catalog, bac, npcSpotsOf(m.def.id)).objects) {
        let gan = false;
        for (let b = -1; b <= p.kind.d; b++)
          for (let a = -1; a <= p.kind.w; a++)
            if (m.tileAt(p.x + a, p.y + b) === T.Water) gan = true;
        const loai = p.kind.id.split(".").pop()!;
        if (gan) dem[loai] = (dem[loai] ?? 0) + 1;
      }
      expect(
        Object.keys(dem).filter((k) => /xuong_rong|gai_kho/.test(k)),
        bac,
      ).toEqual([]);
      expect(dem.cha_la, bac).toBeGreaterThan(30);
    }
  });
});
