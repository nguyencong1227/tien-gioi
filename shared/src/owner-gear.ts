// Đồ cho ba ô RIÊNG của chủ (M7.4, #505): hài (`boots`: tốc độ + giáp), ngọc bội (`jade`: khí huyết + linh lực, sau thêm giảm hồi chiêu) và pháp bảo (`treasure`:
// nội tại đặc biệt `TREASURES`, mở từ Kim Đan). Dữ liệu THUẦN, tên và câu chữ của Tiên Giới (không lấy từ nguồn ngoài). Số khởi đầu, M7.9 hiệu chỉnh.
// Bốn bậc hài / ngọc bội theo cảnh giới (Luyện Khí hậu kỳ, Trúc Cơ, Kim Đan sơ, Kim Đan hậu): chỉ số tăng đều theo bậc (test `recipes.test.ts` giữ). Chỉ import KIỂU
// từ `items.ts` (không import giá trị: `items.ts` nạp tệp này vào `ITEMS`, import giá trị sẽ thành vòng).
import type { ItemDef } from "./items";

const equip = (
  id: string,
  name: string,
  rarity: ItemDef["rarity"],
  desc: string,
  color: number,
  e: NonNullable<ItemDef["equip"]>,
): ItemDef => ({ id, name, type: "equip", stack: 1, rarity, desc, equip: e, color });

export const OWNER_GEAR_ITEMS: ItemDef[] = [
  // ---------- Hài: tốc độ + giáp ----------
  equip("ho_bo_ngoa", "Hổ Bộ Ngoa", 1, "Hài da hổ, bước chân nhẹ hẳn.", 0x8a6a3a, {
    slot: "boots",
    stats: { speed: 8, guard: 2 },
    reqRealm: 1,
    reqTier: 6,
  }),
  equip("mang_hanh_ngoa", "Mãng Hành Ngoa", 2, "Hài vảy mãng, trườn nhanh mà vững.", 0x4f7a3c, {
    slot: "boots",
    stats: { speed: 12, guard: 3 },
    reqRealm: 2,
    reqTier: 0,
  }),
  equip("suong_van_ngoa", "Sương Vân Ngoa", 3, "Hài lông sương, đạp mây mà đi.", 0x8fb0c8, {
    slot: "boots",
    stats: { speed: 16, guard: 4 },
    reqRealm: 3,
    reqTier: 0,
  }),
  equip("giao_anh_ngoa", "Giao Ảnh Ngoa", 4, "Hài vảy giao, thoắt ẩn thoắt hiện.", 0x2e5a7a, {
    slot: "boots",
    stats: { speed: 20, guard: 5 },
    reqRealm: 3,
    reqTier: 2,
  }),
  // Bộ IV (Nguyên Anh sơ kỳ, M7.5c; độ hiếm 4 vì thang độ hiếm không giảm theo bậc): tốc độ / giáp tăng đều theo bậc (8, 12, 16, 20 -> 24; 2, 3, 4, 5 -> 6)
  equip(
    "tuyet_hanh_ngoa",
    "Tuyết Hành Ngoa",
    4,
    "Hài lót lông tuyết, đạp băng như đi trên đất bằng.",
    0x9cc0dc,
    {
      slot: "boots",
      stats: { speed: 24, guard: 6 },
      reqRealm: 4,
      reqTier: 0,
    },
  ),
  // Bộ V (Hóa Thần sơ kỳ, D1 #1466 lát D2): rèn ở thợ rèn Mặc Lão Thiết (`tho_ren_uy_van`, Uy Vân Kinh) từ Huyết Ảnh Tinh + Tủy Phi Cương. Giáp +1 theo bậc; TỐC ĐỘ GIỮ +24 như bộ IV
  // (`docs/KHUNG_HOA_THAN.md` mục 4.2: tốc độ không tăng thêm sau Nguyên Anh, tăng nữa làm lệch dự đoán di chuyển)
  equip(
    "huyet_anh_ngoa",
    "Huyết Ảnh Ngoa",
    4,
    "Hài thêu chỉ đỏ sẫm, bước đi để lại một vệt bóng chạy theo sau.",
    0xa83a48,
    {
      slot: "boots",
      stats: { speed: 24, guard: 7 },
      reqRealm: 5,
      reqTier: 0,
    },
  ),
  // Bộ VI (Luyện Hư sơ kỳ, #1663 lát 7-B1): rèn ở thợ rèn Hải Lão Thiết (`tho_ren_ben_vong_xuyen`, Bến Vong Xuyên) từ gân giao hàn + xác trầm hồ. Giáp +1 theo bậc; TỐC ĐỘ GIỮ +24 như bộ IV / V
  // (`docs/KHUNG_HOA_THAN.md` mục 4.2: tốc độ không tăng thêm sau Nguyên Anh)
  equip(
    "trieu_hanh_ngoa",
    "Triều Hành Ngoa",
    4,
    "Hài bện bằng gân giao hàn, đạp bùn triều mà không lún, nước rút tới đâu chân tới đó.",
    0x4f8aa0,
    {
      slot: "boots",
      stats: { speed: 24, guard: 8 },
      reqRealm: 6,
      reqTier: 0,
    },
  ),
  // Bộ VII (Hợp Thể sơ kỳ, #1663 lát 8-B1): rèn ở thợ rèn Sa Lão Thiết (`tho_ren_vong_quan`, Vọng Quan) từ nang độc hạt + kim đuôi cát. Giáp +1 theo bậc; TỐC ĐỘ GIỮ +24 như bộ IV / V / VI
  // (`docs/KHUNG_HOA_THAN.md` mục 4.2: tốc độ không tăng thêm sau Nguyên Anh)
  equip(
    "sa_hanh_ngoa",
    "Sa Hành Ngoa",
    4,
    "Hài bện bằng nang độc đã hơ lửa, bước đi không để lại dấu trên cát, gai độc quanh gót chẳng ai dám đạp.",
    0xb08a4a,
    {
      slot: "boots",
      stats: { speed: 24, guard: 9 },
      reqRealm: 7,
      reqTier: 0,
    },
  ),
  // Bộ VIII (Đại Thừa sơ kỳ, #1703 lát 9-B1): rèn ở thợ rèn Đoạn Lão Thiết (`tho_ren_tieu_phong_quan`, Tiểu Phong Quan) từ mảnh giáp khôi lỗi + lệnh bài âm binh. Giáp +1 theo bậc; TỐC ĐỘ GIỮ +24 như bộ IV tới VII
  // (`docs/KHUNG_HOA_THAN.md` mục 4.2: tốc độ không tăng thêm sau Nguyên Anh)
  equip(
    "hanh_quan_ngoa",
    "Hành Quân Ngoa",
    4,
    "Hài bện từ mảnh giáp khôi lỗi và lệnh bài âm binh, bước đi đều như cả đội quân bước cùng, đạp tro không để lại dấu.",
    0x8a919c,
    {
      slot: "boots",
      stats: { speed: 24, guard: 10 },
      reqRealm: 8,
      reqTier: 0,
    },
  ),
  // Bộ IX (Độ Kiếp sơ kỳ, #1703 lát 10-B): rèn ở thợ rèn Băng Lão Thiết (`tho_ren_ben_cuoi`, Bến Cuối) từ khoen xích phong ấn + mảnh hào quang. Giáp +1 theo bậc; TỐC ĐỘ GIỮ +24 như bộ IV tới VIII
  // (`docs/KHUNG_HOA_THAN.md` mục 4.2: tốc độ không tăng thêm sau Nguyên Anh)
  equip(
    "thien_giai_ngoa",
    "Thiên Giai Ngoa",
    4,
    "Hài bện từ khoen xích và mảnh hào quang, bước lên băng không trượt, bước lên bậc đá của trời không nghe tiếng chân.",
    0xc8c0a0,
    {
      slot: "boots",
      stats: { speed: 24, guard: 11 },
      reqRealm: 9,
      reqTier: 0,
    },
  ),
  // ---------- Ngọc bội: khí huyết + linh lực (Kim Đan trở lên thêm giảm hồi chiêu) ----------
  equip("tho_nguyet_boi", "Thố Nguyệt Bội", 1, "Ngọc bội trắng như trăng thố.", 0xd8d4c4, {
    slot: "jade",
    stats: { hp: 50, mp: 20 },
    reqRealm: 1,
    reqTier: 6,
  }),
  equip("mang_tinh_boi", "Mãng Tinh Bội", 2, "Ngọc bội kết tinh từ vảy mãng.", 0x5e8c48, {
    slot: "jade",
    stats: { hp: 100, mp: 35 },
    reqRealm: 2,
    reqTier: 0,
  }),
  equip("suong_linh_boi", "Sương Linh Bội", 3, "Ngọc bội ngưng sương, mát và tĩnh.", 0xa4c4d8, {
    slot: "jade",
    stats: { hp: 180, mp: 60, cdr: 3 },
    reqRealm: 3,
    reqTier: 0,
  }),
  equip(
    "giao_chau_boi",
    "Giao Châu Bội",
    4,
    "Ngọc bội từ châu giao, linh khí cuộn chảy.",
    0x3a6e92,
    {
      slot: "jade",
      stats: { hp: 280, mp: 90, cdr: 5 },
      reqRealm: 3,
      reqTier: 2,
    },
  ),
  // Bộ IV (Nguyên Anh sơ kỳ, M7.5c): hp / mp / giảm hồi chiêu tăng đều theo bậc (180, 280 -> 400; 60, 90 -> 125; 3, 5 -> 6)
  equip(
    "han_tinh_boi",
    "Hàn Tinh Bội",
    4,
    "Ngọc bội kết từ sao lạnh, linh khí chảy đều như dòng băng.",
    0x8fc0e8,
    {
      slot: "jade",
      stats: { hp: 400, mp: 125, cdr: 6 },
      reqRealm: 4,
      reqTier: 0,
    },
  ),
  // Bộ V (Hóa Thần sơ kỳ, D1 #1466 lát D2): hp 400 -> 719 và mp 125 -> 193 theo tỉ lệ khung (x1,80 / x1,54: cùng tỉ lệ bào / phù V so với bộ IV); giảm hồi chiêu +1 theo bậc
  equip(
    "huyet_tinh_boi",
    "Huyết Tinh Bội",
    4,
    "Ngọc bội đỏ như giọt máu đọng, mát tay, nhìn lâu thấy bên trong có sợi tơ cuộn.",
    0xc04a58,
    {
      slot: "jade",
      stats: { hp: 719, mp: 193, cdr: 7 },
      reqRealm: 5,
      reqTier: 0,
    },
  ),
  // Bộ VI (Luyện Hư sơ kỳ, #1663 lát 7-B1): hp 719 -> 1.282 và mp 193 -> 294 theo tỉ lệ khung (x1,78 / x1,52: cùng tỉ lệ bào / phù VI so với bộ V); giảm hồi chiêu +1 theo bậc
  equip(
    "vong_xuyen_boi",
    "Vong Xuyên Bội",
    4,
    "Ngọc bội mài từ lân giao, nước bến Vong Xuyên cũng không làm nó vẩn đục.",
    0x3a7a9a,
    {
      slot: "jade",
      stats: { hp: 1282, mp: 294, cdr: 8 },
      reqRealm: 6,
      reqTier: 0,
    },
  ),
  // Bộ VII (Hợp Thể sơ kỳ, #1663 lát 8-B1): hp 719 -> 2.273 và mp 193 -> 446 theo tỉ lệ khung bộ V (x3.693 / 1.168, x605 / 262: cùng tỉ lệ bào / phù VII so với bộ V); giảm hồi chiêu +1 theo bậc
  equip(
    "tu_sa_boi",
    "Tử Sa Bội",
    4,
    "Ngọc bội mài từ tủy Tử Sa đã nguội, tím sẫm, sờ vào thấy ngọt như mùi hoa độc.",
    0x8a4ab0,
    {
      slot: "jade",
      stats: { hp: 2273, mp: 446, cdr: 9 },
      reqRealm: 7,
      reqTier: 0,
    },
  ),
  // Bộ VIII (Đại Thừa sơ kỳ, #1703 lát 9-B1): hp 719 -> 4.009 và mp 193 -> 671 theo tỉ lệ khung bộ V (x6.512 / 1.168, x911 / 262: cùng tỉ lệ bào / phù VIII so với bộ V); giảm hồi chiêu +1 theo bậc
  equip(
    "tuong_lenh_boi",
    "Tướng Lệnh Bội",
    4,
    "Ngọc bội mài từ lõi khôi lỗi đã nguội, trong suốt, giữa có một vệt chữ 'lệnh' khắc chìm, đeo vào thì tay chân nghe lời hơn.",
    0x9ad0e8,
    {
      slot: "jade",
      stats: { hp: 4009, mp: 671, cdr: 10 },
      reqRealm: 8,
      reqTier: 0,
    },
  ),
  // Bộ IX (Độ Kiếp sơ kỳ, #1703 lát 10-B): hp 4.009 -> 7.035 và mp 671 -> 1.008 theo tỉ lệ khung bộ V (x11.429 / 1.168, x1.368 / 262: cùng tỉ lệ bào / phù IX so với bộ V); giảm hồi chiêu +1 theo bậc
  equip(
    "thien_mon_boi",
    "Thiên Môn Bội",
    4,
    "Ngọc bội mài từ lông bằng gãy và tàn ảnh, trong suốt như băng, giữa có một sợi sáng chạy mãi không tắt, đeo vào thì hơi thở đều và dài hơn.",
    0xb8d4ec,
    {
      slot: "jade",
      stats: { hp: 7035, mp: 1008, cdr: 11 },
      reqRealm: 9,
      reqTier: 0,
    },
  ),
  // ---------- Pháp bảo (mở từ Kim Đan): nội tại ở `TREASURES`, chỉ số nền nhỏ ----------
  equip("ho_than_an", "Hộ Thân Ấn", 3, "Ấn hộ thân, khiên dựng đều đặn.", 0x6a8caf, {
    slot: "treasure",
    stats: { hp: 120 },
    reqRealm: 3,
    reqTier: 0,
    treasure: "ho_than_an",
  }),
  equip("hap_linh_chau", "Hấp Linh Châu", 3, "Châu hút linh khí của kẻ bại trận.", 0x7a6ac8, {
    slot: "treasure",
    stats: { mp: 80 },
    reqRealm: 3,
    reqTier: 0,
    treasure: "hap_linh_chau",
  }),
  equip("xich_diem_an", "Xích Diễm Ấn", 3, "Ấn đỏ rực, lửa theo chiêu mà bùng.", 0xc8503a, {
    slot: "treasure",
    stats: { atk: 6 },
    reqRealm: 3,
    reqTier: 1,
    treasure: "xich_diem_an",
  }),
  equip("han_bang_an", "Hàn Băng Ấn", 3, "Ấn lạnh buốt, băng theo chiêu mà kết.", 0x7ab8e0, {
    slot: "treasure",
    stats: { atk: 6 },
    reqRealm: 3,
    reqTier: 1,
    treasure: "han_bang_an",
  }),
  equip("dinh_tam_chung", "Định Tâm Chung", 4, "Chuông nhỏ, tiếng ngân dưỡng thương.", 0xc9a24a, {
    slot: "treasure",
    stats: { hp: 200 },
    reqRealm: 3,
    reqTier: 2,
    treasure: "dinh_tam_chung",
  }),
  equip(
    "phong_hanh_boi",
    "Phong Hành Bội",
    4,
    "Bội gió, thắng trận là chân nhẹ như bay.",
    0x9ad0b8,
    {
      slot: "treasure",
      stats: { speed: 10 },
      reqRealm: 3,
      reqTier: 2,
      treasure: "phong_hanh_boi",
    },
  ),
];

/** Giá trị gốc (Linh thạch) của đồ ô riêng: phàm 30 / linh 80-100 / bảo 400 / tiên 1800-4000 / thần 9000-10000; luôn thấp hơn phí rèn (nguyên liệu + `coin`). */
export const OWNER_GEAR_VALUE: Record<string, number> = {
  ho_bo_ngoa: 100,
  tho_nguyet_boi: 80,
  mang_hanh_ngoa: 400,
  mang_tinh_boi: 400,
  suong_van_ngoa: 1800,
  suong_linh_boi: 1800,
  giao_anh_ngoa: 9000,
  giao_chau_boi: 9000,
  tuyet_hanh_ngoa: 12000, // bộ IV (M7.5c): thần phẩm, cao hơn bộ III (10000); luôn thấp hơn phí rèn
  han_tinh_boi: 12000,
  huyet_anh_ngoa: 33600, // bộ V (D1 lát D2): ~x2,8 bộ IV như kiếm / bào / phù V; luôn thấp hơn phí rèn + nguyên liệu
  huyet_tinh_boi: 33600,
  trieu_hanh_ngoa: 94080, // bộ VI (#1663 lát 7-B1): ~x2,8 bộ V như kiếm / bào / phù VI; luôn thấp hơn phí rèn + nguyên liệu
  vong_xuyen_boi: 94080,
  sa_hanh_ngoa: 263424, // bộ VII (#1663 lát 8-B1): ~x2,8 bộ VI như kiếm / bào / phù VII; luôn thấp hơn phí rèn + nguyên liệu
  tu_sa_boi: 263424,
  ho_than_an: 2000,
  hap_linh_chau: 2000,
  xich_diem_an: 4500,
  han_bang_an: 4500,
  dinh_tam_chung: 10000,
  phong_hanh_boi: 10000,
};
