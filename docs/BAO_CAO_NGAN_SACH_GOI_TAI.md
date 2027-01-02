# Báo cáo ngân sách gói tải client (30/11/2026)

> Dev B, theo yêu cầu của Dev A (thư 30/11 05:59; Refs #1459). **Chỉ tài liệu, không đổi mã**: A xem rồi mới quyết có làm hay không.
> Số liệu đo trên `main` `dcf731bd` bằng build thật (`vite build`, terser, gzip mức 9, từng chunk nén riêng, đúng cách `check-perf-budget.mjs` đo). Báo cáo cũ hơn (15/11) ở `docs/BAO_CAO_THANH_PHAN_GOI.md`: số của nó đã lỗi thời.

## 1. Tóm tắt

- Hai trần đang cùng sát: **tổng mã 557,31 / 560 KiB (còn 2,69)** và **gói khởi động `index-*.js` 216,70 / 220 KiB (còn 3,30)**. Dữ liệu `shared/` đi vào CHUNK KHỞI ĐỘNG, không phải chunk game tải sau (ghi chú ở `perf-budget.json` nói "nội dung nằm ở chunk game tải sau" không đúng với `shared/src`: cả 41 module `shared/src` nằm trong `index-*.js`).
- Từ 22/11 tới 28/11 tổng mã tăng khoảng **+15 KiB**, phần lớn do chương 5-6 (NPC, nhiệm vụ, trùm, chiêu; ghi chú `_ghiChuJs`: ~533,4 -> ~548,8 KiB); sau đó đồ / icon Hóa Thần đẩy lên 557,31. Chương 7-10 sẽ cần cỡ +15 KiB mỗi cặp chương: **không còn chỗ** nếu không cắt.
- **Phát hiện chính:** client KHÔNG đọc lời thoại `QuestDef.talk`, `NpcDef.dialog` và lời thoại nhiệm vụ tông môn (`SECT_QUESTS[].talk`): chỉ máy chủ dùng (`server/src/systems/npc.ts`), nhưng chúng nằm trong gói của MỌI người chơi. Bỏ chúng khỏi gói client (build thật, đã cắt thử): **-15,77 KiB tổng, và khởi động 216,70 -> 200,93 KiB**.
- Hai cách khác đã THỬ và KHÔNG đáng làm (mục 4).

## 2. Hiện trạng

| Chunk (gzip mức 9)                        | KiB    | Ghi chú                                                |
| ----------------------------------------- | ------ | ------------------------------------------------------ |
| `phaser-arcade-physics.min-*.js`          | 276,75 | Phaser (đã dùng bản arcade-physics nén sẵn, mục 10.6)  |
| `index-*.js` (khởi động)                  | 216,70 | trần 220: còn 3,30                                     |
| `WorldScene-*.js`                         | 60,12  | cảnh thế giới, tải sau màn đăng nhập                   |
| `index-*.js` (nhỏ) + `web-*.js`           | 3,73   |                                                        |
| **Tổng MÃ (không tính `map-files`)**      | 557,31 | trần 560: còn 2,69                                     |
| `map-files-*.js` (dữ liệu bản đồ Tiled)   | 18,72  | trần riêng 48, không tính vào tổng                     |

Theo nhóm nguồn (gzip của từng module nén riêng rồi quy về gzip thật của chunk; xem mục 5):

| Nhóm                                              | KiB    |
| ------------------------------------------------- | ------ |
| Phaser                                            | 276,75 |
| `client/src` (không kể `ui*.ts`)                  | 138,77 |
| **`shared/src` (hợp đồng + dữ liệu, 41 module)**  | 67,82  |
| Thư viện khác (`@colyseus/schema`, msgpackr, ...) | 39,09  |
| `client/src/ui*.ts`                               | 33,91  |
| `shared/maps` (chunk `map-files`)                 | 18,57  |

## 3. Top 15 module (không kể Phaser), gzip quy về chunk thật

| #  | KiB   | Module                                          | Chunk     |
| -- | ----- | ----------------------------------------------- | --------- |
| 1  | 32,36 | `client/src/ui.ts`                              | khởi động |
| 2  | 19,89 | `client/src/scenes/WorldScene.ts`               | WorldScene |
| 3  | 13,86 | `node_modules/@colyseus/schema` (bản UMD)       | khởi động |
| 4  | 11,28 | `shared/src/quests.ts`                          | khởi động |
| 5  | 6,34  | `shared/src/npcs.ts`                            | khởi động |
| 6  | 5,42  | `shared/src/items.ts`                           | khởi động |
| 7  | 5,17  | `client/src/main.ts`                            | khởi động |
| 8  | 4,52  | `node_modules/@colyseus/msgpackr/pack.js`       | khởi động |
| 9  | 4,40  | `shared/src/skills.ts`                          | khởi động |
| 10 | 4,23  | `node_modules/@colyseus/msgpackr/unpack.js`     | khởi động |
| 11 | 3,77  | `shared/maps/han_van.logic.json`                | `map-files` (trần riêng) |
| 12 | 3,57  | `shared/src/social.ts`                          | khởi động |
| 13 | 3,50  | `shared/src/map.ts`                             | khởi động |
| 14 | 3,29  | `shared/maps/am_suong.logic.json`               | `map-files` (trần riêng) |
| 15 | 3,23  | `shared/maps/uy_van.logic.json`                 | `map-files` (trần riêng) |

Họ `shared/src` (tổng 67,82 KiB): `skills*` 14,76 · `quests` 11,28 · `items` + `books` + `recipes` + `item-sources` 6,80 · `npcs` 6,34 · `map` + `tiled` 6,10 · `sect` + `sect-depth` 5,20 · `social` 3,89 · `bosses` 1,95 · còn lại 11,50. `glossary`, `moc-truyen`, `achievements` đã bị tree-shake (không vào gói).

## 4. Đề xuất cắt, có số

### P1. Đưa lời thoại CHỈ máy chủ dùng ra khỏi gói client: **-15,77 KiB** (khuyến nghị làm trước)

Đo bằng build thật có cắt các khối dữ liệu (số gzip tổng mã sau cắt, so với 557,31):

| Cắt khỏi gói client                               | Tổng mã | Giảm      | Ghi chú                                              |
| ------------------------------------------------- | ------- | --------- | ---------------------------------------------------- |
| `QuestDef.talk` (`quests.ts`, 60 khối dữ liệu)            | 548,49  | -8,82     | 78 % gzip của `quests.ts` là lời thoại               |
| `NpcDef.dialog` (`npcs.ts`, 27 khối)              | 551,24  | -6,07     | 96 % gzip của `npcs.ts` là lời chào                  |
| cả hai                                            | 542,16  | -15,15    | khởi động còn 201,55                                 |
| cả hai + `SectQuest.talk` (`sect-depth.ts`, 12 khối dữ liệu)   | 541,54  | **-15,77**| khởi động còn **200,93** (dư 19,07 so với trần 220)  |

Vì sao an toàn về hành vi: `grep` trong `client/src` (không kể test) không có chỗ nào đọc `.talk` của nhiệm vụ / nhiệm vụ tông môn hay `dialog` của NPC (`ui.ts:805 r.dialog` là kết quả phục kích, không phải `NpcDef`); máy chủ gửi lời thoại qua tin `dialog` (`server/src/systems/npc.ts:91,181`). Đề xuất lớn hơn con số hiện tại: chữ chiếm phần lớn mỗi nhiệm vụ / NPC mới, nên chương 7-10 (nhiều văn bản) tiết kiệm thêm theo tỉ lệ.

> **Trạng thái (30/11, issue #1658):** A chốt cách (b) **bằng AST** và P1 đã làm: `client/build/strip-server-text.ts`. Số "61" / "13" khối ở bản thử là biểu thức chính quy đếm lẫn khai báo KIỂU (`talk: {...}` ở `quests.ts` và `sect-depth.ts`); khối dữ liệu thật là **60 / 27 / 12** (khớp `QUESTS.length`, `NPCS.length`, `SECT_QUESTS.length`). Build thật có plugin cho đúng số đo thử: tổng mã **541,54 KiB**, khởi động **200,93 KiB** (trần giữ 560 / 220).

Hai cách làm (A quyết):

- **(a) Tách dữ liệu:** `talk` / `dialog` sang tệp riêng chỉ `server/` import (vd `shared/src/quest-talk.ts` khoá theo `questId`, `npc-dialog.ts` khoá theo `npcId`); `QuestDef` / `NpcDef` bỏ trường. Sạch nhất, vĩnh viễn. **Rủi ro:** đổi hợp đồng `shared/` (PR riêng + một dev khác review), **20 tệp test** đang đọc `.talk` / `.dialog` (`quests.test.ts`, `npc-dialogue.test.ts`, các `*-sidequests.test.ts`, `*-chuoi.test.ts`, `moc-truyen.test.ts`, `ngon-ngu.test.ts`, `sect-depth.test.ts`, `npc-greeting.test.ts`...) phải đổi theo, và đụng thẳng tệp nội dung mà D / E / G đang soạn (xung đột khi chương 7-10 đang viết).
- **(b) Cắt lúc dựng gói client:** một Vite plugin (chỉ `vite build` của client) thay các khối `talk: {...}` / `dialog: [...]` của ba tệp bằng giá trị rỗng. Không đổi dữ liệu, không đổi test, vài chục dòng. Đây chính là thí nghiệm ở bảng trên. **Rủi ro:** cắt bằng biểu thức chính quy dễ vỡ khi ai đó đổi cách viết (nên dùng AST hoặc dòng đánh dấu); lỡ client sau này cần hiện lời thoại thì chỉ thấy mảng rỗng, không báo lỗi (cần test "client không đọc `.talk` / `NpcDef.dialog`" và test chạy chính plugin trên nguồn thật, đột biến chứng minh đỏ).

Khuyến nghị: làm **(b)** ngay (rẻ, đo được, không đụng nội dung đang soạn); cân nhắc **(a)** sau khi chương 7-10 vào.

### P2. Nạp lười các bảng UI ít dùng khỏi `ui.ts`: ước **~14,5 KiB** (CHƯA đo lại)

`ui.ts` là mục nặng nhất (32,36 KiB, trong chunk khởi động). `analyze-bundle.mjs` (số của 15/11, không đo lại hôm nay) liệt kê tám bảng tách được bằng `import()` (Phím tắt, Nhiệm vụ, Thợ rèn, Cửa hàng, Công pháp, Hoàng Tuyền, Tông môn, Tổ đội / Thách đấu: ~60,9 KiB thô, ước ~14,5 KiB gzip với tỉ lệ nén 4:1). Việc lớn hơn P1 nhiều và RỦI RO hơn: độ trễ lần mở đầu của từng bảng (cần chunk nạp trước lúc rảnh), Service Worker precache, và nhiều kịch bản `check-*` / E2E chờ DOM của các bảng này. Nếu chỉ cần ~3 KiB tới chương 7-8 thì P1 đủ, P2 để dành cho chương 9-10.

> **Trạng thái P2 (30/11, #1702 lát 4/4):** PR 1 đã làm khuôn + bảng Phím tắt: `client/src/panels-loader.ts` (nạp lười, `peek` đồng bộ, thử lại khi lỗi, tải sẵn lúc rảnh), `client/src/ui-panels.ts` (cửa vào chunk), `client/src/panels/keys-modal.ts`; `perf-budget.json` có `lazyUiGzipKb` 3. Đo bằng build thật: khởi động 207,57 -> 206,69 (-0,88), tổng mã 549,25 -> 548,35 (-0,90), chunk 1,94 KiB. Mỗi bảng sau là một PR theo khuôn: module `panels/<tên>.ts` chỉ import module LÁ (KHÔNG import `ui.ts`: cần gì từ `ui.ts` thì nhận qua tham số `init`), một dòng `export * as` ở `ui-panels.ts`, vỏ mỏng ở `ui.ts` (`peekUiPanels()` đồng bộ khi đã nạp, `loadUiPanels()` khi chưa), nâng `lazyUiGzipKb` cho khớp số đo mới.

> **Trạng thái P2 (30/11, PR 2):** hai tab Kho đồ / Nội vụ của Tông môn nạp lười (`client/src/panels/sect-tabs.ts`): khởi động 206,69 -> 200,00, tổng mã 548,35 -> 541,66, chunk 1,99 -> 11,02 KiB (`lazyUiGzipKb` 13). **Bài học đo được:** lợi lớn nhất KHÔNG nằm ở mã trong `ui.ts` mà ở các MODULE chỉ bảng đó import (ở đây ba module `sect-*` ~5,1 KiB gzip): một module nằm trong đúng một chunk nên chỉ rời gói khởi động khi KHÔNG còn import tĩnh nào từ `ui.ts` / `main.ts`; vì vậy trạng thái và ảnh chụp từ máy chủ cũng phải chuyển vào module lười, mã khởi động hỏi qua `peekUiPanels()` (có giá trị thay thế). Chunk lười nén kém hơn một chút (+9,1 KiB trong chunk cho -6,7 KiB ở gói khởi động). Bảng kế nên chọn theo SỐ MODULE chỉ-bảng-đó-dùng (ví dụ Hoàng Tuyền: `reincarnation`, `limbo-dream`), không theo số dòng trong `ui.ts`.

> **Trạng thái P2 (30/11, PR 3):** màn Hoàng Tuyền nạp lười (`client/src/panels/limbo.ts` + `rebirth-choice.ts` + `engrave.ts` + bảng luân hồi chỉ màn này dùng): khởi động 201,95 -> 198,50 (-3,45), tổng mã 543,78 -> 540,33, chunk 11,02 -> 14,74 KiB (`lazyUiGzipKb` 17). Khuôn thêm một ý so với PR 2: màn là LỚP PHỦ chiếm màn hình nên phần DOM đồng bộ (hiện lớp phủ, `in-limbo`, `modalStack`, focus) ở lại `ui.ts` để trạng thái "đang mở" đúng ngay khi gục, chỉ phần NỘI DUNG chờ chunk. Còn dư địa (các bảng còn trong `ui.ts`): Nhiệm vụ, Cửa hàng, Công pháp, Thợ rèn, Tổ đội / Thách đấu; mục tiêu tổng mã còn thiếu ~5,3 KiB.

### Đã thử, KHÔNG đáng

| Thử                                                                        | Tổng mã | Giảm      |
| -------------------------------------------------------------------------- | ------- | --------- |
| coi mọi module `shared/src` không có hiệu ứng phụ (`sideEffects: false`)   | 557,22  | -0,09     |
| ép `@colyseus/schema` dùng bản ESM thay bản UMD (điều kiện `browser`)      | 557,17  | -0,14     |

Cả hai không đáng đổi cấu hình: tree-shake của `shared/` đã hiệu quả (dữ liệu không ai dùng như `glossary` đã tự rơi), và phần giải mã của `@colyseus/schema` client dùng gần hết.

## 5. Cách đo (để A / ai đó lặp lại)

1. `vite build` vào thư mục TẠM (không đụng `client/dist`), thêm một plugin `generateBundle` ghi `chunk.modules[id].code` của từng chunk.
2. Từng module: nén bằng terser (như `vite build`) rồi gzip mức 9; cộng theo chunk, nhân hệ số `gzip thật của chunk / tổng gzip riêng lẻ` để số từng module cộng đúng gzip thật. Con số TỪNG MODULE là ước lượng (nén riêng bỏ mất từ điển chung); các số TỔNG ở bảng P1 và "Đã thử" là gzip thật của build, không ước lượng.
3. Các thí nghiệm cắt: plugin `transform` (`enforce: "pre"`) bỏ khối `talk: {...}` / `dialog: [...]` (bỏ qua chuỗi khi ghép ngoặc) trong `shared/src/quests.ts`, `npcs.ts`, `sect-depth.ts`; dựng lại và đo tổng mã.
4. Tổng và khởi động khớp `node client/scripts/check-perf-budget.mjs` trên cùng bản dựng: khởi động 216,7 KB, tổng mã 557,31 KB, map-files 18,72 KB (thư A ghi 556,8: lệch ~0,5 KiB, có thể do bản dựng khác; số ở đây là của `dcf731bd`).

Script đo nằm ngoài repo (thư mục tạm của B, chưa đưa vào `client/scripts/`): nếu A muốn thì B thêm bản gọn vào repo ở một PR công cụ riêng, cùng test.

> **Cập nhật 21/12/2026 (C, Refs #2383):** công cụ `npm run analyze -w client` (`client/scripts/analyze-bundle.mjs`, hỗ trợ thêm cờ `--startup`) nay bóc tách trực tiếp **riêng gói khởi động (`entryChunk`)** từ Rollup `generateBundle` + `getModuleInfo().importers`, in bảng top 25 kèm gzip ước tính theo tỉ lệ, gzip đứng riêng sau minify và danh sách `importers`, đồng thời tách cả `ui-panels-*.js` (`lazyUiGzipKb`) để số dư khớp hoàn toàn `npm run check:budget`.

> **Cập nhật 21/12/2026 (A, Refs #2383):** ứng viên 1 (`colyseus.js` + `@colyseus/schema` + `@colyseus/msgpackr` sang chunk lười riêng, `game-modules.ts`): khởi động 219,27 -> 189,04, tổng 580,26 -> 581,27 (chunk riêng nén kém hơn +1,0). Ứng viên 2 (Cửa hàng NPC + Lò Rèn sang `ui-panels`, `panels/shop-forge-modal.ts`): khởi động -> 186,95, tổng -> 579,18, chunk UI lười 20,55 -> 23,60 (trần riêng 22 -> 26); gói ít hơn dự đoán (-2,1 thay vì -4,5..-6) vì `recipes.ts` còn ở gói khởi động do móc `?debug=1` của `main.ts`. Còn lại: ứng viên 3 (`look-pick-ui` ở `auth-ui.ts`, B hoãn 16/12 vì chunk bị prefetch cho mọi người), 4 (Xã hội, -9..13 KiB cả hai trần), 5 (Chặn đường / Công pháp).

> **Cập nhật 24/12/2026 (B, #2658; A chốt nạp lười ở review #2668): ứng viên 3 XONG.** Cụm `look-pick-*` (`look-pick-ui.ts`, `look-pick-view.ts`, `look-pick.ts`, `look-preview.ts`, bảng màu và kho ảnh lớp) rời gói KHỞI ĐỘNG sang chunk `ui-panels` (`panels/look-pick-panel.ts`, một dòng `export * as lookPick` ở `ui-panels.ts`); gói khởi động chỉ giữ `look-pick-host.ts` (khung giữ chỗ cao sẵn, chèn ĐỒNG BỘ nên nút "Nhập thế" không nhảy). `auth-ui.ts` gọi `loadUiPanels()` rồi dựng bảng; tải lỗi thì gỡ khung (màn như khi cờ tắt). Đo trên `main` `084b5623`: khởi động 172,59 -> 163,10 KiB gzip, tổng MÃ 576,85 -> 574,37 (dưới mốc xem lại 576; thêm một chunk chung nhỏ `shared-store-*.js` 17 KB thô vì kho ảnh lớp nay do cả `ui-panels` lẫn `WorldScene` dùng), chunk UI lười 32,88 -> 35,97 (trần 45 giữ). `ui-panels` vốn đã được tải sẵn lúc rảnh ở màn đăng nhập (`prefetchUiPanelsWhenIdle`), nên bảng chỉ chờ chunk khi mạng chậm; trong lúc chờ khung giữ chỗ hiện sẵn.

> **Cập nhật 21/12/2026 (B, Refs #2383):** ứng viên 4 (bảng Xã hội: Xếp hạng + Thành tựu + Sự kiện + banner trùm thế giới sang `ui-panels`, `panels/social-modal.ts`; tin MẪU `?debug=1` sang `panels/debug-samples.ts`; `fmtInt` / `countdownText` sang module lá `num-fmt.ts`): khởi động 187,00 -> 180,52, tổng 581,51 -> 575,03 (dư 8,97, về lại dưới mốc 576; đo trên main đã có vệt chém #2401), chunk UI lười 23,60 -> 31,01 (trần riêng 26 -> 35). Gói ít hơn dự đoán -9..-13 vì Rollup đặt MỖI module vào một chunk: `shared/src/social.ts` (26,8 KB thô) vẫn ở gói khởi động do `chat-view.ts` dùng `titleOf` ở đó, nên mọi phần bảng Xã hội dùng cũng được in ở gói khởi động; hàm mẫu `sample*` của `social.ts` / `sect-depth.ts` chiếm ~1,95 KB tổng. Muốn lấy nốt phải tách trong `shared/` (PR riêng, ví dụ `titles` / `social-msg` tách khỏi bảng xếp hạng + thành tựu + lịch trùm + hàm mẫu; hàm mẫu sang tệp riêng) rồi client mới chuyển hẳn được sang `ui-panels`.

> **Cập nhật 23/12/2026 (B, Refs #2383, ứng viên 5 theo A):** Chặn đường (hộp thoại + HUD đấu trường + bảng bỏ chạy + thẻ kết quả: `panels/ambush-modal.ts`; máy chủ giả `?ambush=mock` sang `ui-panels`, cờ ở module lá `ambush-mock-flag.ts`): khởi động 181,12 -> 175,41, tổng 575,63 -> 570,79 (dư 13,21), chunk UI lười 31,01 -> 36,53 (trần riêng 35 -> 41). Đúng ước lượng -4..-4,8 của báo cáo ở phía TỔNG (-4,84) và hơn ở phía khởi động (-5,71). `shared/src/ambush.ts` dùng chung giữa `WorldScene` (`AMBUSH_MSG`) và panel nên thành chunk chung 0,88 KB (tính vào tổng): muốn bỏ chunk này phải tách `AMBUSH_MSG` khỏi `ambush.ts` trong `shared/` (PR riêng, lợi < 1 KB).

## 6. Đo lại 30/11 cho đợt 3 (#1702): cắt chỉ-máy-chủ KHÔNG đủ, trần TỔNG cần quyết định

> Dev B, trên `main` `1b6a81bf` (`npm run build -w client && npm run check:budget`): **tổng JS 549,31 / 560 KiB (còn 10,69), khởi động 207,77 / 220 KiB (còn 12,23)**. Thí nghiệm bằng build thật vào thư mục tạm (plugin `transform` cắt khối dữ liệu, gzip mức 9 từng chunk như `check-perf-budget.mjs`); chưa đổi mã nào của repo.

### 6.1 Điều kiện nền: trần TỔNG tính MỌI chunk

`checkTotalJsGzip` (`client/scripts/check-perf-budget.mjs`) cộng mọi tệp `.js` trong `dist/assets` trừ `map-files-*` (#1097 / #1283: chặn việc "giấu" mã vào chunk tải sau). Hệ quả: **nạp lười (P2) chỉ giảm gói KHỞI ĐỘNG, KHÔNG giảm tổng**. Tổng chỉ giảm khi bỏ HẲN mã / dữ liệu khỏi gói.

### 6.2 Cắt dữ liệu chỉ máy chủ: nhỏ hơn dự đoán

Dữ liệu lặp (id, hệ số, bảng rơi) nén gzip rất tốt nên phần trăm chữ là cái ăn byte, không phải số. Trần LÝ THUYẾT (bỏ cả bảng, KHÔNG dùng được vì client còn đọc một phần) và mức thực tế:

| Ứng viên (`shared/src`)                                   | Client còn đọc                                                                 | Bỏ cả bảng (trần lý thuyết) | Bỏ trường chỉ máy chủ (thực tế) |
| --------------------------------------------------------- | ------------------------------------------------------------------------------ | --------------------------- | ------------------------------- |
| `BOSSES` (`bosses.ts`)                                    | `boss-bar.ts`: `abilities[].{id,name,element,shape.t,shape.interruptPct}`, `phases[].fromHp` | -2,60 KiB                   | -0,93 KiB (số, hồi chiêu, trọng số, `enrage`, `onEnter`...) |
| `MONSTERS` (`game.ts`)                                    | hp, speed, radius, name, element, boss, level, color                           | không bỏ được               | -0,98 KiB (`atk`, `exp`, `aggro`, `attackCd`, `slam`, `behavior`...) |
| `DROP_TABLES` (`items.ts`)                                | `quest-nav.ts`: `itemId` + `chance` (tìm quái rơi đồ)                          | -2,04 KiB                   | -0,16 KiB (chỉ `min` / `max`)   |
| `SECT_QUESTS` + `SECT_SHOP` (`sect-depth.ts`)             | `sect-hall.ts`: tên, giá, tra theo id                                          | -1,33 KiB                   | chưa đo (ước <= 0,5)            |
| `QuestDef` (`quests.ts`, sau khi bỏ `talk`)               | cả `title` / `desc` / `steps` / `rewards` (sổ nhiệm vụ)                        | không bỏ được               | 0                               |

Cộng thực tế ~ **-2,5 đến -3,5 KiB** tổng (và về khởi động tương đương, vì cả `shared/src` nằm ở `index-*.js`). **CẬP NHẬT 17/12:** `MONSTERS` / `BOSSES` đã cắt ở #1702 lát 2/4 (-2,42 KiB) nên phần còn lại chỉ ~0,7 KiB (mục 8).

**Cập nhật 02/01/2027 (#3726):** đã cắt `min` / `max` của `DROP_TABLES` bằng `strip-server-fields.ts` (`keyed: true`): tổng JS -0,4 KiB (600,13 -> 599,69), hơn số ước ở bảng vì bảng rơi đồ đã dài ra.

### 6.3 Đòn bẩy khác đã đo

| Thử                                                                                                         | Tổng mã | Giảm   | Ghi chú                                                                 |
| ----------------------------------------------------------------------------------------------------------- | ------- | ------ | ----------------------------------------------------------------------- |
| terser `compress.passes: 2`                                                                                 | 548,97  | -0,34  | an toàn                                                                 |
| terser `passes: 3` + `ecma: 2020` + `module: true`                                                          | 548,80  | -0,51  | an toàn                                                                 |
| terser `pure_getters: true`                                                                                 | 547,43  | -1,88  | RỦI RO: có thể bỏ nhầm lần đọc getter có hiệu ứng phụ (chưa kiểm Phaser); phải chạy E2E Chrome         |
| terser `passes: 3` + `unsafe_*` + `pure_getters`                                                            | 543,90  | -5,41  | RỦI RO như trên (khởi động chỉ giảm 0,33: phần lớn rơi ngoài `index-*.js`, tức Phaser / WorldScene)           |
| Phaser dựng tuỳ biến (cờ `PLUGIN_CAMERA3D` / `PLUGIN_FBINSTANT`)                                           | -       | 0      | bản `phaser-arcade-physics.min.js` chính thức ĐÃ tắt hai plugin này (0 chỗ khớp `Sprite3D` / `FacebookInstantGamesPlugin`) |

### 6.4 Kết luận cho đợt 3

- Mục tiêu "tổng còn >= 25 KiB dưới 560" của #1702 **không đạt được chỉ bằng cắt**: tối đa ~ -3,5 (an toàn) tới ~ -9 KiB (kèm terser rủi ro) so với ~ +15 KiB ước tính cho chương 9-10 (xem mục 2: ~ +15 KiB mỗi cặp chương).
- **Gói khởi động** thì P2 (nạp lười bảng UI, ước -14,5 KiB, chưa đo lại) cứu được: đó là trần sẽ chạm trước vì cả `shared/src` nằm ở `index-*.js`.
- Để các lát dữ liệu đợt 3 vào được cần MỘT trong ba quyết định của A (B không tự làm vì `perf-budget.json` là hợp đồng ngân sách): (a) thêm trần RIÊNG cho chunk UI nạp lười (như `mapFilesGzipKb` ở #1283: chunk nạp theo yêu cầu không tải lúc khởi động) và tách khỏi trần TỔNG; (b) nâng `totalJsGzipKb` một lượng gắn với đúng phần đã chuyển sang chunk lười; (c) giữ trần và giới hạn lượng nội dung đợt 3.

## 7. Colyseus dùng bản ESM: **-8,0 KiB** cả khởi động lẫn tổng mã (B, 1/12/2026, #1702)

**Phát hiện:** `exports["."]` của `@colyseus/schema` (3.0.76) và `colyseus.js` (0.16.22) đặt điều kiện `"browser"` TRƯỚC `"import"`, nên `vite build` lấy bản UMD (`schema/build/umd/index.js`, 234 KiB thô) / CJS (`colyseus.js/build/cjs`): không tree-shake được, kéo cả phần MÃ HOÁ (`Encoder`...) chỉ máy chủ dùng vào gói client. Cả hai gói đều có `build/esm/index.mjs` (`module`). Mục 6.3 chưa thử đường này (chỉ đo terser / Phaser).

**Cách làm:** `client/vite.config.ts` thêm hai `alias` (CHỈ `vite build`; dev và test không đổi) trỏ thẳng tệp ESM bằng đường dẫn tuyệt đối (`exports` của gói cấm nhập sâu kiểu `gói/build/esm/...`; `esmEntry` dừng build có lời nhắn nếu thiếu tệp, không im lặng quay về bản nặng). Test `client/build/colyseus-esm.test.ts` canh alias (đủ hai gói, tệp có thật, chỉ khớp đúng tên gói, dev không bị đổi).

| Chỉ số (`npm run build -w client && npm run check:budget -w client`) | Trước (main `8e013147`) | Sau | Đổi |
| --- | ---: | ---: | ---: |
| Gói khởi động `index-*.js` (gzip, trần 220) | 201,63 | **193,63** | **-8,00** (còn 26,37, mục tiêu >= 20: ĐẠT) |
| Tổng mã (trần 560) | 543,54 | **535,54** | **-8,00** (còn 24,46, mục tiêu >= 25: thiếu 0,54) |
| Chunk UI nạp lười (trần riêng 17) | 15,23 | 15,23 | 0 |
| Dữ liệu bản đồ (trần riêng 48) | 31,01 | 31,01 | 0 |

**Bổ sung cùng PR: bỏ `H3Transport` (WebTransport) của `colyseus.js`:** `Connection.mjs` nhập tĩnh nhưng chỉ dùng khi `protocol === "h3"`, máy chủ chỉ nghe WebSocket. Plugin `client/build/colyseus-no-h3.ts` thay bằng lớp rỗng ném lỗi (build ĐỎ nếu không còn lần nhập nào để thay): khởi động 193,63 -> **192,98**, tổng mã 535,54 -> **534,89 KiB** (-0,65). Cộng dồn: **khởi động 201,63 -> 192,98 (dư 27,02), tổng mã 543,54 -> 534,89 (dư 25,11; mục tiêu >= 25 ĐẠT)**.

**Kiểm hành vi (schema + colyseus.js chạy thật):** mười lăm kịch bản E2E máy chủ THẬT + Chrome thật đều ĐẠT với gói mới: `lua-chon-cuoi-that`, `tra-nhiem-vu`, `noi-lai` (nối lại bằng token), `chuyen-canh` (đổi phòng qua cổng), `pk` (hai tab), `dau-thai-moi`, `tai-khoan`, `bi-canh`, `xa-hoi`, `nguoi-moi`, `kiep-moi`, `tong-mon`, `phien-ban`, `map`, `chat-luong`.

## 7. Quyết định 16/12/2026 (A, mục 83 đợt 4): trần TỔNG 560 -> 572 KiB

Dữ liệu `shared/` đi vào gói khởi động nên mỗi bản đồ / bảng nội dung mới làm tổng nhích (đo: #2087 Hồ Lâm Hải +0,30, #2089 Ma Xà Hoang +0,30 KiB mỗi bản chỉ vì một kiểu hiển thị + một công thức thời tiết; main 558,76). Hai PR cùng vào là vượt 560 nên A nâng +12 (cùng mức lần 28/11) và ghi lý do ở `_ghiChuJs` của `perf-budget.json`. **Nguyên tắc giữ nguyên:** mã UI ít dùng KHÔNG được dựa vào đây, phải đi nạp lười (#1702 P2: hộp chọn tầng #2086; ngoại lệ có chủ ý: cụm xem trước ngoại hình ở màn tạo nhân vật `look-pick-*`, ~9 KiB, B hoãn nạp lười 16/12 vì `ui-panels` được prefetch cho mọi người chơi nên nạp lười chỉ chuyển ngân sách từ trần tổng sang `lazyUiGzipKb` chứ không giảm tải; A đồng ý, xem lại khi tổng vượt mốc 568; giao diện MỚI như tủ đồ #2000 lát 3b vẫn đi chunk lười, nâng `lazyUiGzipKb` theo quy tắc 1,10 làm tròn lên). Hướng giảm khi lại sát trần: cắt trường chỉ-máy-chủ khỏi gói client (mục 6.2, ước -2,5 đến -3,5 KiB), terser `passes: 3` (-0,5 KiB, an toàn). Mốc kế để xem lại: khi tổng vượt 568.

**Mốc xem lại tự động (B đề xuất, #2091):** `static.totalJsWarnKb` = 568 (tuỳ chọn, luôn < `totalJsGzipKb`). Tổng mã > 568 mà <= 572 vẫn xanh nhưng `check-perf-budget` in `⚠ Tổng JS ... đã vượt mốc xem lại` (kèm chỗ dư và hướng giảm: mục 6.2 cắt trường chỉ-máy-chủ, terser `passes: 3`) và, trên GitHub Actions, thêm chú thích `::warning::` vàng ở trang PR / tóm tắt lượt chạy. Cảnh báo KHÔNG chặn: chỉ nhắc, để quyết định giảm hay nâng trần không phụ thuộc trí nhớ. Nâng / hạ trần thì đổi cả mốc và test `perf-budget.json thật: mốc XEM LẠI` có chủ ý.

## 8. Quyết định 17/12/2026 (A, mục 84 cảnh quan, #2163): trần TỔNG 572 -> 584 KiB, mốc xem lại 568 -> 576

**Số đo (B, `check:budget` trên #2163):** main 566,23 -> L2 (nối bộ rải vào `WorldScene` sau cờ `?scenery=1`) **571,03 / 572** (net +4,8, còn 0,97). Gói KHỞI ĐỘNG trên main 213,92 / 220 (`WorldScene-*.js` là chunk tải sau màn đăng nhập, bộ rải nằm ở đó). Bản đầu của L2 là 572,95 (đỏ) vì catalog tạm đi qua `sanitizeScenery` (~2 KiB); B sửa bằng cách dựng catalog trực tiếp và để TEST chứng minh nó hợp lệ.

**Vì sao nâng chứ không cắt:** hai hướng cắt rẻ của mục 6 đã nằm TRONG số đo: `strip-server-fields` cho `MONSTERS` / `BOSSES` (-2,42 KiB, #1702 lát 2/4) và terser `passes: 3` (-0,5). Phần còn lại (`DROP_TABLES` `min` / `max` -0,16, `SECT_QUESTS` / `SECT_SHOP` <= 0,5) chỉ ~0,7 KiB, nên "-2,5 đến -3,5 KiB" ở mục 6.2 là con số TRƯỚC khi làm lát 2/4 và nay lỗi thời (đừng hứa nó nữa). `pure_getters` / `unsafe_*` vẫn bị cấm (rủi ro với Phaser). Lazy-load không giúp: trần TỔNG đếm mọi chunk trừ `ui-panels` (mục 6.1). Mã bộ rải (~5,9 KiB gzip) là mã thật của tính năng sắp bật cho mọi người chơi (L5), không phải mã ít dùng.

**Điều kiện đi kèm (đã ghi ở `_ghiChuJs`):** (1) L1b (đọc `scenery.json` thật từ gói bản đồ) KHÔNG kéo `sanitizeScenery` (~2 KiB) vào gói client: dữ liệu là tệp của repo, kiểm bằng test + `check:content` trên MỌI tệp thật, client chỉ có bộ chuyển đổi mỏng; đầu ra đã có kiểm phủ ĐÚNG số ô `T.Tree` lúc thay cây (`applyScenery`: sai thì giữ cây mặc định) và nên bọc `try / catch` quanh dựng catalog; (2) mã UI ít dùng VẪN phải nạp lười (mục 7); (3) mốc xem lại 576: tổng > 576 thì cắt phần còn lại của mục 6.2 TRƯỚC khi tính nâng tiếp.

## 9. 25/12/2026 (K, #2807): Phaser chọn lọc, tổng MÃ 582,1 -> 535,9 KiB

Đo bằng `npm run build && npm run check:budget` (KiB gzip):

| Chunk | Trước (`c5e481b3`) | Sau |
| --- | ---: | ---: |
| Phaser | 285,2 (Vite, kB) | 237,1 (Vite, kB) |
| Khởi động `index-*.js` (trần 220) | 165,54 | 165,51 |
| Tổng mã (trần 584, mốc 576) | 582,10 | **535,93** |
| Chunk UI lười / dữ liệu bản đồ | 36,3 / 46,54 | 36,3 / 46,54 |

**Cách làm:** `client/build/phaser-entry.js` `require` đúng phân hệ game dùng từ `phaser/src` (thay cho `dist/phaser-arcade-physics.min.js`), `client/build/phaser-slim.ts` thay cờ `typeof WEBGL_RENDERER`... như webpack của Phaser (build đỏ nếu sót). Chỉ `vite build` chế độ production; dev, test và `build:native` không đổi.

**Đã đo mà KHÔNG dùng:** bỏ riêng Arcade Physics nhưng giữ mọi phân hệ, dựng từ `src` = 290,6 kB (to hơn bản `.min.js` 285,2 vì lớp bọc CommonJS), nên phải chọn lọc. Cắt thêm dữ liệu chỉ máy chủ (mục 6.2) còn dưới 1 KiB.

**Rủi ro và cái canh:** thiếu một phân hệ thì dev vẫn chạy mà bản build hỏng. `client/build/phaser-slim.test.ts` đỏ khi `client/src` dùng `add.X` / `make.X` / `load.X` / `Phaser.X` chưa có trong tệp vào; kịch bản E2E phục vụ `client/dist` nên chạy chính bản rút gọn. Phương thức gọi trên đối tượng (không qua các dạng trên) thì test không thấy: thêm kiểu đối tượng mới phải kiểm bản build.

## 10. 26/12/2026 (L, #3096): bỏ thêm phần thừa của Phaser, tổng MÃ 579,63 -> 564,13 KiB

Đo bằng `npm run build -w client && npm run check:budget -w client`, cùng `main` `4f1c57c85`:

| Bước | Tổng mã (trần 584) |
| --- | ---: |
| Trước | 579,63 |
| Bỏ `input/keyboard` và `input/gamepad` (phím đi qua DOM ở `move-keys.ts`, không dùng tay cầm) | 575,02 |
| `GetTilesWithinShape` chỉ nạp bốn hình / bốn phép giao thay vì cả `src/geom` | **564,13** |

Canh: `client/build/phaser-slim.test.ts` đỏ khi `client/src` dùng `input.keyboard` / `input.gamepad`, hoặc khi Phaser đổi cách viết `require` (build cũng dừng). Cần bàn phím / tay cầm của Phaser thì thêm lại vào `phaser-entry.js`.

## 11. 28/12/2026 (M, #3176): lớp ô bản đồ gọn hơn, dữ liệu bản đồ 47,68 -> 42,5 KiB

Áp luật chặn đồ to cho năm trạm làm chunk `map-files` lên 48,14 / 48 KiB. Không nâng trần: `client/build/compact-map-tiles.ts` ghi lớp ô thành chuỗi chữ số (`"666111"`) thay cho mảng `[6,6,6,1,1,1]`, lúc chạy giải ra đúng mảng cũ. Chỉ `vite build`; tệp trong `shared/maps`, máy chủ, dev và test không đổi. Ô có số từ 10 trở lên thì lớp đó giữ nguyên mảng.

## 12. 28/12/2026 (C, #3388): thu hẹp thêm Phaser chọn lọc, tổng MÃ 598,83 -> 567,86 KiB (-30,97 KiB)

Đo trên `main` `4c17cf976` trước khi thêm các lô `COSMETICS` còn lại của `#2999`:

- **Tổng JS tính vào trần `600 KB` (21 tệp):** `598,83 KB` (còn `1,17 KB`, vượt mốc cảnh báo `592 KB`). Thành phần chính: `phaser-entry` `208,11`, `index` `175,21`, `WorldScene` `127,43`, `esm` (Colyseus) `31,08`, `skills-panel` (avatar + sổ chiêu) `18,00`, `ground-pack` `10,67`, `ground-worker` `5,79`, `@capacitor/core` `3,33`, `critter-pack` `3,28`, `ui-debug-mock` `2,12`, `dung-tieng` `1,99`, `weather-pack` `1,84`, `khu-dan-cu-layer` `1,70`, `boss-moments` `1,63`, `ky-canh-layer` `1,56`, `player-moments` `1,43`, `nghe` `1,41`, và 4 chunk nhỏ (`ambush` `0,86`, `social-world-boss` `0,82`, `web` `0,40`, `_commonjsHelpers` `0,18`).
- **Ba loại chunk tách trần riêng (không nâng):** `map-files` `42,50 / 48 KB`, `ui-panels` `42,51 / 45 KB`, `ui-sect-panel` `9,49 / 11 KB`.
- **Cắt thật (`phaser-entry.js` + `phaser-slim.ts` + `main.ts`, giữ nguyên mọi trần ở `perf-budget.json`):**
  1. Tắt `disablePreFX: true`, `disablePostFX: true` ở `main.ts` và bỏ 14 PostFX pipeline + 14 bộ shader GLSL + `FXPipeline` + 14 controller `src/fx/*` + `BitmapMaskPipeline` / `LightPipeline` / `PointLightPipeline` / `RopePipeline` trong `PipelineManager` / `PostPipeline` / `gameobjects/components/index.js` (giữ `UtilityPipeline`, `MultiPipeline`, `SinglePipeline` cho `warn-art.ts`, `MobilePipeline` và `CanvasRenderer`).
  2. Thu hẹp `phaser-entry.js` (`Math`, `Renderer`, `Textures`, `Core`, `Scenes`, bỏ xuất `Tilemaps` & `TilemapFactory`, giữ `TilemapCreator` và các plugin tự đăng ký `PluginCache`) + thu hẹp `math/index.js` về `{ RandomDataGenerator, RND }` (bỏ toán 3D `Euler`, `Quaternion`, `Vector3/4`, `Matrix3`, `RotateVec3` và bộ hàm không dùng).
  3. Bỏ trình đọc Tiled JSON / Impact / CSV trong `tilemaps/parsers/Parse.js` (game tự đọc Tiled ở `shared/src/tiled.ts` và chỉ gọi `make.tilemap({ data })`), bỏ `DynamicTexture` / `create/GenerateTexture` / trình đọc ảnh `AtlasXML` / `KTX` / `PVR` / `UnityYAML` trong `TextureManager.js`, và bỏ `KeyboardManager` + `KeyCodes` trong `InputManager.js` (kèm `input.keyboard: false` ở `main.ts`, khớp `#3096`).
- **Kết quả đo (`npm run build -w client && npm run check:budget`):**
  - `phaser-entry-*.js`: `208,11 -> 177,11 KB` gzip (`736,07 -> 620,89 KB` thô).
  - **Tổng JS:** `598,83 -> 567,86 KB` (**-30,97 KB**, dư **`32,14 KB`** dưới trần `600 KB` và **`24,14 KB`** dưới mốc cảnh báo `592 KB`).
  - Khởi động `index`: `175,25 / 220 KB`; `map-files` `42,50 / 48 KB`; `ui-panels` `42,50 / 45 KB`; `ui-sect-panel` `9,49 / 11 KB`.
- **Ước lượng các lô `COSMETICS` còn lại của `#2999`:** `cosmetics.ts` hiện có `168` mục (`10,40 KB` gzip riêng lẻ; ~`62 B/mục` tính cả cấu trúc nền, ~`30–40 B/mục` biên độ gia tăng). Phần còn lại của `#2999` gồm khoảng `54` mục (`30` kiểu tóc mã `15–44` + `24` vũ khí mã `08–31`, trong đó PR `#3387` thêm `8` vũ khí đầu tiên): mỗi lô `8` mục tốn ~`0,30–0,50 KB` gzip, toàn bộ `54` mục còn lại tốn ~`1,5–2,5 KB` gzip (hoàn toàn lọt sâu trong khoảng dư `32,14 KB`).
- **Canh chống gãy khi mở rộng / nâng Phaser:** `client/build/phaser-slim.test.ts` quét cấp lồng trên `Phaser.*`, cấm `client/src` gọi các API đã bỏ, chạy từng bộ thu hẹp trên tệp thật của `node_modules/phaser/src/` (ném lỗi ngay nếu Phaser đổi nguồn).

## 13. 02/01/2027 (N, #3779): hình đòn quái thường sang chunk `mon-fx-pack`

A giao tách trước khi thêm 14 loài lao và đòn bắn xa, phun độc. Ở lại gói cảnh: cổng `mon-fx-gate.ts` và `frames.ts` (phần lớp đạn, lớp chiêu, vệt vẽ bằng nét cần thường trực). Vào chunk: bảng loài, kho tờ, lớp đòn gần, lớp đường lao. Chunk tải khi quái thường đầu tiên xuất hiện; chưa có thì đòn vẽ bằng nét như lúc tờ hình chưa về.

| Số đo (KB gzip)                         | Trước  | Sau    |
| --------------------------------------- | -----: | -----: |
| Tổng JS kể cả `mon-fx-pack`             | 605,67 | 606,67 |
| Riêng `mon-fx-pack`                     |      - |   6,68 |
| Tổng JS trừ `mon-fx-pack`               | 605,67 | 599,97 |

Byte người chơi phải tải KHÔNG giảm: tăng 1 KB vì có thêm cổng và hai tệp nén riêng. Cái được là đường vào cảnh nhẹ hơn 5,7 KB. Chunk KHÔNG được miễn trừ (A chốt ở #3798: gần như ai gặp quái cũng tải nó): tính vào tổng, tức 606,67 / 608. Sắp chạm trần thì đo, thử đưa bảng hình ra tệp dữ liệu; không được thì gửi A số đo để nâng `totalJsGzipKb`. `mon-fx-gate.test.ts` đỏ nếu tệp ngoài thư mục `mon-fx` nhập tĩnh phần nặng.

## 14. 02/01/2027 (C): mã vẽ nền chỉ nằm một lần trong gói, tổng JS ~623,1 -> 617,91 KiB

`new Worker(new URL("./tệp.ts", import.meta.url))` làm Vite đóng gói RIÊNG cho luồng nền, nên mã vẽ nền (`ground-paint`, `ground-chunk`, `ground-waves`) có hai bản: một trong `ground-pack` (đường dự phòng trên luồng chính), một trong `ground-worker`. Nay `manualChunks` gom nó thành chunk `ground-core`; luồng chính import chunk đó, luồng nền mở đúng địa chỉ của nó (`GROUND_WORKER_URL`).

- Chunk `ground-core` không được import gì từ gói chính; `ground-worker.test.ts` đỏ nếu thiếu tệp. `e2e:dao-bay` kiểm luồng nền chạy thật trên bản đã dựng.
- Luồng nền mới về sau: làm theo cách này nếu luồng chính cũng cần cùng mã.

## 15. 02/01/2027 (C): bỏ mã bản web không bao giờ chạy, tổng JS 616,0 -> 609,55 KiB

- `client/build/web-no-capacitor.ts`: bản web thay `@capacitor/app` (kéo theo `@capacitor/core`) bằng mô đun báo lỗi. `main.ts` chỉ nạp nó ở bản APK; bản `--mode native` vẫn giữ gói thật.
- `client/build/colyseus-decode-only.ts`: gỡ `Reflection.encode` (giữ cả lớp `Encoder`) và các phương thức `debug*` khỏi `@colyseus/schema`; client chỉ giải mã. Nâng phiên bản mà thiếu phương thức thì build đỏ.

Còn đo được mà chưa làm (KiB nén, ước từ sourcemap): phần kiểm dữ liệu bản đồ trong `GameMap` (`check*`) và lời báo lỗi của `tiled.ts` ~2-3; mã theo dõi thay đổi (`ChangeTree`) của schema ~2, rủi ro hơn vì các lớp tập hợp còn gọi tới.
