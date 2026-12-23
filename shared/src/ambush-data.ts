// Dữ liệu GẶP CHẶN ĐƯỜNG (QUYET_DINH_M3 mục 52, docs/THIET_KE_CHAN_DUONG.md mục 8, issue CD1 #1061): khung + luật kiểm. Nội dung do E / G nhập (CD4 #1064, CD5 #1065), số cân bằng
// do D chốt (CD6 #1066). Tệp này KHÔNG chứa nội dung thật (hai mảng rỗng) để D / E / G thêm vào mà không xung đột với hợp đồng.
//
// Nguyên tắc nội dung (AGENTS.md "Asset" nguồn 3): văn mẫu lấy NGUYÊN VĂN từ Vạn Kiếp Tu Tiên (`~/TT/van-kiep-tu-tien-clone`, `content-ClG6Ha-i.json`, KHÔNG `content-zh-*.json`),
// chỉ đoạn tình huống mở đầu; các biến của nguồn thay bằng địa danh / đối tượng của Tiên Giới; không chữ Hán; không nhân vật / tông phái / quốc gia của nguồn.
// Mỗi cảnh một dòng ở `docs/NGUON_NOI_DUNG.md` mục 3 (+ `CREDITS.md` nếu cần) và trường `source` ở đây ghi đường dẫn mục nguồn.
import { MONSTER_BY_ID } from "./game";
import { MAPS } from "./map";
import { realmOfStep } from "./realms";
import { bossDefOf } from "./bosses";
import {
  AMBUSH_FOE_COUNT_MAX,
  AMBUSH_FOE_LEVEL_CAP,
  AMBUSH_TIERS,
  isAmbushTier,
  type AmbushTier,
} from "./ambush";

/** Biến văn mẫu CHO PHÉP (server điền lúc dựng hộp thoại): `{dia_danh}` = tên vùng hoang của bản đồ, `{ke_dich}` = tên kẻ chặn đường. Biến khác là lỗi dữ liệu. */
export const AMBUSH_SCENE_VARS = ["dia_danh", "ke_dich"] as const;
export type AmbushSceneVar = (typeof AMBUSH_SCENE_VARS)[number];

/** Một cảnh chặn đường (văn mẫu). */
export interface AmbushScene {
  /** id ổn định: chữ thường, số, gạch dưới. */
  id: string;
  /** Đoạn tình huống, có thể chứa `{dia_danh}` / `{ke_dich}`. */
  text: string;
  /** Bản đồ (id trong `MAPS`) cảnh này hợp. */
  mapIds: readonly string[];
  /** Mức kẻ địch cảnh này hợp. */
  tiers: readonly AmbushTier[];
  /** Đường dẫn mục nguồn (vd `hoang_da/rung_ram.yaml#ev.hd_rung_cay_thanh_tinh`), để đối chiếu `NGUON_NOI_DUNG.md`. */
  source: string;
}

/** Một bầy kẻ chặn đường. */
export interface AmbushFoeGroup {
  id: string;
  /** Tên hiện ở hộp thoại (vd "Đạo Tặc Đầu Lĩnh"). */
  name: string;
  mapId: string;
  /** Khoảng bậc cảnh giới người chơi (thang `realms.ts`, gồm cả hai đầu) mà bầy này xuất hiện. */
  minStep: number;
  maxStep: number;
  tier: AmbushTier;
  /** Loài + số lượng; tổng số con <= `AMBUSH_FOE_COUNT_MAX`. Mức `leader`: con ĐẦU là kẻ cầm đầu (đúng 1 con, có `BossDef`). */
  foes: readonly { kind: string; count: number }[];
}

/**
 * Văn mẫu thật (CD4 #1064 — E nhập; CD5 #1065 — G nhập bản đồ còn lại). Nguồn: `~/TT/van-kiep-tu-tien-clone`
 * (`site/assets/content-ClG6Ha-i.json`, bản vi), chỉ `text` mở đầu của mục có hiệu ứng `combat`; biến nguồn thay bằng
 * `{dia_danh}` (wildName bản đồ) / nội dung Tiên Giới; không chữ Hán; mỗi cảnh một dòng ở `docs/NGUON_NOI_DUNG.md` mục 3.
 * `tiers` = mức khó cảnh này hợp (normal/elite/leader); kẻ địch thật do `AMBUSH_FOES` định (CD5).
 */
export const AMBUSH_SCENES: readonly AmbushScene[] = [
  // === LẠC HÀ (Vân Mộng Sơn): rừng, sông, núi thấp — Luyện Khí / Trúc Cơ ===
  {
    id: "lac_ha_thuy_tac_chan_song",
    text: 'Lau sậy ven sông Vân Mộng che một chiếc thuyền mui đen, mũi thuyền buộc dây thừng có móc sắt. Gã đầu lĩnh thủy tặc đứng mũi, ném túi bạc lên xuống trong tay: "Hàng để lại, người qua sông thì xuống nước."',
    mapIds: ["lac_ha"],
    tiers: ["normal"],
    source: "/content/encounters/treo_thuong/bat_cuop.yaml#ev.tt_bat_cuop_thuy_tac",
  },
  {
    id: "lac_ha_son_tac_chan_dao",
    text: 'Một sợi thừng gai chăng ngang lối đèo, chùm chuông đồng treo giữa kêu leng keng. Tên sơn tặc ngồi trên tảng đá chặn đầu, rìu gác vai: "Mãi lộ năm mươi linh thạch. Không có thì để lại thứ gì nặng tay."',
    mapIds: ["lac_ha"],
    tiers: ["normal"],
    source: "/content/encounters/ke_dich_nguoi.yaml#ev.kdn_son_tac_chan_deo",
  },
  {
    id: "lac_ha_bay_soi_phai_ai",
    text: "Cách ải nửa ngày đường, khắp sườn Vân Mộng vương xác ngựa trạm, dấu chân sói chồng lên nhau. Sói đầu ngẩng lên tru dài, hai con Hôi Lang vòng ra sau lưng ngươi.",
    mapIds: ["lac_ha"],
    tiers: ["normal"],
    source: "/content/encounters/treo_thuong/tru_yeu.yaml#ev.tt_tru_yeu_lang_bay",
  },
  {
    id: "lac_ha_yeu_chan_deo",
    text: "Lối đèo Vân Mộng rải đầy xương la ngựa, xe hàng đổ nghiêng còn nguyên bao gạo. Con yêu nằm trên mỏm đá chắn giữa đèo, đuôi quét qua quét lại, mắt sáng rọi xuống lối đi.",
    mapIds: ["lac_ha"],
    tiers: ["normal"],
    source: "/content/encounters/treo_thuong/tru_yeu.yaml#ev.tt_tru_yeu_deo_nui",
  },
  {
    id: "lac_ha_rung_thuoc_co_yeu",
    text: 'Gùi thuốc treo trên cành, dây đeo đứt một bên. Người hái thuốc nấp trên cây gọi khẽ: "Nó còn quanh đây, ta nghe tiếng nó thở." Dưới gốc, đất bị cào lên từng rãnh sâu.',
    mapIds: ["lac_ha"],
    tiers: ["normal"],
    source: "/content/encounters/treo_thuong/tru_yeu.yaml#ev.tt_tru_yeu_hai_thuoc",
  },
  {
    id: "lac_ha_huyen_quy_giu_bai",
    text: "Khu đá giữa rừng Vân Mộng hiện ra trong sương, không một ngọn cỏ. Trên bãi, một con rùa đá mai to bằng sân đình nằm chắn lối, đuôi quấn quanh tảng đá, mắt khép hờ.",
    mapIds: ["lac_ha"],
    tiers: ["elite"],
    source: "/content/encounters/than_thu.yaml#ev.than_thu_vu_huyen_quy",
  },
  {
    id: "lac_ha_xa_yeu_doi_le",
    text: "Miếu hoang giữa rừng Vân Mộng để mâm lễ còn tươi: gà luộc, rượu nếp, một đôi giày trẻ con. Dưới tượng thần, vảy yêu lấp lánh, đuôi rắn từ từ quấn lấy lối ra.",
    mapIds: ["lac_ha"],
    tiers: ["elite"],
    source: "/content/encounters/treo_thuong/tru_yeu.yaml#ev.tt_tru_yeu_xa_mieu",
  },
  {
    id: "lac_ha_ta_vat_rung_ua",
    text: "Giữa trưa mà rừng Vân Mộng lạnh như đêm đông, chim chóc bỏ đi hết. Từ bụi cỏ úa vang lên tiếng khóc, khi gần khi xa. Tà vật hiện ra khi ngươi bước thêm một bước.",
    mapIds: ["lac_ha"],
    tiers: ["elite"],
    source: "/content/encounters/treo_thuong/ta_dao.yaml#ev.tt_ta_vat",
  },
  {
    id: "lac_ha_ma_tu_luyen_vac",
    text: "Ở rìa rừng Vân Mộng, bảy cái vạc đá xếp thành vòng, nước trong vạc đỏ sẫm và vẫn còn ấm. Ma tu ngồi giữa vòng, mỗi hơi thở lại kéo một sợi máu từ vạc vào mũi.",
    mapIds: ["lac_ha"],
    tiers: ["elite"],
    source: "/content/encounters/treo_thuong/ta_dao.yaml#ev.tt_ma_tu",
  },
  {
    id: "lac_ha_thanh_xa_lac_dan",
    text: "Vân Mộng Sơn chiều nặng bóng, một con Thanh Xà rút lui về rừng sâu, sườn còn cắm nửa mũi tên của lính canh. Bị thương nên càng dữ, nó chắn ngay lối ngươi đi, vảy xanh lấp lánh, đuôi quật vỡ đá, gầm trầm không chịu tránh.",
    mapIds: ["lac_ha"],
    tiers: ["leader"],
    source: "/content/encounters/bien_co/the_cuc.yaml#ev.bc_tt_thu_lac_dan",
  },
  // === HẮC PHONG (Hắc Phong Cốc): hẻm núi, ải băng, bãi tha ma — Trúc Cơ / Kim Đan ===
  {
    id: "hac_phong_ai_bang_thu_phi",
    text: 'Tường băng chắn ngang đèo Hắc Phong, trên tường cắm giáo thay cờ. Tên thủ ải chìa tay: "Qua ải nộp hai mươi linh thạch. Không có thì ở lại giữ tường một đêm, đêm nay bầy sói tới."',
    mapIds: ["hac_phong"],
    tiers: ["normal"],
    source: "/content/encounters/hoang_da/hoang_nguyen.yaml#ev.hd_bang_ai_bang_thu_phi",
  },
  {
    id: "hac_phong_luu_khau_chan_ai",
    text: 'Toán lưu khấu đóng trại ngoài bãi tha ma giữa Hắc Phong Cốc, đòi ba xe hàng trước khi cho qua. Gã đầu lĩnh run tay rót trà: "Nộp rồi thì cả đoàn chết đói trên đường về."',
    mapIds: ["hac_phong"],
    tiers: ["normal"],
    source: "/content/encounters/ke_dich_nguoi.yaml#ev.kdn_luu_khau_vao_lang",
  },
  {
    id: "hac_phong_bang_truy_na",
    text: "Bảng truy nã ở cổng Hắc Phong vẽ một gương mặt giống ngươi bảy phần, dưới ghi tên kẻ bị truy nã. Chưa đi hết dốc, thợ săn đã chặn trước mặt, câu liêm sắt kéo lê trên đá.",
    mapIds: ["hac_phong"],
    tiers: ["normal"],
    source: "/content/encounters/ke_dich_nguoi.yaml#ev.kdn_bang_truy_na",
  },
  {
    id: "hac_phong_trai_chu_son_trai",
    text: 'Sơn trại trên mỏm đá Hắc Phong Cốc, cổng gỗ treo một hàng sọ trâu. Trại chủ ngồi trên ghế bọc da hổ, cười khẩy khi thấy ngươi đi một mình: "Đường này qua lại phải nộp mạng, hoặc nộp tiền."',
    mapIds: ["hac_phong"],
    tiers: ["elite"],
    source: "/content/encounters/treo_thuong/truy_na.yaml#ev.tt_truy_na_trai_chu",
  },
  {
    id: "hac_phong_giao_canh_mo",
    text: "Giữa vùng nước đen dưới đáy Hắc Phong Cốc, một con giao thủ mộ trồi lên chắn đường. Nó nói tiếng người, giọng cũ như đá: dưới này là mộ, kẻ sống không được qua.",
    mapIds: ["hac_phong"],
    tiers: ["elite"],
    source: "/content/encounters/than_thu.yaml#ev.than_thu_long_giao_canh",
  },
  {
    id: "hac_phong_ma_tu_huyet_tri",
    text: 'Ma tu của một tông phái tà ác giải một xe lồng chật người phàm đi tế huyết trì. Thấy ma khí trên người ngươi, hắn cười, mở cửa lồng: "Đồng đạo cứ chọn một đứa, coi như quà gặp mặt."',
    mapIds: ["hac_phong"],
    tiers: ["elite"],
    source: "/content/encounters/ta_tu.yaml#ev.ta_tu_long_tu",
  },
  {
    id: "hac_phong_thi_tu_dao_mo",
    text: "Bãi mộ lính tuần biên ở Hắc Phong Cốc bị bới tung, bia đá đổ rạp. Thi tu rung chuông đồng, hai cái xác mặc giáp đứng dậy đi theo hắn, tay cầm binh khí rỉ sét.",
    mapIds: ["hac_phong"],
    tiers: ["elite"],
    source: "/content/encounters/treo_thuong/ta_dao.yaml#ev.tt_thi_tu_dao_mo",
  },
  {
    id: "hac_phong_yeu_thu_lang_thang",
    text: "Tiếng gầm vang lên giữa Hắc Phong Cốc. Một con yêu thú lao ra từ lau sậy, mắt đỏ ngầu, hơi thở bốc khói giữa không trung.",
    mapIds: ["hac_phong"],
    tiers: ["elite"],
    source: "/content/encounters/giao_chien.yaml#ev.yeu_thu_lang_thang",
  },
  {
    id: "hac_phong_yeu_vuong_xuan_ba",
    text: "Cả Hắc Phong Cốc không còn một con thú nhỏ: chúng đã bị ăn, hoặc đã chạy. Yêu vương nằm trên đỉnh gò, quanh nó chất túi trữ vật rách của những tu sĩ tới trước ngươi.",
    mapIds: ["hac_phong"],
    tiers: ["leader"],
    source: "/content/encounters/treo_thuong/truy_na.yaml#ev.tt_truy_na_yeu_vuong",
  },
  // === ÂM SƯƠNG (Âm Sương Trạch): đầm lầy, sương tanh, hồ nước lạnh, âm khí — Kim Đan / Nguyên Anh ===
  {
    id: "am_suong_xa_quat_dam_lay",
    text: "Đầm lầy Âm Sương Trạch sủi bọt, mùi tanh nồng tới nhức đầu. Dưới gốc cây đổ có một lỗ hang trơn nhẫy vảy rắn lột, sâu không thấy đáy. Con đại xà đen cuộn trong đó mở mắt, đuôi quật nước tanh vào mặt ngươi.",
    mapIds: ["am_suong"],
    tiers: ["normal"],
    source: "/content/encounters/hang.yaml#ev.hang_xa_quat",
  },
  {
    id: "am_suong_gioi_am_o_vach",
    text: "Đêm nào vách cuối Âm Sương Trạch cũng có tiếng gõ ba tiếng, đều như tay người. Sáng ra, rêu quanh khe đá đóng một lớp sương trắng, sờ vào lạnh buốt. Đêm nay, bàn tay từ trong khe đã thò ra ngoài.",
    mapIds: ["am_suong"],
    tiers: ["normal"],
    source: "/content/encounters/noi_chon.yaml#ev.dp_am_khi_vach_sau",
  },
  {
    id: "am_suong_suong_tanh_tren_ho",
    text: "Sương trên mặt hồ Âm Sương Trạch dày lên, tanh mùi bùn. Nước dưới chân ngươi rút đi một khoảng rồi dâng ngược: con thủy quái đang bò lên bờ, thẳng về phía ngươi.",
    mapIds: ["am_suong"],
    tiers: ["normal"],
    source: "/content/encounters/bien_co/be_quan.yaml#ev.bq_ho_suong_tanh",
  },
  {
    id: "am_suong_van_thi_giu_dam",
    text: "Yêu thú ở Âm Sương Trạch đã chết từ lâu mà vẫn đi lại. Hang ổ của chúng bốc mùi xác, cửa hang phủ một lớp sương xám không bay. Từng bước chân nặng nề dẫm lên xương cốt, hướng thẳng về phía linh khí đang tới.",
    mapIds: ["am_suong"],
    tiers: ["elite"],
    source: "/content/encounters/hang.yaml#ev.van_thi_quat",
  },
  {
    id: "am_suong_am_khi_phai_ac",
    text: "Trời chưa tối mà Âm Sương Trạch đã lạnh buốt. Giữa đống xương cốt người xưa, một bóng tà vật lững thững đi lại, như vẫn canh giữ chốn này. Nó quay đầu, hốc mắt tối om nhìn thẳng vào người ngươi.",
    mapIds: ["am_suong"],
    tiers: ["elite"],
    source: "/content/encounters/noi_chon.yaml#ev.phe_tich_am_khi",
  },
  {
    id: "am_suong_ban_tay_duoi_ho",
    text: "Nửa đêm có tiếng khóc rấm rứt dưới mặt hồ Âm Sương Trạch. Một bàn tay trắng bệch nắm lấy cổ chân ngươi, lạnh như đá: vong hồn bị linh khí hút tới, muốn kéo người sống xuống làm bạn.",
    mapIds: ["am_suong"],
    tiers: ["elite"],
    source: "/content/encounters/bien_co/be_quan.yaml#ev.bq_ho_thuy_quy",
  },
  {
    id: "am_suong_xac_nguoi_trong_bang",
    text: "Tảng băng sau lưng ngươi nứt một tiếng. Bên trong có người chết cóng từ thuở nào, mắt vẫn mở. Linh khí ngươi tỏa ra đã đánh thức nó: xác ướp đang cựa mình phá băng, tay với về phía ngươi.",
    mapIds: ["am_suong"],
    tiers: ["elite"],
    source: "/content/encounters/bien_co/be_quan.yaml#ev.bq_bang_xac_trong_bang",
  },
  {
    id: "am_suong_ho_giao_co_giu",
    text: "Quanh hồ Âm Sương Trạch cắm sáu lá cờ đen, nước lạnh dần từ đáy lên. Một toán thợ săn chờ giao long dưới hồ thức dậy để giết lấy gân, thiếu một người giữ mắt trận. Thấy ngươi, gã đầu lĩnh mỉm cười: vào giúp rồi đừng muốn ra.",
    mapIds: ["am_suong"],
    tiers: ["leader"],
    source: "/content/encounters/hoang_da/ho_nuoc.yaml#ev.hd_ho_giao_thuc_day",
  },
  {
    id: "am_suong_sao_huyet_yeu_vuong",
    text: "Tận cùng Âm Sương Trạch là hang ổ của yêu vương. Miệng hang đen ngòm, xương trắng rải tới tận lối xuống. Nó nằm giữa đống hài cốt, vảy sẫm ánh hàn quang, chờ kẻ dám bước vào đòi lại lãnh địa.",
    mapIds: ["am_suong"],
    tiers: ["leader"],
    source: "/content/encounters/noi_chon.yaml#ev.diet_sao_huyet",
  },
  // === HÀN VÂN (Hàn Vân Lĩnh): băng nguyên, bão tuyết, khe núi, đại yêu — Kim Đan / Nguyên Anh ===
  {
    id: "han_van_bao_tuyet_tim_hoi",
    text: "Giữa băng nguyên Hàn Vân Lĩnh, ngươi vận công nóng như đống lửa. Tuyết quanh tan thành vũng, và một con bạch hổ tuyết lần theo hơi ấm ấy tới, lông trắng lẫn vào bão tuyết, vuốt đã giương.",
    mapIds: ["han_van"],
    tiers: ["normal"],
    source: "/content/encounters/bien_co/be_quan.yaml#ev.bq_bang_tim_hoi_am",
  },
  {
    id: "han_van_hang_tru_bao_tuyet",
    text: "Bão tuyết trên Hàn Vân Lĩnh nổi, trắng xóa không thấy đường. Ngươi chui vào một hang đá thì đụng phải lớp lông ấm: một con thú ngủ đông vừa mở mắt, hơi thở lạnh phả vào mặt.",
    mapIds: ["han_van"],
    tiers: ["normal"],
    source: "/content/encounters/bien_co/duong.yaml#ev.dc_hang_tru_bao_tuyet",
  },
  {
    id: "han_van_thu_giu_bao",
    text: "Đêm qua sấm khô không mưa, sáng ra vách đá trên Hàn Vân Lĩnh nứt toác, hơi lạnh buốt tràn ra. Trong khe là một ổ thú: con quái nằm cuộn quanh món bảo vật, lông dựng như kim, sẵn sàng lao tới.",
    mapIds: ["han_van"],
    tiers: ["normal"],
    source: "/content/encounters/bien_co/di_tuong.yaml#ev.bc_dt_o_thu_giu_bao",
  },
  {
    id: "han_van_thu_pha_linh_dien",
    text: "Luống linh điền sau vách Hàn Vân Lĩnh bị cày lật, rễ cây vương khắp lối. Dưới gốc cây đang chín, một con thú dữ gặm dở, mõm dính đầy đất, ngẩng lên nhìn ngươi bằng đôi mắt đỏ.",
    mapIds: ["han_van"],
    tiers: ["normal"],
    source: "/content/encounters/noi_chon.yaml#ev.dp_thu_pha_linh_dien",
  },
  {
    id: "han_van_khe_nui_hu_goi_bay",
    text: "Tuyết trên Hàn Vân Lĩnh giẫm nát thành đường mòn, dẫn vào một khe núi. Gió thổi ra từ trong khe mang theo mùi thịt đông và tiếng hú gọi bầy. Bầy sói trắng lần lượt bước ra từ sau tảng băng.",
    mapIds: ["han_van"],
    tiers: ["elite"],
    source: "/content/encounters/hang.yaml#ev.hang_lang_oa",
  },
  {
    id: "han_van_hang_co_chu",
    text: "Cái hang ngươi ghé vào trú chân trên Hàn Vân Lĩnh khô ráo, kín gió, sâu trong có ổ xương. Chưa kịp yên chỗ, chủ của nó đã về: một con cự thú chắn kín cửa hang, gầm vang vách đá, hơi thở đóng băng không khí.",
    mapIds: ["han_van"],
    tiers: ["elite"],
    source: "/content/encounters/bien_co/be_quan.yaml#ev.bq_son_chu_hang",
  },
  {
    id: "han_van_bay_yeu_vien_dan",
    text: "Ngươi dừng chân giữa Hàn Vân Lĩnh thì quanh người đã kín mắt xanh mắt đỏ. Bầy yêu nhỏ bị linh khí kéo tới, còn con đầu đàn đứng sau cùng, chờ chúng cắn trước khi nó ra tay.",
    mapIds: ["han_van"],
    tiers: ["elite"],
    source: "/content/encounters/bien_co/be_quan.yaml#ev.bq_yv_bay_nho",
  },
  {
    id: "han_van_dai_yeu_thuc_giac",
    text: "Vách núi Hàn Vân Lĩnh thở, mỗi nhịp dài bằng mười lần ngươi hít vào. Khe đá hé ra, trong bóng tối hiện một con mắt. Đại yêu nằm sau vách bao năm không ai biết vừa thức, đang tự hỏi ngươi là gì.",
    mapIds: ["han_van"],
    tiers: ["leader"],
    source: "/content/encounters/hoang_da/son_mach.yaml#ev.hd_son_dai_yeu_thuc_giac",
  },
  {
    id: "han_van_lanh_tho_co_chu",
    text: "Quanh Hàn Vân Lĩnh không một tiếng chim, thú nhỏ cũng tuyệt tích. Dấu vết của một con rất lớn in khắp nơi, mùi tanh còn mới: nơi này có chủ. Xương thú chất thành đống trước cửa động tối om, hơi thở nặng nề phả ra từ trong đó.",
    mapIds: ["han_van"],
    tiers: ["leader"],
    source: "/content/encounters/hoang_da/chu_o.yaml#ev.chu_o_lanh_tho",
  },
  // === LANG HOANG (thảo nguyên sói, Tuyết Đao Quan): Hóa Thần (A nhập thay D / E / G đang tắt, #1466 / #1459) ===
  {
    id: "lang_hoang_huyet_nguyet_do",
    text: "Trăng đỏ lên đỉnh Lang Hoang thì một con sói đứng trên mỏm đá trước mặt ngươi, vệt trăng trên trán đỏ như vết dao. Lang tộc gọi nó là Huyết Nguyệt Lang, chỉ ra khi trăng đỏ. Nó đã đánh hơi thấy ngươi.",
    mapIds: ["lang_hoang"],
    tiers: ["normal"],
    source: "/content/encounters/bien_co/the_cuc.yaml#ev.bc_hn_huyet_nguyet_lang",
  },
  {
    id: "lang_hoang_soi_vay_dem",
    text: "Nửa đêm, quanh ngươi trên Lang Hoang sáng lên hai chục đốm mắt xanh. Bầy sói đã khép vòng. Trên mỏm đá, một con sói đầu đàn to gấp đôi đồng loại, chờ ngươi động trước.",
    mapIds: ["lang_hoang"],
    tiers: ["elite"],
    source: "/content/encounters/bien_co/hoang_da.yaml#ev.bc_hd_soi_vay",
  },
  {
    id: "lang_hoang_lanh_tho_co_chu",
    text: "Quanh Lang Hoang không một tiếng chim, thú nhỏ cũng tuyệt tích. Dấu vết của một con rất lớn in khắp nơi, mùi tanh còn mới: nơi này có chủ. Đá vụn vương máu khô, xương thú chất thành đống trước một cửa động tối om, hơi thở nặng nề phả ra từ trong đó.",
    mapIds: ["lang_hoang"],
    tiers: ["leader"],
    source: "/content/encounters/hoang_da/chu_o.yaml#ev.chu_o_lanh_tho",
  },
  // === UY VÂN KINH (huyết trận, ma vật): Hóa Thần ===
  {
    id: "uy_van_xac_chet_day",
    text: "Ngươi đi ngang một nhà có đám tang. Nửa đêm, ván quan tài bật nắp, rồi một người đàn bà thét thất thanh. Cái xác hôm qua đã đứng giữa sân, móng tay dài ra, mắt trắng dã, đang quay về phía ngươi.",
    mapIds: ["uy_van"],
    tiers: ["normal"],
    source: "/content/encounters/bien_co/thanh_tran.yaml#ev.bc_xac_chet_day",
  },
  {
    id: "uy_van_huyet_te_tran_do",
    text: 'Mây quanh ngươi bỗng nhuộm đỏ, bốn phía dựng lên tường sáng như máu loãng. Giữa trận, một ma tu cười khàn: "Ba năm chờ được một vật tế có linh căn."',
    mapIds: ["uy_van"],
    tiers: ["elite"],
    source: "/content/encounters/bien_co/duong.yaml#ev.dc_huyet_te_tran",
  },
  {
    id: "uy_van_co_mau_chu_nhan",
    text: "Ma khí cuồn cuộn quanh Uy Vân Kinh. Một ma tu đang luyện huyết đan, xung quanh la liệt xác thú. Lá cờ máu cắm cạnh lò thêu tên chủ nhân: {ke_dich}.",
    mapIds: ["uy_van"],
    tiers: ["leader"],
    source: "/content/encounters/chung.yaml#ev.ma_tu_ra_tay",
  },
  // === TRIỀU KHƯ (bến sông chìm, thuyền ma, giao): Luyện Hư (A nhập thay D / E / G, #1663 lát chặn đường; `docs/KICH_BAN_CHUONG_7_8.md` mục 5). Hai cảnh phủ ba mức: cảnh thứ hai dùng chung cho tinh anh và cầm đầu. ===
  {
    id: "trieu_khu_thuyen_ma_cap_ben",
    text: "Đêm sương, một con thuyền buồm đen cập bãi Triều Khư, không nghe tiếng mái chèo, đèn trên cột cháy xanh. Một bóng người áo còn nhỏ nước đứng ở mũi thuyền, vẫy ngươi lên: thuyền sắp nhổ neo về cố hương. Mặt hắn chỉ còn hai hốc mắt đầy nước.",
    mapIds: ["trieu_khu"],
    tiers: ["normal"],
    source: "/content/encounters/hoang_da/hai_dao.yaml#ev.hd_dao_thuyen_ma",
  },
  {
    id: "trieu_khu_giu_nguoi_doi_chuoc",
    text: "Trên bãi đá nhỏ ở Triều Khư, kẻ canh bến trói một thương nhân vào cột buồm gãy, đòi thương hội mang tiền chuộc tới trước khi triều lên. Triều mà lên, nước ngập tới cổ. Ngươi vừa đi ngang thì bọn chúng quay lại, tay đã đặt lên chuôi đao.",
    mapIds: ["trieu_khu"],
    tiers: ["elite", "leader"],
    source: "/content/encounters/hoang_da/hai_dao.yaml#ev.hd_dao_hai_tac_giu_nguoi",
  },
  // === U HỒN ĐIỆN (sa mạc Hạt tộc, trạm Vọng Quan): Hợp Thể ===
  {
    id: "u_hon_dien_nguoi_dao_mo_bi_truy",
    text: 'Giữa đồi cát ở U Hồn Điện có cái hố sập mới toanh, một người thò nửa thân lên, cát lấp tới ngực, tay nắm chặt mảnh da dê vẽ đường nét chi chít. Hắn xưng nghề đào mộ: "Kéo ta lên, mảnh này chia đôi, ta thề." Cát quanh hố bỗng rung lên: thứ gì đó đã đánh hơi thấy cả hai người.',
    mapIds: ["u_hon_dien"],
    tiers: ["normal"],
    source: "/content/encounters/hoang_da/hoang_mac.yaml#ev.hd_mac_nguoi_dao_mo",
  },
  {
    id: "u_hon_dien_phan_do_cho_chet",
    text: 'Bên cột đá giữa cát ở U Hồn Điện, một kẻ tóc bết máu ngồi chờ, phản đồ bị tông môn treo thưởng khắp nơi. Hắn chìa cổ ra: "Đằng nào cũng chết. Để người lạ lĩnh thưởng còn hơn để sư huynh ta lĩnh." Ngươi chưa kịp đáp thì hắn cười: "Khoan. Nghĩ lại thì chết một mình buồn quá."',
    mapIds: ["u_hon_dien"],
    tiers: ["elite", "leader"],
    source: "/content/encounters/hoang_da/hoang_mac.yaml#ev.hd_mac_phan_do_cho_chet",
  },
  // === KIẾM TRẠCH (chiến trường kiếm gãy, khôi lỗi và âm binh): Đại Thừa (A nhập thay D / E / G, #1703 lát 9-E) ===
  {
    id: "kiem_trach_cam_che_vong_cot",
    text: "Giữa bãi kiếm gãy ở Kiếm Trạch có một vòng cột đá, khoảng không giữa các cột gợn như mặt nước: cấm chế cổ của chiến trường vẫn còn sống. Ngay cửa vòng, một người đồng rêu kín vai chìa bàn tay ra, như đòi lệnh bài. Ngươi chưa kịp đáp thì gió lùa qua rừng kiếm cắm trong đất, từng thanh rung lên, và những bóng lính xám dưới chân cột bắt đầu đứng dậy.",
    mapIds: ["kiem_trach"],
    tiers: ["normal", "elite"],
    source: "/content/encounters/hoang_da/khoi_loi.yaml#ev.khoi_loi_cam_che_co",
  },
  {
    id: "kiem_trach_khe_nut_duoi_troi",
    text: "Giữa trời quang trên Kiếm Trạch nứt một khe dài như vết dao, rỉ xuống thứ linh khí lạnh và trong, đậm gấp mười linh mạch. Một kẻ áo đen đã bày trận chiếm chỗ ngay dưới khe, thấy ngươi bước tới liền đặt tay lên chuôi kiếm.",
    mapIds: ["kiem_trach"],
    tiers: ["leader"],
    source: "/content/encounters/hoang_da/cam_dia.yaml#ev.hd_cd_khe_nut_troi",
  },
  // === THIÊN MÔN HẠ (dưới chân cửa trời, tàn ảnh và xích phong ấn): Độ Kiếp (A nhập thay D / E / G, #1703 lát 10-F) ===
  {
    id: "thien_mon_ha_dem_nam_bi_vay",
    text: "Dưới bậc thang Vọng Thiên Đài ở Thiên Môn Hạ, một lão nhân gầy nhặt từng hạt sỏi bỏ vào bát gỗ, miệng lẩm nhẩm đếm năm. Lão bảo đã đếm bốn trăm năm, đếm hết bậc thang này sẽ biết phong ấn Thiên Môn còn giữ được mấy năm. Ngươi chưa kịp hỏi thì những cái bóng xám trườn lên từ sương băng, vây quanh lão rồi vây luôn cả ngươi.",
    mapIds: ["thien_mon_ha"],
    tiers: ["normal", "elite"],
    source: "/content/encounters/hoang_da/hoang_mac.yaml#ev.hd_mac_nguoi_dem_cat",
  },
  {
    id: "thien_mon_ha_giao_bi_xich",
    text: 'Dưới chân cửa trời ở Thiên Môn Hạ, dây xích phong ấn buông xuống băng trắng, và một bóng giao khổng lồ nằm quấn trong đó, mỗi lần xích động, vảy nó rụng thành những hạt băng lam. Một kẻ áo xám đứng canh bên xích, cười: "Xích này giữ nó, hay giữ cả ngươi?" Ngươi chưa kịp đáp thì mắt con giao mở ra, và dây xích trên người nó lần lượt tuột khỏi các mắt khoá.',
    mapIds: ["thien_mon_ha"],
    tiers: ["leader"],
    source: "/content/encounters/hoang_da/ho_nuoc.yaml#ev.hd_ho_giao_nhan_bi_xich",
  },
  // === HỒ LÂM HẢI (rừng rậm, sơn mạch, hang yêu vực; Hồ tộc): Trúc Cơ / Kim Đan (#2038 lát Hồ-B) ===
  {
    id: "ho_lam_hai_bong_ao_trang",
    text: "Đi qua {dia_danh}, ngươi gặp một người đứng ngẩn trước lều cỏ, cười với một bóng áo trắng. Bóng ấy quay lại, sau lưng phe phẩy chiếc đuôi. Hơi người thơm của nó nhạt dần khi nó nhìn thấy ngươi.",
    mapIds: ["ho_lam_hai"],
    tiers: ["normal"],
    source: "/content/encounters/treo_thuong/tong_mon.yaml#ev.tm_yeu_ho_toc",
  },
  {
    id: "ho_lam_hai_tuan_son_ho_toc",
    text: 'Đội tuần núi của Hồ tộc đi ngang chỗ ngươi dừng chân ở {dia_danh}. Con dẫn đầu, một {ke_dich}, dừng lại hít mạnh: "Có mùi người. Lôi ra đây."',
    mapIds: ["ho_lam_hai"],
    tiers: ["elite"],
    source: "/content/encounters/bien_co/hoang_da.yaml#ev.bc_hd_tuan_son",
  },
  {
    id: "ho_lam_hai_lanh_tho_co_chu",
    text: "Quanh {dia_danh} không một tiếng chim, tiếng cáo kêu cũng tuyệt. Dấu vết của một con rất lớn in khắp nơi, mùi tanh còn mới: nơi này có chủ. Xương thú chất thành đống trước một cửa hang tối om, hơi thở nặng nề phả ra từ trong đó.",
    mapIds: ["ho_lam_hai"],
    tiers: ["leader"],
    source: "/content/encounters/hoang_da/chu_o.yaml#ev.chu_o_lanh_tho",
  },
  // === MA XÀ HOANG (bãi hoang Xà tộc, xà miếu đổ nát; Kim Đan): #2104 lát Xà-B ===
  {
    id: "ma_xa_hoang_xa_mieu_do_nat",
    text: "Bãi hoang quanh {dia_danh} chi chít lỗ hang trơn nhẫy vảy rắn lột, mùi tanh nồng tới nhức đầu. Một xà miếu đổ nát đứng giữa bãi, hương tàn cắm lệch, tro lạnh còn dính vảy đen. Trong bóng cột miếu, một {ke_dich} ngóc đầu lên, lưỡi chẻ đôi liếm mùi người.",
    mapIds: ["ma_xa_hoang"],
    tiers: ["normal"],
    source: "/content/encounters/hang.yaml#ev.hang_xa_quat",
  },
  {
    id: "ma_xa_hoang_thu_chay_hang_ran",
    text: "Cả bãi {dia_danh} nồng mùi tanh rắn, thú rừng bị đuổi khỏi hang chạy tán loạn. Một {ke_dich} lạc đàn, mắt đỏ ngầu vì sợ, lao thẳng vào đường ngươi như thể ngươi là lối thoát duy nhất.",
    mapIds: ["ma_xa_hoang"],
    tiers: ["elite"],
    source: "/content/encounters/hoang_da/chu_o.yaml#ev.chu_o_lanh_tho",
  },
  {
    id: "ma_xa_hoang_than_cay_do_ngu_trang",
    text: "Giữa lối đi ở {dia_danh}, một thân cây đổ phủ rêu xanh nằm chắn ngang, dây leo quanh đó đỏ như nhúng máu. Thân cây ấm như da người, và nó vừa nhích đi nửa vòng. Ngươi nhận ra đó là một {ke_dich} cuộn mình giả làm gỗ mục.",
    mapIds: ["ma_xa_hoang"],
    tiers: ["leader"],
    source: "/content/encounters/ngu_linh/trung_hoa_than.yaml#ev.nl_thu_to_bich_lan_mang",
  },
  // === LIỆT HỔ HOANG (rừng cỏ sắc của Hổ tộc, cọp tranh ngôi; Hóa Thần): #2431 lát Hổ-B ===
  {
    id: "liet_ho_hoang_gam_giua_co_sac",
    text: "Tiếng gầm dội giữa {dia_danh}, cỏ sắc như lưỡi dao rạp thành một vệt. Một {ke_dich} vằn vện lao ra khỏi bụi, mắt đỏ ngầu, nhắm thẳng vào cổ ngươi.",
    mapIds: ["liet_ho_hoang"],
    tiers: ["normal"],
    source: "/content/encounters/giao_chien.yaml#ev.yeu_thu_lang_thang",
  },
  {
    id: "liet_ho_hoang_thua_tranh_ngoi",
    text: "Một {ke_dich} rút khỏi cuộc tranh ngôi trong rừng, sườn còn hằn vệt móng chưa khô. Thua kẻ mạnh hơn thì càng dữ với kẻ đi đường: nó chắn ngay lối ngươi ở {dia_danh}, gầm gừ không chịu tránh.",
    mapIds: ["liet_ho_hoang"],
    tiers: ["elite"],
    source: "/content/encounters/bien_co/the_cuc.yaml#ev.bc_tt_thu_lac_dan",
  },
  {
    id: "liet_ho_hoang_hang_chay",
    text: "Miệng hang trên sườn núi {dia_danh} đen sạm, đá quanh đó còn nóng rát. Trong hang, một {ke_dich} nằm cuộn quanh quả trứng đỏ vằn đen. Hòn đá dưới chân ngươi vừa lăn xuống, và nó mở mắt.",
    mapIds: ["liet_ho_hoang"],
    tiers: ["leader"],
    source: "/content/encounters/ngu_linh/trung_hoa_than.yaml#ev.nl_thu_to_phan_son_ho",
  },
  // === LINH VIÊN SƠN (sơn mạch chùa của Viên tộc, vượn nghe kinh bắt chước người; Hóa Thần): #2465 lát Viên-B ===
  {
    id: "linh_vien_son_da_roi",
    text: "Đá rào rào trút xuống từ tán rừng {dia_danh}. Một {ke_dich} đu mình đáp xuống trước mặt, mắt đỏ ngầu, tay còn nắm chặt một hòn đá.",
    mapIds: ["linh_vien_son"],
    tiers: ["normal"],
    source: "/content/encounters/giao_chien.yaml#ev.yeu_thu_lang_thang",
  },
  {
    id: "linh_vien_son_vuon_hu",
    text: "Trời nổi giông trên {dia_danh}, vượn trên ngọn tùng đang hú loạn bỗng im bặt. Dưới gốc, một {ke_dich} ngẩng đầu khỏi bụi rậm, bỏ lũ vượn trên cây và quay sang ngươi.",
    mapIds: ["linh_vien_son"],
    tiers: ["elite"],
    source: "site/assets/content-ClG6Ha-i.json#ev.nl_lt_khi_tim_don_set",
  },
  {
    id: "linh_vien_son_dam_tang",
    text: "Bầy vượn trắng khiêng xác một con vượn già qua {dia_danh}, thấy ngươi thì đặt xác xuống rồi tản lên cây. Trên ngực vượn già còn vết cắn đen ngòm. Phía sau chúng, một {ke_dich} đang lần theo tới.",
    mapIds: ["linh_vien_son"],
    tiers: ["leader"],
    source: "site/assets/content-ClG6Ha-i.json#ev.hd_rung_tang_le_vuon",
  },
  // === U HÙNG LĨNH (núi tuyết của Hùng tộc, giữ lời thề; Nguyên Anh): #2508 lát Hùng-B ===
  {
    id: "u_hung_linh_hang_am",
    text: "Một cửa hang giữa tuyết {dia_danh} ấm lạ thường, hơi trắng phả ra từng nhịp. Ngươi vừa ghé mắt vào thì một {ke_dich} đang ngủ đông mở mắt, chậm rãi chống người đứng dậy.",
    mapIds: ["u_hung_linh"],
    tiers: ["normal"],
    source: "/content/encounters/bien_co/hoang_da.yaml#ev.bc_hd_gau_thuc_giac",
  },
  {
    id: "u_hung_linh_loi_the",
    text: "Một {ke_dich} ngồi chắn bên bia đá phủ tuyết ở {dia_danh}, đòi người qua đường lập lời thề. Ngươi không đáp, nó gầm một tiếng rồi đứng lên bít lối.",
    mapIds: ["u_hung_linh"],
    tiers: ["normal"],
    source: "/content/encounters/hoang_da/yeu_vuc.yaml#ev.hd_yeu_hung_loi_the",
  },
  {
    id: "u_hung_linh_bia_nghieng",
    text: "Tấm bia thề ở {dia_danh} nghiêng trong tuyết, chẳng còn gấu nào canh. Một {ke_dich} đã chiếm chỗ dưới chân bia, ngẩng lên khi nghe tiếng chân ngươi.",
    mapIds: ["u_hung_linh"],
    tiers: ["elite"],
    source: "/content/encounters/giao_chien.yaml#ev.yeu_thu_lang_thang",
  },
  {
    id: "u_hung_linh_doi_ngu",
    text: "Ngọn đồi phủ tuyết dưới chân ngươi ở {dia_danh} bỗng phập phồng. Đó không phải đồi: một {ke_dich} bị đánh thức, rũ tuyết khỏi lưng và cúi xuống nhìn ngươi.",
    mapIds: ["u_hung_linh"],
    tiers: ["normal"],
    source: "/content/encounters/di_bao.yaml#ev.di_bao_van_son",
  },
  {
    id: "u_hung_linh_hang_bi_chiem",
    text: "Hang gấu trên sườn {dia_danh} lạnh ngắt, rơm lót bị ủi tung. Một {ke_dich} to lớn đã chiếm hang, ngóc đầu chặn ngang lối núi hẹp duy nhất.",
    mapIds: ["u_hung_linh"],
    tiers: ["leader"],
    source: "/content/encounters/giao_chien.yaml#ev.yeu_thu_lang_thang",
  },
];
/**
 * Bảng kẻ chặn đường thật (CD5b #1065; A nhập vì D / E / G chưa kịp, chọn từ THỰC ĐƠN do `server/src/balance/chan-duong.ts` đo: người chơi đúng bậc `minStep` mặc đồ tốt nhất chỉ đánh thường, thắng
 * >= 90% (thường) / 80% (tinh anh) / 60% (cầm đầu); thiết kế `docs/THIET_KE_CHAN_DUONG.md` mục 9). Mọi bầy đều YẾU hơn trần cấp `AMBUSH_FOE_LEVEL_CAP` (bị hạ = chết thật, mục 53) và khoảng `minStep..maxStep`
 * hẹp (`payRewards` chưa giảm tu vi theo chênh bậc). Tinh anh Kim Đan / Nguyên Anh dùng loài cấp THẤP (`lang`, `ho`) vì loài cùng cấp tinh anh không đạt 80% ở bậc nào (Thạch Quy tinh anh đạt từ bậc 16 nhưng một trận ~99 giây thật, sát hạn 120 giây: bỏ); kẻ cầm đầu là Xích Mãng (`mang`, trùm
 * duy nhất đạt 60% một mình, từ bậc 11); Thanh Xà (`thanh_xa`, trùm CẦM ĐƯỜNG nhỏ của bãi Luyện Khí, chặn người chơi bậc 7-9, đo lại cân bằng CD5 #1065). CHỌN LOÀI THEO CẢNH: văn mẫu (bản đồ, mức) chọn theo `mapIds` + `tiers`, không ghép theo loài nên đôi chỗ loài
 * không khớp chữ trong cảnh (B nhắc ở review #1240): D / E tinh chỉnh ghép loài - cảnh sau, miễn qua `ambushViolations` + `chan-duong.test.ts`.
 */
export const AMBUSH_FOES: readonly AmbushFoeGroup[] = [
  // === LẠC HÀ (Vân Mộng Sơn): Phàm Nhân / Luyện Khí / đầu Trúc Cơ ===
  {
    id: "lac_ha_soi_le",
    name: "Sói Hoang Lẻ",
    mapId: "lac_ha",
    minStep: 0,
    maxStep: 2,
    tier: "normal",
    foes: [{ kind: "lang", count: 1 }],
  },
  {
    id: "lac_ha_soi_bay",
    name: "Bầy Sói Hoang",
    mapId: "lac_ha",
    minStep: 1,
    maxStep: 3,
    tier: "normal",
    foes: [{ kind: "lang", count: 2 }],
  },
  {
    id: "lac_ha_soi_dan",
    name: "Đàn Sói Đói",
    mapId: "lac_ha",
    minStep: 3,
    maxStep: 6,
    tier: "normal",
    foes: [{ kind: "lang", count: 3 }],
  },
  {
    id: "lac_ha_ho_le",
    name: "Hắc Hổ Lang Thang",
    mapId: "lac_ha",
    minStep: 5,
    maxStep: 7,
    tier: "normal",
    foes: [{ kind: "ho", count: 1 }],
  },
  {
    id: "lac_ha_ho_doi",
    name: "Đôi Hắc Hổ",
    mapId: "lac_ha",
    minStep: 8,
    maxStep: 11,
    tier: "normal",
    foes: [{ kind: "ho", count: 2 }],
  },
  {
    id: "lac_ha_soi_tinh_anh",
    name: "Sói Đầu Đàn",
    mapId: "lac_ha",
    minStep: 6,
    maxStep: 7,
    tier: "elite",
    foes: [{ kind: "lang", count: 1 }],
  },
  {
    id: "lac_ha_soi_tinh_anh_doi",
    name: "Đôi Sói Đầu Đàn",
    mapId: "lac_ha",
    minStep: 8,
    maxStep: 11,
    tier: "elite",
    foes: [{ kind: "lang", count: 2 }],
  },
  {
    id: "lac_ha_thanh_xa_chan_loi",
    name: "Thanh Xà Chắn Đường",
    mapId: "lac_ha",
    minStep: 7,
    maxStep: 9,
    tier: "leader",
    foes: [{ kind: "thanh_xa", count: 1 }],
  },
  // === HẮC PHONG (Hắc Phong Cốc): Trúc Cơ / Kim Đan ===
  {
    id: "hac_phong_ho_doi",
    name: "Đôi Hắc Hổ Đói",
    mapId: "hac_phong",
    minStep: 10,
    maxStep: 12,
    tier: "normal",
    foes: [{ kind: "ho", count: 2 }],
  },
  {
    id: "hac_phong_ho_ba",
    name: "Ba Hắc Hổ Săn Mồi",
    mapId: "hac_phong",
    minStep: 11,
    maxStep: 12,
    tier: "normal",
    foes: [{ kind: "ho", count: 3 }],
  },
  {
    id: "hac_phong_quy_chan",
    name: "Thạch Quy Chắn Lối",
    mapId: "hac_phong",
    minStep: 13,
    maxStep: 15,
    tier: "normal",
    foes: [{ kind: "thach_quy", count: 1 }],
  },
  {
    id: "hac_phong_ho_tinh_anh",
    name: "Hắc Hổ Chúa",
    mapId: "hac_phong",
    minStep: 11,
    maxStep: 12,
    tier: "elite",
    foes: [{ kind: "ho", count: 1 }],
  },
  {
    id: "hac_phong_ho_tinh_anh_doi",
    name: "Đôi Hắc Hổ Chúa",
    mapId: "hac_phong",
    minStep: 14,
    maxStep: 15,
    tier: "elite",
    foes: [{ kind: "ho", count: 2 }],
  },
  {
    id: "hac_phong_yeu_vuong",
    name: "Xích Mãng Yêu Vương",
    mapId: "hac_phong",
    minStep: 11,
    maxStep: 12,
    tier: "leader",
    foes: [{ kind: "mang", count: 1 }],
  },
  // === ÂM SƯƠNG (Âm Sương Trạch): Kim Đan / Nguyên Anh ===
  {
    id: "am_suong_ho_suong",
    name: "Sương Hồ Lẻ Bầy",
    mapId: "am_suong",
    minStep: 13,
    maxStep: 15,
    tier: "normal",
    foes: [{ kind: "suong_ho", count: 1 }],
  },
  {
    id: "am_suong_quy_le",
    name: "Thạch Quy Đầm Lầy",
    mapId: "am_suong",
    minStep: 13,
    maxStep: 15,
    tier: "normal",
    foes: [{ kind: "thach_quy", count: 1 }],
  },
  {
    id: "am_suong_thiem_doc",
    name: "Độc Thiềm Đầm Lầy",
    mapId: "am_suong",
    minStep: 15,
    maxStep: 18,
    tier: "normal",
    foes: [{ kind: "doc_thiem", count: 1 }],
  },
  {
    id: "am_suong_ho_tinh_anh",
    name: "Đôi Hắc Hổ Lạc Đàn",
    mapId: "am_suong",
    minStep: 14,
    maxStep: 17,
    tier: "elite",
    foes: [{ kind: "ho", count: 2 }],
  },
  {
    id: "am_suong_yeu_vuong",
    name: "Xích Mãng Hồ Sâu",
    mapId: "am_suong",
    minStep: 13,
    maxStep: 15,
    tier: "leader",
    foes: [{ kind: "mang", count: 1 }],
  },
  // === HÀN VÂN (Hàn Vân Lĩnh): Nguyên Anh ===
  {
    id: "han_van_lang_le",
    name: "Hàn Lang Lẻ Bầy",
    mapId: "han_van",
    minStep: 16,
    maxStep: 18,
    tier: "normal",
    foes: [{ kind: "han_lang", count: 1 }],
  },
  {
    id: "han_van_lang_doi",
    name: "Đôi Hàn Lang",
    mapId: "han_van",
    minStep: 18,
    maxStep: 18,
    tier: "normal",
    foes: [{ kind: "han_lang", count: 2 }],
  },
  {
    id: "han_van_tuong_xuong",
    name: "Cốt Tượng Băng Giá",
    mapId: "han_van",
    minStep: 17,
    maxStep: 18,
    tier: "normal",
    foes: [{ kind: "cot_tuong", count: 1 }],
  },
  {
    id: "han_van_nha_gio",
    name: "Phong Nha Bão Tuyết",
    mapId: "han_van",
    minStep: 16,
    maxStep: 18,
    tier: "normal",
    foes: [{ kind: "phong_nha", count: 1 }],
  },
  {
    id: "han_van_soi_tuyet",
    name: "Bầy Sói Trắng",
    mapId: "han_van",
    minStep: 16,
    maxStep: 18,
    tier: "elite",
    foes: [{ kind: "lang", count: 3 }],
  },
  {
    id: "han_van_yeu_vuong",
    name: "Xích Mãng Băng Nguyên",
    mapId: "han_van",
    minStep: 16,
    maxStep: 18,
    tier: "leader",
    foes: [{ kind: "mang", count: 1 }],
  },
  // === HÓA THẦN (bậc 19-21; trần cấp 21): A đo bằng `chan-duong.ts` ở bậc 19 (ca khó nhất). Loài Hóa Thần cùng cấp thắng được khi ĐƠN LẺ hoặc đôi Dã Lang (thường >= 90%), nhưng tinh anh (nhân chỉ số)
  // và bầy 2 con Hắc Phong / Huyết Nguyệt thua 0%: tinh anh dùng loài cấp THẤP như Kim Đan / Nguyên Anh (`lang`, `ho`, tiền lệ Hàn Vân), kẻ cầm đầu là Hắc Giao (cấp 18, trùm duy nhất dưới trần 21 ngoài
  // Thiên Hàn Vương thua 0%), ngược lại Lang Vương / Hộ Pháp cấp 22 / 24 vượt trần nên KHÔNG dùng. Cảnh và loài ghép lỏng như các bản đồ trước (D / E tinh chỉnh sau). ===
  // === LANG HOANG ===
  {
    id: "lang_hoang_huyet_nguyet_le",
    name: "Huyết Nguyệt Lang Lẻ Bầy",
    mapId: "lang_hoang",
    minStep: 19,
    maxStep: 21,
    tier: "normal",
    foes: [{ kind: "huyet_nguyet_lang", count: 1 }],
  },
  {
    id: "lang_hoang_da_lang_doi",
    name: "Đôi Dã Lang Đói",
    mapId: "lang_hoang",
    minStep: 19,
    maxStep: 21,
    tier: "normal",
    foes: [{ kind: "da_lang", count: 2 }],
  },
  {
    id: "lang_hoang_soi_vay",
    name: "Bầy Sói Vây Đêm",
    mapId: "lang_hoang",
    minStep: 19,
    maxStep: 21,
    tier: "elite",
    foes: [{ kind: "lang", count: 3 }],
  },
  {
    id: "lang_hoang_yeu_vuong",
    name: "Hắc Giao Lạc Thảo Nguyên",
    mapId: "lang_hoang",
    minStep: 19,
    maxStep: 21,
    tier: "leader",
    foes: [{ kind: "hac_giao", count: 1 }],
  },
  // === UY VÂN KINH ===
  {
    id: "uy_van_cuong_thi_le",
    name: "Cương Thi Dậy Giữa Sân",
    mapId: "uy_van",
    minStep: 19,
    maxStep: 21,
    tier: "normal",
    foes: [{ kind: "cuong_thi", count: 1 }],
  },
  {
    id: "uy_van_de_tu_doi",
    name: "Đôi Đệ Tử Luyện Huyết",
    mapId: "uy_van",
    minStep: 19,
    maxStep: 21,
    tier: "normal",
    foes: [{ kind: "luyen_huyet_de_tu", count: 2 }],
  },
  {
    id: "uy_van_ho_te_mau",
    name: "Đôi Hổ Bị Tế Máu",
    mapId: "uy_van",
    minStep: 19,
    maxStep: 21,
    tier: "elite",
    foes: [{ kind: "ho", count: 2 }],
  },
  {
    id: "uy_van_yeu_vuong",
    name: "Hắc Giao Huyết Trận",
    mapId: "uy_van",
    minStep: 19,
    maxStep: 21,
    tier: "leader",
    foes: [{ kind: "hac_giao", count: 1 }],
  },
  // === LUYỆN HƯ (bậc 22-24; trần cấp 24) và HỢP THỂ (bậc 25-27; trần cấp 27): A đo bằng `chan-duong.ts` ở bậc đầu của cảnh giới (bậc 22 / 25, ca khó nhất). Tinh anh nhân chỉ số nên loài cấp sát
  // trần thường THUA 0 % (ở bậc 22: Hàn Giao Ấu, Nịch Hồn, Huyết Mị...; ở bậc 25: Sa Hạt, Huyết Mị, Huyết Sát Chân Truyền...), và luật cũ (`ambush-data.test.ts`) bắt tinh anh từ Kim Đan dùng loài cấp <= 7:
  // chọn Hôi Lang x3 / Hắc Hổ x3 (thắng 100 % ở cả hai bậc, 8 s / 5 s, như tiền lệ Hóa Thần). Chỉ nhận bầy thắng 100 % ở CẢ HAI cách chơi: "biết bỏ chạy" cũng thắng nghĩa là không trận nào tụt khí huyết
  // dưới 25 %; bầy chỉ thắng "tới cùng" mà bị ép bỏ chạy ở mọi trận (đôi Nịch Hồn, Hàn Giao Ấu tinh anh ở bậc 25) thì bỏ. Kẻ cầm đầu dùng trùm dưới trần: Triều Khư là Hắc Giao (cấp 18, 60 s), U Hồn Điện là
  // Huyết Hải Lão Ma (cấp 22, 47 s). Trùm của chính hai bản đồ KHÔNG dùng: Trầm Uyên Lão Giao (25), Long Huyết Giao Vương (26) và Giao Hoàng (27) vượt trần 24 của Triều Khư; ở U Hồn Điện (trần 27) Giao Hoàng
  // không thắng nổi ở bậc 25, Long Huyết Giao Vương 110 s, Trầm Uyên Lão Giao 73 s (ngoài khung 30-70 s), Tử Sa Hạt Vương (28) vượt trần. Cảnh và loài ghép lỏng như các bản đồ trước (D / E tinh chỉnh sau). ===
  // === TRIỀU KHƯ ===
  {
    id: "trieu_khu_nich_hon_len_thuyen",
    name: "Nịch Hồn Lên Thuyền Ma",
    mapId: "trieu_khu",
    minStep: 22,
    maxStep: 24,
    tier: "normal",
    foes: [{ kind: "nich_hon", count: 1 }],
  },
  {
    id: "trieu_khu_hai_u_linh_don_khach",
    name: "Hải U Linh Đón Khách",
    mapId: "trieu_khu",
    minStep: 22,
    maxStep: 24,
    tier: "normal",
    foes: [{ kind: "hai_u_linh", count: 1 }],
  },
  {
    id: "trieu_khu_soi_canh_nguoi_troi",
    name: "Bầy Hôi Lang Canh Người Bị Trói",
    mapId: "trieu_khu",
    minStep: 22,
    maxStep: 24,
    tier: "elite",
    foes: [{ kind: "lang", count: 3 }],
  },
  {
    id: "trieu_khu_giao_chan_ben",
    name: "Hắc Giao Chắn Bến Triều",
    mapId: "trieu_khu",
    minStep: 22,
    maxStep: 24,
    tier: "leader",
    foes: [{ kind: "hac_giao", count: 1 }],
  },
  // === U HỒN ĐIỆN ===
  {
    id: "u_hon_dien_sa_hat_doi",
    name: "Đôi Sa Hạt Truy Kẻ Trộm Mộ",
    mapId: "u_hon_dien",
    minStep: 25,
    maxStep: 27,
    tier: "normal",
    foes: [{ kind: "sa_hat", count: 2 }],
  },
  {
    id: "u_hon_dien_thiet_giap_gac_mo",
    name: "Thiết Giáp Hạt Gác Hố Mộ",
    mapId: "u_hon_dien",
    minStep: 25,
    maxStep: 27,
    tier: "normal",
    foes: [{ kind: "thiet_giap_hat", count: 1 }],
  },
  {
    id: "u_hon_dien_ho_bam_phan_do",
    name: "Ba Hổ Bám Theo Phản Đồ",
    mapId: "u_hon_dien",
    minStep: 25,
    maxStep: 27,
    tier: "elite",
    foes: [{ kind: "ho", count: 3 }],
  },
  {
    id: "u_hon_dien_lao_ma_cho_chet",
    name: "Huyết Hải Lão Ma Giữa Cát",
    mapId: "u_hon_dien",
    minStep: 25,
    maxStep: 27,
    tier: "leader",
    foes: [{ kind: "huyet_hai_lao_ma", count: 1 }],
  },
  // === KIẾM TRẠCH (Đại Thừa, bậc 28-30; đo bằng `chan-duong.ts` ở bậc 28, #1703 lát 9-E) ===
  {
    id: "kiem_trach_am_binh_tuan_dem",
    name: "Hai Âm Binh Tuần Đêm",
    mapId: "kiem_trach",
    minStep: 28,
    maxStep: 30,
    tier: "normal",
    foes: [{ kind: "am_binh", count: 2 }],
  },
  {
    id: "kiem_trach_thiet_giap_gac_cot",
    name: "Thiết Giáp Âm Binh Gác Cột Đá",
    mapId: "kiem_trach",
    minStep: 28,
    maxStep: 30,
    tier: "normal",
    foes: [{ kind: "thiet_giap_am_binh", count: 1 }],
  },
  {
    id: "kiem_trach_ho_lac_kiem_mo",
    name: "Ba Hổ Hoang Lạc Vào Kiếm Mộ",
    mapId: "kiem_trach",
    minStep: 28,
    maxStep: 30,
    tier: "elite",
    foes: [{ kind: "ho", count: 3 }],
  },
  {
    id: "kiem_trach_ho_phap_duoi_khe",
    name: "Huyết Ma Hộ Pháp Bày Trận Dưới Khe",
    mapId: "kiem_trach",
    minStep: 28,
    maxStep: 30,
    tier: "leader",
    foes: [{ kind: "huyet_ma_ho_phap", count: 1 }],
  },
  // === THIÊN MÔN HẠ (Độ Kiếp, bậc 31-33; đo bằng `chan-duong.ts` ở bậc 31, #1703 lát 10-F) ===
  {
    id: "thien_mon_ha_tan_anh_tuan_dem",
    name: "Hai Tàn Ảnh Âm Binh Dưới Bậc Thang",
    mapId: "thien_mon_ha",
    minStep: 31,
    maxStep: 33,
    tier: "normal",
    foes: [{ kind: "tan_anh_am_binh", count: 2 }],
  },
  {
    id: "thien_mon_ha_xich_gac_bac",
    name: "Xích Ảnh Thủ Gác Bậc Đá",
    mapId: "thien_mon_ha",
    minStep: 31,
    maxStep: 33,
    tier: "normal",
    foes: [{ kind: "xich_anh_thu", count: 1 }],
  },
  {
    id: "thien_mon_ha_ho_lac_bang",
    name: "Ba Hổ Hoang Lạc Vào Băng Trắng",
    mapId: "thien_mon_ha",
    minStep: 31,
    maxStep: 33,
    tier: "elite",
    foes: [{ kind: "ho", count: 3 }],
  },
  {
    id: "thien_mon_ha_giao_hoang_duoi_cua",
    name: "Giao Hoàng Tuột Xích Dưới Cửa Trời",
    mapId: "thien_mon_ha",
    minStep: 31,
    maxStep: 33,
    tier: "leader",
    foes: [{ kind: "giao_hoang", count: 1 }],
  },
  // === HỒ LÂM HẢI (nhánh phụ Hắc Phong, Hồ tộc; #2038 lát Hồ-B): Trúc Cơ / Kim Đan, bậc 10-15 ===
  {
    id: "ho_lam_hai_ngan_ho_doi",
    name: "Đôi Ngân Hồ Dưới Trăng",
    mapId: "ho_lam_hai",
    minStep: 10,
    maxStep: 12,
    tier: "normal",
    foes: [{ kind: "ngan_ho", count: 2 }],
  },
  {
    id: "ho_lam_hai_huyen_ho_le",
    name: "Huyễn Hồ Lẻ Bóng",
    mapId: "ho_lam_hai",
    minStep: 13,
    maxStep: 15,
    tier: "normal",
    foes: [{ kind: "huyen_ho", count: 1 }],
  },
  {
    id: "ho_lam_hai_nhi_vi_chan_loi",
    name: "Nhị Vĩ Linh Hồ Chặn Lối",
    mapId: "ho_lam_hai",
    // chỉ Trúc Cơ hậu (bậc 12): ở bậc 11 thắng 100 % nhưng "biết bỏ chạy" bỏ chạy cả 8 / 8 trận (sát nút); tinh anh Trúc Cơ sơ bậc 10 chết 100 % ở mô hình CD6 như mọi bản đồ. Hồng Diệp Hồ (đòn nặng) KHÔNG làm tinh anh chặn đường Trúc Cơ: thắng 0 % ở bậc 11-12
    minStep: 12,
    maxStep: 12,
    tier: "elite",
    foes: [{ kind: "nhi_vi_linh_ho", count: 1 }],
  },
  {
    id: "ho_lam_hai_ngan_ho_dan",
    name: "Ngân Hồ Dẫn Đàn",
    mapId: "ho_lam_hai",
    minStep: 13,
    maxStep: 15,
    tier: "elite",
    // tinh anh Kim Đan dùng loài CẤP THẤP (<= cấp 7, luật của `ambush-data.test.ts`): hai Ngân Hồ vây (ba con chỉ thắng 65 % ở bậc 13: vượt mục tiêu chết <= 5 %)
    foes: [{ kind: "ngan_ho", count: 2 }],
  },
  {
    id: "ho_lam_hai_yeu_vuong",
    name: "Xích Mãng Rình Rừng Hồ",
    mapId: "ho_lam_hai",
    minStep: 12,
    maxStep: 15,
    tier: "leader",
    foes: [{ kind: "mang", count: 1 }],
  },
  // === MA XÀ HOANG (bãi hoang Xà tộc, nhánh phụ Âm Sương; #2104 lát Xà-B): cả bản đồ một bậc Kim Đan (13-15) ===
  {
    id: "ma_xa_hoang_thanh_lan_doi",
    name: "Đôi Thanh Lân Mãng Quấn Lối",
    mapId: "ma_xa_hoang",
    minStep: 13,
    maxStep: 15,
    tier: "normal",
    foes: [{ kind: "thanh_lan_mang", count: 2 }],
  },
  {
    id: "ma_xa_hoang_mang_va_xa_phun_suong",
    name: "Mãng Quấn, Xà Phun Sương",
    mapId: "ma_xa_hoang",
    // từ Kim Đan trung (bậc 14): ở bậc 13 người "biết bỏ chạy" bỏ chạy 24 / 24 trận (Thanh Lân Xà bắn từ xa, đánh tới cùng vẫn thắng nhưng sát nút, thưởng thành âm), bậc 14 thắng 100 % không phải bỏ chạy
    minStep: 14,
    maxStep: 15,
    tier: "normal",
    foes: [
      { kind: "thanh_lan_mang", count: 1 },
      { kind: "thanh_lan_xa", count: 1 },
    ],
  },
  {
    id: "ma_xa_hoang_mieu_xa_va_bich_lan",
    name: "Miếu Xà Và Bích Lân Xà",
    mapId: "ma_xa_hoang",
    // từ Kim Đan trung (bậc 14): ở bậc 13 hai con đòn nặng làm 17 % số trận phải bỏ chạy (sát nút), bậc 14 thắng 100 %
    minStep: 14,
    maxStep: 15,
    tier: "normal",
    foes: [
      { kind: "xa_tram", count: 1 },
      { kind: "bich_lan_xa", count: 1 },
    ],
  },
  {
    id: "ma_xa_hoang_ho_bo_chay_hang_ran",
    name: "Đôi Hắc Hổ Bỏ Chạy Khỏi Hang Rắn",
    mapId: "ma_xa_hoang",
    minStep: 13,
    maxStep: 15,
    tier: "elite",
    // tinh anh Kim Đan dùng loài CẤP THẤP (<= cấp 7, luật của `ambush-data.test.ts`): hai Hắc Hổ bị mùi rắn xua khỏi hang (đo CD6 bậc 13: thắng 100 %, 11-15 giây)
    foes: [{ kind: "ho", count: 2 }],
  },
  {
    id: "ma_xa_hoang_yeu_vuong",
    name: "Xích Mãng Giả Gỗ Mục",
    mapId: "ma_xa_hoang",
    minStep: 13,
    maxStep: 15,
    tier: "leader",
    foes: [{ kind: "mang", count: 1 }],
  },
  // === LIỆT HỔ HOANG (Hóa Thần, bậc 19-21): #2431 lát Hổ-B, đo CD6 ở bậc 19. Đôi Ban Văn Hổ (bỏ chạy 24 / 24 trận) và đôi có Bạch Văn Thiếu Hổ / Ban Văn Hổ phải bỏ chạy 44-69 %: chỉ đôi Hổ Ấu làm bầy hai con. ===
  {
    id: "liet_ho_hoang_ho_au_doi",
    name: "Đôi Hổ Ấu Rình Mồi",
    mapId: "liet_ho_hoang",
    minStep: 19,
    maxStep: 21,
    tier: "normal",
    foes: [{ kind: "ho_au", count: 2 }],
  },
  {
    id: "liet_ho_hoang_ban_van_le",
    name: "Ban Văn Hổ Lẻ Bầy",
    mapId: "liet_ho_hoang",
    minStep: 19,
    maxStep: 21,
    tier: "normal",
    foes: [{ kind: "ho_van", count: 1 }],
  },
  {
    id: "liet_ho_hoang_kim_trao_chan_loi",
    name: "Kim Trảo Hổ Chặn Lối",
    mapId: "liet_ho_hoang",
    minStep: 19,
    maxStep: 21,
    tier: "normal",
    foes: [{ kind: "ho_kim_cuong", count: 1 }],
  },
  {
    id: "liet_ho_hoang_hac_ho_thua_ngoi",
    name: "Ba Hắc Hổ Thua Cuộc Tranh Ngôi",
    mapId: "liet_ho_hoang",
    minStep: 19,
    maxStep: 21,
    tier: "elite",
    // tinh anh dùng loài CẤP THẤP (<= cấp 7) như Lang Hoang: tinh anh nhân chỉ số của loài Hóa Thần thì không thắng nổi
    foes: [{ kind: "ho", count: 3 }],
  },
  {
    id: "liet_ho_hoang_yeu_vuong",
    name: "Hắc Giao Chiếm Hang Cháy",
    mapId: "liet_ho_hoang",
    minStep: 19,
    maxStep: 21,
    tier: "leader",
    foes: [{ kind: "hac_giao", count: 1 }],
  },
  // === LINH VIÊN SƠN (Hóa Thần, bậc 19-21): #2465 lát Viên-B, đo CD6 ở bậc 19. Đôi loài bắn đạn (Linh Viên, Thông Tý, Thính Kinh) thua trắng, đôi Bạch Viên bỏ chạy 54 %: chỉ đôi Dã Viên làm bầy hai con. ===
  {
    id: "linh_vien_son_da_vien_doi",
    name: "Đôi Dã Viên Cướp Túi",
    mapId: "linh_vien_son",
    minStep: 19,
    maxStep: 21,
    tier: "normal",
    foes: [{ kind: "da_vien", count: 2 }],
  },
  {
    id: "linh_vien_son_linh_vien_le",
    name: "Linh Viên Lẻ Bầy",
    mapId: "linh_vien_son",
    minStep: 19,
    maxStep: 21,
    tier: "normal",
    foes: [{ kind: "vien_linh", count: 1 }],
  },
  {
    id: "linh_vien_son_thong_ty_chan_loi",
    name: "Thông Tý Viên Chặn Lối",
    mapId: "linh_vien_son",
    minStep: 19,
    maxStep: 21,
    tier: "normal",
    foes: [{ kind: "thong_ty_vien", count: 1 }],
  },
  {
    id: "linh_vien_son_ba_hac_ho",
    name: "Ba Hắc Hổ Săn Vượn",
    mapId: "linh_vien_son",
    minStep: 19,
    maxStep: 21,
    tier: "elite",
    // tinh anh dùng loài CẤP THẤP (<= cấp 7) như Lang Hoang / Liệt Hổ Hoang
    foes: [{ kind: "ho", count: 3 }],
  },
  {
    id: "linh_vien_son_yeu_vuong",
    name: "Hắc Giao Vào Núi Vượn",
    mapId: "linh_vien_son",
    minStep: 19,
    maxStep: 21,
    tier: "leader",
    foes: [{ kind: "hac_giao", count: 1 }],
  },
  // === U HÙNG LĨNH (Nguyên Anh, bậc 16-18): #2508 lát Hùng-B ===
  {
    id: "u_hung_linh_au_doi",
    name: "Đôi Hùng Ấu Giành Ăn",
    mapId: "u_hung_linh",
    minStep: 16,
    maxStep: 18,
    tier: "normal",
    foes: [{ kind: "hung_au", count: 2 }],
  },
  {
    id: "u_hung_linh_hac_le",
    name: "Hắc Hùng Lạc Đàn",
    mapId: "u_hung_linh",
    minStep: 16,
    maxStep: 18,
    tier: "normal",
    foes: [{ kind: "hung_non", count: 1 }],
  },
  {
    id: "u_hung_linh_thiet_bi_le",
    name: "Thiết Bì Hùng Canh Hang",
    mapId: "u_hung_linh",
    minStep: 17,
    maxStep: 18,
    tier: "normal",
    foes: [{ kind: "thiet_bi_hung", count: 1 }],
  },
  {
    id: "u_hung_linh_lang_bia",
    name: "Bầy Sói Chiếm Bia Thề",
    mapId: "u_hung_linh",
    minStep: 16,
    maxStep: 18,
    tier: "elite",
    foes: [{ kind: "lang", count: 3 }],
  },
  {
    id: "u_hung_linh_mang_hang",
    name: "Xích Mãng Chiếm Hang Gấu",
    mapId: "u_hung_linh",
    minStep: 16,
    maxStep: 18,
    tier: "leader",
    foes: [{ kind: "mang", count: 1 }],
  },
];

const CJK_RE = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]/u;
/**
 * Chặn đường chỉ kích hoạt khi người chơi ĐI BỘ thật (`systems/ambush.ts`; đứng yên / dịch chuyển không tính), nên văn mẫu không được viết như người chơi đang NGỒI / vừa thiền
 * ("thẳng về chỗ ngươi ngồi", "ngươi mở mắt", "quanh chỗ ngồi của ngươi"): nhiều cảnh lấy từ sự kiện BẾ QUAN của nguồn nên dễ lọt (B bắt 3 cảnh ở review #1240). Chỉ bắt dạng nói về NGƯƠI:
 * "ngươi ngồi / mở mắt / ..." hoặc "chỗ ngươi ngồi / chỗ ngồi của ngươi"; kẻ địch "ngồi / mở mắt" (ngôi thứ ba) và "chỗ ngồi của hắn" vẫn hợp lệ (B, #1242).
 * CHỐT CÁI GIÁ (chấp nhận, B #1242 ghi nhận 1+2): "chỗ ngồi" TRẦN không kèm NGƯƠI ("quanh chỗ ngồi đã kín mắt"), "chỗ nhập định / đả tọa / bế quan" trần, và lưới mỏng với
 * "đang ngồi" / "khoanh chân ngồi" / "tọa thiền" — TẤT CẢ đều LỌT. Người nới luật sau đừng tưởng đã bắt hết; muốn bắt thêm thì kèm ca KHÔNG-bắt ngôi thứ ba (đột biến).
 */
const SITTING_RE =
  /(?:ngươi|chỗ\s+(?:của\s+)?ngươi)\s+(?:ngồi|mở mắt|nhập định|đả tọa|bế quan)|chỗ\s+ngồi\s+(?:của\s+)?ngươi/iu;
const ID_RE = /^[a-z][a-z0-9_]{0,47}$/;
const hasOwn = (o: object, k: string): boolean => Object.prototype.hasOwnProperty.call(o, k);
const MAP_IDS: ReadonlySet<string> = new Set(MAPS.map((m) => m.id));

/** Điền `{dia_danh}` / `{ke_dich}` vào văn mẫu. Biến lạ giữ nguyên chữ (`ambushViolations` bắt ở dữ liệu); thuần. */
export function ambushFillScene(
  text: string,
  vars: Readonly<Record<AmbushSceneVar, string>>,
): string {
  return text.replace(/\{([a-z_]+)\}/g, (all, name: string) =>
    (AMBUSH_SCENE_VARS as readonly string[]).includes(name) ? vars[name as AmbushSceneVar] : all,
  );
}

/**
 * Luật kiểm dữ liệu (D / E / G dùng; test của `shared/` gọi với `AMBUSH_SCENES` / `AMBUSH_FOES`). Trả danh sách lỗi (rỗng = hợp lệ).
 * Cảnh: id đúng dạng + duy nhất; `text` 20-600 ký tự, không chữ Hán, chỉ biến cho phép; `mapIds` / `tiers` không rỗng và hợp lệ; `source` không rỗng.
 * Bầy: id đúng dạng + duy nhất; tên 2-40 ký tự không chữ Hán; bản đồ thật; `minStep` <= `maxStep` đều trên thang; mức hợp lệ; số con 1..`AMBUSH_FOE_COUNT_MAX`,
 * loài có thật, `count` nguyên >= 1; mức `leader` có con đầu là đúng 1 con và có `BossDef`.
 */
export function ambushViolations(
  scenes: readonly AmbushScene[] = AMBUSH_SCENES,
  foes: readonly AmbushFoeGroup[] = AMBUSH_FOES,
): string[] {
  const bad: string[] = [];
  const sceneIds = new Set<string>();
  for (const s of scenes) {
    const at = `cảnh ${String(s.id)}`;
    if (typeof s.id !== "string" || !ID_RE.test(s.id)) bad.push(`${at}: id sai dạng`);
    else if (sceneIds.has(s.id)) bad.push(`${at}: trùng id`);
    else sceneIds.add(s.id);
    if (typeof s.text !== "string" || s.text.length < 20 || s.text.length > 600)
      bad.push(`${at}: text phải 20-600 ký tự`);
    else {
      if (CJK_RE.test(s.text)) bad.push(`${at}: text có chữ Hán / chữ lạ`);
      if (SITTING_RE.test(s.text))
        bad.push(
          `${at}: text viết như người chơi đang NGỒI / vừa thiền (chặn đường chỉ kích hoạt khi ĐI BỘ): đổi sang "đi tới / dừng chân / ghé vào"`,
        );
      for (const m of s.text.matchAll(/\{([^}]*)\}/g))
        if (!(AMBUSH_SCENE_VARS as readonly string[]).includes(m[1]))
          bad.push(`${at}: biến {${m[1]}} không được phép`);
      if (/[{}]/.test(s.text.replace(/\{[a-z_]+\}/g, ""))) bad.push(`${at}: ngoặc nhọn thừa`);
    }
    if (!Array.isArray(s.mapIds) || s.mapIds.length === 0) bad.push(`${at}: mapIds rỗng`);
    else
      for (const m of s.mapIds)
        if (!MAP_IDS.has(m)) bad.push(`${at}: bản đồ ${String(m)} không có`);
    if (!Array.isArray(s.tiers) || s.tiers.length === 0) bad.push(`${at}: tiers rỗng`);
    else
      for (const t of s.tiers)
        if (!isAmbushTier(t)) bad.push(`${at}: mức ${String(t)} không hợp lệ`);
    if (typeof s.source !== "string" || s.source.trim() === "") bad.push(`${at}: thiếu source`);
  }
  const foeIds = new Set<string>();
  for (const g of foes) {
    const at = `bầy ${String(g.id)}`;
    if (typeof g.id !== "string" || !ID_RE.test(g.id)) bad.push(`${at}: id sai dạng`);
    else if (foeIds.has(g.id)) bad.push(`${at}: trùng id`);
    else foeIds.add(g.id);
    if (typeof g.name !== "string" || g.name.length < 2 || g.name.length > 40)
      bad.push(`${at}: tên phải 2-40 ký tự`);
    else if (CJK_RE.test(g.name)) bad.push(`${at}: tên có chữ Hán / chữ lạ`);
    if (!MAP_IDS.has(g.mapId)) bad.push(`${at}: bản đồ ${String(g.mapId)} không có`);
    if (realmOfStep(g.minStep) === null || realmOfStep(g.maxStep) === null || g.minStep > g.maxStep)
      bad.push(`${at}: khoảng bậc ${String(g.minStep)}..${String(g.maxStep)} không hợp lệ`);
    if (!isAmbushTier(g.tier)) bad.push(`${at}: mức ${String(g.tier)} không hợp lệ`);
    if (!Array.isArray(g.foes) || g.foes.length === 0) {
      bad.push(`${at}: không có kẻ địch`);
      continue;
    }
    let total = 0;
    // Mục 53: kẻ chặn đường KHÔNG mạnh vượt cảnh giới của người chơi (bị hạ = chết thật): cấp loài <= trần của cảnh giới tối thiểu của bầy
    const minRealm = realmOfStep(g.minStep)?.realm;
    const levelCap = minRealm === undefined ? undefined : AMBUSH_FOE_LEVEL_CAP[minRealm];
    for (const f of g.foes) {
      if (typeof f.kind !== "string" || !hasOwn(MONSTER_BY_ID, f.kind))
        bad.push(`${at}: loài ${String(f.kind)} không có`);
      else if (minRealm !== undefined) {
        if (levelCap === undefined)
          bad.push(
            `${at}: cảnh giới ${minRealm} chưa có trần cấp kẻ chặn đường (AMBUSH_FOE_LEVEL_CAP)`,
          );
        else if (MONSTER_BY_ID[f.kind]!.level > levelCap)
          bad.push(
            `${at}: ${f.kind} cấp ${MONSTER_BY_ID[f.kind]!.level} vượt trần ${levelCap} của cảnh giới ${minRealm} (không được mạnh vượt cảnh giới người chơi)`,
          );
      }
      if (!Number.isInteger(f.count) || f.count < 1)
        bad.push(`${at}: count ${String(f.count)} sai`);
      else total += f.count;
    }
    if (total > AMBUSH_FOE_COUNT_MAX)
      bad.push(`${at}: ${total} con vượt trần ${AMBUSH_FOE_COUNT_MAX}`);
    if (g.tier === "leader") {
      const head = g.foes[0];
      if (head.count !== 1) bad.push(`${at}: kẻ cầm đầu phải đúng 1 con`);
      if (bossDefOf(head.kind) === undefined)
        bad.push(`${at}: kẻ cầm đầu ${head.kind} chưa có BossDef`);
    }
  }
  return bad;
}

/**
 * Độ PHỦ (CD10 nghiệm thu, KHÔNG bắt buộc ở từng PR dữ liệu): mỗi (bản đồ, mức) cần >= 1 cảnh và >= 1 bầy, nếu không hộp thoại có nơi không dựng được.
 * Trả danh sách chỗ thiếu (rỗng = đủ).
 */
export function ambushCoverageViolations(
  scenes: readonly AmbushScene[] = AMBUSH_SCENES,
  foes: readonly AmbushFoeGroup[] = AMBUSH_FOES,
  mapIds: readonly string[] = MAPS.filter(
    // bản đồ MỞ NHƯNG TRỐNG (`monsterCap {}`, như Hồ Lâm Hải trước khi D đổ quái) chưa có ai để chặn đường: chưa đòi phủ; khi có quái thì tự phải đủ cảnh + bầy
    (m) => m.monsterCap === undefined || Object.keys(m.monsterCap).length > 0,
  ).map((m) => m.id),
): string[] {
  const bad: string[] = [];
  for (const m of mapIds)
    for (const t of AMBUSH_TIERS) {
      if (!scenes.some((s) => s.mapIds.includes(m) && s.tiers.includes(t)))
        bad.push(`${m} / ${t}: thiếu cảnh`);
      if (!foes.some((g) => g.mapId === m && g.tier === t)) bad.push(`${m} / ${t}: thiếu bầy`);
    }
  return bad;
}
