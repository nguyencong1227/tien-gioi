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
};
