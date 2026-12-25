/**
 * Lớp HÌNH của đấu trường chặn đường `arena_<vùng>` (#1136): dùng lại địa hình + cây / đá / bụi của VÙNG GỐC (`MapDef.arenaFor`), không thêm hình, không thêm tệp gói.
 *
 * Đấu trường (32 x 32, sinh theo seed) không có `visual.json`. Thay vì nướng thêm tệp, client dựng thẳng `VisualMap` từ lưới ô logic theo ĐÚNG luật của `map:build`
 * (`buildVisualLayersFromLogic` ở server/src/systems/map-builder.ts): `arena-visual.test.ts` dựng lại 15 bản đồ thường và so từng ô với `visual.json` đã nướng, lệch là đỏ.
 * Ảnh tileset và `scenery.json` lấy từ gói `map:<vùng gốc>` (`mapPackId` / `mapArtId` ở `packs.ts`), thường đã nạp sẵn vì người chơi vừa ở vùng đó.
 */
import { T, type MapDef } from "@tien-gioi/shared";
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

/** Bản đồ không có `visual.json` nướng sẵn: dựng lớp hình tại chỗ và rải bằng catalog đã lọc (đấu trường #1136, vùng ẩn #2663, bí cảnh #2885). */
export const buildsVisualInPlace = (kind: MapDef["kind"]): boolean =>
  kind === "arena" || kind === "hidden" || kind === "dungeon";

/** Cây / đá trong đấu trường cao tối đa chừng này ô. Cảnh báo đòn vẽ sát đất (`WARN_DEPTH`), bộ mờ chỉ mờ tán che NGƯỜI / QUÁI: cổ thụ cao 3-4 ô sẽ che mất vùng báo đòn. */
export const ARENA_MAX_HEIGHT = 2;

/**
 * Catalog cảnh quan cho đấu trường, để sân thoáng và thấy rõ cảnh báo đòn: bỏ vật cảnh KHÔNG chặn (đình, tượng, cổng... chỉ hợp ở trấn / cổng của vùng gốc) và mọi thứ cao hơn
 * `ARENA_MAX_HEIGHT` (vùng mà loài cây nền nào cũng cao hơn thì lấy mức của loài nền thấp nhất, để mọi ô cây vẫn có hình). Cây, đá thấp (nằm trên ô chặn sẵn) và thảm sát đất giữ nguyên.
 * Bí cảnh cũng lọc theo chiều cao, nhưng vật cảnh `free` trong gói là của CHÍNH nó (cổng, bia, đèn, trụ ở sân vào và ven đường) nên giữ lại cái nào thấp (`keepFree`).
 */
export function arenaSceneryCatalog(catalog: SceneryCatalog, keepFree = false): SceneryCatalog {
  // loài NỀN: phủ được mọi ô cây ở mọi bậc đồ hoạ (bậc Thấp chỉ dùng ưu tiên 1; loài ven nước / ven đường không mọc khắp nơi)
  const base = catalog.kinds.filter(
    (k) =>
      k.group === "cay" && k.w === 1 && k.d === 1 && k.priority === 1 && k.grows.includes("co"),
  );
  const max = Math.max(ARENA_MAX_HEIGHT, Math.min(...base.map((k) => k.height)));
  return {
    ...catalog,
    kinds: catalog.kinds.filter(
      (k) =>
        k.height <= (k.group === "cay" ? max : ARENA_MAX_HEIGHT) &&
        (k.group !== "canh" || k.blocks || (keepFree && k.free === true)),
    ),
  };
}
