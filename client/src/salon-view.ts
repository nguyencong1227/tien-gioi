// Phần HIỂN THỊ THUẦN (không DOM, không Phaser) của hộp thoại Thợ Tóc (#2000 L5, phần 3, lát 2): HTML các hàng chọn + chữ báo giá, dựng từ `salon-model.ts`. Mọi chuỗi đưa vào HTML đã qua `esc`.
// Dùng lại các lớp CSS của màn tạo nhân vật (`.look-row`, `.look-label`, `.look-value`: nút >= 40 px) nên không thêm CSS riêng cho hàng chọn.
import {
  COSMETICS,
  LOOK_SALON_FEE,
  type CosmeticDef,
  type Gender,
  type Look,
  type LookKey,
} from "@tien-gioi/shared";
import { LOOK_KEY_LABELS } from "./look-pick";
import { esc } from "./look-pick-view";
import {
  salonChoiceLabel,
  salonPickableKeys,
  type SalonOffer,
  type SalonQuote,
} from "./salon-model";

/** Lời chào của Thợ Tóc (chữ của client: lời thoại NPC chỉ máy chủ dùng, bản dựng client cắt bỏ). */
export const SALON_GREETING =
  "Chọn kiểu ngươi muốn, ta chải chuốt lại cho ngươi, xem trước rồi hãy đổi.";

/**
 * HTML các hàng chọn (một hàng mỗi ô có từ 2 lựa chọn): nhãn, nút lùi, lựa chọn hiện tại (vùng thông báo), nút tiến. Bản nháp `draft` quyết định chữ hiện ra.
 * Nút mang `data-salon-key` + `data-salon-step` (-1 / 1) để bộ nghe uỷ quyền ở panel.
 */
export function salonRowsHtml(
  draft: Look,
  gender: Gender,
  owned: ReadonlySet<string>,
  table: readonly CosmeticDef[] = COSMETICS,
): string {
  return salonPickableKeys(gender, owned, table)
    .map((key: LookKey) => {
      const label = esc(LOOK_KEY_LABELS[key]);
      const value = esc(salonChoiceLabel(draft, key, gender, owned, table) || "—");
      return (
        `<div class="look-row" role="group" aria-label="${label}">` +
        `<span class="look-label">${label}</span>` +
        `<button type="button" data-salon-key="${key}" data-salon-step="-1" aria-label="${label}: lựa chọn trước">‹</button>` +
        `<output class="look-value" aria-live="polite">${value}</output>` +
        `<button type="button" data-salon-key="${key}" data-salon-step="1" aria-label="${label}: lựa chọn sau">›</button>` +
        `</div>`
      );
    })
    .join("");
}

const linhThach = (n: number): string => `${n.toLocaleString("vi-VN")} Linh thạch`;

/**
 * Dòng báo giá dưới các hàng chọn (đúng luật `lookSalon`): chưa đổi gì thì nói trước giá của lần đổi; đổi mà còn lần miễn phí thì "miễn phí"; đổi mà phải trả thì ghi phí và ví;
 * thiếu tiền thì nói rõ cần bao nhiêu. `coin` rác coi là 0 (chỉ để hiện chữ: nút do `quote.canApply` quyết).
 */
export function salonPriceText(quote: SalonQuote, offer: SalonOffer, coin: number): string {
  const have = Number.isInteger(coin) && coin >= 0 ? coin : 0;
  if (quote.block === "unchanged") {
    const fee = Number.isInteger(offer.fee) && offer.fee >= 0 ? offer.fee : LOOK_SALON_FEE; // phí lạ: bảng giá mặc định (như `salonQuote`)
    return offer.free
      ? "Lần đầu đổi diện mạo miễn phí."
      : `Mỗi lần đổi mất ${linhThach(fee)} (ngươi có ${linhThach(have)}).`;
  }
  if (quote.free) return "Lần đầu: miễn phí.";
  if (quote.block === "coin")
    return `Không đủ Linh thạch: cần ${linhThach(quote.cost)}, ngươi có ${linhThach(have)}.`;
  return `Phí đổi: ${linhThach(quote.cost)} (ngươi có ${linhThach(have)}).`;
}

/** Chữ trên nút xác nhận: kèm giá khi phải trả. */
export function salonApplyLabel(quote: SalonQuote): string {
  return quote.canApply && !quote.free && quote.cost > 0
    ? `Đổi diện mạo (${linhThach(quote.cost)})`
    : "Đổi diện mạo";
}
