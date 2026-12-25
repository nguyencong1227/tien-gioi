# Cảnh quan: Kiếm Trạch (`kiem_trach`)

> Không khí: chiến trường Đoạn Thiên đã nguội ba nghìn năm: đất xám thép phủ tro, mưa tro mịn rơi không dứt, sương xám thép bò sát mặt đất. Kiếm cắm nghiêng thành bụi, thành rừng, cây cháy đứng trơ như cột khói hoá đá, bia vỡ và tượng khôi binh cụt gần như chìm trong tro. Ải Tiểu Phong Quan ở phía nam là chỗ duy nhất còn ánh đèn; ra khỏi ải, ai cũng thấy mình đang đi giữa nghĩa địa của một cuộc chiến lớn hơn cả đời người.

## Bảng màu
| Vai | Màu | Dùng cho |
|---|---|---|
| Cỏ khô thép | #7d8791 | cỏ khô phủ tro, nền cỏ chính, tán tùng tro |
| Cỏ khô sẫm | #5d6670 | cỏ tối, gốc cây, vùng râm dưới tán |
| Tro trắng | #c9d1d8 | hoa trắng bãi kiếm, mai tro, mảnh tro nổi |
| Tro trắng xám | #a0aab3 | cánh hoa rụng, mặt bia mòn, bụi tro |
| Đá xám thép | #8a929a | đá tảng, đá cuội, mặt sáng của vách, lưỡi kiếm bạc |
| Đá xám sẫm | #646c74 | mặt khuất của đá, chân tường ải, thân kiếm gỉ |
| Nấm tro | #6e7a84 | nấm tro, rêu gỉ bám đá |
| Nấm tro sẫm | #4f5a63 | nấm tối, lòng bụi kiếm, vệt gỉ |
| Bụi cháy thép | #3b434b | bụi tro thép sẫm, thân cây cháy, tán tùng |
| Bụi cháy tối | #2a3036 | mặt sau lá, bóng cây dày, tro nén |
| Ánh phủ thép | #3a4452 | ánh xanh xám thép phủ lên cảnh |
| Sương xám thép | #b7bfc8 | sương sát đất, mây thấp |
| Mặt nước xám | #9aa4ad | ánh nước hồ đục như thép nguội |
| Viền tối | #07090d | bóng viền màn hình, khe vách, bóng dưới tán |

## Cây
| id | Tên | Dáng | Chân | Cao | Chặn | Biến thể | Mật độ | Mọc ở | Ưu tiên | Ghi chú |
|---|---|---|---|---|---|---|---|---|---|---|
| `kiem_trach.cay.cay_chay_xam_tro` | Cây cháy xám tro | kho | 1x1 | 3 | co | 3: xám tro, đen than, nâu xám | day | co | 1 | Thân than nứt vảy vuông, ngọn gãy rỗng, chỉ còn mẩu cành cụt: cây nền của vùng, đứng chen dày như hàng cột khói hoá đá. |
| `kiem_trach.cay.tung_tro_thep` | Tùng tro thép | tung_bach | 1x1 | 3 | co | 2: xám thép, xanh đen | vua | co | 1 | Dáng nón hẹp, kim tùng xám như phủ bột thép: sống sót qua mưa tro, tối và lạnh hơn mọi loại tùng ở các vùng trước. |
| `kiem_trach.cay.bui_kiem_cam_nghieng` | Bụi kiếm cắm nghiêng | khac | 1x1 | 2 | co | 3: sắt gỉ, bạc xám, đen gãy mũi | day | co | 1 | Ba bốn thanh kiếm cắm chụm đầu nghiêng về một phía, chuôi mục, thân gỉ: thứ chặn đường đặc trưng của vùng, thay chỗ của bụi cây. |
| `kiem_trach.cay.co_thu_xuyen_kiem` | Cổ thụ xuyên kiếm | co_thu | 2x2 | 4 | co | 2: cháy đen, trắng bạc | hiem | co | 1 | Thân khổng lồ nửa cháy đen nửa còn sống, kiếm ghim từ mọi hướng, vài chùm lá phủ tro: nhận ra từ xa như bia của trận Đoạn Thiên. |
| `kiem_trach.cay.cay_non_song_sot` | Cây non sống sót | non | 1x1 | 2 | co | 2: xanh xám, nâu | vua | bo_duong | 2 | Cây non gầy mọc kề đường đất, lá xanh xám duy nhất của vùng: hai bên đường như hàng cọc mảnh dẫn người đi về phía ải. |
| `kiem_trach.cay.lieu_tro_ben_ho` | Liễu tro bên hồ | lieu | 1x1 | 3 | co | 2: xám bạc, xanh xám | vua | ven_nuoc | 2 | Cành rủ xám bạc phủ tro, đầu cành chạm mặt nước đục: chỉ mọc sát hồ, bóng đổ xuống nước thành vệt xám dài. |
| `kiem_trach.cay.truc_than_gi` | Trúc thân gỉ | truc | 1x1 | 3 | co | 2: nâu gỉ, xám xanh | hiem | ven_nuoc, can_da | 3 | Bụi trúc thân nâu gỉ có đốt sắc như lưỡi dao: mọc kề nước hoặc kề đá, màu nâu ấm duy nhất giữa tông xám. |
| `kiem_trach.cay.mai_tro_le_loi` | Mai tro lẻ loi | hoa_no | 1x1 | 2 | co | 2: trắng tro, xám nhạt | hiem | ngoai_tran | 2 | Cành mai trụi lá nở vài đóa trắng tro như tro bay đậu lại: đẹp mà buồn, chỉ ngoài ải, đúng sắc hoa của bảng màu. |
| `kiem_trach.cay.linh_moc_kiem_khi` | Linh mộc kiếm khí | linh_moc | 1x1 | 3 | co | 2: xanh thép, trắng lạnh | vua | can_da | 3 | Thân đen có mạch sáng, lá là các phiến hình mũi kiếm toả quanh một lõi sáng: chỉ vài cây sâu trong vùng, hợp hạt `spirit`. |

## Thảm thực vật
| id | Tên | Loại | Biến thể | Mật độ | Mọc ở | Ưu tiên | Ghi chú |
|---|---|---|---|---|---|---|---|
| `kiem_trach.tham.co_kho_phu_tro` | Cỏ khô phủ tro | co | 3: xám thép, xám tro, nâu xám | day | co | 1 | Chùm cỏ khô rạp, ngọn phủ bột tro xám thép: nền chính của vùng, nhợt hơn cỏ khô của Lang Hoang và không có chút vàng. |
| `kiem_trach.tham.hoa_trang_bai_kiem` | Hoa trắng bãi kiếm | hoa | 2: trắng tro, xám nhạt | hiem | co, co_cao | 1 | Đốm hoa nhỏ trắng tro nhô lên giữa cỏ khô: điểm sáng duy nhất nhìn rõ ở cỡ 40 px, như tro bay đậu trên đất xám. |
| `kiem_trach.tham.bui_tro_thep_sam` | Bụi tro thép sẫm | bui | 2: xám đen, xanh đen | vua | co | 1 | Bụi thấp xám đen cứng như dây thép rối, chỉ cao tới gối nên không che người đi, tối hơn cỏ quanh nó. |
| `kiem_trach.tham.nam_tro_xam` | Nấm tro xám | nam | 2: xám xanh, xám đậm | hiem | co_cao, can_da | 3 | Cụm nấm mũ xám xanh mọc ở chỗ cỏ cao hoặc chân đá: lạnh và ẩm hơn bụi tro, báo đất vẫn còn sức sống. |
| `kiem_trach.tham.reu_gi_bam_da` | Rêu gỉ bám đá | reu | 2: lục gỉ, xám xanh | vua | can_da | 2 | Mảng rêu lục gỉ bám chân đá và thân kiếm nằm sát đất: nối đá với thảm cỏ cho khỏi trơ, màu xanh duy nhất ngoài cây non. |
| `kiem_trach.tham.say_thep_bo_ho` | Sậy thép bờ hồ | lau_so | 2: xám bạc, nâu xám | vua | ven_nuoc | 2 | Khóm sậy cao lá cứng xám bạc như thép mỏng, bông khô rụng tro: mọc dọc bờ hồ đục, thành dải xám nhạt viền mặt nước. |
| `kiem_trach.tham.manh_kiem_vun` | Mảnh kiếm vụn | khac | 3: sắt gỉ, bạc xám, đen | hiem | co, dat | 2 | Mảnh kiếm gãy, mũi giáo và vảy giáp rải sát đất, mép loé sáng yếu: ai đi ngang cũng nghe tiếng lạo xạo dưới chân. |
| `kiem_trach.tham.mang_dat_chay_xam` | Mảng đất cháy xám | khac | 2: xám than, nâu xám | vua | dat | 2 | Mảng đất nung sạm màu than, mép loang: dấu những chỗ lửa chiến còn lưu, dày hơn dọc đường đất bị giẫm. |
| `kiem_trach.tham.xi_phu_tro` | Dương xỉ phủ tro | duong_xi | 2: xám xanh, nâu xám | hiem | co_cao | 3 | Tán lá xoè phủ tro, quắt lại ở đầu lá: chỉ ở chỗ cỏ cao kín gió, thêm chiều sâu cho đám cỏ rậm giữa bãi kiếm. |
| `kiem_trach.tham.linh_thao_anh_thep` | Linh thảo ánh thép | linh_thao | 2: xanh thép, trắng bạc | hiem | ngoai_tran, can_da | 3 | Bụi thảo lá mỏng có ánh thép ở gân lá, lõi sáng nhạt: loại linh thảo hay mọc quanh chân đá, hiếm và chỉ ngoài ải. |
| `kiem_trach.tham.cuc_chuong_tro` | Cúc chuông bãi tro | hoa | 4: cúc trắng, cúc đỏ bầm, chuông lam, chuông tím | vua | co | 2 | Cúc nhỏ và cành hoa chuông mọc từng đám thưa trên đất tro: mảng màu trầm báo đất đang hồi lại. |
| `kiem_trach.tham.co_bong_thep` | Cỏ bông hoa li ti | co | 3: cỏ bông trắng, hoa trắng, hoa lam | hiem | co | 2 | Khóm cỏ trổ bông trắng xen hoa li ti sát đất: lấp chỗ thưa giữa các đám cúc. |

## Cảnh
| id | Tên | Loại | Chân | Cao | Chặn | Mật độ | Mọc ở | Ưu tiên | Ghi chú |
|---|---|---|---|---|---|---|---|---|---|
| `kiem_trach.canh.da_xam_thep` | Đá xám thép | da_tang | 1x1 | 1 | co | day | co | 1 | Tảng đá thấp xám thép, mặt nhẵn như bị mài: loại đá nền của vùng, lạnh hơn đá xám ở Hắc Phong Cốc. |
| `kiem_trach.canh.da_nut_vet_kiem` | Đá nứt vết kiếm | da_tang | 1x1 | 1 | co | vua | co | 1 | Tảng đá có một đường chém thẳng tắp xuyên qua mặt đá: khác đá xám thép ở vết cắt sắc, dấu những nhát kiếm của liên quân. |
| `kiem_trach.canh.cuoi_xam_tro` | Cuội xám tro | da_tang | 1x1 | 1 | co | vua | co | 1 | Cụm cuội tròn nhỏ xếp sát, mặt phủ lớp tro mịn: chữ ký thứ ba để đá không lặp quá hai tảng liền. |
| `kiem_trach.canh.da_tang_chem_doi` | Đá tảng chẻ đôi | da_tang | 2x2 | 2 | co | day | co | 1 | Khối đá lớn bị chém làm hai mảnh lệch nhau, khe giữa tối thẫm: vùng này nhiều đá nên khối lớn gặp thường, là điểm dừng mắt. |
| `kiem_trach.canh.da_dai_vet_chem` | Đá dài vết chém | da_tang | 2x1 | 1 | co | hiem | co | 1 | Mấy tảng đá nằm nối nhau, một nhát chém vắt ngang qua: xen thưa giữa các tảng tròn. |
| `kiem_trach.canh.da_dung_vat_cheo` | Đá dựng vạt chéo | da_tang | 1x2 | 2 | co | vua | co | 1 | Phiến đá dựng bị vạt chéo đỉnh như mũi kiếm, tro đọng trên gờ: điểm cao giữa bãi đá thấp. |
| `kiem_trach.canh.vach_da_xam` | Vách đá xám | vach | 2x2 | 3 | co | hiem | can_da | 2 | Vách đá dựng đứng xám thép, chân vách chồng đá vụn và kiếm gãy: chỉ ở chỗ đá liền khối, cao hơn mọi đá khác. |
| `kiem_trach.canh.kiem_cam_le_loi` | Kiếm cắm lẻ loi | khac | 1x1 | 2 | khong | vua | co, dat | 1 | Một thanh kiếm dài cắm thẳng, chuôi quấn vải mục, lưỡi sáng yếu: thấp ngang vai nên đi xuyên qua được, dấu hiệu nhận ra vùng ngay từ xa. |
| `kiem_trach.canh.bia_kiem_vo` | Bia kiếm vỡ | bia | 1x1 | 2 | khong | hiem | can_da | 2 | Tấm bia đá hình lưỡi kiếm, vỡ làm đôi, mặt mòn không còn nét: chỗ ghi nhớ một cuộc chiến mà không ai còn đọc được. |
| `kiem_trach.canh.tuong_ai_sup` | Tường ải sụp | tan_tich | 2x1 | 2 | khong | hiem | can_da | 3 | Đoạn tường đá xám sập một nửa, tro phủ mặt cắt: dấu của ải cũ trước khi có Tiểu Phong Quan, thấp nên đi xuyên qua được. |
| `kiem_trach.canh.cong_ai_kiem_gay` | Cổng ải kiếm gãy | cong | 2x1 | 2 | khong | day | gan_cong | 1 | Hai trụ đá xám đỡ thanh ngang, hai thanh kiếm gãy dựng chéo trước cổng: đánh dấu lối ra, vòng quanh MỖI cổng quan ải. |
| `kiem_trach.canh.lan_canh_ai` | Lán canh ải | dinh_lau | 2x1 | 2 | khong | vua | bo_duong | 2 | Lán gỗ mái da xám, trong thắp đèn, giáo dựng sát vách: chỗ nghỉ của lính giữ Tiểu Phong Quan, dựng rải rác ven đường. |
| `kiem_trach.canh.den_da_tieu_phong` | Đèn đá Tiểu Phong | den_da | 1x1 | 2 | khong | day | bo_duong | 2 | Cột đá thấp đỡ đèn ánh vàng nhạt: điểm sáng ấm duy nhất giữa tông xám thép, dẫn đường về ải trong mưa tro. |
| `kiem_trach.canh.tuong_khoi_binh_cut` | Tượng khôi binh cụt | tuong | 1x1 | 2 | khong | hiem | can_da | 3 | Tượng đá lính giáp nặng cụt một tay, mặt mòn trơn, tay còn lại chống thanh kiếm gỉ: lính canh của chiến trường cũ, đứng cạnh bãi đá. |
| `kiem_trach.canh.cau_go_muc` | Cầu gỗ mục | cau | 2x1 | 1 | khong | hiem | ven_nuoc | 3 | Dải ván mục bắc qua chỗ nước nông, mép phủ tro: dấu hiệu vùng này từng có người đi lại, nay chỉ còn lối cho kẻ liều. |

## Lớp xa và hiệu ứng
| id | Tên | Loại | Hạt | Ưu tiên | Ghi chú |
|---|---|---|---|---|---|
| `kiem_trach.xa.cot_kiem_khong_lo_xa` | Cột kiếm khổng lồ xa | xa | - | 2 | Bóng những thanh kiếm cao như núi cắm nghiêng ở chân trời, nền trời xám thép: nhắc chiến trường rộng hơn mọi thứ người chơi thấy. |
| `kiem_trach.xa.vet_nut_chan_troi` | Vết nứt chân trời | xa | - | 3 | Vệt sáng trắng mảnh rạch ngang chân trời phía bắc: gợi cửa trời đã bị phong ở bản đồ kế tiếp, chỉ bậc Cao mới thấy rõ. |
| `kiem_trach.fx.mua_tro` | Mưa tro | hieu_ung | ashrain | 1 | Hạt tro xám rơi chéo đều đặn như mưa bụi: đúng thời tiết hiện có của Kiếm Trạch, dấu riêng nhận ra ngay của vùng. |
| `kiem_trach.fx.suong_xam_thep` | Sương xám thép sát đất | hieu_ung | mist | 1 | Lớp sương mỏng xám thép bò sát nền, dày hơn quanh hồ: nét nhận diện thứ hai, làm chân kiếm như chìm trong khói. |
| `kiem_trach.fx.bui_gi_cuon_gio` | Bụi gỉ cuốn gió | hieu_ung | dust | 2 | Hạt bụi gỉ nâu xám cuộn thành dải theo gió ngang: từ bậc Vừa, nhắc những thanh kiếm đang mục dần. |
| `kiem_trach.fx.hon_kiem_lo_lung` | Hồn kiếm lơ lửng | hieu_ung | spirit | 3 | Vài đốm sáng xanh thép trôi chậm quanh linh mộc: bậc Cao, chỉ ngoài ải, báo chỗ kiếm khí còn sót chưa tan. |

## Cụm
| id | Tên | Gồm | Ở đâu | Cỡ cụm | Ghi chú |
|---|---|---|---|---|---|
| `kiem_trach.cum.rung_kiem_cam` | Rừng kiếm cắm | kiem_trach.cay.bui_kiem_cam_nghieng; kiem_trach.cay.tung_tro_thep; kiem_trach.canh.kiem_cam_le_loi; kiem_trach.tham.manh_kiem_vun | rai_rac | 6-14 | Bụi kiếm cắm nghiêng đứng giữa tùng tro, kiếm lẻ loi và mảnh kiếm vụn rải đất: khung cảnh chính của Kiếm Trạch, lạnh và ngột nhất vùng. |
| `kiem_trach.cum.bai_da_chem_doi` | Bãi đá chẻ | kiem_trach.canh.da_tang_chem_doi; kiem_trach.canh.da_nut_vet_kiem; kiem_trach.tham.reu_gi_bam_da; kiem_trach.tham.nam_tro_xam | rai_rac | 3-6 | Vài tảng đá bị chém đôi, quanh chân là rêu gỉ và nấm tro: nối cụm đá với thảm cỏ khô, rải ngoài ải. |
| `kiem_trach.cum.ho_xam_lieu_tro` | Hồ xám và liễu tro | kiem_trach.cay.lieu_tro_ben_ho; kiem_trach.tham.say_thep_bo_ho; kiem_trach.canh.cau_go_muc; kiem_trach.cay.truc_than_gi | ven_nuoc | 5-10 | Liễu tro, sậy thép, cầu gỗ mục và bụi trúc gỉ chụm bên hồ đục: chỗ lặng nhất vùng, để người chơi dừng chân giữa bãi kiếm. |
| `kiem_trach.cum.bia_kiem_co_thu` | Bia kiếm và cổ thụ | kiem_trach.canh.bia_kiem_vo; kiem_trach.canh.tuong_khoi_binh_cut; kiem_trach.cay.co_thu_xuyen_kiem; kiem_trach.cay.cay_chay_xam_tro | bo_ven | 4-8 | Bia kiếm vỡ cạnh tượng khôi binh cụt, cổ thụ xuyên kiếm và cây cháy xám tro: khung cảnh kể chuyện Đoạn Thiên, dễ làm mốc đường. |
| `kiem_trach.cum.cong_ai_kiem` | Cổng ải kiếm gãy | kiem_trach.canh.cong_ai_kiem_gay; kiem_trach.cay.tung_tro_thep; kiem_trach.tham.hoa_trang_bai_kiem | gan_cong | 4-8 | Cổng ải giữa hai tùng tro và hoa trắng bãi kiếm: nhận ra lối sang bản đồ khác ngay từ xa dù mưa tro làm mờ trời. |
| `kiem_trach.cum.quanh_tieu_phong_quan` | Quanh Tiểu Phong Quan | kiem_trach.canh.lan_canh_ai; kiem_trach.canh.den_da_tieu_phong; kiem_trach.cay.cay_non_song_sot; kiem_trach.tham.mang_dat_chay_xam | quanh_tran | 4-8 | Lán canh, đèn đá, cây non sống sót và mảng đất cháy bao quanh ải: chỗ duy nhất có ánh vàng ấm, báo hiệu nơi an toàn. |
| `kiem_trach.cum.mai_tro_hon_kiem` | Mai tro và hồn kiếm | kiem_trach.cay.mai_tro_le_loi; kiem_trach.cay.linh_moc_kiem_khi; kiem_trach.tham.linh_thao_anh_thep; kiem_trach.canh.tuong_ai_sup | bo_ven | 5-10 | Mai tro nở cạnh linh mộc, linh thảo ánh thép và đoạn tường ải sập: nơi sâu và lạ nhất vùng, trắng bạc lẫn xanh thép. |
| `kiem_trach.cum.bai_hoa_tro` | Bãi hoa trên tro | kiem_trach.tham.cuc_chuong_tro; kiem_trach.tham.co_bong_thep; kiem_trach.tham.hoa_trang_bai_kiem | rai_rac | 6-10 | Cúc trắng, chuông lam và hoa trắng chụm ở bãi trống: mảng màu dịu giữa chiến trường xám. |
| `kiem_trach.cum.vat_co_tro` | Vạt cỏ tro | kiem_trach.tham.co_kho_phu_tro; kiem_trach.tham.co_bong_thep; kiem_trach.tham.bui_tro_thep_sam | rai_rac | 5-10 | Cỏ khô phủ tro xen bụi tro thép và cỏ bông: cao thấp rõ, nền tro không phẳng lì. |

## Cảm hứng
Mô-típ chung của thể loại tu tiên: chiến trường cổ nơi hàng vạn thanh kiếm cắm xuống đất thành rừng, đất xám thép phủ tro, mưa tro không dứt, bia vỡ và tượng lính cụt tay mòn mặt, hồ nước đục như thép nguội, ải biên giới lẻ loi giữ ánh đèn cuối. Đây là chặng của người đã vượt sa mạc tàn tích Hạt tộc: cảnh phải xám, lạnh, trống và nặng nề như nghĩa địa của một cuộc chiến lớn, nhưng vẫn có chỗ dừng (bờ hồ, ánh đèn ải) để người chơi thở.
