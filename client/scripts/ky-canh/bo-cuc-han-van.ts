/** Hàn Vân Trạm, Hàn Vân Lĩnh (#2943): đồ quanh sân trạm, cùng luật chỗ đặt với `bo-cuc-lac-ha.ts`. */
import type { Dao, Vat } from "./bo-cuc";

export const DAO: readonly Dao[] = [];
export const CANH = {} as const;

export const VAT_DAT: readonly Vat[] = [
  { v: "den_long", x: 62.2, y: 109.0, cap: 4 },
  { v: "den_long", x: 68.0, y: 108.6, cap: 4, pha: 0.5, lat: true },
  { v: "day_co", x: 59.4, y: 111.2, cap: 7 },
  { v: "chuong", x: 69.6, y: 112.2, cap: 4 },
  { v: "co_phuon", x: 71.7, y: 112.4, cap: 7 },
  // lái buôn: sạp áo lông; hoả đàn giữa sân; thợ rèn: lò rèn
  { v: "sap_long", x: 61.2, y: 118.4, cap: 3 },
  { v: "hoa_dan", x: 65.9, y: 118.4, cap: 9 },
  { v: "lo_ren", x: 69.9, y: 119.0, cap: 6 },
  { v: "co_phuon", x: 57.2, y: 117.6, cap: 7, pha: 0.4 },
];
