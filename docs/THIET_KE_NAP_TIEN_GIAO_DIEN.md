# Nạp tiền: phần GIAO DIỆN (bản nháp)

> QUYẾT ĐỊNH M3 mục 142, issue #3712. Dev B viết, Dev K viết phần dữ liệu / máy chủ / cổng / cờ / đối soát / luật ở `docs/THIET_KE_NAP_TIEN.md` (issue #3711), A review, người dùng duyệt thiết kế, tên tiền và bảng giá trước khi viết mã. **Chưa viết mã. Chưa thu tiền thật.** Chỉ merge sau khi v0.7.6 đã gắn thẻ.
>
> Tệp này tách riêng để hai người không cùng sửa một tệp; K gộp thành mục "Giao diện" hoặc giữ tệp riêng và liên kết hai chiều, tuỳ K. Tài liệu này **không trích điều khoản luật** và không chứa khoá cổng, số tài khoản, giấy tờ doanh nghiệp (repo PUBLIC). Mọi ngưỡng luật (số phút chơi, nội dung nhãn tuổi, cách xác thực) lấy từ phần luật của K, đã đối chiếu văn bản gốc; giao diện chỉ **hiển thị giá trị do máy chủ gửi**.

## 1. Nguyên tắc (cố định từ mục 142)

| # | Nguyên tắc | Hệ quả cho giao diện |
| --- | --- | --- |
| 1 | Giá và gói do máy chủ giữ; client chỉ gửi mã gói, mã món | Client KHÔNG tính giá, không tính "nhận gì"; chỉ vẽ chữ máy chủ gửi. Không có ô nhập số tiền tự do |
| 2 | Người mua thấy rõ nhận gì, giá bao nhiêu đồng | Mỗi món / gói ghi đủ nội dung nhận và số đồng (hoặc số Tiên Ngọc) ở NGAY trên nút mua, không ẩn sau bấm thêm |
| 3 | Không hộp quà ngẫu nhiên | Giao diện KHÔNG có thành phần "mở hộp", "quay", "rút"; gói chỉ là danh sách cố định |
| 4 | Tiền nạp tách Linh thạch, gắn TÀI KHOẢN, còn nguyên khi chết / luân hồi, không đổi ngược, không chuyển | Hai số dư hiển thị riêng, không có nút "đổi", "tặng", "chuyển" |
| 5 | Chưa thu tiền thật: cờ `NAP_TIEN=off\|thu\|that`, mặc định `off` | Ba chế độ hiển thị khác nhau (mục 3); `off` = không có gì trong game |
| 6 | Chỉ mở bảng nạp ở nơi an toàn; quay lại từ app ngân hàng phải thấy đúng trạng thái đơn | Điều kiện mở do máy chủ quyết (mục 4); mọi màn đơn dựa vào trạng thái máy chủ, không dựa vào bộ nhớ của trang |
| 7 | Tiền thử và tiền thật tách bảng dữ liệu; GM (mục 141) không tạo được tiền thật | Chế độ `thu` luôn gắn nhãn "THỬ" ở mọi màn có số tiền |
| 8 | Repo PUBLIC | Không khoá, không số tài khoản, không tên doanh nghiệp thật trong mã, test, ảnh chụp, issue, log |

Bốn nhóm bán (mục 142.1): (a) ngoại trang mới, (b) tiện ích không tăng sức, (c) thẻ tháng / mùa, (d) Linh thạch, đan dược, đồ mạnh. Giới hạn nhóm (d) ở mục 142.2 là ĐỀ XUẤT chờ người dùng; giao diện chỉ cần vẽ được mọi giá trị giới hạn máy chủ gửi (trần mua theo tuần, cảnh giới tối thiểu), nên đổi giới hạn không đổi giao diện.

## 2. Vì sao phải làm kỹ ở màn hình nhỏ

Người chơi chủ yếu ở điện thoại. Nạp tiền ở điện thoại nghĩa là **rời game sang app ngân hàng** (quét QR hoặc mở app), trong lúc game có thể bị hệ điều hành đóng trang, rớt mạng hoặc máy chủ khởi động lại (đã xảy ra 21:01 ngày 01/01/2027). Vì vậy:

- Trạng thái đơn sống ở **máy chủ, theo tài khoản**; client không lưu gì để "nhớ" đơn. Mở lại game là hỏi máy chủ.
- Mọi thao tác có tiền đều có **khoá chống gửi hai lần** (mục 9) và hộp xác nhận nêu hậu quả bằng chữ.
- Màn hình nhỏ đo bằng phép đo hình học (bài học của bảng Kỳ ngộ và bảng GM: hai lần ảnh chụp trông ổn mà phép đo bắt được bảng đè nút điều khiển). Mục 10 ghi tiêu chí.

## 3. Ba chế độ cờ và nhãn

| Cờ | Ai thấy | Giao diện |
| --- | --- | --- |
| `off` (mặc định) | không ai | Không NPC, không nút, không chip, không tải mã (nạp LƯỜI như bảng GM). NPC Tiệm (nếu có) nói câu mặc định "chưa mở" |
| `thu` | mọi người ở bản dev; ở bản thật CHỈ GM nếu người dùng duyệt mục 141.6 | Thanh vàng cố định trên cùng Tiệm: **"CHẠY THỬ: tiền giả, không thu tiền thật"**. Tên tiền luôn kèm "(thử)". Đơn dùng cổng giả; màn đơn có nút "Giả lập: đã chuyển" |
| `that` | mọi người | Không thanh thử. Hiện tên tổ chức nhận tiền và kênh hỗ trợ (chuỗi từ máy chủ, người dùng điền ở `.env.production`, không ở repo) |

Client biết chế độ nhờ tin riêng của máy chủ (như `gmState` của bảng GM): **không tự suy ra**, không có cờ nào trong mã client. Chuyển chế độ lúc đang mở Tiệm: máy chủ gửi lại trạng thái, Tiệm tự đóng nếu về `off`.

## 4. Lối vào và điều kiện mở

Menu HUD đã có 10-11 nút (Động phủ, Linh thú, Cánh cửa...), thêm nút nữa phải xếp lại lưới 12 nút ở mọi cỡ màn. Đề xuất **hai lối**, người dùng chọn:

- **A (đề xuất): NPC "Tiệm" trong trấn**, bấm nói chuyện mở Tiệm. Không tốn nút menu, đúng ý "chỉ mở ở nơi an toàn". Người chơi tự nhiên đi tới.
- **B: một nút "Tiệm" trong menu**, chỉ hiện khi cờ ≠ `off` và đang ở nơi an toàn. Tiện hơn nhưng tốn một ô menu (xếp lại 3 cột x 4 hàng ở điện thoại dọc; ngang thấp 6 cột).

Điều kiện mở do **máy chủ** quyết và gửi kèm lý do bằng chữ ("Không mở được khi đang giao chiến"); client chỉ khoá / ẩn nút theo đó:

- mở được: trong trấn / khu an toàn, không giao chiến gần đây, không ở bí cảnh, tháp, đấu trường, không đang thách đấu, không ở Hoàng Tuyền;
- **xem đơn đang chờ và lịch sử** vẫn được ở mọi nơi an toàn kể cả khi cờ về `off` lúc còn đơn mở (người chơi đã chuyển tiền thì phải thấy kết quả).

Chấm đỏ nhỏ trên nút / NPC khi có đơn vừa chuyển trạng thái (ví dụ "đã cộng") mà người chơi chưa xem.

## 5. Cấu trúc Tiệm

Một hộp `.panel.modal-box.sheet` (cùng khung với Túi đồ) với bốn tab, **một** chuỗi cuộn trong thân (bài học: thân cuộn, đầu và thanh tab đứng yên):

```text
+--------------------------------------------+
| Tiệm                  Tiên Ngọc: 120    [✕] |   <- số dư luôn thấy
| [CHẠY THỬ: tiền giả, không thu tiền thật]  |   <- chỉ chế độ `thu`
| [Cửa hàng] [Nạp] [Thẻ] [Lịch sử]           |
|--------------------------------------------|
|  (thân cuộn)                               |
|--------------------------------------------|
| Điều khoản · Phân loại tuổi: <nhãn>        |
+--------------------------------------------+
```

"Tiên Ngọc" là tên tạm (mục 142.3), người dùng chốt; giao diện lấy tên từ hằng `shared` một chỗ để đổi dễ. Số đồng định dạng kiểu Việt: `50.000 đ`.

### 5.1 Cửa hàng

Bốn nhóm gập (a)-(d); mỗi món một thẻ:

```text
+--------------------------------------------+
| [icon]  Đan Hồi Huyết  x20                 |
|  Nhận: 20 viên Hồi Huyết Đan (đúng như túi)|
|  Giá: 30 Tiên Ngọc                         |
|  Tuần này đã mua 2 / 5     Cần: Trúc Cơ    |
|  Gắn tài khoản, không bán lại              |
|                              [ Mua ]       |
+--------------------------------------------+
```

- Dòng "Nhận" liệt kê **đúng** vật phẩm và số lượng (không "gói bí ẩn"). Gói nhiều món: một dòng mỗi món.
- "Tuần này đã mua a / b" và "Cần: cảnh giới" lấy từ máy chủ. Hết lượt hoặc chưa đủ cảnh giới thì nút xám kèm lý do bằng chữ (không chỉ màu).
- **Ngoại trang (a):** nút "Xem thử" mở phòng thử đã có (`look-pick-view` / cửa hàng phục sức `cosshop-*`), không dựng phòng thử mới. Món đang bán bằng Linh thạch giữ nguyên ở cửa hàng cũ; món bán bằng Tiên Ngọc nằm ở nhóm (a) của Tiệm. Không trộn hai đơn vị giá trong một thẻ.
- **Tiện ích (b):** đổi đạo hiệu, thêm chỗ cất đồ...: thẻ nêu rõ tác dụng và "không tăng sức".
- **Mua:** hộp xác nhận theo mẫu `act-confirm` (nêu hậu quả bằng chữ, nút mặc định "Giữ lại", Esc = giữ lại, chống click ma 450 ms cho cảm ứng): "Mua 20 Hồi Huyết Đan với 30 Tiên Ngọc? Số dư sau khi mua: 90. Không hoàn lại." Túi đầy thì máy chủ từ chối TRƯỚC khi trừ tiền và chữ lỗi nói rõ.
- Nhóm (d) Linh thạch: thẻ ghi rõ "Linh thạch này gắn tài khoản". Nếu K chọn **ví hai ngăn** để trả lời câu hỏi mục 142.2 (Linh thạch mua bằng tiền nạp không thành đường chuyển qua quỹ / kho tông môn), HUD, Túi, Tông môn phải hiện hai số ("Linh thạch" và "Linh thạch khoá") và các nút nộp / rút phải nói rõ ngăn nào được dùng. Đây là **thay đổi lan sang nhiều bảng**, cần quyết sớm (mục 12, câu 3).

### 5.2 Nạp

Ba bước trong cùng tab; luôn có nút "Quay lại".

1. **Chọn gói:** 4-5 thẻ gói cố định, số đồng to, "nhận N Tiên Ngọc" ngay dưới. Không gạch giá, không đếm ngược khuyến mãi, không "tặng thêm" trừ khi nêu thành con số cụ thể trong dòng "nhận".
2. **Xác nhận:** tóm tắt bằng chữ: "Bạn sẽ chuyển **50.000 đ** qua mã QR ngân hàng. Bạn nhận **50 Tiên Ngọc** khi cổng xác nhận đã nhận tiền. Tiên Ngọc gắn tài khoản, không hoàn lại, không đổi ra tiền, không chuyển cho người khác." Ô đồng ý điều khoản (link). Nút "Tạo mã QR" chỉ bật khi đã tích. Một đơn mở tại một thời điểm (đề xuất): đang có đơn mở thì bước này đổi thành "Bạn còn một đơn đang chờ" kèm nút xem đơn / huỷ đơn.
3. **Màn đơn:** xem mục 6.

Máy chủ có thể từ chối tạo đơn (quá nhiều đơn trong giờ, chưa xác thực số điện thoại khi cờ luật bật, cổng lỗi); chữ lỗi hiện ngay dưới nút, không làm mất lựa chọn.

### 5.3 Thẻ tháng / mùa

Một thẻ lớn: tên, "còn N ngày", ngày hết hạn, quyền lợi (chữ máy chủ gửi, KHÔNG tăng sức nếu thuộc nhóm (c) như mục 142.1; nếu có quyền lợi sức mạnh thì nêu rõ). Mua / gia hạn bằng Tiên Ngọc (đề xuất, một đơn vị cho mọi thứ; K quyết): hộp xác nhận nêu "cộng thêm N ngày, hết hạn ngày D". Có quà hằng ngày thì nút "Nhận hôm nay" hiện trạng thái đã nhận / chưa; ngày bỏ lỡ ghi theo luật K.

### 5.4 Lịch sử

Danh sách mới tới cũ, 20 dòng mỗi lần ("Xem thêm"), giờ Việt Nam:

```text
20:12  Nạp 50.000 đ        +50 Tiên Ngọc   [Đã cộng]      #A1B2C3D4
19:40  Mua 20 Hồi Huyết Đan  -30            [Xong]
19:05  Nạp 100.000 đ       chờ              [Cần xử lý tay] #E5F6A7B8
```

Mỗi dòng: thời gian, loại (Nạp / Mua / Thẻ / Hoàn / Cộng bù), nội dung, số biến động, chip trạng thái **có chữ** (không chỉ màu), mã đơn rút gọn (chạm để sao chép, dùng khi gửi hỗ trợ). Chế độ `thu` có lọc riêng, nhãn "(thử)", không lẫn với tiền thật. Chỉ thấy giao dịch của chính mình.

## 6. Màn đơn và trạng thái đơn

Đây là màn quan trọng nhất (người chơi sắp rời game).

### 6.1 Bố cục

```text
Dọc (360x640):                  Ngang (915x412):
+------------------------+      +---------------------------+
| Đơn #A1B2C3D4 [THỬ]    |      | Đơn #A1B2C3D4   [THỬ]     |
|      +----------+      |      | +--------+ Số tiền 50.000 đ |
|      |   QR     |      |      | |  QR    | Nội dung: TG...  |
|      |  >= 220  |      |      | | >=200  | Người nhận: ...  |
|      +----------+      |      | +--------+ Hạn: 12:34       |
| Số tiền: 50.000 đ      |      | Trạng thái: Chờ thanh toán |
| Nội dung CK: TG... [Sao]|     | [Mở app NH][Huỷ đơn]      |
| Người nhận: ...        |      +---------------------------+
| Hạn: còn 12:34         |
| Trạng thái: Chờ thanh toán|
| [Mở app ngân hàng]      |
| [Huỷ đơn]               |
+------------------------+
```

- **QR:** nền trắng, viền trống (quiet zone) >= 4 ô, cạnh >= 200 px, không bị cuộn che một phần; nhận từ máy chủ, client chỉ vẽ.
- Số tiền, **nội dung chuyển khoản** (có nút sao chép), tên người nhận, hạn đơn (đếm ngược theo `conLai` ms máy chủ gửi, không theo đồng hồ máy).
- "Mở ứng dụng ngân hàng" chỉ hiện trên điện thoại và chỉ khi cổng cung cấp liên kết; không có thì bỏ nút, giữ hướng dẫn "Mở app ngân hàng, quét mã".
- "Huỷ đơn" chỉ khi trạng thái là chờ thanh toán; hộp xác nhận nhắc "nếu đã chuyển tiền thì ĐỪNG huỷ, đợi cộng hoặc liên hệ hỗ trợ".
- Chế độ `thu`: nút "Giả lập: đã chuyển" (gửi tin thử cho cổng giả); không bao giờ có ở `that`.

### 6.2 Trạng thái (tên do K chốt; đây là tên giao diện cần)

| Trạng thái | Chữ hiện | Người chơi làm gì |
| --- | --- | --- |
| chờ thanh toán | "Chờ bạn chuyển tiền" + đếm ngược | chuyển tiền, hoặc huỷ |
| đang đối soát | "Đã nhận báo từ ngân hàng, đang kiểm tra" | đợi (không huỷ, không tạo đơn mới) |
| đã cộng | "Đã cộng N Tiên Ngọc" + số dư mới | đóng, vào Cửa hàng |
| hết hạn | "Đơn hết hạn, chưa thấy tiền. Nếu đã chuyển, xem Lịch sử hoặc liên hệ hỗ trợ" | tạo đơn mới |
| cần xử lý tay | "Tiền chuyển chưa khớp đơn (thiếu, thừa, trễ hoặc sai nội dung). Đang chờ người kiểm tra, KHÔNG tự cộng" + kênh hỗ trợ + mã đơn | liên hệ, chờ |
| đã hoàn / cộng bù | "Quản trị đã hoàn / cộng bù N" | xem Lịch sử |
| đã huỷ | "Đơn đã huỷ" | tạo đơn mới |

Chữ cho "cần xử lý tay" phải nói được **không tự cộng tiền** và **ai sẽ xử lý**; không hứa thời gian nếu K chưa chốt.

### 6.3 Rớt mạng, app ngân hàng, trang bị đóng

| Tình huống | Hành vi |
| --- | --- |
| Đang xem đơn, rớt mạng | Dải "Mất kết nối" sẵn có; nối lại (90 giây, mục 33) rồi client tự hỏi trạng thái. Trong lúc mất kết nối màn đơn giữ nguyên chữ cuối và ghi "Đang nối lại, trạng thái có thể chưa mới" |
| Sang app ngân hàng rồi quay lại tab game | Sự kiện hiển thị lại trang (`visibilitychange`) => hỏi trạng thái ngay, không đợi nhịp |
| Hệ điều hành đóng trang khi ở app ngân hàng | Mở lại game, đăng nhập => máy chủ báo đơn chưa xong => chấm đỏ trên lối vào; mở Tiệm thấy ngay màn đơn |
| Máy chủ khởi động lại | Như rớt mạng; đơn nằm trong PostgreSQL nên còn nguyên; đối soát định kỳ của K lo phần cổng |
| Đang chờ, hỏi lại | Nhịp hỏi: 3 giây trong 60 giây đầu, rồi 10 giây; dừng khi đóng màn hoặc đơn xong. Máy chủ đẩy tin ngay khi đơn đổi trạng thái (không chỉ chờ hỏi) |

Quy tắc chung: **không bao giờ** dựa vào tin "đã cộng" từ cổng tới client; chỉ số dư và trạng thái máy chủ gửi mới được vẽ.

## 7. Tuổi, thời gian chơi, xác thực số điện thoại

Phần luật (ngưỡng, nhãn, điều kiện) do K đối chiếu văn bản gốc (mục 142.4); ở đây chỉ là **chỗ đặt và cách hiển thị**. Mỗi thứ một cờ riêng, mặc định tắt, không khoá 18 tài khoản đang có (mục 142.4).

- **Nhãn phân loại tuổi:** một thành phần dùng chung, chuỗi và biểu tượng lấy từ MỘT hằng `shared` (sửa một chỗ khi văn bản gốc đổi). Đặt ở: màn đăng nhập (góc dưới), chân Tiệm, màn "Giới thiệu". Không che HUD trong game.
- **Cảnh báo chơi quá lâu:** hộp nhắc không chặn (toast lớn + nút "Đã biết"), do tin máy chủ kích hoạt theo mốc máy chủ đếm; client KHÔNG tự đếm để quyết định. Đã bấm "Đã biết" thì máy chủ ghi, không lặp theo khung hình.
- **Người dưới 18 tuổi (giới hạn thời gian mỗi ngày):** chip "Còn N phút hôm nay" nằm trong màn Cài đặt (không thêm vào HUD vốn chật) và toast khi còn 10 / 5 / 1 phút; hết giờ thì màn khoá "Hết giờ chơi hôm nay, quay lại sau 00:00" (máy chủ ngắt, client chỉ vẽ). Màn khoá không có nút bỏ qua.
- **Xác thực số điện thoại:** màn riêng, hai bước (nhập số, nhập mã). Số che dạng `•••• 1234` sau khi xác thực; **client không lưu số** (không `localStorage`, không log, không gửi vào `?debug`); chỉ gửi qua kết nối đã mã hoá. Lưu tối thiểu là việc của máy chủ (K).
- **Người chơi không được mua bán với nhau:** giao diện không có sàn, không có ô "bán cho đạo hữu"; món mua bằng Tiên Ngọc hiện nhãn "Gắn tài khoản". Các đường chuyển đồ sẵn có (tông môn, đội, vứt đồ) phải chặn món gắn tài khoản bằng chữ rõ ("Món này gắn tài khoản, không nộp / chuyển được"), không bằng cách ẩn lặng lẽ.

## 8. Chữ, trợ năng, hình thức

- Chữ Việt, không chữ Hán; số đồng `1.234.000 đ`; đơn vị sau số; không viết tắt tên tiền.
- Nút >= 40 px cao, ô nhập >= 16 px (iOS không tự phóng to), cỡ chữ thân >= 14 px; tab đủ rộng cho ngón tay (4 tab trên 320 px: nhãn ngắn "Cửa hàng", "Nạp", "Thẻ", "Lịch sử").
- Không dựa vào màu duy nhất: chip trạng thái luôn có chữ; cảnh báo có biểu tượng + chữ. Kiểm bằng `contrast.test` sẵn có cho cặp màu mới.
- `aria-live="polite"` cho dòng trạng thái đơn và kết quả mua; Esc và nút ✕ đóng Tiệm; focus vào tiêu đề khi mở, trả focus về lối vào khi đóng (`a11y.ts`).
- Hình: dùng biểu tượng SVG kiểu menu hiện có (nút Tiệm nếu chọn lối B) và icon vật phẩm có sẵn; hình mới (biểu tượng Tiên Ngọc, khung gói) do I vẽ và người dùng duyệt qua `DUYET_DO_HOA.json` trước khi bật, không dùng hình ngoài (mục 78).

## 9. Chống bấm hai lần, gửi lặp, gửi sai

- Mỗi thao tác có tiền (`tạo đơn`, `mua`) mang một `requestId` do client sinh ngẫu nhiên MỘT lần cho một lần bấm xác nhận. Máy chủ coi cùng `requestId` là một thao tác (bấm hai lần, mạng gửi lặp, nối lại gửi lại đều chỉ trừ / tạo một lần) và trả lại kết quả cũ.
- Nút xác nhận khoá ngay sau bấm tới khi có `napResult`; nối lại giữa chừng thì hỏi lại trạng thái, **không** tự gửi lại.
- Chống click ma 450 ms của hộp xác nhận chung áp dụng cho mọi hộp có tiền.
- Client chỉ gửi mã gói / mã món; mọi số tiền, số lượng, giá trong tin gửi đi đều vô nghĩa với máy chủ. Test: gửi tin có giá giả, máy chủ bỏ qua.
- Không ghi mã đơn, số tiền, số điện thoại vào `console.log`, cũng không vào nhật ký lỗi gửi đi.

## 10. Tiêu chí điện thoại và cách kiểm

Tiệm là hộp chiếm màn (như Túi đồ, Tông môn), nên ĐƯỢC phủ HUD lúc mở; nhưng:

1. **Gọn trong khung** ở 360x640, 320x568, 412x915, 915x412 và một ngang hẹp (844x390): không tràn ngang / dọc, thân cuộn, đầu (số dư, tab) và chân (nút chính) luôn thấy, nút đóng luôn bấm được.
2. **Mọi điều khiển >= 40 px**, bấm trúng được (`elementFromPoint`), không nút nào bị phần tử khác che.
3. **Màn đơn:** QR >= 200 px và thấy hết không cần cuộn ngang; ở điện thoại ngang QR và thông tin đứng cạnh nhau (chiều cao 412 không đủ chồng dọc).
4. **Chip lối vào** (chấm đỏ, nút) không đè nút chiêu / Mục tiêu và không che cột HUD (phép đo `panel-layout-kit`, `controlsFree`).
5. Đo bằng `panel-layout-kit` (mở rộng nếu cần cho hộp chiếm màn) với HUD đông, mọi tab mở lần lượt; đột biến: bỏ quy tắc ngang / dọc, hạ nút xuống 20 px, đổi QR về 120 px => phải ĐỎ.

## 11. Chia lát PR phần client (sau v0.7.6, sau khi K chốt hợp đồng)

Mỗi lát có cờ `NAP_TIEN` gác, nạp lười (`lazyOnDemand` ở `perf-budget.json`: người thường ở `off` không tải mã), test đơn vị, E2E Chrome thật + đo điện thoại + đột biến. **Không lát nào gọi cổng thật.**

| Lát | Nội dung | Phụ thuộc |
| --- | --- | --- |
| C0 | Hợp đồng `shared/` (K): tin `nap`, `napState`, `napResult`; tên trạng thái đơn; hằng tên tiền | K |
| C1 | Tiệm rỗng: chế độ cờ, lối vào (NPC hoặc nút), hộp bốn tab, thanh THỬ, số dư, điều kiện mở, đo điện thoại | C0 |
| C2 | Cửa hàng + mua: thẻ món, trần tuần, xác nhận, lỗi, "Xem thử" ngoại trang, khoá chống gửi hai lần | C1, cổng giả |
| C3 | Nạp: chọn gói, xác nhận, màn đơn (QR giả), trạng thái, hỏi lại theo nhịp và khi hiện lại trang, chấm đỏ lối vào | C1, cổng giả |
| C4 | Thẻ tháng / mùa, Lịch sử, sao chép mã đơn | C2, C3 |
| C5 | Tuổi, thời gian chơi, xác thực số điện thoại (mỗi cờ một PR nhỏ) | phần luật của K |

### E2E bắt buộc cho C3 (cổng giả)

1. Tạo đơn: thấy QR giả, số tiền, nội dung, đếm ngược.
2. Cổng giả báo đã trả => "Đã cộng", số dư tăng **đúng một lần**; cổng báo trùng lần hai => số dư không đổi.
3. **Đóng hẳn trang giữa chừng** (mô phỏng hệ điều hành đóng tab) rồi vào lại: thấy đúng trạng thái đơn, chấm đỏ lối vào.
4. **Ngắt socket** rồi nối lại: màn đơn tự cập nhật đúng.
5. Đơn hết hạn: có nút tạo đơn mới, không còn nút huỷ.
6. Chuyển thiếu / thừa: "cần xử lý tay", KHÔNG cộng.
7. Bấm "Tạo mã QR" hai lần nhanh / bấm "Mua" hai lần nhanh: chỉ một đơn, chỉ trừ một lần.
8. `off`: không có lối vào, không tải chunk mã Tiệm (đếm request, như `e2e:gm-bang`).
9. Tìm trong mã và ảnh chụp: không có khoá, số tài khoản, tên doanh nghiệp thật (test quét repo).

## 12. Câu hỏi cho người dùng, A, K

1. **Lối vào:** A (NPC), B (nút menu) hay cả hai?
2. **Tên tiền và bảng giá, số gói:** người dùng chốt (giao diện chịu được 3-6 gói).
3. **Ví hai ngăn** ("Linh thạch" và "Linh thạch khoá") hay cách khác để Linh thạch mua bằng tiền nạp không thành đường chuyển qua quỹ / kho tông môn (K trả lời ở tài liệu của K): nếu hai ngăn thì HUD, Túi, Tông môn phải sửa theo.
4. **QR trong game** (client vẽ ảnh máy chủ gửi) hay **mở trang của cổng**? Đề xuất QR trong game cho điện thoại ngang thấp để khỏi rời game; mở trang cổng nếu QR trong game gặp vấn đề điều khoản.
5. **Kênh hỗ trợ đơn lỗi** (ở bản thật do người dùng điền; giao diện chỉ hiện chuỗi máy chủ gửi).
6. **Người chơi tự đặt trần chi tiêu mỗi tuần** (ngoài trần của cửa hàng): đề xuất CÓ, mặc định theo mục 142.2; cần K thêm trường.
7. **Lịch sử giữ bao lâu** ở giao diện (đề xuất: toàn bộ, phân trang; dữ liệu do K giữ).
8. **Khi nào yêu cầu xác thực số điện thoại:** trước lần nạp đầu, hay ngay khi cờ bật (ảnh hưởng 18 tài khoản đang có)?
9. **Một đơn mở tại một thời điểm** có chấp nhận được không (đề xuất CÓ, để người dùng không nhầm hai mã QR).
10. Sửa **`docs/THIET_KE_NGOAI_HINH.md` mục 6 và mục 11 câu 2** ("không bán bằng tiền thật") và **mục 98.2**: K làm cùng PR thiết kế, vì tài liệu của K là chỗ quyết định nhóm (a); tệp này giả định ngoại trang mới bán bằng Tiên Ngọc còn món cũ giữ Linh thạch.
