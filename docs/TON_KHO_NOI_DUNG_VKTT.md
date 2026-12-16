# Tồn kho nội dung Vạn Kiếp Tu Tiên (bản Việt) — kiểm kê & đề xuất lô kế

> Bản kiểm kê này liệt kê nội dung còn lại trong Vạn Kiếp Tu Tiên (Asset nguồn 3) CHƯA chuyển sang Tiên Giới, theo từng loại, kèm đánh giá "hợp Tiên Giới?" và đề xuất 5 lô kế tiếp. **Chỉ tài liệu — KHÔNG chuyển nội dung trong tệp này.**
>
> Quyết định gốc: `docs/NGUON_NOI_DUNG.md` mục 19, 20 (14/11/2026). Quy tắc Asset nguồn 3 (AGENTS.md): CHỈ lấy từ bản sao trên máy `~/TT/van-kiep-tu-tien-clone`, KHÔNG lấy nhân vật / cốt truyện / quốc gia / tông phái của VKTT làm của Tiên Giới; chữ và dữ liệu dùng nguyên văn rồi chỉnh số cho cân bằng; hình / âm khi hợp phong cách.
>
> **Ngày kiểm kê:** 2026-12-14 (lượt Dev D). **Nguồn đếm:** `~/TT/van-kiep-tu-tien-clone/site/assets/content-ClG6Ha-i.json` (bản Việt) + `docs/NGUON_NOI_DUNG.md` mục 3 (danh sách đã chuyển).

## 1. Cách đo số (ra lệnh + kết quả, tái tạo được)

Đếm bằng Python đọc `content-ClG6Ha-i.json` (mỗi khoá là một tệp YAML bản Việt, giá là danh sách các mục; số mục = độ dài danh sách), phân loại theo thư mục cấp 1 `/content/<danh_muc>/`. Danh mục đã chuyển đối chiếu từ các dòng bảng `docs/NGUON_NOI_DUNG.md` mục 3 (cột "Loại" + cột "Nguồn").

```
$ python3 survey.py   # quét content-ClG6Ha-i.json, đếm theo /content/<cat>/
=== TỔNG ===
total top-level files: 296
grand total items: 4899
=== SỐ LƯỢNG THEO DANH MỤC (cấp 1) ===
  items       :  1649 mục trong 92 tệp
  enemies     :   930 mục trong 29 tệp
  encounters  :  1509 mục trong 132 tệp
  recipes     :   340 mục trong 4 tệp
  npc         :    79 mục trong 12 tệp
  world       :   185 mục trong 17 tệp
  meta        :   158 mục trong 3 tệp
  familiar    :     6 mục trong 3 tệp
  player      :    40 mục trong 3 tệp
  loot        :     3 mục trong 1 tệp
```

```
$ python3 parse_ngon.py   # đếm dòng bảng NGUON_NOI_DUNG.md mục 3 (đã chuyển)
tổng dòng dữ liệu bảng mục 3: 114
theo Loại:
   cong_phap   : 75
   su_kien     : 37
   du_lieu     : 2
```

**Tổng kết:** VKTT bản Việt còn **4.899 mục / 296 tệp**; đã chuyển **~115 dòng NGUON** (75 chiêu công pháp + 37 biến cố/sự kiện + 3 vật phẩm); **chưa chuyển ~4.785 mục**.

## 2. Bảng tổng tồn kho (theo danh mục VKTT)

| Danh mục VKTT | Tổng | Đã chuyển | Chưa chuyển | Hệ Tiên Giới tương ứng | Hợp? |
|---|---:|---:|---:|---|---|
| `items` (vật phẩm) | 1649 | ~78 | ~1571 | inventory / craft / equipment / shop | Hợp có chỉnh (phần lớn) |
| `enemies` (quái + chiêu đính) | 930 | 0 | 930 | monsters / drop tables / skills | Hợp có chỉnh |
| `encounters` (biến cố, sự kiện) | 1509 | 37 | 1472 | sidequest / biến cố (hạn chế) | Hỗn hợp — nhiều cần hệ mới |
| `recipes` (công thức luyện chế) | 340 | 0 | 340 | recipes / craft-station | **Hợp** (trực tiếp) |
| `npc` | 79 | 0 | 79 | npc / quests / shop | Hợp có chỉnh (đổi tên riêng) |
| `world` (địa danh, quốc gia, lore) | 185 | 0 | 185 | (tham khảo) | Không hợp (địa danh/quốc gia VKTT) |
| `meta` (thành tựu, luân hồi, thuật ngữ) | 158 | 0 | 158 | achievements / reincarnation / glossary | Hợp có chỉnh |
| `familiar` (nghi thức linh thú) | 6 | 0 | 6 | (hệ linh thú — chưa có) | Không hợp (cần hệ mới → A) |
| `player` (xuất thân, tính cách) | 40 | 0 | 40 | (cốt truyện nền) | Không hợp (cốt truyện VKTT) |
| `loot` (bảng rơi mặc định) | 3 | 0 | 3 | loot (tham khảo) | Tham khảo |
| **Tổng** | **4899** | **~115** | **~4784** | | |

## 3. Đánh giá chi tiết từng loại

### 3.1. `items` — 1.649 mục (đã chuyển ~78, còn ~1.571)
Vật phẩm là kho lớn nhất. Phá theo nhóm con:

| Nhóm con | Tổng | Đã chuyển | Hợp Tiên Giới? | Ghi chú |
|---|---:|---:|---|---|
| `cong_phap` (công pháp = chiêu) | 283 | ~67 nguồn | Hợp — gần xong | Nhiều bản/trùng; repo ~87 chiêu học được đã đủ mốc. Càn quét phần còn lại chỉ nên chọn chiêu sạch (không tên riêng, hợp khung DPS). |
| `phap_khi` (pháp khí/vũ khí) | 230 | 8 | Hợp có chỉnh | Hệ equipment đã có (`equipment.ts`, `equip-slots`). Cần ánh xạ chỉ số trang bị, đổi tên riêng. |
| `luyen_che` (kết quả luyện chế: phù/bảo/đan/trấn) | 387 | 0 | Hợp có chỉnh | `che_phu` 79, `luyen_bao` 125, `luyen_dan` 91, `tran_phap` 69, `di_hoa` 12, `khoi_loi` 11. Hệ craft đã có (`craft-station.ts`); cần ghép với `recipes`. |
| `ngu_linh` (ngũ linh: hồn/thú/trung) | 217 | 0 | Không hợp phần lớn | Cần hệ linh thú/cưng (chưa có) → logic mới, giao `dev-a`. |
| `yeu_tai` (yêu tài: đá yêu/dị thú/tinh quái) | 190 | 0 | Hợp có chỉnh | Vật phẩm tiêu hao/trang bị; ánh xạ vào inventory/equipment. |
| `phu_luc` (phù lục) | 66 | 1 | Hợp có chỉnh | Phù tiêu hao; hệ inventory/shop có. |
| `tran_ban` (trấn bàn: vật tế/linh) | 59 | 0 | Hợp có chỉnh | Nguyên liệu luyện chế/tế bái. |
| `dan_duoc` (đan dược) | 85 | 1 | Hợp có chỉnh | Thuốc tiêu hao; cần chỉ số hồi/máu/MP phù hợp cân bằng. |
| `linh_duoc` (linh dược = nguyên liệu) | 67 | 0 | Hợp | Nguyên liệu luyện chế; hệ inventory có. |
| `dac_san` (đặc sản) | 24 | 0 | Hợp có chỉnh | Vật phẩm địa phương; đổi tên riêng. |
| `di_bao` (dị bảo) | 16 | 0 | Hợp có chỉnh | Bảo vật hiếm. |
| `tru_vat` / `phuong_tien` / `tap_vat` / `lenh_bai` | 25 | 0 | Tham khảo | Vật dụng phụ; phần lớn không cần. |

### 3.2. `enemies` — 930 mục (đã chuyển 0, còn 930)
Phá: **554 quái thật** (`chung`/`doi_thuong`/`canh_gioi_cao`/`ta_tong`/`hoap_hoan`/`khoi_loi`/`tan_tu_phai`/`the_tu`/`da_yeu`/`linh_thu`/`tay_tho`/`hoa_than`/`au_thu`…) + **376 chiêu đính kèm quái** (`*/chieu.yaml`).
- **Quái (554):** Hợp có chỉnh — hệ monsters + drop tables + `MONSTER_REALM` đã có. Cần: cân bằng máu/cong/tu vi (theo `CAN_BANG.md`), gán cảnh giới + bản đồ, đổi tên riêng, xét tỉ lệ rơi sách (luật `book-drop-realm`). Mỗi quái là việc nhỏ, nên làm theo từng đợt cảnh giới.
- **Chiêu đính quái (376):** Có thể đào thêm vào hồ chiêu nếu sạch và hợp khung DPS; nhưng trùng nhiều với `cong_phap`. Ưu tiên thấp.

### 3.3. `encounters` — 1.509 mục (đã chuyển 37, còn 1.472)
Biến cố/sự kiện ngẫu nhiên + sidequest (`bien_co`, `nhan_mach`, `thanh_tran`, `hoang_da`, `treo_thuong`, `ngu_linh`, `nghe`, `dia_diem`, `bi_canh`, `xuat_than`…).
- Đã chuyển 37 dòng (thuộc `bien_co`/`treo_thuong`/`hang`/`hoang_da`/`noi_chon`/`ke_dich_nguoi`/`ta_tu`/`than_thu`/`tong_mon`/`giao_chien`) — chủ yếu là text sidequest/hội thoại.
- **Đánh giá: hỗn hợp.** Một phần là hội thoại/sidequest hợp hệ quests/npc hiện có (hợp có chỉnh, đổi tên riêng). Phần lớn "biến cố ngẫu nhiên" cần **hệ kích hoạt biến cố theo điều kiện** (xuất hiện khi đi đường, xác suất, lựa chọn tác động state) — logic mới, KHÔNG thuộc phạm vi thuần nội dung → cần `dev-a` dựng hệ trước. **Nhiều mục chứa cốt truyện/tên nhân vật VKTT** → cấm lấy nguyên xi theo Asset nguồn 3.
- **Kết luận:** không nên gộp thành lô lớn; chỉ chuyển từng cụm sidequest "sạch" (ít tên riêng, có thể đặt lại bối cảnh Tiên Giới).

### 3.4. `recipes` — 340 mục (đã chuyển 0, còn 340) — **HỢP NHẤT**
Công thức luyện chế: `luyen_bao` 124, `luyen_dan` 85, `che_phu` 72, `tran_phap` 59.
- **Hợp trực tiếp:** hệ `recipes.ts` + `craft-station.ts` đã có. Mỗi recipe ánh xạ gần như 1-1 (nguyên liệu → sản phẩm → phí/trạm). Đổi số cân bằng (giá nguyên liệu, tỉ lệ thành công) cho hợp kinh tế Tiên Giới.
- **Phụ thuộc:** cần đối chiếu đầu vào/đầu ra với vật phẩm đã có trong `items.ts`; vật phẩm mới đi kèm phải có icon (B vẽ) → gate đồ hoạ. **Không cần hợp đồng `shared/` mới** nếu chỉ thêm dữ liệu recipe + item vào khung hiện có.

### 3.5. `npc` — 79 mục (đã chuyển 0, còn 79)
NPC: `su_mon` 31, `qua_duong` (chung/pho_thi/son_thuy/thanh_tran/the_luc/tin_nguong/canh_gioi_cao) 35, `thien_kieu` 8, `cao_nhan`/`xuyen_kiep`/`bang_ten` 5.
- **Hợp có chỉnh:** hệ npc/dialogue/shop/quests có. Đổi tên riêng VKTT → tên Tiên Giới (theo `TU_DIEN_TIEN_GIOI.md`); gán lời thoại/nhiệm vụ/cửa hàng. `su_mon` (sư phụ, 31) có thể nối với hệ sect/nhiệm vụ.

### 3.6. `world` — 185 mục (đã chuyển 0, còn 185) — **chủ yếu KHÔNG hợp**
`lore` 24, `market_glut` 36, `dac_trung` 26, `toc_yeu` 16, `ho_quai` 48, `the_cuc` 15, `noi_chon` 18, `quoc_gia` 5, `bien_the_gioi`/`ngoai_hai`/`vo_nhai_uyen` 3.
- **Không hợp phần lớn:** quốc gia (`quoc_gia`), tộc (`toc_yeu`), lore, thế cục là địa danh/cốt truyện VKTT — cấm theo Asset nguồn 3 (không lấy quốc gia/tông phái làm của Tiên Giới).
- **Có thể tham khảo:** `dac_trung` (đặc trưng vùng), `ho_quai` (nhóm quái — dùng cho phân loại quái), `market_glut` (thị trường — tham khảo kinh tế). Không đưa vào game trực tiếp.

### 3.7. `meta` — 158 mục (đã chuyển 0, còn 158)
`thuat_ngu` 94, `thanh_tuu` 36, `luan_hoi` 28.
- **`thanh_tuu` (thành tựu, 36): Hợp có chỉnh** — hệ `achievements.ts` đã có; ánh xạ điều kiện → phần thưởng. Đổi mô tả cho hợp thế giới Tiên Giới.
- **`luan_hoi` (luân hồi, 28): Hợp có chỉnh** — hệ reincarnation có; tham khảo lựa chọn hồi sinh.
- **`thuat_ngu` (thuật ngữ, 94): Tham khảo** — dùng bổ sung `docs/TU_DIEN_TIEN_GIOI.md` (từ điển), KHÔNG đưa vào game.

### 3.8. `familiar` — 6 mục (đã chuyển 0) — **KHÔNG hợp**
`luyen_khoi`/`nghi_thuc`/`nghi_thuc_phai`: nghi thức luyện hồn/thu nhận linh thú. Cần **hệ linh thú/cưng** (chưa có) → logic mới, giao `dev-a`. Ưu tiên bằng 0 cho đến khi có hệ.

### 3.9. `player` — 40 mục (đã chuyển 0) — **KHÔNG hợp (cốt truyện)**
`xuat_than` 23 (xuất thân), `the_chat` 11 (tính cách), `linh_can` 6 (linh căn). Là nền cốt truyện + bối cảnh VKTT → cấm. Cơ chế lớp xuất thân có thể tham khảo nếu sau này làm hệ "tạo nhân vật", nhưng hiện KHÔNG phù hợp.

### 3.10. `loot` — 3 mục (tham khảo)
Bảng rơi mặc định của VKTT. Tham khảo thiết kế, KHÔNG copy (số liệu theo kinh tế VKTT).

## 4. Đề xuất 5 lô kế tiếp (để A đọc rồi tạo issue, D KHÔNG tự mở)

> Nguyên tắc: ưu tiên lô **tận dụng hệ đã có**, ít phụ thuộc hợp đồng `shared/` mới, không đòi logic mới (logic mới → `dev-a`). Mỗi lô vẫn phải tuân thủ Asset nguồn 3 (đổi tên riêng, không lấy cốt truyện/quốc gia/tông phái VKTT).

| # | Lô | Loại / số mục | Ước lượng công | Dev nên nhận | Phụ thuộc |
|---|---|---|---|---|---|
| 1 | **Công thức luyện chế đan dược** | `recipes/luyen_dan.yaml` (85) + `dan_duoc` (85) | Vừa: 85 recipe + ~85 vật phẩm; mỗi vật phẩm cần icon (B) | **D** | Cần đối chiếu nguyên liệu/sản phẩm với `items.ts`; icon vật phẩm (B). KHÔNG cần `shared/` mới nếu trong khung recipe hiện có. |
| 2 | **Công thức luyện bảo + trấn pháp** | `recipes/luyen_bao.yaml` (124) + `recipes/tran_phap.yaml` (59) | Lớn: 183 recipe + vật phẩm kèm | **G** (sau lô 1) | Như lô 1; khối lượng lớn nên tách riêng. |
| 3 | **Phù lục + phù luyện chế** | `phu_luc` (66) + `recipes/che_phu.yaml` (72) | Vừa-lớn | **E** | Phù tiêu hao + công thức; cần hệ effect phù (kiểm tra `shared/` đã đủ chưa → nếu cần hiệu ứng mới thì `dev-a`). |
| 4 | **Quái đợt 1 — cảnh giới Luyện Khí** | `enemies` nhóm cg1 (~50–70 quái) | Vừa: cân bằng số liệu (can-bang) + gán bản đồ/ rơi + đổi tên | **D** | Đụng số liệu quái/rơi → chạy `can-bang` + cập nhật `CAN_BANG.md`; quái mới có thể cần icon (B). Không cần `shared/` mới. |
| 5 | **Thành tựu đợt 1** | `meta/thanh_tuu.yaml` (36) | Nhỏ-vừa: ánh xạ điều kiện→phần thưởng vào `achievements.ts` | **G** | Kiểm tra `shared/achievements` khung điều kiện đã đủ chưa; nếu điều kiện mới → `dev-a`. Đổi mô tả cho hợp Tiên Giới. |

**Ghi chú cho A:**
- Lô 1–3 (luyện chế) là kho **hợp nhất** (hệ recipes/craft đã có, gần như ánh xạ 1-1), nên ưu tiên. Điểm nghẽn là **icon vật phẩm (B vẽ)** — mỗi vật phẩm/lô cần B hỗ trợ đồ hoạ trước khi merge (gate `atlas.test.ts`).
- Lô 4 (quái) đụng cân bằng → phải chạy `can-bang` + `check:content`; phù hợp Dev D.
- Lô 5 (thành tựu) nhẹ, phù hợp dev dự phòng (G).
- **KHÔNG đề xuất** lô `encounters` lớn, `world`, `familiar`, `player` — đều cần hệ mới (logic → `dev-a`) hoặc vi phạm Asset nguồn 3 (cốt truyện/quốc gia/tông phái VKTT). Nếu muốn biến cố ngẫu nhiên, A cần dựng hệ biến cố trước, rồi D/E/G mới cung cấp nội dung.
- `ngu_linh` (217) và chiêu đính quái (376): ưu tiên thấp, chỉ làm khi có hệ linh thú / cần bổ sung chiêu sạch.

## 5. Hạn chế của bản kiểm kê
- Số "đã chuyển" lấy từ các dòng bảng `docs/NGUON_NOI_DUNG.md` mục 3 (nguồn VKTT chính thức được ghi). Một số nội dung có thể đã vào game bằng cách khác (không ghi nguồn VKTT) → không tính ở đây.
- Số "tổng" là độ dài danh sách mỗi tệp YAML; một số mục có thể là bản nháp/trùng/phiên bản, cần lọc khi chuyển thật.
- Việc "hợp/không hợp" là đánh giá ban đầu theo hệ hiện có (đọc `server/src/systems/` + `shared/src/` ngày 2026-12-14); quyết định cuối khi tạo lô.
