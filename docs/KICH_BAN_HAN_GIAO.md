# Kịch bản Hàn Giao Lĩnh (NPC + nhiệm vụ, docs-only)

> Lát E của issue **#3538** (mục 121 C.2, `docs/COT_TRUYEN.md` mục 11.3 — năm bản đồ yêu tộc Đợt 5; refs #3423 / #3424 / #3426). **Giai đoạn 1: chỉ tài liệu**, chưa có dòng dữ liệu nào vào `shared/` / `server/` / `client/`. Cùng khuôn `docs/KICH_BAN_CHUONG_7_8.md`. Giai đoạn 2 (nhập `quests.ts`, `npcs.ts`, kỳ ngộ, test) làm SAU, là một issue riêng — khi **#3478 xong và bản đồ `han_giao_linh` đã được Dev A đăng ký** (quái + trùm + cổng + `monsterCap` đã vào dữ liệu). Người làm giai đoạn 2 đọc mục 1 (số thật) và mục 9 (checklist) trước.
> **Nguồn:** `docs/SO_LORE_HAN_GIAO_LINH.md` (sổ lore Giao tộc — Asset nguồn 3, chỉ bản Việt, KHÔNG `ten_han`) và `docs/QUAI_HAN_GIAO_LINH_DE_XUAT.md` (id quái + trùm M đã vẽ, đã khớp review A + I + C). Lời thoại NPC đúng **tên / vai J đã dùng ở #3444, #3457** (Hàn Lão Cô, Đỗ Tam, Liên Châu, Mạc Hải). Chữ nguyên văn VKTT đã ghi khoá ở `SO_LORE_HAN_GIAO_LINH.md` (mục "Bảng khoá nguồn"); **khi nhập dữ liệu thật, mỗi mẩu một dòng ở `docs/NGUON_NOI_DUNG.md` mục 3** (`du_lieu` cho nhân vật / quái, `su_kien` cho encounter / mạch truyện).
> **Trạng thái (30/12/2026): bản phác 2, docs-only.** Chưa đụng `shared/` / `server/` / `client/`. Mọi id dưới đây là **DỰ KIẾN**; số thưởng là **đề xuất** theo khung `docs/KICH_BAN_CHUONG_7_8.md` mục 1 (Luyện Hư realm 6), chờ `can-bang` chốt ở giai đoạn 2.
> **Sửa bản phác 2 (Refs #3423, theo đối chiếu bản đồ J #3538 + chốt A):** (1) hướng — hồ Hàn Đàm ở **tây**, Mộ Rồng ở **tây bắc** (trước ghi bắc); (2) kẻ buôn neo thuyền ở **Bãi Neo Đắm** (tây nam hồ), KHÔNG phải bờ đông; (3) lời kết Liên Châu nói **xiềng chưa tháo hết** (hình NPC-70 chỉ một dáng, chờ J vẽ dáng tháo xích + duyệt); (4) thêm năm khu mục 131 (tên tạm) vào danh sách Từ điển 9.2, chừa chỗ đặt kỳ ngộ.

## 1. Ràng buộc kỹ thuật (số thật, đo từ khung chương 7 — Luyện Hư realm 6)

**Hàn Giao Lĩnh ở CÙNG cảnh giới với chương 7 Triều Khư** (Luyện Hư = realm 6), nên kế thừa nguyên ngân sách sàn / trần của `shared/src/kim-dan-world.test.ts` cho realm 6 (`expToNext(6, tier)`):

| Thanh realm 6 | Sơ kỳ (tier 0) | Trung kỳ (tier 1) | Hậu kỳ (tier 2) | Tổng thanh |
| --- | ---: | ---: | ---: | ---: |
| `expToNext(6, tier)` | 10.368.000 | 11.923.200 | 13.711.680 | 36.002.880 |
| sàn nhiệm vụ chính (5 %) | 518.400 | 596.160 | 685.584 | trần chuỗi chính **3.600.288** (10 %) |
| sàn việc phụ (2 %) | 207.360 | 238.464 | 274.234 | trần việc phụ **1.800.144** (5 %, theo #3538) |

Hệ quả (quyết định khung kịch bản):

1. **Ba nhiệm vụ chính + ba việc phụ** (như chương 7-8). "~10 bước" hiểu là ~10 nhịp truyện nhồi vào các bước (`steps`, tuần tự) của ba nhiệm vụ chính. Ngân sách rộng (chuỗi chính đề xuất 5,06 % / trần 10 %; việc phụ 2,03 % / trần 5 % theo #3538 — rộng hơn chương 7-8 vì bản đồ nhánh), nên đợt sau có thể thêm việc mà không vượt trần.
2. **Nhiệm vụ chính KHÔNG có nhánh `choice`** (`QuestDef` không `choice`, không `next` phân nhánh): bản đồ kết bằng cảnh chứng kiến / lời thú nhận ở Mộ Rồng, rồi một **lời dẫn** (lead-in) tới vùng ẩn (mục 5). Vùng ẩn là một chuỗi riêng (issue sau), KHÔNG gắn `next` tự động vào mạch chính chương 7.
3. **Bốn NPC phải đứng TRONG trạm Băng Ổ Trạm** (`data-integrity.test.ts`: `inTown`, cách nhau > 64 px, không đè ô cản). Trại là trạm an toàn `townName` (Dev G đề xuất "Băng Ổ Trạm", Dev A chốt khi đăng ký). Vị trí cụ thể đo bằng `/tmp`-script kiểu `npc-spot.ts` ở giai đoạn 2 (giống chương 7-8 mục 1.3).
4. **Vật phẩm cốt truyện** (tối đa hai món, `material`, `sellPrice 0`, bị nhiệm vụ lấy lúc trả, rơi THẬT từ quái hợp bậc): bản đồ đề xuất **một món** `manh_bia_mo` (mảnh bia mộ khắc chữ cổ, rơi từ HG-05 `giao_thu_mo`) cho nhiệm vụ chính mục 4.3; món thứ hai (vùng ẩn) để dành. Cần icon (`gen-assets.mjs`, `npm run assets -w client`) khi nhập.
5. **Cổng LUÔN mở:** `han_giao_linh_nam` ↔ `trieu_khu_tay` (ô 4,98 ở Triều Khư) đã chốt (#3426); KHÔNG khoá cổng bằng nhiệm vụ. Vào bản đồ là gặp trạm Băng Ổ Trạm.
6. **Quái ở mỗi bước kill phải sinh thật ở bản đồ đó** (test khả thi đòi `monsterCapOf(quái) > 0`; bản đồ hiện CHƯA đăng ký nên `monsterCap` chưa có) và hợp bậc realm 6. **Thứ tự bắt buộc:** Dev A đăng ký bản đồ + Dev D cho quái sinh thật (đo `can-bang` + bench) TRƯỚC giai đoạn 2 nhập nhiệm vụ; cột `minRealm` dưới đây là ĐỀ XUẤT, chốt lại theo bảng đo.
7. **Hai giao con (`thanh_lan_giao`, `tieu_han_giao`) CHỜ DUYỆT HÌNH (#3450):** KHÔNG để **nhiệm vụ chính** (mục 4) phụ thuộc chúng — các bước kill của chuỗi chính chỉ dùng 5 quái đã duyệt hình (#3447) + 5 trùm. Hai giao con chỉ xuất hiện ở MỘT việc phụ (mục 4.3 SQ3) và phải ghi "chờ hình duyệt" để giai đoạn 2 biết chưa nhập được cho tới khi người dùng duyệt hình.

## 2. Nhịp truyện (ba lớp sự thật — gắn nhãn để đặt đúng bước "lộ chân tướng")

Hàn Giao Lĩnh là **quê nhà Giao tộc** (bản đồ nhánh phụ nối từ Triều Khư chương 7 — mạch chính). Chương 7 đã bộc **mộ rồng + phong ấn + Giao Hoàng** ở mạch chính; Hàn Giao Lĩnh KHÔNG lặp lại chân tướng đó, mà thêm **chiều sâu bên lề**: vì sao Giao canh mộ, dòng máu long huyết muốn hóa rồng, và một truyền thừa ẩn dưới vực.

| Lớp | Người chơi nghe ở Hàn Giao Lĩnh | Điều giấu lại |
| --- | --- | --- |
| `chinh_thong` (chính sử — bề nổi) | Giao long lạnh, giữ luật cổ, canh mộ rồng dưới đáy Vĩnh Triều Hải; kẻ vào lãnh địa không xin phép thì không về | — |
| `da_su` (dã sử — lời nhân vật) | Giao canh mộ chứ KHÔNG canh kho báu; thợ săn phường giao vào hồ giết Giao lấy gân rồi trả giá; giao nhân bị kẻ buôn bắt làm hàng | luật "không xin phép thì không về" là thật, không phải dọa |
| `chan_tuong` (chân tướng — sự thật ngầm) | Cửa đá khắc chữ cổ dưới vực (Trầm Uyên Lão Giao canh) là phong ấn; dòng long huyết của Giao Vương muốn hóa rồng; sọ rồng ngậm châu trong Thất rồng tổ là chỗ truyền thừa — phía sau cửa có thứ "cạn cả hai giới" | ai đặt phong ấn; truyền thừa dành cho ai; nối sang mạch chính chương sau |

## 3. NPC trong trạm Băng Ổ Trạm (4 — đúng tên / vai J #3444, #3457)

| id dự kiến | Tên | Vai | Động tác (J vẽ) | Cảm hứng nguồn |
| --- | --- | --- | --- | --- |
| `han_giao_truong_trai` | **Hàn Lão Cô** | trưởng trại, biết luật cổ Giao | gõ trượng, vảy rồng sáng, vòng băng toả | `SO_LORE` mẩu 1-2 (luật tộc); vùng hồ lạnh |
| `han_giao_tho_san` | **Đỗ Tam** | thợ săn phường giao (búi tóc trâm xương, lao móc tua đỏ — #3457) | phóng lao móc rồi giật dây về | biến cố `ev.hd_ho_giao_thuc_day` (Phường săn giao) |
| `han_giao_giao_nhan` | **Liên Châu** | giao nhân bị xích, khóc ra ngọc lam | khóc, giọt lệ hoá ngọc lam | biến cố `ev.hd_ho_giao_nhan_bi_xich` (Giao nhân bị xích) |
| `han_giao_lai_buon` | **Mạc Hải** | lái buôn neo thuyền ở Bãi Neo Đắm (phía tây nam hồ), cân ngọc bằng cân đòn | cân ngọc bằng cân đòn | biến cố `ev.hd_ho_giao_nhan_bi_xich` (kẻ buôn bắt giao nhân) |

> Bốn id này là id MỚI (chưa có trong `shared/`); nhập dữ liệu phải thêm vào `shared/src/glossary.ts` + `docs/TU_DIEN_TIEN_GIOI.md` + `shared/src/npcs.ts` trong PR `shared/` riêng. Tên NPC GỐC Tiên Giới (viết mới từ cảm hứng nguồn, KHÔNG chép chữ nguyên).

## 4. Chuỗi nhiệm vụ + việc phụ (realm 6)

### 4.1. Tóm tắt

| Loại | # | id dự kiến | Tên | Giver | minRealm (đề xuất) | Thưởng tu vi (đề xuất) |
| --- | --- | --- | --- | --- | --- | --- |
| Chính | 1 | `han_giao_vao_lanh_dia` | Vào lãnh địa | Hàn Lão Cô | {6,0} | 520.000 |
| Chính | 2 | `han_giao_dan_te_ho` | Đàn tế giữa hồ | Đỗ Tam | {6,1} | 600.000 |
| Chính | 3 | `han_giao_mo_rong` | Mộ rồng | Liên Châu | {6,2} | 700.000 |
| Phụ | 1 | `hg_phuong_san_giao` | Phường săn giao | Đỗ Tam | {6,0} | 210.000 |
| Phụ | 2 | `hg_giao_nhan_bi_xich` | Giao nhân bị xích | Liên Châu | {6,1} | 240.000 |
| Phụ | 3 | `hg_giao_non_thuc_day` | Giao con thức dậy | Mạc Hải | {6,2} | 280.000 |

- **Tổng chuỗi chính:** 1.820.000 (5,06 % tổng thanh / trần 10 %).
- **Tổng việc phụ:** 730.000 (2,03 % / trần 5 % theo #3538).

### 4.2. Nhiệm vụ chính (3)

| # | id dự kiến | Tên / giao | minRealm | Bước (tuần tự) | Nhịp truyện | Thưởng |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | `han_giao_vao_lanh_dia` | **Vào lãnh địa** / Hàn Lão Cô | {6,0} | `reachRealm {6,0}` -> `talk han_giao_truong_trai` | Qua cổng `trieu_khu_tay` vào lãnh địa Giao; Hàn Lão Cô dặn luật: "vào lãnh địa không xin phép thì không về"; chỉ trạm Băng Ổ Trạm và hướng Mộ Rồng phía tây bắc (hồ Hàn Đàm ở phía tây — đối chiếu J #3538, toạ độ lõi trại (104,88) / hồ (40,60) / Mộ Rồng (15,11)) | **520.000** (sàn 5 % thanh {6,0} = 518.400) + Thượng Hồi Linh Đan x3 |
| 2 | `han_giao_dan_te_ho` | **Đàn tế giữa hồ** / Đỗ Tam | {6,1} | `talk han_giao_tho_san` -> `kill` `boi_son_quy` x20 (bờ hồ băng) -> `kill` `tran_mon_thach_tuong` x12 (cổng mộ cổ) -> `talk han_giao_truong_trai` -> trả | Phường săn giao cắm cờ quanh hồ bị Giao thức tỉnh phản công; Đỗ Tam kể anh em thợ săn vào hồ giết Giao lấy gân rồi không về; dưới mộ cổ có thạch tướng canh, KHÔNG phải kho báu | **600.000** (sàn 5 % thanh {6,1} = 596.160) + Thượng Hồi Huyết Đan x3 |
| 3 | `han_giao_mo_rong` | **Mộ rồng** / Liên Châu | {6,2} | `talk han_giao_giao_nhan` -> `kill` `tran_uyen_giao` x1 (HG-02, đàn tế) -> `kill` `giao_thu_mo` x1 (HG-05, Mộ Rồng — **đội 3-4**) -> `collect` `manh_bia_mo` x1 -> `talk han_giao_lai_buon` -> trả | Hạ trấn áp đàn tế rồi trùm mộ (bước trùm ghi "đội 3-4 người"); Giao Thủ Mộ canh cửa đá khắc chữ cổ — mộ rồng chứ không phải kho; rơi mảnh bia mộ; Mạc Hải đọc được một nửa chữ cổ, đoán phía sau cửa là nơi khác — **cảnh chứng kiến + lời dẫn vùng ẩn** (mục 5), KHÔNG lưu lựa chọn | **700.000** (sàn 5 % thanh {6,2} = 685.584) + Thượng Hồi Linh Đan x3 + Thượng Hồi Huyết Đan x3; KHÔNG thưởng sách (năm trùm đã rơi sách Luyện Hư đủ) |

Vật phẩm cốt truyện `manh_bia_mo` (`material`, `sellPrice 0`): rơi từ HG-05 `giao_thu_mo` (đề xuất chắc rơi cho đội, mỗi người một mảnh như `manh_bia_chan_cua` chương 8). Chữ cổ trên bia là ý từ `SO_LORE` mẩu 5 (Trầm Uyên Lão Giao "canh một cửa đá khắc chữ cổ"), KHÔNG chép nguyên.

> **Bước kill của chuỗi chính KHÔNG dùng hai giao con** (`thanh_lan_giao`, `tieu_han_giao`): chỉ `boi_son_quy` / `tran_mon_thach_tuong` (thường, đã duyệt hình #3447) + `tran_uyen_giao` / `giao_thu_mo` (trùm, đã khớp M #3438). Đảm bảo nhiệm vụ chính KHÔNG phụ thuộc hình chưa duyệt (#3538).

### 4.3. Việc phụ (3; "Việc phụ (không bắt buộc)" ở đầu `desc`)

| id dự kiến | Tên / giao | minRealm | Gợi ý bước | Nguồn encounter | Thưởng tu vi |
| --- | --- | --- | --- | --- | --- |
| `hg_phuong_san_giao` | **Phường săn giao** / Đỗ Tam | {6,0} | kill `liet_khong_ung` x20 + collect `gan_giao` x8 cho phường chài kẹt giữa hồ | `ev.hd_ho_giao_thuc_day` | 210.000 |
| `hg_giao_nhan_bi_xich` | **Giao nhân bị xích** / Liên Châu | {6,1} | kill `han_son_quy` x20 + collect `ngoc_lam_le` x6 (giọt lệ hóa ngọc) -> `talk han_giao_giao_nhan` -> trả | `ev.hd_ho_giao_nhan_bi_xich` | 240.000 |
| `hg_giao_non_thuc_day` | **Giao con thức dậy** / Mạc Hải | {6,2} | kill `thanh_lan_giao` x15 + kill `tieu_han_giao` x15 + collect `vay_giao_non` x8 — **CHỜ HÌNH DUYỆT #3450** | ý từ `SO_LORE` (giao con ven hồ) | 280.000 |

- **SQ1 / SQ2** dùng quái đã duyệt hình (#3447) — nhập được ngay ở giai đoạn 2.
- **SQ3** dùng hai giao con `thanh_lan_giao` / `tieu_han_giao` (id MỚI, hình #3450 **chờ người dùng duyệt**): giai đoạn 2 KHÔNG nhập việc này cho tới khi hình được duyệt; nếu người dùng không duyệt, đổi bước kill sang quái đã duyệt (vd `co_an_linh`) — ghi ở câu hỏi mở mục 8.

### 4.4. Vùng ẩn — lời dẫn (sketch J #3449, bản phác `Trầm Uyên Cổ Thất`)

Vùng ẩn là một bản đồ con (dự kiến 48 × 56 ô, như Hàn Mai Lư) đi từ nam lên bắc, vào qua **một trong năm khe nứt** giống hệt nhau trên Hàn Giao Lĩnh, mỗi lúc một chỗ mở (cơ chế sẵn có của Hàn Mai Lư — người chơi KHÔNG biết khe nào đang mở):

1. **Hang rơi xuống:** trạm an toàn, có lối ra.
2. **Hồ vực:** qua cầu xương hoặc đi vòng bờ hồ (nơi đặt quái).
3. **Cửa vực:** đường duy nhất lên phía bắc.
4. **Thất rồng tổ:** sọ rồng ngậm châu — chỗ nhận truyền thừa.

**Lời dẫn trong nhiệm vụ chính 4.2 MQ3:** sau khi hạ HG-05 và nhặt `manh_bia_mo`, Mạc Hải đọc được một nửa chữ cổ, nói với người chơi rằng phía sau cửa đá là "một nơi khác" — mở một nhiệm vụ / bước dẫn tới khe nứt đang mở (id dự kiến `hg_vung_an_dan`). **Tên, cảnh giới tối thiểu, quái, phần thưởng của vùng ẩn để Dev A chốt khi nối game** (#3449); chuỗi vùng ẩn là một issue riêng sau khi bản đồ chính chạy ổn.

### 4.5. Kỳ ngộ riêng của bản đồ (3 — theo khung `shared/src/ky-ngo.ts`)

Ba sự kiện dọc đường (`noi: "duong"`, `minRealm` = `maxRealm` = 6). Luật khung: `tuViPct` <= 2, `coin` <= 20 (nguyên), `text` <= 400 ký tự KHÔNG chữ Hán, mỗi sự kiện 1-4 lựa chọn và **phải còn ít nhất một lựa chọn không điều kiện**; có `fight` thì bắt buộc có `fail`, và `fight.monsterId` phải là quái có thật. Mọi id dưới đây là DỰ KIẾN, chờ nhập vào `shared/src/ky-ngo.ts` (danh sách sự kiện) ở giai đoạn 2.

**KN1 — `hg_kyngo_giao_nhan_duong` (Gặp giao nhân trên đường)**
- `text`: "Ven hồ băng, một giao nhân bị xích ở gốc đá, giọt lệ rơi xuống hóa ngọc lam. Nàng cầu xin ngươi mở xiềng. Nước mắt nàng lạnh như thủy tinh, nhưng mắt nàng trong — nàng không hại ai."
- Lựa chọn:
  1. `cuu_nang` — "Ra tay mở xiềng" → `ok`: `tuViPct` 0,5; `stat: {daoTam: 1}`; `log`: "Ngươi mở xiềng. Nàng cúi đầu tạ ơn rồi lặn xuống hồ băng, để lại một hạt ngọc lam."
  2. `bo_qua` — "Làm ngơ bỏ đi" → `ok`: `log`: "Ngươi bước qua. Tiếng cầu xin nhỏ dần theo gió lạnh."
  3. `than_thuc_quat` (requires `thanThuc` 3) — "Dùng thần thức quét qua" → `ok`: `tuViPct` 0,3; `stat: {thanThuc: 1}`; `log`: "Thần thức cho ngươi thấy nàng bị một lời nguyền buộc phải khóc — không phải mối hại. Ngươi mở xiềng cho nàng."

**KN2 — `hg_kyngo_bia_luat_co` (Bia luật cổ)**
- `text`: "Một tấm bia đá dựng giữa tuyết, khắc chữ cổ của Giao tộc. Chữ mờ gần hết, chỉ người có thần thức mới dịch được. Gió từ bia thổi tới lạnh buốt tâm trí."
- Lựa chọn:
  1. `doc_bia` (requires `thanThuc` 2) — "Dùng thần thức dịch chữ" → `ok`: `tuViPct` 0,5; `log`: "Ngươi đọc được một dòng: 'Canh chứ không cướp. Giữ chứ không chiếm.' Đó là luật cổ của Giao — họ canh mộ, không cướp của ai."
  2. `doc_thuong` — "Cố đọc thường" → `ok`: `tuViPct` 0,2; `weakenMs`: 120000; `log`: "Chữ cổ tấn công tâm trí ngươi. Ngươi đọc được vài nét rồi phải lùi lại, đầu đau."
  3. `di_qua` — "Đi qua" → `ok`: `log`: "Ngươi không dừng, bước tiếp vào gió lạnh."

**KN3 — `hg_kyngo_giao_ho_thuc_day` (Giao hồ thức dậy)**
- `text`: "Mặt hồ băng nứt ra, một con giao lớn trồi lên chắn đường. Nó không tấn công trước — nó chỉ không cho ai đi qua, đúng như luật Giao."
- Lựa chọn:
  1. `chien_dau` — "Chiến đấu" → `fight: {monsterId: "boi_son_quy"}` → `ok`: `tuViPct` 1,0; `coin`: 12; `log`: "Ngươi hạ giao hồ. Nó rống một tiếng rồi chìm xuống, để ngươi đi." / `fail`: `weakenMs`: 300000; `log`: "Giao hồ đánh ngươi trọng thương trước khi lùi. Ngươi phải tìm đường khác."
  2. `uy_ap` (requires `daoTam` 2) — "Dùng uy áp" → `ok`: `tuViPct` 0,5; `log`: "Uy thế của ngươi khiến giao hồ cúi đầu, nhường đường. Luật Giao trọng kẻ mạnh mà giữ chữ."
  3. `rut_lui` — "Rút lui vòng khác" → `ok`: `log`: "Ngươi vòng đi, để giao hồ canh mãi mặt hồ."

> Mọi kỳ ngộ trên phải qua `kyNgoViolations` (khung `shared/src/ky-ngo.ts`): mỗi sự kiện còn lựa chọn không điều kiện (`bo_qua` / `di_qua` / `rut_lui`), `fight` đi kèm `fail`, không có kết cục nào **lấy** tiền / tu vi / cảnh giới của người chơi. `coin` / `tuViPct` là số đề xuất, chờ mô phỏng (khung ghi "chờ mô phỏng").

## 5. Lời thoại mẫu (giọng Từ điển: "ngươi", "đạo hữu", "ta"; KHÔNG "bạn"; KHÔNG chữ Hán)

- **Hàn Lão Cô** (MQ1, `offer`): "Vào lãnh địa Giao mà không xin phép thì không về được. Ngươi đã bước qua cổng, ta không cản. Chỉ dặn: hồ phía tây có mắt trận, mộ phía tây bắc có cửa đá — đừng tưởng đó là kho báu." (hướng đã sửa theo đối chiếu bản đồ J #3538: hồ Hàn Đàm ở tây, Mộ Rồng ở tây bắc — đi thẳng bắc là Đầm Sen Lạnh)
- **Đỗ Tam** (MQ2, `offer`): "Phường săn giao của ta cắm sáu lá cờ quanh hồ, hứa chia ba phần mười. Rơi về tay Giao năm người, không một ai về. Ngươi muốn gân giao, phải hỏi trước Giao có chịu cho không."
- **Liên Châu** (MQ3, `offer`): "Kẻ buôn neo thuyền ở bãi neo đắm, xích ta như xích một con thú. Giọt lệ ta khóc hóa ngọc, nhưng ngọc nào đáng bằng tự do. Ngươi mở xiềng cho ta, ta chỉ đường tới cửa đá." (kẻ buôn neo thuyền ở Bãi Neo Đắm — phía tây nam hồ, nơi có thuyền vỡ và mỏ neo; KHÔNG phải bờ đông vì bờ hồ đông không có thuyền — sửa theo J #3538)
- **Mạc Hải** (MQ3, bước `talk` cuối): "Ta cân ngọc cả đời, chưa từng cân được một chữ cổ. Mảnh bia này ghi nửa câu ta đọc nổi, nửa câu còn lại ở phía sau cửa đá. Đi đi — nhưng đừng nói ta đã bảo ngươi."

> Mọi dòng trên viết MỚI giọng Tiên Giới từ cảm hứng nguồn (không chép chữ nguyên VKTT); khi vào `dialog` NPC phải qua `npc-dialogue.test.ts` / `ngon-ngu.test.ts` (25-170 ký tự, dòng đầu là giới thiệu cố định, ghim ở `ORIG_INTROS`).

> **Liên Châu — lời kết (MQ3 / SQ2 "Giao nhân bị xích"):** hình NPC-70 hiện chỉ có MỘT dáng (đang bị xích), nên dù làm xong nhiệm vụ người chơi vẫn thấy nàng mang xiềng. Mặc định (A chốt #3538): **lời kết nói xiềng chưa tháo hết**, ví dụ: "Xiềng trên người ta vẫn còn vài vòng chặt — nhưng tâm đã nhẹ nhõm. Cảm ơn đạo hữu." Muốn có dáng đã tháo xích thì Dev A giao, Dev J vẽ thêm dáng mới + gửi trang duyệt (#3450-adjacent); **chưa duyệt thì giữ lời kết này**, KHÔNG hứa "đã tự do hẳn".

## 6. Trùng quái / trùng thưởng với Triều Khư (Đợt 4, chương 7)

Hàn Giao Lĩnh CHUNG một số quái với Triều Khư (Hàn Giao Ấu, Huyền Băng Giao, Hàn Giao Hộ Vệ, Trầm Uyên Lão Giao, Long Huyết Giao Vương — `COT_TRUYEN.md` mục 6.3). Khi cả hai bản đồ cùng chạy, Dev D nên: (a) ghi chú để KHÔNG trùng thưởng / trùng vật phẩm; (b) ưu tiên sinh ở Hàn Giao Lĩnh các quái KHÔNG có ở Triều Khư (Liệt Không Ưng, Hàn Sơn Quỷ, Bối Sơn Quy, Trấn Môn Thạch Tướng, Cổ Ấn Linh, Thanh Lân Giao, Tiểu Hàn Giao) để bản đồ có nét riêng — đúng như danh sách sinh chính mục 4. Trùm chương **Giao Hoàng** (đợt 4) KHÔNG lặp lại ở Hàn Giao Lĩnh.

## 7. Chặn đường (D / E song song — đề xuất, nhập ở giai đoạn 2)

Gợi ý hai cảnh chặn đường lấy từ encounter nguồn (viết lại theo khuôn `ambush-data.ts`, bỏ chữ Hán, không tên riêng ngoài phạm vi mục 75): `ev.hd_ho_giao_thuc_day` (phường săn giao giữ người), `ev.hd_ho_giao_nhan_bi_xich` (giao nhân bị bắt). Độ phủ (`ambushCoverageViolations`) phải đủ thì mới thêm; chi tiết để giai đoạn 2 khi bản đồ đã có `monsterCap`.

## 8. Câu hỏi mở (không chặn giai đoạn 2; mặc định ghi sẵn)

1. **Hai giao con (`thanh_lan_giao`, `tieu_han_giao`) có vào việc phụ SQ3 không?** Mặc định: CÓ (mục 4.3), nhưng CHỜ hình #3450 được người dùng duyệt; không duyệt thì đổi bước kill sang `co_an_linh`.
2. **Vùng ẩn (mục 4.4) là chuỗi riêng hay bước cuối của MQ3?** Mặc định: lời dẫn trong MQ3 mở một chuỗi vùng ẩn RIÊNG (issue sau), KHÔNG gắn `next` tự động vào mạch chính chương 7. Tên / minRealm / quái / thưởng để Dev A chốt (#3449).
3. **Tên trạm Băng Ổ Trạm:** đề xuất của G, Dev A chốt khi đăng ký bản đồ.
4. **Thưởng nhiệm vụ theo số tuyệt đối:** các con số mục 4 là SÀN 5 % làm tròn lên; nếu `can-bang` (sau khi bản đồ đăng ký + quái sinh thật) cho thấy thời gian realm 6 rút ngắn quá 5 %, giảm về sát sàn.
5. **Ba icon cốt truyện (`manh_bia_mo`, `ngoc_lam_le`, `vay_giao_non`) ai vẽ, khi nào nối?** A chốt (#3538): giao **Dev J** vẽ sẵn (J xác nhận `gan_giao` đã có, ba món này chưa có). **Chỉ nối vào game khi vật phẩm đã có trong `shared/src/items.ts`** (E nhập sau #3478), để test icon (`assets-sync.test.ts`) KHÔNG đỏ vì tham chiếu icon của vật phẩm chưa tồn tại.

## 9. Việc phải làm ở giai đoạn 2 (checklist)

1. **Tiền đề:** #3478 xong + Dev A đăng ký bản đồ `han_giao_linh` (cổng, `townName`, `monsterCap`, quái + trùm sinh thật, đo `can-bang` + bench).
2. **Từ điển:** thêm vào `shared/src/glossary.ts` + `docs/TU_DIEN_TIEN_GIOI.md` bốn NPC (Hàn Lão Cô, Đỗ Tam, Liên Châu, Mạc Hải) + hai giao con (Thanh Lân Giao, Tiểu Hàn Giao) + các tên bản đồ (Hàn Giao Lĩnh, Băng Ổ Trạm, Mộ Rồng, Đàn tế giữa hồ, Cao nguyên Gọi Triều, Đầm Sen Lạnh, Bãi Neo Đắm, Trầm Uyên Cổ Thất) trong PR `shared/` riêng (một dev khác xem). **Năm khu mới của mục 131 (tên tạm — thêm vào Từ điển 9.2):** Thuỷ Phủ Hoang Phế, Bãi Hoá Vảy, Hẻm Băng Vọng, Chuỗi Hồ Gương, Rừng San Hô Cổ. Bản phác chừa sẵn năm chỗ kỳ ngộ (`KY_NGO`, mỗi khu một chỗ) — có thể dùng để đặt ba kỳ ngộ ở mục 4.5 (gắn mỗi kỳ ngộ vào một khu, cho kỳ ngộ có địa danh cụ thể thay vì "ven hồ" chung chung).
3. **NPC + nhiệm vụ:** `shared/src/npcs.ts` (bốn NPC, dialog giọng Tiên Giới) + `shared/src/quests.ts` (ba nhiệm vụ chính + ba việc phụ, bước kill trỏ quái có thật, thưởng trong khung).
4. **Kỳ ngộ:** thêm ba sự kiện vào danh sách `shared/src/ky-ngo.ts`, qua `kyNgoViolations`.
5. **Vật phẩm cốt truyện:** `manh_bia_mo` trong `shared/src/items.ts` + bảng rơi + `ITEM_VALUE` 0 + icon.
6. **Test:** `han-giao-chuoi.test.ts` (nối liền, giver có thật + đứng trong trạm, bước trỏ quái / vật phẩm thu được, thưởng trong khung, đột biến >= 5), `han-giao-sidequests.test.ts`, `han-giao-kyngo.test.ts` (qua `kyNgoViolations`); `chuoi-truyen.test.ts` bỏ `chuaCoTruyen` của `han_giao_linh` khi có chuỗi.
7. **Cân bằng + kiểm:** `npm run can-bang -w server`, `npm run check:content`, `npm run typecheck`, `npx prettier --check .`, `npm run check:credits`, test tên cấm / CJK, TOÀN BỘ `npm test`.
8. **Móc truyện:** mỗi mẩu chữ nguyên một dòng `docs/NGUON_NOI_DUNG.md` mục 3 (`du_lieu` / `su_kien`); cập nhật bảng việc `docs/COT_TRUYEN.md` mục 11.3.
