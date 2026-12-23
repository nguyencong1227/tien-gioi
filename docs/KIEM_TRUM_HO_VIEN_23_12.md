# Báo Cáo Kiểm Chạy Thật Liệt Hổ Hoang & Linh Viên Sơn Sau Khi Có Trùm (`soak:map`, 23/12/2026)

> **Issue:** `#2497` (mục 83, nối sau `#2493` Hổ-C sinh `bach_sat_ho_vuong` ở `liet_ho_hoang` và `#2495` Viên-C sinh `vien_lao_to` + `thinh_phap_vien_vuong` ở `linh_vien_son`).  
> **Đầu mã thực hiện đo:**
>
> - `liet_ho_hoang`: `1c9ffd74` trên `main` (sau `#2493` Hổ-C).
> - `linh_vien_son`: `448ebb6c` trên `main` (sau `#2495` Viên-C).
>
> **Phạm vi tuân thủ mục 92:** chạy **tuần tự từng lượt MỘT** (`1` server Colyseus thật từ `freePort()` + `10` bot Hóa Thần Hậu kỳ, tắt ngay khi xong, dữ liệu tạm ở `/tmp/tg-soak-map-*` tự xoá sạch, tuyệt đối không chạm cổng `2567` của bản chạy thật). Báo cáo chỉ thêm tài liệu, không sửa mã trò chơi.

---

## Tóm Tắt Kết Luận

| Hạng mục kiểm chạy thật | Cấu hình | Kết quả | Ghi chú chính |
| --- | --- | :---: | --- |
| 1. `liet_ho_hoang` lượt 1 (`ambush=off`, `330 s`) | `1c9ffd74`, cổng `44025`, `10 hunt` Hóa Thần Hậu kỳ | **ĐẠT** | `65/65` quái (đỉnh **`66 <= 67`** gồm `+2` quái con trùm tại `t=90s`), `7/7` loài thường hạ từ `t=10s` (`174` lượt), **trùm `bach_sat_ho_vuong` bị hạ `2` lần**, `tickP95` ổn định **`0,47–1,17 ms`** (`0` overrun), `VmRSS <= 59,0 MB`, WS `1,21 KB/s/bot`, `0` lỗi, `10/10` save+soul sạch |
| 2. `liet_ho_hoang` lượt 2 (`--ambush`, `330 s`) | `1c9ffd74`, cổng `33099`, `4 hunt + 6 ambush` Hóa Thần Hậu kỳ | **ĐẠT** | `65/65` quái (đỉnh **`65 <= 67`**), `7/7` loài thường hạ từ `t=20s` (`59` lượt), trùm `bach_sat_ho_vuong` có mặt, `tickP95` ổn định **`0,44–1,17 ms`** (`0` overrun), `VmRSS <= 61,9 MB`, WS `1,33 KB/s/bot`, `0` lỗi, `10/10` save+soul sạch (`0` đấu trường treo) |
| 3. `linh_vien_son` lượt 1 (`ambush=off`, `330 s`) | `448ebb6c`, cổng `44011`, `10 hunt` Hóa Thần Hậu kỳ | **ĐẠT** | `66/66` quái (đỉnh **`66 <= 67`** gồm `+1` quái con trùm), `7/7` loài thường hạ từ `t=10s` (`71` lượt), **cả 2 trùm đều có mặt và `vien_lao_to` bị hạ `3` lần**, `tickP95` ổn định **`0,41–0,94 ms`** (`0` overrun), `VmRSS <= 59,3 MB`, WS `1,28 KB/s/bot`, `0` lỗi, `10/10` save+soul sạch |
| 4. `linh_vien_son` lượt 2 (`--ambush`, `330 s`) | `448ebb6c`, cổng `33871`, `4 hunt + 6 ambush` Hóa Thần Hậu kỳ | **ĐẠT** | `66/66` quái (đỉnh **`67 <= 67`** tại `t=40, 80, 90s` khi trùm gọi `+1` quái con rồi tự về `66`), `7/7` loài thường hạ từ `t=20s` (`32` lượt), **trùm `thinh_phap_vien_vuong` bị hạ `2` lần**, `tickP95` ổn định **`0,58–1,06 ms`** (`0` overrun), `VmRSS <= 61,9 MB`, WS `0,90 KB/s/bot`, `0` lỗi, `10/10` save+soul sạch (`rebornCount = 0`, `0` đấu trường treo) |

> **Tổng hợp đủ 4 bản đồ yêu tộc có trùm (mục 83):** hai bản đồ yêu tộc trước đó (`ma_xa_hoang`: `64` quái + `bossAddsCap = 2`, đỉnh `66 <= 66`; `ho_lam_hai`: `64` quái + `bossAddsCap = 2`, đỉnh `64 <= 66`) đã được đo đủ 4 lượt `330 s` trong `docs/KIEM_MA_XA_HO_LAM_23_12.md` (`#2468`) và khung cộng `bossAddsCap` trong `soak:map` đã được chốt tại `#2482`. Cả 4/4 bản đồ yêu tộc đều xanh trên phòng thật sau khi có trùm.

---

## Phần A — Liệt Hổ Hoang (`liet_ho_hoang`, sau `#2493` Hổ-C)

- `monsterCap`: **65** (`7` loài Hổ thường + `1` trùm `bach_sat_ho_vuong`) | `bossAddsCap`: **`2`** (`bach_sat_ho_vuong.maxAdds = 2`) | Trần đỉnh hợp lệ: **`67`**.

### A.1. Lượt 1 (`ambush=off`, `10` Bot, `330 s`)

```bash
npm run soak:map -w server -- --map=liet_ho_hoang --bots=10 --secs=330
```

- **Đầu mã:** `1c9ffd74` | **Cổng tạm:** `44025` | **Thời lượng:** `330 s` | **Bot:** `10` (`10` săn + `0` đi hoang, Hóa Thần Hậu kỳ) | **Chặn đường:** TẮT | **Kết luận:** **ĐẠT** (exit `0`)

| Chỉ số | Giá trị đo được | Ngưỡng / Tiêu chí | Đánh giá |
| --- | --- | --- | :---: |
| Số quái phòng `world_liet_ho_hoang` (đầu / thấp / cao) | `65` / `59` / `66` (`t=90s` rồi về `65`) | Khớp `65`, đỉnh `<= 67` (`+2` quái con trùm) | ĐẠT |
| Loài thường bị hạ >= 1 lần | `7/7` (đủ từ `t=10s`) | Đủ `7/7` | ĐẠT |
| Chiến đấu (đánh thường / chiêu / nhặt đồ) | `801` / `1067` / `1232` | Giao chiến thật | ĐẠT |
| `tickP95` đỉnh (sau khởi động / overrun) | `1,17 ms` (dải `0,47–1,17 ms`, max `5,66 ms`, overrun `0`; khởi động `t<=0s`: `1,45 ms`) | `< 10 ms` | ĐẠT |
| `VmRSS` server (đầu / đỉnh / cuối) | `59,0` / `59,0` / `56,6 MB` | `<= 3.072 MB` (mục 92) | ĐẠT |
| Độ trễ vòng lặp p99 / Băng thông WS | `21,6 ms` / `1,21 KB/s/bot` | Ổn định | ĐẠT |
| `writes.failed` / Lỗi server / Lỗi bot | `0` / `0` / `0` | `0 / 0 / 0` | ĐẠT |
| `auditSavesDirectory` (hồ sơ / chân linh) | `10/10` hồ sơ, `10/10` chân linh (`0` lỗi) | `0` tệp hỏng | ĐẠT |
| Số lần bot đầu thai rời bản đồ (`limbo -> rebirth`) | `8` (`onMap` giữ `8–10/10`) | Ghi nhận theo dõi | — |

| Loài (`kind`) | Tên | Vai trò | `monsterCap` | Thấy trên phòng | Số lần bị hạ | Trạng thái |
| --- | --- | :---: | ---: | :---: | ---: | :---: |
| `ho_au` | Hổ Ấu | Thường | 14 | Có | 31 | ✓ ĐẠT |
| `bach_van_thieu_ho` | Bạch Văn Thiếu Hổ | Thường | 12 | Có | 29 | ✓ ĐẠT |
| `ho_van` | Ban Văn Hổ | Thường | 12 | Có | 33 | ✓ ĐẠT |
| `ho_kim_cuong` | Kim Trảo Hổ | Thường | 8 | Có | 18 | ✓ ĐẠT |
| `bach_van_manh_ho` | Bạch Văn Mãnh Hổ | Thường | 8 | Có | 25 | ✓ ĐẠT |
| `ho_liet_vuong` | Liệt Hổ Tướng | Thường | 4 | Có | 10 | ✓ ĐẠT |
| `bach_ngach_ho` | Bạch Ngạch Hổ | Thường | 6 | Có | 26 | ✓ ĐẠT |
| `bach_sat_ho_vuong` | Bạch Sát Hổ Vương | Trùm | 1 | Có | 2 | Trùm (có mặt) |
| **Tổng** | — | — | **65** | — | **174** | **ĐẠT** |

### A.2. Lượt 2 (`--ambush`, `10` Bot, `330 s`)

```bash
npm run soak:map -w server -- --map=liet_ho_hoang --bots=10 --secs=330 --ambush
```

- **Đầu mã:** `1c9ffd74` | **Cổng tạm:** `33099` | **Thời lượng:** `330 s` | **Bot:** `10` (`4` săn + `6` đi hoang, Hóa Thần Hậu kỳ) | **Chặn đường:** BẬT | **Kết luận:** **ĐẠT** (exit `0`)

| Chỉ số | Giá trị đo được | Ngưỡng / Tiêu chí | Đánh giá |
| --- | --- | --- | :---: |
| Số quái phòng `world_liet_ho_hoang` (đầu / thấp / cao) | `65` / `63` / `65` | Khớp `65`, đỉnh `<= 67` (`+2` quái con trùm) | ĐẠT |
| Loài thường bị hạ >= 1 lần | `7/7` (đủ từ `t=20s`) | Đủ `7/7` | ĐẠT |
| Chiến đấu (đánh thường / chiêu / nhặt đồ) | `173` / `314` / `266` | Giao chiến thật | ĐẠT |
| `tickP95` đỉnh (sau khởi động / overrun) | `1,17 ms` (dải `0,44–1,17 ms`, max `4,36 ms`, overrun `0`; khởi động `t<=0s`: `2,46 ms`) | `< 10 ms` | ĐẠT |
| `VmRSS` server (đầu / đỉnh / cuối) | `61,9` / `61,9` / `59,7 MB` | `<= 3.072 MB` (mục 92) | ĐẠT |
| Độ trễ vòng lặp p99 / Băng thông WS | `21,7 ms` / `1,33 KB/s/bot` | Ổn định | ĐẠT |
| `writes.failed` / Lỗi server / Lỗi bot | `0` / `0` / `0` | `0 / 0 / 0` | ĐẠT |
| `auditSavesDirectory` (hồ sơ / chân linh) | `10/10` hồ sơ, `10/10` chân linh (`0` lỗi) | `0` tệp hỏng | ĐẠT |
| Số lần bot đầu thai rời bản đồ (`limbo -> rebirth`) | `6` (`onMap` giữ `5–10/10`) | Ghi nhận theo dõi | — |

| Loài (`kind`) | Tên | Vai trò | `monsterCap` | Thấy trên phòng | Số lần bị hạ | Trạng thái |
| --- | --- | :---: | ---: | :---: | ---: | :---: |
| `ho_au` | Hổ Ấu | Thường | 14 | Có | 8 | ✓ ĐẠT |
| `bach_van_thieu_ho` | Bạch Văn Thiếu Hổ | Thường | 12 | Có | 19 | ✓ ĐẠT |
| `ho_van` | Ban Văn Hổ | Thường | 12 | Có | 9 | ✓ ĐẠT |
| `ho_kim_cuong` | Kim Trảo Hổ | Thường | 8 | Có | 9 | ✓ ĐẠT |
| `bach_van_manh_ho` | Bạch Văn Mãnh Hổ | Thường | 8 | Có | 4 | ✓ ĐẠT |
| `ho_liet_vuong` | Liệt Hổ Tướng | Thường | 4 | Có | 4 | ✓ ĐẠT |
| `bach_ngach_ho` | Bạch Ngạch Hổ | Thường | 6 | Có | 6 | ✓ ĐẠT |
| `bach_sat_ho_vuong` | Bạch Sát Hổ Vương | Trùm | 1 | Có | 0 | Trùm (có mặt) |
| **Tổng** | — | — | **65** | — | **59** | **ĐẠT** |

- **Chặn đường (`--ambush`):** `ambushOffer = 0` trong cửa sổ `150 s` sau cooldown ban đầu; đấu trường solo: `0` (còn treo lúc cuối: **`0`**), chết thật trong đấu trường: `0`. (Luồng nổ chặn đường + đấu trường solo `arena_liet_ho_hoang` đã được xác minh thắng trọn vòng ở `docs/KIEM_LIET_HO_HOANG_23_12.md`.)

---

## Phần B — Linh Viên Sơn (`linh_vien_son`, sau `#2495` Viên-C)

- `monsterCap`: **66** (`7` loài Viên thường + `2` trùm `vien_lao_to` và `thinh_phap_vien_vuong`) | `bossAddsCap`: **`1`** (`vien_lao_to.maxAdds = 0`, `thinh_phap_vien_vuong.maxAdds = 1`) | Trần đỉnh hợp lệ: **`67`**.

### B.1. Lượt 1 (`ambush=off`, `10` Bot, `330 s`)

```bash
npm run soak:map -w server -- --map=linh_vien_son --bots=10 --secs=330
```

- **Đầu mã:** `448ebb6c` | **Cổng tạm:** `44011` | **Thời lượng:** `330 s` | **Bot:** `10` (`10` săn + `0` đi hoang, Hóa Thần Hậu kỳ) | **Chặn đường:** TẮT | **Kết luận:** **ĐẠT** (exit `0`)

| Chỉ số | Giá trị đo được | Ngưỡng / Tiêu chí | Đánh giá |
| --- | --- | --- | :---: |
| Số quái phòng `world_linh_vien_son` (đầu / thấp / cao) | `66` / `63` / `66` | Khớp `66`, đỉnh `<= 67` (`+1` quái con trùm) | ĐẠT |
| Loài thường bị hạ >= 1 lần | `7/7` (đủ từ `t=10s`) | Đủ `7/7` | ĐẠT |
| Chiến đấu (đánh thường / chiêu / nhặt đồ) | `391` / `569` / `300` | Giao chiến thật | ĐẠT |
| `tickP95` đỉnh (sau khởi động / overrun) | `0,94 ms` (dải `0,41–0,94 ms`, max `5,82 ms`, overrun `0`; khởi động `t<=0s`: `1,97 ms`) | `< 10 ms` | ĐẠT |
| `VmRSS` server (đầu / đỉnh / cuối) | `59,3` / `59,3` / `57,0 MB` | `<= 3.072 MB` (mục 92) | ĐẠT |
| Độ trễ vòng lặp p99 / Băng thông WS | `21,7 ms` / `1,28 KB/s/bot` | Ổn định | ĐẠT |
| `writes.failed` / Lỗi server / Lỗi bot | `0` / `0` / `0` | `0 / 0 / 0` | ĐẠT |
| `auditSavesDirectory` (hồ sơ / chân linh) | `10/10` hồ sơ, `10/10` chân linh (`0` lỗi) | `0` tệp hỏng | ĐẠT |
| Số lần bot đầu thai rời bản đồ (`limbo -> rebirth`) | `11` (`onMap` giữ `6–10/10`) | Ghi nhận theo dõi | — |

| Loài (`kind`) | Tên | Vai trò | `monsterCap` | Thấy trên phòng | Số lần bị hạ | Trạng thái |
| --- | --- | :---: | ---: | :---: | ---: | :---: |
| `da_vien` | Dã Viên | Thường | 14 | Có | 8 | ✓ ĐẠT |
| `vien_con` | Bạch Viên | Thường | 12 | Có | 18 | ✓ ĐẠT |
| `vien_linh` | Linh Viên | Thường | 12 | Có | 5 | ✓ ĐẠT |
| `thong_ty_vien` | Thông Tý Viên | Thường | 8 | Có | 12 | ✓ ĐẠT |
| `vien_tinh_anh` | Kim Cương Viên | Thường | 4 | Có | 1 | ✓ ĐẠT |
| `thinh_kinh_bach_vien` | Thính Kinh Bạch Viên | Thường | 8 | Có | 12 | ✓ ĐẠT |
| `bach_mi_vien_ton` | Bạch Mi Viên Tôn | Thường | 6 | Có | 12 | ✓ ĐẠT |
| `vien_lao_to` | Đại Thánh Viên | Trùm | 1 | Có | 3 | Trùm (có mặt) |
| `thinh_phap_vien_vuong` | Thính Pháp Viên Vương | Trùm | 1 | Có | 0 | Trùm (có mặt) |
| **Tổng** | — | — | **66** | — | **71** | **ĐẠT** |

### B.2. Lượt 2 (`--ambush`, `10` Bot, `330 s`)

```bash
npm run soak:map -w server -- --map=linh_vien_son --bots=10 --secs=330 --ambush
```

- **Đầu mã:** `448ebb6c` | **Cổng tạm:** `33871` | **Thời lượng:** `330 s` | **Bot:** `10` (`4` săn + `6` đi hoang, Hóa Thần Hậu kỳ) | **Chặn đường:** BẬT | **Kết luận:** **ĐẠT** (exit `0`)

| Chỉ số | Giá trị đo được | Ngưỡng / Tiêu chí | Đánh giá |
| --- | --- | --- | :---: |
| Số quái phòng `world_linh_vien_son` (đầu / thấp / cao) | `66` / `65` / `67` (`t=40, 80, 90s` rồi về `66`) | Khớp `66`, đỉnh `<= 67` (`+1` quái con trùm) | ĐẠT |
| Loài thường bị hạ >= 1 lần | `7/7` (đủ từ `t=20s`) | Đủ `7/7` | ĐẠT |
| Chiến đấu (đánh thường / chiêu / nhặt đồ) | `306` / `331` / `27` | Giao chiến thật | ĐẠT |
| `tickP95` đỉnh (sau khởi động / overrun) | `1,06 ms` (dải `0,58–1,06 ms`, max `3,73 ms`, overrun `0`; khởi động `t<=0s`: `1,77 ms`) | `< 10 ms` | ĐẠT |
| `VmRSS` server (đầu / đỉnh / cuối) | `61,9` / `61,9` / `59,7 MB` | `<= 3.072 MB` (mục 92) | ĐẠT |
| Độ trễ vòng lặp p99 / Băng thông WS | `21,7 ms` / `0,90 KB/s/bot` | Ổn định | ĐẠT |
| `writes.failed` / Lỗi server / Lỗi bot | `0` / `0` / `0` | `0 / 0 / 0` | ĐẠT |
| `auditSavesDirectory` (hồ sơ / chân linh) | `10/10` hồ sơ, `10/10` chân linh (`0` lỗi) | `0` tệp hỏng | ĐẠT |
| Số lần bot đầu thai rời bản đồ (`limbo -> rebirth`) | `0` (`onMap` giữ `10/10` suốt `330 s`) | Ghi nhận theo dõi | — |

| Loài (`kind`) | Tên | Vai trò | `monsterCap` | Thấy trên phòng | Số lần bị hạ | Trạng thái |
| --- | --- | :---: | ---: | :---: | ---: | :---: |
| `da_vien` | Dã Viên | Thường | 14 | Có | 8 | ✓ ĐẠT |
| `vien_con` | Bạch Viên | Thường | 12 | Có | 7 | ✓ ĐẠT |
| `vien_linh` | Linh Viên | Thường | 12 | Có | 2 | ✓ ĐẠT |
| `thong_ty_vien` | Thông Tý Viên | Thường | 8 | Có | 3 | ✓ ĐẠT |
| `vien_tinh_anh` | Kim Cương Viên | Thường | 4 | Có | 3 | ✓ ĐẠT |
| `thinh_kinh_bach_vien` | Thính Kinh Bạch Viên | Thường | 8 | Có | 3 | ✓ ĐẠT |
| `bach_mi_vien_ton` | Bạch Mi Viên Tôn | Thường | 6 | Có | 4 | ✓ ĐẠT |
| `vien_lao_to` | Đại Thánh Viên | Trùm | 1 | — | 0 | Trùm |
| `thinh_phap_vien_vuong` | Thính Pháp Viên Vương | Trùm | 1 | Có | 2 | Trùm (có mặt) |
| **Tổng** | — | — | **66** | — | **32** | **ĐẠT** |

- **Chặn đường (`--ambush`):** `ambushOffer = 0` trong cửa sổ `150 s` sau cooldown ban đầu; đấu trường solo: `0` (còn treo lúc cuối: **`0`**), chết thật trong đấu trường: `0`. (Luồng nổ chặn đường + đấu trường solo `arena_linh_vien_son` đã được xác minh cả hai nhánh `fight -> won` & `flee_coin -> fled` ở `docs/KIEM_LINH_VIEN_SON_23_12.md`.)

---

## Kết Luận Chung

- **`liet_ho_hoang` (`1c9ffd74`, Hổ-C `#2493`):** sinh khớp **`65/65`** quái, đỉnh **`66 <= 67`** (`+2` quái con từ `bach_sat_ho_vuong`), đủ `7/7` loài thường và **trùm `bach_sat_ho_vuong` có mặt + bị hạ `2` lần**; `tickP95` ổn định `0,44–1,17 ms` (`0` overrun), `VmRSS <= 61,9 MB`, WS `1,21–1,33 KB/s/bot`, `0` lỗi, `20/20` hồ sơ và `20/20` chân linh sạch.
- **`linh_vien_son` (`448ebb6c`, Viên-C `#2495`):** sinh khớp **`66/66`** quái, đỉnh **`67 <= 67`** (`+1` quái con từ `thinh_phap_vien_vuong` tại `t=40, 80, 90s` rồi tự về `66`), đủ `7/7` loài thường và **cả hai trùm đều có mặt + bị hạ** (`vien_lao_to` `3` lần ở lượt 1, `thinh_phap_vien_vuong` `2` lần ở lượt 2); `tickP95` ổn định `0,41–1,06 ms` (`0` overrun), `VmRSS <= 61,9 MB`, WS `0,90–1,28 KB/s/bot`, `0` lỗi, `20/20` hồ sơ và `20/20` chân linh sạch.
- **Không phát hiện lỗi mã trò chơi nào** trên cả hai bản đồ cần mở issue `dev-a`.
