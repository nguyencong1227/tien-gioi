/** Bản phác Lạc Hà 160 x 160 (mục 131): phần đang chạy giữ nguyên toạ độ, đất mới đi tới được. */
import { BLOCKING, GameMap, PLAYER_RADIUS, T, TILE, mapDefFromTiled } from "@tien-gioi/shared";
import { describe, expect, it } from "vitest";
import { checkTiledMapComplete } from "../../../server/src/systems/map-visual-checks";
import * as P from "./phac-lac-ha-rong";

const cu = P.tepCu();
const oCu = (cu.layers[0] as { data: number[] }).data;
const g = P.luoi(cu);
const d = P.buocTuTran(g);
const buoc = ([x, y]: readonly [number, number]) => d[Math.floor(y) * P.W + Math.floor(x)]!;

describe("bản phác Lạc Hà 160 x 160", () => {
  it("phần cũ giữ nguyên từng ô tại đúng toạ độ cũ, chỉ mở viền đông, nam và hai mối nối đường", () => {
    const lech: string[] = [];
    for (let y = 0; y < P.CU; y++)
      for (let x = 0; x < P.CU; x++)
        if (g[y * P.W + x] !== oCu[y * P.CU + x]! - 1 && x < P.CU - 3 && y < P.CU - 3) lech.push(`${x},${y}`); // prettier-ignore
    expect(lech).toEqual([]);
  });

  it("tệp Tiled qua bộ kiểm đầy đủ của game; trấn, tường, cổng y như bản cũ", () => {
    const r = checkTiledMapComplete(P.tepBanDo(), { label: "lac_ha", checkReachability: true });
    expect(r.errors).toEqual([]);
    const a = new GameMap(mapDefFromTiled(cu, TILE)).def;
    const b = new GameMap(mapDefFromTiled(P.tepBanDo(), TILE)).def;
    expect([b.w, b.h]).toEqual([160, 160]);
    expect([b.town, b.walls, b.portals]).toEqual([a.town, a.walls, a.portals]);
  });

  it("hai đường cũ ở rìa đông và nam liền với đường mới: đi hết trên đất hoặc đá, không đứt ô nào", () => {
    const duong = (t: number) => t === T.Dirt || t === T.Stone;
    for (const [ten, dau, dich] of [
      ["đông", [90, 46], [105, 50]],
      ["nam", [45, 91], [42, 108]],
    ] as const) {
      const da = new Set([dau[1] * P.W + dau[0]]);
      for (const k of da)
        for (const m of [k + 1, k - 1, k + P.W, k - P.W])
          // chỉ loang quanh mối nối: đi vòng qua đường kia thì không tính
          if (duong(g[m]!) && Math.hypot((m % P.W) - dau[0], Math.floor(m / P.W) - dau[1]) < 20)
            da.add(m);
      expect(da.has(dich[1] * P.W + dich[0]), ten).toBe(true);
    }
  });

  it("năm khu, điểm dịch chuyển, điểm hái, chỗ kỳ ngộ đều đi bộ tới được; 95% ô trống liền nhau", () => {
    for (const [ten, c] of [...P.KHU, ...P.DICH_CHUYEN]) expect(buoc(c), ten).toBeGreaterThan(0);
    for (const c of [...P.HAI, ...P.KY_NGO]) expect(buoc(c), c.join(",")).toBeGreaterThan(0);
    const thoang = [...g.keys()].filter((i) => !BLOCKING.has(g[i]! as T));
    expect(thoang.filter((i) => d[i]! >= 0).length / thoang.length).toBeGreaterThan(0.95);
  });

  it("`core`, `outerZones`, `waypoints` (mục 131) qua bộ kiểm của `GameMap`; phần cũ giữ nguyên độ nguy hiểm", () => {
    const s = P.soLieu();
    const m = new GameMap({
      ...mapDefFromTiled(P.tepBanDo(), TILE),
      core: s.core,
      outerZones: s.vungQuai.map(({ shape, x, y, w, h }) => ({ monster: "lang", shape, x, y, w, h, count: 1 })), // prettier-ignore
      waypoints: s.dichChuyen,
    });
    const a = new GameMap(mapDefFromTiled(cu, TILE));
    for (let y = 16; y < P.CU * TILE; y += 5 * TILE)
      for (let x = 16; x < P.CU * TILE; x += 5 * TILE)
        expect(m.dangerAt(x, y), `${x},${y}`).toBe(a.dangerAt(x, y));
    expect(m.inSafe(m.waypoint("lac_ha_tran")!.x, m.waypoint("lac_ha_tran")!.y)).toBe(true);
    for (const p of s.dichChuyen) expect(p.id).toMatch(/^lac_ha_[a-z_]+$/);
    for (const c of [...s.diemHai, ...s.kyNgo])
      expect(m.circleBlocked(c.x, c.y, PLAYER_RADIUS), JSON.stringify(c)).toBe(false);
  });
});
