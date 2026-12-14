# Thiết kế bản thử 3D low-poly (Lạc Hà Trấn) — ĐÃ HUỶ

> **ĐÃ HUỶ theo `QUYET_DINH_M3.md` mục 79 (03/12/2026 ~11:40):** người dùng quyết định KHÔNG làm bản thử 3D, không thêm Three.js; game giữ 2D trên Phaser và Dev I chỉ tự vẽ lại đồ hoạ 2D cho đẹp hơn (quy tắc ở `docs/THIET_KE_DO_HOA_TU_LAM.md`). PR lát 3D-1 (#1824) đã đóng KHÔNG merge, các issue #1815-#1819 đã đóng. Tài liệu dưới đây chỉ còn để tham khảo, KHÔNG phải kế hoạch hiện hành.

> Nguồn yêu cầu: `QUYET_DINH_M3.md` mục 78 (03/12/2026). Người làm: Dev I (đồ hoạ). Đây là BẢN THỬ để người dùng so với bản 2D rồi mới quyết; **chưa đưa lên bản chạy thật**.

## 1. Mục tiêu và giới hạn

| Hạng mục       | Mục tiêu                                                                                                                 |
| -------------- | ------------------------------------------------------------------------------------------------------------------------ |
| Phạm vi        | MỘT bản đồ: Lạc Hà Trấn (`DEFAULT_MAP`), đi lại, thấy người khác và quái, đánh thường                                    |
| Máy chủ        | Dùng chung máy chủ Colyseus hiện có, KHÔNG đổi `shared/`, không đổi giao thức, không thêm tin nhắn                       |
| Hình           | Mọi mô hình dựng bằng code (hình khối, màu phẳng theo đỉnh, shader mây / sương / nước); không ảnh, không mô hình tải về  |
| Dung lượng tải | Toàn bộ trang 3D dưới 3 MB (đích thực tế: dưới 400 KiB gzip vì không có ảnh)                                             |
| Hiệu năng      | 60 khung hình / giây trên điện thoại tầm trung (đo bằng Chrome giảm tốc CPU 4x như `perf:mobile`; Dev C đo trên máy thật) |
| Bản 2D         | Giữ nguyên: không đổi `index.html`, `WorldScene`, ngân sách `perf-budget.json`, gói `client/dist`                        |

## 2. Cách ly khỏi bản 2D

- Mã nằm riêng ở `client/src/three/`, trang riêng `client/3d.html`.
- Build riêng: `client/vite.3d.config.ts`, ra `client/dist-3d/` (không nằm trong `client/dist`, không vào ảnh Docker, PWA hay APK). Lệnh: `npm run dev:3d -w client`, `npm run build:3d -w client`.
- Thư viện: `three` (MIT, ghim đúng phiên bản), chỉ nhập các lớp dùng tới để tree-shaking cắt phần còn lại. Không thêm thư viện nào khác (không bộ nạp glTF, không bộ vật lý).
- Trang 3D chỉ NHẬP từ `shared/` và các module client thuần logic đã có test (`connection.ts`, dự đoán di chuyển); không nhập Phaser.
- Ngân sách riêng `client/perf-budget-3d.json` + kiểm `check:budget:3d` (tổng `dist-3d` dưới 3 MB, JS gzip có trần đo thật x 1,10).

## 3. Quy đổi thế giới 2D sang 3D

Máy chủ vẫn mô phỏng trên mặt phẳng điểm ảnh (`x`, `y`). Bản 3D chỉ là cách VẼ khác:

- `x` (px) -> trục X, `y` (px) -> trục Z, 1 ô (`TILE` = 32 px) = 1 đơn vị 3D. Độ cao (trục Y) chỉ để nhìn, không ảnh hưởng va chạm.
- Va chạm, tốc độ, dự đoán di chuyển: vẫn `GameMap.moveWithCollision` của `shared/`, client gửi `input {seq, dx, dy}` mỗi 50 ms như bản 2D.
- Camera: phối cảnh, nghiêng khoảng 50 độ nhìn từ phía nam, bám theo nhân vật, KHÔNG xoay (phím W vẫn là "lên màn hình" = `dy = -1`, nên điều khiển và d-pad giữ nguyên nghĩa).
- Người khác vẽ theo `px` / `py` (như quy tắc hiệu năng trong `AGENTS.md`), nội suy giữa hai lần cập nhật.

## 4. Dựng cảnh bằng code

| Thành phần            | Cách dựng                                                                                                                                  |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| Địa hình              | MỘT lưới gộp từ `GameMap.tiles` (96 x 96 ô), màu theo đỉnh theo loại ô, nhấp nhô nhẹ bằng nhiễu có seed; nước hạ thấp, đá lát trấn phẳng   |
| Cây, đá, bụi          | `InstancedMesh` (mỗi loại một lần vẽ): thân trụ + tán nón / khối cầu ít mặt; cây và tán là MỘT mô hình nên không còn lỗi hở thân - tán     |
| Nhà trong trấn        | Khối hộp + mái cong (đùn từ đường cong), cổng trấn, đèn lồng; gộp hình tĩnh thành ít lưới                                                  |
| Nước                  | Mặt phẳng + shader gợn sóng theo thời gian (không ảnh)                                                                                     |
| Mây / sương           | Sương theo khoảng cách (`Fog`) + vài lớp mây shader trôi ở rìa bản đồ                                                                      |
| Nhân vật, quái        | Hình khối ghép (đầu, thân, tay chân), hoạt ảnh bằng xoay khớp theo thời gian; màu theo cảnh giới / loại quái                               |
| Bóng                  | Bóng tròn mờ dưới chân (không dùng shadow map)                                                                                             |
| Ánh sáng              | Một đèn hướng + đèn bán cầu; vật liệu Lambert, tô phẳng                                                                                    |

Hiệu năng: đích dưới 60 lần vẽ, dưới 150 nghìn tam giác trong khung nhìn; tỉ lệ điểm ảnh thiết bị kẹp ở 2 (1,5 ở bậc thấp); vật ngoài khung nhìn bị cắt theo ô lưới.

## 5. Nguồn cảm hứng (mục 78)

Chỉ lấy mô-típ CHUNG của thể loại tu tiên: trấn nhỏ ven sông, lầu các mái cong, cổng đá, đèn lồng, rừng trúc, sương sớm, núi xa trong mây. Không chép nhân vật, trang phục, logo hay cảnh đặc trưng của tác phẩm cụ thể nào. Mỗi lát ghi nguồn cảm hứng vào `docs/art/NGUON_CAM_HUNG_3D.md`.

## 6. Chia lát (mỗi lát một issue, một PR, có ảnh chụp)

| Lát  | Nội dung                                                                                                         | Xong khi                                                                 |
| ---- | ---------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| 3D-1 (#1815) | Khung: `three`, trang + build riêng, địa hình từ `GameMap`, camera, đi thử bằng bàn phím KHÔNG cần máy chủ       | Ảnh 1280x720 + 390x844; build dưới 3 MB; test dựng lưới địa hình         |
| 3D-2 (#1816) | Vật cảnh: cây, đá, nước, nhà trấn mái cong, sương / mây                                                          | Ảnh trước / sau; số lần vẽ và tam giác in ra, trong đích mục 4           |
| 3D-3 (#1817) | Nối máy chủ: vào phòng, đi lại có dự đoán + đối chiếu, thấy người khác và quái                                   | E2E Chrome thật với máy chủ thật: hai người thấy nhau di chuyển          |
| 3D-4 (#1818) | Đánh thường, số sát thương, thanh máu, HUD tối thiểu                                                             | E2E: hạ một quái, máu và tu vi đổi theo máy chủ                          |
| 3D-5 (#1819) | Đo và báo cáo: dung lượng, khung hình (giảm tốc CPU 4x / 6x), ảnh so sánh 2D - 3D cho người dùng                 | `docs/BAO_CAO_3D_BAN_THU.md`; Dev C đo máy thật, F / H chơi thử          |

PR đồ hoạ thuần (hình, mô hình, tài liệu): Dev B LGTM. PR có logic (nối máy chủ, điều khiển): Dev A review.

## 7. Ngoài phạm vi bản thử

Túi đồ, nhiệm vụ, tông môn, bí cảnh, chiêu thức đầy đủ, các bản đồ khác, âm thanh, PWA / APK. Nếu người dùng chọn chuyển hẳn sang 3D thì lập kế hoạch riêng.
