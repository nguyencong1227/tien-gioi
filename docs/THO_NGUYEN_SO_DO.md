# Thọ nguyên: số đo giờ ở NGOÀI TRẤN mỗi cảnh giới (mục 118, #3340)

**Mục đích:** người dùng chốt (mục 118) thọ nguyên Phàm Nhân → Hóa Thần (70 / 120 / 280 / 550 / 1.100 / 2.200 năm), tuổi CHỈ trôi khi ở NGOÀI TRẤN, tốc độ trôi sao cho người chơi có khoảng **3 lần** thời gian cần để lên cảnh giới kế. Tài liệu này đo số giờ ngoài trấn mỗi cảnh giới để A chốt tốc độ. **CHỈ đo + tài liệu, KHÔNG đổi mã trò chơi.**

## 1. Con số đo được (giờ ngoài trấn từ đầu cảnh giới tới đột phá thành công)

| Cảnh giới | Nguồn tu vi (mô hình) | Xác suất đột phá/lần | Tối ưu (giờ) | Người thường – bãi mới (giờ) | Chậm hơn |
|---|---|---:|---:|---:|---:|
| Phàm Nhân | Linh Thố | 0.85 | 0.0 | 0.0 | 2.0x |
| Luyện Khí | Hôi Lang | 0.77 | 0.3 | 0.7 | 2.0x |
| Trúc Cơ | Hắc Hổ | 0.69 | 0.9 | 1.9 | 2.0x |
| Kim Đan | Thạch Quy | 0.61 | 1.9 | 3.8 | 2.0x |
| Nguyên Anh | Phong Nha | 0.53 | 2.0 | 3.9 | 2.0x |
| Hóa Thần | Hắc Phong Lang | 0.45 | 1.9 | 3.7 | 2.0x |

**Hai kịch bản.** "Tối ưu" = Dư âm tu hành max (+100%) + bãi tốt nhất (kể cả đường tắt Xích Mãng ở Kim Đan): nhanh nhất có thể. "Người thường – bãi mới" = lần đầu (chưa Dư âm) + bãi mới (không đường tắt): chậm nhất hợp lý. Dải giữa hai cột là biên độ A có thể chọn.

**Đây LÀ gì / KHÔNG LÀ gì.**
- **Là mô hình** (`server/src/balance/simulate.ts`): đã gồm thanh tu vi, chuỗi nhiệm vụ hiện có, đả tọa, và THỜI GIAN LUYỆN LẠI sau đột phá thất bại theo `breakthroughChance` (mỗi lần bại mất 30% thanh, phải luyện lại) — đúng yêu cầu "tính cả thất bại đột phá và tu vi mất".
- **Đã kiểm thợ săn thuật toán (`search-check.ts`) một phần:** chỉ các loài Luyện Khí / Trúc Cơ / Xích Mãng (Kim Đan) đã đo thật; những bãi mới (Sương Hồ trở đi, Hàn Vân, Lang Hoang) CHƯA đo, thời gian tìm lấy theo giả định `ASSUME.searchSec` (cận dưới — người thật do dự, nhìn bản đồ, bị chặn đường). Nên giờ ở Kim Đan / Nguyên Anh / Hóa Thần là **cận lạc quan**, thực tế dài hơn.
- **KHÔNG đo được (ghi thẳng, KHÔNG bịa):** (a) thời gian TRONG TRẤN (đi lại, mua bán, nói NPC) — mô hình chỉ có một khoản cố định `ASSUME.questOverheadSec` (8 phút) cộng vào đầu chuỗi, KHÔNG tách riêng trấn/dã ngoại; tỉ lệ thời gian trong trấn của người thật = **không biết** (cần playtest/bot). (b) Người chơi KHÔNG chỉ cày: đi nhiệm vụ phụ, PvP, bí cảnh, sưu tầm trang bị... làm thời gian thực tế dài hơn mô hình. (c) Nguyên Anh / Hóa Thần chưa có người chơi thật tới đó nên là ngoại suy từ mô hình khung.

## 2. Tốc độ trôi đề xuất (phút chơi ngoài trấn cho 1 năm tuổi)

Công thức mục 118 điểm 4: **phút chơi / năm tuổi = 3 × giờ cần / số năm thọ** (qui ra phút: ×60). Ghi cả hai cách chọn "số năm thọ" vì **tuổi tích luỹ qua các cảnh giới** (vào cảnh giới mới, trần tuổi tăng, nhưng tuổi hiện tại giữ nguyên).

| Cảnh giới | Thọ tối đa (năm) | Phần thọ tăng thêm (năm) | Giờ cần (bãi mới) | Giờ cần (tối ưu) | Năm tuổi/giờ chơi (theo trần) | Năm tuổi/giờ chơi (theo phần tăng) | Phút chơi/năm (theo trần) | Phút chơi/năm (theo phần tăng) |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Phàm Nhân | 70 | 70 | 0.0 | 0.0 | 1007.0 | 1007.0 | 0.06 | 0.06 |
| Luyện Khí | 120 | 50 | 0.7 | 0.3 | 57.9 | 24.1 | 1.04 | 2.49 |
| Trúc Cơ | 280 | 160 | 1.9 | 0.9 | 50.3 | 28.7 | 1.19 | 2.09 |
| Kim Đan | 550 | 270 | 3.8 | 1.9 | 48.0 | 23.6 | 1.25 | 2.55 |
| Nguyên Anh | 1,100 | 550 | 3.9 | 2.0 | 93.2 | 46.6 | 0.64 | 1.29 |
| Hóa Thần | 2,200 | 1,100 | 3.7 | 1.9 | 198.1 | 99.1 | 0.30 | 0.61 |

**Điểm mấu chốt cho A chốt tốc độ.** Cột **"Năm tuổi/giờ chơi (theo phần tăng)"** là tốc độ cho ĐÚNG 3 lần biên độ ở từng cảnh giới (vì tuổi tích luỹ, đây là cách đúng). Dải số đó **không bằng nhau**: Luyện Khí / Trúc Cơ / Kim Đan ~23-28, Nguyên Anh ~46, Hóa Thần ~99 — chênh ~4 lần. Hệ quả:
- **Một tốc độ trôi TOÀN CỤC duy nhất KHÔNG cho 3 lần biên độ đều ở mọi cảnh giới.** Chọn tốc độ THẤP nhất (~23, ở Kim Đan) thì an toàn (biên độ >= 3× mọi cảnh giới) nhưng cảnh giới cao (Nguyên Anh, Hóa Thần) biên độ rất lớn (~6-12 lần) — gần như KHÔNG chết già ở đó. Chọn tốc độ CAO (~99) thì cảnh giới sớm (Luyện Khí) chỉ còn < 1 lần biên độ — **chết già trước khi đột phá**, sai mục tiêu.
- **Nếu muốn ~3 lần biên độ đều:** tốc độ trôi phải **theo cảnh giới** (mỗi cảnh giới một hằng số = cột "theo phần tăng"), KHÔNG phải một hằng số toàn cục.
- **Phàm Nhân là trường hợp suy biến:** ~0 giờ ngoài trấn (hết Phàm Nhân gần như tức thì khi vào game), nên người mới **KHÔNG thể chết già ở Phàm Nhân** — trả lời thẳng câu "người mới còn Phàm Nhân có bị chết già không" của mục 118: KHÔNG.

**Hệ quả của mỗi cách (đọc kỹ trước khi chốt).**
- **Theo "thọ tối đa của cảnh giới đó"** (cột "theo trần"): coi toàn bộ 70 / 120 / … năm là ngân sách dành riêng cho cảnh giới đó. SAI vì tuổi tích luỹ — một người hết Phàm Nhân đã ~70 tuổi, vào Luyện Khí trần 120 nên chỉ còn ~50 năm, KHÔNG phải 120. Cách này làm cảnh giới sớm **dư thọ lớn** (biên độ thực tế lớn hơn 3× nhiều) và cảnh giới muộn **thiếu** (vì tuổi tích luỹ đã ăn phần lớn trần). Cột "Phút chơi/năm (theo trần)" ở Phàm Nhân rất lớn rồi tụt-trầm ở cảnh giới cao: KHÔNG thể là một tốc độ cố định.
- **Theo "phần thọ tăng thêm so với cảnh giới trước"** (cột "theo phần tăng"): đúng mô hình tích luỹ — phần tuổi MỚI nhận khi vào cảnh giới này là ngân sách spend được trong cảnh giới này. Nếu dải cột "Năm tuổi/giờ chơi (theo phần tăng)" gần hằng số thì **một tốc độ trôi toàn cục duy nhất** cho ~3 lần biên độ ở mọi cảnh giới; nếu dải rộng thì tốc độ phải theo cảnh giới (hoặc biên độ sẽ lệch). **Xem hai cột giữa của bảng trên: đó là số A cần so sánh.**
- **Lưu ý chung:** mọi con số ở trên là cận lạc quan (mô hình, chưa trừ thời gian trong trấn và các hoạt động không cày). Nếu thêm ~30-50% thời gian "không cày" (trấn, nhiệm vụ phụ, chết đi đánh lại) thì giờ cần thực tế lớn hơn, và tốc độ trôi nên CHẬM hơn tỷ lệ (người chơi sống lâu hơn về phía chơi). A nên chốt tốc độ theo kịch bản "người thường – bãi mới" cộng một hệ số dự phòng, KHÔNG theo "tối ưu".

## 3. Ghi chú mô hình

- Trùng công thức `breakthroughChance` của `shared/src/realms.ts` (`max(0,15; 0,85 - realm×0,08)`) — nguồn thật ở đó, đây chỉ ghi lại để bảng tự in.
- Giờ mỗi cảnh giới = tổng `minutes` của các bậc trong `simulate(5, expMult)` (đã gồm luyện lại sau đột phá thất bại ở bậc cuối, KHÔNG gồm đột phá của cảnh giới kế).
- Nguồn dữ liệu: `simulate.ts` (mô hình tu vi), `hoa-than-kinh-te.ts` (`withHoaThan` thêm quái tới Hóa Thần), `ASSUME.searchSec` (thời gian tìm quái). Không chép công thức.
- Tái sinh tài liệu: `npm run tho-nguyen -w server` (ghi `docs/THO_NGUYEN_SO_DO.md`).
