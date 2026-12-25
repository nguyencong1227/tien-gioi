# Cảnh quan: Hàn Vân Lĩnh (`han_van`)

> Không khí: băng nguyên trắng xanh ở rìa tây Bắc Minh, nơi tuyết rơi thưa không ngớt và sương giá bò sát mặt đất. Tùng bách phủ tuyết đứng thành mảng tối giữa nền trắng lam, hồ băng nằm lặng như mảnh trời rơi xuống; đường đất xám lạnh là thứ duy nhất còn dẫn lối. Người ở Hàn Vân Trạm kể rằng một con bằng già vẫn đứng chờ trên mỏm đá phía bắc, chờ người nhà quay lại.

## Bảng màu
| Vai | Màu | Dùng cho |
|---|---|---|
| Tuyết nền | #e6f0fa | nền tuyết phủ cỏ, tuyết trên tán và vai đá |
| Trắng sương | #f4faff | hoa tuyết, tuyết mới rơi, mỏm băng sáng |
| Lam sương | #cfe2f1 | hoa tuyết lam, bóng tuyết, mặt băng mỏng |
| Cỏ sương giá | #a7b6a0 | cỏ khô phủ sương giá, thảm cỏ ven đường |
| Cỏ khô sẫm | #8b9b87 | cỏ khô tối, gốc cây, vùng râm dưới tán |
| Tùng sẫm | #39574f | tán tùng, bụi tùng lùn, thông con |
| Tùng tối | #2b4640 | mặt khuất của tán, bóng cây dày |
| Đá xám lạnh | #b2bac4 | đá tảng, đá cuội, mặt sáng của vách |
| Đá sẫm lạnh | #8c95a1 | mặt khuất của đá, nền đường đất, cột bia |
| Nấm băng nhạt | #a8c8e6 | nấm băng, nhũ băng, cỏ băng tâm |
| Nấm băng lam | #7ea3c9 | nấm băng đậm, mặt sau nhũ băng |
| Mặt hồ băng | #e8f6ff | ánh mặt hồ băng, băng tinh lấp lánh |
| Ánh phủ lam | #bcd6f2 | ánh lam lạnh phủ lên cảnh |
| Sương trắng | #e4f0fb | sương giá dày, mây thấp sát đất |
| Viền tối | #0a1220 | bóng viền màn hình, mỏm đá xa |

## Cây
| id | Tên | Dáng | Chân | Cao | Chặn | Biến thể | Mật độ | Mọc ở | Ưu tiên | Ghi chú |
|---|---|---|---|---|---|---|---|---|---|---|
| `han_van.cay.tung_tuyet_phu` | Tùng tuyết phủ | tung_bach | 1x1 | 3 | co | 2: xanh sẫm phủ tuyết, xanh xám | day | co | 1 | Bốn dáng nón (thẳng, nghiêng, gãy ngọn, đôi), mỗi tầng cành đội một lớp tuyết dày: cây nền của băng nguyên, chen thành mảng tối giữa nền trắng, khác hẳn rừng đất liền. |
| `han_van.cay.thong_con_vui_tuyet` | Thông con vùi tuyết | non | 1x1 | 2 | co | 2: xanh lục sẫm, xanh xám | vua | co | 1 | Thông non thấp, tuyết vùi kín nửa thân chỉ còn chóp xanh: mọc xen giữa tùng cao, thấp hơn một nửa nên khung rừng không đồng đều. |
| `han_van.cay.bach_bang_gia` | Bách băng già | co_thu | 2x2 | 4 | co | 2: trắng xanh, xám lam | hiem | co | 1 | Thân to xù xì, tán rộng nặng băng đóng thành nhũ rủ: điểm nhấn hiếm nhìn ra từ xa, như người gác của cả vùng. |
| `han_van.cay.lieu_suong_gia` | Liễu sương giá | lieu | 1x1 | 3 | co | 2: trắng bạc, lam nhạt | vua | ven_nuoc | 2 | Cành rủ đóng từng hạt sương giá như chuỗi ngọc, chỏm tán đội tuyết: chỉ mọc sát mép hồ băng, thành một mảng sáng bạc. |
| `han_van.cay.cay_chet_dong_cung` | Cây chết đóng cứng | kho | 1x1 | 2 | co | 2: nâu xám, trắng xám | vua | ngoai_tran | 2 | Thân trụi gãy ngọn, vỏ bong và đóng băng trắng: nhắc cái lạnh đã giết cả khu rừng cũ, chỉ ở ngoài trạm. |
| `han_van.cay.truc_bang_lanh` | Trúc băng lạnh | truc | 1x1 | 3 | co | 2: lam nhạt, trắng xanh | hiem | ven_nuoc, can_da | 2 | Bụi trúc thân lam nhạt, lá cuộn lại vì giá: mọc kề nước hoặc kề đá, rung nhẹ trong gió và là màu sáng duy nhất giữa tùng sẫm. |
| `han_van.cay.mai_tuyet_no_som` | Mai tuyết nở sớm | hoa_no | 1x1 | 2 | co | 2: trắng, hồng nhạt | hiem | co | 2 | Cây thấp cành khúc khuỷu phủ tuyết, hoa năm cánh trắng hoặc hồng nở sát cành: điểm ấm hiếm hoi, dân Hàn Vân Trạm coi là điềm lành. |
| `han_van.cay.linh_moc_ngan_han` | Linh mộc ngàn hàn | linh_moc | 1x1 | 3 | co | 2: lam sáng, trắng ngọc | hiem | ngoai_tran | 3 | Thân băng trong, tán lấm tấm điểm sáng lam như sao rơi đậu trên cành: chỉ vài cây sâu trong băng nguyên, hợp hạt `spirit`. |

## Thảm thực vật
| id | Tên | Loại | Biến thể | Mật độ | Mọc ở | Ưu tiên | Ghi chú |
|---|---|---|---|---|---|---|---|
| `han_van.tham.co_kho_suong_gia` | Cỏ khô sương giá | co | 3: vàng xám, xám lục, trắng sương | day | co | 1 | Chùm cỏ khô cứng chĩa lên khỏi tuyết, đầu ngọn đóng sương: nền chính, nhạt và khô hơn cỏ ở ba vùng trước. |
| `han_van.tham.hoa_tuyet_trang` | Hoa tuyết trắng | hoa | 2: trắng, lam nhạt | vua | co, co_cao | 1 | Đốm hoa nhỏ trắng và lam nhạt nhô lên giữa tuyết: điểm sáng duy nhất nhìn rõ ở cỡ 40 px, đúng bảng màu hoa của vùng. |
| `han_van.tham.bui_tung_lun` | Bụi tùng lùn | bui | 2: xanh sẫm, xanh xám | vua | co | 1 | Bụi tùng thấp bò sát đất, tuyết phủ nửa lưng: chỉ cao tới gối nên không che người đi, tối hơn nền tuyết quanh nó. |
| `han_van.tham.nam_bang_lam` | Nấm băng lam | nam | 2: lam nhạt, lam đậm | hiem | co_cao, can_da | 2 | Cụm nấm mũ lam mọc ở chỗ cỏ cao hoặc chân đá, mọc cạnh nhũ băng nhỏ: sắc lam hiếm trong cảnh xám trắng. |
| `han_van.tham.reu_bang_xam` | Rêu băng xám | reu | 2: xám lục, lam xám | vua | can_da | 2 | Mảng rêu mỏng phủ chân đá và gốc cây, đóng một lớp băng mờ: nối đá với thảm cỏ khô cho khỏi trơ. |
| `han_van.tham.lau_kho_ven_ho` | Lau khô ven hồ băng | lau_so | 2: nâu xám, trắng bạc | vua | ven_nuoc | 2 | Khóm lau cao quá thắt lưng, bông bạc rung theo gió: mọc sát mép hồ băng, chặn tầm nhìn thành bờ lau dọc mặt băng. |
| `han_van.tham.xi_dong_gia` | Dương xỉ đông giá | duong_xi | 2: lục xám, trắng sương | hiem | co_cao | 3 | Tán lá cuộn xoắn đông cứng, viền lá trắng sương: chỉ ở chỗ cỏ cao kín gió, thêm chiều sâu cho đám cỏ rậm. |
| `han_van.tham.thao_bang_tam` | Thảo băng tâm | linh_thao | 2: lam ngọc, trắng ngọc | hiem | ngoai_tran, can_da | 3 | Bụi thảo lá mỏng trong như băng, lõi lá sáng nhạt: loại dân hái thuốc tìm quanh chân đá, hiếm và chỉ ngoài trạm. |
| `han_van.tham.mang_tuyet_von` | Mảng tuyết vón | khac | 2: trắng, lam xám | vua | co, dat | 2 | Mảng tuyết nén cứng sát mặt đất, mép sáng hơn nền: phá nền tuyết phẳng, nhiều hơn dọc đường đất bị giẫm. |
| `han_van.tham.cuc_chuong_tuyet` | Cúc tuyết chuông lam | hoa | 4: cúc lam, cúc tím, chuông lam, chuông tím | vua | co | 2 | Cúc nhỏ và cành hoa chuông màu lạnh mọc từng đám thưa trên tuyết: mảng màu dịu phá nền trắng. |
| `han_van.tham.co_bong_tuyet` | Cỏ bông hoa li ti | co | 3: cỏ bông trắng, hoa lam, hoa hồng | hiem | co | 2 | Khóm cỏ khô trổ bông trắng xen hoa li ti sát tuyết: lấp chỗ thưa giữa các đám cúc. |

## Cảnh
| id | Tên | Loại | Chân | Cao | Chặn | Mật độ | Mọc ở | Ưu tiên | Ghi chú |
|---|---|---|---|---|---|---|---|---|---|
| `han_van.canh.da_xam_lanh` | Đá xám lạnh | da_tang | 1x1 | 1 | co | day | co | 1 | Tảng đá thấp xám lạnh, tuyết đọng trên đỉnh: loại đá nền của băng nguyên, khác đá đất ấm ở Lạc Hà. |
| `han_van.canh.da_phu_bang` | Đá phủ băng | da_tang | 1x1 | 1 | co | vua | co | 1 | Tảng đá bóng loáng vì lớp băng mỏng bao quanh, ánh lam nhẹ: khác đá xám lạnh ở độ bóng và sắc lam. |
| `han_van.canh.da_cuoi_vui_tuyet` | Đá cuội vùi tuyết | da_tang | 1x1 | 1 | co | vua | co | 1 | Cụm cuội tròn nhỏ ló khỏi tuyết, xếp sát nhau: chữ ký thứ ba để đá không lặp quá hai tảng liền. |
| `han_van.canh.da_tang_bang_lon` | Tảng đá lớn đóng băng | da_tang | 2x2 | 2 | co | day | co | 1 | Khối đá lớn gồm hai tảng, nửa dưới đóng băng trắng, mặt trên đọng tuyết: điểm nhấn hiếm ở chỗ có đám đá bốn ô liền nhau. |
| `han_van.canh.da_dai_vui_tuyet` | Đá dài vùi tuyết | da_tang | 2x1 | 1 | co | hiem | co | 1 | Mấy tảng đá đội tuyết nằm nối nhau, có tảng bọc băng: xen thưa giữa các tảng tròn, nhiều quá thì bãi đá thành bậc thang. |
| `han_van.canh.da_dung_dong_bang` | Đá dựng đóng băng | da_tang | 1x2 | 2 | co | vua | co | 1 | Phiến đá dựng đội mũ tuyết, nhũ băng treo ở gờ: điểm cao giữa bãi đá thấp. |
| `han_van.canh.vach_bang_nui` | Vách băng ven núi | vach | 2x2 | 3 | co | hiem | can_da | 2 | Vách đá dựng đứng, nhũ băng treo thành rèm sáng từ mép trên xuống: chỉ ở chỗ đá liền khối, cao hơn mọi đá khác. |
| `han_van.canh.bia_da_phu_tuyet` | Bia đá phủ tuyết | bia | 1x1 | 2 | khong | hiem | ngoai_tran, bo_duong | 3 | Bia đá thấp tuyết phủ kín mặt, chỉ lộ vài nét khắc mờ: dấu của người đã từng đi qua băng nguyên rồi không về. |
| `han_van.canh.cong_doi_tuyet` | Cổng ải đá tuyết | cong | 2x1 | 2 | khong | day | gan_cong | 1 | Hai trụ đá thô đội tuyết đỡ thanh ngang, dây da buộc cờ mờ: đánh dấu lối ra, vòng quanh MỖI cổng ải. |
| `han_van.canh.tuong_bang_gia` | Tượng bằng già | tuong | 1x1 | 2 | khong | hiem | can_da | 3 | Tượng đá chim lớn đậu nghiêng, mỏ khoằm hướng tây, cánh khép vắt tới đuôi, bệ vùi trong tuyết: như đang chờ ai quay lại, chỉ vài pho cạnh đá. |
| `han_van.canh.cau_bang_ngan` | Cầu băng ngắn | cau | 2x1 | 1 | khong | hiem | ven_nuoc | 2 | Dải ván gỗ ngắn đóng băng bắc ra mép hồ, cọc buộc dây ở hai đầu: dấu hiệu người từng qua lại bằng thuyền trượt. |
| `han_van.canh.den_da_phu_tuyet` | Đèn đá phủ tuyết | den_da | 1x1 | 2 | khong | day | bo_duong | 2 | Cột đá có hốc đèn ánh vàng ấm, mũ tuyết trên đỉnh: đứng thưa dọc đường đất dẫn về trạm, điểm ấm duy nhất giữa cảnh lam. |

## Lớp xa và hiệu ứng
| id | Tên | Loại | Hạt | Ưu tiên | Ghi chú |
|---|---|---|---|---|---|
| `han_van.xa.nui_tuyet_may` | Núi tuyết mây xa | xa | - | 2 | Dải núi trắng lam chồng nhau ở chân trời phía bắc, mây thấp ngang sườn: thêm chiều sâu cho khung trời không phẳng. |
| `han_van.xa.dai_bang_nguyen` | Dải băng nguyên chân trời | xa | - | 3 | Vệt trắng phẳng kéo dài hút tầm mắt phía tây, điểm vài chấm tối là cây xa: nhắc băng nguyên rộng ngoài bản đồ. |
| `han_van.fx.tuyet_roi_thua` | Tuyết rơi thưa | hieu_ung | snow | 1 | Hạt tuyết nhỏ rơi chậm, nghiêng nhẹ theo gió: đúng thời tiết hiện có của Hàn Vân, dấu riêng nhận ra ngay của vùng. |
| `han_van.fx.suong_gia_sat_dat` | Sương giá sát đất | hieu_ung | mist | 1 | Lớp sương trắng mỏng bò sát mặt tuyết, dày hơn ở gần hồ băng: nét nhận diện thứ hai, làm chân cây như chìm trong khói lạnh. |
| `han_van.fx.bang_tinh_lap_lanh` | Băng tinh lấp lánh | hieu_ung | glow | 3 | Vài điểm sáng trắng lam lóe lên rồi tắt trên mặt hồ băng: chỉ bậc Cao mới có, nhắc băng ở đây trong như pha lê. |
| `han_van.fx.linh_khi_lanh` | Linh khí lạnh | hieu_ung | spirit | 3 | Vài sợi sáng lam nhạt trôi chậm quanh linh mộc ngàn hàn: bậc Cao, chỉ ngoài trạm, báo nơi linh khí đóng đặc lại. |

## Cụm
| id | Tên | Gồm | Ở đâu | Cỡ cụm | Ghi chú |
|---|---|---|---|---|---|
| `han_van.cum.rung_tung_tuyet` | Rừng tùng tuyết | han_van.cay.tung_tuyet_phu; han_van.cay.thong_con_vui_tuyet; han_van.tham.bui_tung_lun; han_van.tham.co_kho_suong_gia | rai_rac | 6-14 | Tùng cao chen thông con và bụi tùng lùn trên nền cỏ khô sương giá: khung cảnh chính của băng nguyên, tối và dày nhất giữa nền tuyết. |
| `han_van.cum.ho_bang_lieu` | Hồ băng và liễu giá | han_van.cay.lieu_suong_gia; han_van.tham.lau_kho_ven_ho; han_van.canh.cau_bang_ngan; han_van.cay.truc_bang_lanh | ven_nuoc | 5-10 | Liễu rủ sương giá, bờ lau khô, cầu băng ngắn và bụi trúc lam chụm bên mép hồ: nơi đẹp và lặng nhất vùng, để người chơi dừng chân ngắm. |
| `han_van.cum.bang_gia_cho` | Bằng già chờ | han_van.canh.tuong_bang_gia; han_van.cay.bach_bang_gia; han_van.cay.cay_chet_dong_cung; han_van.canh.bia_da_phu_tuyet | bo_ven | 4-8 | Tượng chim lớn vùi tuyết giữa bách băng già, cây chết và bia phủ tuyết: khung cảnh kể chuyện "bằng già chờ người nhà", dễ làm mốc đường. |
| `han_van.cum.cong_ai_tuyet` | Cổng ải tuyết | han_van.canh.cong_doi_tuyet; han_van.cay.tung_tuyet_phu; han_van.tham.hoa_tuyet_trang | gan_cong | 4-8 | Cổng đá đội tuyết giữa hai cây tùng và hoa tuyết trắng: nhận ra lối sang bản đồ khác ngay từ xa dù tuyết dày. |
| `han_van.cum.da_bang_reu` | Đá băng và rêu | han_van.canh.da_phu_bang; han_van.canh.da_xam_lanh; han_van.tham.reu_bang_xam; han_van.tham.nam_bang_lam | rai_rac | 3-6 | Vài tảng đá bóng băng, quanh chân là rêu xám và nấm băng lam: nối cụm đá với thảm cỏ khô, rải ngoài trạm. |
| `han_van.cum.tram_den_tuyet` | Quanh Hàn Vân Trạm | han_van.canh.den_da_phu_tuyet; han_van.cay.thong_con_vui_tuyet; han_van.tham.mang_tuyet_von | quanh_tran | 4-8 | Đèn đá ấm, thông con vùi tuyết và mảng tuyết vón bao quanh trạm: chỗ duy nhất có ánh vàng, báo hiệu nơi an toàn. |
| `han_van.cum.linh_moc_sang` | Rừng linh mộc | han_van.cay.linh_moc_ngan_han; han_van.tham.thao_bang_tam; han_van.cay.mai_tuyet_no_som | bo_ven | 5-10 | Linh mộc ngàn hàn sáng giữa mai tuyết nở sớm và thảo băng tâm: nơi sâu và lạ nhất băng nguyên, ánh lam lẫn hồng nhạt. |
| `han_van.cum.bai_hoa_tuyet` | Bãi hoa tuyết | han_van.tham.cuc_chuong_tuyet; han_van.tham.co_bong_tuyet; han_van.tham.hoa_tuyet_trang | rai_rac | 6-10 | Cúc lam, chuông tím và hoa tuyết chụm ở bãi trống: mảng màu dịu giữa băng nguyên. |
| `han_van.cum.vat_co_suong` | Vạt cỏ sương | han_van.tham.co_kho_suong_gia; han_van.tham.co_bong_tuyet; han_van.tham.bui_tung_lun | rai_rac | 5-10 | Cỏ khô chọc lên khỏi tuyết xen bụi tùng lùn: cao thấp rõ, nền tuyết không phẳng lì. |

## Cảm hứng
Mô-típ chung của thể loại tu tiên: băng nguyên rìa tây phủ tuyết, tùng bách già đội tuyết thành mảng tối, hồ băng lặng như gương, ải đá ngoài biên cương với bia mòn chữ và tượng chim lớn vùi nửa thân, một vài điểm ấm (đèn trạm, mai nở trong tuyết). Đây là chặng của người đã vượt Âm Sương: cảnh phải lạnh, thưa, rộng và hơi cô độc, nhưng vẫn có chỗ đẹp để dừng chân (hồ băng, rừng linh mộc).
