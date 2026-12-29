// Đoạt xá — dữ liệu sự kiện DX-1 + DX-3 (QUYET_DINH_M3 mục 119, `docs/THIET_KE_THO_NGUYEN.md` mục 6.3 lát X4, #3407).
// Bảng `SuKienDoatXa[]` khai báo, khung luật ở `ky-ngo.ts` (kết cục KHÔNG được mất kiếp / tụt cảnh giới / lấy đồ; khung chung với kỳ ngộ dọc đường).
// Bật bằng cờ riêng `DOAT_XA` (mặc định tắt), chỉ số thức hải (Thần thức / Đạo tâm) chỉ có khi cờ này bật. Máy chủ (X3) nối bảng này vào runtime; client chỉ gửi mã lựa chọn.
// DX-1: ba sự kiện + chuỗi tàn hồn trong nhẫn, lấy nguyên văn từ bản sao Vạn Kiếp Tu Tiên (Asset nguồn 3), bỏ chữ Hán, trung tính tên riêng.
// DX-3: dấu hiệu báo trước (khen căn cốt, tặng đan, mời đêm) + lựa chọn né / gài thế — ý thể loại, KHÔNG lấy từ truyện khác.
// Mỗi sự kiện ghi một dòng ở `docs/NGUON_NOI_DUNG.md` mục 3. Quái trong `fight` hợp cảnh giới theo `MONSTER_REALM`, KHÔNG là trùm.
// KHUNG CHƯA CÓ: suy yếu (`weakenMs`) chưa làm (sự kiện dùng bị `supported` từ chối); trong trấn KHÔNG sinh quái đánh (khu an toàn). Các lựa chọn "né / đốt tinh huyết" dùng `requires` (thần thức / đạo tâm đủ thì mới thấy), KHÔNG gieo xúc xắc.
import { SuKienDoatXa } from "./doat-xa";

/** Cờ hiệu của chuỗi tàn hồn trong nhẫn: đeo nhẫn rồi mới tới bước tàn hồn thức tỉnh (`tan_hon_thuc_tinh` dùng `requiresFlag`). */
const FLAG_NHAN_CO = "dx_nhan_co_dai";

export const DOAT_XA_EVENTS: SuKienDoatXa[] = [
  // ===== DX-1: ba sự kiện sẵn của Vạn Kiếp + chuỗi nhẫn =====

  // ev.dc_nguyen_anh_doat_xa (bien_co/duong): đốm sáng xanh bám phi kiếm ba ngày, hoá bóng lão già nhục thân mục tìm thân xác mới. Canh 3-5 (Kim Đan → Hóa Thần).
  // fight quái bậc <= minRealm (thach_quy bậc 3): người ở đúng minRealm 3 (Kim Đan) phải đánh thắng được — xem ky-ngo.test.ts (#3518 review A).
  {
    id: "dx1_lao_quai_doat_xa_duong",
    title: "Lão quái đoạt xá",
    noi: "duong",
    minRealm: 3,
    maxRealm: 5,
    weight: 3,
    cooldownPlayMs: 120 * 60_000,
    oncePerLife: true,
    text: "Một đốm sáng xanh bám theo phi kiếm của ngươi đã ba ngày. Đêm nay nó hóa thành bóng một lão già, nhục thân đã mục, đang tìm một thân xác mới. Căn cơ không tệ, nó muốn mượn.",
    choices: [
      {
        id: "danh_tan_hon",
        label: "Đánh tan tàn hồn",
        // thach_quy (Thạch Quy, bậc Kim Đan 3): tàn hồn hóa hình, quái thường bậc <= minRealm để người Kim Đan đánh thắng (KHÔNG dùng cot_tuong bậc 4 — vượt minRealm).
        fight: { monsterId: "thach_quy" },
        ok: {
          log: "Bóng hồn tan, rơi lại một viên đại đan lão đã tích trữ mấy trăm năm. Thần thức ngươi sau trận này sáng rõ hơn.",
          itemId: "dai_hoi_huyet_dan",
          stat: { thanThuc: 2 },
        },
        fail: {
          log: "Lão chui vào thức hải, giằng co một hồi mới bị đẩy ra. Trong đầu ngươi còn sót tiếng lão khàn khàn rất lâu.",
        },
      },
      {
        // dao_tam +6 trong nguyên tác: đạo tâm đủ vững thì mới thấy lựa chọn giữ thức hải mà không đánh.
        id: "giu_thuc_hai",
        label: "Giữ chặt thức hải, phóng kiếm bỏ đi",
        requires: { stat: "daoTam", min: 30 },
        ok: {
          log: "Tâm ngươi như đá, tàn hồn bám không vào. Lão gào một tiếng rồi tắt dần trong gió, để lại phi kiếm của ngươi.",
          stat: { daoTam: 1 },
        },
      },
    ],
  },

  // ev.bc_lao_quai_doat_xa (bien_co/thanh_tran): tĩnh tọa trong khách phòng, âm hàn chui qua trán, thân thể khô đét ở phòng bên. Canh 4-5 (Nguyên Anh → Hóa Thần). Trong trấn → KHÔNG fight (khu an toàn).
  {
    id: "dx1_lao_quai_doat_xa_tran",
    title: "Lão quái đoạt xá",
    noi: "tran",
    minRealm: 4,
    maxRealm: 5,
    weight: 1,
    cooldownPlayMs: 150 * 60_000,
    text: "Ngươi đang tĩnh tọa thì một luồng âm hàn chui qua giữa trán. Giọng già khàn vang trong đầu: Thân xác tốt, lão phu ở nhờ. Thân thể khô đét của lão nằm ở phòng bên.",
    choices: [
      {
        id: "danh_tan_hon_tran",
        label: "Vận công đẩy tàn hồn ra",
        ok: {
          log: "Ngươi vận công ép luồng âm hàn lui. Túi trữ vật trên xác lão phòng bên giờ vô chủ, ngươi cầm lấy. Thức hải còn vang tiếng cười khàn rất lâu.",
          tuViPct: 1,
          coin: 4,
        },
      },
      {
        // than_thuc +8 trong nguyên tác: thần thức đủ cao thì đốt tinh huyết ép hắn ra sạch sẽ, không tổn thương.
        id: "dot_tinh_huyet",
        label: "Đốt tinh huyết ép hắn ra",
        requires: { stat: "thanThuc", min: 30 },
        ok: {
          log: "Tàn hồn rú lên, cháy rụi ngay trong thức hải. Chút ký ức tu luyện vụn vặt của lão trôi vào ngươi.",
          tuViPct: 1,
          stat: { thanThuc: 1 },
        },
      },
    ],
  },

  // ev.doat_xa (nhan_mach/su_mon): sư phụ mời về động phủ giữa đêm, đóng sập cửa, trận di hồn bừng sáng. Ý nguyên tác: NPC sư phụ thân tín phản bội. Khung KHÔNG có quan hệ NPC / giết NPC / thù địch → chỉ còn trận đánh + bỏ chạy, ghi lại cờ.
  {
    id: "dx1_su_phu_doat_xa",
    title: "Sư phụ đoạt xá",
    noi: "duong",
    minRealm: 4,
    maxRealm: 5,
    weight: 1,
    cooldownPlayMs: 180 * 60_000,
    oncePerLife: true,
    text: "Đồ nhi về núi, vi sư có một môn bí pháp muốn truyền. Cửa đá đóng sập. Dưới chân ngươi, trận pháp di hồn bừng sáng — sư phụ muốn chiếm lấy thân xác con.",
    choices: [
      {
        id: "pha_tran_danh",
        label: "Phá trận, đánh với sư phụ",
        // cot_tuong (Cốt Tượng, bậc Nguyên Anh 4): tàn hồn hóa hình, quái thường bậc <= minRealm 4 để người Nguyên Anh ở minRealm đánh thắng (KHÔNG dùng huyet_anh bậc 5 — vượt minRealm).
        fight: { monsterId: "cot_tuong" },
        ok: {
          log: "Trận pháp vỡ, ngươi đánh tan bóng hồn đoạt xá trong trận nhãn. Đây là lần đầu ngươi biết sư phụ của mình đã bị chiếm từ lâu.",
          stat: { thanThuc: 2 },
          setFlag: "dx1_bi_doat_xa",
        },
        fail: {
          log: "Trận pháp quấn chặt, ngươi bị đẩy văng ra, may còn rớt khỏi động phủ trước khi thần thức bị hút cạn.",
          setFlag: "dx1_bi_doat_xa",
        },
      },
      {
        id: "bo_chay",
        label: "Liều mạng bỏ chạy khỏi động phủ",
        ok: {
          log: "Ngươi liều mạng lao ra khỏi núi, mang theo vết thương và một mối nghi: người từng gọi là thầy có thể không còn là thầy nữa.",
          stat: { daoTam: 1 },
          setFlag: "dx1_bi_doat_xa",
        },
      },
    ],
  },

  // chain.nhan_co_tan_hon bước 1: ev.nhan_phat_sang (xuat_than/khoi_dau): nhẫn sắt gỉ nhặt ngoài ruộng bỗng phát sáng, giọng già nua vang trong đầu.
  {
    id: "dx1_nhan_co_phat_sang",
    title: "Chiếc nhẫn cũ",
    noi: "duong",
    minRealm: 1,
    maxRealm: 9,
    weight: 1,
    cooldownPlayMs: 120 * 60_000,
    oncePerLife: true,
    text: "Đêm ấy, chiếc nhẫn sắt gỉ ngươi nhặt được ngoài ruộng bỗng phát ra ánh sáng mờ. Một giọng nói già nua vang trong đầu: Cuối cùng cũng có người.",
    choices: [
      {
        id: "deo_nhan",
        label: "Đeo nhẫn vào tay",
        ok: {
          log: "Ngươi đeo nhẫn vào tay. Giọng nói kia vui mừng, hứa truyền thụ tâm đắc nếu ngươi chịu nghe. Một mối duyên kỳ lạ bắt đầu.",
          setFlag: FLAG_NHAN_CO,
          stat: { thanThuc: 1 },
        },
      },
      {
        id: "nem_nhan",
        label: "Ném nhẫn xuống sông",
        ok: {
          log: "Chiếc nhẫn chìm xuống dòng nước đen. Giọng nói kia chỉ kịp thở dài một tiếng rồi tắt hẳn, để lại dòng sông yên ả.",
        },
      },
    ],
  },

  // chain.nhan_co_tan_hon bước 2: ev.tan_hon_thuc_tinh (xuat_than/khoi_dau): tàn hồn trong nhẫn hồi phục, xưng Nguyên Anh tu sĩ bị đoạt xá năm xưa, hứa truyền thụ nếu giúp tìm thân xác mới. requiresFlag: chỉ tới sau khi đeo nhẫn.
  {
    id: "dx1_tan_hon_thuc_tinh",
    title: "Tàn hồn thức tỉnh",
    noi: "duong",
    minRealm: 1,
    maxRealm: 9,
    weight: 1,
    cooldownPlayMs: 150 * 60_000,
    oncePerLife: true,
    requiresFlag: FLAG_NHAN_CO,
    text: "Tàn hồn trong nhẫn đã hồi phục đôi chút. Lão xưng là một Nguyên Anh tu sĩ bị đoạt xá năm xưa, hứa truyền thụ tâm đắc nếu ngươi giúp lão tìm thân xác mới.",
    choices: [
      {
        id: "dong_y_giup",
        label: "Đồng ý giúp lão",
        ok: {
          log: "Ngươi hứa giúp lão tìm thân xác. Lão truyền cho ngươi chút tâm đắc tu luyện, ngươi cảm ngộ được một phần.",
          tuViPct: 1,
        },
      },
      {
        // than_thuc >= 25 trong nguyên tác: thần thức đủ cao thì phong ấn tàn hồn, thu lợi thần thức.
        id: "phong_an",
        label: "Dùng thần thức phong ấn tàn hồn",
        requires: { stat: "thanThuc", min: 25 },
        ok: {
          log: "Ngươi dùng thần thức phong ấn tàn hồn vào nhẫn. Lão im lặng, và ngươi cảm thấy thần thức mình vững vàng hơn.",
          stat: { thanThuc: 2 },
        },
      },
      {
        id: "im_lang",
        label: "Im lặng, chưa trả lời",
        ok: {
          log: "Ngươi im lặng chưa trả lời. Tàn hồn trong nhẫn cũng im theo, chờ ngày ngươi quyết định.",
        },
      },
    ],
  },

  // ===== DX-3: dấu hiệu báo trước + lựa chọn né / gài thế =====

  // DX-3a: kẻ lạ khen căn cốt, tặng đan quý — dấu hiệu muốn chiếm thân xác. Dấu hiệu luôn hiện; thần thức cao thì thấy gợi ý nhìn rõ hơn.
  {
    id: "dx3_khen_can_cot_tang_dan",
    title: "Người lạ khen căn cốt",
    noi: "duong",
    minRealm: 2,
    maxRealm: 5,
    weight: 2,
    cooldownPlayMs: 120 * 60_000,
    signs: [
      "Một kẻ lạ mặt tới gần, khen ngợi căn cốt của ngươi hết lời.",
      "Kẻ đó tặng ngươi một viên đan quý, thúc giục dùng ngay.",
    ],
    hint: {
      minThanThuc: 25,
      text: "Thần thức cảnh báo: lời khen và món quà quá mức thân tình thường là cạm bẫy đoạt xá.",
    },
    text: "Một kẻ lạ mặt tới gần, khen căn cốt của ngươi là thiên hạ hiếm có, rồi rút ra một viên đan quý mời dùng ngay. Hắn vội vàng quá mức.",
    choices: [
      {
        id: "ne",
        label: "Từ chối rồi rời đi",
        ok: {
          log: "Ngươi từ chối viên đan và rời đi. Sau đó mới biết kẻ đó là tàn hồn tìm thân xác, đã chiếm được một người nhận quà khác.",
          stat: { daoTam: 1 },
        },
      },
      {
        id: "gai_the",
        label: "Giả nhận đan, gài thế tra hỏi",
        fight: { monsterId: "ho" },
        ok: {
          log: "Ngươi giả nhận đan, dắt kẻ lạ vào chỗ khuất rồi bộc lộ thần thức tra hỏi. Tàn hồn bị bắt quả tang, tan thành khói.",
          stat: { thanThuc: 1 },
          coin: 2,
        },
        fail: {
          log: "Kẻ lạ phát hiện ngươi đã nghi, giãy giụa bỏ chạy vào bóng tối. Ngươi không đuổi theo, chỉ ghi nhớ dung mạo.",
        },
      },
    ],
  },

  // DX-3b: người quen mời đêm vào động phủ riêng — dấu hiệu mai phục đoạt xá. Dấu hiệu luôn hiện; thần thức cao thì thấy gợi ý.
  {
    id: "dx3_moi_dem",
    title: "Lời mời đêm",
    noi: "duong",
    minRealm: 3,
    maxRealm: 5,
    weight: 2,
    cooldownPlayMs: 120 * 60_000,
    signs: [
      "Một người quen bất ngờ mời ngươi tới động phủ riêng lúc nửa đêm.",
      "Lời mời gấp gáp, không nói rõ việc.",
    ],
    hint: {
      minThanThuc: 30,
      text: "Thần thức cảnh báo: lời mời đêm vào nơi riêng biệt là dấu hiệu thường thấy của bẫy đoạt xá.",
    },
    text: "Một người quen bất ngờ sai người đưa tin: mời ngươi tới động phủ của hắn lúc nửa đêm, việc hệ trọng không thể nói giữa ban ngày.",
    choices: [
      {
        id: "ne_dem",
        label: "Không đến, sai người khác thay",
        ok: {
          log: "Ngươi không đến, tìm cớ khác. Đêm đó động phủ của kẻ mời phát ra âm thanh kỳ lạ — có người đã vào thay ngươi.",
          stat: { daoTam: 1 },
        },
      },
      {
        id: "gai_the_dem",
        label: "Đến trước, đặt phòng thủ rồi mới vào",
        fight: { monsterId: "doc_thiem" },
        ok: {
          log: "Ngươi đến trước, âm thầm đặt phòng thủ rồi mới bước vào. Trận pháp di hồn vừa bừng sáng đã bị ngươi phá tan, bắt quả tang kẻ muốn đoạt xá.",
          stat: { thanThuc: 2 },
        },
        fail: {
          log: "Phòng thủ của ngươi chưa kịp xong, đối phương ra tay trước. Ngươi bị thương nặng, phải rút lui.",
        },
      },
    ],
  },
];
