# Đo hình chiêu so với vùng trúng thật (QUYET_DINH_M3 mục 128)

Đo ngày 29/12/2026 trên `main` 584997526, trước khi sửa. Chạy lại (khoảng 30 giây):

```bash
npx tsx --tsconfig server/tsconfig.json client/scripts/do-tam-chieu.ts --md <tệp ra>
```

## Kết quả chính

- **Toạ độ quái là TÂM hình, không phải chân.** Client đặt tâm khung đúng ở toạ độ trong state. Thân thấy được vượt vòng tròn `radius` của máy chủ (trung vị / lớn nhất trong 110 loài): ngang 5 / 28 px, xuống 4 / 20 px, lên 1 / 22 px.
- **Đánh thường:** lưỡi không lố ngoài góc, nhưng đánh lên thì lố quá tầm 26 px (nâng 8 px + `headClear` 18 px). Trong những chỗ lưỡi chạm thân quái cỡ vừa, 35 % bị máy chủ xét trượt; nếu máy chủ xét theo hộp thân thì còn 16 %.
- **Kiếm khí:** lố quá tầm 33 px khi đánh lên: ảnh dài 48 px có tâm ở điểm bay nên mũi thò thêm 24 px, cộng với nâng 10 px.
- **Chiêu nón (54 chiêu):** lố trung vị 24 px quá tầm và 20 px ngoài góc. Hụt trung vị 32 %, xét theo thân còn 10 %.
- **Chiêu toả, tia, đạn, lao:** đổi máy chủ sang xét thân vẫn chưa đủ, vì hình rộng hơn hẳn bề ngang tia (hụt xét theo thân vẫn còn 18 đến 35 %).
- **Vùng đặt đất, bẫy:** phần lớn khớp. Đa số chỗ lố là chiều cao (sét, rồng giáng từ trời), không phải tầm.

## Cách đọc bảng

- **Lố:** phần hình đậm (độ đục từ một nửa) nằm ngoài vùng trúng, tính bằng px tới mép vùng khi bán kính quái bằng 0, ở hướng tệ nhất. Bỏ qua 24 điểm ảnh xa nhất. Hướng: P phải, T trên, L trái, X dưới.
- **Dựng cao:** hình của chiêu đặt đất vươn lên trên vùng, thường là chủ ý.
- **Hụt:** trong các vị trí quái mà hình chạm thân (từ 24 điểm ảnh trong hộp thân), bao nhiêu phần trăm máy chủ xét trượt.

## Giới hạn của phép đo

- Gộp mọi khung của tờ hình, kể cả khung vận và khung tan, nên con số là mức xấu nhất.
- Hộp thân là hình chữ nhật bao khung đứng yên, rộng hơn thân thật ở các góc.
- Chưa đo: hạt và quầng (`cast-fx`, `aura`), vệt vũ khí của gói nhân vật v2, đòn của quái và trùm lên người chơi, độ trễ vị trí giữa máy khách và máy chủ. Không đo chiêu quanh thân, sét lan và tượng vì hình của chúng không chỉ một vùng đánh.

## Bảng đầy đủ (lố nhiều nhất ở trên)

Ba cỡ quái: tho (bán kính 10, thân ngang -13..11, dọc -11..13); ho (bán kính 16, thân ngang -23..21, dọc -12..18); ngu_to_tan_tran (bán kính 38, thân ngang -64..66, dọc -52..48).

| Chiêu | Hình | Lố quá tầm (px, hướng tệ nhất) | Lố ngoài góc / bề ngang (px, hướng) | Dựng cao (px) | Hụt hiện nay, % (nhỏ / vừa / trùm) | Hụt nếu xét theo thân, % |
| --- | --- | --- | --- | --- | --- | --- |
| Tử Trúc Phi Diệp (`tu_truc_phi_diep`) | fan | 37 (LP) | 93 (XT) | 0 | 45 / 37 / 37 | 37 / 30 / 20 |
| Lôi Đình Nhất Miết (`loi_dinh_nhat_miet`) | line | 77 (LP) | 85 (LP) | 0 | 66 / 61 / 59 | 61 / 55 / 33 |
| Âm Lôi Chấn Hồn (`chan_hon_loi_phap`) | fan | 67 (LT) | 50 (XP) | 0 | 32 / 25 / 29 | 23 / 18 / 11 |
| Cương Phong Liệt Không (`cuu_thien_cuong_phong`) | fan | 67 (L) | 47 (LT) | 0 | 54 / 42 / 33 | 45 / 32 / 10 |
| Âm Phong Quyển Hồn (`am_phong_quyen_hon`) | fan | 63 (LT) | 39 (LP) | 0 | 52 / 41 / 35 | 43 / 32 / 14 |
| Phiêu Phong Bộ (`phieu_phong_bo`) | dash | 44 (LP) | 57 (LP) | 0 | 45 / 40 / 44 | 40 / 35 / 19 |
| Phân Nhạc Trảm (`phan_nhac_tram`) | cone | 55 (L) | 14 (XP) | 0 | 19 / 21 / 42 | 11 / 10 / 7 |
| Tịch Dạ Phân Ảnh (`tich_da_phan_anh`) | fan | 54 (LT) | 51 (LT) | 0 | 50 / 39 / 27 | 43 / 29 / 5 |
| Chúc Ảnh Dao Hồng (`chu_canh_dao_hong`) | cone | 51 (L) | 37 (P) | 0 | 41 / 43 / 59 | 25 / 22 / 12 |
| Thanh Minh Phong Vũ (`thanh_minh_phong_kinh`) | fan | 50 (LP) | 39 (LP) | 0 | 43 / 35 / 33 | 33 / 24 / 9 |
| Âm Hỏa Thiêu Cốt (`am_hoa_thieu_cot`) | zone | 49 (XT) | 0 | 33 | 32 / 32 / 42 | 28 / 26 / 20 |
| Minh Vũ Lạc Hồn (`minh_vu_lac_hon`) | fan | 32 (L) | 46 (XP) | 0 | 30 / 22 / 27 | 20 / 13 / 7 |
| Huyền Hồn Trú Mộ (`huyen_hon_tru_mo`) | cone | 22 (L) | 45 (XP) | 0 | 34 / 38 / 56 | 21 / 20 / 14 |
| Trọng Nhạc Trảm (`trong_nhac_tram`) | cone | 33 (LP) | 45 (XP) | 0 | 35 / 39 / 57 | 20 / 18 / 12 |
| Bạch Cốt Hồng Nhan (`bach_cot_hong_nhan`) | cone | 44 (L) | 38 (XP) | 0 | 39 / 43 / 59 | 23 / 22 / 13 |
| Nộ Đào Bài Không (`no_dao_bai_khong`) | cone | 44 (L) | 34 (XP) | 0 | 34 / 38 / 59 | 17 / 16 / 10 |
| Thực Phách Âm Trảo (`thuc_phat_am_trao`) | cone | 18 (L) | 43 (XP) | 0 | 33 / 38 / 54 | 18 / 17 / 11 |
| Chướng Vụ Phong Lâm (`chuong_vu_phong_lam`) | cone | 41 (L) | 32 (XP) | 0 | 24 / 28 / 46 | 11 / 10 / 7 |
| Khô Vinh Nhất Niệm (`kho_vinh_nhat_niem`) | line | 24 (L) | 41 (LT) | 0 | 41 / 42 / 47 | 33 / 27 / 14 |
| Âm Thi Độc Chưởng (`thi_doc_am_chuong`) | cone | 39 (L) | 29 (XP) | 0 | 29 / 35 / 55 | 13 / 13 / 8 |
| Cổ Nhập Huyết Mạch (`huyet_co_bi_kinh`) | line | 33 (LT) | 39 (LP) | 0 | 41 / 39 / 47 | 31 / 26 / 14 |
| Vạn Kiếm Quy Tông (`van_kiem_quy_tong`) | fan | 38 (L) | 29 (L) | 0 | 33 / 21 / 24 | 23 / 13 / 5 |
| Khai Thiên Nhất Quyền (`khai_thien_quyen`) | cone | 37 (LT) | 30 (XP) | 0 | 36 / 42 / 61 | 19 / 17 / 12 |
| Hàn Giao Tiễn (`giao_can_cung`) | bolt | 12 (L) | 36 (P) | 0 | 52 / 49 / 54 | 42 / 37 / 20 |
| Hủ Thủy Kình (`hu_thuy_chuong`) | cone | 34 (L) | 23 (XP) | 0 | 29 / 34 / 53 | 13 / 12 / 7 |
| Huyết Ảnh Xuyên Tâm (`huyet_anh_xuyen_tam`) | line | 33 (LT) | 29 (LT) | 0 | 37 / 39 / 47 | 29 / 23 / 13 |
| Hàn Quang Tiễn (`han_quang_tien`) | line | 32 (LT) | 33 (LT) | 0 | 40 / 35 / 48 | 28 / 23 / 13 |
| Băng Phách Xuyên Tâm (`bang_phach_than_cham`) | bolt | 9 (L) | 33 (P) | 0 | 55 / 51 / 54 | 45 / 40 / 22 |
| Lạc Tuyết Phân Phi (`lac_tuyet_phan_phi`) | fan | 33 (L) | 30 (L) | 0 | 32 / 20 / 21 | 21 / 10 / 3 |
| Kiếm khí (ảnh 48x16) (`sword`) | line | 33 (L) | 33 (X) | 0 | 22 / 25 / 41 | 16 / 13 / 10 |
| Khô Hồn Ấn Thân (`kho_hon_an_than`) | cone | 33 (L) | 16 (XT) | 0 | 24 / 29 / 51 | 9 / 9 / 5 |
| Băng Hoa Loạn (`bang_hoa_loan`) | fan | 33 (LT) | 31 (LT) | 0 | 32 / 22 / 24 | 21 / 12 / 5 |
| Tâm Kiếm Vô Hình (`tam_kiem_vo_hinh`) | line | 19 (L) | 32 (LT) | 0 | 35 / 37 / 44 | 27 / 21 / 11 |
| Ưng Trảo (`ung_trao`) | cone | 24 (L) | 32 (XP) | 0 | 33 / 37 / 55 | 17 / 15 / 8 |
| Quỷ Hỏa Phệ Hồn (`quy_hoa_phe_hon`) | cone | 31 (L) | 24 (XP) | 0 | 34 / 39 / 59 | 16 / 14 / 8 |
| Thiên Lôi Cửu Giáng (`thien_loi_cuu_giang`) | bolt | 31 (L) | 26 (P) | 0 | 48 / 46 / 54 | 37 / 33 / 19 |
| Huyết Ti Phược Thân (`huyet_ti_phuoc_than`) | cone | 30 (L) | 25 (XP) | 0 | 30 / 36 / 58 | 14 / 13 / 9 |
| Huyết Trảo Phá Mạch (`huyet_trao_pha_mach`) | cone | 30 (L) | 21 (XT) | 0 | 35 / 41 / 60 | 17 / 15 / 9 |
| Liệt Hỏa Kiếm (`liet_hoa_kiem`) | cone | 16 (L) | 30 (XP) | 0 | 29 / 33 / 53 | 12 / 11 / 6 |
| Nhiếp Hồn Đoạt Phách (`niep_hon_doat_phat`) | cone | 30 (L) | 24 (XP) | 0 | 25 / 28 / 54 | 14 / 13 / 8 |
| Thanh Vân Kiếm Khí (`thanh_van_kiem_khi`) | line | 16 (L) | 29 (LT) | 0 | 40 / 40 / 46 | 32 / 25 / 13 |
| Đoạn Trường Chỉ (`doan_truong_chi_phap`) | line | 12 (L) | 29 (LT) | 0 | 33 / 35 / 43 | 26 / 19 / 9 |
| Tử Điện Xuyên Vân (`tu_dien_thoa`) | bolt | 8 (L) | 29 (P) | 0 | 48 / 45 / 51 | 37 / 32 / 17 |
| Hỏa Dược Nổ (`hoa_duoc_no`) | cone | 29 (L) | 28 (XT) | 0 | 40 / 45 / 62 | 21 / 19 / 11 |
| Xích Luyện Đoạn Hồn (`xich_luyen_doan_hon`) | cone | 18 (LT) | 28 (X) | 0 | 21 / 24 / 47 | 8 / 7 / 4 |
| Triền Xà Tỏa Hầu (`trien_xa_thu`) | cone | 28 (L) | 18 (X) | 0 | 25 / 30 / 50 | 10 / 9 / 5 |
| Hồi Phong Liên Chưởng (`hoi_phong_lien_chuong`) | cone | 28 (L) | 9 (XP) | 0 | 22 / 29 / 54 | 10 / 9 / 6 |
| Cửu Minh Truy Hồn (`cuu_minh_truy_hon`) | bolt | 24 (LP) | 27 (P) | 0 | 51 / 48 / 53 | 40 / 35 / 19 |
| Cửu Tiêu Thần Lôi (`cuu_tieu_than_loi`) | bolt | 27 (L) | 26 (P) | 0 | 45 / 44 / 52 | 33 / 30 / 17 |
| Huyết Ma Thôn Thiên (`huyet_ma_thon_thien`) | cone | 27 (LP) | 18 (XP) | 0 | 19 / 25 / 48 | 7 / 7 / 4 |
| Oán Hồn Xuy Phong (`van_hon_chu`) | cone | 20 (L) | 27 (XP) | 0 | 36 / 40 / 59 | 18 / 16 / 10 |
| Thanh Tùng Phi Châm (`thanh_tung_phi_cham`) | line | 8 (L) | 26 (LP) | 0 | 32 / 34 / 41 | 24 / 17 / 8 |
| Cầm Long Khấu (`cam_long_khau`) | cone | 26 (L) | 14 (XT) | 0 | 22 / 29 / 52 | 8 / 7 / 5 |
| Huyết Mang Phá Giáp (`huyet_mang_pha_giap`) | cone | 26 (L) | 20 (XT) | 0 | 26 / 32 / 54 | 10 / 10 / 7 |
| Đánh thường (`slash`) | cone | 26 (L) | 0 | 0 | 35 / 35 / 56 | 21 / 16 / 6 |
| Xích Viêm (`xich_viem`) | cone | 22 (L) | 26 (XP) | 0 | 28 / 32 / 52 | 13 / 12 / 6 |
| Lôi Hỏa Chưởng (`loi_hoa_pha_ta_chuong`) | cone | 25 (L) | 12 (XT) | 0 | 23 / 29 / 52 | 7 / 7 / 4 |
| Bôn Thạch Quyền (`bon_thach_quyen`) | cone | 25 (L) | 20 (XT) | 0 | 33 / 37 / 56 | 13 / 13 / 7 |
| Phượng Minh Cầu Hoàng (`phuong_minh_cau_hoang`) | cone | 25 (L) | 12 (X) | 0 | 13 / 17 / 37 | 5 / 5 / 3 |
| Hỏa Vân Kiếm (`hoa_van_kiem`) | cone | 25 (L) | 5 (X) | 0 | 20 / 24 / 47 | 10 / 9 / 4 |
| Minh Ảnh Phúc Chưởng (`minh_anh_phuc_chuong`) | cone | 25 (L) | 22 (XT) | 0 | 30 / 35 / 56 | 13 / 13 / 7 |
| Khô Mạch Đoạn Lưu (`kho_mach_dan_luu`) | cone | 24 (L) | 15 (XT) | 0 | 21 / 26 / 47 | 8 / 8 / 5 |
| Xích Phong Ấn Tỏa (`xich_phong_an_toa`) | cone | 24 (L) | 12 (XP) | 0 | 12 / 17 / 42 | 4 / 4 / 3 |
| Hàn Tỏa Câu Hồn (`cau_hon_toa`) | cone | 19 (L) | 24 (XP) | 0 | 27 / 33 / 52 | 11 / 10 / 7 |
| Vạn Kiếm Quy Phong (`van_kiem_quy_phong`) | fan | 5 (L) | 24 (LT) | 0 | 19 / 10 / 10 | 9 / 2 / 0 |
| Hóa Huyết Phệ Nguyên (`hoa_huyet_phe_nguyen`) | cone | 15 (L) | 24 (X) | 0 | 23 / 27 / 48 | 8 / 8 / 4 |
| Thực Hồn Nhất Chỉ (`thuc_hon_nhat_chi`) | cone | 23 (L) | 20 (XP) | 0 | 30 / 34 / 55 | 13 / 11 / 7 |
| Xích Tước Phù (`xich_tuoc_phu`) | cone | 23 (LT) | 13 (X) | 0 | 12 / 16 / 39 | 4 / 4 / 3 |
| Bạch Kim Trảo (`bach_kim_trao`) | cone | 23 (L) | 17 (XT) | 0 | 23 / 28 / 50 | 9 / 9 / 4 |
| Thiết Sa Chưởng (`thiet_sa_chuong`) | cone | 19 (L) | 22 (X) | 0 | 32 / 37 / 59 | 12 / 11 / 6 |
| Hắc Sa Chưởng (`hac_sa_doc_chuong`) | cone | 22 (L) | 11 (XT) | 0 | 21 / 27 / 50 | 6 / 6 / 3 |
| Phật Hỏa Hàng Ma (`phat_hoa_hang_ma`) | cone | 22 (L) | 21 (P) | 0 | 29 / 34 / 56 | 13 / 11 / 7 |
| Kim Thoa Xuyên Tâm (`kim_thoa_xuyen_tam`) | bolt | 3 (L) | 21 (T) | 0 | 33 / 33 / 45 | 23 / 19 / 9 |
| Tỏa Long Cầm Nã (`toa_long_cam_na`) | cone | 21 (L) | 19 (XT) | 0 | 33 / 39 / 57 | 12 / 11 / 6 |
| Liệt Diễm Chưởng (`liet_diem_chuong`) | cone | 11 (L) | 20 (XP) | 0 | 32 / 37 / 54 | 13 / 11 / 6 |
| Mạn Đà Hoa Vũ (`man_da_hoa_kinh`) | cone | 20 (L) | 19 (XP) | 0 | 22 / 26 / 45 | 7 / 7 / 3 |
| Thi Hống Chấn Hồn (`thi_hong_chan_hon`) | cone | 20 (LP) | 11 (XP) | 0 | 21 / 27 / 51 | 6 / 6 / 3 |
| Thiên La Lôi Cấm (`thien_la_loi_cam`) | ground | 20 (P) | 0 | 53 | 23 / 24 / 34 | 19 / 18 / 14 |
| Hàn Băng Nhất Chưởng (`han_bang_nhat_chuong`) | cone | 19 (L) | 17 (XP) | 0 | 29 / 34 / 55 | 10 / 10 / 6 |
| Hàn Phách Tỏa Âm (`han_phach_chu`) | cone | 19 (L) | 18 (XP) | 0 | 35 / 40 / 59 | 16 / 14 / 8 |
| Huyền Băng Chỉ (`huyen_bang_chi`) | line | 0 | 18 (LT) | 0 | 23 / 22 / 35 | 13 / 9 / 4 |
| Ma Trảo Phệ Huyết (`ma_trao_phe_huyet`) | cone | 18 (L) | 17 (XP) | 0 | 25 / 31 / 53 | 10 / 9 / 5 |
| Thực Giáp Phi Tán (`thuc_giap_phi_tan`) | cone | 16 (L) | 11 (XT) | 0 | 16 / 23 / 47 | 4 / 4 / 3 |
| Chưởng Tâm Lôi Bạo (`chuong_tam_loi_bao`) | cone | 16 (L) | 14 (XP) | 0 | 24 / 31 / 52 | 6 / 7 / 5 |
| Thu Thủy Kiếm Ảnh (`thu_thuy_kiem_anh`) | cone | 16 (L) | 12 (XT) | 0 | 19 / 24 / 48 | 6 / 6 / 3 |
| Mê Hồn Hương (`me_hon_huong_quyet`) | cone | 13 (L) | 15 (XP) | 0 | 26 / 31 / 50 | 7 / 7 / 3 |
| Sư Tử Hống (`su_tu_hong`) | cone | 7 (L) | 8 (X) | 0 | 12 / 17 / 37 | 2 / 2 / 1 |
| Thái Âm Hàn Vực (`thai_am_han_vuc`) | zone | 4 (XP) | 0 | 0 | 1 / 2 / 19 | 0 / 0 / 1 |
| Âm Binh Khóa Trận (`am_binh_khoa_tran`) | zone | 0 | 0 | 28 | 9 / 12 / 24 | 7 / 7 / 5 |
| Ám Nguyệt Phược Hồn (`am_nguyet_phuoc_hon`) | trap | 0 | 0 | 52 | 25 / 26 / 34 | 23 / 24 / 18 |
| Bão Cát Phong Tỏa (`bao_cat_phong_toa`) | zone | 0 | 0 | 55 | 31 / 32 / 37 | 28 / 27 / 19 |
| Cửu Cung Khốn Sát (`cuu_cung_khon_sat`) | ground | 0 | 0 | 5 | 1 / 2 / 22 | 0 / 0 / 0 |
| Cửu U Hàn Ma Vực (`cuu_u_han_ma_kinh`) | zone | 0 | 0 | 8 | 1 / 2 / 19 | 0 / 0 / 1 |
| Độc Đằng Phục (`doc_dang_phuc`) | trap | 0 | 0 | 0 | 0 / 0 / 25 | 0 / 0 / 0 |
| Độc Hoa Khai Nở (`doc_hoa_khai_no`) | zone | 0 | 0 | 16 | 4 / 6 / 22 | 1 / 1 / 1 |
| Hàn Sương Phong Mạch (`han_suong_toa`) | trap | 0 | 0 | 0 | 0 / 1 / 25 | 0 / 0 / 0 |
| Hào Quang Chiếu Thế (`hao_quang_chieu_the`) | zone | 0 | 0 | 52 | 16 / 16 / 28 | 13 / 13 / 11 |
| Huyết Lao Khốn Thiên (`huyet_lao_khon_thien`) | trap | 0 | 0 | 28 | 19 / 22 / 36 | 14 / 14 / 10 |
| Liệt Địa Nhất Quyền (`liet_dia_nhat_quyen`) | ground | 0 | 0 | 8 | 3 / 3 / 19 | 2 / 2 / 2 |
| Liệt Diễm Trận (`liet_diem_tran`) | zone | 0 | 0 | 1 | 0 / 2 / 27 | 0 / 0 / 0 |
| Lôi Âm (`loi_am_an`) | ground | 0 | 0 | 42 | 31 / 31 / 40 | 28 / 26 / 17 |
| Lôi Kiếp Giáng Thế (`loi_kiep_giang_the`) | ground | 0 | 0 | 87 | 35 / 35 / 39 | 32 / 31 / 23 |
| Minh Không Diệt Hồn (`minh_khong_miet_hon`) | ground | 0 | 0 | 48 | 12 / 16 / 30 | 10 / 13 / 11 |
| Phá Sơn Nhất Kích (`pha_son_nhat_kich`) | ground | 0 | 0 | 26 | 11 / 12 / 23 | 9 / 9 / 7 |
| Phần Thiên Liệt Diễm (`phan_thien_liet_diem`) | zone | 0 | 0 | 29 | 6 / 8 / 25 | 4 / 5 / 5 |
| Thái Sơn Áp Đỉnh (`thai_son_ap_dinh`) | ground | 0 | 0 | 74 | 36 / 36 / 41 | 32 / 31 / 22 |
| Vân Thạch Trận (`van_thach_tran`) | ground | 0 | 0 | 8 | 2 / 4 / 21 | 1 / 1 / 1 |
| Vọng Xuyên Hư Mộ (`vong_xuyen_hu_mo`) | zone | 0 | 0 | 12 | 2 / 3 / 14 | 1 / 1 / 0 |
