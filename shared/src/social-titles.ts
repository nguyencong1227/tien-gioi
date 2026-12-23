// DANH HIỆU (M9, tách khỏi `social.ts` ở #2425): phần NHỎ mà gói khởi động cần (`titleOf`, `TITLE_BY_ID`); bảng thành tựu ở `social-achievements.ts` (chỉ panel Xã hội nạp lười dùng).
import { hasOwn } from "./social-util";

export const ACHIEVEMENT_GROUPS = [
  "luan_hoi",
  "tong_mon",
  "nghe",
  "trum",
  "pk",
  "kham_pha",
] as const;
export type AchievementGroup = (typeof ACHIEVEMENT_GROUPS)[number];

export const TITLE_TEXT_MAX = 12;

export interface TitleDef {
  /** `TITLE_ID_RE`: ID NGẮN, vào state công khai. */
  id: string;
  /** Chữ hiển thị cạnh đạo hiệu, <= `TITLE_TEXT_MAX` ký tự, không chữ Hán. */
  text: string;
  group: AchievementGroup | "su_kien";
}

/**
 * Danh hiệu (M9.9 #1028: nội dung gốc Tiên Giới do A viết vì D không chạy; không dùng nguồn Vạn Kiếp). Mọi `reward.titleId` của `ACHIEVEMENTS` phải có ở đây (`achievementViolations`).
 */
export const TITLES: readonly TitleDef[] = [
  { id: "lh2", text: "Tái Sinh", group: "luan_hoi" },
  { id: "lh5", text: "Luân Chuyển", group: "luan_hoi" },
  { id: "l10", text: "Vạn Kiếp", group: "luan_hoi" },
  { id: "tc", text: "Trúc Cơ", group: "luan_hoi" },
  { id: "kd", text: "Ngưng Đan", group: "luan_hoi" },
  { id: "na", text: "Xuất Khiếu", group: "luan_hoi" },
  { id: "ht", text: "Hóa Thần", group: "luan_hoi" },
  { id: "tm1", text: "Đồng Môn", group: "tong_mon" },
  { id: "tm3", text: "Trụ Cột", group: "tong_mon" },
  { id: "tm5", text: "Hưng Tông", group: "tong_mon" },
  { id: "fg10", text: "Thợ Rèn", group: "nghe" },
  { id: "fg50", text: "Rèn Sư", group: "nghe" },
  { id: "al10", text: "Luyện Đan", group: "nghe" },
  { id: "al50", text: "Đan Sư", group: "nghe" },
  { id: "tl10", text: "Phù Sư", group: "nghe" },
  { id: "tl50", text: "Phù Tôn", group: "nghe" },
  { id: "tr1", text: "Thợ Săn Trùm", group: "trum" },
  { id: "tr2", text: "Diệt Mãng", group: "trum" },
  { id: "tr3", text: "Trảm Giao", group: "trum" },
  { id: "tr4", text: "Giao Sát", group: "trum" },
  { id: "tr5", text: "Phá Hàn", group: "trum" },
  { id: "tr6", text: "Trảm Yêu", group: "trum" },
  { id: "tr7", text: "Diệt Yêu", group: "trum" },
  { id: "hl", text: "Hợp Lực", group: "trum" },
  { id: "tp", text: "Tiên Phong", group: "trum" },
  { id: "pk10", text: "Đấu Sĩ", group: "pk" },
  { id: "pk50", text: "Kiếm Khách", group: "pk" },
  { id: "pkh", text: "Đài Chủ", group: "pk" },
  { id: "pkbk", text: "Bất Khuất", group: "pk" },
  { id: "kp1", text: "Lữ Khách", group: "kham_pha" },
  { id: "kp2", text: "Phong Trần", group: "kham_pha" },
  { id: "kp3", text: "Tuyết Lữ", group: "kham_pha" },
  // Mốc tầng Vô Nhai Uyên (issue #2055 lát T4.2 + #2028 đợt 1): tháp 40 tầng, bộ đếm `tower` = tầng cao nhất đã thắng. Mốc 10/20/30/40 do A; mốc phụ 4/16/32 lấy ý từ Vạn Kiếp (thanh_tuu.vo_nhai_uyen_*) đổi sang bộ đếm `tower` có thật.
  { id: "vn4", text: "Hạ Quan", group: "kham_pha" },
  { id: "vn10", text: "Đăng Tháp", group: "kham_pha" },
  { id: "vn16", text: "Uyên Bia", group: "kham_pha" },
  { id: "vn20", text: "Xuyên Uyên", group: "kham_pha" },
  { id: "vn30", text: "Diệt Hồn", group: "kham_pha" },
  { id: "vn32", text: "Vực Sâu", group: "kham_pha" },
  { id: "vn40", text: "Siêu Thoát", group: "kham_pha" },
  // Ba lựa chọn cuối của truyện (chương 10, #1703 lát 10-E, `final-choice.ts`): mở khi chọn lần đầu, giữ mãi
  { id: "fcp", text: "Phong Thiên", group: "luan_hoi" },
  { id: "fcm", text: "Khai Thiên", group: "luan_hoi" },
  { id: "fcd", text: "Quan Thiên", group: "luan_hoi" },
];

export const TITLE_BY_ID: Readonly<Record<string, TitleDef>> = Object.fromEntries(
  TITLES.map((t) => [t.id, t]),
);

/** Tra danh hiệu theo id BẤT KỲ (id từ file lưu / client / state người khác): thuộc tính RIÊNG (xem `achievementOf`). */
export function titleOf(id: unknown): TitleDef | undefined {
  return typeof id === "string" && hasOwn(TITLE_BY_ID, id) ? TITLE_BY_ID[id] : undefined;
}
