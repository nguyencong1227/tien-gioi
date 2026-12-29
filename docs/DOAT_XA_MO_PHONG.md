# Đoạt xá X2: mô phỏng Thần thức — bao lâu đạt ngưỡng phong ấn tàn hồn (mục 119, #3406)

**Mục đích:** issue #3406 (Đoạt xá X2) — đo **bao lâu thì người chơi đạt ngưỡng thần thức để mở khóa lựa chọn "phong ấn tàn hồn"** (`than_thuc >= 25`, từ `ev.tan_hon_thuc_tinh` choice 2 trong chuỗi nhẫn, xem `docs/THO_NGUYEN_NGUON.md` mục 1.4) theo từng cảnh giới, với trần ngày. Kết quả: **đề xuất số cho nền và nguồn cộng** để A chốt hợp đồng `shared/src/than-thuc.ts` (X1, #3405). **CHỈ mô phỏng + tài liệu, KHÔNG đổi mã trò chơi.**

**Luật cứng (QD_M3 mục 119, THIET_KE_THO_NGUYEN mục 6):** đoạt xá chỉ là kỳ ngộ; thua KHÔNG mất kiếp; KHÔNG cộng vào máu / công / tốc độ, KHÔNG tác dụng trong thách đấu / chặn đường / PK. **Chỉ số thấp vẫn thắng được đoạt xá bằng tay chơi** — lựa chọn "Đánh tàn hồn" (DX-2, combat) KHÔNG cần thần thức; thần thức chỉ mở thêm lựa chọn "phong ấn" dễ hơn.

## 1. Các hằng số đầu vào (ĐỀ XUẤT — A/D chỉnh sau)

| Hằng số | Giá trị | Nguồn |
|---|---:|---|
| Ngưỡng phong ấn tàn hồn (`THAN_THUC_SEAL`) | 25 | `ev.tan_hon_thuc_tinh` choice 2 (`docs/THO_NGUYEN_NGUON.md` 1.4) |
| Thang thần thức | 0–100 | QD_M3 mục 119 B |
| Trần ngày mỗi chỉ số (`DAILY_CAP`) | 5 | QD_M3 mục 119 B ràng buộc 2; body #3405 |
| Mỗi nguồn mỗi lần (`SOURCE_STEP`) | 2 | body #3405 ("mỗi nguồn +2") |
| Nền theo cảnh giới (`BASE_THAN_THUC`) | 5 / 10 / 15 / 20 / 25 / 28 | QD_M3 mục 119 B ("nền theo cảnh giới") — ĐỀ XUẤT |

**Ba nguồn cộng luyện thần** (QD_M3 mục 119 B): Đả tọa (tĩnh tọa), Thắng tàn hồn (DX-1/DX-2, hiếm), Linh dược riêng (đan dưỡng thần). Mỗi nguồn +2 mỗi lần, tần suất ĐỀ XUẤT (sẽ hiệu chỉnh theo playtest).

## 2. Kết quả mô phỏng — ngày chơi để đạt `than_thuc >= 25`

`need` = phần bonus cần cộng thêm = max(0, 25 − nền). Ba kịch bản: **Cày nặng** (mỗi ngày cộng trần `DAILY_CAP = 5`), **Thường** (~3 mỗi ngày), **Nhẹ** (~1 mỗi ngày — người ít cày, CÓ THỂ không bao giờ đạt, và đó là bình thường vì vẫn đánh tàn hồn được).

| Cảnh giới | Nền | Cần cộng | Cày nặng | Thường | Nhẹ |
|---|---:|---:|---|---|---|
| Phàm Nhân | 5 | 20 | 4 ngày | 7 ngày | 20 ngày |
| Luyện Khí | 10 | 15 | 3 ngày | 5 ngày | 15 ngày |
| Trúc Cơ | 15 | 10 | 2 ngày | 4 ngày | 10 ngày |
| Kim Đan | 20 | 5 | 1 ngày | 2 ngày | 5 ngày |
| Nguyên Anh | 25 | 0 | ngay (nền đủ) | — | — |
| Hóa Thần | 28 | 0 | ngay (nền đủ) | — | — |

## 3. Đọc kết quả & đề xuất

- **Cảnh giới đã đủ nền (`need = 0`):** Nguyên Anh, Hóa Thần — người chơi ở đây luôn mở khóa lựa chọn phong ấn, KHÔNG cần cày.
- **Cảnh giới cần cày (`need > 0`):** Phàm Nhân (nền 5, cần +20), Luyện Khí (nền 10, cần +15), Trúc Cơ (nền 15, cần +10), Kim Đan (nền 20, cần +5) — số ngày ở cột "Cày nặng" là CẬN DƯỚI (giả sử cày trần ngày mỗi ngày); thực tế dài hơn vì nguồn có tần suất giới hạn và người chơi KHÔNG cày thần thức liên tục.
- **Người chỉ số thấp (kịch bản Nhẹ):** có thể KHÔNG bao giờ đạt 25 — KHÔNG sao, vì họ luôn **đánh tàn hồn** (DX-2 combat) để thắng đoạt xá. Thần thức cao chỉ làm dễ hơn (QD_M3 mục 119 B.3).

**Đề xuất điều chỉnh (cho A chốt hợp đồng X1):**
1. Nền theo cảnh giới nên để người **Luyện Khí / Trúc Cơ** (đối tượng chính của chuỗi tàn hồn, requires cảnh giới >= 1) cần cày vừa phải (vài ngày cày nặng) — KHÔNG quá nhanh (mất ý nghĩa cày) lẫn quá chậm (ngưỡng gần như không mở khóa).
2. Trần ngày `DAILY_CAP = 5` với mỗi nguồn +2 đảm bảo KHÔNG thành việc cày (QD_M3 mục 119 B ràng buộc 2): đạt ngưỡng phải mất nhiều ngày chơi thật.
3. Thần thức **về nền khi chết kiếp** (không giữ bonus qua kiếp, QD_M3 mục 119 B) → người chơi KHÔNG tích luyỹ thần thức vĩnh viễn qua nhiều kiếp.

## 4. Ghi chú mô hình

- Mô hình đơn giản: bonus tích lũy theo ngày, mỗi ngày cộng theo kịch bản chơi, đếm ngày tới ngưỡng. KHÔNG gồm hiệu ứng thời gian thật (tần suất sự kiện tàn hồn, số linh dược có sẵn) — sẽ tinh chỉnh khi X1 hợp đồng có thật.
- Số nền / nguồn / trần ngày là ĐỀ XUẤT khởi điểm (QD_M3 mục 119 B: "con số là khởi điểm, A và D được chỉnh sau khi mô phỏng"); A chốt hợp đồng `shared/src/than-thuc.ts` (X1) rồi D tinh chỉnh lại nếu cần.
- Hợp đồng `shared/src/than-thuc.ts` (thang, hàm kẹp, trần ngày, giữ qua kiếp) là việc của X1 (#3405); file này KHÔNG import hợp đồng đó.
- Tái sinh tài liệu: `npm run doat-xa-x2 -w server` (ghi `docs/DOAT_XA_MO_PHONG.md`).
