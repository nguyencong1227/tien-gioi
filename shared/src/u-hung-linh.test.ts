// U Hùng Lĩnh: bản đồ yêu tộc thứ ba (mục 83 đợt 4, A5-3), NHÁNH PHỤ của Hàn Vân Lĩnh, (#2508 đã cho sinh Hùng tộc). Cũng là bản đồ SỬA TAY: mọi ca đọc BẢN DỰNG TỪ TỆP (`adoptTiledMapFiles`).
// Giữ: cặp cổng `han_van_tay` <-> `u_hung_linh_nam` trỏ ngược nhau, cổng phụ không phá luật của Hàn Vân (cổng nam vẫn đứng đầu, ô cũ không đổi), bản đồ chỉ sinh Hùng tộc.
import { beforeAll, describe, expect, it } from "vitest";
import { MONSTER_CAP, PLAYER_RADIUS } from "./game";
import { portalLinkViolations } from "./map-checks";
import { adoptTiledMapFiles } from "./map-files";
import {
  HAN_VAN_ID,
  BRANCH_MAP_IDS,
  MA_XA_HOANG_ID,
  U_HUNG_LINH_ID,
  MAPS,
  PROCEDURAL_MAPS,
  TILE,
  getMap,
  type GameMap,
} from "./map";

let hanVan: GameMap;
let hung: GameMap;
beforeAll(() => {
  adoptTiledMapFiles();
  hanVan = getMap(HAN_VAN_ID)!;
  hung = getMap(U_HUNG_LINH_ID)!;
});

describe("U Hùng Lĩnh: đăng ký bản đồ yêu tộc thứ ba (mục 83 A5-3)", () => {
  it("nằm sau Ma Xà Hoang trong MAPS, trong sổ PROCEDURAL_MAPS và trong BRANCH_MAP_IDS; có ô dựng sẵn từ tệp", () => {
    const ids = MAPS.map((m) => m.id);
    expect(ids.indexOf(U_HUNG_LINH_ID)).toBe(ids.indexOf(MA_XA_HOANG_ID) + 1);
    expect(PROCEDURAL_MAPS.some((m) => m.id === U_HUNG_LINH_ID)).toBe(true);
    expect(BRANCH_MAP_IDS).toContain(U_HUNG_LINH_ID);
    expect(hung.def.tiles).toBeDefined();
  });

  it("cặp cổng Hàn Vân <-> U Hùng Lĩnh: `han_van_tay` và `u_hung_linh_nam` trỏ ngược nhau; mọi cổng của sổ có đích thật", () => {
    const toHung = hanVan.portal("han_van_tay")!;
    const back = hung.portal("u_hung_linh_nam")!;
    expect(toHung.toMap).toBe(U_HUNG_LINH_ID);
    expect(toHung.toPortal).toBe("u_hung_linh_nam");
    expect(back.toMap).toBe(HAN_VAN_ID);
    expect(back.toPortal).toBe("han_van_tay");
    expect(portalLinkViolations(MAPS)).toEqual([]);
  });

  it("cổng phụ ở Hàn Vân là cổng THÊM: cổng nam vẫn đứng đầu, ba cổng id duy nhất; tâm cổng đi lại được, ở rìa tây, ngoài khu an toàn của trạm", () => {
    expect(hanVan.portals.map((p) => p.id)).toEqual(["han_van_nam", "han_van_bac", "han_van_tay"]);
    const p = hanVan.portal("han_van_tay")!;
    expect(hanVan.isBlockedPx(p.x, p.y)).toBe(false);
    expect(p.x).toBeLessThanOrEqual(6 * TILE); // rìa tây
    expect(hanVan.inTown(p.x, p.y)).toBe(false);
    expect(hanVan.inSafe(p.x, p.y)).toBe(true); // khu an toàn bán kính `safeR` quanh cổng
  });

  it("chỗ xuất hiện của cả hai cổng đi lại được, ngoài vòng kích hoạt, trong khu an toàn quanh cổng", () => {
    for (const [m, id] of [
      [hanVan, "han_van_tay"],
      [hung, "u_hung_linh_nam"],
    ] as const) {
      const p = m.portal(id)!;
      expect(m.circleBlocked(p.spawn.x, p.spawn.y, PLAYER_RADIUS), id).toBe(false);
      expect(Math.hypot(p.spawn.x - p.x, p.spawn.y - p.y), id).toBeGreaterThan(p.r);
      expect(m.inSafe(p.spawn.x, p.spawn.y), id).toBe(true);
    }
  });

  it("U Hùng Lĩnh: 128 x 112, trạm sát cổng nam (cách ~10 ô), không hang trùm, MỘT cổng (không cổng bắc: nhánh cụt)", () => {
    expect([hung.def.w, hung.def.h]).toEqual([128, 112]);
    expect(hung.def.name).toBe("U Hùng Lĩnh");
    expect(hung.def.lair).toBeUndefined();
    expect(hung.portals.map((p) => p.id)).toEqual(["u_hung_linh_nam"]);
    const down = hung.portal("u_hung_linh_nam")!;
    const d = Math.hypot(down.x - hung.townPx.x, down.y - hung.townPx.y) / TILE;
    expect(d).toBeGreaterThan(8);
    expect(d).toBeLessThan(14);
    expect(hung.inSafe(hung.townPx.x, hung.townPx.y)).toBe(true);
  });

  it("#2508 lát Hùng-B: sổ và tệp sinh đúng bảy loài Hùng tộc (64 con) + một trùm (#2525); loài khác sinh 0, KHÔNG rơi về MONSTER_CAP mặc định của Lạc Hà", () => {
    expect(hung.def.monsterCap).toEqual({
      hung_au: 14,
      hung_non: 12,
      thiet_bi_hung: 12,
      ban_son_hung: 8,
      kim_boi_hung: 8,
      hung_u_lanh: 4,
      thai_nhac_hung: 6,
      u_hung_vuong: 1,
    });
    for (const kind of Object.keys(MONSTER_CAP))
      if (!(kind in hung.def.monsterCap!)) expect(hung.monsterCapOf(kind), kind).toBe(0);
  });

  it("cổng phụ KHÔNG đổi số quái của Hàn Vân Lĩnh (chỉ thêm khu an toàn quanh cổng)", () => {
    expect(hanVan.def.monsterCap).toEqual({
      han_lang: 20,
      phong_nha: 16,
      cot_tuong: 12,
      doc_tuoc: 12,
      thien_han_vuong: 2,
    });
  });
});
