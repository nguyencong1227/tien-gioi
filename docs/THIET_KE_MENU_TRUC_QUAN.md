# Thiết kế: bảng menu trực quan (hình trước, chữ sau)

Nguồn: `~/TT/orchestra/QUYET_DINH_M3.md` mục 150 (người dùng, 02/01/2027). **Mục 150.4: đây CHỈ là thiết kế. Không gộp, không viết mã cho tới khi người dùng duyệt bản phác `menu-truc-quan.webp`.** Bản phác khác tài liệu này ở đâu thì lấy ý người dùng và sửa tài liệu.

Phần chiêu (150.3) làm ngay, không thuộc tài liệu này: #3875 (biểu tượng + khung xem trước), #3876 (nối vào bảng Công pháp).

## 1. Luật chung (150.5)

- Màn dọc một cột; màn ngang hai cột (xem trước bên trái, lưới bên phải).
- Đích chạm >= 44 px. Biểu tượng lạ có nhãn, hoặc nhãn hiện khi giữ. Bàn phím và trình đọc màn hình dùng được như hiện nay; id nút cũ giữ nguyên (phím tắt và E2E dựa vào).
- Không thêm gói hình khi game đã có hình. Không nâng trần `client/perf-budget.json`: mã bảng mới nằm ở chunk nạp lười (`panels/`, `ui-panels`).
- Dữ liệu riêng và luật giữ nguyên: đây chỉ là cách hiển thị, không thêm tin nhắn hay trường state. Mọi số lấy từ `statsFor` / `equipBonus` / mô hình hiện có, client không tự tính.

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

Điều cần kiểm khi làm: chỉ số nào hiện "tốt hơn" phải dùng đúng phép so hiện có (hai món lệch chỉ số khác nhau thì không đánh mũi tên); chân dung NPC còn thiếu thì lùi về hình trên bản đồ, không để ô trống.

## 4. Thứ tự làm (sau khi duyệt)

1. Mảnh dùng chung (mục 2).
2. Đạo Thể, Ngoại trang (dùng chung nhân vật xem trước).
3. Nhiệm vụ, Menu (đụng HUD: làm sau khi bố cục nút 149.3 đã vào `main`).
4. Cửa hàng, Rèn, Luyện đan.
5. Tông môn, Xã hội.

Mỗi bước một PR nhỏ, có ảnh trước / sau ở 360x640, 390x844, 844x390, 1280x720 (`visual=1`), E2E của bảng đó còn xanh, số đo gói tải trong mô tả PR. Trước bước 1 phải đo: tổng JS đang sát trần 616 KB, nên bước nào đưa thêm mã thì phải nằm trong `lazyUiGzipKb` (45 KB, đo lại còn trống bao nhiêu).

## 5. Câu hỏi cho người dùng

1. Ngoại trang: chọn là mặc thử rồi mới xác nhận (đề xuất), hay chọn là đổi ngay như hiện nay?
2. Menu ô hình lớn dùng cả trên máy tính, hay máy tính giữ hàng nút hiện nay?
