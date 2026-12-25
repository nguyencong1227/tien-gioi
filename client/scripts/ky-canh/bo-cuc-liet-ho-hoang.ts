/** Tranh Cường Trạm, Liệt Hổ Hoang (#2943): đồ quanh sân trạm, cùng luật chỗ đặt với `bo-cuc-lac-ha.ts`. */
import type { Dao, Vat } from "./bo-cuc";

export const DAO: readonly Dao[] = [];
export const CANH = {} as const;

export const VAT_DAT: readonly Vat[] = [
  { v: "den_long", x: 61.4, y: 92.4, cap: 4 },
  { v: "gia_khi", x: 58.9, y: 95.8, cap: 8 },
  { v: "trong_tran", x: 69.0, y: 100.4, cap: 8 },
  { v: "moc_nhan", x: 59.6, y: 102.9, cap: 8 },
  { v: "moc_nhan", x: 62.2, y: 103.4, cap: 8, pha: 0.4 },
  { v: "hoa_dan", x: 64.7, y: 102.4, cap: 9 },
  { v: "co_phuon", x: 69.6, y: 93.6, cap: 8 },
  { v: "co_phuon", x: 57.2, y: 101.8, cap: 8, pha: 0.4 },
];
