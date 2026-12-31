// TRÙM nhiều khung (Dev M, QUYET_DINH_M3 mục 97 / 99): `gen-quai.mjs` gộp vào `QUAI_KHUNG`. Để riêng cho ba dev thêm loài mà không đụng cùng dòng.
import { BACH_MIEU_XA_VUONG } from "./trum-bach-mieu-xa-vuong.mjs";
import { BACH_SAT_HO_VUONG } from "./trum-bach-sat-ho-vuong.mjs";
import { CO_CHIEN_KHOI_TUONG } from "./trum-co-chien-khoi-tuong.mjs";
import { DAI_THANH_VIEN } from "./trum-dai-thanh-vien.mjs";
import { DOAN_THIEN_CHIEN_HON } from "./trum-doan-thien-chien-hon.mjs";
import { GIAO_HOANG } from "./trum-giao-hoang.mjs";
import { GIAO_THU_MO } from "./trum-giao-thu-mo.mjs";
import { HAC_GIAO } from "./trum-hac-giao.mjs";
import { HAI_CA_NGU_CO } from "./trum-hai-ca-ngu-co.mjs";
import { HAT_HOANG_THU_LANG } from "./trum-hat-hoang-thu-lang.mjs";
import { HO_HOANG_TAN_HON } from "./trum-ho-hoang-tan-hon.mjs";
import { HUYEN_LAN_XA_QUAN } from "./trum-huyen-lan-xa-quan.mjs";
import { HUYET_HAI_LAO_MA } from "./trum-huyet-hai-lao-ma.mjs";
import { HUYET_MA_HO_PHAP } from "./trum-huyet-ma-ho-phap.mjs";
import { LANG_VUONG } from "./trum-lang-vuong.mjs";
import { LINH_HU_YEU_VUONG } from "./trum-linh-hu-yeu-vuong.mjs";
import { LONG_HUYET_GIAO_VUONG } from "./trum-long-huyet-giao-vuong.mjs";
import { NGOC_DIEN_HO_CO } from "./trum-ngoc-dien-ho-co.mjs";
import { NGU_NHAN_THONG_LINH } from "./trum-ngu-nhan-thong-linh.mjs";
import { NGU_TO_TAN_TRAN } from "./trum-ngu-to-tan-tran.mjs";
import { PHUC_HAI_GIAO } from "./trum-phuc-hai-giao.mjs";
import { TAN_BANG_LAO_TO } from "./trum-tan-bang-lao-to.mjs";
import { TAN_HON_YEU_HOANG } from "./trum-tan-hon-yeu-hoang.mjs";
import { THANH_XA } from "./trum-thanh-xa.mjs";
import { THIEN_HAN_VUONG } from "./trum-thien-han-vuong.mjs";
import { THIEN_LANG_VUONG } from "./trum-thien-lang-vuong.mjs";
import { THINH_PHAP_VIEN_VUONG } from "./trum-thinh-phap-vien-vuong.mjs";
import { TRAM_UYEN_LAO_GIAO } from "./trum-tram-uyen-lao-giao.mjs";
import { TRAN_UYEN_GIAO } from "./trum-tran-uyen-giao.mjs";
import { TU_SA_HAT_VUONG } from "./trum-tu-sa-hat-vuong.mjs";
import { U_HUNG_VUONG } from "./trum-u-hung-vuong.mjs";
import { VAN_KIEM_OAN_HON } from "./trum-van-kiem-oan-hon.mjs";
import { VAN_TUONG_HO_VUONG } from "./trum-van-tuong-ho-vuong.mjs";
import { XICH_MANG } from "./xich-mang.mjs";

export const LOAI_TRUM = {
  mang: XICH_MANG,
  hac_giao: HAC_GIAO,
  thanh_xa: THANH_XA,
  thien_han_vuong: THIEN_HAN_VUONG,
  yeu_vuong: LINH_HU_YEU_VUONG,
  lang_vuong: LANG_VUONG,
  thien_lang_vuong: THIEN_LANG_VUONG,
  huyet_hai_lao_ma: HUYET_HAI_LAO_MA,
  huyet_ma_ho_phap: HUYET_MA_HO_PHAP,
  tram_uyen_lao_giao: TRAM_UYEN_LAO_GIAO,
  long_huyet_giao_vuong: LONG_HUYET_GIAO_VUONG,
  giao_hoang: GIAO_HOANG,
  tu_sa_hat_vuong: TU_SA_HAT_VUONG,
  hat_hoang_thu_lang: HAT_HOANG_THU_LANG,
  co_chien_khoi_tuong: CO_CHIEN_KHOI_TUONG,
  doan_thien_chien_hon: DOAN_THIEN_CHIEN_HON,
  van_kiem_oan_hon: VAN_KIEM_OAN_HON,
  ngu_to_tan_tran: NGU_TO_TAN_TRAN,
  tan_bang_lao_to: TAN_BANG_LAO_TO,
  ho_hoang_tan_hon: HO_HOANG_TAN_HON,
  tan_hon_yeu_hoang: TAN_HON_YEU_HOANG,
  ngoc_dien_ho_co: NGOC_DIEN_HO_CO,
  van_tuong_ho_vuong: VAN_TUONG_HO_VUONG,
  huyen_lan_xa_quan: HUYEN_LAN_XA_QUAN,
  bach_mieu_xa_vuong: BACH_MIEU_XA_VUONG,
  vien_lao_to: DAI_THANH_VIEN,
  thinh_phap_vien_vuong: THINH_PHAP_VIEN_VUONG,
  bach_sat_ho_vuong: BACH_SAT_HO_VUONG,
  u_hung_vuong: U_HUNG_VUONG,
  // Hàn Giao Lĩnh (#3434, duyệt ở mục 127); id theo bảng #3425, vào gói khi đăng ký bản đồ `han_giao_linh`
  ngu_nhan_thong_linh: NGU_NHAN_THONG_LINH,
  tran_uyen_giao: TRAN_UYEN_GIAO,
  hai_ca_ngu_co: HAI_CA_NGU_CO,
  phuc_hai_giao: PHUC_HAI_GIAO,
  giao_thu_mo: GIAO_THU_MO,
};
