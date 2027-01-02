// Biểu tượng của bảng Menu mới (#3889): tra tên -> phần tử hình. Module lá, chỉ bảng nạp lười dùng.
// Bốn thẻ duyệt: UI-11 (thanh thẻ đáy, ô Menu), UI-12 (ô số liệu của chiêu), UI-13 (dấu nhỏ), UI-14 (cờ hiệu tông môn). Thẻ CHƯA được người dùng tick thì `DA_DUYET` của
// nó = false: trả hình nét sẵn có trong index.html (hoặc chữ dự phòng), chưa tải tệp nào. Tick rồi: đổi cờ, sinh dải `assets/menu/<tệp>.png`
// bằng gen-assets; nơi gọi không phải sửa.
import { sectKey } from "@tien-gioi/shared";

/** Đúng thứ tự khung của dải UI-11 (`client/scripts/giao-dien/menu.mjs`). Giá trị: [symbol sẵn có, chữ dự phòng]. */
const MENU = {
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
/** Thứ tự khung của dải UI-12 (`client/scripts/giao-dien/so-lieu.mjs`). */
const SO_LIEU = {
  suc: ["i-sword", ""],
  tam: ["i-target", ""],
  hoi_chieu: ["", "⏳"],
  linh_luc: ["", "💧"],
} as const;
/** Thứ tự khung của dải UI-13 (cùng tệp mã vẽ). */
const DAU = {
  tot_hon: ["", "▲"],
  kem_hon: ["", "▼"],
  khoa: ["", "🔒"],
  moi: ["", "!"],
} as const;

type Hinh = Record<string, readonly [symbol: string, chu: string]>;
export type BieuTuongMenu = keyof typeof MENU | keyof typeof SO_LIEU;
export type DauNho = keyof typeof DAU;
export const BIEU_TUONG_MENU = Object.keys(MENU) as (keyof typeof MENU)[];
export const BIEU_TUONG_SO_LIEU = Object.keys(SO_LIEU) as (keyof typeof SO_LIEU)[];
export const DAU_NHO = Object.keys(DAU) as DauNho[];
/** Thẻ nào đã được tick, theo tên tệp dải. */
export const DA_DUYET = { "bieu-tuong": false, "so-lieu": false, dau: false, "co-hieu": false };

function ve(
  doc: Document,
  bang: Hinh,
  tep: keyof typeof DA_DUYET,
  id: string,
  co: number,
  duyet: boolean,
): HTMLElement {
  const el = doc.createElement("span");
  el.className = "ico bt-menu"; // `.ico svg` ở style.css cho nét vẽ và cỡ 1,15em của hình cũ
  el.setAttribute("aria-hidden", "true");
  el.style.cssText = `width:${co}px;height:${co}px;font-size:${co / 1.2}px;line-height:1;color:#ffe08a`;
  const [symbol, chu] = bang[id]!;
  if (duyet)
    el.style.cssText += `;background:url("/assets/menu/${tep}.png") ${-Object.keys(bang).indexOf(id) * co}px 0/auto ${co}px no-repeat;image-rendering:pixelated`;
  // hằng trong bảng trên, không nối dữ liệu động
  else if (symbol) el.innerHTML = `<svg focusable="false"><use href="#${symbol}" /></svg>`;
  else el.textContent = chu;
  return el;
}

/** Hình thuần trang trí (`aria-hidden`): nơi gọi PHẢI có nhãn chữ bên cạnh. `co` là cạnh tính bằng px, bội của 24 để nét không nhoè. */
export function bieuTuongMenu(
  doc: Document,
  id: BieuTuongMenu,
  co: 24 | 48 = 24,
  duyet?: boolean,
): HTMLElement {
  return id in SO_LIEU
    ? ve(doc, SO_LIEU, "so-lieu", id, co, duyet ?? DA_DUYET["so-lieu"])
    : ve(doc, MENU, "bieu-tuong", id, co, duyet ?? DA_DUYET["bieu-tuong"]);
}

/** Dấu nhỏ ở góc ô / cạnh chỉ số, cũng ẩn với trình đọc màn hình: nơi gọi nói nghĩa bằng chữ. `co` là bội của 12. */
export function dauNho(
  doc: Document,
  id: DauNho,
  co: 12 | 24 = 12,
  duyet: boolean = DA_DUYET.dau,
): HTMLElement {
  return ve(doc, DAU, "dau", id, co, duyet);
}

/** Dải UI-14 (`client/scripts/giao-dien/co-hieu.mjs`): 18 nền cờ rồi 6 hình thêu, mỗi khung 24x32. */
export const CO_SO_NEN = 18;
export const CO_SO_HINH = 6;
/** Chọn [nền, hình] từ biệt hiệu tông môn: mọi máy ra cùng một cờ, không cần máy chủ lưu. Khoá `sectKey` như máy chủ: hoa / thường như nhau. */
export function coCuaTong(bietHieu: string): [nen: number, hinh: number] {
  let h = 0x811c9dc5;
  for (const c of sectKey(bietHieu)) h = Math.imul(h ^ c.codePointAt(0)!, 0x01000193);
  h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d);
  h = (h ^ (h >>> 13)) >>> 0;
  return [h % CO_SO_NEN, Math.floor(h / CO_SO_NEN) % CO_SO_HINH];
}
/** Cờ hiệu của tông môn, cũng ẩn với trình đọc màn hình: nơi gọi hiện tên tông môn. Cỡ 24x32 nhân `lan`. */
export function coHieuTong(
  doc: Document,
  bietHieu: string,
  lan: 1 | 2 | 3 = 2,
  duyet: boolean = DA_DUYET["co-hieu"],
): HTMLElement {
  const [w, h] = [24 * lan, 32 * lan];
  const el = doc.createElement("span");
  el.className = "ico bt-menu";
  el.setAttribute("aria-hidden", "true");
  el.style.cssText = `width:${w}px;height:${h}px;font-size:${w / 1.2}px;line-height:1;color:#ffe08a`;
  if (!duyet) {
    el.innerHTML = '<svg focusable="false"><use href="#i-sect" /></svg>';
    return el;
  }
  const [nen, hinh] = coCuaTong(bietHieu);
  const lop = (k: number) => `url("/assets/menu/co-hieu.png") ${-k * w}px 0/auto ${h}px no-repeat`;
  el.style.cssText += `;background:${lop(CO_SO_NEN + hinh)},${lop(nen)};image-rendering:pixelated`;
  return el;
}
