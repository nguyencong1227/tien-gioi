# Thiết kế: bảng menu trực quan (hình trước, chữ sau)

Nguồn: `~/TT/orchestra/QUYET_DINH_M3.md` mục 150 và 151. **Người dùng đã duyệt (02/01/2027): làm theo bản phác 2 `menu-truc-quan-v2.webp`.** Chỗ nào tài liệu này khác bản phác hoặc mục 151 thì theo mục 151.

Issue: Công pháp #3879, Đạo thể + Túi #3880, Nhiệm vụ #3881, Menu #3882, các bảng còn lại #3883, màn chơi #3884, đếm số lần chạm #3885, chơi thử #3886. Phần biểu tượng chiêu + xem trước: #3875, #3876.

## 1. Luật chung (150.5)

- Màn dọc một cột; màn ngang hai cột (xem trước bên trái, lưới bên phải).
- Đích chạm >= 44 px. Biểu tượng lạ có nhãn, hoặc nhãn hiện khi giữ. Bàn phím và trình đọc màn hình dùng được như hiện nay; id nút cũ giữ nguyên (phím tắt và E2E dựa vào).
- Không thêm gói hình khi game đã có hình. Không nâng trần `client/perf-budget.json`: mã bảng mới nằm ở chunk nạp lười (`panels/`, `ui-panels`).
- Dữ liệu riêng và luật giữ nguyên: đây chỉ là cách hiển thị, không thêm tin nhắn hay trường state. Mọi số lấy từ `statsFor` / `equipBonus` / mô hình hiện có, client không tự tính.

### Luật thao tác (151.3, mọi bảng)

- Việc hay làm nhất nằm nửa dưới màn hình. Nút đóng ở dưới; vuốt xuống cũng đóng.
- Thanh thẻ dưới đáy (Đạo thể, Công pháp, Túi đồ, Nhiệm vụ, Đóng); nhớ thẻ và chỗ cuộn.
- Nút bảng cao >= 48 px, cả hàng / ô bấm được; biểu tượng nào cũng có nhãn chữ ngắn; không dùng riêng màu để báo tốt / xấu (kèm ▲▼).
- Việc không quay lại được (vứt, bán, nộp) nằm trong "⋯" hoặc hàng riêng, có Hoàn tác 5 giây.
- Số báo đỏ chỉ khi có việc làm được ngay.

## 2. Mảnh dùng chung (làm trước)

| Mảnh | Dùng ở | Dựa trên |
|---|---|---|
| Ô hình vật phẩm (hình, khung phẩm, số lượng, dấu mới / tốt hơn) | Đạo Thể, Túi, Cửa hàng, Rèn, Luyện đan, thưởng nhiệm vụ, Tông môn | icon trong atlas + `rarity.ts` |
| Nhân vật xem trước (ngoại hình đang mặc, xoay hướng) | Đạo Thể, Ngoại trang, Xã hội | `look-preview.ts` |
| Thanh chỉ số có biểu tượng | Đạo Thể, so đồ | `equip-panel.ts` |
| Khung bảng hai cột / một cột | mọi bảng | CSS chung |

Mảnh nào cũng là module lá (không import `ui.ts`), có test riêng.

## 3. Từng bảng

| Bảng | Bố cục mới | Chữ còn lại |
|---|---|---|
| **Đạo Thể** | Nhân vật ở giữa; sáu ô (`EQUIP_SLOTS`) chia hai bên có hình; ô chưa mở hiện ổ khoá + cảnh giới mở; chỉ số thành thanh; món trong túi tốt hơn có mũi tên lên | Bấm vào ô mới hiện mô tả |
| **Ngoại trang** | Lưới hình theo từng loại thay danh sách; chọn là mặc thử lên nhân vật xem trước, bấm xác nhận mới đổi | Tên và cách kiếm khi chọn |
| **Nhiệm vụ** | Thẻ: chân dung NPC (`npc-portrait.ts`), hình quái / vật cần kiếm kèm thanh tiến độ, hình đồ thưởng, bản đồ nhỏ chỉ chỗ, nút Dẫn đường | Lời thoại gập lại |
| **Menu** | Ô hình lớn, có số báo việc mới | Một nhãn mỗi ô |
| **Cửa hàng / Rèn / Luyện đan** | Lưới ô hình; chọn một món thì cột bên hiện hình lớn, nguyên liệu bằng hình kèm có / cần, nút hành động | Tên, giá |
| **Tông môn** | Cờ hiệu + cấp + thanh cống hiến ở đầu; thành viên là hàng có chân dung; kho và cửa hàng tông dùng ô hình | Nhật ký gập lại |
| **Xã hội** | Hàng có chân dung nhỏ, chấm trực tuyến, ba nút biểu tượng (nhắn, mời đội, thêm) | Tên, cảnh giới |

Điều cần kiểm khi làm: mũi tên và nút mặc dùng chung MỘT hàm so, đúng định nghĩa "tốt hơn hẳn" ở 151.5 (đủ cảnh giới, không chỉ số nào giảm, ít nhất một chỉ số tăng); được cái này mất cái kia thì chỉ hiện ▲▼, không tự gợi ý mặc; chân dung NPC còn thiếu thì lùi về hình trên bản đồ, không để ô trống.

## 4. Thứ tự làm (151, mỗi bảng một PR, sau cờ `?menu=moi`)

1. Khung thanh thẻ + Công pháp (#3879).
2. Đạo thể + Túi (#3880).
3. Nhiệm vụ (#3881).
4. Menu (#3882). Xong bốn bảng này thì bật mặc định.
5. Ngoại trang, Cửa hàng, Rèn, Luyện đan, Tông môn, Xã hội, Nhận hết (#3883). Thứ tự A chốt 02/01: Cửa hàng -> Ngoại trang -> Rèn / Luyện đan -> Tông môn -> Xã hội -> Nhận hết; Cửa hàng CHỌN rồi bấm Mua, Ngoại trang giữ đổi ngay.
   - Đã xong: bốn bảng đầu (bật mặc định, bảng cũ đã gỡ); Cửa hàng: "Bán đồ thừa" (tấm xem lại, `panels/ban-do-thua.ts`) và lưới ô + thẻ chi tiết (`panels/shop-forge-modal.ts`, `cua-hang-luoi.css`: `.shop-tile` / `.shop-detail`; chọn ô đổi thẻ, số lượng nhớ theo món, thiếu tiền = ô mờ + chữ "thiếu", điện thoại ngang hai cột; Chrome `check-shop-qty.mjs` ca "[lưới]").
   - Chưa làm: Ngoại trang, Rèn, Luyện đan, Tông môn, Xã hội, Nhận hết; bản đồ nhỏ của Nhiệm vụ (#3881).

Mảnh dùng chung ở mục 2 được tách ra khi bảng đầu tiên cần tới. Ảnh 360x640, 390x844, 844x390, 1280x720 (`visual=1`), E2E của bảng còn xanh, số đo gói tải: tổng JS đang sát trần 616 KB nên mã mới nạp lười (`lazyUiGzipKb`).

## 5. Câu còn chờ người dùng

1. Ngoại trang: mặc thử rồi xác nhận (đề xuất), hay chọn là đổi ngay như nay? Chưa trả lời thì giữ đổi ngay.
2. Menu ô hình lớn dùng cả trên máy tính, hay chỉ điện thoại? Chưa trả lời thì chỉ điện thoại.

## 6. "Dẫn đường" (đã chốt, mục 152)

Chạm "Dẫn đường" (bảng Nhiệm vụ, nhãn Nhiệm vụ ở màn chơi): đóng bảng, hiện mũi tên chỉ hướng. Nhân vật KHÔNG tự đi, không tự tìm đường. Mũi tên không bị nút / bảng che, kèm khoảng cách; đích đánh dấu trên bản đồ nhỏ và bản đồ lớn; đích ở bản đồ khác thì chỉ tới cổng phải qua; tới nơi thì tự tắt.
