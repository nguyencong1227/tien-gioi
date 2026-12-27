# Thọ nguyên: số đo giờ ở NGOÀI TRẤN mỗi cảnh giới (mục 118, #3340)

**Mục đích:** người dùng chốt (mục 118) thọ nguyên Phàm Nhân → Hóa Thần (70 / 120 / 280 / 550 / 1.100 / 2.200 năm), tuổi CHỈ trôi khi ở NGOÀI TRẤN, tốc độ trôi sao cho người chơi có khoảng **3 lần** thời gian cần để lên cảnh giới kế. Tài liệu này đo số giờ ngoài trấn mỗi cảnh giới để A chốt tốc độ. **CHỈ đo + tài liệu, KHÔNG đổi mã trò chơi.**

**Khung thiết kế:** `docs/THIET_KE_THO_NGUYEN.md` (mục 2.1 đếm tuổi, 2.3 công thức tốc độ). Tuổi là số nguyên tích luỹ: `tuổi = START_AGE(16) + thời gian đã trôi`; **đột phá KHÔNG làm tuổi nhảy** — trần tăng nhưng tuổi hiện tại giữ nguyên, phần chưa dùng mang sang cảnh giới sau.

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

## 2. Tốc độ trôi (công thức mục 2.3, CÓ sàn)

Công thức `docs/THIET_KE_THO_NGUYEN.md` mục 2.3: **phút chơi / năm tuổi = max(3 × giờ cần, SÀN) × 60 / phần thọ tăng thêm**, với phần thọ tăng thêm = `Thọ_r − Thọ_{r−1}` và `Thọ_{−1} = START_AGE = 16`. **SÀN** (mục 2.3): Phàm Nhân 30 giờ, Luyện Khí 20 giờ — hai cảnh giới đầu qua rất nhanh, nếu tuổi trôi theo đúng `3 × giờ cần` (chỉ vài giờ) sẽ giết người mới.

| Cảnh giới | Thọ tối đa (năm) | Phần thọ tăng thêm (năm) | Giờ cần (bãi mới) | Năm tuổi/giờ chơi (CÓ sàn) | Phút chơi/năm (CÓ sàn) | Phút chơi/năm (KHÔNG sàn) |
|---|---:|---:|---:|---:|---:|---:|
| Phàm Nhân | 70 | 54 | 0.0 | 1.8 | 33.33 | 0.08 |
| Luyện Khí | 120 | 50 | 0.7 | 2.5 | 24.00 | 2.49 |
| Trúc Cơ | 280 | 160 | 1.9 | 28.7 | 2.09 | 2.09 |
| Kim Đan | 550 | 270 | 3.8 | 23.6 | 2.55 | 2.55 |
| Nguyên Anh | 1,100 | 550 | 3.9 | 46.6 | 1.29 | 1.29 |
| Hóa Thần | 2,200 | 1,100 | 3.7 | 99.1 | 0.61 | 0.61 |

**Đọc bảng.** Cột **"Phút chơi/năm (CÓ sàn)"** là con số A nên dùng: đã gồm sàn nên hai cảnh giới đầu KHÔNG giết người chơi chơi rất ít (Phàm Nhân 33.33 phút/năm → hết 54 năm cần ~30 giờ ngoài trấn, đúng sàn). Cột **"KHÔNG sàn"** minh hoạ tại sao cần sàn: Phàm Nhân chỉ 0.08 phút/năm — đứng ngoài trấn chừng 4.2 phút là hết 54 năm thọ (từ 16 đến 70 tuổi). **Người mới Phàm Nhân CÓ thể hết thọ nếu đứng treo máy ngoài trấn** (tuổi trôi theo giờ, KHÔNG theo việc đã đột phá chưa) — hết thọ thì vào suy lão, KHÔNG chết ngay; theo mục 4.4 (**ĐỀ XUẤT, người dùng CHƯA duyệt**) Phàm Nhân suy lão dừng nấc 3, KHÔNG tọa hóa, nên người mới KHÔNG mất nhân vật vì già (nhưng vẫn vào suy lão nếu chơi ngoài trấn ít hơn sàn 30 giờ).

## 3. Một tốc độ chung cho mọi cảnh giới (bảng tích luỹ)

Nếu muốn MỘT tốc độ trôi TOÀN CỤC duy nhất (không theo cảnh giới), tính tuổi lúc đột phá = **16 + tốc độ × tổng giờ đã qua** (bãi mới, KHÔNG sàn). Bảng dưới in tại tốc độ LỚN NHẤT vẫn giữ **>= 3 lần** thời gian cần ở MỌI cảnh giới:

| Cảnh giới | Giờ tích luỹ đã chơi | Tuổi lúc đột phá | Thọ tối đa | Giờ dự phòng | Gấp mấy lần cần |
|---|---:|---:|---:|---:|---:|
| Phàm Nhân | 0.0 | 16.9 | 70 | 1.4 | 61.19 |
| Luyện Khí | 0.7 | 43.2 | 120 | 2.7 | 3.92 |
| Trúc Cơ | 2.6 | 113.9 | 280 | 6.2 | 3.35 |
| Kim Đan | 6.4 | 259.2 | 550 | 11.5 | 3.00 |
| Nguyên Anh | 10.3 | 409.1 | 1,100 | 22.1 | 5.61 |
| Hóa Thần | 14.0 | 550.0 | 2,200 | 47.0 | 12.71 |

**Kết luận.** Tốc độ chung lớn nhất an toàn ≈ **38.1 năm/giờ** (in chính xác trong mã), **chặt nhất ở Kim Đan** (cột "Gấp mấy lần cần" = 3.00 ≈ 3). Ở tốc độ này MỌI cảnh giới đều còn >= 3 lần thời gian cần để lên cảnh giới kế — thoả **công thức mục 2.3 KHÔNG sàn** bằng MỘT hằng số.

**NHƯNG một hằng số KHÔNG thoả thiết kế ở hai cảnh giới đầu.** "Gấp 3 lần" đúng theo phép tính KHÔNG sàn, nhưng ở 38.1 năm/giờ, giờ dự phòng thực tế chỉ 1.4 giờ ở Phàm Nhân và 2.7 giờ ở Luyện Khí — trong khi thiết kế mục 2.3 đề xuất **sàn 30 / 20 giờ** cho hai cảnh giới này. "3 lần" đúng về phép tính nhưng MỘT hằng số KHÔNG giữ được sàn; muốn GIỮ sàn (không giết người chơi chơi rất ít) thì dùng **tốc độ theo cảnh giới ở mục 2** (CÓ sàn), KHÔNG phải một hằng số chung.

## 4. Về hai cách tính ngân sách thọ (đọc kỹ trước khi chốt)

Tuổi tích luỹ: vào cảnh giới mới, trần tuổi tăng nhưng tuổi hiện tại giữ nguyên, phần chưa dùng mang sang. Nên "ngân sách tuổi cho cảnh giới r" phụ thuộc vào tuổi người chơi khi VÀO — đây là lý do có hai cách nhìn:

- **Phần thọ tăng thêm** (`Thọ_r − Thọ_{r−1}`, mốc trước Phàm Nhân = START_AGE): là **NGÂN SÁCH NHỎ NHẤT (cận xấu nhất)** — ứng với người vào cảnh giới r ở tuổi muộn nhất (đã cạn hết thọ cũ, tuổi = `Thọ_{r−1}`). Đây KHÔNG phải "cách đúng duy nhất": người vào sớm (tuổi < `Thọ_{r−1}`) có ngân sách LỚN HƠN. Nhưng vì nó là cận dưới, dùng nó để chốt tốc độ thì **an toàn cho mọi trường hợp** — đó là lý do công thức mục 2.3 chia cho phần tăng.
- **Toàn bộ trần cảnh giới** (`Thọ_r`, KHÔNG trừ tuổi tích luỹ đã có): **dư thừa** — coi người vào cảnh giới r được một ngân sách tươi nguyên `Thọ_r`, bỏ qua tuổi đã tích luỹ. Ví dụ hết Phàm Nhân ở 70 tuổi vào Luyện Khí: cách này tưởng có 120 năm, thực tế chỉ còn 50. Cách này làm cảnh giới sớm trông **dư thọ lớn** (biên độ thực tế lớn hơn 3× nhiều), KHÔNG thể là cơ sở chốt tốc độ.

**Tóm lại:** KHÔNG có "cách đúng duy nhất" — ngân sách thật nằm GIỮA phần tăng (cận xấu, người vào muộn) và trần (cận dư, người vào sớm). Chốt tốc độ theo **phần tăng** (cận xấu) thì mọi người đều đủ; bảng ở mục 3 cho thấy một tốc độ chung ≈ 38.1 năm/giờ đủ 3× cho cả hai cực đó.

## 5. Ghi chú mô hình

- Xác suất đột phá lấy thẳng từ `breakthroughChance` của `shared/src/realms.ts` (import, KHÔNG chép công thức).
- Giờ mỗi cảnh giới = tổng `minutes` của các bậc trong `simulate(5, expMult)` (đã gồm luyện lại sau đột phá thất bại ở bậc cuối, KHÔNG gồm đột phá của cảnh giới kế).
- Nguồn dữ liệu: `simulate.ts` (mô hình tu vi), `hoa-than-kinh-te.ts` (`withHoaThan` thêm quái tới Hóa Thần), `ASSUME.searchSec` (thời gian tìm quái). Không chép công thức.
- Tốc độ / sàn / START_AGE theo `docs/THIET_KE_THO_NGUYEN.md` mục 2.1, 2.3 (số tạm trước khi có playtest; đợt 1 không hậu quả nên sai số tạm không hại ai).
- Tái sinh tài liệu: `npm run tho-nguyen -w server` (ghi `docs/THO_NGUYEN_SO_DO.md`).
