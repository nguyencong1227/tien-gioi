# Báo Cáo Đo Tổng JS, Dữ Liệu `shared/` Trong Gói Client & Ứng Viên Tách Lười (23/12/2026)

> **Issue:** `#2484` (QUYET_DINH_M3 mục 83; nối sau `#2383`, `#2467` và báo cáo lịch sử `docs/BAO_CAO_NGAN_SACH_GOI_TAI.md`).  
> **Đầu mã đo:** `e8446d5d` trên `main` (đã gồm `#2434` Chặn đường, `#2467` tách `social.ts`, `#2470` Viên-B, `#2473` ngoại hình lớp, Hổ-A2, `#2482` `soak:map`).  
> **Phạm vi:** **CHỈ tài liệu** — không sửa mã trò chơi, không nới `client/perf-budget.json`.  
> **Phương pháp đo:** dựng thật bằng `npm run build -w client` (`vite build`, terser, gzip mức 9 theo đúng `client/scripts/check-perf-budget.mjs`), `npm run check:pwa`, và bóc tách trực tiếp từng module trong `generateBundle` (Rollup) quy về gzip thật của từng chunk.

---

## 1. Hiện Trạng Ngân Sách Gói Tải Trên `main` (`e8446d5d`)

| Hạng mục (`npm run check:budget`) | Mốc mở `#2383` (21/12) | Mốc chốt `#2383` (`c749a91c`) | Hiện tại (`e8446d5d`) | Trần (`perf-budget.json`) | Dư địa hiện tại |
| --- | ---: | ---: | ---: | ---: | ---: |
| **Gói JS khởi động (`index-*.js`)** | `219,27 KB` | `172,90 KB` | **`173,08 KB`** | `<= 220 KB` | **`+46,92 KB`** (rất rộng) |
| **Tổng JS mã** (8 tệp, trừ `map-files` & `ui-panels`) | `580,26 KB` | `569,13 KB` | **`569,90 KB`** | `<= 584 KB` (xem lại `576`) | **`+14,10 KB`** tới `584` (`+6,10 KB` tới `576`) |
| **Dữ liệu bản đồ (`map-files-*.js`)** | `46,30 KB` | `46,39 KB` | **`46,46 KB`** | `<= 48 KB` | **`+1,54 KB` (SÁT TRẦN!)** |
| **Chunk UI nạp lười (`ui-panels-*.js`)** | `20,55 KB` | `40,37 KB` | **`40,37 KB`** | `<= 45 KB` | `+4,63 KB` |
| Atlas & Tileset / VRAM bậc `low` / `check:pwa` | — | `576,17 KB` / `41,98 MB` / 3/3 | **`576,17 KB` / `41,98 MB` / 3/3 (`334/334` URLs)** | `<= 1024 KB` / `<= 48 MB` | XANH |

### Cơ cấu từng chunk trên `e8446d5d` (gzip mức 9, `KiB = / 1024`)

| Chunk (`client/dist/assets/`) | Gzip (`KiB`) | Thô (`KiB`) | Số module | Tính vào tổng JS? |
| --- | ---: | ---: | ---: | :---: |
| `phaser-arcade-physics.min-*.js` | `276,76` | `1059,8` | 3 | Có |
| `index-*.js` (**khởi động**) | `172,88` | `582,4` | 162 | Có |
| `WorldScene-*.js` | `84,28` | `254,2` | 97 | Có |
| `esm-*.js` (Colyseus + Schema + msgpackr) | `31,08` | `99,4` | 24 | Có |
| `index-*.js` (nhỏ) + `ambush-*.js` + `web-*.js` + `_commonjsHelpers` | `4,64` | `10,5` | 5 | Có |
| `map-files-*.js` (15 bản đồ `.logic.json` + `map-files.ts`) | `46,46` | `432,1` | 16 | Riêng (`<= 48`) |
| `ui-panels-*.js` (các bảng nạp lười) | `40,37` | `126,1` | 39 | Riêng (`<= 45`) |

> **Cảnh báo sớm về `map-files` (`46,46 / 48 KB`, chỉ còn `+1,54 KB`):** Tổng JS hiện thoáng (`+14,10 KB`), nhưng `map-files` đang rất sát trần `48 KB`. Các lát B chỉ bật `monsterCap` trên bản đồ đã có (như Hổ-B `+0,09`, Viên-B `+0,07 KB`) vẫn lọt thoải mái, nhưng nếu mở thêm **một bản đồ mới có `.logic.json`** (trung bình `~2,5–3,5 KB` gzip mỗi bản đồ) thì sẽ chạm trần `48 KB` ngay.

---

## 2. Phân Tích Dữ Liệu `shared/src/` Trong Gói Client

Tổng cộng **`66` module `shared/src/*`** đi vào bản dựng client, chiếm **`88,92 KiB`** gzip quy về chunk thật (`561,96 KiB` sau minify):

- **Trong gói khởi động (`index-*.js`, `57` module):** **`82,93 KiB`** — chiếm **`48,0 %`** toàn bộ chunk khởi động (`172,88 KiB`)!
- **Trong `ui-panels-*.js` (`6` module, đã tách ở `#2467`):** `4,38 KiB` (`social-achievements` `2,05`, `social-samples` `0,88`, `social-world-boss` `0,56`, `social-boards` `0,44`, `social-soul` `0,27`, `limbo-dream` `0,17`).
- **Trong các chunk khác (`3` module):** `ambush.ts` `0,86 KiB` (`ambush-*.js`), `social-msg.ts` `0,49 KiB` (`WorldScene`), `map-files.ts` `0,26 KiB` (`map-files`).

### So sánh tăng trưởng `shared/src/` theo thời gian

| Nhóm dữ liệu `shared/src/` | 30/11 (`#1459`, `dcf731bd`) | 23/12 (`e8446d5d`, tổng / trong `index`) | Chênh lệch | Ghi chú nguồn tăng |
| --- | ---: | ---: | ---: | --- |
| **Vật phẩm, công thức, kinh tế** (`items`, `recipes`, `currency`, `owner-gear`, `craft-station`, `item-sources`) | `6,80 KiB` | **`18,54 KiB`** (`18,54` ở `index`) | **`+11,74 KiB`** | `items.ts` tăng từ `5,42 -> 12,67 KiB` (đồ bậc cao, nguyên liệu tộc đợt 4, đan/phù mới) |
| **Họ chiêu thức** (`skills.ts` + 13 tệp `skills-*.ts` + `skill-kit` + `books`) | `14,76 KiB` | **`17,57 KiB`** (`17,57` ở `index`) | **`+2,81 KiB`** | Chiêu bậc Hóa Thần..Độ Kiếp + các đợt chiêu tồn kho |
| **Quái & hằng số cốt lõi** (`game.ts`) | *(trong "còn lại")* | **`9,12 KiB`** (`9,12` ở `index`) | — | Quái các chương 7–10 & 4 tộc yêu tộc đợt 4 |
| **Bản đồ & va chạm** (`map.ts`, `tiled.ts`, `map-files.ts`) | `6,10 KiB` | **`8,13 KiB`** (`7,87` ở `index`) | **`+2,03 KiB`** | 5 bản đồ yêu tộc + Vô Nhai Uyên |
| **Nhiệm vụ** (`quests.ts`, đã cắt `talk`) | `11,28 KiB` | **`7,30 KiB`** (`7,30` ở `index`) | `-3,98 KiB` | Plugin `strip-server-text` (`#1658`) đã cắt lời thoại |
| **Trùm** (`bosses.ts`, đã cắt trường server) | `1,95 KiB` | **`4,56 KiB`** (`4,56` ở `index`) | **`+2,61 KiB`** | Hơn gấp đôi vì bộ chiêu trùm chương 7–10 & trùm yêu tộc |
| **Xã hội** (`social-*.ts`, sau tách `#2467`) | `3,89 KiB` | **`5,28 KiB`** (chỉ **`0,59`** ở `index`) | `+1,39 KiB` | `#2467` đã đưa `4,20 KiB` sang `ui-panels` |
| **NPC** (`npcs.ts`, đã cắt `dialog`) | `6,34 KiB` | **`3,84 KiB`** (`3,84` ở `index`) | `-2,50 KiB` | Plugin `strip-server-text` đã cắt lời chào |
| **Tông môn** (`sect.ts`, `sect-depth.ts`) | `5,20 KiB` | **`3,68 KiB`** (`3,68` ở `index`) | `-1,52 KiB` | Vẫn kẹt toàn bộ ở `index-*.js` dù tab tông môn đã nạp lười |
| **Khác** (`cosmetics`, `tower`, `reincarnation`, `look`, `ambush`, `dungeon`, `duel`, `realms`, `private-pack`...) | `11,50 KiB` | **`10,90 KiB`** (`9,36` ở `index`) | `-0,60 KiB` | Thêm ngoại trang + Tháp Vô Nhai Uyên + chặn đường |
| **TỔNG `shared/src/*`** | **`67,82 KiB`** (41 mod) | **`88,92 KiB`** (66 mod; **`82,93`** ở `index`) | **`+21,10 KiB`** (`+15,11` ở `index`) | Tăng nhanh nhất ở `items.ts`, `bosses.ts`, `skills*`, `game.ts` |

### Top 15 module `shared/src/*` nặng nhất hiện nằm trong gói khởi động (`index-*.js`)

| # | Module | Min (`KiB`) | Gzip đứng riêng (`KiB`) | Gzip quy về chunk (`KiB`) | Ai đang neo vào `index-*.js`? |
| :-: | --- | ---: | ---: | ---: | --- |
| 1 | `shared/src/items.ts` | `105,88` | `24,40` | **`12,67`** | Dùng rộng khắp (túi đồ, trang bị, rơi đồ, icon) |
| 2 | `shared/src/game.ts` | `55,02` | `17,57` | **`9,12`** | Hằng số + bảng quái cốt lõi |
| 3 | `shared/src/quests.ts` | `64,53` | `14,07` | **`7,30`** | Tracker nhiệm vụ + `quest-log.ts` + `main.ts` (`?debug=1`) |
| 4 | `shared/src/map.ts` | `41,47` | `11,58` | **`6,01`** | Bản đồ, va chạm, cổng |
| 5 | `shared/src/bosses.ts` | `35,95` | `8,79` | **`4,56`** | **Bị kéo nhầm** do cạnh chung `boss-bar.ts` (`WorldScene`) + `social-world-boss.ts:241` (`ui-panels`)! |
| 6 | `shared/src/npcs.ts` | `22,58` | `7,41` | **`3,84`** | `ui.ts`, `WorldScene`, `textures.ts`, `main.ts` (`?debug=1`) |
| 7 | `shared/src/skills.ts` | `20,89` | `6,78` | **`3,52`** | Thanh chiêu `skill-bar.ts`, FX, chiến đấu |
| 8 | `shared/src/skills-khac.ts` | `18,18` | `6,10` | **`3,17`** | Kéo bởi `skills.ts` |
| 9 | `shared/src/sect-depth.ts` | `16,76` | `4,19` | **`2,18`** | **Bị neo** do `questDefAny` / `isSectQuest` ở `ui.ts`, `quest-log.ts`, `ui-quest-tracker.ts` |
| 10 | `shared/src/recipes.ts` | `15,23` | `3,98` | **`2,07`** | **Bị neo** CHỈ bởi `main.ts:813,824` (`?debug=1`) — nơi dùng thật `shop-forge-modal.ts` đã ở `ui-panels`! |
| 11 | `shared/src/skills-hoa.ts` | `9,87` | `3,71` | **`1,93`** | Kéo bởi `skills.ts` |
| 12 | `shared/src/tiled.ts` | `11,38` | `3,59` | **`1,86`** | Kéo bởi `map.ts` |
| 13 | `shared/src/currency.ts` | `8,51` | `3,53` | **`1,83`** | **Bị neo** do `SHOPS` ở `main.ts:830` (`?debug=1`) và hằng `CURRENCY_NAME` ở `ui.ts` |
| 14 | `shared/src/owner-gear.ts` | `9,92` | `3,31` | **`1,72`** | Kéo bởi `items.ts` & `currency.ts` |
| 15 | `shared/src/skills-moc-thuy.ts` | `9,15` | `3,25` | **`1,69`** | Kéo bởi `skills.ts` |

*(Ngoài top 15 còn `shared/src/sect.ts` `1,50 KiB`, `cosmetics.ts` `1,29 KiB`, `tower.ts` `1,18 KiB`, `skills-kim-tho.ts` `1,14 KiB`, `reincarnation.ts` `0,92 KiB`.)*

---

## 3. Ước Lượng Sức Chứa Cho Các Lát Nội Dung Đợt 4 Tiếp Theo

Đo trực tiếp mức tăng tổng JS từ các PR nội dung đợt 4 vừa merge lên `main`:

| Loại lát nội dung đợt 4 | Ví dụ thực tế đã đo trên `main` | Tăng tổng JS (gzip) | Tăng `map-files` |
| --- | --- | ---: | ---: |
| Lát **A1** (6–7 loài quái thường + rơi) | Viên-A1 (`#2440`), Hổ-A1 (`#2429`) | `~+0,35–0,45 KB` | `0 KB` |
| Lát **A2** (1–2 trùm chương vào `bosses.ts` + `game.ts`) | Hổ-A2 (`4307909b -> e8446d5d`: `+0,16 KB` cho 1 trùm) | `~+0,16–0,35 KB` | `0 KB` |
| Lát **A3** (3–4 nguyên liệu + 3–4 công thức rèn/phù) | Hổ-A3 (`fa917fa7 -> 594c8939`: `+0,38 KB`) | `~+0,35–0,45 KB` | `0 KB` |
| Lát **B** (bật `monsterCap` 64 + 3 cảnh + 5 bầy chặn đường) | Hổ-B (`#2436`: `+0,03`), Viên-B (`#2470`: `+0,04`) | `~+0,03–0,05 KB` | `+0,07–0,09 KB` |
| Lát **Trạm NPC + 3 việc phụ** (sau `strip-server-text`) | Mị Ảnh Trạm (`#2414`: `+0,36 KB`) | `~+0,35–0,45 KB` | `0 KB` |
| Lát **4 chiêu thức mới** (`skills-*.ts`) | Đợt 7 `skills-ton-kho-d7.ts` (`0,69 KiB` scaled) | `~+0,70–0,85 KB` | `0 KB` |
| Lát **Thành tựu mới** (sau `#2467`) | `social-achievements.ts` nằm ở `ui-panels` | **`0 KB`** | `0 KB` |
| **Cộng 1 tộc yêu tộc trọn bộ (A1 + A2 + A3 + B + trạm NPC)** | — | **`~+1,5–1,7 KB`** | `+0,08 KB` (bản đồ sẵn) |

### Số lát còn chứa được trước khi chạm mốc (`main e8446d5d`: `569,90 KB`)

- **Tới mốc xem lại `576 KB` (dư `+6,10 KB`):**
  - Khoảng **~15–17 lát dữ liệu lẻ** (bình quân `~0,38 KB`/lát), **HOẶC ~7–8 đợt 4 chiêu** (`~0,75 KB`/đợt), **HOẶC ~3–4 tộc yêu tộc trọn bộ** (`~1,6 KB`/tộc).
- **Tới trần cứng `584 KB` (dư `+14,10 KB`):**
  - Khoảng **~35–40 lát dữ liệu lẻ**, **HOẶC ~8–9 tộc yêu tộc trọn bộ** — *với điều kiện không đổ thêm nhiều mã client mới vào chunk chính*.
- **Điểm cần canh riêng:**
  - `map-files` (`46,46 / 48 KB`, dư `+1,54 KB`): đủ bật `monsterCap` cho các bản đồ đã dựng sẵn (như U Hùng Lĩnh), nhưng **không đủ thêm bản đồ `.logic.json` mới** nếu chưa tách tải bản đồ theo gói hoặc chốt lại trần `mapFilesGzipKb`.
  - Gói khởi động (`173,08 / 220 KB`, dư `+46,92 KB`): chưa có áp lực trước mắt.

---

## 4. Ba Ứng Viên Tách Lười Đề Xuất (Có Số Đo Thật)

> **Lưu ý cơ chế ngân sách (`client/perf-budget.json`):** `ui-panels-*.js` có trần riêng (`lazyUiGzipKb`, hiện `40,37 / 45 KB`, nâng theo quy tắc `số đo × 1,10` làm tròn lên). Vì vậy chuyển cụm mã + dữ liệu ít dùng vào **`ui-panels`** giúp giảm **CẢ tổng JS mã lẫn gói khởi động**.

### Ứng viên 1 (Ưu tiên #1 — Rẻ nhất, sạch nhất): Giải phóng `recipes.ts` & phần `SHOPS` của `currency.ts` khỏi móc `?debug=1`

- **Hiện trạng đo được:**
  - `shared/src/recipes.ts`: **`2,07 KiB`** scaled (`3,98 KiB` gzip đứng riêng, `15,23 KiB` min). Toàn bộ `client/src` chỉ có **đúng 2 chỗ import**: `client/src/panels/shop-forge-modal.ts` (đã nằm trong `ui-panels`) và móc `?debug=1` tại `client/src/main.ts:813,824` (`__craftData`, `__catalog`).
  - `shared/src/currency.ts`: **`1,83 KiB`** scaled (`3,53 KiB` gzip đứng riêng, `8,51 KiB` min). Toàn bộ `SHOPS`, `SHOP_BY_NPC`, `buyPrice`, `sellPrice` chỉ dùng ở `panels/shop-forge-modal.ts` và `main.ts:830` (`?debug=1`); phần còn lại của client chỉ đọc 2 hằng số lá `CURRENCY_NAME` và `COIN_CAP`.
- **Cách làm (hai bước nhỏ, có thể tách riêng):**
  1. *(Chỉ client, không đụng `shared/`):* chuyển phần tạo `__craftData` / `__catalog` (`RECIPES`, `SHOPS`) trong `main.ts:813–833` sang `panels/debug-samples.ts` (đúng khuôn ứng viên 4 `#2383` đã làm cho tin mẫu Xã hội). Ngay lập tức **`recipes.ts` rơi 100 % sang `ui-panels`**, giảm **`~2,0–2,2 KB`** ở cả hai trần.
  2. *(Thêm PR nhỏ ở `shared/`):* tách 2 hằng số lá `CURRENCY_NAME` / `COIN_CAP` khỏi bảng `SHOPS` trong `currency.ts` -> kéo thêm phần dữ liệu cửa hàng **`~1,2–1,5 KB`** sang `ui-panels`.
- **Tổng lợi ích đo ước tính:** **`-2,1 KB`** (bước 1 chỉ client) đến **`-3,3..3,6 KB`** (đủ 2 bước) cho **CẢ tổng JS lẫn gói khởi động**; đồng thời mọi công thức rèn/đan/phù mới của đợt 4 (Hổ-A3, Viên-A3, Hùng-A3...) sẽ không còn ăn vào tổng JS.
- **Rủi ro:** **Rất thấp** (chỉ đụng đường `?debug=1` của `check-forge-shop.mjs` / `check-craft-ui.mjs`, đã có E2E canh).

### Ứng viên 2 (Ưu tiên #2 — Chặn đà phình dài hạn của trùm đợt 4): Tách cạnh kéo nhầm `shared/src/bosses.ts` + nạp lười thanh máu trùm `boss-bar`

- **Hiện trạng đo được:**
  - `shared/src/bosses.ts`: **`4,56 KiB`** scaled (`8,79 KiB` gzip đứng riêng, `35,95 KiB` min — top 5 module `shared/` nặng nhất, đã tăng hơn gấp đôi từ `1,95 KiB` ngày 30/11).
  - Toàn bộ `client/src` chỉ có **DUY NHẤT** `client/src/boss-bar.ts` (chỉ được `WorldScene.ts` + `boss-bar-ui.ts` gọi khi gặp trùm) import `bosses.ts`.
  - **Lý do bị đẩy lên gói khởi động `index-*.js`:** `shared/src/social-world-boss.ts` (đang ở `ui-panels`) có dòng `import { bossDefOf } from "./bosses"` (dòng 5) chỉ để dùng trong hàm validator `worldBossScheduleViolations` (dòng 241 — phía server/test, client không gọi!). Do `BOSS_BY_KIND = Object.fromEntries(...)` chưa đánh dấu `/* @__PURE__ */`, cạnh này nối `ui-panels` với `WorldScene` qua `shared/src/index.ts` khiến Rollup kéo cả `bosses.ts` lên `index-*.js`!
- **Cách làm (2 mức lựa chọn cho A & B):**
  - *Mức A (rất nhẹ):* tách `worldBossScheduleViolations` ra khỏi `social-world-boss.ts` (hoặc đặt `/* @__PURE__ */` ở `bosses.ts`) -> `bosses.ts` (`4,56 KiB`) tự rời `index-*.js` về `WorldScene-*.js` (giảm `~4,5 KB` khởi động, tổng JS chưa đổi).
  - *Mức B (giảm cả tổng JS):* sau Mức A, chuyển `boss-bar.ts` + `boss-bar-ui.ts` + `bosses.ts` sang `ui-panels` (`peekUiPanels()` khi đang ở gần trùm; `ui-panels` vốn đã prefetch lúc rảnh sau khi vào game) -> giảm **`~4,6–6,0 KB`** ở **CẢ tổng JS lẫn gói khởi động**, và mọi trùm mới đợt 4 sẽ đi thẳng vào `ui-panels` (`+0 KB` tổng JS)!
- **Rủi ro:** **Trung bình** (ở Mức B phải đảm bảo thanh máu trùm hiện không trễ ở khung đầu gặp trùm và giữ xanh `e2e:boss-bar`, `e2e:boss-card`).

### Ứng viên 3 (Ưu tiên #3 — Dứt điểm mảng Tông môn đang tách dở): Chuyển nốt vỏ modal Tông môn & tách phần bảng dữ liệu của `sect.ts` / `sect-depth.ts`

- **Hiện trạng đo được:**
  - Dù tab Kho đồ / Nội vụ Tông môn (`panels/sect-tabs.ts`, `sect-hall.ts`, `sect-vault.ts`) đã chuyển sang `ui-panels`, cả **`shared/src/sect-depth.ts` (`2,18 KiB` scaled / `4,19 KiB` ownGz)** lẫn **`shared/src/sect.ts` (`1,50 KiB` scaled / `2,90 KiB` ownGz)** — tổng **`3,68 KiB`** — cùng `client/src/sect.ts` (`3,66 KiB` gz nguồn) và vỏ tạo/mở bảng Tông môn trong `ui.ts` vẫn nằm ở `index-*.js`.
  - **Hai chỗ neo chính xác:** (1) `ui.ts` còn giữ phần tạo tông / tab thành viên (`canSect`, `SECT_CREATE_COST`, `cleanSectName`, `cleanSectTag`, `cleanMotd`); (2) `quest-log.ts` / `ui-quest-tracker.ts` / `WorldScene.ts` gọi `questDefAny` & `isSectQuest` từ `sect-depth.ts` nên kéo theo cả `SECT_SHOP`, `SECT_QUESTS`, `SECT_LEVELS` vào `index-*.js`.
- **Cách làm:** chuyển phần tạo tông + tab thành viên (`client/src/sect.ts` + vỏ trong `ui.ts`) sang `panels/sect-modal.ts` trong `ui-panels`, đồng thời tách nhẹ bộ nhận diện tối thiểu (`isSectQuest` / `SECT_TERMS` / `SECT_MSG`) khỏi bảng `SECT_SHOP` / `SECT_LEVELS` / `SECT_QUESTS` (tương tự `#2467` tách `social.ts`).
- **Tổng lợi ích đo ước tính:** **`-4,5..5,5 KB`** ở **CẢ tổng JS lẫn gói khởi động**.
- **Rủi ro:** **Trung bình** (cần giữ xanh `e2e:tong-mon`, `e2e:sect-hall`, `e2e:sect-vault`, `e2e:sect-confirm`, và đồng bộ `questDefAny` trên tracker).

*(Ứng viên dự phòng nếu cần gom thêm sau 3 ứng viên trên: (a) Tháp Vô Nhai Uyên `client/src/tower.ts` `1,35 KiB` + `shared/src/tower.ts` `1,18 KiB` + `tower-msg.ts` `0,19 KiB` ~ **`-2,5..2,8 KB`**; (b) Bảng Công pháp `client/src/skills-panel.ts` `1,75 KiB` + phần UI trong `ui.ts` ~ **`-2,5..3,5 KB`**; (c) dọn cạnh kéo nhầm `shared/src/reincarnation.ts` `0,92 KiB` bằng `/* @__PURE__ */` vì `limbo.ts` & `rebirth-choice.ts` đã ở `ui-panels`.)*

---

## 5. Khuyến Nghị Thứ Tự Cho Dev A & Dev B

1. **Chưa cần vội nới `totalJsGzipKb` (`584 KB`):** hiện tổng JS `569,90 KB` vẫn còn **`+6,10 KB`** dưới mốc xem lại `576` và **`+14,10 KB`** dưới trần `584`, đủ cho ~3–4 tộc yêu tộc trọn bộ (~15–17 lát lẻ) trước khi chạm cảnh báo.
2. **Nếu làm trước 1 việc rẻ nhất để mở rộng đệm khi đợt 4 vào tiếp:** làm **Ứng viên 1 bước 1** (chuyển móc `?debug=1` của `RECIPES` / `SHOPS` sang `panels/debug-samples.ts`, giảm ngay `~2,1 KB` chỉ ở client) -> tổng JS về `~567,8 KB`, và mọi công thức A3 mới không còn tăng tổng JS.
3. **Khi tổng JS vượt lại mốc `576 KB`:** triển khai tiếp **Ứng viên 1 bước 2 (`currency.ts`)** + **Ứng viên 2 (`bosses.ts` / `boss-bar`)** hoặc **Ứng viên 3 (Tông môn)** — cộng cả ba có thể thu hồi **`~12–15 KB`**, đủ nuôi phần còn lại của đợt 4 mà giữ nguyên trần `584 KB`.
4. **Cần theo dõi sớm `map-files` (`46,46 / 48 KB`):** trước khi thêm bất kỳ tệp `.logic.json` bản đồ mới nào (chỉ còn `+1,54 KB`), cần tách nạp `.logic.json` theo bản đồ hoặc chốt quyết định trần `mapFilesGzipKb`.
