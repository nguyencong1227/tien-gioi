// Rèn đồ ở Thợ rèn: hợp đồng giữa client và server (Sprint 3).
// Server kiểm tra đứng gần Thợ rèn, đủ nguyên liệu, rồi trừ nguyên liệu và thêm đồ trong cùng một thao tác.
import type { EquipSlot } from "./items";

export interface RecipeDef {
  id: string;
  /** NPC rèn công thức này */
  npcId: string;
  /** Nguyên liệu bị trừ */
  inputs: { itemId: string; qty: number }[];
  /** Vật phẩm nhận được (trang bị luôn qty 1) */
  output: { itemId: string; qty: number };
  /**
   * Phí Linh thạch (M6, #403): số nguyên 0..COIN_CAP, thiếu = 0 (miễn phí như trước). Là chỗ xả tiền cho người Kim Đan
   * (docs/CAN_BANG.md: từ Luyện Khí hậu kỳ gần như không có chỗ tiêu). Server (#405) trừ ví theo thứ tự "chỉ được MẤT":
   * kiểm đủ tiền + nguyên liệu + chỗ túi TRƯỚC, rồi trừ tiền, rồi trừ nguyên liệu và đưa đồ; thiếu gì thì từ chối trọn vẹn.
   */
  coin?: number;
}

const r = (id: string, output: string, inputs: [string, number][]): RecipeDef => ({
  id,
  npcId: "tho_ren",
  inputs: inputs.map(([itemId, qty]) => ({ itemId, qty })),
  output: { itemId: output, qty: 1 },
});

// Ba bộ Kim Đan (M6, #403 / #404): rèn ở thợ rèn Vọng Sương (`tho_ren_suong`, Âm Sương Trạch), người chơi không phải về Lạc Hà.
// Nguyên liệu theo vùng săn: bộ I Sương Hồ + Thạch Quy, bộ II Thạch Quy + Độc Thiềm, bộ III Hắc Giao (trùm, đội 3-4 người) + Độc Thiềm.
// Phí Linh thạch (`coin`) là chỗ xả tiền: tổng ba bộ ~78.500 ~ 5 giờ thu nhập solo (docs/CAN_BANG.md), luôn cao hơn giá bán thành phẩm (`ITEM_VALUE` / 2).
const rc = (id: string, output: string, coin: number, inputs: [string, number][]): RecipeDef => ({
  ...r(id, output, inputs),
  npcId: "tho_ren_suong",
  coin,
});
export const KIM_DAN_RECIPES: RecipeDef[] = [
  rc("ren_suong_vu_kiem", "suong_vu_kiem", 3000, [
    ["suong_mao", 14],
    ["quy_giap", 6],
  ]),
  rc("ren_suong_ho_bao", "suong_ho_bao", 4000, [
    ["suong_mao", 18],
    ["quy_giap", 8],
  ]),
  rc("ren_ho_tam_phu", "ho_tam_phu", 2500, [
    ["suong_mao", 10],
    ["quy_giap", 6],
  ]),
  rc("ren_huyen_quy_kiem", "huyen_quy_kiem", 7000, [
    ["quy_giap", 16],
    ["doc_nang", 6],
  ]),
  rc("ren_quy_giap_bao", "quy_giap_bao", 9000, [
    ["quy_giap", 20],
    ["doc_nang", 8],
  ]),
  rc("ren_quy_tuc_phu", "quy_tuc_phu", 6000, [
    ["quy_giap", 12],
    ["doc_nang", 6],
  ]),
  rc("ren_hac_giao_kiem", "hac_giao_kiem", 15000, [
    ["giao_lan", 6],
    ["doc_nang", 10],
  ]),
  rc("ren_giao_lan_bao", "giao_lan_bao", 20000, [
    ["giao_lan", 8],
    ["doc_nang", 12],
  ]),
  rc("ren_giao_long_phu", "giao_long_phu", 12000, [
    ["giao_lan", 5],
    ["doc_nang", 8],
  ]),
];

/**
 * Ba bộ theo ba vùng săn: Hôi Lang (Luyện Khí đầu), Hắc Hổ (Luyện Khí tầng 7+), Xích Mãng (Trúc Cơ).
 * Rèn được trước khi đủ cảnh giới mặc (để dành), mặc thì mới kiểm tra cảnh giới.
 */
// Rèn đồ ba ô riêng (M7.4, `owner-gear.ts`): bậc Luyện Khí / Trúc Cơ ở Thợ rèn Lạc Hà (miễn phí như đồ cùng bậc), bậc Kim Đan và pháp bảo ở Thợ rèn Vọng Sương
// với phí Linh thạch (chỗ xả tiền cho người Kim Đan; luôn cao hơn giá bán thành phẩm, test giữ).
const OWNER_GEAR_RECIPES: RecipeDef[] = [
  r("ren_ho_bo_ngoa", "ho_bo_ngoa", [
    ["da_ho", 4],
    ["long_tho", 6],
  ]),
  r("ren_tho_nguyet_boi", "tho_nguyet_boi", [
    ["nanh_soi", 8],
    ["long_tho", 6],
  ]),
  r("ren_mang_hanh_ngoa", "mang_hanh_ngoa", [
    ["vay_mang", 2],
    ["da_ho", 4],
  ]),
  r("ren_mang_tinh_boi", "mang_tinh_boi", [
    ["vay_mang", 2],
    ["da_ho", 3],
  ]),
  rc("ren_suong_van_ngoa", "suong_van_ngoa", 2500, [
    ["suong_mao", 10],
    ["quy_giap", 5],
  ]),
  rc("ren_suong_linh_boi", "suong_linh_boi", 3000, [
    ["suong_mao", 8],
    ["quy_giap", 6],
  ]),
  rc("ren_giao_anh_ngoa", "giao_anh_ngoa", 12000, [
    ["giao_lan", 4],
    ["doc_nang", 6],
  ]),
  rc("ren_giao_chau_boi", "giao_chau_boi", 14000, [
    ["giao_lan", 4],
    ["doc_nang", 8],
  ]),
  rc("ren_ho_than_an", "ho_than_an", 5000, [
    ["quy_giap", 10],
    ["doc_nang", 4],
  ]),
  rc("ren_hap_linh_chau", "hap_linh_chau", 4500, [
    ["suong_mao", 12],
    ["quy_giap", 8],
  ]),
  rc("ren_xich_diem_an", "xich_diem_an", 9000, [
    ["quy_giap", 14],
    ["doc_nang", 8],
  ]),
  rc("ren_han_bang_an", "han_bang_an", 9000, [
    ["quy_giap", 14],
    ["doc_nang", 8],
  ]),
  rc("ren_dinh_tam_chung", "dinh_tam_chung", 16000, [
    ["giao_lan", 6],
    ["doc_nang", 8],
  ]),
  rc("ren_phong_hanh_boi", "phong_hanh_boi", 16000, [
    ["giao_lan", 6],
    ["doc_nang", 8],
  ]),
];

// Bộ IV Nguyên Anh (M7.5c, #506): rèn ở thợ rèn Hàn Vân (`tho_ren_han`), người chơi không phải về Âm Sương. Nguyên liệu theo vùng săn Hàn Vân; vũ khí cần Thiên Hàn châu
// (trùm Thiên Hàn Vương, đội 3-4 người). Phí Linh thạch ~x3 bộ I Kim Đan (chỗ xả tiền cho người Nguyên Anh), luôn cao hơn giá bán thành phẩm (`ITEM_VALUE` / 2). Số khởi đầu, M7.9.
const rn = (id: string, output: string, coin: number, inputs: [string, number][]): RecipeDef => ({
  ...r(id, output, inputs),
  npcId: "tho_ren_han",
  coin,
});
export const NGUYEN_ANH_RECIPES: RecipeDef[] = [
  rn("ren_han_vu_kiem", "han_vu_kiem", 9000, [
    ["han_lang_mao", 14],
    ["thien_han_chau", 2],
  ]),
  rn("ren_han_lang_bao", "han_lang_bao", 12000, [
    ["han_lang_mao", 18],
    ["tuong_cot", 8],
  ]),
  rn("ren_phong_nha_phu", "phong_nha_phu", 7500, [
    ["phong_nha_vu", 10],
    ["tuong_cot", 6],
  ]),
  rn("ren_tuyet_hanh_ngoa", "tuyet_hanh_ngoa", 7500, [
    ["phong_nha_vu", 8],
    ["han_lang_mao", 6],
  ]),
  rn("ren_han_tinh_boi", "han_tinh_boi", 7500, [
    ["doc_tuoc_nang", 6],
    ["tuong_cot", 8],
  ]),
];

// Bộ IV Nguyên Anh: năm công thức THAY THẾ bằng nguyên liệu Hùng tộc (#2526 lát Hùng-A3), cùng khuôn `*_cop` / `*_vien`: cùng đầu ra / phí / NPC, đổi một phần nguyên liệu Hàn Vân sang nguyên liệu Hùng,
// vẫn cần nguyên liệu Hàn Vân (kiếm vẫn cần Thiên Hàn châu). Không phải đường tắt: `ho-cop-duong-tat.test.ts` canh thời gian gom.
export const NGUYEN_ANH_HUNG_RECIPES: RecipeDef[] = [
  rn("ren_han_vu_kiem_hung", "han_vu_kiem", 9000, [
    ["han_lang_mao", 8],
    ["thai_nhac_dam", 6],
    ["thien_han_chau", 2],
  ]),
  rn("ren_han_lang_bao_hung", "han_lang_bao", 12000, [
    ["han_lang_mao", 18],
    ["hung_bi", 8],
  ]),
  rn("ren_phong_nha_phu_hung", "phong_nha_phu", 7500, [
    ["phong_nha_vu", 10],
    ["hung_chuong", 6],
  ]),
  rn("ren_tuyet_hanh_ngoa_hung", "tuyet_hanh_ngoa", 7500, [
    ["phong_nha_vu", 8],
    ["hung_bi", 6],
  ]),
  rn("ren_han_tinh_boi_hung", "han_tinh_boi", 7500, [
    ["doc_tuoc_nang", 6],
    ["hung_dam", 8],
  ]),
];

// Bộ V Hóa Thần (D1 #1466 lát A2): rèn ở thợ rèn Tuyết Đao Quan (`tho_ren_tuyet_dao`, bản đồ `lang_hoang`), nguyên liệu từ chính sáu loài sói Lang Hoang (hồn tinh Thiên Lang chỉ từ Thương Nguyệt Lang,
// sói già nhất bãi). Phí Linh thạch ~x2,8 phí bộ IV. Hài / ngọc bội cùng bộ và nguyên liệu Uy Vân Kinh (Huyết Ảnh Tinh, Tủy Phi Cương) ở lát sau.
const rh = (id: string, output: string, coin: number, inputs: [string, number][]): RecipeDef => ({
  ...r(id, output, inputs),
  npcId: "tho_ren_tuyet_dao",
  coin,
});
export const HOA_THAN_RECIPES: RecipeDef[] = [
  rh("ren_kiem_nanh_nguyet", "kiem_nanh_nguyet", 25200, [
    ["nanh_nguyet", 14],
    ["hon_tinh_thien_lang", 2],
  ]),
  rh("ren_bao_huyet_nguyet", "bao_huyet_nguyet", 33600, [
    ["bi_lang_hoang", 18],
    ["cot_lang_vuong", 8],
  ]),
  rh("ren_phu_hon_thien_lang", "phu_hon_thien_lang", 21000, [
    ["nanh_nguyet", 10],
    ["cot_lang_vuong", 6],
  ]),
];

// Hài và ngọc bội bộ V Hóa Thần (D1 #1466 lát D2): rèn ở thợ rèn Mặc Lão Thiết (`tho_ren_uy_van`, bản đồ `uy_van`), nguyên liệu từ ma vật trong bãi Uy Vân Kinh (Huyết Ảnh Tinh từ Huyết Ảnh / Huyết Mị,
// Tủy Phi Cương từ Cương Thi / Huyết Sát Chân Truyền; hai trùm rơi thêm). Phí Linh thạch ~x2,8 phí hài / ngọc bội bộ IV (7.500). TÁCH khỏi `HOA_THAN_RECIPES` (ba món chính rèn ở Lang Hoang): mô hình kinh tế
// `hoa-than-kinh-te.ts` tính bộ V theo ba món chính, hài / ngọc bội là đồ ô riêng (`ASSUME.useOwnerGear` tắt) nên không vào phí bộ V.
const ru = (id: string, output: string, coin: number, inputs: [string, number][]): RecipeDef => ({
  ...r(id, output, inputs),
  npcId: "tho_ren_uy_van",
  coin,
});
export const UY_VAN_RECIPES: RecipeDef[] = [
  ru("ren_huyet_anh_ngoa", "huyet_anh_ngoa", 21000, [
    ["huyet_anh_tinh", 8],
    ["tuy_phi_cuong", 6],
  ]),
  ru("ren_huyet_tinh_boi", "huyet_tinh_boi", 21000, [
    ["huyet_anh_tinh", 10],
    ["tuy_phi_cuong", 4],
  ]),
];

// Bộ VI Luyện Hư (#1663 lát 7-B1): rèn ở thợ rèn Hải Lão Thiết (`tho_ren_ben_vong_xuyen`, bản đồ `trieu_khu`, Bến Vong Xuyên), nguyên liệu từ Giao tộc và hồn nước Triều Khư (gân giao hàn, lân giao long,
// sừng giao long, xương long huyết chỉ từ hai trùm Giao, xác trầm hồ). Phí Linh thạch ~x2,8 phí bộ V (kiếm 25.200 -> 70.560, bào 33.600 -> 94.080, phù 21.000 -> 58.800; hài / ngọc bội 21.000 -> 58.800).
// Cả năm món ở MỘT thợ (bộ V tách hai thợ vì hai bản đồ; chương 7 chỉ có một trạm). TÁCH khỏi `HOA_THAN_RECIPES`: mô hình kinh tế `hoa-than-kinh-te.ts` chỉ tính bộ V.
const rl = (id: string, output: string, coin: number, inputs: [string, number][]): RecipeDef => ({
  ...r(id, output, inputs),
  npcId: "tho_ren_ben_vong_xuyen",
  coin,
});
export const LUYEN_HU_RECIPES: RecipeDef[] = [
  rl("ren_kiem_giac_giao", "kiem_giac_giao", 70560, [
    ["giac_giao_long", 2],
    ["lan_giao_long", 12],
    ["cot_long_huyet", 1],
  ]),
  rl("ren_bao_lan_giao", "bao_lan_giao", 94080, [
    ["gan_giao_han", 20],
    ["lan_giao_long", 8],
    ["xac_tram_ho", 6],
  ]),
  rl("ren_phu_cot_long", "phu_cot_long", 58800, [
    ["giac_giao_long", 1],
    ["cot_long_huyet", 1],
    ["xac_tram_ho", 8],
  ]),
  rl("ren_trieu_hanh_ngoa", "trieu_hanh_ngoa", 58800, [
    ["gan_giao_han", 10],
    ["xac_tram_ho", 6],
  ]),
  rl("ren_vong_xuyen_boi", "vong_xuyen_boi", 58800, [
    ["lan_giao_long", 10],
    ["xac_tram_ho", 6],
  ]),
];

// Bộ VII Hợp Thể (#1663 lát 8-B1): rèn ở thợ rèn Sa Lão Thiết (`tho_ren_vong_quan`, bản đồ `u_hon_dien`, trạm Vọng Quan), nguyên liệu từ Hạt tộc (nang độc, gai độc, đuôi Cửu Tiết, kim đuôi cát; tủy Tử Sa chỉ từ hai trùm Hạt).
// Phí Linh thạch ~x2,8 phí bộ VI (kiếm 70.560 -> 197.568, bào 94.080 -> 263.424, phù 58.800 -> 164.640; hài / ngọc bội 58.800 -> 164.640). Cả năm món ở MỘT thợ. TÁCH khỏi `HOA_THAN_RECIPES` và `LUYEN_HU_RECIPES`.
const rq = (id: string, output: string, coin: number, inputs: [string, number][]): RecipeDef => ({
  ...r(id, output, inputs),
  npcId: "tho_ren_vong_quan",
  coin,
});
export const HOP_THE_RECIPES: RecipeDef[] = [
  rq("ren_kiem_hat_vi", "kiem_hat_vi", 197568, [
    ["gai_doc_hat_vuong", 10],
    ["duoi_cuu_tiet", 2],
  ]),
  rq("ren_bao_sa_giap", "bao_sa_giap", 263424, [
    ["nang_doc_hat", 20],
    ["duoi_cuu_tiet", 2],
  ]),
  rq("ren_kim_sa_phu", "kim_sa_phu", 164640, [
    ["tuy_tu_sa", 1],
    ["kim_vi_cat", 4],
    ["duoi_cuu_tiet", 1],
  ]),
  rq("ren_sa_hanh_ngoa", "sa_hanh_ngoa", 164640, [
    ["nang_doc_hat", 10],
    ["kim_vi_cat", 3],
  ]),
  rq("ren_tu_sa_boi", "tu_sa_boi", 164640, [
    ["gai_doc_hat_vuong", 6],
    ["nang_doc_hat", 6],
  ]),
];

// Bộ VIII Đại Thừa (#1703 lát 9-B1): rèn ở thợ rèn Đoạn Lão Thiết (`tho_ren_tieu_phong_quan`, bản đồ `kiem_trach`, trạm Tiểu Phong Quan), nguyên liệu từ kiếm gãy, khôi lỗi và âm binh Kiếm Trạch (tàn kiếm ý, cổ khôi tàn giáp,
// cổ khôi hạch, hỗn nguyên kim tủy chỉ từ Cổ Chiến Khôi Lỗi / Tướng / Ngũ Tổ, âm binh lệnh). Phí Linh thạch ~x2,8 phí bộ VII (kiếm 197.568 -> 553.190, bào 263.424 -> 737.587, phù 164.640 -> 460.992; hài / ngọc bội 164.640 -> 460.992).
// Cả năm món ở MỘT thợ (chương 9 chỉ có một trạm). TÁCH khỏi `HOP_THE_RECIPES`: mô hình kinh tế chỉ tính bộ trước.
const rd = (id: string, output: string, coin: number, inputs: [string, number][]): RecipeDef => ({
  ...r(id, output, inputs),
  npcId: "tho_ren_tieu_phong_quan",
  coin,
});
export const DAI_THUA_RECIPES: RecipeDef[] = [
  rd("ren_kiem_tan_y", "kiem_tan_y", 553190, [
    ["tan_kiem_y", 12],
    ["hon_nguyen_kim_tuy", 2],
  ]),
  rd("ren_bao_khoi_giap", "bao_khoi_giap", 737587, [
    ["co_khoi_tan_giap", 20],
    ["am_binh_lenh", 6],
  ]),
  rd("ren_phu_khoi_hach", "phu_khoi_hach", 460992, [
    ["co_khoi_hach", 1],
    ["am_binh_lenh", 8],
  ]),
  rd("ren_hanh_quan_ngoa", "hanh_quan_ngoa", 460992, [
    ["co_khoi_tan_giap", 10],
    ["am_binh_lenh", 6],
  ]),
  rd("ren_tuong_lenh_boi", "tuong_lenh_boi", 460992, [
    ["tan_kiem_y", 6],
    ["co_khoi_hach", 2],
  ]),
];

// Bộ IX Độ Kiếp (#1703 lát 10-B): rèn ở thợ rèn Băng Lão Thiết (`tho_ren_ben_cuoi`, bản đồ `thien_mon_ha`, trạm Bến Cuối), nguyên liệu từ tàn ảnh, xích phong ấn, hào quang và hai trùm cũ (Bạch Hổ Sát Cốt, Côn Bằng Tàn Vũ chỉ từ
// Hổ Hoàng Tàn Hồn / Tàn Bằng Lão Tổ / Tàn hồn Yêu Hoàng). Phí Linh thạch ~x2,8 phí bộ VIII (kiếm 553.190 -> 1.548.932, bào 737.587 -> 2.065.244, phù / hài / ngọc bội 460.992 -> 1.290.778); số khởi đầu, đo lại ở mục
// "Độ Kiếp sau nội dung" của `docs/CAN_BANG.md` khi cho sinh quái (10-D). Cả năm món ở MỘT thợ (chương 10 chỉ có một trạm). TÁCH khỏi `DAI_THUA_RECIPES`: mô hình kinh tế chỉ tính bộ trước.
const rb = (id: string, output: string, coin: number, inputs: [string, number][]): RecipeDef => ({
  ...r(id, output, inputs),
  npcId: "tho_ren_ben_cuoi",
  coin,
});
export const DO_KIEP_RECIPES: RecipeDef[] = [
  rb("ren_kiem_pha_an", "kiem_pha_an", 1548932, [
    ["tan_anh_phach", 12],
    ["bach_ho_sat_cot", 2],
  ]),
  rb("ren_bao_hao_quang", "bao_hao_quang", 2065244, [
    ["khoen_xich_phong_an", 20],
    ["tan_anh_phach", 6],
  ]),
  rb("ren_phu_phong_an", "phu_phong_an", 1290778, [
    ["con_bang_tan_vu", 1],
    ["manh_hao_quang", 8],
  ]),
  rb("ren_thien_giai_ngoa", "thien_giai_ngoa", 1290778, [
    ["khoen_xich_phong_an", 10],
    ["manh_hao_quang", 6],
  ]),
  rb("ren_thien_mon_boi", "thien_mon_boi", 1290778, [
    ["tan_anh_phach", 6],
    ["con_bang_tan_vu", 2],
  ]),
];

// Đan hộ đạo (nghề nhỏ lát 1, #514/#763): luyện ở Lò đan (`lao_dan`, trạm alchemy) ở Lạc Hà. Nguyên liệu là đồ quái rơi ĐÃ CÓ,
// theo vùng săn của mỗi lần đột phá: LK (quái Lạc Hà) / TC (Xích Mãng, boss Lạc Hà) / KD (Âm Sương). Phí Linh thạch là chỗ xả tiền.
// Số liệu EV (tại sao `coin` và nguyên liệu này): docs/NGHE_NHO_KINH_TE.md. `forRealm` của mỗi đan tăng dần theo `coin` (test giữ).
const ld = (id: string, output: string, coin: number, inputs: [string, number][]): RecipeDef => ({
  ...r(id, output, inputs),
  npcId: "lao_dan",
  coin,
});
export const DAO_HO_RECIPES: RecipeDef[] = [
  ld("luyen_dot_pha_dan", "dot_pha_dan", 500, [
    ["long_tho", 10],
    ["nanh_soi", 8],
    ["da_ho", 4],
  ]),
  ld("luyen_kinh_chi_dan", "kinh_chi_dan", 3000, [
    ["vay_mang", 6],
    ["da_ho", 6],
  ]),
  ld("luyen_duong_anh_dan", "duong_anh_dan", 8000, [
    ["suong_mao", 8],
    ["quy_giap", 6],
    ["doc_nang", 4],
  ]),
];

// Đan lấp khe Trúc Cơ (đợt 1 Lò Đan, #2026): bốn đan hồi máu / linh lực ở mức GIỮA đan cấp 1 (40/50%) và cấp 2 (70%),
// luyện ở Lò đan (`lao_dan`). Nguyên liệu là đồ quái rơi ĐÃ CÓ ở vùng Trúc Cơ (vay_mang / da_ho); phí `coin` là chỗ xả
// Linh thạch, luôn cao hơn NỬA giá bán thành phẩm (`sellPrice`/2) để luyện rồi bán KHÔNG lời (chống sinh tiền).
// Nguồn: nhóm đan hồi của Vạn Kiếp Tu Tiên, đổi số cho cân bằng (docs/NGUON_NOI_DUNG.md mục 3).
export const TRUC_CO_HEAL_RECIPES: RecipeDef[] = [
  ld("luyen_hoan_hon_dan", "hoan_hon_dan", 150, [
    ["vay_mang", 2],
    ["da_ho", 4],
  ]),
  ld("luyen_tai_tao_dan", "tai_tao_dan", 200, [
    ["vay_mang", 3],
    ["da_ho", 5],
  ]),
  ld("luyen_tu_linh_dan", "tu_linh_dan", 150, [
    ["vay_mang", 2],
    ["da_ho", 3],
  ]),
  // Đầu ra `nap_linh_dan` (Nạp Linh Đan): nguồn Vạn Kiếp `ngung_nguyen_dan` (Ngưng Nguyên) đổi tên hiển thị để nhãn ô
  // nhanh `quickLabel` vừa ô 48 px (xem ghi chú trong items.ts).
  ld("luyen_nap_linh_dan", "nap_linh_dan", 200, [
    ["vay_mang", 3],
    ["da_ho", 4],
  ]),
];

// Đan bạo phát (đợt 2 Lò Đan, #2026 PR 2): ba đan gắn `empower` (tăng sát thương chiêu) luyện ở Lò đan (`lao_dan`),
// theo bậc LK -> TC. Nguyên liệu là đồ quái rơi ĐÃ CÓ đúng bậc (LK: quái Lạc Hà; TC: quái Lạc Hà / Hắc Phong); phí
// `coin` là chỗ xả Linh thạch, luôn >> NỬA giá bán thành phẩm để luyện rồi bán KHÔNG lời. Nguồn: nhóm đan bạo phát
// (`tran.bao_phat`) của Vạn Kiếp Tu Tiên, remap nguyên liệu sang đồ quái rơi đúng bậc, đổi tên hiển thị (docs/NGUON_NOI_DUNG.md).
export const BAOPHAT_RECIPES: RecipeDef[] = [
  // Luyện Khí (rarity 1): quái Lạc Hà
  ld("luyen_trang_dam_dan", "trang_dam_dan", 300, [
    ["long_tho", 8],
    ["nanh_soi", 6],
  ]),
  ld("luyen_bao_huyet_dan", "bao_huyet_dan", 400, [
    ["nanh_soi", 8],
    ["da_ho", 4],
  ]),
  // Trúc Cơ (rarity 2): quái Lạc Hà / Hắc Phong
  ld("luyen_loi_am_dan", "loi_am_dan", 1500, [
    ["vay_mang", 5],
    ["da_ho", 6],
  ]),
];

// Linh dược Động phủ (#3560, mục 121 B3 lát 2): bốn thảo dược TRỒNG được (nấm chi đỏ / sâm / lan băng / cúc vàng) — KHÔNG
// rơi từ quái, KHÔNG bán được (sellPrice 0, không vào ITEM_VALUE), chỉ thu từ luống Động phủ. Mỗi loại là nguyên liệu của
// MỘT công thức luyện ở Lò đan (`lao_dan`) ra đan hồi ĐÃ CÓ; phí `coin` là chỗ xả tiền, luôn >= giá bán thành phẩm nên
// luyện rồi bán KHÔNG lời (thảo dược sellPrice 0 -> coin >= sellPrice(đầu ra)). Bậc đan hồi tăng theo chất thảo dược.
const lh = (id: string, output: string, coin: number, inputs: [string, number][]): RecipeDef => ({
  ...r(id, output, inputs),
  npcId: "lao_dan",
  coin,
});
export const DONG_PHU_HERB_RECIPES: RecipeDef[] = [
  lh("luyen_dan_nam_chi_do", "hoi_huyet_dan", 20, [["nam_chi_do", 4]]),
  lh("luyen_dan_sam", "hoi_linh_dan", 20, [["sam", 4]]),
  lh("luyen_dan_lan_bang", "dai_hoi_huyet_dan", 80, [["lan_bang", 3]]),
  lh("luyen_dan_cuc_vang", "dai_hoi_linh_dan", 80, [["cuc_vang", 3]]),
];

// Phù (nghề nhỏ lát 2, #514/#817): chế ở Bàn phù (`lao_phu`, trạm talisman) ở Lạc Hà. Phù tăng sát thương chiêu cùng hệ
// (`amp_<hệ>`) hoặc giảm hồi chiêu (`cdr_phu`) trong 60 giây. Nguyên liệu là đồ quái rơi ĐÃ CÓ theo bậc phù (LK -> quái Lạc Hà,
// TC -> quái Lạc Hà / Hắc Phong, KD -> Âm Sương, NA -> Hàn Vân); phí Linh thạch là chỗ xả tiền. Tên phù theo nguồn (Vạn Kiếp Tu
// Tiên, `docs/NGHE_NHO_NGUON.md` mục 3); hiệu ứng `amp_<hệ>` / `cdr_phu` là cơ chế Tiên Giới (lát 2 chỉ có hai loại này).
// `cdr_phu` (Tốc Phong Phù) KHÔNG có phù nguồn nên là nội dung GỐC. KHÔNG vào ITEM_VALUE (đồ tự chế không bán được, test giữ).
const lp = (id: string, output: string, coin: number, inputs: [string, number][]): RecipeDef => ({
  ...r(id, output, inputs),
  npcId: "lao_phu",
  coin,
});
export const PHU_RECIPES: RecipeDef[] = [
  // Luyện Khí (rarity 1): quái Lạc Hà
  lp("che_hoa_dan", "phu_hoa_dan", 300, [
    ["long_tho", 8],
    ["nanh_soi", 6],
  ]),
  lp("che_cuonghuyet", "phu_hoa_cuonghuyet", 400, [
    ["nanh_soi", 8],
    ["da_ho", 4],
  ]),
  // Trúc Cơ (rarity 2): quái Lạc Hà / Hắc Phong
  lp("che_phicham", "phu_kim_phicham", 1500, [
    ["vay_mang", 4],
    ["da_ho", 6],
  ]),
  lp("che_toagia", "phu_kim_toagia", 1800, [
    ["vay_mang", 5],
    ["da_ho", 8],
  ]),
  lp("che_lietdiem", "phu_hoa_lieutiem", 2000, [
    ["vay_mang", 6],
    ["da_ho", 6],
  ]),
  lp("che_tocphong", "phu_tho_tocphong", 2500, [
    ["vay_mang", 6],
    ["suong_mao", 4],
  ]),
  // Kim Đan (rarity 3): quái Âm Sương Trạch
  lp("che_loino", "phu_loi_loino", 6000, [
    ["suong_mao", 6],
    ["quy_giap", 4],
    ["doc_nang", 3],
  ]),
  // Nguyên Anh (rarity 3): quái Hàn Vân Lĩnh
  lp("che_tammoi", "phu_hoa_tammoi", 15000, [
    ["han_lang_mao", 6],
    ["tuong_cot", 4],
  ]),
  lp("che_kimlan", "phu_moc_kimlan", 18000, [
    ["phong_nha_vu", 6],
    ["doc_tuoc_nang", 4],
  ]),
  // Phù đợt 2 (#2027): năm hệ còn thiếu (thủy / băng / thổ / phong / âm) ở bậc Luyện Khí -> Trúc Cơ. Nguyên liệu đồ quái rơi
  // ĐÃ CÓ theo vùng săn (LK: quái Lạc Hà; TC: quái Lạc Hà / Hắc Phong); phí Linh thạch là chỗ xả tiền, theo bậc như đợt 1.
  lp("che_thanhuyen", "phu_thuy_thanhuyen", 350, [
    ["long_tho", 6],
    ["nanh_soi", 6],
  ]),
  lp("che_huyenbang", "phu_bang_huyenbang", 450, [
    ["nanh_soi", 8],
    ["da_ho", 4],
  ]),
  lp("che_nhambich", "phu_tho_nhambich", 1600, [
    ["vay_mang", 4],
    ["da_ho", 6],
  ]),
  lp("che_thanhphong", "phu_phong_thanhphong", 1900, [
    ["vay_mang", 5],
    ["suong_mao", 4],
  ]),
  lp("che_uhon", "phu_am_uhon", 2200, [
    ["vay_mang", 6],
    ["da_ho", 6],
  ]),
  // Phù đợt 3 (#2027): ba phù bậc Kim Đan -> Nguyên Anh (rarity 3), nguyên liệu theo band bậc phù [3,4] (test ban-phu-lat2
  // "nguyên liệu HỢP cảnh giới" khoá: quái bậc 3 = Âm Sương Trạch, bậc 4 = Hàn Vân Lĩnh). Phí Linh thạch theo bậc, chỗ xả tiền.
  lp("che_thanhlien", "phu_thuy_thanhlien", 7000, [
    ["suong_mao", 6],
    ["doc_nang", 3],
  ]),
  lp("che_tuyetvuc", "phu_bang_tuyetvuc", 16000, [
    ["han_lang_mao", 6],
    ["tuong_cot", 4],
  ]),
  lp("che_doansinh", "phu_am_doansinh", 19000, [
    ["phong_nha_vu", 6],
    ["doc_tuoc_nang", 4],
  ]),
  // Phù Hồ tộc — bốn công thức THAY THẾ (#2103 lát Hồ-A3): phiên bản chế bằng nguyên liệu riêng Hồ tộc (da_ho_lam_hai /
  // mat_ho / chau_mi_ho / van_tuong_ho_dien) của bốn phù trên, CÙNG đầu ra / phí / NPC. TÁCH RIÊNG vì bốn phù này gồm TOÀN BỘ
  // phù Kim Đan của Bàn phù (che_loino / che_thanhlien): nếu bắt nguyên liệu Hồ (chỉ có ở Hồ Lâm Hải, chưa mở) thì player chưa
  // vào Hồ Lâm Hải KHÔNG chế được phù KĐ nào → chan cả bàn. Công thức GỐC giữ nguyên liệu quái thường (ai cũng có); công thức
  // *_ho là đường thay thế cho player đã có nguyên liệu Hồ (nguyên liệu Hồ thay một phần nguyên liệu thường → tổng món ít hơn).
  // UI Bàn phù vẽ mỗi công thức một thẻ, chế theo rec.id → chịu được 2 công thức cùng đầu ra (B kiểm ban-phu-lat2).
  lp("che_phicham_ho", "phu_kim_phicham", 1500, [
    ["vay_mang", 4],
    ["da_ho", 3],
    ["da_ho_lam_hai", 2], // da Hồ Lâm Hải thay một phần da_ho (Ngân Hồ / Nhị Vĩ, bậc 2, hợp band phù TC rarity2)
  ]),
  lp("che_toagia_ho", "phu_kim_toagia", 1800, [
    ["vay_mang", 5],
    ["da_ho", 5],
    ["mat_ho", 2], // mật Hồ thay một phần da_ho (Hồng Diệp Hồ / Huyễn Hồ, bậc 2-3, hợp band phù TC rarity2)
  ]),
  lp("che_loino_ho", "phu_loi_loino", 6000, [
    ["suong_mao", 5],
    ["doc_nang", 2],
    ["chau_mi_ho", 2], // châu Mị Hồ thay một phần suong_mao/doc_nang (Ngũ Vĩ / Cửu Vĩ Thiên Hồ, bậc 3, hợp band phù KĐ rarity3)
  ]),
  lp("che_thanhlien_ho", "phu_thuy_thanhlien", 7000, [
    ["suong_mao", 5],
    ["doc_nang", 2],
    ["van_tuong_ho_dien", 1], // Vân Tương Hồ Điệp thay một phần suong_mao/doc_nang (rơi chắc từ Vạn Tướng Hồ Vương, bậc 3, hợp band KĐ rarity3)
  ]),
  // Phù Xà tộc — bốn công thức THAY THẾ (#2104 lát Xà-A3), cùng khuôn Hồ-A3: phiên bản chế bằng nguyên liệu riêng Xà tộc (xa_thue / xa_dam /
  // linh_xa_chau / xa_quan_nghich_lan) của bốn phù có sẵn, CÙNG đầu ra / phí / NPC. TÁCH RIÊNG (hậu tố `_xa`) để công thức GỐC giữ nguyên liệu
  // quái thường: người chưa tới Ma Xà Hoang (nhánh phụ phía tây Âm Sương Trạch) vẫn chế được mọi phù. Nguyên liệu Xà thay một phần nguyên liệu
  // thường (tổng món không nhiều hơn công thức gốc). Quái Xà đều bậc 3 (Kim Đan) nên hợp band của phù TC (rarity 2: [2,3]) và KĐ (rarity 3: [3,4]).
  lp("che_thanhphong_xa", "phu_phong_thanhphong", 1900, [
    ["vay_mang", 5],
    ["suong_mao", 2],
    ["xa_thue", 2], // Xà Thuế thay một phần suong_mao (Thanh Lân Mãng / Miếu Xà, bậc 3, hợp band phù TC rarity2)
  ]),
  lp("che_uhon_xa", "phu_am_uhon", 2200, [
    ["vay_mang", 6],
    ["da_ho", 3],
    ["xa_dam", 2], // Xà Đảm thay một phần da_ho (Bích Lân Xà / Ma Xà Thủ, bậc 3, hợp band phù TC rarity2)
  ]),
  lp("che_loino_xa", "phu_loi_loino", 6000, [
    ["suong_mao", 5],
    ["quy_giap", 3],
    ["doc_nang", 2],
    ["xa_quan_nghich_lan", 1], // Xà Quân Nghịch Lân thay một phần nguyên liệu thường (rơi chắc từ Bách Miếu Xà Vương, bậc 3, hợp band KĐ rarity3)
  ]),
  lp("che_thanhlien_xa", "phu_thuy_thanhlien", 7000, [
    ["suong_mao", 4],
    ["doc_nang", 2],
    ["linh_xa_chau", 1], // Linh Xà Châu thay một phần suong_mao/doc_nang (Kim Lân Mãng / Huyền Lân Xà Quân, bậc 3, hợp band KĐ rarity3)
  ]),
];

// Trận pháp (nghề thứ ba, mục 121 B5, #3611): ba công thức chế BA trận bàn ở Bàn phù (`lao_phu`) — PHƯƠNG ÁN 2 (A chốt,
// tái dụng trạm phù vì trạm riêng cần NPC + hình tự vẽ chưa có). Đầu ra là ba trận bàn (`TRAN_PHAP` trong `tran-phap.ts`),
// vật phẩm TIÊU THỤ đặt vùng. Nguyên liệu là đồ quái rơi ĐÃ CÓ; phí `coin` là chỗ xả tiền. SỐ LIỆU KHỞI ĐẦU — chốt sau mô
// phỏng của D (issue #3611: CHƯA rơi / KHÔNG bán). TÁCH RIÊNG khỏi `PHU_RECIPES` để `ban-phu-lat2.test.ts` KHÔNG áp luật
// phù (band cảnh giới / effect) cho trận bàn; đầu ra tra theo bảng `TRAN_PHAP`.
export const TRAN_BAN_RECIPES: RecipeDef[] = [
  lp("che_tran_tu_linh", "tran_ban_tu_linh", 800, [
    ["long_tho", 6],
    ["nanh_soi", 6],
  ]),
  lp("che_tran_ho_tran", "tran_ban_ho_tran", 1500, [
    ["da_ho", 6],
    ["vay_mang", 4],
  ]),
  lp("che_tran_khon_tran", "tran_ban_khon_tran", 2000, [
    ["vay_mang", 6],
    ["da_ho", 6],
  ]),
];

// Bộ V Hóa Thần: ba công thức THAY THẾ bằng nguyên liệu Hổ tộc (#2439 lát Hổ-A3) ở cùng thợ Tuyết Đao Quan: CÙNG đầu ra / phí / NPC, đổi 1:1 một phần nguyên liệu sói sang nguyên liệu Hổ (cùng giá), VẪN cần
// nguyên liệu Lang Hoang. TÁCH khỏi `HOA_THAN_RECIPES` nên công thức gốc và mô hình `hoa-than-kinh-te.ts` không đổi. Nguyên liệu Hổ gom chậm hơn sói nên đây không phải đường tắt (`ho-cop-duong-tat.test.ts`).
export const HOA_THAN_COP_RECIPES: RecipeDef[] = [
  rh("ren_kiem_nanh_nguyet_cop", "kiem_nanh_nguyet", 25200, [
    ["nanh_nguyet", 9],
    ["ho_nha", 5],
    ["hon_tinh_thien_lang", 2],
  ]),
  rh("ren_bao_huyet_nguyet_cop", "bao_huyet_nguyet", 33600, [
    ["bi_lang_hoang", 12],
    ["ho_bi", 6],
    ["cot_lang_vuong", 8],
  ]),
  rh("ren_phu_hon_thien_lang_cop", "phu_hon_thien_lang", 21000, [
    ["nanh_nguyet", 10],
    ["cot_lang_vuong", 3],
    ["ho_cot", 3],
  ]),
];

// Bộ V Hóa Thần: ba công thức THAY THẾ bằng nguyên liệu Viên tộc (#2472 lát Viên-A3), cùng khuôn `*_cop`: cùng đầu ra / phí / NPC, đổi 1:1 một phần nguyên liệu sói sang nguyên liệu Viên (cùng giá), vẫn cần
// nguyên liệu Lang Hoang. Không phải đường tắt: `ho-cop-duong-tat.test.ts` canh thời gian gom.
export const HOA_THAN_VIEN_RECIPES: RecipeDef[] = [
  rh("ren_kiem_nanh_nguyet_vien", "kiem_nanh_nguyet", 25200, [
    ["nanh_nguyet", 9],
    ["vien_tam_huyet", 5],
    ["hon_tinh_thien_lang", 2],
  ]),
  rh("ren_bao_huyet_nguyet_vien", "bao_huyet_nguyet", 33600, [
    ["bi_lang_hoang", 12],
    ["vien_mao", 6],
    ["cot_lang_vuong", 8],
  ]),
  rh("ren_phu_hon_thien_lang_vien", "phu_hon_thien_lang", 21000, [
    ["nanh_nguyet", 10],
    ["cot_lang_vuong", 3],
    ["xuyen_bich_giac", 3],
  ]),
];

export const RECIPES: RecipeDef[] = [
  r("ren_lang_nha_kiem", "lang_nha_kiem", [
    ["nanh_soi", 8],
    ["long_tho", 4],
  ]),
  r("ren_tho_nhung_bao", "tho_nhung_bao", [["long_tho", 12]]),
  r("ren_lang_nha_phu", "lang_nha_phu", [
    ["nanh_soi", 6],
    ["long_tho", 6],
  ]),
  r("ren_hac_ho_kiem", "hac_ho_kiem", [
    ["da_ho", 4],
    ["nanh_soi", 10],
  ]),
  r("ren_hac_ho_bao", "hac_ho_bao", [
    ["da_ho", 6],
    ["long_tho", 10],
  ]),
  r("ren_ho_hon_phu", "ho_hon_phu", [
    ["da_ho", 3],
    ["nanh_soi", 8],
  ]),
  r("ren_xich_mang_kiem", "xich_mang_kiem", [
    ["vay_mang", 3],
    ["da_ho", 8],
  ]),
  r("ren_xich_lan_bao", "xich_lan_bao", [
    ["vay_mang", 4],
    ["da_ho", 6],
  ]),
  r("ren_mang_dam_phu", "mang_dam_phu", [
    ["vay_mang", 2],
    ["da_ho", 4],
  ]),
  ...DAO_HO_RECIPES,
  ...TRUC_CO_HEAL_RECIPES,
  ...BAOPHAT_RECIPES,
  ...DONG_PHU_HERB_RECIPES,
  ...KIM_DAN_RECIPES,
  ...OWNER_GEAR_RECIPES,
  ...NGUYEN_ANH_RECIPES,
  ...HOA_THAN_RECIPES,
  ...UY_VAN_RECIPES,
  ...LUYEN_HU_RECIPES,
  ...HOP_THE_RECIPES,
  ...DAI_THUA_RECIPES,
  ...DO_KIEP_RECIPES,
  ...PHU_RECIPES,
  ...TRAN_BAN_RECIPES,
  ...HOA_THAN_COP_RECIPES,
  ...HOA_THAN_VIEN_RECIPES,
  ...NGUYEN_ANH_HUNG_RECIPES,
];

export const RECIPE_BY_ID: Record<string, RecipeDef> = Object.fromEntries(
  RECIPES.map((x) => [x.id, x]),
);

// ---------- Tin nhắn client -> server ----------

/** Mặc món ở ô túi `slot`. Món đang mặc ở cùng ô trang bị (nếu có) về lại đúng ô túi đó. */
export interface EquipMsg {
  slot: number;
}
/** Tháo món ở ô trang bị về túi (bị từ chối nếu túi đầy) */
export interface UnequipMsg {
  slot: EquipSlot;
}
/** Rèn theo công thức (phải đứng trong NPC_RANGE của npcId của công thức) */
export interface CraftMsg {
  recipeId: string;
}
