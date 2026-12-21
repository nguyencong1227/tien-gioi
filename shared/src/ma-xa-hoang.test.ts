// Ma Xà Hoang: bản đồ yêu tộc thứ hai (mục 83 đợt 4, A5-2), NHÁNH PHỤ của Âm Sương Trạch, MỞ NHƯNG TRỐNG lúc đăng ký, CHO SINH từ #2104 lát Xà-B. Cũng là bản đồ SỬA TAY: mọi ca đọc BẢN DỰNG TỪ TỆP (`adoptTiledMapFiles`).
// Giữ: cặp cổng `am_suong_tay` <-> `ma_xa_hoang_nam` trỏ ngược nhau, cổng phụ không phá luật của Âm Sương (cổng nam vẫn đứng đầu, ô cũ không đổi), bản đồ sinh đúng bảng `monsterCap` (từ lát Xà-B).
import { beforeAll, describe, expect, it } from "vitest";
import { MONSTER_CAP, PLAYER_RADIUS } from "./game";
import { portalLinkViolations } from "./map-checks";
import { adoptTiledMapFiles } from "./map-files";
import {
  AM_SUONG_ID,
  BRANCH_MAP_IDS,
  HO_LAM_HAI_ID,
  MA_XA_HOANG_ID,
  MAPS,
  PROCEDURAL_MAPS,
  TILE,
  getMap,
  type GameMap,
} from "./map";

let amSuong: GameMap;
let maXa: GameMap;
beforeAll(() => {
  adoptTiledMapFiles();
  amSuong = getMap(AM_SUONG_ID)!;
  maXa = getMap(MA_XA_HOANG_ID)!;
});

describe("Ma Xà Hoang: đăng ký bản đồ yêu tộc thứ hai (mục 83 A5-2)", () => {
  it("nằm sau Hồ Lâm Hải trong MAPS, trong sổ PROCEDURAL_MAPS và trong BRANCH_MAP_IDS; có ô dựng sẵn từ tệp", () => {
    const ids = MAPS.map((m) => m.id);
    expect(ids.indexOf(MA_XA_HOANG_ID)).toBe(ids.indexOf(HO_LAM_HAI_ID) + 1);
    expect(PROCEDURAL_MAPS.some((m) => m.id === MA_XA_HOANG_ID)).toBe(true);
    expect(BRANCH_MAP_IDS).toContain(MA_XA_HOANG_ID);
    expect(maXa.def.tiles).toBeDefined();
  });

  it("cặp cổng Âm Sương <-> Ma Xà Hoang: `am_suong_tay` và `ma_xa_hoang_nam` trỏ ngược nhau; mọi cổng của sổ có đích thật", () => {
    const toMaXa = amSuong.portal("am_suong_tay")!;
    const back = maXa.portal("ma_xa_hoang_nam")!;
    expect(toMaXa.toMap).toBe(MA_XA_HOANG_ID);
    expect(toMaXa.toPortal).toBe("ma_xa_hoang_nam");
    expect(back.toMap).toBe(AM_SUONG_ID);
    expect(back.toPortal).toBe("am_suong_tay");
    expect(portalLinkViolations(MAPS)).toEqual([]);
  });

  it("cổng phụ ở Âm Sương là cổng THÊM: cổng nam vẫn đứng đầu, ba cổng id duy nhất; tâm cổng đi lại được, ở rìa tây, ngoài khu an toàn của trạm", () => {
    expect(amSuong.portals.map((p) => p.id)).toEqual([
      "am_suong_nam",
      "am_suong_bac",
      "am_suong_tay",
    ]);
    const p = amSuong.portal("am_suong_tay")!;
    expect(amSuong.isBlockedPx(p.x, p.y)).toBe(false);
    expect(p.x).toBeLessThanOrEqual(6 * TILE); // rìa tây
    expect(amSuong.inTown(p.x, p.y)).toBe(false);
    expect(amSuong.inSafe(p.x, p.y)).toBe(true); // khu an toàn bán kính `safeR` quanh cổng
  });

  it("chỗ xuất hiện của cả hai cổng đi lại được, ngoài vòng kích hoạt, trong khu an toàn quanh cổng", () => {
    for (const [m, id] of [
      [amSuong, "am_suong_tay"],
      [maXa, "ma_xa_hoang_nam"],
    ] as const) {
      const p = m.portal(id)!;
      expect(m.circleBlocked(p.spawn.x, p.spawn.y, PLAYER_RADIUS), id).toBe(false);
      expect(Math.hypot(p.spawn.x - p.x, p.spawn.y - p.y), id).toBeGreaterThan(p.r);
      expect(m.inSafe(p.spawn.x, p.spawn.y), id).toBe(true);
    }
  });

  it("Ma Xà Hoang: 128 x 112, trạm sát cổng nam (cách ~10 ô), không hang trùm, MỘT cổng (không cổng bắc: nhánh cụt)", () => {
    expect([maXa.def.w, maXa.def.h]).toEqual([128, 112]);
    expect(maXa.def.name).toBe("Ma Xà Hoang");
    expect(maXa.def.lair).toBeUndefined();
    expect(maXa.portals.map((p) => p.id)).toEqual(["ma_xa_hoang_nam"]);
    const down = maXa.portal("ma_xa_hoang_nam")!;
    const d = Math.hypot(down.x - maXa.townPx.x, down.y - maXa.townPx.y) / TILE;
    expect(d).toBeGreaterThan(8);
    expect(d).toBeLessThan(14);
    expect(maXa.inSafe(maXa.townPx.x, maXa.townPx.y)).toBe(true);
  });

  it("CHO SINH (#2104 lát Xà-B): `monsterCap` ở sổ và tệp khớp nhau, đúng sáu loài Xà + hai trùm, tổng 64 (< 70) và 2 trùm; KHÔNG rơi về MONSTER_CAP mặc định của Lạc Hà (mọi loài khác sinh 0)", () => {
    const cap = {
      thanh_lan_mang: 16,
      xa_tram: 12,
      thanh_lan_xa: 8,
      bich_lan_xa: 10,
      xa_ma_mang: 10,
      kim_lan_mang: 6,
      huyen_lan_xa_quan: 1,
      bach_mieu_xa_vuong: 1,
    };
    expect(maXa.def.monsterCap).toEqual(cap);
    const total = Object.values(cap).reduce((a, b) => a + b, 0);
    expect(total).toBe(64);
    expect(total).toBeLessThan(70);
    for (const kind of Object.keys(MONSTER_CAP))
      expect(maXa.monsterCapOf(kind), kind).toBe(kind in cap ? cap[kind as keyof typeof cap] : 0);
  });

  it("cổng phụ KHÔNG đổi số quái của Âm Sương Trạch (chỉ thêm khu an toàn quanh cổng)", () => {
    expect(amSuong.def.monsterCap).toEqual({
      suong_ho: 24,
      thach_quy: 18,
      doc_thiem: 18,
      hac_giao: 6,
    });
  });
});
