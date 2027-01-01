# Đo tilemap của client khi bản đồ lớn

> Dev B, 01/01/2027. Trả lời mục 7 ("chỗ sẽ đau khi bản đồ to", mục 1 "tilemap") của `docs/THIET_KE_NGU_KIEM.md` (K, #3686), nơi K ước **220-390 nghìn đối tượng, có thể hơn 100 MB, CHƯA đo**. Công cụ: `server/scripts/do-tilemap-lon.ts` (không đăng ký vào `package.json` / `e2e:all`; KHÔNG sửa mã game). Chưa làm đợt nào ở điện thoại thật.

## 1. Đo gì và vì sao tin được

Game dựng bản đồ Tiled bằng `WorldScene.buildTiledVisual`: **ba lớp** (`ground`, `decor`, `over`), mỗi lớp `make.tilemap({ data: number[][], tileWidth: 16, tileHeight: 16 })` + `addTilesetImage` + `createLayer` + `setScale(2)`. Phaser tạo **một đối tượng `Tile` cho mỗi ô của mỗi lớp** (kể cả ô rỗng). Script đo đúng chuỗi lệnh đó trong Chrome headless (Phaser 3.90.0, vẽ bằng Canvas, `--enable-precise-memory-info`, `gc()` ba lần trước mỗi lần đọc heap), với gid ngẫu nhiên, và hai biến thể cắt mảnh. Giả lập CPU chậm bằng `Emulation.setCPUThrottlingRate` (x4, x6, như `HIEU_NANG_DI_DONG.md`).

Cỡ đo (một ô tilemap = một ô logic: lớp 16 px phóng x2 lên `TILE` 32): 96x96 (Lạc Hà hiện có), 128x112 (phần lớn bản đồ hiện có), 128x128, 160x160 (Lạc Hà mở rộng, mục 131), 192x168 (Hàn Giao Lĩnh), 288x252 và 384x336 (mục 138.3). Máy dev tải 12-13 lúc đo: thời gian tuyệt đối có nhiễu, **heap thì ổn định** (lặp lại 3 lần chênh dưới 0,2 MB).

**Chưa đo / ngoài phạm vi:** bộ nhớ GPU và tờ tileset (dùng chung, không đổi theo cỡ bản đồ); lớp nước (`waterTilemap`, chỉ bản đồ kiểu cũ); dữ liệu bản đồ tải về (mục 5); lớp nền tự nhiên `GroundLayer` đã xem ở mục 6 (đọc mã + đo `GroundPainter`); điện thoại thật (mọi số "x4 / x6" chỉ là giả lập); vẽ bằng WebGL (khung hình bên dưới là Canvas phần mềm: chỉ so sánh **giữa các cỡ bản đồ**, không so với số đo khung của game).

## 2. Kết quả chính

### 2.1 Dựng cả bản đồ (cách hiện tại), CPU x1

| Cỡ (ô) | Đối tượng Tile (3 lớp) | Heap giữ (MB) | Byte / ô / lớp | Dựng (ms) x1 / x4 / x6 | Khung (ms) x1 |
| --- | --- | --- | --- | --- | --- |
| 96x96 | 27.648 | 5,8 | 222 | 10 / 12 / 24 | 2,8 |
| 128x112 | 43.008 | 8,4 | 204 | 4 / 14 / 41 | 2,8 |
| 128x128 | 49.152 | 9,4 | 201 | 4 / 18 / 47 | 2,7 |
| 160x160 | 76.800 | 14,3 | 195 | 6 / 29 / 54 | 3,0 |
| 192x168 | 96.768 | 17,7 | 192 | 16 / 31 / 72 | 2,8 |
| 288x252 | 217.728 | 38,6 | 186 | 39 / 100 / 161 | 2,7 |
| 384x336 | 387.072 | **68,1** | 185 | 56 / 144 / 389 | 2,7 |

- **Số đối tượng K ước đúng** (217.728 và 387.072). **"Hơn 100 MB" KHÔNG xảy ra** ở phần `Tile`: 38,6 MB và 68,1 MB, gần tuyến tính theo số ô (~185-220 byte mỗi ô mỗi lớp).
- **Thời gian mỗi khung KHÔNG tăng theo cỡ bản đồ** (2,7-3,0 ms ở mọi cỡ; x4: 10,8-13,2; x6: 16,9-20,9): Phaser chỉ duyệt ô trong khung nhìn. Vậy cái đau là **bộ nhớ và thời gian dựng một lần**, không phải vẽ.
- Dựng một lần: 384x336 mất 389 ms ở x6 (một khựng lúc vào bản đồ, nên làm trong màn chuyển cảnh). Gỡ gần như tức thời, **không rò** (heap sót < 0,2 MB).

### 2.2 Đối chiếu tiêu chí của K (mục 7 của thiết kế ngự kiếm)

Tiêu chí: "heap không tăng quá 20 MB so với bản đồ hiện tại". Bản đồ hiện tại (128x112) giữ 8,4 MB cho ba lớp.

| Cách | 192x168 | 288x252 | 384x336 |
| --- | --- | --- | --- |
| Dựng cả bản đồ | +9,3 MB **đạt** | +30,2 MB **không đạt** | +59,7 MB **không đạt** |
| Cắt mảnh, MỖI MẢNH MỘT tilemap (3x3 mảnh 64x64) | 24,1 MB (+15,7) đạt | 26,5 MB (+18,1) đạt sát | 26,5 MB (+18,1) đạt sát |
| Cắt mảnh, **POOL** (1 tilemap, 1 tileset, 9x3 lớp dùng lại) | 20,0 MB (+11,6) đạt | 20,0 MB (+11,6) **đạt** | 20,0 MB (+11,6) **đạt** |

Tức là **Hàn Giao Lĩnh (192x168) không cần cắt mảnh**; từ 288x252 trở lên thì cần, và **pool là cách rẻ nhất** (heap cố định 20 MB bất kể cỡ bản đồ).

### 2.3 Hai cách cắt mảnh

| | Mỗi mảnh một tilemap | Pool (lớp dùng lại) |
| --- | --- | --- |
| Heap cửa sổ 3x3 mảnh 64x64 x 3 lớp | 26,5 MB (240 byte / ô / lớp) | 20,0 MB (constant) |
| Nguyên nhân chênh | mỗi `addTilesetImage` dựng lại bảng toạ độ của cả tờ tileset: cố định ~240 KB **mỗi tilemap** (27 tilemap) | tileset và bảng toạ độ dựng MỘT lần |
| Một bước cuộn (ba mảnh mới) | 3 / 12 / 26 ms (x1 / x4 / x6) ở 288x252; 5 / 18 / 46 ở 384x336 | 1-3 / 8-11 / 12-26 ms: dời 9 lớp + ghi lại chỉ số ô (9 x 4096 lần `putTileAt`) |
| Rò sau 30 bước cuộn | không (gỡ cả tilemap) | không: 20,0 -> 20,0-20,1 MB, lớp không bao giờ bị gỡ |

**Bước cuộn nên chia ra nhiều khung** (mỗi khung một lớp: ~1 ms ở x4 và ~3 ms ở x6) để giữ "JS mỗi khung p95 <= 9 ms ở bậc Thấp x4". Một lần ghi đủ chín lớp trong một khung (8-11 ms ở x4, 12-26 ms ở x6) sẽ vượt trần.

### 2.4 Cạm bẫy của Phaser 3.90.0 (đã quan sát, nên tránh)

Tạo lớp trống `a`, `b` trong cùng một tilemap rồi `tilemap.destroyLayer(a)`: **`tilemap.layers` về 0 phần tử** (mong đợi 1) và lớp `b` mất chỉ số hợp lệ (`layerIndex` 0 nhưng không còn trong danh sách). Hệ quả: **không dựng và gỡ lớp mảnh động trên MỘT tilemap chung**. Đây là lý do chọn **pool lớp cố định**, không phải "tạo và gỡ mảnh" (script in đúng kết quả này ở cuối mỗi lần chạy).

## 3. Đề xuất (chưa viết mã; cần A duyệt hướng)

1. **Bản đồ <= 192x168 giữ nguyên cách dựng cả bản đồ** (hiện +9 MB so với hôm nay).
2. **Bản đồ 288x252 trở lên: pool 3x3 mảnh 64x64 x 3 lớp**, một tilemap trống + MỘT tileset, 27 lớp tạo một lần lúc vào bản đồ; cuộn = dời lớp và ghi lại chỉ số ô từ dữ liệu bản đồ đã giữ sẵn (`Uint16Array` mỗi lớp, không dựng mảng `number[][]` mỗi lần), **chia ghi ra nhiều khung**.
3. Ngưỡng cuộn: đổi cột mảnh khi nhân vật qua nửa mảnh giữa (cửa sổ luôn nhìn thấy >= 1 mảnh dư mỗi phía; khung nhìn 1280x720 cần tối đa 1280/(64x32) = 0,63 mảnh ngang, nên cửa sổ 3x3 mảnh 64 ô dư).
4. Khi bay (trần 440 px/giây ≈ 13,8 ô/giây) cuộn nhanh gấp đôi đi bộ: một mảnh 64 ô trôi qua mỗi ~4,7 giây, còn thoải mái so với bước cuộn 1-26 ms; cần đo lại trên bản thử khi bay ngang liên tục.
5. Các lớp khác phải theo: `decor` / `over` dùng chung pool (đã tính ba lớp); lớp nước (`waterTilemap`) và lớp cũ (`mapTilemap` + `decorTilemap`, chỉ bản đồ chưa có lớp Tiled) phải được xem riêng; **chưa đo**. Nền tự nhiên `GroundLayer` đã theo mảnh và có trần (mục 6): không cần cắt thêm.
6. Nạp LƯỜI dữ liệu bản đồ theo từng bản đồ (mục 5) là điều kiện cần của bản đồ lớn.

## 4. Cách chạy lại

```bash
# KHÔNG chạy cùng lúc với việc nặng khác (RAM); cần google-chrome
npx tsx server/scripts/do-tilemap-lon.ts --cpu 1,4,6 --chunk 64 --json /tmp/tilemap.json
npx tsx server/scripts/do-tilemap-lon.ts --cpu 4 --sizes 288x252,384x336   # chỉ vài cỡ
# Nền tự nhiên (luồng nền, Node, không cần Chrome):
node --expose-gc --import tsx server/scripts/do-nen-lon.ts --chunks 12 --cpu 4,6
```

Đọc heap bằng `performance.memory.usedJSHeapSize` sau `gc()`; đơn vị MB = 1.048.576 byte.

## 5. Dữ liệu bản đồ tải về (ước tính, CHƯA đo bản đồ lớn)

Tệp Tiled hiện có: 103-182 KB thô, 7,4-12,5 KB gzip mỗi bản đồ (`shared/maps/*.json`, 96x96 tới 128x128). Tăng tuyến tính theo số ô: 384x336 (129k ô, gấp 8-13 lần) ~ 60-160 KB gzip MỘT bản đồ, trong khi trần `map-files` cho TẤT CẢ bản đồ là 48 KB gzip (đã 49,8 KB). Nên **nạp theo từng bản đồ** và nghĩ tới mã hoá gọn hơn (run-length cho lớp nền, `Uint16Array` nhị phân) trước khi nới bản đồ thật.

Ngoài `Tile`, cỡ lớn còn kéo theo: ảnh bản đồ nhỏ `terrainRGBA` (w x h x 4 byte: 0,5 MB ở 384x336) và `GameMap.tiles` (129 KB); cả hai nhỏ so với tilemap.

## 6. Nền tự nhiên (`GroundLayer`, bổ sung)

**Đọc mã** (`client/src/gfx/ground/ground-layer.ts`): chỉ giữ các mảnh 256 px trong khung nhìn + vành 1 mảnh; **trần số texture = số mảnh cần + `GROUND_SPARE` (6)**, mảnh xa nhất được thu hồi. Vậy **bộ nhớ hình của nền tự nhiên không tăng theo cỡ bản đồ** (đã nằm trong bảng VRAM của `check:budget`: khoảng 6 MB ở bậc Thấp / Vừa). Phần duy nhất lớn theo cỡ bản đồ là bộ vẽ ở luồng nền: 7 byte mỗi ô (`mat`, `rock`, `mixed`, `depth`), tức 0,9 MB ở 384x336.

**Đo** (`server/scripts/do-nen-lon.ts`: chạy ĐÚNG `GroundPainter` + `beginChunk` của game trong Node, không Phaser, bản đồ giả lập bằng nhiễu giá trị; thời gian là của Node trên máy dev, tải cao nên nhiễu, số dưới đây làm tròn):

| Cỡ (ô) | Dựng bộ vẽ (một lần) | Một mảnh 256 px (đủ độ phân giải / nửa) |
| --- | --- | --- |
| 96x96 đến 192x168 | 13-19 ms | 13-19 ms |
| 288x252 | ~20 ms | 14-19 ms |
| 384x336 | 30-33 ms | 14-20 ms |

- **Thời gian vẽ một mảnh KHÔNG đổi theo cỡ bản đồ** (chừng 15 ms, dao động 13-20 ms theo tải máy). Vẽ nửa độ phân giải không rẻ hơn (vẽ đủ rồi mới thu nhỏ).
- **Bay 440 px/giây** cần khoảng **10 mảnh mới mỗi giây** (1,72 cột mảnh/giây x 6 mảnh mỗi cột: khung 1280x720 + lệch + vành): luồng nền phải dành ~150 ms mỗi giây = **~15% một lõi (CPU x1), ~60% (x4), ~90% (x6)**. Đi bộ nhanh nhất (198 px/giây): ~4,6 mảnh/giây, ~27% ở x4.
- Ở x6 luồng nền sát trần khi bay liên tục: mảnh về trễ thì người chơi thấy lớp ô nền cũ bên dưới chỗ mảnh chưa xong (đúng thiết kế dự phòng của `GroundLayer`, không lỗi, nhưng xấu hơn).

Đề xuất (chưa thử): (1) **vẽ thẳng ở nửa độ phân giải** cho bậc Thấp / Vừa (ít hơn 4 lần điểm ảnh, ước ~4 lần nhanh, cần thử vì hình có thể khác một chút); (2) khi đang bay, tăng vành lên 2 mảnh (thêm mảnh nhưng vẽ trước khi cần); (3) bậc Thấp khi bay có thể bỏ nền tự nhiên, dùng lớp ô (đã có sẵn). Đo lại trong trình duyệt thật trên bản thử trước khi quyết.

## 7. Việc kế (nếu A đồng ý hướng ở mục 3)

- B: bản thử pool trong `WorldScene` sau cờ, đo lại bằng bản đồ thử 384x336 sinh bằng mã (tiêu chí mục 7 của thiết kế ngự kiếm: JS p95 <= 9 ms ở x4, hình <= 48 MB, heap không tăng quá 20 MB).
- B: đo lớp nước ở cỡ lớn; đo nền tự nhiên trong trình duyệt thật (mục 6 mới là phần luồng nền bằng Node).
- K / C: mã hoá dữ liệu bản đồ gọn và nạp theo bản đồ.
