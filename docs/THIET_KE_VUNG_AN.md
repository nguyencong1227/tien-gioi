# Thiết kế vùng ẩn truyền thừa: phần kỹ thuật (bản nháp)

Nguồn: `QUYET_DINH_M3` mục 96.6 và 98.1. Khảo sát truyện và chọn vùng mẫu ở `docs/VUNG_AN.md` (#2655, G / E).
Tài liệu này chỉ chốt CƠ CHẾ; vùng nào, điều kiện gì, thưởng gì điền sau khi có khảo sát. Chưa đổi mã.

## 1. Yêu cầu
- Vô tình đi vào mới gặp: không dấu trên bản đồ nhỏ, không chỉ đường, không NPC nói thẳng.
- Chết trong vùng ẩn MẤT KIẾP; rớt mạng vẫn chờ 90 giây.
- Có dấu hiệu nguy hiểm trước phần chết người. Làm 1-2 vùng mẫu cho người dùng xem trước.

## 2. Giữ bí mật
Repo đang CÔNG KHAI và client dựng được mọi bản đồ từ `shared/`, nên toạ độ lối vào không được nằm trong mã.
- Máy chủ giữ cho mỗi vùng một danh sách chỗ ứng viên (`server/src/hidden/`, không vào bundle client).
- Chỗ đang mở = `HMAC(HIDDEN_ZONE_SECRET, zoneId + kỳ)` chọn một ứng viên. `HIDDEN_ZONE_SECRET` là biến môi trường, không vào git hay log. Thiếu biến thì tính năng TẮT.
- Giới hạn còn lại: người đọc repo biết các chỗ ứng viên và loại điều kiện, không biết chỗ nào đang mở. Bố cục bên trong vùng cũng đọc được từ `shared/`. Chấp nhận.

## 3. Bản đồ
- `MapDef.kind = "hidden"`, nằm ở `HIDDEN_MAPS` (không ở `MAPS`: không hiện trong danh sách bản đồ, không có cổng từ ngoài vào).
- Mỗi vùng một phòng sống như bản đồ thường (`roomNameOf`), nhiều người cùng tìm ra thì gặp nhau. Không dùng phòng tạm kiểu bí cảnh, nên nối lại, lưu nhân vật và chết giữ nguyên đường cũ.
- Phần đầu vùng là khu an toàn (`town`), ranh giới sang phần nguy hiểm nhìn thấy được; máy chủ báo một lời cảnh báo khi bước qua lần đầu.

## 4. Vào và ra
- Không có tin nhắn mới từ client. `systems/hidden-zone.ts` kiểm vị trí người chơi theo nhịp (không phải mỗi tick), chỉ ở bản đồ có vùng; không ghi state (patch 0 byte), không gọi `Math.random` (mốc bench).
- Đủ điều kiện (cảnh giới, khung giờ, vật mang theo...: chốt theo khảo sát) và đứng đúng chỗ thì máy chủ tự chuyển bằng đường `travelTo` sẵn có. Đang thách đấu hoặc vừa bị đánh thì không chuyển. Thiếu điều kiện thì IM LẶNG.
- Bản lưu thêm `hiddenReturn {mapId, x, y}`, nạp qua hàm làm sạch. Lối ra cũng do máy chủ tự phát hiện (một điểm + bán kính trong vùng, `HiddenZoneDef.exit`; không dùng `travel {portalId}` vì cổng có đích cố định).
- Chống vòng lặp: điểm vào / ra chỉ kích hoạt khi người đó đã ở NGOÀI bán kính trước đó. Ra khỏi vùng là đứng đúng chỗ lối vào, phải bước ra rồi vào lại mới được chuyển tiếp.
- Lối ra trong vùng đưa về đúng chỗ đó; hỏng hoặc thiếu thì về trấn Lạc Hà. Lối ra không phụ thuộc kỳ hay khoá bí mật, nên không ai bị kẹt.

## 5. Chết, rớt mạng, thưởng
- Gục: đi `hurtPlayer` -> `beginLimbo` như ngoài bản đồ; KHÔNG rẽ như `dungeonFall`. Cần test ghim.
- Rớt mạng: `allowReconnection` 90 giây như cũ.
- Truyền thừa: mỗi linh hồn nhận một lần mỗi vùng; ghi sổ (`Soul.heritage`) TRƯỚC khi trao (mất hơn nhân đôi). Điểm nhận và thưởng ở `HiddenZoneDef.heritage` (máy chủ tự phát hiện).

## 6. Chống lộ qua giao diện
- Client không vẽ bản đồ nhỏ khi `kind === "hidden"`.
- Danh sách đội và thành viên tông môn trực tuyến: máy chủ gửi `mapId` là `"?"` (và toạ độ 0 ở đội) thay cho người đang ở vùng ẩn mà người xem KHÔNG ở cùng phòng; client tra không ra nên hiện nhãn "không rõ" sẵn có.
- Nhật ký kiểm toán ghi sự kiện vào vùng (không ghi khoá bí mật).

## 7. Chia PR (sau khi chốt vùng mẫu)
1. `shared/`: `kind: "hidden"`, `HIDDEN_MAPS`, `getMap` (một dev khác review).
2. Server: phát hiện, chuyển vào / ra, sổ thưởng, test.
3. Client: ẩn bản đồ nhỏ, tên nơi.
4. Nội dung và bố cục vùng mẫu (E / G), cảnh quan (J).

## 8. Việc người dùng cần làm trước khi bật bản chạy thật
Đặt `HIDDEN_ZONE_SECRET` (chuỗi ngẫu nhiên) trong cấu hình bản thật.
