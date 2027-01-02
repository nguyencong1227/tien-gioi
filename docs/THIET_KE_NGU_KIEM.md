# Thiết kế ngự kiếm và bản đồ lớn (bản nháp)

> QUYET_DINH_M3 mục 138. Dev K viết, A review, người dùng chốt. Lúc viết mục 1-9 chưa có mã (luật bay đã merge sau đó, #3742). Mục 140: người dùng đã đồng ý luật bay (138.2) và cỡ bản đồ (138.3); A LGTM thì K viết lát đầu sau cờ `NGU_KIEM` (mặc định tắt). Xếp sau `THIET_KE_NHIEU_GIOI.md` (PR #3682). Mọi con số là đề xuất, trừ chỗ ghi "đo".

## 1. Hiện trạng

- Chốt: từ cảnh giới bay được, bản đồ to hơn mục 131. Luật bay đã chốt (mục 140).
- Game chưa có bay: `shared/src/avatar-anim.ts` để trống `fly`. N phác động tác, chưa nối.
- Tốc độ đi: `150 + min(cảnh giới, 6) x 8` + đồ (`statsFor`): Nguyên Anh 182 px/giây, Luyện Hư trở lên 198.
- Client chỉ gửi hướng; máy chủ tự tính quãng đi mỗi bước 50 ms (`applyInputs`).

## 2. Luật bay (mục 138.2)

| Việc | Đề xuất |
| --- | --- |
| Mở | từ Nguyên Anh; luân hồi về Phàm Nhân thì mất |
| Tốc độ | 2 x tốc độ đi (kể cả làm chậm / tăng tốc), trần 440 px/giây |
| Cất cánh | đứng yên vận 1 giây; bị đánh hoặc vừa ra đòn trong 5 giây thì không được |
| Đáp xuống | bấm lại, chỉ trên ô đáp được; khựng 0,4 giây |
| Trong khi bay | không đánh, không dùng chiêu, không nhặt đồ, không nói chuyện NPC, không qua cổng, không đả tọa |
| Cấm bay | trấn và khu an toàn, bí cảnh, tháp, đấu trường; bay tới ranh thì tự đáp ngoài ranh |

Phím đề xuất: `F`, và một nút trên điện thoại.

Hình (N phác ở #3691): cất cánh 0,96 giây, khớp vận 1 giây. Đáp dài 0,75 giây nhưng chân chạm đất ở khung 5/10 (~0,38 giây): khựng 0,4 giây rồi cho đi, đi thì cắt phần đuôi động tác. Bay cao 24 px; phi kiếm là hình riêng dưới chân, lúc bay ẩn kiếm cầm tay.

## 3. Va chạm khi bay

- Bỏ qua nước, vực, cây, đá, nhà, vật đặt tay; chỉ chặn ở mép bản đồ và vùng cấm bay.
- Client và máy chủ dùng chung một hàm trong `shared/` (chế độ bay của `moveWithCollision`), để đoán trước vẫn khớp. Vận cất cánh và khựng khi đáp đều đứng yên, nên lúc đổi tốc độ không bị giật.
- **Ô đáp được:** ô đi bộ được và nối với trấn, cộng các **đảo bay** khai báo riêng trên bản đồ. Máy chủ nhớ **điểm đáp được cuối cùng** đã bay qua.
- Rớt mạng, thoát, máy chủ lưu khi đang trên nước: lưu điểm đáp cuối. Vào lại thì đứng trên đất, không bay.
- `safeSpot` hiện đẩy mọi chỗ không đi bộ tới được về chỗ khác: phải chấp nhận đảo bay cho người từ Nguyên Anh.

## 4. Máy chủ kiểm tốc độ và gian lận

- Trạng thái bay do máy chủ giữ (`Player.fly`, đổi hiếm nên tốn rất ít byte). Client chỉ gửi ý định `fly {on}` qua `this.on(...)`.
- Client không gửi tốc độ hay toạ độ, nên không khai khống được. Ngân sách bước theo thời gian thật giữ nguyên.
- Gửi dồn hiện cho nhảy tối đa 10 bước. Khi bay là khoảng 200 px, đủ vượt tường vùng cấm: hạ còn 5 bước và kiểm vùng cấm từng bước.
- Test: đo quãng bay trong N giây với client gửi dồn; thử cất cánh khi giao chiến, trong trấn, dưới Nguyên Anh; đáp giữa biển.
- Hợp đồng `shared/` chỉ THÊM (hai phía cũ bỏ qua được) nên không tăng `PROTOCOL_VERSION`.
- Vũng của trùm nằm dưới đất: không trúng và không đánh rớt người bay; "đòn vùng" ở mục 5 là đòn đáp xuống một lần.

## 5. Chặn đường, PK, quái, trùm

- **Quái thường** không đuổi, không đánh người bay. Đang giao chiến thì không cất cánh được, nên không dùng bay để thoát.
- **Trúng đòn thì đáp:** chỉ đòn vùng của trùm (và trùm thế giới) trúng được người bay. Nếu dưới chân không đáp được thì về điểm đáp cuối, không được nhích tới trước.
- **Chặn đường:** nếu không tính quãng bay thì bay là né được; nếu tính đủ thì bay bị chặn dày gấp đôi. Đề xuất **tính nửa quãng** (tần suất theo phút như đi bộ). Trúng thì đáp rồi hiện hộp thoại; dưới chân không đáp được thì chưa tung.
- **Vùng ẩn, bẫy, kỳ ngộ, điểm hái** chỉ kích hoạt khi đang ở dưới đất.
- **PK thách đấu:** đang bay thì không thách, không nhận được. Nhận trận rồi thì cả trận không cất cánh được.
- **Đội:** người đang bay không nhận chia tu vi (tránh treo máy trên trời). Đồng đội dưới Nguyên Anh không lên được đảo bay: đảo không chứa việc bắt buộc của họ.

## 6. Cỡ bản đồ theo cảnh giới (mục 138.3)

| Cấp bản đồ | Cỡ (ô) | So với 128x112 | Đi bộ ngang | Bay ngang |
| --- | --- | --- | --- | --- |
| Dưới Nguyên Anh | mục 131 (160x160, 192x168) | 1,8–2,3 lần | 28–34 giây | không bay |
| Nguyên Anh, Hóa Thần | 288x252 | 5 lần | ~50 giây | ~25 giây |
| Luyện Hư trở lên, giới mới | 384x336 | 9 lần | ~62 giây | ~31 giây |

- Đất đi bộ giữ khoảng cỡ mục 131; phần thêm chủ yếu là biển mây, hư không, nước, đảo. Số quái không tăng theo diện tích.
- Nới bằng `core` như mục 131: phần cũ giữ nguyên vị trí, không hỏng hồ sơ. Chặn đường vẫn chỉ trong `core`.
- Hàn Giao Lĩnh lên trước ở 192x168, nới sau. Bảy bản đồ nêu ở mục 138.4 chờ thiết kế này.

## 7. Số đo máy yếu (bậc Thấp)

Hiện có (đo, Chrome giả lập 390x844, không phải điện thoại thật):

| Chỉ số | Bây giờ | Trần |
| --- | --- | --- |
| JS mỗi khung p95, CPU 4x / 6x (`HIEU_NANG_DI_DONG.md`) | 1,4–1,7 ms / 2,4 ms | 9 ms |
| Heap JS sau dọn rác, Kiếm Trạch 4x (`perf-scenery-results.json`) | 35,7 MB | chưa đặt |
| Bộ nhớ hình (ghi trong `perf-budget.json`) | ~47,75 MB | 48 MB |
| Dữ liệu bản đồ tải (`map-files`, #3665) | 49,8 KB | 48 KB (đã vượt) |

Chỗ sẽ đau khi bản đồ to (ước tính, **chưa đo**):

1. **Tilemap:** client dựng tilemap cho cả bản đồ, mỗi ô mỗi lớp một đối tượng. 288x252 với 3 lớp là khoảng 220 nghìn đối tượng, 384x336 khoảng 390 nghìn: có thể tốn hơn 100 MB. Phải **cắt mảnh, chỉ dựng quanh màn hình**.
2. **Tải:** phải **nạp dữ liệu theo từng bản đồ** (mục 138.5); không nâng trần.
3. **Nền:** khi bay, mảnh nền mới hiện nhanh gấp đôi, ghép nền tốn CPU hơn.
4. **Sơn Hà Đồ / bản đồ nhỏ** và tìm đường phải chịu được 9 lần số ô và hiểu đảo bay.
5. **Máy chủ:** bộ nhớ ô và kiểm nối đường tăng theo diện tích; chạy `bench` trước và sau.

**Tiêu chí đạt trước khi nới bản đồ thật** (đo bằng một bản đồ thử 384x336, bay ngang liên tục): bậc Thấp CPU 4x JS p95 <= 9 ms; bộ nhớ hình <= 48 MB; heap không tăng quá 20 MB so với bản đồ hiện tại; vào bản đồ không lâu hơn quá 1 giây. Nên thử thêm một điện thoại Android rẻ thật.

## 8. Thứ tự làm

1. Nạp dữ liệu theo từng bản đồ, cắt mảnh tilemap; đo trên bản đồ thử (tiêu chí mục 7).
2. `shared/`: luật bay, va chạm, đảo bay.
3. Máy chủ: trạng thái bay, chặn đường, PK, trùm, lưu.
4. Client: nút bay, hình (N), bản đồ nhỏ.
5. Nới từng bản đồ Nguyên Anh trở lên.

## 9. Câu hỏi cho bạn

1. Luật bay: **đã đồng ý** (mục 140). Các câu dưới A quyết theo đề xuất được, đổi luật đã chốt mới cần bạn.
2. Quái thường không đụng được người bay, chỉ đòn vùng của trùm đánh rớt. Được không, hay muốn có **quái bay** chặn trên trời (thêm nội dung và hình)?
3. Chặn đường khi bay: **(a)** tính nửa quãng, bị chặn thì đáp (đề xuất); **(b)** bay là né được hoàn toàn?
4. Cỡ 288x252 và 384x336 ổn chứ, hay muốn làm bản đồ thử rồi bay thử trước khi chốt? Đề xuất: bay thử trước.
5. Đảo chỉ bay mới tới nên có gì: kho báu / kỳ ngộ riêng (đề xuất), hay cả bãi quái và trùm?

## 10. Ngự vật (QUYET_DINH_M3 mục 147, 148)

Chọn được vật để ngự; phi kiếm là mặc định. Chốt rồi: danh sách đợt đầu (148.1), mọi vật **cùng tốc độ, cùng luật bay**, không cộng sức, không lợi thế PK, Nguyên Anh có sẵn phi kiếm, phi chu làm sau cùng. Còn lại trong mục này là đề xuất.

### 10.1 Dữ liệu: dùng lại tủ ngoại trang

Vật ngự chỉ là hình thức, đúng định nghĩa ngoại trang (mục 81), nên thêm một ô `mount` ("Vật ngự") vào `COSMETIC_SLOTS` thay vì dựng kho mới.

| Việc | Cách làm | Đã có sẵn |
| --- | --- | --- |
| Một vật = một dòng | `CosmeticDef` ở ô `mount`, thêm trường `ride: { pose, minRealm? }`; `pose` là `dung` / `ngoi` / `cuoi` | `id` bền, `code` không dùng lại |
| Phi kiếm | mã `0`, không cần dòng nào; hồ sơ cũ đọc ra `0` | luật "0 = trống" |
| Đang chọn vật nào | thêm `mount` vào CUỐI `LOOK_KEYS`, vào `CODE_LOOK_KEYS` và chế độ `wear` của `LOOK_MODE_KEYS` (thiếu `wear` thì `lookSet` bỏ qua im lặng); người khác thấy qua `Player.look` | không thêm trường state; chỉ tốn thêm khoảng 2 byte mỗi lần chuỗi được gửi |
| Đổi vật | `lookSet` (tủ đồ, miễn phí), đổi được cả khi đang bay và thấy ngay; Thợ Tóc không đụng ô này | kiểm sở hữu ở máy chủ |
| Sở hữu | `Soul.wardrobe` | giữ qua luân hồi |
| Cấp | cổng `grantCosmetic`; nguồn thành tựu đi đường riêng `withAchievementCosmetics` (10.4) | `/gm cosmetic` |

Hàm chung `mountOf(look, realm)` trong `shared/` trả vật cần VẼ: mã lạ (bên vẽ không có dòng đó) hoặc cảnh giới chưa đủ `minRealm` thì trả phi kiếm. Gỡ một vật là đặt `retired: true` như mọi ngoại trang: không ai nhận thêm, người đang dùng vẫn thấy. Chỉ ảnh hưởng hình, nên máy chủ bay (`flight.ts`) không đọc ô này.

Thêm vật mới: một dòng `COSMETICS` + một bộ hình theo `id`. Client chỉ nạp hình của vật đang thấy trên màn hình; chưa có hình thì vẽ phi kiếm. Chỉ thêm dòng khi hình đã được duyệt, để không ai nhận một vật vô hình. `PROTOCOL_VERSION` không đổi: client cũ bỏ phần thừa của chuỗi ngoại hình.

### 10.2 Cách kiếm (đề xuất)

Đợt đầu chỉ dùng nguồn thành tựu, vì đã chạy sẵn, và người đã đạt từ trước được cấp ngay. Id là thành tựu đang có trong `ACHIEVEMENTS`.

| Vật | Dáng | Thành tựu | Ý |
| --- | --- | --- | --- |
| Hồ lô | đứng | `dan_10` (mười lò đan) | luyện đan |
| Quạt ba tiêu | đứng | `phu_10` (mười lá phù) | vẽ phù |
| Cự bút | đứng | `phu_50` | vẽ phù bậc cao |
| Lá ngọc | đứng | `den_am_suong` | đi xa |
| Ô giấy | đứng | `den_han_van` | đi xa |
| Đài sen | ngồi | `kiep_3` | luân hồi |
| Cổ cầm | ngồi | `trum_han_1` | trùm |
| Cuộn tranh | ngồi | `thap_20` | tháp |
| Mây lành | ngồi | `sk_trum_5` | trùm thế giới |
| Bạch hạc | cưỡi | `trum_mang_5` | trùm |
| Hổ có cánh | cưỡi | `trum_yeu_1` | trùm |
| Giao long | cưỡi | `trum_giao_5`, `minRealm` Hóa Thần | trùm, cảnh giới cao |

Nguồn **kỳ ngộ** và chế tạo thẳng ra vật (mục 147.3) cần thêm đường cấp riêng: làm lát sau, khi đó đổi nguồn của một hai vật ở bảng trên (đổi nguồn không thu hồi vật đã có). Bán bằng tiền nạp: chưa làm, hỏi người dùng khi trình thiết kế nạp tiền.

### 10.3 Lưu qua luân hồi

- Sở hữu nằm ở linh hồn: đầu thai vẫn còn.
- Vật đang chọn nằm ở hồ sơ nhân vật như phần còn lại của ngoại hình: ngoại hình sống qua luân hồi (`applyRebirth` không đụng `look`), nên vật đang chọn giữ nguyên; kiếp mới tu tới Nguyên Anh bay lại thì dùng tiếp.

### 10.4 Cờ `NGU_KIEM`

- Cờ tắt: không cấp vật ngự nào (kể cả cấp bù), tủ đồ không hiện ô này. Bật cờ sau thì lần vào game kế tiếp cấp bù đủ.
- Phải chặn ở CẢ HAI đường cấp: `grantCosmetic` và `withAchievementCosmetics` (ghi thẳng vào kho, không qua cổng). Trong `WorldRoom` hai chỗ gọi hàm sau (dò trước, rồi cấp) dùng chung một điều kiện, nếu lệch thì mỗi lần cập nhật đều ghi kho thừa. Hàm chỉ nhận chân linh, nên chế độ `gm` phải truyền thêm "có phải GM không". Test ba ca: cờ tắt, `gm` với người thường, `gm` với GM.
- Cờ `gm`: chỉ tài khoản GM được cấp.

### 10.5 Phi chu (chỉ thiết kế, làm sau cùng)

Phi chu không phải ngoại trang: nó chở người khác nên cần trạng thái và luật riêng.

| Việc | Đề xuất |
| --- | --- |
| Ai lái | chủ thuyền (người cất), đủ Nguyên Anh; người khác chỉ ngồi, không điều khiển |
| Ai lên được | đồng đội trong tầm NPC, đang đứng đất, không giao chiến, bấm "Lên thuyền"; tối đa bằng cỡ đội |
| Người dưới Nguyên Anh | được đi nhờ tới chỗ đáp được nối với trấn; không xuống được đảo bay |
| Trong khi ngồi | như đang bay: không đánh, không nhặt, không bị quái thường đụng |
| Xuống | bấm "Xuống" khi thuyền ở chỗ đáp được |
| Chủ rớt mạng, thoát, qua cổng | thuyền về điểm đáp cuối, mọi người xuống tại đó |
| Khách rớt mạng | lưu điểm đáp cuối của thuyền, không lưu giữa biển |
| Đòn vùng trùm trúng thuyền | cả thuyền đáp; chỗ không đáp được thì về điểm đáp cuối |

Hình dùng phi chu của Vạn Kiếp (được phép, mục 147.2) nếu hợp phong cách, ghi nguồn theo quy tắc asset.

### 10.6 Thứ tự làm

1. `shared/`: ô `mount`, trường `ride`, `mountOf`, bộ kiểm dữ liệu. Chưa thêm dòng vật nào.
2. Máy chủ: chặn cấp khi cờ tắt.
3. I vẽ mẫu hồ lô, đài sen, bạch hạc; người dùng duyệt.
4. Client: vẽ vật theo `mountOf` (cả dáng ngồi, cưỡi), ô "Vật ngự" ở tủ đồ.
5. D / E thêm dòng `COSMETICS` cho từng vật đã duyệt hình.

### 10.7 Số đo ba vật mẫu NV-37..39 (#4041, 02/01/2027; chưa nối vào game)

**Kết luận: vừa trần ở bậc Thấp và Vừa, không phải nâng trần, nếu tờ của vật được xếp khít.** Xếp lưới như phi kiếm thì tờ bạch hạc rộng 4.745 px, quá cỡ hình 4.096 px mà nhiều điện thoại nhận. Ô 92x112 chỉ là ô của thẻ duyệt, game không dùng.

**Hình của vật** (bộ nhớ hình; hai lớp trước / sau, đủ bốn đoạn, năm hướng). Mười người cùng ngự một loại vật vẫn chỉ tốn một tờ, vì vật không nhuộm theo kiếm.

| Vật | Lưới như phi kiếm + vệt | Xếp khít + vệt | Tải (xếp khít + vệt) | Xếp khít, nửa số khung, bỏ vệt |
| --- | --- | --- | --- | --- |
| Hồ lô (đứng) | 1,44 MB | 0,52 MB | 11,0 KB | 0,30 MB |
| Đài sen (ngồi) | 2,01 MB | 0,96 MB | 16,9 KB | 0,40 MB |
| Bạch hạc (cưỡi) | 5,79 MB | 1,81 MB | 40,4 KB | 0,75 MB |
| Cả ba | 9,25 MB | 3,29 MB | 68,3 KB | 1,46 MB |
| Phi kiếm đang chạy | 0,78 MB mỗi màu kiếm + 0,67 MB vệt gió dùng chung | | 14,7 KB | |

**Tờ lớp của người** (bộ nhớ thường, kho giữ tối đa 24 MB, không phải bộ nhớ hình). Dáng đứng trên hồ lô dùng lại nguyên tờ ngự kiếm. Ngồi và cưỡi cần tờ mới cho mọi món đồ. Số trang ghép trên GPU cố định theo bậc nên không tăng.

| Dáng | Một người: tải / bộ nhớ (trung bình) | Mười người không trùng món, nặng nhất | Gói tăng (đủ 366 tờ) |
| --- | --- | --- | --- |
| Ngự kiếm (đang có) | 52,5 KB / 0,39 MB | 448 KB / 4,50 MB | đang có, 4,3 MB |
| Ngồi (đài sen) | 46,3 KB / 0,35 MB | 391 KB / 3,98 MB | +3,6 MB |
| Cưỡi (bạch hạc) | 48,7 KB / 0,40 MB | 411 KB / 4,47 MB | +3,8 MB |

**Ca xấu nhất của bộ nhớ hình** (`check:budget` trên `main` 3c7ef9336, cộng thêm số ở trên; là phép cộng, chưa đo trên máy thật):

| Trường hợp | Thấp (trần 48 MB) | Vừa (trần 80 MB) |
| --- | --- | --- |
| Trước #4045 (bộ kiểm chỉ đếm một màu kiếm) | 37,3 | 68,6 |
| Từ #4045: đủ sáu màu kiếm, là mức cao nhất khi chưa có vật mới | 41,2 | 72,5 |
| Sáu màu kiếm + ba vật mẫu, xếp khít | 44,4 | 75,8 |
| Như trên, bậc Thấp nửa số khung, bỏ vệt | 42,6 | không áp dụng |

**Khi nối vật bay vào game:**

1. Xếp khít tờ của vật, mỗi vật một tờ, chỉ tải khi có người ngự nó. Bậc Thấp lấy tờ nửa số khung, bỏ vệt: cánh hạc còn 4 khung nên phải xem lại hình trước khi chốt.
2. **A đã chốt (#4045):** giữ tối đa **3 tờ vật** (ngoài phi kiếm) cùng lúc, vật của chính mình được ưu tiên; quá trần thì người đó vẽ bằng phi kiếm với dáng đứng ngự kiếm. Số 3 xét lại nếu số đo lúc nối cho phép. Ba vật nặng như hạc là khoảng 5,4 MB: Thấp 46,6, Vừa 77,9, vẫn trong trần.
3. **Đã làm (#4045):** sáu màu phi kiếm (`MAX_COLORS`) là trần cứng. Hết chỗ thì người khác mượn một màu đang có, kiếm của mình luôn đúng màu, có chỗ trống thì người mượn lấy lại màu của họ. `check:budget` đếm đủ sáu màu.
4. Thẻ duyệt chưa có đoạn lơ lửng của ba vật; số trên đã tính đoạn này.

Chưa tính: mã client (tổng JS khoảng 610 / 624 KB từ #4036), bảng chỗ đặt từng ô, và phần `anchors.json` cho hai dáng mới (phần ngự kiếm hiện chiếm khoảng 2,7 KB nén).

**Lệnh đo:** `node client/scripts/avatar/do-ngu-vat.mjs vat` (hình của vật) và `... nguoi kiem|thien|cuoi` (tờ lớp của người), mỗi lệnh dưới một phút. Đối chiếu cách đo: dựng lại tờ ngự kiếm thì 364 / 366 tờ trùng từng byte với tệp trong game; hai tờ còn lại là áo 49, có nét vẽ tuỳ tên động tác.
