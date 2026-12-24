# Kiểm nâng cấp từ v0.7.1 lên `main` (#2707)

Đo ngày 24/12/2026, `main` ở `8c2135b0`, bản cũ là thẻ `v0.7.1`. Kho tệp (`STORE=file`), trên máy dev, không đụng bản chạy thật. **Chưa đo:** PostgreSQL, chế độ tài khoản (`AUTH_MODE=account`), bản Android.

## Kết quả

| Mục | Kết quả |
| --- | --- |
| 1. Nâng hồ sơ cũ | **Đạt** |
| 2. Cập nhật service worker | **Đạt** (có một lần tự tải lại, xem dưới) |
| 3. Máy khách cũ chưa tải lại | **Đạt** |

Không mở issue lỗi nào.

### 1. Hồ sơ
`npm run kiem-nang-cap -w server -- --tag=v0.7.1 --bots=20 --duration=60`: 20 nhân vật, 20 chân linh, 2 tông môn do `v0.7.1` ghi; `main` nạp và ghi lại, rồi `v0.7.1` nạp lại (lùi bản). Toàn bộ cây JSON giữ nguyên qua cả hai chặng, `kiem-save` 0 lỗi.

Soak không nhận nhiệm vụ, nên phần nhiệm vụ kiểm thêm ở mục 2: hồ sơ được sửa tay (một nhiệm vụ đang làm, một đã xong, 321 Linh thạch, 5 Hồi Huyết Đan). Sau `main`: nhiệm vụ, túi đồ, Linh thạch, `look`, giới tính giữ nguyên; chỉ `updatedAt` và `life.playMs` đổi.

Ngoại hình: hồ sơ tạo bằng `v0.7.1` đã có `look` hợp lệ; vào `main` thấy ngoại hình theo lớp (4 texture `avatar*`), không lỗi console.

### 2. Service worker
Chrome mở bản build `v0.7.1` (SW đang kiểm soát), tắt server, chạy server `main` cùng cổng và cùng `DATA_DIR`, tải lại: nạp `index-*.js` mới, kho SW cũ bị xoá, vào game được, không lỗi console.

**Một lần tự tải lại:** sau lần tải đầu, SW mới cài xong thì `pwa.ts` / `main.ts` hiện "Có bản cập nhật mới. Đang làm mới..." và tải lại trang (khi không đang đánh / PK / bí cảnh). Ở đăng nhập bằng đạo hiệu, người vừa vào game bị đưa về màn đăng nhập và phải bấm Vào lần nữa. Chỉ một lần, không lặp. Đây là cơ chế cập nhật có sẵn, không phải thay đổi sau v0.7.1.

### 3. Máy khách cũ
- Tab `v0.7.1` không tải lại khi server đổi: sau 20 s và 110 s hiện "Mất kết nối với Tiên Giới. Tải lại trang để vào lại." kèm nút **Tải lại trang**. Tải lại thì nhận bản mới (mục 2).
- `PROTOCOL_VERSION` là **6** ở cả `v0.7.1` và `main`, nên `main` nhận máy khách cũ. `v=5` bị từ chối đúng bằng 426 `client_outdated:6`; `v=6` vào được.
- `MIN_PROTOCOL_VERSION` cao hơn `PROTOCOL_VERSION` bị kẹp về 6: không chặn được máy khách `v0.7.1` chỉ bằng biến môi trường.

## Cần để ý khi cắt bản
`main` có thêm vùng ẩn (`HIDDEN_MAPS`) mà `v0.7.1` không biết, trong khi `PROTOCOL_VERSION` không đổi. Vùng ẩn chỉ mở khi đặt `HIDDEN_ZONE_SECRET`. Trang web cũ phải tải lại sau khi server khởi động lại nên không gặp; **bản Android đóng gói cũ** vẫn vào được server mới. Trước khi đặt khoá này ở bản thật, cân nhắc tăng `PROTOCOL_VERSION` hoặc kiểm bản Android cũ đi vào vùng ẩn (chưa thử).

## Cách làm lại mục 2 và 3
`git archive v0.7.1` ra thư mục tạm, dựng `node_modules` bằng `setupArchiveNodeModules` (`server/scripts/kiem-nang-cap.ts`), `npm run build -w client` ở cả hai bản. Một kịch bản CDP tạm (không commit) điều khiển Chrome theo các bước trên, mỗi lần đổi server thì tắt bản đang chạy rồi mở bản kia trên cùng cổng ngẫu nhiên.
