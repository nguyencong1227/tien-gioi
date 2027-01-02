// Tiền tệ (Linh thạch) và cửa hàng: hợp đồng giữa client và server (M3, Sprint 5, phần tiền tệ).
// Server quyết định mọi thứ (rơi bao nhiêu, mua / bán được không, giá); client chỉ gửi ý định và hiển thị.
// Số Linh thạch là dữ liệu riêng của người chơi: không vào state chung, server chỉ gửi cho chủ bằng `WalletMsg`
// và lưu trong file nhân vật (`SavedPlayer.coin`, thiếu thì coi là 0).
//
// Toàn bộ con số dưới đây là GIÁ KHỞI ĐIỂM, chỉnh bằng số đo (`npm run can-bang -w server`), không phải
// quyết định cân bằng cuối. Test trong `currency.test.ts` giữ các bất biến để chỉnh số không làm hỏng kinh tế
// (không có vòng mua rồi bán lại có lời, mọi vật phẩm / quái được nhắc đều có thật).

import { OWNER_GEAR_VALUE } from "./owner-gear";
import { SHOP_BOOK_IDS, SKILL_BOOK_VALUE } from "./books";
export const CURRENCY_NAME = "Linh thạch";

/** Trần số Linh thạch giữ được (vừa số nguyên 32 bit có dấu). Nhận thêm vượt trần thì bị cắt, không báo lỗi. */
export const COIN_CAP = 999_999_999;

/** Mỗi lần mua / bán tối đa bấy nhiêu vật phẩm (chống tin nhắn khổng lồ; túi chỉ có 24 ô). */
export const SHOP_MAX_QTY = 99;

// ---------- Giá trị vật phẩm ----------

/**
 * Giá trị gốc của vật phẩm (Linh thạch). Mọi vật phẩm trong `ITEMS` phải có mặt ở đây:
 * giá trị 0 nghĩa là KHÔNG bán được cho NPC (đồ nhiệm vụ, đồ riêng); thiếu khóa thì test đỏ.
 */
export const ITEM_VALUE: Record<string, number> = {
  // Đan dược
  hoi_huyet_dan: 12,
  hoi_linh_dan: 12,
  tu_khi_dan: 90,
  // Nguyên liệu
  long_tho: 2,
  nanh_soi: 4,
  da_ho: 18,
  vay_mang: 120,
  // Đan cấp 2 và nguyên liệu Kim Đan (M6, #403)
  dai_hoi_huyet_dan: 60,
  dai_hoi_linh_dan: 60,
  // Đan lấp khe Trúc Cơ (đợt 1 Lò Đan, #2026): giá trị neo giữa đan cấp 1 (12) và cấp 2 (60); sellPrice 15 / 20 nằm giữa
  // đan cấp 1 (6) và cấp 2 (30). Bán được (khác đan hộ đạo sellPrice 0) nên phí luyện (`coin`) phải > nửa giá bán (chống sinh tiền).
  hoan_hon_dan: 30,
  tai_tao_dan: 40,
  tu_linh_dan: 30,
  nap_linh_dan: 40,
  // Đan bạo phát (đợt 2 Lò Đan, #2026 PR 2): giá trị neo cao hơn đan lấp khe (30/40) vì là buff chiến đấu hiếm hơn;
  // sellPrice 25 / 30 / 50. Bán được nên phí luyện (`coin`) đặt >> sellPrice để luyện rồi bán KHÔNG lời.
  trang_dam_dan: 50,
  bao_huyet_dan: 60,
  loi_am_dan: 100,
  suong_mao: 45,
  quy_giap: 60,
  doc_nang: 90,
  giao_lan: 600,
  // Nguyên liệu Nguyên Anh và đan cấp 3 (M7.5c): ~x3 loài Kim Đan cùng vai
  han_lang_mao: 135,
  phong_nha_vu: 180,
  tuong_cot: 180,
  doc_tuoc_nang: 270,
  thien_han_chau: 1800,
  thuong_hoi_huyet_dan: 180,
  thuong_hoi_linh_dan: 180,
  // Trang bị (theo bậc: phàm 30, linh 120, bảo 500)
  lang_nha_kiem: 30,
  tho_nhung_bao: 30,
  lang_nha_phu: 30,
  hac_ho_kiem: 120,
  hac_ho_bao: 120,
  ho_hon_phu: 120,
  xich_mang_kiem: 500,
  xich_lan_bao: 500,
  mang_dam_phu: 500,
  // Ba bộ Kim Đan (tiên phẩm 2000, tiên phẩm 4500, thần phẩm 10000): luôn thấp hơn phí rèn (nguyên liệu + `RecipeDef.coin`), nên rèn rồi bán không lời
  suong_vu_kiem: 2000,
  suong_ho_bao: 2000,
  ho_tam_phu: 2000,
  huyen_quy_kiem: 4500,
  quy_giap_bao: 4500,
  quy_tuc_phu: 4500,
  hac_giao_kiem: 10000,
  giao_lan_bao: 10000,
  giao_long_phu: 10000,
  // Bộ IV Nguyên Anh (M7.5c; hài / ngọc bội ở `OWNER_GEAR_VALUE`): luôn thấp hơn phí rèn
  han_vu_kiem: 15000,
  han_lang_bao: 12000,
  phong_nha_phu: 12000,
  // Nguyên liệu Hóa Thần của Lang Hoang (D1 lát A2): ~x2,8 loài Nguyên Anh cùng vai (KHUNG mục 3); hồn tinh ~x2,8 Thiên Hàn châu
  bi_lang_hoang: 380,
  nanh_nguyet: 380,
  cot_lang_vuong: 500,
  hon_tinh_thien_lang: 5000,
  // Vật phẩm CỐT TRUYỆN chương 5 (#1465 lát 2): giá trị 0 = KHÔNG bán được (sellPrice 0), không sinh Linh thạch; nhiệm vụ `lang_hoang_duong_mau` lấy đi lúc trả
  manh_ao_liet_duong: 0,
  // Vật phẩm CỐT TRUYỆN chương 6 (#1465 lát 3): giá trị 0 = KHÔNG bán được; nhiệm vụ `uy_van_vao_thanh` / `uy_van_so_tran` lấy đi lúc trả
  manh_so_tran: 0,
  // Vật phẩm CỐT TRUYỆN chương 7 (#1663 lát 7-C): giá trị 0 = KHÔNG bán được; nhiệm vụ `trieu_khu_dem_trieu_rut` lấy đi lúc trả
  manh_bia_vuc_sau: 0,
  // Vật phẩm CỐT TRUYỆN chương 8 (#1663 lát 8-C): giá trị 0 = KHÔNG bán được; nhiệm vụ `u_hon_dien_hoang_chan_cua` lấy đi lúc trả
  manh_bia_chan_cua: 0,
  // Vật phẩm CỐT TRUYỆN chương 9 (#1703 lát 9-C): giá trị 0 = KHÔNG bán được; nhiệm vụ `kiem_trach_tan_bia` lấy đi lúc trả
  manh_tan_bia_kiem_trach: 0,
  // Vật phẩm CỐT TRUYỆN chương 10 (#1703 lát 10-C): giá trị 0 = KHÔNG bán được; nhiệm vụ `thien_mon_ha_tam_thien_hoi`, `tmh_dem_nam_tren_dai`, `tmh_khach_ao_xam` lấy đi lúc trả
  manh_xich_phong_an: 0,
  la_kho_hinh_cua: 0,
  // Vật phẩm KỶ NIỆM của ba lựa chọn cuối (#1703 lát 10-E): giá trị 0 = KHÔNG bán được; máy chủ trao một lần mỗi (linh hồn, lựa chọn)
  an_phong_tiep: 0,
  an_mo_ra: 0,
  an_dung_nhin: 0,
  // Nguyên liệu Hóa Thần của Uy Vân Kinh (D1 lát D2): ~x2,8 loài Nguyên Anh cùng vai, cùng mức nguyên liệu Lang Hoang (Cốt Lang Vương 500)
  huyet_anh_tinh: 600,
  tuy_phi_cuong: 520,
  // Nguyên liệu Luyện Hư của Triều Khư (#1663 lát 7-B1): ~x2,8 nguyên liệu Hóa Thần cùng vai (Nanh Trăng 380 -> 1.060; xương long huyết ~x2,8 hồn tinh Thiên Lang 5.000 -> 14.000)
  gan_giao_han: 1060,
  lan_giao_long: 1060,
  giac_giao_long: 1400,
  cot_long_huyet: 14000,
  xac_tram_ho: 900,
  // Nguyên liệu Hợp Thể của U Hồn Điện (#1663 lát 8-B1): ~x2,8 nguyên liệu Luyện Hư cùng vai (gân giao hàn 1.060 -> 2.970; sừng giao 1.400 -> 3.920; cốt long huyết 14.000 -> 39.200)
  nang_doc_hat: 2400,
  gai_doc_hat_vuong: 3900,
  duoi_cuu_tiet: 3900,
  tuy_tu_sa: 39000,
  kim_vi_cat: 2900,
  // Nguyên liệu Hồ tộc (#2103 lát Hồ-A3): neo thấp hơn nguyên liệu Hạt (bậc Trúc Cơ - Kim Đan, không Hợp Thể); giữ Linh thạch / giờ loài Hồ trong 2x bãi cùng bậc (yeu-toc-kinh-te.test.ts).
  da_ho_lam_hai: 40,
  mat_ho: 90,
  chau_mi_ho: 160,
  // Vân Tương Hồ Điệp: vật chứng nhiệm vụ, giá trị 0 = KHÔNG bán được (sellPrice 0), không sinh Linh thạch — tiền lệ manh_ao_liet_duong / manh_so_tran. ITEM_VALUE vẫn KHAI khoá (currency.test.ts + data-integrity.test.ts bắt mọi vật phẩm rơi đều có khoá, giá >= 0); nhiệm vụ chính lấy đi lúc trả.
  van_tuong_ho_dien: 0,
  // Nguyên liệu Xà tộc (#2104 lát Xà-A3): neo như nguyên liệu Hồ (cùng bậc Kim Đan); giữ Linh thạch / giờ loài Xà trong 2x bãi cùng bậc (yeu-toc-kinh-te.test.ts).
  xa_thue: 40,
  xa_dam: 90,
  linh_xa_chau: 160,
  // Xà Quân Nghịch Lân: vật chứng nhiệm vụ, giá trị 0 = KHÔNG bán được (như van_tuong_ho_dien); ITEM_VALUE vẫn KHAI khoá (currency.test.ts + data-integrity.test.ts).
  xa_quan_nghich_lan: 0,
  // Sáu trứng linh thú (mục 121 B4, #3624 — nguồn theo `docs/LINH_THU_MO_PHONG.md` mục 2, chốt A ở #3599):
  // năm loài LT-01..05 BÁN ĐƯỢC (ITEM_VALUE > 0 -> sellPrice > 0, NPC thu mua); LT-06 (trung_bach_hac) KHÔNG bán thẳng
  // (chỉ kỳ ngộ / sự kiện, chưa làm — giữ giá 0, ở NGOAI_LE). Giá trị gốc neo sao cho GIÁ MUA (= ITEM_VALUE x BUY_MARKUP 2)
  // đúng đề xuất mô phỏng: LT-01 300 / LT-02 800 / LT-03 2000 / LT-04 6000 / LT-05 15000 LT. Mua rồi bán lại luôn lỗ (buy 2x, sell 0.5x).
  // tiền lệ van_tuong_ho_dien / xa_quan_nghich_lan (ITEM_VALUE KHAI khoá, giá >= 0; currency.test.ts + data-integrity.test.ts bắt mọi vật phẩm đều có khoá).
  trung_bach_linh_ho: 150,
  trung_kim_mao_thu: 400,
  trung_ngan_nguyet_au_lang: 1000,
  trung_bach_van_au_ho: 3000,
  trung_thanh_ngoc_linh_xa: 7500,
  trung_bach_hac: 0,
  // Nguyên liệu Hùng tộc (#2526 lát Hùng-A3): giá ĐÚNG BẰNG nguyên liệu Hàn Vân cùng nhịp (tượng cốt / độc tước nang)
  hung_bi: 180,
  hung_dam: 270,
  hung_chuong: 180,
  thai_nhac_dam: 270,
  // Nguyên liệu Hổ tộc (#2439 lát Hổ-A3): giá ĐÚNG BẰNG nguyên liệu sói bị thay trong công thức `*_cop` (Da Lang / Nanh Trăng 380, Cốt Lang Vương 500) để đổi 1:1 không rẻ hơn; đo bằng yeu-toc-kinh-te.test.ts
  ho_bi: 380,
  ho_nha: 380,
  ho_cot: 500,
  // Nguyên liệu Viên tộc (#2472 lát Viên-A3): giá ĐÚNG BẰNG nguyên liệu sói bị thay trong công thức `*_vien`
  vien_mao: 380,
  vien_tam_huyet: 380,
  xuyen_bich_giac: 500,
  // Bộ V Hóa Thần (D1 lát A2): ~x2,8 bộ IV, luôn thấp hơn phí rèn + nguyên liệu
  kiem_nanh_nguyet: 42000,
  bao_huyet_nguyet: 33600,
  phu_hon_thien_lang: 33600,
  // Bộ VI Luyện Hư (#1663 lát 7-B1): ~x2,8 bộ V, luôn thấp hơn phí rèn + nguyên liệu
  kiem_giac_giao: 117600,
  bao_lan_giao: 94080,
  phu_cot_long: 94080,
  // Bộ VII Hợp Thể (#1663 lát 8-B1): ~x2,8 bộ VI, luôn thấp hơn phí rèn + nguyên liệu
  kiem_hat_vi: 329280,
  bao_sa_giap: 263424,
  kim_sa_phu: 263424,
  // Nguyên liệu Đại Thừa của Kiếm Trạch (#1703 lát 9-B1): ~x2,8 nguyên liệu Hợp Thể cùng vai (Nang Độc Hạt 2.400 -> 6.800; Tủy Tử Sa 39.000 -> 109.000)
  co_khoi_tan_giap: 6800,
  tan_kiem_y: 11000,
  am_binh_lenh: 8100,
  co_khoi_hach: 11000,
  hon_nguyen_kim_tuy: 109000,
  // Bộ VIII Đại Thừa (#1703 lát 9-B1): ~x2,8 bộ VII; luôn thấp hơn phí rèn + nguyên liệu
  kiem_tan_y: 921984,
  bao_khoi_giap: 737587,
  phu_khoi_hach: 737587,
  hanh_quan_ngoa: 737587,
  tuong_lenh_boi: 737587,
  // Nguyên liệu Độ Kiếp của Thiên Môn Hạ (#1703 lát 10-B): ~x2,8 nguyên liệu Đại Thừa cùng vai (Cổ Khôi Tàn Giáp 6.800 -> 19.000; Âm Binh Lệnh 8.100 -> 22.700; Cổ Khôi Hạch 11.000 -> 30.800; Hỗn Nguyên Kim Tủy 109.000 -> 305.000)
  tan_anh_phach: 19000,
  khoen_xich_phong_an: 22700,
  manh_hao_quang: 30800,
  con_bang_tan_vu: 85000,
  bach_ho_sat_cot: 305000,
  // Bộ IX Độ Kiếp (#1703 lát 10-B): ~x2,8 bộ VIII; luôn thấp hơn phí rèn + nguyên liệu
  kiem_pha_an: 2581555,
  bao_hao_quang: 2065244,
  phu_phong_an: 2065244,
  thien_giai_ngoa: 2065244,
  thien_mon_boi: 2065244,
  // Đồ ba ô riêng của chủ (M7.4, `owner-gear.ts`)
  ...OWNER_GEAR_VALUE,
  // Kinh quyển 12 chiêu (M7.4, `books.ts`)
  ...SKILL_BOOK_VALUE,
};

/** NPC thu mua trả bằng phần trăm này của giá trị gốc (làm tròn xuống, tối thiểu 1 nếu giá trị > 0). */
export const SELL_RATE = 0.5;

/** Cửa hàng bán với giá bằng bấy nhiêu lần giá trị gốc. Phải đủ lớn để mua rồi bán lại luôn lỗ (test giữ). */
export const BUY_MARKUP = 2;

/** Số Linh thạch NPC trả khi thu mua MỘT vật phẩm; 0 nếu không bán được. Id lạ trả 0. */
export function sellPrice(itemId: string): number {
  const v = Object.prototype.hasOwnProperty.call(ITEM_VALUE, itemId) ? ITEM_VALUE[itemId]! : 0;
  return v > 0 ? Math.max(1, Math.floor(v * SELL_RATE)) : 0;
}

/** Số Linh thạch cửa hàng đòi khi bán MỘT vật phẩm (chỉ áp dụng cho hàng trong `ShopDef.itemIds`); 0 nếu vật phẩm không có giá. */
export function buyPrice(itemId: string): number {
  const v = Object.prototype.hasOwnProperty.call(ITEM_VALUE, itemId) ? ITEM_VALUE[itemId]! : 0;
  return v > 0 ? Math.ceil(v * BUY_MARKUP) : 0;
}

// ---------- Cửa hàng ----------

export interface ShopDef {
  /** NPC bán (id trong `NPCS`); người chơi phải đứng trong `NPC_RANGE` mới mua / bán được */
  npcId: string;
  /** Hàng bán, mỗi loại một giá (`buyPrice`), không giới hạn số lượng */
  itemIds: string[];
}

/**
 * Chỉ bán đan hồi phục. CỐ Ý không bán `tu_khi_dan` (cộng tu vi) và trang bị: mua tu vi bằng tiền sẽ vòng
 * qua đường cong tu luyện đã cân bằng ở docs/CAN_BANG.md; cần quyết định riêng trước khi thêm.
 * NPC nào có trong `SHOPS` thì cũng thu mua mọi vật phẩm bán được (`sellPrice` > 0) của người chơi.
 */
export const SHOPS: ShopDef[] = [
  // + kinh quyển chiêu CƠ BẢN (M7.4, `SHOP_BOOK_IDS`: độ hiếm <= 1, cảnh giới Luyện Khí) để người mới mua ngay ở trấn; chiêu cao cấp chỉ rơi từ quái / trùm
  // Trứng linh thú (mục 121 B4, #3624): client ẩn khi cờ LINH_THU tắt — `the-cuc-state.shopEntries` lọc `linhThuEggHidden` cho MỌI quầy (duoc_su lẫn lai_buon đều ẩn khi tắt, hiện khi bật), nên chỗ bày KHÔNG vì lý do "khác client". LT-01 Bạch Linh Hồ (bậc Phàm Nhân, rẻ, cho người mới) để ở duoc_su (quầy trấn Lạc Hà — người mới tiếp cận ngay) + lai_buon; LT-03 Ngân Nguyệt Ấu Lang chỉ ở lai_buon (Hắc Phong Cốc, chỗ xả tiền giữa game).
  {
    npcId: "duoc_su",
    itemIds: ["hoi_huyet_dan", "hoi_linh_dan", "trung_bach_linh_ho", ...SHOP_BOOK_IDS],
  },
  // Lái buôn ở Thanh Lộ Trạm (Hắc Phong Cốc): cùng hàng và cùng giá với Lão Dược Sư, để săn xa vẫn mua / bán được tại chỗ
  // + trứng linh thú bán được ở quầy lái buôn (mục 121 B4, #3624): LT-01 Bạch Linh Hồ (cũng có ở duoc_su cho người mới) và LT-03 Ngân Nguyệt Ấu Lang (chỗ xả tiền giữa game). Chỉ bày khi cờ LINH_THU bật (client ẩn khi tắt).
  {
    npcId: "lai_buon",
    itemIds: [
      "hoi_huyet_dan",
      "hoi_linh_dan",
      "trung_bach_linh_ho",
      "trung_ngan_nguyet_au_lang",
      ...SHOP_BOOK_IDS,
    ],
  },
  // Lái buôn Vọng Sương (Âm Sương Trạch, M6 #404): thêm đan cấp 2 (chỗ xả Linh thạch cho người Kim Đan); vẫn KHÔNG bán `tu_khi_dan` và trang bị
  {
    npcId: "lai_buon_suong",
    itemIds: ["hoi_huyet_dan", "hoi_linh_dan", "dai_hoi_huyet_dan", "dai_hoi_linh_dan"],
  },
  // Lái buôn Hàn Vân (M7.5c): thêm đan cấp 3; vẫn KHÔNG bán `tu_khi_dan` và trang bị (kinh quyển Nguyên Anh: chưa có chiêu cho bậc này)
  {
    npcId: "lai_buon_han",
    itemIds: [
      "hoi_huyet_dan",
      "hoi_linh_dan",
      "dai_hoi_huyet_dan",
      "dai_hoi_linh_dan",
      "thuong_hoi_huyet_dan",
      "thuong_hoi_linh_dan",
    ],
  },
];

export const SHOP_BY_NPC: Record<string, ShopDef> = Object.fromEntries(
  SHOPS.map((s) => [s.npcId, s]),
);

// ---------- Rơi Linh thạch ----------

export interface CoinDrop {
  /** Xác suất rơi mỗi lần quái chết (0..1) */
  chance: number;
  min: number;
  max: number;
}

/**
 * Linh thạch quái rơi, theo id quái (`MONSTERS` trong game.ts). Không có khóa = quái không rơi tiền.
 * Tiền không nằm trên đất như đồ: cộng thẳng vào người hạ quái (đội thì chia như tu vi, xem hợp đồng tổ đội);
 * server gửi `WalletMsg.gained` để client hiện "+5 Linh thạch".
 */
export const COIN_DROPS: Record<string, CoinDrop> = {
  tho: { chance: 0.6, min: 1, max: 3 },
  lang: { chance: 0.7, min: 2, max: 6 },
  ho: { chance: 0.8, min: 8, max: 20 },
  mang: { chance: 1, min: 150, max: 300 },
  // Thanh Xà: trùm CẦM ĐƯỜNG Lạc Hà bậc Luyện Khí (CD5 #1065), exp 650 < Xích Mãng 900 -> rơi trung bình ít hơn. Ambush-only (cap 0) nên xếp nhóm bí cảnh, giữ avg < yeu_vuong (currency.test)
  thanh_xa: { chance: 1, min: 100, max: 200 },
  // Trùm bí cảnh (đã tính vào cân bằng 4c-2: `server/src/balance/dungeon.ts`); thưởng hoàn thành là `DUNGEONS[].reward.coin`, riêng với tiền rơi này
  yeu_vuong: { chance: 1, min: 300, max: 500 },
  // Quái Kim Đan (M6, #403): thu nhập 8-17k Linh thạch / giờ solo, gần Xích Mãng (~15k) nhưng không vượt 2x (docs/CAN_BANG.md)
  suong_ho: { chance: 0.8, min: 25, max: 55 },
  thach_quy: { chance: 0.8, min: 50, max: 110 },
  doc_thiem: { chance: 0.9, min: 60, max: 130 },
  hac_giao: { chance: 1, min: 300, max: 490 }, // trùm: chia cho đội; thấp hơn trùm bí cảnh (400) vì exp thấp hơn (test giữ thứ tự theo exp)
  // Hồ tộc ở Hồ Lâm Hải (#2038 lát Hồ-A): ba loài Trúc Cơ cùng cỡ Hắc Hổ, ba loài Kim Đan cùng cỡ Sương Hồ / Độc Thiềm; số khởi đầu, đo lại bằng `can-bang`
  ngan_ho: { chance: 0.8, min: 8, max: 18 },
  nhi_vi_linh_ho: { chance: 0.8, min: 10, max: 22 },
  hong_diep_ho: { chance: 0.8, min: 14, max: 30 },
  huyen_ho: { chance: 0.8, min: 25, max: 55 },
  ngu_vi_yeu_ho: { chance: 0.9, min: 45, max: 95 },
  cuu_vi_thien_ho: { chance: 0.9, min: 70, max: 140 },
  // Xà tộc ở Ma Xà Hoang (#2104 lát Xà-A): sáu loài Kim Đan cùng cỡ Sương Hồ / Độc Thiềm; số khởi đầu, đo lại bằng `can-bang`
  thanh_lan_mang: { chance: 0.8, min: 22, max: 48 },
  xa_tram: { chance: 0.8, min: 26, max: 56 },
  thanh_lan_xa: { chance: 0.8, min: 24, max: 52 },
  bich_lan_xa: { chance: 0.85, min: 32, max: 66 },
  xa_ma_mang: { chance: 0.9, min: 42, max: 90 },
  kim_lan_mang: { chance: 0.9, min: 60, max: 120 },
  // Hai trùm Hồ tộc (lát Hồ-A2): trùm chia cho đội, thấp hơn Hắc Giao (exp 6400 rơi 300-490) theo exp
  ngoc_dien_ho_co: { chance: 1, min: 130, max: 220 },
  van_tuong_ho_vuong: { chance: 1, min: 210, max: 350 },
  // Hai trùm Xà tộc (lát Xà-A2, #2104): CHƯA SINH — exp (2300 / 4000) gần Hồ-A2 nên tạm cùng dải coin theo exp; Xà-B đo lại bằng `can-bang`
  huyen_lan_xa_quan: { chance: 1, min: 130, max: 220 },
  bach_mieu_xa_vuong: { chance: 1, min: 210, max: 350 },
  // Hùng tộc ở U Hùng Lĩnh (#2290 lát Hùng-A1): CHƯA SINH, bậc Nguyên Anh (4); quái thường nên chance 0,9; giữ avg tăng theo exp trong nhóm CHƯA SINH
  // (currency.test.ts: hung_non exp 1650 < huyen_lan_xa_quan exp 2300 rơi 175 nên hung_non < 175; các loài còn lại trong (175, 280) dưới bach_mieu_xa_vuong); nguyên liệu riêng + đo lại lát A3
  hung_au: { chance: 0.9, min: 150, max: 206 },
  hung_non: { chance: 0.9, min: 154, max: 220 },
  hung_u_lanh: { chance: 0.9, min: 176, max: 252 },
  thiet_bi_hung: { chance: 0.9, min: 188, max: 272 },
  ban_son_hung: { chance: 0.9, min: 202, max: 292 },
  kim_boi_hung: { chance: 0.9, min: 216, max: 312 },
  thai_nhac_hung: { chance: 0.9, min: 230, max: 330 },
  // Hổ tộc ở Liệt Hổ Hoang (#2419 lát Hổ-A1): CHƯA SINH (nhóm "bi_canh" của `currency.test.ts`: phải hơn Linh Hư Yêu Vương 400 và tăng theo `exp`); đo lại khi cho sinh (Hổ-B)
  ho_au: { chance: 0.9, min: 380, max: 550 },
  bach_van_thieu_ho: { chance: 0.9, min: 390, max: 570 },
  ho_van: { chance: 0.9, min: 400, max: 600 },
  ho_kim_cuong: { chance: 0.9, min: 450, max: 710 },
  bach_van_manh_ho: { chance: 0.9, min: 480, max: 760 },
  ho_liet_vuong: { chance: 0.9, min: 520, max: 810 },
  bach_ngach_ho: { chance: 0.9, min: 550, max: 850 },
  // Viên tộc ở Linh Viên Sơn (#2420 lát Viên-A1): CHƯA SINH (nhóm "bi_canh" của `currency.test.ts`: chen giữa Hổ tộc theo `exp`); đo lại khi cho sinh
  da_vien: { chance: 0.9, min: 370, max: 540 },
  vien_con: { chance: 0.9, min: 384, max: 560 },
  vien_linh: { chance: 0.9, min: 395, max: 585 },
  thong_ty_vien: { chance: 0.9, min: 420, max: 640 },
  vien_tinh_anh: { chance: 0.9, min: 470, max: 730 },
  thinh_kinh_bach_vien: { chance: 0.9, min: 500, max: 780 },
  bach_mi_vien_ton: { chance: 0.9, min: 570, max: 890 },
  // Hai trùm Viên (#2443 lát Viên-A2): CHƯA SINH, quanh dải trùm Uy Vân Kinh cùng bậc
  vien_lao_to: { chance: 1, min: 1120, max: 1820 },
  thinh_phap_vien_vuong: { chance: 1, min: 2520, max: 4040 },
  // Trùm Hổ (lát Hổ-A2): CHƯA SINH; exp nằm giữa Thiên Lang Vương và Thính Pháp Viên Vương nên coin cũng ở giữa, lát cho sinh đo lại bằng `can-bang`
  bach_sat_ho_vuong: { chance: 1, min: 2510, max: 4020 },
  // Quái Nguyên Anh (M7.5b): cao hơn loài Kim Đan cùng vai nhưng PHẢI giữ thứ tự theo `exp` với mọi loài khác (`currency.test.ts`: Xích Mãng exp 900 rơi ~225,
  // Hắc Giao exp 3200 rơi ~395 nên Cốt Tượng / Độc Tước, exp ~1300, nằm giữa hai mức đó). Số khởi đầu, M7.9 hiệu chỉnh theo `docs/CAN_BANG.md`
  han_lang: { chance: 0.8, min: 75, max: 165 },
  phong_nha: { chance: 0.8, min: 85, max: 185 },
  cot_tuong: { chance: 0.8, min: 200, max: 400 },
  doc_tuoc: { chance: 0.9, min: 230, max: 430 },
  thien_han_vuong: { chance: 1, min: 900, max: 1470 }, // trùm: chia cho đội
  u_hung_vuong: { chance: 1, min: 1000, max: 1600 }, // trùm U Hùng Lĩnh (Hùng-A2 #2290): chia cho đội, ~x1,1 Thiên Hàn Vương
  // Sói Hóa Thần của Lang Hoang (D1 #1466 lát A1 / A3): thu nhập ~x2,8-3,6 Nguyên Anh cùng vai (`docs/KHUNG_HOA_THAN.md` mục 3; đo ở `docs/CAN_BANG.md` mục "Hóa Thần sau nội dung"), giữ thứ tự theo `exp`
  // trong cùng bản đồ (`currency.test.ts`: bản đồ nhà = Lang Hoang từ lát A3).
  da_lang: { chance: 0.8, min: 250, max: 540 },
  hac_phong_lang: { chance: 0.8, min: 270, max: 570 },
  huyet_nguyet_lang: { chance: 0.8, min: 280, max: 580 },
  xich_diem_lang: { chance: 0.9, min: 410, max: 680 },
  thuong_nguyet_lang: { chance: 0.8, min: 600, max: 900 },
  ngan_nguyet_lang: { chance: 0.9, min: 640, max: 980 },
  // Trùm Lang Hoang (D1 lát B): chia cho đội; giữ thứ tự theo `exp` (Lang Vương 103.680 < Thiên Lang Vương 230.400) và ~x2,8 Thiên Hàn Vương (900-1470)
  lang_vuong: { chance: 1, min: 1100, max: 1800 },
  thien_lang_vuong: { chance: 1, min: 2500, max: 4000 },
  // Quái Hóa Thần của Uy Vân Kinh (D1 #1466 lát A1 chương 6): CHƯA sinh nên (như sói Lang Hoang lúc A1) xếp chung nhóm "bi_canh" với trùm bí cảnh: trung bình mỗi con phải >= Linh Hư Yêu Vương 400.
  // Giữ thứ tự theo `exp` (nga_quy 6.732 < luyen_huyet_de_tu 7.128 < huyet_anh 9.120 < cuong_thi 14.706 < huyet_mi 14.904 < huyet_sat_chan_truyen 18.216). Số khởi đầu, lát cho sinh hiệu chỉnh theo `docs/CAN_BANG.md`.
  nga_quy: { chance: 0.8, min: 330, max: 720 },
  luyen_huyet_de_tu: { chance: 0.8, min: 340, max: 740 },
  huyet_anh: { chance: 0.8, min: 380, max: 780 },
  cuong_thi: { chance: 0.8, min: 550, max: 900 },
  huyet_mi: { chance: 0.9, min: 560, max: 910 },
  huyet_sat_chan_truyen: { chance: 0.9, min: 850, max: 1300 },
  // Quái Luyện Hư của Triều Khư (#1663 lát 7-A1): CHƯA sinh nên xếp nhóm "chưa sinh" như quái Hóa Thần lúc A1: ~x2,4 tiền của vai tương ứng ở Uy Vân Kinh (tu vi ~x6, tiền tăng chậm hơn như mọi bậc trước).
  // Giữ thứ tự theo `exp` (han_giao_au 40.392 < nich_hon 42.768 < hai_u_linh 54.720 < thuy_thi 88.236 < huyen_bang_giao 99.360 < han_giao_ho_ve 102.168). Số khởi đầu, lát cho sinh hiệu chỉnh theo `docs/CAN_BANG.md`.
  han_giao_au: { chance: 0.8, min: 800, max: 1730 },
  nich_hon: { chance: 0.8, min: 820, max: 1780 },
  hai_u_linh: { chance: 0.8, min: 910, max: 1870 },
  thuy_thi: { chance: 0.8, min: 1320, max: 2160 },
  huyen_bang_giao: { chance: 0.9, min: 1340, max: 2180 },
  han_giao_ho_ve: { chance: 0.9, min: 2040, max: 3120 },
  // Năm quái thường Hàn Giao Lĩnh (#3478 PR 1): CHƯA sinh nên xếp nhóm "chưa sinh" (bi_canh) với quái Triều Khư; tiền trung bình tăng theo `exp` trong nhóm.
  // Giữ thứ tự theo `exp` (boi_son_quy 49.896 < han_son_quy 51.984 < hai_u_linh/liet_khong_ung 54.720 < thuy_thi 88.236 < tran_mon_thach_tuong 92.880 < co_an_linh 94.392 < huyen_bang_giao 99.360).
  // Liệt Không Ưng CÙNG `exp` với Hải U Linh (cùng vai Bắn đạn): `currency.test` sắp ổn định theo thứ tự chèn → đặt SAU hai_u_linh và cho tiền trung bình cao hơn một chút để xử lý hòa. Số khởi đầu, lát cho sinh hiệu chỉnh theo `docs/CAN_BANG.md`.
  boi_son_quy: { chance: 0.8, min: 840, max: 1800 },
  han_son_quy: { chance: 0.8, min: 860, max: 1840 },
  liet_khong_ung: { chance: 0.8, min: 940, max: 1900 },
  tran_mon_thach_tuong: { chance: 0.8, min: 1380, max: 2280 },
  co_an_linh: { chance: 0.8, min: 1440, max: 2360 },
  // Trùm Uy Vân Kinh (D1 lát E chương 6): chia cho đội; giữ thứ tự theo `exp` (Hải Lão Ma 103.680 < Hộ Pháp 230.400), như hai trùm Lang Hoang
  huyet_hai_lao_ma: { chance: 1, min: 1100, max: 1800 },
  huyet_ma_ho_phap: { chance: 1, min: 2500, max: 4000 },
  // Ba trùm Giao của Triều Khư (#1663 lát 7-A2): ~x2,4 tiền của trùm chương Uy Vân (như quái thường Triều Khư), trùm nhỏ ~40-60 % trùm chương theo tu vi; chia cho đội.
  // Giữ thứ tự theo `exp` (Trầm Uyên 552.960 < Long Huyết 829.440 < Giao Hoàng 1.382.400) và trên mọi quái thường Triều Khư (Hộ Vệ trung bình 2.580).
  tram_uyen_lao_giao: { chance: 1, min: 2400, max: 3840 },
  long_huyet_giao_vuong: { chance: 1, min: 3600, max: 5760 },
  giao_hoang: { chance: 1, min: 6000, max: 9600 },
  // Năm trùm Hàn Giao Lĩnh (#3478 PR 2): CHƯA SINH (MONSTER_CAP 0) → `home()` = `bi_canh`, xếp nhóm "chưa sinh" với quái thường Hàn Giao. Giữ thứ tự chèn theo `exp` (cả năm CÙNG `exp` 1.382.400 như Giao Hoàng) → tiền trung bình tăng dần theo thứ tự liệt kê dưới đây (đủ > co_an_linh 1.520, cuối nhóm). Số khởi đầu (cỡ trùm chương bậc 6), hiệu chỉnh khi đăng ký bản đồ theo `docs/CAN_BANG.md`.
  ngu_nhan_thong_linh: { chance: 1, min: 5000, max: 7000 },
  tran_uyen_giao: { chance: 1, min: 5500, max: 7500 },
  hai_ca_ngu_co: { chance: 1, min: 6000, max: 8000 },
  phuc_hai_giao: { chance: 1, min: 6500, max: 8500 },
  giao_thu_mo: { chance: 1, min: 7000, max: 9000 },
  // Quái + trùm Hạt tộc của U Hồn Điện (#1663 lát 8-A): CHƯA sinh nên xếp nhóm "chưa sinh" chung với quái / trùm Triều Khư chưa sinh: `currency.test.ts` đòi tiền trung bình tăng theo `exp` trong CẢ nhóm (hạt Hạt xen giữa Giao:
  // sa_hat 242.352 < me_hat_ve 313.632 < thiet_giap_hat 529.416 < huyet_vi_hat 536.544 < Trầm Uyên Lão Giao 552.960 < cuu_tiet_hat 557.280 < thien_doc_hat 655.776 < Long Huyết Giao Vương 829.440), nên tiền thường Hạt chỉ nhích ~x1,05-1,25 quái Triều Khư
  // (tiền tăng chậm hơn tu vi, như mọi bậc trước; lát cho sinh hiệu chỉnh theo `docs/CAN_BANG.md`). Trùm Hạt: ~x2,4 trùm Triều Khư, trùm nhỏ ~45 % trùm chương. Số khởi đầu.
  sa_hat: { chance: 0.8, min: 1900, max: 4100 },
  me_hat_ve: { chance: 0.8, min: 2000, max: 4250 },
  thiet_giap_hat: { chance: 0.8, min: 2200, max: 4550 },
  huyet_vi_hat: { chance: 0.9, min: 2100, max: 4450 },
  cuu_tiet_hat: { chance: 0.9, min: 2400, max: 4930 },
  thien_doc_hat: { chance: 0.9, min: 3000, max: 5670 },
  // Năm quái thường Mê Hạt Hoang (#3746 lát A, nhánh Hợp Thể bậc 7): CHƯA sinh nên xếp nhóm "chưa sinh" (bi_canh) với U Hồn Điện; tiền trung bình TĂNG THEO exp (cùng nhóm bi_canh). doc_giac_trung CÙNG exp với sa_hat -> đặt SAU, cho tiền trung bình cao hơn một chút để xử lý hòa (như liet_khong_ung). Số khởi đầu, lát cho sinh hiệu chỉnh theo `docs/CAN_BANG.md`.
  doc_giac_trung: { chance: 0.8, min: 1950, max: 4200 },
  quy_dien_chu: { chance: 0.8, min: 2050, max: 4400 },
  xuong_rong_tinh: { chance: 0.8, min: 2250, max: 4600 },
  sa_giac_xa: { chance: 0.9, min: 2350, max: 4800 },
  hu_cot_thuu: { chance: 0.9, min: 3050, max: 5700 },
  // Quái Đại Thừa của Kiếm Trạch (#1703 lát 9-A1): CHƯA sinh nên xếp nhóm "chưa sinh": ~x2,3 tiền của vai tương ứng ở U Hồn Điện (tu vi ~x6, tiền tăng chậm hơn như mọi bậc trước).
  // Giữ thứ tự theo `exp` (am_binh 1.454.112 < co_chien_khoi_binh 1.539.648 < kiem_linh 1.969.920 < thiet_giap_am_binh 3.176.496 < am_tuong 3.398.112 < co_chien_khoi_loi 4.012.416). Số khởi đầu, lát cho sinh hiệu chỉnh theo `docs/CAN_BANG.md`.
  am_binh: { chance: 0.8, min: 4400, max: 9400 },
  co_chien_khoi_binh: { chance: 0.8, min: 4600, max: 9800 },
  kiem_linh: { chance: 0.8, min: 5000, max: 10400 },
  thiet_giap_am_binh: { chance: 0.8, min: 5400, max: 11100 },
  am_tuong: { chance: 0.9, min: 5600, max: 11600 },
  co_chien_khoi_loi: { chance: 0.9, min: 6400, max: 12900 },
  // Bốn trùm Kiếm Trạch (#1703 lát 9-A2): ~x2,3 tiền của trùm Hợp Thể (như quái thường Kiếm Trạch), trùm nhỏ ~35-60 % trùm chương theo tu vi; chia cho đội.
  // Giữ thứ tự theo `exp` (Khôi Tướng 17.418.240 < Chiến Hồn 24.883.200 < Oán Hồn 29.859.840 < Ngũ Tổ 49.766.400) và trên mọi quái thường Kiếm Trạch (Khôi Lỗi trung bình 8.685).
  co_chien_khoi_tuong: { chance: 1, min: 14500, max: 23000 },
  doan_thien_chien_hon: { chance: 1, min: 20000, max: 32000 },
  van_kiem_oan_hon: { chance: 1, min: 24000, max: 38000 },
  ngu_to_tan_tran: { chance: 1, min: 40000, max: 64000 },
  // Quái Độ Kiếp của Thiên Môn Hạ (#1703 lát 10-A1): CHƯA sinh nên xếp nhóm "chưa sinh": ~x2,3 tiền của vai tương ứng ở Kiếm Trạch (tu vi ~x6, tiền tăng chậm hơn như mọi bậc trước), dưới mọi trùm Kiếm Trạch.
  // Giữ thứ tự theo `exp` (Tàn Ảnh Âm Binh 8.724.672 < Tàn Ảnh Giao 10.264.320 < Tàn Ảnh Lang 11.819.520 < Hào Quang Linh 13.001.472 < Xích Ảnh Thủ 20.062.080 < Tàn Ảnh Hạt 21.461.760). Số khởi đầu, lát cho sinh hiệu chỉnh theo `docs/CAN_BANG.md`.
  tan_anh_am_binh: { chance: 0.8, min: 10100, max: 21600 },
  tan_anh_giao: { chance: 0.8, min: 10600, max: 22500 },
  tan_anh_lang: { chance: 0.8, min: 11500, max: 23900 },
  hao_quang_linh: { chance: 0.8, min: 12400, max: 25500 },
  xich_anh_thu: { chance: 0.8, min: 12900, max: 26500 },
  tan_anh_hat: { chance: 0.9, min: 12900, max: 26700 },
  // Ba trùm Thiên Môn Hạ (#1703 lát 10-A2): ~x2,3 tiền của trùm Kiếm Trạch tương ứng (trùm nhỏ ~45-60 % trùm chương theo tu vi); chia cho đội.
  // Giữ thứ tự theo `exp` (Tàn Bằng 134.369.280 < Hổ Hoàng 179.159.040 < Yêu Hoàng 298.598.400) và trên mọi quái thường Thiên Môn Hạ (Tàn Ảnh Hạt trung bình 17.820) cùng trùm chương Đại Thừa.
  tan_bang_lao_to: { chance: 1, min: 46000, max: 74000 },
  ho_hoang_tan_hon: { chance: 1, min: 57000, max: 90000 },
  tan_hon_yeu_hoang: { chance: 1, min: 92000, max: 148000 },
  tu_sa_hat_vuong: { chance: 1, min: 6480, max: 10370 },
  hat_hoang_thu_lang: { chance: 1, min: 14400, max: 23040 },
};

/** Tung rơi tiền. rng trả về số trong [0, 1) (truyền vào để test được). Quái không có bảng thì 0. */
export function rollCoin(monsterKind: string, rng: () => number = Math.random): number {
  const d = Object.prototype.hasOwnProperty.call(COIN_DROPS, monsterKind)
    ? COIN_DROPS[monsterKind]
    : undefined;
  if (!d || rng() >= d.chance) return 0;
  return Math.min(d.max, d.min + Math.floor(rng() * (d.max - d.min + 1)));
}

/** Cộng tiền có cắt trần. Số âm / không hữu hạn coi là 0; kết quả luôn là số nguyên trong 0..COIN_CAP. */
export function addCoin(current: number, delta: number): number {
  const c = Number.isFinite(current) ? Math.floor(current) : 0;
  const d = Number.isFinite(delta) ? Math.floor(delta) : 0;
  return Math.min(COIN_CAP, Math.max(0, c + d));
}

// ---------- Tin nhắn client -> server ----------
// Server kiểm tra: kiểu, số nguyên hữu hạn trong 1..SHOP_MAX_QTY, NPC có cửa hàng và người chơi đứng
// trong NPC_RANGE, đủ tiền / đủ đồ / túi còn chỗ. Mua hoặc bán trọn vẹn hoặc không gì cả (không mua dở).

/** Mua `qty` vật phẩm `itemId` ở cửa hàng của `npcId` (phải có trong `ShopDef.itemIds`). */
export interface BuyMsg {
  npcId: string;
  itemId: string;
  qty: number;
}

/** Bán `qty` vật phẩm đang ở ô túi `slot` (chỉ số trong `Inventory`) cho `npcId`. */
export interface SellMsg {
  npcId: string;
  slot: number;
  qty: number;
}

// ---------- Tin nhắn server -> client (chỉ gửi cho chủ) ----------

/**
 * Số Linh thạch hiện có. Gửi khi vào phòng và mỗi khi đổi. `gained` (có thể âm khi mua) chỉ để hiện
 * chữ bay "+5 Linh thạch"; không có khi chỉ đồng bộ lại.
 */
export interface WalletMsg {
  coin: number;
  gained?: number;
}
