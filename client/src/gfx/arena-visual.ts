/**
 * Lớp HÌNH của đấu trường chặn đường `arena_<vùng>` (#1136): dùng lại địa hình + cây / đá / bụi của VÙNG GỐC (`MapDef.arenaFor`), không thêm hình, không thêm tệp gói.
 *
 * Đấu trường (32 x 32, sinh theo seed) không có `visual.json`. Thay vì nướng thêm tệp, client dựng thẳng `VisualMap` từ lưới ô logic theo ĐÚNG luật của `map:build`
 * (`buildVisualLayersFromLogic` ở server/src/systems/map-builder.ts): `arena-visual.test.ts` dựng lại 15 bản đồ thường và so từng ô với `visual.json` đã nướng, lệch là đỏ.
 * Ảnh tileset và `scenery.json` lấy từ gói `map:<vùng gốc>` (`mapPackId` / `mapArtId` ở `packs.ts`), thường đã nạp sẵn vì người chơi vừa ở vùng đó.
 */
import { T } from "@tien-gioi/shared";
import { neighborMaskClamped, resolveAutotile, toTileGid } from "@tien-gioi/shared/src/autotile";
import { VISUAL_GID_TREE_CANOPY, VISUAL_GID_TREE_TRUNK, type VisualMap } from "./map-visual";
import type { SceneryCatalog } from "./scenery/scenery-types";

const FIRSTGID = 10;
const COLUMNS = 22;
const GID_GRASS = 254;
const GID_ROCK = 622;
const GID_TALL_GRASS = 623;
/** Góc trên trái của khối autotile từng loại nền trong tileset (cột, hàng). */
const GROUND: ReadonlyMap<number, { col: number; row: number }> = new Map([
  [T.Sand, { col: 0, row: 0 }],
  [T.Dirt, { col: 0, row: 7 }],
  [T.Water, { col: 0, row: 21 }],
  [T.Stone, { col: 11, row: 7 }],
]);

/** Dựng ba lớp hình từ lưới ô logic (hàm thuần, tất định). */
export function visualFromTiles(
  tiles: ArrayLike<number>,
  width: number,
  height: number,
): VisualMap {
  const cells = width * height;
  const ground = new Uint16Array(cells).fill(GID_GRASS);
  const decor = new Uint16Array(cells);
  const over = new Uint16Array(cells);
  let maxGid = GID_GRASS;
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      const i = y * width + x;
      const t = tiles[i]!;
      const block = GROUND.get(t);
      if (block) {
        const mask = neighborMaskClamped(
          (nx, ny) => tiles[ny * width + nx] === t,
          width,
          height,
          x,
          y,
        );
        ground[i] = toTileGid(FIRSTGID, COLUMNS, block, resolveAutotile(mask));
      }
      if (t === T.TallGrass) decor[i] = GID_TALL_GRASS;
      else if (t === T.Rock) decor[i] = GID_ROCK;
      else if (t === T.Tree) {
        decor[i] = VISUAL_GID_TREE_TRUNK;
        if (y > 0) over[i - width] = VISUAL_GID_TREE_CANOPY;
      }
      maxGid = Math.max(maxGid, ground[i]!, decor[i]!);
    }
  return {
    width,
    height,
    tileset: {
      firstgid: FIRSTGID,
      columns: COLUMNS,
      tilecount: 616,
      margin: 1,
      spacing: 2,
      image: "tileset_world.png",
    },
    ground,
    decor,
    over,
    maxGid,
  };
}

/**
 * Catalog cảnh quan cho đấu trường: bỏ vật cảnh KHÔNG chặn (đình, tượng, cổng... chỉ hợp ở trấn / cổng của vùng gốc) để giữ sân đấu thoáng, không có gì đứng giữa sân che người
 * hay cảnh báo đòn. Cây, đá (nằm trên ô chặn sẵn) và thảm sát đất giữ nguyên.
 */
export function arenaSceneryCatalog(catalog: SceneryCatalog): SceneryCatalog {
  return { ...catalog, kinds: catalog.kinds.filter((k) => k.group !== "canh" || k.blocks) };
}
