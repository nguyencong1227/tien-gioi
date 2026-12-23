// Tranh Cường Trạm (Liệt Hổ Hoang, #2496): hai NPC trạm ở đất Hổ tộc. Giữ: NPC đứng trong trấn, ô đi được, KHÔNG đè điểm hồi sinh (`townPx`), cách nhau > 64 px.
import { beforeAll, describe, expect, it } from "vitest";
import { adoptTiledMapFiles } from "./map-files";
import { LIET_HO_HOANG_ID, getMap, type GameMap } from "./map";
import { NPCS } from "./npcs";

const NPC_IDS = ["tram_truong_tranh_cuong", "tho_san_tranh_cuong"] as const;

let map: GameMap;
beforeAll(() => {
  adoptTiledMapFiles();
  map = getMap(LIET_HO_HOANG_ID)!;
});

describe("NPC Tranh Cường Trạm", () => {
  const npcs = () => NPC_IDS.map((id) => NPCS.find((n) => n.id === id)!);

  it("có đúng hai NPC của Liệt Hổ Hoang, mỗi người đủ tên / danh xưng / lời thoại", () => {
    expect(NPCS.filter((n) => n.mapId === LIET_HO_HOANG_ID).map((n) => n.id)).toEqual([...NPC_IDS]);
    for (const n of npcs()) {
      expect(n.name.length).toBeGreaterThan(0);
      expect(n.title.length).toBeGreaterThan(0);
      expect(n.dialog.length).toBeGreaterThanOrEqual(4);
    }
  });

  it("đứng TRONG trấn, ô đi được, không đè điểm hồi sinh (cách tâm > 48 px) và cách nhau > 64 px", () => {
    for (const n of npcs()) {
      expect(map.inTown(n.x, n.y), `${n.id} trong trấn`).toBe(true);
      expect(map.circleBlocked(n.x, n.y, 14), `${n.id} thân không chạm vật chặn`).toBe(false);
      expect(
        Math.hypot(n.x - map.townPx.x, n.y - map.townPx.y),
        `${n.id} cách tâm trấn`,
      ).toBeGreaterThan(48);
    }
    const [a, b] = npcs();
    expect(Math.hypot(a.x - b.x, a.y - b.y), "hai NPC cách nhau").toBeGreaterThan(64);
  });
});
