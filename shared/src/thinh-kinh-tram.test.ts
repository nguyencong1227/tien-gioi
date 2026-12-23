// Thính Kinh Trạm (Linh Viên Sơn, #2499): hai NPC CHỈ lời thoại + móc truyện, không việc phụ / cửa hàng.
import { beforeAll, describe, expect, it } from "vitest";
import { adoptTiledMapFiles } from "./map-files";
import { LINH_VIEN_SON_ID, getMap, type GameMap } from "./map";
import { npcsOfMap } from "./npcs";
import { QUESTS } from "./quests";

let map: GameMap;
beforeAll(() => {
  adoptTiledMapFiles();
  map = getMap(LINH_VIEN_SON_ID)!;
});

describe("Thính Kinh Trạm (#2499)", () => {
  it("hai NPC đứng trong trấn, ô đi được, không đè điểm hồi sinh và không đè nhau", () => {
    const npcs = npcsOfMap(LINH_VIEN_SON_ID);
    expect(npcs).toHaveLength(2);
    for (const n of npcs) {
      expect(map.inTown(n.x, n.y), `${n.id} trong trấn`).toBe(true);
      expect(map.circleBlocked(n.x, n.y, 14), `${n.id} không chạm vật chặn`).toBe(false);
      expect(Math.hypot(n.x - map.townPx.x, n.y - map.townPx.y), n.id).toBeGreaterThan(48);
    }
    const [a, b] = npcs;
    expect(Math.hypot(a!.x - b!.x, a!.y - b!.y)).toBeGreaterThan(64);
  });

  it("chỉ lời thoại: không việc phụ nào giao / nhận ở hai NPC, mỗi người 4-5 dòng", () => {
    for (const n of npcsOfMap(LINH_VIEN_SON_ID)) {
      expect(
        QUESTS.filter((q) => q.giver === n.id),
        n.id,
      ).toEqual([]);
      expect(n.dialog.length, n.id).toBeGreaterThanOrEqual(4);
      expect(n.dialog.length, n.id).toBeLessThanOrEqual(5);
    }
  });
});
