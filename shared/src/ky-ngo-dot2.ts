// Kỳ ngộ dọc đường — lô 2 (QUYET_DINH_M3 mục 137.4; người dùng chỉ định 2027-01-01).
// Dữ liệu riêng của Dev G, gộp vào `KY_NGO_EVENTS` (shared/src/ky-ngo-data.ts) để KHÔNG đụng Dev E.
// Nguồn: `encounters/bien_co/*` và `encounters/di_tich.yaml` của bản sao Vạn Kiếp Tu Tiên (Asset nguồn 3) —
// những biến cố CHƯA dùng ở lô 1; bỏ chữ Hán, KHÔNG lấy nội dung hợp hoan / khêu gợi.
// Khung luật ở `ky-ngo.ts` (kết cục KHÔNG được mất kiếp / tụt cảnh giới / lấy đồ). Mỗi sự kiện ghi một dòng
// ở `docs/NGUON_NOI_DUNG.md` mục 3. Quái trong `fight` hợp cảnh giới theo `MONSTER_REALM`, KHÔNG phải trùm.
// "Chia theo vùng bản đồ": khung `ky-ngo.ts` CHƯA có trường vùng — mỗi sự kiện ghi vùng dự kiến vào comment
// và NGUON_NOI_DUNG.md; sự kiện vẫn `noi: "duong"` chung như lô 1.
import { SuKienKyNgo } from "./ky-ngo";

export const KY_NGO_DOT2: SuKienKyNgo[] = [
  // Vùng: phế tích đá (di_tich). Thạch sư canh cổng quay một hướng mỗi đêm, ngọc thụ linh khí trong miệng.
  {
    id: "ky_ngo_thach_su",
    title: "Thạch sư đổi hướng",
    noi: "duong",
    minRealm: 3,
    maxRealm: 5,
    weight: 3,
    cooldownPlayMs: 90 * 60_000,
    text: "Con thạch sư canh cổng phế tích mỗi đêm quay một hướng, rêu dưới chân còn vết kéo mới. Đá ngàn năm đã thành tinh, viên ngọc trong miệng nó sáng dần khi ngươi lại gần.",
    choices: [
      {
        id: "danh_ngoc",
        label: "Đánh hạ thạch sư đoạt ngọc",
        fight: { monsterId: "thach_quy" },
        ok: {
          log: "Ngươi đánh gãy thạch sư, viên ngọc thụ linh khí rơi vào tay nóng rực. Để lại thân đá trở về bệ, ngươi cảm thấy linh khí trong người dày hơn một chút.",
          tuViPct: 1,
          coin: 2,
        },
        fail: {
          log: "Thạch sư ngóc đầu dậy đập một chưởng, ngươi bị hất văng ra khỏi cổng phế tích, may còn giữ được hơi thở.",
        },
      },
      {
        id: "day_ve_be",
        label: "Dỗ nó quay về bệ cũ",
        ok: {
          log: "Ngươi dẫn dắt linh khí giúp thạch sư trở về tư thế canh cổng. Đá chậm rãi quay lại hướng cũ, viên ngọc tắt dần — ngươi ở lại thêm một chút cảm ngộ về sự kiên thủ.",
          tuViPct: 1,
        },
      },
      {
        id: "lui_ra",
        label: "Lùi ra xa",
        ok: { log: "Ngươi lùi lại, để thạch sư tiếp tục quay hướng của nó dưới ánh ngọc mờ." },
      },
    ],
  },
  // Vùng: điện cổ (di_tich). Nữ nhân áo đỏ bị nhốt trong gương đồng, xin được giải thoát.
  {
    id: "ky_ngo_guong_co",
    title: "Gương cổ",
    noi: "duong",
    minRealm: 1,
    maxRealm: 3,
    weight: 3,
    cooldownPlayMs: 60 * 60_000,
    text: "Tấm gương đồng trong điện không soi ra ngươi, mà soi ra một nữ nhân áo đỏ đang đập tay vào mặt gương. Nàng xưng bị nhốt trong đó đã ba trăm năm, xin ngươi đập vỡ gương.",
    choices: [
      {
        id: "dap_vo",
        label: "Đập vỡ gương giải thoát nàng",
        ok: {
          log: "Gương vỡ tan, bóng áo đỏ cúi đầu cảm tạ rồi tiêu tan như sương. Nơi nàng từng ở lại một chút hàn khí thanh tịnh, giúp ngươi tĩnh tâm cảm ngộ.",
          tuViPct: 1,
        },
      },
      {
        id: "do_thuc_thuc",
        label: "Dò gương bằng thần thức",
        ok: {
          log: "Thần thức chạm vào gương, ngươi đọc được vài dòng ký ức về một kẻ tu hành lạc lối ngày xưa. Hiểu rồi, lòng ngươi thêm tỉnh.",
          tuViPct: 0.5,
        },
      },
      {
        id: "up_guong",
        label: "Úp gương xuống rồi đi",
        ok: { log: "Ngươi úp mặt gương xuống, bước ra khỏi điện, để nàng ở lại với hy vọng khác." },
      },
    ],
  },
  // Vùng: hầm mộ (di_tich). Lão chống gậy nhờ vào hầm lấy hũ tro ông tổ — việc nghĩa.
  {
    id: "ky_ngo_hu_tro",
    title: "Hũ tro tổ tiên",
    noi: "duong",
    minRealm: 1,
    maxRealm: 2,
    weight: 3,
    cooldownPlayMs: 60 * 60_000,
    text: "Một lão chống gậy đứng ở cửa hầm mộ, nhờ người vào lấy hũ tro ông tổ nhà lão. Lão nói trong hầm đêm nào cũng có tiếng bước chân đều đều.",
    choices: [
      {
        id: "vao_lay_hu",
        label: "Vào hầm lấy hũ tro trả lão",
        ok: {
          log: "Trong hầm lạnh lẽo nhưng không có gì làm hại. Ngươi mang hũ tro về, lão khóc thành tiếng cảm tạ. Lòng ngươi nhẹ nhõm vì đã trọn một chữ tín.",
          tuViPct: 1,
        },
      },
      {
        id: "nho_lao_khoeo",
        label: "Nhờ lão chỉ lối rồi tự vào nhanh",
        ok: {
          log: "Ngươi vào hầm nhanh gọn theo lời lão chỉ, lấy hũ tro đem ra. Lão gật đầu, dặn ngươi giữ gìn.",
          tuViPct: 0.5,
        },
      },
      {
        id: "tui_xi",
        label: "Từ chối, đi tiếp",
        ok: { log: "Ngươi xin lỗi lão rồi bước đi, để lão vẫn đứng chờ trước cửa hầm." },
      },
    ],
  },
  // Vùng: phế tích (di_tich). Đồng hồ cát ngọc chảy ngược, hút linh khí về phía nó.
  {
    id: "ky_ngo_dong_ho_cat",
    title: "Đồng hồ cát chảy ngược",
    noi: "duong",
    minRealm: 1,
    maxRealm: 3,
    weight: 2,
    cooldownPlayMs: 90 * 60_000,
    text: "Trên bệ đá có chiếc đồng hồ cát bằng ngọc, cát trong đó chảy từ dưới lên. Đứng gần, tóc ngươi khẽ dựng lên như bị kéo về phía nó.",
    choices: [
      {
        id: "lat_nguc",
        label: "Lật ngược đồng hồ",
        ok: {
          log: "Ngươi lật ngược đồng hồ, cát chảy xuôi lại. Một luồng thời cảm thoáng qua, để lại trong ngươi chút cảm ngộ về lẽ thịnh suy.",
          tuViPct: 0.5,
        },
      },
      {
        id: "ngoi_nhin",
        label: "Ngồi nhìn cát chảy ngược",
        ok: {
          log: "Ngồi nhìn cát chảy ngược một hồi, tâm ý ngươi theo đó mà tĩnh lại, như hiểu thêm một tầng về đạo trường sinh.",
          tuViPct: 1,
        },
      },
      {
        id: "bo_di",
        label: "Bỏ đi",
        ok: { log: "Ngươi rời khỏi bệ đá, để đồng hồ cát tiếp tục chảy ngược trong yên lặng." },
      },
    ],
  },
  // Vùng: mộ đạo (di_tich). Kẻ canh mộ chiếm chỗ ba trăm năm, thách đấu ai muốn vào đào.
  {
    id: "ky_ngo_mo_co_chu",
    title: "Mộ có chủ",
    noi: "duong",
    minRealm: 5,
    maxRealm: 5,
    weight: 2,
    cooldownPlayMs: 90 * 60_000,
    text: "Một lão ngồi ngay cửa mộ đạo, sau lưng cắm lá cờ viết một chữ “Chủ”. Lão chiếm chỗ này ba trăm năm, kẻ nào vào đào phải chịu qua một trận trước đã.",
    choices: [
      {
        id: "thuyet_phuc",
        label: "Thuyết phục lão yên nghỉ",
        ok: {
          log: "Ngươi nói với lão rằng người thân của lão đã tái thế nhiều đời, đến lúc nên buông. Lão ngồi im rất lâu, rồi hóa thành bụi, để lại một câu nhắc về sự buông xả.",
          tuViPct: 1,
        },
      },
      {
        id: "nhoc_cot_danh",
        label: "Nhổ cờ, đấu với kẻ canh mộ",
        fight: { monsterId: "cuong_thi" },
        ok: {
          log: "Lá cờ vừa nhổ, xác canh mộ đứng dậy vươn tay chụp. Ngươi đánh hạ nó, trong mộ đạo chỉ còn ít đan dược người xưa để lại.",
          itemId: "hoi_huyet_dan",
        },
        fail: {
          log: "Cương thi bật dậy quá nhanh, ngươi bị đẩy ra khỏi mộ đạo, phải tìm đường lui.",
        },
      },
      {
        id: "quay_di",
        label: "Quay đi",
        ok: { log: "Ngươi quay đi, để lão và lá cờ “Chủ” vẫn ở lại với ngôi mộ của lão." },
      },
    ],
  },
  // Vùng: điện trận (di_tich). Cửa đá cần hai người mở trận nhãn; lão mời hợp sức mà giấu tâm tư.
  {
    id: "ky_ngo_tran_nhan_song",
    title: "Trận nhãn sống",
    noi: "duong",
    minRealm: 4,
    maxRealm: 5,
    weight: 2,
    cooldownPlayMs: 90 * 60_000,
    text: "Cửa đá ở phế tích khắc trận đồ, cần hai người đứng hai mắt trận mới mở. Một lão đã chờ sẵn, mời ngươi hợp sức, đồ bên trong chia đôi. Mắt trận phía lão có một vệt máu cũ khô đen.",
    choices: [
      {
        id: "soi_tran",
        label: "Soi trận đồ trước khi hợp sức",
        ok: {
          log: "Ngươi soi kỹ trận đồ, phát hiện mắt trận phía lão từng là nơi hút máu người. Cảnh giác, ngươi từ chối hợp sức rồi tìm cách mở trận một mình, thu được chút cảm ngộ về cơ quan.",
          tuViPct: 1,
        },
      },
      {
        id: "phan_tram",
        label: "Hợp sức mà phòng bị",
        fight: { monsterId: "cot_tuong" },
        ok: {
          log: "Vừa mở trận, lão hóa thành khôi lỗi rút đao tập kích. Ngươi đánh hạ nó, vào trong thu lượm vài viên linh thạch người xưa để lại.",
          coin: 4,
        },
        fail: {
          log: "Khôi lỗi ra tay quá bất ngờ, ngươi bị đánh văng khỏi trận nhãn, phải rút lui.",
        },
      },
      {
        id: "tuoi_xi_2",
        label: "Từ chối, rời đi",
        ok: { log: "Ngươi từ chối lão rồi rời khỏi phế tích, để trận đá vẫn đóng yên." },
      },
    ],
  },
  // Vùng: rừng núi ven đường (bien_co/duong). Thợ săn chạy trốn, yêu thú đuổi theo.
  {
    id: "ky_ngo_nguoi_chay_tri_chet",
    title: "Người chạy trối chết",
    noi: "duong",
    minRealm: 1,
    maxRealm: 2,
    weight: 3,
    cooldownPlayMs: 60 * 60_000,
    text: "Một gã thợ săn vứt cả cung, chạy thục mạng về phía ngươi, gào “Chạy đi!”. Sau lưng hắn, một con yêu thú lao tới, mỗi bước đạp gãy cả cây non.",
    choices: [
      {
        id: "chan_cho_han",
        label: "Đứng chắn cho hắn, đánh yêu thú",
        fight: { monsterId: "lang" },
        ok: {
          log: "Ngươi đánh tan con thú, đỡ cho gã thợ săn. Hắn cảm kích dẫn ngươi ra khỏi rừng, tặng vài viên linh thạch dự phòng.",
          tuViPct: 1,
          coin: 2,
        },
        fail: {
          log: "Yêu thú quá nhanh, ngươi bị hất văng, may còn kéo được gã thợ săn chạy thoát.",
        },
      },
      {
        id: "chay_theo",
        label: "Chạy theo hắn mà tránh",
        ok: { log: "Ngươi chạy theo gã thợ săn vào một hang nhỏ, chờ thú đi qua. Mệt mà an toàn." },
      },
      {
        id: "bao_lang",
        label: "Bỏ mặc hắn, chạy về báo làng phòng bị",
        ok: {
          log: "Ngươi quay về báo cho làng gần đó gia cố phòng thủ. Dân làng tránh được một kiếp nạn, truyền tụng ngươi lâu sau.",
          tuViPct: 0.5,
        },
      },
    ],
  },
  // Vùng: sườn núi rừng (bien_co/hoang_da). Linh dược chín, thú cũng đến tranh.
  {
    id: "ky_ngo_linh_duoc_chin",
    title: "Linh dược chín",
    noi: "duong",
    minRealm: 1,
    maxRealm: 3,
    weight: 3,
    cooldownPlayMs: 60 * 60_000,
    text: "Gốc linh dược cạnh chỗ ngươi nghỉ chín ngay trong đêm, hương bay khắp sườn núi. Tiếng chân nặng nề đã tới gần: một con yêu thú cũng đang chờ gốc thuốc này.",
    choices: [
      {
        id: "hai_chay",
        label: "Hái rồi nhanh chân rời đi",
        ok: {
          log: "Ngươi hái gọn gốc dược rồi lén rời đi trước khi thú tới. Hương thuốc còn lại giúp ngươi điều tức thêm một chút.",
          tuViPct: 0.5,
        },
      },
      {
        id: "nhuong",
        label: "Nhường cho thú, lui đi",
        ok: {
          log: "Ngươi lặng lẽ nhường gốc dược cho yêu thú. Nhìn nó no đủ, lòng ngươi dấy lên một chút cảm ngộ về chữ nhượng.",
          tuViPct: 1,
        },
      },
      {
        id: "ngoi_canh",
        label: "Ngồi canh gốc dược một đêm",
        ok: {
          log: "Ngồi canh gốc dược đến sáng, ngươi điều tức hấp thu chút hương thuốc, rồi mới rời đi.",
          tuViPct: 0.5,
        },
      },
    ],
  },
  // Vùng: sa mạc bão cát (bien_co/hoang_da). Độc trùng đuôi cong trồi lên từ cát.
  {
    id: "ky_ngo_bao_cat_doc",
    title: "Bão cát mang độc",
    noi: "duong",
    minRealm: 3,
    maxRealm: 4,
    weight: 3,
    cooldownPlayMs: 90 * 60_000,
    text: "Bão cát quét qua rồi tạnh, nhưng cát dưới chân vẫn chuyển động. Một con cóc độc da mọt trồi lên, bụng phình, miệng rỉ nhựa độc, sau lưng còn vài con nhỏ hơn.",
    choices: [
      {
        id: "chep_dau_dan",
        label: "Chém con đầu đàn",
        fight: { monsterId: "doc_thiem" },
        ok: {
          log: "Ngươi đánh hạ con cóc đầu đàn, mấy con nhỏ tan vào cát. Bụng nó còn viên Hồi Linh Đan nó nuốt trữ linh lực, ngươi nhặt được.",
          itemId: "hoi_linh_dan",
        },
        fail: {
          log: "Đuôi móc của độc trùng quất tới, ngươi bị đánh văng ra khỏi vùng cát, phải tìm đường lui.",
        },
      },
      {
        id: "nhay_mo_moc",
        label: "Nhảy lên mỏm đá chờ chúng tản",
        ok: {
          log: "Ngươi nhảy lên cao, để bầy độc trùng tự tản vào cát. Đợi một hồi rồi mới xuống đường.",
        },
      },
      {
        id: "di_vong",
        label: "Đi vòng tránh bão cát",
        ok: { log: "Ngươi đi vòng ra khỏi vùng bão cát, tuy xa mà an toàn." },
      },
    ],
  },
  // Vùng: thôn làng (bien_co/thanh_tran). Yêu thú về làng tha lợn, chó sủa rồi im bặt.
  {
    id: "ky_ngo_yeu_thu_vao_lang",
    title: "Yêu thú về làng",
    noi: "duong",
    minRealm: 1,
    maxRealm: 2,
    weight: 3,
    cooldownPlayMs: 60 * 60_000,
    text: "Nửa đêm chó cả làng sủa dồn rồi im bặt. Chuồng lợn vỡ toang, một con yêu thú tha một con lợn chạy ngang sân nhà ngươi trọ, mõm còn nhỏ máu.",
    choices: [
      {
        id: "duoi_danh",
        label: "Cầm đuốc đuổi đánh",
        fight: { monsterId: "lang" },
        ok: {
          log: "Ngươi đánh đuổi yêu thú, giải vây cho làng. Dân làng cảm kích đưa vài viên linh thạch cảm ơn.",
          tuViPct: 1,
          coin: 2,
        },
        fail: {
          log: "Yêu thú quay đầu cào trả, ngươi bị thương nhẹ, may còn đuổi nó chạy thoát.",
        },
      },
      {
        id: "nem_duo",
        label: "Ném đuốc dọa nó",
        ok: {
          log: "Ngươi ném đuốc, yêu thú sợ lửa bỏ chạy. Làng lại yên, ngươi vào nghỉ tiếp.",
          tuViPct: 0.5,
        },
      },
      {
        id: "cai_then",
        label: "Cài then cửa chờ sáng",
        ok: { log: "Ngươi cài then chắc chắn, ngồi chờ đến sáng. Sáng ra làng báo thú đã đi xa." },
      },
    ],
  },
];
