// Đăng ký hai bản đồ mới của mục 75 đợt 2 (#1663 lát 7-D): Triều Khư (chương 7, B #1665) và U Hồn Điện (chương 8, B #1667), cùng cổng bắc `uy_van_bac` của Uy Vân Kinh. Cả hai là bản đồ SỬA TAY:
// mọi ca đọc BẢN DỰNG TỪ TỆP (`adoptTiledMapFiles`). Chưa có quái (`monsterCap` rỗng; sáu loài + ba trùm Giao khai ở lát 7-A1 / 7-A2 nhưng chưa sinh), chưa có NPC / nhiệm vụ.
import { beforeAll, describe, expect, it } from "vitest";
import { MONSTER_CAP, PLAYER_RADIUS } from "./game";
import { portalLinkViolations } from "./map-checks";
import { adoptTiledMapFiles } from "./map-files";
import {
  MAPS,
  PROCEDURAL_MAPS,
  T,
  TILE,
  TRIEU_KHU_ID,
  U_HON_DIEN_ID,
  UY_VAN_ID,
  getMap,
  type GameMap,
} from "./map";

let uv: GameMap;
let tk: GameMap;
let uh: GameMap;
beforeAll(() => {
  adoptTiledMapFiles();
  uv = getMap(UY_VAN_ID)!;
  tk = getMap(TRIEU_KHU_ID)!;
  uh = getMap(U_HON_DIEN_ID)!;
});

describe("Triều Khư và U Hồn Điện: đăng ký bản đồ thứ bảy và thứ tám (mục 75 đợt 2, #1663 lát 7-D)", () => {
  it("nằm trong MAPS theo thứ tự đường đi (Uy Vân Kinh -> Triều Khư -> U Hồn Điện) và trong sổ PROCEDURAL_MAPS; có ô dựng sẵn từ tệp", () => {
    const ids = MAPS.map((m) => m.id);
    expect(ids.indexOf(TRIEU_KHU_ID)).toBe(ids.indexOf(UY_VAN_ID) + 1);
    expect(ids.indexOf(U_HON_DIEN_ID)).toBe(ids.indexOf(TRIEU_KHU_ID) + 1);
    for (const id of [TRIEU_KHU_ID, U_HON_DIEN_ID])
      expect(PROCEDURAL_MAPS.some((m) => m.id === id)).toBe(true);
    expect(tk.def.tiles).toBeDefined();
    expect(uh.def.tiles).toBeDefined();
  });

  it("kích thước, tên, trạm và vùng hoang đúng literal B ghi ở mô tả #1665 / #1667 (seed, trạm 64 / 98 r 5 phía nam)", () => {
    expect([tk.def.w, tk.def.h, tk.def.seed]).toEqual([128, 112, 20273878]);
    expect([tk.def.name, tk.townName, tk.wildName]).toEqual([
      "Triều Khư",
      "Bến Vong Xuyên",
      "Triều Khư",
    ]);
    expect([uh.def.w, uh.def.h, uh.def.seed]).toEqual([128, 112, 20283476]);
    expect([uh.def.name, uh.townName, uh.wildName]).toEqual([
      "U Hồn Điện",
      "Vọng Quan",
      "U Hồn Điện",
    ]);
    for (const m of [tk, uh]) {
      expect(m.def.town).toEqual({ cx: 64, cy: 98, r: 5 });
      expect(m.def.lair).toBeUndefined();
      expect(m.inSafe(m.townPx.x, m.townPx.y)).toBe(true);
    }
  });

  it("chuỗi cổng: `uy_van_bac` <-> `trieu_khu_nam`, `trieu_khu_bac` <-> `u_hon_dien_nam` trỏ ngược nhau; tâm cổng trên ô đường đất, cổng bắc ở rìa bắc, cổng nam ở rìa nam; map-checks sạch", () => {
    const pairs: Array<[GameMap, string, GameMap, string]> = [
      [uv, "uy_van_bac", tk, "trieu_khu_nam"],
      [tk, "trieu_khu_bac", uh, "u_hon_dien_nam"],
    ];
    for (const [a, bacId, b, namId] of pairs) {
      const bac = a.portal(bacId)!;
      const nam = b.portal(namId)!;
      expect(bac.toMap, bacId).toBe(b.def.id);
      expect(bac.toPortal, bacId).toBe(namId);
      expect(nam.toMap, namId).toBe(a.def.id);
      expect(nam.toPortal, namId).toBe(bacId);
      expect(a.tileAt(Math.floor(bac.x / TILE), Math.floor(bac.y / TILE)), bacId).toBe(T.Dirt);
      expect(b.tileAt(Math.floor(nam.x / TILE), Math.floor(nam.y / TILE)), namId).toBe(T.Dirt);
      expect(bac.y, bacId).toBeLessThan(4 * TILE); // rìa bắc (hàng 3)
      expect(nam.y, namId).toBeGreaterThan((b.def.h - 5) * TILE); // rìa nam (hàng 108 / 112)
      for (const [m, id] of [
        [a, bacId],
        [b, namId],
      ] as const) {
        const p = m.portal(id)!;
        expect(m.circleBlocked(p.spawn.x, p.spawn.y, PLAYER_RADIUS), `${id}: chỗ xuất hiện`).toBe(
          false,
        );
        expect(
          Math.hypot(p.spawn.x - p.x, p.spawn.y - p.y),
          `${id}: ngoài vòng kích hoạt`,
        ).toBeGreaterThan(p.r);
        expect(m.inSafe(p.x, p.y), `${id}: tâm cổng trong khu an toàn`).toBe(true);
        expect(m.inSafe(p.spawn.x, p.spawn.y), `${id}: chỗ xuất hiện trong khu an toàn`).toBe(true);
      }
    }
    expect(portalLinkViolations(MAPS)).toEqual([]);
    // U Hồn Điện chưa có cổng bắc (Kiếm Trạch là đợt 3); Triều Khư có đúng hai cổng
    expect(uh.portals.map((p) => p.id)).toEqual(["u_hon_dien_nam"]);
    expect(tk.portals.map((p) => p.id)).toEqual(["trieu_khu_nam", "trieu_khu_bac"]);
  });

  it("CHƯA có quái tự nhiên: `monsterCap` RỖNG (không rơi về MONSTER_CAP mặc định của Lạc Hà: đo thật ở Lang Hoang từng sinh 83 quái cấp 1); lát 7-A3 / 8-A khai", () => {
    for (const m of [tk, uh]) {
      expect(m.def.monsterCap).toEqual({});
      expect(m.monsterCap).toEqual({});
      for (const id of Object.keys(MONSTER_CAP))
        expect(m.monsterCapOf(id), `${m.def.id}/${id}`).toBe(0);
    }
  });
});
