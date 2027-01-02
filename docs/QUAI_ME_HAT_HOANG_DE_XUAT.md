# Quái, trùm, đồ và chiêu đề xuất cho Mê Hạt Hoang (bản đồ nhánh Hợp Thể)

> Giai đoạn 1 của issue **#3746** [D] (mục 134 / 144, đợt 5 #3423): **chỉ tài liệu**, chưa có dòng dữ liệu nào. Khuôn theo `docs/QUAI_LUYEN_HU_HOP_THE_DE_XUAT.md` (chương 7-8) và `docs/KHUNG_HOA_THAN.md` mục 4.1. Refs #3683 (bảng trùm), `docs/SO_LORE_ME_HAT_HOANG.md` (sổ lore + biến cố), #3679/#3692/#3693/#3698 (hình I).
>
> **Trạng thái: bản 1.** Mọi SỐ là điểm khởi đầu theo KHUNG (hiệu chỉnh bằng `huntRate` / `huntFight` ở lát dữ liệu); id là DỰ KIẾN (trùng QUAI_KHUNG / bảng #3683). **A chốt (người dùng đổi được, đã ghi `questions.md`):** Mê Hạt Hoang là bản đồ nhánh ở **Hợp Thể (`MONSTER_REALM` 7)**, cùng bậc U Hồn Điện, cổng nối từ `u_hon_dien`, ~128 × 112 ô.
>
> **Nguồn — QUAN TRỌNG:** năm quái thường VÀ năm trùm đều **Tiên Giới tự đặt, KHÔNG theo nguồn** (theo kết luận `SO_LORE_ME_HAT_HOANG.md`: trong tám loài Hạt của VKTT chỉ còn **Hạt Trùng** `hat_trung` canh 0 chưa dùng, và issue KHÔNG lấy loài đó; nguồn KHÔNG còn trùm Hạt nào chưa dùng). Sổ lore chỉ cho **thể loại / không khí** (Hạt tộc bọ cạp, sa mạc, canh phế tích Trung Châu, độc) và **8 biến cố hoang mạc CHƯA dùng** cho chuỗi việc phụ (E viết sau). Động tác riêng của trùm lấy theo bảng #3683. **KHÔNG bịa "theo nguồn" cho bất kỳ loài nào ở tài liệu này.**

## 1. Quy ước bậc

- Toàn bản đồ ở **Hợp Thể (`MONSTER_REALM` 7)**, cùng bậc U Hồn Điện (miền sa mạc bao quanh điện). `minDanger` tăng CÙNG `exp` của vai (luật như `trieu-khu-quai.test.ts` / U Hồn Điện): "nhỏ ở rìa, già làng ở sâu".
- Giữ quy ước chương 7-8: **số liệu theo VAI ở bậc của bản đồ** (`docs/KHUNG_HOA_THAN.md` mục 4.1); tên / hệ / nét kể do D tự đặt theo Từ điển (KHÔNG theo nguồn).
- Quái thường KHÔNG nhân đôi với `systems/elite.ts` (năm loài đã gồm cả vai "tinh anh" `hu_cot_thuu` — chỉ chọn hệ số vai cao hơn, giống Mê Hạt Vệ / Thiên Độc Hạt ở U Hồn Điện).
- Hệ: Hạt tộc = **thổ + mộc (độc)** (giống U Hồn Điện). Mọi loài Mê Hạt Hoang gắn hệ thổ + mộc; `MonsterKind.element` đặt thì chiêu người chơi lên quái nhân khắc x1,3 / bị khắc x0,8 (`game.ts`).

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

Tất cả **Tự đặt, KHÔNG theo nguồn**. `minDanger` xếp theo `exp` vai (luật test quái bản đồ).

| id dự kiến | Tên | Hệ | Vai | Cấp | `minDanger` | Số | Nét chiến đấu (tự đặt theo thể loại sa mạc / bọ cạp) |
| --- | --- | --- | --- | ---: | ---: | ---: | --- |
| `doc_giac_trung` | Độc Giác Trùng | thổ + mộc | Gồng lao x0,85 | 25 | 0,15 | 16 | Bọ cánh cứng một sừng đục hang, nhô ra húc. **Yêu Nha Phệ** (cắn) + **Độc Giác Xung** (húc thẳng, báo trước ngắn); "sừng rỉ nhựa độc, vết húc sưng tấy" |
| `sa_giac_xa` | Sa Giác Xà | thổ + mộc | Bắn đạn x1,0 | 26 | 0,35 | 12 | Rắn cát sừng cong, ẩn dưới cát phun độc từ xa. **Sa Độc Phun** (đạn độc toả, khoảng cách) + **Phục Sa** (núp cát, aggro trễ) |
| `xuong_rong_tinh` | Xương Rồng Tinh | thổ + mộc | Dày, đập đất x0,9 | 26 | 0,50 | 10 | Cây xương rồng thành tinh, gai dày. **Xương Rồng Tán** (bắn gai thành dải) + **Sa Giáp Hộ Thân** (giảm sát thương nhận ngắn); thân trương gai khi có người lại gần |
| `quy_dien_chu` | Quy Điện Chủ | thổ + mộc | Dày x1,15 | 26 | 0,68 | 8 | Rùa đá canh phế tích Trung Châu, giáp dày, chậm. **Quy Giáp Hộ Thể** (khiên/giảm độc), **Phế Tích Chấn** (đập đất vùng); aggro thấp, "canh cửa đá không dời" (giống Hạt Vệ canh mộ) |
| `hu_cot_thuu` | Hú Cốt Thùu | thổ + mộc | Đòn nặng + độc x1,1 | 27 | 0,85 | 6 | Yêu quái xương khô hú gọi bầy, mạnh nhất quái thường. **Hú Cốt** (khiêu khích/làm suy yếu vùng ngắn) + **Độc Trào Hú** (đòn nặng + độc); "hú một tiếng, cát trước mặt nở hoa độc" |

## 4. Năm trùm (bộ chiêu `BOSSES`, động tác theo bảng #3683, `bossViolations`)

Tất cả **Tự đặt, KHÔNG theo nguồn**. Trùm sinh sẵn <= 6 mỗi bản đồ (mục 56); bản đồ này 5 trùm. Số trùm = điểm khởi đầu, hiệu chỉnh để đội 3-4 người như Thiên Hàn Vương.

| id (theo #3683) | Tên | Dáng (I vẽ 1:1) | Vai / số | Động tác riêng (chính, theo #3683) + bổ sung | Hệ |
| --- | --- | --- | --- | --- | --- |
| `song_vi_cot_hat` | Song Vĩ Cốt Hạt | bọ cạp hai đuôi, lưng xương trắng | Trùm x0,45: ~314.500 / 1.139 / 3.732.480 / cấp 30 | **Song Độc Giao Châm** (châm chính: hai đuôi châm độc chéo, đòn nặng + độc); bổ sung Sa Giáp Hộ Thân (khiên), Độc Vĩ Châm | thổ + mộc |
| `luu_sa_nghi_su` | Lưu Sa Nghĩ Sư | kiến sư tử nằm phễu cát | Trùm x0,45: ~314.500 / 1.139 / 3.732.480 / cấp 30 | **Lưu Sa Phễu** (phễu hút: kéo chậm cả vùng, khống chế ngắn); bổ sung Sa Giáp, cát bay (đạn) | thổ + mộc |
| `thoi_nhat_giap_trung` | Thôi Nhật Giáp Trùng | bọ hung đẩy cầu gạch phế tích | Trùm x0,5: ~349.443 / 1.202 / 4.147.200 / cấp 30 | **Nhật Luân Toái Địa** (đòn đập đất vùng lớn, báo trước dài — "đẩy cầu gạch nghiền nát phế tích"); bổ sung Sa Giáp | thổ + mộc |
| `doc_hoa_tien_chuong` | Độc Hoa Tiên Chưởng | cây xương rồng thành tinh | Trùm x0,5: ~349.443 / 1.237 / 4.147.200 / cấp 30 | **Vạn Châm Độc Hoa** (bão kim độc: bắn ngàn gai độc toả cả bãi + zone độc); bổ sung Xương Rồng Tán mở rộng | thổ + mộc |
| `me_hat_te_tu` | Mê Hạt Tế Tư (**trùm chính**) | nửa người nửa bọ cạp | Trùm FULL: 698.886 / 1.265 / 8.294.400 / cấp 30 | **Vạn Hạt Triều Bái** (ultimate: triệu hồi bão hạt độc cả bản đồ, đa giai đoạn); giai đoạn 1 Độc Vĩ Châm + Song Độc Giao Châm, giai đoạn 2 (< 50 %, "cuồng nộ") thêm Sa Giáp Hộ Thân + Lưu Sa Phễu | thổ + mộc |

> **Lưu ý `bossViolations`:** mọi đòn nặng nhất của trùm phải <= trần `% maxHp` (như 5 trùm Hàn Giao Lĩnh #3785, bot né hoàn hảo không trúng); giai đoạn 2 của `me_hat_te_tu` giữ tổng sát thương trong khung. Soạn `bosses.ts` qua `bossViolations` + chạy `can-bang` (huntFight Hợp Thể). **KHÔNG** áp luật rơi sách chiêu cho đòn trùm (đòn BOSSES không phải sách `LEARNABLE_SKILLS`).

## 5. Vật phẩm rơi và Linh thạch (Hợp Thể — bộ VII)

### 5.1. Nguyên liệu (tự đặt, `type: "material"`, cho bộ VII kiếm/bào/fù — khoá nguồn KHÔNG có, ghi "tự đặt")

| id dự kiến | Tên | Rơi từ (đề xuất) | Dùng ở |
| --- | --- | --- | --- |
| `doc_giac_zhen` | Độc Giác Châm | `doc_giac_trung`, `sa_giac_xa` | bào VII, phù VII |
| `sa_giac_kheo` | Sa Giác Kháo | `sa_giac_xa`, `hu_cot_thuu` | kiếm VII |
| `quy_giap_phan` | Quy Giáp Phấn | `quy_dien_chu`, `xuong_rong_tinh` | bào VII, phù VII |
| `hu_cot_doc_tuy` | Hú Cốt Độc Tủy | `hu_cot_thuu` (cao), `quy_dien_chu` | kiếm VII, bào VII |
| `me_hat_te_bai` | Mê Hạt Tế Bái | bốn trùm phụ (100 % mỗi con một món) | kiếm VII / phù VII |
| `nhat_luan_tan` | Nhật Luân Tàn | `thoi_nhat_giap_trung` (100 %) | phù VII |
| `me_hat_chu_tan` | Mê Hạt Chủ Tàn | `me_hat_te_tu` (100 %) | story / bộ VII cốt |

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
- **Kiểm tải:** `npm run bench -w server` (byte/tick, tick < 10 ms) + `-- --crowd` khi A đăng ký bản đồ; 5 trùm <= 6.

## 7. Checklist lát dữ liệu (làm sau khi A chốt bản đề xuất này; PR `shared/`, A review)

1. **Lát A — 5 quái thường:** `game.ts` `MONSTERS` (hệ thổ+mộc, vai/số theo mục 3), `MONSTER_REALM` thêm 10 dòng (5 quái + 5 trùm bậc 7 — bắt buộc cho `book-drop-realm.test.ts` dù KHÔNG rơi sách, ghi chú bậc), `DROP_TABLES` nguyên liệu, `currency.ts` Linh thạch, test `me-hat-hoang-quai.test.ts` (khớp vai/cấp/minDanger).
2. **Lát B — 5 trùm:** `bosses.ts` qua `bossViolations` + bot né hoàn hảo (đòn <= trần %maxHp), `can-bang` huntFight Hợp Thể.
3. **Lát C — nguyên liệu + Linh thạch:** `items.ts` / `recipes.ts` (cho bộ VII, nếu bộ VII chưa đủ thì nối cùng lát bộ VII), `check:content`.
4. **Gỡ `CHO_DU_LIEU`** (khi hình vào main) + ghi nguồn `NGUON_NOI_DUNG.md` mục 3 + từ điển `glossary.ts` / `docs/TU_DIEN_TIEN_GIOI.md` (5 quái + 5 trùm + Mê Hạt Hoang).
5. **Gate Dev D:** full `npm test`, `npm run typecheck`, lint, prettier, `check:content`, `can-bang` (sinh lại `docs/CAN_BANG.md` nếu đổi số quái/rơi/tu vi), `so-tay-quai` xanh.

## 8. Câu hỏi mở (không chặn lát dữ liệu)

1. **Bộ VII (Hợp Thể đồ):** U Hồn Điện đã có bộ VII (PR #1683)? Nếu rồi, nguyên liệu Mê Hạt Hoang cho đúng bộ VII hiện có; nếu chưa, lát C nối cùng bộ VII.
2. **Trùm chính `me_hat_te_tu` đa giai đoạn:** giữ 2 giai đoạn như đề xuất, hay một giai đoạn cho gọn (giống Tử Sa Hạt Vương)? A chốt khi duyệt số.
3. **Tên tạm:** năm quái + năm trùm đều tên tạm do D chốt; người dùng / A có thể đổi trước khi nhập. id đã cố định theo issue / #3683 (đổi id = sửa test + hình map).
