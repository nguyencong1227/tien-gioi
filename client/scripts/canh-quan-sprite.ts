/** Số sprite cảnh của một bản đồ đúng như trong trò chơi (luật V7): cùng `planRocks` + `spriteObjects` mà `WorldScene` dựng hình, đo trên tileset thật của gói `map:<id>`. */
import fs from "node:fs";
import path from "node:path";
import type { GameMap } from "@tien-gioi/shared";
import { blockingScenes } from "../src/gfx/scenery/scenery-sprite";
import { planRocks, spriteObjects, tileGridOf } from "../src/gfx/scenery/scenery-tile";
import type { SceneryCatalog, ScenerySet } from "../src/gfx/scenery/scenery-types";
import { DEFAULT_PACKS_DIR } from "./build-packs.mjs";

/** `undefined` khi gói chưa có tileset (V7 khi đó đếm mọi vật). */
export function spritesInGame(
  id: string,
  map: GameMap,
  set: ScenerySet,
  cat: SceneryCatalog,
): number | undefined {
  const dir = path.join(DEFAULT_PACKS_DIR, `map-${id}`);
  const visual = path.join(dir, "visual.json");
  const anh = path.join(dir, "tileset_world.png");
  if (!fs.existsSync(visual) || !fs.existsSync(anh)) return undefined;
  const png = fs.readFileSync(anh);
  const grid = tileGridOf(
    JSON.parse(fs.readFileSync(visual, "utf8")).tilesets[0],
    png.readUInt32BE(16),
    png.readUInt32BE(20),
  );
  const plan = planRocks(blockingScenes(set), cat.frames, grid, (x, y) => map.tileBlocked(x, y));
  return spriteObjects(set, plan.images).length;
}
