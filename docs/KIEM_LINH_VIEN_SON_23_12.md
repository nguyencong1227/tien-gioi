# Báo Cáo Kiểm Chạy Thật Linh Viên Sơn Bằng `soak:map` (23/12/2026)

> **Issue:** `#2476` (mục 83, nối sau `#2470` Viên-B cho sinh 64 quái Viên tộc + chặn đường ở `linh_vien_son` và `#2468` `docs/KIEM_MA_XA_HO_LAM_23_12.md`).  
> **Đầu mã thực hiện đo:** `4481654d` trên nhánh `c/2476-soak-map-adds-vien` (nền `main` `4307909b`, kèm phần cộng `bossAddsCap` của công cụ `soak:map`; không đổi mã trò chơi).  
> **Phạm vi tuân thủ mục 92:** chạy **tuần tự từng lượt MỘT** (`1` server Colyseus thật từ `freePort()` + `10` bot Hóa Thần Hậu kỳ, tắt ngay khi xong, dữ liệu tạm ở `/tmp/tg-soak-map-*` tự xoá sạch, tuyệt đối không chạm cổng `2567` của bản chạy thật).

---

## Tóm Tắt Kết Luận

| Hạng mục kiểm chạy thật | Cấu hình | Kết quả | Ghi chú chính |
| --- | --- | :---: | --- |
| 1. `linh_vien_son` lượt 1 (`ambush=off`, `330 s`) | 1 server cổng `35655` + 10 bot Hóa Thần Hậu kỳ (`10 hunt`) | **ĐẠT** | `64/64` quái, `7/7` loài Viên tộc bị hạ ngay từ `t=10s` (`59` lượt), `tickP95` ổn định **`0,41–0,96 ms`** (`0` overrun), `VmRSS <= 62,0 MB`, `0` lỗi, `10/10` save+soul sạch |
| 2. `linh_vien_son` lượt 2 (`--ambush`, `330 s`) | 1 server cổng `34605` + 10 bot Hóa Thần Hậu kỳ (`4 hunt + 6 ambush`) | **ĐẠT** | `64/64` quái, `7/7` loài Viên tộc bị hạ ngay từ `t=10s` (`69` lượt), `tickP95` ổn định **`0,42–0,76 ms`** (`0` overrun), `VmRSS <= 59,2 MB`, `0` lỗi, `10/10` save+soul sạch; nổ tự nhiên **`2` lượt chặn đường** (`1 fight -> won`, `1 flee_coin -> fled`, **`0` đấu trường treo**) |

> **Lưu ý về trùm:** Sau lát Viên-B (`#2470`), `LINH_VIEN_SON.monsterCap` gồm 7 loài Viên tộc Hóa Thần (tổng `64`, gồm tinh anh `vien_tinh_anh` và loài bậc cao `bach_mi_vien_ton`); hai trùm `vien_lao_to` và `thinh_phap_vien_vuong` chưa đưa vào `monsterCap` (`bossAddsCap = 0`).

---

## 1. Lượt 1 `soak:map` (`ambush=off`, `10` Bot, `330 s`)

```bash
npm run soak:map -w server -- --map=linh_vien_son --bots=10 --secs=330
```

- **Đầu mã:** `4481654d` | **Cổng tạm:** `35655` | **Thời lượng:** `330 s` | **Bot:** `10` (`10` săn + `0` đi hoang, Hóa Thần Hậu kỳ) | **Chặn đường:** TẮT | **Kết luận:** **ĐẠT** (exit `0`)

### 1.1. Chỉ số vận hành & toàn vẹn

| Chỉ số | Giá trị đo được | Ngưỡng / Tiêu chí | Đánh giá |
| --- | --- | --- | :---: |
| Số quái phòng `world_linh_vien_son` (đầu / thấp / cao) | `64` / `57` / `64` | Khớp `64` (`monsterCap`) | ĐẠT |
| Loài thường bị hạ >= 1 lần | `7/7` (đủ từ `t=10s`) | Đủ `7/7` | ĐẠT |
| Chiến đấu (đánh thường / chiêu / nhặt đồ) | `122` / `348` / `54` | Giao chiến thật | ĐẠT |
| `tickP95` đỉnh (sau khởi động / overrun) | `0,96 ms` (dải `0,41–0,96 ms`, max `5,69 ms`, overrun `0`; khởi động `t<=0s`: `1,61 ms`) | `< 10 ms` | ĐẠT |
| `VmRSS` server (đầu / đỉnh / cuối) | `62,0` / `62,0` / `58,8 MB` | `<= 3.072 MB` (mục 92) | ĐẠT |
| Độ trễ vòng lặp p99 / Băng thông WS | `21,4 ms` / `0,84 KB/s/bot` | Ổn định | ĐẠT |
| `writes.failed` / Lỗi server / Lỗi bot | `0` / `0` / `0` | `0 / 0 / 0` | ĐẠT |
| `auditSavesDirectory` (hồ sơ / chân linh) | `10/10` hồ sơ, `10/10` chân linh (`0` lỗi) | `0` tệp hỏng | ĐẠT |
| Số lần bot đầu thai rời bản đồ (`limbo -> rebirth`) | `2` (`onMap` giữ `9–10/10`) | Ghi nhận theo dõi | — |

### 1.2. Chi tiết từng loài theo `monsterCap`

| Loài (`kind`) | Tên | Vai trò | `monsterCap` | Thấy trên phòng | Số lần bị hạ | Trạng thái |
| --- | --- | :---: | ---: | :---: | ---: | :---: |
| `da_vien` | Dã Viên | Thường | 14 | Có | 11 | ✓ ĐẠT |
| `vien_con` | Bạch Viên | Thường | 12 | Có | 16 | ✓ ĐẠT |
| `vien_linh` | Linh Viên | Thường | 12 | Có | 9 | ✓ ĐẠT |
| `thong_ty_vien` | Thông Tý Viên | Thường | 8 | Có | 8 | ✓ ĐẠT |
| `vien_tinh_anh` | Kim Cương Viên | Tinh anh | 4 | Có | 3 | ✓ ĐẠT |
| `thinh_kinh_bach_vien` | Thính Kinh Bạch Viên | Thường | 8 | Có | 7 | ✓ ĐẠT |
| `bach_mi_vien_ton` | Bạch Mi Viên Tôn | Thường bậc cao | 6 | Có | 5 | ✓ ĐẠT |
| **Tổng** | — | — | **64** | — | **59** | **ĐẠT** |

---

## 2. Lượt 2 `soak:map --ambush` (`10` Bot, `330 s`)

```bash
npm run soak:map -w server -- --map=linh_vien_son --bots=10 --secs=330 --ambush
```

- **Đầu mã:** `4481654d` | **Cổng tạm:** `34605` | **Thời lượng:** `330 s` | **Bot:** `10` (`4` săn + `6` đi hoang, Hóa Thần Hậu kỳ) | **Chặn đường:** BẬT | **Kết luận:** **ĐẠT** (exit `0`)

### 2.1. Chỉ số vận hành & toàn vẹn

| Chỉ số | Giá trị đo được | Ngưỡng / Tiêu chí | Đánh giá |
| --- | --- | --- | :---: |
| Số quái phòng `world_linh_vien_son` (đầu / thấp / cao) | `64` / `63` / `64` | Khớp `64` (`monsterCap`) | ĐẠT |
| Loài thường bị hạ >= 1 lần | `7/7` (đủ từ `t=10s`) | Đủ `7/7` | ĐẠT |
| Chiến đấu (đánh thường / chiêu / nhặt đồ) | `191` / `409` / `915` | Giao chiến thật | ĐẠT |
| `tickP95` đỉnh (sau khởi động / overrun) | `0,76 ms` (dải `0,42–0,76 ms`, max `2,59 ms`, overrun `0`; khởi động `t<=0s`: `2,02 ms`) | `< 10 ms` | ĐẠT |
| `VmRSS` server (đầu / đỉnh / cuối) | `59,2` / `59,2` / `56,9 MB` | `<= 3.072 MB` (mục 92) | ĐẠT |
| Độ trễ vòng lặp p99 / Băng thông WS | `21,7 ms` / `1,34 KB/s/bot` | Ổn định | ĐẠT |
| `writes.failed` / Lỗi server / Lỗi bot | `0` / `0` / `0` | `0 / 0 / 0` | ĐẠT |
| `auditSavesDirectory` (hồ sơ / chân linh) | `10/10` hồ sơ, `10/10` chân linh (`0` lỗi) | `0` tệp hỏng | ĐẠT |
| Số lần bot đầu thai rời bản đồ (`limbo -> rebirth`) | `7` (`onMap` giữ `6–10/10`) | Ghi nhận theo dõi | — |

### 2.2. Chi tiết từng loài theo `monsterCap`

| Loài (`kind`) | Tên | Vai trò | `monsterCap` | Thấy trên phòng | Số lần bị hạ | Trạng thái |
| --- | --- | :---: | ---: | :---: | ---: | :---: |
| `da_vien` | Dã Viên | Thường | 14 | Có | 14 | ✓ ĐẠT |
| `vien_con` | Bạch Viên | Thường | 12 | Có | 15 | ✓ ĐẠT |
| `vien_linh` | Linh Viên | Thường | 12 | Có | 7 | ✓ ĐẠT |
| `thong_ty_vien` | Thông Tý Viên | Thường | 8 | Có | 11 | ✓ ĐẠT |
| `vien_tinh_anh` | Kim Cương Viên | Tinh anh | 4 | Có | 6 | ✓ ĐẠT |
| `thinh_kinh_bach_vien` | Thính Kinh Bạch Viên | Thường | 8 | Có | 9 | ✓ ĐẠT |
| `bach_mi_vien_ton` | Bạch Mi Viên Tôn | Thường bậc cao | 6 | Có | 7 | ✓ ĐẠT |
| **Tổng** | — | — | **64** | — | **69** | **ĐẠT** |

### 2.3. Chặn đường (`--ambush`)

- Lượt bị chặn tự nhiên (`ambushOffer`): **`2`** | Vào đấu trường solo (`arena_linh_vien_son`): **`1`** (đỉnh đồng thời: **`1`**, còn treo lúc cuối: **`0`**) | Chết thật trong đấu trường: **`0`**.
- Lựa chọn: `fight = 1`, `flee_coin = 1` | Kết cục: **`won = 1`**, **`fled = 1`**.
- Bầy chặn đường đã nổ: `Thông Tý Viên Chặn Lối (normal) = 1`, `Linh Viên Lẻ Bầy (normal) = 1`.

---

## 3. Kết Luận

- **Bản đồ `linh_vien_son` (Viên-B `#2470`):** sinh khớp **`64/64` quái** (7 loài Viên tộc Hóa Thần), đủ `7/7` loài bị hạ ngay từ `t=10s` ở cả hai lượt (`59` và `69` lượt hạ), `tickP95` ổn định `0,41–0,96 ms` (`0` overrun), `VmRSS <= 62,0 MB`, `writes.failed = 0`, `0` lỗi server/bot, `20/20` hồ sơ và `20/20` chân linh sạch.
- **Chặn đường & đấu trường solo `arena_linh_vien_son`:** nổ tự nhiên đủ cả hai nhánh `fight -> won` (`0` đấu trường treo) và `flee_coin -> fled`.
- **Không phát hiện lỗi mã trò chơi nào** trên `linh_vien_son` cần mở issue `dev-a`.
