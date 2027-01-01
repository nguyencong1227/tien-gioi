# Lớp ô cắt mảnh bằng pool — bản thử sau cờ, đo trước / sau

> Dev B, 01/01/2027 (Refs #3724). A duyệt hướng pool tilemap (mục 138) với điều kiện: làm sau cờ, mặc định TẮT, chỉ cho bản đồ > 192x168 ô, bản đồ nhỏ giữ nguyên đường cũ, chưa nối vào bản đồ nào, đo lại trước / sau. Số đo gốc và lý do chọn pool (đối tượng `Tile` tỉ lệ với số ô, `destroyLayer` làm hỏng tilemap dùng chung) ở `docs/DO_TILEMAP_BAN_DO_LON.md` (#3724).

## 1. Cái gì đã làm

| Phần | Tệp |
|---|---|
| Logic cửa sổ mảnh (thuần, không Phaser) | `client/src/gfx/map-pool/tile-window.ts` (+ test) |
| Lớp ô: MỘT tilemap + MỘT tileset + `min(3, cột) x min(3, hàng)` lớp trống 64x64, KHÔNG BAO GIỜ tạo / huỷ lớp khi chơi | `client/src/gfx/map-pool/tile-pool.ts` (+ test) |
| Nối vào `WorldScene.buildTiledVisual` (ba lớp ground / decor / over) | `client/src/scenes/WorldScene.ts`, `client/src/tile-pool-wiring.test.ts` |
| Đo trước / sau | `server/scripts/do-tilepool.ts` |

- **Bật:** CHỈ khi địa chỉ có `?tilepool=1` VÀ bản đồ có `rộng x cao > 192 x 168` ô (`tilePoolWanted`). Không cờ, hoặc bản đồ nhỏ (mọi bản đồ hiện có <= 128x128): đường cũ, không đổi một dòng hành vi (`node client/scripts/check-map-visual.mjs` vẫn "TẤT CẢ ĐẠT" trên bản đồ thật).
- **Chưa bản đồ nào dùng:** không có bản đồ nào trong `shared/` lớn tới mức đó, nên cờ hiện không có tác dụng trong trò chơi thật; chỉ kịch bản đo và test dùng lớp.
- **Giao diện giống `TilemapLayer` ở chỗ mã khác dùng:** `putTileAt` / `removeTileAt` (toạ độ ô toàn cục; áp `setFlip`, `pixelX`, `pixelY` lên ô trả về và nhớ lại để áp lại khi mảnh bị thu hồi rồi nạp lại), `alpha` (đọc / ghi, tween được), `setAlpha`, `setDepth`, `setScale`, `getTileAt`, `forEachTile`.
- **Cuộn:** `step(view, scale)` mỗi khung, làm tối đa `POOL_BUDGET_MS` = 2 ms việc ghi mảnh (ghi rải nhiều khung); mảnh ĐANG nhìn thấy mà chưa nạp thì được tới `POOL_BUDGET_URGENT_MS` = 8 ms. Lần đầu dựng bản đồ gọi `prefill` (<= 80 ms) để khung đầu không hở.

## 2. Cách đo

`npx tsx server/scripts/do-tilepool.ts [--cpu 1,4,6] [--sizes 288x252,384x336] [--bay 20]` (Chrome headless thật + Phaser 3.90.0 thật; KHÔNG chạy cùng lúc việc nặng khác). Đóng gói bằng esbuild CHÍNH `TilePoolLayer` của game, không viết lại bản đo riêng.

- **TRƯỚC:** đúng cách của `buildTiledVisual` hiện nay: 3 x (`make.tilemap` + `createLayer` phủ cả bản đồ).
- **SAU:** 3 x `TilePoolLayer`. Đứng yên 60 khung, rồi BAY NGANG 440 px/giây (tốc độ ngự kiếm dự kiến) trong 20 giây mô phỏng (1200 khung 16,7 ms, quay đầu ở mép), mỗi khung gọi `step` của 3 lớp + `game.step`, đo thời gian JS của cả khung.
- Bản đồ thử sinh bằng mã (~55% ô có gạch, ba lớp khác nhau). Heap đo sau `gc()` (Chrome `--expose-gc`). Giảm CPU bằng `Emulation.setCPUThrottlingRate` (x4 ~ máy yếu, x6 ~ điện thoại tầm thấp).

## 3. Kết quả (máy dev, Chrome headless)

**Dựng và heap giữ, khung đứng yên** (ms; MB; p50 / p95):

| CPU | Cỡ (ô) | | Dựng | Heap giữ | Khung đứng yên |
|---|---|---|---|---|---|
| x1 | 288x252 | TRƯỚC | 44 | 39,1 | 2,2 / 2,8 |
| x1 | 288x252 | SAU (pool) | 15 | 21,5 | 2,3 / 2,7 |
| x1 | 384x336 | TRƯỚC | 71 | 69,0 | 2,3 / 2,6 |
| x1 | 384x336 | SAU (pool) | 20 | 22,2 | 2,4 / 2,7 |
| x4 | 288x252 | TRƯỚC | 78 | 39,1 | 8,8 / 11,4 |
| x4 | 288x252 | SAU (pool) | 63 | 21,5 | 9,4 / 11,6 |
| x4 | 384x336 | TRƯỚC | 163 | 68,9 | 8,4 / 11,0 |
| x4 | 384x336 | SAU (pool) | 68 | 22,2 | 8,6 / 10,0 |
| x6 | 288x252 | TRƯỚC | 124 | 39,1 | 12,8 / 14,4 |
| x6 | 288x252 | SAU (pool) | 86 | 21,5 | 13,4 / 15,7 |
| x6 | 384x336 | TRƯỚC | 232 | 68,9 | 13,0 / 15,5 |
| x6 | 384x336 | SAU (pool) | 105 | 22,2 | 13,4 / 15,9 |

**Bay ngang 440 px/giây (pool):**

| CPU | Cỡ (ô) | JS mỗi khung p50 / p95 / lớn nhất (ms) | Heap sau bay (MB) | Khung hở nền | Mảnh đã ghi |
|---|---|---|---|---|---|
| x1 | 288x252 | 2,0 / 2,6 / 11,0 | 21,6 | 0 / 1200 | 27 |
| x1 | 384x336 | 2,0 / 2,6 / 34,9 | 22,2 | 0 / 1200 | 18 |
| x4 | 288x252 | 7,6 / 10,6 / 20,4 | 21,5 | 0 / 1200 | 27 |
| x4 | 384x336 | 7,1 / 9,7 / 20,7 | 22,2 | 0 / 1200 | 18 |
| x6 | 288x252 | 11,0 / 14,9 / 28,3 | 21,5 | 0 / 1200 | 27 |
| x6 | 384x336 | 11,5 / 15,2 / 28,5 | 22,2 | 0 / 1200 | 18 |

## 4. Đọc kết quả

- **Heap cố định ~22 MB bất kể cỡ bản đồ** (chính lớp pool: một tilemap, 27 lớp 64x64 ở dạng 3 x 3 x 3), trước là 39 MB (288x252) và 69 MB (384x336) và còn tăng theo số ô. Đây là lợi ích chính; bản đồ hiện tại (128x112 ~ 8,4 MB) vốn đã nhỏ hơn 22 MB, nên pool KHÔNG có lợi cho bản đồ nhỏ: lý do của ngưỡng 192x168.
- **Dựng nhanh hơn 1,2-3,6 lần** (nhiều nhất ở bản đồ lớn: 384x336 từ 71 xuống 20 ms ở x1, từ 232 xuống 105 ms ở x6; 288x252 ở x4 chỉ từ 78 xuống 63 ms), vì chỉ nạp vùng quanh camera.
- **Khung đứng yên gần như không đổi** (p50 chênh <= 0,6 ms, p95 <= 1,3 ms; pool chậm hơn một chút ở 288x252 x6, trong sai số đo): pool không thêm việc đáng kể mỗi khung khi camera đứng.
- **Bay 440 px/giây không tốn thêm so với đứng yên** (p50 / p95 ngang hoặc thấp hơn hàng "đứng yên" cùng mức CPU, trong sai số) và KHÔNG khung nào có mảnh đang nhìn thấy mà chưa nạp (0 / 1200). Lý do: cửa sổ là mảnh chứa tâm camera cộng một mảnh mỗi phía (mảnh 64 ô = 2048 px); lúc tâm vừa qua ranh, mảnh kế còn cách mép tầm nhìn ít nhất 2048 - 640 = 1408 px (~3,2 giây ở 440 px/giây) để nạp xong.
- **Khung lớn nhất** 11-35 ms là điểm ngoại lệ đơn lẻ, chưa tách nguyên nhân (có thể lần ghi mảnh trùng GC; 34,9 ms chỉ ở một hàng CPU x1, p95 vẫn thấp). Không gây hở nền nhưng có thể thấy một khung giật; muốn chắc thì đo lại trên điện thoại thật khi có bản đồ lớn đầu tiên.

## 5. Giới hạn của phép đo (nói thẳng)

- Mô phỏng bay chỉ THEO MỘT HÀNG (ngang): mỗi lần qua ranh mảnh cần nạp 1 cột 3 mảnh mỗi lớp. Bay chéo cần nạp cả hàng lẫn cột nên tốn nhiều hơn một chút; chưa đo.
- Bản đồ thử là dữ liệu ngẫu nhiên, không phải cảnh giới thật; bản đồ thật sẽ có nhiều ô trống (decor / over thưa) nên ghi mảnh rẻ hơn.
- Chưa đo đường KẾT HỢP với `GroundLayer` (nền tự nhiên, mục 100) ở bản đồ lớn: phần đó đã đo riêng ở `docs/DO_TILEMAP_BAN_DO_LON.md` mục 5 (một mảnh nền 256 px ~15 ms).
- Đo trên Chrome headless (canvas phần mềm hoặc GPU tuỳ máy), chưa phải điện thoại thật; CPU x4 / x6 chỉ là giả lập.

## 6. Việc kế (chưa làm, cần người duyệt)

1. Khi có bản đồ > 192x168 đầu tiên (ngự kiếm, mục 138-140), bật thử `?tilepool=1` trên bản đồ đó và đo lại bằng số thật.
2. Nếu đạt: đổi cờ `?tilepool=1` thành mặc định BẬT cho đúng bản đồ lớn (vẫn kiểm `tilePoolWanted`), gỡ cờ khi ổn định.
3. Đo bay chéo và trên điện thoại thật trước khi bật mặc định.
