/**
 * Cổng của nền tự nhiên (mục 100): phần DUY NHẤT nằm trong gói cảnh. Bộ vẽ, bảng màu và lớp mảnh (`ground-pack.ts`) là chunk riêng, chỉ tải khi bản đồ thật sự vẽ nền này.
 */

import { hiddenMapArt } from "../hidden-map-art";
import type { Tier } from "../quality";

/** Vùng người dùng ĐÃ DUYỆT nền tự nhiên (mục 104, thẻ DH-01..16): đường người chơi vẽ nền này; `?diahinh=0` tắt. */
export const GROUND_APPROVED_MAPS: readonly string[] = [
  "trieu_khu",
  "lac_ha",
  "hac_phong",
  "am_suong",
  "han_van",
  "lang_hoang",
  "uy_van",
  "u_hon_dien",
  "kiem_trach",
  "thien_mon_ha",
  "ho_lam_hai",
  "ma_xa_hoang",
  "u_hung_linh",
  "liet_ho_hoang",
  "linh_vien_son",
  "bi_canh_linh_hu",
  "han_giao_linh",
  "me_hat_hoang",
];

/**
 * Bậc nào giữ mảnh nền ở nửa độ phân giải: Thấp và Vừa (6,5 MB thay vì 25 MB, để chỗ cho kho hình chiêu dưới trần 80 MB của bậc Vừa).
 */
export const groundHalf = (tier: Tier): boolean => tier === "low" || tier === "mid";

/**
 * Có xin nền tự nhiên cho vùng này không: `?diahinh=1` xem mọi vùng đã làm, `?diahinh=0` tắt, còn lại chỉ vùng đã duyệt. Vùng ẩn mượn hình (`hiddenMapArt`, khoá `artId` là của vùng cho mượn)
 * CHƯA được duyệt (mục 104 điểm 1): `mapId` là vùng ẩn thì chỉ cờ tường minh mới vẽ.
 */
export function groundWanted(search: string, artId: string, mapId: string = artId): boolean {
  const v = new URLSearchParams(search).get("diahinh");
  return v === "1" || (v !== "0" && !hiddenMapArt(mapId) && GROUND_APPROVED_MAPS.includes(artId));
}

/** Người dùng đã duyệt nước động (#2886; thẻ NUOC-01, mục 106 điểm 1): bật mặc định. */
export const GROUND_WAVES_APPROVED: boolean = true;

let wavesSearch: string | undefined;
let wavesOn = false;

/** Có vẽ nước động không: mặc định có, `?songbo=0` tắt; bậc Thấp và tuỳ chọn giảm chuyển động thì không bao giờ. */
export function wavesWanted(search: string, q: { tier: Tier; reducedMotion: boolean }): boolean {
  if (q.tier === "low" || q.reducedMotion) return false;
  // gọi mỗi khung hình: chỉ phân tích địa chỉ khi nó đổi
  if (search !== wavesSearch) {
    wavesSearch = search;
    const v = new URLSearchParams(search).get("songbo");
    wavesOn = v === "1" || (v !== "0" && GROUND_WAVES_APPROVED);
  }
  return wavesOn;
}
