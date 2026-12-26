import { describe, expect, it } from "vitest";
import {
  DEFAULT_MAP,
  DEFAULT_MAP_ID,
  GameMap,
  MAPS,
  T,
  TILE,
  adoptTiledMaps,
  getMap,
  type MapDef,
  type TownRect,
} from "./map";
import { bakeTiledMap } from "./tiled-bake";

const W = 40;
/** Bãi cỏ trống viền đá, trấn ở giữa, một căn nhà 5 x 3 ô ở (10, 10). */
const def = (walls: readonly TownRect[] | undefined, them: Partial<MapDef> = {}): MapDef => ({
  id: "mau_tuong",
  name: "Mẫu",
  seed: 1,
  w: W,
  h: W,
  town: { cx: 25, cy: 25, r: 4 },
  tiles: Uint8Array.from({ length: W * W }, (_, i) =>
    i % W === 0 || i % W === W - 1 || i < W || i >= W * (W - 1) ? T.Rock : T.Grass,
  ),
  walls,
  ...them,
});
const NHA = { x: 10, y: 10, w: 5, h: 3 };
const giua = (t: number) => (t + 0.5) * TILE;

describe("nhà và tường khu dân cư: `MapDef.walls` (mục 114, #3175)", () => {
  const m = new GameMap(def([NHA]));

  it("chặn đúng các ô của nhà, không lấn ô bên cạnh, không đổi nền", () => {
    for (let y = 8; y < 15; y++)
      for (let x = 8; x < 17; x++) {
        const trong = x >= 10 && x < 15 && y >= 10 && y < 13;
        expect(m.tileBlocked(x, y), `${x},${y}`).toBe(trong);
        expect(m.isBlockedPx(giua(x), giua(y)), `${x},${y}`).toBe(trong);
        expect(m.tileAt(x, y)).toBe(T.Grass);
      }
    expect(m.tiles).toEqual(new GameMap(def(undefined)).tiles);
  });

  it("ô nước, cây, đá và ngoài bản đồ vẫn chặn như trước", () => {
    const map = new GameMap(def([NHA]));
    for (const t of [T.Water, T.Tree, T.Rock]) {
      map.tiles[20 * W + 5] = t;
      expect(map.tileBlocked(5, 20)).toBe(true);
    }
    for (const [x, y] of [
      [-1, 11],
      [W, 11],
      [11, -1],
      [11, W],
    ] as const)
      expect(map.tileBlocked(x, y)).toBe(true);
  });

  it("đi vào tường thì dừng ở mép và trượt dọc theo tường", () => {
    let p = { x: giua(7), y: giua(11) };
    for (let i = 0; i < 60; i++) p = m.moveWithCollision(p.x, p.y, 6, 0, 11);
    expect(p.x + 11).toBeLessThan(10 * TILE);
    expect(p.x + 11).toBeGreaterThan(10 * TILE - 7);
    const q = m.moveWithCollision(p.x, p.y, 6, 5, 11);
    expect(q).toEqual({ x: p.x, y: p.y + 5 });
  });

  it("tường sai bị từ chối khi dựng bản đồ", () => {
    const thu =
      (q: TownRect, them: Partial<MapDef> = {}) =>
      () =>
        new GameMap(def([q], them));
    expect(thu({ x: 10.5, y: 10, w: 2, h: 2 })).toThrow(/nguyên/);
    expect(thu({ x: 10, y: 10, w: 0, h: 2 })).toThrow(/nguyên/);
    expect(thu({ x: 0, y: 10, w: 2, h: 2 })).toThrow(/nằm gọn/);
    expect(thu({ x: 10, y: 10, w: 2, h: 30 })).toThrow(/nằm gọn/);
    // tâm trấn là góc chung của bốn ô: bít một ô nào cũng làm người hồi sinh kẹt
    for (const [x, y] of [
      [24, 24],
      [25, 24],
      [24, 25],
      [25, 25],
    ] as const)
      expect(thu({ x, y, w: 1, h: 1 })).toThrow(/chặn tâm trấn/);
    expect(thu({ x: 26, y: 25, w: 1, h: 1 })).not.toThrow();
    expect(thu({ x: 10, y: 10, w: 1, h: 1 }, { lair: { cx: 10, cy: 10, r: 3 } })).toThrow(
      /chặn tâm hang/,
    );
  });

  it("cổng nằm trong tường bị từ chối", () => {
    const cong = {
      id: "c",
      name: "Cổng",
      x: giua(12),
      y: giua(11),
      r: 64,
      safeR: 192,
      spawn: { x: giua(12), y: giua(15) },
      toMap: DEFAULT_MAP_ID,
      toPortal: "x",
    };
    expect(() => new GameMap(def([NHA], { portals: [cong] }))).toThrow(/ô chặn/);
    expect(() => new GameMap(def([], { portals: [cong] }))).not.toThrow();
  });

  it("nhận tệp Tiled thì tường khai ở sổ đăng ký vẫn còn", () => {
    const list = MAPS as MapDef[];
    const i = list.findIndex((d) => d.id === DEFAULT_MAP_ID);
    const cu = list[i]!;
    const tep = bakeTiledMap(DEFAULT_MAP);
    // ô vốn đi được: ô chặn sẵn thì mất tường cũng không lộ
    const o = { x: cu.town.cx + 3, y: cu.town.cy + 3 };
    expect(getMap(DEFAULT_MAP_ID)!.tileBlocked(o.x, o.y)).toBe(false);
    try {
      list[i] = { ...cu, walls: [{ ...o, w: 1, h: 1 }] };
      adoptTiledMaps({ [DEFAULT_MAP_ID]: tep });
      expect(getMap(DEFAULT_MAP_ID)!.tileBlocked(o.x, o.y)).toBe(true);
    } finally {
      list[i] = cu;
      adoptTiledMaps({ [DEFAULT_MAP_ID]: tep });
    }
    expect(getMap(DEFAULT_MAP_ID)!.def.walls).toBeUndefined();
  });

  it("chưa bản đồ nào khai tường: bộ mảnh nằm chờ, game không đổi", () => {
    expect(MAPS.filter((d) => d.walls).map((d) => d.id)).toEqual([]);
  });
});
