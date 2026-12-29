# Sổ lore Giao tộc — Hàn Giao Lĩnh (cho D / E / A)

> **Issue:** Mục 121 (Đợt 5: Thêm bản đồ và tính năng theo Vạn Kiếp Tu Tiên, 29/12). Refs `docs/COT_TRUYEN.md` (mục 11.3 — năm bản đồ yêu tộc Đợt 4; chương 7 Triều Khư đã dùng quái Giao trong mạch chính) và `docs/SO_LORE_YEU_TOC.md` (sổ lore năm tộc Đợt 4 — Hồ / Xà / Hùng / Hổ / Viên, cùng dạng). **Mục đích:** sổ tra cứu nội dung gốc Vạn Kiếp Tu Tiên (Asset nguồn 3) cho **bản đồ lãnh địa Giao tộc — Hàn Giao Lĩnh** của Đợt 5, giúp Dev D đề xuất quái / trùm và Dev E viết NPC / chuỗi việc phụ, Dev A đăng ký bản đồ (nhánh phụ ngoài mạch chính). **Đây là tài liệu tham khảo, KHÔNG đổi game** — KHÔNG đụng `shared/` / `server/` / `client/`, KHÔNG đổi số / logic.

> **Đọc trước:** `docs/COT_TRUYEN.md` (mục 11.3 + mục 6.3 Triều Khư) và `docs/TU_DIEN_TIEN_GIOI.md`. Sổ lore năm tộc Đợt 4 là `docs/SO_LORE_YEU_TOC.md`; tồn kho tổng thể VKTT là #1422.

> **Trạng thái:** Đợt 5, docs-only. **Issue chính thức: #3424** ([G] Mục 121: sổ lore + chữ nguồn Hàn Giao Lĩnh) — gán nhãn `dev-g`. **Đã mở PR #3437** (docs-only, A review); đang sửa theo review của C / J / A (khớp khung #3424: Luyện Hư realm 6, 128 × 112 ô, cổng `trieu_khu`; sửa tên chiêu / vật phẩm theo bản Việt).

> **Phân biệt với Triều Khư (Đợt 4, chương 7, mạch chính):** Triều Khư là **đáy Vĩnh Triều Hải lộ ra khi triều rút**, mộ rồng, boss chương = **Giao Hoàng**; đã dùng một số quái Giao làm "màu" (Hàn Giao Ấu, Huyền Băng Giao, Hàn Giao Hộ Vệ, Trầm Uyên Lão Giao, Long Huyết Giao Vương — `COT_TRUYEN.md` mục 6.3). **Hàn Giao Lĩnh (Đợt 5) là LÃNH ĐỊA GỐC của Giao tộc** (`toc_yeu.yaml` `lanh_dia: ["Hàn Giao Lĩnh"]`) — bản đồ nhánh phụ như Hồ Lâm Hải / Ma Xà Hoang, nên dùng **toàn bộ đội hình Giao KHÔNG có ở Triều Khư** (Tiểu Hàn Giao, Thanh Lân Giao, Phúc Hải Giao, Trấn Uyên Giao) + hai biến cố đặc thù (Phường săn giao, Giao nhân bị xích). Hai bản đồ CHUNG một số quái nhưng KHÁC vai: Triều Khư = mộ rồng trong mạch chính; Hàn Giao Lĩnh = quê nhà Giao, bản đồ nhánh.

## Bảng tên bản đồ yêu tộc (đầu vào A5 — `map:scan make`)

> **Cho Dev A** (đăng ký bản đồ Hàn Giao Lĩnh + mở cổng, theo pattern Đợt 4). Tên tiếng Việt, **KHÔNG chữ Hán**. Bản đồ cha + cổng đã chốt (#3424 / #3426): **Triều Khư**, cổng `trieu_khu_tay` ô (4, 98) ↔ `han_giao_linh_nam`; bản đồ **128 × 112 ô**, bậc **Luyện Hư (realm 6)**. `townName` (trạm an toàn) là tên G đề xuất (Băng Ổ Trạm), A chốt khi đăng ký.

| Map id | Tên bản đồ | townName (trạm an toàn — đề xuất) | wildName (vùng hoang) | Cổng vào (ở bản đồ cha) | Cổng về (ở bản đồ Hàn Giao Lĩnh) | Địa hình |
| --- | --- | --- | --- | --- | --- | --- |
| `han_giao_linh` | Hàn Giao Lĩnh | Băng Ổ Trạm *(đề xuất — A chốt)* | Hàn Giao Lĩnh | `trieu_khu_tay` ô (4, 98) ở bản đồ cha **Triều Khư** (#3426) | `han_giao_linh_nam` | Ven biển lạnh giá và hồ nước đóng băng xen sơn mạch ngầm và yêu vực dưới đáy; Giao long canh mộ cổ giữ luật tộc, kẻ vào lãnh địa không xin phép thì không về được. |

- **Cặp cổng đã chốt (#3426):** cổng vào ở bản đồ cha **Triều Khư** là `trieu_khu_tay` ở ô **(4, 98)**; cổng về ở bản đồ Hàn Giao Lĩnh là `han_giao_linh_nam`. (Tên cổng phụ theo lối Vọng ↔ Hồi Đợt 4 là gợi ý cũ; id thực tế lấy theo `PORTALS` Triều Khư đã chốt.)
- **Bản đồ cha + kích thước:** Hàn Giao Lĩnh **128 × 112 ô**, bậc **Luyện Hư (realm 6)**, nối từ **Triều Khư** (bản đồ cha, mạch chính chương 7) — chốt #3424 / #3426. Toạ độ nguồn `(x 838.6, y 848.9)` phía **nam-xa**, giữa Vĩnh Triều Hải chỉ là tham khảo lore; game đặt cổng sát rìa theo trục, KHÔNG theo toạ độ nguồn.
- **Trạng thái:** bản đồ + cổng đã chốt khung (#3424 / #3426); việc còn lại là Dev A đăng ký bản đồ, Dev D đề xuất quái / trùm, Dev E viết NPC / chuỗi việc phụ theo sổ này.

## Quy tắc nguồn

- Nguồn CHỈ lấy từ bản sao trên máy `~/TT/van-kiep-tu-tien-clone`, **chỉ phần bản Việt**: `site/assets/content-ClG6Ha-i.json` các khoá `/content/world/toc_yeu.yaml` (16 tộc — mục `toc.giao`), `/content/enemies/yeu_thu/*.yaml` (quái Giao + trùm, lọc `toc: "giao"`), `/content/enemies/yeu_thu/chieu.yaml` (tên chiêu), `/content/items/**` (tên vật phẩm rơi), `/content/encounters/**` (biến cố nhắc Giao — lọc theo `mo_ta` / `vars` / nội dung, KHÔNG có `tags.toc_yeu: giao` nên lọc bằng từ khoá); `site/data/dia-danh.json` (`loai: "lanh_dia_yeu"`, `toc: "giao"`, `cap_nen`, toạ độ). **KHÔNG** dùng `content-zh-*.json`, **KHÔNG** chữ Hán / `ten_han`, **KHÔNG** tải thêm từ Internet.
- Mỗi mẩu ghi **khoá nguồn** tra lại được (đường dẫn nội dung + id). Trích nguyên văn lời thoại / mô tả nguồn được nhưng vẫn ghi khoá.
- Tên riêng Giao tộc / quái của VKTT **được dùng** theo Asset nguồn 3 (mục 75); khi đưa vào game, D / E chỉnh số cho cân bằng và gắn vào khung có sẵn của Tiên Giới (quái dùng hình có sẵn / đổi màu theo pattern Đợt 4). **Trùng một số quái với Triều Khư (Đợt 4):** D cần ghi chú để KHÔNG trùng sinh / trùng thưởng khi cả hai bản đồ cùng chạy.
- **Ba lớp sự thật** (gắn nhãn để E đặt đúng bước "lộ chân tướng"): `chinh_thong` (chính sử — bề nổi thế giới), `da_su` (dã sử — truyền miệng, lời nhân vật), `chan_tuong` (chân tướng — sự thật ngầm).

## Danh mục

| # | Tộc | Lãnh địa nguồn | `dia-danh.json` id | `cap_nen` | Trạng thái PR |
| --- | --- | --- | --- | --- | --- |
| 6 | Giao tộc (Giao long) | Hàn Giao Lĩnh | `yeu:36` | 3,2 | ✓ PR Đợt 5 (sổ này) |

---

## 1. Giao tộc (Giao long — Hàn Giao Lĩnh)

- **Lãnh địa + địa hình:** **Hàn Giao Lĩnh** (`dia-danh.json` `yeu:36`, toạ độ nguồn `(x 838.6, y 848.9)`, `cap_nen` 3,2). Địa hình nguồn (`dia_hinh`): **hồ nước (`ho_nuoc`), hải đảo (`hai_dao` — biển đảo), sơn mạch (`son_mach`), yêu vực (`yeu_vuc`)**. Trường `tho` nguồn = `"tay"` (giá trị thô cho các tộc đất Lang / Hồ / Giao; KHÔNG rõ ánh xạ ngũ hành — để A / D xác nhận ý nghĩa trước khi dùng).
- **Tính cách + quan hệ:** Giao long — **lạnh, giữ luật cổ, canh mộ Trung Châu dưới đáy Vĩnh Triều Hải** (`mo_ta`). Trọng luật tộc hơn mạng: giao nào phạm luật đều bị Giao Vương nuốt (`enemy.long_huyet_giao_vuong.mo_ta`); kẻ vào lãnh địa không xin phép thì không được về (`enemy.huyen_bang_giao.mo_ta`). Canh giữ nghiêm — "nó không đuổi theo ai, chỉ không cho ai đi qua" (`enemy.han_giao_ho_ve.mo_ta`).
- **Vị trí trong địa lý Tiên Giới:** toạ độ nguồn `(838, 848)` — phía **nam-xa**, giữa Vĩnh Triều Hải (nơi Trung Châu cũ chìm xuống sau ngày Đoạn Thiên, `COT_TRUYEN.md` mở đầu). Là **bản đồ nhánh phụ** (pattern Đợt 4), **nối từ Triều Khư** (bản đồ cha, mạch chính chương 7) qua cổng `trieu_khu_tay` ô (4, 98) ↔ `han_giao_linh_nam`; **128 × 112 ô**, bậc **Luyện Hư (realm 6)** (chốt #3424 / #3426). Nét chính từ nguồn: Giao long lạnh, giữ luật cổ, canh mộ rồng dưới đáy biển; trùm Long Huyết Giao Vương mang dòng long huyết chưa chịu hóa rồng.
- **Phân biệt với Triều Khư (Đợt 4, chương 7):** xem phần đầu sổ. Hàn Giao Lĩnh là quê nhà Giao (bản đồ nhánh); Triều Khư là mộ rồng lộ khi triều rút (mạch chính, Luyện Hư). **Chung quái:** Hàn Giao Ấu, Huyền Băng Giao, Hàn Giao Hộ Vệ, Trầm Uyên Lão Giao, Long Huyết Giao Vương — D ghi chú tránh trùng sinh / trùng thưởng. **Riêng Hàn Giao Lĩnh:** Tiểu Hàn Giao, Thanh Lân Giao, Phúc Hải Giao, Trấn Uyên Giao + hai biến cố.

- **Bảng quái của tộc** (từ `/content/enemies/yeu_thu/*.yaml`, lọc `toc: "giao"`):

| id nguồn | Tên | `canh_gioi` | `muc` | `he` | Chiêu | Rơi (vật phẩm — tỉ lệ nếu có) | Mô tả |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `enemy.tieu_han_giao` | Tiểu Hàn Giao | 0 | thường | thủy, bang | Yêu Nha Phệ | Giao Bì | Giao non dài bằng sải tay, vảy còn mềm, hay rúc dưới đá ven suối lạnh. Bị nó cắn, chỗ đó tê buốt nửa ngày. |
| `enemy.han_giao_au` | Hàn Giao Ấu | 1 | thường | bang, thủy | Yêu Nha Phệ, Hàn Giao Thổ Tức | Yêu Bì | Thân dài bằng cột nhà, vảy xanh sẫm phủ sương. Nước hồ quanh nó đóng váng. |
| `enemy.huyen_bang_giao` | Huyền Băng Giao | 2 | thường | bang, thủy | Mãnh Phác, Hàn Giao Thổ Tức | Khai Khiếu Châu (0,12), Hàn Sương Tỏa | Nó trườn lên bờ thì cỏ bạc trắng. Giao tộc giữ luật cổ, kẻ nào vào lãnh địa mà không xin phép thì không được về. |
| `enemy.han_giao_ho_ve` | Hàn Giao Hộ Vệ | 3 | **tinh anh** | bang, thủy | Hàn Giao Thổ Tức, Mãnh Phác, Yêu Hống | Xuyên Bích Giác (0,25), Bích Ba Linh Tán | Canh đầm sâu đã trăm năm, vảy trên sống lưng mòn bóng như đá lát. Nó không đuổi theo ai, chỉ không cho ai đi qua. |
| `enemy.thanh_lan_giao` | Thanh Lân Giao | 3 (tiểu 1) | thường | thủy, bang | Yêu Nha Phệ, Mãnh Phác, Hàn Giao Thổ Tức | Băng Phách Thần Châm, Xuyên Bích Giác (0,12), Bắc Minh Hàn Thương | Vảy xanh như ngọc bích, nằm dưới thác mà nước rơi trúng lưng thì đóng băng. Trong hang nó còn cây thương của kẻ đến trước. |
| `enemy.phuc_hai_giao` | Phúc Hải Giao | 4 | thường | thủy, bang | Mãnh Phác, Hàn Giao Thổ Tức, Hàn Triều Phúc Hải | Huyền Quan Tủy (0,12) | Thân dài trăm trượng, nằm dưới đáy thì mặt nước trên đầu đóng băng thành hình vảy. Thuyền chài qua vùng ấy về toàn lưới rỗng. |
| `enemy.tran_uyen_giao` | Trấn Uyên Giao | 4 (tiểu 1) | **tinh anh** | bang, thủy | Hàn Giao Thổ Tức, Hàn Triều Phúc Hải, Giao Long Ngâm, Mãnh Phác | Huyền Quan Tủy (0,25), Vĩnh Triều Chưởng, Giao Long Giác | Canh cửa vực nối xuống đáy Vĩnh Triều Hải, sừng đã mọc nhánh. Nó chỉ hỏi một câu, ai trả lời sai thì thành băng. |
| `enemy.tram_uyen_lao_giao` | Trầm Uyên Lão Giao | 5 | thường | thủy, bang | Mãnh Phác, Hàn Giao Thổ Tức, Hàn Triều Phúc Hải, Giao Long Ngâm | Hư Linh Phách (0,12), Định Hải Châu, Ngọc Tinh Bình, Hóa Long Châu, Băng Tâm Thánh Liên, Thái Sơ đỉnh | Giao già đã mọc đủ sừng mà chưa chịu hóa rồng, nằm dưới vực sâu canh một cửa đá khắc chữ cổ. Mỗi trăm năm nó trồi lên một lần xem trời. |
| `enemy.long_huyet_giao_vuong` | Long Huyết Giao Vương | 5 | **boss** | thủy, bang | Hàn Triều Phúc Hải, Long Tức Phúc Hải, Giao Long Ngâm, Yêu Huyết Tái Sinh | Hư Linh Phách (0,4), Yêu Vương Nội Đan, Hóa Long Châu, Long Huyết Giao Cốt, Long Huyết Thương đồ phổ | Trong mạch nó còn một dòng long huyết, trên đầu đã nhú hai mầm sừng. Nó giữ luật cổ của Giao tộc dưới đáy Vĩnh Triều Hải, giao nào phạm luật đều bị nó nuốt. (Tính chất `nguyen_to`; gọi thêm Phúc Hải Giao ×1–2.) |

- **Rơi cấp tộc** (`toc_yeu.giao.roi`, tỉ lệ rơi sách / hạch từ mọi quái Giao): Giao Bì (0,4), Giao Hàn Cân (0,2), Giao Long Lân (0,1), Giao Long Giác (0,08), Hóa Long Châu (0,04), Long Huyết Giao Cốt (0,03).
- **NPC / biến cố liên quan** (từ `/content/encounters/hoang_da/ho_nuoc.yaml`, lọc nội dung Giao):
  - **Phường săn giao** (`ev.hd_ho_giao_thuc_day`, cảnh giới 3–5, `dia_hinh: ho_nuoc`) — phường săn cắm sáu lá cờ đen quanh hồ, chờ Giao thức dậy giết lấy gân; hứa chia ba phần mười. Có nhánh giữ mắt trận (chiến đấu), đòi chia đôi (kiểm `dao_tam`), dò trận bằng `than_thuc`, hoặc đi vòng. *(Manh mối: người thợ săn thuê mắt trận — E có thể phát triển thành NPC phường săn.)*
  - **Giao nhân bị xích** (`ev.hd_ho_giao_nhan_bi_xich`, cảnh giới 4–5, `dia_hinh: ho_nuoc`) — kẻ buôn neo thuyền, dưới khoang xích một giao nhân, roi quất thì nàng khóc ra hạt ngọc lam; mua / chặt xích thả / dùng uy áp. *(Manh mối: giao nhân bị bắt làm hàng — E có thể phát triển thành chuỗi cứu giao nhân.)*
- **5 mẩu lore (kèm lớp sự thật):**
  1. *"Giao long. Lạnh, giữ luật cổ, canh mộ Trung Châu dưới đáy Vĩnh Triều Hải."* — đặc tính tộc (`toc_yeu.giao.mo_ta`). Lớp `chinh_thong` (bề nổi: Giao canh mộ rồng — đã là truyền thuyết công khai).
  2. *"Kẻ nào vào lãnh địa mà không xin phép thì không được về."* — Huyền Băng Giao (`enemy.huyen_bang_giao.mo_ta`). Lớp `da_su` (lời truyền miệng về luật Giao; chuyển `chan_tuong` nếu E muốn lộ "luật cổ" là phong ấn mộ rồng).
  3. *"Nó không đuổi theo ai, chỉ không cho ai đi qua."* — Hàn Giao Hộ Vệ (`enemy.han_giao_ho_ve.mo_ta`). Lớp `da_su` (tính cách canh giữ nghiêm của Giao).
  4. *"Trong mạch nó còn một dòng long huyết, trên đầu đã nhú hai mầm sừng. Nó giữ luật cổ của Giao tộc… giao nào phạm luật đều bị nó nuốt."* — Long Huyết Giao Vương (`enemy.long_huyet_giao_vuong.mo_ta`). Lớp `chan_tuong` (Giao Vương gần hóa rồng, tự coi mình là người thi hành luật — manh mối "Giao muốn hóa long").
  5. *"Giao già đã mọc đủ sừng mà chưa chịu hóa rồng, nằm dưới vực sâu canh một cửa đá khắc chữ cổ. Mỗi trăm năm nó trồi lên một lần xem trời."* — Trầm Uyên Lão Giao (`enemy.tram_uyen_lao_giao.mo_ta`). Lớp `chan_tuong` (cửa đá khắc chữ cổ canh dưới vực — gợi mộ rồng / phong ấn, nối mạch Triều Khư).
- **Đề xuất đặt bản đồ (Hàn Giao Lĩnh):**
  - **Bậc cảnh giới:** **Luyện Hư (realm 6)** (chốt #3424; quái VKTT trải `canh_gioi` 0–5, trùm boss ở 5 — D điều chỉnh dải sinh cho vừa bậc bản đồ, tránh trùng dải với Triều Khư (cùng Luyện Hư)).
  - **Nối từ bản đồ có sẵn:** từ **Triều Khư** (bản đồ cha, mạch chính chương 7) qua cổng `trieu_khu_tay` ô (4, 98) ↔ `han_giao_linh_nam`; bản đồ **128 × 112 ô** (chốt #3424 / #3426). (Toạ độ nguồn `(838, 848)` nam-xa chỉ là tham khảo lore; game đặt cổng sát rìa, KHÔNG theo toạ độ nguồn.)
  - **3–4 địa điểm trong bản đồ:** (a) **Hàn Giao Lĩnh** — trung tâm lãnh địa (`yeu:36`); (b) **hồ nước đóng băng + hải đảo** (`ho_nuoc` / `hai_dao`) — vùng Tiểu Hàn Giao / Hàn Giao Ấu / Huyền Băng Giao cảnh giới 0–2 + biến cố Phường săn giao / Giao nhân bị xích; (c) **sơn mạch ngầm** (`son_mach`) — vùng Thanh Lân Giao / Trầm Uyên Lão Giao cảnh giới 3–5; (d) **yêu vực dưới đáy vực** (`yeu_vuc`) — Trấn Uyên Giao (4, canh cửa vực) và trùm Long Huyết Giao Vương (5).
- **Bảng khoá nguồn:**

| Mục | Khoá nguồn | id |
| --- | --- | --- |
| Lãnh địa tộc | `site/data/dia-danh.json` | `yeu:36` |
| Định nghĩa tộc (địa hình, hệ, mô tả, rơi) | `/content/world/toc_yeu.yaml` | `toc.giao` |
| Quái thường bậc 0 | `/content/enemies/yeu_thu/tay_tho.yaml` | `enemy.tieu_han_giao` |
| Quái thường bậc 1 | `/content/enemies/yeu_thu/tay_tho.yaml` | `enemy.han_giao_au` |
| Quái thường bậc 2 | `/content/enemies/yeu_thu/tay_tho.yaml` | `enemy.huyen_bang_giao` |
| Tinh anh bậc 3 | `/content/enemies/yeu_thu/tay_tho.yaml` | `enemy.han_giao_ho_ve` |
| Quái thường bậc 3 | `/content/enemies/yeu_thu/canh_gioi_cao.yaml` | `enemy.thanh_lan_giao` |
| Quái thường bậc 4 | `/content/enemies/yeu_thu/canh_gioi_cao.yaml` | `enemy.phuc_hai_giao` |
| Tinh anh bậc 4 | `/content/enemies/yeu_thu/canh_gioi_cao.yaml` | `enemy.tran_uyen_giao` |
| Quái thường bậc 5 | `/content/enemies/yeu_thu/canh_gioi_cao.yaml` | `enemy.tram_uyen_lao_giao` |
| Trùm boss bậc 5 | `/content/enemies/yeu_thu/canh_gioi_cao.yaml` | `enemy.long_huyet_giao_vuong` |
| Chiêu Hàn Giao Thổ Tức | `/content/enemies/yeu_thu/chieu.yaml` | `chieu.giao_han_tuc` |
| Chiêu Hàn Triều Phúc Hải | `/content/enemies/yeu_thu/chieu.yaml` | `chieu.giao_han_trieu` |
| Chiêu Giao Long Ngâm | `/content/enemies/yeu_thu/chieu.yaml` | `chieu.giao_long_ngam` |
| Chiêu Long Tức Phúc Hải (trùm) | `/content/enemies/yeu_thu/chieu.yaml` | `chieu.long_tuc_phuc_hai` |
| Biến cố Phường săn giao | `/content/encounters/hoang_da/ho_nuoc.yaml` | `ev.hd_ho_giao_thuc_day` |
| Biến cố Giao nhân bị xích | `/content/encounters/hoang_da/ho_nuoc.yaml` | `ev.hd_ho_giao_nhan_bi_xich` |
| Lãnh địa phụ cận (Thanh Lôi Quật) | `site/data/dia-danh.json` | `yeu:36:sao:15514` |

---

## 2. Đề xuất trại dân cư + 4 NPC (cho Dev E)

> **Đây là ĐỀ XUẤT của G, KHÔNG có trong nguồn VKTT** (không có mục NPC Giao riêng trong `su_mon.yaml` / `thien_kieu.yaml`). Tên đặt theo lối từ điển (`docs/TU_DIEN_TIEN_GIOI.md` — họ + tên ba tiếng, hoặc "Lão X" / "X bà" cho người lớn tuổi); **E / D điều chỉnh cho vừa ý và THÊM VÀO TỪ ĐIỂN trước khi đưa vào game** (luật nội dung: KHÔNG dùng tên ngoài từ điển). Ý tưởng nhân vật lấy từ hai biến cố Giao (`ev.hd_ho_giao_thuc_day`, `ev.hd_ho_giao_nhan_bi_xich`) + vai trò trại dân cư ven hồ lạnh.

- **Tên trại dân cư (đề xuất `townName`):** **Băng Ổ Trạm** — trạm an toàn giữa lãnh địa Hàn Giao Lĩnh; "Băng Ổ" = ổ băng (nơi Giao long ẩn mình dưới hồ đóng băng), đúng lối đặt trạm Đợt 4 (Mị Ảnh Trạm, Hương Hỏa Trạm, Thệ Ấn Trạm…). *(Đề xuất; A chốt `townName` khi đăng ký bản đồ.)*
- **Bốn NPC (đề xuất, vai + tên + nguồn cảm hứng):**

| # | Vai trong trại | Tên đề xuất | Cảm hứng nguồn | Manh mối cho chuỗi việc / kỳ ngộ (Dev E) |
| --- | --- | --- | --- | --- |
| 1 | **Trưởng trại** — người đứng đầu trại dân cư ven hồ, biết luật cổ Giao | **Hàn Lão Cô** ('cô' viết thường như 'Đàm bà') | Vùng hồ lạnh; trại dân cư ven rìa Hàn Giao Lĩnh | Cho chuỗi việc phụ / kỳ ngộ: nhắc luật "vào lãnh địa không xin phép thì không về", chỉ đường an toàn |
| 2 | **Thợ săn phường giao** — thợ săn cắm cờ đen quanh hồ | **Đỗ Tam** (theo lối 'Đỗ Thập Tam Nương' — con nhà thợ săn) | Biến cố Phường săn giao (`ev.hd_ho_giao_thuc_day`) | Từ biến cố: thợ săn thuê mắt trận, hứa chia ba phần mười — E phát triển thành chuỗi săn / báo tin |
| 3 | **Giao nhân bị xích** — nàng bị kẻ buôn bắt làm hàng, khóc ra hạt ngọc lam | **Liên Châu** ('Châu' = ngọc lam nàng khóc ra) | Biến cố Giao nhân bị xích (`ev.hd_ho_giao_nhan_bi_xich`) | Chuỗi cứu giao nhân: mua / chặt xích thả / dùng uy áp (kiểm `dao_tam`) |
| 4 | **Lái buôn neo thuyền** — buôn yêu tài Giao ở ven hồ | **Mạc Hải** (theo lối 'Mạc Thanh' — lái buôn) | Biến cố Giao nhân bị xích (kẻ buôn neo thuyền, dưới khoang xích giao nhân) | Cửa hàng yêu tài Giao / manh mối giao nhân bị bắt |

- **Ghi chú cho E:** (a) bốn NPC trên là **đề xuất**, E tự đặt lại theo Từ điển nếu muốn; (b) hai NPC ở giữa (thợ săn, giao nhân) nối trực tiếp hai biến cố đã có trong nguồn — E có thể để chúng xuất hiện ở trại dân cư HOẶC phát triển từ biến cố ngoài trời như Đợt 4; (c) tên NPC được chọn phải thêm vào `docs/TU_DIEN_TIEN_GIOI.md` (theo pattern cá nhân: `| Tên | Thien Anh, thien anh | Vai (nhân vật gốc / nguồn, chương…) |`) trước khi vào game; (d) NPC Giao (nếu E muốn có Giao sống lẫn người trong trại) đặt theo danh xưng Giao tộc, KHÔNG dùng tên nhân tộc.

---

## Ghi chú chung (cho D / E / A)

- **Trùng quái với Triều Khư (Đợt 4):** Hàn Giao Ấu, Huyền Băng Giao, Hàn Giao Hộ Vệ, Trầm Uyên Lão Giao, Long Huyết Giao Vương đã dùng ở Triều Khư (`COT_TRUYEN.md` mục 6.3). Khi cả hai bản đồ cùng chạy, D nên: (a) ghi chú để KHÔNG trùng thưởng trùng vật phẩm; (b) ưu tiên sinh ở Hàn Giao Lĩnh các quái KHÔNG có ở Triều Khư (Tiểu Hàn Giao, Thanh Lân Giao, Phúc Hải Giao, Trấn Uyên Giao) để bản đồ có nét riêng.
- **`tho: "tay"`** là giá trị thô, KHÔNG ánh xạ ngũ hành rõ — để A / D xác nhận trước khi gắn hệ.
- **Chưa có NPC `npc.*` Giao riêng** trong nguồn VKTT (không có mục Giao trong `su_mon.yaml` / `thien_kieu.yaml`); NPC Giao do E đặt tên theo Từ điển, hoặc phát triển từ hai biến cố (thợ săn phường săn, kẻ buôn bắt giao nhân).
- **Boss chương Giao Hoàng** (Đợt 4 Triều Khư, `thu_bao/chung.yaml`) KHÔNG nằm trong toc_yeu.giao — là trùm chương, KHÔNG lặp lại ở Hàn Giao Lĩnh.
