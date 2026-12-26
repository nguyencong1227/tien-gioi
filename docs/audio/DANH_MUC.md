# Danh mục âm thanh

Mỗi bản nhạc / tiếng có một MÃ (QUYET_DINH_M3 mục 111.5). Nghe lại trong game: thêm `?nghe=1` vào địa chỉ, bấm từng mục; báo sửa thì ghi mã (vd "NH-02 to quá").

- `NH-xx` nhạc nền, `MT-xx` tiếng môi trường, `AT-xx` tiếng hiệu ứng. Mã đã dùng thì không cấp lại cho tiếng khác.
- Tệp và số đo: `client/src/am-thanh/tep.json` (sinh bằng `node client/scripts/am-thanh/nen.mjs`); mã (`ma`) và hệ số âm lượng (`gain`) cũng nằm trong đó, client tải nó lúc cần (`danh-muc.ts`), không vào gói JS; tiếng tổng hợp: `client/src/am-thanh/nghe.ts`. Test `client/src/am-thanh/danh-muc.test.ts` đỏ khi bảng này thiếu mã.
- Chọn bản nào lúc nào: `client/src/am-thanh/chon-nhac.ts`.

## Nhạc nền và môi trường

| Mã | Tên | Phát khi | Nguồn | Dài | KB |
|---|---|---|---|---|---|
| NH-01 | Thành trấn | trong trấn của bản đồ chưa có bản riêng | Vạn Kiếp Tu Tiên | 77 s | 905 |
| NH-02 | Hoang dã | ngoài trấn ở bản đồ chưa có bản riêng | Vạn Kiếp Tu Tiên | 200 s | 1953 |
| NH-10 | Màn đăng nhập | màn đăng nhập (sau 4 giây) | AI (ACE-Step 1.5) | 61 s | 718 |
| NH-11 | Lạc Hà Trấn | trong Lạc Hà Trấn | AI (ACE-Step 1.5) | 72 s | 839 |
| NH-12 | Lạc Hà, ngoài trấn | ngoài trấn ở Lạc Hà | AI (ACE-Step 1.5) | 79 s | 924 |
| NH-13 | Hắc Phong Cốc | ngoài trấn ở Hắc Phong Cốc | AI (ACE-Step 1.5) | 75 s | 880 |
| NH-14 | Âm Sương Trạch | ngoài trấn ở Âm Sương Trạch | AI (ACE-Step 1.5) | 67 s | 786 |
| NH-15 | Hàn Vân Lĩnh | ngoài trấn ở Hàn Vân Lĩnh | AI (ACE-Step 1.5) | 95 s | 1111 |
| NH-16 | Lang Hoang | ngoài trấn ở Lang Hoang | AI (ACE-Step 1.5) | 102 s | 1198 |
| NH-17 | Huyết Trận Uy Vân | ngoài trấn ở Huyết Trận Uy Vân | AI (ACE-Step 1.5) | 46 s | 544 |
| NH-18 | Triều Khư | ngoài trấn ở Triều Khư | AI (ACE-Step 1.5) | 72 s | 839 |
| NH-19 | U Hồn Điện | ngoài trấn ở U Hồn Điện | AI (ACE-Step 1.5) | 54 s | 639 |
| NH-20 | Kiếm Trạch | ngoài trấn ở Kiếm Trạch | AI (ACE-Step 1.5) | 68 s | 803 |
| NH-21 | Thiên Môn Hạ | ngoài trấn ở Thiên Môn Hạ | AI (ACE-Step 1.5) | 55 s | 644 |
| NH-22 | Hồ Lâm Hải | ngoài trấn ở Hồ Lâm Hải | AI (ACE-Step 1.5) | 65 s | 757 |
| NH-23 | Ma Xà Hoang | ngoài trấn ở Ma Xà Hoang | AI (ACE-Step 1.5) | 50 s | 585 |
| NH-24 | U Hùng Lĩnh | ngoài trấn ở U Hùng Lĩnh | AI (ACE-Step 1.5) | 108 s | 1266 |
| NH-25 | Liệt Hổ Hoang | ngoài trấn ở Liệt Hổ Hoang | AI (ACE-Step 1.5) | 62 s | 725 |
| NH-26 | Linh Viên Sơn | ngoài trấn ở Linh Viên Sơn | AI (ACE-Step 1.5) | 51 s | 598 |
| NH-27 | Tông môn | đang mở bảng Tông môn; vùng ẩn truyền thừa | AI (ACE-Step 1.5) | 72 s | 839 |
| NH-28 | Vô Nhai Uyên | trong tháp Vô Nhai Uyên | AI (ACE-Step 1.5) | 65 s | 762 |
| NH-29 | Bí cảnh | bí cảnh | AI (ACE-Step 1.5) | 79 s | 924 |
| NH-30 | Quyết đấu | quyết đấu, chặn đường (giữ thêm 6 giây sau trận) | AI (ACE-Step 1.5) | 78 s | 915 |
| NH-31 | Trùm | có trùm trong tầm (giữ thêm 6 giây sau trận) | AI (ACE-Step 1.5) | 101 s | 1184 |
| NH-32 | Trùm, giai đoạn cuối | trùm trong tầm đã sang giai đoạn cuối | AI (ACE-Step 1.5) | 51 s | 598 |
| NH-33 | Hoàng Tuyền | màn Hoàng Tuyền | AI (ACE-Step 1.5) | 51 s | 598 |
| NH-34 | Đột phá, lôi kiếp | đang hỏi đột phá, và 45 giây sau khi đột phá thành công | AI (ACE-Step 1.5) | 64 s | 752 |
| NH-35 | Thanh Lộ Trạm | trong Thanh Lộ Trạm (Hắc Phong Cốc) | AI (ACE-Step 1.5) | 58 s | 685 |
| NH-36 | Vọng Sương Trạm | trong Vọng Sương Trạm (Âm Sương Trạch) | AI (ACE-Step 1.5) | 47 s | 547 |
| NH-37 | Hàn Vân Trạm | trong Hàn Vân Trạm (Hàn Vân Lĩnh) | AI (ACE-Step 1.5) | 56 s | 661 |
| NH-38 | Tuyết Đao Quan | trong Tuyết Đao Quan (Lang Hoang) | AI (ACE-Step 1.5) | 92 s | 1082 |
| NH-39 | Uy Vân Kinh, trạm | trong trạm Uy Vân Kinh (Huyết Trận Uy Vân) | AI (ACE-Step 1.5) | 65 s | 759 |
| NH-40 | Bến Vong Xuyên | trong Bến Vong Xuyên (Triều Khư) | AI (ACE-Step 1.5) | 48 s | 563 |
| NH-41 | Vọng Quan | trong Vọng Quan (U Hồn Điện) | AI (ACE-Step 1.5) | 85 s | 996 |
| NH-42 | Tiểu Phong Quan | trong Tiểu Phong Quan (Kiếm Trạch) | AI (ACE-Step 1.5) | 66 s | 776 |
| NH-43 | Bến Cuối | trong Bến Cuối (Thiên Môn Hạ) | AI (ACE-Step 1.5) | 83 s | 973 |
| NH-44 | Mị Ảnh Trạm | trong Mị Ảnh Trạm (Hồ Lâm Hải) | AI (ACE-Step 1.5) | 99 s | 1161 |
| NH-45 | Hương Hỏa Trạm | trong Hương Hỏa Trạm (Ma Xà Hoang) | AI (ACE-Step 1.5) | 55 s | 644 |
| NH-46 | Thệ Ấn Trạm | trong Thệ Ấn Trạm (U Hùng Lĩnh) | AI (ACE-Step 1.5) | 72 s | 839 |
| NH-47 | Tranh Cường Trạm | trong Tranh Cường Trạm (Liệt Hổ Hoang) | AI (ACE-Step 1.5) | 86 s | 1014 |
| NH-48 | Thính Kinh Trạm | trong Thính Kinh Trạm (Linh Viên Sơn) | AI (ACE-Step 1.5) | 79 s | 924 |
| MT-01 | Đêm, côn trùng | ngoài trấn ở Âm Sương Trạch, U Hồn Điện, Hồ Lâm Hải, Ma Xà Hoang, U Hùng Lĩnh | Vạn Kiếp Tu Tiên | 23 s | 224 |

NH-03, NH-04, NH-05 (Vạn Kiếp: tông môn, giao chiến, vực sâu) đã bỏ, thay bằng NH-27, NH-30, NH-31, NH-29.

Trạm và bản đồ chưa có bản riêng dùng NH-01 / NH-02.

## Tiếng dạng tệp

| Mã | Tên | Phát khi | Nguồn | Dài | KB |
|---|---|---|---|---|---|
| AT-01 | Đột phá đại cảnh giới | mình đột phá đại cảnh giới | Vạn Kiếp Tu Tiên | 7.63 s | 60.2 |
| AT-02 | Dịch chuyển qua cổng | sang bản đồ khác | Vạn Kiếp Tu Tiên | 1.62 s | 13.3 |
| AT-03 | Thắng quyết đấu | thắng quyết đấu | Vạn Kiếp Tu Tiên | 1.78 s | 14.5 |
| AT-04 | Thua quyết đấu | thua quyết đấu | Vạn Kiếp Tu Tiên | 1.19 s | 9.8 |
| AT-05 | Khiên hộ thể | mình có khiên mới | Vạn Kiếp Tu Tiên | 1.48 s | 12.1 |
| AT-06 | Bị choáng | mình bị choáng | Vạn Kiếp Tu Tiên | 1.50 s | 12.3 |
| AT-07 | Hồi phục | mình được hồi phục dần | Vạn Kiếp Tu Tiên | 1.11 s | 9.2 |
| AT-08 | Trùm gục | trùm gục gần mình | Vạn Kiếp Tu Tiên | 0.62 s | 5.3 |
| AT-09 | Mặc / tháo trang bị | mặc / tháo trang bị | Vạn Kiếp Tu Tiên | 0.26 s | 2.7 |
| AT-10 | Bấm nút | bấm nút giao diện | Vạn Kiếp Tu Tiên | 0.01 s | 0.5 |

Không dùng của Vạn Kiếp: ba tiếng trúng đòn và tiếng đỡ (tiếng đòn sẽ làm riêng cho từng chiêu), `notify`, `close`, `toggle` (quá ngắn, trùng vai với tiếng bấm).

## Tiếng quái, trùm, nghề và môi trường (AI)

Stable Audio 3 Small SFX; lời nhắc ở `docs/audio/TIENG_AI.md`, bảng loài / bản đồ ở `client/src/am-thanh/tieng-quai.json`. Mỗi họ loài có tiếng ra đòn và tiếng gục, mỗi loài phát ở một cao độ riêng; trùm có thêm tiếng gầm khi sang giai đoạn mới hoặc cuồng nộ.

<!-- tieng-ai:dau -->

| Mã | Tên | KB |
|---|---|---|
| AT-301 | Thỏ: ra đòn | 9.6 |
| AT-302 | Thỏ: gục | 11.4 |
| AT-303 | Sói: ra đòn | 8.4 |
| AT-304 | Sói: gục | 9.4 |
| AT-305 | Hổ: ra đòn | 8.8 |
| AT-306 | Hổ: gục | 6.5 |
| AT-307 | Rắn: ra đòn | 6.5 |
| AT-308 | Rắn: gục | 8.4 |
| AT-309 | Cáo: ra đòn | 3.5 |
| AT-310 | Cáo: gục | 4.3 |
| AT-311 | Đá, khôi lỗi: ra đòn | 13.9 |
| AT-312 | Đá, khôi lỗi: gục | 11.0 |
| AT-313 | Cóc: ra đòn | 6.1 |
| AT-314 | Cóc: gục | 6.1 |
| AT-315 | Giao long: ra đòn | 10.2 |
| AT-316 | Giao long: gục | 10.0 |
| AT-317 | Hồn, linh thể: ra đòn | 8.8 |
| AT-318 | Hồn, linh thể: gục | 14.5 |
| AT-319 | Cương thi: ra đòn | 9.0 |
| AT-320 | Cương thi: gục | 6.5 |
| AT-321 | Người, binh lính: ra đòn | 4.3 |
| AT-322 | Người, binh lính: gục | 5.5 |
| AT-323 | Hạt (bọ cạp): ra đòn | 10.8 |
| AT-324 | Hạt (bọ cạp): gục | 10.2 |
| AT-325 | Gấu: ra đòn | 10.6 |
| AT-326 | Gấu: gục | 7.2 |
| AT-327 | Vượn: ra đòn | 6.3 |
| AT-328 | Vượn: gục | 12.9 |
| AT-329 | Chim: ra đòn | 7.4 |
| AT-330 | Chim: gục | 11.7 |
| AT-341 | Trùm sói: gầm | 19.0 |
| AT-342 | Trùm hổ: gầm | 17.4 |
| AT-343 | Trùm rắn: gầm | 15.3 |
| AT-344 | Trùm cáo: gầm | 14.7 |
| AT-345 | Trùm đá: gầm | 19.8 |
| AT-346 | Trùm giao long: gầm | 11.2 |
| AT-347 | Trùm hồn: gầm | 18.8 |
| AT-348 | Trùm người: gầm | 10.2 |
| AT-349 | Trùm hạt (bọ cạp): gầm | 12.9 |
| AT-350 | Trùm gấu: gầm | 17.0 |
| AT-351 | Trùm vượn: gầm | 8.6 |
| AT-352 | Trùm chim: gầm | 16.3 |
| AT-361 | Luyện đan xong | 10.0 |
| AT-362 | Chế phù xong | 8.6 |
| AT-364 | Đột phá thất bại, sấm | 24.1 |
| MT-02 | Rừng ngày | 227.2 |
| MT-03 | Gió tuyết | 219.2 |
| MT-04 | Gió cát | 227.2 |
| MT-05 | Đầm lầy | 234.9 |
| MT-06 | Gió u hồn | 188.0 |
| MT-07 | Bến nước | 227.2 |
| MT-08 | Phố chợ | 227.2 |
| MT-09 | Hang động | 219.2 |
| MT-10 | Gió núi | 227.2 |

<!-- tieng-ai:cuoi -->

## Tiếng tổng hợp bằng mã

| Mã | Tên |
|---|---|
| AT-20 | Vung kiếm chém |
| AT-21 | Phóng kiếm khí |
| AT-22 | Trúng đòn |
| AT-23 | Trúng đòn chí mạng |
| AT-24 | Báo đứng trong vùng nguy hiểm |
| AT-25 | Rèn trang bị |
| AT-26 | Nhặt đồ |
| AT-27 | Lên tầng |
| AT-28 | Đột phá thất bại |
| AT-29 | Xong nhiệm vụ |
| AT-30 | Trùm gồng chiêu |
| AT-31 | Trùm giáng đòn |
| AT-32 | Trùm đổi giai đoạn |
| AT-33 | Trùm cuồng nộ |
| AT-34 | Trùm dựng giáp |
| AT-35 | Trùm gọi quái |
| AT-36 | Đạn của quái |
| AT-371 | Bước chân: cỏ |
| AT-372 | Bước chân: cỏ rậm |
| AT-373 | Bước chân: đất |
| AT-374 | Bước chân: đá lát |
| AT-375 | Bước chân: cát |
| AT-40 | Chiêu hệ Kim (bản lùi) |
| AT-41 | Chiêu hệ Mộc (bản lùi) |
| AT-42 | Chiêu hệ Thủy (bản lùi) |
| AT-43 | Chiêu hệ Hỏa (bản lùi) |
| AT-44 | Chiêu hệ Thổ (bản lùi) |
| AT-45 | Chiêu hệ Băng (bản lùi) |
| AT-46 | Chiêu hệ Phong (bản lùi) |
| AT-47 | Chiêu hệ Lôi (bản lùi) |
| AT-48 | Chiêu hệ Âm (bản lùi) |
| AT-49 | Chiêu hệ Vô sắc (bản lùi) |

## Tiếng riêng từng chiêu

Công thức viết tay ở `client/src/am-thanh/tieng-chieu.json`, dựng thành tiếng ngay trên máy người chơi (`dung-tieng.ts`). Cảnh giới học càng cao thì tiếng càng dài, nhiều lớp, trầm và vang hơn. Trong lúc chưa dựng xong thì dùng tiếng theo hệ (AT-40 đến AT-49). Chiêu mới: thêm dòng vào CUỐI bảng công thức và cuối bảng này.

| Mã | Tên | Cảnh giới |
|---|---|---|
| AT-101 | Liệt Diễm Chưởng | Luyện Khí |
| AT-102 | Xích Viêm | Luyện Khí |
| AT-103 | Chúc Ảnh Dao Hồng | Luyện Khí |
| AT-104 | Hỏa Dược Nổ | Luyện Khí |
| AT-105 | Quỷ Hỏa Phệ Hồn | Luyện Khí |
| AT-106 | Hỏa Vân Kiếm | Luyện Khí |
| AT-107 | Huyết Ảnh Xuyên Tâm | Luyện Khí |
| AT-108 | Hủ Thủy Kình | Luyện Khí |
| AT-109 | Triền Xà Tỏa Hầu | Luyện Khí |
| AT-110 | Phiêu Phong Bộ | Luyện Khí |
| AT-111 | Kim Thoa Xuyên Tâm | Luyện Khí |
| AT-112 | Thiết Sa Chưởng | Luyện Khí |
| AT-113 | Âm Hàn Quyết | Luyện Khí |
| AT-114 | Ngự Phong Quyết | Luyện Khí |
| AT-115 | Phong Nguyệt Quyết | Luyện Khí |
| AT-116 | Bôn Thạch Quyền | Luyện Khí |
| AT-117 | Ưng Trảo | Luyện Khí |
| AT-118 | Trọng Nhạc Trảm | Luyện Khí |
| AT-119 | Huyền Băng Chỉ | Luyện Khí |
| AT-120 | Kim Chung Tráo | Luyện Khí |
| AT-121 | Hồi Xuân | Luyện Khí |
| AT-122 | Thực Hồn Nhất Chỉ | Luyện Khí |
| AT-123 | Quỷ Ảnh Mê Tung | Luyện Khí |
| AT-124 | Băng Cơ Hộ Thể | Trúc Cơ |
| AT-125 | Hàn Phách Tỏa Âm | Trúc Cơ |
| AT-126 | Hàn Tỏa Câu Hồn | Trúc Cơ |
| AT-127 | Độc Đằng Phục | Trúc Cơ |
| AT-128 | Hàn Băng Nhất Chưởng | Trúc Cơ |
| AT-129 | Minh Ảnh Phúc Chưởng | Trúc Cơ |
| AT-130 | Sư Tử Hống | Trúc Cơ |
| AT-131 | Cầm Long Khấu | Trúc Cơ |
| AT-132 | Lôi Hỏa Chưởng | Trúc Cơ |
| AT-133 | Tịch Dạ Phân Ảnh | Trúc Cơ |
| AT-134 | Ma Trảo Phệ Huyết | Trúc Cơ |
| AT-135 | Hàn Giao Tiễn | Trúc Cơ |
| AT-136 | Lôi Âm | Trúc Cơ |
| AT-137 | Hàn Tiêm Phục | Trúc Cơ |
| AT-138 | Phong Lâm Phục | Trúc Cơ |
| AT-139 | Thanh Vân Kiếm Khí | Trúc Cơ |
| AT-140 | Bàn Thạch Hộ Thể | Trúc Cơ |
| AT-141 | Thực Giáp Phi Tán | Trúc Cơ |
| AT-142 | Hắc Sa Chưởng | Trúc Cơ |
| AT-143 | Âm Thi Độc Chưởng | Trúc Cơ |
| AT-144 | Thiềm Tô Liệu Thương | Trúc Cơ |
| AT-145 | Mê Hồn Hương | Trúc Cơ |
| AT-146 | Thái Hoa Bổ Nguyên | Trúc Cơ |
| AT-147 | Thanh Tùng Phi Châm | Trúc Cơ |
| AT-148 | Lạc Tuyết Phân Phi | Trúc Cơ |
| AT-149 | Cửu Cung Khốn Sát | Trúc Cơ |
| AT-150 | Mê Tung Bộ | Trúc Cơ |
| AT-151 | Xích Tước Phù | Kim Đan |
| AT-152 | Huyết Trảo Phá Mạch | Kim Đan |
| AT-153 | Phi Kiếm Tam Liên | Kim Đan |
| AT-154 | Liệt Diễm Trận | Kim Đan |
| AT-155 | Liên Châu Lôi | Kim Đan |
| AT-156 | Phật Hỏa Hàng Ma | Kim Đan |
| AT-157 | Lôi Đình Nhất Miết | Kim Đan |
| AT-158 | Hồi Phong Liên Chưởng | Kim Đan |
| AT-159 | Hóa Huyết Phệ Nguyên | Kim Đan |
| AT-160 | Thực Phách Âm Trảo | Kim Đan |
| AT-161 | Âm Phong Quyển Hồn | Kim Đan |
| AT-162 | Hàn Sương Phong Mạch | Kim Đan |
| AT-163 | Tử Điện Xuyên Vân | Kim Đan |
| AT-164 | Băng Tiễn Vũ | Kim Đan |
| AT-165 | Cuồng Phong Vũ | Kim Đan |
| AT-166 | Thu Thủy Kiếm Ảnh | Kim Đan |
| AT-167 | Liệt Địa Nhất Quyền | Kim Đan |
| AT-168 | Phân Nhạc Trảm | Kim Đan |
| AT-169 | Đoạn Trường Chỉ | Kim Đan |
| AT-170 | Khô Mộc Phùng Xuân | Kim Đan |
| AT-171 | Cổ Nhập Huyết Mạch | Kim Đan |
| AT-172 | Tỏa Long Cầm Nã | Kim Đan |
| AT-173 | Phượng Minh Cầu Hoàng | Nguyên Anh |
| AT-174 | Bạch Cốt Hồng Nhan | Nguyên Anh |
| AT-175 | Nhiếp Hồn Đoạt Phách | Nguyên Anh |
| AT-176 | Huyết Mang Phá Giáp | Nguyên Anh |
| AT-177 | Thiên La Lôi Cấm | Nguyên Anh |
| AT-178 | Chưởng Tâm Lôi Bạo | Nguyên Anh |
| AT-179 | Bách Thú Khiếu Phong | Nguyên Anh |
| AT-180 | Minh Vũ Lạc Hồn | Nguyên Anh |
| AT-181 | Long Tượng Hộ Thể | Nguyên Anh |
| AT-182 | Âm Lôi Chấn Hồn | Nguyên Anh |
| AT-183 | Khô Mạch Đoạn Lưu | Nguyên Anh |
| AT-184 | Hồn Phiên Tượng | Nguyên Anh |
| AT-185 | Phá Sơn Nhất Kích | Nguyên Anh |
| AT-186 | Băng Phách Xuyên Tâm | Nguyên Anh |
| AT-187 | Hàn Thi Tỏa Mạch | Nguyên Anh |
| AT-188 | Phong Huyền Hào | Nguyên Anh |
| AT-189 | Vạn Kiếm Quy Tông | Nguyên Anh |
| AT-190 | Chướng Vụ Phong Lâm | Nguyên Anh |
| AT-191 | Mạn Đà Hoa Vũ | Nguyên Anh |
| AT-192 | Huyết Ti Phược Thân | Nguyên Anh |
| AT-193 | Nộ Đào Bài Không | Nguyên Anh |
| AT-194 | Hàn Quang Tiễn | Nguyên Anh |
| AT-195 | Bạch Kim Trảo | Nguyên Anh |
| AT-196 | Vân Thạch Trận | Nguyên Anh |
| AT-197 | Băng Hoa Loạn | Nguyên Anh |
| AT-198 | Liệt Hỏa Kiếm | Nguyên Anh |
| AT-199 | Vân Hành Bộ | Nguyên Anh |
| AT-200 | Xích Luyện Đoạn Hồn | Hóa Thần |
| AT-201 | Tâm Kiếm Vô Hình | Hóa Thần |
| AT-202 | Thái Sơn Áp Đỉnh | Hóa Thần |
| AT-203 | Huyết Ma Thôn Thiên | Hóa Thần |
| AT-204 | Âm Hỏa Thiêu Cốt | Hóa Thần |
| AT-205 | Huyết Lao Khốn Thiên | Hóa Thần |
| AT-206 | Cửu U Hàn Ma Vực | Hóa Thần |
| AT-207 | Thanh Minh Phong Vũ | Hóa Thần |
| AT-208 | Khô Hồn Ấn Thân | Hóa Thần |
| AT-209 | Cửu Tiêu Thần Lôi | Hóa Thần |
| AT-210 | Oán Hồn Xuy Phong | Hóa Thần |
| AT-211 | Tử Trúc Phi Diệp | Hóa Thần |
| AT-212 | Phần Thiên Liệt Diễm | Luyện Hư |
| AT-213 | Huyết Sơn Bất Động | Luyện Hư |
| AT-214 | Thi Hống Chấn Hồn | Luyện Hư |
| AT-215 | Khô Vinh Nhất Niệm | Luyện Hư |
| AT-216 | Thiên Lôi Cửu Giáng | Luyện Hư |
| AT-217 | Thái Âm Hàn Vực | Luyện Hư |
| AT-218 | Cửu Minh Truy Hồn | Luyện Hư |
| AT-219 | Quy Xà Hộ Thể | Luyện Hư |
| AT-220 | Ám Nguyệt Phược Hồn | Luyện Hư |
| AT-221 | Khai Thiên Nhất Quyền | Luyện Hư |
| AT-222 | Cương Phong Liệt Không | Luyện Hư |
| AT-223 | Độc Hoa Khai Nở | Hợp Thể |
| AT-224 | Bão Cát Phong Tỏa | Hợp Thể |
| AT-225 | Giáp Cát Hộ Thể | Hợp Thể |
| AT-226 | Huyền Hồn Trú Mộ | Hợp Thể |
| AT-227 | Vạn Kiếm Quy Phong | Đại Thừa |
| AT-228 | Khôi Lỗi Hộ Pháp | Đại Thừa |
| AT-229 | Âm Binh Khóa Trận | Đại Thừa |
| AT-230 | Vọng Xuyên Hư Mộ | Đại Thừa |
| AT-231 | Xích Phong Ấn Tỏa | Độ Kiếp |
| AT-232 | Hào Quang Chiếu Thế | Độ Kiếp |
| AT-233 | Lôi Kiếp Giáng Thế | Độ Kiếp |
| AT-234 | Minh Không Diệt Hồn | Độ Kiếp |
