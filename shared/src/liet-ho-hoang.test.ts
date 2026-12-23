// Liệt Hổ Hoang: bản đồ yêu tộc thứ tư (mục 83 đợt 4, A5-4), NHÁNH PHỤ của Lang Hoang, Hổ tộc đã sinh quái từ lát Hổ-B (#2431). Cũng là bản đồ SỬA TAY: mọi ca đọc BẢN DỰNG TỪ TỆP (`adoptTiledMapFiles`).
// Giữ: cặp cổng `lang_hoang_dong` <-> `liet_ho_hoang_nam` trỏ ngược nhau, cổng phụ không phá luật của Lang Hoang (cổng nam vẫn đứng đầu, ô cũ không đổi), bản đồ sinh đúng quái Hổ.
import { beforeAll, describe, expect, it } from "vitest";
import { MONSTER_CAP, PLAYER_RADIUS } from "./game";
import { portalLinkViolations } from "./map-checks";
import { adoptTiledMapFiles } from "./map-files";
import {
  LANG_HOANG_ID,
  BRANCH_MAP_IDS,
  U_HUNG_LINH_ID,
  LIET_HO_HOANG_ID,
  MAPS,
  PROCEDURAL_MAPS,
  TILE,
  getMap,
  type GameMap,
} from "./map";

let langHoang: GameMap;
let ho: GameMap;
beforeAll(() => {
  adoptTiledMapFiles();
  langHoang = getMap(LANG_HOANG_ID)!;
  ho = getMap(LIET_HO_HOANG_ID)!;
});

describe("Liệt Hổ Hoang: đăng ký bản đồ yêu tộc thứ tư (mục 83 A5-4)", () => {
  it("nằm sau U Hùng Lĩnh trong MAPS, trong sổ PROCEDURAL_MAPS và trong BRANCH_MAP_IDS; có ô dựng sẵn từ tệp", () => {
    const ids = MAPS.map((m) => m.id);
    expect(ids.indexOf(LIET_HO_HOANG_ID)).toBe(ids.indexOf(U_HUNG_LINH_ID) + 1);
    expect(PROCEDURAL_MAPS.some((m) => m.id === LIET_HO_HOANG_ID)).toBe(true);
    expect(BRANCH_MAP_IDS).toContain(LIET_HO_HOANG_ID);
    expect(ho.def.tiles).toBeDefined();
  });

  it("cặp cổng Lang Hoang <-> Liệt Hổ Hoang: `lang_hoang_dong` và `liet_ho_hoang_nam` trỏ ngược nhau; mọi cổng của sổ có đích thật", () => {
    const toHo = langHoang.portal("lang_hoang_dong")!;
    const back = ho.portal("liet_ho_hoang_nam")!;
    expect(toHo.toMap).toBe(LIET_HO_HOANG_ID);
    expect(toHo.toPortal).toBe("liet_ho_hoang_nam");
    expect(back.toMap).toBe(LANG_HOANG_ID);
    expect(back.toPortal).toBe("lang_hoang_dong");
    expect(portalLinkViolations(MAPS)).toEqual([]);
  });

  it("cổng phụ ở Lang Hoang là cổng THÊM: cổng nam vẫn đứng đầu, ba cổng id duy nhất; tâm cổng đi lại được, ở rìa đông, ngoài khu an toàn của trạm", () => {
    expect(langHoang.portals.map((p) => p.id)).toEqual([
      "lang_hoang_nam",
      "lang_hoang_bac",
      "lang_hoang_dong",
    ]);
    const p = langHoang.portal("lang_hoang_dong")!;
    expect(langHoang.isBlockedPx(p.x, p.y)).toBe(false);
    expect(langHoang.worldW - p.x).toBeLessThanOrEqual(6 * TILE); // rìa đông
    expect(langHoang.inTown(p.x, p.y)).toBe(false);
    expect(langHoang.inSafe(p.x, p.y)).toBe(true); // khu an toàn bán kính `safeR` quanh cổng
  });

  it("chỗ xuất hiện của cả hai cổng đi lại được, ngoài vòng kích hoạt, trong khu an toàn quanh cổng", () => {
    for (const [m, id] of [
      [langHoang, "lang_hoang_dong"],
      [ho, "liet_ho_hoang_nam"],
    ] as const) {
      const p = m.portal(id)!;
      expect(m.circleBlocked(p.spawn.x, p.spawn.y, PLAYER_RADIUS), id).toBe(false);
      expect(Math.hypot(p.spawn.x - p.x, p.spawn.y - p.y), id).toBeGreaterThan(p.r);
      expect(m.inSafe(p.spawn.x, p.spawn.y), id).toBe(true);
    }
  });

  it("Liệt Hổ Hoang: 128 x 112, trạm sát cổng nam (cách ~10 ô), không hang trùm, MỘT cổng (không cổng bắc: nhánh cụt)", () => {
    expect([ho.def.w, ho.def.h]).toEqual([128, 112]);
    expect(ho.def.name).toBe("Liệt Hổ Hoang");
    expect(ho.def.lair).toBeUndefined();
    expect(ho.portals.map((p) => p.id)).toEqual(["liet_ho_hoang_nam"]);
    const down = ho.portal("liet_ho_hoang_nam")!;
    const d = Math.hypot(down.x - ho.townPx.x, down.y - ho.townPx.y) / TILE;
    expect(d).toBeGreaterThan(8);
    expect(d).toBeLessThan(14);
    expect(ho.inSafe(ho.townPx.x, ho.townPx.y)).toBe(true);
  });

  it("CHO SINH (#2431 Hổ-B, #2480 Hổ-C): `monsterCap` bảy loài Hổ tộc + một trùm chương, tổng 65 (< 70), loài nhẹ đông hơn loài nặng, KHÔNG rơi về MONSTER_CAP mặc định của Lạc Hà", () => {
    const cap = {
      ho_au: 14,
      bach_van_thieu_ho: 12,
      ho_van: 12,
      ho_kim_cuong: 8,
      bach_van_manh_ho: 8,
      ho_liet_vuong: 4,
      bach_ngach_ho: 6,
      bach_sat_ho_vuong: 1,
    };
    expect(ho.def.monsterCap).toEqual(cap);
    expect(Object.values(cap).reduce((a, n) => a + n, 0)).toBe(65);
    for (const [kind, n] of Object.entries(cap)) expect(ho.monsterCapOf(kind), kind).toBe(n);
    for (const kind of Object.keys(MONSTER_CAP))
      if (!(kind in cap)) expect(ho.monsterCapOf(kind), kind).toBe(0);
  });

  it("cổng phụ KHÔNG đổi số quái của Lang Hoang (chỉ thêm khu an toàn quanh cổng)", () => {
    expect(langHoang.def.monsterCap).toEqual({
      da_lang: 16,
      hac_phong_lang: 12,
      huyet_nguyet_lang: 10,
      xich_diem_lang: 12,
      thuong_nguyet_lang: 4,
      ngan_nguyet_lang: 8,
      lang_vuong: 1,
      thien_lang_vuong: 1,
    });
  });
});
