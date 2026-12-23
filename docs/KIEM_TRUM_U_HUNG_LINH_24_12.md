# Báo Cáo Kiểm Chạy Thật U Hùng Lĩnh Sau Khi Có Trùm U Hùng Vương (`soak:map`, 24/12/2026)

> **Tham chiếu:** `#2525` / `#2537` (mục 83, lát Hùng-A2 cho sinh trùm `u_hung_vuong` ở `u_hung_linh`; nối tiếp `docs/KIEM_U_HUNG_LINH_23_12.md` của `#2518` và khuôn `#2497`).  
> **Đầu mã thực hiện đo:** `1a418df8` trên `main` (ngay sau khi `#2537` merge).  
> **Phạm vi tuân thủ mục 92:** chạy **tuần tự từng lượt MỘT** (`1` server Colyseus thật từ `freePort()` + `10` bot Nguyên Anh Hậu kỳ, tắt ngay khi xong, dữ liệu tạm ở `/tmp/tg-soak-map-*` tự xoá sạch, tuyệt đối không chạm cổng `2567` của bản chạy thật). Báo cáo chỉ thêm tài liệu, không sửa mã trò chơi.

---

## Tóm Tắt Kết Luận

| Hạng mục kiểm chạy thật | Cấu hình | Kết quả | Ghi chú chính |
| --- | --- | :---: | --- |
| 1. `u_hung_linh` lượt 1 (`ambush=off`, `330 s`) | `1a418df8`, cổng `36577`, `10 hunt` Nguyên Anh Hậu kỳ | **ĐẠT** | `65/65` quái (đỉnh **`67 <= 67`** tại `t=100, 310s` khi `u_hung_vuong` triệu hồi `+2` Hắc Hùng rồi tự về `65`), `7/7` loài thường hạ từ `t=20s` (`216` lượt), **trùm `u_hung_vuong` có mặt & bị hạ `1` lần**, `tickP95` ổn định **`0,56–0,93 ms`** (`0` overrun), `VmRSS <= 61,9 MB`, WS `2,14 KB/s/bot`, `0` lỗi, `10/10` save+soul sạch |
| 2. `u_hung_linh` lượt 2 (`--ambush`, `330 s`) | `1a418df8`, cổng `44307`, `4 hunt + 6 ambush` Nguyên Anh Hậu kỳ | **ĐẠT** | `65/65` quái (đỉnh **`65 <= 67`**), `7/7` loài thường hạ từ `t=50s` (`18` lượt), trùm `u_hung_vuong` có mặt, **nổ tự nhiên `1` lượt chặn đường** (`Bầy Sói Chiếm Bia Thề (elite)` -> `fight` -> `won`, **`0` đấu trường treo**), `tickP95` ổn định **`0,40–0,92 ms`** (`0` overrun), `VmRSS <= 61,6 MB`, WS `1,07 KB/s/bot`, `0` lỗi, `10/10` save+soul sạch |

> **Cấu hình `u_hung_linh` sau `#2537`:** `monsterCap = 65` (`7` loài Hùng thường Nguyên Anh + `1` trùm `u_hung_vuong`) | `bossAddsCap = 2` (`u_hung_vuong.maxAdds = 2`, chiêu `trieu_hac_hung` triệu hồi `hung_non`) | Trần đỉnh hợp lệ: **`67`**.

---

## 1. Lượt 1 `soak:map` (`ambush=off`, `10` Bot, `330 s`)

```bash
npm run soak:map -w server -- --map=u_hung_linh --bots=10 --secs=330
```

- **Đầu mã:** `1a418df8` | **Cổng tạm:** `36577` | **Thời lượng:** `330 s` | **Bot:** `10` (`10` săn + `0` đi hoang, Nguyên Anh Hậu kỳ) | **Chặn đường:** TẮT | **Kết luận:** **ĐẠT** (exit `0`)

### 1.1. Chỉ số vận hành & toàn vẹn

| Chỉ số | Giá trị đo được | Ngưỡng / Tiêu chí | Đánh giá |
| --- | --- | --- | :---: |
| Số quái phòng `world_u_hung_linh` (đầu / thấp / cao) | `65` / `61` / `67` (`t=100, 310s` rồi về `65`) | Khớp `65` (`monsterCap`, đỉnh `<= 67` gồm `+2` quái con trùm) | ĐẠT |
| Loài thường bị hạ >= 1 lần | `7/7` (`5/7` ở `t=10s`, đủ `7/7` từ `t=20s`) | Đủ `7/7` | ĐẠT |
| Chiến đấu (đánh thường / chiêu / nhặt đồ) | `3092` / `3164` / `1218` | Giao chiến thật | ĐẠT |
| `tickP95` đỉnh (sau khởi động / overrun) | `0,93 ms` (dải `0,56–0,93 ms`, max `6,77 ms`, overrun `0`; khởi động `t<=0s`: `1,73 ms`) | `< 10 ms` | ĐẠT |
| `VmRSS` server (đầu / đỉnh / cuối) | `61,9` / `61,9` / `59,3 MB` | `<= 3.072 MB` (mục 92) | ĐẠT |
| Độ trễ vòng lặp p99 / Băng thông WS | `21,5 ms` / `2,14 KB/s/bot` | Ổn định | ĐẠT |
| `writes.failed` / Lỗi server / Lỗi bot | `0` / `0` / `0` | `0 / 0 / 0` | ĐẠT |
| `auditSavesDirectory` (hồ sơ / chân linh) | `10/10` hồ sơ, `10/10` chân linh (`0` lỗi) | `0` tệp hỏng | ĐẠT |
| Số lần bot đầu thai rời bản đồ (`limbo -> rebirth`) | `6` (`onMap` giữ `9–10/10`) | Ghi nhận theo dõi | — |

### 1.2. Chi tiết từng loài theo `monsterCap`

| Loài (`kind`) | Tên | Vai trò | `monsterCap` | Thấy trên phòng | Số lần bị hạ | Trạng thái |
| --- | --- | :---: | ---: | :---: | ---: | :---: |
| `hung_au` | Hùng Ấu | Thường | 14 | Có | 40 | ✓ ĐẠT |
| `hung_non` | Hắc Hùng | Thường | 12 | Có | 43 | ✓ ĐẠT |
| `thiet_bi_hung` | Thiết Bì Hùng | Thường | 12 | Có | 39 | ✓ ĐẠT |
| `ban_son_hung` | Bàn Sơn Hùng | Thường | 8 | Có | 25 | ✓ ĐẠT |
| `kim_boi_hung` | Kim Bối Hùng | Thường | 8 | Có | 30 | ✓ ĐẠT |
| `hung_u_lanh` | U Lĩnh Hùng | Tinh anh | 4 | Có | 16 | ✓ ĐẠT |
| `thai_nhac_hung` | Thái Nhạc Hùng | Thường bậc cao | 6 | Có | 23 | ✓ ĐẠT |
| `u_hung_vuong` | U Hùng Vương | Trùm | 1 | Có | 1 | Trùm (có mặt) |
| **Tổng** | — | — | **65** | — | **217** | **ĐẠT** |

---

## 2. Lượt 2 `soak:map --ambush` (`10` Bot, `330 s`)

```bash
npm run soak:map -w server -- --map=u_hung_linh --bots=10 --secs=330 --ambush
```

- **Đầu mã:** `1a418df8` | **Cổng tạm:** `44307` | **Thời lượng:** `330 s` | **Bot:** `10` (`4` săn + `6` đi hoang, Nguyên Anh Hậu kỳ) | **Chặn đường:** BẬT | **Kết luận:** **ĐẠT** (exit `0`)

### 2.1. Chỉ số vận hành & toàn vẹn

| Chỉ số | Giá trị đo được | Ngưỡng / Tiêu chí | Đánh giá |
| --- | --- | --- | :---: |
| Số quái phòng `world_u_hung_linh` (đầu / thấp / cao) | `65` / `65` / `65` | Khớp `65` (`monsterCap`, đỉnh `<= 67` gồm `+2` quái con trùm) | ĐẠT |
| Loài thường bị hạ >= 1 lần | `7/7` (`4/7` ở `t=10s`, đủ `7/7` từ `t=50s`) | Đủ `7/7` | ĐẠT |
| Chiến đấu (đánh thường / chiêu / nhặt đồ) | `277` / `290` / `12` | Giao chiến thật | ĐẠT |
| `tickP95` đỉnh (sau khởi động / overrun) | `0,92 ms` (dải `0,40–0,92 ms`, max `4,72 ms`, overrun `0`; khởi động `t<=0s`: `1,08 ms`) | `< 10 ms` | ĐẠT |
| `VmRSS` server (đầu / đỉnh / cuối) | `61,6` / `61,6` / `58,7 MB` | `<= 3.072 MB` (mục 92) | ĐẠT |
| Độ trễ vòng lặp p99 / Băng thông WS | `22,6 ms` / `1,07 KB/s/bot` | Ổn định | ĐẠT |
| `writes.failed` / Lỗi server / Lỗi bot | `0` / `0` / `0` | `0 / 0 / 0` | ĐẠT |
| `auditSavesDirectory` (hồ sơ / chân linh) | `10/10` hồ sơ, `10/10` chân linh (`0` lỗi) | `0` tệp hỏng | ĐẠT |
| Số lần bot đầu thai rời bản đồ (`limbo -> rebirth`) | `8` (`onMap` giữ `9–10/10`) | Ghi nhận theo dõi | — |

### 2.2. Chi tiết từng loài theo `monsterCap`

| Loài (`kind`) | Tên | Vai trò | `monsterCap` | Thấy trên phòng | Số lần bị hạ | Trạng thái |
| --- | --- | :---: | ---: | :---: | ---: | :---: |
| `hung_au` | Hùng Ấu | Thường | 14 | Có | 4 | ✓ ĐẠT |
| `hung_non` | Hắc Hùng | Thường | 12 | Có | 1 | ✓ ĐẠT |
| `thiet_bi_hung` | Thiết Bì Hùng | Thường | 12 | Có | 4 | ✓ ĐẠT |
| `ban_son_hung` | Bàn Sơn Hùng | Thường | 8 | Có | 5 | ✓ ĐẠT |
| `kim_boi_hung` | Kim Bối Hùng | Thường | 8 | Có | 1 | ✓ ĐẠT |
| `hung_u_lanh` | U Lĩnh Hùng | Tinh anh | 4 | Có | 2 | ✓ ĐẠT |
| `thai_nhac_hung` | Thái Nhạc Hùng | Thường bậc cao | 6 | Có | 1 | ✓ ĐẠT |
| `u_hung_vuong` | U Hùng Vương | Trùm | 1 | Có | 0 | Trùm (có mặt) |
| **Tổng** | — | — | **65** | — | **18** | **ĐẠT** |

### 2.3. Chặn đường (`--ambush`)

- Lượt bị chặn tự nhiên (`ambushOffer`): **`1`** (tại `t=240s`) | Vào đấu trường solo (`arena_u_hung_linh`): **`1`** (đỉnh đồng thời: **`1`**, còn treo lúc cuối: **`0`**) | Chết thật trong đấu trường: **`0`**.
- Lựa chọn: `fight = 1` | Kết cục: **`won = 1`**.
- Bầy chặn đường đã nổ: **`Bầy Sói Chiếm Bia Thề (elite) = 1`**.

---

## 3. Kết Luận

- **Bản đồ `u_hung_linh` (`1a418df8`, sau `#2537` Hùng-A2):** sinh khớp **`65/65` quái** (`7` loài Hùng thường + `1` trùm `u_hung_vuong`), đỉnh **`67 <= 67`** (`+2` Hắc Hùng triệu hồi ở `t=100, 310s` rồi tự về `65`), đủ `7/7` loài thường và **trùm `u_hung_vuong` có mặt + bị hạ `1` lần** ở lượt 1; `tickP95` ổn định **`0,40–0,93 ms`** (`0` overrun), `VmRSS <= 61,9 MB`, WS `1,07–2,14 KB/s/bot`, `writes.failed = 0`, `0` lỗi server/bot, `20/20` hồ sơ và `20/20` chân linh sạch.
- **Đấu trường solo `arena_u_hung_linh`:** nổ tự nhiên bầy `Bầy Sói Chiếm Bia Thề (elite)` và hoàn tất trọn vòng `fight -> won`, **`0` đấu trường treo**.
- **Tổng hợp 5/5 bản đồ yêu tộc có trùm (mục 83):** `ma_xa_hoang`, `ho_lam_hai` (`docs/KIEM_MA_XA_HO_LAM_23_12.md`), `liet_ho_hoang`, `linh_vien_son` (`docs/KIEM_TRUM_HO_VIEN_23_12.md`) và `u_hung_linh` (báo cáo này) đều XANH trên phòng thật sau khi có trùm. Không phát hiện lỗi mã trò chơi nào cần mở issue `dev-a`.
