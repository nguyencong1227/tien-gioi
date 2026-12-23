// Linh Viên Sơn: bản đồ yêu tộc thứ năm (mục 83 đợt 4, A5-5), NHÁNH PHỤ của Uy Vân Kinh, Viên tộc sinh quái từ lát Viên-B (#2465), hai trùm từ Viên-C (#2486). Cũng là bản đồ SỬA TAY: mọi ca đọc BẢN DỰNG TỪ TỆP (`adoptTiledMapFiles`).
// Giữ: cặp cổng `uy_van_dong` <-> `linh_vien_son_nam` trỏ ngược nhau, cổng phụ không phá luật của Uy Vân Kinh (cổng nam vẫn đứng đầu, ô cũ không đổi), bản đồ sinh đúng quái Viên.
import { beforeAll, describe, expect, it } from "vitest";
import { MONSTER_CAP, PLAYER_RADIUS } from "./game";
import { portalLinkViolations } from "./map-checks";
import { adoptTiledMapFiles } from "./map-files";
import {
  UY_VAN_ID,
  BRANCH_MAP_IDS,
  LIET_HO_HOANG_ID,
  LINH_VIEN_SON_ID,
  MAPS,
  PROCEDURAL_MAPS,
  TILE,
  getMap,
  type GameMap,
} from "./map";

let uyVan: GameMap;
let vien: GameMap;
beforeAll(() => {
  adoptTiledMapFiles();
  uyVan = getMap(UY_VAN_ID)!;
  vien = getMap(LINH_VIEN_SON_ID)!;
});

describe("Linh Viên Sơn: đăng ký bản đồ yêu tộc thứ năm (mục 83 A5-5)", () => {
  it("nằm sau Liệt Hổ Hoang trong MAPS, trong sổ PROCEDURAL_MAPS và trong BRANCH_MAP_IDS; có ô dựng sẵn từ tệp", () => {
    const ids = MAPS.map((m) => m.id);
    expect(ids.indexOf(LINH_VIEN_SON_ID)).toBe(ids.indexOf(LIET_HO_HOANG_ID) + 1);
    expect(PROCEDURAL_MAPS.some((m) => m.id === LINH_VIEN_SON_ID)).toBe(true);
    expect(BRANCH_MAP_IDS).toContain(LINH_VIEN_SON_ID);
    expect(vien.def.tiles).toBeDefined();
  });

  it("cặp cổng Uy Vân Kinh <-> Linh Viên Sơn: `uy_van_dong` và `linh_vien_son_nam` trỏ ngược nhau; mọi cổng của sổ có đích thật", () => {
    const toVien = uyVan.portal("uy_van_dong")!;
    const back = vien.portal("linh_vien_son_nam")!;
    expect(toVien.toMap).toBe(LINH_VIEN_SON_ID);
    expect(toVien.toPortal).toBe("linh_vien_son_nam");
    expect(back.toMap).toBe(UY_VAN_ID);
    expect(back.toPortal).toBe("uy_van_dong");
    expect(portalLinkViolations(MAPS)).toEqual([]);
  });

  it("cổng phụ ở Uy Vân Kinh là cổng THÊM: cổng nam vẫn đứng đầu, ba cổng id duy nhất; tâm cổng đi lại được, ở rìa đông, ngoài khu an toàn của trạm", () => {
    expect(uyVan.portals.map((p) => p.id)).toEqual(["uy_van_nam", "uy_van_bac", "uy_van_dong"]);
    const p = uyVan.portal("uy_van_dong")!;
    expect(uyVan.isBlockedPx(p.x, p.y)).toBe(false);
    expect(uyVan.worldW - p.x).toBeLessThanOrEqual(6 * TILE); // rìa đông
    expect(uyVan.inTown(p.x, p.y)).toBe(false);
    expect(uyVan.inSafe(p.x, p.y)).toBe(true); // khu an toàn bán kính `safeR` quanh cổng
  });

  it("chỗ xuất hiện của cả hai cổng đi lại được, ngoài vòng kích hoạt, trong khu an toàn quanh cổng", () => {
    for (const [m, id] of [
      [uyVan, "uy_van_dong"],
      [vien, "linh_vien_son_nam"],
    ] as const) {
      const p = m.portal(id)!;
      expect(m.circleBlocked(p.spawn.x, p.spawn.y, PLAYER_RADIUS), id).toBe(false);
      expect(Math.hypot(p.spawn.x - p.x, p.spawn.y - p.y), id).toBeGreaterThan(p.r);
      expect(m.inSafe(p.spawn.x, p.spawn.y), id).toBe(true);
    }
  });

  it("Linh Viên Sơn: 128 x 112, trạm sát cổng nam (cách ~10 ô), không hang trùm, MỘT cổng (không cổng bắc: nhánh cụt)", () => {
    expect([vien.def.w, vien.def.h]).toEqual([128, 112]);
    expect(vien.def.name).toBe("Linh Viên Sơn");
    expect(vien.def.lair).toBeUndefined();
    expect(vien.portals.map((p) => p.id)).toEqual(["linh_vien_son_nam"]);
    const down = vien.portal("linh_vien_son_nam")!;
    const d = Math.hypot(down.x - vien.townPx.x, down.y - vien.townPx.y) / TILE;
    expect(d).toBeGreaterThan(8);
    expect(d).toBeLessThan(14);
    expect(vien.inSafe(vien.townPx.x, vien.townPx.y)).toBe(true);
  });

  it("CHO SINH (#2465 Viên-B, #2486 Viên-C): `monsterCap` bảy loài Viên tộc + hai trùm mỗi con 1, tổng 66 (< 70), KHÔNG rơi về MONSTER_CAP mặc định của Lạc Hà", () => {
    const cap = {
      da_vien: 14,
      vien_con: 12,
      vien_linh: 12,
      thong_ty_vien: 8,
      vien_tinh_anh: 4,
      thinh_kinh_bach_vien: 8,
      bach_mi_vien_ton: 6,
      vien_lao_to: 1,
      thinh_phap_vien_vuong: 1,
    };
    expect(vien.def.monsterCap).toEqual(cap);
    expect(Object.values(cap).reduce((a, n) => a + n, 0)).toBe(66);
    for (const [kind, n] of Object.entries(cap)) expect(vien.monsterCapOf(kind), kind).toBe(n);
    for (const kind of Object.keys(MONSTER_CAP))
      if (!(kind in cap)) expect(vien.monsterCapOf(kind), kind).toBe(0);
  });

  it("cổng phụ KHÔNG đổi số quái của Uy Vân Kinh (chỉ thêm khu an toàn quanh cổng)", () => {
    expect(uyVan.def.monsterCap).toEqual({
      luyen_huyet_de_tu: 16,
      nga_quy: 12,
      cuong_thi: 10,
      huyet_mi: 10,
      huyet_anh: 8,
      huyet_sat_chan_truyen: 6,
      huyet_hai_lao_ma: 1,
      huyet_ma_ho_phap: 1,
    });
  });
});
