// Các tệp Tiled của bản đồ thường (docs/THIET_KE_BAN_DO_TILED.md mục 4a): bản CHẠY logic `shared/maps/<id>.logic.json`, nhập tĩnh. Module này KHÔNG nằm trong `index.ts` vì mỗi lần nhập kéo theo ~16 KB gzip
// dữ liệu bản đồ: SERVER nhập ở `defineRooms` (nhận tệp lúc khởi động); CLIENT nhập ĐỘNG từ chunk game tải SAU màn đăng nhập (S3a, `client/src/game-modules.ts`: `adoptTiledMapFiles()` trước khi dựng cảnh), KHÔNG từ gói khởi động (`client/perf-budget.json`: `startupGzipKb` 220, `totalJsGzipKb` 548).
import {
  adoptTiledMaps,
  AM_SUONG_ID,
  DEFAULT_MAP_ID,
  HAC_PHONG_ID,
  HAN_VAN_ID,
  HO_LAM_HAI_ID,
  KIEM_TRACH_ID,
  LANG_HOANG_ID,
  LIET_HO_HOANG_ID,
  LINH_VIEN_SON_ID,
  MA_XA_HOANG_ID,
  THIEN_MON_HA_ID,
  TRIEU_KHU_ID,
  U_HON_DIEN_ID,
  U_HUNG_LINH_ID,
  UY_VAN_ID,
} from "./map";
import lacHaTiled from "../maps/lac_ha.logic.json";
import hacPhongTiled from "../maps/hac_phong.logic.json";
import amSuongTiled from "../maps/am_suong.logic.json";
import hanVanTiled from "../maps/han_van.logic.json";
import langHoangTiled from "../maps/lang_hoang.logic.json";
import uyVanTiled from "../maps/uy_van.logic.json";
import trieuKhuTiled from "../maps/trieu_khu.logic.json";
import uHonDienTiled from "../maps/u_hon_dien.logic.json";
import kiemTrachTiled from "../maps/kiem_trach.logic.json";
import thienMonHaTiled from "../maps/thien_mon_ha.logic.json";
import hoLamHaiTiled from "../maps/ho_lam_hai.logic.json";
import maXaHoangTiled from "../maps/ma_xa_hoang.logic.json";
import uHungLinhTiled from "../maps/u_hung_linh.logic.json";
import lietHoHoangTiled from "../maps/liet_ho_hoang.logic.json";
import linhVienSonTiled from "../maps/linh_vien_son.logic.json";

/** Tệp Tiled của từng bản đồ thường (khoá = id). Thêm bản đồ mới: thêm tệp + dòng ở đây. */
export const TILED_MAP_FILES: Readonly<Record<string, unknown>> = {
  [DEFAULT_MAP_ID]: lacHaTiled,
  [HAC_PHONG_ID]: hacPhongTiled,
  [AM_SUONG_ID]: amSuongTiled,
  [HAN_VAN_ID]: hanVanTiled,
  [LANG_HOANG_ID]: langHoangTiled,
  [UY_VAN_ID]: uyVanTiled,
  [TRIEU_KHU_ID]: trieuKhuTiled,
  [U_HON_DIEN_ID]: uHonDienTiled,
  [KIEM_TRACH_ID]: kiemTrachTiled,
  [THIEN_MON_HA_ID]: thienMonHaTiled,
  [HO_LAM_HAI_ID]: hoLamHaiTiled,
  [MA_XA_HOANG_ID]: maXaHoangTiled,
  [U_HUNG_LINH_ID]: uHungLinhTiled,
  [LIET_HO_HOANG_ID]: lietHoHoangTiled,
  [LINH_VIEN_SON_ID]: linhVienSonTiled,
};

/** Nhận cả các tệp (idempotent: gọi lại dựng lại từ tệp). Trả danh sách id đã nhận. */
export function adoptTiledMapFiles(): string[] {
  return adoptTiledMaps(TILED_MAP_FILES);
}
