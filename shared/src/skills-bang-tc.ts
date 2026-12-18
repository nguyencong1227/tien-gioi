// Chiêu thức hệ BĂNG ở Trúc Cơ (reqRealm 2), lát 4 tồn kho (#2039, Dev D): ba công pháp Có chiêu hệ Băng từ nguồn Vạn Kiếp Tu Tiên
// (hop_hoan / luyen_hon / ma_cong.yaml), cg1 -> reqRealm 2, phẩm 3 -> grade 1 (Huyền) + rarity 2. Tệp riêng theo lát để PR của D không
// đụng `skills-khac.ts` (A, CT8/CT9). Tên + mô tả NGUYÊN VĂN từ nguồn (`content-ClG6Ha-i.json`), KHÔNG có tên riêng của Vạn Kiếp.
// Số là SỐ KHỞI ĐIỂM, chốt bằng `skills-dps.test.ts`. Chuyển nguồn (docs/NGUON_NOI_DUNG.md mục 3 / PHAN_CONG_CHIEU_THUC mục 8):
// `canh_gioi n → reqRealm n+1`; `uy x2 → mult` (chỉnh theo DPS thật); `hoi → cd 3000+2000xhoi`; `phi → mpPct`; `pham_cap → grade+rarity`;
// `dang thu → hộ thể (mult 0 + shield)`; `dang cong → cone sát thương`; `dang khong_che → cone khống chế (mult vừa + trạng thái chậm)`.
// `chill` nguồn (tê cóng) -> `skillEffect("chill", lượt, ratio, chance)`. Kinh quyển dựng tự động từ LEARNABLE_SKILLS (books.ts); rơi hiếm từ Xích Mãng (mang).
import type { SkillDef } from "./skills";

import { skillEffect } from "./skill-kit";

export const SKILLS_BANG_TC: readonly SkillDef[] = [
  {
    // Băng Cơ Ngọc Cốt -> chiêu "Băng Cơ Hộ Thể": dập lửa thành lớp băng phủ da, đao kiếm trượt đi. Nguồn cg1 pc3, uy0,9 phi2 hoi1, dang thu, KHÔNG hiệu ứng.
    // Vai thủ (mult 0 + shield hộ thể như long_tuong_ho_the); fx aura_water (băng thuộc thủy).
    id: "bang_co_ngoc_cot",
    name: "Băng Cơ Hộ Thể",
    bookName: "Băng Cơ Ngọc Cốt",
    desc: "Dập lửa trong lòng cho nguội thành một lớp băng mỏng phủ da. Đao kiếm chạm vào trượt đi, kẻ cầm đao cũng thấy tay lạnh buốt.",
    element: "bang",
    shape: "self",
    cooldown: 7000,
    mpPct: 0.16,
    range: 0,
    mult: 0,
    effects: [skillEffect("shield", 4, 0.3, 1)],
    reqRealm: 2,
    reqTier: 0,
    rarity: 2,
    price: 280,
    fx: "aura_water",
    style: "ho_the",
    grade: 1,
  },
  {
    // Hàn Phách Chú -> chiêu "Hàn Phách Tỏa Âm": xả ma niệm thành sương âm, ai đứng trong đó lạnh cứng tới tận hồn. Nguồn cg1 pc3, uy0,52 phi2 hoi0, dang cong, chill 2 lượt.
    id: "han_phach_chu",
    name: "Hàn Phách Tỏa Âm",
    bookName: "Hàn Phách Chú",
    desc: "Xả ma niệm thành một trận sương âm, ai đứng trong đó lạnh cứng tới tận hồn. Chú phải đốt ma niệm mới thành, đốt xong lòng người đọc nhẹ đi một chút.",
    element: "bang",
    shape: "cone",
    cooldown: 3000,
    mpPct: 0.1,
    range: 85,
    arc: Math.PI * 0.5,
    mult: 1.42,
    effects: [skillEffect("chill", 2, 0.1, 0.5)],
    reqRealm: 2,
    reqTier: 0,
    rarity: 2,
    price: 280,
    fx: "fan_ice",
    grade: 1,
  },
  {
    // Câu Hồn Tỏa -> chiêu "Hàn Tỏa Câu Hồn": đốt ma niệm kết xích băng quấn người, siết tới hồn. Nguồn cg1 pc3, uy0,77 phi2 hoi1, dang khong_che, chill 2 lượt.
    // Vai khống chế: mult vừa + tê cóng (chậm), hồi chiêu dài hơn đòn chém thường một chút.
    id: "cau_hon_toa",
    name: "Hàn Tỏa Câu Hồn",
    bookName: "Câu Hồn Tỏa",
    desc: "Đốt ma niệm kết thành xích băng, quấn vào người là siết tới hồn. Kẻ trúng đứng sững, môi tím lại như vừa vớt khỏi sông mùa đông.",
    element: "bang",
    shape: "cone",
    cooldown: 4500,
    mpPct: 0.11,
    range: 90,
    arc: Math.PI * 0.5,
    mult: 1.5,
    effects: [skillEffect("chill", 2, 0.12, 0.55)],
    reqRealm: 2,
    reqTier: 0,
    rarity: 2,
    price: 340,
    fx: "fan_ice",
    grade: 1,
  },
];
