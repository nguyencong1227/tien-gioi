// Lời thoại NPC phong phú (#725): mỗi NPC có dòng giới thiệu + biến thể ngẫu nhiên (server #726),
// đủ độ dài, không trùng dòng trên toàn tập, không xưng "bạn" (quy ước giọng tu tiên).
import { describe, expect, it } from "vitest";
import { NPCS } from "./index";

const MIN_LEN = 25;
const MAX_LEN = 170;

/**
 * Lời tự giới thiệu GỐC của mỗi NPC (dòng đầu tiên trong `dialog` trước #725). Mở rộng lời thoại KHÔNG được đổi dòng
 * đầu: người chơi quen mặt NPCs cũ, dòng chào mở đầu giữ nguyên nghĩa. Danh sách cố định này là chốt chặn đó.
 */
const ORIG_INTROS: Record<string, string> = {
  truong_tran: "Lạc Hà Trấn nằm dưới chân Vân Mộng Sơn, linh khí tuy mỏng nhưng đủ cho kẻ có lòng.",
  duoc_su: "Đan dược cứu mạng, nhưng nguyên liệu phải do chính tay ngươi mang về.",
  tho_ren: "Lò đã đỏ lửa. Mang nanh, da, vảy yêu thú tới đây, ta rèn cho ngươi món ra hồn.",
  cao_thi: "Giấy dán chi chít, nhưng hôm nay chẳng còn việc nào chưa có người nhận.",
  lai_buon:
    "Thanh Lộ Trạm dựng sát cổng cho kẻ vượt Hắc Phong Cốc dừng chân. Gió ngoài kia rát, thú cũng dữ hơn dưới Lạc Hà.",
  tram_truong:
    "Vọng Sương Trạm dựng giữa đầm, đèn đêm nào cũng thắp để kẻ lạc đường tìm về. Ra khỏi vòng đèn là sương nuốt tiếng bước chân.",
  lai_buon_suong:
    "Thu được gì từ đầm cứ bán cho ta, đỡ phải gánh ngược qua Hắc Phong Cốc. Đại hồi đan ta cũng có sẵn.",
  tho_ren_suong:
    "Mai rùa, lông sương, vảy giao: nguyên liệu trong đầm này rèn ra đồ ra hồn nhất. Mang tới đây, thêm chút Linh thạch tiền than.",
  tram_truong_han:
    "Hàn Vân Trạm dựng trên sườn băng, lò than nào cũng nhóm suốt đêm. Ra khỏi vòng lửa là gió tuyết cắt da.",
  lai_buon_han:
    "Thu được gì trên băng cứ bán cho ta, đỡ phải gánh ngược xuống Âm Sương. Thượng hồi đan ta có sẵn.",
  tho_ren_han:
    "Lông Hàn Lang, xương voi, vũ Phong Nha, châu Thiên Hàn: băng nguyên này cho nguyên liệu rèn ra đồ ra hồn nhất. Mang tới đây, thêm chút Linh thạch tiền than.",
  // Sứ giả Huyền Vũ Môn (mục 83 #2036): NPC mới điểm đến tông môn nguồn, chốt chặn giữ dòng giới thiệu khi mở rộng lời thoại
  uy_tri_han:
    "Ta Úy Trì Hàn, trưởng lão tuần biên Huyền Vũ Môn. Bắc Minh sai ta đóng ở Hàn Vân dạy đồ đệ tự luyện: sống sót thì về kể, đừng mong ta dạy.",
  // Sứ giả Kim Cương Tự (mục 83 #2036 lô ii): NPC mới điểm đến tông môn nguồn Ma Xà Hoang, chốt chặn giữ dòng giới thiệu
  hue_nghiem:
    "Ta Huệ Nghiêm, sứ giả Kim Cương Tự. Đại tự sai ta đóng ở đây quan sát biên sự — thí chủ đến vì Phật hay vì chùa, cứ nói thật.",
  // Sứ giả Thanh Vân Kiếm Tông (Đại Ung, điểm đến tông môn mục 83 #3132): NPC mới, chốt chặn giữ dòng giới thiệu khi mở rộng lời thoại
  to_kiem_thanh:
    "Ta Tô Kiếm Thanh, sứ giả Thanh Vân Kiếm Tông. Đại tông sai ta tới Hàn Vân xem biên sự — kiếm của chúng ta là để dùng, không phải để treo, nên ta tìm kẻ dám ra tay.",
  // Kiếm khách Yến Bắc Quy (Ngân Hạc Kiếm Tông, điểm đến nhánh bắc mục 83 #3132 PR2): NPC mới, chốt chặn giữ dòng giới thiệu khi mở rộng lời thoại
  yen_bac_quy:
    "Ta Yến Bắc Quy, kiếm khách Ngân Hạc Kiếm Tông. Đạo hữu có đôi mắt tốt — người có mắt tốt, sớm muộn cũng cần một tri kỷ như ta.",
  thu_mon: "Linh Hư Bí Cảnh mở cho đội tu sĩ đồng tâm. Một mình vào đó chỉ là nạp mạng.",
  // Lò đan (nghề nhỏ lát 1, #763): chốt chặn giữ dòng giới thiệu của NPC mới không đổi khi mở rộng lời thoại
  lao_dan:
    "Lò ta nhóm lửa luyện đan, nhất là đan hộ đạo trợ giúp đạo hữu vượt ải đột phá cảnh giới.",
  // Trạm úy Thanh Lộ (D7 #755): NPC mới giao việc hằng ngày Hắc Phong, chốt chặn giữ dòng giới thiệu
  tran_uy:
    "Thanh Lộ Trạm là cửa ngõ duy nhất xuyên Hắc Phong Cốc, ta giữ con đường này bao năm bằng máu và nanh thú.",
  // Thợ rèn Tuyết Đao (D1 #1466 lát A2): NPC mới bộ V Hóa Thần, chốt chặn giữ dòng giới thiệu khi mở rộng lời thoại
  tho_ren_tuyet_dao:
    "Lò Tuyết Đao Quan nhóm lửa giữa gió thảo nguyên. Da Lang Hoang, nanh trăng, cốt Lang Vương: mang tới đây, thêm chút Linh thạch tiền than, ta rèn đồ Hóa Thần.",
  // Ba NPC giao việc phụ Tuyết Đao Quan (#1465 giai đoạn 2 lát 1): chốt chặn giữ dòng giới thiệu khi mở rộng lời thoại
  quan_uy_tuyet_dao:
    "Tuyết Đao Quan giữ cửa bắc Lang Hoang, sau lưng là đất thú. Ai qua ải cũng phải ghi tên, kể cả tu sĩ Hóa Thần.",
  lai_buon_tuyet_dao:
    "Ta buôn qua lại Hàn Vân và Kinh Đô nhiều năm rồi, năm nào phí qua ải cũng tăng.",
  do_thap_tam_nuong:
    "Đỗ Thập Tam Nương. Con thứ mười ba nhà thợ săn. Ngươi có rượu không? Không có thì ta mời.",
  // Hai cao nhân chuỗi chính chương 5 (#1465 giai đoạn 2 lát 2): chốt chặn giữ dòng giới thiệu (lời gặp nguyên văn của nguồn)
  doan_moc_thu:
    "Ngươi đi nước này, ta cược ngươi thua. Đừng nhìn vỏ hạt dưa dưới chân, nhìn bãi cờ ngoài ải kia kìa.",
  lac_thanh_son:
    "Đường dài, gánh nặng. Đi cùng một quãng chứ? Ngươi gánh thử một đoạn, gánh rồi mới biết đường xa thế nào.",
  // Thợ rèn Uy Vân (D1 #1466 lát D2): NPC mới hài / ngọc bội bộ V Hóa Thần, chốt chặn giữ dòng giới thiệu khi mở rộng lời thoại
  tho_ren_uy_van:
    "Lò nhà ta ở Uy Vân Kinh chỉ nhận hai thứ: Huyết Ảnh Tinh và Tủy Phi Cương. Mang tới, thêm chút Linh thạch tiền than, ta rèn hài và ngọc bội Hóa Thần.",
  // Thợ rèn Bến Vong Xuyên (#1663 lát 7-B1): NPC mới bộ VI Luyện Hư, chốt chặn giữ dòng giới thiệu khi mở rộng lời thoại
  tho_ren_ben_vong_xuyen:
    "Lò Bến Vong Xuyên cháy xanh như lửa ma. Mang Gân Giao Hàn, Lân Giao Long, Sừng Giao Long, Cốt Long Huyết, Xác Trầm Hồ tới, thêm Linh thạch tiền than, ta rèn đồ Luyện Hư.",
  // Năm NPC chương 7 Triều Khư (#1663 lát 7-C): chốt chặn giữ dòng giới thiệu khi mở rộng lời thoại
  lao_do:
    "Ta chở người qua bến Vong Xuyên từ trước khi bến có tên. Ngươi muốn qua thì đứng đó chờ nước, đừng hỏi ta lấy gì. Ta chỉ nhận một thứ.",
  minh_do:
    "A di đà. Bần tăng Minh Độ, còn giữ chiếc vảy rắn từ miếu Xà Nương. Ở bến này bần tăng đếm triều rút thay những người không còn sức đếm.",
  ong_chai_trieu_khu:
    "Triều rút đêm nay lại sớm hơn đêm trước. Ông nội ta đếm được ba ngày, cha ta hai ngày, ta chỉ còn đếm được một. Ngươi hỏi Minh Độ, sư biết con số.",
  quy_tram:
    "Ta là Quy Trầm, nhớ ngày đất sụp. Ngươi đừng thấy ta chậm mà coi thường: Quy tộc chậm vì nhớ nhiều, không phải vì quên.",
  nguoi_giu_den_ben:
    "Đèn này thắp ở cuối bến từ ba nghìn năm trước, ta chỉ là người thay dầu. Sương mặn ăn tim đèn, mỗi đêm phải thay một lượt.",
  // Năm NPC chương 8 U Hồn Điện (#1663 lát 8-C): chốt chặn giữ dòng giới thiệu khi mở rộng lời thoại
  quan_uy_vong_quan:
    "Ải Vọng Quan giữ cho người sống khỏi vào, không giữ cho cái chết khỏi ra. Ngươi tới được đây thì đã là Hợp Thể, nhưng sa mạc phía trước không nể cảnh giới.",
  bang_that:
    "Ta là Bằng Thất, cháu của lão bằng ở Hàn Vân. Ta tới U Hồn Điện tìm người nằm dưới cát. Ngươi chớ cản: ba nghìn năm nay chưa ai tới thăm Hoàng.",
  tho_mo_ho_tam_chi:
    "Ta lấy mảnh bia, không lấy vàng. Ai đào mộ mà không lấy vàng? Ta chỉ muốn biết trên bia ghi gì. Giờ ta biết, ta không muốn biết nữa.",
  lai_buon_vong_quan:
    "Ta là Mạc Thanh, lái buôn cạn nước. Đoàn của ta lạc ba ngày giữa cát, giờ chỉ còn một bầu nước và ba con lạc đà biết nhìn người.",
  thu_bia_hat:
    "Bia này dựng khi cát còn là biển. 'Hoàng không cướp cửa. Hoàng chặn cửa.' Sử người chép gì, mặc người. Ta chỉ chép điều ta đã thấy.",
  // Thợ rèn Vọng Quan (#1663 lát 8-B1): NPC mới bộ VII Hợp Thể, chốt chặn giữ dòng giới thiệu khi mở rộng lời thoại
  tho_ren_vong_quan:
    "Lò Vọng Quan nhóm bằng than sa mạc. Mang Nang Độc Hạt, Gai Độc Hạt Vương, Đuôi Cửu Tiết, Tủy Tử Sa, Kim Đuôi Cát tới, thêm Linh thạch tiền than, ta rèn đồ Hợp Thể.",
  // Thợ rèn Tiểu Phong Quan (#1703 lát 9-B1): NPC mới bộ VIII Đại Thừa, chốt chặn giữ dòng giới thiệu khi mở rộng lời thoại
  tho_ren_tieu_phong_quan:
    "Lò Tiểu Phong Quan cháy trắng như ánh kiếm. Mang Tàn Kiếm Ý, Cổ Khôi Tàn Giáp, Cổ Khôi Hạch, Hỗn Nguyên Kim Tủy, Âm Binh Lệnh tới, ta rèn đồ Đại Thừa.",
  // Thợ rèn Bến Cuối (#1703 lát 10-B): NPC mới bộ IX Độ Kiếp, chốt chặn giữ dòng giới thiệu khi mở rộng lời thoại
  tho_ren_ben_cuoi:
    "Lò Bến Cuối cháy lạnh, lửa xanh như băng. Mang Tàn Ảnh Phách, Khoen Xích Phong Ấn, Mảnh Hào Quang, Côn Bằng Tàn Vũ, Bạch Hổ Sát Cốt tới, ta rèn đồ Độ Kiếp.",
  // Bốn NPC mới trạm Tiểu Phong Quan (#1703 lát 9-C): chốt chặn giữ dòng giới thiệu khi mở rộng lời thoại
  quan_thu_tieu_phong:
    "Tiểu Phong Quan là trạm cuối trước đất xám. Từ đây trở ra đều là chiến trường cũ, kiếm cắm thành rừng, gió lùa qua vạn thanh cùng rên một lúc.",
  kiem_nhan_gia:
    "Kiếm gãy nào cũng gãy ở mũi. Ta nhặt ba mươi năm mà chưa tìm được cái mũi nào. Có kẻ bảo mũi ở xa lắm, ở chỗ một thiếu niên nào đó.",
  sa_di_giu_bia:
    "Bia khắc năm cái tên. Dòng cuối bị đục đi, khắc lại, rồi lại đục. Người đục không phải kẻ thù: là chính người khắc.",
  doi_truong_tuan_tieu_phong:
    "Ta là Hạ Tòng, đội trưởng tuần ải. Đội tuần của ta đi sáu người mỗi đêm, sáng ra đếm lại thì thiếu một, mà không ai nhớ người đó tên gì.",
  // Bốn NPC mới trạm Bến Cuối (#1703 lát 10-C): chốt chặn giữ dòng giới thiệu khi mở rộng lời thoại
  lao_do_ben_cuoi:
    "Bến này là chỗ cuối. Ta chở người qua sông từ lâu lắm, giờ không còn sông để chở, chỉ còn cánh cửa phía trên kia. Ngươi tới đây là đi hết đường rồi.",
  ninh_tam_sinh:
    "Ta đứng dưới gốc hòe này từ rất lâu, lâu hơn trí nhớ của chính ta. Đừng sợ: hồn không chịu tan thì không hại ai, chỉ đợi.",
  phong_chu_tam_thien:
    "Ta là Phong chủ của Tầm Thiên Hội. Chúng ta không giấu mình nữa: Bến Cuối là nơi cuối cùng, và cánh cửa trên kia là việc cuối cùng.",
  nguoi_dem_nam:
    "Ta ngồi bậc cuối Vọng Thiên Đài đếm năm: một vạch cho mỗi năm cửa trời còn đóng. Vạch đã kín cả cây quạt này, ta vẫn chưa dám ngừng.",
  // Năm NPC trạm Uy Vân Kinh (#1465 giai đoạn 2 lát 3): chốt chặn giữ dòng giới thiệu (Cố Tẫn: lời gặp nguyên văn của nguồn)
  do_uy_uy_van:
    "Kinh đô này bình yên là nhờ huyết trận. Ngươi vào được, ra được, không ai đụng tới. Đừng hỏi trận được dựng bằng gì.",
  dam_ba:
    "Đèn đỏ này thắp nhớ ba nghìn người ngã xuống. Kẻ nói ba nghìn, kẻ nói hơn. Ta chỉ nhớ: không đứa nào trong đó mặc áo Huyết Sát.",
  co_tan: "Cố Tẫn. Muốn đánh thì đánh, muốn đi thì đi. Đừng đứng đó nhìn.",
  dao_co_do_tin:
    "Ta dò tin trong kinh đô cho người trả giá cao nhất, kể cả người đã chết. Ngươi trả bằng gì?",
  phong_chu: "Ta ghi sổ. Ta không bảo ai tế.",
  // Bàn phù (nghề nhỏ lát 2, #817): chốt chặn giữ dòng giới thiệu của NPC mới không đổi khi mở rộng lời thoại
  lao_phu:
    "Bàn phù ta nhóm hương trầm cả ngày, vẽ phù trấn yêu cho kẻ qua lại. Mang nguyên liệu yêu thú tới, ta chế phù cho đạo hữu.",
  // Thủ Môn Vô Nhai (Diêu Không, #2055 lát T4): NPC mở tháp Vô Nhai Uyên ở Lạc Hà Trấn, chốt chặn giữ dòng giới thiệu khi mở rộng lời thoại
  vo_nhai:
    "Vô Nhai Uyên là ngọn tháp bốn mươi tầng dưới vực sâu, giam muôn nghìn tàn hồn và cựu chiến binh cổ xưa không chịu tan.",
  // Hai ẩn giả kỳ ngộ (#2037 lát 1, mục 83): chốt chặn giữ dòng giới thiệu của NPC mới không đổi khi mở rộng lời thoại
  an_gia_van_mong:
    "Góc tây bắc trấn, trên vách đá Vân Mộng, ta ngồi khắc vạch từ khi tóc đen thành bạc.",
  // Hai NPC ngoại trang (#2003, mục 81 L6)
  tong_cam_nhi: "Phục sức ở đây đều do tay ta may, đạo hữu thích mẫu nào cứ nói.",
  cam_tu_guong: "Gương đồng này soi đủ mọi kiểu tóc, khuôn mặt. Đạo hữu muốn đổi dáng vẻ nào?",
  an_gia_ho_dan:
    "Buổi chiều trên bến hồ lặng lắm. Ngươi có nghe thấy gì không — tiếng đàn từ dưới nước vọng lên?",
  // Hai ẩn giả kỳ ngộ (#2037 lát 2, mục 83): chốt chặn giữ dòng giới thiệu của NPC mới không đổi khi mở rộng lời thoại
  an_gia_suong_canh:
    "Đài canh trên gò băng chỉ còn lửa hiệu leo lét. Ta ôm chân sưng tím bên đống củi cuối, tay đặt lên đao: 'Khách tên gì, đi bao lâu? Nói rõ rồi mới được ngồi lửa.'",
  an_gia_binh_tro:
    "Ven bến Vong Xuyên, ta ngồi dựa gốc cây khô, ôm chặt một bình sứ bịt sáp đỏ. Tro của bà nhà ta — bà muốn nằm cạnh nước, có sóng thì thả, nhưng ta đi không tới nơi nữa.",
  // Hai ẩn giả kỳ ngộ (#2037 lát 3, mục 83): chốt chặn giữ dòng giới thiệu của NPC mới không đổi khi mở rộng lời thoại
  an_gia_thanh_xa:
    "Giữa trưa, chân trời sa mạc dựng lên một tòa thành. Cửa mở, chợ họp đông, mà không một bóng người thật — chỉ có tiếng ồn của kẻ không tồn tại.",
  an_gia_tam_thuy:
    "Chiều qua ta nghỉ bên một ao sen giữa cát. Sáng nay ao đã dời đi ba dặm. Chỗ nó từng nằm chỉ còn một vệt cỏ ướt, kéo dài về phía tây.",
  // Ẩn giả kỳ ngộ Hồ Lâm Hải (#2106 lát 4, mục 83): chốt chặn giữ dòng giới thiệu của NPC mới không đổi khi mở rộng lời thoại
  an_gia_tich_yen:
    "Rừng này gọi ngươi bằng chính tiếng người ngươi nhớ. Ta từng đáp — và đánh mất cả một đời đi theo một tiếng gọi không bao giờ có thật.",
  // Hai NPC Mị Ảnh Trạm (#2106 lát 1): chốt chặn giữ dòng giới thiệu không đổi khi mở rộng lời thoại
  tram_truong_mi_anh:
    "Mị Ảnh Trạm dựng ở đầu rừng, đèn thắp suốt đêm để người lạc biết đường về. Ra ngoài vòng đèn thì đừng tin tiếng ai gọi tên mình.",
  ba_tra_mi_anh:
    "Trà ta pha bằng nước suối đầu nguồn, uống một chén thì tỉnh người. Trong rừng này, tỉnh táo quý hơn Linh thạch.",
  // Hai NPC Hương Hỏa Trạm (Ma Xà Hoang, #2036 lô 2): chốt chặn dòng giới thiệu cho trạm trưởng + người giữ miếu
  huong_hoa_tram_truong:
    "Hương Hỏa Trạm là chốt cuối trước khi vào bãi Ma Xà. Vào rồi thì bám theo đường đất; lạc khỏi vòng đèn là gặp rắn.",
  huong_hoa_mi_dien:
    "Miếu này dựng để nhớ các sư phụ Kim Cương Tự đã trừ tà ở bãi rắn. Khói hương ta thắp mỗi sáng, chẳng biết tổ sư có thấy không.",
  // Hai NPC Thính Kinh Trạm (Linh Viên Sơn, #2499)
  thinh_kinh_tram_truong:
    "Thính Kinh Trạm là chỗ nghỉ cuối trước khi vào núi vượn. Đi theo đường đất; nghe tiếng ai tụng kinh trên cành thì đừng đứng lại mà đáp.",
  thinh_kinh_chep_kinh:
    "Ta lên đây chép kinh trên vách núi. Chép được nửa trang thì vượn đã thuộc cả trang, có khi còn nhắc chỗ ta viết sai.",
  // Hai NPC Thệ Ấn Trạm (U Hùng Lĩnh, #2514)
  the_an_tram_truong:
    "Thệ Ấn Trạm lấy tên từ cái lệ cũ: ai qua đây vào núi gấu thì đứng lại nghĩ xem mình định hứa điều gì. Hùng tộc chậm chạp, nhưng lời đã nghe thì nhớ rất lâu.",
  the_an_giu_so:
    "Ta ghi lại những lời người ta thề với Hùng tộc. Trang nào giữ được thì ta để trống lề, trang nào thất hứa thì ta gạch một nét.",
  // Hai NPC Tranh Cường Trạm (#2496)
  tram_truong_tranh_cuong:
    "Tranh Cường Trạm không dựng tường cao. Ở đất của Hổ tộc, tường chỉ khiến chúng nghĩ bên trong có thứ đáng tranh.",
  tho_san_tranh_cuong:
    "Chân này là quà của một con Kim Trảo Hổ. Tiếng gầm của nó làm lá rụng ngược, ta mải nhìn lá, quên nhìn vuốt.",
};

/** Phạm vi chữ Hán (CJK) — lời thoại Tiên Giới tiếng Việt, KHÔNG được có. */
const CJK = /[\u4e00-\u9fff\u3400-\u4dbf\uf900-\ufaff]/;

describe("lời thoại NPC (#725)", () => {
  it("mọi NPC có từ 4 đến 5 dòng lời thoại (dòng giới thiệu + biến thể)", () => {
    for (const n of NPCS) {
      expect(n.dialog.length, n.id).toBeGreaterThanOrEqual(4);
      expect(n.dialog.length, n.id).toBeLessThanOrEqual(5);
    }
  });

  it("mỗi dòng lời thoại dài từ 25 đến 170 ký tự", () => {
    for (const n of NPCS)
      for (const line of n.dialog) {
        expect(line.length, `${n.id}: "${line}"`).toBeGreaterThanOrEqual(MIN_LEN);
        expect(line.length, `${n.id}: "${line}"`).toBeLessThanOrEqual(MAX_LEN);
      }
  });

  it("không có dòng nào xưng 'bạn' (quy ước gọi người chơi là 'đạo hữu'/'ngươi')", () => {
    for (const n of NPCS)
      for (const line of n.dialog)
        expect(line.toLowerCase().includes("bạn"), `${n.id}: "${line}"`).toBe(false);
  });

  it("không có dòng lời thoại nào trùng nhau trên toàn bộ tập NPC (kể cả dòng cũ)", () => {
    const all = NPCS.flatMap((n) => n.dialog);
    expect(new Set(all).size, `có ${all.length - new Set(all).size} dòng trùng nhau`).toBe(
      all.length,
    );
  });

  it("dòng đầu là dòng giới thiệu luôn hiển thị; các dòng sau là biến thể khác dòng đầu", () => {
    for (const n of NPCS) {
      expect(n.dialog[0].length, n.id).toBeGreaterThan(0);
      for (let i = 1; i < n.dialog.length; i++)
        expect(n.dialog[i], `${n.id}: biến thể trùng dòng giới thiệu`).not.toBe(n.dialog[0]);
    }
  });

  it("dòng đầu GIỮ NGUYÊN lời tự giới thiệu so với bản cũ (so với danh sách cố định ORIG_INTROS)", () => {
    for (const n of NPCS)
      expect(n.dialog[0], `${n.id}: dòng giới thiệu bị đổi`).toBe(ORIG_INTROS[n.id]);
  });

  it("không có dòng lời thoại nào chứa chữ Hán (CJK)", () => {
    for (const n of NPCS)
      for (const line of n.dialog)
        expect(CJK.test(line), `${n.id}: "${line}" có chữ Hán`).toBe(false);
  });
});
