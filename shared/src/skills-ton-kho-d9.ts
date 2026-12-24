// Chiêu tồn kho ĐỢT 9 (#2039): hai chiêu lấp hai ô `none` (vô sắc) còn ZERO trong ma trận element×reqRealm — none r5, none r6.
// Lưu ý quan trọng: VKTT `cong_phap` chỉ tới `canh_gioi` 5 (-> `reqRealm` 6), nên KHÔNG thể lấp bất kỳ ô element nào còn ZERO (đều ở r7-r9, vượt tầm nguồn);
// riêng các ô `none` r5/r6 lấp được vì hệ `none` của ta = hệ `vo_sac` (vô sắc) của Vạn Kiếp. Hai chiêu này lấy từ `vo_sac` canh_gioi 4-5
// (đã đối chiếu `docs/NGUON_NOI_DUNG.md` mục 3: hai nguồn SẠCH, chưa dùng, KHÔNG trùng id): Vạn Hồn Chú (chú gọi hồn oan, oán khí ăn mòn),
// Khai Thiên Quyền (quyền pháp hoang cổ, một thức đấm thủng mây kiếp). Chỉ tên chiêu / mô tả NGUYÊN VĂN nguồn, KHÔNG chứa tên môn phái / địa danh riêng (Trung Châu...).
// Khung `SKILL_MULT_CAP[5]` (hit 4,1 / total 7) và `[6]` (hit 4,4 / total 8); rarity 3 nên sách CHỈ rơi từ quái bậc hợp cảnh giới (`items.ts` DROP_TABLES + `book-drop-realm.test.ts`),
// KHÔNG bán shop. Hình đều đã có trong game (cone) và hiệu ứng đã chứng minh (poison / stun — cả hai đã E2E từ trước) nên KHÔNG cần hình / e2e mới.
// Số là số KHỞI ĐIỂM, chốt bằng `server/src/balance/skills-dps.test.ts`; lệch thì chỉnh `mult` / `cooldown`, đừng nới khung.
import type { SkillDef } from "./skills";
import { skillEffect } from "./skill-kit";

export const SKILLS_TON_KHO_D9: readonly SkillDef[] = [
  {
    // none r5: Vạn Hồn Chú (canh_gioi 4, pham_cap 6). Chiêu "Oán Hồn Xuy Phong" — chú gọi hồn oan quanh mình xua đi cắn người, oán khí tràn vào lòng kẻ trúng ăn mòn (`dang cong` + `dot` -> cone độc).
    id: "van_hon_chu",
    name: "Oán Hồn Xuy Phong",
    bookName: "Vạn Hồn Chú",
    desc: "Lời chú gọi những hồn oan quẩn quanh thân mà xua đi cắn người. Đọc xong một câu, gió lạnh nổi lên đầy tiếng khóc, oán khí theo đó tràn vào lòng kẻ trúng, ăn mòn từ trong ra.",
    element: "none",
    shape: "cone",
    cooldown: 5500,
    mpPct: 0.14,
    range: 100,
    arc: Math.PI * 0.5,
    mult: 2.2,
    effects: [skillEffect("poison", 3, 0.35, 0.7)],
    reqRealm: 5,
    reqTier: 0,
    rarity: 3,
    price: 1150,
    fx: "claw_metal",
    style: "phu",
    grade: 2,
  },
  {
    // none r6: Khai Thiên Quyền (canh_gioi 5, pham_cap 7). Chiêu "Khai Thiên Nhất Quyền" — quyền pháp hoang cổ chỉ một thức, đấm thủng mây kiếp, một quyền trúng làm kẻ địch choáng (`dang cong` + khống chế).
    id: "khai_thien_quyen",
    name: "Khai Thiên Nhất Quyền",
    bookName: "Khai Thiên Quyền",
    desc: "Quyền pháp của một dòng thể tu thời hoang cổ, chỉ truyền lại một thức. Tương truyền người sáng ra từng đấm thủng mây kiếp, tự tay đánh tan lôi kiếp giáng xuống.",
    element: "none",
    shape: "cone",
    cooldown: 5500,
    mpPct: 0.15,
    range: 110,
    arc: Math.PI * 0.45,
    mult: 3.2,
    effects: [skillEffect("stun", 0.5, 0, 0.6)],
    reqRealm: 6,
    reqTier: 0,
    rarity: 3,
    price: 2600,
    fx: "punch_earth",
    style: "quyen",
    grade: 2,
  },
];
