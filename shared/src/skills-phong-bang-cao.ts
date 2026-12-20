// Chiêu tồn kho ĐỢT 6 (#2039): chiêu hệ Phong / Băng cảnh giới cao (reqRealm 5-6) lấy từ công pháp Vạn Kiếp Tu Tiên `canh_gioi` 4-5
// (ánh xạ `canh_gioi` n -> `reqRealm` n + 1), lấp đúng ba ô hệ mỏng còn ZERO trong ma trận element×reqRealm: phong r5, bang r5, phong r6.
// Ba chiêu là ba ứng viên SẠCH (chưa trong `docs/NGUON_NOI_DUNG.md` mục 3, KHÔNG trùng id) ưu tiên theo ô trống; mỗi ô một chiêu khác biệt cơ chế.
// Chỉ `cuu_thien_cuong_phong` có chiêu chủ động trong nguồn (spread + haste đồng đội); hai chiêu kia nguồn chỉ `bi_dong` nên chiêu do nhóm đặt
// (tiền lệ `thai_am_han_vuc`). Sách rarity 3 nên RƠI từ quái bậc 5-6 hợp cảnh giới (`items.ts` DROP_TABLES + `book-drop-realm.test.ts`), KHÔNG bán cửa hàng.
// Mô tả giữ NGUYÊN VĂN nguồn, KHÔNG tên riêng của Vạn Kiếp (đã tránh `huyen_minh_chan_kinh` chứa "Bắc Minh"); khung `SKILL_MULT_CAP[5]=4,1/7`, `[6]=4,4/8`;
// DPS thật chốt bằng `server/src/balance/skills-dps.test.ts`. Số là số KHỞI ĐIỂM, lệch thì chỉnh `mult` / `cooldown`, đừng nới khung.
import type { SkillDef } from "./skills";
import { skillEffect } from "./skill-kit";

export const SKILLS_PHONG_BANG_CAO: readonly SkillDef[] = [
  {
    id: "thanh_minh_phong_kinh",
    name: "Thanh Minh Phong Vũ",
    bookName: "Thanh Minh Phong Kinh",
    desc: "Chép từ gió trên tầng mây cao nhất, nơi chim cũng không bay tới; luyện thành thì thân nhẹ như tơ liễu, gió đổi chiều trước khi họa tới. Vung tay là ba luồng thanh phong xoè ra như vũ, cuốn kẻ địch vào giữa.",
    element: "phong",
    shape: "fan",
    cooldown: 5000,
    mpPct: 0.13,
    range: 130,
    width: 16,
    count: 3,
    arc: Math.PI * 0.5,
    mult: 1.7,
    effects: [],
    reqRealm: 5,
    reqTier: 0,
    rarity: 3,
    price: 2400,
    fx: "aura_wind",
    style: "quyet",
    grade: 2,
  },
  {
    id: "cuu_u_han_ma_kinh",
    name: "Cửu U Hàn Ma Vực",
    bookName: "Cửu U Hàn Ma Kinh",
    desc: "Chép từ vách hang Cửu U, nơi hàn khí lạnh tới đông cả hồn người. Thân luyện cứng như băng đá, lòng cũng lạnh dần. Dồn hàn ma vào đất, một vực băng đen trải ra dưới chân kẻ địch, ai đứng trong đó bước chân nặng như đeo đá.",
    element: "bang",
    shape: "zone",
    cooldown: 7500,
    mpPct: 0.16,
    range: 120,
    reach: 130,
    durationMs: 5000,
    tickMs: 1000,
    mult: 0.95,
    effects: [skillEffect("chill", 3, 0.35, 0.7)],
    reqRealm: 5,
    reqTier: 0,
    rarity: 3,
    price: 2500,
    fx: "zone",
    style: "quyet",
    grade: 2,
  },
  {
    id: "cuu_thien_cuong_phong",
    name: "Cương Phong Liệt Không",
    bookName: "Cửu Thiên Cương Phong",
    desc: "Gió trên chín tầng trời cứng như đao, chim bay lạc vào thành một nắm lông. Dẫn được một sợi xuống, xé không trung thành ba nhát, cả phe theo gió mà ra tay nhanh hơn.",
    element: "phong",
    shape: "fan",
    cooldown: 5000,
    mpPct: 0.15,
    range: 140,
    width: 15,
    count: 3,
    arc: Math.PI * 0.55,
    mult: 1.5,
    // Nguồn (`canh_gioi` 5, `scope: spread` + `haste` `scope: allies`) là haste cho CẢ PHE; khai `ally` để `cast.ts` chia buff tới đồng đội cùng đội trong range px
    // (tiền lệ `bach_thu_khieu_phong`). range 300 px khớp gợi ý A + ví dụ `skills-ct1b.test.ts`; `skill-violations` đòi ally cần hiệu ứng CÓ LỢI → `haste` thoả.
    ally: { range: 300 },
    effects: [skillEffect("haste", 1, 0.3, 1)],
    reqRealm: 6,
    reqTier: 0,
    rarity: 3,
    price: 2600,
    fx: "aura_wind",
    style: "quyet",
    grade: 2,
  },
];
