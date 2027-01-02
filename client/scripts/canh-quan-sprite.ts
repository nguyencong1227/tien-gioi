/** Cảnh quan của một bản đồ đúng như trong trò chơi: cùng `planRocks` + `spriteObjects` mà `WorldScene` dựng hình, đo trên tileset và `visual.json` thật của gói `map:<id>`. */
import fs from "node:fs";
import path from "node:path";
import type { GameMap } from "@tien-gioi/shared";
import { blockingScenes } from "../src/gfx/scenery/scenery-sprite";
import { planRocks, spriteObjects, tileGridOf } from "../src/gfx/scenery/scenery-tile";
import type { SceneryCatalog, ScenerySet } from "../src/gfx/scenery/scenery-types";
import { DEFAULT_PACKS_DIR } from "./build-packs.mjs";

/** Ô đá mặc định trong lớp `decor` của `visual.json` (`map:build` ghi một ô mỗi ô `T.Rock`). */
const GID_DA = 622;

export interface CanhTrongGame {
  /** Số sprite phải dựng (luật V7). */
  sprites: number;
  /** Ô đá mặc định còn lại sau khi thay cảnh; khác 0 là đá vẽ chồng hai lớp, hoặc hình và địa hình không cùng một bản đồ (#3835). */
  daConLai: number;
}

/** `undefined` khi gói chưa có tileset (V7 khi đó đếm mọi vật). */
export function canhTrongGame(
  id: string,
  map: GameMap,
  set: ScenerySet,
  cat: SceneryCatalog,
): CanhTrongGame | undefined {
  const dir = path.join(DEFAULT_PACKS_DIR, `map-${id}`);
  const visual = path.join(dir, "visual.json");
  const anh = path.join(dir, "tileset_world.png");
  if (!fs.existsSync(visual) || !fs.existsSync(anh)) return undefined;
  const png = fs.readFileSync(anh);
  const hinh = JSON.parse(fs.readFileSync(visual, "utf8")) as {
    width: number;
    tilesets: Parameters<typeof tileGridOf>[0][];
    layers: { name: string; data: number[] }[];
  };
  const grid = tileGridOf(hinh.tilesets[0]!, png.readUInt32BE(16), png.readUInt32BE(20));
  const plan = planRocks(blockingScenes(set), cat.frames, grid, (x, y) => map.tileBlocked(x, y));
  const thay = new Set(plan.tiles.map((t) => t.y * hinh.width + t.x));
  for (const p of plan.images)
    for (let j = 0; j < p.kind.d; j++)
      for (let i = 0; i < p.kind.w; i++) thay.add((p.y + j) * hinh.width + p.x + i);
  const { data } = hinh.layers.find((l) => l.name === "decor")!;
  const daConLai = data.filter((g, i) => g === GID_DA && !thay.has(i)).length;
  return { sprites: spriteObjects(set, plan.images).length, daConLai };
}
