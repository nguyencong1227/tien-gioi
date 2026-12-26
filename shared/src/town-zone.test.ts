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
} from "./map";
import { bakeTiledMap } from "./tiled-bake";

/** Bản đồ mẫu có trấn hình chữ L (hai hình chữ nhật), rộng hơn bán kính `r`. */
const def = (town: Partial<MapDef["town"]> = {}): MapDef => ({
  ...DEFAULT_MAP.def,
  id: "mau_tran",
  w: 64,
  h: 64,
  portals: [],
  props: [],
  lair: undefined,
  town: {
    cx: 30,
    cy: 30,
    r: 5,
    zone: [
      { x: 20, y: 26, w: 24, h: 10 },
      { x: 20, y: 36, w: 8, h: 12 },
    ],
    ...town,
  },
});
const at = (t: number) => t * TILE;

describe("vùng trấn theo hình (mục 114, #3174)", () => {
  const m = new GameMap(def());

  it("trong vùng là trấn dù xa tâm hơn r; góc lõm chữ L và chỗ trong r nhưng ngoài vùng thì không", () => {
    expect(m.inTown(at(43), at(27))).toBe(true); // 13 ô cách tâm
    expect(m.inTown(at(21), at(47))).toBe(true);
    expect(m.inTown(at(40), at(44))).toBe(false); // góc lõm
    expect(m.inTown(at(30), at(25.5))).toBe(false); // cách tâm 4,5 ô < r nhưng ngoài vùng
    expect(m.inSafe(at(40), at(44))).toBe(false);
  });

  it("pad nới đều quanh vùng, góc tính theo khoảng cách tròn", () => {
    expect(m.inTown(at(44) + 16, at(30), 16)).toBe(true);
    expect(m.inTown(at(44) + 17, at(30), 16)).toBe(false);
    expect(m.inTown(at(44) + 16, at(26) - 16, 16)).toBe(false); // chéo góc: cách ~22,6 px
    expect(m.inTown(at(44) + 16, at(26) - 16, 23)).toBe(true);
  });

  it("địa hình trong vùng đi được, không còn sân đá tròn", () => {
    for (const q of m.def.town.zone!)
      for (let y = q.y; y < q.y + q.h; y++)
        for (let x = q.x; x < q.x + q.w; x++) expect(m.tileAt(x, y)).not.toBe(T.Water);
    let stone = 0;
    for (let y = 26; y < 36; y++)
      for (let x = 20; x < 44; x++) if (m.tileAt(x, y) === T.Stone) stone++;
    expect(stone).toBe(0);
    expect(m.circleBlocked(at(43), at(27), 12)).toBe(false);
  });

  it("vùng sai bị từ chối khi dựng bản đồ", () => {
    const bad = (zone: NonNullable<MapDef["town"]["zone"]>) => () => new GameMap(def({ zone }));
    expect(bad([{ x: 20.5, y: 26, w: 20, h: 10 }])).toThrow(/nguyên/);
    expect(bad([{ x: 20, y: 26, w: 0, h: 10 }])).toThrow(/nguyên/);
    expect(bad([{ x: 0, y: 26, w: 40, h: 10 }])).toThrow(/nằm gọn/);
    expect(bad([{ x: 20, y: 26, w: 44, h: 10 }])).toThrow(/nằm gọn/);
    expect(bad([{ x: 2, y: 2, w: 5, h: 5 }])).toThrow(/không chứa tâm/);
    expect(bad([])).toThrow(/không chứa tâm/);
  });

  it("hang trùm phải tránh cả vùng, không chỉ vòng tròn r", () => {
    const lair = (cx: number, cy: number) => () =>
      new GameMap({ ...def(), lair: { cx, cy, r: 3 } });
    expect(lair(48, 30)).toThrow(/quá gần/); // 18 ô cách tâm nhưng sát mép vùng
    expect(lair(52, 52)).not.toThrow();
  });

  it("bản đồ không khai zone giữ nguyên hình tròn", () => {
    expect(DEFAULT_MAP.def.town.zone).toBeUndefined();
    const t = DEFAULT_MAP.townPx;
    expect(DEFAULT_MAP.inTown(t.x + t.r, t.y)).toBe(true);
    expect(DEFAULT_MAP.inTown(t.x + t.r + 1, t.y)).toBe(false);
    expect(DEFAULT_MAP.inTown(t.x + t.r * 0.8, t.y + t.r * 0.8)).toBe(false);
  });

  it("độ nguy hiểm đo từ mép vùng, không từ vòng tròn r", () => {
    expect(m.dangerAt(at(43), at(27))).toBe(0); // trong vùng dù 13 ô cách tâm
    expect(m.dangerAt(at(44), at(30))).toBe(0);
    const near = m.dangerAt(at(48), at(30)); // 4 ô ngoài mép đông; nửa cạnh 32 ô - r 5 = 27 ô
    expect(near).toBeCloseTo(4 / 27, 5);
    expect(m.dangerRadius(0)).toBeCloseTo(Math.sqrt((24 * 10 + 8 * 12) / Math.PI) * TILE, 5);
  });

  it("nạp từ tệp Tiled vẫn giữ vùng trấn khai ở sổ đăng ký", () => {
    const list = MAPS as MapDef[];
    const i = list.findIndex((d) => d.id === DEFAULT_MAP_ID);
    const goc = list[i]!;
    const file = bakeTiledMap(getMap(DEFAULT_MAP_ID)!);
    const { cx, cy } = goc.town;
    const zone = [{ x: cx - 12, y: cy - 6, w: 24, h: 12 }];
    try {
      list[i] = { ...goc, town: { ...goc.town, zone } };
      adoptTiledMaps({ [DEFAULT_MAP_ID]: file });
      const nap = getMap(DEFAULT_MAP_ID)!;
      expect(nap.def.town.zone).toEqual(zone);
      expect(nap.inTown((cx + 11) * TILE, cy * TILE)).toBe(true);
    } finally {
      list[i] = goc;
      adoptTiledMaps({ [DEFAULT_MAP_ID]: file });
    }
  });
});
