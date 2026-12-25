/**
 * Trấn Lạc Hà sống động (#2943): đồ đặt ở mép sân trấn, có chuyển động nhẹ. KHÔNG đổi va chạm nên chỉ dùng vật nhỏ hoặc chân mảnh (người đi ngang qua chân như đèn, bia đã có),
 * chừa đường vào ở bốn phía (cột 48-49, hàng 47-49) và không đứng trước NPC nào. Nhà lớn cần ô chặn thật, là việc khác.
 */
import type { Dao, Vat } from "./bo-cuc";

export const DAO: readonly Dao[] = [];
export const CANH = {} as const;

export const VAT_DAT: readonly Vat[] = [
  // hai bên đường lên cổng bắc
  { v: "den_long", x: 46.2, y: 40.2, cap: 4 },
  { v: "den_long", x: 51.2, y: 40.2, cap: 4, pha: 0.5, lat: true },
  // hai góc bắc của sân: cờ phướn
  { v: "co_phuon", x: 43.4, y: 42.2, cap: 7 },
  { v: "co_phuon", x: 53.4, y: 41.6, cap: 7, pha: 0.4, lat: true },
  // giữa sân: đỉnh hương
  { v: "dinh_huong", x: 46.3, y: 47.2, cap: 5 },
  // cạnh thợ rèn, dược sư
  { v: "lo_ren", x: 54.9, y: 50.6, cap: 6 },
  { v: "lo_dan", x: 40.9, y: 51.2, cap: 6 },
  // hai sạp hàng phía nam, sau lưng người bán
  { v: "sap_vai", x: 44.6, y: 52.05, cap: 3 },
  { v: "sap_qua", x: 51.3, y: 52.05, cap: 3, pha: 0.5 },
];
