// Quái không sinh trên đảo bay / cầu (#2989), cả hai đường sinh: theo vùng sinh và theo cách cũ (chọn điểm ngẫu nhiên toàn bản đồ).
import { afterEach, describe, expect, it, vi } from "vitest";
import { getMap, MONSTERS, onSkyIsland, TILE, type SpawnZoneDef } from "@tien-gioi/shared";
import { adoptTiledMapFiles } from "@tien-gioi/shared/src/map-files";
import { spawnMonster, zoneSpawnSpot } from "./monsters";
import { makeWorld } from "./test-helpers";

adoptTiledMapFiles();
const map = getMap("thien_mon_ha")!;
const def = { ...MONSTERS.find((m) => m.id === "tan_anh_lang")!, minDanger: 0 };
/** Điểm giữa đảo A và một điểm đất liền gần đó (bờ đông hồ). */
const ISLAND = { x: 35.5 * TILE, y: 18.5 * TILE };
const LAND = { x: 60.5 * TILE, y: 40.5 * TILE };
const zone = (p: { x: number; y: number }): SpawnZoneDef => ({
  monster: def.id,
  x: p.x - 4,
  y: p.y - 4,
  w: 8,
  h: 8,
  shape: "rect",
});

afterEach(() => vi.restoreAllMocks());

describe("đảo bay: không sinh quái", () => {
  it("vùng sinh đặt trên đảo thì không có chỗ; cùng vùng ở đất liền thì có (đối chứng)", () => {
    const { w } = makeWorld(map);
    expect(zoneSpawnSpot(w, def, [zone(ISLAND)])).toBeNull();
    expect(zoneSpawnSpot(w, def, [zone(LAND)])).not.toBeNull();
  });

  it("đường cũ: lượt bốc trúng đảo bị bỏ, lượt sau mới sinh", () => {
    const { w } = makeWorld(map);
    vi.spyOn(map, "spawnZonesOf").mockReturnValue([]);
    const r = (v: number, size: number) => (v - 64) / (size - 128);
    const seq = [r(ISLAND.x, map.worldW), r(ISLAND.y, map.worldH)];
    seq.push(r(LAND.x, map.worldW), r(LAND.y, map.worldH));
    const real = Math.random;
    vi.spyOn(Math, "random").mockImplementation(() => seq.shift() ?? real());
    spawnMonster(w, def);
    const [m] = [...w.state.monsters.values()];
    expect(m).toBeDefined();
    expect(onSkyIsland(map.def.id, Math.floor(m!.x / TILE), Math.floor(m!.y / TILE))).toBe(false);
    expect(Math.abs(m!.x - LAND.x)).toBeLessThan(2);
    expect(Math.abs(m!.y - LAND.y)).toBeLessThan(2);
  });
});
