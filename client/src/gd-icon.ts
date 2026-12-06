/**
 * G3b (#1830, 2D-6): ký hiệu ĐỔI THEO TRẠNG THÁI do mã ghi (loa bật / tắt, mắt hiện / ẩn mật khẩu). G3a chỉ thay được emoji TĨNH của `index.html` bằng cặp
 * `<span class="gd-cu">emoji</span><svg class="gd-moi ...">` (CSS của bản tự làm đổi cặp khi có `?gd=tulam`); chỗ nào mã gán `textContent = "emoji"` thì cặp tĩnh
 * bị xoá ngay lần ghi đầu. Mô-đun này dựng ĐÚNG cặp đó từ mã: bản đang dùng vẫn thấy emoji cũ (hình ẩn mặc định ở style.css), `textContent` của phần tử vẫn là
 * emoji cũ (hình không có chữ) nên kịch bản đang so chữ không vỡ.
 * Hình vẽ tay trên lưới 16x16, tô / nét theo màu chữ của chỗ chứa; bản chép tĩnh trong `index.html` phải khớp bảng này (ca canh `gd-tulam.test.ts`).
 */
export const GD_ICONS = {
  // loa: thân loa tô đặc + hai vệt âm
  loa: '<g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M2.4 6.3h2.5l3.5-3v9.4l-3.5-3H2.4z" fill="currentColor" stroke-width="1" /><path d="M10.7 5.9a3 3 0 0 1 0 4.2M12.5 4.1a5.6 5.6 0 0 1 0 7.8" stroke-width="1.3" /></g>',
  // loa tắt: cùng thân loa, hai vệt âm thay bằng dấu gạch chéo
  "loa-tat":
    '<g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M2.4 6.3h2.5l3.5-3v9.4l-3.5-3H2.4z" fill="currentColor" stroke-width="1" /><path d="M10.9 6.1l3.5 3.8M14.4 6.1l-3.5 3.8" stroke-width="1.5" /></g>',
  // mắt mở: vành mắt + con ngươi đặc
  mat: '<g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M1.6 8c1.7-2.7 3.9-4 6.4-4s4.7 1.3 6.4 4c-1.7 2.7-3.9 4-6.4 4s-4.7-1.3-6.4-4z" stroke-width="1.3" /><circle cx="8" cy="8" r="1.9" fill="currentColor" stroke="none" /></g>',
  // mắt nhắm: mí dưới + ba sợi mi
  "mat-nham":
    '<g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M1.6 6.8c1.7 2.5 3.9 3.7 6.4 3.7s4.7-1.2 6.4-3.7" stroke-width="1.4" /><path d="M4.1 9.9l-1 1.9M8 10.7v2.1M11.9 9.9l1 1.9" stroke-width="1.2" /></g>',
} as const;

export type GdIconName = keyof typeof GD_ICONS;

/** Hàm thuần: mã HTML của cặp emoji cũ / hình mới. `emoji` và `name` là HẰNG trong mã (không nhận chuỗi từ máy chủ / người chơi). */
export function gdIconHtml(emoji: string, name: GdIconName): string {
  return `<span class="gd-cu">${emoji}</span><svg class="gd-moi gd-ico-${name}" viewBox="0 0 16 16" aria-hidden="true" focusable="false">${GD_ICONS[name]}</svg>`;
}

/** Thay nội dung của `el` bằng cặp emoji cũ / hình mới (dùng thay cho `el.textContent = emoji`). */
export function setGdIcon(el: { innerHTML: string }, emoji: string, name: GdIconName): void {
  el.innerHTML = gdIconHtml(emoji, name);
}
