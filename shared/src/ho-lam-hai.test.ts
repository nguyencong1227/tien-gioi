// Hồ Lâm Hải: bản đồ yêu tộc đầu tiên (mục 83 đợt 4, A5), NHÁNH PHỤ của Hắc Phong Cốc, MỞ NHƯNG TRỐNG. Cũng là bản đồ SỬA TAY: mọi ca đọc BẢN DỰNG TỪ TỆP (`adoptTiledMapFiles`).
// Giữ: cặp cổng `hac_phong_dong` <-> `ho_lam_hai_nam` trỏ ngược nhau, cổng phụ không phá luật của Hắc Phong (cổng nam vẫn đứng đầu, ô cũ không đổi), bản đồ trống thật sự trống.
import { beforeAll, describe, expect, it } from "vitest";
import { MONSTER_CAP, PLAYER_RADIUS } from "./game";
import { portalLinkViolations } from "./map-checks";
import { adoptTiledMapFiles } from "./map-files";
import {
  BRANCH_MAP_IDS,
  HAC_PHONG_ID,
  HO_LAM_HAI_ID,
  MAPS,
  PROCEDURAL_MAPS,
  THIEN_MON_HA_ID,
  TILE,
  getMap,
  type GameMap,
} from "./map";

let hp: GameMap;
let hlh: GameMap;
beforeAll(() => {
  adoptTiledMapFiles();
  hp = getMap(HAC_PHONG_ID)!;
  hlh = getMap(HO_LAM_HAI_ID)!;
});

describe("Hồ Lâm Hải: đăng ký bản đồ yêu tộc đầu tiên (mục 83 A5)", () => {
  it("nằm cuối MAPS (sau Thiên Môn Hạ), trong sổ PROCEDURAL_MAPS và trong BRANCH_MAP_IDS; có ô dựng sẵn từ tệp", () => {
    const ids = MAPS.map((m) => m.id);
    expect(ids.indexOf(HO_LAM_HAI_ID)).toBe(ids.indexOf(THIEN_MON_HA_ID) + 1);
    expect(PROCEDURAL_MAPS.some((m) => m.id === HO_LAM_HAI_ID)).toBe(true);
    expect(BRANCH_MAP_IDS).toContain(HO_LAM_HAI_ID);
    expect(hlh.def.tiles).toBeDefined();
  });

  it("cặp cổng Hắc Phong <-> Hồ Lâm Hải: `hac_phong_dong` và `ho_lam_hai_nam` trỏ ngược nhau; mọi cổng của sổ có đích thật", () => {
    const toHlh = hp.portal("hac_phong_dong")!;
    const back = hlh.portal("ho_lam_hai_nam")!;
    expect(toHlh.toMap).toBe(HO_LAM_HAI_ID);
    expect(toHlh.toPortal).toBe("ho_lam_hai_nam");
    expect(back.toMap).toBe(HAC_PHONG_ID);
    expect(back.toPortal).toBe("hac_phong_dong");
    expect(portalLinkViolations(MAPS)).toEqual([]);
  });

  it("cổng phụ ở Hắc Phong là cổng THÊM: cổng nam vẫn đứng đầu, ba cổng id duy nhất; tâm cổng đi lại được, ở rìa đông, ngoài khu an toàn của trạm", () => {
    expect(hp.portals.map((p) => p.id)).toEqual([
      "hac_phong_nam",
      "hac_phong_bac",
      "hac_phong_dong",
    ]);
    const p = hp.portal("hac_phong_dong")!;
    expect(hp.isBlockedPx(p.x, p.y)).toBe(false);
    expect((hp.def.core?.w ?? hp.def.w) * TILE - p.x).toBeLessThanOrEqual(6 * TILE); // rìa đông của phần cũ (mục 144 nới thêm về đông)
    expect(hp.inTown(p.x, p.y)).toBe(false);
    expect(hp.inSafe(p.x, p.y)).toBe(true); // khu an toàn bán kính `safeR` quanh cổng
  });

  it("chỗ xuất hiện của cả hai cổng đi lại được, ngoài vòng kích hoạt, trong khu an toàn quanh cổng", () => {
    for (const [m, id] of [
      [hp, "hac_phong_dong"],
      [hlh, "ho_lam_hai_nam"],
    ] as const) {
      const p = m.portal(id)!;
      expect(m.circleBlocked(p.spawn.x, p.spawn.y, PLAYER_RADIUS), id).toBe(false);
      expect(Math.hypot(p.spawn.x - p.x, p.spawn.y - p.y), id).toBeGreaterThan(p.r);
      expect(m.inSafe(p.spawn.x, p.spawn.y), id).toBe(true);
    }
  });

  it("Hồ Lâm Hải: 128 x 112, trạm sát cổng nam (cách ~10 ô), không hang trùm, MỘT cổng (không cổng bắc: nhánh cụt)", () => {
    expect([hlh.def.w, hlh.def.h]).toEqual([128, 112]);
    expect(hlh.def.name).toBe("Hồ Lâm Hải");
    expect(hlh.def.lair).toBeUndefined();
    expect(hlh.portals.map((p) => p.id)).toEqual(["ho_lam_hai_nam"]);
    const down = hlh.portal("ho_lam_hai_nam")!;
    const d = Math.hypot(down.x - hlh.townPx.x, down.y - hlh.townPx.y) / TILE;
    expect(d).toBeGreaterThan(8);
    expect(d).toBeLessThan(14);
    expect(hlh.inSafe(hlh.townPx.x, hlh.townPx.y)).toBe(true);
  });

  it("HỒ TỘC SINH (#2038 lát Hồ-B): `monsterCap` ở sổ và tệp khớp, KHÔNG rơi về MONSTER_CAP mặc định của Lạc Hà; sáu loài + hai trùm, tổng 64 (< 70), hai trùm; mọi loài khác sinh 0", () => {
    const cap = {
      ngan_ho: 16,
      nhi_vi_linh_ho: 12,
      hong_diep_ho: 10,
      huyen_ho: 8,
      ngu_vi_yeu_ho: 10,
      cuu_vi_thien_ho: 6,
      ngoc_dien_ho_co: 1,
      van_tuong_ho_vuong: 1,
    };
    expect(hlh.def.monsterCap).toEqual(cap);
    for (const kind of Object.keys(MONSTER_CAP))
      expect(hlh.monsterCapOf(kind), kind).toBe((cap as Record<string, number>)[kind] ?? 0);
    expect(Object.values(cap).reduce((a, b) => a + b, 0)).toBeLessThan(70);
    expect(hlh.monsterCapOf("ngoc_dien_ho_co") + hlh.monsterCapOf("van_tuong_ho_vuong")).toBe(2);
  });

  it("cổng phụ KHÔNG đổi số quái của Hắc Phong Cốc (chỉ thêm khu an toàn quanh cổng)", () => {
    expect(hp.def.monsterCap).toEqual({ lang: 20, ho: 36, mang: 6 });
  });
});
