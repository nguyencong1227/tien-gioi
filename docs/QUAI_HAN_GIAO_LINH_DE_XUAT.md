# Quái, trùm Hàn Giao Lĩnh — bảng để Dev I vẽ (Mục 121, #3425)

> Thuộc #3423 (mục 121). **Chỉ tài liệu, CHƯA có dòng dữ liệu nào vào game** — bảng này để Dev I vẽ hình. Dữ liệu vào `game.ts` / `bosses.ts` là các lát sau (khi bản đồ `han_giao_linh` đã đăng ký, như chương 5-8).
> Bản đồ `han_giao_linh`: 128 × 112 ô, **Luyện Hư (realm 6)**, một cổng nối `trieu_khu`, một trại dân cư 4 NPC, **hồ lạnh đóng băng + núi tuyết**, Giao tộc giữ luật cổ, canh mộ cổ.
> Nguồn: chỉ bản sao `~/TT/van-kiep-tu-tien-clone` (`site/assets/content-ClG6Ha-i.json`, bản tiếng Việt, KHÔNG `content-zh-*`, không `ten_han`). Khi nhập dữ liệu thật, mỗi con ghi một dòng ở `docs/NGUON_NOI_DUNG.md` mục 3 (`du_lieu`).
> **Trạng thái: bản phác 3 (đã đồng bộ review A + I + C, lượt 556).** Mọi SỐ là điểm khởi đầu theo KHUNG (`docs/QUAI_LUYEN_HU_HOP_THE_DE_XUAT.md` mục 2); id là DỰ KIẾN. **5 trùm ĐÃ KHỚP bản vẽ M (#3438 đã merge)** — đúng 5 id M đã vẽ, không đề xuất tên khác. **Quái thường (7 loài):** 5 con người dùng ĐÃ DUYỆT hình (mục 127, #3447 đã merge) — `han_son_quy`, `co_an_linh`, `tran_mon_thach_tuong`, `boi_son_quy`, `liet_khong_ung` — + 2 giao con thay tộc Bằng theo chốt A (sổ lore G #3437 đã merge): `thanh_lan_giao`, `tieu_han_giao` (hình #3450 đã vẽ, chờ người dùng duyệt). Tộc Bằng (Hàn Uyên Bằng Vương / Lăng Vân Bằng) để dành cho Tàn Bằng Uyên; Ngư Nhân chuyển đợt sau (chưa có hình).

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

**Nguyên tắc (sổ lore G `docs/SO_LORE_HAN_GIAO_LINH.md`, đã merge #3437):** Hàn Giao Lĩnh là **quê nhà Giao tộc** (bản đồ nhánh phụ nối từ Triều Khư). Chủ đề = **Giao long + mộ cổ + núi tuyết** (5 trùm M vẽ = 2 Ngư Nhân + 2 Giao + 1 Giao canh mộ).

**7 loài quái thường chốt (theo review A + I + C):**

1. **5 con người dùng ĐÃ DUYỆT hình** (mục 127, PR #3447 đã merge; I nối vào game ở #3454) — tất cả **CÓ khoá `enemy.*` thật trong VKTT** (A xác nhận; D đã kiểm lại trong `content-ClG6Ha-i.json`): `han_son_quy` (Hàn Sơn Quỷ, `ta_vat`), `co_an_linh` (Cổ Ấn Linh, `tinh_quai`), `tran_mon_thach_tuong` (Trấn Môn Thạch Tướng, `tinh_quai`), `boi_son_quy` (Bối Sơn Quy, `yeu_thu`), `liet_khong_ung` (Liệt Không Ưng, `yeu_thu`). *(Bản phác 2 từng ghi nhầm 5 con này là "D tự bịa" rồi gỡ — SAI; nguồn VKTT có đủ khoá `enemy.*`, nay đưa lại đúng vai / số của bản phác 1.)*
2. **2 giao con thay tộc Bằng** (chốt A theo sổ lore G): `thanh_lan_giao` (Thanh Lân Giao, `yeu_thu`) + `tieu_han_giao` (Tiểu Hàn Giao, `yeu_thu`). Hình #3450 đã vẽ, **chờ người dùng duyệt**. Cả hai là **id MỚI** — **CHƯA có trong `shared/` hay từ điển** (dấu ★ "id CŨ" trước đây của `tieu_han_giao` là sai, đã gỡ); nhập dữ liệu phải thêm vào `glossary.ts` + `TU_DIEN_TIEN_GIOI.md` (và nếu sinh: `monster-realm.ts` / `game.ts`) trong PR `shared/` riêng. A chốt cuối 2 giao con này.

**Không đưa vào bảng này:**

- **Tộc Bằng** (Hàn Uyên Bằng Vương `han_uyen_bang_vuong`, Lăng Vân Bằng `lang_van_bang`): thuộc **Tàn Bằng Uyên** (bản đồ thứ ba mục 121), KHÔNG đặt ở Hàn Giao Lĩnh (chốt A + I).
- **Ngư Nhân** (`ngu_nhan_san_moi`, `ngu_nhan_te_ti`): có trong VKTT nhưng **chưa có hình** → chuyển **đợt sau** (A).
- Huyền Băng Giao / Hàn Giao Ấu (SHARED Triều Khư, id CŨ, có trong game): KHÔNG đưa vào danh sách sinh chính; chỉ là tuỳ chọn thêm nếu A muốn đa dạng (xem mục 7).

## 3. Quái thường (7 loài — 5 đã duyệt hình, 2 giao con chờ duyệt)

| id | Tên (nguồn) | Tộc | Hệ | Vai | radius / aggro | Chiêu báo trước (từ nguồn) | Vùng đề xuất | Khoá nguồn | Hình |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `liet_khong_ung` | **Liệt Không Ưng** | ung | kim + phong | Bắn đạn x1,0 | 13 / 300 | Ưng Kích Trường Không (phóng lao, hoi2), Phong Ảnh Tập Sát (xé bóng, hoi1), Yêu Hống (choáng, hoi4) | cao nguyên / đỉnh núi | `enemy.liet_khong_ung` (canh_gioi 5) | **Đã duyệt (#3447)** |
| `han_son_quy` | **Hàn Sơn Quỷ** | — (hồn băng) | băng | Bắn đạn x0,95 | 13 / 260 | Hàn Phách Khiếu (hú lở tuyết + đóng băng hơi thở, hoi3), Âm Phong (đạn âm, hoi0) | sườn núi bão tuyết, lối lên trại | `enemy.han_son_quy` (canh_gioi 4→6) | **Đã duyệt (#3447)** |
| `boi_son_quy` | **Bối Sơn Quy** | quy | thổ + thủy | Gồng lao x1,05 | 22 / 170 | Bối Sơn Trấn Hải (vỗ sóng băng, hoi3), Huyền Giáp Bế Thủ (giáp giảm sát thương, thu), Thổ Tức | bờ hồ băng, bãi neo | `enemy.boi_son_quy` (canh_gioi 4→6) | **Đã duyệt (#3447)** |
| `tran_mon_thach_tuong` | **Trấn Môn Thạch Tướng** | — (thạch) | thổ + kim | Dày x1,0 | 22 / 150 | Sơn Băng Địa Liệt (đập đất cả vùng, hoi4), Lạc Thạch Kích (ném đá, hoi0), Thạch Hóa Nhãn (mắt đá hoá đá, hoi4) | cổng mộ cổ | `enemy.tran_mon_thach_tuong` (canh_gioi 5) | **Đã duyệt (#3447)** |
| `co_an_linh` | **Cổ Ấn Linh** | — (ấn thiêng) | kim + thổ | Đòn nặng x0,95 | 15 / 260 | Cổ Ấn Trấn Sơn (ấn đá đè cả vùng, hoi4), Ấn Văn Phong Mạch (choáng, hoi4), Cổ Ấn Kích (đòn nặng, hoi0) | giữa điện đổ trong mộ | `enemy.co_an_linh` (canh_gioi 5) | **Đã duyệt (#3447)** |
| `thanh_lan_giao` | **Thanh Lân Giao** | giao | thủy + băng | Đòn nặng | 14 / 240 | Mãnh Phác (vụt tới, hoi2), Hàn Giao Thổ Tức (hơi thở băng, hoi3) | sơn mạch ngầm, chân thác lạnh | `enemy.thanh_lan_giao` (canh_gioi 3) | **id MỚI — hình #3450 chờ duyệt** |
| `tieu_han_giao` | **Tiểu Hàn Giao** | giao | thủy + băng | Gồng lao | 11 / 220 | Yêu Nha Phệ (cắn, hoi0 — KHÔNG báo trước) | hồ băng nông, hải đảo | `enemy.tieu_han_giao` (canh_gioi 0) | **id MỚI — hình #3450 chờ duyệt** |

`monsterCap` đề xuất (tổng 42, chưa sinh — ghi vào `shared/maps/han_giao_linh.json` + `PROCEDURAL_MAPS` khi đăng ký): `{ liet_khong_ung: 10, han_son_quy: 8, thanh_lan_giao: 8, boi_son_quy: 6, tran_mon_thach_tuong: 4, tieu_han_giao: 4, co_an_linh: 2 }`. `minDanger` xếp theo vai khi có dữ liệu thật (Gồng lao < Bắn đạn < Đòn nặng < Dày). Cả 7 id đều là id MỚI của bản đồ này (chưa có trong `shared/`); nhập dữ liệu phải thêm vào `monster-realm.ts` / `game.ts` trong PR `shared/` riêng.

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

- `monsterCap` tổng (42 thường + 5 trùm = 47) khi đăng ký bản đồ; chạy `npm run bench -w server` + `-- --crowd` (byte/tick, tick<10 ms), ba-trùm-quy_tam <= 6.
- Hình quái mới: đi gói atlas RIÊNG (như chương 5-8), ảnh tạm bí danh khung có sẵn tới khi I vẽ. **5 trùm M ĐÃ VẪY xong (#3438 đã merge)** — quái thường: 5 con đã duyệt hình (#3447, I nối #3454), 2 giao con hình #3450 chờ duyệt người dùng.
- Ghi nguồn (`NGUON_NOI_DUNG.md` mục 3), CREDITS (icon), CHANGELOG khi có dữ liệu thật.
- Từ điển: thêm tên MỚI — 2 giao con (`Thanh Lân Giao`, `Tiểu Hàn Giao`, cả hai CHƯA có trong `shared/` / từ điển) + 5 trùm (Ngư Nhân Thống Lĩnh, Hải Ca Ngư Cơ, Phúc Hải Giao, Trấn Uyên Giao, Giao Thủ Mộ…) — vào `shared/src/glossary.ts` + `docs/TU_DIEN_TIEN_GIOI.md` trong PR `shared/` riêng khi nhập dữ liệu. (Huyền Băng Giao / Hàn Giao Ấu đã có trong từ điển, nhưng KHÔNG đưa vào danh sách sinh chính của bản đồ này.)

## 7. Câu hỏi mở (cho Dev A / Dev M / Dev G)

1. **HG-05 `giao_thu_mo` tên tạm:** D chưa tìm thấy tên Giao canh mộ hay hơn trong VKTT / lore G. Giữ "Giao Thủ Mộ" hay A / M / người dùng đổi? (Nếu đổi, báo M đổi bản vẽ — D KHÔNG tự đổi.)
2. **Lore mạch truyện (G #3437 đã merge):** mộ của ai? vì sao hồ đóng băng? đàn tế giữa hồ để làm gì? Khi tinh chỉnh vai / vùng / rơi của 5 trùm + 7 quái thường theo lore.
3. **2 giao con (`thanh_lan_giao` / `tieu_han_giao`) — A chốt cuối:** chốt đưa vào danh sách sinh (thay tộc Bằng) hay chỉ để dành? Cả hai là **id MỚI** (chưa có trong `shared/` / từ điển) — nhập dữ liệu phải mở PR `shared/` thêm `glossary.ts` + từ điển + (nếu sinh) `monster-realm.ts` / `game.ts`. Hình #3450 chờ người dùng duyệt.
4. **Trùng thưởng với Triều Khư:** bản đồ này KHÔNG dùng loài SHARED Triều Khư trong danh sách sinh chính; nếu A muốn thêm Huyền Băng Giao / Hàn Giao Ấu (id CŨ, có trong game) thì chốt KHÔNG trùng thưởng vật phẩm khi hai bản đồ cùng chạy.
5. **Cơ chế đặc biệt** (HG-04 "vảy tổ tiên rồng" phòng thủ, HG-03 hu_anh = hư ảnh): làm thật hay chỉ nét kể hình ảnh? Để A chốt khi có dữ liệu.
