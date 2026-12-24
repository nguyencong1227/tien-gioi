# Báo Cáo Đo Chunk `ui-panels` & Đề Xuất Giảm Tải (23/12/2026)

> **Issue:** `#2509` (nối sau `#2501` khai `"sideEffects": false` ở `shared/package.json` và `docs/BAO_CAO_SHARED_JS_23_12.md`).  
> **Đầu mã đo:** `39d2dec7` trên `main` (đã gồm `#2501` `sideEffects: false`, `#2502` báo cáo trùm Hổ/Viên, `#2500`/`#2503` giao diện tự làm, `#2505` Tranh Cường Trạm).  
> **Phạm vi:** **CHỈ tài liệu** — không sửa mã trò chơi, không nới `client/perf-budget.json`.  
> **Phương pháp đo:** dựng thật bằng đúng cấu hình production `client/vite.config.ts` (`terser`, `passes: 3`, `stripServerText`, `colyseusNoH3`, `stripServerFields`, gzip mức 9 theo `client/scripts/check-perf-budget.mjs`), bóc tách trực tiếp 43 module trong `generateBundle` và dựng thật từng thí nghiệm tách chunk (`E0`–`E5b`), không ước tính.

---

## 1. Hiện Trạng Trên `main` (`39d2dec7`)

| Hạng mục (`npm run check:budget`) | Số đo (`39d2dec7`) | Trần (`perf-budget.json`) | Dư địa | Ghi chú |
| --- | ---: | ---: | ---: | --- |
| Gói JS khởi động (`index-Ql0tqy-o.js`) | `167,68 KB` | `<= 220 KB` | `+52,32 KB` | Rất rộng (`167,50 KB` trước khi `stamp-sw` / khác hash biên) |
| Tổng JS mã (8 tệp, trừ `map-files` & `ui-panels`) | `567,14 KB` | `<= 584 KB` (xem lại `576`) | `+8,86 KB` tới `576` / `+16,86 KB` tới `584` | Đã thoáng sau `#2501` |
| Dữ liệu bản đồ (`map-files-9ShPLwjs.js`) | `46,49 KB` | `<= 48 KB` | `+1,51 KB` | Sát trần nếu thêm bản đồ `.logic.json` mới |
| **Chunk UI nạp lười (`ui-panels-CDRmG3U4.js`)** | **`43,66 KB`** (`134,13 KB` thô) | **`<= 45 KB`** | **`+1,34 KB` (SÁT TRẦN)** | **Trần chạm kế tiếp khi thêm công thức rèn / thành tựu / bảng đợt 4** |

> **Kiểm tra rác máy chủ trong `ui-panels`:** quét trực tiếp `dist/assets/ui-panels-CDRmG3U4.js` xác nhận nhờ `#2501` (`sideEffects: false`), các hàm chỉ-máy-chủ (`sanitize*`, `*Violations`, `achievementsDue`, `calcDuyen`, `countsAsKiep`, `duyenPerStep`, `socialCounterMode`) **đều đã bị tree-shake sạch (`0` lọt vào chunk)**. Ngược lại, bộ mã gỡ lỗi/giả lập (`sampleBoards`, `sampleAchievements`, `sampleWorldBoss`, `installMockAmbush`) **vẫn nằm trong `ui-panels`** và đang bị `prefetchUiPanelsWhenIdle()` tải sẵn cho 100 % người chơi thật.

---

## 2. Cơ Cấu 43 Module Trong `ui-panels-CDRmG3U4.js` (`43,66 KB` Gzip)

### 2.1. Tổng hợp theo 9 cụm tính năng

| # | Cụm tính năng (cửa vào trong `client/src/ui-panels.ts`) | Số module | Gzip quy về chunk (`KB`) | Tỉ trọng | Tần suất người chơi mở |
| :-: | --- | ---: | ---: | ---: | --- |
| 1 | **Xã hội** (`social`: Xếp hạng, Thành tựu, Trùm thế giới, gồm `social-samples`) | 9 | **`11,09`** (`10,22` không mẫu) | `25,4 %` | Trung bình (khi bấm nút Xã hội / banner trùm) |
| 2 | **Tông môn** (`sectTabs`: Kho đồ & Nội vụ) | 4 | **`8,19`** | `18,8 %` | Chỉ người **đã vào tông môn** |
| 3 | **Chặn đường & Đấu trường solo** (`ambush` + `ambushMock`) | 4 | **`5,76`** (`4,99` không mock) | `13,2 %` | Khi gặp chặn đường (`ambush-mock`: **0 % người chơi thật**) |
| 4 | **Cửa hàng + Lò Rèn / Lò Đan / Bàn Phù** (`shopForge`, gồm `shared/src/recipes.ts`) | 5 | **`5,53`** | `12,7 %` | Thường xuyên khi ở trấn; **nơi tăng trưởng trực tiếp khi thêm công thức đợt 4** |
| 5 | **Ngoại trang + Salon** (`wardrobe` `2,80` + `salon` `2,22`, dùng chung `wardrobe.ts`) | 8 | **`5,02`** | `11,5 %` | Hiếm (chỉ khi đổi đồ/tóc) |
| 6 | **Hoàng Tuyền / Luân hồi** (`limbo`, gồm `reincarnation.ts`, `contrast.ts`) | 6 | **`4,92`** | `11,3 %` | Chỉ khi **chết thật** vào Hoàng Tuyền |
| 7 | **Phím tắt** (`keysPanel`) | 2 | **`1,52`** | `3,5 %` | Hiếm (cài đặt phím) |
| 8 | **Thủ Môn Vô Nhai Uyên** (`towerGate`) | 3 | **`1,44`** | `3,3 %` | Chỉ khi tới Tháp Vô Nhai Uyên |
| 9 | **Lựa chọn cuối chương 10** (`finalChoice`) + vỏ `debugSamples`/`ui-panels` | 3 | **`0,57`** | `1,3 %` | Chỉ cuối chương 10 (`debugSamples` chỉ `?debug=1`) |
| — | **Tổng `ui-panels-CDRmG3U4.js`** (trừ `contrast.ts` tính ở cụm 6) | **43** | **`43,66`** | **100 %** | Hiện bị `prefetchUiPanelsWhenIdle()` tải trọn **43,66 KB** lúc rảnh |

### 2.2. Chi tiết đủ 43 module (xếp giảm dần theo gzip quy về chunk)

| # | Module | Gzip quy về chunk (`KB`) | Gzip đứng riêng (`KB`) | Thô sau minify (`KB`) | Cụm |
| :-: | --- | ---: | ---: | ---: | --- |
| 1 | `client/src/panels/social-modal.ts` | `3,13` | `5,15` | `19,19` | Xã hội |
| 2 | `client/src/panels/sect-tabs.ts` | `2,68` | `4,41` | `15,32` | Tông môn |
| 3 | `client/src/panels/shop-forge-modal.ts` | `2,48` | `4,09` | `15,04` | Cửa hàng / Rèn |
| 4 | `shared/src/recipes.ts` | `2,46` | `4,04` | `16,41` | Cửa hàng / Rèn |
| 5 | `client/src/panels/limbo.ts` | `2,31` | `3,81` | `15,55` | Hoàng Tuyền |
| 6 | `client/src/sect-hall.ts` | `2,27` | `3,73` | `11,00` | Tông môn |
| 7 | `client/src/ambush-view.ts` | `2,15` | `3,54` | `10,23` | Chặn đường |
| 8 | `shared/src/social-achievements.ts` | `2,04` | `3,36` | `16,31` | Xã hội (+ Ngoại trang) |
| 9 | `client/src/panels/ambush-modal.ts` | `1,70` | `2,79` | `10,21` | Chặn đường |
| 10 | `client/src/sect-hall-ui.ts` | `1,67` | `2,75` | `8,83` | Tông môn |
| 11 | `client/src/sect-vault.ts` | `1,57` | `2,58` | `7,88` | Tông môn |
| 12 | `client/src/world-boss-view.ts` | `1,42` | `2,33` | `6,18` | Xã hội |
| 13 | `client/src/achievement-view.ts` | `1,36` | `2,23` | `5,80` | Xã hội |
| 14 | `client/src/arena-hud-view.ts` | `1,14` | `1,87` | `4,77` | Chặn đường |
| 15 | `client/src/wardrobe.ts` | `1,09` | `1,79` | `4,43` | Ngoại trang / Salon |
| 16 | `shared/src/reincarnation.ts` | `1,08` | `1,77` | `4,40` | Hoàng Tuyền |
| 17 | `client/src/panels/wardrobe-modal.ts` | `1,07` | `1,77` | `4,60` | Ngoại trang |
| 18 | `client/src/board-view.ts` | `1,00` | `1,64` | `4,26` | Xã hội |
| 19 | `client/src/tower-gate.ts` | `0,96` | `1,58` | `3,59` | Thủ Môn Tháp |
| 20 | `client/src/panels/keys-modal.ts` | `0,91` | `1,50` | `4,26` | Phím tắt |
| 21 | `shared/src/social-samples.ts` | **`0,87`** | `1,44` | `3,59` | **Chỉ `?debug=1`** |
| 22 | `client/src/panels/salon-modal.ts` | `0,78` | `1,28` | `3,12` | Salon |
| 23 | `client/src/ambush-mock.ts` | **`0,77`** | `1,27` | `3,70` | **Chỉ `?ambush=mock`** |
| 24 | `client/src/wardrobe-ui.ts` | `0,64` | `1,05` | `2,75` | Ngoại trang |
| 25 | `client/src/keys-screen.ts` | `0,61` | `1,00` | `2,15` | Phím tắt |
| 26 | `shared/src/social-world-boss.ts` | `0,56` | `0,92` | `1,74` | Xã hội |
| 27 | `client/src/rebirth-choice.ts` | `0,55` | `0,90` | `2,11` | Hoàng Tuyền |
| 28 | `client/src/panels/final-choice.ts` | `0,55` | `0,90` | `2,33` | Lựa chọn cuối |
| 29 | `client/src/salon-model.ts` | `0,52` | `0,86` | `2,42` | Salon |
| 30 | `client/src/salon-view.ts` | `0,50` | `0,83` | `1,70` | Salon |
| 31 | `client/src/engrave.ts` | `0,44` | `0,72` | `1,52` | Hoàng Tuyền |
| 32 | `shared/src/social-boards.ts` | `0,44` | `0,72` | `1,63` | Xã hội |
| 33 | `client/src/panels/tower-gate.ts` | `0,43` | `0,71` | `1,66` | Thủ Môn Tháp |
| 34 | `client/src/contrast.ts` | `0,37` | `0,62` | `1,24` | Hoàng Tuyền (`engrave.ts`) |
| 35 | `client/src/shop-filter.ts` | `0,29` | `0,48` | `0,91` | Cửa hàng / Rèn |
| 36 | `shared/src/social-soul.ts` | `0,27` | `0,45` | `0,91` | Xã hội |
| 37 | `shared/src/limbo-dream.ts` | `0,17` | `0,29` | `0,34` | Hoàng Tuyền |
| 38 | `client/src/forge-fee.ts` | `0,17` | `0,28` | `0,45` | Cửa hàng / Rèn |
| 39 | `client/src/shop-qty.ts` | `0,13` | `0,21` | `0,38` | Cửa hàng / Rèn |
| 40–43 | `tower-gate-ui.ts` (`0,05`), `salon-ui.ts` (`0,05`), `panels/debug-samples.ts` (`0,01`), `ui-panels.ts` (`0,01`) | `0,12` | `0,21` | `0,14` | Vỏ / trợ giúp |

---

## 3. Ràng Buộc Kỹ Thuật Cần Biết Trước Khi Tách (`LAZY_UI_CHUNK_RE`)

Trong `client/scripts/check-perf-budget.mjs` (dòng 202–245):

- `LAZY_UI_CHUNK_RE = /^ui-panels-[\w-]+\.js$/` cộng **TỔNG** mọi tệp khớp regex vào **MỘT trần chung `lazyUiGzipKb = 45 KB`**.
- Mọi tệp `.js` **không khớp** `MAP_FILES_CHUNK_RE` và **không khớp** `LAZY_UI_CHUNK_RE` (kể cả chunk mới đặt tên `ui-sect-panel-*.js` hay chunk dùng chung do Rollup tự tách như `recipes-*.js`, `social-achievements-*.js`) **đều bị tính ngược vào `totalJsGzipKb` (`584 KB`, mốc xem lại `576 KB`)**.

**Hệ quả trực tiếp đã kiểm chứng bằng dựng thật:**

1. Nếu tách một bảng sang cửa vào tên `ui-panels-<ten>.ts` (khớp `LAZY_UI_CHUNK_RE`), tổng `lazyUiGzipKb` **KHÔNG giảm mà tăng nhẹ `+0,70..+1,63 KB`** do mất chia sẻ từ điển gzip giữa hai tệp.
2. Nếu tách sang cửa vào tên riêng **ngoài** `LAZY_UI_CHUNK_RE` mà giữ nguyên `check-perf-budget.mjs`, `ui-panels` giảm ngay nhưng byte của chunk mới chảy vào `totalJsGzipKb` (cần kiểm cả hai trần: với các cụm vừa phải như `E4b`, `E5b`, `E3`, cả hai trần đều xanh `<= 584` / `<= 45`).
3. Để tách hẳn tải nền (prefetch lúc rảnh) khỏi các bảng hiếm mở (on-demand thật sự, **không prefetch**) mà vừa giảm tải mạng/RAM cho người chơi thật vừa không làm phình `totalJsGzipKb` hay tạo kẽ hở "giấu mã", cần phân biệt rõ trong `check-perf-budget.mjs` giữa **chunk UI prefetch (`ui-panels-*`)** và **chunk UI on-demand (có trần riêng theo từng chunk / nhóm)**.

---

## 4. Kết Quả Dựng Thật 6 Thí Nghiệm Tách Chunk (Trên `main` `39d2dec7`)

Mỗi dòng dưới đây là số đo **dựng thật bằng `vite build` production** (gzip mức 9, không ước tính, working tree giữ nguyên sạch):

| Thí nghiệm (dựng thật trên `39d2dec7`) | Khởi động (`<= 220`) | `ui-panels` (`<= 45`) | Chunk mới + chunk chung sinh thêm | Tổng 2 phần (hao hụt gzip) | `totalJs` nếu GIỮ NGUYÊN `check-perf-budget` (`<= 584`, xem lại `576`) |
| --- | ---: | ---: | --- | ---: | ---: |
| **`E0` — Nền hiện tại (`39d2dec7`)** | `167,50` | **`43,66`** (43 mod) | — | `43,66` | `566,90` |
| **`E4b` — Tách `?debug=1` + `?ambush=mock` sạch** (`ui-debug-mock`, bỏ `RECIPES`/`SHOPS` khỏi `debug-samples`) | `167,52` | **`41,54` (`-2,12`)** | `ui-debug-mock` `2,12` + chung `social-world-boss` `0,82` | `44,48` (`+0,82`) | **`569,86`** (XANH sâu dưới `576`) |
| **`E4a` — Tách `?debug=1` + `?ambush=mock` thô** (giữ `RECIPES`/`SHOPS` ở `debug-samples`) | `167,53` | `39,33` (`-4,33`) | `ui-debug-mock` `2,15` + chung `recipes+social-wb` `3,01` | `44,49` (`+0,83`) | `572,10` (XANH dưới `576`) |
| **`E5b` — Tách Cửa hàng + Lò Rèn sạch** (`ui-craft-panel` giữ trọn `recipes.ts`, 0 chunk chung) | `167,52` | **`38,44` (`-5,22`)** | **`ui-craft-panel` `6,03` (0 chung)** | `44,47` (`+0,81`) | **`572,96`** (XANH dưới `576`) |
| **`E5a` — Tách Cửa hàng + Lò Rèn thô** (`debug-samples` còn re-export `RECIPES`) | `167,52` | `38,47` (`-5,19`) | `ui-craft-panel` `3,78` + chung `recipes` `2,21` | `44,46` (`+0,80`) | `572,92` (XANH dưới `576`) |
| **`E3` — Tách cụm Tông môn** (`ui-sect-panel`: `sect-tabs` + `sect-hall*` + `sect-vault`, 0 chunk chung) | `167,54` | **`34,86` (`-8,80`)** | **`ui-sect-panel` `9,50` (0 chung)** | **`44,36` (`+0,70`)** | `576,45` (XANH `<= 584`, vượt mốc `576` `+0,45`) |
| **`E1` — Tách cụm Xã hội** (`ui-social-panel`, kéo chung `social-achievements` do `wardrobe` + `debug-samples`) | `167,52` | `33,56` (`-10,10`) | `ui-social-panel` `8,19` + chung `social-achievements` `3,54` | `45,29` (`+1,63`) | `578,65` (vượt `576`) |
| **`E2` — Tách cụm Hiếm mở** (`limbo` + `finalChoice` + `towerGate` + `wardrobe` + `salon`) | `167,53` | `30,59` (`-13,07`) | `ui-rare-panels` `11,54` + chung `social-achievements` `2,84` | `44,97` (`+1,31`) | `581,31` (sát trần `584`, chỉ còn `+2,69`) |

---

## 5. Ba Ứng Viên Tách / Nạp Lười Đề Xuất (Chi Tiết Rủi Ro & E2E)

### Ứng viên 1 (Khuyên làm trước — gọn nhất, 0 ảnh hưởng người chơi thật): Tách mã gỡ lỗi / giả lập (`E4b`)

- **Nội dung:** tách `panels/debug-samples.ts` (kéo `shared/src/social-samples.ts`) và `ambush-mock.ts` ra cửa vào riêng `ui-debug-mock.ts` (nạp động trong `main.ts` **CHỈ khi `?debug=1` hoặc `?ambush=mock` bật**, **KHÔNG prefetch**); trong chế độ `?debug=1`, đọc `RECIPES`/`SHOPS` qua `shopForge` (từ `loadUiPanels()`) để tránh kéo `recipes.ts` ra chunk chung (như thấy ở `E4a`).
- **Số đo dựng thật (`E4b`):**
  - `ui-panels`: **`43,66 -> 41,54 KB` (`-2,12 KB`)**, dư địa tăng từ `1,34 -> 3,46 KB`.
  - Chunk mới `ui-debug-mock`: `2,12 KB` (+ chunk chung `social-world-boss` `0,82 KB`).
  - `totalJs`: `566,90 -> 569,86 KB` (`+2,96 KB`, vẫn sâu dưới mốc xem lại `576 KB`) — **CẢ HAI TRẦN ĐỀU XANH NGAY, KHÔNG CẦN ĐỔI `perf-budget.json` HAY `check-perf-budget.mjs`**.
- **Lưu ý không dùng `import.meta.env.DEV`:** hơn 50 script `client/scripts/check-*.mjs` phục vụ trực tiếp thư mục `client/dist/` production bằng HTTP tĩnh với `?debug=1` / `?ambush=mock`, nên **phải giữ trong bản dựng dưới dạng chunk tải động riêng** thay vì cắt bỏ bằng cờ DEV.
- **Rủi ro & bảng mở chậm hơn:** **0 bảng nào của người chơi thật chậm hơn** (ngược lại, người chơi thật tiết kiệm `-2,12 KB` tải nền lúc rảnh). Chỉ thêm 1 lần `import()` nội bộ (~5 ms trên localhost) trong các script kiểm dùng `?debug=1` / `?ambush=mock`.
- **Test / E2E chạm tới:** `client/src/panels-loader.test.ts` (cập nhật khẳng định đường đi của `debug-samples` & `ambush-mock`), `client/scripts/check-ambush.mjs`, `check-forge-shop.mjs`, `check-craft-ui.mjs`, `check-social-shell.mjs`, `check-sect-hall.mjs`.

### Ứng viên 2 (Khuyên làm cho dài hạn — giải phóng mạnh nhất, đồ thị khép kín 100 %): Tách cụm Tông môn (`E3`)

- **Nội dung:** tách `panels/sect-tabs.ts` (kéo trọn `sect-hall.ts`, `sect-hall-ui.ts`, `sect-vault.ts`) sang cửa vào riêng `ui-sect-panel.ts` với `sectLoader` riêng trong `panels-loader.ts`. **KHÔNG prefetch cho người chơi chưa vào tông môn**; có thể chỉ prefetch nhẹ khi `player.sect !== ""` (lúc đã là thành viên tông môn).
- **Số đo dựng thật (`E3`):**
  - `ui-panels`: **`43,66 -> 34,86 KB` (`-8,80 KB`)**, dư địa tăng vọt từ `1,34 -> 10,14 KB` (đủ chứa thoải mái toàn bộ phần còn lại của đợt 4).
  - Chunk mới `ui-sect-panel`: **`9,50 KB`** (**`0` chunk chung phát sinh**, hao hụt từ điển gzip thấp nhất trong mọi phương án: chỉ `+0,70 KB`).
  - `totalJs`: nếu giữ nguyên `check-perf-budget.mjs` sẽ lên `576,45 KB` (vẫn xanh `<= 584` nhưng chạm nhẹ mốc cảnh báo `576` ở `+0,45 KB`). **Khuyên ghép cùng cập nhật nhỏ ở `check-perf-budget.mjs`**: công nhận chunk UI on-demand (không prefetch cho mọi người) bằng một trần riêng (ví dụ `lazyOnDemandGzipKb` tính theo quy tắc `số đo x 1,10` giống `lazyUiGzipKb`) để `totalJs` giữ nguyên `566,90 KB` mà vẫn kiểm chặt chống "giấu mã".
- **Rủi ro & bảng mở chậm hơn:**
  - Người chơi mở tab **Kho đồ** hoặc **Nội vụ** của bảng Tông môn lần đầu (nếu chưa prefetch theo `player.sect`) sẽ chờ tải `9,50 KB` gzip (~30–120 ms trên 4G); `sectTabsRunner` đã có hàng đợi tuần tự giữ nguyên thứ tự tin.
  - Cần đổi đủ **7 chỗ `peekUiPanels()?.sectTabs.*`** trong `client/src/ui.ts` sang `sectLoader.peek()?.sectTabs.*` (nếu sót sẽ không đóng đồng hồ tab Nội vụ hoặc không mở khoá nút sau toast).
- **Test / E2E chạm tới:** `client/src/panels-loader.test.ts`, `client/scripts/check-sect-hall.mjs`, `check-sect-vault.mjs`, `check-sect-confirm.mjs`, `check-sect-confirm-touch.mjs`, `snap-sect.mjs`.

### Ứng viên 3 (Cô lập đúng điểm tăng trưởng công thức đợt 4, xanh ngay cả hai trần): Tách cụm Cửa hàng + Lò Rèn / Đan / Phù (`E5b`)

- **Nội dung:** tách `panels/shop-forge-modal.ts` (kéo trọn `shared/src/recipes.ts`, `shop-filter.ts`, `forge-fee.ts`, `shop-qty.ts`) sang cửa vào riêng `ui-craft-panel.ts` (`craftLoader`); trong `?debug=1`, `main.ts` lấy `RECIPES` từ `craftLoader` thay vì `debug-samples.ts` để tránh phát sinh chunk chung `recipes-*.js` (`E5a`).
- **Số đo dựng thật (`E5b`):**
  - `ui-panels`: **`43,66 -> 38,44 KB` (`-5,22 KB`)**, dư địa tăng lên `6,56 KB`.
  - Chunk mới `ui-craft-panel`: **`6,03 KB`** (**`0` chunk chung phát sinh**, hao hụt gzip `+0,81 KB`).
  - `totalJs` (khi chưa đổi `check-perf-budget.mjs`): **`572,96 KB`** (vẫn XANH dưới mốc xem lại `576` và trần `584`).
- **Điểm đánh đổi quan trọng:** nếu giữ nguyên `check-perf-budget.mjs` (chưa có trần riêng cho chunk on-demand), các công thức đợt 4 thêm vào `shared/src/recipes.ts` sau này sẽ chảy ngược sang `totalJs` (nơi đang còn `+3,04 KB` tới mốc `576`), làm giảm một phần lợi ích của `#2501`. Ngược lại, nếu đi kèm trần `lazyOnDemandGzipKb` riêng cho các chunk on-demand, `E5b` cô lập sạch toàn bộ tăng trưởng công thức rèn khỏi cả gói khởi động lẫn chunk prefetch `ui-panels`.
- **Rủi ro & bảng mở chậm hơn:**
  - Người chơi nói chuyện NPC Thợ rèn / Lái buôn **lần đầu** chờ tải `6,03 KB` gzip (~20–90 ms trên 4G; mở chậm hơn một nhịp ở phiên đầu tiên so với hiện tại do không còn nằm trong `prefetchUiPanelsWhenIdle`). `shopForgeRunner` đã có hàng đợi sẵn, đổi ít chỗ trong `ui.ts` (chỉ 1 chỗ khai báo runner).
- **Test / E2E chạm tới:** `client/src/panels-loader.test.ts`, `client/scripts/check-forge-shop.mjs`, `check-craft-ui.mjs`, `check-shop-qty.mjs`, `check-sell-confirm.mjs`, `quay-cong-thuc.mjs`.

### Lý do KHÔNG ưu tiên `E1` (Xã hội) và `E2` (Cụm hiếm mở) ở bước này

- Cả `E1` và `E2` đều vướng cạnh dùng chung `shared/src/social-achievements.ts` giữa `panels/social-modal.ts` và `panels/wardrobe-modal.ts` (khiến Rollup đẻ thêm chunk chung `2,84–3,54 KB`, hao hụt từ điển gzip cao gấp đôi `+1,31..+1,63 KB`), và đều đẩy `totalJs` vượt mốc xem lại `576` (`578,65` và `581,31 KB`) nếu chưa đổi `check-perf-budget.mjs`. Riêng `E2` chạm nhiều chỗ nhất trong `ui.ts` (5 modal + 2 hook `setTable` ở `main.ts`) và nhiều E2E nhất (`check-limbo-*`, `check-final-choice`, `check-thu-mon-thap`, `check-tu-do`, `check-salon`, `e2e-dau-thai-moi`, `e2e-lua-chon-cuoi`).

---

## 6. Kiến Nghị Thứ Tự Hành Động Cho Dev A

1. **KHÔNG nâng trần `lazyUiGzipKb` làm việc đầu tiên.**
2. **Bước 1 (nhanh, rủi ro thấp nhất, không đổi ngân sách):** Giao B làm **Ứng viên 1 (`E4b`)** tách mã `?debug=1` + `?ambush=mock` ra `ui-debug-mock` -> hạ ngay `ui-panels` về **`41,54 / 45 KB`** (`+3,46 KB` dư), `totalJs` giữ sâu dưới `576` (`569,86 KB`), người chơi thật giảm ngay `-2,12 KB` tải nền.
3. **Bước 2 (giải phóng dài hạn ~9 KB, chốt cấu trúc cho phần còn lại của đợt 4):** Nếu A đồng ý tách khái niệm trong `check-perf-budget.mjs` thành **chunk UI prefetch (`ui-panels-*`)** và **chunk UI on-demand (không prefetch, có trần riêng fail-safe)**, giao B làm **Ứng viên 2 (`E3`, Tông môn `-8,80 KB`, 0 chunk chung, chỉ prefetch khi `player.sect !== ""`)** -> đưa `ui-panels` xuống **`~32,7 KB`** (nếu ghép sau `E4b`) với `0` tăng `totalJs` và giảm gần `11 KB` tải nền cho mọi người chơi chưa vào tông môn.

---

## 9. Đã làm (cập nhật 24/12)

- **Ứng viên 1 (E4b)**: xong ở #2540 (`ui-debug-mock`, issue #2516).
- **Ứng viên 2 (E3, issue #2576)**: hai tab Kho đồ / Nội vụ của Tông môn (`panels/sect-tabs.ts` kéo `sect-hall`, `sect-hall-ui`, `sect-vault`) nằm ở chunk RIÊNG `ui-sect-panel-<băm>.js` (`client/src/ui-sect-panel.ts`, `sectPanelLoader` trong `panels-loader.ts`), NẠP THEO NHU CẦU: không tải sẵn cho mọi người, chỉ hẹn tải sẵn lúc rảnh khi người chơi CÓ tông môn (`onSect`, một lần mỗi phiên).
  - Số đo dựng thật (`check:budget`, gzip mức 9): `ui-panels` **41,66 -> 32,87 KB** (-8,79); chunk mới **9,50 KB** (0 chunk chung phát sinh, đúng dự đoán của E3); `totalJs` 572,44 -> 572,58 KB (chunk mới được tách khỏi tổng bằng trần riêng).
  - `client/perf-budget.json`: khoá mới `static.lazyOnDemand` = `{ "ui-sect-panel": 11 }` (số đo x 1,10 làm tròn lên KiB). **`lazyUiGzipKb` (45) và `totalJsGzipKb` (584) KHÔNG nâng.** `check-perf-budget.mjs` (`onDemandEntries`, `onDemandOwner`, `checkTotalJsGzip` tham số thứ sáu) và `analyze-bundle.mjs` cùng luật: chunk có tên trong bảng được tách khỏi tổng MÃ và kiểm với trần riêng; chunk KHÔNG có tên trong bảng (kể cả chunk đổi tên) tính đủ vào tổng như mọi chunk lạ (fail-safe); tên trùng `ui-panels` / `map-files` hoặc trần sai kiểu bị bỏ qua.
  - Người chơi: người chưa vào tông môn không bao giờ tải chunk này; người có tông môn tải sẵn lúc rảnh nên lần mở tab đầu thường không chờ; mở tab trước khi chunk về thì chờ cùng một lời hứa, hàng đợi giữ thứ tự tin, tải lỗi báo "Chưa tải được tab này" và lần mở sau thử lại (`e2e:bang-nap-luoi`).
- **Ứng viên 3**: chưa làm.

