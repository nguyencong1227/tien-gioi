/**
 * Đồ trong trấn của sáu vùng đã có kỳ cảnh (#2943), cùng luật chỗ đặt với `bo-cuc-lac-ha.ts`.
 * Nằm ở tờ riêng `<vùng>-tran` để duyệt và bật tắt riêng: bốn vùng trong số này đã bật kỳ cảnh cho người chơi, thêm vào cùng tờ là lộ hình chưa duyệt.
 */
import type { Vat } from "./bo-cuc";

export const TRAN_DAT: Readonly<Record<string, readonly Vat[]>> = {
  lang_hoang: [
    { v: "den_long", x: 60.4, y: 92.6, cap: 4 },
    { v: "den_long", x: 66.4, y: 92.6, cap: 4, pha: 0.5, lat: true },
    { v: "ban_co", x: 69.8, y: 94.0, cap: 4 },
    { v: "bia_ban", x: 58.4, y: 94.6, cap: 8 },
    { v: "sap_da", x: 58.2, y: 102.4, cap: 3 },
    { v: "hoa_dan", x: 60.7, y: 104.2, cap: 9 },
    { v: "lo_ren", x: 70.6, y: 102.2, cap: 6 },
    { v: "co_phuon", x: 67.7, y: 104.0, cap: 8 },
  ],
  uy_van: [
    { v: "den_long", x: 61.6, y: 92.4, cap: 4 },
    { v: "day_den", x: 58.2, y: 94.8, cap: 5 },
    { v: "ban_so", x: 70.2, y: 94.8, cap: 5 },
    { v: "da_mai", x: 70.0, y: 101.4, cap: 8 },
    { v: "lo_ren", x: 67.0, y: 104.7, cap: 6 },
    { v: "co_phuon", x: 57.4, y: 101.8, cap: 7 },
  ],
  trieu_khu: [
    { v: "den_bien", x: 61.8, y: 92.2, cap: 5 },
    { v: "gia_ca", x: 56.8, y: 95.2, cap: 4 },
    { v: "thuyen", x: 58.4, y: 103.7, cap: 4 },
    { v: "lo_ren", x: 70.1, y: 101.8, cap: 6 },
    { v: "den_chai", x: 69.8, y: 94.6, cap: 4, lat: true },
  ],
  u_hon_dien: [
    { v: "co_phuon", x: 61.2, y: 92.4, cap: 8 },
    { v: "bia", x: 66.6, y: 92.8, cap: 4 },
    { v: "leu_vai", x: 70.6, y: 94.9, cap: 6 },
    { v: "chum_nuoc", x: 57.6, y: 96.8, cap: 6 },
    { v: "lo_ren", x: 69.3, y: 103.8, cap: 6 },
    { v: "hoa_dan", x: 58.2, y: 103.0, cap: 9 },
  ],
  kiem_trach: [
    { v: "den_long", x: 60.6, y: 92.4, cap: 4 },
    { v: "co_phuon", x: 66.0, y: 92.2, cap: 7 },
    { v: "trong_tran", x: 57.8, y: 93.7, cap: 8 },
    { v: "bia", x: 69.4, y: 94.4, cap: 4 },
    { v: "gia_kiem", x: 61.0, y: 103.7, cap: 8 },
    { v: "lo_ren", x: 70.6, y: 102.2, cap: 6 },
  ],
  thien_mon_ha: [
    { v: "xich_bang", x: 61.2, y: 92.6, cap: 6 },
    { v: "lo_ren", x: 70.6, y: 94.8, cap: 6 },
    { v: "thuyen", x: 58.4, y: 102.8, cap: 4 },
    { v: "hoa_dan", x: 61.7, y: 103.6, cap: 9 },
    { v: "co_phuon", x: 67.8, y: 92.4, cap: 7 },
    { v: "den_long", x: 57.4, y: 94.8, cap: 4 },
  ],
};
