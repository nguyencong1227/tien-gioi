// NPC trong Lạc Hà Trấn và giao dịch đổi đồ: hợp đồng giữa client và server (Sprint 2).
import {
  AM_SUONG_ID,
  DEFAULT_MAP_ID,
  HAC_PHONG_ID,
  HAN_VAN_ID,
  HO_LAM_HAI_ID,
  LIET_HO_HOANG_ID,
  LANG_HOANG_ID,
  MA_XA_HOANG_ID,
  LINH_VIEN_SON_ID,
  U_HUNG_LINH_ID,
  TOWN_PX,
  TRIEU_KHU_ID,
  U_HON_DIEN_ID,
  KIEM_TRACH_ID,
  THIEN_MON_HA_ID,
  UY_VAN_ID,
} from "./map";
import type { CraftStation } from "./craft-station";
import { KHU_DAN_CU_NPC } from "./khu-dan-cu";

export interface NpcDef {
  id: string;
  /** Bản đồ NPC đứng; bỏ trống là `DEFAULT_MAP_ID`. Toạ độ `x`, `y` tính trong bản đồ đó. */
  mapId?: string;
  name: string;
  /** Danh xưng hiện dưới tên, vd "Trưởng trấn" */
  title: string;
  /**
   * Loại trạm chế tác của NPC này (nghề nhỏ, #514): `forge` (Lò rèn), `alchemy` (Lò đan), `talisman` (Bàn phù). Thiếu = `forge`, nên
   * mọi NPC cũ không đổi. Chữ hiển thị lấy từ `CRAFT_STATIONS[station]` (`craft-station.ts`); dùng `craftStationOf(npc)`, đừng đọc trực tiếp.
   */
  station?: CraftStation;
  /** Vị trí (px), đứng yên */
  x: number;
  y: number;
  /** Lời chào khi không có nhiệm vụ nào để nhận / trả */
  dialog: string[];
  /** Màu ảnh tạm (trước khi có sprite `npc-<id>`) */
  color: number;
}

const NPC_GOC: NpcDef[] = [
  {
    id: "truong_tran",
    name: "Lâm Thanh Tùng",
    title: "Trưởng trấn",
    x: TOWN_PX.x,
    y: TOWN_PX.y - 120,
    dialog: [
      "Lạc Hà Trấn nằm dưới chân Vân Mộng Sơn, linh khí tuy mỏng nhưng đủ cho kẻ có lòng.",
      "Ngoài kia yêu thú mỗi ngày một nhiều. Có việc gì cứ tới tìm ta.",
      "Tu sĩ trẻ vào trấn đông hơn xưa, ta mừng mà cũng lo, ít ai trụ nổi qua mùa đông đầu.",
      // Móc truyện chương 1 (#1464): lời sấm chính sử, phàm nhân đem đặt tên con (lore.thien_mon_loi_sam)
      'Phàm nhân trong trấn đem lời sấm "Ba nghìn năm phong thiên, cửa trời tự hiện" đặt tên cho con. Năm nay là kỳ hạn, nên người lạ đổ về.',
      "Hà lão bên tiệm đan giỏi chữa thương, Thiết Ngưu bên lò rèn giỏi tạo tác, cứ đến mà nhờ.",
    ],
    color: 0x7a5c3e,
  },
  {
    id: "duoc_su",
    name: "Hà lão",
    title: "Lão dược sư",
    x: TOWN_PX.x - 130,
    y: TOWN_PX.y + 30,
    dialog: [
      "Đan dược cứu mạng, nhưng nguyên liệu phải do chính tay ngươi mang về.",
      "Mang da lông yêu thú tới, lão thân luyện cho ngươi vài viên.",
      "Vào sâu mà không dự phòng đan dược thì đừng trách số mình hẩm hiu.",
      "Mai rùa từ đầm Âm Sương cho dược liệu bổ huyết tốt nhất, hiếm mà quý.",
      // Móc truyện chương 1 (#1464): bia không chữ đếm năm (lore.thien_mon_bia_dem_nam)
      "Lão thân từng áp tay lên một tấm bia không chữ, cỏ chẳng mọc quanh chân. Bia thì thầm đếm năm, mà chưa tới số cuối.",
    ],
    color: 0x4f8a5b,
  },
  {
    id: "tho_ren",
    name: "Thiết Ngưu",
    title: "Thợ rèn",
    x: TOWN_PX.x + 130,
    y: TOWN_PX.y + 30,
    dialog: [
      "Lò đã đỏ lửa. Mang nanh, da, vảy yêu thú tới đây, ta rèn cho ngươi món ra hồn.",
      "Đồ tốt kén người: cảnh giới chưa tới thì mặc vào cũng chẳng chịu nổi.",
      "Nanh sói, da thú dưới trấn ta rèn được đồ sơ khởi, đủ cho kẻ mới vào đạo.",
      "Lửa lò ta cháy ngày đêm, than có thừa, thiếu có mỗi nguyên liệu do ngươi mang về.",
      "Muốn đao kiếm sắc bén thì phải nể lửa, đồ tốt bao giờ cũng đắt công rèn.",
    ],
    color: 0x8c3b2a,
  },
  {
    id: "cao_thi",
    name: "Bảng cáo thị",
    title: "Việc trong ngày",
    x: TOWN_PX.x,
    y: TOWN_PX.y + 110,
    dialog: [
      "Giấy dán chi chít, nhưng hôm nay chẳng còn việc nào chưa có người nhận.",
      "Việc hạ yêu thú nơi hoang dã trả hậu hĩnh, đạo hữu dám nhận thì tới bóc giấy.",
      "Trưởng trấn Lâm Thanh Tùng thường dán lệnh mới lên đây mỗi khi thú dữ quấy phá.",
      "Ai rảnh tay mà thiếu Linh thạch thì đọc kỹ, phần thưởng luôn xứng với nguy hiểm.",
      "Chớ bóc giấy rồi bỏ dở, nhận việc là phải làm trọn, kẻo hỏng danh tiếng của trấn.",
    ],
    color: 0xc9a66b,
  },
  // Kỳ ngộ đợt 1 (#2037, mục 83, lát 1): ẩn giả Đỗ Tang ngồi khắc vạch trên vách đá góc tây-bắc Lạc Hà (chỗ vắng, hướng Vân Mộng Sơn).
  // Nhân vật mượn flavor encounter VKTT `ev.hd_dao_ke_bi_day` ("Kẻ bị đày": lão bị đày khắc vạch đếm năm), viết lại Tiên Giới, KHÔNG chữ Hán.
  // Đứng (1504,1336) — trong trấn r 224px, ô đi được, cách 8 NPC sẵn > 64px (`data-integrity.test.ts` giữ).
  {
    id: "an_gia_van_mong",
    name: "Đỗ Tang",
    title: "Ẩn giả Vân Mộng",
    x: 1504,
    y: 1336,
    dialog: [
      "Góc tây bắc trấn, trên vách đá Vân Mộng, ta ngồi khắc vạch từ khi tóc đen thành bạc.",
      "Mỗi ngày một vạch. Không rõ bao nhiêu năm rồi, chỉ biết vách sắp đầy.",
      "Ngươi muốn hỏi vì sao? Người ta trả nợ có trăm cách, của ta chỉ có một: khắc.",
      "Nợ của ta là con gái, bị cướp mất từ năm ấy. Vách khắc đầy rồi, mà vẫn chưa rõ nó còn sống hay đã chết.",
    ],
    color: 0x8a8a7a,
  },
  // Kỳ ngộ đợt 1 (#2037, mục 83, lát 1): ẩn giả Dạ Giang ngồi bến hồ phía nam trấn Lạc Hà, đêm đêm nghe tiếng đàn cổ không người gảy giữa hồ.
  // Nhân vật mượn flavor encounter VKTT `ev.hd_ho_dan_dem_tren_nuoc` ("Đàn đêm trên hồ": đàn cổ không người gảy, mỗi nốt rơi xuống nước vẽ
  // một vòng sóng tròn), viết lại Tiên Giới, KHÔNG chữ Hán. Đứng (1656,1720) — trong trấn, ô đi được, cách NPC gần nhất ~141px (`data-integrity.test.ts` giữ).
  {
    id: "an_gia_ho_dan",
    name: "Dạ Giang",
    title: "Người nghe đàn hồ",
    x: 1656,
    y: 1720,
    dialog: [
      "Buổi chiều trên bến hồ lặng lắm. Ngươi có nghe thấy gì không — tiếng đàn từ dưới nước vọng lên?",
      "Đàn cổ không người gảy, đêm đêm nổi giữa hồ khi gió yên. Mỗi nốt rơi xuống nước, mặt hồ lại vẽ một vòng tròn đều như giọt sương rơi.",
      "Người trong trấn bảo đó là tiếng người đã khuất, gảy đàn gọi một ai đó về. Ta chỉ ngồi mà nghe, hy vọng khúc đàn còn nhớ ta.",
      "Ngươi muốn lại gần mà ngồi một lát? Cẩn thận — đàn đêm thế này, không phải dành cho kẻ lòng không có gì để nhớ.",
    ],
    color: 0x5a7a8a,
  },
  // Kỳ ngộ đợt 1 lát 2 (#2037, mục 83): lão canh biên Sương Canh ngồi giữ đài canh trên gò băng ở rìa Tuyết Đao Quan (Lang Hoang),
  // lửa hiệu leo lét, hỏi khách tên gì đi bao lâu rồi mới cho ngồi lửa. Nhân vật mượn flavor encounter VKTT `ev.hd_bang_linh_gac_dai_canh`
  // ("Đài canh biên ải": lão ôm chân sưng tím bên đống củi, tay đặt lên đao), viết lại Tiên Giới, KHÔNG chữ Hán.
  // Đứng (1984,3264) — trong trấn Tuyết Đao Quan (tâm 2048,3136), ô đi được, cách NPC cùng bản đồ > 64px (`ky-ngo` test + `data-integrity` giữ).
  {
    id: "an_gia_suong_canh",
    name: "Sương Canh",
    title: "Lão canh biên",
    mapId: LANG_HOANG_ID,
    x: 1984,
    y: 3264,
    dialog: [
      "Đài canh trên gò băng chỉ còn lửa hiệu leo lét. Ta ôm chân sưng tím bên đống củi cuối, tay đặt lên đao: 'Khách tên gì, đi bao lâu? Nói rõ rồi mới được ngồi lửa.'",
      "Ta giữ đài này từ khi tóc còn đen. Bao người qua, ta nhớ hết mặt mà quên hết tên — vì ai cũng nói sẽ trở lại, rồi chẳng ai trở lại.",
      "Chân ta thế kia thì không ra rừng lấy củi nổi. Nhưng miệng vẫn còn kể được: chuyện những kẻ đã ngồi ở đống lửa này trước ngươi, và lời họ dặn trước khi đi.",
      "Ngươi muốn ngồi xuống bên lửa một lát? Lửa còn đủ cho hai người — nhưng câu chuyện của ta thì chỉ kể nổi một lần, rồi cũng tan vào gió bắc.",
    ],
    color: 0x7a8a9a,
  },
  // Kỳ ngộ đợt 1 lát 2 (#2037, mục 83): lão mang tro Tro Viễn ngồi dựa gốc cây khô ven bến Vong Xuyên (Triều Khư), ôm bình sứ bịt sáp đỏ
  // đựng tro người vợ quá cố — bà muốn tro được gió đưa xuống chỗ nước động, mà lão chẳng còn sức tới nơi. Nhân vật mượn flavor encounter
  // VKTT `ev.hd_chung_binh_tro` ("Bình tro": lão ôm bình sứ bịt sáp đỏ, muốn thả tro vợ cạnh biển), viết lại Tiên Giới, KHÔNG chữ Hán.
  // Đứng (1952,3232) — trong trấn Bến Vong Xuyên (tâm 2048,3136), ô đi được, cách NPC cùng bản đồ > 64px (`ky-ngo` test + `data-integrity` giữ).
  {
    id: "an_gia_binh_tro",
    name: "Tro Viễn",
    title: "Người mang tro",
    mapId: TRIEU_KHU_ID,
    x: 1952,
    y: 3232,
    dialog: [
      "Ven bến Vong Xuyên, ta ngồi dựa gốc cây khô, ôm chặt một bình sứ bịt sáp đỏ. Tro của bà nhà ta — bà muốn nằm cạnh nước, có sóng thì thả, nhưng ta đi không tới nơi nữa.",
      "Bà sinh ra ở vùng cát, cả đời chưa từng thấy nước lớn. Lời cầu cuối chỉ có thế: được gió đưa tro ta đi xa, xuống nước động. Ta vuốt nắp bình như vuốt tay người thương.",
      "Người ta bảo bến này đưa người sang bên kia. Ta chẳng còn sức sang đâu. Nhưng mỗi đêm ta mang bình ra đây, ngồi nói với nước, như thể nước sẽ thay ta chuyển lời.",
      "Ngươi ngồi xuống đây một lát chăng? Chỉ cần có người ngồi cùng, lão già này cũng thấy bình tro nhẹ hơn đôi chút.",
    ],
    color: 0x9a8a7a,
  },
  // Hai NPC ngoại trang (Tống Cẩm Nhi người bán phục sức / Cầm Tú Thợ tóc) CHƯA vào NPCS:
  // ràng buộc mục 82 (#2003) — chưa có hình lớp nên KHÔNG thêm NPC vào main; lời thoại + dữ liệu ở docs/NGOAI_TRANG_DE_XUAT.md.
  {
    id: "lai_buon",
    mapId: HAC_PHONG_ID,
    name: "Mạc Thông",
    title: "Lái buôn Thanh Lộ",
    // Trạm Thanh Lộ (Hắc Phong Cốc): tâm trấn (2048, 2688), lùi lên phía bắc 70 px; chỗ đi lại được (test giữ)
    x: 2048,
    y: 2618,
    dialog: [
      "Thanh Lộ Trạm dựng sát cổng cho kẻ vượt Hắc Phong Cốc dừng chân. Gió ngoài kia rát, thú cũng dữ hơn dưới Lạc Hà.",
      "Thu được gì cứ bán cho ta, đỡ phải gánh về trấn dưới. Đan dược ta cũng có sẵn.",
      "Hắc Phong Cốc là con đường duy nhất lên Âm Sương, mà cũng là nơi chôn biết bao kẻ tham lam.",
      // Móc truyện chương 2 (#1464): mũi kiếm gãy Đoạn Thiên (lore.doan_thien_kiem_vu)
      "Dân săn kể từng mổ bụng Xích Mãng, thấy một mũi kiếm gãy cổ xưa. Kiếm ngày Đoạn Thiên thanh nào cũng gãy ở mũi, như đâm vào thứ cứng hơn trời.",
      "Ta đi buôn qua bao trạm, nhưng thú dữ như dưới Cốc này thì ít nơi nào sánh bằng.",
    ],
    color: 0x6b4f8a,
  },
  {
    // Trạm trưởng canh cổng (D7 #755): đội trưởng thợ săn giữ Thanh Lộ Trạm, giao việc hằng ngày săn quái Hắc Phong.
    // Đứng đối xứng lái buôn qua tâm trấn (2048, 2688): lai_buon phía bắc (2048, 2618), tran_uy phía đông-nam (2143, 2713); cách 134 px > 64, trong trấn, chỗ đi lại được (test giữ)
    id: "tran_uy",
    mapId: HAC_PHONG_ID,
    name: "Lôi Báo",
    title: "Trạm úy Thanh Lộ",
    x: 2143,
    y: 2713,
    dialog: [
      "Thanh Lộ Trạm là cửa ngõ duy nhất xuyên Hắc Phong Cốc, ta giữ con đường này bao năm bằng máu và nanh thú.",
      "Gió đen thổi suốt ngày đêm, bầy Hôi Lang và Hắc Hổ càng nhiều, đạo hữu vào sâu phải cẩn trọng.",
      "Yêu thú quấy phá đường vận chuyển, hạ chúng mang da răng về trạm, ta trả công bằng đan dược và tu vi.",
      "Lái buôn Mạc Thông bên kia trạm thu mua đồ, ngươi có gì cứ mang sang bán, hắn trả giá không tệ.",
      // Móc truyện chương 2 (#1464): Mộ Dung Triệt thách tỉ thí bằng lời (npc.mo_dung_triet)
      "Có thiếu niên áo trắng đeo kiếm dài ghé trạm, xưng Mộ Dung Triệt, thách ai dám tỉ thí. Hắn bảo mong kẻ nhận lời đừng hữu danh vô thực.",
    ],
    color: 0x4a6b3a,
  },
  // Vọng Sương Trạm (Âm Sương Trạch, M6 #404): tâm trấn (2048, 3136); ba NPC quanh tâm, cách nhau > 64 px, đứng trên nền đá của trạm
  {
    id: "tram_truong",
    mapId: AM_SUONG_ID,
    name: "Tống Vân Hạc",
    title: "Trạm trưởng Vọng Sương",
    x: 2048,
    y: 3051,
    dialog: [
      "Vọng Sương Trạm dựng giữa đầm, đèn đêm nào cũng thắp để kẻ lạc đường tìm về. Ra khỏi vòng đèn là sương nuốt tiếng bước chân.",
      "Kim Đan mới dám đi sâu. Đầm này nuôi sương hồ, rùa đá, cóc độc, và ở nơi sâu nhất là Hắc Giao. Có việc thì nói với ta.",
      // Móc truyện chương 3 (#1464): đêm triều rút (lore.trung_chau_trieu_khu)
      "Dân chài ven biển kể cứ vài chục năm có một đêm nước rút xa mất bóng, lộ mái điện dưới đáy. Đêm ấy họ không thả lưới.",
      "Hắc Giao là trùm của đầm, to bằng cả cái chòi, một mình mà đụng phải thì chỉ có chuồn.",
      // Móc truyện chương 3 (#1464): Ninh Tam Sinh dưới gốc hòe (npc.ninh_tam_sinh)
      "Hôm kia có nữ tu đứng dưới gốc hòe ngoài trạm như đã đợi ai từ rất lâu. Nàng cười, tự xưng Ninh Tam Sinh, rồi hỏi ta đã gặp ngươi chưa.",
    ],
    color: 0x4a6b78,
  },
  {
    id: "lai_buon_suong",
    mapId: AM_SUONG_ID,
    name: "Phó Quang",
    title: "Lái buôn Vọng Sương",
    x: 1953,
    y: 3161,
    dialog: [
      "Thu được gì từ đầm cứ bán cho ta, đỡ phải gánh ngược qua Hắc Phong Cốc. Đại hồi đan ta cũng có sẵn.",
      "Đan hồi phục quý hơn vàng khi ngươi đứng trước cóc độc. Mua đủ rồi hẵng vào sâu.",
      "Sương hồ cho lông quý, rùa đá cho mai bổ, bán hết cho ta, ta trả giá công bằng.",
      // Móc truyện chương 3 (#1464): Ôn Như Ngọc hái thuốc, không bội khế ước (npc.on_nhu_ngoc)
      "Có nữ tu áo xanh nhạt ghé đầm hái thuốc, xưng Ôn Như Ngọc, Đan Hà Cốc: giá cả dễ nói, nhưng đã nói thì phải giữ lời.",
      "Lên Hàn Vân thì tìm Kỳ Thiên Lộc, hắn ta mua bán trên băng giỏi không kém ta dưới đầm.",
    ],
    color: 0x7a5f8c,
  },
  {
    id: "tho_ren_suong",
    mapId: AM_SUONG_ID,
    name: "Hồ Thiết",
    title: "Thợ rèn Vọng Sương",
    x: 2143,
    y: 3161,
    dialog: [
      "Mai rùa, lông sương, vảy giao: nguyên liệu trong đầm này rèn ra đồ ra hồn nhất. Mang tới đây, thêm chút Linh thạch tiền than.",
      "Đồ tốt kén người: chưa tới Kim Đan thì mặc vào cũng chẳng chịu nổi.",
      "Vảy giao long cho ta rèn được giáp chịu đòn, nhưng đòi đội đủ ba bốn người mới hạ nổi con.",
      // Móc truyện chương 3 (#1464): Minh Độ và chiếc vảy rắn (npc.minh_do)
      "Một tiểu tăng đi ngang xin chén nước, tay áo lấp ló vật óng ánh như vảy rắn. Sư chắp tay: bần tăng Minh Độ, Kim Cương Tự.",
      "Rùa đá già cho mai dày nhất, ngươi vào sâu thì nhớ tìm những con tuổi thọ cao.",
    ],
    color: 0x9a4a30,
  },
  // Hàn Vân Trạm (Hàn Vân Lĩnh, M7.5c #506): tâm trấn (2048, 3648); ba NPC quanh tâm như Vọng Sương Trạm, cách nhau > 64 px, đứng trên nền đá của trạm
  {
    id: "tram_truong_han",
    mapId: HAN_VAN_ID,
    name: "Thôi Tuyết Phong",
    title: "Trạm trưởng Hàn Vân",
    x: 2048,
    y: 3563,
    dialog: [
      "Hàn Vân Trạm dựng trên sườn băng, lò than nào cũng nhóm suốt đêm. Ra khỏi vòng lửa là gió tuyết cắt da.",
      "Nguyên Anh mới dám lên đây. Bầy sói băng, chim nanh thép, voi xương, sẻ độc, và ở nơi cao nhất là Thiên Hàn Vương. Có việc thì nói với ta.",
      // Móc truyện chương 4 (#1464): Thác Bạt Sương chắn giữa đường tuyết (npc.thac_bat_suong)
      "Có thiếu nữ áo lông đen đứng chắn giữa đường tuyết, nhìn ta rất lâu rồi chỉ nói: Thác Bạt Sương, Huyền Vũ Môn. Nói xong là thôi.",
      "Thiên Hàn Vương là chúa tể băng nguyên, một con đã đủ quét sạch cả một đội tu sĩ.",
      // Móc truyện chương 4 (#1464): bằng già chờ người nhà quay lại (lore.doan_thien_bang_ky)
      "Trên mỏm đá phía bắc có con bằng già đứng quay mặt về bắc suốt bao năm. Người Tuyết Bằng bảo nó chờ một người nhà sẽ quay lại.",
    ],
    color: 0x4a7aa8,
  },
  {
    id: "lai_buon_han",
    mapId: HAN_VAN_ID,
    name: "Kỳ Thiên Lộc",
    title: "Lái buôn Hàn Vân",
    x: 1953,
    y: 3673,
    dialog: [
      "Thu được gì trên băng cứ bán cho ta, đỡ phải gánh ngược xuống Âm Sương. Thượng hồi đan ta có sẵn.",
      "Đứng trước độc tước mà hết đan thì hối cũng không kịp. Mua đủ rồi hẵng lên cao.",
      "Hàn Lang cho lông bền, voi xương cho ngà quý, bán hết cho ta, ta trả giá xứng đáng.",
      // Móc truyện chương 4 (#1464): lần đầu nghe tên Tầm Thiên Hội (lore.thien_mon_tam_thien)
      "Nghe nói có hội không sơn môn, chỉ có người, gọi là Tầm Thiên Hội, tin cửa trời mở thì hồn được lên trên. Ta chỉ lo buôn, không dính vào.",
      "Xuống Âm Sương thì tìm Phó Quang, hắn mua bán dưới đầm giỏi không kém ta trên này.",
    ],
    color: 0x6a8cb8,
  },
  {
    id: "tho_ren_han",
    mapId: HAN_VAN_ID,
    name: "Lô Băng Thiết",
    title: "Thợ rèn Hàn Vân",
    x: 2143,
    y: 3673,
    dialog: [
      "Lông Hàn Lang, xương voi, vũ Phong Nha, châu Thiên Hàn: băng nguyên này cho nguyên liệu rèn ra đồ ra hồn nhất. Mang tới đây, thêm chút Linh thạch tiền than.",
      "Đồ tốt kén người: chưa tới Nguyên Anh thì mặc vào cũng chẳng chịu nổi.",
      "Châu Thiên Hàn là nguyên liệu quý nhất ta từng rèn qua, nhưng đòi cả đội mới lấy được.",
      // Móc truyện chương 4 (#1464): Bằng Thất sà xuống từ vách núi (npc.bang_that)
      "Một bóng trắng sà xuống từ vách núi, hóa thiếu niên tóc bạc mắt vàng. Hắn xưng Bằng Thất, bảo ta đứng trên đất tộc hắn mà không biết sợ.",
      // Móc truyện chương 4 (#1464): Yến Bắc Quy ghé lò xem kiếm (npc.yen_bac_quy)
      "Một thanh niên tuấn tú phe phẩy quạt ghé lò xem kiếm, xưng Yến Bắc Quy, bảo kẻ có mắt tốt sớm muộn cũng cần một tri kỷ như hắn.",
    ],
    color: 0x5a3a6a,
  },
  // Sứ giả Huyền Vũ Môn (Bắc Minh, điểm đến phía bắc, mục 83 #2036): trưởng lão tuần biên Úy Trì Hàn đóng ở Hàn Vân Trạm — băng nguyên là rìa bắc Bắc Minh, hợp địa lý + cảnh giới Nguyên Anh.
  // Nguồn: `content-ClG6Ha-i.json` `content/npc/su_mon.yaml` `npc.uy_tri_han` (loi_gap: "Ta không có thời gian dạy. Tự đi, tự học, sống sót thì về kể ta nghe."); tên + giọng viết lại Tiên Giới, KHÔNG chữ Hán.
  // Đứng phía nam tâm trạm (2048, 3648), cách tram_truong_han 147 px, lai_buon_han / tho_ren_han ~102 px (> 64), trong trấn r 160, ô đi lại được (`data-integrity.test.ts` / `quests.test.ts` giữ).
  {
    id: "uy_tri_han",
    mapId: HAN_VAN_ID,
    name: "Úy Trì Hàn",
    title: "Sứ giả Huyền Vũ",
    x: 2048,
    y: 3710,
    dialog: [
      "Ta Úy Trì Hàn, trưởng lão tuần biên Huyền Vũ Môn. Bắc Minh sai ta đóng ở Hàn Vân dạy đồ đệ tự luyện: sống sót thì về kể, đừng mong ta dạy.",
      "Huyền Vũ Môn là đại tông đứng đầu Bắc Minh, trấn thủ phía bắc trên đất đọng trên mai rùa. Ngươi muốn làm đồ đệ ta? Được, nhưng đi đâu nói gì, ta phải biết.",
      "Biên cương ngoài kia không nể ai. Hạ yêu thú, mang nguyên liệu về trạm, ta nhìn được năng lực thật. Làm tròn thì ta có phần thưởng cho ngươi.",
      "Tông ta hệ đất và thủy, trấn thủ biên ải bao đời. Đá xếp trước miếu là lời nhắc còn có người nhớ. Ngươi lập uy ở đây, ta dẫn ngươi gặp bậc cao hơn tông.",
    ],
    color: 0x3a6a7a,
  },
  // Sứ giả Thanh Vân Kiếm Tông (Đại Ung, điểm đến tông môn mục 83 #3132): đệ tử Thanh Vân được đại tông sai tới Hàn Vân trạm xem biên sự.
  // Đại Ung (nhà Thanh Vân) CHƯA dựng bản đồ → mượn trạm bắc như sứ giả Huyền Vũ `uy_tri_han`; hợp cảnh giới thưởng Nguyên Anh (việc phụ `tv_kiem_han_van`).
  // Nguồn thoại: viết lại `docs/SO_LORE_DOT_4.md` mục 2 (kiếm để dùng không để treo; hệ kim chính đạo; hòa ước chỉ là giấy nếu không có người cầm kiếm) — KHÔNG chữ Hán, KHÔNG tên riêng truyện/game khác.
  // Sứ giả + việc phụ là MỘT đơn vị (dòng 3 hứa thưởng) — dựng cùng lúc với `tv_kiem_han_van`. Đứng NW tâm trạm (1975, 3585): trong trấn r160, cách 4 NPC hiện >64px (data-integrity giữ).
  {
    id: "to_kiem_thanh",
    mapId: HAN_VAN_ID,
    name: "Tô Kiếm Thanh",
    title: "Sứ giả Thanh Vân",
    x: 2005,
    y: 3625,
    dialog: [
      "Ta Tô Kiếm Thanh, sứ giả Thanh Vân Kiếm Tông. Đại tông sai ta tới Hàn Vân xem biên sự — kiếm của chúng ta là để dùng, không phải để treo, nên ta tìm kẻ dám ra tay.",
      "Thanh Vân Kiếm Tông ở giữa trung nguyên, hệ kim, chính đạo, kiếm khí rạch mây làm đôi. Hòa ước với các môn phái chỉ là giấy nếu không có người cầm kiếm đằng sau.",
      "Băng nguyên ngoài trạm có Cốt Tượng, xương dày máu bền. Hạ vài con, mang cốt về trạm, ta nhìn được tay kiếm của ngươi — làm tròn thì có thưởng.",
      "Đại sư huynh thường nói: kiếm giỏi chưa gì, biết dùng kiếm đúng chỗ mới là giỏi. Ngươi lập uy ở đây, ta sẽ tiến cử ngươi với bậc tiền bối trong tông.",
    ],
    color: 0x7a8ab0,
  },
  // Kiếm khách Yến Bắc Quy (Ngân Hạc Kiếm Tông, điểm đến nhánh bắc phụ thuộc Huyền Vũ, mục 83 #3132 PR2): tông nhỏ hệ hỏa, tham lam, đệ tử xuống núi phải thắng đủ trăm trận.
  // Đặt ở Hàn Vân Trạm — nối việc liên lạc Ngân Hạc ↔ Huyền Vũ (issue gợi ý "nối việc liên lạc với uy_tri_han"); trạm là khu an toàn, mốc cảnh giới chỉ chặn *nhận* việc (minRealm Trúc Cơ), KHÔNG chặn di chuyển vào trấn.
  // Nguồn thoại: viết lại `docs/SO_LORE_DOT_4.md` mục 3 (Yến Bắc Quy tự quảng cáo "người có mắt tốt… cần một tri kỷ"; giọng buôn bán quan hệ) — KHÔNG chữ Hán, KHÔNG xưng "bạn", KHÔNG tên riêng truyện/game khác.
  // Chưa vẽ mới (E không làm đồ hoạ; Dev I vẽ riêng sau): mượn khung kiếm nhân giả `kiem_nhan_gia` như sứ giả Thanh Vân (pushAlias trong gen-assets.mjs). Đứng SE tâm trạm (2110, 3600): trong trấn, không cản, cách 5 NPC hiện >64px (data-integrity giữ).
  {
    id: "yen_bac_quy",
    mapId: HAN_VAN_ID,
    name: "Yến Bắc Quy",
    title: "Kiếm khách Ngân Hạc",
    x: 2110,
    y: 3600,
    dialog: [
      "Ta Yến Bắc Quy, kiếm khách Ngân Hạc Kiếm Tông. Đạo hữu có đôi mắt tốt — người có mắt tốt, sớm muộn cũng cần một tri kỷ như ta.",
      "Ngân Hạc ta là tông nhỏ dưới trướng Huyền Vũ Môn, hệ hỏa. Đệ tử xuống núi phải thắng đủ trăm trận mới được về — ta đã thắng chín mươi chín, đang gác kiếm chờ trận cuối.",
      "Đạo hữu muốn bước vào cửa này, ta dẫn được. Chỉ là chuyện buôn bán mà thôi — ta thích đầu tư vào người có tương lai, chứ không phải lòng.",
      "Ta có tin cần gửi về Huyền Vũ Môn nhưng thân khách xứ, vào cửa đại tông thì mất công. Chịu mang tới cho Úy Trì Hàn ở trạm thì ta nhớ ơn — làm xong có quà cho đạo hữu.",
    ],
    color: 0xb07a5a,
  },
  // Tuyết Đao Quan (Lang Hoang, D1 #1466 lát A2): thợ rèn bộ V. Tâm trạm (2048, 3136), r 160 px; đứng bên phải tâm (+130, +30) như thợ rèn Lạc Hà (ô đi lại được, trong trạm: `data-integrity.test.ts` giữ).
  // Nhân vật GỐC Tiên Giới (`docs/KICH_BAN_CHUONG_5_6.md` mục 3.1); đã có tranh RIÊNG (mũ lông trắng, búa nhỏ + kìm kẹp sắt nung; #1465, rà soát #1806).
  {
    id: "tho_ren_tuyet_dao",
    mapId: LANG_HOANG_ID,
    name: "Đồng Lão Thiết",
    title: "Thợ rèn Tuyết Đao",
    x: 2178,
    y: 3166,
    dialog: [
      "Lò Tuyết Đao Quan nhóm lửa giữa gió thảo nguyên. Da Lang Hoang, nanh trăng, cốt Lang Vương: mang tới đây, thêm chút Linh thạch tiền than, ta rèn đồ Hóa Thần.",
      "Đồ tốt kén người: chưa tới Hóa Thần thì mặc vào cũng chẳng chịu nổi.",
      "Hồn tinh Thiên Lang chỉ có ở sói già nhất bãi. Hạ được con ấy là có thứ ta cần nhất để rèn một thanh kiếm ra hồn.",
      "Lửa lò ta phải nhóm gấp đôi dưới Hàn Vân mới chịu được gió bắc thảo nguyên này.",
      "Sói ở đây không như sói dưới Hàn Vân: đòn nặng, chạy nhanh, hú một tiếng là cả bầy kéo tới. Mặc đủ đồ rồi hẵng đi sâu.",
    ],
    color: 0x6a4a3a,
  },
  // Tuyết Đao Quan (Lang Hoang, #1465 giai đoạn 2 lát 1; `docs/KICH_BAN_CHUONG_5_6.md` mục 3.1): ba NPC giao việc phụ. Tâm trạm (2048, 3136), r 160 px;
  // nhân vật GỐC Tiên Giới (Ngô Cự, Chu Bách Lượng) và Đỗ Thập Tam Nương (nhân vật nguồn, dòng giới thiệu là lời gặp nguyên văn). Cả ba đã có tranh RIÊNG (#1465, rà soát #1806).
  {
    id: "quan_uy_tuyet_dao",
    mapId: LANG_HOANG_ID,
    name: "Ngô Cự",
    title: "Quan úy Tuyết Đao",
    x: 2048,
    y: 3016,
    dialog: [
      "Tuyết Đao Quan giữ cửa bắc Lang Hoang, sau lưng là đất thú. Ai qua ải cũng phải ghi tên, kể cả tu sĩ Hóa Thần.",
      "Ba đêm nay lang mẹ kéo tới chân ải, đứng nhìn về phía nam rồi đào đất. Binh của ta không dám bắn.",
      "Sử chép thú triều tràn khỏi Lang Lĩnh. Ta giữ ải mười năm, chưa thấy con lang nào đánh vào.",
      "Cổng nam xuống Hàn Vân Lĩnh, cổng bắc lên Uy Vân Kinh. Qua cổng nào cũng mang đủ đan, ải này không phát đan.",
      "Lính ải thiếu người mà thiếu cả lương. Ai hạ giúp ta mấy con sói đen quấy quanh ải thì ta nhớ ơn.",
    ],
    color: 0x4a5a7a,
  },
  {
    id: "lai_buon_tuyet_dao",
    mapId: LANG_HOANG_ID,
    name: "Chu Bách Lượng",
    title: "Lái buôn qua ải",
    x: 1928,
    y: 3156,
    dialog: [
      "Ta buôn qua lại Hàn Vân và Kinh Đô nhiều năm rồi, năm nào phí qua ải cũng tăng.",
      "Phí qua ải tính theo tu vi: người càng mạnh, ải càng thu nhiều. Thế đạo bây giờ vậy.",
      "Da sói, nanh trăng ngoài bãi, thợ rèn Tuyết Đao nhận hết. Ta chỉ thiếu tiền nộp cho đủ phí ải.",
      "Xe lương chở thịt khô lên bắc năm nay nhiều hơn mọi năm. Chở cho ai thì không ai dám hỏi.",
      "Đừng tin thương nhân nào nói đường bắc yên ổn. Kể cả ta.",
    ],
    color: 0x8a6a3a,
  },
  {
    id: "do_thap_tam_nuong",
    mapId: LANG_HOANG_ID,
    name: "Đỗ Thập Tam Nương",
    title: "Tán tu",
    x: 1948,
    y: 3066,
    dialog: [
      "Đỗ Thập Tam Nương. Con thứ mười ba nhà thợ săn. Ngươi có rượu không? Không có thì ta mời.",
      "Cây cung này cao hơn ta, ba năm rồi vẫn chưa kéo đủ. Cứ nhìn đi, rồi sẽ có ngày nó nghe lời.",
      "Tán tu như ta không có tông môn che lưng. Qua ải phải tự lo, hàng lậu cũng phải tự mang.",
      "Thiên hạ cười tán tu chỉ đáng làm bia cho người ta. Ta muốn cho họ thấy tán tu cũng lên được.",
      "Sói Lang Hoang không giống sói ở quê ta. Có con đứng yên nhìn ta giương cung, rồi quay đi như đã biết hết.",
    ],
    color: 0x6a8a5a,
  },
  // Hai cao nhân của chuỗi chính chương 5 (#1465 giai đoạn 2 lát 2; `docs/KICH_BAN_CHUONG_5_6.md` mục 3.1): Đoan Mộc Thu ngồi trên mái quán ải, Lạc Thanh Sơn nghỉ chân gánh củi ở trạm.
  // Nhân vật NGUỒN (`npc.quan_ky_chan_quan`, `npc.phu_son_lao_nhan`): tên, nét và lời gặp NGUYÊN VĂN làm dòng giới thiệu, bỏ tên riêng ngoài phạm vi mục 75. Cả hai đã có tranh RIÊNG (#1465, rà soát #1806).
  {
    id: "doan_moc_thu",
    mapId: LANG_HOANG_ID,
    name: "Đoan Mộc Thu",
    title: "Người xem cờ",
    x: 2148,
    y: 3076,
    dialog: [
      "Ngươi đi nước này, ta cược ngươi thua. Đừng nhìn vỏ hạt dưa dưới chân, nhìn bãi cờ ngoài ải kia kìa.",
      "Sử chép thú triều tràn từ Lang Lĩnh xuống. Ta ngồi trên mái quán này ba trăm năm, chưa thấy lang nào đánh ải bao giờ.",
      "Lang mẹ không đánh ải. Chúng lần theo máu. Máu của ai thì ngươi tự đi hỏi, ta chỉ xem cờ.",
      "Ba trăm năm trước ta ra tay một lần, cứu nhầm một kẻ về sau thành ma đầu. Từ đó ta chỉ ngồi xem.",
      "Muốn nghe nước cờ kế thì xuống bãi hạ vài chục Dã Lang, rồi sang hỏi lão tiều phu ngồi nghỉ chân kia.",
    ],
    color: 0x4a8a8a,
  },
  {
    id: "lac_thanh_son",
    mapId: LANG_HOANG_ID,
    name: "Lạc Thanh Sơn",
    title: "Lão tiều phu",
    x: 2098,
    y: 3236,
    dialog: [
      "Đường dài, gánh nặng. Đi cùng một quãng chứ? Ngươi gánh thử một đoạn, gánh rồi mới biết đường xa thế nào.",
      "Ta tu bằng gánh củi mà lên tới đỉnh, tạp linh căn, chẳng ai coi ra gì. Củi nặng thì vai biết, đạo nặng thì lòng biết.",
      "Lang con ở bãi này bị bắt từng lứa, nhốt lồng mà đi. Gánh củi còn thấy mỏi, ngươi thử nghĩ kẻ yếu bị bắt phải đi bao xa.",
      "Ta ghét nhất kẻ cậy mạnh hiếp yếu. Ai chặn đường ta thì ta cho gánh thử một lần, gánh xong thì chừa.",
      "Ngươi gánh thử mười tấm da sói ngoài bãi về cho Quan úy, đừng bỏ giữa đường. Gánh xong sẽ thấy điều người cậy mạnh chẳng bao giờ thấy.",
    ],
    color: 0x7a6a4a,
  },
  // Trạm Uy Vân Kinh (chương 6, #1465 giai đoạn 2 lát 3; `docs/KICH_BAN_CHUONG_5_6.md` mục 4.1): năm NPC giao / dẫn chuỗi chính + hai việc phụ. Tâm trạm (2048, 3136), r 160 px. Đô úy Lỗ Trọng, Đạo cô Thanh Tố,
  // Đàm bà và Phong chủ Tạ Hoài Chu là nhân vật GỐC Tiên Giới; Cố Tẫn là nhân vật nguồn (`npc.co_tan`, lời gặp nguyên văn làm dòng giới thiệu). Thợ rèn Mặc Lão Thiết (`tho_ren_uy_van`) vào ở lát D2 của D1 (#1466). Mỗi người đã có tranh RIÊNG (#1465 lát 3; Lỗ Trọng vẽ lại ở #1806 lô 1 để khác hẳn Ngô Cự).
  {
    id: "do_uy_uy_van",
    mapId: UY_VAN_ID,
    name: "Lỗ Trọng",
    title: "Đô úy Uy Vân",
    x: 2048,
    y: 3020,
    dialog: [
      "Kinh đô này bình yên là nhờ huyết trận. Ngươi vào được, ra được, không ai đụng tới. Đừng hỏi trận được dựng bằng gì.",
      "Ta giữ cổng nam mười lăm năm. Quân lệnh chỉ có một điều: ai mang sổ trận tới thì dẫn vào, ai hỏi sổ trận thì dẫn ra.",
      "Ngoài trận là bãi ma vật: Ngạ Quỷ, Cương Thi, bóng đỏ. Đừng đi sâu khi chưa đủ Hóa Thần và đan.",
      "Điện huyết trận có Hộ Pháp canh. Nghe nói Phong chủ ngồi trong đó, ghi sổ cho cả trận. Ta chưa vào bao giờ.",
      "Có việc cần thì nói với ta; không thì tìm Đàm bà bán đèn ở cổng, bà ấy nhớ nhiều chuyện hơn ta.",
    ],
    color: 0x7a3a3a,
  },
  {
    id: "dam_ba",
    mapId: UY_VAN_ID,
    name: "Đàm bà",
    title: "Bà bán đèn đỏ",
    x: 1948,
    y: 3216,
    dialog: [
      "Đèn đỏ này thắp nhớ ba nghìn người ngã xuống. Kẻ nói ba nghìn, kẻ nói hơn. Ta chỉ nhớ: không đứa nào trong đó mặc áo Huyết Sát.",
      "Mỗi nhà quanh cổng kinh đô thắp một ngọn tới sáng. Đèn tắt là có người đi mà không ai nhớ.",
      "Ta bán đèn ba mươi năm, chưa bán cho tông phái nào. Họ có đèn riêng, đỏ hơn, tanh hơn.",
      "Năm ấy trận khắc xong trước thú triều ba tháng. Dân hỏi vì sao, quan bảo đừng hỏi.",
      "Ngươi hạ mấy con bóng đỏ ngoài trận, nhặt mảnh sổ chúng rơi. Sổ nói thay ta được.",
    ],
    color: 0x9a5a3a,
  },
  {
    id: "co_tan",
    mapId: UY_VAN_ID,
    name: "Cố Tẫn",
    title: "Lính mài đao",
    x: 2158,
    y: 3196,
    dialog: [
      "Cố Tẫn. Muốn đánh thì đánh, muốn đi thì đi. Đừng đứng đó nhìn.",
      "Ta là lính ải, áo giáp này của người chết trước. Tên ta cũng do người ta đặt cho, ta không nhớ cha mẹ.",
      "Đêm nào ta cũng mơ thấy mặt trời cháy, mà ta chưa từng thấy mặt trời nào như thế.",
      "Ta trọng người đứng ở ải. Kẻ đứng sau lưng người khác mà không giơ tay thì ta khinh.",
      "Muốn nghe thì ngồi xuống mài đao với ta. Không thì đi hạ ma vật, đừng đứng giữa.",
    ],
    color: 0xc0603a,
  },
  {
    id: "dao_co_do_tin",
    mapId: UY_VAN_ID,
    name: "Thanh Tố",
    title: "Đạo cô dò tin",
    x: 1938,
    y: 3076,
    dialog: [
      "Ta dò tin trong kinh đô cho người trả giá cao nhất, kể cả người đã chết. Ngươi trả bằng gì?",
      "Sổ huyết trận bị xé thành trăm mảnh, giấu khắp nơi: bóng đỏ nuốt, ma vật cắn, lính ải đốt. Ghép lại thì biết ai ký.",
      "Ta chỉ ghép, không tin. Tin là việc của người còn sống sau khi đọc.",
      "Chân truyền Huyết Sát Tông qua lại điện trận như chợ. Chúng biết sổ nói gì, chỉ không biết ngươi biết.",
      "Mang mảnh sổ về cho ta. Đủ sáu mảnh thì ta đọc được một đoạn.",
    ],
    color: 0x5a4a8a,
  },
  {
    id: "phong_chu",
    mapId: UY_VAN_ID,
    name: "Tạ Hoài Chu",
    title: "Phong chủ ghi sổ",
    x: 2158,
    y: 3076,
    dialog: [
      "Ta ghi sổ. Ta không bảo ai tế.",
      "Hỏi ta ai bảo, ngươi sẽ nghe một cái tên mà nghe rồi, ngươi sẽ không còn muốn hỏi nữa.",
      "Ba nghìn người, con số ghi trước ba tháng. Ta chỉ cầm bút, không cầm dao.",
      "Điện này do Hộ Pháp giữ, vì ta không cầm dao. Ngươi muốn gặp ta thì phải qua nó.",
      "Mực dấu Phong chủ đen như máu khô. Ta nhìn nó mỗi đêm, chưa đêm nào quên được.",
    ],
    color: 0x3a3a4a,
  },
  // Thợ rèn Uy Vân Kinh (D1 #1466 lát D2; `docs/KICH_BAN_CHUONG_5_6.md` mục 4.1): rèn hài và ngọc bội bộ V từ Huyết Ảnh Tinh + Tủy Phi Cương (`UY_VAN_RECIPES`). Nhân vật GỐC Tiên Giới.
  // Tâm trạm (2048, 3136), r 160 px; đứng phía nam tâm, giữa Đàm bà và Cố Tẫn (ô đi lại được, trong trạm: `data-integrity.test.ts` giữ). Đã có tranh RIÊNG (búa lớn, băng trán; `npc-chuong-5-6-sprites.test.ts` giữ).
  {
    id: "tho_ren_uy_van",
    mapId: UY_VAN_ID,
    name: "Mặc Lão Thiết",
    title: "Thợ rèn Uy Vân",
    x: 2048,
    y: 3226,
    dialog: [
      "Lò nhà ta ở Uy Vân Kinh chỉ nhận hai thứ: Huyết Ảnh Tinh và Tủy Phi Cương. Mang tới, thêm chút Linh thạch tiền than, ta rèn hài và ngọc bội Hóa Thần.",
      "Kiếm, bào, phù thì xuống Tuyết Đao Quan mà rèn. Ta chỉ làm đồ đeo: nhỏ, mà vừa thân người.",
      "Huyết Ảnh Tinh nhặt từ bóng đỏ ngoài trận, Tủy Phi Cương lấy từ xác Cương Thi. Gớm thật, nhưng qua lửa lò thì sạch.",
      "Đồ rèn từ thứ này đeo vào thấy mát tay, đừng sợ. Thứ đáng sợ là kẻ dựng trận, không phải cái lò của ta.",
      "Ta rèn bốn mươi năm, chưa hỏi nguyên liệu từ đâu mà ra. Hỏi nhiều thì lò nguội.",
    ],
    color: 0x5a3a4a,
  },
  // Bến Vong Xuyên (Triều Khư, #1663 lát 7-B1; `docs/QUAI_LUYEN_HU_HOP_THE_DE_XUAT.md` mục 5.3): thợ rèn bộ VI. Tâm trạm (2048, 3136), r 160 px; đứng bên phải tâm (+130, +30) như thợ rèn Tuyết Đao (ô đi lại được, trong trạm:
  // `data-integrity.test.ts` giữ). Nhân vật GỐC Tiên Giới; đã có tranh RIÊNG (rà soát #1806). Lời thoại: nguyên liệu (Giao tộc, hồn nước) và nét cốt truyện chương 7 (triều rút lộ phố cổ, Lão Đò).
  {
    id: "tho_ren_ben_vong_xuyen",
    mapId: TRIEU_KHU_ID,
    name: "Hải Lão Thiết",
    title: "Thợ rèn Bến Vong Xuyên",
    x: 2178,
    y: 3166,
    dialog: [
      "Lò Bến Vong Xuyên cháy xanh như lửa ma. Mang Gân Giao Hàn, Lân Giao Long, Sừng Giao Long, Cốt Long Huyết, Xác Trầm Hồ tới, thêm Linh thạch tiền than, ta rèn đồ Luyện Hư.",
      "Lân giao rèn thành bào thì nước mặn cũng khó thấm. Sừng giao rèn thành kiếm thì chẳng cần mài, chém xuống nước không gợn một vòng.",
      "Cốt Long Huyết chỉ có ở Long Huyết Giao Vương và Giao Hoàng. Đốt xương đỏ sẫm, giữa nước lạnh vẫn ấm: kiếm hay phù nào có nó thì khác hẳn.",
      "Xác Trầm Hồ vớt từ chỗ nước chết: Nịch Hồn, Thủy Thi, Hải U Linh. Gớm thật, nhưng qua lửa lò thì sạch, hài với ngọc bội làm từ nó đeo vào mát tay.",
      "Triều rút thì bãi này lộ ra cả phố cổ dưới đáy, đèn còn treo mà không ai thắp. Chưa đủ Luyện Hư và đan thì đừng đi sâu: kẻ vào mà quên đường ra, Lão Đò cũng chẳng chở về.",
    ],
    color: 0x3a5a6a,
  },
  // Triều Khư (#1663 lát 7-C; `docs/KICH_BAN_CHUONG_7_8.md` mục 3.1): năm NPC mới của trạm Bến Vong Xuyên (tâm (2048, 3136), r 160 px; chỗ đứng đo bằng kiểu `npc-spot`: trong trạm, ô đi lại được,
  // cách nhau > 90 px và cách thợ rèn Hải Lão Thiết). Lão Đò và Minh Độ lấy từ nguồn (`NGUON_NOI_DUNG.md` mục 3, `du_lieu`), ba người còn lại GỐC Tiên Giới (tên chốt ở Từ điển #1690). Ảnh riêng do B vẽ
  // trước (#1691, khung `npc-<id>`). Lời thoại 4 dòng (25-170 ký tự), dòng đầu là giới thiệu cố định (`npc-dialogue.test.ts` ORIG_INTROS).
  {
    id: "lao_do",
    mapId: TRIEU_KHU_ID,
    name: "Lão Đò",
    title: "Người chở đò Bến Vong Xuyên",
    x: 2118,
    y: 3246,
    dialog: [
      "Ta chở người qua bến Vong Xuyên từ trước khi bến có tên. Ngươi muốn qua thì đứng đó chờ nước, đừng hỏi ta lấy gì. Ta chỉ nhận một thứ.",
      "Triều rút thì lộ phố cổ dưới đáy, triều dâng thì chìm lại. Mỗi lần rút, nước đi xa hơn một chút. Ngươi đếm được thì đếm, ta đã thôi đếm từ lâu.",
      "Giao canh mộ rồng, còn ta canh một thứ khác. Hạ hai con giữ mộ rồi quay lại đây: ta sẽ nói vì sao ta ở bến này lâu như vậy.",
      "Phía nam là đường về kinh đô, phía bắc là cát và điện cổ. Qua cổng bắc rồi thì đừng ngoái lại nhìn nước: nước nhớ mặt người.",
    ],
    color: 0x6a5a3a,
  },
  {
    id: "minh_do",
    mapId: TRIEU_KHU_ID,
    name: "Minh Độ",
    title: "Tăng nhân Bến Vong Xuyên",
    x: 1958,
    y: 3036,
    dialog: [
      "A di đà. Bần tăng Minh Độ, còn giữ chiếc vảy rắn từ miếu Xà Nương. Ở bến này bần tăng đếm triều rút thay những người không còn sức đếm.",
      "Bia dưới đáy ghi mỗi lần triều rút ngắn hơn lần trước. Bần tăng đếm tới cuối, con số rơi vào năm ba nghìn. Đó không phải năm. Đó là ngày.",
      "Mảnh bia rơi từ Hải U Linh: hồn nước giữ bia như giữ nhà. Nhặt đủ sáu mảnh, đem cho Quy Trầm đọc, lão nhớ chuyện ngày đất sụp.",
      "Giao canh mộ rồng chứ không canh báu vật. Dưới mộ là chỗ phong ấn rạn. Hạ Long Huyết Giao Vương rồi Giao Hoàng, bần tăng sẽ nói thêm.",
    ],
    color: 0xc88a2a,
  },
  {
    id: "ong_chai_trieu_khu",
    mapId: TRIEU_KHU_ID,
    name: "Lý Triều Sinh",
    title: "Ông chài Bến Vong Xuyên",
    x: 1918,
    y: 3126,
    dialog: [
      "Triều rút đêm nay lại sớm hơn đêm trước. Ông nội ta đếm được ba ngày, cha ta hai ngày, ta chỉ còn đếm được một. Ngươi hỏi Minh Độ, sư biết con số.",
      "Bãi này lộ ra cả phố cổ. Lưới ta mắc vào mái điện chìm, kéo lên toàn vảy giao. Giao bầy kẹt giữa bãi, ngươi hạ giúp thì phường chài mang ơn.",
      "Hồn nước thì ta không sợ: chúng chỉ giữ bia, không đuổi người. Giao thì khác, cả đàn quây lại là chạy cũng khó.",
      "Muốn nghe đêm triều rút thì ngồi cùng ta ở mép bến. Nước rút không tiếng, chỉ có mùi mặn đổi đi.",
    ],
    color: 0x4a6a8a,
  },
  {
    id: "quy_tram",
    mapId: TRIEU_KHU_ID,
    name: "Quy Trầm",
    title: "Lão Quy tộc",
    x: 2148,
    y: 3046,
    dialog: [
      "Ta là Quy Trầm, nhớ ngày đất sụp. Ngươi đừng thấy ta chậm mà coi thường: Quy tộc chậm vì nhớ nhiều, không phải vì quên.",
      "Đất sụp từ giữa ra. Ta nhớ rõ chỗ ấy, ngay dưới cánh cửa treo trên trời. Người ta nói cửa đóng cho yên. Cửa đóng rồi, đáy mới rạn.",
      "Mảnh bia ngươi mang đây đọc được: chữ đếm ngày, ngày nào cũng ngắn đi. Còn mấy lần triều rút nữa thì bia không ghi, vì người khắc bia cũng không biết.",
      "Muốn biết ai khoá cửa thì hỏi người chở đò ở bến. Ta nhớ mặt họ, mà ta không nói thay.",
    ],
    color: 0x6a8a5a,
  },
  {
    id: "nguoi_giu_den_ben",
    mapId: TRIEU_KHU_ID,
    name: "Tào Đăng",
    title: "Người giữ đèn cuối bến",
    x: 2058,
    y: 3006,
    dialog: [
      "Đèn này thắp ở cuối bến từ ba nghìn năm trước, ta chỉ là người thay dầu. Sương mặn ăn tim đèn, mỗi đêm phải thay một lượt.",
      "Triều rút thì lộ đường đá dưới nước, đèn soi cho thuyền khỏi lạc. Nịch Hồn bò lên đường đá, ta dọn một lần là chúng đòi lại một lần.",
      "Dầu đèn ta nấu từ lân giao: lân giao cháy chậm, sáng xanh, sương mặn không dập được. Ai mang đủ lân thì ta đổi công dọn.",
      "Đứng dưới đèn là an toàn, ra khỏi vòng sáng thì tự lo. Hải U Linh thích chỗ tối.",
    ],
    color: 0x5a5a6a,
  },
  // Vọng Quan (U Hồn Điện, #1663 lát 8-B1; `docs/QUAI_LUYEN_HU_HOP_THE_DE_XUAT.md` mục 5.3): thợ rèn bộ VII. Tâm trạm (2048, 3136), r 160 px; đứng bên phải tâm (+130, +30) như thợ rèn Bến Vong Xuyên (ô đi lại được, trong trạm;
  // `u-hon-dien-vat-pham.test.ts` giữ). Nhân vật GỐC Tiên Giới; đã có tranh RIÊNG (rà soát #1806). Lời thoại: nguyên liệu Hạt tộc và nét cốt truyện chương 8 (ải cuối, cát chuyển màu tím).
  {
    id: "tho_ren_vong_quan",
    mapId: U_HON_DIEN_ID,
    name: "Sa Lão Thiết",
    title: "Thợ rèn Vọng Quan",
    x: 2178,
    y: 3166,
    dialog: [
      "Lò Vọng Quan nhóm bằng than sa mạc. Mang Nang Độc Hạt, Gai Độc Hạt Vương, Đuôi Cửu Tiết, Tủy Tử Sa, Kim Đuôi Cát tới, thêm Linh thạch tiền than, ta rèn đồ Hợp Thể.",
      "Nang Độc Hạt phải hơ qua lửa ba lượt mới bớt độc: đem ghép thành bào thì cát bay đao chém đều không thủng. Hài với ngọc bội cũng ăn của nó, đeo vào nhẹ như không.",
      "Gai Độc Hạt Vương làm kiếm: Mê Hạt Vệ, Cửu Tiết Hạt, Tử Sa Hạt Vương đều mang. Đuôi Cửu Tiết chỉ Cửu Tiết Hạt và Thiên Độc Hạt có; kiếm với bào mỗi món cần hai khúc.",
      "Tủy Tử Sa chỉ có ở hai con trùm Hạt, Kim Đuôi Cát thì Thiên Độc Hạt rụng ra lẫn trong cát: cả hai khâu vào một lá bùa là ra Kim Sa Phù, đeo vào chân lướt trên cát.",
      "Vọng Quan là ải cuối trước U Hồn Điện: chỗ Thiên Độc Hạt thở ra, cát chuyển màu tím. Chưa đủ Hợp Thể và đan thì đừng đi sâu; ngửi mùi hoa ngọt giữa sa mạc thì quay lại.",
    ],
    color: 0x8a6a3a,
  },
  // Tiểu Phong Quan (Kiếm Trạch, #1703 lát 9-B1; `docs/QUAI_DAI_THUA_DO_KIEP_DE_XUAT.md` mục 5.3): thợ rèn bộ VIII. Tâm trạm (2048, 3136), r 160 px; đứng bên phải tâm (+130, +30) như các thợ rèn trước (ô đi lại được, trong trạm: `data-integrity.test.ts` giữ).
  // Nhân vật GỐC Tiên Giới; đã có tranh RIÊNG (vẽ lại ở #1806 lô 1: đầu trọc bịt mắt, kiếm gãy trên đe). Lời thoại: nguyên liệu (kiếm gãy, khôi lỗi, âm binh) và nét cốt truyện chương 9 (kiếm của liên quân rơi lên bờ, kiếm nào cũng gãy ở mũi).
  {
    id: "tho_ren_tieu_phong_quan",
    mapId: KIEM_TRACH_ID,
    name: "Đoạn Lão Thiết",
    title: "Thợ rèn Tiểu Phong Quan",
    x: 2178,
    y: 3166,
    dialog: [
      "Lò Tiểu Phong Quan cháy trắng như ánh kiếm. Mang Tàn Kiếm Ý, Cổ Khôi Tàn Giáp, Cổ Khôi Hạch, Hỗn Nguyên Kim Tủy, Âm Binh Lệnh tới, ta rèn đồ Đại Thừa.",
      "Kiếm của liên quân rơi lên bờ này, thanh nào cũng gãy ở mũi. Ta rèn lại bằng kiếm ý còn sót: lưỡi mỏng như giấy mà chém ra nghe tiếng vạn kiếm rên.",
      "Hỗn Nguyên Kim Tủy chỉ có ở Cổ Chiến Khôi Lỗi, Cổ Chiến Khôi Tướng và Ngũ Tổ Tàn Trận. Một giọt nặng như hòn sắt: kiếm nào có nó thì khác hẳn.",
      "Cổ Khôi Tàn Giáp, Cổ Khôi Hạch lấy từ khôi lỗi, Âm Binh Lệnh từ đội tuần đêm. Gớm thật, nhưng qua lửa lò thì sạch, hài với ngọc bội đeo vào mát tay.",
      "Ở Kiếm Trạch đừng đi sâu khi chưa đủ Đại Thừa và đan: kẻ ngã xuống đây, kiếm gãy dưới bùn nhớ tên kẻ ấy rất lâu.",
    ],
    color: 0x6a7480,
  },
  // Tiểu Phong Quan (Kiếm Trạch, #1703 lát 9-C; `docs/KICH_BAN_CHUONG_9_10.md` mục 3.1): bốn NPC mới cùng thợ rèn (đã có ở lát 9-B1) và Quan úy Phương Hộ (đã có ở Vọng Quan). Tâm trạm (2048, 3136), r 160 px; chỗ đứng đo kiểu `npc-spot`
  // (trong trạm, không đè ô cản, cách nhau > 64 px). Nhân vật GỐC Tiên Giới (ý từ `ev.di_bao_kiem_trach` / `ev.di_bao_kiem_dai` và lore bia Đoạn Thiên, ghi ở `NGUON_NOI_DUNG.md`); tranh RIÊNG do B vẽ (#1728).
  // Lời thoại 4 dòng, dòng đầu là giới thiệu cố định (`npc-dialogue.test.ts` ORIG_INTROS).
  {
    id: "quan_thu_tieu_phong",
    mapId: KIEM_TRACH_ID,
    name: "Chu Kiếm",
    title: "Quan thủ ải Tiểu Phong",
    x: 2048,
    y: 3006,
    dialog: [
      "Tiểu Phong Quan là trạm cuối trước đất xám. Từ đây trở ra đều là chiến trường cũ, kiếm cắm thành rừng, gió lùa qua vạn thanh cùng rên một lúc.",
      "Ta là Chu Kiếm, quan thủ ải. Thanh kiếm gãy mũi ngoài đầm đều là của liên quân năm người, không ai chịu nhận. Ta chỉ ghi sổ, không tranh cãi.",
      "Kiếm Linh là kiếm không chịu nằm xuống, ra chiêu y người cầm xưa. Hạ chúng thì nhặt được mảnh kiếm ý, đem cho Mạc Quy ghép lại, đừng đem bán.",
      "Tàn bia nằm sâu trong đất xám, do Vạn Kiếm Oán Hồn và trận nhãn Ngũ Tổ canh. Lập đội ba bốn người rồi hẵng vào, một mình vào đó chỉ để lại thêm một thanh kiếm gãy.",
    ],
    color: 0x6a7a8c,
  },
  {
    id: "kiem_nhan_gia",
    mapId: KIEM_TRACH_ID,
    name: "Mạc Quy",
    title: "Kiếm nô già",
    x: 1928,
    y: 3206,
    dialog: [
      "Kiếm gãy nào cũng gãy ở mũi. Ta nhặt ba mươi năm mà chưa tìm được cái mũi nào. Có kẻ bảo mũi ở xa lắm, ở chỗ một thiếu niên nào đó.",
      "Giữa đầm có một thanh kiếm lành, tiếng ngân trong trẻo không lẫn vào đâu. Ta chưa dám chạm chuôi: oán khí vạn kiếm gãy sẽ dựng thành hình người.",
      "Ngươi hạ Kiếm Linh, nhặt mảnh kiếm ý mang về, ta ghép thành thanh kiếm dù gãy mũi cũng chịu nằm yên, rồi trả công. Kiếm nào cũng đáng được nằm.",
      "Ai cầm kiếm ở đây lâu rồi cũng nghe kiếm nói. Ta nghe nó đọc tên chủ cũ, mỗi sáng một người, năm người, không ai chịu nhận.",
    ],
    color: 0x7a6a4a,
  },
  {
    id: "sa_di_giu_bia",
    mapId: KIEM_TRACH_ID,
    name: "Vô Ngôn",
    title: "Sa di giữ bia",
    x: 2148,
    y: 3026,
    dialog: [
      "Bia khắc năm cái tên. Dòng cuối bị đục đi, khắc lại, rồi lại đục. Người đục không phải kẻ thù: là chính người khắc.",
      "Ta là Vô Ngôn, sa di quét sân bên tàn bia. Sư phụ dặn quét mà đừng đọc, nhưng gió lật cát mỗi đêm, mỗi đêm hiện thêm một nét.",
      "Mảnh bia còn lại nằm ở trận nhãn Ngũ Tổ, dưới chân Vạn Kiếm Oán Hồn. Ai nhặt mảnh bia lên thì người ấy tới để nghe, không phải để lấy.",
      "Nghe xong nửa câu trên bia, ngươi sẽ muốn đọc nửa còn lại. Ta chưa dám đọc trọn, ngươi đọc rồi thì kể cho ta một dòng, một dòng thôi.",
    ],
    color: 0xa89a6a,
  },
  {
    id: "doi_truong_tuan_tieu_phong",
    mapId: KIEM_TRACH_ID,
    name: "Hạ Tòng",
    title: "Đội trưởng tuần ải",
    x: 1918,
    y: 3106,
    dialog: [
      "Ta là Hạ Tòng, đội trưởng tuần ải. Đội tuần của ta đi sáu người mỗi đêm, sáng ra đếm lại thì thiếu một, mà không ai nhớ người đó tên gì.",
      "Âm Binh tuần đêm chặn đường ải, đi thành hàng mà không có bóng. Hạ bốn mươi con, mang về sáu tấm lệnh bài, ta ghi sổ trả công cho ngươi.",
      "Cổ Chiến Khôi Binh bước đều qua bao đời không lệch nhịp. Ta đếm quân mỗi sáng: thiếu một con thì báo, thừa một con cũng báo.",
      "Cờ trên Kiếm Đài đã bị nhổ, nhưng kẻ nhổ cờ không quay lại. Đoạn Thiên Chiến Hồn đang đợi ở đó, ngươi đừng đi một mình.",
    ],
    color: 0x4a5a66,
  },
  // U Hồn Điện (#1663 lát 8-C; `docs/KICH_BAN_CHUONG_7_8.md` mục 4.1): năm NPC mới của trạm Vọng Quan (cùng hình học trạm với Bến Vong Xuyên: tâm (2048, 3136), r 160 px; chỗ đứng đo kiểu `npc-spot`).
  // `bang_that` lấy từ nguồn (`NGUON_NOI_DUNG.md` mục 3, `du_lieu`), bốn người còn lại GỐC Tiên Giới (tên theo Từ điển #1690). Ảnh riêng do B vẽ trước (#1691, khung `npc-<id>`). Lời thoại 4 dòng (25-170 ký tự),
  // dòng đầu là giới thiệu cố định (`npc-dialogue.test.ts` ORIG_INTROS).
  {
    id: "quan_uy_vong_quan",
    mapId: U_HON_DIEN_ID,
    name: "Phương Hộ",
    title: "Quan úy ải Vọng Quan",
    x: 1918,
    y: 3126,
    dialog: [
      "Ải Vọng Quan giữ cho người sống khỏi vào, không giữ cho cái chết khỏi ra. Ngươi tới được đây thì đã là Hợp Thể, nhưng sa mạc phía trước không nể cảnh giới.",
      "Trong trạm có một kẻ đào mộ. Hạt tộc đòi người, ta chưa quyết giao hay không. Hỏi hắn, rồi hỏi lão giữ bia: hai người nói không giống nhau, nhưng đều không nói dối.",
      "Sử người chép Yêu Hoàng muốn cướp cửa trời. Bia Hạt tộc chép khác. Ta là lính, không phải thầy chép sử: ta chỉ biết ai đứng trước cửa thì kẻ đó đang chắn.",
      "Cát ngoài ải hay đổi hướng gió. Thấy cát chuyển màu tím là Thiên Độc Hạt ở gần, quay lại. Cửu Tiết Hạt đập đất thì né sang bên, đừng lùi thẳng.",
    ],
    color: 0x7a6a3a,
  },
  {
    id: "bang_that",
    mapId: U_HON_DIEN_ID,
    name: "Bằng Thất",
    title: "Thiếu chủ Bằng tộc",
    x: 1958,
    y: 3036,
    dialog: [
      "Ta là Bằng Thất, cháu của lão bằng ở Hàn Vân. Ta tới U Hồn Điện tìm người nằm dưới cát. Ngươi chớ cản: ba nghìn năm nay chưa ai tới thăm Hoàng.",
      "Nghe nói Ngũ Tổ chém Hoàng vì Hoàng muốn cướp cửa. Ta đã tin điều đó nửa đời. Nay đứng ở đây, ta không còn chắc điều gì.",
      "Đêm nào ta cũng nghe tiếng ai nói trong đầu, giọng già, mệt, không giận. Nó nói một câu, mà tỉnh dậy ta quên sạch.",
      "Nếu ngươi thấy mắt ta đổi màu thì đừng sợ, cũng đừng đứng lại nghe. Cứ đi, ta sẽ tự đứng dậy.",
    ],
    color: 0x2a3a6a,
  },
  {
    id: "tho_mo_ho_tam_chi",
    mapId: U_HON_DIEN_ID,
    name: "Hồ Tam Chỉ",
    title: "Kẻ trộm mộ",
    x: 2118,
    y: 3246,
    dialog: [
      "Ta lấy mảnh bia, không lấy vàng. Ai đào mộ mà không lấy vàng? Ta chỉ muốn biết trên bia ghi gì. Giờ ta biết, ta không muốn biết nữa.",
      "Hạt tộc truy ta ba đêm qua cát. Chúng không đòi mạng, chúng đòi lại mảnh bia. Ta giữ nó trong áo, nặng hơn cả túi vàng ta từng khiêng.",
      "Mộ thần giữ nước nằm sau cồn cát phía đông. Dưới đó nước còn chảy, trên cát thì không. Chỗ nào Huyết Vĩ Hạt canh dày thì chỗ đó có nước.",
      "Muốn lấy đường lui thì mang cho ta mười túi nang độc: thợ độc tẩm làm thuốc xua Hạt, ta bôi lên áo là chúng không đuổi nữa.",
    ],
    color: 0x4a4a3a,
  },
  {
    id: "lai_buon_vong_quan",
    mapId: U_HON_DIEN_ID,
    name: "Mạc Thanh",
    title: "Lái buôn cạn nước",
    x: 2148,
    y: 3046,
    dialog: [
      "Ta là Mạc Thanh, lái buôn cạn nước. Đoàn của ta lạc ba ngày giữa cát, giờ chỉ còn một bầu nước và ba con lạc đà biết nhìn người.",
      "Sa Hạt bò ra từ cồn cát, hai ba con một lượt. Hạ chúng thì dưới bụng có nang độc, thợ độc trả giá cao, ta đổi nước cho ngươi.",
      "Ở sa mạc này nước quý hơn Linh thạch, quý hơn tu vi. Ngươi đừng cười: kẻ lạc đường đầu tiên chết vì khát, kẻ thứ hai mới chết vì Hạt.",
      "Vọng Quan thu thuế không nhiều, nhưng hỏi tên người rất kỹ. Quan úy Phương Hộ nhớ mặt từng kẻ qua ải, nói dối với ông ấy chỉ thiệt mình.",
    ],
    color: 0x3a6a7a,
  },
  {
    id: "thu_bia_hat",
    mapId: U_HON_DIEN_ID,
    name: "Thạch Thủ",
    title: "Lão giữ bia Hạt tộc",
    x: 2058,
    y: 3006,
    dialog: [
      "Bia này dựng khi cát còn là biển. 'Hoàng không cướp cửa. Hoàng chặn cửa.' Sử người chép gì, mặc người. Ta chỉ chép điều ta đã thấy.",
      "Ta đứng đây ba nghìn năm, từ hôm Hoàng ngã xuống. Hạt tộc không khóc. Hạt tộc chờ: ai đến nhặt mảnh bia lên thì người đó đến để nghe.",
      "Giếng cổ giữa cát còn nước, nhưng Cửu Tiết Hạt giữ nó từ lâu. Dọn đàn quanh giếng, mang cho ta sáu gai độc: ta cắm quanh giếng cho cát khỏi lấp.",
      "Mảnh bia cuối ở trong lăng Hoàng. Muốn đọc trọn thì phải vào lăng, hạ kẻ thủ lăng, rồi đem mảnh ấy cho người cần nó nhất.",
    ],
    color: 0x8a8a7a,
  },
  // Kỳ ngộ đợt 1 lát 3 (#2037, mục 83): ẩn giả Thành Xa ngắm tòa thành ảo ảnh dựng giữa trưa trên sa mạc U Hồn Điện.
  // Nhân vật mượn flavor encounter VKTT `ev.hd_mac_thanh_ao_anh` ("Ảo thành giữa trưa": giữa trưa chân trời dựng một tòa thành,
  // chợ họp đông không ai có bóng, đội kỵ binh qua cổng cúi chào rồi thành tan như khói), viết lại Tiên Giới, KHÔNG chữ Hán.
  // Đứng (1968,3264) — trong trấn Vọng Quan (tâm 2048,3136, r 160), ô đi được, cách NPC cùng bản đồ > 64px (spot-finder + `ky-ngo` test giữ).
  {
    id: "an_gia_thanh_xa",
    name: "Thành Xa",
    title: "Lão ngắm thành",
    mapId: U_HON_DIEN_ID,
    x: 1968,
    y: 3264,
    dialog: [
      "Giữa trưa, chân trời sa mạc dựng lên một tòa thành. Cửa mở, chợ họp đông, mà không một bóng người thật — chỉ có tiếng ồn của kẻ không tồn tại.",
      "Đội kỵ binh cưỡi qua cổng, quay đầu cúi chào ta như chào một vị quan cũ. Cờ đầu thêu hai chữ Trung Châu, rồi gió thổi, thành tan như khói.",
      "Kẻ trong thành ấy chẳng bao giờ nghỉ. Kỵ binh đi tuần quanh thành mãi, không ai sai, không ai bảo dừng — như thể canh một cánh cửa không ai mở.",
      "Ngươi ngồi xuống đây mà nhìn. Có những tòa thành chỉ hiện ra đúng lúc mặt trời đứng bóng, và tan trước khi ai kịp chạm tới cổng.",
    ],
    color: 0x9a7a9a,
  },
  // Kỳ ngộ đợt 1 lát 3 (#2037, mục 83): ẩn giả Tầm Thủy đuổi theo ốc đảo biết đi giữa sa mạc U Hồn Điện.
  // Nhân vật mượn flavor encounter VKTT `ev.hd_mac_oc_dao_di` ("Ốc đảo biết đi": chiều nghỉ bên ao sen giữa cát, sáng ao đã dời ba dặm,
  // chỉ còn vệt cỏ ướt kéo về phía tây), viết lại Tiên Giới, KHÔNG chữ Hán. Đứng (2032,3200) — trong trấn Vọng Quan, cách tâm 66 px để KHÔNG đè điểm hồi sinh (tâm 2048,3136 = `townPx`; A dời theo nit của B ở #2357), cách NPC gần nhất ~91 px, ô đi được,
  // cách NPC cùng bản đồ > 64px (spot-finder + `ky-ngo` test giữ).
  {
    id: "an_gia_tam_thuy",
    name: "Tầm Thủy",
    title: "Người tìm nước",
    mapId: U_HON_DIEN_ID,
    x: 2032,
    y: 3200,
    dialog: [
      "Chiều qua ta nghỉ bên một ao sen giữa cát. Sáng nay ao đã dời đi ba dặm. Chỗ nó từng nằm chỉ còn một vệt cỏ ướt, kéo dài về phía tây.",
      "Ốc đảo này biết đi. Đêm nó trườn trên cát, rễ sen cắm xuống nơi khô rồi rút lên, tìm mạch nước ngầm người thường không thấy.",
      "Ta đã đuổi theo nó bốn trăm đêm. Mỗi đêm nó dừng một chỗ, ta đến kịp thì nó lại dời. Có lẽ nước cũng biết chạy trốn cái nóng.",
      "Ngươi có muốn cùng ta đi tìm nước không? Giữa sa mạc này, kẻ biết theo dấu một ao sen còn may hơn kẻ giữ đầy túi Linh thạch.",
    ],
    color: 0x5a8a8a,
  },
  // Mị Ảnh Trạm (Hồ Lâm Hải, #2106 lát 1; A làm thay E vì máy model Ornith chưa sẵn sàng): hai NPC cho chuỗi việc phụ Hồ tộc. Tâm trấn (2048, 3136, r 160) là điểm HỒI SINH:
  // không đặt đè, đứng ở ô đi được trong trấn (`circleBlocked` bán kính 14), cách tâm > 48 px và cách nhau 86 px (> 64). Lời thoại viết lại từ sổ lore `docs/SO_LORE_YEU_TOC.md` mục 1
  // (mô tả Ngân Hồ / Ngũ Vĩ Yêu Hồ / Vạn Tướng Hồ Vương của nguồn VKTT, ghi ở `docs/NGUON_NOI_DUNG.md` mục 3), KHÔNG chữ Hán.
  {
    id: "tram_truong_mi_anh",
    mapId: HO_LAM_HAI_ID,
    name: "Cung Vọng Nguyệt",
    title: "Trạm trưởng Mị Ảnh",
    // (2048, 3056): bắc tâm trấn 80 px
    x: 2048,
    y: 3056,
    dialog: [
      "Mị Ảnh Trạm dựng ở đầu rừng, đèn thắp suốt đêm để người lạc biết đường về. Ra ngoài vòng đèn thì đừng tin tiếng ai gọi tên mình.",
      "Trong rừng này cáo không chỉ là cáo. Ngân Hồ lông bạc dưới trăng như sương; nó hóa người ở đầu cầu, đến khi đuôi lòi ra mới biết.",
      "Gặp Ngũ Vĩ Yêu Hồ thì giữ chặt tai mình. Năm cái đuôi, mỗi cái giữ một gương mặt người nó từng ăn; nó nói chuyện bằng giọng của kẻ ngươi quen.",
      "Kẻ đứng đầu bãi này, người ta kể đã thấy hắn ngồi uống trà trong phủ một thế gia bên nhân tộc. Ta chỉ giữ trạm, không bàn chuyện thế gia.",
      "Có việc săn hồ thì nói với ta. Trạm không đủ người, ai chịu ra tay đều được trả bằng đan dược và tu vi.",
    ],
    color: 0x5a3a7a,
  },
  {
    id: "ba_tra_mi_anh",
    mapId: HO_LAM_HAI_ID,
    name: "Bà Diệp",
    title: "Chủ quán trà Mị Ảnh",
    // (1968, 3088): tây-bắc tâm trấn 93 px, cách trạm trưởng 86 px
    x: 1968,
    y: 3088,
    dialog: [
      "Trà ta pha bằng nước suối đầu nguồn, uống một chén thì tỉnh người. Trong rừng này, tỉnh táo quý hơn Linh thạch.",
      "Khách quen kể: có kẻ thề thấy một người lạ mặt ngồi uống trà ở quán, chén vừa cạn đã không còn ai. Bà rót trà cả đời, chưa thấy khách nào đi mà không để dấu chân.",
      "Mật Hồ khử được mị khí, Châu Mị Hồ thì ngược lại, cầm gần thái dương là mơ màng. Đồ nghề của thợ săn cả, bà chỉ nghe kể.",
      "Hồng Diệp Hồ nằm giữa đống lá, lá quanh nó cháy âm ỉ không khói. Thấy lá cháy mà không có lửa thì lùi lại.",
    ],
    color: 0x8a5a3a,
  },
  // Kỳ ngộ Hồ Lâm Hải (#2106, mục 83; A chốt 25/12): ẩn giả Tịch Yên ngồi bên hồ lặng ở rìa đông-nam Mị Ảnh Trạm (chỗ vắng, hướng rừng mị).
  // Mượn flavor Hồ tộc dụ người bằng tiếng gọi / mị thuật (docs/SO_LORE_YEU_TOC.md mục 1: Mị Hồ "tiếng cười như nữ nhân gọi tên ngươi từ sau bụi cây"),
  // viết lại Tiên Giới, KHÔNG chữ Hán. Đứng (2128,3216) — trong trấn r 160px, ô đi được, cách 2 NPC trạm > 64px (`ky-ngo` test + `data-integrity` giữ).
  {
    id: "an_gia_tich_yen",
    name: "Tịch Yên",
    title: "Ẩn giả Hồ Lâm",
    mapId: HO_LAM_HAI_ID,
    // (2128, 3216): đông-nam tâm trấn 113 px, góc vắng hướng rừng mị
    x: 2128,
    y: 3216,
    dialog: [
      "Rừng này gọi ngươi bằng chính tiếng người ngươi nhớ. Ta từng đáp — và đánh mất cả một đời đi theo một tiếng gọi không bao giờ có thật.",
      "Hồ Lâm Hải không nguy hiểm vì quái. Nguy hiểm vì nó biết ngươi thiếu gì, rồi hóa thành thứ đó đứng trước mặt ngươi.",
      "Ta ngồi đây vì hồ trước mặt lặng: nước không nói, không gọi, không hóa. Nhìn lâu vào đó rồi ngươi hiểu — mị thuật mạnh nhất là thứ nghe như thật.",
      "Ngươi muốn ngồi một lát? Đừng đáp tiếng nào gọi tên ngươi trên đường về. Ở đây an toàn, vì hồ lặng không biết gọi ai.",
    ],
    color: 0x6a7a8a,
  },
  // Hương Hỏa Trạm (Ma Xà Hoang, #2036 lô 2; A chốt (b) Kim Cương Tự ở Ma Xà Hoang, 23/12): hai NPC trạm + sứ giả Huệ Nghiêm (lô ii).
  // Tâm trấn (2048, 3136, r 160) là điểm HỒI SINH: không đặt đè, đứng ô đi được trong trấn (`circleBlocked` bán kính 14), cách tâm > 48, cách NPC khác > 64 — toạ độ quét lưới quanh townPx.
  // Lời thoại viết lại từ sổ lore Kim Cương Tự `docs/SO_LORE_DOT_4.md` mục 6 (Huệ Nghiêm / Thích Không Thiền Sư / bia tổ sư / trừ tà) + lore Xà tộc, KHÔNG chữ Hán.
  // CHỈ lời thoại + móc truyện: KHÔNG hứa thưởng / đổi đồ (NPC trạm KHÔNG có shop / quest — A review #2462). Khi lô ii thêm sứ giả `hue_nghiem` (dưới), thoại nhắc ngài ở đây đã "tới đóng trạm" (trước là "chưa thấy bóng / chờ tới").
  {
    id: "huong_hoa_tram_truong",
    mapId: MA_XA_HOANG_ID,
    name: "Trầm Thạch",
    title: "Trạm trưởng Hương Hỏa",
    // (2048, 3008): bắc tâm trấn 128 px
    x: 2048,
    y: 3008,
    dialog: [
      "Hương Hỏa Trạm là chốt cuối trước khi vào bãi Ma Xà. Vào rồi thì bám theo đường đất; lạc khỏi vòng đèn là gặp rắn.",
      "Xà tộc thờ rắn làm thần, đốt miếu thì chúng kéo cả bầy tới. Ta đóng ở đây là để chúng nhớ: còn người không sợ mùi hương khói của chúng.",
      "Thanh Lân Mãng gồng rồi lao — thấy nó ngẩng đầu thì lùi. Ma Xà Thủ vảy đen, đòn nặng, đừng để nó quấn tới.",
      "May thay Kim Cương Tự đã sai Huệ Nghiêm sư phụ tới trấn thủ biên này. Thí chủ muốn quy y trừ tà, cứ tìm ngài ở trạm; ta chỉ giữ trạm, không dạy quyền.",
      "Kẻ vào bãi rồi sống sót nguyên vẹn trở ra đã là chuyện hiếm. Qua được một đêm ở đây mà còn đứng thẳng, đó đã đủ với kẻ thường.",
    ],
    color: 0x8a6a3a,
  },
  {
    id: "huong_hoa_mi_dien",
    mapId: MA_XA_HOANG_ID,
    name: "Chu Bảo",
    title: "Người giữ miếu Hương Hỏa",
    // (1984, 3072): tây-bắc tâm trấn 91 px, cách trạm trưởng 90 px
    x: 1984,
    y: 3072,
    dialog: [
      "Miếu này dựng để nhớ các sư phụ Kim Cương Tự đã trừ tà ở bãi rắn. Khói hương ta thắp mỗi sáng, chẳng biết tổ sư có thấy không.",
      "Sau miếu có bia tổ sư. Dòng cuối bia đã bị đục đi — người ta nói khắc lại hai lần. Ta chỉ quét bụi, không dám đọc.",
      "Phật pháp không phải để nói, là để trừ. Các sư phụ ở đây ít nói, chỉ xách thiền trượng ra bãi rắn khi mùi hương hoá đen.",
      "Kẻ ăn hương hỏa là kẻ cướp. Thí chủ đến miếu vì Phật hay vì chùa, tự biết trong lòng; ta giữ bia, chẳng hỏi.",
      "Sư phụ Huệ Nghiêm Kim Cương Tự đã tới đóng ở trạm, miếu này mới đông. Có chuyện gì nặng, thí chủ tự liệu — ta một người giữ miếu, chỉ biết thắp hương.",
    ],
    color: 0x6a6a5a,
  },
  // Sứ giả Kim Cương Tự (Viêm Quốc, điểm đến phía nam, mục 83 #2036 lô ii): phương trượng Huệ Nghiêm đóng ở Hương Hỏa Trạm — Ma Xà Hoang là biên ải Viêm Quốc hợp địa lý + cảnh giới Kim Đan.
  // Nguồn: `content/npc/su_mon.yaml` `npc.hue_nghiem` (loi_gap: "Kẻ ăn hương hỏa là kẻ cướp. Thí chủ đến đây vì Phật hay vì chùa?") + `npc.hue_chan` (giọng trừ ma "Phật pháp không phải để nói, là để trừ"); tên + giọng viết lại Tiên Giới, KHÔNG chữ Hán.
  // Đứng nam-đông tâm trấn (2144, 3232) ~136 px (trong bán kính trấn 160, KHÔNG đè điểm hồi sinh), cách Trầm Thạch 244 / Chu Bảo 226 px (> 64), ô đi được (`data-integrity.test.ts` / `ma-xa-hoang.test.ts` giữ).
  // Sứ giả + việc phụ (`hx_tay_ue_xa_mieu` trong quests.ts; `hx_tru_huyen_lan` để lô sau theo #2820 A chốt) là MỘT đơn vị: thoại dòng 3 hứa thưởng → dựng cùng lúc, đừng đặt sứ giả không việc phụ.
  {
    id: "hue_nghiem",
    mapId: MA_XA_HOANG_ID,
    name: "Huệ Nghiêm",
    title: "Sứ giả Kim Cương",
    x: 2144,
    y: 3232,
    dialog: [
      "Ta Huệ Nghiêm, sứ giả Kim Cương Tự. Đại tự sai ta đóng ở đây quan sát biên sự — thí chủ đến vì Phật hay vì chùa, cứ nói thật.",
      "Kim Cương Tự đứng đầu Viêm Quốc, hệ kim và thổ, trừ ma hộ nước bao đời. Ngươi muốn quy y? Được, nhưng đi đâu làm gì, ta phải biết.",
      "Biên ải ngoài kia ma khí nặng. Hạ yêu thú, mang nguyên liệu về, ta nhìn được năng lực thật. Làm tròn thì ta có phần thưởng cho ngươi.",
      "Phật pháp không phải để nói, là để trừ. Ngươi lập uy ở đây, ta dẫn ngươi gặp bậc cao hơn tự môn.",
    ],
    color: 0xc9a227,
  },
  // Thính Kinh Trạm (Linh Viên Sơn, #2499): hai NPC trạm, CHỈ lời thoại + móc truyện, KHÔNG việc phụ / cửa hàng / rèn (trần việc phụ Hóa Thần hết chỗ, #2496) nên thoại không hứa thưởng hay dịch vụ.
  // Tên tự đặt; lời thoại viết lại từ sổ lore Viên tộc `docs/SO_LORE_YEU_TOC.md` mục 5. Đứng trong trấn, không đè điểm hồi sinh (kiểm ở `thinh-kinh-tram.test.ts`).
  {
    id: "thinh_kinh_tram_truong",
    mapId: LINH_VIEN_SON_ID,
    name: "Tạ Thanh Lam",
    title: "Trạm trưởng Thính Kinh",
    x: 2048,
    y: 3008,
    dialog: [
      "Thính Kinh Trạm là chỗ nghỉ cuối trước khi vào núi vượn. Đi theo đường đất; nghe tiếng ai tụng kinh trên cành thì đừng đứng lại mà đáp.",
      "Vượn ở núi này học rất nhanh. Ngươi ra một chiêu trước mặt nó, lần sau nó nhặt đá đánh trả đúng thế ấy. Đừng khoe tuyệt học với lũ vượn.",
      "Ngoài rìa là Dã Viên ném đá, vào sâu là Kim Cương Viên thân cứng như đồng. Thấy nó gồng vai thì tránh ra trước, đừng đợi nó lao tới.",
      "Đại Thánh Viên ngồi trên đỉnh núi, Thính Pháp Viên Vương ở sâu hơn nữa. Muốn gặp chúng thì rủ đủ người mà đi; một mình thì quay về sớm.",
      "Trạm này không có gì để đổi hay bán, chỉ có đèn và chỗ ngồi. Sống mà quay lại được đây là ta mừng rồi.",
    ],
    color: 0x4a6a5a,
  },
  {
    id: "thinh_kinh_chep_kinh",
    mapId: LINH_VIEN_SON_ID,
    name: "Tô Mặc",
    title: "Người chép kinh",
    x: 1984,
    y: 3072,
    dialog: [
      "Ta lên đây chép kinh trên vách núi. Chép được nửa trang thì vượn đã thuộc cả trang, có khi còn nhắc chỗ ta viết sai.",
      "Vượn nghe kinh dưới mái chùa đã trăm năm. Con nhỏ thì nhại cho vui, con già thì thuộc từng chữ, hiểu hay không ta chịu.",
      "Có con cổ đeo cái ấn đồng lấy trộm của chùa. Nó không biết ấn dùng làm gì, chỉ thấy người ta quý thì cũng quý theo.",
      "Trên cao có vách đá khắc kinh bằng móng tay, người ta bảo của Bạch Mi Viên Tôn. Ta mới đọc trộm được mấy dòng đã phải chạy ba ngày.",
      "Người ta truyền rằng chữ nào Đại Thánh Viên nghe được, chữ ấy thành đạo. Ta chép kinh cả đời, chưa dám mong được như vậy.",
    ],
    color: 0x7a6a4a,
  },
  // Thệ Ấn Trạm (U Hùng Lĩnh, #2514): hai NPC trạm, CHỈ lời thoại + móc truyện, KHÔNG việc phụ / cửa hàng / rèn nên thoại không hứa thưởng hay dịch vụ.
  // Tên tự đặt; lời thoại viết lại từ sổ lore Hùng tộc `docs/SO_LORE_YEU_TOC.md` mục 3, không khẳng định trùm đã xuất hiện. Đứng trong trấn, không đè điểm hồi sinh (kiểm ở `the-an-tram.test.ts`).
  {
    id: "the_an_tram_truong",
    mapId: U_HUNG_LINH_ID,
    name: "Phùng Trọng Thạch",
    title: "Trạm trưởng Thệ Ấn",
    x: 2080,
    y: 3072,
    dialog: [
      "Thệ Ấn Trạm lấy tên từ cái lệ cũ: ai qua đây vào núi gấu thì đứng lại nghĩ xem mình định hứa điều gì. Hùng tộc chậm chạp, nhưng lời đã nghe thì nhớ rất lâu.",
      "Gấu ở lĩnh này không đuổi theo dai, chúng giữ chỗ. Lối hẹp nào có con đứng chắn thì đi vòng, đừng cố chen.",
      "Hùng tộc là chư hầu của Tuyết Bằng. Người già kể Hùng Vương mang vết thệ ấn của Bằng trên ngực, khắc từ đời ông nó. Ta chưa thấy tận mắt.",
      "Thấy quả đồi tuyết nào phập phồng như đang thở, tùng mọc kín trên lưng, thì đừng cắm trại lên đó.",
    ],
    color: 0x55606e,
  },
  {
    id: "the_an_giu_so",
    mapId: U_HUNG_LINH_ID,
    name: "Sầm Tam Cô",
    title: "Người giữ sổ thề",
    x: 1984,
    y: 3088,
    dialog: [
      "Ta ghi lại những lời người ta thề với Hùng tộc. Trang nào giữ được thì ta để trống lề, trang nào thất hứa thì ta gạch một nét.",
      "Chuyện kể có lão Hùng chắn lối, xin người thề không giết gấu trong lĩnh, vì còn ba đứa con ở hang sau núi. Người từ chối, lão cũng tránh đường.",
      "Gấu con năm xưa lớn lên còn nhớ lời cha dặn: kẻ giữ lời thì cho mượn móng. Một đời người ngắn hơn trí nhớ của chúng.",
      "Mùa đông đừng chui vào hang ấm tĩnh tọa. Nếu trong góc tối thoảng mùi mật ong thì lui ra, nhẹ chân.",
      "Thề thì dễ. Đứng trên tuyết ba ngày ba đêm mà vẫn giữ lời, người làm được ta đếm chưa đầy một bàn tay.",
    ],
    color: 0x6a4a5a,
  },
  // Tranh Cường Trạm (Liệt Hổ Hoang, #2496): hai NPC trạm ở đất Hổ tộc. Tên người GỐC Tiên Giới; lời thoại viết lại từ sổ lore `docs/SO_LORE_YEU_TOC.md` mục 4 (NGUON_NOI_DUNG mục 3).
  // Tâm trấn (2048, 3136) là điểm HỒI SINH: đứng ở ô đi được trong trấn, cách tâm > 48 px và cách nhau > 64 px.
  {
    id: "tram_truong_tranh_cuong",
    mapId: LIET_HO_HOANG_ID,
    name: "Hoắc Thiết Sơn",
    title: "Trạm trưởng Tranh Cường",
    x: 2048,
    y: 3056,
    dialog: [
      "Tranh Cường Trạm không dựng tường cao. Ở đất của Hổ tộc, tường chỉ khiến chúng nghĩ bên trong có thứ đáng tranh.",
      "Hổ tộc tôn kẻ mạnh. Ban Văn Hổ đánh ngươi là để thử xem ngươi có đáng sống không, thua thì đừng mong nó tha.",
      "Liệt Hổ Tướng trên trán có một vết đao cũ. Nó không gầm, vì kẻ mạnh không cần gầm. Thấy rừng đột nhiên im thì nhìn quanh.",
      "Giữa rừng cỏ mọc sắc như lưỡi dao là chỗ Bạch Sát Hổ Vương nằm. Đi một mình thì đừng tới, gọi đủ ba bốn người.",
    ],
    color: 0x7a3a2a,
  },
  {
    id: "tho_san_tranh_cuong",
    mapId: LIET_HO_HOANG_ID,
    name: "Vệ Lão Què",
    title: "Thợ săn già",
    x: 1968,
    y: 3088,
    dialog: [
      "Chân này là quà của một con Kim Trảo Hổ. Tiếng gầm của nó làm lá rụng ngược, ta mải nhìn lá, quên nhìn vuốt.",
      "Hổ tộc tranh ngôi đầu yêu tộc với Tuyết Bằng, con nào cũng mang oán khí của kẻ chưa thắng. Chớ tưởng nó đói mới cắn.",
      "Bạch Sát Hổ Vương lông trắng từ năm lên ba. Bầy hổ bảo trong máu nó có một giọt Bạch Hổ huyết.",
      "Da, nanh, cốt hổ đều bán được. Lột cho khéo, rách một đường là thợ rèn ép giá.",
    ],
    color: 0x6a5a3a,
  },
  {
    // Cổng vào bí cảnh (docs/THIET_KE_BI_CANH.md): chỉ đội trưởng mở được, nút do server dựng theo điều kiện của đội
    id: "thu_mon",
    name: "Huyền Cơ",
    title: "Thủ môn bí cảnh",
    x: TOWN_PX.x + 150,
    y: TOWN_PX.y - 100,
    dialog: [
      "Linh Hư Bí Cảnh mở cho đội tu sĩ đồng tâm. Một mình vào đó chỉ là nạp mạng.",
      "Đội trưởng nói một tiếng, ta mở cổng; ai không kịp bước vào trong thời hạn thì lỡ chuyến.",
      "Bí cảnh chỉ mở cho đội đồng tâm, kẻ đơn thương độc mã vào đó chỉ tổ bỏ mạng.",
      "Trong đó quái mạnh hơn ngoài kia nhiều, đạo hữu phải cùng đồng đội mà tiến.",
      "Muốn vào thì tìm đội đủ người, ta đây chỉ mở cổng, chứ không dắt ai vào sinh ra tử.",
    ],
    color: 0x3a6f8f,
  },
  {
    // Cổng vào Vô Nhai Uyên — tháp 40 tầng (docs/THIET_KE_VO_NHAI_UYEN.md, QUYET_DINH_M3 mục 83): chỉ đội trưởng mở được,
    // nút do server dựng theo điều kiện của đội (server/src/systems/tower.ts). Đứng gần thủ môn bí cảnh; toạ độ cách mọi NPC > 64px (data-integrity).
    // HÌNH: mượn khung thủ môn bí cảnh `thu_mon` (gen-assets alias); hiển thị y hệt Thu Môn Bí Cảnh. Năm dòng thoại dưới KHÔNG hiển thị trong tháp — cửa tháp dùng TOWER_GATE_GREETING của client (tower-gate.ts); giữ vì khuôn NpcDef cần dialog >= 4 dòng.
    id: "vo_nhai",
    name: "Diêu Không",
    title: "Thủ Môn Vô Nhai",
    x: TOWN_PX.x + 88,
    y: TOWN_PX.y - 176,
    dialog: [
      "Vô Nhai Uyên là ngọn tháp bốn mươi tầng dưới vực sâu, giam muôn nghìn tàn hồn và cựu chiến binh cổ xưa không chịu tan.",
      "Tháp mở cho đội từ một đến bốn người, nhưng kẻ chưa tới Nguyên Anh bước vào chỉ là dâng mạng cho hồn ma.",
      "Mỗi tầng là một trận: dọn sạch mục tiêu trong hạn giờ thì thắng, được lên tầng cao hơn hoặc rút về đây; hết giờ hay cả đội ngã thì dừng ở đó.",
      "Tầng đã thắng ghi theo chân linh, sống qua bao kiếp vẫn còn; chưa thắng thì đừng tham lên cao, tháp chỉ cho bước tiếp kẻ đã chứng minh mình sống sót.",
      "Ta chỉ đứng đây mở cổng, chứ không dắt ai vào sinh tử. Muốn vào thì tìm đội đồng tâm; vào rồi, tính mạng là của các ngươi.",
    ],
    color: 0x5a7a6a,
  },
  {
    // Lò đan (nghề nhỏ lát 1, #514/#763): trạm alchemy ở Lạc Hà Trấn. Đứng đối xứng thợ rèn qua tâm trấn
    // (toạ độ đã kiểm: ô không chặn, trong trấn, cách NPC gần nhất 130 px > 64). Đan hộ đạo giúp tăng xác suất đột phá.
    id: "lao_dan",
    name: "Mộc Diên",
    title: "Lão đan sư",
    station: "alchemy",
    x: TOWN_PX.x - 130,
    y: TOWN_PX.y - 120,
    dialog: [
      "Lò ta nhóm lửa luyện đan, nhất là đan hộ đạo trợ giúp đạo hữu vượt ải đột phá cảnh giới.",
      "Đột phá rủi ro lắm, thất bại là mất tu vi cùng nửa khí huyết; đan hộ đạo cộng chút xác suất cho an toàn hơn.",
      "Muốn luyện đan hộ đạo thì mang nguyên liệu yêu thú tới, ta sẽ nấu cho ngươi viên hộ đạo đúng cảnh giới của mình.",
      "Đan hộ đạo chỉ dùng được khi ngươi đã đạt đỉnh bậc với đầy tu vi, đúng cảnh giới của viên đan mới có tác dụng.",
      "Hiệu lực đan hộ đạo có hạn, dùng xong trước khi đột phá là vừa; qua cổng, thoát game hay gục là mất, chớ luyện sớm.",
    ],
    color: 0xb07a3a,
  },
  {
    // Bàn phù (nghề nhỏ lát 2, #514/#817): trạm talisman ở Lạc Hà Trấn. Đứng lệch phải trên của tâm trấn, cách mọi NPC
    // khác > 64 px (test giữ); phù tăng sát thương chiêu cùng hệ trong 60 giây hoặc giảm hồi chiêu, chế từ đồ quái rơi.
    id: "lao_phu",
    name: "Tô Linh Ấn",
    title: "Lão phù sư",
    station: "talisman",
    x: TOWN_PX.x + 40,
    y: TOWN_PX.y - 40,
    dialog: [
      "Bàn phù ta nhóm hương trầm cả ngày, vẽ phù trấn yêu cho kẻ qua lại. Mang nguyên liệu yêu thú tới, ta chế phù cho đạo hữu.",
      "Phù tăng sát thương hệ nào thì chỉ mạnh với chiêu cùng hệ, dùng đúng lúc mới đáng đồng tiền bát gạo.",
      "Chế phù tốn Linh thạch và nguyên liệu quý, nhưng vào trận một lá phù đúng hệ, quái to cũng nhanh xuống ngựa.",
      "Phù chỉ có hạn sáu mươi giây, qua cổng hay thoát là mất; dùng sát khi vào đánh mới khỏi phí.",
      "Đừng vọng tưởng phù thay được công phu tu luyện, nó chỉ là chút trợ lực nhất thời cho kẻ đang gấp.",
    ],
    color: 0x7a5aa0,
  },
  // Bến Cuối (Thiên Môn Hạ, #1703 lát 10-B; `docs/QUAI_DAI_THUA_DO_KIEP_DE_XUAT.md` mục 5.3): thợ rèn bộ IX. Tâm trạm (2064, 3152), r 160 px; đứng bên phải tâm (+130, +30) như các thợ rèn trước (ô đi lại được, trong trạm).
  // Nhân vật GỐC Tiên Giới (`docs/KICH_BAN_CHUONG_9_10.md` mục 4.1); tranh RIÊNG do B vẽ (#1728, texture `npc-tho_ren_ben_cuoi`). Lời thoại: nguyên liệu (tàn ảnh, xích phong ấn, hào quang, hai vật của trùm cũ) và nét chương 10 (băng trắng và dây xích dưới cửa trời).
  {
    id: "tho_ren_ben_cuoi",
    mapId: THIEN_MON_HA_ID,
    name: "Băng Lão Thiết",
    title: "Thợ rèn Bến Cuối",
    x: 2194,
    y: 3182,
    dialog: [
      "Lò Bến Cuối cháy lạnh, lửa xanh như băng. Mang Tàn Ảnh Phách, Khoen Xích Phong Ấn, Mảnh Hào Quang, Côn Bằng Tàn Vũ, Bạch Hổ Sát Cốt tới, ta rèn đồ Độ Kiếp.",
      "Dưới chân cửa trời chỉ còn băng trắng và dây xích. Khoen xích tách ra từ đó, lạnh mà nặng; ta đúc nó vào áo với hài, gió băng thổi qua cũng không rách.",
      "Côn Bằng Tàn Vũ chỉ có ở Tàn Bằng Lão Tổ, Bạch Hổ Sát Cốt chỉ có ở Hổ Hoàng Tàn Hồn. Đứa nào đi một mình thì đừng mơ: hai con ấy phải đủ ba bốn người.",
      "Tàn Ảnh Phách rơi từ những cái bóng của chiến trường cũ, Mảnh Hào Quang từ linh thể quanh cửa trời. Gớm thật, nhưng qua lửa lò thì sạch, bùa với ngọc bội đeo vào ấm tay.",
      "Ở Thiên Môn Hạ đừng đi sâu khi chưa đủ Độ Kiếp và đan: hết đường ở đây thì chỉ còn đường lên, mà đường lên không dành cho kẻ ngã xuống.",
    ],
    color: 0x7a9ab8,
  },
  // Bến Cuối (Thiên Môn Hạ, #1703 lát 10-C; `docs/KICH_BAN_CHUONG_9_10.md` mục 4.1): bốn NPC giao việc cùng thợ rèn (lát 10-B). Tâm trạm (2064, 3152), r 160 px; chỗ đứng đo trong trạm, ô đi lại được, cách nhau > 64 px.
  // Nhân vật GỐC Tiên Giới (Lão Đò, Ninh Tam Sinh, Tầm Thiên Hội theo `COT_TRUYEN.md` mục 6.6 và 8; ghi ở `NGUON_NOI_DUNG.md`); tranh RIÊNG do B vẽ (#1728; `npc-lao_do_ben_cuoi` là bí danh của `npc-lao_do`, cùng một người).
  // Lời thoại 4 dòng, dòng đầu là giới thiệu cố định (`npc-dialogue.test.ts` ORIG_INTROS). Tên thật Thích Không CHỈ lộ ở lời trả nhiệm vụ 10.3 (không ở lời thoại NPC).
  {
    id: "lao_do_ben_cuoi",
    mapId: THIEN_MON_HA_ID,
    name: "Lão Đò",
    title: "Người chở đò Bến Cuối",
    x: 1934,
    y: 3182,
    dialog: [
      "Bến này là chỗ cuối. Ta chở người qua sông từ lâu lắm, giờ không còn sông để chở, chỉ còn cánh cửa phía trên kia. Ngươi tới đây là đi hết đường rồi.",
      "Hồi ngươi mới xuống bến Vong Xuyên ta đã đếm: tới đây là lần thứ mấy rồi? Ta nhớ, ngươi thì không. Thế cũng tốt, nhớ nhiều quá thì nặng.",
      "Dưới chân cửa trời có hai kẻ đứng chắn từ ngày Đoạn Thiên: Tàn Bằng Lão Tổ cánh gãy, và tàn hồn của kẻ từng bị chém. Hạ cả hai, ta mới nói được nốt phần ta nợ ngươi.",
      "Hết đường chiến trường rồi, chỉ còn đường lên. Nhưng trước hết hãy giữ mình: đủ đan, đủ đội, rồi hẵng xuống dưới chân cửa.",
    ],
    color: 0x6a5a3a,
  },
  {
    id: "ninh_tam_sinh",
    mapId: THIEN_MON_HA_ID,
    name: "Ninh Tam Sinh",
    title: "Nữ tu hồn chưa tan",
    x: 1964,
    y: 3092,
    dialog: [
      "Ta đứng dưới gốc hòe này từ rất lâu, lâu hơn trí nhớ của chính ta. Đừng sợ: hồn không chịu tan thì không hại ai, chỉ đợi.",
      "Ngươi có thấy lạnh không? Đó là hơi băng từ dây xích dưới cửa trời, nó đi qua kẻ nào từng chết một lần. Ngươi đã chết một lần rồi, ta biết.",
      "Ta đợi một người, tên đã quên, mặt cũng mờ, chỉ nhớ người ấy hay đứng dưới hào quang. Hạ giúp ta mấy linh thể sáng quanh cửa, ta thắp một ngọn đèn.",
      "Phong chủ của Tầm Thiên Hội ngồi trên bậc đá kia bảo cửa mở thì hồn được lên. Ta không biết có thật không. Ngươi nghe rồi tự quyết, đừng nghe ta.",
    ],
    color: 0x9ab0c8,
  },
  {
    id: "phong_chu_tam_thien",
    mapId: THIEN_MON_HA_ID,
    name: "Phong chủ",
    title: "Lãnh tụ Tầm Thiên Hội",
    x: 2154,
    y: 3042,
    dialog: [
      "Ta là Phong chủ của Tầm Thiên Hội. Chúng ta không giấu mình nữa: Bến Cuối là nơi cuối cùng, và cánh cửa trên kia là việc cuối cùng.",
      "Cửa mở thì hồn lên được, không phải quay vòng nữa. Cửa mở thì linh khí Nhân giới chảy theo. Ngươi chọn tin điều nào cũng được, chỉ đừng bảo là ngươi không biết.",
      "Hổ Hoàng Tàn Hồn giữ mảnh xích ở bãi phía bắc. Muốn hiểu vì sao cửa khóa thì mang mảnh xích về cho Ninh Tam Sinh, rồi nghe nốt phần ta kể.",
      "Ngũ Tổ khóa cửa vì sợ hết chỗ đứng. Chúng ta mở cửa vì không chịu đứng mãi một chỗ. Hai điều ấy không giống nhau, và cả hai đều có lý của nó.",
    ],
    color: 0x24284a,
  },
  {
    id: "nguoi_dem_nam",
    mapId: THIEN_MON_HA_ID,
    name: "Người đếm năm",
    title: "Hội viên Tầm Thiên Hội",
    x: 2124,
    y: 3252,
    dialog: [
      "Ta ngồi bậc cuối Vọng Thiên Đài đếm năm: một vạch cho mỗi năm cửa trời còn đóng. Vạch đã kín cả cây quạt này, ta vẫn chưa dám ngừng.",
      "Tàn Ảnh Giao dưới bậc thang cứ trườn lên đài làm rối vạch của ta. Hạ chúng đi, ta đếm lại cho khỏi nhầm, mà nhầm một vạch là mất cả trăm năm.",
      "Có kẻ áo xám hay ngồi hỏi ta: mơ thấy mình từng sống một đời khác thì là điềm gì? Ta không đáp được. Ngươi đi qua đây chắc cũng hiểu câu hỏi ấy.",
      "Mảnh xích phong ấn có khắc năm tháng. Ta đọc được vài dòng, đủ biết sợi xích này mới gãy chưa quá một đời người.",
    ],
    color: 0x4a4a5a,
  },
  // Hai NPC ngoại trang (#2003, mục 81 L6): người bán phục sức và Thợ Tóc, phía nam trấn; vai khai ở `COSMETIC_NPCS`.
  {
    id: "tong_cam_nhi",
    name: "Tống Cẩm Nhi",
    title: "Người bán phục sức",
    x: TOWN_PX.x - 140,
    y: TOWN_PX.y + 160,
    dialog: [
      "Phục sức ở đây đều do tay ta may, đạo hữu thích mẫu nào cứ nói.",
      "Linh thạch đổi mũ đẹp, phụ kiện xinh, nhưng đồ đẹp chỉ xứng với người dám vào sâu.",
      "Áo viền đen là thưởng cho kẻ đặt chân lên đỉnh Hắc Phong, hiếm mà quý.",
      "Mũ cánh chim chỉ dành cho người góp công nhiều nhất trong trận trùm, đạo hữu có dám thi?",
      "Muốn đổi kiểu tóc hay khuôn mặt thì ghé gương đồng của Cầm Tú.",
    ],
    color: 0xb07a4a,
  },
  {
    id: "cam_tu_guong",
    name: "Cầm Tú",
    title: "Thợ tóc",
    x: TOWN_PX.x + 45,
    y: TOWN_PX.y + 175,
    dialog: [
      "Gương đồng này soi đủ mọi kiểu tóc, khuôn mặt. Đạo hữu muốn đổi dáng vẻ nào?",
      "Lần đầu đổi hình là miễn phí, sau đó thu một chút Linh thạch.",
      "Màu da cũng đổi được ở đây, chỉ giới tính là định sẵn từ khi nhập thế.",
      "Muốn thêm mũ hay phụ kiện thì ghé sạp của Tống Cẩm Nhi bên kia.",
      "Trộm vía tay ta cắt tóc trăm người vẫn vững, đạo hữu yên tâm mà đổi.",
    ],
    color: 0x6b8e9c,
  },
];

/** Mọi NPC; nơi đã áp khu dân cư (mục 114) thì chỗ đứng lấy theo bố cục mới. */
export const NPCS: NpcDef[] = NPC_GOC.map((n) => ({
  ...n,
  ...KHU_DAN_CU_NPC[n.mapId ?? DEFAULT_MAP_ID]?.[n.id],
}));

export const NPC_BY_ID: Record<string, NpcDef> = Object.fromEntries(NPCS.map((n) => [n.id, n]));

/** NPC đứng ở bản đồ `mapId`. Server dựng NPC của phòng từ đây (không dùng thẳng `NPCS`). */
export function npcsOfMap(mapId: string): NpcDef[] {
  return NPCS.filter((n) => (n.mapId ?? DEFAULT_MAP_ID) === mapId);
}

/** Khoảng cách tối đa để nói chuyện / giao dịch với NPC (px) */
export const NPC_RANGE = 80;

// ---------- Đổi đồ (tạm thời, trước khi có tiền tệ ở M3) ----------

export interface TradeDef {
  id: string;
  npcId: string;
  /** Nguyên liệu phải nộp */
  give: { itemId: string; qty: number }[];
  /** Vật phẩm nhận được */
  get: { itemId: string; qty: number };
}

export const TRADES: TradeDef[] = [
  {
    id: "doi_hoi_huyet",
    npcId: "duoc_su",
    give: [{ itemId: "long_tho", qty: 5 }],
    get: { itemId: "hoi_huyet_dan", qty: 1 },
  },
  {
    id: "doi_hoi_linh",
    npcId: "duoc_su",
    give: [{ itemId: "nanh_soi", qty: 3 }],
    get: { itemId: "hoi_linh_dan", qty: 1 },
  },
];

export const TRADE_BY_ID: Record<string, TradeDef> = Object.fromEntries(
  TRADES.map((t) => [t.id, t]),
);
