# Nạp tiền: phần GIAO DIỆN (bản nháp, đã khớp `THIET_KE_NAP_TIEN.md` của K)

> QUYẾT ĐỊNH M3 mục 142 và 143, issue #3712. Dev B viết. Dev K viết phần dữ liệu / máy chủ / cổng / cờ / đối soát / luật ở `docs/THIET_KE_NAP_TIEN.md` (#3711, PR #3722); hai tệp liên kết nhau, không gộp. Bảng giá và trần mua là của Dev D (`docs/NAP_TIEN_CAN_BANG.md`). A review; người dùng duyệt thiết kế, tên tiền và bảng giá trước khi viết mã. **Chưa viết mã. Chưa thu tiền thật.** Chỉ merge sau khi v0.7.6 đã gắn thẻ.
>
> Tài liệu này **không trích điều khoản luật** và không chứa khoá cổng, số tài khoản, giấy tờ doanh nghiệp (repo PUBLIC). Mọi ngưỡng luật (số phút, nhãn tuổi, câu cảnh báo, cách xác thực) lấy từ mục 10 của K; giao diện chỉ **hiển thị giá trị do máy chủ gửi** (hằng số và câu chữ nằm MỘT chỗ ở `shared/`).
>
> Bản này thay bản nháp trước sau khi K trả lời (thư 22:27): hợp đồng tin ở mục 3.1 của K, **kho khoá riêng** cho đồ mua bằng tiền nạp (mục 4 của K: không vào túi, Tông môn không phải sửa), HUD và Túi hiện hai số, một đơn mở tại một thời điểm, trần chi tiêu tuần tự đặt.

## 1. Nguyên tắc (cố định từ mục 142 và 143)

| # | Nguyên tắc | Hệ quả cho giao diện |
| --- | --- | --- |
| 1 | Giá và gói do máy chủ giữ; client chỉ gửi mã (`ma`) và `requestId` | Client KHÔNG tính giá, không tính "nhận gì"; chỉ vẽ chữ máy chủ gửi. Không có ô nhập số tiền tự do |
| 2 | Người mua thấy rõ nhận gì, giá bao nhiêu đồng | Mỗi món / gói ghi đủ nội dung nhận và số đồng (hoặc số Tiên Ngọc) NGAY trên nút mua, không ẩn sau bấm thêm |
| 3 | Không hộp quà ngẫu nhiên | Giao diện KHÔNG có "mở hộp", "quay", "rút"; gói chỉ là danh sách cố định |
| 4 | Tiên Ngọc tách Linh thạch, gắn TÀI KHOẢN, còn nguyên khi chết / luân hồi, không đổi ngược, không chuyển | Số dư hiện riêng; không có nút "đổi", "tặng", "chuyển" |
| 5 | **Đồ mua bằng tiền nạp nằm trong KHO KHOÁ, không vào túi** (mục 4 của K) | Cần một chỗ xem / dùng / mặc đồ khoá (mục 5.3); nhãn khoá ở mọi nơi đồ ấy xuất hiện |
| 6 | Cờ `NAP_TIEN=off\|thu\|that`, mặc định `off`; `off` thì client không tải mã | Ba chế độ hiển thị (mục 3); nạp LƯỜI như bảng GM |
| 7 | Chỉ mở bảng nạp ở nơi an toàn; quay lại từ app ngân hàng phải thấy đúng trạng thái đơn | Điều kiện mở do máy chủ quyết (mục 4); mọi màn đơn dựa vào `napState` của máy chủ |
| 8 | Tiền thử và tiền thật tách schema; GM không tạo được tiền thật | Chế độ `thu` luôn gắn "(thử)" ở mọi số tiền |
| 9 | Repo PUBLIC | Không khoá, số tài khoản, tên doanh nghiệp thật trong mã, test, ảnh chụp, issue, log |

Bốn nhóm bán: (a) ngoại trang mới, (b) tiện ích không tăng sức, (c) thẻ tháng / mùa, (d) Linh thạch, đan dược, đồ mạnh. Giới hạn nhóm (d) (mục 143: trần tuần, không vượt cảnh giới, không kiếp / tuổi thọ / cảnh giới) do máy chủ giữ; giao diện chỉ vẽ giá trị máy chủ gửi, nên đổi giới hạn không đổi giao diện.

## 2. Vì sao phải làm kỹ ở màn hình nhỏ

Người chơi chủ yếu ở điện thoại. Nạp tiền ở điện thoại nghĩa là **rời game sang app ngân hàng** (quét QR hoặc mở app), trong lúc game có thể bị hệ điều hành đóng trang, rớt mạng hoặc máy chủ khởi động lại (đã xảy ra 21:01 ngày 01/01/2027). Vì vậy:

- Trạng thái đơn sống ở **máy chủ, theo tài khoản**; client không lưu gì để "nhớ" đơn. Mở lại game là nhận `napState`.
- Mọi thao tác có tiền mang `requestId` (mục 9) và hộp xác nhận nêu hậu quả bằng chữ.
- Màn hình nhỏ đo bằng phép đo hình học (bài học của bảng Kỳ ngộ và bảng GM: ảnh chụp trông ổn mà phép đo bắt được bảng đè nút điều khiển). Mục 10 ghi tiêu chí.

## 3. Hợp đồng tin (theo mục 3.1 của K) và ba chế độ cờ

| Hướng | Tin | Nội dung giao diện dùng |
| --- | --- | --- |
| client -> máy chủ | `nap` `{ op, ma?, requestId? }` | `op`: `xem` (xin `napState`), `taoDon` (`ma` = mã gói), `huyDon`, `mua` (`ma` = mã món), `dung` (đan trong kho khoá), `mac` (đồ trong kho khoá, mặc / tháo), `nhanThe` (quà ngày), `tranTuan` (đặt trần chi tiêu tuần). Client không gửi số tiền hay giá |
| máy chủ -> client | `napState` | chế độ, số dư (`tien`, `linh_thach_khoa`), đơn đang mở (kèm `conLai` ms), thẻ, đã mua tuần này, bảng gói / món kèm nội dung nhận, kho khoá, trần tuần. **Đẩy ngay khi đơn đổi trạng thái** và lúc vào phòng. Mỗi món kèm **`noiNhan`** (`kho_khoa` \| `linh_thach_khoa` \| `ngoai_trang` \| `the`); khi chưa mở được Tiệm thì kèm **`lyDoDong`** (chữ: ngoài nơi an toàn, đang giao chiến...) |
| máy chủ -> client | `napResult` `{ requestId, ok, loi? }` | kết quả MỘT thao tác; `loi` là chữ hiển thị (không lộ chi tiết nội bộ) |
| client <-> máy chủ | tin **cửa hàng NPC hiện có** (KHÔNG đi qua `nap`) | thêm trường không bắt buộc: client gửi **`chiThuong`** (chỉ trả bằng Linh thạch thường); kết quả kèm **`tru: { khoa, thuong }`** (đã trừ mỗi ví bao nhiêu) và **`vaoKho`** (món vào kho khoá hay túi) |

Chế độ:

| Cờ | Ai thấy | Giao diện |
| --- | --- | --- |
| `off` (mặc định) | không ai | Không NPC, không nút, không chip, **không tải mã**. Đồ khoá đã mua vẫn còn trong DB nhưng không có chỗ nào để xem (người dùng cần biết khi tắt) |
| `thu` | mọi người ở bản dev; ở bản thật CHỈ GM nếu người dùng duyệt mục 141.6 | Thanh vàng cố định trên cùng Tiệm: **"CHẠY THỬ: tiền giả, không thu tiền thật"**. Tên tiền luôn kèm "(thử)". Màn đơn có nút "Giả lập: đã chuyển" |
| `that` | mọi người | Không thanh thử. Hiện tên tổ chức nhận tiền và kênh hỗ trợ (chuỗi từ máy chủ; người dùng điền ở `.env.production`, không ở repo) |

Client biết chế độ nhờ `napState`, **không tự suy ra**, không có cờ nào trong mã client. Chuyển chế độ lúc đang mở Tiệm: máy chủ gửi lại trạng thái; về `off` thì Tiệm tự đóng.

## 4. Lối vào và điều kiện mở

Menu HUD đã có 10-11 nút; thêm nút nữa phải xếp lại lưới 12 nút ở mọi cỡ màn. Đề xuất **hai lối**, người dùng chọn (K hỏi cùng câu ở mục 13, câu 4):

- **A (đề xuất): NPC "Tiệm" trong trấn**, bấm nói chuyện mở Tiệm. Không tốn nút menu, đúng ý "chỉ mở ở nơi an toàn".
- **B: một nút "Tiệm" trong menu**, chỉ hiện khi cờ ≠ `off` và đang ở nơi an toàn (xếp lại 3 cột x 4 hàng ở điện thoại dọc).

Điều kiện mở do **máy chủ** quyết (mục 3 của K: trong trấn, không giao chiến gần đây, không bí cảnh / tháp / đấu trường / thách đấu / Hoàng Tuyền) và gửi kèm lý do bằng chữ; client chỉ khoá / ẩn nút theo đó. **Xem đơn đang chờ, Lịch sử và Kho khoá** vẫn được ở mọi nơi an toàn kể cả khi vừa ra khỏi trấn (người đã chuyển tiền phải thấy kết quả). Chấm đỏ nhỏ trên lối vào khi có đơn vừa đổi trạng thái mà người chơi chưa xem.

## 5. Cấu trúc Tiệm

Một hộp `.panel.modal-box.sheet` (cùng khung Túi đồ) với **bốn tab**, một chuỗi cuộn trong thân (đầu và thanh tab đứng yên):

```text
+----------------------------------------------+
| Tiệm            Tiên Ngọc: 120   Khoá: 900 [✕] |  <- hai số dư luôn thấy
| [CHẠY THỬ: tiền giả, không thu tiền thật]    |  <- chỉ chế độ `thu`
| [Cửa hàng] [Nạp] [Kho] [Lịch sử]             |
|----------------------------------------------|
|  (thân cuộn)                                  |
|----------------------------------------------|
| Điều khoản · Khiếu nại · Tuổi: <nhãn>         |
+----------------------------------------------+
```

"Tiên Ngọc" là tên tạm (người dùng chốt); lấy từ hằng `shared` một chỗ. Số đồng định dạng kiểu Việt: `50.000 đ`. Thẻ tháng / mùa **mua ở Cửa hàng** (nhóm c) và **xem / nhận quà ngày ở Kho**, để giữ bốn tab (năm tab không vừa 320 px).

### 5.1 Cửa hàng (chi Tiên Ngọc)

Bốn nhóm gập (a)-(d). Mỗi món một thẻ:

```text
+--------------------------------------------+
| [icon]  Đan Hồi Huyết  x20                 |
|  Nhận: 20 viên Hồi Huyết Đan -> vào KHO KHOÁ|
|  Giá: 30 Tiên Ngọc                         |
|  Tuần này đã mua 2 / 5     Cần: Trúc Cơ    |
|                              [ Mua ]       |
+--------------------------------------------+
```

- Dòng "Nhận" liệt kê **đúng** vật phẩm và số lượng và **nơi nhận** (lấy từ `noiNhan` của máy chủ: Kho khoá / Linh thạch khoá / bộ sưu tập ngoại trang / Thẻ; client không tự suy). Gói nhiều món: một dòng mỗi món.
- "Tuần này đã mua a / b" và "Cần: cảnh giới" lấy từ máy chủ. Hết lượt hoặc chưa đủ cảnh giới thì nút xám kèm lý do bằng chữ (không chỉ màu). Cảnh giới kiểm cả lúc MUA lẫn lúc DÙNG / MẶC (mục 1 của K): đồ khoá còn trong kho sau luân hồi nhưng chưa dùng được thì thẻ trong Kho nói rõ "cần <cảnh giới>".
- **Ngoại trang (a):** nút "Xem thử" mở phòng thử đã có (`look-pick-view` / `cosshop-*`), không dựng phòng thử mới. Món bán bằng Linh thạch giữ ở cửa hàng phục sức cũ; món bán bằng Tiên Ngọc ở nhóm (a) của Tiệm. Không trộn hai đơn vị giá trong một thẻ.
- **Tiện ích (b):** đổi đạo hiệu, thêm chỗ cất đồ...: thẻ nêu tác dụng và "không tăng sức". Ghi vào bộ sưu tập (`so_huu`).
- **Thẻ (c):** xem mục 5.3.
- **(d) Linh thạch / đan / đồ:** Linh thạch mua được là **Linh thạch khoá** (chỉ tiêu ở cửa hàng NPC và cửa hàng ngoại trang, mục 6). Đồ và đan vào **Kho khoá**.
- **Mua:** hộp xác nhận theo mẫu `act-confirm` (nêu hậu quả bằng chữ, nút mặc định "Giữ lại", Esc = giữ lại, chống click ma 450 ms cho cảm ứng): "Mua 20 Hồi Huyết Đan với 30 Tiên Ngọc? Đồ vào KHO KHOÁ (gắn tài khoản, không vào túi, không bán lại). Số dư sau khi mua: 90." Không còn lỗi "túi đầy" (đồ không vào túi).

### 5.2 Nạp

Ba bước trong cùng tab; luôn có "Quay lại".

1. **Chọn gói:** 4-5 thẻ gói cố định, số đồng to, "nhận N Tiên Ngọc" ngay dưới. Không gạch giá, không đếm ngược khuyến mãi, không "tặng thêm" trừ khi nêu thành con số cụ thể ở dòng "nhận".
2. **Xác nhận:** "Bạn sẽ chuyển **50.000 đ** qua mã QR ngân hàng. Bạn nhận **50 Tiên Ngọc** khi cổng xác nhận đã nhận tiền. Tiên Ngọc gắn tài khoản, không đổi ngược ra tiền, không chuyển cho người khác. Đơn lỗi được xử lý theo mục Khiếu nại." Ô đồng ý điều khoản (liên kết `terms.html`, trang K sửa ở mục 9 của K); nút "Tạo mã QR" chỉ bật khi đã tích. **Một đơn mở tại một thời điểm** (K chốt): đang có đơn mở thì bước này đổi thành "Bạn còn một đơn đang chờ" + nút xem / huỷ đơn.
3. **Màn đơn:** mục 6.

Máy chủ từ chối tạo đơn khi: đã có đơn mở, **quá 5 đơn trong giờ** (chữ: "Bạn đã tạo 5 đơn trong giờ này, thử lại sau <giờ>"), chưa xác thực số điện thoại khi cờ luật bật, cổng lỗi. Chữ lỗi hiện ngay dưới nút, không làm mất lựa chọn.

### 5.3 Kho (khoá theo tài khoản)

Nơi duy nhất thấy và dùng đồ mua bằng tiền nạp (mục 4 của K). Các nhóm:

- **Số dư:** Tiên Ngọc, Linh thạch khoá.
- **Đan:** thẻ có số lượng, nút **Dùng** (tác dụng và hồi chiêu y như đan thường; cùng thanh hồi chiêu đã có). Đan dùng là mất.
- **Đồ mạnh:** thẻ có cảnh giới yêu cầu, nút **Mặc** / **Tháo**. Mặc từ kho vào ô trang bị dưới dạng tham chiếu; **tháo thì về Kho, không về túi** (nút ghi rõ "Tháo về Kho"). Chết hay luân hồi thì tự tháo về Kho (K 4.3): lần vào game sau, Kho hiện dải "Đã tháo N món về Kho vì luân hồi" (chỉ một lần).
- **Ngoại trang và tiện ích đã sở hữu:** liên kết sang tủ đồ phục sức / cài đặt hiện có, không dựng bản sao.
- **Thẻ:** thẻ tháng / mùa, "còn N ngày", ngày hết hạn, quyền lợi (chữ máy chủ gửi), nút **Nhận hôm nay** (`nhanThe`, một lần mỗi ngày): trạng thái đã nhận / chưa, ngày đã bỏ lỡ ghi theo luật K.

Ở bảng **Nhân vật > trang bị**, danh sách chọn đồ cho một ô có **hai nguồn**: Túi và Kho khoá (nhãn ổ khoá). Đồ từ Kho khoá luôn hiện ổ khoá nhỏ ở ô trang bị và trong chú giải.

### 5.4 Lịch sử và trần chi tiêu

- **Lịch sử** (luật đòi người chơi tra cứu được chi tiết thanh toán, mục 10.5 của K; giữ toàn bộ, phân trang 20 dòng mỗi lần "Xem thêm"; giờ Việt Nam):

```text
20:12  Nạp 50.000 đ        +50 Tiên Ngọc   [Đã cộng]        #A1B2C3D4
19:40  Mua 20 Hồi Huyết Đan  -30            [Xong]
19:05  Nạp 100.000 đ       chờ               [Cần xử lý tay] #E5F6A7B8
```

Mỗi dòng: thời gian, loại (Nạp / Mua / Thẻ / Hoàn / Cộng bù), nội dung, số biến động, chip trạng thái **có chữ**, mã đơn rút gọn (chạm để sao chép, dùng khi gửi khiếu nại). Chế độ `thu` có lọc riêng, nhãn "(thử)". Chỉ thấy giao dịch của chính mình.

- **Trần chi tiêu tuần** (`tranTuan`): hàng ở đầu Lịch sử "Tuần này đã chi 120.000 / 300.000 đ" và nút "Đổi trần". **Hạ thì áp ngay, nâng thì áp từ tuần sau** (tuần bắt đầu 00:00 thứ Hai giờ Việt Nam; K 3.1): khi nâng, hộp xác nhận nói rõ "Trần mới áp dụng từ thứ Hai <ngày>"; trong lúc chờ hiện "Trần hiện tại 300.000 đ, từ <ngày>: 500.000 đ". Không thể nâng vượt trần cứng của cửa hàng.

## 6. Hai ví: hiển thị, cửa hàng NPC, chỗ không dùng được

K chốt (mục 4.2 và thư 22:48): **Linh thạch khoá chỉ tiêu ở cửa hàng NPC (đan, đồ, sách) và ngoại trang / thẩm mỹ viện**; mọi chỗ khác không dùng được. **Thứ tự trừ mặc định: ví KHOÁ trước, thiếu mới lấy thêm ví thường; cả lần mua tính là khoá** (món vào Kho khoá). Người chơi có thể bật công tắc **"Chỉ trả bằng Linh thạch thường"** (mặc định TẮT): bật thì không đụng ví khoá và món vào túi như người không nạp.

- **HUD:** chip Linh thạch hiện số thường; khi Linh thạch khoá > 0 (và cờ ≠ `off`) thêm chip thứ hai "🔒 900" (số lớn rút gọn "1,2 tr" khi hẹp). Không thêm gì khi bằng 0: người chưa bao giờ nạp không thấy. Đo ở 320 px: cột HUD trái chỉ rộng ~179 px, hai chip phải vừa (tiêu chí mục 10).
- **Túi:** dòng ví ghi hai số ("Linh thạch 500 · Khoá 900"). **Tông môn KHÔNG sửa** (K 5): không ví khoá nào xuất hiện ở đó.
- **Cửa hàng NPC** (tin cửa hàng hiện có, không qua `nap`): thẻ hàng giữ giá Linh thạch như cũ. Khi người chơi có Linh thạch khoá (> 0), hộp xác nhận mua bổ sung:
  - **công tắc "Chỉ trả bằng Linh thạch thường"**, mặc định TẮT; chỉ bật được khi ví thường ĐỦ giá (đủ thì mới có nghĩa), gửi kèm `chiThuong` khi bật;
  - **dòng xem trước** theo thứ tự K chốt (khoá trước): tắt => "Trả: 900 Linh thạch khoá + 100 Linh thạch. **Món vào KHO KHOÁ** (gắn tài khoản, không vào túi, không bán lại)"; bật => "Trả: 1.000 Linh thạch. Món vào túi".
  Phần xem trước client chỉ TÍNH ĐỂ HIỂN THỊ từ hai số dư; máy chủ quyết, và sau khi mua dòng kết quả vẽ đúng `tru: { khoa, thuong }` và `vaoKho` máy chủ gửi (lệch với xem trước thì kết quả máy chủ thắng, kèm toast). Người chơi không có Linh thạch khoá không thấy công tắc và dòng tách ví.
- **Chỗ không dùng được** (phí đổi đồ NPC, động phủ, lập tông môn, quỹ và kho tông môn...): giữ ví thường; khi thiếu tiền mà người chơi có Linh thạch khoá thì chữ thiếu tiền thêm "Linh thạch khoá không dùng được ở đây" (không im lặng).

## 7. Màn đơn và trạng thái đơn

Màn quan trọng nhất (người chơi sắp rời game).

### 7.1 Bố cục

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

- **QR:** nền trắng, viền trống >= 4 ô, cạnh >= 200 px, không bị cuộn che một phần; nhận từ máy chủ, client chỉ vẽ.
- Số tiền, **nội dung chuyển khoản** (có nút sao chép), tên người nhận, hạn đơn: đếm ngược theo `conLai` ms máy chủ gửi (đơn hết hạn sau **15 phút**), không theo đồng hồ máy.
- "Mở ứng dụng ngân hàng" chỉ trên điện thoại và chỉ khi cổng cung cấp liên kết; không có thì bỏ nút, giữ hướng dẫn "Mở app ngân hàng, quét mã".
- "Huỷ đơn" (`huyDon`) chỉ khi chờ thanh toán; hộp xác nhận nhắc "nếu đã chuyển tiền thì ĐỪNG huỷ, đợi cộng hoặc liên hệ hỗ trợ" (K: đơn huỷ rồi mới tới tiền vào `xu_ly_tay`, vẫn xử lý được nhưng chậm hơn).
- Chế độ `thu`: nút "Giả lập: đã chuyển" (cổng giả); không bao giờ có ở `that`.

### 7.2 Trạng thái (mã theo K, mục 3.1)

| Mã | Chữ giao diện | Người chơi làm gì |
| --- | --- | --- |
| `cho_thanh_toan` | "Chờ bạn chuyển tiền" + đếm ngược | chuyển tiền, hoặc huỷ |
| `dang_doi_soat` | "Đã nhận báo từ ngân hàng, đang kiểm tra" | đợi (không huỷ, không tạo đơn mới) |
| `da_cong` | "Đã cộng N Tiên Ngọc" + số dư mới | đóng, vào Cửa hàng |
| `het_han` | "Đơn hết hạn, chưa thấy tiền. Nếu đã chuyển, xem Lịch sử hoặc liên hệ hỗ trợ" | tạo đơn mới (tiền đến trễ thì đơn chuyển sang `xu_ly_tay`) |
| `da_huy` | "Đơn đã huỷ" | tạo đơn mới (nếu đã chuyển rồi mới huỷ: chuyển `xu_ly_tay`) |
| `xu_ly_tay` | "Tiền chuyển chưa khớp đơn (thiếu, thừa, trễ hoặc sai nội dung). Đang chờ người kiểm tra, KHÔNG tự cộng" + kênh hỗ trợ + mã đơn | liên hệ, chờ |
| `da_hoan` | "Quản trị đã hoàn / cộng bù N" | xem Lịch sử |

Chuỗi đi tiếp hợp lệ theo bảng của K; giao diện **không suy trạng thái**, chỉ vẽ mã máy chủ gửi (mã lạ thì hiện "Đang cập nhật" và hỏi lại `xem`). Chữ "cần xử lý tay" phải nói được **không tự cộng tiền** và **ai sẽ xử lý**; không hứa thời gian nếu K chưa chốt.

### 7.3 Rớt mạng, app ngân hàng, trang bị đóng

| Tình huống | Hành vi |
| --- | --- |
| Đang xem đơn, rớt mạng | Dải "Mất kết nối" sẵn có; nối lại (90 giây) rồi client gửi `nap {op:"xem"}` và nhận `napState`. Lúc mất kết nối màn đơn giữ chữ cuối kèm "Đang nối lại, trạng thái có thể chưa mới" |
| Sang app ngân hàng rồi quay lại tab game | `visibilitychange` => gửi `xem` ngay, không đợi nhịp |
| Hệ điều hành đóng trang khi ở app ngân hàng | Mở lại game, đăng nhập => `napState` có đơn chưa xong => chấm đỏ lối vào; mở Tiệm thấy ngay màn đơn |
| Máy chủ khởi động lại | Như rớt mạng; đơn nằm trong PostgreSQL; đối soát mỗi 60 giây và lúc khởi động (mục 7 của K) lo phần cổng |
| Đang chờ | Máy chủ ĐẨY `napState` khi đơn đổi trạng thái (K xác nhận) nên không cần hỏi dồn; chỉ thêm một lần `xem` mỗi 30 giây khi màn đơn mở và trang đang hiện (phòng tin đẩy rớt) |

Quy tắc chung: **không bao giờ** dựa vào tin "đã cộng" từ cổng tới client; chỉ `napState` của máy chủ được vẽ.

## 8. Tuổi, thời gian chơi, xác thực số điện thoại (theo mục 10 của K)

Mỗi thứ một cờ riêng, mặc định tắt: `XAC_THUC_SDT`, `GIOI_HAN_GIO_U18`, `NHAN_TUOI`. Không khoá 18 tài khoản đang có (chỉ NHẮC). Giá trị luật do máy chủ gửi; giao diện chỉ chỗ đặt và cách hiển thị.

- **Nhãn tuổi (`NHAN_TUOI`)** phải hiện **LIÊN TỤC trên màn hình người chơi** (K 10.3), không chỉ ở màn đăng nhập. Đề xuất: một thẻ nhỏ "12+" (giá trị từ `shared/`) gắn vào **chân bản đồ nhỏ** (cạnh tên vùng và phím M, đã nằm trong cột HUD phải nên KHÔNG thêm diện tích), cộng ở màn đăng nhập (góc dưới), chân Tiệm và màn "Giới thiệu". Không che HUD, không chiếm chỗ nút điều khiển; đo ở cả sáu cỡ màn (mục 10).
- **Câu cảnh báo 30 phút một lần** ("Chơi quá 180 phút một ngày sẽ ảnh hưởng xấu đến sức khỏe", câu chữ từ `shared/`): toast lớn không chặn thao tác, tự tắt sau vài giây, máy chủ kích hoạt theo mốc máy chủ đếm (client KHÔNG tự đếm). Đồng thời ghi ở màn Cài đặt.
- **Người dưới 18 tuổi, 60 phút mỗi ngày với một trò (`GIOI_HAN_GIO_U18`):** dòng "Còn N phút hôm nay" trong Cài đặt (không thêm vào HUD vốn chật) và toast khi còn 10 / 5 / 1 phút; hết giờ thì màn khoá "Hết giờ chơi hôm nay, quay lại sau 00:00" (máy chủ ngắt; client chỉ vẽ, không nút bỏ qua).
- **Xác thực số điện thoại (`XAC_THUC_SDT`):** luồng đăng ký cần **họ tên, ngày sinh, số điện thoại di động Việt Nam**; dưới 16 tuổi thì cha mẹ / người giám hộ đăng ký bằng thông tin của họ (K 10.1). Màn riêng: (1) ngày sinh trước, nếu dưới 16 thì hiện hướng dẫn người giám hộ; (2) họ tên, số điện thoại; (3) nhập mã xác thực. Số che dạng `•••• 1234` sau khi xác thực; **client không lưu số** (không `localStorage`, không log, không `?debug`); chỉ gửi qua kết nối đã mã hoá. Tài khoản cũ: banner nhắc dịu, đóng được trong phiên, hiện lại phiên sau; KHÔNG khoá (khoá hay không là người dùng quyết, K 10.1).
- **Quyền riêng tư:** trường "cho phép dùng thông tin để quảng bá / chia sẻ" tách riêng, mặc định KHÔNG (theo mục 10.1 của K).
- **Thông tin nhà phát hành và khiếu nại:** chân Tiệm có liên kết "Quy tắc, thông tin nhà phát hành, khiếu nại" tới trang tĩnh K sửa (`terms.html`, mục 9 của K); chuỗi từ máy chủ ở `that`.
- **Người chơi không được mua bán với nhau:** giao diện không có sàn, không ô "bán cho đạo hữu". Món khoá nằm trong Kho nên không có nút nộp / vứt / đổi nào nhìn thấy chúng.

## 9. Chữ, trợ năng, chống gửi lặp

- Chữ Việt, không chữ Hán; số đồng `1.234.000 đ`; không viết tắt tên tiền.
- Nút >= 40 px cao, ô nhập >= 16 px (iOS không phóng to), thân >= 14 px; 4 tab đủ rộng (nhãn ngắn "Cửa hàng", "Nạp", "Kho", "Lịch sử").
- Không dựa vào màu duy nhất: chip trạng thái có chữ; cảnh báo có biểu tượng + chữ; ổ khoá luôn kèm chữ "khoá" trong chú giải. Kiểm bằng `contrast.test` cho cặp màu mới.
- **Vùng giữ phím:** hộp Tiệm gắn `data-giu-phim` (cơ chế của bảng GM, `a11y.isTypingElement`): ô chọn, ô nhập (số điện thoại, mã xác thực, trần tuần) và nút trong Tiệm nhận phím cho riêng mình, không kích phím tắt hay di chuyển của game (ô chọn KHÔNG được tính là "đang gõ" nếu thiếu thuộc tính này; bảng GM từng mở Túi đồ khi gõ `B`). Test e2e: gõ `B` khi tiêu điểm ở ô chọn / ô nhập trong Tiệm không mở túi.
- `aria-live="polite"` cho dòng trạng thái đơn và kết quả; Esc và ✕ đóng Tiệm; focus vào tiêu đề khi mở, trả focus về lối vào khi đóng (`a11y.ts`).
- Hình: biểu tượng SVG kiểu menu hiện có và icon vật phẩm có sẵn; hình mới (Tiên Ngọc, ổ khoá, khung gói) do I vẽ và người dùng duyệt qua `DUYET_DO_HOA.json` trước khi bật (mục 78).
- **`requestId`:** client sinh ngẫu nhiên MỘT lần cho MỘT lần bấm xác nhận; cùng `requestId` máy chủ trả kết quả cũ, không trừ lần hai (K 3.1). Bấm hai lần nhanh, mạng gửi lặp, nối lại gửi lại đều chỉ một lần. Nút khoá ngay sau bấm tới khi có `napResult`; nối lại giữa chừng thì gửi `xem`, **không** tự gửi lại thao tác. Chống click ma 450 ms áp cho mọi hộp có tiền.
- Client chỉ gửi mã; mọi số tiền / giá trong tin gửi đi đều vô nghĩa với máy chủ (test: gửi giá giả, máy chủ bỏ qua).
- Không ghi mã đơn, số tiền, số điện thoại vào `console.log` hay nhật ký lỗi.

## 10. Tiêu chí điện thoại và cách kiểm

Tiệm là hộp chiếm màn (như Túi đồ), nên ĐƯỢC phủ HUD lúc mở; nhưng:

1. **Gọn trong khung** ở 360x640, 320x568, 412x915, 915x412 và một ngang hẹp (844x390): không tràn, thân cuộn, đầu (hai số dư, tab) và chân (nút chính) luôn thấy, nút đóng luôn bấm được.
2. **Mọi điều khiển >= 40 px**, bấm trúng được (`elementFromPoint`), không nút nào bị che.
3. **Màn đơn:** QR >= 200 px thấy hết không cần cuộn ngang; điện thoại ngang: QR và thông tin đứng cạnh nhau.
4. **HUD hai chip Linh thạch** và **thẻ nhãn tuổi ở chân bản đồ nhỏ** không tràn cột HUD, không đè nút chiêu / Mục tiêu / menu, ở cả sáu cỡ màn, kể cả lúc Linh thạch khoá lớn ("1,2 tr"). Chip lối vào (chấm đỏ, nút) không đè nút điều khiển.
5. **Hộp mua ở cửa hàng NPC có dòng tách ví:** không làm cao hộp vượt khung ở 320x568.
6. Đo bằng `panel-layout-kit` (mở rộng cho hộp chiếm màn) với HUD đông, mọi tab lần lượt; đột biến: bỏ quy tắc ngang / dọc, hạ nút 20 px, QR 120 px => phải ĐỎ.

## 11. Chia lát PR phần client (khớp N0-N10 của K; sau v0.7.6)

Mỗi lát có cờ `NAP_TIEN` gác, nạp lười (`lazyOnDemand` ở `perf-budget.json`; riêng HUD hai chip và thẻ nhãn tuổi là mã nhỏ trong gói chính, chỉ hiện khi có tin máy chủ), test đơn vị, E2E Chrome thật + đo điện thoại + đột biến. **Không lát nào gọi cổng thật.**

| Lát | Nội dung | Phụ thuộc (K) |
| --- | --- | --- |
| C0 | (K) hợp đồng `shared/` | N0 |
| C1 | Tiệm rỗng: chế độ cờ, lối vào, hộp 4 tab, thanh THỬ, hai số dư, điều kiện mở, đo điện thoại | N0 |
| C2 | Cửa hàng: thẻ món, trần tuần đã mua, xác nhận, lỗi, "Xem thử" ngoại trang, `requestId`; chỉ nhóm (a) (b) trước | N3 |
| C3 | Nạp: chọn gói, xác nhận, màn đơn (QR giả), trạng thái theo `napState` đẩy, nối lại / `visibilitychange`, chấm đỏ | N2 |
| C4 | Kho: Linh thạch khoá, đan (Dùng), đồ (Mặc / Tháo, hai nguồn ở bảng trang bị), Thẻ + nhận quà ngày; HUD và Túi hai số; hộp mua cửa hàng NPC có dòng tách ví | N4, N5 |
| C5 | Lịch sử + trần chi tiêu tuần (`tranTuan`) | N2 |
| C6 | Nhãn tuổi liên tục + câu cảnh báo 30 phút + giờ dưới 18 + xác thực SĐT (mỗi cờ một PR nhỏ) | N7 |

### E2E bắt buộc cho C3 (cổng giả)

1. Tạo đơn: thấy QR giả, số tiền, nội dung, đếm ngược 15 phút.
2. Cổng giả báo đã trả => "Đã cộng", số dư tăng **đúng một lần** (báo trùng lần hai => không đổi).
3. **Đóng hẳn trang giữa chừng** (mô phỏng hệ điều hành đóng tab) rồi vào lại: đúng trạng thái đơn, chấm đỏ lối vào.
4. **Ngắt socket** rồi nối lại: màn đơn tự cập nhật đúng.
5. Đơn hết hạn: có nút tạo đơn mới, không còn nút huỷ.
6. Chuyển thiếu / thừa: "cần xử lý tay", KHÔNG cộng.
7. Bấm "Tạo mã QR" hai lần nhanh / bấm "Mua" hai lần nhanh: một đơn, trừ một lần.
8. Tạo đơn thứ hai khi đang có đơn mở, và tạo quá 5 đơn trong giờ: chữ lỗi đúng, không mất lựa chọn.
9. `off`: không lối vào, không tải chunk mã Tiệm (đếm request, như `e2e:gm-bang`).
10. Quét repo và ảnh chụp: không có khoá, số tài khoản, tên doanh nghiệp thật.

### E2E bắt buộc cho C4 (kho khoá)

1. Mua đan bằng Tiên Ngọc: đan vào Kho (KHÔNG vào túi: `#inv-grid` không đổi), Dùng từ Kho: trừ đúng một, hồi chiêu chung với đan thường.
2. Mặc đồ từ Kho rồi chết / luân hồi: tự tháo về Kho, dải thông báo đúng, túi không đổi.
3. Cửa hàng NPC có cả hai ví: mặc định (công tắc TẮT) trừ khoá trước rồi mới tới ví thường, hộp xác nhận hiện đúng dòng tách ví và "vào KHO KHOÁ", món nằm ở Kho, không ở túi; bật "Chỉ trả bằng Linh thạch thường" (ví thường đủ): không trừ ví khoá, món vào túi; ví thường KHÔNG đủ thì công tắc khoá; kết quả `tru` / `vaoKho` của máy chủ khớp dòng xem trước.
4. Chỗ không dùng được Linh thạch khoá: chữ thiếu tiền nhắc đúng.
5. Bảng Tông môn: không xuất hiện ví / đồ khoá (không sửa gì).

## 12. Câu hỏi còn lại cho người dùng, A, K

K đã trả lời (thư 22:27 và 22:48): hai tệp liên kết nhau; một đơn mở; trần tuần tự đặt (`tranTuan`); lịch sử giữ toàn bộ; kho khoá riêng; HUD / Túi hai số, Tông môn không sửa; **ví khoá trừ TRƯỚC, thiếu mới lấy ví thường**; **công tắc "Chỉ trả bằng Linh thạch thường" mặc định TẮT**; tin cửa hàng thêm `chiThuong` / `tru` / `vaoKho`; `napState` thêm `noiNhan` / `lyDoDong`. Còn:

1. **Lối vào:** NPC (đề xuất) hay nút menu, hay cả hai (K hỏi người dùng cùng câu).
2. **Tên tiền, bảng giá, số gói** (giao diện chịu 3-6 gói) và **trần mua tuần**: người dùng + D.
3. **Thẻ nhãn tuổi ở chân bản đồ nhỏ** (mục 8): chấp nhận vị trí này cho yêu cầu "hiển thị liên tục"? Nhãn 12+ là ước lượng của K; cơ quan thẩm định quyết.
4. **QR trong game** (client vẽ ảnh máy chủ gửi) hay **mở trang của cổng**? Đề xuất QR trong game; mở trang cổng nếu QR trong game gặp vấn đề điều khoản (phụ thuộc payOS, K chưa kiểm).
5. **Kênh hỗ trợ / khiếu nại** (luật đòi có bộ phận nhận khiếu nại): người dùng điền ở bản thật; giao diện chỉ hiện chuỗi máy chủ gửi.
6. **Xác thực số điện thoại khi nào:** trước lần nạp đầu, hay ngay khi cờ bật (ảnh hưởng 18 tài khoản đang có)? Người dưới 16 tuổi cần màn riêng cho người giám hộ: người dùng xác nhận luồng.
7. Sửa **`docs/THIET_KE_NGOAI_HINH.md` mục 6, mục 11 câu 2** và **mục 98.2** ("không bán bằng tiền thật"): K làm ở PR thiết kế của K.
