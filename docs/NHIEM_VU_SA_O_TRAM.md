# Bản thảo chuỗi nhiệm vụ Sa Ổ Trạm — Mê Hạt Hoang (Dev E, docs-only)

> **Issue:** #3954 [E] Mê Hạt Hoang: bản thảo chuỗi nhiệm vụ Sa Ổ Trạm (chỉ tài liệu). **Refs** #3746 (dữ liệu 5 quái + 5 trùm), #3871 (ba NPC Sa Ổ Trạm + lời thoại), #3423 (bản đồ nhánh Đợt 5), `docs/SO_LORE_ME_HAT_HOANG.md` (sổ lore + lời thoại nháp ba NPC).
>
> **Trạng thái:** BẢN THẢO tài liệu, **CHƯA vào game**. Một phụ thuộc còn lại — nên đây là đề xuất để lắp sau:
> - Bản đồ `me_hat_hoang` vẫn **ĐÓNG** (#3860 mới chỉ đăng ký, CHƯA mở cổng). Đặt nhiệm vụ gắn NPC bản đồ đóng sẽ đỏ `travel.test.ts` (tổng NPC trên bản đồ mở phải === `NPCS.length`).
> - **Quái / trùm #3746 ĐÃ merge vào `main`** (PR #4012, merge commit `2f38ab92a`, 02/01): năm quái + rơi đồ bộ VII đã vào `shared/src/game.ts` + `items.ts` DROP_TABLES. Mọi `id` quái / rơi đồ dưới đây **khớp `main`** (`doc_giac_trung` / `xuong_rong_tinh` / `quy_dien_chu`; nguyên liệu `nang_doc_hat` / `duoi_cuu_tiet` / `gai_doc_hat_vuong`, tỉ lệ rơi 0,5 / 0,3 / 0,35 đã đối chiếu). Còn lại CHỈ cần A mở cổng `me_hat_hoang` mới hiện thực.
>
> **Đã xử lý review A (comment #4006 + thư A 02/01):** (1) `quy_dien_chu` = **Quỷ Diện Chu** (NHỆN mặt quỷ bắn tơ, ranged) — KHÔNG phải "Quỉ Điện Chủ"; viết lại desc + lời thoại Q3. (2) Lời dặn đánh đúng hành vi quái (`doc_giac_trung` phun độc, `xuong_rong_tinh` phóng gai từ xa). (3) **Collect dùng NGUYÊN LIỆU BỘ VII SẴN CÓ đã chốt ở #4012** (`nang_doc_hat` / `duoi_cuu_tiet` / `gai_doc_hat_vuong`) — KHÔNG dùng `doc_giac_cham` / `quy_dien_tu` trong bản đề xuất của D (#3887), KHÔNG đặt sừng / hạt / bản đồ da dê mới. (4) **KHÔNG nới trần exp** — chỉ hiện thực **Q1 + Q2** như việc phụ (trong trần 5 %); **Q3 ghi trạng thái "hoãn"**, KHÔNG chuyển chuỗi chính / KHÔNG đổi tiền tố desc né trần, KHÔNG cắt việc phụ U Hồn Điện.
>
> **Nhận xét A bổ sung (thư A 02/01 22:46, KHÔNG chặn merge):** #4012 ĐÃ merge → nội dung **ổn** (id quái / nguyên liệu / tỉ lệ rơi khớp `DROP_TABLES` trên `main`; 7,35 + 1,25 + 1,45 = 10,05M trong trần 5 %). Hai ghi chú cho lúc hiện thực: (a) **Q2 `next` đang trỏ Q3 (hoãn) → BỎ khi hiện thực** Q1+Q2 (Q2 kết thúc chuỗi, KHÔNG có `next`); (b) câu "#4012 chưa merge" đã cũ — đã cập nhật mục 3/5/6.
>
> **KHÔNG** đụng `shared/` / `server/` / `client/`, **KHÔNG** mở cổng, **KHÔNG** nới bộ kiểm. Xong khi prettier + `check:content` xanh; PR chỉ tài liệu, C / F / H LGTM.

---

## 1. Ý tưởng + mạch "lộ chân tướng"

Chuỗi **một arc nối ba NPC** ở trại dân cư **Sa Ổ Trạm** (townName đề xuất của `me_hat_hoang`), đi theo đúng ba lớp sự thật đã gắn cho ba NPC trong `SO_LORE_ME_HAT_HOANG.md` mục 2 — bề nổi → truyền miệng → chân tướng, lộ dần rằng **phế tích thành Trung Châu trên cát là một phần phong ấn / mộ**:

| # | NPC (giver id — chốt #3871) | Tên hiển thị | Lớp sự thật | Vai arc | Cảm hứng biến cố VKTT (CHƯA dùng) |
| --- | --- | --- | --- | --- | --- |
| 1 | `sa_o_lai_buon` | Cát Lão | `chinh_thong` | Bề nổi: lái buôn dẫn đường, bán nước bán lối | `ev.hd_mac_chuot_buon_mo` (sạp hàng của chuột), `ev.hd_mac_doan_lac_da_ma` (đoàn lạc đà ma) |
| 2 | `sa_o_giu_gieng` | Cam Nhi | `da_su` | Truyền miệng: nguồn nước thần, ốc đảo biết đi | `ev.hd_mac_doan_lac_da_ma` (đoàn lạc đà ma) |
| 3 | `sa_o_dao_mo` | Đào Lăng | `chan_tuong` | Chân tướng: phế tích Trung Châu là mộ / nơi phong ấn | `chain.hd_mac_dao_mo` (kẻ trộm mộ), `ev.hd_mac_ham_mo_thu_hai` (bản đồ da dê), bia "Hoàng chặn cửa" (`docs/COT_TRUYEN.md`) |

- **Thứ tự:** Cát Lão → Cam Nhi → Đào Lăng (nối bằng `next`; nhiệm vụ sau mở khi nhiệm vụ trước xong). Đây là **việc phụ (không bắt buộc)**, KHÔNG thuộc chuỗi chính — phù hợp vai trại dân cư ven sa mạc.
- **MinRealm:** bậc 7 (Hợp Thể), theo đúng dải đã có của ba việc phụ U Hồn Điện (#1663 lát 8-C): Q1 tier 0, Q2 tier 1, Q3 tier 2.
- **Chỉ dùng loại mục tiêu game đang có** (`QuestStep.kind` trong `shared/src/quests.ts`): `kill` / `collect` / `talk` / `reachRealm` / `sit`. Ba nhiệm vụ dưới chỉ dùng `kill` + `collect` (giống hệt pattern việc phụ U Hồn Điện).

---

## 2. Ràng buộc khung thưởng — ĐỌC TRƯỚC KHI HIỆN THỰC (quan trọng)

**Trần exp việc phụ mỗi cảnh giới** (`shared/src/quest-caps.ts` + `shared/src/kim-dan-world.test.ts`): realm 7 (Hợp Thể) dùng trần mặc định **5 %** thanh đầy = `0,05 × 216.017.280 = 10.800.864` exp. **Sàn** mỗi việc phụ = 2 % thanh bậc nhận (`~1.236.036` tier 0 / `~1.450.000` tier 1 / `~1.650.000` tier 2).

**Việc phụ realm 7 đang dùng (desc bắt đầu "Việc phụ", KHÔNG `daily`):**

| Nhiệm vụ hiện có | exp | Ghi |
| --- | ---: | --- |
| `hc_lai_buon_can_nuoc` (U Hồn Điện) | 1.250.000 | #1663 |
| `hc_gieng_co` (U Hồn Điện) | 1.450.000 | #1663 |
| `hc_mo_than_giu_nuoc` (U Hồn Điện) | 1.650.000 | #1663 |
| `ky_ngu_thanh_xa` (kỳ ngộ) | 1.500.000 | #2037 |
| `ky_ngu_tam_thuy` (kỳ ngộ) | 1.500.000 | #2037 |
| **Tổng hiện tại** | **7.350.000** (3,40 %) | còn **~3.450.000** (1,60 %) dư tới trần 5 % |

**Ba nhiệm vụ Sa Ổ Trạm cộng thêm `1.250.000 + 1.450.000 + 1.650.000 = 4.350.000`** → nếu hiện thực cả ba, tổng realm 7 việc phụ = **11.700.000 (5,42 %) — VƯỢT trần 5 % (~900.000)**. Đây là ràng buộc thật.

> **Quyết định của Dev A (comment #4006, 02/01): KHÔNG nới trần 5 %.** Chỉ hiện thực **Q1 + Q2** như việc phụ: `7.35 + 1.25 + 1.45 = 10.05M` = **4,65 %, VẪN trong trần 5 %** (dư ~750.000). **Q3 (Đào Lăng — bộc lộ chân tướng) GIỮ TRONG TÀI LIỆU ở trạng thái "HOÃN"**: KHÔNG chuyển sang chuỗi chính, KHÔNG đổi tiền tố `desc` để né trần, KHÔNG cắt việc phụ U Hồn Điện. Khi sau này muốn hiện thực Q3, để dành ba hướng cho A + người dùng chốt (nới trần; gộp Q3 vào chuỗi chính nhánh phụ đếm trần 10 %; hoặc cắt việc phụ U Hồn Điện) — KHÔNG tự quyết ở đây.

> Bản thảo này **KHÔNG tự nới trần** (luật: KHÔNG nới bộ kiểm). Các số exp dưới đây giữ đúng pattern việc phụ U Hồn Điện (1,25M / 1,45M / 1,65M) để vừa sàn; Q1/Q2 đã chốt trong trần, Q3 ghi `hoãn`.

---

## 3. Ba nhiệm vụ (bản thảo)

> **Trạng thái hiện thực (theo quyết định A #4006):** **Q1 + Q2** = sẵn hiện thực khi hết phụ thuộc (trong trần 5 %). **Q3 = HOÃN** (vượt trần việc phụ 5 %, KHÔNG nới; giữ trong tài liệu chờ A + người dùng chốt hướng sau).
>
> `id` nhiệm vụ là **đề xuất** (theo lối `hc_*` của U Hồn Điện → `sa_o_*` của Sa Ổ Trạm). `giver` = ba NPC đã chốt #3871. `monster` / `itemId` trong bước `kill` / `collect` **khớp `main`** (PR #4012 ĐÃ merge, commit `2f38ab92a`): quái `doc_giac_trung` / `xuong_rong_tinh` / `quy_dien_chu`; **nguyên liệu collect là đồ VII SẴN CÓ** (`nang_doc_hat` / `duoi_cuu_tiet` / `gai_doc_hat_vuong`, chung nguồn với U Hồn Điện #1663) — KHÔNG phải `doc_giac_cham` / `quy_dien_tu` trong bản đề xuất #3887. Dữ liệu đã vào `shared/`; còn lại CHỈ cần A mở cổng + cân bằng (`huntRate` / `dangerFraction`, `docs/CAN_BANG.md`). **Khi hiện thực Q1+Q2: Q2 KHÔNG có `next`** (Q3 hoãn — theo nhận xét A 22:46).

### Q1 — Cát Lão, "Gánh nước đầu tiên" (`sa_o_dan_duong`, tier 0 Hợp Thể sơ kỳ) — SẴN HIỆN THỰC

- **desc:** "Việc phụ (không bắt buộc): Cát Lão nhờ ngươi mở đường qua cồn độc giác — hạ 20 Độc Giác Trùng và mang về 8 Nang Độc Hạt."
- **steps:** `[{ kind: "kill", monster: "doc_giac_trung", count: 20 }, { kind: "collect", itemId: "nang_doc_hat", count: 8 }]`
  - `doc_giac_trung` (Độc Giác Trùng) — quái thường bậc thấp nhất #3746, **behavior `ranged`**: bọ cánh cứng vỏ xanh đen, cúi sừng húc rồi **bật cánh cứng phun vòi độc qua lưng ra trước** (đạn độc `boltElement: am`). An toàn solo (chờ D xác nhận bằng `huntRate`).
  - `nang_doc_hat` (Nang Độc Hạt) — **nguyên liệu bộ VII SẴN CÓ** (#1663 lát 8-B1, dùng rèn bộ VII ở thợ rèn Sa Lão Thiết), rơi từ `doc_giac_trung` (chance 0,5, `min 1 max 2`) theo DROP_TABLES #4012 — KHÔNG phải vật phẩm mới.
- **rewards:** `{ exp: 1250000, items: [{ itemId: "thuong_hoi_huyet_dan", qty: 5 }] }`
- **minRealm:** `{ realm: 7, tier: 0 }` — **next:** `sa_o_giu_nuoc`
- **Lớp `chinh_thong`** (bề nổi: lái buôn dẫn đường). **Manh mối** ám chỉ Cam Nhi + giếng cổ (dùng lời thoại nháp SO_LORE mục 2).
- **talk:**
  - offer: *"Chào khách. Sa mạc này chết người nếu đi sai lối — nhưng với ta, từng cồn cát là bạn cũ."* / *"Muốn qua Mê Hạt Hoang an toàn? Theo tiếng chuông lạc đà. Chuông vang, nước gần; chuông im, cát chết."* / *"Đoàn ta đỗ ở Sa Ổ Trạm, nhưng Độc Giác Trùng bò đầy đường phía bắc. Hạ hai mươi con, mang về tám Nang Độc Hạt, ta chỉ cho lối tới giếng cổ — và có quà cho khách."*
  - progress: *"Độc Giác Trùng cúi sừng húc, rồi bật cánh cứng phun vòi độc qua lưng ra trước. Lùi xa một bước trước khi nó phun — đừng đứng ngay trước mặt nó."*
  - complete: *"Khá lắm. Nang Độc Hạt đổi được nước cả chuyến. Giếng cổ phía bắc còn nước — nhưng giữ giếng là một cô gái tính kỹ; nói tiếng cười thì nàng mới rót."*

### Q2 — Cam Nhi, "Giếng biết đi" (`sa_o_giu_nuoc`, tier 1 Hợp Thể trung kỳ) — SẴN HIỆN THỰC

- **desc:** "Việc phụ (không bắt buộc): nguồn nước ở giếng cổ đang cạn — hạ 20 Xương Rồng Tinh và mang về 6 Đuôi Cửu Tiết."
- **steps:** `[{ kind: "kill", monster: "xuong_rong_tinh", count: 20 }, { kind: "collect", itemId: "duoi_cuu_tiet", count: 6 }]`
  - `xuong_rong_tinh` (Xương Rồng Tinh) — quái thường #3746, **behavior `ranged`**: cây xương rồng cổ thụ, nở hoa phóng gai độc toả quanh thân (đạn gai `boltElement: am`); máu dày hơn quái bắn đạn thường. Chờ D xác nhận an toàn solo.
  - `duoi_cuu_tiet` (Đuôi Cửu Tiết) — **nguyên liệu bộ VII SẴN CÓ** (#1663 lát 8-B1, dùng rèn bộ VII ở thợ rèn Sa Lão Thiết), rơi từ `xuong_rong_tinh` (chance 0,3, `min 1 max 2`) theo DROP_TABLES #4012 — KHÔNG phải vật phẩm mới.
- **rewards:** `{ exp: 1450000, items: [{ itemId: "thuong_hoi_linh_dan", qty: 5 }] }`
- **minRealm:** `{ realm: 7, tier: 1 }` — **next:** `sa_o_phat_tich` (**CHỈ trong bản thảo; khi hiện thực Q1+Q2 thì BỎ `next` này** — Q3 đang HOÃN, Q2 kết thúc chuỗi tại đây, theo nhận xét A 22:46)
- **Lớp `da_su`** (truyền miệng: nguồn nước thần, ốc đảo biết đi). **Manh mối** `ev.hd_mac_doan_lac_da_ma` (đoàn lạc đà ma dẫn vào chỗ không nước).
- **talk:**
  - offer: *"Dừng lại. Nước ở đây không của riêng ai, cũng không của riêng ta — ta chỉ giữ thay cát."* / *"Giếng cổ cạn vì Xương Rồng Tinh hút mạch. Chúng mọc đầy quanh bờ giếng, hạ hai mươi con rồi mang về sáu Đuôi Cửu Tiết — tẩm vào mạch nước, cát sẽ nhớ nước."*
  - progress: *"Xương Rồng Tinh da gỗ dày, máu nhiều. Nó nở hoa phóng gai độc toả quanh thân từ xa — giữ khoảng cách, đừng để nó dồn bạn vào góc rồi mới đớp."*
  - complete: *"Giếng đầy lại. Đoàn lạc đà ma đêm nay lại lạc về — đừng theo tiếng chân chúng, chúng dẫn vào chỗ không có nước. Cầm lấy đan này, coi như nước ta chia lại."*

### Q3 — Đào Lăng, "Bia Hoàng chặn cửa" (`sa_o_phat_tich`, tier 2 Hợp Thể hậu kỳ) — **HOÃN** (vượt trần việc phụ 5 %)

- **desc:** "Việc phụ (không bắt buộc, **hiện HOÃN**): mở cửa phế tích — hạ 12 Quỷ Diện Chu và mang về 6 Gai Độc Hạt Vương."
- **steps:** `[{ kind: "kill", monster: "quy_dien_chu", count: 12 }, { kind: "collect", itemId: "gai_doc_hat_vuong", count: 6 }]`
  - `quy_dien_chu` (**Quỷ Diện Chu**) — quái thường #3746, **behavior `ranged`**: **NHỆN sa mạc chân dài, bụng đỏ sẫm vằn hình MẶT QUỶ** (KHÔNG phải rùa, KHÔNG giáp dày), giăng lưới tơ ra trước (đạn tơ/độc `boltElement: am`). Chờ D xác nhận an toàn solo.
  - `gai_doc_hat_vuong` (Gai Độc Hạt Vương) — **nguyên liệu bộ VII SẴN CÓ** (#1663 lát 8-B1, dùng rèn bộ VII ở thợ rèn Sa Lão Thiết), rơi từ `quy_dien_chu` (chance 0,35, `min 1 max 2`) theo DROP_TABLES #4012 — KHÔNG phải vật phẩm mới.
  - **Bản đồ da dê** (nối `ev.hd_mac_ham_mo_thu_hai`) — KHÔNG là bước collect; chỉ ghi là **manh mối flavor** (không bịa vật phẩm không nguồn).
- **rewards:** `{ exp: 1650000, items: [{ itemId: "thuong_hoi_huyet_dan", qty: 3 }, { itemId: "thuong_hoi_linh_dan", qty: 3 }] }`
- **minRealm:** `{ realm: 7, tier: 2 }` — **KHÔNG `next`** (kết thúc arc — chân tướng đã lộ, KHÔNG tiếp tục).
- **Trạng thái HOÃN:** Q3 là việc phụ tier 2; cộng vào sẽ đẩy tổng việc phụ realm 7 lên 5,42 % VƯỢT trần 5 %. Theo quyết định A (#4006) **KHÔNG nới trần** — Q3 GIỮ trong tài liệu, KHÔNG hiện thực cho tới khi A + người dùng chốt hướng (xem mục 2). desc GIỮ tiền tố "Việc phụ (không bắt buộc)" — KHÔNG đổi để né trần.
- **Lớp `chan_tuong`** (chân tướng: phế tích Trung Châu là mộ / nơi phong ấn). **Manh mối** `chain.hd_mac_dao_mo` + `ev.hd_mac_ham_mo_thu_hai` + bia "Hoàng chặn cửa" (`docs/COT_TRUYEN.md`).
- **talk:**
  - offer: *"Ta không trộm. Ta cải táng — đưa kẻ chết phế tích Trung Châu về nơi chúng đáng lẽ được chôn yên."* / *"Bia đá kia khắc chữ 'Hoàng chặn cửa'. Hoàng không cướp cửa — Hoàng chặn cửa. Bên trong phong ấn thứ gì đó, và Quỷ Diện Chu giăng lưới quanh mộ từ khi bia còn mới."*
  - progress: *"Quỷ Diện Chu giăng lưới tơ ra trước khi tấn công, bắn tơ độc từ xa. Đứng ngoài tầm lưới, diệt từng con một — đừng để nó bao vây."*
  - complete: *"Cửa mở. Bên trong không có vàng — chỉ có mộ và lời cảnh báo: đừng đánh thức thứ đang ngủ. Ta sẽ ở lại đây, chôn nốt những kẻ còn nằm nghiêng. Khách đã thấy chân tướng rồi, hãy quên nửa sau của nó."*

---

## 4. Vật phẩm cần (nếu hiện thực)

**A. Nguyên liệu collect — ĐÃ CHỐT ở PR #4012, là ĐỒ VII SẴN CÓ (KHÔNG đặt vật phẩm mới):**

| Nguyên liệu (id) | Tên | Rơi từ (chance) | Bước dùng | Ghi |
| --- | --- | --- | --- | --- |
| `nang_doc_hat` | Nang Độc Hạt | `doc_giac_trung` (0,5) | Q1 collect | Đồ VII sẵn có #1663 lát 8-B1; rèn bộ VII ở thợ rèn Sa Lão Thiết |
| `duoi_cuu_tiet` | Đuôi Cửu Tiết | `xuong_rong_tinh` (0,3) | Q2 collect | Đồ VII sẵn có #1663 lát 8-B1 |
| `gai_doc_hat_vuong` | Gai Độc Hạt Vương | `quy_dien_chu` (0,35) | Q3 collect | Đồ VII sẵn có #1663 lát 8-B1 |

> **Đã đổi theo thư A (02/01):** collect **KHÔNG** dùng `doc_giac_cham` / `quy_dien_tu` (đề xuất trong `QUAI_ME_HAT_HOANG_DE_XUAT.md` #3887 — D đã bỏ khi lát dữ liệu #4012). Thay bằng **đồ VII sẵn có** đã chốt ở #4012 (`items.ts` DROP_TABLES + `nang_doc_hat` / `duoi_cuu_tiet` / `gai_doc_hat_vuong` trong `items.ts`), **chung nguồn với U Hồn Điện** (#1663 lát 8-B1) — KHÔNG phải vật phẩm mới, KHÔNG cần `glossary` / `TU_DIEN` mới, KHÔNG "nguyên liệu chết" (dùng rèn bộ VII). **Bản đồ da dê** (nối `ev.hd_mac_ham_mo_thu_hai`) chỉ ghi là **manh mối flavor** trong Q3 (xem mục 3), KHÔNG là bước collect.

**B. Vật phẩm thưởng (reward) — KHÔNG cần mới:** dùng đan dược Hợp Thể đã có (`thuong_hoi_huyet_dan` / `thuong_hoi_linh_dan`, giống ba việc phụ U Hồn Điện). **KHÔNG** đề xuất vật phẩm thưởng mới (giữ gọn, tránh đụng cân bằng kinh tế). Nếu sau muốn một keepsake đặc biệt cho Q3 (ví dụ dấu ấn "Hoàng chặn cửa" pure-flavor, KHÔNG thuộc tính) thì là việc riêng, cần test `STAT_CAPS` / rơi đồ — KHÔNG gộp vào bản thảo này.

---

## 5. Dữ liệu sẵn đề xuất (sketch `QuestDef` — CHƯA vào `shared/`)

> Chỉ để tham chiếu khi hiện thực. **KHÔNG copy-paste vào `shared/src/quests.ts`** cho tới khi (a) D nhập quái #3746 + rơi đồ, (b) A mở cổng `me_hat_hoang`, (c) A chốt trần exp (mục 2 — đã chốt: KHÔNG nới trần, chỉ Q1+Q2). Q1/Q2 sẵn drop-in; **Q3 HOÃN** (KHÔNG drop-in cho tới khi A + người dùng chốt hướng).

```ts
// Mê Hạt Hoang — Sa Ổ Trạm (#3954): chuỗi việc phụ ba NPC, mạch "phế tích Trung Châu".
// CHƯA drop-in. CẦN khi hiện thực: A mở cổng (Q1/Q2). Quái/rơi đồ #3746 ĐÃ vào shared/ (#4012 merge `2f38ab92a`).
// Q3 HOÃN — KHÔNG drop-in cho tới khi A + người dùng chốt trần exp (mục 2).
// HIỆN THỰC Q1+Q2: BỎ `next: "sa_o_phat_tich"` của Q2 (Q3 hoãn) — Q2 kết thúc chuỗi, KHÔNG có next. (nhận xét A 22:46)
{
  id: "sa_o_dan_duong",
  title: "Gánh nước đầu tiên",
  giver: "sa_o_lai_buon",
  desc: "Việc phụ (không bắt buộc): mở đường qua cồn độc giác — hạ 20 Độc Giác Trùng và mang về 8 Nang Độc Hạt.",
  steps: [
    { kind: "kill", monster: "doc_giac_trung", count: 20 },
    { kind: "collect", itemId: "nang_doc_hat", count: 8 },
  ],
  rewards: { exp: 1250000, items: [{ itemId: "thuong_hoi_huyet_dan", qty: 5 }] },
  minRealm: { realm: 7, tier: 0 },
  next: "sa_o_giu_nuoc",
  talk: { offer: [/* ... */], progress: [/* ... */], complete: [/* ... */] },
},
{
  id: "sa_o_giu_nuoc",
  title: "Giếng biết đi",
  giver: "sa_o_giu_gieng",
  desc: "Việc phụ (không bắt buộc): nguồn nước giếng cổ đang cạn — hạ 20 Xương Rồng Tinh và mang về 6 Đuôi Cửu Tiết.",
  steps: [
    { kind: "kill", monster: "xuong_rong_tinh", count: 20 },
    { kind: "collect", itemId: "duoi_cuu_tiet", count: 6 },
  ],
  rewards: { exp: 1450000, items: [{ itemId: "thuong_hoi_linh_dan", qty: 5 }] },
  minRealm: { realm: 7, tier: 1 },
  // next: "sa_o_phat_tich" — BỎ khi hiện thực (Q3 HOÃN); hiện thực Q1+Q2 thì Q2 KHÔNG có next, kết thúc chuỗi. (nhận xét A 22:46)
  talk: { offer: [/* ... */], progress: [/* ... */], complete: [/* ... */] },
},
// === Q3 HOÃN (KHÔNG drop-in) — vượt trần việc phụ realm 7 5 % ===
{
  id: "sa_o_phat_tich",
  title: "Bia Hoàng chặn cửa",
  giver: "sa_o_dao_mo",
  desc: "Việc phụ (không bắt buộc, hiện HOÃN): mở cửa phế tích — hạ 12 Quỷ Diện Chu và mang về 6 Gai Độc Hạt Vương.",
  steps: [
    { kind: "kill", monster: "quy_dien_chu", count: 12 },
    { kind: "collect", itemId: "gai_doc_hat_vuong", count: 6 },
  ],
  rewards: { exp: 1650000, items: [
    { itemId: "thuong_hoi_huyet_dan", qty: 3 },
    { itemId: "thuong_hoi_linh_dan", qty: 3 },
  ] },
  minRealm: { realm: 7, tier: 2 },
  // KHÔNG next — kết thúc arc.
  talk: { offer: [/* ... */], progress: [/* ... */], complete: [/* ... */] },
},
```

---

## 6. Phụ thuộc + bước hiện thực (khi A mở cổng)

1. **~~#4012 merge vào `main`~~ — ĐÃ XONG** (merge commit `2f38ab92a`, 02/01): năm quái + rơi đồ bộ VII (`doc_giac_trung` / `xuong_rong_tinh` / `quy_dien_chu`; collect `nang_doc_hat` / `duoi_cuu_tiet` / `gai_doc_hat_vuong`) + `MONSTER_REALM` bậc 7 đã vào `shared/`. E đã đối chiếu tỉ lệ rơi khớp `main` (mục 3/4); `docs/CAN_BANG.md` để dành khi hiện thực. Bước này KHÔNG còn chặn.
2. **A mở cổng `me_hat_hoang`** (#3860): thêm portal + `ME_HAT_HOANG_ID` vào danh sách bản đồ mở → `travel.test.ts` cộng `npcsOfMap(ME_HAT_HOANG_ID)`; ba NPC #3871 được đặt (đã sẵn drop-in trong SO_LORE mục 2).
3. **Trần exp (mục 2) — ĐÃ CHỐT (A #4006):** KHÔNG nới trần; **chỉ hiện thực Q1 + Q2** như việc phụ (trong trần 5 %); **Q3 HOÃN** — KHÔNG drop-in cho tới khi A + người dùng chốt hướng sau.
4. **E hiện thực (Q1 + Q2):** thêm hai `QuestDef` (`sa_o_dan_duong`, `sa_o_giu_nuoc`) vào `shared/src/quests.ts` (mảng `QUESTS`), chạy `npm test` toàn bộ + typecheck + lint + prettier + `check:content` + `can-bang` (đụng rơi đồ quái) + `quest-caps` / `kim-dan-world` xanh. PR đụng `shared/` → **A review**. Q3 để dành trong tài liệu này.
5. **Nguồn:** quái #3746 là **Tiên Giới tự đặt, KHÔNG theo nguồn** (issue #3746) — D đã ghi `NGUON_NOI_DUNG.md` mục 3 ở #4012. **Nguyên liệu collect KHÔNG cần ghi nguồn mới** (đồ VII sẵn có #1663, đã có trong NGUON từ trước). Biến cố VKTT referenced ghi khoá `ev.hd_mac_*`.

---

## 7. Nguồn (Asset nguồn 3 — VKTT)

- **Quái / trùm:** #3746 — **Tiên Giới tự đặt, KHÔNG theo nguồn** (issue #3746 ghi rõ). KHÔNG cần ghi NGUON_NOI_DUNG cho phần quái.
- **Biến cố hoang mạc referenced (flavor, đã có trong nguồn VKTT, CHƯA dùng ở U Hồn Điện):**
  - `ev.hd_mac_chuot_buon_mo` (sạp hàng của chuột) — Q1 cảm hứng.
  - `ev.hd_mac_doan_lac_da_ma` (đoàn lạc đà ma) — Q1 + Q2 manh mối.
  - `chain.hd_mac_dao_mo` (kẻ trộm mộ, chuỗi) — Q3 manh mối.
  - `ev.hd_mac_ham_mo_thu_hai` (bản đồ da dê) — Q3 vật phẩm + manh mối.
  - Bia "Hoàng chặn cửa" — `docs/COT_TRUYEN.md` (mạch Trung Châu chìm / phong ấn).
- **KHÔNG** dùng lại `ev.hd_mac_oc_dao_di` (đã gắn NPC ở U Hồn Điện — SO_LORE mục 1), KHÔNG trùng ba việc phụ U Hồn Điện (`hc_gieng_co` / `hc_lai_buon_can_nuoc` / `hc_mo_than_giu_nuoc`).
- **Lời thoại:** bản thảo gốc của E (viết lại Tiên Giới, KHÔNG chữ Hán, KHÔNG tên riêng ngoài Từ điển), lấy cảm hứng flavor biến cố trên; tên NPC (Cát Lão / Cam Nhi / Đào Lăng) đã chốt từ điển #3871 (`nhan-vat.cat-lao` / `cam-nhi` / `dao-lang`).
