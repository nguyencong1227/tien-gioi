// Nhà và tường khu dân cư (`MapDef.walls`, mục 114, #3175): quái thấy chúng y như thấy tường cây, không tìm đường xuyên nhà.
import { describe, expect, it } from "vitest";
import { MONSTER_BY_ID, PLAYER_RADIUS, TILE, type GameMap } from "@tien-gioi/shared";
import { squareFree, findPath } from "./nav";
import { flatMap, paint } from "./nav-test-helpers";
import { tickMonsters } from "./monsters";
import { addMonster, addPlayer, makeWorld } from "./test-helpers";

/** Tường dọc cột 20, hở hàng 24..28. */
const TUONG = { x: 20, y: 1, w: 1, h: 23 };
const nha = () => flatMap(40, 30, undefined, [TUONG]);
const cay = () => {
  const m = flatMap(40, 30);
  paint(m, 20, 1, 20, 23);
  return m;
};

describe("tìm đường thấy nhà và tường (`walls`)", () => {
  it("chỗ thông giống hệt tường cây cùng ô, với mọi cỡ thân", () => {
    const a = nha();
    const b = cay();
    let chan = 0;
    for (const r of [8, 16, 32])
      for (let y = 40; y < 28 * TILE; y += 12)
        for (let x = 17 * TILE; x < 24 * TILE; x += 4) {
          const thong = squareFree(a, x, y, r);
          if (thong !== squareFree(b, x, y, r)) expect.fail(`lệch ở ${x},${y} cỡ ${r}`);
          if (!thong) chan++;
        }
    expect(chan).toBeGreaterThan(100);
  });

  it("đường A* trùng đường vòng qua tường cây, không điểm nào trong nhà", () => {
    const tim = (m: GameMap) => findPath(m, 16, 520, 400, 760, 400, 20)!;
    const a = tim(nha());
    expect(a.reached).toBe(true);
    expect([...a.pts]).toEqual([...tim(cay()).pts]);
    let sau = 0;
    for (let i = 1; i < a.pts.length; i += 2) sau = Math.max(sau, a.pts[i]!);
    expect(sau).toBeGreaterThan(24 * TILE); // xuống tận chỗ hở
  });

  it("quái đuổi người đứng sau nhà: đi vòng và tới tầm đánh, không lúc nào đứng trong tường", () => {
    const map = nha();
    const { w } = makeWorld(map);
    w.now = 10_000;
    const def = MONSTER_BY_ID["hac_giao"]!;
    const { m } = addMonster(w, "hac_giao", 520, 400);
    const { p } = addPlayer(w, "p1");
    p.x = p.px = 760;
    p.y = p.py = 400;
    p.hp = p.maxHp = 1_000_000_000;
    const tam = def.attackRange + PLAYER_RADIUS;
    let t = 0;
    for (; t < 20_000 && Math.hypot(m.x - p.x, m.y - p.y) > tam; t += 50) {
      w.now += 50;
      tickMonsters(w, 0.05);
      expect(map.isBlockedPx(m.x, m.y)).toBe(false);
    }
    expect(t).toBeLessThan(20_000);
  });
});
