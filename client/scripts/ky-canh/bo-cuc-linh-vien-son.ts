/** Thính Kinh Trạm, Linh Viên Sơn (#2943): đồ quanh sân trạm, cùng luật chỗ đặt với `bo-cuc-lac-ha.ts`. */
import type { Dao, Vat } from "./bo-cuc";

export const DAO: readonly Dao[] = [];
export const CANH = {} as const;

export const VAT_DAT: readonly Vat[] = [
  { v: "den_long", x: 61.2, y: 92.4, cap: 4 },
  { v: "den_long", x: 66.8, y: 92.4, cap: 4, pha: 0.5, lat: true },
  { v: "ban_chep", x: 60.4, y: 100.8, cap: 5 },
  { v: "dinh_huong", x: 63, y: 100.9, cap: 5 },
  { v: "gia_tranh", x: 66.4, y: 104.7, cap: 6 },
  { v: "chuong", x: 69, y: 100.6, cap: 4 },
  { v: "co_phuon", x: 57.6, y: 102.4, cap: 7 },
];
