// Phần DOM của bảng Ngoại trang (#2000 lát 3b): dựng bằng `createElement` + `textContent` (KHÔNG `innerHTML`: tên / mô tả mục lấy từ bảng của `shared/` nhưng vẫn không đưa vào HTML thô).
// Phần thuần (danh sách, chữ, chọn mã) ở `wardrobe.ts`; module này chỉ import module LÁ nên `panels/wardrobe-modal.ts` dùng được trong chunk nạp lười.
import type { Look } from "@tien-gioi/shared";
import { LOOK_KEY_LABELS, paletteLabel } from "./look-pick";
import { lookSwatchColor } from "./look-pick-view";
import { ROOT_PALETTE_KEYS, itemBadge, itemHint, type WardrobeSlotView } from "./wardrobe";

const el = <K extends keyof HTMLElementTagNameMap>(
  tag: K,
  cls?: string,
  text?: string,
): HTMLElementTagNameMap[K] => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
};

/** Hàng thẻ chọn ô (Y phục, Quần váy, Hài...): `aria-selected` đúng ô đang chọn; số mục đang có ghi trong nhãn để người đọc màn hình biết ô nào trống. */
export function fillSlotTabs(
  host: HTMLElement,
  views: readonly WardrobeSlotView[],
  selected: string,
) {
  host.replaceChildren(
    ...views.map((v) => {
      const b = el("button", "wd-tab", v.label);
      b.type = "button";
      b.id = `wd-tab-${v.slot}`;
      b.dataset.slot = v.slot;
      b.dataset.nav = `tab:${v.slot}`; // `withFocusKept` (panel-nav.ts) trả focus đúng thẻ sau khi vẽ lại
      b.setAttribute("role", "tab");
      b.setAttribute("aria-selected", String(v.slot === selected));
      b.setAttribute("aria-controls", "wd-items");
      b.tabIndex = v.slot === selected ? 0 : -1; // một điểm dừng Tab cho cả hàng; mũi tên trái / phải đi giữa các thẻ (xem `panels/wardrobe-modal.ts`)
      if (v.worn !== 0 && !v.required) b.classList.add("has-worn"); // ô gốc luôn có mục đang dùng: không đánh dấu
      return b;
    }),
  );
}

/**
 * Danh sách mục của một ô: dòng đầu "Không đeo" (gỡ), rồi từng mục. Mục khoá dùng `aria-disabled` (vẫn focus được để đọc cách mở khoá), KHÔNG `disabled`.
 * Bấm do bộ nghe uỷ quyền ở panel xử lý qua `data-code`.
 */
export function fillItems(host: HTMLElement, sv: WardrobeSlotView) {
  host.setAttribute("aria-labelledby", `wd-tab-${sv.slot}`);
  const rows: HTMLElement[] = [];
  if (!sv.required) {
    // ô gốc (mặt, tóc) luôn có một mục nên không có dòng "Không đeo"
    const none = el("button", "wd-item", "");
    none.type = "button";
    none.dataset.code = "0";
    none.dataset.nav = "item:0";
    none.setAttribute("aria-pressed", String(sv.worn === 0));
    none.classList.toggle("worn", sv.worn === 0);
    none.append(
      el("span", "wd-name", "Không đeo"),
      el("span", "wd-badge", sv.worn === 0 ? "Đang chọn" : "Gỡ"),
    );
    rows.push(none);
  }
  for (const it of sv.items) {
    const b = el("button", `wd-item ${it.status}`);
    b.type = "button";
    b.dataset.code = String(it.code);
    b.dataset.nav = `item:${it.code}`;
    b.setAttribute("aria-pressed", String(it.status === "worn"));
    if (it.status === "locked") b.setAttribute("aria-disabled", "true");
    b.append(
      el("span", "wd-name", it.name),
      el(
        "span",
        "wd-badge",
        sv.required && it.status === "worn" ? "Đang dùng" : itemBadge(it.status),
      ),
    );
    if (it.desc) b.append(el("span", "wd-desc", it.desc));
    const hint = itemHint(it);
    if (hint) b.append(el("span", it.status === "locked" ? "wd-how" : "wd-note", hint));
    rows.push(b);
  }
  if (sv.items.length === 0) rows.push(el("p", "wd-empty", "Chưa có mục nào cho ô này."));
  host.replaceChildren(...rows);
}

/** Hai hàng nhuộm màu (A / B): nút lùi / tới + số thứ tự màu (0 = màu gốc). */
export function fillDye(host: HTMLElement, look: Look) {
  host.replaceChildren(
    ...(["dyeA", "dyeB"] as const).map((key) => {
      const row = el("div", "wd-dye-row");
      row.dataset.dyeKey = key;
      const prev = el("button", "", "‹");
      prev.type = "button";
      prev.dataset.dyeStep = "-1";
      prev.dataset.nav = `dye:${key}:-1`;
      prev.setAttribute("aria-label", `${LOOK_KEY_LABELS[key]}: màu trước`);
      const next = el("button", "", "›");
      next.type = "button";
      next.dataset.dyeStep = "1";
      next.dataset.nav = `dye:${key}:1`;
      next.setAttribute("aria-label", `${LOOK_KEY_LABELS[key]}: màu sau`);
      row.append(
        el("span", "look-label", LOOK_KEY_LABELS[key]),
        prev,
        el("span", "wd-dye-val", look[key] === 0 ? "Màu gốc" : `Màu ${look[key]}`),
        next,
      );
      return row;
    }),
  );
}

/**
 * Ba hàng màu của DIỆN MẠO (da, màu mắt, màu tóc; #2658 phần c): ô màu hiện màu thật + chữ giá trị + nút lùi / tới, như hàng nhuộm nhưng khoá riêng (`data-pal-key` / `data-pal-step`, lớp `wd-pal-row`)
 * để kịch bản kiểm của hàng nhuộm (`.wd-dye-row`) không lẫn. Đổi miễn phí (không nói phí ở đây: tủ đồ không thu).
 */
export function fillRootPalette(host: HTMLElement, look: Look) {
  host.replaceChildren(
    ...ROOT_PALETTE_KEYS.map((key) => {
      const row = el("div", "wd-pal-row");
      row.dataset.palKey = key;
      const prev = el("button", "", "‹");
      prev.type = "button";
      prev.dataset.palStep = "-1";
      prev.dataset.nav = `pal:${key}:-1`;
      prev.setAttribute("aria-label", `${LOOK_KEY_LABELS[key]}: lựa chọn trước`);
      const next = el("button", "", "›");
      next.type = "button";
      next.dataset.palStep = "1";
      next.dataset.nav = `pal:${key}:1`;
      next.setAttribute("aria-label", `${LOOK_KEY_LABELS[key]}: lựa chọn sau`);
      const chip = el("span", "wd-pal-chip");
      chip.setAttribute("aria-hidden", "true");
      const color = lookSwatchColor(key, look[key]);
      if (color) chip.style.setProperty("--sw", color);
      const val = el("span", "wd-pal-val", paletteLabel(key, look[key]));
      val.setAttribute("aria-live", "polite");
      row.append(el("span", "look-label", LOOK_KEY_LABELS[key]), prev, chip, val, next);
      return row;
    }),
  );
}
