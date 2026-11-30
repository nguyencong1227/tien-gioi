# Kịch bản chương 9-10 (Kiếm Trạch, Thiên Môn Hạ) và ba lựa chọn cuối

> Lát 0-B của issue **#1703** (mục 75 đợt 3, `docs/COT_TRUYEN.md` mục 5, 6.5, 6.6 và 8; checklist chung ở #1459). **Giai đoạn 1: chỉ tài liệu**, chưa có dòng dữ liệu nào. Dev A viết thay Dev E (Ornith đang tắt), theo khuôn `docs/KICH_BAN_CHUONG_7_8.md`. Giai đoạn 2 (nhập `quests*.ts`, `npcs.ts`, test) làm SAU, mỗi chương một PR (9-C rồi 10-C), ba lựa chọn cuối là lát 10-E riêng.
> Nguồn: chỉ bản sao `~/TT/van-kiep-tu-tien-clone` (tiếng Việt, không `ten_han`): `/content/world/lore.yaml` (`lore.doan_thien_chinh_su`, `lore.doan_thien_phong_an`, `lore.thien_mon_tam_thien`), `/content/encounters/di_bao.yaml` (`ev.di_bao_kiem_trach`, `ev.di_bao_kiem_dai`), `/content/encounters/di_tich.yaml` (`ev.ditich_vong_thien_dai`), `/content/encounters/chuyen_xua.yaml` (`ev.cx_ngu_to_tu`, `ev.cx_tam_thien_su`), `/content/encounters/nhan_mach/nhan_vat.yaml` (`ev.gap_ninh_tam_sinh`). Khi nhập mỗi mẩu một dòng ở `docs/NGUON_NOI_DUNG.md` mục 3 (`su_kien` cho lore / encounter, `du_lieu` cho nhân vật). Nhân vật "GỐC Tiên Giới" có TÊN ĐỀ XUẤT: đổi được trước giai đoạn 2, cần dòng Từ điển (lát 0-C).
> **Trạng thái (30/11/2026): bản 1.** Số liệu thưởng là ĐỀ XUẤT theo sàn / trần của `kim-dan-world.test.ts`; `minRealm` từng nhiệm vụ chốt ở giai đoạn 2 theo bảng an toàn solo ở `docs/CAN_BANG.md` (như bản 2 của chương 7-8). Thứ tự bắt buộc như chương 7-8: **lát 9-A / 10-A (cho quái sinh thật) TRƯỚC lát 9-C / 10-C (nhập nhiệm vụ)**, vì các test khả thi đòi quái của mỗi bước kill sinh thật ở bản đồ đó.
> **Chương 9 XONG ở dữ liệu (lát 9-C, #1703):** bốn NPC (Chu Kiếm, Mạc Quy, Vô Ngôn, Hạ Tòng) + ba nhiệm vụ chính + ba việc phụ + vật phẩm `manh_tan_bia_kiem_trach`. Số thật khác bản 1 ở: `minRealm` theo bảng an toàn solo ĐO (Kiếm Linh an toàn từ Trung kỳ, Âm Tướng không an toàn ở bậc nào): việc phụ `kt_kiem_lanh_giua_dam` {8,1} thưởng 8.600.000, `kt_linh_tuan_khong_nghi` {8,0} thưởng 7.500.000, `kt_quan_dem_thieu` {8,2} thưởng 9.900.000 (tổng 26.000.000); `kt_linh_tuan_khong_nghi` giết 40 Âm Binh (không phải 25) vì Âm Binh Lệnh rơi 15 % mỗi con nên 25 con chỉ cho ~3,75 lệnh; 9.2 / 9.3 kết thúc bằng bước cuối rồi trả cho giao nhiệm vụ (không thêm bước `talk` Chu Kiếm); 9.3 thêm bước nói chuyện Vô Ngôn cuối để đọc bia. `next` của 9.3 chưa có (10.1 làm ở lát 10-C).

## 1. Ràng buộc kỹ thuật (số thật, đo từ mã ngày 30/11/2026)

Mỗi chương một cảnh giới riêng (Đại Thừa = 8, Độ Kiếp = 9). Luật sàn / trần của `shared/src/kim-dan-world.test.ts` (thưởng MỘT lần, không `daily`; sàn 5 % thanh bậc nhận cho nhiệm vụ chính, 2 % cho việc phụ; trần 10 % tổng thanh cho chuỗi chính, 4 % cho việc phụ; nhiệm vụ tính vào cảnh giới của bước `reachRealm` cuối nếu có, không thì `minRealm`). **Việc đầu giai đoạn 2: kiểm test này có phủ cảnh giới 8 và 9 không** (nếu chỉ chạy tới Hợp Thể thì mở rộng trong PR dữ liệu, kèm đột biến).

| Cảnh giới | Sơ kỳ (tier 0) | Trung kỳ (tier 1) | Hậu kỳ (tier 2) | Tổng thanh |
| --- | ---: | ---: | ---: | ---: |
| 8 Đại Thừa: thanh `expToNext(8, tier)` | 373.248.000 | 429.235.200 | 493.620.480 | 1.296.103.680 |
| sàn nhiệm vụ chính (5 %) | 18.662.400 | 21.461.760 | 24.681.024 | trần chuỗi chính **129.610.368** |
| sàn việc phụ (2 %) | 7.464.960 | 8.584.704 | 9.872.410 | trần việc phụ **51.844.147** |
| 9 Độ Kiếp: thanh `expToNext(9, tier)` | 2.239.488.000 | 2.575.411.200 | 2.961.722.880 | 7.776.622.080 |
| sàn nhiệm vụ chính (5 %) | 111.974.400 | 128.770.560 | 148.086.144 | trần chuỗi chính **777.662.208** |
| sàn việc phụ (2 %) | 44.789.760 | 51.508.224 | 59.234.458 | trần việc phụ **311.064.883** |

Hệ quả (quyết định khung; giống chương 7-8):

1. **Ba nhiệm vụ chính mỗi chương** và **ba việc phụ mỗi chương**; "~10 bước" của `COT_TRUYEN.md` hiểu là ~10 **nhịp truyện** nhồi vào các bước (`steps`, tuần tự) của ba nhiệm vụ. Ngân sách rất rộng (chuỗi chính 5,0 % / 10 %, việc phụ 2,0 % / 4 %), nên đợt 3 không phải nâng trần.
2. **Nhiệm vụ nối:** `u_hon_dien_hoang_chan_cua.next` -> 9.1 và 9.3 `.next` -> 10.1; nhiệm vụ nối có bước `reachRealm` (8,0) / (9,0) để tính vào cảnh giới MỚI, thưởng bằng sàn 5 % thanh sơ kỳ cảnh giới mới. Chương 8 hiện KHÔNG có `next` ở nhiệm vụ cuối (test `u-hon-dien-chuoi.test.ts` đổi theo).
3. **NPC phải đứng TRONG trạm** (`data-integrity.test.ts`: `inTown`, cách nhau > 64 px, không đè ô cản): trạm bán kính 5 ô quanh tâm trạm mỗi bản đồ, tối đa 6 NPC; đo chỗ đứng bằng script kiểu `npc-spot.ts` SAU khi bản đồ của B (#1701) vào main (tâm trạm của hai bản đồ mới do B chốt).
4. **Ba lựa chọn cuối** (mục 5 dưới đây) cần cơ chế MỚI: `QuestDef` không có `choice` / nhánh `next`, nên KHÔNG nhét vào nhiệm vụ: làm ở lát 10-E (hợp đồng `shared/` riêng + `SoulStore` + server + client).
5. **Vật phẩm cốt truyện** (tối đa hai món mỗi chương): `material`, `sellPrice 0`, bị nhiệm vụ lấy đi lúc trả, rơi THẬT từ quái hợp bậc. Chương 9: `manh_tan_bia_kiem_trach` (Vạn Kiếm Oán Hồn / Ngũ Tổ Tàn Trận rơi CHẮC, đội 3-4 người mỗi người một mảnh). Chương 10: `manh_xich_phong_an` (tên đề xuất; Tàn Bằng Lão Tổ / Hổ Hoàng Tàn Hồn rơi chắc). Cả hai cần icon (`gen-assets.mjs`, `npm run assets -w client`) và dòng ở `QUAI_DAI_THUA_DO_KIEP_DE_XUAT.md` mục 5.1.
6. **Cổng:** `u_hon_dien_bac` ↔ `kiem_trach_nam`, `kiem_trach_bac` ↔ `thien_mon_ha_nam` (do B làm ở #1701; A đăng ký) LUÔN mở; không khoá cổng bằng nhiệm vụ. Thiên Môn Hạ KHÔNG có cổng bắc (bản đồ cuối mạch chính).
7. **Quái ở mỗi bước kill phải sinh thật ở bản đồ đó** và hợp bậc (bước giết làm được một mình, trừ bước trùm ghi "đội"); cột `minRealm` dưới đây là ĐỀ XUẤT.

## 2. Nhịp truyện (lớp sự thật)

| Chương | Lớp mở ra | Người chơi nghe | Điều giấu lại |
| --- | --- | --- | --- |
| 9 Đoạn Thiên | **chân tướng thứ hai: vì sao năm người khoá cửa** (`lore.doan_thien_phong_an`) | kiếm gãy mũi ở Kiếm Trạch khớp mũi kiếm gãy ở chương 2 (kiếm của liên quân năm tổ sư rơi từ trận Đoạn Thiên); tàn bia khắc tên năm người, dòng cuối bị đục đi khắc lại hai lần; "Thiên Môn không tự đóng, năm tổ sư phong nó, vì Linh giới đang hút cạn linh khí Nhân giới qua cửa, và vì cửa đóng rồi thì không còn ai đứng trên họ" | ai ở phía trên cửa; Tầm Thiên Hội muốn mở cửa để làm gì (ch.10) |
| 10 Thiên Môn | **chân tướng đầy đủ + ba lựa chọn** | Tầm Thiên Hội ra mặt: cửa mở thì hồn được lên trên, không phải quay vòng, và linh khí Nhân giới chảy theo (`lore.thien_mon_tam_thien`); Lão Đò xưng tên **Thích Không** (người duy nhất trong năm người hối hận, xuống bến Vong Xuyên cầm sào chở những hồn bị chính tay mình khoá lại); Ninh Tam Sinh nói nốt phần của mình ("hồn không chịu tan"); Tàn hồn Yêu Hoàng đứng chắn trước cửa như ngày xưa | (hết mạch chính) |

Chính sử người chơi đã nghe: "Ngũ Tổ chém Yêu Hoàng vì Yêu Hoàng muốn đoạt Thiên Môn cho riêng yêu tộc". Chương 7 làm nứt từ phía **thiên nhiên**, chương 8 từ phía **người bị chém** (bia Hạt tộc), chương 9 từ phía **người ra tay** (tàn bia năm tổ sư), chương 10 từ phía **người chọn lại** (ba lựa chọn).

## 3. Chương 9: Kiếm Trạch (trạm Tiểu Phong Quan, bản đồ `kiem_trach`)

**Quái (lát 9-A):** Cổ Chiến Khôi Binh, Âm Binh, Kiếm Linh, Thiết Giáp Âm Binh, Âm Tướng, Cổ Chiến Khôi Lỗi; trùm Cổ Chiến Khôi Tướng, Đoạn Thiên Chiến Hồn, Vạn Kiếm Oán Hồn; trùm chương **Ngũ Tổ Tàn Trận** (xem `QUAI_DAI_THUA_DO_KIEP_DE_XUAT.md` mục 3).

### 3.1. NPC trong trạm (5 mới + 1 đã có ở nơi khác)

| id dự kiến | Tên (đề xuất) | Vai | Nguồn / ghi chú |
| --- | --- | --- | --- |
| `tho_ren_tieu_phong_quan` | Đoạn Lão Thiết | thợ rèn bộ VIII (lát 9-B) | nhân vật gốc |
| `quan_thu_tieu_phong` | **Quan thủ Chu Kiếm** | quan thủ ải (Bắc Minh), giao 9.2 và 9.3 | nhân vật gốc, ý từ `quan_ai` ở Bắc Minh (`COT_TRUYEN.md` mục 6.5) |
| `kiem_nhan_gia` | Kiếm nô già **Mạc Quy** | nhặt kiếm gãy ở đầm Kiếm Trạch, giao việc phụ "Kiếm lành giữa đầm" | nhân vật gốc, ý từ `ev.di_bao_kiem_trach` |
| `sa_di_giu_bia` | Sa di **Vô Ngôn** | chú tiểu Kim Cương Tự quét sân bên tàn bia, "dòng cuối bia đã bị đục đi, khắc lại hai lần"; đọc tàn bia ở 9.3 | nhân vật gốc, ý từ lore bia Kim Cương Tự |
| `doi_truong_tuan_tieu_phong` | Đội trưởng tuần **Hạ Tòng** | tuần ải, giao hai việc phụ (lính tuần, quân đếm thiếu) | nhân vật gốc |
| `quan_uy_vong_quan` | **Phương Hộ** (ĐÃ CÓ, đứng ở Vọng Quan) | giao 9.1 và nhận trả 9.1 ở Vọng Quan | chương 8 |

### 3.2. Chuỗi chính (3 nhiệm vụ; đề xuất thưởng 18.700.000 + 21.500.000 + 24.700.000 = 64.900.000 / 1.296.103.680 = 5,0 % của trần 10 %)

| # | id dự kiến | Tên / giao | minRealm (đề xuất) | Bước (tuần tự) | Nhịp truyện | Thưởng |
| --- | --- | --- | --- | --- | --- | --- |
| 9.1 | `kiem_trach_cong_bac` | **Lên Kiếm Trạch** / Phương Hộ (`next` của `u_hon_dien_hoang_chan_cua`) | {7,2} | `reachRealm {8,0}` | Phương Hộ tiễn ra cổng bắc: từ đây hết cát, là đất xám và kiếm cắm; "kiếm của liên quân rơi lên bờ, kiếm nào cũng gãy ở mũi"; dặn tìm Quan thủ Chu Kiếm | **18.700.000** (sàn 5 % thanh {8,0} = 18.662.400) + Thượng Hồi Huyết Đan x3 |
| 9.2 | `kiem_trach_kiem_gay` | **Kiếm gãy mũi** / Quan thủ Chu Kiếm | {8,1} | `talk kiem_nhan_gia` -> `kill` Kiếm Linh x25 -> `collect` `tan_kiem_y` x8 -> `talk` Chu Kiếm -> trả | Mạc Quy đưa xem thanh kiếm lành duy nhất giữa đầm; Kiếm Linh là kiếm không chịu nằm xuống, ra chiêu y người cầm xưa; **mũi kiếm gãy mà người chơi nghe ở chương 2 khớp đúng một thanh ở đây** (móc truyện đã có lời thoại, `moc-truyen.test.ts`: chương này chỉ nhắc lại); Chu Kiếm: "kiếm này là của liên quân năm người, không ai nhận" | 21.500.000 (sàn 5 % thanh {8,1} = 21.461.760) + Thượng Hồi Linh Đan x3 + Thượng Hồi Huyết Đan x2 |
| 9.3 | `kiem_trach_tan_bia` | **Tàn bia Đoạn Thiên** / Quan thủ Chu Kiếm | {8,2} | `talk sa_di_giu_bia` -> `kill` Vạn Kiếm Oán Hồn x1 -> `collect` `manh_tan_bia_kiem_trach` x1 -> `kill` Ngũ Tổ Tàn Trận x1 -> `talk` Chu Kiếm -> trả | Vô Ngôn kể bia khắc tên năm người, dòng cuối bị đục; hạ Vạn Kiếm Oán Hồn lấy mảnh bia (bước trùm ghi "đội 3-4 người"); Ngũ Tổ Tàn Trận (cơ chế nhiều pha) là trận nhãn còn sót của đại trận Ngũ Tổ, "năm pho tượng đồng cử động cùng một nhịp"; ghép mảnh bia đọc được: **chân tướng thứ hai** (mục 2); `next` -> 10.1 | **24.700.000** (sàn 5 % thanh {8,2} = 24.681.024) + Thượng Hồi Huyết Đan x3 + Thượng Hồi Linh Đan x3; KHÔNG thưởng sách (sách rơi từ quái) |

Lời thoại của NPC nằm ở `dialog` của NPC (nhiệm vụ chỉ có bước `talk` tới họ), nên câu ở mục 3.4 là ý, câu chữ thật ở `shared/src/npcs.ts`.

### 3.3. Việc phụ (3; "Việc phụ (không bắt buộc)" ở đầu `desc`)

| id dự kiến | Tên / giao | minRealm | Gợi ý bước | Nguồn | Thưởng tu vi (sàn 2 % thanh bậc nhận) |
| --- | --- | --- | --- | --- | --- |
| `kt_kiem_lanh_giua_dam` | **Kiếm lành giữa đầm** / Kiếm nô Mạc Quy | {8,0} | kill Kiếm Linh x20 + collect `tan_kiem_y` x6 gom kiếm gãy cho Mạc Quy ghép lại | `ev.di_bao_kiem_trach` | 7.500.000 |
| `kt_linh_tuan_khong_nghi` | **Lính tuần không nghỉ** / Đội trưởng Hạ Tòng | {8,1} | kill Âm Binh x25 + collect `am_binh_lenh` x6 dọn đội tuần đêm chặn đường ải | nét `Âm Binh` / `Âm Tướng` ở nguồn | 8.600.000 |
| `kt_quan_dem_thieu` | **Quân đếm thiếu một con** / Đội trưởng Hạ Tòng | {8,2} | kill Cổ Chiến Khôi Binh x20 + collect `co_khoi_tan_giap` x8 cho đội trưởng báo quân số | nét "đếm quân mỗi sáng" của `Cổ Chiến Khôi Tướng` | 9.900.000 |

Tổng việc phụ chương 9: 26.000.000 / 51.844.147 (2,0 %). Cờ trên Kiếm Đài (`ev.di_bao_kiem_dai`, nhổ cờ gặp Đoạn Thiên Chiến Hồn) dùng làm lời kể của Hạ Tòng, KHÔNG thành nhiệm vụ riêng (trùm này đã có ở bản đồ).

### 3.4. Lời thoại mẫu chương 9 (giọng Từ điển: "ngươi", "đạo hữu", "ta"; không "bạn")

- **Phương Hộ** (9.1, trả): "Hợp Thể rồi, lại thêm một bậc nữa. Ra cổng bắc là hết cát. Ở đó kiếm rơi như mưa, ta chưa thấy thanh nào còn mũi."
- **Mạc Quy** (9.2): "Kiếm gãy nào cũng gãy ở mũi. Ta nhặt ba mươi năm, chưa tìm được cái mũi nào. Có kẻ bảo mũi ở xa lắm, ở chỗ một thiếu niên nào đó."
- **Vô Ngôn** (9.3): "Bia khắc năm cái tên. Dòng cuối bị đục, khắc lại, rồi lại đục. Người đục không phải kẻ thù: là chính người khắc."
- **Quan thủ Chu Kiếm** (9.3, trả): "Họ không khoá cửa vì ác. Họ khoá vì sợ hết chỗ đứng. Biết rồi thì mang theo, đừng kể cho kẻ nào cần ngươi tin điều ngược lại."

## 4. Chương 10: Thiên Môn Hạ (trạm Bến Cuối, bản đồ `thien_mon_ha`)

**Quái (lát 10-A):** tàn ảnh Âm Binh / Giao / Lang / Hạt, Xích Ảnh Thủ, Hào Quang Linh; trùm Tàn Bằng Lão Tổ, Hổ Hoàng Tàn Hồn; trùm chương **Tàn hồn Yêu Hoàng** (nhân vật gốc: Dev A viết thoại ở lát 10-C).

### 4.1. NPC trong trạm (5)

| id dự kiến | Tên (đề xuất) | Vai | Nguồn / ghi chú |
| --- | --- | --- | --- |
| `tho_ren_ben_cuoi` | Băng Lão Thiết | thợ rèn bộ IX (lát 10-B) | nhân vật gốc |
| `lao_do_ben_cuoi` | **Lão Đò** (cùng người với `lao_do` ở Triều Khư; bản đồ khác nên id khác) | chỗ cuối của Lão Đò; xưng tên **Thích Không**, kể trọn; giao 10.3 | `lore.lao_do_bai_vi`, `ev.cx_ngu_to_tu` |
| `ninh_tam_sinh` | **Ninh Tam Sinh** | nữ tu "hồn không chịu tan", đứng dưới gốc hòe như đã đợi từ rất lâu; giao 10.2 | `ev.gap_ninh_tam_sinh` (đã có móc ở chương 3 trong lời thoại NPC, nay hiện thân) |
| `phong_chu_tam_thien` | **Phong chủ** (Tầm Thiên Hội; tên riêng chờ `COT_TRUYEN.md` mục 10 câu 4) | lãnh tụ Tầm Thiên Hội, ra mặt; giao 10.2 | `lore.thien_mon_tam_thien`; "Phong chủ" đã nhắc ở chương 6 |
| `nguoi_dem_nam` | Người đếm năm | thành viên Tầm Thiên Hội ngồi bậc cuối Vọng Thiên Đài, giao việc phụ | `ev.ditich_vong_thien_dai` |

### 4.2. Chuỗi chính (3 nhiệm vụ; đề xuất thưởng 112.000.000 + 128.800.000 + 148.100.000 = 388.900.000 / 7.776.622.080 = 5,0 %)

| # | id dự kiến | Tên / giao | minRealm (đề xuất) | Bước (tuần tự) | Nhịp truyện | Thưởng |
| --- | --- | --- | --- | --- | --- | --- |
| 10.1 | `thien_mon_ha_cong_bac` | **Xuống Bến Cuối** / Quan thủ Chu Kiếm (`next` của 9.3) | {8,2} | `reachRealm {9,0}` | Chu Kiếm tiễn tới cổng bắc: dưới chân cửa trời là băng trắng và dây xích; "hết đường chiến trường, chỉ còn đường lên" | **112.000.000** (sàn 5 % thanh {9,0} = 111.974.400) + Thượng Hồi Huyết Đan x3 |
| 10.2 | `thien_mon_ha_tam_thien_hoi` | **Tầm Thiên Hội ra mặt** / Ninh Tam Sinh | {9,1} | `talk phong_chu_tam_thien` -> `kill` Hổ Hoàng Tàn Hồn x1 -> `collect` `manh_xich_phong_an` x4 -> `talk ninh_tam_sinh` -> trả | Phong chủ giảng: cửa mở thì hồn được lên trên và linh khí chảy theo, "không ai trong hội nhắc chuyện ấy trước mặt người mới" (lời của lore, Phong chủ nói thẳng); hạ Hổ Hoàng Tàn Hồn (đội), lấy mảnh xích; Ninh Tam Sinh: "ta cũng là hồn không chịu tan, ngươi cũng vậy" | 128.800.000 (sàn 5 % thanh {9,1} = 128.770.560) + Thượng Hồi Linh Đan x3 + Thượng Hồi Huyết Đan x2 |
| 10.3 | `thien_mon_ha_chan_tuong` | **Dưới chân cửa** / Lão Đò | {9,2} | `kill` Tàn Bằng Lão Tổ x1 -> `kill` Tàn hồn Yêu Hoàng x1 -> `talk lao_do_ben_cuoi` -> trả | hạ Tàn Bằng Lão Tổ ("một cánh gãy từ trận Đoạn Thiên chưa liền") rồi Tàn hồn Yêu Hoàng đứng chắn trước cửa (đội 3-4 người, như ngày xưa); Lão Đò thú nhận trọn: "Bần tăng là Thích Không. Cánh cửa ấy do chính tay ta khoá, hồn các ngươi quay vòng là vì ta. Chở các ngươi qua sông là món nợ ta trả"; kết bằng **lựa chọn cuối** (mục 5); KHÔNG có `next` | **148.100.000** (sàn 5 % thanh {9,2} = 148.086.144) + Thượng Hồi Huyết Đan x3 + Thượng Hồi Linh Đan x3 |

### 4.3. Việc phụ (3)

| id dự kiến | Tên / giao | minRealm | Gợi ý bước | Nguồn | Thưởng tu vi (sàn 2 %) |
| --- | --- | --- | --- | --- | --- |
| `tmh_dem_nam_tren_dai` | **Đếm năm trên đài** / Người đếm năm | {9,0} | kill Tàn Ảnh Giao x25 + collect `manh_xich_phong_an` x4 giữ chân đài cho người đếm năm | `ev.ditich_vong_thien_dai` | 44.800.000 |
| `tmh_khach_ao_xam` | **Khách áo xám** / Người đếm năm | {9,1} | kill Tàn Ảnh Lang x25 tìm chiếc lá khô vẽ hình cánh cửa (nhắc "mơ thấy mình từng sống một đời khác") | `ev.cx_tam_thien_su` | 51.600.000 |
| `tmh_ngon_den_hao_quang` | **Ngọn đèn dưới hào quang** / Ninh Tam Sinh | {9,2} | kill Hào Quang Linh x15 + collect vật phẩm gốc của chương (chốt ở lát 10-B) | nhân vật gốc | 59.300.000 |

Tổng việc phụ chương 10: 155.700.000 / 311.064.883 (2,0 %).

### 4.4. Lời thoại mẫu chương 10

- **Phong chủ** (10.2): "Cửa mở thì hồn lên được, không phải quay vòng nữa. Cửa mở thì linh khí Nhân giới chảy theo. Ngươi chọn tin điều nào cũng được. Chỉ đừng bảo là ngươi không biết."
- **Ninh Tam Sinh** (10.2, trả): "Nhớ. Nhớ hết. Ngươi và ta đều là hồn không chịu tan. Đi đi, rồi sẽ còn gặp lại."
- **Lão Đò** (10.3): "Bần tăng là Thích Không. Cánh cửa ấy do chính tay ta khoá. Giờ ngươi đứng ở đây thì ngươi chọn: phong tiếp, mở ra, hay đứng nhìn kẻ khác chọn."

## 5. Ba lựa chọn cuối (lát 10-E; thiết kế sơ bộ theo `COT_TRUYEN.md` mục 8)

- **Ba lựa chọn:** **Phong tiếp** (giữ cửa đóng), **Mở ra** (theo Tầm Thiên Hội), **Đứng nhìn** (để kẻ khác chọn). KHÔNG khoá nội dung, KHÔNG đổi thế giới chung (mặc định `COT_TRUYEN.md` mục 10 câu 3).
- **Cơ chế (đề xuất):** sau khi trả 10.3, client mở hộp chọn (B làm); gửi tin `finalChoice { choice }` đăng ký bằng `this.on(...)` trong `WorldRoom` (có giới hạn tần suất); server kiểm: nhiệm vụ `thien_mon_ha_chan_tuong` đã trả ở kiếp này, chưa chọn ở kiếp này, `choice` thuộc ba giá trị cố định. Lưu vào chân linh (`SoulStore`, khoá theo LINH HỒN như cống hiến tông môn ở `sect-depth.ts`): `finalChoice: { choice, lifeIndex }`, **mỗi kiếp một lần chọn, đổi được ở kiếp sau**; thưởng chỉ đi qua `grantRewards` (ghi sổ đã nhận TRƯỚC khi trao); `audit("final_choice", ...)`.
- **Thưởng (đề xuất, chốt ở lát 10-E):** mỗi lựa chọn một danh hiệu riêng (khung `TITLES` / `TitleDef` ở `shared/src/social.ts`) + một vật phẩm cốt truyện giống nhau về sức mạnh (chỉ khác hình), để KHÔNG có lựa chọn "tốt hơn".
- **NPC phản ứng:** Lão Đò, Ninh Tam Sinh, Phong chủ, Yến Bắc Quy có lời thoại khác theo lựa chọn của chân linh; cần mở rộng `NpcDef.dialog` (hoặc `DialogAction`) với biến thể theo lựa chọn: thiết kế ở lát 10-E (hợp đồng `shared/`, tăng `PROTOCOL_VERSION` nếu không tương thích ngược; PR riêng, dev khác xem).
- **Chưa làm:** sự kiện toàn máy chủ theo lựa chọn (chỉ khi người dùng đồng ý, ghi `questions.md`).

## 6. Chặn đường (A, song song)

Cảnh / bầy chặn đường Đại Thừa (Kiếm Trạch, XONG ở lát 9-E: hai cảnh `khoi_loi.yaml#ev.khoi_loi_cam_che_co` và `cam_dia.yaml#ev.hd_cd_khe_nut_troi`, bốn bầy; cầm đầu phải là trùm có BossDef và qua kiểm 'thận trọng' nên dùng Huyết Ma Hộ Pháp: Cổ Chiến Khôi Tướng chết 100 % ở giả định 2 đan) và Độ Kiếp (XONG ở lát 10-F: hai cảnh `hoang_mac.yaml#ev.hd_mac_nguoi_dem_cat` và `ho_nuoc.yaml#ev.hd_ho_giao_nhan_bi_xich`, bốn bầy bậc 31-33: 2 Tàn Ảnh Âm Binh / Xích Ảnh Thủ / 3 Hắc Hổ / Giao Hoàng cầm đầu; Tàn Bằng Lão Tổ cấp 34 vượt trần 33 nên không làm cầm đầu) theo cách đã làm ở #1696 (đo bằng `server/src/balance/chan-duong.ts`, bậc đầu cảnh giới là ca khó nhất; tinh anh dùng loài cấp thấp theo luật `ambush-data.test.ts`; trần cấp `AMBUSH_FOE_LEVEL_CAP[8]` = 30, `[9]` = 33; chặn đường vẫn TẮT khi phát hành). Cảnh gợi ý: Kiếm Trạch "đội âm binh tuần đêm chặn đường", "kiếm khách bị kiếm gãy truy"; Thiên Môn Hạ "người đếm năm bị tàn ảnh bao vây", "dây xích phong ấn tự siết".

## 7. Việc phải làm ở giai đoạn 2 (checklist)

1. **Lát 9-A / 10-A** (quái + trùm) và cho sinh quái TRƯỚC khi nhập nhiệm vụ (mục 1 ý 7); `minRealm` từng nhiệm vụ chốt theo `CAN_BANG.md` (như bản 2 chương 7-8).
2. **Lát 9-C:** NPC Tiểu Phong Quan + `kiem_trach_*` + việc phụ + `manh_tan_bia_kiem_trach`; thêm `next` cho `u_hon_dien_hoang_chan_cua`; test chuỗi mới (khuôn `u-hon-dien-chuoi.test.ts`), `quest-chain-maps.test.ts`, `quest-walk.test.ts`; Từ điển tên NPC (lát 0-C).
3. **Lát 10-C:** NPC Bến Cuối + `thien_mon_ha_*` + việc phụ + `manh_xich_phong_an` (**ĐÃ LÀM**, #1703 lát 10-C: 4 NPC, 3 nhiệm vụ chính 5,0 %, 3 việc phụ 2,0 %, hai vật phẩm cốt truyện `manh_xich_phong_an` / `la_kho_hinh_cua`; chặn đường Độ Kiếp lát 10-F); **Lát 10-E** ba lựa chọn (mục 5).
4. Ghi nguồn (`NGUON_NOI_DUNG.md` mục 3), CREDITS (icon), CHANGELOG, `COT_TRUYEN.md` mục 9; `npm run check:budget` mỗi lát (#1702).

## 8. Câu hỏi mở (không chặn giai đoạn 2; mặc định ghi sẵn)

1. **Tên riêng của lãnh tụ Tầm Thiên Hội ("Phong chủ")** và của năm người khoá cửa (chỉ biết Thích Không và Thanh Vân Tử từ nguồn; ba người còn lại chưa tra): mặc định để "Phong chủ" không tên riêng và bia khắc đủ năm tên theo Từ điển; người dùng có thể đặt tên.
2. **Yến Bắc Quy / Mộ Dung Triệt / Ninh Tam Sinh** mới là "móc" trong lời thoại NPC (chương 2-4), chưa là NPC: ở chương 10 Ninh Tam Sinh hiện thân; hai người còn lại chỉ xuất hiện trong lời thoại phản ứng với lựa chọn cuối (mặc định, đỡ thêm NPC).
3. **Cờ trên Kiếm Đài** không thành nhiệm vụ riêng (mục 3.3).
4. **Thưởng của ba lựa chọn** (mục 5): mặc định cân bằng sức mạnh, chỉ khác danh hiệu và hình; nếu người dùng muốn khác biệt thật thì ghi `questions.md`.
