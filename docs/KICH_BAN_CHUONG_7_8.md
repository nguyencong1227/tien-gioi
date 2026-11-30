# Kịch bản chương 7-8 (Triều Khư, U Hồn Điện)

> Lát 7-C / 8-C của issue **#1663** (mục 75 đợt 2, `docs/COT_TRUYEN.md` mục 6.3 và 6.4; checklist chung ở #1459). **Giai đoạn 1: chỉ tài liệu**, chưa có dòng dữ liệu nào. Dev A viết thay Dev E (Ornith đang tắt, 30/11/2026), theo khuôn `docs/KICH_BAN_CHUONG_5_6.md`. Giai đoạn 2 (nhập `quests*.ts`, `npcs.ts`, test) làm SAU, mỗi chương một PR (7-C rồi 8-C); người làm đọc mục 1 (số thật) và mục 6 (việc phải làm) trước.
> Nguồn: chỉ bản sao `~/TT/van-kiep-tu-tien-clone` (tiếng Việt, không `ten_han`). Mọi mẩu lấy từ nguồn ghi khoá ở cột "Nguồn"; khi nhập dữ liệu mỗi mẩu một dòng ở `docs/NGUON_NOI_DUNG.md` mục 3 (`su_kien` cho lore / encounter, `du_lieu` cho nhân vật). Nhân vật "GỐC Tiên Giới" có TÊN ĐỀ XUẤT: đổi được trước giai đoạn 2, cần dòng Từ điển.
> **Trạng thái (30/11/2026): bản 2 cho chương 7 (ĐÃ VÀO dữ liệu ở lát 7-C: năm NPC, ba nhiệm vụ chính, ba việc phụ, `manh_bia_vuc_sau`; test `trieu-khu-chuoi.test.ts`); chương 8 CŨNG bản 2 (ĐÃ VÀO dữ liệu ở lát 8-C: năm NPC, ba nhiệm vụ chính, ba việc phụ, `manh_bia_chan_cua`; test `u-hon-dien-chuoi.test.ts`).** Bản đồ `trieu_khu` / `u_hon_dien` đã đăng ký (#1673); quái + trùm (7-A, 8-A), nguyên liệu + bộ VI / VII + thợ rèn (7-B1, 8-B1), chiêu (7-B2, 8-B2) đã vào dữ liệu hoặc đang chờ merge; hai bản đồ vẫn `monsterCap: {}` (lát 7-A3 / 8-A3 cho sinh quái) và `chuoi-truyen.test.ts` còn đánh dấu `chuaCoTruyen`. Hai NPC đã có: `tho_ren_ben_vong_xuyen` (Hải Lão Thiết, Triều Khư) và `tho_ren_vong_quan` (Sa Lão Thiết, U Hồn Điện).

## 1. Ràng buộc kỹ thuật (số thật, đo từ mã ngày 30/11/2026)

**Mỗi chương ở MỘT cảnh giới riêng** (Luyện Hư = 6, Hợp Thể = 7), nên không dùng chung ngân sách như chương 5-6 (cùng Hóa Thần). Luật sàn / trần của `shared/src/kim-dan-world.test.ts` (thưởng MỘT lần, không `daily`; sàn 5 % thanh bậc nhận cho nhiệm vụ chính, 2 % cho việc phụ; trần 10 % tổng thanh cả cảnh giới cho chuỗi chính, 4 % cho việc phụ; nhiệm vụ tính vào cảnh giới của bước `reachRealm` cuối nếu có, không thì `minRealm`):

| Cảnh giới | Sơ kỳ (tier 0) | Trung kỳ (tier 1) | Hậu kỳ (tier 2) | Tổng thanh |
| --- | ---: | ---: | ---: | ---: |
| 6 Luyện Hư: thanh `expToNext(6, tier)` | 10.368.000 | 11.923.200 | 13.711.680 | 36.002.880 |
| sàn nhiệm vụ chính (5 %) | 518.400 | 596.160 | 685.584 | trần chuỗi chính **3.600.288** |
| sàn việc phụ (2 %) | 207.360 | 238.464 | 274.234 | trần việc phụ **1.440.115** |
| 7 Hợp Thể: thanh `expToNext(7, tier)` | 62.208.000 | 71.539.200 | 82.270.080 | 216.017.280 |
| sàn nhiệm vụ chính (5 %) | 3.110.400 | 3.576.960 | 4.113.504 | trần chuỗi chính **21.601.728** |
| sàn việc phụ (2 %) | 1.244.160 | 1.430.784 | 1.645.401 | trần việc phụ **8.640.691** |

Hệ quả (quyết định khung của kịch bản; đổi thì đổi trần ở test có chủ ý, kèm số đo ở `docs/CAN_BANG.md`):

1. **Ba nhiệm vụ chính mỗi chương** (như chương 5-6) và **ba việc phụ mỗi chương**. "~10 bước" của `COT_TRUYEN.md` hiểu là ~10 **nhịp truyện** nhồi vào các **bước** (`steps`, chạy TUẦN TỰ) của ba nhiệm vụ. Ngân sách còn rất rộng (chương 7: chuỗi 4,7 % / 10 %, việc phụ 2,3 % / 4 %; chương 8: 4,7 % / 10 %, 2,0 % / 4 %), nên đợt 3 thêm nhiệm vụ được mà không phải nâng trần.
2. **Nhiệm vụ nối** `uy_van_phong_chu.next` -> 7.1 và 7.3 `.next` -> 8.1: nhiệm vụ nối có bước `reachRealm` (6,0) / (7,0) để tính vào cảnh giới MỚI (giống `lang_hoang_vong_quan`: `reachRealm {5,0}`), thưởng bằng sàn 5 % thanh sơ kỳ của cảnh giới mới. Chương 6 hiện KHÔNG có `next`; giai đoạn 2 thêm `next` ở `uy_van_phong_chu` (test `uy-van-chuoi.test.ts` đổi theo).
3. **NPC phải đứng TRONG trạm** (`data-integrity.test.ts`: `inTown`, cách nhau > 64 px, không đè ô cản): trạm bán kính 5 ô = 160 px quanh `(2048, 3136)` ở cả hai bản đồ, mỗi chương tối đa 6 NPC. Mọi nhân vật gặp "dưới đáy / ngoài sa mạc" trong truyện thật ra ghé trạm. Chỗ đứng đã kiểm cho thợ rèn: (2178, 3166) ở cả hai bản đồ; các chỗ còn lại thử bằng `/tmp`-script kiểu `npc-spot.ts` (đo `inTown` + `isBlockedPx` với `PLAYER_RADIUS + 8`): (1918, 3166), (2048, 3226), (2138, 3196), (1958, 3196), (2048, 3076), (2168, 3096) đều hợp lệ ở Triều Khư.
4. **Không có cơ chế "lựa chọn"** (`QuestDef` không `choice`, không nhánh `next`): hai chương đều kết bằng cảnh chứng kiến / lời thú nhận, không lưu gì. Ba lựa chọn cuối truyện vẫn hoãn sang đợt 3 (`COT_TRUYEN.md` mục 8).
5. **Vật phẩm cốt truyện** (tối đa hai món mỗi chương): `material`, `sellPrice 0`, bị nhiệm vụ lấy đi lúc trả, rơi THẬT từ quái hợp bậc (`check:content`: "nguyên liệu chết"; test khả thi). Chương 7: `manh_bia_vuc_sau` (rơi từ Hải U Linh, Trầm Uyên Lão Giao). Chương 8: `manh_bia_chan_cua` (Hạt Hoàng Thủ Lăng rơi CHẮC, đội 3-4 người mỗi người một mảnh). Hai món đã nêu ở `QUAI_LUYEN_HU_HOP_THE_DE_XUAT.md` mục 5.1 (chưa vào `items.ts`: thêm ở giai đoạn 2); cần icon (`gen-assets.mjs`, `npm run assets -w client`).
6. **Cổng:** `uy_van_bac` ↔ `trieu_khu_nam`, `trieu_khu_bac` ↔ `u_hon_dien_nam` đã có và LUÔN mở; không khoá cổng bằng nhiệm vụ. U Hồn Điện chưa có cổng bắc (Kiếm Trạch, đợt 3).
7. **Quái ở mỗi bước kill phải sinh thật ở bản đồ đó** (các test khả thi của nhiệm vụ đòi `monsterCapOf(quái) > 0`; hai bản đồ hiện `monsterCap: {}`), và hợp bậc (bước giết của chuỗi làm được một mình, trừ bước trùm ghi "đội"; số đo an toàn ở `server/src/balance/` và `docs/CAN_BANG.md`). Vì vậy **thứ tự bắt buộc: lát 7-A3 / 8-A3 (cho quái sinh, đo `can-bang` + bench) TRƯỚC lát 7-C / 8-C (nhập nhiệm vụ)**, và giai đoạn 2 chốt `minRealm` từng nhiệm vụ theo bảng đo đó; cột `minRealm` dưới đây là ĐỀ XUẤT.

## 2. Nhịp truyện (lớp sự thật)

| Chương | Lớp mở ra | Người chơi nghe | Điều giấu lại |
| --- | --- | --- | --- |
| 7 Triều Khư | **dã sử → chân tướng một phần (phong ấn "thở")** | mỗi lần triều rút cách lần trước ngắn hơn, con số cuối rơi vào năm ba nghìn; Quy tộc nhớ ngày đất sụp, rạn từ giữa ra, đúng chỗ dưới cánh cửa treo trên trời; Giao canh mộ rồng chứ không canh kho báu; Lão Đò thừa nhận chính mình đã khoá cửa | vì sao khoá; ai ở phía bên kia cửa |
| 8 U Hồn Điện | **chân tướng thứ nhất** | bia Hạt tộc "Hoàng không cướp cửa. Hoàng chặn cửa."; kẻ trộm mộ bị Hạt tộc truy vì lấy mảnh bia; Bằng Thất bị hồn Yêu Hoàng nhập mà chưa hay; Yêu Hoàng chắn trước cửa nên bị chém và gánh tội | ai ra lệnh chém; Tầm Thiên Hội đứng sau (ch.10) |

Chính sử người chơi đã nghe: "Ngũ Tổ chém Yêu Hoàng vì Yêu Hoàng muốn đoạt Thiên Môn cho riêng yêu tộc". Chương 7 làm nứt chính sử từ phía **thiên nhiên** (phong ấn rạn, triều rút ngắn dần); chương 8 làm nứt từ phía **người bị chém** (bia của Hạt tộc).

## 3. Chương 7: Triều Khư (trạm Bến Vong Xuyên, bản đồ `trieu_khu`)

**Quái (đã vào dữ liệu, lát 7-A1 / 7-A2):** Hàn Giao Ấu, Nịch Hồn, Hải U Linh, Thủy Thi, Huyền Băng Giao, Hàn Giao Hộ Vệ; trùm Trầm Uyên Lão Giao, Long Huyết Giao Vương; trùm chương **Giao Hoàng**.

### 3.1. NPC trong trạm (6)

| id dự kiến | Tên | Vai | Nguồn / ghi chú |
| --- | --- | --- | --- |
| `tho_ren_ben_vong_xuyen` | Hải Lão Thiết | thợ rèn bộ VI (ĐÃ CÓ, lát 7-B1) | nhân vật gốc |
| `lao_do` | **Lão Đò** | người chở qua bến, hiện hình ở bến thật; giao 7.3 và nhận trả; "đổi Tam Sinh Thạch cho hồn mang nhớ" | `npc/xuyen_kiep.yaml`, `lore.lao_do_*`; tên "Thích Không" CHƯA lộ ở chương này (ch.10) |
| `minh_do` | **Minh Độ** | tăng nhân hiền, tay áo còn vảy rắn, nghiêng về độ hóa; giao 7.2 | `npc/thien_kieu.yaml` `npc.minh_do` (đã móc truyện ở Âm Sương, chương 3) |
| `ong_chai_trieu_khu` | Ông chài **Lý Triều Sinh** | dân chài ở bến kể đêm triều rút, giao việc phụ "Phường săn giao" | nhân vật gốc (ý từ `ev.hd_ho_giao_thuc_day`) |
| `quy_tram` | **Quy Trầm** | lão Quy tộc nhớ ngày đất sụp, ngồi trên mai sát mép bến | nhân vật gốc, ý từ dã sử Quy (`COT_TRUYEN.md` mục 6.3) |
| `nguoi_giu_den_ben` | Người giữ đèn **Tào Đăng** | giữ ngọn đèn cuối bến, giao hai việc phụ | nhân vật gốc, ý từ `ev.hd_dao_nguoi_giu_den` |

### 3.2. Chuỗi chính (3 nhiệm vụ; BẢN 2 (đã vào dữ liệu, lát 7-C): 520.000 + 600.000 + 700.000 = tổng chuỗi 1.820.000, 5,06 % / 10 %; chỉnh theo bảng an toàn solo ở `docs/CAN_BANG.md`: 7.2 nhận từ Trung kỳ, 7.3 từ Hậu kỳ và bỏ bước nói chuyện cuối với Lão Đò)

| # | id dự kiến | Tên / giao | minRealm | Bước (tuần tự) | Nhịp truyện | Thưởng |
| --- | --- | --- | --- | --- | --- | --- |
| 7.1 | `trieu_khu_cong_bac` | **Xuống bến** / Đô úy Lỗ Trọng (`next` của `uy_van_phong_chu`) | {5,2} | `reachRealm {6,0}` | Đô úy Lỗ Trọng tiễn ra cổng bắc: dưới đó là bãi triều, kinh đô không với tới, muốn qua phải nhờ Lão Đò chở; "huyết trận giữ được người, giữ không được nước" | **520.000** (sàn 5 % thanh {6,0} = 518.400; sàn của bậc nhận {5,2} chỉ 114.264) + Thượng Hồi Huyết Đan x3 |
| 7.2 | `trieu_khu_dem_trieu_rut` | **Đêm triều rút** / Ông chài Lý Triều Sinh | **{6,1}** (bản 2: Hải U Linh chỉ an toàn solo từ Trung kỳ) | `talk minh_do` -> `kill` Hải U Linh x20 -> `collect` `manh_bia_vuc_sau` x6 -> `talk quy_tram` -> trả | dân chài kể đêm triều rút ngắn dần; Minh Độ dẫn xuống bia dưới đáy: "khoảng cách giữa các lần rút mỗi lần ngắn hơn, con số cuối rơi vào năm ba nghìn"; mảnh bia nhặt từ hồn nước; Quy Trầm đọc mảnh bia: Quy tộc nhớ ngày đất sụp, rạn từ giữa ra | 600.000 + Thượng Hồi Linh Đan x3 + Thượng Hồi Huyết Đan x2 |
| 7.3 | `trieu_khu_mo_rong` | **Mộ rồng** / Lão Đò | **{6,2}** (bản 2) | `talk minh_do` -> `kill` Long Huyết Giao Vương x1 -> `kill` Giao Hoàng x1 -> trả (bản 2: bỏ bước `talk lao_do`; Lão Đò nói lời thú nhận lúc trả) | Giao canh mộ rồng chứ không canh kho báu: dưới mộ là chỗ phong ấn rạn; hạ hai trùm Giao (bước trùm ghi "đội 3-4 người"); Lão Đò thừa nhận: "Cửa ấy ta khoá. Ta đứng ở bến này chở người đi, vì nợ một người ở phía bên kia"; **cảnh thú nhận** (không lưu lựa chọn); `next` -> 8.1 | **700.000** (bản 2: sàn 5 % thanh {6,2} = 685.584) + Thượng Hồi Huyết Đan x3 + Thượng Hồi Linh Đan x3; KHÔNG thưởng sách (ba trùm Giao đã rơi bốn quyển Luyện Hư) |

Vật phẩm cốt truyện `manh_bia_vuc_sau` (`material`, `sellPrice 0`): Hải U Linh rơi 45 % (bản 2: 40 % chỉ đủ 6 mảnh với xác suất 87,4 % sau 20 con), Trầm Uyên Lão Giao rơi thêm cho đội; bước `collect` x6 sau bước giết Hải U Linh x20 tất yếu đủ (kỳ vọng 0,4 x 20 = 8 mảnh). Lời thoại của Minh Độ / Quy Trầm / Lão Đò nằm ở `dialog` của NPC (nhiệm vụ chỉ có bước `talk` tới họ), nên câu ở mục 3.4 là ý, câu chữ thật ở `shared/src/npcs.ts`.

### 3.3. Việc phụ (3; "Việc phụ (không bắt buộc)" ở đầu `desc`)

| id dự kiến | Tên / giao | minRealm | Gợi ý bước | Nguồn encounter | Thưởng tu vi (sàn 2 % thanh bậc nhận) |
| --- | --- | --- | --- | --- | --- |
| `tk_giao_thuc_day` | **Phường săn giao** / Ông chài Lý Triều Sinh | {6,0} | kill Hàn Giao Ấu x25 + collect `gan_giao_han` x8 cho phường chài đang kẹt giữa bãi | `ev.hd_ho_giao_thuc_day` | 210.000 |
| `tk_duong_da` | **Đường đá dưới triều** / Người giữ đèn Tào Đăng | {6,1} | kill Nịch Hồn x25 + collect `xac_tram_ho` x6 dọn lối đá lộ khi triều rút | `ev.hd_dao_duong_da_duoi_trieu` | 240.000 |
| `tk_den_cuoi_ben` | **Đèn cuối bến** / Người giữ đèn Tào Đăng | {6,2} | kill **Hàn Giao Hộ Vệ** x20 (bản 2: Huyền Băng Giao không an toàn solo ở bậc nào) + collect `lan_giao_long` x8 làm dầu đèn chống sương mặn | `ev.hd_dao_nguoi_giu_den` | 280.000 |

Tổng việc phụ chương 7: 730.000 / 1.440.115 (2,03 %).

### 3.4. Lời thoại mẫu chương 7 (giọng Từ điển: "ngươi", "đạo hữu", "ta"; không "bạn")

- **Đô úy Lỗ Trọng** (7.1, `offer`): "Huyết trận giữ được người, giữ không được nước. Qua cổng bắc là bãi triều, ngươi cần Lão Đò chở qua. Đừng hỏi giá, ông ấy chỉ nhận một thứ."
- **Lý Triều Sinh** (7.2, `offer`): "Triều rút đêm nay lại sớm hơn đêm trước. Ông nội ta đếm được ba ngày, cha ta đếm được hai, ta chỉ còn đếm được một. Ngươi hỏi Minh Độ đi, sư ấy biết con số."
- **Minh Độ** (7.2, bước `talk`): "Bia dưới đáy ghi mỗi lần triều rút ngắn hơn lần trước. Bần tăng đếm tới cuối, con số rơi vào năm ba nghìn. Đó không phải năm. Đó là ngày."
- **Quy Trầm** (7.2, bước `talk`): "Đất sụp từ giữa ra. Ta nhớ rõ chỗ ấy, ngay dưới cánh cửa treo trên trời. Người ta nói cửa đóng cho yên. Cửa đóng rồi, đáy mới rạn."
- **Lão Đò** (7.3, bước `talk` cuối): "Giao canh mộ rồng. Ta canh cánh cửa. Cùng một việc. Cửa ấy ta khoá: ta chở người đi suốt ba nghìn năm vì nợ một người đứng ở phía bên kia."

## 4. Chương 8: U Hồn Điện (trạm Vọng Quan, bản đồ `u_hon_dien`)

**Quái (đã vào dữ liệu, lát 8-A):** Sa Hạt, Mê Hạt Vệ, Thiết Giáp Hạt, Huyết Vĩ Hạt, Cửu Tiết Hạt, Thiên Độc Hạt; trùm Tử Sa Hạt Vương; trùm chương **Hạt Hoàng Thủ Lăng**.

### 4.1. NPC trong trạm (6)

| id dự kiến | Tên | Vai | Nguồn / ghi chú |
| --- | --- | --- | --- |
| `tho_ren_vong_quan` | Sa Lão Thiết | thợ rèn bộ VII (ĐÃ CÓ, lát 8-B1) | nhân vật gốc |
| `quan_uy_vong_quan` | Quan úy **Phương Hộ** | giữ ải Vọng Quan, giao 8.2; "ải này giữ cho người sống khỏi vào, không giữ cho cái chết khỏi ra" | nhân vật gốc |
| `bang_that` | **Bằng Thất** | thanh niên Bằng tộc muốn thống nhất yêu tộc và báo thù Đoạn Thiên; hồn Yêu Hoàng nhập dần; ghé trạm trên đường tới U Hồn Điện | `npc/thien_kieu.yaml` `npc.bang_that` (đã móc truyện ở Hàn Vân, chương 4) |
| `tho_mo_ho_tam_chi` | Kẻ trộm mộ **Hồ Tam Chỉ** | trốn trong trạm vì Hạt tộc truy, giao 8.2, giữ mảnh bia | nhân vật gốc, ý từ `ev.hd_mac_nguoi_dao_mo` |
| `lai_buon_vong_quan` | Lái buôn **Mạc Thanh** | lái buôn cạn nước, giao việc phụ | nhân vật gốc, ý từ `ev.hd_mac_lai_buon_can_nuoc` |
| `thu_bia_hat` | Lão giữ bia **Thạch Thủ** | Hạt tộc hóa hình, giữ bia ba nghìn năm, nói giọng nhỏ như cát chảy | nhân vật gốc, ý từ dã sử Hạt (`COT_TRUYEN.md` mục 3) |

### 4.2. Chuỗi chính (3 nhiệm vụ; BẢN 2 (đã vào dữ liệu, lát 8-C): 3.200.000 + 3.200.000 + 3.700.000 = tổng chuỗi 10.100.000, 4,68 % / 10 %)

| # | id dự kiến | Tên / giao | minRealm | Bước (tuần tự) | Nhịp truyện | Thưởng |
| --- | --- | --- | --- | --- | --- | --- |
| 8.1 | `u_hon_dien_vong_quan` | **Ải Vọng Quan** / Lão Đò (`next` của `trieu_khu_mo_rong`) | {6,2} | `reachRealm {7,0}` | Lão Đò chở qua nốt đoạn cuối: "bên kia bãi là cát. Cát nhớ nhiều hơn nước"; giao thư cho Quan úy Phương Hộ | **3.200.000** (sàn 5 % thanh {7,0} = 3.110.400) + Thượng Hồi Huyết Đan x3 |
| 8.2 | `u_hon_dien_bia` | **Bia chắn cửa** / Quan úy Phương Hộ | {7,0} | `talk tho_mo_ho_tam_chi` -> `kill` Cửu Tiết Hạt x25 -> `talk thu_bia_hat` -> trả | kẻ trộm mộ trốn vào trạm, cầm mảnh bia lấy ở lăng; Hạt tộc truy; lão giữ bia đọc câu trên bia: "Hoàng không cướp cửa. Hoàng chặn cửa."; Phương Hộ: ai chép sử thì chép thế nào | 3.200.000 + Thượng Hồi Linh Đan x3 |
| 8.3 | `u_hon_dien_hoang_chan_cua` | **Hoàng chặn cửa** / Quan úy Phương Hộ | {7,1} | `kill` Tử Sa Hạt Vương x1 -> `kill` Hạt Hoàng Thủ Lăng x1 -> `collect` `manh_bia_chan_cua` x1 -> `talk bang_that` -> trả | hạ trùm nhỏ rồi trùm chương (bước trùm ghi "đội 3-4 người"); Hạt Hoàng rơi mảnh bia chắn cửa; Bằng Thất cầm mảnh bia, mắt đổi màu: hồn Yêu Hoàng nhập, hắn nói điều hắn không nhớ mình nói ("Ta không cướp. Ta chắn. Phía sau cửa có thứ cạn cả hai giới"); **cảnh chứng kiến**, không lưu gì | **3.700.000** (sàn 5 % thanh {7,1} = 3.576.960) + Thượng Hồi Huyết Đan x3 + Thượng Hồi Linh Đan x3; KHÔNG thưởng sách (hai trùm Hạt đã rơi ba quyển Hợp Thể) |

Vật phẩm cốt truyện `manh_bia_chan_cua` (`material`, `sellPrice 0`): Hạt Hoàng Thủ Lăng rơi CHẮC 3-4 mảnh (mỗi người trong đội cần một mảnh). Kim Đuôi Cát (`kim_vi_cat`, đã có) rơi từ Thiên Độc Hạt dùng cho việc phụ, không phải vật cốt truyện.

### 4.3. Việc phụ (3)

| id dự kiến | Tên / giao | minRealm | Gợi ý bước | Nguồn encounter | Thưởng tu vi |
| --- | --- | --- | --- | --- | --- |
| `hc_lai_buon_can_nuoc` | **Lái buôn cạn nước** / Lái buôn Mạc Thanh | {7,0} | kill Sa Hạt x25 + collect `nang_doc_hat` x10 đổi nước cho đoàn lái buôn lạc đường | `ev.hd_mac_lai_buon_can_nuoc` | 1.250.000 |
| `hc_gieng_co` | **Giếng cổ giữa cát** / Lão giữ bia Thạch Thủ | {7,1} | kill **Cửu Tiết Hạt** x20 (bản 2: Huyết Vĩ Hạt không rơi gai độc) + collect `gai_doc_hat_vuong` x6 dọn đàn quanh giếng cổ | `ev.hd_mac_gieng_co` | 1.450.000 |
| `hc_mo_than_giu_nuoc` | **Mộ thần giữ nước** / Kẻ trộm mộ Hồ Tam Chỉ | {7,2} | kill **Huyết Vĩ Hạt** x20 + collect **`nang_doc_hat`** x10 (bản 2: Thiên Độc Hạt không an toàn solo ở bậc nào) tẩm áo mở đường lui cho kẻ trộm mộ | `ev.hd_mac_mo_than_giu_nuoc` | 1.650.000 |

Tổng việc phụ chương 8: 4.350.000 / 8.640.691 (2,01 %).

### 4.4. Lời thoại mẫu chương 8

- **Lão Đò** (8.1, `offer`): "Bên kia bãi là cát. Cát nhớ nhiều hơn nước. Thư ta đã gửi Phương Hộ từ trước, ngươi đừng hỏi trong thư viết gì. Biết rồi, ngươi sẽ không còn muốn đi nữa."
- **Quan úy Phương Hộ** (8.2, `offer`): "Ải này giữ cho người sống khỏi vào, không giữ cho cái chết khỏi ra. Trong trạm có một kẻ đào mộ. Hạt tộc đang đòi hắn. Ta chưa quyết giao hay không."
- **Hồ Tam Chỉ** (8.2, bước `talk`): "Ta lấy mảnh bia, không lấy vàng. Ai đào mộ mà không lấy vàng? Ta chỉ muốn biết trên bia ghi gì. Giờ ta biết, ta không muốn biết nữa."
- **Thạch Thủ** (8.2, bước `talk`): "Bia này dựng khi cát còn là biển. 'Hoàng không cướp cửa. Hoàng chặn cửa.' Sử người chép gì, mặc người. Ta chỉ chép điều ta đã thấy."
- **Bằng Thất** (8.3, bước `talk` cuối): "Ta không cướp. Ta chắn. Phía sau cửa có thứ cạn cả hai giới. Ngươi nghe được câu này từ miệng ta, ta không nhớ mình đã nói."

Mọi dòng trên phải qua `npc-dialogue.test.ts` / `ngon-ngu.test.ts` khi thành `dialog` NPC (25-170 ký tự, 4-5 dòng, dòng đầu là giới thiệu cố định, ghim ở `ORIG_INTROS`).

## 5. Chặn đường (D / E, song song)

`ambush-data.test.ts` đang ghim 12 lỗi độ phủ (`ambushCoverageViolations()`: hai bản đồ `trieu_khu` và `u_hon_dien` x ba mức normal / elite / leader x thiếu cảnh + thiếu bầy), và luật "cảnh giới thiếu trần" bắt buộc thêm trần cấp bầy cho cảnh giới 6 và 7 TRƯỚC khi thêm nội dung. Cảnh chặn đường mới (bảng `AMBUSH_SCENES` / `AMBUSH_FOES`): Triều Khư `ev.hd_dao_hai_tac_giu_nguoi` (hải tặc giữ người), `ev.hd_dao_thuyen_ma` (thuyền ma cập bến); U Hồn Điện `ev.hd_mac_nguoi_dao_mo` (kẻ trộm mộ bị truy), `ev.hd_mac_phan_do_cho_chet` (phản đồ chờ chết). Văn mẫu viết lại theo khuôn `ambush-data.ts` (bỏ chữ Hán, không tên riêng ngoài phạm vi mục 75). Khi phủ đủ thì `ambushCoverageViolations()` về `[]` (sửa ca "33 bầy" cùng PR). **ĐÃ NHẬP (A nhập thay D / E, #1663 lát chặn đường, 30/11):** bốn cảnh (hai cảnh phía sau dùng chung cho tinh anh + cầm đầu) và tám bầy (Triều Khư: Nịch Hồn, Hải U Linh, Hôi Lang x3, Hắc Giao; U Hồn Điện: Sa Hạt x2, Thiết Giáp Hạt, Hắc Hổ x3, Huyết Hải Lão Ma), ca "41 bầy", độ phủ `[]`; chọn loài theo đo `chan-duong.ts` (xem chú thích đầu khối ở `ambush-data.ts`).

## 6. Việc phải làm ở giai đoạn 2 (checklist)

1. **Từ điển:** thêm vào `shared/src/glossary.ts` + `docs/TU_DIEN_TIEN_GIOI.md` các tên mới (Lý Triều Sinh, Quy Trầm, Tào Đăng, Phương Hộ, Hồ Tam Chỉ, Mạc Thanh, Thạch Thủ; Lão Đò, Minh Độ, Bằng Thất nếu chưa có; Triều Khư, U Hồn Điện, Bến Vong Xuyên, Vọng Quan đã có theo #1673) trong PR `shared/` riêng (một dev khác xem).
2. **Vật phẩm cốt truyện:** `manh_bia_vuc_sau` (chương 7), `manh_bia_chan_cua` (chương 8) trong `items.ts` + bảng rơi + `ITEM_VALUE` 0 + icon; tối thiểu một nhiệm vụ dùng tới.
3. **Nâng test:** `kim-dan-world.test.ts` thêm cảnh giới 6 và 7 vào vòng kiểm trần chuỗi chính (`[2, 3, 4, 5]` -> `[2, 3, 4, 5, 6, 7]`) và việc phụ (`[1, 2, 3, 4, 5]` -> thêm 6, 7); `chuoi-truyen.test.ts` bỏ `chuaCoTruyen` của `trieu_khu` / `u_hon_dien` và điền `bossId` (`giao_hoang`, `hat_hoang_thu_lang`); `uy-van-chuoi.test.ts` cho `uy_van_phong_chu.next`.
4. **Test khuôn chuỗi + việc phụ:** `trieu-khu-chuoi.test.ts` / `u-hon-dien-chuoi.test.ts` (theo `uy-van-chuoi.test.ts`: nối liền, giver có thật và đứng trong trạm, bước trỏ quái / vật phẩm thu được, thưởng trong khung, đột biến >= 5); `trieu-khu-sidequests.test.ts` / `u-hon-dien-sidequests.test.ts` (theo `am-suong-sidequests.test.ts`).
5. **Cân bằng:** SAU khi lát 7-A3 / 8-A3 cho quái sinh thật (thứ tự ở mục 1.7): chốt `minRealm` từng nhiệm vụ theo bảng đo `can-bang`; `npm run can-bang -w server`, `npm run so-tay-quai -w server`, `npm run check:content`, TOÀN BỘ `npm test`.
6. **Móc truyện:** thêm dòng NGUON_NOI_DUNG cho mỗi mẩu (mục 3 của tài liệu này; `su_kien` cho lore / encounter, `du_lieu` cho nhân vật); cập nhật bảng việc ở `docs/COT_TRUYEN.md` mục 9.

## 7. Câu hỏi mở (không chặn giai đoạn 2; mặc định ghi sẵn)

1. **Đêm triều rút là sự kiện theo giờ?** (`COT_TRUYEN.md` 6.3 gợi ý khuôn `world-boss.ts`). Mặc định: KHÔNG làm trong chương 7 (chỉ là lời kể); xét ở đợt 3 khi chương chạy ổn.
2. **Bằng Thất là NPC trong trạm hay chỉ xuất hiện trong bước `talk` của 8.3?** Mặc định: NPC đứng trong trạm Vọng Quan suốt chương (không có cơ chế "xuất hiện theo nhiệm vụ").
3. **Tên nhân vật gốc** (Lý Triều Sinh, Quy Trầm, Tào Đăng, Phương Hộ, Hồ Tam Chỉ, Mạc Thanh, Thạch Thủ): mặc định dùng các tên này; người dùng muốn tự đặt thì sửa trước giai đoạn 2.
4. **Thưởng nhiệm vụ cốt truyện theo số tuyệt đối.** Các con số mục 3.2 / 4.2 là SÀN 5 % làm tròn lên; nếu `can-bang` (sau 7-A3 / 8-A3) cho thấy thời gian cảnh giới Luyện Hư / Hợp Thể rút ngắn quá 5 %, giảm về sát sàn.
