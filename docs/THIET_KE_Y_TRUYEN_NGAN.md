# Thiết kế ngắn: T1, T3, K1, N1, D1

> QUYET_DINH_M3 mục 137.2. Dev K viết, A review, người dùng chốt trước khi viết mã. Mọi con số là đề xuất, chờ mô phỏng. Không ý nào cộng sức cho PK; chết vẫn mất kiếp.

## T1. Nút thắt theo công pháp

**Ý:** mỗi lần đột phá cảnh giới lớn, người chơi vướng một "nút thắt" tuỳ lối tu, gỡ xong mới bấm Đột phá được.

- **Loại nút:** theo công pháp đang gắn nhiều nhất:
  - *Khí hải* (thiên chiêu diện rộng): đả tọa đủ thời gian ở chỗ linh khí dày.
  - *Kinh mạch* (thiên cận chiến, di chuyển): hạ một số quái cùng bậc bằng đòn gần.
  - *Thức hải* (thiên khống chế, trận): giải một biến cố kỳ ngộ hoặc chế một món.
- **Áp dụng:** từ Trúc Cơ lên Kim Đan trở đi, để người mới không vướng. Nhân vật đang chơi chỉ gặp ở lần đột phá **sau** khi bật.
- **Không đổi:** xác suất đột phá, đan hộ đạo, chỉ số.
- **Máy chủ:** một trường tiến độ trong hồ sơ nhân vật; `breakthrough` kiểm thêm. Cờ `NUT_THAT`, mặc định tắt.
- **Rủi ro:** kéo dài thời gian lên cấp; giữ mỗi nút dưới 10 phút và mô phỏng lại.
- **Cỡ:** vừa.

**Hỏi:** (1) nút tính theo công pháp đang gắn (đề xuất) hay người chơi tự chọn? (2) Mỗi nút khoảng 10 phút có quá dài không?

## T3. Hoá phàm trước Hóa Thần

**Ý:** muốn từ Nguyên Anh lên Hóa Thần phải sống như người thường một đoạn.

- **Luồng:** NPC ở trấn mở "đời phàm": chọn **ba trong sáu** việc thường (gánh nước, bốc thuốc, đưa thư, dạy trẻ, sửa cầu, đưa đò). Mỗi việc là nhiệm vụ ngắn đi và nói chuyện, tổng khoảng 20 phút.
- **Trong khi làm:** vẫn đánh được nếu muốn; ra chiến đấu chỉ làm tạm dừng việc, không mất tiến độ.
- **Kết quả:** mở quyền đột phá; chọn một câu "ngộ" thành danh hiệu (chỉ trang trí).
- **Kiếp sau:** làm lại, được chọn việc khác. Không bỏ qua bằng Duyên.
- **Máy chủ:** dùng hệ nhiệm vụ sẵn có cộng một điều kiện đột phá. Cờ `HOA_PHAM`.
- **Rủi ro:** người chơi thấy là việc vặt; lời thoại phải hay, quãng đi lại ngắn.
- **Cỡ:** vừa (chủ yếu là nội dung).

**Hỏi:** (1) khoảng 20 phút được không? (2) Có bắt làm lại ở mỗi kiếp không (đề xuất: có)?

## K1. Dòng họ nhiều đời

**Ý:** các kiếp của một chân linh nối thành một dòng họ; đời sau gặp dấu vết đời trước.

- **Lập họ:** ở lần đầu thai đầu tiên, chọn họ từ danh sách có sẵn (không gõ chữ tự do).
- **Gia phả:** mỗi kiếp một dòng: cảnh giới cao nhất, thời gian sống, nơi ngã xuống. Chân linh đã có `history` (20 kiếp gần nhất), thêm nơi ngã.
- **Hậu nhân:** một NPC ở Lạc Hà nhận ra người cùng họ, kể lại đời trước; mỗi kiếp tặng một lần món kỷ niệm (hình dáng, danh hiệu; không chỉ số, không Linh thạch).
- **Không trùng:** Tam Sinh Thạch giữ nguyên vai trò mở khoá bằng Duyên.
- **Máy chủ:** thêm trường vào chân linh (qua `sanitizeSoul`), gửi riêng cho chủ. Cờ `DONG_HO`.
- **Rủi ro:** thấp. Chết vẫn mất kiếp; không mang sức mạnh.
- **Cỡ:** vừa.

**Hỏi:** (1) người khác có được xem gia phả của mình không (đề xuất: không)? (2) Quà hậu nhân chỉ là trang trí như trên có đủ không?

## N1. Lệnh bài bí cảnh

**Ý:** thỉnh thoảng nhặt được lệnh bài mở một lượt bí cảnh đặc biệt ngoài lượt ngày.

- **Nguồn:** rơi rất hiếm từ trùm vùng, hoặc từ kỳ ngộ. Giữ tối đa **một** cái; không mua bán, không chuyển cho ai.
- **Dùng:** đội trưởng mở ở cổng bí cảnh; cả đội vào; lệnh bài mất khi trận bắt đầu.
- **Bên trong:** bí cảnh hiện có với một biến thể (đổi quái, thêm một trùm); gục không mất kiếp như bí cảnh thường.
- **Thưởng:** bằng một lượt thường cộng một món hiếm hơn; mỗi người tối đa một lượt lệnh bài mỗi ngày (kể cả người đi ké).
- **Máy chủ:** dùng sổ run và phòng tạm của `dungeon`; thêm loại vật phẩm và biến thể. Cờ `LENH_BAI`.
- **Rủi ro:** thêm nguồn đồ và tiền; đo bằng `can-bang` trước khi chốt tỉ lệ rơi.
- **Cỡ:** vừa.

**Hỏi:** (1) người đi cùng có được thưởng đủ như chủ lệnh bài không (đề xuất: có, vẫn tính trần ngày)? (2) Lệnh bài có mất khi luân hồi không (đề xuất: mất)?

## D1. Ảo cảnh luyện chiêu

**Ý:** một phòng riêng để thử chiêu và phối chiêu, gục không sao, không có thưởng.

- **Vào:** NPC ở trấn; phòng một người, ra lúc nào cũng được.
- **Bên trong:** cọc gỗ đứng yên và vài loại quái theo bậc chọn được (tới bậc của mình); bảng sát thương mỗi giây.
- **Không có:** tu vi, đồ, Linh thạch, nhiệm vụ, thành tựu. Không dùng đan và vật phẩm tiêu hao bên trong, nên không mất gì.
- **Gục:** đứng dậy tại chỗ, không Hoàng Tuyền (nhánh riêng chạy trước `beginLimbo`, như `dungeonFall`).
- **Máy chủ:** phòng tạm như bí cảnh; giới hạn số ảo cảnh mở cùng lúc để giữ RAM. Không lưu vị trí trong phòng. Cờ `AO_CANH`.
- **Rủi ro:** làm sai nhánh gục có thể cho né cái chết thật; phải có test luật cứng. Vào từ trấn nên không dùng để chạy trốn.
- **Cỡ:** vừa.

**Hỏi:** (1) có cho hai người cùng vào để thử phối chiêu không (đề xuất: đợt đầu chỉ một người)? (2) Có cần bảng sát thương không?
