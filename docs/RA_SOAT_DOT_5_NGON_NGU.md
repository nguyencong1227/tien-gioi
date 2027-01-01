# Rà soát ngôn ngữ chữ người chơi thấy — Đợt 5 (issue #3623, Refs #3423)

> **Phạm vi:** kỳ ngộ, thế cục, động phủ, linh thú, trận pháp (mục 121 B1–B5).
> **Sản phẩm:** báo cáo phát hiện, mỗi mục ghi `tệp:dòng`, câu hiện tại, câu đề xuất, lý do. **KHÔNG sửa mã / dữ liệu trong PR này** (docs-only).
> **Đã đọc:** kỳ ngộ (B1) — 20 sự kiện / ~134 chuỗi hiển thị (title + text + label + log + fail.log). Thế cục (B2) — 5 sự kiện. Động phủ (B3) — 4 linh dược (chỉ `itemId`, KHÔNG chữ hiển thị). Linh thú (B4) — `shared/src/linh-thu.ts` 6 loài (name + desc). Trận pháp (B5) — `shared/src/tran-phap.ts` **bảng `TRAN_PHAP` 3 trận** (name + desc) + `shared/src/items.ts` **3 trận bàn** (name + desc) (dữ liệu #3630 vừa merge), đã rà PART 3 dưới — sạch.
> **Kiểm chứng:** CJK = 0 trong mọi tệp Đợt 5; thuật ngữ đối chiếu `docs/TU_DIEN_TIEN_GIOI.md` nhất quán; xưng hô "Ngươi" nhất quán.
> **Đã đính chính theo review A (01:04):** phát hiện (1) "viên đan" → "viên đàn" là **SAI** ("đan" = viên thuốc, đúng như "lò đan" / "đan sư"); (2) "hoàn đan cướp thọ" **cùng nghĩa**, KHÔNG phải lỗi. → BỎ 2 phát hiện này; chuyển thành **gợi ý không bắt buộc**. **KHÔNG sửa `shared/`** (docs-only).

## B1. Kỳ ngộ (`shared/src/ky-ngo-data.ts`, 20 sự kiện)

| # | `tệp:dòng` | Câu hiện tại | Câu đề xuất | Lý do |
| --- | --- | --- | --- | --- |
| — | — | — | — | **KHÔNG có lỗi chính tả.** `text` "viên **đan** cướp thọ" (dòng 605) và `log` "viên **hoàn đan** cướp thọ" (dòng 612) đều ĐÚNG — "đan" = viên thuốc (như "lò đan" / "đan sư"), "hoàn đan" là cách gọi đầy đủ hơn của cùng vật. **Đã đính chính theo review A (01:04): phát hiện ban đầu "viên đan" → "viên đàn" là SAI, bỏ.** |

> **Gợi ý KHÔNG bắt buộc (KHÔNG phải lỗi — theo review A):**
> - `ky-ngo-data.ts:605` + `:612` (cùng `ky_ngo_mo_khong_dong_tuyet`): text "viên **đan** cướp thọ" vs log "viên **hoàn đan** cướp thọ" — cùng một vật, hai cách gọi. **Nếu muốn nhất quán tuyệt đối**, có thể dùng một tên ở cả hai chỗ (VD "viên hoàn đan cướp thọ"). **KHÔNG bắt buộc** — cả hai đều đúng chính tả và dễ hiểu.
>
> **Ghi chú (KHÔNG phải lỗi):**
> - **Kỳ ngộ `ky_ngo_tran_phap_cu` ("Trận pháp cũ", dòng ~402)** là một sự kiện kỳ ngộ có khôi lỗi + trận nhãn, KHÔNG PHẢI hệ thống nghề "Trận pháp" (B5). B5 (nghề thứ ba, `recipes/tran_phap`) **chưa có dữ liệu** → KHÔNG có gì để rà. Không nhầm hai phạm vi.
> - **Số liệu `coin` / `tuViPct`** là cơ chế thưởng của kỳ ngộ (không phải "số liệu nói trong lời"), KHÔNG thuộc phạm vi "số liệu nói trong lời khác với luật trong mã" của issue.
> - **Tên quái** trong `fight` (`tho` / `lang` / `han_lang` / `da_lang` / `doc_thiem` / `cuong_thi` / `huyet_anh` / `cot_tuong` / `nga_quy` / `huyet_mi`) là id nội bộ, KHÔNG hiển thị → KHÔNG rà.

## B2. Thế cục (`shared/src/the-cuc-data.ts`, 5 sự kiện)

| # | `tệp:dòng` | Câu hiện tại | Câu đề xuất | Lý do |
| --- | --- | --- | --- | --- |
| — | — | — | — | **KHÔNG phát hiện.** 5 `title` + 5 `bao` sạch: CJK = 0, xưng hô hợp lệ ("Người", "Ngươi" KHÔNG lộ), thuật ngữ khớp Từ điển ("Huyết nguyệt" / "Thú triều" / "Bảo vật xuất thế" / "Lễ Tế Quan" / "Hội Rước Thần"). Địa danh ("Hắc Phong" / "Lạc Hà" / "Âm Sương" / "Uy Vân") đúng bản đồ Tiên Giới. |

## B3. Động phủ (`shared/src/dong-phu-data.ts`, 4 linh dược)

| # | `tệp:dòng` | Câu hiện tại | Câu đề xuất | Lý do |
| --- | --- | --- | --- | --- |
| — | — | — | — | **Tệp DỮ LIỆU KHÔNG có chữ hiển thị để rà.** `LINH_DUOC` chỉ chứa `id` / `itemId` / số (`seedCost` / `growHours` / `qty`). Chữ hiển thị (tên thảo dược "Nấm Chi Đỏ"…) ở `items.ts` (`name`), KHÔNG thuộc tệp này. (Nếu muốn rà tên thảo dược, cần mở rộng phạm vi sang `items.ts`.) **⚠ ĐÍNH CHÍNH PART 2:** PART 1 chỉ rà tệp dữ liệu này mà **BỎ SOÁT chữ hiển thị ở client UI** `client/src/dong-phu-ui.ts` (~15 chuỗi người chơi thấy: nút "Mở động phủ" / "Thu", dòng "Về trấn và đạt Trúc Cơ để mở…", "Còn thu được N luống hôm nay", "Luống N: trống", …). Đã rà ở **PART 2** dưới — sạch. |

## B4. Linh thú (`shared/src/linh-thu.ts`, 6 loài)

| # | `tệp:dòng` | Câu hiện tại | Câu đề xuất | Lý do |
| --- | --- | --- | --- | --- |
| — | — | — | — | **KHÔNG phát hiện.** 6 loài (`bach_linh_ho` Bạch Linh Hồ / `kim_mao_thu` Kim Mao Thử / `ngan_nguyet_au_lang` Ngân Nguyệt Ấu Lang / `bach_van_au_ho` Bạch Văn Ấu Hổ / `thanh_ngoc_linh_xa` Thanh Ngọc Linh Xà / `bach_hac_linh` Bạch Hạc Linh) — `name` + `desc` sạch: CJK = 0, mô tả đẹp, xưng hô hợp lệ ("Người Đại Ung"), thuật ngữ khớp Từ điển. `eggItemId` khớp `id` (trừ `bach_hac_linh` → `trung_bach_hac` ngắn hơn — hợp lệ). **Chữ bảng linh thú** (`client/src/linh-thu-ui.ts`, PR #3622) **đã merge vào main** → rà ở **PART 2** dưới — sạch. |

## B5. Trận pháp (`shared/src/tran-phap.ts` + `shared/src/items.ts`)

**Bảng trận ĐÃ có dữ liệu** (điền #3630, vừa merge): `TRAN_PHAP` 3 trận (`tu_linh` Tụ Linh Trận / `ho_tran` Hộ Trận / `khon_tran` Khốn Trận) mỗi trận có `name` + `desc`, cộng 3 trận bàn trong `items.ts` (`tran_ban_tu_linh` Tụ Linh Trận Bàn / `tran_ban_ho_tran` Huyền Quy Hộ Trận / `tran_ban_khon_tran` Thiên La Khốn Trận) mỗi cái có `name` + `desc`. **Đã rà ở PART 3 dưới — sạch.** **CÒN 3 chuỗi lỗi player-facing** trong `tranPlaceDenied` (`tran-phap.ts:61/62/64`) — rà ở **PART 2** dưới — sạch.

## PART 2 — chữ hiển thị client UI (ranh giới PR #3626, sau khi #3622 merge)

> PART 1 chỉ rà tệp DỮ LIỆU `shared/src/*-data.ts` / `linh-thu.ts`. PART 2 rà thêm **chữ người chơi thấy trong client UI** (Đợt 5 có 3 panel client) + chuỗi lỗi của module trận pháp. **Đã merge vào main:** `client/src/linh-thu-ui.ts` (PR #3622) + `shared/src/tran-phap.ts` (PR #3621). `client/src/dong-phu-ui.ts` đã có từ trước.

| # | `tệp` | Phạm vi rà | Kết quả |
| --- | --- | --- | --- |
| 1 | `client/src/dong-phu-ui.ts` (B3 động phủ) | ~15 chuỗi người chơi thấy: "Động phủ" (title/aria/nút), "Mở động phủ", "Về trấn và đạt Trúc Cơ để mở. Phí mở: N Linh thạch.", "Còn thu được N luống hôm nay.", "Luống N: trống", "Thu", `herbName` fallback "Linh dược", định dạng `dongPhuWait` "X giờ YY phút" / "X phút". | **KHÔNG phát hiện.** CJK = 0; xưng hô trung tính (KHÔNG lộ "Ngươi"/"Người"); thuật ngữ khớp Từ điển ("Trúc Cơ" cảnh giới, "Linh thạch" tiền tệ, "luống"/"Linh dược"). |
| 2 | `client/src/linh-thu-ui.ts` (B4 linh thú) | ~17 chuỗi: "Linh thú" (title/aria/nút), "Cất"/"Cho theo", "Cho ăn N (có M)", `linhThuPerkText` "Nhặt giúp đồ của mình trong N px" / "+X% hồi phục·tu vi·rơi đồ", "Đang ấp N, còn Y"/"đã nở", "Đón", "Chưa có trứng linh thú trong túi để ấp.", "Ấp (N giờ)", `def.name`/`def.desc` (đã rà PART 1). | **KHÔNG phát hiện.** CJK = 0; xưng hô "mình" nhất quán; thuật ngữ khớp Từ điển. `def.name`/`def.desc` lấy từ `LINH_THU` đã sạch ở PART 1. |
| 3 | `shared/src/tran-phap.ts` (B5 trận pháp — chuỗi lỗi) | 3 chuỗi lỗi `tranPlaceDenied` (`:61` "Nơi này không đặt được trận.", `:62` "Trong trấn không đặt được trận.", `:64` "Quá gần cổng dịch chuyển."). | **KHÔNG phát hiện.** CJK = 0; câu ngắn, rõ, xưng hô trung tính. |

**Tổng PART 2:** ~35 chuỗi client UI / chuỗi lỗi Đợt 5 — **KHÔNG lỗi chính tả / xưng hô / thuật ngữ / CJK (=0 mọi tệp).**

## PART 3 — dữ liệu trận pháp name/desc (ranh giới PR #3632, sau khi #3630 merge)

> PART 2 rà chữ hiển thị client UI + chuỗi lỗi module. PART 3 rà **dữ liệu name/desc của bảng trận** — trước đây (`#3626` mở PR) `TRAN_PHAP` còn rỗng nên KHÔNG rà được; #3630 vừa merge điền 3 trận + 3 trận bàn → đủ dữ liệu rà.

| # | `tệp` | Phạm vi rà | Kết quả |
| --- | --- | --- | --- |
| 1 | `shared/src/tran-phap.ts` — `TRAN_PHAP` 3 trận | `name` + `desc` của `tu_linh` (Tụ Linh Trận), `ho_tran` (Hộ Trận), `khon_tran` (Khốn Trận). | **KHÔNG phát hiện.** CJK = 0; xưng hô trung tính (KHÔNG lộ "Ngươi"/"Người"); thuật ngữ khớp Từ điển ("trùm" = boss, "đồng đội"/"đồng môn" cùng tông, "vùng tròn" mô tả vùng hình tròn). Mô tả khớp cơ chế (`pct` 5/10/30 khớp `TRAN_PCT_MAX`, "hết hạn sau 10 phút" khớp `durationS:600`). |
| 2 | `shared/src/items.ts` — 3 trận bàn | `name` + `desc` của `tran_ban_tu_linh` (Tụ Linh Trận Bàn), `tran_ban_ho_tran` (Huyền Quy Hộ Trận), `tran_ban_khon_tran` (Thiên La Khốn Trận). | **KHÔNG phát hiện.** CJK = 0; xưng hô trung tính; thuật ngữ khớp Từ điển ("Linh thạch" tiền tệ). Tên trận bàn = tên trận + hậu tố flavor (Bàn / Huyền Quy / Thiên La) — nhất quán. Mô tả vị giác (ngọc / mai rùa / bạc lưới) KHÔNG đụng chữ cấm, KHÔNG lộ tên game khác. |

**Tổng PART 3:** 6 name + 6 desc (3 trận + 3 trận bàn) — **KHÔNG lỗi chính tả / xưng hô / thuật ngữ / CJK (=0 mọi tệp).**

## Tổng kết

- **Đã rà (PART 1 + PART 2 + PART 3):** kỳ ngộ (20 / ~134 chuỗi dữ liệu) + thế cục (5 / 10 chuỗi) + động phủ (4 linh dược, KHÔNG chữ hiển thị trong dữ liệu **+ ~15 chuỗi client UI PART 2**) + linh thú (6 loài / 12 chuỗi name+desc **+ ~17 chuỗi client UI PART 2**) + trận pháp (**3 trận + 3 trận bàn name/desc PART 3** + **3 chuỗi lỗi PART 2**).
- **Phát hiện lỗi chính tả / xưng hô / thuật ngữ / CJK:** **KHÔNG CÓ** (mọi tệp Đợt 5, kể cả client UI và dữ liệu name/desc trận pháp).
- **Gợi ý KHÔNG bắt buộc:** 1 điểm (kỳ ngộ `ky_ngo_mo_khong_dong_tuyet`: text "viên đan cướp thọ" (dòng 605) vs log "viên hoàn đan cướp thọ" (dòng 612) — cùng vật, hai cách gọi; muốn nhất quán thì dùng một tên).
- **Đính chính PART 2:** PART 1 ghi B3 "KHÔNG có chữ hiển thị" là **chưa đủ** — chỉ đúng với tệp dữ liệu; client UI `dong-phu-ui.ts` có ~15 chuỗi (đã rà, sạch).
- **Đính chính PART 3 (review A, 03:07):** PART 2 dòng số 3 ghi "bảng `TRAN_PHAP` rỗng → KHÔNG có name/desc" là **lỗi thời** — #3630 vừa merge điền 3 trận + 3 trận bàn trong `items.ts`. Đã rà name/desc đó ở PART 3 — sạch.
- **Chưa rà:** tên thảo dược trong `items.ts` (ngoài phạm vi Đợt 5 — `items.ts` là tệp chung, không phải dữ liệu Đợt 5).
- **Xử lý:** KHÔNG cần sửa `shared/` / client (docs-only). Gợi ý nhất quán để Dev E / Dev A quyết định khi nào tiện.
