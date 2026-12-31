import { describe, expect, it } from "vitest";
import { PLAYER_RADIUS, getMap } from "@tien-gioi/shared";
import { adoptTiledMapFiles } from "@tien-gioi/shared/src/map-files";
import { WorldRoom } from "./WorldRoom";

describe("persist(at): toạ độ đích không được làm tròn vào tường", () => {
  it("điểm số thực hợp lệ sát tường trong trấn Lạc Hà vẫn hợp lệ sau khi lưu", async () => {
    adoptTiledMapFiles(); // máy chủ thật dùng bản đồ từ tệp Tiled (nạp ở `defineRooms`)
    const map = getMap("lac_ha")!;
    const at = { mapId: "lac_ha", x: 1473, y: 1428.8 };
    // tiền đề (đỏ CI 6df66e04e / d0d8de514): điểm thật đứng được, làm tròn thường thì không
    expect(map.circleBlocked(at.x, at.y, PLAYER_RADIUS)).toBe(false);
    expect(map.circleBlocked(Math.round(at.x), Math.round(at.y), PLAYER_RADIUS)).toBe(true);

    let saved: { x: number; y: number } | undefined;
    const room = {
      world: { map, runId: null, now: 0 },
      mapId: "lac_ha",
      players: { save: async (rec: { x: number; y: number }) => void (saved = rec) },
      hub: { writes: { begin: () => () => {} } },
    };
    const player = { realm: 1, tier: 0, exp: 0 };
    const ctrl = { save: {}, life: { playMs: 0 }, travelling: false };
    const persist = (
      WorldRoom.prototype as unknown as Record<string, (...args: unknown[]) => Promise<void>>
    ).persist!;
    await persist.call(room, player, ctrl, at);

    expect(saved).toBeDefined();
    expect(map.circleBlocked(saved!.x, saved!.y, PLAYER_RADIUS)).toBe(false);
    expect(Math.hypot(saved!.x - at.x, saved!.y - at.y)).toBeLessThan(1.5);
  });
});
