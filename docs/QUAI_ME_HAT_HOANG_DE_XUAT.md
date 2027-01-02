# Quái, trùm, đồ và chiêu đề xuất cho Mê Hạt Hoang (bản đồ nhánh Hợp Thể)

> Giai đoạn 1 của issue **#3746** [D] (mục 134 / 144, đợt 5 #3423): **chỉ tài liệu**, chưa có dòng dữ liệu nào. Khuôn theo `docs/QUAI_LUYEN_HU_HOP_THE_DE_XUAT.md` (chương 7-8) và `docs/KHUNG_HOA_THAN.md` mục 4.1. Refs #3683 (bảng trùm), `docs/SO_LORE_ME_HAT_HOANG.md` (sổ lore + biến cố), #3679/#3692/#3693/#3698 (hình I).
>
> **Trạng thái: bản 2** (đáp review A trên #3887 / #3746, 02/01). Mọi SỐ là điểm khởi đầu theo KHUNG (hiệu chỉnh bằng `huntRate` / `huntFight` ở lát dữ liệu); id là DỰ KIẾN (trùng QUAI_KHUNG / bảng #3683). **A chốt (người dùng đổi được, đã ghi `questions.md`):** Mê Hạt Hoang là bản đồ nhánh ở **Hợp Thể (`MONSTER_REALM` 7)**, cùng bậc U Hồn Điện, cổng nối từ `u_hon_dien`, **192 × 168 ô** (cỡ bản phác đã duyệt — KHÔNG phải 128 × 112).
>
> **Đã sửa theo 7 điểm review A (bản 1 → bản 2):** (1) **Tên + vai khớp hình đã duyệt** (đọc đầu tệp `client/scripts/quai-khung/<id>.mjs`): `quy_dien_chu` là **Quỷ Diện Chu — NHỆN mặt quỷ** (không phải rùa), `hu_cot_thuu` là **Hủ Cốt Thứu — kền kền** (không phải "Hú Cốt Thùu"); behavior đúng hình — `doc_giac_trung`/`xuong_rong_tinh`/`quy_dien_chu` = **ranged (bắn đạn)**, `sa_giac_xa` = **charger** (rắn vùi cát bật đớp, KHÔNG bắn đạn), `hu_cot_thuu` = **poisoner** (đòn nặng + độc). (2) **Chỉ dùng cơ chế có:** `behavior` melee/ranged/charger/poisoner + `slam`; quái thường **KHÔNG khiên / giảm sát thương / khiêu khích / ẩn nấp** (bỏ "Sa Giáp Hộ Thân", "Quy Giáp Hộ Thể", "Hú Cốt khiêu khích", "Phục Sa ẩn"). (3) **Mỗi loài một `element`** (đề xuất `tho`); màu đạn (độc) đặt bằng `boltElement` (tím `am`, như Độc Tước / Độc Thiềm). (4) **Chiêu trùm** lấy đúng bảng `id` + `shape` của M (hình #3801), KHÔNG đổi id/shape, Vạn Hạt Triều Bái giữ đường thẳng, KHÔNG triệu hồi. (5) Vật phẩm: bỏ phiên âm / từ vô nghĩa (`doc_giac_zhen` → `doc_giac_cham`; đặt lại "Sa Giác Kháo", "Mê Hạt Tế Bái", "Quy Giáp Phấn"). (6) Bản đồ **192 × 168**. (7) Quái bắn xa thêm dòng vào `BOLT_KINDS` (`client/src/gfx/mon-fx/mon-fx-art.ts`); nối hình là việc của I.
>
> **Nguồn — QUAN TRỌNG:** năm quái thường VÀ năm trùm đều **Tiên Giới tự đặt, KHÔNG theo nguồn** (theo kết luận `SO_LORE_ME_HAT_HOANG.md`: trong tám loài Hạt của VKTT chỉ còn **Hạt Trùng** `hat_trung` canh 0 chưa dùng, và issue KHÔNG lấy loài đó; nguồn KHÔNG còn trùm Hạt nào chưa dùng). Sổ lore chỉ cho **thể loại / không khí** (Hạt tộc bọ cạp, sa mạc, canh phế tích Trung Châu, độc) và **8 biến cố hoang mạc CHƯA dùng** cho chuỗi việc phụ (E viết sau). Động tác riêng của trùm lấy theo bảng #3683. **KHÔNG bịa "theo nguồn" cho bất kỳ loài nào ở tài liệu này.**

## 1. Quy ước bậc

- Toàn bản đồ ở **Hợp Thể (`MONSTER_REALM` 7)**, cùng bậc U Hồn Điện (miền sa mạc bao quanh điện). `minDanger` tăng CÙNG `exp` của vai (luật như `trieu-khu-quai.test.ts` / U Hồn Điện): "nhỏ ở rìa, già làng ở sâu".
- Giữ quy ước chương 7-8: **số liệu theo VAI ở bậc của bản đồ** (`docs/KHUNG_HOA_THAN.md` mục 4.1); tên / hệ / nét kể do D tự đặt theo Từ điển (KHÔNG theo nguồn).
- Quái thường KHÔNG nhân đôi với `systems/elite.ts` (năm loài đã gồm cả vai "tinh anh" `hu_cot_thuu` — chỉ chọn hệ số vai cao hơn, giống Mê Hạt Vệ / Thiên Độc Hạt ở U Hồn Điện).
- Hệ (đáp điểm 3 review A): **mỗi loài một `element`**, đề xuất **`tho` (thổ)** cho cả năm loài (Hạt tộc sa mạc). `element` quyết định khắc / bị khắc (`elementMult`, `game.ts`: nhân khắc x1,3 / bị khắc x0,8). **Màu đạn (độc) đặt riêng bằng `boltElement`** (tím `am`, nhất quán "tím = độc" như Độc Tước / Độc Thiềm / Hạt tộc U Hồn Điện) — `boltElement` CHỈ tô màu đạn client, KHÔNG đổi `elementMult`. Như vậy "độc" là lớp màu đạn, KHÔNG phải hệ mộc riêng: tránh mỗi loài hai `element`.

## 2. Số liệu theo vai (trích KHUNG mục 4.1 — Hợp Thể)

| Vai (mẫu Nguyên Anh) | Hợp Thể: máu / công / tu vi / cấp |
| --- | --- |
| Gồng lao (Hàn Lang) | 24.717 / 1.391 / 285.120 / 25 |
| Bắn đạn (Phong Nha) | 23.864 / 1.628 / 328.320 / 26 |
| Dày, đập đất (Cốt Tượng) | 100.571 / 648 / 557.280 / 26 |
| Đòn nặng + độc (Độc Tước) | 40.058 / 2.698 / 596.160 / 27 |
| Trùm (Thiên Hàn Vương) | 698.886 / 1.265 / 8.294.400 / 30 |

Giữ `attackCd`, `speed` (<= ~200), `radius`, `aggro` theo mẫu cùng vai. Người chơi Hợp Thể bậc 0 (không đồ): máu 12.847 / công 1.038 / tốc 198 / thanh 62.208.000 / đột phá 0,29 (`KHUNG_HOA_THAN.md` mục 3).

## 3. Năm quái thường (bản đồ `me_hat_hoang`; CHƯA SINH — `monsterCap: {}` tới khi A đăng ký)

Tất cả **Tự đặt, KHÔNG theo nguồn**. `minDanger` xếp theo `exp` vai (luật test quái bản đồ). **Tên + `behavior` KHỚP hình đã duyệt** (đọc đầu tệp `client/scripts/quai-khung/<id>.mjs`, đáp điểm 1+2 review A); quái thường **KHÔNG khiên / giảm sát thương / khiêu khích / ẩn nấp**.

| id | Tên (khớp hình) | Hình là gì | Hệ `element` | `behavior` | Vai (số) | Cấp | `minDanger` | Số | Nét chiến đấu (theo hình) |
| --- | --- | --- | --- | --- | --- | ---: | ---: | ---: | --- |
| `doc_giac_trung` | Độc Giác Trùng | bọ cánh cứng phun độc (Q-89) | `tho` | `ranged` | Gồng lao x0,85 | 25 | 0,15 | 16 | Bọ cánh cứng sa mạc vỏ xanh đen, sừng xương chẻ đôi, túi độc lục. Cúi sừng húc rồi **bật cánh cứng phun vòi độc qua lưng ra trước** (động tác riêng `rieng` = PHUN ĐỘC). Đạn độc `boltElement: am`. |
| `sa_giac_xa` | Sa Giác Xà | rắn sừng vùi cát bật đớp (Q-92) | `tho` | `charger` | Đòn nặng x1,0 | 26 | 0,35 | 12 | Rắn lục sừng sa mạc, yên ngựa vàng cam, đuôi lục lạc xương. **Động tác riêng = VÙI CÁT rồi bật lên đớp trong cột cát** (không phun đạn, không ẩn aggro). Charger lao đớp cận, `slam` cột cát. |
| `xuong_rong_tinh` | Xương Rồng Tinh | cây xương rồng phóng gai (Q-90) | `tho` | `ranged` | Dày (máu dày) + bắn đạn | 26 | 0,50 | 10 | Cây xương rồng cổ thụ thành tinh, hoa đỏ trên đỉnh, chân rễ bện. **Nở hoa phóng gai độc toả quanh thân** (động tác riêng `rieng`). Máu dày hơn quái bắn đạn thường (giữ vai "Dày" nhưng `behavior` ranged). Đạn gai `boltElement: am`. Bỏ "Sa Giáp Hộ Thân" (không khiên). |
| `quy_dien_chu` | **Quỷ Diện Chu** | NHỆN mặt quỷ phóng lưới tơ (Q-91) | `tho` | `ranged` | Bắn đạn x1,0 | 26 | 0,68 | 8 | **Nhện sa mạc chân dài, bụng đỏ sẫm có vằn hình MẶT QUỶ** (KHÔNG phải rùa, KHÔNG giáp dày). **Giăng lưới tơ ra trước** (động tác riêng `rieng`). Đạn tơ/độc `boltElement: am`. Bỏ "Quy Giáp Hộ Thể" (không khiên, không giảm độc). |
| `hu_cot_thuu` | **Hủ Cốt Thứu** | KỀN KỀN ăn xác quạt lốc độc (Q-93) | `tho` | `poisoner` | Đòn nặng + độc (Độc Tước) x1,1 | 27 | 0,85 | 6 | Kền kền lưng gù, cánh rách, cổ trụi võng, mặt sọ xương mỏ quặp dãi độc. Rụt cổ phóng mỏ mổ + **quạt hai cánh dựng cuộn cát độc trước mặt** (động tác riêng `rieng`). Đạn độc `boltElement: am`. Bỏ "Hú Cốt khiêu khích/suy yếu" (không taunt). Mạnh nhất quái thường. |

> **BOLT_KINDS (điểm 7):** 4 loài có đạn — `doc_giac_trung`, `xuong_rong_tinh`, `quy_dien_chu` (`ranged`) + `hu_cot_thuu` (`poisoner`) — PHẢI thêm vào `BOLT_KINDS` (`am`) trong `client/src/gfx/mon-fx/mon-fx-art.ts` (nối chung tờ đạn độc `am`, CHƯA nối hình riêng DQ-11..13 — nối hình là việc của I). `sa_giac_xa` (`charger`) KHÔNG bắn đạn nên KHÔNG cần dòng BOLT. Đừng nới test.

## 4. Năm trùm (bộ chiêu `BOSSES`, động tác theo bảng #3683, `bossViolations`)

Tất cả **Tự đặt, KHÔNG theo nguồn**. Trùm sinh sẵn <= 6 mỗi bản đồ (mục 56); bản đồ này 5 trùm. Số trùm = điểm khởi đầu, hiệu chỉnh để đội 3-4 người như Thiên Hàn Vương.

**Chiêu trùm lấy ĐÚNG bảng `id` + `shape` của M** (đã duyệt `id`+`shape` bởi A, hình 19 chiêu đã vào `main` #3801). **KHÔNG đổi id / shape, KHÔNG đổi tên chiêu, Vạn Hạt Triều Bái giữ đường thẳng, KHÔNG triệu hồi.** Số (sát thương / hồi chiêu / giai đoạn) D đặt ở lát dữ liệu qua `bossViolations`.

| id trùm (theo #3683) | Tên | Dáng (I vẽ 1:1) | Vai / số | Bộ chiêu (`id` chiêu — KHỚP #3683 / hình #3801) | Hệ |
| --- | --- | --- | --- | --- | --- |
| `song_vi_cot_hat` | Song Vĩ Cốt Hạt | bọ cạp hai đuôi, lưng xương trắng | Trùm x0,45: ~314.500 / 1.139 / 3.732.480 / cấp 30 | `doc_vi_cham` (Độc Vĩ Châm, line 320×80) · `cot_kim` (Cốt Kìm Giảo Sát, cone r140 90°) · `giao_cham` (Song Độc Giao Châm, rain r55, 6 vòng, toả 200, 300ms — động tác riêng) | thổ |
| `luu_sa_nghi_su` | Lưu Sa Nghĩ Sư | kiến sư tử nằm phễu cát | Trùm x0,45: ~314.500 / 1.139 / 3.732.480 / cấp 30 | `hat_sa` (Cuồng Sa Mê Nhãn, cone r150 120°) · `don_sa` (Độn Sa Phục Kích, blink đáp r90) · `luu_sa` (Lưu Sa Phễu, pull r220 kéo 40, nổ r80 — động tác riêng) | thổ |
| `thoi_nhat_giap_trung` | Thôi Nhật Giáp Trùng | bọ hung đẩy cầu gạch phế tích | Trùm x0,5: ~349.443 / 1.202 / 4.147.200 / cấp 30 | `lan_cau` (Thôi Nhật Lăn Cầu, charge 400×100) · `toai_gach` (Phế Gạch Phi Tán, ring 70-230) · `toai_dia` (Nhật Luân Toái Địa, circleAt self r130 — động tác riêng) · `sa_giap` (Sa Giáp Hộ Thân, buff) | thổ |
| `doc_hoa_tien_chuong` | Độc Hoa Tiên Chưởng | cây xương rồng thành tinh | Trùm x0,5: ~349.443 / 1.237 / 4.147.200 / cấp 30 | `tien_chuong` (Tiên Chưởng Loạn Kích, cone r150 120°) · `doc_phan` (Độc Hoa Phấn Vụ, pool r85, 6s) · `van_cham` (Vạn Châm Độc Hoa, ring 60-220 — động tác riêng) · `tich_thuy` (Tích Thuỷ Hồi Sinh, heal) | thổ |
| `me_hat_te_tu` | Mê Hạt Tế Tư (**trùm chính**) | nửa người nửa bọ cạp | Trùm FULL: 698.886 / 1.265 / 8.294.400 / cấp 30 | `phap_truong` (Trấn Mộ Pháp Trượng, circleAt target r90) · `doc_vi_cham` (Độc Vĩ Châm, cone r160 120°) · `chuong_hon` (Chuông Chiêu Hồn, ring 70-250) · `trieu_bai` (Vạn Hạt Triều Bái, line 460×120 — động tác riêng, GIỮ ĐƯỜNG THẲNG, KHÔNG summon) · `sa_giap` (Sa Giáp Hộ Thân, buff) | thổ |

> **Lưu ý `bossViolations`:** mọi đòn nặng nhất của trùm phải <= trần `% maxHp` (như 5 trùm Hàn Giao Lĩnh #3785, bot né hoàn hảo không trúng); `me_hat_te_tu` đa giai đoạn giữ tổng sát thương trong khung. Soạn `bosses.ts` qua `bossViolations` + chạy `can-bang` (huntFight Hợp Thể). **KHÔNG** áp luật rơi sách chiêu cho đòn trùm (đòn BOSSES không phải sách `LEARNABLE_SKILLS`). **Gỡ 5 trùm khỏi `CHO_BOSSES`** (`client/src/ct-rieng.test.ts`) trong CÙNG PR dữ liệu (hình đã vào main #3801); giữ nguyên `id`/`shape`/tên chiêu thì các ca còn lại xanh, đổi thì báo M.

## 5. Vật phẩm rơi và Linh thạch (Hợp Thể — bộ VII)

### 5.1. Nguyên liệu (tự đặt, `type: "material"`, cho bộ VII kiếm/bào/fù — khoá nguồn KHÔNG có, ghi "tự đặt")

| id dự kiến | Tên | Rơi từ (đề xuất) | Dùng ở |
| --- | --- | --- | --- |
| `doc_giac_cham` | Độc Giác Châm | `doc_giac_trung`, `sa_giac_xa` | bào VII, phù VII |
| `sa_giac_nha` | Sa Giác Nha | `sa_giac_xa`, `hu_cot_thuu` | kiếm VII |
| `quy_dien_tu` | Quỷ Diện Tơ | `quy_dien_chu`, `xuong_rong_tinh` | bào VII, phù VII |
| `hu_cot_doc_tuy` | Hủ Cốt Độc Tủy | `hu_cot_thuu` (cao), `quy_dien_chu` | kiếm VII, bào VII |
| `me_hat_tinh` | Mê Hạt Tinh | bốn trùm phụ (100 % mỗi con một món) | kiếm VII / phù VII |
| `nhat_luan_tan` | Nhật Luân Tàn (vụn phế tích) | `thoi_nhat_giap_trung` (100 %) | phù VII |
| `me_hat_chu_tinh` | Mê Hạt Chủ Tinh | `me_hat_te_tu` (100 %) | story / bộ VII cốt |

> **Đặt lại tên (điểm 5 review A):** `doc_giac_zhen` → `doc_giac_cham` (bỏ phiên âm `zhen`); bỏ "Sa Giác **Kháo**" (`sa_giac_kheo` → `sa_giac_nha` — răng rắn), "Mê Hạt **Tế Bái**" (`me_hat_te_bai` → `me_hat_tinh` — tinh hoa), "Quy **Giáp** Phấn" (`quy_giap_phan` → `quy_dien_tu` — tơ nhện, vì `quy_dien_chu` là NHỆN KHÔNG phải rùa giáp); "Hú Cốt" → "**Hủ Cốt**" (khớp tên quái). Tất cả là tiếng Việt có nghĩa, KHÔNG phiên âm Hán, KHÔNG từ vô nghĩa.
>
> Một món cốt truyện cho chuỗi việc phụ Mê Hạt Hoang (E viết sau) sẽ thêm ở lát dữ liệu; `sellPrice 0`, bị nhiệm vụ lấy khi trả (không "nguyên liệu chết", `check:content`). **Nguồn:** tất cả tự đặt — KHÔNG có khoá `item.*` VKTT tương ứng (sổ lore xác nhận KHÔNG còn loài Hạt chưa dùng). Ghi `docs/NGUON_NOI_DUNG.md` mục 3 là `du_lieu` (tự đặt, KHÔNG theo nguồn) cho từng món.

### 5.2. Linh thạch

Theo nhịp Hợp Thể (`KHUNG_HOA_THAN.md` mục 3: solo ~23,8-29 nghìn/giờ). Đề xuất ban đầu (hiệu chỉnh `can-bang`): quái thường 300-900/con theo vai; trùm phụ ~3.000-5.000; trùm chính `me_hat_te_tu` ~8.000-12.000. **Chốt số thật ở lát dữ liệu** để không vượt ~1,5× bãi tốt nhất cùng bậc (mục tiêu `docs/CAN_BANG.md`).

### 5.3. Sách chiêu

Mê Hạt Hoang **KHÔNG thêm sách chiêu mới** ở lát này (U Hồn Điện bậc 7 đã có ba chiêu GỐC Hợp Thể: Độc Hoa Khai Nở / Bão Cát Phong Tỏa / Giáp Cát Hộ Thể — PR #1695). Trùm Mê Hạt Hoang chỉ có đòn BOSSES (không rơi sách). Nếu muốn sách mới thì làm riêng, tránh phình `skill-kit.test` / `skills-dps.test`.

## 6. Vị trí trong bản đồ, monsterCap và ngân sách hiệu năng

- **monsterCap đề xuất (tổng 57, trùm 5 <= 6, tổng < ~70):**
  `{ doc_giac_trung: 16, sa_giac_xa: 12, xuong_rong_tinh: 10, quy_dien_chu: 8, hu_cot_thuu: 6, song_vi_cot_hat: 1, luu_sa_nghi_su: 1, thoi_nhat_giap_trung: 1, doc_hoa_tien_chuong: 1, me_hat_te_tu: 1 }`
- **CHƯA SINH:** map `me_hat_hoang` CHƯA đăng ký. A đăng ký sau (đóng trong `CLOSED_MAPS`); lúc đó mới điền `monsterCap` vào `shared/maps/me_hat_hoang.json` + `PROCEDURAL_MAPS` (`shared/src/map.ts`), chạy `npm run map:build -w server -- me_hat_hoang`. NPC / nhiệm vụ / chuỗi việc phụ (8 biến cố hoang mạc CHƯA dùng: `chain.hd_mac_dao_mo`, `hd_mac_di_chi_duoi_cat`, `hd_mac_ham_mo_thu_hai`, `hd_mac_bao_cat`, `hd_mac_doan_lac_da_ma`, ...) giao E sau.
- **Hình:** 5 quái + 5 trùm (Q-89..93 + T-35..39, I vẽ) — **khi hình vào `main` thì gỡ id khỏi `CHO_DU_LIEU`** (`client/scripts/motion-budget.test.ts`); trước đó giữ ở `CHO_DU_LIEU` để test xanh. Icon kinh quyển KHÔNG cần (KHÔNG thêm sách chiêu).
- **Đạn quái (điểm 7):** 4 loài có đạn (`doc_giac_trung`, `xuong_rong_tinh`, `quy_dien_chu`, `hu_cot_thuu`) thêm vào `BOLT_KINDS` (`am`) trong `client/src/gfx/mon-fx/mon-fx-art.ts` (CHƯA nối hình riêng DQ-11..13 — việc của I); `sa_giac_xa` (charger) KHÔNG cần. Đừng nới test.
- **Kiểm tải:** `npm run bench -w server` (byte/tick, tick < 10 ms) + `-- --crowd` khi A đăng ký bản đồ; 5 trùm <= 6.

## 7. Checklist lát dữ liệu (làm sau khi A chốt bản đề xuất này; PR `shared/`, A review)

1. **Lát A — 5 quái thường:** `game.ts` `MONSTERS` (mỗi loài `element: "tho"`, `behavior` theo mục 3: `doc_giac_trung`/`xuong_rong_tinh`/`quy_dien_chu` = `ranged` + `boltElement: "am"`, `sa_giac_xa` = `charger`, `hu_cot_thuu` = `poisoner` + `boltElement: "am"`; vai/số theo mục 3, KHÔNG khiên/taunt/ẩn), `MONSTER_REALM` thêm 10 dòng (5 quái + 5 trùm bậc 7 — bắt buộc cho `book-drop-realm.test.ts` dù KHÔNG rơi sách, ghi chú bậc), `DROP_TABLES` nguyên liệu, `currency.ts` Linh thạch, test `me-hat-hoang-quai.test.ts` (khớp behavior/element/vai/cấp/minDanger).
2. **Lát A2 — đạn client (điểm 7):** thêm `doc_giac_trung`, `xuong_rong_tinh`, `quy_dien_chu`, `hu_cot_thuu` vào `BOLT_KINDS` (`am`) trong `client/src/gfx/mon-fx/mon-fx-art.ts` (KHÔNG nối hình DQ-11..13 — việc của I); chạy `mon-fx` test xanh, KHÔNG nới test.
3. **Lát B — 5 trùm:** `bosses.ts` qua `bossViolations` + bot né hoàn hảo (đòn <= trần %maxHp), dùng ĐÚNG bộ chiêu `id`+`shape` mục 4, `can-bang` huntFight Hợp Thể. **Gỡ 5 trùm khỏi `CHO_BOSSES`** (`client/src/ct-rieng.test.ts`) trong CÙNG PR (hình #3801 đã vào main); đổi id/shape/tên thì báo M.
4. **Lát C — nguyên liệu + Linh thạch:** `items.ts` / `recipes.ts` (cho bộ VII, nếu bộ VII chưa đủ thì nối cùng lát bộ VII; id/tên theo mục 5.1 đã đặt lại), `check:content`.
5. **Bản đồ:** cỡ **192 × 168** (KHÔNG phải 128 × 112); A đăng ký `me_hat_hoang` sau (đóng `CLOSED_MAPS`) — lát dữ liệu CHƯA sinh, chỉ chuẩn bị số.
6. **Gỡ `CHO_DU_LIEU`** (khi hình vào main) + ghi nguồn `NGUON_NOI_DUNG.md` mục 3 + từ điển `glossary.ts` / `docs/TU_DIEN_TIEN_GIOI.md` (5 quái + 5 trùm + Mê Hạt Hoang).
7. **Gate Dev D:** full `npm test`, `npm run typecheck`, lint, prettier, `check:content`, `can-bang` (sinh lại `docs/CAN_BANG.md` nếu đổi số quái/rơi/tu vi), `so-tay-quai` xanh.

## 8. Câu hỏi mở (không chặn lát dữ liệu)

1. **Bộ VII (Hợp Thể đồ):** U Hồn Điện đã có bộ VII (PR #1683)? Nếu rồi, nguyên liệu Mê Hạt Hoang cho đúng bộ VII hiện có; nếu chưa, lát C nối cùng bộ VII.
2. **Trùm chính `me_hat_te_tu` đa giai đoạn:** giữ 2 giai đoạn như đề xuất, hay một giai đoạn cho gọn (giống Tử Sa Hạt Vương)? A chốt khi duyệt số.
3. **Tên quái/tên vật phẩm:** đã KHỚP hình đã duyệt (bản 2); người dùng / A có thể đổi tên hiển thị trước khi nhập (KHÔNG đổi `id` — đổi id = sửa test + hình map + tên thẻ CT). Tên chiêu trùm KHÔNG đổi (khóa theo hình #3801).
