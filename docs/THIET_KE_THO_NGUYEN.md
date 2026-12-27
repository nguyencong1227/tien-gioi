# Thiết kế thọ nguyên và đoạt xá (QUYET_DINH_M3 mục 118)

Trạng thái: **đợt 1 chờ review rồi làm**; **đợt 2, đợt 3 và phần đoạt xá chờ người dùng xem, CHƯA viết mã**. Số liệu đợt 2, 3 chốt sau khi có số đo đợt 1.

Đánh dấu: **[CHỐT]** là luật người dùng đã chốt (mục 118 phần A). **[ĐỀ XUẤT]** là phần A (Dev A) thêm, sửa được. **[CHỜ DUYỆT]** là ý người dùng chưa duyệt.

Liên quan: số đo giờ mỗi cảnh giới `docs/THO_NGUYEN_SO_DO.md` (#3340), chữ nguồn `docs/THO_NGUYEN_NGUON.md` (#3341).

## 1. Luật chung [CHỐT]

| Cảnh giới | Thọ tối đa (năm) |
| --- | --- |
| Phàm Nhân | 70 |
| Luyện Khí | 120 |
| Trúc Cơ | 280 |
| Kim Đan | 550 |
| Nguyên Anh | 1.100 |
| Hóa Thần | 2.200 |
| Luyện Hư trở lên | không chết già; chịu thiên kiếp định kỳ (đợt 3) |

- Tốc độ trôi: người chơi có khoảng 3 lần thời gian cần để lên cảnh giới kế.
- Tuổi KHÔNG trôi khi ở trong trấn, thoát game, rớt mạng.
- Đoạt xá chỉ là kỳ ngộ / nội dung. Người chơi không tự đoạt xá để sống lại, không hút thọ người khác. "Chết = mất kiếp" giữ nguyên.

## 2. Đếm tuổi

### 2.1. Đơn vị
Lưu **tuổi**, không lưu thời gian: tốc độ trôi khác nhau theo cảnh giới, lưu thời gian rồi quy đổi thì đột phá xong tuổi đổi ngược.

`LifeCounters` (đã lưu cùng nhân vật, đã đặt lại khi mất kiếp) thêm:
- `ageMy`: số phần nghìn năm đã trôi kể từ tuổi khởi đầu. Tuổi hiển thị = `START_AGE + floor(ageMy / 1000)`.
- `outMs`: mảng theo cảnh giới, thời gian ở ngoài trấn (để đo đợt 1 và chỉnh tốc độ).

`START_AGE` = 16 [ĐỀ XUẤT]. Nhân vật cũ không có trường thì bằng 0 (bắt đầu từ 16 lúc tính năng lên, không tính ngược) [CHỐT]. Đọc từ tệp lưu qua `sanitizeLife`.

### 2.2. Khi nào tuổi trôi
Cộng trong `tickWorld`, cạnh `c.life.playMs`, nên chết, Hoàng Tuyền, hồn lìa xác đã bị loại sẵn. Thêm điều kiện `!world.map.inSafe(x, y)`:
- `inSafe` gồm trấn và vùng quanh cổng dịch chuyển [ĐỀ XUẤT: coi cổng như trấn].
- Bí cảnh, Vô Nhai Uyên, đấu trường chặn đường, vùng ẩn, thách đấu: tính là ngoài trấn.
- Đứng treo máy ngoài trấn vẫn già [ĐỀ XUẤT: đúng tinh thần "trong trấn mới dừng"; giao diện phải nói rõ].

### 2.3. Tốc độ
Phút ngoài trấn cho một năm ở cảnh giới r:

`phút_mỗi_năm(r) = max(3 × H_r, SÀN_r) × 60 / (Thọ_r − Thọ_{r−1})`, với `Thọ_{−1} = START_AGE`.

`H_r` là số giờ ngoài trấn cần để qua cảnh giới r (#3340). Chia cho phần thọ TĂNG THÊM nên người lên cảnh giới r ở tuổi muộn nhất (đúng `Thọ_{r−1}`) vẫn còn đủ `3 × H_r`; lên sớm thì dư thêm.

`SÀN_r` [ĐỀ XUẤT]: Phàm Nhân 30 giờ, Luyện Khí 20 giờ. Hai cảnh giới đầu qua rất nhanh, `3 × H_r` chỉ vài giờ sẽ giết người mới.

Bảng nằm ở `shared/src/tho-nguyen.ts`. Trước khi có số đo, dùng số tạm: đợt 1 không có hậu quả nên sai số tạm không hại ai.

### 2.4. Cờ máy chủ
`THO_NGUYEN = off | show | full`, mặc định `off`.
- `off`: không đếm, không gửi, không hiện.
- `show` (đợt 1): đếm, hiện tuổi, tóc bạc, ghi số đo. KHÔNG hậu quả.
- `full` (đợt 2 trở đi): bật suy lão. Trước đợt 2 coi như `show`.

Tắt cờ thì tuổi giữ nguyên trong tệp, không mất. Bật ở bản thật cần người dùng đồng ý riêng [CHỐT].

### 2.5. Dữ liệu gửi đi
- Chủ nhân vật: tin nhắn riêng `{age, max, stage}`, chỉ gửi khi một trong ba số đổi.
- Người khác: một trường `Player.grey` (uint8, 0..3), đổi rất hiếm. Không đưa tuổi chính xác vào state chung.
- Mức tóc bạc theo `tuổi / Thọ_r` [ĐỀ XUẤT]: dưới 60% là 0, 60% là 1, 75% là 2, 90% là 3. Lên cảnh giới thì tóc đen lại.
- Luyện Hư trở lên: hiện tuổi, không hiện thọ tối đa, tóc theo mức 0.
- Cách vẽ: không thêm tệp hình; bạc dần theo sắc của dải màu `hair` lúc ghép (mức 1 sắc sáng, mức 2 thêm sắc gốc, mức 3 gần trắng; viền mực ngả xám đá từ mức 2 vì lọn tóc buông của nhiều kiểu vẽ toàn bằng viền), râu và lông mày bạc theo, phủ mọi kiểu tóc và hướng.
- Người chọn sẵn màu bạc / bạch phát gần như không thấy bạc thêm: chấp nhận, tuổi vẫn hiện bằng số.
- Chỗ xem trước ngoại hình (tủ đồ, cửa hàng, thợ tóc) hiện màu tóc gốc; chỉ nhân vật trong cảnh mới bạc.

## 3. Đợt 1: hiện và đo (làm ngay sau review)

| Lát | Việc | Giao | Phụ thuộc |
| --- | --- | --- | --- |
| 1 | `shared/src/tho-nguyen.ts`: bảng thọ, `START_AGE`, sàn, tốc độ tạm, hàm tuổi / mức tóc, kiểu tin nhắn. PR chỉ `shared/`, có test | E | không |
| 2 | Máy chủ: cờ, `ageMy` + `outMs`, đếm trong tick, tin nhắn, `Player.grey`, audit, test, bench trước / sau | E | lát 1 |
| 3 | Client: tuổi / thọ trong bảng nhân vật, ghi chú "tuổi không trôi trong trấn" | G | lát 1, 2 |
| 4 | Hình tóc bạc 3 mức bằng mã cho mọi kiểu tóc đang giữ; ảnh mẫu cho người dùng duyệt TRƯỚC khi nối | M | lát 1 |
| 4b | Sau khi người dùng duyệt ảnh: nối `Player.grey` vào phần ghép nhân vật VÀ vào `avatarLookKey` (quên khoá thì hai người cùng ngoại hình khác mức bạc dùng chung hình), có test | M | lát 2, 4 |
| 5 | Script đọc tệp lưu + nhật ký kiểm toán: phân bố `outMs`, tuổi theo cảnh giới, tỉ lệ thời gian trong trấn | H | lát 2 |

Số đo (lát 2): sự kiện `life.realm` lúc đột phá thành công và lúc mất kiếp: cảnh giới, `outMs` của cảnh giới đó, `playMs`, tuổi. Không ghi tên mới ngoài những gì audit đang ghi.

Chạy 1 đến 2 tuần trên bản thật rồi mới chốt bảng tốc độ.

Xong đợt 1 khi: cờ `off` thì byte/tick và hành vi y như cũ (bench + test); đứng trong trấn, thoát, rớt mạng không cộng tuổi (test có đột biến); mất kiếp thì tuổi về 16; nhân vật cũ nạp lên được.

## 4. Đợt 2: diên thọ, suy lão, bế tử quan, tọa hóa (CHƯA viết mã)

### 4.1. Suy lão 5 nấc [CHỐT khung, ĐỀ XUẤT số]
Tên theo thiên nhân ngũ suy, chữ cụ thể lấy từ #3341. Tuổi chạm `Thọ_r` thì vào nấc 1; mỗi 1 giờ ngoài trấn lên một nấc. Mỗi nấc giảm 6% khí huyết, linh lực, công (nấc 5: giảm 30%). Hết nấc 5 thì tọa hóa thường (như chết: mất kiếp).

Không bao giờ chết đột ngột:
- Chuyển nấc và tọa hóa chỉ áp khi KHÔNG giao chiến, không trong bí cảnh / tháp / thách đấu / hộp thoại chặn đường; đang bận thì hoãn tới lúc xong.
- Trước tọa hóa 30 và 5 phút báo rõ trên màn hình.
- Về trấn là dừng được, để tính đường.

### 4.2. Ba lối ra [CHỐT]
1. **Đan / linh quả diên thọ.** Trần cộng thêm mỗi cảnh giới 20% `Thọ_r`; viên thứ n được `gốc × 0,7^(n−1)` [ĐỀ XUẤT]. Đếm trong kiếp. Xét lại các đan đã bỏ phần thọ nguyên ở `docs/NGHE_NHO_NGUON.md`.
2. **Bế tử quan.** Chỉ mở khi đã suy lão. Điều kiện y như đột phá thường (bậc cuối, tu vi đầy) nên không nhảy cóc được. Xác suất = đột phá thường + 0,15, trần 0,95. Bại là tọa hóa. Trong lúc suy lão, đột phá thường vẫn dùng được nhưng mỗi nấc trừ 0,05. Người chưa ở bậc cuối không có lối này.
3. **Chuỗi nhiệm vụ cuối đời rồi tọa hóa viên mãn.** Duyên × 1,3 [ĐỀ XUẤT; kiểm Duyên / giờ bằng `can-bang` để không thành cách cày].

### 4.3. Truyền thừa cho tông môn, chặn lạm dụng bằng nhân vật phụ [ĐỀ XUẤT]
- Chỉ khi viên mãn, kiếp đã đạt Kim Đan trở lên, đã ở tông từ 14 ngày.
- Mỗi linh hồn để lại một lần cho mỗi tông; mỗi tông nhận tối đa 1 truyền thừa mỗi tuần; ở chế độ tài khoản thì tính theo tài khoản.
- Phần thưởng gắn người nhận, không giao dịch, không quy ra Linh thạch; người để lại không nhận được của chính mình.
- Ghi sổ TRƯỚC khi trao (mất hơn nhân đôi).

### 4.4. Người mới Phàm Nhân [ĐỀ XUẤT, cần người dùng quyết]
Phàm Nhân vẫn tính tuổi và có thọ 70, nhưng suy lão dừng ở nấc 3 và KHÔNG tọa hóa. Cùng với sàn 30 giờ, người mới không bao giờ mất nhân vật vì già.

## 5. Đợt 3: đốt thọ, thiên kiếp định kỳ, vùng hao thọ (CHƯA viết mã)

- **Đốt thọ [CHỐT khung]:** huyết độn thoát chết, bộc phát khi đánh trùm, đổi thọ lấy thuần thục chiêu / nghề. Cấm trong thách đấu. [ĐỀ XUẤT] giá tính theo % `Thọ_r` (huyết độn 10%, bộc phát 3%); không đốt được nếu sẽ vượt thọ; huyết độn có hồi chiêu và phải bấm, không tự chạy. Từ Luyện Hư (không chết già) giá đổi thành suy yếu có hạn.
- **Thiên kiếp định kỳ [CHỐT khung]:** [ĐỀ XUẤT] mỗi 20 giờ ngoài trấn mở một cửa sổ 5 giờ chơi để tự chọn lúc độ; hết cửa sổ thì tự giáng khi rảnh. Mỗi lần khó thêm, có trần. Thua: suy yếu 30 phút và tụt một bậc nhỏ, KHÔNG mất kiếp.
- **Tụt bậc ở bậc thấp nhất Luyện Hư:** không tụt xuống Hóa Thần (sẽ lôi người chơi về luật chết già). Chỉ suy yếu và mất tu vi đang có trong thanh.
- **Vùng hao thọ [CHỐT khung]:** [ĐỀ XUẤT] trong vùng già nhanh gấp 3, có cảnh báo trước khi vào, có linh dược hiếm chỉ mọc ở đó.

## 6. Đoạt xá [CHỜ DUYỆT từng ý]

Luật cứng [CHỐT]: chỉ là kỳ ngộ / nội dung; thua không bao giờ mất kiếp; không thêm chỉ số thần thức / đạo tâm.

| Mã | Ý | A đánh giá | Cỡ |
| --- | --- | --- | --- |
| DX-1 | Ba sự kiện sẵn của Vạn Kiếp (Nguyên Anh đoạt xá, lão quái đoạt xá, đoạt xá) và chuỗi tàn hồn trong nhẫn, dùng nguyên văn | làm trước | nhỏ |
| DX-2 | Giằng co trong thức hải: phòng riêng, đánh tàn hồn mang hình mình. Thắng được tu vi / tàn thiên; thua hao thọ + suy yếu | làm, sau DX-1 | vừa (tái dùng phòng tạm của bí cảnh) |
| DX-3 | Dấu hiệu báo trước (khen căn cốt, tặng đan quý, mời đêm); để ý thì tránh hoặc gài thế | làm cùng DX-1 | nhỏ |
| DX-4 | NPC quen bị đoạt xá: đổi tính; điều tra rồi trục hồn | làm một chuỗi mẫu | vừa |
| DX-5 | Trùm gục, hồn bay tìm xác gần đó; không chặn kịp thì đánh thêm hồi; mỗi hồn một lần | cân nhắc: đụng cân bằng và thưởng trùm, thử ở một trùm | vừa |
| DX-6 | Kẻ thù truyền kiếp nhận ra chân linh, trở lại ở kiếp sau | hay, để sau: cần lưu trong chân linh | lớn |
| DX-7 | Xác kiếp trước (chết bất đắc kỳ tử) bị chiếm thành trùm riêng; không lấy lại đồ cũ | hay, để sau cùng | lớn |
| DX-8 | Trấn hồn phù (nghề chế phù) đỡ một lần bị nhập hồn | làm cùng DX-2 | nhỏ |

Thứ tự đề xuất: (DX-1, DX-3) rồi (DX-2, DX-8), DX-4, DX-5 thử, DX-6, DX-7.

Nguồn: chữ Vạn Kiếp dùng được (ghi `docs/NGUON_NOI_DUNG.md`); truyện khác chỉ lấy ý chung của thể loại [CHỐT].

## 7. Câu cần người dùng quyết (trước đợt 2)
1. Phàm Nhân không tọa hóa (mục 4.4): được không?
2. Đứng treo máy ngoài trấn vẫn già (mục 2.2): giữ hay thêm "đứng yên quá lâu thì dừng tính"?
3. Hết nấc 5 chưa làm gì thì tọa hóa (mục 4.1), hay giữ mãi ở nấc 5 không chết?
4. Đoạt xá: chọn mã DX nào.
