# Kim Cương Tự — lô 2 (#2036): dữ liệu đề xuất sứ giả (A chốt (b) Ma Xà Hoang)

> **CẬP NHẬT (24/12, lượt E 213):** Rà lại số thưởng tu vi bằng `questRewardSummary` mã thật (main): Trúc Cơ side 4,64 % · **Kim Đan side 4,89 % (room 184 exp < sàn 960 → KHÔNG việc phụ Kim Đan nào vừa dưới trần 5 %)** · Nguyên Anh side 3,31 %; tổng 1-lần Kim Đan **13,289 %** vẫn dưới trần 13,5 %. Trạng thái CHÍNH KHÔNG đổi: vẫn CHỜ người dùng nới trần Kim Đan thì E mới dựng lô ii (Huệ Nghiêm + việc phụ). Docs-only, KHÔNG push/PR.

> **CẬP NHẬT (24/12, lượt E 212):** A **CHỐT việc phụ 2** (comment #2036 06:20): đổi mục tiêu từ Xích Mãng (`mang`) sang **Huyền Lân Xà Quân** (`huyen_lan_xa_quan`, trùm NHỎ Ma Xà Hoang, count 1, Kim Đan r3, hp 28000, exp 2300). KHÔNG dùng `bach_mieu_xa_vuong` (trùm chính 3 giai đoạn, quá nặng cho việc phụ); KHÔNG thêm `mang` vào Ma Xà Hoang. **Đính chính nhận xét lượt E 211:** `mang` (Xích Mãng) **CÓ sinh** ở Hắc Phong (`shared/src/map.ts:619` monsterCap `mang: 6`) — grep `\"mang\"` trên `shared/maps/*.json` trống vì (a) monsterCap Hắc Phong nằm trong `map.ts` KHÔNG phải `maps/*.json`, (b) chuỗi trong `maps/*.json` bị escape. Khi dựng: đổi id `hx_tru_xich_mang` → `hx_tru_huyen_lan`, đổi desc + thoại `offer`/`progress`/câu cuối `complete` việc 1 từ Xích Mãng → Huyền Lân Xà Quân; objective kill = `{ kind: "kill", monster: "huyen_lan_xa_quan", count: 1 }`. Trần Kim Đan VẪN chờ người dùng, chưa mở PR. De-risk build — KHÔNG push/PR.

> **CẬP NHẬT (24/12, lượt E 211):** Rà ground truth origin/main — **PHÁT HIỆN + SỬA lỗi prep Ma Xà Hoang**: (1) "Hắc Hổ (elite)" **KHÔNG tồn tại ở Ma Xà Hoang** (Hổ tộc ở `liet_ho_hoang`; Ma Xà Hoang chỉ có monsterCap Xà 8 loài) — đã bỏ. (2) `da_ho`/`nanh_soi` là da hổ/nanh sói (items.ts:356/347), rơi từ Hổ/Sói bản đồ khác — KHÔNG rơi ở Ma Xà Hoang, chỉ hợp lệ làm thưởng. (3) ~~Việc phụ 2 dùng `mang` (Xích Mãng) — `mang` KHÔNG trong monsterCap bản đồ nào~~ → **ĐÃ ĐƯỢC A CHỐT SỬA (lượt E 212):** `mang` thực ra CÓ sinh ở Hắc Phong (map.ts:619); việc phụ 2 đổi mục tiêu sang `huyen_lan_xa_quan`. `vay_mang` (việc phụ 1) vẫn hợp lệ.

> **CẬP NHẬT (24/12, lượt E 209):** Soạn **thoại `talk` (offer/progress/complete) cho 2 việc phụ Ma Xà Hoang** vào mục "Thoại việc phụ" — xác nhận khuôn `QuestDef` (`shared/src/quests.ts`) CÓ field `talk` (ví dụ `mi_anh_mat_ho` có `offer`/`progress`/`complete`) → KHÔNG premature, dựng nguyên văn khi trần nới. Giọng sứ giả Huệ Nghiêm (Phật môn kim+thổ, nghiêm nghị) + hợp Ma Xà Hoang炎 cảnh; complete việc 1 dẫn sang việc 2, complete việc 2 kết chuỗi (khớp thoại mở đầu dòng 4). Docs-only prep A uỷ quyền mục (ii), KHÔNG push/PR. Trạng thái chính KHÔNG đổi: vẫn CHỜ trần Kim Đan nới.

> **CẬP NHẬT (24/12, lượt E 201):** Soạn **chi tiết 2 việc phụ Ma Xà Hoang** (`hx_tay_ue_xa_mieu` collect vảy mãng + `hx_tru_xich_mang` trừ Xích Mãng trùm) vào mục "Việc phụ" — mục tiêu dùng quái `thanh_lan_mang`/`bich_lan_xa`/`mang` + vật phẩm `vay_mang`/`da_ho` ĐÃ xác nhận tồn tại trên main; thưởng exp để dành theo trần (DUY NHẤT còn chặn = trần Kim Đan user decision). Ghi ràng buộc "sứ giả + việc phụ = một đơn vị". Prep A uỷ quyền mục (ii), docs-only, KHÔNG push/PR.
>
> **CẬP NHẬT (24/12, lượt E 200):** Xác nhận lại chỗ đặt `(2144, 3232)` **vẫn hợp lệ trên `origin/main` hiện tại** — `git log 2fbb5e7c..origin/main -- 'shared/maps/ma_xa_hoang*' 'shared/src/map*.ts' 'shared/src/game.ts'` TRỐNG (dữ liệu bản đồ Ma Xà Hoang + trấn Hương Hỏa KHÔNG đổi qua 88 commit kể từ branch point). Nên khi trần Kim Đan nới, E dựng lô ii NGAY KHÔNG cần quét lại; chỉ cần quét lại nếu 2 NPC trạm dời (theo ghi chú dòng bảng).
>
> **CẬP NHẬT (24/12, lượt E 198):** E quét lưới tìm chỗ đặt sứ giả `hue_nghiem` ở Hương Hỏa Trạm (theo ràng buộc `ma-xa-hoang.test.ts`: trong trấn, ô đi được, `circleBlocked(14)` không chạm, cách tâm >48, cách 2 NPC trạm >64) — **53 ứng viên hợp**; DỰ KIẾN `(2144, 3232)` (nam-đông tâm trấn, giữa trấn không sát rìa, cách Trầm Thạch 244 / Chu Bảo 226 px), ghi vào bảng thiết kế. **Là prep cho lô ii, KHÔNG mở PR** (lô ii vẫn cần trần Kim Đan nới để thêm việc phụ có exp; E KHÔNG tự sửa hằng số). Trạng thái chính KHÔNG đổi: vẫn CHỜ người dùng trả lời nới trần Kim Đan.
>
> **CẬP NHẬT (24/12):** #2543 (rà lời thoại + tên năm bản đồ yêu tộc Hồ/Xà/Hùng/Hổ/Viên) **ĐÃ XONG** — Dev E rà `shared/src/ambush-data.ts` / `game.ts` / `items.ts`, KHÔNG có gì cần sửa, đóng issue kèm danh sách đã rà; Ma Xà Hoang (địa điểm lô 2) qua rà, chữ khớp Từ điển. **Trạng thái chính KHÔNG đổi:** vẫn CHỜ người dùng trả lời nới trần Kim Đan (A đã hỏi, chưa trả) thì E mới làm lô ii (Huệ Nghiêm + việc phụ); các issue dev-e nội dung khác vẫn chặn bên ngoài.
>
> **CẬP NHẬT (23/12, lượt E 186):** A đã chốt **(b) Ma Xà Hoang** (Hương Hỏa Trạm) — KHÔNG chọn (a) Hàn Vân (trái mục 90 'h合 địa lý'). **LÔ (i) ĐÃ XONG + MỞ PR #2462:** 2 NPC trạm Hương Hỏa (`huong_hoa_tram_truong` Trầm Thạch + `huong_hoa_mi_dien` Chu Bảo) — CHỈ lời thoại + móc truyện, KHÔNG việc phụ / exp. **CÒN CHỜ trần Kim Đan việc phụ nới** (A đã hỏi người dùng, chưa trả): xong thì E đưa sứ giả Huệ Nghiêm + việc phụ (lô ii) vào `shared/src/npcs.ts` + `quests.ts`, chạy full kiểm, mở PR (A review).
>
> **Ràng buộc còn nguyên:** thêm việc phụ ở bất kỳ cảnh giới nào trong dải canon đều đụng cửa "phải hỏi A" (`server/src/balance/quest-reward.test.ts`); vị trí đặt NPC theo A chốt. Phần dưới là LÕI CHUNG của lô 2 — NPC sứ giả — đã chốt vị trí (b).

## Bối cảnh + trạng thái

- **#2036 lô 2** = điểm đến tông môn **Kim Cương Tự** (Viêm Quốc, `the_luc: viem`): sứ giả + việc phụ. Lô 1 (Huyền Vũ Môn) đã merge (#2414, `uy_tri_han` ở Hàn Vân).
- **Trần thưởng việc phụ** đã nới 4 % → **5 %** (#2399 merge). E đo lại bằng mã thật (main @ b1e864e3): Trúc Cơ (Hắc Phong) side-cap ĐẦY (room 54); Kim Đan (Âm Sương) gần max (room 184/351); Nguyên Anh (Hàn Vân) còn số (room 16920/7226) NHƯNG `quest-reward.test.ts` ghi "KHÔNG thêm việc phụ Nguyên Anh nếu chưa hỏi A". **Trần Kim Đan hết → A hỏi người dùng nới (chưa trả).**
- **A chốt (b) Ma Xà Hoang** (Hương Hỏa Trạm): quái Xà tộc đã có (#2407, số E trước cũ); nguyên liệu (#2409). Bản đồ hợp Viêm nhất, đúng canon.
- **Trạng thái lô 2:** (i) 2 NPC trạm Hương Hỏa — **XONG, PR #2462** (chỉ lời thoại); (ii) sứ giả Huệ Nghiêm + việc phụ — **CHỜ trần nới**; (iii) #1464 móc truyện ch.1-4 — chặn trần + sprite.

## Sứ giả Kim Cương Tự (NPC — lõi chung)

> Chọn **Huệ Nghiêm** (`npc.hue_nghiem`, cảnh giới 4 = Nguyên Anh) — khớp canon "phương trượng Huệ Nghiêm `canh_gioi [4,4]` Nguyên Anh" của tông (issue #2036). Là sứ giả đại tông đóng ở biên ải, tiền lệ thẳng với Úy Trì Hàn (Huyền Vũ). Hệ kim+thổ, Phật môn chính đạo, giọng "đều như mõ", chất vấn thí chủ.

| Trường | Giá trị đề xuất |
|--------|-----------------|
| `id` | `hue_nghiem` (tra `su_mon.yaml`; KHÔNG trùng NPC nào — kiểm `npc-dialogue.test` / `data-integrity`) |
| `name` | "Huệ Nghiêm" |
| `title` | "Sứ giả Kim Cương" |
| `mapId` | **(b) CHỐT:** `MA_XA_HOANG_ID` / trạm Hương Hỏa (hợp Viêm nhất, quái Xà đã có #2407). Đặt cùng NPC với 2 trạm đã dựng ở PR #2462, ô đi được, cách NPC khác > 64 px, KHÔNG đè `townPx`. |
| `x` / `y` | ô đi được, trong trấn, cách NPC khác > 64 px, KHÔNG đè điểm hồi sinh `townPx` (theo nit Tầm Thủy / khuôn `uy_tri_han`). **DỰ KIẾN (quét lưới lượt E 198): `(2144, 3232)`** — nam-đông tâm trấn `townPx` (2048,3136) ~136 px (trong bán kính trấn 160, KHÔNG đè tâm), cách Trầm Thạch 244 px + cách Chu Bảo 226 px (cả hai > 64); cân bằng với 2 NPC trạm đang ở bắc / bắc-tây. Quét 53 ứng viên hợp ràng buộc (`inTown` + `!isBlockedPx` + `!circleBlocked(.,.,14)` + cách tâm >48 + cách 2 NPC cũ >64); tọa độ này chọn ở giữa trấn, không sát rìa. XÁC NHẬN lại khi dựng thật (quét lại nếu 2 NPC trạm dời). |
| `color` | `0xc9a227` (vàng kim — hệ kim, Phật môn; phân biệt với `uy_tri_han` 0x3a6a7a) |

**Lời thoại** (dòng đầu = giới thiệu, giữ nguyên khi mở rộng; nguồn = `loi_gap` `npc.hue_nghiem` + viết lại giọng Tiên Giới, KHÔNG chữ Hán):
1. "Ta Huệ Nghiêm, sứ giả Kim Cương Tự. Đại tự sai ta đóng ở đây quan sát biên sự — thí chủ đến vì Phật hay vì chùa, cứ nói thật." *(gốc: "Kẻ ăn hương hỏa là kẻ cướp. Thí chủ đến đây vì Phật hay vì chùa?")*
2. "Kim Cương Tự đứng đầu Viêm Quốc, hệ kim và thổ, trừ ma hộ nước bao đời. Ngươi muốn quy y? Được, nhưng đi đâu làm gì, ta phải biết."
3. "Biên ải ngoài kia ma khí nặng. Hạ yêu thú, mang nguyên liệu về, ta nhìn được năng lực thật. Làm tròn thì ta có phần thưởng cho ngươi."
4. "Phật pháp không phải để nói, là để trừ. Ngươi lập uy ở đây, ta dẫn ngươi gặp bậc cao hơn tự môn." *(gốc: "Phật pháp không phải để nói. Là để trừ." — Huệ Chân, gộp giọng)*

> **Vị trí đã chốt (b) Hương Hỏa Trạm (viêm cảnh):** lời thoại dòng 3 giữ nguyên "ma khí nặng" cho hợp viêm cảnh — KHÔNG cần đổi như ca Hàn Vân. Dựng nguyên văn khi trần nới.

## Việc phụ Ma Xà Hoang (thiết kế chi tiết — prep lượt E 201, A chốt (b) rồi)

> **VỊ TRÍ ĐÃ CHỐT (b) Ma Xà Hoang** → soạn chi tiết được; **DUY NHẤT còn chặn = trần exp Kim Đan** (user decision). Dữ liệu quái / vật phẩm bên dưới đã xác nhận tồn tại trên `main`. **RÀNG BUỘC then chốt (lượt E 187):** thoại sứ giả dòng 3 hứa thưởng ("Hạ yêu thú, mang nguyên liệu về… ta có phần thưởng") → **sứ giả + việc phụ = MỘT đơn vị**, dựng CÙNG LÚC khi trần nới (đừng đặt sứ giả không việc phụ = hứa suông).

**Quái Ma Xà Hoang có sẵn (Kim Đan r3, `ambush-data.ts` #2104 lát Xà-B) — làm mục tiêu:**
- **`monsterCap` `ma_xa_hoang` (`shared/maps/ma_xa_hoang.json`) — CHỈ XÀ TỘC, 8 loài (ĐÃ rà origin/main lượt E 211):** `thanh_lan_mang` (16) · `xa_tram` (12) · `thanh_lan_xa` (8) · `bich_lan_xa` (10) · `xa_ma_mang` (10) · `kim_lan_mang` (6, vảy đen — tinh anh bản đồ) · `huyen_lan_xa_quan` (1, trùm) · `bach_mieu_xa_vuong` (1, trùm). **KHÔNG có Hổ** (Hổ tộc ở `liet_ho_hoang`, KHÔNG phải Ma Xà Hoang) — bản ghi "Hắc Hổ (elite)" trước đây là **SAI, đã bỏ**.
- **Vật phẩm (`items.ts`):** `vay_mang` (vảy mãng, items.ts:365, rơi từ quái Xà — **hợp lệ là collect target Ma Xà Hoang**, như quests.ts:283). `da_ho` (da hổ, items.ts:356) / `nanh_soi` (nanh sói, items.ts:347) TỒN TẠI nhưng là da hổ / nanh sói — rơi từ Hổ / Sói (bản đồ khác), **KHÔNG rơi ở Ma Xà Hoang** → CHỈ hợp lệ làm **thưởng** (reward item), KHÔNG phải collect target. Khuôn collect: `{ kind: "collect", itemId, count }` (như `quests.ts` việc phụ Lạc Hà/Hắc Phong).
- **✅ Việc phụ 2 mục tiêu TRÙM ĐÃ CHỐT (A, lượt E 212, comment #2036 06:20):** hạ **Huyền Lân Xà Quân** (`huyen_lan_xa_quan`, count 1) — trùm NHỎ Ma Xà Hoang, Kim Đan r3 (`monster-realm.ts:110`), hp 28000 / exp 2300, một giai đoạn ba chiêu báo trước (`bosses.ts:2140`), đã có trong monsterCap Ma Xà Hoang (count 1). A KHÔNG chọn `bach_mieu_xa_vuong` (trùm chính ba giai đoạn, quá nặng cho việc phụ) và KHÔNG thêm `mang` vào Ma Xà Hoang. **Đính chính:** `mang` (Xích Mãng) thực ra CÓ sinh ở Hắc Phong (map.ts:619 `mang: 6`); nhận xét lượt E 211 "chưa sinh" sai vì grep nhầm `maps/*.json` (monsterCap Hắc Phong ở `map.ts`, chuỗi `maps/*.json` bị escape).

**Việc phụ 1 — `hx_tay_ue_xa_mieu` (collect, cho bởi `hue_nghiem`):**
- **Mục tiêu:** `{ kind: "collect", itemId: "vay_mang", count: 6 }` — thu vảy mãng từ quái Xà để làm lễ **tẩy uế xà miếu** đổ nát.
- **desc:** "Xà miếu trước trạm nhiễm ma khí, hương tàn lạnh. Thu sáu vảy mãng ngươi giết được, ta tẩy uế miếu cho làng yên."
- **Thưởng:** Linh thạch + **exp sàn** (Kim Đan floor ≈ 960 — CHỜ trần nới, đo `questRewardSummary` <= trần mới).
- **Lore nguồn:** `ev.tru_ma_mieu_chuc_go_chuong` (trừ ma ở miếu, chúc gỏ chuông).

**Việc phụ 2 — `hx_tru_huyen_lan` (kill trùm, cho bởi `hue_nghiem`):**
- **Mục tiêu:** `{ kind: "kill", monster: "huyen_lan_xa_quan", count: 1 }` — hạ **Huyền Lân Xà Quân** (đầu đàn bãi Xà, trùm NHỎ Ma Xà Hoang) — đe dọa thần làng. **A CHỐT (lượt E 212):** mục tiêu = `huyen_lan_xa_quan` (count 1); KHÔNG dùng `bach_mieu_xa_vuong` (trùm chính ba giai đoạn, quá nặng); KHÔNG thêm `mang`. id việc đổi `hx_tru_xich_mang` → `hx_tru_huyen_lan`.
- **desc:** "Rắn lớn nhất bãi, Huyền Lân Xà Quân, đang làm tổ gần miếu. Trừ nó, làng mới dám ra đồng."
- **Thưởng:** Linh thạch + Duyên + **exp sàn** (CHỜ trần nới).
- **Lore nguồn:** `ev.cx_bia_kim_cuong` (bia tổ sư, móc chân tướng tông).

**Trần exp (DUY NHẤT còn chặn):** Kim Đan side-cap 5 % còn room **184 exp**, sàn mỗi việc phụ ≈ 960 → **KHÔNG việc phụ nào vừa** dưới trần hiện tại. A đã hỏi người dùng nới 5 % → **7,5 %** (tổng 1-lần 13,5 % → 16 %) ở `questions.md` [A 21/12 21:45], **CHƯA trả**. Khi trả "nới": E đo lại `questRewardSummary` + `expToNext` <= trần mới, nới comment "phải hỏi A" trong `server/src/balance/quest-reward.test.ts` THEO A (KHÔNG tự sửa). Nếu người dùng giữ nguyên 5 %: thưởng việc phụ chuyển sang **Linh thạch / vật phẩm / Duyên KHÔNG exp** (theo chốt A lô 1 Huyền Vũ "giữ exp sàn") — vẫn dựng được, KHÔNG chặn.

## Thoại việc phụ (talk — prep lượt E 209, dựng nguyên văn khi trần nới)

> Khuôn `QuestDef.talk` (`shared/src/quests.ts`) có `offer` (nhận việc) / `progress` (đang làm) / `complete` (hoàn thành) — đã xác nhận tồn tại (ví dụ `mi_anh_mat_ho`). Soạn trước để khi trần nới, E chỉ cần copy vào `quests.ts` cùng lúc dựng việc phụ (ràng buộc "sứ giả + việc phụ = một đơn vị", lượt E 187). Giọng Huệ Nghiêm: Phật môn kim+thổ, nghiêm nghị, gọi "thí chủ". KHÔNG chữ Hán, KHÔNG tên riêng ngoài canon (Kim Cương Tự / Ma Xà Hoang / Xà miếu / Huyền Lân Xà Quân / vay_mang…). Complete việc 1 dẫn sang việc 2; complete việc 2 kết chuỗi sứ giả (khớp thoại mở đầu dòng 4 "dẫn gặp bậc cao tự môn"). **CẬP NHẬT lượt E 212:** mục tiêu việc 2 đổi từ Xích Mãng → **Huyền Lân Xà Quân** (`huyen_lan_xa_quan`) theo A chốt; thoại bên dưới đã đổi theo.

**Việc phụ 1 — `hx_tay_ue_xa_mieu` (collect 6 `vay_mang`, tẩy uế xà miếu):**
- `offer`:
  - "Xà miếu trước trạm xưa là nơi làng cúng tế, nay ma khí đọng lại, hương tàn lạnh. Dẹp ma trước, rồi mới tế được."
  - "Vảy mãng vừa lột là vật tẩy uế tốt. Giết sáu con Xà ở bãi, mang sáu vảy về, ta làm lễ sạch miếu cho làng yên."
- `progress`: "Vảy tươi nhất là vảy vừa lột, còn dính máu. Thu đủ sáu, đừng lấy vảy khô mục."
- `complete`:
  - "Ma khí tan, hương lại thơm. Làng sẽ ngủ yên đêm nay — ngươi làm việc thật cẩn thận, thí chủ."
  - "Bãi vẫn còn một con rắn lớn hơn cả đàn, Huyền Lân Xà Quân, đầu đàn. Nó làm tổ gần miếu. Muốn làng thật yên thì hãy tìm trừ nó."

**Việc phụ 2 — `hx_tru_huyen_lan` (kill trùm `huyen_lan_xa_quan` Huyền Lân Xà Quân):**
- `offer`:
  - "Huyền Lân Xà Quân là đầu đàn, to bằng cột nhà, đã thành linh. Nó làm tổ gần miếu, khiến ma khí không dứt."
  - "Trừ nó, bãi mới thật sạch, làng mới dám ra đồng. Đây là việc ta giao cho người có bản lĩnh."
- `progress`: "Huyền Lân Xà Quân khôn, hay ẩn trong hang. Thấy dấu vệt lớn thì phòng thân, đừng để nó cuốn lấy."
- `complete`:
  - "Đầu đàn đã trừ, đàn Xà tan chạy. Bãi Ma Xà Hoang hết ma khí, làng lại làm ăn được."
  - "Ngươi đã làm tròn hai việc ta giao. Ta sẽ dẫn ngươi đến gặp người của Kim Cương Tự — biên ải này có chỗ cho người như ngươi."

## Nguồn (Asset nguồn 3 — VKTT, đã duyệt #2034)

| Mục | Khoá nguồn | id |
|-----|-----------|-----|
| Địa danh tự môn | `site/data/dia-danh.json` | `tong_mon:viem:dai_tong_mon:1` |
| NPC sứ giả Huệ Nghiêm | `/content/npc/su_mon.yaml` | `npc.hue_nghiem` |
| NPC Huệ Chân (giọng trừ ma) | `/content/npc/su_mon.yaml` | `npc.hue_chan` |
| Bia tổ sư (việc phụ 1) | `/content/encounters/chuyen_xua.yaml` | `ev.cx_bia_kim_cuong` |
| Trừ ma ở miếu (việc phụ 2) | `/content/encounters/bien_co/tru_ma.yaml` | `ev.tru_ma_mieu_chuc_go_chuong` |
| Trừ Ma Lệnh (việc phụ 3) | `/content/encounters/noi_chon.yaml` | `ev.tru_ma_lenh` |

> Ghi nguồn vào `docs/NGUON_NOI_DUNG.md` mục 3 + `CREDITS.md` khi đưa NPC vào mã (theo quy tắc Asset nguồn 3). Chữ Hán / `ten_han` KHÔNG đưa vào; giữ tên Kim Cương Tự / Huệ Nghiêm làm địa danh + NPC truyện (mục 75).
