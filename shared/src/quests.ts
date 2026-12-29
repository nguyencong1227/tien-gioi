// Nhiệm vụ dữ liệu hóa: hợp đồng giữa client và server (Sprint 2).
// Server cập nhật tiến độ và trao thưởng; client dùng các hàm dưới đây để hiển thị ("!", "?", "Hôi Lang 3/10")
// nên hai bên luôn tính giống nhau.
import { stepOf } from "./realms";
import type { Inventory } from "./items";
import type { CraftStation } from "./craft-station";

/** Các loại bước. Bước làm lần lượt theo thứ tự trong `steps`. */
export type QuestStep =
  /** Hạ `count` con quái loại `monster` (id trong MONSTERS) */
  | { kind: "kill"; monster: string; count: number }
  /** Có đủ `count` vật phẩm trong túi; bị trừ khỏi túi lúc trả nhiệm vụ */
  | { kind: "collect"; itemId: string; count: number }
  /** Tới nói chuyện với NPC */
  | { kind: "talk"; npcId: string }
  /** Đạt tới cảnh giới / bậc (hoặc cao hơn) */
  | { kind: "reachRealm"; realm: number; tier: number }
  /** Ngồi đả tọa đủ `seconds` giây (cộng dồn; đứng dậy giữa chừng không mất phần đã ngồi, máy chủ đếm) */
  | { kind: "sit"; seconds: number };

export interface QuestReward {
  exp?: number;
  items?: { itemId: string; qty: number }[];
}

export interface QuestDef {
  id: string;
  title: string;
  /** NPC giao nhiệm vụ, cũng là người nhận trả */
  giver: string;
  /** Tóm tắt một dòng cho sổ nhiệm vụ */
  desc: string;
  steps: QuestStep[];
  rewards: QuestReward;
  /** Nhiệm vụ tiếp theo trong chuỗi; nhiệm vụ đó chỉ mở khi nhiệm vụ này xong */
  next?: string;
  /** Cảnh giới tối thiểu để nhận */
  minRealm?: { realm: number; tier: number };
  /** Nhiệm vụ lặp: mỗi ngày làm được một lần (ngày tính theo giờ Việt Nam) */
  daily?: boolean;
  /** Lời thoại theo trạng thái */
  talk: {
    offer: string[];
    progress: string[];
    complete: string[];
  };
}

/** Nhiệm vụ đầu tiên của chuỗi chính (người chơi mới nhận ở Trưởng trấn) */
export const MAIN_QUEST_START = "nhap_the";

/**
 * Chuỗi nhiệm vụ chính: Phàm Nhân → Luyện Khí tầng 9 (dạy từng thứ), rồi Trúc Cơ (2 nhiệm vụ nối sang Hắc Phong Cốc, cộng 1 việc phụ hạ Xích Mãng theo đội: chuỗi chính KHÔNG bắt đội, trừ nhiệm vụ cuối) và Kim Đan (6 nhiệm vụ ở
 * Vọng Sương Trạm, M6 #404). Chặng đầu: mỗi nhiệm vụ dạy thêm một thứ
 * (đánh quái, nhặt đồ, đột phá, đả tọa, đổi đồ, đan dược). Sau đó là nhiệm vụ lặp ở Bảng cáo thị.
 * Thế giới: Lạc Hà Trấn dưới chân Vân Mộng Sơn; yêu thú càng xa trấn càng mạnh.
 */
export const QUESTS: QuestDef[] = [
  // ---------- Chuỗi chính ----------
  {
    id: "nhap_the",
    title: "Nhập thế",
    giver: "truong_tran",
    desc: "Tới chào Hà lão ở tiệm thuốc phía tây trấn.",
    steps: [{ kind: "talk", npcId: "duoc_su" }],
    rewards: { exp: 15, items: [{ itemId: "hoi_huyet_dan", qty: 3 }] },
    next: "tru_tho",
    talk: {
      offer: [
        "Người lạ mặt, ngươi mới tới Lạc Hà Trấn sao?",
        "Muốn bước lên con đường tu tiên thì trước hết phải biết giữ mạng. Đi gặp Hà lão, bà ấy sẽ chỉ cho ngươi.",
      ],
      progress: ["Tiệm thuốc của Hà lão ở phía tây trấn."],
      complete: ["Hà lão đã gặp ngươi rồi à? Tốt. Cầm lấy mấy viên đan này phòng thân."],
    },
  },
  {
    id: "tru_tho",
    title: "Thỏ phá ruộng",
    giver: "truong_tran",
    desc: "Hạ 5 Linh Thố ngoài trấn và mang về 3 túm lông thỏ.",
    steps: [
      { kind: "kill", monster: "tho", count: 5 },
      { kind: "collect", itemId: "long_tho", count: 3 },
    ],
    rewards: { exp: 25, items: [{ itemId: "hoi_huyet_dan", qty: 2 }] },
    next: "buoc_vao_tien_do",
    talk: {
      offer: [
        "Đám Linh Thố ăn sạch rau ngoài ruộng. Chúng không hung dữ, rất hợp để ngươi luyện tay.",
        "Hạ năm con, nhặt ít lông mang về làm bằng chứng. Đồ rơi trên đất, đứng gần mà nhặt.",
      ],
      progress: ["Linh Thố quanh quẩn ngay ngoài cổng trấn. Chém trúng là được, đừng sợ."],
      complete: [
        "Khá lắm. Kiếm pháp tuy vụng nhưng có khí thế.",
        "Ta thấy linh khí trong người ngươi đã đầy, sắp chạm tới ngưỡng rồi.",
      ],
    },
  },
  {
    id: "buoc_vao_tien_do",
    title: "Bước vào tiên đồ",
    giver: "truong_tran",
    desc: "Đột phá từ Phàm Nhân lên Luyện Khí.",
    steps: [{ kind: "reachRealm", realm: 1, tier: 0 }],
    // M7.4: kinh quyển đầu tiên ngay khi bước vào Luyện Khí (chiêu cơ bản yêu cầu Luyện Khí tầng 1), để người mới học chiêu đầu mà không phải cày Linh thạch mua ở tiệm
    rewards: {
      exp: 40,
      items: [
        { itemId: "hoi_linh_dan", qty: 2 },
        { itemId: "kinh_hoa_van_kiem", qty: 1 },
      ],
    },
    next: "tinh_toa",
    talk: {
      offer: [
        "Phàm nhân tu luyện đến lúc linh khí tràn đầy thì phải phá vỡ xiềng xích của thân xác.",
        "Khi thanh tu vi đầy, hãy Đột phá. Có thể thất bại, chân khí nghịch loạn sẽ tổn hao tu vi, nhưng đừng nản.",
      ],
      progress: ["Thanh tu vi chưa đầy thì chưa đột phá được. Ra ngoài luyện thêm đi."],
      complete: [
        "Ta cảm nhận được linh lực đang lưu chuyển trong kinh mạch ngươi. Chúc mừng, Luyện Khí tầng một!",
        "Cầm lấy quyển Hỏa Vân Kiếm Pháp này: mở Túi đồ, chọn quyển rồi bấm Học, chiêu sẽ tự gắn vào thanh chiêu. Muốn đổi ô thì mở bảng Công pháp. Có chiêu trong tay, đánh quái sẽ nhanh hơn.",
        "Hà lão có chuyện muốn nói với người mới bước vào tiên đồ. Ghé qua đó một chuyến.",
      ],
    },
  },
  {
    id: "tinh_toa",
    title: "Tĩnh tọa dưỡng khí",
    giver: "duoc_su",
    desc: "Ngồi đả tọa đủ ba mươi giây, rồi đạt Luyện Khí tầng ba. Đánh quái cũng tăng tu vi.",
    steps: [
      { kind: "sit", seconds: 30 },
      { kind: "reachRealm", realm: 1, tier: 2 },
    ],
    rewards: { exp: 60, items: [{ itemId: "tu_khi_dan", qty: 1 }] },
    next: "nanh_soi_ren_kiem",
    talk: {
      offer: [
        "Đánh giết chỉ là một nửa con đường, nửa còn lại là ngồi yên — nhưng đừng hiểu lầm: đánh quái cũng tăng tu vi.",
        "Mỏi mệt thì Đả tọa: khí huyết, linh lực hồi rất nhanh. Ngồi đủ ba mươi giây là qua bước này; đứng dậy giữa chừng thì ngồi lại từ đầu, nhưng phần đã ngồi không mất.",
        "Đạt tới Luyện Khí tầng ba bằng cách nào cũng được — đánh quái, đột phá, tuỳ ngươi. Rồi quay lại báo lão thân.",
      ],
      // npc.ts in CẢ mảng progress cùng lúc, nên câu phải trung lập cho cả 2 bước: KHÔNG khẳng định "đã ngồi đủ" khi người chơi chưa ngồi giây nào (mục 129, review C PR #3485).
      progress: [
        "Đả tọa để tích tu vi: ngồi đủ ba mươi giây là qua bước đầu, rồi đạt Luyện Khí tầng ba là xong — đánh quái cũng tăng tu vi. Đứng dậy giữa chừng thì ngồi lại từ đầu, nhưng phần đã ngồi không mất.",
      ],
      complete: [
        "Hơi thở đã đều hơn nhiều. Viên Tụ Khí Đan này giúp ngươi tích tu vi nhanh hơn một chút.",
        "Thiết Ngưu ở lò rèn phía đông đang cần người giúp, ngươi qua xem.",
      ],
    },
  },
  {
    id: "nanh_soi_ren_kiem",
    title: "Nanh sói cho lò rèn",
    giver: "tho_ren",
    desc: "Hạ 8 Hôi Lang ở vùng cỏ cao và mang về 5 nanh sói.",
    steps: [
      { kind: "kill", monster: "lang", count: 8 },
      { kind: "collect", itemId: "nanh_soi", count: 5 },
    ],
    rewards: { exp: 80, items: [{ itemId: "hoi_linh_dan", qty: 2 }] },
    next: "thuoc_cho_tran",
    talk: {
      offer: [
        "Ngươi là tu sĩ mà Hà lão nhắc tới hả? Ta là Thiết Ngưu.",
        "Chuôi kiếm tốt phải bọc bằng nanh sói mài nhẵn. Hôi Lang ở vùng cỏ cao ngoài kia, chúng đi theo bầy, cẩn thận.",
      ],
      progress: ["Hôi Lang thấy người là lao tới. Lùi lại, dùng Kiếm khí đánh từ xa."],
      complete: [
        "Nanh tốt! Khi lò rèn đủ lửa, ta sẽ rèn cho ngươi một thanh kiếm ra hồn.",
        "Hà lão vừa nhắn qua, hình như tiệm thuốc thiếu nguyên liệu.",
      ],
    },
  },
  {
    id: "thuoc_cho_tran",
    title: "Thuốc cho người trong trấn",
    giver: "duoc_su",
    desc: "Mang tới cho Hà lão 8 túm lông thỏ và 4 nanh sói.",
    steps: [
      { kind: "collect", itemId: "long_tho", count: 8 },
      { kind: "collect", itemId: "nanh_soi", count: 4 },
    ],
    rewards: {
      exp: 80,
      items: [
        { itemId: "hoi_huyet_dan", qty: 4 },
        { itemId: "hoi_linh_dan", qty: 2 },
      ],
    },
    next: "hac_ho",
    talk: {
      offer: [
        "Mấy hôm nay thợ săn trong trấn bị sói cắn liên tục, thuốc trong tiệm sắp cạn.",
        "Mang cho lão thân ít lông thỏ và nanh sói. Sau này dư nguyên liệu, cứ đem tới đổi lấy đan.",
      ],
      progress: [
        "Lông thỏ để làm bông băng, nanh sói tán bột cầm máu. Thiếu thứ nào cũng không được.",
      ],
      complete: [
        "Đủ cả rồi. Mấy viên này lão thân luyện sẵn, ngươi cầm đi.",
        "Trưởng trấn đang lo chuyện lớn hơn, nghe nói Hắc Hổ đã xuống núi.",
      ],
    },
  },
  {
    id: "hac_ho",
    title: "Hắc Hổ xuống núi",
    giver: "truong_tran",
    desc: "Đạt Luyện Khí tầng 7, rồi hạ 2 Hắc Hổ và mang về 1 tấm da hổ.",
    steps: [
      { kind: "reachRealm", realm: 1, tier: 6 },
      { kind: "kill", monster: "ho", count: 2 },
      { kind: "collect", itemId: "da_ho", count: 1 },
    ],
    rewards: { exp: 120, items: [{ itemId: "tu_khi_dan", qty: 1 }] },
    next: "dinh_luyen_khi",
    talk: {
      offer: [
        "Hắc Hổ vốn sống sâu trong rừng phía xa. Nay chúng xuống tới bìa rừng, cắn chết ba con trâu của trấn.",
        "Chưa tới Luyện Khí tầng bảy thì đừng đi, một cú vồ của nó đủ khiến ngươi trọng thương. Mang đủ đan dược theo người.",
      ],
      progress: [
        "Hắc Hổ ở xa trấn hơn Hôi Lang nhiều. Đánh vài đòn rồi lùi, đừng đứng yên chịu đòn.",
      ],
      complete: [
        "Da Hắc Hổ! Từ nay thợ săn trong trấn có thể ngủ yên rồi.",
        "Ngươi tiến bộ nhanh hơn ta tưởng. Lạc Hà Trấn đã không còn đủ chỗ cho ngươi.",
      ],
    },
  },
  {
    id: "dinh_luyen_khi",
    title: "Đỉnh Luyện Khí",
    giver: "truong_tran",
    desc: "Đạt Luyện Khí tầng 9.",
    steps: [{ kind: "reachRealm", realm: 1, tier: 8 }],
    next: "truc_co_nhap_mon",
    rewards: {
      exp: 150,
      items: [
        { itemId: "tu_khi_dan", qty: 2 },
        { itemId: "hoi_huyet_dan", qty: 5 },
      ],
    },
    talk: {
      offer: [
        "Luyện Khí có chín tầng. Đứng ở tầng chín mới có tư cách nhìn lên Trúc Cơ.",
        "Đi đi, đánh, ngồi, rồi lại đánh. Khi nào tới tầng chín thì quay về đây.",
      ],
      progress: ["Chưa tới tầng chín. Bảng cáo thị ngày nào cũng có việc, làm thêm cho quen tay."],
      complete: [
        "Luyện Khí tầng chín… Năm xưa ta cũng dừng chân ở đây suốt mười năm.",
        "Muốn Trúc Cơ phải có cơ duyên. Người ta đồn trong hang sâu nhất của Vân Mộng Sơn có Xích Mãng canh giữ linh mạch. Khi nào đủ sức, ngươi hãy tự mình đi xem.",
      ],
    },
  },

  // ---------- Chuỗi Trúc Cơ (M6, #404): nối Lạc Hà -> Hắc Phong Cốc ----------
  {
    id: "truc_co_nhap_mon",
    title: "Trúc Cơ nhập môn",
    giver: "truong_tran",
    desc: "Đột phá lên Trúc Cơ.",
    steps: [{ kind: "reachRealm", realm: 2, tier: 0 }],
    rewards: { exp: 100, items: [{ itemId: "hoi_linh_dan", qty: 3 }] },
    minRealm: { realm: 1, tier: 8 },
    next: "thanh_lo_tram",
    talk: {
      offer: [
        "Tầng chín viên mãn rồi thì chỉ còn một cửa: Đột phá. Bấm B khi thanh tu vi đầy; hỏng thì mất ba phần tu vi, đừng nản.",
        "Trúc Cơ xong hãy quay lại, trấn này còn việc cho ngươi.",
      ],
      progress: ["Chưa Trúc Cơ. Đả tọa cho thanh tu vi đầy rồi bấm Đột phá."],
      complete: [
        "Trúc Cơ! Nền đã vững, giờ mới thật sự là tu sĩ.",
        "Phía bắc có Bắc Môn Quan sang Hắc Phong Cốc, ghé Thanh Lộ Trạm trước. Còn Xích Mãng trong hang sâu thì chưa ai hạ nổi một mình: muốn thử cùng đồng đội, cứ tới nói với ta.",
      ],
    },
  },
  {
    id: "mang_hoan",
    title: "Mãng hoạn",
    giver: "truong_tran",
    desc: "Việc phụ (không bắt buộc): hạ 1 Xích Mãng (nên đi theo đội) và mang về 2 vảy mãng.",
    steps: [
      { kind: "kill", monster: "mang", count: 1 },
      { kind: "collect", itemId: "vay_mang", count: 2 },
    ],
    rewards: {
      exp: 300,
      items: [
        { itemId: "tu_khi_dan", qty: 1 },
        { itemId: "hoi_huyet_dan", qty: 5 },
      ],
    },
    minRealm: { realm: 2, tier: 0 },
    talk: {
      offer: [
        "Xích Mãng canh linh mạch đã quá lâu, đêm đêm nó ra bìa núi phun độc. Một mình thì đừng liều: rủ đồng đội, lập đội rồi hẵng đi.",
        "Mang về hai chiếc vảy để ta biết nó đã ngã xuống.",
      ],
      progress: ["Xích Mãng đòn rất nặng. Đi đội, mang đủ Hồi Huyết Đan."],
      complete: [
        "Vảy đỏ thẫm, đúng là Xích Mãng. Linh mạch yên rồi.",
        "Cả trấn chưa ai dám làm việc này. Ngươi và đồng đội xứng đáng được nhớ tên.",
        // Mũi kiếm gãy (#1464, A chốt gộp thoại — KHÔNG quest mới / exp / vật phẩm): kể bên xác Xích Mãng, khớp lore.doan_thien_kiem_vu.
        "À, bên xác nó người ta còn moi ra một mũi kiếm gãy cổ. Kiếm thời Đoạn Thiên thanh nào cũng gãy ở mũi, như đâm vào thứ cứng hơn trời.",
      ],
    },
  },
  // ---------- Việc phụ Hắc Phong Cốc (Trúc Cơ, E1 #1450): Mạc Thông giao hai việc, Lôi Báo một việc; mỗi việc một tầng (0/1/2), KHÔNG thuộc chuỗi chính ----------
  // Việc phụ KHÔNG bắt buộc, KHÔNG daily. Chỉ kill / collect quái và vật phẩm có thật ở Hắc Phong (Hôi Lang, Hắc Hổ; nanh sói, da hổ); Xích Mãng (theo đội) đã có `mang_hoan`.
  // exp đặt sát sàn 2% thanh bậc nhận (kim-dan-world.test.ts): 90 / 102 / 117; cộng với `mang_hoan` (300) = 609 <= trần 4% tổng thanh Trúc Cơ (611). Tối đa một kinh quyển rarity <= 2 mỗi việc.
  {
    id: "hac_phong_nanh_soi",
    title: "Nanh sói đổi hàng",
    giver: "lai_buon",
    desc: "Việc phụ (không bắt buộc): Mạc Thông thu nanh sói cho đoàn buôn đi Âm Sương. Hạ 10 Hôi Lang, mang về 6 chiếc nanh.",
    steps: [
      { kind: "kill", monster: "lang", count: 10 },
      { kind: "collect", itemId: "nanh_soi", count: 6 },
    ],
    rewards: { exp: 90, items: [{ itemId: "hoi_huyet_dan", qty: 4 }] },
    minRealm: { realm: 2, tier: 0 },
    talk: {
      offer: [
        "Đoàn buôn lên Âm Sương hay hỏi mua nanh sói làm vật hộ thân, ta đang thiếu hàng. Ngươi vừa Trúc Cơ thì ra bìa cốc hạ mười con Hôi Lang, mang sáu chiếc nanh về đây.",
      ],
      progress: [
        "Hôi Lang sống thành bầy, đánh một con rồi lùi ra, đừng để cả đàn vây. Nanh rơi ngay chỗ nó ngã.",
      ],
      complete: [
        "Nanh còn mới, đủ chắc, đoàn buôn có hàng để chia rồi. Cầm mấy viên đan này, đỡ tốn tiền mua.",
      ],
    },
  },
  {
    id: "hac_phong_da_ho_ao",
    title: "Da hổ may áo gió",
    giver: "lai_buon",
    desc: "Việc phụ (không bắt buộc): Mạc Thông cần da hổ may áo chắn gió cho người trong đoàn buôn. Đạt Trúc Cơ trung kỳ, hạ 8 Hắc Hổ, mang về 5 tấm da.",
    steps: [
      { kind: "kill", monster: "ho", count: 8 },
      { kind: "collect", itemId: "da_ho", count: 5 },
    ],
    rewards: {
      exp: 102,
      items: [
        { itemId: "hoi_linh_dan", qty: 3 },
        { itemId: "hoi_huyet_dan", qty: 2 },
      ],
    },
    minRealm: { realm: 2, tier: 1 },
    talk: {
      offer: [
        "Gió Hắc Phong cắt da, người trong đoàn buôn ngã bệnh không ít. Áo da hổ chắn gió tốt nhất. Ngươi đã qua sơ kỳ Trúc Cơ thì vào sâu hạ tám con Hắc Hổ, mang năm tấm da về.",
      ],
      progress: ["Hắc Hổ đòn nặng, da dày. Mang đủ đan, đừng đứng yên chịu trận."],
      complete: ["Da dày lại đều, may áo được ngay. Ta trả bằng đan dược, ngươi giữ lấy mà dùng."],
    },
  },
  {
    id: "hac_phong_don_duong",
    title: "Dọn đường trạm",
    giver: "tran_uy",
    desc: "Việc phụ (không bắt buộc): Lôi Báo muốn dọn sạch đường trạm trước mùa gió đen. Đạt Trúc Cơ hậu kỳ, hạ 8 Hôi Lang rồi 5 Hắc Hổ.",
    steps: [
      { kind: "kill", monster: "lang", count: 8 },
      { kind: "kill", monster: "ho", count: 5 },
    ],
    rewards: {
      exp: 117,
      items: [
        { itemId: "kinh_ban_thach_ho_the", qty: 1 },
        { itemId: "hoi_huyet_dan", qty: 3 },
      ],
    },
    minRealm: { realm: 2, tier: 2 },
    talk: {
      offer: [
        "Mùa gió đen sắp tới, xe vận chuyển phải đi sớm. Ngươi đã Trúc Cơ hậu kỳ, đủ sức dọn đường: hạ tám con Hôi Lang cho thông bìa cốc, rồi năm con Hắc Hổ ở sâu hơn.",
      ],
      progress: ["Làm từng đợt: lang trước, hổ sau. Hắc Hổ đòn nặng, mang đủ Hồi Huyết Đan."],
      complete: [
        "Đường thông rồi, xe đi kịp mùa. Ta có quyển Bàn Thạch Hộ Thể, chiêu giữ thân vững như đá, hợp kẻ hay đứng đầu đàn thú. Mở Túi đồ rồi bấm Học.",
      ],
    },
  },
  {
    id: "thanh_lo_tram",
    title: "Thanh Lộ Trạm",
    giver: "truong_tran",
    desc: "Qua Bắc Môn Quan, tới Thanh Lộ Trạm (Hắc Phong Cốc) và nói chuyện với lái buôn Mạc Thông.",
    steps: [{ kind: "talk", npcId: "lai_buon" }],
    rewards: { exp: 240, items: [{ itemId: "hoi_huyet_dan", qty: 5 }] },
    minRealm: { realm: 2, tier: 0 },
    next: "vong_suong",
    talk: {
      offer: [
        "Phía bắc Lạc Hà có Bắc Môn Quan, qua đó là Hắc Phong Cốc, gió rát và thú dữ hơn Vân Mộng Sơn nhiều.",
        "Dừng chân ở Thanh Lộ Trạm sát cổng, nói chuyện với lái buôn Mạc Thông. Ông ấy biết đường đi tiếp.",
      ],
      progress: ["Chưa gặp Mạc Thông ở Thanh Lộ Trạm. Cổng nằm sát rìa phía bắc Lạc Hà."],
      complete: [
        "Mạc Thông gửi lời hỏi thăm ngươi. Ông ấy nói tận cùng phía bắc Hắc Phong Cốc có Vọng Trạch Quan, qua đó là đầm Âm Sương.",
        "Đầm ấy dành cho Kim Đan. Tới trạm Vọng Sương rồi gặp trạm trưởng Tống Vân Hạc.",
      ],
    },
  },

  // ---------- Chuỗi Kim Đan ở Vọng Sương Trạm (M6, #404) ----------
  {
    id: "vong_suong",
    title: "Vọng Sương",
    giver: "tram_truong",
    desc: "Đột phá lên Kim Đan.",
    steps: [{ kind: "reachRealm", realm: 3, tier: 0 }],
    rewards: { exp: 600, items: [{ itemId: "dai_hoi_huyet_dan", qty: 3 }] },
    minRealm: { realm: 2, tier: 2 },
    next: "suong_ho_hoan",
    talk: {
      offer: [
        "Ngươi từ Hắc Phong Cốc qua à? Vọng Sương Trạm mở cửa cho mọi người, nhưng đầm ngoài kia thì chỉ Kim Đan mới sống nổi.",
        "Trúc Cơ hậu kỳ đã đủ tư cách thử Đột phá. Lên Kim Đan rồi quay lại tìm ta, đừng ra khỏi vòng đèn trước đó.",
      ],
      progress: ["Chưa Kim Đan. Ở trong vòng đèn đả tọa, chờ thanh tu vi đầy rồi Đột phá."],
      complete: [
        "Kim Đan thành, khí đan chuyển động quanh người ngươi rõ như đèn. Giờ đầm là của ngươi.",
        "Việc đầu tiên: bầy sương hồ ở ngoài rìa, chúng quấy nhiễu khách đi đường.",
      ],
    },
  },
  {
    id: "suong_ho_hoan",
    title: "Sương Hồ hoạn",
    giver: "tram_truong",
    desc: "Hạ 25 Sương Hồ và mang về 12 sương mao.",
    steps: [
      { kind: "kill", monster: "suong_ho", count: 25 },
      { kind: "collect", itemId: "suong_mao", count: 12 },
    ],
    rewards: {
      exp: 2400,
      items: [
        { itemId: "hoi_huyet_dan", qty: 5 },
        { itemId: "dai_hoi_huyet_dan", qty: 2 },
      ],
    },
    minRealm: { realm: 3, tier: 0 },
    next: "thach_quy_giap",
    talk: {
      offer: [
        "Sương hồ nhanh và đi thành đàn. Chúng mất mạng nhưng để lại sương mao rất nhẹ, thợ rèn Hồ Thiết cần để làm bộ đầu tiên.",
        "Hạ hai mươi lăm con, gom mười hai nhúm sương mao.",
      ],
      progress: [
        "Sương hồ ở rìa ngoài đầm, gần trạm nhất. Đánh một con rồi lùi, đừng để cả đàn vây.",
      ],
      complete: [
        "Sương mao nhẹ thật. Hồ Thiết sẽ mừng. Cầm lấy ít đan.",
        "Tiếp theo là thạch quy: chậm, dày, nhưng mai của chúng làm bộ giáp tốt nhất vùng này.",
      ],
    },
  },
  {
    id: "thach_quy_giap",
    title: "Mai rùa",
    giver: "tram_truong",
    desc: "Hạ 15 Thạch Quy và mang về 10 quy giáp.",
    steps: [
      { kind: "kill", monster: "thach_quy", count: 15 },
      { kind: "collect", itemId: "quy_giap", count: 10 },
    ],
    rewards: { exp: 2400, items: [{ itemId: "dai_hoi_linh_dan", qty: 3 }] },
    minRealm: { realm: 3, tier: 0 },
    next: "doc_thiem_nang",
    talk: {
      offer: [
        "Thạch quy đánh không đau nhưng máu dày như núi, hạ một con mất khá lâu. Kiên nhẫn là việc chính.",
        "Mười lăm con, gom mười tấm quy giáp.",
      ],
      progress: [
        "Thạch quy lười chạy, cứ đánh đều tay. Đừng đứng giữa bãi lâu quá, sương dày lên sẽ khó thấy.",
      ],
      complete: ["Quy giáp dày thật. Hồ Thiết sẽ rèn được cả bộ cho ngươi."],
    },
  },
  {
    id: "doc_thiem_nang",
    title: "Độc nang",
    giver: "tram_truong",
    desc: "Đạt Kim Đan trung kỳ, hạ 12 Độc Thiềm và mang về 8 độc nang.",
    steps: [
      { kind: "reachRealm", realm: 3, tier: 1 },
      { kind: "kill", monster: "doc_thiem", count: 12 },
      { kind: "collect", itemId: "doc_nang", count: 8 },
    ],
    rewards: {
      exp: 2600,
      items: [
        { itemId: "dai_hoi_huyet_dan", qty: 4 },
        { itemId: "tu_khi_dan", qty: 1 },
      ],
    },
    minRealm: { realm: 3, tier: 0 },
    next: "kim_dan_hau_ky",
    talk: {
      offer: [
        "Độc thiềm nằm sâu hơn, đòn nặng nhưng máu mỏng: trúng hai ba cú là ngã, ngươi phải đánh nhanh và biết lùi. Sơ kỳ thì đừng thử.",
        "Đạt Kim Đan trung kỳ rồi hạ mười hai con, lấy tám túi độc.",
      ],
      progress: [
        "Độc thiềm đòn cực nặng. Mang đủ Đại Hồi Huyết Đan, uống trước khi khí huyết xuống nửa.",
      ],
      complete: [
        "Độc nang còn nguyên, không vỡ. Ngươi làm việc cẩn thận.",
        "Cóc độc đã xong, còn lại là cửa ải cuối: Hắc Giao trong hang sâu nhất.",
      ],
    },
  },
  {
    id: "kim_dan_hau_ky",
    title: "Kim Đan hậu kỳ",
    giver: "tram_truong",
    desc: "Đạt Kim Đan hậu kỳ.",
    steps: [{ kind: "reachRealm", realm: 3, tier: 2 }],
    rewards: { exp: 2800, items: [{ itemId: "dai_hoi_linh_dan", qty: 4 }] },
    minRealm: { realm: 3, tier: 1 },
    next: "lang_han_quan",
    talk: {
      offer: [
        "Hắc Giao không phải thứ một người, thậm chí hai người, đối phó nổi. Ít nhất là ba, và phải là Kim Đan trung kỳ trở lên.",
        "Ngươi lên Kim Đan hậu kỳ cho vững rồi hẵng lập đội.",
      ],
      progress: ["Chưa tới hậu kỳ. Đừng vội: Hắc Giao không chạy mất."],
      complete: ["Hậu kỳ rồi. Hắc Giao còn đó, vẫn đợi."],
    },
  },
  {
    id: "giao_hoan",
    title: "Giao hoạn",
    giver: "tram_truong",
    desc: "Việc phụ (không bắt buộc): hạ Hắc Giao (đội 3-4 người) và mang về 3 giao lân.",
    steps: [
      { kind: "kill", monster: "hac_giao", count: 1 },
      { kind: "collect", itemId: "giao_lan", count: 3 },
    ],
    rewards: {
      exp: 2500,
      items: [
        { itemId: "tu_khi_dan", qty: 1 },
        { itemId: "dai_hoi_huyet_dan", qty: 5 },
      ],
    },
    minRealm: { realm: 3, tier: 1 },
    talk: {
      offer: [
        "Hắc Giao ở hang sâu nhất phía bắc đầm, nơi sương đặc nhất. Hạ nó phải đội ba bốn người đồng tâm, ai cũng mang đủ đan.",
        "Giao lân là nguyên liệu của bộ cuối. Mang về ba chiếc làm bằng chứng.",
      ],
      progress: ["Hắc Giao đánh chậm mà rất đau. Chia nhau chịu đòn, đừng để một người đứng mũi."],
      complete: [
        "Hắc Giao đã ngã. Cả Vọng Sương Trạm sẽ nhớ tên đội ngươi.",
        "Ra khỏi đầm này còn là Nguyên Anh: đường còn dài. Nhưng đó là chuyện của ngày khác.",
      ],
    },
  },

  // ---------- Việc phụ Âm Sương Trạch (Kim Đan, D8 #756): mỗi NPC một việc, một tầng (0/1/2), KHÔNG thuộc chuỗi chính ----------
  // Việc phụ KHÔNG bắt buộc: thưởng cho công sức săn quái thêm. exp vừa phải (đã nâng lên sàn 2% bậc nhận ở #1333 bước 2: cả ba <= 2,5% tổng thanh Kim Đan, tổng việc phụ Kim Đan <= 4%,
  // xem kim-dan-world.test.ts), mỗi việc tối đa một kinh quyển rarity <= 2. doc_thiem chỉ an toàn từ trung kỳ -> việc độc nang đòi tier 1.
  {
    id: "am_suong_mao_hang",
    title: "Sương mao dự trữ",
    giver: "lai_buon_suong",
    desc: "Việc phụ (không bắt buộc): Phó Quang cần sương mao dự trữ buôn bán. Hạ 12 Sương Hồ, mang về 8 túm lông.",
    steps: [
      { kind: "kill", monster: "suong_ho", count: 12 },
      { kind: "collect", itemId: "suong_mao", count: 8 },
    ],
    rewards: { exp: 1000, items: [{ itemId: "dai_hoi_huyet_dan", qty: 2 }] },
    minRealm: { realm: 3, tier: 0 },
    talk: {
      offer: [
        "Đầm cho lông sương hồ nhẹ như sương, ta buôn xa cần nhiều. Ngươi mới Kim Đan, ra rìa hạ mười hai con, mang tám túm lông về.",
      ],
      progress: ["Sương hồ ở rìa gần trạm. Đánh một đòn rồi lùi, đừng để cả đàn vây."],
      complete: ["Lông còn nhẹ, đúng hàng ta cần. Cầm ít đan, thu được gì cứ mang sang ta mua."],
    },
  },
  {
    id: "am_suong_quy_cao",
    title: "Mai rùa cổ",
    giver: "tho_ren_suong",
    desc: "Việc phụ (không bắt buộc): Hồ Thiết cần quy giáp dày của rùa già rèn giáp. Hạ 10 Thạch Quy già, mang về 6 tấm quy giáp.",
    steps: [
      { kind: "kill", monster: "thach_quy", count: 10 },
      { kind: "collect", itemId: "quy_giap", count: 6 },
    ],
    rewards: { exp: 1300, items: [{ itemId: "dai_hoi_linh_dan", qty: 2 }] },
    minRealm: { realm: 3, tier: 2 },
    talk: {
      offer: [
        "Mai rùa già dày nhất, rèn giáp chịu đòn tốt hơn cả. Ngươi đã Kim Đan hậu kỳ, vào sâu tìm những con tuổi thọ cao, hạ mười con.",
      ],
      progress: ["Thạch quy già ở vùng giữa đầm, máu dày. Đánh đều tay, đừng đứng lâu."],
      complete: [
        "Quy giáp dày đều, lò ta đủ lửa rèn cả bộ. Cầm lấy đan, thiếu nguyên liệu khác thì tới khi có.",
      ],
    },
  },
  {
    id: "am_suong_doc_nang",
    title: "Độc nang dược sư",
    giver: "tram_truong",
    desc: "Việc phụ (không bắt buộc): dược sư thu độc nang. Đạt Kim Đan trung kỳ, hạ 10 Độc Thiềm, mang về 6 độc nang.",
    steps: [
      { kind: "kill", monster: "doc_thiem", count: 10 },
      { kind: "collect", itemId: "doc_nang", count: 6 },
    ],
    rewards: {
      exp: 1200,
      items: [
        { itemId: "hoi_huyet_dan", qty: 3 },
        { itemId: "kinh_thi_doc_am_chuong", qty: 1 },
      ],
    },
    minRealm: { realm: 3, tier: 1 },
    talk: {
      offer: [
        "Độc thiềm nằm sâu, đòn nặng mà máu mỏng. Đạt trung kỳ rồi mới vào, hạ mười con, mang sáu túi độc nang cho dược sư các trạm.",
      ],
      progress: ["Độc thiềm trúng hai ba cú là ngã. Mang đủ đan, đánh nhanh rồi lùi."],
      complete: [
        "Độc nang không vỡ, dược sư mừng. Ta có quyển Thi Độc Âm Chưởng, chiêu độc phù với đầm này. Mở Túi đồ rồi bấm Học.",
      ],
    },
  },

  // ---------- Chuỗi Nguyên Anh ở Hàn Vân Trạm (M7.5c, #506): nối sau `giao_hoan` ----------
  {
    id: "lang_han_quan",
    title: "Lăng Hàn Quan",
    giver: "tram_truong",
    desc: "Qua Lăng Hàn Quan ở rìa bắc đầm, tới Hàn Vân Trạm và nói chuyện với trạm trưởng Thôi Tuyết Phong.",
    steps: [{ kind: "talk", npcId: "tram_truong_han" }],
    rewards: { exp: 3200, items: [{ itemId: "dai_hoi_huyet_dan", qty: 3 }] },
    minRealm: { realm: 3, tier: 2 },
    next: "han_van_len",
    talk: {
      offer: [
        "Kim Đan hậu kỳ rồi, đầm này không còn gì để dạy ngươi nữa. Phía bắc, nơi đường đất chạm rìa, có Lăng Hàn Quan.",
        "Qua đó là Hàn Vân Lĩnh, băng nguyên của kẻ sắp thành Nguyên Anh. Tới Hàn Vân Trạm, tìm trạm trưởng Thôi Tuyết Phong.",
      ],
      progress: ["Chưa gặp Thôi Tuyết Phong. Lăng Hàn Quan ở tận rìa bắc đầm, theo đường đất lên."],
      complete: [
        "Thôi Tuyết Phong gửi lời hỏi thăm ngươi. Ông ấy bảo gió trên đó cắt da, nhưng người Kim Đan hậu kỳ đủ sức thử.",
        "Giờ thì đó là việc của Hàn Vân Trạm.",
      ],
    },
  },
  {
    id: "han_van_len",
    title: "Hàn Vân",
    giver: "tram_truong_han",
    desc: "Đột phá lên Nguyên Anh.",
    steps: [{ kind: "reachRealm", realm: 4, tier: 0 }],
    rewards: { exp: 3300, items: [{ itemId: "thuong_hoi_huyet_dan", qty: 3 }] },
    minRealm: { realm: 3, tier: 2 },
    next: "han_lang_hoan",
    talk: {
      offer: [
        "Từ Âm Sương lên à? Hàn Vân Trạm mở cửa cho mọi người, nhưng băng nguyên ngoài kia chỉ Nguyên Anh mới sống nổi.",
        "Kim Đan hậu kỳ đã đủ tư cách thử Đột phá. Lên Nguyên Anh rồi quay lại tìm ta, đừng ra khỏi vòng lửa trước đó.",
      ],
      progress: ["Chưa Nguyên Anh. Ở trong vòng lửa đả tọa, chờ thanh tu vi đầy rồi Đột phá."],
      complete: [
        "Nguyên Anh thành, hàn khí cũng phải né ngươi ba phần. Giờ băng nguyên là của ngươi.",
        "Việc đầu tiên: bầy Hàn Lang ở rìa ngoài, chúng quấy nhiễu đoàn buôn.",
      ],
    },
  },
  {
    id: "han_lang_hoan",
    title: "Hàn Lang hoạn",
    giver: "tram_truong_han",
    desc: "Hạ 25 Hàn Lang và mang về 12 Hàn Lang mao.",
    steps: [
      { kind: "kill", monster: "han_lang", count: 25 },
      { kind: "collect", itemId: "han_lang_mao", count: 12 },
    ],
    rewards: {
      exp: 14400,
      items: [
        { itemId: "dai_hoi_huyet_dan", qty: 5 },
        { itemId: "thuong_hoi_huyet_dan", qty: 2 },
      ],
    },
    minRealm: { realm: 4, tier: 0 },
    next: "phong_nha_cham",
    talk: {
      offer: [
        "Hàn Lang gồng một nhịp rồi lao thẳng. Thấy đất dưới chân sáng lên một đường thì bước ngang, đừng đứng im.",
        "Hạ hai mươi lăm con, gom mười hai nhúm Hàn Lang mao cho thợ rèn Lô Băng Thiết.",
      ],
      progress: ["Hàn Lang ở rìa ngoài, gần trạm nhất. Né đường lao rồi mới đánh, đừng đối đầu."],
      complete: [
        "Lông Hàn Lang lạnh buốt tay, Lô Băng Thiết sẽ mừng. Cầm lấy ít đan.",
        "Tiếp theo là Phong Nha: chim nanh thép bắn từ xa, không né thì đau.",
      ],
    },
  },
  {
    id: "phong_nha_cham",
    title: "Phong Nha",
    giver: "tram_truong_han",
    desc: "Hạ 20 Phong Nha và mang về 10 Phong Nha vũ.",
    steps: [
      { kind: "kill", monster: "phong_nha", count: 20 },
      { kind: "collect", itemId: "phong_nha_vu", count: 10 },
    ],
    rewards: { exp: 14400, items: [{ itemId: "thuong_hoi_linh_dan", qty: 3 }] },
    minRealm: { realm: 4, tier: 0 },
    next: "cot_tuong_cot",
    talk: {
      offer: [
        "Phong Nha đứng xa bắn đạn kim, áp sát thì nó lùi mà vẫn bắn. Đạn bay chậm hơn bước chân người: đi ngang là tránh được.",
        "Hai mươi con, mười chiếc vũ. Lông nó sắc, cẩn thận kẻo cứa tay.",
      ],
      progress: ["Phong Nha ở vùng giữa. Đừng đứng yên giữa tầm bắn, cứ vừa đi vừa áp sát."],
      complete: ["Vũ Phong Nha còn nguyên, ngươi khéo tay. Lô Băng Thiết cần cho phù và hài."],
    },
  },
  {
    id: "cot_tuong_cot",
    title: "Tượng cốt",
    giver: "tram_truong_han",
    desc: "Hạ 12 Cốt Tượng và mang về 10 Tượng cốt.",
    steps: [
      { kind: "kill", monster: "cot_tuong", count: 12 },
      { kind: "collect", itemId: "tuong_cot", count: 10 },
    ],
    rewards: { exp: 14400, items: [{ itemId: "thuong_hoi_linh_dan", qty: 3 }] },
    minRealm: { realm: 4, tier: 0 },
    next: "doc_tuoc_nang_cb",
    talk: {
      offer: [
        "Cốt Tượng chậm như núi nhưng máu dày không kém. Đánh không đau, chỉ là mất kiên nhẫn.",
        "Mười hai con, mười khúc xương. Thợ rèn cần để làm bào và ngọc bội.",
      ],
      progress: [
        "Cốt Tượng lười chạy, cứ đánh đều tay. Đừng để Phong Nha vây khi đang mải đánh nó.",
      ],
      complete: ["Xương voi cổ, nặng tay thật. Lô Băng Thiết sẽ rèn được cả bộ cho ngươi."],
    },
  },
  {
    id: "doc_tuoc_nang_cb",
    title: "Độc tước",
    giver: "tram_truong_han",
    desc: "Đạt Nguyên Anh trung kỳ, hạ 12 Độc Tước và mang về 8 Độc tước nang.",
    steps: [
      { kind: "reachRealm", realm: 4, tier: 1 },
      { kind: "kill", monster: "doc_tuoc", count: 12 },
      { kind: "collect", itemId: "doc_tuoc_nang", count: 8 },
    ],
    rewards: {
      exp: 15000,
      items: [
        { itemId: "thuong_hoi_huyet_dan", qty: 4 },
        { itemId: "tu_khi_dan", qty: 1 },
      ],
    },
    minRealm: { realm: 4, tier: 0 },
    next: "nguyen_anh_hau_ky",
    talk: {
      offer: [
        "Độc Tước ở sâu hơn, công cao máu mỏng. Một vết cắn thì còn chịu được, đạn độc trúng liền thì máu cứ chảy mãi. Sơ kỳ thì đừng thử.",
        "Đạt Nguyên Anh trung kỳ rồi hạ mười hai con, lấy tám túi độc.",
      ],
      progress: [
        "Độc Tước bắn đạn tím, chậm nhưng đau. Né ngang, và mang đủ Thượng Hồi Huyết Đan.",
      ],
      complete: [
        "Túi độc còn nguyên, không vỡ. Ngươi làm việc cẩn thận.",
        "Còn lại là cửa ải cuối: Thiên Hàn Vương trên đỉnh băng.",
      ],
    },
  },
  {
    id: "nguyen_anh_hau_ky",
    title: "Nguyên Anh hậu kỳ",
    giver: "tram_truong_han",
    desc: "Đạt Nguyên Anh hậu kỳ.",
    steps: [{ kind: "reachRealm", realm: 4, tier: 2 }],
    rewards: { exp: 16600, items: [{ itemId: "thuong_hoi_linh_dan", qty: 4 }] },
    minRealm: { realm: 4, tier: 1 },
    next: "thien_han_hoan",
    talk: {
      offer: [
        "Thiên Hàn Vương không phải thứ một người, thậm chí hai người, đối phó nổi. Ít nhất là ba, và phải là Nguyên Anh trung kỳ trở lên.",
        "Ngươi lên Nguyên Anh hậu kỳ cho vững rồi hẵng lập đội.",
      ],
      progress: ["Chưa tới hậu kỳ. Đừng vội: Thiên Hàn Vương không chạy mất."],
      complete: ["Hậu kỳ rồi. Thiên Hàn Vương vẫn ngự trên đỉnh băng, vẫn đợi."],
    },
  },
  {
    id: "thien_han_hoan",
    title: "Thiên Hàn hoạn",
    giver: "tram_truong_han",
    desc: "Hạ Thiên Hàn Vương (đội 3-4 người) và mang về 3 Thiên Hàn châu.",
    steps: [
      { kind: "kill", monster: "thien_han_vuong", count: 1 },
      { kind: "collect", itemId: "thien_han_chau", count: 3 },
    ],
    rewards: {
      exp: 16600,
      items: [
        { itemId: "tu_khi_dan", qty: 1 },
        { itemId: "thuong_hoi_huyet_dan", qty: 5 },
      ],
    },
    minRealm: { realm: 4, tier: 1 },
    next: "lang_hoang_vong_quan", // chương 5 (#1465 giai đoạn 2 lát 2): chuỗi chính nối tiếp lên Lang Hoang
    talk: {
      offer: [
        "Thiên Hàn Vương ngự nơi cao nhất, hàn khí đặc tới mức thở cũng thành sương. Hạ nó phải đội ba bốn người đồng tâm, ai cũng mang đủ đan.",
        "Thiên Hàn châu là nguyên liệu của thanh kiếm cuối. Mang về ba viên làm bằng chứng.",
      ],
      progress: [
        "Thiên Hàn Vương gồng rồi lao, đường lao dài hơn Hàn Lang nhiều. Chia nhau chịu đòn, đừng để một người đứng mũi.",
      ],
      complete: [
        "Thiên Hàn Vương đã ngã. Cả Hàn Vân Trạm sẽ nhớ tên đội ngươi.",
        "Băng nguyên này còn nhiều thứ chưa ai tới. Nhưng đó là chuyện của ngày khác.",
      ],
    },
  },

  // ---------- Chuỗi chính chương 5: Lang Hoang (#1465 giai đoạn 2 lát 2; `docs/KICH_BAN_CHUONG_5_6.md` mục 3.2) ----------
  // Ba nhiệm vụ chính nối sau `thien_han_hoan`. Nhịp truyện: dã sử Lang tộc (lang con bị bắt, lang mẹ lần theo máu, đường máu dẫn về Liệt Dương Tông, KHÔNG phải Uy Vân Kinh).
  // Thưởng tu vi MỘT lần theo sàn 5 % thanh bậc nhận (`kim-dan-world.test.ts`); chuỗi chương 6 nối sau (`uy_van_*`) sẽ dùng chung trần 10 % tổng thanh Hóa Thần.
  {
    id: "lang_hoang_vong_quan",
    title: "Vọng Lang Quan",
    giver: "tram_truong_han",
    desc: "Đạt Hóa Thần sơ kỳ rồi quay lại gặp Thôi Tuyết Phong: ông tiễn ngươi lên Lang Hoang, nơi ải Tuyết Đao đang thiếu người.",
    steps: [{ kind: "reachRealm", realm: 5, tier: 0 }],
    rewards: { exp: 70000, items: [{ itemId: "thuong_hoi_huyet_dan", qty: 3 }] },
    minRealm: { realm: 4, tier: 2 },
    next: "lang_hoang_lang_con",
    talk: {
      offer: [
        "Từ Vọng Lang Quan đi lên là đất Lang Hoang. Ải Tuyết Đao thiếu người từ khi lang con trong núi mất tích. Qua đó, đừng lấy kiếm làm lẽ phải.",
        "Phải là Hóa Thần mới đứng vững được ở đó. Ngươi đạt Hóa Thần sơ kỳ rồi quay lại, ta tiễn ngươi lên bắc.",
      ],
      progress: ["Chưa tới Hóa Thần sơ kỳ. Gió bắc thảo nguyên không nể Nguyên Anh đâu."],
      complete: [
        "Hóa Thần rồi. Đi qua cổng bắc, tìm Quan úy Ngô Cự ở Tuyết Đao Quan. Ải ấy đang thiếu người.",
        "Nhớ lời ta: qua đó, đừng lấy kiếm làm lẽ phải.",
      ],
    },
  },
  {
    id: "lang_hoang_lang_con",
    title: "Đàn lang con",
    giver: "quan_uy_tuyet_dao",
    desc: "Gặp Đoan Mộc Thu, hạ 30 Dã Lang, nghe Lạc Thanh Sơn rồi gánh 10 Da Lang Hoang về cho Quan úy Ngô Cự.",
    steps: [
      { kind: "talk", npcId: "doan_moc_thu" },
      { kind: "kill", monster: "da_lang", count: 30 },
      { kind: "talk", npcId: "lac_thanh_son" },
      { kind: "collect", itemId: "bi_lang_hoang", count: 10 },
    ],
    rewards: { exp: 88000, items: [{ itemId: "thuong_hoi_huyet_dan", qty: 3 }] },
    minRealm: { realm: 5, tier: 0 },
    next: "lang_hoang_duong_mau",
    talk: {
      offer: [
        "Thú triều chưa nổi, nhưng lang mẹ đã kéo tới chân ải ba đêm. Chúng không đánh. Chúng đứng nhìn về phía nam, rồi đào đất.",
        "Ngươi sang hỏi Đoan Mộc Thu trên mái quán, rồi xuống bãi hạ ba mươi Dã Lang cho bầy lùi bớt. Xong thì gặp lão tiều phu ngồi nghỉ chân ở trạm.",
      ],
      progress: [
        "Dã Lang đi từng đàn, kéo từng con ra rìa mà đánh. Da gánh về phải đủ mười tấm, thiếu một cũng không tính.",
      ],
      complete: [
        "Mười tấm da, gánh về nguyên vẹn. Lang con mất, lang mẹ mới đứng chân ải: ta hiểu rồi. Cầm lấy đan này.",
        "Còn đường máu ngoài bãi. Ngươi theo nó mà đi.",
      ],
    },
  },
  {
    id: "lang_hoang_duong_mau",
    title: "Đường máu",
    giver: "quan_uy_tuyet_dao",
    desc: "Hạ 20 Huyết Nguyệt Lang theo mùi máu, hạ Thiên Lang Vương (đội 3-4 người) và mang về 1 Mảnh áo Liệt Dương.",
    steps: [
      { kind: "kill", monster: "huyet_nguyet_lang", count: 20 },
      { kind: "kill", monster: "thien_lang_vuong", count: 1 },
      { kind: "collect", itemId: "manh_ao_liet_duong", count: 1 },
    ],
    rewards: {
      exp: 100000,
      items: [
        { itemId: "thuong_hoi_huyet_dan", qty: 3 },
        { itemId: "thuong_hoi_linh_dan", qty: 3 },
      ],
    },
    minRealm: { realm: 5, tier: 1 },
    next: "uy_van_vao_thanh", // chương 6 (#1465 giai đoạn 2 lát 3): chuỗi chính nối tiếp lên Uy Vân Kinh
    talk: {
      offer: [
        "Máu rỏ từ trong núi xuống, dọc đường về phía ải. Đường máu ấy dài, và có kẻ rưới nó cố ý.",
        "Hạ hai mươi Huyết Nguyệt Lang theo mùi máu, rồi tới Thiên Lang Vương đang chặn đường người đuổi con. Nó không phải thứ một người đối phó nổi: lập đội ba bốn người. Mang về mảnh áo nhặt từ xác.",
      ],
      progress: [
        "Thiên Lang Vương gồng rồi lao, lại đập đất vòng rộng. Chia nhau chịu đòn, đừng để một người đứng mũi. Mảnh áo rơi từ xác nó.",
      ],
      complete: [
        "Mảnh áo này cháy từ trong ra ngoài. Đường máu dẫn về cổng Liệt Dương Tông, chứ không phải Uy Vân Kinh.",
        "Cổng bắc vẫn mở. Lên Uy Vân Kinh mà hỏi xem ai sợ đường máu này.",
      ],
    },
  },

  // ---------- Chuỗi chính chương 6: Uy Vân Kinh (#1465 giai đoạn 2 lát 3; `docs/KICH_BAN_CHUONG_5_6.md` mục 4.2) ----------
  // Ba nhiệm vụ chính nối sau `lang_hoang_duong_mau`. Nhịp truyện: chân tướng một phần (huyết trận khắc xong trước thú triều ba tháng, ba nghìn người tế, không ai mặc áo Huyết Sát; người ghi sổ đóng dấu Phong chủ); kết bằng
  // cảnh CHỨNG KIẾN (Cố Tẫn nhớ ra mặt trời cháy), KHÔNG lưu lựa chọn (chưa có cơ chế `choice`). Bản 2 so với kịch bản: nhiệm vụ 6.2 / 6.3 nhận từ Trung kỳ (`{5,2}`) vì Huyết Mị chỉ an toàn solo từ Hậu kỳ và Huyết Sát
  // Chân Truyền chưa an toàn ở bậc nào (kịch bản cũ bắt hạ mười lăm con; thay bằng Luyện Huyết Đệ Tử canh sổ). Thưởng tu vi MỘT lần theo sàn 5 % thanh bậc nhận; cả chuỗi hai chương 588.000 / 6.000.480 = 9,8 % (trần 10 %).
  {
    id: "uy_van_vao_thanh",
    title: "Vào thành",
    giver: "do_uy_uy_van",
    desc: "Hỏi Đàm bà về đèn đỏ, hạ 25 Huyết Ảnh ngoài trận và mang về 6 Mảnh sổ huyết trận cho Đô úy Lỗ Trọng.",
    steps: [
      { kind: "talk", npcId: "dam_ba" },
      { kind: "kill", monster: "huyet_anh", count: 25 },
      { kind: "collect", itemId: "manh_so_tran", count: 6 },
    ],
    rewards: { exp: 100000, items: [{ itemId: "thuong_hoi_huyet_dan", qty: 3 }] },
    minRealm: { realm: 5, tier: 1 },
    next: "uy_van_so_tran",
    talk: {
      offer: [
        "Kinh đô này bình yên là nhờ huyết trận. Ngươi vào được, ra được, không ai đụng tới. Đừng hỏi trận được dựng bằng gì, ai cũng biết ơn nó.",
        "Muốn ở lại thì làm quen đường: hỏi Đàm bà bán đèn ở cổng, rồi hạ hai mươi lăm Huyết Ảnh ngoài trận và nhặt sáu mảnh sổ chúng rơi.",
      ],
      progress: [
        "Huyết Ảnh phóng đạn từ xa, đừng đứng thẳng đường đạn. Mảnh sổ rơi từ bóng nó, hạ chưa đủ nhiều thì chưa đủ sáu mảnh.",
      ],
      complete: [
        "Sáu mảnh sổ, đủ nét. Cầm lấy đan này. Sổ ta giữ làm bằng.",
        "Muốn đọc nó thì gom thêm sáu mảnh nữa, nhất là từ Huyết Mị, rồi mang cho Đạo cô Thanh Tố: bà ấy ghép được, ta thì không biết đọc.",
      ],
    },
  },
  {
    id: "uy_van_so_tran",
    title: "Sổ huyết trận",
    giver: "dao_co_do_tin",
    desc: "Gom thêm 6 Mảnh sổ huyết trận (nhất là từ Huyết Mị), nghe Cố Tẫn rồi hạ 15 Luyện Huyết Đệ Tử canh sổ.",
    steps: [
      { kind: "collect", itemId: "manh_so_tran", count: 6 },
      { kind: "talk", npcId: "co_tan" },
      { kind: "kill", monster: "luyen_huyet_de_tu", count: 15 },
    ],
    rewards: {
      exp: 115000,
      items: [
        { itemId: "thuong_hoi_linh_dan", qty: 3 },
        { itemId: "thuong_hoi_huyet_dan", qty: 2 },
      ],
    },
    minRealm: { realm: 5, tier: 2 },
    next: "uy_van_phong_chu",
    talk: {
      offer: [
        "Sổ trận bị xé trăm mảnh. Mảnh nào cũng dính một chữ. Ta ghép được, nhưng ta không dám ra bãi lấy.",
        "Gom thêm sáu mảnh, nhất là từ Huyết Mị bám mùi máu. Rồi sang Cố Tẫn bên đống lửa, hắn thấy nhiều hơn người ngoài tưởng, và hạ mười lăm Luyện Huyết Đệ Tử canh sổ.",
      ],
      progress: [
        "Huyết Mị nhổ đạn độc chậm nhưng công cao, đừng đánh khi khí huyết dưới nửa. Đệ tử huyết trì thì gồng rồi lao, đứng ngang mà né.",
      ],
      complete: [
        "Ghép đủ rồi. Trận khắc xong trước thú triều ba tháng, số máu tế ghi sẵn cho đúng ba nghìn người, và trong ba nghìn người ấy không có ai mặc áo Huyết Sát.",
        "Dấu cuối sổ là Phong chủ, mực đã đen như máu khô. Đô úy Lỗ Trọng sẽ cho ngươi vào điện.",
      ],
    },
  },
  {
    id: "uy_van_phong_chu",
    title: "Phong chủ",
    giver: "do_uy_uy_van",
    desc: "Gặp Phong chủ Tạ Hoài Chu, hạ Huyết Ma Hộ Pháp giữ điện (đội 3-4 người) rồi nghe Cố Tẫn.",
    steps: [
      { kind: "talk", npcId: "phong_chu" },
      { kind: "kill", monster: "huyet_ma_ho_phap", count: 1 },
      { kind: "talk", npcId: "co_tan" },
    ],
    rewards: {
      exp: 115000,
      items: [
        { itemId: "thuong_hoi_huyet_dan", qty: 4 },
        { itemId: "thuong_hoi_linh_dan", qty: 2 },
      ],
    },
    minRealm: { realm: 5, tier: 2 },
    next: "trieu_khu_cong_bac",
    talk: {
      offer: [
        "Điện huyết trận có Hộ Pháp giữ, Phong chủ ngồi sau nó. Ta là lính, chưa dám vào. Ngươi thì lập đội ba bốn người rồi hẵng đi.",
        "Gặp Phong chủ trước, nghe ông ta nói; rồi hạ Hộ Pháp; rồi quay lại với Cố Tẫn. Hắn đang chờ ai đó làm việc mà hắn không dám.",
      ],
      progress: [
        "Hộ Pháp ra chiêu báo trước dài, nhưng vòng sau nặng hơn vòng trước. Dưới sáu mươi phần máu có mưa máu, dưới ba mươi lăm có quỷ đói theo sau.",
      ],
      complete: [
        "Hộ Pháp ngã rồi. Phong chủ không chối, Cố Tẫn đã thấy mặt trời của hắn. Từ nay ngươi biết hơn nửa kinh đô.",
        "Kinh đô còn đường lên bắc: cổng bắc dẫn xuống bãi triều. Đó là chuyện của ngày khác, khi ngươi đủ Luyện Hư.",
      ],
    },
  },

  // ---------- Việc phụ ở Uy Vân Kinh (#1465 giai đoạn 2 lát 3; `docs/KICH_BAN_CHUONG_5_6.md` mục 4.3) ----------
  // Hai việc phụ Hóa Thần, KHÔNG thuộc chuỗi chính; chỉ giết quái (chưa có nguyên liệu Uy Vân riêng ngoài mảnh sổ cốt truyện). Thưởng tu vi theo sàn 2 % thanh bậc nhận (41.000 / 47.000).
  {
    id: "uv_dan_huyet_te",
    title: "Đàn huyết tế",
    giver: "dao_co_do_tin",
    desc: "Việc phụ (không bắt buộc): phá đàn tế nhỏ ngoài trận: hạ 15 Luyện Huyết Đệ Tử và 10 Huyết Ảnh.",
    steps: [
      { kind: "kill", monster: "luyen_huyet_de_tu", count: 15 },
      { kind: "kill", monster: "huyet_anh", count: 10 },
    ],
    rewards: { exp: 41000, items: [{ itemId: "thuong_hoi_huyet_dan", qty: 5 }] },
    minRealm: { realm: 5, tier: 1 },
    talk: {
      offer: [
        "Ngoài trận có một đàn tế cũ, đệ tử huyết trì vẫn lén tới nộp máu. Phá đi thì sổ bớt người đọc trộm.",
        "Hạ mười lăm Luyện Huyết Đệ Tử và mười bóng Huyết Ảnh canh quanh đàn. Việc không bắt buộc, nhưng ta trả công.",
      ],
      progress: ["Đệ tử gồng rồi lao, bóng đỏ phóng đạn từ xa. Đừng gom cả hai loại một lúc."],
      complete: ["Đàn tế vắng người rồi. Cầm lấy đan này, ta ghi công ngươi vào sổ khác."],
    },
  },
  {
    id: "uv_chuong_thu_hon",
    title: "Chuông thu hồn",
    giver: "dam_ba",
    desc: "Việc phụ (không bắt buộc): dẹp bãi mộ có chuông thu hồn: hạ 20 Ngạ Quỷ và 10 Cương Thi.",
    steps: [
      { kind: "kill", monster: "nga_quy", count: 20 },
      { kind: "kill", monster: "cuong_thi", count: 10 },
    ],
    rewards: { exp: 47000, items: [{ itemId: "thuong_hoi_linh_dan", qty: 5 }] },
    minRealm: { realm: 5, tier: 2 },
    talk: {
      offer: [
        "Bãi mộ phía tây có chuông thu hồn, đêm nào cũng rung. Người chết không yên, đèn ta thắp cũng không yên.",
        "Hạ hai mươi Ngạ Quỷ đang bám chuông và mười Cương Thi đứng gác. Dẹp xong thì chuông im, đèn ta cháy lại.",
      ],
      progress: [
        "Ngạ Quỷ đi đàn, đói thì cắn. Cương Thi da cứng như sắt, chậm nhưng đòn nặng, đừng để bị kẹp giữa.",
      ],
      complete: [
        "Chuông im rồi. Đèn ta thắp lại được. Cầm lấy đan này, coi như tiền nhang cho người dưới bãi.",
      ],
    },
  },

  // ---------- Chuỗi chính chương 7: Triều Khư (#1663 lát 7-C; `docs/KICH_BAN_CHUONG_7_8.md` mục 3.2) ----------
  // Ba nhiệm vụ chính nối sau `uy_van_phong_chu` (7.1 nối bằng `reachRealm` {6,0} như `lang_hoang_vong_quan`). Nhịp truyện: dã sử -> chân tướng một phần (triều rút ngắn dần tới "năm ba nghìn" ngày, phong ấn rạn ngay dưới
  // cánh cửa treo trên trời, Giao canh mộ rồng chứ không canh báu vật, Lão Đò thú nhận đã khoá cửa); cảnh THÚ NHẬN, KHÔNG lưu lựa chọn. Bản 2 so với kịch bản (căn cứ bảng an toàn solo ở `docs/CAN_BANG.md` mục "Luyện Hư sau nội dung"):
  // 7.2 nhận từ Trung kỳ ({6,1}: Hải U Linh chỉ an toàn solo từ Trung kỳ, nơi nhặt mảnh bia) và 7.3 từ Hậu kỳ ({6,2}); 7.3 bỏ bước nói chuyện cuối với Lão Đò (người giao nói lời thú nhận lúc trả). Thưởng tu vi MỘT lần theo sàn 5 %
  // thanh bậc nhận (7.1 theo sàn 5 % thanh {6,0}): 520.000 + 600.000 + 700.000 = 1.820.000 / 36.002.880 (5,06 %, trần 10 %).
  {
    id: "trieu_khu_cong_bac",
    title: "Xuống bến",
    giver: "do_uy_uy_van",
    desc: "Đạt Luyện Hư sơ kỳ rồi quay lại gặp Đô úy Lỗ Trọng: ông tiễn ngươi qua cổng bắc xuống bãi triều, nơi Lão Đò chở người qua bến.",
    steps: [{ kind: "reachRealm", realm: 6, tier: 0 }],
    rewards: { exp: 520000, items: [{ itemId: "thuong_hoi_huyet_dan", qty: 3 }] },
    minRealm: { realm: 5, tier: 2 },
    next: "trieu_khu_dem_trieu_rut",
    talk: {
      offer: [
        "Huyết trận giữ được người, giữ không được nước. Qua cổng bắc là bãi triều, ngươi cần Lão Đò chở qua. Đừng hỏi giá, ông ấy chỉ nhận một thứ.",
        "Phải là Luyện Hư mới đứng vững dưới đó. Ngươi đạt Luyện Hư sơ kỳ rồi quay lại, ta tiễn ngươi xuống bến.",
      ],
      progress: [
        "Chưa tới Luyện Hư sơ kỳ. Nước dưới bãi triều nặng hơn gió thảo nguyên, Hóa Thần chưa chống nổi.",
      ],
      complete: [
        "Luyện Hư rồi. Đi qua cổng bắc, tìm ông chài Lý Triều Sinh ở bến Vong Xuyên. Ông ấy biết đêm triều rút.",
        "Nhớ lời ta: dưới đó, đừng hỏi Lão Đò lấy gì để chở. Ông ấy sẽ nói khi ông ấy muốn.",
      ],
    },
  },
  {
    id: "trieu_khu_dem_trieu_rut",
    title: "Đêm triều rút",
    giver: "ong_chai_trieu_khu",
    desc: "Nghe Minh Độ về bia dưới đáy, hạ 20 Hải U Linh, gom 6 Mảnh bia vực sâu rồi đưa Quy Trầm đọc, mang kết quả về cho ông chài Lý Triều Sinh.",
    steps: [
      { kind: "talk", npcId: "minh_do" },
      { kind: "kill", monster: "hai_u_linh", count: 20 },
      { kind: "collect", itemId: "manh_bia_vuc_sau", count: 6 },
      { kind: "talk", npcId: "quy_tram" },
    ],
    rewards: {
      exp: 600000,
      items: [
        { itemId: "thuong_hoi_linh_dan", qty: 3 },
        { itemId: "thuong_hoi_huyet_dan", qty: 2 },
      ],
    },
    minRealm: { realm: 6, tier: 1 },
    next: "trieu_khu_mo_rong",
    talk: {
      offer: [
        "Triều rút đêm nay lại sớm hơn đêm trước. Ông nội ta đếm được ba ngày, cha ta hai ngày, ta chỉ còn đếm được một. Ngươi hỏi Minh Độ, sư biết con số.",
        "Rồi xuống bãi hạ hai mươi Hải U Linh, hồn nước giữ bia dưới đáy, nhặt sáu mảnh bia chúng rơi. Quy Trầm đọc được chữ trên bia.",
      ],
      progress: [
        "Hải U Linh bắn đạn hồn từ xa, công cao máu mỏng. Đừng đứng thẳng đường đạn, và đừng xuống bãi khi khí huyết dưới nửa.",
      ],
      complete: [
        "Chữ đếm ngày, mỗi lần một ngắn đi. Quy Trầm nói đúng: cửa đóng rồi, đáy mới rạn. Cầm lấy đan này.",
        "Muốn biết thêm thì tìm Lão Đò. Ông ấy chở người ở bến này lâu hơn bia ở dưới đáy.",
      ],
    },
  },
  {
    id: "trieu_khu_mo_rong",
    title: "Mộ rồng",
    giver: "lao_do",
    desc: "Nghe Minh Độ về mộ rồng, hạ Long Huyết Giao Vương và Giao Hoàng (đội 3-4 người) rồi về nghe Lão Đò nói nốt phần của ông.",
    steps: [
      { kind: "talk", npcId: "minh_do" },
      { kind: "kill", monster: "long_huyet_giao_vuong", count: 1 },
      { kind: "kill", monster: "giao_hoang", count: 1 },
    ],
    rewards: {
      exp: 700000,
      items: [
        { itemId: "thuong_hoi_huyet_dan", qty: 3 },
        { itemId: "thuong_hoi_linh_dan", qty: 3 },
      ],
    },
    minRealm: { realm: 6, tier: 2 },
    next: "u_hon_dien_vong_quan",
    talk: {
      offer: [
        "Giao canh mộ rồng chứ không canh báu vật. Dưới mộ là chỗ phong ấn rạn, và ta biết vì sao nó rạn. Ngươi nghe Minh Độ trước, rồi hạ hai con giữ mộ.",
        "Long Huyết Giao Vương rồi Giao Hoàng, đội ba bốn người mới đáng đi. Về đây ta nói nốt.",
      ],
      progress: [
        "Giao Hoàng có giáp, hạ giáp trước rồi mới đánh vào máu. Long Huyết Giao Vương biết hồi máu, cắt hồi bằng đòn đánh thường.",
      ],
      complete: [
        "Hai con giữ mộ ngã rồi. Cửa ấy ta khoá. Ta chở người đi suốt ba nghìn năm vì nợ một người đứng ở phía bên kia, và ta chưa trả được.",
        "Ngươi nghe rồi thì mang theo. Bắc là cát, là điện cổ, là Vọng Quan: ta còn một việc nhờ ngươi, tới đó tìm Quan úy Phương Hộ. Cầm lấy đan này.",
      ],
    },
  },

  // ---------- Việc phụ ở Bến Vong Xuyên (#1663 lát 7-C; `docs/KICH_BAN_CHUONG_7_8.md` mục 3.3) ----------
  // Ba việc phụ Luyện Hư, KHÔNG thuộc chuỗi chính. Chỉ giết quái và gom nguyên liệu bộ VI (nguyên liệu bị lấy đi lúc trả, người chơi có thể gom lại ở bãi). Thưởng tu vi theo sàn 2 % thanh bậc nhận (210.000 / 240.000 / 280.000;
  // tổng 730.000 / 36.002.880 = 2,03 % thanh Luyện Hư, trần việc phụ 4 % = 1.440.115). Bậc theo bảng an toàn solo: Hàn Giao Ấu / Nịch Hồn an toàn từ Sơ kỳ, Hàn Giao Hộ Vệ từ Trung kỳ.
  {
    id: "tk_giao_thuc_day",
    title: "Phường săn giao",
    giver: "ong_chai_trieu_khu",
    desc: "Việc phụ (không bắt buộc): phường chài kẹt giữa bãi: hạ 25 Hàn Giao Ấu và mang về 8 Gân Giao Hàn.",
    steps: [
      { kind: "kill", monster: "han_giao_au", count: 25 },
      { kind: "collect", itemId: "gan_giao_han", count: 8 },
    ],
    rewards: { exp: 210000, items: [{ itemId: "thuong_hoi_huyet_dan", qty: 5 }] },
    minRealm: { realm: 6, tier: 0 },
    talk: {
      offer: [
        "Phường săn giao đi kéo lưới giữa bãi, giờ bị đàn giao ấu quây lại. Ta không dám xuống. Hạ hai mươi lăm con cho phường ra được.",
        "Gân giao hàn dệt lưới tốt hơn gai. Mang về tám sợi, ta trả công thêm.",
      ],
      progress: ["Giao ấu lao thẳng, nhanh nhưng máu mỏng. Đừng để cả đàn vây một lúc."],
      complete: [
        "Phường chài ra được rồi. Gân này dệt lưới cả mùa. Cầm lấy đan, coi như phần của phường.",
      ],
    },
  },
  {
    id: "tk_duong_da",
    title: "Đường đá dưới triều",
    giver: "nguoi_giu_den_ben",
    desc: "Việc phụ (không bắt buộc): dọn lối đá lộ khi triều rút: hạ 25 Nịch Hồn và mang về 6 Xác Trầm Hồ.",
    steps: [
      { kind: "kill", monster: "nich_hon", count: 25 },
      { kind: "collect", itemId: "xac_tram_ho", count: 6 },
    ],
    rewards: { exp: 240000, items: [{ itemId: "thuong_hoi_linh_dan", qty: 5 }] },
    minRealm: { realm: 6, tier: 1 },
    talk: {
      offer: [
        "Triều rút thì lộ đường đá dưới nước, thuyền đi theo ánh đèn. Nịch Hồn bò lên đường đá, ta dọn một lần là chúng đòi lại một lần.",
        "Hạ hai mươi lăm Nịch Hồn, mang về sáu mảnh xác chúng rơi để ta đốt cho sạch đường.",
      ],
      progress: ["Nịch Hồn lao rất nhanh, máu thấp. Đứng cạnh vòng đèn thì chúng ngại tới gần."],
      complete: ["Đường đá sạch rồi. Xác này ta đốt ở đuôi đèn. Cầm lấy đan này."],
    },
  },
  {
    id: "tk_den_cuoi_ben",
    title: "Đèn cuối bến",
    giver: "nguoi_giu_den_ben",
    desc: "Việc phụ (không bắt buộc): lấy lân giao nấu dầu đèn: hạ 20 Hàn Giao Hộ Vệ và mang về 8 Lân Giao Long.",
    steps: [
      { kind: "kill", monster: "han_giao_ho_ve", count: 20 },
      { kind: "collect", itemId: "lan_giao_long", count: 8 },
    ],
    rewards: {
      exp: 280000,
      items: [
        { itemId: "thuong_hoi_huyet_dan", qty: 3 },
        { itemId: "thuong_hoi_linh_dan", qty: 3 },
      ],
    },
    minRealm: { realm: 6, tier: 2 },
    talk: {
      offer: [
        "Dầu đèn ta nấu từ lân giao. Lân giao cháy chậm, sáng xanh, sương mặn không dập được, mà lân gần hết rồi.",
        "Hạ hai mươi Hàn Giao Hộ Vệ canh bãi, mang về tám mảnh lân. Hộ vệ dày máu, chậm nhưng đừng để nó kẹp giữa.",
      ],
      progress: ["Hộ vệ da dày, đánh lâu. Tránh khi nó gồng, khoảng trống là lúc nó chậm nhất."],
      complete: [
        "Lân đủ rồi, đèn cháy tới mùa sau. Cầm lấy đan này, ngươi giữ cho bến sáng thêm một mùa.",
      ],
    },
  },

  // ---------- Chuỗi chính chương 8: U Hồn Điện (#1663 lát 8-C; `docs/KICH_BAN_CHUONG_7_8.md` mục 4.2) ----------
  // Ba nhiệm vụ chính nối sau `trieu_khu_mo_rong` (8.1 nối bằng `reachRealm` {7,0}). Nhịp truyện: CHÂN TƯỚNG thứ nhất (bia Hạt tộc "Hoàng không cướp cửa. Hoàng chặn cửa."; kẻ trộm mộ bị Hạt tộc truy vì lấy mảnh bia; Bằng Thất bị
  // hồn Yêu Hoàng nhập mà chưa hay: Yêu Hoàng chắn trước cửa nên bị chém và gánh tội); cảnh CHỨNG KIẾN, KHÔNG lưu lựa chọn. Bậc nhận theo bảng an toàn solo ở `docs/CAN_BANG.md` (Cửu Tiết Hạt an toàn từ Sơ kỳ). Thưởng tu vi MỘT lần theo sàn
  // 5 % thanh bậc nhận (8.1 theo sàn 5 % thanh {7,0}): 3.200.000 + 3.200.000 + 3.700.000 = 10.100.000 / 216.017.280 (4,68 %, trần 10 %).
  {
    id: "u_hon_dien_vong_quan",
    title: "Ải Vọng Quan",
    giver: "lao_do",
    desc: "Đạt Hợp Thể sơ kỳ rồi quay lại gặp Lão Đò: ông chở ngươi qua nốt đoạn cuối tới ải Vọng Quan, nơi cát nhớ nhiều hơn nước.",
    steps: [{ kind: "reachRealm", realm: 7, tier: 0 }],
    rewards: { exp: 3200000, items: [{ itemId: "thuong_hoi_huyet_dan", qty: 3 }] },
    minRealm: { realm: 6, tier: 2 },
    next: "u_hon_dien_bia",
    talk: {
      offer: [
        "Bên kia bãi là cát. Cát nhớ nhiều hơn nước. Thư ta đã gửi Phương Hộ từ trước, ngươi đừng hỏi trong thư viết gì. Biết rồi, ngươi sẽ không còn muốn đi nữa.",
        "Phải là Hợp Thể mới đứng được ở Vọng Quan. Ngươi đạt Hợp Thể sơ kỳ rồi quay lại, ta chở ngươi qua nốt đoạn cuối.",
      ],
      progress: ["Chưa tới Hợp Thể sơ kỳ. Cát nặng hơn nước, Luyện Hư chưa chống nổi."],
      complete: [
        "Hợp Thể rồi. Đi qua cổng bắc, tìm Quan úy Phương Hộ ở Vọng Quan. Thư của ta ông ấy đã biết, ngươi chỉ cần nói tên ta.",
        "Nhớ lời ta: ở đó người ta không nói dối, vì cát nghe được. Cầm lấy đan này.",
      ],
    },
  },
  {
    id: "u_hon_dien_bia",
    title: "Bia chắn cửa",
    giver: "quan_uy_vong_quan",
    desc: "Nghe kẻ trộm mộ Hồ Tam Chỉ, hạ 25 Cửu Tiết Hạt ngoài ải rồi nghe lão giữ bia Thạch Thủ đọc bia, báo lại cho Quan úy Phương Hộ.",
    steps: [
      { kind: "talk", npcId: "tho_mo_ho_tam_chi" },
      { kind: "kill", monster: "cuu_tiet_hat", count: 25 },
      { kind: "talk", npcId: "thu_bia_hat" },
    ],
    rewards: {
      exp: 3200000,
      items: [
        { itemId: "thuong_hoi_linh_dan", qty: 3 },
        { itemId: "thuong_hoi_huyet_dan", qty: 2 },
      ],
    },
    minRealm: { realm: 7, tier: 0 },
    next: "u_hon_dien_hoang_chan_cua",
    talk: {
      offer: [
        "Ải này giữ cho người sống khỏi vào, không giữ cho cái chết khỏi ra. Trong trạm có một kẻ đào mộ, Hạt tộc đang đòi hắn. Ta chưa quyết giao hay không.",
        "Hỏi hắn trước, rồi hạ hai mươi lăm Cửu Tiết Hạt đang chặn đường lên lăng, rồi hỏi lão giữ bia. Hai người ấy nói không giống nhau, nhưng ta cần nghe cả hai.",
      ],
      progress: [
        "Cửu Tiết Hạt đập đất vòng rộng, gồng kịp tránh nếu ngươi chịu chờ. Đừng lùi thẳng, né sang bên rồi vào đánh.",
      ],
      complete: [
        "Câu trên bia là 'Hoàng không cướp cửa. Hoàng chặn cửa.' Sử người chép gì thì mặc, ta ghi điều ngươi nghe được. Cầm lấy đan này.",
        "Chưa hết. Người ta chặn cửa là có thứ ở phía sau, và Hạt tộc đã giữ lăng ba nghìn năm. Lên lăng thì lập đội ba bốn người.",
      ],
    },
  },
  {
    id: "u_hon_dien_hoang_chan_cua",
    title: "Hoàng chặn cửa",
    giver: "quan_uy_vong_quan",
    desc: "Hạ Tử Sa Hạt Vương rồi Hạt Hoàng Thủ Lăng (đội 3-4 người), nhặt Mảnh bia chắn cửa trong lăng và mang cho Bằng Thất.",
    steps: [
      { kind: "kill", monster: "tu_sa_hat_vuong", count: 1 },
      { kind: "kill", monster: "hat_hoang_thu_lang", count: 1 },
      { kind: "collect", itemId: "manh_bia_chan_cua", count: 1 },
      { kind: "talk", npcId: "bang_that" },
    ],
    rewards: {
      exp: 3700000,
      items: [
        { itemId: "thuong_hoi_huyet_dan", qty: 3 },
        { itemId: "thuong_hoi_linh_dan", qty: 3 },
      ],
    },
    minRealm: { realm: 7, tier: 1 },
    next: "kiem_trach_cong_bac",
    talk: {
      offer: [
        "Lăng có hai kẻ giữ: Tử Sa Hạt Vương ở ngoài, Hạt Hoàng Thủ Lăng ở trong. Lập đội ba bốn người rồi hẵng đi, đừng liều một mình.",
        "Trong lăng có mảnh bia cuối. Nhặt nó, mang cho Bằng Thất. Hắn đang chờ ai đó làm việc mà hắn không dám.",
      ],
      progress: [
        "Hạt Hoàng có giáp cát che thân, hạ giáp trước rồi mới đánh vào máu. Tử Sa Hạt Vương ném độc từ xa, đừng đứng thẳng đường độc.",
      ],
      complete: [
        "Hai kẻ giữ lăng ngã rồi. Bằng Thất cầm mảnh bia, mắt đổi màu, và hắn nói điều hắn không nhớ mình nói: 'Ta không cướp. Ta chắn.'",
        "Ngươi đã nghe. Từ nay ngươi biết hơn nửa chuyện cửa trời. Chuyện còn lại nằm ở phía bắc: cổng bắc ải này đã mở, khi nào đạt Đại Thừa thì quay lại gặp ta.",
      ],
    },
  },

  // ---------- Chuỗi chính chương 9: Kiếm Trạch (#1703 lát 9-C; `docs/KICH_BAN_CHUONG_9_10.md` mục 3.2) ----------
  // Ba nhiệm vụ chính nối sau `u_hon_dien_hoang_chan_cua` (9.1 nối bằng `reachRealm` {8,0}). Nhịp truyện: CHÂN TƯỚNG thứ hai (tàn bia khắc năm cái tên, dòng cuối bị đục rồi khắc lại hai lần; "Thiên Môn không tự đóng,
  // năm tổ sư phong nó, vì Linh giới hút cạn linh khí Nhân giới và vì cửa đóng rồi thì không còn ai đứng trên họ"): cảnh CHỨNG KIẾN, KHÔNG lưu lựa chọn. Bậc nhận theo bảng an toàn solo (đo bằng `huntRate` / `dangerFraction`:
  // Âm Binh / Cổ Chiến Khôi Binh / Thiết Giáp Âm Binh an toàn từ Sơ kỳ, Kiếm Linh từ Trung kỳ, Cổ Chiến Khôi Lỗi từ Hậu kỳ, Âm Tướng không an toàn solo ở bậc nào nên KHÔNG là bước kill).
  // 5 % thanh bậc nhận (9.1 theo sàn 5 % thanh {8,0}): 18.700.000 + 21.500.000 + 24.700.000 = 64.900.000 / 1.296.103.680 (5,0 %, trần 10 %).
  {
    id: "kiem_trach_cong_bac",
    title: "Lên Kiếm Trạch",
    giver: "quan_uy_vong_quan",
    desc: "Đạt Đại Thừa sơ kỳ rồi quay lại gặp Quan úy Phương Hộ: ông tiễn ngươi ra cổng bắc, tới Tiểu Phong Quan ở Kiếm Trạch.",
    steps: [{ kind: "reachRealm", realm: 8, tier: 0 }],
    rewards: { exp: 18700000, items: [{ itemId: "thuong_hoi_huyet_dan", qty: 3 }] },
    minRealm: { realm: 7, tier: 2 },
    next: "kiem_trach_kiem_gay",
    talk: {
      offer: [
        "Hợp Thể rồi, lại thêm một bậc nữa. Ra cổng bắc là hết cát: đất xám, kiếm cắm như mưa, ta chưa thấy thanh nào còn mũi.",
        "Phải là Đại Thừa mới đứng được ở Tiểu Phong Quan. Ngươi đạt Đại Thừa sơ kỳ rồi quay lại, ta tiễn ngươi ra cổng bắc.",
      ],
      progress: ["Chưa tới Đại Thừa sơ kỳ. Đất xám không nể cảnh giới, Hợp Thể chưa chống nổi."],
      complete: [
        "Đại Thừa rồi. Ra cổng bắc, tìm Quan thủ Chu Kiếm ở Tiểu Phong Quan, nói tên ta là ông ấy hiểu.",
        "Nhớ lời ta: kiếm của liên quân rơi lên bờ, kiếm nào cũng gãy ở mũi. Đừng nhặt về mà không hỏi chủ. Cầm lấy đan này.",
      ],
    },
  },
  {
    id: "kiem_trach_kiem_gay",
    title: "Kiếm gãy mũi",
    giver: "quan_thu_tieu_phong",
    desc: "Nghe kiếm nô Mạc Quy, hạ 25 Kiếm Linh trong đầm, mang về 8 Tàn Kiếm Ý cho Quan thủ Chu Kiếm.",
    steps: [
      { kind: "talk", npcId: "kiem_nhan_gia" },
      { kind: "kill", monster: "kiem_linh", count: 25 },
      { kind: "collect", itemId: "tan_kiem_y", count: 8 },
    ],
    rewards: {
      exp: 21500000,
      items: [
        { itemId: "thuong_hoi_linh_dan", qty: 3 },
        { itemId: "thuong_hoi_huyet_dan", qty: 2 },
      ],
    },
    minRealm: { realm: 8, tier: 1 },
    next: "kiem_trach_tan_bia",
    talk: {
      offer: [
        "Kiếm của liên quân rơi lên bờ này, kiếm nào cũng gãy ở mũi. Trong trạm có lão nhặt kiếm tên Mạc Quy. Hỏi lão trước, rồi hạ hai mươi lăm Kiếm Linh đang rên trong đầm.",
        "Kiếm Linh rơi mảnh kiếm ý, mang tám mảnh về cho ta. Ta không ghép kiếm, ta cần biết kiếm nào còn muốn nằm xuống.",
      ],
      progress: [
        "Kiếm Linh bắn kiếm khí từ xa, đứng thẳng đường là trúng. Chạy xéo rồi áp sát, máu chúng mỏng.",
      ],
      complete: [
        "Kiếm này là của liên quân năm người, không ai nhận. Ta ghi sổ, thêm một thanh nữa. Cầm lấy đan này.",
        "Mũi kiếm gãy mà ngươi từng nghe nhắc ở xa khớp đúng một thanh ở đây. Ngươi hiểu ý ta chưa? Chưa thì nghe tiếp ở tàn bia.",
      ],
    },
  },
  {
    id: "kiem_trach_tan_bia",
    title: "Tàn bia Đoạn Thiên",
    giver: "quan_thu_tieu_phong",
    desc: "Nghe sa di Vô Ngôn, hạ Vạn Kiếm Oán Hồn rồi Ngũ Tổ Tàn Trận (đội 3-4 người), nhặt Mảnh tàn bia Đoạn Thiên và để Vô Ngôn đọc.",
    steps: [
      { kind: "talk", npcId: "sa_di_giu_bia" },
      { kind: "kill", monster: "van_kiem_oan_hon", count: 1 },
      { kind: "collect", itemId: "manh_tan_bia_kiem_trach", count: 1 },
      { kind: "kill", monster: "ngu_to_tan_tran", count: 1 },
      { kind: "talk", npcId: "sa_di_giu_bia" },
    ],
    rewards: {
      exp: 24700000,
      items: [
        { itemId: "thuong_hoi_huyet_dan", qty: 3 },
        { itemId: "thuong_hoi_linh_dan", qty: 3 },
      ],
    },
    minRealm: { realm: 8, tier: 2 },
    next: "thien_mon_ha_cong_bac",
    talk: {
      offer: [
        "Tàn bia dựng cạnh trận nhãn Ngũ Tổ, trong đất xám sâu nhất. Sa di Vô Ngôn trong trạm quét sân bên bia vỡ, hỏi chú ấy trước.",
        "Rồi hạ Vạn Kiếm Oán Hồn lấy mảnh bia, rồi hạ Ngũ Tổ Tàn Trận ở trận nhãn. Hai kẻ ấy không phải việc của một người: lập đội ba bốn người.",
      ],
      progress: [
        "Ngũ Tổ Tàn Trận có năm pho tượng cử động cùng một nhịp. Đừng đứng giữa vầng trận khi chúng giơ tay, và đợi giáp tổ tan rồi hẵng đánh vào máu.",
      ],
      complete: [
        "Ghép mảnh bia lại ngươi đã đọc được: Thiên Môn không tự đóng. Năm người khoá nó. Họ không khoá vì ác, họ khoá vì sợ hết chỗ đứng.",
        "Biết rồi thì mang theo, đừng kể cho kẻ nào cần ngươi tin điều ngược lại. Cầm lấy đan này. Chuyện còn lại nằm ở phía bắc: khi nào đạt Độ Kiếp thì quay lại gặp ta.",
      ],
    },
  },

  // ---------- Việc phụ ở Vọng Quan (#1663 lát 8-C; `docs/KICH_BAN_CHUONG_7_8.md` mục 4.3) ----------
  // Ba việc phụ Hợp Thể, KHÔNG thuộc chuỗi chính. Bậc theo bảng an toàn solo: Sa Hạt / Cửu Tiết Hạt từ Sơ kỳ, Huyết Vĩ Hạt từ Hậu kỳ; Thiên Độc Hạt không an toàn solo ở bậc nào nên KHÔNG làm bước kill (bản 2 so với kịch bản).
  // Nguyên liệu bị lấy đi lúc trả. Thưởng tu vi theo sàn 2 % thanh bậc nhận (1.250.000 / 1.450.000 / 1.650.000; tổng 4.350.000 / 216.017.280 = 2,01 % thanh Hợp Thể, trần việc phụ 4 %).
  {
    id: "hc_lai_buon_can_nuoc",
    title: "Lái buôn cạn nước",
    giver: "lai_buon_vong_quan",
    desc: "Việc phụ (không bắt buộc): đổi nước cho đoàn lái buôn lạc đường: hạ 25 Sa Hạt và mang về 10 Nang Độc Hạt.",
    steps: [
      { kind: "kill", monster: "sa_hat", count: 25 },
      { kind: "collect", itemId: "nang_doc_hat", count: 10 },
    ],
    rewards: { exp: 1250000, items: [{ itemId: "thuong_hoi_huyet_dan", qty: 5 }] },
    minRealm: { realm: 7, tier: 0 },
    talk: {
      offer: [
        "Đoàn ta lạc, nước còn một bầu. Sa Hạt bò quanh trại, ta không dám ra giếng. Hạ hai mươi lăm con cho đoàn ra được.",
        "Nang độc dưới bụng chúng thợ độc trả giá cao. Mang về mười túi, ta đổi nước và trả công thêm.",
      ],
      progress: ["Sa Hạt gồng rồi lao thẳng, nhưng máu không dày. Đứng ngang đường lao mà né."],
      complete: [
        "Đoàn ra được rồi. Nang độc này đủ đổi nước cả chuyến. Cầm lấy đan, coi như phần của đoàn.",
      ],
    },
  },
  {
    id: "hc_gieng_co",
    title: "Giếng cổ giữa cát",
    giver: "thu_bia_hat",
    desc: "Việc phụ (không bắt buộc): dọn đàn Cửu Tiết Hạt quanh giếng cổ: hạ 20 Cửu Tiết Hạt và mang về 6 Gai Độc Hạt Vương.",
    steps: [
      { kind: "kill", monster: "cuu_tiet_hat", count: 20 },
      { kind: "collect", itemId: "gai_doc_hat_vuong", count: 6 },
    ],
    rewards: { exp: 1450000, items: [{ itemId: "thuong_hoi_linh_dan", qty: 5 }] },
    minRealm: { realm: 7, tier: 1 },
    talk: {
      offer: [
        "Giếng cổ giữa cát còn nước, nhưng Cửu Tiết Hạt giữ nó từ lâu. Hạt tộc không khóc, nhưng cũng không cho ai lấy nước của bia.",
        "Hạ hai mươi con quanh giếng, mang về sáu gai độc. Ta cắm gai quanh miệng giếng cho cát khỏi lấp.",
      ],
      progress: [
        "Cửu Tiết Hạt da dày, đánh lâu. Nó đập đất thì cứ lùi ra, đừng đứng trong vòng đập.",
      ],
      complete: [
        "Giếng thoáng rồi. Gai này cắm quanh miệng giếng, cát không lấp được. Cầm lấy đan này.",
      ],
    },
  },
  {
    id: "hc_mo_than_giu_nuoc",
    title: "Mộ thần giữ nước",
    giver: "tho_mo_ho_tam_chi",
    desc: "Việc phụ (không bắt buộc): mở đường lui cho kẻ trộm mộ: hạ 20 Huyết Vĩ Hạt và mang về 10 Nang Độc Hạt.",
    steps: [
      { kind: "kill", monster: "huyet_vi_hat", count: 20 },
      { kind: "collect", itemId: "nang_doc_hat", count: 10 },
    ],
    rewards: {
      exp: 1650000,
      items: [
        { itemId: "thuong_hoi_huyet_dan", qty: 3 },
        { itemId: "thuong_hoi_linh_dan", qty: 3 },
      ],
    },
    minRealm: { realm: 7, tier: 2 },
    talk: {
      offer: [
        "Mộ thần giữ nước nằm sau cồn cát phía đông, Huyết Vĩ Hạt canh dày. Ta muốn lấy đường lui qua đó trước khi Hạt tộc tìm ra ta.",
        "Hạ hai mươi Huyết Vĩ Hạt, mang về mười túi nang độc cho ta tẩm áo. Việc không bắt buộc, nhưng ta trả công.",
      ],
      progress: ["Huyết Vĩ Hạt gồng rồi lao, đòn nặng. Đừng đánh khi khí huyết dưới nửa."],
      complete: [
        "Đường lui có rồi. Nang này tẩm áo, Hạt không đuổi nữa. Cầm lấy đan này, ngươi đã giúp ta một việc lớn.",
      ],
    },
  },

  // ---------- Chuỗi chính chương 10: Thiên Môn Hạ (#1703 lát 10-C; `docs/KICH_BAN_CHUONG_9_10.md` mục 4.2) ----------
  // Ba nhiệm vụ chính nối sau `kiem_trach_tan_bia` (10.1 nối bằng `reachRealm` {9,0}). Nhịp truyện: Tầm Thiên Hội ra mặt (cửa mở thì hồn được lên trên và linh khí chảy theo), hồn không chịu tan, rồi Lão Đò xưng tên Thích Không
  // và thú nhận trọn ("cánh cửa ấy do chính tay ta khoá"); kết bằng LỰA CHỌN CUỐI (lát 10-E, chưa làm: nhiệm vụ 10.3 KHÔNG có `next`). Bậc nhận theo bảng an toàn solo đo bằng `huntRate` / `dangerFraction` (`docs/CAN_BANG.md` mục
  // "Độ Kiếp sau nội dung"): Tàn Ảnh Âm Binh / Tàn Ảnh Giao / Xích Ảnh Thủ an toàn từ Sơ kỳ, Tàn Ảnh Lang / Hào Quang Linh từ Trung kỳ, Tàn Ảnh Hạt không an toàn solo ở bậc nào nên KHÔNG là bước kill.
  // 5 % thanh bậc nhận (10.1 theo sàn 5 % thanh {9,0} = 111.974.400): 112.000.000 + 128.800.000 + 148.100.000 = 388.900.000 / 7.776.622.080 (5,0 %, trần 10 %).
  {
    id: "thien_mon_ha_cong_bac",
    title: "Xuống Bến Cuối",
    giver: "quan_thu_tieu_phong",
    desc: "Đạt Độ Kiếp sơ kỳ rồi quay lại gặp Quan thủ Chu Kiếm: ông tiễn ngươi tới cổng bắc, xuống Bến Cuối dưới chân cửa trời.",
    steps: [{ kind: "reachRealm", realm: 9, tier: 0 }],
    rewards: { exp: 112000000, items: [{ itemId: "thuong_hoi_huyet_dan", qty: 3 }] },
    minRealm: { realm: 8, tier: 2 },
    next: "thien_mon_ha_tam_thien_hoi",
    talk: {
      offer: [
        "Tàn bia ngươi đã đọc, năm cái tên ngươi đã biết. Phía bắc còn một đoạn nữa: hết đất xám là băng trắng, hết băng là dây xích. Đoạn ấy tên Bến Cuối.",
        "Phải là Độ Kiếp mới xuống được. Ngươi đạt Độ Kiếp sơ kỳ rồi quay lại, ta tiễn ngươi tới cổng bắc.",
      ],
      progress: [
        "Chưa tới Độ Kiếp sơ kỳ. Dưới đó không còn kiếm gãy nữa, chỉ còn bóng, mà bóng thì không nể cảnh giới.",
      ],
      complete: [
        "Độ Kiếp rồi. Ra cổng bắc, xuống Bến Cuối, tìm nữ tu Ninh Tam Sinh dưới gốc hòe: nàng đứng đó từ trước khi bến có tên.",
        "Hết đường chiến trường, chỉ còn đường lên. Ta chỉ tiễn được tới đây thôi. Cầm lấy đan này.",
      ],
    },
  },
  {
    id: "thien_mon_ha_tam_thien_hoi",
    title: "Tầm Thiên Hội ra mặt",
    giver: "ninh_tam_sinh",
    desc: "Nghe Phong chủ của Tầm Thiên Hội, hạ Hổ Hoàng Tàn Hồn (đội 3-4 người), mang 4 Mảnh xích phong ấn về cho Ninh Tam Sinh.",
    steps: [
      { kind: "talk", npcId: "phong_chu_tam_thien" },
      { kind: "kill", monster: "ho_hoang_tan_hon", count: 1 },
      { kind: "collect", itemId: "manh_xich_phong_an", count: 4 },
      { kind: "talk", npcId: "ninh_tam_sinh" },
    ],
    rewards: {
      exp: 128800000,
      items: [
        { itemId: "thuong_hoi_linh_dan", qty: 3 },
        { itemId: "thuong_hoi_huyet_dan", qty: 2 },
      ],
    },
    minRealm: { realm: 9, tier: 1 },
    next: "thien_mon_ha_chan_tuong",
    talk: {
      offer: [
        "Ngươi tới đúng lúc: Tầm Thiên Hội đang ngồi trên bậc đá kia. Nghe Phong chủ nói trước, rồi hẵng hạ Hổ Hoàng Tàn Hồn giữ mảnh xích. Ta không bảo ngươi tin ai.",
        "Hổ Hoàng không phải việc của một người: lập đội ba bốn người. Mang bốn Mảnh xích phong ấn về đây, ta xem lại dây xích có đúng như ta nhớ không.",
      ],
      progress: [
        "Hổ Hoàng Tàn Hồn có vũng lửa ma và hồi máu lúc nửa chừng: dồn sát thương cắt nó khi vận công, đừng để nó hồi.",
      ],
      complete: [
        "Nhớ. Nhớ hết. Ngươi và ta đều là hồn không chịu tan. Đi đi, rồi sẽ còn gặp lại.",
        "Dây xích còn chắc, cửa còn đóng. Ngươi đã nghe Phong chủ, đã thấy xích; điều còn lại nằm dưới chân cửa. Cầm lấy đan này.",
      ],
    },
  },
  {
    id: "thien_mon_ha_chan_tuong",
    title: "Dưới chân cửa",
    giver: "lao_do_ben_cuoi",
    desc: "Hạ Tàn Bằng Lão Tổ rồi Tàn hồn Yêu Hoàng dưới chân cửa trời (đội 3-4 người), quay lại nghe Lão Đò.",
    steps: [
      { kind: "kill", monster: "tan_bang_lao_to", count: 1 },
      { kind: "kill", monster: "tan_hon_yeu_hoang", count: 1 },
      { kind: "talk", npcId: "lao_do_ben_cuoi" },
    ],
    rewards: {
      exp: 148100000,
      items: [
        { itemId: "thuong_hoi_huyet_dan", qty: 3 },
        { itemId: "thuong_hoi_linh_dan", qty: 3 },
      ],
    },
    minRealm: { realm: 9, tier: 2 },
    talk: {
      offer: [
        "Dưới chân cửa trời có hai kẻ đứng chắn từ ngày Đoạn Thiên: Tàn Bằng Lão Tổ cánh gãy chưa liền, và tàn hồn của kẻ bị chém. Lập đội ba bốn người, như ngày xưa.",
        "Hạ Tàn Bằng Lão Tổ rồi tới Tàn hồn Yêu Hoàng. Xong thì quay lại: ta nợ ngươi phần cuối của câu chuyện.",
      ],
      progress: [
        "Tàn hồn Yêu Hoàng đổi chiêu theo thanh máu và hồi máu lúc cuối: đủ đội, dồn sát thương cắt chiêu hồi, đừng đứng giữa vòng áp đỉnh.",
      ],
      complete: [
        "Bần tăng là Thích Không. Cánh cửa ấy do chính tay ta khoá, hồn các ngươi quay vòng là vì ta. Chở các ngươi qua sông là món nợ ta trả.",
        "Giờ ngươi đứng ở đây thì ngươi chọn: phong tiếp, mở ra, hay đứng nhìn kẻ khác chọn. Ta không cản. Cầm lấy đan này.",
      ],
    },
  },

  // ---------- Việc phụ ở Tiểu Phong Quan (#1703 lát 9-C; `docs/KICH_BAN_CHUONG_9_10.md` mục 3.3) ----------
  // Ba việc phụ Đại Thừa, KHÔNG thuộc chuỗi chính. Bậc theo bảng an toàn solo: Âm Binh từ Sơ kỳ, Kiếm Linh từ Trung kỳ, Cổ Chiến Khôi Binh an toàn từ Sơ kỳ nhưng đặt Hậu kỳ cho đủ ba bậc. Nguyên liệu bị lấy đi lúc trả.
  // Thưởng tu vi theo sàn 2 % thanh bậc nhận (7.500.000 / 8.600.000 / 9.900.000; tổng 26.000.000 / 1.296.103.680 = 2,0 % thanh Đại Thừa, trần việc phụ 4 %).
  {
    id: "kt_kiem_lanh_giua_dam",
    title: "Kiếm lành giữa đầm",
    giver: "kiem_nhan_gia",
    desc: "Việc phụ (không bắt buộc): gom kiếm gãy cho Mạc Quy: hạ 20 Kiếm Linh và mang về 6 Tàn Kiếm Ý.",
    steps: [
      { kind: "kill", monster: "kiem_linh", count: 20 },
      { kind: "collect", itemId: "tan_kiem_y", count: 6 },
    ],
    rewards: { exp: 8600000, items: [{ itemId: "thuong_hoi_linh_dan", qty: 5 }] },
    minRealm: { realm: 8, tier: 1 },
    talk: {
      offer: [
        "Ta nhặt kiếm gãy ba mươi năm, chưa ghép được thanh nào. Kiếm Linh trong đầm giữ mảnh kiếm ý cuối. Hạ hai mươi con cho ta đi được tới giữa đầm.",
        "Mang về sáu mảnh kiếm ý, ta ghép lại. Việc không bắt buộc, nhưng ta trả công.",
      ],
      progress: [
        "Kiếm Linh bắn kiếm khí từ xa, máu mỏng. Áp sát nhanh thì chúng không kịp bắn lần hai.",
      ],
      complete: [
        "Sáu mảnh đủ cho một thanh. Gãy mũi, nhưng nằm yên. Cầm lấy đan này, coi như phần của kiếm.",
      ],
    },
  },
  {
    id: "kt_linh_tuan_khong_nghi",
    title: "Lính tuần không nghỉ",
    giver: "doi_truong_tuan_tieu_phong",
    desc: "Việc phụ (không bắt buộc): dọn đội tuần đêm chặn ải: hạ 40 Âm Binh và mang về 6 Âm Binh Lệnh.",
    steps: [
      { kind: "kill", monster: "am_binh", count: 40 },
      { kind: "collect", itemId: "am_binh_lenh", count: 6 },
    ],
    rewards: { exp: 7500000, items: [{ itemId: "thuong_hoi_huyet_dan", qty: 5 }] },
    minRealm: { realm: 8, tier: 0 },
    talk: {
      offer: [
        "Âm Binh tuần đêm chặn đường ải, đi thành hàng mà không có bóng. Hạ bốn mươi con cho đội ta ra tuần được.",
        "Mỗi con mang một tấm lệnh bài; mang về sáu tấm, ta ghi sổ trả công. Việc không bắt buộc.",
      ],
      progress: ["Âm Binh lao thẳng, nhanh, máu thấp. Đứng ngang đường lao mà né, rồi chém."],
      complete: ["Sáu tấm lệnh đủ cho sổ tuần. Đội ta ra được rồi. Cầm lấy đan này."],
    },
  },
  {
    id: "kt_quan_dem_thieu",
    title: "Quân đếm thiếu một con",
    giver: "doi_truong_tuan_tieu_phong",
    desc: "Việc phụ (không bắt buộc): hạ 20 Cổ Chiến Khôi Binh và mang về 8 Cổ Khôi Tàn Giáp cho đội trưởng báo quân số.",
    steps: [
      { kind: "kill", monster: "co_chien_khoi_binh", count: 20 },
      { kind: "collect", itemId: "co_khoi_tan_giap", count: 8 },
    ],
    rewards: { exp: 9900000, items: [{ itemId: "thuong_hoi_huyet_dan", qty: 5 }] },
    minRealm: { realm: 8, tier: 2 },
    talk: {
      offer: [
        "Ta đếm quân mỗi sáng. Cổ Chiến Khôi Binh bước đều qua bao đời không lệch nhịp, nhưng sáng nay thiếu một con. Hạ hai mươi con ngoài ải cho ta xem con nào chưa về.",
        "Mang về tám mảnh tàn giáp, ta đối số hiệu khắc trên giáp. Việc không bắt buộc, nhưng ta trả công.",
      ],
      progress: ["Khôi Binh gồng rồi lao. Đứng ngoài tầm đẩy, vào đánh khi chúng vừa lao hụt."],
      complete: [
        "Số hiệu khớp đủ, trừ một con: con thiếu ấy vẫn đang đi tuần, chưa ai báo cho nó dừng. Cầm lấy đan này.",
      ],
    },
  },

  // ---------- Việc phụ ở Bến Cuối (#1703 lát 10-C; `docs/KICH_BAN_CHUONG_9_10.md` mục 4.3) ----------
  // Ba việc phụ Độ Kiếp, KHÔNG thuộc chuỗi chính. Bậc theo bảng an toàn solo: Tàn Ảnh Giao an toàn từ Sơ kỳ, Tàn Ảnh Lang từ Trung kỳ, Hào Quang Linh từ Trung kỳ nhưng đặt Hậu kỳ cho đủ ba bậc. Nguyên liệu bị lấy đi lúc trả.
  // Thưởng tu vi theo sàn 2 % thanh bậc nhận (44.800.000 / 51.600.000 / 59.300.000; tổng 155.700.000 / 7.776.622.080 thanh ba bậc, trần việc phụ 4 %).
  {
    id: "tmh_dem_nam_tren_dai",
    title: "Đếm năm trên đài",
    giver: "nguoi_dem_nam",
    desc: "Việc phụ (không bắt buộc): hạ 25 Tàn Ảnh Giao dưới bậc thang và mang về 4 Mảnh xích phong ấn cho Người đếm năm.",
    steps: [
      { kind: "kill", monster: "tan_anh_giao", count: 25 },
      { kind: "collect", itemId: "manh_xich_phong_an", count: 4 },
    ],
    rewards: { exp: 44800000, items: [{ itemId: "thuong_hoi_huyet_dan", qty: 5 }] },
    minRealm: { realm: 9, tier: 0 },
    talk: {
      offer: [
        "Tàn Ảnh Giao trườn lên đài làm rối vạch đếm của ta. Hạ hai mươi lăm con, giữ chân đài cho ta.",
        "Rồi mang về bốn Mảnh xích phong ấn, ta đối vạch trên xích với vạch của ta. Việc không bắt buộc, nhưng ta trả công.",
      ],
      progress: ["Tàn Ảnh Giao gồng rồi lao thẳng. Đứng ngang đường lao mà né, rồi chém."],
      complete: ["Vạch khớp, sai một năm thôi, may cho ta. Cầm lấy đan này, coi như công đếm."],
    },
  },
  {
    id: "tmh_khach_ao_xam",
    title: "Khách áo xám",
    giver: "nguoi_dem_nam",
    desc: "Việc phụ (không bắt buộc): hạ 25 Tàn Ảnh Lang và tìm 3 Lá khô vẽ hình cánh cửa cho Người đếm năm.",
    steps: [
      { kind: "kill", monster: "tan_anh_lang", count: 25 },
      { kind: "collect", itemId: "la_kho_hinh_cua", count: 3 },
    ],
    rewards: { exp: 51600000, items: [{ itemId: "thuong_hoi_linh_dan", qty: 5 }] },
    minRealm: { realm: 9, tier: 1 },
    talk: {
      offer: [
        "Có kẻ áo xám hay ngồi ở bậc thấp, hỏi ta mơ thấy mình từng sống một đời khác là điềm gì. Hắn để lại lá khô vẽ hình cánh cửa, bầy Tàn Ảnh Lang tha đi hết.",
        "Hạ hai mươi lăm con, tìm về ba chiếc lá cho ta. Việc không bắt buộc, nhưng ta trả công.",
      ],
      progress: ["Tàn Ảnh Lang đứng xa bắn đạn. Chạy xéo rồi áp sát, máu chúng mỏng."],
      complete: [
        "Ba chiếc lá cùng vẽ một cánh cửa, nét mực chưa khô dù lá đã héo. Hắn chẳng phải điềm gì cả, hắn là kẻ nhớ. Cầm lấy đan này.",
      ],
    },
  },
  {
    id: "tmh_ngon_den_hao_quang",
    title: "Ngọn đèn dưới hào quang",
    giver: "ninh_tam_sinh",
    desc: "Việc phụ (không bắt buộc): hạ 15 Hào Quang Linh và mang về 6 Mảnh Hào Quang để Ninh Tam Sinh thắp đèn.",
    steps: [
      { kind: "kill", monster: "hao_quang_linh", count: 15 },
      { kind: "collect", itemId: "manh_hao_quang", count: 6 },
    ],
    rewards: { exp: 59300000, items: [{ itemId: "thuong_hoi_huyet_dan", qty: 5 }] },
    minRealm: { realm: 9, tier: 2 },
    talk: {
      offer: [
        "Dưới hào quang không có ngọn đèn nào. Ta muốn thắp một ngọn để người ta đợi tìm được lối. Hạ mười lăm linh thể sáng quanh cửa, lấy mảnh sáng của chúng.",
        "Mang về sáu Mảnh Hào Quang, ta thắp. Việc không bắt buộc, nhưng ta trả công.",
      ],
      progress: ["Linh thể bắn đạn sáng chậm, báo trước dài: thấy sáng lên thì bước ngang là né."],
      complete: [
        "Đèn sáng rồi, nhỏ thôi, nhưng đứng cách ba trượng vẫn thấy. Nếu người ấy còn ở đâu đó dưới hào quang thì sẽ thấy. Cầm lấy đan này.",
      ],
    },
  },

  // ---------- Việc phụ ở Hàn Vân Trạm (M7.9, #725): gắn kinh quyển Nguyên Anh đợt 2 (rarity 2) ----------
  // Ba việc phụ không lặp, không thuộc chuỗi chính; mỗi việc một tầng cảnh giới (0/1/2) và một NPC Hàn Vân khác nhau.
  {
    id: "lap_uy_bang_nguyen",
    title: "Lập uy băng nguyên",
    giver: "tram_truong_han",
    desc: "Việc phụ (không bắt buộc): hạ 15 Hàn Lang và mang về 8 Hàn Lang mao để mở đường cho đoàn buôn.",
    steps: [
      { kind: "kill", monster: "han_lang", count: 15 },
      { kind: "collect", itemId: "han_lang_mao", count: 8 },
    ],
    rewards: {
      exp: 5800,
      items: [
        { itemId: "thuong_hoi_huyet_dan", qty: 3 },
        { itemId: "kinh_han_quang_tien", qty: 1 },
      ],
    },
    minRealm: { realm: 4, tier: 0 },
    talk: {
      offer: [
        "Lập uy băng nguyên: bầy Hàn Lang gần trạm ngày một đông, chặn cả đoàn buôn lên xuống. Ngươi đã là Nguyên Anh, ra tay dọn chúng giúp trạm.",
        "Hạ mười lăm con, gom tám nhúm Hàn Lang mao mang về. Đứng gần mà nhặt, đừng để cả bầy vây.",
      ],
      progress: [
        "Hàn Lang gồng một nhịp rồi lao. Thấy đất sáng lên thì bước ngang, né rồi mới đánh.",
      ],
      complete: [
        "Lông lạnh buốt, đúng là Hàn Lang. Từ hôm nay đoàn buôn thông đường.",
        "Ta có quyển Hàn Quang Tiễn Quyết hiếm: kiếm tu rút tiễn từ hàn khí, bắn từ xa. Cầm lấy, mở Túi đồ rồi bấm Học.",
      ],
    },
  },
  {
    id: "ren_trao_bach_kim",
    title: "Rèn trảo bạch kim",
    giver: "tho_ren_han",
    desc: "Việc phụ (không bắt buộc): hạ 10 Cốt Tượng và mang về 8 Tượng cốt cho lò rèn Hàn Vân.",
    steps: [
      { kind: "kill", monster: "cot_tuong", count: 10 },
      { kind: "collect", itemId: "tuong_cot", count: 8 },
    ],
    rewards: {
      exp: 6900,
      items: [
        { itemId: "thuong_hoi_linh_dan", qty: 3 },
        { itemId: "kinh_bach_kim_trao", qty: 1 },
      ],
    },
    minRealm: { realm: 4, tier: 1 },
    talk: {
      offer: [
        "Cốt Tượng là nguyên liệu rèn tốt nhất băng nguyên, nhưng máu dày, hạ một con mất kiên nhẫn. Ngươi đạt Nguyên Anh trung kỳ rồi, vào sâu mà làm.",
        "Hạ mười con, gom tám khúc Tượng cốt mang tới đây, ta rèn cho ngươi thứ ra hồn.",
      ],
      progress: ["Cốt Tượng chậm mà dai. Đánh đều tay, đừng đứng giữa khi Phong Nha đang bắn đạn."],
      complete: [
        "Xương voi cổ, nặng tay. Lò ta đủ lửa rèn cả bộ rồi.",
        "Làm việc cẩn thận, ta thưởng quyển Bạch Kim Trảo: dồn kim khí thành vuốt, chộp trúng là hở máu không liền. Đọc ở Túi đồ để học.",
      ],
    },
  },
  {
    id: "luet_gio_han_van",
    title: "Lướt gió Hàn Vân",
    giver: "lai_buon_han",
    desc: "Việc phụ (không bắt buộc): hạ 10 Độc Tước và mang về 6 Độc tước nang cho lái buôn Hàn Vân.",
    steps: [
      { kind: "kill", monster: "doc_tuoc", count: 10 },
      { kind: "collect", itemId: "doc_tuoc_nang", count: 6 },
    ],
    rewards: {
      exp: 8000,
      items: [
        { itemId: "thuong_hoi_huyet_dan", qty: 4 },
        { itemId: "kinh_van_hanh_bo", qty: 1 },
      ],
    },
    minRealm: { realm: 4, tier: 2 },
    talk: {
      offer: [
        "Lướt gió Hàn Vân: Độc Tước vùng sâu bắn đạn độc, nhưng túi nang của chúng ta cần để buôn. Ngươi tới Nguyên Anh hậu kỳ, vào đó an toàn.",
        "Hạ mười Độc Tước, gom sáu túi Độc tước nang. Giao cho ta, ta thưởng ngươi một món.",
      ],
      progress: [
        "Độc Tước đạn tím, trúng rồi máu chảy mãi. Né ngang, uống Thượng Hồi Huyết Đan trước khi nhận đòn.",
      ],
      complete: [
        "Nang còn nguyên, không vỡ. Hàng hoá đến nơi an toàn, ta mừng.",
        "Ta có quyển Vân Hành Bộ hiếm, bộ pháp phong hệ lướt nhanh như gió. Đọc ở Túi đồ để học, truy sát hay rút lui đều tiện.",
      ],
    },
  },
  // Việc phụ sứ giả Huyền Vũ Môn (Úy Trì Hàn, mục 83 #2036): điểm đến tông môn nguồn ở Hàn Vân Trạm. Sứ giả dạy đồ đệ "tự luyện, sống sót thì về",
  // nên việc phụ là săn quái biên cương + mang nguyên liệu về trạm — thưởng exp + đan có sẵn, KHÔNG thưởng kinh quyển / trang bị mới (khác việc phụ Hàn Vân gắn sách).
  // Monster sinh ở Hàn Vân (monsterCap), vật phẩm có thật; exp trên sàn 2 %, dưới trần 4 % tổng thanh Nguyên Anh (kim-dan-world.test.ts).
  {
    id: "huyen_vu_tu_luyen_lap_uy",
    title: "Tự luyện lập uy",
    giver: "uy_tri_han",
    desc: "Việc phụ (không bắt buộc): sứ giả Huyền Vũ sai hạ chim nanh thép nơi biên ải, gom lông mang về trạm để chứng năng lực.",
    steps: [
      { kind: "kill", monster: "phong_nha", count: 10 },
      { kind: "collect", itemId: "phong_nha_vu", count: 6 },
    ],
    rewards: {
      exp: 5760,
      items: [{ itemId: "thuong_hoi_huyet_dan", qty: 3 }],
    },
    minRealm: { realm: 4, tier: 0 },
    talk: {
      offer: [
        "Huyền Vũ Môn dạy đồ đệ tự luyện: ra biên ải, sống sót thì về kể. Muốn ta nhìn năng lực thật? Bắt đầu từ chim nanh thép — phong nha, lông nó sắc như dao.",
        "Hạ mười con, gom sáu chiếc lông mang về trạm. Ta thưởng đan phòng thân, không nghe lời nói suông.",
      ],
      progress: ["Phong Nha nhả đạn nhanh. Di chuyển lờn vờn, đừng đứng một chỗ hứng cả loạt."],
      complete: [
        "Lông sắc, đúng tay tu sĩ sống sót. Ngươi qua được bước đầu của biên ải.",
        "Cầm ba viên Thượng Hồi Huyết Đan, phòng thân lúc lâm trận. Lập uy thêm, ta sẽ cho việc khó hơn.",
      ],
    },
  },
  {
    id: "huyen_vu_ve_tram_bang_nguyen",
    title: "Vệ trạm băng nguyên",
    giver: "uy_tri_han",
    desc: "Việc phụ (không bắt buộc): sứ giả Huyền Vũ nhờ dọn Độc Tước vùng sâu bảo vệ trạm, mang nang về làm thuốc.",
    steps: [
      { kind: "kill", monster: "doc_tuoc", count: 10 },
      { kind: "collect", itemId: "doc_tuoc_nang", count: 6 },
    ],
    rewards: {
      exp: 6624,
      items: [{ itemId: "thuong_hoi_linh_dan", qty: 3 }],
    },
    minRealm: { realm: 4, tier: 1 },
    talk: {
      offer: [
        "Độc Tước vùng sâu bắn đạn độc, chỉ kẻ đạt Nguyên Anh trung kỳ mới dọn nổi. Vệ trạm một lượt, ta ghi công.",
        "Hạ mười con, gom sáu túi nang mang về. Ta thưởng đan hồi linh khí, phòng thân khi lên cao hơn.",
      ],
      progress: ["Đạn độc làm máu tụt mãi. Uống đan trước, né ngang khi nó vừa nhả."],
      complete: [
        "Nang nguyên vẹn, trạm yên. Đồ đệ Huyền Vũ vừa vào cửa đã xứng danh.",
        "Ba viên Thượng Hồi Linh Đan, hồi linh khí nhanh hơn. Cầm lấy, biên ải ngoài kia không nể ai.",
      ],
    },
  },
  // Việc phụ sứ giả Thanh Vân Kiếm Tông (Tô Kiếm Thanh, mục 83 #3132): điểm đến tông môn nguồn ở Hàn Vân Trạm. Thanh Vân là kiếm tông hệ kim chính đạo,
  // nên việc phụ là thử kiếm — hạ Cốt Tượng (máu dày, đánh không đau chỉ mất kiên nhẫn) ở băng nguyên + mang cốt về trạm làm bằng chứng tay kiếm. Thưởng exp + đan có sẵn, KHÔNG kinh quyển / trang bị mới.
  // Monster / vật phẩm sinh ở Hàn Vân (monsterCapOf > 0: `cot_tuong`/`tuong_cot`, dùng trong chuỗi chính `cot_tuong_cot`); exp 7,200 (dải việc phụ Nguyên Anh 5,760-8,000, trên sàn 2 % bậc nhận). Sau khi cộng việc này: tổng việc phụ Nguyên Anh 40,284 / trần 5 % thanh = 50,004 → còn dư 9,720; tổng thưởng 1-lần (chính+phụ) 13,50 % tổng thanh 3 bậc < trần 16,5 % (đo quest-caps.test.ts / quest-reward.test.ts).
  // Sứ giả + việc phụ là MỘT đơn vị (npcs.ts `to_kiem_thanh` thoại dòng 3 hứa thưởng) — dựng cùng lúc.
  {
    id: "tv_kiem_han_van",
    title: "Kiếm uy Hàn Vân",
    giver: "to_kiem_thanh",
    desc: "Việc phụ (không bắt buộc): sứ giả Thanh Vân thử tay kiếm, sai hạ Cốt Tượng nơi băng nguyên, gom cốt mang về trạm làm bằng chứng.",
    steps: [
      { kind: "kill", monster: "cot_tuong", count: 10 },
      { kind: "collect", itemId: "tuong_cot", count: 8 },
    ],
    rewards: {
      exp: 7200,
      items: [{ itemId: "thuong_hoi_huyet_dan", qty: 3 }],
    },
    minRealm: { realm: 4, tier: 0 },
    talk: {
      offer: [
        "Cốt Tượng máu dày như núi, đánh không đau chỉ mất kiên nhẫn. Kiếm của Thanh Vân là để dùng — ra băng nguyên, hạ mười con, ta nhìn được tay ngươi.",
        "Mang về tám khúc cốt làm bằng chứng. Làm tròn, ta có thưởng cho kẻ dám dùng kiếm.",
      ],
      progress: ["Cốt Tượng chậm, cứ đánh đều tay. Đừng để Phong Nha vây khi đang mải đánh nó."],
      complete: [
        "Cốt còn nguyên, đúng tay kiếm khách sống sót. Ngươi xứng với danh kiếm của Thanh Vân.",
        "Ba viên Thượng Hồi Huyết Đan, phòng thân lúc lâm trận. Cầm lấy — biên ải ngoài kia không nể kiếm ai.",
      ],
    },
  },
  // Việc phụ kiếm khách Yến Bắc Quy (Ngân Hạc Kiếm Tông, mục 83 #3132 PR2): tông nhỏ phụ thuộc Huyền Vũ → việc liên lạc giữa hai tông (issue gợi ý ý tưởng 3 "mang tin về Huyền Vũ").
  // Kiểu talk-only (nói với Yến Bắc Quy nhận lời gửi → mang tới nói với sứ giả Huyền Vũ uy_tri_han → về báo): KHÔNG kill quái Nguyên Anh ở Hàn Vân nên KHÔNG đụng monster-realm; mốc cảnh giới chỉ chặn *nhận* việc (minRealm Trúc Cơ).
  // exp 350 = trên sàn 2 % Trúc Cơ (305), trong số dư trần side 413 (809 + 350 = 1159 <= trần 1222, #2641); talk-only nên thưởng nhỏ, KHÔNG kinh quyển / trang bị. Sứ giả + việc phụ là MỘT đơn vị (npcs.ts `yen_bac_quy` thoại dòng 4 hứa quà).
  {
    id: "ybq_tin_huyen_vu",
    title: "Tin gửi Huyền Vũ",
    giver: "yen_bac_quy",
    desc: "Việc phụ (không bắt buộc): Yến Bắc Quy nhờ mang một lời gửi về Huyền Vũ Môn cho sứ giả Úy Trì Hàn đang đóng ở Hàn Vân trạm.",
    steps: [{ kind: "talk", npcId: "uy_tri_han" }],
    rewards: { exp: 350 },
    minRealm: { realm: 2, tier: 0 },
    talk: {
      offer: [
        "Ta có một lời cần gửi về Huyền Vũ Môn, nhưng thân là kiếm khách khách xứ, bước vào cửa đại tông thì mất thì giờ. Đạo hữu chịu mang tới cho Úy Trì Hàn ở trạm, ta nhớ ơn.",
        "Ngân Hạc ta nhỏ, phải dựa Huyền Vũ mà đứng. Lời ta gửi không lớn, nhưng đúng lúc thì giá trị hơn một túi Linh thạch.",
      ],
      progress: ["Tìm Úy Trì Hàn — sứ giả Huyền Vũ đứng phía nam tâm Hàn Vân trạm."],
      complete: [
        "Úy Trì Hàn đã nhận lời gửi của ta à? Tốt. Đạo hữu là người đáng tin — đáng để ta đầu tư.",
        "Nắm tay kiếm khách như đạo hữu, sớm muộn cũng có dùng. Cầm lấy chút tu vi này, coi như lời cảm ơn của ta.",
      ],
    },
  },
  // Việc phụ sứ giả Kim Cương Tự (Huệ Nghiêm, mục 83 #2036 lô ii): điểm đến tông môn nguồn ở Hương Hỏa Trạm (Ma Xà Hoang).
  // Sứ giả dạy đồ đệ trừ ma hộ biên, nên việc phụ là tẩy uế xà miếu — thưởng exp sàn + đan có sẵn, KHÔNG thưởng kinh quyển / trang bị mới (ràng buộc #2036).
  // Monster / vật phẩm sinh ở Ma Xà Hoang; exp ở SÀN 2 % Kim Đan (960 = ceil(2 % thanh bậc nhận)), dưới trần side 8 % (#2641) và tổng 1-lần 16,5 %; đo thật kim-dan-world.test.ts / quest-reward.test.ts.
  // LƯU (#2820, A 25/12): mốc Kim Đan >= 3,8 giờ (mục 30) bị việc phụ đẩy XUỐNG — hai việc phụ (tổng 2064) ở SÀN 2 % vẫn cho mô hình 3,7899 giờ (< 3,8). A chốt KHÔNG hạ mốc / KHÔNG nới sàn: LÔ NÀY CHỈ giữ MỘT việc phụ (trừ `hx_tru_huyen_lan`, để lô sau), còn `hx_tay_ue_xa_mieu` (exp 960) → mô hình ~3,815h (>= 3,8). Sàn 2 % / mốc 3,8 / mô hình giữ nguyên.
  // LƯU (#2820, A 15:22): bước collect từng là `vay_mang` — KHÔNG loài Ma Xà Hoang rơi nó (chỉ `mang`/`yeu_vuong`), việc KHÔNG làm được tại chỗ. Đổi sang `xa_thue` (Xà Thuế, xác rắn lột): rơi 0,4 từ `thanh_lan_mang`/`xa_tram` (đều có `monsterCapOf > 0` ở Ma Xà Hoang). Kim-cuong-sidequests.test.ts canh: mọi collect rơi từ ít nhất một loài sinh ở bản đồ người giao.
  // Sứ giả + việc phụ là MỘT đơn vị (npcs.ts `hue_nghiem` thoại dòng 3 hứa thưởng) — dựng cùng lúc.
  {
    id: "hx_tay_ue_xa_mieu",
    title: "Tẩy uế xà miếu",
    giver: "hue_nghiem",
    desc: "Việc phụ (không bắt buộc): Xà miếu trước trạm nhiễm ma khí, hương tàn lạnh. Thu sáu xác rắn lột ngươi kiếm được, ta tẩy uế miếu cho làng yên.",
    steps: [{ kind: "collect", itemId: "xa_thue", count: 6 }],
    rewards: {
      exp: 960,
      items: [{ itemId: "hoi_huyet_dan", qty: 3 }],
    },
    minRealm: { realm: 3, tier: 0 },
    talk: {
      offer: [
        "Xà miếu trước trạm xưa là nơi làng cúng tế, nay ma khí đọng lại, hương tàn lạnh. Dẹp ma trước, rồi mới tế được.",
        "Xác rắn lột là vật tẩy uế tốt. Giết sáu con Xà ở bãi, nhặt sáu xác lột về, ta làm lễ sạch miếu cho làng yên.",
      ],
      progress: [
        "Xác lột tươi nhất là xác vừa rụng, còn nguyên hình. Thu đủ sáu, đừng lấy xác khô nát.",
      ],
      complete: [
        "Ma khí tan, hương lại thơm. Làng sẽ ngủ yên đêm nay — ngươi làm việc thật cẩn thận, thí chủ.",
        "Bãi vẫn còn một con rắn lớn hơn cả đàn, Huyền Lân Xà Quân, đầu đàn. Nó làm tổ gần miếu. Muốn làng thật yên thì hãy tìm trừ nó.",
      ],
    },
  },

  // ---------- Việc phụ Lạc Hà (Luyện Khí, D6 #754): mỗi NPC một việc, một tầng, KHÔNG thuộc chuỗi chính ----------
  // Việc phụ KHÔNG bắt buộc: thưởng cho công sức săn quái thêm. exp nhỏ (đã trên sàn 2 %; trần việc phụ 4 % tổng thanh Luyện Khí, xem kim-dan-world.test.ts),
  // mỗi việc tối đa một kinh quyển rarity <= 2. Steps tránh trùng đúng việc hằng ngày của cao_thi (lang_hai/nop_nanh/ho_hoan).
  {
    id: "lac_ha_bong_bang",
    title: "Bông băng cứu thương",
    giver: "duoc_su",
    desc: "Việc phụ (không bắt buộc): Hà lão cần lông thỏ làm bông băng. Hạ 4 Linh Thố, mang về 3 túm lông.",
    steps: [
      { kind: "kill", monster: "tho", count: 4 },
      { kind: "collect", itemId: "long_tho", count: 3 },
    ],
    rewards: {
      exp: 25,
      items: [
        { itemId: "hoi_huyet_dan", qty: 3 },
        { itemId: "kinh_bich_thuy_hoi_xuan", qty: 1 },
      ],
    },
    minRealm: { realm: 1, tier: 0 },
    talk: {
      offer: [
        "Ngươi mới bước vào tiên đồ, giúp lão thân một việc: tiệm thuốc sắp hết bông băng.",
        "Lông thỏ mềm, ngâm thuốc là thành bông băng cứu thương. Ra ngoài hạ bốn con Linh Thố, mang ba túm lông về cho lão thân.",
      ],
      progress: ["Linh Thố hiền, đứng xa chém là được. Cẩn thận đừng làm nát lông."],
      complete: [
        "Lông thỏ còn ấm, tốt lắm. Lão thân pha ngay một mẻ bông băng.",
        "Lấy thêm quyển Bích Thủy Hồi Xuân Thuật này: niệm chú hồi chút máu, phòng thân lúc lâm trận. Mở Túi đồ rồi bấm Học.",
      ],
    },
  },
  {
    id: "lac_ha_nanh_kiem",
    title: "Nanh kiếm cho lò rèn",
    giver: "tho_ren",
    desc: "Việc phụ (không bắt buộc): Thiết Ngưu cần nanh sói làm chuôi kiếm. Hạ 6 Hôi Lang, mang về 4 nanh.",
    steps: [
      { kind: "kill", monster: "lang", count: 6 },
      { kind: "collect", itemId: "nanh_soi", count: 4 },
    ],
    rewards: { exp: 30, items: [{ itemId: "tu_khi_dan", qty: 1 }] },
    minRealm: { realm: 1, tier: 3 },
    talk: {
      offer: [
        "Hỡi tu sĩ, lò ta đang thiếu chuôi kiếm. Nanh sói mài nhẵn là tốt nhất.",
        "Hôi Lang đi bầy ở vùng cỏ cao. Hạ sáu con, mang bốn nanh về. Làm tốt ta thưởng ngươi viên đan đả tọa.",
      ],
      progress: ["Nanh sói để mài chuôi, càng tươi càng chắc. Chém trúng rồi nhặt, đừng làm vỡ."],
      complete: [
        "Nanh tốt, vừa tầm tay ta. Mài nhẵn là thành chuôi kiếm vững.",
        "Cầm viên Tụ Khí Đan này, đả tọa nhanh hơn một chút. Kiếm tốt thì sớm có.",
      ],
    },
  },
  {
    id: "lac_ha_tru_ho",
    title: "Vệ trấn trừ hổ",
    giver: "truong_tran",
    desc: "Việc phụ (không bắt buộc): Hắc Hổ xuống quấy. Hạ 5 con, mang về 2 da hổ.",
    steps: [
      { kind: "kill", monster: "ho", count: 5 },
      { kind: "collect", itemId: "da_ho", count: 2 },
    ],
    rewards: { exp: 35, items: [{ itemId: "dai_hoi_huyet_dan", qty: 1 }] },
    minRealm: { realm: 1, tier: 6 },
    talk: {
      offer: [
        "Hắc Hổ xuống bìa rừng nhiều hơn mọi năm, dân trấn sợ hãi. Ngươi đã tới tầng bảy, hãy giúp trấn trừ họa.",
        "Hạ năm con, mang về hai da hổ làm bằng chứng. Đi sâu vào rừng, mang đủ đan dược theo người.",
      ],
      progress: ["Hắc Hổ đòn nặng. Đánh một đòn rồi lùi, đừng đứng yên chịu trận."],
      complete: [
        "Da Hắc Hổ! Từ nay dân trấn ngủ yên. Ngươi là trụ cột của Lạc Hà rồi.",
        "Chẳng bao lâu nữa Lạc Hà không còn giữ được ngươi. Phía bắc còn nhiều cơ duyên đợi.",
      ],
    },
  },

  // ---------- Nhiệm vụ lặp ở Bảng cáo thị ----------
  {
    id: "lang_hai",
    title: "Lang hại",
    giver: "cao_thi",
    desc: "Hạ 10 Hôi Lang.",
    steps: [{ kind: "kill", monster: "lang", count: 10 }],
    rewards: { exp: 60, items: [{ itemId: "hoi_linh_dan", qty: 2 }] },
    minRealm: { realm: 1, tier: 0 },
    daily: true,
    talk: {
      offer: ["Cáo thị: bầy Hôi Lang quấy nhiễu đường núi. Ai hạ được mười con, trấn sẽ hậu tạ."],
      progress: ["Hôi Lang sống ở vùng cỏ cao, xa trấn hơn đám thỏ."],
      complete: ["Ngươi xé tờ cáo thị đem tới, phần thưởng đã được để sẵn."],
    },
  },
  {
    id: "nop_nanh",
    title: "Nanh sói làm thuốc",
    giver: "cao_thi",
    desc: "Nộp 5 nanh sói.",
    steps: [{ kind: "collect", itemId: "nanh_soi", count: 5 }],
    // M66.4 (#1333): trước chỉ thưởng tu vi (im lặng); thêm đan dược hợp bậc để cảm thấy có phần. Collect quest phải có vật phẩm (xem quest-collect-rewards.test.ts).
    rewards: { exp: 50, items: [{ itemId: "hoi_linh_dan", qty: 2 }] },
    minRealm: { realm: 1, tier: 0 },
    daily: true,
    talk: {
      offer: ["Cáo thị: tiệm thuốc cần nanh sói, mỗi ngày thu năm chiếc."],
      progress: ["Chưa đủ năm chiếc nanh sói."],
      complete: ["Nanh còn tươi, tốt lắm."],
    },
  },
  {
    id: "ho_hoan",
    title: "Hổ hoạn",
    giver: "cao_thi",
    desc: "Hạ 3 Hắc Hổ.",
    steps: [{ kind: "kill", monster: "ho", count: 3 }],
    rewards: { exp: 300, items: [{ itemId: "tu_khi_dan", qty: 1 }] },
    minRealm: { realm: 1, tier: 6 },
    daily: true,
    talk: {
      offer: [
        "Cáo thị: Hắc Hổ lảng vảng ở bìa rừng. Cần tu sĩ từ Luyện Khí tầng bảy trở lên, hạ ba con.",
      ],
      progress: ["Hắc Hổ đánh rất đau. Mang theo Hồi Huyết Đan."],
      complete: ["Ba con Hắc Hổ trong một ngày. Người trong trấn sẽ còn nhắc tên ngươi."],
    },
  },
  // ---------- Nhiệm vụ lặp ở Trạm úy Thanh Lộ (Hắc Phong, D7 #755) ----------
  {
    id: "hp_lang_quay",
    title: "Hôi Lang quấy phá",
    giver: "tran_uy",
    desc: "Hạ 15 Hôi Lang.",
    steps: [{ kind: "kill", monster: "lang", count: 15 }],
    rewards: { exp: 450, items: [{ itemId: "hoi_linh_dan", qty: 3 }] },
    minRealm: { realm: 2, tier: 0 },
    daily: true,
    talk: {
      offer: [
        "Bầy Hôi Lang tràn ra đường trạm, xe vận chuyển đã mất hai người. Ngươi dám vào sâu thì hạ mười lăm con, ta trả công.",
      ],
      progress: ["Hôi Lang sống thành bầy, gặp một con là cả đàn kéo tới."],
      complete: ["Mười lăm bộ da lang. Đường trạm lại thông, đạo hữu có công lớn."],
    },
  },
  {
    id: "hp_ho_sach",
    title: "Hắc Hổ gây họa",
    giver: "tran_uy",
    desc: "Hạ 6 Hắc Hổ.",
    steps: [{ kind: "kill", monster: "ho", count: 6 }],
    rewards: { exp: 480, items: [{ itemId: "tu_khi_dan", qty: 1 }] },
    minRealm: { realm: 2, tier: 0 },
    daily: true,
    talk: {
      offer: [
        "Hắc Hổ xuống quấy phá cuối cốc nhiều hơn mọi năm. Cần đạo hữu Trúc Cơ mới dám vào sâu, hạ sáu con cho ta.",
      ],
      progress: ["Hắc Hổ da dày đòn nặng, đừng đứng yên chịu trận."],
      complete: ["Sáu con Hắc Hổ trong một ngày. Tụ Khí Đan này tặng ngươi, coi như cảm tạ."],
    },
  },
  {
    id: "hp_da_ho_nop",
    title: "Nộp da hổ",
    giver: "tran_uy",
    desc: "Nộp 8 da hổ.",
    steps: [{ kind: "collect", itemId: "da_ho", count: 8 }],
    // M66.4 (#1333): trước chỉ thưởng tu vi; thêm đan dược hợp bậc Trúc Cơ. Collect quest phải có vật phẩm (xem quest-collect-rewards.test.ts).
    rewards: { exp: 500, items: [{ itemId: "hoi_linh_dan", qty: 2 }] },
    minRealm: { realm: 2, tier: 1 },
    daily: true,
    talk: {
      offer: [
        "Da Hắc Hổ là hàng hiếm, lái buôn Mạc Thông trả giá tốt. Mỗi ngày ta thu tám tấm cho trạm.",
      ],
      progress: ["Chưa đủ tám tấm da hổ."],
      complete: [
        "Da còn tươi, dày lại đều. Bán sang Mạc Thông được giá đấy, đạo hữu cứ mang sang.",
      ],
    },
  },
  // ---------- Nhiệm vụ lặp ở Vọng Sương Trạm (M6, #404) ----------
  {
    id: "suong_ho_quay",
    title: "Sương Hồ quấy nhiễu",
    giver: "tram_truong",
    desc: "Hạ 20 Sương Hồ.",
    steps: [{ kind: "kill", monster: "suong_ho", count: 20 }],
    rewards: { exp: 700, items: [{ itemId: "hoi_huyet_dan", qty: 3 }] },
    minRealm: { realm: 3, tier: 0 },
    daily: true,
    talk: {
      offer: ["Trạm cần thêm sương mao dự trữ. Hạ hai mươi sương hồ ở rìa đầm, trạm hậu tạ."],
      progress: ["Sương hồ ở rìa ngoài đầm."],
      complete: ["Hai mươi con trong ngày. Trạm ghi công ngươi."],
    },
  },
  {
    id: "thach_quy_phien",
    title: "Thạch Quy chắn đường",
    giver: "tram_truong",
    desc: "Hạ 10 Thạch Quy.",
    steps: [{ kind: "kill", monster: "thach_quy", count: 10 }],
    rewards: { exp: 800, items: [{ itemId: "hoi_linh_dan", qty: 3 }] },
    minRealm: { realm: 3, tier: 0 },
    daily: true,
    talk: {
      offer: ["Bầy thạch quy chắn lối vận chuyển hàng. Dọn đường giúp trạm, mười con là đủ."],
      progress: ["Thạch quy ở vùng giữa đầm, máu dày."],
      complete: ["Đường thông rồi. Lái buôn Phó Quang cảm ơn ngươi."],
    },
  },
  {
    id: "doc_nang_nop",
    title: "Độc nang cho dược sư",
    giver: "tram_truong",
    desc: "Nộp 6 độc nang.",
    steps: [{ kind: "collect", itemId: "doc_nang", count: 6 }],
    // M66.4 (#1333): trước chỉ thưởng tu vi; thêm đan dược hợp bậc Kim Đan. Collect quest phải có vật phẩm (xem quest-collect-rewards.test.ts).
    rewards: { exp: 900, items: [{ itemId: "hoi_huyet_dan", qty: 2 }] },
    minRealm: { realm: 3, tier: 1 },
    daily: true,
    talk: {
      offer: ["Dược sư các trạm thu độc nang mỗi ngày, sáu túi một lần."],
      progress: ["Chưa đủ sáu túi độc nang."],
      complete: ["Độc nang còn tươi, tốt lắm."],
    },
  },
  // ---------- Nhiệm vụ lặp ở Hàn Vân Trạm (M7.5c, #506) ----------
  {
    id: "han_lang_quay",
    title: "Hàn Lang quấy nhiễu",
    giver: "tram_truong_han",
    desc: "Hạ 20 Hàn Lang.",
    steps: [{ kind: "kill", monster: "han_lang", count: 20 }],
    rewards: { exp: 4200, items: [{ itemId: "dai_hoi_huyet_dan", qty: 3 }] },
    minRealm: { realm: 4, tier: 0 },
    daily: true,
    talk: {
      offer: ["Đoàn buôn cần đường thông. Hạ hai mươi Hàn Lang ở rìa băng, trạm hậu tạ."],
      progress: ["Hàn Lang ở rìa ngoài băng nguyên."],
      complete: ["Hai mươi con trong ngày. Trạm ghi công ngươi."],
    },
  },
  {
    id: "cot_tuong_phien",
    title: "Cốt Tượng chắn đường",
    giver: "tram_truong_han",
    desc: "Hạ 10 Cốt Tượng.",
    steps: [{ kind: "kill", monster: "cot_tuong", count: 10 }],
    rewards: { exp: 4800, items: [{ itemId: "dai_hoi_linh_dan", qty: 3 }] },
    minRealm: { realm: 4, tier: 0 },
    daily: true,
    talk: {
      offer: ["Bầy Cốt Tượng chắn lối vận chuyển. Dọn đường giúp trạm, mười con là đủ."],
      progress: ["Cốt Tượng ở vùng giữa băng nguyên, máu dày."],
      complete: ["Đường thông rồi. Lái buôn Kỳ Thiên Lộc cảm ơn ngươi."],
    },
  },
  {
    id: "doc_tuoc_nop",
    title: "Độc tước nang nộp trạm",
    giver: "tram_truong_han",
    desc: "Nộp 6 Độc tước nang cho trạm.",
    steps: [{ kind: "collect", itemId: "doc_tuoc_nang", count: 6 }],
    // M66.4 (#1333): trước chỉ thưởng tu vi; thêm đan dược hợp bậc Nguyên Anh. Collect quest phải có vật phẩm (xem quest-collect-rewards.test.ts).
    rewards: { exp: 5400, items: [{ itemId: "dai_hoi_huyet_dan", qty: 2 }] },
    minRealm: { realm: 4, tier: 1 },
    daily: true,
    talk: {
      offer: ["Dược sư các trạm thu Độc tước nang mỗi ngày, sáu túi một lần."],
      progress: ["Chưa đủ sáu túi Độc tước nang."],
      complete: ["Túi độc còn tươi, tốt lắm."],
    },
  },

  // ---------- Việc phụ ở Tuyết Đao Quan (Lang Hoang, #1465 giai đoạn 2 lát 1; `docs/KICH_BAN_CHUONG_5_6.md` mục 3.3) ----------
  // Ba việc phụ Hóa Thần, KHÔNG thuộc chuỗi chính (chuỗi chính chương 5 vào sau, cùng trùm Thiên Lang Vương ở D1 lát B). Thưởng tu vi một lần theo sàn 2 % thanh bậc nhận
  // (`kim-dan-world.test.ts`); đan thưởng là loại hồi cao nhất hiện có (đan riêng Hóa Thần chưa có). Quái ở bãi Lang Hoang, vật thu từ chính quái đó.
  {
    id: "lh_phi_qua_ai",
    title: "Phí qua ải",
    giver: "lai_buon_tuyet_dao",
    desc: "Việc phụ (không bắt buộc): hạ 15 Dã Lang và mang về 8 Da Lang Hoang để thương nhân nộp đủ phí qua ải.",
    steps: [
      { kind: "kill", monster: "da_lang", count: 15 },
      { kind: "collect", itemId: "bi_lang_hoang", count: 8 },
    ],
    rewards: { exp: 36000, items: [{ itemId: "thuong_hoi_huyet_dan", qty: 4 }] },
    minRealm: { realm: 5, tier: 0 },
    talk: {
      offer: [
        "Phí qua ải năm nay đòi theo tu vi, ta nộp thiếu thì hàng bị giữ lại. Da sói thợ rèn nhận được, bán đi là đủ phí.",
        "Hạ mười lăm con Dã Lang, gom tám tấm da mang về cho ta. Dã Lang gồng một nhịp rồi lao, thấy đất sáng thì bước ngang.",
      ],
      progress: [
        "Dã Lang đi đàn, đừng đứng giữa bầy. Kéo từng con ra rìa mà đánh, da mới không rách.",
      ],
      complete: [
        "Đủ da rồi. Ta nộp phí xong là qua ải ngay. Cầm lấy đan này, coi như tiền công khiêng giúp.",
      ],
    },
  },
  {
    id: "lh_hang_lau",
    title: "Hàng lậu qua ải",
    giver: "do_thap_tam_nuong",
    desc: "Việc phụ (không bắt buộc): hạ 12 Hắc Phong Lang, gom 8 Nanh Trăng rồi đưa hàng tới Quan úy Ngô Cự cho qua ải.",
    steps: [
      { kind: "kill", monster: "hac_phong_lang", count: 12 },
      { kind: "collect", itemId: "nanh_nguyet", count: 8 },
      { kind: "talk", npcId: "quan_uy_tuyet_dao" },
    ],
    rewards: { exp: 36000, items: [{ itemId: "thuong_hoi_linh_dan", qty: 4 }] },
    minRealm: { realm: 5, tier: 0 },
    talk: {
      offer: [
        "Có người nhờ ta mang một bọc nanh qua ải, bên kia trả công hậu. Lính ải không lục túi tu sĩ Hóa Thần, ta thì chưa đủ vai vế.",
        "Ngươi hạ mười hai con Hắc Phong Lang, gom tám chiếc Nanh Trăng, đưa tới Quan úy Ngô Cự giúp ta. Công chia đôi.",
      ],
      progress: [
        "Hắc Phong Lang bắn đạn gió từ xa, né ngang chứ đừng chạy thẳng. Nanh thì phải đủ tám mới có bọc để mang.",
      ],
      complete: ["Ngô Cự gật đầu cho qua là xong. Cầm lấy đan này, ta không nợ ngươi gì nữa."],
    },
  },
  {
    id: "lh_linh_ai_sach_nhieu",
    title: "Lính ải sách nhiễu",
    giver: "quan_uy_tuyet_dao",
    desc: "Việc phụ (không bắt buộc): hạ 15 Huyết Nguyệt Lang quấy quanh ải và mang về 6 Nanh Trăng để đỡ tiền thuế cho lính.",
    steps: [
      { kind: "kill", monster: "huyet_nguyet_lang", count: 15 },
      { kind: "collect", itemId: "nanh_nguyet", count: 6 },
    ],
    rewards: { exp: 41000, items: [{ itemId: "thuong_hoi_huyet_dan", qty: 5 }] },
    minRealm: { realm: 5, tier: 1 },
    talk: {
      offer: [
        "Đàn sói đỏ quanh ải làm lính ta không dám ra gác đêm, có kẻ còn nhân lúc đó đòi tiền qua ải gấp ba. Dẹp bớt sói thì ải đỡ loạn.",
        "Hạ mười lăm con Huyết Nguyệt Lang, mang về sáu chiếc Nanh Trăng. Nanh đó ta đổi lương cho lính.",
      ],
      progress: [
        "Huyết Nguyệt Lang gồng lâu hơn Dã Lang, đòn cũng nặng hơn. Đừng đánh lúc máu mình dưới nửa.",
      ],
      complete: [
        "Lính ta có thịt khô qua mùa lạnh rồi. Ải này nhớ ơn ngươi. Đan này là phần của ta.",
      ],
    },
  },

  // ---------- Kỳ ngộ đợt 1 (mục 83, #2037): NPC ẩn kể chuyện, mỗi kiếp một lần (KHÔNG daily), thưởng nhỏ trong khung việc phụ ----------
  // Khuôn (COT_TRUYEN.md mục 11.4): một bước talk tới chính NPC ẩn (nhận là xong bước, trả ngay), KHÔNG nối chuỗi, KHÔNG chọn lựa rẽ nhánh.
  // desc mở đầu "Việc phụ (không bắt buộc)" để tính vào trần việc phụ (kim-dan-world.test.ts). Issue chia 2 kỳ ngộ / PR (3 PR); PR đầu (lát 1)
  // CHỈ đặt trên Lạc Hà (realm 1, giai đoạn dạy học KHÔNG bị trần thưởng 1-lần — server/src/balance/quest-reward.ts chỉ so Trúc Cơ/Kim Đan/Nguyên
  // Anh). Ngân sách việc phụ đã đo (can-bang): Hắc Phong 3,99 % (đầy), Âm Sương 3,60 % (còn room ~667 exp), Hàn Vân Nguyên Anh A CẤM thêm việc phụ
  // (#2036), nên lát 2 cần A chốt bản đồ (Âm Sương hợp) hoặc thưởng Linh thạch/vật phẩm thay exp. Nguồn flavor VKTT, viết lại Tiên Giới, KHÔNG chữ Hán.
  {
    id: "ky_ngu_vach_da",
    title: "Kỳ ngộ: Vạch trên vách",
    giver: "an_gia_van_mong",
    desc: "Việc phụ (không bắt buộc): nghe ẩn giả Đỗ Tang kể chuyện những vạch trên vách đá Vân Mộng.",
    steps: [{ kind: "talk", npcId: "an_gia_van_mong" }],
    rewards: { exp: 10 },
    minRealm: { realm: 1, tier: 0 },
    talk: {
      offer: [
        "Góc tây bắc trấn, trên vách đá Vân Mộng có một lão nhân tóc bạc, ngày nào cũng cúi khắc một vạch.",
        "Lão xưng Đỗ Tang, bị đày lên đây từ trước khi ngươi sinh ra. Hỏi vì sao khắc, lão chỉ đáp: 'Đếm năm còn nợ.'",
        "Người lão giết năm ấy đã cướp mất con gái lão. Vách đá khắc đầy, mà lão vẫn chưa rõ con gái còn sống hay đã chết.",
        "Lão bảo: kẻ mang nợ thì cứ khắc, khắc hết cả đời cũng chưa chắc trả xong. Nói xong lão lại cúi xuống, con dao đá cào vào vách ken két.",
      ],
      progress: ["Đỗ Tang vẫn ngồi đó, khắc vạch. Ngồi xuống nói thêm một câu với lão."],
      complete: [
        "Ngươi ngồi xuống bên lão một lát, chẳng nói gì. Gió trên vách đá lạnh, mà lòng lạ thay lại bình yên.",
        "Rời đi, tiếng khắc vạch vẫn vang đều sau lưng. Có những món nợ, người ta trả bằng cả một đời đứng yên trước đá.",
      ],
    },
  },

  // Kỳ ngộ thứ hai (#2037, mục 83, lát 1): ẩn giả Dạ Giang kể chuyện tiếng đàn cổ không người gảy giữa hồ Lạc Hà đêm không gió.
  // Mượn flavor VKTT `ev.hd_ho_dan_dem_tren_nuoc`, viết lại Tiên Giới, KHÔNG chữ Hán. Cùng khung với ky_ngu_vach_da: talk 1 bước, KHÔNG daily,
  // thưởng exp nhỏ (10) trong khung việc phụ realm 1 (Luyện Khí — giai đoạn dạy học KHÔNG bị trần thưởng 1-lần, server/src/balance/quest-reward.ts).
  // Nguồn: docs/NGUON_NOI_DUNG.md mục 3.
  {
    id: "ky_ngu_ho_dan",
    title: "Kỳ ngộ: Đàn đêm trên hồ",
    giver: "an_gia_ho_dan",
    desc: "Việc phụ (không bắt buộc): nghe ẩn giả Dạ Giang kể tiếng đàn cổ không người gảy nổi giữa hồ Lạc Hà khi gió yên.",
    steps: [{ kind: "talk", npcId: "an_gia_ho_dan" }],
    rewards: { exp: 10 },
    minRealm: { realm: 1, tier: 0 },
    talk: {
      offer: [
        "Ta tên Dạ Giang, ngày ngày ra bến hồ này ngồi đợi một tiếng đàn.",
        "Đàn cổ không người gảy, nổi giữa mặt hồ khi gió yên. Không thuyền, không bóng ai, chỉ có tiếng tơ rơi xuống nước.",
        "Mỗi nốt đàn, hồ lại gợn một vòng sóng tròn đều, như đồng hồ nước đếm từng năm. Người trong trấn bảo đó là tiếng người đã khuất, đang gảy gọi một ai đó về.",
        "Ngươi mà từng nghe một khúc quen từ thuở còn người thân bên cạnh, thì ngồi xuống đây. Đàn đêm thế này không dành cho kẻ lòng không có gì để nhớ.",
      ],
      progress: ["Dạ Giang vẫn ngồi đó, tai hướng ra giữa hồ. Ngồi xuống bên lão một lát."],
      complete: [
        "Ngươi ngồi xuống bên lão, chẳng nói. Tiếng đàn dưới nước chậm lại, rồi lặng. Đêm đó hồ yên đến sáng.",
        "Rời bến, ngươi chợt hiểu: có những tiếng đàn chỉ vang khi ai đó chịu ngồi im mà nhớ. Đêm nay, ít ra Dạ Giang không nghe một mình.",
      ],
    },
  },
  // Kỳ ngộ Hồ Lâm Hải (#2106, mục 83; A chốt 25/12): MỘT kỳ ngộ Trúc Cơ talk-only, minRealm realm 2 tier 0, exp 100 (sàn 88, trần 176 — khớp dải ky-ngo test).
  // A KHÔNG cho phương án exp 0 / Linh thạch (test sàn kim-dan-world.test.ts mục 66.4 đòi mọi quest KHÔNG daily có exp >= 2% thanh bậc); KHÔNG thêm kỳ ngộ Kim Đan
  // (dư exp việc phụ Kim Đan đã dành cho việc phụ #2820 theo mốc 3,8h). Mượn flavor VKTT Hồ tộc dụ người bằng tiếng gọi (docs/SO_LORE_YEU_TOC.md mục 1: Mị Hồ
  // "gọi tên ngươi từ sau bụi cây"), viết lại Tiên Giới, KHÔNG chữ Hán. Giver an_gia_tich_yen đứng chỗ vắng Mị Ảnh Trạm (Hồ Lâm Hải). Đột biến canh ở ky-ngo-lat1.test.ts.
  {
    id: "ky_ngu_tieng_goi",
    title: "Kỳ ngộ: Tiếng gọi",
    giver: "an_gia_tich_yen",
    desc: "Việc phụ (không bắt buộc): nghe ẩn giả Tịch Yên kể về tiếng gọi trong rừng mị — và vì sao kẻ thoát mị là kẻ dám không đáp.",
    steps: [{ kind: "talk", npcId: "an_gia_tich_yen" }],
    rewards: { exp: 100 },
    minRealm: { realm: 2, tier: 0 },
    talk: {
      offer: [
        "Rừng này gọi ngươi bằng chính tiếng người ngươi nhớ. Ta từng đáp, và đánh mất cả một đời đi theo một tiếng gọi không thật.",
        "Hồ Lâm Hải nguy hiểm không vì quái, mà vì nó biết ngươi thiếu gì rồi hóa thành thứ đó đứng trước mặt. Tiếng gọi sau bụi là mị thuật, không phải người.",
        "Ta ngồi bên hồ lặng vì nước không nói, không gọi, không hóa. Nhìn lâu vào đó rồi hiểu: mị thuật mạnh nhất là thứ nghe như thật.",
      ],
      progress: ["Tịch Yên vẫn ngồi bên hồ lặng. Ngồi xuống bên lão mà nghe hết chuyện."],
      complete: [
        "Lão chỉ mặt hồ: 'Về mà nhớ — tiếng nào gọi tên ngươi trên đường về, đừng đáp. Đáp là rơi vào rừng mị.'",
        "Ngươi rời hồ lặng. Lần đầu, tiếng gọi từ sau bụi cây nghe chỉ là gió — vì ngươi đã nhớ mình là ai.",
      ],
    },
  },
  // Móc truyện chương 1 còn lại (#1464, A chốt 24/12): việc phụ "Bia không chữ" — Đỗ Tang (an_gia_van_mong) THUẬT lại chuyện bia không chữ
  // đếm năm (lão tự kể, người chơi CHỈ nghe); KHÔNG bắt người chơi đi tìm / áp tay lên bia (bản đồ Lạc Hà KHÔNG có bia — A review #2664).
  // talk-only (nhận là xong bước, như ky_ngu_*), exp nhỏ trong chỗ còn lại của việc phụ Luyện Khí (room 80 @5%, sàn 6; tổng việc phụ Luyện
  // Khí 110 + 20 = 130 <= trần). KHÔNG NPC/sprite/vật phẩm/sách mới; title KHÔNG bắt đầu "Kỳ ngộ" (để KHÔNG lọt ky-ngo test) và giver
  // an_gia_van_mong KHÔNG thuộc LA_HA_GIVERS (để KHÔNG đụng lac-ha-sidequests cố định 3). Nguồn lore.thien_mon_bia_dem_nam (xem NGUON_NOI_DUNG).
  // Đột biến canh ở thien-mon-quests.test.ts.
  {
    id: "lac_ha_bia_khong_chu",
    title: "Bia không chữ",
    giver: "an_gia_van_mong",
    desc: "Việc phụ (không bắt buộc): nghe Đỗ Tang kể chuyện tấm bia không chữ giữa đồng Lạc Hà — bia thì thầm đếm năm, mà lão áp tay lên cũng chẳng hiểu.",
    steps: [{ kind: "talk", npcId: "an_gia_van_mong" }],
    rewards: { exp: 20 },
    minRealm: { realm: 1, tier: 0 },
    talk: {
      offer: [
        "Tấm bia không chữ giữa đồng Lạc Hà, cỏ chẳng mọc quanh chân. Lão từng áp tay lên đó — bia thì thầm đếm năm, mà chưa tới số cuối.",
        "Ngươi muốn biết năm nào tới hồi? Ngồi xuống đây nghe lão kể — bia thì thầm gì lão nghe cả đời rồi, vẫn chẳng hiểu nổi.",
      ],
      progress: [
        "Đỗ Tang đang kể về tấm bia không chữ giữa đồng. Dừng lại nghe lão nói hết chuyện.",
      ],
      complete: [
        "Đỗ Tang kể xong, thở dài: 'Bia thì thầm một hồi rồi lặng. Lão không hiểu hết — chỉ thấy một con số lớn đang từ từ tiến lại.'",
        "Lão nhắc: bia đếm năm, mà chưa tới số cuối. Có những cửa trời, chỉ mở khi con số ấy hết. Ngươi về mà suy nghiệm.",
      ],
    },
  },
  // Kỳ ngộ đợt 1 lát 2 (#2037, mục 83): nghe lão canh biên Sương Canh kể chuyện giữ đài canh trên gò băng ở Lang Hoang.
  // Mượn flavor VKTT `ev.hd_bang_linh_gac_dai_canh`, viết lại Tiên Giới, KHÔNG chữ Hán. Cùng khung lát 1: talk 1 bước tới CHÍNH giver,
  // KHÔNG daily, 1 lần/kiếp. Thưởng exp 36.000 — trong khung việc phụ realm 5 (Hóa Thần): sàn 2% tier0=34.560, trần 4% tier0=69.120;
  // và tổng việc phụ realm 5 (201.000 + 36.000 = 237.000) vẫn <= trần 4% thanh đầy 240.019 (kim-dan-world.test.ts giữ). Nguồn: NGUON_NOI_DUNG mục 3.
  {
    id: "ky_ngu_suong_canh",
    title: "Kỳ ngộ: Lửa hiệu biên ải",
    giver: "an_gia_suong_canh",
    desc: "Việc phụ (không bắt buộc): nghe lão canh biên Sương Canh kể chuyện giữ đài canh trên gò băng ở Lang Hoang.",
    steps: [{ kind: "talk", npcId: "an_gia_suong_canh" }],
    rewards: { exp: 36000 },
    minRealm: { realm: 5, tier: 0 },
    talk: {
      offer: [
        "Đài canh trên gò băng chỉ còn lửa hiệu leo lét. Sương Canh ôm chân sưng tím bên đống củi cuối, tay đặt lên đao: 'Khách tên gì, đi bao lâu? Nói rõ rồi mới được ngồi lửa.'",
        "Lão giữ đài này từ khi tóc còn đen. Bao người qua, lão nhớ hết mặt mà quên hết tên — vì ai cũng nói sẽ trở lại, rồi chẳng ai trở lại.",
        "Chân lão thế kia thì không ra rừng lấy củi nổi. Nhưng miệng vẫn còn kể được: chuyện những kẻ đã ngồi ở đống lửa này trước ngươi, và lời họ dặn trước khi đi.",
        "Ngươi ngồi xuống bên lửa một lát. Lửa còn đủ cho hai người — nhưng câu chuyện của lão thì chỉ kể nổi một lần, rồi cũng tan vào gió bắc.",
      ],
      progress: [
        "Sương Canh vẫn ngồi đó, tay đặt lên đao, mắt hướng ra con đường băng. Ngồi xuống bên lửa nói thêm một câu với lão.",
      ],
      complete: [
        "Ngươi ngồi bên lửa đến khi tàn. Sương Canh gật đầu: 'Cứu nhau một chút, đó là đạo ở biên ải.'",
        "Rời đài canh, gió bắc vẫn lạnh, nhưng đống lửa kia sẽ còn cháy đến sáng — ít ra thì trong ký ức của lão.",
      ],
    },
  },
  // Kỳ ngộ đợt 1 lát 2 (#2037, mục 83): nghe lão mang tro Tro Viễn kể lời dặn cuối của vợ bên bến Vong Xuyên (Triều Khư).
  // Mượn flavor VKTT `ev.hd_chung_binh_tro`, viết lại Tiên Giới, KHÔNG chữ Hán. Cùng khung: talk 1 bước tới CHÍNH giver, KHÔNG daily, 1 lần/kiếp.
  // Thưởng exp 300.000 — trong khung việc phụ realm 6 (Luyện Hư): sàn 2% tier0=207.360, trần 4% tier0=414.720; và tổng việc phụ realm 6
  // (730.000 + 300.000 = 1.030.000) vẫn <= trần 4% thanh đầy 1.440.115 (kim-dan-world.test.ts giữ). Nguồn: NGUON_NOI_DUNG mục 3.
  {
    id: "ky_ngu_binh_tro",
    title: "Kỳ ngộ: Bình tro bến Vong Xuyên",
    giver: "an_gia_binh_tro",
    desc: "Việc phụ (không bắt buộc): nghe lão mang tro Tro Viễn kể lời dặn cuối của vợ bên bến Vong Xuyên.",
    steps: [{ kind: "talk", npcId: "an_gia_binh_tro" }],
    rewards: { exp: 300000 },
    minRealm: { realm: 6, tier: 0 },
    talk: {
      offer: [
        "Ven bến Vong Xuyên, Tro Viễn ngồi dựa gốc cây khô, ôm chặt một bình sứ bịt sáp đỏ: 'Tro của bà nhà ta — bà muốn nằm cạnh nước, chỗ nào có sóng thì thả, nhưng ta đi không tới nơi nữa.'",
        "Bà sinh ra ở vùng cát, cả đời chưa từng thấy nước lớn. Lời cầu cuối chỉ có thế: được gió đưa tro ta đi xa, xuống chỗ nước động. Lão vuốt nắp bình như vuốt tay người thương.",
        "Người ta bảo bến này đưa người sang bên kia. Ta chẳng còn sức sang đâu. Nhưng mỗi đêm lão mang bình ra đây, ngồi nói với nước, như thể nước sẽ thay lão chuyển lời.",
        "Ngươi ngồi xuống đây một lát chăng? Chỉ cần có người ngồi cùng, lão già này cũng thấy bình tro nhẹ hơn đôi chút.",
      ],
      progress: [
        "Tro Viễn vẫn ngồi dựa gốc cây, bình sứ đỏ ôm trong lòng, mắt nhìn ra dòng nước bến Vong Xuyên. Ngồi xuống bên lão nói thêm một câu.",
      ],
      complete: [
        "Ngươi ngồi bên lão đến khi trời tối. Tro Viễn mỉm cười: 'Cảm ơn đã chịu ngồi cùng. Tro của bà nay nhẹ rồi.'",
        "Rời bến, ngươi nghĩ: chắc bà đã nghe thấy — ở đâu đó bên kia dòng nước, nơi gió đưa tro người thương về với sóng.",
      ],
    },
  },
  // Kỳ ngộ đợt 1 lát 3 (#2037, mục 83): nghe ẩn giả Thành Xa kể chuyện tòa thành ảo ảnh dựng giữa trưa trên sa mạc U Hồn Điện.
  // Mượn flavor VKTT `ev.hd_mac_thanh_ao_anh`, viết lại Tiên Giới, KHÔNG chữ Hán. Cùng khung: talk 1 bước tới CHÍNH giver, KHÔNG daily, 1 lần/kiếp.
  // Thưởng exp 1.500.000 — trong khung việc phụ realm 7 (Hợp Thể): sàn 2% tier0=1.236.036, trần 4% tier0=2.472.072; và tổng việc phụ realm 7
  // (4.350.000 + 1.500.000 + 1.500.000 = 7.350.000) vẫn <= trần 4% thanh đầy 216.017.280 (kim-dan-world.test.ts giữ). Nguồn: NGUON_NOI_DUNG mục 3.
  {
    id: "ky_ngu_thanh_xa",
    title: "Kỳ ngộ: Ảo thành giữa trưa",
    giver: "an_gia_thanh_xa",
    desc: "Việc phụ (không bắt buộc): nghe ẩn giả Thành Xa kể chuyện tòa thành ảo ảnh dựng giữa trưa trên sa mạc U Hồn Điện.",
    steps: [{ kind: "talk", npcId: "an_gia_thanh_xa" }],
    rewards: { exp: 1500000 },
    minRealm: { realm: 7, tier: 0 },
    talk: {
      offer: [
        "Giữa trưa, chân trời sa mạc dựng lên một tòa thành. Thành Xa chỉ về phía đó: 'Chợ họp đông, mà không một bóng người thật — chỉ có tiếng ồn của kẻ không tồn tại.'",
        "Đội kỵ binh cưỡi qua cổng, quay đầu cúi chào lão như chào một vị quan cũ. Cờ đầu thêu hai chữ Trung Châu, rồi gió thổi, thành tan như khói.",
        "Kẻ trong thành ấy chẳng bao giờ nghỉ. Kỵ binh đi tuần quanh thành mãi, không ai sai, không ai bảo dừng — như thể canh một cánh cửa không ai mở.",
        "Lão bảo: thành chỉ hiện ra đúng lúc mặt trời đứng bóng, và tan trước khi ai kịp chạm tới cổng. Ngươi ngồi xuống mà nhìn cùng lão một lát.",
      ],
      progress: [
        "Thành Xa vẫn ngồi đó, mắt hướng ra chân trời sa mạc nơi tòa thành ảo vừa tan. Ngồi xuống bên lão nói thêm một câu.",
      ],
      complete: [
        "Ngươi ngồi bên lão đến khi mặt trời lệch. Thành Xa gật đầu: 'Người thấy thành, kẻ chỉ thấy cát nóng. Ngươi thuộc về những kẻ còn nhìn thấy.'",
        "Rời đi, ngươi ngoái lại: chân trời đã trở về màu cát, như chưa từng có tòa thành nào đứng đó giữa trưa.",
      ],
    },
  },
  // Kỳ ngộ đợt 1 lát 3 (#2037, mục 83): nghe ẩn giả Tầm Thủy kể chuyện ốc đảo biết đi giữa sa mạc U Hồn Điện.
  // Mượn flavor VKTT `ev.hd_mac_oc_dao_di`, viết lại Tiên Giới, KHÔNG chữ Hán. Cùng khung: talk 1 bước tới CHÍNH giver, KHÔNG daily, 1 lần/kiếp.
  // Thưởng exp 1.500.000 — trong khung việc phụ realm 7 (Hợp Thể): sàn 2% tier0=1.236.036, trần 4% tier0=2.472.072; tổng việc phụ realm 7
  // (7.350.000) vẫn <= trần 4% thanh đầy 216.017.280 (kim-dan-world.test.ts giữ). Nguồn: NGUON_NOI_DUNG mục 3.
  {
    id: "ky_ngu_tam_thuy",
    title: "Kỳ ngộ: Ốc đảo biết đi",
    giver: "an_gia_tam_thuy",
    desc: "Việc phụ (không bắt buộc): nghe ẩn giả Tầm Thủy kể chuyện ốc đảo biết đi giữa sa mạc U Hồn Điện.",
    steps: [{ kind: "talk", npcId: "an_gia_tam_thuy" }],
    rewards: { exp: 1500000 },
    minRealm: { realm: 7, tier: 0 },
    talk: {
      offer: [
        "Tầm Thủy ngồi giữa cồn cát, tay chỉ xuống đất: 'Chiều qua ta nghỉ bên một ao sen. Sáng nay ao đã dời đi ba dặm — chỉ còn vệt cỏ ướt kéo về phía tây.'",
        "Ốc đảo này biết đi. Đêm nó trườn trên cát, rễ sen cắm xuống nơi khô rồi rút lên, tìm mạch nước ngầm người thường không thấy.",
        "Lão đã đuổi theo nó bốn trăm đêm. Mỗi đêm nó dừng một chỗ, lão đến kịp thì nó lại dời. 'Có lẽ nước cũng biết chạy trốn cái nóng,' lão cười.",
        "Lão hỏi ngươi có muốn cùng đi tìm nước chăng. Giữa sa mạc này, kẻ biết theo dấu một ao sen còn may hơn kẻ giữ đầy túi Linh thạch.",
      ],
      progress: [
        "Tầm Thủy vẫn ngồi đó, tay đặt lên vệt cỏ ướt dẫn về phía tây. Ngồi xuống bên lão nói thêm một câu.",
      ],
      complete: [
        "Ngươi ngồi bên lão đến khi gió mát. Tầm Thủy mỉm cười: 'Cảm ơn đã chịu ngồi cùng. Vệt cỏ này sẽ còn dẫn ta đi xa — mà lần này ta không đi một mình.'",
        "Rời cồn cát, ngươi nhìn vệt cỏ ướt bé nhỏ: giữa sa mạc chết, vẫn có thứ biết tự tìm đường sống.",
      ],
    },
  },
  // ---------- Việc phụ Hồ Lâm Hải (Mị Ảnh Trạm; #2106 lát 1, mục 83; A làm thay E): chuỗi ba việc săn hồ lấy nguyên liệu Hồ tộc ----------
  // Ba việc phụ ĐỘC LẬP theo bậc: tiếng cười (Trúc Cơ) -> mật hồ (Kim Đan sơ kỳ) -> người đeo mặt (Kim Đan trung kỳ); lời thoại nối nhau nhưng KHÔNG dùng `next` (`chuoi-truyen.test.ts` chỉ cho `next` trong chuỗi chính). KHÔNG bắt buộc, chỉ nhận được khi đã tới Mị Ảnh Trạm.
  // exp theo sàn / trần việc phụ (kim-dan-world.test.ts): Trúc Cơ 100 (sàn 2 % thanh sơ kỳ = 88; Trúc Cơ tổng 609 + 100 = 709 <= trần 5 % = 763), Kim Đan 1.000 + 1.150
  // (sàn 960 / 1.104; Kim Đan tổng 6.000 + 2.150 = 8.150 <= trần 5 % = 8.334). Kỳ ngộ Hồ Lâm Hải CHƯA làm vì không còn chỗ trong trần (Trúc Cơ 54, Kim Đan 184 exp).
  // Lời thoại mượn mô tả quái của nguồn VKTT (`enemy.ngan_ho`, `enemy.hong_diep_ho`, `enemy.ngu_vi_yeu_ho`, `enemy.van_tuong_ho_vuong`; NGUON_NOI_DUNG mục 3), viết lại Tiên Giới, KHÔNG chữ Hán.
  {
    id: "mi_anh_tieng_cuoi",
    title: "Tiếng cười dưới trăng",
    giver: "tram_truong_mi_anh",
    desc: "Việc phụ (không bắt buộc): Cung Vọng Nguyệt cần da cáo bạc để vá cờ hiệu của trạm. Hạ 8 Ngân Hồ, mang về 4 tấm Da Hồ Lâm Hải.",
    steps: [
      { kind: "kill", monster: "ngan_ho", count: 8 },
      { kind: "collect", itemId: "da_ho_lam_hai", count: 4 },
    ],
    rewards: { exp: 100, items: [{ itemId: "hoi_huyet_dan", qty: 3 }] },
    minRealm: { realm: 2, tier: 0 },
    talk: {
      offer: [
        "Đêm nào ngoài rìa rừng cũng có tiếng cười như nữ nhân gọi tên người. Là Ngân Hồ: lông bạc dưới trăng như sương, hóa người ở đầu cầu, đến khi đuôi lòi ra mới biết.",
        "Hạ tám con, lột lấy bốn tấm da mang về. Thấy ai gọi tên mình thì đừng quay lại.",
      ],
      progress: [
        "Ngân Hồ ở rìa rừng gần trạm. Chúng hay đi đôi, đánh con này thì con kia rình sau lưng.",
      ],
      complete: [
        "Da còn ấm, lông bạc chưa rụng. Cờ hiệu của trạm vá xong rồi, cầm ít đan phòng thân.",
        "Nếu ngươi lên Kim Đan, quay lại: có việc Mật Hồ ta chưa dám nhờ người dưới đó.",
      ],
    },
  },
  {
    id: "mi_anh_mat_ho",
    title: "Mật Hồ khử mị khí",
    giver: "tram_truong_mi_anh",
    desc: "Việc phụ (không bắt buộc): trạm hết thuốc khử mị khí cho lính gác. Đạt Kim Đan, hạ 8 Hồng Diệp Hồ, mang về 3 Mật Hồ.",
    steps: [
      { kind: "kill", monster: "hong_diep_ho", count: 8 },
      { kind: "collect", itemId: "mat_ho", count: 3 },
    ],
    rewards: { exp: 1000, items: [{ itemId: "dai_hoi_huyet_dan", qty: 2 }] },
    minRealm: { realm: 3, tier: 0 },
    talk: {
      offer: [
        "Lính gác đêm qua có hai người nghe tiếng gọi rồi bước ra khỏi vòng đèn. Mật Hồ khử được mị khí, uống một giọt là tỉnh.",
        "Hồng Diệp Hồ nằm giữa đống lá, lá quanh nó cháy âm ỉ không khói. Hạ tám con, lấy ba bóng mật, đừng làm vỡ.",
      ],
      progress: [
        "Hồng Diệp Hồ nằm sâu hơn rìa rừng, đòn nặng. Thấy lá cháy mà không có lửa thì lùi lại, đánh từ xa.",
      ],
      complete: [
        "Mật còn nguyên, xanh vàng sẫm. Lính gác có thuốc rồi. Cầm lấy đan, ngươi đáng được nhiều hơn thế.",
        "Bà Diệp ở quán trà bên kia có chuyện muốn nhờ ngươi. Chuyện ấy ta không dám dính vào.",
      ],
    },
  },
  {
    id: "mi_anh_nguoi_deo_mat",
    title: "Lời của người đeo mặt",
    giver: "ba_tra_mi_anh",
    desc: "Việc phụ (không bắt buộc): Bà Diệp muốn biết kẻ lạ từng ngồi quán trà là ai. Đạt Kim Đan trung kỳ, hạ 8 Ngũ Vĩ Yêu Hồ, mang về 2 Châu Mị Hồ.",
    steps: [
      { kind: "kill", monster: "ngu_vi_yeu_ho", count: 8 },
      { kind: "collect", itemId: "chau_mi_ho", count: 2 },
    ],
    rewards: { exp: 1150, items: [{ itemId: "dai_hoi_linh_dan", qty: 2 }] },
    minRealm: { realm: 3, tier: 1 },
    talk: {
      offer: [
        "Có kẻ thề thấy một người lạ mặt ngồi uống trà ở quán này, chén vừa cạn đã không còn ai. Bà già rót trà cả đời, chưa thấy khách nào đi mà không để dấu chân.",
        "Người ta bảo Ngũ Vĩ Yêu Hồ giữ năm gương mặt, nói chuyện bằng giọng của kẻ mình quen. Hạ tám con, mang về hai hạt Châu Mị Hồ. Bà muốn nhìn xem trong hạt ấy có gương mặt nào quen không.",
      ],
      progress: [
        "Ngũ Vĩ Yêu Hồ ở sâu trong rừng. Nó nói bằng giọng người quen thì ngươi đừng đáp: cứ đánh.",
      ],
      complete: [
        "Hạt châu hồng tía, ánh lên rồi tối xuống như hơi thở. Bà không dám nhìn lâu. Có gương mặt nào đó trong ấy mà bà tưởng mình đã quên.",
        "Thôi, cầm lấy đan. Kẻ ngồi uống trà ấy, bà sẽ không hỏi thêm nữa.",
      ],
    },
  },
  // ---------- Việc phụ Liệt Hổ Hoang (Tranh Cường Trạm; #2496, mục 83) ----------
  // CHỈ MỘT việc (A chốt 23/12): trần việc phụ Hóa Thần 5 % còn 63.024, ba việc ở sàn 2 % cần >= 103.680. Hai việc còn lại chờ người dùng quyết nới trần.
  // Tổng việc phụ Hóa Thần 237.000 + 36.000 = 273.000 / 6.000.480 = 4,55 %.
  {
    id: "tranh_cuong_da_ho",
    title: "Tấm da đầu tiên",
    giver: "tram_truong_tranh_cuong",
    desc: "Việc phụ (không bắt buộc): Hoắc Thiết Sơn muốn biết ngươi có đáng đứng ở đất Hổ tộc không. Hạ 12 Hổ Ấu, mang về 4 tấm Hổ Bì.",
    steps: [
      { kind: "kill", monster: "ho_au", count: 12 },
      { kind: "collect", itemId: "ho_bi", count: 4 },
    ],
    rewards: { exp: 36000, items: [{ itemId: "thuong_hoi_huyet_dan", qty: 4 }] },
    minRealm: { realm: 5, tier: 0 },
    talk: {
      offer: [
        "Người mới tới trạm này ai cũng nói mình mạnh. Hổ tộc không nghe lời nói, ta cũng vậy.",
        "Hạ mười hai con Hổ Ấu ở rìa rừng, mang về bốn tấm da. Nó còn non mà đã biết gồng mình rồi lao, đừng đứng thẳng trước mặt nó.",
      ],
      progress: [
        "Hổ Ấu ở rìa rừng gần trạm. Thấy nó chùng chân xuống là sắp lao, né sang bên rồi hãy chém.",
      ],
      complete: [
        "Bốn tấm da, vằn còn rõ. Ngươi đủ sức đứng ở đất này. Cầm đan, rừng sâu còn nhiều thứ dữ hơn.",
      ],
    },
  },
];

export const QUEST_BY_ID: Record<string, QuestDef> = Object.fromEntries(
  QUESTS.map((q) => [q.id, q]),
);

/** Nhiệm vụ đứng trước (chuỗi `next`): phải xong nhiệm vụ trước mới nhận được nhiệm vụ sau */
export const QUEST_PREV: Record<string, string> = Object.fromEntries(
  QUESTS.filter((q) => q.next).map((q) => [q.next!, q.id]),
);

/** Số nhiệm vụ tối đa nhận cùng lúc */
export const MAX_ACTIVE_QUESTS = 8;

// ---------- Tiến độ ----------

export interface QuestProgress {
  id: string;
  /** Đang ở bước thứ mấy (0-based). Bằng steps.length nghĩa là đã làm hết các bước */
  step: number;
  /** Tiến độ của bước hiện tại: số quái đã hạ (kill), 1 nếu đã nói chuyện (talk), giây đã ngồi đả tọa (sit, cộng dồn); collect / reachRealm không dùng */
  count: number;
}

/** Ngữ cảnh của người chơi để tính trạng thái nhiệm vụ */
export interface QuestCtx {
  realm: number;
  tier: number;
  inv: Inventory;
}

/** Ngày theo giờ Việt Nam (UTC+7), dạng "2026-11-08": mốc làm mới nhiệm vụ lặp */
export function dayKey(ms: number): string {
  return new Date(ms + 7 * 3600_000).toISOString().slice(0, 10);
}

export function countItem(inv: Inventory, itemId: string): number {
  let n = 0;
  for (const s of inv) if (s?.itemId === itemId) n += s.qty;
  return n;
}

/** Bước đã đạt chưa. `count` là tiến độ đã lưu của bước đó. */
export function stepSatisfied(step: QuestStep, count: number, ctx: QuestCtx): boolean {
  switch (step.kind) {
    case "kill":
      return count >= step.count;
    case "talk":
      return count >= 1;
    case "collect":
      return countItem(ctx.inv, step.itemId) >= step.count;
    case "reachRealm":
      return stepOf(ctx.realm, ctx.tier) >= stepOf(step.realm, step.tier);
    case "sit":
      return count >= step.seconds;
  }
}

/** Tiến độ để hiển thị, vd { have: 3, need: 10 } */
export function stepProgress(
  step: QuestStep,
  count: number,
  ctx: QuestCtx,
): { have: number; need: number } {
  switch (step.kind) {
    case "kill":
      return { have: Math.min(count, step.count), need: step.count };
    case "talk":
      return { have: Math.min(count, 1), need: 1 };
    case "collect":
      return { have: Math.min(countItem(ctx.inv, step.itemId), step.count), need: step.count };
    case "reachRealm":
      return { have: stepSatisfied(step, count, ctx) ? 1 : 0, need: 1 };
    case "sit":
      return { have: Math.min(count, step.seconds), need: step.seconds };
  }
}

/**
 * Trả được nhiệm vụ chưa: đã qua hết các bước, và các bước collect vẫn còn đủ đồ trong túi
 * (lỡ vứt bớt đồ sau khi qua bước đó thì chưa trả được).
 */
export function questReady(def: QuestDef, prog: QuestProgress, ctx: QuestCtx): boolean {
  if (prog.step < def.steps.length) return false;
  return def.steps.every((s) => s.kind !== "collect" || stepSatisfied(s, 0, ctx));
}

/** Trạng thái sổ nhiệm vụ gửi cho client (tin nhắn `quests`) */
export interface QuestsMsg {
  active: QuestProgress[];
  /** Nhiệm vụ không lặp đã xong */
  done: string[];
  /** Nhiệm vụ lặp đã xong trong hôm nay */
  dailyDone: string[];
}

/** Nhận được nhiệm vụ này không */
export function canAccept(def: QuestDef, log: QuestsMsg, ctx: QuestCtx): boolean {
  if (log.active.some((a) => a.id === def.id)) return false;
  if (log.active.length >= MAX_ACTIVE_QUESTS) return false;
  if (def.daily ? log.dailyDone.includes(def.id) : log.done.includes(def.id)) return false;
  const prev = QUEST_PREV[def.id];
  if (prev && !log.done.includes(prev)) return false;
  if (def.minRealm && stepOf(ctx.realm, ctx.tier) < stepOf(def.minRealm.realm, def.minRealm.tier))
    return false;
  return true;
}

/** Ký hiệu trên đầu NPC: "?" có nhiệm vụ để trả, "!" có nhiệm vụ mới, "" không có gì */
export function npcMarker(npcId: string, log: QuestsMsg, ctx: QuestCtx): "?" | "!" | "" {
  for (const a of log.active) {
    const def = QUEST_BY_ID[a.id];
    if (def?.giver === npcId && questReady(def, a, ctx)) return "?";
  }
  return QUESTS.some((q) => q.giver === npcId && canAccept(q, log, ctx)) ? "!" : "";
}

// ---------- Tin nhắn client -> server ----------
export interface TalkMsg {
  npcId: string;
}
export interface QuestAcceptMsg {
  questId: string;
}
export interface QuestTurnInMsg {
  questId: string;
}
/**
 * Server -> client (chỉ chủ nhân vật), tin `questReward`: THƯỞNG THẬT vừa trao khi trả nhiệm vụ (QUYET_DINH_M3 mục 66, issue #1327).
 * Trước đây trả nhiệm vụ chỉ có toast "Hoàn thành: <tên>": tu vi cộng lặng lẽ, đồ vào túi lặng lẽ, người chơi không biết đã nhận gì.
 * Server gửi MỘT tin NGAY SAU khi trao thưởng (cùng lúc với `quests` / `inv`), bằng `questRewardMsg`; client vẽ bảng thưởng từ tin này,
 * KHÔNG tự tính từ `QuestDef.rewards` (tu vi thật đã nhân hệ số tông môn / thử nghiệm, nên khác số gốc).
 */
export interface QuestRewardMsg {
  questId: string;
  /** Tu vi THẬT đã cộng (sau hệ số tông môn / thử nghiệm), số nguyên >= 0; 0 = nhiệm vụ này không thưởng tu vi */
  exp: number;
  /** Linh thạch đã cộng, số nguyên >= 0; 0 = không có (hiện `QuestReward` chưa có Linh thạch: mục 66.4 của E / D có thể thêm) */
  coin: number;
  /** Vật phẩm đã vào túi (đúng thứ tự `QuestReward.items`); rỗng = không có */
  items: { itemId: string; qty: number }[];
}

/**
 * Dựng tin `questReward` từ định nghĩa nhiệm vụ và SỐ THẬT đã cộng. `exp` / `coin` là số server đã cộng vào người chơi (không phải số gốc trong dữ liệu);
 * giá trị không hợp lệ (âm, lẻ, NaN, vô hạn) hạ về 0 / làm tròn xuống thành số nguyên không âm để tin luôn hợp lệ. Vật phẩm được SAO CHÉP (không dùng chung object với bảng dữ liệu).
 */
export function questRewardMsg(def: QuestDef, exp: number, coin = 0): QuestRewardMsg {
  const whole = (n: number) => (Number.isFinite(n) && n > 0 ? Math.floor(n) : 0);
  return {
    questId: def.id,
    exp: whole(exp),
    coin: whole(coin),
    items: (def.rewards.items ?? []).map((i) => ({ itemId: i.itemId, qty: i.qty })),
  };
}

export interface QuestAbandonMsg {
  questId: string;
}
export interface TradeMsg {
  tradeId: string;
}

// ---------- Tin nhắn server -> client (chỉ gửi cho người đó) ----------
/**
 * Bấm lựa chọn thì client gửi tin nhắn tương ứng (questAccept / questTurnIn / trade) hoặc đóng hộp thoại.
 * "forge": client đóng hộp thoại và mở bảng rèn đồ của npcId (danh sách RECIPES có npcId đó).
 */
export type DialogAction =
  | { kind: "accept"; questId: string }
  | { kind: "turnIn"; questId: string }
  | { kind: "trade"; tradeId: string }
  /** `station` (#514): loại trạm để client vẽ tiêu đề / nút theo `CRAFT_STATIONS`; thiếu = `forge`, client cũ bỏ qua trường này */
  | { kind: "forge"; station?: CraftStation }
  /** Mở bảng cửa hàng của NPC này (`SHOP_BY_NPC` trong currency.ts); mua / bán đi qua tin `buy` / `sell` */
  | { kind: "shop" }
  /** Mở bí cảnh `dungeonId` cho đội (chỉ đội trưởng): bấm thì client gửi tin `dungeonOpen { dungeonId }` (dungeon.ts); server kiểm mọi điều kiện, docs/THIET_KE_BI_CANH.md */
  | { kind: "dungeon"; dungeonId: string }
  | { kind: "close" };

export interface DialogOption {
  label: string;
  action: DialogAction;
  /** Hiện nhưng không bấm được (vd thiếu nguyên liệu để đổi) */
  disabled?: boolean;
}

export interface DialogMsg {
  npcId: string;
  lines: string[];
  options: DialogOption[];
}
