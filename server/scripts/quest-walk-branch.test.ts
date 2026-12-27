// quest-walk với bản đồ NHÁNH PHỤ (#2106 lát 1: Hồ Lâm Hải, cha Hắc Phong Cốc): `BRANCH_PARENT` / `QUEST_MAP_IDS` giữ `MAP_ORDER` là chuỗi tuyến tính nhưng bot vẫn
// đi tới được nhánh bằng cổng phụ, ra khỏi nhánh qua cha, và `isMapReachableForQuest` / `findMapForMonster` biết nhánh.
import { describe, expect, it } from "vitest";
import {
  DEFAULT_MAP_ID,
  HAC_PHONG_ID,
  HO_LAM_HAI_ID,
  LANG_HOANG_ID,
  LIET_HO_HOANG_ID,
  MA_XA_HOANG_ID,
  AM_SUONG_ID,
  getMap,
} from "@tien-gioi/shared";
import {
  BRANCH_PARENT,
  MAP_ORDER,
  QUEST_MAP_IDS,
  findMapForMonster,
  findPortalTo,
  isMapReachableForQuest,
} from "./quest-walk";

describe("quest-walk: bản đồ nhánh phụ Hồ Lâm Hải", () => {
  it("QUEST_MAP_IDS = MAP_ORDER + nhánh phụ; MAP_ORDER KHÔNG chứa nhánh (vẫn là chuỗi tuyến tính)", () => {
    expect(BRANCH_PARENT).toEqual({
      [HO_LAM_HAI_ID]: HAC_PHONG_ID,
      [LIET_HO_HOANG_ID]: LANG_HOANG_ID,
      [MA_XA_HOANG_ID]: AM_SUONG_ID,
    });
    expect(QUEST_MAP_IDS).toEqual([...MAP_ORDER, HO_LAM_HAI_ID, LIET_HO_HOANG_ID, MA_XA_HOANG_ID]);
    expect(MAP_ORDER as readonly string[]).not.toContain(HO_LAM_HAI_ID);
  });

  it("findPortalTo: từ cha vào nhánh = cổng phụ `hac_phong_dong`; từ nhánh ra = cổng về `ho_lam_hai_nam`; từ nơi khác đi tới cha trước", () => {
    // Đột biến ĐỎ: bỏ nhánh xử lý nhánh phụ trong `findPortalTo` -> trả null (MAP_ORDER không có nhánh) -> ĐỎ.
    expect(findPortalTo(HAC_PHONG_ID, HO_LAM_HAI_ID)?.id).toBe("hac_phong_dong");
    expect(findPortalTo(HO_LAM_HAI_ID, HAC_PHONG_ID)?.id).toBe("ho_lam_hai_nam");
    expect(findPortalTo(HO_LAM_HAI_ID, DEFAULT_MAP_ID)?.id).toBe("ho_lam_hai_nam"); // ra khỏi nhánh qua cha, rồi mới đi tiếp
    const tuLacHa = findPortalTo(DEFAULT_MAP_ID, HO_LAM_HAI_ID);
    expect(tuLacHa).not.toBeNull(); // Lạc Hà -> (đi tới Hắc Phong trước) -> nhánh
    expect(getMap(DEFAULT_MAP_ID)!.portals.some((p) => p.id === tuLacHa!.id)).toBe(true);
    expect(findPortalTo(HO_LAM_HAI_ID, HO_LAM_HAI_ID)).toBeNull();
  });

  it("isMapReachableForQuest: cùng bản đồ luôn được; Lạc Hà chưa tới nhánh khi cảnh giới thấp, Trúc Cơ thì tới được", () => {
    expect(isMapReachableForQuest(HO_LAM_HAI_ID, HO_LAM_HAI_ID)).toBe(true);
    expect(isMapReachableForQuest(DEFAULT_MAP_ID, HO_LAM_HAI_ID, { realm: 0, tier: 0 })).toBe(
      false,
    );
    expect(isMapReachableForQuest(HO_LAM_HAI_ID, HO_LAM_HAI_ID, { realm: 2, tier: 0 })).toBe(true);
  });

  it("Liệt Hổ Hoang (nhánh của Lang Hoang): vào / ra đúng cổng phụ, tới được từ Nguyên Anh (chênh một cấp như mọi bản đồ)", () => {
    expect(findPortalTo("lang_hoang", "liet_ho_hoang")?.id).toBe("lang_hoang_dong");
    expect(findPortalTo("liet_ho_hoang", "lang_hoang")?.id).toBe("liet_ho_hoang_nam");
    expect(isMapReachableForQuest("lang_hoang", "liet_ho_hoang", { realm: 3, tier: 2 })).toBe(
      false,
    );
    expect(isMapReachableForQuest("lang_hoang", "liet_ho_hoang", { realm: 4, tier: 0 })).toBe(true);
    expect(findMapForMonster("ho_au")).toBe("liet_ho_hoang");
  });

  it("findMapForMonster: loài Hồ sinh ở Hồ Lâm Hải (nhánh) tìm ra đúng bản đồ; loài Lạc Hà vẫn ra Lạc Hà", () => {
    expect(findMapForMonster("ngu_vi_yeu_ho")).toBe(HO_LAM_HAI_ID);
    expect(findMapForMonster("tho")).toBe(DEFAULT_MAP_ID);
  });
});
