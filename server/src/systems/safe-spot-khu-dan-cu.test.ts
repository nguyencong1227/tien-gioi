// Hồ sơ lưu trước khi có khu dân cư (mục 114, #3175): chỗ đứng cũ nay nằm trong nhà, tường hay gốc cây thì vào game phải được dời ra chỗ gần, đi lại được.
import { describe, expect, it } from "vitest";
import {
  GameMap,
  MAPS,
  NPC_RANGE,
  NPCS,
  PLAYER_RADIUS,
  TILE,
  getMap,
  type TownRect,
} from "@tien-gioi/shared";
import { adoptTiledMapFiles } from "@tien-gioi/shared/src/map-files";
import { safeSpot } from "./movement";
import { reachableFromTown } from "./walk-reach";

adoptTiledMapFiles();
const KHU = MAPS.filter((d) => d.walls).map((d) => d.id);

describe("hồ sơ cũ đứng trong nhà, tường của khu dân cư", () => {
  it.each(KHU)("%s: mọi ô tường đều dời ra chỗ gần, đi bộ tới được từ tâm trấn", (id) => {
    const map = getMap(id)!;
    let so = 0;
    for (const q of map.def.walls!)
      for (let y = q.y; y < q.y + q.h; y++)
        for (let x = q.x; x < q.x + q.w; x++) {
          const cho = safeSpot(map, (x + 0.5) * TILE, (y + 0.5) * TILE);
          const o = `ô ${x},${y}`;
          expect(cho.moved?.to, o).toBe("near");
          // ngoài vùng lõi chưa từng có hồ sơ cũ; sườn khe ở đó rộng tám ô
          const c = map.def.core;
          const moi = c && (x >= c.x + c.w || y >= c.y + c.h);
          expect(cho.moved!.dist, o).toBeLessThanOrEqual((moi ? 6 : 4) * TILE);
          expect(map.circleBlocked(cho.x, cho.y, PLAYER_RADIUS), o).toBe(false);
          expect(reachableFromTown(map, cho.x, cho.y), o).toBe(true);
          so++;
        }
    expect(so).toBeGreaterThan(50);
  });
});

/** NPC không có chỗ đứng nào vừa đi bộ tới được vừa trong tầm nói chuyện, và cổng không bước vào được hay hiện ra ở chỗ kẹt. */
function khongToi(map: GameMap): string[] {
  const loi: string[] = [];
  for (const n of NPCS.filter((n) => (n.mapId ?? "lac_ha") === map.def.id)) {
    let duoc = false;
    // đứng trong nửa tầm nói chuyện, không tính với qua tường sát mép tầm
    for (let a = 0; a < 16 && !duoc; a++)
      for (const r of [24, NPC_RANGE / 2]) {
        const x = n.x + Math.cos((a * Math.PI) / 8) * r;
        const y = n.y + Math.sin((a * Math.PI) / 8) * r;
        duoc ||= !map.circleBlocked(x, y, PLAYER_RADIUS) && reachableFromTown(map, x, y);
      }
    if (!duoc) loi.push(n.id);
  }
  for (const p of map.portals)
    for (const q of [p, p.spawn])
      if (map.circleBlocked(q.x, q.y, PLAYER_RADIUS) || !reachableFromTown(map, q.x, q.y))
        loi.push(`cổng ${p.id}`);
  return loi;
}

describe("đồ to trong trấn chặn đường (#3363)", () => {
  it.each(KHU)("%s: từ điểm vào trấn vẫn tới được mọi NPC và mọi cổng", (id) => {
    expect(khongToi(getMap(id)!)).toEqual([]);
  });

  it("bộ dò có răng: vây kín một NPC thì báo đúng người đó", () => {
    const { def } = getMap("lac_ha")!;
    const vay = (x: number, y: number): TownRect[] => {
      const [a, b] = [Math.floor(x / TILE), Math.floor(y / TILE)];
      return [
        { x: a - 3, y: b - 3, w: 7, h: 1 },
        { x: a - 3, y: b + 3, w: 7, h: 1 },
        { x: a - 3, y: b - 2, w: 1, h: 5 },
        { x: a + 3, y: b - 2, w: 1, h: 5 },
      ];
    };
    const them = (w: TownRect[]) => new GameMap({ ...def, walls: [...def.walls!, ...w] });
    const n = NPCS.find((q) => q.id === "duoc_su")!;
    expect(khongToi(them(vay(n.x, n.y)))).toContain("duoc_su");
    expect(khongToi(them([]))).toEqual([]);
  });

  it.each([
    ["lac_ha", 45, 53, "lò rèn"],
    ["lac_ha", 33, 58, "sạp vải"],
    ["u_hon_dien", 61, 95, "bia"],
    ["han_van", 69, 112, "chuông"],
    ["liet_ho_hoang", 76, 100, "lò rèn"],
    ["ma_xa_hoang", 68, 97, "vòng hương"],
  ])("%s ô %i,%i (%s) nay chặn; hồ sơ lưu ở đó được dời ra ngay cạnh", (id, x, y) => {
    const map = getMap(id)!;
    expect(map.isBlockedPx((x + 0.5) * TILE, (y + 0.5) * TILE)).toBe(true);
    const cho = safeSpot(map, (x + 0.5) * TILE, (y + 0.5) * TILE);
    expect(cho.moved?.to).toBe("near");
    expect(cho.moved!.dist).toBeLessThanOrEqual(2 * TILE);
    expect(reachableFromTown(map, cho.x, cho.y)).toBe(true);
  });

  it("Hàn Vân ô 59,97: vũng nước không thấy được nay đi qua được", () => {
    expect(getMap("han_van")!.isBlockedPx(59.5 * TILE, 97.5 * TILE)).toBe(false);
  });

  it("U Hồn Điện: đi thẳng qua lòng cổng bắc được ở cả năm cột (#3366)", () => {
    const map = getMap("u_hon_dien")!;
    for (let x = 63; x <= 67; x++) {
      let p = { x: (x + 0.5) * TILE, y: 91.5 * TILE };
      for (let i = 0; i < 32; i++) p = map.moveWithCollision(p.x, p.y, 0, -6, PLAYER_RADIUS);
      expect({ cot: x, x: p.x, y: p.y }).toEqual({ cot: x, x: (x + 0.5) * TILE, y: 85.5 * TILE });
    }
  });
});
