// Phần DOM của hộp cửa hàng phục sức (#2658 d). Tách khỏi `ui.ts` / panel vì mẫu của repo giữ `innerHTML` ở tệp riêng (như `salon-ui.ts`); HTML ở đây do `cosShopRowsHtml` dựng và ĐÃ thoát mọi chuỗi.

/** Thay toàn bộ nội dung `host` bằng các nhóm hàng đã dựng. */
export function fillCosShopRows(host: HTMLElement, html: string): void {
  host.innerHTML = html;
}
