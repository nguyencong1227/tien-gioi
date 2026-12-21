// Nguyên liệu riêng của Xà tộc ở Ma Xà Hoang (#2104 lát Xà-A3, `docs/QUAI_YEU_TOC_DE_XUAT.md` mục 5.2): bốn món
// (xa_thue / xa_dam / linh_xa_chau / xa_quan_nghich_lan). Cùng khuôn `ho-toc-nguyen-lieu.test.ts` (Hồ-A3). Kiểm BẤT BIẾN dữ liệu, sáu luật:
// (1) mỗi nguyên liệu Xà CHỈ rơi từ loài Xà (KHÔNG rớt sang quái khác);
// (2) Xà Quân Nghịch Lân là vật chứng nhiệm vụ — sellPrice 0 (KHÔNG bán được);
// (3) rơi CHẮC (chance 1) từ Bách Miếu Xà Vương;
// (4) bốn nguyên liệu đều CÓ nơi dùng (công thức phù Xà tộc `che_*_xa` ở `recipes.ts`) — KHÔNG phải "nguyên liệu chết";
// (5) công thức GỐC (không hậu tố `_xa`) KHÔNG đòi nguyên liệu Xà — nhánh Xà chỉ là đường thay thế, KHÔNG chặn mạch chính;
// (6) mỗi `che_X_xa` có công thức gốc `che_X` CÙNG đầu ra / phí / NPC, và KHÔNG nhiều món hơn công thức gốc.
import { describe, expect, it } from "vitest";
import { DROP_TABLES, ITEM_BY_ID, MONSTER_REALM, RECIPES, sellPrice } from "./index";

/** Bốn nguyên liệu riêng Xà tộc + tập loài Xà kỳ vọng rơi chúng (tất cả là quái Ma Xà Hoang, `MONSTER_REALM` 3). */
const XA_INGREDIENT_SOURCES: Record<string, readonly string[]> = {
  xa_thue: ["thanh_lan_mang", "xa_tram"],
  xa_dam: ["bich_lan_xa", "xa_ma_mang"],
  linh_xa_chau: ["kim_lan_mang", "huyen_lan_xa_quan"],
  xa_quan_nghich_lan: ["bach_mieu_xa_vuong"],
};

/** Loài có bảng rơi chứa `itemId`. */
const droppersOf = (itemId: string): string[] =>
  Object.entries(DROP_TABLES)
    .filter(([, table]) => table.some((e) => e.itemId === itemId))
    .map(([m]) => m);

describe("nguyên liệu riêng Xà tộc (#2104 lát Xà-A3)", () => {
  it("(1) mỗi nguyên liệu Xà CHỈ rơi từ loài Xà — đúng tập nguồn kỳ vọng (bậc Kim Đan), KHÔNG rớt sang quái khác", () => {
    // Đột biến ĐỎ: thêm nguyên liệu Xà vào bảng rơi một quái KHÔNG phải Xà (vd `ho` / `mang` / `ngan_ho`) -> droppersOf dư -> ĐỎ.
    // Đột biến ĐỎ: xoá nguồn kỳ vọng (vd bỏ xa_thue khỏi thanh_lan_mang) -> droppersOf thiếu -> ĐỎ.
    for (const [itemId, expected] of Object.entries(XA_INGREDIENT_SOURCES)) {
      expect(ITEM_BY_ID[itemId], `${itemId}: tồn tại`).toBeDefined();
      const got = droppersOf(itemId).sort();
      expect(got, `${itemId}: nguồn rơi=${JSON.stringify(got)}`).toEqual([...expected].sort());
      for (const m of got) expect(MONSTER_REALM[m], `${itemId} <- ${m}: bậc`).toBe(3);
    }
  });

  it("(2)+(3) Xà Quân Nghịch Lân: vật chứng nhiệm vụ — sellPrice 0 (KHÔNG bán) và rơi CHẮC (chance 1) từ Bách Miếu Xà Vương", () => {
    // Đột biến ĐỎ: ai cho xa_quan_nghich_lan vào ITEM_VALUE với giá > 0 -> sellPrice > 0 -> ĐỎ (mở bẫy bán nhầm vật chứng).
    expect(sellPrice("xa_quan_nghich_lan"), "sellPrice phải là 0").toBe(0);
    // Đột biến ĐỎ: đổi chance rơi (vd 1 -> 0,5) hoặc bỏ nguồn -> entry / chance lệch -> ĐỎ.
    const entry = (DROP_TABLES.bach_mieu_xa_vuong ?? []).find(
      (e) => e.itemId === "xa_quan_nghich_lan",
    );
    expect(entry, "phải rơi từ Bách Miếu Xà Vương").toBeDefined();
    expect(entry!.chance, "chance rơi phải là 1 (100%)").toBe(1);
    expect(entry!.min, "min phải >= 1").toBeGreaterThanOrEqual(1);
    // ba nguyên liệu còn lại bán được (giá > 0) và tăng theo độ hiếm
    const gia = ["xa_thue", "xa_dam", "linh_xa_chau"].map((id) => sellPrice(id));
    for (const g of gia) expect(g, "giá bán > 0").toBeGreaterThan(0);
    expect(gia[0]).toBeLessThan(gia[1]);
    expect(gia[1]).toBeLessThan(gia[2]);
  });

  it("(4) bốn nguyên liệu Xà đều CÓ nơi dùng (công thức phù Xà tộc `che_*_xa`) — KHÔNG phải nguyên liệu chết", () => {
    // Đột biến ĐỎ: xoá tất cả công thức `*_xa` dùng nguyên liệu Xà -> không ai dùng -> ĐỎ.
    const usedIn = new Set<string>();
    for (const r of RECIPES.filter((x) => x.id.endsWith("_xa")))
      for (const inp of r.inputs) usedIn.add(inp.itemId);
    for (const itemId of Object.keys(XA_INGREDIENT_SOURCES))
      expect(usedIn.has(itemId), `${itemId}: phải có công thức \`*_xa\` dùng`).toBe(true);
  });

  it("(5) công thức GỐC (không hậu tố `_xa`) KHÔNG chứa nguyên liệu Xà — nhánh Xà không chặn mạch chính", () => {
    // Đột biến ĐỎ: chèn `["xa_thue", 2]` vào `che_thanhphong` (người chưa tới Ma Xà Hoang không chế được phù) -> ĐỎ.
    const xaItems = new Set(Object.keys(XA_INGREDIENT_SOURCES));
    for (const r of RECIPES.filter((x) => !x.id.endsWith("_xa"))) {
      const bad = r.inputs.filter((i) => xaItems.has(i.itemId)).map((i) => i.itemId);
      expect(bad, `${r.id}: công thức gốc KHÔNG được đòi nguyên liệu Xà`).toEqual([]);
    }
  });

  it("(6) mỗi công thức `che_X_xa` có công thức gốc `che_X` CÙNG đầu ra / phí / NPC và không nhiều món hơn gốc", () => {
    // Đột biến ĐỎ: đổi phí `che_loino_xa` 6000 -> 5000 (hoặc đổi output / npcId) -> lệch gốc -> ĐỎ.
    // Đột biến ĐỎ: tăng số món (vd xa_thue 2 -> 6) làm tổng món vượt gốc -> ĐỎ.
    const byId = new Map(RECIPES.map((r) => [r.id, r]));
    const xaRecipes = RECIPES.filter((r) => r.id.endsWith("_xa"));
    expect(xaRecipes.length, "phải có đủ bốn công thức thay thế Xà").toBe(4);
    const tong = (r: { inputs: { qty: number }[] }) => r.inputs.reduce((a, i) => a + i.qty, 0);
    for (const r of xaRecipes) {
      const base = byId.get(r.id.slice(0, -"_xa".length));
      expect(base, `${r.id}: phải có công thức gốc`).toBeDefined();
      expect(r.output, `${r.id}: output`).toEqual(base!.output);
      expect(r.coin ?? 0, `${r.id}: phí`).toBe(base!.coin ?? 0);
      expect(r.npcId, `${r.id}: npcId`).toBe(base!.npcId);
      expect(tong(r), `${r.id}: tổng món`).toBeLessThanOrEqual(tong(base!));
    }
  });
});
