/** Thanh Lộ Trạm, Hắc Phong Cốc (#2943): đồ quanh sân trạm, cùng luật chỗ đặt với `bo-cuc-lac-ha.ts`. Chừa cửa bí cảnh ở phía nam (ô 65, 90). */
import type { Dao, Vat } from "./bo-cuc";

export const DAO: readonly Dao[] = [];
export const CANH = {} as const;

export const VAT_DAT: readonly Vat[] = [
  { v: "den_long", x: 61.4, y: 78.9, cap: 4 },
  { v: "den_long", x: 66.6, y: 78.9, cap: 4, pha: 0.5, lat: true },
  { v: "chong_gio", x: 58.7, y: 81.2, cap: 9 },
  { v: "chong_gio", x: 70.2, y: 88.2, cap: 7, pha: 0.4 },
  { v: "co_phuon", x: 56.8, y: 86.4, cap: 8 },
  // lái buôn: sạp bên trái; trạm uý: giá binh khí
  { v: "sap_thuoc", x: 60.8, y: 87.6, cap: 3 },
  { v: "gia_khi", x: 69.2, y: 79.7, cap: 8 },
  { v: "hoa_dan", x: 63.7, y: 88.6, cap: 9 },
  { v: "hoa_dan", x: 67.4, y: 88.4, cap: 9, pha: 0.5 },
];
