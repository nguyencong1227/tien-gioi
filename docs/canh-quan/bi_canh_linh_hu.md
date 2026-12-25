# Cảnh quan: Linh Hư Bí Cảnh (`bi_canh_linh_hu`)

> Không khí: một cõi riêng nằm ngoài thế gian, nền cỏ lam ngọc ẩm sáng, sương lam nhạt trôi sát đất và linh khí lơ lửng như đốm sáng nhỏ. Giữa cõi là hồ ngọc rộng, quanh hồ trúc ngọc và linh mộc mọc đứng như rừng thủy tinh; phía nam là sân đá Cổng Vào còn yên, phía bắc hang tối nơi Linh Hư Yêu Vương nằm, càng lên bắc đá nứt càng nhiều và ánh lam càng sẫm.

## Bảng màu
| Vai | Màu | Dùng cho |
|---|---|---|
| Cỏ lam ngọc | #4f9c8a | cỏ nền chính, mặt sáng của bụi cỏ, lá trúc ngọc |
| Cỏ lam sẫm | #3e8676 | cỏ tối, gốc cây, vùng râm dưới tán |
| Sen ngọc lam | #8ff0ff | hoa sen ngọc, tinh thể sáng, nhụy hoa |
| Hoa tím nhạt | #c8b6ff | hoa tím nhạt, đốm linh khí, bông dương xỉ |
| Đá lam xám | #8fb4b8 | đá tảng, mặt sáng của vách, thân trụ khắc |
| Đá lam sẫm | #6f9498 | mặt khuất của đá, chân trụ, khe nứt |
| Nấm ngọc lục | #7fe3c6 | nấm phát sáng, rêu sáng bám đá |
| Nấm lam trời | #62c4e8 | nấm tối hơn, ánh phản chiếu trên nước, lõi tinh thể |
| Bụi lục ngọc | #3d8f7a | bụi, dây leo, thân liễu bên hồ |
| Bụi lục ngọc sẫm | #2f7565 | mặt sau lá, bóng dưới tán dày |
| Ánh lam ngọc | #7fe3d4 | ánh lam ngọc phủ lên cảnh |
| Sương lam nhạt | #a8f0e6 | sương sát đất, quầng linh khí quanh cây và đá |
| Mặt nước ngọc | #bffcf2 | ánh nước hồ ngọc, gợn sáng quanh cầu đá |
| Viền tối | #061a22 | bóng viền màn hình, khe vách, bóng trong hang |

## Cây
| id | Tên | Dáng | Chân | Cao | Chặn | Biến thể | Mật độ | Mọc ở | Ưu tiên | Ghi chú |
|---|---|---|---|---|---|---|---|---|---|---|
| `bi_canh_linh_hu.cay.ngoc_truc_linh_hu` | Ngọc trúc Linh Hư | truc | 1x1 | 2 | co | 3: lam ngọc, lục ngọc, trắng ngọc | day | co | 1 | Bụi ba bốn thân trúc đốt trong như ngọc, đốt sáng trắng, lá mảnh chỉ mọc nửa trên: cây nền của cõi, thấp hai ô và hở gốc để thấy vùng báo đòn. |
| `bi_canh_linh_hu.cay.linh_moc_luu_ly` | Linh mộc lưu ly | linh_moc | 1x1 | 3 | co | 2: lam lưu ly, lục lưu ly | hiem | co | 1 | Thân xanh đen bóng, tán lấm tấm điểm sáng lam như lưu ly vỡ vụn: nhìn rõ từ xa ở cỡ 40 px, báo nơi linh khí đọng dày. |
| `bi_canh_linh_hu.cay.co_thu_ngoc_hoa` | Cổ thụ ngọc hóa | co_thu | 2x2 | 4 | co | 2: lam ngọc, trắng ngọc | hiem | co | 1 | Cổ thụ bị linh khí hóa thành ngọc, thân trong như thủy tinh thấy cả vân gỗ bên trong, rễ nổi lên như dây đá: cột mốc lớn nhất của cõi, dừng mắt từ xa. |
| `bi_canh_linh_hu.cay.lieu_ben_ho_ngoc` | Liễu bên hồ ngọc | lieu | 1x1 | 3 | co | 2: lục nhạt, lam nhạt | day | ven_nuoc | 2 | Cành liễu rủ ánh lục lam, đầu cành chạm mặt hồ làm gợn sáng: chỉ mọc sát mép hồ ngọc, tạo dải xanh viền quanh nước. |
| `bi_canh_linh_hu.cay.goc_kho_ket_tinh` | Gốc khô kết tinh | kho | 1x1 | 2 | co | 2: lam xám, trắng lam | hiem | can_da | 3 | Thân cụt khô phủ lớp tinh thể lam trắng mọc như gai nhọn: chỉ ở chân đá sâu trong cõi, báo vùng linh khí đã cạn và hóa cứng. |

## Thảm thực vật
| id | Tên | Loại | Biến thể | Mật độ | Mọc ở | Ưu tiên | Ghi chú |
|---|---|---|---|---|---|---|---|
| `bi_canh_linh_hu.tham.co_ngoc_lam_uot` | Cỏ ngọc lam ướt | co | 3: lam ngọc, lục nhạt, lam sẫm | day | co | 1 | Chùm cỏ mềm ánh lam ngọc, ngọn đọng sương như hạt ngọc nhỏ: nền chính của cõi, sáng và ẩm hơn cỏ xanh thường. |
| `bi_canh_linh_hu.tham.hoa_tim_linh_khi` | Hoa tím linh khí | hoa | 2: tím nhạt, lam nhạt | vua | co, co_cao | 1 | Đốm hoa nhỏ tím nhạt nhô lên giữa cỏ lam, nhụy phát sáng nhẹ: điểm màu ấm duy nhất nhìn rõ ở cỡ 40 px. |
| `bi_canh_linh_hu.tham.nam_ngoc_phat_sang` | Nấm ngọc phát sáng | nam | 3: lục ngọc, lam trời, trắng lam | vua | co_cao, can_da | 1 | Cụm nấm mũ tròn trong như ngọc, phát sáng nhạt về đêm: thứ sáng nhất dưới tán cây, chỉ mọc chỗ cỏ cao hoặc chân đá. |
| `bi_canh_linh_hu.tham.bui_day_leo_ngoc` | Bụi dây leo ngọc | bui | 2: lục ngọc, lục sẫm | vua | co | 1 | Bụi thấp quấn dây leo mảnh thân ánh lục lam, chỉ cao tới gối nên không che người đi: tối hơn cỏ quanh nó. |
| `bi_canh_linh_hu.tham.sen_ngoc_ven_ho` | Sen ngọc ven hồ | sen | 2: lam ngọc, tím nhạt | vua | ven_nuoc | 2 | Lá sen tròn lớn nửa trong, vài bông lam ngọc hé nở sát bờ: nối bờ cỏ với mặt hồ cho khỏi trơ. |
| `bi_canh_linh_hu.tham.duong_xi_suong_lam` | Dương xỉ sương lam | duong_xi | 2: lục nhạt, lam nhạt | vua | co, co_cao | 2 | Tàu dương xỉ rộng phủ sương lam nhạt, ngọn cuộn như tay trẻ: lấp chỗ trống dưới gốc trúc, xanh lam hơn dương xỉ thường. |
| `bi_canh_linh_hu.tham.reu_phat_sang_bam_da` | Rêu phát sáng bám đá | reu | 2: lục ngọc, lam nhạt | vua | can_da | 2 | Mảng rêu mỏng ánh lục lam bám chân đá và thân trụ: nối đá với thảm cỏ, sáng nhẹ trong chỗ khuất. |
| `bi_canh_linh_hu.tham.linh_thao_lam_ngoc` | Linh thảo lam ngọc | linh_thao | 2: lam ngọc, trắng bạc | hiem | can_da | 3 | Bụi thảo lá mỏng, gân lá phát sáng lam ngọc: loại linh thảo hay mọc quanh chân đá, hiếm và chỉ ngoài Cổng Vào. |
| `bi_canh_linh_hu.tham.cuc_chuong_linh_hu` | Cúc chuông Linh Hư | hoa | 4: cúc tím nhạt, cúc trắng ngọc, chuông lam, chuông tím | vua | co | 2 | Cúc nhỏ và cành hoa chuông mọc ở bãi trống: mảng màu dịu giữa cỏ ngọc. |
| `bi_canh_linh_hu.tham.co_bong_ngoc` | Cỏ bông hoa li ti | co | 3: cỏ bông trắng ngọc, hoa lam, hoa tím | hiem | co | 2 | Khóm cỏ trổ bông xen hoa li ti sát đất: lấp chỗ thưa giữa các đám cúc. |

## Cảnh
| id | Tên | Loại | Chân | Cao | Chặn | Mật độ | Mọc ở | Ưu tiên | Ghi chú |
|---|---|---|---|---|---|---|---|---|---|
| `bi_canh_linh_hu.canh.da_lam_nhan_ngoc` | Đá lam nhẵn vân ngọc | da_tang | 1x1 | 1 | co | day | co | 1 | Tảng đá thấp lam xám, mặt nhẵn như bị nước mài, vân ngọc sáng chạy ngang: loại đá nền của cõi, lạnh và sạch hơn đá xám ở các vùng khác. |
| `bi_canh_linh_hu.canh.da_lam_reu_phu` | Đá lam rêu phủ | da_tang | 1x1 | 1 | co | vua | co | 1 | Tảng đá lam sẫm phủ một lớp rêu phát sáng lục nhạt ở đỉnh: khác đá lam nhẵn vân ngọc ở lớp rêu sáng trên đầu. |
| `bi_canh_linh_hu.canh.cuoi_ngoc_trang` | Cuội ngọc trắng | da_tang | 1x1 | 1 | co | vua | co | 1 | Cụm cuội tròn nhỏ trắng ngọc xếp sát nhau, mặt bóng ánh lam: chữ ký thứ ba để đá không lặp quá hai tảng liền. |
| `bi_canh_linh_hu.canh.da_tang_ngoc_lam` | Đá tảng ngọc lam | da_tang | 2x2 | 2 | co | day | co | 1 | Khối đá lớn lam xám lẫn đường vân ngọc sáng, đỉnh phủ rêu phát sáng: điểm dừng mắt, tạo chỗ nấp cho người chơi giữa rừng trúc. |
| `bi_canh_linh_hu.canh.da_dai_linh_van` | Phiến đá linh văn | da_tang | 2x1 | 1 | co | hiem | co | 1 | Phiến lót cũ gãy đôi còn nửa vòng linh văn, hoặc hai tảng liền phủ rêu: xen thưa giữa các tảng đá. |
| `bi_canh_linh_hu.canh.da_dung_mang_ngoc` | Măng đá ngọc | da_tang | 1x2 | 2 | co | vua | co | 1 | Măng đá nhiều ngấn có vân sáng, hoặc chùm tinh thể ngọc: điểm cao giữa bãi đá thấp. |
| `bi_canh_linh_hu.canh.vach_ngoc_nut_hang` | Vách ngọc nứt hang | vach | 2x2 | 3 | co | hiem | can_da | 2 | Vách đá dựng đứng lam sẫm nứt thành nhiều mảng, mép loé sáng lam ngọc: dựng lên từ chỗ đá liền khối, cao hơn mọi đá khác. |
| `bi_canh_linh_hu.canh.tru_da_linh_van` | Trụ đá khắc linh văn | tan_tich | 1x1 | 2 | khong | vua | can_da | 1 | Cột đá vuông lam xám khắc linh văn sáng dọc thân, đầu trụ đội viên ngọc hoặc đã gãy phủ rêu: chữ ký của cõi, dấu trận pháp cổ, đứng cạnh bãi đá. |
| `bi_canh_linh_hu.canh.bia_da_cong_vao` | Bia đá Cổng Vào | bia | 1x1 | 2 | khong | day | trong_tran | 1 | Tấm bia đá hẹp khắc vài dòng chữ mờ ở sân đá phía nam, mặt bia ánh lam nhạt: báo đây là chỗ nghỉ chân an toàn cuối cùng trước khi vào sâu. |
| `bi_canh_linh_hu.canh.cong_da_ngoc_vao` | Cổng đá ngọc | cong | 2x1 | 2 | khong | day | trong_tran | 1 | Hai trụ khắc linh văn cao vượt tấm biển đá trơn, đầu trụ đội búp ngọc, đèn nhỏ treo giữa: đánh dấu sân đá Cổng Vào. |
| `bi_canh_linh_hu.canh.cau_da_ngoc_ho` | Cầu đá ngọc bắc hồ | cau | 2x1 | 1 | khong | hiem | ven_nuoc | 3 | Dải đá ngọc phẳng bắc qua chỗ nước nông, mép gợn sáng lam: dấu nơi này từng có người qua, mặt đá nứt và rêu bám. |
| `bi_canh_linh_hu.canh.den_da_luu_ly` | Đèn đá lưu ly | den_da | 1x1 | 2 | khong | day | bo_duong | 2 | Cột đá thấp đỡ ngọn đèn ánh lam lưu ly, không cháy mà sáng: điểm sáng dẫn đường dọc lối đất, dẫn người chơi lên hướng bắc. |

## Lớp xa và hiệu ứng
| id | Tên | Loại | Hạt | Ưu tiên | Ghi chú |
|---|---|---|---|---|---|
| `bi_canh_linh_hu.xa.nui_ngoc_troi_lo_lung` | Núi ngọc trôi lơ lửng | xa | - | 2 | Vài ngọn núi ngọc nhỏ lơ lửng ở chân trời, đáy nhọn, quầng sáng lam quanh viền: cho thấy đây là cõi riêng không đứng trên mặt đất. |
| `bi_canh_linh_hu.xa.quang_sang_hang_bac` | Quầng sáng hang phía bắc | xa | - | 3 | Một vệt sáng lam sẫm hắt lên chân trời phía bắc như hơi thở của hang tối: chỉ bậc Cao mới vẽ, dẫn mắt người chơi tới nơi trùm nằm. |
| `bi_canh_linh_hu.fx.linh_khi_lo_lung` | Linh khí lơ lửng | hieu_ung | spirit | 1 | Đốm sáng lam ngọc nhỏ trôi chậm lên cao rồi tan: đúng thời tiết hiện có của bí cảnh, dấu riêng nhận ra ngay của cõi. |
| `bi_canh_linh_hu.fx.suong_lam_sat_dat` | Sương lam sát đất | hieu_ung | mist | 1 | Lớp sương lam nhạt bò sát nền, dày hơn quanh hồ và hang: làm chân cây như chìm trong khói ngọc. |
| `bi_canh_linh_hu.fx.bui_ngoc_lap_lanh` | Bụi ngọc lấp lánh | hieu_ung | glow | 2 | Hạt sáng li ti trôi ngang trong gió nhẹ, lấp lánh khi lướt qua đá: từ bậc Vừa, thêm ánh tinh thể cho nền lam. |
| `bi_canh_linh_hu.fx.dom_dom_ngoc` | Đom đóm ngọc | hieu_ung | firefly | 3 | Vài đốm sáng lục lam chập chờn quanh bụi và mép hồ rồi tắt: bậc Cao, báo cõi còn sống dù không có người. |

## Cụm
| id | Tên | Gồm | Ở đâu | Cỡ cụm | Ghi chú |
|---|---|---|---|---|---|
| `bi_canh_linh_hu.cum.san_da_cong_vao` | Sân đá Cổng Vào | bi_canh_linh_hu.canh.bia_da_cong_vao; bi_canh_linh_hu.canh.cong_da_ngoc_vao; bi_canh_linh_hu.canh.tru_da_linh_van; bi_canh_linh_hu.tham.hoa_tim_linh_khi | quanh_tran | 4-8 | Bia đá, cổng đá ngọc, trụ khắc linh văn và hoa tím quanh sân đá phía nam: nhận ra chỗ an toàn cuối cùng ngay từ xa, dù sương dày. |
| `bi_canh_linh_hu.cum.ven_ho_ngoc` | Ven hồ ngọc | bi_canh_linh_hu.cay.lieu_ben_ho_ngoc; bi_canh_linh_hu.tham.sen_ngoc_ven_ho; bi_canh_linh_hu.canh.cau_da_ngoc_ho | ven_nuoc | 5-10 | Liễu rủ, sen ngọc và cầu đá bắc qua nước nông: chỗ lặng nhất cõi, để người chơi dừng chân thở giữa hai trận đánh. |
| `bi_canh_linh_hu.cum.rung_ngoc_truc` | Rừng ngọc trúc | bi_canh_linh_hu.cay.ngoc_truc_linh_hu; bi_canh_linh_hu.cay.linh_moc_luu_ly; bi_canh_linh_hu.tham.nam_ngoc_phat_sang; bi_canh_linh_hu.tham.duong_xi_suong_lam | rai_rac | 6-14 | Ngọc trúc chen linh mộc, dưới gốc nấm ngọc và dương xỉ sương lam: khung cảnh chính giữa cõi, sáng dịu như rừng thủy tinh. |
| `bi_canh_linh_hu.cum.chan_da_hoa_ngoc` | Chân đá hóa ngọc | bi_canh_linh_hu.canh.da_tang_ngoc_lam; bi_canh_linh_hu.cay.co_thu_ngoc_hoa; bi_canh_linh_hu.tham.reu_phat_sang_bam_da; bi_canh_linh_hu.tham.linh_thao_lam_ngoc | bo_ven | 5-10 | Đá tảng ngọc cạnh cổ thụ hóa ngọc, rêu phát sáng bám chân và linh thảo mọc quanh: chỗ người chơi nấp giữa trận. |
| `bi_canh_linh_hu.cum.quanh_hang_yeu_vuong` | Quanh hang Yêu Vương | bi_canh_linh_hu.canh.vach_ngoc_nut_hang; bi_canh_linh_hu.cay.goc_kho_ket_tinh; bi_canh_linh_hu.canh.tru_da_linh_van; bi_canh_linh_hu.tham.reu_phat_sang_bam_da | gan_hang | 5-10 | Vách ngọc nứt, gốc khô kết tinh, trụ khắc linh văn và rêu phát sáng xếp quanh cửa hang phía bắc: tối và nhiều đá hơn, báo nơi trùm nằm. |
| `bi_canh_linh_hu.cum.bai_hoa_ngoc` | Bãi hoa ngọc | bi_canh_linh_hu.tham.cuc_chuong_linh_hu; bi_canh_linh_hu.tham.co_bong_ngoc; bi_canh_linh_hu.tham.hoa_tim_linh_khi | rai_rac | 6-10 | Cúc, chuông và hoa linh khí chụm ở bãi trống giữa cõi. |

## Cảm hứng

Mô-típ chung của thể loại tu tiên: một bí cảnh là cõi riêng tách khỏi thế gian, nơi linh khí đọng lâu ngày hóa thành ngọc, cây cỏ và đá mang ánh lam trong suốt như thủy tinh. Đường đi từ sân đá an toàn phía nam lên hang trùm phía bắc, càng xa càng tối, nhiều đá nứt và ít cây xanh, báo hiệu sắp đến nơi nguy hiểm nhất. Đây là cảnh quan gốc của Tiên Giới, dùng lại màu lam ngọc có sẵn của kiểu bản đồ `bi_canh_linh_hu` nên hợp với thời tiết linh khí và nước ngọc của cõi.
