// Đoạt xá (QUYET_DINH_M3 mục 118.8, 119; `docs/THIET_KE_THO_NGUYEN.md` mục 6): một loại kỳ ngộ, dùng nguyên khung `ky-ngo.ts`.
// Người chơi không tự đoạt xá; dữ liệu (DX-1, DX-3) nằm ở bảng riêng và bật bằng cờ riêng `DOAT_XA`.
import {
  KY_NGO_CHOICES_MAX,
  KY_NGO_STAT_MAX,
  KY_NGO_TEXT_MAX,
  KY_NGO_TU_VI_PCT_MAX,
  KY_NGO_WEAKEN_MS_MAX,
  kyNgoViolations,
  type KetCucKyNgo,
  type LuaChonKyNgo,
  type NoiKyNgo,
  type SuKienKyNgo,
} from "./ky-ngo";

export type NoiDoatXa = NoiKyNgo;
export type KetCucDoatXa = KetCucKyNgo;
export type LuaChonDoatXa = LuaChonKyNgo;
export type SuKienDoatXa = SuKienKyNgo;

export const DOAT_XA_TU_VI_PCT_MAX = KY_NGO_TU_VI_PCT_MAX;
export const DOAT_XA_STAT_MAX = KY_NGO_STAT_MAX;
export const DOAT_XA_WEAKEN_MS_MAX = KY_NGO_WEAKEN_MS_MAX;
export const DOAT_XA_TEXT_MAX = KY_NGO_TEXT_MAX;
export const DOAT_XA_CHOICES_MAX = KY_NGO_CHOICES_MAX;

/** Lỗi của bảng sự kiện đoạt xá (rỗng = hợp lệ). */
export function doatXaViolations(list: readonly SuKienDoatXa[]): string[] {
  return kyNgoViolations(list);
}
