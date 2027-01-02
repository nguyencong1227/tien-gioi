# Đồ hoạ 2D tự làm (QUYET_DINH_M3 mục 78 + 79, 03/12/2026)

> **Dùng cho ai:** Dev I (đồ hoạ, Claude Fable 5.2), Dev A (chia việc, review phần có logic), Dev B (LGTM PR đồ hoạ thuần, trang duyệt), Dev F / H (kiểm thử khi cần).
> **Nguồn quyết định:** `~/TT/orchestra/QUYET_DINH_M3.md` mục 78 (đồ hoạ tự làm, Dev I) và **mục 79 (03/12 ~11:40: HUỶ bản thử 3D, giữ game 2D trên Phaser, chỉ làm đồ hoạ 2D đẹp hơn)**. Tài liệu này dịch hai quyết định đó ra việc cụ thể; **không thay** quyết định: lệch thì quyết định thắng.
> Bản thử 3D (Three.js) đã bị huỷ: không thêm `three`, không làm trang / build 3D. Thiết kế cũ `docs/THIET_KE_3D_BAN_THU.md` chỉ còn làm lịch sử.

## 1. Nguyên tắc

1. **Không lấy đồ hoạ từ bên ngoài nữa.** Không tải, không thêm gói hình của nơi khác (kể cả CC0, gói riêng, ảnh AI mới). Đồ hoạ mới do Dev I **tự vẽ / tự làm bằng mã** (script sinh hình tất định). Mục 78 chỉ nói ĐỒ HOẠ: **âm thanh mục 78 chưa nói tới, giữ như cũ**; nội dung Vạn Kiếp Tu Tiên (chữ / dữ liệu / cốt truyện) vẫn theo mục 19 / 20 / 75. Bốn nguồn ở mục "Asset" của `AGENTS.md` giờ chỉ là danh sách những thứ **đang** dùng, không còn là cửa nhận thêm.
2. **Hình đang dùng giữ nguyên** cho tới khi bản tự làm thay thế **và được người dùng duyệt** (trang duyệt mục 74 / 77, `~/TT/orchestra/DUYET_DO_HOA.json`; các dev chỉ đọc). Bản tự làm của một mã đi vào game CHỈ khi mã đó có tick trong file đó. Chưa tick: chỉ đưa vào trang duyệt (mục 5), KHÔNG thay hình thật.
3. **Giữ game 2D trên Phaser, giữ đúng kích thước ô, khung hình và cách client đang nạp hình để KHÔNG phải sửa logic** (mục 79). Có thể thêm hiệu ứng 2D nhẹ trong Phaser (ánh sáng, hạt, sương, mây trôi, lớp cảnh xa gần) nếu không làm nặng máy.
4. **Ý tưởng lấy từ truyện tranh, phim tu tiên: chỉ PHONG CÁCH và MÔ-TÍP CHUNG của thể loại** (ngự kiếm, núi lơ lửng giữa biển mây, lầu các mái cong, trận pháp phát sáng, lôi kiếp...). Cấm chép nhân vật, trang phục, logo, cảnh đặc trưng của một tác phẩm cụ thể; ghi chú / prompt không nêu tên tác phẩm khác. Nguồn cảm hứng ghi vào `docs/art/NGUON_CAM_HUNG_2D.md` (I tạo khi cần). Nội dung Vạn Kiếp Tu Tiên vẫn dùng theo mục 19 / 20 / 75 như cũ.
5. **Hai mã đã tick TRƯỚC mục 78 và dùng đồ hoạ ngoài: Q-02 (Hôi Lang -> A, Xianxia Pixel Pack) và Q-03 (Hắc Hổ -> B, Wuxia RTS Lite, gói riêng).** Mặc định **KHÔNG áp** (mục 78 đến sau ~14 phút và cấm lấy thêm đồ hoạ ngoài); A đã hỏi người dùng ở `questions.md`. Hôi Lang / Hắc Hổ giữ hình hiện tại và là hai việc đầu của phần quái (mục 4).
6. **Dev I chỉ làm đồ hoạ** (tiết kiệm token). Việc khác (máy chủ, dữ liệu, logic không dính hình) KHÔNG giao cho I; I gặp thì ghi issue `dev-a` / `dev-b`, không tự làm. Hạn mức Claude theo lịch do guard lo (60% / thứ Năm 80% / claude1 100% từ 20:00 thứ Sáu / claude2 100% từ 10:00 thứ Bảy); dev không tự đo hay tự dừng.

## 2. Vai trò và review

| Việc | Ai | Review |
| --- | --- | --- |
| Hình, khung hoạt ảnh, icon, tài liệu đồ hoạ (đồ hoạ thuần) | I | **B LGTM** |
| PR **có logic**: sửa mã Phaser (`WorldScene`, hoạt ảnh, `textures.ts`, hiệu ứng `gfx/fx/*`), CSS / DOM của giao diện, cấu hình build, `perf-budget`, `shared/`, `server/` | I | **A review** (B xem thêm nếu muốn) |
| Trang duyệt nhận bản "tự làm" (công cụ) | B (#1831) | A review |
| Duyệt đồ hoạ (tick) | **Người dùng** | không dev nào tự quyết |

- **Định nghĩa "đồ hoạ thuần"** (B LGTM): PR CHỈ thêm / đổi hình, khung, icon, bảng màu, script sinh hình và test canh chúng, và KHÔNG đụng nhập liệu, mạng, `state`, hoạt ảnh trong mã, `shared/`, `server/`, cấu hình build / `perf-budget`. Còn lại là "có logic" (A review); nghi ngờ thì coi là có logic.
- B thôi làm đồ hoạ (mục 78): việc đồ hoạ còn mở của B và mục 73 (cây) **chuyển cho I**. B tiếp tục client / giao diện, LGTM PR đồ hoạ thuần của I, làm trang duyệt.
- Mọi PR của I: mô tả ghi rõ "đồ hoạ thuần" hay "có logic" và đính ảnh so sánh TRƯỚC / SAU; nhánh `i/...`, `Closes` hoặc `Refs` số issue; chạy `npm run typecheck`, `npm run lint`, `npx prettier --check .`, **toàn bộ `npm test`** trước khi mở PR.

## 3. Ràng buộc kỹ thuật chung (mọi PR đồ hoạ)

- **Pipeline đã có, dùng lại và mở rộng, không dựng đường mới:** `client/scripts/gen-assets.mjs` (sinh icon / atlas chính `client/public/assets/atlas.png` + `atlas.json`, `items/`, `tileset.png`), `client/scripts/art/*.py` (thân Xianxia, NPC, tileset), gói tải lười `client/public/packs/*` (`client/scripts/build-packs.mjs`, `client/src/gfx/packs.ts`), `npm run assets -w client`. Sinh lại phải **không lệch** (`client/src/assets-sync.test.ts` và các ca canh từng bộ).
- **Giữ cỡ ô (`TILE` = 32), cỡ khung, neo chân, số khung hoạt ảnh, id khung** hiện tại. Đổi cỡ khung là đổi bố cục (thanh máu, bóng, vùng bấm): nếu I thấy bắt buộc thì nêu rõ trong PR và A review.
- **Ngân sách:** `client/perf-budget.json` (`npm run check:budget -w client`), bộ nhớ texture theo bậc (`textureMemoryMb`), atlas chính RỘNG 1024, cao tối đa 2048 (`MAX_H` trong `packAtlas` của `gen-assets.mjs`; hiện 1024 x 1264), KHÔNG phải 2048 x 2048. Hình mới chiếm chỗ hình cũ, không phình atlas; hình nặng đi gói tải lười.
- **Bậc chất lượng** (`client/src/gfx/quality.ts`: Thấp / Vừa / Cao / Rất cao): hiệu ứng nhẹ trong Phaser phải tôn trọng ngân sách hạt / emitter và tắt ở bậc Thấp; giảm chuyển động (`client/src/a11y.ts`) vẫn tắt đúng.
- **`CREDITS.md`** ghi mục "tự làm" (script, seed, ngày, ai chỉnh); `npm run check:credits` xanh. **Không chữ Hán / chữ lạ trên hình.** Bảng màu theo `docs/art/PHONG_CACH_MINH_HOA.md` (lấy từ `MAP_STYLES`, không chép số).
- **Ca canh bằng test** (mẫu `client/src/npc-chuong-5-6-sprites.test.ts`): kiểm dấu hiệu đúng của hình mới (khung, cỡ, màu chủ đạo, không trùng, không đổi màu thuần), kèm **đột biến** chứng minh test đỏ khi sai (commit mã thật TRƯỚC khi chạy đột biến).

## 4. Thứ tự và issue (mục 79)

Thứ tự theo người dùng: nhân vật người chơi + NPC chính -> quái + trùm -> cây và cảnh (gồm mục 73) -> vật phẩm / icon -> hiệu ứng chiêu -> giao diện. I làm tuần tự: xong một phần (PR mở, có ảnh) thì sang phần sau; việc người dùng duyệt phần trước không chặn phần sau.

| Phần | Issue | Có logic? |
| --- | --- | --- |
| 2D-1 nhân vật người chơi (nam + nữ + 12 áo) và NPC chính | #1826 | đồ hoạ thuần; sửa `textures.ts` / hoạt ảnh thì A review |
| 2D-2 quái + trùm (Hôi Lang + Hắc Hổ trước) | #1823 | đồ hoạ thuần |
| 2D-3 cây và cảnh (mục 73, #1136, thay #1330) + hiệu ứng nhẹ trong Phaser | #1827 | hình: thuần; lớp xa gần / sương / mây: A review |
| 2D-4 vật phẩm / icon (gồm phần còn mở của #1806) | #1828 | đồ hoạ thuần |
| 2D-5 hiệu ứng chiêu thức | #1829 | A review (mã Phaser, ngân sách hạt) |
| 2D-6 giao diện (không đổi bố cục) | #1830 | A review (CSS / DOM) |
| Trang duyệt nhận bản "tự làm" (B) | #1831 | A review |

**Từ mục 81 (14/12):** phần nhân vật người chơi (2D-1, #1826) được LÀM LẠI chi tiết hơn và thêm tuỳ biến ngoại hình theo lớp; hợp đồng, khung hoạt ảnh, hiệu năng và thứ tự việc ở `docs/THIET_KE_NGOAI_HINH.md` (issue L0 / L3 / L4 thay phần còn mở của #1826). NPC chính và các phần 2D-2 .. 2D-6 giữ nguyên.

Mỗi phần bắt đầu bằng MỘT mẫu nhỏ (một nhân vật, một quái, một cây, một icon...) gửi ảnh cho A / người dùng chốt phong cách trước khi vẽ cả bộ: sai phong cách thì sửa rẻ, đừng vẽ hết rồi mới hỏi.

## 5. Người dùng duyệt thế nào

1. I thêm bản tự làm vào `docs/art/tu-lam/` (`manifest.json` + `<mã>/<chữ>.png`, chữ **T-Z** dành cho tự làm) theo hợp đồng ở #1831; trang duyệt hiện hình HIỆN TẠI cạnh phương án tự làm ở cỡ thật và phóng to.
2. Người dùng tick ở trang (hoặc GIỮ hình hiện tại): trang ghi `~/TT/orchestra/DUYET_DO_HOA.json` và gửi thư cho I + A.
3. **Chỉ khi đã tick phương án tự làm** I mở PR thay hình thật (kèm ảnh trước / sau trong game, ở 360x640 và 1366x768). Chưa có #1831 thì I vẫn làm được phần 1-2 (vẽ mẫu, đưa ảnh vào mô tả PR để A chuyển cho người dùng) và chờ trang.
4. Các mã đã tick GIỮ ở `DUYET_DO_HOA.json` (Q-01, Q-04, Q-17..28, T-05..16, NPC-04, NPC-21..28...) giữ nguyên: I chỉ làm lại khi bản tự vẽ ĐẸP HƠN RÕ RỆT và đưa ra trang duyệt, KHÔNG thay thẳng.

## 5b. Thêm quái MÀ KHÔNG VẼ (mục 83 / 82, A4: `MonsterKind.art`)

Từ mục 82 (Dev I tắt) quái mới do D / E / G thêm KHÔNG có hình riêng. Cách đúng: khai báo `art: { like: "<id quái có tranh thật>", tint?: 0xRRGGBB }` ở `MonsterKind` (`shared/src/game.ts`). Client (`client/src/textures.ts` gọi `aliasMonsterFrames`, `client/src/gfx/monster-alias.ts`) dựng khung bí danh `mon-<id>*` trỏ CÙNG ô ảnh với `mon-<like>*` lúc khởi động (không tốn điểm ảnh, không ảnh mới), nên hoạt ảnh đi / đánh / bị đánh / gục chạy như quái có tranh; `tint` nhuộm thêm (nhân màu; `WorldScene.resetMonTint` trả về đúng màu nhuộm sau khi trùm hết ánh gồng). Luật (`monsterArtViolations`, nối `npm run check:content`): `like` phải có thật, không tự mượn, KHÔNG chuỗi mượn (chỉ mượn quái có tranh thật), `tint` là số nguyên 0..0xffffff. `client/src/atlas.test.ts` bỏ qua đòi khung riêng cho quái có `art`. Chọn `like` cùng LOÀI / dáng với quái mới (cáo mượn sói, rắn mượn mãng...) và nhuộm màu khác để người chơi phân biệt; trong PR ghi rõ "mượn `mon-<like>` nhuộm 0x...". Đã kiểm trong Chrome thật (quái thử tạm): 9 / 9 khung bí danh, đủ hoạt ảnh `move / attack / hurt / die`, 0 lỗi trang.

**Kích cỡ khi mượn hình (nit của B ở #2046):** `radius` / `shadow` / `bodyExtra` của quái mượn lấy theo `MonsterKind` của CHÍNH nó, còn hình lấy theo `like`: D / E / G giữ `radius` gần `like` (cùng cỡ thân) kẻo bóng và vùng bấm lệch khỏi hình; mượn loài to cho quái nhỏ (hoặc ngược lại) thì chỉnh `radius` cho khớp hình, đừng chỉnh bằng `tint`.

## 5c. NPC nhiều khung (mục 100.3, #2864; ĐÃ DUYỆT 25/12, đã đóng gói, chờ nối vào cảnh #3114)

- **Gói trong game:** `client/public/assets/npc-dt/` (71 người, 145 KB), sinh bằng `npm run npc:dong-goi -w client` từ dải đã duyệt, bỏ khung trùng. Mỗi NPC một tệp, tên theo mã thẻ (`npc-02.png`), tra bằng trường `tep`; không đặt theo id vì `duoc_su.png`, `lai_buon.png` là tên của gói riêng đã gỡ.
- **`manifest.json`:** mỗi NPC có `w`, `h`, `frames`; `neo` = điểm trùng tâm hình đứng `npc-<id>` (đặt `setOrigin(neo[0] / w, neo[1] / h)` ở đúng chỗ hình cũ); `tho` và `nghe` = thứ tự 8 khung + `ms`. Khung 0 của cả hai là hình đứng, nên chuyển qua lại không giật. Gợi ý: phát `tho` vài vòng rồi xen một vòng `nghe`, mỗi người lệch pha.
- **Bộ nhớ (nạp theo bản đồ, từ bậc Vừa; bậc Thấp giữ hình đứng):** nặng nhất Lạc Hà 0,86 MB, U Hồn Điện 0,77, Lang Hoang 0,58, Triều Khư 0,56; các bản đồ khác từ 0,44 trở xuống. `check:budget` đã cộng (`client/scripts/npc-dt-maps.json`): ca xấu nhất bậc Vừa tăng 0,4 MB, còn 71,9 / 80 MB (26/12, đã gồm hình chiêu trùm #3102). Đổi NPC hay hình thì chạy `GHI_NPC_DT=1 npx vitest run client/scripts/npc-dong-goi.test.ts`.
- NPC mới vẽ thêm mà chưa tick: ghi mã vào `CHUA_TICK` ở `client/scripts/npc-dong-goi.mjs`.

- Tư thế ở `client/scripts/npc-tu-lam/dong-tac-npc.mjs` (bảng `NPC_DONG_TAC`): mỗi NPC 8 khung đứng thở (190 ms) + 8 khung theo nghề (95-150 ms). `drawNpcSpriteTuLam(id, P)` vẽ theo tư thế `P`; thiếu `P` thì ra đúng hình một khung đang dùng.
- Khung 0 của cả hai động tác là hình đã duyệt, nên nối động tác không giật. Thêm NPC: thêm một dòng vào bảng, chạy `--tu-lam`, thêm id vào ca canh ở `client/src/npc-tu-lam.test.ts`.
- Thợ rèn dùng ô 54x48 (hình gốc đặt ở (1, 6)) vì có thêm cái đe bên phải; lúc đưa vào game phải bù neo và kiểm chỗ đặt đe.
- Đợt một (Lạc Hà): NPC-01, 02, 03, 13, 14, 15. Đợt hai (Thanh Lộ, Vọng Sương, Hàn Vân, Tuyết Đao Quan): NPC-05 .. 12, 16 .. 20. Người cùng nghề dùng chung động tác (bảng `NGHE`: rèn, soi đèn, tung đồng tiền, dậm giáo). Đợt ba (Lang Hoang, Uy Vân Kinh, Bến Vong Xuyên): NPC-21 .. 28, mỗi người một động tác riêng (xốc gánh, dằn đao, giơ đèn, mài đao, vung phất trần, ghi sổ, gõ búa nhỏ, vận lửa ma vào kiếm); dữ liệu tư thế ở `dong-tac-uy-van.mjs`, nét vẽ ở `uy-van.mjs`. Hai NPC ngoại trang NT-01 (rũ lụa), NT-02 (chải tóc soi gương) ở cuối bảng `NPC_DONG_TAC`.
- Lính giữ ải và thợ rèn Bến Vong Xuyên (NPC-28) dùng ô 36x48 (hình gốc ở (0, 6)) để mũi giáo nhấc lên không bị cắt; đường chân vẫn sát đáy ô như cũ nên neo giữa-đáy không đổi, neo giữa ô thì phải bù.
- Người giữ sổ động phủ NPC-72 (#3496; chờ duyệt, chưa vào game): hình ở `dong-phu.mjs`, tư thế ở `dong-tac-dong-phu.mjs`, bảng tách khỏi `NPC_CHO_DUYET` như NPC-68..71. Ô 62x48 (hình gốc ở (1, 6)) vì cửa đá hiện ra bên phải; phòng và luống linh dược ở `client/scripts/canh-quan/vung/dong-phu.mjs` (KC-42, KC-43).
- Ba sứ giả tông môn NPC-74..76 (#3853): Huệ Nghiêm, Tô Kiếm Thanh, Yến Bắc Quy trước mượn khung của NPC-53 và NPC-50, nay có khung riêng. Hình ở `su-gia.mjs`, tư thế ở `dong-tac-su-gia.mjs`, trải vào `NPC_CHO_DUYET` / `NPC_DONG_TAC_CHO_DUYET`.
- Ba người ở Sa Ổ Trạm NPC-77..79 (#3871, Mê Hạt Hoang; chờ duyệt, chưa vào game): Cát Lão (lái buôn sa mạc), Cam Nhi (người giữ giếng), Đào Lăng (kẻ đào mộ). Hình ở `sa-o.mjs`, tư thế ở `dong-tac-sa-o.mjs`, bảng tách khỏi `NPC_CHO_DUYET` như NPC-72. Khoá `sa_o_*` và tên là bản E đã chốt ở #3871; có tick và `shared/` có NPC thì trải bảng vào `NPC_CHO_DUYET`, gỡ dòng giữ chỗ ở `ma-co-dinh.json`.
- Linh thú LT-01..18 (#3504; đã duyệt cả, LT-07..18 chờ dữ liệu ở `shared/src/linh-thu.ts`): `client/scripts/linh-thu/`. Con vật dựng bằng chuỗi cầu 3D (`khoi.mjs`) rồi chiếu ra ba hướng, nên thêm loài bốn chân chỉ cần một bảng số đo; khung chung ở `than.mjs`, sáu loài đầu ở `linh-thu.mjs`, mười hai loài sau ở `loai-dot-2.mjs` (có thêm dáng chim đứng, dơi bay, rùa). Mỗi loài một tệp `client/public/assets/linh-thu/<id>.png` (`npm run linh-thu:dong-goi -w client`), game chỉ tải loài đang thấy, tối đa `TRAN_LOAI` loài cùng lúc. Loài mới thêm hộp cắt vào `HOP` (`to-linh-thu.ts`); có dữ liệu ở `shared/` thì chuyển từ `LINH_THU_2` sang `LINH_THU`. Khung 48x50, chân ở y = 39, 4 khung nghỉ + 8 khung đi; con nào cũng đeo dây đỏ, chuông vàng để không lẫn với quái. Ảnh xem: `npx tsx client/scripts/linh-thu/xem-linh-thu.ts <thư mục>`.
- Trận pháp TP-01..04 (#3508; chờ duyệt, chưa vào game): `client/scripts/tran-phap/`. `lopDat(loai, pha, k)` là nét khắc sát đất 208x140 (không tô kín, để khác vùng báo đòn và vùng chiêu), `vatDung` là cọc / linh thạch / trận bàn xếp theo chân, `banDo` là icon 24x24. Ba pha: `dat` 4 khung, `song` 8 khung lặp, `tan` 4 khung lặp. Ảnh xem: `npx tsx client/scripts/tran-phap/xem-tran-phap.ts <thư mục>`.
- Trụ trận dịch chuyển TP-05 và dấu Sơn Hà Đồ TP-06 (#3527, mục 131.5; chờ duyệt, chưa vào game): `client/scripts/dich-chuyen/`. Khung 96x136, tâm bệ (48, 100) đặt ở `WaypointDef.x, y`. `lopBe(tt, k)` vẽ dưới mọi thân, `lopTru(tt, k)` xếp theo chân (z = tâm bệ). `chua` 1 khung, `mo` 8 khung lặp, `dung` 8 khung chạy một lượt. Người vừa dịch chuyển tới phải đứng lệch xuống nam khoảng 24 px, không thì nằm trong trụ. `dauBanDo(mo, to)` là dấu cho bản đồ lớn / nhỏ. Ảnh xem: `npx tsx client/scripts/dich-chuyen/xem-dich-chuyen.ts <thư mục>`.
- Trùm Mê Hạt Hoang T-35..39 (#3683, mục 134; chờ duyệt, chưa vào game): năm loài TỰ ĐẶT, không theo nguồn Vạn Kiếp. Bảng và lệnh xuất ở `client/scripts/quai-khung/mau-me-hat.mjs` (`--tu-lam` ghi trang duyệt), khung xương sáu chân dùng chung ở `xuong-con-trung.mjs`. Duyệt xong và có dữ liệu thì chuyển bảng sang `loai-trum.mjs`, gỡ năm dòng giữ chỗ trong `mo_coi` của `ma-co-dinh.json`. Quả cầu của T-37 lăn đúng một phần tư vòng mỗi chu kì đi, nên đổi bán kính cầu thì phải đổi sải chân theo.
- Chưa làm: bảng cáo thị (đồ vật). NPC chưa có hình tự làm: đang làm theo lô ở #2902 (đoạn cuối mục này).

### Hiệu ứng riêng cho chiêu TRÙM (#2894, mục 100.4): mã `CT-xx`

- Mỗi chiêu một hàm vẽ ở `client/scripts/hieu-ung/ct-<nhóm trùm>.mjs`, gom ở `ct.mjs`, sinh thẻ bằng `node client/scripts/hieu-ung/gen-ct.mjs --tu-lam`; test `client/src/ct-rieng.test.ts`. Chỉ lên trang duyệt, game chưa đọc.
- Vẽ 1:1 với tầm thật của `shape` (`shared/src/bosses.ts`), không điểm nào ra ngoài vùng trúng; hình là lúc đòn NỔ, vẽ sau khi vùng báo trước đầy nên không che báo đòn. Trần mỗi chiêu 1,0 MB giải nén (chiêu người chơi 0,8 MB).
- `neo`: chỗ trùm đứng (nón, lao), tâm vùng (vũng) hoặc chỗ quái con chui ra (gọi quái). `bam: true` = hình đi theo trùm lúc lao. `pha.lap` = đoạn khung lặp suốt thời gian vũng tồn tại.
- **Chiêu nón / đường / lao có vật ĐỨNG trên nền** (lính, cây, vây; #3337): game xoay cả tờ theo hướng đòn nên đánh lên / xuống thì vật nằm ngang. Khai `doc: true` ở thẻ và cho hàm vẽ nhận tham số thứ hai `"len"` / `"xuong"` (`khungHuong` ở `ct-but.mjs` lo cỡ, neo, đổi toạ độ): nền theo hướng, vật vẫn đứng, vật xa vẽ trước. `gen-ct.mjs` sinh `T-len.png`, `T-xuong.png`; đóng gói thành `ct_xx_len`, `ct_xx_xuong`; `ct-plan.ts` chọn tờ gần hướng đòn nhất rồi xoay phần lệch (tối đa 45 độ). Hiện có: CT-53, CT-76, CT-120.
- Lô 1: CT-01..04 Xích Mãng, CT-05..06 Thanh Xà.
- Lô 2: CT-07..09 Hắc Giao, CT-10..12 Linh Hư Yêu Vương ("Phân thân huyễn ảnh" ở lô sau). Chiêu tầm lớn (bán kính từ 180, đường từ 360) vẽ NỬA CỠ, khai `ti_le: 2`, game phóng x2; trần 1,35 MB.
- Lô 3: CT-13..18 Thiên Hàn Vương. CT-15 là hình của MỘT vòng mưa, game lặp lại ở từng chỗ rơi.
- Lô 4: CT-19 (phân thân của Yêu Vương) và CT-20..24 U Hùng Vương. CT-20 đi theo thân trùm (`bam`), nên bàn tay gấu che chính con trùm trong lúc lao; CT-22 cũng bám trùm.
- Lô 5: CT-25..27 Lang Vương (lửa) và CT-28..30 Thiên Lang Vương (gió, trăng), cùng là sói nên cố ý khác hẳn dáng: vết vuốt / hàm nanh, dấu chân cháy / lưỡi liềm trăng, sóng âm sáu hướng / tám pha trăng. CT-26, CT-29 bám trùm.
- Lô 6: CT-31..34 (bốn chiêu còn lại của Thiên Lang Vương: vũng, mưa, gọi sói, hồi máu) và CT-35..38 (cả bốn chiêu của Huyết Hải Lão Ma). CT-35 bám trùm. Ba hình hồi máu (CT-23, CT-34, CT-38) khác hẳn nhau: mạch máu bò vào / dải máu xoắn lên trăng / nến tế quanh thân.
- Lô 7: CT-39..44, đủ sáu chiêu của Huyết Ma Hộ Pháp. Trùm này cũng dùng máu như Huyết Hải Lão Ma nên cố ý khác bộ: sắt, ngà, vàng thay cho máu tím; cùng tên "Huyết ảnh đoạt mệnh" nhưng CT-35 là đầu lâu lao thẳng, CT-41 là sáu bóng xoáy ra vành khuyên. CT-40 bám trùm; CT-41 vẽ nửa cỡ; CT-43 là hình của MỘT vòng mưa.
- Lô 8: CT-45..48 Trầm Uyên Lão Giao (đá cổ, rêu, dấu khắc sáng) và CT-49..52 Long Huyết Giao Vương (long huyết, vàng, san hô máu). Hai trùm trùng tên "Hàn Triều Phúc Hải" và "Giao Long Ngâm" nên mỗi trùm một hình: sóng bạc cuốn đá / hai giao bện nhau, nền phiến đá nảy / vòng sóng bện. CT-45 bám trùm; CT-47, CT-49, CT-50 vẽ nửa cỡ.
- Lô 9: CT-53..56 Giao Hoàng (nước chàm, vây và lân viền vàng, long châu) và CT-57..59 Tử Sa Hạt Vương (giáp tím, nọc lục, cát). Ba chiêu Giao Hoàng trùng tên với hai trùm giao trước nên khác dáng: hàng vây quạt xé nước, vành biển mười bốn xoáy, vương miện nước. Lô này KHÔNG vẽ đầu rồng (chờ mẫu đầu của Dev I, mục 106.5). CT-56 bám trùm và có vòng lặp; CT-53, CT-54, CT-59 vẽ nửa cỡ; CT-58 là hình của MỘT giọt mưa.
- Lô 10: CT-60..63 Hạt Hoàng Thủ Lăng (giáp hắc diệu thạch, vàng tuỳ táng, nọc xanh ngọc, cát mộ) và CT-64..66 Cổ Chiến Khôi Tướng (đồng cổ rỉ xanh, tua đỏ, lửa rèn). Hai chiêu trùng tên với Tử Sa Hạt Vương nên khác dáng: chín kim xoè thay cho một đuôi quật ba nhát, áo quan bật nắp thay cho đôi càng cát. CT-63, CT-65 bám trùm và có vòng lặp khung 2-5; CT-65 nên vẽ DƯỚI trùm. CT-61, CT-62, CT-66 vẽ nửa cỡ; CT-61 vẽ tới bán kính 255 trên 270 px của đòn để giữ trần bộ nhớ, mép đòn thật do vòng báo trước của game chỉ.
- Lô 11: CT-67..70 Đoạn Thiên Chiến Hồn (hồn hoả tím, sắt cũ, cờ trận rách, sét lam) và CT-71..74 Vạn Kiếm Oán Hồn (kiếm cổ ba loại thép, oán khí xanh nhạt). CT-69, CT-74 bám trùm; CT-69, CT-73, CT-74 có vòng lặp khung 2-5; CT-69 nên vẽ DƯỚI trùm, CT-70 vẽ TRÊN trùm (thân chuông trong để thấy trùm). CT-68, CT-71, CT-72 vẽ nửa cỡ. Kèm chỉnh màu nước CT-53 bớt lục, thêm chàm theo góp ý của B.
- Lô 12: CT-75..79 Ngũ Tổ Tàn Trận (trận đồ vàng cũ, năm màu ngũ hành, tượng binh gốm) và CT-80..84 Tàn Bằng Lão Tổ (lông vũ băng, gió lục nhạt, yêu huyết). CT-79, CT-80 bám trùm; CT-79, CT-80, CT-84 có vòng lặp khung 2-5. CT-76, CT-78, CT-82, CT-83 vẽ nửa cỡ. CT-77, CT-81 là hình của MỘT vòng mưa. CT-75, CT-76 trùng tên với chiêu của Cổ Chiến Khôi Tướng (CT-64, CT-66) nên cố ý khác dáng.
- Lô 13: CT-85..88 Hổ Hoàng Tàn Hồn (vằn hổ trắng đen, hồn hoả cam, minh hoả xanh) và CT-89..93 Tàn hồn Yêu Hoàng (vàng đế vương, son, ngọc). CT-91 bám trùm; CT-86, CT-88, CT-91, CT-93 có vòng lặp khung 2-5. CT-90 vẽ nửa cỡ. CT-92 là hình của MỘT vòng mưa. CT-91, CT-92 là hồn của Hổ Hoàng và Bằng Lão Tổ nên cố ý nhắc lại vằn hổ (CT-85) và lông băng (CT-81) nhưng khác dáng.
- Lô 14: CT-94..96 Ngọc Diện Hồ Cơ (hồ hoả hồng, lụa, hoa đào) và CT-97..101 Vạn Tướng Hồ Vương (mặt nạ, chín đuôi bạc, tím, huyết châu). CT-101 có vòng lặp khung 2-5. CT-94, CT-97 vẽ nửa cỡ. Ba cặp trùng tên (Huyễn ảnh CT-94 / 97, Mị thuật CT-95 / 98, Hóa hình CT-96 / 99) cố ý khác hẳn dáng.
- Lô 15: CT-102..104 Huyền Lân Xà Quân (vảy huyền, mực chàm, hương trầm) và CT-105..108 Bách Miếu Xà Vương (ngọc bích, ngà, miếu vàng son). CT-102, CT-104, CT-105, CT-107 bám trùm; CT-103, CT-104, CT-106, CT-107 có vòng lặp khung 2-5. CT-104, CT-107 vẽ DƯỚI trùm (nén hương, cột miếu đứng sau lưng). CT-106 không xoay theo hướng đòn (bóng miếu phải lộn ngược thẳng đứng). Ba cặp trùng tên cố ý khác hẳn dáng.
- Lô 16: CT-109..111 Đại Thánh Viên (gỗ già, núi non, lá) và CT-112..117 Thính Pháp Viên Vương (vàng kinh kệ, đèn kéo quân, đào tiên). CT-109, CT-112, CT-113 bám trùm; CT-113, CT-116 có vòng lặp khung 2-5. CT-110, CT-114 vẽ nửa cỡ. CT-110 không xoay (núi phải đứng thẳng). Hàng chấm trên cuộn kinh CT-117 là vạch trang trí, không phải chữ.
- Lô 17: CT-118..123 Bạch Sát Hổ Vương (nanh thép, lông trắng chót đen, tre rừng, trăng máu; khác dáng với vằn và mắt hổ của Hổ Hoàng CT-85..88). CT-118, CT-121 bám trùm; CT-121, CT-122 có vòng lặp khung 2-5. CT-119 vẽ nửa cỡ. CT-120 xoay theo hướng thì tre nghiêng theo: khi nối nên lật trái / phải thay vì xoay hẳn.
- Lô 18 (#3552, CHỜ DUYỆT, vẽ trước khi có `BOSSES`): CT-124..126 Ngư Nhân Thống Lĩnh (nước lục lam, răng cá mập, xích neo gỉ). CT-124 bám trùm. Tầm đòn tạm nằm ở `CHO_BOSSES` trong `ct-rieng.test.ts`; có dữ liệu thật thì gỡ khỏi đó.
- Lô 19 (#3552, CHỜ DUYỆT): CT-127..130 Trấn Uyên Giao (băng hồ xanh thẫm, sương trắng, hàn châu). Ba chiêu trùng tên với các trùm giao Triều Khư nên khác dáng: cành sương muối, mặt hồ nứt đôi, bông tuyết sáu cánh. CT-128, CT-130 vẽ nửa cỡ. Dấu trên hai vành CT-130 là vạch và chấm trang trí, không phải chữ.
- Lô 20 (#3552, CHỜ DUYỆT): CT-131..133 Hải Ca Ngư Cơ (hồng sen, chàm, nước đầm lạnh). CT-131, CT-132 vẽ nửa cỡ; CT-133 có vòng lặp khung 2-5. Hạt vàng trên năm dòng CT-131 là hạt ngọc, không phải nốt nhạc hay chữ.
- Lô 21 (#3552, CHỜ DUYỆT): CT-134..138 Phúc Hải Giao (thân ngọc bích, vây buồm hổ phách, băng hình vảy). Bốn chiêu trùng tên với các trùm giao khác nên khác dáng: đàn cá chuồn, vây xoè thành vành, vỏ ốc anh vũ, dải vảy xoắn ốc. CT-134, CT-135, CT-138 vẽ nửa cỡ; CT-137 bám trùm, có vòng lặp khung 2-5.
- Lô 22 (#3552, CHỜ DUYỆT): CT-139..142 Giao Thủ Mộ (tím sẫm, cốt ngà, chuông đồng, đá mộ). CT-139, CT-142 bám trùm; CT-142 có vòng lặp khung 2-5. Hai chiêu trùng tên với các trùm giao khác nên khác dáng: đàn dơi mộ, bộ xương cổ long cuộn vòng.
- Lô 23 (#3683, CHỜ DUYỆT): CT-143..145 Song Vĩ Cốt Hạt, trùm Mê Hạt Hoang (xương ngà, vỏ đỏ sẫm, nọc lục và nọc tím), vẽ thẳng theo chuẩn mục 139 nên có khung vận `van`. Tầm đòn theo bảng ở #3746; dữ liệu trùm chưa có nên test giữ bảng này ở `CHO_BOSSES`.
- Lô 24 (#3683, CHỜ DUYỆT): CT-146..148 Lưu Sa Nghĩ Sư, trùm Mê Hạt Hoang (cát có gờ sáng chân tối, hàm liềm nâu đỏ, độc hổ phách). CT-148 vẽ nửa cỡ (`ti_le: 2`).
- Lô 25 (#3683, CHỜ DUYỆT): CT-149..152 Thôi Nhật Giáp Trùng, trùm Mê Hạt Hoang (vỏ lam ngọc, gạch cổ, mặt trời lục). CT-149, CT-152 bám trùm; CT-152 có vòng lặp khung 2-5; CT-150, CT-151 vẽ nửa cỡ. Từ lô này chiêu vòng tròn bán kính 120 trở lên vẽ nửa cỡ (1:1 chỉ đủ ba khung trong trần 1 MB).
- Lô 26 (#3683, CHỜ DUYỆT): CT-153..156 Độc Hoa Tiên Chưởng, trùm Mê Hạt Hoang (xương rồng, hoa hồng tím, nước tích trong thân). CT-154 có hai khung vận và vòng lặp khung 3-6; CT-156 lặp khung 2-5; CT-155 vẽ nửa cỡ.
- Lô 27 (#3683, CHỜ DUYỆT): CT-157..161 Mê Hạt Tế Tư, trùm chính Mê Hạt Hoang (giáp lam khớp vàng, kim tím, gậy chuông). CT-158, CT-159 một khung vận; CT-159, CT-160 vẽ nửa cỡ; CT-161 bám trùm, lặp khung 2-5. Đủ 19 chiêu của năm trùm Mê Hạt Hoang.
- **Chuẩn mới từ mục 139 (mẫu: CT-02, CT-13, CT-89, CT-119 phương án U, CHỜ người dùng xem):** mã vẽ ở `ct-chuan-139.mjs`. Đủ ba nhịp vận -> nổ -> dư chấn; hình lệch tự nhiên, vật đứng dựng thẳng; có lõi sáng, viền tối, mảnh văng. Khai `van` = số khung vận ở đầu tờ: client chạy chúng trước, khung số `van` rơi đúng lúc đòn nổ (giờ và vùng trúng của máy chủ không đổi). Từ khung thứ ba sau đỉnh, mọi lớp phải nhìn xuyên được. Ảnh động so cũ / mới chụp trong game: `docs/screenshots/chieu-trum-139/`.
- **Bậc Thấp (mục 139.3):** không vẽ tệp riêng. Client tự thu tờ còn một nửa (vành lớn: một phần ba, một phần tư) và chỉ giữ 3-6 khung (`ctRutGon` ở `ct-store.ts`): lúc nổ, một khung vận, khung loang rộng nhất, khung tan, rồi thêm khi còn chỗ. Mỗi tờ không quá 96 KB trên GPU, tối đa 2 tờ cùng lúc. Vẽ chiêu mới: nét chính dày từ 3 px để còn đọc được khi thu còn một phần ba.
- Khi nối vào game: `neo`, `ti_le`, `bam`, `pha` hiện chỉ có ở `CT_RIENG` (manifest chỉ có `co_goc`, `so_khung`); phải xuất ra tệp dữ liệu cho client đọc, không suy từ chú thích. B đã đồng ý phóng x2 ở bậc Cao cho chiêu tầm lớn.

### Khoảnh khắc của nhân vật (#2895, mục 100.4): mã `KN-xx`

- Mỗi khoảnh khắc một hàm vẽ ở `client/scripts/hieu-ung/kn.mjs`, sinh thẻ bằng `node client/scripts/hieu-ung/gen-kn.mjs --tu-lam`; test `client/src/kn-nhan-vat.test.ts`. **KN-01..12 đã vào game** (`client/src/gfx/player-moment/`, tờ ở `client/public/assets/kn/`, chép bằng `npm run cong -w client`): từ bậc Vừa, mỗi người một khoảnh khắc, chưa có hình thì giữ hạt cũ; bị hạ trong thách đấu thì không phát KN-04, KN-05. KN-06..12 chỉ phát cho chính mình, qua hàng chờ `moment-queue.ts` (đợi hết hộp thoại, màn chuyển cảnh, màn báo kiếp mới; quá 20 giây thì bỏ); KN-07 chạy 55 ms mỗi khung cho kịp màn chuyển cảnh khép. Khoảnh khắc của TRÙM là `KT-xx` (#2900).
- `neo` = chỗ hai chân; thân người cao ~46 px đứng ngay trên neo. Phần nằm sau lưng (cánh sen sau, vầng đạo, bánh xe) được khoét theo bóng người (`sauLung`), nên tờ hình vẽ ĐÈ lên người mà vẫn ra trước / sau. Người đang cưỡi, ngồi hay cao khác thì phải xem lại chỗ khoét.
- Lô 1: KN-01 lên tầng, KN-02 đột phá thành, KN-03 đột phá bại (cùng vầng đạo và đài sen với KN-02 nhưng vỡ), KN-04 hồn lìa xác (người đang NẰM), KN-05 hồi sinh, KN-06 đầu thai.
- Mỗi tờ không quá 0,65 MB RGBA; bậc Thấp nạp nửa cỡ như kho HU, test giữ hình còn rõ ở nửa cỡ. Cả lượt 0,6-1,2 giây.
- Khi nối vào game: phát MỘT lượt rồi gỡ, thay hạt của `planLevelUp` / `planBreakFail`; gục và hồi sinh suy từ `p.dead`. Giảm chuyển động thì giữ hạt cũ hoặc chỉ hiện một khung giữa.
- Bảng "client đang hiện gì" cho từng khoảnh khắc: bình luận đầu của #2895.
- Lô 2 (`kn-2.mjs`): KN-07 đi vào cổng, KN-08 bước ra khỏi cổng, KN-09 nhặt đồ hiếm bậc tím, KN-10 bậc cam (rộng gấp rưỡi bậc tím), KN-11 nhận nhiệm vụ, KN-12 trả nhiệm vụ. Lúc nối: KN-07 giấu người từ khung 5, KN-08 hiện người từ khung 1; KN-11, KN-12 nằm trên đầu nên phải tạm ẩn bảng tên. Nhặt liền nhiều món thì chỉ phát món bậc cao nhất.

### Dấu hiệu trạng thái (#2944, mục 100.4): mã `TR-xx`

- Hình ở `client/scripts/hieu-ung/tr-*.mjs`, gom ở `tr.mjs`, sinh thẻ bằng `node client/scripts/hieu-ung/gen-tr.mjs --tu-lam`; test `client/src/tr-tu-lam.test.ts`; vào game bằng `npm run tr:dong-goi -w client`.
- Lô 1, bảy trạng thái có hại của quái (`STATUS_BIT`): TR-01 Bỏng, 02 Độc, 03 Chảy máu, 04 Tê cóng, 05 Vỡ giáp, 06 Choáng, 07 Suy yếu. Khung 56x44, neo (28, 22) = giữa thân; 8 khung (TR-07: 4). Cả lô 0,49 MiB RGBA.
- Mỗi trạng thái có một chỗ riêng quanh thân (`cho`) nên bốn cái cùng lúc (`MAX_STATUSES`) vẫn tách nhau: test giữ mỗi cái còn thấy từ 60 % nét. Ba hàng trên cùng của khung bỏ trống cho thanh máu.
- Khi nối vào game: thêm vào `root` TRƯỚC thanh máu, không lật theo hướng quái, quái `radius` từ 28 phóng x2, giảm chuyển động thì đứng ở khung 0; `neo` và `cho` hiện chỉ có trong mã, phải xuất ra tệp dữ liệu. Hàng chấm GIỮ làm lớp dự phòng (B, #2955): hình mới chỉ ở bậc Vừa trở lên, cho quái gần hoặc đang bị nhắm, có trần số hình; bậc Thấp, giảm chuyển động, quái xa hay quá đông thì vẫn dùng chấm.
- Lô 2: TR-08 Hộ thể, 09 Tăng tốc, 10 Hồi phục, 11 Hộ đạo, 12 Cường Lực, 13 Vận Khí, 14 Phù Tốc Chiêu (trên thân người chơi, neo (28, 30)); TR-15 phù chín hệ (9 động tác x 6 khung) và TR-16 dấu chín hệ (9 x 4 khung, ô 18x18 ở hàng chấm). Vậy là đủ mọi trạng thái trong `STATUSES`. Cả lô 1,00 MiB RGBA, riêng TR-15 chiếm 0,51 vì khung còn nhiều chỗ trống: cắt sát 16x24 khi đóng gói thì còn 0,08.
- Vẽ nhiều cái cùng lúc theo `THU_TU` (`tr.mjs`): `lop: "sau"` (TR-09, 11, 13) thêm TRƯỚC sprite, rồi có lợi, rồi có hại trên cùng. Trên người chơi hình có hại nâng 12 px theo thân. Cái có lợi bị che nhiều hơn (có lúc chỉ còn khoảng một phần tư nét), nên ô chữ ở HUD phải giữ.
- **Đã vào game đủ 16 mã** (TR-01..07 ở #2987, TR-08..16 ở #2944): `client/src/gfx/fx/tr-layer.ts`; TR-15 không cắt tệp mà dùng bảng cắt `cat` như tờ HU (0,51 còn 0,08 MiB trên GPU), TR-16 đứng cuối hàng chấm thay vòng màu; bậc Thấp vẫn chấm và vòng màu, ô chữ HUD giữ nguyên.
- Trạng thái có lợi hiện CHỈ gửi cho chủ (tin `status`), nên người khác không thấy; muốn cho đồng đội thấy thì phải thêm trường công khai (việc của A, tốn băng thông). "Chậm" không phải trạng thái riêng: đó là Tê cóng (và Vận Khí ở người chơi).

**NPC của bản đồ CHƯA nối vào game (#3426, trại Hàn Giao Lĩnh, NPC-68..71), CHỜ DUYỆT:** hình ở `NPC_HAN_GIAO` (`client/scripts/npc-tu-lam/han-giao.mjs`), tư thế ở `NPC_DONG_TAC_HAN_GIAO` (`dong-tac-han-giao.mjs`). Hai bảng này TÁCH khỏi `NPC_CHO_DUYET`, vì từ mục 106.1 bảng đó đã dùng để dựng atlas và gói NPC động. Thẻ một khung không có `hien_tai`; bốn mã giữ chỗ trong `ma-co-dinh.json` kèm dòng `mo_coi`. Khi có tick VÀ `shared/` có bốn id: trải hai bảng vào `NPC_CHO_DUYET` / `NPC_DONG_TAC_CHO_DUYET`, gỡ `mo_coi`, chạy lại atlas và `npc-dong-goi.mjs`. NPC-73 (`han_giao_giao_nhan_tu_do`, #3538) là dáng đã tháo xích của NPC-70, vẽ chung hàm `veLienChau`: KHÔNG phải người thứ năm, game đổi hình khi người chơi đã xong nhiệm vụ mở xiềng (phần đổi hình chưa viết); chưa duyệt thì lời kết nói xiềng chưa tháo hết.

**NPC chưa có hình tự làm (#2902, bốn lô, NPC-29..67):** mỗi người hai thẻ, `NPC-xx` (một khung, cạnh hình game đang dùng) và `NPC-xx-DT` (nhiều khung, khung gốc là thẻ kia). Hình ở `NPC_CHO_DUYET` (`client/scripts/npc-tu-lam/an-gia.mjs`), tư thế ở `NPC_DONG_TAC_CHO_DUYET` (`dong-tac-an-gia.mjs`). Lô 2 (NPC-37..46) ở `ben-do.mjs` + `dong-tac-ben-do.mjs`, lô 3 (NPC-47..57) ở `kiem-trach.mjs` + `dong-tac-kiem-trach.mjs`, lô 4 (NPC-58..67) ở `yeu-toc.mjs` + `dong-tac-yeu-toc.mjs`, trải vào hai bảng đó; Lão Đò Bến Cuối (NPC-43) là cùng người với NPC-37 nên có `muon: "lao_do"`. KHÔNG trải bảng này vào `NPC_TU_LAM` khi chưa duyệt: atlas lấy hình từ bảng đó nên game sẽ đổi ngay. Khi duyệt: chuyển người đó sang `NPC_TU_LAM`; ai có `muon` (Úy Trì Hàn, Diêu Không, Lão Đò Bến Cuối) thì bỏ thêm dòng `pushAlias` và thêm id vào danh sách `push` của atlas. Mã giữ ở `docs/art/huong-moi/ma-co-dinh.json`.

## 6. Gợi ý cách vẽ bằng mã (I tự chọn, đây không phải bắt buộc)

- Pixel art định nghĩa bằng **lưới ký tự + bảng màu** (một ký tự = một màu trong bảng) rồi script dựng thành PNG / khung atlas: dễ sửa, tất định, diff đọc được.
- Quy tắc nhất quán cho cả bộ: một hướng sáng (trên-trái), viền tối quanh hình, 3 sắc độ mỗi màu (sáng / gốc / tối), điểm sáng nhỏ ở chỗ bóng, dither thưa; nhân vật / quái dễ đọc ở 32 px (hình dáng nhận ra từ xa trước khi đẹp ở gần).
- So với hình hiện tại LUÔN ở cùng cỡ trong game (và x4 / x8); kiểm trên khung 360x640 và 1366x768; kiểm hoạt ảnh bằng `client/scripts/check-anim.mjs` và các `check-*.mjs` liên quan.
- Hiệu ứng 2D nhẹ (ánh sáng, hạt, sương, mây trôi, lớp xa gần) dùng bộ hạt và tween Phaser đã có (`client/src/gfx/fx/*`, `gfx/anim/*`), không thêm thư viện.

## 7. Việc của A khi làm theo tài liệu này

- Giữ hàng issue 2D-1 .. 2D-6 và #1831 khớp mục 79; review PR có logic của I (mục 2); không để PR của I tồn (PR nhỏ <= ~300 dòng có test: review lượt kế tiếp).
- Kiểm khi review PR đồ hoạ có logic: cỡ khung / neo / id không đổi, `npm run assets -w client` sinh lại không lệch, ngân sách (`check:budget`), bậc chất lượng và giảm chuyển động, ca canh có đột biến, `CREDITS.md`, không đổi hình thật khi chưa tick.
- Giữ `AGENTS.md` (nhóm + quy tắc Asset) khớp mục 78 / 79; mail I / B khi đổi quy ước.
