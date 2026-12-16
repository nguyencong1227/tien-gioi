# Sổ lore Vạn Kiếp chọn lọc theo chương (cho E / D)

> **Issue:** #1463 [75-G2]. **Mục đích:** bản tra cứu nội dung gốc Vạn Kiếp Tu Tiên (Asset nguồn 3), giúp Dev E / Dev D lấy nguyên liệu viết nhiệm vụ, địa danh, quái, chặn đường cho sáu bản đồ mới (chương 5–10 của `docs/COT_TRUYEN.md`). **Đây là tài liệu tham khảo, KHÔNG đổi game.**
>
> **Đọc trước:** `docs/COT_TRUYEN.md` (mạch chính + bản đồ mới) và issue khung #1459. Bản kiểm kê tổng thể "VKTT còn bao nhiêu chưa chuyển" là #1422 (`docs/TON_KHO_NOI_DUNG_VKTT.md` khi có) — bản này trỏ tới, không lặp.

## Quy tắc nguồn

- Nguồn CHỈ lấy từ bản sao trên máy `~/TT/van-kiep-tu-tien-clone`, **chỉ phần bản Việt**: tệp `site/assets/content-ClG6Ha-i.json` (nội dung: `world` / `npc` / `encounters` / `enemies` …) và `site/data/*.json` (địa danh, quốc gia, khu vực…). **KHÔNG** dùng `content-zh-*.json`, **KHÔNG** chữ Hán / `ten_han`, **KHÔNG** tải thêm từ Internet.
- Mỗi dòng ghi **khoá nguồn** tra lại được trong bản sao (đường dẫn nội dung + id, hoặc tệp `data` + id). Trích nguyên văn được nhưng vẫn ghi khoá.
- Tên riêng cốt truyện / địa danh / nhân vật / tông phái / quốc gia của VKTT **được dùng** theo Asset nguồn 3 (PR #1460, mở rộng nguồn sang cốt truyện); khi đưa vào game, E / D chỉnh số cho cân bằng và gắn vào khung có sẵn của Tiên Giới.
- **Ba lớp sự thật** (gắn nhãn cho mọi mẩu lore, để E đặt đúng bước "lộ chân tướng"):
  - `chinh_thong` (chính sử): sử liệu chính thống, trẻ con năm nước đều thuộc — bề nổi của thế giới.
  - `da_su` (dã sử): truyền miệng, ghi chép địa phương — màu sắc, gợi nhiệm vụ phụ / lời thoại dân gian.
  - `chan_tuong` (chân tướng): sự thật ngầm dưới lớp chính sử — dành cho bước lộ chân tướng cuối chương hoặc cuối mạch.

## Phương pháp đối chiếu (để người khác đếm / tra lại)

- Số mẩu lore: `node -e 'const c=require(process.env.HOME+"/TT/van-kiep-tu-tien-clone/site/assets/content-ClG6Ha-i.json"); console.log(c["/content/world/lore.yaml"].length)'` → **24**.
- Khoá nguồn của mỗi mẩu = `/content/world/lore.yaml` + `id` (ví dụ `lore.huyet_luong_tran_khac_truoc`), lấy trong cùng tệp JSON trên.
- Các bảng Phần B (địa danh / nhân vật / quái / chặn đường) sẽ ghi khoá theo từng tệp: địa danh = `site/data/dia-danh.json` + `id`; quái = `/content/enemies/...` + id; chặn đường = `/content/encounters/...` + id; NPC = `/content/npc/...` + id.

---

## Phần A — Toàn bộ mẩu lore (`/content/world/lore.yaml`, 24 mẩu)

Nguồn: `~/TT/van-kiep-tu-tien-clone/site/assets/content-ClG6Ha-i.json`, khoá `/content/world/lore.yaml` + `id`. Sắp theo nhóm (`nhom`) để E thấy mạch; cột "Gợi ý chương" chỉ dẫn đặt, không bắt buộc.

| Khoá nguồn (`id`) | Tên | Lớp | Nhóm | Tóm tắt (viết lại) | Gợi ý chương / dùng cho |
| --- | --- | --- | --- | --- | --- |
| `lore.huyet_luong_du_thu_trieu` | Đàn lang con mất tích | dã sử | huyet_luong | Lang tộc nhớ: lứa lang con trong Lang Lĩnh bị bắt đi, máu rưới dọc một con đường về phía quan ải; cuối đường là cổng Liệt Dương Tông, không phải Uy Vân Kinh. | **Chương 5 (Lang Hoang)** — động cơ thú triều, móc nhiệm vụ chính "theo đường máu". |
| `lore.huyet_luong_chinh_su` | Huyết Lương chi biến | chính sử | huyet_luong | Thú triều tràn khỏi Lang Lĩnh, Liệt Dương Tông tử chiến tới người cuối cùng; Huyết Sát Tông dựng huyết trận giữ Uy Vân Kinh, triều đình phong hộ quốc. | **Chương 6 (Uy Vân Kinh)** nền + **Chương 5** bối cảnh thú triều. |
| `lore.huyet_luong_tran_khac_truoc` | Huyết trận khắc trước | chân tướng | huyet_luong | Huyết trận hoàn thành trước thú triều ba tháng; sổ ghi đủ máu tế cho đúng ba nghìn người, không ai mặc áo Huyết Sát, đóng dấu "Phong chủ". | **Chương 6** — bí ẩn "Phong chủ", bước đọc sổ huyết trận. |
| `lore.trung_chau_chim` | Đại địa vỡ đôi | chính sử | trung_chau | Trung Châu xưa là khối liền, chìm xuống thành Vĩnh Triều Hải sau Đoạn Thiên; tông môn đứng trên triều đình từ đó. | Nền thế giới — dẫn vào **Chương 7 (Triều Khư)**. |
| `lore.trung_chau_trieu_khu` | Đêm triều rút | dã sử | trung_chau | Vài chục năm Vĩnh Triều Hải rút một đêm, lộ mái điện và đường đá dưới đáy (Triều Khư); sáng nước về, ai chưa kịp lên bờ thì mất xác. | **Chương 7** — cơ chế bản đồ / sự kiện đêm triều rút. |
| `lore.trung_chau_quy_nho` | Rùa già nhớ đất | dã sử | trung_chau | Quy tộc sống lâu nhớ ngày đất sụp: đất rạn từ giữa ra, đúng chỗ dưới cánh cửa treo trên trời. | **Chương 7** — Quy tộc, nhiệm vụ phụ. |
| `lore.trung_chau_tho` | Phong ấn thở | chân tướng | trung_chau | Nước rút không do trăng mà do phong ấn Thiên Môn "thở"; bia dưới đáy ghi khoảng cách các lần rút ngắn dần, số cuối rơi vào năm ba nghìn. | **Chương 7** — chân tướng cơ chế triều rút. |
| `lore.lao_do_ben_song` | Ông lái bến cuối | dã sử | lao_do | Người chết đuối được vớt kể: bên kia có con sông không sóng, ông lão chèo đò nan đầu trọc, không lấy tiền, chỉ hỏi đời vừa rồi có ai đáng nhớ không. | **Chương 7+** — Bến Vong Xuyên, NPC Lão Đò. |
| `lore.lao_do_thich_khong` | Thiền sư không về | chính sử | lao_do | Thích Không Thiền Sư vào thiền thất nhập định năm Phong Thiên thứ bốn mươi, dặn đóng cửa; ba năm sau bồ đoàn còn ấm, người không còn, chùa ghi "đi chưa về". | **Chương 8–10** — gốc thật của Lão Đò. |
| `lore.lao_do_bai_vi` | Bài vị không hương | dã sử | lao_do | Ngũ Tổ Từ có năm bài vị, bốn bài vị nghi ngút hương, bài vị Thích Không để trống lư vì "người còn đang làm việc". | **Chương 8–10** — manh mối chân tướng. |
| `lore.ngu_to` | Người ở lại bến sông | chân tướng | lao_do | Phong cửa trời cũng khóa đường hồn lên trên; trong năm người chỉ Thích Không hối hận, rời thiền thất xuống bến Vong Xuyên chở từng hồn do chính tay mình khóa lại. | **Chương 10** — chân tướng đầy đủ của Lão Đò. |
| `lore.doan_thien_chinh_su` | Ngũ Tổ chém Yêu Hoàng | chính sử | doan_thien | Yêu Hoàng muốn đoạt Thiên Môn cho yêu tộc; năm tổ sư nhân tộc liên thủ chém y trên Trung Châu, máu làm ô uế cửa trời, cửa tự đóng. | **Chương 9 (Đoạn Thiên/Kiếm Trạch)** bối cảnh + **Chương 10**. |
| `lore.doan_thien_kiem_vu` | Mưa kiếm Đoạn Thiên | dã sử | doan_thien | Kiếm liên quân rơi như mưa sau trận; Kiếm Đài, Kiếm Trạch là chỗ kiếm rơi lên bờ, ngư dân vẫn vớt được kiếm gãy — lạ là thanh nào cũng gãy ở mũi. | **Chương 9** — móc "nhặt kiếm gãy" (khớp mũi kiếm chương 2). |
| `lore.doan_thien_bang_ky` | Lời con bằng già | dã sử | doan_thien | Tuyết Bằng tộc truyền miệng: Yêu Hoàng chết vì nói thật, không vì tội; bằng già đứng chờ ở mỏm đá quay về phương bắc, chờ người nhà quay lại. | **Chương 9** — Tuyết Bằng, nhiệm vụ phụ. |
| `lore.doan_thien_hat_bia` | Bia đá Hạt tộc | dã sử | doan_thien | Trước cửa U Hồn Điện, Hạt tộc dựng bia khắc "Hoàng không cướp cửa. Hoàng chặn cửa.", ba nghìn năm canh điện, gọi kẻ vào sa mạc là kẻ trộm mộ. | **Chương 8 (U Hồn Điện)** — bia chủ đề, Hạt tộc. |
| `lore.doan_thien_phong_an` | Năm người khóa cửa | chân tướng | doan_thien | Thiên Môn không tự đóng: năm tổ sư phong nó vì Linh giới hút cạn linh khí Nhân giới; Yêu Hoàng chắn cửa không cho phong nên bị chém và gánh tội. | **Chương 9 → 10** — chân tướng "chặn cửa". |
| `lore.thien_mon_loi_sam` | Lời sấm ba nghìn năm | chính sử | thien_mon | "Ba nghìn năm phong thiên, cửa trời tự hiện" — câu sấm không ai biết ai nói trước, mọi nước chép vào sử. | **Chương 10** + **Chương 1** (sấm mở đầu xuyên suốt). |
| `lore.thien_mon_bia_dem_nam` | Vô Tự Bia đếm năm | dã sử | thien_mon | Khắp hai Thổ rải những tấm bia không chữ, cỏ không mọc quanh chân; áp tay nghe tiếng đếm năm, chưa tới số cuối. | **Chương 10** — manh mối kỳ hạn. |
| `lore.thien_mon_tam_thien` | Tầm Thiên Hội | dã sử | thien_mon | Hội không sơn môn, chỉ có người; tin cửa trời mở thì linh khí lại chảy, hồn được lên trên — nhưng giấu việc cửa mở sẽ hút linh khí Nhân giới theo. | **Chương 4** (xuất hiện lần đầu) → **Chương 10** (ra mặt). |
| `lore.thien_mon_ky_han` | Kỳ hạn của phong ấn | chân tướng | thien_mon | Năm tổ sư biết phong ấn không giữ mãi, tính được ba nghìn năm rồi cố ý để lời sấm lọt ra; đến kỳ người đời sau phải chọn: phong tiếp, mở ra, hay đứng nhìn kẻ khác chọn. | **Chương 10** — chân tướng, dẫn tới ba lựa chọn. |
| `lore.than_thu_ky_lan` | Lân hiện ba lần | dã sử | than_thu | Kỳ Lân hiện ba lần: năm khai quốc, năm Tiên khoa đầu tiên, và một lần "đời chưa có thánh nhân"; lân không tìm thánh nhân mà tìm người còn có thể thành thánh nhân. | Nền (Kỳ Lân) — gợi cho thế giới / danh hiệu. |
| `lore.than_thu_huyen_vu` | Đất trên lưng rùa | chân tướng | than_thu | Rìa bắc Trung Châu không chìm vì Huyền Vũ nằm xuống đội; Bắc Minh là phần đất đọng trên mai, hòn đảo ngủ ngoài biển bắc là cái đầu rùa. | Nền (Bắc Minh) — chân tướng địa lý. |
| `lore.than_thu_phuong` | Lửa không để tro | dã sử | than_thu | Người Viêm kể Phượng chết năm trăm năm một lần trong lửa của chính mình rồi sống lại từ tro; miếu Viêm không để tắt đèn, giấu việc kẻ cướp trứng ít khi xuống núi lành lặn. | Nền (Viêm) — gợi nhiệm vụ phụ. |
| `lore.than_thu_long` | Mộ dưới Vĩnh Triều | chân tướng | than_thu | Ngày Trung Châu sụp, giao không chạy mà lặn xuống chèn khe nứt dưới cánh cửa trên trời; Giao tộc canh dưới Vĩnh Triều Hải là mộ rồng, giao là con cháu ở lại giữ. | **Chương 7** — mộ rồng, Giao tộc (khớp "Giao canh mộ rồng"). |

**Tổng:** 24 mẩu — chính sử 5, dã sử 12, chân tướng 7. Phân bố nhóm: `huyet_luong` 3 (chương 5–6), `trung_chau` 4 (chương 7 + nền), `lao_do` 4 (xuyên suốt chương 7–10), `doan_thien` 5 (chương 8–9), `thien_mon` 4 (chương 10), `than_thu` 4 (nền thế giới).

---

## Phần B — Theo chương (địa danh / nhân vật / sự kiện / quái / chặn đường)

> **Trạng thái:** Phần A (toàn bộ lore) ✓. **Chương 5 (Lang Hoang) ✓. Chương 6 (Uy Vân Kinh) ✓.** Còn chương 7, 8 (để các lượt sau); chương 9–10 để cuối. Mỗi dòng ghi khoá nguồn tra lại được trong bản sao; khai thác `dia-danh.json`, `/content/enemies/*`, `/content/encounters/*`, `/content/npc/*`. Nhân vật cốt truyện (không có trong nguồn VKTT) ghi rõ, do E/D đặt theo `docs/TU_DIEN_TIEN_GIOI.md`.

### Chương 5 — Lang Hoang (Hóa Thần)

Nguồn COT_TRUYEN: `docs/COT_TRUYEN.md` mục 6.1. Trạm `townName` **Tuyết Đao Quan**, vùng hoang `wildName` **Lang Hoang**.

| Loại | Tên | Khoá nguồn | Tóm tắt (viết lại) | Dùng cho |
| --- | --- | --- | --- | --- |
| địa danh (hoang) | Lang Hoang | `site/data/dia-danh.json` + `yeu:4` | Lãnh địa hoang của Lang tộc (`toc=lang`, `the_luc=yeu`, `cap_nen` 3,8). | `wildName` bản đồ chương 5. |
| địa danh (trạm) | Tuyết Đao Quan | `site/data/dia-danh.json` + `quan_ai:3` | ải quan của Lương Quốc (`the_luc=luong`, `cap_nen` 2) — cổng vào chương. | `townName` trạm an toàn chương 5. |
| địa danh (hang) | Huyết Lang Động | `site/data/dia-danh.json` + `azgaar:marker:50` | hang của Lang tộc (`loai=bi_canh`, `toc=lang`, `cap_nen` 4,7). | bước nhiệm vụ "theo mùi máu lên Huyết Lang Động". |
| địa danh (lãnh địa) | Lang Lĩnh | `site/data/dia-danh.json` + `yeu:28` | lãnh địa lớn của Lang tộc (`cap_nen` 4,3). | bối cảnh nền / mốc truyện. |
| địa danh (sào huyệt) | Lang Sào | `site/data/dia-danh.json` + `yeu:4:sao:351` | sào huyệt Lang tộc (`loai=sao_huyet`, `cap_nen` 5). | điểm cuối / trùm nhỏ. |
| quái | Dã Lang | `/content/enemies/yeu_thu/tay_tho.yaml` + `enemy.da_lang` | sói hoang, `canh_gioi` 0 (mở đầu). | quái thường lớp 1. |
| quái | Xích Diễm Lang | `/content/enemies/yeu_thu/tay_tho.yaml` + `enemy.xich_diem_lang` | sói lửa, `canh_gioi` 1. | quái thường. |
| quái | Hắc Phong Lang | `/content/enemies/yeu_thu/tay_tho.yaml` + `enemy.hac_phong_lang` | lông đen như than, chạy ngược gió không nghe tiếng, `canh_gioi` 2. | quái thường. |
| quái | Huyết Nguyệt Lang | `/content/enemies/yeu_thu/tay_tho.yaml` + `enemy.huyet_nguyet_lang` | trán có vệt trăng đỏ như vết dao, đàn sói theo mùi, `canh_gioi` 3. | quái thường. |
| quái | Nguyệt Ảnh Lang | `/content/enemies/yeu_thu/canh_gioi_cao.yaml` + `enemy.nguyet_anh_lang` | sói bóng trăng, `canh_gioi` 3. | quái thường. |
| quái | Ngân Nguyệt Lang | `/content/enemies/yeu_thu/canh_gioi_cao.yaml` + `enemy.ngan_nguyet_lang` | `canh_gioi` 4. | quái thường. |
| quái | Thương Nguyệt Lang | `/content/enemies/yeu_thu/canh_gioi_cao.yaml` + `enemy.thuong_nguyet_lang` | `canh_gioi` 5. | quái thường. |
| trùm sinh sẵn | Lang Vương | `/content/enemies/yeu_thu/tay_tho.yaml` + `enemy.yeu_vuong` | thủ lĩnh Lang Lĩnh, thân cao bằng gian nhà, lông bạc, `canh_gioi` 4. | trùm sinh sẵn. |
| trùm chương | Thiên Lang Vương | `/content/enemies/yeu_thu/canh_gioi_cao.yaml` + `enemy.thien_lang_vuong` | `canh_gioi` 5 — chúa tể Lang tộc. | trùm chương 5 (theo `bosses.ts`, mục 42). |
| chặn đường | Bắt sơn tặc | `/content/encounters/treo_thuong/bat_cuop.yaml` + `ev.tt_bat_cuop` | cảnh gặp sơn tặc (mã tặc) chặn đường. | cảnh chặn đường khu quan ải. |
| chặn đường | Đạo phỉ chiếm mạch | `/content/encounters/treo_thuong/bat_cuop.yaml` + `ev.tt_bat_cuop_linh_mach` | đạo phỉ chiếm linh mạch. | cảnh phụ. |
| chặn đường | Diệt ma tu | `/content/encounters/treo_thuong/ta_dao.yaml` + `ev.tt_ma_tu` | diệt ma tu (ma tu hút máu). | cảnh chặn đường. |
| chặn đường | Thi tu đào mộ | `/content/encounters/treo_thuong/ta_dao.yaml` + `ev.tt_thi_tu_dao_mo` | thi tu đào mộ. | cảnh phụ. |
| chặn đường | Phí qua ải | `/content/encounters/dia_diem/quan_ai.yaml` + `ev.qa_phi_qua_ai` | phí qua ải ở Tuyết Đao Quan. | việc phụ trạm ải. |
| chặn đường | Lính ải sách nhiễu | `/content/encounters/dia_diem/quan_ai.yaml` + `ev.qa_linh_ai_sach_nhieu` | lính ải sách nhiễu người qua. | việc phụ. |
| chặn đường | Phục binh trên ải | `/content/encounters/dia_diem/quan_ai.yaml` + `ev.tn_quan_ai_phuc_binh` | phục binh mai phục trên ải. | cảnh chặn đường. |
| lore | Đàn lang con mất tích | `/content/world/lore.yaml` + `lore.huyet_luong_du_thu_trieu` | xem Phần A — động cơ thú triều, đường máu về phía quan ải. | móc nhiệm vụ chính. |
| lore | Huyết Lương chi biến | `/content/world/lore.yaml` + `lore.huyet_luong_chinh_su` | xem Phần A — thú triều tràn khỏi Lang Lĩnh. | bối cảnh. |
| nhân vật | Đoan Mộc Thu | COT_TRUYEN.md 6.1 (KHÔNG có trong nguồn VKTT) | "người xem cờ" gặp ở Tuyết Đao Quan. | NPC nhiệm vụ chính — E/D đặt theo `docs/TU_DIEN_TIEN_GIOI.md`. |
| nhân vật | Lạc Thanh Sơn | COT_TRUYEN.md 6.1 (KHÔNG có trong nguồn VKTT) | dạy "gánh thử một lần". | NPC nhiệm vụ chính. |

Ghi chú chương 5: `cap_nen` trong `dia-danh.json` cho độ khó tăng dần (Tuyết Đao Quan 2 → Lang Hoang 3,8 → Lang Lĩnh 4,3 → Huyết Lang Động 4,7 → Lang Sào 5); `canh_gioi` trong `enemies` là thang cảnh giới riêng của VKTT, Dev D ánh xạ sang cảnh giới Tiên Giới theo khung cân bằng. **Liệt Dương Tông** (cổng đích cuối chương, dẫn sang chương 6) lấy theo COT_TRUYEN, chưa tìm thấy tên trong nguồn VKTT — E/D xác nhận lại.

### Chương 6 — Uy Vân Kinh (Hóa Thần hậu kỳ)

Nguồn COT_TRUYEN: `docs/COT_TRUYEN.md` mục 6.2. Trạm `townName` **Uy Vân Kinh**, vùng hoang `wildName` **Huyết Trận Uy Vân** (kinh đô Lương Quốc bị huyết trận bao quanh — điều mâu thuẫn của truyện: an toàn nhờ trận, trận dựng bằng máu). Dữ liệu game đã có trên main (D1 #1589/#1591, E2 #1588, PR #1599); bảng này tra lại khoá nguồn VKTT cho từng mục.

| Loại | Tên | Khoá nguồn | Tóm tắt (viết lại) | Dùng cho |
| --- | --- | --- | --- | --- |
| địa danh (kinh đô) | Uy Vân Kinh | `site/data/dia-danh.json` + `azgaar:burg:3` | kinh đô Lương Quốc (`loai=kinh_do`, `the_luc=luong`, `cap_nen` 1,3). | `townName` trạm an toàn chương 6. |
| địa danh (hoang) | Huyết Trận Uy Vân | COT_TRUYEN 6.2 (tên game, KHÔNG có trong nguồn VKTT) | vùng hoang máu đỏ, cờ huyết, nước đục, ban đêm — bao quanh kinh đô. | `wildName` bản đồ chương 6. |
| quái | Ngạ Quỷ | `/content/enemies/ta_vat/chung.yaml` + `enemy.nga_quy` | bụng phình như trống, cổ nhỏ như kim, đói mãi không no, miệng phả lửa xanh (`canh_gioi` VKTT ?, dac_tinh `hut_huyet`). | quái thường lớp 1. |
| quái | Luyện Huyết Đệ Tử | `/content/enemies/tu_si/ta_tong.yaml` + `enemy.luyen_huyet_de_tu` | đệ tử ngoại môn mỗi tháng nộp một bát máu tươi cho huyết trì, móng tay nhuộm đỏ tới gốc (`canh_gioi` 1). | quái thường. |
| quái | Huyết Ảnh | `/content/enemies/ta_vat/chung.yaml` + `enemy.huyet_anh` | bóng đỏ lờ mờ trên đàn tế cũ, không mặt không thân; đi qua đâu vết thương cũ rỉ máu (`canh_gioi` 4, dac_tinh `hu_anh`/`hut_huyet`). | quái thường. |
| quái | Cương Thi | `/content/enemies/ta_vat/chung.yaml` + `enemy.cuong_thi` | xác chết hút âm khí trăm năm mà đứng dậy, da cứng như sắt, móng tẩm thi độc (`canh_gioi` 2). | quái thường. |
| quái | Huyết Mị | `/content/enemies/ta_vat/chung.yaml` + `enemy.huyet_mi` | bóng máu mới tụ còn mang dáng thiếu nữ, bám theo mùi máu tươi (`canh_gioi` 3, dac_tinh `hut_huyet`). | quái thường. |
| quái | Huyết Sát Chân Truyền | `/content/enemies/tu_si/ta_tong.yaml` + `enemy.huyet_sat_chan_truyen` | kết Đan được tông chủ để mắt, giết đồng môn tranh chỗ không ai hỏi, liếm vết máu trước khi đánh (`canh_gioi` 3). | quái thường. |
| trùm sinh sẵn | Huyết Hải Lão Ma | `/content/enemies/tu_si/canh_gioi_cao.yaml` + `enemy.huyet_hai_lao_ma` | ma tu luyện huyết công, tay áo phất ra mùi tanh như mổ trâu, đã đổi ba thân xác (`canh_gioi` 4). | trùm sinh sẵn. |
| trùm chương | Huyết Ma Hộ Pháp | `/content/enemies/tu_si/ta_tong.yaml` + `enemy.huyet_ma_ho_phap` | ngồi sau tông chủ, chỉ ra tay khi tông có biến, mở miệng mùi máu tanh (`canh_gioi` 5, dac_tinh `hut_huyet`); game gắn thêm tàn hồn tông chủ Liệt Dương Tông (gắn Cố Tẫn). | trùm chương 6. |
| chặn đường | Xác chết dậy giữa đám tang | `/content/encounters/bien_co/thanh_tran.yaml` + `ev.bc_xac_chet_day` | đi ngang đám tang, nửa đêm quan tài bật nắp, xác hôm qua đứng giữa sân móng tay dài ra. | cảnh chặn đường. |
| chặn đường | Huyết tế trận đỏ | `/content/encounters/bien_co/duong.yaml` + `ev.dc_huyet_te_tran` | mây nhuộm đỏ, bốn phía dựng tường sáng như máu loãng, ma tu cười "ba năm chờ một vật tế có linh căn". | cảnh chặn đường (elite). |
| chặn đường | Ma tu luyện huyết đan | `/content/encounters/chung.yaml` + `ev.ma_tu_ra_tay` | ma khí cuồn cuộn, ma tu luyện huyết đan quanh xác thú, cờ máu cắm cạnh lò thêu tên chủ nhân. | cảnh chặn đường (leader). |
| NPC | Cố Tẫn | `/content/npc/thien_kieu.yaml` + `npc.co_tan` | lính mài đao bên đống lửa; **bí mật: Liệt Dương Chân Nhân chuyển thế**, đêm nào cũng mơ mặt trời cháy chưa biết là ký ức mình. Lời gặp nguyên văn thành dòng giới thiệu trong game. | NPC nhiệm vụ chính — thức tỉnh ký ức Liệt Dương. |
| NPC | Đàm bà | game GỐC Tiên Giới (KHÔNG có trong nguồn VKTT) | bà bán đèn đỏ ở cổng, thắp nhớ ba nghìn người ngã xuống, "không đứa nào mặc áo Huyết Sát". | NPC trạm — dân kinh đô. |
| NPC | Lỗ Trọng (Đô úy Uy Vân) | game GỐC Tiên Giới (KHÔNG có trong nguồn VKTT) | đô úy giữ cổng nam mười lăm năm, lệnh: ai mang sổ trận dẫn vào, ai hỏi sổ trận dẫn ra. | NPC trạm — lính giữ ải. |
| NPC | Thanh Tố (Đạo cô dò tin) | game GỐC Tiên Giới (KIỂU lấy `ta_phai/dac_trung.yaml`, tên đặt theo TU_DIEN) | dò tin cho người trả giá cao nhất; ghép trăm mảnh sổ huyết trận biết ai ký. | NPC trạm — đạo cô. |
| NPC | Tạ Hoài Chu (Phong chủ) | game GỐC Tiên Giới (KHÔNG có trong nguồn VKTT; gợi từ `lore.huyet_luong_tran_khac_truoc`) | người ghi sổ huyết trận, đóng dấu "Phong chủ"; "ta ghi sổ, không bảo ai tế", mực dấu đen như máu khô. | NPC phản diện chương 6. |
| NPC | Mặc Lão Thiết (Thợ rèn) | game GỐC Tiên Giới (KHÔNG có trong nguồn VKTT) | thợ rèn Uy Vân nhận Huyết Ảnh Tinh + Tủy Phi Cương rèn hài / ngọc bội bộ V. | NPC thợ rèn (D1 #1466). |
| lore | Huyết Lương chi biến | `/content/world/lore.yaml` + `lore.huyet_luong_chinh_su` | xem Phần A — thú triều tràn khỏi Lang Lĩnh, Liệt Dương Tông tử chiến, Huyết Sát Tông dựng huyết trận giữ Uy Vân Kinh. | nền chương 6. |
| lore | Huyết trận khắc trước | `/content/world/lore.yaml` + `lore.huyet_luong_tran_khac_truoc` | xem Phần A — trận hoàn thành trước thú triều ba tháng, sổ ghi đủ máu tế cho ba nghìn người, không ai mặc áo Huyết Sát, đóng dấu "Phong chủ". | bí ẩn "Phong chủ", đọc sổ huyết trận. |

Ghi chú chương 6: sáu quái thường + hai trùm đều tra được khoá nguồn VKTT (`ta_vat/chung.yaml` cho ma vật, `tu_si/ta_tong.yaml` cho ma tu, `tu_si/canh_gioi_cao.yaml` cho cấp cao); `canh_gioi` trong VKTT là thang riêng, Dev D ánh xạ sang cảnh giới Tiên Giới (Hóa Thần). Ba cảnh chặn đường thuộc nhóm `bien_co` / `chung` (sự cố), KHÔNG phải `treo_thuong` như chương 5. **Cố Tẫn** là nhân vật nguồn duy nhất (VKTT `npc.co_tan`), móc nối trực tiếp sang chương 5 (Liệt Dương Tông chuyển thế); bốn NPC còn lại + thợ rèn là gốc Tiên Giới do E/D đặt theo `docs/TU_DIEN_TIEN_GIOI.md`. Dữ liệu game (chuỗi `uy_van_*`, năm NPC, chặn đường) đã có trên main — PR của G chỉ bổ sung sổ tra nguồn, KHÔNG đổi số.

<!-- B-6 DONE -->
<!-- B-7 -->
<!-- B-8 -->

---

## Nguồn

- Nội dung: bản sao `~/TT/van-kiep-tu-tien-clone` (Asset nguồn 3 — Vạn Kiếp Tu Tiên, đã được phép theo `docs/NGUON_NOI_DUNG.md`). Phần A lấy từ tệp `site/assets/content-ClG6Ha-i.json`, khoá `/content/world/lore.yaml` (24 mẩu, ba lớp `chinh_thong` / `da_su` / `chan_tuong`).
- Bản Việt thôi; không dùng `ten_han` / chữ Hán, không dùng `content-zh-*.json`.
- Ghi công hiển thị trong game do Dev E / Dev D đảm bảo khi đưa nội dung vào (`docs/NGUON_NOI_DUNG.md` mục 3, `CREDITS.md`).
