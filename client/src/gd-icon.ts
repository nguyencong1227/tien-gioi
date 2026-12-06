/**
 * G3b (#1830, 2D-6): ký hiệu ĐỔI THEO TRẠNG THÁI do mã ghi (loa bật / tắt, mắt hiện / ẩn mật khẩu). G3a chỉ thay được emoji TĨNH của `index.html` bằng cặp
 * `<span class="gd-cu">emoji</span><svg class="gd-moi ...">` (CSS của bản tự làm đổi cặp khi có `?gd=tulam`); chỗ nào mã gán `textContent = "emoji"` thì cặp tĩnh
 * bị xoá ngay lần ghi đầu. Mô-đun này dựng ĐÚNG cặp đó từ mã: bản đang dùng vẫn thấy emoji cũ (hình ẩn mặc định ở style.css), `textContent` của phần tử vẫn là
 * emoji cũ (hình không có chữ) nên kịch bản đang so chữ không vỡ.
 * MỘT bảng một chiều: mỗi khoá giữ cả emoji cũ lẫn hình mới, chỗ gọi chỉ truyền KHOÁ (kiểu là hợp các khoá: không truyền được chuỗi động, emoji và hình không
 * lệch nhau được). Chuỗi HTML chỉ dựng từ bảng hằng này: KHÔNG nối số / chữ của máy chủ hay người chơi vào (ca canh `gd-tulam.test.ts` giữ).
 * Hình vẽ tay trên lưới 16x16, tô / nét theo màu chữ của chỗ chứa; bản chép tĩnh trong `index.html` phải khớp bảng này.
 */
const NET = '<g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">';
// thân loa dùng chung cho hai trạng thái
const THAN_LOA =
  '<path d="M2.4 6.3h2.5l3.5-3v9.4l-3.5-3H2.4z" fill="currentColor" stroke-width="1" />';

export const GD_ICONS = {
  // loa: thân loa tô đặc + hai vệt âm
  loa: {
    emoji: "🔊",
    svg:
      NET +
      THAN_LOA +
      '<path d="M10.7 5.9a3 3 0 0 1 0 4.2M12.5 4.1a5.6 5.6 0 0 1 0 7.8" stroke-width="1.3" /></g>',
  },
  // loa tắt: cùng thân loa, hai vệt âm thay bằng dấu gạch chéo
  "loa-tat": {
    emoji: "🔇",
    svg: NET + THAN_LOA + '<path d="M10.9 6.1l3.5 3.8M14.4 6.1l-3.5 3.8" stroke-width="1.5" /></g>',
  },
  // mắt mở (mật khẩu đang ẩn): vành mắt + con ngươi đặc
  mat: {
    emoji: "👁",
    svg:
      NET +
      '<path d="M1.6 8c1.7-2.7 3.9-4 6.4-4s4.7 1.3 6.4 4c-1.7 2.7-3.9 4-6.4 4s-4.7-1.3-6.4-4z" stroke-width="1.3" /><circle cx="8" cy="8" r="1.9" fill="currentColor" stroke="none" /></g>',
  },
  // mắt nhắm (mật khẩu đang hiện): mí dưới + ba sợi mi
  "mat-nham": {
    emoji: "🙈",
    svg:
      NET +
      '<path d="M1.6 6.8c1.7 2.5 3.9 3.7 6.4 3.7s4.7-1.2 6.4-3.7" stroke-width="1.4" /><path d="M4.1 9.9l-1 1.9M8 10.7v2.1M11.9 9.9l1 1.9" stroke-width="1.2" /></g>',
  },
  // Linh thạch (G3a): viên đá lam có vạch cắt, màu riêng của tiền tệ (không theo màu chữ). CÓ `label`: ở nhãn giá hình là ĐƠN VỊ ("Mua (12 💎)"), emoji cũ bị ẩn
  // khi bật bản tự làm nên hình phải tự mang nghĩa cho trình đọc màn hình (xem `mangNhan` của gdIconHtml / setGdText)
  "linh-thach": {
    emoji: "💎",
    label: "Linh thạch",
    svg: '<path d="M4.4 1.2h7.2l3.8 4.6L8 15.2.6 5.8Z" fill="#5fb8e0" stroke="#0b0a08" stroke-width="1" stroke-linejoin="round" /><path d="M1.4 5.8h13.2M4.8 1.6l1 4.2L8 14.4l2.2-8.6 1-4.2" fill="none" stroke="#e2f6ff" stroke-width=".9" stroke-linejoin="round" opacity=".9" />',
  },
  // hai kiếm chéo (G3a-2): ấn kết thúc thách đấu
  kiem: {
    emoji: "⚔",
    svg: '<g fill="none" stroke="currentColor" stroke-linecap="round"><path d="M2.6 2.4l8.6 8.8M13.4 2.4l-8.6 8.8" stroke-width="1.7" /><path d="M9.3 13.1l3.8-3.9M6.7 13.1L2.9 9.2" stroke-width="1.5" /><path d="M11.7 11.7l2 2M4.3 11.7l-2 2" stroke-width="1.9" /></g>',
  },
  // vương miện (G3a-3 lát 7): dấu đội trưởng trong bảng tổ đội. CÓ `label`: hình đứng một mình trước tên, không chữ nào cạnh nó nói "đội trưởng"
  "vuong-mien": {
    emoji: "👑",
    label: "Đội trưởng",
    svg:
      NET +
      '<path d="M2.6 11.6L1.8 4.9l3.5 2.9L8 3.1l2.7 4.7 3.5-2.9-.8 6.7z" fill="currentColor" stroke-width="1" /><path d="M2.9 13.9h10.2" stroke-width="1.5" /></g>',
  },
  // ổ khoá (G3a-3 lát 7): xuất thân chưa mở ở Hoàng Tuyền; luôn đi kèm chữ "Khóa" nên không mang nhãn
  "o-khoa": {
    emoji: "🔒",
    svg:
      NET +
      '<path d="M3.5 7.5h9v6.2h-9z" fill="currentColor" stroke-width="1" /><path d="M5.5 7.3V5.3a2.5 2.5 0 0 1 5 0v2" stroke-width="1.5" /></g>',
  },
  // khiên (G3a-3 lát 7): dòng "Giáp: nhận N% sát thương" trên thanh trùm. MỘT khối đặc phủ gần hết lưới: ô của nó chỉ rộng bằng ký tự cũ (~10 px ở cỡ 12 px),
  // bản nửa đặc nửa viền co lại còn ~7 px, yếu hơn hẳn ký tự cũ
  khien: {
    emoji: "🛡",
    svg:
      NET +
      '<path d="M8 1.2l6.3 2.2v4.5c0 3.4-2.3 5.9-6.3 7.5-4-1.6-6.3-4.1-6.3-7.5V3.4z" fill="currentColor" stroke-width="1" /></g>',
  },
  // tim (G3a-3 lát 7): trùm đang hồi máu / đã hồi; tô đặc theo màu chữ của chip lục (chữ cạnh nó nói "hồi máu" nên không mang nhãn)
  tim: {
    emoji: "💚",
    svg:
      NET +
      '<path d="M8 13.7C4.3 10.9 1.8 8.6 1.8 6a3.1 3.1 0 0 1 6.2-1.3A3.1 3.1 0 0 1 14.2 6c0 2.6-2.5 4.9-6.2 7.7z" fill="currentColor" stroke-width="1" /></g>',
  },
  // kéo (G3a-3 lát 7): "Đã CẮT hồi máu của trùm"; hai vòng tay cầm + hai lưỡi chéo
  keo: {
    emoji: "✂",
    svg:
      NET +
      '<path d="M5.5 5.6l8.9 6.1M5.5 10.4l8.9-6.1" stroke-width="1.5" /><circle cx="3.9" cy="4.3" r="1.9" stroke-width="1.3" /><circle cx="3.9" cy="11.7" r="1.9" stroke-width="1.3" /></g>',
  },
  // bảng kẹp (G3a-3 lát 9): nút "Sao chép" mã khôi phục; kẹp tô đặc + viền bảng + hai dòng chữ, theo màu chữ của nút (chữ "Sao chép" cạnh nó là tên)
  "bang-chep": {
    emoji: "📋",
    svg:
      NET +
      '<path d="M5.7 1.7h4.6v2.7H5.7z" fill="currentColor" stroke-width="1" /><path d="M4.2 3.1h-1v11.1h9.6V3.1h-1M5.7 8h4.6M5.7 10.9h3.1" stroke-width="1.3" /></g>',
  },
} as const;

export type GdIconName = keyof typeof GD_ICONS;

/**
 * Hàm thuần: mã HTML của cặp emoji cũ / hình mới của MỘT khoá trong bảng. Mặc định hình là TRANG TRÍ (`aria-hidden`): tên do chỗ chứa hoặc chữ bên cạnh đảm
 * nhận. `mangNhan` = true (chỉ có tác dụng với khoá có `label`): hình là `role="img"` mang tên đó, dùng khi hình là thứ DUY NHẤT báo đơn vị ("Mua (12 💎)").
 */
export function gdIconHtml(name: GdIconName, mangNhan = false): string {
  const ico = GD_ICONS[name];
  const a11y =
    mangNhan && "label" in ico ? `role="img" aria-label="${ico.label}"` : 'aria-hidden="true"';
  return `<span class="gd-cu">${ico.emoji}</span><svg class="gd-moi gd-ico-${name}" viewBox="0 0 16 16" ${a11y} focusable="false">${ico.svg}</svg>`;
}

/**
 * Thay nội dung của `el` bằng cặp emoji cũ / hình mới (dùng thay cho `el.textContent = emoji`). Mặc định hình là trang trí (nút chứa nó đã có tên);
 * `mangNhan` = true khi hình đứng riêng là thứ DUY NHẤT báo nghĩa (vương miện đội trưởng): hình mang `label` của khoá.
 */
export function setGdIcon(el: { innerHTML: string }, name: GdIconName, mangNhan = false): void {
  el.innerHTML = gdIconHtml(name, mangNhan);
}

/** Phần tử nhận chữ kèm ký hiệu: đủ ba thao tác của `Element` mà `setGdText` dùng. */
export interface GdTextTarget {
  textContent: string | null;
  append(text: string): void;
  insertAdjacentHTML(position: "beforeend", html: string): void;
}

/**
 * Ghi câu có ký hiệu (vd `Mua (12 💎)`) vào `el` thay cho `el.textContent = text`. Chữ / số ĐỘNG đi vào bằng `textContent` / `append` (nút văn bản, KHÔNG qua bộ
 * phân tích HTML); chỉ mỗi chỗ emoji của khoá `name` trong câu được thay bằng cặp cũ / mới dựng từ bảng hằng. `textContent` của `el` sau khi ghi == `text`.
 * Hình mang tên đơn vị cho trình đọc màn hình CHỈ KHI câu không tự nêu tên đó ("+350 Linh thạch 💎" đã nêu: hình là trang trí, khỏi đọc trùng).
 */
export function setGdText(el: GdTextTarget, text: string, name: GdIconName): void {
  const ico = GD_ICONS[name];
  const mangNhan = "label" in ico && !text.includes(ico.label);
  const parts = text.split(ico.emoji);
  el.textContent = parts[0]!;
  for (let i = 1; i < parts.length; i++) {
    el.insertAdjacentHTML("beforeend", gdIconHtml(name, mangNhan));
    if (parts[i]) el.append(parts[i]!);
  }
}
