# Đảo bay đi lên được (QUYET_DINH_M3 mục 104.3, 105.2)

Bản mẫu: **Thiên Môn Hạ**, hồ tây bắc. Hình và bố cục: #2964 (J), `client/scripts/ky-canh/bo-cuc-thien-mon-ha.ts`; bộ vẽ `client/src/gfx/ground/sky-island.ts` (M).

## 1. Quyết định
- **Không có tầng cao.** Đảo và cầu là ô đi được BÌNH THƯỜNG đặt trên mặt hồ (nước, hiện không ai tới được nên không ai đứng "bên dưới"). "Bay" chỉ là hình.
- Server không có luật mới: va chạm, đoán trước di chuyển, quái, bản đồ nhỏ đều đọc `GameMap.tiles` như cũ. Không thêm tin nhắn, không thêm state.
- Đảo đứng được **không trôi, không nhấp nhô** (`nhun` = 0 cho A, B, C); đảo trang trí (d1..) vẫn nhấp nhô.
- **Không có trận truyền tống ở bản mẫu** (cần cơ chế dịch chuyển trong cùng bản đồ): đảo C nối bằng cầu mây sang B hoặc A.
- Cầu / bậc mây rộng **2 ô** (người chơi bán kính 11 px, 1 ô quá chật trên điện thoại).
- Đường lên: bờ đông (cột 46) → cầu xích → B → bậc mây → A; C nối bằng cầu mây.

## 2. Dữ liệu (`shared/`, PR riêng)
- Sửa tệp soạn `shared/maps/thien_mon_ha.json` (lớp `logic`): ô đảo theo `DAO[].luoi` (`.` cỏ, `o` đá lát, `=` đất), ô cầu là đá lát / đất; rồi `npm run map:build -w server -- thien_mon_ha` và `map:check`.
- Ô đảo + cầu là MỘT nguồn: xuất từ `shared/` (vd `SKY_ISLAND_TILES[mapId]`: danh sách ô), test so với tệp bản đồ. Bố cục hình của J phải khớp danh sách này (test).
- Đảo cát nhỏ giữa hồ nằm sát mặt đảo: năm ô (30,18) (29,19) (30,19) (29,20) (31,20) đổi thành nước (J, #2992).
- Ô bị vật chiếm trên đảo (cổng, cây, đèn, bia; chữ `x` / `X` trong `DAO[].luoi`) giữ là NƯỚC trong dữ liệu để chặn đường; bản vẽ phẳng (mục 3) phải coi các ô này là mặt đảo, kẻo giữa đảo có lỗ nước.
- Quái KHÔNG sinh trên đảo / cầu (`server/src/systems/monsters.ts`, cả hai đường sinh), có test. Quái đuổi theo lên cầu thì được.
- Ô chỉ đổi nước → đất nên vị trí đã lưu vẫn hợp lệ. Client cũ đoán còn là nước (giật về) nên tăng `PROTOCOL_VERSION`; `MIN_PROTOCOL_VERSION` không đổi.

## 3. Hình (client)
- **Không bao giờ có ô đứng được mà vô hình.** Lớp nền vẽ ô đảo / cầu như NƯỚC chỉ khi ảnh đảo đã nạp và đang hiện; còn lại (bậc Thấp, `?kycanh=0`, tải lỗi, chưa được duyệt) vẽ đúng loại ô: thành đảo phẳng và cầu đất giữa hồ.
- Thân đảo vẽ dưới mọi thực thể và vùng báo đòn; vách và bóng chỉ đổ xuống chỗ nước.
- Mọi ô đứng được nằm trọn trên mặt đảo / cầu; gờ dư tối đa `LIP_MAX` px.
- Bậc Thấp không thêm texture (đang sát trần 48 MB).

## 4. Chia việc và thứ tự
1. **L** (`shared` + `server`): mục 2. PR `shared` + bản đồ riêng, A review.
2. **J**: chỉnh bố cục theo danh sách ô (cầu 2 ô, `nhun` = 0, bỏ trận truyền tống), vẽ cầu.
3. **L** (client): mục 3, sau 1 và sau #2978.

## 5. Xong khi
- Test: đi được từ trạm tới A và C (liên thông), không ô đảo nào bị chặn, quái không sinh trên đảo, ô trong `shared` = ô trong bố cục J.
- Chrome thật: đi từ bờ đông lên đảo A ở bậc Cao và Thấp, `?kycanh=1` và `=0`; ảnh trước | sau cho người dùng.
- `npm run can-bang -w server`, `bench`, `check:budget` xanh.
