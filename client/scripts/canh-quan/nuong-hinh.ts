/**
 * Nướng `client/public/packs/map-<id>/visual.json` cho bản đồ SINH THEO SEED (bí cảnh không có tệp Tiled ở `shared/maps/` nên `map:build` bỏ qua), cùng luật ô với `map:build`.
 *   npx tsx client/scripts/canh-quan/nuong-hinh.ts bi_canh_linh_hu
 */
import fs from "node:fs";
import process from "node:process";
import { fileURLToPath } from "node:url";
import { getMap } from "@tien-gioi/shared";
import { visualFromTiles } from "../../src/gfx/arena-visual";

export function nuongHinh(id: string): string {
  const m = getMap(id);
  if (!m) throw new Error(`không có bản đồ ${id}`);
  const { w: width, h: height, name } = m.def;
  const v = visualFromTiles(m.tiles, width, height);
  const { image, ...ts } = v.tileset;
  const doc = {
    type: "map",
    orientation: "orthogonal",
    infinite: false,
    width,
    height,
    tilewidth: 16,
    tileheight: 16,
    properties: [
      { name: "schema", value: 1 },
      { name: "id", value: id },
      { name: "name", value: name },
    ],
    tilesets: [{ name: "world", tilewidth: 16, tileheight: 16, ...ts, image }],
    layers: (["ground", "decor", "over"] as const).map((lop) => ({
      type: "tilelayer",
      name: lop,
      width,
      height,
      data: Array.from(v[lop]),
    })),
  };
  return JSON.stringify(doc) + "\n";
}

if (process.argv[1] === fileURLToPath(import.meta.url))
  for (const id of process.argv.slice(2)) {
    const dir = fileURLToPath(new URL(`../../public/packs/map-${id}/`, import.meta.url));
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(`${dir}visual.json`, nuongHinh(id));
  }
