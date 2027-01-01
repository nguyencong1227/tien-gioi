import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { CROWD_MAX_FACTOR, crowdFactor } from "./crowd";
import {
  adoptTiledMaps,
  GameMap,
  getMap,
  MAP_BY_ID,
  MAPS,
  MO_RONG_BAN_DO,
  PROCEDURAL_MAPS,
  T,
  TILE,
  type MapDef,
  type OuterZoneDef,
} from "./map";
import { bakeTiledMap } from "./tiled-bake";

const co = (w: number): Uint8Array =>
  Uint8Array.from({ length: w * w }, (_, i) =>
    i % w === 0 || i % w === w - 1 || i < w || i >= w * (w - 1) ? T.Rock : T.Grass,
  );
const def = (w: number, them: Partial<MapDef> = {}): MapDef => ({
  id: "mau_rong",
  name: "Mẫu",
  seed: 1,
  w,
  h: w,
  town: { cx: 20, cy: 20, r: 4 },
  tiles: co(w),
  ...them,
});
const CORE = { x: 0, y: 0, w: 40, h: 40 };
const vung = (them: Partial<OuterZoneDef> = {}): OuterZoneDef => ({
  monster: "lang",
  shape: "rect",
  x: 45 * TILE,
  y: 5 * TILE,
  w: 10 * TILE,
  h: 10 * TILE,
  count: 5,
  ...them,
});
const dung = (them: Partial<MapDef>) => () => new GameMap(def(64, { core: CORE, ...them }));

describe("vùng lõi (mục 131)", () => {
  const cu = new GameMap(def(40));
  const moi = new GameMap(def(64, { core: CORE }));

  it("nới bản đồ có core thì độ nguy hiểm và vòng nguy hiểm ở phần cũ giữ nguyên", () => {
    for (let y = 16; y < 40 * TILE; y += 3 * TILE)
      for (let x = 16; x < 40 * TILE; x += 3 * TILE)
        expect(moi.dangerAt(x, y), `${x},${y}`).toBe(cu.dangerAt(x, y));
    expect(moi.dangerRadius(0.5)).toBe(cu.dangerRadius(0.5));
  });

  it("inCore đúng ở mép, ra ngoài lõi độ nguy hiểm tăng tiếp tới trần 1", () => {
    expect(moi.inCore(40 * TILE, 20 * TILE)).toBe(false);
    expect(moi.inCore(40 * TILE - 1, 20 * TILE)).toBe(true);
    expect(cu.inCore(40 * TILE, 20 * TILE)).toBe(true);
    expect(cu.corePx).toEqual({ x: 0, y: 0, w: 40 * TILE, h: 40 * TILE });
    expect(moi.dangerAt(63 * TILE, 20 * TILE)).toBe(1);
  });

  it("core sai thì không dựng được", () => {
    for (const core of [
      { x: 0, y: 0, w: 65, h: 40 },
      { x: -1, y: 0, w: 40, h: 40 },
      { x: 0, y: 0, w: 39.5, h: 40 },
      { x: 24, y: 0, w: 40, h: 40 },
    ])
      expect(dung({ core }), JSON.stringify(core)).toThrow(/core/);
  });
});

describe("vùng quái mở rộng và điểm dịch chuyển", () => {
  it("vùng hợp lệ dựng được, không đổi monsterCap hay spawnZones", () => {
    const m = dung({ outerZones: [vung()] })();
    expect(m.outerZones).toHaveLength(1);
    expect(m.spawnZonesOf("lang")).toHaveLength(0);
  });

  it("vùng sai thì không dựng được", () => {
    expect(() => new GameMap(def(64, { outerZones: [vung()] }))).toThrow(/core/);
    expect(dung({ outerZones: [vung({ x: 39 * TILE })] })).toThrow(/ngoài vùng lõi/);
    expect(dung({ outerZones: [vung({ x: 60 * TILE })] })).toThrow(/trong bản đồ/);
    expect(dung({ outerZones: [vung({ count: 0 })] })).toThrow(/count/);
    expect(dung({ outerZones: [vung({ monster: "constructor" })] })).toThrow(/loại quái lạ/);
    expect(dung({ outerZones: [vung({ monster: "hac_giao" })] })).toThrow(/trùm/);
  });

  it("điểm dịch chuyển: tra theo id, id lạ là undefined, sai thì không dựng được", () => {
    const p = { id: "d1", name: "Một", x: 50 * TILE, y: 50 * TILE };
    const m = dung({ waypoints: [p] })();
    expect(m.waypoint("d1")).toEqual(p);
    expect(m.waypoint("d2")).toBeUndefined();
    expect(m.waypoint(1)).toBeUndefined();
    expect(dung({ waypoints: [p, p] })).toThrow(/trùng/);
    expect(dung({ waypoints: [{ ...p, x: 8 }] })).toThrow(/ô chặn/);
    expect(dung({ waypoints: [{ ...p, x: NaN }] })).toThrow(/hữu hạn/);
  });

  it("id điểm dịch chuyển không trùng giữa các bản đồ", () => {
    const ids = MAPS.flatMap((d) => (d.waypoints ?? []).map((w) => w.id));
    expect(new Set(ids).size).toBe(ids.length);
  });
});

describe("nhận tệp Tiled", () => {
  it("giữ core / outerZones / waypoints khai ở sổ đăng ký", () => {
    const sua = MAPS as MapDef[];
    const i = sua.findIndex((d) => d.id === "lac_ha");
    const them = {
      core: { x: 0, y: 0, w: sua[i]!.w, h: sua[i]!.h },
      outerZones: [],
      waypoints: [{ id: "d1", name: "Một", x: 100, y: 100 }],
    };
    sua[i] = { ...sua[i]!, ...them };
    const file = new URL("../maps/lac_ha.logic.json", import.meta.url);
    adoptTiledMaps({ lac_ha: JSON.parse(readFileSync(file, "utf8")) });
    expect(MAP_BY_ID.lac_ha).toMatchObject(them);
    expect(MAP_BY_ID.lac_ha!.tiles).toBeDefined();
  });

  it("phần mở rộng của Lạc Hà chỉ gắn khi tệp lớn hơn bản 96 x 96, và qua bộ kiểm của `GameMap`", () => {
    const goc = PROCEDURAL_MAPS.find((d) => d.id === "lac_ha")!;
    const nhan = (w: number) => {
      const sua = MAPS as MapDef[];
      sua[sua.findIndex((d) => d.id === "lac_ha")] = goc;
      adoptTiledMaps({ lac_ha: bakeTiledMap(new GameMap({ ...goc, w, h: w, tiles: co(w) })) });
      return getMap("lac_ha")!;
    };
    const nho = nhan(96);
    expect([nho.def.core, nho.outerZones, nho.waypoints]).toEqual([undefined, [], []]);
    const to = nhan(160);
    expect(to.def).toMatchObject(MO_RONG_BAN_DO.lac_ha!);
    expect(to.waypoints).toHaveLength(6);
    // đất mới không đông hơn phần cũ, không có loài nào ngoài ba loài quen của Lạc Hà
    const con = to.outerZones.reduce((n, z) => n + z.count, 0);
    const cu = Object.values(nho.monsterCap).reduce((a, b) => a + b, 0);
    expect(con / (160 * 160 - 96 * 96)).toBeLessThan(cu / (96 * 96));
    for (const z of to.outerZones) expect(["tho", "lang", "ho"]).toContain(z.monster);
    // Hắc Hổ bậc Trúc Cơ: chỉ ở Đồi Đá phía đông nam, không ở hai khu Luyện Khí giữa phía tây
    const ho = to.outerZones.filter((z) => z.monster === "ho");
    expect(ho.map((z) => [z.count, z.x > 96 * TILE])).toEqual([[6, true]]);
    // điểm dịch chuyển nhà nằm trong trấn, năm điểm kia ở đất mới
    expect(to.waypoints.map((p) => to.inCore(p.x, p.y))).toEqual([true, false, false, false, false, false]); // prettier-ignore
  });
});

describe.each([
  ["hac_phong", ["lang", "ho"]],
  ["am_suong", ["suong_ho", "thach_quy", "doc_thiem"]],
] as const)("phần mở rộng của %s (mục 144)", (id, loai) => {
  const goc = PROCEDURAL_MAPS.find((d) => d.id === id)!;
  const nhan = (w: number, h: number) => {
    const sua = MAPS as MapDef[];
    sua[sua.findIndex((d) => d.id === id)] = goc;
    const tiles = new Uint8Array(w * h).fill(T.Grass);
    adoptTiledMaps({ [id]: bakeTiledMap(new GameMap({ ...goc, w, h, tiles })) });
    return getMap(id)!;
  };

  it("cỡ cũ thì không gắn gì; cỡ 192 x 168 thì gắn đủ và qua bộ kiểm của `GameMap`", () => {
    const nho = nhan(goc.w, goc.h);
    expect([nho.def.core, nho.outerZones, nho.waypoints]).toEqual([undefined, [], []]);
    const to = nhan(192, 168);
    expect(to.def).toMatchObject(MO_RONG_BAN_DO[id]!);
    expect(to.def.core).toEqual({ x: 0, y: 0, w: goc.w, h: goc.h });
    expect(to.waypoints.map((p) => to.inCore(p.x, p.y))).toEqual([true, false, false, false, false, false]); // prettier-ignore
  });

  it("chỉ loài quen của bản đồ; năm khu, mật độ chung thưa hơn phần cũ, không khu nào đông hơn khu đông nhất của Lạc Hà", () => {
    const { core, outerZones } = MO_RONG_BAN_DO[id]!;
    const cu = Object.values(goc.monsterCap!).reduce((a, b) => a + b, 0) / (core!.w * core!.h);
    const khu = new Map<string, number>();
    for (const z of outerZones!) {
      expect(loai).toContain(z.monster);
      const k = [z.x, z.y, z.w, z.h].join();
      khu.set(k, (khu.get(k) ?? 0) + z.count);
    }
    expect(khu.size).toBe(5);
    const tong = [...khu.values()].reduce((a, b) => a + b, 0);
    expect(tong / (192 * 168 - core!.w * core!.h)).toBeLessThan(cu);
    for (const [k, n] of khu) {
      const [, , w, h] = k.split(",").map(Number) as [number, number, number, number];
      expect(n / ((Math.PI * w * h) / 4 / TILE ** 2), k).toBeLessThan(1.53 * cu); // Vườn Đào của Lạc Hà: 1,52 lần mật độ phần cũ
    }
  });
});

describe("quái theo số người", () => {
  it("tới 8 người là 1, tăng đều tới trần ở 20 người", () => {
    for (const n of [0, 1, 8, -3, NaN]) expect(crowdFactor(n)).toBe(1);
    expect(crowdFactor(14)).toBeCloseTo(1.7);
    expect(crowdFactor(20)).toBeCloseTo(CROWD_MAX_FACTOR);
    expect(crowdFactor(500)).toBeCloseTo(CROWD_MAX_FACTOR);
    expect(crowdFactor(9)).toBeGreaterThan(1);
  });
});
