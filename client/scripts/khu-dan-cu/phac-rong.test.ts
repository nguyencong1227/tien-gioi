/** Bản phác mở rộng Hắc Phong, Âm Sương (mục 134): phần đang chạy giữ nguyên, mọi khu mới đi bộ tới được, số liệu qua bộ kiểm của `GameMap`. */
import { BLOCKING, GameMap, T, TILE, mapDefFromTiled } from "@tien-gioi/shared";
import { describe, expect, it } from "vitest";
import { checkTiledMapComplete } from "../../../server/src/systems/map-visual-checks";
import { AM_SUONG_RONG } from "./phac-am-suong-rong";
import { HAC_PHONG_RONG } from "./phac-hac-phong-rong";
import { buocTuTram, luoi, oCu, tepBanDo, tepGame } from "./phac-rong";

describe.each([HAC_PHONG_RONG, AM_SUONG_RONG].map((p) => [p.id, p] as const))("%s", (_id, p) => {
  const [[cw, ch], [w, h]] = [p.cu, p.moi];
  const g = luoi(p);
  const d = buocTuTram(p, g);
  const buoc = ([x, y]: readonly [number, number]) => d[Math.floor(y) * w + Math.floor(x)]!;
  const moi = new GameMap(mapDefFromTiled(tepBanDo(p), TILE));

  it("phần cũ giữ nguyên tới sát viền; ở ba ô viền chỉ cây và đá được đổi", () => {
    const co = oCu(p);
    const lech: string[] = [];
    for (let y = 0; y < ch - 1; y++)
      for (let x = 0; x < cw - 1; x++) {
        const t = co[y * cw + x]!;
        const vien = x >= cw - 3 || y >= ch - 3;
        if (g[y * w + x] !== t && !(vien && (t === T.Tree || t === T.Rock))) lech.push(`${x},${y}`); // prettier-ignore
      }
    expect(lech).toEqual([]);
  });

  it("tệp qua bộ kiểm đầy đủ; trấn, tường, cổng y như bản đang chạy", () => {
    const r = checkTiledMapComplete(tepBanDo(p), { label: p.id, checkReachability: true });
    expect(r.errors).toEqual([]);
    const cu = new GameMap(mapDefFromTiled(tepGame(p.id), TILE)).def;
    expect([moi.def.w, moi.def.h]).toEqual([w, h]);
    expect([moi.def.town, moi.def.portals, moi.def.walls]).toEqual([cu.town, cu.portals, cu.walls]);
  });

  it("năm khu và sáu điểm dịch chuyển đi bộ tới được, 95% ô trống liền nhau", () => {
    expect([p.khu.length, p.dichChuyen.length]).toEqual([5, 6]);
    for (const [ten, c] of [...p.khu, ...p.dichChuyen]) expect(buoc(c), ten).toBeGreaterThan(0);
    const thoang = [...g.keys()].filter((i) => !BLOCKING.has(g[i]!));
    expect(thoang.filter((i) => d[i]! >= 0).length / thoang.length).toBeGreaterThan(0.95);
  });

  it("vùng quái nằm hẳn ngoài phần cũ, trong bản đồ; điểm dịch chuyển đứng được, đúng dạng id", () => {
    const m = new GameMap({
      ...moi.def,
      core: { x: 0, y: 0, w: cw, h: ch },
      outerZones: p.khu.map(([, [x, y], rx, ry]) => ({ monster: "lang", shape: "ellipse", x: (x - rx) * TILE, y: (y - ry) * TILE, w: rx * 2 * TILE, h: ry * 2 * TILE, count: 1 })), // prettier-ignore
      waypoints: p.dichChuyen.map(([name, [x, y], id]) => ({ id, name, x: x * TILE, y: y * TILE })),
    });
    expect(m.outerZones).toHaveLength(5);
    for (const q of m.waypoints) expect(q.id.startsWith(`${p.id}_`)).toBe(true);
  });
});
