// Loài KHÔNG dùng xương bốn chân của `bon-chan.mjs` (Dev J, #2654): `gen-quai.mjs` gộp vào `QUAI_KHUNG`. Để riêng cho hai dev thêm loài mà không đụng cùng dòng.
// Ngoài các trường chung, mỗi loài khai `xuong(dongTac, khung)` -> `{ chan: [{ ban, cham }] }` và (tuỳ chọn) `dinh` = đỉnh hình lúc đứng / nằm, phần chiều cao khung.
import { BACH_MI_VIEN } from "./bach-mi-vien.mjs";
import { BACH_VIEN } from "./bach-vien.mjs";
import { BICH_LAN_XA } from "./bich-lan-xa.mjs";
import { COC } from "./coc.mjs";
import { DA_VIEN } from "./da-vien.mjs";
import { KIM_CUONG_VIEN } from "./kim-cuong-vien.mjs";
import { KIM_LAN_MANG } from "./kim-lan-mang.mjs";
import { LINH_VIEN } from "./linh-vien.mjs";
import { MA_XA_THU } from "./ma-xa-thu.mjs";
import { MIEU_XA } from "./mieu-xa.mjs";
import { RAN_CON } from "./ran-con.mjs";
import { RUA } from "./rua.mjs";
import { THANH_LAN_MANG } from "./thanh-lan-mang.mjs";
import { THANH_LAN_XA } from "./thanh-lan-xa.mjs";
import { THINH_KINH_VIEN } from "./thinh-kinh-vien.mjs";
import { THONG_TY_VIEN } from "./thong-ty-vien.mjs";
import { CUU_TIET_HAT } from "./cuu-tiet-hat.mjs";
import { HUYET_VI_HAT } from "./huyet-vi-hat.mjs";
import { ME_HAT_VE } from "./me-hat-ve.mjs";
import { SA_HAT } from "./sa-hat.mjs";
import { TAN_ANH_HAT } from "./tan-anh-hat.mjs";
import { THIEN_DOC_HAT } from "./thien-doc-hat.mjs";
import { THIET_GIAP_HAT } from "./thiet-giap-hat.mjs";
import { AM_BINH } from "./am-binh.mjs";
import { TAN_ANH_AM_BINH } from "./tan-anh-am-binh.mjs";
import { XICH_ANH_THU } from "./xich-anh-thu.mjs";
import { HAN_GIAO_AU } from "./han-giao-au.mjs";
import { HAN_GIAO_HO_VE } from "./han-giao-ho-ve.mjs";
import { HUYEN_BANG_GIAO } from "./huyen-bang-giao.mjs";
import { TAN_ANH_GIAO } from "./tan-anh-giao.mjs";
import { NICH_HON } from "./nich-hon.mjs";
import { HAI_U_LINH } from "./hai-u-linh.mjs";
import { THUY_THI } from "./thuy-thi.mjs";
import { HAO_QUANG_LINH } from "./hao-quang-linh.mjs";
import { PHONG_NHA } from "./phong-nha.mjs";
import { COT_TUONG } from "./cot-tuong.mjs";
import { DOC_TUOC } from "./doc-tuoc.mjs";
import { PHAN_THAN_YEU_VUONG } from "./phan-than-yeu-vuong.mjs";
import { KIEM_LINH } from "./kiem-linh.mjs";
import { AM_TUONG } from "./am-tuong.mjs";
import { CO_CHIEN_KHOI_LOI } from "./co-chien-khoi-loi.mjs";
import { CO_CHIEN_KHOI_BINH } from "./co-chien-khoi-binh.mjs";
import { CUONG_THI } from "./cuong-thi.mjs";
import { HUYET_ANH } from "./huyet-anh.mjs";
import { HUYET_MI } from "./huyet-mi.mjs";
import { HUYET_SAT_CHAN_TRUYEN } from "./huyet-sat-chan-truyen.mjs";
import { LUYEN_HUYET_DE_TU } from "./luyen-huyet-de-tu.mjs";
import { NGA_QUY } from "./nga-quy.mjs";
import { THIET_GIAP_AM_BINH } from "./thiet-giap-am-binh.mjs";
import { BOI_SON_QUY } from "./boi-son-quy.mjs";
import { CO_AN_LINH } from "./co-an-linh.mjs";
import { HAN_SON_QUY } from "./han-son-quy.mjs";
import { LIET_KHONG_UNG } from "./liet-khong-ung.mjs";
import { TIEU_HAN_GIAO } from "./tieu-han-giao.mjs";
import { THANH_LAN_GIAO } from "./thanh-lan-giao.mjs";
import { DOC_GIAC_TRUNG } from "./doc-giac-trung.mjs";
import { XUONG_RONG_TINH } from "./xuong-rong-tinh.mjs";
import { QUY_DIEN_CHU } from "./quy-dien-chu.mjs";
import { SA_GIAC_XA } from "./sa-giac-xa.mjs";
import { HU_COT_THUU } from "./hu-cot-thuu.mjs";
import { TRAN_MON_THACH_TUONG } from "./tran-mon-thach-tuong.mjs";

export const LOAI_XUONG_RIENG = {
  thach_quy: RUA,
  doc_thiem: COC,
  ran_con: RAN_CON,
  thanh_lan_mang: THANH_LAN_MANG,
  xa_tram: MIEU_XA,
  thanh_lan_xa: THANH_LAN_XA,
  bich_lan_xa: BICH_LAN_XA,
  xa_ma_mang: MA_XA_THU,
  kim_lan_mang: KIM_LAN_MANG,
  da_vien: DA_VIEN,
  vien_con: BACH_VIEN,
  vien_linh: LINH_VIEN,
  thong_ty_vien: THONG_TY_VIEN,
  vien_tinh_anh: KIM_CUONG_VIEN,
  thinh_kinh_bach_vien: THINH_KINH_VIEN,
  bach_mi_vien_ton: BACH_MI_VIEN,
  sa_hat: SA_HAT,
  me_hat_ve: ME_HAT_VE,
  thiet_giap_hat: THIET_GIAP_HAT,
  huyet_vi_hat: HUYET_VI_HAT,
  cuu_tiet_hat: CUU_TIET_HAT,
  thien_doc_hat: THIEN_DOC_HAT,
  tan_anh_hat: TAN_ANH_HAT,
  luyen_huyet_de_tu: LUYEN_HUYET_DE_TU,
  nga_quy: NGA_QUY,
  cuong_thi: CUONG_THI,
  huyet_mi: HUYET_MI,
  huyet_anh: HUYET_ANH,
  huyet_sat_chan_truyen: HUYET_SAT_CHAN_TRUYEN,
  am_binh: AM_BINH,
  co_chien_khoi_binh: CO_CHIEN_KHOI_BINH,
  thiet_giap_am_binh: THIET_GIAP_AM_BINH,
  kiem_linh: KIEM_LINH,
  am_tuong: AM_TUONG,
  co_chien_khoi_loi: CO_CHIEN_KHOI_LOI,
  tan_anh_am_binh: TAN_ANH_AM_BINH,
  xich_anh_thu: XICH_ANH_THU,
  han_giao_au: HAN_GIAO_AU,
  huyen_bang_giao: HUYEN_BANG_GIAO,
  han_giao_ho_ve: HAN_GIAO_HO_VE,
  tan_anh_giao: TAN_ANH_GIAO,
  nich_hon: NICH_HON,
  hai_u_linh: HAI_U_LINH,
  thuy_thi: THUY_THI,
  hao_quang_linh: HAO_QUANG_LINH,
  phong_nha: PHONG_NHA,
  cot_tuong: COT_TUONG,
  doc_tuoc: DOC_TUOC,
  phan_than_yeu_vuong: PHAN_THAN_YEU_VUONG,
  // Hàn Giao Lĩnh (mục 127, hai giao con ở mục 132): đã duyệt hình; đóng gói khi có dữ liệu quái và bản đồ
  han_son_quy: HAN_SON_QUY,
  co_an_linh: CO_AN_LINH,
  tran_mon_thach_tuong: TRAN_MON_THACH_TUONG,
  boi_son_quy: BOI_SON_QUY,
  liet_khong_ung: LIET_KHONG_UNG,
  tieu_han_giao: TIEU_HAN_GIAO,
  thanh_lan_giao: THANH_LAN_GIAO,
  // Mê Hạt Hoang (mục 134): CHỜ DUYỆT, ở đây chỉ để lên trang duyệt; chưa tick `U` và chưa có dữ liệu thì công cụ đóng gói bỏ qua
  doc_giac_trung: DOC_GIAC_TRUNG,
  xuong_rong_tinh: XUONG_RONG_TINH,
  quy_dien_chu: QUY_DIEN_CHU,
  sa_giac_xa: SA_GIAC_XA,
  hu_cot_thuu: HU_COT_THUU,
};
