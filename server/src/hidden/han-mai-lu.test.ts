// Vùng ẩn mẫu 1 (#2663, docs/VUNG_AN.md): dữ liệu máy chủ khớp bản đồ.
import { readFileSync } from "node:fs";
import {
  HAN_VAN_ID,
  HIDDEN_MAPS,
  ITEM_BY_ID,
  MAPS,
  PLAYER_RADIUS,
  TILE,
  adoptTiledMaps,
  getMap,
} from "@tien-gioi/shared";
import { beforeAll, describe, expect, it } from "vitest";
import { openSpot, tickHiddenZones, type HiddenMove } from "../systems/hidden-zone";
import { spawnInitial } from "../systems/monsters";
import { addPlayer, makeWorld } from "../systems/test-helpers";
import { HIDDEN_ZONES } from "./zones";

const zone = HIDDEN_ZONES.find((z) => z.id === "han_mai_lu")!;
const SECRET = "khoa-thu-nghiem-du-dai";

beforeAll(() => {
  const file = new URL("../../../shared/maps/han_van.logic.json", import.meta.url);
  adoptTiledMaps({ [HAN_VAN_ID]: JSON.parse(readFileSync(file, "utf8")) });
});

describe("Hàn Mai Lư: dữ liệu vùng", () => {
  it("bản đồ đích là vùng ẩn, nguồn là bản đồ thường, thưởng có thật", () => {
    expect(HIDDEN_MAPS.some((m) => m.id === zone.mapId)).toBe(true);
    expect(MAPS.some((m) => m.id === zone.sourceMapId)).toBe(true);
    expect(zone.heritage!.items).toHaveLength(2);
    for (const it of zone.heritage!.items)
      expect(Object.hasOwn(ITEM_BY_ID, it.itemId), it.itemId).toBe(true);
  });

  it("mỗi ứng viên có đúng một khe đá ngay phía bắc và ngược lại, đứng được", () => {
    const src = getMap(zone.sourceMapId)!;
    const khe = src.props.filter((p) => p.kind === "da_khe");
    expect(zone.candidates).toHaveLength(5);
    expect(khe).toHaveLength(5);
    for (const c of zone.candidates) {
      expect(khe.filter((k) => k.x === c.x && k.y === c.y - TILE)).toHaveLength(1);
      expect(src.circleBlocked(c.x, c.y, PLAYER_RADIUS)).toBe(false);
      // các chỗ cách nhau xa: đứng một chỗ không chạm chỗ khác
      for (const d of zone.candidates)
        if (d !== c) expect(Math.hypot(c.x - d.x, c.y - d.y)).toBeGreaterThan(zone.radius * 4);
    }
  });

  it("lối ra trong trạm, đứng được, cách chỗ vào; truyền thừa đứng được ngoài trạm", () => {
    const m = getMap(zone.mapId)!;
    const { exit, heritage } = zone;
    expect(m.inTown(exit.x, exit.y)).toBe(true);
    expect(m.circleBlocked(exit.x, exit.y, PLAYER_RADIUS)).toBe(false);
    expect(Math.hypot(exit.x - m.townPx.x, exit.y - m.townPx.y)).toBeGreaterThan(exit.r);
    expect(m.circleBlocked(heritage!.x, heritage!.y, PLAYER_RADIUS)).toBe(false);
    expect(m.inSafe(heritage!.x, heritage!.y)).toBe(false);
  });

  it("đủ quái theo monsterCap, không con nào trong khu an toàn hay trên ô chặn", () => {
    const m = getMap(zone.mapId)!;
    const w = makeWorld(m).w;
    spawnInitial(w);
    const count: Record<string, number> = {};
    w.state.monsters.forEach((mon) => {
      count[mon.kind] = (count[mon.kind] ?? 0) + 1;
      expect(m.inSafe(mon.x, mon.y)).toBe(false);
      expect(m.isBlockedPx(mon.x, mon.y)).toBe(false);
    });
    expect(count).toEqual(m.monsterCap);
  });

  it("đứng ở chỗ đang mở: đủ cảnh giới thì được đưa vào, thiếu thì im lặng", () => {
    const run = (realm: number) => {
      const w = makeWorld(getMap(HAN_VAN_ID)!).w;
      const spot = openSpot(zone, SECRET, w.now)!;
      const moves: HiddenMove[] = [];
      w.hiddenZones = [zone];
      w.hiddenSecret = SECRET;
      w.onHiddenMove = (_, move) => moves.push(move);
      const { p, c } = addPlayer(w, "a");
      p.realm = realm;
      p.x = 100;
      p.y = 100;
      c.lastHitAt = -1e9;
      const tick = () => {
        w.tick = 0;
        tickHiddenZones(w);
      };
      tick(); // ở ngoài: nạp cò
      p.x = spot.x;
      p.y = spot.y;
      tick();
      return moves;
    };
    expect(run(3)).toEqual([]);
    expect(run(4)).toEqual([{ kind: "enter", zone }]);
  });
});
