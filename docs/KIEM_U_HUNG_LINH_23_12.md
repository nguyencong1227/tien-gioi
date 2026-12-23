# Báo Cáo Kiểm Chạy Thật U Hùng Lĩnh Bằng `soak:map` (23/12/2026)

> **Issue:** `#2518` (mục 83, nối sau `#2517` / `#2508` Hùng-B cho sinh 7 loài Hùng tộc + 5 cảnh/5 bầy chặn đường ở `u_hung_linh`, khuôn `#2497`).  
> **Đầu mã thực hiện đo:** `dc27f296` trên `main` (ngay sau khi `#2517` merge).  
> **Phạm vi tuân thủ mục 92:** chạy **tuần tự từng lượt MỘT** (`1` server Colyseus thật từ `freePort()` + `10` bot Nguyên Anh Hậu kỳ, tắt ngay khi xong, dữ liệu tạm ở `/tmp/tg-soak-map-*` tự xoá sạch, tuyệt đối không chạm cổng `2567` của bản chạy thật). Báo cáo chỉ thêm tài liệu, không sửa mã trò chơi.

---

## Tóm Tắt Kết Luận

| Hạng mục kiểm chạy thật | Cấu hình | Kết quả | Ghi chú chính |
| --- | --- | :---: | --- |
| 1. `u_hung_linh` lượt 1 (`ambush=off`, `330 s`) | `dc27f296`, cổng `36659`, `10 hunt` Nguyên Anh Hậu kỳ | **ĐẠT** | `64/64` quái (`64 / 61 / 64`), `7/7` loài Hùng tộc hạ từ `t=20s` (`181` lượt), `tickP95` ổn định **`0,45–1,02 ms`** (`0` overrun), `VmRSS <= 59,5 MB`, WS `1,84 KB/s/bot`, `0` lỗi, `10/10` save+soul sạch (`onMap = 10/10`, `rebornCount = 0`) |
| 2. `u_hung_linh` lượt 2 (`--ambush`, `330 s`) | `dc27f296`, cổng `33247`, `4 hunt + 6 ambush` Nguyên Anh Hậu kỳ | **ĐẠT** | `64/64` quái (`64 / 63 / 64`), `7/7` loài Hùng tộc hạ từ `t=30s` (`20` lượt), `tickP95` ổn định **`0,56–1,38 ms`** (`0` overrun), `VmRSS <= 59,5 MB`, WS `1,00 KB/s/bot`, `0` lỗi, `10/10` save+soul sạch (`onMap = 10/10`, `rebornCount = 0`, `0` đấu trường treo) |

> **Lưu ý về trùm:** Sau lát Hùng-B (`#2517`), `U_HUNG_LINH.monsterCap` gồm 7 loài Hùng tộc Nguyên Anh (tổng `64`, gồm tinh anh `hung_u_lanh` và loài bậc cao `thai_nhac_hung`); trùm Hùng tộc chưa đưa vào `monsterCap` (`bossAddsCap = 0`, trần đỉnh hợp lệ `64`).

---

## 1. Lượt 1 `soak:map` (`ambush=off`, `10` Bot, `330 s`)

```bash
npm run soak:map -w server -- --map=u_hung_linh --bots=10 --secs=330
```

- **Đầu mã:** `dc27f296` | **Cổng tạm:** `36659` | **Thời lượng:** `330 s` | **Bot:** `10` (`10` săn + `0` đi hoang, Nguyên Anh Hậu kỳ) | **Chặn đường:** TẮT | **Kết luận:** **ĐẠT** (exit `0`)

### 1.1. Chỉ số vận hành & toàn vẹn

| Chỉ số | Giá trị đo được | Ngưỡng / Tiêu chí | Đánh giá |
| --- | --- | --- | :---: |
| Số quái phòng `world_u_hung_linh` (đầu / thấp / cao) | `64` / `61` / `64` | Khớp `64` (`monsterCap`, `bossAddsCap = 0`) | ĐẠT |
| Loài thường bị hạ >= 1 lần | `7/7` (`6/7` ở `t=10s`, đủ `7/7` từ `t=20s`) | Đủ `7/7` | ĐẠT |
| Chiến đấu (đánh thường / chiêu / nhặt đồ) | `2394` / `2552` / `94` | Giao chiến thật | ĐẠT |
| `tickP95` đỉnh (sau khởi động / overrun) | `1,02 ms` (dải `0,45–1,02 ms`, max `3,23 ms`, overrun `0`; khởi động `t<=0s`: `1,65 ms`) | `< 10 ms` | ĐẠT |
| `VmRSS` server (đầu / đỉnh / cuối) | `59,5` / `59,5` / `57,2 MB` | `<= 3.072 MB` (mục 92) | ĐẠT |
| Độ trễ vòng lặp p99 / Băng thông WS | `21,4 ms` / `1,84 KB/s/bot` | Ổn định | ĐẠT |
| `writes.failed` / Lỗi server / Lỗi bot | `0` / `0` / `0` | `0 / 0 / 0` | ĐẠT |
| `auditSavesDirectory` (hồ sơ / chân linh) | `10/10` hồ sơ, `10/10` chân linh (`0` lỗi) | `0` tệp hỏng | ĐẠT |
| Số lần bot đầu thai rời bản đồ (`limbo -> rebirth`) | `0` (`onMap` giữ `10/10` suốt `330 s`) | Ghi nhận theo dõi | — |

### 1.2. Chi tiết từng loài theo `monsterCap`

| Loài (`kind`) | Tên | Vai trò | `monsterCap` | Thấy trên phòng | Số lần bị hạ | Trạng thái |
| --- | --- | :---: | ---: | :---: | ---: | :---: |
| `hung_au` | Hùng Ấu | Thường | 14 | Có | 34 | ✓ ĐẠT |
| `hung_non` | Hắc Hùng | Thường | 12 | Có | 30 | ✓ ĐẠT |
| `thiet_bi_hung` | Thiết Bì Hùng | Thường | 12 | Có | 43 | ✓ ĐẠT |
| `ban_son_hung` | Bàn Sơn Hùng | Thường | 8 | Có | 15 | ✓ ĐẠT |
| `kim_boi_hung` | Kim Bối Hùng | Thường | 8 | Có | 32 | ✓ ĐẠT |
| `hung_u_lanh` | U Lĩnh Hùng | Tinh anh | 4 | Có | 9 | ✓ ĐẠT |
| `thai_nhac_hung` | Thái Nhạc Hùng | Thường bậc cao | 6 | Có | 18 | ✓ ĐẠT |
| **Tổng** | — | — | **64** | — | **181** | **ĐẠT** |

---

## 2. Lượt 2 `soak:map --ambush` (`10` Bot, `330 s`)

```bash
npm run soak:map -w server -- --map=u_hung_linh --bots=10 --secs=330 --ambush
```

- **Đầu mã:** `dc27f296` | **Cổng tạm:** `33247` | **Thời lượng:** `330 s` | **Bot:** `10` (`4` săn + `6` đi hoang, Nguyên Anh Hậu kỳ) | **Chặn đường:** BẬT | **Kết luận:** **ĐẠT** (exit `0`)

### 2.1. Chỉ số vận hành & toàn vẹn

| Chỉ số | Giá trị đo được | Ngưỡng / Tiêu chí | Đánh giá |
| --- | --- | --- | :---: |
| Số quái phòng `world_u_hung_linh` (đầu / thấp / cao) | `64` / `63` / `64` | Khớp `64` (`monsterCap`, `bossAddsCap = 0`) | ĐẠT |
| Loài thường bị hạ >= 1 lần | `7/7` (`3/7` ở `t=10s`, `6/7` ở `t=20s`, đủ `7/7` từ `t=30s`) | Đủ `7/7` | ĐẠT |
| Chiến đấu (đánh thường / chiêu / nhặt đồ) | `288` / `310` / `201` | Giao chiến thật | ĐẠT |
| `tickP95` đỉnh (sau khởi động / overrun) | `1,38 ms` (dải `0,56–1,38 ms`, max `4,80 ms`, overrun `0`; khởi động `t<=0s`: `1,38 ms`) | `< 10 ms` | ĐẠT |
| `VmRSS` server (đầu / đỉnh / cuối) | `59,5` / `59,5` / `57,2 MB` | `<= 3.072 MB` (mục 92) | ĐẠT |
| Độ trễ vòng lặp p99 / Băng thông WS | `21,5 ms` / `1,00 KB/s/bot` | Ổn định | ĐẠT |
| `writes.failed` / Lỗi server / Lỗi bot | `0` / `0` / `0` | `0 / 0 / 0` | ĐẠT |
| `auditSavesDirectory` (hồ sơ / chân linh) | `10/10` hồ sơ, `10/10` chân linh (`0` lỗi) | `0` tệp hỏng | ĐẠT |
| Số lần bot đầu thai rời bản đồ (`limbo -> rebirth`) | `0` (`onMap` giữ `10/10` suốt `330 s`) | Ghi nhận theo dõi | — |

### 2.2. Chi tiết từng loài theo `monsterCap`

| Loài (`kind`) | Tên | Vai trò | `monsterCap` | Thấy trên phòng | Số lần bị hạ | Trạng thái |
| --- | --- | :---: | ---: | :---: | ---: | :---: |
| `hung_au` | Hùng Ấu | Thường | 14 | Có | 2 | ✓ ĐẠT |
| `hung_non` | Hắc Hùng | Thường | 12 | Có | 4 | ✓ ĐẠT |
| `thiet_bi_hung` | Thiết Bì Hùng | Thường | 12 | Có | 4 | ✓ ĐẠT |
| `ban_son_hung` | Bàn Sơn Hùng | Thường | 8 | Có | 2 | ✓ ĐẠT |
| `kim_boi_hung` | Kim Bối Hùng | Thường | 8 | Có | 4 | ✓ ĐẠT |
| `hung_u_lanh` | U Lĩnh Hùng | Tinh anh | 4 | Có | 1 | ✓ ĐẠT |
| `thai_nhac_hung` | Thái Nhạc Hùng | Thường bậc cao | 6 | Có | 3 | ✓ ĐẠT |
| **Tổng** | — | — | **64** | — | **20** | **ĐẠT** |

### 2.3. Chặn đường (`--ambush`)

- Lượt bị chặn tự nhiên (`ambushOffer`): `0` trong cửa sổ `150 s` sau cooldown ban đầu (`AMBUSH_ARM_MS = 180 s`; 5 cảnh và 5 bầy `u_hung_linh` trong `shared/src/ambush-data.ts` có `minStep = 16–17`, `maxStep = 18`, khớp bậc Nguyên Anh Hậu kỳ = bậc `18` của bot, xác suất 0 lượt tự nhiên trong cửa sổ 150 s với 6 bot nằm trong biên ngẫu nhiên bình thường tương tự lượt `--ambush` ở `#2497`).
- Vào đấu trường solo (`arena_u_hung_linh`): `0` (đỉnh đồng thời: `0`, còn treo lúc cuối: **`0`**) | Chết thật trong đấu trường: `0`.

---

## 3. Kết Luận

- **Bản đồ `u_hung_linh` (`dc27f296`, sau `#2517` Hùng-B):** sinh khớp **`64/64` quái** (7 loài Hùng tộc Nguyên Anh, `bossAddsCap = 0`), đủ `7/7` loài bị hạ ngay từ `t=20s` / `t=30s` ở cả hai lượt (`181` và `20` lượt hạ), `tickP95` ổn định **`0,45–1,38 ms`** (`0` overrun), `VmRSS <= 59,5 MB`, WS `1,00–1,84 KB/s/bot`, `writes.failed = 0`, `0` lỗi server/bot, `20/20` hồ sơ và `20/20` chân linh sạch, `onMap = 10/10` và `rebornCount = 0` suốt cả hai lượt.
- **Không phát hiện lỗi mã trò chơi nào** trên `u_hung_linh` cần mở issue `dev-a`. Khi lát Hùng-C sinh trùm Hùng tộc vào `monsterCap`, sẽ chạy bổ sung đợt kiểm có trùm tương tự `#2497`.
