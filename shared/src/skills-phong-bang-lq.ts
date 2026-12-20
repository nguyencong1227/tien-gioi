// Chiêu thức tồn kho đợt 5 (#2039, Dev D): ba công pháp Luyện Khí hệ Phong / Băng cg0 -> reqRealm 1, phẩm 2 -> grade 0 (Hoàng) + rarity 1
// (sách BÁN ở cửa hàng Luyện Khí, `books.ts` `SHOP_BOOK_IDS`, KHÔNG rơi quái nên KHÔNG đụng drop / can-bang quái). Tệp riêng theo đợt để PR
// của D không đụng `skills-khac.ts` (A, CT8/CT9) hay `skills-bang-tc.ts` (đợt 4). Tên + mô tả NGUYÊN VĂN từ nguồn (`content-ClG6Ha-i.json`),
// KHÔNG có tên riêng của Vạn Kiếp. Cả ba là kỹ thuật THỤ ĐỘNG nguồn (`bi_dong` toc_do / than_phap) -> chuyển thành chiêu TỰ BUFF chủ động
// (tiền lệ `quy_anh_me_tung`): vai thủ / tăng ích / hồi, mult 0. Số là SỐ KHỞI ĐIỂM, chốt bằng `skills-dps.test.ts` (self-buff đo ~0,96× chỉ chém).
// Chuyển nguồn (docs/NGUON_NOI_DUNG.md mục 3): `canh_gioi n → reqRealm n+1`; `pham_cap 1-2 → grade 0 + rarity 1`; `gia → price`.
import type { SkillDef } from "./skills";

import { skillEffect } from "./skill-kit";

export const SKILLS_PHONG_BANG_LQ: readonly SkillDef[] = [
  {
    // Âm Hàn Quyết -> chiêu "Âm Hàn Quyết": dẫn hàn khí theo kinh mạch bọc thân, đao kiếm đến gần cũng lạnh mà trượt đi. Nguồn cg0 pham2, bi_dong toc_do 0,13, hệ băng.
    // Vai thủ: hộ thể (shield) như kim_chung_trao / bang_co_ngoc_cot; fx aura_water (băng thuộc thủy).
    id: "am_han_quyet",
    name: "Âm Hàn Quyết",
    bookName: "Âm Hàn Quyết",
    desc: "Dẫn hàn khí theo kinh mạch. Người thường luyện thì tay chân lạnh buốt; người mang băng linh căn thì như cá gặp nước, đao kiếm đến gần cũng lạnh mà trượt đi.",
    element: "bang",
    shape: "self",
    cooldown: 7000,
    mpPct: 0.08,
    range: 0,
    mult: 0,
    effects: [skillEffect("shield", 4, 0.25, 1)],
    reqRealm: 1,
    reqTier: 0,
    rarity: 1,
    price: 80,
    fx: "aura_water",
    style: "ho_the",
    grade: 0,
  },
  {
    // Ngự Phong Quyết -> chiêu "Ngự Phong Quyết": khẩu quyết nương gió mà thổ nạp, hít vào gió đẩy lưng, bước chân nhẹ như lá bay. Nguồn cg0 pham2, bi_dong chi_so than_phap 1, hệ phong.
    // Vai tăng ích: tự tăng tốc (haste) như quy_anh_me_tung; fx aura_wind.
    id: "ngu_phong_quyet",
    name: "Ngự Phong Quyết",
    bookName: "Ngự Phong Quyết",
    desc: "Khẩu quyết nương gió mà thổ nạp. Hít vào là gió đẩy lưng, bước chân nhẹ như lá bay; gió lặng thì linh khí cũng chậm. Sách chép tay, lề đầy chữ người trước sửa.",
    element: "phong",
    shape: "self",
    cooldown: 6000,
    mpPct: 0.07,
    range: 0,
    mult: 0,
    effects: [skillEffect("haste", 3, 0.2, 1)],
    reqRealm: 1,
    reqTier: 0,
    rarity: 1,
    price: 65,
    fx: "aura_wind",
    style: "than_phap",
    grade: 0,
  },
  {
    // Phong Nguyệt Quyết -> chiêu "Phong Nguyệt Quyết": tâm pháp chép sau tấm thiếp mời uống rượu ngắm trăng, luyện thành đi đâu cũng gặp may. Nguồn cg0 pham2, bi_dong toc_do 0,12 + khi_van, hệ phong.
    // Vai hồi: tự tăng tốc + hồi nhẹ (haste + regen, "gặp may" -> vết thương tự lành); regen đứng trước roleOf xếp vai `hoi`. fx aura_wind.
    id: "phong_nguyet_quyet",
    name: "Phong Nguyệt Quyết",
    bookName: "Phong Nguyệt Quyết",
    desc: "Tâm pháp chép trên mặt sau một tờ thiếp mời uống rượu ngắm trăng. Người luyện đi đâu cũng hay gặp may, vết thương tự lành một chút, nhất là những cuộc gặp tình cờ.",
    element: "phong",
    shape: "self",
    cooldown: 7000,
    mpPct: 0.08,
    range: 0,
    mult: 0,
    effects: [skillEffect("haste", 3, 0.15, 1), skillEffect("regen", 3, 0.04, 1)],
    reqRealm: 1,
    reqTier: 0,
    rarity: 1,
    price: 90,
    fx: "aura_wind",
    style: "quyet",
    grade: 0,
  },
];
