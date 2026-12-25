// Mô hình THUẦN (không DOM, không Phaser) của cửa hàng phục sức ("cosshop"; tên khác `shop-*` là cửa hàng vật phẩm) (#2658 phần d, mục 98.2): người bán phục sức (`COSMETIC_NPCS` vai `shop`) bán mục ngoại trang có nguồn `shop` bằng Linh thạch.
//
// Luật là của MÁY CHỦ (`server/src/systems/look.ts`, `lookBuy`): chỉ bán mục `shop`, chưa gỡ (`retired`), hợp giới; đã có thì không bán lại; không đủ Linh thạch thì không trừ gì;
// NPC phải có vai `shop` và đứng trong `NPC_RANGE`. Client dựng danh sách và đóng gói tin bằng CHÍNH các hàm của `shared/` để thứ người chơi thấy không đoán luật riêng; máy chủ
// vẫn kiểm lại tất cả, nên mọi chỗ ở đây chỉ để VẼ / KHOÁ NÚT cho đúng (không bao giờ là cổng chặn gian lận).
//  - Danh sách: mục `shop` chưa gỡ, hợp giới, xếp theo ô (thứ tự `COSMETIC_SLOTS`) rồi giá tăng dần rồi mã.
//  - Một dòng: đã có (không bán lại), đủ tiền, hay thiếu bao nhiêu Linh thạch.
//  - Mua: gửi `lookBuy { npcId, id }` (id NPC đúng `LOOK_NPC_ID_RE`, id món đúng `COSMETIC_ID_RE`); máy chủ đáp bằng toast kết quả + tin `wardrobe` (kho mới) và trừ ví.
import {
  CODE_LOOK_KEYS,
  COSMETICS,
  COSMETIC_ID_RE,
  COSMETIC_SLOTS,
  COSMETIC_SLOT_NAMES,
  LOOK_NPC_ID_RE,
  cosmeticFitsGender,
  type CosmeticDef,
  type CosmeticSlot,
  type Gender,
  type Look,
  type LookKey,
} from "@tien-gioi/shared";

/** Một dòng của cửa hàng (đã tính theo người xem). */
export interface ShopRow {
  def: CosmeticDef;
  /** Giá (Linh thạch), số nguyên >= 0 từ bảng; không bao giờ NaN / âm. */
  price: number;
  /** Đã sở hữu: không bán lại. */
  owned: boolean;
  /** Đủ Linh thạch (đã có thì coi như không cần: `false`). */
  affordable: boolean;
  /** Còn thiếu bao nhiêu Linh thạch (0 khi đủ hoặc đã có). */
  missing: number;
  /** Bấm "Mua" được: chưa có và đủ tiền. */
  canBuy: boolean;
}

/** Giá của một mục `shop`: số nguyên hữu hạn >= 0 (bảng lạ / hỏng không làm hiện "NaN" hay số âm). */
export function shopPrice(def: CosmeticDef): number {
  if (def.source.kind !== "shop") return 0;
  const p = def.source.price;
  return Number.isFinite(p) && p > 0 ? Math.floor(p) : 0;
}

const SLOT_ORDER = new Map<CosmeticSlot, number>(COSMETIC_SLOTS.map((s, i) => [s, i]));

/**
 * Mục đang bán cho người giới `gender`: nguồn `shop`, chưa gỡ, hợp giới. Xếp theo ô, giá, mã. Bảng không có mục `shop` thì rỗng
 * (cửa hàng báo "chưa có hàng", không vỡ).
 */
export function shopCatalog(
  gender: Gender,
  table: readonly CosmeticDef[] = COSMETICS,
): CosmeticDef[] {
  return table
    .filter((d) => d.source.kind === "shop" && d.retired !== true && cosmeticFitsGender(d, gender))
    .sort(
      (a, b) =>
        (SLOT_ORDER.get(a.slot) ?? 99) - (SLOT_ORDER.get(b.slot) ?? 99) ||
        shopPrice(a) - shopPrice(b) ||
        a.code - b.code,
    );
}

/** Danh sách dòng cho người đang có `coin` Linh thạch và sở hữu `owned` (id ngoại trang). `coin` không hợp lệ coi như 0. */
export function shopRows(
  gender: Gender,
  owned: ReadonlySet<string>,
  coin: number,
  table: readonly CosmeticDef[] = COSMETICS,
): ShopRow[] {
  const have = Number.isFinite(coin) && coin > 0 ? Math.floor(coin) : 0;
  return shopCatalog(gender, table).map((def) => {
    const price = shopPrice(def);
    const has = owned.has(def.id);
    const affordable = !has && have >= price;
    return {
      def,
      price,
      owned: has,
      affordable,
      missing: has ? 0 : Math.max(0, price - have),
      canBuy: !has && have >= price,
    };
  });
}

/** Nhóm dòng theo ô (giữ thứ tự của `shopRows`), để vẽ tiêu đề "Mũ phát quan", "Phụ kiện"... Ô không có hàng thì không có nhóm. */
export function shopGroups(
  rows: readonly ShopRow[],
): { slot: CosmeticSlot; name: string; rows: ShopRow[] }[] {
  const out: { slot: CosmeticSlot; name: string; rows: ShopRow[] }[] = [];
  for (const r of rows) {
    let g = out.find((x) => x.slot === r.def.slot);
    if (!g) {
      g = { slot: r.def.slot, name: COSMETIC_SLOT_NAMES[r.def.slot], rows: [] };
      out.push(g);
    }
    g.rows.push(r);
  }
  return out;
}

/** Chữ giá: "1.800 Linh thạch" (nhóm nghìn theo `vi-VN`, cùng cách viết với hộp Thợ Tóc `salon-view.ts`); số lạ in 0. */
export function shopPriceText(price: number): string {
  const p = Number.isFinite(price) && price > 0 ? Math.floor(price) : 0;
  return `${p.toLocaleString("vi-VN")} Linh thạch`;
}

/** Chữ trên nút của một dòng: Mua / Đã có / Thiếu tiền (ngắn để nút không bóp cột tên; số thiếu ghi riêng ở `shopMissingText`). */
export function shopButtonLabel(row: ShopRow): string {
  if (row.owned) return "Đã có";
  return row.canBuy ? "Mua" : "Thiếu tiền";
}

/** Dòng phụ dưới giá cho món chưa mua được vì thiếu Linh thạch: "Thiếu 600 Linh thạch"; rỗng khi đã có hoặc đủ tiền. */
export function shopMissingText(row: ShopRow): string {
  return !row.owned && !row.canBuy && row.missing > 0 ? `Thiếu ${shopPriceText(row.missing)}` : "";
}

/** Câu cho trình đọc màn hình của một dòng: tên, ô, giá và tình trạng. */
export function shopRowAria(row: ShopRow): string {
  const tinhTrang = row.owned
    ? "đã có"
    : row.canBuy
      ? "mua được"
      : `thiếu ${shopPriceText(row.missing)}`;
  return `${row.def.name}, ${COSMETIC_SLOT_NAMES[row.def.slot]}, giá ${shopPriceText(row.price)}, ${tinhTrang}`;
}

/**
 * Tin `lookBuy` cho dòng `row` ở người bán `npcId`; `undefined` khi chắc chắn bị từ chối (đã có, thiếu tiền, id NPC / món sai văn phạm):
 * không gửi thứ bị từ chối (đỡ tin rác). Máy chủ vẫn kiểm lại.
 */
export function shopBuyPayload(
  npcId: string,
  row: ShopRow,
): { npcId: string; id: string } | undefined {
  if (!LOOK_NPC_ID_RE.test(npcId) || !COSMETIC_ID_RE.test(row.def.id)) return undefined;
  if (!row.canBuy) return undefined;
  return { npcId, id: row.def.id };
}

/**
 * Ngoại hình khi MẶC THỬ món `def` (xem trước, chưa mua): ngoại hình hiện có nhưng ô của món đó mang mã của món. Ô nào không phải ô mã (không xảy ra với bảng thật) hoặc không có món
 * thì trả đúng ngoại hình hiện có. KHÔNG sửa `look`; chỉ để vẽ xem trước, không gửi lên máy chủ.
 */
export function shopTryOn(look: Look, def: CosmeticDef | undefined): Look {
  if (!def || !(CODE_LOOK_KEYS as readonly string[]).includes(def.slot)) return look;
  return { ...look, [def.slot as LookKey]: def.code };
}
