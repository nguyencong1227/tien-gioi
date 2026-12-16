# Sổ lore đợt 4 — Sáu tông môn nguồn làm điểm đến (cho E / D)

> **Issue:** #2034 [83-G, hướng 1]. Refs `docs/COT_TRUYEN.md` mục 11.2. **Mục đích:** sổ tra cứu nội dung gốc Vạn Kiếp Tu Tiên (Asset nguồn 3) cho SÁU tông môn nguồn, giúp Dev E viết kịch bản / NPC / hội thoại và Dev D đề xuất quái khi biến các tông môn này thành **điểm đến** trong truyện. **Đây là tài liệu tham khảo, KHÔNG đổi game** — tông môn nguồn CHỈ làm NPC / địa danh trong truyện, KHÔNG thay tên tông môn do người chơi lập (hệ M3 / M8 giữ nguyên).
>
> **Đọc trước:** `docs/COT_TRUYEN.md` (mạch chính + thế lực mục 2 + mục 11.2) và `docs/TU_DIEN_TIEN_GIOI.md`. Tồn kho tổng thể VKTT là #1422; sổ lore theo chương là `docs/LORE_VAN_KIEP_THEO_CHUONG.md`.

## Quy tắc nguồn

- Nguồn CHỈ lấy từ bản sao trên máy `~/TT/van-kiep-tu-tien-clone`, **chỉ phần bản Việt**: `site/data/dia-danh.json` (địa danh, `loai: "tong_mon"`), `site/data/quoc-gia.json`, và `site/assets/content-ClG6Ha-i.json` các khoá `/content/npc/su_mon.yaml`, `/content/npc/thien_kieu.yaml`, `/content/encounters/**`, `/content/world/lore.yaml`, `/content/world/quoc_gia.yaml`. **KHÔNG** dùng `content-zh-*.json`, **KHÔNG** chữ Hán / `ten_han`, **KHÔNG** tải thêm từ Internet.
- Mỗi mẩu ghi **khoá nguồn** tra lại được (đường dẫn nội dung + id, hoặc tệp `data` + id). Trích nguyên văn lời thoại được nhưng vẫn ghi khoá.
- Tên riêng tông môn / nhân vật của VKTT **được dùng** theo Asset nguồn 3 (mục 75); khi đưa vào game, E / D chỉnh số cho cân bằng và gắn vào khung có sẵn của Tiên Giới.
- **Ba lớp sự thật** (gắn nhãn để E đặt đúng bước "lộ chân tướng"): `chinh_thong` (chính sử — bề nổi thế giới), `da_su` (dã sử — truyền miệng, lời nhân vật), `chan_tuong` (chân tướng — sự thật ngầm).

## Danh mục sáu tông môn

| # | Tông môn | Thế lực | `dia-danh.json` id | Trạng thái PR |
| --- | --- | --- | --- | --- |
| 1 | Huyền Vũ Môn | Bắc Minh (minh) | `tong_mon:minh:dai_tong_mon:1` | ✓ PR đợt 4a |
| 2 | Thanh Vân Kiếm Tông | Đại Ung (ung) | `tong_mon:ung:dai_tong_mon:1` | ✓ PR đợt 4a |
| 3 | Ngân Hạc Kiếm Tông | Bắc Minh (minh) | `tong_mon:minh:tong_mon:2` | ✓ PR đợt 4a |
| 4 | Huyết Sát Tông | Lương Quốc (luong) | `tong_mon:luong:dai_tong_mon:1` | ✓ PR đợt 4b |
| 5 | Liệt Dương Tông | — (gốc Tiên Giới) | KHÔNG có trong nguồn VKTT | ✓ PR đợt 4b |
| 6 | Kim Cương Tự | Viêm Quốc (viem) | `tong_mon:viem:dai_tong_mon:1` | ✓ PR đợt 4b |

---

## 1. Huyền Vũ Môn (Bắc Minh)

- **Thế lực / nước:** Bắc Minh (`the_luc=minh`), **đại tông môn đứng đầu nước** (`tang=dai_tong_mon`).
- **Loại:** trận tông — trấn thủ biên cương, hệ **đất + thủy** (`phai=the`, `he=[tho, thuy]`), chính đạo (`chinh_ma=chinh`), quan hệ hiệp nước (`quan_he=ho_quoc`).
- **Vị trí trong địa lý Tiên Giới:** phía **bắc và giữa** — "đất đọng trên mai Huyền Vũ" (xem `lore.than_thu_huyen_vu`): rìa bắc Trung Châu không chìm vì Huyền Vũ (rùa lớn) nằm xuống đội; Bắc Minh là mảnh đất đọng trên mai, hòn đảo ngủ ngoài biển bắc là cái đầu rùa. Toạ độ nguồn `(x 1422, y 414)`, bán kính lãnh địa 70. Là **điểm đến phía bắc** của mạch chính, cửa vào "vùng bắc" sau khi chơi đủ cảnh giới cao; "đá xếp trước miếu là lời nhắc 'còn có người nhớ'" (nét văn hoá Bắc Minh).
- **Mô tả + lời thoại nguyên văn của nguồn** (đã là tiếng Việt; chỉ dẫn dùng làm giọng NPC — mỗi dòng là `loi_gap` của một NPC `su_mon`, khoá kèm trong bảng dưới):
  - *"Muốn làm đồ đệ ta? Được. Đồ đệ ta đi đâu, nói gì, ta phải biết."* — Tông chủ Thác Bạt Kình (mở cửa thu nhận đồ đệ).
  - *"Trận hở một nét là cả núi chết. Học thì học cho kỹ, không thì về."* — Trưởng lão trận đường Hàn Thủ Thành (giọng khắc kỷ, nặng về phòng thủ).
  - *"Ta không có thời gian dạy. Tự đi, tự học, sống sót thì về kể ta nghe."* — Trưởng lão tuần biên Úy Trì Hàn (bỏ đồ đệ tự luyện ở biên).
  - *"Còn trẻ. Tốt."* — Huyền Vũ Lão Tổ Thác Bạt Thương Hải (cảnh giới 5, ngồi như tảng đá phủ tuyết, thở ra sương đóng râu — bậc cao nhất tông).
  - *"Sư huynh từ đâu tới? Ta từ Lạc Đao Thành, bên kia biển."* — Tiểu thư Hạ Hầu Nhu (gia tộc Hạ Hầu, âm Tây Minh).
  - *"Kiếm của Thanh Vân là để dùng, không phải để treo."* — (so sánh đối chiếu với Thanh Vân, do trưởng lão chủ chiến Kiều Viễn Sơn nói khi bàn giao ước; đưa vào mục 2).
- **Lớp sự thật:** giọng các trưởng lão / lão tổ = `da_su` (lời nhân vật, truyền qua hệ thống sư thừa); nền vũ trụ "mai rùa đội đất" = `chan_tuong` (`lore.than_thu_huyen_vu`).
- **NPC tiêu biểu của tông** (từ `su_mon.yaml`, `the_luc_id=tong_mon:minh:dai_tong_mon:1`):
  - **Thác Bạt Kình** (`npc.thac_bat_kinh`) — tông chủ, cảnh giới 4, mắt khép hờ, kiểm soát mọi đồ đệ.
  - **Thác Bạt Thương Hải** (`npc.thac_bat_thuong_hai`) — Huyền Vũ Lão Tổ, cảnh giới 5, bậc cao nhất (gợi ý: NPC ẩn / cuối điểm đến).
  - **Hàn Thủ Thành** (`npc.han_thu_thanh`) — trưởng lão trận đường, cảnh giới 3, khắc kỷ.
  - **Úy Trì Hàn** (`npc.uy_tri_han`) — trưởng lão tuần biên, cảnh giới 3, bắt đồ đệ tự luyện ở biên ải.
- **Ba ý tưởng việc phụ (hợp điểm đến phía bắc):**
  1. **Hộ tống tuần biên:** Úy Trì Hàn gửi người ra biên giới hộ tống một đoàn, sống sót thì về kể — móc cảnh giới 3, quái biên cương.
  2. **Học một nét trận:** Hàn Thủ Thành thách ghép một nét trận hở; thiếu một nét là "cả núi chết" — việc phụ đố / tìm vật (mảnh trận đồ).
  3. **Gặp Lão Tổ:** vượt qua cửa thử của tông chủ Thác Bạt Kình để được Lão Tổ Thác Bạt Thương Hải nhìn một lần — phần thưởng truyện + danh hiệu, móc chân tướng mai rùa.
- **Bảng khoá nguồn:**

| Mục | Khoá nguồn | id |
| --- | --- | --- |
| Địa danh tông môn | `site/data/dia-danh.json` | `tong_mon:minh:dai_tong_mon:1` |
| Nền vũ trụ (mai rùa) | `/content/world/lore.yaml` | `lore.than_thu_huyen_vu` |
| NPC Tông chủ | `/content/npc/su_mon.yaml` | `npc.thac_bat_kinh` |
| NPC Lão Tổ | `/content/npc/su_mon.yaml` | `npc.thac_bat_thuong_hai` |
| NPC trưởng lão trận đường | `/content/npc/su_mon.yaml` | `npc.han_thu_thanh` |
| NPC trưởng lão tuần biên | `/content/npc/su_mon.yaml` | `npc.uy_tri_han` |
| NPC sư huynh thể tu | `/content/npc/su_mon.yaml` | `npc.thach_kien` |
| NPC tiểu thư Hạ Hầu | `/content/npc/su_mon.yaml` | `npc.ha_hau_nhu` |

---

## 2. Thanh Vân Kiếm Tông (Đại Ung)

- **Thế lực / nước:** Đại Ung (`the_luc=ung`), **đại tông môn** (`tang=dai_tong_mon`), trung nguyên phía nam, nước trọng lễ và đạo môn.
- **Loại:** kiếm tông — chính đạo (`chinh_ma=chinh`), hệ **kim** (`he=[kim]`), nổi tiếng kiếm khí "rạch mây làm đôi".
- **Vị trí trong địa lý Tiên Giới:** trung nguyên (Đại Ung, nam) — một trong những kiếm tông chính thống, có **huỷ ước / giữ ước** làm xung đột nội bộ (nữ trưởng lão Phó Thanh Nghi giữ hòa ước vs. Kiếm Tôn Thẩm Kinh Lôi khinh thường hòa ước: "Giấy thì cháy được"). Là **điểm đến đạo môn** ở trung nguyên, hợp mạch giữa truyện (cảnh giới Trúc Cơ → Kim Đan trở lên). Toạ độ nguồn `(x 778.5, y 694)`, bán kính 70.
- **Mô tả + lời thoại nguyên văn của nguồn** (`loi_gap` của NPC `su_mon`, khoá kèm bảng dưới):
  - *"Kiếm của Thanh Vân là để dùng, không phải để treo."* — Trưởng lão chủ chiến Kiều Viễn Sơn (chém đứt cành tùng, không nhìn ai).
  - *"Đồ đệ của ta sai thì ta phạt. Người khác muốn phạt thì đến tìm ta."* — Nữ trưởng lão Phó Thanh Nghi (giữ hòa ước, bảo vệ đồ đệ).
  - *"Sư đệ mới à? Có gì không hiểu cứ hỏi ta. Đừng hỏi Mộ Dung, hắn cắn người."* — Đại sư huynh Tần Mặc (vỗ vai, cười rộng; "Mộ Dung" = Mộ Dung Triệt, thiên kiêu Đại Ung — xem `docs/COT_TRUYEN.md` mục 3).
  - *"Ngươi là người mới, chưa ai mua chuộc được. Tốt. Sau này có việc, ta tìm ngươi."* — Tiểu thư Nam Cung Linh (kéo vào góc khuất, có mưu đồ).
  - *"Hòa ước? Giấy thì cháy được."* — Thanh Vân Kiếm Tôn Thẩm Kinh Lôi (kiếm khí rạch mây, cảnh giới 5, khinh hòa ước).
  - *"Đánh thì dễ. Nuôi một tông sau trận đánh mới khó."* — Tông chủ Lục Tùng Niên (gấp tờ hòa ước cũ cất vào tay áo).
- **Lớp sự thật:** lời các trưởng lão / tông chủ về hòa ước = `da_su`; mâu thuẫn "giấy hòa ước có thể cháy" gợi manh mối `chan_tuong` (hòa ước ẩn động cơ) — E đặt bước lộ.
- **NPC tiêu biểu của tông** (`su_mon.yaml`, `the_luc_id=tong_mon:ung:dai_tong_mon:1`):
  - **Lục Tùng Niên** (`npc.luc_tung_nien`) — tông chủ, cảnh giới 4, thực dụng ("nuôi một tông sau trận đánh mới khó").
  - **Thẩm Kinh Lôi** (`npc.tham_kinh_loi`) — Thanh Vân Kiếm Tôn, cảnh giới 5, chủ chiến, khinh hòa ước.
  - **Phó Thanh Nghi** (`npc.pho_thanh_nghi`) — nữ trưởng lão giữ hòa ước, cảnh giới 4.
  - **Kiều Viễn Sơn** (`npc.kieu_vien_son`) — trưởng lão chủ chiến, cảnh giới 3.
  - **Tần Mặc** (`npc.tan_mac`) — đại sư huynh, cảnh giới 2 (NPC hướng dẫn người mới).
- **Ba ý tưởng việc phụ (hợp điểm đến trung nguyên):**
  1. **Gửi thư hòa ước:** phó tướng hai bên — đưa thư cho Phó Thanh Nghi hoặc thách Thẩm Kinh Lôi; lựa chọn chỉ đổi lời thoại / phần thưởng truyện, không khoá nội dung (gợi theo mạch "ba lựa chọn" mục 8).
  2. **Hộ tống tiểu thư:** bảo vệ Nam Cung Linh khi bà ta "tìm người mới" cho việc của mình — việc phụ có cớ phản bội nhẹ.
  3. **Thử kiếm với đại sư huynh:** Tần Mặc mở bài cho người mới; thắng thì được giới thiệu với trưởng lão — cửa vào điểm đến.
- **Bảng khoá nguồn:**

| Mục | Khoá nguồn | id |
| --- | --- | --- |
| Địa danh tông môn | `site/data/dia-danh.json` | `tong_mon:ung:dai_tong_mon:1` |
| NPC Tông chủ | `/content/npc/su_mon.yaml` | `npc.luc_tung_nien` |
| NPC Kiếm Tôn | `/content/npc/su_mon.yaml` | `npc.tham_kinh_loi` |
| NPC nữ trưởng lão hòa ước | `/content/npc/su_mon.yaml` | `npc.pho_thanh_nghi` |
| NPC trưởng lão chủ chiến | `/content/npc/su_mon.yaml` | `npc.kieu_vien_son` |
| NPC đại sư huynh | `/content/npc/su_mon.yaml` | `npc.tan_mac` |
| NPC tiểu thư Nam Cung | `/content/npc/su_mon.yaml` | `npc.nam_cung_linh` |

---

## 3. Ngân Hạc Kiếm Tông (Bắc Minh — phụ thuộc)

- **Thế lực / nước:** Bắc Minh (`the_luc=minh`), **tông môn nhỏ phụ thuộc** (`tang=tong_mon`, `quan_he=phu_thuoc` — phụ thuộc Huyền Vũ Môn), tính cách **tham lam** (`tinh_cach=tham_lam`), hệ **hỏa** (`he=[hoa]`), chính đạo.
- **Loại:** kiếm tông nhỏ — đệ tử xuống núi **phải thắng đủ trăm trận** mới được về (tinh thần thực chiến, khắc nghiệt). Toạ độ nguồn `(x 1460.5, y 511.7)` — gần Huyền Vũ Môn `(1422, 414)`, bán kính lãnh địa 45 (nhỏ hơn nhiều), `cap_nen` 1,6.
- **Vị trí trong địa lý Tiên Giới:** cùng nước Bắc Minh với Huyền Vũ Môn, là **nhánh nhỏ phụ thuộc** ngồi gần biên — điểm đến phụ / nhánh bên, hợp cảnh giới thấp-trung (Luyện Khí → Trúc Cơ). Vì là tông nhỏ, nguồn chỉ có MỘT NPC khách kiếm + MỘT cảnh thách đấu; E / D có thể đặt thêm NPC theo `docs/TU_DIEN_TIEN_GIOI.md` nếu cần.
- **Mô tả + lời thoại nguyên văn của nguồn:**
  - *"Đệ tử Ngân Hạc Kiếm Tông xuống núi phải thắng đủ trăm trận mới được về. {de_tu} đã thắng chín mươi chín, gác kiếm…"* — Cảnh thách đấu `ev.minh_ngan_hac_tram_tran` (kind `chien_dau`, tags `noi=thanh_tri`, `quoc_gia=minh`, `canh_gioi=[1,4]`, tinh chất `nguy_hiem`; đệ tử đã thắng 99 trận, đang gác kiếm ở trận thứ trăm).
  - *"Yến Bắc Quy, Ngân Hạc Kiếm Tông. Đạo hữu có đôi mắt tốt. Người có mắt tốt, sớm muộn gì cũng sẽ cần một người bạn như ta."* — Kiếm khách Yến Bắc Quy (`npc.yen_bac_quy`, thien_kieu, giọng trơn tru, tự quảng cáo mình là "bạn" đáng giao).
- **Lớp sự thật:** lời Yến Bắc Quy = `da_su` (giọng nhân vật, có thể ẩn động cơ — "người có mắt tốt… sẽ cần một người bạn"); cảnh trăm trận = `da_su` (nghi thức tông).
- **NPC tiêu biểu của tông:**
  - **Yến Bắc Quy** (`npc.yen_bac_quy`, `/content/npc/thien_kieu.yaml`) — kiếm khách Ngân Hạc, thanh niên tuấn tú phe quạt, giọng buôn bán quan hệ. (Không có NPC `su_mon` gắn `the_luc_id` của tông — tông nhỏ.)
- **Ba ý tưởng việc phụ (hợp điểm đến nhánh bắc):**
  1. **Trợ trận thứ trăm:** chứng kiến / can thiệp trận thách đấu cuối của một đệ tử Ngân Hạc (99 thắng, trận trăm nguy hiểm) — việc phụ chiến đấu cảnh giới 1-4.
  2. **Nhận lời "bạn" của Yến Bắc Quy:** Yến Bắc Quy nhờ một việc nhỏ rồi mới hé thông tin — móc việc phụ có cớ bị lợi dụng.
  3. **Mang tin về Huyền Vũ:** vì phụ thuộc Huyền Vũ Môn, có thể nhận việc liên lạc giữa hai tông — nối điểm đến Ngân Hạc ↔ Huyền Vũ.
- **Bảng khoá nguồn:**

| Mục | Khoá nguồn | id |
| --- | --- | --- |
| Địa danh tông môn | `site/data/dia-danh.json` | `tong_mon:minh:tong_mon:2` |
| Cảnh thách đấu trăm trận | `/content/encounters/phong_tho/bac_minh.yaml` | `ev.minh_ngan_hac_tram_tran` |
| NPC kiếm khách Yến Bắc Quy | `/content/npc/thien_kieu.yaml` | `npc.yen_bac_quy` |

---

## 4. Huyết Sát Tông (Lương Quốc)

- **Thế lực / nước:** Lương Quốc (`the_luc=luong`), **đại tông môn** (`tang=dai_tong_mon`), đứng đầu nước, hệ **vô sắc** (`he=[vo_sac]`), **ma đạo** (`phai=ma`, `chinh_ma=ma`), quan hệ hộ nước (`quan_he=ho_quoc`), thu nhận **đệ tử ngoại môn** (`xuat_phat=[de_tu_ngoai_mon]`). Toạ độ nguồn `(x 375.4, y 477.4)`, bán kính lãnh địa 70, `cap_nen` 0 (địa bàn nguy hiểm thấp trên giấy nhưng bản chất ma đạo).
- **Loại:** ma tông — hệ vô sắc (vô hình, ám sát, huyết thuật), khắc nghiệt, "ở đây ai yếu thì chết". Đứng đầu Lương Quốc, nước biên cương phía tây.
- **Vị trí trong địa lý Tiên Giới:** phía **tây** — vùng hoang dã / phế tích (`ev.cx_so_tran_huyet_sat`: đồn bỏ hoang từ năm thú triều, "tường còn nét trận vẽ bằng máu đã đen", hầm có rương sắt niêm ấn Huyết Sát Tông). Là **điểm đến phía tây** hợp cảnh giới trung (Trúc Cơ → Nguyên Anh); E / D gắn vào vùng hoang_da / di_tích đã có. **Móc nối với Liệt Dương Tông:** trong phế tích có "bóng `{ta_vat}` mặc **giáp Liệt Dương** ngồi canh" — dấu vết quân Liệt Dương từng tới đây (xem mục 5).
- **Mô tả + lời thoại nguyên văn của nguồn** (`loi_gap` của NPC `su_mon`, khoá kèm bảng dưới):
  - *"Ra ải đứng một đêm. Còn sống thì về đây gọi ta là sư phụ."* — Hách Liên Hổ (ném cho một thanh đao cùn; giọng che chở nhưng khắc nghiệt).
  - *"Căn cốt tốt. Rất tốt. Lại đây, để vi sư xem kỹ."* — Âm Cửu U (nhìn bằng đôi mắt đục như nước giếng, giọng khàn).
  - *"Ở đây, ai yếu thì chết. Đừng chết trước mặt ta."* — Độc Cô Ảnh (lướt qua, chỉ để lại một câu).
  - *"Người mới à? Đừng tin ai ở đây. Kể cả ta."* — Lệnh Hồ Dật (nháy mắt).
  - *"Lệ Vô Thương sai ngươi tới đếm xem ta còn thở được mấy hơi?"* — Thân Đồ Hoang (dưới chân núi có ao máu, lão già khô như que củi ngâm tới cổ, mặt ao gợn sóng).
  - *"Lão tổ còn thở được mấy năm? Chính đạo cũng đang đếm, như ta."* — Lệ Vô Thương (lau máu trên móng tay).
- **Lớp sự thật:** lời các trưởng lão / lão tổ = `da_su` (lời nhân vật, ma phong ma tục); nền "ao máu, nét trận bằng máu, 'lão tổ còn thở được mấy năm'" = `chan_tuong` (bí mật ngầm về sức mạnh và sự suy tàn của tông).
- **NPC tiêu biểu của tông** (từ `su_mon.yaml`, `the_luc_id=tong_mon:luong:dai_tong_mon:1`):
  - **Lệ Vô Thương** (`npc.le_vo_thuong`) — cảnh giới 4, người ra lệnh ("sai ngươi tới"), tự so mình với chính đạo.
  - **Thân Đồ Hoang** (`npc.than_do_hoang`) — cảnh giới 5, bậc cao nhất, ngâm trong ao máu dưới chân núi.
  - **Hách Liên Hổ** (`npc.hach_lien_ho`) — cảnh giới 3, che chở nhưng khắc nghiệt (thách đồ đệ đứng ải một đêm).
  - **Âm Cửu U** (`npc.am_cuu_u`) — cảnh giới 3, an y, xét đoán căn cốt.
  - **Độc Cô Ảnh** (`npc.doc_co_anh`) — cảnh giới 2, bóng bẩy, khắc kỷ.
  - **Lệnh Hồ Dật** (`npc.lenh_ho_dat`) — cảnh giới 1, người mới, cảnh báo "đừng tin ai".
- **Ba ý tưởng việc phụ (hợp điểm đến phía tây):**
  1. **Mở rương niêm ấn:** khám đồn hoang, đối mặt bóng `{ta_vat}` mặc giáp Liệt Dương đang canh rương sắt niêm ấn Huyết Sát Tông — việc phụ chiến đấu cảnh giới 2-4, móc nối bí ẩn giữa hai tông (Huyết Sát ↔ Liệt Dương).
  2. **Đứng một đêm ở ải:** nhận thách thức của Hách Liên Hổ — sống sót qua một đêm ở biên ải thì được nhận làm đồ đệ; cửa vào điểm đến, quái biên cương.
  3. **Hỏi ao máu:** đến hỏi Thân Đồ Hoang trong ao máu về câu "lão tổ còn thở được mấy năm" — việc phụ đối thoại móc chân tướng sự suy tàn của tông.
- **Bảng khoá nguồn:**

| Mục | Khoá nguồn | id |
| --- | --- | --- |
| Địa danh tông môn | `site/data/dia-danh.json` | `tong_mon:luong:dai_tong_mon:1` |
| Phế tích đồn máu | `/content/encounters/chuyen_xua.yaml` | `ev.cx_so_tran_huyet_sat` |
| Lời thề máu | `/content/encounters/nhan_mach/ket_nghia.yaml` | `ev.ket_nghia_huyet_thu` |
| Lương đạo binh | `/content/encounters/ke_dich_nguoi.yaml` | `ev.kdn_luong_dao_binh` |
| Giới nghiêm kinh đô | `/content/encounters/bien_co/thanh_tran.yaml` | `ev.bc_gioi_nghiem_luong` |
| NPC lão tổ Lệ Vô Thương | `/content/npc/su_mon.yaml` | `npc.le_vo_thuong` |
| NPC Thân Đồ Hoang | `/content/npc/su_mon.yaml` | `npc.than_do_hoang` |
| NPC Hách Liên Hổ | `/content/npc/su_mon.yaml` | `npc.hach_lien_ho` |
| NPC Âm Cửu U | `/content/npc/su_mon.yaml` | `npc.am_cuu_u` |
| NPC Độc Cô Ảnh | `/content/npc/su_mon.yaml` | `npc.doc_co_anh` |
| NPC Lệnh Hồ Dật | `/content/npc/su_mon.yaml` | `npc.lenh_ho_dat` |

---

## 5. Liệt Dương Tông (gốc Tiên Giới)

- **Thế lực / nước:** **KHÔNG có trong nguồn VKTT** — là tông môn **gốc Tiên Giới**, KHÔNG ghi khoá nguồn Asset nguồn 3. Thông tin lấy từ mạch truyện game: `docs/COT_TRUYEN.md` (mục chương 5-6 Huyết Lương) và `docs/LORE_VAN_KIEP_THEO_CHUONG.md`.
- **Loại:** tông môn **hệ hỏa** ("Liệt Dương" = mặt trời dữ), từng là tông môn chính đạo trấn thủ biên cương Lương Quốc. Biểu tượng **giáp Liệt Dương** (đã xuất hiện trong game: bóng quái mặc giáp này canh phế tích Huyết Sát — `ev.cx_so_tran_huyet_sat`).
- **Vị trí trong địa lý Tiên Giới:** biên cương **phía tây** (vùng Huyết Lương / Uy Vân Kinh, chương 6). Là **điểm đến chương 6**: sau khi đi theo "đường máu" từ Uy Vân Kinh, người chơi đến **cổng Liệt Dương Tông** (mở từ chương 6.1 sang 6.2).
- **Lịch sử (theo mạch truyện):** tông **thất thủ vì thú triều** trong "Huyết Lương chi biến"; **tông chủ tử chiến** ở Huyết Lương. Tàn hồn tông chủ là trùm chương 6; **chuyển thế** của ông là **Cố Tẫn** — thanh niên lầm lì ở biên ải Lương, "mơ thấy mặt trời cháy" (đã có trong game: `shared/src/npcs.ts` id `co_tan`, nguồn VKTT `npc.co_tan` — xem `docs/LORE_VAN_KIEP_THEO_CHUONG.md` chương 6).
- **Mô tả + tư liệu nguyên văn của mạch truyện** (KHÔNG phải lời thoại nguồn VKTT — là nội dung game gốc):
  - *"lần theo đường máu về phía quan ải; kết chương: biết đường máu dẫn tới cổng Liệt Dương Tông, không phải Uy Vân Kinh, mở cổng sang 6.2"* (`docs/COT_TRUYEN.md` chương 6.1).
  - *"Cố Tẫn thức tỉnh ký ức Liệt Dương; chọn: phá trận … hay giữ trận: lựa chọn nhỏ đầu tiên, chỉ đổi lời thoại và phần thưởng truyện, không khoá nội dung"* (chương 6.2).
  - Trùm chương: *"Huyết Ma Hộ Pháp hoặc tàn hồn tông chủ Liệt Dương Tông (nhân vật gắn với Cố Tẫn)"*.
- **Lớp sự thật:** `chan_tuong` (chân tướng — một phần): Cố Tẫn thức tỉnh ký ức tiền thế là tông chủ Liệt Dương; "mơ thấy mặt trời cháy" là điềm.
- **NPC tiêu biểu:**
  - **Cố Tẫn** (`shared/src/npcs.ts` id `co_tan`; VKTT nguồn `npc.co_tan`, đã chuyển sang game) — thanh niên lầm lì mài đao bên đống lửa ở trạm Uy Vân Kinh, chuyển thế của tông chủ Liệt Dương. (Đây là NPC game đã có, KHÔNG thêm mới.)
- **Ba ý tưởng việc phụ (hợp điểm đến chương 6 — đã phác trong mạch truyện):**
  1. **Phá trận hay giữ trận:** lựa chọn ở chương 6.2 — phá trận đồng nghĩa mở đường cho thú triều chiếm kinh, hay giữ trận bảo vệ; chỉ đổi lời thoại / phần thưởng truyện, không khoá nội dung.
  2. **Thức tỉnh Cố Tẫn:** giúp Cố Tẫn hồi tưởng ký ức tông chủ Liệt Dương — móc chân tướng, phần thưởng truyện + danh hiệu.
  3. **Dẹp tàn hồn tông chủ:** đối mặt tàn hồn tông chủ Liệt Dương Tông (trùm chương 6) — việc phụ chiến đấu cảnh giới Hóa Thần.
- **Bảng khoá nguồn:** KHÔNG có (gốc Tiên Giới). Tham chiếu: `docs/COT_TRUYEN.md` (mục chương 5-6, Cố Tẫn); `docs/LORE_VAN_KIEP_THEO_CHUONG.md` (chương 6); `shared/src/npcs.ts` id `co_tan` (NPC đã có).

---

## 6. Kim Cương Tự (Viêm Quốc)

- **Thế lực / nước:** Viêm Quốc (`the_luc=viem`), **đại tông môn** (`tang=dai_tong_mon`), **Phật môn** (`phai=phat`), hệ **kim + thổ** (`he=[kim, tho]`), **chính đạo** (`chinh_ma=chinh`), quan hệ hộ nước (`quan_he=ho_quoc`). Toạ độ nguồn `(x 1206.2, y 727.9)`, bán kính lãnh địa 70, `cap_nen` 0.9.
- **Loại:** Phật tự / thiền tông — chính đạo, hệ kim+thổ, "Kim Cương" (kim cương = vajra, phật pháp cương kiện trừ ma). Đứng đầu Viêm Quốc, nước phía đông nam.
- **Vị trí trong địa lý Tiên Giới:** phía **đông nam** — vùng thanh trì / miếu mạo (`ev.cx_bia_kim_cuong`: "sau miếu có tấm bia Kim Cương Tự dựng"; `ev.tru_ma_mieu_chuc_go_chuong`: miếu khói hương). Là **điểm đến phía đông nam** hợp cảnh giới rộng (Phàm Nhân → Nguyên Anh nhờ `canh_gioi` encounter trải dải 0-5); E / D gắn vào vùng `thanh` / `miếu` đã có.
- **Mô tả + lời thoại nguyên văn của nguồn** (`loi_gap` của NPC `su_mon`, khoá kèm bảng dưới):
  - *"Phật pháp không phải để nói. Là để trừ."* — Huệ Chân (dựng thiền trượng xuống đá, tiếng vang dội cả sân).
  - *"Con muốn đọc gì cứ đọc, chỉ đừng hỏi phía sau giá kinh có gì."* — Liễu Trần (phủi bụi một quyển kinh, giọng che chở kín đáo).
  - *"Trên người sư đệ có mùi khói hương lạ. Ngày mai theo ta đi trừ tà."* — Minh Pháp (nhìn người mới từ đầu tới chân).
  - *"Sư huynh mới! Sư huynh có quả gì không?"* — A Mãn (ngồi vắt vẻo trên xà nhà, gãi tai).
  - *(hậu sơn, một lão tăng khô như gốc cây ngồi giữa lá rụng; ngài không mở mắt, nhưng gió quanh đó ngừng thổi.)* — Viên Giác (cảnh giới 5, bậc cao nhất, miêu tả gián tiếp).
  - *"Kẻ ăn hương hỏa là kẻ cướp. Thí chủ đến đây vì Phật hay vì chùa?"* — Huệ Nghiêm (chắp tay, giọng đều như mõ).
- **Lớp sự thật:** lời các tăng = `da_su`; "đừng hỏi phía sau giá kinh có gì", "dòng cuối bia đã bị đục đi, khắc lại hai lần" = `chan_tuong` (bí mật ngầm sau bề ngoài thanh tịnh).
- **NPC tiêu biểu của tông** (từ `su_mon.yaml`, `the_luc_id=tong_mon:viem:dai_tong_mon:1`):
  - **Viên Giác** (`npc.vien_giac`) — cảnh giới 5, lão tăng hậu sơn, bậc cao nhất (gợi ý: NPC ẩn / cuối điểm đến).
  - **Huệ Nghiêm** (`npc.hue_nghiem`) — cảnh giới 4, giọng đều như mõ, chất vấn thí chủ.
  - **Huệ Chân** (`npc.hue_chan`) — cảnh giới 3, nghiêm, "Phật pháp là để trừ".
  - **Liễu Trần** (`npc.lieu_tran`) — cảnh giới 3, che chở kín đáo (quyển kinh phía sau giá).
  - **Minh Pháp** (`npc.minh_phap`) — cảnh giới 2, mời người mới đi trừ tà.
  - **A Mãn** (`npc.a_man`) — cảnh giới 1, chú tiểu hoạt bát (NPC hướng dẫn người mới).
- **Ba ý tưởng việc phụ (hợp điểm đến đông nam):**
  1. **Đọc bia tổ sư:** sau miếu có bia Kim Cương Tự chép đời tổ sư Thích Không Thiền Sư; chú tiểu nói "dòng cuối bia đã bị đục đi, khắc lại hai lần" — tìm dòng kinh mất, móc chân tướng (việc phụ đố / tìm vật).
  2. **Theo Minh Pháp đi trừ tà:** khói hương trong miếu hóa đen uốn về phía người chơi, sư cầm thiền trượng mời về chùa — cửa vào điểm đến, việc phụ trừ ma cảnh giới 1-4.
  3. **Ghi danh Trừ Ma Lệnh:** trước đại điện, tu sĩ chính đạo tề tựu, "ai chém được ma đầu sẽ được ghi công trên Thiên Bảng" — việc phụ chiến đấu, danh hiệu.
- **Bảng khoá nguồn:**

| Mục | Khoá nguồn | id |
| --- | --- | --- |
| Địa danh tự môn | `site/data/dia-danh.json` | `tong_mon:viem:dai_tong_mon:1` |
| Bia tổ sư | `/content/encounters/chuyen_xua.yaml` | `ev.cx_bia_kim_cuong` |
| Trừ ma ở miếu | `/content/encounters/bien_co/tru_ma.yaml` | `ev.tru_ma_mieu_chuc_go_chuong` |
| Trừ Ma Lệnh | `/content/encounters/noi_chon.yaml` | `ev.tru_ma_lenh` |
| Thầy cúng Viêm | `/content/encounters/ke_dich_nguoi.yaml` | `ev.kdn_viem_thay_cung_nuoi_co` |
| NPC lão tăng Viên Giác | `/content/npc/su_mon.yaml` | `npc.vien_giac` |
| NPC Huệ Nghiêm | `/content/npc/su_mon.yaml` | `npc.hue_nghiem` |
| NPC Huệ Chân | `/content/npc/su_mon.yaml` | `npc.hue_chan` |
| NPC Liễu Trần | `/content/npc/su_mon.yaml` | `npc.lieu_tran` |
| NPC Minh Pháp | `/content/npc/su_mon.yaml` | `npc.minh_phap` |
| NPC chú tiểu A Mãn | `/content/npc/su_mon.yaml` | `npc.a_man` |

---

## Ghi chú chung cho E / D

- **Thứ tự PR:** đợt 4a (PR #2065) = mục 1-3 (Huyền Vũ Môn, Thanh Vân Kiếm Tông, Ngân Hạc Kiếm Tông); đợt 4b (PR này) = mục 4-6 (Huyết Sát Tông, Liệt Dương Tông, Kim Cương Tự). **Sáu tông môn đã ghi đủ.**
- **Liệt Dương Tông** (mục 5) KHÔNG có trong nguồn VKTT — là tông môn gốc Tiên Giới (đã dùng ở chương 5-6: tông thất thủ vì thú triều, gắn Cố Tẫn chuyển thế); ghi theo `docs/COT_TRUYEN.md` + `docs/LORE_VAN_KIEP_THEO_CHUONG.md`, KHÔNG khoá nguồn VKTT, KHÔNG có dòng provenance ở `docs/NGUON_NOI_DUNG.md` mục 3.
- **Ràng buộc:** tông môn nguồn CHỈ làm NPC / địa danh trong truyện, KHÔNG thành tông môn người chơi lập được (hệ M3 / M8 giữ nguyên); không tên riêng của truyện / game khác (`FOREIGN_NAMES`); không chữ Hán. Mỗi mục ghi một dòng ở `docs/NGUON_NOI_DUNG.md` mục 3 (loại `du_lieu`, mô tả "sổ lore") khi đưa vào game.
