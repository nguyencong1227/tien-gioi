// Ngoại trang (mục 81, `docs/THIET_KE_NGOAI_HINH.md` mục 3, 5, 6): bảng mục tuỳ biến ngoại hình theo LỚP + kho ngoại trang theo linh hồn.
//
// Tệp này chỉ giữ KIỂU, BẢNG và hàm tra / làm sạch thuần; KHÔNG import `social` / `quests` / `bosses` (các tệp đó import `reincarnation`, mà
// `reincarnation` import tệp này để làm sạch `Soul.wardrobe`: nhập chéo sẽ thành vòng). Bộ kiểm cấu trúc (cần tra thành tựu / nhiệm vụ / trùm)
// ở `cosmetic-violations.ts`, nối vào `npm run check:content`.
//
// Quy tắc dữ liệu (DỮ LIỆU của D / E, hợp đồng của A):
//  - `code` là số nguyên >= 1, duy nhất TRONG MỘT Ô, **chỉ thêm, không đổi, không dùng lại** (xoá một mục = `retired: true`): `code` nằm trong
//    chuỗi ngoại hình công khai (`look.ts`) mà người khác đang thấy. `0` KHÔNG phải mục (= trống / theo trang bị).
//  - `id` là khoá bền (kho ngoại trang `Soul.wardrobe` lưu id, KHÔNG lưu code: `code` chỉ duy nhất trong một ô).
//  - Ngoại trang CHỈ là hình thức: không có trường chỉ số nào ở đây và `statsFor` không bao giờ đọc nó.
import type { Gender } from "./appearance";

/**
 * Ô lớp nhận mã từ bảng `COSMETICS` (các ô còn lại của `Look` là chỉ số bảng màu). Thứ tự chỉ để liệt kê.
 * `face` và `hair` là ô GỐC (không có "trống": ai cũng có mặt và tóc); phần còn lại là ngoại trang, `0` = theo trang bị / không đeo.
 */
export const COSMETIC_SLOTS = [
  "face",
  "hair",
  "outfit",
  "legs",
  "boots",
  "hat",
  "cloak",
  "accessory",
  "weaponSkin",
  "mount",
] as const;

export type CosmeticSlot = (typeof COSMETIC_SLOTS)[number];

/** Chữ cho giao diện tủ đồ. */
export const COSMETIC_SLOT_NAMES: Record<CosmeticSlot, string> = {
  face: "Khuôn mặt",
  hair: "Kiểu tóc",
  outfit: "Y phục",
  legs: "Quần váy",
  boots: "Hài",
  hat: "Mũ phát quan",
  cloak: "Áo choàng",
  accessory: "Phụ kiện",
  weaponSkin: "Ngoại hình vũ khí",
  mount: "Vật ngự",
};

/** Dùng cho giới nào: `chung` = cả hai (lớp ĐẦU và vũ khí dùng chung hai thân, lớp THÂN vẽ riêng mỗi giới). */
export type CosmeticFor = "chung" | Gender;

/** Nguồn có được một mục (mục 6 của thiết kế). Mỗi mục có đúng MỘT nguồn. */
export type CosmeticSource =
  /** Miễn phí, ai cũng có (bộ khởi đầu): không cần ghi vào kho. */
  | { kind: "start" }
  /** Mua bằng Linh thạch ở NPC phục sức (`lookBuy`). */
  | { kind: "shop"; price: number }
  /** Có khi đạt thành tựu `id` (`ACHIEVEMENTS`); bảng này trỏ NGƯỢC, không sửa `AchievementDef`. */
  | { kind: "achievement"; id: string }
  /** Có khi trả xong nhiệm vụ `id` (`QUEST_BY_ID`). */
  | { kind: "quest"; id: string }
  /** Mua bằng Duyên ở Tam Sinh Thạch. */
  | { kind: "duyen"; cost: number }
  /** (đợt 2) Lần đầu hạ trùm `id` (`bossDefOf`). */
  | { kind: "boss"; id: string }
  /** (đợt 2) Tông môn của người chơi đạt cấp `level` (`SECT_LEVELS`). */
  | { kind: "sect_level"; level: number }
  /** (đợt 2) Sự kiện, cấp tay có kiểm toán; `tag` là nhãn sự kiện. */
  | { kind: "event"; tag: string };

export type CosmeticSourceKind = CosmeticSource["kind"];

/** Dáng của người trên vật ngự (ô `mount`, mục 147): đứng / ngồi trên pháp khí, cưỡi linh thú. */
export const RIDE_POSES = ["dung", "ngoi", "cuoi"] as const;
export type RidePose = (typeof RIDE_POSES)[number];

/** Riêng ô `mount`. Chỉ là hình thức: mọi vật bay cùng tốc độ, cùng luật (`flight.ts` không đọc). */
export interface CosmeticRide {
  pose: RidePose;
  /** Chỉ số cảnh giới tối thiểu để vật được VẼ (`mountOf`); thiếu = đủ bay là vẽ. */
  minRealm?: number;
}

export interface CosmeticDef {
  /** Khoá bền, `COSMETIC_ID_RE`. */
  id: string;
  slot: CosmeticSlot;
  /** Mã trong chuỗi ngoại hình công khai: số nguyên 1..`COSMETIC_CODE_MAX`, duy nhất trong ô, KHÔNG dùng lại. */
  code: number;
  /** Tên hiển thị (<= `COSMETIC_NAME_MAX`, không chữ Hán). */
  name: string;
  /** Mô tả / cách có được (<= `COSMETIC_DESC_MAX`, câu đủ, không chữ Hán). */
  desc: string;
  for: CosmeticFor;
  source: CosmeticSource;
  /** Bắt buộc ở ô `mount`, cấm ở ô khác (`cosmeticViolations`). */
  ride?: CosmeticRide;
  /** Đã gỡ khỏi danh mục: KHÔNG ai nhận thêm, người đang đeo vẫn thấy (mã không bao giờ dùng lại). */
  retired?: boolean;
}

export const COSMETIC_ID_RE = /^[a-z][a-z0-9_]{1,47}$/;
export const COSMETIC_NAME_MAX = 40;
export const COSMETIC_DESC_MAX = 160;
/** Số lớn nhất của `code` (chuỗi ngoại hình dùng hệ 36 tối đa 3 chữ số = 46 655; 4 095 chừa dư và dễ nhớ). */
export const COSMETIC_CODE_MAX = 4095;
/** Khung giá (Linh thạch) của mục `shop` và Duyên của mục `duyen`: D / E cân trong khung, số cụ thể theo `docs/NGHE_NHO_KINH_TE.md`. */
export const COSMETIC_SHOP_PRICE_MIN = 10;
export const COSMETIC_SHOP_PRICE_MAX = 100_000;
export const COSMETIC_DUYEN_COST_MIN = 1;
export const COSMETIC_DUYEN_COST_MAX = 10_000;
/** Nhãn sự kiện của nguồn `event`. */
export const COSMETIC_EVENT_TAG_RE = /^[a-z][a-z0-9_]{1,23}$/;

/** Vai của NPC với ngoại trang: `salon` = Thợ Tóc / gương đồng (`lookSalon`), `shop` = người bán phục sức (`lookBuy`). Một NPC có cả hai vai thì hai dòng. */
export type CosmeticNpcRole = "salon" | "shop";

export interface CosmeticNpcDef {
  /** id trong `NPCS` (`shared/src/npcs.ts`); đứng trong `NPC_RANGE` mới dùng được. */
  npcId: string;
  role: CosmeticNpcRole;
}

/**
 * NPC làm Thợ Tóc / bán ngoại trang (#2003, L6; hai NPC ở Lạc Hà Trấn, hình đã tick NT-01 / NT-02): `lookSalon` / `lookBuy` ở máy chủ dùng bảng này;
 * bộ kiểm (`cosmeticViolations`) canh id có thật và bảng có người bán khi có mục `shop`.
 */
export const COSMETIC_NPCS: readonly CosmeticNpcDef[] = [
  { npcId: "tong_cam_nhi", role: "shop" },
  { npcId: "cam_tu_guong", role: "salon" },
];

/** Số ngoại trang tối đa trong kho của một linh hồn (file sửa tay không phình được). */
export const WARDROBE_MAX = 512;

/**
 * Bảng ngoại trang. **Đợt 1, phần khung của A (L1a, #1997): CHỈ bộ khởi đầu tối thiểu để tính năng chạy được** (mỗi giới có >= 1 mặt và >= 1 kiểu tóc
 * miễn phí, `defaultLook` cần); nội dung đầy đủ (tên, mô tả, nguồn mở khoá của y phục / mũ / hài / áo choàng / phụ kiện / vũ khí) là việc L6 của D / E (#2003).
 * Mặt và tóc dùng chung hai giới (`for: "chung"`: lớp đầu vẽ theo tư thế và đặt theo bảng neo, mục 4.2).
 */
export const COSMETICS: readonly CosmeticDef[] = [
  {
    id: "face_ngay_ngan",
    slot: "face",
    code: 1,
    name: "Khuôn mặt ngay ngắn",
    desc: "Khuôn mặt hiền hoà, ai mới nhập thế cũng có.",
    for: "chung",
    source: { kind: "start" },
  },
  {
    id: "face_tinh_anh",
    slot: "face",
    code: 2,
    name: "Khuôn mặt tinh anh",
    desc: "Đôi mày sắc, ánh mắt tinh anh, ai mới nhập thế cũng có.",
    for: "chung",
    source: { kind: "start" },
  },
  {
    id: "hair_bui_cao",
    slot: "hair",
    code: 1,
    name: "Búi tóc cao",
    desc: "Tóc búi cao gọn gàng, kiểu tóc đầu tiên của người tu hành.",
    for: "chung",
    source: { kind: "start" },
  },
  {
    id: "hair_xoa_dai",
    slot: "hair",
    code: 2,
    name: "Tóc xõa dài",
    desc: "Mái tóc dài buông sau lưng, ai mới nhập thế cũng có.",
    for: "chung",
    source: { kind: "start" },
  },
  // Đợt 1, phần D (#2003 L6): các mục KHÔNG qua shop (nguồn start/achievement), gắn ngược tới danh hiệu có thật.
  // Ô gốc hair/face dùng chung hai giới (`for: "chung"`); màu tóc/mắt là bảng màu client, KHÔNG ở đây.
  {
    id: "hair_mo_toc",
    slot: "hair",
    code: 3,
    name: "Tóc mái thưa",
    desc: "Mái tóc thưa nhẹ trước trán, phong cách trẻ trung của người mới nhập thế.",
    for: "chung",
    source: { kind: "start" },
  },
  {
    id: "hair_bui_thap",
    slot: "hair",
    code: 4,
    name: "Tóc búi thấp",
    desc: "Búi tóc thấp gọn sau gáy, tiện lợi khi hành tẩu giang hồ.",
    for: "chung",
    source: { kind: "start" },
  },
  {
    id: "hair_dao_sy",
    slot: "hair",
    code: 5,
    name: "Tóc đạo sĩ",
    desc: "Tóc búi cao buộc dải lụa, phong thái của đạo sĩ đã bước vào cảnh giới Trúc Cơ.",
    for: "chung",
    source: { kind: "achievement", id: "canh_truc_co" },
  },
  {
    id: "hair_van_kiep",
    slot: "hair",
    code: 6,
    name: "Tóc vạn kiếp",
    desc: "Mái tóc điểm vài sợi bạc, in dấu mười lần luân hồi đằng đẵng.",
    for: "chung",
    source: { kind: "achievement", id: "kiep_10" },
  },
  {
    id: "hair_dan_su",
    slot: "hair",
    code: 7,
    name: "Tóc đan sư",
    desc: "Tóc buộc gọn cài trâm đồng, phong cách của đan sư tất bật bên lò luyện.",
    for: "chung",
    source: { kind: "achievement", id: "dan_50" },
  },
  {
    id: "hair_kiem_khach",
    slot: "hair",
    code: 8,
    name: "Tóc kiếm khách",
    desc: "Tóc tết sát đầu buộc cao, gọn gàng của kiếm khách trải bao trận.",
    for: "chung",
    source: { kind: "achievement", id: "pk_thang_50" },
  },
  {
    id: "face_phuc_hau",
    slot: "face",
    code: 3,
    name: "Khuôn mặt phúc hậu",
    desc: "Khuôn mặt tròn đầy phúc khí, một lựa chọn nhẹ nhàng khi tạo nhân vật.",
    for: "chung",
    source: { kind: "start" },
  },
  {
    id: "face_thanh_tu",
    slot: "face",
    code: 4,
    name: "Khuôn mặt thanh tú",
    desc: "Khuôn mặt thanh tú tú lệ, hợp với đạo tu thanh tịnh.",
    for: "chung",
    source: { kind: "start" },
  },
  {
    id: "face_kim_dan",
    slot: "face",
    code: 5,
    name: "Khuôn mặt kim đan",
    desc: "Vẻ mặt trầm ổn toát khí chất của cao thủ đã ngưng kim đan.",
    for: "chung",
    source: { kind: "achievement", id: "canh_kim_dan" },
  },
  {
    id: "face_tung_tran",
    slot: "face",
    code: 6,
    name: "Khuôn mặt từng trận",
    desc: "Gương mặt điềm tĩnh in dấu nhiều trận sát phạt, phần thưởng của người lập công phá giặc.",
    for: "chung",
    source: { kind: "achievement", id: "trum_han_5" },
  },
  // --- Y phục / hài / áo choàng / vũ khí: NGUỒN THÀNH TỰU của ô E (#2003 L6). (E) ---
  // Ràng buộc mục 82 (14/12): chỉ bán ô đã có hình lớp. Hài shop còn ở docs/NGOAI_TRANG_DE_XUAT.md (chưa được tick); code không dùng lại.
  {
    id: "outfit_hac_phong",
    slot: "outfit",
    code: 3,
    name: "Y phục Hắc Phong",
    desc: "Áo viền đen, tưởng niệm lần đầu đặt chân lên đỉnh Hắc Phong.",
    for: "chung",
    source: { kind: "achievement", id: "den_hac_phong" },
  },
  {
    id: "outfit_am_suong",
    slot: "outfit",
    code: 4,
    name: "Y phục Âm Sương",
    desc: "Áo màu sương lạnh, ghi dấu hành trình xuyên qua vùng Âm Sương.",
    for: "chung",
    source: { kind: "achievement", id: "den_am_suong" },
  },
  {
    id: "outfit_han_van",
    slot: "outfit",
    code: 5,
    name: "Y phục Hàn Vân",
    desc: "Áo vân giá lạnh, dành cho người đã đặt chân lên thành Hàn Vân.",
    for: "chung",
    source: { kind: "achievement", id: "den_han_van" },
  },
  {
    id: "boots_xich_mang",
    slot: "boots",
    code: 3,
    name: "Hài xích mãng",
    desc: "Giày bọc vảy xích mãng, vững chãi, dấu tích lần đầu hạ trùm Xích Mãng.",
    for: "chung",
    source: { kind: "achievement", id: "trum_mang_1" },
  },
  // Hài shop (HAI-04..06, #2986 mục 115): ba đôi đề xuất ngoại trang đã duyệt, có hình trong gói.
  {
    id: "boots_da_nhe",
    slot: "boots",
    code: 4,
    name: "Hài da nhẹ",
    desc: "Giày da mỏng nhẹ chân, cổ gập màu sáng, đi lại thanh thoát.",
    for: "chung",
    source: { kind: "shop", price: 1800 },
  },
  {
    id: "boots_phi_van",
    slot: "boots",
    code: 5,
    name: "Hài phi vân",
    desc: "Hài vân mây ở mu, mũi vểnh, bước nhanh như lướt trên mây.",
    for: "chung",
    source: { kind: "shop", price: 2200 },
  },
  {
    id: "boots_tuyet_li",
    slot: "boots",
    code: 6,
    name: "Hài tuyết lí",
    desc: "Hài viền lông trắng ở cổ, ấm áp cho người ưa phương bắc giá lạnh.",
    for: "chung",
    source: { kind: "shop", price: 2600 },
  },
  // Hài khởi đầu (HAI-07..09, #2003 lát 2): bộ tạo nhân vật, người mới có đôi chọn.
  {
    id: "boots_vai",
    slot: "boots",
    code: 7,
    name: "Hài vải đế bằng",
    desc: "Giày vải đế bằng, gọn gàng của người vừa bước vào con đường tu tiên.",
    for: "chung",
    source: { kind: "start" },
  },
  {
    id: "boots_co",
    slot: "boots",
    code: 8,
    name: "Giày cỏ bện",
    desc: "Giày cỏ bện thô mộc, quai lộ giữa bàn chân, giản dị đường xa.",
    for: "chung",
    source: { kind: "start" },
  },
  {
    id: "boots_ung_da",
    slot: "boots",
    code: 9,
    name: "Ủng da hai đai",
    desc: "Ủng da chắc chắn, hai đai khoá đồng, đi đâu cũng vững.",
    for: "chung",
    source: { kind: "start" },
  },
  // Hài trang phục đợt hai (HAI-10..11, #2831): thêu hoa (nữ) và phi vũ.
  {
    id: "boots_theu_hoa",
    slot: "boots",
    code: 10,
    name: "Hài thêu hoa",
    desc: "Hài thêu một bông ở mu, mũi cong nhẹ, dành cho nữ.",
    for: "nu",
    source: { kind: "shop", price: 3000 },
  },
  {
    id: "boots_phi_vu",
    slot: "boots",
    code: 11,
    name: "Hài phi vũ",
    desc: "Hài điểm đôi cánh trắng sau cổ chân, bước đi như bay.",
    for: "chung",
    source: { kind: "shop", price: 3400 },
  },
  // Hài trang phục đợt ba (HAI-12..13, #2831): guốc mộc và thiết giáp chiến ngoa.
  {
    id: "boots_guoc_moc",
    slot: "boots",
    code: 12,
    name: "Guốc mộc",
    desc: "Guốc gỗ mộc, tất trắng quai đỏ, đế gỗ hai răng gọn bước.",
    for: "chung",
    source: { kind: "shop", price: 3800 },
  },
  {
    id: "boots_thiet_giap",
    slot: "boots",
    code: 13,
    name: "Thiết giáp chiến ngoa",
    desc: "Chiến ngoa ống sắt từng đốt, mũi bọc đồng, dấn bước chiến trường.",
    for: "chung",
    source: { kind: "shop", price: 4200 },
  },
  // Hài trang phục đợt bốn (HAI-14..15, #2831): tua cầu (nữ) và liệt diễm ngoa.
  {
    id: "boots_tua_cau",
    slot: "boots",
    code: 14,
    name: "Hài tua cầu",
    desc: "Hài tua trắng hồng rũ ở mũi, dịu dàng, dành cho nữ.",
    for: "nu",
    source: { kind: "shop", price: 4600 },
  },
  {
    id: "boots_liet_diem",
    slot: "boots",
    code: 15,
    name: "Liệt diễm ngoa",
    desc: "Ngoa sẫm, lưỡi lửa ở mu, than hồng lấp dưới đế.",
    for: "chung",
    source: { kind: "shop", price: 5000 },
  },
  // Hài trang phục đợt năm (HAI-16..17, #2831): liên đài (nữ) và thú trảo ngoa.
  {
    id: "boots_lien_dai",
    slot: "boots",
    code: 16,
    name: "Hài liên đài",
    desc: "Hài cánh sen trắng ôm quanh đế, thanh tịnh, dành cho nữ.",
    for: "nu",
    source: { kind: "shop", price: 5400 },
  },
  {
    id: "boots_thu_trao",
    slot: "boots",
    code: 17,
    name: "Thú trảo ngoa",
    desc: "Ngoa cổ lông mềm, vuốt ngà nhô ở mũi, dạn dĩ đường rừng.",
    for: "chung",
    source: { kind: "shop", price: 5800 },
  },
  // Hài trang phục đợt sáu (HAI-18..19, #2831 mục 116): phong hoả luân và thảo hài hành cước.
  {
    id: "boots_phong_hoa",
    slot: "boots",
    code: 18,
    name: "Phong hoả luân",
    desc: "Vành lửa xoay dưới đế, đuôi lửa rủ sau gót, rực rỡ mỗi bước.",
    for: "chung",
    source: { kind: "shop", price: 6200 },
  },
  {
    id: "boots_thao_hai",
    slot: "boots",
    code: 19,
    name: "Thảo hài hành cước",
    desc: "Hài cỏ quấn chân, dây buộc vòng, đế rơm, bạn đường của kẻ hành cước.",
    for: "chung",
    source: { kind: "shop", price: 6600 },
  },
  {
    id: "cloak_han_dia",
    slot: "cloak",
    code: 2,
    name: "Áo choàng hàn địa",
    desc: "Choàng màu đêm đông, tưởng niệm lần đầu hạ Thiên Hàn Vương.",
    for: "chung",
    source: { kind: "achievement", id: "trum_han_1" },
  },
  {
    id: "cloak_yeu_huyet",
    slot: "cloak",
    code: 3,
    name: "Áo choàng yêu huyết",
    desc: "Choàng viền đỏ thẫm, dấu tích săn Linh Hư Yêu Vương nơi Âm Sương.",
    for: "chung",
    source: { kind: "achievement", id: "trum_yeu_1" },
  },
  {
    id: "ws_giao_hon",
    slot: "weaponSkin",
    code: 4,
    name: "Hắc giao hồn kiếm",
    desc: "Vũ khí thấm hồn Hắc Giao, dành cho người năm lần hạ trùm giao long.",
    for: "chung",
    source: { kind: "achievement", id: "trum_giao_5" },
  },
  // --- Mũ / phụ kiện đã có hình lớp (#2003, mục 98.2). Mục `shop` (mũ 2-3, phụ kiện 2-3) chờ NPC bán được duyệt hình: docs/NGOAI_TRANG_DE_XUAT.md. ---
  {
    id: "hat_phat_quan",
    slot: "hat",
    code: 1,
    name: "Phát quan",
    desc: "Mũ quan văn giản dị cài trên búi tóc, dáng vẻ nho nhã.",
    for: "chung",
    source: { kind: "start" },
  },
  {
    id: "hat_thien_phong",
    slot: "hat",
    code: 4,
    name: "Mũ thiên phong",
    desc: "Mũ cánh chim bay, tặng khi vào nhóm đóng góp nhiều nhất của một trận trùm thế giới.",
    for: "chung",
    source: { kind: "achievement", id: "sk_top_1" },
  },
  {
    id: "acc_ngoc_boi",
    slot: "accessory",
    code: 1,
    name: "Ngọc bội thanh tâm",
    desc: "Ngọc đeo trước ngực, màu dịu, điểm nhấn nhẹ cho mọi bộ y phục.",
    for: "chung",
    source: { kind: "start" },
  },
  {
    id: "acc_quan_uy",
    slot: "accessory",
    code: 4,
    name: "Huy hiệu quan uy",
    desc: "Huy hiệu vinh danh người thắng mười trận PK, sáng giữa đám đông.",
    for: "chung",
    source: { kind: "achievement", id: "pk_thang_10" },
  },
  {
    id: "acc_giao_hoan",
    slot: "accessory",
    code: 5,
    name: "Ngọc giao hoàn",
    desc: "Ngọc chạm hình giao long, phần thưởng khi hạ Hắc Giao lần đầu.",
    for: "chung",
    source: { kind: "achievement", id: "trum_giao_1" },
  },
  {
    id: "acc_chi_hong",
    slot: "accessory",
    code: 6,
    name: "Chỉ hồng thập kiếp",
    desc: "Sợi chỉ đỏ gắn với mười kiếp luân hồi, dấu tích người bất tử.",
    for: "chung",
    source: { kind: "achievement", id: "kiep_10" },
  },
  // Phụ kiện lô 2-6 (#2999): art Dev I tự làm đã duyệt; tên + mô tả lấy từ bảng hình
  // (`ten` + chú thích phía trên mỗi món trong `client/scripts/avatar/phu-kien-2..3.mjs` và `lo-4..6.mjs`), KHÔNG đoán từ id.
  {
    id: "acc_linh_ho",
    slot: "accessory",
    code: 7,
    name: "Linh hồ tai đuôi",
    desc: "Cặp tai hồ ly nhọn cùng đuôi mềm rủ bên hông, tinh nghịch và thu hút ánh nhìn.",
    for: "chung",
    source: { kind: "shop", price: 3200 },
  },
  {
    id: "acc_linh_vu_duc",
    slot: "accessory",
    code: 8,
    name: "Linh vũ dực",
    desc: "Cánh linh vũ trong suốt xoè sau vai, ánh sáng nhợt nhấp nhô theo từng bước đi.",
    for: "chung",
    source: { kind: "shop", price: 3600 },
  },
  {
    id: "acc_khan_quang",
    slot: "accessory",
    code: 9,
    name: "Khăn quàng lữ khách",
    desc: "Khăn đỏ quàng cổ bay phần phật, tiện cho người đi đường dài xuyên rừng núi.",
    for: "chung",
    source: { kind: "shop", price: 4000 },
  },
  {
    id: "acc_ho_lo",
    slot: "accessory",
    code: 10,
    name: "Hồ lô tửu",
    desc: "Hồ lô đựng rượu đeo bên hông, rượu thơm thoang thoảng, dành cho kẻ tiêu dao.",
    for: "chung",
    source: { kind: "shop", price: 4400 },
  },
  {
    id: "acc_phi_kiem",
    slot: "accessory",
    code: 11,
    name: "Hộ thân phi kiếm",
    desc: "Bốn phi kiếm nhỏ xoè sau lưng, mũi chĩa lên hộ thân, nhấp nhô theo nhịp chiến đấu.",
    for: "chung",
    source: { kind: "shop", price: 4800 },
  },
  {
    id: "acc_phap_luan",
    slot: "accessory",
    code: 12,
    name: "Pháp luân hào quang",
    desc: "Vầng hào quang pháp luân xoay sau đầu, ánh sáng trang nghiêm hộ trì, thanh tịnh uy nghi.",
    for: "chung",
    source: { kind: "shop", price: 5200 },
  },
  {
    id: "acc_long_giac",
    slot: "accessory",
    code: 13,
    name: "Long giác long vĩ",
    desc: "Cặp sừng long và đuôi rồng quấn theo người, uy nghiêm của hậu duệ chân long.",
    for: "chung",
    source: { kind: "shop", price: 5600 },
  },
  {
    id: "acc_co_cam",
    slot: "accessory",
    code: 14,
    name: "Cổ cầm đeo lưng",
    desc: "Cây cổ cầm nhỏ đeo sau lưng, tiếng đàn vang nhẹ mỗi bước, của kẻ sĩ tiêu dao.",
    for: "chung",
    source: { kind: "shop", price: 6000 },
  },
  {
    id: "acc_tan_hoa",
    slot: "accessory",
    code: 15,
    name: "Tán hoa sau vai",
    desc: "Chiếc dù giấy xoè nghiêng sau vai, nan toả từ tâm điểm hai vòng hoa văn, dịu dàng thoát tục.",
    for: "chung",
    source: { kind: "shop", price: 3400 },
  },
  {
    id: "acc_linh_diep",
    slot: "accessory",
    code: 16,
    name: "Linh điệp vờn quanh",
    desc: "Ba cánh bướm linh sáng bay vờn quanh người, cánh khép mở theo nhịp, lung linh huyền ảo.",
    for: "chung",
    source: { kind: "shop", price: 3800 },
  },
  {
    id: "acc_kiem_hap",
    slot: "accessory",
    code: 17,
    name: "Kiếm hạp",
    desc: "Hộp kiếm gỗ sơn sau lưng, ba chuôi kiếm nhô trên vai, đai chéo ngực, oai phong kiếm tu sĩ.",
    for: "chung",
    source: { kind: "shop", price: 4200 },
  },
  {
    id: "acc_linh_tuoc",
    slot: "accessory",
    code: 18,
    name: "Linh tước đậu vai",
    desc: "Chim linh tước nhỏ đậu trên vai, đuôi dài nghiêng đầu theo nhịp, trung thành và sinh động.",
    for: "chung",
    source: { kind: "shop", price: 4600 },
  },
  {
    id: "acc_tuong_van",
    slot: "accessory",
    code: 19,
    name: "Tường vân hộ túc",
    desc: "Mây ngũ sắc cuộn quanh bàn chân, nhấp nhô theo nhịp, bước đi như đạp lên tường vân.",
    for: "chung",
    source: { kind: "shop", price: 5000 },
  },
  {
    id: "acc_phu_dang",
    slot: "accessory",
    code: 20,
    name: "Phù đăng dẫn lộ",
    desc: "Hai lồng đèn phù lơ lửng bên người, tua vàng đung đưa, soi sáng đường đêm.",
    for: "chung",
    source: { kind: "shop", price: 5400 },
  },
  {
    id: "acc_quy_giap",
    slot: "accessory",
    code: 21,
    name: "Quy giáp hộ thân",
    desc: "Mai rùa lớn đeo sau lưng, vân lục giác cổ xưa, dây vải chéo ngực hộ thân.",
    for: "chung",
    source: { kind: "shop", price: 5800 },
  },
  {
    id: "acc_gui_thao",
    slot: "accessory",
    code: 22,
    name: "Gùi linh thảo",
    desc: "Gùi tre đan đầy cỏ thuốc và hoa đeo sau lưng, của lương y hành tẩu khắp nơi.",
    for: "chung",
    source: { kind: "shop", price: 3300 },
  },
  {
    id: "acc_diep_duc",
    slot: "accessory",
    code: 23,
    name: "Điệp dực",
    desc: "Cánh bướm lớn bốn mảnh sau lưng, đốm mắt lấp lánh, vỗ theo nhịp bay bổng.",
    for: "chung",
    source: { kind: "shop", price: 3700 },
  },
  {
    id: "acc_linh_xa",
    slot: "accessory",
    code: 24,
    name: "Linh xà hộ thể",
    desc: "Rắn linh xanh quấn quanh thân, đầu ngóc trên vai, uyển chuyển hộ thể.",
    for: "chung",
    source: { kind: "shop", price: 4100 },
  },
  {
    id: "acc_lenh_ky",
    slot: "accessory",
    code: 25,
    name: "Song lệnh kỳ",
    desc: "Hai lá cờ lệnh tam giác cắm sau lưng, phất theo nhịp, uy nghi của tướng lĩnh chỉ huy.",
    for: "chung",
    source: { kind: "shop", price: 4500 },
  },
  {
    id: "acc_linh_mieu",
    slot: "accessory",
    code: 26,
    name: "Linh miêu tuỳ thân",
    desc: "Mèo linh nhỏ đi theo bên chân, đuôi cong vẫy, đáng yêu và trung thành.",
    for: "chung",
    source: { kind: "shop", price: 4900 },
  },
  // --- Mục bán ở Tống Cẩm Nhi (`lookBuy`): chỉ ô đã có hình lớp trong gói game (mũ, phụ kiện). ---
  {
    id: "hat_toa_la",
    slot: "hat",
    code: 2,
    name: "Mũ toả la",
    desc: "Mũ rộng vành che nắng, tiện cho người đi đường dài.",
    for: "chung",
    source: { kind: "shop", price: 1800 },
  },
  {
    id: "hat_ngoc_nghi",
    slot: "hat",
    code: 3,
    name: "Mũ ngọc nghi",
    desc: "Mũ đính ngọc nhỏ, dành cho những dịp lễ trọng của tông môn.",
    for: "chung",
    source: { kind: "shop", price: 3500 },
  },
  // Mũ lô 2-6 (#2999): art Dev I tự làm đã duyệt (DUYET MU-05..MU-20, `phuong_an: T`); tên + mô tả lấy từ bảng hình
  // (`ten` và chú thích phía trên mỗi món trong `client/scripts/avatar/trang-phuc-2..5.mjs`), KHÔNG đoán từ id.
  {
    id: "hat_man_lua",
    slot: "hat",
    code: 5,
    name: "Nón rủ màn lụa",
    desc: "Nón rộng vành, rèm lụa rủ quanh vén trước mặt, kín mà vẫn thoáng cho người đi đường dài.",
    for: "chung",
    source: { kind: "shop", price: 3200 },
  },
  {
    id: "hat_phuong_quan",
    slot: "hat",
    code: 6,
    name: "Phượng quan",
    desc: "Mũ vàng hình phượng xoè cánh, chuỗi ngọc rủ hai bên thái dương, lộng lẫy dành cho nữ giới.",
    for: "nu",
    source: { kind: "shop", price: 3600 },
  },
  {
    id: "hat_mat_ngach",
    slot: "hat",
    code: 7,
    name: "Mạt ngạch ngọc",
    desc: "Dải lụa buộc trán điểm ngọc, hai đuôi bay sau gáy, gọn gàng của người hành tẩu.",
    for: "chung",
    source: { kind: "shop", price: 4000 },
  },
  {
    id: "hat_mu_trum",
    slot: "hat",
    code: 8,
    name: "Mũ trùm dạ hành",
    desc: "Mũ trùm kín đầu, chóp hơi nhọn viền màu phụ, tiện cho người đi đêm không để lộ diện mạo.",
    for: "chung",
    source: { kind: "shop", price: 4400 },
  },
  {
    id: "hat_mien_quan",
    slot: "hat",
    code: 9,
    name: "Miện quan chuỗi ngọc",
    desc: "Ván phẳng trên quan nhỏ, hàng chuỗi ngọc rủ trước trán và sau gáy, trang nghiêm của quan văn.",
    for: "nam",
    source: { kind: "shop", price: 4800 },
  },
  {
    id: "hat_tai_ho",
    slot: "hat",
    code: 10,
    name: "Tai hồ ly",
    desc: "Bờm tai cáo vòng mảnh sát chân tóc, hai tai nhọn ruột hồng, tinh nghịch và thu hút ánh nhìn.",
    for: "chung",
    source: { kind: "shop", price: 5200 },
  },
  {
    id: "hat_hoa_quan",
    slot: "hat",
    code: 11,
    name: "Hoa quan bách sắc",
    desc: "Vòng hoa đội đầu hoa to nhỏ xen lá, hai dải lụa rủ sau gáy, rực rỡ dành cho nữ giới.",
    for: "nu",
    source: { kind: "shop", price: 5600 },
  },
  {
    id: "hat_chien_khoi",
    slot: "hat",
    code: 12,
    name: "Chiến khôi hồng anh",
    desc: "Mũ trụ sắt chóp nhọn, gờ vàng và tấm che má, chùm lông đỏ hất ra sau, oai phong của tướng lĩnh.",
    for: "nam",
    source: { kind: "shop", price: 6000 },
  },
  {
    id: "hat_thu_sinh",
    slot: "hat",
    code: 13,
    name: "Khăn thư sinh",
    desc: "Khăn vuông trùm búi tóc gấp nếp trước trán, hai dải buông sau gáy, nho nhã của kẻ sĩ.",
    for: "nam",
    source: { kind: "shop", price: 3400 },
  },
  {
    id: "hat_long_chon",
    slot: "hat",
    code: 14,
    name: "Mũ lông chồn",
    desc: "Mũ lông dày vành lông trắng, hai vạt che tai và đuôi chồn sau gáy, ấm áp mùa đông.",
    for: "chung",
    source: { kind: "shop", price: 3800 },
  },
  {
    id: "hat_ngan_giac",
    slot: "hat",
    code: 15,
    name: "Ngân giác quan",
    desc: "Cặp sừng bạc cong lớn trên vành bạc, hàng chuông nhỏ rủ trước trán, huyền bí dành cho nữ giới.",
    for: "nu",
    source: { kind: "shop", price: 4200 },
  },
  {
    id: "hat_ho_dien",
    slot: "hat",
    code: 16,
    name: "Hồ diện cài tóc",
    desc: "Mặt nạ cáo trắng cài lệch một bên đầu, dây đỏ quấn ngang, bí ẩn và quyến rũ.",
    for: "chung",
    source: { kind: "shop", price: 4600 },
  },
  {
    id: "hat_la_sen",
    slot: "hat",
    code: 17,
    name: "Nón lá sen",
    desc: "Lá sen úp ngược mép lượn, gân toả và cuống cong điểm giọt sương, thanh thoát như tiên tử.",
    for: "chung",
    source: { kind: "shop", price: 5000 },
  },
  {
    id: "hat_dau_ho",
    slot: "hat",
    code: 18,
    name: "Mũ đầu hổ",
    desc: "Mũ đầu hổ hai tai tròn, vằn trán, mắt và răng nanh trên trán người đội, dữ dãi oai hùng.",
    for: "chung",
    source: { kind: "shop", price: 5400 },
  },
  {
    id: "hat_ngu_lien",
    slot: "hat",
    code: 19,
    name: "Ngũ Liên bảo quan",
    desc: "Quan năm cánh sen vàng dựng quanh trán, mỗi cánh một viên ngọc, trang quý của cao nhân.",
    for: "nam",
    source: { kind: "shop", price: 5800 },
  },
  {
    id: "hat_bo_dao",
    slot: "hat",
    code: 20,
    name: "Bộ dao song trâm",
    desc: "Cặp trâm quạt hai bên thái dương, chuỗi hạt đung đưa và giọt ngọc giữa trán, dành cho nữ giới.",
    for: "nu",
    source: { kind: "shop", price: 6200 },
  },
  {
    id: "acc_dai_lua",
    slot: "accessory",
    code: 2,
    name: "Dải lụa mờ ảo",
    desc: "Dải lụa bay theo gió, thêm phần tiêu dao nhàn hạ.",
    for: "chung",
    source: { kind: "shop", price: 1800 },
  },
  {
    id: "acc_mat_nac",
    slot: "accessory",
    code: 3,
    name: "Mặt nạ bán nguyệt",
    desc: "Mặt nạ che nửa mặt, bí ẩn, dành cho kẻ ưa ẩn danh.",
    for: "chung",
    source: { kind: "shop", price: 2600 },
  },
  // --- Đợt đồ mới của Dev I (#2845, người dùng tick 25/12): tóc 9-14, mặt 7-12, y phục 6-12, áo choàng 4, vũ khí 5-7. ---
  {
    id: "hair_song_ke",
    slot: "hair",
    code: 9,
    name: "Tóc song kế",
    desc: "Hai búi tròn hai bên, buộc dải lụa ngắn, trẻ trung nhanh nhẹn.",
    for: "nu",
    source: { kind: "start" },
  },
  {
    id: "hair_song_bien",
    slot: "hair",
    code: 10,
    name: "Tóc song biện",
    desc: "Hai bím tóc buông trước vai, mộc mạc mà gọn gàng.",
    for: "nu",
    source: { kind: "start" },
  },
  {
    id: "hair_van_ke",
    slot: "hair",
    code: 11,
    name: "Vân kế cài hoa",
    desc: "Hai vòng tóc mây cài hoa đỏ, dịu dàng thanh nhã.",
    for: "nu",
    source: { kind: "start" },
  },
  {
    id: "hair_ngan",
    slot: "hair",
    code: 12,
    name: "Tóc ngắn",
    desc: "Tóc cắt ngắn gọn, tiện cho người chăm luyện công.",
    for: "nam",
    source: { kind: "start" },
  },
  {
    id: "hair_nua_bui",
    slot: "hair",
    code: 13,
    name: "Tóc nửa búi",
    desc: "Búi nhỏ trên đỉnh, phần còn lại buông xoã, phong thái tiêu dao.",
    for: "nam",
    source: { kind: "start" },
  },
  {
    id: "hair_dai_tran",
    slot: "hair",
    code: 14,
    name: "Tóc dải trán",
    desc: "Dải vải đính ngọc buộc ngang trán, giữ tóc khi giao đấu.",
    for: "nam",
    source: { kind: "start" },
  },
  // Tóc lô 15-44 (#2999): art Dev I tự làm đã duyệt; tên + giới lấy từ bảng hình
  // (`ten` + `cho` trong `dau-moi-2.mjs` và `lo-3..lo-6.mjs`), KHÔNG đoán từ id.
  {
    id: "hair_phi_tien_ke",
    slot: "hair",
    code: 15,
    name: "Tóc phi tiên kế",
    desc: "Búi giữa hai quai tóc uốn cánh bướm, lược vàng và chuỗi hạt rủ xuống.",
    for: "nu",
    source: { kind: "shop", price: 3000 },
  },
  {
    id: "hair_song_dui_no_lua",
    slot: "hair",
    code: 16,
    name: "Tóc song đuôi nơ lụa",
    desc: "Hai đuôi buộc cao hai bên, nơ lụa to cong ra ngoài, nhẹ nhàng.",
    for: "nu",
    source: { kind: "shop", price: 3200 },
  },
  {
    id: "hair_gon_song_vong_hoa",
    slot: "hair",
    code: 17,
    name: "Tóc gợn sóng vòng hoa",
    desc: "Tóc xoã uốn sóng rộng dần, vòng hoa lá xanh quanh đầu.",
    for: "nu",
    source: { kind: "shop", price: 3400 },
  },
  {
    id: "hair_cuong_phat",
    slot: "hair",
    code: 18,
    name: "Tóc cuồng phát",
    desc: "Bờm dài rối, lọn chĩa ngược trên đỉnh và nhọn đâm ra hai bên, dữ dằn.",
    for: "nam",
    source: { kind: "shop", price: 3600 },
  },
  {
    id: "hair_kim_quan_ngoc",
    slot: "hair",
    code: 19,
    name: "Tóc kim quan ngọc",
    desc: "Kim quan bo tròn ôm búi, trâm ngang đính ngọc đỏ, hai dải tua dài.",
    for: "nam",
    source: { kind: "shop", price: 3800 },
  },
  {
    id: "hair_dui_ngua_phieu_dat",
    slot: "hair",
    code: 20,
    name: "Tóc đuôi ngựa phiêu dật",
    desc: "Đuôi ngựa buộc cao thẳng mượt, hai dây lụa dài bay theo mỗi bước.",
    for: "nam",
    source: { kind: "shop", price: 4000 },
  },
  {
    id: "hair_dai_bien_khoen_vang",
    slot: "hair",
    code: 21,
    name: "Tóc đại biện khoen vàng",
    desc: "Một bím tết to dài tới thắt lưng, buộc ba khoen vàng.",
    for: "nam",
    source: { kind: "shop", price: 4200 },
  },
  {
    id: "hair_lang_tu_bui_lech",
    slot: "hair",
    code: 22,
    name: "Tóc lãng tử búi lệch",
    desc: "Búi lệch một bên cài trâm chéo, lọn mái dài rủ, tóc rối nhẹ.",
    for: "nam",
    source: { kind: "shop", price: 4400 },
  },
  {
    id: "hair_nghich_phong",
    slot: "hair",
    code: 23,
    name: "Tóc nghịch phong",
    desc: "Tóc vuốt ngược dựng cao, hai bên áp sát, gáy dài chấm vai.",
    for: "nam",
    source: { kind: "shop", price: 4600 },
  },
  {
    id: "hair_doa_ma_ke",
    slot: "hair",
    code: 24,
    name: "Tóc đoạ mã kế",
    desc: "Búi lớn đổ lệch một bên, hoa to và trâm rủ, một lọn dài vắt vai.",
    for: "nu",
    source: { kind: "shop", price: 4800 },
  },
  {
    id: "hair_vong_tien_cai_nguyet",
    slot: "hair",
    code: 25,
    name: "Tóc vọng tiên cài nguyệt",
    desc: "Búi hai tầng dựng cao, trâm trăng khuyết bạc cài trước, hai dải lụa.",
    for: "nu",
    source: { kind: "shop", price: 5000 },
  },
  {
    id: "hair_te_kien_bang_do",
    slot: "hair",
    code: 26,
    name: "Tóc tề kiên băng đô",
    desc: "Tóc bồng cắt ngang vai, băng đô cài nơ một bên.",
    for: "nu",
    source: { kind: "shop", price: 5200 },
  },
  {
    id: "hair_chien_mao",
    slot: "hair",
    code: 27,
    name: "Tóc chiến mào",
    desc: "Hai bên cạo sát, sống tóc dựng cao giữa đầu, đuôi tết nhỏ sau gáy.",
    for: "nam",
    source: { kind: "shop", price: 5400 },
  },
  {
    id: "hair_truong_phat_khoen_dong",
    slot: "hair",
    code: 28,
    name: "Tóc trường phát khoen đồng",
    desc: "Tóc dài xoã, hai bím nhỏ trước tai đeo khoen đồng.",
    for: "nam",
    source: { kind: "shop", price: 5600 },
  },
  {
    id: "hair_van_quyen_ngan",
    slot: "hair",
    code: 29,
    name: "Tóc vân quyển ngắn",
    desc: "Tóc ngắn xoăn từng lọn tròn như mây, gọn mà riêng.",
    for: "nam",
    source: { kind: "shop", price: 5800 },
  },
  {
    id: "hair_tam_hoan_vong_tien",
    slot: "hair",
    code: 30,
    name: "Tóc tam hoàn vọng tiên",
    desc: "Ba vòng tóc dựng xoè trên đỉnh, chân cài hoa và trâm vàng.",
    for: "nu",
    source: { kind: "shop", price: 6000 },
  },
  {
    id: "hair_song_hoan_ben_tai",
    slot: "hair",
    code: 31,
    name: "Tóc song hoàn bên tai",
    desc: "Hai vòng bím cuộn bên tai buộc nơ, tua lụa buông dài.",
    for: "nu",
    source: { kind: "shop", price: 6200 },
  },
  {
    id: "hair_bim_vuong_mien",
    slot: "hair",
    code: 32,
    name: "Tóc bím vương miện",
    desc: "Bím tết quấn ngang đỉnh đầu như vương miện cài hoa trắng nhỏ.",
    for: "nu",
    source: { kind: "shop", price: 6400 },
  },
  {
    id: "hair_thien_su",
    slot: "hair",
    code: 33,
    name: "Tóc thiền sư",
    desc: "Đầu cạo nhẵn, chân tóc mờ sát gáy, chấm giới trên trán.",
    for: "nam",
    source: { kind: "shop", price: 6600 },
  },
  {
    id: "hair_man_hoang_long_vu",
    slot: "hair",
    code: 34,
    name: "Tóc man hoang lông vũ",
    desc: "Tóc hoang dài, dải buộc trán, ba lông chim giắt bên đầu.",
    for: "nam",
    source: { kind: "shop", price: 6800 },
  },
  {
    id: "hair_khan_trum_hai_khach",
    slot: "hair",
    code: 35,
    name: "Tóc khăn trùm hải khách",
    desc: "Khăn trùm kín đỉnh đầu thắt nút sau gáy, tóc ngắn ló ra.",
    for: "nam",
    source: { kind: "shop", price: 7000 },
  },
  {
    id: "hair_linh_xa_ke",
    slot: "hair",
    code: 36,
    name: "Tóc linh xà kế",
    desc: "Lọn tóc cuộn hình rắn vươn cao, trâm vàng xuyên ngang.",
    for: "nu",
    source: { kind: "shop", price: 7200 },
  },
  {
    id: "hair_doan_phat_no_buom",
    slot: "hair",
    code: 37,
    name: "Tóc đoản phát nơ bướm",
    desc: "Tóc ngắn ngang cằm, nơ bướm lớn cài sau đầu.",
    for: "nu",
    source: { kind: "shop", price: 7400 },
  },
  {
    id: "hair_bach_bien_tay_vuc",
    slot: "hair",
    code: 38,
    name: "Tóc bách biện tây vực",
    desc: "Tóc dài tết nhiều bím nhỏ điểm hạt vàng, chuỗi trán.",
    for: "nu",
    source: { kind: "shop", price: 7600 },
  },
  {
    id: "hair_duong_giac_bien",
    slot: "hair",
    code: 39,
    name: "Tóc dương giác biện",
    desc: "Hai bím to cuộn thành sừng cừu ôm thái dương, khoen vàng ở gốc.",
    for: "nam",
    source: { kind: "shop", price: 7800 },
  },
  {
    id: "hair_ban_bac_phong_suong",
    slot: "hair",
    code: 40,
    name: "Tóc bán bạc phong sương",
    desc: "Tóc dài, một mảng bạc lớn rủ xuống một bên mặt.",
    for: "nam",
    source: { kind: "shop", price: 8000 },
  },
  {
    id: "hair_ta_kien_buoc_lua",
    slot: "hair",
    code: 41,
    name: "Tóc tà kiên buộc lụa",
    desc: "Tóc gom lệch buộc lụa ngang vai, đuôi rủ trước ngực một bên.",
    for: "nam",
    source: { kind: "shop", price: 8200 },
  },
  {
    id: "hair_khong_tuoc_ke",
    slot: "hair",
    code: 42,
    name: "Tóc khổng tước kế",
    desc: "Tóc búi xoè như quạt sau đỉnh đầu, nan vàng viền ngọc.",
    for: "nu",
    source: { kind: "shop", price: 8400 },
  },
  {
    id: "hair_ngoc_vong_phat",
    slot: "hair",
    code: 43,
    name: "Tóc ngọc võng phát",
    desc: "Tóc dài phủ lưới ngọc trai, giọt ngọc giữa trán.",
    for: "nu",
    source: { kind: "shop", price: 8600 },
  },
  {
    id: "hair_mau_don_thien_phat",
    slot: "hair",
    code: 44,
    name: "Tóc mẫu đơn thiên phát",
    desc: "Tóc vắt hết sang một vai, bông mẫu đơn lớn cài bên tai kia.",
    for: "nu",
    source: { kind: "shop", price: 8800 },
  },
  {
    id: "face_tuoi_cuoi",
    slot: "face",
    code: 7,
    name: "Khuôn mặt tươi cười",
    desc: "Nụ cười thường trực, gặp ai cũng dễ bắt chuyện.",
    for: "chung",
    source: { kind: "start" },
  },
  {
    id: "face_huyet_van",
    slot: "face",
    code: 8,
    name: "Khuôn mặt huyết văn",
    desc: "Hai vệt đỏ dưới mắt, nhìn qua đã thấy vẻ quyết liệt.",
    for: "chung",
    source: { kind: "start" },
  },
  {
    id: "face_ngay_tho",
    slot: "face",
    code: 9,
    name: "Khuôn mặt ngây thơ",
    desc: "Đôi mắt to trong veo của người mới bước vào đường tu.",
    for: "chung",
    source: { kind: "start" },
  },
  {
    id: "face_kieu_diem",
    slot: "face",
    code: 10,
    name: "Khuôn mặt kiều diễm",
    desc: "Hoa điền giữa trán, nốt ruồi nhỏ, nét đẹp mặn mà.",
    for: "nu",
    source: { kind: "start" },
  },
  {
    id: "face_rau_ba_chom",
    slot: "face",
    code: 11,
    name: "Khuôn mặt râu ba chòm",
    desc: "Ba chòm râu dài, dáng vẻ từng trải của bậc tiền bối.",
    for: "nam",
    source: { kind: "start" },
  },
  {
    id: "face_hao_sang",
    slot: "face",
    code: 12,
    name: "Khuôn mặt hào sảng",
    desc: "Mày rậm, cười lộ răng, tính khí phóng khoáng.",
    for: "nam",
    source: { kind: "start" },
  },
  // Mặt lô 13-42 (#2999): art Dev I tự làm đã duyệt; tên + giới lấy từ bảng hình
  // (`ten` + `cho` trong `client/scripts/avatar/dau-moi-2.mjs` và `lo-3..lo-6.mjs`), KHÔNG đoán từ id.
  {
    id: "face_loi_van",
    slot: "face",
    code: 13,
    name: "Khuôn mặt lôi văn",
    desc: "Tia sét vàng giữa trán, vệt vàng dưới đuôi mắt, vẻ dữ của người luyện lôi pháp.",
    for: "nam",
    source: { kind: "shop", price: 3000 },
  },
  {
    id: "face_diep_trang",
    slot: "face",
    code: 14,
    name: "Khuôn mặt điệp trang",
    desc: "Phấn hồng toả lên đuôi mày như cánh bướm, hạt vàng dưới mắt, ấn vàng giữa mày.",
    for: "nu",
    source: { kind: "shop", price: 3100 },
  },
  {
    id: "face_ho_mi",
    slot: "face",
    code: 15,
    name: "Khuôn mặt hồ mị",
    desc: "Ánh mắt mê hoặc của hồ ly ngàn tuổi, quyến rũ và bí ẩn.",
    for: "nu",
    source: { kind: "shop", price: 3200 },
  },
  {
    id: "face_doc_nhan",
    slot: "face",
    code: 16,
    name: "Khuôn mặt độc nhãn",
    desc: "Bịt một bên mắt, bên còn lại sắc như dao của tay hành thích.",
    for: "nam",
    source: { kind: "shop", price: 3400 },
  },
  {
    id: "face_rau_quai_non",
    slot: "face",
    code: 17,
    name: "Khuôn mặt râu quai nón",
    desc: "Râu dày nối liền hai bên, dáng vẻ oai phong của hảo hán.",
    for: "nam",
    source: { kind: "shop", price: 3600 },
  },
  {
    id: "face_ban_dien_ma_van",
    slot: "face",
    code: 18,
    name: "Khuôn mặt bán diện ma văn",
    desc: "Nửa mặt khắc văn ma pháp, nửa còn lại là da thịt thường.",
    for: "chung",
    source: { kind: "shop", price: 3800 },
  },
  {
    id: "face_bach_mi_chan_nhan",
    slot: "face",
    code: 19,
    name: "Khuôn mặt bạch mi chân nhân",
    desc: "Lông mày trắng dài rủ xuống, dáng tiên phong cốt của cao nhân ẩn thế.",
    for: "nam",
    source: { kind: "shop", price: 4000 },
  },
  {
    id: "face_le_chau",
    slot: "face",
    code: 20,
    name: "Khuôn mặt lệ châu",
    desc: "Giọt lệ ngọc lấp lánh lăn trên má, đẹp mà buồn.",
    for: "nu",
    source: { kind: "shop", price: 4200 },
  },
  {
    id: "face_di_dong",
    slot: "face",
    code: 21,
    name: "Khuôn mặt dị đồng",
    desc: "Đồng tử khác màu, ánh nhìn như xuyên thấu người đối diện.",
    for: "chung",
    source: { kind: "shop", price: 4400 },
  },
  {
    id: "face_tan_hang_tinh_nghich",
    slot: "face",
    code: 22,
    name: "Khuôn mặt tàn nhang tinh nghịch",
    desc: "Đốm tàn nhang rải trên mũi, nét ngây thơ đầy sức sống.",
    for: "nu",
    source: { kind: "shop", price: 4600 },
  },
  {
    id: "face_dao_ngan_phong_tran",
    slot: "face",
    code: 23,
    name: "Khuôn mặt đao ngân phong trần",
    desc: "Vết sẹo đao đỏ trên má, râu lún phún quanh cằm, phong trần kẻ hành tẩu.",
    for: "nam",
    source: { kind: "shop", price: 4800 },
  },
  {
    id: "face_kinh_sa_che_dien",
    slot: "face",
    code: 24,
    name: "Khuôn mặt khinh sa che diện",
    desc: "Lớp sa mỏng che nửa mặt, kín đáo mà gợi cảm.",
    for: "nu",
    source: { kind: "shop", price: 5000 },
  },
  {
    id: "face_lien_an_kim_trang",
    slot: "face",
    code: 25,
    name: "Khuôn mặt liên ấn kim trang",
    desc: "Hoa sen vàng khắc trên trán, trang sức quý của khuê các.",
    for: "nu",
    source: { kind: "shop", price: 5200 },
  },
  {
    id: "face_tuong_dien",
    slot: "face",
    code: 26,
    name: "Khuôn mặt tuồng diện",
    desc: "Sơn mặt như diễn viên tuồng, màu sắc rực rỡ đầy kịch tính.",
    for: "nam",
    source: { kind: "shop", price: 5400 },
  },
  {
    id: "face_kinh_luu_ly",
    slot: "face",
    code: 27,
    name: "Khuôn mặt kính lưu ly",
    desc: "Kính tròn gọng vàng ngay ngắn trên sống mũi, dáng vẻ của người phương xa.",
    for: "chung",
    source: { kind: "shop", price: 5600 },
  },
  {
    id: "face_hong_can_che_mat",
    slot: "face",
    code: 28,
    name: "Khuôn mặt hồng cân che mặt",
    desc: "Dải cân đỏ quấn che mặt, chỉ để lộ đôi mắt tinh anh.",
    for: "chung",
    source: { kind: "shop", price: 5800 },
  },
  {
    id: "face_tuy_tien",
    slot: "face",
    code: 29,
    name: "Khuôn mặt tuý tiên",
    desc: "Vẻ say nồng của kẻ ngà say giữa chốn giang hồ, phong lưu tự tại.",
    for: "nam",
    source: { kind: "shop", price: 6000 },
  },
  {
    id: "face_mieu_tieu",
    slot: "face",
    code: 30,
    name: "Khuôn mặt miêu tiếu",
    desc: "Nụ cười mèo cong mắt, nũng nịu và tinh ranh.",
    for: "nu",
    source: { kind: "shop", price: 6200 },
  },
  {
    id: "face_than_muc",
    slot: "face",
    code: 31,
    name: "Khuôn mặt thần mục",
    desc: "Con mắt thứ ba viền vàng dựng giữa trán, ẩn chứa thần lực.",
    for: "chung",
    source: { kind: "shop", price: 6400 },
  },
  {
    id: "face_tuyet_lien_trang",
    slot: "face",
    code: 32,
    name: "Khuôn mặt tuyết liên trang",
    desc: "Hoa tuyết liên trắng nhuỵ vàng nở dưới đuôi mắt, thanh khiết như tuyết đỉnh núi.",
    for: "nu",
    source: { kind: "shop", price: 6600 },
  },
  {
    id: "face_kim_giap_dien",
    slot: "face",
    code: 33,
    name: "Khuôn mặt kim giáp diện",
    desc: "Mặt nạ kim loại vàng che nửa dưới khuôn mặt, có khe thở, khí thế tướng quân.",
    for: "chung",
    source: { kind: "shop", price: 6800 },
  },
  {
    id: "face_chien_van",
    slot: "face",
    code: 34,
    name: "Khuôn mặt chiến văn",
    desc: "Hai vạch sơn đỏ chéo mỗi bên má, một vạch dọc cằm, dấu của kẻ bách chiến.",
    for: "nam",
    source: { kind: "shop", price: 7000 },
  },
  {
    id: "face_le_chi_hong_than",
    slot: "face",
    code: 35,
    name: "Khuôn mặt lệ chí hồng thần",
    desc: "Nốt ruồi lệ dưới đuôi mắt, môi đỏ má hồng, khoé mắt điểm phấn.",
    for: "nu",
    source: { kind: "shop", price: 7200 },
  },
  {
    id: "face_bang_vai_chien_thuong",
    slot: "face",
    code: 36,
    name: "Khuôn mặt băng vải chiến thương",
    desc: "Băng vải quấn quanh vết thương trận chiến, vẻ cương nghị của chiến sĩ.",
    for: "chung",
    source: { kind: "shop", price: 7400 },
  },
  {
    id: "face_long_lan",
    slot: "face",
    code: 37,
    name: "Khuôn mặt long lân",
    desc: "Vân vảy rồng ánh kim trên má, khí chất thần thánh.",
    for: "chung",
    source: { kind: "shop", price: 7600 },
  },
  {
    id: "face_huyet_le",
    slot: "face",
    code: 38,
    name: "Khuôn mặt huyết lệ",
    desc: "Vệt đỏ như máu chảy từ mắt, vẻ dữ tợn của ma tu.",
    for: "nam",
    source: { kind: "shop", price: 7800 },
  },
  {
    id: "face_nguyet_an",
    slot: "face",
    code: 39,
    name: "Khuôn mặt nguyệt ấn",
    desc: "Trăng khuyết đỏ ôm chấm vàng giữa trán, thanh tao dưới ánh nguyệt.",
    for: "nu",
    source: { kind: "shop", price: 8000 },
  },
  {
    id: "face_phuong_nhan_kim_phan",
    slot: "face",
    code: 40,
    name: "Khuôn mặt phượng nhãn kim phấn",
    desc: "Mắt phượng tô điểm kim phấn, lộng lẫy của giai nhân quý tộc.",
    for: "nu",
    source: { kind: "shop", price: 8200 },
  },
  {
    id: "face_quy_nha_dien",
    slot: "face",
    code: 41,
    name: "Khuôn mặt quỷ nha diện",
    desc: "Mặt nạ quỷ đen viền đỏ che nửa dưới khuôn mặt, hàm nanh trắng dữ dằn.",
    for: "chung",
    source: { kind: "shop", price: 8400 },
  },
  {
    id: "face_ria_cong_lang_khach",
    slot: "face",
    code: 42,
    name: "Khuôn mặt ria cong lãng khách",
    desc: "Chòm ria cong của lãng khách giang hồ, phong thái ngông cuồng tự tại.",
    for: "nam",
    source: { kind: "shop", price: 8600 },
  },
  {
    id: "outfit_thuong",
    slot: "outfit",
    code: 6,
    name: "Y phục thường",
    desc: "Áo vải gọn gàng của đệ tử mới nhập môn, đơn giản mà đứng dáng.",
    for: "chung",
    source: { kind: "shop", price: 1500 },
  },
  {
    id: "outfit_giac_dao",
    slot: "outfit",
    code: 7,
    name: "Y phục giác đạo",
    desc: "Áo màu trầm, dành cho người ưa lặng lẽ tu hành một mình.",
    for: "chung",
    source: { kind: "shop", price: 2200 },
  },
  {
    id: "outfit_tuyet_dao",
    slot: "outfit",
    code: 8,
    name: "Y phục Tuyết Đảo",
    desc: "Áo trắng tinh viền băng, phong cách thanh thoát phương bắc.",
    for: "chung",
    source: { kind: "shop", price: 4000 },
  },
  {
    id: "outfit_vo_phuc",
    slot: "outfit",
    code: 9,
    name: "Võ phục luyện công",
    desc: "Bộ võ phục bó gọn tay chân, hợp cho việc luyện công mỗi sớm.",
    for: "chung",
    source: { kind: "start" },
  },
  {
    id: "outfit_nho_sam",
    slot: "outfit",
    code: 10,
    name: "Nho sam đối khâm",
    desc: "Áo nho sam vạt đối, phong vị người đọc sách.",
    for: "chung",
    source: { kind: "start" },
  },
  {
    id: "outfit_nhu_quan",
    slot: "outfit",
    code: 11,
    name: "Nhu quần lụa",
    desc: "Áo ngắn váy lụa xếp ly, dải lụa vắt khuỷu tay.",
    for: "nu",
    source: { kind: "start" },
  },
  {
    id: "outfit_luong_nghi",
    slot: "outfit",
    code: 12,
    name: "Lưỡng Nghi bào",
    desc: "Đạo bào hai sắc đối nhau, gợi lẽ âm dương.",
    for: "chung",
    source: { kind: "start" },
  },
  // Y phục lô 2-6 (#2999): art Dev I tự làm đã duyệt (DUYET y phục 13-36, `phuong_an: T`); tên + mô tả lấy từ bảng hình
  // (`ten` và chú thích phía trên mỗi món trong `client/scripts/avatar/trang-phuc-2..5.mjs`), KHÔNG đoán từ id. Giới theo `cho:` bảng hình.
  {
    id: "outfit_kiem_khach",
    slot: "outfit",
    code: 13,
    name: "Kiếm khách kình trang",
    desc: "Áo ngắn gọn gàng, đai da chéo ngực, một bên vai đính giáp và bao tay da, phong cách kiếm khách hành tẩu.",
    for: "nam",
    source: { kind: "shop", price: 3200 },
  },
  {
    id: "outfit_long_van",
    slot: "outfit",
    code: 14,
    name: "Long văn cẩm bào",
    desc: "Bào gấm thêu rồng vàng uốn từ gấu lên ngực, sau lưng là con rồng cuộn tròn, uy nghi của người có địa vị.",
    for: "nam",
    source: { kind: "shop", price: 3450 },
  },
  {
    id: "outfit_bach_diep",
    slot: "outfit",
    code: 15,
    name: "Bách điệp quần",
    desc: "Váy chuyển màu dần xuống gấu, đàn bướm trắng bay quanh vạt và nơ lớn sau lưng, dịu dàng như mùa xuân.",
    for: "nu",
    source: { kind: "shop", price: 3700 },
  },
  {
    id: "outfit_phuong_vu",
    slot: "outfit",
    code: 16,
    name: "Phượng vũ hà y",
    desc: "Hà y vạt ba tầng lông phượng, sau lưng buông ba lông đuôi điểm mắt vàng, lộng lẫy như phượng bay.",
    for: "nu",
    source: { kind: "shop", price: 3950 },
  },
  {
    id: "outfit_mac_truc",
    slot: "outfit",
    code: 17,
    name: "Mặc trúc trường sam",
    desc: "Trường sam trắng vẽ trúc bằng mực, gấu và tay loang mực nhạt, thanh bạch của kẻ sĩ ưa trúc.",
    for: "chung",
    source: { kind: "shop", price: 4200 },
  },
  {
    id: "outfit_tinh_ha",
    slot: "outfit",
    code: 18,
    name: "Tinh hà đạo bào",
    desc: "Đạo bào nền trời đêm, dải ngân hà vắt chéo vạt với sao trắng vàng và trăng khuyết sau lưng.",
    for: "chung",
    source: { kind: "shop", price: 4450 },
  },
  {
    id: "outfit_ca_sa",
    slot: "outfit",
    code: 19,
    name: "Kim ô cà sa",
    desc: "Cà sa đỏ kẻ ô vàng khoác chéo ngoài áo tu, hở một bên vai, dáng thiền nhân hành cước.",
    for: "nam",
    source: { kind: "shop", price: 4700 },
  },
  {
    id: "outfit_thu_bi",
    slot: "outfit",
    code: 20,
    name: "Thú bì chiến y",
    desc: "Chiến y may từ da thú đốm, lông trắng ở vai và eo, chuỗi nanh trước ngực, dữ dội của thợ săn.",
    for: "nam",
    source: { kind: "shop", price: 4950 },
  },
  {
    id: "outfit_lien_hoa",
    slot: "outfit",
    code: 21,
    name: "Liên hoa vũ y",
    desc: "Vũ y cánh sen lớn mọc ngược từ gấu váy và cả bông sen nở sau lưng, thanh tao như tiên nữ dưới ao.",
    for: "nu",
    source: { kind: "shop", price: 5200 },
  },
  {
    id: "outfit_linh_lung",
    slot: "outfit",
    code: 22,
    name: "Linh lung hồ phục",
    desc: "Hồ phục áo ngắn quần bó, thắt lưng treo hàng đồng vàng và chuỗi hạt trước ngực, xinh xắn của nữ lang hành.",
    for: "nu",
    source: { kind: "shop", price: 5450 },
  },
  {
    id: "outfit_hai_trieu",
    slot: "outfit",
    code: 23,
    name: "Hải triều trường bào",
    desc: "Trường bào sóng vảy cuộn từ gấu, ngọn sóng bọt trắng và mặt trời vàng trên lưng, như mang theo thủy triều.",
    for: "chung",
    source: { kind: "shop", price: 5700 },
  },
  {
    id: "outfit_hong_mai",
    slot: "outfit",
    code: 24,
    name: "Hồng mai trường sam",
    desc: "Trường sam thêu cành mai vắt chéo từ gấu lên đai, hoa đỏ nhuỵ vàng và cánh rơi lác đác, hương xuân lạnh.",
    for: "chung",
    source: { kind: "shop", price: 5950 },
  },
  {
    id: "outfit_vay_giap",
    slot: "outfit",
    code: 25,
    name: "Vảy giáp chiến bào",
    desc: "Chiến bào giáp vảy che ngực với hộ tâm kính vàng, váy giáp phiến hai tầng và bao tay sắt, vững chãi ra trận.",
    for: "nam",
    source: { kind: "shop", price: 6200 },
  },
  {
    id: "outfit_duoc_coc",
    slot: "outfit",
    code: 26,
    name: "Dược cốc thanh sam",
    desc: "Thanh sam thầy thuốc với tạp dề trắng thêu cành lá, hồ lô và túi thuốc đeo bên hông, của lương y hành tẩu.",
    for: "chung",
    source: { kind: "shop", price: 6450 },
  },
  {
    id: "outfit_mau_don",
    slot: "outfit",
    code: 27,
    name: "Mẫu đơn cung trang",
    desc: "Cung trang váy ngang ngực xếp ly hai màu, mẫu đơn lớn thêu ở gấu và yếm rực rỡ, quý phái trong cung.",
    for: "nu",
    source: { kind: "shop", price: 6700 },
  },
  {
    id: "outfit_loi_van",
    slot: "outfit",
    code: 28,
    name: "Lôi vân kình bào",
    desc: "Kình bào nền sẫm với tia sét vàng gãy khúc chạy từ vai xuống gấu và mây cuộn, uy lực của người thúc lôi.",
    for: "nam",
    source: { kind: "shop", price: 6950 },
  },
  {
    id: "outfit_nghe_thuong",
    slot: "outfit",
    code: 29,
    name: "Nghê thường tam tầng",
    desc: "Nghê thường váy ba tầng mép lượn, mỗi tầng một màu với hạt vàng dọc mép, điệu múa trên mây.",
    for: "nu",
    source: { kind: "shop", price: 7200 },
  },
  {
    id: "outfit_ky_ban",
    slot: "outfit",
    code: 30,
    name: "Kỳ bàn đạo bào",
    desc: "Đạo bào nửa vạt là bàn cờ vây kẻ lưới với quân đen trắng, nửa kia trơn, của người ưa kỳ đạo.",
    for: "chung",
    source: { kind: "shop", price: 7450 },
  },
  {
    id: "outfit_bach_cot",
    slot: "outfit",
    code: 31,
    name: "Bạch cốt chiến giáp",
    desc: "Chiến giáp khung xương sườn trắng ôm ngực, sọ thú trên vai và vạt da xé dải, âm trầm của tử linh tướng.",
    for: "nam",
    source: { kind: "shop", price: 7700 },
  },
  {
    id: "outfit_hy_phuc",
    slot: "outfit",
    code: 32,
    name: "Hỷ phục uyên ương",
    desc: "Hỷ phục đỏ với vân vai vàng, hoa tròn lớn giữa vạt và gấu sóng vàng, may mắn cho đôi uyên ương.",
    for: "chung",
    source: { kind: "shop", price: 7950 },
  },
  {
    id: "outfit_bang_tinh",
    slot: "outfit",
    code: 33,
    name: "Băng tinh vũ y",
    desc: "Vũ y tinh thể băng mọc từ gấu, mỗi mũi hai mặt sáng tối và hoa tuyết sau lưng, trong suốt như mùa đông.",
    for: "nu",
    source: { kind: "shop", price: 8200 },
  },
  {
    id: "outfit_thoa_y",
    slot: "outfit",
    code: 34,
    name: "Thoa y ngư ẩn",
    desc: "Thoa y áo tơi rơm ba tầng phủ vai và lưng, dây thừng thắt eo và quần xắn, giản dị của ngư gia ẩn cư.",
    for: "nam",
    source: { kind: "shop", price: 8450 },
  },
  {
    id: "outfit_thu_phong",
    slot: "outfit",
    code: 35,
    name: "Thu phong lạc diệp",
    desc: "Y phục gấu nhuộm loang màu lá, lá phong lớn nhỏ bay chéo, sắc thu rực rỡ trên đường hành tẩu.",
    for: "chung",
    source: { kind: "shop", price: 8700 },
  },
  {
    id: "outfit_son_toc",
    slot: "outfit",
    code: 36,
    name: "Sơn tộc ngân sức",
    desc: "Y phục chàm sẫm với vòng cổ bạc trăng khuyết, dải thêu hình thoi và tua bạc quanh gấu, của sơn tộc miền núi.",
    for: "nu",
    source: { kind: "shop", price: 8950 },
  },
  {
    id: "cloak_bach_tuyet",
    slot: "cloak",
    code: 4,
    name: "Áo choàng bạch tuyết",
    desc: "Choàng trắng như tuyết, nhẹ tênh, dành cho người ở miền băng giá.",
    for: "chung",
    source: { kind: "shop", price: 3000 },
  },
  // Áo choàng lô 2-6 (#2999): art Dev I tự làm đã duyệt (DUYET AO-05..AO-12, `phuong_an: T`); tên + mô tả lấy từ bảng hình
  // (`ten` và chú thích phía trên mỗi món trong `client/scripts/avatar/trang-phuc-2..5.mjs`), KHÔNG đoán từ id.
  {
    id: "cloak_hac_vu",
    slot: "cloak",
    code: 5,
    name: "Hạc vũ sưởng",
    desc: "Choàng lông hạc xếp lớp, hàng lông cuối nhuộm đen, vạt nhẹ bay như cánh hạc lướt sương.",
    for: "chung",
    source: { kind: "shop", price: 3200 },
  },
  {
    id: "cloak_viem_van",
    slot: "cloak",
    code: 6,
    name: "Viêm vân phi phong",
    desc: "Choàng nền đen, lửa bốc từ gấu lên với lõi vàng rực, ấm như đeo theo một ngọn lửa nhỏ.",
    for: "chung",
    source: { kind: "shop", price: 3600 },
  },
  {
    id: "cloak_long_lan",
    slot: "cloak",
    code: 7,
    name: "Long lân phi phong",
    desc: "Choàng vảy rồng viền vàng, sống lưng dọc một hàng gai, dáng uy nghi như khoác da rồng cổ xưa.",
    for: "chung",
    source: { kind: "shop", price: 4000 },
  },
  {
    id: "cloak_son_thuy",
    slot: "cloak",
    code: 8,
    name: "Sơn thuỷ phi phong",
    desc: "Choàng như tranh thuỷ mặc: núi sương mờ và vầng nhật đỏ, thanh bình thoát tục khỏi bụi trần.",
    for: "chung",
    source: { kind: "shop", price: 4400 },
  },
  {
    id: "cloak_khong_tuoc",
    slot: "cloak",
    code: 9,
    name: "Khổng tước phi phong",
    desc: "Choàng lông công xếp lớp, mỗi chót lông điểm một mắt vàng lam lấp lánh khi bước đi.",
    for: "chung",
    source: { kind: "shop", price: 4800 },
  },
  {
    id: "cloak_thai_cuc",
    slot: "cloak",
    code: 10,
    name: "Thái cực phi phong",
    desc: "Choàng hai sắc đối nhau, thái cực giữa lưng vòng quẻ vây quanh, gợi lẽ âm dương chuyển động.",
    for: "chung",
    source: { kind: "shop", price: 5200 },
  },
  {
    id: "cloak_da_duc",
    slot: "cloak",
    code: 11,
    name: "Dạ dực phi phong",
    desc: "Choàng cánh dơi vươn từ cổ, gấu khoét vòm giữa các gân, dáng dữ mà vẫn bay bổng tiêu dao.",
    for: "chung",
    source: { kind: "shop", price: 5600 },
  },
  {
    id: "cloak_phuong_vi",
    slot: "cloak",
    code: 12,
    name: "Phượng vĩ phi phong",
    desc: "Choàng lông đuôi phượng xếp vạt, sẫm ở vai chuyển sang lửa vàng rực ở gấu, lộng lẫy khi di chuyển.",
    for: "chung",
    source: { kind: "shop", price: 6000 },
  },
  {
    id: "ws_thanh_van",
    slot: "weaponSkin",
    code: 5,
    name: "Thanh vân kiếm ý",
    desc: "Lưỡi kiếm nổi vân mây nhạt, thanh thoát như kiếm khách giang hồ.",
    for: "chung",
    source: { kind: "shop", price: 3500 },
  },
  {
    id: "ws_le_hoa",
    slot: "weaponSkin",
    code: 6,
    name: "Lệ hoa hỏa vũ",
    desc: "Vũ khí loé hoa lửa mỗi khi vung, rực rỡ mà nóng bỏng.",
    for: "chung",
    source: { kind: "shop", price: 3500 },
  },
  {
    id: "ws_bang_tinh",
    slot: "weaponSkin",
    code: 7,
    name: "Băng tinh kiếm quang",
    desc: "Vũ khí phủ lớp tinh băng lạnh giá, ánh sáng xanh mờ.",
    for: "chung",
    source: { kind: "shop", price: 4500 },
  },
  // Vũ khí lô 1 (mã 8-15, #2999): art Dev I tự làm đã duyệt (`weapon-8..15.png`); id + tên lấy ĐÚNG từ bảng hình
  // (`KIEM_LO_3` / `KIEM_LO_4` trong `client/scripts/avatar/lo-3.mjs` / `lo-4.mjs`), KHÔNG chép sang `SHOP` / shop.mjs.
  {
    id: "ws_thanh_truc",
    slot: "weaponSkin",
    code: 8,
    name: "Thanh trúc trượng",
    desc: "Gậy trúc xanh mướt, nhánh lá non xòe ở gốc, nhẹ nhàng mà ngầm sắc sảo của người ở ẩn.",
    for: "chung",
    source: { kind: "shop", price: 4000 },
  },
  {
    id: "ws_long_cot",
    slot: "weaponSkin",
    code: 9,
    name: "Long cốt kiếm",
    desc: "Kiếm đúc từ xương sống rồng, đốt trắng gai nhọn hai bên, lõi đỏ rực.",
    for: "chung",
    source: { kind: "shop", price: 4400 },
  },
  {
    id: "ws_phong_nguyet",
    slot: "weaponSkin",
    code: 10,
    name: "Phong nguyệt phiến",
    desc: "Quạt xoè nan sẫm, giấy hai màu in trăng rằm giữa mặt, phe phẩy gọi gió trăng.",
    for: "chung",
    source: { kind: "shop", price: 4800 },
  },
  {
    id: "ws_dao_hoa",
    slot: "weaponSkin",
    code: 11,
    name: "Đào hoa chi",
    desc: "Cành đào khẳng khiu nở hoa hồng nhuỵ vàng, đẹp mà ngầm chứa sát cơ.",
    for: "chung",
    source: { kind: "shop", price: 5200 },
  },
  {
    id: "ws_loi_dinh",
    slot: "weaponSkin",
    code: 12,
    name: "Lôi đình nhận",
    desc: "Bảo nhận lưỡi gãy khúc như tia sét, lõi trắng lóe sáng mỗi khi vung.",
    for: "chung",
    source: { kind: "shop", price: 5600 },
  },
  {
    id: "ws_ngoc_tieu",
    slot: "weaponSkin",
    code: 13,
    name: "Bích ngọc tiêu",
    desc: "Tiêu ngọc thon gọn, khoen vàng và lỗ bấm, tua dài rủ, tiếng vang xa.",
    for: "chung",
    source: { kind: "shop", price: 6000 },
  },
  {
    id: "ws_phan_quan",
    slot: "weaponSkin",
    code: 14,
    name: "Phán quan bút",
    desc: "Bút lớn cán sơn, khoen vàng, ngòi lông trắng chấm mực, nét ra phán xét sinh tử.",
    for: "chung",
    source: { kind: "shop", price: 6400 },
  },
  {
    id: "ws_nhat_nguyet",
    slot: "weaponSkin",
    code: 15,
    name: "Nhật nguyệt luân",
    desc: "Vòng lưỡi răng cưa xoay, tay nắm bắt ngang lòng vòng, chém mạnh như nhật nguyệt giao chiến.",
    for: "chung",
    source: { kind: "shop", price: 6800 },
  },
  // Vũ khí lô 2 (#2999, mã 16-31): art Dev I tự làm đã duyệt; tên + mô tả lấy từ bảng hình
  // (`ten` + chú thích phía trên mỗi món trong `lo-4..lo-6.mjs`), KHÔNG đoán từ id.
  {
    id: "ws_thien_la",
    slot: "weaponSkin",
    code: 16,
    name: "Thiên la tán",
    desc: "Chiếc tán gấp vải hồng phình giữa, đầu nhọn bịt vàng, gập lại vừa tay.",
    for: "chung",
    source: { kind: "shop", price: 7200 },
  },
  {
    id: "ws_linh_xa",
    slot: "weaponSkin",
    code: 17,
    name: "Linh xà tiên",
    desc: "Roi mềm uốn khúc như rắn trườn, đầu rắn há miệng, đôi mắt vàng lóe sáng.",
    for: "chung",
    source: { kind: "shop", price: 7600 },
  },
  {
    id: "ws_lang_nha",
    slot: "weaponSkin",
    code: 18,
    name: "Lang nha chuỳ",
    desc: "Chuỳ cán ngắn, đầu tròn bọc gai nhọn chìa ra mọi hướng, vung nặng.",
    for: "chung",
    source: { kind: "shop", price: 8000 },
  },
  {
    id: "ws_cau_hon",
    slot: "weaponSkin",
    code: 19,
    name: "Câu hồn liêm",
    desc: "Liêm cán dài, lưỡi cong lớn quặp về phía chuôi, sáng lạnh ở mép.",
    for: "chung",
    source: { kind: "shop", price: 8400 },
  },
  {
    id: "ws_ban_nguyet",
    slot: "weaponSkin",
    code: 20,
    name: "Bán nguyệt đao",
    desc: "Đao cán dài, lưỡi bản lớn bụng cong như vầng bán nguyệt, vung nặng mà mượt.",
    for: "chung",
    source: { kind: "shop", price: 8800 },
  },
  {
    id: "ws_tam_xoa",
    slot: "weaponSkin",
    code: 21,
    name: "Tam xoa kích",
    desc: "Kích ba mũi nhọn, thanh ngang vàng nối giữa, đâm nhanh và hiểm.",
    for: "chung",
    source: { kind: "shop", price: 9200 },
  },
  {
    id: "ws_phat_tran",
    slot: "weaponSkin",
    code: 22,
    name: "Vân tiêu phất trần",
    desc: "Phất trần cán ngọc ngắn, chùm lông trắng buông cong mềm, phe phẩy gạt đòn.",
    for: "chung",
    source: { kind: "shop", price: 9600 },
  },
  {
    id: "ws_chien_phu",
    slot: "weaponSkin",
    code: 23,
    name: "Song diện chiến phủ",
    desc: "Chiến phủ hai lưỡi bán nguyệt đối xứng, cán chắc, bổ mạnh.",
    for: "chung",
    source: { kind: "shop", price: 10000 },
  },
  {
    id: "ws_ty_ba",
    slot: "weaponSkin",
    code: 24,
    name: "Ngọc diện tỳ bà",
    desc: "Tỳ bà cần ngắn, bầu gỗ hình quả lê, dây vàng, tiếng vang xa.",
    for: "chung",
    source: { kind: "shop", price: 10400 },
  },
  {
    id: "ws_nguyet_linh",
    slot: "weaponSkin",
    code: 25,
    name: "Nguyệt linh trượng",
    desc: "Trượng đỉnh trăng khuyết vàng ôm viên ngọc lam sáng, tua lụa rủ dài.",
    for: "chung",
    source: { kind: "shop", price: 10800 },
  },
  {
    id: "ws_cuu_hoan",
    slot: "weaponSkin",
    code: 26,
    name: "Cửu hoàn đại đao",
    desc: "Đại đao bản rộng, sống đao xỏ chuỗi khoen vàng leng keng mỗi bước.",
    for: "chung",
    source: { kind: "shop", price: 11200 },
  },
  {
    id: "ws_cot_bong",
    slot: "weaponSkin",
    code: 27,
    name: "Cổ thú cốt bổng",
    desc: "Bổng chuỳ làm từ xương thú, hai đầu u tròn, thân trắng nứt nẻ cổ kính.",
    for: "chung",
    source: { kind: "shop", price: 11600 },
  },
  {
    id: "ws_lac_nhat",
    slot: "weaponSkin",
    code: 28,
    name: "Lạc nhật cung",
    desc: "Cung cong hai cánh rộng, dây trắng căng, bắn tên lao nhanh.",
    for: "chung",
    source: { kind: "shop", price: 12000 },
  },
  {
    id: "ws_thien_thu",
    slot: "weaponSkin",
    code: 29,
    name: "Vô tự thiên thư",
    desc: "Thiên thư mở dở, hai trục đỏ bịt vàng, giấy ngà vạch mực ngang, ẩn nghĩa.",
    for: "chung",
    source: { kind: "shop", price: 12400 },
  },
  {
    id: "ws_ban_xa",
    slot: "weaponSkin",
    code: 30,
    name: "Bàn xà mâu",
    desc: "Mâu lưỡi lượn ba khúc như rắn trườn, sống trắng, mũi thon nhọn.",
    for: "chung",
    source: { kind: "shop", price: 12800 },
  },
  {
    id: "ws_that_tinh",
    slot: "weaponSkin",
    code: 31,
    name: "Thất tinh cổ kiếm",
    desc: "Cổ kiếm sẫm, khảm bảy ngôi sao vàng nối thành nét, sáng ngầm.",
    for: "chung",
    source: { kind: "shop", price: 13200 },
  },
];

/** Chỉ mục tra nhanh, KHÔNG dùng đối tượng thường làm bảng (`"constructor"` không phải `undefined`): dùng `Map`. */
export interface CosmeticIndex {
  byId: ReadonlyMap<string, CosmeticDef>;
  /** Khoá `<ô>:<mã>`. */
  bySlotCode: ReadonlyMap<string, CosmeticDef>;
}

const INDEX_CACHE = new WeakMap<readonly CosmeticDef[], CosmeticIndex>();

/** Dựng (và nhớ) chỉ mục của một bảng; trùng id / ô+mã thì giữ mục ĐẦU (bộ kiểm báo lỗi riêng). */
export function cosmeticIndexOf(table: readonly CosmeticDef[] = COSMETICS): CosmeticIndex {
  const hit = INDEX_CACHE.get(table);
  if (hit) return hit;
  const byId = new Map<string, CosmeticDef>();
  const bySlotCode = new Map<string, CosmeticDef>();
  for (const d of table) {
    if (!byId.has(d.id)) byId.set(d.id, d);
    const k = `${d.slot}:${d.code}`;
    if (!bySlotCode.has(k)) bySlotCode.set(k, d);
  }
  const idx: CosmeticIndex = { byId, bySlotCode };
  INDEX_CACHE.set(table, idx);
  return idx;
}

/** Tra theo id BẤT KỲ (id từ tin nhắn / tệp lưu): không có thì `undefined`, `"constructor"` cũng vậy. */
export function cosmeticOf(
  id: unknown,
  table: readonly CosmeticDef[] = COSMETICS,
): CosmeticDef | undefined {
  return typeof id === "string" ? cosmeticIndexOf(table).byId.get(id) : undefined;
}

/** Tra theo (ô, mã). */
export function cosmeticAt(
  slot: CosmeticSlot,
  code: number,
  table: readonly CosmeticDef[] = COSMETICS,
): CosmeticDef | undefined {
  return cosmeticIndexOf(table).bySlotCode.get(`${slot}:${code}`);
}

/** Mục dùng được cho giới `gender`. */
export function cosmeticFitsGender(def: CosmeticDef, gender: Gender): boolean {
  return def.for === "chung" || def.for === gender;
}

/**
 * Người sở hữu `owned` có được dùng mục này không: chưa gỡ (`retired`), hợp giới, và là mục `start` hoặc có trong kho.
 * Mục đã gỡ mà người đó đang đeo thì `sanitizeLook` vẫn để nguyên (so với giá trị hiện có), không qua hàm này.
 */
export function cosmeticAvailable(
  def: CosmeticDef,
  gender: Gender,
  owned: ReadonlySet<string>,
): boolean {
  if (def.retired === true || !cosmeticFitsGender(def, gender)) return false;
  return def.source.kind === "start" || owned.has(def.id);
}

// ---------------------------------------------------------------------------------------------------------------
// Kho ngoại trang theo LINH HỒN (`Soul.wardrobe`): giữ qua mọi kiếp (như danh hiệu), ghi bởi máy chủ qua MỘT cổng cấp.
// ---------------------------------------------------------------------------------------------------------------

export interface SoulWardrobe {
  /** id `COSMETICS` đã sở hữu, không trùng, tối đa `WARDROBE_MAX`. Mục `start` không cần ghi. */
  owned: string[];
}

/**
 * Đọc từ tệp lưu (KHÔNG tin): giữ id đúng VĂN PHẠM (`COSMETIC_ID_RE`), bỏ trùng, cắt ở `WARDROBE_MAX`; không còn id nào thì `undefined` (không ghi trường rỗng).
 * KHÔNG lọc theo bảng `COSMETICS` hiện tại (như `sanitizeSocial` với thành tựu): nếu bản chạy thật phải lùi về bản cũ có bảng ngắn hơn rồi lưu, các id mới
 * không được mất vĩnh viễn. Id không có trong bảng chỉ bị bỏ qua lúc DÙNG (`cosmeticOf` trả `undefined`), không bị xoá khỏi kho.
 */
export function sanitizeWardrobe(raw: unknown): SoulWardrobe | undefined {
  if (raw === null || typeof raw !== "object" || Array.isArray(raw)) return undefined;
  const list = (raw as { owned?: unknown }).owned;
  if (!Array.isArray(list)) return undefined;
  const seen = new Set<string>();
  for (const id of list) {
    if (seen.size >= WARDROBE_MAX) break;
    if (typeof id === "string" && COSMETIC_ID_RE.test(id)) seen.add(id);
  }
  return seen.size > 0 ? { owned: [...seen] } : undefined;
}

export type WardrobeGrant =
  { ok: true; wardrobe: SoulWardrobe; added: boolean } | { ok: false; reason: "unknown" | "full" };

/**
 * Thêm một ngoại trang vào kho (thuần, KHÔNG sửa `w`). Idempotent: đã có hoặc là mục `start` thì `added: false`, kho giữ nguyên (nhận hai lần = một).
 * Id lạ -> `unknown`; kho đầy -> `full` (không gỡ mục nào). Cổng duy nhất của máy chủ (`grantCosmetic`) bọc hàm này.
 */
export function wardrobeWith(
  w: SoulWardrobe | undefined,
  id: unknown,
  table: readonly CosmeticDef[] = COSMETICS,
): WardrobeGrant {
  const def = cosmeticOf(id, table);
  if (!def) return { ok: false, reason: "unknown" };
  const owned = w?.owned ?? [];
  if (def.source.kind === "start" || owned.includes(def.id))
    return { ok: true, wardrobe: { owned: [...owned] }, added: false };
  if (owned.length >= WARDROBE_MAX) return { ok: false, reason: "full" };
  return { ok: true, wardrobe: { owned: [...owned, def.id] }, added: true };
}
