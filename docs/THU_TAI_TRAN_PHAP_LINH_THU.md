# Đo tải Trận pháp và Linh thú khi bật cờ (`TRAN_PHAP`, `LINH_THU`)

> Thực nghiệm theo mục 121 (Issue #3639, Refs #3423), đo trước khi xem xét bật cờ trên bản chạy thật.
> **Lệnh chạy lại duy nhất:** `npm run bench:tran-linh-thu -w server` (hoặc truyền `-- --seconds 60`, `--map=lac_ha`).
> **Số hiện hành ở mục 6** (sau #3642 và #3662: chỉ gửi phần thay đổi, trận bàn 600 giây). Mục 1–4 là số đo TRƯỚC khi sửa, khi trận bàn còn 300 giây; giữ lại để đối chiếu.
> **Cờ đơn lẻ trên `bench.ts`:** `npm run bench -w server -- --tran-linh-thu [--crowd] [--seconds 60]` (không làm thay đổi ca mặc định và không sửa `server/src/perf/bench-baseline.json`).

## 1. Thiết lập phép đo

- **Môi trường:** chạy trong tiến trình Node trên `World` thật (`server/src/perf/bench.ts`), bản đồ **Lạc Hà Trấn** (`lac_ha`, tệp Tiled thật sau `adoptTiledMapFiles()`), seed cố định `1`, thời lượng **60 giây (1.200 tick, 20 tick/giây)**, chạy ngày `01/01/2027` trên nền `main` (`e587e87ea`).
- **Quy mô:** `10 / 50 / 100` người chơi, hai chế độ:
  - **Rải (`hunt`):** người chơi rải khắp vùng hoang dã, đi săn quái (đặt trận ngay tại vị trí đang đánh khi hợp lệ; dùng điểm ngoài trấn dự phòng nếu sát cổng).
  - **Đông (`--crowd`):** cả đám tụ trong trấn (ca xấu nhất của `StateView`); vì trong trấn bị `tranPlaceDenied` từ chối, mỗi người giữ một trận ở vành đai ngay ngoài trấn để mô phỏng trạng thái phòng có đủ `N` trận đang mở.
- **Trạng thái khi bật cờ (`--tran-linh-thu`):**
  - `LINH_THU`: mỗi người có 1 linh thú cấp 3 (tối đa: tầm nhặt `120 px`, buff `3 %`), chia đều 6 loài qua `applyLinhThu` (kích hoạt đủ `Player.pet`, `tickLinhThu` mỗi 500 ms và `petMult` cho tu vi / hồi phục / rơi đồ).
  - `TRAN_PHAP`: mỗi người giữ 1 trận đang mở (chia đều 3 loại `tu_linh`, `ho_tran`, `khon_tran` qua `onTranPhap`, hạn `durationS = 300 s`). Mốc hết hạn ban đầu được rải đều trên `(0, 300 s]` để phản ánh **trạng thái ổn định** (trong 60 s có `20 %` số trận hết hạn qua `tickTranPhap` rồi được đặt lại ngay qua `onTranPhap`, không tính chi phí dựng ban đầu).
- **Cách tính byte `TRAN_PHAP_ZONES_MSG`:** đo trực tiếp ở callback `w.events.tranZones(sid, msg)` bằng `Buffer.byteLength(JSON.stringify(msg), "utf8") + "tranPhapZones".length + 4`. Vì `WorldRoom.ts` gọi `this.broadcast(TRAN_PHAP_ZONES_MSG, msg)` khi `sid === null`, mỗi lần phát được tính cho toàn bộ `N` client trong phòng (`serverEgress = size * N`).

## 2. Bảng số liệu thực đo (60 giây, 1.200 tick)

### 2.1 So sánh cờ TẮT / BẬT (CPU tick & byte/tick mỗi client)

| Ca | Người | Cờ | Tick TB (ms) | p95 (ms) | Max (ms) | Patch (B/tick) | TranZones (B/tick) | Tổng/client (B/tick) | Tổng (KB/s) |
|---|---:|---|---:|---:|---:|---:|---:|---:|---:|
| Rải (`hunt`) | 10 | Tắt | 0.043 | 0.242 | 2.92 | 57.7 | 0.0 | 57.7 | 1.13 |
| Rải (`hunt`) | 10 | Bật | 0.030 | 0.181 | 0.94 | 59.5 | 2.9 | 62.4 | 1.22 |
| Rải (`hunt`) | 50 | Tắt | 0.237 | 0.771 | 1.95 | 103.8 | 0.0 | 103.8 | 2.03 |
| Rải (`hunt`) | 50 | Bật | 0.245 | 0.827 | 2.00 | 98.4 | 70.8 | 169.3 | 3.31 |
| Rải (`hunt`) | 100 | Tắt | 0.998 | 1.999 | 4.00 | 158.4 | 0.0 | 158.4 | 3.09 |
| Rải (`hunt`) | 100 | Bật | 1.018 | 1.999 | 4.00 | 155.2 | 281.3 | 436.5 | 8.52 |
| Đông (`--crowd`) | 10 | Tắt | 0.017 | 0.125 | 0.91 | 84.0 | 0.0 | 84.0 | 1.64 |
| Đông (`--crowd`) | 10 | Bật | 0.027 | 0.170 | 1.89 | 84.0 | 2.1 | 86.1 | 1.68 |
| Đông (`--crowd`) | 50 | Tắt | 0.535 | 0.992 | 1.64 | 212.2 | 0.0 | 212.2 | 4.14 |
| Đông (`--crowd`) | 50 | Bật | 0.615 | 1.000 | 1.88 | 212.2 | 54.2 | 266.4 | 5.20 |
| Đông (`--crowd`) | 100 | Tắt | 1.746 | 2.771 | 4.13 | 373.3 | 0.0 | 373.3 | 7.29 |
| Đông (`--crowd`) | 100 | Bật | 1.941 | 2.992 | 3.63 | 373.4 | 217.2 | 590.5 | 11.53 |

### 2.2 Đo riêng `TRAN_PHAP_ZONES_MSG` khi cờ BẬT (trạng thái ổn định, `durationS = 300 s`)

| Ca | Người | Đặt lại (lần) | Broadcast cả phòng (lần) | Số trận TB/gói | Gói TB (byte) | Gói Max (byte) | Mỗi client (B/tick) | Mỗi client (KB/s) | Tổng egress phòng (KB/s) |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Rải (`hunt`) | 10 | 2 | 4 | 9.5 | 874 | 914 | 2.9 | 0.06 | 0.6 |
| Rải (`hunt`) | 50 | 10 | 20 | 49.5 | 4251 | 4331 | 70.8 | 1.38 | 69.2 |
| Rải (`hunt`) | 100 | 20 | 40 | 99.5 | 8439 | 8564 | 281.3 | 5.49 | 549.4 |
| Đông (`--crowd`) | 10 | 2 | 4 | 9.5 | 639 | 671 | 2.1 | 0.04 | 0.4 |
| Đông (`--crowd`) | 50 | 10 | 20 | 49.5 | 3251 | 3283 | 54.2 | 1.06 | 52.9 |
| Đông (`--crowd`) | 100 | 20 | 40 | 99.5 | 6515 | 6548 | 217.2 | 4.24 | 424.2 |

### 2.3 Đối chiếu ngân sách `AGENTS.md`

| Chỉ tiêu (`AGENTS.md`) | Thực đo (100 người, cờ bật) | Ngân sách | Kết luận |
|---|---|---|---|
| Tick TB / p95 — Rải (`hunt`) | 1.018 / 1.999 ms | < 10 ms | **ĐẠT** |
| Tick TB / p95 — Đông (`--crowd`) | 1.941 / 2.992 ms | < 10 ms | **ĐẠT** |
| Patch state — Rải (`hunt`) | 155.2 byte/tick | < 520 byte/tick | **ĐẠT** |
| Tổng Patch + `TRAN_PHAP_ZONES_MSG` — Rải (`hunt`) | 436.5 byte/tick (`155.2 + 281.3`) | < 520 byte/tick | **ĐẠT** (nhưng `TRAN_PHAP_ZONES_MSG` chiếm 64 %) |
| Patch state — Đông (`--crowd`) | 373.4 byte/tick | < 600 byte/tick | **ĐẠT** |
| Tổng Patch + `TRAN_PHAP_ZONES_MSG` — Đông (`--crowd`) | 590.5 byte/tick (`373.4 + 217.2`) | < 600 byte/tick | **SÁT TRẦN (98.4 %)**; **VƯỢT (`~655 B/tick`)** khi toạ độ float thật / tên tiếng Việt |

## 3. Phân tích nguồn chi phí (`systems/tran-phap.ts` và `systems/linh-thu.ts`)

1. **`LINH_THU` gần như không tốn tải:**
   - `Player.pet` trong schema chỉ đổi khi người chơi đổi linh thú đi theo nên ở trạng thái ổn định tăng patch **`+0.1 byte/tick`** (`crowd` 100 người: `373.3 -> 373.4 B/tick`).
   - `tickLinhThu` chạy mỗi 500 ms (10 tick/lần), `petMult` là tra bộ nhớ `O(1)`: chi phí CPU không đáng kể.
2. **CPU của `TRAN_PHAP` hiện vẫn nằm gọn trong ngân sách `< 10 ms`:**
   - Ở `100` người, tick TB tăng `+0.020 ms` (`hunt`) và `+0.195 ms` (`crowd`, p95 `2.771 -> 2.992 ms`, chủ yếu từ `tranSlow` duyệt `N` trận cho từng quái thường di chuyển và `JSON.stringify` ảnh chụp).
3. **Nút thắt băng thông của `TRAN_PHAP_ZONES_MSG` — xác nhận tăng `O(N²)` mỗi client và `O(N³)` toàn phòng:**
   - Trong `server/src/systems/tran-phap.ts`, cả ba sự kiện **đặt trận** (`onTranPhap op="place"`), **thu trận** (`op="remove"`) và **hết hạn** (`tickTranPhap`) đều gọi `w.events.tranZones(null, zonesMsg(w, rt))` -> `WorldRoom.ts` gọi `this.broadcast(...)` gửi **toàn bộ danh sách `N` trận** cho **tất cả `N` client trong phòng** (không lọc theo vùng nhìn).
   - Khi số người tăng `10 -> 50 -> 100` (`×1 -> ×5 -> ×10`):
     - **Mỗi client (`hunt`):** `2.9 -> 70.8 (×24.4) -> 281.3 B/tick (×97.0)` — khớp **`O(N²)`**.
     - **Tổng egress của phòng (`hunt`):** `0.6 -> 69.2 (×115) -> 549.4 KB/s (×916)` — khớp **`O(N³)`**.
   - **Chi phí toạ độ số thực (`float`) chưa làm tròn:** ở ca `hunt`, `z.x` / `z.y` lấy trực tiếp từ `Player.x` / `Player.y` (số thực 15–17 chữ số thập phân) khiến gói 100 trận phình lên **`8.439 B`** (`~85 B/trận`), cao hơn **29.5 %** so với ca `crowd` đặt tại toạ độ nguyên (`6.515 B`, `~65 B/trận`). Nếu người chơi ngoài thực tế có tên đạo hiệu tiếng Việt UTF-8 (~15–25 byte thay vì `"bot99"` 5 byte) và toạ độ float thật:
     - Ca `crowd` 100 người thực tế lên **`~655–700 B/tick`**, **vượt trần `< 600 B/tick`** của `AGENTS.md`.
   - **Bất khớp trần `TRAN_ZONES_MAX = 64`:** `zonesMsg` ở máy chủ gửi đủ mọi trận trong phòng (lên tới 100 trận), trong khi `parseTranZonesMsg` ở client cắt bỏ từ trận thứ 65 trở đi — vừa lãng phí ~36 % băng thông gói, vừa làm client không thấy các trận đứng sau vị trí 64.
   - **Đỉnh dồn (burst) khi nhiều người đặt cùng lúc:** nếu 100 người cùng đặt trận trước giờ đánh trùm trong vài giây, 100 lần broadcast liên tiếp đẩy khoảng **`~425 KB` tới mỗi client** (`~42.5 MB` tổng egress phòng).

## 4. Đề xuất trước khi bật cờ bản chạy thật (không tự sửa mã trò chơi)

- **`LINH_THU`:** số đo CPU và băng thông đạt sạch, không có nút thắt hiệu năng nào cần chặn bật cờ.
- **`TRAN_PHAP`:** nên sửa cơ chế gửi `TRAN_PHAP_ZONES_MSG` trước khi bật cho phòng đông người (trên 50–100 người):
  1. **Gửi theo vùng nhìn (`sendNear`) và dùng tin thay đổi (`add` / `remove`) thay vì `broadcast` toàn danh sách (ưu tiên cao nhất):** đúng quy tắc `AGENTS.md` (tin có vị trí gửi qua `sendNear`, không `broadcast` cả phòng). Lúc vào phòng (hoặc định kỳ/vào vùng) gửi ảnh chụp các trận gần đó; khi đặt / thu / hết hạn chỉ gửi 1 mục (~70 B) cho người trong tầm `VIEW_ENTER + TRAN_RADIUS_PX`. Chi phí mỗi client hạ từ `O(N²)` (`281 B/tick`) xuống dưới `~5 B/tick` (> 95 % băng thông được cắt bỏ) và biến mất hoàn toàn rủi ro burst.
  2. **Nếu cần bản vá gọn trước khi đổi giao thức (giảm tải tức thời, tương thích ngược):**
     - Làm tròn `Math.round(z.x)` và `Math.round(z.y)` trong `zonesMsg` (cắt ngay ~23–30 % kích thước gói, hết phình JSON do float).
     - Gộp nhịp phát broadcast (ví dụ gom thay đổi trong cửa sổ `500 ms–1 s` thay vì phát ngay từng cái ở cả `tickTranPhap` lẫn `onTranPhap`) để tránh gửi 2 ảnh chụp liên tiếp khi trận vừa hết hạn và người chơi đặt lại ngay.
     - Đồng bộ giới hạn `TRAN_ZONES_MAX` phía máy chủ (hoặc gửi theo khoảng cách gần nhất cho từng người) để không gửi các trận chắc chắn bị `parseTranZonesMsg` ở client cắt bỏ.
  3. **Tối ưu nhỏ cho CPU `tranSlow` (tùy chọn, chưa gấp vì hiện `< 3 ms`):** chỉ duyệt các trận loại `"khon_tran"` và kiểm tra hộp `Math.abs(x - z.x) <= TRAN_RADIUS_PX && Math.abs(y - z.y) <= TRAN_RADIUS_PX` trước khi gọi `Math.hypot` và `table.find`.

## 5. Sau khi sửa (#3642)

Đặt / thu / hết hạn nay chỉ gửi phần thay đổi (`tranPhapDelta`); ảnh chụp chỉ gửi cho người vào / nối lại (tối đa 64 trận gần nhất, toạ độ làm tròn). Mục 2.2-4 ở trên là số TRƯỚC khi sửa.

| Người (rải / đông như nhau) | 10 | 50 | 100 |
|---|---:|---:|---:|
| Gói TB / max (byte) | 73 / 102 | 74 / 104 | 74 / 105 |
| Mỗi client (B/tick) | 0,2 | 1,2 | 2,5 (trước: 281 rải, 217 đông) |

Tổng patch + tin trận ở 100 người: rải 157,6 byte/tick (< 520), đông 375,8 byte/tick (< 600). Phép đo không tính ảnh chụp lúc vào phòng (một lần mỗi người, khoảng 5 KB khi đủ 64 trận).

Mục 5 đo khi trận bàn còn 300 giây; số hiện hành ở mục 6.

## 6. Đo lại khi trận bàn kéo dài 600 giây (#3662)

Chạy ngày 02/01/2027 trên `main` (`8f04e2f17`), cùng lệnh, cùng seed, 60 giây (1.200 tick). Mốc hết hạn ban đầu rải đều trên `(0, 600 s]`, nên trong 60 giây có 10 % số trận hết hạn rồi được đặt lại (trước là 20 %).

### 6.1 Cờ TẮT / BẬT

| Ca | Người | Cờ | Tick TB (ms) | p95 (ms) | Max (ms) | Patch (B/tick) | Tin trận (B/tick) | Tổng/client (B/tick) |
|---|---:|---|---:|---:|---:|---:|---:|---:|
| Rải (`hunt`) | 10 | Tắt | 0.051 | 0.275 | 4.00 | 54.9 | 0.0 | 54.9 |
| Rải (`hunt`) | 10 | Bật | 0.039 | 0.218 | 1.05 | 53.4 | 0.1 | 53.5 |
| Rải (`hunt`) | 50 | Tắt | 0.294 | 0.901 | 1.96 | 95.3 | 0.0 | 95.3 |
| Rải (`hunt`) | 50 | Bật | 0.386 | 1.000 | 2.29 | 98.1 | 0.6 | 98.7 |
| Rải (`hunt`) | 100 | Tắt | 1.165 | 2.060 | 5.00 | 173.3 | 0.0 | 173.3 |
| Rải (`hunt`) | 100 | Bật | 1.278 | 2.222 | 5.00 | 166.3 | 1.2 | 167.5 |
| Đông (`--crowd`) | 10 | Tắt | 0.023 | 0.164 | 1.26 | 84.0 | 0.0 | 84.0 |
| Đông (`--crowd`) | 10 | Bật | 0.035 | 0.198 | 1.00 | 84.0 | 0.1 | 84.1 |
| Đông (`--crowd`) | 50 | Tắt | 0.608 | 1.000 | 2.14 | 212.2 | 0.0 | 212.2 |
| Đông (`--crowd`) | 50 | Bật | 0.806 | 1.302 | 2.43 | 212.2 | 0.6 | 212.8 |
| Đông (`--crowd`) | 100 | Tắt | 2.034 | 3.000 | 4.45 | 373.3 | 0.0 | 373.3 |
| Đông (`--crowd`) | 100 | Bật | 2.230 | 3.381 | 4.94 | 373.3 | 1.2 | 374.6 |

### 6.2 Tin `TRAN_PHAP_DELTA_MSG` (rải và đông cho cùng số lần gửi)

| Người | Đặt lại (lần) | Lần gửi | Gói TB / max (byte) | Mỗi client (B/tick) | Tổng egress phòng (KB/s) |
|---:|---:|---:|---:|---:|---:|
| 10 | 1 | 2 | 74 / 102 | 0.1 | 0.0 |
| 50 | 5 | 10 | 73–74 / 104 | 0.6 | 0.6 |
| 100 | 10 | 20 | 73–74 / 104 | 1.2 | 2.4 |

### 6.3 Kết luận

- Tin trận giảm một nửa so với lúc 300 giây (100 người: 2,5 xuống 1,2 byte/tick mỗi client), đúng với số lần hết hạn giảm một nửa.
- 100 người, cờ bật: tick p95 cao nhất 3,381 ms (< 10 ms); tổng byte rải 167,5 (< 520), đông 374,6 (< 600). Mọi chỉ tiêu đạt.
- Chênh lệch patch giữa tắt và bật ở ca rải (173,3 và 166,3) không nên đọc là cờ làm giảm byte: ca rải có quái bị trận làm chậm và người chơi có buff nên hai lượt đi theo diễn biến khác nhau. Ca đông, nơi không ai đánh quái, hai số bằng nhau. Cờ tắt cũng khác mục 2 (158,4) vì `main` đã đổi từ đó.
- Phép đo không tính ảnh chụp lúc vào phòng (mục 5) và là một lượt trên máy đang có tải của dev khác, nên chỉ so thời gian tick với ngân sách, không so từng phần trăm với mục 2.
