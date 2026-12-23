// THÀNH TỰU (M9, tách khỏi `social.ts` ở #2425): bảng `ACHIEVEMENTS` (~500 dòng) + luật kiểm + tin `titleSet` / `achievements`. Gói khởi động KHÔNG cần: chỉ panel Xã hội / Ngoại trang (nạp lười) và máy chủ dùng.
// Danh hiệu ở `social-titles.ts`. Hợp đồng chung: xem đầu `social.ts`.
import { MONSTER_BY_ID } from "./game";
import { MAP_BY_ID } from "./map";
import { REALMS, stepOf } from "./realms";
import { KIEP_CAP } from "./reincarnation";
import { TOWER_FLOORS } from "./tower";
import {
  SOCIAL_COUNTER_CAP,
  TITLE_ID_RE,
  socialCounterMode,
  socialCounterOf,
  type SoulSocial,
} from "./social-soul";
import { CJK_RE, ID_RE, hasOwn, lenOf } from "./social-util";
import {
  ACHIEVEMENT_GROUPS,
  TITLES,
  TITLE_TEXT_MAX,
  type AchievementGroup,
  type TitleDef,
} from "./social-titles";

export const ACHIEVEMENT_GROUP_LABELS: Readonly<Record<AchievementGroup, string>> = {
  luan_hoi: "Luân hồi",
  tong_mon: "Tông môn",
  nghe: "Nghề",
  trum: "Trùm",
  pk: "Thách đấu",
  kham_pha: "Khám phá",
};

/** Duyên thưởng tối đa của MỘT thành tựu và của TẤT CẢ thành tựu cộng lại (thưởng chỉ là danh hiệu + Duyên nhỏ, KHÔNG đồ / tu vi). */
export const ACHIEVEMENT_DUYEN_MAX = 10;
export const ACHIEVEMENT_DUYEN_TOTAL_MAX = 200;
/** Độ dài tối đa (ký tự) của tên / mô tả thành tựu và chữ danh hiệu. */
export const ACHIEVEMENT_NAME_MAX = 40;
export const ACHIEVEMENT_DESC_MAX = 160;

export interface AchievementDef {
  id: string;
  name: string;
  desc: string;
  group: AchievementGroup;
  /** Đạt khi bộ đếm `counter` (khoá hợp lệ của `socialCounterMode`) >= `atLeast`. */
  cond: { counter: string; atLeast: number };
  reward?: { titleId?: string; duyen?: number };
}

/**
 * Thành tựu (M9.9 #1028: >= 40, gốc Tiên Giới, A viết vì D không chạy; sáu nhóm, mỗi nhóm dùng đúng bộ đếm máy chủ THẬT SỰ cộng). Máy chủ cấp qua MỘT cổng (`trackSocial`, M9.5); `achievementsDue` cho biết thành tựu nào vừa đủ điều kiện.
 */
export const ACHIEVEMENTS: readonly AchievementDef[] = [
  {
    id: "kiep_2",
    name: "Luân Hồi Lần Đầu",
    desc: "Đầu thai sang kiếp thứ hai.",
    group: "luan_hoi",
    cond: { counter: "kiep", atLeast: 2 },
    reward: { titleId: "lh2", duyen: 2 },
  },
  {
    id: "kiep_3",
    name: "Ba Lần Đầu Thai",
    desc: "Bước sang kiếp thứ ba.",
    group: "luan_hoi",
    cond: { counter: "kiep", atLeast: 3 },
    reward: { duyen: 2 },
  },
  {
    id: "kiep_5",
    name: "Năm Kiếp Luân Chuyển",
    desc: "Bước sang kiếp thứ năm: chân linh đã quen đường Hoàng Tuyền.",
    group: "luan_hoi",
    cond: { counter: "kiep", atLeast: 5 },
    reward: { titleId: "lh5", duyen: 3 },
  },
  {
    id: "kiep_10",
    name: "Mười Kiếp Tu Hành",
    desc: "Bước sang kiếp thứ mười.",
    group: "luan_hoi",
    cond: { counter: "kiep", atLeast: 10 },
    reward: { titleId: "l10", duyen: 5 },
  },
  {
    id: "kiep_20",
    name: "Hai Mươi Kiếp",
    desc: "Bước sang kiếp thứ hai mươi: mỗi lần chết là một lần ngộ thêm.",
    group: "luan_hoi",
    cond: { counter: "kiep", atLeast: 20 },
    reward: { duyen: 6 },
  },
  {
    id: "canh_luyen_khi_5",
    name: "Luyện Khí Tầng Năm",
    desc: "Đạt Luyện Khí tầng 5 ở bất kỳ kiếp nào.",
    group: "luan_hoi",
    cond: { counter: "realm_step", atLeast: 5 },
    reward: { duyen: 1 },
  },
  {
    id: "canh_luyen_khi_9",
    name: "Luyện Khí Viên Mãn",
    desc: "Đạt Luyện Khí tầng 9, chạm ngưỡng Trúc Cơ.",
    group: "luan_hoi",
    cond: { counter: "realm_step", atLeast: 9 },
    reward: { duyen: 2 },
  },
  {
    id: "canh_truc_co",
    name: "Trúc Cơ Thành Công",
    desc: "Đột phá lên Trúc Cơ.",
    group: "luan_hoi",
    cond: { counter: "realm_step", atLeast: 10 },
    reward: { titleId: "tc", duyen: 3 },
  },
  {
    id: "canh_truc_co_hau",
    name: "Trúc Cơ Hậu Kỳ",
    desc: "Đạt Trúc Cơ hậu kỳ.",
    group: "luan_hoi",
    cond: { counter: "realm_step", atLeast: 12 },
    reward: { duyen: 2 },
  },
  {
    id: "canh_kim_dan",
    name: "Ngưng Kết Kim Đan",
    desc: "Đột phá lên Kim Đan.",
    group: "luan_hoi",
    cond: { counter: "realm_step", atLeast: 13 },
    reward: { titleId: "kd", duyen: 4 },
  },
  {
    id: "canh_kim_dan_hau",
    name: "Kim Đan Hậu Kỳ",
    desc: "Đạt Kim Đan hậu kỳ.",
    group: "luan_hoi",
    cond: { counter: "realm_step", atLeast: 15 },
    reward: { duyen: 3 },
  },
  {
    id: "canh_nguyen_anh",
    name: "Nguyên Anh Xuất Khiếu",
    desc: "Đột phá lên Nguyên Anh.",
    group: "luan_hoi",
    cond: { counter: "realm_step", atLeast: 16 },
    reward: { titleId: "na", duyen: 5 },
  },
  {
    id: "canh_nguyen_anh_hau",
    name: "Nguyên Anh Hậu Kỳ",
    desc: "Đạt Nguyên Anh hậu kỳ.",
    group: "luan_hoi",
    cond: { counter: "realm_step", atLeast: 18 },
    reward: { duyen: 4 },
  },
  {
    id: "canh_hoa_than",
    name: "Hóa Thần",
    desc: "Đột phá lên Hóa Thần.",
    group: "luan_hoi",
    cond: { counter: "realm_step", atLeast: 19 },
    reward: { titleId: "ht", duyen: 6 },
  },
  {
    id: "tong_nhap",
    name: "Nhập Tông",
    desc: "Gia nhập một tông môn.",
    group: "tong_mon",
    cond: { counter: "sect_level", atLeast: 1 },
    reward: { titleId: "tm1", duyen: 1 },
  },
  {
    id: "tong_cap_2",
    name: "Tông Môn Cấp Hai",
    desc: "Có mặt trong tông môn đạt cấp 2.",
    group: "tong_mon",
    cond: { counter: "sect_level", atLeast: 2 },
    reward: { duyen: 1 },
  },
  {
    id: "tong_cap_3",
    name: "Tông Môn Cấp Ba",
    desc: "Có mặt trong tông môn đạt cấp 3.",
    group: "tong_mon",
    cond: { counter: "sect_level", atLeast: 3 },
    reward: { titleId: "tm3", duyen: 2 },
  },
  {
    id: "tong_cap_4",
    name: "Tông Môn Cấp Bốn",
    desc: "Có mặt trong tông môn đạt cấp 4.",
    group: "tong_mon",
    cond: { counter: "sect_level", atLeast: 4 },
    reward: { duyen: 3 },
  },
  {
    id: "tong_cap_5",
    name: "Tông Môn Cấp Năm",
    desc: "Có mặt trong tông môn đạt cấp 5, cấp cao nhất.",
    group: "tong_mon",
    cond: { counter: "sect_level", atLeast: 5 },
    reward: { titleId: "tm5", duyen: 4 },
  },
  {
    id: "ren_1",
    name: "Mẻ Rèn Đầu Tiên",
    desc: "Rèn thành công một món đồ ở lò rèn.",
    group: "nghe",
    cond: { counter: "craft:forge", atLeast: 1 },
    reward: { duyen: 1 },
  },
  {
    id: "ren_10",
    name: "Mười Mẻ Rèn",
    desc: "Rèn thành công mười lần.",
    group: "nghe",
    cond: { counter: "craft:forge", atLeast: 10 },
    reward: { titleId: "fg10", duyen: 1 },
  },
  {
    id: "ren_50",
    name: "Năm Mươi Mẻ Rèn",
    desc: "Rèn thành công năm mươi lần.",
    group: "nghe",
    cond: { counter: "craft:forge", atLeast: 50 },
    reward: { titleId: "fg50", duyen: 2 },
  },
  {
    id: "dan_1",
    name: "Mẻ Đan Đầu Tiên",
    desc: "Luyện thành công một lò đan.",
    group: "nghe",
    cond: { counter: "craft:alchemy", atLeast: 1 },
    reward: { duyen: 1 },
  },
  {
    id: "dan_10",
    name: "Mười Lò Đan",
    desc: "Luyện đan thành công mười lần.",
    group: "nghe",
    cond: { counter: "craft:alchemy", atLeast: 10 },
    reward: { titleId: "al10", duyen: 1 },
  },
  {
    id: "dan_50",
    name: "Năm Mươi Lò Đan",
    desc: "Luyện đan thành công năm mươi lần.",
    group: "nghe",
    cond: { counter: "craft:alchemy", atLeast: 50 },
    reward: { titleId: "al50", duyen: 2 },
  },
  {
    id: "phu_1",
    name: "Lá Phù Đầu Tiên",
    desc: "Chế thành công một lá phù.",
    group: "nghe",
    cond: { counter: "craft:talisman", atLeast: 1 },
    reward: { duyen: 1 },
  },
  {
    id: "phu_10",
    name: "Mười Lá Phù",
    desc: "Chế phù thành công mười lần.",
    group: "nghe",
    cond: { counter: "craft:talisman", atLeast: 10 },
    reward: { titleId: "tl10", duyen: 1 },
  },
  {
    id: "phu_50",
    name: "Năm Mươi Lá Phù",
    desc: "Chế phù thành công năm mươi lần.",
    group: "nghe",
    cond: { counter: "craft:talisman", atLeast: 50 },
    reward: { titleId: "tl50", duyen: 2 },
  },
  {
    id: "trum_mang_1",
    name: "Hạ Xích Mãng",
    desc: "Hạ gục Xích Mãng một lần.",
    group: "trum",
    cond: { counter: "boss:mang", atLeast: 1 },
    reward: { titleId: "tr1" },
  },
  {
    id: "trum_mang_5",
    name: "Xích Mãng Năm Lần",
    desc: "Hạ gục Xích Mãng năm lần.",
    group: "trum",
    cond: { counter: "boss:mang", atLeast: 5 },
    reward: { duyen: 1 },
  },
  {
    id: "trum_mang_20",
    name: "Khắc Tinh Xích Mãng",
    desc: "Hạ gục Xích Mãng hai mươi lần.",
    group: "trum",
    cond: { counter: "boss:mang", atLeast: 20 },
    reward: { titleId: "tr2", duyen: 2 },
  },
  {
    id: "trum_giao_1",
    name: "Hạ Hắc Giao",
    desc: "Hạ gục Hắc Giao một lần.",
    group: "trum",
    cond: { counter: "boss:hac_giao", atLeast: 1 },
    reward: { titleId: "tr3", duyen: 2 },
  },
  {
    id: "trum_giao_5",
    name: "Hắc Giao Năm Lần",
    desc: "Hạ gục Hắc Giao năm lần.",
    group: "trum",
    cond: { counter: "boss:hac_giao", atLeast: 5 },
    reward: { duyen: 2 },
  },
  {
    id: "trum_giao_20",
    name: "Khắc Tinh Hắc Giao",
    desc: "Hạ gục Hắc Giao hai mươi lần.",
    group: "trum",
    cond: { counter: "boss:hac_giao", atLeast: 20 },
    reward: { titleId: "tr4", duyen: 3 },
  },
  {
    id: "trum_han_1",
    name: "Hạ Thiên Hàn Vương",
    desc: "Hạ gục Thiên Hàn Vương một lần.",
    group: "trum",
    cond: { counter: "boss:thien_han_vuong", atLeast: 1 },
    reward: { titleId: "tr5", duyen: 3 },
  },
  {
    id: "trum_han_5",
    name: "Thiên Hàn Vương Năm Lần",
    desc: "Hạ gục Thiên Hàn Vương năm lần.",
    group: "trum",
    cond: { counter: "boss:thien_han_vuong", atLeast: 5 },
    reward: { duyen: 3 },
  },
  {
    id: "trum_yeu_1",
    name: "Hạ Linh Hư Yêu Vương",
    desc: "Hạ gục Linh Hư Yêu Vương một lần.",
    group: "trum",
    cond: { counter: "boss:yeu_vuong", atLeast: 1 },
    reward: { titleId: "tr6", duyen: 3 },
  },
  {
    id: "trum_yeu_5",
    name: "Yêu Vương Năm Lần",
    desc: "Hạ gục Linh Hư Yêu Vương năm lần.",
    group: "trum",
    cond: { counter: "boss:yeu_vuong", atLeast: 5 },
    reward: { titleId: "tr7", duyen: 3 },
  },
  {
    id: "sk_trum_1",
    name: "Hợp Lực Hạ Trùm",
    desc: "Đóng góp đủ ngưỡng nhận thưởng trong một trận trùm thế giới.",
    group: "trum",
    cond: { counter: "world_boss_joined", atLeast: 1 },
    reward: { titleId: "hl", duyen: 2 },
  },
  {
    id: "sk_trum_5",
    name: "Năm Trận Trùm Thế Giới",
    desc: "Đóng góp đủ ngưỡng nhận thưởng trong năm trận trùm thế giới.",
    group: "trum",
    cond: { counter: "world_boss_joined", atLeast: 5 },
    reward: { duyen: 3 },
  },
  {
    id: "sk_trum_20",
    name: "Hai Mươi Trận Trùm",
    desc: "Đóng góp đủ ngưỡng nhận thưởng trong hai mươi trận trùm thế giới.",
    group: "trum",
    cond: { counter: "world_boss_joined", atLeast: 20 },
    reward: { duyen: 4 },
  },
  {
    id: "sk_top_1",
    name: "Đứng Đầu Bảng Trùm",
    desc: "Vào nhóm đóng góp nhiều nhất của một trận trùm thế giới.",
    group: "trum",
    cond: { counter: "world_boss_top", atLeast: 1 },
    reward: { titleId: "tp", duyen: 3 },
  },
  {
    id: "sk_top_5",
    name: "Năm Lần Đứng Đầu",
    desc: "Vào nhóm đóng góp nhiều nhất của năm trận trùm thế giới.",
    group: "trum",
    cond: { counter: "world_boss_top", atLeast: 5 },
    reward: { duyen: 3 },
  },
  {
    id: "pk_thang_1",
    name: "Trận Thắng Đầu",
    desc: "Thắng một trận thách đấu.",
    group: "pk",
    cond: { counter: "pk_won", atLeast: 1 },
    reward: { duyen: 1 },
  },
  {
    id: "pk_thang_10",
    name: "Mười Trận Thắng",
    desc: "Thắng mười trận thách đấu.",
    group: "pk",
    cond: { counter: "pk_won", atLeast: 10 },
    reward: { titleId: "pk10", duyen: 1 },
  },
  {
    id: "pk_thang_50",
    name: "Năm Mươi Trận Thắng",
    desc: "Thắng năm mươi trận thách đấu.",
    group: "pk",
    cond: { counter: "pk_won", atLeast: 50 },
    reward: { titleId: "pk50", duyen: 2 },
  },
  {
    id: "pk_thang_100",
    name: "Trăm Trận Thắng",
    desc: "Thắng một trăm trận thách đấu.",
    group: "pk",
    cond: { counter: "pk_won", atLeast: 100 },
    reward: { titleId: "pkh", duyen: 3 },
  },
  {
    id: "pk_thua_1",
    name: "Nếm Mùi Bại",
    desc: "Thua một trận thách đấu: ai cũng phải qua lần đầu.",
    group: "pk",
    cond: { counter: "pk_lost", atLeast: 1 },
  },
  {
    id: "pk_thua_10",
    name: "Bại Mà Không Nản",
    desc: "Thua mười trận thách đấu nhưng vẫn quay lại võ đài.",
    group: "pk",
    cond: { counter: "pk_lost", atLeast: 10 },
    reward: { titleId: "pkbk", duyen: 1 },
  },
  {
    id: "pk_thua_50",
    name: "Rèn Qua Thất Bại",
    desc: "Thua năm mươi trận thách đấu.",
    group: "pk",
    cond: { counter: "pk_lost", atLeast: 50 },
    reward: { duyen: 1 },
  },
  {
    id: "den_lac_ha",
    name: "Nhập Thế Lạc Hà",
    desc: "Lần đầu bước vào Lạc Hà Trấn.",
    group: "kham_pha",
    cond: { counter: "map:lac_ha", atLeast: 1 },
  },
  {
    id: "den_hac_phong",
    name: "Đặt Chân Hắc Phong",
    desc: "Lần đầu tới Hắc Phong Lĩnh.",
    group: "kham_pha",
    cond: { counter: "map:hac_phong", atLeast: 1 },
    reward: { titleId: "kp2", duyen: 1 },
  },
  {
    id: "den_am_suong",
    name: "Đặt Chân Âm Sương",
    desc: "Lần đầu tới Âm Sương Trạch.",
    group: "kham_pha",
    cond: { counter: "map:am_suong", atLeast: 1 },
    reward: { titleId: "kp1", duyen: 1 },
  },
  {
    id: "den_han_van",
    name: "Đặt Chân Hàn Vân",
    desc: "Lần đầu tới Hàn Vân Lĩnh.",
    group: "kham_pha",
    cond: { counter: "map:han_van", atLeast: 1 },
    reward: { titleId: "kp3", duyen: 2 },
  },
  // Mốc tầng phụ Vô Nhai Uyên (#2028 đợt 1, lấy ý từ Vạn Kiếp `thanh_tuu.vo_nhai_uyen_4/16/32`): ba mốc chêm vào khe 4/16/32 của bộ đếm `tower` (tầng cao nhất đã thắng, max — máy chủ ghi khi thắng tầng, `WorldRoom.ts`). Chỉ điền khe còn trống, KHÔNG trùng mốc 10/20/30/40 đã có.
  {
    id: "thap_4",
    name: "Vượt Thủ Quan",
    desc: "Phá thủ môn ở tầng bốn Vô Nhai Uyên, mở lối xuống vực sâu tàn hồn.",
    group: "kham_pha",
    cond: { counter: "tower", atLeast: 4 },
    reward: { titleId: "vn4", duyen: 1 },
  },
  {
    id: "thap_16",
    name: "Khắc Tên Uyên Bia",
    desc: "Đạt tầng mười sáu Vô Nhai Uyên: đã sâu trong nửa tháp dưới, tên bạn được khắc lên bia vực.",
    group: "kham_pha",
    cond: { counter: "tower", atLeast: 16 },
    reward: { titleId: "vn16", duyen: 3 },
  },
  {
    id: "thap_32",
    name: "Đáy Chưa Thấy",
    desc: "Đạt tầng ba mươi hai Vô Nhai Uyên: giữa nửa tháp trên, quái Hóa Thần vẫn canh giữ, mà đáy vực vẫn chưa thấy.",
    group: "kham_pha",
    cond: { counter: "tower", atLeast: 32 },
    reward: { titleId: "vn32", duyen: 4 },
  },
  // Mốc tầng Vô Nhai Uyên (issue #2055 lát T4.2): bộ đếm `tower` = tầng cao nhất đã thắng (max, máy chủ ghi khi thắng tầng, `WorldRoom.ts`); bốn mốc 10/20/30/40, mỗi mốc thưởng một danh hiệu `vn*`.
  {
    id: "thap_10",
    name: "Mười Tầng Đầu",
    desc: "Đạt tầng mười Vô Nhai Uyên: bước đầu chinh phục ngọn tháp giam tàn hồn dưới vực sâu.",
    group: "kham_pha",
    cond: { counter: "tower", atLeast: 10 },
    reward: { titleId: "vn10", duyen: 2 },
  },
  {
    id: "thap_20",
    name: "Nửa Tháp Dưới",
    desc: "Đạt tầng hai mươi Vô Nhai Uyên: hoàn tất nửa tháp dưới đầy cựu chiến binh cổ xưa.",
    group: "kham_pha",
    cond: { counter: "tower", atLeast: 20 },
    reward: { titleId: "vn20", duyen: 3 },
  },
  {
    id: "thap_30",
    name: "Ba Mươi Tầng",
    desc: "Đạt tầng ba mươi Vô Nhai Uyên: tiến vào nửa tháp trên, nơi quái Hóa Thần canh giữ.",
    group: "kham_pha",
    cond: { counter: "tower", atLeast: 30 },
    reward: { titleId: "vn30", duyen: 4 },
  },
  {
    id: "thap_40",
    name: "Tột Đỉnh Tháp",
    desc: "Đạt tầng bốn mươi Vô Nhai Uyên: chinh phục trọn ngọn tháp, siêu thoát muôn nghìn tàn hồn.",
    group: "kham_pha",
    cond: { counter: "tower", atLeast: 40 },
    reward: { titleId: "vn40", duyen: 5 },
  },
  // Ba lựa chọn cuối của truyện (chương 10, #1703 lát 10-E): bộ đếm `choice:<id>` đặt = 1 bởi máy chủ khi chọn (`final-choice.ts`); chỉ danh hiệu, KHÔNG Duyên (thưởng truyện đi qua `grantRewards`).
  {
    id: "fc_phong_tiep",
    name: "Người Giữ Cửa",
    desc: "Chọn phong tiếp cánh cửa trời ở cuối chương 10.",
    group: "luan_hoi",
    cond: { counter: "choice:phong_tiep", atLeast: 1 },
    reward: { titleId: "fcp" },
  },
  {
    id: "fc_mo_ra",
    name: "Người Mở Cửa",
    desc: "Chọn mở cánh cửa trời ở cuối chương 10.",
    group: "luan_hoi",
    cond: { counter: "choice:mo_ra", atLeast: 1 },
    reward: { titleId: "fcm" },
  },
  {
    id: "fc_dung_nhin",
    name: "Người Đứng Nhìn",
    desc: "Chọn đứng nhìn, để kẻ khác chọn số phận cánh cửa trời.",
    group: "luan_hoi",
    cond: { counter: "choice:dung_nhin", atLeast: 1 },
    reward: { titleId: "fcd" },
  },
];

// `/* @__PURE__ */` CẢ HAI chỗ (`Object.fromEntries` và `.map`): Rollup coi cả hai là có hiệu ứng phụ (`.map` trên mảng ~500 phần tử cũng vậy), nên thiếu chú thích thì module này bị ép vào gói KHỞI ĐỘNG dù ở đó không ai dùng bảng (#2425; `social-split.test.ts` canh).
export const ACHIEVEMENT_BY_ID: Readonly<Record<string, AchievementDef>> =
  /* @__PURE__ */ Object.fromEntries(/* @__PURE__ */ ACHIEVEMENTS.map((a) => [a.id, a]));

/** Tra thành tựu theo id BẤT KỲ (id từ file lưu / client): thuộc tính RIÊNG, `ACHIEVEMENT_BY_ID["constructor"]` không phải `undefined` nên đừng tra trực tiếp. */
export function achievementOf(id: unknown): AchievementDef | undefined {
  return typeof id === "string" && hasOwn(ACHIEVEMENT_BY_ID, id)
    ? ACHIEVEMENT_BY_ID[id]
    : undefined;
}

/** Bậc cảnh giới cao nhất có thật (`stepOf` của bậc cuối). */
function maxRealmStep(): number {
  const last = REALMS[REALMS.length - 1];
  return stepOf(REALMS.length - 1, last.tiers.length - 1);
}

/** Id đuôi của khoá bộ đếm có thật không (họ `boss:` / `map:`; `craft:` chỉ kiểm văn phạm vì bảng nghề do D / E thêm dần). Trả lý do lỗi hoặc `null`. */
function counterTargetProblem(counter: string): string | null {
  const i = counter.indexOf(":");
  if (i < 0) return null;
  const fam = counter.slice(0, i);
  const id = counter.slice(i + 1);
  if (fam === "boss") {
    const mk = hasOwn(MONSTER_BY_ID, id) ? MONSTER_BY_ID[id] : undefined;
    return mk && mk.boss ? null : `"${counter}": "${id}" không phải loài trùm`;
  }
  if (fam === "map") return hasOwn(MAP_BY_ID, id) ? null : `"${counter}": không có bản đồ "${id}"`;
  return null;
}

/** Kiểm DANH HIỆU (lỗi, rỗng = hợp lệ): id `TITLE_ID_RE` duy nhất, chữ 1-`TITLE_TEXT_MAX` ký tự không chữ Hán, nhóm hợp lệ. */
export function titleViolations(titles: readonly TitleDef[] = TITLES): string[] {
  const bad: string[] = [];
  const ids = new Set<string>();
  const groups: readonly string[] = [...ACHIEVEMENT_GROUPS, "su_kien"];
  for (const t of titles) {
    const at = `danh hiệu "${String(t.id)}"`;
    if (typeof t.id !== "string" || !TITLE_ID_RE.test(t.id))
      bad.push(`${at}: id phải khớp ${String(TITLE_ID_RE)} (ngắn, vào state công khai)`);
    else if (ids.has(t.id)) bad.push(`${at}: id trùng`);
    else ids.add(t.id);
    if (typeof t.text !== "string" || lenOf(t.text) < 1 || lenOf(t.text) > TITLE_TEXT_MAX)
      bad.push(`${at}: chữ phải dài 1-${TITLE_TEXT_MAX} ký tự`);
    else if (CJK_RE.test(t.text)) bad.push(`${at}: có chữ Hán / CJK`);
    if (!groups.includes(t.group)) bad.push(`${at}: nhóm "${String(t.group)}" không hợp lệ`);
  }
  return bad;
}

/**
 * Kiểm THÀNH TỰU (lỗi, rỗng = hợp lệ): id duy nhất đúng văn phạm; tên / mô tả có độ dài hợp lệ, không chữ Hán; nhóm hợp lệ; `cond.counter` là khoá bộ đếm hợp lệ (đuôi `boss:` / `map:` có thật);
 * `atLeast` nguyên dương, đạt được (`kiep` <= `KIEP_CAP`, `realm_step` <= bậc cao nhất, mọi bộ đếm <= `SOCIAL_COUNTER_CAP`); `reward.titleId` có trong `titles`; Duyên mỗi mục <= `ACHIEVEMENT_DUYEN_MAX`
 * và tổng <= `ACHIEVEMENT_DUYEN_TOTAL_MAX`; không hai thành tựu cùng (`counter`, `atLeast`).
 */
export function achievementViolations(
  defs: readonly AchievementDef[] = ACHIEVEMENTS,
  titles: readonly TitleDef[] = TITLES,
): string[] {
  const bad: string[] = [];
  const ids = new Set<string>();
  const conds = new Set<string>();
  const titleIds = new Set(titles.map((t) => t.id));
  let duyen = 0;
  for (const a of defs) {
    const at = `thành tựu "${String(a.id)}"`;
    if (typeof a.id !== "string" || !ID_RE.test(a.id)) bad.push(`${at}: id sai văn phạm`);
    else if (ids.has(a.id)) bad.push(`${at}: id trùng`);
    else ids.add(a.id);
    for (const [f, v, max] of [
      ["tên", a.name, ACHIEVEMENT_NAME_MAX],
      ["mô tả", a.desc, ACHIEVEMENT_DESC_MAX],
    ] as const) {
      if (typeof v !== "string" || lenOf(v) < 1 || lenOf(v) > max)
        bad.push(`${at}: ${f} phải dài 1-${max} ký tự`);
      else if (CJK_RE.test(v)) bad.push(`${at}: ${f} có chữ Hán / CJK`);
    }
    if (!(ACHIEVEMENT_GROUPS as readonly string[]).includes(a.group))
      bad.push(`${at}: nhóm "${String(a.group)}" không hợp lệ`);
    const c = a.cond;
    if (!c || socialCounterMode(c.counter) === null)
      bad.push(`${at}: bộ đếm "${String(c?.counter)}" không hợp lệ`);
    else {
      const prob = counterTargetProblem(c.counter);
      if (prob) bad.push(`${at}: bộ đếm ${prob}`);
      if (!Number.isInteger(c.atLeast) || c.atLeast < 1 || c.atLeast > SOCIAL_COUNTER_CAP)
        bad.push(`${at}: atLeast phải là số nguyên 1-${SOCIAL_COUNTER_CAP}`);
      else {
        if (c.counter === "kiep" && c.atLeast > KIEP_CAP)
          bad.push(`${at}: kiếp ${c.atLeast} vượt KIEP_CAP`);
        if (c.counter === "realm_step" && c.atLeast > maxRealmStep())
          bad.push(`${at}: bậc cảnh giới ${c.atLeast} vượt bậc cao nhất`);
        if (c.counter === "tower" && c.atLeast > TOWER_FLOORS)
          bad.push(`${at}: tầng ${c.atLeast} vượt TOWER_FLOORS (${TOWER_FLOORS})`);
        const ck = `${c.counter}>=${c.atLeast}`;
        if (conds.has(ck)) bad.push(`${at}: trùng điều kiện (${ck}) với thành tựu khác`);
        conds.add(ck);
      }
    }
    const r = a.reward;
    if (r?.titleId !== undefined && !titleIds.has(r.titleId))
      bad.push(`${at}: danh hiệu thưởng "${r.titleId}" không có`);
    if (r?.duyen !== undefined) {
      if (!Number.isInteger(r.duyen) || r.duyen < 0 || r.duyen > ACHIEVEMENT_DUYEN_MAX)
        bad.push(`${at}: Duyên thưởng phải là số nguyên 0-${ACHIEVEMENT_DUYEN_MAX}`);
      else duyen += r.duyen;
    }
  }
  if (duyen > ACHIEVEMENT_DUYEN_TOTAL_MAX)
    bad.push(`tổng Duyên thưởng ${duyen} vượt ${ACHIEVEMENT_DUYEN_TOTAL_MAX}`);
  return bad;
}

/** Thành tựu đủ điều kiện mà CHƯA có trong `social.ach` (thứ tự theo `defs`). Thuần: máy chủ cấp qua `socialGrant`. */
export function achievementsDue(
  social: SoulSocial | undefined,
  defs: readonly AchievementDef[] = ACHIEVEMENTS,
): AchievementDef[] {
  return defs.filter(
    (a) =>
      !(social && hasOwn(social.ach, a.id)) &&
      socialCounterOf(social, a.cond.counter) >= a.cond.atLeast,
  );
}

/** Tiến độ một thành tựu theo bộ đếm: `{ have, need, done }` (client tự tính từ `ACHIEVEMENTS` + `achievements.counters`). */
export function achievementProgress(
  a: AchievementDef,
  counters: Readonly<Record<string, number>>,
  ach: Readonly<Record<string, string>>,
): { have: number; need: number; done: boolean } {
  const have = hasOwn(counters, a.cond.counter)
    ? Math.min(counters[a.cond.counter], a.cond.atLeast)
    : 0;
  return { have, need: a.cond.atLeast, done: hasOwn(ach, a.id) };
}

/** Client -> server: đeo danh hiệu `id` (phải đã mở) hoặc gỡ (`null`). */
export interface TitleSetMsg {
  id: string | null;
}

/** Đọc `titleSet`: `{ id }` với `id` đúng `TITLE_ID_RE` hoặc `null`; sai kiểu -> `undefined` (bỏ tin). Kiểm "đã mở" là việc của máy chủ. */
export function parseTitleSet(raw: unknown): TitleSetMsg | undefined {
  if (raw === null || typeof raw !== "object") return undefined;
  const id = (raw as { id?: unknown }).id;
  if (id === null) return { id: null };
  return typeof id === "string" && TITLE_ID_RE.test(id) ? { id } : undefined;
}

/** Server -> client (chỉ chủ): đúng `Soul.social` rút gọn, KHÔNG kèm định nghĩa. */
export interface AchievementsMsg {
  ach: Record<string, string>;
  counters: Record<string, number>;
  title: string | null;
}

/** Server -> client (chỉ chủ): vừa đạt thành tựu `id`. */
export interface AchievementNewMsg {
  id: string;
}
