import { GameMap, T, TILE, type MapDef } from "@tien-gioi/shared";
import { describe, expect, it } from "vitest";
import { nearWaypoint, spawnInitial, topUpMonsters, WAYPOINT_CLEAR_PX } from "./monsters";
import { addPlayer, makeWorld } from "./test-helpers";

const W = 128;
const CORE = { x: 0, y: 0, w: 64, h: 64 };
const WP = { id: "d1", name: "Một", x: 50 * TILE, y: 50 * TILE };
const def = (them: Partial<MapDef> = {}): MapDef => ({
  id: "mau_rong",
  name: "Mẫu",
  seed: 1,
  w: W,
  h: W,
  town: { cx: 20, cy: 20, r: 4 },
  tiles: Uint8Array.from({ length: W * W }, (_, i) =>
    i % W === 0 || i % W === W - 1 || i < W || i >= W * (W - 1) ? T.Rock : T.Grass,
  ),
  core: CORE,
  waypoints: [WP],
  monsterCap: { tho: 0, lang: 20, hac_giao: 1 },
  outerZones: [
    { monster: "lang", shape: "rect", x: 80 * TILE, y: 8 * TILE, w: 30 * TILE, h: 30 * TILE, count: 5 }, // prettier-ignore
  ],
  ...them,
});

function world(them: Partial<MapDef> = {}) {
  const h = makeWorld(new GameMap(def(them)));
  spawnInitial(h.w);
  return h;
}
type H = ReturnType<typeof world>;
const dem = (h: H, kind: string, outer: boolean) =>
  [...h.w.state.monsters.entries()].filter(
    ([id, m]) => m.kind === kind && (h.w.mctrl.get(id)!.outer !== undefined) === outer,
  ).length;
const dong = (h: H, n: number, ngoai = true) => {
  for (let i = 0; i < n; i++) {
    const { p } = addPlayer(h.w, `p${i}`);
    p.x = (ngoai ? 40 : 20) * TILE; // (20, 20) là tâm trấn
    p.y = 20 * TILE;
  }
};
const bu = (h: H) => {
  for (let i = 0; i < 40; i++) topUpMonsters(h.w);
};

describe("máy chủ: bản đồ mở rộng (mục 131)", () => {
  it("quái cũ chỉ sinh trong lõi, quái vùng mở rộng đủ số ở ngoài lõi, không con nào sát điểm dịch chuyển", () => {
    for (let run = 0; run < 10; run++) {
      const h = world();
      expect(dem(h, "lang", false)).toBe(20);
      expect(dem(h, "lang", true)).toBe(5);
      for (const [id, m] of h.w.state.monsters) {
        expect(h.w.map.inCore(m.x, m.y)).toBe(h.w.mctrl.get(id)!.outer === undefined);
        expect(nearWaypoint(h.w.map, m.x, m.y)).toBe(false);
      }
    }
  });

  it("vùng mở rộng bị giết thì được bù, không lấn chỗ monsterCap", () => {
    const h = world();
    for (const [id] of [...h.w.state.monsters])
      if (h.w.mctrl.get(id)!.outer !== undefined) h.w.state.monsters.delete(id);
    bu(h);
    expect(dem(h, "lang", true)).toBe(5);
    expect(dem(h, "lang", false)).toBe(20);
  });

  it("20 người ở ngoài trấn: quái thường và vùng mở rộng nhân 2,4; trùm giữ nguyên", () => {
    const h = world();
    dong(h, 20);
    bu(h);
    expect(dem(h, "lang", false)).toBe(48);
    expect(dem(h, "lang", true)).toBe(12);
    expect(dem(h, "hac_giao", false)).toBe(1);
  });

  it("người đứng ở trấn hay đã thành hồn không làm quái đông thêm", () => {
    const h = world();
    dong(h, 20, false);
    bu(h);
    expect(dem(h, "lang", false)).toBe(20);
    const g = world();
    dong(g, 20);
    for (let i = 0; i < 20; i++) g.w.ghosts.add(`p${i}`);
    bu(g);
    expect(dem(g, "lang", false)).toBe(20);
  });

  it("bản đồ chưa khai core thì đông người vẫn như cũ", () => {
    const h = world({ core: undefined, outerZones: undefined });
    dong(h, 20);
    bu(h);
    expect(dem(h, "lang", false)).toBe(20);
  });

  it("bán kính trống quanh điểm dịch chuyển là 10 ô", () => {
    const { map } = world().w;
    expect(WAYPOINT_CLEAR_PX).toBe(10 * TILE);
    expect(nearWaypoint(map, WP.x + 10 * TILE - 1, WP.y)).toBe(true);
    expect(nearWaypoint(map, WP.x + 10 * TILE, WP.y)).toBe(false);
  });
});
