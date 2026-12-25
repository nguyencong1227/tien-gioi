/** Hương Hỏa Trạm, Ma Xà Hoang (#2943): đồ quanh sân trạm, cùng luật chỗ đặt với `bo-cuc-lac-ha.ts`. */
import type { Dao, Vat } from "./bo-cuc";

export const DAO: readonly Dao[] = [];
export const CANH = {} as const;

export const VAT_DAT: readonly Vat[] = [
  { v: "den_long", x: 61.2, y: 92.4, cap: 4 },
  { v: "den_long", x: 66.8, y: 92.4, cap: 4, pha: 0.5, lat: true },
  { v: "mieu", x: 58.7, y: 95.2, cap: 4 },
  { v: "vong_huong", x: 68.7, y: 96.6, cap: 5 },
  { v: "dinh_huong", x: 64.4, y: 101.4, cap: 5 },
  { v: "co_phuon", x: 60.0, y: 103.2, cap: 7 },
];
