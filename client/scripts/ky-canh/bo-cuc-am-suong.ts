/** Vọng Sương Trạm, Âm Sương Trạch (#2943): đồ quanh sân trạm, cùng luật chỗ đặt với `bo-cuc-lac-ha.ts`. */
import type { Dao, Vat } from "./bo-cuc";

export const DAO: readonly Dao[] = [];
export const CANH = {} as const;

export const VAT_DAT: readonly Vat[] = [
  { v: "den_chai", x: 61.2, y: 93.2, cap: 4 },
  { v: "den_chai", x: 66.8, y: 93.2, cap: 4, pha: 0.5, lat: true },
  { v: "co_phuon", x: 58.9, y: 97.2, cap: 7 },
  { v: "gia_ca", x: 69.2, y: 95.4, cap: 4 },
  // lái buôn: sạp cá phía trước; nồi canh giữa sân; thợ rèn: lò rèn
  { v: "sap_ca", x: 61.4, y: 102.6, cap: 3 },
  { v: "noi_canh", x: 65.6, y: 101.9, cap: 6 },
  { v: "lo_ren", x: 70.1, y: 103.0, cap: 6 },
];
