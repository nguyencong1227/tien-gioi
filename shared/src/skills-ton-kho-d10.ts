// Chiêu tồn kho ĐỢT 10 (#2039): ba chiêu `none` (vô sắc) lấp ba ô ZERO còn lại của hệ vô sắc ở cảnh giới cao — none r7 (Hợp Thể), r8 (Đại Thừa), r9 (Độ Kiếp).
// Lưu ý phạm vi: VKTT `cong_phap` chỉ tới `canh_gioi` 5 (-> `reqRealm` 6), KHÔNG thể lấp BẤT KỲ ô cảnh giới cao nào (đều ở r7-r9, vượt tầm nguồn — xem `skills-ton-kho-d9.ts`).
// Ba chiêu này là chiêu GỐC Tiên Giới (id ở `ORIGINAL_SKILL_IDS`, `client/src/credits.test.ts`), KHÔNG lấy từ nguồn, theo tiền lệ #1663 (Hợp Thể) / #1703 (Đại Thừa + Độ Kiếp):
// chủ đề hư không / hồn ma (hệ `none` = vô sắc), lấy hình đã có trong game (cone / zone / ground) và hiệu ứng cũ (stun / weaken / sunder — đã chứng minh qua E2E) nên KHÔNG cần hình / e2e mới.
// Sách rarity 3 nên CHỈ rơi từ quái / trùm bậc hợp cảnh giới (`items.ts` `DROP_TABLES` + `book-drop-realm.test.ts`), KHÔNG bán shop.
// Số là số KHỞI ĐIỂM, chốt bằng `server/src/balance/skills-dps.test.ts` (lệch khung thì chỉnh `mult` / `cooldown`, đừng nới khung `SKILL_MULT_CAP`): r7 = 4,6/9, r8 = 4,8/10, r9 = 5,0/11.
import type { SkillDef } from "./skills";
import { skillEffect } from "./skill-kit";

export const SKILLS_TON_KHO_D10: readonly SkillDef[] = [
  {
    // none r7 (Hợp Thể): Huyền Hồn Trú Mộ — một thức chiêu hồn, hồn ma trú mộ lao ra hình nón cắn vào hồn kẻ trúng, choáng một nhịp. `dang cong` + khống chế.
    id: "huyen_hon_tru_mo",
    name: "Huyền Hồn Trú Mộ",
    bookName: "Huyền Hồn Kinh",
    desc: "Kinh chép cách gọi hồn ma trú trong mộ cũ ra trợ chiến. Vung tay, một luồng hồn khí hình nón lao tới cắn vào hồn kẻ trúng, choáng chúng một nhịp trước khi tan vào bóng.",
    element: "none",
    shape: "cone",
    cooldown: 7500,
    mpPct: 0.15,
    range: 110,
    arc: Math.PI * 0.5,
    mult: 3.0,
    effects: [skillEffect("stun", 0.5, 0, 0.6)],
    reqRealm: 7,
    reqTier: 0,
    rarity: 3,
    price: 3100,
    fx: "claw_metal",
    style: "quyen",
    grade: 2,
  },
  {
    // none r8 (Đại Thừa): Vọng Xuyên Hư Mộ — mở một vùng hư không dưới chân kẻ địch, hồn khí tràn ra làm tay chân mềm đi, giáp mỏng dần theo từng nhịp. `dang zone` + khống chế/debuff.
    id: "vong_xuyen_hu_mo",
    name: "Vọng Xuyên Hư Mộ",
    bookName: "Hư Mộ Kinh",
    desc: "Kinh dạy mở một nấm mộ hư không dưới chân kẻ địch. Hồn khí tràn ra từ đất, ai đứng trong đó tay vung ra mềm đi, lớp giáp ngoài mỏng dần theo từng nhịp thở.",
    element: "none",
    shape: "zone",
    cooldown: 10000,
    mpPct: 0.18,
    range: 120,
    reach: 140,
    durationMs: 6000,
    tickMs: 1000,
    mult: 0.9,
    effects: [skillEffect("weaken", 3, 0.25, 0.7), skillEffect("sunder", 3, 0.15, 0.6)],
    reqRealm: 8,
    reqTier: 0,
    rarity: 3,
    price: 3600,
    fx: "zone",
    style: "quyet",
    grade: 2,
  },
  {
    // none r9 (Độ Kiếp): Minh Không Diệt Hồn — dẫn hồn diệt về một điểm, mặt đất nứt thành hố hồn, kẻ đứng trúng tan hồn tại chỗ. `dang ground` + sát thương cao.
    id: "minh_khong_miet_hon",
    name: "Minh Không Diệt Hồn",
    bookName: "Minh Không Quyết",
    desc: "Quyết dẫn một luồng hồn diệt về đúng chỗ mình chỉ. Mặt đất nứt ra thành hố hồn sáng rực, kẻ đứng trúng bị diệt hồn tại chỗ, chỉ còn lại áo quần rơi xuống.",
    element: "none",
    shape: "ground",
    cooldown: 10500,
    mpPct: 0.19,
    range: 100,
    reach: 120,
    mult: 4.0,
    effects: [skillEffect("stun", 0.7, 0, 0.8), skillEffect("sunder", 3, 0.15, 0.6)],
    reqRealm: 9,
    reqTier: 0,
    rarity: 3,
    price: 4300,
    fx: "ground_earth",
    style: "chuong",
    grade: 2,
  },
];
