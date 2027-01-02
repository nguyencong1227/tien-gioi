// Bậc (cảnh giới) của quái, khai tường minh. Chuyển từ `book-drop-realm.test.ts` sang `shared/` (#1420) để công cụ sinh tài liệu `so-tay-quai` dùng chung;
// dữ liệu và luật KHÔNG đổi. Chỉ số: 0 Phàm Nhân, 1 Luyện Khí, 2 Trúc Cơ, 3 Kim Đan, 4 Nguyên Anh, 5 Hóa Thần, ... 9 Độ Kiếp (cùng chỉ số `REALMS`).

/**
 * Cảnh giới của quái = `reqRealm` CAO NHẤT của sách chiêu quái đó được phép rơi (quái bậc thấp rơi sách bậc cao thì người chơi nhặt được quyển chưa học nổi,
 * còn người đủ bậc lại phải về cày bãi dưới). Khai báo TƯỜNG MINH (KHÁC bậc suy từ `level`: Hắc Hổ `level` 7 là Luyện Khí tầng 7 nhưng thuộc bãi Trúc Cơ): thêm quái mới có rơi sách chiêu thì phải thêm dòng ở đây và chọn bậc có chủ ý (`book-drop-realm.test.ts` giữ).
 * Nguồn bậc: Luyện Khí = Linh Thố, Hôi Lang; Trúc Cơ = Hắc Hổ, Xích Mãng (trùm), Linh Hư Yêu Vương (bí cảnh) và hai quái phụ của nó; Kim Đan = bãi Âm Sương (Sương Hồ, Thạch Quy, Độc Thiềm) + Hắc Giao;
 * Nguyên Anh = bãi Hàn Vân (Hàn Lang, Phong Nha, Cốt Tượng, Độc Tước) + Thiên Hàn Vương (`docs/CAN_BANG.md`).
 */
export const MONSTER_REALM: Readonly<Record<string, number>> = {
  tho: 1,
  lang: 1,
  ho: 2,
  mang: 2,
  yeu_vuong: 2,
  ran_con: 2,
  phan_than_yeu_vuong: 2,
  suong_ho: 3,
  thach_quy: 3,
  doc_thiem: 3,
  hac_giao: 3,
  han_lang: 4,
  phong_nha: 4,
  cot_tuong: 4,
  doc_tuoc: 4,
  thien_han_vuong: 4,
  // Trùm CẦM ĐƯỜNG Lạc Hà (CD5 #1065): cấp 7, bậc Luyện Khí; không rơi sách chiêu, khai để sổ tay quái (#1420) đủ mọi quái
  thanh_xa: 1,
  // Quái Hóa Thần của Lang Hoang (D1 #1466 lát A1): bậc 5 (chưa loài nào rơi sách chiêu; lát C thêm sách `reqRealm` 5)
  da_lang: 5,
  hac_phong_lang: 5,
  huyet_nguyet_lang: 5,
  xich_diem_lang: 5,
  thuong_nguyet_lang: 5,
  ngan_nguyet_lang: 5,
  // Trùm Lang Hoang (D1 lát B): bậc 5 (sách chiêu Hóa Thần của lát C sẽ rơi từ Thiên Lang Vương)
  lang_vuong: 5,
  thien_lang_vuong: 5,
  // Quái Hóa Thần của Uy Vân Kinh (D1 #1466 lát A1 chương 6): bậc 5 (chưa loài nào rơi sách chiêu; sách `reqRealm` 5 thêm ở lát sau)
  luyen_huyet_de_tu: 5,
  nga_quy: 5,
  cuong_thi: 5,
  huyet_mi: 5,
  huyet_anh: 5,
  huyet_sat_chan_truyen: 5,
  // Trùm Uy Vân Kinh (D1 lát E chương 6): bậc 5 (sách chiêu Hóa Thần của Uy Vân thêm ở lát sau)
  huyet_hai_lao_ma: 5,
  huyet_ma_ho_phap: 5,
  // Quái Luyện Hư của Triều Khư (#1663 lát 7-A1): bậc 6 (chưa loài nào rơi sách chiêu; sách `reqRealm` 6 thêm ở lát sau)
  han_giao_au: 6,
  nich_hon: 6,
  hai_u_linh: 6,
  thuy_thi: 6,
  huyen_bang_giao: 6,
  han_giao_ho_ve: 6,
  // Năm quái thường Hàn Giao Lĩnh (#3478 PR 1): cùng bậc 6 (chưa loài nào rơi sách chiêu; sách `reqRealm` 6 thêm khi đăng ký bản đồ)
  boi_son_quy: 6,
  han_son_quy: 6,
  liet_khong_ung: 6,
  tran_mon_thach_tuong: 6,
  co_an_linh: 6,
  // Năm trùm Hàn Giao Lĩnh (#3478 PR 2): cùng bậc 6 (chưa loài nào rơi sách chiêu; sách `reqRealm` 6 + BOSSES thêm khi đăng ký bản đồ / PR 3)
  ngu_nhan_thong_linh: 6,
  tran_uyen_giao: 6,
  hai_ca_ngu_co: 6,
  phuc_hai_giao: 6,
  giao_thu_mo: 6,
  // Ba trùm Giao của Triều Khư (#1663 lát 7-A2): cùng bậc 6 (sách chiêu Luyện Hư thêm ở lát 7-B)
  tram_uyen_lao_giao: 6,
  long_huyet_giao_vuong: 6,
  giao_hoang: 6,
  // Quái + trùm Hạt tộc của U Hồn Điện (#1663 lát 8-A): bậc 7 (Hợp Thể; nguyên liệu, bộ VII và sách chiêu Hợp Thể thêm ở lát 8-B)
  sa_hat: 7,
  me_hat_ve: 7,
  thiet_giap_hat: 7,
  huyet_vi_hat: 7,
  cuu_tiet_hat: 7,
  thien_doc_hat: 7,
  tu_sa_hat_vuong: 7,
  hat_hoang_thu_lang: 7,
  // Năm quái thường Mê Hạt Hoang (#3746 lát A, nhánh Hợp Thể bậc 7): cùng bậc 7 với U Hồn Điện. Chưa loài nào rơi sách chiêu (Mê Hạt Hoang KHÔNG thêm sách — U Hồn Điện đã có ba chiêu GỐC Hợp Thể); khai bậc để `so-tay-quai` + `book-drop-realm.test.ts` đủ mọi quái. Năm TRÙM thêm bậc ở lát trùm (khi có trong `MONSTERS`, vì `book-drop-realm.test.ts` đòi mọi khóa `MONSTER_REALM` phải là quái thật)
  doc_giac_trung: 7,
  sa_giac_xa: 7,
  quy_dien_chu: 7,
  xuong_rong_tinh: 7,
  hu_cot_thuu: 7,
  // Quái Đại Thừa của Kiếm Trạch (#1703 lát 9-A1): bậc 8 (chưa loài nào rơi sách chiêu; sách `reqRealm` 8 thêm ở lát sau)
  am_binh: 8,
  co_chien_khoi_binh: 8,
  kiem_linh: 8,
  thiet_giap_am_binh: 8,
  am_tuong: 8,
  co_chien_khoi_loi: 8,
  // Bốn trùm Kiếm Trạch (#1703 lát 9-A2): cùng bậc 8 (sách chiêu Đại Thừa thêm ở lát 9-B)
  co_chien_khoi_tuong: 8,
  doan_thien_chien_hon: 8,
  van_kiem_oan_hon: 8,
  ngu_to_tan_tran: 8,
  // Quái Độ Kiếp của Thiên Môn Hạ (#1703 lát 10-A1): bậc 9 (chưa loài nào rơi sách chiêu; sách `reqRealm` 9 thêm ở lát sau)
  tan_anh_am_binh: 9,
  tan_anh_giao: 9,
  tan_anh_lang: 9,
  hao_quang_linh: 9,
  xich_anh_thu: 9,
  tan_anh_hat: 9,
  // Ba trùm Thiên Môn Hạ (#1703 lát 10-A2): cùng bậc 9 (sách chiêu Độ Kiếp thêm ở lát sau)
  tan_bang_lao_to: 9,
  ho_hoang_tan_hon: 9,
  tan_hon_yeu_hoang: 9,
  // Hồ tộc ở Hồ Lâm Hải (#2038 lát Hồ-A, `docs/QUAI_YEU_TOC_DE_XUAT.md` mục 1): Ngân Hồ / Nhị Vĩ / Hồng Diệp ở Trúc Cơ, Huyễn Hồ trở lên Kim Đan (chưa loài nào rơi sách chiêu)
  ngan_ho: 2,
  nhi_vi_linh_ho: 2,
  hong_diep_ho: 2,
  huyen_ho: 3,
  ngu_vi_yeu_ho: 3,
  cuu_vi_thien_ho: 3,
  // Hai trùm Hồ tộc (lát Hồ-A2): Kim Đan (chưa rơi sách chiêu)
  ngoc_dien_ho_co: 3,
  van_tuong_ho_vuong: 3,
  // Xà tộc ở Ma Xà Hoang (#2104 lát Xà-A, `docs/QUAI_YEU_TOC_DE_XUAT.md` mục 1, 4): cả bản đồ một bậc Kim Đan (3); BỎ bậc nguồn `canh_gioi` (1-4); chưa loài nào rơi sách chiêu
  thanh_lan_mang: 3,
  xa_tram: 3,
  thanh_lan_xa: 3,
  bich_lan_xa: 3,
  xa_ma_mang: 3,
  kim_lan_mang: 3,
  // Hai trùm Xà (#2104 lát Xà-A2): Kim Đan (chưa rơi sách chiêu), như 2 trùm Hồ
  huyen_lan_xa_quan: 3,
  bach_mieu_xa_vuong: 3,
  // Hùng tộc ở U Hùng Lĩnh (#2290 lát Hùng-A1, `docs/QUAI_YEU_TOC_DE_XUAT.md` mục 9): cả bản đồ một bậc Nguyên Anh (4); neo năm vai Nguyên Anh thật; chưa loài nào rơi sách chiêu
  hung_au: 4,
  hung_non: 4,
  thiet_bi_hung: 4,
  ban_son_hung: 4,
  kim_boi_hung: 4,
  thai_nhac_hung: 4,
  hung_u_lanh: 4,
  // Hổ tộc ở Liệt Hổ Hoang (#2419 lát Hổ-A1, mục 10): cả bản đồ một bậc Hóa Thần (5); chưa loài nào rơi sách chiêu
  ho_au: 5,
  bach_van_thieu_ho: 5,
  ho_van: 5,
  ho_kim_cuong: 5,
  bach_van_manh_ho: 5,
  ho_liet_vuong: 5,
  bach_ngach_ho: 5,
  // Viên tộc ở Linh Viên Sơn (#2420 lát Viên-A1), mục 11: cả bản đồ một bậc Hóa Thần (5); chưa loài nào rơi sách chiêu
  da_vien: 5,
  vien_con: 5,
  vien_linh: 5,
  thong_ty_vien: 5,
  vien_tinh_anh: 5,
  thinh_kinh_bach_vien: 5,
  bach_mi_vien_ton: 5,
  // Hai trùm Viên (#2443 lát Viên-A2): cùng bậc Hóa Thần
  vien_lao_to: 5,
  thinh_phap_vien_vuong: 5,
  bach_sat_ho_vuong: 5, // trùm Hổ (lát Hổ-A2)
  u_hung_vuong: 4, // trùm U Hùng Lĩnh (Hùng-A2 #2290): bậc Nguyên Anh
};

/** Bậc khai của quái `id` (id đến từ client / file lưu thì không tin `MONSTER_REALM["constructor"]`); `undefined` nếu chưa khai. */
export function monsterRealmOf(id: string): number | undefined {
  return Object.prototype.hasOwnProperty.call(MONSTER_REALM, id) ? MONSTER_REALM[id] : undefined;
}
