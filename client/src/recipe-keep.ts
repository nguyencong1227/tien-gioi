// Mức nguyên liệu nên GIỮ lại vì còn dùng để rèn: một lần rèn cần nhiều nhất bao nhiêu `itemId` (0 nếu không công thức nào dùng). THUẦN,
// không import gì: "Bán đồ thừa" (`ban-do-thua-model.ts`, chunk `menu-moi-dao-the`) nhận hàm này từ cửa hàng (`panels/shop-forge-modal.ts`,
// chunk `ui-panels`, vốn đã giữ `RECIPES`): tự import `RECIPES` ở chunk kia sẽ tách `recipes-*.js` thành chunk chung tính vào tổng JS (+2 KB).
export interface RecipeLike {
  inputs: readonly { itemId: string; qty: number }[];
}

/** Bảng "một lần rèn cần nhiều nhất" dựng từ danh sách công thức; trả hàm tra (id lạ -> 0). */
export function recipeKeepOf(recipes: readonly RecipeLike[]): (itemId: string) => number {
  const keep = new Map<string, number>();
  for (const r of recipes) {
    for (const i of r.inputs) keep.set(i.itemId, Math.max(keep.get(i.itemId) ?? 0, i.qty));
  }
  return (itemId) => keep.get(itemId) ?? 0;
}
