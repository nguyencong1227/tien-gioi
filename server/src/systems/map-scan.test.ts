import { describe, expect, it } from "vitest";
import {
  GameMap,
  T,
  TILE,
  formatTiledJson,
  mapDefFromTiled,
  type PortalDef,
  type TiledMap,
} from "@tien-gioi/shared";
import {
  SCAN_STYLES,
  SCAN_TEMPLATE,
  bakeNewMapFile,
  findPortalPairs,
  placePortal,
  reachableFromTown,
  scanSeed,
  scanSeeds,
  styleScore,
  templateDef,
} from "./map-scan";
import { isHandEditedTiled } from "./map-hand-edited";

const SEED = 20292497;
const SOUTH = {
  id: "kt_nam",
  name: "Hồi Điện Quan",
  toMap: "u_hon_dien",
  toPortal: "u_hon_dien_bac",
};
const NORTH = { id: "kt_bac", name: "Vọng Môn Quan", toMap: "thien_mon_ha", toPortal: "tmh_nam" };

describe("map-scan: quét seed", () => {
  it("scanSeed tất định: cùng seed cho cùng số đo, tỉ lệ trong [0, 1]", () => {
    const a = scanSeed(SEED);
    expect(scanSeed(SEED)).toEqual(a);
    for (const k of ["water", "sand", "rock", "tree", "connected"] as const) {
      expect(a[k]).toBeGreaterThanOrEqual(0);
      expect(a[k]).toBeLessThanOrEqual(1);
    }
    expect(a.connected).toBeGreaterThan(0.9);
    expect(a.connected).toBeLessThan(1); // có ô đi được nhưng bị nước / đá / cây bao kín: đếm liên thông phải thấy
    // số đo khớp đếm tay trên GameMap thật
    const m = new GameMap(templateDef(SEED));
    const trees = m.tiles.filter((t) => t === T.Tree).length;
    expect(a.tree).toBeCloseTo(trees / m.tiles.length, 10);
  });

  it("styleScore: seed kém liên thông bị loại, lệch càng ít điểm càng thấp", () => {
    const style = SCAN_STYLES.kiem!;
    const base = { seed: 1, water: 0.02, sand: 0.015, rock: 0.07, tree: 0.16, connected: 0.99 };
    expect(styleScore(base, style)).toBe(0);
    expect(styleScore({ ...base, tree: 0.1 }, style)).toBeGreaterThan(0);
    expect(styleScore({ ...base, connected: 0.5 }, style)).toBe(Infinity);
  });

  it("scanSeeds: trả seed tăng dần theo độ lệch, mỗi seed đều có cặp ô đường ở cả hai hàng cổng", () => {
    const style = SCAN_STYLES.kiem!;
    const rows = scanSeeds(20292490, 20, style, 3);
    expect(rows.length).toBeGreaterThan(0);
    const scores = rows.map((r) => styleScore(r, style));
    expect([...scores].sort((a, b) => a - b)).toEqual(scores);
    for (const r of rows) {
      const m = new GameMap(templateDef(r.seed));
      expect(findPortalPairs(m, "south").length).toBeGreaterThan(0);
      expect(findPortalPairs(m, "north").length).toBeGreaterThan(0);
    }
  });
});

describe("map-scan: cổng", () => {
  it("findPortalPairs: hai cột liền nhau đều là đường đất đi tới được từ trạm, gần tâm trước", () => {
    const m = new GameMap(templateDef(SEED));
    const seen = reachableFromTown(m);
    for (const side of ["south", "north"] as const) {
      const row = side === "south" ? SCAN_TEMPLATE.southRow : SCAN_TEMPLATE.northRow;
      const cols = findPortalPairs(m, side);
      expect(cols.length).toBeGreaterThan(0);
      for (const c of cols) {
        for (const x of [c, c + 1]) {
          expect(m.tiles[row * m.def.w + x]).toBe(T.Dirt);
          expect(seen[row * m.def.w + x]).toBe(1);
        }
      }
      const d = cols.map((c) => Math.abs(c - m.def.town.cx));
      expect([...d].sort((a, b) => a - b)).toEqual(d);
    }
  });

  it("findPortalPairs: seed có nhiều cặp thì cặp gần tâm bản đồ đứng đầu (đường rộng ba ô cho hai cặp lệch nhau)", () => {
    let nhieuCap = 0;
    for (let seed = 20292490; seed < 20292790; seed++) {
      const m = new GameMap(templateDef(seed));
      for (const side of ["south", "north"] as const) {
        const cols = findPortalPairs(m, side);
        const d = cols.map((c) => Math.abs(c - m.def.town.cx));
        expect(
          [...d].sort((a, b) => a - b),
          `seed ${seed} ${side}`,
        ).toEqual(d);
        if (cols.length >= 2) nhieuCap++;
      }
    }
    // không có ca nhiều cặp thì ca này không kiểm được gì: bộ sinh đổi (đường luôn hai ô) thì sửa số seed / bỏ ca
    expect(nhieuCap).toBeGreaterThan(0);
  });

  it("placePortal: cổng ở ranh hai cột, chỗ xuất hiện ngoài r trong safeR về phía trong, GameMap dựng được", () => {
    const m = new GameMap(templateDef(SEED));
    const col = findPortalPairs(m, "south")[0]!;
    const p = placePortal(SEED, "south", col, SOUTH) as PortalDef;
    expect(p).toBeDefined();
    expect(p.x).toBe((col + 1) * TILE);
    expect(p.y).toBe((SCAN_TEMPLATE.southRow + 0.5) * TILE);
    const d = Math.hypot(p.spawn.x - p.x, p.spawn.y - p.y);
    expect(d).toBeGreaterThan(p.r);
    expect(d).toBeLessThanOrEqual(p.safeR);
    expect(p.spawn.y).toBeLessThan(p.y); // cổng nam: vào phía bắc (trong bản đồ)
    const north = placePortal(SEED, "north", findPortalPairs(m, "north")[0]!, NORTH) as PortalDef;
    expect(north.spawn.y).toBeGreaterThan(north.y); // cổng bắc: vào phía nam
    expect(() => new GameMap(templateDef(SEED, { portals: [p, north] }))).not.toThrow();
  });

  it("placePortal: cột không phải đường (đá / nước) thì không có chỗ hợp lệ", () => {
    // cột 1 sát viền núi: chỗ xuất hiện luôn rơi vào ô chặn hoặc ngoài khu an toàn
    expect(placePortal(SEED, "south", 0, SOUTH)).toBeUndefined();
  });
});

describe("map-scan: tệp soạn", () => {
  const spec = {
    id: "kiem_trach_thu",
    name: "Kiếm Trạch",
    townName: "Tiểu Phong Quan",
    wildName: "Kiếm Trạch",
    seed: SEED,
    south: SOUTH,
    north: NORTH,
  };

  it("bakeNewMapFile: có handEdited + monsterCap rỗng + đúng hai cổng; dựng lại từ tệp giống bản trong bộ nhớ", () => {
    const file = bakeNewMapFile(spec);
    expect(isHandEditedTiled(file)).toBe(true);
    const prop = (n: string) => file.properties?.find((p) => p.name === n)?.value;
    expect(prop("monsterCap")).toBe("{}");
    expect(prop("seed")).toBe(SEED);
    expect(prop("townName")).toBe("Tiểu Phong Quan");
    // đi qua JSON như tệp thật rồi đọc lại bằng đường nạp của game
    const reparsed = JSON.parse(formatTiledJson(file)) as TiledMap;
    const def = mapDefFromTiled(reparsed, TILE);
    const back = new GameMap(def);
    const mem = new GameMap(templateDef(SEED));
    expect(Array.from(back.tiles)).toEqual(Array.from(mem.tiles));
    expect(back.portals.map((p) => p.id)).toEqual(["kt_nam", "kt_bac"]);
    expect(back.portals[0]!.toPortal).toBe("u_hon_dien_bac");
    expect(back.monsterCap).toEqual({});
    expect(back.townName).toBe("Tiểu Phong Quan");
    expect(back.def.town).toEqual(mem.def.town);
  });

  it("bakeNewMapFile: bỏ cổng bắc thì tệp chỉ có cổng nam (bản đồ cuối của mạch)", () => {
    const file = bakeNewMapFile({ ...spec, north: undefined });
    const objs = file.layers.find((l) => l.type === "objectgroup")?.objects ?? [];
    expect(objs.filter((o) => o.class === "portal").map((o) => o.name)).toEqual(["kt_nam"]);
  });

  it("bakeNewMapFile: seed không phải số nguyên >= 0 (NaN từ `--seed abc`, số lẻ, âm, vô cực) thì ném lỗi, KHÔNG dựng tệp seed null", () => {
    for (const seed of [Number("abc"), 1.5, -1, Infinity])
      expect(() => bakeNewMapFile({ ...spec, seed }), String(seed)).toThrow(
        /seed phải là số nguyên/,
      );
  });

  it("giả định của công cụ: seed nào cũng có cặp ô đường liền nhau ở cả hai hàng cổng (đường tỏa ra từ trạm rộng hai ô)", () => {
    // Nếu bộ sinh đổi (đường hẹp một ô, lệch hàng...) thì `bakeNewMapFile` sẽ ném lỗi ở seed đó: test này báo sớm thay vì để người dùng quét mới biết.
    for (let seed = 20292490; seed < 20292790; seed++) {
      const m = new GameMap(templateDef(seed));
      expect(findPortalPairs(m, "south").length, `seed ${seed} nam`).toBeGreaterThan(0);
      expect(findPortalPairs(m, "north").length, `seed ${seed} bac`).toBeGreaterThan(0);
    }
  });
});
