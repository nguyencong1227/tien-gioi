// Kỳ ngộ dọc đường — dữ liệu sự kiện (QUYET_DINH_M3 mục 121 B1 lát 4, #3429; `docs/THIET_KE_DOT_5.md` mục B1).
// Bảng `SuKienKyNgo[]` khai báo, khung luật ở `ky-ngo.ts` (kết cục KHÔNG được mất kiếp / tụt cảnh giới / lấy đồ).
// Nguồn: `encounters/hanh_dong`, `di_bao`, `di_tich` của bản sao Vạn Kiếp Tu Tiên (Asset nguồn 3), bỏ chữ Hán, KHÔNG lấy nội dung hợp hoan / khêu gợi.
// Mỗi sự kiện ghi một dòng ở `docs/NGUON_NOI_DUNG.md` mục 3. Quái trong `fight` hợp cảnh giới theo `MONSTER_REALM`.
// Lô 1 (dưới đây) nhập trực tiếp; lô 2 (mục 137.4) để trong tệp riêng `ky-ngo-dot2.ts` rồi gộp vào danh sách chung
// để KHÔNG đụng Dev E — xem comment đầu tệp đó.
import { SuKienKyNgo } from "./ky-ngo";
import { KY_NGO_DOT2 } from "./ky-ngo-dot2";
import { KY_NGO_DOT3 } from "./ky-ngo-dot3";
import { KY_NGO_DOT4 } from "./ky-ngo-dot4";

export const KY_NGO_EVENTS: SuKienKyNgo[] = [
  {
    id: "ky_ngo_bia_da_cut_dau",
    title: "Bia đá cụt đầu",
    noi: "duong",
    minRealm: 1,
    maxRealm: 5,
    weight: 3,
    cooldownPlayMs: 60 * 60_000,
    text: "Giữa phế tích có tấm bia gãy mất đầu, mặt bia kín chữ cổ. Đọc được vài dòng thì là chuyện thời đại địa còn liền một khối, trước khi thế giới này chìm xuống biển.",
    choices: [
      {
        id: "chep",
        label: "Chép lại lời bia",
        ok: {
          log: "Bia kể thuở xưa mặt đất chìm thành biển, người sống sót chạy ra hai bờ. Chép xong thì trời đã tối, trong lòng nặng trĩu.",
          tuViPct: 0.5,
        },
      },
      {
        id: "di_qua",
        label: "Đi qua",
        ok: { log: "Ngươi gấp tay lại, bước tiếp trên con đường bụi." },
      },
    ],
  },
  {
    id: "ky_ngo_ngoc_gian_vo",
    title: "Ngọc giản vỡ",
    noi: "duong",
    minRealm: 1,
    maxRealm: 5,
    weight: 3,
    cooldownPlayMs: 60 * 60_000,
    text: "Dưới lớp gạch vụn lấp lánh mấy mảnh ngọc giản vỡ, mảnh nào cũng còn vài câu khẩu quyết. Ghép đủ có khi thành nguyên một bộ công pháp.",
    choices: [
      {
        id: "ghep",
        label: "Ghép từng mảnh",
        ok: {
          log: "Mấy mảnh vỡ không khớp nhau, chỉ đủ đọc lờ mờ một khẩu quyết. Ngươi ghi lại rồi đi, hy vọng mai gặp mảnh còn lại.",
        },
      },
      {
        id: "ban",
        label: "Gói mảnh mang bán",
        ok: {
          log: "Tiệm đồ cổ trả ít linh thạch, coi như ngọc vụn. Ngươi đếm tiền rồi rời phố.",
          coin: 3,
        },
      },
      {
        id: "bo_lai",
        label: "Bỏ lại",
        ok: { log: "Ngươi bước qua, để mấy mảnh ngọc ở lại dưới bụi." },
      },
    ],
  },
  {
    id: "ky_ngo_dao_boi_di_tich",
    title: "Đào bới di tích",
    noi: "duong",
    minRealm: 1,
    maxRealm: 5,
    weight: 4,
    cooldownPlayMs: 60 * 60_000,
    text: "Gạch vụn ở phế tích lún xuống thành một lối dốc, dưới đất lộ mái vòm của tòa điện cũ. Hơi lạnh bốc lên, mùi đất ẩm lẫn mùi xác.",
    choices: [
      {
        id: "xuong",
        label: "Xuống lối dốc",
        fight: { monsterId: "tho" },
        ok: {
          log: "Trong mộ có một bộ hài cốt ngồi dựa tường, tay còn nắm nửa quyển sách rách. Ngươi để lại quyển sách đó, chỉ nhặt vài viên linh thạch và một viên đan hồi linh, rồi lấp mộ cho yên.",
          coin: 2,
          itemId: "hoi_linh_dan",
        },
        fail: {
          log: "Lực bất tòng tâm, ngươi bị đẩy lên khỏi lối dốc, thở hổn hển mà không dám xuống lần nữa.",
        },
      },
      {
        id: "lap",
        label: "Lấp lại, đi tiếp",
        ok: { log: "Ngươi đào đất lấp lại lối xuống, rảo bước đi xa." },
      },
    ],
  },
  {
    id: "ky_ngo_cam_che_tan",
    title: "Cấm chế tàn",
    noi: "duong",
    minRealm: 1,
    maxRealm: 5,
    weight: 3,
    cooldownPlayMs: 60 * 60_000,
    text: "Một hộp đá nằm giữa vòng phù văn tắt dở, chữ lúc sáng lúc tắt như đèn sắp cạn dầu. Bước vào lúc chữ sáng là bị đánh văng.",
    choices: [
      {
        id: "canh",
        label: "Canh lúc phù tắt mà vào",
        ok: {
          log: "Ngươi bước vào đúng nhịp phù tắt, mở hộp đá lấy được một viên đan hồi linh. Phù văn quanh đó rồi cũng tàn hẳn.",
          itemId: "hoi_linh_dan",
          tuViPct: 0.3,
        },
      },
      {
        id: "roi",
        label: "Rời đi",
        ok: { log: "Ngươi lùi lại, để vòng phù tự tàn theo thời gian." },
      },
    ],
  },
  {
    id: "ky_ngo_hop_ba_khoa",
    title: "Hộp ba khóa",
    noi: "duong",
    minRealm: 4,
    maxRealm: 5,
    weight: 2,
    cooldownPlayMs: 90 * 60_000,
    text: "Hộp đồng đào lên ở phế tích có ba ổ khóa, mỗi ổ một lớp cấm chế. Hai kẻ buôn cũng muốn hộp này; một kẻ đề nghị rút thăm chia đôi.",
    choices: [
      {
        id: "rut",
        label: "Rút thăm chia đôi",
        ok: {
          log: "Ngươi rút trúng nửa hộp, mang về được vài viên linh thạch. Hai kẻ kia cãi nhau mãi rồi cũng tan.",
          coin: 5,
        },
      },
      {
        id: "gan",
        label: "Giành cả hộp",
        fight: { monsterId: "han_lang" },
        ok: {
          log: "Đánh ngã hai kẻ, ngươi ôm hộp đi. Trong hộp là một viên đan hồi huyết.",
          itemId: "hoi_huyet_dan",
          coin: 3,
        },
        fail: { log: "Hai kẻ hợp lực đánh trả, ngươi trọng thương phải bỏ hộp mà chạy." },
      },
    ],
  },
  {
    id: "ky_ngo_vay_rong_giao",
    title: "Vảy rồng Giao tộc",
    noi: "duong",
    minRealm: 5,
    maxRealm: 5,
    weight: 1,
    cooldownPlayMs: 120 * 60_000,
    text: "Dưới hồ băng sâu nhất, một con giao hoàng nằm ngủ. Giữa ngực nó có mảng vảy xám như đá — vảy tổ tiên rồng. Kẻ ngoài muốn lấy thì phải đánh ngã vua của chúng.",
    choices: [
      {
        id: "chien",
        label: "Khiêu chiến giao hoàng",
        fight: { monsterId: "da_lang" },
        ok: {
          log: "Ngươi đánh ngã giao hoàng, bứt được một mảng vảy tổ tiên rồi để lại — vảy ấy là tín vật của cả một tộc, không nên mang đi. Mặt hồ băng tan dần như thở ra, linh khí tỏa ra giúp ngươi cảm ngộ thêm.",
          tuViPct: 1,
          coin: 3,
        },
        fail: {
          log: "Sức không đủ, ngươi bị hất văng khỏi mặt hồ băng, may còn giữ được hơi thở.",
        },
      },
      {
        id: "lui",
        label: "Cúi đầu rồi lui",
        ok: {
          log: "Ngươi cúi đầu trước vảy tổ, lùi khỏi hồ băng. Trong lòng nhẹ nhõm như vừa tránh một kiếp.",
        },
      },
    ],
  },
  {
    id: "ky_ngo_ke_dao_trom",
    title: "Kẻ đào trộm",
    noi: "duong",
    minRealm: 1,
    maxRealm: 3,
    weight: 3,
    cooldownPlayMs: 60 * 60_000,
    text: "Dưới đất có tiếng cuốc. Một kẻ gầy đang lôi đồ từ huyệt cổ, thấy người thì vung cuốc chắn trước miệng hố, mắt đỏ ngầu như đói lâu.",
    choices: [
      {
        id: "danh_duoi",
        label: "Đánh đuổi hắn",
        fight: { monsterId: "lang" },
        ok: {
          log: "Ngươi đánh ngã kẻ trộm, nó bỏ chạy xuống hố để lại vài viên linh thạch. Ngươi nhặt lấy rồi lấp lại huyệt cho yên phần người chết.",
          coin: 2,
        },
        fail: {
          log: "Hắn nhân lúc ngươi hở chiêu lẩn vào hố tối, ngươi không dám xuống đuổi, chỉ còn nghe tiếng cuốc thưa dần.",
        },
      },
      {
        id: "doi_chia",
        label: "Đòi chia phần",
        ok: {
          log: "Nó càu nhàu, dúi cho ngươi hai viên linh thạch rồi ôm đồ chui vào bóng tối. Ngươi coi như mua sự yên ổn.",
          coin: 2,
        },
      },
      {
        id: "lam_ngo",
        label: "Làm ngơ đi qua",
        ok: { log: "Ngươi bước qua, để tiếng cuốc vẫn đều đều dưới đất." },
      },
    ],
  },
  {
    id: "ky_ngo_mo_gio",
    title: "Mộ gió",
    noi: "duong",
    minRealm: 1,
    maxRealm: 3,
    weight: 2,
    cooldownPlayMs: 60 * 60_000,
    text: "Một nấm mộ không hài cốt, bia khắc tên một người chết trận nơi xa. Đêm xuống, bên bia có bóng người mặc giáp đứng nhìn về một hướng, như vẫn canh chừng.",
    choices: [
      {
        id: "thap_huong",
        label: "Thắp hương khấn hộ",
        ok: {
          log: "Ngươi thắp hương khấn hộ. Bóng giáp cúi đầu với ngươi rồi tan vào sương. Sáng ra lòng ngươi nhẹ hẳn, như vừa trả được một món nợ vô hình.",
          tuViPct: 0.5,
        },
      },
      {
        id: "dao_mo",
        label: "Đào mộ tìm đồ tùy táng",
        fight: { monsterId: "lang" },
        ok: {
          log: "Lưỡi xẻng vừa chạm nắp hòm, bóng giáp quay đầu lại. Ngươi đánh tan nó, trong hòm chỉ còn vài viên linh thạch và một dòng bia nhắc người chết chết trận nơi xa.",
          coin: 2,
        },
        fail: {
          log: "Bóng giáp quay đầu, uy áp khiến ngươi lùi lại. Ngươi để nấm mộ yên nghỉ, rảo bước đi xa.",
        },
      },
      {
        id: "di_tiep",
        label: "Đi tiếp",
        ok: { log: "Ngươi đi tiếp, để bóng giáp vẫn đứng canh nấm mộ không người." },
      },
    ],
  },
  {
    id: "ky_ngo_bai_kiem_gay",
    title: "Bãi kiếm gãy",
    noi: "duong",
    minRealm: 1,
    maxRealm: 5,
    weight: 2,
    cooldownPlayMs: 60 * 60_000,
    text: "Đất lẫn đầy mảnh kiếm rỉ, cắm nghiêng như cỏ. Thanh nào cũng gãy đúng ở mũi, như cùng đâm vào một thứ rất cứng, rồi tan tác khắp bãi.",
    choices: [
      {
        id: "nhac_kiem",
        label: "Nhặt một thanh xem kỹ",
        ok: {
          log: "Chuôi kiếm khắc niên hiệu đời Đoạn Thiên. Người xưa nói đây là chỗ kiếm của liên quân rơi xuống trong một trận đã quên. Ngươi ghi lại rồi đi.",
          tuViPct: 0.5,
        },
      },
      {
        id: "ngoi_giua",
        label: "Ngồi giữa bãi kiếm",
        ok: {
          log: "Ngồi giữa bãi kiếm, kiếm ý tàn trong đám sắt rỉ cứa vào thần thức, đau mà sáng ra. Ngươi ghi lại một chút cảm ngộ trước khi rời đi.",
          tuViPct: 1,
        },
      },
      {
        id: "di_vong",
        label: "Đi vòng qua",
        ok: { log: "Ngươi đi vòng qua bãi kiếm, không dám đụng vào sắt rỉ." },
      },
    ],
  },
  {
    id: "ky_ngo_den_truong_minh",
    title: "Đèn trường minh",
    noi: "duong",
    minRealm: 2,
    maxRealm: 5,
    weight: 2,
    cooldownPlayMs: 90 * 60_000,
    text: "Trong điện tối có ngọn đèn đồng vẫn cháy, không biết ai châm từ bao giờ. Dưới đèn khắc một dòng: kẻ thổi tắt đèn thì ở lại thay đèn.",
    choices: [
      {
        id: "canh_den",
        label: "Ngồi canh đèn",
        ok: {
          log: "Ngươi ngồi canh đèn. Ngọn lửa lớn lên, soi rõ bích họa trên vách, một người tóc bạc ngày xưa cũng ngồi đây. Lòng ngươi tĩnh lại như nước.",
          tuViPct: 1,
        },
      },
      {
        id: "thoi_tat",
        label: "Thổi tắt đèn",
        ok: {
          log: "Ngươi thổi tắt đèn. Bóng tối ập xuống, có tiếng ai thở phào. Góc điện hiện ra bộ xương ngồi xếp bằng, tan thành bụi theo hơi thở ấy.",
          tuViPct: 0.5,
        },
      },
      {
        id: "lui_ra",
        label: "Lặng lẽ lui ra",
        ok: { log: "Ngươi lui ra, để ngọn đèn vẫn cháy một mình trong điện tối." },
      },
    ],
  },
  {
    id: "ky_ngo_thu_chua_gui",
    title: "Lá thư chưa gửi",
    noi: "duong",
    minRealm: 1,
    maxRealm: 5,
    weight: 2,
    cooldownPlayMs: 60 * 60_000,
    text: "Một bộ hài cốt ngồi tựa cột điện, ôm chặt ống trúc niêm sáp. Ngoài ống đề gửi con trai. Lá thư chưa kịp gửi, qua bao nhiêu năm vẫn còn đó.",
    choices: [
      {
        id: "mang_thu_di_tim",
        label: "Mang thư đi tìm người nhận",
        ok: {
          log: "Ngươi mang thư đi tìm người nhận. Mấy tháng sau gặp được, lão đọc xong ngồi lặng cả buổi, rồi giữ ngươi lại ăn một bữa cơm nóng. Lòng ngươi nhẹ bẫng.",
          tuViPct: 0.5,
        },
      },
      {
        id: "boc_doc",
        label: "Bóc thư ra đọc",
        ok: {
          log: "Thư dặn con chỗ chôn hũ linh thạch dưới gốc tùng sau điện. Ngươi đào lên, giữ lấy, còn lá thư để lại bên bộ xương cho tròn chữ tín.",
          coin: 2,
        },
      },
      {
        id: "de_lai",
        label: "Để thư lại chỗ cũ",
        ok: { log: "Ngươi để lá thư lại chỗ cũ, hy vọng có người đến đón nó về." },
      },
    ],
  },
  {
    id: "ky_ngo_khoi_cho_lenh",
    title: "Khôi lỗi đòi lệnh bài",
    noi: "duong",
    minRealm: 2,
    maxRealm: 4,
    weight: 3,
    cooldownPlayMs: 60 * 60_000,
    text: "Một khôi lỗi quỳ một gối trước cửa kho, rêu phủ tới vai. Thấy người, nó ngẩng đầu, giọng như đá cọ đá: Lệnh bài đâu? Không có lệnh, không được qua.",
    choices: [
      {
        id: "bao_tong_mon_diet",
        label: "Bảo nó tông môn đã diệt",
        ok: {
          log: "Ngươi nói tông môn nó đã diệt hàng trăm năm. Nó ngồi im rất lâu, rồi tự mở bụng tháo lõi ra đưa cho ngươi, ánh sáng trong mắt tắt dần như được giải thoát.",
          tuViPct: 1,
        },
      },
      {
        id: "gia_nguoi_tong_cu",
        label: "Giả làm người tông cũ",
        ok: {
          log: "Ngươi đọc lại đúng mấy câu khắc trên cửa như đọc lệnh. Nó đứng dậy mở kho, trong còn ít linh thạch chưa ai động tới.",
          coin: 3,
        },
      },
      {
        id: "lui_di",
        label: "Lui đi",
        ok: { log: "Ngươi lui ra, để khôi lỗi vẫn quỳ một gối trước cửa kho bụi rêu." },
      },
    ],
  },
  {
    id: "ky_ngo_tran_phap_cu",
    title: "Trận pháp cũ",
    noi: "duong",
    minRealm: 3,
    maxRealm: 4,
    weight: 3,
    cooldownPlayMs: 60 * 60_000,
    text: "Sân phế tích lát đá thành trận đồ, trận nhãn ở giữa vẫn rỉ linh khí. Một khôi lỗi đứng cạnh, giơ tay chắn mỗi khi có người bước vào.",
    choices: [
      {
        id: "ha_khoi_ngoi_tran",
        label: "Hạ khôi lỗi, ngồi vào trận nhãn",
        fight: { monsterId: "doc_thiem" },
        ok: {
          log: "Khôi lỗi gãy rời từng khớp. Ngươi ngồi vào trận nhãn, linh khí rỉ vào kinh mạch suốt một đêm, rồi đứng dậy với một chút cảm ngộ mới.",
          tuViPct: 1,
        },
        fail: {
          log: "Khôi lỗi đẩy ngươi văng ra khỏi trận nhãn, đầu óc choáng váng, phải tìm đường lui.",
        },
      },
      {
        id: "do_duong",
        label: "Dò đường đi trong trận",
        ok: {
          log: "Ngươi bước theo trận đồ tới trận nhãn, khôi lỗi không nhúc nhích. Ngồi một canh giờ, linh khí thấm đầy kinh mạch.",
          tuViPct: 0.5,
        },
      },
      {
        id: "lui_ra",
        label: "Lui ra ngoài sân",
        ok: { log: "Ngươi lui ra, để trận pháp cũ vẫn rỉ linh khí một mình." },
      },
    ],
  },
  {
    id: "ky_ngo_nguoi_hoa_da",
    title: "Người hóa đá",
    noi: "duong",
    minRealm: 3,
    maxRealm: 5,
    weight: 2,
    cooldownPlayMs: 90 * 60_000,
    text: "Trong thạch thất có pho tượng người ngồi xếp bằng, mặt nhăn lại như đang chịu đau. Bệ khắc tên một tu sĩ và một dòng: phá cảnh ba trăm năm chưa xong. Mắt tượng còn đảo theo ngươi.",
    choices: [
      {
        id: "doc_loi_khac",
        label: "Đọc lời khắc quanh bệ",
        ok: {
          log: "Quanh bệ khắc lại từng lần hắn phá cảnh, lần nào cũng hỏng ở cùng một chỗ. Ngươi ghi nhớ chỗ đó, lòng thêm một phần tỉnh ngộ về bước đệm của người đi trước.",
          tuViPct: 1,
        },
      },
      {
        id: "truy_linh_luc",
        label: "Truyền linh lực giúp hắn",
        ok: {
          log: "Ngươi truyền chút linh lực giúp hắn. Đá nứt từ đỉnh đầu xuống, hắn thở ra một hơi dài, mỉm cười rồi hóa bụi, để lại trong tay ngươi chút cảm ngộ còn ấm.",
          tuViPct: 1,
        },
      },
      {
        id: "lui_ra",
        label: "Lui ra",
        ok: { log: "Ngươi lui ra, không dám làm động pho tượng đang chịu đau." },
      },
    ],
  },
  {
    id: "ky_ngo_quan_tai_xich",
    title: "Quan tài xích sắt",
    noi: "duong",
    minRealm: 5,
    maxRealm: 5,
    weight: 3,
    cooldownPlayMs: 90 * 60_000,
    text: "Trong hầm có cỗ quan tài quấn chín vòng xích sắt, đã rỉ đứt hai vòng. Nắp quan thỉnh thoảng nảy lên, bên trong có tiếng móng cào gỗ đều đều.",
    choices: [
      {
        id: "mo_nap",
        label: "Mở nắp, diệt nó",
        fight: { monsterId: "cuong_thi" },
        ok: {
          log: "Xác trong quan nằm im hẳn. Dưới gối nó có hộp đồ tùy táng, trong còn một bình hồi huyết đan. Ngươi lấy đi, lấp hầm lại cho yên.",
          itemId: "hoi_huyet_dan",
        },
        fail: {
          log: "Nắp quan bật lên, một cỗ thi thể vươn tay chụp lấy, ngươi phải rút lui ra khỏi hầm.",
        },
      },
      {
        id: "quan_xich",
        label: "Quấn lại xích",
        ok: {
          log: "Ngươi kéo căng xích, buộc lại hai vòng đứt. Tiếng cào trong quan tắt dần. Ngươi rời hầm với lòng nặng trĩu, để nó yên trong đó.",
        },
      },
      {
        id: "roi_ham",
        label: "Rời hầm",
        ok: { log: "Ngươi lên khỏi hầm, để cỗ quan tài vẫn quấn xích nơi tối tăm." },
      },
    ],
  },
  {
    id: "ky_ngo_dinh_dong",
    title: "Đinh đồng gọi tên",
    noi: "duong",
    minRealm: 5,
    maxRealm: 5,
    weight: 2,
    cooldownPlayMs: 90 * 60_000,
    text: "Giữa sân cắm một cây đinh đồng to bằng cột nhà, phù văn quanh thân đã mờ. Đêm xuống, dưới đất có giọng hứa kho báu cho kẻ nhổ đinh, và gọi đúng tên ngươi.",
    choices: [
      {
        id: "nho_dinh",
        label: "Nhổ đinh lên",
        fight: { monsterId: "huyet_anh" },
        ok: {
          log: "Dưới hố đinh đúng là có một kho linh thạch nhỏ của kẻ xưa chôn vùi. Ngươi thu lại rồi đi, để giọng gọi tắt hẳn theo bóng đen tan biến.",
          coin: 4,
        },
        fail: {
          log: "Một bóng đen chui lên theo khe đất, cười khanh khách, đánh ngươi văng ra khỏi sân.",
        },
      },
      {
        id: "khac_phu_van",
        label: "Khắc lại phù văn",
        ok: {
          log: "Ngươi khắc lại từng nét phù văn trên thân đinh. Phù văn sáng lên, giọng dưới đất nghẹn lại rồi tắt hẳn. Sân trở về yên tĩnh.",
          tuViPct: 2,
        },
      },
      {
        id: "bit_tai",
        label: "Bịt tai đi qua",
        ok: { log: "Ngươi bịt tai đi qua, nhưng giọng kia vẫn gọi theo tên tới tận ngoài cổng." },
      },
    ],
  },
  {
    id: "ky_ngo_lan_dai",
    title: "Nhẫn trên ngón xương",
    noi: "duong",
    minRealm: 4,
    maxRealm: 5,
    weight: 2,
    cooldownPlayMs: 90 * 60_000,
    text: "Ngày xưa đây là kho sách lớn của giới này, giờ chỉ còn giá đá đổ. Bộ xương người giữ kho ngồi giữa đài, ngón tay đeo chiếc nhẫn sáng như mới. Trước mặt nó, một khôi lỗi vẫn đứng gác.",
    choices: [
      {
        id: "vuot_khoi_lay_nhan",
        label: "Vượt qua khôi lỗi lấy nhẫn",
        fight: { monsterId: "cot_tuong" },
        ok: {
          log: "Ngươi vượt qua khôi lỗi, lấy chiếc nhẫn sáng như mới trên ngón xương. Khôi lỗi đổ gục, lòng ngươi cũng nặng vì một người giữ sách cô độc cả trăm năm.",
          coin: 3,
        },
        fail: {
          log: "Khôi lỗi rút đao chắn đường, ngươi phải bỏ chạy khỏi đài, để chiếc nhẫn lại trên ngón xương.",
        },
      },
      {
        id: "chep_chu",
        label: "Chép chữ trên giá đá rồi lui",
        ok: {
          log: "Ngươi chép được mấy dòng còn đọc ra trên giá đá rồi lui. Khôi lỗi nhìn theo tới tận cửa, như cảm ơn ai đó cuối cùng đã dừng chân.",
          tuViPct: 0.5,
        },
      },
    ],
  },
  {
    id: "ky_ngo_tan_phong",
    title: "Kiếm gãy trên đỉnh cụt",
    noi: "duong",
    minRealm: 5,
    maxRealm: 5,
    weight: 2,
    cooldownPlayMs: 90 * 60_000,
    text: "Đỉnh núi cụt ngang như bị chém, mây đen phủ trên không bao giờ tan. Giữa đỉnh, một bộ xương nắm chặt nửa thanh kiếm gãy chĩa lên trời; sét đánh xuống mũi kiếm suốt ngày đêm mà xương không cháy.",
    choices: [
      {
        id: "go_kiem",
        label: "Gỡ kiếm khỏi tay xương",
        fight: { monsterId: "nga_quy" },
        ok: {
          log: "Ngươi gỡ kiếm gãy khỏi tay xương. Cả đám mây đen sà xuống cuộn thành hình một con lôi thú, ngươi đánh tan rồi mang thanh kiếm gãy đi như giữ một lời nhắc về sức mạnh đã qua.",
          coin: 3,
        },
        fail: {
          log: "Sét đánh xuống, ngươi bị hất văng khỏi đỉnh phong, may còn giữ được hơi thở mà trèo xuống.",
        },
      },
      {
        id: "vai_xuong",
        label: "Vái bộ xương rồi lui",
        ok: {
          log: "Ngươi vái bộ xương ba vái. Dưới chân nó có mấy hàng chữ khắc vội, ngươi đọc rồi ghi lại, để tên một người xưa không bị gió trên đỉnh phong xóa mất.",
          tuViPct: 0.5,
        },
      },
    ],
  },
  {
    id: "ky_ngo_mo_khong_dong_tuyet",
    title: "Mộ không đọng tuyết",
    noi: "duong",
    minRealm: 5,
    maxRealm: 5,
    weight: 2,
    cooldownPlayMs: 90 * 60_000,
    text: "Giữa một trủng có nấm mồ tuyết không đọng, hơi nóng bốc lên như lò đan. Chủ mộ là đan sư luyện xong viên đan cướp thọ trời, chưa kịp uống đã chết, thây hóa cương thi ngồi giữ hộp ngọc.",
    choices: [
      {
        id: "dao_mo_doat_dan",
        label: "Đào mộ đoạt đan",
        fight: { monsterId: "cuong_thi" },
        ok: {
          log: "Nắp quan hé, cương thi ngồi dậy tay ôm khư khư hộp ngọc. Ngươi đánh ngã nó, lấy được viên hoàn đan cướp thọ trong hộp, nặng như một mạng người.",
          itemId: "hoan_hon_dan",
        },
        fail: {
          log: "Cương thi bật dậy quá nhanh, ngươi bị đẩy ra, hộp ngọc vẫn nằm trong tay nó.",
        },
      },
      {
        id: "dap_lai_mo",
        label: "Đắp lại mộ rồi lui",
        ok: {
          log: "Ngươi đắp đất lại cho nấm mồ. Đi được một quãng, tuyết bắt đầu rơi đọng trên đó, như trời cũng chịu đóng băng lời tham của người đời.",
          tuViPct: 0.5,
        },
      },
    ],
  },
  {
    id: "ky_ngo_bang_hon_trung",
    title: "Chuông trong mộ băng",
    noi: "duong",
    minRealm: 5,
    maxRealm: 5,
    weight: 1,
    cooldownPlayMs: 120 * 60_000,
    text: "Trong một trủng băng, hàng trăm bóng người đông cứng trong băng, mặt cùng hướng về một góc. Góc ấy treo một cái chuông đồng nhỏ, thỉnh thoảng tự rung một tiếng, mỗi tiếng lại có một bóng trong băng mờ đi.",
    choices: [
      {
        id: "go_chuong",
        label: "Gỡ chuông xuống",
        fight: { monsterId: "huyet_mi" },
        ok: {
          log: "Chuông vừa rời móc, mọi bóng trong băng quay mặt về phía ngươi. Băng nứt, oán hồn trào ra. Ngươi đánh tan chúng rồi chôn vùi trủng băng, để các bóng được yên nghỉ.",
          coin: 2,
        },
        fail: {
          log: "Oán hồn trào ra quá nhiều, ngươi bị đẩy văng khỏi trủng băng, may còn chạy thoát.",
        },
      },
      {
        id: "treo_lai",
        label: "Treo chuông lại rồi lui",
        ok: {
          log: "Ngươi treo chuông về chỗ cũ. Móc treo khắc tên một vị thiền sư, kèm lời dặn chớ động đến. Các bóng trong băng dần mờ yên ổn, như được an bài.",
          tuViPct: 1,
        },
      },
    ],
  },
  // Lô 2 part 1 (mục 137.4): bien_co + di_tich chưa dùng ở lô 1, dữ liệu riêng của G trong ky-ngo-dot2.ts.
  ...KY_NGO_DOT2,
  // Lô 2 part 2 (mục 137.4): bien_co/duong + hoang_da + di_tuong + phan_do chưa dùng, dữ liệu riêng của G trong ky-ngo-dot3.ts.
  ...KY_NGO_DOT3,
  // Lô 2 part 3 (mục 137.4): bien_co/duong + hoang_da + lao_quai chưa dùng, dữ liệu riêng của G trong ky-ngo-dot4.ts.
  ...KY_NGO_DOT4,
];
