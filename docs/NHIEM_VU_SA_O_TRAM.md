# Bản thảo chuỗi nhiệm vụ Sa Ổ Trạm — Mê Hạt Hoang (Dev E, docs-only)

> **Issue:** #3954 [E] Mê Hạt Hoang: bản thảo chuỗi nhiệm vụ Sa Ổ Trạm (chỉ tài liệu). **Refs** #3746 (dữ liệu 5 quái + 5 trùm), #3871 (ba NPC Sa Ổ Trạm + lời thoại), #3423 (bản đồ nhánh Đợt 5), `docs/SO_LORE_ME_HAT_HOANG.md` (sổ lore + lời thoại nháp ba NPC).
>
> **Trạng thái:** BẢN THẢO tài liệu, **CHƯA vào game**. Hai phụ thuộc chưa xong — nên đây là đề xuất để lắp sau:
> - Bản đồ `me_hat_hoang` vẫn **ĐÓNG** (#3860 mới chỉ đăng ký, CHƯA mở cổng). Đặt nhiệm vụ gắn NPC bản đồ đóng sẽ đỏ `travel.test.ts` (tổng NPC trên bản đồ mở phải === `NPCS.length`).
> - Quái / trùm **#3746 CHƯA nhập `shared/`** (grep 10 id = 0 trong `shared/src/`; D chưa xong dữ liệu mục 134/144). Mọi `id` quái / trùm / rơi đồ dưới đây là **id đề xuất của #3746**, chờ D chốt + A mở cổng mới hiện thực.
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

**Ba nhiệm vụ Sa Ổ Trạm đề xuất (dưới) cộng thêm `1.250.000 + 1.450.000 + 1.650.000 = 4.350.000`** → tổng realm 7 việc phụ = **11.700.000 (5,42 %) — VƯỢT trần 5 % (~900.000)**. Đây là ràng buộc thật, KHÔNG thể hiện thực cả ba như việc phụ thường mà KHÔNG xử lý trần. **Phương án cho Dev A chốt (khi hiện thực):**

1. **Nới trần việc phụ realm 7** từ 5 % lên ~6 % (một chỗ trong `quest-caps.ts` / `kim-dan-world.test.ts`, giống mục 90 đã nới 4 % → 5 %) — cần A + người dùng đồng ý vì đụng cân bằng tu vi.
2. **Hoặc** chỉ hiện thực **Q1 + Q2** như việc phụ (`7.35 + 2.70 = 10.05M` = 4,65 %, VẪN trong trần 5 %); **Q3 (Đào Lăng — bộc lộ chân tướng) gộp vào một đòn chuỗi chính nhánh phụ** (đếm theo trần chuỗi chính 10 %, dư nhiều) hoặc để thành kỳ ngộ `talk` 1 bước (exp thấp).
3. **Hoặc** cắt/giảm một trong ba việc phụ U Hồn Điện (#1663) để nhường chỗ.

> Bản thảo này **KHÔNG tự nới trần** (luật: KHÔNG nới bộ kiểm). Ghi lại để A quyết định hướng (1)/(2)/(3) khi D xong quái + A mở cổng. Các số exp dưới đây giữ đúng pattern việc phụ U Hồn Điện (1,25M / 1,45M / 1,65M) để vừa sàn, dễ tính lại nếu A chọn phương án nới trần.

---

## 3. Ba nhiệm vụ (bản thảo)

> `id` nhiệm vụ là **đề xuất** (theo lối `hc_*` của U Hồn Điện → `sa_o_*` của Sa Ổ Trạm). `giver` = ba NPC đã chốt #3871. `monster` / `itemId` trong bước `kill` / `collect` là **id đề xuất của #3746** (chưa nhập `shared/`) — D chốt cuối khi nhập dữ liệu + cân bằng (`huntRate` / `dangerFraction`, `docs/CAN_BANG.md`).

### Q1 — Cát Lão, "Gánh nước đầu tiên" (`sa_o_dan_duong`, tier 0 Hợp Thể sơ kỳ)

- **desc:** "Việc phụ (không bắt buộc): Cát Lão nhờ ngươi mở đường qua cồn độc giác — hạ 20 Độc Giác Trùng và mang về 8 sừng độc giác."
- **steps:** `[{ kind: "kill", monster: "doc_giac_trung", count: 20 }, { kind: "collect", itemId: "<doc_giac_trung_sung>", count: 8 }]`
  - `doc_giac_trung` (Độc Giác Trùng) — quái thường bậc thấp nhất đề xuất #3746, an toàn solo (chờ D xác nhận bằng `huntRate`).
  - `<doc_giac_trung_sung>` = vật phẩm rơi đề xuất từ `doc_giac_trung` (id D chốt — xem mục 4).
- **rewards:** `{ exp: 1250000, items: [{ itemId: "thuong_hoi_huyet_dan", qty: 5 }] }`
- **minRealm:** `{ realm: 7, tier: 0 }` — **next:** `sa_o_giu_nuoc`
- **Lớp `chinh_thong`** (bề nổi: lái buôn dẫn đường). **Manh mối** ám chỉ Cam Nhi + giếng cổ (dùng lời thoại nháp SO_LORE mục 2).
- **talk:**
  - offer: *"Chào khách. Sa mạc này chết người nếu đi sai lối — nhưng với ta, từng cồn cát là bạn cũ."* / *"Muốn qua Mê Hạt Hoang an toàn? Theo tiếng chuông lạc đà. Chuông vang, nước gần; chuông im, cát chết."* / *"Đoàn ta đỗ ở Sa Ổ Trạm, nhưng Độc Giác Trùng bò đầy đường phía bắc. Giết dăm chục con, ta chỉ cho lối tới giếng cổ — và có quà cho khách."*
  - progress: *"Độc Giác Trùng chôn mình dưới cát, chỉ lộ sừng. Đứng ngang đường mà né, chém trúng là được."*
  - complete: *"Khá lắm. Sừng độc giác đổi được nước cả chuyến. Giếng cổ phía bắc còn nước — nhưng giữ giếng là một cô gái tính kỹ; nói tiếng cười thì nàng mới rót."*

### Q2 — Cam Nhi, "Giếng biết đi" (`sa_o_giu_nuoc`, tier 1 Hợp Thể trung kỳ)

- **desc:** "Việc phụ (không bắt buộc): nguồn nước ở giếng cổ đang cạn — hạ 20 Xương Rồng Tinh và mang về 6 hạt xương rồng."
- **steps:** `[{ kind: "kill", monster: "xuong_rong_tinh", count: 20 }, { kind: "collect", itemId: "<xuong_rong_tinh_hat>", count: 6 }]`
  - `xuong_rong_tinh` (Xương Rồng Tinh) — quái thường đề xuất #3746 (chờ D xác nhận an toàn solo).
  - `<xuong_rong_tinh_hat>` = vật phẩm rơi đề xuất (id D chốt — xem mục 4).
- **rewards:** `{ exp: 1450000, items: [{ itemId: "thuong_hoi_linh_dan", qty: 5 }] }`
- **minRealm:** `{ realm: 7, tier: 1 }` — **next:** `sa_o_phat_tich`
- **Lớp `da_su`** (truyền miệng: nguồn nước thần, ốc đảo biết đi). **Manh mối** `ev.hd_mac_doan_lac_da_ma` (đoàn lạc đà ma dẫn vào chỗ không nước).
- **talk:**
  - offer: *"Dừng lại. Nước ở đây không của riêng ai, cũng không của riêng ta — ta chỉ giữ thay cát."* / *"Giếng cổ cạn vì Xương Rồng Tinh hút mạch. Chúng mọc đầy quanh bờ giếng, hạ hai mươi con rồi mang về sáu hạt — hạt này gieo xuống, cát sẽ nhớ nước."*
  - progress: *"Xương Rồng Tinh da gỗ dày, đánh lâu. Nó lắc cành gai thì lùi ra, đừng đứng trong vòng gai."*
  - complete: *"Giếng đầy lại. Đoàn lạc đà ma đêm nay lại lạc về — đừng theo tiếng chân chúng, chúng dẫn vào chỗ không có nước. Cầm lấy đan này, coi như nước ta chia lại."*

### Q3 — Đào Lăng, "Bia Hoàng chặn cửa" (`sa_o_phat_tich`, tier 2 Hợp Thể hậu kỳ)

- **desc:** "Việc phụ (không bắt buộc): mở cửa phế tích — hạ 12 Quỉ Điện Chủ và mang về 3 tấm bản đồ da dê."
- **steps:** `[{ kind: "kill", monster: "quy_dien_chu", count: 12 }, { kind: "collect", itemId: "<ban_do_da_de>", count: 3 }]`
  - `quy_dien_chu` (Quỉ Điện Chủ) — quái thường đề xuất #3746, vùng phế tích (chờ D xác nhận).
  - `<ban_do_da_de>` = bản đồ da dê — vật phẩm **mới** (xem mục 4; nối `ev.hd_mac_ham_mo_thu_hai`).
- **rewards:** `{ exp: 1650000, items: [{ itemId: "thuong_hoi_huyet_dan", qty: 3 }, { itemId: "thuong_hoi_linh_dan", qty: 3 }] }`
- **minRealm:** `{ realm: 7, tier: 2 }` — **KHÔNG `next`** (kết thúc arc — chân tướng đã lộ, KHÔNG tiếp tục).
- **Lớp `chan_tuong`** (chân tướng: phế tích Trung Châu là mộ / nơi phong ấn). **Manh mối** `chain.hd_mac_dao_mo` + `ev.hd_mac_ham_mo_thu_hai` + bia "Hoàng chặn cửa" (`docs/COT_TRUYEN.md`).
- **talk:**
  - offer: *"Ta không trộm. Ta cải táng — đưa kẻ chết phế tích Trung Châu về nơi chúng đáng lẽ được chôn yên."* / *"Bia đá kia khắc chữ 'Hoàng chặn cửa'. Hoàng không cướp cửa — Hoàng chặn cửa. Bên trong phong ấn thứ gì đó, và Quỉ Điện Chủ canh nó từ ngàn năm."*
  - progress: *"Quỉ Điện Chủ canh cửa phế tích, đòn nặng. Đừng đánh khi khí huyết dưới nửa — lùi ra rồi lại tiến."*
  - complete: *"Cửa mở. Bên trong không có vàng — chỉ có mộ và lời cảnh báo: đừng đánh thức thứ đang ngủ. Ta sẽ ở lại đây, chôn nốt những kẻ còn nằm nghiêng. Khách đã thấy chân tướng rồi, hãy quên nửa sau của nó."*

---

## 4. Vật phẩm mới cần (nếu hiện thực)

**A. Vật phẩm rơi (collect step) — phụ thuộc D chốt rơi đồ #3746:**

| Vật phẩm đề xuất (id) | Rơi từ | Bước dùng | Trạng thái |
| --- | --- | --- | --- |
| `<doc_giac_trung_sung>` (sừng Độc Giác Trùng) | `doc_giac_trung` | Q1 collect | MỚI — D chốt id + tỉ lệ rơi |
| `<xuong_rong_tinh_hat>` (hạt Xương Rồng) | `xuong_rong_tinh` | Q2 collect | MỚI — D chốt id + tỉ lệ rơi |
| `<ban_do_da_de>` (bản đồ da dê) | `quy_dien_chu` | Q3 collect | MỚI — D chốt id + tỉ lệ rơi; nối `ev.hd_mac_ham_mo_thu_hai` |

> Ba vật phẩm này là **rơi đồ quái mới #3746** — D định nghĩa cùng dữ liệu quái (id, tỉ lệ, `MONSTER_REALM` bậc 7). E KHÔNG bịa tỉ lệ; chỉ đề xuất vai (điều kiện nhặt). Nếu D muốn E đặt tên vật phẩm theo Từ điển thì E thêm vào `docs/TU_DIEN_TIEN_GIOI.md` + `shared/src/glossary.ts` trước.

**B. Vật phẩm thưởng (reward) — KHÔNG cần mới:** dùng đan dược Hợp Thể đã có (`thuong_hoi_huyet_dan` / `thuong_hoi_linh_dan`, giống ba việc phụ U Hồn Điện). **KHÔNG** đề xuất vật phẩm thưởng mới (giữ gọn, tránh đụng cân bằng kinh tế). Nếu sau muốn một keepsake đặc biệt cho Q3 (ví dụ dấu ấn "Hoàng chặn cửa" pure-flavor, KHÔNG thuộc tính) thì là việc riêng, cần test `STAT_CAPS` / rơi đồ — KHÔNG gộp vào bản thảo này.

---

## 5. Dữ liệu sẵn đề xuất (sketch `QuestDef` — CHƯA vào `shared/`)

> Chỉ để tham chiếu khi hiện thực. **KHÔNG copy-paste vào `shared/src/quests.ts`** cho tới khi (a) D nhập quái #3746 + rơi đồ, (b) A mở cổng `me_hat_hoang`, (c) A chốt phương án trần exp (mục 2). `id` quái / vật phẩm là chỗ cần đổi khi D chốt.

```ts
// Mê Hạt Hoang — Sa Ổ Trạm (#3954): chuỗi việc phụ ba NPC, mạch "phế tích Trung Châu".
// CHƯA drop-in. CẦN khi hiện thực: quái/trùm #3746 vào shared/ + A mở cổng + A chốt trần exp (mục 2).
{
  id: "sa_o_dan_duong",
  title: "Gánh nước đầu tiên",
  giver: "sa_o_lai_buon",
  desc: "Việc phụ (không bắt buộc): mở đường qua cồn độc giác — hạ 20 Độc Giác Trùng và mang về 8 sừng độc giác.",
  steps: [
    { kind: "kill", monster: "doc_giac_trung", count: 20 },
    { kind: "collect", itemId: "<doc_giac_trung_sung>", count: 8 },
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
  desc: "Việc phụ (không bắt buộc): nguồn nước giếng cổ đang cạn — hạ 20 Xương Rồng Tinh và mang về 6 hạt xương rồng.",
  steps: [
    { kind: "kill", monster: "xuong_rong_tinh", count: 20 },
    { kind: "collect", itemId: "<xuong_rong_tinh_hat>", count: 6 },
  ],
  rewards: { exp: 1450000, items: [{ itemId: "thuong_hoi_linh_dan", qty: 5 }] },
  minRealm: { realm: 7, tier: 1 },
  next: "sa_o_phat_tich",
  talk: { offer: [/* ... */], progress: [/* ... */], complete: [/* ... */] },
},
{
  id: "sa_o_phat_tich",
  title: "Bia Hoàng chặn cửa",
  giver: "sa_o_dao_mo",
  desc: "Việc phụ (không bắt buộc): mở cửa phế tích — hạ 12 Quỉ Điện Chủ và mang về 3 tấm bản đồ da dê.",
  steps: [
    { kind: "kill", monster: "quy_dien_chu", count: 12 },
    { kind: "collect", itemId: "<ban_do_da_de>", count: 3 },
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

## 6. Phụ thuộc + bước hiện thực (khi D xong + A mở cổng)

1. **D xong #3746:** 5 quái + 5 trùm + rơi đồ + `MONSTER_REALM` bậc 7 vào `shared/`. E đổi `<...>` trong sketch thành id thật + đối chiếu `SO_TAY_QUAI_VA_ROI.md` / `docs/CAN_BANG.md`.
2. **A mở cổng `me_hat_hoang`** (#3860): thêm portal + `ME_HAT_HOANG_ID` vào danh sách bản đồ mở → `travel.test.ts` cộng `npcsOfMap(ME_HAT_HOANG_ID)`; ba NPC #3871 được đặt (đã sẵn drop-in trong SO_LORE mục 2).
3. **A chốt phương án trần exp (mục 2):** nới trần 5 % → ~6 %, HOẶC chỉ hiện thực Q1+Q2 + Q3 thành chuỗi chính/kỳ ngộ, HOẶC cắt việc phụ U Hồn Điện.
4. **E hiện thực:** thêm ba `QuestDef` vào `shared/src/quests.ts` (mảng `QUESTS`), chạy `npm test` toàn bộ + typecheck + lint + prettier + `check:content` + `can-bang` (đụng rơi đồ quái) + `quest-caps` / `kim-dan-world` xanh. PR đụng `shared/` → **A review**.
5. **Nguồn:** mỗi vật phẩm / quái mới ghi một dòng vào `docs/NGUON_NOI_DUNG.md` mục 3 (quái #3746 là **Tiên Giới tự đặt, KHÔNG theo nguồn** — issue #3746; biến cố VKTT referenced ghi khoá `ev.hd_mac_*`).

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
