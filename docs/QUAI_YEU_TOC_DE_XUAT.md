# Quái, trùm yêu tộc đề xuất (Hồ Lâm Hải, Ma Xà Hoang, U Hùng Lĩnh, Liệt Hổ Hoang, Linh Viên Sơn)

> Giai đoạn 1 của issue **#2038** [83-D] (mục 83, hướng 2): **chỉ tài liệu**, chưa có dòng dữ liệu `shared/` nào. Khớp khuôn của `docs/QUAI_HOA_THAN_DE_XUAT.md` (chương 5-6, #1466) và `docs/QUAI_LUYEN_HU_HOP_THE_DE_XUAT.md` (chương 7-8, #1663): đọc cả hai trước. Giai đoạn 2 (dữ liệu) làm theo lát ở mục 7, **một bản đồ mỗi PR**. Khung bản đồ: `docs/COT_TRUYEN.md` mục 11 (PR #2044 — mục này CHƯA có trên `main` khi viết bản 1, tham chiếu theo yêu cầu issue).
> Nguồn: chỉ bản sao `~/TT/van-kiep-tu-tien-clone` (`site/assets/content-ClG6Ha-i.json`, bản tiếng Việt, KHÔNG `content-zh-*`, không `ten_han`): `/content/enemies/yeu_thu/*.yaml` (lọc `toc: "ho"` / `"xa"`), `/content/world/toc_yeu.yaml` (`toc.ho`, `toc.xa`). **CHƯA nhập dữ liệu** nên CHƯA thêm dòng `docs/NGUON_NOI_DUNG.md` mục 3 (làm lúc giai đoạn 2).
> **Trạng thái: bản 6.** Mọi SỐ là điểm khởi đầu neo vào quái cùng bậc đã có (mục 2 / mục 9.1) HOẶC SUY RA (mục 10.1 / 11.1); id là DỰ KIẾN. **Bản 7 (24/12): #2543 rà lời thoại + tên năm bản đồ xong (Dev E)** — rà implemented `shared/src/ambush-data.ts` (14 cảnh chặn đường + 22 tên bầy), `game.ts` (33 tên quái), `items.ts` (tên + mô tả vật phẩm 5 tộc): khớp `TU_DIEN_TIEN_GIOI.md` / đề xuất, lời thoại gọi đúng tên quái/bản đồ, KHÔNG câu lặp nguyên giữa các bản đồ, không lỗi chính tả / tên riêng cấm / placeholder lạ. **KHÔNG có gì cần sửa**, đóng issue #2543; SỐ / id DỰ KIẾN trong tài liệu giữ nguyên. **Bản 6 (19/12): thêm mục 11 Linh Viên Sơn** (Viên tộc/Vượn, **Hóa Thần → Luyện Hư** — bản đồ yêu tộc thứ năm, nhánh phụ Uy Vân Kinh #2247 đã merge nhưng trống; HOÀN TẤT chuỗi năm tộc yêu tộc A5 — Hồ/Xà/Hùng/Hổ/Viên) — SỐ neo năm vai mẫu **SUY RA** ở CẢ hai bậc Hóa Thần (r=5) VÀ Luyện Hư (r=6, `KHUNG_HOA_THAN.md` mục 4.1 — quái chưa sinh, `MONSTER_CAP` = 0, KHÔNG có quái thật cùng bậc để neo); nguồn 9 loài từ `docs/SO_LORE_YEU_TOC.md` mục 5 (6 thường + 1 tinh anh `vien_tinh_anh` + 2 trùm `vien_lao_to` / `thinh_phap_vien_vuong`); vai CHÍNH = **Bắn đạn** (ném đá `Phi Thạch Kích` + chiêu khống chế `Tâm Viên Ý Mã` — nguồn `khong_che`, phần "nhại" chỉ ở lore) + Đòn nặng; **PHỤ THUỘC bộ V** (đồ Hóa Thần; phần Luyện Hư r = 6 thêm bộ VI) trước khi mở bãi (mục 11.7.4). **Bản 5 (19/12): sửa 2 lỗi review C ở mục 10 (PR #2277)** — (1) giảm tổng sinh sẵn mục 10.2 từ 106 → 66 (+ 1 trùm = 67, giữ `< ~70` như mục 9); (2) sửa 4 khoá vật phẩm bảng 10.5 KHÔNG tồn tại trong `toc.ho_cop.roi` / VKTT (`item.ho_bi`→`item.yeu_bi`, `item.ho_nha`→`item.ho_cop_nha`, `item.hac_sat_ho_cot`→`item.bach_ho_sat_cot`, `item.bach_sat_ho_dao`→`item.dp_bach_ho_dao`), tất cả đã đối chiếu `content-ClG6Ha-i.json`. **Bản 2 (17/12): cập nhật mục 6 / mục 1 / câu hỏi 1 theo #2046 đã merge** — quái mượn hình giờ dùng trường dữ liệu `MonsterKind.art = { like, tint? }` (first-class, `monster-art.ts` + `monsterArtViolations`), KHÔNG còn dựng khung tay trong `gen-assets.mjs`; D phụ trách phần này (là dữ liệu, không phải đồ hoạ). **Bản 3 (19/12): thêm mục 9 U Hùng Lĩnh** (Hùng tộc, **Nguyên Anh** — bản đồ yêu tộc thứ ba #2247 đã merge nhưng trống; A giao D làm tài liệu) — SỐ neo năm vai quái Nguyên Anh thật (`han_lang`/`phong_nha`/`cot_tuong`/`doc_tuoc`/`thien_han_vuong` ở `game.ts`), KHÔNG neo Hắc Hổ / Xích Mãng như mục 3-4; nguồn 8 loài từ `docs/SO_LORE_YEU_TOC.md` mục 3 (6 thường + 1 tinh anh + 1 trùm). **Bản 4 (19/12): thêm mục 10 Liệt Hổ Hoang** (Hổ tộc, **Hóa Thần** — bản đồ yêu tộc thứ tư, nhánh phụ Lang Hoang #2247 đã merge nhưng trống) — SỐ neo năm vai mẫu Hóa Thần **SUY RA** (`KHUNG_HOA_THAN.md` mục 4.1; quái Hóa Thần CHƯA sinh, `MONSTER_CAP` = 0, KHÔNG có quái thật cùng bậc để neo — KHÁC mục 9 neo quái thật); nguồn 13 loài từ `docs/SO_LORE_YEU_TOC.md` mục 4 (10 thường + 2 tinh anh `ho_liet_vuong` / `hac_sat_ho_tuong` + 1 trùm `bach_sat_ho_vuong`); **PHỤ THUỘC bộ V** (đồ Hóa Thần) trước khi mở bãi (mục 10.7.3).

## 1. Quy ước bậc (khác chương 5-8: hai bản đồ ở bậc THẤP hơn)

- `MONSTER_REALM` (bậc từng quái, `monster-realm.ts`): **Hồ Lâm Hải = Trúc Cơ (2) → Kim Đan (3)** (lẻ tẻ theo độ sâu, như Lang Hoang); **Ma Xà Hoang = Kim Đan (3)** (cả bản đồ một bậc, như U Hồn Điện nhưng thấp hơn).
- Quy ước giữ như các chương trước: **giữ TÊN, hệ, nét kể của từng loài nguồn; số liệu lấy theo VAI ở bậc của bản đồ** (mục 2), thứ tự "nhỏ ở rìa, già làng ở sâu" thể hiện bằng `minDanger` + hệ số vai. `canh_gioi` nguồn (0-5) chỉ dùng để CHỌN loài vào đúng bậc bản đồ, KHÔNG copy thẳng (nguồn gom cả bầy từ Phàm Nhân tới Hóa Thần trong một tộc).
- Quái nguồn đánh dấu `dac_tinh: hu_anh` (tinh anh: Vạn Tướng Hồ Vương, Cửu Vĩ Thiên Hồ) KHÔNG nhân đôi với `systems/elite.ts`: chỉ chọn hệ số vai cao hơn (như Hàn Giao Hộ Vệ ở chương 7).
- **Hình mượn (`art: { like, tint? }`, #2046 đã merge):** Hồ = mượn khung `lang` (Hôi Lang, quadruped cán — gần cáo nhất) hoặc `ho` (Hắc Hổ) + `tint` đổi màu; Xà = mượn khung `mang` (Xích Mãng) / `ran_con` + `tint`. `like` phải là quái CÓ tranh thật (KHÔNG mượn chuỗi); client tự dựng khung bí danh nên hoạt ảnh chạy như có hình riêng. **Giữ `radius` gần quái mượn** (A dặn). Chi tiết mục 6. **Trùm yêu tộc CHƯA có kind `boss: true` riêng** → giai đoạn 2 thêm kind trùm (như `lang_vuong` / `thien_lang_vuong` cho Lang Hoang), mượn khung có sẵn qua `art`; xem câu hỏi mở 1.

## 2. Số liệu theo vai (neo quái cùng bậc đã có, `shared/src/game.ts` + `docs/CAN_BANG.md`)

Không có KHUNG riêng cho bậc thấp như `KHUNG_HOA_THAN.md`; neo vào quái thật đang có:

| Vai | Trúc Cơ (neo `ho` Hắc Hổ: máu 600 / công 42 / cấp 7, charger) | Kim Đan (neo `mang` Xích Mãng: máu 4.000 / công 140 / cấp 12, boss cận) |
| --- | ---: | ---: |
| Gồng lao (cận, máu vừa) | ~600-900 / 42-55 | ~1.200-1.800 / 90-120 |
| Đòn nặng (cận, máu dày) | ~900-1.300 / 55-75 | ~2.000-3.000 / 120-150 |
| Bắn đạn (xa) | ~500-800 / 45-60 | ~1.000-1.500 / 100-130 |
| Trùm chương | máu ~30-50k, công ~150-200, cấp ~14-16 | máu ~40-70k, công ~180-240, cấp ~16-18 |

Giữ `attackCd` (1.100-1.600 ms), `speed` (<= ~140), `radius` (14-26), `aggro` (170-240) theo mẫu cùng vai. `exp` theo `CAN_BANG.md` (Trúc Cơ ~113-200/loài; Kim Đan ~500-900). Số cuối đo bằng `huntRate` / `huntFight` (`docs/CAN_BANG.md`) ở lát A.

## 3. Hồ Lâm Hải (bản đồ `ho_lam_hai`; yêu tộc Cáo; Trúc Cơ → Kim Đan; quái thường + trùm sinh sẵn < ~70, <= 6 trùm)

Hồ tộc (`toc.ho`): *Cáo. Khôn, giỏi mị thuật và hóa hình sống lẫn người. Sát Tây Minh, có người trong Hạ Hầu gia.* Hệ nguồn chủ yếu `moc` + `hoa`; đặt `MonsterKind.element` thì chiêu người chơi khắc/bị khắc (`game.ts` `elementMult`), nhớ đo lại `huntFight`.

| id dự kiến | Tên (nguồn) | Hệ | Vai | Bậc | `minDanger` | Số | Nét chiến đấu (từ chiêu nguồn) | Khoá nguồn |
| --- | --- | --- | --- | ---: | ---: | ---: | --- | --- |
| `ngan_ho` | Ngân Hồ | moc + thuy | Gồng lao x0,9 | Trúc Cơ | 0,15 | 16 | Cắn xé; lông bạc dưới trăng, hóa người đầu cầu rồi để đuôi cáo lòi ra (`chieu.huyen_hoa`, `chieu.ho_mi_thuat`) | `enemy.ngan_ho` |
| `nhi_vi_linh_ho` | Nhị Vĩ Linh Hồ | hoa | Gồng lao x0,95 (`tron_chay`) | Trúc Cơ | 0,30 | 12 | Hồ trắng hai đuôi, chóp đuôi hồng; ĐÙI TRƯỚC khi trúng (`dac_tinh: tron_chay` → aggro thấp / né), mị thuật (`chieu.ho_mi_thuat`) | `enemy.nhi_vi_linh_ho` |
| `hong_diep_ho` | Hồng Diệp Hồ | moc + hoa | Đòn nặng x1,0 | Trúc Cơ→Kim Đan | 0,50 | 10 | Lông đỏ như lá phong, lá quanh cháy âm ỉ không khói; đòn nặng gây bỏng nhẹ (`chieu.huyen_hoa`) | `enemy.hong_diep_ho` |
| `huyen_ho` | Huyễn Hồ | moc + hoa | Bắn đạn x1,0 | Kim Đan | 0,35 | 8 | Ba đuôi ba bóng hình, đánh trúng bóng ảo (`chieu.huyen_hoa`); bắn ảnh mị từ xa | `enemy.huyen_ho` |
| `ngu_vi_yeu_ho` | Ngũ Vĩ Yêu Hồ | moc + hoa | Đòn nặng x1,1 | Kim Đan | 0,70 | 10 | Năm đuôi, mỗi đuôi một gương mặt người nó từng ăn, nói bằng giọng kẻ quen (`chieu.ho_huyen_canh`); mị | `enemy.ngu_vi_yeu_ho` |
| `cuu_vi_thien_ho` | Cửu Vĩ Thiên Hồ | moc + hoa (`hu_anh`) | Đòn nặng x1,15 | Kim Đan | 0,85 | 6 | Chín đuôi như chín cành đèn lụa; nói chuyện trước, ra tay khi người chơi quên mục đích (`chieu.ho_mi_thuat`); tinh anh, KHÔNG elite | `enemy.cuu_vi_thien_ho` |

**Trùm sinh sẵn (2, cần kind `boss: true` mới — mục 6 / câu hỏi 1):**

| id dự kiến | Tên | Vai / số (gợi ý) | Bộ chiêu (mô tả; soạn `bosses.ts`, mục 42) | Nguồn |
| --- | --- | --- | --- | --- |
| `van_tuong_ho_vuong` | **Vạn Tướng Hồ Vương** (trùm chương) | Trùm: ~50.000 / ~180 / cấp ~16, hệ hoa + moc | giai đoạn 1: **Huyễn ảnh vạn tướng** (vành khuyên buộc tản, `ring`), **Mị thuật** (khống chế ngắn, `cone` + `stun`), **Hóa hình** (dịch chớp tới người xa nhất, `blink`); từ 55 %: **Vạn Tướng Chân Thân** (lộ chín đuôi, công +20 %, gọi 1-2 Ngân Hồ `summon`); từ 30 %: **Yêu huyết tái sinh** (hồi máu "cắt được", `heal`; #1606). "Không ai biết mặt thật, có người thề đã thấy nó uống trà trong phủ Hạ Hầu gia" | `enemy.van_tuong_ho_vuong` + `chieu.huyen_hoa`, `ho_mi_thuat`, `ho_huyen_canh`, `van_tuong_huyen_than` |
| `ngoc_dien_ho_co` | **Ngọc Diện Hồ Cơ** (trùm nhỏ, ~50 % trùm chương) | máu x0,55, công x0,95; hệ hoa + moc | Huyễn ảnh (ring), Mị thuật (cone + stun), Hóa hình (blink); một giai đoạn; "hóa hình ba trăm năm, từng làm chủ mẫu một thế gia rồi chôn cả nhà chồng, tay áo còn cuốn kinh đạo sĩ đến bắt" | `enemy.ngoc_dien_ho_co` + `chieu.huyen_hoa`, `ho_mi_thuat`, `ho_huyen_canh` |

## 4. Ma Xà Hoang (bản đồ `ma_xa_hoang`; yêu tộc Rắn; Kim Đan; quái thường + trùm sinh sẵn < ~70, <= 6 trùm)

Xà tộc (`toc.xa`): *Rắn. Mềm, sống nhờ hương hỏa, làm "thần làng" ở Đông Viêm. Bị phái trừ tà truy diệt.* Hệ nguồn `thuy` + `moc` (độc); rắn quấn = charger, phun độc = poisoner.

| id dự kiến | Tên (nguồn) | Hệ | Vai | Bậc | `minDanger` | Số | Nét chiến đấu (từ chiêu nguồn) | Khoá nguồn |
| --- | --- | --- | --- | ---: | ---: | ---: | --- | --- |
| `thanh_lan_mang` | Thanh Lân Mãng | thuy + moc | Gồng lao x0,9 | Kim Đan | 0,15 | 16 | Quấn siết + cắn; rắn xanh dài, vảy cứng (`chieu.xa_quan_siet`, `chieu.can_xe`) | `enemy.thanh_lan_mang` |
| `xa_tram` | Miếu Xà | thuy + moc | Đòn nặng x1,0 | Kim Đan | 0,35 | 12 | Rắn thần làng thân to bằng cột đình, lớn nhờ khói hương; quấn siết, cắn (`chieu.xa_quan_siet`) | `enemy.xa_tram` |
| `thanh_lan_xa` | Thanh Lân Xà | thuy | Bắn đạn x1,0 | Kim Đan | 0,25 | 8 | Nằm đáy đầm, nước quanh lạnh buốt; bắn làn sương lạnh từ xa (`chieu.xa_quan_siet`) | `enemy.thanh_lan_xa` |
| `bich_lan_xa` | Bích Lân Xà | moc + thuy | Đòn nặng + độc x0,95 | Kim Đan | 0,55 | 10 | Xanh biếc cuộn trên xà miếu bỏ hoang, đuôi quấn nén hương tàn; quấn + phun độc (`chieu.xa_doc_vu`) | `enemy.bich_lan_xa` |
| `xa_ma_mang` | Ma Xà Thủ | thuy + moc | Đòn nặng x1,1 | Kim Đan | 0,70 | 10 | Canh bãi Ma Xà Hoang, vảy đen bóng như sơn; nhớ từng miếu bị trừ tà đốt (`chieu.vo`) | `enemy.xa_ma_mang` |
| `kim_lan_mang` | Kim Lân Mãng | thuy + moc (`hut_huyet`?) | Đòn nặng + độc x1,15 | Kim Đan | 0,85 | 6 | Mãng xà vảy vàng được ba làng thờ làm thần sông; quấn, phun độc mạnh, hút máu nhẹ (`chieu.xa_doc_vu`) | `enemy.kim_lan_mang` |

**Trùm sinh sẵn (2, cần kind `boss: true` mới — mục 6 / câu hỏi 1):**

| id dự kiến | Tên | Vai / số (gợi ý) | Bộ chiêu (mô tả; soạn `bosses.ts`, mục 42) | Nguồn |
| --- | --- | --- | --- | --- |
| `bach_mieu_xa_vuong` | **Bách Miếu Xà Vương** (trùm chương) | Trùm: ~70.000 / ~220 / cấp ~18, hệ thuy + moc | giai đoạn 1: **Quấn siết** (đòn nặng + kéo, `charge` + `pull`), **Phun độc bủa vũng** (`pool` + `poison`), **Hương hỏa kim thân** (giáp giảm sát thương nhận, `buff`); từ 50 %: **Lột xác** (gọi 1-2 "Xà xác" `summon` — cái xác cũ đứng dậy đánh tiếp, `dac_tinh: phan_than`); từ 25 %: cuồng nộ. "Cả trăm miếu Đông Viêm thờ chung một pho tượng rắn, hương khói đều chảy về nó" | `enemy.bach_mieu_xa_vuong` + `chieu.xa_quan_siet`, `xa_doc_vu`, `xa_huong_hoa_kim_than`, `cu_mang_thon_thien` |
| `huyen_lan_xa_quan` | **Huyền Lân Xà Quân** (trùm nhỏ, ~45 % trùm chương) | máu x0,5, công x0,95; hệ thuy + moc | Quấn siết (charge), Phun độc (pool + poison), Hương hỏa kim thân (buff); một giai đoạn; "từng được chín huyện lập miếu thờ, miếu bị đốt cả chín, vảy đen còn bám tro hương, đi tìm kẻ châm lửa" | `enemy.huyen_lan_xa_quan` + `chieu.xa_quan_siet`, `xa_doc_vu`, `xa_huong_hoa_kim_than` |

Ghi chú truyện (không sinh sẵn): **Bích Lân Mãng** (`enemy.bich_lan_mang`, `hut_huyet` + `yeu_huyet_tai_sinh`) là ứng viên CHO CẢNH CHẶN ĐƯỜNG (rắn ngụy trang như cây cổ thụ đổ, hút máu), không phải loài sinh sẵn — như Cương Thi Tướng ở chương 6.

## 5. Vật phẩm rơi (nguyên liệu; vật phẩm có sẵn nếu cần)

Tên Tiên Giới viết lại từ nguồn (không nhân đôi da/nanh cấp thấp đã có). Khóa nguồn ở `/content/world/toc_yeu.yaml` (`roi` của `toc.ho` / `toc.xa`), ghi theo bậc `canh_gioi` phù hợp bản đồ.

### 5.1. Hồ Lâm Hải (Trúc Cơ → Kim Đan)

| id dự kiến | Tên | Nguồn (`item.*`, phẩm) | Rơi từ (đề xuất) | Dùng ở |
| --- | --- | --- | --- | --- |
| `ho_bi_tg` | Da Cáo Lâm Hải | `item.ho_bi` (phẩm 0-2) | Ngân Hồ, Nhị Vĩ Linh Hồ (cao) | bào / nhiệm vụ |
| `ho_vi_tg` | Mật Cáo | `item.ho_vi` (phẩm 2-3) | Hồng Diệp Hồ, Huyễn Hồ | bào, phù |
| `mi_ho_chau_tg` | Châu Mị Hồ | `item.mi_ho_chau` (phẩm 4-5) | Ngũ Vĩ Yêu Hồ, Cửu Vĩ Thiên Hồ | phù, vật phẩm giữa |
| `van_tuong_ho_dien_tg` | Vân Tương Hồ Điệp | `item.van_tuong_ho_dien` (phẩm 5-5) | Vạn Tướng Hồ Vương (100 %) | nhiệm vụ chính / phù cao |

### 5.2. Ma Xà Hoang (Kim Đan)

| id dự kiến | Tên | Nguồn (`item.*`, phẩm) | Rơi từ (đề xuất) | Dùng ở |
| --- | --- | --- | --- | --- |
| `xa_thue_tg` | Thuế Hương Hỏa | `item.xa_thue` (phẩm 0-2) | Thanh Lân Mãng, Miếu Xà (cao) | nhiệm vụ / bán |
| `xa_dam_tg` | Đâm Xà | `item.xa_dam` (phẩm 2-3) | Bích Lân Xà, Ma Xà Thủ | bào, phù |
| `linh_xa_chau_tg` | Châu Linh Xà | `item.linh_xa_chau` (phẩm 4-5) | Kim Lân Mãng, Huyền Lân Xà Quân | phù |
| `bach_mieu_xa_dien_tg` | Điệp Bách Miếu | `item.xa_quan_nghich_lan` (phẩm 5-5) | Bách Miếu Xà Vương (100 %) | nhiệm vụ chính / phù cao |

`*_tg` là tên DỰ KIẾN (chữ "tg" = tạm ghi, đổi tên đẹp ở giai đoạn 2 theo Từ điển). Hai món "điệp/châu" phẩm 5 là vật phẩm chính của trùm, `sellPrice` thấp hoặc 0 nếu gắn nhiệm vụ. **Sách chiêu:** chưa đề xuất (câu hỏi mở 2) — nếu làm, lấy hệ `hoa`/`moc` (Hồ) và `thuy`/`moc` độc (Xà), rơi từ quái cùng bậc, theo luật `book-drop-realm`.

## 6. Hình mượn qua `art: { like, tint? }` (#2046 đã merge; D ghi dữ liệu, KHÔNG vẽ)

Cơ chế (first-class, `shared/src/game.ts` `MonsterKind.art` + `shared/src/monster-art.ts` `monsterArtViolations`, nối `npm run check:content`): quái mượn khung của quái `like` (một quái ĐÃ có tranh thật trong atlas, KHÔNG tự mượn — KHÔNG chuỗi mượn), tuỳ chọn nhuộm màu `tint` (0xRRGGBB, nhân màu như `Sprite.setTint`). Client tự dựng khung bí danh `mon-<id>-*` từ khung `mon-<like>-*` lúc khởi động (`client/src/textures.ts`) → hoạt ảnh đi / đánh / bị đánh / gục chạy như quái có hình riêng, KHÔNG cần A vẽ hay đụng `gen-assets.mjs`. **D ghi `art` vào `MonsterKind` mỗi loài giai đoạn 2** (dữ liệu thuần); `radius` giữ gần quái mượn (A dặn, tránh va chạm / tầm đánh lệch).

- **Hồ thường:** `art: { like: "lang", tint: 0x... }` (Hôi Lang — cán quadruped gần cáo nhất); tint bạc (Ngân Hồ), trắng-hồng (Nhị Vĩ), đỏ lá phong (Hồng Diệp), v.v. Mấy con cuối (Ngũ Vĩ / Cửu Vĩ) to hơn → mượn `ho` (Hắc Hổ) + tint.
- **Hồ trùm:** kind trùm mới (`boss: true`) mượn khung trùm quadruped có sẵn (`ho` / `lang` cỡ lớn) qua `art` + tint; chín đuôi là nét kể (KHÔNG cần vẽ thêm nếu mượn khung `ho`). Cách khác: A vẽ khung cáo-trùm riêng — xem câu hỏi 1.
- **Xà thường + trùm:** mượn `mang` (Xích Mãng) / `ran_con` + tint (xanh: Thanh Lân; đen: Ma Xà / Huyền Lân; vàng: Kim Lân). Bách Miếu Xà Vương tint xám tro cho nét "xác cũ".
- Nếu khung `like` nào đó chạm trần atlas thì mới xét gói atlas riêng (hiện mượn khung có sẵn là đủ, KHÔNG đụng `gen-assets.mjs`).

## 7. Checklist giai đoạn 2 (một bản đồ mỗi PR; PR nhỏ)

1. **PR Hồ Lâm Hải-A (quái thường + `MONSTER_REALM` + `monsterCap` + `DROP_TABLES` nguyên liệu, CHƯA SINH):** sáu loài Hồ (`game.ts`, test `ho-lam-hai-quai.test.ts`), `minDanger` tăng cùng `exp`; kind trùm Hồ (`boss: true`) + hai BossDef (`bosses.ts` qua `bossViolations` + bot né hoàn hảo `boss-data-dodge.test.ts`); nguyên liệu 5.1; `can-bang` (`huntRate`/`huntFight` Trúc Cơ-Kim Đan), `so-tay-quai`, `check:content`, TOÀN BỘ `npm test`. **Nếu có bộ trang bị cùng bậc thì làm cùng lát** (không thì mô hình báo "không loài săn được").
2. **PR Hồ Lâm Hải-B (cho sinh + chặn đường + sách chiêu nếu làm):** `monsterCap` sinh thật, cảnh chặn đường Trúc Cơ-Kim Đan, (tùy) 2-3 sách chiêu.
3. **PR Ma Xà Hoang-A / -B:** như trên cho Xà (Kim Đan, neo `mang`). **Tiến độ (21/12):** Xà-A1 (#2268) + Xà-A2 (#2325) đã vào `main`; Xà-B (cho sinh + chặn đường, #2104) và Xà-A3 (bốn nguyên liệu riêng + icon tạm + bốn công thức phù `*_xa`) do A làm thay G; còn NPC / nhiệm vụ (E).
4. Ghi nguồn (`NGUON_NOI_DUNG.md` mục 3 lúc nhập), CREDITS (icon nếu có), CHANGELOG, cập nhật bảng việc `COT_TRUYEN.md` mục 11.
5. Từ điển: thêm tên mới (Vạn Tướng Hồ Vương, Ngọc Diện Hồ Cơ, Bách Miếu Xà Vương, Huyền Lân Xà Quân, Ngân Hồ, Ma Xà Thủ, Kim Lân Mãng...) vào `shared/src/glossary.ts` + `docs/TU_DIEN_TIEN_GIOI.md` trong PR `shared/` riêng.

## 8. Câu hỏi mở (không chặn; mặc định đã chọn)

1. **Kind trùm yêu tộc:** Hồ/Xà CHƯA có quái `boss: true` cùng dáng. Mặc định: thêm kind trùm mới (như `lang_vuong`/`thien_lang_vuong`), mượn khung `ho`/`mang` qua `art: { like, tint? }` (#2046) — KHÔNG cần A vẽ, D ghi dữ liệu. Cách khác: A vẽ khung cáo-trùm / rắn-trùm riêng. **Cần A chốt trước lát A.**
2. **Sách chiêu yêu tộc:** mặc định KHÔNG làm đợt 1 (giảm khối lượng `skill-kit`/`skills-dps`/icon). Nếu làm: 2-3 sách hệ `hoa`/`moc` (Hồ), `thuy`/`moc`-độc (Xà), rơi từ quái cùng bậc, đổi tên riêng trung tính.
3. **Tên vật phẩm `*_tg`:** chỉ là placeholder; người dùng / A muốn tên khác thì sửa trước lát A.
4. **Bậc Hồ Lâm Hải trải hai cảnh giới (Trúc Cơ→Kim Đan):** mặc định giữ (như Lang Hoang trải Phàm→Hóa Thần thu gọn); nếu A muốn gọn một bậc thì bỏ con Trúc Cơ sơ hoặc kéo Ma Xà Hoang xuống Trúc Cơ hậu.

## 9. U Hùng Lĩnh (bản đồ `u_hung_linh`; yêu tộc Gấu/Hùng; Nguyên Anh; quái thường + tinh anh + trùm sinh sẵn < ~70, <= 1 trùm)

Bản đồ yêu tộc thứ ba (issue **#2247**, PR đã merge nhưng **TRỐNG** — A5-3). KHÁC mục 3-4 (bậc thấp Trúc Cơ/Kim Đan): **U Hùng Lĩnh nguyên bản bậc Nguyên Anh (r=4)** theo `COT_TRUYEN.md` mục 11.3, nên SỐ neo vào năm vai quái Nguyên Anh ĐÃ CÓ (`game.ts`: Hàn Lang / Phong Nha / Cốt Tượng / Độc Tước / Thiên Hàn Vương), KHÔNG neo Hắc Hổ / Xích Mãng. Nguồn: `/content/enemies/yeu_thu/*.yaml` lọc `toc: "hung"` + `/content/world/toc_yeu.yaml` `toc.hung` (sổ lore G `docs/SO_LORE_YEU_TOC.md` mục 3 — 8 loài đã ghi đủ: 6 thường + 1 tinh anh `hung_u_lanh` + 1 trùm `u_hung_vuong`). Hệ nguồn (tho): đông; đặt `MonsterKind.element` = `tho` (đất, chủ) hoặc `bang` (băng, vài loài) để chiêu người chơi khắc / bị khắc, nhớ đo lại `huntFight`. **CHƯA nhập dữ liệu** nên CHƯA thêm dòng `NGUON_NOI_DUNG.md` mục 3 (làm giai đoạn 2).

### 9.1. Neo số — năm vai mẫu Nguyên Anh thật (`shared/src/game.ts`)

| Vai | id mẫu | Máu | Công | Tốc | `radius` | `aggro` | `attackCd` | exp | cấp | Hệ |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| Gồng lao (charger) | `han_lang` | 4.350 | 264 | 160 | 14 | 280 | 1.000 | 1.320 | 16 | thuy |
| Bắn đạn (ranged) | `phong_nha` | 4.200 | 309 | 150 | 13 | 300 | 1.000 | 1.520 | 17 | kim |
| Dày, đập đất (slam) | `cot_tuong` | 17.700 | 123 | 70 | 22 | 150 | 1.800 | 2.580 | 17 | tho |
| Đòn nặng + độc (poisoner) | `doc_tuoc` | 7.050 | 512 | 115 | 13 | 240 | 1.500 | 2.760 | 18 | moc |
| Trùm (charger + slam) | `thien_han_vuong` | 123.000 | 240 | 110 | 30 | 320 | 1.600 | 38.400 | 21 | thuy |

Gấu = cận chiến, máu dày, chậm lì, trọng lời thề → vai CHÍNH là **Dày / Đòn nặng** (như Cốt Tượng), KHÔNG có vai bắn đạn (gấu không bắn). Giữ `attackCd` 1.100-1.800 ms, `speed` <= ~160 (gấu chậm), `radius` 18-26 (to hơn sói / chim), `aggro` 150-260. exp theo `CAN_BANG.md` Nguyên Anh (~1.300-2.800 / loài thường; trùm ~38.000). **Số là ĐIỂM KHỞI ĐẦU** — giai đoạn 2 hiệu chỉnh bằng `huntRate` / `huntFight` (KHÔNG copy nguyên số tài liệu VKTT `canh_gioi` 0-5; nguồn gom cả bầy Phàm→Hóa Thần trong một tộc, chỉ lấy để CHỌN loài vào vai).

### 9.2. Quái thường + tinh anh (7 loài; `minDanger` tăng cùng exp — sâu hơn về phía yêu vực hang)

| id dự kiến | Tên (nguồn) | Hệ | Vai (neo Nguyên Anh) | `minDanger` | Số | Nét chiến đấu (từ chiêu nguồn) | Khoá nguồn |
| --- | --- | --- | --- | ---: | ---: | --- | --- |
| `hung_au` | Hùng Ấu | tho | Gồng lao x0,85 (gấu non, nhỏ hơn) | 0,12 | 14 | Cào xé; gấu non lông đen xù lạc mẹ giữa tuyết, gầm như mèo nhưng cào không như mèo (`Can Xé`) | `enemy.hung_au` |
| `hung_non` | Hắc Hùng | tho | Gồng lao x0,95 (đứng dậy lao) | 0,25 | 12 | Đứng dậy giữa tuyết, thở khói; chậm nhưng biết ngươi chạy không xa (`Can Xé`, `Thiết Bì Hộ Thể`) | `enemy.hung_non` |
| `thiet_bi_hung` | Thiết Bì Hùng | tho + kim | Đòn nặng x1,0 (máu dày, da sắt) | 0,40 | 10 | Lưng da sắt, phi kiếm tóe lửa; mãnh phác + hộ thể (`Can Xé`, `Mãnh Phác`, `Thiết Bì Hộ Thể`) | `enemy.thiet_bi_hung` |
| `ban_son_hung` | Bàn Sơn Hùng | tho | Đòn nặng + chấn địa x1,05 | 0,55 | 10 | Gấu lớn bằng miếu, lấy tảng đá chặn cửa hang; chưởng chấn đất (`Can Xé`, `Hùng Chưởng Chấn Địa`, `Thiết Bì Hộ Thể`) | `enemy.ban_son_hung` |
| `kim_boi_hung` | Kim Bối Hùng | tho + kim | Đòn nặng x1,1 (hệ kim) | 0,70 | 8 | Lưng lông cứng ánh vàng như đồng, phi kiếm chém tóe lửa; thề giữ núi với kẻ đã chết (`Mãnh Phác`, `Hùng Chưởng Chấn Địa`, `Thiết Bì Hộ Thể`) | `enemy.kim_boi_hung` |
| `thai_nhac_hung` | Thái Nhạc Hùng | tho + bang | Đòn nặng + regen x1,15 | 0,85 | 6 | Nằm ngủ trên sườn núi nghìn năm, cây mọc trên lưng, thức dậy núi lở; yêu huyết tái sinh (`Mãnh Phác`, `Hùng Chưởng Chấn Địa`, `Thiết Bì Hộ Thể`, `Yêu Huyết Tái Sinh`) | `enemy.thai_nhac_hung` |
| `hung_u_lanh` | U Lĩnh Hùng (tinh anh) | tho + bang (`hu_anh`) | Gồng lao x1,1 (tinh anh, KHÔNG elite nhân đôi) | 0,60 | 6 | Thề giữ lối hẹp trên U Hùng Lĩnh đến khi chết, móng ghim vào đá; bất động phù (`Can Xé`, `Mãnh Phác`, `Thiết Bì Hộ Thể`, `Bất Động Phù`) | `enemy.hung_u_lanh` |

### 9.3. Trùm sinh sẵn (1 — U Hùng Vương)

| id dự kiến | Tên | Vai / số (gợi ý) | Bộ chiêu (mô tả; soạn `bosses.ts`, mục 42) | Nguồn |
| --- | --- | --- | --- | --- |
| `u_hung_vuong` | **U Hùng Vương** (trùm chương) | Trùm: ~120-140k / ~240-260 / cấp ~21, hệ thổ + kim (neo `thien_han_vuong`) | giai đoạn 1: **Hám Sơn Trọng Chưởng** (đòn nặng vòng lớn, `charge` + `slam`), **Thiết Bì Hộ Thể** (giáp giảm sát thương nhận, `buff`), **Yêu Huyết Tái Sinh** (hồi máu "cắt được", `heal`; #1606); từ 50 %: **Gọi con** (gọi 1-2 Hắc Hùng `summon`); từ 25 %: cuồng nộ (công +20 %). *"Trên ngực nó còn vết thệ ấn của Tuyết Bằng, khắc từ đời ông nó. Đứng dậy chậm, nhưng đã đứng dậy thì chưa từng lùi một bước."* | `enemy.u_hung_vuong` + `chieu` Hám Sơn Trọng Chưởng / Hùng Chưởng Chấn Địa / Thiết Bì Hộ Thể / Yêu Huyết Tái Sinh |

Chỉ 1 trùm → thoả "<= 6 trùm sinh sẵn" (mục 11.3). Trùng vai với Thiên Hàn Vương (charger + slam) nhưng đổi hệ (thổ / kim thay thuy) + regen + buff giáp + summon con → khác biệt chiến đấu.

### 9.4. Hình mượn qua `art: { like, tint? }` (#2046 đã merge; D ghi dữ liệu, KHÔNG vẽ)

Gấu quadruped to → mượn khung `ho` (Hắc Hổ) + tint: đen (Hắc Hùng), nâu đồng (Kim Bối), xám đá (Thiết Bì / Bàn Sơn), trắng tuyết (Hùng Ấu); `radius` giữ gần `ho` (~22-26). **U Hùng Vương** mượn kind trùm quadruped có sẵn qua `art` + tint nâu đậm; nét kể là **vết thệ ấn Tuyết Bằng trên ngực** + to lớn lì lợm (KHÔNG cần vẽ thêm). Cách khác: A vẽ khung gấu-trùm riêng (câu hỏi mở 1 áp chung).

### 9.5. Vật phẩm rơi (nguyên liệu; tên Tiên Giới `*_tg` placeholder)

Khóa nguồn `/content/world/toc_yeu.yaml` `toc.hung.roi` (rơi cấp tộc) + rơi riêng từng con (SO_LORE mục 3). Ghi theo bậc Nguyên Anh.

| id dự kiến | Tên | Nguồn | Rơi từ (đề xuất) | Dùng ở |
| --- | --- | --- | --- | --- |
| `hung_bi_tg` | Tuyết Hùng Bì | `item.hung_bi` (phẩm 0-2) | Hùng Ấu, Hắc Hùng (cao) | bào / nhiệm vụ |
| `hung_dam_tg` | Hùng Đảm | `item.hung_dam` (phẩm 2-3) | Thiết Bì Hùng, Bàn Sơn Hùng | bào, phù |
| `hung_chuong_tg` | Hùng Chưởng | `item.hung_chuong` (phẩm 3-4) | Kim Bối Hùng, Thái Nhạc Hùng | phù |
| `thai_nhac_dam_tg` | Thái Nhạc Hùng Đởm | `item.thai_nhac_hung_dam` (phẩm 4-5) | Thái Nhạc Hùng | phù cao |
| `thiet_the_hung_xin_tg` | Thiết Thệ Hùng Tâm | `item.thiet_the_hung_xin` (phẩm 5-5) | U Hùng Vương (100 %) | nhiệm vụ chính / phù cao |

Rơi cấp tộc (`toc.hung.roi`): Yêu Bì (0,45), Hùng Đảm (0,3), Hùng Chưởng (0,25), Huyền Hùng Huyết (0,1), Kim Bối Hùng Bì (0,06), Thái Nhạc Hùng Đởm (0,04), Thiết Thệ Hùng Tâm (0,03). **Sách chiêu:** chưa đề xuất (câu hỏi mở 2 áp chung) — nếu làm, lấy hệ `tho` / `bang` (Hùng), rơi từ quái cùng bậc, theo luật `book-drop-realm`.

### 9.6. Cảnh chặn đường (ứng viên, không sinh sẵn)

**Thái Nhạc Hùng** (`enemy.thai_nhac_hung`, `Yêu Huyết Tái Sinh` + ngủ trên sườn núi) là ứng viên CHO CẢNH CHẶN ĐƯỜNG (gấu ngủ đông chắn lối yêu vực, regen cao khó giết), như Bích Lân Mãng ở mục 4 / Cương Thi Tướng chương 6. Chi tiết khi làm lát chặn đường (giai đoạn 2).

### 9.7. Câu hỏi mở (áp U Hùng Lĩnh)

1. **Kind trùm:** mặc định thêm kind trùm mới mượn khung `ho` cỡ lớn qua `art` (KHÔNG cần A vẽ) — cần A chốt trước lát A (chung câu hỏi 1 mục 8). **✓ A ĐÃ CHỐT 20/12 04:02 (Hùng-A2 #2290):** mượn kind trùm quadruped có sẵn qua `art: { like: "ho", tint: nâu đậm }` + `boss: true`, radius ~30 như `thien_han_vuong`, KHÔNG vẽ mới (hình cỡ `ho`; "to lớn lì lợm" nằm ở radius + thanh máu + vết thệ ấn Tuyết Bằng trong lời kể). Dữ liệu: `game.ts` MonsterKind `u_hung_vuong` + `bosses.ts` BossDef năm cơ chế (Hám Sơn Trọng Chưởng = charge + đập đất; Thiết Bì Hộ Thể = buff; Yêu Huyết Tái Sinh = heal cắt được; Gọi con = summon `thai_nhac_hung` từ 50%; Cuồng nộ 25%). **Sửa từ đề xuất:** Gọi con gọi `thai_nhac_hung` (Thái Nhạc Hùng — quái A1 có thật, bậc Nguyên Anh), KHÔNG phải `hac_hung` (không tồn tại — ghi nhầm trong comment A; `hac_hung` = Hắc Hổ thường, KHÔNG phải quái U Hùng Lĩnh).
2. **Sách chiêu:** mặc định KHÔNG làm đợt 1 (chung câu hỏi 2 mục 8); nếu làm lấy hệ `tho` / `bang`.
3. **Bộ trang bị Nguyên Anh:** U Hùng Lĩnh cùng bậc với Hàn Vân Lĩnh (đồ Nguyên Anh bộ IV đã có) → KHÔNG thiếu đồ như Hóa Thần (`KHUNG_HOA_THAN.md` mục 1); giai đoạn 2 có thể kèm bộ trang bị cùng bậc nếu A muốn (như checklist mục 7.1 Hồ).

## 10. Liệt Hổ Hoang (bản đồ `liet_ho_hoang`; yêu tộc Cọp/Hổ; Hóa Thần; quái thường + 2 tinh anh + trùm sinh sẵn < ~70, <= 1 trùm)

Bản đồ yêu tộc thứ tư (series A5 map trống, issue **#2247** — PR #2250 (`06f1b2ad`) đã merge nhưng **TRỐNG**; nhánh phụ Lang Hoang). Tổng sinh sẵn **66 thường + 1 trùm = 67** (giảm từ 106+1 sau rà review C, giữ `< ~70` như mục 9). KHÁC mục 9 (Nguyên Anh, neo quái THẬT): **Liệt Hổ Hoang nguyên bản bậc Hóa Thần (r=5)** theo `COT_TRUYEN.md` mục 11.3, nên SỐ neo vào năm vai mẫu Hóa Thần **SUY RA** (`KHUNG_HOA_THAN.md` mục 4.1 — quái Hóa Thần CHƯA sinh, `MONSTER_CAP` = 0, KHÔNG có quái thật cùng bậc để neo). Nguồn: `/content/enemies/yeu_thu/*.yaml` lọc `toc: "ho_cop"` + `/content/world/toc_yeu.yaml` `toc.ho_cop` (sổ lore G `docs/SO_LORE_YEU_TOC.md` mục 4 — 13 loài đã ghi đủ: 10 thường + 2 tinh anh `ho_liet_vuong` / `hac_sat_ho_tuong` + 1 trùm `bach_sat_ho_vuong`). Hệ nguồn chủ yếu `kim` (chủ — bạch hổ = phương tây, kim), vài `hỏa` (Phần Sơn) / `phong` (Tùng Phong); đặt `MonsterKind.element` = `kim` (chủ) để chiêu người chơi khắc/bị khắc (**hỏa khắc kim** → người chơi hệ hỏa lợi thế), nhớ đo lại `huntFight`. **PHỤ THUỘC BỘ V** (đồ Hóa Thần): `KHUNG_HOA_THAN.md` mục 1 — mở bãi Hóa Thần PHẢI có bộ V trước, KHÔNG thì mô hình báo "không loài nào săn được" (Hóa Thần sơ kỳ). **CHƯA nhập dữ liệu** nên CHƯA thêm dòng `NGUON_NOI_DUNG.md` mục 3 (làm giai đoạn 2).

### 10.1. Neo số — năm vai mẫu Hóa Thần SUY RA (`KHUNG_HOA_THAN.md` mục 4.1)

| Vai | mẫu suy ra (r=5) | Máu | Công | Tốc | `radius` | `aggro` | `attackCd` | exp | cấp |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Gồng lao (charger) | Hàn Lang r=5 | 7.817 | 464 | ~160 | 14 | 280 | 1.000 | 7.920 | 19 |
| Bắn đạn (ranged) | Phong Nha r=5 | 7.547 | 543 | ~150 | 13 | 300 | 1.000 | 9.120 | 20 |
| Dày, đập đất (slam) | Cốt Tượng r=5 | 31.807 | 216 | ~70 | 22 | 150 | 1.800 | 15.480 | 20 |
| Đòn nặng + độc (poisoner) | Độc Tước r=5 | 12.669 | 899 | ~115 | 13 | 240 | 1.500 | 16.560 | 21 |
| Trùm (charger + slam) | Thiên Hàn Vương r=5 | 221.030 | 422 | ~110 | 30 | 320 | 1.600 | 230.400 | 24 |

Cọp = hiếu chiến, tôn kẻ mạnh, nhanh nhẹn → vai CHÍNH = **Gồng lao** (charger nhanh) + **Đòn nặng** (hổ lớn máu dày); một số loài `hỏa` có **Hỏa Toan Phún** (phun axít lửa) = vai **Bắn đạn** (xa). Giữ `attackCd` 1.000-1.600 ms, `speed` đẩy cao hơn gấu cho hổ nhanh (~180-195, KHÔNG vượt ~200 — `realms.ts` tốc độ người chơi dừng ở 198), `radius` 14-24 (hổ thon, nhỏ hơn gấu), `aggro` cao (hổ hiếu chiến, 260-320). exp theo `KHUNG_HOA_THAN.md` mục 4.1 (~7.900-16.600 / loài thường; trùm ~230.400). **Số là ĐIỂM KHỞI ĐẦU** — giai đoạn 2 hiệu chỉnh bằng `huntRate` / `huntFight` (KHÔNG copy nguyên số tài liệu VKTT `canh_gioi` 0-5; nguồn gom cả bầy Phàm→Hóa Thần trong một tộc, chỉ lấy để CHỌN loài vào vai + xếp hạng tương đối). **KHÁC trọng mục 9:** số neo ở đây là **SUY RA** (chưa đo thực tế, quái Hóa Thần chưa sinh, KHÔNG có quái thật cùng bậc), PHẢI đo lại khi có bộ V + quái thật; `KHUNG_HOA_THAN.md` mục 4.1 ghi rõ đây chỉ là điểm khởi đầu.

### 10.2. Quái thường + tinh anh (12 loài: 10 thường + 2 tinh anh; `minDanger` tăng cùng exp — sâu hơn về phía yêu vực sườn núi cháy)

| id dự kiến | Tên (nguồn) | Hệ | Vai (neo Hóa Thần suy ra) | `minDanger` | Số | Nét chiến đấu (từ chiêu nguồn) | Khoá nguồn |
| --- | --- | --- | --- | ---: | ---: | --- | --- |
| `ho_au` | Hổ Ấu | kim | Gồng lao x0,85 (hổ con, nhỏ hơn) | 0,10 | 9 | Hổ con mới thay răng, vằn còn mờ; mẹ đi săn chưa về, nghe tiếng gầm sau lưng thì muộn (`Can Xé`) | `enemy.ho_au` |
| `bach_van_thieu_ho` | Bạch Văn Thiếu Hổ | kim | Gồng lao x0,9 (tiến hóa, rình mồi) | 0,20 | 7 | Hổ trắng choai bằng chó săn, vằn đen rõ; rình cả buổi, vồ hụt làm như chưa từng vồ (`Can Xé`, `Mãnh Hổ Phác Sát`) | `enemy.bach_van_thieu_ho` |
| `ho_van` | Ban Văn Hổ | kim | Gồng lao x0,95 | 0,30 | 7 | Vằn đen vàng lẫn lau sậy; Hổ tộc tôn kẻ mạnh, đánh để thử ngươi có đáng sống (`Can Xé`, `Mãnh Phác`, `Hổ Khiếu Sơn Lâm`) | `enemy.ho_van` |
| `phan_son_au_ho` | Phần Sơn Ấu Hổ | hỏa + thổ | Bắn đạn x0,9 (phun axít lửa) | 0,25 | 5 | Hổ con lông đỏ vằn đen, ngáp phả hơi nóng như miệng lò; Hỏa Toan Phún từ xa (`Hỏa Toan Phún`, `Can Xé`) | `enemy.phan_son_au_ho` |
| `ho_kim_cuong` | Kim Trảo Hổ | kim + hỏa | Đòn nặng x1,0 | 0,45 | 6 | Tiếng gầm làm lá rụng ngược; tranh ngôi đầu với Tuyết Bằng, mang oán khí kẻ chưa thắng (`Can Xé`, `Hổ Khiếu Sơn Lâm`, `Mãnh Hổ Phác Sát`) | `enemy.ho_kim_cuong` |
| `huyet_nha_bao` | Huyết Nha Báo | hỏa | Đòn nặng + hỏa x1,0 | 0,55 | 6 | Báo răng máu nhanh độc; canh sườn núi (`Can Xé`, `Mãnh Hổ Phác Sát`, `Hổ Khiếu Sơn Lâm`) | `enemy.huyet_nha_bao` |
| `bach_van_manh_ho` | Bạch Văn Mãnh Hổ | kim | Đòn nặng x1,05 | 0,60 | 6 | Hổ trắng lớn như trâu, vằn giữa trán tụ thành nét ngang; gầm một tiếng chim cả rừng bay (`Can Xé`, `Mãnh Hổ Phác Sát`, `Hổ Khiếu Sơn Lâm`) | `enemy.bach_van_manh_ho` |
| `bach_ngach_ho` | Bạch Ngạch Hổ | kim | Đòn nặng x1,1 | 0,70 | 5 | Trán trắng vằn như chữ Vương; cả cánh rừng nó đi qua không còn tiếng côn trùng (`Can Xé`, `Mãnh Hổ Phác Sát`, `Hổ Khiếu Sơn Lâm`) | `enemy.bach_ngach_ho` |
| `tung_phong_ho_ton` | Tùng Phong Hổ Tôn | kim + phong | Đòn nặng + phong x1,15 | 0,80 | 4 | Gió đi trước nửa dặm, cây rạp rồi mới thấy bóng vằn; đã thắng Tuyết Bằng một trận, tìm trận hai (`Can Xé`, `Mãnh Hổ Phác Sát`, `Hổ Khiếu Sơn Lâm`, `Yêu Huyết Tái Sinh`) | `enemy.tung_phong_ho_ton` |
| `phan_son_ho` | Phần Sơn Hổ | hỏa + thổ | Bắn đạn + đòn nặng x1,15 (hổ lửa lớn) | 0,85 | 4 | Hổ vằn đỏ, đi qua sườn núi nào cỏ cháy vệt đen; người đốt rừng lúc nó ngủ, ba ngày sau làng thành tro (`Mãnh Hổ Phác Sát`, `Hổ Khiếu Sơn Lâm`, `Hỏa Toan Phún`, `Can Xé`) | `enemy.phan_son_ho` |
| `ho_liet_vuong` | Liệt Hổ Tướng (tinh anh) | kim + hỏa | Đòn nặng x1,2 (tinh anh, KHÔNG elite nhân đôi) | 0,65 | 4 | Tướng Liệt Hổ Hoang, trán vết đao cũ; KHÔNG gầm vì kẻ mạnh không cần gầm (`Mãnh Phác`, `Hổ Khiếu Sơn Lâm`, `Mãnh Hổ Phác Sát`) | `enemy.ho_liet_vuong` |
| `hac_sat_ho_tuong` | Hắc Sát Hổ Tướng (tinh anh) | kim + hỏa | Đòn nặng + regen x1,25 | 0,90 | 3 | Hổ đen lông nhuốm khói, lưng mảnh giáp tướng người nó giết; ra trận trước bầy, về sau cùng (`Mãnh Phác`, `Hổ Khiếu Sơn Lâm`, `Mãnh Hổ Phác Sát`, `Yêu Huyết Tái Sinh`) | `enemy.hac_sat_ho_tuong` |

### 10.3. Trùm sinh sẵn (1 — Bạch Sát Hổ Vương)

| id dự kiến | Tên | Vai / số (gợi ý) | Bộ chiêu (mô tả; soạn `bosses.ts`, mục 42) | Nguồn |
| --- | --- | --- | --- | --- |
| `bach_sat_ho_vuong` | **Bạch Sát Hổ Vương** (trùm chương) | Trùm: ~220-230k / ~420 / cấp ~24, hệ kim + phong (neo `thien_han_vuong` r=5) | giai đoạn 1: **Bạch Hổ Liệt Sát** (đòn nặng vòng lớn, `charge` + `slam`), **Hổ Khiếu Sơn Lâm** (thét, `cone` + giảm nhận/buff), **Yêu Huyết Tái Sinh** (hồi máu "cắt được", `heal`; #1606); từ 50 %: **Bạch Hổ Huyết Phách** (cuồng nộ, công +25 %, sát thương kim sắc); từ 25 %: **Gọi bầy** (gọi 1-2 Hắc Sát Hổ Tướng `summon`). *"Lông nó trắng từ năm lên ba, bầy hổ bảo trong máu nó có một giọt Bạch Hổ huyết. Chỗ nó nằm, cỏ mọc lên đều sắc như lưỡi dao."* | `enemy.bach_sat_ho_vuong` + `chieu` Mãnh Hổ Phác Sát / Bạch Hổ Liệt Sát / Hổ Khiếu Sơn Lâm / Yêu Huyết Tái Sinh |

Chỉ 1 trùm → thoả "<= 6 trùm sinh sẵn" (mục 11.3). Trùng vai với Thiên Hàn Vương r=5 (charger + slam) nhưng đổi hệ (kim + phong thay thuy) + regen + summon bầy + nét "giọt Bạch Hổ huyết" → khác biệt chiến đấu.

### 10.4. Hình mượn qua `art: { like, tint? }` (#2046 đã merge; D ghi dữ liệu, KHÔNG vẽ)

Cọp thon nhanh → mượn khung `ho` (Hắc Hổ — CHÍNH là hổ, khớp dáng) + tint: vàng-vằn đen (Ban Văn / Kim Trảo / Bạch Văn), đỏ (Phần Sơn hỏa), đen khói (Hắc Sát), trắng tuyết (Bạch Sát / Bạch Văn Thiếu Hổ); `radius` giữ gần `ho` (~18-24, hổ thon hơn gấu). **Bạch Sát Hổ Vương** mượn kind trùm quadruped có sẵn qua `art` + tint trắng; nét kể = **giọt Bạch Hổ huyết + cỏ sắc như lưỡi dao** (KHÔNG cần vẽ thêm). **Tùng Phong Hổ Tôn** tint xám-gió, nét "gió đi trước nửa dặm". Cách khác: A vẽ khung hổ-trùm riêng (câu hỏi mở 1 áp chung).

### 10.5. Vật phẩm rơi (nguyên liệu; tên Tiên Giới `*_tg` placeholder)

Khóa nguồn `/content/world/toc_yeu.yaml` `toc.ho_cop.roi` (rơi cấp tộc) + rơi riêng từng con (SO_LORE mục 4). Ghi theo bậc Hóa Thần.

| id dự kiến | Tên | Nguồn | Rơi từ (đề xuất) | Dùng ở |
| --- | --- | --- | --- | --- |
| `ho_bi_tg` | Hổ Bì Liệt Hổ | `item.yeu_bi` (phẩm 0-2) | Hổ Ấu, Bạch Văn Thiếu Hổ | bào / nhiệm vụ |
| `ho_nha_tg` | Hổ Nha Liệt Hổ | `item.ho_cop_nha` (phẩm 1-2) | Ban Văn Hổ, Bạch Văn Thiếu Hổ | nhiệm vụ / bán |
| `ho_cot_tg` | Hổ Cốt | `item.ho_cot` (phẩm 2-4) | Kim Trảo Hổ, Bạch Ngạch Hổ | bào, phù |
| `bach_ho_sat_cot_tg` | Bạch Hổ Sát Cốt | `item.bach_ho_sat_cot` (phẩm 5-5) | Bạch Sát Hổ Vương | phù cao |
| `dp_bach_ho_dao_tg` | Bạch Hổ Đao (phổ) | `item.dp_bach_ho_dao` (phẩm 5-5) | Bạch Sát Hổ Vương | nhiệm vụ chính / phù cao |

Rơi cấp tộc (`toc.ho_cop.roi`): Yêu Bì (0,4), Hổ Nha (0,35), Hổ Cốt (0,2), Hổ Vương Tu (0,08), Liệt Hổ Kim Trảo (0,06), Bạch Hổ Sát Cốt (0,04), Bạch Hổ Huyết Phách (0,03). **Sách chiêu:** chưa đề xuất (câu hỏi mở 2 áp chung) — nếu làm, lấy hệ `kim` / `hỏa` / `phong` (Hổ), rơi từ quái cùng bậc, theo luật `book-drop-realm`.

### 10.6. Cảnh chặn đường (ứng viên, không sinh sẵn)

**Hắc Sát Hổ Tướng** (`enemy.hac_sat_ho_tuong`, tinh anh, `Yêu Huyết Tái Sinh` + "ra trận trước bầy, về sau cùng") là ứng viên CHO CẢNH CHẶN ĐƯỜNG (hổ tướng canh cửa yêu vực, regen cao, ra trận trước bầy), như Thái Nhạc Hùng ở mục 9 / Bích Lân Mãng mục 4. Chi tiết khi làm lát chặn đường (giai đoạn 2).

### 10.7. Câu hỏi mở (áp Liệt Hổ Hoang)

1. **Kind trùm:** mặc định thêm kind trùm mới mượn khung `ho` cỡ lớn qua `art` (KHÔNG cần A vẽ) — cần A chốt trước lát A (chung câu hỏi 1 mục 8).
2. **Sách chiêu:** mặc định KHÔNG làm đợt 1 (chung câu hỏi 2 mục 8); nếu làm lấy hệ `kim` / `hỏa` / `phong`.
3. **Bộ trang bị Hóa Thần:** Liệt Hổ Hoang bậc Hóa Thần → **PHỤ THUỘC bộ V** (đồ Hóa Thần chưa có, `KHUNG_HOA_THAN.md` mục 1 — Nguyên Anh đã có bộ IV nhưng Hóa Thần cần bộ V TRƯỚC khi mở bãi); giai đoạn 2 PHẢI kèm bộ V hoặc chờ bộ V xong, KHÔNG thì mô hình báo "không loài nào săn được" (Hóa Thần sơ kỳ). Đây là điểm KHÁC trọng với U Hùng Lĩnh (mục 9.7.3, cùng bậc Nguyên Anh đã có đồ).

## 11. Linh Viên Sơn (bản đồ `linh_vien_son`; yêu tộc Vượn/Viên; Hóa Thần; quái thường + tinh anh + 2 trùm sinh sẵn < ~70, <= 6 trùm)

Bản đồ yêu tộc thứ năm (**HOÀN TẤT chuỗi A5** — Hồ / Xà / Hùng / Hổ / Viên; issue **#2247** — nhánh phụ của **Uy Vân Kinh** theo `COT_TRUYEN.md` mục 11.3, PR #2252 đã merge nhưng **TRỐNG**). Tổng sinh sẵn **60 thường+tinh anh + 2 trùm = 62** (giữ `< ~70` như mục 9 / 10). **Bậc: cả bản đồ Hóa Thần (r=5), đã chốt ở #2420** (lý do ở 11.1). Nguồn: `/content/enemies/yeu_thu/*.yaml` lọc `toc: "vien"` + `/content/world/toc_yeu.yaml` `toc.vien` (sổ lore G `docs/SO_LORE_YEU_TOC.md` mục 5 — 9 loài đã ghi đủ: 6 thường + 1 tinh anh `vien_tinh_anh` + 2 trùm `vien_lao_to` / `thinh_phap_vien_vuong`). Hệ nguồn (tho): đông; cá thể chủ yếu **thổ + kim** (+ vài loài mộc) — đặt `MonsterKind.element` theo từng loài để chiêu người chơi khắc / bị khắc, nhớ đo lại `huntFight`. Đặc trưng tộc: **hiếu học, bắt chước người** — học chiêu / kinh chỉ qua một lần thấy; `Tâm Viên Ý Mã` = chiêu khống chế (`khong_che` ở nguồn; phần "nhại" chỉ ở lore), `Phi Thạch Kích` = ném đá từ xa. **CHƯA nhập dữ liệu** nên CHƯA thêm dòng `NGUON_NOI_DUNG.md` mục 3 (làm giai đoạn 2).

### 11.1. Bậc và neo số — năm vai mẫu Hóa Thần thật (`shared/src/game.ts`)

**Quyết định (#2420): một bậc cho cả bản đồ, Hóa Thần (r=5).** `COT_TRUYEN.md` mục 11.3 ghi "Hóa Thần - Luyện Hư"; đề xuất này lấy đầu dưới vì:

- Bản đồ cha Uy Vân Kinh là Hóa Thần, người chơi đi qua cổng phụ gặp quái cùng bậc.
- Có quái thật cùng bậc để neo (bảng dưới). Luyện Hư chỉ có neo ở Triều Khư, một nhánh khác.
- Trộn hai bậc trong một bãi 62 con thì phải chờ cả bộ V lẫn bộ VI, và khó chỉnh tu vi / giờ.

| Vai | Neo (quái Uy Vân Kinh / Lang Hoang) | máu / công / exp / cấp |
| --- | --- | ---: |
| Gồng lao | Ngạ Quỷ `nga_quy` (= Dã Lang `da_lang`) | 6.644 / 394 / 6.732 / 19 |
| Bắn đạn | Huyết Ảnh `huyet_anh` | 7.547 / 543 / 9.120 / 20 |
| Dày, đập đất | Cương Thi `cuong_thi` | 30.217 / 205 / 14.706 / 20 |
| Đòn nặng | Huyết Mị `huyet_mi` | 11.402 / 809 / 14.904 / 21 |
| Trùm giữa / trùm chương | `huyet_hai_lao_ma` / `huyet_ma_ho_phap` | 99.500 / 190 / 103.680 / 22 và 221.030 / 422 / 230.400 / 24 |

Vượn = nhanh nhẹn, leo trèo, ném đá chính xác, giỏi nhại → vai CHÍNH là **Bắn đạn** (ném đá `Phi Thạch Kích` + chiêu khống chế `Tâm Viên Ý Mã`), vai phụ **Gồng lao** (cắn `Yêu Nha Phệ`, vượn non) và **Đòn nặng** (thân đồng da sắt `Mãnh Phác`). Giữ `attackCd` 1.000-1.600 ms, `speed` ~175-195 (KHÔNG vượt ~200: tốc độ người chơi dừng ở 198), `radius` 12-20, `aggro` 240-320. **Số là điểm khởi đầu, KHÔNG dùng nguyên:** lát A1 đo bằng `huntRate` / `monsterEconomy` (`server/src/balance/simulate.ts`); Hổ-A1 (#2429) đã phải hạ công và exp của đòn nặng vì không ai solo được.

### 11.2. Quái thường + tinh anh (7 loài: 6 thường + 1 tinh anh; `minDanger` tăng cùng exp — sâu hơn về phía đỉnh núi + mái chùa)

| id dự kiến | Tên (nguồn) | Hệ | Vai (neo Hóa Thần, 11.1) | `minDanger` | Số | Nét chiến đấu (từ chiêu nguồn) | Khoá nguồn |
| --- | --- | --- | --- | ---: | ---: | --- | --- |
| `da_vien` | Dã Viên | thổ | Gồng lao x0,85 (vượn hoang chưa khai linh trí, nhỏ hơn) | 0,10 | 14 | Mới biết ném đá và giật đồ; giật được túi ai thì trèo cây lục từng món (`Yêu Nha Phệ`, `Phi Thạch Kích`) | `enemy.da_vien` |
| `vien_con` | Bạch Viên | mộc + thổ | Gồng lao x0,9 | 0,20 | 12 | Vượn trắng xếp bằng trên đá, tay lần chuỗi quả rừng; nhại tiếng tụng kinh chưa hiểu (`Yêu Nha Phệ`, `Phi Thạch Kích`, `Tâm Viên Ý Mã`) | `enemy.vien_con` |
| `vien_linh` | Linh Viên | mộc + thổ | Bắn đạn x0,95 (nhại nhanh) | 0,30 | 10 | Nghe kinh chùa Kim Cương ba mươi năm, nhìn người bằng ánh mắt thương hại; học chiêu của ngươi nhanh hơn ngươi học nó (`Yêu Nha Phệ`, `Phi Thạch Kích`, `Tâm Viên Ý Mã`) | `enemy.vien_linh` |
| `thong_ty_vien` | Thông Tý Viên | kim + thổ | Bắn đạn x1,0 (nhại đúng chiêu) | 0,40 | 8 | Tay dài chạm đất, cổ đeo ấn đồng trộm từ chùa; ngươi ra chiêu nào, nó đánh lại đúng chiêu ấy (`Yêu Nha Phệ`, `Phi Thạch Kích`, `Tâm Viên Ý Mã`) | `enemy.thong_ty_vien` |
| `vien_tinh_anh` | Kim Cương Viên (tinh anh) | kim + thổ; nguồn `muc=tinh_anh`, `ho_the` 0,2 (hộ thể 20 %) | Đòn nặng x1,15 (thân đồng da sắt) | 0,50 | 5 | Thân đồng da sắt, lưng sẹo hương đốt, dấu nghe trộm kinh bị tăng nhân đuổi; ném đá trúng như người ném (`Phi Thạch Kích`, `Tâm Viên Ý Mã`, `Mãnh Phác`) | `enemy.vien_tinh_anh` |
| `thinh_kinh_bach_vien` | Thính Kinh Bạch Viên | kim + thổ | Bắn đạn x1,05 (nhại, thuộc kinh) | 0,60 | 6 | Lông trắng trên mái chùa nghe tụng kinh trăm năm, thuộc lòng từng chữ; ai đi ngang bắt đọc tiếp đoạn kinh dang dở (`Yêu Nha Phệ`, `Phi Thạch Kích`, `Tâm Viên Ý Mã`, `Mãnh Phác`) | `enemy.thinh_kinh_bach_vien` |
| `bach_mi_vien_ton` | Bạch Mi Viên Tôn | kim + mộc | Đòn nặng x1,1 (lông mày bạc chép kinh) | 0,75 | 5 | Lông mày bạc chấm vai, ngồi đỉnh núi lấy móng chép kinh lên vách đá; ai đọc trộm vách đá ấy nó đuổi ba ngày (`Yêu Nha Phệ`, `Phi Thạch Kích`, `Tâm Viên Ý Mã`, `Kim Cương Phục Ma`) | `enemy.bach_mi_vien_ton` |

Tổng 60 (14+12+10+8+5+6+5); `minDanger` tăng cùng exp (sâu hơn về phía yêu vực hang + đỉnh núi). Tinh anh `vien_tinh_anh` KHÔNG nhân đôi với `systems/elite.ts` (chỉ hệ số vai cao hơn, như Hồ-Cửu Vĩ / Hùng-U Lĩnh).

### 11.3. Trùm sinh sẵn (2 — Đại Thánh Viên + Thính Pháp Viên Vương)

| id dự kiến | Tên | Vai / số (gợi ý) | Bộ chiêu (mô tả; soạn `bosses.ts`, mục 42) | Nguồn |
| --- | --- | --- | --- | --- |
| `vien_lao_to` | **Đại Thánh Viên** (trùm giữa, ~45 % máu trùm chương) | Trùm: ~99.500 / ~190 / cấp 22, hệ mộc + kim (neo `huyet_hai_lao_ma`) | giai đoạn 1: **Mãnh Phác Sơn Hà** (đòn nặng vòng lớn, `charge` + `slam`), **Yêu Hống** (thét, `cone` + giảm nhận/buff); từ 55 %: cuồng nộ (công +20 %). *"Cụ vượn trên đỉnh Linh Viên Sơn, ngồi thiền đến khi rêu bám lên vai. Truyền rằng chữ nào nó nghe, chữ ấy thành đạo."* | `enemy.vien_lao_to` + `chieu` Mãnh Phác / Yêu Hống |
| `thinh_phap_vien_vuong` | **Thính Pháp Viên Vương** (trùm chương) | Trùm: ~221.000 / ~422 / cấp 24, hệ kim + thổ (neo `huyet_ma_ho_phap`) | giai đoạn 1: **Kim Cương Phục Ma** (đòn nặng + giáp, `charge` + `buff`), **Tâm Viên Ý Mã** (nguồn `chieu.vien_bat_chuoc`: chiêu KHỐNG CHẾ `khong_che`, `uy` 0,6, hồi 4; phần "nhại" chỉ nằm ở mô tả lore, KHÔNG sao chép đòn), **Yêu Huyết Tái Sinh** (hồi máu "cắt được", `heal`; #1606); từ 50 %: **Gọi con** (gọi 1 Thính Kinh Bạch Viên `summon`; nguồn `bay` `enemy.thinh_kinh_bach_vien` x1; `phan_chan` là đặc tính phản chấn RIÊNG ở `dac_tinh`, không phải gọi con); từ 25 %: cuồng nộ. *"Ba trăm năm ngồi dưới hiên chùa nghe tụng kinh, học được cả thế quyền của võ tăng. Ngươi ra chiêu nào, nó nhìn một lần rồi đánh trả đúng chiêu ấy."* | `enemy.thinh_phap_vien_vuong` + `chieu` Kim Cương Phục Ma / Tâm Viên Ý Mã / Yêu Huyết Tái Sinh |

2 trùm → thoả "<= 6 trùm sinh sẵn". **Điểm khác về cơ chế (A đã chốt, comment 7861951045 ở #2279):** theo nguồn Tâm Viên Ý Mã chỉ là chiêu khống chế (`khong_che`), phần "nhại" nằm ở lore; `phan_chan` là đặc tính phản chấn riêng; Tiên Giới không có cơ chế nào trong hai thứ (grep `shared/` rỗng) và KHÔNG thêm cơ chế copy đòn / phản chấn mới (mục 83: cần hệ mới thì DỪNG). Dựng Tâm Viên Ý Mã bằng một chiêu khống chế của bộ chiêu trùm sẵn có (mục 42, qua `boss-data-dodge`), phần nhại chỉ ở mô tả; gọi con bằng `summon` sẵn có. Trùng vai charger + slam với các trùm trước nhưng đổi hệ (kim + thổ thay thuy) + regen + summon + chiêu khống chế → khác biệt chiến đấu.

### 11.4. Hình mượn qua `art: { like, tint? }` (#2046 đã merge; D ghi dữ liệu, KHÔNG vẽ)

Vượn (dáng thân dài, tay dài, đi bằng bàn chân) **KHÔNG có khung quadruped chuẩn khớp** → đề xuất mượn khung quadruped có sẵn (`ho` / `lang`, như Hổ / Hồ) + tint (xám đá: Dã Viên / Bạch Mi; trắng tuyết: Bạch Viên / Thính Kinh Bạch Viên; đồng sắt: Kim Cương; nâu cụ: Đại Thánh); `radius` giữ gần khung mượn (~14-20). **CẦN A CHỐT khung phù hợp dáng vượn tại lát A** (xem câu hỏi mở 1): nếu có khung linh trưởng / người-hình thì tốt hơn mượn quadruped. **Thính Pháp Viên Vương** mượn kind trùm quadruped có sẵn qua `art` + tint xám-trắng; nét kể = **ngồi thiền rêu bám vai + học được thế quyền võ tăng** (KHÔNG cần vẽ thêm).

### 11.5. Vật phẩm rơi (nguyên liệu; tên Tiên Giới `*_tg` placeholder)

Khóa nguồn `/content/world/toc_yeu.yaml` `toc.vien.roi` (rơi cấp tộc — **đã đối chiếu `content-ClG6Ha-i.json`, cả 6 khoá đều EXISTS**) + rơi riêng từng con (SO_LORE mục 5). Ghi theo bậc Hóa Thần.

| id dự kiến | Tên | Nguồn | Rơi từ (đề xuất) | Dùng ở |
| --- | --- | --- | --- | --- |
| `vien_mao_tg` | Viên Mao | `item.vien_mao` (phẩm 0-2) | Dã Viên, Bạch Viên | bào / nhiệm vụ |
| `vien_tam_huyet_tg` | Viên Tâm Huyết | `item.vien_tam_huyet` (phẩm 2-3) | Linh Viên, Thông Tý Viên | bào, phù |
| `khai_khieu_chau_tg` | Khai Khiếu Châu | `item.khai_khieu_chau` (phẩm 3-4) | Linh Viên | phù |
| `xuyen_bich_giac_tg` | Xuyên Bích Giác | `item.xuyen_bich_giac` (phẩm 3-4) | Thông Tý Viên, Kim Cương Viên | phù |
| `dai_thanh_kim_cot_tg` | Đại Thánh Kim Cốt | `item.dai_thanh_kim_cot` (phẩm 4-4; `canh_gioi` [4, 4] ở bảng rơi tộc Viên, `pham_cap` 6) | Đại Thánh Viên, Bạch Mi Viên Tôn | phù cao |
| `thinh_phap_vien_tam_tg` | Thính Pháp Viên Tâm | `item.thinh_phap_vien_tam` (phẩm 5-5) | Thính Pháp Viên Vương | nhiệm vụ chính / phù cao |

Rơi cấp tộc (`toc.vien.roi`, đã đối chiếu `content-ClG6Ha-i.json`): Viên Mao (0,4), Viên Tâm Huyết (0,15), Linh Viên Xá Lợi (0,07 — `item.linh_vien_xa_loi`), Đại Thánh Kim Cốt (0,05), Thông Tý Viên Cốt (0,05 — `item.thong_ty_vien_cot`), Thính Pháp Viên Tâm (0,03). **Rơi riêng nổi bật** (đã đối chiếu tồn tại): Huyền Quan Tủy (`item.huyen_quan_tuy`), Yêu Vương Nội Đan (`item.yeu_vuong_noi_dan`), Bồ Đề Niệm Châu (`item.bo_de_niem_chau`), Bồ Đề Phù Bút (`item.phu_but_thien` — phẩm 5, KHÔNG phải `bo_de_phu_but` sai chính tả), Hư Linh Phách (`item.hu_linh_phach` — "phach" KHÔNG phải "phat"), Thái Thanh Tiên Kinh (`item.thai_thanh_tien_kinh` — sách). **Sách chiêu:** chưa đề xuất (câu hỏi mở 2 áp chung) — nếu làm, lấy hệ `thổ` / `kim` (Viên), rơi từ quái cùng bậc, theo luật `book-drop-realm`.

### 11.6. Cảnh chặn đường (ứng viên, không sinh sẵn)

**Bạch Mi Viên Tôn** (`enemy.bach_mi_vien_ton`, "ngồi đỉnh núi lấy móng chép kinh lên vách đá; ai đọc trộm vách đá ấy nó đuổi ba ngày") là ứng viên CHO CẢNH CHẶN ĐƯỜNG (vượn thủ đỉnh núi/chùa, khôn, bám trụ), như Hắc Sát Hổ Tướng mục 10 / Thái Nhạc Hùng mục 9. Chi tiết khi làm lát chặn đường (giai đoạn 2).

### 11.7. Câu hỏi mở (áp Linh Viên Sơn)

1. **Khung hình vượn + kind trùm:** (a) Vượn KHÔNG có khung quadruped chuẩn — mượn `ho` / `lang` + tint (mặc định) HOẶC A vẽ khung linh trưởng riêng; **CẦN A chốt tại lát A**. (b) Kind trùm: mặc định thêm kind trùm mới mượn khung `ho` cỡ lớn qua `art` (chung câu hỏi 1 mục 8).
2. **Cơ chế "nhại chiêu" (Tâm Viên Ý Mã / Thính Pháp Viên Vương): A ĐÃ CHỐT (comment 7861951045 ở #2279).** Theo nguồn đây là chiêu khống chế (`khong_che`, `uy` 0,6, hồi 4), phần "nhại" chỉ ở lore; `phan_chan` là đặc tính phản chấn riêng. KHÔNG thêm cơ chế copy đòn / phản chấn mới: dựng bằng chiêu khống chế của bộ chiêu trùm sẵn có, gọi con bằng `summon` sẵn có.
3. **Sách chiêu:** mặc định KHÔNG làm đợt 1 (chung câu hỏi 2 mục 8); nếu làm lấy hệ `thổ` / `kim`.
4. **Bộ trang bị Hóa Thần:** bãi Hóa Thần phụ thuộc bộ V (`KHUNG_HOA_THAN.md` mục 1) như Liệt Hổ Hoang (mục 10.7.3). Không cần chờ bộ VI (đồ Luyện Hư).
