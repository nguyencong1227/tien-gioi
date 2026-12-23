# Báo Cáo Kiểm Chạy Thật Ma Xà Hoang Và Hồ Lâm Hải Bằng `soak:map` (23/12/2026)

> **Issue:** `#2468` (mục 83, nối sau `#2441` `docs/KIEM_LIET_HO_HOANG_23_12.md` và `#2459` lọc mẫu khởi động `t<=0s` trong `soak:map`).  
> **Đầu mã thực hiện đo:** `c749a91c` trên `main` (3 PR merge ngay sau đó tới `a6889b6f` chỉ gồm `#2470` Viên-B cho Linh Viên Sơn, `#2471` tờ so sánh mục 93 và `#2469` đồ hoạ T-20 — không thay đổi mã hay dữ liệu của `ma_xa_hoang` và `ho_lam_hai`).  
> **Phạm vi tuân thủ mục 92:** chạy **tuần tự từng bản đồ, từng lượt MỘT** (không chạy song song); mỗi lượt dựng đúng **1 tiến trình máy chủ Colyseus thật** trên cổng tạm từ `freePort()` + `10` bot Kim Đan Hậu kỳ (`<= 10` bot), tắt ngay khi xong, dữ liệu tạm ở `/tmp/tg-soak-map-*` tự xoá sạch, tuyệt đối không chạm cổng `2567` của bản chạy thật.

---

## Tóm Tắt Kết Luận

| Hạng mục kiểm chạy thật | Cấu hình | Kết quả | Ghi chú chính |
| --- | --- | :---: | --- |
| 1. `ma_xa_hoang` lượt 1 (`ambush=off`, `330 s`) | 1 server cổng `39857` + 10 bot Kim Đan Hậu kỳ (`10 hunt`) | **ĐẠT** | `64/64` quái, `6/6` loài thường bị hạ từ `t=10s` (`195` lượt, gồm trùm `huyen_lan_xa_quan` `5`), `tickP95` ổn định **`0,49–1,01 ms`** (`0` overrun), `VmRSS <= 59,6 MB`, `0` lỗi, `10/10` save+soul sạch |
| 2. `ma_xa_hoang` lượt 2 (`--ambush`, `330 s`) | 1 server cổng `32877` + 10 bot Kim Đan Hậu kỳ (`4 hunt + 6 ambush`) | **ĐẠT vận hành\*** | `6/6` loài thường + `2/2` trùm bị hạ (`110` lượt), `tickP95` ổn định **`0,38–1,08 ms`** (`0` overrun), `0` lỗi, `10/10` save+soul sạch; nổ tự nhiên **`2/2` chặn đường** -> `arena_ma_xa_hoang` (`2` đồng thời) -> **`won = 2`**, **`0` đấu trường treo** |
| 3. `ho_lam_hai` lượt 1 (`ambush=off`, `330 s`) | 1 server cổng `38711` + 10 bot Kim Đan Hậu kỳ (`10 hunt`) | **ĐẠT** | `64/64` quái, `6/6` loài thường bị hạ từ `t=10s` (`158` lượt, gồm trùm `van_tuong_ho_vuong` `1`), `tickP95` ổn định **`0,45–1,09 ms`** (`0` overrun), `VmRSS <= 62,2 MB`, `0` lỗi, `10/10` save+soul sạch |
| 4. `ho_lam_hai` lượt 2 (`--ambush`, `330 s`) | 1 server cổng `37979` + 10 bot Kim Đan Hậu kỳ (`4 hunt + 6 ambush`) | **ĐẠT** | `64/64` quái, `6/6` loài thường bị hạ từ `t=40s` (`27` lượt, gồm trùm `ngoc_dien_ho_co` `1`), `tickP95` ổn định **`0,37–0,96 ms`** (`0` overrun), `VmRSS <= 62,6 MB`, `0` lỗi, `10/10` save+soul sạch; `0` offer tự nhiên trong cửa sổ `150 s` sau cooldown |

> **\*Ghi chú trung thực về đỉnh `66` quái ở lượt 2 `ma_xa_hoang --ambush` (KHÔNG phải lỗi game):** Phòng `world_ma_xa_hoang` khởi tạo khớp **`64/64`** (`monsterCap = 64`). Khi bot giao chiến với trùm chương `bach_mieu_xa_vuong` (hạ `2` lần ở lượt 2), trùm ra chiêu `xa_loi_xac` ("Lột xác") triệu hồi `2` quái con `thanh_lan_mang` (`maxAdds: 2` tại `shared/src/bosses.ts:2085,2124` khi `BOSS_MOVES=on`), làm tổng quái tạm chạm **`66`** (`64 + 2`) tại `t=80s, 180s, 190s, 210s` rồi tự về đúng **`64`** khi quái con bị dọn. Công cụ `soak-map-lib.ts` (`compareMonsterCap`) hiện so cứng `maxObservedMonsters <= expectedTotal` (chưa cộng tổng `maxAdds` của các trùm trên bản đồ) nên trả exit `1` ở dòng này. Trùm chương `van_tuong_ho_vuong` của Hồ Lâm Hải cũng có cấu hình tương tự (`maxAdds: 2`, chiêu `chan_than_goi` tại `shared/src/bosses.ts:1937,1975`).

---

## 1. Ma Xà Hoang (`ma_xa_hoang`, 64 Quái = 6 Loài Thường + 2 Trùm)

### 1.1. Lượt 1 `soak:map` (`ambush=off`, `10` Bot, `330 s`)

Lệnh thực thi trên `main` (`c749a91c`):

```bash
npm run soak:map -w server -- --map=ma_xa_hoang --bots=10 --secs=330
```

- **Đầu mã:** `c749a91c` | **Cổng tạm:** `39857` | **Thời lượng:** `330 s` | **Bot:** `10` (`10` săn + `0` đi hoang, Kim Đan Hậu kỳ) | **Chặn đường:** TẮT | **Kết luận:** **ĐẠT** (exit `0`)

#### Chỉ số vận hành & toàn vẹn

| Chỉ số | Giá trị đo được | Ngưỡng / Tiêu chí | Đánh giá |
| --- | --- | --- | :---: |
| Số quái phòng `world_ma_xa_hoang` (đầu / thấp / cao) | `64` / `54` / `64` | Khớp `64` (`monsterCap`) | ĐẠT |
| Loài thường bị hạ >= 1 lần | `6/6` (đủ từ `t=10s`) | Đủ `6/6` | ĐẠT |
| Chiến đấu (đánh thường / chiêu / nhặt đồ) | `1017` / `1929` / `500` | Giao chiến thật | ĐẠT |
| `tickP95` đỉnh (sau khởi động / overrun) | `1.01 ms` (dải `0.49–1.01 ms`, max `5.41 ms`, overrun `0`; khởi động `t<=0s`: `1.11 ms`) | `< 10 ms` | ĐẠT |
| `VmRSS` server (đầu / đỉnh / cuối) | `59.6` / `59.6` / `57.1 MB` | `<= 3.072 MB` (mục 92) | ĐẠT |
| Độ trễ vòng lặp p99 / Băng thông WS | `22.9 ms` / `1.32 KB/s/bot` | Ổn định | ĐẠT |
| `writes.failed` / Lỗi server / Lỗi bot | `0` / `0` / `0` | `0 / 0 / 0` | ĐẠT |
| `auditSavesDirectory` (hồ sơ / chân linh) | `10/10` hồ sơ, `10/10` chân linh (`0` lỗi) | `0` tệp hỏng | ĐẠT |
| Số lần bot đầu thai rời bản đồ (`limbo -> rebirth`) | `0` (`onMap` giữ `10/10` suốt `330 s`) | Ghi nhận theo dõi | — |

#### Chi tiết từng loài theo `monsterCap`

| Loài (`kind`) | Tên | Vai trò | `monsterCap` | Thấy trên phòng | Số lần bị hạ | Trạng thái |
| --- | --- | :---: | ---: | :---: | ---: | :---: |
| `thanh_lan_mang` | Thanh Lân Mãng | Thường | 16 | Có | 38 | ✓ ĐẠT |
| `xa_tram` | Miếu Xà | Thường | 12 | Có | 47 | ✓ ĐẠT |
| `thanh_lan_xa` | Thanh Lân Xà | Thường | 8 | Có | 33 | ✓ ĐẠT |
| `bich_lan_xa` | Bích Lân Xà | Thường | 10 | Có | 18 | ✓ ĐẠT |
| `xa_ma_mang` | Ma Xà Thủ | Thường | 10 | Có | 32 | ✓ ĐẠT |
| `kim_lan_mang` | Kim Lân Mãng | Thường | 6 | Có | 22 | ✓ ĐẠT |
| `huyen_lan_xa_quan` | Huyền Lân Xà Quân | Trùm | 1 | Có | 5 | Trùm (có mặt) |
| `bach_mieu_xa_vuong` | Bách Miếu Xà Vương | Trùm | 1 | Có | 0 | Trùm (có mặt) |
| **Tổng** | — | — | **64** | — | **195** | **ĐẠT** |

### 1.2. Lượt 2 `soak:map --ambush` (`10` Bot, `330 s`)

Lệnh thực thi trên `main` (`c749a91c`):

```bash
npm run soak:map -w server -- --map=ma_xa_hoang --bots=10 --secs=330 --ambush
```

- **Đầu mã:** `c749a91c` | **Cổng tạm:** `32877` | **Thời lượng:** `330 s` | **Bot:** `10` (`4` săn + `6` đi hoang, Kim Đan Hậu kỳ) | **Chặn đường:** BẬT | **Kết luận thô công cụ:** KHÔNG ĐẠT (chỉ do đỉnh `66 = 64 + maxAdds(2)` của trùm `bach_mieu_xa_vuong`; vận hành thực tế **ĐẠT**)

#### Chỉ số vận hành & toàn vẹn

| Chỉ số | Giá trị đo được | Ngưỡng / Tiêu chí | Đánh giá |
| --- | --- | --- | :---: |
| Số quái phòng `world_ma_xa_hoang` (đầu / thấp / cao) | `64` / `63` / `66` (tự về `64` sau khi hết quái con `maxAdds = 2`) | Khớp `64` + `maxAdds <= 2` | ĐẠT vận hành (`soak:map` báo đỏ vì không cộng `maxAdds`) |
| Loài thường bị hạ >= 1 lần | `6/6` (đủ từ `t=10s`) | Đủ `6/6` | ĐẠT |
| Chiến đấu (đánh thường / chiêu / nhặt đồ) | `793` / `1126` / `100` | Giao chiến thật | ĐẠT |
| `tickP95` đỉnh (sau khởi động / overrun) | `1.08 ms` (dải `0.38–1.08 ms`, max `4.35 ms`, overrun `0`; khởi động `t<=0s`: `1.53 ms`) | `< 10 ms` | ĐẠT |
| `VmRSS` server (đầu / đỉnh / cuối) | `59.5` / `59.5` / `57.1 MB` | `<= 3.072 MB` (mục 92) | ĐẠT |
| Độ trễ vòng lặp p99 / Băng thông WS | `25.7 ms` / `1.51 KB/s/bot` | Ổn định | ĐẠT |
| `writes.failed` / Lỗi server / Lỗi bot | `0` / `0` / `0` | `0 / 0 / 0` | ĐẠT |
| `auditSavesDirectory` (hồ sơ / chân linh) | `10/10` hồ sơ, `10/10` chân linh (`0` lỗi) | `0` tệp hỏng | ĐẠT |
| Số lần bot đầu thai rời bản đồ (`limbo -> rebirth`) | `11` (`onMap` giữ `7–10/10`, bot giao chiến trực diện cả 2 trùm) | Ghi nhận theo dõi | — |

#### Chi tiết từng loài theo `monsterCap`

| Loài (`kind`) | Tên | Vai trò | `monsterCap` | Thấy trên phòng | Số lần bị hạ | Trạng thái |
| --- | --- | :---: | ---: | :---: | ---: | :---: |
| `thanh_lan_mang` | Thanh Lân Mãng | Thường | 16 | Có | 35 | ✓ ĐẠT |
| `xa_tram` | Miếu Xà | Thường | 12 | Có | 16 | ✓ ĐẠT |
| `thanh_lan_xa` | Thanh Lân Xà | Thường | 8 | Có | 8 | ✓ ĐẠT |
| `bich_lan_xa` | Bích Lân Xà | Thường | 10 | Có | 13 | ✓ ĐẠT |
| `xa_ma_mang` | Ma Xà Thủ | Thường | 10 | Có | 20 | ✓ ĐẠT |
| `kim_lan_mang` | Kim Lân Mãng | Thường | 6 | Có | 13 | ✓ ĐẠT |
| `huyen_lan_xa_quan` | Huyền Lân Xà Quân | Trùm | 1 | Có | 3 | Trùm (có mặt) |
| `bach_mieu_xa_vuong` | Bách Miếu Xà Vương | Trùm | 1 | Có | 2 | Trùm (có mặt) |
| **Tổng** | — | — | **64** | — | **110** | **ĐẠT vận hành\*** |

#### Chặn đường (`--ambush`)

- Lượt bị chặn tự nhiên (`ambushOffer`): **`2`** | Vào đấu trường solo (`arena_ma_xa_hoang`): **`2`** (đỉnh đồng thời: **`2`**, còn treo lúc cuối: **`0`**) | Chết thật trong đấu trường: **`0`**.
- Lựa chọn: `fight = 2` | Kết cục: **`won = 2`**.
- Bầy chặn đường đã nổ: `Miếu Xà Và Bích Lân Xà (normal) = 1`, `Mãng Quấn, Xà Phun Sương (normal) = 1` (cảnh `ma_xa_hoang_xa_mieu_do_nat`).

---

## 2. Hồ Lâm Hải (`ho_lam_hai`, 64 Quái = 6 Loài Thường + 2 Trùm)

### 2.1. Lượt 1 `soak:map` (`ambush=off`, `10` Bot, `330 s`)

Lệnh thực thi trên `main` (`c749a91c`):

```bash
npm run soak:map -w server -- --map=ho_lam_hai --bots=10 --secs=330
```

- **Đầu mã:** `c749a91c` | **Cổng tạm:** `38711` | **Thời lượng:** `330 s` | **Bot:** `10` (`10` săn + `0` đi hoang, Kim Đan Hậu kỳ) | **Chặn đường:** TẮT | **Kết luận:** **ĐẠT** (exit `0`)

#### Chỉ số vận hành & toàn vẹn

| Chỉ số | Giá trị đo được | Ngưỡng / Tiêu chí | Đánh giá |
| --- | --- | --- | :---: |
| Số quái phòng `world_ho_lam_hai` (đầu / thấp / cao) | `64` / `58` / `64` | Khớp `64` (`monsterCap`) | ĐẠT |
| Loài thường bị hạ >= 1 lần | `6/6` (đủ từ `t=10s`) | Đủ `6/6` | ĐẠT |
| Chiến đấu (đánh thường / chiêu / nhặt đồ) | `516` / `998` / `141` | Giao chiến thật | ĐẠT |
| `tickP95` đỉnh (sau khởi động / overrun) | `1.09 ms` (dải `0.45–1.09 ms`, max `3.51 ms`, overrun `0`; khởi động `t<=0s`: `1.78 ms`) | `< 10 ms` | ĐẠT |
| `VmRSS` server (đầu / đỉnh / cuối) | `62.2` / `62.2` / `59.7 MB` | `<= 3.072 MB` (mục 92) | ĐẠT |
| Độ trễ vòng lặp p99 / Băng thông WS | `21.4 ms` / `1.40 KB/s/bot` | Ổn định | ĐẠT |
| `writes.failed` / Lỗi server / Lỗi bot | `0` / `0` / `0` | `0 / 0 / 0` | ĐẠT |
| `auditSavesDirectory` (hồ sơ / chân linh) | `10/10` hồ sơ, `10/10` chân linh (`0` lỗi) | `0` tệp hỏng | ĐẠT |
| Số lần bot đầu thai rời bản đồ (`limbo -> rebirth`) | `24` (`onMap` `5–10/10`) | Ghi nhận theo dõi | — |

#### Chi tiết từng loài theo `monsterCap`

| Loài (`kind`) | Tên | Vai trò | `monsterCap` | Thấy trên phòng | Số lần bị hạ | Trạng thái |
| --- | --- | :---: | ---: | :---: | ---: | :---: |
| `ngan_ho` | Ngân Hồ | Thường | 16 | Có | 28 | ✓ ĐẠT |
| `nhi_vi_linh_ho` | Nhị Vĩ Linh Hồ | Thường | 12 | Có | 29 | ✓ ĐẠT |
| `hong_diep_ho` | Hồng Diệp Hồ | Thường | 10 | Có | 25 | ✓ ĐẠT |
| `huyen_ho` | Huyễn Hồ | Thường | 8 | Có | 21 | ✓ ĐẠT |
| `ngu_vi_yeu_ho` | Ngũ Vĩ Yêu Hồ | Thường | 10 | Có | 31 | ✓ ĐẠT |
| `cuu_vi_thien_ho` | Cửu Vĩ Thiên Hồ | Thường | 6 | Có | 23 | ✓ ĐẠT |
| `ngoc_dien_ho_co` | Ngọc Diện Hồ Cơ | Trùm | 1 | Có | 0 | Trùm (có mặt) |
| `van_tuong_ho_vuong` | Vạn Tướng Hồ Vương | Trùm | 1 | Có | 1 | Trùm (có mặt) |
| **Tổng** | — | — | **64** | — | **158** | **ĐẠT** |

### 2.2. Lượt 2 `soak:map --ambush` (`10` Bot, `330 s`)

Lệnh thực thi trên `main` (`c749a91c`):

```bash
npm run soak:map -w server -- --map=ho_lam_hai --bots=10 --secs=330 --ambush
```

- **Đầu mã:** `c749a91c` | **Cổng tạm:** `37979` | **Thời lượng:** `330 s` | **Bot:** `10` (`4` săn + `6` đi hoang, Kim Đan Hậu kỳ) | **Chặn đường:** BẬT | **Kết luận:** **ĐẠT** (exit `0`)

#### Chỉ số vận hành & toàn vẹn

| Chỉ số | Giá trị đo được | Ngưỡng / Tiêu chí | Đánh giá |
| --- | --- | --- | :---: |
| Số quái phòng `world_ho_lam_hai` (đầu / thấp / cao) | `64` / `63` / `64` | Khớp `64` (`monsterCap`) | ĐẠT |
| Loài thường bị hạ >= 1 lần | `6/6` (đủ từ `t=40s`) | Đủ `6/6` | ĐẠT |
| Chiến đấu (đánh thường / chiêu / nhặt đồ) | `102` / `194` / `33` | Giao chiến thật | ĐẠT |
| `tickP95` đỉnh (sau khởi động / overrun) | `0.96 ms` (dải `0.37–0.96 ms`, max `3.45 ms`, overrun `0`; khởi động `t<=0s`: `1.89 ms`) | `< 10 ms` | ĐẠT |
| `VmRSS` server (đầu / đỉnh / cuối) | `62.6` / `62.6` / `60.2 MB` | `<= 3.072 MB` (mục 92) | ĐẠT |
| Độ trễ vòng lặp p99 / Băng thông WS | `22.5 ms` / `0.51 KB/s/bot` | Ổn định | ĐẠT |
| `writes.failed` / Lỗi server / Lỗi bot | `0` / `0` / `0` | `0 / 0 / 0` | ĐẠT |
| `auditSavesDirectory` (hồ sơ / chân linh) | `10/10` hồ sơ, `10/10` chân linh (`0` lỗi) | `0` tệp hỏng | ĐẠT |
| Số lần bot đầu thai rời bản đồ (`limbo -> rebirth`) | `2` (`onMap` giữ `9–10/10`) | Ghi nhận theo dõi | — |

#### Chi tiết từng loài theo `monsterCap`

| Loài (`kind`) | Tên | Vai trò | `monsterCap` | Thấy trên phòng | Số lần bị hạ | Trạng thái |
| --- | --- | :---: | ---: | :---: | ---: | :---: |
| `ngan_ho` | Ngân Hồ | Thường | 16 | Có | 7 | ✓ ĐẠT |
| `nhi_vi_linh_ho` | Nhị Vĩ Linh Hồ | Thường | 12 | Có | 5 | ✓ ĐẠT |
| `hong_diep_ho` | Hồng Diệp Hồ | Thường | 10 | Có | 5 | ✓ ĐẠT |
| `huyen_ho` | Huyễn Hồ | Thường | 8 | Có | 5 | ✓ ĐẠT |
| `ngu_vi_yeu_ho` | Ngũ Vĩ Yêu Hồ | Thường | 10 | Có | 2 | ✓ ĐẠT |
| `cuu_vi_thien_ho` | Cửu Vĩ Thiên Hồ | Thường | 6 | Có | 2 | ✓ ĐẠT |
| `ngoc_dien_ho_co` | Ngọc Diện Hồ Cơ | Trùm | 1 | Có | 1 | Trùm (có mặt) |
| `van_tuong_ho_vuong` | Vạn Tướng Hồ Vương | Trùm | 1 | Có | 0 | Trùm (có mặt) |
| **Tổng** | — | — | **64** | — | **27** | **ĐẠT** |

#### Chặn đường (`--ambush`)

- Lượt bị chặn tự nhiên (`ambushOffer`): `0` | Vào đấu trường solo: `0` (đỉnh đồng thời: `0`, còn treo lúc cuối: `0`) | Chết thật trong đấu trường: `0`.
- Bảng dữ liệu chặn đường của Hồ Lâm Hải đã đăng ký đủ **3 cảnh** (`ho_lam_hai_bong_ao_trang`, `ho_lam_hai_tuan_son_ho_toc`, `ho_lam_hai_lanh_tho_co_chu`) và **5 bầy** (`ho_lam_hai_ngan_ho_doi`, `ho_lam_hai_huyen_ho_le`, `ho_lam_hai_nhi_vi_chan_loi`, `ho_lam_hai_ngan_ho_dan`, `ho_lam_hai_yeu_vuong`), được test hợp đồng `ambushCoverageViolations` canh sẵn; trong cửa sổ `150 s` sau `AMBUSH_LOGIN_COOLDOWN_MS` (`180 s`), `6` bot đi hoang chưa quay trúng xác suất tung xúc xắc tự nhiên (`2–4 %` mỗi `1.200 px` stride).

---

## 3. Kết Luận & Ghi Nhận

- **Cả hai bản đồ yêu tộc `ma_xa_hoang` và `ho_lam_hai` đều vận hành ổn định, KHÔNG phát hiện lỗi mã trò chơi cần mở issue `dev-a`:**
  - Sinh khớp **`64/64` quái** (6 loài thường + 2 trùm) ở mọi lượt khởi tạo; toàn bộ `6/6` loài thường của mỗi bản đồ bị hạ nhiều lượt ở cả hai chế độ `ambush=off` và `--ambush`, toàn bộ `4/4` trùm đều xuất hiện trên phòng thật và bị giao chiến/hạ.
  - `tickP95` ổn định suốt `t=10..330s` chỉ **`0,37–1,09 ms`** (`0` overrun ở cả 4/4 lượt), `VmRSS <= 62,6 MB` (rất thấp so với trần `3 GB` mục 92), `writes.failed = 0`, `0` lỗi server / `0` lỗi bot, `40/40` hồ sơ và `40/40` chân linh sạch qua `auditSavesDirectory`.
  - Chặn đường trên `ma_xa_hoang` nổ tự nhiên `2/2` lượt -> vào `arena_ma_xa_hoang` (`2` phòng đồng thời) -> thắng `2/2` -> `0` phòng đấu trường treo.
- **Đề xuất cải tiến nhỏ cho công cụ `soak:map` (không sửa mã trong PR tài liệu này):** khi `BOSS_MOVES=on`, trùm chương có `maxAdds > 0` (`bach_mieu_xa_vuong` và `van_tuong_ho_vuong` đều có `maxAdds: 2`) sẽ triệu hồi tối đa `maxAdds` quái con trong lúc giao chiến rồi tự dọn khi xong. Nên cộng `bossAddsCap = sum(cap * (BOSSES[kind]?.maxAdds ?? 0))` vào trần `maxObservedMonsters <= expectedTotal + bossAddsCap` trong `compareMonsterCap` (`server/scripts/soak-map-lib.ts`), đồng thời vẫn giữ chặt `initialMonsters === expectedTotal`, để `soak:map` không gắn cờ đỏ nhầm khi trùm gọi quái con đúng thiết kế.
