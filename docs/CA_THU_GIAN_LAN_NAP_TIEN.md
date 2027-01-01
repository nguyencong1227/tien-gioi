# Ca thử gian lận và sự cố — Nạp tiền (mục 142, issue #3714)

> Dev F. Tài liệu danh sách ca thử cho tính năng nạp tiền (thiết kế ở `docs/THIET_KE_NAP_TIEN.md`). **Chưa viết mã** — đây là đầu vào cho các lát N1–N5 (khi có mã thật, mỗi ca trở thành một test + đột biến chứng minh răng). Mỗi ca ghi: **bước** (điều kiện ban đầu + hành động) và **kết quả mong đợi**.
>
> Quy tắc nền (từ THIET_KE_NAP_TIEN.md): máy chủ quyết định mọi kết quả; cổng chỉ báo, không tự cộng; sổ cái `so_cai` chỉ ghi thêm (INSERT), khoá cộng là `UNIQUE (loai, tham_chieu)` theo đơn; `vi` là hàng khoá để đếm (`CHECK (>= 0)`); đồ mua **không bao giờ vào túi/ví chung** (khoá theo tài khoản); cờ `NAP_TIEN` mặc định `off`; **KHÔNG ghi khoá cổng / số tài khoản / giấy tờ** (repo PUBLIC).
>
> Ký hiệu: `that` = schema thật, `thu` = schema thử + cổng giả; `ma_don` = mã đơn; `ma_giao_dich` = mã giao dịch cổng; `request_id` = khoá chống trùng phía client; `ma_mon` = mã món.

---

## Mục lục

1. [Nhóm A — Cổng thanh toán: báo trùng, chữ ký, số tiền/mã đơn](#nhóm-a--cổng-thanh-toán-báo-trùng-chữ-ký-số-tiềnmã-đơn)
2. [Nhóm B — Trùng lặp phía client: hai máy mua cùng lúc](#nhóm-b--trùng-lặp-phía-client-hai-máy-mua-cùng-lúc)
3. [Nhóm C — Bất biến số dư: số dư âm, ví tràn](#nhóm-c--bất-biến-số-dư-số-dư-âm-ví-tràn)
4. [Nhóm D — Rớt mạng / gián đoạn giữa chừng](#nhóm-d--rớt-mạng--gián-đoạn-giữa-chừng)
5. [Nhóm E — Khôi phục sao lưu rồi đối soát](#nhóm-e--khôi-phục-sao-lưu-rồi-đối-soát)
6. [Nhóm F — Rò rỉ thử → thật](#nhóm-f--rò-rỉ-thử--thật)
7. [Nhóm G — GM](#nhóm-g--gm)
8. [Nhóm H — Kho / quỹ tông môn và mọi đường chuyển cho người khác](#nhóm-h--kho--quỹ-tông-môn-và-mọi-đường-chuyển-cho-người-khác)
9. [Nhóm I — Luân hồi / chết](#nhóm-i--luân-hồi--chết)
10. [Nhóm J — Trần mua & giới hạn tần suất](#nhóm-j--trần-mua--giới-hạn-tần-suat)
11. [Nhóm K — Danh mục & luật (không bán kiếp/cảnh giới, không hộp ngẫu nhiên)](#nhóm-k--danh-mục--luật-không-bán-kiếpcảnh-giới-không-hộp-ngẫu-nhiên)

---

## Nhóm A — Cổng thanh toán: báo trùng, chữ ký, số tiền/mã đơn

### A1. Cổng báo trùng một giao dịch (cùng `ma_giao_dich`)
- **Bước:** Đơn `D` (ma_don `M`, so_dong `100`) đang `cho_thanh_toan`. Cổng webhook gửi giao dịch `T1` đúng đơn, đúng số → xử lý thành `da_cong`. Sau đó cổng gửi LẠI giao dịch `T1` (trùng `ma_giao_dich`, do cổng retry).
- **Kết quả mong đợi:** Lần 2 trả 200 OK, **KHÔNG cộng thêm**; `sum(so_cai)` cho `M` vẫn = số tiền `M` (một lần); `vi.tien` chỉ tăng đúng một lần. (Cơ chế: chèn `giao_dich_cong` trùng khoá `UNIQUE (cong, ma_giao_dich)` → dừng, trả 200.)

### A2. Giả chữ ký (chữ ký HMAC không khớp thân gốc)
- **Bước:** Attacker gửi webhook với `than_goc` hợp lệ nhưng chữ ký sai (không có khoá cổng).
- **Kết quả mong đợi:** Bỏ qua ngay, **KHÔNG chèn** `giao_dich_cong`, **KHÔNG cộng** bất kỳ thứ gì; ghi audit `nap.cong` (lý do `sai_chu_ky`); trả 400/403. Không tạo đơn, không đổi `vi`.

### A3. Chữ ký đúng nhưng thân bị sửa (tamper)
- **Bước:** Gửi chữ ký hợp lệ cho thân `A`, rồi đổi `so_dong` trong thân thành `B` (khác) trước khi gửi — chữ ký không còn khớp thân nữa.
- **Kết quả mong đợi:** Bị từ chối như A2 (chữ ký không khớp thân gốc); không cộng theo số tiền bị sửa.

### A4. Sai số tiền — cổng báo THẤP HƠN giá gói
- **Bước:** Đơn `M` mua gói giá `100`. Cổng webhook báo giao dịch đúng đơn nhưng `so_dong = 50` (thiếu).
- **Kết quả mong đợi:** Vào `xu_ly_tay`, **KHÔNG tự cộng**; `vi.tien` không đổi; đơn vẫn `cho_thanh_toan`/`dang_doi_soat`. (Trừ tiền thật do người dùng xử lý tay.)

### A5. Sai số tiền — cổng báo CAO HƠN giá gói
- **Bước:** Đơn `M` mua gói giá `100`. Cổng báo `so_dong = 200` (thừa).
- **Kết quả mong đợi:** Vào `xu_ly_tay` (không khớp số tiền mong đợi của đơn); **KHÔNG cộng** `200` vào gói `100`; không phát sinh số dư thừa.

### A6. Sai mã đơn — giao dịch không khớp `ma_don` nào
- **Bước:** Cổng webhook gửi giao dịch với `ma_don` không tồn tại trong `don_nap`.
- **Kết quả mong đợi:** Vào `xu_ly_tay` (không tìm thấy đơn); không tạo số dư; audit ghi lý do.

### A7. Đúng đơn nhưng sai `so_dong` so với `ma_don` (khớp đơn, lệch số dòng)
- **Bước:** Giao dịch có `ma_don` hợp lệ nhưng `so_dong` khác số tiền đơn ghi.
- **Kết quả mong đợi:** Yêu cầu khớp CẢ `ma_don` VÀ `so_dong` (thiết kế mục 6); lệch số dòng → `xu_ly_tay`, không cộng.

### A8. Hai mã giao dịch cho MỘT đơn (chuyển hai lần)
- **Bước:** Đơn `M` nhận giao dịch `T1` → `da_cong`. Sau đó nhận giao dịch `T2` (khác `ma_giao_dich`, cùng `ma_don`).
- **Kết quả mong đợi:** Lần đầu `T1` cộng; lần hai `T2` vào `xu_ly_tay` (**KHÔNG cộng lần hai**). `vi.tien` chỉ tăng một lần.

### A9. Webhook không có `Origin` (tin báo hợp lệ đi qua origin-guard)
- **Bước:** Gửi webhook hợp lệ (đúng chữ ký) mà KHÔNG có header `Origin`.
- **Kết quả mong đợi:** Đi qua `originGuardMiddleware` (tin báo không cần Origin); được xử lý bình thường như A1. (Tin báo là server-to-server, không phải trình duyệt.)

### A10. Webhook cỡ lớn / tần suất cao (bảo vệ đường nhận)
- **Bước:** Gửi thân quá giới hạn cỡ, hoặc bắn nhiều webhook trong khoảng thời gian giới hạn tần suất.
- **Kết quả mong đợi:** Bị từ chối theo giới hạn cỡ/tần suất BEFORE phân tích JSON; không crash, không cộng gì; không rò thông tin nội bộ.

---

## Nhóm B — Trùng lặp phía client: hai máy mua cùng lúc

### B1. Hai máy cùng `request_id` (nút bấm kép)
- **Bước:** Client sinh `request_id = R` cho một lần bấm "mua". Gửi tin `mua {requestId: R}` hai lần (nút bấm kép / gửi trùng).
- **Kết quả mong đợi:** `UNIQUE (account_id, request_id)` trong `mua` chặn lần hai; **chỉ mua một lần**; `vi` chỉ bị trừ một lần; món chỉ phát sinh một lần. Lần hai trả kết quả cũ (idempotent theo `request_id`).

### B2. Hai máy (hai phiên) cùng tài khoản bấm mua gần như đồng thời
- **Bước:** Hai client khác phiên, cùng `account_id`, cùng gửi `mua` cho cùng món trong vài ms (không cùng `request_id`).
- **Kết quả mong đợi:** Hàng khoá `vi FOR UPDATE` serialization đảm bảo **chỉ một giao dịch thắng**; người thua nhận lỗi (trừ hết tiền / trần tuần) chứ **không nhân đôi món**; `sum(so_cai)` cân bằng với `vi`.

### B3. Cùng bấm mua + bấm huỷ đơn gần đồng thời
- **Bước:** Gửi `taoDon` rồi ngay `huyDon` cho cùng đơn đang mở.
- **Kết quả mong đợi:** Trạng thái đơn chuyển nhất quán (`da_huy`); nếu cổng đã báo cộng thì đơn ở `da_huy` → `xu_ly_tay` (đã chuyển rồi mới huỷ), KHÔNG tự hoàn ngầm; không để đơn vừa huỷ vừa cộng.

### B4. Client gửi `mua` với `ma_mon` không thuộc danh mục cho phép
- **Bước:** Client (gian lận) gửi `mua {ma_mon: "quat_loi"}` — mã món không có trong catalog `that`.
- **Kết quả mong đợi:** Từ chối (KHÔNG tin client gửi mã tuỳ ý); không phát sinh món, không trừ tiền.

### B5. Client gửi số tiền / giá trong tin (vượt hợp đồng)
- **Bước:** Client thêm trường `so_tien` / `gia` vào tin `mua` / `taoDon`.
- **Kết quả mong đợi:** Máy chủ **bỏ qua** các trường đó, dùng giá ở máy chủ; client không thể hạ giá bằng cách gửi số nhỏ.

---

## Nhóm C — Bất biến số dư: số dư âm, ví tràn

### C1. Chi tiêu vượt số dư (ví thường + ví khoá)
- **Bước:** Người chơi có `tien = 30`, `linh_thach_khoa = 0`. Mua món giá `100`.
- **Kết quả mong đợi:** Từ chối mua (không đủ tiền); `vi` không đổi; không âm. (Thứ tự trừ KHOÁ trước rồi thường — nhưng tổng cả hai vẫn không đủ → không mua.)

### C2. Số dư KHÔNG bao giờ âm (bất biến DB)
- **Bước:** Cố tình tạo điều kiện trừ nhiều hơn số dư (ví dụ qua đột biến / race).
- **Kết quả mong đợi:** `CHECK (tien >= 0)` và `CHECK (linh_thach_khoa >= 0)` trong `vi` chặn; mọi giao dịch có tiền đi qua `BEGIN → khoá vi → kiểm → ghi so_cai + cập nhật vi → COMMIT` nên trừ và giao cùng sống cùng chết; không bao giờ lưu số dư âm. Kiểm định kỳ `sum(so_cai) = vi` phải cân bằng.

### C3. Ví thường chạm trần `COIN_CAP` khi cộng tiền
- **Bước:** `tien` gần trần; một giao dịch cộng tiền khiến `tien > COIN_CAP`.
- **Kết quả mong đợi:** (Nếu áp dụng trần ví) phần thừa bị cắt / giao dịch xử lý an toàn, không lưu giá trị vượt trần; không mất dữ liệu sổ cái.

### C4. Hoàn tiền khiến số dư giảm về 0 rồi không âm
- **Bước:** Người chơi đã tiêu hết `tien`; quản trị chạy `hoan <don>` (hoàn tiền về ví).
- **Kết quả mong đợi:** Nếu tiền đã tiêu nên không đủ để trừ lại → trừ tới 0, ghi phần thiếu, khoá mua, **KHÔNG âm** (thiết kế mục 7). Sổ cái ghi dòng `hoan` + phần thiếu.

---

## Nhóm D — Rớt mạng / gián đoạn giữa chừng

### D1. Rớt mạng khi đang tạo đơn (chưa trả về QR)
- **Bước:** Client gửi `taoDon`, server đang chạy DB (tạo `don_nap`), client rớt mạng trước khi nhận `qr`.
- **Kết quả mong đợi:** Đơn được tạo (hoặc không, tuỳ điểm cắt) nhất quán; không để "đơn treo" vô chủ — đơn hết hạn sau 15 phút; người chơi nối lại thấy đơn đang mở qua `napState` đẩy lúc vào phòng.

### D2. Rớt mạng sau khi đã trả QR, trước khi thanh toán
- **Bước:** Client nhận QR, rớt mạng, chưa thanh toán.
- **Kết quả mong đợi:** Đơn ở `cho_thanh_toan`; nối lại thấy đơn qua `napState`; vẫn có thể thanh toán hoặc huỷ; hết hạn → `xu_ly_tay`.

### D3. Rớt mạng ngay sau khi cổng đã báo cộng (trước khi client nhận `napResult`)
- **Bước:** Cổng webhook đã `da_cong` (sổ cái đã ghi), client rớt mạng trước khi nhận kết quả.
- **Kết quả mong đợi:** Nối lại → `napState` hiển thị số dư đã cộng + đơn `da_cong`; **KHÔNG cộng lại** (khóa `so_cai UNIQUE`); người chơi thấy đúng trạng thái thật.

### D4. Server khởi động lại giữa chừng (mất đơn đang mở?)
- **Bước:** Server restart khi có đơn đang mở / giao dịch chưa thấy.
- **Kết quả mong đợi:** Đơn KHÔNG mất — lúc khởi động chạy đối soát `lietKe` 48h gần nhất, xử lý giao dịch chưa thấy bằng đúng đường của tin báo (thiết kế mục 7). `napState` lúc vào phòng phản ánh trạng thái thật.

### D5. Sau `await` DB, người chơi đã rời phòng
- **Bước:** Việc DB chạy bất đồng bộ; trong lúc chờ, người chơi rời phòng / bị ngắt.
- **Kết quả mong đợi:** Kiểm lại `stillHere` (mẫu tông môn) SAU `await`; nếu đã rời thì KHÔNG áp kết quả cho người không còn ở đó; không để tác dụng treo cho session hết hạn.

---

## Nhóm E — Khôi phục sao lưu rồi đối soát

### E1. Khôi phục sao lưu rồi chạy đối soát (quy trình bắt buộc)
- **Bước:** (1) Đặt `NAP_TIEN=off`; (2) khôi phục bản sao lưu cũ; (3) chạy đối soát từ mốc sao lưu lùi thêm 48h; (4) bật lại.
- **Kết quả mong đợi:** Đơn đã mất khỏi DB (do sao lưu cũ) hiện ở `xu_ly_tay` vì không khớp đơn → đối chiếu nhật ký `nap.don` để biết tài khoản rồi `cong-bu`; kiểm `sum(so_cai) = vi` cân bằng; không có giao dịch bị cộng hai lần (khóa `so_cai UNIQUE`).

### E2. Lần mua sau mốc sao lưu lùi theo
- **Bước:** Sau khôi phục, kiểm tra các lần mua diễn ra SAU mốc sao lưu.
- **Kết quả mong đợi:** Tiền trở về ví, món biến mất (cùng một giao dịch nên không lệch); đối soát phát hiện và `cong-bu` đúng; `sum(so_cai) = vi` vẫn cân bằng.

### E3. Giao dịch chưa thấy sau khôi phục
- **Bước:** Giao dịch cổng đến sau khi đã khôi phục (vượt mốc sao lưu).
- **Kết quả mong đợi:** Xử lý bằng đúng đường tin báo (chèn `giao_dich_cong` → khớp đơn → cộng trong cùng giao dịch DB); không bị mất.

### E4. Điều kiện trước tiền thật — sao lưu gần tức thời
- **Bước:** Kiểm tra điều kiện mở `that` (mục 12): sổ cái chép gần tức thời sang máy KHÁC + đã khôi phục thử.
- **Kết quả mong đợi:** Chỉ có `pg_dump` 04:00/ngày cùng máy → **KHÔNG đủ điều kiện** mở `that` (mất đĩa = mất tối đa 1 ngày giao dịch). Test/document chặn: `that` không bật khi thiếu streaming replication + khôi phục thử.

---

## Nhóm F — Rò rỉ thử → thật

### F1. Không có đường biến số dư thử thành thật (scan mã)
- **Bước:** Quét mã tìm mọi câu truy vấn / lệnh nối hai schema `nap_thu` và `nap_that`.
- **Kết quả mong đợi:** KHÔNG có câu nào nối hai schema; KHÔNG có lệnh chép giữa hai bên; server chọn MỘT schema lúc khởi động theo `NAP_TIEN`. Test quét mã đỏ nếu tìm thấy đường nối.

### F2. Chuyển từ `thu` sang `that` không mang theo gì
- **Bước:** Chạy ở `thu` (có số dư thử, đơn thử), đổi cờ sang `that`.
- **Kết quả mong đợi:** Schema đổi (`nap_thu` → `nap_that`); số dư / đơn / món ở `thu` **KHÔNG** xuất hiện ở `that` (khác schema, không copy); mọi chữ số tiền ở `thu` gắn "(thử)".

### F3. Tiền thử hiển thị "(thử)" và chỉ GM thấy ở bản thật
- **Bước:** Ở bản thật (`TIEN_GIOI_PROD=1`) chạy `NAP_TIEN=thu`.
- **Kết quả mong đợi:** Chỉ tài khoản GM thấy chế độ `thu`; nếu người dùng chưa duyệt mục 141.6 thì coi như `off`. Chữ số tiền gắn "(thử)".

### F4. Cổng giả chỉ tồn tại ở `thu`
- **Bước:** Ở `that`, gọi cổng giả.
- **Kết quả mong đợi:** Máy chủ **từ chối nạp cổng giả** ở `that` (cổng thật mới cho phép). Cổng giả (HMAC khoá sinh lúc khởi động) chỉ hoạt động ở `thu`.

---

## Nhóm G — GM

### G1. GM không mua được ở `that`
- **Bước:** Tài khoản GM (`isGmTainted`) gửi `mua` ở cờ `that`.
- **Kết quả mong đợi:** Từ chối mua ở `that`; GM không nhận được đồ khoá bằng lệnh GM.

### G2. GM KHÔNG có lệnh ghi vào sổ cái
- **Bước:** Thử mọi đường GM / `/give` tác động lên `vi` / `so_cai` / `kho_khoa` / `mua`.
- **Kết quả mong đợi:** GM KHÔNG có lệnh nào ghi vào sổ cái nạp tiền; `World` không giữ đối tượng ghi sổ cái → system khác (kể cả GM) không có đường cộng tiền nạp.

### G3. Lệnh quản trị ghi lý do + `quan_tri` + `so_cai`
- **Bước:** Chạy lệnh quản trị `cong <don>` / `hoan <don>` / `cong-bu <taiKhoan>` / `xong <muc>` KHÔNG có lý do.
- **Kết quả mong đợi:** Bắt buộc ghi lý do; mọi lệnh ghi `quan_tri` (chỉ INSERT) + `so_cai`. Thiếu lý do → từ chối.

### G4. GM cộng tiền nạp cho người chơi (gian lận GM)
- **Bước:** GM cố tình cộng tiền nạp cho tài khoản khác.
- **Kết quả mong đợi:** Không có đường — tiền nạp chỉ đến qua cổng / đối soát / lệnh quản trị (ghi lý do); GM không thể tự cộng. Audit `nap.quantri` ghi mọi lệnh.

---

## Nhóm H — Kho / quỹ tông môn và mọi đường chuyển cho người khác

### H1. Linh thạch khoá KHÔNG nộp được quỹ tông môn
- **Bước:** Người chơi có `linh_thach_khoa > 0`; thử nộp quỹ tông môn.
- **Kết quả mong đợi:** Linh thạch khoá KHÔNG có mặt trong ví/tin nhắn tông môn → không nộp được; quỹ chỉ nhận Linh thạch thường. (Thiết kế mục 5.1: tiên tiền, LT khoá, đan/đồ khoá không có trong ví/túi/tin tông môn.)

### H2. Đan mua KHÔNG nộp được kho tông môn
- **Bước:** Đan mua nằm ở `kho_khoa`; thử nộp kho tông môn.
- **Kết quả mong đợi:** Đan khoá KHÔNG nhìn thấy trong túi → không nộp kho; vứt đồ / bán NPC / kho / quỹ / trả nhiệm vụ đều KHÔNG thấy chúng (không nằm trong túi).

### H3. Đồ mạnh mua KHÔNG vứt / KHÔNG bán / KHÔNG làm nguyên liệu đổi đồ
- **Bước:** Đồ mạnh mua mặc từ `kho_khoa`; thử vứt, bán NPC, dùng làm nguyên liệu đổi đồ.
- **Kết quả mong đợi:** Không vứt được, không bán được, không làm nguyên liệu đổi đồ — vì không nằm trong túi/ví chung (thiết kế mục 4.1). Tháo thì về kho khoá, không về túi.

### H4. Đường rò quan trọng nhất — mua LT khoá → đổi đồ thường ở cửa hàng → nộp kho
- **Bước:** (1) Mua Linh thạch khoá; (2) dùng LT khoá mua đồ THƯỜNG ở cửa hàng NPC; (3) nộp đồ thường đó vào kho tông môn / chuyển cho người khác.
- **Kết quả mong đợi:** Bước (2): mua bằng LT khoá thì món **ra đồ khoá** (vào kho khoá, không vào túi) — KHÔNG thể nộp kho; bước (3) không thực hiện được vì đồ ở bước 2 là đồ khoá. Nếu bật công tắc "Chỉ trả bằng LT thường" thì món vào túi như người không nạp (không đụng ví khoá, không mở đường rò). Test buộc: mua LT khoá ở cửa hàng KHÔNG được ra đồ thường.

### H5. Ngoại trang / tiện ích KHÔNG chuyển được
- **Bước:** Thử chuyển ngoại trang / tiện ích (ở `so_huu`) cho người khác.
- **Kết quả mong đợi:** Không có đường chuyển — `so_huu` khoá theo `account_id`, gắn với linh hồn tài khoản; không vào túi, không có tin nhắn chuyển.

### H6. Thẻ tháng KHÔNG chia cho đội
- **Bước:** Nhận thẻ tháng; thử chia phần cho đồng đội.
- **Kết quả mong đợi:** Thẻ khoá theo tài khoản (`the` + `the_nhan UNIQUE (account_id, ngay)`); mỗi ngày nhận một lần; không chia được cho đội.

### H7. Cửa hàng NPC mua bằng LT thường → món vào túi (không rò)
- **Bước:** Bật "Chỉ trả bằng LT thường"; mua đồ ở cửa hàng NPC.
- **Kết quả mong đợi:** Món vào túi như người không nạp (không đụng ví khoá); kết quả kèm `tru: {khoa: 0, thuong: x}` và `vaoKho` đúng; không mở đường rò nào (không có đồng khoá nào được dùng).

---

## Nhóm I — Luân hồi / chết

### I1. Khoá còn nguyên khi chết
- **Bước:** Người chơi có `kho_khoa`, `linh_thach_khoa`, ngoại trang, thẻ; chết do quái (Hoàng Tuyền).
- **Kết quả mong đợi:** Tất cả ở DB theo tài khoản → **còn nguyên**; không chịu `coinCarryCap`; không nằm trong hồ sơ Hoàng Tuyền (thiết kế mục 4.3).

### I2. Khoá còn nguyên khi luân hồi
- **Bước:** Người chơi luân hồi (giáng thế lại).
- **Kết quả mong đợi:** Khoá theo tài khoản → còn nguyên qua luân hồi; cảnh giới về thấp nhưng đồ khoá vẫn giữ.

### I3. Đồ đang mặc từ kho khoá — chết/luân hồi tự tháo về kho
- **Bước:** Mặc đồ mạnh mua từ `kho_khoa`; chết hoặc luân hồi.
- **Kết quả mong đợi:** Tự tháo về kho khoá (KHÔNG về túi); kiếp sau đủ cảnh giới mới mặc lại được (kiểm lúc MẶC — sau luân hồi cảnh giới về thấp mà đồ khoá vẫn còn).

### I4. Đan đã dùng là mất (không hoàn lại khi chết)
- **Bước:** Dùng đan mua (rút từ `kho_khoa`); rồi chết.
- **Kết quả mong đợi:** Đan đã dùng là mất (không hoàn vào kho khi chết); `kho_khoa` không tăng trở lại.

### I5. Sau luân hồi — mặc lại đồ khoá khi đủ cảnh giới
- **Bước:** Kiếp sau tu lên đủ cảnh giới cũ; thử mặc lại đồ khoá đã tháo.
- **Kết quả mong đợi:** Mặc được (đủ cảnh giới); kiểm lúc mặc vẫn chặn nếu cảnh giới không đủ.

---

## Nhóm J — Trần mua & giới hạn tần suất

### J1. Vượt trần mua mỗi tuần
- **Bước:** Người chơi mua đến sát trần tuần; thử mua thêm vượt trần.
- **Kết quả mong đợi:** Từ chối mua vượt trần; đếm trong sổ cái theo tài khoản, cùng giao dịch DB với lúc trừ tiền; tuần bắt đầu 00:00 thứ Hai giờ Việt Nam. Trần hạ thì áp ngay (`tranTuan`).

### J2. Nâng trần tuần
- **Bước:** Đặt `tranTuan` nâng trần.
- **Kết quả mong đợi:** Nâng áp từ tuần sau (không retroactive trong tuần hiện tại); hạ thì áp ngay.

### J3. Giới hạn 1 đơn mở / tài khoản
- **Bước:** Đang có 1 đơn mở; gửi `taoDon` thêm.
- **Kết quả mong đợi:** Từ chối (mỗi tài khoản tối đa một đơn đang mở — `UNIQUE (account_id, request_id)` + ràng buộc một đơn mở).

### J4. Giới hạn tối đa 5 đơn / giờ
- **Bước:** Tạo nhiều đơn nhanh (> 5 trong 1 giờ).
- **Kết quả mong đợi:** Đơn vượt 5/giờ bị từ chối (giới hạn tần suất đăng ký tin `nap` + ràng buộc sổ).

### J5. Đơn hết hạn sau 15 phút
- **Bước:** Tạo đơn; để quá 15 phút không thanh toán.
- **Kết quả mong đợi:** Trạng thái `het_han` → `xu_ly_tay` (tiền đến trễ); không tự cộng; người dùng xử lý tay.

---

## Nhóm K — Danh mục & luật (không bán kiếp/cảnh giới, không hộp ngẫu nhiên)

### K1. Không bán thêm kiếp / hồi sinh / tuổi thọ / cảnh giới
- **Bước:** Thử mua món thuộc loại kiếp, tuổi thọ, tu vi trực tiếp, cảnh giới.
- **Kết quả mong đợi:** Danh mục chỉ nhận `trang_suc`, `tien_ich`, `the`, `linh_thach`, `dan`, `do`; test đỏ nếu món nào chạm kiếp/tuổi thọ/tu vi trực tiếp/cảnh giới. Đan tu vi (Tụ Khí Đan...) mặc định KHÔNG bán.

### K2. Chỉ bán thứ người không nạp cũng kiếm được
- **Bước:** Kiểm mọi `itemId` bán ra.
- **Kết quả mong đợi:** Mỗi `itemId` phải có nguồn rơi / cửa hàng / thưởng trong game; test đỏ nếu bán món không có nguồn kiếm được.

### K3. Không vượt cảnh giới đang có (lúc MUA và lúc DÙNG/MẶC)
- **Bước:** (1) Người dưới cảnh giới yêu cầu thử mua; (2) mua rồi luân hồi giảm cảnh giới, thử dùng/mặc.
- **Kết quả mong đợi:** Kiểm lúc MUA và lúc DÙNG/MẶC; cả hai đều chặn nếu vượt cảnh giới đang có.

### K4. Không hộp quà ngẫu nhiên (không Math.random)
- **Bước:** Quét mô-đun nạp tìm lời gọi `Math.random`; thử mua "hộp quà".
- **Kết quả mong đợi:** KHÔNG có đường gọi `Math.random` trong mô-đun nạp; mỗi mã món là danh sách cố định; test đỏ nếu tìm thấy random hoặc món hộp ngẫu nhiên.

### K5. Xuất danh mục vật phẩm đúng hồ sơ (Nghị định 147 Điều 57 khoản 1)
- **Bước:** Xuất danh mục từ `shared/`; thêm món mới chưa vào danh mục đã nộp.
- **Kết quả mong đợi:** Test đỏ khi có món mới chưa vào danh mục đã nộp (cờ mặc định tắt); mọi vật phẩm đúng nội dung đã báo cáo.

---

## Ghi chú phương pháp (khi chuyển sang test thật)

- Mỗi ca → một test đơn vị/integration + **đột biến chứng minh răng** (commit mã thật TRƯỚC khi đột biến; đột biến phải làm test ĐỎ, rồi revert sạch).
- Test trên `pg-mem` cho logic + một lượt PostgreSQL thật cho ràng buộc DB (`CHECK`, `UNIQUE`, `FOR UPDATE`).
- Test quét mã cho: không nối hai schema (F1), không `Math.random` trong mô-đun nạp (K4).
- Test bất biến `sum(so_cai) = vi` chạy sau mọi chuỗi giao dịch.
- Cờ mặc định `off`; KHÔNG gọi cổng thật, KHÔNG mở tài khoản cổng, KHÔNG ghi khoá/số tài khoản/giấy tờ (repo PUBLIC).
- PR tài liệu này merge sau khi gắn thẻ v0.7.6 (theo #3714); chưa viết mã.
