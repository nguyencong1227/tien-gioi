// Phần DOM của hộp thoại Thợ Tóc (#2000 L5, phần 3, lát 2). Tách khỏi `ui.ts` / panel vì mẫu của repo giữ `innerHTML` ở tệp riêng (như `tower-gate-ui.ts`); HTML ở đây do `salonRowsHtml` dựng và ĐÃ thoát mọi chuỗi.

/** Thay toàn bộ nội dung `host` bằng các hàng chọn đã dựng. */
export function fillSalonRows(host: HTMLElement, html: string): void {
  host.innerHTML = html;
}
