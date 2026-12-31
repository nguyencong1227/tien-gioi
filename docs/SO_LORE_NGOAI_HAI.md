# Sổ lore Ngoại Hải — đảo, thuyền ma, đảo trôi, ngư nhân (cho D / E / A)

> **Issue:** #3590 [G] Mục 121 A.4: sổ lore + chữ nguồn Ngoại Hải (docs-only, chuẩn bị bản đồ nhánh). Refs `docs/COT_TRUYEN.md` và #3423 (bản đồ nhánh Đợt 5). **Mục đích:** sổ tra cứu nội dung gốc Vạn Kiếp Tu Tiên (Asset nguồn 3) cho **bản đồ nhánh Ngoại Hải — biển đảo, thuyền ma, đảo trôi, ngư nhân** của Đợt 5, giúp Dev D đề xuất quái / trùm và Dev E viết NPC / chuỗi việc phụ, Dev A đăng ký bản đồ (nhánh phụ ngoài mạch chính). **Đây là tài liệu tham khảo, KHÔNG đổi game** — KHÔNG đụng `shared/` / `server/` / `client/`, KHÔNG đổi số / logic.

> **Đọc trước:** `docs/COT_TRUYEN.md` và `docs/TU_DIEN_TIEN_GIOI.md`. Sổ lore yêu tộc (Bằng / Hạt / Giao) là `docs/SO_LORE_TAN_BANG_UYEN.md` (#3550), `docs/SO_LORE_ME_HAT_HOANG.md` (#3542), `docs/SO_LORE_HAN_GIAO_LINH.md`; sổ này là **địa hình biển đảo** chứ KHÔNG phải một tộc yêu cụ thể.

> **Trạng thái:** Đợt 5, docs-only. **Issue chính thức: #3590** — nhãn `dev-g`. **Nguồn RẤT DƯ** (xem bảng tổng mục 3): hàng chục biến cố biển đảo chưa dùng, **nhiều quái tên thật chưa dùng**, vật phẩm chưa dùng — đủ dựng một bản đồ đầy việc phụ + quái nguyên gốc mà KHÔNG trùng nơi khác. **Điểm cần A / D chốt:** (1) **Nguồn CÓ quái / trùm tên thật cho biển đảo** — `content/enemies/**` có trường `dia_hinh`, **14 loài ghi `hai_dao`** (bảng mục 1), gồm Bằng tộc (Bằng Sồ / Phong Tuyết Bằng / **Hàn Uyên Bằng Vương** — trùm cap 5 CHƯA dùng), Quy tộc (Bối Sơn / Thanh Văn / Phụ Nhạc Quy), Giao (`tieu_han_giao`), vật quái (`phu_thi` / `hai_u_linh`), Ngư Nhân (`ngu_nhan_thong_linh` / `hai_ca_ngu_co`); **KHÔNG cần mượn khung** — D dùng loài thật, chỉ ghi rõ loài nào ĐÃ dùng ở bản đồ khác (5/14) và loài Bằng trùng Tàn Bằng Uyên (#3550). (2) **Một số biến cố biển đảo ĐÃ được mượn flavor** cho bản đồ khác (Triều Khư #1663) — xem mục 1 phần «Đã mượn flavor», KHÔNG lặp nguyên bản.

## Bảng tên bản đồ biển đảo (đầu vào A5 — `map:scan make`)

> **Cho Dev A** (đăng ký bản đồ Ngoại Hải + mở cổng, theo pattern Đợt 4 / Hàn Giao Lĩnh / Mê Hạt Hoang / Tàn Bằng Uyên). Tên tiếng Việt, **KHÔNG chữ Hán**. **Toàn bộ dòng này là ĐỀ XUẤT của G, A chốt sau.**

| Map id (đề xuất) | Tên bản đồ | townName (trạm an toàn — đề xuất) | wildName (vùng hoang) | Cổng vào (ở bản đồ cha — đề xuất) | Cổng về (ở Ngoại Hải — đề xuất) | Địa hình |
| --- | --- | --- | --- | --- | --- | --- |
| `ngoai_hai` *(đề xuất)* | Ngoại Hải | *(đề xuất — A chốt; gợi ý "Ngao Dương Trạm" / "Vĩnh Triều Trạm" tránh trùng biển nguồn)* | Ngoại Hải | Cổng phụ ở bản đồ cha *(A chốt id + toạ độ — xem ghi chú dưới)* | *(đề xuất theo lối Vọng ↔ Hồi)* | Biển đảo: vịnh thuyền ma cập bến, bãi xác kình, đảo cắm kiếm trận Đoạn Thiên, đảo trôi của người rời Trung Châu, đèn biển ba trăm năm; cương phong chặn phàm nhân ngoài khơi, Giao tộc canh mộ dưới đáy. |

- **Bản đồ cha + cổng (đề xuất — A chốt):** Ngoại Hải là **vùng biển đảo (`loai: bien` / `dai_duong`, `the_luc: hai`)** — gồm nhiều biển (`bien:0..16`: Vĩnh Triều Hải, Thương Khư Hải, Cương Phong Hải…) và đại dương (`dai_duong:0..7`: Ngao Dương, Lạc Khư Dương, Bạch Triều Dương…), nối với đất liền qua các **bến** (`ev.ben_ngao_duong` / `ev.ben_vinh_trieu` / `ev.ben_lac_khu`). Là **bản đồ nhánh phụ Đợt 5**, nên cổng vào nên nối từ một bản đồ ven biển có sẵn — **id cổng + toạ độ A chốt**, bắt buộc khớp `PORTALS` bản đồ cha (pattern Đợt 4: cổng ở bản đồ cha mang tên **Vọng `<...>` Quan**, cổng về mang tên **Hồi `<...>` Quan**).
- **Kích thước + cảnh giới (đề xuất):** theo pattern Đợt 4 (bản đồ nhánh ~128 × 112 ô). Cảnh giới đề xuất **Trúc Cơ – Nguyên Anh** *(A chốt — nguồn: biến cố biển đảo trải bậc 0–5, `cap_nen` các biển ~0,9–1,2, đại dương ~3,5–4,6; dải sinh do D đặt theo bậc loài thật — xem mục 1)*.
- **Trạng thái:** bản đồ + cổng là đề xuất; việc còn lại là Dev A đăng ký bản đồ, Dev D dựng quái / trùm từ **loài tên thật** (14 loài `hai_dao`, xem mục 1), Dev E viết NPC / chuỗi việc phụ theo sổ này.

## Quy tắc nguồn

- Nguồn CHỈ lấy từ bản sao trên máy `~/TT/van-kiep-tu-tien-clone`, **chỉ phần bản Việt**: `site/assets/content-ClG6Ha-i.json` các khoá `/content/encounters/vuot_bien/**` (biến cố vượt biển — bến + giữa biển), `/content/encounters/hoang_da/hai_dao.yaml` (biến cố hải đảo), `/content/enemies/**` (quái biển: Giao tộc `yeu_thu` / kình ngư / `ta_vat` thuyền ma / `tu_si` hải tặc), `/content/items/**` (vật phẩm rơi biển đảo: Bằng Trảo, Ngư Châu, Huyền Vũ Lệnh, Vạn Bảo Thông Hành — **Linh Ngư KHÔNG phải vật phẩm biển**, xem mục 1); `site/data/dia-danh.json` (các biển / đại dương / đảo). **KHÔNG** dùng `content-zh-*.json`, **KHÔNG** chữ Hán / `ten_han`, **KHÔNG** tải thêm từ Internet.
- Mỗi mẩu ghi **khoá nguồn** tra lại được (đường dẫn nội dung + id). Trích nguyên văn lời thoại / mô tả nguồn được nhưng vẫn ghi khoá.
- Tên riêng địa danh biển đảo của VKTT **được dùng** theo Asset nguồn 3 (mục 75); khi đưa vào game, D / E chỉnh số cho cân bằng và gắn vào khung có sẵn của Tiên Giới (quái mượn hình loài biển có sẵn / đổi màu theo pattern Đợt 4).
- **Ba lớp sự thật** (gắn nhãn để E đặt đúng bước "lộ chân tướng"): `chinh_thong` (chính sử — bề nổi thế giới), `da_su` (dã sử — truyền miệng, lời nhân vật), `chan_tuong` (chân tướng — sự thật ngầm).

## Danh mục

| # | Loại | Vùng nguồn | `dia-danh.json` id | `tho` / hệ | Trạng thái PR |
| --- | --- | --- | --- | --- | --- |
| Biển đảo (Ngoại Hải — địa hình, KHÔNG phải một tộc) | `bien` / `dai_duong` | `bien:0..16`, `dai_duong:0..7`, `azgaar:island:*` | nhiều (xem mục 1) | hệ `hai` (nước mặn) — KHÔNG có phase riêng trong game | ✓ PR Đợt 5 (sổ này) |

---

## 1. Vùng biển đảo Ngoại Hải (địa hình — KHÔNG phải một tộc yêu)

- **Phạm vi + địa hình:** Ngoại Hải là **vùng biển đảo rộng** gồm nhiều biển và đại dương trong `dia-danh.json`:
  - **Biển (`loai: bien`, 11):** Vĩnh Triều Hải (`bien:0`, `the_luc: minh`, cap 1), Thương Khư Hải (`bien:1`, `thinh`, cap 1), Cô Triều Hải (`bien:2`, `luong`, cap 0,9), Hàn Hải (`bien:3`, `luong`, cap 1), Thương Ngao Hải (`bien:4`, `minh`, cap 1), Lãng Hải (`bien:7`, `luong`, cap 1,2), Lưu Dương (`bien:10`, `ung`, cap 0,9), Cương Phong Hải (`bien:11`, `luong`, cap 0,9), Ba Hải (`bien:12`, `viem`, cap 0,9), Lôi Hải (`bien:15`, `luong`, cap 1,1), Hòa Âu Hải (`bien:16`, `ung`, cap 1,1).
  - **Đại dương (`loai: dai_duong`, 7):** Tử Dương (`dai_duong:0`, `hai`, cap 4,4), Bạch Triều Dương (`dai_duong:1`, `hai`, cap 4,6), Lạc Khư Dương (`dai_duong:2`, `hai`, cap 4,1), Hạo Ngao Hải (`dai_duong:3`, `hai`, cap 4,2), Băng Thận Hải (`dai_duong:5`, `hai`, cap 3,8), Ngao Dương (`dai_duong:6`, `hai`, cap 4,3), Tĩnh Hải (`dai_duong:7`, `hai`, cap 3,5).
  - **Đảo (`loai: dao`, 13):** Huyết Đảo (`azgaar:island:7`, `yeu`/`bang`, cap 4,9 — lãnh địa Bằng tộc, KHÔNG thuộc Ngoại Hải), Tàn Sương Đảo (`island:12`, `minh`), Phách Dữ (`island:18`, `minh`, cap 0), Huyền Đào Đảo (`island:20`, `minh`, cap 2,3), Song Đảo (`island:22`, `thinh`, cap 0,2), Băng Lôi Đảo (`island:27`, `luong`, cap 0,1), Thiên Dữ (`island:28`, `minh`, cap 2,1), Mộng Đảo (`island:30`, `minh`, cap 0,8), Hắc Long Đảo (`island:45`, `thinh`, cap 2,1), Linh Thận Đảo (`island:50`, `viem`, cap 1,6), Chu Ngao Đảo (`island:56`, `viem`, cap 4,2), Tiểu Kiếm Dữ (`island:59`, `viem`, cap 3,8), Tam Ngao Đảo (`island:60`, `viem`, cap 4,3).
  - **Lưu ý:** `Huyết Đảo` (`island:7`) là lãnh địa Tuyết Bằng tộc (cap 4,9, `toc: bang`) — **KHÔNG gộp vào Ngoại Hải**, đã có sổ lore riêng (Tàn Bằng Uyên). Các đảo còn lại (`island:12..60`) là đảo biển rải rác — ứng viên cho bản đồ Ngoại Hải. **A chốt** id đảo / biển nào làm bản đồ chính, id nào để riêng.
- **Hệ (element):** biển đảo trong nguồn mang `the_luc: hai` (nước mặn — là *địa hình*, KHÔNG phải hệ đòn) — **KHÔNG có phase `hai` trong game** (game chỉ có `thuy`/Băng, `moc`/Phong, `viem`/Hỏa, `kim`, `thổ`…). **Hệ quả cho D:** quái biển THẬT giữ hệ (`he`) riêng của loài trong nguồn (Bằng = `bang`/`phong`, Quy / Giao có hệ của chúng — xem mục 1); D ánh xạ `he` hợp lệ của Tiên Giới, KHÔNG dùng phase `hai` trực tiếp.
- **Tính cách + quan hệ (cốt truyện):** Ngoại Hải là **vùng biển đảo nguy hiểm ven rìa thế giới tu tiên** — nơi phàm nhân không tới được (cương phong chặn vạn năm), Giao tộc canh mộ dưới đáy, thuyền ma cập bến đêm sương, đảo trôi của người rời Trung Châu khi đất sụp. Các mối quan hệ then chốt: **(1) Bắc Minh** — quốc gia kiểm soát tuyến biển phía bắc (`ev.ben_ngao_duong` tuyến Huyền Vũ, `ev.bien_tuan_thuyen_minh` tuần tra); **(2) Vạn Bảo Thương Hội** — thương hội chạy tuyến Vĩnh Triều (`ev.ben_vinh_trieu`); **(3) Giao tộc** — canh mộ Trung Châu chìm dưới đáy Vĩnh Triều Hải (`ev.bien_giao_tuan`, `ev.bien_ngu_nhan`); **(4) trận Đoạn Thiên** — để lại đảo cắm kiếm gãy, đường đá dưới triều về Trung Châu chìm (`ev.hd_dao_dao_cam_kiem`, `ev.hd_dao_duong_da_duoi_trieu`).
- **Vị trí trong địa lý Tiên Giới:** biển đảo ven rìa, giáp Bắc Minh phía bắc, Vạn Bảo Thương Hội chạy tuyến thương mại. Là **bản đồ nhánh phụ Đợt 5** (đề xuất), nối từ bản đồ cha ven biển. Nét chính từ nguồn: vùng biển đảo hiểm trở, Giao tộc canh mộ, thuyền ma + đảo trôi + ngư nhân dẫn đường, tàn tích trận Đoạn Thiên.

- **Quái biển (CÓ loài tên thật — KHÔNG cần mượn khung — ĐÃ đính chính theo review A):** nguồn `content/enemies/**` có trường `dia_hinh` (list địa hình); **14 loài ghi `hai_dao`** — quái tên thật gắn biển đảo, D dùng trực tiếp (chỉnh số cân bằng), KHÔNG mượn khung. Kiểm tra: `grep` id trong `shared/src/` (game.ts / bosses.ts / map.ts).

| id nguồn | Tên | `toc` | bậc (`canh_gioi`) | File nguồn | Trạng thái game | Dùng cho Ngoại Hải? |
| --- | --- | --- | --- | --- | --- | --- |
| `enemy.phu_thi` | Phù Thi | (vật quái) | 0 | `enemies/ta_vat/chung.yaml` | CHƯA dùng | **CÓ** — vật quái biển |
| `enemy.bang_so` | Bằng Sồ | bang | 0 | `enemies/yeu_thu/dong_tho.yaml` | CHƯA dùng | **CÓ** *(trùng tộc Tàn Bằng Uyên #3550)* |
| `enemy.tieu_han_giao` | Tiểu Hàn Giao | giao | 0 | `enemies/yeu_thu/tay_tho.yaml` | chỉ có ở glossary (chưa là quái) | **CÓ** — giao biển non |
| `enemy.thanh_van_au_quy` | Thanh Văn Ấu Quy | quy | 1 | `enemies/yeu_thu/au_thu.yaml` | CHƯA dùng | **CÓ** — quy biển |
| `enemy.boi_son_au_quy` | Bối Sơn Ấu Quy | quy | 1 | `enemies/yeu_thu/au_thu.yaml` | CHƯA dùng | **CÓ** — quy biển |
| `enemy.hai_u_linh` | Hải U Linh | (vật quái) | 1 | `enemies/ta_vat/chung.yaml` | ĐÃ dùng | *(A chốt: tái dùng hay đặt loài mới)* |
| `enemy.thanh_van_quy` | Thanh Văn Quy | quy | 2 | `enemies/yeu_thu/tay_tho.yaml` | CHƯA dùng | **CÓ** — quy biển |
| `enemy.bang_phong_tuong` | Phong Tuyết Bằng | bang | 2 | `enemies/yeu_thu/dong_tho.yaml` | CHƯA dùng | **CÓ** *(trùng tộc Tàn Bằng Uyên #3550)* |
| `enemy.ngu_nhan_thong_linh` | Ngư Nhân Thống Lĩnh | ngu_nhan | 3 | `enemies/yeu_thu/canh_gioi_cao.yaml` | ĐÃ dùng | *(A chốt: tái dùng hay đặt loài mới)* |
| `enemy.hai_ca_ngu_co` | Hải Ca Ngư Cơ | ngu_nhan | 4 | `enemies/yeu_thu/canh_gioi_cao.yaml` | ĐÃ dùng | *(A chốt)* |
| `enemy.boi_son_quy` | Bối Sơn Quy | quy | 4 | `enemies/yeu_thu/canh_gioi_cao.yaml` | ĐÃ dùng | *(A chốt)* |
| `enemy.long_huyet_giao_vuong` | Long Huyết Giao Vương | giao | 5 | `enemies/yeu_thu/canh_gioi_cao.yaml` | ĐÃ dùng (trùm) | *(trùm giao biển — A chốt tái dùng)* |
| `enemy.han_uyen_bang_vuong` | Hàn Uyên Bằng Vương | bang | 5 | `enemies/yeu_thu/canh_gioi_cao.yaml` | CHƯA dùng | **CÓ — trùm cap 5** *(trùng tộc Tàn Bằng Uyên #3550)* |
| `enemy.phu_nhac_quy` | Phụ Nhạc Quy | quy | 5 | `enemies/yeu_thu/hoa_than.yaml` | CHƯA dùng | **CÓ** — quy biển, ứng viên trùm |

  - **Ngoài ra (địa hình nước `ho_nuoc` trong `enemies/yeu_thu/tay_tho.yaml`)** — KHÔNG ghi `hai_dao` nhưng gắn nước, D có thể cân nhắc cho chủ đề Ngư Nhân / Giao biển: Ngư Nhân Liệp Thủ (`ngu_nhan_san_moi`), Ngư Nhân Tế Tư (`ngu_nhan_te_ti`), dòng Hàn Giao (Hàn Giao Ấu `han_giao_au`, Huyền Băng Giao `huyen_bang_giao`, Hàn Giao Hộ Vệ `han_giao_ho_ve`).
  - **Nhận định cho D (ĐÃ đính chính — nguồn CÓ loài thật):** **KHÔNG mượn khung** — nguồn có 14 loài tên thật gắn biển đảo (`hai_dao`), trong đó **9 loài CHƯA dùng** (8 thật + `tieu_han_giao` chỉ ở glossary) và **1 trùm cap 5 CHƯA dùng** (`han_uyen_bang_vuong` Hàn Uyên Bằng Vương). D dùng loài thật, chỉnh số cân bằng. **Cần A / D chốt hai điểm trung thực:** (a) **5 loài ĐÃ dùng** ở bản đồ khác (`hai_u_linh` / `ngu_nhan_thong_linh` / `hai_ca_ngu_co` / `boi_son_quy` / `long_huyet_giao_vuong`) — Ngoại Hải tái dùng hay đặt loài mới? (b) **3 loài Bằng** (`bang_so` / `bang_phong_tuong` / `han_uyen_bang_vuong`) thuộc Tuyết Bằng tộc (trùng Tàn Bằng Uyên #3550) — gộp hay tách? **Điểm giống Tàn Bằng Uyên:** Ngoại Hải CŨNG có quái / trùm tên thật (Hàn Uyên Bằng Vương là trùm cap 5 chưa dùng) — KHÔNG phải bản đồ "chỉ có địa hình, thiếu quái".

### Bảng phân biệt trạng thái — YÊU CẦU BẮT BUỘC của #3590

> **Mục đích:** liệt kê biến cố / vật phẩm nguồn CHƯA dùng trong game (kiểm bằng `grep` id trong `shared/src/`), vì bản đồ mới PHẢI dùng cái chưa dùng. Kiểm tra: `grep` từng id trong `shared/src/` (game.ts / bosses.ts / map.ts / items.ts / quests.ts / ambush-data.ts).

**Biến cố vượt biển (`vuot_bien` — bến + giữa biển, 11):**

| id nguồn | Tên | File nguồn | Trạng thái game | Dùng cho Ngoại Hải? |
| --- | --- | --- | --- | --- |
| `ev.ben_ngao_duong` | Bến Ngao Dương | `encounters/vuot_bien/**` | CHƯA dùng | **CÓ** — bến vượt biển (tuyến Bắc Minh/Huyền Vũ) |
| `ev.bien_bang_troi` | Băng trôi Ngao Dương | `encounters/vuot_bien/**` | CHƯA dùng | **CÓ** — hiểm giữa biển |
| `ev.bien_tuan_thuyen_minh` | Tuần thuyền Bắc Minh | `encounters/vuot_bien/**` | CHƯA dùng | **CÓ** — tuần tra Bắc Minh |
| `ev.bien_cuong_phong` | Cương phong nổi | `encounters/vuot_bien/**` | CHƯA dùng | **CÓ** — hiểm cương phong |
| `ev.bien_ngu_nhan` | Ngư nhân dẫn đường | `encounters/vuot_bien/**` | CHƯA dùng | **CÓ** — ngư nhân + chuyện đáy biển |
| `ev.ben_vinh_trieu` | Bến Vĩnh Triều | `encounters/vuot_bien/**` | CHƯA dùng | **CÓ** — bến Vạn Bảo Thương Hội |
| `ev.bien_giao_tuan` | Giao tuần Vĩnh Triều | `encounters/vuot_bien/**` | CHƯA dùng | **CÓ** — Giao canh mộ |
| `ev.bien_trieu_rut` | Triều rút giữa biển | `encounters/vuot_bien/**` | CHƯA dùng | **CÓ** — hiểm triều rút |
| `ev.ben_lac_khu` | Bến Lạc Khư | `encounters/vuot_bien/**` | CHƯA dùng | **CÓ** — bến thuyền buôn nam |
| `ev.bien_hai_tac` | Hải tặc Lạc Khư | `encounters/vuot_bien/**` | CHƯA dùng | **CÓ** — cướp biển |
| `ev.bien_dao_dam` | Đảo tàu đắm | `encounters/vuot_bien/**` | CHƯA dùng | **CÓ** — đảo tàu đắm Trung Châu |

**Biến cố hải đảo (`hoang_da/hai_dao.yaml`, 15):**

| id nguồn | Tên | File nguồn | Trạng thái game | Dùng cho Ngoại Hải? |
| --- | --- | --- | --- | --- |
| `ev.hd_dao_ke_bi_day` | Kẻ bị đày | `encounters/hoang_da/hai_dao.yaml` | CHƯA dùng (chỉ mượn flavor NPC Lạc Hà) | **CÓ** — encounter đảo (xem mục 3) |
| `ev.hd_dao_chim_non_tren_ghenh` | Chim non trên ghềnh | `encounters/hoang_da/hai_dao.yaml` | CHƯA dùng | **CÓ** — chim biển + Bằng Trảo |
| `ev.hd_dao_thuyen_ma` | Thuyền ma cập bến | `encounters/hoang_da/hai_dao.yaml` | ĐÃ mượn flavor → Triều Khư (`ambush-data.ts:371`) | **KHÔNG lặp** — xem mục 3 |
| `ev.hd_dao_thu_trong_chai` | Thư trong chai | `encounters/hoang_da/hai_dao.yaml` | CHƯA dùng | **CÓ** — hải tặc + kho báu |
| `ev.hd_dao_hai_tac_giu_nguoi` | Hải tặc giữ người | `encounters/hoang_da/hai_dao.yaml` | ĐÃ mượn flavor → Triều Khư (`ambush-data.ts:378`) | **KHÔNG lặp** — xem mục 3 |
| `ev.hd_dao_so_hai_than` | Sọ Hải thần | `encounters/hoang_da/hai_dao.yaml` | CHƯA dùng | **CÓ** — Ngư Châu + miếu Hải thần |
| `ev.hd_dao_xac_kinh` | Xác kình mắc cạn | `encounters/hoang_da/hai_dao.yaml` | CHƯA dùng | **CÓ** — kình ngư + long diên hương |
| `ev.hd_dao_hai_thi` | Chợ trên mặt biển | `encounters/hoang_da/hai_dao.yaml` | CHƯA dùng | **CÓ** — hải thị ảo cảnh |
| `ev.hd_dao_dao_troi` | Đảo trôi | `encounters/hoang_da/hai_dao.yaml` | CHƯA dùng | **CÓ** — đảo trôi + công pháp |
| `ev.hd_dao_nguoi_giu_den` | Người giữ đèn biển | `encounters/hoang_da/hai_dao.yaml` | ĐÃ mượn flavor → Triều Khư side-quest (`trieu-khu-chuoi.test.ts:247`) | **KHÔNG lặp** — xem mục 3 |
| `ev.hd_dao_duong_da_duoi_trieu` | Đường đá dưới triều | `encounters/hoang_da/hai_dao.yaml` | ĐÃ mượn flavor → Triều Khư side-quest (`trieu-khu-chuoi.test.ts:246`) | **KHÔNG lặp** — xem mục 3 |
| `ev.hd_dao_dao_cam_kiem` | Đảo cắm kiếm | `encounters/hoang_da/hai_dao.yaml` | CHƯA dùng | **CÓ** — kiếm trận Đoạn Thiên |
| `ev.hd_dao_bang_trung_lao` | Bằng trúng lao | `encounters/hoang_da/hai_dao.yaml` | CHƯA dùng | **CÓ** — Tuyết Bằng bị Bắc Minh bắn |
| `ev.hd_dao_dao_dang_chim` | Đảo đang chìm | `encounters/hoang_da/hai_dao.yaml` | CHƯA dùng | **CÓ** — đảo là mai rùa khổng lồ |
| `ev.hd_dao_bong_cua_troi` | Bóng cửa trời | `encounters/hoang_da/hai_dao.yaml` | CHƯA dùng | **CÓ** — cánh cổng chạm trời (ky_van) |

**Vật phẩm rơi biển đảo (4 — tất cả CHƯA dùng trong `shared/`; Linh Ngư ĐÃ LOẠI — KHÔNG phải vật phẩm biển, xem ghi chú dưới):**

| id nguồn | Tên | Trạng thái game | Dùng cho Ngoại Hải? |
| --- | --- | --- | --- |
| `item.bang_trao` | Bằng Trảo | CHƯA dùng (grep = 0) | **CÓ** — rơi từ chim non trên ghềnh |
| `item.ngu_chau` | Ngư Châu | CHƯA dùng (grep = 0) | **CÓ** — rơi từ Sọ Hải thần |
| `item.huyen_vu_lenh` | Huyền Vũ Lệnh | CHƯA dùng (grep = 0) | **CÓ** — lệnh bài tuyến Bắc Minh/Huyền Vũ |
| `item.van_bao_thong_hanh` | Vạn Bảo Thông Hành | CHƯA dùng (grep = 0) | **CÓ** — thông hành tuyến Vạn Bảo |

> **Đã đính chính (review A):** **`item.linh_ngu` (Linh Ngư) KHÔNG phải vật phẩm biển đảo** — nó ở `content/items/dac_san/son_thuy.yaml` (`loai: nguyen_lieu`, đặc sản sơn thủy), gắn với Bắc Minh (`encounters/phong_tho/bac_minh.yaml`), KHÔNG rơi từ biển đảo. **ĐÃ BỎ** khỏi bảng; D / E KHÔNG gắn Linh Ngư cho Ngoại Hải. **CÒN 4 vật phẩm biển đảo thật** (Bằng Trảo / Ngư Châu / Huyền Vũ Lệnh / Vạn Bảo Thông Hành), tất cả CHƯA dùng.

> **Nhận định:** **Mọi biến cố biển đảo + 4 vật phẩm biển đảo đều CHƯA dùng** — ngoại trừ **4 biến cố đã được mượn flavor** cho bản đồ Triều Khư (#1663) và **1 NPC Lạc Hà** mượn flavor "Kẻ bị đày". **KHÔNG lặp nguyên bản** những cái đã mượn — xem mục 1 phần «Đã mượn flavor». Nguồn biến cố DƯ dả, đủ dựng nhiều chuỗi việc phụ.

### Biến cố ĐÃ mượn flavor — KHÔNG lặp nguyên bản (YÊU CẦU của #3590)

> **Mục đích:** một số biến cố biển đảo đã được Dev A mượn *flavor* (cốt ý) viết lại cho bản đồ khác, gắn nhãn `KHONG_AP_DUNG` trong `docs/NGUON_NOI_DUNG.md` (#1663). **Bản đồ Ngoại Hải KHÔNG được lặp nguyên bản** những cái này — nếu muốn dùng thì viết lại khác hoặc để cho bản đồ đã mượn. Kiểm tra: `grep` id trong `shared/src/` + `docs/NGUON_NOI_DUNG.md`.

| id nguồn | Đã mượn cho | Bằng chứng | Xử lý cho Ngoại Hải |
| --- | --- | --- | --- |
| `ev.hd_dao_thuyen_ma` | Triều Khư — ambush `trieu_khu_thuyen_ma_cap_ben` | `shared/src/ambush-data.ts:371` (text viết lại, source trỏ về `hai_dao.yaml`) | **KHÔNG lặp** — Triều Khư đã có thuyền ma cập bến |
| `ev.hd_dao_hai_tac_giu_nguoi` | Triều Khư — ambush `trieu_khu_giu_nguoi_doi_chuoc` | `shared/src/ambush-data.ts:378` | **KHÔNG lặp** — Triều Khư đã có hải tặc giữ người |
| `ev.hd_dao_nguoi_giu_den` | Triều Khư — side-quest (NPC `nguoi_giu_den_ben`) | `shared/src/trieu-khu-chuoi.test.ts:247` (đòi ghi `#1663`, `KHONG_AP_DUNG`) | **KHÔNG lặp** — Triều Khư đã có người giữ đèn |
| `ev.hd_dao_duong_da_duoi_trieu` | Triều Khư — side-quest (đường đá dưới triều) | `shared/src/trieu-khu-chuoi.test.ts:246` (đòi ghi `#1663`, `KHONG_AP_DUNG`) | **KHÔNG lặp** — Triều Khư đã có đường đá dưới triều |
| `ev.hd_dao_ke_bi_day` | Lạc Hà — NPC `an_gia_van_mong` (Đỗ Tang khắc vạch) | `shared/src/npcs.ts:108` (chỉ mượn *flavor* "lão bị đày khắc vạch", KHÔNG phải encounter) | **CÓ thể dùng** — NPC Lạc Hà chỉ mượn flavor, KHÔNG dùng encounter; Ngoại Hải vẫn có thể dựng encounter "Kẻ bị đày" riêng |

> **Nhận định:** **Triều Khư (#1663) đã mượn 4 biến cố biển đảo** (thuyền ma, hải tặc giữ người, người giữ đèn, đường đá dưới triều) — những cái này là *đặc sản* của Triều Khư (bến sông chìm, triều rút). **Ngoại Hải nên tập trung vào các biến cố biển đảo ĐẶC TRƯNG cho biển mở** mà Triều Khư KHÔNG có: thuyền ma thì có, nhưng đảo trôi / đảo cắm kiếm / đảo đang chìm / bóng cửa trời / chợ trên mặt biển / xác kình / Sọ Hải thần / Bằng trúng lao / bến vượt biển — đều CHƯA dùng và ĐẶC TRƯNG cho Ngoại Hải. **Điểm giống Tàn Bằng Uyên (ĐÃ đính chính):** Tàn Bằng Uyên là lãnh địa yêu tộc có loài tên thật; Ngoại Hải **CŨNG có** quái / trùm tên thật gắn biển đảo (14 loài `hai_dao`, xem mục 1) — điểm mạnh là *việc phụ + địa hình + quái nguyên gốc*, KHÔNG chỉ địa hình.

- **5 mẩu lore (kèm lớp sự thật):**
  1. *"Đêm sương, một con thuyền buồm đen cập bãi, không nghe tiếng mái chèo, đèn trên cột cháy xanh. {chu} đứng ở mũi thuyền, áo còn nhỏ nước, vẫy ngươi lên: thuyền sắp nhổ neo về cố hương."* — Thuyền ma cập bến (`ev.hd_dao_thuyen_ma.text`). Lớp `da_su` (truyền miệng về thuyền ma giữa biển; chuyển `chan_tuong` nếu E muốn lộ "cố hương" là nơi nào). **Lưu ý:** biến cố này ĐÃ mượn flavor cho Triều Khư — Ngoại Hải KHÔNG lặp.
  2. *"Một hòn đảo nhỏ trôi ngược dòng qua {dia_danh}, chậm như thuyền neo lỏng. Cửa động trên đảo khắc chữ cổ: chỗ bế quan của người rời Trung Châu năm đất sụp."* — Đảo trôi (`ev.hd_dao_dao_troi.text`). Lớp `chan_tuong` (manh mối "Trung Châu đất sụp" — gợi mạch cốt truyện lớn về cõi Trung Châu chìm).
  3. *"Hòn đảo đá đen ngoài {dia_danh} cắm kín kiếm gãy, mũi chúc xuống như mưa vừa tạnh: kiếm của trận Đoạn Thiên. Giữa đảo một thanh còn nguyên, cắm trên nấm mộ đá, ngân khẽ mỗi khi sóng vỗ."* — Đảo cắm kiếm (`ev.hd_dao_dao_cam_kiem.text`). Lớp `da_su` (truyền về trận Đoạn Thiên để lại rừng kiếm gãy); `chan_tuong` nếu E muốn lộ "mộ đá + pháp khí" là di sản ai.
  4. *"Chiều tà, ngoài khơi {dia_danh} hiện lên cả một khu chợ: mái ngói, cờ hiệu, người qua lại trên mặt nước. Dân chài gọi là hải thị, hơi thở của yêu vật dưới đáy."* — Chợ trên mặt biển (`ev.hd_dao_hai_thi.text`). Lớp `chinh_thong` (hải thị là truyền thuyết công khai của dân chài) / `chan_tuong` (nếu E muốn lộ "yêu vật dưới đáy" là Giao tộc canh mộ).
  5. *"Nửa đêm trên đảo {dia_danh}, mây trên Vĩnh Triều Hải tách đôi, lộ bóng một cánh cổng cao chạm trời, đóng kín. Giữa hai cánh có một đường nứt mảnh như sợi tóc. Dân chài trên đảo vẫn ngủ yên, không ai thấy."* — Bóng cửa trời (`ev.hd_dao_bong_cua_troi.text`). Lớp `chan_tuong` (cánh cổng chạm trời bị giữ — manh mối mạch lớn về "cửa trời / Trung Châu").

## 2. Đề xuất NPC + chuỗi việc (cho Dev E)

> **Đây là ĐỀ XUẤT của G, KHÔNG có NPC tên thật riêng cho biển đảo trong nguồn** (biến cố biển đảo chỉ có nhân vật sinh ngẫu nhiên `ten.*` / `npc.lao` / `npc.chuong_quy`, KHÔNG có NPC cố định tên thật cho biển đảo, giống Hạt / Giao / Bằng tộc). Tên đặt theo lối từ điển (`docs/TU_DIEN_TIEN_GIOI.md` — họ + tên ba tiếng); **E / D điều chỉnh cho vừa ý và THÊM VÀO TỪ ĐIỂN trước khi đưa vào game** (luật nội dung: KHÔNG dùng tên ngoài từ điển). Ý tưởng nhân vật lấy từ biến cố biển đảo **CHƯA dùng** + vai trò dân cư / thủy thủ ven biển.

- **Tên trạm dân cư (đề xuất `townName`):** **Ngao Dương Trạm** *(đề xuất — tránh trùng biển "Ngao Dương" `dai_duong:6`; A chốt)* — trạm an toàn ven biển Ngoại Hải, cửa giao thương / cảnh giới với Bắc Minh + Vạn Bảo Thương Hội.
- **Ba NPC (đề xuất, vai + tên + nguồn cảm hứng):**

| # | Vai trong trạm | Tên đề xuất | Cảm hứng nguồn | Manh mối cho chuỗi việc / kỳ ngộ (Dev E) |
| --- | --- | --- | --- | --- |
| 1 | **Thủy thủ Bắc Minh cải lương** — từng chạy tuyến Huyền Vũ, nay canh trạm, biết luồng nước cương phong | **Hà Phong** *(đề xuất — E đặt lại)* | Bến Ngao Dương (`ev.ben_ngao_duong`) + Tuần thuyền Bắc Minh (`ev.bien_tuan_thuyen_minh`) | Chuỗi Bắc Minh–biển: thủy thủ tiết lộ quân lệnh tuần biển — E phát triển thành chuỗi chọn phe (giúp trạm hay giúp Bắc Minh) |
| 2 | **Ngư nhân dẫn đường / nữ thủy thủ** — biết luồng ra khỏi sương, kể chuyện đáy biển | **Lạc Thuỷ** *(đề xuất — E đặt lại)* | Ngư nhân dẫn đường (`ev.bien_ngu_nhan`) — nữ ngư nhân tóc rong biển | Chuỗi đáy biển: dẫn thuyền qua sương tới thành chìm — E phát triển thành chuỗi khám mộ Trung Châu + lộ chân tướng Giao tộc canh mộ |
| 3 | **Kẻ săn kho hải tặc** — tìm thư trong chai, cướp xác kình | **Đào Giang** *(đề xuất — E đặt lại)* | Thư trong chai (`ev.hd_dao_thu_trong_chai`) + Xác kình mắc cạn (`ev.hd_dao_xac_kinh`) | Chuỗi kho báu biển: tìm cây dừa ba ngọn / mổ kình lấy long diên hương — E phát triển thành chuỗi săn bảo vật + đối đầu hải tặc |

- **Ghi chú cho E:** (a) ba NPC trên là **đề xuất**, E tự đặt lại theo Từ điển nếu muốn; (b) các NPC nối trực tiếp biến cố biển đảo đã có trong nguồn — E có thể để chúng xuất hiện ở trạm dân cư HOẶC phát triển từ biến cố ngoài trời; (c) tên NPC được chọn phải thêm vào `docs/TU_DIEN_TIEN_GIOI.md` trước khi vào game; (d) KHÔNG có NPC biển sống lẫn người trong nguồn — nếu E muốn có, đặt theo danh xưng thủy thủ / ngư nhân, KHÔNG dùng tên nhân tộc ngoài từ điển.

## Bảng khoá nguồn

| Mục | Khoá nguồn | id |
| --- | --- | --- |
| Biển Vĩnh Triều Hải | `site/data/dia-danh.json` | `bien:0` |
| Biển Thương Khư Hải | `site/data/dia-danh.json` | `bien:1` |
| Biển Cô Triều Hải | `site/data/dia-danh.json` | `bien:2` |
| Biển Hàn Hải | `site/data/dia-danh.json` | `bien:3` |
| Biển Thương Ngao Hải | `site/data/dia-danh.json` | `bien:4` |
| Biển Lãng Hải | `site/data/dia-danh.json` | `bien:7` |
| Biển Lưu Dương | `site/data/dia-danh.json` | `bien:10` |
| Biển Cương Phong Hải | `site/data/dia-danh.json` | `bien:11` |
| Biển Ba Hải | `site/data/dia-danh.json` | `bien:12` |
| Biển Lôi Hải | `site/data/dia-danh.json` | `bien:15` |
| Biển Hòa Âu Hải | `site/data/dia-danh.json` | `bien:16` |
| Đại dương Tử Dương | `site/data/dia-danh.json` | `dai_duong:0` |
| Đại dương Bạch Triều Dương | `site/data/dia-danh.json` | `dai_duong:1` |
| Đại dương Lạc Khư Dương | `site/data/dia-danh.json` | `dai_duong:2` |
| Đại dương Hạo Ngao Hải | `site/data/dia-danh.json` | `dai_duong:3` |
| Đại dương Băng Thận Hải | `site/data/dia-danh.json` | `dai_duong:5` |
| Đại dương Ngao Dương | `site/data/dia-danh.json` | `dai_duong:6` |
| Đại dương Tĩnh Hải | `site/data/dia-danh.json` | `dai_duong:7` |
| Đảo Tàn Sương Đảo | `site/data/dia-danh.json` | `azgaar:island:12` |
| Đảo Phách Dữ | `site/data/dia-danh.json` | `azgaar:island:18` |
| Đảo Song Đảo | `site/data/dia-danh.json` | `azgaar:island:22` |
| Đảo Băng Lôi Đảo | `site/data/dia-danh.json` | `azgaar:island:27` |
| Đảo Huyền Đào Đảo | `site/data/dia-danh.json` | `azgaar:island:20` |
| Đảo Thiên Dữ | `site/data/dia-danh.json` | `azgaar:island:28` |
| Đảo Mộng Đảo | `site/data/dia-danh.json` | `azgaar:island:30` |
| Đảo Hắc Long Đảo | `site/data/dia-danh.json` | `azgaar:island:45` |
| Đảo Linh Thận Đảo | `site/data/dia-danh.json` | `azgaar:island:50` |
| Đảo Chu Ngao Đảo | `site/data/dia-danh.json` | `azgaar:island:56` |
| Đảo Tiểu Kiếm Dữ | `site/data/dia-danh.json` | `azgaar:island:59` |
| Đảo Tam Ngao Đảo | `site/data/dia-danh.json` | `azgaar:island:60` |
| Đảo (LÃNH ĐỊA TỘC BY — KHÔNG thuộc Ngoại Hải) | `site/data/dia-danh.json` | `azgaar:island:7` (Huyết Đảo) |
| Bến Ngao Dương | `/content/encounters/vuot_bien/**` | `ev.ben_ngao_duong` |
| Băng trôi Ngao Dương | `/content/encounters/vuot_bien/**` | `ev.bien_bang_troi` |
| Tuần thuyền Bắc Minh | `/content/encounters/vuot_bien/**` | `ev.bien_tuan_thuyen_minh` |
| Cương phong nổi | `/content/encounters/vuot_bien/**` | `ev.bien_cuong_phong` |
| Ngư nhân dẫn đường | `/content/encounters/vuot_bien/**` | `ev.bien_ngu_nhan` |
| Bến Vĩnh Triều | `/content/encounters/vuot_bien/**` | `ev.ben_vinh_trieu` |
| Giao tuần Vĩnh Triều | `/content/encounters/vuot_bien/**` | `ev.bien_giao_tuan` |
| Triều rút giữa biển | `/content/encounters/vuot_bien/**` | `ev.bien_trieu_rut` |
| Bến Lạc Khư | `/content/encounters/vuot_bien/**` | `ev.ben_lac_khu` |
| Hải tặc Lạc Khư | `/content/encounters/vuot_bien/**` | `ev.bien_hai_tac` |
| Đảo tàu đắm | `/content/encounters/vuot_bien/**` | `ev.bien_dao_dam` |
| Kẻ bị đày | `/content/encounters/hoang_da/hai_dao.yaml` | `ev.hd_dao_ke_bi_day` |
| Chim non trên ghềnh | `/content/encounters/hoang_da/hai_dao.yaml` | `ev.hd_dao_chim_non_tren_ghenh` |
| Thuyền ma cập bến (ĐÃ mượn → Triều Khư) | `/content/encounters/hoang_da/hai_dao.yaml` | `ev.hd_dao_thuyen_ma` |
| Thư trong chai | `/content/encounters/hoang_da/hai_dao.yaml` | `ev.hd_dao_thu_trong_chai` |
| Hải tặc giữ người (ĐÃ mượn → Triều Khư) | `/content/encounters/hoang_da/hai_dao.yaml` | `ev.hd_dao_hai_tac_giu_nguoi` |
| Sọ Hải thần | `/content/encounters/hoang_da/hai_dao.yaml` | `ev.hd_dao_so_hai_than` |
| Xác kình mắc cạn | `/content/encounters/hoang_da/hai_dao.yaml` | `ev.hd_dao_xac_kinh` |
| Chợ trên mặt biển | `/content/encounters/hoang_da/hai_dao.yaml` | `ev.hd_dao_hai_thi` |
| Đảo trôi | `/content/encounters/hoang_da/hai_dao.yaml` | `ev.hd_dao_dao_troi` |
| Người giữ đèn biển (ĐÃ mượn → Triều Khư) | `/content/encounters/hoang_da/hai_dao.yaml` | `ev.hd_dao_nguoi_giu_den` |
| Đường đá dưới triều (ĐÃ mượn → Triều Khư) | `/content/encounters/hoang_da/hai_dao.yaml` | `ev.hd_dao_duong_da_duoi_trieu` |
| Đảo cắm kiếm | `/content/encounters/hoang_da/hai_dao.yaml` | `ev.hd_dao_dao_cam_kiem` |
| Bằng trúng lao | `/content/encounters/hoang_da/hai_dao.yaml` | `ev.hd_dao_bang_trung_lao` |
| Đảo đang chìm | `/content/encounters/hoang_da/hai_dao.yaml` | `ev.hd_dao_dao_dang_chim` |
| Bóng cửa trời | `/content/encounters/hoang_da/hai_dao.yaml` | `ev.hd_dao_bong_cua_troi` |
| Vật phẩm Bằng Trảo | `/content/items/**` | `item.bang_trao` |
| Vật phẩm Ngư Châu | `/content/items/**` | `item.ngu_chau` |
| Vật phẩm Huyền Vũ Lệnh | `/content/items/**` | `item.huyen_vu_lenh` |
| Vật phẩm Vạn Bảo Thông Hành | `/content/items/**` | `item.van_bao_thong_hanh` |
| ~~Vật phẩm Linh Ngư~~ (ĐÃ LOẠI — sơn thủy, KHÔNG phải biển đảo; `items/dac_san/son_thuy.yaml`) | ~~`/content/items/**`~~ | ~~`item.linh_ngu`~~ |

---

## 3. Bảng tổng — nguồn còn đủ cho một bản đồ không? (YÊU CẦU của #3590)

> **Mục đích:** trả lời câu hỏi của issue — "nguồn còn đủ cho một bản đồ (5 quái thường + tối đa 5-6 trùm) không?". Số này quyết định thứ tự bản đồ nhánh. Kiểm tra: `grep` từng id trong `shared/src/`.

| Hạng mục | Có trong nguồn VKTT | Đã dùng (game) | Còn lại dùng được | Đánh giá |
| --- | --- | --- | --- | --- |
| Biến cố vượt biển (bến + giữa biển) | 11 | 0 | **11** | **DƯ dả** — đủ dựng bến + hiểm giữa biển |
| Biến cố hải đảo | 15 | 4 mượn flavor Triều Khư + 1 NPC Lạc Hà | **10** (KHÔNG lặp 4 cái đã mượn) | **DƯ dả** — đủ dựng nhiều encounter đảo |
| Vật phẩm biển đảo | 4 (`bang_trao`/`ngu_chau`/`huyen_vu_lenh`/`van_bao_thong_hanh`; Linh Ngư ĐÃ LOẠI — sơn thủy, KHÔNG phải biển) | 0 | **4** | **DƯ** — rơi + thương mại |
| Địa danh biển (`bien`) | 11 | 0 | **11** | **DƯ** — A chốt biển nào làm bản đồ |
| Địa danh đại dương (`dai_duong`) | 7 | 0 | **7** | **DƯ** |
| Địa danh đảo (`dao`) | 13 (trừ Huyết Đảo = Bằng tộc) | 0 | **12** | **DƯ** — A chốt đảo nào |
| Quái tên thật gắn biển đảo (`dia_hinh: hai_dao`) | **14** | 5 (tái dùng bản đồ khác) | **9** (= 14 − 5, ĐÃ tính cả `tieu_han_giao` — loài này chỉ ở glossary, KHÔNG phải quái chơi được) | **DƯ** — quái nguyên gốc, KHÔNG mượn khung |
| Trùm tên thật gắn biển đảo | **CÓ** (`han_uyen_bang_vuong` Hàn Uyên Bằng Vương cap 5 CHƯA dùng; `long_huyet_giao_vuong` Long Huyết Giao Vương ĐÃ dùng) | 1 | **1 chưa dùng** | **ĐỦ trùm** — Hàn Uyên Bằng Vương là ứng viên trùm chính |
| Chiêu biển đảo | mượn chiêu loài quái THẬT đã chọn (Bằng / Quy / Giao / Ngư Nhân có chiêu riêng) | — | — | D ánh xạ chiêu của loài thật, KHÔNG mượn khung |

> **Kết luận (trung thực — ĐÃ đính chính theo review A):** **Nguồn Ngoại Hải DƯ về biến cố + địa danh + vật phẩm + quái tên thật** — 11 biến cố vượt biển + 10 biến cố hải đảo (sau khi trừ 4 cái Triều Khư đã mượn) + **4 vật phẩm biển đảo** + 11 biển + 7 đại dương + 12 đảo + **14 quái tên thật gắn biển đảo (9 chưa dùng)** + **trùm Hàn Uyên Bằng Vương (cap 5, chưa dùng)**. Đủ dựng một bản đồ đầy việc phụ + địa hình + **quái / trùm nguyên gốc**. **Điểm cần A / D chốt (trung thực, KHÔNG bịa):** (a) **5/14 quái ĐÃ dùng** ở bản đồ khác (`hai_u_linh` / `ngu_nhan_thong_linh` / `hai_ca_ngu_co` / `boi_son_quy` / `long_huyet_giao_vuong`) — Ngoại Hải tái dùng hay đặt loài mới? (b) **3 loài Bằng** (`bang_so` / `bang_phong_tuong` / `han_uyen_bang_vuong`) trùng Tàn Bằng Uyên (#3550) — gộp hay tách? (c) **Linh Ngư KHÔNG phải vật phẩm biển** — đã loại khỏi bảng. **So với Tàn Bằng Uyên (#3550, nguồn quái DƯ):** Ngoại Hải **tương tự** — CŨNG có quái / trùm tên thật (Hàn Uyên Bằng Vương cap 5 chưa dùng), VÀ biến cố + địa hình DƯ. **Xếp ưu tiên:** bản đồ phù hợp nhấn *việc phụ + khám phá địa hình + quái nguyên gốc*; **KHÔNG cần D mượn khung quái** (nguồn đã có loài thật).

## Ghi chú chung (cho D / E / A)

- **CÓ quái / trùm tên thật gắn biển đảo (ĐÃ đính chính — KHÔNG mượn khung):** nguồn có **14 loài ghi `dia_hinh: hai_dao`** (bảng mục 1), trong đó **9 loài CHƯA dùng** + **trùm Hàn Uyên Bằng Vương (cap 5) CHƯA dùng**. D dùng loài thật, chỉnh số cân bằng. **Cần A / D chốt:** (a) 5 loài ĐÃ dùng (`hai_u_linh` / `ngu_nhan_thong_linh` / `hai_ca_ngu_co` / `boi_son_quy` / `long_huyet_giao_vuong`) — tái dùng hay đặt mới? (b) 3 loài Bằng (`bang_so` / `bang_phong_tuong` / `han_uyen_bang_vuong`) trùng Tàn Bằng Uyên (#3550) — gộp hay tách? **Điểm giống Tàn Bằng Uyên:** Ngoại Hải CŨNG có quái / trùm tên thật — KHÔNG phải bản đồ "chỉ có địa hình, thiếu quái".
- **4 biến cố biển đảo ĐÃ mượn flavor cho Triều Khư (#1663):** `ev.hd_dao_thuyen_ma` / `ev.hd_dao_hai_tac_giu_nguoi` / `ev.hd_dao_nguoi_giu_den` / `ev.hd_dao_duong_da_duoi_trieu` — **KHÔNG lặp nguyên bản** ở Ngoại Hải (Triều Khư đã có). `ev.hd_dao_ke_bi_day` chỉ mượn flavor cho NPC Lạc Hà (KHÔNG phải encounter) — Ngoại Hải vẫn có thể dựng encounter riêng.
- **Nguồn biến cố + vật phẩm + địa danh + quái HOÀN CHỈNH:** 11 biến cố vượt biển + 10 biến cố hải đảo + **4 vật phẩm biển đảo** + 11 biển + 7 đại dương + 12 đảo + **14 quái tên thật (9 chưa dùng)** — đủ dựng chuỗi việc phụ + thưởng + địa hình + quái nguyên gốc.
- **`the_luc: hai` (địa hình nước mặn) KHÔNG có phase trong game** — khác với `he` (hệ đòn) của quái: quái biển THẬT giữ hệ riêng của loài trong nguồn (Bằng = `bang`/`phong`, Quy/Giao có hệ của chúng); D ánh xạ `he` hợp lệ của Tiên Giới (`thuy`/Băng, `viem`/Hỏa…), KHÔNG dùng phase `hai`.
- **Tên địa danh có chữ Hán `ten_han` — KHÔNG dùng:** Vĩnh Triều Hải, Ngao Dương, Lạc Khư Dương, Huyết Đảo… — chỉ lấy chữ Việt `ten`, KHÔNG ghi `ten_han`. **Đã kiểm:** mọi `ten` trong sổ này trích đúng từ nguồn theo id (KHÔNG ghép từ id pinyin); mọi `ten_han` KHÔNG đưa vào doc.
- **Trùng đảo với Tàn Bằng Uyên:** `azgaar:island:7` (Huyết Đảo) là lãnh địa Tuyết Bằng tộc — **KHÔNG gộp vào Ngoại Hải**. Các đảo `island:12..60` mới là ứng viên Ngoại Hải.
