# Sổ tay quái và bảng rơi đồ

> File này **SINH TỰ ĐỘNG** từ `server/src/balance/so-tay-quai.ts`, đọc dữ liệu thật ở `shared/` (`MONSTERS`, `DROP_TABLES`, `COIN_DROPS`, `ITEMS`, `MONSTER_REALM`, bản đồ).
> Sau khi sửa số liệu quái / rơi đồ / bản đồ, chạy `npm run so-tay-quai -w server` để cập nhật; test `server/src/balance/so-tay-quai-sync.test.ts` bắt tài liệu lệch bản sinh.
> Trạng thái: **125 quái**, **600 dòng rơi đồ**.

---

## Mục 1 — Quái theo bậc

> Sắp theo bậc (cảnh giới khai ở `MONSTER_REALM`), rồi cấp (`level`), rồi id. **Bậc** là bậc ĐÃ KHAI của bãi quái, KHÁC cấp suy từ `level` (vd Hắc Hổ cấp 7 = Luyện Khí tầng 7 nhưng thuộc bãi Trúc Cơ). **Tu vi** là tu vi gốc khi hạ cả con (chưa nhân hệ số). **Linh thạch** = xác suất rơi × khoảng số lượng.

| Quái | ID | Loại | Bậc | Cấp | Máu | Công | Tu vi | Linh thạch rơi | Xuất hiện ở |
|---|---|---|---|---:|---:|---:|---:|---|---|
| **Linh Thố** | `tho` | Thường | Luyện Khí | 0 | 40 | 4 | 4 | 60% × 1-3 | Lạc Hà Trấn |
| **Hôi Lang** | `lang` | Thường | Luyện Khí | 1 | 140 | 14 | 10 | 70% × 2-6 | Lạc Hà Trấn, Hắc Phong Cốc, Linh Hư Bí Cảnh |
| **Thanh Xà** | `thanh_xa` | Trùm | Luyện Khí | 7 | 2600 | 26 | 650 | 100% × 100-200 | — |
| **Hắc Hổ** | `ho` | Thường | Trúc Cơ | 7 | 600 | 42 | 35 | 80% × 8-20 | Lạc Hà Trấn, Hắc Phong Cốc, Linh Hư Bí Cảnh |
| **Ngân Hồ** | `ngan_ho` | Thường | Trúc Cơ | 7 | 560 | 40 | 30 | 80% × 8-18 | Hồ Lâm Hải |
| **Nhị Vĩ Linh Hồ** | `nhi_vi_linh_ho` | Thường | Trúc Cơ | 8 | 700 | 46 | 40 | 80% × 10-22 | Hồ Lâm Hải |
| **Hồng Diệp Hồ** | `hong_diep_ho` | Thường | Trúc Cơ | 9 | 1150 | 64 | 50 | 80% × 14-30 | Hồ Lâm Hải |
| **Xích Mãng** | `mang` | Trùm | Trúc Cơ | 12 | 4000 | 140 | 900 | 100% × 150-300 | Lạc Hà Trấn, Hắc Phong Cốc |
| **Rắn Con** | `ran_con` | Thường | Trúc Cơ | 12 | 320 | 42 | 0 | — | — |
| **Phân Thân Yêu Vương** | `phan_than_yeu_vuong` | Thường | Trúc Cơ | 14 | 500 | 40 | 0 | — | — |
| **Linh Hư Yêu Vương** | `yeu_vuong` | Trùm | Trúc Cơ | 14 | 100000 | 16 | 4500 | 100% × 300-500 | Linh Hư Bí Cảnh |
| **Huyễn Hồ** | `huyen_ho` | Thường | Kim Đan | 12 | 2100 | 135 | 188 | 80% × 25-55 | Hồ Lâm Hải |
| **Thanh Lân Mãng** | `thanh_lan_mang` | Thường | Kim Đan | 12 | 2050 | 128 | 205 | 80% × 22-48 | Ma Xà Hoang |
| **Thanh Lân Xà** | `thanh_lan_xa` | Thường | Kim Đan | 12 | 2050 | 125 | 210 | 80% × 24-52 | Ma Xà Hoang |
| **Bích Lân Xà** | `bich_lan_xa` | Thường | Kim Đan | 13 | 2650 | 138 | 250 | 85% × 32-66 | Ma Xà Hoang |
| **Ngũ Vĩ Yêu Hồ** | `ngu_vi_yeu_ho` | Thường | Kim Đan | 13 | 2600 | 135 | 222 | 90% × 45-95 | Hồ Lâm Hải |
| **Sương Hồ** | `suong_ho` | Thường | Kim Đan | 13 | 2400 | 150 | 220 | 80% × 25-55 | Âm Sương Trạch |
| **Miếu Xà** | `xa_tram` | Thường | Kim Đan | 13 | 2550 | 135 | 230 | 80% × 26-56 | Ma Xà Hoang |
| **Cửu Vĩ Thiên Hồ** | `cuu_vi_thien_ho` | Thường | Kim Đan | 14 | 3400 | 150 | 295 | 90% × 70-140 | Hồ Lâm Hải |
| **Kim Lân Mãng** | `kim_lan_mang` | Thường | Kim Đan | 14 | 3350 | 152 | 305 | 90% × 60-120 | Ma Xà Hoang |
| **Thạch Quy** | `thach_quy` | Thường | Kim Đan | 14 | 9750 | 70 | 430 | 80% × 50-110 | Âm Sương Trạch |
| **Ma Xà Thủ** | `xa_ma_mang` | Thường | Kim Đan | 14 | 2950 | 148 | 280 | 90% × 42-90 | Ma Xà Hoang |
| **Độc Thiềm** | `doc_thiem` | Thường | Kim Đan | 15 | 3900 | 290 | 460 | 90% × 60-130 | Âm Sương Trạch |
| **Huyền Lân Xà Quân** | `huyen_lan_xa_quan` | Trùm | Kim Đan | 16 | 28000 | 160 | 2300 | 100% × 130-220 | Ma Xà Hoang |
| **Ngọc Diện Hồ Cơ** | `ngoc_dien_ho_co` | Trùm | Kim Đan | 16 | 28000 | 165 | 2400 | 100% × 130-220 | Hồ Lâm Hải |
| **Bách Miếu Xà Vương** | `bach_mieu_xa_vuong` | Trùm | Kim Đan | 17 | 48000 | 182 | 4000 | 100% × 210-350 | Ma Xà Hoang |
| **Vạn Tướng Hồ Vương** | `van_tuong_ho_vuong` | Trùm | Kim Đan | 17 | 52000 | 185 | 4300 | 100% × 210-350 | Hồ Lâm Hải |
| **Hắc Giao** | `hac_giao` | Trùm | Kim Đan | 18 | 75000 | 150 | 6400 | 100% × 300-490 | Âm Sương Trạch |
| **Hàn Lang** | `han_lang` | Thường | Nguyên Anh | 16 | 4350 | 264 | 1320 | 80% × 75-165 | Hàn Vân Lĩnh |
| **Hùng Ấu** | `hung_au` | Thường | Nguyên Anh | 16 | 9000 | 130 | 1380 | 90% × 150-206 | U Hùng Lĩnh |
| **Hắc Hùng** | `hung_non` | Thường | Nguyên Anh | 16 | 11500 | 142 | 1650 | 90% × 154-220 | U Hùng Lĩnh |
| **Bàn Sơn Hùng** | `ban_son_hung` | Thường | Nguyên Anh | 17 | 19500 | 138 | 2650 | 90% × 202-292 | U Hùng Lĩnh |
| **Cốt Tượng** | `cot_tuong` | Thường | Nguyên Anh | 17 | 17700 | 123 | 2580 | 80% × 200-400 | Hàn Vân Lĩnh |
| **U Lĩnh Hùng** | `hung_u_lanh` | Thường | Nguyên Anh | 17 | 15500 | 150 | 2350 | 90% × 176-252 | U Hùng Lĩnh |
| **Phong Nha** | `phong_nha` | Thường | Nguyên Anh | 17 | 4200 | 309 | 1520 | 80% × 85-185 | Hàn Vân Lĩnh |
| **Thiết Bì Hùng** | `thiet_bi_hung` | Thường | Nguyên Anh | 17 | 17000 | 130 | 2400 | 90% × 188-272 | U Hùng Lĩnh |
| **Độc Tước** | `doc_tuoc` | Thường | Nguyên Anh | 18 | 7050 | 512 | 2760 | 90% × 230-430 | Hàn Vân Lĩnh |
| **Kim Bối Hùng** | `kim_boi_hung` | Thường | Nguyên Anh | 18 | 22000 | 146 | 2900 | 90% × 216-312 | U Hùng Lĩnh |
| **Thái Nhạc Hùng** | `thai_nhac_hung` | Thường | Nguyên Anh | 18 | 24500 | 152 | 3150 | 90% × 230-330 | U Hùng Lĩnh |
| **Thiên Hàn Vương** | `thien_han_vuong` | Trùm | Nguyên Anh | 21 | 123000 | 240 | 38400 | 100% × 900-1470 | Hàn Vân Lĩnh |
| **U Hùng Vương** | `u_hung_vuong` | Trùm | Nguyên Anh | 22 | 156000 | 200 | 45000 | 100% × 1000-1600 | U Hùng Lĩnh |
| **Bạch Văn Thiếu Hổ** | `bach_van_thieu_ho` | Thường | Hóa Thần | 19 | 7000 | 420 | 7100 | 90% × 390-570 | Liệt Hổ Hoang |
| **Dã Lang** | `da_lang` | Thường | Hóa Thần | 19 | 6644 | 394 | 6732 | 80% × 250-540 | Lang Hoang |
| **Dã Viên** | `da_vien` | Thường | Hóa Thần | 19 | 6500 | 385 | 6500 | 90% × 370-540 | Linh Viên Sơn |
| **Hổ Ấu** | `ho_au` | Thường | Hóa Thần | 19 | 6600 | 390 | 6700 | 90% × 380-550 | Liệt Hổ Hoang |
| **Ban Văn Hổ** | `ho_van` | Thường | Hóa Thần | 19 | 7600 | 450 | 7900 | 90% × 400-600 | Liệt Hổ Hoang |
| **Luyện Huyết Đệ Tử** | `luyen_huyet_de_tu` | Thường | Hóa Thần | 19 | 7035 | 418 | 7128 | 80% × 340-740 | Uy Vân Kinh |
| **Ngạ Quỷ** | `nga_quy` | Thường | Hóa Thần | 19 | 6644 | 394 | 6732 | 80% × 330-720 | Uy Vân Kinh |
| **Bạch Viên** | `vien_con` | Thường | Hóa Thần | 19 | 6900 | 405 | 6900 | 90% × 384-560 | Linh Viên Sơn |
| **Linh Viên** | `vien_linh` | Thường | Hóa Thần | 19 | 7200 | 500 | 7500 | 90% × 395-585 | Linh Viên Sơn |
| **Bạch Văn Mãnh Hổ** | `bach_van_manh_ho` | Thường | Hóa Thần | 20 | 12400 | 475 | 10200 | 90% × 480-760 | Liệt Hổ Hoang |
| **Cương Thi** | `cuong_thi` | Thường | Hóa Thần | 20 | 30217 | 205 | 14706 | 80% × 550-900 | Uy Vân Kinh |
| **Hắc Phong Lang** | `hac_phong_lang` | Thường | Hóa Thần | 20 | 7170 | 516 | 8664 | 80% × 270-570 | Lang Hoang |
| **Kim Trảo Hổ** | `ho_kim_cuong` | Thường | Hóa Thần | 20 | 11000 | 465 | 9600 | 90% × 450-710 | Liệt Hổ Hoang |
| **Huyết Ảnh** | `huyet_anh` | Thường | Hóa Thần | 20 | 7547 | 543 | 9120 | 80% × 380-780 | Uy Vân Kinh |
| **Thông Tý Viên** | `thong_ty_vien` | Thường | Hóa Thần | 20 | 8000 | 540 | 8500 | 90% × 420-640 | Linh Viên Sơn |
| **Thương Nguyệt Lang** | `thuong_nguyet_lang` | Thường | Hóa Thần | 20 | 31807 | 216 | 15480 | 80% × 600-900 | Lang Hoang |
| **Kim Cương Viên** | `vien_tinh_anh` | Thường | Hóa Thần | 20 | 11200 | 465 | 9900 | 90% × 470-730 | Linh Viên Sơn |
| **Bạch Mi Viên Tôn** | `bach_mi_vien_ton` | Thường | Hóa Thần | 21 | 13500 | 475 | 11600 | 90% × 570-890 | Linh Viên Sơn |
| **Bạch Ngạch Hổ** | `bach_ngach_ho` | Thường | Hóa Thần | 21 | 13200 | 500 | 11200 | 90% × 550-850 | Liệt Hổ Hoang |
| **Liệt Hổ Tướng** | `ho_liet_vuong` | Thường | Hóa Thần | 21 | 10800 | 500 | 10800 | 90% × 520-810 | Liệt Hổ Hoang |
| **Huyết Mị** | `huyet_mi` | Thường | Hóa Thần | 21 | 11402 | 809 | 14904 | 90% × 560-910 | Uy Vân Kinh |
| **Huyết Nguyệt Lang** | `huyet_nguyet_lang` | Thường | Hóa Thần | 21 | 8599 | 510 | 8712 | 80% × 280-580 | Lang Hoang |
| **Huyết Sát Chân Truyền** | `huyet_sat_chan_truyen` | Thường | Hóa Thần | 21 | 13936 | 989 | 18216 | 90% × 850-1300 | Uy Vân Kinh |
| **Ngân Nguyệt Lang** | `ngan_nguyet_lang` | Thường | Hóa Thần | 21 | 13936 | 989 | 18216 | 90% × 640-980 | Lang Hoang |
| **Thính Kinh Bạch Viên** | `thinh_kinh_bach_vien` | Thường | Hóa Thần | 21 | 9600 | 480 | 10500 | 90% × 500-780 | Linh Viên Sơn |
| **Xích Diễm Lang** | `xich_diem_lang` | Thường | Hóa Thần | 21 | 11402 | 809 | 14904 | 90% × 410-680 | Lang Hoang |
| **Huyết Hải Lão Ma** | `huyet_hai_lao_ma` | Trùm | Hóa Thần | 22 | 99500 | 190 | 103680 | 100% × 1100-1800 | Uy Vân Kinh |
| **Lang Vương** | `lang_vuong` | Trùm | Hóa Thần | 22 | 99500 | 190 | 103680 | 100% × 1100-1800 | Lang Hoang |
| **Đại Thánh Viên** | `vien_lao_to` | Trùm | Hóa Thần | 22 | 99500 | 190 | 104400 | 100% × 1120-1820 | Linh Viên Sơn |
| **Bạch Sát Hổ Vương** | `bach_sat_ho_vuong` | Trùm | Hóa Thần | 24 | 295000 | 420 | 231000 | 100% × 2510-4020 | Liệt Hổ Hoang |
| **Huyết Ma Hộ Pháp** | `huyet_ma_ho_phap` | Trùm | Hóa Thần | 24 | 221030 | 422 | 230400 | 100% × 2500-4000 | Uy Vân Kinh |
| **Thiên Lang Vương** | `thien_lang_vuong` | Trùm | Hóa Thần | 24 | 221030 | 422 | 230400 | 100% × 2500-4000 | Lang Hoang |
| **Thính Pháp Viên Vương** | `thinh_phap_vien_vuong` | Trùm | Hóa Thần | 24 | 221030 | 422 | 232000 | 100% × 2520-4040 | Linh Viên Sơn |
| **Bối Sơn Quy** | `boi_son_quy` | Thường | Luyện Hư | 22 | 14640 | 845 | 49896 | 80% × 840-1800 | — |
| **Hàn Giao Ấu** | `han_giao_au` | Thường | Luyện Hư | 22 | 11852 | 684 | 40392 | 80% × 800-1730 | Triều Khư |
| **Nịch Hồn** | `nich_hon` | Thường | Luyện Hư | 22 | 12549 | 725 | 42768 | 80% × 820-1780 | Triều Khư |
| **Hải U Linh** | `hai_u_linh` | Thường | Luyện Hư | 23 | 13462 | 943 | 54720 | 80% × 910-1870 | Triều Khư |
| **Hàn Sơn Quỷ** | `han_son_quy` | Thường | Luyện Hư | 23 | 12789 | 896 | 51984 | 80% × 860-1840 | — |
| **Liệt Không Ưng** | `liet_khong_ung` | Thường | Luyện Hư | 23 | 13462 | 943 | 54720 | 80% × 940-1900 | — |
| **Thủy Thi** | `thuy_thi` | Thường | Luyện Hư | 23 | 53895 | 356 | 88236 | 80% × 1320-2160 | Triều Khư |
| **Trấn Môn Thạch Tướng** | `tran_mon_thach_tuong` | Thường | Luyện Hư | 23 | 56732 | 375 | 92880 | 80% × 1380-2280 | — |
| **Cổ Ấn Linh** | `co_an_linh` | Thường | Luyện Hư | 24 | 21467 | 1484 | 94392 | 80% × 1440-2360 | — |
| **Hàn Giao Hộ Vệ** | `han_giao_ho_ve` | Thường | Luyện Hư | 24 | 62405 | 413 | 102168 | 90% × 2040-3120 | Triều Khư |
| **Huyền Băng Giao** | `huyen_bang_giao` | Thường | Luyện Hư | 24 | 22597 | 1562 | 99360 | 90% × 1340-2180 | Triều Khư |
| **Trầm Uyên Lão Giao** | `tram_uyen_lao_giao` | Trùm | Luyện Hư | 25 | 157697 | 622 | 552960 | 100% × 2400-3840 | Triều Khư |
| **Long Huyết Giao Vương** | `long_huyet_giao_vuong` | Trùm | Luyện Hư | 26 | 236545 | 659 | 829440 | 100% × 3600-5760 | Triều Khư |
| **Giao Hoàng** | `giao_hoang` | Trùm | Luyện Hư | 27 | 394242 | 732 | 1382400 | 100% × 6000-9600 | Triều Khư |
| **Giao Thủ Mộ** | `giao_thu_mo` | Trùm | Luyện Hư | 27 | 394242 | 732 | 1382400 | 100% × 7000-9000 | — |
| **Hải Ca Ngư Cơ** | `hai_ca_ngu_co` | Trùm | Luyện Hư | 27 | 394242 | 732 | 1382400 | 100% × 6000-8000 | — |
| **Ngư Nhân Thống Lĩnh** | `ngu_nhan_thong_linh` | Trùm | Luyện Hư | 27 | 394242 | 732 | 1382400 | 100% × 5000-7000 | — |
| **Phúc Hải Giao** | `phuc_hai_giao` | Trùm | Luyện Hư | 27 | 394242 | 732 | 1382400 | 100% × 6500-8500 | — |
| **Trấn Uyên Giao** | `tran_uyen_giao` | Trùm | Luyện Hư | 27 | 394242 | 732 | 1382400 | 100% × 5500-7500 | — |
| **Độc Giác Trùng** | `doc_giac_trung` | Thường | Hợp Thể | 25 | 21010 | 1182 | 242352 | 80% × 1950-4200 | — |
| **Sa Hạt** | `sa_hat` | Thường | Hợp Thể | 25 | 21009 | 1182 | 242352 | 80% × 1900-4100 | U Hồn Điện |
| **Cửu Tiết Hạt** | `cuu_tiet_hat` | Thường | Hợp Thể | 26 | 100571 | 648 | 557280 | 90% × 2400-4930 | U Hồn Điện |
| **Mê Hạt Vệ** | `me_hat_ve` | Thường | Hợp Thể | 26 | 27189 | 1530 | 313632 | 80% × 2000-4250 | U Hồn Điện |
| **Quỷ Diện Chu** | `quy_dien_chu` | Thường | Hợp Thể | 26 | 23864 | 1628 | 328320 | 80% × 2050-4400 | — |
| **Thiết Giáp Hạt** | `thiet_giap_hat` | Thường | Hợp Thể | 26 | 95542 | 616 | 529416 | 80% × 2200-4550 | U Hồn Điện |
| **Xương Rồng Tinh** | `xuong_rong_tinh` | Thường | Hợp Thể | 26 | 100571 | 648 | 557280 | 80% × 2250-4600 | — |
| **Hủ Cốt Thứu** | `hu_cot_thuu` | Thường | Hợp Thể | 27 | 44064 | 2968 | 655776 | 90% × 3050-5700 | — |
| **Huyết Vĩ Hạt** | `huyet_vi_hat` | Thường | Hợp Thể | 27 | 36052 | 2428 | 536544 | 90% × 2100-4450 | U Hồn Điện |
| **Sa Giác Xà** | `sa_giac_xa` | Thường | Hợp Thể | 27 | 40058 | 2698 | 596160 | 90% × 2350-4800 | — |
| **Thiên Độc Hạt** | `thien_doc_hat` | Thường | Hợp Thể | 27 | 44064 | 2968 | 655776 | 90% × 3000-5670 | U Hồn Điện |
| **Tử Sa Hạt Vương** | `tu_sa_hat_vuong` | Trùm | Hợp Thể | 28 | 314499 | 1139 | 3732480 | 100% × 6480-10370 | U Hồn Điện |
| **Hạt Hoàng Thủ Lăng** | `hat_hoang_thu_lang` | Trùm | Hợp Thể | 30 | 698886 | 1265 | 8294400 | 100% × 14400-23040 | U Hồn Điện |
| **Âm Binh** | `am_binh` | Thường | Đại Thừa | 28 | 37046 | 2033 | 1454112 | 80% × 4400-9400 | Kiếm Trạch |
| **Cổ Chiến Khôi Binh** | `co_chien_khoi_binh` | Thường | Đại Thừa | 28 | 39225 | 2153 | 1539648 | 80% × 4600-9800 | Kiếm Trạch |
| **Cổ Chiến Khôi Lỗi** | `co_chien_khoi_loi` | Thường | Đại Thừa | 29 | 212804 | 1337 | 4012416 | 90% × 6400-12900 | Kiếm Trạch |
| **Kiếm Linh** | `kiem_linh` | Thường | Đại Thừa | 29 | 42080 | 2800 | 1969920 | 80% × 5000-10400 | Kiếm Trạch |
| **Thiết Giáp Âm Binh** | `thiet_giap_am_binh` | Thường | Đại Thừa | 29 | 168470 | 1058 | 3176496 | 80% × 5400-11100 | Kiếm Trạch |
| **Âm Tướng** | `am_tuong` | Thường | Đại Thừa | 30 | 67102 | 4407 | 3398112 | 90% × 5600-11600 | Kiếm Trạch |
| **Cổ Chiến Khôi Tướng** | `co_chien_khoi_tuong` | Trùm | Đại Thừa | 30 | 431319 | 1849 | 17418240 | 100% × 14500-23000 | Kiếm Trạch |
| **Đoạn Thiên Chiến Hồn** | `doan_thien_chien_hon` | Trùm | Đại Thừa | 31 | 616170 | 1958 | 24883200 | 100% × 20000-32000 | Kiếm Trạch |
| **Vạn Kiếm Oán Hồn** | `van_kiem_oan_hon` | Trùm | Đại Thừa | 32 | 739403 | 1958 | 29859840 | 100% × 24000-38000 | Kiếm Trạch |
| **Ngũ Tổ Tàn Trận** | `ngu_to_tan_tran` | Trùm | Đại Thừa | 33 | 1232339 | 2175 | 49766400 | 100% × 40000-64000 | Kiếm Trạch |
| **Tàn Ảnh Âm Binh** | `tan_anh_am_binh` | Thường | Độ Kiếp | 31 | 65017 | 3479 | 8724672 | 80% × 10100-21600 | Thiên Môn Hạ |
| **Tàn Ảnh Giao** | `tan_anh_giao` | Thường | Độ Kiếp | 31 | 76490 | 4093 | 10264320 | 80% × 10600-22500 | Thiên Môn Hạ |
| **Hào Quang Linh** | `hao_quang_linh` | Thường | Độ Kiếp | 32 | 81237 | 5269 | 13001472 | 80% × 12400-25500 | Thiên Môn Hạ |
| **Tàn Ảnh Lang** | `tan_anh_lang` | Thường | Độ Kiếp | 32 | 73852 | 4790 | 11819520 | 80% × 11500-23900 | Thiên Môn Hạ |
| **Xích Ảnh Thủ** | `xich_anh_thu` | Thường | Độ Kiếp | 32 | 311233 | 1907 | 20062080 | 80% × 12900-26500 | Thiên Môn Hạ |
| **Tàn Ảnh Hạt** | `tan_anh_hat` | Thường | Độ Kiếp | 33 | 123966 | 7937 | 21461760 | 90% × 12900-26700 | Thiên Môn Hạ |
| **Tàn Bằng Lão Tổ** | `tan_bang_lao_to` | Trùm | Độ Kiếp | 34 | 973264 | 3349 | 134369280 | 100% × 46000-74000 | Thiên Môn Hạ |
| **Hổ Hoàng Tàn Hồn** | `ho_hoang_tan_hon` | Trùm | Độ Kiếp | 35 | 1297685 | 3349 | 179159040 | 100% × 57000-90000 | Thiên Môn Hạ |
| **Tàn hồn Yêu Hoàng** | `tan_hon_yeu_hoang` | Trùm | Độ Kiếp | 36 | 2162809 | 3721 | 298598400 | 100% × 92000-148000 | Thiên Môn Hạ |

## Mục 2 — Vật phẩm rơi từ quái nào

> Bảng đảo của `DROP_TABLES`: mỗi vật phẩm có trong bảng rơi một dòng (theo thứ tự `ITEMS`), liệt kê quái rơi kèm xác suất mỗi lần hạ.

| Vật phẩm | ID | Loại | Phẩm | Rơi từ |
|---|---|---|---|---|
| **Hồi Huyết Đan** | `hoi_huyet_dan` | Đan dược | Phàm phẩm | Linh Thố 8%, Hôi Lang 12%, Hắc Hổ 20%, Xích Mãng 100%, Thanh Xà 100%, Sương Hồ 10%, Linh Hư Yêu Vương 100%, Ngân Hồ 15%, Nhị Vĩ Linh Hồ 18%, Hồng Diệp Hồ 20% |
| **Hồi Linh Đan** | `hoi_linh_dan` | Đan dược | Phàm phẩm | Hôi Lang 8%, Hắc Hổ 15%, Thạch Quy 10%, Ngân Hồ 10%, Nhị Vĩ Linh Hồ 12%, Hồng Diệp Hồ 15% |
| **Tụ Khí Đan** | `tu_khi_dan` | Đan dược | Linh phẩm | Hắc Hổ 1%, Xích Mãng 30%, Thanh Xà 30%, Hắc Giao 50%, Thiên Hàn Vương 60%, Linh Hư Yêu Vương 80%, Ngọc Diện Hồ Cơ 30%, Vạn Tướng Hồ Vương 50%, Huyền Lân Xà Quân 30%, Bách Miếu Xà Vương 50%, Kim Bối Hùng 5%, Thái Nhạc Hùng 6%, U Lĩnh Hùng 4%, Kim Trảo Hổ 4%, Bạch Văn Mãnh Hổ 4%, Liệt Hổ Tướng 6%, Bạch Ngạch Hổ 5%, Thông Tý Viên 3%, Kim Cương Viên 5%, Thính Kinh Bạch Viên 5%, Bạch Mi Viên Tôn 5%, U Hùng Vương 60% |
| **Đại Hồi Huyết Đan** | `dai_hoi_huyet_dan` | Đan dược | Bảo phẩm | Sương Hồ 4%, Độc Thiềm 6%, Hắc Giao 100%, Hàn Lang 8%, Hồng Diệp Hồ 2%, Huyễn Hồ 5%, Ngũ Vĩ Yêu Hồ 8%, Cửu Vĩ Thiên Hồ 12%, Ngọc Diện Hồ Cơ 100%, Vạn Tướng Hồ Vương 100%, Thanh Lân Mãng 4%, Miếu Xà 5%, Thanh Lân Xà 4%, Bích Lân Xà 6%, Ma Xà Thủ 8%, Kim Lân Mãng 12%, Huyền Lân Xà Quân 100%, Bách Miếu Xà Vương 100%, Hùng Ấu 8%, Hắc Hùng 10%, Thiết Bì Hùng 12%, Bàn Sơn Hùng 13%, Kim Bối Hùng 15%, Thái Nhạc Hùng 16%, U Lĩnh Hùng 14%, Hổ Ấu 8%, Bạch Văn Thiếu Hổ 9%, Ban Văn Hổ 10%, Kim Trảo Hổ 12%, Bạch Văn Mãnh Hổ 13%, Liệt Hổ Tướng 16%, Bạch Ngạch Hổ 15%, Dã Viên 8%, Bạch Viên 9%, Linh Viên 10%, Thông Tý Viên 11%, Kim Cương Viên 16%, Thính Kinh Bạch Viên 13%, Bạch Mi Viên Tôn 15% |
| **Đại Hồi Linh Đan** | `dai_hoi_linh_dan` | Đan dược | Bảo phẩm | Thạch Quy 4%, Độc Thiềm 6%, Phong Nha 8%, Cốt Tượng 10%, Huyễn Hồ 4%, Ngũ Vĩ Yêu Hồ 6%, Cửu Vĩ Thiên Hồ 10%, Ngọc Diện Hồ Cơ 60%, Vạn Tướng Hồ Vương 100%, Thanh Lân Mãng 3%, Miếu Xà 4%, Thanh Lân Xà 3%, Bích Lân Xà 5%, Ma Xà Thủ 6%, Kim Lân Mãng 10%, Huyền Lân Xà Quân 60%, Bách Miếu Xà Vương 100%, Hùng Ấu 5%, Hắc Hùng 6%, Thiết Bì Hùng 7%, Bàn Sơn Hùng 8%, Kim Bối Hùng 9%, Thái Nhạc Hùng 10%, U Lĩnh Hùng 8%, Hổ Ấu 5%, Bạch Văn Thiếu Hổ 6%, Ban Văn Hổ 6%, Kim Trảo Hổ 8%, Bạch Văn Mãnh Hổ 8%, Liệt Hổ Tướng 10%, Bạch Ngạch Hổ 9%, Dã Viên 5%, Bạch Viên 6%, Linh Viên 6%, Thông Tý Viên 7%, Kim Cương Viên 10%, Thính Kinh Bạch Viên 8%, Bạch Mi Viên Tôn 9% |
| **Lông thỏ** | `long_tho` | Nguyên liệu | Phàm phẩm | Linh Thố 50% |
| **Nanh sói** | `nanh_soi` | Nguyên liệu | Phàm phẩm | Hôi Lang 45% |
| **Da hổ** | `da_ho` | Nguyên liệu | Linh phẩm | Hắc Hổ 50% |
| **Vảy mãng** | `vay_mang` | Nguyên liệu | Bảo phẩm | Xích Mãng 100%, Linh Hư Yêu Vương 100% |
| **Sương mao** | `suong_mao` | Nguyên liệu | Bảo phẩm | Sương Hồ 50% |
| **Quy giáp** | `quy_giap` | Nguyên liệu | Bảo phẩm | Thạch Quy 50% |
| **Độc nang** | `doc_nang` | Nguyên liệu | Tiên phẩm | Độc Thiềm 45%, Hắc Giao 80% |
| **Giao lân** | `giao_lan` | Nguyên liệu | Tiên phẩm | Hắc Giao 100% |
| **Hàn Lang mao** | `han_lang_mao` | Nguyên liệu | Bảo phẩm | Hàn Lang 50% |
| **Phong Nha vũ** | `phong_nha_vu` | Nguyên liệu | Bảo phẩm | Phong Nha 50% |
| **Tượng cốt** | `tuong_cot` | Nguyên liệu | Bảo phẩm | Cốt Tượng 50% |
| **Độc tước nang** | `doc_tuoc_nang` | Nguyên liệu | Bảo phẩm | Độc Tước 45%, Thiên Hàn Vương 80%, U Hùng Vương 80% |
| **Thiên Hàn châu** | `thien_han_chau` | Nguyên liệu | Thần phẩm | Thiên Hàn Vương 100%, U Hùng Vương 100% |
| **Tuyết Hùng Bì** | `hung_bi` | Nguyên liệu | Bảo phẩm | Hùng Ấu 35%, Hắc Hùng 35% |
| **Hùng Đảm** | `hung_dam` | Nguyên liệu | Bảo phẩm | Thiết Bì Hùng 30%, Bàn Sơn Hùng 30%, U Lĩnh Hùng 35% |
| **Hùng Chưởng** | `hung_chuong` | Nguyên liệu | Bảo phẩm | Kim Bối Hùng 30%, Thái Nhạc Hùng 25% |
| **Thái Nhạc Hùng Đởm** | `thai_nhac_dam` | Nguyên liệu | Tiên phẩm | Thái Nhạc Hùng 20% |
| **Hổ Bì** | `ho_bi` | Nguyên liệu | Tiên phẩm | Hổ Ấu 35%, Bạch Văn Thiếu Hổ 25% |
| **Hổ Nha** | `ho_nha` | Nguyên liệu | Tiên phẩm | Bạch Văn Thiếu Hổ 25%, Ban Văn Hổ 40% |
| **Hổ Cốt** | `ho_cot` | Nguyên liệu | Thần phẩm | Kim Trảo Hổ 20%, Bạch Văn Mãnh Hổ 25%, Liệt Hổ Tướng 35%, Bạch Ngạch Hổ 30% |
| **Viên Mao** | `vien_mao` | Nguyên liệu | Tiên phẩm | Dã Viên 35%, Bạch Viên 30% |
| **Viên Tâm Huyết** | `vien_tam_huyet` | Nguyên liệu | Tiên phẩm | Linh Viên 30%, Thông Tý Viên 25% |
| **Xuyên Bích Giác** | `xuyen_bich_giac` | Nguyên liệu | Thần phẩm | Thông Tý Viên 20%, Kim Cương Viên 35% |
| **Da Lang Hoang** | `bi_lang_hoang` | Nguyên liệu | Tiên phẩm | Dã Lang 50%, Xích Diễm Lang 45%, Thiên Lang Vương 80% |
| **Nanh Trăng** | `nanh_nguyet` | Nguyên liệu | Tiên phẩm | Hắc Phong Lang 45%, Huyết Nguyệt Lang 50%, Ngân Nguyệt Lang 30%, Lang Vương 60%, Thiên Lang Vương 80% |
| **Cốt Lang Vương** | `cot_lang_vuong` | Nguyên liệu | Tiên phẩm | Thương Nguyệt Lang 50%, Ngân Nguyệt Lang 30%, Lang Vương 80%, Thiên Lang Vương 100% |
| **Hồn Tinh Thiên Lang** | `hon_tinh_thien_lang` | Nguyên liệu | Thần phẩm | Thương Nguyệt Lang 10%, Lang Vương 30%, Thiên Lang Vương 100% |
| **Mảnh áo Liệt Dương** | `manh_ao_liet_duong` | Nguyên liệu | Tiên phẩm | Thiên Lang Vương 100% |
| **Mảnh sổ huyết trận** | `manh_so_tran` | Nguyên liệu | Tiên phẩm | Huyết Mị 30%, Huyết Ảnh 30% |
| **Mảnh bia vực sâu** | `manh_bia_vuc_sau` | Nguyên liệu | Tiên phẩm | Hải U Linh 45%, Trầm Uyên Lão Giao 60% |
| **Mảnh bia chắn cửa** | `manh_bia_chan_cua` | Nguyên liệu | Tiên phẩm | Hạt Hoàng Thủ Lăng 100% |
| **Mảnh tàn bia Đoạn Thiên** | `manh_tan_bia_kiem_trach` | Nguyên liệu | Tiên phẩm | Vạn Kiếm Oán Hồn 100%, Ngũ Tổ Tàn Trận 100% |
| **Mảnh xích phong ấn** | `manh_xich_phong_an` | Nguyên liệu | Tiên phẩm | Xích Ảnh Thủ 40%, Hổ Hoàng Tàn Hồn 100% |
| **Lá khô vẽ hình cánh cửa** | `la_kho_hinh_cua` | Nguyên liệu | Tiên phẩm | Tàn Ảnh Lang 30% |
| **Huyết Ảnh Tinh** | `huyet_anh_tinh` | Nguyên liệu | Tiên phẩm | Huyết Mị 35%, Huyết Ảnh 40%, Huyết Hải Lão Ma 80%, Huyết Ma Hộ Pháp 100% |
| **Tủy Phi Cương** | `tuy_phi_cuong` | Nguyên liệu | Tiên phẩm | Cương Thi 45%, Huyết Sát Chân Truyền 40%, Huyết Hải Lão Ma 60%, Huyết Ma Hộ Pháp 100% |
| **Gân Giao Hàn** | `gan_giao_han` | Nguyên liệu | Tiên phẩm | Hàn Giao Ấu 55%, Huyền Băng Giao 40%, Hàn Giao Hộ Vệ 35% |
| **Lân Giao Long** | `lan_giao_long` | Nguyên liệu | Tiên phẩm | Huyền Băng Giao 45%, Hàn Giao Hộ Vệ 55%, Trầm Uyên Lão Giao 80%, Long Huyết Giao Vương 80%, Giao Hoàng 100%, Ngư Nhân Thống Lĩnh 100%, Trấn Uyên Giao 100%, Hải Ca Ngư Cơ 100%, Phúc Hải Giao 100%, Giao Thủ Mộ 100% |
| **Sừng Giao Long** | `giac_giao_long` | Nguyên liệu | Tiên phẩm | Trầm Uyên Lão Giao 60%, Giao Hoàng 100%, Ngư Nhân Thống Lĩnh 100%, Trấn Uyên Giao 100%, Hải Ca Ngư Cơ 100%, Phúc Hải Giao 100%, Giao Thủ Mộ 100% |
| **Cốt Long Huyết** | `cot_long_huyet` | Nguyên liệu | Thần phẩm | Long Huyết Giao Vương 100%, Giao Hoàng 100%, Ngư Nhân Thống Lĩnh 100%, Trấn Uyên Giao 100%, Hải Ca Ngư Cơ 100%, Phúc Hải Giao 100%, Giao Thủ Mộ 100% |
| **Xác Trầm Hồ** | `xac_tram_ho` | Nguyên liệu | Tiên phẩm | Nịch Hồn 50%, Hải U Linh 45%, Thủy Thi 55% |
| **Nang Độc Hạt** | `nang_doc_hat` | Nguyên liệu | Tiên phẩm | Sa Hạt 55%, Thiết Giáp Hạt 50%, Huyết Vĩ Hạt 45%, Độc Giác Trùng 50%, Xương Rồng Tinh 30%, Hủ Cốt Thứu 45% |
| **Gai Độc Hạt Vương** | `gai_doc_hat_vuong` | Nguyên liệu | Tiên phẩm | Mê Hạt Vệ 35%, Cửu Tiết Hạt 30%, Tử Sa Hạt Vương 80%, Sa Giác Xà 40%, Quỷ Diện Chu 35% |
| **Đuôi Cửu Tiết** | `duoi_cuu_tiet` | Nguyên liệu | Tiên phẩm | Cửu Tiết Hạt 20%, Thiên Độc Hạt 25%, Tử Sa Hạt Vương 60%, Hạt Hoàng Thủ Lăng 100%, Xương Rồng Tinh 30% |
| **Tủy Tử Sa** | `tuy_tu_sa` | Nguyên liệu | Thần phẩm | Tử Sa Hạt Vương 50%, Hạt Hoàng Thủ Lăng 100% |
| **Kim Đuôi Cát** | `kim_vi_cat` | Nguyên liệu | Tiên phẩm | Thiên Độc Hạt 40%, Sa Giác Xà 30%, Hủ Cốt Thứu 40% |
| **Da Hồ Lâm Hải** | `da_ho_lam_hai` | Nguyên liệu | Linh phẩm | Ngân Hồ 40%, Nhị Vĩ Linh Hồ 40% |
| **Mật Hồ** | `mat_ho` | Nguyên liệu | Bảo phẩm | Hồng Diệp Hồ 30%, Huyễn Hồ 30% |
| **Châu Mị Hồ** | `chau_mi_ho` | Nguyên liệu | Tiên phẩm | Ngũ Vĩ Yêu Hồ 20%, Cửu Vĩ Thiên Hồ 20% |
| **Vân Tương Hồ Điệp** | `van_tuong_ho_dien` | Nguyên liệu | Thần phẩm | Vạn Tướng Hồ Vương 100% |
| **Xà Thuế** | `xa_thue` | Nguyên liệu | Linh phẩm | Thanh Lân Mãng 40%, Miếu Xà 40% |
| **Xà Đảm** | `xa_dam` | Nguyên liệu | Bảo phẩm | Bích Lân Xà 30%, Ma Xà Thủ 30% |
| **Linh Xà Châu** | `linh_xa_chau` | Nguyên liệu | Tiên phẩm | Kim Lân Mãng 20%, Huyền Lân Xà Quân 50% |
| **Xà Quân Nghịch Lân** | `xa_quan_nghich_lan` | Nguyên liệu | Thần phẩm | Bách Miếu Xà Vương 100% |
| **Tàn Kiếm Ý** | `tan_kiem_y` | Nguyên liệu | Tiên phẩm | Kiếm Linh 60%, Vạn Kiếm Oán Hồn 90% |
| **Cổ Khôi Tàn Giáp** | `co_khoi_tan_giap` | Nguyên liệu | Tiên phẩm | Cổ Chiến Khôi Binh 50%, Thiết Giáp Âm Binh 40%, Cổ Chiến Khôi Tướng 80%, Ngũ Tổ Tàn Trận 100% |
| **Cổ Khôi Hạch** | `co_khoi_hach` | Nguyên liệu | Tiên phẩm | Cổ Chiến Khôi Lỗi 45%, Đoạn Thiên Chiến Hồn 30%, Ngũ Tổ Tàn Trận 100% |
| **Hỗn Nguyên Kim Tủy** | `hon_nguyen_kim_tuy` | Nguyên liệu | Thần phẩm | Cổ Chiến Khôi Lỗi 30%, Cổ Chiến Khôi Tướng 40%, Ngũ Tổ Tàn Trận 60% |
| **Âm Binh Lệnh** | `am_binh_lenh` | Nguyên liệu | Tiên phẩm | Âm Binh 15%, Thiết Giáp Âm Binh 25%, Âm Tướng 90%, Đoạn Thiên Chiến Hồn 60% |
| **Tàn Ảnh Phách** | `tan_anh_phach` | Nguyên liệu | Tiên phẩm | Tàn Ảnh Âm Binh 50%, Tàn Ảnh Giao 50%, Tàn Ảnh Lang 55%, Tàn Ảnh Hạt 50%, Tàn Bằng Lão Tổ 60%, Hổ Hoàng Tàn Hồn 80% |
| **Khoen Xích Phong Ấn** | `khoen_xich_phong_an` | Nguyên liệu | Tiên phẩm | Xích Ảnh Thủ 70%, Tàn hồn Yêu Hoàng 100% |
| **Mảnh Hào Quang** | `manh_hao_quang` | Nguyên liệu | Tiên phẩm | Hào Quang Linh 60%, Tàn hồn Yêu Hoàng 100% |
| **Côn Bằng Tàn Vũ** | `con_bang_tan_vu` | Nguyên liệu | Thần phẩm | Tàn Bằng Lão Tổ 80%, Tàn hồn Yêu Hoàng 60% |
| **Bạch Hổ Sát Cốt** | `bach_ho_sat_cot` | Nguyên liệu | Thần phẩm | Hổ Hoàng Tàn Hồn 90%, Tàn hồn Yêu Hoàng 60% |
| **Thượng Hồi Huyết Đan** | `thuong_hoi_huyet_dan` | Đan dược | Tiên phẩm | Hàn Lang 3%, Cốt Tượng 4%, Độc Tước 5%, Thiên Hàn Vương 100%, Dã Lang 6%, Hắc Phong Lang 6%, Huyết Nguyệt Lang 7%, Xích Diễm Lang 8%, Thương Nguyệt Lang 10%, Ngân Nguyệt Lang 10%, Lang Vương 60%, Thiên Lang Vương 100%, Luyện Huyết Đệ Tử 6%, Ngạ Quỷ 6%, Cương Thi 8%, Huyết Mị 8%, Huyết Ảnh 7%, Huyết Sát Chân Truyền 10%, Huyết Hải Lão Ma 60%, Huyết Ma Hộ Pháp 100%, Hàn Giao Ấu 6%, Nịch Hồn 6%, Hải U Linh 7%, Thủy Thi 8%, Huyền Băng Giao 8%, Hàn Giao Hộ Vệ 10%, Bối Sơn Quy 5%, Hàn Sơn Quỷ 6%, Liệt Không Ưng 6%, Trấn Môn Thạch Tướng 8%, Cổ Ấn Linh 8%, Trầm Uyên Lão Giao 50%, Long Huyết Giao Vương 60%, Giao Hoàng 100%, Sa Hạt 6%, Mê Hạt Vệ 7%, Thiết Giáp Hạt 8%, Huyết Vĩ Hạt 8%, Cửu Tiết Hạt 9%, Thiên Độc Hạt 10%, Tử Sa Hạt Vương 50%, Hạt Hoàng Thủ Lăng 100%, Độc Giác Trùng 6%, Sa Giác Xà 7%, Quỷ Diện Chu 7%, Xương Rồng Tinh 8%, Hủ Cốt Thứu 10%, Âm Binh 8%, Cổ Chiến Khôi Binh 8%, Kiếm Linh 9%, Thiết Giáp Âm Binh 10%, Âm Tướng 10%, Cổ Chiến Khôi Lỗi 12%, Cổ Chiến Khôi Tướng 50%, Đoạn Thiên Chiến Hồn 60%, Vạn Kiếm Oán Hồn 60%, Ngũ Tổ Tàn Trận 100%, Tàn Ảnh Âm Binh 9%, Tàn Ảnh Giao 9%, Tàn Ảnh Lang 10%, Hào Quang Linh 10%, Xích Ảnh Thủ 12%, Tàn Ảnh Hạt 12%, Tàn Bằng Lão Tổ 50%, Hổ Hoàng Tàn Hồn 60%, Tàn hồn Yêu Hoàng 100%, Đại Thánh Viên 60%, Thính Pháp Viên Vương 100%, Bạch Sát Hổ Vương 100%, U Hùng Vương 100%, Ngư Nhân Thống Lĩnh 100%, Trấn Uyên Giao 100%, Hải Ca Ngư Cơ 100%, Phúc Hải Giao 100%, Giao Thủ Mộ 100% |
| **Thượng Hồi Linh Đan** | `thuong_hoi_linh_dan` | Đan dược | Tiên phẩm | Phong Nha 3%, Độc Tước 5%, Thiên Hàn Vương 100%, Dã Lang 5%, Hắc Phong Lang 6%, Huyết Nguyệt Lang 5%, Xích Diễm Lang 6%, Thương Nguyệt Lang 8%, Ngân Nguyệt Lang 8%, Lang Vương 50%, Thiên Lang Vương 100%, Luyện Huyết Đệ Tử 6%, Ngạ Quỷ 5%, Cương Thi 6%, Huyết Mị 6%, Huyết Ảnh 6%, Huyết Sát Chân Truyền 8%, Huyết Hải Lão Ma 50%, Huyết Ma Hộ Pháp 100%, Hàn Giao Ấu 5%, Nịch Hồn 6%, Hải U Linh 6%, Thủy Thi 6%, Huyền Băng Giao 6%, Hàn Giao Hộ Vệ 8%, Bối Sơn Quy 4%, Hàn Sơn Quỷ 5%, Liệt Không Ưng 5%, Trấn Môn Thạch Tướng 6%, Cổ Ấn Linh 6%, Trầm Uyên Lão Giao 40%, Long Huyết Giao Vương 50%, Giao Hoàng 100%, Sa Hạt 5%, Mê Hạt Vệ 6%, Thiết Giáp Hạt 6%, Huyết Vĩ Hạt 6%, Cửu Tiết Hạt 7%, Thiên Độc Hạt 8%, Tử Sa Hạt Vương 40%, Hạt Hoàng Thủ Lăng 100%, Độc Giác Trùng 5%, Sa Giác Xà 6%, Quỷ Diện Chu 6%, Xương Rồng Tinh 7%, Hủ Cốt Thứu 8%, Âm Binh 6%, Cổ Chiến Khôi Binh 6%, Kiếm Linh 7%, Thiết Giáp Âm Binh 7%, Âm Tướng 8%, Cổ Chiến Khôi Lỗi 9%, Cổ Chiến Khôi Tướng 40%, Đoạn Thiên Chiến Hồn 50%, Vạn Kiếm Oán Hồn 50%, Ngũ Tổ Tàn Trận 100%, Tàn Ảnh Âm Binh 7%, Tàn Ảnh Giao 7%, Tàn Ảnh Lang 8%, Hào Quang Linh 8%, Xích Ảnh Thủ 9%, Tàn Ảnh Hạt 9%, Tàn Bằng Lão Tổ 40%, Hổ Hoàng Tàn Hồn 50%, Tàn hồn Yêu Hoàng 100%, Đại Thánh Viên 50%, Thính Pháp Viên Vương 100%, Bạch Sát Hổ Vương 100%, U Hùng Vương 100%, Ngư Nhân Thống Lĩnh 100%, Trấn Uyên Giao 100%, Hải Ca Ngư Cơ 100%, Phúc Hải Giao 100%, Giao Thủ Mộ 100% |
| **Hỏa Vân Kiếm Pháp** | `kinh_hoa_van_kiem` | Kinh quyển | Linh phẩm | Hắc Hổ 1,2% |
| **Bôn Thạch Quyền** | `kinh_bon_thach_quyen` | Kinh quyển | Linh phẩm | Hắc Hổ 1,2% |
| **Thanh Tùng Châm Quyết** | `kinh_thanh_tung_phi_cham` | Kinh quyển | Bảo phẩm | Xích Mãng 25%, Độc Thiềm 2%, Phong Nha 2% |
| **Lạc Tuyết Kiếm Quyết** | `kinh_lac_tuyet_phan_phi` | Kinh quyển | Bảo phẩm | Sương Hồ 2%, Hàn Lang 2%, Linh Hư Yêu Vương 30% |
| **Cửu Cung Trận Quyết** | `kinh_cuu_cung_khon_sat` | Kinh quyển | Bảo phẩm | Xích Mãng 25%, Thạch Quy 2%, Cốt Tượng 2% |
| **Mê Tung Bộ** | `kinh_me_tung_bo` | Kinh quyển | Bảo phẩm | Độc Thiềm 2%, Độc Tước 2% |
| **Hàn Quang Tiễn Quyết** | `kinh_han_quang_tien` | Kinh quyển | Bảo phẩm | Hàn Lang 2%, Phong Nha 1,2% |
| **Bạch Kim Trảo** | `kinh_bach_kim_trao` | Kinh quyển | Bảo phẩm | Hàn Lang 1,5% |
| **Vân Thạch Trận Pháp** | `kinh_van_thach_tran` | Kinh quyển | Tiên phẩm | Cốt Tượng 2% |
| **Băng Hoa Loạn Quyết** | `kinh_bang_hoa_loan` | Kinh quyển | Tiên phẩm | Phong Nha 2% |
| **Liệt Hỏa Kiếm Quyết** | `kinh_liet_hoa_kiem` | Kinh quyển | Tiên phẩm | Độc Tước 1,8%, Thiên Hàn Vương 25%, U Hùng Vương 25% |
| **Vân Hành Bộ** | `kinh_van_hanh_bo` | Kinh quyển | Bảo phẩm | Cốt Tượng 1,5%, Độc Tước 1,2% |
| **Thanh Vân Kiếm Quyết** | `kinh_thanh_van_kiem_khi` | Kinh quyển | Bảo phẩm | Hắc Hổ 1% |
| **Bàn Thạch Hộ Thể Công** | `kinh_ban_thach_ho_the` | Kinh quyển | Bảo phẩm | Hắc Hổ 1% |
| **Thu Thủy Kiếm Quyết** | `kinh_thu_thuy_kiem_anh` | Kinh quyển | Bảo phẩm | Sương Hồ 1,2% |
| **Liệt Địa Quyền** | `kinh_liet_dia_nhat_quyen` | Kinh quyển | Bảo phẩm | Thạch Quy 1,2% |
| **Phân Nhạc Kiếm Quyết** | `kinh_phan_nhac_tram` | Kinh quyển | Bảo phẩm | Thạch Quy 1,2% |
| **Thanh Vân Vạn Kiếm Quyết** | `kinh_van_kiem_quy_tong` | Kinh quyển | Tiên phẩm | Phong Nha 0,8% |
| **Thực Giáp Tán** | `kinh_thuc_giap_phi_tan` | Kinh quyển | Bảo phẩm | Xích Mãng 1% |
| **Ngũ Chướng Huyền Công** | `kinh_chuong_vu_phong_lam` | Kinh quyển | Tiên phẩm | Phong Nha 0,8% |
| **Hắc Sa Độc Chưởng** | `kinh_hac_sa_doc_chuong` | Kinh quyển | Bảo phẩm | Xích Mãng 0,6%, Độc Tước 1,2% |
| **Thi Độc Âm Chưởng** | `kinh_thi_doc_am_chuong` | Kinh quyển | Bảo phẩm | Hắc Hổ 0,5% |
| **Thiềm Tô Công** | `kinh_thiem_to_cong` | Kinh quyển | Bảo phẩm | Xích Mãng 0,6%, Độc Tước 1,2% |
| **Đoạn Trường Chỉ Pháp** | `kinh_doan_truong_chi_phap` | Kinh quyển | Bảo phẩm | Độc Tước 1,2% |
| **Khô Mộc Phùng Xuân Quyết** | `kinh_kho_moc_phung_xuan_quyet` | Kinh quyển | Bảo phẩm | Độc Tước 1,2% |
| **Mạn Đà Hoa Kinh** | `kinh_man_da_hoa_kinh` | Kinh quyển | Tiên phẩm | Phong Nha 0,8% |
| **Mê Hồn Hương Quyết** | `kinh_me_hon_huong_quyet` | Kinh quyển | Bảo phẩm | Xích Mãng 0,6% |
| **Thái Hoa Quyết** | `kinh_thai_hoa_bo_nguyen` | Kinh quyển | Bảo phẩm | Xích Mãng 0,6% |
| **Huyết Cổ Bí Kinh** | `kinh_huyet_co_bi_kinh` | Kinh quyển | Bảo phẩm | Sương Hồ 0,6% |
| **Tỏa Long Thủ** | `kinh_toa_long_cam_na` | Kinh quyển | Bảo phẩm | Sương Hồ 0,6% |
| **Huyết Phược Chú** | `kinh_huyet_ti_phuoc_than` | Kinh quyển | Tiên phẩm | Hàn Lang 0,6% |
| **Vĩnh Triều Chưởng** | `kinh_no_dao_bai_khong` | Kinh quyển | Tiên phẩm | Hàn Lang 0,6% |
| **Xích Tước Phù Lục** | `kinh_xich_tuoc_phu` | Kinh quyển | Bảo phẩm | Độc Thiềm 0,5% |
| **Phượng Cầu Hoàng Quyết** | `kinh_phuong_minh_cau_hoang` | Kinh quyển | Tiên phẩm | Độc Tước 0,6% |
| **Huyết Trảo Công** | `kinh_huyet_trao_pha_mach` | Kinh quyển | Bảo phẩm | Độc Thiềm 0,6% |
| **Hồng Phấn Khô Lâu** | `kinh_bach_cot_hong_nhan` | Kinh quyển | Tiên phẩm | Phong Nha 0,6% |
| **Nhiếp Hồn Đại Pháp** | `kinh_niep_hon_doat_phat` | Kinh quyển | Tiên phẩm | Độc Tước 0,6% |
| **Huyết Diễm Ma Trảo** | `kinh_ma_trao_phe_huyet` | Kinh quyển | Bảo phẩm | Xích Mãng 0,6% |
| **Hàng Ma Chưởng** | `kinh_phat_hoa_hang_ma` | Kinh quyển | Bảo phẩm | Thạch Quy 0,5% |
| **Huyết Mang Kinh** | `kinh_huyet_mang_pha_giap` | Kinh quyển | Tiên phẩm | Phong Nha 0,5% |
| **Hàn Băng Chưởng** | `kinh_han_bang_nhat_chuong` | Kinh quyển | Bảo phẩm | Hắc Hổ 0,35% |
| **Minh Ảnh Chưởng** | `kinh_minh_anh_phuc_chuong` | Kinh quyển | Bảo phẩm | Hắc Hổ 0,35% |
| **Điện Mâu Quyết** | `kinh_loi_dinh_nhat_miet` | Kinh quyển | Bảo phẩm | Thạch Quy 0,5% |
| **Hồi Phong Chưởng** | `kinh_hoi_phong_lien_chuong` | Kinh quyển | Bảo phẩm | Sương Hồ 0,5% |
| **Thiên La Lôi Trận** | `kinh_thien_la_loi_cam` | Kinh quyển | Tiên phẩm | Phong Nha 0,6% |
| **Chưởng Tâm Lôi** | `kinh_chuong_tam_loi_bao` | Kinh quyển | Tiên phẩm | Phong Nha 0,6% |
| **Vạn Thú Triều Phong** | `kinh_bach_thu_khieu_phong` | Kinh quyển | Tiên phẩm | Phong Nha 0,6% |
| **Minh Vũ Kiếm Quyết** | `kinh_minh_vu_lac_hon` | Kinh quyển | Tiên phẩm | Hàn Lang 0,6% |
| **Sư Tử Hống** | `kinh_su_tu_hong` | Kinh quyển | Bảo phẩm | Xích Mãng 0,6% |
| **Cầm Long Thủ** | `kinh_cam_long_khau` | Kinh quyển | Bảo phẩm | Xích Mãng 0,6% |
| **Hóa Huyết Đại Pháp** | `kinh_hoa_huyet_phe_nguyen` | Kinh quyển | Bảo phẩm | Độc Thiềm 0,5% |
| **Long Tượng Bá Thể** | `kinh_long_tuong_ho_the` | Kinh quyển | Tiên phẩm | Cốt Tượng 0,6% |
| **Lôi Hỏa Phá Tà Chưởng** | `kinh_loi_hoa_pha_ta_chuong` | Kinh quyển | Bảo phẩm | Xích Mãng 0,6% |
| **Chấn Hồn Lôi Pháp** | `kinh_chan_hon_loi_phap` | Kinh quyển | Tiên phẩm | Phong Nha 0,6% |
| **Tịch Dạ Kiếm Quyết** | `kinh_tich_da_phan_anh` | Kinh quyển | Bảo phẩm | Hắc Hổ 0,35% |
| **Thực Phách Trảo** | `kinh_thuc_phat_am_trao` | Kinh quyển | Bảo phẩm | Sương Hồ 0,5% |
| **Khô Mạch Chỉ** | `kinh_kho_mach_dan_luu` | Kinh quyển | Tiên phẩm | Hàn Lang 0,5% |
| **Quỷ Phong Quyết** | `kinh_am_phong_quyen_hon` | Kinh quyển | Bảo phẩm | Thạch Quy 0,5% |
| **Giao Cân Cung** | `kinh_giao_can_cung` | Kinh quyển | Bảo phẩm | Xích Mãng 0,6% |
| **Hàn Sương Tỏa** | `kinh_han_suong_toa` | Kinh quyển | Bảo phẩm | Sương Hồ 0,6% |
| **Băng Phách Thần Châm** | `kinh_bang_phach_than_cham` | Kinh quyển | Tiên phẩm | Hàn Lang 0,6% |
| **Lôi Âm Ấn** | `kinh_loi_am_an` | Kinh quyển | Bảo phẩm | Xích Mãng 0,6% |
| **Tử Điện Thoa** | `kinh_tu_dien_thoa` | Kinh quyển | Bảo phẩm | Sương Hồ 0,6% |
| **Hàn Thi Chưởng** | `kinh_han_thi_chuong` | Kinh quyển | Tiên phẩm | Thiên Hàn Vương 0,6% |
| **Băng Tiễn Quyết** | `kinh_bang_tien_vu` | Kinh quyển | Bảo phẩm | Hắc Giao 0,6% |
| **Hàn Tiêm Kinh** | `kinh_han_tiem_phuc` | Kinh quyển | Bảo phẩm | Xích Mãng 0,6% |
| **Phong Lâm Quyết** | `kinh_phong_lam_phuc` | Kinh quyển | Bảo phẩm | Xích Mãng 0,6% |
| **Cuồng Phong Quyết** | `kinh_cuong_phong_vu` | Kinh quyển | Bảo phẩm | Hắc Giao 0,6% |
| **Phong Huyền Kinh** | `kinh_phong_huyen_hao` | Kinh quyển | Tiên phẩm | U Hùng Vương 0,6% |
| **Thanh Minh Phong Kinh** | `kinh_thanh_minh_phong_kinh` | Kinh quyển | Tiên phẩm | Hắc Phong Lang 0,8% |
| **Cửu U Hàn Ma Kinh** | `kinh_cuu_u_han_ma_kinh` | Kinh quyển | Tiên phẩm | Huyết Nguyệt Lang 0,8% |
| **Cửu Thiên Cương Phong** | `kinh_cuu_thien_cuong_phong` | Kinh quyển | Tiên phẩm | Nịch Hồn 0,8% |
| **Độc Đằng Phục Kinh** | `kinh_doc_dang_phuc` | Kinh quyển | Bảo phẩm | Hắc Hổ 0,8% |
| **Tam Liên Kiếm Quyết** | `kinh_phi_kiem_tam_lien` | Kinh quyển | Bảo phẩm | Sương Hồ 0,8% |
| **Liệt Diễm Trận Đồ** | `kinh_liet_diem_tran` | Kinh quyển | Bảo phẩm | Độc Thiềm 0,8% |
| **Liên Châu Lôi Kinh** | `kinh_loi_lien_chau` | Kinh quyển | Bảo phẩm | Thạch Quy 0,8% |
| **Hồn Phiên Trận Kinh** | `kinh_hon_phien_tuong` | Kinh quyển | Tiên phẩm | Hàn Lang 0,6% |
| **Phá Sơn Quyền Kinh** | `kinh_pha_son_nhat_kich` | Kinh quyển | Tiên phẩm | Cốt Tượng 0,6% |
| **Xích Luyện Ma Đao** | `kinh_xich_luyen_doan_hon` | Kinh quyển | Tiên phẩm | Huyết Nguyệt Lang 0,6%, Xích Diễm Lang 1%, Lang Vương 5%, Thiên Lang Vương 20% |
| **Tâm Kiếm Quyết** | `kinh_tam_kiem_vo_hinh` | Kinh quyển | Tiên phẩm | Thương Nguyệt Lang 0,6%, Ngân Nguyệt Lang 1%, Thiên Lang Vương 20% |
| **Thái Sơn Áp Đỉnh** | `kinh_thai_son_ap_dinh` | Kinh quyển | Tiên phẩm | Thương Nguyệt Lang 1,2%, Thiên Lang Vương 20% |
| **Thôn Huyết Ma Chưởng** | `kinh_huyet_ma_thon_thien` | Kinh quyển | Tiên phẩm | Huyết Mị 1%, Huyết Sát Chân Truyền 0,6%, Huyết Ma Hộ Pháp 20% |
| **Phần Thi Quyết** | `kinh_am_hoa_thieu_cot` | Kinh quyển | Tiên phẩm | Cương Thi 0,8%, Huyết Ma Hộ Pháp 20% |
| **Huyết Lao Ma Công** | `kinh_huyet_lao_khon_thien` | Kinh quyển | Tiên phẩm | Huyết Hải Lão Ma 30%, Huyết Ma Hộ Pháp 20% |
| **Thái Âm Hàn Kinh** | `kinh_thai_am_han_vuc` | Kinh quyển | Tiên phẩm | Huyền Băng Giao 0,8%, Giao Hoàng 25% |
| **Cửu Minh Chân Kinh** | `kinh_cuu_minh_truy_hon` | Kinh quyển | Tiên phẩm | Nịch Hồn 0,8%, Hải U Linh 1% |
| **Quy Xà Chân Kinh** | `kinh_quy_xa_ho_the` | Kinh quyển | Tiên phẩm | Trầm Uyên Lão Giao 20%, Long Huyết Giao Vương 20% |
| **Ám Nguyệt Quyết** | `kinh_am_nguyet_phuoc_hon` | Kinh quyển | Tiên phẩm | Thủy Thi 0,8%, Giao Hoàng 20% |
| **Hạt Độc Phổ** | `kinh_doc_hoa_khai_no` | Kinh quyển | Tiên phẩm | Thiên Độc Hạt 0,8%, Tử Sa Hạt Vương 20%, Hạt Hoàng Thủ Lăng 25% |
| **Sa Phong Quyết** | `kinh_bao_cat_phong_toa` | Kinh quyển | Tiên phẩm | Cửu Tiết Hạt 1%, Hạt Hoàng Thủ Lăng 20% |
| **Cát Giáp Quyết** | `kinh_giap_cat_ho_the` | Kinh quyển | Tiên phẩm | Cửu Tiết Hạt 0,6%, Tử Sa Hạt Vương 20% |
| **Quy Phong Kiếm Phổ** | `kinh_van_kiem_quy_phong` | Kinh quyển | Tiên phẩm | Kiếm Linh 1%, Cổ Chiến Khôi Tướng 20%, Vạn Kiếm Oán Hồn 20%, Ngũ Tổ Tàn Trận 25% |
| **Khôi Giáp Quyết** | `kinh_khoi_loi_ho_phap` | Kinh quyển | Tiên phẩm | Cổ Chiến Khôi Binh 0,6%, Cổ Chiến Khôi Lỗi 0,8%, Cổ Chiến Khôi Tướng 20%, Đoạn Thiên Chiến Hồn 20% |
| **Âm Khóa Trận Đồ** | `kinh_am_binh_khoa_tran` | Kinh quyển | Tiên phẩm | Thiết Giáp Âm Binh 0,6%, Âm Tướng 0,8%, Đoạn Thiên Chiến Hồn 20%, Vạn Kiếm Oán Hồn 20%, Ngũ Tổ Tàn Trận 20% |
| **Xích Ấn Chú Thư** | `kinh_xich_phong_an_toa` | Kinh quyển | Tiên phẩm | Tàn Ảnh Giao 0,6%, Xích Ảnh Thủ 1%, Hổ Hoàng Tàn Hồn 20%, Tàn hồn Yêu Hoàng 25% |
| **Quang Chiếu Quyết** | `kinh_hao_quang_chieu_the` | Kinh quyển | Tiên phẩm | Hào Quang Linh 1%, Tàn Bằng Lão Tổ 20%, Tàn hồn Yêu Hoàng 20% |
| **Kiếp Lôi Chân Kinh** | `kinh_loi_kiep_giang_the` | Kinh quyển | Tiên phẩm | Tàn Ảnh Lang 0,6%, Tàn Ảnh Hạt 0,8%, Tàn Bằng Lão Tổ 20%, Hổ Hoàng Tàn Hồn 20% |
| **Băng Cơ Ngọc Cốt** | `kinh_bang_co_ngoc_cot` | Kinh quyển | Bảo phẩm | Xích Mãng 0,6% |
| **Hàn Phách Chú** | `kinh_han_phach_chu` | Kinh quyển | Bảo phẩm | Xích Mãng 0,6% |
| **Câu Hồn Tỏa** | `kinh_cau_hon_toa` | Kinh quyển | Bảo phẩm | Xích Mãng 0,6% |
| **Khô Hồn Chưởng** | `kinh_kho_hon_an_than` | Kinh quyển | Tiên phẩm | Huyết Ảnh 0,8% |
| **Cửu Tiêu Ngự Lôi Quyết** | `kinh_cuu_tieu_than_loi` | Kinh quyển | Tiên phẩm | Xích Diễm Lang 0,8% |
| **Phần Thiên Chân Hỏa** | `kinh_phan_thien_liet_diem` | Kinh quyển | Tiên phẩm | Hàn Giao Ấu 0,8% |
| **Huyết Sơn Ma Thân** | `kinh_huyet_son_bat_dong` | Kinh quyển | Tiên phẩm | Nịch Hồn 0,8% |
| **Thi Hống Công** | `kinh_thi_hong_chan_hon` | Kinh quyển | Tiên phẩm | Hải U Linh 0,8% |
| **Tử Trúc Kiếm Kinh** | `kinh_tu_truc_phi_diep` | Kinh quyển | Tiên phẩm | Dã Lang 0,8% |
| **Khô Vinh Vạn Mộc Kinh** | `kinh_kho_vinh_nhat_niem` | Kinh quyển | Tiên phẩm | Thủy Thi 0,8% |
| **Thiên Lôi Chính Pháp** | `kinh_thien_loi_cuu_giang` | Kinh quyển | Tiên phẩm | Huyền Băng Giao 0,8% |
| **Vạn Hồn Chú** | `kinh_van_hon_chu` | Kinh quyển | Tiên phẩm | Bạch Văn Thiếu Hổ 0,8% |
| **Khai Thiên Quyền** | `kinh_khai_thien_quyen` | Kinh quyển | Tiên phẩm | Hàn Giao Hộ Vệ 0,8% |
| **Huyền Hồn Kinh** | `kinh_huyen_hon_tru_mo` | Kinh quyển | Tiên phẩm | Mê Hạt Vệ 0,8% |
| **Hư Mộ Kinh** | `kinh_vong_xuyen_hu_mo` | Kinh quyển | Tiên phẩm | Kiếm Linh 0,8% |
| **Minh Không Quyết** | `kinh_minh_khong_miet_hon` | Kinh quyển | Tiên phẩm | Hào Quang Linh 0,8% |
| **Trứng Bạch Linh Hồ** | `trung_bach_linh_ho` | Nguyên liệu | Linh phẩm | Linh Thố 0,15% |
| **Trứng Kim Mao Thử** | `trung_kim_mao_thu` | Nguyên liệu | Linh phẩm | Hôi Lang 0,1% |
| **Trứng Ngân Nguyệt Lang** | `trung_ngan_nguyet_au_lang` | Nguyên liệu | Linh phẩm | Hôi Lang 0,08% |
| **Trứng Bạch Văn Hổ** | `trung_bach_van_au_ho` | Nguyên liệu | Linh phẩm | Hắc Hổ 0,1% |
| **Trứng Thanh Ngọc Linh Xà** | `trung_thanh_ngoc_linh_xa` | Nguyên liệu | Linh phẩm | Xích Mãng 0,5% |

## Mục 3 — Sách chiêu rơi từ đâu, và soát luật bậc quái

> Luật (`AGENTS.md`, mục Chiêu thức; `shared/src/book-drop-realm.test.ts`): sách chiêu KHÔNG được rơi từ quái bậc THẤP hơn cảnh giới yêu cầu của chiêu; chiêu độ hiếm >= 2 cần ít nhất một nơi rơi cùng bậc hoặc hơn đúng một bậc. Mỗi nơi rơi ghi `quái [bậc quái] xác suất`.

| Sách | Chiêu | Cảnh giới chiêu | Phẩm | Rơi từ |
|---|---|---|---|---|
| **Bôn Thạch Quyền** | Bôn Thạch Quyền (`bon_thach_quyen`) | Luyện Khí | Linh phẩm | Hắc Hổ [Trúc Cơ] 1,2% |
| **Hỏa Vân Kiếm Pháp** | Hỏa Vân Kiếm (`hoa_van_kiem`) | Luyện Khí | Linh phẩm | Hắc Hổ [Trúc Cơ] 1,2% |
| **Bàn Thạch Hộ Thể Công** | Bàn Thạch Hộ Thể (`ban_thach_ho_the`) | Trúc Cơ | Bảo phẩm | Hắc Hổ [Trúc Cơ] 1% |
| **Băng Cơ Ngọc Cốt** | Băng Cơ Hộ Thể (`bang_co_ngoc_cot`) | Trúc Cơ | Bảo phẩm | Xích Mãng [Trúc Cơ] 0,6% |
| **Câu Hồn Tỏa** | Hàn Tỏa Câu Hồn (`cau_hon_toa`) | Trúc Cơ | Bảo phẩm | Xích Mãng [Trúc Cơ] 0,6% |
| **Cửu Cung Trận Quyết** | Cửu Cung Khốn Sát (`cuu_cung_khon_sat`) | Trúc Cơ | Bảo phẩm | Xích Mãng [Trúc Cơ] 25%; Thạch Quy [Kim Đan] 2%; Cốt Tượng [Nguyên Anh] 2% |
| **Độc Đằng Phục Kinh** | Độc Đằng Phục (`doc_dang_phuc`) | Trúc Cơ | Bảo phẩm | Hắc Hổ [Trúc Cơ] 0,8% |
| **Giao Cân Cung** | Hàn Giao Tiễn (`giao_can_cung`) | Trúc Cơ | Bảo phẩm | Xích Mãng [Trúc Cơ] 0,6% |
| **Hắc Sa Độc Chưởng** | Hắc Sa Chưởng (`hac_sa_doc_chuong`) | Trúc Cơ | Bảo phẩm | Xích Mãng [Trúc Cơ] 0,6%; Độc Tước [Nguyên Anh] 1,2% |
| **Hàn Băng Chưởng** | Hàn Băng Nhất Chưởng (`han_bang_nhat_chuong`) | Trúc Cơ | Bảo phẩm | Hắc Hổ [Trúc Cơ] 0,35% |
| **Hàn Phách Chú** | Hàn Phách Tỏa Âm (`han_phach_chu`) | Trúc Cơ | Bảo phẩm | Xích Mãng [Trúc Cơ] 0,6% |
| **Hàn Tiêm Kinh** | Hàn Tiêm Phục (`han_tiem_phuc`) | Trúc Cơ | Bảo phẩm | Xích Mãng [Trúc Cơ] 0,6% |
| **Lạc Tuyết Kiếm Quyết** | Lạc Tuyết Phân Phi (`lac_tuyet_phan_phi`) | Trúc Cơ | Bảo phẩm | Sương Hồ [Kim Đan] 2%; Hàn Lang [Nguyên Anh] 2%; Linh Hư Yêu Vương [Trúc Cơ] 30% |
| **Lôi Âm Ấn** | Lôi Âm (`loi_am_an`) | Trúc Cơ | Bảo phẩm | Xích Mãng [Trúc Cơ] 0,6% |
| **Lôi Hỏa Phá Tà Chưởng** | Lôi Hỏa Chưởng (`loi_hoa_pha_ta_chuong`) | Trúc Cơ | Bảo phẩm | Xích Mãng [Trúc Cơ] 0,6% |
| **Huyết Diễm Ma Trảo** | Ma Trảo Phệ Huyết (`ma_trao_phe_huyet`) | Trúc Cơ | Bảo phẩm | Xích Mãng [Trúc Cơ] 0,6% |
| **Mê Hồn Hương Quyết** | Mê Hồn Hương (`me_hon_huong_quyet`) | Trúc Cơ | Bảo phẩm | Xích Mãng [Trúc Cơ] 0,6% |
| **Mê Tung Bộ** | Mê Tung Bộ (`me_tung_bo`) | Trúc Cơ | Bảo phẩm | Độc Thiềm [Kim Đan] 2%; Độc Tước [Nguyên Anh] 2% |
| **Minh Ảnh Chưởng** | Minh Ảnh Phúc Chưởng (`minh_anh_phuc_chuong`) | Trúc Cơ | Bảo phẩm | Hắc Hổ [Trúc Cơ] 0,35% |
| **Phong Lâm Quyết** | Phong Lâm Phục (`phong_lam_phuc`) | Trúc Cơ | Bảo phẩm | Xích Mãng [Trúc Cơ] 0,6% |
| **Sư Tử Hống** | Sư Tử Hống (`su_tu_hong`) | Trúc Cơ | Bảo phẩm | Xích Mãng [Trúc Cơ] 0,6% |
| **Thái Hoa Quyết** | Thái Hoa Bổ Nguyên (`thai_hoa_bo_nguyen`) | Trúc Cơ | Bảo phẩm | Xích Mãng [Trúc Cơ] 0,6% |
| **Thanh Tùng Châm Quyết** | Thanh Tùng Phi Châm (`thanh_tung_phi_cham`) | Trúc Cơ | Bảo phẩm | Xích Mãng [Trúc Cơ] 25%; Độc Thiềm [Kim Đan] 2%; Phong Nha [Nguyên Anh] 2% |
| **Thanh Vân Kiếm Quyết** | Thanh Vân Kiếm Khí (`thanh_van_kiem_khi`) | Trúc Cơ | Bảo phẩm | Hắc Hổ [Trúc Cơ] 1% |
| **Thi Độc Âm Chưởng** | Âm Thi Độc Chưởng (`thi_doc_am_chuong`) | Trúc Cơ | Bảo phẩm | Hắc Hổ [Trúc Cơ] 0,5% |
| **Thiềm Tô Công** | Thiềm Tô Liệu Thương (`thiem_to_cong`) | Trúc Cơ | Bảo phẩm | Xích Mãng [Trúc Cơ] 0,6%; Độc Tước [Nguyên Anh] 1,2% |
| **Thực Giáp Tán** | Thực Giáp Phi Tán (`thuc_giap_phi_tan`) | Trúc Cơ | Bảo phẩm | Xích Mãng [Trúc Cơ] 1% |
| **Tịch Dạ Kiếm Quyết** | Tịch Dạ Phân Ảnh (`tich_da_phan_anh`) | Trúc Cơ | Bảo phẩm | Hắc Hổ [Trúc Cơ] 0,35% |
| **Cầm Long Thủ** | Cầm Long Khấu (`cam_long_khau`) | Trúc Cơ | Bảo phẩm | Xích Mãng [Trúc Cơ] 0,6% |
| **Quỷ Phong Quyết** | Âm Phong Quyển Hồn (`am_phong_quyen_hon`) | Kim Đan | Bảo phẩm | Thạch Quy [Kim Đan] 0,5% |
| **Băng Tiễn Quyết** | Băng Tiễn Vũ (`bang_tien_vu`) | Kim Đan | Bảo phẩm | Hắc Giao [Kim Đan] 0,6% |
| **Cuồng Phong Quyết** | Cuồng Phong Vũ (`cuong_phong_vu`) | Kim Đan | Bảo phẩm | Hắc Giao [Kim Đan] 0,6% |
| **Đoạn Trường Chỉ Pháp** | Đoạn Trường Chỉ (`doan_truong_chi_phap`) | Kim Đan | Bảo phẩm | Độc Tước [Nguyên Anh] 1,2% |
| **Hàn Sương Tỏa** | Hàn Sương Phong Mạch (`han_suong_toa`) | Kim Đan | Bảo phẩm | Sương Hồ [Kim Đan] 0,6% |
| **Hồi Phong Chưởng** | Hồi Phong Liên Chưởng (`hoi_phong_lien_chuong`) | Kim Đan | Bảo phẩm | Sương Hồ [Kim Đan] 0,5% |
| **Huyết Cổ Bí Kinh** | Cổ Nhập Huyết Mạch (`huyet_co_bi_kinh`) | Kim Đan | Bảo phẩm | Sương Hồ [Kim Đan] 0,6% |
| **Huyết Trảo Công** | Huyết Trảo Phá Mạch (`huyet_trao_pha_mach`) | Kim Đan | Bảo phẩm | Độc Thiềm [Kim Đan] 0,6% |
| **Khô Mộc Phùng Xuân Quyết** | Khô Mộc Phùng Xuân (`kho_moc_phung_xuan_quyet`) | Kim Đan | Bảo phẩm | Độc Tước [Nguyên Anh] 1,2% |
| **Liệt Địa Quyền** | Liệt Địa Nhất Quyền (`liet_dia_nhat_quyen`) | Kim Đan | Bảo phẩm | Thạch Quy [Kim Đan] 1,2% |
| **Liệt Diễm Trận Đồ** | Liệt Diễm Trận (`liet_diem_tran`) | Kim Đan | Bảo phẩm | Độc Thiềm [Kim Đan] 0,8% |
| **Điện Mâu Quyết** | Lôi Đình Nhất Miết (`loi_dinh_nhat_miet`) | Kim Đan | Bảo phẩm | Thạch Quy [Kim Đan] 0,5% |
| **Liên Châu Lôi Kinh** | Liên Châu Lôi (`loi_lien_chau`) | Kim Đan | Bảo phẩm | Thạch Quy [Kim Đan] 0,8% |
| **Phân Nhạc Kiếm Quyết** | Phân Nhạc Trảm (`phan_nhac_tram`) | Kim Đan | Bảo phẩm | Thạch Quy [Kim Đan] 1,2% |
| **Hàng Ma Chưởng** | Phật Hỏa Hàng Ma (`phat_hoa_hang_ma`) | Kim Đan | Bảo phẩm | Thạch Quy [Kim Đan] 0,5% |
| **Tam Liên Kiếm Quyết** | Phi Kiếm Tam Liên (`phi_kiem_tam_lien`) | Kim Đan | Bảo phẩm | Sương Hồ [Kim Đan] 0,8% |
| **Thu Thủy Kiếm Quyết** | Thu Thủy Kiếm Ảnh (`thu_thuy_kiem_anh`) | Kim Đan | Bảo phẩm | Sương Hồ [Kim Đan] 1,2% |
| **Thực Phách Trảo** | Thực Phách Âm Trảo (`thuc_phat_am_trao`) | Kim Đan | Bảo phẩm | Sương Hồ [Kim Đan] 0,5% |
| **Tỏa Long Thủ** | Tỏa Long Cầm Nã (`toa_long_cam_na`) | Kim Đan | Bảo phẩm | Sương Hồ [Kim Đan] 0,6% |
| **Tử Điện Thoa** | Tử Điện Xuyên Vân (`tu_dien_thoa`) | Kim Đan | Bảo phẩm | Sương Hồ [Kim Đan] 0,6% |
| **Xích Tước Phù Lục** | Xích Tước Phù (`xich_tuoc_phu`) | Kim Đan | Bảo phẩm | Độc Thiềm [Kim Đan] 0,5% |
| **Hóa Huyết Đại Pháp** | Hóa Huyết Phệ Nguyên (`hoa_huyet_phe_nguyen`) | Kim Đan | Bảo phẩm | Độc Thiềm [Kim Đan] 0,5% |
| **Hồng Phấn Khô Lâu** | Bạch Cốt Hồng Nhan (`bach_cot_hong_nhan`) | Nguyên Anh | Tiên phẩm | Phong Nha [Nguyên Anh] 0,6% |
| **Bạch Kim Trảo** | Bạch Kim Trảo (`bach_kim_trao`) | Nguyên Anh | Bảo phẩm | Hàn Lang [Nguyên Anh] 1,5% |
| **Băng Phách Thần Châm** | Băng Phách Xuyên Tâm (`bang_phach_than_cham`) | Nguyên Anh | Tiên phẩm | Hàn Lang [Nguyên Anh] 0,6% |
| **Chấn Hồn Lôi Pháp** | Âm Lôi Chấn Hồn (`chan_hon_loi_phap`) | Nguyên Anh | Tiên phẩm | Phong Nha [Nguyên Anh] 0,6% |
| **Ngũ Chướng Huyền Công** | Chướng Vụ Phong Lâm (`chuong_vu_phong_lam`) | Nguyên Anh | Tiên phẩm | Phong Nha [Nguyên Anh] 0,8% |
| **Hàn Quang Tiễn Quyết** | Hàn Quang Tiễn (`han_quang_tien`) | Nguyên Anh | Bảo phẩm | Hàn Lang [Nguyên Anh] 2%; Phong Nha [Nguyên Anh] 1,2% |
| **Hàn Thi Chưởng** | Hàn Thi Tỏa Mạch (`han_thi_chuong`) | Nguyên Anh | Tiên phẩm | Thiên Hàn Vương [Nguyên Anh] 0,6% |
| **Hồn Phiên Trận Kinh** | Hồn Phiên Tượng (`hon_phien_tuong`) | Nguyên Anh | Tiên phẩm | Hàn Lang [Nguyên Anh] 0,6% |
| **Huyết Mang Kinh** | Huyết Mang Phá Giáp (`huyet_mang_pha_giap`) | Nguyên Anh | Tiên phẩm | Phong Nha [Nguyên Anh] 0,5% |
| **Huyết Phược Chú** | Huyết Ti Phược Thân (`huyet_ti_phuoc_than`) | Nguyên Anh | Tiên phẩm | Hàn Lang [Nguyên Anh] 0,6% |
| **Khô Mạch Chỉ** | Khô Mạch Đoạn Lưu (`kho_mach_dan_luu`) | Nguyên Anh | Tiên phẩm | Hàn Lang [Nguyên Anh] 0,5% |
| **Mạn Đà Hoa Kinh** | Mạn Đà Hoa Vũ (`man_da_hoa_kinh`) | Nguyên Anh | Tiên phẩm | Phong Nha [Nguyên Anh] 0,8% |
| **Minh Vũ Kiếm Quyết** | Minh Vũ Lạc Hồn (`minh_vu_lac_hon`) | Nguyên Anh | Tiên phẩm | Hàn Lang [Nguyên Anh] 0,6% |
| **Nhiếp Hồn Đại Pháp** | Nhiếp Hồn Đoạt Phách (`niep_hon_doat_phat`) | Nguyên Anh | Tiên phẩm | Độc Tước [Nguyên Anh] 0,6% |
| **Vĩnh Triều Chưởng** | Nộ Đào Bài Không (`no_dao_bai_khong`) | Nguyên Anh | Tiên phẩm | Hàn Lang [Nguyên Anh] 0,6% |
| **Phá Sơn Quyền Kinh** | Phá Sơn Nhất Kích (`pha_son_nhat_kich`) | Nguyên Anh | Tiên phẩm | Cốt Tượng [Nguyên Anh] 0,6% |
| **Phong Huyền Kinh** | Phong Huyền Hào (`phong_huyen_hao`) | Nguyên Anh | Tiên phẩm | U Hùng Vương [Nguyên Anh] 0,6% |
| **Thiên La Lôi Trận** | Thiên La Lôi Cấm (`thien_la_loi_cam`) | Nguyên Anh | Tiên phẩm | Phong Nha [Nguyên Anh] 0,6% |
| **Băng Hoa Loạn Quyết** | Băng Hoa Loạn (`bang_hoa_loan`) | Nguyên Anh | Tiên phẩm | Phong Nha [Nguyên Anh] 2% |
| **Chưởng Tâm Lôi** | Chưởng Tâm Lôi Bạo (`chuong_tam_loi_bao`) | Nguyên Anh | Tiên phẩm | Phong Nha [Nguyên Anh] 0,6% |
| **Long Tượng Bá Thể** | Long Tượng Hộ Thể (`long_tuong_ho_the`) | Nguyên Anh | Tiên phẩm | Cốt Tượng [Nguyên Anh] 0,6% |
| **Phượng Cầu Hoàng Quyết** | Phượng Minh Cầu Hoàng (`phuong_minh_cau_hoang`) | Nguyên Anh | Tiên phẩm | Độc Tước [Nguyên Anh] 0,6% |
| **Thanh Vân Vạn Kiếm Quyết** | Vạn Kiếm Quy Tông (`van_kiem_quy_tong`) | Nguyên Anh | Tiên phẩm | Phong Nha [Nguyên Anh] 0,8% |
| **Vân Thạch Trận Pháp** | Vân Thạch Trận (`van_thach_tran`) | Nguyên Anh | Tiên phẩm | Cốt Tượng [Nguyên Anh] 2% |
| **Vạn Thú Triều Phong** | Bách Thú Khiếu Phong (`bach_thu_khieu_phong`) | Nguyên Anh | Tiên phẩm | Phong Nha [Nguyên Anh] 0,6% |
| **Liệt Hỏa Kiếm Quyết** | Liệt Hỏa Kiếm (`liet_hoa_kiem`) | Nguyên Anh | Tiên phẩm | Độc Tước [Nguyên Anh] 1,8%; Thiên Hàn Vương [Nguyên Anh] 25%; U Hùng Vương [Nguyên Anh] 25% |
| **Vân Hành Bộ** | Vân Hành Bộ (`van_hanh_bo`) | Nguyên Anh | Bảo phẩm | Cốt Tượng [Nguyên Anh] 1,5%; Độc Tước [Nguyên Anh] 1,2% |
| **Phần Thi Quyết** | Âm Hỏa Thiêu Cốt (`am_hoa_thieu_cot`) | Hóa Thần | Tiên phẩm | Cương Thi [Hóa Thần] 0,8%; Huyết Ma Hộ Pháp [Hóa Thần] 20% |
| **Cửu Tiêu Ngự Lôi Quyết** | Cửu Tiêu Thần Lôi (`cuu_tieu_than_loi`) | Hóa Thần | Tiên phẩm | Xích Diễm Lang [Hóa Thần] 0,8% |
| **Cửu U Hàn Ma Kinh** | Cửu U Hàn Ma Vực (`cuu_u_han_ma_kinh`) | Hóa Thần | Tiên phẩm | Huyết Nguyệt Lang [Hóa Thần] 0,8% |
| **Huyết Lao Ma Công** | Huyết Lao Khốn Thiên (`huyet_lao_khon_thien`) | Hóa Thần | Tiên phẩm | Huyết Hải Lão Ma [Hóa Thần] 30%; Huyết Ma Hộ Pháp [Hóa Thần] 20% |
| **Thôn Huyết Ma Chưởng** | Huyết Ma Thôn Thiên (`huyet_ma_thon_thien`) | Hóa Thần | Tiên phẩm | Huyết Mị [Hóa Thần] 1%; Huyết Sát Chân Truyền [Hóa Thần] 0,6%; Huyết Ma Hộ Pháp [Hóa Thần] 20% |
| **Khô Hồn Chưởng** | Khô Hồn Ấn Thân (`kho_hon_an_than`) | Hóa Thần | Tiên phẩm | Huyết Ảnh [Hóa Thần] 0,8% |
| **Tâm Kiếm Quyết** | Tâm Kiếm Vô Hình (`tam_kiem_vo_hinh`) | Hóa Thần | Tiên phẩm | Thương Nguyệt Lang [Hóa Thần] 0,6%; Ngân Nguyệt Lang [Hóa Thần] 1%; Thiên Lang Vương [Hóa Thần] 20% |
| **Thái Sơn Áp Đỉnh** | Thái Sơn Áp Đỉnh (`thai_son_ap_dinh`) | Hóa Thần | Tiên phẩm | Thương Nguyệt Lang [Hóa Thần] 1,2%; Thiên Lang Vương [Hóa Thần] 20% |
| **Thanh Minh Phong Kinh** | Thanh Minh Phong Vũ (`thanh_minh_phong_kinh`) | Hóa Thần | Tiên phẩm | Hắc Phong Lang [Hóa Thần] 0,8% |
| **Tử Trúc Kiếm Kinh** | Tử Trúc Phi Diệp (`tu_truc_phi_diep`) | Hóa Thần | Tiên phẩm | Dã Lang [Hóa Thần] 0,8% |
| **Vạn Hồn Chú** | Oán Hồn Xuy Phong (`van_hon_chu`) | Hóa Thần | Tiên phẩm | Bạch Văn Thiếu Hổ [Hóa Thần] 0,8% |
| **Xích Luyện Ma Đao** | Xích Luyện Đoạn Hồn (`xich_luyen_doan_hon`) | Hóa Thần | Tiên phẩm | Huyết Nguyệt Lang [Hóa Thần] 0,6%; Xích Diễm Lang [Hóa Thần] 1%; Lang Vương [Hóa Thần] 5%; Thiên Lang Vương [Hóa Thần] 20% |
| **Ám Nguyệt Quyết** | Ám Nguyệt Phược Hồn (`am_nguyet_phuoc_hon`) | Luyện Hư | Tiên phẩm | Thủy Thi [Luyện Hư] 0,8%; Giao Hoàng [Luyện Hư] 20% |
| **Cửu Minh Chân Kinh** | Cửu Minh Truy Hồn (`cuu_minh_truy_hon`) | Luyện Hư | Tiên phẩm | Nịch Hồn [Luyện Hư] 0,8%; Hải U Linh [Luyện Hư] 1% |
| **Cửu Thiên Cương Phong** | Cương Phong Liệt Không (`cuu_thien_cuong_phong`) | Luyện Hư | Tiên phẩm | Nịch Hồn [Luyện Hư] 0,8% |
| **Huyết Sơn Ma Thân** | Huyết Sơn Bất Động (`huyet_son_bat_dong`) | Luyện Hư | Tiên phẩm | Nịch Hồn [Luyện Hư] 0,8% |
| **Khai Thiên Quyền** | Khai Thiên Nhất Quyền (`khai_thien_quyen`) | Luyện Hư | Tiên phẩm | Hàn Giao Hộ Vệ [Luyện Hư] 0,8% |
| **Khô Vinh Vạn Mộc Kinh** | Khô Vinh Nhất Niệm (`kho_vinh_nhat_niem`) | Luyện Hư | Tiên phẩm | Thủy Thi [Luyện Hư] 0,8% |
| **Phần Thiên Chân Hỏa** | Phần Thiên Liệt Diễm (`phan_thien_liet_diem`) | Luyện Hư | Tiên phẩm | Hàn Giao Ấu [Luyện Hư] 0,8% |
| **Quy Xà Chân Kinh** | Quy Xà Hộ Thể (`quy_xa_ho_the`) | Luyện Hư | Tiên phẩm | Trầm Uyên Lão Giao [Luyện Hư] 20%; Long Huyết Giao Vương [Luyện Hư] 20% |
| **Thái Âm Hàn Kinh** | Thái Âm Hàn Vực (`thai_am_han_vuc`) | Luyện Hư | Tiên phẩm | Huyền Băng Giao [Luyện Hư] 0,8%; Giao Hoàng [Luyện Hư] 25% |
| **Thi Hống Công** | Thi Hống Chấn Hồn (`thi_hong_chan_hon`) | Luyện Hư | Tiên phẩm | Hải U Linh [Luyện Hư] 0,8% |
| **Thiên Lôi Chính Pháp** | Thiên Lôi Cửu Giáng (`thien_loi_cuu_giang`) | Luyện Hư | Tiên phẩm | Huyền Băng Giao [Luyện Hư] 0,8% |
| **Sa Phong Quyết** | Bão Cát Phong Tỏa (`bao_cat_phong_toa`) | Hợp Thể | Tiên phẩm | Cửu Tiết Hạt [Hợp Thể] 1%; Hạt Hoàng Thủ Lăng [Hợp Thể] 20% |
| **Hạt Độc Phổ** | Độc Hoa Khai Nở (`doc_hoa_khai_no`) | Hợp Thể | Tiên phẩm | Thiên Độc Hạt [Hợp Thể] 0,8%; Tử Sa Hạt Vương [Hợp Thể] 20%; Hạt Hoàng Thủ Lăng [Hợp Thể] 25% |
| **Cát Giáp Quyết** | Giáp Cát Hộ Thể (`giap_cat_ho_the`) | Hợp Thể | Tiên phẩm | Cửu Tiết Hạt [Hợp Thể] 0,6%; Tử Sa Hạt Vương [Hợp Thể] 20% |
| **Huyền Hồn Kinh** | Huyền Hồn Trú Mộ (`huyen_hon_tru_mo`) | Hợp Thể | Tiên phẩm | Mê Hạt Vệ [Hợp Thể] 0,8% |
| **Âm Khóa Trận Đồ** | Âm Binh Khóa Trận (`am_binh_khoa_tran`) | Đại Thừa | Tiên phẩm | Thiết Giáp Âm Binh [Đại Thừa] 0,6%; Âm Tướng [Đại Thừa] 0,8%; Đoạn Thiên Chiến Hồn [Đại Thừa] 20%; Vạn Kiếm Oán Hồn [Đại Thừa] 20%; Ngũ Tổ Tàn Trận [Đại Thừa] 20% |
| **Khôi Giáp Quyết** | Khôi Lỗi Hộ Pháp (`khoi_loi_ho_phap`) | Đại Thừa | Tiên phẩm | Cổ Chiến Khôi Binh [Đại Thừa] 0,6%; Cổ Chiến Khôi Lỗi [Đại Thừa] 0,8%; Cổ Chiến Khôi Tướng [Đại Thừa] 20%; Đoạn Thiên Chiến Hồn [Đại Thừa] 20% |
| **Quy Phong Kiếm Phổ** | Vạn Kiếm Quy Phong (`van_kiem_quy_phong`) | Đại Thừa | Tiên phẩm | Kiếm Linh [Đại Thừa] 1%; Cổ Chiến Khôi Tướng [Đại Thừa] 20%; Vạn Kiếm Oán Hồn [Đại Thừa] 20%; Ngũ Tổ Tàn Trận [Đại Thừa] 25% |
| **Hư Mộ Kinh** | Vọng Xuyên Hư Mộ (`vong_xuyen_hu_mo`) | Đại Thừa | Tiên phẩm | Kiếm Linh [Đại Thừa] 0,8% |
| **Quang Chiếu Quyết** | Hào Quang Chiếu Thế (`hao_quang_chieu_the`) | Độ Kiếp | Tiên phẩm | Hào Quang Linh [Độ Kiếp] 1%; Tàn Bằng Lão Tổ [Độ Kiếp] 20%; Tàn hồn Yêu Hoàng [Độ Kiếp] 20% |
| **Kiếp Lôi Chân Kinh** | Lôi Kiếp Giáng Thế (`loi_kiep_giang_the`) | Độ Kiếp | Tiên phẩm | Tàn Ảnh Lang [Độ Kiếp] 0,6%; Tàn Ảnh Hạt [Độ Kiếp] 0,8%; Tàn Bằng Lão Tổ [Độ Kiếp] 20%; Hổ Hoàng Tàn Hồn [Độ Kiếp] 20% |
| **Minh Không Quyết** | Minh Không Diệt Hồn (`minh_khong_miet_hon`) | Độ Kiếp | Tiên phẩm | Hào Quang Linh [Độ Kiếp] 0,8% |
| **Xích Ấn Chú Thư** | Xích Phong Ấn Tỏa (`xich_phong_an_toa`) | Độ Kiếp | Tiên phẩm | Tàn Ảnh Giao [Độ Kiếp] 0,6%; Xích Ảnh Thủ [Độ Kiếp] 1%; Hổ Hoàng Tàn Hồn [Độ Kiếp] 20%; Tàn hồn Yêu Hoàng [Độ Kiếp] 25% |

### Vi phạm luật bậc quái

Hiện **KHÔNG có**: mọi sách chiêu rơi từ quái đủ bậc, và mọi chiêu độ hiếm >= 2 có nơi rơi cùng bậc.
