# Nạp tiền: dữ liệu, máy chủ, cổng, đối soát, luật (bản thiết kế)

> QUYET_DINH_M3 mục 142 và 143, issue #3711. Dev K viết. Phần GIAO DIỆN là của Dev B: `docs/THIET_KE_NAP_TIEN_GIAO_DIEN.md` (PR #3719). Phần bảng giá, trần mua, mô phỏng cân bằng là của Dev D (`docs/NAP_TIEN_CAN_BANG.md`); ca thử gian lận và sự cố là của Dev F.
> A review; **người dùng duyệt thiết kế, tên tiền, bảng giá và trần mua TRƯỚC khi viết mã.** Chưa viết mã. Chưa thu tiền thật. Không mở tài khoản cổng, không xin khoá, không gọi cổng thật.
> Tài liệu không chứa khoá, số tài khoản, giấy tờ doanh nghiệp (repo PUBLIC).

## 0. Ba điều cần đọc trước

1. **Nghị định không phân biệt miễn phí hay có thu tiền.** Tiên Giới là trò chơi G1 (Nghị định 147/2024, Điều 37 khoản 1 điểm a). Điều 37 khoản 2 đòi giấy phép G1 và quyết định phát hành để được phát hành, và trong các điều đã đọc không thấy ngoại lệ cho game miễn phí. Vậy **bản đang chạy công khai hiện nay cũng có thể đã thuộc diện phải có phép**. Đây là cách đọc của người viết, không phải tư vấn pháp lý; nên hỏi luật sư. Mức phạt ở mục 10.6.
2. Đồ mua bằng tiền nạp được giữ trong **kho riêng theo tài khoản**, không bao giờ vào túi đồ hay ví chung (mục 4). Đó là cách chặn mọi đường chuyển tay.
3. Còn một đường **gián tiếp** không chặn hết được: người nạp dùng đồ khoá trước nên đỡ tốn Linh thạch kiếm được, phần dư đó vẫn nộp quỹ tông môn được (mục 5.3). Cần người dùng quyết.

## 1. Phạm vi và nguyên tắc

Bốn nhóm bán (mục 142.1): (a) ngoại trang mới, chỉ hình thức; (b) tiện ích không tăng sức; (c) thẻ tháng / mùa; (d) Linh thạch, đan dược, đồ mạnh.

Giới hạn **đã chốt** (mục 143), nới bất kỳ điểm nào phải hỏi người dùng:

| Giới hạn | Máy chủ giữ bằng cách nào |
| --- | --- |
| Không bán thêm kiếp, hồi sinh, tuổi thọ, cảnh giới | Danh mục bán chỉ nhận loại `trang_suc`, `tien_ich`, `the`, `linh_thach`, `dan`, `do`; test đỏ nếu món nào chạm kiếp, tuổi thọ, tu vi trực tiếp, cảnh giới. Đan tu vi (Tụ Khí Đan...) mặc định **không bán** (là cảnh giới gián tiếp), chờ người dùng nếu muốn |
| Chỉ bán thứ người không nạp cũng kiếm được | Test: mọi `itemId` bán ra phải có nguồn rơi, cửa hàng, hoặc thưởng trong game |
| Không vượt cảnh giới đang có | Kiểm lúc MUA **và lúc DÙNG / MẶC** (sau luân hồi cảnh giới về thấp mà đồ khoá vẫn còn) |
| Trần mua mỗi tuần | Đếm trong sổ cái theo tài khoản, cùng giao dịch DB với lúc trừ tiền; tuần bắt đầu 00:00 thứ Hai giờ Việt Nam. Con số do người dùng chốt |
| Không hộp quà ngẫu nhiên | Mỗi mã món là danh sách cố định; không có đường gọi `Math.random` trong mô-đun nạp (test) |
| Không chuyển được cho người khác | Mục 4 |

Nguyên tắc kỹ thuật (mục 142.3): giá và gói ở máy chủ, client chỉ gửi mã; sổ cái chỉ ghi thêm trong PostgreSQL; không để số dư trong `characters` / `souls`; số dư không âm; cổng báo trùng chỉ cộng một lần; tiền thử và tiền thật tách từ bảng.

## 2. Dữ liệu (PostgreSQL)

Không có PostgreSQL thì tính năng tắt (kho tệp không đủ cho sổ cái). Cần `AUTH_MODE=account`: mọi thứ khoá theo `accountId`; ở `legacy` máy chủ ghi cảnh báo và coi như `off`.

**Tách thử / thật:** hai schema `nap_thu` và `nap_that` có bảng y hệt. Máy chủ chọn MỘT schema lúc khởi động theo `NAP_TIEN`; không câu truy vấn nào nối hai schema, không lệnh nào chép giữa hai bên. Không có đường nào biến số dư thử thành số dư thật vì không có mã nào đọc schema này mà ghi schema kia (test quét mã).

| Bảng | Cột chính | Ràng buộc |
| --- | --- | --- |
| `vi` | `account_id`, `tien`, `linh_thach_khoa` | `CHECK (>= 0)`. Đây là số dư đệm để khoá hàng (`FOR UPDATE`); nguồn sự thật là `so_cai` |
| `don_nap` | `id`, `ma_don`, `account_id`, `ma_goi`, `so_dong`, `so_tien`, `trang_thai`, `request_id`, `tao_luc`, `het_han_luc` | `UNIQUE (ma_don)`, `UNIQUE (account_id, request_id)`, mỗi tài khoản tối đa một đơn đang mở |
| `giao_dich_cong` | `cong`, `ma_giao_dich`, `ma_don`, `so_dong`, `noi_dung`, `than_goc`, `nhan_luc`, `ket_qua` | `UNIQUE (cong, ma_giao_dich)`: chỗ chặn báo trùng |
| `so_cai` | `id`, `account_id`, `loai`, `don_vi`, `bien_dong`, `ly_do`, `tham_chieu`, `luc` | Chỉ `INSERT` (trigger chặn `UPDATE` / `DELETE`); `UNIQUE (loai, tham_chieu, don_vi)` để một việc chỉ ghi một lần |
| `mua` | `id`, `account_id`, `request_id`, `ma_mon`, `so_luong`, `gia`, `tuan`, `luc` | `UNIQUE (account_id, request_id)` |
| `kho_khoa` | `account_id`, `item_id`, `so_luong` | `CHECK (so_luong >= 0)`; đan và đồ khoá |
| `so_huu` | `account_id`, `ma` (ngoại trang, tiện ích) | `UNIQUE (account_id, ma)` |
| `the` | `account_id`, `ma_the`, `bat_dau`, `het`; bảng `the_nhan` (`account_id`, `ngay`) | `UNIQUE (account_id, ngay)`: mỗi ngày nhận một lần |
| `xu_ly_tay` | `id`, `ly_do`, `ma_don?`, `giao_dich_id`, `xong_luc`, `cach_xu_ly` | |
| `quan_tri` | `id`, `nguoi_chay`, `lenh`, `tham_so`, `ly_do`, `luc` | chỉ `INSERT` |

Mọi giao dịch có tiền: `BEGIN` -> khoá hàng `vi` -> kiểm (số dư, trần tuần, cảnh giới do máy chủ truyền vào) -> ghi `so_cai` + cập nhật `vi` + ghi `mua` + giao vào `kho_khoa` / `so_huu` -> `COMMIT`. Trừ tiền và giao món cùng sống cùng chết. Kiểm định kỳ: `sum(so_cai)` theo tài khoản phải bằng `vi`; lệch thì khoá mua của tài khoản đó và báo.

## 3. Máy chủ

- `server/src/nap/`: `catalog.ts` (gói và món, đọc bảng giá ở `shared/`), `ledger.ts` (mọi SQL), `service.ts` (luật), `gateway.ts` (giao diện chung), `gateway-gia.ts`, `webhook.ts`, `reconcile.ts`, `cli.ts` (lệnh quản trị).
- `server/src/systems/nap.ts`: nối với phòng: tin nhắn `nap`, điều kiện "nơi an toàn" (trong trấn, không giao chiến gần đây, không bí cảnh / tháp / đấu trường / thách đấu / Hoàng Tuyền), gửi `napState` / `napResult` riêng cho chủ. Đăng ký bằng `this.on(...)` (có giới hạn tần suất). Không đưa gì vào state chung.
- `World` **không** giữ đối tượng ghi sổ cái: system khác (kể cả GM) không có đường cộng tiền nạp.
- Vòng tick không chờ DB: việc DB chạy bất đồng bộ; sau `await` kiểm lại người còn trong phòng (mẫu `stillHere` của tông môn). Khi dùng đồ khoá thì **trừ trong DB trước rồi mới có tác dụng** (lỗi giữa chừng chỉ làm mất, không nhân đôi; có dòng sổ cái để cộng bù).
- Giới hạn: 1 đơn mở / tài khoản, tối đa 5 đơn / giờ, đơn hết hạn sau 15 phút.
- Nhật ký `audit`: `nap.don`, `nap.cong`, `nap.mua`, `nap.tay`, `nap.quantri`; không ghi nội dung thô của cổng, số điện thoại, khoá.

### 3.1 Hợp đồng `shared/` (PR riêng, trả lời B)

- Tin client: `nap` `{op: "xem" | "taoDon" | "huyDon" | "mua" | "dung" | "mac" | "nhanThe" | "tranTuan", ma?, requestId?}`. Client không gửi số tiền hay giá.
- Tin máy chủ: `napState` (chế độ, số dư, đơn đang mở, thẻ, đã mua tuần này; **đẩy ngay khi đơn đổi trạng thái** và lúc vào phòng) và `napResult` `{requestId, ok, loi?}`.
- `requestId` do client sinh một lần cho một lần bấm; cùng `requestId` trả lại kết quả cũ, không trừ lần hai.
- `napState` kèm cho từng món **nơi nhận** (`kho_khoa` | `linh_thach_khoa` | `ngoai_trang` | `the`) và, khi chưa mở được Tiệm, **chữ lý do** (`lyDoDong`: ngoài nơi an toàn, đang giao chiến...).
- Mua ở cửa hàng NPC **không** đi qua `nap` mà qua tin cửa hàng hiện có, thêm trường không bắt buộc: client gửi `chiThuong` (chỉ trả bằng Linh thạch thường); kết quả kèm `tru: { khoa, thuong }` (đã trừ mỗi ví bao nhiêu) và `vaoKho` (món vào kho khoá hay túi).
- Trạng thái đơn:

| Mã | Chữ giao diện | Đi tiếp |
| --- | --- | --- |
| `cho_thanh_toan` | chờ thanh toán | `da_cong`, `dang_doi_soat`, `het_han`, `da_huy`, `xu_ly_tay` |
| `dang_doi_soat` | đang đối soát | `da_cong`, `xu_ly_tay` |
| `da_cong` | đã cộng | `da_hoan` |
| `het_han` | hết hạn | `xu_ly_tay` (tiền đến trễ) |
| `da_huy` | đã huỷ | `xu_ly_tay` (đã chuyển rồi mới huỷ) |
| `xu_ly_tay` | cần xử lý tay | `da_cong`, `da_hoan` |
| `da_hoan` | đã hoàn / cộng bù | hết |

- Trả lời các câu khác của B: tách hai file, liên kết hai chiều (không gộp); một đơn mở một lúc; trần chi tiêu tự đặt: có (`tranTuan`, hạ thì áp ngay, nâng thì áp từ tuần sau); lịch sử giữ toàn bộ, phân trang; kênh hỗ trợ là chuỗi máy chủ gửi từ `.env`; QR vẽ trong game.

## 4. Đồ mua bằng tiền nạp: khoá theo tài khoản

### 4.1 Chọn cách: kho riêng, không đánh dấu trong túi

Không chọn cách gắn cờ "khoá" lên vật phẩm trong túi: phải nhớ chặn ở từng đường (vứt, bán, nộp kho, trả nhiệm vụ, đổi đồ, chết), quên một chỗ là rò. Thay vào đó đồ mua **không bao giờ vào túi hay ví chung**:

- **Linh thạch khoá** là số dư `linh_thach_khoa` trong `vi`, hiện riêng cạnh ví thường.
- **Đan mua** nằm ở `kho_khoa`; dùng thẳng từ kho khoá, cùng tác dụng và hồi chiêu với đan thường.
- **Đồ mạnh mua** nằm ở `kho_khoa`; mặc từ kho vào ô trang bị dưới dạng tham chiếu, tháo thì về kho khoá, không về túi; không làm nguyên liệu đổi đồ.
- **Ngoại trang / tiện ích** ở `so_huu`.

Vì không nằm trong túi nên vứt đồ, bán NPC, kho và quỹ tông môn, trả nhiệm vụ đều **không nhìn thấy** chúng, không cần sửa từng đường.

### 4.2 Linh thạch khoá tiêu ở đâu

Mặc định **cấm**, chỉ mở cho các chỗ trong danh sách trắng, thứ tự trừ xem ngay bên dưới (ví KHOÁ trước):

| Chỗ tiêu | Dùng Linh thạch khoá | Món nhận được |
| --- | --- | --- |
| Cửa hàng NPC (đan, đồ, sách) | Được | **vào kho khoá** (sách thì học ngay hoặc nằm kho khoá). Trả lẫn hai ví thì cả lần mua tính là khoá |
| Ngoại trang, thẩm mỹ viện | Được | gắn linh hồn như hiện nay |
| Phí đổi đồ NPC, động phủ, lập tông môn, quỹ và kho tông môn, mọi chỗ khác | Không | |

**Thứ tự trừ:** mặc định ví KHOÁ trước, thiếu mới lấy thêm ví thường (và cả lần mua tính là khoá). Hộp mua có công tắc "Chỉ trả bằng Linh thạch thường", **mặc định tắt**: bật thì không đụng ví khoá và món vào túi như người không nạp (không mở thêm đường rò nào, vì không có đồng khoá nào được dùng). Hộp mua luôn ghi rõ sẽ trừ ví nào và món vào đâu.

Không có nhánh này thì người chơi mua Linh thạch khoá, đổi lấy đồ thường ở cửa hàng rồi nộp kho: đó là đường rò quan trọng nhất phải test.

### 4.3 Chết, luân hồi, GM

- Kho khoá, Linh thạch khoá, ngoại trang, thẻ đều ở DB theo tài khoản nên **còn nguyên khi chết và luân hồi**; không chịu `coinCarryCap`, không nằm trong hồ sơ Hoàng Tuyền. Đan đã dùng là mất.
- Đồ đang mặc từ kho khoá: chết hay luân hồi thì tự tháo về kho; kiếp sau đủ cảnh giới mới mặc lại được.
- Nhân vật GM (`isGmTainted`) không mua được ở `that` và không nhận được đồ khoá bằng lệnh GM. GM không có lệnh nào ghi vào sổ cái.

## 5. Quỹ, kho tông môn và chia phần trong đội

1. **Trực tiếp:** chặn hoàn toàn. Tiên tiền, Linh thạch khoá, đan và đồ khoá không có mặt trong ví, túi, hay tin nhắn nào của tông môn / đội / loot, nên không nộp, rút, vứt, chia được.
2. **Qua cửa hàng:** chặn bằng 4.2 (mua bằng Linh thạch khoá thì ra đồ khoá).
3. **Gián tiếp (còn lại):** người nạp tiêu đồ khoá nên giữ được nhiều Linh thạch và đan kiếm được hơn, rồi nộp phần đó cho tông. Về kỹ thuật không phân biệt được "dư nhờ nạp" với "dư nhờ chăm chơi". Trần mua tuần giới hạn độ lớn. Nếu người dùng muốn chặt hơn: thêm **trần nộp quỹ / kho mỗi tuần cho tài khoản đã mua trong tuần đó** (bằng không nếu muốn cấm hẳn). Đề xuất: chưa làm, đo sau khi chạy thử.

Việc chuyển đồ THƯỜNG giữa người chơi (kho tông, vứt đồ) vẫn như hiện nay. Luật cấm "mua, bán" giữa người chơi (mục 10.4); người chơi có thể tự trả tiền ngoài game để đổi lấy đồ thường qua kho tông. Máy chủ không ngăn được thoả thuận ngoài game; cần luật sư xem kho tông môn có chấp nhận được không (**chưa kiểm được**).

## 6. Cổng thanh toán

Giao diện chung:

```text
taoDon(don)                  -> { qr, noiDung, hetHanLuc }
docBaoTin(thanGoc, headers)  -> SuKien | null        // kiểm chữ ký trên THÂN GỐC
truyDon(maDon)               -> TrangThaiCong
lietKe(tuLuc)                -> GiaoDich[]           // cho đối soát
```

- **Cổng giả** (lát đầu): ký HMAC bằng khoá sinh lúc khởi động; có nút giả lập trả đúng, thiếu, thừa, trễ, sai nội dung, báo trùng, chữ ký giả, im lặng. Chỉ tồn tại ở `thu`; ở `that` máy chủ từ chối nạp cổng giả.
- **payOS** (quét VietQR) là ứng viên cho bản thật. API, cách ký, điều kiện mở tài khoản và tư cách trung gian thanh toán: **chưa kiểm được**, đọc tài liệu chính thức khi tới lát đó.
- Đường nhận tin báo: HTTP riêng, đọc thân thô trước mọi bộ phân tích JSON, giới hạn cỡ và tần suất, đi qua `originGuardMiddleware` (tin báo không có `Origin` nên qua được), không đăng nhập, **chỉ tin chữ ký**.
- Xử lý: sai chữ ký -> bỏ, ghi audit; đúng -> chèn `giao_dich_cong` (trùng khoá thì dừng, trả 200) -> khớp `ma_don` VÀ `so_dong` -> cộng trong cùng giao dịch DB. Khoá cộng là `so_cai UNIQUE (loai, tham_chieu)` theo đơn, nên tin báo và đối soát chạy cùng lúc cũng chỉ cộng một lần.
- Khoá cổng chỉ ở `.env.production` do người dùng tự điền; không vào mã, test, log, issue.

| Tình huống | Xử lý |
| --- | --- |
| Đúng đơn, đúng số, trong hạn | cộng tự động |
| Thiếu, thừa, trễ, đơn đã huỷ, sai nội dung, không tìm thấy đơn | `xu_ly_tay`, **không tự cộng** |
| Chuyển hai lần cho một đơn (hai mã giao dịch) | lần đầu cộng, lần sau `xu_ly_tay` |
| Cổng báo trùng một giao dịch | bỏ qua |

## 7. Đối soát và sự cố

- Mỗi 60 giây: hỏi cổng các đơn đang mở. Mỗi giờ và **lúc khởi động**: `lietKe` 48 giờ gần nhất, xử lý giao dịch chưa thấy bằng đúng đường của tin báo. Mạng rớt hay máy chủ khởi động lại không làm mất đơn.
- Lệnh quản trị là **dòng lệnh trên máy chủ** (`npm run nap -w server -- ...`), không phải lệnh trong game: `xem`, `cong <don>`, `hoan <don>`, `cong-bu <taiKhoan>`, `xong <muc>`; bắt buộc ghi lý do, ghi `quan_tri` và `so_cai`. Hoàn tiền thật do người dùng chuyển tay ở ngân hàng / cổng; lệnh chỉ ghi nhận. Nếu tiền nạp đã tiêu nên không đủ để trừ lại: trừ tới 0, ghi phần thiếu, khoá mua, không âm.
- **Khôi phục sao lưu** (bắt buộc theo thứ tự): (1) đặt `NAP_TIEN=off`; (2) khôi phục; (3) chạy đối soát từ mốc bản sao lưu lùi thêm 48 giờ; (4) đơn đã mất khỏi DB sẽ hiện ở `xu_ly_tay` vì không khớp đơn: đối chiếu với nhật ký `nap.don` để biết tài khoản rồi `cong-bu`; (5) kiểm `sum(so_cai) = vi`; (6) bật lại. Lần mua sau mốc sao lưu cũng lùi theo: tiền trở về ví, món biến mất, cùng một giao dịch nên không lệch.
- **Điều kiện trước tiền thật:** sổ cái được chép gần tức thời sang máy KHÁC (đề xuất: streaming replication của PostgreSQL) và đã khôi phục thử từ bản chép. Hiện chỉ có `pg_dump` 04:00 mỗi ngày cùng máy (`deploy/prod.sh`): mất đĩa là mất tối đa một ngày giao dịch, không chấp nhận được với tiền thật.

## 8. Cờ

`NAP_TIEN=off | thu | that`, mặc định `off`.

| Cờ | Hành vi |
| --- | --- |
| `off` | Không nhận tin `nap`, không mở đường tin báo, không đối soát, client không tải mã. Đồ khoá đã mua vẫn giữ trong DB |
| `thu` | Schema `nap_thu`, cổng giả, mọi chữ số tiền gắn "(thử)". Ở bản thật (`TIEN_GIOI_PROD=1`) **chỉ tài khoản GM thấy**, nếu người dùng duyệt mục 141.6; chưa duyệt thì coi như `off` |
| `that` | Schema `nap_that`, cổng thật. Máy chủ **từ chối khởi động** nếu thiếu khoá cổng, thiếu PostgreSQL, `AUTH_MODE` khác `account`, hoặc chưa đặt xác nhận đã có giấy phép (`NAP_TIEN_DA_CO_PHEP=1`) |

Đổi từ `thu` sang `that` không mang theo gì.

## 9. Trang điều khoản và quyền riêng tư (sửa ở lát có `thu` công khai)

- `client/public/terms.html`: câu "Chơi cho riêng bạn, miễn phí..." đổi thành chơi miễn phí, có mua tuỳ chọn; thêm mục: tiền nạp không đổi ngược ra tiền, không chuyển nhượng, khiếu nại và hoàn tiền, thẻ tháng, ngừng dịch vụ báo trước 90 ngày (Nghị định 147 Điều 54 khoản 6).
- `client/public/privacy.html`: câu "KHÔNG thu thập ... bất kỳ thông tin thanh toán cá nhân nào từ thiết bị của bạn" phải đổi: lưu đơn nạp, số tiền, mã giao dịch, nội dung chuyển khoản do cổng báo (có thể chứa tên người chuyển); khi bật xác thực thì thêm họ tên, ngày sinh, số điện thoại; thời hạn lưu.

## 10. Phần luật đòi

Đã đọc bản Công báo của ba nghị định ngày 01/01/2027. **Không** kiểm văn bản sửa đổi khác, thông tư hướng dẫn, thuế, kế toán, luật bảo vệ dữ liệu cá nhân, luật bảo vệ người tiêu dùng. Đây không phải tư vấn pháp lý.

Nguồn:
- Nghị định 147/2024/NĐ-CP (hiệu lực 25/12/2024): [Công báo](https://congbao.chinhphu.vn/noi-dung-van-ban-so-147-2024-nd-cp-43155?cbid=52693), [vanban.chinhphu.vn](https://vanban.chinhphu.vn/?pageid=27160&docid=211654)
- Nghị định 116/2026/NĐ-CP (hiệu lực 08/04/2026), Chương VI sửa Nghị định 147: [Công báo](https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-116-2026-nd-cp-469315/64129.htm)
- Nghị định 174/2026/NĐ-CP (hiệu lực 01/07/2026), xử phạt: [Công báo](https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-174-2026-nd-cp-469616.htm)

### 10.1 Xác thực và dữ liệu người chơi (cờ `XAC_THUC_SDT`, mặc định tắt)

- 147 Điều 39 khoản 1 điểm đ, Điều 56 khoản 1: đăng ký phải có **họ tên, ngày sinh, số điện thoại di động tại Việt Nam**; chỉ tài khoản đã xác thực số điện thoại mới được chơi; dưới 16 tuổi thì cha mẹ / người giám hộ đăng ký bằng thông tin của họ.
- 147 Điều 56 khoản 2: lưu trong suốt thời gian dùng và 06 tháng sau khi ngừng; người chơi quyết định có cho dùng để quảng bá / chia sẻ hay không; Điều 39.1.đ: hết hạn thì xoá.
- Lưu tối thiểu = đúng ba trường trên cộng thời điểm xác thực; bảng riêng, mã hoá trường, không vào log, audit, state, client.
- 18 tài khoản đang có: bật cờ chỉ NHẮC, không khoá. Lưu ý: khi đã có phép thì luật đòi chỉ tài khoản đã xác thực mới được chơi; lúc đó khoá hay không là người dùng quyết.
- Cần nhà cung cấp SMS (có phí): chọn ở lát đó.

### 10.2 Thời gian chơi dưới 18 tuổi (cờ `GIOI_HAN_GIO_U18`, mặc định tắt)

147 Điều 39 khoản 1 điểm e: trong ngày (00h00 đến 24h00) người dưới 18 tuổi **không quá 60 phút với từng trò chơi**, không quá 180 phút với mọi trò dành cho người dưới 18 của cùng doanh nghiệp. Đếm theo tài khoản ở máy chủ, giờ Việt Nam, cần ngày sinh (10.1).

### 10.3 Phân loại tuổi và cảnh báo (cờ `NHAN_TUOI`, mặc định tắt)

- 147 Điều 38: doanh nghiệp tự phân loại 00+, 12+, 16+, 18+; hiển thị **liên tục** trên màn hình và trong quảng cáo.
- 147 Điều 39 khoản 1 điểm g: câu **"Chơi quá 180 phút một ngày sẽ ảnh hưởng xấu đến sức khỏe"** ở chỗ dễ thấy trên diễn đàn (nếu có) và trên màn hình người chơi **30 phút một lần**.
- Ước lượng của người viết: Tiên Giới hợp **12+** (đối kháng bằng nhân vật hoạt hoạ; 00+ không cho đối kháng bằng vũ khí). Điểm c của 12+ đòi tiết chế âm thanh va chạm vũ khí. Cơ quan thẩm định mới là người quyết.

### 10.4 Vật phẩm ảo (áp dụng ngay trong thiết kế)

147 Điều 57:
- khoản 1: chỉ tạo vật phẩm, đơn vị ảo, điểm thưởng **đúng nội dung đã báo cáo trong hồ sơ** xin quyết định phát hành. Điều này phủ mọi vật phẩm trong game, không chỉ món bán: cần lệnh xuất danh mục từ `shared/` và test đỏ khi có món mới chưa vào danh mục đã nộp (cờ, mặc định tắt).
- khoản 3: không gắn khuyến mãi có thưởng bằng tiền / hiện vật thật.
- khoản 4: không đổi ngược ra tiền, thẻ, hiện vật ngoài game.
- khoản 5: **không mua, bán** vật phẩm ảo giữa người chơi. Game không có sàn hay giao dịch; không được thêm. Xem mục 5 về kho tông.

### 10.5 Nghĩa vụ khác liên quan tới nạp

- 147 Điều 37: G1 cần giấy phép VÀ quyết định phát hành; Điều 39 khoản 1 điểm a: giấy phép cấp cho **doanh nghiệp** Việt Nam; tối đa 10 năm (khoản 2). 116 Điều 21: quyết định phát hành theo thời hạn thoả thuận phát hành, không quá 05 năm.
- Điều 39.1.d, Điều 54 khoản 14: thu tiền qua hình thức thanh toán hợp pháp (kết nối tổ chức cung ứng dịch vụ thanh toán / trung gian thanh toán); người chơi **tra cứu được chi tiết tài khoản thanh toán** (tab Lịch sử). Điều 60: tổ chức thanh toán phải từ chối kết nối game chưa có phép.
- Điều 54: ít nhất một hệ thống máy chủ đặt tại Việt Nam (khoản 1); công bố quy tắc game gồm cả việc thu tiền, và thông tin doanh nghiệp, số giấy phép (khoản 2); bộ phận nhận khiếu nại (khoản 4).
- Điều 39.1.l (phương án sao lưu) đã bị 116 Điều 26 khoản 8 bãi bỏ; ta vẫn làm vì là tiền của người chơi.
- Điều 58: thẻ game. Thiết kế này **không** phát hành thẻ game.

### 10.6 Mức phạt (174; mức cho tổ chức, cá nhân bằng một nửa theo Điều 4, trừ Điều 101)

| Hành vi | Điều | Phạt |
| --- | --- | --- |
| Cung cấp G1 không có giấy phép | 98 khoản 5 | 150 - 170 triệu đồng, kèm tịch thu, nộp lại lợi bất hợp pháp, thu hồi tên miền / ứng dụng |
| Cung cấp G1 không có quyết định phát hành | 98 khoản 4 | 70 - 100 triệu đồng |
| G1: không xác thực SĐT, không hạn chế giờ dưới 18, không hiện phân loại / cảnh báo, vật phẩm ngoài kịch bản... | 99 khoản 3 | 40 - 60 triệu đồng |
| Cho người chơi mua bán vật phẩm với nhau | 99 khoản 4 | 60 - 80 triệu đồng |
| Cho quy đổi vật phẩm ra tiền / thẻ / hiện vật | 99 khoản 5 | 170 - 200 triệu đồng |
| Người chơi mua, bán vật phẩm ảo | 101 khoản 3 | 2 - 3 triệu đồng |

## 11. Chia lát PR

Mỗi lát nhỏ, cờ mặc định tắt, test + đột biến. Không lát nào gọi cổng thật.

| Lát | Nội dung | Phụ thuộc |
| --- | --- | --- |
| N0 | `shared/`: tin `nap` / `napState` / `napResult`, trạng thái đơn, hằng tên tiền, khung danh mục và kiểm hợp lệ | người dùng duyệt thiết kế và tên tiền |
| N1 | Schema, migration, `ledger.ts` (một lần, không âm, chỉ ghi thêm; test trên pg-mem và một lượt PostgreSQL thật) | N0 |
| N2 | Cổng giả, đơn nạp, tin báo, đối soát, `xu_ly_tay`, CLI quản trị | N1 |
| N3 | Mua ngoại trang và tiện ích | N1 |
| N4 | Linh thạch khoá, kho khoá, dùng / mặc; test mọi đường rò ở mục 4 và 5 | N1, bảng giá của D |
| N5 | Thẻ tháng / mùa | N3, N4 |
| N6 | Client của B (C1-C4 ở tài liệu giao diện) | N0, song song |
| N7 | Xác thực SĐT, giờ dưới 18, nhãn tuổi: mỗi cờ một PR | 10.1 - 10.3 |
| N8 | Xuất danh mục vật phẩm, sửa trang điều khoản / quyền riêng tư | N3 |
| N9 | Chép sổ cái sang máy khác, diễn tập khôi phục | người dùng cấp máy |
| N10 | Cổng thật | đủ điều kiện mục 12 |

## 12. Điều kiện trước khi mở tiền thật (việc của người dùng)

1. Doanh nghiệp, giấy phép G1 và quyết định phát hành cho Tiên Giới.
2. Văn bản của tác giả Vạn Kiếp Tu Tiên cho phép dùng để **kinh doanh** (mẫu 2b ở `docs/NGUON_NOI_DUNG.md` còn trống).
3. Rà giấy phép mọi tài sản cho mục đích thương mại (gói tài nguyên riêng, phông, âm thanh).
4. Tài khoản cổng thanh toán của doanh nghiệp.
5. Sổ cái đã chép sang máy khác và đã khôi phục thử.
6. Người dùng nói rõ đồng ý bật.

## 13. Câu hỏi cho người dùng

1. **Tên tiền nạp** (tạm "Tiên Ngọc"), **bảng giá**, **trần mua mỗi tuần** (D đề xuất số).
2. **Đường gián tiếp qua quỹ / kho tông** (mục 5.3): chấp nhận, hay đặt trần nộp cho người đã mua trong tuần, hay cấm hẳn?
3. **Đan tu vi** không bán (mặc định) hay bán có trần?
4. **Lối vào Tiệm:** NPC trong trấn (đề xuất) hay nút menu?
5. Duyệt **mục 141.6** (ở bản thật, chế độ `thu` chỉ GM thấy)?
6. Bản miễn phí đang chạy công khai (mục 0 điểm 1): muốn hỏi luật sư / xin phép ngay, hay giữ nguyên?
7. Máy thứ hai để chép sổ cái: dùng máy nào?
