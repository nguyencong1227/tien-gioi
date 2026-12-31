# Đoạt xá X2: mô phỏng Thần thức — bao lâu đạt ngưỡng phong ấn tàn hồn (mục 119, #3406)

**Mục đích:** issue #3406 (Đoạt xá X2) — đo **bao lâu thì người chơi đạt ngưỡng thần thức để mở khóa lựa chọn "phong ấn tàn hồn"** (`than_thuc >= 25`, từ `ev.tan_hon_thuc_tinh` choice 2 trong chuỗi nhẫn, xem `docs/THO_NGUYEN_NGUON.md` mục 1.4) theo từng cảnh giới, với trần ngày. Kết quả: **đánh giá sự hợp lý của hợp đồng X1 (#3405, đã merge) + đề xuất điều chỉnh nếu cần**. **CHỈ mô phỏng + tài liệu, KHÔNG đổi mã trò chơi.**

**Nguồn số liệu:** nền thần thức theo cảnh giới và trần ngày lấy từ hợp đồng X1 `shared/src/than-thuc.ts` (ĐÃ MERGE, #3405): `thanThucBase(realm) = min(60, 10 + 5 × bậc cảnh giới)`, trần ngày mỗi chỉ số `DOAT_XA_GAIN_PER_STAT = 5`, trần ngày mỗi nguồn `DOAT_XA_GAIN_PER_SOURCE = 2` (**tổng mỗi NGÀY cho một nguồn**, KHÔNG phải "+2 mỗi lần": dùng nhiều lần vẫn chỉ tới 2/ngày nguồn đó). Ngưỡng phong ấn `25` lấy từ NGUỒN VKTT (KHÔNG phải X1 hay X2 tự đặt).

**Luật cứng (QD_M3 mục 119, THIET_KE_THO_NGUYEN mục 6):** đoạt xá chỉ là kỳ ngộ; thua KHÔNG mất kiếp; KHÔNG cộng vào máu / công / tốc độ, KHÔNG tác dụng trong thách đấu / chặn đường / PK. **Chỉ số thấp vẫn thắng được đoạt xá bằng tay chơi** — lựa chọn "Đánh tàn hồn" (DX-2, combat) KHÔNG cần thần thức; thần thức chỉ mở thêm lựa chọn "phong ấn" dễ hơn.

## 1. Các hằng số đầu vào

| Hằng số | Giá trị | Nguồn |
|---|---:|---|
| Ngưỡng phong ấn tàn hồn (`THAN_THUC_SEAL`) | 25 | `ev.tan_hon_thuc_tinh` choice 2 (`docs/THO_NGUYEN_NGUON.md` 1.4) |
| Nền thần thức theo cảnh giới (X1 `thanThucBase`) | `min(60, 10 + 5 × bậc)` | `shared/src/than-thuc.ts` (#3405, ĐÃ MERGE) |
| Trần ngày mỗi chỉ số (X1 `DOAT_XA_GAIN_PER_STAT`) | 5 | `shared/src/than-thuc.ts` (#3405) |
| Trần ngày mỗi nguồn (X1 `DOAT_XA_GAIN_PER_SOURCE`) | 2 | `shared/src/than-thuc.ts` (#3405) |

**Ba nguồn cộng luyện thần** (QD_M3 mục 119 B): Đả tọa (tĩnh tọa), Thắng tàn hồn (DX-1/DX-2, hiếm), Linh dược riêng (đan dưỡng thần). Mỗi nguồn tối đa +2 **mỗi ngày** (kẹp trần chỉ số 5).

> **Hiện trạng máy chủ:** CHỈ nguồn **Thắng tàn hồn** ĐÃ nối — `gainThucHai` hiện chỉ được gọi từ `systems/ky-ngo.ts` (kỳ ngộ). **Đả tọa và Linh dược riêng CHƯA nối mã** (là đề xuất) → hôm nay người chơi chỉ có thể luyện thần thức qua thắng tàn hồn (hiếm). Các con số dưới đây mô hình hoá viễn cảnh ĐÃ nối đủ các nguồn.

## 2. Kết quả mô phỏng — ngày chơi để đạt `than_thuc >= 25`

`need` = phần bonus cần cộng thêm = max(0, 25 − nền). Mỗi ngày cộng = `min(số nguồn hiệu dụng × trần nguồn 2, trần chỉ số 5)`. Ba kịch bản: **Cày nặng** (2 nguồn thường xuyên — đả tọa + linh dược — mỗi ngày tới trần: 4/ngày; muốn đạt trần chỉ số 5 phải dùng thêm nguồn hiếm thắng tàn hồn), **Thường** (~3 mỗi ngày), **Nhẹ** (~1 mỗi ngày — người ít cày, CÓ THỂ không bao giờ đạt, và đó là bình thường vì vẫn đánh tàn hồn được).

| Cảnh giới | Nền | Cần cộng | Cày nặng | Thường | Nhẹ |
|---|---:|---:|---|---|---|
| Phàm Nhân | 10 | 15 | 4 ngày | 5 ngày | 15 ngày |
| Luyện Khí | 15 | 10 | 3 ngày | 4 ngày | 10 ngày |
| Trúc Cơ | 20 | 5 | 2 ngày | 2 ngày | 5 ngày |
| Kim Đan | 25 | 0 | ngày (nền đủ) | - | - |
| Nguyên Anh | 30 | 0 | ngày (nền đủ) | - | - |
| Hóa Thần | 35 | 0 | ngày (nền đủ) | - | - |

## 3. Đọc kết quả & đề xuất

- **Cảnh giới đã đủ nền (`need = 0`):** Kim Đan, Nguyên Anh, Hóa Thần — người chơi ở đây luôn mở khóa lựa chọn phong ấn, KHÔNG cần cày. Ngưỡng phong ấn bắt đầu đủ nền từ **Kim Đan**.
- **Cảnh giới cần cày (`need > 0`):** Phàm Nhân (nền 10, cần +15), Luyện Khí (nền 15, cần +10), Trúc Cơ (nền 20, cần +5) — cột "Cày nặng" giả sử dùng đủ 2 nguồn thường xuyên mỗi ngày tới trần (4/ngày); thực tế thường DÀI HƠN vì nguồn có tần suất giới hạn, nguồn hiếm thắng tàn hồn KHÔNG phải ngày nào cũng có, và người chơi KHÔNG cày thần thức liên tục.
- **Người chỉ số thấp (kịch bản Nhẹ):** có thể KHÔNG bao giờ đạt 25 — KHÔNG sao, vì họ luôn **đánh tàn hồn** (DX-2 combat) để thắng đoạt xá. Thần thức cao chỉ làm dễ hơn (QD_M3 mục 119 B.3).

**Đánh giá sự hợp lý của hợp đồng X1 (base `10 + 5 × bậc`):**
1. Chuỗi tàn hồn yêu cầu cảnh giới >= 1 (Luyện Khí), nên đối tượng chính là **Luyện Khí** (nền 15, cần cày 3 ngày cày nặng) và **Trúc Cơ** (nền 20, cần 2 ngày). Với base X1, cả hai đạt ngưỡng trong **2-3 ngày cày nặng** (2 nguồn thường xuyên); hợp lý: KHÔNG quá nhanh (mất ý nghĩa cày) lẫn quá chậm (ngưỡng gần như không mở khóa).
2. **Phàm Nhân** (nền 10, cần 4 ngày cày nặng) không gặp chuỗi (yêu cầu cảnh giới >= 1) — chỉ được xét làm ví dụ người chỉ số thấp nhẹ nhất.
3. Trần ngày nhỏ (mỗi nguồn +2/ngày, mỗi chỉ số tổng +5/ngày) đảm bảo KHÔNG cày trong một buổi (QD_M3 mục 119 B ràng buộc 2): ngay cả cày nặng (2 nguồn thường xuyên) cũng phải **vài ngày chơi thật** (Luyện Khí 3, Trúc Cơ 2); thực tế dài hơn khi nguồn hiếm thắng tàn hồn không thường xuyên và người chơi KHÔNG cày thần thức liên tục.
4. Thần thức **về nền khi chết kiếp** (KHÔNG giữ bonus qua kiếp, QD_M3 mục 119 B) → người chơi KHÔNG tích lũy thần thức vĩnh viễn qua nhiều kiếp.

**Đề xuất (cho A):** base X1 `10 + 5 × bậc` đã hợp lý với ngưỡng 25 — Luyện Khí/Trúc Cơ cần 2-3 ngày cày nặng (2 nguồn thường xuyên). KHÔNG cần đổi base. Nếu A muốn ngưỡng "phong ấn" khó hơn (chậm mở khóa), có thể tăng `THAN_THUC_SEAL` lên (vd 30 → Trúc Cơ cần thêm ~1 ngày) thay vì đổi base; để A chốt.

## 4. Ghi chú mô hình

- Mô hình đơn giản: bonus tích lũy theo ngày, mỗi ngày cộng = `min(số nguồn hiệu dụng × trần nguồn 2, trần chỉ số 5)` (theo `gainThucHai` thật), đếm ngày tới ngưỡng. KHÔNG gồm hiệu ứng thời gian thật (tần suất sự kiện tàn hồn, số linh dược có sẵn) — sẽ tinh chỉnh khi playtest.
- Nguồn số (nền / trần ngày) là của X1 (#3405, ĐÃ MERGE); ngưỡng phong ấn 25 là của nguồn VKTT. X2 KHÔNG đổi mã trò chơi, chỉ mô phỏng + đánh giá.
- Hợp đồng `shared/src/than-thuc.ts` (thang, hàm kẹp, trần ngày, giữ qua kiếp) là việc của X1 (#3405); file này IMPORT những hằng số đó.
- Tái sinh tài liệu: `npm run doat-xa-x2 -w server` (ghi `docs/DOAT_XA_MO_PHONG.md`).
