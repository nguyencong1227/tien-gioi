# Danh mục âm thanh

Mỗi bản nhạc / tiếng có một MÃ (QUYET_DINH_M3 mục 111.5). Nghe lại trong game: thêm `?nghe=1` vào địa chỉ, bấm từng mục; báo sửa thì ghi mã (vd "NH-02 to quá").

- `NH-xx` nhạc nền, `MT-xx` tiếng môi trường, `AT-xx` tiếng hiệu ứng. Mã đã dùng thì không cấp lại cho tiếng khác.
- Tệp và số đo: `client/src/am-thanh/tep.json` (sinh bằng `node client/scripts/am-thanh/nen.mjs`); khai báo mã: `client/src/am-thanh/danh-muc.ts`; tiếng tổng hợp: `client/src/am-thanh/nghe.ts`. Test `client/src/am-thanh/danh-muc.test.ts` đỏ khi bảng này thiếu mã.
- Chọn bản nào lúc nào: `client/src/am-thanh/chon-nhac.ts`.

## Nhạc nền và môi trường

| Mã | Tên | Phát khi | Nguồn | Dài | KB |
|---|---|---|---|---|---|
| NH-01 | Thành trấn | trong trấn của mọi bản đồ | Vạn Kiếp Tu Tiên | 77 s | 905 |
| NH-02 | Hoang dã | ngoài trấn | Vạn Kiếp Tu Tiên | 200 s | 1953 |
| NH-03 | Tông môn | đang mở bảng Tông môn; vùng ẩn truyền thừa | Vạn Kiếp Tu Tiên | 178 s | 1739 |
| NH-04 | Giao chiến | có trùm trong tầm, quyết đấu, chặn đường (giữ thêm 6 giây sau trận) | Vạn Kiếp Tu Tiên | 188 s | 1836 |
| NH-05 | Vực sâu | Vô Nhai Uyên, bí cảnh, Hoàng Tuyền | Vạn Kiếp Tu Tiên | 200 s | 1953 |
| MT-01 | Đêm, côn trùng | ngoài trấn ở Âm Sương Trạch, U Hồn Điện, Hồ Lâm Hải, Ma Xà Hoang, U Hùng Lĩnh | Vạn Kiếp Tu Tiên | 23 s | 224 |

Màn đăng nhập chưa có tệp: dùng nhạc tổng hợp bằng mã tới khi có bản AI.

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
| AT-40 | Chiêu hệ Kim |
| AT-41 | Chiêu hệ Mộc |
| AT-42 | Chiêu hệ Thủy |
| AT-43 | Chiêu hệ Hỏa |
| AT-44 | Chiêu hệ Thổ |
| AT-45 | Chiêu hệ Băng |
| AT-46 | Chiêu hệ Phong |
| AT-47 | Chiêu hệ Lôi |
| AT-48 | Chiêu hệ Âm |
| AT-49 | Chiêu hệ Vô sắc |
