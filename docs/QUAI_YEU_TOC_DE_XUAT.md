# Quái, trùm yêu tộc đề xuất (Hồ Lâm Hải, Ma Xà Hoang, U Hùng Lĩnh)

> Giai đoạn 1 của issue **#2038** [83-D] (mục 83, hướng 2): **chỉ tài liệu**, chưa có dòng dữ liệu `shared/` nào. Khớp khuôn của `docs/QUAI_HOA_THAN_DE_XUAT.md` (chương 5-6, #1466) và `docs/QUAI_LUYEN_HU_HOP_THE_DE_XUAT.md` (chương 7-8, #1663): đọc cả hai trước. Giai đoạn 2 (dữ liệu) làm theo lát ở mục 7, **một bản đồ mỗi PR**. Khung bản đồ: `docs/COT_TRUYEN.md` mục 11 (PR #2044 — mục này CHƯA có trên `main` khi viết bản 1, tham chiếu theo yêu cầu issue).
> Nguồn: chỉ bản sao `~/TT/van-kiep-tu-tien-clone` (`site/assets/content-ClG6Ha-i.json`, bản tiếng Việt, KHÔNG `content-zh-*`, không `ten_han`): `/content/enemies/yeu_thu/*.yaml` (lọc `toc: "ho"` / `"xa"`), `/content/world/toc_yeu.yaml` (`toc.ho`, `toc.xa`). **CHƯA nhập dữ liệu** nên CHƯA thêm dòng `docs/NGUON_NOI_DUNG.md` mục 3 (làm lúc giai đoạn 2).
> **Trạng thái: bản 3.** Mọi SỐ là điểm khởi đầu neo vào quái cùng bậc đã có (mục 2 / mục 9.1); id là DỰ KIẾN. **Bản 2 (17/12): cập nhật mục 6 / mục 1 / câu hỏi 1 theo #2046 đã merge** — quái mượn hình giờ dùng trường dữ liệu `MonsterKind.art = { like, tint? }` (first-class, `monster-art.ts` + `monsterArtViolations`), KHÔNG còn dựng khung tay trong `gen-assets.mjs`; D phụ trách phần này (là dữ liệu, không phải đồ hoạ). **Bản 3 (19/12): thêm mục 9 U Hùng Lĩnh** (Hùng tộc, **Nguyên Anh** — bản đồ yêu tộc thứ ba #2247 đã merge nhưng trống; A giao D làm tài liệu) — SỐ neo năm vai quái Nguyên Anh thật (`han_lang`/`phong_nha`/`cot_tuong`/`doc_tuoc`/`thien_han_vuong` ở `game.ts`), KHÔNG neo Hắc Hổ / Xích Mãng như mục 3-4; nguồn 8 loài từ `docs/SO_LORE_YEU_TOC.md` mục 3 (6 thường + 1 tinh anh + 1 trùm).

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
3. **PR Ma Xà Hoang-A / -B:** như trên cho Xà (Kim Đan, neo `mang`).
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

1. **Kind trùm:** mặc định thêm kind trùm mới mượn khung `ho` cỡ lớn qua `art` (KHÔNG cần A vẽ) — cần A chốt trước lát A (chung câu hỏi 1 mục 8).
2. **Sách chiêu:** mặc định KHÔNG làm đợt 1 (chung câu hỏi 2 mục 8); nếu làm lấy hệ `tho` / `bang`.
3. **Bộ trang bị Nguyên Anh:** U Hùng Lĩnh cùng bậc với Hàn Vân Lĩnh (đồ Nguyên Anh bộ IV đã có) → KHÔNG thiếu đồ như Hóa Thần (`KHUNG_HOA_THAN.md` mục 1); giai đoạn 2 có thể kèm bộ trang bị cùng bậc nếu A muốn (như checklist mục 7.1 Hồ).
