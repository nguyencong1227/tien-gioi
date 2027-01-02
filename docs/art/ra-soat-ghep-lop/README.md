# Rà soát ghép lớp ngoại hình (#3937, #3955)

Ghép bằng `composeFrameInto` của game trên gói `client/public/assets/avatar-v2/40x52`, rồi xem bằng mắt. Chữ "đo" nghĩa là đếm điểm ảnh bằng máy, không xem từng hình.

## Lỗi đã sửa

| Lỗi | Ảnh trước / sau | PR |
|---|---|---|
| Áo choàng, dải lụa nhìn từ sau thủng hai lỗ ở lưng | `tay-sau-lung.webp` | #3950 |
| Lúc gục, tóc dài thành mảng đen dưới mặt đất | `toc-luc-guc.webp` | #3953 |
| Đội mũ kín, lông chim (tóc 34) và quạt (tóc 42) cài tóc còn sót mẩu vụn cạnh mũ | `vun-do-cai-toc.webp` | PR của #3955 |
| Đội mũ kín, tua vàng của tóc 51 (chưa mở bán) và mẩu nơ, rèm, lông vũ của tóc 37, 46, 65 còn lơ lửng cạnh mũ | `vun-tua-tram.webp` (trên: trước, dưới: sau; hàng: tóc 24, 29, 37, 46, 51, 65; cột: mũ 1, 3, 11, 15) | PR của #3955 |

## Khuôn mặt (70 mặt)

- Xem cả 70 mặt ở ba hướng thấy mặt (xuống, ngang, chéo xuống), phóng 4 lần kèm hình cỡ thật, với tóc 5. Không thấy mắt hay miệng lệch.
- Đo phần mặt nằm ngoài đầu, mắt mở và mắt nhắm: nhiều nhất 4 điểm (mặt 17, chòm râu). Không mặt nào lòi rõ.
- Đo phần mặt còn thấy với mọi cặp mặt x 75 tóc và mặt x mọi mũ trong gói. Thấp nhất khi nhìn xuống là 40 % (mặt 43, tóc 31). Nhìn ngang, mặt 69 chỉ còn 13 % dưới tóc thường vì hoạ tiết của nó nằm ở má phía tóc che; nhìn xuống vẫn thấy đủ.

## Các cặp món

| Cặp | Đã xem bằng mắt | Kết quả |
|---|---|---|
| Mũ x tóc | 20 mũ đang bán x 18 kiểu tóc nhô nhiều nhất, ba hướng (1.080 hình). Mọi cặp còn lại chỉ đo phần tóc nhô trên mũ, năm hướng | Lỗi mẩu vụn, đã sửa |
| Mũ x phụ kiện đeo ở đầu, cổ | 20 mũ x 8 phụ kiện, nhìn xuống và ngang | Không lỗi |
| Áo choàng x phụ kiện | 11 x 26, đứng nhìn xuống, đi ngang, đứng nhìn từ sau | Không lỗi |
| Áo choàng x y phục | 11 x 34, đứng nhìn xuống, đi ngang, chém nhìn từ sau | Không lỗi |
| Phụ kiện x y phục | 26 x 13 y phục khác dáng nhau, đứng nhìn xuống | Không lỗi |
| Hài x y phục | 17 x 34, đi ngang (phần chân) | Không lỗi |
| Kiếm x y phục | 12 kiếm khác dáng nhau x 34, chém ngang, cỡ thật | Không lỗi |
| Tóc x phụ kiện | 14 kiểu tóc nhô nhiều x 14 phụ kiện ở đầu và lưng mỗi hướng, đứng, ba hướng (588 hình) | Không lỗi |
| Đủ món cùng lúc | 120 bộ ngẫu nhiên (mặt, tóc, y phục, hài, áo choàng, kiếm, phụ kiện; hai phần ba có mũ), đứng nhìn xuống, đi ngang, đứng nhìn từ sau (360 hình, `bo-du-mon.webp` là hướng từ sau) | Không lỗi |

## Màn tạo nhân vật

Chạy `client/scripts/check-tao-nv.mjs` trên bản build của nhánh này: xanh. Xem ảnh chụp ở 390x844 (đầu trang và sau khi cuộn) và 1440x900: hình xem trước nằm gọn trong khung, không bị cắt mũ hay kiếm. Ảnh chụp chỉ có bộ món mặc định và một màu nhuộm; 70 mặt được xem bằng hình phóng từ bộ ghép, không chụp từng mặt ở màn này.

## Ghi nhận, không sửa

- Tóc 33 (đầu cạo) nhìn từ sau có hàng chấm xám sát gáy, thoạt nhìn giống miệng. Đây là nét "chân tóc mờ sát gáy" của bản đã duyệt, không phải lỗi ghép lớp, nên giữ nguyên.

## Chưa xem

- Các cặp ở bảng trên chỉ xem ở những tư thế và hướng đã ghi, không phải mọi khung hình.
- Mũ, áo choàng, y phục, kiếm có trong gói nhưng chưa mở bán không nằm trong các cặp đã xem.
