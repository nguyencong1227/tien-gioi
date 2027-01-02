# Sổ lore Hạt tộc — Mê Hạt Hoang (cho D / E / A)

> **Issue:** #3536 [G] Mục 121: sổ lore + chữ nguồn Mê Hạt Hoang (docs-only, chuẩn bị bản đồ thứ hai). Refs `docs/COT_TRUYEN.md` (mục 11.3 + chương 8 U Hồn Điện) và #3423 (bản đồ thứ hai của Đợt 5). **Mục đích:** sổ tra cứu nội dung gốc Vạn Kiếp Tu Tiên (Asset nguồn 3) cho **bản đồ lãnh địa Hạt tộc — Mê Hạt Hoang** của Đợt 5, giúp Dev D đề xuất quái / trùm và Dev E viết NPC / chuỗi việc phụ, Dev A đăng ký bản đồ (nhánh phụ ngoài mạch chính). **Đây là tài liệu tham khảo, KHÔNG đổi game** — KHÔNG đụng `shared/` / `server/` / `client/`, KHÔNG đổi số / logic.

> **Đọc trước:** `docs/COT_TRUYEN.md` (mục 11.3 + chương 8 U Hồn Điện) và `docs/TU_DIEN_TIEN_GIOI.md`. Sổ lore năm tộc Đợt 4 là `docs/SO_LORE_YEU_TOC.md`; sổ lore Giao tộc là `docs/SO_LORE_HAN_GIAO_LINH.md` (cùng dạng).

> **Trạng thái:** Đợt 5, docs-only. **Issue chính thức: #3536** — gán nhãn `dev-g`. **PR #3542 đã mở**, CI XANH; đang sửa theo review A + C (sửa lỗi sự thật về trạng thái sinh của `u_hon_dien` + đếm đúng biến cố hoang mạc đã dùng ở U Hồn Điện).

> **Phân biệt với U Hồn Điện (chương 8, mạch chính, Đợt 2 #1663):** U Hồn Điện là **thần điện trong sa mạc Hạt tộc** — bản đồ chương 8 của mạch chính, đã dùng **tám quái / trùm Hạt** (bảy quái + boss chương Hạt Hoàng Thủ Lăng) và một số biến cố hoang mạc. **Mê Hạt Hoang (Đợt 5) là LÃNH ĐỊA HOANG MẠC gốc của Hạt tộc** (`toc_yeu.yaml` `lanh_dia: ["Mê Hạt Hoang"]`) — bản đồ nhánh phụ, nên theo yêu cầu của #3536 **phải dùng loài nguồn CHƯA dùng trong game**, KHÔNG trùng bảy quái + trùm đã có ở U Hồn Điện. Hai bản đồ CHUNG miền sa mạc (U Hồn Điện là thần điện nằm TRONG Mê Hạt Hoang) nhưng KHÁC vai: U Hồn Điện = thần điện chương 8 (mạch chính); Mê Hạt Hoang = hoang mạc quê nhà Hạt, bản đồ nhánh. **Hệ quả nguồn:** trong tám loài Hạt của VKTT, chỉ còn **một loài chưa dùng** (Hạt Trùng) — xem bảng phân biệt ở mục 1.

## Bảng tên bản đồ yêu tộc (đầu vào A5 — `map:scan make`)

> **Cho Dev A** (đăng ký bản đồ Mê Hạt Hoang + mở cổng, theo pattern Đợt 4 / Hàn Giao Lĩnh). Tên tiếng Việt, **KHÔNG chữ Hán**. **Toàn bộ dòng này là ĐỀ XUẤT của G, A chốt sau** (issue #3536: "Đề xuất bản đồ cha, cổng, kích thước, cảnh giới: ghi là đề xuất, A chốt sau").

| Map id (đề xuất) | Tên bản đồ | townName (trạm an toàn — đề xuất) | wildName (vùng hoang) | Cổng vào (ở bản đồ cha — đề xuất) | Cổng về (ở Mê Hạt Hoang — đề xuất) | Địa hình |
| --- | --- | --- | --- | --- | --- | --- |
| `me_hat_hoang` *(đề xuất)* | Mê Hạt Hoang | Sa Ổ Trạm *(đề xuất — tránh trùng `Vọng Quan` của U Hồn Điện; A chốt)* | Mê Hạt Hoang | Cổng phụ ở bản đồ cha *(A chốt id + toạ độ — xem ghi chú dưới)* | *(đề xuất theo lối Vọng ↔ Hồi)* | Sa mạc cát trắng xen phế tích thành Trung Châu trên cạn, ốc đảo ảo ảnh và giếng cổ; bọ cạp độc canh mộ, kẻ vào sa mạc không có nước đều là kẻ trộm mộ. |

- **Bản đồ cha + cổng (đề xuất — A chốt):** Mê Hạt Hoang là hoang mạc ven **bờ nam Vĩnh Triều Hải, sát Viêm Quốc** (`COT_TRUYEN.md` chương 8: "sa mạc Hạt tộc quanh U Hồn Điện … bờ nam Vĩnh Triều Hải, sát Viêm Quốc"). Là **bản đồ nhánh phụ Đợt 5** (thứ hai sau Hàn Giao Lĩnh), nên cổng vào nên nối từ một bản đồ có sẵn ven phía nam / tây-nam trung nguyên — **id cổng + toạ độ A chốt**, bắt buộc khớp `PORTALS` bản đồ cha (pattern Đợt 4: cổng ở bản đồ cha mang tên **Vọng `<yêu tộc>` Quan**, cổng về mang tên **Hồi `<...>` Quan**). **Ghi chú cho A:** trạm `Vọng Quan` đã là trạm an toàn của U Hồn Điện (chương 8, `u_hon_dien`); nếu Mê Hạt Hoang dùng chung khu sa mạc thì nên đặt trạm mới tránh trùng tên (A chốt).
- **Kích thước + cảnh giới (đề xuất):** theo pattern Đợt 4 (bản đồ nhánh yêu tộc ~128 × 112 ô). Cảnh giới đề xuất **Trúc Cơ – Kim Đan** *(A chốt — xem ghi chú nguồn dưới: loài chưa dùng chỉ có Hạt Trùng canh 0, nên dải sinh phải do D đặt lại, KHÔNG theo bậc nguồn)*.
- **Trạng thái:** bản đồ + cổng là đề xuất; việc còn lại là Dev A đăng ký bản đồ, Dev D đề xuất quái / trùm (theo bảng phân biệt), Dev E viết NPC / chuỗi việc phụ theo sổ này.

## Quy tắc nguồn

- Nguồn CHỈ lấy từ bản sao trên máy `~/TT/van-kiep-tu-tien-clone`, **chỉ phần bản Việt**: `site/assets/content-ClG6Ha-i.json` các khoá `/content/world/toc_yeu.yaml` (16 tộc — mục `toc.hat`), `/content/enemies/yeu_thu/*.yaml` (quái Hạt + trùm, lọc `toc: "hat"`), `/content/enemies/yeu_thu/chieu.yaml` (tên chiêu), `/content/items/**` (tên vật phẩm rơi), `/content/encounters/hoang_da/hoang_mac.yaml` (biến cố hoang mạc Mê Hạt Hoang — lọc theo `dia_hinh: hoang_mac`), `/content/npc/su_mon.yaml` + `/content/npc/thien_kieu.yaml` (NPC có liên quan); `site/data/dia-danh.json` (nếu có lãnh địa Hạt). **KHÔNG** dùng `content-zh-*.json`, **KHÔNG** chữ Hán / `ten_han`, **KHÔNG** tải thêm từ Internet.
- Mỗi mẩu ghi **khoá nguồn** tra lại được (đường dẫn nội dung + id). Trích nguyên văn lời thoại / mô tả nguồn được nhưng vẫn ghi khoá.
- Tên riêng Hạt tộc / quái của VKTT **được dùng** theo Asset nguồn 3 (mục 75); khi đưa vào game, D / E chỉnh số cho cân bằng và gắn vào khung có sẵn của Tiên Giới (quái dùng hình có sẵn / đổi màu theo pattern Đợt 4). **Trùng phần lớn quái với U Hồn Điện (chương 8):** D cần dùng **loài chưa dùng** (bảng phân biệt) để KHÔNG trùng sinh / trùng thưởng.
- **Ba lớp sự thật** (gắn nhãn để E đặt đúng bước "lộ chân tướng"): `chinh_thong` (chính sử — bề nổi thế giới), `da_su` (dã sử — truyền miệng, lời nhân vật), `chan_tuong` (chân tướng — sự thật ngầm).

## Danh mục

| # | Tộc | Lãnh địa nguồn | `dia-danh.json` id | `tho` | Trạng thái PR |
| --- | --- | --- | --- | --- | --- |
| 7 | Hạt tộc (Bọ cạp) | Mê Hạt Hoang | *(KHÔNG có mục `lanh_dia_yeu` riêng — lãnh địa nhập trong `toc_yeu.yaml` `toc.hat`)* | `dong` | ✓ PR Đợt 5 (sổ này) |

---

## 1. Hạt tộc (Bọ cạp — Mê Hạt Hoang)

- **Lãnh địa + địa hình:** **Mê Hạt Hoang** (`toc_yeu.yaml` `toc.hat` `lanh_dia: ["Mê Hạt Hoang"]`; KHÔNG có mục `dia-danh.json` `lanh_dia_yeu` riêng cho Hạt — khác Giao `yeu:36`). `tho` nguồn = `"dong"` (giá trị thô; KHÔNG rõ ánh xạ ngũ hành — để A / D xác nhận ý nghĩa trước khi dùng, giống `tho: "tay"` của Giao). Địa hình nguồn (`dia_hinh`): **hoang mạc (`hoang_mac`), phế tích (`di_tich`), yêu vực (`yeu_vuc`)**.
- **Tính cách + quan hệ:** Bọ cạp — **đóng cửa, độc, canh phế tích Trung Châu trên cạn; ai vào sa mạc đều là kẻ trộm mộ** (`mo_ta`). Trọng luật "đóng cửa": Hạt tộc không chủ động truy tìm kẻ lạ, nhưng coi mọi người vào sa mạc là kẻ trộm mộ (vì sa mạc canh phế tích Trung Châu — manh mối nối mạch "Trung Châu chìm / phế tích").
- **Vị trí trong địa lý Tiên Giới:** sa mạc ven **bờ nam Vĩnh Triều Hải, sát Viêm Quốc** (`COT_TRUYEN.md` chương 8). Là **bản đồ nhánh phụ Đợt 5** (đề xuất), nối từ bản đồ cha ven phía nam / tây-nam. Nét chính từ nguồn: bọ cạp độc, đóng cửa, canh phế tích thành Trung Châu trên cạn; trùm Tử Sa Hạt Vương nằm dưới cổng U Hồn Điện, boss chương Hạt Hoàng Thủ Lăng là "mẹ của cả Hạt tộc".
- **Phân biệt với U Hồn Điện (chương 8):** xem phần đầu sổ. Mê Hạt Hoang là hoang mạc quê nhà Hạt (bản đồ nhánh); U Hồn Điện là thần điện trong sa mạc (mạch chính). **Chung miền sa mạc nhưng KHÔNG trùng quái:** U Hồn Điện đã dùng bảy quái + trùm Hạt; Mê Hạt Hoang phải dùng loài chưa dùng (bảng phân biệt dưới).

- **Bảng quái của tộc** (từ `/content/enemies/yeu_thu/*.yaml`, lọc `toc: "hat"` — **cột "Trạng thái game" là cốt của sổ này**):

| id nguồn | Tên | `canh_gioi` | `muc` | `he` | Chiêu | Rơi (vật phẩm — tỉ lệ nếu có) | Mô tả (nguyên văn nguồn) | Trạng thái game |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `enemy.hat_trung` | Hạt Trùng | 0 | thường | thổ | Yêu Nha Phệ, Độc Vĩ Châm | Hạt Giáp; Khai Nguyên Đan (0,2, canh 0); Linh thạch 3 | Bọ cạp con to bằng bàn tay, đi thành bầy dưới bóng đá. Đuôi chưa đủ độc giết người, đủ làm sưng cả cánh tay. | **CHƯA DÙNG** (KHÔNG có trong `shared/`) — loài nguồn duy nhất còn lại cho Mê Hạt Hoang |
| `enemy.hat_cat` | Sa Hạt | 1 | thường | thổ, mộc | Yêu Nha Phệ, Độc Vĩ Châm | Hạt Độc Nang; Linh thạch 16 | Bọ cạp màu cát, chôn mình dưới đá, chỉ lộ cái đuôi. Lạc đà dẫm phải nó thì không đi thêm được mười bước. | ĐÃ DÙNG (U Hồn Điện ch.8 — `sa_hat`) |
| `enemy.hat_giap` | Thiết Giáp Hạt | 2 | thường | thổ, mộc | Yêu Nha Phệ, Độc Vĩ Châm, Sa Giáp Hộ Thân | Khai Khiếu Châu (0,12), Hạt Độc Nang; Linh thạch 58 | Giáp như đồng đúc, kìm khép là xương gãy. Canh phế tích Trung Châu không ngủ, không ăn, chỉ chờ. | ĐÃ DÙNG (U Hồn Điện ch.8 — `thiet_giap_hat`) |
| `enemy.hat_vuong_vi` | Mê Hạt Vệ | 3 | **tinh anh** | thổ, mộc | Độc Vĩ Châm, Sa Giáp Hộ Thân, Mãnh Phác | Xuyên Bích Giác (0,25), Hạt Giáp; Linh thạch 200 | Đuôi cong như móc câu, chỗ độc châm rỉ ra thứ nước đen. Nó đứng giữa bia đá gãy, như người gác mộ già. | ĐÃ DÙNG (U Hồn Điện ch.8 — `me_hat_ve`) |
| `enemy.huyet_vi_hat` | Huyết Vĩ Hạt | 3 | thường | thổ, mộc | Yêu Nha Phệ, Độc Vĩ Châm | Xuyên Bích Giác (0,12), Hạt Giáp; Linh thạch 190 | Đốt đuôi đỏ sậm như ngâm máu, rê qua cát để lại vệt khói xanh. Lạc đà ngửi thấy mùi là quỳ xuống không chịu đi. | ĐÃ DÙNG (U Hồn Điện ch.8 — `huyet_vi_hat`) |
| `enemy.cuu_tiet_hat` | Cửu Tiết Hạt | 4 | thường | thổ, mộc | Độc Vĩ Châm, Sa Giáp Hộ Thân, Hoàng Sa Phong Bạo | Huyền Quan Tủy (0,12), Hạt Giáp; Linh thạch 500 | Đuôi chín đốt, mỗi đốt to bằng cái cối đá. Nó vẫy đuôi một lần, cồn cát trước mặt bay đi mất nửa. | ĐÃ DÙNG (U Hồn Điện ch.8 — `cuu_tiet_hat`) |
| `enemy.thien_doc_hat` | Thiên Độc Hạt | 5 | **tinh anh** | thổ, mộc | Độc Vĩ Châm, Sa Giáp Hộ Thân, Hoàng Sa Phong Bạo, Mãnh Phác | Phân Độc Chấn Kinh (quy), Hư Linh Phách (0,25), Hạt Giáp; Linh thạch 2000 | Nằm dưới phế tích một tòa thành Trung Châu, giáp đã hóa đá. Chỗ nó thở ra, cát chuyển màu tím. | ĐÃ DÙNG (U Hồn Điện ch.8 — `thien_doc_hat`) |
| `enemy.tu_sa_hat_vuong` | Tử Sa Hạt Vương | 5 | **boss** | thổ, mộc | Độc Vĩ Châm, Vạn Độc Phệ Tâm, Hoàng Sa Phong Bạo, Sa Giáp Hộ Thân | Hư Linh Phách (0,4), Hạt Giáp, + nguyên liệu Hợp Thể; Linh thạch 3500 | Nằm ngay dưới cổng U Hồn Điện, tám chân bám vào tám cột đá. Cát quanh đó tím sẫm, gió thổi qua thì mùi tanh ngọt lan cả dặm. | ĐÃ DÙNG (U Hồn Điện ch.8 — `tu_sa_hat_vuong`, trùm NHỎ) |

- **Trùm chương (KHÔNG thuộc `toc.hat`):** `Hạt Hoàng Thủ Lăng` (`thu_bao/chung.yaml`, bosses.ts id `hat_hoang_thu_lang`) — "mẹ của cả Hạt tộc", nằm trong điện sâu nhất của U Hồn Điện, thân cuộn quanh một cỗ quan tài đá, vỏ hóa đá đen. **ĐÃ DÙNG** (boss chương 8) — KHÔNG lặp lại ở Mê Hạt Hoang.
- **Rơi cấp tộc** (`toc_yeu.hat.roi`, tỉ lệ rơi sách / hạch từ mọi quái Hạt): Hạt Giáp (0,45), Hạt Độc Nang (0,3), Kim Hạt Vĩ Châm (0,1), Hạt Vương Độc Thích (0,08), Cửu Tiết Hạt Vĩ (0,04), Tử Sa Độc Tủy (0,03).

### Bảng phân biệt với U Hồn Điện (chương 8) — YÊU CẦU BẮT BUỘC của #3536

> **Mục đích:** liệt kê loài nguồn CHƯA dùng trong game (kiểm bằng `shared/`), vì bản đồ mới PHẢI dùng loài khác. Kiểm tra: `grep` từng id trong `shared/src/` (game.ts / bosses.ts / ambush-data.ts / npcs.ts / quests.ts).

**Quái / trùm Hạt (8 loài nguồn + 1 boss chương):**

| Loài nguồn | id game | Trạng thái trong `shared/` | Dùng cho Mê Hạt Hoang? |
| --- | --- | --- | --- |
| Hạt Trùng | *(KHÔNG có)* | **CHƯA nhập game** (grep `hat_trung` = 0 trong `shared/`) | **CÓ — loài nguồn duy nhất còn lại** |
| Sa Hạt | `sa_hat` | ĐÃ nhập (game.ts; dữ liệu U Hồn Điện) | KHÔNG (trùng U Hồn Điện) |
| Thiết Giáp Hạt | `thiet_giap_hat` | ĐÃ nhập (game.ts) | KHÔNG |
| Mê Hạt Vệ | `me_hat_ve` | ĐÃ nhập (game.ts) | KHÔNG |
| Huyết Vĩ Hạt | `huyet_vi_hat` | ĐÃ nhập (game.ts) | KHÔNG |
| Cửu Tiết Hạt | `cuu_tiet_hat` | ĐÃ nhập (game.ts) | KHÔNG |
| Thiên Độc Hạt | `thien_doc_hat` | ĐÃ nhập (game.ts) | KHÔNG |
| Tử Sa Hạt Vương | `tu_sa_hat_vuong` | ĐÃ nhập (game.ts, bosses.ts) | KHÔNG |
| Hạt Hoàng Thủ Lăng (boss chương) | `hat_hoang_thu_lang` | ĐÃ nhập (bosses.ts) | KHÔNG (trùm chương) |

> **Nhận định nguồn (trung thực, KHÔNG bịa):** trong **tám loài Hạt của VKTT, chỉ còn MỘT loài chưa dùng** — **Hạt Trùng** (bọ cạp con, `canh_gioi` 0). Bảy loài còn lại + boss chương đã có dữ liệu trong `shared/` gắn với U Hồn Điện (chương 8). **Lưu ý (đã kiểm lại, KHÔNG trích chú thích cũ game.ts:910):** bảy loài đó KHÔNG phải "CHƯA SINH" — `shared/maps/u_hon_dien.json` khai báo `monsterCap` đầy đủ cho cả tám loài (`sa_hat` 16, `thiet_giap_hat` 12, `me_hat_ve` 10, `huyet_vi_hat` 10, `cuu_tiet_hat` 8, `thien_doc_hat` 6, `tu_sa_hat_vuong` 1, `hat_hoang_thu_lang` 1 — tổng 64 con) và đang sinh bình thường ở U Hồn Điện (khai báo tại #1689). `MONSTER_CAP` trong `game.ts` chỉ là bảng mặc định của Lạc Hà (`0` cho quái bản đồ khác), KHÔNG phải trạng thái thật của `u_hon_dien` (xem `map.ts` `monsterCap`). Xét là "đã dùng" cho mục đích bản đồ mới.
>
> **Hệ quả cho Dev D:** Mê Hạt Hoang **KHÔNG THỂ** dựng đầy quái bằng loài Hạt nguyên gốc (chỉ còn Hạt Trùng). Phương án hợp lệ: (a) dùng **Hạt Trùng** làm quái Hạt duy nhất; (b) lấp đầy bằng **loài hoang mạc KHÔNG thuộc Hạt tộc** (rắn sa mạc, bọ cánh cứng, dã thú hoang mạc — do D đặt tên theo Từ điển, giống pattern Đợt 4 mượn khung hình); (c) nếu muốn quái Hạt bậc cao, D phải **đề xuất loài mới** (KHÔNG có trong nguồn) và ghi rõ là "tự đặt, KHÔNG theo nguồn" (như NPC Viên tộc #2499). **KHÔNG được bịa loài Hạt mới rồi ghi "theo nguồn".**

**Biến cố hoang mạc Mê Hạt Hoang** (`/content/encounters/hoang_da/hoang_mac.yaml`, `dia_hinh: hoang_mac` — 16 biến cố + 1 chuỗi):

| id nguồn | Tên | Trạng thái game | Dùng cho Mê Hạt Hoang? |
| --- | --- | --- | --- |
| `ev.hd_mac_gieng_co` | Giếng cổ giữa cát | ĐÃ dùng (quests.ts `hc_gieng_co`, việc phụ Hợp Thể, giao ở `thu_bia_hat`) | KHÔNG |
| `ev.hd_mac_di_chi_duoi_cat` | Cổ điện dưới cát | CHƯA dùng | **CÓ** |
| `ev.hd_mac_bao_cat` | Bão cát | CHƯA dùng | **CÓ** |
| `ev.hd_mac_lai_buon_can_nuoc` | Lái buôn cạn nước | ĐÃ dùng (quests.ts `hc_lai_buon_can_nuoc`, việc phụ Hợp Thể, giao ở `lai_buon_vong_quan`) | KHÔNG |
| `ev.hd_mac_thanh_ao_anh` | Ảo thành giữa trưa | ĐÃ dùng (npcs.ts) | KHÔNG |
| `chain.hd_mac_dao_mo` | Kẻ trộm mộ (chuỗi) | CHƯA dùng | **CÓ** |
| `ev.hd_mac_nguoi_dao_mo` | Kẻ trộm mộ | ĐÃ dùng (ambush-data.ts) | KHÔNG |
| `ev.hd_mac_ham_mo_thu_hai` | Bản đồ da dê | CHƯA dùng | **CÓ** |
| `ev.hd_mac_oc_dao_di` | Ốc đảo biết đi | ĐÃ dùng (npcs.ts) | KHÔNG |
| `ev.hd_mac_nguoi_mua_bong` | Kẻ mua bóng | CHƯA dùng | **CÓ** |
| `ev.hd_mac_mo_than_giu_nuoc` | Mộ thần giữ nước | ĐÃ dùng (quests.ts `hc_mo_than_giu_nuoc`, việc phụ Hợp Thể, giao ở `tho_mo_ho_tam_chi`) | KHÔNG |
| `ev.hd_mac_phan_do_cho_chet` | Phản đồ chờ chết | ĐÃ dùng (ambush-data.ts) | KHÔNG |
| `ev.hd_mac_chuot_buon_mo` | Sạp hàng của chuột | CHƯA dùng | **CÓ** |
| `ev.hd_mac_sao_roi` | Sao rơi xuống cát | CHƯA dùng | **CÓ** |
| `ev.hd_mac_doan_lac_da_ma` | Đoàn lạc đà ma | CHƯA dùng | **CÓ** |
| `ev.hd_mac_nguoi_dem_cat` | Người đếm cát | ĐÃ dùng (ambush-data.ts) | KHÔNG |

> **Nhận định nguồn:** trong 16 biến cố hoang mạc, **8 biến cố CHƯA dùng** — đây là nguồn GIÀU cho Mê Hạt Hoang (khác với quái, nguồn biến cố đủ). **8 biến cố ĐÃ dùng ở U Hồn Điện (chương 8):** 3 ambush (`hd_mac_nguoi_dao_mo` / `hd_mac_phan_do_cho_chet` / `hd_mac_nguoi_dem_cat`), 2 NPC (`hd_mac_thanh_ao_anh` / `hd_mac_oc_dao_di`), **3 việc phụ (`hd_mac_gieng_co` / `hd_mac_lai_buon_can_nuoc` / `hd_mac_mo_than_giu_nuoc` — đã ghi #1663 trong `docs/NGUON_NOI_DUNG.md`, test `u-hon-dien-chuoi.test.ts` canh)**. D / E có thể dựng chuỗi việc phụ Mê Hạt Hoang từ 8 biến cố chưa dùng (`chain.hd_mac_dao_mo` "Kẻ trộm mộ" + `hd_mac_di_chi_duoi_cat` "Cổ điện dưới cát" + `hd_mac_ham_mo_thu_hai` "Bản đồ da dê" — hợp mạch "canh phế tích Trung Châu, kẻ vào là trộm mộ"; KHÔNG dùng lại `hd_mac_mo_than_giu_nuoc` vì đã là việc phụ ở U Hồn Điện).

### Kho hoang mạc dùng được (loài khác Hạt) + số loài còn thiếu — YÊU CẦU của A (08:45)

> **Mục đích:** A yêu cầu liệt kê **kho hoang_da / hoang_mac dùng được** (quái, kỳ ngộ, phế tích, độc trùng loài khác) và **số loài còn thiếu**, vì Mê Hạt Hoang KHÔNG được trùng bảy quái + trùm Hạt đã có ở U Hồn Điện. Kiểm tra: quét toàn bộ `content-ClG6Ha-i.json` khoá `/content/enemies/yeu_thu/*.yaml` + `/content/encounters/hoang_da/*.yaml` (dia_hinh hoang mạc = `hoang_mac` / `di_tich` / `yeu_vuc`), rồi đối chiếu từng id trong `shared/src/`. **Trung thực: nguồn quái hoang mạc KHÔNG thuộc Hạt tộc gần như KHÔNG có — đây là chỗ thiếu, KHÔNG bịa.**

**1. Quái hoang mạc KHÔNG thuộc Hạt tộc — gần như KHÔNG có tên thật trong nguồn.**

Quét biến cố hoang mạc (`hoang_mac` / `di_tich` / `yeu_vuc`) chỉ ra **ba loại tham chiếu quái**, KHÔNG có kho quái hoang mạc riêng:

| Tham chiếu trong biến cố hoang mạc | Là gì | Trạng thái trong `shared/` | Dùng được cho Mê Hạt Hoang? |
| --- | --- | --- | --- |
| `enemy.hat_trung` (Hạt Trùng) | Loài Hạt canh 0 — **loài Hạt nguồn DUY NHẤT chưa nhập game** (không có trong `MONSTER_CAP`, không có trong `game.ts`) | **CHƯA nhập game chút nào** (grep `hat_trung` = 0) | **CÓ — loài Hạt còn lại duy nhất** (xem mục 1 bảng phân biệt) |
| `enemy.thon_kim_thu_ton` (Thôn Kim Thử Tôn — rắn kim-thổ canh 4) | Chỉ là **danh xưng trong văn bản biến cố hoang mạc** (`di_thu.yaml`), KHÔNG có định nghĩa quái trong `yeu_thu/*.yaml` | KHÔNG có trong `shared/` (grep = 0) | KHÔNG — KHÔNG phải quái sinh được, chỉ lời kể |
| `enemy.tam_bao_dieu` (Tầm Bảo Điêu — điểu canh 2) | Chỉ là **danh xưng trong văn bản biến cố hoang mạc**, KHÔNG có định nghĩa quái | KHÔNG có trong `shared/` (grep = 0) | KHÔNG — KHÔNG phải quái sinh được, chỉ lời kể |
| `enemy.yeu_vuong` (Lang Vương — boss canh 4) | **Mẫu chung** VKTT (tham chiếu theo tag trong `dai_yeu.yaml` / `yeu_vuc.yaml`), KHÔNG phải quái hoang mạc cố định | ĐÃ nhập (`game.ts:1074`), `MONSTER_CAP.yeu_vuong = 0` (chỉ trùm bí cảnh) | KHÔNG nên — trùng mẫu trùm bí cảnh Linh Hư, không mang sắc thái Hạt |
| `enemy.co_chien_khoi_loi` / `co_chien_khoi_binh` (Khôi lỗi) | **Mẫu chung** (tham chiếu trong `khoi_loi.yaml` — động phủ bỏ hoang), KHÔNG phải quái hoang mạc cố định | ĐÃ nhập (`game.ts:1208`), `MONSTER_CAP = 0` (chỉ Kiếm Trạch) | KHÔNG nên — trùng mẫu Khôi lỗi Kiếm Trạch |

> **Kết luận quái:** trong tám loài Hạt của VKTT, **chỉ còn Hạt Trùng** (`hat_trung`) chưa nhập — là loài Hạt nguồn duy nhất còn lại. **KHÔNG có kho quái hoang mạc KHÔNG thuộc Hạt tộc có tên thật** trong nguồn: `thon_kim_thu_ton` / `tam_bao_dieu` chỉ là danh xưng trong lời kể biến cố, KHÔNG có định nghĩa quái; `yeu_vuong` / `co_chien_khoi_loi` là mẫu chung đã dùng ở nơi khác (bí cảnh / Kiếm Trạch). **Hệ quả:** Mê Hạt Hoang KHÔNG thể lấp đầy bằng quái hoang mạc nguyên gốc — phải mượn khung hình loài khác (D đặt, pattern Đợt 4) HOẶC để biến cố hoang mạc làm "xương sống" thay vì quái.

**2. Độc trùng loài khác (KHÔNG thuộc Hạt).**

> Hạt tộc (Bọ cạp) là **tộc độc DUY NHẤT** trong số 16 tộc `yeu_thu` của VKTT — mọi "độc trùng" mang tên trong nguồn đều là Hạt (đã dùng hết ở U Hồn Điện). **KHÔNG có độc trùng KHÔNG thuộc Hạt tộc có tên thật** trong nguồn hoang mạc. Ứng viên duy nhất gần "độc": **Thôn Kim Thử Tôn** (`thon_kim_thu_ton`, rắn kim-thổ canh 4, tham chiếu `di_thu.yaml`) — nhưng chỉ là danh xưng trong lời kể, KHÔNG có định nghĩa quái, nên KHÔNG dùng trực tiếp. **Nếu E / D muốn quái độc cho Mê Hạt Hoang:** chỉ có thể (a) mượn khung hình rắn / bọ của tộc khác + gắn độc do D đặt (ghi rõ "tự đặt, KHÔNG theo nguồn"), hoặc (b) để các biến cố hoang mạc CHƯA dùng mang yếu tố độc (ví dụ `hd_mac_bao_cat` bão cát độc, `hd_mac_nguoi_mua_bong` kẻ mua bóng độc) thay vì quái độc tên thật. **KHÔNG bịa tên độc trùng rồi ghi "theo nguồn".**

**3. Kỳ ngộ / phế tích dùng được (nguồn GIÀU — bù cho thiếu quái).**

Nguồn **biến cố hoang mạc KHÔNG thuộc hoang_mac** (các tệp `hoang_da/*.yaml` khác) tham chiếu địa hình phế tích / yêu vực (`di_tich` / `yeu_vuc`) — hợp với Mê Hạt Hoang (`dia_hinh` nguồn: hoang mạc + phế tích + yêu vực). Kiểm tra nhanh: `cam_dia.yaml` (Cấm địa mở cửa, `di_tich`/`son_mach`/`yeu_vuc`, canh 4–5), `di_thu.yaml` (Ốc đảo cạn → chuỗi `di_thu_huy`, `hoang_mac`, canh 3–4), `khoi_loi.yaml` (Động phủ bỏ hoang, `di_tich`, canh 1–3), `dai_yeu.yaml` (Yêu vương chiếm mạch, `yeu_vuc`, canh 4–5), `yeu_vuc.yaml` (Bãi xương sào huyệt, `yeu_vuc`, canh 0–3) — **nghi ngờ CHƯA dùng, nhưng PHẢI kiểm từng biến cố trước khi đặt** (D / E lọc theo nhịp bản đồ, tránh trùng dải với U Hồn Điện). **Lưu ý (đã kiểm `ambush-data.ts`):** trong chính các tệp này, một số biến cố **ĐÃ dùng làm chặn đường** — `ev.khoi_loi_cam_che_co` (khoi_loi.yaml) và `ev.hd_cd_khe_nut_troi` (cam_dia.yaml) ở Kiếm Trạch, `ev.hd_yeu_hung_loi_the` (yeu_vuc.yaml) ở U Hùng Lĩnh (`ambush-data.ts:401,408,526`); chỉ các biến cố còn lại trong tệp là chưa dùng. **Đây là chỗ nguồn dồi dào bù lại việc thiếu quái hoang mạc — nhưng xét theo id biến cố, KHÔNG theo tệp.**

**4. Số loài còn thiếu (trung thực).**

| Hạng mục | Có trong nguồn VKTT | Đã dùng (U Hồn Điện / game) | Còn lại dùng được | Thiếu |
| --- | --- | --- | --- | --- |
| Loài Hạt nguyên gốc (quái + trùm) | 8 loài + boss chương | 7 quái + boss chương (`sa_hat`…`tu_sa_hat_vuong` + `hat_hoang_thu_lang`) | **1** (Hạt Trùng `hat_trung`) | **7 loài Hạt** đã dùng — KHÔNG thể lặp |
| Quái hoang mạc KHÔNG thuộc Hạt (tên thật) | **0** (chỉ danh xưng `thon_kim_thu_ton` / `tam_bao_dieu` trong lời kể) | — | **0** | **Toàn bộ kho quái hoang mạc không-Hạt: KHÔNG CÓ trong nguồn** |
| Độc trùng KHÔNG thuộc Hạt (tên thật) | **0** (Hạt là tộc độc duy nhất) | — | **0** | **KHÔNG CÓ — phải tự đặt hoặc mượn khung hình** |
| Biến cố hoang mạc | 16 (hoang_mac) + nhiều biến cố phế tích / yêu vực | 8 (3 ambush: nguoi_dao_mo / phan_do_cho_chet / nguoi_dem_cat; 2 NPC: thanh_ao_anh / oc_dao_di; 3 việc phụ: gieng_co / lai_buon_can_nuoc / mo_than_giu_nuoc) | **8 hoang_mac + các biến cố phế tích / yêu vực chưa dùng** | **DƯ dả — KHÔNG thiếu** |

> **Tóm lại cho A:** Mê Hạt Hoang **KHÔNG thiếu biến cố** (8 hoang_mac + biến cố phế tích / yêu vực chưa dùng — đủ dựng chuỗi việc phụ). **NHƯNG thiếu nghiêm trọng về quái hoang mạc nguyên gốc:** chỉ còn **Hạt Trùng** (loài Hạt canh 0), và **KHÔNG có quái hoang mạc KHÔNG thuộc Hạt tộc có tên thật** trong nguồn (độc trùng cũng vậy — Hạt là tộc độc duy nhất). **Đề xuất hướng đi cho A chốt:** (a) Mê Hạt Hoang lấy **biến cố hoang mạc + phế tích** làm xương sống (chuỗi "Kẻ trộm mộ" `chain.hd_mac_dao_mo` / "Cổ điện dưới cát" `hd_mac_di_chi_duoi_cat` / "Bản đồ da dê" `hd_mac_ham_mo_thu_hai` — đều CHƯA dùng), quái chỉ có **Hạt Trùng** làm quái Hạt + **mượn khung hình loài khác** (rắn / điểu / dã thú hoang mạc do D đặt tên theo Từ điển, pattern Đợt 4); (b) HOẶC A cho D **đề xuất loài Hạt / hoang mạc mới** (ghi rõ "tự đặt, KHÔNG theo nguồn", như NPC Viên tộc #2499); (c) KHÔNG bịa loài rồi ghi "theo nguồn".

- **5 mẩu lore (kèm lớp sự thật):**
  1. *"Bọ cạp. Đóng cửa, độc. Canh phế tích Trung Châu trên cạn; ai vào sa mạc đều là kẻ trộm mộ."* — đặc tính tộc (`toc_yeu.hat.mo_ta`). Lớp `chinh_thong` (bề nổi: Hạt tộc canh phế tích — đã là truyền thuyết công khai về sa mạc).
  2. *"Canh phế tích Trung Châu không ngủ, không ăn, chỉ chờ."* — Thiết Giáp Hạt (`enemy.hat_giap.mo_ta`). Lớp `da_su` (lời truyền về thói canh giữ của Hạt; chuyển `chan_tuong` nếu E muốn lộ "phế tích Trung Châu" là nơi phong ấn / mộ).
  3. *"Nó đứng giữa bia đá gãy, như người gác mộ già."* — Mê Hạt Vệ (`enemy.hat_vuong_vi.mo_ta`). Lớp `da_su` (tính cách canh mộ nghiêm của Hạt — giống Hàn Giao Hộ Vệ "không đuổi theo ai, chỉ không cho ai đi qua").
  4. *"Nằm ngay dưới cổng U Hồn Điện, tám chân bám vào tám cột đá … mùi tanh ngọt lan cả dặm."* — Tử Sa Hạt Vương (`enemy.tu_sa_hat_vuong.mo_ta`). Lớp `chan_tuong` (trùm nhỏ canh ngay cổng thần điện — manh mối "Hạt tộc bảo vệ điều gì đó trong U Hồn Điện").
  5. *"Nằm dưới phế tích một tòa thành Trung Châu, giáp đã hóa đá. Chỗ nó thở ra, cát chuyển màu tím."* — Thiên Độc Hạt (`enemy.thien_doc_hat.mo_ta`). Lớp `chan_tuong` (phế tích thành Trung Châu trên cạn — gợi mạch "Trung Châu chìm / nâng", nối chương 8 + bia "Hoàng không cướp cửa. Hoàng chặn cửa." `COT_TRUYEN.md`).
- **Đề xuất đặt bản đồ (Mê Hạt Hoang):**
  - **Bậc cảnh giới:** đề xuất **Trúc Cơ – Kim Đan** *(A chốt — xem ghi chú nguồn: loài Hạt chưa dùng chỉ có Hạt Trùng canh 0, nên dải sinh do D đặt lại, KHÔNG theo bậc nguồn)*.
  - **Nối từ bản đồ có sẵn:** bản đồ nhánh Đợt 5 ven **bờ nam Vĩnh Triều Hải / sát Viêm Quốc**; cổng vào A chốt id + toạ độ (khớp `PORTALS` bản đồ cha). (Toạ độ nguồn KHÔNG có mục `dia-danh` riêng — lấy theo mô tả chương 8.)
  - **3–4 địa điểm trong bản đồ** (CHỈ dùng loài chưa dùng + biến cố CHƯA dùng — tránh trùng U Hồn Điện): (a) **Mê Hạt Hoang** — trung tâm hoang mạc, vùng **Hạt Trùng** (loài Hạt chưa dùng duy nhất) + bầy bọ cạp con; (b) **phế tích thành Trung Châu trên cạn** (`di_tich`) — vùng **loài D đặt** (mượn khung hình, pattern Đợt 4) + biến cố CHƯA dùng `hd_mac_di_chi_duoi_cat` (Cổ điện dưới cát) / `chain.hd_mac_dao_mo` (Kẻ trộm mộ) / `hd_mac_ham_mo_thu_hai` (Bản đồ da dê); (c) **ốc đảo + cồn cát** (`hoang_mac`) — vùng **Hạt Trùng** + loài D đặt + biến cố CHƯA dùng `hd_mac_bao_cat` (Bão cát) / `hd_mac_doan_lac_da_ma` (Đoàn lạc đà ma); (d) **yêu vực dưới phế tích** (`yeu_vuc`) — **loài D đặt** (tinh anh, KHÔNG trùng Mê Hạt Vệ đã dùng) + trùm đề xuất (D đặt, KHÔNG trùng Tử Sa Hạt Vương) + biến cố CHƯA dùng `hd_mac_sao_roi` (Sao rơi) / `hd_mac_chuot_buon_mo` (Sạp hàng của chuột) / `hd_mac_nguoi_mua_bong` (Kẻ mua bóng). **KHÔNG** gắn Thiên Độc Hạt / Sa Hạt / Mê Hạt Vệ (đã dùng ở U Hồn Điện) hay biến cố `gieng_co` / `oc_dao_di` / `lai_buon_can_nuoc` / `mo_than_giu_nuoc` (đã là việc phụ chương 8).
- **Bảng khoá nguồn:**

| Mục | Khoá nguồn | id |
| --- | --- | --- |
| Định nghĩa tộc (địa hình, hệ, mô tả, rơi) | `/content/world/toc_yeu.yaml` | `toc.hat` |
| Quái bậc 0 (CHƯA dùng) | `/content/enemies/yeu_thu/dong_tho.yaml` | `enemy.hat_trung` |
| Quái bậc 1 | `/content/enemies/yeu_thu/dong_tho.yaml` | `enemy.hat_cat` |
| Quái bậc 2 | `/content/enemies/yeu_thu/dong_tho.yaml` | `enemy.hat_giap` |
| Tinh anh bậc 3 | `/content/enemies/yeu_thu/dong_tho.yaml` | `enemy.hat_vuong_vi` |
| Quái bậc 3 | `/content/enemies/yeu_thu/canh_gioi_cao.yaml` | `enemy.huyet_vi_hat` |
| Quái bậc 4 | `/content/enemies/yeu_thu/canh_gioi_cao.yaml` | `enemy.cuu_tiet_hat` |
| Tinh anh bậc 5 | `/content/enemies/yeu_thu/canh_gioi_cao.yaml` | `enemy.thien_doc_hat` |
| Trùm boss bậc 5 | `/content/enemies/yeu_thu/canh_gioi_cao.yaml` | `enemy.tu_sa_hat_vuong` |
| Chiêu Độc Vĩ Châm | `/content/enemies/yeu_thu/chieu.yaml` | `chieu.hat_doc_cham` |
| Chiêu Sa Giáp Hộ Thân | `/content/enemies/yeu_thu/chieu.yaml` | `chieu.hat_giap_tho` |
| Chiêu Hoàng Sa Phong Bạo | `/content/enemies/yeu_thu/chieu.yaml` | `chieu.hat_sa_bao` |
| Chiêu Vạn Độc Phệ Tâm (boss) | `/content/enemies/yeu_thu/chieu.yaml` | `chieu.van_doc_phe_tam` |
| Trùm chương (KHÔNG thuộc toc.hat) | `/content/enemies/thu_bao/chung.yaml` | `hat_hoang_thu_lang` |
| Biến cố hoang mạc (16 + chuỗi) | `/content/encounters/hoang_da/hoang_mac.yaml` | `ev.hd_mac_*` |

---

## 2. Đề xuất trại dân cư + NPC (cho Dev E)

> **Đây là ĐỀ XUẤT của G, KHÔNG có trong nguồn VKTT** (KHÔNG có mục NPC Hạt riêng trong `su_mon.yaml` / `thien_kieu.yaml` — đã kiểm, giống Giao tộc). Tên đặt theo lối từ điển (`docs/TU_DIEN_TIEN_GIOI.md` — họ + tên ba tiếng, hoặc "Lão X" / "X bà" cho người lớn tuổi); **E / D điều chỉnh cho vừa ý và THÊM VÀO TỪ ĐIỂN trước khi đưa vào game** (luật nội dung: KHÔNG dùng tên ngoài từ điển). Ý tưởng nhân vật lấy từ các biến cố hoang mạc Mê Hạt Hoang **CHƯA dùng** (`ev.hd_mac_chuot_buon_mo` sạp hàng của chuột, `ev.hd_mac_doan_lac_da_ma` đoàn lạc đà ma, `chain.hd_mac_dao_mo` kẻ trộm mộ) + vai trò trại dân cư ven sa mạc. **KHÔNG** lấy cảm hứng từ `hd_mac_lai_buon_can_nuoc` / `hd_mac_oc_dao_di` / `hd_mac_mo_than_giu_nuoc` (đã gắn NPC / việc phụ ở U Hồn Điện — xem bảng biến cố mục 1).

- **Tên trại dân cư (đề xuất `townName`):** **Sa Ổ Trạm** *(đề xuất — tránh trùng `Vọng Quan` của U Hồn Điện; A chốt)* — trạm an toàn giữa hoang mạc Mê Hạt Hoang; "Sa Ổ" = ổ cát (nơi nghỉ giữa sa mạc).
- **Ba NPC (đề xuất, vai + tên + nguồn cảm hứng):**

| # | Vai trong trại | Tên đề xuất | Cảm hứng nguồn | Manh mối cho chuỗi việc / kỳ ngộ (Dev E) |
| --- | --- | --- | --- | --- |
| 1 | **Lái buôn sa mạc** — người buôn tài giữa hoang mạc, biết lối đi ốc đảo | **Cát Lão** *(đề xuất — tránh nhầm `Sa Lão Thiết` ở U Hồn Điện, npcs.ts:684; E đặt lại)* | Biến cố Sạp hàng của chuột (`ev.hd_mac_chuot_buon_mo` — CHƯA dùng) | Từ biến cố: sạp hàng giữa cát, mua bán đường đi — E phát triển thành chuỗi dẫn đường qua sa mạc |
| 2 | **Người giữ giếng / ốc đảo** — canh nguồn nước ngọt giữa cát | **Ôi Nhi** *(đề xuất — E đặt lại)* | Biến cố Đoàn lạc đà ma (`ev.hd_mac_doan_lac_da_ma` — CHƯA dùng) | Chuỗi giữ nước: đoàn lạc đà lạc giữa cát, ốc đảo dịch chuyển — E phát triển thành chuỗi cứu nguồn nước |
| 3 | **Kẻ đào mộ cải táng** — đào mộ phế tích Trung Châu, bị Hạt tộc truy | **Đào Lăng** *(đề xuất — E đặt lại)* | Chuỗi Kẻ trộm mộ (`chain.hd_mac_dao_mo`) + biến cố Bản đồ da dê | Chuỗi trộm mộ: bia "Hoàng chặn cửa", bản đồ da dê chỉ cổ điện — E phát triển thành chuỗi khám phế tích |

- **Ghi chú cho E:** (a) ba NPC trên là **đề xuất**, E tự đặt lại theo Từ điển nếu muốn; (b) các NPC nối trực tiếp biến cố hoang mạc đã có trong nguồn — E có thể để chúng xuất hiện ở trại dân cư HOẶC phát triển từ biến cố ngoài trời; (c) tên NPC được chọn phải thêm vào `docs/TU_DIEN_TIEN_GIOI.md` trước khi vào game; (d) KHÔNG có NPC Hạt sống lẫn người trong nguồn — nếu E muốn có Hạt sống lẫn người, đặt theo danh xưng Hạt tộc, KHÔNG dùng tên nhân tộc.

### Lời thoại nháp + dữ liệu sẵn đặt (cho khi mở cổng — issue #3871)

> **Trạng thái:** lời thoại nháp của Dev E (vừa với hình Dev N đã vẽ + không khí hoang mạc Mê Hạt Hoang). **Chưa vào game** — bản đồ `me_hat_hoang` vẫn **đóng** (không có cổng nào tới), nên đặt NPC sẽ làm đỏ `travel.test.ts` (tổng NPC trên các bản đồ mở phải === `NPCS.length`). Dữ liệu dưới đây **sẵn sàng drop-in** ngay khi Dev A mở cổng; toạ độ đã kiểm (trong trấn, không đè cản, cách nhau > 64px). Lớp sự thật ghi kèm để E sau này lắp mạch "lộ chân tướng".

- **Cát Lão** (lái buôn sa mạc — râu bạc quấn khăn, gùi tre chuột cát, gậy chuông lạc đà): *"Chào khách. Sa mạc này chết người nếu đi sai lối — nhưng với ta, từng cồn cát là bạn cũ."* / *"Muốn qua Mê Hạt Hoang an toàn? Theo tiếng chuông lạc đà. Chuông vang, nước gần; chuông im, cát chết."* / *"Ta buôn nước, buôn lối, buôn cả chuyện của kẻ chết khát. Khách cần gì, cứ hỏi."* / *"Giếng cổ phía bắc còn nước — nhưng giữ giếng là một cô gái tính kỹ; nói tiếng cười thì nàng mới rót."* — Lớp `chinh_thong` (bề nổi: lái buôn dẫn đường). Manh mối: ám chỉ Cam Nhi + giếng cổ.
- **Cam Nhi** (người giữ giếng / ốc đảo — khăn voan san hô, ôm vò nước, rót xuống cát mầm mọc): *"Dừng lại. Nước ở đây không của riêng ai, cũng không của riêng ta — ta chỉ giữ thay cát."* / *"Đoàn lạc đà ma lại lạc về đêm nay. Đừng theo tiếng chân chúng; chúng dẫn vào chỗ không có nước."* / *"Mỗi giọt ta rót xuống cát, cát nhớ. Có ngày cát mọc mầm — rồi ốc đảo này biết đi, tìm chỗ khác sống."* / *"Khách khát? Uống trước, hỏi sau. Nhưng đừng hỏi nguồn — nguồn là miệng của sa mạc."* — Lớp `da_su` (lời truyền về nguồn nước thần). Manh mối: `ev.hd_mac_doan_lac_da_ma` (đoàn lạc đà ma) + `ev.hd_mac_oc_dao_di` (đã dùng ở U Hồn Điện — KHÔNG lặp).
- **Đào Lăng** (kẻ đào mộ cải táng — nam gầy bịt mặt, bản đồ da dê, xẻng): *"Ta không trộm. Ta cải táng — đưa kẻ chết phế tích Trung Châu về nơi chúng đáng lẽ được chôn yên."* / *"Hạt tộc coi ta là trộm mộ. Có lẽ chúng đúng. Nhưng thà làm trộm mộ còn hơn để người chết nằm nghiêng giữa cát."* / *"Bia đá kia khắc chữ 'Hoàng chặn cửa'. Cửa gì? Ta đào cả đời cũng chưa mở nổi."* / *"Khách muốn vào phế tích? Có bản đồ da dê — nhưng nó chỉ vẽ đường cho kẻ dám trả giá bằng nước của chính mình."* — Lớp `chan_tuong` (lộ "phế tích Trung Châu" là mộ / nơi phong ấn). Manh mối: `chain.hd_mac_dao_mo` (kẻ trộm mộ) + `ev.hd_mac_ham_mo_thu_hai` (bản đồ da dê) + bia "Hoàng chặn cửa" (`COT_TRUYEN.md`).

**Dữ liệu sẵn đặt (drop-in — khi Dev A mở cổng `me_hat_hoang`).** Toạ độ px = tâm ô (tile×32+16), đã kiểm bằng `data-integrity` (trong trấn, `circleBlocked(11)` false, cách nhau > 64px). **`id` là ba khoá đã chốt Bước 1** (`sa_o_lai_buon` / `sa_o_giu_gieng` / `sa_o_dao_mo` — khớp sprite Dev N vẽ `npc-sa_o_*`); **tên hiển thị** đúng ba khoá từ điển `nhan-vat.cat-lao` / `cam-nhi` / `dao-lang` (đã thêm lượt trước — khoá từ điển khác với `id` NPC). **Chưa vào `shared/`** — đặt vào sẽ đỏ `travel.test.ts` cho tới khi mở cổng.

```ts
// Mê Hạt Hoang — Sa Ổ Trạm (#3871): ba NPC trại dân cư, CHỈ lời thoại + móc truyện mạch "phế tích Trung Châu".
// CẦN ĐỔI MỚI KHI DROP-IN (do Dev A mở cổng, hoặc Dev E sau khi cổng mở):
//   1) npcs.ts: thêm ME_HAT_HOANG_ID vào danh sách import từ "./map".
//   2) travel.test.ts: thêm npcsOfMap(ME_HAT_HOANG_ID) vào tổng kiểm (để tổng === NPCS.length).
//   3) Mở cổng me_hat_hoang (PORTALS bản đồ cha + file map-files.ts) — KHÔNG làm bước này thì KHÔNG đặt NPC.
// Thêm vào mảng NPC_GOC (hoặc mảng riêng theo bản đồ), kèm comment nguồn như các trạm Đợt 4/5.
{
  id: "sa_o_lai_buon", // id chốt (#3871 Bước 1) — khớp sprite Dev N vẽ (npc-sa_o_lai_buon, NPC-77)
  mapId: ME_HAT_HOANG_ID,
  name: "Cát Lão",
  title: "Lái buôn Sa Ổ",
  x: 720,
  y: 1968,
  dialog: [
    "Chào khách. Sa mạc này chết người nếu đi sai lối — nhưng với ta, từng cồn cát là bạn cũ.",
    "Muốn qua Mê Hạt Hoang an toàn? Theo tiếng chuông lạc đà. Chuông vang, nước gần; chuông im, cát chết.",
    "Ta buôn nước, buôn lối, buôn cả chuyện của kẻ chết khát. Khách cần gì, cứ hỏi.",
    "Giếng cổ phía bắc còn nước — nhưng giữ giếng là một cô gái tính kỹ; nói tiếng cười thì nàng mới rót.",
  ],
  color: 0x8a7a5a,
},
{
  id: "sa_o_giu_gieng", // id chốt (#3871 Bước 1) — khớp sprite Dev N vẽ (npc-sa_o_giu_gieng, NPC-78)
  mapId: ME_HAT_HOANG_ID,
  name: "Cam Nhi",
  title: "Người giữ giếng",
  x: 912,
  y: 2032,
  dialog: [
    "Dừng lại. Nước ở đây không của riêng ai, cũng không của riêng ta — ta chỉ giữ thay cát.",
    "Đoàn lạc đà ma lại lạc về đêm nay. Đừng theo tiếng chân chúng; chúng dẫn vào chỗ không có nước.",
    "Mỗi giọt ta rót xuống cát, cát nhớ. Có ngày cát mọc mầm — rồi ốc đảo này biết đi, tìm chỗ khác sống.",
    "Khách khát? Uống trước, hỏi sau. Nhưng đừng hỏi nguồn — nguồn là miệng của sa mạc.",
  ],
  color: 0x7a8a9a,
},
{
  id: "sa_o_dao_mo", // id chốt (#3871 Bước 1) — khớp sprite Dev N vẽ (npc-sa_o_dao_mo, NPC-79)
  mapId: ME_HAT_HOANG_ID,
  name: "Đào Lăng",
  title: "Kẻ cải táng",
  x: 1104,
  y: 2128,
  dialog: [
    "Ta không trộm. Ta cải táng — đưa kẻ chết phế tích Trung Châu về nơi chúng đáng lẽ được chôn yên.",
    "Hạt tộc coi ta là trộm mộ. Có lẽ chúng đúng. Nhưng thà làm trộm mộ còn hơn để người chết nằm nghiêng giữa cát.",
    "Bia đá kia khắc chữ 'Hoàng chặn cửa'. Cửa gì? Ta đào cả đời cũng chưa mở nổi.",
    "Khách muốn vào phế tích? Có bản đồ da dê — nhưng nó chỉ vẽ đường cho kẻ dám trả giá bằng nước của chính mình.",
  ],
  color: 0x6a5a4a,
},
```

---

## Ghi chú chung (cho D / E / A)

- **Trùng quái với U Hồn Điện (chương 8):** bảy quái + boss chương Hạt đã dùng ở U Hồn Điện (`COT_TRUYEN.md` chương 8). Khi cả hai bản đồ cùng chạy, D nên: (a) ghi chú để KHÔNG trùng thưởng trùng vật phẩm; (b) ưu tiên sinh ở Mê Hạt Hoang **Hạt Trùng** (loài chưa dùng) + loài hoang mạc KHÔNG thuộc Hạt tộc do D đặt tên theo Từ điển.
- **Nguồn quái Hạt KHÔNG đủ cho bản đồ mới:** chỉ còn Hạt Trùng (canh 0). D cần lấp đầy bằng loài hoang mạc tự đặt (mượn khung hình, pattern Đợt 4) HOẶC đề xuất loài Hạt mới (ghi rõ "tự đặt, KHÔNG theo nguồn"). **KHÔNG bịa loài Hạt rồi ghi "theo nguồn".**
- **Nguồn biến cố HOÀN CHỈNH cho bản đồ mới:** 8 / 16 biến cố hoang mạc chưa dùng (8 đã dùng ở U Hồn Điện: 3 ambush + 2 NPC + 3 việc phụ) — đủ dựng chuỗi việc phụ Mê Hạt Hoang.
- **`tho: "dong"`** là giá trị thô, KHÔNG ánh xạ ngũ hành rõ — để A / D xác nhận trước khi gắn hệ.
- **Chưa có NPC `npc.*` Hạt riêng** trong nguồn VKTT (đã kiểm `su_mon.yaml` / `thien_kieu.yaml`); NPC Hạt do E đặt tên theo Từ điển, hoặc phát triển từ biến cố hoang mạc.
- **Boss chương Hạt Hoàng Thủ Lăng** (U Hồn Điện, `thu_bao/chung.yaml`) KHÔNG nằm trong `toc_yeu.hat` — là trùm chương, KHÔNG lặp lại ở Mê Hạt Hoang.
- **Bản đồ cha + cổng + cảnh giới** là đề xuất của G; A chốt theo pattern Đợt 4 / Hàn Giao Lĩnh (id cổng khớp `PORTALS` bản đồ cha).
