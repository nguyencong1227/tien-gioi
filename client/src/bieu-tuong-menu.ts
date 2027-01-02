// Biểu tượng của thanh thẻ đáy và các ô bảng Menu (#3889, thẻ UI-11): tra tên -> phần tử hình. Module lá, chỉ bảng nạp lười dùng.
// Thẻ CHƯA được người dùng tick thì `DA_DUYET` = false: trả hình nét sẵn có trong index.html (hoặc chữ dự phòng), chưa tải tệp nào.
// Tick rồi: đổi cờ, sinh dải `assets/menu/bieu-tuong.png` bằng gen-assets; nơi gọi không phải sửa.

/** Đúng thứ tự khung của dải UI-11 (`client/scripts/giao-dien/menu.mjs`). Giá trị: [symbol sẵn có, chữ dự phòng]. */
const HINH = {
  dao_the: ["i-char", ""],
  cong_phap: ["i-skills", ""],
  tui_do: ["i-bag", ""],
  nhiem_vu: ["i-quest", ""],
  dong: ["", "✕"],
  tong_mon: ["i-sect", ""],
  xa_hoi: ["i-social", ""],
  linh_thu: ["i-linhthu", ""],
  dong_phu: ["i-dongphu", ""],
  ngoai_trang: ["i-char", ""],
  dot_pha: ["i-break", ""],
  canh_cua: ["i-portal", ""],
  ban_do: ["", "M"],
  truyen_am: ["i-talk", ""],
  am_thanh: ["", "🔊"],
  am_thanh_tat: ["", "🔇"],
  cai_dat: ["", "⚙"],
} as const;

export type BieuTuongMenu = keyof typeof HINH;
export const BIEU_TUONG_MENU = Object.keys(HINH) as BieuTuongMenu[];
export const DA_DUYET = false;

/** Hình thuần trang trí (`aria-hidden`): nơi gọi PHẢI có nhãn chữ bên cạnh. `co` là cạnh tính bằng px, bội của 24 để nét không nhoè. */
export function bieuTuongMenu(
  doc: Document,
  id: BieuTuongMenu,
  co: 24 | 48 = 24,
  duyet: boolean = DA_DUYET,
): HTMLElement {
  const el = doc.createElement("span");
  el.className = "ico bt-menu"; // `.ico svg` ở style.css cho nét vẽ và cỡ 1,15em của hình cũ
  el.setAttribute("aria-hidden", "true");
  el.style.cssText = `width:${co}px;height:${co}px;font-size:${co / 1.2}px;line-height:1;color:#ffe08a`;
  const [symbol, chu] = HINH[id];
  if (duyet)
    el.style.cssText += `;background:url("/assets/menu/bieu-tuong.png") ${-BIEU_TUONG_MENU.indexOf(id) * co}px 0/auto ${co}px no-repeat;image-rendering:pixelated`;
  // hằng trong bảng trên, không nối dữ liệu động
  else if (symbol) el.innerHTML = `<svg focusable="false"><use href="#${symbol}" /></svg>`;
  else el.textContent = chu;
  return el;
}
