// "Bán đồ thừa" (#3883): luật chọn sẵn, đọc dữ liệu thật của `shared/` (nguyên liệu `long_tho` cần 12 cho một lần rèn, vũ khí `lang_nha_kiem` phàm
// phẩm kém `hac_ho_kiem` linh phẩm...). Túi giả 24 ô, đồ mặc dựng bằng `equipmentOf`.
import { describe, expect, it } from "vitest";
import {
  RECIPES,
  SHOP_MAX_QTY,
  sellPrice,
  type Inventory,
  type QuestProgress,
} from "@tien-gioi/shared";
import {
  SURPLUS_MAX_RARITY,
  questKeep,
  rowStillValid,
  surplusRows,
  surplusTotals,
  type SurplusCtx,
} from "./ban-do-thua-model";
import { equipmentOf } from "./equip-panel";
import { recipeKeepOf } from "./recipe-keep";

// chỉ dùng DỮ LIỆU THẬT: cửa hàng đưa đúng hàm này vào tấm (xem `recipe-keep.ts`)
const recipeKeep = recipeKeepOf(RECIPES);

const bag = (put: Record<number, [string, number]>): Inventory => {
  const inv: Inventory = Array.from({ length: 24 }, () => null);
  for (const [i, [itemId, qty]] of Object.entries(put)) inv[Number(i)] = { itemId, qty };
  return inv;
};
const ctx = (over: Partial<SurplusCtx> & Pick<SurplusCtx, "inv">): SurplusCtx => ({
  eq: equipmentOf(null),
  realm: 1,
  tier: 9,
  locked: new Set(),
  active: [],
  recipeKeep,
  ...over,
});

describe("nguyên liệu dư", () => {
  it("chỉ phần VƯỢT mức một lần rèn cần nhiều nhất (long_tho giữ 12): 20 cái -> bán 8", () => {
    expect(recipeKeep("long_tho")).toBe(12);
    const rows = surplusRows(ctx({ inv: bag({ 3: ["long_tho", 20] }) }));
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({
      slot: 3,
      itemId: "long_tho",
      qty: 8,
      unit: sellPrice("long_tho"),
      why: "material",
      whyText: "Giữ 12, dư 8",
    });
    expect(rows[0].total).toBe(8 * sellPrice("long_tho"));
  });

  it("không dư thì không hiện (đúng 12 cái thì giữ hết)", () => {
    expect(surplusRows(ctx({ inv: bag({ 0: ["long_tho", 12] }) }))).toEqual([]);
    expect(surplusRows(ctx({ inv: bag({ 0: ["long_tho", 5] }) }))).toEqual([]);
  });

  it("nhiều ô cùng loại: phần dư lấy từ ô CUỐI trước, ô đầu giữ nguyên", () => {
    const rows = surplusRows(ctx({ inv: bag({ 2: ["long_tho", 10], 9: ["long_tho", 10] }) }));
    expect(rows.map((r) => [r.slot, r.qty])).toEqual([[9, 8]]);
    // ô cuối chỉ có 4: 14 - 12 = 2 dư, vẫn lấy từ ô cuối
    const rows2 = surplusRows(ctx({ inv: bag({ 2: ["long_tho", 10], 9: ["long_tho", 4] }) }));
    expect(rows2.map((r) => [r.slot, r.qty])).toEqual([[9, 2]]);
  });

  it("một ô không bán quá SHOP_MAX_QTY một tin; phần còn lại ở các ô khác", () => {
    const rows = surplusRows(ctx({ inv: bag({ 0: ["long_tho", 99], 1: ["long_tho", 99] }) }));
    // 198 - 12 = 186 dư: ô cuối 99, ô đầu 87
    expect(rows.map((r) => [r.slot, r.qty])).toEqual([
      [0, 87],
      [1, 99],
    ]);
    expect(rows.every((r) => r.qty <= SHOP_MAX_QTY)).toBe(true);
  });

  it("túi hỏng có ô > SHOP_MAX_QTY: vẫn không bán quá trần một tin (phần còn lại để lần sau)", () => {
    const rows = surplusRows(ctx({ inv: bag({ 0: ["long_tho", 150] }) }));
    expect(rows.map((r) => [r.slot, r.qty])).toEqual([[0, SHOP_MAX_QTY]]);
  });

  it("nguyên liệu hiếm (bảo phẩm trở lên), món khoá, vật liệu không công thức, đan, kinh quyển: KHÔNG chọn sẵn", () => {
    const inv = bag({
      0: ["vay_mang", 99], // bảo phẩm, có công thức
      1: ["long_tho", 40], // thường nhưng khoá
      2: ["trung_bach_linh_ho", 5], // vật liệu không thuộc công thức (linh thú)
      3: ["hoi_huyet_dan", 30], // đan
      4: ["kinh_hoa_van_kiem", 3], // kinh quyển
    });
    expect(surplusRows(ctx({ inv, locked: new Set(["long_tho"]) }))).toEqual([]);
    // bỏ khoá: chỉ long_tho hiện
    expect(surplusRows(ctx({ inv })).map((r) => r.itemId)).toEqual(["long_tho"]);
    expect(SURPLUS_MAX_RARITY).toBe(1);
  });

  it("nhiệm vụ đang làm đòi nộp: số nhiệm vụ đòi; id nhiệm vụ lạ bị bỏ", () => {
    const active: QuestProgress[] = [{ id: "tru_tho", step: 0, count: 0 }];
    expect(questKeep("long_tho", active)).toBe(3);
    expect(questKeep("nanh_soi", active)).toBe(0);
    expect(questKeep("long_tho", [{ id: "constructor", step: 0, count: 0 }])).toBe(0);
    expect(questKeep("long_tho", [])).toBe(0);
  });

  it("mức giữ là nhiệm vụ CỘNG một lần rèn (nộp nhiệm vụ tiêu thật vật phẩm, trả xong vẫn còn đủ một lần rèn), không phải số lớn hơn", () => {
    const active: QuestProgress[] = [{ id: "tru_tho", step: 0, count: 0 }];
    const need = questKeep("long_tho", active);
    const forge = recipeKeep("long_tho");
    expect(need).toBeGreaterThan(0);
    expect(forge).toBeGreaterThan(0);
    const keep = need + forge; // 3 + 12
    // đúng mức giữ: không dư (nếu lấy max thì đã bán 3 cái)
    expect(surplusRows(ctx({ inv: bag({ 3: ["long_tho", keep] }), active }))).toEqual([]);
    // vượt mức giữ 5 cái: chỉ bán 5, ghi rõ mức giữ đã cộng
    const rows = surplusRows(ctx({ inv: bag({ 3: ["long_tho", keep + 5] }), active }));
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({ slot: 3, qty: 5, whyText: `Giữ ${keep}, dư 5` });
    // không có nhiệm vụ: quay về chỉ một lần rèn
    expect(surplusRows(ctx({ inv: bag({ 3: ["long_tho", keep] }) }))).toHaveLength(1);
  });
});

describe("trang bị thường kém hơn", () => {
  const worn = equipmentOf({ weapon: "hac_ho_kiem" });

  it("phàm phẩm kém món đang mặc ở cùng ô: chọn sẵn, nói rõ lý do", () => {
    const rows = surplusRows(ctx({ eq: worn, inv: bag({ 5: ["lang_nha_kiem", 1] }) }));
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({ slot: 5, itemId: "lang_nha_kiem", qty: 1, why: "worse" });
    expect(rows[0].whyText).toBe("Kém hơn đồ đang mặc");
  });

  it("bản sao món đang mặc: 'Trùng món đang mặc'", () => {
    const rows = surplusRows(ctx({ eq: worn, inv: bag({ 0: ["hac_ho_kiem", 1] }) }));
    expect(rows.map((r) => r.whyText)).toEqual(["Trùng món đang mặc"]);
  });

  it("ô trống (món trong túi là đồ tốt hơn), món hơn, chưa đủ cảnh giới: GIỮ", () => {
    // không mặc gì: lang_nha_kiem thêm được sức mạnh -> tốt hơn -> giữ
    expect(surplusRows(ctx({ inv: bag({ 0: ["lang_nha_kiem", 1] }) }))).toEqual([]);
    // đang mặc phàm phẩm, trong túi có linh phẩm hơn -> giữ
    const low = equipmentOf({ weapon: "lang_nha_kiem" });
    expect(surplusRows(ctx({ eq: low, inv: bag({ 0: ["hac_ho_kiem", 1] }) }))).toEqual([]);
    // chưa đủ bậc để mặc hac_ho_kiem (cần tầng 6): giữ cho sau này
    expect(surplusRows(ctx({ eq: low, tier: 0, inv: bag({ 0: ["hac_ho_kiem", 1] }) }))).toEqual([]);
  });

  it("bảo phẩm trở lên và món khoá không bao giờ chọn sẵn dù kém", () => {
    const strong = equipmentOf({ weapon: "xich_mang_kiem" });
    expect(
      surplusRows(ctx({ eq: strong, realm: 2, tier: 9, inv: bag({ 0: ["lang_nha_kiem", 1] }) })),
    ).toHaveLength(1);
    const wornRare = equipmentOf({ weapon: "lang_nha_kiem" });
    expect(
      surplusRows(ctx({ eq: wornRare, realm: 2, tier: 9, inv: bag({ 0: ["xich_mang_kiem", 1] }) })),
    ).toEqual([]);
    expect(
      surplusRows(
        ctx({
          eq: worn,
          locked: new Set(["lang_nha_kiem"]),
          inv: bag({ 0: ["lang_nha_kiem", 1] }),
        }),
      ),
    ).toEqual([]);
  });
});

describe("tổng và kiểm lại túi", () => {
  const inv = bag({ 1: ["long_tho", 20], 4: ["nanh_soi", 25] });
  const rows = surplusRows(ctx({ inv }));

  it("xếp theo ô túi; tổng chỉ cộng các ô đang chọn", () => {
    expect(rows.map((r) => r.slot)).toEqual([1, 4]);
    const all = surplusTotals(rows, new Set([1, 4]));
    expect(all).toEqual({ count: 2, coin: rows[0].total + rows[1].total });
    expect(surplusTotals(rows, new Set([4]))).toEqual({ count: 1, coin: rows[1].total });
    expect(surplusTotals(rows, new Set())).toEqual({ count: 0, coin: 0 });
    expect(surplusTotals(rows, new Set([7]))).toEqual({ count: 0, coin: 0 });
  });

  it("rowStillValid: đúng món + đủ số lượng; món đổi / ít đi / hết thì không", () => {
    expect(rowStillValid(inv, rows[0])).toBe(true);
    expect(rowStillValid(bag({ 1: ["long_tho", 8] }), rows[0])).toBe(true); // còn đủ số sẽ bán
    expect(rowStillValid(bag({ 1: ["long_tho", 7] }), rows[0])).toBe(false);
    expect(rowStillValid(bag({ 1: ["nanh_soi", 99] }), rows[0])).toBe(false);
    expect(rowStillValid(bag({}), rows[0])).toBe(false);
  });
});
