# Sổ lore Vạn Kiếp Tu Tiên chọn lọc theo chương (tài liệu cho E / D)

> **Issue:** #1463 [75-G2]. Khung: #1459. Refs `docs/COT_TRUYEN.md` (mục 5 mạch chương, mục 6 bản đồ mới) và `docs/TU_DIEN_TIEN_GIOI.md`. **Mục đích:** sổ tra cứu nội dung gốc Vạn Kiếp Tu Tiên (Asset nguồn 3, mục 75) đã **chọn lọc và gắn chương**, giúp Dev E viết nhiệm vụ / NPC / hội thoại và Dev D đề xuất quái khi dựng sáu bản đồ mới chương 5-10. **Đây là tài liệu tham khảo, KHÔNG đổi game** — mọi tên riêng của VKTT chỉ làm NPC / địa danh / sự kiện trong truyện, KHÔNG thay tên tông môn người chơi lập (hệ M3 / M8 giữ nguyên).
>
> **Đọc trước:** `docs/COT_TRUYEN.md` (mạch chính + chương + bản đồ mới) và `docs/TU_DIEN_TIEN_GIOI.md`. Tồn kho nội dung VKTT chưa chuyển nhìn tổng thể ở issue #1422 — sổ này KHÔNG lặp, chỉ trỏ tới.

## Quy tắc nguồn

- Nguồn CHỈ lấy từ bản sao trên máy `~/TT/van-kiep-tu-tien-clone`, **chỉ phần bản Việt**: `site/assets/content-ClG6Ha-i.json` (`/content/world/lore.yaml`, `/content/npc/*.yaml`, `/content/encounters/**`, `/content/enemies/**`) và `site/data/dia-danh.json`. **KHÔNG** dùng `content-zh-*.json`, **KHÔNG** chữ Hán / `ten_han`, **KHÔNG** tải thêm từ Internet.
- Mỗi dòng ghi **khoá nguồn** tra lại được (đường dẫn nội dung + id, hoặc tệp `data` + id). Trích nguyên văn lời thoại được nhưng vẫn ghi khoá.
- Tên riêng VKTT **được dùng** theo Asset nguồn 3 (mục 75); khi đưa vào game, E / D chỉnh số cho cân bằng và gắn vào khung có sẵn của Tiên Giới; tên của truyện / game KHÁC (`FOREIGN_NAMES`, vd Hàn Lập) vẫn cấm.
- **Ba lớp sự thật** (gắn nhãn để E đặt đúng bước "lộ chân tướng" của mạch): `chinh_thong` (chính sử — bề nổi thế giới), `da_su` (dã sử — truyền miệng, lời nhân vật), `chan_tuong` (chân tướng — sự thật ngầm). Tiên Giới dùng đúng ba lớp này làm nhịp mở truyện (chương đầu chính sử, giữa dã sử, cuối chân tướng).
- **Chưa có dòng ở `docs/NGUON_NOI_DUNG.md` mục 3:** đây là sổ tham khảo, KHÔNG đưa nội dung vào game; mỗi mẩu sẽ ghi một dòng provenance khi E / D thực sự đưa vào nhiệm vụ / quái / địa danh (theo tiền lệ `docs/SO_LORE_DOT_4.md`).

## 1. Toàn bộ 24 mẩu lore.yaml (ưu tiên số 1)

Nguồn: `/content/world/lore.yaml` (24 mẩu, đủ ba lớp). Cột "Chương" là gợi ý đặt theo `docs/COT_TRUYEN.md` mục 5, để E kéo mẩu đúng bước lộ chân tướng. Tóm tắt viết lại 1 câu (trích nguyên văn thì lấy theo khoá).

| Chương | Lớp | Tên | Khoá nguồn | id | Tóm tắt |
| --- | --- | --- | --- | --- | --- |
| 9 | chinh_thong | Ngũ Tổ chém Yêu Hoàng | `/content/world/lore.yaml` | `lore.doan_thien_chinh_su` | Năm vị tổ sư liên thủ chém Yêu Hoàng trên Trung Châu — chính sử mà trẻ con năm nước đều thuộc. |
| 9 | da_su | Mưa kiếm Đoạn Thiên | `/content/world/lore.yaml` | `lore.doan_thien_kiem_vu` | Dã sử: mưa kiếm nào cũng gãy ở mũi, như đâm vào thứ cứng hơn trời. |
| 9 | da_su | Lời con bằng già | `/content/world/lore.yaml` | `lore.doan_thien_bang_ky` | Bằng già nói Yêu Hoàng chết vì nói thật. |
| 9 | da_su | Bia đá Hạt tộc | `/content/world/lore.yaml` | `lore.doan_thien_hat_bia` | Hạt tộc dựng bia "Hoàng không cướp cửa. Hoàng chặn cửa." |
| 10 | chan_tuong | Năm người khóa cửa | `/content/world/lore.yaml` | `lore.doan_thien_phong_an` | Chân tướng: năm tổ sư tự phong Thiên Môn vì Linh giới hút cạn linh khí, và vì cửa đóng thì không còn ai đứng trên họ. |
| 6 | chinh_thong | Huyết Lương chi biến | `/content/world/lore.yaml` | `lore.huyet_luong_chinh_su` | Thú triều tràn khỏi Lang Lĩnh, Liệt Dương tử chiến; Huyết Sát dựng huyết trận giữ Uy Vân Kinh, triều đình phong hộ quốc. |
| 5 | da_su | Đàn lang con mất tích | `/content/world/lore.yaml` | `lore.huyet_luong_du_thu_trieu` | Lang tộc nhớ khác: lang con bị bắt, máu rưới dọc đường về phía cổng Liệt Dương, không phải Uy Vân Kinh. |
| 6 | chan_tuong | Huyết trận khắc trước | `/content/world/lore.yaml` | `lore.huyet_luong_tran_khac_truoc` | Huyết trận khắc xong trước thú triều ba tháng; sổ ghi ba nghìn người tế, không ai mặc áo Huyết Sát; dấu "Phong chủ". |
| 9 | chinh_thong | Đại địa vỡ đôi | `/content/world/lore.yaml` | `lore.trung_chau_chim` | Chính sử: Trung Châu chìm thành Vĩnh Triều Hải sau khi Ngũ Tổ phong thiên. |
| 7 | da_su | Đêm triều rút | `/content/world/lore.yaml` | `lore.trung_chau_trieu_khu` | Dân chài kể đêm triều rút, phố cổ đáy biển lộ ra. |
| 7 | da_su | Rùa già nhớ đất | `/content/world/lore.yaml` | `lore.trung_chau_quy_nho` | Quy tộc nhớ ngày đất sụp, rạn từ giữa ra đúng chỗ dưới cánh cửa. |
| 7 | chan_tuong | Phong ấn thở | `/content/world/lore.yaml` | `lore.trung_chau_tho` | Chân tướng: phong ấn "thở" — Linh giới hút linh khí qua cửa; cửa đóng rồi hồn không lên được (là luân hồi). |
| 7 | da_su | Ông lái bến cuối | `/content/world/lore.yaml` | `lore.lao_do_ben_song` | Lão Đò chở hồn ở bến Vong Xuyên — dã sử về người ở lại. |
| 10 | chinh_thong | Thiền sư không về | `/content/world/lore.yaml` | `lore.lao_do_thich_khong` | Bia Kim Cương Tự chép: tổ sư Thích Không vào thiền thất nhập định, dặn đóng cửa; ba năm sau mở ra bồ đoàn còn ấm, người không còn — chùa ghi "đi chưa về", KHÔNG ghi viên tịch (bề nổi chính sử, chưa tiết lộ ông là Lão Đò). |
| 7 | da_su | Bài vị không hương | `/content/world/lore.yaml` | `lore.lao_do_bai_vi` | Bài vị trống lư, "Ngài dặn đừng thắp, người còn đang làm việc" — Đại Ung giữ bài vị Thích Không. |
| 10 | chan_tuong | Người ở lại bến sông | `/content/world/lore.yaml` | `lore.ngu_to` | Chân tướng: chỉ Thích Không hối hận trong năm người; ông rời thiền thất, xuống bến Vong Xuyên cầm sào, chở từng hồn bị chính tay mình khoá lại. |
| 4 | chinh_thong | Lời sấm ba nghìn năm | `/content/world/lore.yaml` | `lore.thien_mon_loi_sam` | "Ba nghìn năm phong thiên, cửa trời tự hiện" — lời sấm Tầm Thiên Hội tin. |
| 4 | da_su | Vô Tự Bia đếm năm | `/content/world/lore.yaml` | `lore.thien_mon_bia_dem_nam` | Bia Vô Tự đếm năm còn lại, mốc gần cửa trời mở. |
| 4 | da_su | Tầm Thiên Hội | `/content/world/lore.yaml` | `lore.thien_mon_tam_thien` | Tầm Thiên Hội tin cửa mở thì linh khí lại chảy, hồn được lên trên. |
| 10 | chan_tuong | Kỳ hạn của phong ấn | `/content/world/lore.yaml` | `lore.thien_mon_ky_han` | Chân tướng: cửa mở thì linh khí Nhân giới chảy theo — Tầm Thiên Hội biết nhưng không nhắc người mới. |
| 3 | da_su | Lân hiện ba lần | `/content/world/lore.yaml` | `lore.than_thu_ky_lan` | Kỳ Lân hiện ba lần (khai quốc, Tiên khoa đầu, và lần "đời chưa có thánh nhân"); lân tìm người có thể thành thánh. |
| 6 | chan_tuong | Đất trên lưng rùa | `/content/world/lore.yaml` | `lore.than_thu_huyen_vu` | Bắc Minh là mảnh đất đọng trên mai Huyền Vũ; hòn đảo ngủ ngoài biển bắc là cái đầu rùa. |
| 8 | da_su | Lửa không để tro | `/content/world/lore.yaml` | `lore.than_thu_phuong` | Viêm kể Phượng chết trong lửa rồi sống lại năm trăm năm một lần; miếu thần không tắt đèn. |
| 3 | chan_tuong | Mộ dưới Vĩnh Triều | `/content/world/lore.yaml` | `lore.than_thu_long` | Chân tướng: chân long chèn khe nứt dưới cửa trời khi Trung Châu sụp; Giao tộc canh mộ rồng dưới Vĩnh Triều Hải. |

> Nhận xét cho E: ba nhóm `doan_thien` (chương 9-10) và `thien_mon` (chương 4 → 10) là xương sống "cửa trời / phong ấn"; `huyet_luong` (5→6) là cầu Lang Hoang → Huyết Lương; `trung_chau` + `lao_do` + `than_thu_long` (7) mở mộ rồng và bản chất luân hồi; `than_thu_huyen_vu` / `than_thu_phuong` neo Bắc Minh (Huyền Vũ Môn) và Viêm (Kim Cương Tự).

## 2. Chương 6 — Huyết Lương (Uy Vân Kinh, Hóa Thần hậu kỳ, chân tướng một phần)

Bản đồ mới `uy_van_kinh` (COT_TRUYEN mục 6.2): kinh đô Lương Quốc bị huyết trận bao quanh; trạm an toàn `Uy Vân Kinh` do huyết trận giữ — chính là mâu thuẫn của truyện. Bảng dưới gom nguyên liệu VKTT theo loại; "dùng cho" ghi bước nhiệm vụ / chặn đường gợi ý.

| Loại | Tên (Việt) | Khoá nguồn | id | Tóm tắt | Dùng cho |
| --- | --- | --- | --- | --- | --- |
| Địa danh | Uy Vân Kinh | `site/data/dia-danh.json` | `azgaar:burg:3` | Kinh đô Lương Quốc (`loai=kinh_do`, `the_luc=luong`, toạ độ x400 y458). | Trạm an toàn bản đồ; tên `townName`. |
| Địa danh | Huyết Sát Tông | `site/data/dia-danh.json` | `tong_mon:luong:dai_tong_mon:1` | Đại tông môn đứng đầu Lương Quốc, ma đạo, hệ vô sắc. | Sơn môn / điểm đến phụ; NPC trưởng lão. |
| Lore (chinh_thong) | Huyết Lương chi biến | `/content/world/lore.yaml` | `lore.huyet_luong_chinh_su` | Thú triều tràn, Liệt Dương tử chiến; Huyết Sát dựng huyết trận giữ Uy Vân Kinh, được phong hộ quốc. | Bước mở chương; bia / lời dân quan ải thắp đèn đỏ. |
| Lore (da_su) | Đàn lang con mất tích | `/content/world/lore.yaml` | `lore.huyet_luong_du_thu_trieu` | Lang tộc nhớ: lang con bị bắt, máu rưới dọc đường về cổng Liệt Dương, KHÔNG phải Uy Vân Kinh. | Manh mối sai hướng (đường máu dẫn tới Liệt Dương, không phải kinh). |
| Lore (chan_tuong) | Huyết trận khắc trước | `/content/world/lore.yaml` | `lore.huyet_luong_tran_khac_truoc` | Huyết trận khắc xong trước thú triều ba tháng; ba nghìn người tế, không ai mặc áo Huyết Sát; dấu "Phong chủ". | Đọc sổ huyết trận — chân tướng chương; "Phong chủ" là móc phản diện. |
| Sự kiện | Phế tích đồn máu | `/content/encounters/chuyen_xua.yaml` | `ev.cx_so_tran_huyet_sat` | Đồn bỏ hoang từ năm thú triều, tường còn nét trận bằng máu, hầm có rương sắt niêm ấn Huyết Sát; bóng mặc giáp Liệt Dương canh. | Chặn đường / việc phụ khám phế tích; nối Huyết Sát ↔ Liệt Dương. |
| Sự kiện | Huyết thư cầu cứu | `/content/encounters/nhan_mach/ket_nghia.yaml` | `ev.ket_nghia_huyet_thu` | Mảnh vạt áo thấm máu ghim trên thân cây: người kết nghĩa bị `{ma_tu}` (cướp Lương) giam trong hang đá đòi tiền chuộc, "Nhớ lời thề năm ấy". | Chặn đường / việc phụ cứu người kết nghĩa; móc quan hệ ma đạo. |
| Sự kiện | Lão đào binh | `/content/encounters/ke_dich_nguoi.yaml` | `ev.kdn_luong_dao_binh` | Lão binh tóc bạc nửa đầu, cổ chân còn vết cùm, than trưng binh ba năm đã đứng ải mười một năm. | Chặn đường / việc phụ ở quan ải. |
| Sự kiện | Giới nghiêm kinh đô | `/content/encounters/bien_co/thanh_tran.yaml` | `ev.bc_gioi_nghiem_luong` | Giới nghiêm trong kinh đô Lương. | Không khí bản đồ; cửa vào thành ban đêm. |
| NPC | Lệ Vô Thương | `/content/npc/su_mon.yaml` | `npc.le_vo_thuong` | Cảnh giới 4, **tông chủ Huyết Sát** (`seat: leader`), ra lệnh ("sai ngươi tới"), tự so mình với chính đạo ("cũng đang đếm"). | Tông chủ điều hành tông; đối thoại chân tướng. |
| NPC | Thân Đồ Hoang | `/content/npc/su_mon.yaml` | `npc.than_do_hoang` | Cảnh giới 5, bậc cao nhất, ngâm trong ao máu dưới chân núi. | NPC ẩn / bậc cao nhất tông. |
| NPC | Hách Liên Hổ | `/content/npc/su_mon.yaml` | `npc.hach_lien_ho` | Cảnh giới 3, che chở nhưng khắc nghiệt ("ra ải đứng một đêm, còn sống thì gọi ta là sư phụ"). | Thách thức cửa vào; việc phụ đứng ải. |
| NPC | Âm Cửu U | `/content/npc/su_mon.yaml` | `npc.am_cuu_u` | Cảnh giới 3, **phong chủ Âm Phong**, tính cách ẩn ý (`tinh_cach: an_y`), nghe luyện đan, xét đoán căn cốt ("Lại đây, để vi sư xem kỹ"). | Nhận đồ đệ / xét căn cốt. |
| NPC | Độc Cô Ảnh | `/content/npc/su_mon.yaml` | `npc.doc_co_anh` | Cảnh giới 2, bóng bẩy, khắc kỷ ("ai yếu thì chết. Đừng chết trước mặt ta"). | NPC ma đạo khắc kỷ. |
| NPC | Lệnh Hồ Dật | `/content/npc/su_mon.yaml` | `npc.lenh_ho_dat` | Cảnh giới 1, người mới, cảnh báo "Đừng tin ai ở đây. Kể cả ta." | NPC hướng dẫn / cớ nghi kỵ nội bộ. |
| NPC | Cố Tẫn (chuyển thế Liệt Dương) | `shared/src/npcs.ts` id `co_tan` (gốc VKTT `/content/npc/thien_kieu.yaml` → `npc.co_tan`, ten "Cố Tẫn") | — | Thanh niên lầm lì ở biên ải Lương, mơ thấy mặt trời cháy — chuyển thế tông chủ Liệt Dương. **NPC game đã có, KHÔNG thêm mới.** | Thức tỉnh ký ức Liệt Dương; trùm chương gắn với ông. |

> Gợi ý mạch chương 6 (theo COT_TRUYEN 6.2): vào thành → đọc sổ huyết trận (ba nghìn người tế, không ai mặc áo Huyết Sát, dấu Phong chủ) → tìm "Phong chủ" → Cố Tẫn thức tỉnh ký ức Liệt Dương → **lựa chọn nhỏ đầu tiên**: phá trận (mở đường cho thú triều?) hay giữ trận — chỉ đổi lời thoại / phần thưởng truyện, không khoá nội dung.

## 3. Chương 5 — Lang Hoang (Hóa Thần, dã sử Lang tộc)

Bản đồ mới `lang_hoang` (COT_TRUYEN mục 6.1): rìa tây bắc, sau cửa ải **Tuyết Đao Quan** (Lương Quốc); lãnh địa Lang tộc quanh Lang Hoang, Lang Sào, Huyết Lang Động. Cổng nam nối cổng bắc Hàn Vân Lĩnh. Lớp sự thật **dã sử (Lang)**: Lang tộc nhớ khác với chính sử — đàn lang con mất tích, máu rưới về phía Liệt Dương, không phải Uy Vân Kinh (móc chương 6). Bảng dưới gom nguyên liệu VKTT theo loại; "dùng cho" ghi bước nhiệm vụ / chặn đường gợi ý.

| Loại | Tên (Việt) | Khoá nguồn | id | Tóm tắt | Dùng cho |
| --- | --- | --- | --- | --- | --- |
| Địa danh | Tuyết Đao Quan | `site/data/dia-danh.json` | `quan_ai:3` | Cửa ải Lương Quốc (`loai=quan_ai`, `the_luc=luong`, x556 y303) — trạm an toàn phía nam bản đồ. | `townName`; NPC lính ải, thương nhân, thợ săn. |
| Địa danh | Lang Hoang | `site/data/dia-danh.json` | `yeu:4` | Lãnh địa Lang tộc (`loai=lanh_dia_yeu`, `toc=lang`, `cap_nen` 3,8). | `wildName`; vùng hoang chính. |
| Địa danh | Lang Sào | `site/data/dia-danh.json` | `yeu:4:sao:351` | Sào huyệt máu của Lang tộc (`loai=sao_huyet`, `cap_nen` 5) — nơi sâu nhất, nguy hiểm nhất. | Đích đến cuối chuỗi chính (Huyết Lang Động gần đó). |
| Địa danh | Lang Lĩnh | `site/data/dia-danh.json` | `yeu:28` | Lãnh địa Lang tộc thứ hai (`loai=lanh_dia_yeu`, `cap_nen` 4,3). | Mở rộng vùng / điểm đến phụ. |
| Địa danh | Huyết Lang Động | `site/data/dia-danh.json` | `azgaar:marker:50` | Hang động huyết (`loai=bi_canh`, `cap_nen` 4,7) — theo mùi máu lên đây. | Bí cảnh phụ / bước giữa chuỗi chính. |
| Quái thường | Dã Lang | `/content/enemies/yeu_thu/tay_tho.yaml` | `enemy.da_lang` | Sói hoang dã bậc thấp (`toc=lang`, `canh_gioi` 0, địa hình rừng/hoang/ngọn núi); rơi yêu bì, đan khai nguyên (bậc 0). | Quái thường tầng nam dễ. |
| Quái thường | Xích Diễm Lang | `/content/enemies/yeu_thu/tay_tho.yaml` | `enemy.xich_diem_lang` | Sói lửa (`canh_gioi` 1, núi + rừng). | Quái thường tăng dần. |
| Quái thường | Hắc Phong Lang | `/content/enemies/yeu_thu/tay_tho.yaml` | `enemy.hac_phong_lang` | Sói phong đen (`canh_gioi` 2, hoang nguyên / hoang mạc / núi). | Quái thường giữa. |
| Quái thường | Huyết Nguyệt Lang | `/content/enemies/yeu_thu/tay_tho.yaml` | `enemy.huyet_nguyet_lang` | Sói trăng máu (`canh_gioi` 3, yêu vực / núi / rừng) — xuất hiện khi trăng đỏ. | Quái thường tầng cao; nối với sự kiện trăng đỏ. |
| Quái thường | Nguyệt Ảnh Lang | `/content/enemies/yeu_thu/canh_gioi_cao.yaml` | `enemy.nguyet_anh_lang` | Sói bóng trăng (`canh_gioi` 3, tiểu cảnh 1, hệ phong). | **CHƯA có trong game** (không nằm trong sáu sói `COT_TRUYEN` 6.1); nguồn `canh_gioi` 3. |
| Quái thường | Ngân Nguyệt Lang | `/content/enemies/yeu_thu/canh_gioi_cao.yaml` | `enemy.ngan_nguyet_lang` | Sói trăng bạc (`canh_gioi` 4, hệ phong + hoa). | Quái thường Hóa Thần. |
| Quái thường | Thương Nguyệt Lang | `/content/enemies/yeu_thu/canh_gioi_cao.yaml` | `enemy.thuong_nguyet_lang` | Sói thương nguyệt (`canh_gioi` 5, hệ phong + hoa). | Quái thường đỉnh chương. |
| Trùm sinh sẵn | Lang Vương | `/content/enemies/yeu_thu/tay_tho.yaml` | `enemy.yeu_vuong` | Vương của bầy sói (`toc=lang`, `canh_gioi` 4, yêu vực / núi / rừng). | Trùm sinh sẵn giữa bản đồ. |
| Trùm chương | Thiên Lang Vương | `/content/enemies/yeu_thu/canh_gioi_cao.yaml` | `enemy.thien_lang_vuong` | Vương trời của Lang tộc (`canh_gioi` 5, hệ phong + kim) — trùm chương 5. | Trùm chương (COT_TRUYEN mục 5); neo bộ chiêu trùm. |
| NPC | Đoan Mộc Thu (Quan Kỳ Chân Quân) | `/content/npc/cao_nhan.yaml` | `npc.quan_ky_chan_quan` | Tán tu Hóa Thần Đại viên mãn (nữ), ngồi đỉnh Tàn Phong nhìn đất Lương, xem thiên hạ đánh nhau như xem cờ, không vì người khác ra tay. | Người xem cờ gợi ý mạch; NPC cao nhân. |
| NPC | Lạc Thanh Sơn (Phụ Sơn Lão Nhân) | `/content/npc/cao_nhan.yaml` | `npc.phu_son_lao_nhan` | Tán tu Hóa Thần Đại viên mãn (nam), tạp linh căn, tu bằng gánh củi mà lên đỉnh; 300 năm ở Tam Mộc Thôn như ông tiều, ghét kẻ cậy mạnh hiếp yếu. | Dạy "gánh thử một lần"; NPC cao nhân. |
| NPC | Đỗ Thập Tam Nương | `/content/npc/thien_kieu.yaml` | `npc.do_thap_tam_nuong` | Tán tu con nhà thợ săn (nữ, bậc thấp), lém lỉnh, liều, nghĩa khí giang hồ; người duy nhất trên Thiên Kiêu Bảng không bí mật. | NPC hướng dẫn / việc phụ; đối lập bí mật chương 6. |
| Lore (da_su) | Đàn lang con mất tích | `/content/world/lore.yaml` | `lore.huyet_luong_du_thu_trieu` | Lang tộc nhớ: lang con bị bắt, máu rưới dọc đường về cổng Liệt Dương, KHÔNG phải Uy Vân Kinh (đã liệt ở mục 1). | Manh mối sai hướng — đường máu dẫn tới Liệt Dương, mở cổng sang chương 6. |
| Sự kiện | Phí qua ải | `/content/encounters/dia_diem/quan_ai.yaml` | `ev.qa_phi_qua_ai` | Lính ải Lương đòi nộp phí theo tu vi, ghi tên, trình tu bài (tinh_chat: giao_dich). | Việc phụ / không khí trạm Tuyết Đao Quan. |
| Sự kiện | Hàng lậu qua ải | `/content/encounters/dia_diem/quan_ai.yaml` | `ev.qa_hang_lau` | Thương nhân dưới chân ải đẩy sang bọc vải nặng, rủ buôn hàng lậu. | Việc phụ buôn bán / mạo hiểm. |
| Sự kiện | Lính ải sách nhiễu | `/content/encounters/dia_diem/quan_ai.yaml` | `ev.qa_linh_ai_sach_nhieu` | Lính ải hất đổ gánh hàng, đòi tiền gấp ba; người yếu bị ức hiếp. | Chặn đường / việc phụ ghét kẻ cậy mạnh (nối Lạc Thanh Sơn). |
| Sự kiện | Thám báo vượt biên | `/content/encounters/dia_diem/quan_ai.yaml` | `ev.qa_tham_bao_vuot_bien` | Nửa đêm thám báo nước bên kia móc sắt leo vào ải. | Chặn đường / việc phụ biên giới. |
| Sự kiện | Đối chiếu cáo thị | `/content/encounters/dia_diem/quan_ai.yaml` | `ev.tn_quan_ai_doi_chieu` | Lính ải đối chiếu cáo thị truy nã với mặt người qua ải. | Chặn đường / cơ hội bị nhận ra. |
| Sự kiện | Phục binh trên ải | `/content/encounters/dia_diem/quan_ai.yaml` | `ev.tn_quan_ai_phuc_binh` | Cổng ải đóng sập, pháp sư đối phương phục binh chờ sẵn trên vọng lâu. | Chặn đường chiến đấu ở cổng. |
| Sự kiện | Lão lang mù | `/content/encounters/chuyen_xua.yaml` | `ev.cx_lang_gia_ke_chuyen` | Sói già mù một mắt chặn lối, cất tiếng người khàn đặc kể chuyện. | Dã sử Lang tộc / manh mối miệng. |
| Sự kiện | Lang Vương Thạch Án | `/content/encounters/hoang_da/yeu_vuc.yaml` | `ev.hd_yeu_lang_vuong_mo_ban` | Giữa sào huyệt bàn đá mòn, Lang Vương đã hóa hình người ngồi bên bàn cờ. | Nối trùm Lang Vương; việc phụ sào huyệt. |

> Gợi ý mạch chương 5 (theo COT_TRUYEN 6.1): vào Tuyết Đao Quan → nghe tin lang con mất tích → theo mùi máu lên Huyết Lang Động → gặp Đoan Mộc Thu (xem cờ, không can) / Lạc Thanh Sơn (dạy gánh) → lần theo đường máu → **bước ngoặt**: đường máu dẫn tới cổng **Liệt Dương Tông**, KHÔNG phải Uy Vân Kinh (dã sử Lang ngược chính sử chương 6) → mở cổng bắc sang 6.2.

> **Chú giải cho D / E:** (1) cột "Dùng cho" ghi "Hóa Thần sớm" (Nguyệt Ảnh Lang) / "Hóa Thần" (Ngân Nguyệt Lang) là **cách xếp của Tiên Giới** — game đã đặt cả sáu sói Lang Hoang ở bậc Hóa Thần (`shared/src/monster-realm.ts`), KHÔNG phải bậc nguồn; bậc nguồn `canh_gioi` của chúng là 3 / 4 / 5 (Kim Đan / Nguyên Anh / Hóa Thần theo thang Tiên Giới). (2) **Nguyệt Ảnh Lang CHƯA có trong game** và KHÔNG nằm trong sáu sói của `COT_TRUYEN` 6.1 — coi là trùng lặp nguồn, KHÔNG phải quái mới cần thêm. (3) **Lang Lĩnh** (x470 / y818) ở rất xa Lang Hoang (x313 / y256) — "điểm đến phụ" chỉ nên hiểu là **tham chiếu lore** (lang con bị bắt từ Lang Lĩnh), KHÔNG phải vị trí trong cùng bản đồ.

---

## 4. Chương 7 — Triều Khư (Luyện Hư, dã sử → chân tướng: mộ rồng, phong ấn thở)

Bản đồ mới `trieu_khu` (COT_TRUYEN mục 6.3): đáy **Vĩnh Triều Hải** lộ ra khi triều rút; trạm an toàn `Bến Vong Xuyên` (bến đò Lão Đò), `wildName` **Triều Khư**. Nền: bãi ngập, đá rêu, mái điện chìm, sương mặn. Lớp sự thật **dã sử → chân tướng**: dân chài kể đêm triều rút lộ phố cổ; Quy tộc nhớ ngày đất sụp; phong ấn "thở" — Linh giới hút linh khí qua cửa (là luân hồi). Bảng dưới gom nguyên liệu VKTT theo loại; "dùng cho" ghi bước nhiệm vụ / chặn đường gợi ý.

| Loại | Tên (Việt) | Khoá nguồn | id | Tóm tắt | Dùng cho |
| --- | --- | --- | --- | --- | --- |
| Địa danh | Vĩnh Triều Hải | `site/data/dia-danh.json` | `bien:0` (chỉ số mảng 1060) | Biển lớn (`loai=bien`, `the_luc=minh`) — đáy lộ ra khi triều rút, là Triều Khư. | `wildName`; vùng hoang chính chương 7. |
| Địa danh | Bến Vong Xuyên | `shared/src/npcs.ts` + Hoàng Tuyền (tên đã có) | — | Trạm an toàn là bến đò Lão Đò, tên có sẵn trong Hoàng Tuyền (COT_TRUYEN 6.3). | `townName`; NPC Lão Đò, dân chài. |
| Quái thường | Thủy Thi | `/content/enemies/ta_vat/chung.yaml` (tên tệp, không phải loại quái) | `enemy.thuy_thi` | Thây nước (`canh_gioi` 1, `loai=yeu_thu`, hệ âm, tag `ta_vat`) — xác chết đuối ngâm lâu dưới đáy hồ, trương phềnh, kéo người xuống bùn. | Quái thường tầng thấp Triều Khư (theo COT_TRUYEN 6.3). |
| Trùm chương | Giao Hoàng | `/content/enemies/thu_bao/chung.yaml` (tên tệp) | `enemy.giao_hoang` | Nguồn: vua của Giao tộc (`canh_gioi` 5, `muc=boss`, hệ thủy + băng), nằm dưới hồ BĂNG sâu nhất **Hàn Giao Lĩnh**; ngực có mảng vảy cổ xám đá, Giao tộc gọi là vảy của tổ tiên rồng. | Trùm chương 7 (theo COT_TRUYEN mục 5 dòng 88 và mục 6.3 dòng 135; việc đặt ở Triều Khư / "canh mộ rồng" là cách đặt của Tiên Giới, nguồn không nói); neo bộ chiêu trùm. |
| Trùm sinh sẵn | Trầm Uyên Lão Giao | `/content/enemies/yeu_thu/canh_gioi_cao.yaml` (tên tệp) | `enemy.tram_uyen_lao_giao` | Nguồn: giao già đã mọc đủ sừng mà chưa chịu hóa rồng (`canh_gioi` 5, hệ thủy + băng), nằm dưới vực sâu canh một cửa đá khắc chữ cổ; KHÔNG có `muc=boss`, nguồn không nói Triều Khư. | Trùm sinh sẵn giữa bản đồ (theo COT_TRUYEN 6.3, dòng 135). |
| Trùm sinh sẵn | Long Huyết Giao Vương | `/content/enemies/yeu_thu/canh_gioi_cao.yaml` (tên tệp) | `enemy.long_huyet_giao_vuong` | Nguồn: vương giao còn một dòng long huyết, đầu nhú hai mầm sừng (`canh_gioi` 5, `muc=boss`, hệ thủy + băng); giữ luật cổ của Giao tộc **dưới đáy Vĩnh Triều Hải**, giao nào phạm luật đều bị nó nuốt — con DUY NHẤT trong ba con mà nguồn đặt đúng ở Vĩnh Triều Hải. | Trùm sinh sẵn giữa bản đồ (theo COT_TRUYEN 6.3, dòng 135). |
| Tinh anh | Trấn Uyên Giao | `/content/enemies/yeu_thu/canh_gioi_cao.yaml` (tên tệp) | `enemy.tran_uyen_giao` | Nguồn: giao canh cửa vực nối xuống đáy Vĩnh Triều Hải, sừng đã mọc nhánh (`canh_gioi` 4, `muc=tinh_anh`, hệ băng + thủy, `dia_hinh` hồ nước / yêu vực); nó chỉ hỏi một câu, ai trả lời sai thì thành băng. | Tinh anh canh cửa xuống Triều Khư (gợi ý của Tiên Giới: nguồn đặt nó ở cửa vực, không nói bản đồ); bậc 4 thấp hơn ba giao trùm, hợp làm chặn đường trước trùm. |
| Trùm sự kiện | Ngũ Tổ Tàn Trận | `/content/enemies/thu_bao/chung.yaml` (tên tệp) | `enemy.ngu_to_tan_tran` | Nguồn: trận nhãn còn sót của đại trận Ngũ Tổ dựng trên Trung Châu, nằm dưới đáy Vĩnh Triều, chỉ lộ ra đêm triều rút; năm pho tượng đồng mang năm sắc áo tổ sư, cử động cùng một nhịp (`canh_gioi` 5, `muc=boss`, hệ kim + lôi, `dia_hinh` di tích). Chỉ gặp qua sự kiện `ev.bien_trieu_khu` (dòng dưới). | Nối Ngũ Tổ với chương 9 (Kiếm Trạch, Ngũ Tổ Tàn Trận); KHÔNG phải trùm chương 7. |
| NPC | Lão Đò (Thích Không) | `/content/npc/xuyen_kiep.yaml` | `npc.lao_do` | Người chèo đò trên sông Vong Xuyên; hỏi "Đời vừa rồi, có ai đáng nhớ không?"; chân tướng: là Thích Không, một trong Ngũ Tổ, kẻ đã khoá cửa (lời "Cánh cửa ấy do chính tay ta khóa" ở nguồn chỉ hiện từ `tu_kiep` 9, `meta_flag: lore.ngu_to`). | Bến Vong Xuyên; kết chương thừa nhận mình khoá cửa (theo COT_TRUYEN; nguồn mở ở kiếp 9). |
| Lore (da_su) | Đêm triều rút | `/content/world/lore.yaml` | `lore.trung_chau_trieu_khu` | Dân chài kể đêm triều rút, phố cổ đáy biển lộ ra (đã liệt ở mục 1). | Bước mở chương; dân chài kể. |
| Lore (da_su) | Rùa già nhớ đất | `/content/world/lore.yaml` | `lore.trung_chau_quy_nho` | Quy tộc nhớ ngày đất sụp, rạn từ giữa ra đúng chỗ dưới cánh cửa treo trên trời (đã liệt ở mục 1). | Gặp Quy tộc nhớ ngày đất sụp; manh mối phong ấn. |
| Lore (chan_tuong) | Phong ấn thở | `/content/world/lore.yaml` | `lore.trung_chau_tho` | Chân tướng: phong ấn "thở" — Linh giới hút linh khí qua cửa; cửa đóng rồi hồn không lên được (là luân hồi) (đã liệt ở mục 1). | Chân tướng chương; nối với bản chất luân hồi của Tiên Giới. |
| Sự kiện | Đêm Triều Khư | `/content/encounters/di_bao.yaml` | `ev.bien_trieu_khu` | Nửa đêm biển rút xa tới mất bóng, thuyền mắc giữa bãi bùn; dưới trăng lộ mái điện Trung Châu khắc dấu ấn vuông, quanh đó **năm pho tượng đồng mặc năm sắc áo tổ sư** (nối Ngũ Tổ). `weight` 0 (KHÔNG vào vòng bốc ngẫu nhiên thường). Chọn "Xuống mái điện" đòi `canh_gioi >= 5` + biết `lore.trung_chau_trieu_khu`, đánh `enemy.ngu_to_tan_tran` (Ngũ Tổ Tàn Trận, trùm), 7 % rơi `item.phong_thien_an`; chọn "ở trên thuyền nhìn xuống" cho `lore.trung_chau_trieu_khu`. | Chặn đường / khám phá phố cổ đáy biển; nối Ngũ Tổ. |
| Sự kiện | Triều rút giữa biển | `/content/encounters/vuot_bien.yaml` | `ev.bien_trieu_rut` | Nửa đêm nước rút nhanh lạ thường, thuyền mắc trên bãi đá trồi lên giữa biển, quanh đó mảnh ngói xanh, chân cột gãy; chấp sự: "Một canh giờ nữa nước lên." `weight` 0 (không vào vòng bốc thường). | Chặn đường / không khí triều rút. |
| Sự kiện | Hồ cạn lộ điện | `/content/encounters/hoang_da/ho_nuoc.yaml` | `ev.hd_ho_dien_trieu_khu` | Hồ cạn lộ mái ngói lưu ly xanh và cổng đá khắc tên một tông môn không sách nào chép (`canh_gioi` [4, 5], `cap_viec` 4). Chọn "Vào điện" (kiểm `than_thuc`) thưởng có linh dược (`add_item {linh_duoc}`); chọn "Đứng ngoài cổng, chép chữ trên bia" cho `lore.trung_chau_tho` (+`dao_tam` 2, +`tu_vi` 0,3). | Mối nối thật tới lore chân tướng `lore.trung_chau_tho`; việc phụ khám phá điện chìm (phần thưởng linh dược). |
| Sự kiện | Rồng nhỏ mắc cạn | `/content/encounters/ngu_linh/than_thu.yaml` | `ev.nl_than_rong_mac_can` | HỒ cạn trơ đáy (`dia_hinh=ho_nuoc`, `noi=hoang_da`, `canh_gioi` [3, 5]): con rồng không sừng dài chừng sải tay, vảy lam bong từng mảng, bị ngư ông cùng dân chài cầm đinh ba vây, chờ lái buôn nước Thịnh trả giá; người chơi chọn trả 150 linh thạch mua hoặc khuyên dân chài thả (kiểm `dao_tam`), rồi đưa nó tới đầm. Sự kiện KHÔNG có mộ rồng hay Giao Hoàng. | Dã sử Giao tộc; liên hệ "mộ rồng" chỉ là GỢI Ý của Tiên Giới (nguồn không nói). |
| Sự kiện | Bia đá Vọng Hải | `/content/encounters/chuyen_xua.yaml` | `ev.cx_bia_vong_hai` | Mỏm đá cuối địa danh có tấm bia quay mặt ra biển, chữ bị muối ăn mất quá nửa (tags: `noi=thanh_tri`, `quoc_gia=ung`, `dac_trung`: lang_chai, ben_do, `tinh_chat`: ky_van; `canh_gioi` [0, 5]). Hiện khi CHƯA biết `lore.trung_chau_chim` HOẶC ĐÃ biết `lore.trung_chau_tho` (`requires.any`); chọn "Đọc mặt sau bia" đòi biết `lore.trung_chau_tho`. | Manh mối chữ khắc / nối lore chương 7. |

> Gợi ý mạch chương 7 (theo COT_TRUYEN 6.3): vào Bến Vong Xuyên → nghe dân chài kể đêm triều rút (`lore.trung_chau_trieu_khu`) → theo Minh Độ xuống bia dưới đáy → gặp Quy tộc nhớ ngày đất sụp (`lore.trung_chau_quy_nho`) → thấy mộ rồng, Giao canh (**gợi ý của Tiên Giới theo COT_TRUYEN 6.3**; nguồn không có mộ rồng, `ev.nl_than_rong_mac_can` chỉ là một con rồng nhỏ mắc cạn ở hồ cạn) → **chân tướng**: phong ấn "thở" (`lore.trung_chau_tho`); kết chương: Lão Đò thừa nhận mình là người đã khoá cửa.

> **Chú giải cho D / E:** (1) **Giao Hoàng** (`canh_gioi` 5 = Hóa Thần theo thang nguồn) là trùm chương; game xếp chương 7 ở bậc **Luyện Hư** (COT_TRUYEN 6.3) — Dev A / D điều chỉnh `reqRealm` cho khớp cảnh giới bản đồ khi đưa vào game, KHÔNG lấy nguyên bậc nguồn. (2) **Bến Vong Xuyên** là tên trạm an toàn đã có trong Hoàng Tuyền (game), KHÔNG phải địa danh VKTT mới — chỉ dùng làm `townName`. (3) **Quy tộc** KHÔNG có NPC riêng trong nguồn chương 7 (chỉ nhắc qua `lore.trung_chau_quy_nho`); "gặp Quy tộc" là gợi ý E đặt NPC gốc Tiên Giới theo Từ điển, KHÔNG phải NPC VKTT có sẵn.

---

## Trạng thái và bước tiếp

- **Đã xong (đợt 1-3):** mục 1 (toàn bộ 24 mẩu lore.yaml, gắn chương + ba lớp); mục 2 (chương 6 Huyết Lương); **mục 3 (chương 5 Lang Hoang)**; **mục 4 (chương 7 Triều Khư)**.
- **Lượt sau:** bảng chương 8 (U Hồn Điện), rồi 9-10 (Kiếm Trạch, Thiên Môn Hạ) — mỗi chương một bảng loại/tên/khoá/tóm tắt/dùng cho như mục 2.
- **Ràng buộc:** tài liệu tham khảo, KHÔNG đổi game; KHÔNG chữ Hán; KHÔNG tên game khác (`FOREIGN_NAMES`); tông môn nguồn chỉ làm NPC / địa danh trong truyện, KHÔNG thay tên tông môn người chơi lập.
