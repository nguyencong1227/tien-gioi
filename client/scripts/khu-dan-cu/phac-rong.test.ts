/** Bản phác mở rộng Hắc Phong, Âm Sương, Hồ Lâm Hải (mục 134, 144): phần đang chạy giữ nguyên, mọi khu mới đi bộ tới được, số liệu qua bộ kiểm của `GameMap`. */
import {
  BLOCKING,
  GameMap,
  MO_RONG_BAN_DO,
  PLAYER_RADIUS,
  T,
  TILE,
  mapDefFromTiled,
} from "@tien-gioi/shared";
import { describe, expect, it } from "vitest";
import { checkTiledMapComplete } from "../../../server/src/systems/map-visual-checks";
import { AM_SUONG_RONG } from "./phac-am-suong-rong";
import { HAC_PHONG_RONG } from "./phac-hac-phong-rong";
import { HO_LAM_HAI_RONG } from "./phac-ho-lam-hai-rong";
import { buocTuTram, luoi, oCu, tepBanDo, tepGame } from "./phac-rong";

/** Bản phác còn chờ người dùng duyệt: chưa có số liệu trong `shared/`. Vào game thì gỡ khỏi đây, ca cuối sẽ đòi đủ. */
const CHO_DUYET = new Set(["ho_lam_hai"]);

describe.each([HAC_PHONG_RONG, AM_SUONG_RONG, HO_LAM_HAI_RONG].map((p) => [p.id, p] as const))(
  "%s",
  (_id, p) => {
    const [[cw, ch], [w, h]] = [p.cu, p.moi];
    const g = luoi(p);
    const d = buocTuTram(p, g);
    const buoc = ([x, y]: readonly [number, number]) => d[Math.floor(y) * w + Math.floor(x)]!;
    const moi = new GameMap(mapDefFromTiled(tepBanDo(p), TILE));

    it("phần cũ giữ nguyên tới sát viền; ở ba ô viền chỉ cây, đá được đổi và đường mới được chạy qua", () => {
      const co = oCu(p);
      const lech: string[] = [];
      for (let y = 0; y < ch - 1; y++)
        for (let x = 0; x < cw - 1; x++) {
          const t = co[y * cw + x]!;
          const vien = x >= cw - 3 || y >= ch - 3;
          const doi = t === T.Tree || t === T.Rock || (g[y * w + x] === T.Dirt && t !== T.Water);
          if (g[y * w + x] !== t && !(vien && doi)) lech.push(`${x},${y}`);
        }
      expect(lech).toEqual([]);
    });

    it("tệp qua bộ kiểm đầy đủ; trấn, tường, cổng y như bản đang chạy", () => {
      const r = checkTiledMapComplete(tepBanDo(p), { label: p.id, checkReachability: true });
      expect(r.errors).toEqual([]);
      const cu = new GameMap(mapDefFromTiled(tepGame(p.id), TILE)).def;
      expect([moi.def.w, moi.def.h]).toEqual([w, h]);
      expect([moi.def.town, moi.def.portals, moi.def.walls]).toEqual([
        cu.town,
        cu.portals,
        cu.walls,
      ]);
    });

    it("năm khu và sáu điểm dịch chuyển đi bộ tới được, 95% ô trống liền nhau", () => {
      expect([p.khu.length, p.dichChuyen.length]).toEqual([5, 6]);
      for (const [ten, c] of [...p.khu, ...p.dichChuyen]) expect(buoc(c), ten).toBeGreaterThan(0);
      for (const [ten, [x, y]] of p.dichChuyen) expect(moi.circleBlocked(x * TILE, y * TILE, PLAYER_RADIUS), ten).toBe(false); // prettier-ignore
      const thoang = [...g.keys()].filter((i) => !BLOCKING.has(g[i]!));
      expect(thoang.filter((i) => d[i]! >= 0).length / thoang.length).toBeGreaterThan(0.95);
    });

    it("số liệu `MO_RONG_BAN_DO` khớp bản phác: vùng lõi, năm khu, sáu điểm dịch chuyển; dựng được trên địa hình thật", () => {
      if (CHO_DUYET.has(p.id)) return expect(MO_RONG_BAN_DO[p.id]).toBeUndefined();
      const mr = MO_RONG_BAN_DO[p.id]!;
      expect(mr.core).toEqual({ x: 0, y: 0, w: cw, h: ch });
      const khung = new Set(mr.outerZones!.map((z) => [z.shape, z.x, z.y, z.w, z.h].join()));
      expect([...khung]).toEqual(p.khu.map(([, [x, y], rx, ry]) => ["ellipse", (x - rx) * TILE, (y - ry) * TILE, rx * 2 * TILE, ry * 2 * TILE].join())); // prettier-ignore
      expect(mr.waypoints).toEqual(p.dichChuyen.map(([name, [x, y], id]) => ({ id, name, x: x * TILE, y: y * TILE }))); // prettier-ignore
      const m = new GameMap({ ...moi.def, ...mr });
      for (const q of m.waypoints)
        expect(m.circleBlocked(q.x, q.y, PLAYER_RADIUS), q.id).toBe(false);
      expect(m.inSafe(m.waypoints[0]!.x, m.waypoints[0]!.y)).toBe(true);
    });
  },
);
