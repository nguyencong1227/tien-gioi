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

---

## Trạng thái và bước tiếp

- **Đã xong lượt này (đợt 1):** mục 1 (toàn bộ 24 mẩu lore.yaml, gắn chương + ba lớp) và mục 2 (chương 6 Huyết Lương đầy đủ).
- **Lượt sau:** bảng chương 5 (Lang Hoang), 7 (Triều Khư), 8 (U Hồn Điện), rồi 9-10 (Kiếm Trạch, Thiên Môn Hạ) — mỗi chương một bảng loại/tên/khoá/tóm tắt/dùng cho như mục 2.
- **Ràng buộc:** tài liệu tham khảo, KHÔNG đổi game; KHÔNG chữ Hán; KHÔNG tên game khác (`FOREIGN_NAMES`); tông môn nguồn chỉ làm NPC / địa danh trong truyện, KHÔNG thay tên tông môn người chơi lập.
