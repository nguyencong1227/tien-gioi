# Báo Cáo Rà Soát Tài Sản & Bản Quyền (M4 Mục 4.4)

> Thực hiện theo kế hoạch M4-sớm (Issue #257, `docs/PHAN_CONG_M4.md` mục 4.4).
> Người thực hiện: **Dev B (Client & Trải nghiệm)**.
> Ngày thực hiện: **11/11/2026**.
> **Cập nhật nghề nhỏ lát 2 (17/11/2026, #817, Dev B):** thêm 1 NPC Bàn phù `lao_phu` (Tô Linh Ấn, lão phù sư áo tím giơ dải phù và cầm bút lông) và 9 icon phù (hàng 90-98, vẽ SAU dữ liệu của Dev G: dải giấy phù, hệ đọc bằng HÌNH ở giữa + màu dải, bậc đọc bằng SỐ chấm vàng 1-4) sinh bằng `gen-assets.mjs`, atlas 448 khung (mục 2b), tổng 101 tệp tĩnh.
>
> **Cập nhật nghề nhỏ lát 1 (16/11/2026, #763, Dev B):** thêm 3 icon đan hộ đạo `dot_pha_dan`, `kinh_chi_dan`, `duong_anh_dan` (hàng 87-89, vẽ SAU dữ liệu của Dev D, mỗi viên có ngọn lửa luyện và 1 / 2 / 3 mũi tên lên theo bậc cảnh giới) và 1 NPC Lò đan `lao_dan` (Mộc Diên) sinh bằng `gen-assets.mjs`, atlas 438 khung (mục 2b), tổng 91 tệp tĩnh.
>
> **Cập nhật M7.4 (15/11/2026, #505, Dev A):** thêm 14 icon cho đồ ba ô riêng (hài, ngọc bội, pháp bảo) sinh bằng `gen-assets.mjs` (hàng 43-56, mục 2) và 12 icon kinh quyển (hàng 57-68), atlas 363 khung (mục 2b), tổng 70 tệp tĩnh.
>
> **Cập nhật M6 (13/11/2026, Issue #411 mục 4 phần tài sản, Dev B):** thêm 15 icon Kim Đan, khung atlas M6, các mô-đun đồ hoạ vẽ bằng mã của M5-M6, ảnh chụp trong `docs/`, danh xưng M6 (mục 2, 2b-2d, 3, 6). Các số liệu M4 đã cũ được sửa tại chỗ; mốc M4 giữ trong `git log`.
>
> **Cập nhật nghề nhỏ CT17 lát 2 (22/11/2026, #1187, Dev G):** thêm 2 icon kinh quyển Mộc `kinh_me_hon_huong_quyet`, `kinh_man_da_hoa_kinh` (hàng 138-139, bìa theo hệ mộc, không dấu) sinh bằng `gen-assets.mjs`, atlas 490 khung (mục 2b), tổng 147 tệp tĩnh.

---

## 1. Mục tiêu và phạm vi rà soát

1. **Rà soát toàn diện mọi tệp tài nguyên tĩnh** trong `client/public/` (ảnh, tileset, atlas, icon, SVG) và tài nguyên nhúng runtime trong `client/src/` (audio tổng hợp Web Audio, textures vẽ bằng Canvas).
2. **Đối chiếu giấy phép với `CREDITS.md`**: Đảm bảo mọi tài nguyên đều có nguồn gốc rõ ràng, tác giả, đường dẫn tệp và chỉ thuộc giấy phép **CC0 1.0 Public Domain**, **CC-BY 3.0 / 4.0**, hoặc **SIL OFL 1.1**.
3. **Tuân thủ quy tắc sáng tạo độc quyền**: Tuyệt đối không sao chép hình ảnh, âm thanh, tên gọi, danh xưng hay cốt truyện của bất kỳ trò chơi nào khác.
4. **Xây dựng công cụ kiểm tra tự động**: Tự động phát hiện tệp tài nguyên mới chưa khai báo trong `CREDITS.md` (`npm run check:credits`).

---

## 2. Bảng thống kê chi tiết tài sản (tệp tĩnh; các mô-đun vẽ bằng mã ở mục 2c)

| STT | Đường dẫn tệp | Loại tài nguyên | Nguồn gốc / Tác giả | Giấy phép | Tình trạng |
|:---:|---|---|---|:---:|:---:|
| 1 | `client/public/assets/tileset.png` | Tileset địa hình 8 ô 32×32 px | Do nhóm Tiên Giới (Dev B) tự vẽ bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 2 | `client/public/assets/atlas.png` | Texture Atlas nhân vật, NPC, quái, hiệu ứng | Do nhóm Tiên Giới (Dev B) tự vẽ bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 3 | `client/public/assets/atlas.json` | JSON Frame map của Atlas | Do nhóm Tiên Giới (Dev B) đóng gói bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 4 | `client/public/assets/items/hoi_huyet_dan.png` | Icon đan dược Hồi Huyết Đan | Do nhóm Tiên Giới (Dev B) tự sinh từ pixel data | **CC0 1.0** | ✓ Hợp lệ |
| 5 | `client/public/assets/items/hoi_linh_dan.png` | Icon đan dược Hồi Linh Đan | Do nhóm Tiên Giới (Dev B) tự sinh từ pixel data | **CC0 1.0** | ✓ Hợp lệ |
| 6 | `client/public/assets/items/tu_khi_dan.png` | Icon đan dược Tụ Khí Đan | Do nhóm Tiên Giới (Dev B) tự sinh từ pixel data | **CC0 1.0** | ✓ Hợp lệ |
| 7 | `client/public/assets/items/long_tho.png` | Icon nguyên liệu Lông Thỏ | Do nhóm Tiên Giới (Dev B) tự sinh từ pixel data | **CC0 1.0** | ✓ Hợp lệ |
| 8 | `client/public/assets/items/nanh_soi.png` | Icon nguyên liệu Nanh Sói | Do nhóm Tiên Giới (Dev B) tự sinh từ pixel data | **CC0 1.0** | ✓ Hợp lệ |
| 9 | `client/public/assets/items/da_ho.png` | Icon nguyên liệu Da Hổ | Do nhóm Tiên Giới (Dev B) tự sinh từ pixel data | **CC0 1.0** | ✓ Hợp lệ |
| 10 | `client/public/assets/items/vay_mang.png` | Icon nguyên liệu Vảy Mãng | Do nhóm Tiên Giới (Dev B) tự sinh từ pixel data | **CC0 1.0** | ✓ Hợp lệ |
| 11 | `client/public/assets/items/lang_nha_kiem.png` | Icon vũ khí Lang Nha Kiếm | Do nhóm Tiên Giới (Dev B) tự sinh từ pixel data | **CC0 1.0** | ✓ Hợp lệ |
| 12 | `client/public/assets/items/tho_nhung_bao.png` | Icon pháp bào Thỏ Nhung Bào | Do nhóm Tiên Giới (Dev B) tự sinh từ pixel data | **CC0 1.0** | ✓ Hợp lệ |
| 13 | `client/public/assets/items/lang_nha_phu.png` | Icon pháp bảo Lang Nha Phù | Do nhóm Tiên Giới (Dev B) tự sinh từ pixel data | **CC0 1.0** | ✓ Hợp lệ |
| 14 | `client/public/assets/items/hac_ho_kiem.png` | Icon vũ khí Hắc Hổ Kiếm | Do nhóm Tiên Giới (Dev B) tự sinh từ pixel data | **CC0 1.0** | ✓ Hợp lệ |
| 15 | `client/public/assets/items/hac_ho_bao.png` | Icon pháp bào Hắc Hổ Bào | Do nhóm Tiên Giới (Dev B) tự sinh từ pixel data | **CC0 1.0** | ✓ Hợp lệ |
| 16 | `client/public/assets/items/ho_hon_phu.png` | Icon pháp bảo Hổ Hồn Phù | Do nhóm Tiên Giới (Dev B) tự sinh từ pixel data | **CC0 1.0** | ✓ Hợp lệ |
| 17 | `client/public/assets/items/xich_mang_kiem.png` | Icon vũ khí Xích Mãng Kiếm | Do nhóm Tiên Giới (Dev B) tự sinh từ pixel data | **CC0 1.0** | ✓ Hợp lệ |
| 18 | `client/public/assets/items/xich_lan_bao.png` | Icon pháp bào Xích Lân Bào | Do nhóm Tiên Giới (Dev B) tự sinh từ pixel data | **CC0 1.0** | ✓ Hợp lệ |
| 19 | `client/public/assets/items/mang_dam_phu.png` | Icon pháp bảo Mãng Đảm Phù | Do nhóm Tiên Giới (Dev B) tự sinh từ pixel data | **CC0 1.0** | ✓ Hợp lệ |
| 20 | `client/public/icons/icon.svg` | Vector biểu tượng kiếm Tiên Giới | Do nhóm Tiên Giới (Dev C) thiết kế bằng SVG thuần | **CC0 1.0** | ✓ Hợp lệ |
| 21 | `client/public/icons/icon-192.png` | Icon PWA 192×192 px | Sinh từ `icon.svg` | **CC0 1.0** | ✓ Hợp lệ |
| 22 | `client/public/icons/icon-512.png` | Icon PWA 512×512 px | Sinh từ `icon.svg` | **CC0 1.0** | ✓ Hợp lệ |
| 23 | `client/public/icons/icon-maskable-512.png` | Icon PWA Maskable 512×512 px | Sinh từ `icon.svg` với safe-zone Android | **CC0 1.0** | ✓ Hợp lệ |
| 24 | `client/public/icons/apple-touch-icon.png` | Icon iOS Touch 180×180 px | Sinh từ `icon.svg` | **CC0 1.0** | ✓ Hợp lệ |
| 25 | `client/src/textures.ts` | Texture đồ họa canvas runtime | Do nhóm Tiên Giới (Dev B) dựng bằng Canvas API | **CC0 1.0** | ✓ Hợp lệ |
| 26 | `client/src/audio.ts` | Nhạc nền & hiệu ứng SFX runtime | Do nhóm Tiên Giới (Dev B) tổng hợp bằng Web Audio API | **CC0 1.0** | ✓ Hợp lệ |
| 27 | `client/public/fonts/` (4 tệp `woff2` + `OFL.txt`): `Noto Serif` | Phông chữ tiếng Việt cổ phong, **tự lưu từ #331** (trước đây nạp từ Google Fonts qua CDN) | The Noto Project Authors (gói Fontsource `@fontsource-variable/noto-serif@5.3.0`) | **SIL OFL 1.1** | ✓ Hợp lệ (nguồn, ngày, SHA-256 ở `CREDITS.md` mục 6) |
<!-- AUTO-RA-SOAT-ITEM-ROWS:START -->
| 28 | `client/public/assets/items/suong_mao.png` | Icon nguyên liệu Sương mao (M6 #407) | Do nhóm Tiên Giới (Dev B) sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 29 | `client/public/assets/items/quy_giap.png` | Icon nguyên liệu Quy giáp (M6 #407) | Do nhóm Tiên Giới (Dev B) sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 30 | `client/public/assets/items/doc_nang.png` | Icon nguyên liệu Độc nang (M6 #407) | Do nhóm Tiên Giới (Dev B) sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 31 | `client/public/assets/items/giao_lan.png` | Icon nguyên liệu Giao lân (M6 #407) | Do nhóm Tiên Giới (Dev B) sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 32 | `client/public/assets/items/dai_hoi_huyet_dan.png` | Icon đan dược Đại Hồi Huyết Đan (M6 #407) | Do nhóm Tiên Giới (Dev B) sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 33 | `client/public/assets/items/dai_hoi_linh_dan.png` | Icon đan dược Đại Hồi Linh Đan (M6 #407) | Do nhóm Tiên Giới (Dev B) sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 34 | `client/public/assets/items/suong_vu_kiem.png` | Icon vũ khí Sương Vũ Kiếm (M6 #407) | Do nhóm Tiên Giới (Dev B) sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 35 | `client/public/assets/items/suong_ho_bao.png` | Icon pháp bào Sương Hồ Bào (M6 #407) | Do nhóm Tiên Giới (Dev B) sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 36 | `client/public/assets/items/ho_tam_phu.png` | Icon pháp bảo Hồ Tâm Phù (M6 #407) | Do nhóm Tiên Giới (Dev B) sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 37 | `client/public/assets/items/huyen_quy_kiem.png` | Icon vũ khí Huyền Quy Kiếm (M6 #407) | Do nhóm Tiên Giới (Dev B) sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 38 | `client/public/assets/items/quy_giap_bao.png` | Icon pháp bào Quy Giáp Bào (M6 #407) | Do nhóm Tiên Giới (Dev B) sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 39 | `client/public/assets/items/quy_tuc_phu.png` | Icon pháp bảo Quy Tức Phù (M6 #407) | Do nhóm Tiên Giới (Dev B) sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 40 | `client/public/assets/items/hac_giao_kiem.png` | Icon vũ khí Hắc Giao Kiếm (M6 #407) | Do nhóm Tiên Giới (Dev B) sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 41 | `client/public/assets/items/giao_lan_bao.png` | Icon pháp bào Giao Lân Bào (M6 #407) | Do nhóm Tiên Giới (Dev B) sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 42 | `client/public/assets/items/giao_long_phu.png` | Icon pháp bảo Giao Long Phù (M6 #407) | Do nhóm Tiên Giới (Dev B) sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 43 | `client/public/assets/items/ho_bo_ngoa.png` | Icon hài Hổ Bộ Ngoa (M7.4 #505) | Do nhóm Tiên Giới (Dev A) sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 44 | `client/public/assets/items/mang_hanh_ngoa.png` | Icon hài Mãng Hành Ngoa (M7.4 #505) | Do nhóm Tiên Giới (Dev A) sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 45 | `client/public/assets/items/suong_van_ngoa.png` | Icon hài Sương Vân Ngoa (M7.4 #505) | Do nhóm Tiên Giới (Dev A) sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 46 | `client/public/assets/items/giao_anh_ngoa.png` | Icon hài Giao Ảnh Ngoa (M7.4 #505) | Do nhóm Tiên Giới (Dev A) sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 47 | `client/public/assets/items/tho_nguyet_boi.png` | Icon ngọc bội Thố Nguyệt Bội (M7.4 #505) | Do nhóm Tiên Giới (Dev A) sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 48 | `client/public/assets/items/mang_tinh_boi.png` | Icon ngọc bội Mãng Tinh Bội (M7.4 #505) | Do nhóm Tiên Giới (Dev A) sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 49 | `client/public/assets/items/suong_linh_boi.png` | Icon ngọc bội Sương Linh Bội (M7.4 #505) | Do nhóm Tiên Giới (Dev A) sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 50 | `client/public/assets/items/giao_chau_boi.png` | Icon ngọc bội Giao Châu Bội (M7.4 #505) | Do nhóm Tiên Giới (Dev A) sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 51 | `client/public/assets/items/ho_than_an.png` | Icon pháp bảo Hộ Thân Ấn (M7.4 #505) | Do nhóm Tiên Giới (Dev A) sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 52 | `client/public/assets/items/hap_linh_chau.png` | Icon pháp bảo Hấp Linh Châu (M7.4 #505) | Do nhóm Tiên Giới (Dev A) sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 53 | `client/public/assets/items/xich_diem_an.png` | Icon pháp bảo Xích Diễm Ấn (M7.4 #505) | Do nhóm Tiên Giới (Dev A) sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 54 | `client/public/assets/items/han_bang_an.png` | Icon pháp bảo Hàn Băng Ấn (M7.4 #505) | Do nhóm Tiên Giới (Dev A) sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 55 | `client/public/assets/items/dinh_tam_chung.png` | Icon pháp bảo Định Tâm Chung (M7.4 #505) | Do nhóm Tiên Giới (Dev A) sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 56 | `client/public/assets/items/phong_hanh_boi.png` | Icon pháp bảo Phong Hành Bội (M7.4 #505) | Do nhóm Tiên Giới (Dev A) sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 57 | `client/public/assets/items/kinh_hoa_van_kiem.png` | Icon kinh quyển Hỏa Vân Kiếm Pháp (M7.4 #505) | Do nhóm Tiên Giới (Dev A) sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 58 | `client/public/assets/items/kinh_bon_thach_quyen.png` | Icon kinh quyển Bôn Thạch Quyền (M7.4 #505) | Do nhóm Tiên Giới (Dev A) sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 59 | `client/public/assets/items/kinh_ung_trao.png` | Icon kinh quyển Ưng Trảo Công (M7.4 #505) | Do nhóm Tiên Giới (Dev A) sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 60 | `client/public/assets/items/kinh_trong_nhac_tram.png` | Icon kinh quyển Trọng Nhạc Kiếm Pháp (M7.4 #505) | Do nhóm Tiên Giới (Dev A) sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 61 | `client/public/assets/items/kinh_huyen_bang_chi.png` | Icon kinh quyển Huyền Băng Chỉ (M7.4 #505) | Do nhóm Tiên Giới (Dev A) sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 62 | `client/public/assets/items/kinh_kim_chung_trao.png` | Icon kinh quyển Kim Chung Tráo (M7.4 #505) | Do nhóm Tiên Giới (Dev A) sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 63 | `client/public/assets/items/kinh_bich_thuy_hoi_xuan.png` | Icon kinh quyển Bích Thủy Hồi Xuân Thuật (M7.4 #505) | Do nhóm Tiên Giới (Dev A) sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 64 | `client/public/assets/items/kinh_phieu_phong_bo.png` | Icon kinh quyển Phiêu Phong Bộ (M7.4 #505) | Do nhóm Tiên Giới (Dev A) sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 65 | `client/public/assets/items/kinh_thanh_tung_phi_cham.png` | Icon kinh quyển Thanh Tùng Châm Quyết (M7.4 #505) | Do nhóm Tiên Giới (Dev A) sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 66 | `client/public/assets/items/kinh_lac_tuyet_phan_phi.png` | Icon kinh quyển Lạc Tuyết Kiếm Quyết (M7.4 #505) | Do nhóm Tiên Giới (Dev A) sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 67 | `client/public/assets/items/kinh_cuu_cung_khon_sat.png` | Icon kinh quyển Cửu Cung Trận Quyết (M7.4 #505) | Do nhóm Tiên Giới (Dev A) sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 68 | `client/public/assets/items/kinh_me_tung_bo.png` | Icon kinh quyển Mê Tung Bộ (M7.4 #505) | Do nhóm Tiên Giới (Dev A) sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 69 | `client/public/assets/items/han_lang_mao.png` | Icon nguyên liệu Hàn Lang Mao (M7.5 #506) | Do nhóm Tiên Giới (Dev B) sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 70 | `client/public/assets/items/phong_nha_vu.png` | Icon nguyên liệu Phong Nha Vũ (M7.5 #506) | Do nhóm Tiên Giới (Dev B) sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 71 | `client/public/assets/items/tuong_cot.png` | Icon nguyên liệu Tượng Cốt (M7.5 #506) | Do nhóm Tiên Giới (Dev B) sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 72 | `client/public/assets/items/doc_tuoc_nang.png` | Icon nguyên liệu Độc Tước Nang (M7.5 #506) | Do nhóm Tiên Giới (Dev B) sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 73 | `client/public/assets/items/thien_han_chau.png` | Icon nguyên liệu Thiên Hàn Châu (trùm Thiên Hàn Vương) (M7.5 #506) | Do nhóm Tiên Giới (Dev B) sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 74 | `client/public/assets/items/han_vu_kiem.png` | Icon vũ khí Hàn Vũ Kiếm (bộ IV Nguyên Anh) (M7.5 #506) | Do nhóm Tiên Giới (Dev B) sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 75 | `client/public/assets/items/han_lang_bao.png` | Icon pháp bào Hàn Lang Bào (bộ IV Nguyên Anh) (M7.5 #506) | Do nhóm Tiên Giới (Dev B) sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 76 | `client/public/assets/items/phong_nha_phu.png` | Icon hộ phù Phong Nha Phù (bộ IV Nguyên Anh) (M7.5 #506) | Do nhóm Tiên Giới (Dev B) sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 77 | `client/public/assets/items/tuyet_hanh_ngoa.png` | Icon hài Tuyết Hành Ngoa (bộ IV Nguyên Anh) (M7.5 #506) | Do nhóm Tiên Giới (Dev B) sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 78 | `client/public/assets/items/han_tinh_boi.png` | Icon ngọc bội Hàn Tinh Bội (bộ IV Nguyên Anh) (M7.5 #506) | Do nhóm Tiên Giới (Dev B) sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 79 | `client/public/assets/items/thuong_hoi_huyet_dan.png` | Icon đan cấp 3 Thượng Hồi Huyết Đan (M7.5 #506) | Do nhóm Tiên Giới (Dev B) sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 80 | `client/public/assets/items/thuong_hoi_linh_dan.png` | Icon đan cấp 3 Thượng Hồi Linh Đan (M7.5 #506) | Do nhóm Tiên Giới (Dev B) sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 81 | `client/public/assets/items/kinh_han_quang_tien.png` | Icon kinh quyển Hàn Quang Tiễn (đợt 2 Nguyên Anh, #654; dấu riêng giữa bìa) | Do nhóm Tiên Giới (Dev A) sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 82 | `client/public/assets/items/kinh_bach_kim_trao.png` | Icon kinh quyển Bạch Kim Trảo (đợt 2 Nguyên Anh, #654; dấu riêng giữa bìa) | Do nhóm Tiên Giới (Dev A) sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 83 | `client/public/assets/items/kinh_van_thach_tran.png` | Icon kinh quyển Vạn Thạch Trận (đợt 2 Nguyên Anh, #654; dấu riêng giữa bìa) | Do nhóm Tiên Giới (Dev A) sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 84 | `client/public/assets/items/kinh_bang_hoa_loan.png` | Icon kinh quyển Băng Hoa Loạn (đợt 2 Nguyên Anh, #654; dấu riêng giữa bìa) | Do nhóm Tiên Giới (Dev A) sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 85 | `client/public/assets/items/kinh_liet_hoa_kiem.png` | Icon kinh quyển Liệt Hỏa Kiếm (đợt 2 Nguyên Anh, #654; dấu riêng giữa bìa) | Do nhóm Tiên Giới (Dev A) sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 86 | `client/public/assets/items/kinh_van_hanh_bo.png` | Icon kinh quyển Vân Hành Bộ (đợt 2 Nguyên Anh, #654; dấu riêng giữa bìa) | Do nhóm Tiên Giới (Dev A) sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 87 | `client/public/assets/items/dot_pha_dan.png` | Icon đan hộ đạo Đột Phá Đan (nghề nhỏ lát 1, #763; viên đan có ngọn lửa luyện, 1 mũi tên lên = bậc Luyện Khí) | Do nhóm Tiên Giới (Dev B) sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 88 | `client/public/assets/items/kinh_chi_dan.png` | Icon đan hộ đạo Kinh Chỉ Đan (nghề nhỏ lát 1, #763; ngọn lửa luyện, 2 mũi tên lên = bậc Trúc Cơ) | Do nhóm Tiên Giới (Dev B) sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 89 | `client/public/assets/items/duong_anh_dan.png` | Icon đan hộ đạo Dưỡng Anh Đan (nghề nhỏ lát 1, #763; ngọn lửa luyện, 3 mũi tên lên = bậc Kim Đan) | Do nhóm Tiên Giới (Dev B) sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 90 | `client/public/assets/items/phu_hoa_dan.png` | Icon phù Hỏa Đạn Phù (nghề nhỏ lát 2, #817; dải giấy phù, hình hệ ở giữa + màu dải theo hệ, số chấm vàng = bậc: Hỏa, 1 chấm = Luyện Khí) | Do nhóm Tiên Giới (Dev B) sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 91 | `client/public/assets/items/phu_hoa_cuonghuyet.png` | Icon phù Cuồng Huyết Phù (nghề nhỏ lát 2, #817; dải giấy phù, hình hệ ở giữa + màu dải theo hệ, số chấm vàng = bậc: Hỏa, 1 chấm = Luyện Khí) | Do nhóm Tiên Giới (Dev B) sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 92 | `client/public/assets/items/phu_kim_phicham.png` | Icon phù Phi Châm Phù (nghề nhỏ lát 2, #817; dải giấy phù, hình hệ ở giữa + màu dải theo hệ, số chấm vàng = bậc: Kim, 2 chấm = Trúc Cơ) | Do nhóm Tiên Giới (Dev B) sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 93 | `client/public/assets/items/phu_kim_toagia.png` | Icon phù Toái Giáp Phù (nghề nhỏ lát 2, #817; dải giấy phù, hình hệ ở giữa + màu dải theo hệ, số chấm vàng = bậc: Kim, 2 chấm = Trúc Cơ) | Do nhóm Tiên Giới (Dev B) sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 94 | `client/public/assets/items/phu_hoa_lieutiem.png` | Icon phù Liệt Diễm Phù (nghề nhỏ lát 2, #817; dải giấy phù, hình hệ ở giữa + màu dải theo hệ, số chấm vàng = bậc: Hỏa, 2 chấm = Trúc Cơ) | Do nhóm Tiên Giới (Dev B) sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 95 | `client/public/assets/items/phu_loi_loino.png` | Icon phù Lôi Nộ Phù (nghề nhỏ lát 2, #817; dải giấy phù, hình hệ ở giữa + màu dải theo hệ, số chấm vàng = bậc: Lôi, 3 chấm = Kim Đan) | Do nhóm Tiên Giới (Dev B) sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 96 | `client/public/assets/items/phu_hoa_tammoi.png` | Icon phù Tam Muội Hỏa Phù (nghề nhỏ lát 2, #817; dải giấy phù, hình hệ ở giữa + màu dải theo hệ, số chấm vàng = bậc: Hỏa, 4 chấm = Nguyên Anh) | Do nhóm Tiên Giới (Dev B) sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 97 | `client/public/assets/items/phu_moc_kimlan.png` | Icon phù Kim Lân Độc Phù (nghề nhỏ lát 2, #817; dải giấy phù, hình hệ ở giữa + màu dải theo hệ, số chấm vàng = bậc: Mộc, 4 chấm = Nguyên Anh) | Do nhóm Tiên Giới (Dev B) sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 98 | `client/public/assets/items/phu_tho_tocphong.png` | Icon phù Tốc Phong Phù (nghề nhỏ lát 2, #817; dải giấy phù, hình hệ ở giữa + màu dải theo hệ, số chấm vàng = bậc: Phong (giảm hồi chiêu), 2 chấm = Trúc Cơ) | Do nhóm Tiên Giới (Dev B) sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 99 | `client/public/assets/items/kinh_thanh_van_kiem_khi.png` | Icon kinh quyển Thanh Vân Kiếm Khí (Kim, Huyền phẩm, Trúc Cơ) (CT6 lát 1, #1051; bìa theo hệ, chiêu kiếm có dấu kiếm) | Do nhóm Tiên Giới (Dev A) sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 100 | `client/public/assets/items/kinh_ban_thach_ho_the.png` | Icon kinh quyển Bàn Thạch Hộ Thể (Thổ, Huyền phẩm, Trúc Cơ) (CT6 lát 1, #1051; bìa theo hệ, chiêu kiếm có dấu kiếm) | Do nhóm Tiên Giới (Dev A) sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 101 | `client/public/assets/items/kinh_thu_thuy_kiem_anh.png` | Icon kinh quyển Thu Thủy Kiếm Ảnh (Kim, Huyền phẩm, Kim Đan) (CT6 lát 1, #1051; bìa theo hệ, chiêu kiếm có dấu kiếm) | Do nhóm Tiên Giới (Dev A) sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 102 | `client/public/assets/items/kinh_liet_dia_nhat_quyen.png` | Icon kinh quyển Liệt Địa Nhất Quyền (Thổ, Huyền phẩm, Kim Đan) (CT6 lát 1, #1051; bìa theo hệ, chiêu kiếm có dấu kiếm) | Do nhóm Tiên Giới (Dev A) sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 103 | `client/public/assets/items/kinh_phan_nhac_tram.png` | Icon kinh quyển Phân Nhạc Trảm (Thổ, Huyền phẩm, Kim Đan) (CT6 lát 1, #1051; bìa theo hệ, chiêu kiếm có dấu kiếm) | Do nhóm Tiên Giới (Dev A) sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 104 | `client/public/assets/items/kinh_van_kiem_quy_tong.png` | Icon kinh quyển Vạn Kiếm Quy Tông (Kim, Địa phẩm, Nguyên Anh) (CT6 lát 1, #1051; bìa theo hệ, chiêu kiếm có dấu kiếm) | Do nhóm Tiên Giới (Dev A) sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 105 | `client/public/assets/items/kinh_doc_dang_phuc.png` | Icon kinh quyển Độc Đằng Phục (Mộc, bẫy, Trúc Cơ) (CT9 lát 1, #1054; bìa theo hệ) | Do nhóm Tiên Giới (Dev A) sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 106 | `client/public/assets/items/kinh_phi_kiem_tam_lien.png` | Icon kinh quyển Phi Kiếm Tam Liên (Kim, đạn bay, Kim Đan) (CT9 lát 1, #1054; bìa theo hệ) | Do nhóm Tiên Giới (Dev A) sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 107 | `client/public/assets/items/kinh_liet_diem_tran.png` | Icon kinh quyển Liệt Diễm Trận (Hỏa, vùng, Kim Đan) (CT9 lát 1, #1054; bìa theo hệ) | Do nhóm Tiên Giới (Dev A) sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 108 | `client/public/assets/items/kinh_loi_lien_chau.png` | Icon kinh quyển Liên Châu Lôi (Lôi, sét lan, Kim Đan) (CT9 lát 1, #1054; bìa theo hệ) | Do nhóm Tiên Giới (Dev A) sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 109 | `client/public/assets/items/kinh_hon_phien_tuong.png` | Icon kinh quyển Hồn Phiên Tượng (Âm, tượng, Nguyên Anh) (CT9 lát 1, #1054; bìa theo hệ) | Do nhóm Tiên Giới (Dev A) sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 110 | `client/public/assets/items/kinh_pha_son_nhat_kich.png` | Icon kinh quyển Phá Sơn Nhất Kích (Thổ, chiêu vận, Nguyên Anh) (CT9 lát 1, #1054; bìa theo hệ) | Do nhóm Tiên Giới (Dev A) sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 111 | `client/public/assets/items/kinh_hu_thuy_chuong.png` | Icon kinh quyển Hủ Thủy Chưởng (hệ Mộc/Thủy CT7 #1052; ấn riêng giữa bìa sinh từ id, #1303) | Do nhóm Tiên Giới (Dev E) sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 112 | `client/public/assets/items/kinh_trien_xa_thu.png` | Icon kinh quyển Triền Xà Thủ (hệ Mộc/Thủy CT7 #1052; ấn riêng giữa bìa sinh từ id, #1303) | Do nhóm Tiên Giới (Dev E) sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 113 | `client/public/assets/items/kinh_hac_sa_doc_chuong.png` | Icon kinh quyển Hắc Sa Độc Chưởng (hệ Mộc/Thủy CT7 #1052; ấn riêng giữa bìa sinh từ id, #1303) | Do nhóm Tiên Giới (Dev E) sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 114 | `client/public/assets/items/kinh_thi_doc_am_chuong.png` | Icon kinh quyển Thi Độc Âm Chưởng (hệ Mộc/Thủy CT7 #1052; ấn riêng giữa bìa sinh từ id, #1303) | Do nhóm Tiên Giới (Dev E) sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 115 | `client/public/assets/items/kinh_thiem_to_cong.png` | Icon kinh quyển Thiềm Tô Công (hệ Mộc/Thủy CT7 #1052; ấn riêng giữa bìa sinh từ id, #1303) | Do nhóm Tiên Giới (Dev E) sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 116 | `client/public/assets/items/kinh_doan_truong_chi_phap.png` | Icon kinh quyển Đoạn Trường Chỉ Pháp (hệ Mộc/Thủy CT7 #1052; ấn riêng giữa bìa sinh từ id, #1303) | Do nhóm Tiên Giới (Dev E) sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 117 | `client/public/assets/items/kinh_kho_moc_phung_xuan_quyet.png` | Icon kinh quyển Khô Mộc Phùng Xuân Quyết (hệ Mộc/Thủy CT7 #1052; ấn riêng giữa bìa sinh từ id, #1303) | Do nhóm Tiên Giới (Dev E) sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 118 | `client/public/assets/items/kinh_liet_diem_chuong.png` | Icon kinh quyển Liệt Diễm Chưởng (Hỏa, Hoàng phẩm, Luyện Khí) (CT8 lát 1; bìa theo hệ; ấn riêng giữa bìa sinh từ id, #1303) | Do nhóm Tiên Giới (Dev A) sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 119 | `client/public/assets/items/kinh_xich_tuoc_phu.png` | Icon kinh quyển Xích Tước Phù (Hỏa, Huyền phẩm, Kim Đan) (CT8 lát 1; bìa theo hệ; ấn riêng giữa bìa sinh từ id, #1303) | Do nhóm Tiên Giới (Dev A) sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 120 | `client/public/assets/items/kinh_han_bang_nhat_chuong.png` | Icon kinh quyển Hàn Băng Nhất Chưởng (Băng, Huyền phẩm, Trúc Cơ) (CT8 lát 1; bìa theo hệ; ấn riêng giữa bìa sinh từ id, #1303) | Do nhóm Tiên Giới (Dev A) sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 121 | `client/public/assets/items/kinh_minh_anh_phuc_chuong.png` | Icon kinh quyển Minh Ảnh Phúc Chưởng (Âm, Huyền phẩm, Trúc Cơ) (CT8 lát 1; bìa theo hệ; ấn riêng giữa bìa sinh từ id, #1303) | Do nhóm Tiên Giới (Dev A) sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 122 | `client/public/assets/items/kinh_loi_dinh_nhat_miet.png` | Icon kinh quyển Lôi Đình Nhất Miết (Lôi, Huyền phẩm, Kim Đan) (CT8 lát 1; bìa theo hệ; ấn riêng giữa bìa sinh từ id, #1303) | Do nhóm Tiên Giới (Dev A) sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 123 | `client/public/assets/items/kinh_hoi_phong_lien_chuong.png` | Icon kinh quyển Hồi Phong Liên Chưởng (Phong, Huyền phẩm, Kim Đan) (CT8 lát 1; bìa theo hệ; ấn riêng giữa bìa sinh từ id, #1303) | Do nhóm Tiên Giới (Dev A) sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 124 | `client/public/assets/items/kinh_thien_la_loi_cam.png` | Icon kinh quyển Thiên La Lôi Cấm (Lôi, Địa phẩm, Nguyên Anh) (CT8 lát 2; bìa theo hệ; dấu "trận" vẽ tay) | Do nhóm Tiên Giới (Dev A) sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 125 | `client/public/assets/items/kinh_chuong_tam_loi_bao.png` | Icon kinh quyển Chưởng Tâm Lôi Bạo (Lôi, Địa phẩm, Nguyên Anh) (CT8 lát 2; bìa theo hệ; ấn riêng giữa bìa sinh từ id, #1303) | Do nhóm Tiên Giới (Dev A) sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 126 | `client/public/assets/items/kinh_bach_thu_khieu_phong.png` | Icon kinh quyển Bách Thú Khiếu Phong (Phong, Địa phẩm, Nguyên Anh) (CT8 lát 2; bìa theo hệ; ấn riêng giữa bìa sinh từ id, #1303) | Do nhóm Tiên Giới (Dev A) sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 127 | `client/public/assets/items/kinh_minh_vu_lac_hon.png` | Icon kinh quyển Minh Vũ Lạc Hồn (Âm, Địa phẩm, Nguyên Anh) (CT8 lát 2; bìa theo hệ; ấn riêng giữa bìa sinh từ id, #1303) | Do nhóm Tiên Giới (Dev A) sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 128 | `client/public/assets/items/kinh_phuong_minh_cau_hoang.png` | Icon kinh quyển Phượng Minh Cầu Hoàng (Hỏa, Địa phẩm, Nguyên Anh) (CT8 lát 2; bìa theo hệ; ấn riêng giữa bìa sinh từ id, #1303) | Do nhóm Tiên Giới (Dev A) sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 129 | `client/public/assets/items/kinh_huyet_anh_xuyen_tam.png` | Icon kinh quyển Huyết Ảnh Xuyên Tâm (vô sắc, Hoàng phẩm, Luyện Khí) (CT8 lát 3; bìa theo hệ; ấn riêng giữa bìa sinh từ id, #1303) | Do nhóm Tiên Giới (Dev A) sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 130 | `client/public/assets/items/kinh_su_tu_hong.png` | Icon kinh quyển Sư Tử Hống (vô sắc, Huyền phẩm, Trúc Cơ) (CT8 lát 3; bìa theo hệ; ấn riêng giữa bìa sinh từ id, #1303) | Do nhóm Tiên Giới (Dev A) sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 131 | `client/public/assets/items/kinh_cam_long_khau.png` | Icon kinh quyển Cầm Long Khấu (vô sắc, Huyền phẩm, Trúc Cơ) (CT8 lát 3; bìa theo hệ; ấn riêng giữa bìa sinh từ id, #1303) | Do nhóm Tiên Giới (Dev A) sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 132 | `client/public/assets/items/kinh_hoa_huyet_phe_nguyen.png` | Icon kinh quyển Hóa Huyết Phệ Nguyên (vô sắc, Huyền phẩm, Kim Đan) (CT8 lát 3; bìa theo hệ; ấn riêng giữa bìa sinh từ id, #1303) | Do nhóm Tiên Giới (Dev A) sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 133 | `client/public/assets/items/kinh_long_tuong_ho_the.png` | Icon kinh quyển Long Tượng Hộ Thể (vô sắc, Địa phẩm, Nguyên Anh) (CT8 lát 3; bìa theo hệ; ấn riêng giữa bìa sinh từ id, #1303) | Do nhóm Tiên Giới (Dev A) sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 134 | `client/public/assets/items/kinh_kim_thoa_xuyen_tam.png` | Icon kinh quyển Kim Thoa Xuyên Tâm (kim, Hoàng phẩm, Luyện Khí) (CT17 lát 1, G; bìa theo hệ kim) | Do nhóm Tiên Giới (Dev G) sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 135 | `client/public/assets/items/kinh_thuc_giap_phi_tan.png` | Icon kinh quyển Thực Giáp Phi Tán (kim, Huyền phẩm, Trúc Cơ) (CT17 lát 1, G; bìa theo hệ kim) | Do nhóm Tiên Giới (Dev G) sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 136 | `client/public/assets/items/kinh_thiet_sa_chuong.png` | Icon kinh quyển Thiết Sa Chưởng (thổ, Hoàng phẩm, Luyện Khí) (CT17 lát 1, G; bìa theo hệ thổ) | Do nhóm Tiên Giới (Dev G) sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 137 | `client/public/assets/items/kinh_chuong_vu_phong_lam.png` | Icon kinh quyển Chướng Vụ Phong Lâm (thổ, Địa phẩm, Nguyên Anh) (CT17 lát 1, G; bìa theo hệ thổ) | Do nhóm Tiên Giới (Dev G) sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 138 | `client/public/assets/items/kinh_me_hon_huong_quyet.png` | Icon kinh quyển Mê Hồn Hương Quyết (mộc, Huyền phẩm, Trúc Cơ) (CT17 lát 2, G; bìa theo hệ mộc, không dấu) | Do nhóm Tiên Giới (Dev G) sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 139 | `client/public/assets/items/kinh_man_da_hoa_kinh.png` | Icon kinh quyển Mạn Đà Hoa Kinh (mộc, Địa phẩm, Nguyên Anh) (CT17 lát 2, G; bìa theo hệ mộc, không dấu) | Do nhóm Tiên Giới (Dev G) sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 140 | `client/public/assets/items/kinh_loi_hoa_pha_ta_chuong.png` | Icon kinh quyển Lôi Hỏa Phá Tà Chưởng (chiêu Lôi Hỏa Chưởng; lôi, Trúc Cơ) (CT15 đợt 2, #1185, D; bìa theo hệ lôi, ấn sinh từ id) | Do nhóm Tiên Giới (Dev B) sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 141 | `client/public/assets/items/kinh_chan_hon_loi_phap.png` | Icon kinh quyển Chấn Hồn Lôi Pháp (chiêu Âm Lôi Chấn Hồn; lôi, Nguyên Anh) (CT15 đợt 2, #1185, D; bìa theo hệ lôi, ấn sinh từ id) | Do nhóm Tiên Giới (Dev B) sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 142 | `client/public/assets/items/kinh_thuc_hon_nhat_chi.png` | Icon kinh quyển U Hồn Chỉ (chiêu Thực Hồn Nhất Chỉ; âm, cg0 Luyện Khí theo E) (CT16 đợt 2 lô 1, #1186, E; B vẽ TRƯỚC dữ liệu chiêu; bìa tím đen mực, ấn sinh từ id) | Do nhóm Tiên Giới (Dev B) sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 143 | `client/public/assets/items/kinh_tich_da_phan_anh.png` | Icon kinh quyển Tịch Dạ Kiếm Quyết (chiêu Tịch Dạ Phân Ảnh; âm, cg1 theo E) (CT16 đợt 2 lô 1, #1186, E; B vẽ TRƯỚC dữ liệu chiêu; bìa xanh đêm, dấu kiếm) | Do nhóm Tiên Giới (Dev B) sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 144 | `client/public/assets/items/kinh_kho_mach_dan_luu.png` | Icon kinh quyển Khô Mạch Chỉ (chiêu Khô Mạch Đoạn Lưu; âm, cg3 theo E) (CT16 đợt 2 lô 1, #1186, E; B vẽ TRƯỚC dữ liệu chiêu; bìa đen thâm, viền lục độc, ấn sinh từ id) | Do nhóm Tiên Giới (Dev B) sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 145 | `client/public/assets/items/kinh_thuc_phat_am_trao.png` | Icon kinh quyển Thực Phách Âm Trảo (chiêu Thực Phách Âm Trảo; âm, cg2 theo E; dấu `trao` ba vệt vuốt cào) (CT16 đợt 2 lô 1, #1186, E; B vẽ TRƯỚC dữ liệu chiêu; bìa tím rượu, vệt trảo hồng tro; thay hai icon cg4 / cg5 đã gỡ ở #1387) | Do nhóm Tiên Giới (Dev B) sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 146 | `client/public/assets/items/kinh_huyet_co_bi_kinh.png` | Icon kinh quyển `kinh_huyet_co_bi_kinh` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 147 | `client/public/assets/items/kinh_huyet_ti_phuoc_than.png` | Icon kinh quyển `kinh_huyet_ti_phuoc_than` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 148 | `client/public/assets/items/kinh_no_dao_bai_khong.png` | Icon kinh quyển `kinh_no_dao_bai_khong` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 149 | `client/public/assets/items/kinh_thai_hoa_bo_nguyen.png` | Icon kinh quyển `kinh_thai_hoa_bo_nguyen` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 150 | `client/public/assets/items/kinh_toa_long_cam_na.png` | Icon kinh quyển `kinh_toa_long_cam_na` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 151 | `client/public/assets/items/kinh_bach_cot_hong_nhan.png` | Icon kinh quyển `kinh_bach_cot_hong_nhan` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 152 | `client/public/assets/items/kinh_huyet_trao_pha_mach.png` | Icon kinh quyển `kinh_huyet_trao_pha_mach` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 153 | `client/public/assets/items/kinh_niep_hon_doat_phat.png` | Icon kinh quyển `kinh_niep_hon_doat_phat` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 154 | `client/public/assets/items/kinh_am_phong_quyen_hon.png` | Icon kinh quyển `kinh_am_phong_quyen_hon` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 155 | `client/public/assets/items/kinh_huyet_mang_pha_giap.png` | Icon kinh quyển `kinh_huyet_mang_pha_giap` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 156 | `client/public/assets/items/kinh_ma_trao_phe_huyet.png` | Icon kinh quyển `kinh_ma_trao_phe_huyet` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 157 | `client/public/assets/items/kinh_phat_hoa_hang_ma.png` | Icon kinh quyển `kinh_phat_hoa_hang_ma` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 158 | `client/public/assets/items/kinh_quy_anh_me_tung.png` | Icon kinh quyển `kinh_quy_anh_me_tung` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 159 | `client/public/assets/items/kinh_quy_hoa_phe_hon.png` | Icon kinh quyển `kinh_quy_hoa_phe_hon` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 160 | `client/public/assets/items/kinh_bang_phach_than_cham.png` | Icon kinh quyển `kinh_bang_phach_than_cham` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 161 | `client/public/assets/items/kinh_giao_can_cung.png` | Icon kinh quyển `kinh_giao_can_cung` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 162 | `client/public/assets/items/kinh_han_suong_toa.png` | Icon kinh quyển `kinh_han_suong_toa` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 163 | `client/public/assets/items/kinh_loi_am_an.png` | Icon kinh quyển `kinh_loi_am_an` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 164 | `client/public/assets/items/kinh_tu_dien_thoa.png` | Icon kinh quyển `kinh_tu_dien_thoa` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 165 | `client/public/assets/items/kinh_chu_canh_dao_hong.png` | Icon kinh quyển `kinh_chu_canh_dao_hong` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 166 | `client/public/assets/items/kinh_hoa_duoc_no.png` | Icon kinh quyển `kinh_hoa_duoc_no` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 167 | `client/public/assets/items/kinh_xich_viem.png` | Icon kinh quyển `kinh_xich_viem` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 168 | `client/public/assets/items/bao_huyet_nguyet.png` | Icon vật phẩm `bao_huyet_nguyet` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 169 | `client/public/assets/items/bi_lang_hoang.png` | Icon vật phẩm `bi_lang_hoang` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 170 | `client/public/assets/items/cot_lang_vuong.png` | Icon vật phẩm `cot_lang_vuong` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 171 | `client/public/assets/items/hon_tinh_thien_lang.png` | Icon vật phẩm `hon_tinh_thien_lang` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 172 | `client/public/assets/items/kiem_nanh_nguyet.png` | Icon vật phẩm `kiem_nanh_nguyet` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 173 | `client/public/assets/items/nanh_nguyet.png` | Icon vật phẩm `nanh_nguyet` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 174 | `client/public/assets/items/phu_hon_thien_lang.png` | Icon vật phẩm `phu_hon_thien_lang` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 175 | `client/public/assets/items/kinh_tam_kiem_vo_hinh.png` | Icon kinh quyển `kinh_tam_kiem_vo_hinh` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 176 | `client/public/assets/items/kinh_thai_son_ap_dinh.png` | Icon kinh quyển `kinh_thai_son_ap_dinh` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 177 | `client/public/assets/items/kinh_xich_luyen_doan_hon.png` | Icon kinh quyển `kinh_xich_luyen_doan_hon` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 178 | `client/public/assets/items/manh_ao_liet_duong.png` | Icon vật phẩm `manh_ao_liet_duong` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 179 | `client/public/assets/items/manh_so_tran.png` | Icon vật phẩm `manh_so_tran` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 180 | `client/public/assets/items/kinh_am_hoa_thieu_cot.png` | Icon kinh quyển `kinh_am_hoa_thieu_cot` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 181 | `client/public/assets/items/kinh_huyet_lao_khon_thien.png` | Icon kinh quyển `kinh_huyet_lao_khon_thien` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 182 | `client/public/assets/items/kinh_huyet_ma_thon_thien.png` | Icon kinh quyển `kinh_huyet_ma_thon_thien` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 183 | `client/public/assets/items/huyet_anh_ngoa.png` | Icon vật phẩm `huyet_anh_ngoa` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 184 | `client/public/assets/items/huyet_anh_tinh.png` | Icon vật phẩm `huyet_anh_tinh` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 185 | `client/public/assets/items/huyet_tinh_boi.png` | Icon vật phẩm `huyet_tinh_boi` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 186 | `client/public/assets/items/tuy_phi_cuong.png` | Icon vật phẩm `tuy_phi_cuong` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 187 | `client/public/assets/items/cot_long_huyet.png` | Icon vật phẩm `cot_long_huyet` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 188 | `client/public/assets/items/gan_giao_han.png` | Icon vật phẩm `gan_giao_han` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 189 | `client/public/assets/items/giac_giao_long.png` | Icon vật phẩm `giac_giao_long` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 190 | `client/public/assets/items/lan_giao_long.png` | Icon vật phẩm `lan_giao_long` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 191 | `client/public/assets/items/trieu_hanh_ngoa.png` | Icon vật phẩm `trieu_hanh_ngoa` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 192 | `client/public/assets/items/vong_xuyen_boi.png` | Icon vật phẩm `vong_xuyen_boi` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 193 | `client/public/assets/items/xac_tram_ho.png` | Icon vật phẩm `xac_tram_ho` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 194 | `client/public/assets/items/bao_lan_giao.png` | Icon vật phẩm `bao_lan_giao` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 195 | `client/public/assets/items/kiem_giac_giao.png` | Icon vật phẩm `kiem_giac_giao` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 196 | `client/public/assets/items/phu_cot_long.png` | Icon vật phẩm `phu_cot_long` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 197 | `client/public/assets/items/kinh_am_nguyet_phuoc_hon.png` | Icon kinh quyển `kinh_am_nguyet_phuoc_hon` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 198 | `client/public/assets/items/kinh_cuu_minh_truy_hon.png` | Icon kinh quyển `kinh_cuu_minh_truy_hon` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 199 | `client/public/assets/items/kinh_quy_xa_ho_the.png` | Icon kinh quyển `kinh_quy_xa_ho_the` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 200 | `client/public/assets/items/kinh_thai_am_han_vuc.png` | Icon kinh quyển `kinh_thai_am_han_vuc` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 201 | `client/public/assets/items/bao_sa_giap.png` | Icon vật phẩm `bao_sa_giap` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 202 | `client/public/assets/items/duoi_cuu_tiet.png` | Icon vật phẩm `duoi_cuu_tiet` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 203 | `client/public/assets/items/gai_doc_hat_vuong.png` | Icon vật phẩm `gai_doc_hat_vuong` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 204 | `client/public/assets/items/kiem_hat_vi.png` | Icon vật phẩm `kiem_hat_vi` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 205 | `client/public/assets/items/kim_sa_phu.png` | Icon vật phẩm `kim_sa_phu` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 206 | `client/public/assets/items/kim_vi_cat.png` | Icon vật phẩm `kim_vi_cat` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 207 | `client/public/assets/items/nang_doc_hat.png` | Icon vật phẩm `nang_doc_hat` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 208 | `client/public/assets/items/sa_hanh_ngoa.png` | Icon vật phẩm `sa_hanh_ngoa` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 209 | `client/public/assets/items/tu_sa_boi.png` | Icon vật phẩm `tu_sa_boi` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 210 | `client/public/assets/items/tuy_tu_sa.png` | Icon vật phẩm `tuy_tu_sa` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 211 | `client/public/assets/items/kinh_bao_cat_phong_toa.png` | Icon kinh quyển `kinh_bao_cat_phong_toa` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 212 | `client/public/assets/items/kinh_doc_hoa_khai_no.png` | Icon kinh quyển `kinh_doc_hoa_khai_no` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 213 | `client/public/assets/items/kinh_giap_cat_ho_the.png` | Icon kinh quyển `kinh_giap_cat_ho_the` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 214 | `client/public/assets/items/manh_bia_chan_cua.png` | Icon vật phẩm `manh_bia_chan_cua` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 215 | `client/public/assets/items/manh_bia_vuc_sau.png` | Icon vật phẩm `manh_bia_vuc_sau` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 216 | `client/public/assets/items/hanh_quan_ngoa.png` | Icon vật phẩm `hanh_quan_ngoa` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 217 | `client/public/assets/items/tuong_lenh_boi.png` | Icon vật phẩm `tuong_lenh_boi` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 218 | `client/public/assets/items/am_binh_lenh.png` | Icon vật phẩm `am_binh_lenh` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 219 | `client/public/assets/items/bao_khoi_giap.png` | Icon vật phẩm `bao_khoi_giap` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 220 | `client/public/assets/items/co_khoi_hach.png` | Icon vật phẩm `co_khoi_hach` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 221 | `client/public/assets/items/co_khoi_tan_giap.png` | Icon vật phẩm `co_khoi_tan_giap` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 222 | `client/public/assets/items/hon_nguyen_kim_tuy.png` | Icon vật phẩm `hon_nguyen_kim_tuy` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 223 | `client/public/assets/items/kiem_tan_y.png` | Icon vật phẩm `kiem_tan_y` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 224 | `client/public/assets/items/phu_khoi_hach.png` | Icon vật phẩm `phu_khoi_hach` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 225 | `client/public/assets/items/tan_kiem_y.png` | Icon vật phẩm `tan_kiem_y` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 226 | `client/public/assets/items/manh_tan_bia_kiem_trach.png` | Icon vật phẩm `manh_tan_bia_kiem_trach` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 227 | `client/public/assets/items/bach_ho_sat_cot.png` | Icon vật phẩm `bach_ho_sat_cot` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 228 | `client/public/assets/items/bao_hao_quang.png` | Icon vật phẩm `bao_hao_quang` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 229 | `client/public/assets/items/con_bang_tan_vu.png` | Icon vật phẩm `con_bang_tan_vu` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 230 | `client/public/assets/items/khoen_xich_phong_an.png` | Icon vật phẩm `khoen_xich_phong_an` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 231 | `client/public/assets/items/kiem_pha_an.png` | Icon vật phẩm `kiem_pha_an` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 232 | `client/public/assets/items/manh_hao_quang.png` | Icon vật phẩm `manh_hao_quang` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 233 | `client/public/assets/items/phu_phong_an.png` | Icon vật phẩm `phu_phong_an` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 234 | `client/public/assets/items/tan_anh_phach.png` | Icon vật phẩm `tan_anh_phach` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 235 | `client/public/assets/items/thien_giai_ngoa.png` | Icon vật phẩm `thien_giai_ngoa` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 236 | `client/public/assets/items/thien_mon_boi.png` | Icon vật phẩm `thien_mon_boi` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 237 | `client/public/assets/items/la_kho_hinh_cua.png` | Icon vật phẩm `la_kho_hinh_cua` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 238 | `client/public/assets/items/manh_xich_phong_an.png` | Icon vật phẩm `manh_xich_phong_an` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 239 | `client/public/assets/items/kinh_am_binh_khoa_tran.png` | Icon kinh quyển `kinh_am_binh_khoa_tran` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 240 | `client/public/assets/items/kinh_hao_quang_chieu_the.png` | Icon kinh quyển `kinh_hao_quang_chieu_the` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 241 | `client/public/assets/items/kinh_khoi_loi_ho_phap.png` | Icon kinh quyển `kinh_khoi_loi_ho_phap` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 242 | `client/public/assets/items/kinh_loi_kiep_giang_the.png` | Icon kinh quyển `kinh_loi_kiep_giang_the` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 243 | `client/public/assets/items/kinh_van_kiem_quy_phong.png` | Icon kinh quyển `kinh_van_kiem_quy_phong` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 244 | `client/public/assets/items/kinh_xich_phong_an_toa.png` | Icon kinh quyển `kinh_xich_phong_an_toa` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 245 | `client/public/assets/items/an_dung_nhin.png` | Icon vật phẩm `an_dung_nhin` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 246 | `client/public/assets/items/an_mo_ra.png` | Icon vật phẩm `an_mo_ra` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 247 | `client/public/assets/items/an_phong_tiep.png` | Icon vật phẩm `an_phong_tiep` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 248 | `client/public/assets/items/hoan_hon_dan.png` | Icon vật phẩm `hoan_hon_dan` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 249 | `client/public/assets/items/nap_linh_dan.png` | Icon vật phẩm `nap_linh_dan` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 250 | `client/public/assets/items/tai_tao_dan.png` | Icon vật phẩm `tai_tao_dan` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 251 | `client/public/assets/items/tu_linh_dan.png` | Icon vật phẩm `tu_linh_dan` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 252 | `client/public/assets/items/bao_huyet_dan.png` | Icon vật phẩm `bao_huyet_dan` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 253 | `client/public/assets/items/loi_am_dan.png` | Icon vật phẩm `loi_am_dan` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 254 | `client/public/assets/items/trang_dam_dan.png` | Icon vật phẩm `trang_dam_dan` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 255 | `client/public/assets/items/phu_am_uhon.png` | Icon vật phẩm `phu_am_uhon` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 256 | `client/public/assets/items/phu_bang_huyenbang.png` | Icon vật phẩm `phu_bang_huyenbang` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 257 | `client/public/assets/items/phu_phong_thanhphong.png` | Icon vật phẩm `phu_phong_thanhphong` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 258 | `client/public/assets/items/phu_tho_nhambich.png` | Icon vật phẩm `phu_tho_nhambich` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 259 | `client/public/assets/items/phu_thuy_thanhuyen.png` | Icon vật phẩm `phu_thuy_thanhuyen` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 260 | `client/public/assets/items/phu_am_doansinh.png` | Icon vật phẩm `phu_am_doansinh` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 261 | `client/public/assets/items/phu_bang_tuyetvuc.png` | Icon vật phẩm `phu_bang_tuyetvuc` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 262 | `client/public/assets/items/phu_thuy_thanhlien.png` | Icon vật phẩm `phu_thuy_thanhlien` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 263 | `client/public/assets/items/kinh_am_han_quyet.png` | Icon kinh quyển `kinh_am_han_quyet` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 264 | `client/public/assets/items/kinh_ngu_phong_quyet.png` | Icon kinh quyển `kinh_ngu_phong_quyet` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 265 | `client/public/assets/items/kinh_phong_nguyet_quyet.png` | Icon kinh quyển `kinh_phong_nguyet_quyet` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 266 | `client/public/assets/items/kinh_bang_co_ngoc_cot.png` | Icon kinh quyển `kinh_bang_co_ngoc_cot` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 267 | `client/public/assets/items/kinh_cau_hon_toa.png` | Icon kinh quyển `kinh_cau_hon_toa` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 268 | `client/public/assets/items/kinh_han_phach_chu.png` | Icon kinh quyển `kinh_han_phach_chu` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 269 | `client/public/assets/items/chau_mi_ho.png` | Icon vật phẩm `chau_mi_ho` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 270 | `client/public/assets/items/da_ho_lam_hai.png` | Icon vật phẩm `da_ho_lam_hai` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 271 | `client/public/assets/items/mat_ho.png` | Icon vật phẩm `mat_ho` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 272 | `client/public/assets/items/van_tuong_ho_dien.png` | Icon vật phẩm `van_tuong_ho_dien` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 273 | `client/public/assets/items/kinh_cuu_thien_cuong_phong.png` | Icon kinh quyển `kinh_cuu_thien_cuong_phong` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 274 | `client/public/assets/items/kinh_cuu_u_han_ma_kinh.png` | Icon kinh quyển `kinh_cuu_u_han_ma_kinh` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 275 | `client/public/assets/items/kinh_thanh_minh_phong_kinh.png` | Icon kinh quyển `kinh_thanh_minh_phong_kinh` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 276 | `client/public/assets/items/kinh_cuu_tieu_than_loi.png` | Icon kinh quyển `kinh_cuu_tieu_than_loi` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 277 | `client/public/assets/items/kinh_huyet_son_bat_dong.png` | Icon kinh quyển `kinh_huyet_son_bat_dong` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 278 | `client/public/assets/items/kinh_kho_hon_an_than.png` | Icon kinh quyển `kinh_kho_hon_an_than` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 279 | `client/public/assets/items/kinh_phan_thien_liet_diem.png` | Icon kinh quyển `kinh_phan_thien_liet_diem` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 280 | `client/public/assets/items/linh_xa_chau.png` | Icon vật phẩm `linh_xa_chau` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 281 | `client/public/assets/items/xa_dam.png` | Icon vật phẩm `xa_dam` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 282 | `client/public/assets/items/xa_quan_nghich_lan.png` | Icon vật phẩm `xa_quan_nghich_lan` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 283 | `client/public/assets/items/xa_thue.png` | Icon vật phẩm `xa_thue` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 284 | `client/public/assets/items/ho_bi.png` | Icon vật phẩm `ho_bi` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 285 | `client/public/assets/items/ho_cot.png` | Icon vật phẩm `ho_cot` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 286 | `client/public/assets/items/ho_nha.png` | Icon vật phẩm `ho_nha` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 287 | `client/public/assets/items/vien_mao.png` | Icon vật phẩm `vien_mao` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 288 | `client/public/assets/items/vien_tam_huyet.png` | Icon vật phẩm `vien_tam_huyet` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 289 | `client/public/assets/items/xuyen_bich_giac.png` | Icon vật phẩm `xuyen_bich_giac` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 290 | `client/public/assets/items/hung_bi.png` | Icon vật phẩm `hung_bi` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 291 | `client/public/assets/items/hung_chuong.png` | Icon vật phẩm `hung_chuong` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 292 | `client/public/assets/items/hung_dam.png` | Icon vật phẩm `hung_dam` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 293 | `client/public/assets/items/thai_nhac_dam.png` | Icon vật phẩm `thai_nhac_dam` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 294 | `client/public/assets/items/kinh_kho_vinh_nhat_niem.png` | Icon kinh quyển `kinh_kho_vinh_nhat_niem` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 295 | `client/public/assets/items/kinh_thi_hong_chan_hon.png` | Icon kinh quyển `kinh_thi_hong_chan_hon` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 296 | `client/public/assets/items/kinh_thien_loi_cuu_giang.png` | Icon kinh quyển `kinh_thien_loi_cuu_giang` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 297 | `client/public/assets/items/kinh_tu_truc_phi_diep.png` | Icon kinh quyển `kinh_tu_truc_phi_diep` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 298 | `client/public/assets/items/kinh_khai_thien_quyen.png` | Icon kinh quyển `kinh_khai_thien_quyen` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 299 | `client/public/assets/items/kinh_van_hon_chu.png` | Icon kinh quyển `kinh_van_hon_chu` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 300 | `client/public/assets/items/kinh_huyen_hon_tru_mo.png` | Icon kinh quyển `kinh_huyen_hon_tru_mo` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 301 | `client/public/assets/items/kinh_minh_khong_miet_hon.png` | Icon kinh quyển `kinh_minh_khong_miet_hon` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 302 | `client/public/assets/items/kinh_vong_xuyen_hu_mo.png` | Icon kinh quyển `kinh_vong_xuyen_hu_mo` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 303 | `client/public/assets/items/kinh_bang_tien_vu.png` | Icon kinh quyển `kinh_bang_tien_vu` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 304 | `client/public/assets/items/kinh_cuong_phong_vu.png` | Icon kinh quyển `kinh_cuong_phong_vu` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 305 | `client/public/assets/items/kinh_han_thi_chuong.png` | Icon kinh quyển `kinh_han_thi_chuong` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 306 | `client/public/assets/items/kinh_han_tiem_phuc.png` | Icon kinh quyển `kinh_han_tiem_phuc` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 307 | `client/public/assets/items/kinh_phong_huyen_hao.png` | Icon kinh quyển `kinh_phong_huyen_hao` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 308 | `client/public/assets/items/kinh_phong_lam_phuc.png` | Icon kinh quyển `kinh_phong_lam_phuc` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 309 | `client/public/assets/items/cuc_vang.png` | Icon vật phẩm `cuc_vang` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 310 | `client/public/assets/items/lan_bang.png` | Icon vật phẩm `lan_bang` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 311 | `client/public/assets/items/nam_chi_do.png` | Icon vật phẩm `nam_chi_do` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 312 | `client/public/assets/items/sam.png` | Icon vật phẩm `sam` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 313 | `client/public/assets/items/trung_bach_hac.png` | Icon vật phẩm `trung_bach_hac` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 314 | `client/public/assets/items/trung_bach_linh_ho.png` | Icon vật phẩm `trung_bach_linh_ho` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 315 | `client/public/assets/items/trung_bach_van_au_ho.png` | Icon vật phẩm `trung_bach_van_au_ho` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 316 | `client/public/assets/items/trung_kim_mao_thu.png` | Icon vật phẩm `trung_kim_mao_thu` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 317 | `client/public/assets/items/trung_ngan_nguyet_au_lang.png` | Icon vật phẩm `trung_ngan_nguyet_au_lang` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 318 | `client/public/assets/items/trung_thanh_ngoc_linh_xa.png` | Icon vật phẩm `trung_thanh_ngoc_linh_xa` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 319 | `client/public/assets/items/tran_ban_ho_tran.png` | Icon vật phẩm `tran_ban_ho_tran` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 320 | `client/public/assets/items/tran_ban_khon_tran.png` | Icon vật phẩm `tran_ban_khon_tran` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
| 321 | `client/public/assets/items/tran_ban_tu_linh.png` | Icon vật phẩm `tran_ban_tu_linh` | Do nhóm Tiên Giới sinh bằng `client/scripts/gen-assets.mjs` | **CC0 1.0** | ✓ Hợp lệ |
<!-- AUTO-RA-SOAT-ITEM-ROWS:END -->

> Hàng 2-3 (atlas) chứa toàn bộ khung nhân vật, quái, NPC, vật phẩm (xem 2b). Hàng 4-19 và các hàng từ 28 trở đi chứa biểu tượng vật phẩm và kinh quyển trong thế giới: 69 khớp 69 mặt hàng trong `ITEMS` của `shared/` (gồm 3 đan hộ đạo hàng 87-89, #763, vẽ SAU dữ liệu của Dev D, và 9 phù hàng 90-98, #817, vẽ SAU dữ liệu của Dev G) (mọi vật phẩm đều có icon riêng, không món nào dùng ảnh thay thế) + 12 icon Hàn Vân Lĩnh (hàng 69-80, M7.5 #506) + 6 icon kinh quyển đợt 2 (hàng 81-86, #654, A) vẽ TRƯỚC vật phẩm trong `shared/` + 6 icon kinh quyển Kim / Thổ (hàng 99-104, CT6 lát 1 #1051, A) + 6 icon chiêu dạng mới (hàng 105-110, CT9 lát 1 #1054, A) + 7 icon kinh quyển hệ Mộc/Thủy (hàng 111-117, CT7 #1052, E) + 6 icon kinh quyển Hỏa / Băng / Âm / Lôi / Phong (hàng 118-123, CT8 lát 1, A) và 5 icon kinh quyển Nguyên Anh (hàng 124-128, CT8 lát 2, A) và 5 icon kinh quyển vô sắc (hàng 129-133, CT8 lát 3, A) và 4 icon kinh quyển Kim / Thổ (hàng 134-137, CT17 lát 1, G) và 2 icon kinh quyển Mộc (hàng 138-139, CT17 lát 2, G) và 2 icon kinh quyển Lôi (hàng 140-141, CT15 đợt 2, #1185, D; B vẽ SAU dữ liệu) vẽ TRƯỚC dữ liệu (id chưa có trong `ITEMS` thì vô hại; A / Dev D / Dev E thêm dữ liệu sau).

> **Atlas Hóa Thần (29/11/2026, Dev B; gói tải theo nhu cầu, NGOÀI phạm vi quét `assets/`, `icons/`, `fonts/` ở trên):** `client/public/packs/atlas-hoa_than/atlas.png` + `atlas.json` (gói `atlas:hoa_than` trong `client/public/packs/manifest.json`, kiểm bằng `npm run check:budget`: trần 256 KB mỗi gói, KHÔNG precache). Sinh bằng `gen-assets.mjs` (`drawWolfLord`, `buildHoaThanAtlas`) như atlas chính, CC0 1.0, dòng ghi công ở `CREDITS.md`. Atlas chính GIỮ <= 2048 px cao và không thêm khung quái; khung nào chưa vẽ riêng thì mượn BÍ DANH (không tốn điểm ảnh). Hiện có 10 loài (Lang Vương, Thiên Lang Vương, sáu quái + hai trùm Uy Vân Kinh; mỗi loài 10 khung). **Mỗi chương một gói** (30/11/2026): sáu quái thường + ba trùm Giao Triều Khư (ba loài Giao + ba hồn nước + Giao Hoàng, Long Huyết Giao Vương, Trầm Uyên Lão Giao) nằm ở gói RIÊNG `atlas:luyen_hu` (`client/public/packs/atlas-luyen_hu/`, ~80 KB; bảng `MONSTER_ATLAS_PACKS` ở `client/src/gfx/atlas-overlay.ts`), để người chơi Lang Hoang / Uy Vân không tải hình của bản đồ chưa tới; U Hồn Điện (Hạt tộc: sáu quái thường + hai trùm Hạt, hàm `drawHat`) có gói thứ ba RIÊNG `atlas:hop_the` (`client/public/packs/atlas-hop_the/`, ~81 KB, `maps = ['u_hon_dien']`, 30/11/2026); khung BÍ DANH của các loài này ở atlas chính GIỮ làm hình mượn khi chưa có gói; test `client/src/atlas-hoa-than.test.ts` canh và `client/scripts/check-atlas-hoa-than.mjs` (Chrome thật, ca 2 / 2b / 2c) kiểm đường tải thật.
>
> **Ấn kinh quyển (#1303, B):** quyển KHÔNG có dấu vẽ tay trong bảng `BOOKS` (`gen-assets.mjs`) tự có "ấn" 7 x 7 đối xứng sinh tất định từ id (`client/scripts/book-marks.mjs`; luật chống chữ Hán: không nét liền dài từ 4 điểm trở lên), nên quyển mới của G / D / E không phải vẽ tay. `client/scripts/book-marks.test.ts` giữ bất biến cho mọi quyển học được: không hai icon giống hệt, không cùng (bìa, viền, dấu), và hai quyển bìa + viền gần nhau phải khác nhau từ 10 điểm ảnh ở vùng dấu (trùng thì thêm `salt` ở phần tử thứ tư của mục `BOOKS`). Số khung atlas không đổi (mỗi quyển đã có khung).

<!-- AUTO-RA-SOAT-ATLAS-HEADER:START -->### 2b. Khung atlas (tệp 2-3) sau NPC `tran_uy` (D7 #755, E): 1430 khung, toàn bộ sinh bằng `gen-assets.mjs`<!-- AUTO-RA-SOAT-ATLAS-HEADER:END -->

| Nhóm khung | Số khung | Nội dung |
|---|:---:|---|
| `me`, `other` | 41 + 41 | Nhân vật (mình / người khác): 4 hướng x đứng / đi / chém, tư thế bị đánh `-hurt-<hướng>`, gục `-die-0..3` |
| `robe-*` | 123 | Ba bộ pháp bào `tho_nhung_bao`, `hac_ho_bao`, `xich_lan_bao` (3 x 41 khung như trên) |
| `mon-*` | 140 | **9 yêu thú x 10 khung** (đứng, đi 0-1, đánh `atk-0..1`, bị đánh `hurt`, gục `die-0..3`): `tho`, `lang`, `ho`, `mang` và **M6 #407** `suong_ho`, `thach_quy`, `doc_thiem`, `hac_giao`, `yeu_vuong` và **M7.5b #506** (B, vẽ TRƯỚC khi loài vào `shared/`) `han_lang` (sói băng), `phong_nha` (chim nanh thép), `cot_tuong` (voi xương), `doc_tuoc` (sẻ độc), `thien_han_vuong` (trùm sư tử băng): **14 loài x 10 khung** (không còn "9 yêu thú x 10") |
| `npc-*` | 15 | `truong_tran`, `duoc_su`, `tho_ren`, `cao_thi`, `lai_buon`, `thu_mon` và **M6** `tram_truong`, `lai_buon_suong`, `tho_ren_suong` và **#763** `lao_dan` (Mộc Diên, lão đan sư ôm lò đan) và **#817** `lao_phu` (Tô Linh Ấn, lão phù sư giơ dải phù) và **D7 #755** `tran_uy` (trạm úy Hắc Phong, cầm thương) |
<!-- AUTO-RA-SOAT-ATLAS-ITEM-ROW:START -->| `item-*` | 310 | Biểu tượng vật phẩm trong thế giới (rơi trên đất), một khung cho mỗi icon ở bảng trên |<!-- AUTO-RA-SOAT-ATLAS-ITEM-ROW:END -->
| `swordbeam`, `dot` | 1 + 1 | Kiếm khí, chấm nhỏ dùng chung |

Tư thế đánh / bị đánh / gục của yêu thú và nhân vật suy từ khung đi / đứng bằng biến đổi + đổi màu NGAY trong script (không có ảnh ngoài).

### 2c. Mô-đun đồ hoạ vẽ bằng mã lúc chạy (không có tệp ảnh; không thuộc phạm vi quét của `check:credits`)

| Mô-đun | Sinh ra | Ghi chú nguồn |
|---|---|---|
| `client/src/textures.ts` | Vòng sáng thiền định, tia sáng đột phá, minimap, dấu ấn quyết đấu, texture tạm | Canvas 2D, do nhóm viết |
| `client/src/audio.ts` | Nhạc nền ngũ cung, SFX | Web Audio API, tổng hợp thời gian thực |
| `client/src/gfx/decor-tileset.ts` | Tileset trang trí mỗi bản đồ (10 khung 32x32 theo `MapStyle.decor.palette`, kể cả **Âm Sương Trạch**) | Canvas 2D, tất định theo hạt giống bản đồ |
| `client/src/gfx/map-light.ts`, `map-fog.ts`, `map-water.ts` | Ánh sáng + vignette, sương trôi, mặt nước lấp lánh (texture ~64 KB / 64 KB / 128x32) | Canvas 2D, màu từ `MapStyle` (`gfx/map-style.ts`: Lạc Hà, Hắc Phong, Âm Sương, bí cảnh) |
| `client/src/gfx/fx/atlas.ts` | Atlas hạt 192x32 (6 khung) + phông bit-map chữ bay | Hạt: Canvas 2D. **Phông bit-map: hình chữ lấy từ phông hệ thống / Noto Serif** (SIL OFL 1.1, đã có `client/public/fonts/OFL.txt` và dòng ở `CREDITS.md` mục 6): OFL cho phép nhúng, không phải tài sản ngoài mới |
| `client/src/gfx/anim/entity-lod.ts` | Texture bóng đốm dưới chân | Canvas 2D |
| `client/index.html` (`<symbol id="i-...">`) | 12 biểu tượng nút HUD / hành động bằng SVG nét đơn | Tự vẽ, thay chữ Hán (`QUYET_DINH_M3` mục 12) |

### 2d. Ảnh chụp màn hình trong `docs/` (không phải tài sản phát hành)

`docs/screenshots/` (kể cả bộ M6: `m6-ban-do/` Hắc Phong + Âm Sương x 5 khung, `m6-nhat-ky/`, `m6-ren-cua-hang/`, `hieu-ung-hac-giao.webp`) và `docs/screenshots/m5-baseline/` đều CHỤP TỪ CHÍNH GAME (chế độ mock, `capture-viewports.mjs`, `snap-*.mjs`, `check-*.mjs --shot`) nên chỉ chứa tài sản của Tiên Giới ở trên; không có ảnh chụp trò chơi khác, không ảnh stock. Không vào `client/dist` (không được phát hành cùng ứng dụng).

---

### 2e. Tài sản có AI sinh nháp (SDXL base, FLUX.3 Klein)

- Số tệp ảnh AI trong `client/public/assets/ai/`: **6 tệp** (`login_bg.webp`, nền màn đăng nhập; và 5 thẻ minh hoạ bản đồ, cả sáu thay bằng ảnh FLUX.3 Klein ngày 26/12/2026 (mục 109): `the_lac_ha`, `the_hac_phong`, `the_linh_hu`, `the_am_suong`, `the_han_van`; đường kiểm tự động có từ TRƯỚC khi ảnh đầu tiên vào).
- **Gói tải theo nhu cầu `art:trum`** (`client/public/packs/art-trum/`, KHÔNG đếm vào con số trên): **29 tệp** thẻ trùm: 4 của lô 2 (`the_xich_mang`, `the_hac_giao`, `the_thien_han_vuong`, `the_yeu_vuong`, 384x384, <= 30 KB mỗi ảnh) và 25 của lô 4 (FLUX.3 Klein, 192x192, <= 12 KB, #3222), cùng luật nguồn như `assets/ai` (`check:credits` `aiAssetDirs`); bảng dưới liệt kê chung.
- **Gói tải theo nhu cầu `art:npc`** (`client/public/packs/art-npc/`, KHÔNG đếm vào con số trên): **27 tệp** chân dung NPC vẽ bằng FLUX.3 Klein (256x256, nền trong, <= 20 KB mỗi ảnh; QUYET_DINH_M3 mục 109, 113), cùng luật nguồn như `assets/ai`.
- **Gói tải theo nhu cầu `art:map_<mapId>`** (`client/public/packs/art-map_<mapId>/`, KHÔNG đếm vào con số trên): **11 gói, mỗi gói một tệp** thẻ bản đồ (FLUX.3 Klein, 624x416, <= 40 KB, #3222), cùng luật nguồn như `assets/ai`.
- Mỗi ảnh vào đây phải có: tệp nguồn `docs/art/nguon/<tên>.json` (đủ trường mục 9.3 của `docs/KE_HOACH_DO_HOA_AI.md`, `finalSha256` khớp), một dòng ở `CREDITS.md` mục 7, không siêu dữ liệu (PNG không `tEXt` / `iTXt` / `zTXt` / `eXIf`, WebP không `EXIF` / `XMP `), chỉ model SDXL base hoặc FLUX.3 Klein và không LoRA, người duyệt xác nhận không chữ và không giống game khác, dung lượng <= trần `static.aiAssets` (mỗi ảnh 150 KB, tổng 300 KB).
- Bảng ảnh (thêm hàng khi có ảnh; `credits.test.ts` đếm số tệp thật và so với con số "N tệp" ở trên):

| Ảnh | Tệp nguồn | Ngày | Người duyệt |
|---|---|---|---|
| `client/public/assets/ai/login_bg.webp` | `docs/art/nguon/login_bg.json` | 2026-12-26 (sinh 2026-12-26) | Dev N (xem cả ảnh ở cỡ thật và phóng các chỗ nghi có chữ: không chữ / ký tự giả / chữ ký, không người, không logo) |
| `client/public/assets/ai/the_lac_ha.webp` | `docs/art/nguon/the_lac_ha.json` | 2026-12-26 (sinh 2026-12-26) | Dev N (xem cả ảnh ở cỡ thật và phóng các chỗ nghi có chữ: không chữ / ký tự giả / chữ ký, không người, không logo) |
| `client/public/assets/ai/the_hac_phong.webp` | `docs/art/nguon/the_hac_phong.json` | 2026-12-26 (sinh 2026-12-26) | Dev N (xem cả ảnh ở cỡ thật và phóng các chỗ nghi có chữ: không chữ / ký tự giả / chữ ký, không người, không logo) |
| `client/public/assets/ai/the_linh_hu.webp` | `docs/art/nguon/the_linh_hu.json` | 2026-12-26 (sinh 2026-12-26) | Dev N (xem cả ảnh ở cỡ thật và phóng các chỗ nghi có chữ: không chữ / ký tự giả / chữ ký, không người, không logo) |
| `client/public/assets/ai/the_am_suong.webp` | `docs/art/nguon/the_am_suong.json` | 2026-12-26 (sinh 2026-12-26) | Dev N (xem cả ảnh ở cỡ thật và phóng các chỗ nghi có chữ: không chữ / ký tự giả / chữ ký, không người, không logo) |
| `client/public/assets/ai/the_han_van.webp` | `docs/art/nguon/the_han_van.json` | 2026-12-26 (sinh 2026-12-26) | Dev N (xem cả ảnh ở cỡ thật và phóng các chỗ nghi có chữ: không chữ / ký tự giả / chữ ký, không người, không logo) |
| `client/public/packs/art-trum/the_xich_mang.webp` | `docs/art/nguon/the_xich_mang.json` | 2026-11-17 (sinh 2026-11-17) | Dev B (xem cả 16 ảnh thô của lô 2, hai ứng viên cuối ở 640 px, ảnh cuối ở cỡ thật và thu nhỏ 64 px: không chữ / ký tự giả / chữ ký, không người, không logo) |
| `client/public/packs/art-trum/the_hac_giao.webp` | `docs/art/nguon/the_hac_giao.json` | 2026-11-17 (sinh 2026-11-17) | Dev B (xem cả 16 ảnh thô của lô 2, hai ứng viên cuối ở 640 px, ảnh cuối ở cỡ thật và thu nhỏ 64 px: không chữ / ký tự giả / chữ ký, không người, không logo) |
| `client/public/packs/art-trum/the_thien_han_vuong.webp` | `docs/art/nguon/the_thien_han_vuong.json` | 2026-11-17 (sinh 2026-11-17) | Dev B (xem cả 16 ảnh thô của lô 2, hai ứng viên cuối ở 640 px, ảnh cuối ở cỡ thật và thu nhỏ 64 px: không chữ / ký tự giả / chữ ký, không người, không logo) |
| `client/public/packs/art-trum/the_yeu_vuong.webp` | `docs/art/nguon/the_yeu_vuong.json` | 2026-11-17 (sinh 2026-11-17) | Dev B (xem cả 16 ảnh thô của lô 2, hai ứng viên cuối ở 640 px, ảnh cuối ở cỡ thật và thu nhỏ 64 px: không chữ / ký tự giả / chữ ký, không người, không logo) |
| `client/public/packs/art-npc/npc_truong_tran.webp` | `docs/art/nguon/npc_truong_tran.json` | 2026-12-26 (sinh 2026-12-26) | Người dùng duyệt tự động (mục 109); Dev N xem ở 256 / 96 / 64 px, phóng 400 % chỗ giống chữ |
| `client/public/packs/art-npc/npc_duoc_su.webp` | `docs/art/nguon/npc_duoc_su.json` | 2026-12-26 (sinh 2026-12-26) | Người dùng duyệt tự động (mục 109); Dev N xem ở 256 / 96 / 64 px, phóng 400 % chỗ giống chữ |
| `client/public/packs/art-npc/npc_tho_ren.webp` | `docs/art/nguon/npc_tho_ren.json` | 2026-12-26 (sinh 2026-12-26) | Người dùng duyệt tự động (mục 109); Dev N xem ở 256 / 96 / 64 px, phóng 400 % chỗ giống chữ |
| `client/public/packs/art-npc/npc_lai_buon.webp` | `docs/art/nguon/npc_lai_buon.json` | 2026-12-26 (sinh 2026-12-26) | Người dùng duyệt tự động (mục 109); Dev N xem ở 256 / 96 / 64 px, phóng 400 % chỗ giống chữ |
| `client/public/packs/art-npc/npc_tran_uy.webp` | `docs/art/nguon/npc_tran_uy.json` | 2026-12-26 (sinh 2026-12-26) | Người dùng duyệt tự động (mục 109); Dev N xem ở 256 / 96 / 64 px, phóng 400 % chỗ giống chữ |
| `client/public/packs/art-npc/npc_tram_truong.webp` | `docs/art/nguon/npc_tram_truong.json` | 2026-12-26 (sinh 2026-12-26) | Người dùng duyệt tự động (mục 109); Dev N xem ở 256 / 96 / 64 px, phóng 400 % chỗ giống chữ |
| `client/public/packs/art-npc/npc_lai_buon_suong.webp` | `docs/art/nguon/npc_lai_buon_suong.json` | 2026-12-26 (sinh 2026-12-26) | Người dùng duyệt tự động (mục 109); Dev N xem ở 256 / 96 / 64 px, phóng 400 % chỗ giống chữ |
| `client/public/packs/art-npc/npc_tho_ren_suong.webp` | `docs/art/nguon/npc_tho_ren_suong.json` | 2026-12-26 (sinh 2026-12-26) | Người dùng duyệt tự động (mục 109); Dev N xem ở 256 / 96 / 64 px, phóng 400 % chỗ giống chữ |
| `client/public/packs/art-npc/npc_tram_truong_han.webp` | `docs/art/nguon/npc_tram_truong_han.json` | 2026-12-26 (sinh 2026-12-26) | Người dùng duyệt tự động (mục 109); Dev N xem ở 256 / 96 / 64 px, phóng 400 % chỗ giống chữ |
| `client/public/packs/art-npc/npc_lai_buon_han.webp` | `docs/art/nguon/npc_lai_buon_han.json` | 2026-12-26 (sinh 2026-12-26) | Người dùng duyệt tự động (mục 109); Dev N xem ở 256 / 96 / 64 px, phóng 400 % chỗ giống chữ |
| `client/public/packs/art-npc/npc_tho_ren_han.webp` | `docs/art/nguon/npc_tho_ren_han.json` | 2026-12-26 (sinh 2026-12-26) | Người dùng duyệt tự động (mục 109); Dev N xem ở 256 / 96 / 64 px, phóng 400 % chỗ giống chữ |
| `client/public/packs/art-npc/npc_thu_mon.webp` | `docs/art/nguon/npc_thu_mon.json` | 2026-12-26 (sinh 2026-12-26) | Người dùng duyệt tự động (mục 109); Dev N xem ở 256 / 96 / 64 px, phóng 400 % chỗ giống chữ |
| `client/public/packs/art-npc/npc_lao_dan.webp` | `docs/art/nguon/npc_lao_dan.json` | 2026-12-26 (sinh 2026-12-26) | Người dùng duyệt tự động (mục 109); Dev N xem ở 256 / 96 / 64 px, phóng 400 % chỗ giống chữ |
| `client/public/packs/art-npc/npc_lao_phu.webp` | `docs/art/nguon/npc_lao_phu.json` | 2026-12-26 (sinh 2026-12-26) | Người dùng duyệt tự động (mục 109); Dev N xem ở 256 / 96 / 64 px, phóng 400 % chỗ giống chữ |
| `client/public/packs/art-npc/npc_tho_ren_tuyet_dao.webp` | `docs/art/nguon/npc_tho_ren_tuyet_dao.json` | 2026-12-26 (sinh 2026-12-26) | Người dùng duyệt tự động (mục 109); Dev N xem ở 256 / 96 / 64 px, phóng 400 % chỗ giống chữ |
| `client/public/packs/art-npc/npc_quan_uy_tuyet_dao.webp` | `docs/art/nguon/npc_quan_uy_tuyet_dao.json` | 2026-12-26 (sinh 2026-12-26) | Người dùng duyệt tự động (mục 109); Dev N xem ở 256 / 96 / 64 px, phóng 400 % chỗ giống chữ |
| `client/public/packs/art-npc/npc_lai_buon_tuyet_dao.webp` | `docs/art/nguon/npc_lai_buon_tuyet_dao.json` | 2026-12-26 (sinh 2026-12-26) | Người dùng duyệt tự động (mục 109); Dev N xem ở 256 / 96 / 64 px, phóng 400 % chỗ giống chữ |
| `client/public/packs/art-npc/npc_do_thap_tam_nuong.webp` | `docs/art/nguon/npc_do_thap_tam_nuong.json` | 2026-12-26 (sinh 2026-12-26) | Người dùng duyệt tự động (mục 109); Dev N xem ở 256 / 96 / 64 px, phóng 400 % chỗ giống chữ |
| `client/public/packs/art-npc/npc_doan_moc_thu.webp` | `docs/art/nguon/npc_doan_moc_thu.json` | 2026-12-26 (sinh 2026-12-26) | Người dùng duyệt tự động (mục 109); Dev N xem ở 256 / 96 / 64 px, phóng 400 % chỗ giống chữ |
| `client/public/packs/art-npc/npc_lac_thanh_son.webp` | `docs/art/nguon/npc_lac_thanh_son.json` | 2026-12-26 (sinh 2026-12-26) | Người dùng duyệt tự động (mục 109); Dev N xem ở 256 / 96 / 64 px, phóng 400 % chỗ giống chữ |
| `client/public/packs/art-npc/npc_do_uy_uy_van.webp` | `docs/art/nguon/npc_do_uy_uy_van.json` | 2026-12-26 (sinh 2026-12-26) | Người dùng duyệt tự động (mục 109); Dev N xem ở 256 / 96 / 64 px, phóng 400 % chỗ giống chữ |
| `client/public/packs/art-npc/npc_dam_ba.webp` | `docs/art/nguon/npc_dam_ba.json` | 2026-12-26 (sinh 2026-12-26) | Người dùng duyệt tự động (mục 109); Dev N xem ở 256 / 96 / 64 px, phóng 400 % chỗ giống chữ |
| `client/public/packs/art-npc/npc_co_tan.webp` | `docs/art/nguon/npc_co_tan.json` | 2026-12-26 (sinh 2026-12-26) | Người dùng duyệt tự động (mục 109); Dev N xem ở 256 / 96 / 64 px, phóng 400 % chỗ giống chữ |
| `client/public/packs/art-npc/npc_dao_co_do_tin.webp` | `docs/art/nguon/npc_dao_co_do_tin.json` | 2026-12-26 (sinh 2026-12-26) | Người dùng duyệt tự động (mục 109); Dev N xem ở 256 / 96 / 64 px, phóng 400 % chỗ giống chữ |
| `client/public/packs/art-npc/npc_phong_chu.webp` | `docs/art/nguon/npc_phong_chu.json` | 2026-12-26 (sinh 2026-12-26) | Người dùng duyệt tự động (mục 109); Dev N xem ở 256 / 96 / 64 px, phóng 400 % chỗ giống chữ |
| `client/public/packs/art-npc/npc_tho_ren_uy_van.webp` | `docs/art/nguon/npc_tho_ren_uy_van.json` | 2026-12-26 (sinh 2026-12-26) | Người dùng duyệt tự động (mục 109); Dev N xem ở 256 / 96 / 64 px, phóng 400 % chỗ giống chữ |
| `client/public/packs/art-npc/npc_tho_ren_ben_vong_xuyen.webp` | `docs/art/nguon/npc_tho_ren_ben_vong_xuyen.json` | 2026-12-26 (sinh 2026-12-26) | Người dùng duyệt tự động (mục 109); Dev N xem ở 256 / 96 / 64 px, phóng 400 % chỗ giống chữ |
| `client/public/packs/art-map_ho_lam_hai/the_ho_lam_hai.webp` | `docs/art/nguon/the_ho_lam_hai.json` | 2026-12-27 (sinh 2026-12-27) | Người dùng duyệt tự động (mục 109); Dev N xem ở cỡ thật, phóng chỗ giống chữ ở ảnh thô |
| `client/public/packs/art-map_kiem_trach/the_kiem_trach.webp` | `docs/art/nguon/the_kiem_trach.json` | 2026-12-27 (sinh 2026-12-27) | Người dùng duyệt tự động (mục 109); Dev N xem ở cỡ thật, phóng chỗ giống chữ ở ảnh thô |
| `client/public/packs/art-map_lang_hoang/the_lang_hoang.webp` | `docs/art/nguon/the_lang_hoang.json` | 2026-12-27 (sinh 2026-12-27) | Người dùng duyệt tự động (mục 109); Dev N xem ở cỡ thật, phóng chỗ giống chữ ở ảnh thô |
| `client/public/packs/art-map_liet_ho_hoang/the_liet_ho_hoang.webp` | `docs/art/nguon/the_liet_ho_hoang.json` | 2026-12-27 (sinh 2026-12-27) | Người dùng duyệt tự động (mục 109); Dev N xem ở cỡ thật, phóng chỗ giống chữ ở ảnh thô |
| `client/public/packs/art-map_linh_vien_son/the_linh_vien_son.webp` | `docs/art/nguon/the_linh_vien_son.json` | 2026-12-27 (sinh 2026-12-27) | Người dùng duyệt tự động (mục 109); Dev N xem ở cỡ thật, phóng chỗ giống chữ ở ảnh thô |
| `client/public/packs/art-map_ma_xa_hoang/the_ma_xa_hoang.webp` | `docs/art/nguon/the_ma_xa_hoang.json` | 2026-12-27 (sinh 2026-12-27) | Người dùng duyệt tự động (mục 109); Dev N xem ở cỡ thật, phóng chỗ giống chữ ở ảnh thô |
| `client/public/packs/art-map_thien_mon_ha/the_thien_mon_ha.webp` | `docs/art/nguon/the_thien_mon_ha.json` | 2026-12-27 (sinh 2026-12-27) | Người dùng duyệt tự động (mục 109); Dev N xem ở cỡ thật, phóng chỗ giống chữ ở ảnh thô |
| `client/public/packs/art-map_trieu_khu/the_trieu_khu.webp` | `docs/art/nguon/the_trieu_khu.json` | 2026-12-27 (sinh 2026-12-27) | Người dùng duyệt tự động (mục 109); Dev N xem ở cỡ thật, phóng chỗ giống chữ ở ảnh thô |
| `client/public/packs/art-map_u_hon_dien/the_u_hon_dien.webp` | `docs/art/nguon/the_u_hon_dien.json` | 2026-12-27 (sinh 2026-12-27) | Người dùng duyệt tự động (mục 109); Dev N xem ở cỡ thật, phóng chỗ giống chữ ở ảnh thô |
| `client/public/packs/art-map_u_hung_linh/the_u_hung_linh.webp` | `docs/art/nguon/the_u_hung_linh.json` | 2026-12-27 (sinh 2026-12-27) | Người dùng duyệt tự động (mục 109); Dev N xem ở cỡ thật, phóng chỗ giống chữ ở ảnh thô |
| `client/public/packs/art-map_uy_van/the_uy_van.webp` | `docs/art/nguon/the_uy_van.json` | 2026-12-27 (sinh 2026-12-27) | Người dùng duyệt tự động (mục 109); Dev N xem ở cỡ thật, phóng chỗ giống chữ ở ảnh thô |
| `client/public/packs/art-trum/the_bach_mieu_xa_vuong.webp` | `docs/art/nguon/the_bach_mieu_xa_vuong.json` | 2026-12-27 (sinh 2026-12-27) | Người dùng duyệt tự động (mục 109); Dev N xem ở cỡ phóng đôi và 40 px, phóng chỗ giống chữ ở ảnh thô |
| `client/public/packs/art-trum/the_bach_sat_ho_vuong.webp` | `docs/art/nguon/the_bach_sat_ho_vuong.json` | 2026-12-27 (sinh 2026-12-27) | Người dùng duyệt tự động (mục 109); Dev N xem ở cỡ phóng đôi và 40 px, phóng chỗ giống chữ ở ảnh thô |
| `client/public/packs/art-trum/the_co_chien_khoi_tuong.webp` | `docs/art/nguon/the_co_chien_khoi_tuong.json` | 2026-12-27 (sinh 2026-12-27) | Người dùng duyệt tự động (mục 109); Dev N xem ở cỡ phóng đôi và 40 px, phóng chỗ giống chữ ở ảnh thô |
| `client/public/packs/art-trum/the_doan_thien_chien_hon.webp` | `docs/art/nguon/the_doan_thien_chien_hon.json` | 2026-12-27 (sinh 2026-12-27) | Người dùng duyệt tự động (mục 109); Dev N xem ở cỡ phóng đôi và 40 px, phóng chỗ giống chữ ở ảnh thô |
| `client/public/packs/art-trum/the_giao_hoang.webp` | `docs/art/nguon/the_giao_hoang.json` | 2026-12-27 (sinh 2026-12-27) | Người dùng duyệt tự động (mục 109); Dev N xem ở cỡ phóng đôi và 40 px, phóng chỗ giống chữ ở ảnh thô |
| `client/public/packs/art-trum/the_hat_hoang_thu_lang.webp` | `docs/art/nguon/the_hat_hoang_thu_lang.json` | 2026-12-27 (sinh 2026-12-27) | Người dùng duyệt tự động (mục 109); Dev N xem ở cỡ phóng đôi và 40 px, phóng chỗ giống chữ ở ảnh thô |
| `client/public/packs/art-trum/the_ho_hoang_tan_hon.webp` | `docs/art/nguon/the_ho_hoang_tan_hon.json` | 2026-12-27 (sinh 2026-12-27) | Người dùng duyệt tự động (mục 109); Dev N xem ở cỡ phóng đôi và 40 px, phóng chỗ giống chữ ở ảnh thô |
| `client/public/packs/art-trum/the_huyen_lan_xa_quan.webp` | `docs/art/nguon/the_huyen_lan_xa_quan.json` | 2026-12-27 (sinh 2026-12-27) | Người dùng duyệt tự động (mục 109); Dev N xem ở cỡ phóng đôi và 40 px, phóng chỗ giống chữ ở ảnh thô |
| `client/public/packs/art-trum/the_huyet_hai_lao_ma.webp` | `docs/art/nguon/the_huyet_hai_lao_ma.json` | 2026-12-27 (sinh 2026-12-27) | Người dùng duyệt tự động (mục 109); Dev N xem ở cỡ phóng đôi và 40 px, phóng chỗ giống chữ ở ảnh thô |
| `client/public/packs/art-trum/the_huyet_ma_ho_phap.webp` | `docs/art/nguon/the_huyet_ma_ho_phap.json` | 2026-12-27 (sinh 2026-12-27) | Người dùng duyệt tự động (mục 109); Dev N xem ở cỡ phóng đôi và 40 px, phóng chỗ giống chữ ở ảnh thô |
| `client/public/packs/art-trum/the_lang_vuong.webp` | `docs/art/nguon/the_lang_vuong.json` | 2026-12-27 (sinh 2026-12-27) | Người dùng duyệt tự động (mục 109); Dev N xem ở cỡ phóng đôi và 40 px, phóng chỗ giống chữ ở ảnh thô |
| `client/public/packs/art-trum/the_long_huyet_giao_vuong.webp` | `docs/art/nguon/the_long_huyet_giao_vuong.json` | 2026-12-27 (sinh 2026-12-27) | Người dùng duyệt tự động (mục 109); Dev N xem ở cỡ phóng đôi và 40 px, phóng chỗ giống chữ ở ảnh thô |
| `client/public/packs/art-trum/the_ngoc_dien_ho_co.webp` | `docs/art/nguon/the_ngoc_dien_ho_co.json` | 2026-12-27 (sinh 2026-12-27) | Người dùng duyệt tự động (mục 109); Dev N xem ở cỡ phóng đôi và 40 px, phóng chỗ giống chữ ở ảnh thô |
| `client/public/packs/art-trum/the_ngu_to_tan_tran.webp` | `docs/art/nguon/the_ngu_to_tan_tran.json` | 2026-12-27 (sinh 2026-12-27) | Người dùng duyệt tự động (mục 109); Dev N xem ở cỡ phóng đôi và 40 px, phóng chỗ giống chữ ở ảnh thô |
| `client/public/packs/art-trum/the_tan_bang_lao_to.webp` | `docs/art/nguon/the_tan_bang_lao_to.json` | 2026-12-27 (sinh 2026-12-27) | Người dùng duyệt tự động (mục 109); Dev N xem ở cỡ phóng đôi và 40 px, phóng chỗ giống chữ ở ảnh thô |
| `client/public/packs/art-trum/the_tan_hon_yeu_hoang.webp` | `docs/art/nguon/the_tan_hon_yeu_hoang.json` | 2026-12-27 (sinh 2026-12-27) | Người dùng duyệt tự động (mục 109); Dev N xem ở cỡ phóng đôi và 40 px, phóng chỗ giống chữ ở ảnh thô |
| `client/public/packs/art-trum/the_thanh_xa.webp` | `docs/art/nguon/the_thanh_xa.json` | 2026-12-27 (sinh 2026-12-27) | Người dùng duyệt tự động (mục 109); Dev N xem ở cỡ phóng đôi và 40 px, phóng chỗ giống chữ ở ảnh thô |
| `client/public/packs/art-trum/the_thien_lang_vuong.webp` | `docs/art/nguon/the_thien_lang_vuong.json` | 2026-12-27 (sinh 2026-12-27) | Người dùng duyệt tự động (mục 109); Dev N xem ở cỡ phóng đôi và 40 px, phóng chỗ giống chữ ở ảnh thô |
| `client/public/packs/art-trum/the_thinh_phap_vien_vuong.webp` | `docs/art/nguon/the_thinh_phap_vien_vuong.json` | 2026-12-27 (sinh 2026-12-27) | Người dùng duyệt tự động (mục 109); Dev N xem ở cỡ phóng đôi và 40 px, phóng chỗ giống chữ ở ảnh thô |
| `client/public/packs/art-trum/the_tram_uyen_lao_giao.webp` | `docs/art/nguon/the_tram_uyen_lao_giao.json` | 2026-12-27 (sinh 2026-12-27) | Người dùng duyệt tự động (mục 109); Dev N xem ở cỡ phóng đôi và 40 px, phóng chỗ giống chữ ở ảnh thô |
| `client/public/packs/art-trum/the_tu_sa_hat_vuong.webp` | `docs/art/nguon/the_tu_sa_hat_vuong.json` | 2026-12-27 (sinh 2026-12-27) | Người dùng duyệt tự động (mục 109); Dev N xem ở cỡ phóng đôi và 40 px, phóng chỗ giống chữ ở ảnh thô |
| `client/public/packs/art-trum/the_u_hung_vuong.webp` | `docs/art/nguon/the_u_hung_vuong.json` | 2026-12-27 (sinh 2026-12-27) | Người dùng duyệt tự động (mục 109); Dev N xem ở cỡ phóng đôi và 40 px, phóng chỗ giống chữ ở ảnh thô |
| `client/public/packs/art-trum/the_van_kiem_oan_hon.webp` | `docs/art/nguon/the_van_kiem_oan_hon.json` | 2026-12-27 (sinh 2026-12-27) | Người dùng duyệt tự động (mục 109); Dev N xem ở cỡ phóng đôi và 40 px, phóng chỗ giống chữ ở ảnh thô |
| `client/public/packs/art-trum/the_van_tuong_ho_vuong.webp` | `docs/art/nguon/the_van_tuong_ho_vuong.json` | 2026-12-27 (sinh 2026-12-27) | Người dùng duyệt tự động (mục 109); Dev N xem ở cỡ phóng đôi và 40 px, phóng chỗ giống chữ ở ảnh thô |
| `client/public/packs/art-trum/the_vien_lao_to.webp` | `docs/art/nguon/the_vien_lao_to.json` | 2026-12-27 (sinh 2026-12-27) | Người dùng duyệt tự động (mục 109); Dev N xem ở cỡ phóng đôi và 40 px, phóng chỗ giống chữ ở ảnh thô |
| `client/public/packs/art-trum/the_ngu_nhan_thong_linh.webp` | `docs/art/nguon/the_ngu_nhan_thong_linh.json` | 2027-01-01 (sinh 2027-01-01) | Người dùng duyệt tự động (mục 109); Dev M xem ở cỡ phóng đôi và 40 px |
| `client/public/packs/art-trum/the_tran_uyen_giao.webp` | `docs/art/nguon/the_tran_uyen_giao.json` | 2027-01-01 (sinh 2027-01-01) | Người dùng duyệt tự động (mục 109); Dev M xem ở cỡ phóng đôi và 40 px |
| `client/public/packs/art-trum/the_hai_ca_ngu_co.webp` | `docs/art/nguon/the_hai_ca_ngu_co.json` | 2027-01-01 (sinh 2027-01-01) | Người dùng duyệt tự động (mục 109); Dev M xem ở cỡ phóng đôi và 40 px |
| `client/public/packs/art-trum/the_phuc_hai_giao.webp` | `docs/art/nguon/the_phuc_hai_giao.json` | 2027-01-01 (sinh 2027-01-01) | Người dùng duyệt tự động (mục 109); Dev M xem ở cỡ phóng đôi và 40 px |
| `client/public/packs/art-trum/the_giao_thu_mo.webp` | `docs/art/nguon/the_giao_thu_mo.json` | 2027-01-01 (sinh 2027-01-01) | Người dùng duyệt tự động (mục 109); Dev M xem ở cỡ phóng đôi và 40 px |

---

## 3. Rà soát danh xưng và cốt truyện (Chống sao chép thương hiệu)

Danh sách HIỆN HÀNH, lấy từ dữ liệu của `shared/` (bản M4 ghi id đã đổi như `tho_rung`, `soi_hoang`, `hac_phong_lam`, `boss_mang_xa`: không còn trong mã):
- **Bản đồ và địa danh:** Lạc Hà Trấn (`lac_ha`; vùng hoang Vân Mộng Sơn), Hắc Phong Cốc (`hac_phong`; Thanh Lộ Trạm), **Âm Sương Trạch** (`am_suong`; **Vọng Sương Trạm**, M6); bí cảnh Linh Hư; Hoàng Tuyền / Vong Xuyên Hà / Tam Sinh Thạch. Cổng: Bắc Môn Quan, Nam Môn Quan, Vọng Trạch Quan, **Hồi Phong Quan** (M6).
- **Nhân vật NPC (9):** Lâm Thanh Tùng (trưởng trấn), Hà lão (dược sư), Thiết Ngưu (thợ rèn), Bảng cáo thị, Mạc Thông (lái buôn Hắc Phong), Huyền Cơ (thủ môn bí cảnh) và **M6:** Tống Vân Hạc (trạm trưởng), Phó Quang (lái buôn), Hồ Thiết (thợ rèn) ở Vọng Sương Trạm.
- **Yêu thú (9):** Linh Thố, Hôi Lang, Hắc Hổ, Xích Mãng (trùm), Linh Hư Yêu Vương (trùm bí cảnh) và **M6:** Sương Hồ, Thạch Quy, Độc Thiềm, **Hắc Giao** (trùm Kim Đan).
- **Vật phẩm M6 (15):** nguyên liệu Sương mao / Quy giáp / Độc nang / Giao lân; Đại Hồi Huyết Đan / Đại Hồi Linh Đan; ba bộ Kim Đan: Sương Vũ Kiếm - Sương Hồ Bào - Hồ Tâm Phù, Huyền Quy Kiếm - Quy Giáp Bào - Quy Tức Phù, Hắc Giao Kiếm - Giao Lân Bào - Giao Long Phù.
- **Hệ thống tu vi:** 10 cảnh giới kinh điển văn học tiên hiệp phương Đông (Phàm Nhân, Luyện Khí, Trúc Cơ, Kim Đan, Nguyên Anh, Hóa Thần, Luyện Hư, Hợp Thể, Đại Thừa, Độ Kiếp) - thuật ngữ chung của thể loại.

> **Kết luận (phạm vi và giới hạn):** các tên trên là tên riêng do nhóm đặt hoặc thuật ngữ chung của dòng văn học tiên hiệp (tên thú vật / vật liệu / địa hình ghép từ Hán-Việt phổ thông); người rà soát (Dev B) **không thấy** tên nào lấy nguyên từ một tựa game cụ thể. Đây là rà soát bằng mắt trên danh sách, KHÔNG phải tra cứu nhãn hiệu: nếu cần bảo đảm pháp lý (trước khi phát hành rộng) thì phải có người tra cứu nhãn hiệu riêng, việc nằm ngoài khả năng của công cụ ở đây. Quy tắc "không dùng chữ, tên, hình hay âm thanh của game khác" vẫn là điều kiện bắt buộc của mọi PR (AGENTS.md).

---

## 4. Công cụ kiểm soát bản quyền tự động (`npm run check:credits`)

- Script tự động: `client/scripts/check-credits.mjs`.
- Unit test: `client/src/credits.test.ts` (kiểm tra toàn diện 100% tài nguyên và các ca đột biến).
- Thời gian chạy: `< 10 ms`.
- Cơ chế kiểm duyệt nghiêm ngặt:
  1. **Khớp trọn token (`matchExactToken`)**: Sử dụng ranh giới ký tự tên tệp `(^|[^A-Za-z0-9_.-])<escaped>($|[^A-Za-z0-9_.-])`, chống tuyệt đối việc lọt chuỗi con (ví dụ `con.svg` không thể lọt nhờ `icon.svg`, `512.png` không thể lọt nhờ `icon-512.png`).
  2. **Không dùng wildcard thư mục**: Mọi tệp mới (kể cả trong `assets/items/`) đều bắt buộc phải được ghi rõ đích danh tên tệp trong `CREDITS.md`. Thêm bất kỳ tệp nào vào `assets/items/` mà không ghi danh sẽ lập tức bị chặn đỏ.
- Chức năng: Khi có bất kỳ tệp mới nào được thêm vào `client/public/assets`, `client/public/icons` hoặc `client/public/fonts` mà chưa được khai báo đầy đủ trong `CREDITS.md`, lệnh `npm run check:credits` sẽ báo lỗi và ngăn chặn commit / build CI.
  3. **SHA-256 cho tài sản bên thứ ba (#331)**: mỗi tệp trong `client/public/fonts/` phải có dòng bảng ở `CREDITS.md` mục 6 chứa CẢ tên tệp LẪN SHA-256 thật của nội dung hiện tại (`auditHashes`). Đổi / thay tệp mà quên cập nhật nguồn + băm, thiếu băm, băm của tệp khác hay băm nằm ở dòng khác đều đỏ (3 đột biến trong `credits.test.ts`).
  4. **Ảnh do AI sinh (M7.12 #513)**: `auditAiImages` kiểm `client/public/assets/ai/` hai chiều với `docs/art/nguon/<tên>.json` (băm, lược đồ, SDXL base, không LoRA, người duyệt xác nhận), dòng riêng ở `CREDITS.md` mục 7 và siêu dữ liệu sạch (mục 2e); trần dung lượng ở `client/perf-budget.json` `static.aiAssets` (`check:budget`).

---

## 5. Kết quả rà soát M6 (13/11/2026, `npm run check:credits`)

| Hạng mục | Kết quả |
|---|---|
| Tệp tĩnh quét (`client/public/assets`, `icons`, `fonts`) | số tệp do `npm run check:credits` in ra; **0 tệp thiếu nguồn / tác giả / giấy phép** |
| Tài sản bên thứ ba có SHA-256 khớp `CREDITS.md` mục 6 | 5 / 5 (4 tệp `woff2` + `OFL.txt`) |
| Giấy phép | CC0 1.0 (Tiên Giới tự tạo) cho 39 tệp; SIL OFL 1.1 cho 5 tệp phông (Noto Serif); không có CC-BY mới |
| Mô-đun đồ hoạ / âm thanh vẽ bằng mã | 7 dòng (mô-đun hoặc nhóm mô-đun) ở 2c, không có tài sản ngoài |
| Tên gọi mới (M6) | xem mục 3: không phát hiện tên lấy nguyên từ game khác (rà bằng mắt, không tra nhãn hiệu) |
| `client/src/credits.test.ts` | 12 ca xanh: 9 ca gốc (gồm đột biến: tệp mới chưa khai báo, khớp chuỗi con, thiếu / sai SHA-256) + 3 ca canh tài liệu (số tệp ghi ở `CREDITS.md` mục 4 và tiêu đề mục 2 khớp số tệp thật; mọi icon vật phẩm có hàng ở bảng mục 2): thêm tài sản mà quên cập nhật tài liệu thì đỏ |

**Việc còn mở (không chặn M6):** (1) rà soát nhãn hiệu thật sự cho tên gọi trước khi phát hành rộng (cần người, mục 3); (2) `docs/screenshots/` và `docs/screenshots/m5-baseline/` không nằm trong phạm vi quét của `check:credits` (không phát hành, mục 2d): nếu sau này ảnh chụp được dùng ngoài tài liệu (cửa hàng ứng dụng, trang giới thiệu) thì cần rà lại.


---

## 6. Rà soát hình MƯỢN / TẠM của nội dung chương 5-10 (#1806, 75-B4, lát 1; Dev B, 02/12/2026)

> **Kết luận ngắn:** hàng B1 ở `docs/COT_TRUYEN.md` mục 9 ghi "NPC Chu Bách Lượng + Đồng Lão Thiết và icon vật phẩm Hóa Thần vẫn là ảnh tạm": **cũ**. Hai NPC đó có tranh riêng từ #1465 (commit `6fcddec2`), cả 61 icon chương 5-10 là hình vẽ riêng từng cái. Đo trên `main` (`a34862e9`) thì hình mượn thật sự còn lại chỉ là **hai cặp NPC cùng khuôn đổi màu** (4 người) cộng các **bí danh dự phòng** của quái khi gói atlas chưa tải. Ngân sách còn rộng (bảng 6.5).

### 6.1 Phạm vi và cách đo

- **Chương 5-10 = sáu bản đồ:** `lang_hoang`, `uy_van` (5-6), `trieu_khu` (7), `u_hon_dien` (8), `kiem_trach` (9), `thien_mon_ha` (10).
- **Quái / trùm:** mọi id `MONSTER_REALM >= 5` (52 loài). **NPC:** mọi `NPCS` có `mapId` thuộc sáu bản đồ trên (34 người). **Icon:** 25 trang bị `ITEMS` có `equip.reqRealm >= 5` + 36 vật phẩm khác (nguyên liệu, mảnh bia, ấn kỷ niệm) vẽ từ `bi_lang_hoang` tới `phu_phong_an` và các `manh_*` / `an_*` / `la_kho_hinh_cua` ở `itemIds` của `gen-assets.mjs` = 61 icon; ngoài ra 19 kinh quyển bậc >= 5 (6 / 4 / 3 / 3 / 3 ở bậc 5-9).
- **"Mượn" đo bằng bốn phép (đo trên tệp thật trong `client/public/`, không đọc chú thích mã):**
  1. **Bí danh khung:** khung `mon-<id>-*` / `npc-<id>` ở `atlas.json` chép toạ độ của khung khác (`pushAlias` trong `gen-assets.mjs`).
  2. **Cùng khuôn, chỉ đổi màu:** hai khung cùng cỡ có DÃY CHỈ SỐ MÀU y hệt (mỗi điểm ảnh gán chỉ số theo thứ tự màu xuất hiện lần đầu; trong suốt là một giá trị riêng): nghĩa là có một song ánh màu, hình không đổi một điểm ảnh nào.
  3. **Trùng hệt:** băm SHA-256 của điểm ảnh RGBA giống nhau.
  4. **Icon (24x24):** với mỗi icon, tỉ lệ ô ĐẶC (alpha 255) cùng toạ độ VÀ cùng màu với MỘT icon khác trên số ô đặc của hợp hai icon (lớn nhất trong 235 icon còn lại).
- **Phép đã bỏ vì cho kết quả sai:** IoU của BÓNG (alpha > 0). Mọi vật liệu cùng vẽ quầng sáng tròn và bóng dưới chân nên `an_phong_tiep`, `manh_xich_phong_an`, `tan_anh_phach` đều ra IoU 1,00 dù nhìn là ba hình khác hẳn (ổ khoá, mắt xích, quả cầu). Phép (4) chỉ tính ô đặc nên không bị quầng ảnh hưởng.
- **Cách chạy lại:** các số quái / NPC / icon ở 6.2-6.4 đo bằng các script dùng một lần (không commit: đọc `atlas.json`, `packs/atlas-*/atlas.json`, `items/*.png` rồi áp bốn phép trên); lô 1 của lát 2 (PR #1808) đưa MỘT ca canh bằng vitest (`client/src/npc-khong-cung-khuon.test.ts`: không hai khung `npc-*` cùng dãy chỉ số màu, theo kiểu cái thang với danh sách nhóm cũ đã biết; có đột biến) để số đo này không mục. Số ngân sách (6.5) lấy từ `npm run build -w client && npm run check:budget`.

### 6.2 Quái và trùm (52 loài): 0 hình mượn vĩnh viễn

| Nhóm | Loài | Tranh riêng ở | Ghi chú |
|---|:---:|---|---|
| Sáu sói Lang Hoang (`da_lang`, `hac_phong_lang`, `huyet_nguyet_lang`, `xich_diem_lang`, `thuong_nguyet_lang`, `ngan_nguyet_lang`) | 6 | atlas chính (`mon-<id>-0..`) | #1579 |
| Chương 5-6 (`atlas:hoa_than`) | 10 | gói, đủ 10 khung mỗi loài | #1600, #1604 |
| Chương 7 Triều Khư (`atlas:luyen_hu`) | 9 | gói | |
| Chương 8 U Hồn Điện (`atlas:hop_the`) | 8 | gói | |
| Chương 9 Kiếm Trạch (`atlas:dai_thua`) | 10 | gói | |
| Chương 10 Thiên Môn Hạ (`atlas:do_kiep`) | 9 | gói | |
| Hàn Giao Lĩnh (`atlas:han_giao`, `atlas:han_giao_trum`) | 12 | hai gói, hai giao con có hình trước dữ liệu | #3478, mục 132 |
| Mê Hạt Hoang (`atlas:me_hat`) | 5 | gói, quái thường; trùm chờ lát sau | #3746 |
| **Cộng** | **69** | | không loài nào thiếu khung; không cặp nào cùng khuôn đổi màu |

Kiểm: mỗi gói có đủ khung của mọi loài trong `kinds` (63 loài, 10 khung mỗi loài, `mon-<id>` là bí danh của `-0`); sáu sói có `mon-<id>-0` ở atlas chính.

**Năm bản đồ yêu tộc (41 loài, #3720):** dữ liệu khai `art.like` (mượn hổ / sói / giao) vì có trước tranh. Bậc Vừa trở lên vẽ bằng gói nhiều khung; bậc Thấp vẽ bằng năm gói khung tĩnh `atlas:thap_*` (bảng `client/src/gfx/mon-low-packs.json`), gỡ khi sang bản đồ khác. Hình mượn chỉ còn hiện khi gói chưa tải xong hoặc tải lỗi.

**Hình mượn dự phòng (đây là thiết kế, A đã đồng ý ở B1):** atlas chính giữ 46 loài × 9 tên khung bí danh = 414 khung trỏ tới khung quái cũ, CHỈ hiện khi gói chưa tải xong / mạng lỗi / APK; gói về thì sprite đổi sang khung riêng. Loài → khung đang mượn:

- **Hóa Thần (10):** `lang_vuong` → `han_lang`; `thien_lang_vuong` → `thien_han_vuong`; `luyen_huyet_de_tu` → `cot_tuong`; `nga_quy` → `suong_ho`; `cuong_thi` → `thach_quy`; `huyet_mi` → `doc_tuoc`; `huyet_anh` → `phong_nha`; `huyet_sat_chan_truyen` → `doc_thiem`; `huyet_hai_lao_ma` → `hac_giao`; `huyet_ma_ho_phap` → `thien_han_vuong`.
- **Luyện Hư (9):** `han_giao_au` → `thanh_xa`; `nich_hon` → `suong_ho`; `hai_u_linh` → `phong_nha`; `thuy_thi` → `cot_tuong`; `huyen_bang_giao`, `tram_uyen_lao_giao`, `long_huyet_giao_vuong` → `hac_giao`; `han_giao_ho_ve` → `thach_quy`; `giao_hoang` → `thien_han_vuong`.
- **Hợp Thể (8):** `sa_hat` → `doc_thiem`; `me_hat_ve` → `han_lang`; `thiet_giap_hat` → `thach_quy`; `huyet_vi_hat`, `thien_doc_hat` → `doc_tuoc`; `cuu_tiet_hat` → `cot_tuong`; `tu_sa_hat_vuong` → `hac_giao`; `hat_hoang_thu_lang` → `thien_han_vuong`.
- **Đại Thừa (10):** `am_binh` → `nga_quy`; `co_chien_khoi_binh` → `han_lang`; `kiem_linh` → `phong_nha`; `thiet_giap_am_binh` → `thach_quy`; `am_tuong` → `cuong_thi`; `co_chien_khoi_loi`, `co_chien_khoi_tuong` → `cot_tuong`; `doan_thien_chien_hon` → `yeu_vuong`; `van_kiem_oan_hon` → `hac_giao`; `ngu_to_tan_tran` → `thien_han_vuong`.
- **Độ Kiếp (9):** `tan_anh_am_binh` → `nga_quy`; `tan_anh_giao` → `han_giao_au`; `tan_anh_lang` → `hac_phong_lang`; `hao_quang_linh`, `tan_bang_lao_to` → `phong_nha`; `xich_anh_thu` → `thach_quy`; `tan_anh_hat` → `huyet_vi_hat`; `ho_hoang_tan_hon` → `ho`; `tan_hon_yeu_hoang` → `thien_han_vuong`.

**Thiết kế cố ý, không tính là mượn:** bốn "tàn ảnh" Độ Kiếp (`tan_anh_am_binh`, `tan_anh_giao`, `tan_anh_lang`, `tan_anh_hat`) dựng từ khung quái nguồn nhuộm xám băng (`gen-assets.mjs`, mô tả ở khối `drawMonsterFrame(src)`): là bóng của quái cũ còn đứng dưới cửa trời.

**Chú thích cũ trong mã (không đổi hành vi, dọn ở lô sau):** `gen-assets.mjs` ở khối bí danh còn ghi "CHƯA có ảnh riêng" cho ba trùm Thiên Môn Hạ và bốn trùm Kiếm Trạch; cả bảy đã có tranh riêng trong `atlas:do_kiep` / `atlas:dai_thua` (bảng trên).

### 6.3 NPC (34 người trên sáu bản đồ): 2 cặp cùng khuôn đổi màu

34 / 34 NPC có khung `npc-<id>` 36x42 ở atlas chính (không ai thiếu khung, không ai dùng thân Wuxia: ba thân gói riêng hiện chỉ là `duoc_su`, `lai_buon`, `lai_buon_suong`, không thuộc chương 5-10). 0 cặp trùng hệt.

| Cặp cùng khuôn (trước #1808; chỉ đổi màu áo / chỏm) | Bản đồ (chương) | Giống nhau | Khác nhau |
|---|---|---|---|
| **Ngô Cự** `quan_uy_tuyet_dao` ~ **Lỗ Trọng** `do_uy_uy_van` | `lang_hoang` (5) ~ `uy_van` (6) | mũ sắt, mặt, râu, giáo, dáng áo, đai | áo xanh + chỏm xanh ~ áo đỏ + chỏm đỏ |
| **Mặc Lão Thiết** `tho_ren_uy_van` ~ **Đoạn Lão Thiết** `tho_ren_tieu_phong_quan` | `uy_van` (6) ~ `kiem_trach` (9) | mũ vành, mặt, râu, búa lớn, dáng áo | áo tím + vàng ~ áo xám |

- **Ngoài phạm vi chương 5-10 (lộ ra khi đo TOÀN BỘ khung `npc-*`, không chỉ 34 người này):** thêm hai nhóm cũ cũng cùng khuôn đổi màu: thợ rèn Âm Sương `tho_ren_suong` ~ Hàn Vân `tho_ren_han` (cùng dáng búa nhỏ, khác màu áo / tóc) và ba lão cầm đèn lồng `thu_mon` ~ `tram_truong` ~ `tram_truong_han`. Không thuộc #1806; lúc đo, ca canh của #1808 ghi chúng vào danh sách đã biết. **Nay đã vẽ lại hết:** thợ rèn ở #1811, ba lão cầm đèn lồng ở #1813; danh sách đã biết rỗng nên ca canh đã bỏ danh sách và đòi 0 nhóm.
- **Bí danh có chủ ý:** `npc-lao_do_ben_cuoi` dùng khung của `npc-lao_do` (Lão Đò xuất hiện ở Triều Khư và Thiên Môn Hạ, cùng một người). Không tính là mượn.
- **Đã có tranh riêng (hàng B1 ghi nhầm là còn tạm):** **Chu Bách Lượng** `lai_buon_tuyet_dao` (mũ nỉ rộng vành, lông chim đỏ, gùi hàng) và **Đồng Lão Thiết** `tho_ren_tuyet_dao` (mũ lông trắng, búa nhỏ + kìm kẹp sắt nung); cũng như Hải / Sa / Băng Lão Thiết (mỗi thợ một mũ và một búa khác) và các NPC còn lại: mọi NPC trong 34 đều có hình riêng trừ hai cặp ở bảng trên. Test `client/src/npc-chuong-5-6-sprites.test.ts` canh 12 NPC chương 5-6 nhưng chỉ so băm điểm ảnh, nên TRƯỚC #1808 không test nào canh "hai NPC cùng khuôn" (hai cặp trên qua vì màu khác); từ #1808 `client/src/npc-khong-cung-khuon.test.ts` canh bằng dãy chỉ số màu trên cả atlas.
- **Chú thích cũ trong dữ liệu (lúc đo):** `shared/src/npcs.ts` ghi "Ảnh TẠM (B vẽ riêng sau)" ở tám chỗ (Đồng Lão Thiết, Ngô Cự / Chu Bách Lượng / Đỗ Thập Tam Nương, Đoan Mộc Thu / Lạc Thanh Sơn, cả trạm Uy Vân Kinh, Mặc / Hải / Sa / Đoạn Lão Thiết) dù đã có tranh riêng. **Đã sửa ở #1809** (A, PR `shared/` riêng chỉ đổi dòng `//`).

### 6.4 Icon vật phẩm (61 icon + 19 kinh quyển): 0 hình mượn

- **236 / 236** `ITEMS` có tệp `client/public/assets/items/<id>.png` 24x24 (A đã đếm 0 thiếu; đo lại: khớp).
- **Trùng hệt (cả 236 icon):** đúng 2 cặp, đều là phù nghề nhỏ #817 ngoài phạm vi chương 5-10: `phu_hoa_dan` = `phu_hoa_cuonghuyet` (cùng hệ Hỏa, bậc 1) và `phu_kim_phicham` = `phu_kim_toagia` (cùng hệ Kim, bậc 2); do thiết kế "hệ + số chấm = bậc" của lát 2 nghề nhỏ, không làm gì.
- **61 icon chương 5-10:** không có cặp trùng hệt, không có cặp cùng khuôn đổi màu. Phép (4): lớn nhất 0,15 (`tan_anh_phach` với `kinh_tam_kiem_vo_hinh`), trung vị 0,03; không icon nào đạt 0,30. Xem bằng mắt cả 61 icon phóng 5 lần: mỗi cái một hình khác (kiếm / bào / phù / hài / ngọc bội mỗi bậc có dáng riêng, nguyên liệu mỗi loại một vật thể).
- **19 kinh quyển bậc >= 5:** dùng chung khuôn sách theo hệ (thiết kế, bìa + dấu riêng từng quyển); 0 trùng hệt trong cả 106 quyển.
- **Đính chính (02/12, sau khi đếm lại nhãn trong `gen-assets.mjs`):** có **18 icon** mang nhãn `ẢNH TẠM` ở nhánh vẽ (bản đầu của mục này chỉ kể ba): Hóa Thần `hon_tinh_thien_lang`, `manh_so_tran`, `huyet_tinh_boi`; chương 9 `manh_tan_bia_kiem_trach`, `tan_kiem_y`, `co_khoi_tan_giap`, `co_khoi_hach`, `hon_nguyen_kim_tuy`, `am_binh_lenh`; chương 10 `kiem_pha_an`, `bao_hao_quang`, `tan_anh_phach`, `khoen_xich_phong_an`, `manh_hao_quang`, `con_bang_tan_vu`, `bach_ho_sat_cot`, `manh_xich_phong_an`, `la_kho_hinh_cua`. Nhãn là GHI CHÚ của tác giả đầu (ba mảnh cốt truyện ghi rõ "ảnh TẠM của A, B vẽ lại nếu muốn"), KHÔNG phải kết quả đo: cả 18 đều là hình riêng (phép (4) <= 0,15; xem bảng ảnh phóng to). Việc còn lại là CHẤT LƯỢNG chứ không phải gỡ hình mượn; nhìn bằng mắt, sáu cái đơn giản nhất là ứng viên lô 2: quả cầu xám `tan_anh_phach`, cục trắng `bach_ho_sat_cot`, quả cầu nứt `co_khoi_tan_giap`, và ba mảnh cốt truyện `manh_tan_bia_kiem_trach`, `manh_xich_phong_an`, `la_kho_hinh_cua`. Chú thích "ẢNH TẠM ... B vẽ riêng sau" cho nhóm Lang Hoang (khối "Hóa Thần của Lang Hoang") đã cũ và đã sửa ở #1808: sáu món (Kiếm Nanh Trăng, Bào Huyết Nguyệt, Phù Hồn Thiên Lang, Huyết Ảnh Ngoa, Cốt Lang Vương, Nanh Nguyệt) có hình riêng từ 29/11 (test `icon-hoa-than-sprites.test.ts`). **Cập nhật lô 2 (#1806, 02/12):** năm icon (`tan_anh_phach`, `bach_ho_sat_cot`, `co_khoi_tan_giap`, `manh_xich_phong_an`, `la_kho_hinh_cua`) đã vẽ lại và gỡ nhãn; `manh_tan_bia_kiem_trach` GIỮ NGUYÊN (phiến bia gãy chéo + dòng khắc bị đục đã đọc rõ vật thể); còn **13** icon mang nhãn `ẢNH TẠM` (đếm bằng `grep -c`: 14 dòng nhãn, `huyet_tinh_boi` có hai dòng).

### 6.5 Ngân sách còn lại (đo `npm run build -w client && npm run check:budget`, `main` `a34862e9`)

| Chỉ số | Hiện tại | Trần | Còn |
|---|---:|---:|---:|
| JS khởi động (gzip) `index-*.js` | 195,95 KB | 220 KB | 24,05 KB |
| Tổng JS (5 tệp, gzip) | 538,51 KB | 560 KB | **21,49 KB (sát trần)** |
| Chunk UI nạp lười | 15,23 KB | 17 KB | 1,77 KB |
| Atlas + tileset (`atlas.png` + `.json` + tileset) | 525,41 KB | 1024 KB | 498,59 KB |
| Chiều cao `atlas.png` (1024 x 1264) | 1264 px | 2048 px | 784 px |
| VRAM ca xấu nhất bậc `low` | 35,07 MB | 48 MB | 12,93 MB |
| Gói `atlas:hoa_than` / `luyen_hu` / `hop_the` / `dai_thua` / `do_kiep` | 43,60 / 52,94 / 52,87 / 68,12 / 75,91 KB | 256 KB mỗi gói | 212,40 / 203,06 / 203,13 / 187,88 / 180,09 KB |

Hệ quả cho lát 2: thay NPC (khung 36x42 giữ nguyên) và icon (24x24, tệp `items/<id>.png` + khung `item-<id>` cùng cỡ) KHÔNG làm đổi cỡ khung nên atlas, gói và VRAM gần như không đổi; ràng buộc thật là **tổng JS còn 21,49 KB**: mọi lô vẽ bằng mã trong `gen-assets.mjs` KHÔNG đi vào gói JS (script chạy lúc sinh), nên không ăn khoản này.

### 6.6 Lát 2: tiến độ và việc còn lại (cập nhật 02/12 sau #1808; A chốt thứ tự)

1. **Lô 1 (NPC): XONG ở #1808** (`main` `73f30538`): **Lỗ Trọng** (mũ giáp sơn đỏ thẫm + kích lưỡi liềm) và **Đoạn Lão Thiết** (đầu trọc bịt mắt, tạp dề da, kiếm gãy nung đỏ trên đe) khác hẳn Ngô Cự và Mặc Lão Thiết; ca canh `client/src/npc-khong-cung-khuon.test.ts` quét cả atlas theo kiểu cái thang (danh sách `KNOWN_SAME_SHAPE` ghi hai nhóm cũ ở 6.3, bí danh `lao_do_ben_cuoi` tự được bỏ vì cùng toạ độ), năm đột biến đỏ.
2. **Lô 3 (NPC cũ, LÀM TRƯỚC lô 2 vì là NPC ở các bản đồ người chơi đang thấy):** vẽ lại hai nhóm cùng khuôn ở 6.3, mỗi nhóm một PR nhỏ, xoá nhóm đó khỏi `KNOWN_SAME_SHAPE`: (a) `tho_ren_suong` ~ `tho_ren_han`; (b) `thu_mon` ~ `tram_truong` ~ `tram_truong_han`.
3. **Lô 2 (icon): XONG ở PR của #1806 lô 2:** năm trong sáu icon vẽ lại (`tan_anh_phach` thành hạt phách để lại hai tàn ảnh; `bach_ho_sat_cot` thành xương vai hổ cong có khớp + tia sát khí; `co_khoi_tan_giap` thành mảnh giáp ngực có đinh tán + vết nứt; `manh_xich_phong_an` thành hai mắt xích lồng nhau gãy hở + sương băng; `la_kho_hinh_cua` thành lá khô có nét cửa vòm + then đỏ), 24x24, ca canh `client/src/icon-chuong-9-10-sprites.test.ts`; `manh_tan_bia_kiem_trach` giữ nguyên; 12 icon còn lại chỉ vẽ lại nếu A muốn.
4. **Chú thích cũ:** ở `gen-assets.mjs` đã dọn ở #1808 (đầu ra sinh tài sản giống hệt); ở `shared/src/npcs.ts` do A sửa ở PR `shared/` riêng #1809 (chỉ dòng `//`).
