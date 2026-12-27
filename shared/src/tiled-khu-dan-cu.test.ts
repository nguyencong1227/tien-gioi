// Khu dân cư trong tệp Tiled (mục 114, #3175): thuộc tính bản đồ `townZone` và `walls`.
import { describe, expect, it } from "vitest";
import {
  GameMap,
  MAPS,
  PROCEDURAL_MAPS,
  T,
  TILE,
  adoptTiledMaps,
  getMap,
  type MapDef,
} from "./map";
import { bakeTiledMap } from "./tiled-bake";
import { mapDefFromTiled, tiledViolations, type TiledMap } from "./tiled";

const W = 40;
const def: MapDef = {
  id: "mau_khu",
  name: "Mẫu",
  seed: 1,
  w: W,
  h: W,
  town: {
    cx: 20,
    cy: 20,
    r: 3,
    zone: [
      { x: 14, y: 16, w: 14, h: 8 },
      { x: 14, y: 24, w: 5, h: 4 },
    ],
  },
  walls: [
    { x: 15, y: 17, w: 3, h: 2 },
    { x: 26, y: 16, w: 1, h: 8 },
  ],
  tiles: new Uint8Array(W * W).fill(T.Grass),
};
const tep = (): TiledMap => structuredClone(bakeTiledMap(new GameMap(def)));
const dat = (name: string, value: string | number): TiledMap => {
  const m = tep();
  m.properties = m.properties!.map((p) => (p.name === name ? { name, value } : p));
  return m;
};

describe("khu dân cư trong tệp Tiled", () => {
  it("ghi ra tệp rồi đọc lại cho đúng vùng trấn, tường và va chạm", () => {
    const d = mapDefFromTiled(tep(), TILE);
    expect(d.town).toEqual(def.town);
    expect(d.walls).toEqual(def.walls);
    const [a, b] = [new GameMap(def), new GameMap(d)];
    let chan = 0;
    for (let y = 0; y < W; y++)
      for (let x = 0; x < W; x++) {
        expect(b.tileBlocked(x, y)).toBe(a.tileBlocked(x, y));
        const [px, py] = [(x + 0.5) * TILE, (y + 0.5) * TILE];
        expect(b.inTown(px, py)).toBe(a.inTown(px, py));
        if (b.tileBlocked(x, y)) chan++;
      }
    expect(chan).toBe(3 * 2 + 8);
  });

  it("tệp không khai thì vẫn trấn tròn, không tường", () => {
    const m = tep();
    m.properties = m.properties!.filter((p) => p.name !== "townZone" && p.name !== "walls");
    const d = mapDefFromTiled(m, TILE);
    expect(d.town).toEqual({ cx: 20, cy: 20, r: 3 });
    expect("walls" in d).toBe(false);
  });

  it.each(["townZone", "walls"])("%s sai dạng bị báo lỗi, có tên thuộc tính", (ten) => {
    for (const v of [
      5,
      "",
      "{}",
      "[]",
      "[[1,2,3]]",
      "[[1,2,3,4,5]]",
      "[[1.5,2,3,4]]",
      '[["1",2,3,4]]',
    ])
      expect(tiledViolations(dat(ten, v)).join("\n"), String(v)).toContain(`${ten} không hợp lệ`);
    expect(tiledViolations(dat(ten, "[[14,16,14,8]]"))).toEqual([]);
  });

  it("nhận tệp có khu dân cư: `getMap` thấy tường và vùng, sổ đăng ký không phải khai", () => {
    const id = MAPS[0]!.id;
    const cu = bakeTiledMap(getMap(id)!);
    const { cx, cy } = getMap(id)!.def.town;
    const moi = structuredClone(cu);
    moi.properties!.push(
      { name: "townZone", value: JSON.stringify([[cx - 12, cy - 6, 24, 12]]) },
      { name: "walls", value: JSON.stringify([[cx + 3, cy + 3, 1, 1]]) },
    );
    try {
      adoptTiledMaps({ [id]: moi });
      const m = getMap(id)!;
      expect(m.tileBlocked(cx + 3, cy + 3)).toBe(true);
      expect(m.inTown((cx + 11) * TILE, cy * TILE)).toBe(true);
    } finally {
      adoptTiledMaps({ [id]: cu });
    }
    expect(getMap(id)!.def.town.zone).toBeUndefined();
    expect(getMap(id)!.def.walls).toBeUndefined();
  });

  it("khai vùng trấn / tường ở sổ đăng ký thì báo lỗi, không bỏ lặng lẽ", () => {
    const goc = PROCEDURAL_MAPS[0]! as { walls?: unknown };
    const tepCu = { [PROCEDURAL_MAPS[0]!.id]: bakeTiledMap(getMap(PROCEDURAL_MAPS[0]!.id)!) };
    try {
      goc.walls = [{ x: 1, y: 1, w: 1, h: 1 }];
      expect(() => adoptTiledMaps(tepCu)).toThrow("sổ đăng ký");
    } finally {
      delete goc.walls;
    }
    expect(() => adoptTiledMaps(tepCu)).not.toThrow();
  });
});
