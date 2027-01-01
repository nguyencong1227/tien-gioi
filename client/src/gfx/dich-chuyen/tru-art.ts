/** Trụ dịch chuyển (TP-05, #3527), phần thuần: tờ hình, khung theo trạng thái. Lớp vẽ ở `tru-layer.ts`. */
export type TruTo = "be" | "tru-chua" | "tru-mo" | "tru-dung";
/** `w`, `h`, `count`: ô và số khung của tệp; `neo`: tâm mặt bệ (chỗ đặt `WaypointDef.x, y`) tính trong ô. Khớp `TO` ở `scripts/dich-chuyen/dong-goi.mjs`. */
export const TRU_TO: Readonly<Record<TruTo, { w: number; h: number; count: number; neo: readonly [number, number] }>> = {
  be: { w: 88, h: 55, count: 17, neo: [44, 20] },
  "tru-chua": { w: 72, h: 95, count: 1, neo: [36, 68] },
  "tru-mo": { w: 38, h: 88, count: 8, neo: [19, 85] },
  "tru-dung": { w: 68, h: 107, count: 8, neo: [34, 89] },
}; // prettier-ignore
/** Bậc Thấp / Vừa (VRAM gần chạm trần) chỉ giữ một khung mỗi trạng thái và không có cảnh "đang dùng": tờ -> khung giữ trong tệp. */
export const TRU_KHUNG_NHE: Partial<Record<TruTo, readonly number[]>> = {
  be: [0, 1],
  "tru-chua": [0],
  "tru-mo": [0],
};
export const TRU_MO_MS = 130;
export const TRU_DUNG_MS = 90;
const SO_KHUNG = 8;

export interface TruKhung {
  to: Exclude<TruTo, "be">;
  k: number;
  /** Khung của bệ. */
  be: number;
}

/**
 * Hình của một điểm lúc `now`. `dungLuc`: lúc bắt đầu cảnh "đang dùng" (`null` = không). `du`: tờ đủ khung (bậc Cao trở lên).
 * Hết cảnh thì về nhịp thường.
 */
export function truKhung(
  mo: boolean,
  now: number,
  dungLuc: number | null,
  du: boolean,
  itDong: boolean,
): TruKhung {
  if (!mo) return { to: "tru-chua", k: 0, be: 0 };
  if (!du || itDong) return { to: "tru-mo", k: 0, be: 1 };
  const d = dungLuc === null ? -1 : Math.floor((now - dungLuc) / TRU_DUNG_MS);
  if (d >= 0 && d < SO_KHUNG) return { to: "tru-dung", k: d, be: 1 + SO_KHUNG + d };
  const k = Math.floor(now / TRU_MO_MS) % SO_KHUNG;
  return { to: "tru-mo", k, be: 1 + k };
}
