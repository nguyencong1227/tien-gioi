// "Bán đồ thừa" ở cửa hàng (#3883, QUYET_DINH_M3 mục 151.5: "chọn sẵn nguyên liệu dư / đồ thường kém hơn, xem lại rồi mới bán, bỏ qua món
// khoá; <= 3 chạm sau khi mở cửa hàng"). Lớp THUẦN (không DOM / Phaser) để test được; phần vẽ ở `panels/ban-do-thua.ts`, CÙNG chunk
// `menu-moi-dao-the` (dùng chung `equip-better`: đặt chunk riêng thì Rollup tách phần chung thành chunk vô danh tính vào tổng JS).
//
// Luật chọn (CHỈ gợi ý chọn sẵn: người chơi xem lại và bỏ chọn được; máy chủ vẫn kiểm giá, khoá món, tầm NPC, ví đầy khi nhận tin `sell`):
//  - chỉ món BÁN ĐƯỢC (`sellPrice` > 0), KHÔNG khoá (`lockedItems`), độ hiếm <= phàm / linh phẩm (`SURPLUS_MAX_RARITY`): bảo phẩm trở lên
//    không bao giờ được chọn sẵn;
//  - nguyên liệu (`material`) CÓ công thức rèn dùng nó: phần VƯỢT mức cần giữ = số các nhiệm vụ đang làm còn đòi nộp CỘNG số một lần rèn
//    cần nhiều nhất của công thức nào dùng nó (nộp nhiệm vụ tiêu thật vật phẩm, nên trả xong vẫn còn đủ một lần rèn). Vật liệu KHÔNG thuộc công thức nào (trứng linh thú, hạt giống...: hệ thống khác dùng) và
//    đan dược, kinh quyển không bao giờ được chọn sẵn, vì đoán "dư" ở đó dễ bán nhầm đồ còn cần;
//  - trang bị (`equip`): món KÉM HƠN hoặc KHÔNG KHÁC món đang mặc ở cùng ô (`compareGear`: `worse` / `same`); ô trống, món hơn, vừa hơn vừa
//    kém, hoặc chưa đủ cảnh giới để mặc thì GIỮ.
import {
  ITEM_BY_ID,
  QUEST_BY_ID,
  SHOP_MAX_QTY,
  sellPrice,
  type Inventory,
  type QuestProgress,
} from "@tien-gioi/shared";
import { compareGear } from "./equip-better";
import type { FullEquip } from "./equip-panel";

/** Độ hiếm cao nhất được chọn sẵn: 0 phàm phẩm, 1 linh phẩm. */
export const SURPLUS_MAX_RARITY = 1;

export type SurplusWhy = "material" | "worse";

export interface SurplusRow {
  /** Ô túi (chỉ số trong `Inventory`) */
  slot: number;
  itemId: string;
  name: string;
  rarity: number;
  /** Số lượng sẽ bán từ ô này (<= số đang có và <= `SHOP_MAX_QTY`) */
  qty: number;
  /** Giá thu mua một cái */
  unit: number;
  total: number;
  why: SurplusWhy;
  /** Câu giải thích ngắn hiện dưới tên ("Giữ 3, dư 7", "Kém hơn đồ đang mặc") */
  whyText: string;
}

export interface SurplusCtx {
  inv: Inventory;
  eq: FullEquip;
  realm: number;
  tier: number;
  /** Món đang khoá (`InvMsg.locked`): không bao giờ chọn sẵn */
  locked: ReadonlySet<string>;
  /** Nhiệm vụ đang làm: vật phẩm bước `collect` được giữ lại cho tới khi trả */
  active: readonly QuestProgress[];
  /** Một lần rèn cần nhiều nhất bao nhiêu `itemId` (`recipeKeepOf` của `recipe-keep.ts`, do cửa hàng đưa sang: xem ghi chú ở đó) */
  recipeKeep: (itemId: string) => number;
}

/** Số `itemId` mà các nhiệm vụ đang làm còn đòi nộp (cộng mọi bước `collect` của mọi nhiệm vụ; id lạ bị bỏ). */
export function questKeep(itemId: string, active: readonly QuestProgress[]): number {
  let n = 0;
  for (const p of active) {
    if (!Object.hasOwn(QUEST_BY_ID, p.id)) continue;
    for (const st of QUEST_BY_ID[p.id].steps) {
      if (st.kind === "collect" && st.itemId === itemId) n += st.count;
    }
  }
  return n;
}

/** Các món thừa gợi ý bán, theo thứ tự ô túi. Không đổi `ctx`. */
export function surplusRows(ctx: SurplusCtx): SurplusRow[] {
  const rows: SurplusRow[] = [];
  const mats = new Map<string, number[]>(); // itemId -> các ô chứa nguyên liệu đó
  for (let i = 0; i < ctx.inv.length; i++) {
    const s = ctx.inv[i];
    if (!s || !Object.hasOwn(ITEM_BY_ID, s.itemId)) continue;
    const def = ITEM_BY_ID[s.itemId];
    const unit = sellPrice(def.id);
    if (unit <= 0 || ctx.locked.has(def.id) || def.rarity > SURPLUS_MAX_RARITY) continue;
    if (def.type === "equip") {
      const verdict = compareGear(ctx.eq, def.id, ctx.realm, ctx.tier).verdict;
      if (verdict !== "worse" && verdict !== "same") continue;
      const qty = Math.min(s.qty, SHOP_MAX_QTY);
      rows.push({
        slot: i,
        itemId: def.id,
        name: def.name,
        rarity: def.rarity,
        qty,
        unit,
        total: unit * qty,
        why: "worse",
        whyText: verdict === "same" ? "Trùng món đang mặc" : "Kém hơn đồ đang mặc",
      });
    } else if (def.type === "material" && ctx.recipeKeep(def.id) > 0) {
      const at = mats.get(def.id);
      if (at) at.push(i);
      else mats.set(def.id, [i]);
    }
  }
  for (const [id, slots] of mats) {
    const def = ITEM_BY_ID[id];
    const unit = sellPrice(id);
    const have = slots.reduce((n, i) => n + ctx.inv[i]!.qty, 0);
    // CỘNG, không lấy số lớn hơn: nộp nhiệm vụ (`npc.ts`) tiêu thật vật phẩm bước `collect`, còn một lần rèn vẫn cần đủ sau đó (A review #4030)
    const keep = questKeep(id, ctx.active) + ctx.recipeKeep(id);
    let extra = have - keep;
    // lấy từ ô CUỐI trước: các ô đầu giữ nguyên chỗ quen thuộc của người chơi
    for (let k = slots.length - 1; k >= 0 && extra > 0; k--) {
      const i = slots[k];
      const qty = Math.min(ctx.inv[i]!.qty, extra, SHOP_MAX_QTY);
      rows.push({
        slot: i,
        itemId: id,
        name: def.name,
        rarity: def.rarity,
        qty,
        unit,
        total: unit * qty,
        why: "material",
        whyText: keep > 0 ? `Giữ ${keep}, dư ${have - keep}` : `Dư ${have}`,
      });
      extra -= qty;
    }
  }
  return rows.sort((a, b) => a.slot - b.slot);
}

/** Tổng số món và Linh thạch nhận của các hàng đang chọn (`picked` = ô túi). */
export function surplusTotals(
  rows: readonly SurplusRow[],
  picked: ReadonlySet<number>,
): { count: number; coin: number } {
  let count = 0;
  let coin = 0;
  for (const r of rows) {
    if (!picked.has(r.slot)) continue;
    count++;
    coin += r.total;
  }
  return { count, coin };
}

/** Túi còn đúng món + đủ số lượng như lúc xem (túi có thể đổi khi hộp mở: nhặt, dùng, máy chủ gửi lại). */
export function rowStillValid(
  inv: Inventory,
  r: Pick<SurplusRow, "slot" | "itemId" | "qty">,
): boolean {
  const s = inv[r.slot];
  return !!s && s.itemId === r.itemId && s.qty >= r.qty;
}
