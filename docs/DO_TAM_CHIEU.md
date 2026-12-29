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
| Đánh thường | 26 -> 0 | 30 % -> 0 % (quái nhỏ 35 -> 0, trùm 46 -> 0) |
| Kiếm khí | 33 -> 0 | 12 % -> 1 % (trùm 26 -> 0) |
| Nón (54 chiêu) | 24 -> 0 | 26 % -> 1 % |
| Tia | 24 -> 0 | 29 % -> 4 % |
| Toả | 38 -> 0 | 22 % -> 8 % |
| Lao | 44 -> 0 | 38 % -> 27 % |
| Đạn bay | 12 -> 1 | 40 % -> 14 % |
| Đặt đất | 0 -> 0 | 10 % -> 8 % |

![Vùng trúng chồng lên hiệu ứng, tám hướng](screenshots/muc-128/vung-trung.png)

Cột từ trái: phải, xuống phải, xuống, xuống trái, trái, lên trái, lên, lên phải. Hàng từ trên: đánh thường với quái nhỏ, vừa, trùm; kiếm khí; một chiêu nón, tia, toả, đặt đất. Xanh lá là vùng trúng, vàng là hiệu ứng, đỏ là hiệu ứng nằm ngoài vùng trúng, xám là quái ở chỗ xa nhất còn trúng, chấm trắng là chân người đánh.

## Còn lệch

- **Chiêu toả:** hình phủ cả khoảng trống giữa các tia, máy chủ chỉ xét từng tia. Xét như một hình quạt liền thì hết lệch.
- **Tia, lao, đạn:** hình rộng hơn bề ngang máy chủ (lố bên trung vị 17, 40 và 20 px). Cần nới bề ngang xét trúng hoặc thu hình.
- **Vài chiêu nón và toả còn lố quá tầm 20 tới 47 px** (`cuu_thien_cuong_phong`, `am_phong_quyen_hon`, `chan_hon_loi_phap`, `phan_nhac_tram`, `no_dao_bai_khong`, `chu_canh_dao_hong`): sửa riêng từng tờ hình.

## Cách đọc bảng

- **Lố:** phần hình đậm (độ đục từ một nửa) nằm ngoài vùng trúng của hàm chung, tính bằng px tới mép vùng, ở hướng tệ nhất. Bỏ qua 24 điểm ảnh xa nhất. Hướng: P phải, T trái, L lên, X xuống; ghép lại là hướng chéo (LP lên phải, XT xuống trái).
- **Dựng cao:** hình của chiêu đặt đất vươn lên trên vùng (sét, rồng giáng từ trời), thường là chủ ý.
- **Hụt:** trong các vị trí quái mà hình đè lên thân (từ 24 điểm ảnh), bao nhiêu phần trăm bị xét trượt.

## Giới hạn của phép đo

- Gộp mọi khung của tờ hình, kể cả khung vận và khung tan, nên con số là mức xấu nhất.
- Chỉ đo chiều "hình chạm mà trượt". Chiều ngược lại (trúng khi hình chưa chạm, do hộp thân rộng hơn thân thật ở các góc) chưa đo.
- Đạn được giả định bay từ chỗ client đang vẽ; gốc thật của đạn chờ lát L3.
- Chưa đo: hạt và quầng, vệt vũ khí của gói nhân vật v2, đòn của quái và trùm lên người chơi, độ trễ vị trí giữa máy khách và máy chủ. Không đo chiêu quanh thân, sét lan và tượng vì hình của chúng không chỉ một vùng đánh.

## Bảng đầy đủ (lố nhiều nhất ở trên)

Ba cỡ quái: tho (bán kính 10, thân ngang -13..11, dọc -11..13); ho (bán kính 16, thân ngang -23..21, dọc -12..18); ngu_to_tan_tran (bán kính 38, thân ngang -64..66, dọc -52..48).

| Chiêu | Hình | Lố quá tầm (px, hướng tệ nhất) | Lố ngoài góc / bề ngang (px, hướng) | Dựng cao (px) | Hụt (cũ), % (nhỏ / vừa / trùm) | Hụt (hàm chung), % |
| --- | --- | --- | --- | --- | --- | --- |
| Tử Trúc Phi Diệp (`tu_truc_phi_diep`) | fan | 0 | 82 (XP) | 0 | 43 / 34 / 31 | 29 / 23 / 14 |
| Lôi Đình Nhất Miết (`loi_dinh_nhat_miet`) | line | 0 | 71 (P) | 0 | 64 / 59 / 53 | 53 / 46 / 23 |
| Âm Hỏa Thiêu Cốt (`am_hoa_thieu_cot`) | zone | 49 (XT) | 0 | 33 | 30 / 30 / 35 | 25 / 21 / 10 |
| Cương Phong Liệt Không (`cuu_thien_cuong_phong`) | fan | 47 (LT) | 46 (XP) | 0 | 54 / 41 / 25 | 37 / 22 / 2 |
| Âm Phong Quyển Hồn (`am_phong_quyen_hon`) | fan | 46 (L) | 38 (XP) | 0 | 52 / 39 / 28 | 31 / 17 / 4 |
| Âm Lôi Chấn Hồn (`chan_hon_loi_phap`) | fan | 45 (LT) | 39 (XP) | 0 | 29 / 22 / 22 | 12 / 8 / 3 |
| Tịch Dạ Phân Ảnh (`tich_da_phan_anh`) | fan | 0 | 43 (X) | 0 | 49 / 38 / 20 | 31 / 18 / 0 |
| Phiêu Phong Bộ (`phieu_phong_bo`) | dash | 0 | 40 (P) | 0 | 44 / 38 / 37 | 35 / 27 / 9 |
| Minh Vũ Lạc Hồn (`minh_vu_lac_hon`) | fan | 0 | 35 (XP) | 0 | 28 / 18 / 19 | 10 / 5 / 2 |
| Thanh Minh Phong Vũ (`thanh_minh_phong_kinh`) | fan | 0 | 34 (P) | 0 | 41 / 31 / 23 | 21 / 9 / 0 |
| Trọng Nhạc Trảm (`trong_nhac_tram`) | cone | 6 (LP) | 34 (LP) | 0 | 31 / 34 / 48 | 12 / 9 / 3 |
| Huyền Hồn Trú Mộ (`huyen_hon_tru_mo`) | cone | 0 | 34 (XP) | 0 | 29 / 33 / 48 | 17 / 13 / 5 |
| Nộ Đào Bài Không (`no_dao_bai_khong`) | cone | 24 (XT) | 33 (L) | 0 | 29 / 33 / 52 | 12 / 9 / 2 |
| Thực Phách Âm Trảo (`thuc_phat_am_trao`) | cone | 0 | 33 (XT) | 0 | 30 / 33 / 46 | 12 / 10 / 3 |
| Chúc Ảnh Dao Hồng (`chu_canh_dao_hong`) | cone | 23 (LT) | 30 (P) | 0 | 39 / 39 / 51 | 12 / 8 / 2 |
| Vạn Kiếm Quy Tông (`van_kiem_quy_tong`) | fan | 3 (LT) | 28 (P) | 0 | 32 / 19 / 15 | 13 / 3 / 1 |
| Bạch Cốt Hồng Nhan (`bach_cot_hong_nhan`) | cone | 17 (LT) | 27 (XT) | 0 | 36 / 38 / 52 | 9 / 6 / 2 |
| Khai Thiên Nhất Quyền (`khai_thien_quyen`) | cone | 11 (LT) | 27 (LT) | 0 | 31 / 36 / 53 | 4 / 4 / 1 |
| Phân Nhạc Trảm (`phan_nhac_tram`) | cone | 26 (XT) | 23 (L) | 0 | 16 / 17 / 35 | 7 / 5 / 2 |
| Phật Hỏa Hàng Ma (`phat_hoa_hang_ma`) | cone | 7 (X) | 26 (P) | 0 | 25 / 29 / 46 | 7 / 4 / 1 |
| Băng Hoa Loạn (`bang_hoa_loan`) | fan | 0 | 26 (LP) | 0 | 29 / 18 / 16 | 8 / 1 / 0 |
| Lạc Tuyết Phân Phi (`lac_tuyet_phan_phi`) | fan | 0 | 26 (XT) | 0 | 30 / 16 / 13 | 11 / 2 / 0 |
| Chướng Vụ Phong Lâm (`chuong_vu_phong_lam`) | cone | 12 (X) | 25 (L) | 0 | 20 / 24 / 39 | 4 / 3 / 1 |
| Hàn Giao Tiễn (`giao_can_cung`) | bolt | 1 (LT) | 25 (L) | 0 | 47 / 44 / 44 | 27 / 19 / 6 |
| Quỷ Hỏa Phệ Hồn (`quy_hoa_phe_hon`) | cone | 7 (X) | 25 (P) | 0 | 30 / 33 / 51 | 4 / 3 / 1 |
| Băng Phách Xuyên Tâm (`bang_phach_than_cham`) | bolt | 0 | 25 (L) | 0 | 51 / 46 / 46 | 34 / 24 / 8 |
| Ưng Trảo (`ung_trao`) | cone | 0 | 24 (LP) | 0 | 29 / 31 / 45 | 8 / 5 / 1 |
| Cổ Nhập Huyết Mạch (`huyet_co_bi_kinh`) | line | 0 | 23 (X) | 0 | 36 / 31 / 36 | 12 / 8 / 2 |
| Khô Vinh Nhất Niệm (`kho_vinh_nhat_niem`) | line | 0 | 23 (X) | 0 | 35 / 35 / 37 | 9 / 6 / 2 |
| Kiếm khí (ảnh 48x16) (`sword`) | line | 0 | 22 (L) | 0 | 14 / 12 / 26 | 1 / 1 / 0 |
| Tử Điện Xuyên Vân (`tu_dien_thoa`) | bolt | 0 | 20 (L) | 0 | 42 / 39 / 41 | 21 / 14 / 5 |
| Huyết Ảnh Xuyên Tâm (`huyet_anh_xuyen_tam`) | line | 0 | 20 (X) | 0 | 31 / 30 / 36 | 6 / 4 / 1 |
| Cửu Minh Truy Hồn (`cuu_minh_truy_hon`) | bolt | 13 (X) | 20 (L) | 0 | 44 / 43 / 44 | 24 / 17 / 6 |
| Thiên Lôi Cửu Giáng (`thien_loi_cuu_giang`) | bolt | 19 (P) | 18 (L) | 0 | 43 / 40 / 44 | 20 / 13 / 4 |
| Vạn Kiếm Quy Phong (`van_kiem_quy_phong`) | fan | 0 | 19 (L) | 0 | 18 / 7 / 6 | 2 / 0 / 0 |
| Âm Thi Độc Chưởng (`thi_doc_am_chuong`) | cone | 11 (XT) | 19 (L) | 0 | 25 / 29 / 46 | 4 / 2 / 0 |
| Hủ Thủy Kình (`hu_thuy_chuong`) | cone | 6 (X) | 18 (P) | 0 | 26 / 28 / 45 | 3 / 1 / 0 |
| Liệt Hỏa Kiếm (`liet_hoa_kiem`) | cone | 0 | 18 (XP) | 0 | 25 / 28 / 45 | 3 / 2 / 0 |
| Thiên La Lôi Cấm (`thien_la_loi_cam`) | ground | 17 (P) | 0 | 43 | 17 / 17 / 27 | 10 / 8 / 4 |
| Thiết Sa Chưởng (`thiet_sa_chuong`) | cone | 1 (XT) | 17 (L) | 0 | 27 / 31 / 50 | 3 / 2 / 0 |
| Cửu Tiêu Thần Lôi (`cuu_tieu_than_loi`) | bolt | 16 (LT) | 17 (L) | 0 | 39 / 38 / 42 | 14 / 9 / 3 |
| Hàn Quang Tiễn (`han_quang_tien`) | line | 0 | 17 (X) | 0 | 34 / 27 / 37 | 9 / 5 / 2 |
| Hỏa Dược Nổ (`hoa_duoc_no`) | cone | 0 | 17 (XP) | 0 | 36 / 38 / 53 | 6 / 4 / 1 |
| Kim Thoa Xuyên Tâm (`kim_thoa_xuyen_tam`) | bolt | 0 | 17 (L) | 0 | 29 / 27 / 34 | 3 / 3 / 1 |
| Xích Luyện Đoạn Hồn (`xich_luyen_doan_hon`) | cone | 0 | 17 (P) | 0 | 18 / 20 / 38 | 1 / 1 / 0 |
| Hóa Huyết Phệ Nguyên (`hoa_huyet_phe_nguyen`) | cone | 0 | 16 (P) | 0 | 19 / 22 / 39 | 2 / 1 / 0 |
| Oán Hồn Xuy Phong (`van_hon_chu`) | cone | 0 | 16 (XP) | 0 | 32 / 35 / 51 | 6 / 4 / 1 |
| Huyết Ti Phược Thân (`huyet_ti_phuoc_than`) | cone | 4 (LP) | 15 (XP) | 0 | 25 / 30 / 48 | 2 / 1 / 0 |
| Tâm Kiếm Vô Hình (`tam_kiem_vo_hinh`) | line | 0 | 15 (X) | 0 | 30 / 29 / 34 | 4 / 2 / 1 |
| Xích Viêm (`xich_viem`) | cone | 0 | 15 (XP) | 0 | 24 / 26 / 42 | 5 / 3 / 1 |
| Nhiếp Hồn Đoạt Phách (`niep_hon_doat_phat`) | cone | 1 (LP) | 14 (LT) | 0 | 21 / 22 / 43 | 2 / 1 / 0 |
| Hàn Tỏa Câu Hồn (`cau_hon_toa`) | cone | 0 | 12 (XP) | 0 | 22 / 26 / 43 | 2 / 1 / 1 |
| Thanh Vân Kiếm Khí (`thanh_van_kiem_khi`) | line | 0 | 12 (P) | 0 | 35 / 33 / 35 | 8 / 5 / 1 |
| Đoạn Trường Chỉ (`doan_truong_chi_phap`) | line | 0 | 11 (X) | 0 | 28 / 28 / 32 | 1 / 1 / 0 |
| Huyết Trảo Phá Mạch (`huyet_trao_pha_mach`) | cone | 3 (P) | 11 (LT) | 0 | 31 / 34 / 51 | 1 / 1 / 0 |
| Minh Ảnh Phúc Chưởng (`minh_anh_phuc_chuong`) | cone | 0 | 11 (XP) | 0 | 26 / 29 / 47 | 2 / 1 / 0 |
| Bôn Thạch Quyền (`bon_thach_quyen`) | cone | 0 | 9 (XP) | 0 | 28 / 31 / 46 | 1 / 1 / 0 |
| Huyết Mang Phá Giáp (`huyet_mang_pha_giap`) | cone | 0 | 9 (XP) | 0 | 21 / 25 / 44 | 1 / 0 / 0 |
| Liệt Diễm Chưởng (`liet_diem_chuong`) | cone | 0 | 9 (P) | 0 | 28 / 31 / 46 | 1 / 1 / 0 |
| Thực Hồn Nhất Chỉ (`thuc_hon_nhat_chi`) | cone | 0 | 9 (P) | 0 | 25 / 29 / 46 | 1 / 1 / 0 |
| Triền Xà Tỏa Hầu (`trien_xa_thu`) | cone | 1 (LT) | 9 (X) | 0 | 20 / 23 / 41 | 0 / 0 / 0 |
| Thanh Tùng Phi Châm (`thanh_tung_phi_cham`) | line | 0 | 8 (XP) | 0 | 26 / 26 / 31 | 0 / 0 / 0 |
| Mạn Đà Hoa Vũ (`man_da_hoa_kinh`) | cone | 0 | 7 (P) | 0 | 18 / 22 / 36 | 0 / 0 / 0 |
| Hàn Băng Nhất Chưởng (`han_bang_nhat_chuong`) | cone | 0 | 7 (XP) | 0 | 24 / 27 / 45 | 0 / 0 / 0 |
| Hàn Phách Tỏa Âm (`han_phach_chu`) | cone | 0 | 7 (XP) | 0 | 31 / 34 / 50 | 0 / 1 / 0 |
| Tỏa Long Cầm Nã (`toa_long_cam_na`) | cone | 0 | 7 (XP) | 0 | 28 / 32 / 48 | 0 / 0 / 0 |
| Huyết Ma Thôn Thiên (`huyet_ma_thon_thien`) | cone | 1 (P) | 7 (XT) | 0 | 16 / 20 / 39 | 0 / 0 / 0 |
| Bạch Kim Trảo (`bach_kim_trao`) | cone | 0 | 6 (P) | 0 | 19 / 22 / 41 | 0 / 0 / 0 |
| Ma Trảo Phệ Huyết (`ma_trao_phe_huyet`) | cone | 0 | 5 (P) | 0 | 20 / 25 / 44 | 0 / 0 / 0 |
| Xích Tước Phù (`xich_tuoc_phu`) | cone | 0 | 5 (P) | 0 | 9 / 12 / 29 | 0 / 0 / 0 |
| Chưởng Tâm Lôi Bạo (`chuong_tam_loi_bao`) | cone | 0 | 5 (XT) | 0 | 19 / 24 / 43 | 0 / 0 / 0 |
| Khô Mạch Đoạn Lưu (`kho_mach_dan_luu`) | cone | 0 | 5 (LT) | 0 | 17 / 20 / 37 | 0 / 0 / 0 |
| Khô Hồn Ấn Thân (`kho_hon_an_than`) | cone | 5 (XT) | 4 (XP) | 0 | 19 / 23 / 41 | 0 / 0 / 0 |
| Phượng Minh Cầu Hoàng (`phuong_minh_cau_hoang`) | cone | 0 | 5 (P) | 0 | 10 / 12 / 28 | 0 / 0 / 0 |
| Mê Hồn Hương (`me_hon_huong_quyet`) | cone | 0 | 4 (P) | 0 | 22 / 25 / 41 | 0 / 0 / 0 |
| Thái Âm Hàn Vực (`thai_am_han_vuc`) | zone | 4 (XP) | 0 | 0 | 0 / 1 / 11 | 0 / 0 / 0 |
| Cầm Long Khấu (`cam_long_khau`) | cone | 0 | 3 (XP) | 0 | 17 / 22 / 42 | 0 / 0 / 0 |
| Lôi Hỏa Chưởng (`loi_hoa_pha_ta_chuong`) | cone | 0 | 3 (LT) | 0 | 17 / 23 / 42 | 0 / 0 / 0 |
| Sư Tử Hống (`su_tu_hong`) | cone | 0 | 2 (P) | 0 | 8 / 12 / 28 | 0 / 0 / 0 |
| Hắc Sa Chưởng (`hac_sa_doc_chuong`) | cone | 0 | 1 (X) | 0 | 16 / 21 / 40 | 0 / 0 / 0 |
| Thu Thủy Kiếm Ảnh (`thu_thuy_kiem_anh`) | cone | 0 | 1 (P) | 0 | 15 / 18 / 40 | 0 / 0 / 0 |
| Huyền Băng Chỉ (`huyen_bang_chi`) | line | 0 | 1 (LT) | 0 | 17 / 14 / 25 | 0 / 0 / 0 |
| Xích Phong Ấn Tỏa (`xich_phong_an_toa`) | cone | 0 | 1 (P) | 0 | 9 / 12 / 33 | 0 / 0 / 0 |
| Âm Binh Khóa Trận (`am_binh_khoa_tran`) | zone | 0 | 0 | 28 | 8 / 10 / 20 | 5 / 4 / 0 |
| Ám Nguyệt Phược Hồn (`am_nguyet_phuoc_hon`) | trap | 0 | 0 | 52 | 24 / 25 / 29 | 22 / 22 / 15 |
| Bão Cát Phong Tỏa (`bao_cat_phong_toa`) | zone | 0 | 0 | 55 | 31 / 30 / 33 | 26 / 24 / 14 |
| Cửu Cung Khốn Sát (`cuu_cung_khon_sat`) | ground | 0 | 0 | 0 | 0 / 0 / 11 | 0 / 0 / 0 |
| Cửu U Hàn Ma Vực (`cuu_u_han_ma_kinh`) | zone | 0 | 0 | 8 | 1 / 1 / 12 | 0 / 0 / 0 |
| Độc Đằng Phục (`doc_dang_phuc`) | trap | 0 | 0 | 0 | 0 / 0 / 10 | 0 / 0 / 0 |
| Độc Hoa Khai Nở (`doc_hoa_khai_no`) | zone | 0 | 0 | 16 | 2 / 3 / 16 | 1 / 0 / 0 |
| Hàn Sương Phong Mạch (`han_suong_toa`) | trap | 0 | 0 | 0 | 0 / 0 / 14 | 0 / 0 / 0 |
| Hào Quang Chiếu Thế (`hao_quang_chieu_the`) | zone | 0 | 0 | 52 | 16 / 15 / 23 | 12 / 10 / 7 |
| Hỏa Vân Kiếm (`hoa_van_kiem`) | cone | 0 | 0 | 0 | 17 / 18 / 38 | 0 / 0 / 0 |
| Hồi Phong Liên Chưởng (`hoi_phong_lien_chuong`) | cone | 0 | 0 | 0 | 17 / 21 / 43 | 0 / 0 / 0 |
| Huyết Lao Khốn Thiên (`huyet_lao_khon_thien`) | trap | 0 | 0 | 28 | 18 / 17 / 29 | 11 / 10 / 5 |
| Liệt Địa Nhất Quyền (`liet_dia_nhat_quyen`) | ground | 0 | 0 | 0 | 0 / 0 / 6 | 0 / 0 / 0 |
| Liệt Diễm Trận (`liet_diem_tran`) | zone | 0 | 0 | 1 | 0 / 0 / 15 | 0 / 0 / 0 |
| Lôi Âm (`loi_am_an`) | ground | 0 | 0 | 32 | 24 / 23 / 31 | 19 / 16 / 6 |
| Lôi Kiếp Giáng Thế (`loi_kiep_giang_the`) | ground | 0 | 0 | 77 | 30 / 29 / 34 | 26 / 25 / 18 |
| Minh Không Diệt Hồn (`minh_khong_miet_hon`) | ground | 0 | 0 | 38 | 7 / 10 / 20 | 6 / 8 / 6 |
| Phá Sơn Nhất Kích (`pha_son_nhat_kich`) | ground | 0 | 0 | 16 | 6 / 6 / 14 | 3 / 2 / 0 |
| Phần Thiên Liệt Diễm (`phan_thien_liet_diem`) | zone | 0 | 0 | 29 | 5 / 5 / 18 | 3 / 3 / 3 |
| Đánh thường (`slash`) | cone | 0 | 0 | 0 | 35 / 30 / 46 | 0 / 0 / 0 |
| Thái Sơn Áp Đỉnh (`thai_son_ap_dinh`) | ground | 0 | 0 | 64 | 30 / 30 / 35 | 26 / 24 / 15 |
| Thi Hống Chấn Hồn (`thi_hong_chan_hon`) | cone | 0 | 0 | 0 | 17 / 22 / 42 | 0 / 0 / 0 |
| Thực Giáp Phi Tán (`thuc_giap_phi_tan`) | cone | 0 | 0 | 0 | 12 / 16 / 38 | 0 / 0 / 0 |
| Vân Thạch Trận (`van_thach_tran`) | ground | 0 | 0 | 0 | 0 / 0 / 10 | 0 / 0 / 0 |
| Vọng Xuyên Hư Mộ (`vong_xuyen_hu_mo`) | zone | 0 | 0 | 12 | 2 / 2 / 9 | 0 / 0 / 0 |
