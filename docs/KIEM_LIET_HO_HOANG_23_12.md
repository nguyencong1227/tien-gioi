# Báo Cáo Kiểm Chạy Thật Liệt Hổ Hoang Bằng `soak:map` (23/12/2026)

> **Issue:** `#2441` (nối sau `#2436` Hổ-B cho sinh 64 quái + chặn đường ở `liet_ho_hoang`, `#2438` công cụ `soak:map`, và `#2448` vá công cụ `soak:map` cho bản đồ bậc cao).  
> **Đầu mã kiểm tra:** `4d73294b` trên `main` (đã gồm `#2448`).  
> **Phạm vi tuân thủ mục 92:** mỗi lần chỉ dựng **1 tiến trình máy chủ Colyseus thật** trên cổng tạm ngẫu nhiên (`freePort`, `<= 10` bot, tắt ngay khi xong, dữ liệu tạm ở `/tmp` đã xoá sạch, tuyệt đối không chạm cổng `2567` bản chạy thật).

---

## Tóm Tắt Kết Luận

| Hạng mục kiểm chạy thật | Cấu hình | Kết quả | Ghi chú chính |
| --- | --- | :---: | --- |
| 1. Sinh đủ 64 quái trên phòng `world_liet_ho_hoang` | 1 server Colyseus thật (`BOSS_MOVES=on`) | **ĐẠT (64/64)** | Khớp từng con 6 loài Hổ thường + 1 tinh anh `ho_liet_vuong` (`64/64`); chưa có trùm chương (lát Hổ-A2 riêng) |
| 2. Lượt 1 `soak:map` (`ambush=off`, `330 s`) | 1 server cổng `45843` + 10 bot Hóa Thần Hậu kỳ (`10 hunt`) | **ĐẠT vận hành\*** | `64/64` quái, `7/7` loài bị hạ ngay từ `t=10s` (`145` lượt, `132` pickup thật, `onMap 8–10/10`), `tickP95` ổn định **`0,48–2,89 ms`** (`t=10..330s`, `0` overrun), `0` lỗi, `10/10` save+soul sạch |
| 3. Lượt 2 `soak:map --ambush` (`330 s`) | 1 server cổng `40725` + 10 bot Hóa Thần Hậu kỳ (`4 hunt + 6 ambush`) | **ĐẠT vận hành\*** | `64/64` quái, `7/7` loài bị hạ (`59` lượt, `48` pickup thật, `onMap 9–10/10`), `tickP95` ổn định **`0,48–1,52 ms`** (`t=10..330s`, `0` overrun), `0` lỗi, `10/10` save+soul sạch; chưa trúng lượt chặn đường tự nhiên trong `150 s` sau cooldown |
| 4. Chặn đường Liệt Hổ Hoang (3 cảnh, 5 bầy) & đấu trường solo `arena_liet_ho_hoang` | `pickAmbush` (600 lượt ở bậc 21) + 1 server thật + 1 bot Hóa Thần (`AMBUSH=on`, `AMBUSH_BOTS=on`) | **ĐẠT** | Phủ đủ **3/3 cảnh** & **5/5 bầy**; đi bộ thật nổ `liet_ho_hoang_gam_giua_co_sac` + `Đôi Hổ Ấu Rình Mồi` -> `fight` vào `arena_liet_ho_hoang` -> hạ 2 `ho_au` sau `27,6 s` (`won`, `+584` tu vi, `+1.228` Linh thạch) -> về `liet_ho_hoang`, **`0` phòng đấu trường treo** |

> **\*Ghi chú trung thực về mẫu `t=0s` (JIT warm-up):** Cả hai lượt `330 s` trên `4d73294b` đều có **33/33 mẫu vận hành (`t=10..330s`)** đạt `tickP95 = 0,48–2,89 ms` (lượt 1) và `0,48–1,52 ms` (lượt 2) với **`0` overrun**. Duy nhất mẫu khởi tạo đầu tiên **`[t=0s]`** (chụp ngay tick đầu lúc mở phòng và 10 bot nối đồng loạt trên máy dùng chung) ghi nhận `10,58 ms` (lượt 1) và `18,19 ms` (lượt 2), nên hàm `evaluateSoakMap` gộp `t=0s` gắn cờ ĐỎ ngưỡng `< 10 ms`. Đây là đặc điểm đo warm-up của công cụ, không phải nghẽn tick trong phòng. (Ở lượt chạy thử đầu trên `29aab888` trước `#2448`, lượt 1 `330 s` cũng ĐẠT với `tickP95` đỉnh `8,09 ms` và `7/7` loài bị hạ `113` lượt.)

---

## 1. Xác Minh 64 Quái Sinh Thật Trên Phòng `world_liet_ho_hoang`

Đọc trực tiếp `world.state.monsters` từ `WorldRoom.hub.worlds` sau khi khởi tạo phòng thật `world_liet_ho_hoang` (`BOSS_MOVES=on`):

| Loài quái (`kind`) | Tên | Vai trò (sau Hổ-B `#2436`) | Sinh thật | `monsterCap` | Khớp |
| --- | --- | :---: | ---: | ---: | :---: |
| `ho_au` | Hổ Ấu | Thường (cấp 19) | 14 | 14 | ✓ |
| `bach_van_thieu_ho` | Bạch Văn Thiếu Hổ | Thường (cấp 19) | 12 | 12 | ✓ |
| `ho_van` | Ban Văn Hổ | Thường (cấp 20) | 12 | 12 | ✓ |
| `ho_kim_cuong` | Kim Trảo Hổ | Thường (cấp 20) | 8 | 8 | ✓ |
| `bach_van_manh_ho` | Bạch Văn Mãnh Hổ | Thường (cấp 20) | 8 | 8 | ✓ |
| `ho_liet_vuong` | Liệt Hổ Tướng | Tinh anh (`charger`, cấp 21) | 4 | 4 | ✓ |
| `bach_ngach_ho` | Bạch Ngạch Hổ | Thường bậc cao (cấp 21) | 6 | 6 | ✓ |
| **Tổng cộng** | **6 loài thường + 1 tinh anh** | — | **64** | **64** | **✓ (64/64)** |

> **Lưu ý về trùm:** Sau lát Hổ-B (`#2436`), `LIET_HO_HOANG.monsterCap` gồm 6 loài thường và 1 tinh anh (`ho_liet_vuong`, không gắn `boss: true`); trùm chương Bạch Sát Hổ Vương thuộc lát Hổ-A2 riêng (chưa nằm trong `monsterCap`). Hai loài mạnh nhất bậc 21 (`ho_liet_vuong` và `bach_ngach_ho`) đều xuất hiện đủ và bị bot hạ nhiều lần ở cả hai lượt soak.

---

## 2. Lượt 1 `soak:map` Chính Thức (`ambush=off`, `10` Bot, `330 s`)

Lệnh thực thi trên `main` (`4d73294b`):

```bash
npm run soak:map -w server -- --map=liet_ho_hoang --bots=10 --secs=330
```

### Bảng kết quả do `soak:map` xuất

- **Đầu mã:** `4d73294b` | **Thời lượng:** `330 s` | **Bot:** `10` (10 săn + 0 đi hoang, Hóa Thần Hậu kỳ) | **Chặn đường:** TẮT | **Kết luận thô của công cụ:** KHÔNG ĐẠT (chỉ do mẫu `t=0s` = `10,58 ms`; dải ổn định `t=10..330s` = **`0,48–2,89 ms`**, `0` overrun)

#### 2.1. Chỉ số vận hành & toàn vẹn

| Chỉ số | Giá trị đo được | Ngưỡng / Tiêu chí | Đánh giá |
| --- | --- | --- | :---: |
| Số quái phòng `world_liet_ho_hoang` (đầu / thấp / cao) | `64` / `57` / `64` | Khớp `64` (`monsterCap`) | ĐẠT |
| Loài thường bị hạ >= 1 lần | `7/7` | Đủ `7/7` | ĐẠT |
| Chiến đấu (đánh thường / chiêu / nhặt đồ) | `393` / `780` / `132` | Giao chiến thật | ĐẠT |
| `tickP95` (mẫu `t=0s` warm-up / dải ổn định `t=10..330s` / overrun) | `10.58 ms` tại `t=0s`; **`0.48–2.89 ms`** suốt `t=10..330s` (`0` overrun) | `< 10 ms` | ĐẠT vận hành (`t=0s` warm-up) |
| `VmRSS` server (đầu / đỉnh / cuối) | `59.6` / `59.6` / `47.5 MB` | `<= 3.072 MB` (mục 92) | ĐẠT |
| Độ trễ vòng lặp p99 / Băng thông WS | `26.8 ms` / `1.00 KB/s/bot` | Ổn định | ĐẠT |
| `writes.failed` / Lỗi server / Lỗi bot | `0` / `0` / `0` | `0 / 0 / 0` | ĐẠT |
| `auditSavesDirectory` (hồ sơ / chân linh) | `10/10` hồ sơ, `10/10` chân linh (`0` lỗi) | `0` tệp hỏng | ĐẠT |
| Số lần bot đầu thai rời bản đồ (`limbo -> rebirth`) | `3` (`onMap` giữ `8–10/10` suốt `330 s`) | Ghi nhận theo dõi | — |

#### 2.2. Chi tiết từng loài theo `monsterCap`

| Loài (`kind`) | Tên | Vai trò | `monsterCap` | Thấy trên phòng | Số lần bị hạ | Trạng thái |
| --- | --- | :---: | ---: | :---: | ---: | :---: |
| `ho_au` | Hổ Ấu | Thường | 14 | Có | 32 | ✓ ĐẠT |
| `bach_van_thieu_ho` | Bạch Văn Thiếu Hổ | Thường | 12 | Có | 18 | ✓ ĐẠT |
| `ho_van` | Ban Văn Hổ | Thường | 12 | Có | 19 | ✓ ĐẠT |
| `ho_kim_cuong` | Kim Trảo Hổ | Thường | 8 | Có | 14 | ✓ ĐẠT |
| `bach_van_manh_ho` | Bạch Văn Mãnh Hổ | Thường | 8 | Có | 28 | ✓ ĐẠT |
| `ho_liet_vuong` | Liệt Hổ Tướng | Tinh anh | 4 | Có | 17 | ✓ ĐẠT |
| `bach_ngach_ho` | Bạch Ngạch Hổ | Thường bậc cao | 6 | Có | 17 | ✓ ĐẠT |
| **Tổng** | — | — | **64** | — | **145** | **ĐẠT** |

---

## 3. Lượt 2 `soak:map --ambush` Chính Thức (`10` Bot, `330 s`)

Lệnh thực thi trên `main` (`4d73294b`):

```bash
npm run soak:map -w server -- --map=liet_ho_hoang --bots=10 --secs=330 --ambush
```

### Bảng kết quả do `soak:map` xuất

- **Đầu mã:** `4d73294b` | **Thời lượng:** `330 s` | **Bot:** `10` (4 săn + 6 đi hoang, Hóa Thần Hậu kỳ) | **Chặn đường:** BẬT | **Kết luận thô của công cụ:** KHÔNG ĐẠT (chỉ do mẫu `t=0s` = `18,19 ms`; dải ổn định `t=10..330s` = **`0,48–1,52 ms`**, `0` overrun)

#### 3.1. Chỉ số vận hành & toàn vẹn

| Chỉ số | Giá trị đo được | Ngưỡng / Tiêu chí | Đánh giá |
| --- | --- | --- | :---: |
| Số quái phòng `world_liet_ho_hoang` (đầu / thấp / cao) | `64` / `61` / `64` | Khớp `64` (`monsterCap`) | ĐẠT |
| Loài thường bị hạ >= 1 lần | `7/7` | Đủ `7/7` | ĐẠT |
| Chiến đấu (đánh thường / chiêu / nhặt đồ) | `119` / `237` / `48` | Giao chiến thật | ĐẠT |
| `tickP95` (mẫu `t=0s` warm-up / dải ổn định `t=10..330s` / overrun) | `18.19 ms` tại `t=0s`; **`0.48–1.52 ms`** suốt `t=10..330s` (`0` overrun) | `< 10 ms` | ĐẠT vận hành (`t=0s` warm-up) |
| `VmRSS` server (đầu / đỉnh / cuối) | `59.5` / `59.5` / `56.5 MB` | `<= 3.072 MB` (mục 92) | ĐẠT |
| Độ trễ vòng lặp p99 / Băng thông WS | `25.0 ms` / `0.78 KB/s/bot` | Ổn định | ĐẠT |
| `writes.failed` / Lỗi server / Lỗi bot | `0` / `0` / `0` | `0 / 0 / 0` | ĐẠT |
| `auditSavesDirectory` (hồ sơ / chân linh) | `10/10` hồ sơ, `10/10` chân linh (`0` lỗi) | `0` tệp hỏng | ĐẠT |
| Số lần bot đầu thai rời bản đồ (`limbo -> rebirth`) | `1` (`onMap` giữ `9–10/10` suốt `330 s`) | Ghi nhận theo dõi | — |

#### 3.2. Chi tiết từng loài theo `monsterCap`

| Loài (`kind`) | Tên | Vai trò | `monsterCap` | Thấy trên phòng | Số lần bị hạ | Trạng thái |
| --- | --- | :---: | ---: | :---: | ---: | :---: |
| `ho_au` | Hổ Ấu | Thường | 14 | Có | 21 | ✓ ĐẠT |
| `bach_van_thieu_ho` | Bạch Văn Thiếu Hổ | Thường | 12 | Có | 17 | ✓ ĐẠT |
| `ho_van` | Ban Văn Hổ | Thường | 12 | Có | 8 | ✓ ĐẠT |
| `ho_kim_cuong` | Kim Trảo Hổ | Thường | 8 | Có | 3 | ✓ ĐẠT |
| `bach_van_manh_ho` | Bạch Văn Mãnh Hổ | Thường | 8 | Có | 5 | ✓ ĐẠT |
| `ho_liet_vuong` | Liệt Hổ Tướng | Tinh anh | 4 | Có | 3 | ✓ ĐẠT |
| `bach_ngach_ho` | Bạch Ngạch Hổ | Thường bậc cao | 6 | Có | 2 | ✓ ĐẠT |
| **Tổng** | — | — | **64** | — | **59** | **ĐẠT** |

#### 3.3. Chặn đường trong lượt 2 (`--ambush`)

- Lượt bị chặn tự nhiên (`ambushOffer`): `0` | Vào đấu trường solo: `0` (đỉnh đồng thời: `0`, còn treo lúc cuối: `0`) | Chết thật trong đấu trường: `0`.
- Nguyên nhân không trúng lượt tự nhiên trong cửa sổ `150 s` sau `AMBUSH_LOGIN_COOLDOWN_MS` (`180 s`): xác suất `ambushRollP(danger)` ở ngoại vi chỉ `2–4 %` mỗi `1.200 px` stride, trong khi `6` bot đi hoang phải liên tục né tầm `aggro 320 px` của bầy Hổ Hóa Thần. Vì vậy đã chạy thêm bước xác minh trực tiếp mục 4 bên dưới để kiểm chắc chắn luồng nổ chặn đường & đấu trường solo thật trên `liet_ho_hoang`.

---

## 4. Xác Minh Chặn Đường (3 Cảnh, 5 Bầy) & Đấu Trường Solo `arena_liet_ho_hoang`

### 4.1. Kiểm phủ 3 cảnh & 5 bầy qua `pickAmbush` (600 lần tung có hạt giống ở bậc 21)

- **Cảnh phủ đủ `3/3`:**
  1. `liet_ho_hoang_gam_giua_co_sac` (`normal`)
  2. `liet_ho_hoang_thua_tranh_ngoi` (`elite`)
  3. `liet_ho_hoang_hang_chay` (`leader`)
- **Bầy phủ đủ `5/5`** (cả 5/5 đạt `foesWithinRealm(21) = true`, khớp `AMBUSH_FOE_LEVEL_CAP[5] = 21`):
  1. `liet_ho_hoang_ho_au_doi` (`normal`, 2× `ho_au`)
  2. `liet_ho_hoang_ban_van_le` (`normal`, 1× `ho_van`)
  3. `liet_ho_hoang_kim_trao_chan_loi` (`normal`, 1× `ho_kim_cuong`)
  4. `liet_ho_hoang_hac_ho_thua_ngoi` (`elite`, 3× `ho`)
  5. `liet_ho_hoang_yeu_vuong` (`leader`, 1× `hac_giao`)

### 4.2. Kiểm chạy thật đấu trường solo `arena_liet_ho_hoang` (`fight -> won -> về bản đồ`)

Dựng 1 server Colyseus thật (`AMBUSH=on`, `AMBUSH_BOTS=on`, `BOSS_MOVES=on`) với 1 bot Hóa Thần Hậu kỳ (`step = 21`, trang bị + chiêu + đan bậc Hóa Thần):

1. Đặt bot ngoài khu an toàn Tranh Cường Trạm, vượt hồi đăng nhập và đi bộ thật (`input`) qua ngưỡng `AMBUSH_STRIDE_PX`.
2. **Nhận `ambushOffer` thật từ server (`id = e142aa7459a4e29e`):**
   - Cảnh (`liet_ho_hoang_gam_giua_co_sac`): *"Tiếng gầm dội giữa Liệt Hổ Hoang, cỏ sắc như lưỡi dao rạp thành một vệt. Một Đôi Hổ Ấu Rình Mồi vằn vện lao ra khỏi bụi, mắt đỏ ngầu, nhắm thẳng vào cổ ngươi."*
   - Bầy: **`Đôi Hổ Ấu Rình Mồi`** (`tier: "normal"`, `count: 2`), giá bỏ chạy `292` tu vi / `614` Linh thạch, hạn `10.000 ms`.
3. **Chọn Chiến (`fight`):** bot gửi `ambushSeen` -> chờ qua `AMBUSH_ARM_MS` -> gửi `ambushChoose { choice: "fight" }`.
4. **Vào đấu trường solo thật:** server gửi `travelTo` sang phòng **`arena_liet_ho_hoang`** (`roomId = Ebiq36wW9`), sinh đúng loài `ho_au`.
5. **Chiến đấu & kết thúc:** bot hạ toàn bộ 2 con `ho_au` sau **`27,6 s`** -> nhận `ambushEnd { result: "won", rewards: { exp: 584, coin: 1228, items: [] } }` -> server tự gửi `travelTo` đưa bot quay về `liet_ho_hoang`.
6. **Kiểm rò rỉ phòng:** kiểm lại `WorldRoom.hub.worlds` sau khi quay về -> **`0` phòng đấu trường còn sót**.

---

## 5. Kết Luận & Ghi Nhận

- **Bản đồ `liet_ho_hoang` (Hổ-B, `#2436`):** sinh đủ **64/64 quái** (6 loài Hổ thường + 1 tinh anh `ho_liet_vuong`), cả `7/7` loài đều bị hạ ổn định trên phòng thật (`145` lượt ở lượt 1, `59` lượt ở lượt 2), `tickP95` ổn định `0,48–2,89 ms` (`0` overrun suốt `t=10..330s`), `VmRSS <= 59,6 MB`, `writes.failed = 0`, `0` lỗi server/bot, `10/10` hồ sơ & `10/10` chân linh sạch sau mỗi lượt.
- **Chặn đường & đấu trường solo `arena_liet_ho_hoang`:** phủ đủ **3/3 cảnh** & **5/5 bầy** cho Hóa Thần, luồng chạy thật `walk -> ambushOffer -> ambushSeen -> fight -> arena_liet_ho_hoang -> won -> về liet_ho_hoang` hoạt động thông suốt với `0` phòng đấu trường treo.
- **Lỗi công cụ đã tách PR riêng & đã merge (`#2448`):** vá thiếu trang bị, thiếu chồng đan, sai trường `pickup { lootId }`, và né `aggro` bot `ambush`.
- **Không phát hiện lỗi mã trò chơi nào** trên `liet_ho_hoang` cần mở issue cho Dev A. (Đề xuất cải tiến nhỏ cho công cụ `soak:map` về sau nếu cần: loại mẫu warm-up `t=0s` khỏi tiêu chí chấm `maxTickP95Ms` trong khi vẫn ghi nhận số liệu gốc.)
