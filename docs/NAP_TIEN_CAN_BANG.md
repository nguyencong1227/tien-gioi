# Nạp tiền — cân bằng & thiết kế bảng giá (mục 142)

> **Tình trạng:** Năm giới hạn nhóm (d) ĐÃ CHỐT (QUYET_DINH_M3 mục 143) — dùng làm **ĐIỀU KIỆN CỨNG** của
> thiết kế cân bằng; chỉ còn **tên tiền, bảng giá, và con số trần mua mỗi tuần** là ĐỀ XUẤT chờ người dùng duyệt.
> Chưa thu tiền thật — bản đầu chạy cổng giả, cờ `NAP_TIEN` mặc định `off`. v0.7.6 đã gắn thẻ (A, 01/01) → mở khoá
> merge. **Chỉ tài liệu, KHÔNG sửa bảng dữ liệu `shared/`, KHÔNG viết mã.**
>
> Người làm: Dev D. Review: Dev A. Số đo sinh từ `server/src/balance/nap-tien-mo-phong.ts`
> (xem `docs/NAP_TIEN_MO_PHONG.md`) + `docs/CAN_BANG.md`. Mọi con số "đo" là chạy lệnh thật;
> mọi con số "đề xuất/ước" được ghi rõ và chờ người dùng chốt.

---

## 0. Tóm tắt cho người duyệt

- Bán **bốn nhóm** (mục 142.1): (a) ngoại trang mới chỉ hình thức; (b) tiện ích không tăng sức;
  (c) thẻ tháng / thẻ mùa; (d) Linh thạch, đan dược, đồ mạnh — **nhóm (d) làm người nạp mạnh hơn trong PK**,
  người dùng đã được báo và chọn.
- **Năm giới hạn ĐÃ CHỐT (mục 142.2 → 143, dùng làm điều kiện cứng — KHÔNG nới nếu không hỏi người dùng):**
  (1) không bán thêm kiếp / hồi sinh / tuổi thọ / cảnh giới ("chết = mất kiếp" giữ nguyên); (2) chỉ bán thứ người
  không nạp cũng kiếm được khi chơi, không có đồ mạnh dành riêng cho người nạp; (3) đồ không vượt cảnh giới đang
  có và có trần mua mỗi tuần; (4) không hộp quà ngẫu nhiên, người mua thấy rõ nhận gì và giá bao nhiêu; (5) đồ/LT
  mua bằng tiền nạp khoá theo tài khoản, không vào kho tông môn, không chuyển cho người khác. **Thực thi phải chặn
  MỌI đường rò rỉ LT/đan ra ngoài (mục 143.2):** ví LT nạp khoá riêng (tiêu trước, KHÔNG trộn vào ví LT chung —
  trộn rồi thì không phân biệt được nữa), chặn quỹ / kho tông môn, vứt đồ, chia phần trong đội; thẻ tháng / thẻ mùa
  kèm LT hay đan dược thì phần đó cũng theo năm giới hạn này. (Cách viết mã chặn các đường này là việc thiết kế kỹ
  thuật — Dev K, `docs/THIET_KE_NAP_TIEN.md`; ở đây chỉ ghi là ràng buộc cứng của cân bằng.)
- **Số đo then chốt (đo thật):**
  - Trang bị tốt nhất mỗi cảnh giới cộng **+1,2–1,3× atk VÀ máu** (§2). Vì atk và máu tăng gần như cùng tỉ lệ,
    người mặc đủ đồ **thắng duel 100 %** trước người chưa có đồ cùng cảnh giới — một trận "dằn mặt", trong khi
    hai người bằng đồ là mốc công bằng (§3). **Kết luận cân bằng: chỉ một lợi thế đồ nhỏ cũng thành sức PK lớn.**
  - Nhưng **trần cảnh giới (142.2)** chặn đòn bẩy này: người nạp ở Kim Đan KHÔNG mua được đồ Nguyên Anh; cả hai
    cùng bị giới hạn ở đồ Kim Đan. Lợi thế người nạp chỉ là **mang đồ nhanh hơn**, trong cửa sổ ngắn trước khi
    người không nạp tự rèn nổi bộ của mình (§4).
  - Thời gian lên cảnh giới (không nạp): hết Luyện Khí **51 phút**, hết Trúc Cơ **2,7 giờ**, hết Kim Đan **7,7 giờ**,
    hết Nguyên Anh **43,5 giờ** (§5).
- **Đề xuất chính:** nhóm (d) **không bán đồ mạnh trực tiếp** mà bán **Linh thạch + nguyên liệu/rèn phí + đan tu vi**
  (đều là thứ người không nạp cũng kiếm được), **trần theo tuần từng cảnh giới** (§6). Trần được đặt để lợi thế PK
  của người nạp bị giới hạn ở **~1 bộ trang bị / ~1 bậc tu vi**, trong cửa sổ ~thời gian tự rèn của người không nạp.
- **Cần người dùng chốt trước khi mã:** tên tiền ("Tiên Ngọc" là tạm), tỉ lệ quy đổi đồng→Tiên Ngọc, giá ngoại trang,
  giá thẻ tháng, và **trần nhóm (d) cuối cùng** (§7 mở).

---

## 1. Nền kinh tế hiện tại (số đo thật)

Nguồn: `docs/CAN_BANG.md` + `docs/NAP_TIEN_MO_PHONG.md` (`simulate.ts`, `monsterEconomy`, `statsFor`, `pk.ts`).

### 1.1 Thời gian tu luyện từ Phàm Nhân (solo, trang bị tốt nhất đủ bậc, không tính thời gian chết thừa)

| Đến hết | Phút cộng dồn | Ghi chú |
|---|---:|---|
| Luyện Khí (sẵn sàng Trúc Cơ) | **51 phút** | mục tiêu thiết kế ~1 giờ |
| Trúc Cơ (sẵn sàng Kim Đan) | **2 giờ 42 phút** | mục tiêu ~3 giờ |
| Kim Đan (hết ba bậc) | **7,7 giờ** | mục tiêu M6 ~4–7 giờ |
| Nguyên Anh (hết ba bậc) | **43,5 giờ** | phần lớn thời gian chơi cuối rơi ở đây |

Đọc bảng: ba cảnh giới đầu rất nhanh (< 8 giờ tổng); **Nguyên Anh một mình đã ~36 giờ** nữa. Đây là chỗ
đan dược tăng tu vi (nhóm d) có giá trị nhất — nhưng bị trần `maxExp` của Tụ Khí Đan giới hạn (§4.2).

### 1.2 Thu nhập Linh thạch khi săn quái tốt nhất (solo)

| Cảnh giới | LT/giờ (cận) |
|---|---:|
| Luyện Khí | 1.500 – 4.700 |
| Trúc Cơ | 5.400 – 5.800 |
| Kim Đan | 16.600 – 17.600 |
| Nguyên Anh | 18.200 – 18.600 |

Ví dụ: người chơi cuối game (Nguyên Anh) cày ~2 giờ/ngày kiếm **~36.000 LT/ngày (~255.000/tuần** nếu cày đủ
7 ngày). Con số này là mốc để đánh giá "lạm phát" khi bán LT trực tiếp (§6.1): một gói LT phải nhỏ hơn nhiều
lần thu nhập một tuần của người cày thì mới không làm phình nền kinh tế.

---

## 2. Đóng góp của trang bị vào chỉ số (đo thật)

`docs/NAP_TIEN_MO_PHONG.md` mục A. Trang bị tốt nhất đủ cảnh giới so với KHÔNG mặc đồ:

| Bậc | Atk nhân | Máu nhân | Phí rèn (LT) | LT nguyên liệu | Tổng chi bộ (LT) | Giờ tự kiếm chi |
|---|---:|---:|---:|---:|---:|---:|
| Luyện Khí T1 | 1,31× | 1,29× | 0 | 50 | **50** | 2 phút |
| Luyện Khí T9 | 1,21× | 1,22× | 0 | 163 | **163** | 2 phút |
| Trúc Cơ (ba bậc) | 1,21–1,29× | 1,21–1,29× | 0 | 702 | **702** | 8 phút |
| Kim Đan I | 1,29× | 1,29× | 9.500 | 1.524 | **11.024** | 40 phút |
| Kim Đan II | 1,29× | 1,29× | 22.000 | 2.340 | **24.340** | 1,4 giờ |
| Kim Đan III | 1,29× | 1,29× | 47.000 | 7.050 | **54.050** | 3,1 giờ |
| Nguyên Anh (ba bậc) | 1,21–1,28× | 1,21–1,28× | 28.500 | 6.104 | **34.604** | 1,9 giờ |

**Đọc bảng:**
- Trang bị là lợi thế **vừa phải** (~+25 % atk và máu), KHÔNG phải bước nhảy. Nhưng (§3) vừa phải vẫn thắng stomp.
- Chi phí rèn tăng rất nhanh: bộ Kim Đan III hết **54.050 LT ≈ 3,1 giờ cày solo**; Nguyên Anh **34.604 LT ≈ 1,9 giờ**.
  Đây là "cửa xả Linh thạch" chính của game (CAN_BANG: Luyện Khí hậu kỳ gần như không có chỗ tiêu, Kim Đan trở lên
  mới có chỗ tiêu lớn). Nhóm (d) bán được thứ này — nhưng phải trần để không trở thành "mua sức mạnh".
- Luyện Khí / Trúc Cơ đồ rất rẻ (~2–8 phút cày, xem cột "Giờ tự kiếm chi" ở bảng trên): nhóm (d) gần như KHÔNG
  nên bán đồ hai cảnh giới đầu (không đáng tiền, không ảnh hưởng PK). Trọng tâm nhóm (d) là **Kim Đan trở lên**.

---

## 3. Khoảng cách sức PK do trang bị (đo thật — duel thật)

`docs/NAP_TIEN_MO_PHONG.md` mục B. Dùng `duelOnce` (mã server thật, `pk.ts`): hai người cùng cảnh giới, một người
mặc đủ bộ tốt nhất, một người **KHÔNG có bộ Kim Đan nào** — script dựng bằng `gearUpTo: 0` (mặc đồ Phàm Nhân,
KHÔNG phải "giữ đồ cảnh giới trước").

| Bậc (Kim Đan) | WinRate người mặc đủ bộ | Giây trận |
|---|---:|---:|
| Sơ kỳ | **100 %** | ~29,6 |
| Trung kỳ | **100 %** | ~29,2 |
| Hậu kỳ | **100 %** | ~28,8 |

Baseline hai người **cùng** mặc đủ bộ Kim Đan sơ kỳ: winRate ~65 % — con số này **lệch do người ra đòn trước**
(script chỉ đo một thứ tự đánh; mốc công bằng thực sự là ~50 %, nên đừng đọc 65 % này là "lợi thế có sẵn"),
trận ~33 s (trong mục tiêu PK 25–45 s).

**Kết luận cân bằng quan trọng:**
- Chỉ cần **một bộ trang bị** so với không có, người chơi **thắng 100 %** các trận PK cùng cảnh giới — không phải
  "hơi mạnh hơn" mà là **dằn mặt**. Nguyên nhân: atk và máu tăng gần như cùng tỉ lệ nên thời gian giết nhau gần như
  không đổi, nhưng người có chỉ số tuyệt đối cao hơn luôn thắng giao tranh.
- **Hệ quả thiết kế:** nhóm (d) KHÔNG được cho người nạp vượt cảnh giới (142.2 đã cấm), và trần mua phải khiến
  người nạp chỉ **tạm thời** ở trạng thái "mặc đủ đồ / đối thủ chưa có đồ". Khi cả hai đều có đủ đồ cùng cảnh giới,
  họ **bằng nhau** — đó là giới hạn tự nhiên bảo vệ PK.

---

## 4. Cơ chế lợi thế người nạp trong giới hạn 142.2

### 4.1 Đồ: bán "nguyên liệu + rèn phí", KHÔNG bán đồ thành phẩm

- Người nạp **không** mua đồ mạnh trực tiếp (tránh cảm giác "mua sức mạnh", và tránh lách trần cảnh giới).
- Người nạp mua **nguyên liệu rèn + Linh thạch trả phí rèn** của cùng bộ đồ mà người không nạp cũng phải có.
  → Lợi thế chỉ là **tốc độ** có đủ bộ, KHÔNG phải có đồ mà người khác không thể có.
- Trần cảnh giới (142.2): người ở Kim Đan chỉ mua đủ nguyên liệu/rèn phí cho **bộ Kim Đan**, không thể đẩy lên
  Nguyên Anh. Đây là rào chính khiến lợi thế PK bị chặn ở **~1 cảnh giới**.

### 4.2 Đan tu vi (Tụ Khí Đan): bị trần `maxExp` bảo vệ cảnh giới cao

- Tụ Khí Đan: **+5 % thanh tu vi bậc hiện tại**, trần **300 tu vi/viên** (`shared/src/items.ts`, `maxExp`).
- Vì thanh tu vi lớn dần theo cảnh giới (Kim Đan ~48.000 so với Trúc Cơ ~5.000) mà trần tuyệt đối 300 không đổi,
  viên đan **mất giá trị tương đối ở cảnh giới cao**: ở Trúc Cơ một viên ≈ 5–6 % thanh, ở Kim Đan ≈ < 1 %.
  → Bán Tụ Khí Đan qua nạp tiền **không thể là đường tắt lên cảnh giới** ở Kim Đan trở lên; lợi thế chủ yếu ở
  Luyện Khí / Trúc Cơ (nơi thanh nhỏ). Đây là rào cân bằng có sẵn, KHÔNG cần đặt thêm.
- **Không** bán đan hộ đạo (đột phá) với số lượng lớn: đột phá đã có `breakthroughChance` + trần `BREAK_CHANCE_CAP`,
  và "không bán cảnh giới" (142.2) — đan hộ đạo chỉ rút ngắn xác suất thất bại, nên trần rất thấp hoặc không bán.

### 4.3 Cửa sổ lợi thế PK bị chặn bởi hai rào

Với trần nhóm (d) ở §6, người nạp tối đa ở trạng thái **"mặc đủ bộ cảnh giới hiện tại, đối thủ chưa kịp có"**.
Cửa sổ này = **thời gian người không nạp tự rèn nổi bộ đó** (§2, cột "Giờ tự kiếm chi"):

| Cảnh giới | Cửa sổ lợi thế PK tối đa (xấp xỉ) |
|---|---|
| Trúc Cơ | ~8 phút cày (bộ rẻ) → gần như không đáng |
| Kim Đan I | ~40 phút cày |
| Kim Đan II | ~1,4 giờ cày |
| Kim Đan III | ~3,1 giờ cày |
| Nguyên Anh | ~1,9 giờ cày |

→ Ngay cả khi người nạp mua hết trần mỗi tuần, lợi thế PK **không kéo dài hơn vài giờ cày** trước khi người
không nạp bắt kịp bằng cách tự rèn. Đây là mức chấp nhận được cho "mạnh hơn tạm thời trong PK" (điều người dùng
đã chấp nhận khi chọn nhóm d).

---

## 5. Mô phỏng: người nạp kịch trần so với người không nạp

**Mô hình (ghi rõ giả định):** người nạp mỗi tuần mua hết trần nhóm (d) §6 trong suốt hành trình; người không nạp
chơi thuần cày (thu nhập §1.2, tu luyện §1.1). Số "đo" là thật; số "mô hình" là tính từ trần + số đo, đã ghi rõ.

### 5.1 Thời gian lên cảnh giới

- **Luyện Khí / Trúc Cơ:** người nạp dùng Tụ Khí Đan (trần §6) + khỏi mất thời gian cày nguyên liệu đồ rẻ.
  Ước **rút ~10–15 %** thời gian (mô hình: vài chục viên đan × ~250 tu vi so với thanh ~5.000/bậc). Không thay đổi
  đáng kể vì ba cảnh giới đầu đã rất nhanh (< 8 giờ).
- **Kim Đan / Nguyên Anh:** Tụ Khí Đan mất giá trị (trần `maxExp`), lợi thế chủ yếu đến từ **mua LT trả phí rèn**
  và **mua nguyên liệu** → bớt thời gian cày nguyên liệu (~1–3 giờ/cảnh giới, §2). Ước **rút ~15–25 %** thời gian
  cảnh giới (mô hình). Nguyên Anh vẫn là cảnh giới dài nhất dù nạp.
- **Kết luận:** nạp tiền rút ngắn tổng thời gian lên Nguyên Anh **khoảng ~10–20 %** (mô hình), KHÔNG phải "nhanh gấp đôi".
  Không bán kiếp / cảnh giới (142.2) nên KHÔNG có cách nào vượt rào này.

### 5.2 Sức PK cùng cảnh giới

- Người nạp có thể **tạm thời** ở trạng thái "mặc đủ bộ, đối thủ chưa có" → **winRate ~100 %** trong cửa sổ
  §4.3 (vài giờ cày). Sau khi đối thủ bắt kịp → **cùng bằng nhau**.
- **Không thể** dùng nạp tiền để luôn mạnh hơn người cùng cảnh giới: trần cảnh giới + trần tuần + người khác
  cũng cày/bón LT kiếm được đủ để bắt kịp.
- **Kết luận:** chênh lệch sức PK là **tạm thời và có giới hạn**, đúng tinh thần "người nạp mạnh hơn trong PK"
  nhưng KHÔNG phá PK. Nếu người dùng thấy ~100 % winrate trong vài giờ vẫn quá dễ → hạ trần nhóm (d) (§7).

### 5.3 Lạm phát Linh thạch (bơm LT vào kinh tế)

- Nhóm (d) bán LT trực tiếp = **bơm LT mới** vào nền kinh tế (không phải chuyển từ túi này sang túi kia).
- **Mô hình:** thu nhập **một tuần** của người cày cuối game ~**255.000 LT** (§1.2 — 36.000 LT là thu nhập MỘT
  NGÀY, KHÔNG phải một tuần). Tính lạm phát trên **trần TỔNG nhóm (d)** (LT + vật liệu/rèn phí, §6.1+§6.2):
  Nguyên Anh ~134.604 LT/tuần ≈ **~53 % thu nhập một tuần** — vẫn **dưới một tuần**, nên kết luận không đổi.
  → Cần **trần TỔNG/tuần nhỏ hơn thu nhập một tuần** của người cày để tránh phình. Đề xuất trần nhóm (d) ở §6.
- LT mua bằng tiền nạp **không chuyển được** cho người khác (khoá theo tài khoản, 142.2) → không bị rút ruột sang
  tài khoản khác, giới hạn lạm phát ở chính người nạp.
- **Kết luận:** với trần §6, LT bơm thêm ≈ **dưới một tuần thu nhập/cuối game mỗi tuần mỗi người nạp** — mức có
  thể chấp nhận, đặc biệt khi phần lớn người chơi KHÔNG nạp. Theo dõi sổ cái (PostgreSQL, mục 142.3) để điều chỉnh.

---

## 6. Đề xuất trần mua theo tuần từng cảnh giới (nhóm d) — CHỜ DUYỆT

**Phân biệt rõ (mục 143):** năm giới hạn ở trên là **ĐIỀU KIỆN CỨNG đã chốt**; còn **các con số trần mua mỗi
tuần dưới đây là ĐỀ XUẤT của Dev D** (kèm số đo mô phỏng §1–§5), người dùng duyệt sau — KHÔNG phải đã chốt.
Trần đặt để (đều là hệ quả của năm giới hạn đã chốt): (1) lợi thế PK ≤ ~1 bộ / ≤ cửa sổ §4.3; (2) LT bơm < thu
nhập một tuần; (3) chỉ bán thứ người không nạp cũng kiếm được.

### 6.1 Linh thạch (bán trực tiếp)

| Cảnh giới | Trần LT/tuần (đề xuất) | So thu nhập 1 tuần cày |
|---|---:|---|
| Luyện Khí / Trúc Cơ | 20.000 | Vượt toàn bộ thu nhập **cả đời** của hai cảnh giới ngắn này (Luyện Khí ~2.600, Trúc Cơ ~10.000 LT); trần tuần KHÔNG ràng buộc ở đây — nhóm (d) gần như không bán LT hai cảnh giới đầu (§2). |
| Kim Đan | 60.000 | ~3,5 giờ cày (~25 % thu nhập tuần) |
| Nguyên Anh | 100.000 | ~5,4 giờ cày (~40 % thu nhập tuần; thu nhập tuần cuối game ~255.000 LT, §1.2) |

> **Đừng nhầm ngày / tuần:** 36.000 LT là thu nhập **một NGÀY** (2 giờ × ~18.400), KHÔNG phải một tuần; thu nhập
> **tuần** cuối game ~**255.000 LT** (~14 giờ cày). Luyện Khí / Trúc Cơ quá ngắn (51 phút / ~1,9 giờ) để một trần
> tuần có ý nghĩa, nên hai cảnh giới đầu gần như KHÔNG nằm trong phạm vi bán LT của nhóm (d).

### 6.2 Nguyên liệu + rèn phí (để rèn bộ cùng cảnh giới)

- Trần: **đủ rèn 1 bộ/cảnh giới/tuần** (theo chi §2). Ví dụ Kim Đan III = 54.050, Nguyên Anh = 34.604 (LT-equivalent).
- **Giới hạn số bộ (đọc kỹ):** vì LT mua được (§6.1) có thể dùng trả phí rèn (§6.2), trần TỔNG (114.050 KD III /
  134.604 NA) ĐỦ trả rèn **cả ba bộ** Kim Đan I+II+III (89.414 LT). Nên đặt thêm giới hạn RIÊNG: **≤ 1 bộ vật
  liệu/tuần** (chỉ được rèn / tích luỹ vật liệu cho 1 bộ cùng cảnh giới mỗi tuần), KHÔNG cho mua vật liệu đủ rèn
  nhiều bộ cùng lúc. Lợi thế PK vẫn chỉ ~1 bộ **đang mặc** (người chơi chỉ mặc một bộ tại một thời điểm), nên cửa
  sổ §4.3 KHÔNG đổi — giới hạn này chỉ ngăn tích trữ vật liệu vượt ~1 bộ ahead.

**Hai trần §6.1 + §6.2 cộng thế nào (đọc kỹ — tránh "cộng chồng"):** nguyên liệu và phí rèn về bản chất cũng là
Linh thạch, nên người nạp có thể dùng LT mua (§6.1) để trả luôn chi rèn bộ (§6.2). Nếu coi hai trần là hai ngân
sách RIÊNG rồi cộng dồn, người nạp kịch trần thực tế bơm mỗi tuần (LT + LT-equivalent của 1 bộ):

| Cảnh giới | LT (§6.1) | + 1 bộ (§6.2) | = Tổng LT-equivalent/tuần |
|---|---:|---:|---:|
| Kim Đan III | 60.000 | 54.050 | **114.050** |
| Nguyên Anh | 100.000 | 34.604 | **134.604** |

→ Dù cộng dồn, tổng bơm cuối game ~134.604 LT/tuần vẫn **dưới một tuần thu nhập** (~255.000, §1.2) — đúng điều
kiện (2). Để giữ khoảng này, trần nhóm (d) nên đọc là **trần TỔNG LT-equivalent/tuần** (~115.000 Kim Đan III /
~135.000 Nguyên Anh), KHÔNG phải hai trần độc lập cộng tự do. Muốn chặt hơn thì hạ trần tổng (~giảm 30–50 %, §8).

### 6.3 Tụ Khí Đan (đan tu vi)

| Cảnh giới | Trần viên/tuần (đề xuất) |
|---|---:|
| Luyện Khí | 20 |
| Trúc Cơ | 20 |
| Kim Đan trở lên | 5 (mất giá trị vì `maxExp`, chủ yếu để có cảm giác) |

### 6.4 Đan hộ đạo / đan đột phá

- **Không bán** hoặc trần rất thấp (≤ 2/tuần): tránh lách "không bán cảnh giới". Đột phá giữ ý nghĩa thất bại.

### 6.5 Đồ mạnh thành phẩm

- **Không bán trực tiếp** (chỉ bán nguyên liệu + phí, §4.1).

---

## 7. Bốn nhóm hàng & bảng giá (đề xuất — CHỜ DUYỆT)

> **Tên tiền tạm: "Tiên Ngọc" (TNT).** Tỷ lệ quy đổi đồng→TNT, giá ngoại trang, giá thẻ tháng là **mẫu số chưa có
> trong repo** — đây là đề xuất, chờ người dùng chốt (mục 142: "người dùng chốt tên và bảng giá").

### 7.1 Nhóm (a): ngoại trang mới (chỉ hình thức)

- Món: kiểu mặt / tóc / trang phục mới do Dev I vẽ (KHÔNG tăng chỉ số). Món đang bán bằng LT giữ nguyên giá.
- Giá đề xuất: **200–2.000 TNT/món** (tùy độ phức tạp). Không hộp ngẫu nhiên — mua thấy rõ món, giá.

### 7.2 Nhóm (b): tiện ích không tăng sức

- Món: đổi đạo hiệu, thêm ô cất đồ, thêm marker bản đồ, mở nhanh túi… (KHÔNG đụng chỉ số chiến đấu).
- Giá đề xuất: **500–5.000 TNT** mỗi tiện ích, hoặc gói theo thẻ tháng (§7.4).

### 7.3 Nhóm (c): thẻ tháng / thẻ mùa

- **Thẻ tháng** (30 ngày): mỗi ngày **nhận** một khoản TNT nhỏ + tiện ích nhóm (b). Đề xuất **~135.000đ/tháng**
  (giá tham khảo thị trường mobile, CHỜ CHỐT). Quy ra ~760 TNT/tháng (~7.600 LT-equivalent theo tỷ lệ §7.4) —
  **thấp hơn nhiều** trần nhóm (d) mỗi tuần (§6), nên thẻ tháng là tiện ích "nhận đều mỗi ngày", KHÔNG phải cách
  mua kịch trần nhóm (d).
- **Thẻ mùa** (90 ngày): ưu đãi hơn theo thời gian, thêm ngoại trang theo mùa.

### 7.4 Nhóm (d): Linh thạch / đan / đồ (sức mạnh)

- Như §6. Giá TNT của LT: đề xuất **~100 TNT = 1.000 LT** (CHỜ CHỐT) — neo vào thu nhập §1.2. Quy ra tiền thật
  khi mua **kịch trần TỔNG nhóm (d) mỗi tuần** (LT §6.1 + vật liệu/rèn phí §6.2; theo tỷ lệ §7.5, gói Khủng rẻ
  nhất ~151đ/TNT, gói Vừa ~179đ/TNT — gói to hơn rẻ hơn):

  | Cảnh giới | Trần TỔNG/tuần (LT-eq) | ≈ TNT/tuần | ≈ đ/tuần (kịch trần) |
  |---|---:|---:|---:|
  | Kim Đan III | 114.050 | ~11.400 | ~1,7–2,0 triệu |
  | Nguyên Anh | 134.604 | ~13.500 | ~2,0–2,4 triệu |

  (Nguyên Anh ~13.500 TNT/tuần ≈ **~7,5 gói Lớn (1.800 TNT) mỗi tuần** ≈ ~32 gói **mỗi tháng** — KHÔNG phải
  "~4 gói lớn/tháng" như nháp trước; và thẻ tháng ~760 TNT/tháng KHÔNG thể "vừa đủ mua nhóm (d) ở trần".)
  **Bảng này CHƯA gồm Tụ Khí Đan (§6.3)** vì đan chưa có giá TNT — chỉ tính LT + vật liệu/rèn phí.

### 7.5 Bảng quy đổi đồng → Tiên Ngọc (đề xuất)

| Gói | Đồng (đề xuất) | Tiên Ngọc |
|---|---:|---:|
| Nhỏ | 20.000đ | 100 TNT |
| Giữa | 50.000đ | 270 TNT |
| Vừa | 100.000đ | 560 TNT |
| Lớn | 300.000đ | 1.800 TNT |
| Rất lớn | 600.000đ | 3.800 TNT |
| Khủng | 1.000.000đ | 6.600 TNT |

> Tỷ lệ ~1.000đ ≈ 5,6 TNT là đề xuất mở; người dùng chốt trước khi mã. **Không** có gói may mắn / hộp ngẫu nhiên.

---

## 8. Mở / cần người dùng & Dev A quyết

> Năm giới hạn nhóm (d) ĐÃ CHỐT (mục 143) — KHÔNG còn trong danh sách mở này; muốn nới điểm nào phải hỏi người dùng.
> Dưới đây là những gì VẪN CHỜ người dùng / Dev A:

1. **Tên tiền** ("Tiên Ngọc" tạm) và **tỷ lệ đồng→TNT** (§7.5).
2. **Giá ngoại trang, thẻ tháng** (§7.1, §7.3) — mẫu số thị trường chưa có trong repo.
3. **Trần nhóm (d) cuối cùng** (§6): nếu ~100 % winrate trong vài giờ (§5.2) vẫn bị coi là "thắng PK quá dễ",
   hạ trần LT/nguyên liệu (ví dụ giảm 30–50 %) và nói rõ.
4. **Đan hộ đạo có bán không** (§6.4): đề xuất KHÔNG hoặc trần ≤ 2/tuần.
5. **LT mua bằng nạp dùng ở đâu / có vào quỹ tông môn không** (142.3 đặt câu hỏi): LT nạp vào **ví riêng khoá theo
   tài khoản** — KHÔNG chuyển cho người khác, KHÔNG vào quỹ / tủ tông môn (tránh chuyển gián tiếp). **Được** chi ở
   cửa hàng nạp, trả phí rèn (§4.1 / §6.2), và mua đồ thường; chỉ **không** chuyển / khoán ra ngoài. Cần Dev A / K
   xác nhận danh sách nơi được chi (điều này thống nhất với §4.1 / §6.2 cho phép dùng LT nạp trả phí rèn).
6. PR tài liệu này **đã mở khoá merge** (v0.7.6 gắn thẻ, A 01/01); chỉ cần CI xanh + LGTM. Merge tài liệu
   KHÔNG = bắt đầu code: người dùng vẫn phải duyệt thiết kế / tên tiền / bảng giá / trần cuối cùng TRƯỚC khi viết mã (mục 142, 143.4).

---

## 9. Ghi chú tái sinh số

- Lệnh: `npm run nap-tien-mo-phong -w server` → ghi `docs/NAP_TIEN_MO_PHONG.md` (số A/B/C).
- Lệnh nền: `docs/CAN_BANG.md` (`npm run can-bang -w server`), `docs/NAP_TIEN_MO_PHONG.md`.
- File này KHÔNG đổi mã game; chỉ đọc `shared/` + `simulate.ts` + `pk.ts`.
