# Đo hình chiêu so với vùng trúng thật (QUYET_DINH_M3 mục 128)

Đo ngày 29/12/2026, sau khi client vẽ từ gốc đòn chung `attackOrigin` (`shared/src/hit-shape.ts`). Chạy lại (một tới hai phút tuỳ tải máy; thêm `--chi fan,line` để chỉ đo vài dạng hoặc vài chiêu; `--anh` khoảng 2 giây):

```bash
npx tsx --tsconfig server/tsconfig.json client/scripts/do-tam-chieu.ts --md <tệp ra>
npx tsx --tsconfig server/tsconfig.json client/scripts/do-tam-chieu.ts --anh docs/screenshots/muc-128/vung-trung.png
```

## Trước và sau (quái cỡ vừa, trung vị theo dạng chiêu)

"Trước" = client `main` 584997526 và phép xét cũ của máy chủ. "Sau" = client và phép xét đang dùng ở máy chủ (`shapeHits`, `planBolt`; #3464, #3467, #3477), script gọi thẳng các hàm đó. Phép xét cũ được chép lại trong script nên cột "cũ" không đổi theo mã.

| Đòn | Lố quá tầm, trước -> sau (px) | Hụt (cũ) -> hụt (nay) |
| --- | --- | --- |
| Đánh thường | 26 -> 0 | 30 % -> 0 % (quái nhỏ 35 -> 0, trùm 46 -> 0) |
| Kiếm khí | 33 -> 0 | 12 % -> 1 % (trùm 26 -> 0) |
| Nón (54 chiêu) | 24 -> 0 | 26 % -> 1 % |
| Tia | 24 -> 0 | 29 % -> 0 % |
| Toả (xét như quạt liền) | 38 -> 0 | 22 % -> 0 % |
| Lao | 44 -> 0 | 38 % -> 0 % |
| Đạn bay | 12 -> 0 | 40 % -> 1 % (quái nhỏ còn 5 %) |
| Đặt đất | 0 -> 0 | 10 % -> 2 % |

![Vùng trúng chồng lên hiệu ứng, tám hướng](screenshots/muc-128/vung-trung.png)

Cột từ trái: phải, xuống phải, xuống, xuống trái, trái, lên trái, lên, lên phải. Hàng từ trên: đánh thường với quái nhỏ, vừa, trùm; kiếm khí; một chiêu nón, tia, toả, đặt đất. Xanh lá là vùng trúng, vàng là hiệu ứng, đỏ là hiệu ứng nằm ngoài vùng trúng, xám là quái ở chỗ xa nhất còn trúng, chấm trắng là chân người đánh.

![Bề ngang tia, lao, đạn trước và sau](screenshots/muc-128/be-ngang.webp)

Hàng 1, 3 là trước, hàng 2, 4 là sau; dải xanh là bề ngang máy chủ xét.

![Hình đứng trước và sau](screenshots/muc-128/hinh-dung.webp)

Hình đứng (chuông, núi, đầu lâu) khi đánh ngang, lên, xuống, chéo lên; mỗi cặp là trước rồi sau (viền vàng). Xanh là vùng trúng, chấm trắng là chân người đánh.

## Còn lệch

- **Tia, lao, đạn:** đã thu bề ngang về quầng lố khoảng 6 px mỗi bên (`dep` trong `manifest.json`, A chốt ở #3461), không thu quá 0,6 lần để còn ra hình; đạn chỉ thu lúc bay, khung trúng giữ cỡ thật. `loi_dinh_nhat_miet` trước lố 37 px (sét dựng đứng trên đường đánh), nay dùng bản vẽ lại nằm dọc đường đánh (HU-48, phương án U), còn 3 px.
- **Nón, toả, vùng:** đã thu hình (`tam` trong `manifest.json`, `DUNG_NUA_MAX`), chỗ lố quá tầm nhiều nhất từ 49 px còn 13 px. Phần còn lại là góc trên của bốn hình đứng cao khi đánh ngang (chuông, núi...).
- **Tờ chừa lề trống phía trước** (23 chiêu nón, toả, tia, vd Sư Tử Hống, Liệt Diễm Chưởng) trước đây chỉ vẽ tới 0,8-0,94 tầm; nay `tam` ghi cả khi hình ngắn hơn khung nên phủ đủ tầm. Bề ngang lố thêm nhiều nhất 5 px.
- **Lố ngoài góc của nón, toả** (tới 38 px) hầu hết là vật ở ngay chỗ người đánh (cổng, xương tay, cán kiếm); phần đánh ra nằm trong góc nên không bóp hình. Bụi trúc của Tử Trúc Phi Diệp trước cao gấp năm lần người (lố 82 px), nay dùng bản vẽ lại (HU-104, phương án U), còn 28 px.
- **Hình đứng (`dung`)** nay thu nhỏ khi đánh dọc để nằm trọn trong tầm: tờ cao nhất còn khoảng 0,6 lần cỡ khi đánh ngang.
- **Đạn sét giáng (`cuu_tieu_than_loi`, `thien_loi_cuu_giang`)** còn lố 3-4 px ở tia lửa phía trước viên đạn. Cột sét lúc trúng nay luôn đứng thẳng; trước đây nó xoay theo hướng bắn. Lúc bay dùng bản vẽ lại (phương án U của HU-103, HU-115).

## Năm bản vẽ lại đã vào game

Huyền Băng Chỉ vẽ lại vì bản T chỉ phủ khoảng hai phần ba tầm, không phải vì lố. Năm tờ dùng phương án U từ 01/01/2027 (người dùng duyệt, mục 132.3):

| Chiêu | Mã | Lố quá tầm, T -> U (px) | Lố bề ngang / ngoài góc, T -> U (px) | Hụt với quái nhỏ, T -> U |
| --- | --- | --- | --- | --- |
| Lôi Đình Nhất Miết | HU-48 | 0 -> 0 | 37 -> 3 | 35 % -> 0 % |
| Cửu Tiêu Thần Lôi | HU-103 | 6 -> 3 | 11 -> 6 | 5 % -> 0 % |
| Thiên Lôi Cửu Giáng | HU-115 | 6 -> 4 | 9 -> 7 | 3 % -> 0 % |
| Tử Trúc Phi Diệp | HU-104 | 0 -> 0 | 82 -> 28 | 23 % -> 3 % |
| Huyền Băng Chỉ | HU-38 | 0 -> 0 | 1 -> 4 | 0 % -> 0 % |

Thử một bản U chưa vào game (vd HU-09) mà không đụng gói thật:

```bash
npx tsx --tsconfig server/tsconfig.json client/scripts/hieu-ung/dong-goi-hu.ts --ra /tmp/hu-u --thu-u 9
npx tsx --tsconfig server/tsconfig.json client/scripts/do-tam-chieu.ts --fx /tmp/hu-u --chi bolt
```

Được duyệt mã nào thì thêm mã đó vào `HU_DUNG_U` (`dong-goi-hu.ts`), chạy `npm run hu:dong-goi -w server` và sửa danh sách ở `hu-goi-game.test.ts`.

![Hai tờ tia trước và sau](screenshots/muc-128/ve-lai-tia.webp)

![Đạn sét lúc bay trước và sau; nền xanh là bề ngang trúng đòn](screenshots/muc-128/ve-lai-dan.webp)

## Đòn gần của quái và trùm

Máy chủ cho trúng khi tâm người chơi cách tâm quái không quá `attackRange` + 11 px. Đo 110 loài:

| Đòn gần | Hình thiếu trước khi tới tâm người ở chỗ xa nhất còn trúng | Sau |
| --- | --- | --- |
| Trùm (29 loài, cung đỏ) | 19-43 px, cung nằm gần hết trong thân | 0 |
| Quái thường có tờ vệt (64 loài) | 0-22 px | 0-3 px |

- Tờ vệt vẽ vừa tầm ngắn nhất của nhóm loài dùng nó; loài tầm dài hơn thì đẩy vệt ra trước (`meleeShift`), không phóng to nên nét không vỡ.
- Trùm, và quái mà tờ chưa nạp: cung vẽ bằng nét dừng ở đúng tầm của loài (`monSlash`), bề dài cung giữ nguyên vì đòn chỉ trúng một người.

![Trước và sau; vòng trắng là người chơi ở chỗ xa nhất còn bị đánh trúng](screenshots/muc-128/don-quai.webp)

**Chiêu có báo trước của trùm** (99 tờ `fx-ct` có vùng đánh): đã khớp, không phải sửa. Vùng báo vẽ cùng công thức với phép xét của máy chủ. Hình lúc nổ phủ 0,85-1,1 tầm; lố nhiều nhất 6 px (CT-39). Hai đường nước (CT-07, CT-47) dài hơn tầm khoảng 10 % vì đầu tròn của vùng trúng cũng vươn thêm nửa bề ngang. Không tính tầm cho 18 chiêu lao vì hình bám theo thân trùm.

## Cách đọc bảng

- **Lố:** phần hình đậm (độ đục từ một nửa) nằm ngoài vùng trúng của máy chủ, tính bằng px tới mép vùng, ở hướng tệ nhất. Bỏ qua 24 điểm ảnh xa nhất. Hướng: P phải, T trái, L lên, X xuống; ghép lại là hướng chéo (LP lên phải, XT xuống trái).
- **Dựng cao:** hình của chiêu đặt đất vươn lên trên vùng (sét, rồng giáng từ trời), thường là chủ ý.
- **Hụt:** trong các vị trí quái mà hình đè lên thân (từ 24 điểm ảnh), bao nhiêu phần trăm bị xét trượt.

## Giới hạn của phép đo

- Gộp mọi khung của tờ hình, kể cả khung vận và khung tan, nên con số là mức xấu nhất.
- Chỉ đo chiều "hình chạm mà trượt". Chiều ngược lại (trúng khi hình chưa chạm, do hộp thân rộng hơn thân thật ở các góc) chưa đo.
- Đạn đo bằng `planBolt` trên đất trống: không tính tường chắn, xuyên và nảy.
- Vệt vũ khí của gói nhân vật v2 không đo từng điểm ảnh: ô vệt chém lớn nhất chỉ vươn 54 px từ tâm thân, chưa tới tầm chém 64 px, nên không vẽ quá tầm.
- **Hạt** đo riêng bằng mô phỏng (`client/src/gfx/fx/hat-tam.test.ts`): trước đây 25-33 % hạt của tia văng quá tầm (tới 26 px), nón tới 23 %; nay điểm phát lùi theo quãng hạt bay (`hatVuon`), còn tối đa 3 %. Chớp và vòng đáp đòn vốn nằm trong tầm.
- Chưa đo: quầng dưới chân, độ trễ vị trí giữa máy khách và máy chủ. Không đo chiêu quanh thân, sét lan và tượng vì hình của chúng không chỉ một vùng đánh.

## Bảng đầy đủ (lố nhiều nhất ở trên)

Ba cỡ quái: tho (bán kính 10, thân ngang -13..11, dọc -11..13); ngu_vi_yeu_ho (bán kính 17, thân ngang -23..22, dọc -17..19); ngu_to_tan_tran (bán kính 38, thân ngang -64..66, dọc -52..48).

| Chiêu | Hình | Lố quá tầm (px, hướng tệ nhất) | Lố ngoài góc / bề ngang (px, hướng) | Dựng cao (px) | Hụt (cũ), % (nhỏ / vừa / trùm) | Hụt (nay), % |
| --- | --- | --- | --- | --- | --- | --- |
| Thực Phách Âm Trảo (`thuc_phat_am_trao`) | cone | 0 | 38 (LT) | 0 | 33 / 34 / 49 | 13 / 11 / 4 |
| Minh Vũ Lạc Hồn (`minh_vu_lac_hon`) | fan | 0 | 35 (XP) | 0 | 28 / 16 / 19 | 5 / 4 / 2 |
| Huyền Hồn Trú Mộ (`huyen_hon_tru_mo`) | cone | 0 | 34 (XP) | 0 | 29 / 33 / 48 | 17 / 13 / 5 |
| Trọng Nhạc Trảm (`trong_nhac_tram`) | cone | 0 | 31 (LT) | 0 | 29 / 30 / 46 | 11 / 8 / 2 |
| Chúc Ảnh Dao Hồng (`chu_canh_dao_hong`) | cone | 10 (T) | 30 (P) | 0 | 30 / 31 / 45 | 5 / 3 / 0 |
| Nộ Đào Bài Không (`no_dao_bai_khong`) | cone | 12 (T) | 28 (P) | 0 | 21 / 24 / 43 | 4 / 3 / 0 |
| Tử Trúc Phi Diệp (`tu_truc_phi_diep`) | fan | 0 | 28 (XP) | 0 | 28 / 17 / 17 | 3 / 2 / 1 |
| Âm Phong Quyển Hồn (`am_phong_quyen_hon`) | fan | 5 (T) | 28 (P) | 0 | 45 / 31 / 21 | 3 / 2 / 0 |
| Âm Lôi Chấn Hồn (`chan_hon_loi_phap`) | fan | 13 (T) | 28 (P) | 0 | 23 / 14 / 16 | 3 / 2 / 0 |
| Bạch Cốt Hồng Nhan (`bach_cot_hong_nhan`) | cone | 5 (LT) | 26 (P) | 0 | 31 / 33 / 48 | 6 / 4 / 1 |
| Phật Hỏa Hàng Ma (`phat_hoa_hang_ma`) | cone | 0 | 26 (P) | 0 | 23 / 26 / 43 | 5 / 3 / 0 |
| Quỷ Hỏa Phệ Hồn (`quy_hoa_phe_hon`) | cone | 0 | 25 (P) | 0 | 27 / 30 / 48 | 3 / 3 / 0 |
| Ưng Trảo (`ung_trao`) | cone | 0 | 24 (LP) | 0 | 29 / 30 / 45 | 8 / 5 / 1 |
| Kiếm khí (ảnh 48x16) (`sword`) | line | 0 | 22 (L) | 0 | 14 / 9 / 26 | 1 / 2 / 0 |
| Khai Thiên Nhất Quyền (`khai_thien_quyen`) | cone | 0 | 21 (P) | 0 | 26 / 31 / 50 | 3 / 2 / 1 |
| Liệt Hỏa Kiếm (`liet_hoa_kiem`) | cone | 0 | 21 (XP) | 0 | 29 / 31 / 49 | 4 / 3 / 1 |
| Chướng Vụ Phong Lâm (`chuong_vu_phong_lam`) | cone | 0 | 20 (P) | 0 | 12 / 15 / 31 | 1 / 1 / 0 |
| Hóa Huyết Phệ Nguyên (`hoa_huyet_phe_nguyen`) | cone | 0 | 20 (P) | 0 | 25 / 27 / 45 | 2 / 1 / 0 |
| Hủ Thủy Kình (`hu_thuy_chuong`) | cone | 0 | 18 (P) | 0 | 21 / 23 / 41 | 1 / 1 / 0 |
| Oán Hồn Xuy Phong (`van_hon_chu`) | cone | 0 | 18 (XP) | 0 | 34 / 37 / 53 | 7 / 5 / 2 |
| Xích Luyện Đoạn Hồn (`xich_luyen_doan_hon`) | cone | 0 | 17 (P) | 0 | 21 / 21 / 40 | 1 / 1 / 0 |
| Hỏa Dược Nổ (`hoa_duoc_no`) | cone | 0 | 16 (XP) | 0 | 36 / 37 / 52 | 6 / 4 / 1 |
| Vạn Kiếm Quy Tông (`van_kiem_quy_tong`) | fan | 0 | 16 (LT) | 0 | 32 / 17 / 15 | 1 / 0 / 0 |
| Xích Viêm (`xich_viem`) | cone | 0 | 16 (XP) | 0 | 26 / 27 / 44 | 5 / 3 / 1 |
| Hàn Tỏa Câu Hồn (`cau_hon_toa`) | cone | 0 | 15 (XP) | 0 | 25 / 27 / 46 | 3 / 2 / 1 |
| Âm Thi Độc Chưởng (`thi_doc_am_chuong`) | cone | 1 (T) | 14 (P) | 0 | 20 / 22 / 41 | 1 / 1 / 0 |
| Băng Hoa Loạn (`bang_hoa_loan`) | fan | 0 | 14 (XP) | 0 | 32 / 20 / 20 | 1 / 1 / 0 |
| Nhiếp Hồn Đoạt Phách (`niep_hon_doat_phat`) | cone | 0 | 14 (LT) | 0 | 20 / 20 / 42 | 2 / 1 / 0 |
| Huyết Ti Phược Thân (`huyet_ti_phuoc_than`) | cone | 0 | 14 (XP) | 0 | 23 / 26 / 46 | 2 / 1 / 0 |
| Thiết Sa Chưởng (`thiet_sa_chuong`) | cone | 0 | 14 (L) | 0 | 25 / 29 / 48 | 2 / 2 / 0 |
| Hàn Giao Tiễn (`giao_can_cung`) | bolt | 0 | 13 (L) | 0 | 32 / 28 / 36 | 6 / 3 / 1 |
| Liệt Diễm Chưởng (`liet_diem_chuong`) | cone | 0 | 13 (XP) | 0 | 33 / 35 / 52 | 3 / 3 / 1 |
| Băng Phách Xuyên Tâm (`bang_phach_than_cham`) | bolt | 0 | 12 (L) | 0 | 34 / 31 / 37 | 9 / 5 / 1 |
| Phiêu Phong Bộ (`phieu_phong_bo`) | dash | 0 | 12 (L) | 0 | 15 / 11 / 27 | 1 / 0 / 0 |
| Phân Nhạc Trảm (`phan_nhac_tram`) | cone | 12 (T) | 8 (P) | 0 | 6 / 7 / 24 | 0 / 0 / 0 |
| Minh Ảnh Phúc Chưởng (`minh_anh_phuc_chuong`) | cone | 0 | 11 (XP) | 0 | 26 / 28 / 47 | 2 / 2 / 0 |
| Cổ Nhập Huyết Mạch (`huyet_co_bi_kinh`) | line | 0 | 10 (X) | 0 | 26 / 20 / 30 | 1 / 1 / 0 |
| Huyết Trảo Phá Mạch (`huyet_trao_pha_mach`) | cone | 0 | 10 (LT) | 0 | 28 / 31 / 49 | 1 / 1 / 0 |
| Kim Thoa Xuyên Tâm (`kim_thoa_xuyen_tam`) | bolt | 0 | 10 (X) | 0 | 28 / 25 / 33 | 4 / 1 / 0 |
| Tử Điện Xuyên Vân (`tu_dien_thoa`) | bolt | 0 | 10 (LP) | 0 | 29 / 25 / 34 | 4 / 1 / 0 |
| Bôn Thạch Quyền (`bon_thach_quyen`) | cone | 0 | 9 (XP) | 0 | 28 / 29 / 46 | 1 / 1 / 0 |
| Huyết Mang Phá Giáp (`huyet_mang_pha_giap`) | cone | 0 | 9 (XP) | 0 | 20 / 23 / 44 | 1 / 1 / 0 |
| Khô Vinh Nhất Niệm (`kho_vinh_nhat_niem`) | line | 0 | 9 (XP) | 0 | 24 / 16 / 30 | 0 / 0 / 0 |
| Thực Hồn Nhất Chỉ (`thuc_hon_nhat_chi`) | cone | 0 | 9 (P) | 0 | 25 / 28 / 46 | 1 / 1 / 0 |
| Cửu Minh Truy Hồn (`cuu_minh_truy_hon`) | bolt | 2 (X) | 8 (LT) | 0 | 30 / 26 / 36 | 5 / 1 / 0 |
| Hàn Băng Nhất Chưởng (`han_bang_nhat_chuong`) | cone | 0 | 8 (XP) | 0 | 27 / 29 / 48 | 0 / 1 / 0 |
| Hàn Phách Tỏa Âm (`han_phach_chu`) | cone | 0 | 8 (XP) | 0 | 34 / 36 / 53 | 1 / 2 / 0 |
| Mạn Đà Hoa Vũ (`man_da_hoa_kinh`) | cone | 0 | 8 (XP) | 0 | 20 / 21 / 39 | 0 / 0 / 0 |
| Tỏa Long Cầm Nã (`toa_long_cam_na`) | cone | 0 | 8 (XP) | 0 | 30 / 31 / 50 | 0 / 0 / 0 |
| Thiên Lôi Cửu Giáng (`thien_loi_cuu_giang`) | bolt | 4 (LT) | 7 (LT) | 0 | 28 / 25 / 35 | 0 / 0 / 0 |
| Huyết Ảnh Xuyên Tâm (`huyet_anh_xuyen_tam`) | line | 0 | 7 (XP) | 0 | 23 / 13 / 29 | 0 / 0 / 0 |
| Huyết Ma Thôn Thiên (`huyet_ma_thon_thien`) | cone | 0 | 7 (XT) | 0 | 15 / 17 / 38 | 0 / 0 / 0 |
| Ma Trảo Phệ Huyết (`ma_trao_phe_huyet`) | cone | 0 | 7 (P) | 0 | 24 / 27 / 48 | 1 / 0 / 0 |
| Bạch Kim Trảo (`bach_kim_trao`) | cone | 0 | 6 (P) | 0 | 19 / 21 / 41 | 0 / 0 / 0 |
| Chưởng Tâm Lôi Bạo (`chuong_tam_loi_bao`) | cone | 0 | 6 (XP) | 0 | 22 / 24 / 46 | 0 / 0 / 0 |
| Cửu Tiêu Thần Lôi (`cuu_tieu_than_loi`) | bolt | 3 (P) | 6 (LT) | 0 | 27 / 25 / 34 | 0 / 0 / 0 |
| Hàn Quang Tiễn (`han_quang_tien`) | line | 0 | 6 (X) | 0 | 25 / 13 / 31 | 0 / 0 / 0 |
| Xích Tước Phù (`xich_tuoc_phu`) | cone | 0 | 5 (P) | 0 | 9 / 11 / 29 | 0 / 0 / 0 |
| Đoạn Trường Chỉ (`doan_truong_chi_phap`) | line | 0 | 5 (XP) | 0 | 24 / 17 / 30 | 0 / 0 / 0 |
| Khô Mạch Đoạn Lưu (`kho_mach_dan_luu`) | cone | 0 | 5 (LT) | 0 | 17 / 17 / 37 | 0 / 0 / 0 |
| Mê Hồn Hương (`me_hon_huong_quyet`) | cone | 0 | 5 (P) | 0 | 25 / 27 / 45 | 0 / 0 / 0 |
| Tâm Kiếm Vô Hình (`tam_kiem_vo_hinh`) | line | 0 | 5 (XP) | 0 | 21 / 12 / 27 | 0 / 0 / 0 |
| Thanh Minh Phong Vũ (`thanh_minh_phong_kinh`) | fan | 0 | 5 (P) | 0 | 41 / 29 / 23 | 0 / 0 / 0 |
| Thanh Tùng Phi Châm (`thanh_tung_phi_cham`) | line | 0 | 5 (XP) | 0 | 25 / 18 / 31 | 0 / 0 / 0 |
| Thanh Vân Kiếm Khí (`thanh_van_kiem_khi`) | line | 0 | 5 (X) | 0 | 26 / 20 / 32 | 0 / 0 / 0 |
| Phượng Minh Cầu Hoàng (`phuong_minh_cau_hoang`) | cone | 0 | 5 (P) | 0 | 10 / 11 / 28 | 0 / 0 / 0 |
| Huyền Băng Chỉ (`huyen_bang_chi`) | line | 0 | 4 (X) | 0 | 20 / 14 / 30 | 0 / 0 / 0 |
| Khô Hồn Ấn Thân (`kho_hon_an_than`) | cone | 0 | 4 (P) | 0 | 17 / 19 / 39 | 0 / 0 / 0 |
| Triền Xà Tỏa Hầu (`trien_xa_thu`) | cone | 0 | 4 (P) | 0 | 16 / 18 / 38 | 0 / 0 / 0 |
| Cầm Long Khấu (`cam_long_khau`) | cone | 0 | 3 (XP) | 0 | 17 / 20 / 42 | 0 / 0 / 0 |
| Lôi Hỏa Chưởng (`loi_hoa_pha_ta_chuong`) | cone | 0 | 3 (LT) | 0 | 17 / 20 / 42 | 0 / 0 / 0 |
| Sư Tử Hống (`su_tu_hong`) | cone | 0 | 3 (P) | 0 | 15 / 16 / 37 | 0 / 0 / 0 |
| Thiên La Lôi Cấm (`thien_la_loi_cam`) | ground | 3 (P) | 0 | 27 | 7 / 6 / 19 | 3 / 2 / 0 |
| Lôi Đình Nhất Miết (`loi_dinh_nhat_miet`) | line | 0 | 3 (LP) | 0 | 20 / 13 / 30 | 0 / 0 / 0 |
| Thái Âm Hàn Vực (`thai_am_han_vuc`) | zone | 2 (P) | 0 | 0 | 0 / 0 / 10 | 0 / 0 / 0 |
| Thu Thủy Kiếm Ảnh (`thu_thuy_kiem_anh`) | cone | 0 | 2 (P) | 0 | 21 / 23 / 45 | 0 / 0 / 0 |
| Hắc Sa Chưởng (`hac_sa_doc_chuong`) | cone | 0 | 1 (X) | 0 | 16 / 19 / 40 | 0 / 0 / 0 |
| Lạc Tuyết Phân Phi (`lac_tuyet_phan_phi`) | fan | 0 | 1 (P) | 0 | 30 / 15 / 13 | 0 / 0 / 0 |
| Xích Phong Ấn Tỏa (`xich_phong_an_toa`) | cone | 0 | 1 (P) | 0 | 9 / 12 / 33 | 0 / 0 / 0 |
| Âm Binh Khóa Trận (`am_binh_khoa_tran`) | zone | 0 | 0 | 28 | 8 / 9 / 20 | 5 / 3 / 0 |
| Âm Hỏa Thiêu Cốt (`am_hoa_thieu_cot`) | zone | 0 | 0 | 4 | 0 / 1 / 13 | 0 / 0 / 0 |
| Ám Nguyệt Phược Hồn (`am_nguyet_phuoc_hon`) | trap | 0 | 0 | 52 | 24 / 24 / 29 | 22 / 21 / 15 |
| Bão Cát Phong Tỏa (`bao_cat_phong_toa`) | zone | 0 | 0 | 55 | 31 / 29 / 33 | 26 / 23 / 14 |
| Cửu Cung Khốn Sát (`cuu_cung_khon_sat`) | ground | 0 | 0 | 0 | 0 / 0 / 11 | 0 / 0 / 0 |
| Cương Phong Liệt Không (`cuu_thien_cuong_phong`) | fan | 0 | 0 | 0 | 50 / 35 / 20 | 0 / 0 / 0 |
| Cửu U Hàn Ma Vực (`cuu_u_han_ma_kinh`) | zone | 0 | 0 | 8 | 1 / 0 / 12 | 0 / 0 / 0 |
| Độc Đằng Phục (`doc_dang_phuc`) | trap | 0 | 0 | 0 | 0 / 0 / 10 | 0 / 0 / 0 |
| Độc Hoa Khai Nở (`doc_hoa_khai_no`) | zone | 0 | 0 | 16 | 2 / 2 / 16 | 1 / 0 / 0 |
| Hàn Sương Phong Mạch (`han_suong_toa`) | trap | 0 | 0 | 0 | 0 / 0 / 14 | 0 / 0 / 0 |
| Hào Quang Chiếu Thế (`hao_quang_chieu_the`) | zone | 0 | 0 | 52 | 16 / 14 / 23 | 12 / 10 / 7 |
| Hỏa Vân Kiếm (`hoa_van_kiem`) | cone | 0 | 0 | 0 | 17 / 16 / 38 | 0 / 0 / 0 |
| Hồi Phong Liên Chưởng (`hoi_phong_lien_chuong`) | cone | 0 | 0 | 0 | 17 / 18 / 43 | 0 / 0 / 0 |
| Huyết Lao Khốn Thiên (`huyet_lao_khon_thien`) | trap | 0 | 0 | 28 | 18 / 15 / 29 | 11 / 9 / 5 |
| Liệt Địa Nhất Quyền (`liet_dia_nhat_quyen`) | ground | 0 | 0 | 0 | 0 / 0 / 6 | 0 / 0 / 0 |
| Liệt Diễm Trận (`liet_diem_tran`) | zone | 0 | 0 | 1 | 0 / 0 / 15 | 0 / 0 / 0 |
| Lôi Âm (`loi_am_an`) | ground | 0 | 0 | 32 | 24 / 22 / 31 | 19 / 15 / 6 |
| Lôi Kiếp Giáng Thế (`loi_kiep_giang_the`) | ground | 0 | 0 | 77 | 30 / 28 / 34 | 26 / 24 / 18 |
| Minh Không Diệt Hồn (`minh_khong_miet_hon`) | ground | 0 | 0 | 38 | 7 / 9 / 20 | 6 / 7 / 6 |
| Phá Sơn Nhất Kích (`pha_son_nhat_kich`) | ground | 0 | 0 | 16 | 6 / 5 / 14 | 3 / 2 / 0 |
| Phần Thiên Liệt Diễm (`phan_thien_liet_diem`) | zone | 0 | 0 | 29 | 5 / 4 / 18 | 3 / 3 / 3 |
| Đánh thường (`slash`) | cone | 0 | 0 | 0 | 35 / 27 / 46 | 0 / 0 / 0 |
| Thái Sơn Áp Đỉnh (`thai_son_ap_dinh`) | ground | 0 | 0 | 64 | 30 / 29 / 35 | 26 / 24 / 15 |
| Thi Hống Chấn Hồn (`thi_hong_chan_hon`) | cone | 0 | 0 | 0 | 17 / 20 / 42 | 0 / 0 / 0 |
| Thực Giáp Phi Tán (`thuc_giap_phi_tan`) | cone | 0 | 0 | 0 | 15 / 18 / 41 | 0 / 0 / 0 |
| Tịch Dạ Phân Ảnh (`tich_da_phan_anh`) | fan | 0 | 0 | 0 | 53 / 42 / 25 | 0 / 0 / 0 |
| Vạn Kiếm Quy Phong (`van_kiem_quy_phong`) | fan | 0 | 0 | 0 | 18 / 5 / 6 | 0 / 0 / 0 |
| Vân Thạch Trận (`van_thach_tran`) | ground | 0 | 0 | 0 | 0 / 0 / 10 | 0 / 0 / 0 |
| Vọng Xuyên Hư Mộ (`vong_xuyen_hu_mo`) | zone | 0 | 0 | 12 | 2 / 2 / 9 | 0 / 0 / 0 |
