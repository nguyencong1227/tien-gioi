/** Tệp Tiled dựng từ bản phác Hàn Giao Lĩnh (#3426) qua ĐÚNG bộ nạp và bộ kiểm của game. */
import { GameMap, inSpawnZone, PLAYER_RADIUS, TILE, mapDefFromTiled } from "@tien-gioi/shared";
import { describe, expect, it } from "vitest";
import { checkTiledMapComplete } from "../../../server/src/systems/map-visual-checks";
import * as P from "./phac-han-giao-rong";
import { gopO, soLieu, tepBanDo } from "./tep-han-giao";

const map = new GameMap(mapDefFromTiled(tepBanDo(), TILE));
const giua = (o: number) => (o + 0.5) * TILE;

describe("tệp Tiled Hàn Giao Lĩnh", () => {
  it("qua bộ kiểm đầy đủ của `map:check` (khung tệp, đường đi tới cổng)", () => {
    const r = checkTiledMapComplete(tepBanDo(), { label: "han_giao_linh", checkReachability: true }); // prettier-ignore
    expect(r.errors).toEqual([]);
  });

  it("game chặn đúng những ô bản phác chặn, không hơn không kém", () => {
    const g = P.luoi();
    const lech: string[] = [];
    for (let y = 0; y < P.H; y++)
      for (let x = 0; x < P.W; x++)
        if (map.isBlockedPx(giua(x), giua(y)) !== P.chanO(g, x, y)) lech.push(`${x},${y}`);
    expect(lech).toEqual([]);
  });

  it("vùng an toàn là đúng hình trại; chỗ hiện ra ở cổng đứng được; bốn NPC đứng trong trại", () => {
    expect(map.inTown(giua(P.OX + 104), giua(P.OY + 88))).toBe(true);
    expect(map.inTown(giua(P.OX + 90), giua(P.OY + 89))).toBe(false); // ngoài cửa tây
    const c = map.def.portals![0]!;
    expect([c.toMap, c.toPortal]).toEqual(["trieu_khu", "trieu_khu_tay"]);
    expect(map.circleBlocked(c.spawn.x, c.spawn.y, 14)).toBe(false);
    for (const [vai, [x, y]] of P.NPC) {
      expect(map.inTown(x * TILE, y * TILE), vai).toBe(true);
      expect(map.circleBlocked(x * TILE, y * TILE, 14), vai).toBe(false);
    }
  });

  it("số liệu cho `shared/`: mọi điểm đứng được bằng thân người thật, trùm nằm trong vùng của nó, bãi quái ngoài trại", () => {
    const s = soLieu();
    const trum = s.vungQuai.flatMap((v) => (v.trum ? [v.trum] : []));
    for (const c of [...s.npc, ...s.dichChuyen, ...s.diemHai, ...s.kyNgo, ...trum])
      expect(map.circleBlocked(c.x, c.y, PLAYER_RADIUS), JSON.stringify(c)).toBe(false);
    for (const v of s.vungQuai) {
      const z = { monster: "", ...v };
      expect([v.x >= 0, v.y >= 0, v.x + v.w <= P.W * TILE, v.y + v.h <= P.H * TILE], v.ten).toEqual([true, true, true, true]); // prettier-ignore
      if (v.trum) expect(Math.hypot(v.trum.x - v.x - v.w / 2, v.trum.y - v.y - v.h / 2), v.ten).toBeLessThan(Math.max(v.w, v.h) / 2 + 1); // prettier-ignore
      for (const n of s.npc) expect(inSpawnZone(z, n.x, n.y), `${v.ten} ${n.vai}`).toBe(false);
    }
  });

  it("gộp ô: phủ đúng tập ô, không chồng", () => {
    const f = (x: number, y: number) => (x + y * 3) % 5 < 3 || y === 4;
    const dem = new Map<string, number>();
    for (const [x, y, w, h] of gopO(f, 9, 7))
      for (let b = y; b < y + h; b++)
        for (let a = x; a < x + w; a++) dem.set(`${a},${b}`, (dem.get(`${a},${b}`) ?? 0) + 1);
    for (let y = 0; y < 7; y++)
      for (let x = 0; x < 9; x++) expect(dem.get(`${x},${y}`) ?? 0, `${x},${y}`).toBe(f(x, y) ? 1 : 0); // prettier-ignore
  });
});
