/** Mị Ảnh Trạm, Hồ Lâm Hải (#2943): đồ quanh sân trạm, cùng luật chỗ đặt với `bo-cuc-lac-ha.ts`. */
import type { Dao, Vat } from "./bo-cuc";

export const DAO: readonly Dao[] = [];
export const CANH = {} as const;

export const VAT_DAT: readonly Vat[] = [
  { v: "den_long", x: 61.4, y: 92.6, cap: 4 },
  { v: "day_den", x: 66.7, y: 103.4, cap: 5 },
  { v: "quan_tra", x: 58.9, y: 95.3, cap: 3 },
  { v: "gia_mat_na", x: 59.6, y: 103.0, cap: 5 },
  { v: "co_phuon", x: 69.6, y: 96.4, cap: 7 },
  { v: "den_long", x: 70.0, y: 101.6, cap: 4, pha: 0.5 },
];
