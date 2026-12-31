# Đoạt xá X2: mô phỏng Thần thức — bao lâu đạt ngưỡng phong ấn tàn hồn (mục 119, #3406)

**Mục đích:** issue #3406 (Đoạt xá X2) — đo **bao lâu thì người chơi đạt ngưỡng thần thức để mở khóa lựa chọn "phong ấn tàn hồn"** (`than_thuc >= 25`, từ `ev.tan_hon_thuc_tinh` choice 2 trong chuỗi nhẫn, xem `docs/THO_NGUYEN_NGUON.md` mục 1.4) theo từng cảnh giới, với trần ngày. Kết quả: **đánh giá sự hợp lý của hợp đồng X1 (#3405, đã merge) + đề xuất điều chỉnh nếu cần**. **CHỈ mô phỏng + tài liệu, KHÔNG đổi mã trò chơi.**

**Nguồn số liệu:** nền thần thức theo cảnh giới và trần ngày lấy từ hợp đồng X1 `shared/src/than-thuc.ts` (ĐÃ MERGE, #3405): `thanThucBase(realm) = min(60, 10 + 5 × bậc cảnh giới)`, trần ngày `DOAT_XA_GAIN_PER_STAT = 5` (mỗi nguồn +2). Ngưỡng phong ấn `25` lấy từ NGUỒN VKTT (KHÔNG phải X1 hay X2 tự đặt).

**Luật cứng (QD_M3 mục 119, THIET_KE_THO_NGUYEN mục 6):** đoạt xá chỉ là kỳ ngộ; thua KHÔNG mất kiếp; KHÔNG cộng vào máu / công / tốc độ, KHÔNG tác dụng trong thách đấu / chặn đường / PK. **Chỉ số thấp vẫn thắng được đoạt xá bằng tay chơi** — lựa chọn "Đánh tàn hồn" (DX-2, combat) KHÔNG cần thần thức; thần thức chỉ mở thêm lựa chọn "phong ấn" dễ hơn.

## 1. Các hằng số đầu vào

| Hằng số | Giá trị | Nguồn |
|---|---:|---|
| Ngưỡng phong ấn tàn hồn (`THAN_THUC_SEAL`) | 25 | `ev.tan_hon_thuc_tinh` choice 2 (`docs/THO_NGUYEN_NGUON.md` 1.4) |
| Nền thần thức theo cảnh giới (X1 `thanThucBase`) | `min(60, 10 + 5 × bậc)` | `shared/src/than-thuc.ts` (#3405, ĐÃ MERGE) |
| Trần ngày mỗi chỉ số (X1 `DOAT_XA_GAIN_PER_STAT`) | 5 | `shared/src/than-thuc.ts` (#3405) |
| Mỗi nguồn mỗi lần (X1 `DOAT_XA_GAIN_PER_SOURCE`) | 2 | `shared/src/than-thuc.ts` (#3405) |

**Ba nguồn cộng luyện thần** (QD_M3 mục 119 B): Đả tọa (tĩnh tọa), Thắng tàn hồn (DX-1/DX-2, hiếm), Linh dược riêng (đan dưỡng thần). Mỗi nguồn +2 mỗi lần, tần suất ĐỀ XUẤT (sẽ hiệu chỉnh theo playtest).

## 2. Kết quả mô phỏng — ngày chơi để đạt `than_thuc >= 25`

`need` = phần bonus cần cộng thêm = max(0, 25 − nền). Ba kịch bản: **Cày nặng** (mỗi ngày cộng trần `DOAT_XA_GAIN_PER_STAT = 5`), **Thường** (~3 mỗi ngày), **Nhẹ** (~1 mỗi ngày — người ít cày, CÓ THỂ không bao giờ đạt, và đó là bình thường vì vẫn đánh tàn hồn được).

| Cảnh giới | Nền | Cần cộng | Cày nặng | Thường | Nhẹ |
|---|---:|---:|---|---|---|
| Phàm Nhân | 10 | 15 | 3 ngay | 5 ngay | 15 ngay |
| Luyện Khí | 15 | 10 | 2 ngay | 4 ngay | 10 ngay |
| Trúc Cơ | 20 | 5 | 1 ngay | 2 ngay | 5 ngay |
| Kim Đan | 25 | 0 | ngay (nen du) | - | - |
| Nguyên Anh | 30 | 0 | ngay (nen du) | - | - |
| Hóa Thần | 35 | 0 | ngay (nen du) | - | - |

## 3. Đọc kết quả & đề xuất

- **Cảnh giới đã đủ nền (`need = 0`):** Kim Đan, Nguyên Anh, Hóa Thần — người chơi ở đây luôn mở khóa lựa chọn phong ấn, KHÔNG cần cày. Ngưỡng phong ấn bắt đầu đủ nền từ **Kim Đan**.
- **Cảnh giới cần cày (`need > 0`):** Phàm Nhân (nền 10, cần +15), Luyện Khí (nền 15, cần +10), Trúc Cơ (nền 20, cần +5) — số ngày ở cột "Cày nặng" là CẬN DƯỚI (giả sử cày trần ngày mỗi ngày); thực tế dài hơn vì nguồn có tần suất giới hạn và người chơi KHÔNG cày thần thức liên tục.
- **Người chỉ số thấp (kịch bản Nhẹ):** có thể KHÔNG bao giờ đạt 25 — KHÔNG sao, vì họ luôn **đánh tàn hồn** (DX-2 combat) để thắng đoạt xá. Thần thức cao chỉ làm dễ hơn (QD_M3 mục 119 B.3).

**Đánh giá sự hợp lý của hợp đồng X1 (base `10 + 5 × bậc`):**
1. Chuỗi tàn hồn yêu cầu cảnh giới >= 1 (Luyện Khí), nên đối tượng chính là **Luyện Khí** (nền 15, cần cày 2 ngày cày nặng) và **Trúc Cơ** (nền 20, cần 1 ngày). Với base X1, cả hai đạt ngưỡng trong **1-2 ngày cày nặng** — hợp lý: KHÔNG quá nhanh (mất ý nghĩa cày) lẫn quá chậm (ngưỡng gần như không mở khóa).
2. **Phàm Nhân** (nền 10, cần 3 ngày cày nặng) không gặp chuỗi (yêu cầu cảnh giới >= 1) — chỉ được xét làm ví dụ người chỉ số thấp nhẹ nhất.
3. Trần ngày `DOAT_XA_GAIN_PER_STAT = 5` với mỗi nguồn +2 đảm bảo KHÔNG thành việc cày (QD_M3 mục 119 B ràng buộc 2): đạt ngưỡng phải mất nhiều ngày chơi thật.
4. Thần thức **về nền khi chết kiếp** (KHÔNG giữ bonus qua kiếp, QD_M3 mục 119 B) → người chơi KHÔNG tích lũy thần thức vĩnh viễn qua nhiều kiếp.

**Đề xuất (cho A):** base X1 `10 + 5 × bậc` đã hợp lý với ngưỡng 25 — Luyện Khí/Trúc Cơ cần 1-2 ngày cày nặng. KHÔNG cần đổi base. Nếu A muốn ngưỡng "phong ấn" khó hơn (chậm mở khóa), có thể tăng `THAN_THUC_SEAL` lên (vd 30 → Trúc Cơ cần thêm 1 ngày) thay vì đổi base; để A chốt.

## 4. Ghi chú mô hình

- Mô hình đơn giản: bonus tích lũy theo ngày, mỗi ngày cộng theo kịch bản chơi, đếm ngày tới ngưỡng. KHÔNG gồm hiệu ứng thời gian thật (tần suất sự kiện tàn hồn, số linh dược có sẵn) — sẽ tinh chỉnh khi playtest.
- Nguồn số (nền / trần ngày) là của X1 (#3405, ĐÃ MERGE); ngưỡng phong ấn 25 là của nguồn VKTT. X2 KHÔNG đổi mã trò chơi, chỉ mô phỏng + đánh giá.
- Hợp đồng `shared/src/than-thuc.ts` (thang, hàm kẹp, trần ngày, giữ qua kiếp) là việc của X1 (#3405); file này IMPORT những hằng số đó.
- Tái sinh tài liệu: `npm run doat-xa-x2 -w server` (ghi `docs/DOAT_XA_MO_PHONG.md`).
