# Quái, trùm Hàn Giao Lĩnh — bảng để Dev I vẽ (Mục 121, #3425)

> Thuộc #3423 (mục 121). **Chỉ tài liệu, CHƯA có dòng dữ liệu nào vào game** — bảng này để Dev I vẽ hình. Dữ liệu vào `game.ts` / `bosses.ts` là các lát sau (khi bản đồ `han_giao_linh` đã đăng ký, như chương 5-8).
> Bản đồ `han_giao_linh`: 128 × 112 ô, **Luyện Hư (realm 6)**, một cổng nối `trieu_khu`, một trại dân cư 4 NPC, **hồ lạnh đóng băng + núi tuyết**, Giao tộc giữ luật cổ, canh mộ cổ.
> Nguồn: chỉ bản sao `~/TT/van-kiep-tu-tien-clone` (`site/assets/content-ClG6Ha-i.json`, bản tiếng Việt, KHÔNG `content-zh-*`, không `ten_han`). Khi nhập dữ liệu thật, mỗi con ghi một dòng ở `docs/NGUON_NOI_DUNG.md` mục 3 (`du_lieu`).
> **Trạng thái: bản phác 2 (đã đồng bộ với A / M / G).** Mọi SỐ là điểm khởi đầu theo KHUNG (`docs/QUAI_LUYEN_HU_HOP_THE_DE_XUAT.md` mục 2); id là DỰ KIẾN. **5 trùm ĐÃ KHỚP bản vẽ M (#3438 đã merge)** — đúng 5 id M đã vẽ, không đề xuất tên khác. **Quái thường đồng bộ sổ lore G (#3437 / `docs/SO_LORE_HAN_GIAO_LINH.md`)**: lấy loài Giao + Ngư Nhân từ nguồn VKTT, KHÔNG trùng loài đã có, ưu tiên loài KHÔNG có ở Triều Khư.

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

## 2. Chọn loài — đồng bộ sổ lore G (#3437)

**Nguyên tắc (sổ lore G `docs/SO_LORE_HAN_GIAO_LINH.md`):** Hàn Giao Lĩnh là **quê nhà Giao tộc** (bản đồ nhánh phụ nối từ Triều Khư). Quái thường lấy **trong nguồn VKTT** (`toc: "giao"` + `toc: "ngu_nhan"`), **KHÔNG trùng 6 loài Giao đã có** (Hàn Giao Ấu, Huyền Băng Giao, Hàn Giao Hộ Vệ, Giao Hoàng, Trầm Uyên Lão Giao, Long Huyết Giao Vương) — trừ 3 loài nhỏ SHARED với Triều Khư (đánh dấu ★, G dặn KHÔNG trùng sinh / trùng thưởng khi hai bản đồ cùng chạy). **Ưu tiên loài KHÔNG có ở Triều Khư** để bản đồ có nét riêng: Ngư Nhân (tộc riêng của bản đồ) + Thanh Lân Giao.

> Lưu ý: nguồn VKTT KHÔNG có loài chim / thạch tướng / ấn đồng như bản phác 1 — những loài đó là do D tự bịa, đã gỡ. Chủ đề bản đồ = **Giao long + Ngư Nhân + mộ cổ**, nên quái thường chỉ có Giao non và Ngư Nhân (thợ săn / tế sư), đúng như 5 trùm M vẽ (2 Ngư Nhân + 2 Giao + 1 Giao canh mộ).

## 3. Quái thường (6 loài, chưa sinh)

| id dự kiến | Tên (nguồn) | Tộc | Hệ | Vai | radius / aggro | Chiêu báo trước (từ nguồn) | Vùng đề xuất | Khoá nguồn |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `ngu_nhan_san_moi` | **Ngư Nhân Liệp Thủ** | ngư_nhan | thủy | Gồng lao | 13 / 260 | Yêu Nha Phệ (cắn, hoi0), Thủy Xoa Thích (xoa ba chĩa, hoi1 — KHÔNG báo trước) | ven hồ băng, bãi neo; cũng là lính gọi của HG-01 | `enemy.ngu_nhan_san_moi` (canh_gioi 1) |
| `ngu_nhan_te_ti` | **Ngư Nhân Tế Tư** | ngư_nhan | thủy + băng | Bắn đạn | 13 / 280 | Thủy Xoa Thích (hoi1 — KHÔNG báo trước), Hàn Giao Thổ Tức (hơi thở băng, hoi3) | đầm sương, lối vào trại; hát kéo sóng | `enemy.ngu_nhan_te_ti` (canh_gioi 2) |
| `thanh_lan_giao` | **Thanh Lân Giao** | giao | thủy + băng | Đòn nặng | 14 / 240 | Yêu Nha Phệ (hoi0), Mãnh Phác (vụt tới, hoi2), Hàn Giao Thổ Tức (hoi3) | sơn mạch ngầm, chân thác lạnh (**KHÔNG có ở Triều Khư**) | `enemy.thanh_lan_giao` (canh_gioi 3) |
| `huyen_bang_giao` ★ | **Huyền Băng Giao** | giao | băng + thủy | Bắn đạn | 13 / 280 | Mãnh Phác (hoi2), Hàn Giao Thổ Tức (hoi3) | bờ hồ băng (**SHARED Triều Khư — KHÔNG trùng thưởng**) | `enemy.huyen_bang_giao` (canh_gioi 2, id CŨ) |
| `han_giao_au` ★ | **Hàn Giao Ấu** | giao | băng + thủy | Gồng lao | 13 / 260 | Yêu Nha Phệ (hoi0), Hàn Giao Thổ Tức (hoi3) | ven suối lạnh (**SHARED Triều Khư — KHÔNG trùng thưởng**) | `enemy.han_giao_au` (canh_gioi 1, id CŨ) |
| `tieu_han_giao` ★ | **Tiểu Hàn Giao** | giao | thủy + băng | Gồng lao | 11 / 220 | Yêu Nha Phệ (hoi0) | hồ băng nông, hải đảo (**SHARED Triều Khư — KHÔNG trùng thưởng**) | `enemy.tieu_han_giao` (canh_gioi 0, id CŨ) |

`monsterCap` đề xuất (tổng 38, chưa sinh — ghi vào `shared/maps/han_giao_linh.json` + `PROCEDURAL_MAPS` khi đăng ký): `{ ngu_nhan_san_moi: 10, ngu_nhan_te_ti: 6, thanh_lan_giao: 8, huyen_bang_giao: 6, han_giao_au: 5, tieu_han_giao: 3 }`. `minDanger` xếp theo vai khi có dữ liệu thật (Gồng lao < Bắn đạn < Đòn nặng). ★ = id đã có trong game (dùng lại, không tạo mới); KHÔNG ★ = id mới của bản đồ này.

## 4. Trùm (5 trùm — ĐÃ KHỚP bản vẽ M #3438)

> **Đã chốt theo A + M:** đúng 5 trùm M đã vẽ ở #3438 (đã merge), đúng 5 chỗ J đặt ở bố cục #3426 (đã duyệt). **KHÔNG đề xuất tên khác.** Mỗi trùm = bậc Trùm (chương) của KHUNG realm 6: **máu 394.242 / công 732 / tu vi 1.382.400 / cấp 27** (số khởi đầu; tinh chỉnh khi nhập dữ liệu). Radius / aggro theo mẫu Trùm (r30-34 / a320, +slam). Chiêu **in đậm** là động tác riêng M vẽ (động tác hiệu ứng chính); chiêu ghi `hoi` là chiêu có báo trước (windup ≥ 2) từ nguồn VKTT.

| Mã | id | Tên | Tộc / Vai nguồn | Hệ | Vùng (chỗ J đặt) | Chiêu báo trước (từ nguồn VKTT) | Động tác riêng (M vẽ) | Khoá nguồn |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| HG-01 | `ngu_nhan_thong_linh` | **Ngư Nhân Thống Lĩnh** | ngư_nhan / tinh anh (canh_gioi 3) | thủy + kim | Bãi Neo Đắm | Mãnh Phác (vụt tới, hoi2), Yêu Hống (choáng, hoi4); gọi Ngư Nhân Liệp Thủ ×1-2 | **Cắm Neo Dậy Sóng** | `enemy.ngu_nhan_thong_linh` |
| HG-02 | `tran_uyen_giao` | **Trấn Uyên Giao** | giao / tinh anh (canh_gioi 4) | băng + thủy | Đàn tế giữa hồ | Hàn Giao Thổ Tức (hoi3), Hàn Triều Phúc Hải (hoi4), Giao Long Ngâm (choáng, hoi5), Mãnh Phác (hoi2) | **Nhất Vấn Thành Băng** | `enemy.tran_uyen_giao` |
| HG-03 | `hai_ca_ngu_co` | **Hải Ca Ngư Cơ** | ngư_nhan / thường (canh_gioi 4) | thủy + băng | Đầm Sen Lạnh | Hải Ca Mê Hồn (mê, hoi4), Hàn Giao Thổ Tức (hoi3) | **Hải Ca Mê Hồn** (= `chieu.hai_ca_me_hon`) | `enemy.hai_ca_ngu_co` |
| HG-04 | `phuc_hai_giao` | **Phúc Hải Giao** | giao / **trùm Vua tộc** (canh_gioi 5, thu_bao) | thủy + băng | Cao nguyên Gọi Triều | Hàn Triều Phúc Hải (hoi4), Long Tức Phúc Hải (hoi4), Giao Long Ngâm (choáng, hoi5), Cổ Lân Hộ Thể (giáp, hoi4) | **Băng Lân Phong Hải** | `enemy.phuc_hai_giao` |
| HG-05 | `giao_thu_mo` | **Giao Thủ Mộ** *(tên tạm)* | giao / canh mộ (VKTT KHÔNG có) | băng + thủy | Mộ Rồng | (đề xuất) Hàn Giao Thổ Tức (hoi3), Giao Long Ngâm (choáng, hoi5), Cổ Lân Hộ Thể (giáp, hoi4) | **Long Cốt Hộ Mộ** | KHÔNG có trong VKTT — M tự đặt |

> **Về HG-05 `giao_thu_mo` (theo chỉ dẫn A):** tên "Giao Thủ Mộ" là **tên tạm M đặt** cho trùm canh Mộ Rồng. D tra nguồn VKTT + sổ lore G (#3437) **chưa tìm thấy id / tên Giao canh mộ rõ rệt hơn** (gần nhất là Trầm Uyên Lão Giao "canh cửa đá khắc chữ cổ" — nhưng đó là loài đã có, KHÔNG lặp). **D KHÔNG tự đổi tên, KHÔNG thêm trùm mới** — giữ tên tạm; nếu A / M / người dùng muốn đổi thì báo M đổi bản vẽ theo.
> **Về HG-04 Phúc Hải Giao:** trong VKTT đây là **Vua Giao tộc** (trùm thu_bao canh hồ băng sâu nhất, "vảy cổ xám đá giữa ngực — vảy tổ tiên rồng"), M chọn vẽ làm HG-04 — hợp "trùm chủ lực" của bản đồ quê nhà Giao.
> Số trùm = 5 (trong trần 6, mục 56). KHÔNG đề xuất trùm thứ 6.

## 5. Vật phẩm & chiêu (dự kiến, chi tiết ở `QUAI_LUYEN_HU_HOP_THE_DE_XUAT.md`)

- **Nguyên liệu:** đề xuất lấy từ yeu_tai hệ băng/thủy/kim tương ứng (vảy giao / xương cá / ấn vỏ ốc / nanh chĩa…), ghi nguồn `item.*` khi nhập. Cốt truyện: mảnh bia mộ / vảy tổ tiên rồng rơi từ trùm mộ (HG-05) và trùm Vua tộc (HG-04).
- **Sách chiêu Luyện Hư (`reqRealm` 6):** rơi từ quái cùng bậc — đề xuất chiêu băng (vùng làm chậm) / thủy (hút sóng) / kim (xoa chĩa). **Mỗi chiêu mới cần:** `book-drop-realm.test` (rarity>=2 có nơi rơi cùng bậc), icon (`gen-assets.mjs` BOOKS), vào `FX_CAST_SKILLS`; chiêu hình MỚI chạy `npm run e2e:chieu-moi -w server`.
- Chi tiết vật phẩm / bộ đồ VI / chiêu: kế thừa `QUAI_LUYEN_HU_HOP_THE_DE_XUAT.md` mục 5 (bộ VI Luyện Hư đã chốt).

## 6. Ngân sách hiệu năng & checklist

- `monsterCap` tổng (38 thường + 5 trùm = 43) khi đăng ký bản đồ; chạy `npm run bench -w server` + `-- --crowd` (byte/tick, tick<10 ms), ba-trùm-quy_tam <= 6.
- Hình quái mới: đi gói atlas RIÊNG (như chương 5-8), ảnh tạm bí danh khung có sẵn tới khi I vẽ. **5 trùm I ĐÃ VẪY xong (#3438)** — chỉ còn quái thường cần vẽ.
- Ghi nguồn (`NGUON_NOI_DUNG.md` mục 3), CREDITS (icon), CHANGELOG khi có dữ liệu thật.
- Từ điển: thêm tên mới (Ngư Nhân Liệp Thủ, Ngư Nhân Tế Tư, Thanh Lân Giao, Ngư Nhân Thống Lĩnh, Hải Ca Ngư Cơ, Giao Thủ Mộ…) vào `shared/src/glossary.ts` + `docs/TU_DIEN_TIEN_GIOI.md` trong PR `shared/` riêng khi nhập dữ liệu. (Huyền Băng Giao / Hàn Giao Ấu / Tiểu Hàn Giao đã có trong từ điển — dùng lại.)

## 7. Câu hỏi mở (cho Dev A / Dev M / Dev G)

1. **HG-05 `giao_thu_mo` tên tạm:** D chưa tìm thấy tên Giao canh mộ hay hơn trong VKTT / lore G. Giữ "Giao Thủ Mộ" hay A / M / người dùng đổi? (Nếu đổi, báo M đổi bản vẽ — D KHÔNG tự đổi.)
2. **Lore mạch truyện (G #3437 đang mở PR):** mộ của ai? vì sao hồ đóng băng? đàn tế giữa hồ để làm gì? Khi G chốt, tinh chỉnh vai / vùng / rơi của 5 trùm + quái thường.
3. **Trùng sinh / trùng thưởng với Triều Khư (Đợt 4):** 3 loài ★ (Huyền Băng Giao / Hàn Giao Ấu / Tiểu Hàn Giao) chung với Triều Khư — khi hai bản đồ cùng chạy, A chốt KHÔNG trùng thưởng vật phẩm.
4. **Cơ chế đặc biệt** (HG-04 "vảy tổ tiên rồng" phòng thủ, HG-03 hu_anh = hư ảnh): làm thật hay chỉ nét kể hình ảnh? Để A chốt khi có dữ liệu.
