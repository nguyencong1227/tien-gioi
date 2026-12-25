// Đảo bay đi lên được (#2989): ô trong `SKY_PIECES` khớp bản đồ, đi tới được từ trạm, chỉ lên bằng cầu ở bờ đông, không có ô đứng được nào lẻ loi trên hồ.
import { describe, expect, it } from "vitest";
import { adoptTiledMapFiles } from "./map-files";
import { PLAYER_RADIUS } from "./game";
import { BLOCKING, getMap, TILE } from "./map";
import { onSkyIsland, SKY_ISLAND_BLOCKED, SKY_ISLAND_TILES, SKY_PIECES } from "./sky-island";

adoptTiledMapFiles();
const map = getMap("thien_mon_ha")!;
const tiles = SKY_ISLAND_TILES.thien_mon_ha!;
const key = (x: number, y: number) => `${x},${y}`;
const walk = (x: number, y: number) => !BLOCKING.has(map.tileAt(x, y));
const DIRS = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
] as const;

/** Mọi ô đi được (4 hướng) từ `start`, có thể cấm một số ô. */
function flood(start: [number, number], banned: (x: number, y: number) => boolean = () => false) {
  const seen = new Set([key(...start)]);
  const q = [start];
  while (q.length) {
    const [x, y] = q.pop()!;
    for (const [dx, dy] of DIRS) {
      const nx = x + dx;
      const ny = y + dy;
      if (seen.has(key(nx, ny)) || !walk(nx, ny) || banned(nx, ny)) continue;
      seen.add(key(nx, ny));
      q.push([nx, ny]);
    }
  }
  return seen;
}

const town: [number, number] = [Math.floor(map.townPx.x / TILE), Math.floor(map.townPx.y / TILE)];

describe("đảo bay Thiên Môn Hạ (#2989)", () => {
  it("mọi ô đảo / cầu trong bản đồ đúng loại đã khai, không ô nào bị chặn", () => {
    // 71 ô đúng như bảng của J (#2992): đổi bố cục thì đổi cả hai nơi
    expect(tiles.length).toBe(71);
    for (const s of tiles) {
      expect(map.tileAt(s.x, s.y), key(s.x, s.y)).toBe(s.t);
      expect(walk(s.x, s.y)).toBe(true);
    }
    expect(onSkyIsland("thien_mon_ha", 35, 18)).toBe(true);
    expect(onSkyIsland("thien_mon_ha", 60, 60)).toBe(false);
    expect(onSkyIsland("lac_ha", 35, 16)).toBe(false);
  });

  it("đi từ trạm tới được MỌI ô đảo / cầu", () => {
    const seen = flood(town);
    expect(tiles.filter((s) => !seen.has(key(s.x, s.y)))).toEqual([]);
  });

  it("chỉ lên bằng cầu xích ở bờ đông: cắt cầu thì A, B, C đều tách khỏi trạm", () => {
    const cau = SKY_PIECES.thien_mon_ha!.find((p) => p.ten === "cau_xich")!;
    const seen = flood(town, (x, y) => x === cau.x && (y === cau.y || y === cau.y + 1));
    const con = tiles.filter((s) => s.x < cau.x && seen.has(key(s.x, s.y)));
    expect(con).toEqual([]);
  });

  it("không có lối tràn: chỉ đầu đông cầu xích chạm đất liền, mọi mảnh khác bốn phía là đảo hoặc nước", () => {
    const cau = SKY_PIECES.thien_mon_ha!.find((p) => p.ten === "cau_xich")!;
    const leaks: string[] = [];
    for (const s of tiles)
      for (const [dx, dy] of DIRS) {
        const x = s.x + dx;
        const y = s.y + dy;
        if (onSkyIsland("thien_mon_ha", x, y) || !walk(x, y)) continue;
        const onBridge = s.x >= cau.x && s.y >= cau.y && s.y <= cau.y + 1;
        // chỉ đầu đông cầu xích (cột 43-44) được kề đất liền
        if (!(onBridge && s.x >= 43)) leaks.push(`${key(s.x, s.y)} -> ${key(x, y)}`);
      }
    expect(leaks).toEqual([]);
  });

  it("ô bị vật chiếm trên đảo là nước (chặn đường) và không nằm trong ô đứng được", () => {
    const x = SKY_ISLAND_BLOCKED.thien_mon_ha!;
    expect(x.length).toBeGreaterThan(20);
    for (const c of x) {
      expect(walk(c.x, c.y), key(c.x, c.y)).toBe(false);
      expect(onSkyIsland("thien_mon_ha", c.x, c.y)).toBe(false);
    }
  });

  it("thân người (bán kính 11 px) đi lọt giữa mọi mối nối: cầu rộng 2 ô", () => {
    for (const p of SKY_PIECES.thien_mon_ha!.filter((p) => /cau|bac/.test(p.ten))) {
      const w = p.luoi[0]!.length;
      expect(Math.min(w, p.luoi.length), p.ten).toBeGreaterThanOrEqual(2);
    }
  });
});

describe("thân người đi lên đảo bằng đúng hàm va chạm của game (#2989)", () => {
  /** Đi thẳng từng chặng qua tâm các ô mốc, mỗi bước 8 px; trả chỗ đứng cuối. */
  const walkVia = (from: [number, number], ...marks: [number, number][]) => {
    const px = (c: number) => (c + 0.5) * TILE;
    let p = { x: px(from[0]), y: px(from[1]) };
    for (const [tx, ty] of marks)
      for (let i = 0; i < 400; i++) {
        const dx = px(tx) - p.x;
        const dy = px(ty) - p.y;
        const d = Math.hypot(dx, dy);
        if (d < 2) break;
        const k = Math.min(8, d) / d;
        p = map.moveWithCollision(p.x, p.y, dx * k, dy * k, PLAYER_RADIUS);
      }
    return [Math.floor(p.x / TILE), Math.floor(p.y / TILE)];
  };
  const ngaBa: [number, number][] = [
    [43, 24],
    [39, 24],
    [38, 23],
    [38, 19],
  ];

  it("bờ đông -> cầu xích -> B -> cầu mây -> A", () => {
    expect(walkVia([46, 24], ...ngaBa, [35, 18])).toEqual([35, 18]);
  });

  it("A -> cầu mây -> C", () => {
    expect(walkVia([46, 24], ...ngaBa, [33, 20], [32, 22], [29, 22])).toEqual([29, 22]);
  });

  it("không bước được xuống hồ từ mép đảo", () => {
    expect(walkVia([35, 18], [35, 30])[1]).toBeLessThanOrEqual(20);
  });
});
