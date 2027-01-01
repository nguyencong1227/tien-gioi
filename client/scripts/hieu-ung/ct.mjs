// Bảng hiệu ứng CHIÊU TRÙM (#2894, mục 100.4): mã `CT-xx` -> `{boss, chieu, w, h, so_khung, neo, ve(k) -> Man, ten, chu_thich, pha?, bam?}`.
// Mã đã giao người dùng KHÔNG đổi nghĩa; lô mới nối số ở cuối. Mỗi lô một tệp `ct-<nhóm trùm>.mjs`.
import { CT_DOAN_THIEN } from "./ct-doan-thien.mjs";
import { CT_GIAO_HOANG } from "./ct-giao-hoang.mjs";
import { CT_GIAO_LONG } from "./ct-giao-long.mjs";
import { CT_GIAO_YEU } from "./ct-giao-yeu.mjs";
import { CT_HAN_VUONG } from "./ct-han-vuong.mjs";
import { CT_HAT } from "./ct-hat.mjs";
import { CT_HAT_HOANG } from "./ct-hat-hoang.mjs";
import { CT_HO_PHAP } from "./ct-ho-phap.mjs";
import { CT_HUNG_VUONG } from "./ct-hung-vuong.mjs";
import { CT_HUYET } from "./ct-huyet.mjs";
import { CT_KHOI_TUONG } from "./ct-khoi-tuong.mjs";
import { CT_LANG } from "./ct-lang.mjs";
import { CT_NGU_TO } from "./ct-ngu-to.mjs";
import { CT_RAN } from "./ct-ran.mjs";
import { CT_TAN_BANG } from "./ct-tan-bang.mjs";
import { CT_VAN_KIEM } from "./ct-van-kiem.mjs";
import { CT_HO_HOANG } from "./ct-ho-hoang.mjs";
import { CT_YEU_HOANG } from "./ct-yeu-hoang.mjs";
import { CT_HO_LY } from "./ct-ho-ly.mjs";
import { CT_XA_MIEU } from "./ct-xa-mieu.mjs";
import { CT_VIEN } from "./ct-vien.mjs";
import { CT_BACH_HO } from "./ct-bach-ho.mjs";
import { CT_NGU_NHAN } from "./ct-ngu-nhan.mjs";
import { CT_TRAN_UYEN } from "./ct-tran-uyen.mjs";
import { CT_HAI_CA } from "./ct-hai-ca.mjs";
import { CT_PHUC_HAI } from "./ct-phuc-hai.mjs";
import { CT_THU_MO } from "./ct-thu-mo.mjs";
import { CT_SONG_VI } from "./ct-song-vi.mjs";
import { CT_LUU_SA } from "./ct-luu-sa.mjs";
import { CT_GIAP_TRUNG } from "./ct-giap-trung.mjs";
import { CT_DOC_HOA } from "./ct-doc-hoa.mjs";
import { CT_TE_TU } from "./ct-te-tu.mjs";

export const CT_RIENG = {
  ...CT_RAN,
  ...CT_GIAO_YEU,
  ...CT_HAN_VUONG,
  ...CT_HUNG_VUONG,
  ...CT_LANG,
  ...CT_HUYET,
  ...CT_HO_PHAP,
  ...CT_GIAO_LONG,
  ...CT_GIAO_HOANG,
  ...CT_HAT,
  ...CT_HAT_HOANG,
  ...CT_KHOI_TUONG,
  ...CT_DOAN_THIEN,
  ...CT_VAN_KIEM,
  ...CT_NGU_TO,
  ...CT_TAN_BANG,
  ...CT_HO_HOANG,
  ...CT_YEU_HOANG,
  ...CT_HO_LY,
  ...CT_XA_MIEU,
  ...CT_VIEN,
  ...CT_BACH_HO,
  ...CT_NGU_NHAN,
  ...CT_TRAN_UYEN,
  ...CT_HAI_CA,
  ...CT_PHUC_HAI,
  ...CT_THU_MO,
  ...CT_SONG_VI,
  ...CT_LUU_SA,
  ...CT_GIAP_TRUNG,
  ...CT_DOC_HOA,
  ...CT_TE_TU,
};
