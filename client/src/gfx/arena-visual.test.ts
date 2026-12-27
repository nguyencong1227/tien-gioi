// Đấu trường mang hình của vùng gốc (#1136): lớp hình dựng tại chỗ phải ĐÚNG luật `map:build`, bộ rải thật phải phủ khớp ô chặn ở mọi đấu trường.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  ARENA_MAPS,
  LINH_HU_MAP_ID,
  MAPS,
  T,
  TILE,
  getMap,
  mapDefFromTiled,
} from "@tien-gioi/shared";
import { describe, expect, it } from "vitest";
import { nuongHinh } from "../../scripts/canh-quan/nuong-hinh";
import { arenaSceneryCatalog, buildsVisualInPlace, visualFromTiles } from "./arena-visual";
import { sanitizeVisualMap } from "./map-visual";
import { mapArtId, mapPackId } from "./packs";
import { SceneryJob } from "./scenery/scenery-job";
import { npcSpotsOf, placeScenery } from "./scenery/scenery-place";
import { blockingScenes } from "./scenery/scenery-sprite";
import { sceneryFromPackJson } from "./scenery/scenery-pack";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const json = (p: string) => JSON.parse(fs.readFileSync(path.join(root, p), "utf8"));
const src = fs.readFileSync(path.join(root, "client/src/scenes/WorldScene.ts"), "utf8");

describe("visualFromTiles", () => {
  it.each(MAPS.map((m) => m.id))("%s: trùng từng ô với visual.json do map:build nướng", (id) => {
    const def = mapDefFromTiled(json(`shared/maps/${id}.logic.json`), TILE);
    const baked = sanitizeVisualMap(
      json(`client/public/packs/map-${id}/visual.json`),
      def.w,
      def.h,
    );
    expect(baked).not.toBeNull();
    expect(visualFromTiles(def.tiles!, def.w, def.h)).toEqual(baked);
  });
  it("Linh Hư Bí Cảnh (sinh theo seed): visual.json khớp từng byte bản nướng lại từ lưới ô", () => {
    expect(
      fs.readFileSync(
        path.join(root, `client/public/packs/map-${LINH_HU_MAP_ID}/visual.json`),
        "utf8",
      ),
    ).toBe(nuongHinh(LINH_HU_MAP_ID));
  });
});

/** Vùng mà mọi loài cây nền đều cao 3 ô (chưa có loài thấp hơn phủ được mọi ô cây). */
const CAO_3 = new Set(["u_hon_dien", "thien_mon_ha", "ho_lam_hai"]);

describe("đấu trường dùng hình vùng gốc", () => {
  it("mapArtId / mapPackId: đấu trường trỏ về vùng gốc, bản đồ khác và id lạ giữ nguyên", () => {
    for (const a of ARENA_MAPS) expect(mapPackId(a.id)).toBe(`map:${a.arenaFor}`);
    for (const m of MAPS) expect(mapArtId(m.id)).toBe(m.id);
    for (const id of ["arena_khong_co", "constructor", ""]) expect(mapArtId(id)).toBe(id);
  });

  it.each(ARENA_MAPS.map((m) => [m.id, m.arenaFor!]))(
    "%s: bộ rải phủ đúng mọi ô cây / đá, không vật cảnh nào đứng giữa sân",
    (id, art) => {
      const map = getMap(id)!;
      const data = sceneryFromPackJson(json(`client/public/packs/map-${art}/scenery.json`), art)!;
      const count = (t: number) => map.tiles.reduce((n, v) => n + (v === t ? 1 : 0), 0);
      for (const tier of ["low", "mid", "high", "ultra"] as const) {
        const job = new SceneryJob(map, arenaSceneryCatalog(data.catalog), tier, [], () => 0);
        for (let i = 0; i < 5000 && job.tryStep(1) === "running"; i++);
        const set = job.result!;
        const area = (ps: readonly { kind: { w: number; d: number } }[]) =>
          ps.reduce((n, p) => n + p.kind.w * p.kind.d, 0);
        expect(area(set.objects.filter((p) => p.kind.group === "cay"))).toBe(count(T.Tree));
        expect(area(blockingScenes(set))).toBe(count(T.Rock));
        const all = [...set.objects, ...set.floor];
        expect(all.filter((p) => p.kind.group === "canh" && !p.kind.blocks)).toEqual([]);
        const max = CAO_3.has(art) ? 3 : 2;
        expect(Math.max(...all.map((p) => p.kind.height))).toBeLessThanOrEqual(max);
      }
    },
  );
});

describe("arenaSceneryCatalog", () => {
  it("bỏ ĐÚNG vật cảnh không chặn (đình, tượng...) và vật cao hơn 2 ô, giữ cây, đá thấp, thảm và phần còn lại của catalog", () => {
    const c = sceneryFromPackJson(
      json("client/public/packs/map-hac_phong/scenery.json"),
      "hac_phong",
    )!.catalog;
    const low = c.kinds.filter((k) => k.height <= 2 && (k.group !== "canh" || k.blocks));
    expect(low.length).toBeLessThan(c.kinds.length); // Hắc Phong có cây cao lẫn cây nền thấp, ca này không rỗng
    const rock = low.find((k) => k.group === "canh" && k.blocks)!;
    const kinds = [...c.kinds, { ...rock, id: "hac_phong.canh.dinh_thu", blocks: false }];
    const out = arenaSceneryCatalog({ ...c, kinds });
    expect(out).toEqual({ ...c, kinds: low });
    expect(new Set(out.kinds.map((k) => k.group))).toEqual(new Set(["cay", "tham", "canh"]));
  });
});

describe("bí cảnh Linh Hư lọc catalog của chính nó", () => {
  const id = LINH_HU_MAP_ID;
  const map = getMap(id)!;
  const goc = sceneryFromPackJson(json(`client/public/packs/map-${id}/scenery.json`), id)!.catalog;

  it("không cây / vật nào cao hơn 2 ô (che cảnh báo đòn trùm), dù gói có cổ thụ 4 ô; cảnh điểm nhấn thấp vẫn được vẽ ở mọi bậc", () => {
    expect(Math.max(...goc.kinds.map((k) => k.height))).toBe(4); // ca này không rỗng
    const loc = arenaSceneryCatalog(goc, true);
    expect(Math.max(...loc.kinds.map((k) => k.height))).toBe(2);
    expect(loc.kinds.filter((k) => k.free)).toEqual(goc.kinds.filter((k) => k.free));
    for (const tier of ["low", "mid", "high", "ultra"] as const) {
      const set = placeScenery(map, loc, tier, npcSpotsOf(id));
      const o = (nhom: readonly { kind: { w: number; d: number } }[]) =>
        nhom.reduce((n, p) => n + p.kind.w * p.kind.d, 0);
      const dem = (t: number) => map.tiles.reduce((n, v) => n + (v === t ? 1 : 0), 0);
      expect(o(set.objects.filter((p) => p.kind.group === "cay"))).toBe(dem(T.Tree));
      expect(o(blockingScenes(set))).toBe(dem(T.Rock));
      expect(set.floor.filter((p) => p.kind.free).length, tier).toBeGreaterThan(0);
    }
  });

  it("đấu trường mượn hình vùng gốc thì vẫn bỏ cảnh điểm nhấn", () => {
    expect(arenaSceneryCatalog(goc).kinds.some((k) => k.free)).toBe(false);
  });
});

describe("nối ở WorldScene", () => {
  it("vào / ra đấu trường cùng gói thì không giải phóng gói và giữ texture", () => {
    const f = src.slice(src.indexOf("  public changeMap("));
    expect(f).toMatch(
      /const samePack = mapPackId\(this\.map\.def\.id\) === mapPackId\(newMap\.def\.id\);\s*if \(!samePack\) packs\(\)\.release\(mapPackId\(this\.map\.def\.id\)\);\s*this\.dropMapVisual\(samePack\);/,
    );
  });
  it("đấu trường dựng lớp hình tại chỗ và rải bằng catalog đã lọc", () => {
    expect(src).toMatch(/buildsVisualInPlace\(kind\)\s*\? Promise\.resolve\(visualFromTiles\(/);
    expect(src).toMatch(
      /buildsVisualInPlace\(this\.map\.def\.kind\)\s*\? arenaSceneryCatalog\(tc\.catalog, mapArtId\(id\) === id\)\s*: tc\.catalog/,
    );
    expect(
      (["arena", "hidden", "world", "dungeon", undefined] as const).map(buildsVisualInPlace),
    ).toEqual([true, true, false, true, false]);
  });
});
