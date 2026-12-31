# Sổ lore Tuyết Bằng tộc — Tàn Bằng Uyên (cho D / E / A)

> **Issue:** #3550 [G] Mục 121 A.3: sổ lore + chữ nguồn Tàn Bằng Uyên (docs-only, chuẩn bị bản đồ nhánh). Refs `docs/COT_TRUYEN.md` và #3423 (bản đồ nhánh Đợt 5). **Mục đích:** sổ tra cứu nội dung gốc Vạn Kiếp Tu Tiên (Asset nguồn 3) cho **bản đồ lãnh địa Tuyết Bằng tộc — Tàn Bằng Uyên** của Đợt 5, giúp Dev D đề xuất quái / trùm và Dev E viết NPC / chuỗi việc phụ, Dev A đăng ký bản đồ (nhánh phụ ngoài mạch chính). **Đây là tài liệu tham khảo, KHÔNG đổi game** — KHÔNG đụng `shared/` / `server/` / `client/`, KHÔNG đổi số / logic.

> **Đọc trước:** `docs/COT_TRUYEN.md` và `docs/TU_DIEN_TIEN_GIOI.md`. Sổ lore Hạt tộc là `docs/SO_LORE_ME_HAT_HOANG.md` (#3542, cùng dạng); sổ lore Giao tộc là `docs/SO_LORE_HAN_GIAO_LINH.md`.

> **Trạng thái:** Đợt 5, docs-only. **Issue chính thức: #3550** — gán nhãn `dev-g`. **Nguồn RẤT DƯ** (xem bảng tổng mục 4): 8 / 9 loài chưa dùng, mọi biến cố + vật phẩm chưa dùng — đủ dựng một bản đồ đầy quái + trùm mà KHÔNG trùng nơi khác.

> **Điểm khác Mê Hạt Hoang (#3536):** Mê Hạt Hoang **thiếu quái** (chỉ còn Hạt Trùng); **Tàn Bằng Uyên thì NGUỒN DƯ** — Tuyết Bằng tộc có 9 loài tên thật (8 chưa dùng), 2 trùm tên thật, biến cố + vật phẩm dồi dào. Đây là một trong những bản đồ nhánh **dễ dựng nhất** về mặt nội dung. **Điểm cần A / D chốt:** trùm `Tàn Bằng Lão Tổ` đã được đặt ở **Thiên Môn Hạ** (game.ts / bosses.ts / map.ts) dù mô tả nguồn ghi "nó đậu trên đáy Tàn Bằng Uyên" — xem mục 1 bảng phân biệt.

## Bảng tên bản đồ yêu tộc (đầu vào A5 — `map:scan make`)

> **Cho Dev A** (đăng ký bản đồ Tàn Bằng Uyên + mở cổng, theo pattern Đợt 4 / Hàn Giao Lĩnh / Mê Hạt Hoang). Tên tiếng Việt, **KHÔNG chữ Hán**. **Toàn bộ dòng này là ĐỀ XUẤT của G, A chốt sau.**

| Map id (đề xuất) | Tên bản đồ | townName (trạm an toàn — đề xuất) | wildName (vùng hoang) | Cổng vào (ở bản đồ cha — đề xuất) | Cổng về (ở Tàn Bằng Uyên — đề xuất) | Địa hình |
| --- | --- | --- | --- | --- | --- | --- |
| `tan_bang_uyen` *(đề xuất)* | Tàn Bằng Uyên | *(đề xuất — A chốt; gợi ý "Băng Uyên Trạm" tránh trùng "Bằng Uyên" hoang_da)* | Tàn Bằng Uyên | Cổng phụ ở bản đồ cha *(A chốt id + toạ độ — xem ghi chú dưới)* | *(đề xuất theo lối Vọng ↔ Hồi)* | Vực núi tuyết cao, tổ chim bằng trên vách băng; gió tuyết che trời, bão tuyết ba ngày mỗi khi Phù Diêu Bằng vỗ cánh. |

- **Bản đồ cha + cổng (đề xuất — A chốt):** Tàn Bằng Uyên là **lãnh địa yêu tộc (`loai: lanh_dia_yeu`, `the_luc: yeu`, `toc: bang`, `cap_nen: 4.9`)** — núi tuyết ven bắc, giáp **Bắc Minh** (quốc gia `minh`, kẻ thù của Bằng tộc — biến cố `ev.minh_bang_do_tham` / `ev.tt_tru_yeu_tuyet_bang`). Là **bản đồ nhánh phụ Đợt 5**, nên cổng vào nên nối từ một bản đồ có sẵn ven phía bắc / giáp Bắc Minh — **id cổng + toạ độ A chốt**, bắt buộc khớp `PORTALS` bản đồ cha (pattern Đợt 4: cổng ở bản đồ cha mang tên **Vọng `<yêu tộc>` Quan**, cổng về mang tên **Hồi `<...>` Quan**).
- **Kích thước + cảnh giới (đề xuất):** theo pattern Đợt 4 (bản đồ nhánh yêu tộc ~128 × 112 ô). Cảnh giới đề xuất **Trúc Cơ – Nguyên Anh** *(A chốt — nguồn: 9 loài trải bậc 0–5, `cap_nen` lãnh địa = 4,9; dải sinh do D đặt theo bậc loài chưa dùng)*.
- **Trạng thái:** bản đồ + cổng là đề xuất; việc còn lại là Dev A đăng ký bản đồ, Dev D đề xuất quái / trùm (theo bảng phân biệt), Dev E viết NPC / chuỗi việc phụ theo sổ này.

## Quy tắc nguồn

- Nguồn CHỈ lấy từ bản sao trên máy `~/TT/van-kiep-tu-tien-clone`, **chỉ phần bản Việt**: `site/assets/content-ClG6Ha-i.json` các khoá `/content/enemies/yeu_thu/dong_tho.yaml` + `/content/enemies/yeu_thu/canh_gioi_cao.yaml` (quái + trùm Bằng, lọc `toc: "bang"`), `/content/enemies/yeu_thu/chieu.yaml` (tên chiêu), `/content/items/**` (tên vật phẩm rơi), `/content/encounters/**` (biến cố liên quan Bằng); `site/data/dia-danh.json` (lãnh địa Bằng). **KHÔNG** dùng `content-zh-*.json`, **KHÔNG** chữ Hán / `ten_han`, **KHÔNG** tải thêm từ Internet.
- Mỗi mẩu ghi **khoá nguồn** tra lại được (đường dẫn nội dung + id). Trích nguyên văn lời thoại / mô tả nguồn được nhưng vẫn ghi khoá.
- Tên riêng Tuyết Bằng tộc / quái của VKTT **được dùng** theo Asset nguồn 3 (mục 75); khi đưa vào game, D / E chỉnh số cho cân bằng và gắn vào khung có sẵn của Tiên Giới (quái dùng hình có sẵn / đổi màu theo pattern Đợt 4).
- **Ba lớp sự thật** (gắn nhãn để E đặt đúng bước "lộ chân tướng"): `chinh_thong` (chính sử — bề nổi thế giới), `da_su` (dã sử — truyền miệng, lời nhân vật), `chan_tuong` (chân tướng — sự thật ngầm).

## Danh mục

| # | Tộc | Lãnh địa nguồn | `dia-danh.json` id | `tho` / hệ | Trạng thái PR |
| --- | --- | --- | --- | --- | --- |
| Bằng (Tuyết Bằng — chim bằng tuyết) | Tàn Bằng Uyên | `yeu:6` (`lanh_dia_yeu`, `toc: bang`) | `yeu:6` | hệ `bang` (Băng) + `phong` (Phong) | ✓ PR Đợt 5 (sổ này) |

---

## 1. Tuyết Bằng tộc (chim bằng tuyết — Tàn Bằng Uyên)

- **Lãnh địa + địa hình:** **Tàn Bằng Uyên** (`dia-danh.json` `yeu:6`, `loai: lanh_dia_yeu`, `the_luc: yeu`, `toc: bang`, `cap_nen: 4.9`; ten_han — KHÔNG dùng, chỉ lấy chữ Việt). Là **vực núi tuyết** — tổ chim bằng trên vách băng, gió tuyết che trời. Các đặc điểm phụ cùng họ: **Bằng Quật** (`yeu:6:sao:863`, `loai: sao_huyet`, `toc: bang`, cap_nen 4,5 — động/thị trong lãnh địa), **Mê Bằng Hà** (`azgaar:river:689`, sông, `toc: bang`, cap 5 — sông trong vùng Bằng). **Bằng Uyên** (`hoang:505`, `loai: rung`, `the_luc: minh`, cap_nen 2,6) và **Cửu Bằng Phong** (`hoang:788`, `loai: dinh`, `the_luc: luong`, cap_nen 2,3) là địa danh `hoang_da` riêng (mức thấp hơn) — KHÔNG phải lãnh địa yêu, để A chốt có gộp vào bản đồ nhánh hay để riêng.
- **Hệ (element):** mọi loài Bằng mang hệ `["bang","phong"]` hoặc `["phong","bang"]` — **là hệ hợp lệ trong game**: `bang` = **Băng** (phase `thuy`), `phong` = **Phong** (phase `moc`) (`shared/src/skills.ts:80-81`). KHÔNG cần A / D xác nhận ánh xạ (khác `tho: "dong"` của Hạt — Băng / Phong đã có trong Từ điển hệ).
- **Tính cách + quan hệ (cốt truyện):** Tuyết Bằng tộc — **chim bằng tuyết canh Tàn Bằng Uyên, trung thành đến mức "canh chờ một người không về"**; từng là **tướng quân của liên quân trong trận Đoạn Thiên**, một cánh gãy từ trận đó chưa liền (`tan_bang_lao_to.mo_ta`). Mối quan hệ then chốt: **(1) Yêu Hoàng** — tộc **chờ Yêu Hoàng gọi về / giữ ngôi thay Yêu Hoàng chưa về** (`phu_dieu_bang`, `han_uyen_bang_vuong`); **(2) Bắc Minh** — quốc gia kẻ thù, Tuyết Bằng **cướp dê của Bắc Minh**, Bắc Minh **tuần tra săn Bằng** (`ev.tt_tru_yeu_tuyet_bang`, `ev.minh_bang_do_tham`); **(3) trận Đoạn Thiên** — trận đại chiến của liên quân, để lại "tàn ảnh kiếm" và vết thương cánh của Lão Tổ (`ev.hd_bang_bang_phong_co_tu`, `tan_bang_lao_to`).
- **Vị trí trong địa lý Tiên Giới:** núi tuyết ven bắc, giáp **Bắc Minh**. Là **bản đồ nhánh phụ Đợt 5** (đề xuất), nối từ bản đồ cha ven phía bắc. Nét chính từ nguồn: tộc chim bằng trung thành canh vực tuyết, chờ Yêu Hoàng + người không về, giao chiến với Bắc Minh.

- **Bảng quái của tộc** (từ `/content/enemies/yeu_thu/dong_tho.yaml` + `/content/enemies/yeu_thu/canh_gioi_cao.yaml`, lọc `toc: "bang"` — **cột "Trạng thái game" là cốt của sổ này**):

| id nguồn | Tên | `canh_gioi` | `muc` | Hệ | Chiêu (nguồn) | Mô tả (nguyên văn nguồn) | Trạng thái game |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `enemy.bang_so` | Bằng Sồ | 0 | thường | phong | Yêu Nha Phệ | Chim bằng non chưa đủ lông cánh mà đã to bằng con ngỗng. Rơi khỏi tổ, nó mổ mọi thứ biết cử động. | **CHƯA DÙNG** (grep `bang_so` = 0 trong `shared/`) |
| `enemy.bang_tuyet_hao` | Tuyết Bằng Ấu | 1 | thường | bang, phong | Yêu Nha Phệ, Phong Nhận, Hàn Vũ Tiễn | Chim bằng non, sải cánh rộng bằng cái chiếu. Mắt nhìn người như nhìn con mồi đã chọn từ trước. | **CHƯA DÙNG** |
| `enemy.bang_phong_tuong` | Phong Tuyết Bằng | 2 | thường | bang, phong | Yêu Nha Phệ, Phong Nhận, Tuyết Vũ Già Thiên, Hàn Vũ Tiễn | Cánh khép lại là gió dừng, cánh mở ra là tuyết đổ. Nhớ Đoạn Thiên, nhớ cả người Bắc Minh. | **CHƯA DÙNG** |
| `enemy.han_vu_bang` | Hàn Vũ Bằng | 3 | thường | bang, phong | Yêu Nha Phệ, Phong Nhận, Tuyết Vũ Già Thiên, Hàn Vũ Tiễn | Mỗi cái lông rụng xuống là một mũi băng cắm ngập đất. Nó lượn ba vòng trên đầu ngươi rồi mới lao xuống. | **CHƯA DÙNG** |
| `enemy.bang_dai_bang` | Tàn Bằng Vệ | 3 | **tinh anh** | bang, phong | Yêu Nha Phệ, Phong Nhận, Tuyết Vũ Già Thiên, Hàn Vũ Tiễn | Lông trắng đã ngả sắc tro, canh Tàn Bằng Uyên chờ một người không về. Ai đến gần, nó hỏi bằng móng. | **CHƯA DÙNG** |
| `enemy.lang_van_bang` | Lăng Vân Bằng | 4 | thường | phong, bang | Yêu Nha Phệ, Phong Nhận, Tuyết Vũ Già Thiên, Hàn Vũ Tiễn | Bay trên tầng mây, chỉ thấy bóng nó lướt qua núi như mây đen. Bóng qua chỗ nào, chim chóc chỗ ấy im bặt. | **CHƯA DÙNG** |
| `enemy.phu_dieu_bang` | Phù Diêu Bằng | 4 | **tinh anh** | phong, bang | Yêu Nha Phệ, Phong Nhận, Tuyết Vũ Già Thiên, Phù Diêu Cửu Vạn, Hàn Vũ Tiễn | Sải cánh che kín một thung lũng, vỗ một cái là bão tuyết ba ngày. Tướng của Tuyết Bằng, chờ Yêu Hoàng gọi về. | **CHƯA DÙNG** |
| `enemy.han_uyen_bang_vuong` | Hàn Uyên Bằng Vương | 5 | **boss** | phong, bang | Phù Diêu Cửu Vạn, Côn Bằng Triển Sí, Tuyết Vũ Già Thiên, Hàn Vũ Tiễn | Giữ ngôi thay Yêu Hoàng chưa về, nên mỏm đá cao nhất Tàn Bằng Uyên nó vẫn để trống. Nó bay nhanh tới mức ngươi thấy bóng trước rồi mới nghe gió. | **CHƯA DÙNG** — trùm nguồn chính cho bản đồ |
| `enemy.tan_bang_lao_to` | Tàn Bằng Lão Tổ | 5 | **boss** | phong, bang | Phù Diêu Cửu Vạn, Tuyết Vũ Già Thiên, Phong Nhận, Yêu Huyết Tái Sinh, Hàn Vũ Tiễn | Đời cuối còn sống từng thấy Yêu Hoàng, một cánh gãy từ trận Đoạn Thiên chưa liền. Nó đậu trên đáy Tàn Bằng Uyên, nhìn trời phía Bắc Minh. | **ĐÃ DÙNG** (boss **Thiên Môn Hạ** — game.ts / bosses.ts / map.ts `tan_bang_lao_to:1`) |

- **Rơi cấp tộc** (vật phẩm nguồn — tỉ lệ / điều kiện ghi trong `roi` từng loài): Linh thạch (18 / 60 / 200 / 190 / 500 / 650 / 3500 theo bậc), Tu vi, **Bằng Vũ** (`item.bang_vu`, rơi số 2–5 ở loài bậc cao), Xuyên Bích Giác (`item.xuyen_bich_giac`, tỉ lệ 0,12–0,25), Huyền Quan Tủy (`item.huyen_quan_tuy`), và các vật phẩm tộc: Côn Bằng Sí (`item.con_bang_si`), Bằng Vương Hàn Tủy (`item.bang_vuong_han_tuy`), Phù Diêu Thần Vũ (`item.phu_dieu_than_vu`), Cửu Thiên Huyền Băng Hỏa (`item.cuu_thien_huyen_bang_hoa`), Thiên Bằng Cung đồ phổ (`item.dp_thien_bang_cung`)… **Tất cả CHƯA dùng trong `shared/`** (grep `item.bang_vu` / `item.con_bang_si` / `item.cuu_thien_huyen_bang_hoa` = 0).

### Bảng phân biệt trạng thái — YÊU CẦU BẮT BUỘC của #3550

> **Mục đích:** liệt kê loài nguồn CHƯA dùng trong game (kiểm bằng `grep` id trong `shared/src/`), vì bản đồ mới PHẢI dùng loài chưa dùng. Kiểm tra: `grep` từng id trong `shared/src/` (game.ts / bosses.ts / map.ts / monster-realm.ts / items.ts / quests.ts).

**Quái / trùm Bằng (9 loài nguồn):**

| Loài nguồn | Trạng thái trong `shared/` | Dùng cho Tàn Bằng Uyên? |
| --- | --- | --- |
| Bằng Sồ (`bang_so`) | **CHƯA nhập game** (grep = 0) | **CÓ** |
| Tuyết Bằng Ấu (`bang_tuyet_hao`) | **CHƯA nhập game** (grep = 0) | **CÓ** |
| Phong Tuyết Bằng (`bang_phong_tuong`) | **CHƯA nhập game** (grep = 0) | **CÓ** |
| Hàn Vũ Bằng (`han_vu_bang`) | **CHƯA nhập game** (grep = 0) | **CÓ** |
| Tàn Bằng Vệ (`bang_dai_bang`, tinh anh) | **CHƯA nhập game** (grep = 0) | **CÓ** |
| Lăng Vân Bằng (`lang_van_bang`) | **CHƯA nhập game** (grep = 0) | **CÓ** |
| Phù Diêu Bằng (`phu_dieu_bang`, tinh anh) | **CHƯA nhập game** (grep = 0) | **CÓ** |
| Hàn Uyên Bằng Vương (`han_uyen_bang_vuong`, boss) | **CHƯA nhập game** (grep = 0) | **CÓ — trùm chính cho bản đồ** |
| Tàn Bằng Lão Tổ (`tan_bang_lao_to`, boss) | **ĐÃ nhập** (boss Thiên Môn Hạ) | **KHÔNG lặp** — xem ghi chú dưới |

> **Nhận định nguồn (trung thực, KHÔNG bịa):** trong **chín loài Bằng của VKTT, có TÁM loài chưa dùng** — chỉ **Tàn Bằng Lão Tổ** (`tan_bang_lao_to`) đã nhập, và nó đã được đặt làm boss ở **Thiên Môn Hạ** (`game.ts`, `bosses.ts`, `map.ts` `tan_bang_lao_to:1`). **Mâu thuẫn nguồn ↔ game:** mô tả `tan_bang_lao_to.mo_ta` ghi *"Nó đậu trên đáy Tàn Bằng Uyên"* — tức theo nguyên tác thì Tàn Bằng Uyên mới là nhà của Lão Tổ, nhưng game lại đặt nó ở Thiên Môn Hạ. **Hệ quả cho A / D (chốt hướng đi):** (a) coi chỗ đặt ở Thiên Môn Hạ là "dị bản / phân thân" và để **Hàn Uyên Bằng Vương** (`han_uyen_bang_vuong`, chưa dùng) làm trùm chính của Tàn Bằng Uyên — an toàn, KHÔNG trùng; HOẶC (b) giữ Lão Tổ ở Thiên Môn Hạ, Tàn Bằng Uyên dùng Hàn Uyên Bằng Vương + mượn khung cho trùm phụ. **KHÔNG nên sinh lại `tan_bang_lao_to` ở Tàn Bằng Uyên nếu đã có ở Thiên Môn Hạ** (trùng thưởng / trùng hình).

**Chiêu của tộc (nguồn — phần lớn ĐÃ có trong game):** các loài Bằng dùng chiêu `chieu.can_xe` (Yêu Nha Phệ), `chieu.bang_phong_nhan` (Phong Nhận), `chieu.han_vu_tien` (Hàn Vũ Tiễn), `chieu.bang_tuyet_vu` (Tuyết Vũ Già Thiên), `chieu.phu_dieu` (Phù Diêu Cửu Vạn), `chieu.con_bang_trien_si` (Côn Bằng Triển Sí). **KHÔNG phải "tất cả chưa có":** `phu_dieu` / `bang_tuyet_vu` / `bang_phong_nhan` / `han_vu_tien` đã được khai báo làm **đòn của boss Tàn Bằng Lão Tổ** trong `shared/src/bosses.ts:1710-1791` (game đặt tên hiển thị là "Phủ Điểu" / "Băng Tuyết Vũ" / "Băng Phong Nhận" / "Hàn Vũ Tiễn" — khác tên nguồn `ten`); `can_xe` (Yêu Nha Phệ) đã được ánh xạ thành đòn **gồng lao** chung cho nhiều quái (`game.ts`, ví dụ rắn / gấu / hổ…). **CHỈ `con_bang_trien_si` (Côn Bằng Triển Sí) chưa có biểu hiện trong game** (grep `con_bang_trien_si` = 0 trong `shared/`). **Hệ quả cho D:** nhập quái Bằng thì 4 đòn + gồng lao có thể tái dùng trực tiếp; chỉ Côn Bằng Triển Sí cần ánh xạ về chiêu có sẵn HOẶC đề xuất chiêu mới theo luật chiêu thức (`skillViolations`, `skills-dps.test.ts`, cần icon + tiếng chiêu — xem AGENTS.md mục chiêu thức). **Lưu ý cho trùm Hàn Uyên Bằng Vương:** đừng sao chép nguyên bộ đòn của Tàn Bằng Lão Tổ (nó đã có `phu_dieu` / `bang_tuyet_vu` / `bang_phong_nhan` / `han_vu_tien`) — nên thêm Côn Bằng Triển Sí hoặc đòn riêng để phân biệt hai trùm.

### Biến cố liên quan Tuyết Bằng (nguồn GIÀU — tất cả CHƯA dùng)

> Kiểm tra: `grep` từng id biến cố trong `shared/src/`. **Mọi biến cố Bằng dưới đây đều CHƯA dùng** (grep = 0).

| id nguồn | Tên | File nguồn | Trạng thái game | Dùng cho Tàn Bằng Uyên? |
| --- | --- | --- | --- | --- |
| `ev.dc_canh_bang_che_troi` | Cánh lớn che trời | `encounters/bien_co/duong.yaml` | CHƯA dùng | **CÓ** — encounter Bằng tộc (tags `toc_yeu:["bang"]`, canh 3–5) |
| `ev.tt_tru_yeu_tuyet_bang` | Tuyết Bằng cướp dê | `encounters/treo_thuong/tru_yeu.yaml` | CHƯA dùng | **CÓ** — bounty săn Bằng ( giáp Bắc Minh) |
| `ev.hd_bang_bang_phong_co_tu` | Băng Phong Cổ Tu | `encounters/hoang_da/hoang_nguyen.yaml` | CHƯA dùng | **CÓ** — tàn ảnh kiếm trận Đoạn Thiên |
| `ev.hd_dao_bang_trung_lao` | Bằng trúng lao | `encounters/hoang_da/hai_dao.yaml` | CHƯA dùng | **CÓ** — Tuyết Bằng bị Bắc Minh bắn |
| `ev.di_hoa_cuu_thien` | Tổ bằng đỉnh tuyết | `encounters/nghe/chung.yaml` | CHƯA dùng | **CÓ** — tổ Bằng, Lăng Vân Bằng canh, lấy Cửu Thiên Huyền Băng Hỏa |
| `ev.minh_bang_do_tham` | Bằng do thám | `encounters/phong_tho/bac_minh.yaml` | CHƯA dùng | **CÓ** — Bắc Minh săn Bằng dò đường |

> **Nhận định biến cố:** 6 biến cố Bằng **đều CHƯA dùng** — nguồn biến cố DƯ dả, đủ dựng chuỗi việc phụ (ví dụ chuỗi "Bắc Minh săn Bằng": `ev.minh_bang_do_tham` + `ev.tt_tru_yeu_tuyet_bang`; chuỗi "tàn ảnh Đoạn Thiên": `ev.hd_bang_bang_phong_co_tu` + `ev.di_hoa_cuu_thien`). **Lưu ý:** `ev.ban_gap_nan` (Bằng hữu gặp nạn) và `ev.bc_dt_bang_huu_moi_quen` (Bằng hữu mới quen) — chữ "Bằng hữu" là **đồng âm "bạn bè"**, KHÔNG phải Tuyết Bằng tộc — KHÔNG dùng cho bản đồ này.

- **5 mẩu lore (kèm lớp sự thật):**
  1. *"Cánh khép lại là gió dừng, cánh mở ra là tuyết đổ. Nhớ Đoạn Thiên, nhớ cả người Bắc Minh."* — Phong Tuyết Bằng (`enemy.bang_phong_tuong.mo_ta`). Lớp `chinh_thong` (bề nổi: sức mạnh kiểm soát thời tiết của Bằng tộc — đã là truyền thuyết công khai về núi tuyết).
  2. *"Lông trắng đã ngả sắc tro, canh Tàn Bằng Uyên chờ một người không về. Ai đến gần, nó hỏi bằng móng."* — Tàn Bằng Vệ (`enemy.bang_dai_bang.mo_ta`). Lớp `da_su` (lời truyền về thói canh giữ trung thành; chuyển `chan_tuong` nếu E muốn lộ "người không về" là ai).
  3. *"Sải cánh che kín một thung lũng, vỗ một cái là bão tuyết ba ngày. Tướng của Tuyết Bằng, chờ Yêu Hoàng gọi về."* — Phù Diêu Bằng (`enemy.phu_dieu_bang.mo_ta`). Lớp `chinh_thong` (tướng quân Bằng tộc — bề nổi quyền lực) / `chan_tuong` (nếu E muốn lộ "Yêu Hoàng chưa về" là manh mối mạch lớn).
  4. *"Đời cuối còn sống từng thấy Yêu Hoàng, một cánh gãy từ trận Đoạn Thiên chưa liền. Nó đậu trên đáy Tàn Bằng Uyên, nhìn trời phía Bắc Minh."* — Tàn Bằng Lão Tổ (`enemy.tan_bang_lao_to.mo_ta`). Lớp `chan_tuong` (tộc tổ một cánh gãy — manh mối "trận Đoạn Thiên + Yêu Hoàng", gợi mạch cốt truyện).
  5. *"Giữ ngôi thay Yêu Hoàng chưa về, nên mỏm đá cao nhất Tàn Bằng Uyên nó vẫn để trống."* — Hàn Uyên Bằng Vương (`enemy.han_uyen_bang_vuong.mo_ta`). Lớp `chan_tuong` (trùm chính bản đồ — "giữ ngôi thay" gợi mạch "Yêu Hoàng vắng mặt / quyền thừa kế").

## 2. Đề xuất NPC + chuỗi việc (cho Dev E)

> **Đây là ĐỀ XUẤT của G, KHÔNG có NPC tên thật riêng cho Bằng tộc trong nguồn** (đã kiểm `bang_ten.yaml` — chỉ là bảng họ/tên sinh ngẫu nhiên `npc.*`, KHÔNG có NPC Bằng cố định, giống Hạt / Giao tộc). Tên đặt theo lối từ điển (`docs/TU_DIEN_TIEN_GIOI.md` — họ + tên ba tiếng); **E / D điều chỉnh cho vừa ý và THÊM VÀO TỪ ĐIỂN trước khi đưa vào game** (luật nội dung: KHÔNG dùng tên ngoài từ điển). Ý tưởng nhân vật lấy từ biến cố Bằng **CHƯA dùng** + vai trò trại dân cư ven núi tuyết giáp Bắc Minh.

- **Tên trại dân cư (đề xuất `townName`):** **Băng Uyên Trạm** *(đề xuất — tránh trùng "Bằng Uyên" hoang_da `hoang:505`; A chốt)* — trạm an toàn chân núi Tuyết Bằng, cửa giao thương / cảnh giới với Bắc Minh.
- **Ba NPC (đề xuất, vai + tên + nguồn cảm hứng):**

| # | Vai trong trại | Tên đề xuất | Cảm hứng nguồn | Manh mối cho chuỗi việc / kỳ ngộ (Dev E) |
| --- | --- | --- | --- | --- |
| 1 | **Lính gác Bắc Minh cải lương** — từng săn Bằng, nay canh trạm, biết lối lên vực | **Lãnh Hàn** *(đề xuất — E đặt lại)* | Biến cố Bằng do thám (`ev.minh_bang_do_tham`) + Bằng trúng lao (`ev.hd_dao_bang_trung_lao`) | Chuỗi Bắc Minh–Bằng: lính gác Bắc Minh tiết lộ quân lệnh săn Bằng — E phát triển thành chuỗi chọn phe (giúp trạm hay giúp tộc Bằng) |
| 2 | **Người giữ lửa băng / đan sư** — luyện Bằng Vũ, giữ di vật tổ Bằng | **Tuyết Nhi** *(đề xuất — E đặt lại)* | Biến cố Tổ bằng đỉnh tuyết (`ev.di_hoa_cuu_thien`) — lửa băng Cửu Thiên Huyền Băng Hỏa | Chuỗi lửa băng: vào tổ Bằng lấy lửa, luyện vào lò — E phát triển thành chuỗi đan dược / bảo vật Băng |
| 3 | **Kẻ truy tìm tàn ảnh kiếm** — tìm kiếm ý trận Đoạn Thiên trong băng | **Đoạn Vân** *(đề xuất — E đặt lại)* | Biến cố Băng Phong Cổ Tu (`ev.hd_bang_bang_phong_co_tu`) — tàn ảnh kiếm thủ liên quân | Chuỗi Đoạn Thiên: phá băng đoạt truyền thừa / dựng bia băng — E phát triển thành chuỗi khám di tích + lộ chân tướng trận cũ |

- **Ghi chú cho E:** (a) ba NPC trên là **đề xuất**, E tự đặt lại theo Từ điển nếu muốn; (b) các NPC nối trực tiếp biến cố Bằng đã có trong nguồn — E có thể để chúng xuất hiện ở trại dân cư HOẶC phát triển từ biến cố ngoài trời; (c) tên NPC được chọn phải thêm vào `docs/TU_DIEN_TIEN_GIOI.md` trước khi vào game; (d) KHÔNG có NPC Bằng sống lẫn người trong nguồn — nếu E muốn có Bằng sống lẫn người, đặt theo danh xưng tộc Bằng, KHÔNG dùng tên nhân tộc.

## Bảng khoá nguồn

| Mục | Khoá nguồn | id |
| --- | --- | --- |
| Lãnh địa yêu tộc (Tàn Bằng Uyên) | `site/data/dia-danh.json` | `yeu:6` |
| Sub-feature Bằng Quật (sao_huyet) | `site/data/dia-danh.json` | `yeu:6:sao:863` |
| Sông Mê Bằng Hà | `site/data/dia-danh.json` | `azgaar:river:689` |
| Địa danh hoang_da Bằng Uyên | `site/data/dia-danh.json` | `hoang:505` |
| Địa danh hoang_da Cửu Bằng Phong | `site/data/dia-danh.json` | `hoang:788` |
| Quái bậc 0 (Bằng Sồ) | `/content/enemies/yeu_thu/dong_tho.yaml` | `enemy.bang_so` |
| Quái bậc 1 (Tuyết Bằng Ấu) | `/content/enemies/yeu_thu/dong_tho.yaml` | `enemy.bang_tuyet_hao` |
| Quái bậc 2 (Phong Tuyết Bằng) | `/content/enemies/yeu_thu/dong_tho.yaml` | `enemy.bang_phong_tuong` |
| Quái bậc 3 (Hàn Vũ Bằng) | `/content/enemies/yeu_thu/canh_gioi_cao.yaml` | `enemy.han_vu_bang` |
| Tinh anh bậc 3 (Tàn Bằng Vệ) | `/content/enemies/yeu_thu/dong_tho.yaml` | `enemy.bang_dai_bang` |
| Quái bậc 4 (Lăng Vân Bằng) | `/content/enemies/yeu_thu/canh_gioi_cao.yaml` | `enemy.lang_van_bang` |
| Tinh anh bậc 4 (Phù Diêu Bằng) | `/content/enemies/yeu_thu/canh_gioi_cao.yaml` | `enemy.phu_dieu_bang` |
| Trùm boss bậc 5 (Hàn Uyên Bằng Vương — chưa dùng) | `/content/enemies/yeu_thu/canh_gioi_cao.yaml` | `enemy.han_uyen_bang_vuong` |
| Trùm boss bậc 5 (Tàn Bằng Lão Tổ — ĐÃ dùng ở Thiên Môn Hạ) | `/content/enemies/yeu_thu/canh_gioi_cao.yaml` | `enemy.tan_bang_lao_to` |
| Biến cố Cánh lớn che trời | `/content/encounters/bien_co/duong.yaml` | `ev.dc_canh_bang_che_troi` |
| Biến cố Tuyết Bằng cướp dê | `/content/encounters/treo_thuong/tru_yeu.yaml` | `ev.tt_tru_yeu_tuyet_bang` |
| Biến cố Băng Phong Cổ Tu | `/content/encounters/hoang_da/hoang_nguyen.yaml` | `ev.hd_bang_bang_phong_co_tu` |
| Biến cố Bằng trúng lao | `/content/encounters/hoang_da/hai_dao.yaml` | `ev.hd_dao_bang_trung_lao` |
| Biến cố Tổ bằng đỉnh tuyết | `/content/encounters/nghe/chung.yaml` | `ev.di_hoa_cuu_thien` |
| Biến cố Bằng do thám (Bắc Minh) | `/content/encounters/phong_tho/bac_minh.yaml` | `ev.minh_bang_do_tham` |

---

## 3. Bảng tổng — nguồn còn đủ cho một bản đồ không? (YÊU CẦU của #3550)

> **Mục đích:** trả lời câu hỏi của issue — "nguồn còn đủ cho một bản đồ (5 quái thường + tối đa 5-6 trùm) không?". Số này quyết định thứ tự bản đồ 2 / 3. Kiểm tra: `grep` từng id trong `shared/src/`.

| Hạng mục | Có trong nguồn VKTT | Đã dùng (game) | Còn lại dùng được | Đánh giá |
| --- | --- | --- | --- | --- |
| Quái thường Bằng (không tinh anh / boss) | 5 (`bang_so`/`bang_tuyet_hao`/`bang_phong_tuong`/`han_vu_bang`/`lang_van_bang`) | 0 | **5** | **ĐỦ vừa khít** (yêu cầu 5) — KHÔNG trùng nơi khác |
| Tinh anh Bằng (làm trùm phụ / elite) | 2 (`bang_dai_bang`/`phu_dieu_bang`) | 0 | **2** | Bù thêm cho số trùm |
| Trùm boss Bằng tên thật | 2 (`han_uyen_bang_vuong`/`tan_bang_lao_to`) | 1 (`tan_bang_lao_to` ở Thiên Môn Hạ) | **1** (`han_uyen_bang_vuong`) | **THIẾU trùm** — chỉ 1 trùm tên thật còn trống; cần mượn khung / D đề xuất thêm (xem ghi chú) |
| Biến cố Bằng | 6 | 0 | **6** | **DƯ dả** — đủ dựng 2 chuỗi việc phụ |
| Vật phẩm rơi tộc Bằng | nhiều (`bang_vu`/`con_bang_si`/`cuu_thien_huyen_bang_hoa`…) | 0 | **tất cả** | **DƯ dả** |
| Chiêu Bằng | 6 (`bang_phong_nhan`/`han_vu_tien`/`bang_tuyet_vu`/`phu_dieu`/`can_xe`/`con_bang_trien_si`) | 4 đòn trùm + `can_xe` gồng lao | **4/6 đã có** (`phu_dieu`/`bang_tuyet_vu`/`bang_phong_nhan`/`han_vu_tien` = đòn boss Lão Tổ trong `bosses.ts`; `can_xe` = gồng lao chung) | Chỉ `con_bang_trien_si` (Côn Bằng Triển Sí) cần làm mới / ánh xạ; `can_xe` đã có lối gồng lao — KHÔNG phải "0 có sẵn" |

> **Kết luận (trung thực):** **Nguồn Tuyết Bằng tộc DƯ cho một bản đồ đầy quái thường** — 5 quái thường chưa dùng vừa đủ yêu cầu "5 quái thường", cộng 2 tinh anh + vật phẩm + biến cố dồi dào. **Điểm cần làm thêm:** (1) **Trùm HIẺM** — chỉ **1 trùm tên thật còn trống** (`han_uyen_bang_vuong`); muốn đầy 5-6 trùm thì D phải mượn khung hình loài khác HOẶC đề xuất trùm mới (ghi rõ "tự đặt, KHÔNG theo nguồn"), giống bài học Thiên Môn Hạ / Mê Hạt Hoang; (2) **Chiêu Bằng phần lớn ĐÃ có** — 4 đòn (`phu_dieu`/`bang_tuyet_vu`/`bang_phong_nhan`/`han_vu_tien`) đã là đòn của boss Tàn Bằng Lão Tổ trong `shared/src/bosses.ts`, `can_xe` (Yêu Nha Phệ) đã ánh xạ thành đòn gồng lao chung; CHỈ `con_bang_trien_si` (Côn Bằng Triển Sí) chưa có — D/E ánh xạ hoặc làm mới. **So với Mê Hạt Hoang (#3536, thiếu quái nghiêm trọng):** Tàn Bằng Uyên **dễ dựng hơn nhiều** về mặt quái + biến cố + vật phẩm + chiêu — nên **xếp ưu tiên cao** trong thứ tự bản đồ nhánh 2 / 3 (nếu A muốn bản đồ nhánh có quái nguyên gốc đầy).

## Ghi chú chung (cho D / E / A)

- **Trùng quái với Thiên Môn Hạ:** trùm `tan_bang_lao_to` (Tàn Bằng Lão Tổ) ĐÃ đặt ở Thiên Môn Hạ. **KHÔNG sinh lại ở Tàn Bằng Uyên** nếu giữ nguyên — để Hàn Uyên Bằng Vương làm trùm chính. A / D chốt: giữ dị bản ở Thiên Môn Hạ hay dời về Tàn Bằng Uyên (theo mô tả nguồn).
- **Nguồn quái Bằng DƯ cho bản đồ mới:** 8 / 9 loài chưa dùng — đủ quái thường + tinh anh nguyên gốc, KHÔNG cần mượn khung hình cho quái thường (khác Mê Hạt Hoang).
- **Nguồn biến cố + vật phẩm HOÀN CHỈNH:** 6 biến cố + toàn bộ vật phẩm tộc chưa dùng — đủ dựng chuỗi việc phụ + thưởng.
- **Chiêu Bằng phần lớn ĐÃ có trong game:** 6 chiêu (`bang_phong_nhan`/`han_vu_tien`/`bang_tuyet_vu`/`phu_dieu`/`con_bang_trien_si`/`can_xe`) — trong đó `phu_dieu`/`bang_tuyet_vu`/`bang_phong_nhan`/`han_vu_tien` ĐÃ là đòn của boss Tàn Bằng Lão Tổ (`shared/src/bosses.ts:1710-1791`), `can_xe` (Yêu Nha Phệ) ĐÃ ánh xạ thành đòn gồng lao chung; CHỈ `con_bang_trien_si` (Côn Bằng Triển Sí) chưa có — D/E ánh xạ về chiêu có sẵn HOẶC đề xuất chiêu mới (theo luật chiêu thức AGENTS.md: `skillViolations`, `skills-dps.test.ts`, cần icon + tiếng chiêu).
- **Hệ Băng / Phong đã hợp lệ** (`bang`=Băng/thủy, `phong`=Phong/mộc, `skills.ts:80-81`) — KHÔNG cần xác nhận ánh xạ (khác Hạt `tho:"dong"`).
- **Chưa có NPC Bằng tên thật** trong nguồn (đã kiểm `bang_ten.yaml` — chỉ bảng họ/tên sinh ngẫu nhiên); NPC Bằng do E đặt tên theo Từ điển, hoặc phát triển từ biến cố.
- **Bản đồ cha + cổng + cảnh giới** là đề xuất của G; A chốt theo pattern Đợt 4 / Hàn Giao Lĩnh / Mê Hạt Hoang (id cổng khớp `PORTALS` bản đồ cha).
- **Chữ Hán:** ten_han (chữ Hán) của các địa danh KHÔNG đưa vào deliverable — chỉ lấy chữ Việt.
