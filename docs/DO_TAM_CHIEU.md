# Đo hình chiêu so với vùng trúng thật (QUYET_DINH_M3 mục 128)

Đo ngày 29/12/2026, sau khi client vẽ từ gốc đòn chung `attackOrigin` (`shared/src/hit-shape.ts`). Chạy lại (khoảng 50 giây; `--anh` khoảng 2 giây):

```bash
npx tsx --tsconfig server/tsconfig.json client/scripts/do-tam-chieu.ts --md <tệp ra>
npx tsx --tsconfig server/tsconfig.json client/scripts/do-tam-chieu.ts --anh docs/screenshots/muc-128/vung-trung.png
```

## Trước và sau (quái cỡ vừa, trung vị theo dạng chiêu)

"Trước" = client `main` 584997526 và phép xét cũ của máy chủ. "Sau" = client mới và hàm chung. **Máy chủ chỉ dùng hàm chung sau lát L2, L3 của #3458**; tới lúc đó người chơi vẫn gặp mức hụt ở cột "cũ" của bảng đầy đủ.

| Đòn | Lố quá tầm, trước -> sau (px) | Hụt (cũ) -> hụt (hàm chung) |
| --- | --- | --- |
| Đánh thường | 26 -> 1 | 30 % -> 3 % (quái nhỏ 35 -> 1, trùm 46 -> 19) |
| Kiếm khí | 33 -> 0 | 12 % -> 3 % (trùm 26 -> 21) |
| Nón (54 chiêu) | 24 -> 0 | 26 % -> 7 % |
| Tia | 24 -> 0 | 29 % -> 17 % |
| Toả | 38 -> 0 | 22 % -> 19 % |
| Lao | 44 -> 0 | 38 % -> 38 % |
| Đạn bay | 12 -> 3 | 40 % -> 41 % |
| Đặt đất | 0 -> 0 | 10 % -> 10 % |

![Vùng trúng chồng lên hiệu ứng, tám hướng](screenshots/muc-128/vung-trung.png)

Cột từ trái: phải, xuống phải, xuống, xuống trái, trái, lên trái, lên, lên phải. Hàng từ trên: đánh thường với quái nhỏ, vừa, trùm; kiếm khí; một chiêu nón, tia, toả, đặt đất. Xanh lá là vùng trúng, vàng là hiệu ứng, đỏ là hiệu ứng nằm ngoài vùng trúng, xám là quái ở chỗ xa nhất còn trúng, chấm trắng là chân người đánh.

## Còn lệch

- **Chiêu toả:** hình phủ cả khoảng trống giữa các tia, máy chủ chỉ xét từng tia. Xét như một hình quạt liền thì hết lệch.
- **Tia, lao, đạn:** hình rộng hơn bề ngang máy chủ (lố bên trung vị 18, 42 và 21 px). Cần nới bề ngang xét trúng hoặc thu hình.
- **Trùm:** thân thấy được rộng hơn vòng tròn `radius` (Ngũ Tổ Tàn Trận ngang 66 px, `radius` 38) nên lưỡi chạm tay chân vẫn có thể trượt.
- **Vài chiêu nón và toả còn lố quá tầm 20 tới 49 px** (`cuu_thien_cuong_phong`, `am_phong_quyen_hon`, `chan_hon_loi_phap`, `phan_nhac_tram`, `no_dao_bai_khong`, `chu_canh_dao_hong`): sửa riêng từng tờ hình.

## Cách đọc bảng

- **Lố:** phần hình đậm (độ đục từ một nửa) nằm ngoài vùng trúng của hàm chung, tính bằng px tới mép vùng, ở hướng tệ nhất. Bỏ qua 24 điểm ảnh xa nhất. Hướng: P phải, T trái, L lên, X xuống; ghép lại là hướng chéo (LP lên phải, XT xuống trái).
- **Dựng cao:** hình của chiêu đặt đất vươn lên trên vùng (sét, rồng giáng từ trời), thường là chủ ý.
- **Hụt:** trong các vị trí quái mà hình đè lên thân (từ 24 điểm ảnh), bao nhiêu phần trăm bị xét trượt.

## Giới hạn của phép đo

- Gộp mọi khung của tờ hình, kể cả khung vận và khung tan, nên con số là mức xấu nhất.
- Đạn được giả định bay từ chỗ client đang vẽ; gốc thật của đạn chờ lát L3.
- Chưa đo: hạt và quầng, vệt vũ khí của gói nhân vật v2, đòn của quái và trùm lên người chơi, độ trễ vị trí giữa máy khách và máy chủ. Không đo chiêu quanh thân, sét lan và tượng vì hình của chúng không chỉ một vùng đánh.

## Bảng đầy đủ (lố nhiều nhất ở trên)

Ba cỡ quái: tho (bán kính 10, thân ngang -13..11, dọc -11..13); ho (bán kính 16, thân ngang -23..21, dọc -12..18); ngu_to_tan_tran (bán kính 38, thân ngang -64..66, dọc -52..48).

| Chiêu | Hình | Lố quá tầm (px, hướng tệ nhất) | Lố ngoài góc / bề ngang (px, hướng) | Dựng cao (px) | Hụt (cũ), % (nhỏ / vừa / trùm) | Hụt (hàm chung), % |
| --- | --- | --- | --- | --- | --- | --- |
| Tử Trúc Phi Diệp (`tu_truc_phi_diep`) | fan | 0 | 83 (XP) | 0 | 43 / 34 / 31 | 40 / 34 / 31 |
| Lôi Đình Nhất Miết (`loi_dinh_nhat_miet`) | line | 0 | 73 (P) | 0 | 64 / 59 / 53 | 61 / 57 / 49 |
| Âm Hỏa Thiêu Cốt (`am_hoa_thieu_cot`) | zone | 49 (XT) | 0 | 33 | 30 / 30 / 35 | 30 / 30 / 34 |
| Cương Phong Liệt Không (`cuu_thien_cuong_phong`) | fan | 49 (LT) | 48 (X) | 0 | 54 / 41 / 25 | 51 / 38 / 20 |
| Âm Phong Quyển Hồn (`am_phong_quyen_hon`) | fan | 48 (L) | 40 (XT) | 0 | 52 / 39 / 28 | 48 / 36 / 24 |
| Âm Lôi Chấn Hồn (`chan_hon_loi_phap`) | fan | 47 (LT) | 40 (XP) | 0 | 29 / 22 / 22 | 25 / 19 / 19 |
| Tịch Dạ Phân Ảnh (`tich_da_phan_anh`) | fan | 0 | 44 (P) | 0 | 49 / 38 / 20 | 47 / 35 / 15 |
| Phiêu Phong Bộ (`phieu_phong_bo`) | dash | 0 | 42 (P) | 0 | 44 / 38 / 37 | 45 / 38 / 34 |
| Minh Vũ Lạc Hồn (`minh_vu_lac_hon`) | fan | 0 | 36 (XP) | 0 | 28 / 18 / 19 | 26 / 16 / 16 |
| Thanh Minh Phong Vũ (`thanh_minh_phong_kinh`) | fan | 0 | 36 (LP) | 0 | 41 / 31 / 23 | 35 / 26 / 20 |
| Trọng Nhạc Trảm (`trong_nhac_tram`) | cone | 7 (XP) | 36 (LP) | 0 | 31 / 34 / 48 | 18 / 17 / 26 |
| Huyền Hồn Trú Mộ (`huyen_hon_tru_mo`) | cone | 0 | 35 (XP) | 0 | 29 / 33 / 48 | 21 / 21 / 26 |
| Thực Phách Âm Trảo (`thuc_phat_am_trao`) | cone | 0 | 35 (XT) | 0 | 30 / 33 / 46 | 17 / 18 / 23 |
| Nộ Đào Bài Không (`no_dao_bai_khong`) | cone | 25 (XT) | 35 (L) | 0 | 29 / 33 / 52 | 21 / 20 / 29 |
| Chúc Ảnh Dao Hồng (`chu_canh_dao_hong`) | cone | 24 (LT) | 32 (P) | 0 | 39 / 39 / 51 | 23 / 21 / 29 |
| Vạn Kiếm Quy Tông (`van_kiem_quy_tong`) | fan | 4 (LT) | 29 (P) | 0 | 32 / 19 / 15 | 28 / 16 / 14 |
| Phật Hỏa Hàng Ma (`phat_hoa_hang_ma`) | cone | 8 (X) | 28 (P) | 0 | 25 / 29 / 46 | 15 / 15 / 22 |
| Bạch Cốt Hồng Nhan (`bach_cot_hong_nhan`) | cone | 19 (LT) | 28 (XP) | 0 | 36 / 38 / 52 | 18 / 17 / 27 |
| Khai Thiên Nhất Quyền (`khai_thien_quyen`) | cone | 12 (LT) | 28 (LT) | 0 | 31 / 36 / 53 | 13 / 15 / 28 |
| Phân Nhạc Trảm (`phan_nhac_tram`) | cone | 28 (XT) | 25 (L) | 0 | 16 / 17 / 35 | 12 / 12 / 17 |
| Hàn Giao Tiễn (`giao_can_cung`) | bolt | 3 (LT) | 27 (L) | 0 | 47 / 44 / 44 | 46 / 44 / 41 |
| Lạc Tuyết Phân Phi (`lac_tuyet_phan_phi`) | fan | 0 | 27 (LP) | 0 | 30 / 16 / 13 | 26 / 14 / 10 |
| Băng Hoa Loạn (`bang_hoa_loan`) | fan | 0 | 27 (XP) | 0 | 29 / 18 / 16 | 23 / 14 / 14 |
| Chướng Vụ Phong Lâm (`chuong_vu_phong_lam`) | cone | 13 (X) | 27 (L) | 0 | 20 / 24 / 39 | 9 / 10 / 17 |
| Quỷ Hỏa Phệ Hồn (`quy_hoa_phe_hon`) | cone | 8 (X) | 27 (P) | 0 | 30 / 33 / 51 | 12 / 12 / 25 |
| Băng Phách Xuyên Tâm (`bang_phach_than_cham`) | bolt | 0 | 27 (L) | 0 | 51 / 46 / 46 | 51 / 46 / 43 |
| Ưng Trảo (`ung_trao`) | cone | 0 | 25 (LP) | 0 | 29 / 31 / 45 | 13 / 13 / 21 |
| Khô Vinh Nhất Niệm (`kho_vinh_nhat_niem`) | line | 0 | 24 (XP) | 0 | 35 / 35 / 37 | 24 / 26 / 32 |
| Cổ Nhập Huyết Mạch (`huyet_co_bi_kinh`) | line | 0 | 24 (P) | 0 | 36 / 31 / 36 | 23 / 22 / 31 |
| Kiếm khí (ảnh 48x16) (`sword`) | line | 0 | 24 (L) | 0 | 14 / 12 / 26 | 2 / 3 / 21 |
| Tử Điện Xuyên Vân (`tu_dien_thoa`) | bolt | 0 | 22 (L) | 0 | 42 / 39 / 41 | 42 / 39 / 38 |
| Cửu Minh Truy Hồn (`cuu_minh_truy_hon`) | bolt | 15 (X) | 21 (L) | 0 | 44 / 43 / 44 | 45 / 44 / 41 |
| Huyết Ảnh Xuyên Tâm (`huyet_anh_xuyen_tam`) | line | 0 | 21 (P) | 0 | 31 / 30 / 36 | 15 / 19 / 30 |
| Thiên Lôi Cửu Giáng (`thien_loi_cuu_giang`) | bolt | 21 (P) | 20 (L) | 0 | 43 / 40 / 44 | 43 / 41 / 41 |
| Âm Thi Độc Chưởng (`thi_doc_am_chuong`) | cone | 12 (XT) | 21 (L) | 0 | 25 / 29 / 46 | 11 / 11 / 23 |
| Liệt Hỏa Kiếm (`liet_hoa_kiem`) | cone | 0 | 20 (XP) | 0 | 25 / 28 / 45 | 9 / 9 / 20 |
| Vạn Kiếm Quy Phong (`van_kiem_quy_phong`) | fan | 0 | 20 (P) | 0 | 18 / 7 / 6 | 15 / 5 / 5 |
| Hủ Thủy Kình (`hu_thuy_chuong`) | cone | 7 (X) | 20 (P) | 0 | 26 / 28 / 45 | 9 / 9 / 19 |
| Kim Thoa Xuyên Tâm (`kim_thoa_xuyen_tam`) | bolt | 0 | 19 (L) | 0 | 29 / 27 / 34 | 21 / 24 / 30 |
| Thiết Sa Chưởng (`thiet_sa_chuong`) | cone | 2 (XT) | 19 (L) | 0 | 27 / 31 / 50 | 9 / 9 / 21 |
| Cửu Tiêu Thần Lôi (`cuu_tieu_than_loi`) | bolt | 17 (P) | 18 (L) | 0 | 39 / 38 / 42 | 38 / 37 / 39 |
| Hàn Quang Tiễn (`han_quang_tien`) | line | 0 | 18 (P) | 0 | 34 / 27 / 37 | 21 / 17 / 31 |
| Hỏa Dược Nổ (`hoa_duoc_no`) | cone | 1 (P) | 18 (XP) | 0 | 36 / 38 / 53 | 14 / 14 / 27 |
| Oán Hồn Xuy Phong (`van_hon_chu`) | cone | 0 | 18 (XP) | 0 | 32 / 35 / 51 | 16 / 16 / 24 |
| Hóa Huyết Phệ Nguyên (`hoa_huyet_phe_nguyen`) | cone | 0 | 18 (P) | 0 | 19 / 22 / 39 | 6 / 7 / 17 |
| Xích Luyện Đoạn Hồn (`xich_luyen_doan_hon`) | cone | 0 | 18 (P) | 0 | 18 / 20 / 38 | 5 / 5 / 16 |
| Thiên La Lôi Cấm (`thien_la_loi_cam`) | ground | 17 (P) | 0 | 43 | 17 / 17 / 27 | 17 / 17 / 26 |
| Huyết Ti Phược Thân (`huyet_ti_phuoc_than`) | cone | 6 (LT) | 17 (XP) | 0 | 25 / 30 / 48 | 7 / 7 / 23 |
| Xích Viêm (`xich_viem`) | cone | 0 | 17 (XP) | 0 | 24 / 26 / 42 | 11 / 9 / 17 |
| Nhiếp Hồn Đoạt Phách (`niep_hon_doat_phat`) | cone | 3 (P) | 16 (LT) | 0 | 21 / 22 / 43 | 5 / 6 / 18 |
| Tâm Kiếm Vô Hình (`tam_kiem_vo_hinh`) | line | 0 | 16 (P) | 0 | 30 / 29 / 34 | 14 / 17 / 28 |
| Hàn Tỏa Câu Hồn (`cau_hon_toa`) | cone | 0 | 14 (XP) | 0 | 22 / 26 / 43 | 6 / 7 / 18 |
| Thanh Vân Kiếm Khí (`thanh_van_kiem_khi`) | line | 0 | 14 (P) | 0 | 35 / 33 / 35 | 25 / 27 / 30 |
| Đoạn Trường Chỉ (`doan_truong_chi_phap`) | line | 0 | 12 (P) | 0 | 28 / 28 / 32 | 11 / 17 / 26 |
| Huyết Trảo Phá Mạch (`huyet_trao_pha_mach`) | cone | 5 (P) | 12 (LT) | 0 | 31 / 34 / 51 | 8 / 9 / 25 |
| Minh Ảnh Phúc Chưởng (`minh_anh_phuc_chuong`) | cone | 0 | 12 (XP) | 0 | 26 / 29 / 47 | 7 / 7 / 20 |
| Liệt Diễm Chưởng (`liet_diem_chuong`) | cone | 0 | 11 (XP) | 0 | 28 / 31 / 46 | 10 / 10 / 19 |
| Thực Hồn Nhất Chỉ (`thuc_hon_nhat_chi`) | cone | 0 | 11 (XP) | 0 | 25 / 29 / 46 | 7 / 7 / 20 |
| Bôn Thạch Quyền (`bon_thach_quyen`) | cone | 0 | 10 (T) | 0 | 28 / 31 / 46 | 6 / 7 / 19 |
| Huyết Mang Phá Giáp (`huyet_mang_pha_giap`) | cone | 1 (XP) | 10 (T) | 0 | 21 / 25 / 44 | 3 / 5 / 18 |
| Triền Xà Tỏa Hầu (`trien_xa_thu`) | cone | 3 (LT) | 10 (X) | 0 | 20 / 23 / 41 | 3 / 3 / 16 |
| Thanh Tùng Phi Châm (`thanh_tung_phi_cham`) | line | 0 | 9 (XP) | 0 | 26 / 26 / 31 | 8 / 13 / 25 |
| Hàn Phách Tỏa Âm (`han_phach_chu`) | cone | 0 | 9 (XP) | 0 | 31 / 34 / 50 | 9 / 9 / 23 |
| Mạn Đà Hoa Vũ (`man_da_hoa_kinh`) | cone | 0 | 9 (XP) | 0 | 18 / 22 / 36 | 3 / 5 / 14 |
| Tỏa Long Cầm Nã (`toa_long_cam_na`) | cone | 0 | 9 (LT) | 0 | 28 / 32 / 48 | 5 / 7 / 19 |
| Huyết Ma Thôn Thiên (`huyet_ma_thon_thien`) | cone | 2 (P) | 8 (LP) | 0 | 16 / 20 / 39 | 2 / 3 / 15 |
| Hàn Băng Nhất Chưởng (`han_bang_nhat_chuong`) | cone | 0 | 8 (P) | 0 | 24 / 27 / 45 | 4 / 5 / 17 |
| Bạch Kim Trảo (`bach_kim_trao`) | cone | 0 | 8 (P) | 0 | 19 / 22 / 41 | 2 / 2 / 15 |
| Ma Trảo Phệ Huyết (`ma_trao_phe_huyet`) | cone | 0 | 7 (P) | 0 | 20 / 25 / 44 | 2 / 3 / 15 |
| Xích Tước Phù (`xich_tuoc_phu`) | cone | 1 (XP) | 7 (P) | 0 | 9 / 12 / 29 | 1 / 1 / 10 |
| Chưởng Tâm Lôi Bạo (`chuong_tam_loi_bao`) | cone | 0 | 6 (P) | 0 | 19 / 24 / 43 | 2 / 3 / 16 |
| Khô Mạch Đoạn Lưu (`kho_mach_dan_luu`) | cone | 0 | 6 (P) | 0 | 17 / 20 / 37 | 2 / 4 / 14 |
| Khô Hồn Ấn Thân (`kho_hon_an_than`) | cone | 6 (LT) | 6 (XP) | 0 | 19 / 23 / 41 | 3 / 4 / 16 |
| Phượng Minh Cầu Hoàng (`phuong_minh_cau_hoang`) | cone | 0 | 6 (P) | 0 | 10 / 12 / 28 | 1 / 1 / 11 |
| Mê Hồn Hương (`me_hon_huong_quyet`) | cone | 0 | 6 (XT) | 0 | 22 / 25 / 41 | 3 / 5 / 15 |
| Cầm Long Khấu (`cam_long_khau`) | cone | 0 | 5 (XP) | 0 | 17 / 22 / 42 | 1 / 3 / 15 |
| Lôi Hỏa Chưởng (`loi_hoa_pha_ta_chuong`) | cone | 0 | 4 (P) | 0 | 17 / 23 / 42 | 1 / 2 / 16 |
| Thái Âm Hàn Vực (`thai_am_han_vuc`) | zone | 4 (XP) | 0 | 0 | 0 / 1 / 11 | 0 / 1 / 11 |
| Hắc Sa Chưởng (`hac_sa_doc_chuong`) | cone | 0 | 3 (XP) | 0 | 16 / 21 / 40 | 0 / 1 / 14 |
| Sư Tử Hống (`su_tu_hong`) | cone | 0 | 3 (P) | 0 | 8 / 12 / 28 | 0 / 1 / 8 |
| Xích Phong Ấn Tỏa (`xich_phong_an_toa`) | cone | 0 | 3 (XP) | 0 | 9 / 12 / 33 | 0 / 1 / 9 |
| Thu Thủy Kiếm Ảnh (`thu_thuy_kiem_anh`) | cone | 0 | 3 (P) | 0 | 15 / 18 / 40 | 0 / 1 / 12 |
| Huyền Băng Chỉ (`huyen_bang_chi`) | line | 0 | 2 (LT) | 0 | 17 / 14 / 25 | 0 / 2 / 19 |
| Thực Giáp Phi Tán (`thuc_giap_phi_tan`) | cone | 0 | 1 (P) | 0 | 12 / 16 / 38 | 0 / 1 / 11 |
| Hồi Phong Liên Chưởng (`hoi_phong_lien_chuong`) | cone | 1 (P) | 0 | 0 | 17 / 21 / 43 | 0 / 1 / 17 |
| Đánh thường (`slash`) | cone | 1 (LT) | 0 | 0 | 35 / 30 / 46 | 1 / 3 / 19 |
| Thi Hống Chấn Hồn (`thi_hong_chan_hon`) | cone | 0 | 1 (P) | 0 | 17 / 22 / 42 | 0 / 1 / 14 |
| Âm Binh Khóa Trận (`am_binh_khoa_tran`) | zone | 0 | 0 | 28 | 8 / 10 / 20 | 8 / 10 / 20 |
| Ám Nguyệt Phược Hồn (`am_nguyet_phuoc_hon`) | trap | 0 | 0 | 52 | 24 / 25 / 29 | 24 / 25 / 29 |
| Bão Cát Phong Tỏa (`bao_cat_phong_toa`) | zone | 0 | 0 | 55 | 31 / 30 / 33 | 31 / 30 / 33 |
| Cửu Cung Khốn Sát (`cuu_cung_khon_sat`) | ground | 0 | 0 | 0 | 0 / 0 / 11 | 0 / 0 / 9 |
| Cửu U Hàn Ma Vực (`cuu_u_han_ma_kinh`) | zone | 0 | 0 | 8 | 1 / 1 / 12 | 1 / 1 / 12 |
| Độc Đằng Phục (`doc_dang_phuc`) | trap | 0 | 0 | 0 | 0 / 0 / 10 | 0 / 0 / 8 |
| Độc Hoa Khai Nở (`doc_hoa_khai_no`) | zone | 0 | 0 | 16 | 2 / 3 / 16 | 2 / 3 / 16 |
| Hàn Sương Phong Mạch (`han_suong_toa`) | trap | 0 | 0 | 0 | 0 / 0 / 14 | 0 / 0 / 14 |
| Hào Quang Chiếu Thế (`hao_quang_chieu_the`) | zone | 0 | 0 | 52 | 16 / 15 / 23 | 16 / 15 / 23 |
| Hỏa Vân Kiếm (`hoa_van_kiem`) | cone | 0 | 0 | 0 | 17 / 18 / 38 | 0 / 0 / 13 |
| Huyết Lao Khốn Thiên (`huyet_lao_khon_thien`) | trap | 0 | 0 | 28 | 18 / 17 / 29 | 18 / 17 / 29 |
| Liệt Địa Nhất Quyền (`liet_dia_nhat_quyen`) | ground | 0 | 0 | 0 | 0 / 0 / 6 | 0 / 0 / 6 |
| Liệt Diễm Trận (`liet_diem_tran`) | zone | 0 | 0 | 1 | 0 / 0 / 15 | 0 / 0 / 13 |
| Lôi Âm (`loi_am_an`) | ground | 0 | 0 | 32 | 24 / 23 / 31 | 24 / 23 / 31 |
| Lôi Kiếp Giáng Thế (`loi_kiep_giang_the`) | ground | 0 | 0 | 77 | 30 / 29 / 34 | 30 / 29 / 34 |
| Minh Không Diệt Hồn (`minh_khong_miet_hon`) | ground | 0 | 0 | 38 | 7 / 10 / 20 | 7 / 10 / 20 |
| Phá Sơn Nhất Kích (`pha_son_nhat_kich`) | ground | 0 | 0 | 16 | 6 / 6 / 14 | 6 / 6 / 14 |
| Phần Thiên Liệt Diễm (`phan_thien_liet_diem`) | zone | 0 | 0 | 29 | 5 / 5 / 18 | 5 / 5 / 18 |
| Thái Sơn Áp Đỉnh (`thai_son_ap_dinh`) | ground | 0 | 0 | 64 | 30 / 30 / 35 | 30 / 30 / 35 |
| Vân Thạch Trận (`van_thach_tran`) | ground | 0 | 0 | 0 | 0 / 0 / 10 | 0 / 0 / 10 |
| Vọng Xuyên Hư Mộ (`vong_xuyen_hu_mo`) | zone | 0 | 0 | 12 | 2 / 2 / 9 | 2 / 2 / 9 |
