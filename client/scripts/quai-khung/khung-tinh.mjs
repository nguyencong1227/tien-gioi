// Khung TĨNH (mười khung `mon-<loài>-*` của gói atlas quái) lấy từ bản nhiều khung đã duyệt: dùng khi gói nhiều khung chưa tải / máy yếu.
// Cỡ khung giữ y nguyên bản nhiều khung nên đổi qua lại không nhích hình.
import { Surface } from "../avatar/surface.mjs";
import { QUAI_KHUNG } from "./gen-quai.mjs";

/** Quái thường và trùm Hàn Giao Lĩnh có gói khung tĩnh (thứ tự = thứ tự khung trong ảnh). */
export const HAN_GIAO_THUONG = [
  "han_son_quy",
  "co_an_linh",
  "tran_mon_thach_tuong",
  "boi_son_quy",
  "liet_khong_ung",
  "tieu_han_giao",
  "thanh_lan_giao",
];
export const HAN_GIAO_TRUM = [
  "ngu_nhan_thong_linh",
  "tran_uyen_giao",
  "hai_ca_ngu_co",
  "phuc_hai_giao",
  "giao_thu_mo",
];

/** Năm quái thường Mê Hạt Hoang (#3746). */
export const ME_HAT_THUONG = [
  "doc_giac_trung",
  "xuong_rong_tinh",
  "quy_dien_chu",
  "sa_giac_xa",
  "hu_cot_thuu",
];

/** Hậu tố khung tĩnh -> [động tác, khung, pha trắng 0..1, độ đục 0..1]. */
const LAY = {
  0: ["di", 0, 0, 1],
  1: ["di", 4, 0, 1],
  "atk-0": ["danh", 1, 0, 1],
  "atk-1": ["danh", 3, 0, 1],
  hurt: ["trung", 1, 0.45, 1],
  "die-0": ["chet", 0, 0.3, 1],
  "die-1": ["chet", 2, 0, 1],
  "die-2": ["chet", 4, 0, 1],
  "die-3": ["chet", 5, 0, 0.45],
};

export function khungTinh(id, hauTo) {
  const v = QUAI_KHUNG[id];
  const [dongTac, k, trang, duc] = LAY[hauTo];
  const ra = new Surface(v.w, v.h);
  const d = ra.data;
  d.set(v.ve(dongTac, k).data);
  for (let i = 0; i < d.length; i += 4) {
    if (d[i + 3] === 0) continue;
    for (let c = 0; c < 3; c++) d[i + c] += Math.round((255 - d[i + c]) * trang);
    d[i + 3] = Math.round(d[i + 3] * duc);
  }
  return ra;
}
