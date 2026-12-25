/** Thệ Ấn Trạm, U Hùng Lĩnh (#2943): đồ quanh sân trạm, cùng luật chỗ đặt với `bo-cuc-lac-ha.ts`. */
import type { Dao, Vat } from "./bo-cuc";

export const DAO: readonly Dao[] = [];
export const CANH = {} as const;

export const VAT_DAT: readonly Vat[] = [
  { v: "den_long", x: 61.8, y: 92.6, cap: 4 },
  { v: "den_long", x: 67.6, y: 92.6, cap: 4, pha: 0.5, lat: true },
  { v: "coc_the", x: 59.4, y: 94.9, cap: 6 },
  { v: "ban_so", x: 60.4, y: 100.0, cap: 5 },
  { v: "hoa_dan", x: 65.8, y: 102.2, cap: 9 },
  { v: "co_phuon", x: 69.0, y: 96.8, cap: 7 },
];
