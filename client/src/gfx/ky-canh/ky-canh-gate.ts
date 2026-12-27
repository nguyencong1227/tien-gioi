/** Cổng của kỳ cảnh (mục 104.3, #2964): phần DUY NHẤT nằm trong gói cảnh; lớp vẽ là chunk nạp lười. */
import { khuDanCuThayTo } from "../khu-dan-cu/khu-dan-cu-gate";
import type { Tier } from "../quality";

/** Tờ kỳ cảnh đã có: id bản đồ, hoặc `<id>-tran` = đồ trong trấn (#2943) của vùng đã có kỳ cảnh, duyệt và bật riêng. */
export const KY_CANH_MAPS: readonly string[] = [
  "am_suong",
  "bi_canh_linh_hu",
  "hac_phong",
  "han_van",
  "ho_lam_hai",
  "kiem_trach",
  "kiem_trach-tran",
  "lac_ha",
  "lang_hoang",
  "lang_hoang-tran",
  "liet_ho_hoang",
  "linh_vien_son",
  "ma_xa_hoang",
  "thien_mon_ha",
  "thien_mon_ha-tran",
  "trieu_khu",
  "trieu_khu-tran",
  "u_hon_dien",
  "u_hon_dien-tran",
  "u_hung_linh",
  "uy_van",
  "uy_van-tran",
];
/** Bản đồ người dùng ĐÃ DUYỆT kỳ cảnh: vẽ cho mọi người chơi. */
export const KY_CANH_APPROVED: readonly string[] = [
  "bi_canh_linh_hu",
  "kiem_trach",
  "lang_hoang",
  "thien_mon_ha",
  "trieu_khu",
  "u_hon_dien",
  "uy_van",
]; // KC-01..04 (mục 107, 108.1), KC-05, 06, 22 (mục 116)

/** Có vẽ kỳ cảnh không: `?kycanh=1` xem trước, `?kycanh=0` tắt. Bậc Thấp không bao giờ (bộ nhớ hình đã sát trần); tờ đã nằm trong khu dân cư đang hiện thì cũng không. */
export function kyCanhWanted(search: string, mapId: string, tier: Tier): boolean {
  if (tier === "low" || !KY_CANH_MAPS.includes(mapId)) return false;
  if (khuDanCuThayTo(search, mapId)) return false;
  const v = new URLSearchParams(search).get("kycanh");
  return v === "1" || (v !== "0" && KY_CANH_APPROVED.includes(mapId));
}
