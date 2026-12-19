// Nguyên liệu riêng của Hồ tộc ở Hồ Lâm Hải (#2103 lát Hồ-A3, `docs/QUAI_YEU_TOC_DE_XUAT.md` mục 5.1): bốn món
// (da_ho_lam_hai / mat_ho / chau_mi_ho / van_tuong_ho_dien). Kiểm BẤT BIẾN dữ liệu — D tự chạy đột biến (mutate dữ liệu ->
// test ĐỎ -> `git checkout --` phục hồi) TRƯỚC khi commit (C yêu cầu #2103). Bốn luật:
// (1) mỗi nguyên liệu Hồ CHỈ rơi từ loài Hồ (KHÔNG rớt sang quái khác);
// (2) Vân Tương Hồ Điệp là vật chứng nhiệm vụ — sellPrice 0 (KHÔNG bán được);
// (3) rơi CHẮC (chance 1) từ Vạn Tướng Hồ Vương;
// (4) bốn nguyên liệu đều CÓ nơi dùng (công thức phù Hồ tộc `che_*_ho` ở `recipes.ts`) — KHÔNG phải "nguyên liệu chết".
import { describe, expect, it } from "vitest";
import { DROP_TABLES, ITEM_BY_ID, RECIPES, sellPrice } from "./index";

/** Bốn nguyên liệu riêng Hồ tộc + tập loài Hồ kỳ vọng rơi chúng (tất cả là quái Hồ Lâm Hải, `MONSTER_REALM` 2-3, `monster-realm.ts`). */
const HO_INGREDIENT_SOURCES: Record<string, readonly string[]> = {
  da_ho_lam_hai: ["ngan_ho", "nhi_vi_linh_ho"],
  mat_ho: ["hong_diep_ho", "huyen_ho"],
  chau_mi_ho: ["ngu_vi_yeu_ho", "cuu_vi_thien_ho"],
  van_tuong_ho_dien: ["van_tuong_ho_vuong"],
};

/** Loài có bảng rơi chứa `itemId`. */
const droppersOf = (itemId: string): string[] =>
  Object.entries(DROP_TABLES)
    .filter(([, table]) => table.some((e) => e.itemId === itemId))
    .map(([m]) => m);

describe("nguyên liệu riêng Hồ tộc (#2103 lát Hồ-A3)", () => {
  it("(1) mỗi nguyên liệu Hồ CHỈ rơi từ loài Hồ — đúng tập nguồn kỳ vọng, KHÔNG rớt sang quái khác", () => {
    // Đột biến ĐỎ: thêm nguyên liệu Hồ vào bảng rơi một quái KHÔNG phải Hồ (vd `ho` / `mang` / `hoang`) -> droppersOf dư -> ĐỎ.
    // Đột biến ĐỎ: xoá nguồn kỳ vọng (vd bỏ da_ho_lam_hai khỏi ngan_ho) -> droppersOf thiếu -> ĐỎ.
    for (const [itemId, expected] of Object.entries(HO_INGREDIENT_SOURCES)) {
      expect(ITEM_BY_ID[itemId], `${itemId}: tồn tại`).toBeDefined();
      const got = droppersOf(itemId).sort();
      expect(got, `${itemId}: nguồn rơi=${JSON.stringify(got)}`).toEqual([...expected].sort());
    }
  });

  it("(2)+(3) Vân Tương Hồ Điệp: vật chứng nhiệm vụ — sellPrice 0 (KHÔNG bán) và rơi CHẮC (chance 1) từ Vạn Tướng Hồ Vương", () => {
    // Đột biến ĐỎ: ai cho van_tuong_ho_dien vào ITEM_VALUE với giá > 0 -> sellPrice > 0 -> ĐỎ (mở bẫy bán nhầm vật chứng).
    expect(sellPrice("van_tuong_ho_dien"), "sellPrice phải là 0").toBe(0);
    // Đột biến ĐỎ: đổi chance rơi (vd 1 -> 0,5) hoặc bỏ nguồn -> entry/chance lệch -> ĐỎ.
    const entry = (DROP_TABLES.van_tuong_ho_vuong ?? []).find(
      (e) => e.itemId === "van_tuong_ho_dien",
    );
    expect(entry, "phải rơi từ Vạn Tướng Hồ Vương").toBeDefined();
    expect(entry!.chance, "chance rơi phải là 1 (100%)").toBe(1);
    expect(entry!.min, "min phải >= 1").toBeGreaterThanOrEqual(1);
  });

  it("(4) bốn nguyên liệu Hồ đều CÓ nơi dùng (công thức phù Hồ tộc `che_*_ho`) — KHÔNG phải nguyên liệu chết", () => {
    // Đột biến ĐỎ: xoá tất cả công thức `*_ho` dùng nguyên liệu Hồ -> không ai dùng -> ĐỎ.
    const usedIn = new Set<string>();
    for (const r of RECIPES) for (const inp of r.inputs) usedIn.add(inp.itemId);
    for (const itemId of Object.keys(HO_INGREDIENT_SOURCES))
      expect(usedIn.has(itemId), `${itemId}: phải có công thức dùng`).toBe(true);
  });
});
