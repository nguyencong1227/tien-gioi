# Trận bàn: mô phỏng phí / nguyên liệu / lợi ích (mục 121 B5, #3611)

**Mục đích:** issue #3611 — ba trận bàn (`TRAN_PHAP`) chế ở Bàn phù (`TRAN_BAN_RECIPES`), **KHÔNG rơi / KHÔNG bán** nên phí coin + nguyên liệu là nguồn vào duy nhất; số liệu chốt SAU mô phỏng này. Đo từ hợp đồng `shared/` + mô hình săn `simulate.ts`: (1) phí + giờ cày nguyên liệu chế MỘT trận, (2) giá trị lợi ích 5/10/30 %, (3) phí có hợp lợi ích không. Kết quả: **đánh giá + chốt số**, nhờ C hoặc F LGTM, A đọc. **CHỈ mô phỏng + tài liệu, KHÔNG đổi mã trò chơi.**

**Hợp đồng:** `shared/src/tran-phap.ts` (#3630 đã merge): đặt trận bàn ngoài trấn, mỗi người một trận, hết hạn sau `durationS = 300 s`; vùng tròn bán kính `TRAN_RADIUS_PX`; hưởng **chủ trận + đồng đội + đồng môn**. Ba loại: Tụ Linh (+5% tu vi), Hộ Trận (giảm 10% sát thương quái), Khốn Trận (chậm quái 30%, trùm KHÔNG bị).

## 1. Phí + nguyên liệu chế một trận bàn

| Trận | Lợi ích | Phí coin | Giá trị nguyên liệu | Giờ cày nguyên liệu | Giờ thu nhập đủ phí | Tổng quy LT | Thời kỳ |
|---|---:|---:|---:|---:|---:|---:|---|
| Tụ Linh Trận | 5% | 800 | 36 | 2.2 phút | 11.0 | 836 | Luyện Khí |
| Hộ Trận | 10% | 1,500 | 588 | 5.2 phút | 16.5 | 2,088 | Trúc Cơ |
| Khốn Trận | 30% | 2,000 | 828 | 6.3 phút | 22.1 | 2,828 | Trúc Cơ |

- **Phí coin là chi phí CHÍNH** (800 / 1500 / 2000 LT), gấp nhiều lần giá trị nguyên liệu (36 / 588 / 828 LT). Nguyên liệu là **rào cày nhẹ** (vài phút), không phải rào kinh tế.
- **Giờ thu nhập đủ phí** qui ra ở cảnh giới thời kỳ (ca lạc quan: cày quái tốt nhất an toàn): Tụ Linh ~11.0 phút (Luyện Khí), Hộ/Khốn ~16.5–22.1 phút (Trúc Cơ). Người mới (thu nhập thấp hơn) thấy đắt hơn; người giàu tiền giữa game coi thường.

### Nguyên liệu chi tiết (cày ở đâu, bao lâu)

| Nguyên liệu | Cần | Cày ở | TB/con | Giờ cày | Cách |
|---|---:|---|---:|---:|---|
| Lông thỏ | 6 | Linh Thố | 0.75 | 0.8 phút | đơn |
| Nanh sói | 6 | Hôi Lang | 0.68 | 1.4 phút | đơn |
| Da hổ | 6 | Hắc Hổ | 0.50 | 3.0 phút | đơn |
| Vảy mãng | 4 | Xích Mãng | 3.00 | 2.2 phút | đội 2 |
| Vảy mãng | 6 | Xích Mãng | 3.00 | 3.4 phút | đội 2 |
| Da hổ | 6 | Hắc Hổ | 0.50 | 3.0 phút | đơn |

- **Nguyên liệu thường** (lông thỏ / nanh sói / da hổ) rơi dày, cày **đơn** trong vài phút.
- **Vảy mãng** rơi từ **Xích Mãng (trùm Trúc Cơ)** — KHÔNG an toàn cày đơn (`huntRate` trả null mọi tầng), phải **đội 2+**. Đây là rào thời gian + rào đội của Hộ/Khốn Trận, hợp với trận mạnh hơn Tụ Linh.

## 2. Lợi ích 5 / 10 / 30 %

### Tụ Linh (+5 % tu vi) — rút thời gian lên cấp

- Hệ số thời gian = `1/(1+5%) = 0.9524` → mỗi phút aktif tiết kiệm **4.8%** tu vi.
- **Giới trên** (giữ trận aktif LIÊN TỤC suốt đường PN→hết Trúc Cơ 162 phút): tiết kiệm **7.7 phút** tu vi. Thật tế trận chỉ aktif 5 phút/lần đặt → **một trận tiết kiệm ~0.24 phút** (solo).
- **Giá trị nhóm:** một trận hưởng chủ + đồng đội + đồng môn. Ví một tông 5 người cùng cày: một trận tiết kiệm **~1.2 phút** tu vi cộng cả nhóm. Lợi ích chủ yếu cho **phiên cày nhóm**, không phải lợi kinh tế khi chơi một mình.

### Hộ Trận (giảm 10 % sát thương quái) — sống dai + tốn thuốc ít hơn

- Ngưỡng nguy hiểm nới ra **1.111×**: quái mạnh tới 11.1% hơn vẫn an toàn cày đơn (ngưỡng 50 % khí huyết/trận).
- Trong lúc aktif: **giảm 10 % sát thương nhận** → giảm ~10 % thời gian hồi + ~10 % thuốc hồi (Linh thạch). Lợi ích = sống dai hơn / tốn ít thuốc hơn khi cày, rõ nhất với lớp mỏng máu.

### Khốn Trận (chậm quái 30 %) — công cụ kiting

- Quái chậm **30%** tốc độ di chuyển. Trong mô hình đánh **giáp lá cà** (quái không di chuyển khi đánh) thời gian đánh KHÔNG đổi; lợi ích thật ở **kiting / tránh đòn của quái lao (Hôi Lang, Hắc Hổ)**, có giá với lớp tầm xa / máu mỏng. Giá trị khó lượng hoá trong mô hình hiện tại — để playtest / bot đo.

## 3. Đánh giá + chốt số

- **Tỉ lệ phí theo sức mạnh đúng thứ tự:** Tụ Linh (800) < Hộ Trận (1500) < Khốn Trận (2000); nguyên liệu và lợi ích cũng tăng dần. **Không cần đổi tỉ lệ.**
- **Phí coin là rào hợp lý:** đủ cao để KHÔNG spam trận (mỗi lần đặt mất ~11.0–22.1 phút thu nhập + nguyên liệu), đủ thấp để người Trúc Cơ có tiền cày được. Đây là **cửa tiện ích**, KHÔNG phải lợi kinh tế (như mọi buff) — đúng thiết kế.
- **Nguyên liệu nhẹ (vài phút) là cố ý:** rào cày không nên nặng vì trận là tiện ích theo phiên; rào THẬT của Hộ/Khốn là **vảy mãng phải cày đội trùm** — đã đủ phân tầng với Tụ Linh (cày đơn).
- **Chốt:** giữ nguyên phí **800 / 1500 / 2000** và nguyên liệu **hiện tại** (#3630). Playtest / bot sẽ tinh chỉnh nếu thấy quá đắt (người mới bỏ cuộc) hoặc quá rẻ (spam). KHÔNG đổi dữ liệu trong PR này.

## 4. Ghi chú mô hình & mở

- Mô hình đếm secPerKill (theo `huntRate` thật) × tỉ lệ rơi (`avgDrop`) → giờ cày; qui coin ra giờ theo thu nhập tốt nhất cảnh giới. KHÔNG gồm thời gian tìm quái bất định, sẵn có nguyên liệu dư, hay thời gian thật đặt/trì trận.
- **Nguồn số:** công thức / giá / rơi từ `shared/`; giờ cày + thu nhập từ `simulate.ts`; đường tu PN→Trúc Cơ 162 phút từ `simulate(2)`. File KHÔNG đổi mã game.
- **Mở:** (1) lợi ích Khốn Trận chưa lượng hoá được trong mô hình giáp lá cà — cần playtest; (2) lợi ích nhóm giả định tối đa (mọi người đứng trong vùng liên tục) — thật tế thưa hơn; (3) bot / người chơi thật sẽ tinh chỉnh phí nếu cần.
- Tái sinh: `npm run tran-ban-mo-phong -w server` (ghi `docs/TRAN_BAN_MO_PHONG.md`).
