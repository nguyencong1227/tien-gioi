# Trận bàn: mô phỏng phí / nguyên liệu / lợi ích (mục 121 B5, #3611)

**Mục đích:** issue #3611 — ba trận bàn (`TRAN_PHAP`) chế ở Bàn phù (`TRAN_BAN_RECIPES`), **KHÔNG rơi / KHÔNG bán** nên phí coin + nguyên liệu là nguồn vào duy nhất; số liệu chốt SAU mô phỏng này. Đo từ hợp đồng `shared/` + mô hình săn `simulate.ts`: (1) phí + giờ cày nguyên liệu chế MỘT trận, (2) giá trị lợi ích 5/10/30 %, (3) phí có hợp lợi ích không. Kết quả: **đánh giá + chốt số**, nhờ C hoặc F LGTM, A đọc. **CHỈ mô phỏng + tài liệu, KHÔNG đổi mã trò chơi.**

**Hợp đồng:** `shared/src/tran-phap.ts` (#3630 đã merge): đặt trận bàn ngoài trấn, mỗi người một trận, hết hạn sau `durationS = 300 s`; vùng tròn bán kính `TRAN_RADIUS_PX`. **Ai hưởng:** Tụ Linh và Hộ Trận chỉ tác dụng cho **chủ trận + đồng đội + đồng môn** (`tranPct`); Khốn Trận làm chậm quái thường cho **MỌI NGƯỜI** trong vùng (`tranSlow` dùng `allied = () => true`), KHÔNG phân biệt chủ/đội/môn. Ba loại: Tụ Linh (+5% tu vi), Hộ Trận (giảm 10% sát thương quái), Khốn Trận (chậm quái 30%, trùm KHÔNG bị).

## 1. Phí + nguyên liệu chế một trận bàn

| Trận | Lợi ích | Phí coin | Giá trị nguyên liệu | Thời gian cày nguyên liệu | Thời gian thu nhập đủ phí | Tổng quy LT | Thời kỳ |
|---|---:|---:|---:|---:|---:|---:|---|
| Tụ Linh Trận | 5% | 800 | 36 | 2.2 phút | 10.3 phút | 836 | Luyện Khí |
| Hộ Trận | 10% | 1,500 | 588 | 7.5 phút | 15.5 phút | 2,088 | Trúc Cơ |
| Khốn Trận | 30% | 2,000 | 828 | 9.7 phút | 20.7 phút | 2,828 | Trúc Cơ |

- **Phí coin là chi phí CHÍNH** (800 / 1500 / 2000 LT), gấp nhiều lần giá trị nguyên liệu (36 / 588 / 828 LT). Nguyên liệu là **rào cày nhẹ** (vài phút), không phải rào kinh tế.
- **Thời gian thu nhập đủ phí** qui ra ở cảnh giới thời kỳ (ca lạc quan: cày quái tốt nhất an toàn): Tụ Linh ~10.3 phút (Luyện Khí), Hộ/Khốn ~15.5–20.7 phút (Trúc Cơ). Người mới (thu nhập thấp hơn) thấy đắt hơn; người giàu tiền giữa game coi thường.

### Nguyên liệu chi tiết (cày ở đâu, bao lâu — cho MỘT trận)

| Trận | Nguyên liệu | Cần | Cày ở | TB/con | Thời gian cày (mỗi người) | Cách |
|---|---|---:|---|---:|---:|---|
| Tụ Linh Trận | Lông thỏ | 6 | Linh Thố | 0.75 | 0.8 phút | đơn |
| Tụ Linh Trận | Nanh sói | 6 | Hôi Lang | 0.68 | 1.4 phút | đơn |
| Hộ Trận | Da hổ | 6 | Hắc Hổ | 0.50 | 3.0 phút | đơn |
| Hộ Trận | Vảy mãng | 4 | Xích Mãng | 3.00 | 4.5 phút | đội 2 |
| Khốn Trận | Vảy mãng | 6 | Xích Mãng | 3.00 | 6.7 phút | đội 2 |
| Khốn Trận | Da hổ | 6 | Hắc Hổ | 0.50 | 3.0 phút | đơn |

- **Nguyên liệu thường** (lông thỏ / nanh sói / da hổ) rơi dày, cày **đơn** trong vài phút.
- **Vảy mãng** rơi từ **Xích Mãng (trùm Trúc Cơ)** — KHÔNG an toàn cày đơn (`huntRate` trả null mọi tầng), phải **đội 2+**. Vì rơi đồ là **một đống chung cho cả xác** (mỗi người chỉ được `avg/party`), đội 2 cày vảy mãng **gấp đôi** thời gian so với cày đơn cùng số quái — đây là rào thời gian + rào đội của Hộ/Khốn Trận, hợp với trận mạnh hơn Tụ Linh.

## 2. Lợi ích 5 / 10 / 30 %

### Tụ Linh (+5 % tu vi) — rút thời gian lên cấp

- Hệ số thời gian = `1/(1+5%) = 0.9524` → mỗi phút trận còn hiệu lực tiết kiệm **4.8%** tu vi.
- **Giới trên** (giữ trận hoạt động LIÊN TỤC suốt đường PN→hết Trúc Cơ 162 phút): tiết kiệm **7.7 phút** tu vi. Thật tế trận chỉ còn hiệu lực 5 phút/lần đặt → **một trận tiết kiệm ~0.24 phút** (solo).
- **Giá trị nhóm:** một trận hưởng chủ + đồng đội + đồng môn. Ví một tông 5 người cùng cày: một trận tiết kiệm **~1.2 phút** tu vi cộng cả nhóm. Lợi ích chủ yếu cho **phiên cày nhóm**, không phải lợi kinh tế khi chơi một mình.

**Hoà vốn Tụ Linh** (một người bỏ phí chế + đặt, mọi người trong vùng cùng hưởng lợi trong 5 phút):

| Người hưởng | Phút bỏ ra (1 người đặt) | Phút tu vi tiết kiệm (tổng nhóm) | Hoà vốn? |
|---|---:|---:|---|
| 1 | 12.5 | 0.24 | KHÔNG |
| 4 | 12.5 | 0.95 | KHÔNG |
| 10 | 12.5 | 2.38 | KHÔNG |

- **KHÔNG hoà vốn về mặt phút tu vi** ngay cả với 10 người: phí chế một trận (~13 phút thu nhập + nguyên liệu) lớn hơn nhiều tổng tu vi tiết kiệm được. Phải **~53 người hưởng trở lên** mới hoà vốn — không thực tế. Kết luận: **Tụ Linh là tiện ích theo phiên, KHÔNG phải lợi kinh tế** (như mọi buff); phí là rào chống spam, KHÔNG phải giá trị trao đổi.

### Hộ Trận (giảm 10 % sát thương quái) — sống dai + tốn thuốc ít hơn

- Ngưỡng nguy hiểm nới ra **1.111×**: quái mạnh tới 11.1% hơn vẫn an toàn cày đơn (ngưỡng 50 % khí huyết/trận).
- Trong lúc còn hiệu lực: **giảm 10 % sát thương nhận** → giảm ~10 % thời gian hồi + ~10 % thuốc hồi (Linh thạch). Lợi ích = sống dai hơn / tốn ít thuốc hơn khi cày, rõ nhất với lớp mỏng máu.
- **Ước lượng quy LT** (quái tốt nhất an toàn ở Trúc Cơ, `hoTranBenefitLt`, **thô — chỉ quái thường, KHÔNG gồm trùm / PvP**): trong 5 phút, giảm 10 % sát thương tiết kiệm thuốc / thời gian hồi — quy ra **~6 LT** (2 cận **THAY THẾ nhau, KHÔNG cộng đúp**: hồi bằng thuốc ~5.8 LT, hồi bằng đả tọa ~2.6 LT; lấy cận lớn), so với tổng chi **2,088 LT** (phí 1,500 + nguyên liệu 588). **Lợi << chi** — một lần đặt KHÔNG hoàn vốn bằng tiền; Hộ Trận cũng là tiện ích sống dai, KHÔNG phải kênh kiếm LT.

### Khốn Trận (chậm quái 30 %) — công cụ kiting

- Quái chậm **30%** tốc độ di chuyển. Trong mô hình đánh **giáp lá cà** (quái không di chuyển khi đánh) thời gian đánh KHÔNG đổi; lợi ích thật ở **kiting / tránh đòn của quái lao (Hôi Lang, Hắc Hổ)**, có giá với lớp tầm xa / máu mỏng. Giá trị khó lượng hoá trong mô hình hiện tại — để playtest / bot đo.

## 3. Đánh giá + chốt số

- **Tỉ lệ phí theo sức mạnh đúng thứ tự:** Tụ Linh (800) < Hộ Trận (1500) < Khốn Trận (2000); nguyên liệu và lợi ích cũng tăng dần. **Không cần đổi tỉ lệ.**
- **Lợi ích NHỎ hơn nhiều so với chi phí — đây là kết luận chính của mô phỏng:** dù hưởng chung cho nhóm, một lần đặt vẫn KHÔNG hoà vốn (Tụ Linh: ~53 người hưởng trở lên; Hộ Trận: lợi ~6 LT << chi 2,088 LT). Điều này KHÔNG phải lỗi số — trận là **tiện ích theo phiên** (buff nhóm, sống dai, kiting), cố ý KHÔNG phải kênh kiếm lời. Phí đóng vai **rào chống spam**, đủ cao để không đặt bừa, đủ thấp để người Trúc Cơ cày được.
- **Nguyên liệu nhẹ (vài phút) là cố ý:** rào cày không nên nặng vì trận là tiện ích theo phiên; rào THẬT của Hộ/Khốn là **vảy mãng phải cày đội trùm** — đã đủ phân tầng với Tụ Linh (cày đơn). (Sau khi sửa mô hình rơi đồ chung, thời gian cày vảy mãng tăng gấp đôi — rào đội càng rõ.)

### Đề xuất số (cho A chốt — PR này KHÔNG đổi `shared/`)

- **Pct đã ở trần** (`TRAN_PCT_MAX` 5/10/30) — KHÔNG thể tăng lợi ích theo %; đòn bẩy duy nhất để tăng giá trị mỗi lần đặt là **`durationS`** (khung 60-600 s).
- **Phương án A — giữ nguyên (tiện ích cao cấp):** phí **800 / 1500 / 2000**, `durationS = 300`. Hoà vốn: KHÔNG (như bảng trên). Phù hợp nếu thiết kế muốn trận là món xa xỉ cho phiên cày nhóm lớn.
- **Phương án B — tăng giá trị mỗi lần đặt (gợi ý):** giữ phí, nâng `durationS` lên **600** (trần khung) → lợi ích mỗi lần đặt **gấp đôi** (Tụ Linh solo 0.24 → 0.48 phút; nhóm 10 người ~2.4 → 4.8 phút), cải thiện hoà vốn ~2× (vẫn KHÔNG hoà vốn tuyệt đối, nhưng đáng giá hơn cho phiên cày). Nguyên liệu giữ nguyên.
- **Không gợi ý hạ phí:** hạ phí làm yếu rào chống spam mà KHÔNG khiến trận "hời" (lợi vẫn rất nhỏ). Muốn trận hời hơn thì tăng `durationS` (phương án B), không hạ phí.
- **Chốt tạm:** nghiêng **Phương án B** (`durationS = 600`, giữ phí / nguyên liệu) vì tăng giá trị thực cho phiên cày nhóm mà không làm yếu rào kinh tế. **A quyết** — PR này chỉ mô phỏng, chưa đổi `shared/`.

## 4. Ghi chú mô hình & mở

- Mô hình đếm secPerKill (theo `huntRate` thật) × tỉ lệ rơi (`avgDrop`) → giờ cày; qui coin ra giờ theo thu nhập tốt nhất cảnh giới. KHÔNG gồm thời gian tìm quái bất định, sẵn có nguyên liệu dư, hay thời gian thật đặt/trì trận.
- **Nguồn số:** công thức / giá / rơi từ `shared/`; giờ cày + thu nhập + thời gian hồi từ `simulate.ts` (`huntRate` / `huntRestSec` / `monsterEconomy`); đường tu PN→Trúc Cơ 162 phút từ `simulate(2)`. File KHÔNG đổi mã game.
- **Mô hình rơi đồ (đã sửa theo review C/A):** rơi đồ là MỘT đống chung cho cả xác (`dropLoot` tung MỘT lần), nên đội `party` người mỗi người chỉ được `avg/party` → giờ cày mỗi người = `qty × party / avg × secPerKill(party)`. Đội 2 cày vảy mãng gấp ĐÔI, KHÔNG nhanh hơn.
- **Mở:** (1) lợi ích Khốn Trận chưa lượng hoá được trong mô hình giáp lá cà — cần playtest; (2) ước lượng Hộ Trận quy LT chỉ đếm quái thường (KHÔNG gồm trùm / PvP), là cận dưới; (3) lợi ích nhóm giả định tối đa (mọi người đứng trong vùng liên tục) — thật tế thưa hơn; (4) giờ cày Xích Mãng là thời gian đánh ròng (`secPerKill`), CHƯA tính chờ hồi sinh / cạnh tranh trùm ngoài hoang → cày thật còn chậm hơn; (5) bot / người chơi thật sẽ tinh chỉnh phí / `durationS` nếu cần.
- Tái sinh: `npm run tran-ban-mo-phong -w server` (ghi `docs/TRAN_BAN_MO_PHONG.md`).
