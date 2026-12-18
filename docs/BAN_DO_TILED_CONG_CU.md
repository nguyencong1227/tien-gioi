# Hướng dẫn công cụ dòng lệnh Bản đồ Tiled (S4)

> Tài liệu hướng dẫn sử dụng bộ công cụ dòng lệnh cho bản đồ Tiled theo thiết kế `docs/THIET_KE_BAN_DO_TILED.md` (Issue #1207, mục 62 giai đoạn 2).
> Dành cho Nhà phát triển, Trợ lý AI (Agent không dùng giao diện đồ hoạ Tiled), và Người thiết kế bản đồ.

---

## 1. Tổng quan bộ công cụ

Quy trình quản lý bản đồ của Tiên Giới tuân thủ nguyên tắc **"Một nguồn - Tách lớp logic khỏi lớp hình"**:
1. **Tệp soạn thảo** (`shared/maps/<id>.json`): Chứa đầy đủ các lớp (`logic`, `ground`, `decor`, `over`) và `objects`, mở được bằng phần mềm Tiled (Windows/Linux/macOS).
2. **Bản chạy Logic** (`shared/maps/<id>.logic.json`): Chỉ chứa lớp `logic` + `objects`, phục vụ server và hàm `getMap(id)` đồng bộ ở client.
3. **Bản chạy Hình ảnh** (`client/public/packs/map-<id>/visual.json`): Chứa các lớp `ground`, `decor`, `over` và tileset nhúng đùn mép (extruded), phục vụ client tải theo nhu cầu qua cơ chế Pack.

Bộ công cụ cung cấp 3 lệnh chính (cộng `map:scan` để KHỞI TẠO bản đồ mới, mục 7):
- `npm run map:check -w server`: Kiểm tra toàn diện tính toàn vẹn, tính liên thông, cổng kết nối và các lớp hình.
- `npm run map:build -w server`: Tự động sinh các lớp hình bo góc từ ma trận logic bằng Wang blob 47 ô.
- `npm run map:show -w server`: Trực quan hoá bản đồ dạng ASCII ra terminal hoặc xuất ảnh PNG xem trước.

---

## 2. Lệnh `map:check`: Kiểm tra tính toàn vẹn bản đồ

Kiểm tra cú pháp JSON, luật cấu trúc Tiled, cấm cờ lật ở lớp logic, kiểm tra kích thước và GID hợp lệ ở các lớp hình, kiểm tra liên thông đường đi cho người chơi và cổng hai chiều giữa các bản đồ.

### Cách dùng:
```bash
# Kiểm tra toàn bộ mọi bản đồ trong shared/maps/
npm run map:check -w server

# Chỉ kiểm tra một bản đồ cụ thể
npm run map:check -w server -- lac_ha
npm run map:check -w server -- am_suong
```

### Các nội dung được kiểm tra:
1. **Cấu trúc Tiled (`tiledViolations`)**: `schema == 1`, `orientation == "orthogonal"`, kích thước hợp lệ, `tilewidth == tileheight == 16`.
2. **Lớp Logic (`logic`)**: Mỗi ô phải là số nguyên thuộc `firstgid..firstgid + 7` (tương ứng enum `T`), tuyệt đối không chứa cờ lật (flip flags).
3. **Lớp Đối tượng (`objects`)**: Đúng 1 điểm `town`, tối đa 1 điểm `lair`, các điểm `portal` có toạ độ và bán kính hợp lệ.
4. **Lớp Hình (`ground`, `decor`, `over`)**: Kích thước khớp bản đồ, GID phải thuộc tileset đã khai báo, cho phép cờ lật để xoay/lật gạch.
5. **Liên thông người chơi (`reachabilityViolations`)**: Người chơi từ tâm trấn đi bộ tới được mọi cổng và hang (không bị cô lập bởi núi/nước/cây).
6. **Cổng hai chiều (`portalLinkViolations`)**: Đi qua cổng A sang bản đồ đích thì cổng đích phải trỏ ngược lại đúng cổng A; không có cổng mồ côi hay trùng ID.
7. **Tính nhất quán**: Tệp soạn `<id>.json` và bản chạy `<id>.logic.json` phải khớp nhau 100% về lớp logic và đối tượng.

---

## 3. Lệnh `map:build`: Sinh lớp hình tự động (Wang blob 47 ô)

Người hoặc Agent chỉ cần vẽ/sửa lớp `logic` (loại ô `T`) và các đối tượng `objects`. Công cụ sẽ tự động tính toán mặt nạ 8 hướng (đã chuẩn hoá `canonicalMask` chống rách mép) và áp dụng bảng Wang blob 47 ô để bo góc mềm mại cho đất, nước, cát, sàn trấn, đồng thời bố trí thân cây ở lớp `decor` và tán cây che đầu ở lớp `over`.

### Cách dùng:
```bash
# Sinh và cập nhật toàn bộ bản đồ
npm run map:build -w server

# Chỉ sinh cho một bản đồ
npm run map:build -w server -- lac_ha

# Kiểm tra tính đồng bộ (CI / pre-commit, không ghi đè đĩa, thoát 1 nếu lệch)
npm run map:build -w server -- --check
```

### Tính chất:
- **Tất định (Idempotent):** Chạy nhiều lần luôn ra kết quả giống hệt từng byte.
- **Bảo toàn lớp logic & objects:** Không ghi đè hay làm thay đổi dữ liệu logic gameplay.
- **Tương thích Tiled thủ công:** Nếu người dùng mở Tiled thêm các lớp trang trí tuỳ chỉnh khác ngoài `ground`/`decor`/`over`, công cụ giữ nguyên các lớp đó.
- **Đùn mép (Extruded tileset):** Tileset nhúng cấu hình `margin: 1`, `spacing: 2` loại bỏ triệt để hiện tượng rách viền (texture bleeding) khi camera phóng to/thu nhỏ trên WebGL.

---

## 4. Lệnh `map:show`: Trực quan hoá bản đồ

Dành cho AI Agent và lập trình viên kiểm tra trực quan bố cục bản đồ mà không cần mở phần mềm đồ hoạ.

### Cách dùng:
```bash
# Xem toàn bộ bản đồ dạng ASCII trên terminal
npm run map:show -w server -- lac_ha

# Xem một vùng cụ thể (cắt khung: x, y, rộng, cao)
npm run map:show -w server -- lac_ha --area 40,40,24,16

# Xuất ảnh PNG xem trước (phối màu theo bảng màu Tu Tiên chuẩn)
npm run map:show -w server -- lac_ha --png docs/art/preview-lac_ha.png
npm run map:show -w server -- lac_ha --area 36,36,30,30 --png docs/art/preview-tran.png
```

### Bảng ký hiệu ASCII:
| Ký hiệu | Loại ô | Ghi chú |
|---|---|---|
| `.` | Cỏ (`Grass`) | Nền cỏ xanh |
| `"` | Cỏ cao (`TallGrass`) | Bụi cỏ rậm |
| `,` | Đất (`Dirt`) | Đường mòn, bãi đất |
| `~` | Nước (`Water`) | Sông, hồ, ao (chặn đường) |
| `T` | Cây (`Tree`) | Thân cây chặn đường, tán phủ lớp over |
| `^` | Đá (`Rock`) | Núi đá, tảng đá (chặn đường) |
| `#` | Sàn trấn (`Stone`) | Gạch lát khu an toàn trong trấn |
| `:` | Cát (`Sand`) | Bờ cát ven nước, bãi cát |
| `[T]` | Trấn (`town`) | Tâm khu an toàn Lạc Hà Trấn |
| `[P]` | Cổng (`portal`) | Vị trí cổng dịch chuyển sang bản đồ khác |
| `[L]` | Hang (`lair`) | Hang trùm / bí cảnh |

---

## 5. Quy trình làm việc chuẩn cho Agent / Người sửa bản đồ

1. **Chỉnh sửa bản đồ:**
   - Mở tệp `shared/maps/<id>.json` trong Tiled hoặc sửa trực tiếp lớp `logic` / `objects`.
2. **Sinh lớp hình bo góc:**
   ```bash
   npm run map:build -w server -- <id>
   ```
3. **Cập nhật manifest gói client:**
   ```bash
   node client/scripts/build-packs.mjs
   ```
4. **Kiểm tra tính toàn vẹn và liên thông:**
   ```bash
   npm run map:check -w server -- <id>
   ```
5. **Xem trước kết quả:**
   ```bash
   npm run map:show -w server -- <id> --area 40,40,25,20
   ```
6. **Chạy kiểm thử toàn diện:**
   ```bash
   npm test
   npm run typecheck
   ```

---

## 6. Thêm một bản đồ thường MỚI: checklist (rút từ mục 75, Lang Hoang + Uy Vân Kinh, #1467)

Hai bản đồ cuối làm theo hai PR tệp của B rồi hai PR đăng ký của A và chạm khoảng 20 tệp; một số chỗ chỉ lộ khi chạy Chrome thật. Danh sách dưới đây để bản đồ sau (kể cả Vô Nhai Uyên nếu là bản đồ thường) không phải dò lại. **Mỗi bản đồ một PR tệp (B) + một PR đăng ký (A); tệp chưa đăng ký không ảnh hưởng game hay test, nên hai PR độc lập.**

### 6.1. PR tệp (B)
1. `shared/maps/<id>.json` (soạn) + `<id>.logic.json` (chạy) + `client/public/packs/map-<id>/visual.json`: sinh bằng `map:build`; `handEdited` = true nếu bố cục quét từ seed rồi sửa tay (khi đó `map:bake` bỏ qua tệp).
2. Bảng màu ô riêng: khoá `<id>` trong `PALETTES` + `MAP_PREVIEW_BOX` của `client/scripts/art/dung-tileset-world.py`, `tileset_world.png`, `client/public/packs/manifest.json`, dòng SHA-256 thật ở `CREDITS.md`, `docs/NGUON_NOI_DUNG.md` mục 3 (nguồn tên địa danh), ảnh trước / sau ở `docs/art/huong-moi/`.
3. **Ghi NGUYÊN VĂN literal MapDef** (id, tên, `seed`, `w`, `h`, `town`, `townName`, `wildName`, từng cổng: `x`, `y`, `r`, `safeR`, `spawn`, `toMap`, `toPortal`) vào mô tả PR để A dán vào sổ.
4. Cổng nối với bản đồ KHÁC mà bản đồ đó chưa đăng ký thì `portalLinkViolations` / `map:check` đỏ: đừng soạn cổng trỏ tới bản đồ chưa có (cổng quay lại cùng PR đăng ký bản đồ kia); chỗ xuất hiện (`spawn`) phải đi lại được (`GameMap` ném lỗi khi dựng nếu nằm trên ô chặn hoặc trong vòng `r` của cổng).

### 6.2. PR đăng ký (A)
1. `shared/src/map.ts`: hằng `<ID>_ID`; MapDef trong **`PROCEDURAL_MAPS`** (tên cũ nhưng là SỔ ĐĂNG KÝ: `adoptTiledMaps` chỉ thay mục có sẵn, `ARENA_MAPS` và `mapById` dựng từ đây, đấu trường lấy `seed + 7919`); cổng mới của bản đồ NỐI TIẾP (thêm đối tượng cổng vào tệp soạn của nó rồi `map:build -- <id>`; seed và ô bản đồ cũ KHÔNG đổi: test băm ô giữ).
2. `shared/src/map-files.ts`: nhập `<id>.logic.json` + một dòng trong `TILED_MAP_FILES`.
3. **`monsterCap`: thêm thuộc tính `monsterCap` = `"{}"` vào tệp soạn VÀ đặt `monsterCap: {}` ở sổ khi chưa có quái.** Không khai thì `GameMap` rơi về `MONSTER_CAP` mặc định của Lạc Hà (đo thật: phòng Lang Hoang sinh 83 quái cấp 1). Quái thật: sửa HAI chỗ cho khớp (thuộc tính ở tệp soạn + `map:build`, và mục ở sổ); ca "sổ đăng ký khớp tệp" ở `shared/src/tiled-maps.test.ts` đỏ nếu lệch.
4. Test cứng danh sách bản đồ phải sửa: `shared/src/{map,dungeon,tiled-maps}.test.ts`, `server/src/rooms/define-rooms.test.ts`, tên phòng ở `server/src/systems/han-van.test.ts`, độ phủ chặn đường ở `shared/src/ambush-data.test.ts` (thêm dòng "thiếu cảnh / thiếu bầy" hoặc dữ liệu thật). Thêm test riêng như `shared/src/lang-hoang.test.ts` / `uy-van.test.ts` (cặp cổng trỏ ngược nhau, chỗ xuất hiện, `monsterCap`) và một ca tích hợp qua cổng ở `WorldRoom.test.ts` ("mục 75 A2").
5. Client (bắt buộc để test xanh): kiểu `MAP_STYLES.<id>` (`client/src/gfx/map-style.ts`; mỗi bản đồ phải có thời tiết KHÁC bản đồ khác: công thức hạt mới ở `recipes-weather.ts` + `map-weather.ts`), `LEAK_MAP_IDS` (`client/scripts/leak-test.mjs`), kịch bản đo `client/scripts/measure-mobile-perf.mjs`, màu ở `STYLE_PALETTE` (`client/scripts/art/prompt-rules.mjs` + test + `docs/art/PHONG_CACH_MINH_HOA.md`), thẻ minh hoạ hoặc miễn có lý do ở `client/src/map-card.test.ts`, `OUTDOOR_MAPS` của `client/scripts/check-map-zoom.mjs`.
6. `npm run can-bang -w server` (sinh lại `docs/CAN_BANG.md` khi cổng mới làm đổi khu an toàn của bản đồ cũ), CHANGELOG.

### 6.3. Kiểm (ngoài `npm test`)
- `npm run map:check -w server`, `map:bake -- --check`, `map:build -- --check`, `check:content`, `check:credits`.
- **Chrome thật: `node client/scripts/check-map-zoom.mjs`** (KHÔNG nằm trong CI / nightly): thêm bản đồ làm sơ đồ nối dài ra và từng đẩy bản đồ lớn xuống dưới màn hình điện thoại (#1489); chụp ảnh thật bằng `snap-ban-do-cay.mjs --maps <id>` rồi chỉnh ánh sáng / kiểu theo ảnh.
- **Chrome thật: `npm run e2e:chuot-thap -w server`** (nightly, nhưng PR bản đồ không chạy nó): bản đồ mới làm sơ đồ nối dài thêm / thêm cột. Hai bản đồ nhánh (Hồ Lâm Hải, Ma Xà Hoang, 17/12) làm lưới cột dọc có nhãn thành NĂM cột trong cột trái 176 px: nút bị bóp, 5 nút bị cắt, `e2e:chuot-thap` đỏ ở 1920x1080 cho tới khi B bỏ hẳn cột dọc ở #2126 (mọi cửa sổ máy tính dùng HAI cột nút gọn). Thêm bản đồ thì chạy nó TRƯỚC khi mở PR (nhóm CI thường không có).
- Đột biến cho mọi test mới (commit mã thật TRƯỚC): tệp bỏ `monsterCap`, sổ dán sai cổng, quên dòng `map-files.ts`, xoá màu bảng phong cách.

### 6.4. Bản đồ NHÁNH PHỤ (yêu tộc, mục 83 đợt 4): khác gì mục 6.1-6.3 (rút từ A5 / A5-2: Hồ Lâm Hải #2087, Ma Xà Hoang #2089)
Bản đồ nhánh phụ không nằm trên trục bắc-nam của mạch truyện: vào bằng MỘT cổng phụ thêm vào bản đồ cha, có MỘT cổng nam quay lại, KHÔNG có cổng bắc. A làm gộp PR tệp + PR đăng ký (mục 6.1 + 6.2) cho gọn; dùng được `map:scan` (mục 7) nên không cần B vẽ Tiled.
1. **Id nhánh phụ vào `BRANCH_MAP_IDS`** (`shared/src/map.ts`): các test "một dòng `CHAPTERS` mỗi bản đồ", "bản đồ cuối của mạch chính", chuỗi chính trong `docs/HUONG_DAN_NGUOI_CHOI.md` lọc id này ra. Độ phủ chặn đường (`ambushCoverageViolations`) tự miễn bản đồ `monsterCap {}` và tự đòi đủ cảnh + bầy khi có quái.
2. **Cổng phụ ở bản đồ cha: thêm vào CUỐI `portals`** (cổng nam vẫn `portals[0]`, vài test dựa vào đó), id `<cha>_<hướng>` (`hac_phong_dong`, `am_suong_tay`). Cha KHÔNG `handEdited` (Lạc Hà, Hắc Phong, Âm Sương, Hàn Vân) thì nguồn là `shared/maps/<cha>.json`: chèn đối tượng cổng vào tệp đó (id đối tượng kế tiếp, toạ độ tệp = px game / 2, `spawnX` / `spawnY` cùng đơn vị), rồi `npm run map:build -w server -- <cha>` (MỘT id mỗi lần; đừng chạy `map:bake` rồi build vì build ghi đè). Ô, seed, `monsterCap` của cha KHÔNG đổi; chỉ thêm khu an toàn bán kính `safeR` quanh cổng nên chỗ sinh quái ngẫu nhiên đổi nhẹ (`npm run can-bang -w server` sinh lại `docs/CAN_BANG.md`).
3. **Chỗ đặt cổng phụ:** luật `map.test.ts` đòi MỌI cổng cách rìa <= 6 ô (192 px) và rìa các bản đồ cha là cây / nước (chỉ hai đầu đường đất bắc / nam có đường tới rìa), nên cổng nội địa bị loại. Cách tìm: BFS từ trạm, chọn ô có đĩa bán kính 3 ô đi được hết, liên thông trạm, cách rìa <= 5,5 ô, cách trạm >= 25 ô và cách cổng khác >= 20 ô; tâm cổng `x = (ô + 0,5) * 32`; chỗ xuất hiện cách tâm 80 px về phía trong (ngoài `r` = 64, trong `safeR`, đi lại được: `GameMap` ném lỗi nếu sai).
4. **Quét seed riêng** (`map:scan scan <kiểu> --from <N>`): seed chưa dùng ở `PROCEDURAL_MAPS`; `map:scan make <id> ... --south "<id cổng>|<tên>|<cha>|<cổng phụ của cha>"` (bỏ `--north`). Tên bản đồ, trạm và hai cổng lấy từ sổ lore (G); chưa có thì dùng tên tạm và ghi rõ trong PR (đổi tên = sửa chữ ở `map.ts`, hai tệp `.json`, hướng dẫn người chơi, không đổi id).
5. **Hình không vẽ mới:** `MAP_STYLES.<id>` và MỘT loại thời tiết MỚI (`map-decor.test` đòi mỗi bản đồ một `weather.kind` riêng: thêm `WeatherKind`, `WEATHER_RECIPE`, công thức `weather-<kind>` ở `recipes-weather.ts` với `lifespan.max` <= 4000 ms); bảng màu `PALETTES["<id>"]` bằng mã nằm TRONG dict `PALETTES` của `client/scripts/art/dung-tileset-world.py` (test đọc mã bằng regex; `verify` đòi màu cỏ chính khác mọi bản đồ), `TU_LAM_SO` (dùng lại cây / đá / bụi của bản đồ cha), `MAP_PREVIEW_BOX`, rồi `python3 client/scripts/art/dung-tileset-world.py --out <thư mục>` (kiểm các tileset cũ vẫn GIỐNG HỆT bằng `cmp`), chép `tileset_world_<id>.png` vào `client/public/packs/map-<id>/`, `node client/scripts/build-packs.mjs`, dòng SHA-256 ở `CREDITS.md`.
6. **Danh sách cứng cần sửa** (mọi chỗ này đỏ ngay ở `npm test` nếu quên): `shared/src/{map,dungeon,tiled-maps,huong-dan-doc}.test.ts`, `server/src/rooms/define-rooms.test.ts`, `server/src/systems/han-van.test.ts` (tên phòng + cổng của Âm Sương), `client/scripts/{leak-test.mjs,check-map-zoom.mjs,measure-mobile-perf.mjs}`, `client/src/map-card.test.ts`, `client/scripts/art/{prompt-rules.mjs,prompt-rules.test.ts,dung-tileset-world.test.ts}` + `docs/art/PHONG_CACH_MINH_HOA.md` (số màu), `docs/HUONG_DAN_NGUOI_CHOI.md` (số bản đồ, mục cổng, phụ lục, "Đang xây dựng"), `docs/COT_TRUYEN.md` 11.3, `CHANGELOG.md`. Test riêng `shared/src/<id>.test.ts` (khuôn `ho-lam-hai.test.ts`) + ca phòng thật qua cổng phụ ở `WorldRoom.test.ts` (tên nhân vật test <= 16 ký tự).
7. **Ngân sách JS tổng (`totalJsGzipKb`, 584 KiB từ 17/12, trước đó 572 từ #2091) sát trần, có mốc xem lại `totalJsWarnKb` = 576 (trước đó 568, #2093):** mỗi bản đồ thêm ~0,3 KB mã (kiểu, công thức thời tiết) vào gói KHỞI ĐỘNG (dữ liệu `shared/` không nằm ở chunk lười). Tổng > 576 mà <= 584 vẫn xanh nhưng `check-perf-budget` in `⚠` (và `::warning::` vàng trên CI): đó là nhắc xem lại, chưa phải lỗi; khi đã sát thì cắt trường chỉ-máy-chủ khỏi gói client / terser `passes: 3` (`docs/BAO_CAO_NGAN_SACH_GOI_TAI.md` mục 6.2 và 7) TRƯỚC khi tính chuyện nâng trần. PR đỏ ngân sách thì chuyển phần UI ít dùng sang chunk nạp lười (#1702; ngoại lệ có chủ ý đã ghi ở mục 7 báo cáo), KHÔNG nâng trần cho xong.
8. **Mở nhưng trống:** `monsterCap {}` ở CẢ sổ và tệp; bản chạy thật chỉ nâng khi người dùng đồng ý. Khi D đổ quái: sửa hai chỗ `monsterCap`, bổ sung cảnh + bầy chặn đường (độ phủ tự đòi), bỏ dòng "Đang xây dựng" ở hướng dẫn người chơi khi đã có quái / NPC giao việc.

---

## 7. Khởi tạo bản đồ thường MỚI: `map:scan` (quét seed + dựng tệp soạn; #1701)

Công cụ thay cho đoạn "quét seed rồi dựng tệp tạm" mà mỗi bản đồ mới từng phải viết lại bằng tay (bản ở `/tmp` mất khi máy khởi động lại). Lõi thuần ở `server/src/systems/map-scan.ts` (có test), vỏ dòng lệnh ở `server/scripts/map-scan.ts`. Khuôn là khuôn của #1662: **128 x 112 ô, trạm an toàn phía nam (`cx` 64, `cy` 98, r = 5), cổng nam ở hàng 108, cổng bắc ở hàng 3**, cổng r = 64 px, `safeR` = 192 px.

1. **Quét seed theo "kiểu"** (bộ sinh theo seed là bộ sinh của game: cùng seed cho cùng ô):
   ```bash
   npm run map:scan -w server -- scan <kiểu> [--from N] [--count N] [--top N]
   ```
   Kiểu (`SCAN_STYLES`): `ngap` (Triều Khư: nhiều nước), `sa` (U Hồn Điện: sa mạc), `kiem` (Kiếm Trạch: đất xám, cây dày), `bang` (Thiên Môn Hạ: băng). In `top` seed có tỉ lệ nước / cát / đá / cây gần kiểu nhất, đi bộ tới được >= 95 % ô từ trạm VÀ có đường đất rộng hai ô ở cả hai hàng cổng. Quét 4000 seed mất khoảng 30 giây. Bộ sinh hiếm khi cho hơn ~16 % cây, nên đừng đặt mục tiêu cao hơn mức đạt được.
2. **Dựng tệp soạn** từ seed đã chọn:
   ```bash
   npm run map:scan -w server -- make <id> --seed N --name "Tên" --town-name "Tên trạm" --wild-name "Tên vùng hoang" \
     [--south "id|Tên cổng|toMap|toPortal"] [--north "id|Tên cổng|toMap|toPortal"] [--out <thư mục>] [--force]
   ```
   Ghi `shared/maps/<id>.logic.json` với `handEdited` = true và `monsterCap` rỗng (đúng điều mục 6.2 bước 3 đòi) và in toạ độ từng cổng (px thế giới) để dán vào mô tả PR. Chỗ xuất hiện (`spawn`) tự chọn cách tâm cổng 4-6 ô về phía trong bản đồ, lệch ngang 0 / ±16 / ±32 px cho tới khi `GameMap` dựng không ném lỗi. Bỏ `--north` (hoặc `--south`) thì bản đồ không có cổng phía đó. Không ghi đè tệp có sẵn trừ khi có `--force`.
3. Rồi theo mục 5 / 6: `npm run map:build -w server -- <id>` (sinh `<id>.json` + lớp hình), bảng màu, `node client/scripts/build-packs.mjs`, `map:check`...

Cổng đích CHƯA đăng ký làm `map:check` đỏ (mục 6.1 bước 4): với bản đồ nối tiếp, soạn tệp thật nhưng GHI cổng kia vào mô tả PR cho A đăng ký.

