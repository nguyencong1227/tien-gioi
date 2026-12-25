// Cảnh điểm nhấn (`free`: cổng, đình, đèn, tượng) của bản đồ VẼ RIÊNG: thảm hoa dày không được chiếm chỗ (QUYET_DINH_M3 mục 100, bãi cỏ trống).
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { getMap } from "@tien-gioi/shared";
import { sceneryFromPackJson } from "./scenery-pack";
import { FREE_SPACING, npcSpotsOf, placeScenery } from "./scenery-place";
import type { ScenerySet } from "./scenery-types";

const doc = (id: string) =>
  JSON.parse(
    fs.readFileSync(
      fileURLToPath(new URL(`../../../public/packs/map-${id}/scenery.json`, import.meta.url)),
      "utf8",
    ),
  );
const set = (r: unknown, id: string): ScenerySet =>
  placeScenery(getMap(id)!, sceneryFromPackJson(r, id)!.catalog, "high", npcSpotsOf(id));

describe.each([["ho_lam_hai", "ho_lam_hai.canh.cong_da_hoi_coc"]])(
  "cảnh điểm nhấn (%s thật)",
  (id, cong) => {
    const nhan = (s: ScenerySet) =>
      s.floor.filter((p) => p.kind.free).map((p) => `${p.kind.id}@${p.x},${p.y}`);

    it("thảm dày tới đâu cũng không lấy chỗ của cổng / đình / tượng", () => {
      const day = JSON.parse(JSON.stringify(doc(id)));
      for (const k of day.kinds) if (k.id.includes(".tham.")) k.density = "day";
      const co = nhan(set(doc(id), id));
      expect(co.some((t) => t.startsWith(cong))).toBe(true);
      expect(nhan(set(day, id))).toEqual(co);
    });

    it("hai công trình cùng loại rộng từ 2 ô cách nhau ít nhất FREE_SPACING", () => {
      const f = set(doc(id), id).floor.filter((p) => p.kind.free && p.kind.w >= 2);
      for (const [i, a] of f.entries())
        for (const b of f.slice(i + 1))
          if (a.kind.id === b.kind.id)
            expect(Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y))).toBeGreaterThanOrEqual(
              FREE_SPACING,
            );
    });
  },
);
