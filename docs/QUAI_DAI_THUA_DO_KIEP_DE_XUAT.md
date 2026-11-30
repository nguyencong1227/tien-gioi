# Quái, trùm, đồ và chiêu đề xuất cho chương 9-10 (Kiếm Trạch, Thiên Môn Hạ)

> Lát 0-A của issue **#1703** [75-D3/E4] (mục 75, đợt 3): **chỉ tài liệu**, chưa có dòng dữ liệu nào. Dev A viết thay Dev D / E (Ornith đang tắt), theo khuôn của `docs/QUAI_LUYEN_HU_HOP_THE_DE_XUAT.md` (chương 7-8, #1664) và `docs/QUAI_HOA_THAN_DE_XUAT.md` (chương 5-6). Giai đoạn 2 (dữ liệu) làm theo lát ở mục 7, mỗi lát một PR; B vẽ hình trước theo id ở đây (như Hạt tộc / Giao).
> Nguồn: chỉ bản sao `~/TT/van-kiep-tu-tien-clone` (`site/assets/content-ClG6Ha-i.json`, bản tiếng Việt, KHÔNG dùng `content-zh-*`, không `ten_han`): `/content/enemies/tu_si/khoi_loi.yaml`, `/content/enemies/ta_vat/chung.yaml`, `/content/enemies/tinh_quai/chung.yaml`, `/content/enemies/thu_bao/chung.yaml`, `/content/enemies/yeu_thu/canh_gioi_cao.yaml`, `/content/items/luyen_che/khoi_loi.yaml`, `/content/items/ngu_linh/lieu_khoi.yaml`, `/content/items/yeu_tai/*`, `/content/items/phap_khi/he_am.yaml`. Khi nhập mỗi mẩu một dòng ở `docs/NGUON_NOI_DUNG.md` mục 3 (`du_lieu`).
> **Trạng thái: bản 1.** Mọi SỐ là điểm khởi đầu theo KHUNG (hiệu chỉnh bằng `huntRate` / `huntFight` ở lát A / lát D); id là DỰ KIẾN (B đọc để vẽ trước, đổi id thì A báo).

## 1. Quy ước bậc (giống chương 7-8, thêm hai chỗ khác)

- Nguồn dừng ở `canh_gioi` **5**: mọi trùm chương 9-10 (Ngũ Tổ Tàn Trận, Vạn Kiếm Oán Hồn, Đoạn Thiên Chiến Hồn, Hổ Hoàng Tàn Hồn, Tàn Bằng Lão Tổ) đều `canh_gioi` 5, còn quái thường 2-4. Tiên Giới đặt **cả bản đồ ở một bậc**: Kiếm Trạch = **Đại Thừa (`MONSTER_REALM` 8)**, Thiên Môn Hạ = **Độ Kiếp (9)**. Giữ TÊN, hệ, chiêu và nét kể; SỐ theo vai ở bậc của bản đồ (KHUNG mục 4.1).
- Khung đã có tới bậc 9 (không cần mở khung): `SKILL_MULT_CAP[8]` = hit 4,8 / total 10, `[9]` = 5,0 / 11 (`skill-violations.ts`); `AMBUSH_FOE_LEVEL_CAP[8]` = 30, `[9]` = 33; bảng tu vi / Linh thạch mỗi phút săn của chặn đường phủ đủ 34 bậc từ #1697.
- Quái nguồn đánh dấu `muc: tinh_anh` (Âm Tướng) KHÔNG nhân đôi với `systems/elite.ts`: chỉ chọn hệ số vai cao hơn. Quái nguồn `muc: boss` nhưng là thống lĩnh thường gặp (Cổ Chiến Khôi Lỗi) vào bản đồ như quái thường nặng (vai Dày, hệ số cao), không tính vào trần trùm.
- **Hai khác biệt so với chương 7-8:** (a) nguồn **không có công pháp `canh_gioi` 6 trở lên**, nên chiêu Đại Thừa / Độ Kiếp đều là chiêu GỐC Tiên Giới (như Hợp Thể, mục 5.2); (b) đỉnh của `REALMS` là Độ Kiếp (`isPeak`): không có đột phá tiếp, nên sau chương 10 thanh tu vi chỉ để tích (kinh tế ở lát 0-C).

## 2. Số liệu theo vai (trích KHUNG mục 4.1)

| Vai (mẫu Nguyên Anh) | Đại Thừa: máu / công / tu vi / cấp | Độ Kiếp: máu / công / tu vi / cấp |
| --- | --- | --- |
| Gồng lao (Hàn Lang) | 43.583 / 2.392 / 1.710.720 / 28 | 76.490 / 4.093 / 10.264.320 / 31 |
| Bắn đạn (Phong Nha) | 42.080 / 2.800 / 1.969.920 / 29 | 73.852 / 4.790 / 11.819.520 / 32 |
| Dày, đập đất (Cốt Tượng) | 177.337 / 1.114 / 3.343.680 / 29 | 311.233 / 1.907 / 20.062.080 / 32 |
| Đòn nặng + độc (Độc Tước) | 70.634 / 4.639 / 3.576.960 / 30 | 123.966 / 7.937 / 21.461.760 / 33 |
| Trùm (Thiên Hàn Vương) | 1.232.339 / 2.175 / 49.766.400 / 33 | 2.162.809 / 3.721 / 298.598.400 / 36 |

Giữ `attackCd`, `speed` (<= ~200), `radius`, `aggro` theo mẫu cùng vai (`han_lang`, `phong_nha`, `cot_tuong`, `doc_tuoc`, `thien_han_vuong`). Cấp quái Độ Kiếp (31-36) cao hơn mọi bản đồ trước: kiểm `killExp` theo cấp ở lát 10-A.

## 3. Kiếm Trạch (bản đồ `kiem_trach`, chương 9; 62 quái thường + 4 trùm sinh sẵn = 66 ở `monsterCap`)

`minDanger` tăng CÙNG `exp` của vai (luật như `trieu-khu-quai.test.ts`). Hệ ghi theo `he` của nguồn (`MonsterKind.element`: chiêu người chơi lên quái nhân khắc x1,3 / bị khắc x0,8). Khôi lỗi: kim (thêm lôi ở thống lĩnh); âm binh: kim + âm.

| id dự kiến | Tên (nguồn) | Hệ | Vai | Cấp | `minDanger` | Số | Nét chiến đấu (từ chiêu nguồn) | Khoá nguồn |
| --- | --- | --- | --- | ---: | ---: | ---: | --- | --- |
| `am_binh` | Âm Binh | kim + âm | Gồng lao x0,85 (đàn đông) | 28 | 0,15 | 12 | Âm Quá Thủ, **Âm Phong** (đạn toả ngắn); đi thành hàng, bước đều | `enemy.am_binh` |
| `co_chien_khoi_binh` | Cổ Chiến Khôi Binh | kim | Gồng lao x0,9 (đàn đông) | 28 | 0,25 | 14 | Cổ Chiến Trảm, **Phá Quân Kích**, **Thiết Bích Thủ** (hộ thể giảm sát thương ngắn, `ho_the` 0,3); "nghe tiếng người là xếp hàng nghênh địch" | `enemy.co_chien_khoi_binh` |
| `kiem_linh` | Kiếm Linh | kim | Bắn đạn x1,0 | 29 | 0,40 | 14 | **Tàn Kiếm Trảm**, **Kiếm Khí Tung Hoành** (đạn kiếm toả), **Vạn Kiếm Quy Tông** (vòng kiếm báo trước dài); kiếm tự rút khỏi đất, ra chiêu y người cầm năm xưa | `enemy.kiem_linh` |
| `thiet_giap_am_binh` | Thiết Giáp Âm Binh | kim + âm | Dày x0,95 | 29 | 0,55 | 10 | Âm Quá Thủ, Âm Sát Trảm, Âm Phong; "chém thủng giáp, khói lại tụ về chỗ cũ" (giáp dày) | `enemy.thiet_giap_am_binh` |
| `am_tuong` | Âm Tướng | kim + âm | Đòn nặng x0,95 | 30 | 0,70 | 6 | **Âm Sát Trảm** (đòn nặng: gồng rồi chém), **Nhiếp Hồn** (khống chế ngắn); nguồn là tinh anh nên hệ số vai cao hơn, KHÔNG nhân đôi tinh anh | `enemy.am_tuong` |
| `co_chien_khoi_loi` | Cổ Chiến Khôi Lỗi | kim + lôi | Dày x1,2 (canh ải) | 29 | 0,85 | 6 | Cổ Chiến Trảm, Phá Quân Kích, **Liên Quân Trận**, **Đoạn Thiên Nhất Kích** (đòn nặng báo trước dài); giáp đá; ở yên canh lối (`aggro` thấp): "nó coi mọi kẻ tới gần là quân địch" | `enemy.co_chien_khoi_loi` |

**Thứ tự `minDanger` THEO `exp` (sửa 30/11 sau review của B ở #1705):** luật của `trieu-khu-quai.test.ts` là `minDanger` tăng NGHIÊM NGẶT cùng `exp`, và `exp` = tu vi của vai x hệ số vai (dung sai 2 %). Số khởi đầu ở Đại Thừa (vai: Gồng lao 1.710.720, Bắn đạn 1.969.920, Dày 3.343.680, Đòn nặng 3.576.960): Âm Binh 1.454.112 < Cổ Chiến Khôi Binh 1.539.648 < Kiếm Linh 1.969.920 < Thiết Giáp Âm Binh 3.176.496 < Âm Tướng 3.398.112 < Cổ Chiến Khôi Lỗi 4.012.416, nên `minDanger` 0,15 / 0,25 / 0,40 / 0,55 / 0,70 / 0,85 theo đúng thứ tự đó (bản đầu đặt hai loài gồng lao ngược).

**Trùm sinh sẵn (4, <= 6 mỗi bản đồ, mục 56):**

| id dự kiến | Tên | Vai / số | Bộ chiêu (mô tả; soạn `bosses.ts`, mục 42) | Nguồn |
| --- | --- | --- | --- | --- |
| `ngu_to_tan_tran` | **Ngũ Tổ Tàn Trận** (trùm chương 9) | Trùm: 1.232.339 / 2.175 / 49.766.400 / cấp 33, kim + lôi | trận nhiều pha: **năm pho tượng đồng năm sắc cử động cùng một nhịp**. Giai đoạn 1: Cổ Chiến Trảm + **Liên Quân Trận** (triệu hồi hai khôi binh, bộ chiêu có `summon`); giai đoạn 2 (tên chiêu theo id nguồn `ngu_hanh_phong_an` / `ngu_loi`): **Ngũ Hành Phong Ấn** (vùng đổi sắc theo nhịp, đứng sai sắc thì bị phong, báo trước dài) + **Ngũ Lôi** (năm tia theo thứ tự); giai đoạn 3 (dưới 30 % máu): cuồng nộ gom cả hai. Đội 3-4 người; gần như không thể solo | `enemy.ngu_to_tan_tran` |
| `van_kiem_oan_hon` | **Vạn Kiếm Oán Hồn** (trùm lớn, ~60 % trùm chương) | máu x0,6, công x0,9, tu vi x0,6; hệ kim + băng | Kiếm Khí Tung Hoành, Vạn Kiếm Quy Tông, **Vạn Kiếm Tàng Hồn** (khiên: hình `buff`, nhận ít sát thương trong thời gian ngắn), **Oán Niệm Triền Thân** (làm chậm + khống chế ngắn); "đi tới đâu mặt đầm đóng băng tới đó" (vùng băng làm chậm) | `enemy.van_kiem_oan_hon` |
| `doan_thien_chien_hon` | **Đoạn Thiên Chiến Hồn** (trùm vừa, ~50 %) | máu x0,5, công x0,9, tu vi x0,5; hệ kim + lôi | Âm Sát Trảm, **Chiến Kỳ Quyển Vân** (vòng quét), Đoạn Thiên Nhất Kích, **U Minh Trấn Hồn** (khống chế ngắn); giai đoạn 2 cuồng bạo; "lá cờ rách lại phần phật, quân âm dưới đài nghe tiếng cờ thì đứng dậy" (nguồn có `bay` Cửu U Quỷ Tốt: KHÔNG làm quái đi kèm riêng, mục 8 câu 4) | `enemy.doan_thien_chien_hon` |
| `co_chien_khoi_tuong` | **Cổ Chiến Khôi Tướng** (trùm nhỏ, ~35 %) | máu x0,35, công x0,85, tu vi x0,35; hệ kim | Cổ Chiến Trảm, Phá Quân Kích, Liên Quân Trận; một giai đoạn; "đếm quân dưới trướng mỗi sáng, thiếu một con là đi tìm" | `enemy.co_chien_khoi_tuong` |

## 4. Thiên Môn Hạ (bản đồ `thien_mon_ha`, chương 10; 62 quái thường + 3 trùm sinh sẵn = 65)

Nguồn KHÔNG có quái Độ Kiếp riêng. Theo `COT_TRUYEN.md` mục 6.6: quái thường gom "tàn ảnh" từ các bản đồ trước (hình dựng từ khung quái cũ nhuộm xám băng, ảnh tạm là bí danh tới khung có sẵn) + 1-2 loài mới. Tàn ảnh là loài RIÊNG có chỉ số Độ Kiếp (không dùng lại loài cũ, vì chỉ số gắn với `kind`).

| id dự kiến | Tên | Hệ | Vai | Cấp | `minDanger` | Số | Nét chiến đấu | Nguồn |
| --- | --- | --- | --- | ---: | ---: | ---: | --- | --- |
| `tan_anh_am_binh` | Tàn Ảnh Âm Binh | âm | Gồng lao x0,85 (đàn) | 31 | 0,15 | 14 | như Âm Binh, chậm hơn, mờ như khói | `enemy.am_binh` |
| `tan_anh_giao` | Tàn Ảnh Giao | băng + thủy | Gồng lao x1,0 | 31 | 0,30 | 12 | Thổ Tức (nón băng, làm chậm) + cắn; "bóng của Giao tộc bị khoá dưới cửa" | `enemy.han_giao_au` |
| `tan_anh_lang` | Tàn Ảnh Lang | âm | Bắn đạn x1,0 | 32 | 0,45 | 12 | đạn toả theo nét Hắc Phong Lang | `enemy.hac_phong_lang` |
| `hao_quang_linh` | Hào Quang Linh (tên gốc, chờ Từ điển) | quang (dùng hệ có sẵn gần nhất) | Bắn đạn x1,1 | 32 | 0,60 | 6 | đạn sáng báo trước dài, vòng hào quang quanh cửa (vòng vẽ ở chân cửa, KHÔNG cần đặt loài này sâu nhất: thứ tự sâu / nông theo `exp`, xem ghi chú dưới bảng) | nhân vật gốc Tiên Giới (mục 6.6: "hào quang") |
| `xich_anh_thu` | Xích Ảnh Thủ (tên gốc, chờ Từ điển) | âm | Dày x1,0 | 32 | 0,72 | 10 | dây xích của phong ấn thành người: khống chế ngắn (kéo người chơi về phía nó chỉ khi quái có sẵn hình kéo; chưa có thì thay bằng làm chậm); ở yên canh lối | nhân vật gốc Tiên Giới (mục 6.6: "dây xích của phong ấn") |
| `tan_anh_hat` | Tàn Ảnh Hạt | âm + độc | Đòn nặng x1,0 | 33 | 0,85 | 8 | đòn nặng + độc (Độc Tước) | `enemy.huyet_vi_hat` |

**Thứ tự `minDanger` THEO `exp` (như trên; Độ Kiếp: Gồng lao 10.264.320, Bắn đạn 11.819.520, Dày 20.062.080, Đòn nặng 21.461.760):** Tàn Ảnh Âm Binh 8.724.672 < Tàn Ảnh Giao 10.264.320 < Tàn Ảnh Lang 11.819.520 < Hào Quang Linh 13.001.472 < Xích Ảnh Thủ 20.062.080 < Tàn Ảnh Hạt 21.461.760, nên `minDanger` 0,15 / 0,30 / 0,45 / 0,60 / 0,72 / 0,85. Muốn Hào Quang Linh SÂU nhất thì phải đổi vai (vd Dày x1,1 = 22.068.288) chứ không chỉ đổi cột: chọn giữ vai Bắn đạn (đạn sáng né được) và để Tàn Ảnh Hạt sâu nhất.

**Trùm sinh sẵn (3):**

| id dự kiến | Tên | Vai / số | Bộ chiêu | Nguồn |
| --- | --- | --- | --- | --- |
| `tan_hon_yeu_hoang` | **Tàn hồn Yêu Hoàng** (trùm chương 10) | Trùm: 2.162.809 / 3.721 / 298.598.400 / cấp 36 | NHÂN VẬT GỐC (nguồn chỉ nhắc, không có quái): Dev E / A viết thoại theo mục 6.6 và 8 (ba lựa chọn). Giai đoạn 1: **Yêu Hoàng Lâm Thế** (tên chiêu pháp khí nguồn `Yêu Hoàng Phiên`, hệ kim + hỏa), **Thiên Môn Áp Đỉnh** (vòng cả bãi); giai đoạn 2: gọi hồn hai trùm cũ (hình ảnh, không thêm quái); giai đoạn 3 (dưới 30 %): cuồng nộ + hồi máu cắt được bằng đánh thường (khung hồi máu trùm, #1629). Đội 3-4 người; nơi chọn ba lựa chọn cuối (mục 8 của `COT_TRUYEN.md`) | `/content/items/phap_khi/toc_yeu.yaml` (chiêu `Yêu Hoàng Lâm Thế`), `/content/world/lore.yaml` (`Ngũ Tổ chém Yêu Hoàng`) |
| `ho_hoang_tan_hon` | **Hổ Hoàng Tàn Hồn** (trùm lớn, ~60 %) | máu x0,6, công x0,9, tu vi x0,6; hệ hỏa + kim | **Bạch Hổ Liệt Sát** (đòn nặng), **Minh Hỏa Phần Hồn** (vùng cháy), **Hổ Uy Áp** (khống chế ngắn), **Thôn Hồn Bổ Thân** (nghi là chiêu hồi: kiểm ở lát 10-A, hồi thì theo khung hồi máu trùm #1629); đặc tính Niết Bàn (sống lại một lần ở 20 % máu) + cuồng bạo | `enemy.ho_hoang_tan_hon` |
| `tan_bang_lao_to` | **Tàn Bằng Lão Tổ** (trùm vừa, ~45 %) | máu x0,45, công x0,9, tu vi x0,45 (nguồn có hệ số sức 1,31); hệ phong + băng | **Phủ Điểu** (lao xuống), **Băng Tuyết Vũ**, **Băng Phong Nhận**, **Yêu Huyết Tái Sinh** (HỒI MÁU), **Hàn Vũ Tiễn**; "một cánh gãy từ trận Đoạn Thiên chưa liền" | `enemy.tan_bang_lao_to` |

## 5. Vật phẩm rơi và chiêu

### 5.1. Nguyên liệu và vật phẩm cốt truyện (đề xuất 5 + 1 mỗi chương, mỗi món có ít nhất một công thức / nhiệm vụ dùng tới)

| id dự kiến | Tên (nguồn) | Rơi từ | Dùng cho |
| --- | --- | --- | --- |
| `tan_kiem_y` | Tàn Kiếm Ý | Kiếm Linh (chắc), Vạn Kiếm Oán Hồn (x4) | kiếm VIII, nhiệm vụ "nhặt kiếm gãy" |
| `co_khoi_tan_giap` | Cổ Khôi Tàn Giáp | Cổ Chiến Khôi Binh / Tướng, Ngũ Tổ Tàn Trận (x2) | bào VIII |
| `co_khoi_hach` | Cổ Khôi Hạch | Cổ Chiến Khôi Lỗi, Ngũ Tổ Tàn Trận | phù VIII, pháp bảo |
| `hon_nguyen_kim_tuy` | Hỗn Nguyên Kim Tủy | Cổ Chiến Khôi Lỗi (40 %), Tướng (15 %) | kiếm VIII (món đắt) |
| `am_binh_lenh` | Âm Binh Lệnh | Âm Tướng (chắc) | phù VIII, việc phụ lính tuần |
| `manh_tan_bia_kiem_trach` | Mảnh tàn bia Kiếm Trạch (tên gốc, chốt ở lát 9-C; vật phẩm cốt truyện như `manh_bia_chan_cua`) | Vạn Kiếm Oán Hồn / Ngũ Tổ Tàn Trận (rơi chắc, KHÔNG bán được) | nhiệm vụ "đọc tàn bia" (chân tướng thứ hai) |

Vật phẩm Độ Kiếp (5 + 1) chốt ở lát 10-B: lấy từ `roi` của Hổ Hoàng Tàn Hồn / Tàn Bằng Lão Tổ trong nguồn và vật phẩm gốc (mảnh xích phong ấn, mảnh hào quang). Móc "mũi kiếm gãy ở chương 2 khớp chuôi kiếm ở chương 9" đã có lời thoại NPC ở chương 2 (`moc-truyen.test.ts`): chương 9 chỉ cần nhắc lại, không cần vật phẩm mới.

### 5.2. Sách chiêu và chiêu GỐC Đại Thừa / Độ Kiếp

- Nguồn không có công pháp cho Đại Thừa và Độ Kiếp ⇒ **3-4 chiêu GỐC mỗi cảnh giới** (`skills-dai-thua.ts`, `skills-do-kiep.ts`; `reqRealm` 8 / 9, độ hiếm >= 3, khung hit 4,8 / total 10 và 5,0 / 11). Ý tưởng theo mạch truyện và hình thức đã có: **Đại Thừa** = kiếm (vòng kiếm Kiếm Trạch), khiên khôi lỗi (`shield`), vùng khoá âm binh (`zone` tê cóng), chiêu vận; **Độ Kiếp** = xích phong ấn (`displace` kéo), hào quang (vùng làm mù / giảm tầm), lôi kiếp (đòn nặng báo trước), hộ thể. Tên do Từ điển (lát 0-C) chốt; chiêu GỐC nên không cần dòng `chieu` ở `NGUON_NOI_DUNG.md`, nhưng thêm id vào `ORIGINAL_SKILL_IDS` (`client/src/credits.test.ts`).
- Luật cần nhớ: `book-drop-realm.test.ts` (`rarity >= 2` cần nơi rơi cùng bậc hoặc hơn một bậc: quái Kiếm Trạch là bậc 8, Thiên Môn Hạ bậc 9: đạt; thêm quái có rơi sách phải thêm dòng `MONSTER_REALM`); mỗi chiêu mới có icon (`gen-assets.mjs` bảng `BOOKS`) và vào `FX_CAST_SKILLS`; chiêu hình MỚI chạy `npm run e2e:chieu-moi` / `e2e:chieu-dau` / `e2e:chieu-vo-sac` theo hình.

### 5.3. Bộ VIII (Đại Thừa) và bộ IX (Độ Kiếp): CÙNG LÚC với quái

KHUNG mục 4.2: **bộ VIII** kiếm công 507, bào máu 6.512, phù mp 911 + tốc độ 28, `reqRealm` 8; **bộ IX** kiếm 868, bào 11.429, phù 1.368 + 28, `reqRealm` 9. Hài + ngọc bội theo khuôn bộ V-VII. Thợ rèn: một NPC ở Tiểu Phong Quan (bộ VIII) và một ở Bến Cuối (bộ IX), tên do lát 9-C / 10-C chốt theo Từ điển. Công thức mẫu bộ VIII: Kiếm = `tan_kiem_y` x12 + `hon_nguyen_kim_tuy` x2 + Linh thạch; Bào = `co_khoi_tan_giap` x20 + `am_binh_lenh` x6; Phù = `co_khoi_hach` x1 + `am_binh_lenh` x8 (tỉ lệ chốt ở lát 9-B). Cần icon + atlas (`npm run assets -w client`).

## 6. Vị trí trong bản đồ và ngân sách hiệu năng

- `monsterCap` đề xuất: Kiếm Trạch `{ co_chien_khoi_binh: 14, am_binh: 12, kiem_linh: 14, thiet_giap_am_binh: 10, am_tuong: 6, co_chien_khoi_loi: 6, co_chien_khoi_tuong: 1, doan_thien_chien_hon: 1, van_kiem_oan_hon: 1, ngu_to_tan_tran: 1 }` (tổng 66, trùm 4); Thiên Môn Hạ `{ tan_anh_am_binh: 14, tan_anh_giao: 12, tan_anh_lang: 12, xich_anh_thu: 10, tan_anh_hat: 8, hao_quang_linh: 6, tan_bang_lao_to: 1, ho_hoang_tan_hon: 1, tan_hon_yeu_hoang: 1 }` (tổng 65, trùm 3). Sửa HAI chỗ cho khớp: `monsterCap` trong `shared/maps/<id>.json` (`npm run map:build -w server -- <id>`) và trong `PROCEDURAL_MAPS` ở `shared/src/map.ts`.
- Bản đồ do B làm ở **#1701**; A đăng ký sau PR của B. Lát A..C có thể khai báo quái / đồ trước (CHƯA SINH: `monsterCap: {}`), như chương 5-8.
- **Ngân sách gói tải: #1702 CHẶN các lát dữ liệu lớn** (tổng JS 549,31 / 560 KiB): mỗi lát chạy `npm run build -w client && npm run check:budget` và dán số; không merge lát nào làm vượt trần, không nâng trần.
- Chạy `npm run bench -w server -- --multi` (tick < 10 ms; hiện tám bản đồ x 50 người TB 4,2 ms) khi cho sinh quái; trùm <= 6 mỗi bản đồ.
- Hình quái mới (12 loài thường + 7 trùm) đi gói atlas RIÊNG như Hóa Thần / Luyện Hư / Hợp Thể (atlas chính gần đầy: KHÔNG thêm khung), mỗi gói <= 256 KB.

## 7. Checklist giai đoạn 2 (làm theo thứ tự; PR nhỏ, một PR một lát; bảng việc ở #1703)

1. **Lát 0-B / 0-C (tài liệu + Từ điển + kinh tế):** `docs/KICH_BAN_CHUONG_9_10.md` (như `KICH_BAN_CHUONG_7_8.md`), tên mới vào `shared/src/glossary.ts` + `docs/TU_DIEN_TIEN_GIOI.md` (PR `shared/` riêng), kinh tế Đại Thừa / Độ Kiếp (`*-kinh-te.ts` như #1692).
2. **Lát 9-A (quái thường + trùm Kiếm Trạch, CHƯA SINH):** sáu loài + bốn trùm (`game.ts`, `MONSTER_REALM` 8, `DROP_TABLES`, `trieu-khu-quai.test.ts` bản tương đương, `bosses.ts` qua `bossViolations` + bot né hoàn hảo, `BOSS_PLAYER_STEP` bước 30 = `AMBUSH_FOE_LEVEL_CAP[8]`), `can-bang`.
3. **Lát 9-B:** nguyên liệu 5.1, bộ VIII + thợ rèn (cần NPC nên đi cùng 9-C nếu thợ rèn chưa có), 3-4 chiêu Đại Thừa. **Chiêu XONG ở lát 11-A (30/11, A):** ba chiêu Đại Thừa (`van_kiem_quy_phong` quạt kiếm, `khoi_loi_ho_phap` khiên, `am_binh_khoa_tran` vùng khóa) + ba chiêu Độ Kiếp (`xich_phong_an_toa` cone kéo, `hao_quang_chieu_the` vùng hào quang, `loi_kiep_giang_the` sấm đánh đất) trong `skills-dai-thua.ts` / `skills-do-kiep.ts`, toàn hình ĐÃ CÓ (không cần e2e hình mới), DPS 1,15-1,27 lần chỉ chém (thủ 0,95), sách rơi từ quái + trùm cùng bậc (quái thường 0,6-1,0 %, trùm nhỏ 20 %, trùm chương 25 % / 20 %), bìa sách theo hệ (dấu vẽ tay B vẽ sau).
4. **Lát 9-C:** NPC Tiểu Phong Quan + chuỗi chính `kiem_trach_*` nối từ `u_hon_dien_*` + việc phụ + móc truyện. **Lát 9-D:** đăng ký bản đồ (sau #1701), cho sinh quái (SAU 9-B), chặn đường Đại Thừa, đo tải (thứ tự như 7-D / 8-D: đăng ký TRƯỚC, sinh quái SAU). **ĐÃ LÀM:** đăng ký (#1718), sinh quái + trùm `monsterCap` 66 (lát 9-D, #1725), chặn đường Kiếm Trạch (lát 9-E: hai cảnh + bốn bầy bậc 28-30, 2 Âm Binh / Thiết Giáp Âm Binh / 3 Hắc Hổ / Huyết Ma Hộ Pháp, đo ở `chan-duong.ts`; Thiên Môn Hạ ở lát 10-D).
5. **Lát 10-A..10-D:** như 9-A..9-D cho Thiên Môn Hạ (tàn ảnh, bộ IX, chiêu Độ Kiếp, chuỗi `thien_mon_ha_*`). **Lát 10-E:** ba lựa chọn cuối (hợp đồng `shared/` riêng + `SoulStore` + server + test + audit).
6. Ghi nguồn (`NGUON_NOI_DUNG.md` mục 3), CREDITS (icon mới), CHANGELOG, cập nhật bảng việc `COT_TRUYEN.md` mục 9.

## 8. Câu hỏi mở (không chặn giai đoạn 2; mặc định đã chọn)

1. **Vị trí Ngũ Tổ Tàn Trận:** nguồn đặt "dưới đáy Vĩnh Triều, chỉ lộ ra đêm triều rút", còn `COT_TRUYEN.md` mục 5 / 6.5 đặt ở Kiếm Trạch. Mặc định: ở Kiếm Trạch (theo COT_TRUYEN), lời thoại kể là "trận nhãn thứ hai nổi lên khi nước rút" nối với chương 7.
2. **Đoạn Thiên Chiến Hồn:** không có trong danh sách quái của COT_TRUYEN 6.5. Mặc định: đưa vào làm trùm vừa của Kiếm Trạch (Kiếm Đài nằm ở bản đồ này); bỏ nếu cần giữ <= 3 trùm ở bản đồ đầu.
3. **Chiêu Đại Thừa / Độ Kiếp:** mặc định GỐC Tiên Giới (mục 5.2); cách khác: nâng công pháp nguồn `canh_gioi` 5 chưa dùng thành `reqRealm` 8 / 9 (cần số liệu `skills-dps` riêng).
4. **Bầy đi kèm trùm** (trường `bay` của nguồn cho Cổ Chiến Khôi Lỗi, Ngũ Tổ Tàn Trận, Đoạn Thiên Chiến Hồn): KHÔNG làm quái đi kèm riêng, giữ `monsterCap` thường; chỉ Ngũ Tổ Tàn Trận có chiêu triệu hồi trong bộ chiêu trùm.
5. **Tên gốc Tiên Giới cho Xích Ảnh Thủ / Hào Quang Linh / Tàn Ảnh ...:** để Từ điển chốt (lát 0-C); nếu trùng từ cấm của game khác thì đổi.
