// Vùng ẩn (#2663, docs/THIET_KE_VUNG_AN.md): hợp đồng shared, dùng bản đồ giả.
import { describe, expect, it } from "vitest";
import {
  ARENA_MAPS,
  DUNGEON_MAPS,
  HIDDEN_MAPS,
  MAPS,
  MAP_BY_ID,
  getMap,
  isArenaMap,
  isDungeonMap,
  isHiddenMap,
  registerHiddenMap,
  type MapDef,
} from "./map";

const fake: MapDef = {
  id: "an_thu",
  kind: "hidden",
  name: "Vùng Thử",
  seed: 7,
  w: 32,
  h: 32,
  town: { cx: 16, cy: 27, r: 3 },
  monsterCap: {},
};

describe("vùng ẩn", () => {
  it("đăng ký thì getMap / isHiddenMap thấy, không lẫn vào danh sách bản đồ khác; gỡ thì hết", () => {
    expect(getMap(fake.id)).toBeUndefined();
    const off = registerHiddenMap(fake);
    try {
      expect(HIDDEN_MAPS).toContain(fake);
      expect(MAP_BY_ID[fake.id]).toBe(fake);
      expect(getMap(fake.id)?.def).toBe(fake);
      expect(isHiddenMap(fake.id)).toBe(true);
      expect(isDungeonMap(fake.id)).toBe(false);
      expect(isArenaMap(fake.id)).toBe(false);
      for (const list of [MAPS, DUNGEON_MAPS, ARENA_MAPS]) expect(list).not.toContain(fake);
      // có khu an toàn như bản đồ thường (không như đấu trường)
      const m = getMap(fake.id)!;
      expect(m.inSafe(m.townPx.x, m.townPx.y)).toBe(true);
    } finally {
      off();
    }
    expect(HIDDEN_MAPS).not.toContain(fake);
    expect(getMap(fake.id)).toBeUndefined();
    expect(isHiddenMap(fake.id)).toBe(false);
  });

  it("từ chối sai kind hoặc trùng id", () => {
    expect(() => registerHiddenMap({ ...fake, kind: "world" })).toThrow(/không phải vùng ẩn/);
    expect(() => registerHiddenMap({ ...fake, id: MAPS[0]!.id })).toThrow(/đã có/);
    expect(isHiddenMap(MAPS[0]!.id)).toBe(false);
  });

  it("id lạ / sai kiểu không phải vùng ẩn", () => {
    for (const id of ["constructor", "khong_co", 5, undefined]) expect(isHiddenMap(id)).toBe(false);
  });
});
