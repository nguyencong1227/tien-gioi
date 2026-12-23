# Báo Cáo Kiểm Chạy Thật Nội Dung Đợt 4: Mị Ảnh Trạm & Ma Xà Hoang (23/12/2026)

> **Issue:** `#2423` (chuyển từ Dev O sang Dev C sau mục 92 cân đối RAM).  
> **Đầu mã kiểm tra:** `072d657b` (lúc chạy đo trên `main`, sau `#2414` Mị Ảnh Trạm, `#2407` Xà-B cho sinh 64 quái + chặn đường Ma Xà Hoang, `#2409` Xà-A3 nguyên liệu & phù Xà).  
> **Phạm vi tuân thủ mục 92:** mỗi lần chỉ dựng **1 tiến trình máy chủ Colyseus thật** trên cổng tạm độc lập (`<= 10` bot, tắt ngay khi xong, dữ liệu tạm ở `/tmp`, tuyệt đối không chạm cổng `2567` bản chạy thật).

---

## Tóm Tắt Kết Luận

| Hạng mục kiểm chạy thật | Cấu hình | Kết quả | Ghi chú chính |
| --- | --- | :---: | --- |
| 1. `quest-walk --phu=ho_lam_hai` (nhánh phụ `BRANCH_PARENT` của `#2414`) | 1 server Colyseus tạm (cổng `45959`) + 1 bot | **ĐẠT (3/3)** | Cả 3 việc phụ Mị Ảnh Trạm đạt `0` lỗi, `0` `/give`, tổng `211,2 s` |
| 2. Sinh đủ 64 quái trên phòng `world_ma_xa_hoang` | 1 server Colyseus thật (`BOSS_MOVES=on`) | **ĐẠT (64/64)** | Khớp từng con 6 loài Xà + 2 trùm Xà (`huyen_lan_xa_quan`, `bach_mieu_xa_vuong`) |
| 3. Soak 5,5 phút Ma Xà Hoang (săn quái + chặn đường tự nhiên) | 1 server + 10 bot Kim Đan (3 săn + 7 đi hoang, `AMBUSH=on`, `AMBUSH_BOTS=on`, `BOSS_MOVES=on`), `330 s` | **ĐẠT** | `0` lỗi server, `0` lỗi bot, `writes.failed = 0`, `10/10` save + `10/10` soul sạch, `tickP95 <= 3,1 ms`, `RSS <= 58,5 MB`; nổ 1 lần chặn đường tự nhiên (`flee_exp -> fled`) |
| 4. Đấu trường solo chặn đường `arena_ma_xa_hoang` (`fight -> won -> về bản đồ`) | 1 server Colyseus thật + 1 bot Kim Đan (`AMBUSH=on`, `AMBUSH_BOTS=on`) | **ĐẠT** | Nhận cảnh `ma_xa_hoang_xa_mieu_do_nat`, vào `arena_ma_xa_hoang`, hạ 2 Thanh Lân Mãng sau `16,8 s` (`won`, `+2.144` tu vi, `+1.128` Linh thạch), về `ma_xa_hoang`, còn `0` phòng đấu trường treo |

---

## 1. Kiểm Chạy Thật `quest-walk --phu=ho_lam_hai` (Mị Ảnh Trạm — Nhánh Phụ `#2414`)

Lệnh thực thi trực tiếp trên đầu `072d657b`:

```bash
npm run quest-walk -w server -- --phu=ho_lam_hai
```

Máy chủ Colyseus tạm mở trên cổng ngẫu nhiên `45959`, tự đóng sau khi hoàn tất. Bot đi qua cổng nhánh phụ (`BRANCH_PARENT[ho_lam_hai] = hac_phong`), vào `world_ho_lam_hai`, gặp đúng 2 NPC tại Mị Ảnh Trạm (`tram_truong_mi_anh`, `ba_tra_mi_anh`), săn đủ quái, tự nhặt nguyên liệu rơi và trả thưởng không cần `/give`:

| STT | Mã nhiệm vụ | Tên nhiệm vụ | Bản đồ | NPC giao | Cảnh giới kiểm | Kết quả | Thời gian | Cấp đồ (`/give`) |
| --- | --- | --- | --- | --- | --- | :---: | ---: | :---: |
| 1 | `mi_anh_tieng_cuoi` | Tiếng cười dưới trăng | `ho_lam_hai` | `tram_truong_mi_anh` | Trúc Cơ tầng 1 | ✓ ĐẠT | `52,5 s` | Không |
| 2 | `mi_anh_mat_ho` | Mật Hồ khử mị khí | `ho_lam_hai` | `tram_truong_mi_anh` | Kim Đan tầng 1 | ✓ ĐẠT | `73,6 s` | Không |
| 3 | `mi_anh_nguoi_deo_mat` | Lời của người đeo mặt | `ho_lam_hai` | `ba_tra_mi_anh` | Kim Đan tầng 2 | ✓ ĐẠT | `85,1 s` | Không |

- **Tổng hợp:** **3/3 ĐẠT**, `0` thất bại, tổng thời gian **`211,2 s`**.
- **Xác minh:** Cơ chế đi cổng nhánh phụ `BRANCH_PARENT` ở `server/scripts/quest-walk.ts`, hai NPC Mị Ảnh Trạm và cả 3 nhiệm vụ phụ (gồm bước săn `ngan_ho` / `hong_diep_ho` / `ngu_vi_yeu_ho` và bước thu thập `da_ho_lam_hai` / `mat_ho` / `chau_mi_ho`) hoạt động thông suốt trên máy chủ thật.

---

## 2. Xác Minh 64 Quái Sinh Thật Trên Phòng `world_ma_xa_hoang`

Dựng phòng Colyseus thật `world_ma_xa_hoang` (`BOSS_MOVES=on`), đọc trực tiếp `world.state.monsters` từ `WorldRoom.hub` sau khi phòng khởi tạo:

| Loài quái (`kind`) | Vai trò | Số lượng sinh thật | Khai báo `MA_XA_HOANG.monsterCap` | Khớp |
| --- | --- | ---: | ---: | :---: |
| `thanh_lan_mang` | Thường | 16 | 16 | ✓ |
| `xa_tram` | Thường | 12 | 12 | ✓ |
| `thanh_lan_xa` | Thường | 8 | 8 | ✓ |
| `bich_lan_xa` | Thường | 10 | 10 | ✓ |
| `xa_ma_mang` | Thường | 10 | 10 | ✓ |
| `kim_lan_mang` | Thường | 6 | 6 | ✓ |
| `huyen_lan_xa_quan` | Trùm nhỏ | 1 | 1 | ✓ |
| `bach_mieu_xa_vuong` | Trùm chương | 1 | 1 | ✓ |
| **Tổng cộng** | **6 loài + 2 trùm** | **64** | **64** | **✓ (64/64)** |

---

## 3. Soak Ma Xà Hoang (1 Server + 10 Bot Kim Đan, `330 s`)

- **Cấu hình server thật:** `server/src/index.ts` trên cổng tạm `37933`, thư mục dữ liệu tạm `/tmp/tg-c-soak-mxh-*` (đã audit và xoá sạch sau khi tắt), cờ `AMBUSH=on`, `AMBUSH_BOTS=on`, `BOSS_MOVES=on`, `SECTS=on`, `METRICS_TOKEN` bật.
- **Đội hình bot (10 bot Kim Đan bậc 15):**
  - 3 bot vai **săn quái** (`hunt`): trang bị sổ chiêu Kim Đan (`hoa_van_kiem`, `thanh_tung_phi_cham`, `cuu_cung_khon_sat`) + 15 Đại Hồi Huyết Đan + 10 Đại Hồi Linh Đan, tuần tra đánh quái và nhặt đồ rơi trên Ma Xà Hoang.
  - 7 bot vai **đi hoang kích hoạt chặn đường** (`ambush`): mang 5.000 Linh thạch, 15.000 tu vi, 15 Đại Hồi Huyết Đan, đi liên tục ngoài khu an toàn Hương Hỏa Trạm để vượt `AMBUSH_LOGIN_COOLDOWN_MS` (`180 s`) và kích hoạt chặn đường tự nhiên.
- **Nhịp lấy mẫu:** `/metrics?format=json` mỗi `10 s` (31 mẫu) + phân loại toàn bộ log server qua `classifyServerLogLine` + kiểm toàn vẹn hồ sơ sau khi tắt qua `auditSavesDirectory`.

### 3.1. Số đo vận hành & toàn vẹn

| Chỉ số | Giá trị đo được | Ngưỡng / Tiêu chí | Đánh giá |
| --- | --- | --- | :---: |
| Số quái phòng `world_ma_xa_hoang` (ban đầu / thấp nhất / cao nhất) | `64` / `63` / `64` | Đủ `64`, hồi sinh ổn định | ĐẠT |
| Số loài Xà thường bot gặp trực tiếp khi săn | `6/6` (`thanh_lan_mang`, `xa_tram`, `thanh_lan_xa`, `bich_lan_xa`, `xa_ma_mang`, `kim_lan_mang`) | Có giao chiến thật | ĐẠT |
| Hoạt động chiến đấu (đánh thường / thi triển chiêu / nhặt đồ) | `307` / `211` / `677` | Bot chiến đấu liên tục | ĐẠT |
| `tickP95` phòng `world_ma_xa_hoang` (trung bình cửa sổ / đỉnh) | `0,46–3,10 ms` (đỉnh `3,10 ms`) | `<= 10 ms` | ĐẠT |
| `VmRSS` tiến trình server (lúc đầu / cao nhất / lúc cuối) | `58,5 MB` / `58,5 MB` / `12,4 MB`\* | `<= 3.072 MB` (mục 92) | ĐẠT |
| Băng thông WebSocket trung bình | `0,69 KB/s` mỗi bot | Nhẹ | ĐẠT |
| Hàng đợi ghi hồ sơ lỗi (`writes.failed`) | `0` | `0` | ĐẠT |
| Lỗi / cảnh báo log server (`classifyServerLogLine`) | `0` lỗi / `0` cảnh báo | `0` | ĐẠT |
| Lỗi phía bot (`room.onError`, lỗi chuyển phòng) | `0` | `0` | ĐẠT |
| Kiểm toàn vẹn sau tắt (`auditSavesDirectory`) | `10/10` hồ sơ nhân vật sạch, `10/10` chân linh sạch, `0` lỗi | `0` tệp hỏng | ĐẠT |

> **\*Ghi chú trung thực về điều kiện máy chủ khi chạy soak:** Trong khoảng `t = 122–156 s`, tải chung máy chủ tăng đột biến do các tiến trình test của dev khác (`uptime` ghi nhận `load average: 56,63 / 34,76 / 27,71`, swap dùng `2.996 / 4.095 MB`), khiến nhân Linux đẩy một phần trang bộ nhớ của server soak ra swap (`VmRSS` tụt từ `58,5 MB` xuống `12,4 MB`) và gây `2` tick đứng (`maxTickMs = 15,4 s`, `totalOverruns = 2`, `maxLoopLagP99Ms = 28,3 s`). Ngoài hai nhịp page-fault do tải máy chủ này, toàn bộ 31 mẫu cửa sổ `tickP95` giữ ở **`0,46–3,10 ms`** và không phát sinh bất kỳ lỗi logic hay mất gói nào.

### 3.2. Kết quả chặn đường tự nhiên trong bài soak `330 s`

Sau khi vượt `AMBUSH_LOGIN_COOLDOWN_MS` (`180 s`), một bot đi hoang đã kích hoạt thành công chặn đường tự nhiên trên Ma Xà Hoang:

- **Số lượt đề nghị (`ambushOffer`):** `1` (mức `normal`).
- **Văn bản cảnh nhận từ server:** *"Bãi hoang quanh Ma Xà Hoang chi chít lỗ hang trơn nhẫy vảy rắn lột, mùi tanh nồng tới nhức đầu. Một xà miếu đổ nát đứng giữa bãi, hương tàn cắm lệch, tro lạnh còn dính vảy đen. Trong bóng cột miếu, một Miếu Xà Và Bích Lân Xà ngóc đầu lên, lưỡi chẻ đôi liếm mùi người."* (khớp cảnh `ma_xa_hoang_xa_mieu_do_nat` + bầy `ma_xa_hoang_mieu_xa_va_bich_lan`).
- **Luồng xử lý:** bot gửi `ambushSeen` -> chờ qua `AMBUSH_ARM_MS` -> gửi `ambushChoose { choice: "flee_exp" }` -> nhận `ambushEnd { result: "fled" }`, không kẹt trạng thái, không lỗi server.

---

## 4. Xác Minh Đấu Trường Solo Chặn Đường `arena_ma_xa_hoang` (`fight -> won -> về bản đồ`)

Vì lượt chặn đường tự nhiên ở mục 3.2 rơi vào lựa chọn bỏ chạy `flee_exp` (chưa đi qua luồng dựng phòng đấu trường solo), thực hiện thêm một lượt kiểm chạy thật ngắn (`20 s`) trên 1 server Colyseus thật (`AMBUSH=on`, `AMBUSH_BOTS=on`, `BOSS_MOVES=on`) với 1 bot Kim Đan bậc 15 (`tier = 2`):

1. Đặt bot tại vùng hoang thoáng ngoài khu an toàn Hương Hỏa Trạm, đặt quãng đi sát ngưỡng `AMBUSH_STRIDE_PX` và gửi đầu vào di chuyển thật (`input`).
2. **Nhận `ambushOffer` thật:**
   - Cảnh: `ma_xa_hoang_xa_mieu_do_nat`, bầy **`Đôi Thanh Lân Mãng Quấn Lối`** (`tier: "normal"`, `count: 2`), giá bỏ chạy `1.072` tu vi / `564` Linh thạch, hạn `10.000 ms`.
3. **Chọn Chiến (`fight`):** bot gửi `ambushSeen`, chờ qua `AMBUSH_ARM_MS`, gửi `ambushChoose { choice: "fight" }`.
4. **Chuyển vào đấu trường solo thật:** server gửi `travelTo` sang phòng **`arena_ma_xa_hoang`** (`roomId = TogkZJFm-`), sinh đúng loài `thanh_lan_mang`.
5. **Chiến đấu & kết cục:** bot dùng kiếm + chiêu + đan hạ toàn bộ bầy sau **`16,8 s`** -> nhận `ambushEnd { result: "won", rewards: { exp: 2144, coin: 1128, items: [] } }` -> tự chuyển ngược về `ma_xa_hoang`.
6. **Kiểm rò rỉ phòng:** kiểm lại `WorldRoom.hub.worlds` sau khi quay về -> **`0` phòng đấu trường còn sót**.

---

## 5. Kết Luận

- **Mị Ảnh Trạm (`ho_lam_hai`, `#2414`):** `quest-walk --phu=ho_lam_hai` **ĐẠT 3/3** (`0` `/give`, `211,2 s`), đường cổng nhánh phụ `BRANCH_PARENT` chạy thông suốt trên máy chủ thật.
- **Ma Xà Hoang (`ma_xa_hoang`, `#2407` / `#2409`):** sinh đủ **64/64 quái** (6 loài Xà + 2 trùm Xà), soak `330 s` với 10 bot Kim Đan đạt `0` lỗi server / `0` lỗi ghi / `10/10` hồ sơ sạch / `tickP95 <= 3,1 ms`, và cả hai nhánh chặn đường (bỏ chạy `flee_exp -> fled` lẫn chiến đấu trong `arena_ma_xa_hoang -> won -> về bản đồ, 0 phòng treo`) đều chạy thật thông suốt.
- Không phát hiện lỗi game nào cần mở issue mới. Đóng `#2423`.
