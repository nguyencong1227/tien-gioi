// Phần HIỂN THỊ THUẦN (không DOM, không Phaser) của hộp cửa hàng phục sức (#2658 d): HTML các nhóm hàng + chữ trạng thái, dựng từ `cosshop-model.ts`. Mọi chuỗi đưa vào HTML đã qua `esc`.
// Dùng lại lớp `.wd-*` / `.look-*` của bảng Ngoại trang và hộp Thợ Tóc nên CSS riêng chỉ có phần hàng hàng hoá (`.cs-*`).
import { esc } from "./look-pick-view";
import {
  shopButtonLabel,
  shopGroups,
  shopMissingText,
  shopPriceText,
  shopRowAria,
  type ShopRow,
} from "./cosshop-model";

/** Lời chào của người bán phục sức (chữ của client: lời thoại NPC chỉ máy chủ dùng, bản dựng client cắt bỏ). */
export const COSSHOP_GREETING = "Chọn món ngươi thích, bấm tên để mặc thử, vừa ý hãy mua.";

/** Chữ khi chưa có hàng nào (bảng không có mục `shop` hợp giới). */
export const COSSHOP_EMPTY = "Hôm nay cửa hàng chưa có hàng cho ngươi.";

/**
 * HTML các nhóm hàng (một nhóm mỗi ô có hàng): tiêu đề ô, rồi mỗi món một dòng gồm nút chọn mặc thử (tên + mô tả), giá và nút Mua. `selectedId` đánh dấu món đang mặc thử.
 * Nút chọn mang `data-cs-pick`, nút mua mang `data-cs-buy` (cùng id món) để bộ nghe uỷ quyền ở panel; nút Mua khoá (`disabled`) khi đã có / thiếu tiền, chữ nút nói rõ vì sao.
 */
export function cosShopRowsHtml(rows: readonly ShopRow[], selectedId: string | undefined): string {
  if (rows.length === 0) return `<p class="wd-status">${esc(COSSHOP_EMPTY)}</p>`;
  return shopGroups(rows)
    .map((g) => {
      const items = g.rows
        .map((r) => {
          const id = esc(r.def.id);
          const sel = r.def.id === selectedId;
          const missing = shopMissingText(r);
          const cls = `cs-row${r.owned ? " is-owned" : ""}${sel ? " is-selected" : ""}`;
          return (
            `<li class="${cls}">` +
            `<button type="button" class="cs-pick" data-cs-pick="${id}" aria-pressed="${sel}" aria-label="${esc(shopRowAria(r))}">` +
            `<span class="cs-name">${esc(r.def.name)}</span>` +
            `<span class="cs-desc">${esc(r.def.desc)}</span>` +
            `</button>` +
            `<span class="cs-price">${esc(shopPriceText(r.price))}${missing ? `<span class="cs-miss">${esc(missing)}</span>` : ""}</span>` +
            `<button type="button" class="cs-buy auth-btn-primary" data-cs-buy="${id}"${r.canBuy ? "" : " disabled"}>${esc(shopButtonLabel(r))}</button>` +
            `</li>`
          );
        })
        .join("");
      return `<section class="cs-group" aria-label="${esc(g.name)}"><h3 class="cs-group-title">${esc(g.name)}</h3><ul class="cs-list">${items}</ul></section>`;
    })
    .join("");
}

/** Dòng trạng thái dưới danh sách: số Linh thạch đang có (số lạ coi là 0; chỉ để hiện chữ, nút do `ShopRow.canBuy` quyết). */
export function cosShopWalletText(coin: number): string {
  const have = Number.isFinite(coin) && coin > 0 ? Math.floor(coin) : 0;
  return `Ngươi có ${shopPriceText(have)}.`;
}
