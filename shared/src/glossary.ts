// Từ điển Tiên Giới (issue #1198, mục 61.1): nguồn chung máy đọc được cho mọi agent nội dung (D / E / G)
// và cho `npm run check:content` của Dev F kiểm thuật ngữ. A đã chốt khung giao diện; E điền dữ liệu từ CHÍNH mã nguồn.
//
// KHÁC `ngon-ngu.test.ts` (rule (d) "Linh thạch" viết tay): đây là BẢNG dữ liệu tổng quát — thêm thuật ngữ chỉ cần thêm dòng,
// không đụng logic kiểm. `glossaryViolations` thuần hàm, KHÔNG đọc tệp, KHÔNG import dữ liệu từ nơi nào khác (chỉ kiểu).
//
// LUẬT KHớp (đúng hợp đồng issue #1198, A chốt review #1318): mỗi biến thể `wrong` khớp CHÍNH XÁC — CHUỖI TỪ (bao quanh bởi
// ranh giới chữ, không dính chữ khác hai bên) + PHÂN BIỆT dấu thanh + PHÂN BIỆT hoa / thường. Biến thể sai liệt kê TƯỜNG MINH
// trong `wrong` (vd "Truc Co" thiếu dấu, "truc co" thường, "Linh thach" hoa L thiếu dấu). Trùng hệt `canonical` thì bỏ qua.
// KHÔNG bóc dấu (NFKD): hết lệch tọa độ với ký tự kéo dài (vd "…"), và "Lối" ≠ "Loi" (không nhập nhằng) => thêm được mọi hệ.
// Đánh đổi: dạng thiếu dấu MỘT PHẦN ("Trúc Co") không bắt nếu không liệt kê — lỗi thật của agent là bỏ HẾT dấu hoặc sai hoa thường, đều liệt kê được.

export type GlossaryGroup =
  "canh-gioi" | "he" | "pham-cap" | "tien-te" | "khai-niem" | "dia-danh" | "nhan-vat";

export interface GlossaryTerm {
  /** Duy nhất, dạng `<nhóm>.<ten>` (vd "canh-gioi.truc-co"). */
  id: string;
  /** Nhóm để lọc / báo cáo. */
  group: GlossaryGroup;
  /** Cách viết chuẩn (đúng hoa / thường). */
  canonical: string;
  /** Biến thể SAI hay gặp, khớp CHÍNH XÁC (phân biệt dấu + hoa thường — xem luật trên). Liệt kê tường minh mọi dạng sai: thiếu dấu, sai hoa thường. */
  wrong: readonly string[];
  /** Quy tắc kèm (khi nào viết hoa, lưu ý dễ lẫn...). */
  note?: string;
}

/**
 * BẢNG TỪ ĐIỂN. Dữ liệu điền từ CHÍNH mã nguồn (realms.ts / map.ts / items.ts / ambush.ts / reincarnation.ts...), KHÔNG bịa.
 * CHƯA phủ hết: tên trùm / NPC thường (cần xử lý riêng), một số khái niệm (Duyên dễ lẫn "cơ duyên") — bổ sung các lượt sau.
 * HỆ: matcher khớp CHÍNH XÁC (không bóc dấu) nên KHÔNG nhập nhằng ("Lôi" ≠ "Lối") => có thể thêm đủ 10 hệ. Casing (hoa/thường) của MỌI hệ để Dev G chốt ở #1199 —
 * nên các term hệ CHỈ có wrong thiếu dấu (vd "Loi", "Hoa", "Bang"), KHÔNG có wrong hoa/thường cho tới khi G chốt. Kim/Phong KHÔNG dấu → bỏ wrong.
 */
export const GLOSSARY: readonly GlossaryTerm[] = [
  // --- Cảnh giới (realms.ts: REALMS) ---
  {
    id: "canh-gioi.pham-nhan",
    group: "canh-gioi",
    canonical: "Phàm Nhân",
    wrong: ["Pham Nhan", "pham nhan"],
  },
  {
    id: "canh-gioi.luyen-khi",
    group: "canh-gioi",
    canonical: "Luyện Khí",
    wrong: ["Luyen Khi", "luyen khi"],
  },
  {
    id: "canh-gioi.truc-co",
    group: "canh-gioi",
    canonical: "Trúc Cơ",
    wrong: ["Truc Co", "truc co"],
  },
  {
    id: "canh-gioi.kim-dan",
    group: "canh-gioi",
    canonical: "Kim Đan",
    wrong: ["Kim Dan", "kim dan"],
  },
  {
    id: "canh-gioi.nguyen-anh",
    group: "canh-gioi",
    canonical: "Nguyên Anh",
    wrong: ["Nguyen Anh", "nguyen anh"],
  },
  {
    id: "canh-gioi.hoa-than",
    group: "canh-gioi",
    canonical: "Hóa Thần",
    wrong: ["Hoa Than", "hoa than"],
  },
  {
    id: "canh-gioi.luyen-hu",
    group: "canh-gioi",
    canonical: "Luyện Hư",
    wrong: ["Luyen Hu", "luyen hu"],
  },
  {
    id: "canh-gioi.hop-the",
    group: "canh-gioi",
    canonical: "Hợp Thể",
    wrong: ["Hop The", "hop the"],
  },
  {
    id: "canh-gioi.dai-thua",
    group: "canh-gioi",
    canonical: "Đại Thừa",
    wrong: ["Dai Thua", "dai thua"],
    note: "Thừa KHÔNG phải 'Thăng'.",
  },
  {
    id: "canh-gioi.do-kiep",
    group: "canh-gioi",
    canonical: "Độ Kiếp",
    wrong: ["Do Kiep", "do kiep"],
  },

  // --- Địa danh (map.ts: tên bản đồ thường) ---
  {
    id: "dia-danh.lac-ha-tran",
    group: "dia-danh",
    canonical: "Lạc Hà Trấn",
    wrong: ["Lac Ha Tran", "lac ha tran"],
  },
  {
    id: "dia-danh.hac-phong-coc",
    group: "dia-danh",
    canonical: "Hắc Phong Cốc",
    wrong: ["Hac Phong Coc", "hac phong coc"],
  },
  {
    id: "dia-danh.am-suong-trach",
    group: "dia-danh",
    canonical: "Âm Sương Trạch",
    wrong: ["Am Suong Trach", "am suong trach"],
  },
  {
    id: "dia-danh.han-van-linh",
    group: "dia-danh",
    canonical: "Hàn Vân Lĩnh",
    wrong: ["Han Van Linh", "han van linh"],
  },

  // --- Địa danh + quốc gia của mạch truyện mục 75 (`docs/COT_TRUYEN.md`; nguồn Vạn Kiếp Tu Tiên theo AGENTS.md Asset nguồn 3) ---
  {
    id: "dia-danh.vinh-trieu-hai",
    group: "dia-danh",
    canonical: "Vĩnh Triều Hải",
    wrong: ["Vinh Trieu Hai", "vinh trieu hai"],
    note: "Biển có triều rút lộ Triều Khư (chương 7).",
  },
  {
    id: "dia-danh.lang-hoang",
    group: "dia-danh",
    canonical: "Lang Hoang",
    wrong: [],
    note: "Bản đồ chương 5 (Hóa Thần), lãnh địa Lang tộc; không dấu nên không có biến thể sai.",
  },
  {
    id: "dia-danh.uy-van-kinh",
    group: "dia-danh",
    canonical: "Uy Vân Kinh",
    wrong: ["Uy Van Kinh", "uy van kinh"],
    note: "Kinh đô Lương Quốc, bản đồ chương 6.",
  },
  {
    id: "dia-danh.tuyet-dao-quan",
    group: "dia-danh",
    canonical: "Tuyết Đao Quan",
    wrong: ["Tuyet Dao Quan", "tuyet dao quan"],
    note: "Cửa ải trước Lang Hoang (Lương Quốc).",
  },
  {
    id: "dia-danh.trieu-khu",
    group: "dia-danh",
    canonical: "Triều Khư",
    wrong: ["Trieu Khu", "trieu khu"],
    note: "Đáy Vĩnh Triều Hải lộ ra khi triều rút, bản đồ chương 7.",
  },
  {
    id: "dia-danh.u-hon-dien",
    group: "dia-danh",
    canonical: "U Hồn Điện",
    wrong: ["U Hon Dien", "u hon dien"],
    note: "Di tích sa mạc Hạt tộc, bản đồ chương 8.",
  },
  {
    id: "dia-danh.vong-quan",
    group: "dia-danh",
    canonical: "Vọng Quan",
    wrong: ["Vong Quan", "vong quan"],
    note: "Trạm ở U Hồn Điện (chương 8); KHÔNG lẫn bến 'Vong Xuyên'.",
  },
  {
    id: "dia-danh.kiem-trach",
    group: "dia-danh",
    canonical: "Kiếm Trạch",
    wrong: ["Kiem Trach", "kiem trach"],
    note: "Chiến trường Đoạn Thiên, bản đồ chương 9.",
  },
  {
    id: "dia-danh.tieu-phong-quan",
    group: "dia-danh",
    canonical: "Tiểu Phong Quan",
    wrong: ["Tieu Phong Quan", "tieu phong quan"],
    note: "Trạm ở Kiếm Trạch (chương 9).",
  },
  {
    id: "dia-danh.thien-mon-ha",
    group: "dia-danh",
    canonical: "Thiên Môn Hạ",
    wrong: ["Thien Mon Ha", "thien mon ha"],
    note: "Dưới chân cửa trời, bản đồ chương 10.",
  },
  {
    id: "dia-danh.ben-cuoi",
    group: "dia-danh",
    canonical: "Bến Cuối",
    wrong: ["Ben Cuoi", "ben cuoi"],
    note: "Trạm ở Thiên Môn Hạ (chương 10), chỗ cuối của Lão Đò; KHÔNG lẫn 'Bến Vong Xuyên'.",
  },
  {
    id: "dia-danh.dai-ung",
    group: "dia-danh",
    canonical: "Đại Ung",
    wrong: ["Dai Ung", "dai ung"],
    note: "Nước trung nguyên, phía nam (quốc gia, mục 75).",
  },
  {
    id: "dia-danh.bac-minh",
    group: "dia-danh",
    canonical: "Bắc Minh",
    wrong: ["Bac Minh", "bac minh"],
    note: "Nước phía bắc và giữa (quốc gia, mục 75); KHÔNG lẫn chữ 'minh' riêng lẻ.",
  },
  {
    id: "dia-danh.luong-quoc",
    group: "dia-danh",
    canonical: "Lương Quốc",
    wrong: ["Luong Quoc", "luong quoc"],
    note: "Nước phía tây, vùng biên ải (quốc gia, mục 75).",
  },
  {
    id: "dia-danh.viem-quoc",
    group: "dia-danh",
    canonical: "Viêm Quốc",
    wrong: ["Viem Quoc", "viem quoc"],
    note: "Nước đông nam (quốc gia, mục 75).",
  },
  {
    id: "dia-danh.thinh-quoc",
    group: "dia-danh",
    canonical: "Thịnh Quốc",
    wrong: ["Thinh Quoc", "thinh quoc"],
    note: "Nước buôn phía đông (quốc gia, mục 75).",
  },

  // --- Bản đồ yêu tộc (mục 83 đợt 4, #2035 / #2038; tên theo `docs/SO_LORE_YEU_TOC.md` và `MAPS`): Hồ Lâm Hải (Hồ), Ma Xà Hoang (Xà) ---
  {
    id: "dia-danh.ho-lam-hai",
    group: "dia-danh",
    canonical: "Hồ Lâm Hải",
    wrong: ["Ho Lam Hai", "ho lam hai"],
    note: "Bản đồ yêu tộc Hồ (Trúc Cơ - Kim Đan), nhánh phụ của Hắc Phong Cốc.",
  },
  {
    id: "dia-danh.mi-anh-tram",
    group: "dia-danh",
    canonical: "Mị Ảnh Trạm",
    wrong: ["Mi Anh Tram", "mi anh tram"],
    note: "Trạm của Hồ Lâm Hải.",
  },
  {
    id: "dia-danh.vong-ho-quan",
    group: "dia-danh",
    canonical: "Vọng Hồ Quan",
    wrong: ["Vong Ho Quan", "vong ho quan"],
    note: "Cổng phụ ở rìa đông Hắc Phong Cốc, lối vào Hồ Lâm Hải; KHÔNG lẫn 'Vọng Quan' (chương 8).",
  },
  {
    id: "dia-danh.hoi-coc-quan",
    group: "dia-danh",
    canonical: "Hồi Cốc Quan",
    wrong: ["Hoi Coc Quan", "hoi coc quan"],
    note: "Cổng về Hắc Phong Cốc của Hồ Lâm Hải.",
  },
  {
    id: "dia-danh.ma-xa-hoang",
    group: "dia-danh",
    canonical: "Ma Xà Hoang",
    wrong: ["Ma Xa Hoang", "ma xa hoang"],
    note: "Bản đồ yêu tộc Xà (Kim Đan), nhánh phụ của Âm Sương Trạch.",
  },
  {
    id: "dia-danh.huong-hoa-tram",
    group: "dia-danh",
    canonical: "Hương Hỏa Trạm",
    wrong: ["Huong Hoa Tram", "huong hoa tram"],
    note: "Trạm của Ma Xà Hoang.",
  },
  {
    id: "dia-danh.vong-xa-quan",
    group: "dia-danh",
    canonical: "Vọng Xà Quan",
    wrong: ["Vong Xa Quan", "vong xa quan"],
    note: "Cổng phụ ở rìa tây Âm Sương Trạch, lối vào Ma Xà Hoang; KHÔNG lẫn 'Vọng Quan' (chương 8).",
  },
  {
    id: "dia-danh.hoi-hoang-quan",
    group: "dia-danh",
    canonical: "Hồi Hoang Quan",
    wrong: ["Hoi Hoang Quan", "hoi hoang quan"],
    note: "Cổng về Âm Sương Trạch của Ma Xà Hoang.",
  },
  {
    id: "dia-danh.u-hung-linh",
    group: "dia-danh",
    canonical: "U Hùng Lĩnh",
    wrong: ["U Hung Linh", "u hung linh"],
    note: "Bản đồ yêu tộc Hùng (Nguyên Anh), nhánh phụ của Hàn Vân Lĩnh.",
  },
  {
    id: "dia-danh.the-an-tram",
    group: "dia-danh",
    canonical: "Thệ Ấn Trạm",
    wrong: ["The An Tram", "the an tram"],
    note: "Trạm của U Hùng Lĩnh.",
  },
  {
    id: "dia-danh.vong-hung-quan",
    group: "dia-danh",
    canonical: "Vọng Hùng Quan",
    wrong: ["Vong Hung Quan", "vong hung quan"],
    note: "Cổng phụ ở rìa tây Hàn Vân Lĩnh, lối vào U Hùng Lĩnh; KHÔNG lẫn 'Vọng Quan' (chương 8).",
  },
  {
    id: "dia-danh.hoi-linh-quan",
    group: "dia-danh",
    canonical: "Hồi Lĩnh Quan",
    wrong: ["Hoi Linh Quan", "hoi linh quan"],
    note: "Cổng về Hàn Vân Lĩnh của U Hùng Lĩnh.",
  },
  {
    id: "dia-danh.liet-ho-hoang",
    group: "dia-danh",
    canonical: "Liệt Hổ Hoang",
    wrong: ["Liet Ho Hoang", "liet ho hoang"],
    note: "Bản đồ yêu tộc Hổ (Hóa Thần), nhánh phụ của Lang Hoang.",
  },
  {
    id: "dia-danh.tranh-cuong-tram",
    group: "dia-danh",
    canonical: "Tranh Cường Trạm",
    wrong: ["Tranh Cuong Tram", "tranh cuong tram"],
    note: "Trạm của Liệt Hổ Hoang.",
  },
  {
    id: "dia-danh.vong-liet-quan",
    group: "dia-danh",
    canonical: "Vọng Liệt Quan",
    wrong: ["Vong Liet Quan", "vong liet quan"],
    note: "Cổng phụ ở rìa đông Lang Hoang, lối vào Liệt Hổ Hoang; KHÔNG lẫn 'Vọng Hồ Quan' (Hồ Lâm Hải: khác dấu, nên cổng Hổ đặt tên 'Liệt') hay 'Vọng Quan' (chương 8).",
  },
  {
    id: "dia-danh.hoi-dao-quan",
    group: "dia-danh",
    canonical: "Hồi Đao Quan",
    wrong: ["Hoi Dao Quan", "hoi dao quan"],
    note: "Cổng về Lang Hoang của Liệt Hổ Hoang.",
  },
  {
    id: "dia-danh.linh-vien-son",
    group: "dia-danh",
    canonical: "Linh Viên Sơn",
    wrong: ["Linh Vien Son", "linh vien son"],
    note: "Bản đồ yêu tộc Viên (Hóa Thần - Luyện Hư), nhánh phụ của Uy Vân Kinh.",
  },
  {
    id: "dia-danh.thinh-kinh-tram",
    group: "dia-danh",
    canonical: "Thính Kinh Trạm",
    wrong: ["Thinh Kinh Tram", "thinh kinh tram"],
    note: "Trạm của Linh Viên Sơn.",
  },
  {
    id: "dia-danh.vong-vien-quan",
    group: "dia-danh",
    canonical: "Vọng Viên Quan",
    wrong: ["Vong Vien Quan", "vong vien quan"],
    note: "Cổng phụ ở rìa đông Uy Vân Kinh, lối vào Linh Viên Sơn; KHÔNG lẫn 'Vọng Quan' (chương 8).",
  },
  {
    id: "dia-danh.hoi-van-quan",
    group: "dia-danh",
    canonical: "Hồi Vân Quan",
    wrong: ["Hoi Van Quan", "hoi van quan"],
    note: "Cổng về Uy Vân Kinh của Linh Viên Sơn.",
  },
  {
    id: "dia-danh.vo-nhai-uyen",
    group: "dia-danh",
    canonical: "Vô Nhai Uyên",
    wrong: ["Vo Nhai Uyen", "vo nhai uyen"],
    note: "Ngọn tháp bốn mươi tầng dưới vực sâu (issue #2055); thủ môn Diêu Không ở Lạc Hà Trấn mở cổng.",
  },

  // --- Hệ (skills.ts: ELEMENTS — 10 hệ) ---
  // matcher KHớp CHÍNH XÁC (không bóc dấu) => hết nhập nhằng do THĂNG SẮC: "Lối" (con đường) ≠ "Loi", "Móc" ≠ "Moc" — KHÔNG còn báo oan chữ đúng.
  // NHƯNG biến thể thiếu dấu của hệ vẫn là CHUỖI TRẦN, nên nếu thêm sẽ Bám chữ trần hợp lệ đang có trong chữ hiển thị (vd wrong "Hoa" của Hỏa bám "Hoa"
  // trong "Băng Hoa Loạn"; "Tho" bám "Thố/Thợ"; "Bang" bám "Bảng"; "Am" bám "Ám"; "Loi" bám "Lối núi/lối ra"). Mỗi hệ cần quét chữ hiển thị thật rồi mới thêm.
  // Đã thêm 3 hệ KHÔNG có chữ trần hợp lệ đụng: Mộc ("Moc"), Thủy ("Thuy"), Vô sắc ("Vo sac" — xem ghi chú test đã quét CẢ lời thoại).
  // Kim / Phong KHÔNG dấu → bỏ wrong. Casing (hoa/thường) của MỌI hệ để Dev G chốt ở #1199 → term hệ chỉ có wrong thiếu dấu.
  { id: "he.moc", group: "he", canonical: "Mộc", wrong: ["Moc"] },
  { id: "he.thuy", group: "he", canonical: "Thủy", wrong: ["Thuy"] },
  {
    id: "he.vo-sac",
    group: "he",
    canonical: "Vô sắc",
    wrong: ["Vo sac"],
    note: "Hệ id 'none' (không khắc / không bị khắc); KHÔNG phải chữ 'vô sắc' thường.",
  },

  // --- Tiền tệ ---
  {
    id: "tien-te.linh-thach",
    group: "tien-te",
    canonical: "Linh thạch",
    // Matcher khớp CHÍNH XÁC nên PHẢI liệt kê tường minh MỌI dạng sai: sai hoa thường VÀ thiếu dấu (không tự động bắt nữa).
    wrong: ["linh thạch", "Linh Thạch", "LINH THẠCH", "Linh thach", "linh thach"],
    note: "Chỉ chữ cái đầu 'L' hoa, 'thạch' thường (nhất quán rule (d) của ngon-ngu). Viết thường hết / hoa cả hai / in hoa hết / thiếu dấu đều sai.",
  },

  // --- Phẩm cấp (items.ts: RARITY_NAMES) ---
  { id: "pham-cap.pham-pham", group: "pham-cap", canonical: "Phàm phẩm", wrong: ["Pham pham"] },
  { id: "pham-cap.linh-pham", group: "pham-cap", canonical: "Linh phẩm", wrong: ["Linh pham"] },
  { id: "pham-cap.bao-pham", group: "pham-cap", canonical: "Bảo phẩm", wrong: ["Bao pham"] },
  { id: "pham-cap.tien-pham", group: "pham-cap", canonical: "Tiên phẩm", wrong: ["Tien pham"] },
  { id: "pham-cap.than-pham", group: "pham-cap", canonical: "Thần phẩm", wrong: ["Than pham"] },

  // --- Khái niệm ---
  {
    id: "khai-niem.hoang-tuyen",
    group: "khai-niem",
    canonical: "Hoàng Tuyền",
    wrong: ["Hoang Tuyen", "hoang tuyen"],
    note: "Chết thật (mất kiếp); KHÔNG thiếu dấu ('hoang tuyen') hay dính chữ 'Hoànguyền'.",
  },
  {
    id: "khai-niem.tam-sinh-thach",
    group: "khai-niem",
    canonical: "Tam Sinh Thạch",
    wrong: ["Tam Sinh Thach", "tam sinh thach"],
    note: "Bảng mở khóa lợi ích vĩnh viễn của luân hồi.",
  },
  {
    id: "khai-niem.chan-linh",
    group: "khai-niem",
    canonical: "chân linh",
    wrong: ["chan linh"],
    note: "Linh hồn đầu thai qua kiếp (reincarnation.ts); viết thường, KHÔNG thiếu dấu. KHÔNG lẫn 'Duyên' (để sau — 'cơ duyên' dễ báo oan).",
  },
  {
    id: "khai-niem.dao-tam",
    group: "khai-niem",
    canonical: "Đạo tâm",
    wrong: ["Dao tam", "dao tam"],
    note: "Một trong hai chỉ số đoạt xá (mục 6, `docs/THIET_KE_THO_NGUYEN.md`); cộng cơ hội bế tử quan.",
  },
  {
    id: "khai-niem.doat-xa",
    group: "khai-niem",
    canonical: "Đoạt xá",
    wrong: ["Doat xa", "doat xa"],
    note: "Kỳ ngộ đấu Thần thức / Đạo tâm trong Thức hải (mục 6); thua KHÔNG mất kiếp.",
  },
  {
    id: "khai-niem.thuc-hai",
    group: "khai-niem",
    canonical: "Thức hải",
    wrong: ["Thuc hai", "thuc hai"],
    note: "Nơi diễn ra đoạt xá (đấu Thần thức); phòng riêng, KHÔNG đụng máu / công / PK.",
  },

  // --- Khái niệm của mạch truyện mục 75 ---
  {
    id: "khai-niem.thien-mon",
    group: "khai-niem",
    canonical: "Thiên Môn",
    wrong: ["Thien Mon", "thien mon"],
    note: "Cửa trời ngăn Nhân giới và Linh giới (mục 75, `docs/COT_TRUYEN.md`).",
  },
  {
    id: "khai-niem.doan-thien",
    group: "khai-niem",
    canonical: "Đoạn Thiên",
    wrong: ["Doan Thien", "doan thien"],
    note: "Ngày Ngũ Tổ chém Yêu Hoàng rồi phong Thiên Môn; chiến trường Kiếm Trạch.",
  },
  {
    id: "khai-niem.tam-thien-hoi",
    group: "khai-niem",
    canonical: "Tầm Thiên Hội",
    wrong: ["Tam Thien Hoi", "tam thien hoi"],
    note: "Hội kín muốn mở lại Thiên Môn (phe phản diện).",
  },
  {
    id: "khai-niem.vong-xuyen",
    group: "khai-niem",
    canonical: "Vong Xuyên",
    wrong: ["Vong Xuyen", "vong xuyen"],
    note: "Bến đò Hoàng Tuyền (nơi Lão Đò chở hồn).",
  },

  // --- Tên chính: trùm (boss-level, có chữ "Vương") — quái thường để lượt sau ---
  {
    id: "nhan-vat.thien-han-vuong",
    group: "nhan-vat",
    canonical: "Thiên Hàn Vương",
    wrong: ["Thien Han Vuong", "thien han vuong"],
    note: "Trùm Nguyên Anh, rơi Thiên Hàn châu.",
  },
  {
    id: "nhan-vat.linh-hu-yeu-vuong",
    group: "nhan-vat",
    canonical: "Linh Hư Yêu Vương",
    wrong: ["Linh Hu Yeu Vuong", "linh hu yeu vuong"],
    note: "Trùm bí cảnh Linh Hư.",
  },
  {
    id: "nhan-vat.phan-than-yeu-vuong",
    group: "nhan-vat",
    canonical: "Phân Thân Yêu Vương",
    wrong: ["Phan Than Yeu Vuong", "phan than yeu vuong"],
  },

  // --- Nhân vật / nhóm nhân vật của mạch truyện mục 75 ---
  {
    id: "nhan-vat.ngu-to",
    group: "nhan-vat",
    canonical: "Ngũ Tổ",
    wrong: ["Ngu To"],
    note: "Năm vị tổ sư nhân tộc; CHỈ biến thể 'Ngu To' hoa chữ đầu (thường 'ngu to' có thể là 'ngu' + 'to' hợp lệ).",
  },
  {
    id: "nhan-vat.yeu-hoang",
    group: "nhan-vat",
    canonical: "Yêu Hoàng",
    wrong: ["Yeu Hoang", "yeu hoang"],
    note: "Vua yêu bị Ngũ Tổ chém ngày Đoạn Thiên.",
  },
  {
    id: "nhan-vat.lao-do",
    group: "nhan-vat",
    canonical: "Lão Đò",
    wrong: ["Lao Do"],
    note: "Người dẫn hồn ở bến Vong Xuyên; CHỈ biến thể 'Lao Do' hoa chữ đầu (thường 'lao do' dễ trùng chữ hợp lệ).",
  },

  // --- Chương 5-6 (Lang Hoang, Uy Vân Kinh; #1465 / #1466): trùm, NPC và tông phái trong truyện ---
  {
    id: "nhan-vat.thien-lang-vuong",
    group: "nhan-vat",
    canonical: "Thiên Lang Vương",
    wrong: ["Thien Lang Vuong", "thien lang vuong"],
    note: "Trùm chương 5 (Lang Hoang), Hóa Thần, đội 3-4 người.",
  },
  {
    id: "nhan-vat.lang-vuong",
    group: "nhan-vat",
    canonical: "Lang Vương",
    wrong: ["Lang Vuong", "lang vuong"],
    note: "Trùm nhỏ Lang Hoang, Hóa Thần; KHÔNG lẫn 'Thiên Lang Vương'.",
  },
  {
    id: "nhan-vat.huyet-ma-ho-phap",
    group: "nhan-vat",
    canonical: "Huyết Ma Hộ Pháp",
    wrong: ["Huyet Ma Ho Phap", "huyet ma ho phap"],
    note: "Trùm chương 6 (Uy Vân Kinh), Hóa Thần, đội 3-4 người.",
  },
  {
    id: "nhan-vat.huyet-hai-lao-ma",
    group: "nhan-vat",
    canonical: "Huyết Hải Lão Ma",
    wrong: ["Huyet Hai Lao Ma", "huyet hai lao ma"],
    note: "Trùm nhỏ Uy Vân Kinh, hệ âm.",
  },
  {
    id: "nhan-vat.ngo-cu",
    group: "nhan-vat",
    canonical: "Ngô Cự",
    wrong: ["Ngo Cu", "ngo cu"],
    note: "Quan úy Tuyết Đao Quan (nhân vật gốc Tiên Giới, chương 5).",
  },
  {
    id: "nhan-vat.chu-bach-luong",
    group: "nhan-vat",
    canonical: "Chu Bách Lượng",
    wrong: ["Chu Bach Luong", "chu bach luong"],
    note: "Lái buôn qua ải Tuyết Đao Quan (nhân vật gốc, chương 5).",
  },
  {
    id: "nhan-vat.dong-lao-thiet",
    group: "nhan-vat",
    canonical: "Đồng Lão Thiết",
    wrong: ["Dong Lao Thiet", "dong lao thiet"],
    note: "Thợ rèn Tuyết Đao Quan, rèn đồ Hóa Thần (nhân vật gốc, chương 5).",
  },
  {
    id: "nhan-vat.doan-moc-thu",
    group: "nhan-vat",
    canonical: "Đoan Mộc Thu",
    wrong: ["Doan Moc Thu", "doan moc thu"],
    note: "Người xem cờ ở Tuyết Đao Quan (nhân vật nguồn, chương 5).",
  },
  {
    id: "nhan-vat.lac-thanh-son",
    group: "nhan-vat",
    canonical: "Lạc Thanh Sơn",
    wrong: ["Lac Thanh Son", "lac thanh son"],
    note: "Lão tiều phu, 'gánh thử một lần' (nhân vật nguồn, chương 5).",
  },
  {
    id: "nhan-vat.do-thap-tam-nuong",
    group: "nhan-vat",
    canonical: "Đỗ Thập Tam Nương",
    wrong: ["Do Thap Tam Nuong", "do thap tam nuong"],
    note: "Tán tu con nhà thợ săn (nhân vật nguồn, chương 5).",
  },
  {
    id: "nhan-vat.lo-trong",
    group: "nhan-vat",
    canonical: "Lỗ Trọng",
    wrong: ["Lo Trong", "lo trong"],
    note: "Đô úy giữ cổng Uy Vân Kinh (nhân vật gốc, chương 6).",
  },
  {
    id: "nhan-vat.dam-ba",
    group: "nhan-vat",
    canonical: "Đàm bà",
    wrong: ["Dam ba", "dam ba", "Đàm Bà"],
    note: "Bà bán đèn đỏ ở cổng Uy Vân Kinh (nhân vật gốc, chương 6); 'bà' viết thường như 'Hà lão'.",
  },
  {
    id: "nhan-vat.thanh-to",
    group: "nhan-vat",
    canonical: "Thanh Tố",
    wrong: ["Thanh To", "thanh to"],
    note: "Đạo cô dò tin ở Uy Vân Kinh (nhân vật gốc, chương 6).",
  },
  {
    id: "nhan-vat.ta-hoai-chu",
    group: "nhan-vat",
    canonical: "Tạ Hoài Chu",
    wrong: ["Ta Hoai Chu", "ta hoai chu"],
    note: "Phong chủ ghi sổ huyết trận (nhân vật gốc, chương 6).",
  },
  {
    id: "nhan-vat.mac-lao-thiet",
    group: "nhan-vat",
    canonical: "Mặc Lão Thiết",
    wrong: ["Mac Lao Thiet", "mac lao thiet"],
    note: "Thợ rèn Uy Vân Kinh, rèn hài và ngọc bội Hóa Thần từ nguyên liệu ma vật (nhân vật gốc, chương 6).",
  },
  {
    id: "nhan-vat.co-tan",
    group: "nhan-vat",
    canonical: "Cố Tẫn",
    wrong: ["Co Tan", "co tan"],
    note: "Lính mài đao ở Uy Vân Kinh, mơ thấy mặt trời cháy (nhân vật nguồn, chương 5-6).",
  },
  {
    id: "nhan-vat.phong-chu",
    group: "nhan-vat",
    canonical: "Phong chủ",
    wrong: ["Phong chu", "Phong Chu", "phong chu", "Phong Chủ"],
    note: "Chức danh người ghi sổ huyết trận (chương 6); 'chủ' viết thường.",
  },
  {
    id: "nhan-vat.hai-lao-thiet",
    group: "nhan-vat",
    canonical: "Hải Lão Thiết",
    wrong: ["Hai Lao Thiet", "hai lao thiet"],
    note: "Thợ rèn Bến Vong Xuyên (Triều Khư), rèn bộ đồ Luyện Hư (nhân vật gốc, chương 7).",
  },
  {
    id: "nhan-vat.sa-lao-thiet",
    group: "nhan-vat",
    canonical: "Sa Lão Thiết",
    wrong: ["Sa Lao Thiet", "sa lao thiet"],
    note: "Thợ rèn Vọng Quan (U Hồn Điện), rèn bộ đồ Hợp Thể (nhân vật gốc, chương 8).",
  },
  {
    id: "nhan-vat.minh-do",
    group: "nhan-vat",
    canonical: "Minh Độ",
    wrong: ["Minh Do"],
    note: "Tăng nhân hiền, tay áo còn vảy rắn (nhân vật nguồn, chương 3 và 7); CHỈ biến thể 'Minh Do' hoa chữ đầu.",
  },
  {
    id: "nhan-vat.bang-that",
    group: "nhan-vat",
    canonical: "Bằng Thất",
    wrong: ["Bang That"],
    note: "Thanh niên Bằng tộc, hồn Yêu Hoàng nhập dần (nhân vật nguồn, chương 4 và 8); CHỈ biến thể 'Bang That' hoa chữ đầu.",
  },
  {
    id: "nhan-vat.ly-trieu-sinh",
    group: "nhan-vat",
    canonical: "Lý Triều Sinh",
    wrong: ["Ly Trieu Sinh", "ly trieu sinh"],
    note: "Ông chài ở Bến Vong Xuyên, kể đêm triều rút (nhân vật gốc, chương 7).",
  },
  {
    id: "nhan-vat.quy-tram",
    group: "nhan-vat",
    canonical: "Quy Trầm",
    wrong: ["Quy Tram"],
    note: "Lão Quy tộc nhớ ngày đất sụp (nhân vật gốc, chương 7); CHỈ biến thể 'Quy Tram' hoa chữ đầu.",
  },
  {
    id: "nhan-vat.tao-dang",
    group: "nhan-vat",
    canonical: "Tào Đăng",
    wrong: ["Tao Dang"],
    note: "Người giữ đèn cuối bến Vong Xuyên (nhân vật gốc, chương 7); CHỈ biến thể 'Tao Dang' hoa chữ đầu.",
  },
  {
    id: "nhan-vat.phuong-ho",
    group: "nhan-vat",
    canonical: "Phương Hộ",
    wrong: ["Phuong Ho"],
    note: "Quan úy giữ ải Vọng Quan (nhân vật gốc, chương 8); CHỈ biến thể 'Phuong Ho' hoa chữ đầu.",
  },
  {
    id: "nhan-vat.ho-tam-chi",
    group: "nhan-vat",
    canonical: "Hồ Tam Chỉ",
    wrong: ["Ho Tam Chi", "ho tam chi"],
    note: "Kẻ trộm mộ trốn trong trạm Vọng Quan (nhân vật gốc, chương 8).",
  },
  {
    id: "nhan-vat.mac-thanh",
    group: "nhan-vat",
    canonical: "Mạc Thanh",
    wrong: ["Mac Thanh"],
    note: "Lái buôn cạn nước ở Vọng Quan (nhân vật gốc, chương 8); CHỈ biến thể 'Mac Thanh' hoa chữ đầu.",
  },
  {
    id: "nhan-vat.thach-thu",
    group: "nhan-vat",
    canonical: "Thạch Thủ",
    wrong: ["Thach Thu"],
    note: "Lão giữ bia Hạt tộc hóa hình ở Vọng Quan (nhân vật gốc, chương 8); CHỈ biến thể 'Thach Thu' hoa chữ đầu.",
  },
  {
    id: "nhan-vat.giao-hoang",
    group: "nhan-vat",
    canonical: "Giao Hoàng",
    wrong: ["Giao Hoang", "giao hoang"],
    note: "Trùm chương 7 (Triều Khư), Luyện Hư, đội 3-4 người; KHÔNG lẫn 'Yêu Hoàng'.",
  },
  {
    id: "nhan-vat.tram-uyen-lao-giao",
    group: "nhan-vat",
    canonical: "Trầm Uyên Lão Giao",
    wrong: ["Tram Uyen Lao Giao", "tram uyen lao giao"],
    note: "Trùm nhỏ Triều Khư, Luyện Hư.",
  },
  {
    id: "nhan-vat.long-huyet-giao-vuong",
    group: "nhan-vat",
    canonical: "Long Huyết Giao Vương",
    wrong: ["Long Huyet Giao Vuong", "long huyet giao vuong"],
    note: "Trùm nhỏ Triều Khư, Luyện Hư, biết hồi máu.",
  },
  {
    id: "nhan-vat.tu-sa-hat-vuong",
    group: "nhan-vat",
    canonical: "Tử Sa Hạt Vương",
    wrong: ["Tu Sa Hat Vuong", "tu sa hat vuong"],
    note: "Trùm nhỏ U Hồn Điện, Hợp Thể.",
  },
  {
    id: "nhan-vat.hat-hoang-thu-lang",
    group: "nhan-vat",
    canonical: "Hạt Hoàng Thủ Lăng",
    wrong: ["Hat Hoang Thu Lang", "hat hoang thu lang"],
    note: "Trùm chương 8 (U Hồn Điện), Hợp Thể, đội 3-4 người; KHÔNG lẫn 'Yêu Hoàng'.",
  },
  {
    id: "nhan-vat.ngu-to-tan-tran",
    group: "nhan-vat",
    canonical: "Ngũ Tổ Tàn Trận",
    wrong: ["Ngu To Tan Tran", "ngu to tan tran"],
    note: "Trùm chương 9 (Kiếm Trạch), Đại Thừa, đội 3-4 người; trận nhãn còn sót của đại trận Ngũ Tổ (nguồn).",
  },
  {
    id: "nhan-vat.van-kiem-oan-hon",
    group: "nhan-vat",
    canonical: "Vạn Kiếm Oán Hồn",
    wrong: ["Van Kiem Oan Hon", "van kiem oan hon"],
    note: "Trùm lớn Kiếm Trạch, Đại Thừa; oán khí vạn kiếm tu chết ngày Đoạn Thiên (nguồn).",
  },
  {
    id: "nhan-vat.doan-thien-chien-hon",
    group: "nhan-vat",
    canonical: "Đoạn Thiên Chiến Hồn",
    wrong: ["Doan Thien Chien Hon", "doan thien chien hon"],
    note: "Trùm vừa Kiếm Trạch, Đại Thừa; hồn tướng cầm cờ của liên quân trên Kiếm Đài (nguồn).",
  },
  {
    id: "nhan-vat.co-chien-khoi-tuong",
    group: "nhan-vat",
    canonical: "Cổ Chiến Khôi Tướng",
    wrong: ["Co Chien Khoi Tuong", "co chien khoi tuong"],
    note: "Trùm nhỏ Kiếm Trạch, Đại Thừa; khôi lỗi đội trưởng thời Đoạn Thiên (nguồn).",
  },
  {
    id: "nhan-vat.ho-hoang-tan-hon",
    group: "nhan-vat",
    canonical: "Hổ Hoàng Tàn Hồn",
    wrong: ["Ho Hoang Tan Hon", "ho hoang tan hon"],
    note: "Trùm lớn Thiên Môn Hạ, Độ Kiếp; hồn Hổ Hoàng từng theo Yêu Hoàng (nguồn); KHÔNG lẫn 'Yêu Hoàng'.",
  },
  {
    id: "nhan-vat.tan-bang-lao-to",
    group: "nhan-vat",
    canonical: "Tàn Bằng Lão Tổ",
    wrong: ["Tan Bang Lao To", "tan bang lao to"],
    note: "Trùm vừa Thiên Môn Hạ, Độ Kiếp; đời cuối còn sống từng thấy Yêu Hoàng (nguồn).",
  },
  {
    id: "nhan-vat.tan-hon-yeu-hoang",
    group: "nhan-vat",
    canonical: "Tàn hồn Yêu Hoàng",
    wrong: ["Tan hon Yeu Hoang", "Tàn Hồn Yêu Hoàng"],
    note: "Trùm chương 10 (Thiên Môn Hạ), Độ Kiếp, đội 3-4 người (nhân vật gốc từ nguồn nhắc); viết 'hồn' thường, KHÔNG lẫn 'Hổ Hoàng Tàn Hồn'.",
  },
  {
    id: "nhan-vat.tan-anh-am-binh",
    group: "nhan-vat",
    canonical: "Tàn Ảnh Âm Binh",
    wrong: ["Tan Anh Am Binh", "tan anh am binh"],
    note: "Quái thường Thiên Môn Hạ, Độ Kiếp; bóng lính chết trận (tàn ảnh gom từ quái các bản đồ trước, chương 10); KHÔNG lẫn 'Âm Binh' của Kiếm Trạch.",
  },
  {
    id: "nhan-vat.tan-anh-giao",
    group: "nhan-vat",
    canonical: "Tàn Ảnh Giao",
    wrong: ["Tan Anh Giao", "tan anh giao"],
    note: "Quái thường Thiên Môn Hạ, Độ Kiếp; bóng Giao tộc bị khoá dưới cửa trời.",
  },
  {
    id: "nhan-vat.tan-anh-lang",
    group: "nhan-vat",
    canonical: "Tàn Ảnh Lang",
    wrong: ["Tan Anh Lang", "tan anh lang"],
    note: "Quái thường Thiên Môn Hạ, Độ Kiếp; bóng sói đen chạy ngược gió.",
  },
  {
    id: "nhan-vat.tan-anh-hat",
    group: "nhan-vat",
    canonical: "Tàn Ảnh Hạt",
    wrong: ["Tan Anh Hat", "tan anh hat"],
    note: "Quái thường Thiên Môn Hạ, Độ Kiếp; bóng Hạt tộc bò lên từ cát đã nguội.",
  },
  {
    id: "nhan-vat.hao-quang-linh",
    group: "nhan-vat",
    canonical: "Hào Quang Linh",
    wrong: ["Hao Quang Linh", "hao quang linh"],
    note: "Quái thường Thiên Môn Hạ, Độ Kiếp (nhân vật gốc, theo `COT_TRUYEN.md` mục 6.6); linh thể kết từ hào quang quanh cửa trời.",
  },
  {
    id: "nhan-vat.xich-anh-thu",
    group: "nhan-vat",
    canonical: "Xích Ảnh Thủ",
    wrong: ["Xich Anh Thu", "xich anh thu"],
    note: "Quái thường Thiên Môn Hạ, Độ Kiếp (nhân vật gốc, theo `COT_TRUYEN.md` mục 6.6); dây xích của phong ấn kết thành hình người canh lối.",
  },
  {
    id: "nhan-vat.thich-khong",
    group: "nhan-vat",
    canonical: "Thích Không",
    wrong: ["Thich Khong", "thich khong"],
    note: "Tên thật của Lão Đò, thiền sư một trong Ngũ Tổ (nguồn, chương 10); CHƯA lộ trước chương 10.",
  },
  {
    id: "nhan-vat.ninh-tam-sinh",
    group: "nhan-vat",
    canonical: "Ninh Tam Sinh",
    wrong: [],
    note: "Nữ tu hồn không chịu tan, hiện thân ở Bến Cuối (nguồn, chương 3 và 10); không dấu nên không có biến thể sai.",
  },
  {
    id: "nhan-vat.doan-lao-thiet",
    group: "nhan-vat",
    canonical: "Đoạn Lão Thiết",
    wrong: ["Doan Lao Thiet", "doan lao thiet"],
    note: "Thợ rèn Tiểu Phong Quan (Kiếm Trạch), rèn bộ đồ Đại Thừa (nhân vật gốc, chương 9).",
  },
  {
    id: "nhan-vat.bang-lao-thiet",
    group: "nhan-vat",
    canonical: "Băng Lão Thiết",
    wrong: ["Bang Lao Thiet", "bang lao thiet"],
    note: "Thợ rèn Bến Cuối (Thiên Môn Hạ), rèn bộ đồ Độ Kiếp (nhân vật gốc, chương 10).",
  },
  {
    id: "nhan-vat.chu-kiem",
    group: "nhan-vat",
    canonical: "Chu Kiếm",
    wrong: ["Chu Kiem"],
    note: "Quan thủ ải Tiểu Phong Quan (nhân vật gốc, chương 9); CHỈ biến thể 'Chu Kiem' hoa chữ đầu.",
  },
  {
    id: "nhan-vat.mac-quy",
    group: "nhan-vat",
    canonical: "Mạc Quy",
    wrong: ["Mac Quy"],
    note: "Kiếm nô già nhặt kiếm gãy ở đầm Kiếm Trạch (nhân vật gốc, chương 9); CHỈ biến thể 'Mac Quy' hoa chữ đầu; KHÔNG lẫn 'Quy Trầm'.",
  },
  {
    id: "nhan-vat.vo-ngon",
    group: "nhan-vat",
    canonical: "Vô Ngôn",
    wrong: ["Vo Ngon"],
    note: "Sa di Kim Cương Tự giữ tàn bia ở Kiếm Trạch (nhân vật gốc, chương 9); CHỈ biến thể 'Vo Ngon' hoa chữ đầu.",
  },
  {
    id: "nhan-vat.ha-tong",
    group: "nhan-vat",
    canonical: "Hạ Tòng",
    wrong: ["Ha Tong"],
    note: "Đội trưởng tuần Tiểu Phong Quan (nhân vật gốc, chương 9); CHỈ biến thể 'Ha Tong' hoa chữ đầu.",
  },
  {
    id: "dia-danh.liet-duong-tong",
    group: "dia-danh",
    canonical: "Liệt Dương Tông",
    wrong: ["Liet Duong Tong", "liet duong tong"],
    note: "Tông phái tử chiến ở Huyết Lương chi biến (nguồn, chương 5-6): tên tông trong truyện, KHÔNG phải tông môn của người chơi.",
  },
  {
    id: "dia-danh.huyet-sat-tong",
    group: "dia-danh",
    canonical: "Huyết Sát Tông",
    wrong: ["Huyet Sat Tong", "huyet sat tong"],
    note: "Tông phái dựng huyết trận giữ Uy Vân Kinh (nguồn, chương 6): tên tông trong truyện, KHÔNG phải tông môn của người chơi.",
  },
  {
    id: "nhan-vat.van-tuong-ho-vuong",
    group: "nhan-vat",
    canonical: "Vạn Tướng Hồ Vương",
    wrong: ["Van Tuong Ho Vuong", "van tuong ho vuong"],
    note: "Trùm chương của Hồ Lâm Hải, Kim Đan, đội 3-4 người (lát Hồ-A2, #2038).",
  },
  {
    id: "nhan-vat.ngoc-dien-ho-co",
    group: "nhan-vat",
    canonical: "Ngọc Diện Hồ Cơ",
    wrong: ["Ngoc Dien Ho Co", "ngoc dien ho co"],
    note: "Trùm nhỏ của Hồ Lâm Hải, Kim Đan (lát Hồ-A2, #2038).",
  },
  {
    id: "nhan-vat.dieu-khong",
    group: "nhan-vat",
    canonical: "Diêu Không",
    wrong: ["Dieu Khong", "dieu khong"],
    note: "Thủ môn Vô Nhai Uyên, NPC mở cổng tháp 40 tầng ở Lạc Hà Trấn (issue #2055).",
  },
  // --- Hàn Giao Lĩnh (mục 121, #3478 / #3423; docs/KICH_BAN_HAN_GIAO.md mục 9.2): chương 7 nhánh phụ, yêu tộc Giao (realm 6, Luyện Hư).
  // Nguồn Vạn Kiếp Tu Tiên theo AGENTS.md Asset nguồn 3. Nhập dữ liệu thật (map.ts / npcs.ts / quests.ts) để lượt sau; đây là bước thiết lập
  // từ vựng chuẩn TRƯỚC (PR shared/ riêng, một dev khác xem) để check:content bắt đúng chính tả khi nhập lời thoại / mô tả. ---
  {
    id: "dia-danh.han-giao-linh",
    group: "dia-danh",
    canonical: "Hàn Giao Lĩnh",
    wrong: ["Han Giao Linh", "han giao linh"],
    note: "Bản đồ nhánh phụ yêu tộc Giao (Luyện Hư), nối từ Triều Khư chương 7 (cùng cảnh giới với Triều Khư).",
  },
  {
    id: "dia-danh.bang-o-tram",
    group: "dia-danh",
    canonical: "Băng Ổ Trạm",
    wrong: ["Bang O Tram", "bang o tram"],
    note: "Trạm an toàn (townName) giữa Hàn Giao Lĩnh; bốn NPC đứng trong này.",
  },
  {
    id: "dia-danh.mo-rong",
    group: "dia-danh",
    canonical: "Mộ Rồng",
    wrong: ["Mo Rong", "mo rong"],
    note: "Khu tây bắc hồ Hàn Đàm (Hàn Giao Lĩnh), địa danh nhiệm vụ chính 'Mộ rồng'; KHÔNG lẫn 'mộ rồng' (danh từ chung).",
  },
  {
    id: "dia-danh.dan-te-giua-ho",
    group: "dia-danh",
    canonical: "Đàn tế giữa hồ",
    wrong: ["Dan te giua ho", "dan te giua ho"],
    note: "Đàn tế giữa hồ Hàn Đàm (Hàn Giao Lĩnh), địa danh nhiệm vụ chính 2.",
  },
  {
    id: "dia-danh.cao-nguyen-goi-trieu",
    group: "dia-danh",
    canonical: "Cao nguyên Gọi Triều",
    wrong: ["Cao nguyen Goi Trieu", "cao nguyen goi trieu"],
    note: "Cao nguyên ven hồ Hàn Đàm (Hàn Giao Lĩnh).",
  },
  {
    id: "dia-danh.dam-sen-lanh",
    group: "dia-danh",
    canonical: "Đầm Sen Lạnh",
    wrong: ["Dam Sen Lanh", "dam sen lanh"],
    note: "Đầm ven hồ Hàn Đàm (Hàn Giao Lĩnh), phía tây (hướng sửa theo đối chiếu bản đồ J #3538).",
  },
  {
    id: "dia-danh.bai-neo-dam",
    group: "dia-danh",
    canonical: "Bãi Neo Đắm",
    wrong: ["Bai Neo Dam", "bai neo dam"],
    note: "Bãi tây nam hồ Hàn Đàm (Hàn Giao Lĩnh), nơi kẻ buôn neo thuyền (sửa theo J #3538; KHÔNG phải bờ đông).",
  },
  {
    id: "nhan-vat.han-lao-co",
    group: "nhan-vat",
    canonical: "Hàn Lão Cô",
    wrong: ["Han Lao Co", "han lao co"],
    note: "Trưởng trại Băng Ổ Trạm, biết luật cổ Giao (NPC Hàn Giao Lĩnh, chương 7).",
  },
  {
    id: "nhan-vat.do-tam",
    group: "nhan-vat",
    canonical: "Đỗ Tam",
    wrong: ["Do Tam", "do tam"],
    note: "Thợ săn phường giao (NPC Hàn Giao Lĩnh, chương 7).",
  },
  {
    id: "nhan-vat.lien-chau",
    group: "nhan-vat",
    canonical: "Liên Châu",
    wrong: ["Lien Chau", "lien chau"],
    note: "Giao nhân bị xích, khóc ra ngọc lam (NPC Hàn Giao Lĩnh, chương 7).",
  },
  {
    id: "nhan-vat.mac-hai",
    group: "nhan-vat",
    canonical: "Mạc Hải",
    wrong: ["Mac Hai", "mac hai"],
    note: "Lái buôn neo thuyền ở Bãi Neo Đắm (NPC Hàn Giao Lĩnh, chương 7).",
  },
  {
    id: "nhan-vat.thanh-lan-giao",
    group: "nhan-vat",
    canonical: "Thanh Lân Giao",
    wrong: ["Thanh Lan Giao", "thanh lan giao"],
    note: "Giao con ven hồ Hàn Đàm (Hàn Giao Lĩnh); việc phụ 'Giao con thức dậy'.",
  },
  {
    id: "nhan-vat.tieu-han-giao",
    group: "nhan-vat",
    canonical: "Tiểu Hàn Giao",
    wrong: ["Tieu Han Giao", "tieu han giao"],
    note: "Giao con ven hồ Hàn Đàm (Hàn Giao Lĩnh); việc phụ 'Giao con thức dậy'.",
  },
  // --- Năm trùm Hàn Giao Lĩnh (#3478 PR 2; `docs/QUAI_HAN_GIAO_LINH_DE_XUAT.md` mục 4): Luyện Hư (bậc 6), đội 3-4 người ---
  {
    id: "nhan-vat.ngu-nhan-thong-linh",
    group: "nhan-vat",
    canonical: "Ngư Nhân Thống Lĩnh",
    wrong: ["Ngu Nhan Thong Linh", "ngu nhan thong linh"],
    note: "Trùm chương Hàn Giao Lĩnh (HG-01), Luyện Hư, thủ lĩnh Ngư Nhân, hệ thủy+kim; gọi Ngư Nhân Liệp Thủ (mục 121, #3478).",
  },
  {
    id: "nhan-vat.tran-uyen-giao",
    group: "nhan-vat",
    canonical: "Trấn Uyên Giao",
    wrong: ["Tran Uyen Giao", "tran uyen giao"],
    note: "Trùm chương Hàn Giao Lĩnh (HG-02), Luyện Hư, giao tinh anh, hệ băng+thủy; choáng Giao Long Ngâm (mục 121, #3478).",
  },
  {
    id: "nhan-vat.hai-ca-ngu-co",
    group: "nhan-vat",
    canonical: "Hải Ca Ngư Cơ",
    wrong: ["Hai Ca Ngu Co", "hai ca ngu co"],
    note: "Trùm chương Hàn Giao Lĩnh (HG-03), Luyện Hư, Ngư Nhân, hệ thủy+băng; Hải Ca Mê Hồn mê (mục 121, #3478).",
  },
  {
    id: "nhan-vat.phuc-hai-giao",
    group: "nhan-vat",
    canonical: "Phúc Hải Giao",
    wrong: ["Phuc Hai Giao", "phuc hai giao"],
    note: "Trùm chương Hàn Giao Lĩnh (HG-04), Luyện Hư, VUA Giao tộc, hệ thủy+băng; 'vảy tổ tiên rồng' phòng thủ (mục 121, #3478).",
  },
  {
    id: "nhan-vat.giao-thu-mo",
    group: "nhan-vat",
    canonical: "Giao Thủ Mộ",
    wrong: ["Giao Thu Mo", "giao thu mo"],
    note: "Trùm chương Hàn Giao Lĩnh (HG-05), Luyện Hư, giao canh Mộ Rồng, hệ băng+thủy; tên do A chốt (mục 121, #3478).",
  },
  // --- Mê Hạt Hoang (Sa Ổ Trạm, Đợt 5; #3871): ba NPC gốc do E đặt theo Từ điển, KHÔNG theo nguồn VKTT.
  // Bước 1 chốt id + tên + ngoại hình (comment #3871); bước 2 nhập dữ liệu NPC + lời thoại ở npcs.ts. ---
  {
    id: "nhan-vat.cat-lao",
    group: "nhan-vat",
    canonical: "Cát Lão",
    wrong: ["Cat Lao", "cat lao"],
    note: "Lái buôn sa mạc ở Sa Ổ Trạm (Mê Hạt Hoang); râu bạc, gùi tre chuột cát, gậy chuông lạc đà (NPC gốc, #3871).",
  },
  {
    id: "nhan-vat.cam-nhi",
    group: "nhan-vat",
    canonical: "Cam Nhi",
    wrong: ["Cam Nhi"],
    note: "Người giữ giếng / ốc đảo ở Sa Ổ Trạm (Mê Hạt Hoang); khăn voan san hô, rót nước xuống cát thì mầm mọc (NPC gốc, #3871).",
  },
  {
    id: "nhan-vat.dao-lang",
    group: "nhan-vat",
    canonical: "Đào Lăng",
    wrong: ["Dao Lang", "dao lang"],
    note: "Kẻ đào mộ cải táng ở Sa Ổ Trạm (Mê Hạt Hoang); nam gầy bịt mặt, bản đồ da dê, xẻng (NPC gốc, #3871).",
  },
];

/** Là chữ (Unicode letter, kể cả tiếng Việt có dấu) — dùng kiểm ranh giới từ. */
function isLetter(ch: string | undefined): boolean {
  return ch !== undefined && /\p{L}/u.test(ch);
}

/**
 * Tìm mọi vi phạm thuật ngữ trong `text`. Trả danh sách lý do dạng `thấy '<biến thể sai>' -> dùng '<chuẩn>'` (rỗng = sạch).
 * Khớp CHÍNH XÁC (xem LUẬT KHớp trên): NFC + ranh giới chữ hai bên + PHÂN BIỆT dấu thanh + PHÂN BIỆT hoa / thường;
 * khớp trùng hệt `canonical` thì bỏ qua. KHÔNG bóc dấu => hết lệch tọa độ với ký tự kéo dài ("…") và "Lối" ≠ "Lôi".
 */
export function glossaryViolations(text: string): string[] {
  const out: string[] = [];
  // Chuẩn NFC: tiếng Việt precomposed nên 1 chữ = 1 đơn vị mã, tọa độ cắt chuỗi khớp gốc (không cần folded nữa).
  const src = text.normalize("NFC");
  for (const term of GLOSSARY) {
    const canonical = term.canonical.normalize("NFC");
    for (const rawW of term.wrong) {
      const w = rawW.normalize("NFC");
      if (!w) continue;
      let from = 0;
      for (;;) {
        const idx = src.indexOf(w, from);
        if (idx < 0) break;
        const end = idx + w.length;
        const atWordStart = idx === 0 || !isLetter(src[idx - 1]);
        const atWordEnd = end >= src.length || !isLetter(src[end]);
        // Trùng hệt canonical (cùng chữ, cùng dấu, cùng hoa thường) thì KHÔNG báo.
        if (atWordStart && atWordEnd && src.slice(idx, end) !== canonical) {
          out.push(`thấy '${w}' -> dùng '${term.canonical}'`);
        }
        from = end;
      }
    }
  }
  return out;
}
