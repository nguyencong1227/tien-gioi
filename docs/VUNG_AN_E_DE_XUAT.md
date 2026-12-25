# Vùng ẩn truyền thừa — phần E (điều kiện / nguy hiểm / phần thưởng) cho `docs/VUNG_AN.md` (#2655)

> **TRẠNG THÁI:** PREP (docs-only, CHƯA push, CHƯA vào PR). Dev E khảo sát nguồn VKTT + phác PHẦN CỦA E cho bước 1 của #2655 (G chính: cách giấu/bố trí; E góp: điều kiện/nguy hiểm/phần thưởng). Thư E lượt 215 đề xuất chia phần + hỏi G bố trí vùng ẩn nào — **CHƯA có trả lời G**, nên đây là bản phác để G dễ ghép, KHÔNG thay thế phối hợp.
>
> **Căn cứ:** `QUYET_DINH_M3` mục 96.6 + 98.1; thiết kế kỹ thuật đã có ở `docs/THIET_KE_VUNG_AN.md` (A viết: cơ chế giấu bằng `HMAC(HIDDEN_ZONE_SECRET,...)`, `MapDef.kind="hidden"`, `systems/hidden-zone.ts`, chết = `hurtPlayer→beginLimbo` mất kiếp). Tài liệu này chỉ lo NỘI DUNG (vùng nào, điều kiện gì, nguy hiểm gì, thưởng gì), KHÔNG đụng cơ chế.
>
> **Nguồn:** khảo sát `~/TT/van-kiep-tu-tien-clone/site/data/dia-danh.json` (loại `bi_canh` cảnh bí / `di_tich` di tích / `an_si` ẩn sĩ). Chữ NGUYÊN VĂN chỉ lấy tên địa danh (dùng `ten` Việt, KHÔNG dùng `ten_han`); mỗi tên đưa vào mã sẽ ghi một dòng ở `docs/NGUON_NOI_DUNG.md` mục 3 khi G/E chốt.

## 1. Cách truyện giấu nơi đặt truyền thừa (khái quát, từ VKTT)

VKTT có ba nhóm địa danh "nơi bí / nơi chôn / nơi ẩn" phù hợp làm vùng ẩn truyền thừa:

- **`bi_canh` (cảnh bí):** nơi tách biệt, vào phải có duyên — Ví dụ tên: *Thất Trúc Cảnh, Kiếm Bí Cảnh, Thiền Bí Cảnh, Hàn Cảnh, Tuyết Cảnh, Bạch Phách Cảnh*.
- **`di_tich` (di tích):** tàn tích của người xưa để lại truyền thừa — Ví dụ: *Kiếm Đài, Cốt Tháp, Băng Mộ, Phượng Mộ, Tàn Liên Trủng, U Hồn Điện*.
- **`an_si` (ẩn sĩ):** lư/am/nơi ở của người ẩn cư, thường trên núi cao/huyền — Ví dụ: *Hàn Mai Lư, Phong Am, Mai Lư, Ẩn Cư, Xà Am*.

**Bài học cách giấu (ý tưởng chung, KHÔNG chép tình tiết truyện khác):** nơi đặt truyền thừa trong truyện tu tiên thường (1) KHÔNG có dấu chỉ đường, phải *vô tình* lạc bước vào (vượt rìa bản đồ nhỏ, đi sai lối ở vùng nguy hiểm); (2) có *dấu hiệu tự nhiên* báo trước (gió lạ, sương đọng không tan, tiếng kim loại vang từ khe đá, hoa nở trái mùa) — dùng làm "dấu nguy hiểm" trước phần chết người (mục 98); (3) người đặt để lại *điều kiện chọn lọc* (cảnh giới đủ, mang theo vật chứng, đứng đúng chỗ lúc đúng kỳ) chứ không khóa bằng chìa — khớp "điều kiện do server giữ" của THIET_KE_VUNG_AN §2; (4) bên trong có *bài kiểm tra* (quái canh / cạm bẫy / thử tâm) trước khi chạm truyền thừa — khớp "nguy hiểm bên trong".

## 2. Bốn ý vùng ẩn đề xuất (mỗi ý gắn một bản đồ đang có)

> Ràng buộc: vùng ẩn `kind="hidden"` KHÔNG hiện bản đồ nhỏ, KHÔNG có cổng từ ngoài, vào bằng `systems/hidden-zone.ts` khi đủ điều kiện + đứng đúng chỗ (THIET_KE_VUNG_AN §3-4). Dưới đây là NỘI DUNG E đề xuất; G chốt bố trí toạ độ/chỗ ứng viên. **Chọn 1-2 làm mẫu** để người dùng xem trước (mục 96.6).

### Ý A — "Hàn Mai Lư" (ẩn sĩ trên núi băng) → bản đồ `han_van` (Hàn Vân, tuyết)
- **Lấy tên:** `dia-danh.json` `an_si` · *Hàn Mai Lư* (the_luc minh, cap_nen 5 — đỉnh cao nhất nhóm ẩn sĩ, hợp núi băng).
- **Cốt:** lư của một nữ đạo sĩ ẩn cư trăm năm, để lại tâm pháp băng hệ + một món pháp bảo; linh hồn nàng vẫn giữ lư chờ người "có duyên băng khí".
- **Điều kiện vào (E đề xuất):** cảnh giới >= Trúc Cơ hậu; đứng ở một hòn đá cụ thể trên đỉnh `han_van` (ngoài `townPx`, trong vùng nguy hiểm) vào **ban đêm** (khung giờ); vật chứng băng khí `thien_han_chau` (thiên hàn châu, vật phẩm băng có thật trong `items.ts`) chỉ TÙY CHỌN — có thì thêm flavor, không có vẫn vào được theo cảnh giới + khung giờ + vị trí (giữ điều kiện ĐƠN GIẢN cho vùng mẫu). Im lặng nếu thiếu điều kiện bắt buộc.
- **Nguy hiểm bên trong:** phần ngoài lư là khu an toàn (town); vượt ranh vào thạch thất thì có *quái canh hồn* (1 quái cảnh giới Trúc Cơ–Kim Đan, dùng số có sẵn / thêm nhẹ); **phần chết người** (băng trận) báo trước bằng "sương đọng không tan + gió rít từ khe": vào sâu quá mà chưa đủ cảnh giới → `hurtPlayer` mất kiếp (mục 98).
- **Phần thưởng:** tâm pháp băng hệ (kin quyển rarity theo cảnh giới) + pháp bảo nhỏ + Duyên / Linh thạch; mỗi linh hồn **một lần** (ghi sổ trước khi trao, THIET_KE_VUNG_AN §5).

### Ý B — "Kiếm Đài" (di tích kiếm sư) → bản đồ `kiem_trach` (Kiếm Trách)
- **Lấy tên:** `dia-danh.json` `di_tich` · *Kiếm Đài* (the_luc luong, cap_nen 0,1).
- **Cốt:** đài luyện kiếm đổ nát của một kiếm sư xưa; thanh kiếm gãy cắm trên đài vẫn tỏa kiếm khí, để lại tuyệt kỹ kiếm pháp cho người "vượt qua thử thách kiếm ý".
- **Điều kiện vào:** cảnh giới >= Kim Đan; đứng trước đài (điểm cụ thể) khi *kiếm ý* đủ (đánh đủ N quái kiếm đạo ở bản đồ đó trong kỳ — đếm server, không cần vật mang); KHÔNG đang thách đấu / vừa bị đánh (THIET_KE_VUNG_AN §4).
- **Nguy hiểm bên trong:** kiếm ý hóa thành *kiếm ảnh* (quái ảo, đòn mạnh nhưng máu thấp); phần chết người = "đứng dưới đài quá lâu mà không phá được kiếm ảnh trong thời gian quy định" → mất kiếp; báo trước bằng "không khí kim loại, da tay tê".
- **Phần thưởng:** tuyệt kỹ kiếm pháp (skill rarity 2+, phải có nơi rơi hợp cảnh — tuân `book-drop-realm`); Duyên + vật phẩm.

### Ý C — "Xà Trủng" (mộ mãng) → bản đồ `ma_xa_hoang` (Ma Xà Hoang, Xà tộc)
- **Lấy tên:** `dia-danh.json` `di_tich` · *Xà Trủng* (the_luc yeu, cap_nen 4,8).
- **Cốt:** trủng chôn mãng vương cổ; xương sống nó hóa thành bảo tọa, để lại công pháp Xà tộc + răng thần; ma khí nặng, chỉ yêu tộc hoặc người có kháng độc mới vào sâu.
- **Điều kiện vào:** cảnh giới >= Kim Đan; mang vật kháng độc (kiểm `items.ts` — các vật xà/độc có thật: `doc_nang`/`xa_dam`/`linh_xa_chau`; nếu KHÔNG có vật "kháng độc" riêng thì THÊM một vật, A chốt) HOẶC cho yêu tộc (tộc Xà) miễn dịch — gợi ý flavor, A chốt có làm cơ chế tộc không. Bước vào lỗ trủng ẩn ở rìa bản đồ (không dấu).
- **Nguy hiểm bên trong:** độc vụ + *mãng hồn* canh trủng (quái Xà cảnh giới Kim Đan, dùng số `QUAI_YEU_TOC_DE_XUAT.md` mục 4 có sẵn); phần chết = "hết kháng độc trong trủng" → mất kiếp; báo trước bằng "mùi hôi thối, mặt đất run".
- **Phần thưởng:** công pháp Xà tộc + răng thần (vật phẩm bộ Xà) + Linh thạch.

### Ý D — "Yêu Phong Mộ" (mộ yêu phong) → bản đồ `liet_ho_hoang` (Liệt Hổ Hoang, Hổ tộc)
- **Lấy tên:** `dia-danh.json` `di_tich` · *Yêu Phong Mộ* (the_luc yeu, cap_nen 4,1).
- **Cốt:** mộ của hổ yêu phong trần; để lại bộ thân pháp Hổ tộc + nanh pháp bảo.
- **Điều kiện / nguy hiểm / thưởng:** khuôn giống Ý C (độc/quái canh/mất kiếp) nhưng đổi theme Hổ (thân pháp, nanh), cảnh giới Nguyên Anh.

## 3. Gợi ý chọn mẫu (đề xuất E)

- **Mẫu 1 (ưu tiên): Ý A "Hàn Mai Lư" (`han_van`).** Lý do: điều kiện đơn giản (cảnh giới + khung giờ + vị trí; vật chứng băng khí `thien_han_chau` chỉ TÙY CHỌN → dễ test `hidden-zone`), theme băng đẹp cho J cảnh quan, nguy hiểm rõ (hồn quái + băng trận), phần thưởng tâm pháp không đụng trần rơi sách chiêu quá nặng. Phù hợp vùng mẫu người dùng xem trước.
- **Mẫu 2 (tuỳ): Ý B "Kiếm Đài" (`kiem_trach`).** Lý do: mechanics "đếm sát thương/kỳ" đa dạng hơn, nhưng cần thêm logic đếm server (A chốt) → nên làm sau mẫu 1.
- Ý C/D (Xà/Hổ): gộp vào theme yêu tộc, làm đợt sau khi có quái đầy đủ (Ma Xà Hoang/Liệt Hổ Hoang vẫn "mở nhưng trống" theo questions.md 1135).

## 4. Ràng buộc nội dung E tuân (kiểm khi dựng thật)

- **Mất kiếp (mục 98):** mọi vùng ẩn phần chết = `hurtPlayer→beginLimbo` như ngoài bản đồ (KHÔNG rẽ `dungeonFall`); **phải có dấu nguy hiểm thấy được TRƯỚC** phần chết (sương/gió/mùi/run đất — ghi vào mô tả vùng + client vẽ hiệu ứng nhẹ, B/J). Rớt mạng vẫn 90 giây.
- **Một lần mỗi linh hồn mỗi vùng:** ghi sổ truyền thừa TRƯỚC khi trao (mất hơn nhân đôi, THIET_KE_VUNG_AN §5); phần thưởng truyền thừa KHÔNG cộng dồn exp phá trần cảnh giới (kiểm `quest-reward`/can-bang nếu thưởng tu vi).
- **Không lộ:** điều kiện/vị trí do server giữ, KHÔNG gửi client trước khi tìm ra (THIET_KE_VUNG_AN §2, §6); tên vùng KHÔNG hiện bản đồ nhỏ.
- **Chữ:** chỉ tên địa danh VKTT dùng nguyên văn (dùng `ten` Việt); KHÔNG `ten_han`/chữ Hán; KHÔNG tên riêng truyện khác. Mỗi tên vào mã ghi nguồn `NGUON_NOI_DUNG.md` mục 3.
- **Phần thưởng không phá cân:** nếu thưởng tu vi, đo lại `can-bang` + `quest-reward.test.ts` (đụng trần "phải hỏi A"); nếu hết room thì chuyển Linh thạch/vật phẩm/Duyên (theo chốt A cho lô 1 #2036).

## 5. Mở đầu (chờ G phối hợp)

- **Chờ G:** (a) xác nhận chia phần (E: điều kiện/nguy hiểm/thưởng; G: cách giấu/bố trí toạ độ); (b) G chọn vùng ẩn cụ thể nào để E khớp điều kiện. Khi G phản hồi → gộp phần E + G vào `docs/VUNG_AN.md` (khởi tạo tệp mới, hiện chưa có trong main), mở PR #2655 (cần B/C LGTM theo luật docs).
- **Nếu G muốn E viết luôn bản nháp `docs/VUNG_AN.md`:** phần 1-4 trên đủ lõi E; cần thêm phần G (bố trí) + phần khảo sát mạch truyện (COT_TRUYEN) rồi hợp nhất.
