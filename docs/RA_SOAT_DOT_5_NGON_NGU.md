# Rà soát ngôn ngữ chữ người chơi thấy — Đợt 5 (issue #3623, Refs #3423)

> **Phạm vi:** kỳ ngộ, thế cục, động phủ, linh thú, trận pháp (mục 121 B1–B5).
> **Sản phẩm:** báo cáo phát hiện, mỗi mục ghi `tệp:dòng`, câu hiện tại, câu đề xuất, lý do. **KHÔNG sửa mã / dữ liệu trong PR này** (docs-only).
> **Đã đọc:** kỳ ngộ (B1) — 20 sự kiện / ~134 chuỗi hiển thị (title + text + label + log + fail.log). Thế cục (B2) — 5 sự kiện. Động phủ (B3) — 4 linh dược (chỉ `itemId`, KHÔNG chữ hiển thị). Linh thú (B4) + Trận pháp (B5) — **chưa có dữ liệu** (chờ Dev E #3621 / #3622), KHÔNG rà được.
> **Kiểm chứng:** CJK = 0 trong mọi tệp Đợt 5; thuật ngữ đối chiếu `docs/TU_DIEN_TIEN_GIOI.md` nhất quán; xưng hô "Ngươi" nhất quán.

## B1. Kỳ ngộ (`shared/src/ky-ngo-data.ts`, 20 sự kiện)

| # | `tệp:dòng` | Câu hiện tại | Câu đề xuất | Lý do |
| --- | --- | --- | --- | --- |
| 1 | `ky-ngo-data.ts:478` | `text: "…luyện xong viên đan cướp thọ trời, chưa kịp uống…"`, `id: ky_ngo_mo_khong_dong_tuyet` | `text: "…luyện xong viên đàn cướp thọ trời, chưa kịp uống…"` | **Chính tả:** "viên đan" sai — viên thuốc tròn gọi là **viên đàn** (đàn = viên thuốc). "đan" chỉ lò đan / dược phẩm nói chung, KHÔNG dùng cho "viên". Đây là lỗi chính tả thuần. |
| 2 | `ky-ngo-data.ts:556` | `log: "…lấy được viên hoàn đan cướp thọ trong hộp…"`, `id: ky_ngo_mo_khong_dong_tuyet` | `log: "…lấy được viên đàn cướp thọ trong hộp…"` (hoặc `hoàn đan` ở CẢ text + log) | **Không khớp text↔log:** cùng một vật, `text` (dòng 478) ghi "viên **đan** cướp thọ" nhưng `log` (dòng 556) ghi "viên **hoàn đan** cướp thọ". Cần ONE name cho cùng vật. Đề xuất dùng "viên đàn cướp thọ" ở cả hai (nhất quán + đúng chính tả). |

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
| — | — | — | — | **KHÔNG có chữ hiển thị để rà.** `LINH_DUOC` chỉ chứa `id` / `itemId` / số (`seedCost` / `growHours` / `qty`). Chữ hiển thị (tên thảo dược "Nấm Chi Đỏ"…) ở `items.ts` (`name`), KHÔNG thuộc tệp này. (Nếu muốn rà tên thảo dược, cần mở rộng phạm vi sang `items.ts`.) |

## B4. Linh thú + B5. Trận pháp

**Chưa có dữ liệu** — `LINH_THU` (#3621, Dev E) và `recipes/tran_phap` (#3599, B5) chưa vào `shared/src/`. KHÔNG thể rà. Chờ Dev E xong thì rà lượt sau.

## Tổng kết

- **Đã rà:** kỳ ngộ (20 / ~134 chuỗi) + thế cục (5 / 10 chuỗi) + động phủ (4 linh dược, KHÔNG chữ hiển thị).
- **Phát hiện:** **2 điểm** (cả hai ở cùng sự kiện `ky_ngo_mo_khong_dong_tuyet`): (1) chính tả "viên đan" → "viên đàn"; (2) text↔log không khớp tên vật ("đan cướp thọ" vs "hoàn đan cướp thọ").
- **Chưa rà:** linh thú (B4) + trận pháp (B5) — KHÔNG có dữ liệu.
- **Đề xuất xử lý:** 2 phát hiện là lỗi nhỏ, có thể gộp sửa trong một PR docs-only (hoặc PR dữ liệu nhỏ nếu muốn đổi `text`/`log`) — để Dev A / Dev E quyết định ai sửa (vì đụng `shared/src/`, KHÔNG phải docs-only).
