// Hàn Giao Lĩnh đăng ký nhưng CHƯA mở cổng (mục 127, #3665).
import { describe, expect, it } from "vitest";
import { MONSTER_BY_ID } from "./game";
import {
  adoptTiledMaps,
  CLOSED_MAPS,
  getMap,
  HAN_GIAO_LINH_ID,
  MAPS,
  PROCEDURAL_MAPS,
  TILE,
} from "./map";
import { mapDefFromTiled } from "./tiled";
import { adoptTiledMapFiles, TILED_MAP_FILES } from "./map-files";
import { CLOSED_TILED_MAP_FILES } from "./map-files-closed";

// bản sổ đăng ký, lấy TRƯỚC khi nhận tệp
const so = [...CLOSED_MAPS];
adoptTiledMapFiles();
adoptTiledMaps(CLOSED_TILED_MAP_FILES);
const map = getMap(HAN_GIAO_LINH_ID)!;

describe("bản đồ chưa mở: han_giao_linh", () => {
  it("không nằm trong MAPS và không cổng nào dẫn tới; nó cũng không có cổng", () => {
    for (const m of CLOSED_MAPS) {
      expect(MAPS.some((w) => w.id === m.id)).toBe(false);
      expect(getMap(m.id)!.portals).toEqual([]);
      for (const w of [...MAPS, ...PROCEDURAL_MAPS])
        expect((getMap(w.id)!.portals ?? []).map((p) => p.toMap)).not.toContain(m.id);
    }
    expect(CLOSED_MAPS.map((m) => m.id)).toContain(HAN_GIAO_LINH_ID);
  });

  it("client chưa tải dữ liệu của nó; mọi bản đồ chưa mở đều có tệp", () => {
    for (const m of CLOSED_MAPS) expect(TILED_MAP_FILES[m.id]).toBeUndefined();
    expect(Object.keys(CLOSED_TILED_MAP_FILES)).toEqual(CLOSED_MAPS.map((m) => m.id));
  });

  it("sổ đăng ký khớp tệp", () => {
    for (const d of so) {
      const f = mapDefFromTiled(CLOSED_TILED_MAP_FILES[d.id], TILE);
      expect([d.seed, d.w, d.h, d.townName, d.wildName, d.monsterCap], d.id).toEqual([f.seed, f.w, f.h, f.townName, f.wildName, f.monsterCap]); // prettier-ignore
      expect(d.town, d.id).toEqual({ cx: f.town.cx, cy: f.town.cy, r: f.town.r });
    }
  });

  it("dựng từ tệp Tiled: đúng cỡ, có vùng sinh và phần mở rộng, sổ khớp tệp", () => {
    expect([map.def.w, map.def.h]).toEqual([192, 168]);
    expect(map.def.tiles).toBeDefined();
    expect(map.spawnZones.length).toBeGreaterThan(0);
    expect(map.outerZones.length).toBe(6);
    expect(map.waypoints.length).toBe(6);
    for (const p of map.waypoints) expect(map.circleBlocked(p.x, p.y, 14), p.id).toBe(false);
  });

  it("mọi loài có số con đều có vùng sinh, mỗi trùm đúng một con trong một vùng", () => {
    const cap = Object.entries(map.monsterCap);
    expect(cap.filter(([id]) => MONSTER_BY_ID[id]!.boss)).toHaveLength(5);
    for (const [id, n] of cap) {
      const zones = map.spawnZones.filter((z) => z.monster === id);
      expect(zones.length, id).toBeGreaterThan(0);
      if (MONSTER_BY_ID[id]!.boss) expect([n, zones.length, zones[0]!.max], id).toEqual([1, 1, 1]);
    }
    for (const z of map.spawnZones) expect(map.monsterCap[z.monster], z.monster).toBeGreaterThan(0);
  });
});
