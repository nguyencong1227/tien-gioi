# Quái, trùm Hàn Giao Lĩnh — bảng để Dev I vẽ (Mục 121, #3425)

> Thuộc #3423 (mục 121). **Chỉ tài liệu, CHƯA có dòng dữ liệu nào vào game** — bảng này để Dev I vẽ hình. Dữ liệu vào `game.ts` / `bosses.ts` là các lát sau (khi bản đồ `han_giao_linh` đã đăng ký, như chương 5-8).
> Bản đồ `han_giao_linh`: 128 × 112 ô, **Luyện Hư (realm 6)**, một cổng nối `trieu_khu`, một trại dân cư 4 NPC, **hồ lạnh đóng băng + núi tuyết**, Giao tộc giữ luật cổ, canh mộ cổ.
> Nguồn: chỉ bản sao `~/TT/van-kiep-tu-tien-clone` (`site/assets/content-ClG6Ha-i.json`, bản tiếng Việt, KHÔNG `content-zh-*`, không `ten_han`). Khi nhập dữ liệu thật, mỗi con ghi một dòng ở `docs/NGUON_NOI_DUNG.md` mục 3 (`du_lieu`).
> **Trạng thái: bản phác 1.** Mọi SỐ là điểm khởi đầu theo KHUNG (`docs/QUAI_LUYEN_HU_HOP_THE_DE_XUAT.md` mục 2); id là DỰ KIẾN. **Lore của Dev G (#3424) CHƯA có** — bảng này dùng nguồn VKTT + chủ đề bản đồ, sẽ tinh chỉnh khi G chốt.

## 1. Quy ước bậc & vai (giống chương 7-8)

- Cả bản đồ ở **một bậc: Luyện Hư (`MONSTER_REALM` 6)**. Nguồn VKTT dừng ở `canh_gioi` 5 (Hóa Thần); giữ TÊN / hệ / chiêu / nét kể của nguồn, **bỏ bậc nguồn**, số liệu theo VAI ở bậc 6 (`docs/KHUNG_HOA_THAN.md` mục 4.1).
- Số liệu theo vai (trích `QUAI_LUYEN_HU_HOP_THE_DE_XUAT.md` mục 2, mẫu Nguyên Anh → Luyện Hư):

| Vai | máu / công / tu vi / cấp |
| --- | --- |
| Gồng lao | 13.943 / 805 / 47.520 / 22 |
| Bắn đạn | 13.462 / 943 / 54.720 / 23 |
| Dày, đập đất | 56.732 / 375 / 92.880 / 23 |
| Đòn nặng (+độc) | 22.597 / 1.562 / 99.360 / 24 |
| Trùm (chương) | 394.242 / 732 / 1.382.400 / 27 |

- `radius` / `aggro` theo mẫu cùng vai (`game.ts`): Gồng lao r14/a280, Bắn đạn r13/a300, Dày r22/a150 (+slam), Đòn nặng r13/a240, Trùm r30-34/a320 (+slam).
- **Báo trước (telegraph):** chiêu có `hoi` (windup) >= 2 từ nguồn đều báo trước — Dev I vẽ vòng / nón / điểm đến trước khi đòn ra. `dang` nguồn: `cong`=đánh, `khong_che`=kiểm soát (choáng/kéo/mê), `thu`=giáp/khiên, `hoi_phuc`=hồi máu.

## 2. Chọn loài — đã lọc trùng

**KHÔNG trùng 6 loài Giao đã có** (Hàn Giao Ấu, Huyền Băng Giao, Hàn Giao Hộ Vệ, Giao Hoàng, Trầm Uyên Lão Giao, Long Huyết Giao Vương) VÀ **KHÔNG trùng loài đã gán bản đồ khác** (kiểm tra `shared/maps/*.json` monsterCap). Chủ đề Hàn Giao Lĩnh = **hồ băng / núi tuyết / mộ cổ canh giữ**, nên hệ trọng tâm **băng + thủy + phong**; tránh hỏa / độc (thuộc chương khác) và tránh các loài hồn-quỷ thuần thuộc U Hồn Điện.

> Lưu ý chọn lọc: ứng viên realm-6 (canh_gioi 5) hệ lạnh KHÔNG dùng còn rất hẹp — hầu loài thủy-băng mạnh đã gán bản đồ khác (Phúc Hải Giao, Trấn Uyên Giao…), các loài hồn/quỷ hệ thủy-băng còn lại thuộc chủ đề U Hồn Điện. Nên bảng có **2 loài nâng từ canh_gioi 4 → bậc 6** (Lăng Vân Bằng, Bối Sơn Quy) để đủ phong cách bay + mai rùa canh hồ; khi G có lore sẽ tinh chỉnh.

## 3. Quái thường (7 loài, chưa sinh)

| id dự kiến | Tên (nguồn) | Hệ | Vai | Cấp | radius / aggro | Chiêu báo trước (từ nguồn) | Vùng đề xuất | Khoá nguồn |
| --- | --- | --- | --- | ---: | --- | --- | --- | --- |
| `liet_khong_ung` | **Liệt Không Ưng** | kim + phong | Bắn đạn x1,0 | 23 | 13 / 300 | Ưng Kích Trường Không (phóng lao lao thẳng, hoi2), Phong Ảnh Tập Sát (xé bóng, hoi1), Yêu Hống (choáng ngắn, hoi4) | cao nguyên / đỉnh núi | `enemy.liet_khong_ung` (canh_gioi 5) |
| `han_uyen_bang_vuong` | **Hàn Uyên Bằng Vương** | phong + băng | Bắn đạn x1,1 | 24 | 13 / 300 | Phù Diêu Cửu Vạn (đòn nặng bay, hoi4), Tuyết Vũ Già Thiên (bão tuyết cả bãi, hoi4), Hàn Vũ Tiễn (mưa tiễn băng, hoi2) | đỉnh núi lạnh, canh mỏm đá | `enemy.han_uyen_bang_vuong` (canh_gioi 5) |
| `han_son_quy` | **Hàn Sơn Quỷ** | băng | Bắn đạn x0,95 (hồn băng) | 23 | 13 / 260 | Hàn Phách Khiếu (hú gây lở tuyết + đóng băng hơi thở, hoi3), Âm Phong (đạn âm, hoi0) | sườn núi bão tuyết, lối lên trại | `enemy.han_son_quy` (canh_gioi 4 → 6) |
| `boi_son_quy` | **Bối Sơn Quy** | thổ + thủy | Gồng lao x1,05 (mai rùa canh hồ) | 22 | 22 / 170 | Bối Sơn Trấn Hải (đòn nặng vỗ sóng băng, hoi3), Huyền Giáp Bế Thủ (giáp giảm sát thương, thu), Thổ Tức | bờ hồ băng, bãi neo | `enemy.boi_son_quy` (canh_gioi 4 → 6) |
| `lang_van_bang` | **Lăng Vân Bằng** | phong + băng | Bắn đạn x0,9 | 22 | 13 / 300 | Băng Phong Nhả (phóng nhả gió-băng, hoi2), Tuyết Vũ Già Thiên (bão tuyết, hoi4), Hàn Vũ Tiễn (hoi2) | bay trên hồ băng | `enemy.lang_van_bang` (canh_gioi 4 → 6) |
| `tran_mon_thach_tuong` | **Trấn Môn Thạch Tướng** | thổ + kim | Dày x1,0 (thạch tướng canh mộ) | 23 | 22 / 150 | Sơn Băng Địa Liệt (đập đất cả vùng, hoi4), Lạc Thạch Kích (ném đá, hoi0), Thạch Hóa Nhãn (mắt đá hoá đá ngắn, hoi4) | cổng mộ cổ | `enemy.tran_mon_thach_tuong` (canh_gioi 5) |
| `co_an_linh` | **Cổ Ấn Linh** | kim + thổ | Đòn nặng x0,95 (ấn đồng thiêng) | 24 | 15 / 260 | Cổ Ấn Trấn Sơn (ấn đá đè cả vùng, hoi4), Ấn Văn Phong Mạch (choáng, hoi4), Cổ Ấn Kích (đòn nặng, hoi0) | giữa điện đổ trong mộ | `enemy.co_an_linh` (canh_gioi 5) |

`monsterCap` đề xuất (tổng 42, chưa sinh — ghi vào `shared/maps/han_giao_linh.json` + `PROCEDURAL_MAPS` khi đăng ký): `{ liet_khong_ung: 10, han_uyen_bang_vuong: 6, han_son_quy: 8, boi_son_quy: 6, lang_van_bang: 6, tran_mon_thach_tuong: 4, co_an_linh: 2 }`. `minDanger` xếp theo vai khi có dữ liệu thật (Bắn đạn < Đòn nặng < Dày).

## 4. Trùm (5 trùm sinh sẵn, <= 6 mỗi bản đồ, mục 56)

| id dự kiến | Tên | Vai / số | Bộ chiêu (mô tả; soạn `bosses.ts`) | Vùng | Nguồn |
| --- | --- | --- | --- | --- | --- |
| `quy_vuong` | **Quỷ Vương** (trùm chương — chúa mộ cổ) | Trùm: 394.242 / 732 / 1.382.400 / cấp 27, hệ thủy + băng | Vạn Hồn Phệ (đòn nặng hút hồn, hoi3), Bách Quỷ Dạ Hành (gọi quỷ tốt chui lên thành hàng, hoi4), U Minh Trấn Hồn (choáng cả bãi, hoi5), Thôn Hồn Bổ Thân (hồi máu khi ăn hồn, hoi5) | ngai mộ cổ (đàn tế giữa hồ) | `enemy.quy_vuong` (canh_gioi 5) |
| `bat_hoa_cot` | **Bất Hóa Cốt** (trùm nhỏ — xác canh quan tài) | máu x0,55, công x0,9, tu vi x0,55; hệ thổ + kim | Thi Thân Chàng (vụt tới cắn, hoi2), Thi Sát Vụ (sương thi cả bãi, hoi4), Phệ Huyết Trảo (hút máu, hoi0) — **xương hóa đồng, chém gãy tự liền** (nét kể, cần cơ chế hồi nhẹ) | quan tài đá đen | `enemy.bat_hoa_cot` (canh_gioi 5) |
| `van_oan_quy` | **Vạn Oán Quỷ** (trùm nhỏ — oán hồn hồ băng) | máu x0,5, công x0,9, tu vi x0,5; hệ thủy + băng | Quỷ Khốc (đòn âm toả, hoi3), U Minh Dẫn Hồn (kéo chậm, hoi5), Âm Phong (đạn, hoi0) — **chém tan tách ra mấy khối** (nét kể, cơ chế split tuỳ chọn) | đầm sương hồ băng | `enemy.van_oan_quy` (canh_gioi 5) |
| `phu_nhac_quy` | **Phụ Nhạc Quy** (trùm nhỏ — mai rùa canh hồ) | máu x0,5, công x0,85, tu vi x0,5; hệ thổ + thủy | Bối Sơn Trấn Hải (đòn nặng vỗ sóng, hoi3), Huyền Giáp Bế Thủ (giáp, thu), Thổ Tức — **mai nổi giữa hồ thành hòn đảo** (nét kể) | giữa hồ băng | `enemy.phu_nhac_quy` (canh_gioi 5) |
| `doan_thien_chien_hon` | **Đoạn Thiên Chiến Hồn** (trùm nhỏ — tướng mộ chiến sĩ) | máu x0,6, công x0,95, tu vi x0,6; hệ kim + lôi | Đoạn Thiên Nhất Kích (đòn nặng chí mạng, hoi5), Chiến Kỳ Quyển Vân (gọi quân âm, hoi4), Âm Sát Trảm (đòn nặng, hoi3) — **cầm cờ chết đứng, gió thổi cờ quân âm đứng dậy** | mộ chiến sĩ | `enemy.doan_thien_chien_hon` (canh_gioi 5) |

> Ghi chú: số trùm = 5 (trong trần 6). Nếu G muốn thêm trùm giao-trại (một con Giao giữ luật cổ canh cổng trại) thì có thể dùng `phuc_hai_giao` / `tran_uyen_giao` (canh_gioi 4, hệ thủy-băng, KHÔNG trùng 6 loài Giao đã có) — để ngỏ, chờ G.

## 5. Vật phẩm & chiêu (dự kiến, chi tiết ở `QUAI_LUYEN_HU_HOP_THE_DE_XUAT.md`)

- **Nguyên liệu:** đề xuất lấy từ yeu_tai hệ băng/thủy/phong tương ứng (gân/băng phiếm/vảy mai rùa/ấn đồng…), ghi nguồn `item.*` khi nhập. Cốt truyện: mảnh bia mộ / ấn đồng rơi từ trùm mộ.
- **Sách chiêu Luyện Hư (`reqRealm` 6):** rơi từ quái cùng bậc — đề xuất chiêu băng (vùng làm chậm) / phong (bắn xuyên) / thổ-kim (khiên). Tuỳ chọn nguồn: `item.thai_am_han_kinh` (băng), chiêu phong từ Bằng tộc. **Mỗi chiêu mới cần:** `book-drop-realm.test` (rarity>=2 có nơi rơi cùng bậc), icon (`gen-assets.mjs` BOOKS), vào `FX_CAST_SKILLS`; chiêu hình MỚI chạy `npm run e2e:chieu-moi -w server`.
- Chi tiết vật phẩm / bộ đồ VI / chiêu: kế thừa `QUAI_LUYEN_HU_HOP_THE_DE_XUAT.md` mục 5 (bộ VI Luyện Hư đã chốt).

## 6. Ngân sách hiệu năng & checklist

- `monsterCap` tổng (42 thường + 5 trùm = 47) khi đăng ký bản đồ; chạy `npm run bench -w server` + `-- --crowd` (byte/tick, tick<10 ms), ba-trùm-quy_tam <= 6.
- Hình quái mới: đi gói atlas RIÊNG (như chương 5-8), ảnh tạm bí danh khung có sẵn tới khi I vẽ.
- Ghi nguồn (`NGUON_NOI_DUNG.md` mục 3), CREDITS (icon), CHANGELOG khi có dữ liệu thật.
- Từ điển: thêm tên mới (Liệt Không Ưng, Hàn Uyên Bằng Vương, Hàn Sơn Quỷ, Bối Sơn Quy, Lăng Vân Bằng, Trấn Môn Thạch Tướng, Cổ Ấn Linh, Quỷ Vương, Bất Hóa Cốt, Vạn Oán Quỷ, Phụ Nhạc Quy, Hổ Hoàng Tàn Hồn, Đoạn Thiên Chiến Hồn…) vào `shared/src/glossary.ts` + `docs/TU_DIEN_TIEN_GIOI.md` trong PR `shared/` riêng khi nhập dữ liệu.

## 7. Câu hỏi mở (cho Dev A / Dev G)

1. **Lore của G (#3424):** bảng này là phác không lore. Khi G chốt mạch truyện Hàn Giao Lĩnh (Giao tộc giữ luật cổ canh mộ — mộ của ai? vì sao hồ đóng băng? đàn tế giữa hồ để làm gì?), sẽ tinh chỉnh tên / vai / vùng / trùm chương.
2. **2 loài nâng từ canh_gioi 4 (Lăng Vân Bằng, Bối Sơn Quy):** có nên thay bằng loài canh_gioi 5 khác khi G gợi ý, hay giữ để đủ phong cách bay + mai rùa?
3. **Trùm chương là Quỷ Vương:** hợp "canh mộ cổ" nhưng là loài hồn-quỷ; nếu G muốn trùm là một con Giao cổ (thuộc tộc bản đồ) thì đổi sang `phuc_hai_giao` / `tran_uyen_giao` nâng bậc.
4. **Cơ chế đặc biệt** (Bất Hóa Cốt tự liền, Vạn Oán Quỷ tách khối): làm thật hay chỉ nét kể hình ảnh? Để A chốt khi có dữ liệu.
