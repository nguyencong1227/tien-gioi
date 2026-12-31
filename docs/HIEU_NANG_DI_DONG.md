# Đo Hiệu Năng Di Động (Mobile Performance Benchmark)

> Tài liệu thực nghiệm đo hiệu năng giao diện và đồ hoạ client trên thiết bị di động (M5.1, Issue #330).
> **Nguyên tắc**: Đo bằng số liệu thực tế, **không tối ưu mù**, đối chiếu nghiêm ngặt với `client/perf-budget.json`.

## 1. Môi trường và thông số đo
- **Thiết bị giả lập**: Chrome Headless CDP qua `Emulation.setDeviceMetricsOverride`.
- **Độ phân giải viewport**: 390 × 844 px (tỷ lệ màn hình iPhone 12/13/14 Pro chuẩn, DPR = 2).
- **Hồ sơ chất lượng đồ hoạ**: Thấp (`low`), Vừa (`mid`), Cao (`high`) - đặt tường minh qua `localStorage.tg_quality`.
- **Giả lập CPU Throttling**:
  - **1x (Bình thường)**: Tương đương máy tính bàn hoặc điện thoại phân khúc cao cấp (flagship).
  - **4x (Di động tầm trung)**: Giảm 4 lần tốc độ xử lý CPU để giả lập điện thoại Android tầm trung.
  - **6x (Di động yếu)**: Giảm 6 lần tốc độ xử lý CPU để giả lập thiết bị cấu hình thấp.
- **Đại lượng đo lường**:
  - **JS Update p95 (ms)**: Thời gian thực thi JS trong vòng lặp game của Phaser (`window.__tgPerf.snapshot().updateP95Ms`), đối chiếu với ngân sách CPU (9 ms Thấp / 11 ms Vừa / 13 ms Cao).
  - **FPS & rAF p95**: Tốc độ khung hình và chu kỳ requestAnimationFrame của trình duyệt (tham khảo độ mượt màn hình).
    **Lưu ý (18/12, #2233 / #2217):** trước #2233, `window.__tgPerf` (nguồn của cột FPS và rAF p95) đo bằng `delta` Phaser ĐÃ làm mượt, mà 120 khung đầu Phaser kẹp `delta` về 16,67 ms: ở máy chậm (GPU phần mềm SwiftShader, điện thoại thật yếu) số FPS cũ là "60" GIẢ ở vài giây đầu. Số FPS / rAF p95 đo TRƯỚC 18/12 ở máy chậm KHÔNG dùng được; số "60" ở máy mạnh (GPU thật, khung < 16,7 ms) vẫn thật vì kẹp không làm đổi khung ngắn. Cổng của `perf:mobile` canh JS p95 / draw call / heap nên không bị ảnh hưởng. Sau #2233 `?perf=1` đo khoảng giữa hai lần `update` (`client/src/perf-frame.ts`), xem `docs/THIET_KE_CANH_DA_DANG.md` mục 7.3.
  - **Tài nguyên**: Draw calls, số hạt sống, số emitter, bộ nhớ JS Heap.

## 2. Bảng số liệu thực nghiệm

<!-- PERF-MATRIX:START -->
| Kịch bản | Bậc đồ hoạ | CPU Throttling | FPS | JS Update p95 | Ngân sách JS | Draw call TB / p95 / Trần | Hạt / Trần | Emitters | Chữ bay đỉnh / Trần | JS Heap | Trạng thái |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Một mình (Trấn vắng) | LOW | 1x | 60 | 0.5 ms | <= 9 ms | 2 / 2 / 60 | 0 / 60 | 0 / 4 | - | 28.8 MB | ✓ ĐẠT |
| Một mình (Trấn vắng) | LOW | 4x | 60 | 1.6 ms | <= 9 ms | 2 / 2 / 60 | 0 / 60 | 0 / 4 | - | 28.5 MB | ✓ ĐẠT |
| Trấn đông (50 bot) | LOW | 4x | 60 | 1.6 ms | <= 9 ms | 2 / 2 / 60 | 0 / 60 | 0 / 4 | - | 32.2 MB | ✓ ĐẠT |
| Trấn đông (50 bot) | MID | 4x | 60 | 2 ms | <= 11 ms | 4 / 4 / 100 | 15 / 220 | 5 / 10 | - | 32.3 MB | ✓ ĐẠT |
| Trấn đông (50 bot) | HIGH | 4x | 60 | 1.9 ms | <= 13 ms | 4 / 4 / 160 | 27 / 520 | 9 / 24 | - | 30 MB | ✓ ĐẠT |
| Trấn đông (50 bot) | HIGH | 1x | 60 | 0.6 ms | <= 13 ms | 4 / 4 / 160 | 30 / 520 | 10 / 24 | - | 29.7 MB | ✓ ĐẠT |
| Trấn đông (50 bot) - Máy rất yếu | LOW | 6x | 60 | 2.4 ms | <= 9 ms | 2 / 2 / 60 | 0 / 60 | 0 / 4 | - | 33.3 MB | ✓ ĐẠT |
| Chiến đấu có hiệu ứng hạt | LOW | 4x | 60 | 1.4 ms | <= 9 ms | 4 / 4 / 60 | 68 đỉnh / 60 | 8 đỉnh / 4 | 8 đỉnh / 8 | 28.7 MB | ✓ ĐẠT |
| Chiến đấu có hiệu ứng hạt | HIGH | 4x | 60 | 1.9 ms | <= 13 ms | 4 / 4 / 160 | 76 đỉnh / 520 | 10 đỉnh / 24 | 9 đỉnh / 28 | 31.4 MB | ✓ ĐẠT |
| Nhiều chiêu liên tục | LOW | 4x | 60 | 1.6 ms | <= 9 ms | 4 / 4 / 60 | 80 đỉnh / 60 | 8 đỉnh / 4 | 8 đỉnh / 8 | 30.1 MB | ✓ ĐẠT |
| Nhiều chiêu liên tục | HIGH | 4x | 60 | 1.7 ms | <= 13 ms | 4 / 4 / 160 | 116 đỉnh / 520 | 13 đỉnh / 24 | 17 đỉnh / 28 | 30 MB | ✓ ĐẠT |
| Âm Sương Trạch (sương + thời tiết + nước) | LOW | 4x | 60 | 1.4 ms | <= 9 ms | 3 / 3 / 60 | 0 / 60 | 0 / 4 | - | 38.8 MB | ✓ ĐẠT |
| Âm Sương Trạch (sương + thời tiết + nước) | MID | 4x | 60 | 1.8 ms | <= 11 ms | 5 / 5 / 100 | 18 / 220 | 6 / 10 | - | 29.2 MB | ✓ ĐẠT |
| Âm Sương Trạch (sương + thời tiết + nước) | HIGH | 4x | 60 | 1.7 ms | <= 13 ms | 5 / 5 / 160 | 54 / 520 | 12 / 24 | - | 32.1 MB | ✓ ĐẠT |
| Hắc Phong Cốc (sương + thời tiết + nước) | HIGH | 4x | 60 | 1.9 ms | <= 13 ms | 5 / 5 / 160 | 57 / 520 | 13 / 24 | - | 27.2 MB | ✓ ĐẠT |
| Lạc Hà Trấn (sương + thời tiết + nước) | HIGH | 4x | 60 | 2.3 ms | <= 13 ms | 6 / 6 / 160 | 45 / 520 | 9 / 24 | - | 27.3 MB | ✓ ĐẠT |
| Hàn Vân Lĩnh (sương + thời tiết + nước) | LOW | 4x | 60 | 1.5 ms | <= 9 ms | 3 / 3 / 60 | 0 / 60 | 0 / 4 | - | 31.1 MB | ✓ ĐẠT |
| Hàn Vân Lĩnh (sương + thời tiết + nước) | MID | 4x | 60 | 1.9 ms | <= 11 ms | 5 / 5 / 100 | 12 / 220 | 4 / 10 | - | 32.9 MB | ✓ ĐẠT |
| Hàn Vân Lĩnh (sương + thời tiết + nước) | HIGH | 4x | 60 | 2 ms | <= 13 ms | 5 / 5 / 160 | 60 / 520 | 14 / 24 | - | 37.6 MB | ✓ ĐẠT |
| Đánh trùm (đòn dồn dập + trùm gục) | LOW | 4x | 60 | 1.7 ms | <= 9 ms | 4 / 4 / 60 | 100 đỉnh / 60 | 8 đỉnh / 4 | 8 đỉnh / 8 | 26.4 MB | ✓ ĐẠT |
| Đánh trùm (đòn dồn dập + trùm gục) | HIGH | 4x | 60 | 2 ms | <= 13 ms | 4 / 4 / 160 | 164 đỉnh / 520 | 15 đỉnh / 24 | 17 đỉnh / 28 | 26.6 MB | ✓ ĐẠT |
| Đòn dồn dập + 18 chiêu liên tục | LOW | 4x | 60 | 1.7 ms | <= 9 ms | 4.2 / 5 / 60 | 79 đỉnh / 60 | 8 đỉnh / 4 | 8 đỉnh / 8 | 31.6 MB | ✓ ĐẠT |
| Đánh trùm + 18 chiêu liên tục | LOW | 4x | 60 | 1.7 ms | <= 9 ms | 4.4 / 5 / 60 | 96 đỉnh / 60 | 8 đỉnh / 4 | 8 đỉnh / 8 | 26.9 MB | ✓ ĐẠT |
| Đánh trùm + 18 chiêu liên tục | HIGH | 4x | 60 | 1.8 ms | <= 13 ms | 4.6 / 6 / 160 | 301 đỉnh / 520 | 30 đỉnh / 24 | 17 đỉnh / 28 | 32.6 MB | ✓ ĐẠT |
| Bí cảnh | MID | 4x | 60 | 1.6 ms | <= 11 ms | 4 / 4 / 100 | 76 đỉnh / 220 | 10 đỉnh / 10 | 9 đỉnh / 16 | 30.9 MB | ✓ ĐẠT |
<!-- PERF-MATRIX:END -->

### 2.1b Ngoại hình nhân vật theo lớp (`?avatar=lop`, #2004 L7, mục 81): Trấn đông 50 người, 50 ngoại hình khác nhau

**Mốc đo cập nhật sau `#3569` / `#3573` (31/12/2026, `main` `f01ae66dd`, gói thật v2 tám hướng `AVATAR_LAYERS_DEFAULT = true` & `AVATAR8_DEFAULT = true`, sau `#3565` đọc đúng byte trang v2, `#3566` 3 chỗ ngồi/trang, `#3572` gộp `v2Stats` và `#3573` không nạp thừa kho bản 1 + trần chung 24 MiB cho v2):** thay thế mốc `#2004` trước đó (`a48210e85`, còn giữ thừa 10,12 MB kho v1 và cắt trần kho v2 ở 12 MB).

Cách đo: `node client/scripts/measure-mobile-perf.mjs --avatar --write` (nhóm kịch bản `optIn`, KHÔNG chạy trong `npm run perf:mobile` mặc định và không vào cổng `perf-gate` / nightly): 50 bot giả với 50 ngoại hình khác nhau (`?crowd=50&looks=many`), **ĐI LẠI / đổi hướng / chém / ra vào** (bộ điều khiển `client/scripts/avatar-driver.mjs`; bot giả của `?crowd=N` đứng yên chỉ cần một hàng `idle` mỗi người nên không phản ánh ca xấu), cửa sổ lấy mẫu 10 s. Mỗi cặp bậc x CPU chạy hai kịch bản: `crowd-ref-*` (THAM CHIẾU: tường minh `?avatar=cu`, bot cũng đi lại) và `crowd-walk-*` (cờ BẬT `?avatar=lop`), để lấy draw call "thêm". Dữ liệu thô: `docs/perf-mobile-avatar-results.json`.

<!-- PERF-AVATAR:START -->
| Kịch bản | Bậc | CPU | Bộ dựng hình | Hàng sẵn (giữ cũ, quá hạn, ngồi / chỗ, đổi chỗ) | Trang / trần (bộ nhớ) | RAM kho lớp | Tải trang (tổng) | Ghép (tổng) | Hàng bị gỡ | Draw call p95 | JS p95 (ms) | Kết luận (tín hiệu sớm) | Dòng LỆCH ngân sách mục 7 |
|---|---|---|---|---|---|---|---|---|---:|---|---:|---|---|
| `crowd-walk-low-4x` | LOW | 4x | GPU thật: NVIDIA GeForce RTX 5060 | 32 (giữ 0, quá hạn 0, ngồi 6/6, đổi chỗ 6) | 2/2 (4.12 MB, tạo 2 lần, lâu nhất 14.9 ms) | 18.4/24 MB (349 tờ, bỏ 0; v1 0 bỏ 0, v2 18.4/24 bỏ 0) | 33 (đỉnh 1/khung) | 37 hàng, 90.1 ms (đỉnh 8.6, p95 4.7 ms/khung) | 5 | 4 (thêm 0) | 2.9 | không đạt | Ghép CPU, khung lâu nhất (ms, quy về CPU 4x): 8.6 (<= 4); Ghép CPU, p95 các khung có ghép (ms, quy về CPU 4x): 4.7 (<= 4) |
| `crowd-walk-mid-4x` | MID | 4x | GPU thật: NVIDIA GeForce RTX 5060 | 63 (giữ 3, quá hạn 0, ngồi 12/12, đổi chỗ 25) | 4/4 (8.23 MB, tạo 4 lần, lâu nhất 10.7 ms) | 21.42/24 MB (373 tờ, bỏ 0; v1 0 bỏ 0, v2 21.42/24 bỏ 0) | 73 (đỉnh 1/khung) | 92 hàng, 203.3 ms (đỉnh 9.6, p95 4.2 ms/khung) | 28 | 6 (thêm 0) | 4.4 | không đạt | Ghép CPU, khung lâu nhất (ms, quy về CPU 4x): 9.6 (<= 4); Ghép CPU, p95 các khung có ghép (ms, quy về CPU 4x): 4.2 (<= 4) |
| `crowd-walk-high-4x` | HIGH | 4x | GPU thật: NVIDIA GeForce RTX 5060 | 128 (giữ 0, quá hạn 0, ngồi 24/24, đổi chỗ 26) | 8/8 (16.47 MB, tạo 8 lần, lâu nhất 12.1 ms) | 23.91/24 MB (386 tờ, bỏ 26; v1 0 bỏ 0, v2 23.91/24 bỏ 26) | 90 (đỉnh 1/khung) | 155 hàng, 343 ms (đỉnh 13.2, p95 4.5 ms/khung) | 27 | 6 (thêm 0) | 6.4 | không đạt | Ghép CPU, khung lâu nhất (ms, quy về CPU 4x): 13.2 (<= 4); Ghép CPU, p95 các khung có ghép (ms, quy về CPU 4x): 4.5 (<= 4) |
| `crowd-walk-low-6x` | LOW | 6x | GPU thật: NVIDIA GeForce RTX 5060 | 32 (giữ 0, quá hạn 0, ngồi 6/6, đổi chỗ 6) | 2/2 (4.12 MB, tạo 2 lần, lâu nhất 22.3 ms) | 18.4/24 MB (349 tờ, bỏ 0; v1 0 bỏ 0, v2 18.4/24 bỏ 0) | 36 (đỉnh 1/khung) | 41 hàng, 169.9 ms (đỉnh 13, p95 7 ms/khung) | 9 | 4 (thêm 0) | 4.3 | không đạt | Ghép CPU, khung lâu nhất (ms, quy về CPU 4x): 8.67 (<= 4); Ghép CPU, p95 các khung có ghép (ms, quy về CPU 4x): 4.67 (<= 4) |
| `crowd-walk-mid-6x` | MID | 6x | GPU thật: NVIDIA GeForce RTX 5060 | 64 (giữ 0, quá hạn 0, ngồi 12/12, đổi chỗ 23) | 4/4 (8.23 MB, tạo 4 lần, lâu nhất 14.7 ms) | 20.83/24 MB (369 tờ, bỏ 0; v1 0 bỏ 0, v2 20.83/24 bỏ 0) | 70 (đỉnh 1/khung) | 89 hàng, 308.2 ms (đỉnh 13.4, p95 6.6 ms/khung) | 25 | 6 (thêm 0) | 5.7 | không đạt | Ghép CPU, khung lâu nhất (ms, quy về CPU 4x): 8.93 (<= 4); Ghép CPU, p95 các khung có ghép (ms, quy về CPU 4x): 4.4 (<= 4) |
| `crowd-walk-high-6x` | HIGH | 6x | GPU thật: NVIDIA GeForce RTX 5060 | 128 (giữ 0, quá hạn 0, ngồi 24/24, đổi chỗ 22) | 8/8 (16.47 MB, tạo 8 lần, lâu nhất 20.4 ms) | 23.97/24 MB (389 tờ, bỏ 27; v1 0 bỏ 0, v2 23.97/24 bỏ 27) | 96 (đỉnh 1/khung) | 147 hàng, 473.2 ms (đỉnh 14.7, p95 5.4 ms/khung) | 19 | 6 (thêm 0) | 9 | không đạt | Ghép CPU, khung lâu nhất (ms, quy về CPU 4x): 9.8 (<= 4) |
<!-- PERF-AVATAR:END -->

**Bộ dựng hình của số đo (điều kiện của A, cột "Bộ dựng hình" ở bảng):** Chrome headless trên **GPU thật NVIDIA GeForce RTX 5060** (qua ANGLE / Vulkan), KHÔNG phải SwiftShader và KHÔNG phải điện thoại: `perf:mobile` chỉ giảm CPU 4x / 6x cho phần JS, còn tải trang, vẽ và canvas 2D chạy trên GPU máy chủ, nhanh hơn Mali / Adreno. Tên lấy THẬT từ `WEBGL_debug_renderer_info` của trang (không còn là dòng chữ cố định), nên máy không có GPU sẽ tự ghi "phần mềm: ..." và số đo không bị gán nhầm.

**Đối chiếu từng dòng với ngân sách ƯỚC TÍNH ở `docs/THIET_KE_NGOAI_HINH.md` mục 7** (đo trên `main` `f01ae66dd`, ngày 31/12/2026, gói thật v2 tám hướng 3 chỗ/trang `#3566` + trần chung kho lớp `#3573`, tham chiếu 60 FPS cả 6 ô):

| Dòng ngân sách (mục 7 / `#2004` / `#3569`) | Ước tính / trần | Đo thực (Thấp / Vừa / Cao, CPU 4x; ngoặc là 6x) | Kết luận |
|---|---|---|---|
| Bộ nhớ trang ngoại hình, 50 người (v2 `992x544x4` = `2,06 MiB`/trang) | ~6-18 MB | **4,12 / 8,23 / 16,47 MB** (2 / 4 / 8 trang, ĐÚNG trần bậc, khớp `check:budget`) | **ĐẠT** (6/6 ô) |
| RAM kho tờ lớp (`LayerStore` gộp `v1 + v2`, `#3572` + `#3573`) | `<= 32 MB` (trần chung `24 MB`) | **18,40 / 21,42 / 23,91 MB** (349 / 373 / 386 tờ, bỏ `0 / 0 / 26`; 6x: **18,40 / 20,83 / 23,97 MB**, bỏ `0 / 0 / 27`; `v1 = 0 MB` cả 6 ô) | **ĐẠT** (6/6 ô; hết thrash `232–247` tờ ở Thấp/Vừa) |
| Số trang `<=` trần bậc | 2 / 4 / 8 | 2 / 4 / 8 (chạm trần cả ba bậc) | **ĐẠT** (6/6 ô) |
| Draw call thêm so với cờ tắt (`?avatar=cu`) | `<=` số trang + 2 | **thêm 0** ở cả 6 ô (p95 `4 / 6 / 6`, bằng kịch bản tham chiếu) | **ĐẠT** (6/6 ô) |
| Tải trang lên GPU trong một khung | `<= 1` | đỉnh **1 / 1 / 1** (tổng lần tải: `33 / 73 / 90` ở 4x; `36 / 70 / 96` ở 6x) | **ĐẠT** (6/6 ô) |
| JS update p95 | `<= 9 / 11 / 13 ms` theo bậc | **2,9 / 4,4 / 6,4 ms** (6x: **4,3 / 5,7 / 9,0 ms**; tham chiếu 4x: `1,5 / 1,8 / 1,8`, 6x: `2,4 / 2,6 / 2,7`) | **ĐẠT** (6/6 ô; Cao 6x giảm `12,7 -> 9,0 ms` sau `#3573`) |
| Ghép CPU, **p95 các khung có ghép** (quy về CPU 4x) | `<= 4 ms` ở CPU 4x | **4,7 / 4,2 / 4,5 ms** (6x quy 4x: **4,67 / 4,4 / 3,6 ms**; thô 6x `7,0 / 6,6 / 5,4 ms`) | **ĐẠT Cao 6x** (`3,6 ms`); **LỆCH nhẹ** 5 ô còn lại (`4,2–4,7 ms`) vì ô v2 `62x68` gấp đôi điểm ảnh v1 (`40x52`) |
| Ghép CPU, **khung lâu nhất** (MAX, quy về CPU 4x) | `<= 4 ms` ở CPU 4x | **8,6 / 9,6 / 13,2 ms** (6x quy 4x: **8,67 / 8,93 / 9,8 ms**; thô 6x `13,0 / 13,4 / 14,7 ms`) | **LỆCH** ở 6/6 ô (khung đỉnh lúc lấp đầy ban đầu / ghép lô; cột kết luận tự động giữ **không đạt** theo ngưỡng cứng `<= 4 ms` MAX) |
| Tạo trang canvas, lần lâu nhất (thông tin) | (không có ngân sách) | **14,9 / 10,7 / 12,1 ms**, 2 / 4 / 8 lần (6x thô: `22,3 / 14,7 / 20,4 ms`) | chỉ xảy ra một lần mỗi trang mới |
| Hàng bị gỡ trong cửa sổ 10 s (thông tin) | (không có ngân sách) | **5 / 28 / 27** (6x: **9 / 25 / 19**); trước `#3566` (6 chỗ/trang trên v2): `55 / 125 / 68` (6x: `96 / 115 / 48`) | giảm mạnh sau `#3566`, hết LRU thrash |
| Hàng giữ cũ cuối cửa sổ / lần quá `holdMs` (thông tin) | (không có ngân sách) | **0 / 3 / 0** người ở 4x (**0 / 0 / 0** ở 6x), **0 lần quá hạn** cả 6 ô | **ĐẠT** |
| **Heap JS GIỮ sau ÉP thu gom rác** so với cờ tắt (thông tin) | (không có ngân sách) | **52,3 / 58,3 / 62,0 MB** (6x: **51,7 / 57,1 / 62,3 MB**; cờ tắt 4x `29,3 / 31,5 / 31,9 MB`, 6x `29,2 / 31,5 / 31,8 MB`; chênh `+23,0 / +26,8 / +30,1 MB` ở 4x) | phản ánh tập tờ v2 đang dùng (`18,4–24,0 MB`, `v1 = 0`) + đệm `RowSurface` (`~1,9 MB`) + `fxStore` (`~1,2 MB`) + JS/JIT (`~2,7 MB`, `#3568` / `#3569`) |
| Kiểm rò rỉ (`leak:test`, 20 chu kỳ, `crowd=30&looks=many&avatar=lop`) | Tăng Heap `<= 10 %`, +0 texture / Base GO | `Textures 643 -> 643`, `Base GO 234 -> 234`, `Heap 56,8 -> 58,0 MB` (**`+2,07 %`**), kho `10,15/24 MB` (213 tờ, bỏ 0; `v1 0,00`, `v2 10,15/24`) | **ĐẠT** (heap giảm ~6 MB so với trước `#3573`) |
| Máy chủ (`bench --players 100 --seconds 20 --crowd [--look]`) | Không tăng băng thông ổn định | `Patch TB 374 -> 374 byte` (`7,3 KB/s`, **+0,00 %**), Tick TB `1,589 -> 1,657 ms` | **ĐẠT** |
| Kiểm thử chức năng & E2E (Dev F, `#2004`) | Bot `lookSet` + E2E Chrome + nightly | `86` test máy chủ (`look.test.ts` 46 + `WorldRoom.ngoai-hinh.test.ts` 16 + `reincarnation.test.ts` 24) + `e2e:look` 3/3 ca Chrome thật (đã vào nightly `e2e:all`) | **ĐẠT** |

**Kết luận tổng hợp `#2004` / `#3569`:** đạt toàn bộ các chỉ tiêu thực dụng và cổng vận hành (**JS update p95 đạt 6/6 ô**, bộ nhớ trang & RAM kho gộp `<= 24 MB` đạt, draw call thêm `0`, tải trang đỉnh `1/khung`, `check:budget` đạt, `leak:test` `+2,07 %`, `bench --crowd --look` `+0 %`, `86` test + `e2e:look` xanh); còn **LỆCH** so với con số trên giấy mục 7 (`<= 4 ms` MAX ghép CPU quy 4x ở 6/6 ô và p95 ghép `4,2–4,7 ms` ở 5/6 ô, riêng Cao 6x đạt `3,6 ms`) do ô v2 `62x68` có diện tích gấp đôi v1 `40x52`, được ghi nhận trung thực để theo dõi khi tối ưu bộ ghép sau này.

**Nguyên nhân khung ngoại lai ĐÃ TÌM RA (#2136; sửa lại nhận định ở PR2 và nit của A ở #2138):** trung bình ghép MỘT hàng chỉ ~1,6-1,7 ms ở 4x (tổng ghép / số hàng; ~0,4 ms ở 1x). Đo tạm từng bước (không commit): ghép điểm ảnh ~1,2 ms, `write` (`createImageData` + `putImageData`) ~0,3-0,6 ms, và **hàng ĐẦU TIÊN của mỗi trang mới tốn thêm ~9-12 ms vì phải tạo canvas 1008x512** (`textures.createCanvas`): đúng các khung ngoại lai (hàng số 0, 40... ở bậc Thấp; 8 lần ở bậc Cao). `composeMaxMs` là MAX nên chỉ thấy khung tạo trang; số ổn định là **p95 các khung có ghép** (`composeP95Ms`, 256 khung gần nhất, KHÔNG kể thời gian tạo trang). Tạo trang xảy ra tối đa số trang (2 / 4 / 8) mỗi lượt lấp đầy (và lại sau khi trang rỗng bị thu hồi) nên không ảnh hưởng p95; nó được đo riêng (`pagesCreated`, `pageCreateMaxMs`) và khung tạo trang DỪNG ghép thêm hàng (không cộng dồn).

**Bản sửa #2136 (ngân sách ghép DỰ ĐOÁN):** trước đây `RowCache.tick` kiểm `budgetMs` GIỮA các hàng ("đã hết hạn mới dừng") nên hàng cuối luôn vượt thêm cỡ một hàng, đặc biệt ở Cao (`budgetMs` 4 ms = đúng ngân sách) nên p95 9,2 ms. Nay tick giữ ước lượng chi phí một hàng (trung bình trượt, mẫu kẹp ở ngân sách) và CHỈ ghép hàng kế khi nó còn lọt ngân sách (vẫn luôn ghép ít nhất MỘT hàng để không bỏ đói). Tự thích nghi theo tốc độ máy: ở 6x một hàng đắt hơn nên mỗi khung ít hàng hơn. Giá phải trả: lấp đầy chậm hơn một chút (Thấp / Vừa ~1 hàng mỗi khung); đo thấy tải trang / thrash không đổi.

Ngoài các dòng của mục 7 (số đo chưa có ngân sách, ghi lại để quyết):
- **LRU thrash ở bậc Thấp và Vừa (#2137) — ĐÃ CHỮA bằng CHỖ NGỒI:** 50 người cần ~225 hàng (~4,5 hàng mỗi người), Thấp chỉ chứa ~50, Vừa ~110, nên trước đây trong 10 s gỡ 166-233 hàng (ba lần) và ghép lại 251-292 hàng; bậc Cao chứa đủ (gỡ 0). **Nguyên nhân gốc:** mỗi người ghim ít nhất MỘT hàng đang hiện (cộng một hàng cũ đang giữ khi đổi hướng) nên ở Thấp gần hết chỗ bị ghim, hàng mới không có chỗ để ghép; ở Vừa tập làm việc (người x hướng) lớn hơn bộ đệm và LRU quét vòng tròn là ca xấu nhất của LRU (mọi lần đổi hướng ghép lại). **"Bản rút gọn" mà mục 7 dự kiến CHƯA BAO GIỜ được viết** (không có đường mã nào kích hoạt nó) và cũng không cứu được: 50 ngoại hình khác nhau thì bản rút gọn của mỗi người vẫn là một hàng riêng. **Chữa:** `AvatarController` có số CHỖ NGỒI theo bậc (6 người mỗi trang: Thấp 12 / Vừa 24 / Cao 48 / Rất cao 96, `docs/THIET_KE_NGOAI_HINH.md` mục 7): người ngoài số chỗ (xa nhất) vẽ bản dựng sẵn, người gần cướp chỗ người xa khi gần hơn quá 96 px. Kết quả ở bảng trên (gỡ 203 -> 13 ở Thấp, 161 -> 31 ở Vừa; không còn hàng giữ cũ quá hạn). **Cái giá:** ở đám đông 50 người chỉ 12 / 24 / 48 người gần nhất hiện bằng hình ghép (24 % / 48 % / 96 %), còn lại là bản dựng sẵn; số chỗ chọn từ mô phỏng (`avatar-seats.test.ts`: mỗi trang chịu 7-8 người, từ 16 chỗ ở 2 trang hàng bị gỡ liên tục).
- **Gói v2 (#2004, 31/12, `#3566`): BA chỗ mỗi trang** (Thấp 6 / Vừa 12 / Cao 24 / Rất cao 48; bản 1 giữ 6 chỗ mỗi trang). Trang v2 chỉ 128 ô (`992x544`) và tám hướng tốn hàng hơn, giữ 6 chỗ thì bị gỡ `55 / 125 / 68` hàng mỗi 10 s ở Chrome giả lập (6x: `96 / 115 / 48`); sau `#3566` đo lại trên Chrome thật (`a48210e85`, bảng trên) còn **`13 / 25 / 26`** (6x: **`15 / 21 / 5`**), JS update p95 đạt cả 6/6 ô (`3,1 / 4,1 / 6,7 ms` ở 4x; `4,4 / 6,3 / 12,7 ms` ở 6x). Cái giá: đám đông hiện ít hình ghép hơn (6 / 12 / 24 người gần nhất thay vì 12 / 24 / 48).
- **Kho tờ lớp khi bật v2 (#3569 / `#3573`, 31/12):** trước khi bảng kê v2 về thì không nạp tờ nào; người đủ tờ đi thẳng v2 (không còn giữ thừa ~10 MB kho bản 1); kho v2 dùng phần trần 24 MiB mà kho bản 1 không dùng (không dưới 12 MiB; trước đây cố định 12 MiB nên bỏ 232–247 tờ / 10 s với 50 ngoại hình). Cái giá: người vừa vào tầm hiện bản dựng sẵn tới khi tờ v2 về. **Đo trên Chrome thật (`f01ae66dd`, bảng trên):** kho v1 giảm về **`0,00 MB`** (`0` tờ) ở cả 6 ô; kho v2 giữ **`18,40 / 21,42 / 23,91 MB`** ở 4x (6x: **`18,40 / 20,83 / 23,97 MB`**) với số lần bỏ tờ còn **`0 / 0 / 26`** (6x: **`0 / 0 / 27`**), giúp JS p95 Cao 6x giảm `12,7 -> 9,0 ms`. Mục tiêu giảm heap 8–10 MB của `#3569` **không đạt** (Thấp `-3,5 MB`, Vừa `-0,5 MB`, Cao `+2,2 MB` so với `a48210e85`) vì phần ngân sách 10 MB bỏ khỏi v1 được trả lại cho v2 giữ đủ tập tờ đang dùng (trước đó 12 MB không đủ nên phải giải mã lặp); A chốt giữ hướng này vì hết giải mã lặp quan trọng hơn vài MB. Trong `leak:test` (30 bot), tổng heap giữ giảm từ `62,8 -> 63,7 MB` xuống `56,8 -> 58,0 MB` (`+2,07 %`, kho v2 `10,15/24 MB`, v1 `0 MB`, bỏ `0`).
- **Hàng "giữ cũ" (nit của A ở #2135; cột "Hàng sẵn (giữ cũ, quá hạn, ngồi / chỗ, đổi chỗ)"):** người đổi hướng mà hàng mới chưa sẵn sàng thì giữ hàng cũ cho cảnh phát tiếp (bản sửa #2134). TRƯỚC #2137, ở bậc Thấp lúc kết thúc cửa sổ có 10-24 / 50 người đang giữ hàng cũ và 3-9 lần quá `holdMs` (1,5 s); SAU chỗ ngồi: **0 người giữ, 0 lần quá hạn** ở Thấp (cả 4x lẫn 6x), Vừa 0-1, Cao 0, vì số người dùng hình ghép vừa với trang nên hàng mới luôn có chỗ. `waitSince` đặt lại mỗi lần đổi hướng nên người đổi hướng dồn dập có thể giữ hàng cũ lâu hơn 1,5 s (không rò: `unbind` vẫn thả).
- **Heap JS "+25-40 MB" (#2137) — NGUYÊN NHÂN ĐÃ TÌM RA, hầu hết là RÁC TẠM, phần giữ thật nhỏ hơn nhiều:** `usedJSHeapSize` thô gồm cả rác chưa thu gom (răng cưa của GC), nên script đo nay ÉP thu gom (`HeapProfiler.collectGarbage`) rồi đọc lần nữa (cột "sau GC" ở log và `heapGcMb` ở JSON). Đo trước sửa: heap giữ sau GC cao hơn cờ tắt **+8,3 / +12,4 / +21,4 MB** (Thấp / Vừa / Cao), tăng đúng ~2,2 MB mỗi trang, còn rác ~22 MB gần như cố định. Hai nguồn, cả hai sửa ở `row-surface.ts`: (1) Phaser 3.90 `CanvasTexture` dựng sẵn MỘT `ImageData` cả trang (~2,06 MB, cùng bộ nhớ với `data` / `buffer` / `pixels`) cho `getPixel` / `setPixel` mà ta không bao giờ gọi: nay bỏ; (2) `write` cấp `createImageData` MỚI mỗi lần ghi hàng (~73 KB cho hàng 6 khung, ~257 lần mỗi 10 s ≈ 19 MB, khớp rác đo được): nay dùng lại một `ImageData` theo cỡ hàng. Sau sửa heap giữ là **+4,3 / +4,7 / +5,0 MB**, không còn tăng theo số trang (còn lại ~3,4 MB là ảnh lớp L0 đã giải mã). Heap thô vẫn dao động theo thời điểm GC nên KHÔNG dùng so sánh các lần đo; dùng cột "sau GC".
- **JS update p95 tăng ~3-5 ms ở 4x** (cờ tắt 1,2-1,9 ms, cờ bật 5,0-6,0 ms sau #2137; trước đó 4,7-7,7); chi phí ghép trung bình chỉ vài % thời gian nên khung hình vẫn 60 FPS (p95 khung 16,67 ms ở cả sáu ô): phần còn lại nằm ở đuôi (khung tạo trang, khung nhiều hàng), không ở mức trung bình.

**Còn lại sau #2137:** (1) khung tạo trang (~9-13 ms ở 4x, 2-3 ms ở 1x) là việc không chia nhỏ được: nếu cần xoá hẳn khung đó thì tạo sẵn trang đầu lúc dựng cảnh (chưa làm: đổi số trang hiện ở `?perf=1` và tốn 2 MB cho cả phiên chỉ có vài người); (2) p95 ghép bậc Cao dao động quanh trần 4 ms (hạ `budgetMs` Cao xuống 3 nếu A muốn chắc đạt); (3) số chỗ ngồi chọn theo bot chỉ đi / chém (~4,5 hàng mỗi người): khi gói hình thật có thêm trạng thái (`run`, `cast_*`, `hurt`) mỗi người cần nhiều hàng hơn nên phải đo lại và có thể hạ số chỗ; (4) rác còn lại (heap thô cao hơn sau GC vài chục MB tuỳ thời điểm): mỗi lần ghép còn cấp ít đối tượng nhỏ (hoạt ảnh, khung có tên), chưa là vấn đề đo được; (5) nối MỘT kịch bản ép trang đầy (`crowd-walk-low-4x`, thoát mã 0 và không lỗi trang) vào nightly theo quy tắc nối e2e (nit 2 của A ở #2139): làm sau PR này.

**Phép đo bắt được lỗi cũ (đột biến trên Chrome thật, nit của A ở #2135):** hoàn tác bản sửa #2134 (`bind` thả `prev` vô điều kiện) rồi `node client/scripts/measure-mobile-perf.mjs --only crowd-walk-low-4x` THOÁT MÃ 1 với đúng `TypeError: Cannot read properties of null (reading 'glTexture')` ở `batchSprite` (vòng lặp game chết); mã đã sửa thì không có ngoại lệ nào ở cả sáu ô. Kịch bản này là ca "ép trang đầy" (bậc Thấp, 2 trang, 50 bot đổi hướng liên tục) mà `e2e:ngoai-hinh-lop` (vài người) không bắt được.

**Giới hạn của phép đo này:** máy chủ đo (GPU thật RTX 5060, không phải điện thoại; GPU di động và canvas 2D trên điện thoại có thể chậm hơn nhiều, số "ghép CPU" có thể còn lệch nhiều hơn); máy chung nên các số đuôi (MAX, số hàng giữ) dao động giữa các lần đo; 50 bot giả đi theo quy luật cố định (không phải người thật). Cờ `AVATAR_LAYERS_DEFAULT` và `AVATAR8_DEFAULT` hiện đã BẬT mặc định trong game (`?avatar=cu` tắt, `?avatar8=0` về bản 1 bốn hướng).

### 2.1c Mốc đo 20 người mỗi bản đồ TRƯỚC khi mở rộng (mục 131 điểm 6, #3575)

Mốc đo chuẩn trước khi mở rộng diện tích bản đồ gấp 2,2–2,8 lần (Lạc Hà `96×96 → ~160×160` ô, các bản đồ khác `~128×112 → ~192×168` ô), gồm tải máy chủ đồng thời toàn bộ bản đồ thường (20 bot/bản đồ trong một tiến trình Colyseus thật trên cổng dev) và máy giả lập điện thoại bậc Thấp ở Lạc Hà Trấn 20 bot.

<!-- PERF-M131:START -->
**Mốc đo TRƯỚC khi mở rộng bản đồ** (ghi lúc `2026-12-31T01:33:28.449Z`, commit `3906e676b`; lệnh chạy lại duy nhất: `npm run perf:m131 -- --write`, dữ liệu thô: `docs/perf-m131-baseline.json`).

#### 1. Tải máy chủ: 20 bot mỗi bản đồ thường, mọi bản đồ chạy đồng thời (1 tiến trình Colyseus thật)

| Chỉ số máy chủ | Mốc hiện tại (TRƯỚC mở rộng) | Ghi chú |
|---|---|---|
| Quy mô chạy thật | **15 bản đồ × 20 bot = 300 bot** (990 quái) | Cổng dev `2587`, cửa sổ đo 15.3 s |
| Tick tổng tiến trình (gom theo cửa sổ 50 ms) | TB **3.44 ms** / p95 **4.31 ms** / Max **5.45 ms** | 303 cửa sổ; ngân sách `< 10 ms` |
| Tick từng phòng đơn lẻ | TB **0.23 ms** / p95 **0.38 ms** / Max **1.06 ms** | 4500 mẫu `WorldRoom.update` |
| Byte patch mỗi client (TB toàn bộ 300 bot) | **99 byte/tick** (**1.94 KB/s**) | Đo trên byte WebSocket thực nhận |
| RAM tiến trình (RSS) | Cơ sở 163.4 MB → đủ phòng 269.3 MB → cuối đo **291.1 MB** (+127.7 MB, ~8.5 MB/phòng) | V8 `heapUsed`: 92.7 MB |

<details>
<summary>Chi tiết từng bản đồ (15 bản đồ thường)</summary>

| Bản đồ | Cỡ hiện tại (ô) | Số bot | Quái | Patch TB (byte/tick) | RX (KB/s) |
|---|---|---:|---:|---:|---:|
| Lạc Hà Trấn (`lac_ha`) | 96×96 | 20 | 88 | 137 | 2.67 |
| Hắc Phong Cốc (`hac_phong`) | 128×96 | 20 | 62 | 101 | 1.97 |
| Âm Sương Trạch (`am_suong`) | 128×112 | 20 | 66 | 102 | 1.99 |
| Hàn Vân Lĩnh (`han_van`) | 128×128 | 20 | 62 | 98 | 1.91 |
| Lang Hoang (`lang_hoang`) | 128×112 | 20 | 64 | 101 | 1.97 |
| Uy Vân Kinh (`uy_van`) | 128×112 | 20 | 64 | 69 | 1.34 |
| Triều Khư (`trieu_khu`) | 128×112 | 20 | 65 | 94 | 1.84 |
| U Hồn Điện (`u_hon_dien`) | 128×112 | 20 | 64 | 107 | 2.1 |
| Kiếm Trạch (`kiem_trach`) | 128×112 | 20 | 66 | 99 | 1.93 |
| Thiên Môn Hạ (`thien_mon_ha`) | 128×112 | 20 | 65 | 101 | 1.97 |
| Hồ Lâm Hải (`ho_lam_hai`) | 128×112 | 20 | 64 | 99 | 1.93 |
| Ma Xà Hoang (`ma_xa_hoang`) | 128×112 | 20 | 64 | 95 | 1.86 |
| U Hùng Lĩnh (`u_hung_linh`) | 128×112 | 20 | 65 | 96 | 1.87 |
| Liệt Hổ Hoang (`liet_ho_hoang`) | 128×112 | 20 | 65 | 101 | 1.97 |
| Linh Viên Sơn (`linh_vien_son`) | 128×112 | 20 | 66 | 87 | 1.71 |

</details>

#### 2. Máy giả lập điện thoại bậc Thấp ở Lạc Hà Trấn với 20 bot

| Chỉ số client (`lac_ha`, `low`, CPU `4x`, `390×844` DPR 2, tải lạnh) | Mốc hiện tại (TRƯỚC mở rộng) | Ghi chú |
|---|---|---|
| Bộ dựng hình & vào thế giới (TTG) | GPU thật: NVIDIA GeForce RTX 5060 · TTG **1.5 s** | `?map=lac_ha&crowd=20&looks=many&visual=1&weather=1&fog=1&water=1` |
| JS update p95 | **4.6 ms** (ngân sách `<= 9 ms`, FPS 54.3) | 20 bot đi lại / đổi hướng / chém 10 s |
| Draw call (TB / p95) | **6.7 / 7** (trần bậc Thấp `<= 60`) | 545 khung có vẽ |
| Bộ nhớ texture (VRAM ước tính) | **21.27 MB** (611 texture) | `atlas/sprite` 10.04 MB, `ground` 1.78 MB, `decor/scenery` 0.8 MB, `avatar-page` 4.12 MB, `other` 4.53 MB |
| Dung lượng tải lần đầu (tải lạnh, nén gzip) | **2936.2 KB** (**2.87 MB**, 213 yêu cầu) | JS 649.9 KB (15), Ảnh 2013.1 KB (163), JSON 98.2 KB (29), CSS 31.8 KB, Font 115 KB |
| JS Heap (trước / sau ép GC) | 74.2 MB / **45.4 MB** | Kho lớp 10.07/24 MB (169 tờ, bỏ 0) |
<!-- PERF-M131:END -->

### 2.2 Thời gian vào thế giới trên mạng 4G giả lập (`timeToWorld4gMs`)

> Thực nghiệm đo bằng `node client/scripts/measure-4g.mjs` theo thiết kế M7.15 (Issue #516, `THIET_KE_GIAO_DIEN_DO_HOA.md` mục 10.4).
> Đo từ `navigationStart` tới khi `window.__scene.me()` có giá trị (mock `?duel=mock&debug=1`, không cần máy chủ). Mỗi ca lấy trung vị (median p50) của 5 lần đo.

| Cấu hình mạng | Trạng thái Cache | Chi tiết 5 lần đo (ms) | Thực đo p50 | Ngân sách trần (`perf-budget.json`) | Đánh giá |
|---|---|---|---|---|---|
| **Fast 4G** (~9 Mbps, 170 ms) | **Lạnh** (Cold, cache tắt, storage sạch) | 1114, 1091, 1083, 1114, 1096 | **1096 ms** | $\le$ 2500 ms | ✓ ĐẠT (~1.1 s) |
| **Fast 4G** (~9 Mbps, 170 ms) | **Ấm** (Warm, cache bật & SW precached) | 198, 188, 190, 208, 196 | **196 ms** | $\le$ 500 ms | ✓ ĐẠT (< 0.2 s) |
| **Slow 4G** (~1.6 Mbps, 150 ms) | **Lạnh** (Cold, cache tắt, storage sạch) | 3572, 3583, 3572, 3566, 3581 | **3572 ms** | $\le$ 6000 ms | ✓ ĐẠT (~3.6 s) |
| **Slow 4G** (~1.6 Mbps, 150 ms) | **Ấm** (Warm, cache bật & SW precached) | 205, 197, 192, 216, 197 | **197 ms** | $\le$ 500 ms | ✓ ĐẠT (< 0.2 s) |

- **Nhận xét**:
  - Khi tải Lạnh lần đầu (chưa cài đặt Service Worker), trình duyệt tải gói JavaScript (~493 KB gzip), CSS và tài nguyên khởi đầu qua máy chủ tĩnh nén gzip (chuẩn Cloudflare / production): trên mạng Fast 4G hoàn tất trong ~1.1 s, trên mạng Slow 4G mất ~3.6 s (hoàn toàn nằm trong ngân sách trần).
  - Khi tải Ấm (Service Worker đã kích hoạt và precache toàn bộ URL cốt lõi), thời gian vào thế giới giảm xuống chỉ còn ~195–200 ms trên cả Fast 4G lẫn Slow 4G, chứng minh hiệu quả vượt trội của bộ nhớ đệm Cache-First.

## 3. Nhận xét và đánh giá
1. **Khả năng duy trì khung hình (FPS & JS Loop)**:
   - Ở CPU 1x (flagship/desktop): Vòng lặp cập nhật JS chỉ tốn ~0.3 ms, duy trì ổn định 60 FPS tuyệt đối.
   - Ở CPU 4x (Android tầm trung):
     - Kịch bản đám đông 50 người tụ tập: Vòng lặp cập nhật JS chỉ tốn 1.2–1.3 ms, thấp hơn rất nhiều so với ngân sách cho phép (9–13 ms).
     - Kịch bản chiến đấu dồn dập (hạt va chạm, chữ bay, âm thanh): Vòng lặp JS tiêu tốn 0.8–1.4 ms, dưới trần ngân sách cho phép.
   - Ở CPU 6x (thiết bị yếu): Vòng lặp JS tiêu tốn tối đa 1.8 ms tại kịch bản đông người ở bậc Thấp, đáp ứng hoàn toàn chỉ tiêu $\le 9.0$ ms.
2. **Quản lý đối tượng hạt và Draw Calls**:
   - Số hạt sống và emitters luôn tuân thủ nghiêm ngặt theo trần phân bậc của `perf-budget.json` (Thấp 60 hạt / 4 emitter; Vừa 220 hạt / 10 emitter; Cao 520 hạt / 24 emitter).
   - Draw calls giữ ở mức rất thấp, ĐO THẬT (#397, bộ đếm tiêm vào WebGL, mục 7): 2 (bậc Thấp, kịch bản mock) – 4 (Trấn đông 50 bot ở bậc Vừa / Cao) lệnh vẽ / khung có vẽ, so với trần 60 / 100 / 160; không gây nghẽn lệnh vẽ sang WebGL. (Các con số 3 / 8 / 9 trong bản trước là GÁN CỨNG theo tên kịch bản, không phải số đo.)
3. **Bộ nhớ RAM (JS Heap)**:
   - Dung lượng bộ nhớ JS duy trì ổn định trong khoảng ~22–24 MB trên tất cả các kịch bản, an toàn cho các thiết bị di động có dung lượng RAM khiêm tốn.

## 4. Đề xuất cải thiện khi chạy trên thiết bị yếu (tham khảo, chưa tối ưu mù)
*Dành cho tương lai nếu gặp thiết bị cấu hình rất thấp (< 30 FPS trên máy thật):*
1. **Chọn chất lượng Thấp (`localStorage.setItem('tg_quality', 'low')`)**: Tự động giảm trần emitter còn 4, giảm trần hạt còn 60, tắt sương và vignette, giảm độ phân giải canvas renderScale.
2. **Bật giảm chuyển động (`tg_reduced_motion = 1`)**: Nhân hệ số 0.3 vào số lượng hạt sinh ra, rút ngắn thời gian bay của số sát thương.
3. **Bật Tiết kiệm pin (`tg_battery_saver = 1`)**: Giới hạn tốc độ khung hình ở 30 FPS (ngưỡng 31) giúp giảm nhiệt độ và kéo dài thời lượng pin.

## 5. Giới hạn của phép đo (Limitations)
1. **Môi trường đo là Headless Browser**: Thử nghiệm được thực hiện trên Chrome Headless (Linux host) qua giao thức CDP. **Bộ dựng hình do máy quyết định** (`client/scripts/chrome-gpu.mjs`, `detectGpu`): GPU thật nếu máy có (hiện NVIDIA RTX 5060) và KHÔNG ở môi trường CI / không có ComfyUI đang chạy / không đặt `DISABLE_GPU=1` hay `FORCE_SWIFTSHADER=1`; ngược lại SwiftShader (phần mềm). Mỗi lần chạy in dòng `WebGL Renderer: ...` ở đầu, và bảng ngoại hình (mục 2.1b) có cột "Bộ dựng hình" đọc từ trang; số của các lần đo khác nhau có thể không cùng bộ dựng hình.
2. **GPU di động thực tế**: Cơ chế làm chậm CPU 4x/6x của Chrome đo lường chính xác thời gian thực thi mã nguồn JavaScript logic trong vòng lặp game, nhưng **chưa phản ánh toàn diện GPU fillrate của chip đồ họa di động** (Mali / Adreno). Khi bộ dựng hình là SwiftShader, thời gian rasterize GPU được giả lập bằng phần mềm trên CPU host nên chỉ số rAF có thể biến thiên không phản ánh GPU thật; khi là GPU máy chủ (RTX 5060) thì NHANH hơn GPU di động nên cũng không phản ánh điện thoại.
3. **Mục đích**: Bảng số liệu là căn cứ chứng minh kiến trúc JavaScript logic và ngân sách đồ họa hiện tại đạt chuẩn thiết kế, không gây nghẽn main thread CPU.

## 6. Cách chạy lại lệnh đo
```bash
# Đo đầy đủ ma trận và cập nhật tài liệu
npm run build
node client/scripts/measure-mobile-perf.mjs

# Đo nhanh hoặc lọc theo bậc / CPU (chỉ in màn hình, không đè tài liệu)
node client/scripts/measure-mobile-perf.mjs --quick
node client/scripts/measure-mobile-perf.mjs --tier=low --cpu=4
# Đo vài kịch bản theo id (cũng không đè tài liệu)
node client/scripts/measure-mobile-perf.mjs --only am-suong-low-4x,am-suong-mid-4x,am-suong-high-4x
```

## 7. Chạy hằng đêm trên GitHub Actions (#330) và cổng ngân sách
Job `client-perf` trong `.github/workflows/bench.yml` (lịch 04:00 giờ Việt Nam + `workflow_dispatch`, có ô nhập `time_slack`) chạy: `npm run build` -> `npm run perf:mobile` (đủ ma trận 25 kịch bản, ~3 phút 20 giây khi máy tải ~12; 22 kịch bản trước #515 mất ~2 phút 55 giây cùng mức tải) -> `node client/scripts/perf-gate.mjs` -> `npm run leak:test` (~10 s) và đưa `docs/perf-mobile-results.json` + `docs/HIEU_NANG_DI_DONG.md` lên artifact `client-perf-results-<sha>` (90 ngày; KHÔNG tự commit vào `main`). PR chỉ chạy phần tĩnh (`check:budget` trong `ci.yml`) để không cạn phút Actions.

- **Đỏ khi nào:** (1) `perf:mobile` thoát mã 1 nếu có kịch bản không tải được / không có mẫu (không bao giờ xanh giả khi thiếu số đo); (2) `perf-gate.mjs` thoát mã 1 nếu một kịch bản vượt `client/perf-budget.json`: JS update p95 (`runtime.tiers.<bậc>.jsFrameP95Ms` x `time-slack`), số hạt sống (`peakParticles`), số emitter (`emitterBudget`), draw call p95 mỗi khung (`drawCalls`), hay thiếu / sai kiểu số đo (kể cả ngân sách thiếu khoá); (3) `leak:test` thoát mã 1 khi rò texture / GameObject / heap > 10 %. Bảng từng kịch bản nằm trong job summary.
- **`time-slack`** (mặc định 1,5 trong workflow; biến `PERF_TIME_SLACK` hoặc `--time-slack`) chỉ nới ngân sách THỜI GIAN để bù runner CI chậm hơn máy dev; số hạt / emitter / draw call là số đếm tất định nên không nới. Số đo trên máy dev: JS update p95 0,3-2,2 ms so với ngân sách 9-13 ms (dư 4-30 lần), nên 1,5 là bước khởi đầu thận trọng: chỉnh sau vài đêm dựa vào bảng.
- **Số hạt / emitter** do `perf-gate` kiểm là số SỐNG lúc lớp phủ `?perf=1` vẽ lần cuối (~4 lần / giây), KHÔNG phải đỉnh trong cả cửa sổ lấy mẫu; harness đọc bằng `parseOverlayCounts` (`perf-gate.mjs`, có test hợp đồng với `formatPerfLines` và khoá `registerPerfStat` trong `fx.ts`), không đọc được thì `null` và cổng ĐỎ "thiếu số đo" (trước đây regex sai dấu hai chấm làm mọi kịch bản ra 0 hạt, cổng hạt xanh giả; #390 review). Các kịch bản `crowd-*` (không bắn hiệu ứng) kiểm số SỐNG này; kịch bản chiến đấu thì BẮN HIỆU ỨNG THẬT và kiểm ĐỈNH (mục dưới). Nếu mọi kịch bản Vừa / Cao đều 0 hạt + 0 emitter (cả sống lẫn đỉnh), job summary ghi cảnh báo. Cổng còn đối chiếu trần mà lớp phủ báo (hồ sơ chất lượng trong mã) với `perf-budget.json` (`peakParticles`, `emitterBudget`) và đỏ khi ngân sách thiếu khoá / sai kiểu.
- **Hiệu ứng bắn THẬT trong chiến đấu (#400):** chế độ mock (`duel=mock` / `dungeon=mock`) không tự phát hạt / chữ bay đúng lúc lấy mẫu nên trước đây `combat-*` / `dungeon-*` đo 0 hạt, 0 emitter, 2 draw call và cổng không kiểm gì cho chiến đấu. Nay các kịch bản có `fx` (`combat-low-4x`, `combat-high-4x`, `burst-low-4x`, `burst-high-4x` MỚI "Nhiều chiêu liên tục", `dungeon-mid-4x`) tiêm `client/scripts/fx-driver.mjs` (`FX_DRIVER_SOURCE`) ngay sau `__tgPerf.reset()` và dừng lúc lấy snapshot: dùng ĐÚNG API sẵn có `window.__fx.play` / `floatNumber` / `stats` (có khi mở trang với `?debug`, harness luôn bật), KHÔNG sửa mã game, với công thức THẬT (`hit-spark` / `hit-crit` / `hit-heavy` của mình ưu tiên 2 và của người khác ưu tiên 1, `hurt-self`, kiếm khí `sword-qi` x 3 + `sword-tip`, `slash-edge`, `mon-vanish`) kèm chữ bay theo nhịp người chơi (`combat`: đòn mỗi 200 ms, công pháp lớn mỗi 1,5 s; `burst`: mỗi 100 ms / 0,6 s), vị trí quanh tâm khung nhìn, số giả ngẫu nhiên hạt giống cố định (tất định). **Đo ĐỈNH:** hạt / emitter / chữ bay sống chỉ tăng lúc xin ngân sách nên đọc `fx.stats()` NGAY SAU mỗi lần phát cho đúng đỉnh trong cả cửa sổ (lớp phủ chỉ cho số sống lúc vẽ cuối). **Cổng:** đỉnh hạt / emitter <= trần x `OWN_OVERSHOOT` (= 2, `budget.ts`; ưu tiên 2 = của chính mình được vượt trần danh nghĩa tới gấp đôi, docs 7.1: đỉnh vượt trần danh nghĩa nhưng trong trần CỨNG là THIẾT KẾ, vượt trần cứng nghĩa là kiểm soát ngân sách hỏng) và đỉnh chữ bay <= `damageNumbers`; phát được < 10 hiệu ứng, hoặc đỉnh = 0 dù đã phát, hoặc thiếu số đo thì ĐỎ. Số đo thật: bậc Thấp chạm trần cứng emitter (8 / 8, hạt 68-72 / 120, ngân sách bỏ 8-51 hiệu ứng, chữ bay 8 / 8), bậc Vừa / Cao dư nhiều (hạt 76-108, emitter 10-13, chữ bay 9-16); draw call 4 (trước 2: hiệu ứng thêm 2 lệnh vẽ), JS p95 không đổi (~1 ms). Test hợp đồng `fx-driver.test.ts` chạy CHÍNH đoạn tiêm trong `node:vm` với `__fx` giả dùng sổ công thức THẬT (id bịa bị từ chối) và đối chiếu màu với `FX_COLOR`.
- **Draw call (#397, ĐO THẬT):** `client/scripts/draw-counter.mjs` (`DRAW_COUNTER_SOURCE`) được tiêm bằng `Page.addScriptToEvaluateOnNewDocument` (chạy TRƯỚC mã của trang, KHÔNG sửa mã game): bọc `drawElements` / `drawArrays` / `drawElementsInstanced` / `drawArraysInstanced` trên `WebGLRenderingContext.prototype` và `WebGL2RenderingContext.prototype`, gom theo khung bằng `requestAnimationFrame` (đăng ký trước Phaser nên mỗi ô = lệnh vẽ của đúng một lần render). Cửa sổ lấy mẫu = cửa sổ của `__tgPerf` (`reset()` cùng lúc). Kết quả `drawCallsAvg` / `drawCallsP95` / `drawCallFrames` (chỉ tính khung CÓ vẽ; khung Phaser không vẽ, vd tiết kiệm pin, bị bỏ). `perf-gate` chặn `drawCallsP95 <= runtime.tiers.<bậc>.drawCalls` (60 / 100 / 160) và đòi `drawCallFrames >= 10`; không đếm được (null) thì ĐỎ "thiếu số đo". Đối chiếu độc lập tại instance `gl` theo sự kiện `postrender` của Phaser (cách của `check-lod.mjs`) ra CÙNG số (4 / 4 / 2 / 2). Phaser 3.90 trên WebGL1 vẽ bằng `drawArrays`. Test hợp đồng `draw-counter.test.ts` chạy CHÍNH đoạn tiêm trong `node:vm` với WebGL giả (bọc thiếu `drawArrays` -> 0 khung -> null -> cổng đỏ). Lưu ý: các kịch bản mock chỉ có 2-4 lệnh vẽ (Phaser gộp lô rất mạnh, chưa có chữ bay / hạt phát đúng lúc lấy mẫu), nên trần 60 / 100 / 160 còn dư rất nhiều: cổng chỉ bắt hồi quy lớn (vd mỗi thực thể một texture riêng làm vỡ gộp lô), chưa phản ánh tải chiến đấu thật.
- **Cây nguyên khối của lớp hình Tiled (mục 73, nit của A ở #1475):** các kịch bản trên chạy `?debug=1` nên lớp hình Tiled TẮT mặc định và không đo sprite cây (mỗi ô thân cây là một sprite, tối đa 2167 ở Hàn Vân). Hai kịch bản `han-van-cay-low-4x` / `han-van-cay-high-4x` thêm `&visual=1` và đặt camera lên cụm cây DÀY NHẤT của bản đồ (cửa sổ 40 x 22 ô, như `client/scripts/snap-ban-do-cay.mjs`) để khung hình có hàng trăm cây thật. Chạy riêng (không ghi đè bảng ma trận): `node client/scripts/measure-mobile-perf.mjs --only han-van-cay-low-4x,han-van-cay-high-4x`. Số đo tay lúc làm #1475 (khung 1280 x 720, `?perf=1`, 2167 sprite): có GPU 60 fps; vẽ phần mềm 60 -> ~55 fps (18,2 ms, p95 20 ms). Số đo hai kịch bản này (25/11/2026, máy có RTX 5060, 390 x 844 DPR 2, CPU 4x; camera ở cụm 229 cây trong số 2167): bậc Thấp 60 fps, JS p95 0,9 ms (ngân sách 9), 1 draw call; bậc Cao 60 fps, JS p95 1 ms (ngân sách 13), 3 draw call: ĐẠT; cây là ảnh cùng một texture nên gộp lô.
- **Bản đồ ngoài với sương + thời tiết + nước BẬT (#408 bước 4):** mọi kịch bản trên chạy `?debug=1`, nên sương / thời tiết / nước mặc định TẮT (`ambientEnabledByUrl`) và camera đứng ở góc trên-trái bản đồ Lạc Hà (chế độ mock không chạy `reconcile`, `predX` / `predY` = 0): chưa kịch bản nào đo chi phí của ba hiệu ứng môi trường, cũng không nhìn thấy trấn. Nay có `?map=<id>` cho chế độ mock (`client/src/mock-map.ts`, chỉ DEV / `?debug`): mock khởi đầu ở bản đồ đó, người chơi đứng giữa trấn, phòng mock đồng bộ vị trí cho cảnh (không có `?map=` thì hành vi cũ giữ nguyên). Kịch bản `am-suong-{low,mid,high}-4x` (Âm Sương Trạch) + `hac-phong-high-4x` + `lac-ha-high-4x` (mốc so sánh) dùng `?map=<id>&crowd=20&debug=1&perf=1&weather=1&fog=1&water=1`. **Số đo** (CPU 4x, 20 đạo hữu quanh người chơi, JS p95 / draw call p95 / hạt sống / emitter sống): Âm Sương Thấp 0,7 ms / 3 / 0 / 0, Vừa 1,1 ms / 5 / 18 / 6, Cao 1,4 ms / 5 / 63 / 12; mốc ở bậc Cao: Hắc Phong 1,3 ms / 5 / 66 / 13, Lạc Hà 1,6 ms / 6 / 48 / 10 (ngân sách bậc Cao 13 ms / 160 / 520 / 24): Âm Sương không nặng hơn hai bản đồ kia ở cùng bậc. FPS (SwiftShader, không chặn) 60 / 49,4 / 40,1 so với kịch bản `crowd-*` không có môi trường 60 / 48,9 / 40,0: chi phí vẽ do SwiftShader, không do sương / nước. `perf-gate` chặn như mọi kịch bản; test `perf-gate.test.ts` đỏ nếu thêm bản đồ ngoài vào `shared/` mà harness không có kịch bản đo.
- **Hàn Vân Lĩnh đo ở cả ba bậc (M7.8 #509):** kịch bản `han-van-{low,mid,high}-4x` (trước chỉ bậc Cao làm mốc; cùng khuôn Âm Sương, `?map=han_van&crowd=20&debug=1&perf=1&weather=1&fog=1&water=1`). **Số đo** (CPU 4x, 20 đạo hữu quanh người chơi; JS p95 / draw call p95 / hạt sống / emitter sống, lần chạy ghi ở bảng trên): Thấp 0,8 ms / 3 / 0 / 0 (trần 9 ms / 60 / 60 / 4), Vừa 1,2 ms / 5 / 27 / 6 (trần 11 / 100 / 220 / 10), Cao 1,1 ms / 5 / 69 / 14 (trần 13 / 160 / 520 / 24): cả ba ĐẠT với dư lớn, và Hàn Vân không nặng hơn Âm Sương cùng lần đo (Thấp 0,9 ms / 3 / 0 / 0, Vừa 1,1 ms / 5 / 15 / 5, Cao 1,1 ms / 5 / 54 / 12; hạt tuyết nhiều hơn hạt Âm Sương ở bậc Vừa / Cao nhưng còn dưới 15 % trần). Lần chạy này máy rảnh nên FPS SwiftShader 60 ở MỌI hàng (bảng cũ ghi 38-49 FPS ở bậc Vừa / Cao vì máy đang bận): FPS không chặn và không dùng làm ngân sách; số đáng tin là JS p95 / draw call / hạt / emitter. Cả bảng được ghi lại từ lần chạy đầy đủ `npm run perf:mobile`, nên số ở các hàng khác nhích theo nhiễu; không hàng nào VƯỢT.
- **`leak:test` đi qua ba bản đồ ngoài (#408 bước 4):** mỗi chu kỳ dựng lại hình ảnh của bản đồ kế tiếp trong `LEAK_MAP_IDS` (Lạc Hà, Hắc Phong, Âm Sương; lớp ô, trang trí, nước, sương, thời tiết, ánh sáng) với sương + thời tiết + nước bật (trước đây chỉ Lạc Hà, môi trường tắt); hai lần đọc chỉ số (đầu / cuối) đều đọc khi đang ở bản đồ gốc. Số đo: Textures 93 -> 93, GameObjects 39 -> 39, heap +1,8 % (ngân sách 10 %). Đột biến "mỗi lần dựng Âm Sương sót một đối tượng" -> `Rò rỉ GameObjects cơ sở: tăng từ 33 lên 39 (+6)`, thoát mã 1 (kiểm Lạc Hà một mình không thấy).
- **Ảnh 5 khung nhìn** (`npm run capture:viewports -- --maps` hoặc `node client/scripts/capture-viewports.mjs --maps`): Hắc Phong Cốc (mốc) và Âm Sương Trạch ở 1280x720, 768x1024, 844x390, 390x844, 360x640 vào `docs/screenshots/m6-ban-do/` (10 ảnh WebP, 1,2 MB; bộ ảnh mốc M5 không bị đụng tới).
- **Đánh trùm (M6 #409, nit của A ở #450):** `combat-*` / `burst-*` dùng `fx-driver` công thức quái thường nên KHÔNG bắn `boss-hit` / `boss-vanish`; chi phí hai công thức trùm trước đó chỉ được giữ bằng test `FxBudget` + trần mỗi công thức (<= 20 hạt, <= 1 s). Nay kế hoạch `boss` của `fx-driver` (nhịp `burst`, cờ `boss: true`: đòn thường của mình / người khác -> `boss-hit`, đòn nặng / chí mạng vẫn `hit-heavy` / `hit-crit`, trùm gục -> `boss-vanish` ưu tiên 2 mỗi 1,2 s: ca xấu nhất, thực tế chỉ một lần mỗi trận) có kịch bản `boss-low-4x` / `boss-high-4x`. **Số đo** (CPU 4x; đỉnh hạt / trần cứng, đỉnh emitter / trần cứng): bậc Thấp 98-106 / 120 (hai lần chạy; 82-88 % trần cứng), 8 / 8; bậc Cao 148 / 1040, 14 / 48; JS p95 1,0 / 1,4 ms, draw call p95 4; so với `burst` cùng lần chạy (78 / 120 và 124 / 1040). Bậc Thấp sát trần cứng hơn `burst` (trùm gục 20 hạt ưu tiên 2 chồng lên đòn dồn dập) nhưng KHÔNG vượt. **Cổng không bắt "công thức trùm nặng hơn":** thử `boss-vanish` 90 hạt thì đỉnh chỉ 90 / 120 (`FxBudget` bỏ bớt nên `fxDropped` tăng, đỉnh không vượt trần cứng) và `perf-gate` vẫn xanh; kịch bản này đo đỉnh THẬT (đỏ nếu `FxBudget` hỏng làm đỉnh vượt trần cứng, hoặc bộ bắn phát quá ít) chứ không thay test trần mỗi công thức (<= 20 hạt) trong `combat-fx.test.ts`.
- **18 chiêu liên tục (M7, #515, đề xuất của B sau #722):** `burst-*` / `boss-*` chỉ bắn Kiếm khí, đòn, gục (`fx-driver`), KHÔNG bắn hiệu ứng DÙNG CHIÊU của 18 chiêu M7 nên `perf-gate` chưa kiểm chúng. Hai kế hoạch mới `burst-cast` / `boss-cast` (`FX_PLANS` có `castMs: 300`) cứ 300 ms phát một lần dùng chiêu, xoay vòng cả 18 chiêu (`FX_CAST_SKILLS`, test đòi trùng đúng `SKILLS` của `shared/`: thêm chiêu mà quên là đỏ), hai trong ba lần là chiêu của MÌNH (ưu tiên 2: ca nặng), một lần của đồng đội; chiêu đi bằng ĐÚNG đường thật `window.__scene.room.emit("fx", {kind: "cast"})` -> `WorldScene.onFx` -> `planCastFx` -> `playFxPoints` -> `FxSystem.play` (có bộ chặn ngân sách emitter của bậc), chuỗi tất định (hạt giống cố định). Ba kịch bản: `burst-cast-low-4x`, `boss-cast-low-4x` (ca xấu nhất bậc Thấp: đỉnh ~94-101 / 120 hạt, 8 / 8 emitter) và `boss-cast-high-4x` (~293-315 / 1040 hạt, 29-31 / 48 emitter). Trần gate KHÔNG nới (cùng `perf-budget.json`: Thấp 120 hạt / 8 emitter, Cao 1040 / 48). Gate đòi thêm BẰNG CHỨNG cast chạy tới hạt (tin cast đã gửi >= 10, game gọi `FxSystem.play` cho `cast-*` >= 10 lần, được ngân sách nhận >= 3; bậc Thấp thật nhận 6-9 trong 17 lần gọi vì trần 8 emitter): đường onFx hỏng thì ĐỎ chứ không xanh giả nhờ đỉnh của Kiếm khí. Giới hạn: `FxBudget` nhận hiệu ứng theo chi phí KHAI BÁO của công thức (`recipeCost`), nên tăng `count` của công thức cast chỉ làm ngân sách bỏ nhiều hơn (đỉnh Thấp không đổi, đỉnh Cao tăng trong trần) chứ KHÔNG làm gate đỏ; gate bắt được việc vượt / bỏ qua bộ chặn ngân sách (bỏ chặn emitter -> đỏ ở cả hai hàng bậc Thấp: 14 và 12 > 8).
- **Không chặn trên FPS** (bộ dựng hình của máy đo, phần mềm hoặc GPU máy chủ, không phản ánh GPU điện thoại, mục 5).
- Chạy tay: `npm run build && npm run perf:mobile && node client/scripts/perf-gate.mjs` (thêm `--time-slack 1.5` nếu máy chậm).

## 8. Canvas2D (trình duyệt không có WebGL) và `setTint` (#2149, từ #2130)

**Hiện tượng (Dev C tái hiện từng kênh RGB ở #2130, Chrome 159):** khi trình duyệt KHÔNG có WebGL (tắt tăng tốc phần cứng, WebView / máy rất cũ, Chrome từ bản 159 tắt SwiftShader tự động), `Phaser.AUTO` (`main.ts`) rơi IM LẶNG sang Canvas2D. Đọc mã Phaser 3.90: các bộ vẽ Canvas của `Image`, `Sprite`, `BitmapText`, hạt (`ParticleEmitter`) và `CanvasRenderer` KHÔNG có dòng `tint` nào, nên mọi `setTint` bị bỏ qua. Ba lớp phủ nền TRẮNG nhuộm bằng `setTint` vẽ ra màu TRẮNG TINH: ở bản đồ tối / sương dày bậc Vừa trở lên cả màn hình bị cộng sáng.

**Đo (E2E thật `npm run e2e:canvas2d -w server`, Chrome 159 `--disable-gpu --disable-3d-apis`, 390x844, bậc Cao, sương + thời tiết + nước BẬT):**

| Bản đồ | Bản CÓ lỗi: chói TB / bốn góc | Bản sửa: chói TB / bốn góc | Lớp phủ dựng (lỗi -> sửa) |
|---|---|---|---|
| `hac_phong` | 189,4 / 212,2 | 147,8 / 140,3 | ánh sáng + vignette + 8 mảng sương -> không |
| `am_suong` | 196,3 / 214,2 | 157,5 / 150,2 | như trên |

(Thang 0-255. Ngưỡng của E2E ở giữa hai cụm: bốn góc <= 180, trung bình <= 176. Tỉ lệ điểm gần trắng quá nhỏ ở cả hai bản, 0,02-0,13 %, nên không dùng làm ngưỡng.)

**Cách chữa (`gfx/renderer-kind.ts`, nối ở `WorldScene.detectRenderer` + `applyLight` / `applyFog`):** cảnh đọc `game.renderer.type` NGAY đầu `create()`; Canvas2D thì `overlayFlags` tắt ba lớp phủ (ánh sáng chung, vignette, sương), báo MỘT lần ra console và hiện dòng `renderer` ở lớp phủ `?perf=1`. Chọn cách (a) "không dựng" thay vì (b) "texture nhuộm sẵn" vì: ba ảnh phủ TOÀN MÀN HÌNH trộn alpha mỗi khung là việc đắt trên Canvas2D (CPU vẽ từng điểm ảnh) mà máy rơi vào ca này vốn yếu; texture nhuộm sẵn cần một `CanvasTexture` mỗi bản đồ x lớp x bậc (đổi khi sang bản đồ khác) chỉ để giữ phần không khí; và mất không khí đã là mức bậc Thấp (`quality.ts`: ambient / vignette / sương đều tắt). Giá phải trả: bản đồ tối nhìn sáng hơn ý đồ trên Canvas2D.

**Các `setTint` còn lại (đã kiểm từng chỗ; Canvas2D bỏ qua tất cả):**

| Chỗ | Việc | Mất gì trên Canvas2D | Quyết định |
|---|---|---|---|
| `WorldScene` `lightAmbient` / `lightVignette` / `fogImages` | ba lớp phủ nền | TRẮNG XOÁ cả màn hình | **TẮT** (`overlayFlags`) |
| `WorldScene` chấm NPC (`dot` + `setTint(npc.color)`) | dự phòng khi chưa nạp thân riêng của NPC | chấm trắng (còn tên + danh xưng) | để: chỉ trong lúc thiếu hình |
| `WorldScene` áo (`e.sprite.setTint(robeDef.color)`) | màu áo của dáng chibi cũ | mất màu áo (còn tên) | để: trang trí; thân Xianxia / ngoại hình theo lớp tự có màu |
| `WorldScene` icon vật rơi dùng `dot` + `setTint` | vật chưa có icon riêng | chấm trắng; vòng độ hiếm (`circle` tô màu, không phải tint) vẫn đúng | để |
| `WorldScene.resetMonTint` (`art.tint`, **8 loài mượn hình**: Hồ tộc, sói) | tách loài mượn hình khỏi loài gốc | **loài mượn hình giống hệt loài gốc** (còn tên + thanh máu) | để, GHI RỦI RO: nếu số người dùng Canvas2D đáng kể thì làm bản sao nhuộm sẵn theo (khung, màu) |
| `WorldScene.bossPose` (`bossGlowTint`) | ánh đỏ cam khi trùm vận chiêu | mất ánh đỏ; tư thế gồng (`scale` / `dy`) và vòng cảnh báo mặt đất (vẽ bằng `Graphics`, không dùng tint) VẪN có | để |
| `WorldScene` tia kiếm (`swordbeam` + `setTint`) | màu tia kiếm | tia trắng | để: trang trí |
| `gfx/fx/fx.ts` chữ bay (`BitmapText.setTint`) và hạt (`setParticleTint`) | màu số sát thương / hạt hiệu ứng | số và hạt màu trắng (vẫn đọc được, mất phân biệt màu theo loại) | để; chưa đo hiển thị thật |

**Chưa làm / ghi cho sau:** (1) ca E2E chưa nối `e2e:all` (không đo thời gian nên nối được; chờ A); (2) nếu có số liệu người chơi Canvas2D (hiện chưa có), cân nhắc bản sao nhuộm sẵn cho 8 loài mượn hình và chữ bay; (3) cảnh báo cho người chơi ("trình duyệt không có WebGL, chơi sẽ chậm / kém đẹp") chưa có: hiện chỉ một dòng `console.warn`.
