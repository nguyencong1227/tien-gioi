# Thiết kế cảnh quan đa dạng: quy tắc rải tất định + ngân sách hiệu năng

> QUYET_DINH_M3 mục 84 (người dùng 17/12/2026: cây cối, phong cảnh quá đơn giản, "chỉ có 1 loại cây, 1 loại cỏ"). Issue #2146. Người viết: Dev B, 17/12/2026.
> **Trạng thái 17/12: thiết kế + mã đã nối (L1a bộ rải #2158, L3 mờ che người #2161, L2 nối cảnh sau cờ `?scenery=1` #2163 đều đã vào `main`; mặc định TẮT, người chơi chưa thấy gì).** Phần VẼ chờ Dev I khi người dùng bật lại Fable (#2141). Đầu vào: danh mục chữ theo bản đồ ở `docs/canh-quan/<id>.md` (khung `docs/canh-quan/README.md`, D viết sáu bản đồ đầu #2144, G viết bảy bản đồ sau #2145); các cột dùng ở đây: `Chặn`, `Chân` / `Cao`, `Mật độ`, `Mọc ở`, `Ưu tiên`, `Cụm`.

## 0. Tóm tắt và điều cần A xác nhận

Đọc mã trước khi thiết kế cho thấy **bốn điều khác với giả định trong issue**; thiết kế bên dưới xây trên hiện trạng THẬT, không trên giả định:

1. **Cây KHÔNG còn là ô tilemap trên đường vẽ chính.** Từ mục 73 mỗi ô `T.Tree` được vẽ bằng MỘT sprite `Image` nguyên khối (2325 sprite ở `kiem_trach`, `map-visual.ts` `visualTreeSpots`); chỉ đá (`GID_ROCK`) và cỏ cao là ô. `map-decor.ts` (5 loại x 2 biến thể) chỉ chạy ở đường vẽ CŨ (khi thiếu gói / `?debug` / người chơi tắt ô "Cảnh bản đồ kiểu mới"). Nên "bảng loại cảnh" phải nối vào đường kiểu mới (`WorldScene.buildTiledVisual`), còn `map-decor` giữ nguyên làm đường lùi (mục 2.5).
2. **Không có cơ chế mờ khi cây che người.** Issue ghi "lớp `over` (tán trên đầu, mờ quanh người chơi) đã có": không đúng. `over` nay rỗng (mục 73 bỏ ô tán 621), và đã `grep` toàn `client/src`: không có mã làm mờ vật che người chơi. Cây hiện cao 2 ô (khung 32 px phóng x2 = 64 px, `setScale(TILE / VISUAL_TILE)`) nên chỉ che người đứng ngay sau nó ~1 ô; **cổ thụ cao 5-8 ô sẽ che kín người đứng sau nó 4-7 ô**. Mờ che người là điều kiện bắt buộc của kế hoạch (mục 5, lát L3).
3. **Số đo nền của `perf:mobile` là đường vẽ CŨ.** Mọi kịch bản chạy `?debug=1`, mà `mapVisualEnabled` mặc định TẮT khi có `?debug` (`map-visual.ts:304-308`): số đo (kể cả bảng của C ở #2146) KHÔNG có 2325 sprite cây của đường mà người chơi thật dùng. Mục 7 đo lại bằng `visual=1` tường minh (A/B ba lượt).
4. **Ngân sách mã khiến catalog PHẢI nằm trong gói bản đồ**, không trong bundle client: tổng JS khởi động 564,48 / 572 KB gzip (dư ~7,5 KB, cảnh báo ở 568); 13 bản đồ x ~30 dòng catalog ước ~6-8 KB gzip sẽ ăn hết. Nên catalog đi theo gói `map:<id>` (tải lười theo bản đồ, 0 byte vào bundle).

**Kết luận chính (số đo ở mục 7):** thêm đường vẽ kiểu mới (2325 sprite cây + ba lớp ô) so với đường cũ ở `kiem_trach` **không đổi JS p95** (0,9-1,3 ms ở 4x cả hai đường, ba lượt), draw call +1 ở bậc Thấp (5 -> 6) và 0 ở Vừa / Cao, heap giữ sau GC +2,6 / +3,0 / +2,9 MB. Draw call KHÔNG tăng theo số sprite vì mọi vật cùng MỘT texture (Phaser gộp lô nhiều texture, `maxTextures` = `gl.MAX_TEXTURE_IMAGE_UNITS`); thứ tăng theo số đối tượng là heap (~1 KB mỗi sprite) và thời gian dựng. Đa dạng hoá KHÔNG cần thêm sprite: nó đổi KHUNG vẽ cho cùng số ô chặn (số sprite do bản đồ logic quyết định) và thêm thảm thực vật vào lớp ô `decor` có sẵn.

**Cần A xác nhận (mục 9 chi tiết):** (D1) catalog đi theo gói bản đồ (`scenery.json`), sinh từ `docs/canh-quan/*.md`; (D2) rải ở client lúc dựng bản đồ (hàm thuần theo `(bản đồ, hạt giống, bậc)`), không nướng vào `visual.json`; (D3) thứ tự quét CỐ ĐỊNH là một phần đặc tả (thay "độc lập thứ tự tuyệt đối"); (D4) cơ chế mờ che người là việc hạ tầng riêng, bắt buộc trước khi có vật cao >= 3 ô; (D5) thêm cặp kịch bản `visual=1` vào `perf:mobile` để cổng đo không mù đường chính; (D6) đồ hoạ KHÔNG đổi va chạm, cổ thụ nhiều ô chỉ ở chỗ mọi ô chân đã là `T.Tree` (mục 4): số chỗ khả dĩ rất ít ở 3x3 (0-5 mỗi bản đồ).

## 1. Hiện trạng đã đọc (mã trên `main` `2d9a0d41`)

### 1.1 Hai đường vẽ nền

| | Đường kiểu mới (mặc định) | Đường cũ (đường lùi) |
|---|---|---|
| Khi nào | gói `map:<id>` đã `ready` + có `tileset_world.png` + `visual.json` hợp lệ; tắt bằng `?visual=0`, ô trong Cài đặt, hoặc MẶC ĐỊNH TẮT khi có `?debug` | thiếu gói / gói hỏng / đang tải |
| Nguồn dữ liệu | `visual.json` (`ground` / `decor` / `over`) sinh lúc dựng bởi `server/src/systems/map-builder.ts` từ ma trận ô logic, KHÔNG có đa dạng (cỏ nền MỘT GID 254; đất / nước / cát / đá lát autotile 47 ô) | `map-decor.ts` `buildDecorGrid` + `decor-tileset.ts` (vẽ bằng mã): 5 loại (`tuft`, `flower`, `pebble`, `mushroom`, `bush`) x 2 biến thể = 10 khung, đổi màu / mật độ theo `MAP_STYLES` |
| Cây | MỘT sprite mỗi ô `T.Tree` (khung `tg-tree` 32x32 trong `tileset_world.png`, lật ngang theo băm), độ sâu = `y` của gốc | ô tilemap |
| Đá, cỏ cao | ô trong lớp `decor` (GID 622 / 623), một dáng | ô tilemap / không có |
| Texture | `tileset_world.png` 396x504 px (22 x 28 ô 16 px, đùn mép 1 / 2), **780 KB RGBA**, 14-19,6 KB PNG, MỖI bản đồ một tệp | `tileset.png` + `decor-tileset` (320x32) |
| Chi phí dựng | ba `TilemapLayer` + `visualTrees` (một `Image` mỗi cây) | ba lớp ô |

Va chạm không bao giờ đọc từ đồ hoạ: server và client cùng đọc ô logic `T` của `shared/src/map.ts` (`BLOCKING` = `Water`, `Tree`, `Rock`).

### 1.2 Số liệu bản đồ (từ `visual.json`, lớp `decor`; đếm bằng script tạm, không commit)

"Lẻ" = cụm cây <= 2 ô (8 hướng). "Khối 2x2 / 3x3" = số khối toàn ô cây xếp tham lam KHÔNG chồng (quét hàng trước).

| Bản đồ | Cỡ | Cây | % | Đá | Cỏ cao | Cụm cây (TB / lớn nhất) | Lẻ | Khối 2x2 | Khối 3x3 | Khối đá 2x2 |
|---|---|---:|---:|---:|---:|---|---:|---:|---:|---:|
| `am_suong` | 128x112 | 1737 | 12,1 | 773 | 712 | 7,7 / 164 | 161 | 123 | 12 | 62 |
| `hac_phong` | 128x96 | 1722 | 14,0 | 946 | 688 | 8,5 / 262 | 152 | 111 | 6 | 100 |
| `han_van` | 128x128 | 2167 | 13,2 | 1217 | 1054 | 6,4 / 148 | 260 | 140 | 6 | 148 |
| `ho_lam_hai` | 128x112 | 2171 | 15,1 | 951 | 866 | 8,9 / 239 | 188 | 153 | 10 | 98 |
| `kiem_trach` | 128x112 | **2325** | **16,2** | 857 | 983 | 9,3 / 318 | 189 | 166 | 10 | 75 |
| `lac_ha` | 96x96 | 1205 | 13,1 | 572 | 537 | 8,5 / 329 | 115 | 92 | 8 | 39 |
| `lang_hoang` | 128x112 | 1501 | 10,5 | 940 | 973 | 6,0 / 135 | 205 | 99 | 3 | 91 |
| `ma_xa_hoang` | 128x112 | 1655 | 11,5 | 1102 | 867 | 6,3 / 156 | 219 | 104 | 3 | 123 |
| `thien_mon_ha` | 128x112 | 1378 | 9,6 | 1019 | 804 | 5,8 / 106 | 181 | 76 | 3 | 111 |
| `trieu_khu` | 128x112 | 1756 | 12,2 | 1082 | 748 | 8,1 / 212 | 166 | 124 | 6 | 128 |
| `u_hon_dien` | 128x112 | 1639 | 11,4 | 1531 | 861 | 6,3 / 273 | 214 | 107 | 5 | 218 |
| `uy_van` | 128x112 | 1741 | 12,1 | 1474 | 916 | 6,7 / 171 | 205 | 91 | 4 | 223 |

Hệ quả cho thiết kế: (a) **cây mọc thành cụm mỏng** (trung bình 6-9 ô, nhiều cụm lẻ), nên đa dạng chủ yếu phải đến từ loài / biến thể của cây 1x1; vật nhiều ô chỉ là điểm nhấn; (b) khối 3x3 chỉ 3-12 chỗ khả dĩ mỗi bản đồ: **không thể có "cổ thụ 3x3" như một loại đại trà** (mục 4.4); (c) số sprite cây (1205-2325) do bản đồ logic quyết, không do bộ đồ hoạ.

### 1.3 Ngân sách hiện có (`client/perf-budget.json`, `check:budget` trên `main`)

- Draw call: 60 / 100 / 160 / 300 (Thấp / Vừa / Cao / Rất cao); hạt sống 60 / 220 / 520 / 1000; emitter 4 / 10 / 24 / 40; JS p95 9 / 11 / 13 / 14 ms.
- Bộ nhớ texture ca xấu nhất (`check:budget`): **35,07 MB** (tĩnh 16,86 + gói 18,21) trên trần 48 / 80 / 256 / 512 MB: dư **12,9 MB ở bậc Thấp**. Mỗi bản đồ tải MỘT `tileset_world.png` (0,78 MB), gói cũ giải phóng khi qua cổng.
- Gói `map:<id>`: tối đa 2048 KB; hiện 18-27 KB tải về (ảnh ~19 KB + `visual.json` 80-130 KB thô, nén còn ~6 KB).
- Mã: tổng JS khởi động **564,48 / 572 KB gzip** (cảnh báo ở 568), chunk UI lười 22 KB.

## 2. Mô hình dữ liệu

### 2.1 Bảng loại cảnh theo bản đồ (`SceneryKind`), thay `DECOR_KINDS` cứng

Một loại = một dòng của `docs/canh-quan/<id>.md` (bảng Cây / Thảm thực vật / Cảnh) + dữ liệu hình do Dev I thêm. Trường (tên TypeScript; không đụng `shared/`, không đổi giao thức):

| Trường | Kiểu | Lấy từ | Ghi chú |
|---|---|---|---|
| `id` | `string` | cột `id` (`<map>.<nhóm>.<slug>`) | khoá duy nhất trong tệp |
| `layer` | `"object" \| "floor" \| "far"` | suy ra (bảng dưới) | lớp vẽ |
| `blocks` | `boolean` | `Chặn` | `Thảm` luôn `false` |
| `footprint` | `{ w, h }` ô logic (32 px) | `Chân` (`1x1`..`3x3`) | chỉ phần gốc |
| `height` | `1..8` ô | `Cao` | gồm tán |
| `frames` | `string[]` | dữ liệu hình (Dev I) | tên khung trong `tileset_world.png`; `variants` phần tử |
| `variants` | `1..4` (+ nhãn) | `Biến thể` | màu / dáng; mục 3.6 |
| `density` | `hiem \| vua \| day` -> trọng số | `Mật độ` | mục 3.2 |
| `grows` | tập điều kiện nền | `Mọc ở` | ánh xạ sang ô `T` (README) |
| `priority` | `1 \| 2 \| 3` | `Ưu tiên` | 1 = có ở Thấp; 2 = từ Vừa; 3 = từ Cao |
| `clusters` | danh sách | bảng `Cụm` | mục 3.5 |

Lớp vẽ suy ra từ (`blocks`, `height`):

| Loại | `layer` | Cách vẽ | Độ sâu |
|---|---|---|---|
| vật chặn, `height >= 2` (cây hiện nay = 2, cổ thụ, tượng, bia) | `object` | `Image` neo ở gốc (như `visualTrees` nay) | `y` của gốc (xếp theo `y` cùng thực thể) |
| vật chặn, `height = 1` (đá thấp) | `floor` | ô trong lớp `decor` (như `GID_ROCK`) | -9 |
| không chặn, `height <= 2` (cỏ, hoa, nấm, dương xỉ, sen, bia thấp) | `floor` | ô trong lớp `decor` (dập khuôn nhiều ô nếu `Chân` > 1x1) | -9, LUÔN DƯỚI thực thể |
| không chặn, `height >= 3` | **cấm** | một vật cao mà đi xuyên qua được là lỗi nhìn (người biến mất giữa tán); cao >= 3 phải chặn | |
| `xa` (núi mây, chân trời) | `far` | **KHÔNG VẼ** (A chốt 24/12, mục 6.3); dữ liệu `far` giữ làm tư liệu | - |
| `hieu_ung` | (không phải hình) | dùng `WeatherKind` / lớp sương có sẵn | mục 6.3 |
| phần "mái" của công trình không chặn (đình, cầu có lan can) | `over` (hiếm) | ô trong lớp `over`, PHỦ cả thực thể, PHẢI mờ khi người chơi dưới nó | `worldH - 0.01` |

**Vì sao thảm thực vật là ô chứ không sprite:** lớp `decor` đã có (GID 0 = trống) và mỗi ô logic (32 px) = 2x2 ô nhìn (16 px); ghi GID vào ô còn trống tốn 0 đối tượng trò chơi và 0 draw call thêm, còn "tối đa một vật mỗi ô" đúng với luật `map-decor.ts` hiện có. Thảm KHÔNG đặt lên ô đã là đá / cỏ cao / cây (đã có GID).

### 2.2 Nơi chứa dữ liệu: gói bản đồ, không bundle (D1)

Mỗi gói `map:<id>` thêm tệp **`scenery.json`**: danh sách khung (`id -> {x, y, w, h, ax, ay}` trong `tileset_world.png` đã nối dài) + các `SceneryKind` của bản đồ đó (đã lọc đúng cột trên). Lý do: (a) bundle còn dư ~7,5 KB gzip (mục 1.3); (b) chỉ bản đồ đang chơi tải catalog của nó (gói đã có cơ chế `ready` / giải phóng / `sha256` trong `manifest.json`); (c) thiếu `scenery.json` hoặc kiểm hỏng = vẽ như hiện nay (không hỏng cảnh).

**Nguồn duy nhất là `docs/canh-quan/<id>.md`:** script `client/scripts/dung-canh-quan.mjs` (đọc cùng khung mà `shared/src/canh-quan-doc.test.ts` đã kiểm) + bảng khung hình của Dev I sinh `scenery.json`; một test đồng bộ (mẫu `client/src/assets-sync.test.ts`) đỏ khi tệp sinh lệch nguồn. Không viết catalog bằng tay hai nơi.

`scenery.json` đến từ máy chủ web nên **KHÔNG TIN**: `sanitizeScenery(raw, { w, h, imageW, imageH })` kiểm kiểu, hữu hạn, khung nằm trong ảnh, `footprint` / `height` / số biến thể trong khoảng, tên không trùng, tối đa N loại / khung (trần mục 6.2); sai một điều là bỏ cả tệp (mẫu `sanitizeVisualMap`).

### 2.3 Ảnh: nối dài `tileset_world.png`, KHÔNG thêm texture (D1)

`visualImageFits` đã cho phép ảnh cao hơn tối thiểu (chỉ buộc ĐÚNG chiều rộng). Khung cảnh quan xếp thành "tờ cảnh quan" nối dưới các ô hiện có (như khung `tg-tree` đã thêm bằng `texture.add`). Một texture duy nhất cho nền + cây + đá + cảnh quan là điều kiện để draw call không tăng (mục 6.4). Chi phí đo từ ảnh thật: khung cây 32x32 = **~0,4 KB PNG, 4 KB texture**; trần đề xuất mục 6.2 (<= gấp đôi chiều cao ảnh: 396x1008, +0,78 MB texture, +~60 KB PNG).

### 2.4 Việc của Dev I (vẽ) và của B (nối)

I vẽ khung theo `Chân` / `Cao` / `Biến thể` trong catalog, ưu tiên 1 trước; biến thể "màu" có thể là `setTint` (0 KB, chỉ làm TỐI / đổi sắc, không làm sáng) hoặc khung riêng (+KB). I chọn theo từng loại và ghi vào bảng khung. B không vẽ (mục 78).

### 2.5 Đường lùi ("thiếu gói thì vẽ cách cũ")

Ba tầng: (1) không có gói / `visual.json` hỏng -> đường cũ y như nay (`map-decor.ts`, KHÔNG sửa); (2) có `visual.json` nhưng thiếu / hỏng `scenery.json` -> đường kiểu mới y như nay (cây `tg-tree` 1x1); (3) đủ cả -> cảnh quan đa dạng. Mỗi tầng có test riêng. Cờ dev `?scenery=0|1` (mặc định tắt tới khi A cho bật) để chụp so sánh.

## 3. Quy tắc rải tất định

Hàm thuần `placeScenery(map, catalog, tier, seed) -> ScenerySet` ở `client/src/gfx/scenery/` (không import Phaser, không `Math.random`, không đọc đồng hồ). Đầu vào CHỈ ĐỌC: `map.tiles`, `map.def.{w,h,seed,id}`, `map.portals`, `map.lairPx`, `map.townPx`, `NPCS` của `mapId`, `map.spawnZones`; hạt `s = (seed ^ hashId(id)) | 0` như `map-decor.ts` (dùng lại `hash01` / `hashId`, thêm muối băm riêng mỗi quyết định).

**Quyết định D3 (thứ tự quét).** "Độc lập thứ tự" ở đây nghĩa: không trạng thái dùng chung, không phụ thuộc thứ tự GỌI, không `Math.random`; kết quả là hàm của (bản đồ, hạt, bậc). Quét là **hàng trước, cột sau, cố định** và là một phần đặc tả: một vài luật (chống lặp, giãn cách) đọc các ô ĐÃ quyết ở W / N / NW / NE và tập ô đã chiếm. Cùng đầu vào cho cùng kết quả ở mọi máy (cùng một hàm thuần, cùng thứ tự), nên không cần đồng bộ gì. Cái giá: không sinh được từng mảng độc lập; chấp nhận vì bản đồ <= 128x128 = 16.384 ô và dựng cả lưới một lần (`buildDecorGrid` hiện **4,1-6,9 ms ở 1x**, đo ở Node, 12 bản đồ). Nếu sau này cần sinh theo mảng thì thay bằng lưới đệm có pha băm (mục 3.7) mà không đổi giao diện.

### 3.1 Bốn lượt, theo thứ tự

1. **Vật chặn** (mục 4): duyệt ô `T.Tree` / `T.Rock` chưa bị chiếm; thử khuôn LỚN trước (3x3, 2x2) rồi 1x1; mọi ô chặn đều được phủ bởi đúng một khuôn.
2. **Thảm thực vật** (`floor`): ô trống (GID 0 trong `decor`), mỗi ô tối đa một thảm.
3. **Cảnh không chặn** (`floor` <= 2 ô, và công trình): trên ô trống hợp `Mọc ở`.
4. **Cụm** (mục 3.5): điểm gieo thô, dập khuôn các thành viên vào ô hợp lệ còn trống.

Mỗi lượt chỉ ghi vào `claimed[]` (`Uint8Array w*h`); lượt sau không đè lượt trước.

### 3.2 Chọn loại: nhiễu mảng + mật độ

Với mỗi ô hợp lệ và mỗi loại `k` hợp `Mọc ở`: trọng số `w_k = base(Mật độ_k) * patch_k(x, y)`, `base` = `hiem 0,06` / `vua 0,15` / `day 0,35` (tương đối GIỮA các loại cùng bảng, như README), `patch_k` = nhiễu giá trị mượt riêng của loại đó (`smoothNoise`, ô nhiễu 8-12 ô, muối băm theo loại) ánh xạ qua `smoothstep` về [0,15; 1,85] (như `meadow` hiện có: trung bình ~1 nên mật độ khai báo là mật độ trung bình). Mỗi loài thành **mảng** (rừng tùng, bãi lau, đám nấm) chứ không rắc đều. Chọn loài của ô = loài có `w_k` lớn nhất vượt ngưỡng `hash01(s, x, y, SALT_PICK) * Σw` (một lần gieo, tra ngưỡng cộng dồn theo thứ tự cố định như `decorAtTile`). `Σ` mật độ thảm mỗi ô <= 0,5 (như `MAX_DECOR_DENSITY`).

### 3.3 Chống lặp ("không hai cây giống nhau liền nhau quá k lần")

Với vật 1x1: ứng viên `c0` từ 3.2; nếu `c0` (loài + biến thể) trùng **ô W đã quyết** và **ô WW đã quyết** (hoặc N và NN) thì chọn ứng viên có `w_k` lớn thứ hai (tất định). Bảo đảm: **không quá 2 vật giống hệt nhau liền nhau theo mỗi trục** (k = 2). Bộ kiểm đếm chuỗi trên bản đồ thật và ĐỎ nếu > 2 (mục 4.5). Mảng cùng loài vẫn tạo được (khác BIẾN THỂ xen kẽ), điều cấm là "một dải copy y hệt".

### 3.4 Giãn cách vật nổi bật

Loại có `Mật độ = hiem` và `footprint >= 2x2` (cổ thụ, tượng): khoảng cách Chebyshev giữa hai khung chân >= **3 ô** (tập `big[]` các khuôn đã chọn; chỉ so với khuôn đã quyết trước, nên đối xứng). Mô phỏng tham lam tất định trên 12 bản đồ thật (xác suất chọn 3x3 = 0,5, 2x2 = 0,3, giãn cách 3): **24-44 cổ thụ 2x2 và 0-5 cổ thụ 3x3 mỗi bản đồ**, phủ 7-10 % số ô cây. Đủ làm điểm nhấn, không đủ để thay "một loại cây".

### 3.5 Cụm (bảng `Cụm` của danh mục)

Điểm gieo: lưới thô 8x8 ô, ô thô có cụm khi `hash01(s, bx, by, SALT_CLUSTER_k) < p_k` (`p_k` theo `Ở đâu`), vị trí trong ô thô lệch theo băm. Dập khuôn: thành viên `Gồm` đặt quanh điểm gieo trong bán kính `Cỡ cụm` (ô) theo thứ tự cố định, MỖI thành viên đi qua cùng bộ lọc vật thường (nền, vùng trống, không chặn đè ô chặn). Thành viên chặn chỉ đặt được nếu ô đó vốn là `T.Tree` / `T.Rock` (cụm không tạo vật cản mới). `Ở đâu`:

| Giá trị | Điều kiện ô gieo |
|---|---|
| `quanh_tran` | cách mép khu an toàn 3-10 ô (`townPx.r`), ngoài trấn |
| `doc_duong` | liền kề ô `T.Dirt` thuộc hành lang đường chính (3.8) |
| `ven_nuoc` | liền kề `T.Water` |
| `gan_cong` | cách cổng `PortalDef` 4-12 ô |
| `gan_hang` | cách hang trùm `lairPx` 5-14 ô |
| `bo_ven` | cách mép bản đồ <= 6 ô |
| `rai_rac` | không điều kiện thêm |

### 3.6 Biến thể màu theo vùng (và "mùa")

`vùng = floor(smoothNoise(SALT_REGION, s, x, y, 14) * N)` với `N` = số biến thể; thêm lệch băm ±0,04 ở biên để mép vùng không thẳng. Cùng một mảng rừng có cùng sắc (không "vá màu"), hai mảng kề nhau khác sắc. Nhãn mùa (xuân / thu / rụng) chỉ là tên biến thể, game chưa có mùa. Vật 1x1 cùng loài nhưng khác biến thể xen kẽ ở biên vùng chính là chỗ chống lặp 3.3 có việc làm.

### 3.7 Phương án thay thế khi cần sinh từng mảng

Chia bản đồ thành ô thô 8x8, mỗi ô thô có pha băm quyết định lưới khuôn 2x2 / 3x3 (khuôn lớn ưu tiên khuôn nhỏ, kiểm chồng chỉ trong 3x3 ô thô lân cận): mỗi quyết định chỉ đọc đầu vào trong bán kính hằng số, hoàn toàn độc lập thứ tự. Chưa dùng vì chưa có nhu cầu; ghi lại để khỏi nghĩ lại.

### 3.8 Vùng trống và đường chính

Các ô sau KHÔNG nhận vật không chặn cao >= 2 và KHÔNG nhận cụm; thảm thực vật thấp được phép ở rìa:

- quanh cổng (`PortalDef`): bán kính `r + CLEAR_MARGIN` như `map-decor.ts` hiện có; quanh hang (`lairPx`) và lòng trấn (`townPx.r`): như hiện có;
- **ô đứng của NPC** (`NPCS` có `mapId` khớp): bán kính 1,5 ô;
- **hành lang đường chính**: BFS trên ô đi được (không `BLOCKING`) từ tâm trấn tới từng cổng; ô trên đường đi ngắn nhất + 1 ô hai bên. Tính một lần, thuần, theo ô logic: vật không chặn KHÔNG đè lên "đường đi chính" dù ô đó là cỏ chứ không phải `T.Dirt` (một số cổng nối đường mòn trên cỏ);
- ô `T.Dirt` / `T.Stone`: chỉ nhận loại có `dat` / `trong_tran` trong `Mọc ở`.

## 4. Khớp va chạm (bất biến cứng)

### 4.1 Luật

**Đồ hoạ KHÔNG đổi va chạm.** `placeScenery` nhận bản đồ chỉ đọc (kiểm bằng `Object.freeze` ở test), không có hàm nào ghi `map.tiles`, mã mới không import `server/`. Kiểu ô `T` không thêm (việc đó thuộc A).

### 4.2 Vật chặn chỉ đặt trên ô chặn có sẵn

| Loại | Ô logic bắt buộc ở MỌI ô chân |
|---|---|
| cây / cổ thụ (`cay`, `Chặn = co`) | `T.Tree` |
| cảnh chặn (đá tảng, bia, tượng; `canh`, `Chặn = co`) | `T.Rock` |
| `T.Water` | không có vật chặn nào (nước vẽ bằng lớp nền / sóng nước) |

Vật nhiều ô (cổ thụ 2x2, đá lớn) chỉ được chọn tại chỗ MỌI ô chân đều đúng loại và chưa bị chiếm; nếu không, ô đó rơi về khuôn nhỏ hơn rồi 1x1 (luôn có khuôn 1x1 mặc định cho mỗi loại ô chặn: bộ ưu tiên 1 PHẢI tự phủ được mọi ô `T.Tree` và `T.Rock`, test canh).

### 4.3 Bao phủ đầy đủ: không "tường tàng hình", không "cây ma"

Mỗi ô `T.Tree` / `T.Rock` thuộc ĐÚNG MỘT khuôn chặn (không bỏ sót: người chơi không va vào chỗ trống; không chồng: không hai cây chung một ô). Vật không chặn không bao giờ nằm trên ô `BLOCKING`, ô cổng / hang / chỗ đứng NPC, hành lang đường chính nếu `height >= 2`. Phần của vật `floor` cao hơn `Chân` (hàng ô nhìn phía trên) cũng phải rơi vào ô còn trống của lớp `decor` và được tính là đã chiếm (V4).

### 4.4 Cổ thụ nhiều ô: chỗ khả dĩ rất ít (D6)

Bảng 1.2: khối 2x2 toàn cây 76-166 chỗ mỗi bản đồ (sau giãn cách ~24-44 cổ thụ), khối 3x3 chỉ 3-12 (sau giãn cách 0-5). Hệ quả: **cổ thụ 2x2 là điểm nhấn thực tế; cổ thụ 3x3 chỉ làm nếu A / D / G chủ động nới cụm rừng trong tệp Tiled** (đổi ô logic = việc của A, không phải đồ hoạ). Đề nghị D / G, khi viết danh mục, đừng dựa vào 3x3 đại trà.

### 4.5 Bộ kiểm thuần `sceneryViolations`

`sceneryViolations(map, set, catalog, tier): string[]` (rỗng = đạt), chạy trên **12 bản đồ thường + `bi_canh_linh_hu`** (arena `arena_<id>` dùng lại bản gốc), ở cả bốn bậc:

| Mã | Kiểm |
|---|---|
| V1 | mọi ô chân vật chặn đúng loại ô logic (bảng 4.2); khuôn trong bản đồ |
| V2 | mọi ô `T.Tree` / `T.Rock` thuộc đúng một khuôn chặn |
| V3 | vật không chặn: không trên `BLOCKING`, cổng, hang, NPC; `height >= 2` không trên hành lang đường chính; `height >= 3` không chặn bị cấm |
| V4 | không chồng khuôn (trừ thảm và nền); mỗi ô `decor` một GID |
| V5 | khung có trong `scenery.json`; bộ ưu tiên 1 phủ được mọi loại ô chặn; không loại nào chỉ có ở ưu tiên 3 mà là khuôn duy nhất |
| V6 | chuỗi giống hệt liền nhau <= 2 theo mỗi trục |
| V7 | số loại / khung / sprite sống <= trần mục 6.2; sprite đếm bằng `spriteObjects` (đúng danh sách `WorldScene` dựng, đá vẽ bằng ô nền không tính; A chốt ở #3710) |
| V8 | **vị trí khuôn chặn không đổi theo bậc**: ở bậc thấp chỉ đổi KHUNG hình (về loại ưu tiên 1 cùng khuôn), không đổi chỗ (cây không "nhảy" khi người chơi đổi chất lượng) |
| V9 | tất định: hai lần dựng cho cùng băm; `map.tiles` không đổi sau khi gọi |

Đột biến bắt buộc (commit mã thật TRƯỚC): bỏ kiểm loại ô ở khuôn nhiều ô (V1), đè một khuôn lên khuôn khác (V4), bỏ khuôn 1x1 mặc định (V2), đặt thảm lên ô cổng (V3), đổi thứ tự quét / hạt theo bậc (V8, V9), bỏ chống lặp (V6).

## 5. Quy tắc nhìn thấy: mờ khi che người (D4)

Vật chặn cao đứng trước người (độ sâu `y` lớn hơn) che người theo xếp lớp `y`. Với cây hiện nay (cao 2 ô, che ~1 ô phía sau) điều đó chấp nhận được; với `height >= 3` thì người, quái, mục tiêu đang đánh biến mất sau tán.

- **Luật (D8 của A, #2155; ĐÃ LÀM ở L3, `client/src/gfx/scenery/occlusion.ts`):** sprite cao (>= `occluderMinTiles` ô, mặc định 3) hạ `alpha` về **0,45** (tween 150 ms; **sàn tuyệt đối 0,35**) khi một thực thể CẦN THẤY nằm SAU nó (độ sâu `y` nhỏ hơn gốc) và hình phủ của thực thể giao hình chữ nhật của sprite (thu hai bên 12 % cho tán tròn). Thực thể cần thấy = **người chơi của mình + mục tiêu đang khoá (người) + MỌI quái sống nằm sau tán**; KHÔNG làm mờ vì người chơi KHÁC (đông người sẽ nháy). Chống nháy: **giữ mờ >= 400 ms** sau lần cuối bị che rồi mới sáng lại (250 ms).
- **Chi phí (đo thật):** lưới thô 4x4 ô (128 px) dựng một lần; mỗi khung chỉ truy vấn vài ô quanh từng thực thể và chỉ duyệt tập hoạt động (vật đang mờ). Đo ở Node 1x: **0,013-0,018 ms mỗi khung** cho 400-4000 vật che x 12-80 thực thể (~0,07 ms ở CPU 4x). Mặc định (cây cao 2 ô) KHÔNG có vật che nào nên không lập lưới, 0 chi phí. Đổi `alpha` không phá gộp lô.
- **Giới hạn cứng nếu chưa có mờ:** `height <= Chân sâu + 1` (cây 1x1 cao tối đa 2 ô như hiện nay, tức không che thêm so với bây giờ); mọi vật cao hơn chỉ bật SAU lát L3.
- Phần `over` (mái công trình không chặn) phủ cả thực thể nên **bắt buộc** mờ khi người chơi ở dưới (cùng cơ chế).
- Người chơi bật "giảm chuyển động" (`getQuality().reducedMotion`): đổi `alpha` TỨC THÌ, không tween (E2E đo từng khung: chỉ hai giá trị 1 và 0,45). Kiểm thử bằng cây có sẵn: `?occ=2` hạ ngưỡng xuống 2 ô, `?occ=0` tắt hẳn.

## 6. Ngân sách hiệu năng

### 6.1 Số đo nền (tóm tắt; bảng đầy đủ mục 7)

JS p95 4x ở `kiem_trach`, 50 bot: **0,9-1,3 ms ở cả đường cũ lẫn mới**, nên mọi chênh lệch nhỏ hơn dao động đo (0,1-0,2 ms); draw call 5 / 8 / 8 (cũ) và 6 / 8 / 8 (mới); heap giữ sau GC 33,0 / 33,8 / 33,9 MB (cũ) và 35,6 / 36,8 / 36,8 MB (mới). Số của C (4,4 / 5,0 / 4,4 ms, comment #2146) cao hơn vì đo lúc máy chung tải nặng; trần dưới tính từ số đo tải thấp (`uptime` < 2).

### 6.2 Trần đề xuất (D5: tính theo CHÊNH LỆCH A/B cùng lượt, để triệt tiêu nhiễu máy chung)

Trần tuyệt đối = số đo x 1,10 (issue) nhưng số đo ~1 ms quá nhỏ so với nhiễu, nên **cổng thật là chênh lệch so với cùng kịch bản đường kiểu mới hiện tại, đo cùng lượt**. Hai cột: trần tuyệt đối (đo cao nhất trong ba lượt x 1,10, làm tròn lên) và trần chênh lệch (cổng).

| Chỉ số (CPU 4x, `kiem_trach`, 50 bot) | Thấp | Vừa | Cao | Rất cao |
|---|---|---|---|---|
| JS p95 tuyệt đối (đã đo: 0,9-1,0 / 1,0-1,3 / 1,1-1,2) | <= 1,1 | <= 1,5 | <= 1,4 | chưa đo |
| **JS p95 thêm so với hiện tại (cổng)** | **<= +0,5 ms** | **<= +0,7 ms** | **<= +1,0 ms** | <= +1,0 ms |
| Draw call tuyệt đối (đã đo 6 / 8 / 8) | <= 7 | <= 9 | <= 9 | chưa đo |
| **Draw call thêm (cổng)** | **<= +1** | **<= +1** | **<= +1** | <= +1 |
| Heap giữ sau GC tuyệt đối (35,6 / 36,8 / 36,8) | <= 39,2 | <= 40,5 | <= 40,5 | chưa đo |
| **Heap giữ thêm (cổng)** | **<= +3 MB** | **<= +4 MB** | **<= +5 MB** | <= +6 MB |
| Texture thêm mỗi bản đồ (`tileset_world.png`) | <= +0,78 MB (ảnh cao tối đa 1008 px) | như Thấp | như Thấp | như Thấp |
| PNG thêm mỗi gói bản đồ | <= +60 KB (190 khung x ~0,3 KB trong ảnh chung; gói map tối đa 2048 KB) | | | |
| Khung hình thêm vào ảnh (tương đương 32x32) | <= 190 | | | |
| Loại khác nhau hiển thị cùng bản đồ (Cây + Thảm + Cảnh) | <= 16 | <= 28 | <= 40 | <= 40 |
| Sprite sống tối đa (`object`) | 2600 | 3000 | 3500 | 4000 |
| `far`: số ảnh (bỏ, xem 6.3) | 0 | 0 | 0 | 0 |
| Thời gian một lát dựng `placeScenery` | <= 2 ms / khung (4x) | | | |

Ghi chú: (a) cột "tuyệt đối" CHỈ để tham chiếu; số trần chốt sau khi C đo ca camera trong rừng dày (đã nhờ ở #2146); (b) bộ nhớ texture ca xấu nhất hiện 35,07 / 48 MB ở Thấp: thêm 0,78 MB còn dư ~12 MB; avatar theo lớp bậc Thấp thêm 3,94 MB (trang động, không nằm trong phép tính tĩnh), vẫn trong trần.

### 6.3 `xa` và `hieu_ung` vào ngân sách hạt / emitter

- `xa`: **bỏ, không vẽ** (A chốt 24/12 theo kiểm của I ở #2628). Thiết kế đầu đặt 1-3 `Image` ở độ sâu -20, nhưng game nhìn từ trên xuống nên không có chỗ cho chân trời: lớp đất (-10) phủ kín và đục ở cả 15 bản đồ có gói, camera khoá trong bản đồ (`cam.setBounds`), hình ở -20 không bao giờ hiện. Dải ở mép bắc cũng không đủ chỗ: chỉ hàng ô đầu (32 px) chặn kín, hàng thứ hai chặn 18-48 %. Muốn có chân trời thì phải nới camera ra ngoài bản đồ, việc đó cần người dùng quyết. Dòng `xa` trong `docs/canh-quan/*.md` và mảng `far` trong `scenery.json` giữ nguyên, client không đọc để vẽ.
- `hieu_ung`: dùng loại hạt `WeatherKind` có sẵn; **bản đồ nào cũng đã có MỘT bộ thời tiết** (`MAP_STYLES[id].weather`, `rate` <= `MAX_WEATHER_RATE` 40). Danh mục chỉ được thêm: Thấp 0 emitter (giữ đúng bộ có sẵn), Vừa +1 (<= 6 hạt/giây), Cao +2, Rất cao +2; mỗi emitter thêm tính vào `emitterBudget`, hạt vào `peakParticles` (`perf-gate` canh). `Hạt = moi` (cần loại hạt mới) phải đi PR riêng có test ngân sách hạt.

### 6.4 Giữ draw call không tăng (câu (e) của issue, đã đo)

- Phaser WebGL gộp nhiều texture vào MỘT lô tới `maxTextures` (= `gl.MAX_TEXTURE_IMAGE_UNITS`, `render.batchSize = 8192` ở `main.ts`); sprite xen kẽ thực thể không làm tăng draw call (đo: 2325 sprite cây + 50 thực thể = 6-8 draw call). **Điều kiện:** KHÔNG thêm texture mới; mọi cảnh quan chung `tileset_world.png` của bản đồ.
- **Rủi ro cần canh (chưa đo):** WebGL chỉ BẢO ĐẢM 8 đơn vị texture; ở bậc Rất cao ngoại hình theo lớp có 16 trang + atlas + tileset + sương / nước / hạt, có thể vượt 16 và vỡ lô trên GPU yếu. Cảnh quan không làm nặng thêm vì không thêm texture, nhưng nên có ca đo `gl.getParameter(MAX_TEXTURE_IMAGE_UNITS)` vào báo cáo `perf:mobile`.
- **Số đối tượng:** đa dạng hoá không thêm sprite cho vật chặn (số sprite do ô logic quyết); thảm thực vật là ô; chỉ vật không chặn cao 2 ô (rất ít) và công trình là sprite mới. Sprite ~1 KB heap mỗi cái (heap +2,6-3,0 MB cho 2325 cây + ba lớp ô) nên trần 2600-4000 sprite sống tương đương <= +4 MB.
- **Dựng theo lát:** `placeScenery` mỗi bản đồ ước 2-4x `buildDecorGrid` (4-7 ms ở 1x, ~25 ms ở 4x, MỘT lần): chia theo hàng (<= 2 ms / khung ở 4x) trong màn chuyển cảnh hoặc `requestIdleCallback`; trong lúc chờ vẫn hiện cảnh cũ rồi làm mờ chuyển (đã có `VISUAL_FADE_MS`).
- **Không tạo sprite theo mảng ở lát đầu** (chunk / pool): chỉ cần nếu số sprite sống vượt trần; khung nhìn điện thoại 17x36 ô chứa tối đa 148-262 cây (bảng dưới), máy tính 46x26 ô tối đa 227-412, nên cắt theo camera chỉ có lợi khi tổng sprite > ~3500.

Cây trong khung nhìn (cửa sổ dày nhất): điện thoại 17x36 ô = 148 (`thien_mon_ha`) - 262 (`trieu_khu`), trung bình 59-99; máy tính 46x26 ô = 227 (`thien_mon_ha`) - 412 (`lac_ha`).

### 6.5 Cột `Ưu tiên` ứng bậc (câu (c))

| `Ưu tiên` | Có từ bậc | Cắt thế nào |
|---|---|---|
| 1 | Thấp | luôn có; tự phủ mọi ô chặn (V5) |
| 2 | Vừa | ở Thấp thay bằng loại ưu tiên 1 CÙNG khuôn (V8) |
| 3 | Cao | như trên |

Hệ số mật độ vật KHÔNG chặn: Thấp 0,5 / Vừa 0,8 / Cao 1,0 / Rất cao 1,0 (chỉ đổi mật độ, không đổi vị trí của vật còn lại: dùng ngưỡng trên cùng giá trị băm, không gieo lại). Bộ nhớ ảnh KHÔNG đổi theo bậc (cùng một ảnh); ưu tiên chỉ cắt số vật VẼ.

## 7. Số đo nền

**Máy / cách đo:** Chrome 159 headless, GPU thật NVIDIA RTX 5060 (qua ANGLE / Vulkan), viewport 390x844 DPR 2, CPU 4x, tải máy `uptime` < 2 (sau khi máy khởi động lại), bản dựng `client/dist` từ `main` + #2153. Lệnh:

```
TG_PERF_EXTRA="map=kiem_trach&weather=1&fog=1&water=1&visual=<0|1>" \
  node client/scripts/measure-mobile-perf.mjs --only crowd-low-4x,crowd-mid-4x,crowd-high-4x
```

(`crowd=50`, sương + thời tiết + nước bật; **`visual=1` BẮT BUỘC viết rõ**: thiếu thì `?debug=1` của kịch bản tắt đường kiểu mới.) Cột "sau GC" lấy từ `HeapProfiler.collectGarbage` (số thô dao động 10-30 MB theo lúc GC nên KHÔNG dùng so sánh).

### 7.1 A/B đường cũ (`visual=0`) và kiểu mới (`visual=1`) ở `kiem_trach` (2325 cây), ba lượt

| Bậc | Đường | JS p95 (ms), ba lượt | Draw call TB / p95 | Heap giữ sau GC (MB) |
|---|---|---|---|---|
| Thấp | cũ | 1,0 / 0,9 / 1,0 | 5 / 5 | 33,0 |
| Thấp | **mới** | 0,9 / 1,0 / 0,9 | **6 / 6** | **35,6 (+2,6)** |
| Vừa | cũ | 1,2 / 1,1 / 1,2 | 8 / 8 | 33,8 |
| Vừa | **mới** | 1,3 / 1,1 / 1,0 | 8 / 8 | **36,8 (+3,0)** |
| Cao | cũ | 1,2 / 1,2 / 1,1 | 8 / 8 | 33,9 |
| Cao | **mới** | 1,2 / 1,1 / 1,1 | 8 / 8 | **36,8 (+2,9)** |

Đọc: không đo được khác biệt JS p95 giữa 2325 sprite + ba lớp ô và đường cũ ở cảnh trấn (khung nhìn ít cây); draw call +1 ở Thấp; heap giữ +2,6-3,0 MB (rất ổn định giữa các lượt). Chi phí chính của đường mới là BỘ NHỚ, không phải CPU / draw call.

### 7.2 Số của C (`main` `7d26b3d5`, comment #2146)

Đường CŨ (`?debug=1`), `kiem_trach`, 50 bot: JS p95 4,4 / 5,0 / 4,4 ms, draw call 6 / 8 / 8 (Thấp / Vừa / Cao); `crowd=20`: `han_van` 3,5 / 4,3 / 3,9 ms, `kiem_trach` Cao 5,6, `ho_lam_hai` Cao 5,3. Cao hơn số B ở 7.1 vì đo lúc máy chung tải nặng; draw call trùng khớp. Đếm ô cây của C trùng bảng 1.2 (2325 / 2171 / 2167).

### 7.2b Cặp nền / ứng viên bằng harness (A, #2156, 18/12/2026)

Lệnh: `taskset -c 4,6 node client/scripts/measure-mobile-perf.mjs --scenery-pairs --repeat 3 --write --strict-js` (CPU 4x, 50 bot, sương / thời tiết / nước; nền = `visual=1`, ứng viên = `visual=1&scenery=1`; hình TẠM của L2, cây thay 1:1), Chrome 159 + GPU thật. Mọi lượt `ready` (ứng viên `scenery.state = done`, cây cũ huỷ hết). Trung vị ba lượt, xen kẽ nền / ứng viên.

**(a) Máy rảnh (tải 1 phút 1,2-3,4), `--strict-js`, 384 lượt: cả 64 khoá cặp (15 bản đồ + camera rừng dày, BỐN bậc kể cả Rất cao) ĐẠT trần chênh lệch của bảng 6.2.** 90 lượt đầu (`kiem_trach`, `lac_ha`, `hac_phong`, `am_suong`, camera rừng dày) đo một đợt (phần `kiem_trach` về sau được THAY, xem cuối đoạn); 36 lượt của `han_van` + `lang_hoang` (A, #2162) đo đợt sau, cùng lệnh nhưng thêm `--only` (tải 1,3-2,5, ghim `taskset -c 4,6`), rồi ghép vào cùng tệp mốc (đợt đầu đo cả hai bản đồ ở tải 11-16 vì dev khác chạy vitest, vứt đi vì tải > 4); 18 lượt của `uy_van` (A, #2162) đo đợt thứ ba theo cách đó (tải 1,4-1,9). 36 lượt của `kiem_trach` (cả camera rừng dày) được đo LẠI khi bản đồ chuyển từ catalog tạm sang GÓI THẬT (#2195; tải 2,2-2,6, cùng lệnh + `--only`) và GHÉP thay 36 lượt catalog tạm cũ nhờ `--write` ghép của #2196 (lần đo đầu của đợt này chạy ở tải 12-17 vì dev khác chạy vitest, vứt đi). 18 lượt của `trieu_khu` (A, #2198) đo đợt thứ năm, MỖI BẬC một lần (`--only <2 id> --repeat 3 --write`, ~1 phút mỗi bậc, tải 1,2-1,8): hai lần đo liền 18 lượt (~4 phút) đều vấp cửa sổ tải 10-20 vì dev khác chạy vitest nên VỨT; đo từng bậc trong cửa sổ yên rồi kiểm `loadAvg1` ghi lại <= 3,5 là cách chắc nhất trên máy chung. 36 lượt của `u_hon_dien` + `thien_mon_ha` (A, #2200 / #2202) đo đợt thứ sáu cùng cách từng (bản đồ, bậc) (tải 1,3-2,1, vòng chạy nền chờ tải < 2 rồi kiểm `loadAvg1` ghi lại <= 3,5; cả sáu lần xong ngay lần đầu). 66 lượt BẬC RẤT CAO (A, #2156) đo đợt thứ bảy, từng khoá một (tải 1,2-2,6; vòng nền chờ tải < 2): **bậc này CHỈ có ở máy tính** (`isUltraCapable`: không di động, GPU rời, >= 8 lõi) nên kịch bản `desktop` đặt viewport 1472 x 832 (46 x 26 ô, DPR 1, không phải di động) và giả `navigator.hardwareConcurrency` = 8 (`taskset -c 4,6` ghim Chrome vào 2 lõi nên client đọc 2 lõi và chọn bậc Vừa), cửa sổ camera rừng dày thành 46 x 26 ô (359 ô cây ở `kiem_trach`). 24 lượt của `ma_xa_hoang` (A, #2162 / #2145, gói thật của B ở #2209) đo đợt thứ tám cùng cách từng bậc (tải 1,3-2,3; bậc Rất cao lần đầu vấp tải 6,4 vì dev khác chạy vitest nên VỨT, đo lại ở tải 1,4-2,0; mọi lượt `tierActual` == bậc yêu cầu). 24 lượt của `ho_lam_hai` (A, #2162 / #2145, gói thật của B ở #2216) đo đợt thứ chín cùng cách từng bậc (tải 1,5-2,4; cả bốn bậc xong ngay lần đầu). 72 lượt của `u_hung_linh` + `liet_ho_hoang` + `linh_vien_son` (I, 24/12, sau #2607 và #2615) đo đợt thứ mười cùng cách từng (bản đồ, bậc) (tải 1,5-3,2, ghim `taskset -c 8,10`; cả mười hai nhóm xong ngay lần đầu): thêm 0 draw call, heap -0,9 .. +1,8 MB, JS p95 -0,2 .. +0,1 ms. Ba bản đồ này đang TẮT mặc định chờ người dùng duyệt (#2612), số đo lấy bằng `?scenery=1`. **Bài học (đo nhầm 18/12 trước khi sửa):** chạy "Rất cao" ở viewport điện thoại, client âm thầm hạ về bậc tự động (hồ sơ 60 hạt, 6 draw call = Thấp) và cổng tuyệt đối `perf-gate` báo "trần hạt của hồ sơ = 60 (giới hạn 1000)" ở cả 66 lượt: số đo đó bị VỨT. Nay mọi lượt cặp còn qua `tierMismatchNote` (bậc THẬT đọc từ lớp phủ `chất lượng <bậc>` phải bằng bậc yêu cầu, lượt lệch ghi `ready: false` + `readyNote`, cổng ĐỎ), nên không còn số "Rất cao" của bậc khác. Test mốc khoá mỗi khoá cặp đủ 3 lượt nền + 3 lượt ứng viên.

| Bản đồ | Bậc | Draw call p95 nền -> ứng viên | Heap giữ sau GC (MB) nền -> ứng viên | JS p95 (ms), ba lượt nền và ba lượt ứng viên | Hiệu JS / draw / heap (trần) |
|---|---|---|---|---|---|
| `kiem_trach` (gói thật) | Thấp | 6 -> 6 | 36,4 -> 36,9 | 1,2 / 0,9 / 1,1 và 1 / 1 / 0,9 | -0,1 ms / 0 / +0,5 MB (+0,5 / +1 / +3) |
| `kiem_trach` (gói thật) | Vừa | 8 -> 8 | 35,7 -> 37,6 | 1,1 / 1,2 / 1,3 và 1,7 / 1,1 / 0,9 | -0,1 ms / 0 / +1,9 MB (+0,7 / +1 / +4) |
| `kiem_trach` (gói thật) | Cao | 8 -> 8 | 35,5 -> 37,2 | 1,9 / 1 / 1,1 và 1,3 / 1,2 / 1,1 | +0,1 ms / 0 / +1,7 MB (+1,0 / +1 / +5) |
| `lac_ha` (gói thật) | Thấp | 6 -> 6 | 32,7 -> 32,3 | 2,2 / 1,3 / 1,3 và 1,3 / 1,2 / 1,3 | 0 ms / 0 / -0,4 MB (+0,5 / +1 / +3) |
| `lac_ha` (gói thật) | Vừa | 9 -> 9 | 34,1 -> 33,0 | 1,5 / 1,7 / 1,5 và 1,6 / 1,6 / 1,5 | +0,1 ms / 0 / -1,1 MB (+0,7 / +1 / +4) |
| `lac_ha` (gói thật) | Cao | 9 -> 9 | 33,9 -> 32,6 | 1,5 / 1,5 / 1,6 và 1,6 / 1,8 / 1,6 | +0,1 ms / 0 / -1,3 MB (+1,0 / +1 / +5) |
| `hac_phong` (gói thật) | Thấp | 5 -> 5 | 34,0 -> 34,6 | 1,5 / 1 / 0,9 và 1,4 / 0,9 / 1,1 | +0,1 ms / 0 / +0,6 MB (+0,5 / +1 / +3) |
| `hac_phong` (gói thật) | Vừa | 7 -> 7 | 35,4 -> 35,6 | 2,1 / 1,3 / 1,2 và 2,4 / 1,3 / 1,3 | 0 ms / 0 / +0,2 MB (+0,7 / +1 / +4) |
| `hac_phong` (gói thật) | Cao | 7 -> 7 | 35,8 -> 35,7 | 1,3 / 2,2 / 1,4 và 1,3 / 1,5 / 1,1 | -0,1 ms / 0 / -0,1 MB (+1,0 / +1 / +5) |
| `am_suong` (gói thật) | Thấp | 5 -> 5 | 35,5 -> 36,1 | 0,9 / 0,9 / 0,9 và 1 / 0,9 / 0,9 | 0 ms / 0 / +0,6 MB (+0,5 / +1 / +3) |
| `am_suong` (gói thật) | Vừa | 8 -> 8 | 36,8 -> 37,2 | 1,2 / 1,4 / 1,2 và 1,1 / 1,2 / 1,1 | -0,1 ms / 0 / +0,4 MB (+0,7 / +1 / +4) |
| `am_suong` (gói thật) | Cao | 8 -> 8 | 36,8 -> 36,9 | 1,3 / 0,9 / 1 và 1,1 / 1,1 / 1,3 | +0,1 ms / 0 / +0,1 MB (+1,0 / +1 / +5) |
| `han_van` (gói thật) | Thấp | 5 -> 5 | 37,0 -> 37,2 | 1,1 / 1 / 0,8 và 1,1 / 0,9 / 0,9 | -0,1 ms / 0 / +0,2 MB (+0,5 / +1 / +3) |
| `han_van` (gói thật) | Vừa | 8 -> 8 | 36,4 -> 37,7 | 1,2 / 1,4 / 1,1 và 1,1 / 1,2 / 1,2 | 0 ms / 0 / +1,3 MB (+0,7 / +1 / +4) |
| `han_van` (gói thật) | Cao | 8 -> 8 | 38,0 -> 38,3 | 1,2 / 1,2 / 1,1 và 1,4 / 1,4 / 1,4 | +0,2 ms / 0 / +0,3 MB (+1,0 / +1 / +5) |
| `lang_hoang` (gói thật) | Thấp | 6 -> 6 | 35,1 -> 36,0 | 0,9 / 1,1 / 1,4 và 0,9 / 0,9 / 1,3 | -0,2 ms / 0 / +0,9 MB (+0,5 / +1 / +3) |
| `lang_hoang` (gói thật) | Vừa | 8 -> 8 | 36,7 -> 36,6 | 1,1 / 1,3 / 1,9 và 1,1 / 1,2 / 1,2 | -0,1 ms / 0 / -0,1 MB (+0,7 / +1 / +4) |
| `lang_hoang` (gói thật) | Cao | 8 -> 8 | 36,6 -> 36,4 | 1,1 / 1,2 / 1 và 1,7 / 1,3 / 1,7 | +0,6 ms / 0 / -0,2 MB (+1,0 / +1 / +5) |
| `uy_van` (gói thật) | Thấp | 6 -> 6 | 35,5 -> 35,7 | 1 / 0,9 / 0,9 và 0,8 / 0,8 / 1 | -0,1 ms / 0 / +0,2 MB (+0,5 / +1 / +3) |
| `uy_van` (gói thật) | Vừa | 8 -> 8 | 36,6 -> 36,6 | 1,2 / 1 / 1,3 và 1 / 1,2 / 1,2 | 0 ms / 0 / 0 MB (+0,7 / +1 / +4) |
| `uy_van` (gói thật) | Cao | 8 -> 8 | 36,5 -> 36,8 | 1 / 1,9 / 1,1 và 1,2 / 1,3 / 1,2 | +0,1 ms / 0 / +0,3 MB (+1,0 / +1 / +5) |
| `trieu_khu` (gói thật) | Thấp | 6 -> 6 | 35,9 -> 36,7 | 1 / 0,9 / 0,9 và 0,9 / 1 / 0,9 | 0 ms / 0 / +0,8 MB (+0,5 / +1 / +3) |
| `trieu_khu` (gói thật) | Vừa | 8 -> 8 | 36,6 -> 37,0 | 1,2 / 1,1 / 1,3 và 1,1 / 1,1 / 1,4 | -0,1 ms / 0 / +0,4 MB (+0,7 / +1 / +4) |
| `trieu_khu` (gói thật) | Cao | 8 -> 8 | 36,9 -> 36,6 | 1,1 / 1,4 / 1,2 và 1,2 / 1,1 / 1,4 | 0 ms / 0 / -0,3 MB (+1,0 / +1 / +5) |
| `u_hon_dien` (gói thật) | Thấp | 6 -> 6 | 35,2 -> 35,3 | 1,2 / 0,8 / 0,9 và 0,9 / 0,9 / 1 | 0 ms / 0 / +0,1 MB (+0,5 / +1 / +3) |
| `u_hon_dien` (gói thật) | Vừa | 8 -> 8 | 36,9 -> 36,6 | 1,2 / 1 / 0,9 và 1,3 / 1,1 / 1,2 | +0,2 ms / 0 / -0,3 MB (+0,7 / +1 / +4) |
| `u_hon_dien` (gói thật) | Cao | 8 -> 8 | 37,4 -> 36,8 | 1,2 / 1,1 / 1,2 và 1,2 / 1,1 / 1,3 | 0 ms / 0 / -0,6 MB (+1,0 / +1 / +5) |
| `thien_mon_ha` (gói thật) | Thấp | 5 -> 5 | 34,4 -> 35,8 | 1,3 / 1 / 1,6 và 0,8 / 1 / 1,1 | -0,3 ms / 0 / +1,4 MB (+0,5 / +1 / +3) |
| `thien_mon_ha` (gói thật) | Vừa | 8 -> 8 | 36,9 -> 36,5 | 1,9 / 1,2 / 1,1 và 1,5 / 1,2 / 1,3 | +0,1 ms / 0 / -0,4 MB (+0,7 / +1 / +4) |
| `thien_mon_ha` (gói thật) | Cao | 8 -> 8 | 37,1 -> 35,9 | 1,1 / 1,2 / 1,3 và 1,1 / 1,4 / 1,2 | 0 ms / 0 / -1,2 MB (+1,0 / +1 / +5) |
| `ma_xa_hoang` (gói thật) | Thấp | 4 -> 4 | 34,9 -> 36,4 | 1,5 / 1 / 1,2 và 1 / 0,9 / 0,9 | -0,3 ms / 0 / +1,5 MB (+0,5 / +1 / +3) |
| `ma_xa_hoang` (gói thật) | Vừa | 7 -> 7 | 35,5 -> 36,4 | 1,2 / 1,1 / 1,1 và 1,1 / 1,1 / 1,8 | 0 ms / 0 / +0,9 MB (+0,7 / +1 / +4) |
| `ma_xa_hoang` (gói thật) | Cao | 7 -> 7 | 36,3 -> 36,2 | 1 / 1,2 / 1,1 và 1 / 1,2 / 1,3 | +0,1 ms / 0 / -0,1 MB (+1,0 / +1 / +5) |
| `ho_lam_hai` (gói thật) | Thấp | 4 -> 4 | 35,4 -> 36,4 | 1,6 / 0,9 / 1,1 và 1,2 / 1,1 / 1 | 0 ms / 0 / +1,0 MB (+0,5 / +1 / +3) |
| `ho_lam_hai` (gói thật) | Vừa | 7 -> 7 | 37,0 -> 37,1 | 1,2 / 1,3 / 1,4 và 1,3 / 1,5 / 1,3 | 0 ms / 0 / +0,1 MB (+0,7 / +1 / +4) |
| `ho_lam_hai` (gói thật) | Cao | 7 -> 7 | 36,8 -> 36,9 | 1,4 / 1,3 / 1,2 và 1,1 / 1,3 / 1,3 | 0 ms / 0 / +0,1 MB (+1,0 / +1 / +5) |
| `kiem_trach`, camera rừng dày (305 ô cây) | Thấp | 2 -> 2 | 35,6 -> 35,8 | 0,7 / 0,7 / 0,7 và 0,7 / 0,8 / 0,6 | 0 ms / 0 / +0,2 MB (+0,5 / +1 / +3) |
| `kiem_trach`, camera rừng dày (305 ô cây) | Vừa | 3 -> 3 | 35,3 -> 36,2 | 0,7 / 0,7 / 0,7 và 0,8 / 0,8 / 0,8 | +0,1 ms / 0 / +0,9 MB (+0,7 / +1 / +4) |
| `kiem_trach`, camera rừng dày (305 ô cây) | Cao | 3 -> 3 | 35,3 -> 36,3 | 0,8 / 0,8 / 0,7 và 0,8 / 0,9 / 0,7 | 0 ms / 0 / +1,0 MB (+1,0 / +1 / +5) |
| `kiem_trach` (gói thật) | Rất cao (máy tính 1472x832) | 9 -> 8 | 35,5 -> 37,4 | 1,4 / 1,2 / 1,2 và 1,2 / 1 / 1,1 | -0,1 ms / -1 / +1,9 MB (+1,0 / +1 / +6) |
| `kiem_trach`, camera rừng dày (359 ô cây ở cửa sổ 46 x 26) | Rất cao | 3 -> 3 | 35,4 -> 35,4 | 0,8 / 0,9 / 0,8 và 0,9 / 0,9 / 0,9 | +0,1 ms / 0 / 0 MB (+1,0 / +1 / +6) |
| `lac_ha` (gói thật) | Rất cao | 9 -> 9 | 33,6 -> 33,6 | 1,4 / 1,6 / 1,3 và 1,4 / 1,6 / 1,5 | +0,1 ms / 0 / 0 MB (+1,0 / +1 / +6) |
| `hac_phong` (gói thật) | Rất cao | 7 -> 7 | 35,9 -> 35,4 | 1,4 / 1,3 / 2,1 và 1,2 / 1,3 / 2,2 | -0,1 ms / 0 / -0,5 MB (+1,0 / +1 / +6) |
| `am_suong` (gói thật) | Rất cao | 8 -> 8 | 36,8 -> 36,8 | 1,3 / 1,1 / 1,5 và 1,5 / 1,7 / 1,2 | +0,2 ms / 0 / 0 MB (+1,0 / +1 / +6) |
| `han_van` (gói thật) | Rất cao | 8 -> 8 | 36,9 -> 38,4 | 1,2 / 1,2 / 1,1 và 1,5 / 1,2 / 1,1 | 0 ms / 0 / +1,5 MB (+1,0 / +1 / +6) |
| `lang_hoang` (gói thật) | Rất cao | 8 -> 8 | 36,4 -> 36,5 | 1,1 / 1,1 / 1,1 và 1,1 / 1,2 / 1,3 | +0,1 ms / 0 / +0,1 MB (+1,0 / +1 / +6) |
| `uy_van` (gói thật) | Rất cao | 8 -> 8 | 35,5 -> 37,0 | 1,2 / 1,6 / 1,2 và 1,6 / 1,1 / 1,3 | +0,1 ms / 0 / +1,5 MB (+1,0 / +1 / +6) |
| `trieu_khu` (gói thật) | Rất cao | 8 -> 8 | 37,1 -> 37,2 | 1,2 / 1,3 / 1,2 và 1,1 / 1,1 / 1,1 | -0,1 ms / 0 / +0,1 MB (+1,0 / +1 / +6) |
| `u_hon_dien` (gói thật) | Rất cao | 8 -> 8 | 36,8 -> 36,7 | 1,2 / 1,3 / 1,1 và 1,2 / 1,3 / 1,3 | +0,1 ms / 0 / -0,1 MB (+1,0 / +1 / +6) |
| `thien_mon_ha` (gói thật) | Rất cao | 8 -> 8 | 36,8 -> 36,5 | 1,3 / 1,2 / 1,1 và 1,3 / 1,2 / 1,2 | 0 ms / 0 / -0,3 MB (+1,0 / +1 / +6) |
| `ma_xa_hoang` (gói thật) | Rất cao | 7 -> 7 | 35,5 -> 36,6 | 1,1 / 1,3 / 1,2 và 1,3 / 1,2 / 1,1 | 0 ms / 0 / +1,1 MB (+1,0 / +1 / +6) |
| `ho_lam_hai` (gói thật) | Rất cao | 7 -> 7 | 35,8 -> 37,2 | 1,4 / 1,4 / 1,4 và 1,4 / 1,4 / 1,2 | 0 ms / 0 / +1,4 MB (+1,0 / +1 / +6) |
| `u_hung_linh` (gói thật) | Thấp | 5 -> 5 | 37,4 -> 38,3 | 1,5 / 1,2 / 1,2 và 1,1 / 1,1 / 1,1 | -0,1 ms / 0 / +0,9 MB (+0,5 / +1 / +3) |
| `u_hung_linh` (gói thật) | Vừa | 7 -> 7 | 37,8 -> 38,9 | 1,7 / 1,9 / 1,8 và 1,7 / 1,6 / 2,2 | -0,1 ms / 0 / +1,1 MB (+0,7 / +1 / +4) |
| `u_hung_linh` (gói thật) | Cao | 7 -> 7 | 38,2 -> 38,7 | 2,7 / 2 / 2,5 và 2,8 / 1,8 / 2,4 | -0,1 ms / 0 / +0,5 MB (+1,0 / +1 / +5) |
| `u_hung_linh` (gói thật) | Rất cao | 7 -> 7 | 38,1 -> 39,0 | 1,9 / 3,3 / 1,9 và 2,8 / 1,7 / 1,9 | 0 ms / 0 / +0,9 MB (+1,0 / +1 / +6) |
| `liet_ho_hoang` (gói thật) | Thấp | 5 -> 5 | 37,8 -> 38,2 | 1,3 / 1,2 / 1 và 1,3 / 1,2 / 1,3 | +0,1 ms / 0 / +0,4 MB (+0,5 / +1 / +3) |
| `liet_ho_hoang` (gói thật) | Vừa | 7 -> 7 | 36,8 -> 37,2 | 1,8 / 1,6 / 1,5 và 1,7 / 1,5 / 1,5 | -0,1 ms / 0 / +0,4 MB (+0,7 / +1 / +4) |
| `liet_ho_hoang` (gói thật) | Cao | 7 -> 7 | 36,9 -> 38,7 | 1,9 / 1,8 / 1,5 và 1,4 / 1,8 / 1,6 | -0,2 ms / 0 / +1,8 MB (+1,0 / +1 / +5) |
| `liet_ho_hoang` (gói thật) | Rất cao | 7 -> 7 | 37,0 -> 37,7 | 1,8 / 1,8 / 1,9 và 1,9 / 1,6 / 1,9 | +0,1 ms / 0 / +0,7 MB (+1,0 / +1 / +6) |
| `linh_vien_son` (gói thật) | Thấp | 5 -> 5 | 37,8 -> 38,3 | 1,3 / 1 / 1,1 và 1 / 1,2 / 1,3 | +0,1 ms / 0 / +0,5 MB (+0,5 / +1 / +3) |
| `linh_vien_son` (gói thật) | Vừa | 7 -> 7 | 38,9 -> 39,8 | 1,3 / 1,6 / 1,4 và 1,5 / 1,3 / 1,3 | -0,1 ms / 0 / +0,9 MB (+0,7 / +1 / +4) |
| `linh_vien_son` (gói thật) | Cao | 7 -> 7 | 38,7 -> 37,8 | 1,6 / 1,7 / 1,8 và 1,3 / 1,5 / 1,5 | -0,2 ms / 0 / -0,9 MB (+1,0 / +1 / +5) |
| `linh_vien_son` (gói thật) | Rất cao | 7 -> 7 | 37,4 -> 37,9 | 1,7 / 1,5 / 1,6 và 1,8 / 1,5 / 1,5 | -0,1 ms / 0 / +0,5 MB (+1,0 / +1 / +6) |

Đọc: hình tạm thay cây 1:1 nên **không thêm draw call, không thêm sprite** (draw call giống hệt ở 63 / 64 khoá cặp; ngoại lệ `kiem_trach` Rất cao 9 -> 8: ứng viên ÍT hơn nền một draw call); chi phí đo được là heap giữ -1,3 .. +1,9 MB (`kiem_trach`, gói thật 2178 vật, bản đồ nhiều vật nhất: +0,5 .. +1,9 MB (nhích nhiều nhất ở bậc Vừa / Cao); mười một bản đồ gói thật khác trong +-1,5 MB (`han_van` +0,2 .. +1,3, `lang_hoang` -0,2 .. +0,9, `uy_van` 0 .. +0,3, `trieu_khu` -0,3 .. +0,8, `u_hon_dien` -0,6 .. +0,1, `thien_mon_ha` -1,2 .. +1,4, `ma_xa_hoang` -0,1 .. +1,5, `ho_lam_hai` +0,1 .. +1,4); ca camera rừng dày +0,2 .. +1,0 MB; mọi số xa trần +3 / +4 / +5) và hiệu JS p95 -0,2 .. +0,2 ms (dải nhiễu) ở 36 / 39 khoá cặp; ngoại lệ là `thien_mon_ha` bậc Thấp -0,3 ms (ứng viên "nhanh hơn" nền: ba lượt nền 1,3 / 1 / 1,6 nhiễu một lượt, không phải chi phí âm), `ma_xa_hoang` bậc Thấp -0,3 ms (cùng kiểu: nền 1,5 / 1 / 1,2 có một lượt 1,5 kéo trung vị lên, ứng viên 1 / 0,9 / 0,9) và `lang_hoang` bậc Cao +0,6 ms (ứng viên 1,7 / 1,3 / 1,7 so nền 1,1 / 1,2 / 1,0; vẫn dưới trần +1,0): đo lại RIÊNG cặp này 5 lượt (tải 4,5, không ghi mốc) ra -0,1 ms nên là nhiễu, nhưng đây là cặp đầu tiên nhích quá dải +-0,2, đáng nhìn lại ở lần đo sau. **Bậc Rất cao (máy tính, 13 khoá cặp):** draw call 7-9 (camera rừng dày 3), hiệu JS p95 -0,1 .. +0,2 ms, heap -0,5 .. +1,9 MB (`kiem_trach` +1,9, `han_van` / `uy_van` +1,5, `ma_xa_hoang` +1,1, `ho_lam_hai` +1,4, còn lại trong +-0,5; trần +1,0 / +1 / +6): không bản đồ nào gần trần. Đây là mốc "hình tạm"; chi phí thật chỉ xuất hiện khi L4 thêm lớp ô thảm / cảnh nên cần đo lại bằng đúng lệnh trên sau mỗi lát hình (thêm bản đồ có gói thật mới vào `SCENERY_PAIR_MAPS`: test mốc buộc đo lại).

**(b) Máy bận (tải 10-17, nhiều dev chạy test song song): JS p95 KHÔNG dùng được.** Cùng một cấu hình dao động 1,0-5,8 ms giữa các lượt; hiệu trung vị -1,0 .. +1,6 ms theo CẢ HAI chiều (ứng viên "nhanh hơn" nền ở bốn cặp), lớn hơn trần +0,5 / +0,7 / +1,0; trong khi draw call vẫn +0 và heap -0,6 .. +0,5 MB (tất định). Vì vậy cổng chênh lệch (`scenery-perf.mjs`) chặn CỨNG draw call và heap ở mọi tải; JS vượt trần lúc tải máy > 4 là CẢNH BÁO "nhiễu" (bảng ghi "JS nhiễu (tải cao)"); `--strict-js` (hoặc `PERF_STRICT_JS=1`) chặn cứng cả JS: dùng trên máy rảnh như (a) và trên runner CI sau khi có >= 5 lượt `no_retry` cho thấy hiệu JS ổn định quanh 0. Ghim làn lõi `taskset -c 4,6` giúp ở tải ~4 nhưng không cứu được tải 10+.

Chưa đo: GPU yếu (`FORCE_SWIFTSHADER=1`) và các bậc Thấp / Vừa / Cao ở viewport máy tính (chỉ bậc Rất cao chạy ở 1472 x 832; ba bậc kia vẫn điện thoại 390 x 844).

### 7.3 Chưa đo (đã nhờ C)

**Cách chạy bộ cặp (A, #2156 lát 2; số đo đầu tiên ở 7.2b):** `npm run build -w client`, rồi khi máy rảnh (`uptime` < 2; máy chung thì ghim làn lõi `taskset -c 4,6`) chạy `node client/scripts/measure-mobile-perf.mjs --scenery-pairs --repeat 3 --write` và `node client/scripts/perf-gate.mjs docs/perf-scenery-results.json`. Cặp = nền `visual=1` / ứng viên `+ scenery=1` đo xen kẽ, trung vị các lượt, trần chênh lệch là bảng 6.2 (`SCENERY_DELTA_CAPS` ở `client/scripts/scenery-perf.mjs`, test khoá khớp bảng). Ứng viên không thay được cây (`kept`) hoặc chưa rải xong thì lượt ĐỎ, không tính là "hiệu 0". **Đo MỘT PHẦN (thêm bản đồ mới / đo lại một bản đồ) bằng `--only <id,...> --write` (hoặc `--tier` / `--cpu` / `--quick`) GHÉP vào `docs/perf-scenery-results.json` theo `id`** (`planSceneryWrite` / `mergeSceneryResults` ở `scenery-perf.mjs`): các lượt cũ có `id` trùng bị thay TRỌN bằng lượt mới TẠI CHỖ (lượt mới thứ k vào đúng vị trí lượt cũ thứ k, nên diff của tệp mốc chỉ gồm đúng các dòng của kịch bản đo lại), phần còn lại giữ nguyên, nên không phải ghép tay nữa (trước 18/12 chiều `--write` ghi đè tệp chỉ còn phần vừa đo; A phải ghép tay ở #2193 / #2194). Đo CẢ bộ (không `--only` / `--tier` / `--cpu` / `--quick`) thì ghi đè như cũ; tệp mốc cũ hỏng thì ghi phần vừa đo KÈM cảnh báo (lấy lại bản cũ bằng `git checkout`). Test mốc vẫn buộc đủ bộ kịch bản, đủ 3 lượt nền + 3 lượt ứng viên mỗi khoá cặp và tải <= 4 ở MỌI lượt: đo lại MỘT kịch bản bằng `--repeat 1` sẽ làm test mốc ĐỎ (cần `--repeat 3`). Id kịch bản: `canh-quan-<bản đồ>-<base|cand>-<low|mid|high>-4x` (camera rừng dày: `canh-quan-<bản đồ>-rung-<vai>-<bậc>-4x`).

- **Camera trong rừng dày** (ca xấu cho sprite hiển thị): ĐÃ ĐO cho viewport điện thoại (7.2b, khoá cặp `kiem_trach-rung-day`: camera đặt lên cửa sổ 40 x 22 ô nhiều cây nhất của `kiem_trach` = 305 ô cây; nền `visual=1` so ứng viên `+ scenery=1`, ba bậc, CPU 4x): draw call 2 -> 2, heap +0,1 .. +0,9 MB, JS 0 ms. Cửa sổ MÁY TÍNH 46 x 26 ô ĐÃ ĐO ở bậc Rất cao (khoá `kiem_trach-rung-day`, 359 ô cây, harness đặt viewport 1472 x 832): draw call 3 -> 3, heap 0 MB, JS +0,1 ms.
  - **ĐÃ ĐO `visual=0` vs `visual=1` tại cùng camera rừng dày (C, 18/12, #2156):** 24 lượt xen kẽ (3 lượt mỗi đường, bốn bậc, `kiem_trach`, `crowd=50`, sương + thời tiết + nước, CPU 4x, GPU thật RTX 5060, tải máy `0,52–2,69`, mọi lượt `ready`, 0 lỗi, đúng bậc, FPS giữ `60 -> 60`). Camera đặt lên đúng tâm cụm rừng dày (`(1152, 1248)` khung 40 x 22 ô cho điện thoại 390 x 844 DPR 2 -> vùng nhìn thế giới `508 x 1100 px`; `(1248, 1184)` khung 46 x 26 ô cho máy tính 1472 x 832 DPR 1 `hardwareConcurrency=8` -> vùng nhìn thế giới `1132 x 640 px`):

    | Bậc (vùng nhìn thế giới) | Đường | JS p95 (ms), 3 lượt (hiệu trung vị) | Draw call TB / p95 | Heap sau GC (MB), 3 lượt (hiệu trung vị) | Sprite hiển thị trong camera (cây) |
    |---|---|---|---|---|---|
    | Thấp (`508x1100`) | `visual=0` -> `visual=1` | `1,0 / 0,8 / 0,7` -> `0,8 / 0,7 / 0,8` (**0,0 ms**) | `2/2` -> `2/2` | `32,9 / 32,9 / 32,9` -> `35,6 / 35,7 / 36,2` (**+2,8 MB**) | `1 (0)` -> `141 (140)` |
    | Vừa (`508x1100`) | `visual=0` -> `visual=1` | `0,9 / 1,2 / 1,1` -> `0,8 / 1,1 / 0,8` (**-0,3 ms**) | `3/3` -> `3/3` | `33,3 / 33,5 / 33,5` -> `35,4 / 35,3 / 35,4` (**+1,9 MB**) | `2 (0)` -> `142 (140)` |
    | Cao (`508x1100`) | `visual=0` -> `visual=1` | `1,1 / 1,4 / 1,0` -> `1,7 / 1,0 / 1,2` (**+0,1 ms**) | `3/3` -> `3/3` | `33,5 / 33,3 / 33,4` -> `35,4 / 35,4 / 35,4` (**+2,0 MB**) | `2 (0)` -> `142 (140)` |
    | Rất cao (`1132x640`) | `visual=0` -> `visual=1` | `0,9 / 1,0 / 1,1` -> `0,9 / 0,9 / 1,0` (**-0,1 ms**) | `3/3` -> `3/3` | `33,6 / 33,4 / 33,6` -> `35,4 / 35,4 / 35,4` (**+1,8 MB**) | `2 (0)` -> `304 (302)` |

    Đọc: ngay ở tâm rừng dày nhất (`140` sprite cây hiển thị trên điện thoại, `302` trên máy tính), `visual=1` **không thêm draw call** (`2 -> 2` / `3 -> 3`, toàn bộ cây chung atlas `tileset_world` nên WebGL gộp lô), JS p95 trong dải nhiễu (`-0,3 .. +0,1 ms`), FPS giữ `60`, chi phí thực duy nhất là heap giữ sau GC **+1,8 .. +2,8 MB** (cho 2325 sprite cây toàn bản đồ — khớp sát cảnh trấn ở 7.1 là +2,6 .. +3,0 MB).
- **Trước khi L4 thêm lớp ô thảm / cảnh (nit của B ở #2185):** hai chỉ số hiện có không thấy được số sprite hiển thị cùng lúc: draw call chỉ 2-3 ở camera rừng dày (sprite cây chung một atlas nên gộp lô) và JS p95 chỉ đo chi phí cập nhật, còn chi phí vẽ nằm ở GPU. "ĐẠT" hôm nay chỉ cho hình tạm 1:1; khi L4 thêm vài trăm sprite cùng atlas thì draw call sẽ KHÔNG bắt được. **ĐÃ THÊM công cụ đo** (C, #2220, đã vào `main`): `client/scripts/camera-visible.mjs` đếm sprite `visible` trong cửa sổ camera (`cameraVisible` + `sampleStartMs` ở `measure-mobile-perf.mjs`, cột chênh lệch ở bảng `scenery-perf.mjs`, hiện ở mức theo dõi — sẵn sàng bật trần chặn cứng cùng lát hình đầu tiên của L4). Ghi nhận thêm: `kiem_trach` (2178 vật, bản đồ nhiều vật nhất) heap nhích +0,5 .. +1,9 MB trong khi chín bản đồ gói thật khác nằm trong +-1,4 MB (xa trần, chỉ ghi để lần đo sau khỏi bất ngờ); chuyển từ catalog tạm sang gói thật KHÔNG làm đổi mức nhích đáng kể (trước +0,9 .. +1,9 MB), nên nó đến từ SỐ VẬT chứ không phải từ catalog.
- **GPU yếu (`FORCE_SWIFTSHADER=1`): ĐÃ THỬ 18/12 (A, #2156; nguyên nhân gốc do C), KẾT LUẬN: số FPS cũ của `perf:mobile` sai ở máy chậm, đã sửa; cảnh quan KHÔNG tốn FPS trên GPU phần mềm.** Lệnh: `FORCE_SWIFTSHADER=1 taskset -c 4,6 node client/scripts/measure-mobile-perf.mjs --scenery-pairs --only <hai id> --repeat N` (không `--write`: số SwiftShader không được vào mốc GPU thật). Thoạt nhìn ứng viên (`+ scenery=1`) chậm hơn nền rõ ở bậc Vừa: `lac_ha` 6 / 6 lượt (nền 52-59 FPS, ứng viên 33-35; rAF p95 17-40 -> 58-62 ms), `kiem_trach` 3 / 3 lượt (nền 60, ứng viên 29-32; rAF p95 17 -> 83-95 ms); Thấp -6..-10 % (`lac_ha` 39-42 -> 37-38), Cao 60 = 60; draw call không đổi, JS p95 trong nhiễu. A thử bác giả thuyết cảnh quan trên `kiem_trach` Vừa: tắt vật che (`occ=0`), bỏ `setTint`, bỏ cỡ riêng, KHÔNG tạo sprite cây nào đều vẫn 25-38 FPS ở ứng viên; ứng viên không áp dụng gì còn 16 FPS; chính NỀN chờ thêm 0 / 4 / 8 s trước cửa sổ lấy mẫu cho 55,9 / 18,6 / 16,2 FPS. A kết luận lần đầu là "FPS tụt theo tuổi trang" (đám đông, hạt, sương) và đề nghị lấy mẫu cùng tuổi trang: SAI nguyên nhân. **Nguyên nhân gốc (C, đo `game.loop.frame` / `_coolDown` / rAF thật, cô lập 9 ca bỏ lần lượt `crowd`, `weather`, `fog`, `water`, `visual`, `cpu=1x`, đổi bậc):** `WorldScene.update(_t, delta)` nhận `delta` ĐÃ QUA `Phaser.Core.TimeStep.smoothDelta`, mà trong `panicMax` = 120 khung đầu Phaser kẹp cứng `delta = min(delta, 16,67)`; `recordPerf` (nguồn `window.__tgPerf`, `fpsAvg`, `frameP95Ms`) dùng `delta` đó nên máy chậm báo "60 FPS" GIẢ ở vài giây đầu (lớp phủ `?perf=1` ở `main.ts` dùng `rawDelta` nên hiện đúng 13-19). rAF thật ổn định ngay từ đầu: Vừa nền 17,1-17,6 FPS == ứng viên 17,1-17,4 (`p95` 66,7 ms), Cao ~10 FPS. Khung `low` ~28 ms nên 120 khung qua sau ~3,4 s, Vừa ~58 ms nên ~7,0 s, Cao ~100 ms nên ~12,2 s: nền đo sớm rơi TRONG 120 khung (60 giả), ứng viên chờ rải (+ `SCENERY_APPLY_DELAY_MS` 600 ms) rơi QUA vạch (30-35), chờ thêm vài giây thì ra tốc độ thật (16-18); Cao đo xong trong 120 khung nên ra 60 = 60 giả. **Đã sửa** (B, #2233: `perfFrameMs(now, prev, fallback)` ở `client/src/perf-frame.ts`: thời gian khung = khoảng giữa HAI LẦN `update` liên tiếp theo mốc `time` thô của Phaser, rơi về `delta` khi lần đầu / mốc không hợp lệ; KHÔNG dùng `game.loop.rawDelta` như C đề xuất vì ở chế độ giới hạn 30 FPS `update` chỉ chạy cách khung rAF còn `rawDelta` vẫn 16,7 ms; A thử cả hai cách, cùng số ở đường không giới hạn FPS). Đo lại `kiem_trach` sau sửa (A, SwiftShader, `--repeat 1`, bản của #2233): Thấp nền 28,1 / ứng viên 33,7 FPS, Vừa 15,9 / 16,6 (rAF p95 66,8 / 66,7 ms), Cao 9,3 / 8,9 (133,3 / 133,3 ms): nền = ứng viên, không còn 60 giả; bản `rawDelta` của A cho Vừa 16,4 / 16,7, Cao 9,4 / 9,7. Lưu ý ngoài phạm vi sửa: `main.ts` `qualityFrame(game.loop.rawDelta)` ở POST_STEP cùng điểm yếu ở chế độ giới hạn 30 FPS. Hệ quả: cảnh quan KHÔNG làm chậm trên GPU phần mềm (ứng viên không chậm hơn nền ở cả ba bậc: Vừa / Cao chênh <= 0,7 FPS, Thấp ứng viên còn nhanh hơn do nhiễu một lượt); các số `fpsAvg` / `frameP95Ms` đã commit ở mốc GPU thật (60 FPS thật) không đổi, còn số SwiftShader / máy yếu trước sửa không dùng được. Cổng hiện tại vẫn là JS p95 / draw call / heap; cổng FPS riêng (nếu muốn) nay làm được vì số đã thật. Còn lại chưa đo: số đơn vị texture trên máy thật (bậc Rất cao đã đo ở 7.2b trên GPU thật RTX 5060).
- Ghi chú: thời gian tới lúc vào game của kịch bản ĐẦU mỗi lượt chạy là 9-26 s sau khi máy khởi động lại (khởi tạo GPU lạnh), không liên quan cảnh quan; không dùng TTG làm số đo.

## 8. Kế hoạch lát cắt (sau khi A duyệt thiết kế)

Mỗi lát một PR, sau cờ `?scenery=1` (mặc định tắt) tới L5, kèm số đo A/B ở mục 6.2 và đột biến.

| Lát | Việc | Người | Xong khi |
|---|---|---|---|
| L0 | thêm cặp kịch bản `visual=1` vào `measure-mobile-perf.mjs` (optIn) và `perf-gate`; cột "sau GC" vào bảng; ca camera rừng dày | B / C | `npm run perf:mobile` đo được đường kiểu mới; cổng không mù |
| L1 | `client/src/gfx/scenery/`: kiểu, `sanitizeScenery`, `placeScenery`, `sceneryViolations`; `dung-canh-quan.mjs` sinh `scenery.json` từ `docs/canh-quan/*.md` (+ test đồng bộ); **hình tạm**: tô lại màu khung `tg-tree` (`setTint`) thành vài "loài" ảo để thấy được cảnh; CHƯA nối cảnh | B | test V1-V9 xanh trên 13 bản đồ x 4 bậc; đột biến đỏ; 0 byte vào bundle (`check:budget`) |
| L2 | nối `WorldScene.buildTiledVisual` sau `?scenery=1`: sprite vật chặn theo catalog, thảm vào lớp `decor`, đường lùi ba tầng | B | e2e chụp so sánh (`e2e:canh-quan`, mẫu `snap-ban-do-cay.mjs`); số đo A/B trong trần |
| L3 | **mờ che người** (mục 5) + giảm chuyển động | B | ca đơn vị (lưới thô, alpha) + e2e Chrome thật (người chơi đứng sau cổ thụ giả); trước khi có vật `height >= 3` |
| L4 | `scenery_frames` thật: mở rộng `client/scripts/art/dung-tileset-world.py` (ảnh cao tới 1008), I vẽ khung; `check:credits`, duyệt đồ hoạ theo mục 78 | I (B LGTM) | `visualImageFits` + trần ảnh mục 6.2 |
| L5 | nối từng bản đồ (D: 6, G: 7), bật mặc định theo bản đồ khi đủ khung ưu tiên 1; số đo trước / sau mỗi bản đồ | B | mỗi bản đồ một PR nhỏ |
| L6 | nightly: kịch bản camera rừng dày `visual=1` vào `e2e` / `perf-gate` (quy tắc nối e2e: nhiều lượt, dải khung) | B / C | >= 5 lượt CI liên tiếp xanh |

## 9. Câu hỏi / quyết định cần A (và người dùng)

| Mã | Quyết định | Đề xuất của B | Nếu khác |
|---|---|---|---|
| D1 | Catalog ở đâu | `scenery.json` trong gói `map:<id>`, sinh từ `docs/canh-quan/*.md` | trong bundle: ăn hết ~7,5 KB gzip dư, phải nâng `totalJsGzipKb` |
| D2 | Rải ở đâu | client, lúc dựng bản đồ, hàm thuần theo bậc | nướng vào `visual.json` (`map:build`): bỏ chi phí chạy, nhưng đổi ảnh / catalog là phải dựng lại 13 gói, và không cắt theo bậc được |
| D3 | Thứ tự quét | cố định, là một phần đặc tả (mục 3) | lưới pha băm (3.7): độc lập thứ tự tuyệt đối, phức tạp hơn |
| D4 | Mờ che người | lát hạ tầng riêng L3, bắt buộc trước vật `height >= 3` | giới hạn `height <= Chân sâu + 2` vĩnh viễn |
| D5 | Cổng đo | thêm kịch bản `visual=1`; cổng theo CHÊNH LỆCH A/B cùng lượt | giữ số tuyệt đối (dễ đỏ oan khi máy tải) |
| D6 | Cổ thụ | 2x2 là điểm nhấn; 3x3 chỉ nếu nới cụm rừng ở tệp Tiled | bỏ cổ thụ nhiều ô |
| D7 | `over` cho công trình không chặn | để sau L5, cùng cơ chế mờ | bỏ `over`, công trình không chặn chỉ thấp |
| D8 | Mục tiêu mờ | chỉ người chơi của mình + mục tiêu đang khoá | mờ cả người khác (nháy khi đông) |

**Ngoài phạm vi (đã chặn bằng thiết kế):** kiểu ô logic mới, đổi va chạm, thêm nội dung vẽ, sửa `shared/`, sửa `map-decor.ts` (giữ làm đường lùi), bật mặc định (A quyết sau L5).

**Phụ thuộc:** danh mục chữ của D (#2144) / G (#2145) chỉ cần ĐÚNG khung để viết L1; số liệu từng bản đồ điền dần. Hình thật chờ Dev I (#2141, người dùng bật lại Fable).

## 10. Hiện thực lát L1a (client/src/gfx/scenery/, CHƯA nối cảnh) và chỗ khác với thiết kế

Mã: `scenery-types.ts` (kiểu + bảng bậc), `scenery-data.ts` (`sanitizeScenery`), `scenery-grid.ts` (vùng, hành lang đường chính, `growsOk`, nhiễu), `scenery-place.ts` (`placeScenery`), `scenery-check.ts` (`sceneryViolations`, `blockerFootprints`), `scenery-fixture.ts` (catalog MẪU chỉ cho test). Kiểm: 103 ca (13 bản đồ thật x 4 bậc sạch V1-V9, bản đồ tổng hợp ép từng luật, 53 ca từ chối tệp, ca âm cho từng mã vi phạm, khoá băm `lac_ha` / `kiem_trach` / `bi_canh_linh_hu`, canh nguồn không `Math.random` / lượng giác / `hypot` / `sqrt` / đồng hồ / hằng bản đồ toàn cục) và **16 đột biến đều đỏ**. (Lúc viết mục này chưa có: sinh `scenery.json` từ `docs/canh-quan/*.md` (chờ D / G viết md thật, lát L1b); nối `WorldScene` (L2) và mờ che người (L3) nay đã xong, xem mục 5 và 11.)

Chỗ cụ thể hoá hoặc khác với văn bản ở mục 2-4:

| Chỗ | Thiết kế (mục) | Hiện thực | Lý do |
|---|---|---|---|
| Trường chân | `footprint {w, h}` | `w` (rộng) và `d` (sâu), `height` là chiều cao tổng | tránh lẫn `h` chiều sâu với chiều cao |
| `Mọc ở` | ánh xạ sang ô `T` (README) | HOẶC trong cùng nhóm, VÀ giữa các nhóm: nhóm loại ô (`co` / `co_cao` / `dat` / `cat` / `nuoc`), nhóm kề ô 8 hướng (`ven_nuoc` / `can_da` / `bo_duong`), nhóm vị trí (`trong_tran` / `ngoai_tran` / `gan_cong`); `xa_nuoc` là điều kiện hạn chế, VÀ với mọi nhóm: ô kề nước thì không nhận (#3746); nhóm không nêu thì không ràng buộc; không nêu loại ô thì nền mặc định = cỏ / cỏ cao / cát (KHÔNG đường đất / đá lát), **trừ `trong_tran` đứng một mình: nền mặc định là ĐÁ LÁT `T.Stone`** (mọi ô trong trấn là đá lát); `moi_noi` = mọi ô đi được trừ nước (có cả đường đất); ô chặn không bao giờ nhận (vật không chặn); lòng trấn chỉ loại có `trong_tran` | README chưa nói rõ HOẶC / VÀ; **cần D / G và A xác nhận cách hiểu này** |
| `Mọc ở` của vật CHẶN (3.2; chốt của A ở #2158) | lượt vật chặn chỉ theo mật độ x nhiễu mảng | lượt 1 LỌC loài (và khuôn nhiều ô) theo `Mọc ở`: với vật chặn nhóm LOẠI Ô bị bỏ qua (ô đã là `T.Tree` / `T.Rock`), nhóm kề ô và nhóm vị trí áp như thường; khuôn nhiều ô đủ khi MỘT ô chân hợp; không loài 1x1 nào hợp thì dùng cả tập (mọi ô chặn luôn có hình, V5 giữ), khuôn lớn không hợp thì không đặt; lọc không phụ thuộc bậc nên vị trí khuôn vẫn bất biến (V8) | liễu ghi `ven_nuoc` không được mọc giữa rừng |
| Vật chặn 1x1 ở bậc thấp (3.1, 6.5) | thay khung ưu tiên 1 sau khi rải | loài 1x1 chọn NGAY trong tập ưu tiên của bậc (chống lặp đúng ở mọi bậc); khuôn nhiều ô chọn bằng catalog đầy đủ rồi thay khung ưu tiên 1 cùng khuôn; **vị trí khuôn chặn bất biến theo bậc** (V8, đã kiểm 13 bản đồ) | thay khung SAU khi rải làm hỏng chống lặp |
| V5 | mọi khuôn có loại ưu tiên 1 | chỉ khuôn CHẶN (vật không chặn chỉ bị bỏ ở bậc thấp, không cần khung thay); thêm: có cây 1x1 / cảnh chặn 1x1 ưu tiên 1 cho từng loại ô chặn có trong bản đồ | |
| V6 chống lặp | <= 2 giống hệt liền nhau | tính RIÊNG từng nhóm (cây / đá), chỉ đòi khi nhóm có >= 3 chữ ký (loại x biến thể) ở bậc đó: với 2 chữ ký không thể tránh đồng thời chuỗi ngang và dọc | tìm thấy khi chạy trên `han_van` (đá chỉ 2 chữ ký) |
| Cụm (3.5) | điểm gieo + dập khuôn | điểm gieo lưới 8x8 tính TRƯỚC lượt 1: thành viên CHẶN chỉ nhân trọng số loài x3 quanh điểm gieo (cụm không tạo vật cản mới); thành viên không chặn dập khuôn ở lượt 4 | giữ bất biến "đồ hoạ không đổi va chạm" |
| Hàm toán | không lượng giác (D2 của A) | chỉ số nguyên, `+ - * /`, `Math.floor`, `Math.imul`; khoảng cách so bằng BÌNH PHƯƠNG (không `hypot`) | mọi trình duyệt cho cùng kết quả |
| Khoá băm (D3 của A) | ca khoá 2-3 bản đồ | `fingerprint` (FNV-1a trên loại / ô / biến thể / lật) khoá cho `lac_ha` (cao), `kiem_trach` (cao), `bi_canh_linh_hu` (thấp) với catalog MẪU | đổi quy tắc hoặc bản đồ là đổi băm có chủ ý |

**Chi phí đo (Node 22, 1x, catalog mẫu 17 loại, 13 bản đồ):** `placeScenery` 17-25 ms mỗi bản đồ (lần đầu ~40 ms do biên dịch JIT), tức ~70-100 ms ở CPU 4x: **phải dựng theo lát** ở L2 (mục 6.4), không dựng một khung. Số vật: `kiem_trach` 2182 sprite (< trần 2600 của bậc Thấp; ít hơn 2325 cây vì khuôn nhiều ô gộp ô), thảm 1541 (Thấp) -> 3044 (Cao).

## 11. Hiện thực lát L2 (nối `WorldScene` sau `?scenery=1`, hình TẠM; issue khung #2162)

**Cờ `?scenery=1`, mặc định TẮT** (A cho bật sau L5 và khi Dev I vẽ xong khung ưu tiên 1). Thêm: `scenery-job.ts` (`SceneryJob`: chạy generator theo ngân sách thời gian, đồng hồ do cảnh đưa vào), `scenery-temp.ts` (`sceneryEnabled`, `tempCatalog`: catalog + hình TẠM), `placeSceneryGen` (generator: `yield` sau mỗi hàng của mỗi lượt và mỗi điểm gieo cụm; `placeScenery` chạy hết generator nên băm khoá KHÔNG đổi), và ở `WorldScene`: `startScenery` / `stepScenery` / `applyScenery`.

- **Hình tạm (mục 82 / 83):** chỉ CÂY CHẶN, mọi loại dùng MỘT khung `tg-tree` có sẵn, khác nhau bằng màu nhuộm (`setTint`) và độ phóng: 5 loài 1x1 (cao 2 ô như cây hiện nay), cổ thụ 2x2 (x1,5, cao 3 ô, 96 px), cổ thụ 3x3 (x2, cao 4 ô, 128 px). Cổ thụ >= 3 ô nên **vào bộ mờ che người (L3)** ngay. Đá / thảm / cảnh chưa có hình tạm nên KHÔNG đụng (đá vẫn là ô trong lớp `decor`). Catalog đi qua `sanitizeScenery` như dữ liệu thật. Khi `scenery.json` thật có (L1b + L4) thì thay `scenery-temp.ts`. Canvas2D (#2149): `setTint` bị bỏ qua nên các loài trông như nhau: chấp nhận (A), KHÔNG có logic đoán renderer.
- **Chia lát:** `SceneryJob.step(SCENERY_BUDGET_MS = 1,5 ms)` mỗi khung (luôn >= 1 lát); cây mặc định vẫn hiện trong lúc chờ. Xong và đã qua tween làm mờ chuyển bản đồ (600 ms) thì `applyScenery` thay MỘT lần.
- **Chỉ thay khi phủ ĐÚNG:** số ô của các khuôn phải bằng số ô `T.Tree` của `map.tiles` (không thiếu: ô chặn không được trống hình; không thừa); ngược lại giữ cây mặc định (`scenery.state = "kept"`). Va chạm không đổi (chỉ đọc `map.tiles`; E2E băm toàn bộ ô trước / sau).
- **Huỷ cây cũ theo lô:** ẩn 2325 sprite cũ ngay rồi huỷ 120 cái mỗi khung (`SCENERY_RETIRE_PER_FRAME`); huỷ một lúc mất ~23 ms ở CPU 4x (`DisplayList.remove` là O(n) mỗi cái), khung dài nhất trong cửa sổ rải + thay cây từ 33 ms xuống 17 ms.
- **Số liệu cho E2E:** `window.__scene.scenery` (`state`, `steps`, `ms`, `applyMs`, `createMs`, `objects`, `big`, `covered`, `treeCells`, `fingerprint`).

**Đo thật (Chrome 159, CPU 4x, cảnh giả `?map=kiem_trach&visual=1&scenery=1&crowd=3`; E2E `npm run e2e:canh-quan -w server`):**

| Số đo | Giá trị |
|---|---|
| Số lát của việc rải | 113 (= 112 hàng + 1), trải qua >= 28 khung, ~4 lát / khung |
| Tổng CPU việc rải | **36-39 ms** (ước ở mục 10 là 70-100 ms: Node 1x 17-25 ms cao hơn thật vì lần đầu biên dịch JIT) |
| Thay cây (một khung) | **16-17 ms** (tạo sprite 13 ms, ẩn cây cũ 1 ms) |
| Khung dài nhất trong lúc rải + thay cây | **17 ms** (33 ms khi huỷ cây cũ một lúc) |
| Kết quả `kiem_trach` | 2126 sprite cho 2325 ô cây (63 cổ thụ: 61 2x2 + 2 3x3; 11 màu nhuộm); phủ ĐÚNG 2325 ô |
| Kết quả `lac_ha` | 1110 sprite cho 1205 ô cây |

**A/B hiệu năng chạy khung hình (CPU 4x, `kiem_trach`, 50 bot, sương + thời tiết + nước, `visual=1`; `scenery=0` so `scenery=1`; hai lượt; cảnh trấn: ít cây trong khung nhìn, camera trong rừng dày do C đo ở #2156):**

| Bậc | JS p95 (ms) tắt -> bật | Draw call p95 | Heap giữ sau GC (MB) tắt -> bật | Trần (mục 6.2) |
|---|---|---|---|---|
| Thấp | 1,0 / 0,9 -> 1,0 / 1,0 | 6 -> 6 | 35,6 / 35,7 -> 35,7 / 35,7 | +0,5 ms, +1 draw, +3 MB: ĐẠT |
| Vừa | 1,0 / 1,1 -> 1,2 / 1,1 | 8 -> 8 | 36,9 / 36,9 -> 36,6 / 36,7 | +0,7 ms, +1, +4 MB: ĐẠT |
| Cao | 1,1 / 1,1 -> 1,2 / 1,2 | 8 -> 8 | 36,8 / 36,8 -> 36,7 / 36,6 | +1,0 ms, +1, +5 MB: ĐẠT |

Chênh JS p95 <= 0,1 ms (trong dao động đo), draw call KHÔNG đổi (cùng MỘT texture), heap giữ thấp hơn một chút (2126 sprite thay 2325 vì cổ thụ gộp ô). Số đo ca RỪNG DÀY vẫn chờ C.

**Ảnh chụp Chrome thật** (cùng khu rừng dày nhất của `kiem_trach`, 900x600, bậc Cao, hình TẠM): `docs/screenshots/canh-quan-l2-tat.webp` (cảnh quan TẮT: mọi cây cùng một hình, cùng cỡ) và `docs/screenshots/canh-quan-l2-bat.webp` (`?scenery=1`: nhiều loài nhuộm khác nhau, cổ thụ 2x2 / 3x3 lớn hơn nhận ra ngay, chân cây khớp ô; hình cây nền của `kiem_trach` vốn là hình "kiếm" xám ở cả hai ảnh).

**Ngân sách MÃ (`check:budget`, CI đỏ nếu vượt):** tổng JS gzip `main` 566,23 KB; L2 làm tròn 572,95 (VƯỢT trần 572) khi `scenery-temp` còn đi qua `sanitizeScenery` (~2 KB gzip); nay catalog tạm dựng TRỰC TIẾP (test chứng minh nó qua `sanitizeScenery` như dữ liệu thật) nên còn **571,03 KB**: net **+4,8 KB** cho cảnh quan (`scenery-place` ~3,5, `scenery-grid` ~1,4, `scenery-job` + `scenery-temp` ~1,0 KB gzip đứng riêng), **còn 0,97 KB tới trần, trên mốc xem lại 568**. **A quyết 17/12 (#2164): nâng trần tổng 572 -> 584, mốc xem lại 568 -> 576** (hướng cắt trường chỉ-máy-chủ đã dùng hết, còn ~0,7 KB), kèm ĐIỀU KIỆN cho L1b (mục 12): KHÔNG kéo `sanitizeScenery` (~2 KB) vào gói client. **Lazy-load không giúp** (tổng JS đếm mọi chunk, chỉ chunk UI nạp lười `ui-panels` được miễn). Lý do và số liệu của đợt nâng: `docs/BAO_CAO_NGAN_SACH_GOI_TAI.md` mục 8 (lúc đề xuất ghi hai hướng: cắt trường chỉ-máy-chủ khỏi gói client, nay chỉ còn ~0,7 KB, hoặc nâng trần).

## 12. Lát L1b: `scenery.json` thật từ `docs/canh-quan/*.md` (bộ dựng ĐÃ có; md thật: `lac_ha` ĐÃ có, D / G còn lại; điều kiện của A 17/12, #2163 / #2164)

D (#2144) và G (#2145) chưa viết md sau 13 giờ nên A chia lại 18/12: B viết `lac_ha` làm bản mẫu thật (xong, mục dưới), D làm 5 bản đồ còn lại của #2144, G giữ #2145. Ràng buộc đã chốt, theo đúng thứ tự dựng:

1. **Client KHÔNG chứa `sanitizeScenery`** (~2 KiB gzip; đo ở L2: đưa catalog tạm qua `sanitizeScenery` làm tổng 571,03 -> 572,95, vượt trần cũ 572). Dữ liệu là tệp của repo, nên kiểm bằng TEST + `npm run check:content` trên MỌI `scenery.json` thật (cùng bộ kiểm 53 ca từ chối của `scenery-data.test.ts`); gói bản đồ thiếu / hỏng thì chỉ tới bước 3.
2. **Client chỉ có bộ chuyển đổi mỏng** JSON -> `SceneryCatalog` (đổi mảng thành `Map` khung, không kiểm hợp lệ sâu), BỌC `try / catch`; lỗi bất kỳ thì GIỮ CÂY MẶC ĐỊNH (đường lùi mục 2.5), không báo lỗi lên người chơi.
3. **Chốt chặn đầu ra đã có sẵn:** `applyScenery` chỉ thay cây khi số ô được phủ đúng bằng số ô `T.Tree` (`covered === treeCells`), lệch thì `state: "kept"`. Catalog hợp lệ về kiểu nhưng rải thiếu / thừa ô cũng không làm "tường tàng hình" hay "cây ma".
4. **Bộ dựng** `client/scripts/dung-canh-quan.mjs` (md -> `scenery.json` ở `client/public/packs/map-<id>/`, chạy ở bước build, không chạy ở trình duyệt) + test đồng bộ (tệp sinh = tệp trong repo, như `assets-sync`). Đọc đúng khung bảng của `docs/canh-quan/README.md` (cùng cột / giá trị mà `shared/src/canh-quan-doc.test.ts` đang đọc máy). Lưu ý: bộ đọc bảng (`parseTable`, `canhQuanViolations`) hiện nằm TRONG tệp test của `shared/` (không phải module dùng chung): bộ dựng sẽ tự đọc bảng (ngắn, chỉ cần cột / hàng) và test đồng bộ đối chiếu với đúng các md mà test của A đã đọc, KHÔNG sửa tệp của A (đổi `shared/` là PR riêng).
5. **Khung hình** (`frames`) của loại từ md chưa có tới khi Dev I vẽ (L4): giai đoạn này loại có `blocks` ánh xạ sang hình TẠM `tg-tree` nhuộm theo băm id như `scenery-temp.ts`; thảm / cảnh chưa vẽ thì bộ rải vẫn tính vị trí nhưng KHÔNG dựng sprite (đúng như L2 hiện nay chưa đụng đá / thảm).

**Hiện thực bộ dựng (18/12, mục 4 và 5 ở trên đã làm):** `client/scripts/canh-quan-md.mjs` (THUẦN: `parseCanhQuanMd` đọc năm bảng theo đúng đầu cột của README, `buildSceneryJson` ra lược đồ của `sanitizeScenery`, gom ĐỦ lỗi md một lượt: cây `Chặn=khong`, vật không chặn cao >= 3, `Chân` / `Cỡ cụm` / `Loại` sai) và `client/scripts/dung-canh-quan.mjs` (CLI: `npm run canh-quan -w client`; `--check` không ghi, `--only <id>`; ghi `client/public/packs/map-<id>/scenery.json` rồi cập nhật manifest gói; md chưa có thư mục gói như bí cảnh thì BỎ QUA có báo). Hình tạm: mọi loại dùng khung `tg_tree` (`VISUAL_TREE_FRAME`) và khoá thêm `looks` (màu nhuộm theo `Dáng`, độ phóng theo `Chân`; `sanitizeScenery` bỏ qua khoá lạ, bỏ `looks` khi có hình thật ở L4). Test `client/scripts/dung-canh-quan.test.ts` (15 ca, thêm 1 ca cho MỖI md thật): lược đồ, md sai khung bị từ chối, đầu ra qua ĐÚNG `sanitizeScenery` + bộ rải 4 bậc + `sceneryViolations` trên bản đồ thật, CLI (ghi / giữ nguyên / lệch / bỏ qua / thiếu), và với MỌI md thật: tệp đã sinh phải KHỚP từng byte bản sinh, không có `scenery.json` mồ côi, tệp qua bộ kiểm + bộ rải. Có md mà CHƯA sinh tệp thì KHÔNG đỏ (`missing`; PR của D / G chỉ có md, B sinh sau); md ĐỔI sau khi đã sinh mà chưa chạy lại thì đỏ (`drift`). **Bộ chuyển đổi mỏng ĐÃ có, chưa nối cảnh:** `client/src/gfx/scenery/scenery-pack.ts` (`sceneryFromPackJson(raw, mapId)`: đổi JSON -> catalog + `looks`, chép từng trường được biết, khoá lạ không lọt vào, bọc `try / catch`, lỗi thì `null` để giữ cây mặc định; KHÔNG kiểm hợp lệ sâu, không kéo `sanitizeScenery` vào gói) với test `client/scripts/scenery-pack.test.ts` (26 ca: đối chiếu TỪNG TRƯỜNG với `sanitizeScenery` trên đầu ra thật của bộ dựng, khoá lạ, 19 dạng tệp hỏng -> `null`, 400 lượt làm hỏng ngẫu nhiên tất định không ném lỗi; test nằm ở `scripts/` vì dùng bộ dựng `.mjs` ngoài phạm vi `tsc` của `src/`). **Đã nối cảnh (18/12, lát nối L1b):** `startScenery` hỏi `packs().fileUrl(mapPackId(id), sceneryPackPath(id))`: gói KHÔNG có `scenery.json` trong manifest thì dùng `tempCatalog` như L2 (`scenery.source = "temp"`, không tải gì); có thì tải qua `fetchVisualJson`, đổi bằng `sceneryFromPackJson` (`source = "pack"`), tệp hỏng / không phải JSON / `kinds` rỗng thì `source = "temp-fallback"` (catalog tạm, vẫn thay cây). `scenerySeq` bỏ lần tải dở khi dựng lại hoặc rời bản đồ. Bộ chuyển đổi mặc định CHỈ nạp loại có hình (`DRAWABLE_GROUPS = ["cay"]`: thảm / cảnh bị bỏ cùng thành viên cụm tương ứng; mở rộng khi Dev I vẽ đá / thảm), nên kiểm phủ ở test dùng `groups: ["cay"]` đúng như L2 và `applyScenery` cũng tự lọc `p.kind.group === "cay"` (hai lớp độc lập). Bước rải chạy bằng `SceneryJob.tryStep` (không bao giờ ném lỗi: `failed` thì bỏ việc, `state = "kept"`, `error` có lý do, GIỮ cây mặc định); dựng sprite trong `try / catch` (lỗi thì huỷ phần đã tạo). Ngân sách mã: tổng JS 571,03 -> 572,13 KiB (+1,1) / 584, khởi động 213,92 -> 214,17 / 220. E2E `e2e:canh-quan` có thêm mục 6 (gói giả có tệp dựng từ md mẫu bằng bộ dựng thật: `pack`, màu hồng đào chỉ có trong gói, phủ đúng ô cây, va chạm không đổi; tệp rỗng / không phải JSON -> `temp-fallback`; gỡ tệp -> `temp`, không xin tệp).

**Hình THẬT của L4 (18/12, #2141; lát 1 #2242, lát 2 #2245; Dev I vẽ tờ, B nối):**
- **Bàn giao của I:** mỗi bản đồ một tờ `docs/art/tu-lam/canh-quan/to-<id>.png` + bảng khung `to-<id>.json` = `{ mapId, w, h, offsetY, frames: { "<id loại>#<biến thể>": { x, y, w, h, ax, ay } }, kinds: { "<id loại>": [tên khung] } }`. Tờ nối DƯỚI `tileset_world.png` của gói (396 x (504 + cao tờ), trần 1008); `y` là TRONG TỜ, `offsetY` (= 504, cao ảnh tileset gốc) cộng vào khi ghi `scenery.json`; `ax` / `ay` neo ở GỐC THÂN (giữa đáy). Hiện có Lạc Hà (50 khung), Hắc Phong (49) và Âm Sương (49) (xếp lưới 16x16 #2248 của I chờ vào `main`); 504 hàng đầu của ảnh giữ NGUYÊN từng điểm ảnh nên cảnh mặc định không đổi.
- **Bộ dựng (lát 1):** `buildSceneryJson(id, parsed, sheet)` (`client/scripts/canh-quan-md.mjs`) + `readSheet`; CLI `dung-canh-quan.mjs` tự đọc `to-<id>.json` cạnh `docs/` (`sheetDirOf`). Loại CÓ trong bảng: `frames` mang tên khung thật (`lac_ha.cay.dao_hoa#1` -> `lac_ha_cay_dao_hoa_1`: `sanitizeScenery` chỉ nhận `[a-z0-9_]+`), `y` cộng `offsetY`, BỎ `looks` của loại đó. Loại md có mà bảng chưa có: giữ hình tạm + `looks` (I vẽ dần). md và bảng lệch nhau là LỖI báo rõ, không đoán: số khung khác số `Biến thể` (cảnh luôn 1 khung), loại bảng có mà md không có, khung tràn tờ, `ax` / `ay` ngoài khung (biên `ax = w` hợp lệ), tên trùng sau khi đổi dấu, thiếu `offsetY`, `mapId` lệch. Khung không loại nào tham chiếu không vào tệp sinh; thứ tự khoá của bảng không đổi kết quả. Sau khi bảng vào main, `scenery.json` + manifest phải SINH LẠI cùng PR (test "tệp khớp bản sinh" đỏ nếu quên).
- **Client (lát 2):** `client/src/gfx/scenery/scenery-sprite.ts`. Khung của biến thể (`kind.frames[variant]`) KHÁC khung tạm `tg_tree` và có trong catalog là khung THẬT: đăng ký vào texture khi gặp lần đầu (khoá `sc:<tên>`), vẽ nguyên màu, cỡ gốc x `TILE / VISUAL_TILE`, neo theo `ax` / `ay`; khung tạm giữ như L2 (nhuộm + phóng theo `looks`). Hình dùng chung theo (loại, biến thể) (`TreeSpriteCache`), không dựng lại mỗi cây. **Khung thật phải nằm TRỌN trong ảnh tileset** (`frameInsideImage`): `scenery.json` mới mà ảnh cũ trong bộ nhớ đệm làm `createSceneryTrees` ném lỗi, `applyScenery` GIỮ cây mặc định kèm lý do (không vẽ ô trống). Bộ mờ che người lấy hộp theo điểm neo (`occluderOfImage`: `x` là giữa hình, `h` là phần trên điểm neo). Số sprite dùng khung thật có ở `__scene.scenery.realFrames` (E2E / chẩn đoán).
- **Canh bằng E2E:** `e2e:canh-quan` ca 5 (mọi gói THẬT) đọc `scenery.json` trong `client/dist`: gói có khung thật cho loài cây nào thì cây loài đó phải vẽ bằng khung thật (số sprite `sc:` trong cảnh = `realFrames`), gói chưa có tờ thì 0; tự theo khi I thêm tờ cho bản đồ khác (đo ở bản ghép: Lạc Hà 1127 / 1127, Hắc Phong 1632 / 1632 cây, 9 / 9 loài mỗi bản đồ). Ca 7 dựng gói GIẢ có khung thật nằm trong ảnh (đúng toạ độ cắt / cỡ / neo, không nhuộm) và khung tràn ra ngoài ảnh (giữ cây mặc định, có lý do).
- **Lát 3 (A chốt 18/12: (S) `Image` TRƯỚC, ĐO, rồi mới (T)):**
  - **3a (PR #2253, B):** MỌI cảnh CHẶN có khung thật (đá nền 1x1 Cao 1 + đá tảng 2x2) thay ĐÚNG số ô `T.Rock` bằng `Image`: bộ chuyển đổi nạp cảnh chặn có khung thật (khung tạm `tg_tree` bị bỏ), `applyScenery` kiểm khuôn phủ đúng số ô như cây (lệch thì giữ ô đá, cây vẫn thay), dựng sprite xong MỚI gỡ ô đá mặc định (GID 622 ở lớp `decor`, một ô nhìn mỗi ô `T.Rock`, lưới nhìn 1:1 lưới logic) bằng `removeTileAt`; cảnh neo ĐÁY ô (khung 16 px mỗi ô chân, không lùi 3 px như cây); sprite lật bù gốc `1 - originX`. Đo thật: Lạc Hà 542 đá thay 572 ô, Hắc Phong 889 / 946, Âm Sương 737 / 773.
  - **3b (A xác nhận 18/12): thảm 16x16 vẽ bằng Ô (T) NGAY TỪ ĐẦU**, không qua `Image`: số đo 3a cho thấy sprite xen theo `y` với đám đông vỡ lô và vượt trần draw call. Khung thảm / đá thấp 16x16 đã nằm trên LƯỚI tileset (#2248: `col` / `row` trong `to-<id>.json`, `x = 1 + 18*col`, `y + offsetY = 1 + 18*row`, `gid = firstgid + row*22 + col`; `readSheet` kiểm lưới ở #2260); cảnh nhiều ô (đá tảng 2x2, cổng, bia, đèn, bến) có thêm `cells` trên lưới (PR của I chồng #2248). Cảnh không chặn cao >= 2 ô và vật lớn giữ `Image` (ít: 9-391 vật / bản đồ). Số liệu cần vẽ (bậc Cao, 12 bản đồ): thảm 1428-4124, cảnh không chặn 9-391.
    - **3b-1 (B, 18/12; `scenery-tile.ts` + `WorldScene.applyScenery`): ĐÁ 1x1 vẽ bằng Ô.** Chưa làm: thảm (3b-2) và cảnh nhiều ô qua `cells` (3b-3). `planRocks(rocks, frames, grid)` chia cảnh chặn đã rải (chỉ khi phủ đủ số ô `T.Rock`) thành Ô và `Image`: là Ô khi chân 1x1 VÀ khung 16x16 trùng khít một ô lưới (`gridGidOfFrame`: `x - lề`, `y - lề` chia hết `16 + khe`, cột < `columns`, ô trọn trong ảnh VÀ trong số hàng Phaser tính từ cỡ ảnh, neo mặc định giữa đáy); mọi trường hợp khác (đá tảng, khung ngoài lưới, neo lạ, thiếu khung, không có lưới) giữ `Image` như 3a. Ô đá ghi vào lớp `decor` (`visualLayers[1]`) bằng `putTileAt(gid, x, y)` THAY GID 622 tại chỗ, lật ngang bằng `tile.setFlip` (cả WebGL lẫn Canvas đều đọc `tile.flipX`), SAU khi sprite `Image` dựng xong (lỗi ở sprite thì chưa đổi ô nào); `st.rockTiles` đếm số đá là ô (`st.rocks` vẫn là tổng, `realFrames` chỉ đếm sprite). `gid` KHÔNG suy từ `col` / `row` chép vào `scenery.json` (không phải sinh lại gói): khung đã nằm đúng lưới (`readSheet` kiểm) nên đọc ngược từ toạ độ khung, test đối chiếu từng khung của bảng `to-<id>.json` với công thức `firstgid + row*columns + col` cho ba bản đồ có tờ. **`visual.json` KHÔNG phải đổi `tilecount` (và `tilecount / columns` = 28 chính là SỐ HÀNG THẬT của tileset gốc: `gridGidOfFrame` chỉ nhận khung ở hàng >= `baseRows` = 28, tức hàng của tờ nối dưới, không bao giờ trùng ô gốc như GID 622):** Phaser lấy tổng ô của tileset từ CỠ ẢNH (`Tileset.updateTileData`: `floor((cao - 2 lề + khe) / (16 + khe))` hàng) và gid ghi bằng `putTileAt` không đi qua `sanitizeVisualMap` (chỉ kiểm gid CÓ SẴN trong dữ liệu lớp); ảnh đã nối cao 676 không chia hết 18 nên theo mã Phaser có `console.warn('Image tile area not tile size multiple')` (vô hại, đã có từ #2248: 37 hàng tính theo `floor`, hàng 36 là hàng cuối trọn ô) và chỉ dùng gid của hàng có `row` (28-29, hàng 30+ là vùng khung tự do). Kết quả Lạc Hà / Hắc Phong / Âm Sương: 532 / 870 / 725 đá là ô, 10 / 19 / 12 đá tảng giữ `Image` (đúng số ô đá phủ, ô GID 622 còn 0).
  - **QUY TẮC "Ô hay Image" (A, 18/12, góp ý trước 3b-2 / 3b-3; áp cho cả 3b-1):** lớp `decor` (độ sâu -9) nằm DƯỚI mọi thực thể xếp theo `y`, lớp `over` nằm TRÊN đầu nhân vật. Một vật chỉ được vẽ bằng Ô khi nó **nằm sát mặt đất** (thảm, 16x16 một ô) hoặc **MỌI ô nó che (ô chân và ô nhìn phía trên) đều là ô CHẶN** (đá thấp 1x1, đá tảng 2x2 chặn đủ 4 ô). Vật CAO mà ô trên không chặn (bia / đèn đá 16x32, cổng 32x32, trụ, tượng, cây) PHẢI giữ `Image` xếp theo `y`: đặt ô trên vào `over` thì đè lên đầu người đứng phía nam, đặt vào `decor` thì người đứng phía bắc bị vẽ đè lên vật. Kiểm bằng test: với mỗi khung có `cells`, chỉ dùng ô khi mọi ô che (kể cả ô phía trên chân) là ô chặn của `map.tiles`; ô trên không chặn thì cả vật giữ `Image` (không tách nửa ô nửa sprite).
  - **THIẾT KẾ 3b-2 (thảm 16x16, ĐÃ LÀM: mục 3b-2 ngay dưới) và 3b-3 (đá tảng nhiều ô qua `cells`, ĐÃ LÀM: mục 3b-3 ngay dưới; cảnh KHÔNG chặn nhiều ô giữ `Image`):** (b) dữ liệu ô được TÍNH trong phần thuần (`planTiles`-kiểu `planRocks`: danh sách `{ ô, gid, lật }` đã loại ô không hợp lệ), chia lát cùng `SceneryJob`; phần chạy ở luồng chính chỉ là MỘT vòng ghi `putTileAt` (không tính toán, không `Math.random`): đo thật của 3b-1 ở CPU 4x là 1,3 / 1,6 / 3,2 ms cho 532 / 870 / 725 ô (khoảng 2 us mỗi ô), nên 4000 thảm ~ 8 ms: nếu vượt ngân sách khung thì chia vòng ghi theo lô mỗi khung như `SCENERY_RETIRE_PER_FRAME` (số đo `putMs` đã có ở `scenery` của scene cho E2E). Dựng tilemap TRƯỚC rồi ghi sau là bắt buộc vì kết quả rải đến SAU khi lớp ô đã hiện (không có dữ liệu để dựng trước, và chờ rải rồi mới hiện nền sẽ nhấp nháy). (c) cờ `?scenery` TẮT => lớp `decor` y hệt dữ liệu `visual.json` (đã bỏ ô thân cây) từng ô một; BẬT => chỉ đổi đúng các ô thay thế (đã có ca E2E trong `e2e:canh-quan`: số ô lệch = số ô đá, tất cả trên `T.Rock`; thảm sẽ thêm ca tương tự cho ô trống). (d) khung 16x16 phải ở hàng >= `baseRows` (đã làm ở 3b-1). (e) KHÔNG chép `col` / `row` / `cells` vào `scenery.json` (gid đọc ngược từ toạ độ khung đã được `readSheet` kiểm lưới, `cells` đọc từ `to-<id>.json` chỉ ở bộ dựng nếu cần): gói không nặng thêm; nếu sau này cần thì chạy `check:budget` + dung lượng `packs` trước PR và nén thành mảng số. (f) nghiệm thu mỗi lát: cặp bậc Vừa `hac_phong` + `am_suong` draw call thêm <= +1, ca E2E đọc lớp `decor` tại ô đã thay (gid khớp bảng khung), có đột biến đỏ. **Câu hỏi mở cho A (3b-2):** thảm rải trên ô `T.TallGrass` (nguồn `visual.json` đã có GID 623 cỏ cao): ĐÈ ô đó hay GIỮ cỏ cao (chỉ ghi vào ô nguồn trống)? Đề xuất của B: chỉ ghi vào ô nguồn TRỐNG (GID 0) và KHÔNG đè cỏ cao / đá / cây (đúng chữ của mục 2.1 ("Vì sao thảm thực vật là ô": "Thảm KHÔNG đặt lên ô đã là đá / cỏ cao / cây")); B sẽ đếm số thảm bị bỏ vì lý do này trên bản đồ thật trước khi mở PR, nếu mất quá nhiều thì đổi.
  - **3b-2 (B, 18/12; `planFloorTiles` ở `scenery-tile.ts` + `WorldScene.applyScenery` / `stepScenery`): THẢM 16x16 vẽ bằng Ô.** `DRAWABLE_GROUPS` thêm `tham` (bộ chuyển đổi nạp thảm KHÔNG chặn, chân 1x1, mọi khung là khung THẬT; gói chưa có tờ: khung tạm nên thảm bị bỏ như trước). `planFloorTiles(thảm của set.floor, frames, lưới, isEmpty)`: thảm là Ô khi khung 16x16 trùng khít ô lưới (cùng `gridGidOfFrame`, hàng >= `baseRows`) VÀ ô nguồn của lớp `decor` TRỐNG (`visual.json` GID 0: KHÔNG đè cỏ cao GID 623 / đá / thân cây, đúng mục 2.1; đọc từ DỮ LIỆU `visual.json` chứ không từ lớp đang vẽ, vì ô đá vừa đổi gid không được coi là trống) VÀ không trùng ô với thảm khác; còn lại đếm `thamOccupied` (ô nguồn có gì / trùng ô) hoặc `thamUndrawable` (ngoài lưới / chân khác 1x1 / thiếu khung: thảm KHÔNG có đường `Image`, giữ nền trống); hợp `tiles + occupied + undrawable` = đúng số thảm đầu vào. **Ghi DẦN, không một lúc:** `applyScenery` xếp thảm vào `pendingGridTiles` (SAU khối try dựng sprite), `stepScenery` ghi `SCENERY_TILES_PER_FRAME` = 800 ô mỗi khung (~2 ms ở CPU 4x; Hàn Vân 2881 thảm mất ~4 khung; đá vẫn ghi một lúc vì phải đổi cùng khung với sprite đá tảng); `thamPending` (về 0 khi xong), `putMs` cộng dồn; đổi bản đồ / dựng lại thì bỏ hàng chờ (`destroyTiledVisual` / `startScenery`). Bố cục cây và đá KHÔNG đổi khi nạp thêm thảm (test rải bốn bậc so catalog có / không thảm). **Số liệu (CPU 4x, bậc Vừa, `e2e:canh-quan`):** Lạc Hà 1066 thảm (bỏ 60 vì cỏ cao), Hắc Phong 1252 (bỏ 67), Âm Sương 1732 (bỏ 96), Hàn Vân 2881 (bỏ 72): 3-6 % số thảm; ghi ô (đá + thảm, cộng dồn) 3,4 / 5,3 / 9,9 / 6,6 ms, `applyMs` 14-24 ms (Hàn Vân 41,7 ms khi ghi thảm một lúc, 23,9 ms sau khi chia lô). **Đo cặp (B, GPU thật RTX 5060, `taskset -c 12,14`, CPU 4x, `--scenery-pairs`, KHÔNG ghi mốc):** bậc Vừa (5 lượt, tải 3,0-3,6) `lac_ha` / `hac_phong` / `am_suong` draw call thêm **+0 / +1** cả ba, JS p95 thêm 0 / +0,7 ms, heap giữ thêm +0,2 / +0,7 / +1,6 MB; bậc Thấp và Cao của `hac_phong` + `am_suong` (3 lượt, tải 6,4-9,3 nên JS chỉ tham khảo) cũng **+0 / +1** (JS +0,5 / +1 ms). Chưa đo: bậc Rất cao, `lac_ha` Thấp / Cao, `han_van`, SwiftShader (CI `perf-scenery`). Câu hỏi cỏ cao 623 (mục trước): A không phản đối đề xuất khi LGTM #2261, nên giữ cỏ cao (mất 3-6 % thảm). Test: `scenery-tile.test.ts` (`planFloorTiles` + rải thảm THẬT ở ba bản đồ 3 bậc: không `undrawable`, chỉ ô nguồn trống, không ô chặn, không trùng ô, bỏ vì ô nguồn < 10 %), `scenery-pack.test.ts` (nạp thảm, bỏ thảm chặn / nhiều ô / khung thiếu), `scenery-wiring.test.ts`, `e2e:canh-quan` đọc lớp `decor`: số ô lệch dữ liệu `visual.json` = số ô đá + `thamTiles`, mọi ô lệch là đá hoặc thảm ở ô nguồn trống, gid khớp bảng khung, lật xen kẽ, cờ tắt không đổi ô nào; 11 đột biến thảm đỏ (đột biến P8 "nạp thảm chặn" sống lúc đầu nên thêm ca).
  - **3b-3 (B, 19/12; `planRocks` nhận `isBlocked` + `multiCellTiles` ở `scenery-tile.ts`, bộ dựng chép `cells`): ĐÁ TẢNG NHIỀU Ô vẽ bằng Ô.** **Hợp đồng dữ liệu (ngắn):** `to-<id>.json` của I có `cells: [{ col, row }]` cho khung nhiều ô (#2259, giữ nguyên); `readSheet` đổi mỗi ô thành MỘT SỐ `hàng * 22 + cột` (hàng của ảnh đã nối) và `buildSceneryJson` chỉ giữ `cells` trên khung của loại CẢNH CHẶN (`blocks`); cảnh KHÔNG chặn nhiều ô (cổng, bia, bến, đèn...) bị bỏ `cells` vì luôn vẽ bằng `Image` (quy tắc "Ô hay Image": ô trên không chặn thì phải xếp theo `y`). `scenery.json` nặng thêm ~80-170 byte mỗi bản đồ (4-8 số mỗi gói; đã chốt ở #2260 là KHÔNG chép nếu vượt ngân sách: không vượt). `SceneryFrame.cells?: readonly number[]` (`sanitizeScenery` kiểm: số nguyên 0..65535, đúng `(w/16) * (h/16)`, khung chia hết 16; bộ chuyển đổi mỏng chỉ chép mảng, `planRocks` tự kiểm lại). **Quy tắc vẽ:** vật chặn nhiều ô là Ô khi (1) khung có `cells` dài `(w/16) x (h/16)`; (2) khung phủ ĐÚNG khuôn chân (`w/16 = kind.w`, `h/16 = kind.d`): không ô nào ngoài khuôn; (3) neo mặc định giữa đáy; (4) MỌI ô khuôn chân là ô chặn của `map.tiles` (`BLOCKING`: nước / cây / đá); (5) mỗi `cells[i]` là ô lưới hợp lệ (hàng >= `baseRows`, trọn trong ảnh và trong số hàng Phaser). Không đủ thì CẢ vật giữ `Image` (không tách nửa ô nửa sprite). Ô thứ `i` của khung (hàng trước) đứng ở `(x + i % w, y + floor(i / w))`; **lật ngang** đảo thứ tự cột trong khuôn VÀ lật từng ô (`tile.setFlip`). Số liệu: `rockTiles` nay đếm VẬT đá vẽ bằng ô, thêm `rockTileCells` = số Ô lớp `decor` chúng chiếm. **Kết quả (CPU 4x, bậc Vừa, `e2e:canh-quan`):** Lạc Hà 542 / Hắc Phong 889 / Âm Sương 737 đá đều là ô, **0 sprite đá** (trước: 10 / 19 / 12 đá tảng sprite); Hàn Vân 1097 ô + 15 sprite (loại đá khung cao hơn khuôn chân: giữ `Image` đúng quy tắc (2)). Test: `scenery-tile.test.ts` (`planRocks` đá nhiều ô: đủ điều kiện, lật, một ô không chặn thì cả vật là Image, thiếu cells / khung cao hơn khuôn / neo lạ / chân lệch / không lưới, `cells` hỏng 8 kiểu, trộn 1x1 + tảng; gói thật), `scenery-data.test.ts`, `scenery-pack.test.ts`, `dung-canh-quan-to.test.ts` (chỉ khung chặn mang `cells`), `e2e:canh-quan` (gid `cells` đúng bảng, ô đá = `rockTileCells`, mọi loại đá vẽ được bằng ô thì 0 sprite đá).
  - **Hiệu năng của 3a (B và A, 18/12, GPU thật RTX 5060, CPU 4x, bộ cặp `--scenery-pairs`, KHÔNG ghi mốc; máy tải 2-16 nên JS p95 chỉ tham khảo):** `lac_ha` (cây khung thật + đá) trong trần ở mọi bậc đã đo (JS -0,2 .. +0,4 ms, draw call 0, heap +0,2 .. +0,7 MB; A đo thêm low / high / mid JS +1,7 ms một lượt nhiễu). `hac_phong` và `am_suong`: JS + heap trong trần nhưng **draw call p95 bậc Vừa +3 / +2 (trần +1), lặp 5 / 5 lượt**; cùng cặp trên `main` CHỈ cây khung thật cho +0 / +0 nên mức vượt do ĐÁ vẽ bằng `Image` (sprite đá xen theo `y` với đám đông khác atlas làm vỡ lô; ô đá cũ nằm trong MỘT lớp ô). Tuyệt đối <= 10 draw call, cờ `?scenery=1` TẮT nên chưa chặn; phải giải quyết trước L5. Hướng (A chốt: KHÔNG nới trần, xem ĐIỀU KIỆN L5 ngay dưới): đá 1x1 và thảm 16x16 là ô trong lớp `decor` (T) nhờ xếp lưới #2248, đá tảng giữ `Image`. Chưa đo: bậc Rất cao ở `hac_phong` / `am_suong` ở tải thấp, camera rừng dày, SwiftShader. A: lát 3b chỉ bắt đầu SAU khi có số đo đá đủ 4 bậc.
  - **ĐIỀU KIỆN BẬT MẶC ĐỊNH (L5, A chốt 18/12):** L5 CHỈ bật `?scenery` mặc định khi bộ cặp BẬC VỪA của `hac_phong` + `am_suong` (và mọi cặp khác) có draw call thêm <= +1 (hiện +3 / +2). KHÔNG nới trần draw call: trần +1 sinh ra để bắt đúng lỗi vỡ lô này. Hướng sửa: đá 1x1 chuyển sang ô trong lớp `decor` (lưới của I đã vào `main`), đá tảng giữ `Image`, rồi đo lại cặp bậc Vừa của hai bản đồ đó. Cổng CI `perf-scenery` sẽ ĐỎ ở bậc Vừa của hai bản đồ này kể từ khi 3a vào `main` cho tới khi đá 1x1 chuyển sang ô.
  - **Đo lại sau 3b-1 (B, 18/12, GPU thật RTX 5060, `taskset -c 12,14`, CPU 4x, bậc Vừa, bộ cặp `--scenery-pairs --repeat 5`, KHÔNG ghi mốc; tải máy 5,3-6,9 nên JS p95 chỉ tham khảo, draw call / sprite ổn định giữa lượt):** `hac_phong` draw call thêm **+0 / +1** (trước 3b-1: +3), `am_suong` **+0 / +1** (trước: +2): trong trần +1 (điều kiện L5 cho cặp bậc Vừa của hai bản đồ này đã ĐẠT), JS p95 thêm +0,2 / +0,7 và -0,1 / +0,7 ms, heap giữ thêm +0,4 / +0,1 MB (trần của bộ cặp: mọi cặp xanh). Sprite trong camera `hac_phong` 202 -> 197, `am_suong` 153 -> 150 (trước 3b-1 là +74 / +14 so với nền: đá không còn là sprite). Cổng CI `perf-scenery` ở bậc Vừa của hai bản đồ này phải XANH lại sau PR này (C xác nhận ở lượt CI kế). Chưa đo lại bốn bậc cho `lac_ha`, bậc Thấp / Cao / Rất cao của hai bản đồ kia (CI `perf-scenery` làm).

**`lac_ha` md thật đầu tiên (18/12; `docs/canh-quan/lac_ha.md` + `client/public/packs/map-lac_ha/scenery.json`, 11,3 KB ngoài gói JS):** 9 cây, 10 thảm, 9 cảnh, 6 lớp xa / hiệu ứng, 7 cụm. Rải thật trên bản đồ (qua `sanitizeScenery` + bộ rải + V1-V9, cả bốn bậc): bậc Thấp 1140 vật chặn + 1152 thảm, bậc Cao 1129 + 1976; hòe xanh ~47 % ô cây, đào hoa ~24 %, tùng ~18 %, cổ hòe 2x2 25 chỗ, linh mộc 5. **Ba bài học khi chạy md THẬT (đã thành luật trong bộ dựng + README, để D / G không dính lại):** (1) md viết id trong dấu huyền (đúng README) qua test khung mà bộ dựng không bỏ dấu huyền bao ô thì `sanitizeScenery` từ chối cả tệp: `cells` của bộ dựng bỏ giống test khung. (2) Catalog đóng: mỗi khuôn chặn (Cây, hoặc Cảnh `Chặn=co`, theo `Chân`) cần >= 1 dòng Ưu tiên 1, vì bậc Thấp chỉ vẽ Ưu tiên 1 mà vị trí khuôn không đổi theo bậc (cổ thụ 2x2 và đá 2x2 Ưu tiên 2 để lại 38 ô chặn trống ở bậc Thấp). (3) Cây `Chặn=co` phải `Cao` >= 2: vật chặn Cao 1 vào lớp ô (`isObjectLayer`) mà `applyScenery` chỉ vẽ và đếm phủ sprite, nên MỘT cây Cao 1 làm số ô phủ lệch (1194 / 1205) và CẢ bản đồ giữ cây mặc định ("kept"); chỉ E2E trên Chrome thật bắt được (bộ rải Node vẫn sạch vì kiểm cả `floor`). Tới L4 (Dev I vẽ lớp ô) thì bỏ luật này và cho `applyScenery` đếm cả `floor` của nhóm `cay`. Vật không chặn ở nơi ô hợp ít (lòng trấn, quanh MỘT cổng): Mật độ `hiem` / `vua` ra 0 vật (xác suất 0,4 / 1,2 % mỗi ô), cần `day`.

**Ảnh chụp Chrome thật, `?scenery=1` TẮT | BẬT (18/12, bậc Cao, 640x420 mỗi nửa, vùng rừng dày nhất mỗi bản đồ, hình TẠM `tg_tree` nhuộm theo `Dáng`):** `docs/screenshots/canh-quan-lac_ha-tat-bat.webp`, `canh-quan-hac_phong-tat-bat.webp`, `canh-quan-am_suong-tat-bat.webp`, `canh-quan-han_van-tat-bat.webp` (thêm 18/12 cùng PR với md `han_van`), `canh-quan-uy_van-tat-bat.webp` (cùng PR với md `uy_van`: rừng đỏ sẫm, bật lên chỉ khác ở sắc độ nâu đỏ / tím sẫm và vài cổ thụ hòe lớn hơn, vì hình tạm nhuộm theo `Dáng` mà cả vùng cùng tông tối), `canh-quan-kiem_trach-tat-bat.webp` (cùng PR với md `kiem_trach`: hình cây mặc định của vùng vốn đã là kiếm cắm xám thép; bật lên thêm sắc gỉ nâu, lục rêu và xanh thép, cổ thụ 2x2 lớn hơn hẳn; HUD ẩn, camera đặt thẳng lên cửa sổ rừng dày nhất cách xa trạm 20 ô), `canh-quan-trieu_khu-tat-bat.webp` (cùng PR với md `trieu_khu`: rừng cây xanh lục xám ven vũng nước; bật lên thêm các mảng olive, xanh lục và xanh lam xen kẽ, vài cổ thụ đước lớn hơn hẳn; HUD ẩn, camera đặt thẳng lên cửa sổ rừng dày nhất cách xa trạm 20 ô), `canh-quan-u_hon_dien-tat-bat.webp` (cùng PR với md `u_hon_dien`: rừng cây khô vàng đồng chen đá sa thạch trên cát; bật lên thêm các mảng nâu đậm, tím sẫm và olive, một cổ thụ hóa đá 2x2 lớn hơn hẳn giữa bãi; HUD ẩn, camera đặt thẳng lên cửa sổ rừng dày nhất cách xa trạm 20 ô), `canh-quan-ma_xa_hoang-tat-bat.webp` (cùng PR với gói `ma_xa_hoang`: rừng tràm xanh lục xám cạnh một vũng đầm; bật lên thêm các mảng lục sẫm, lục olive và nâu xen kẽ, một cổ thụ lớn hơn hẳn giữa bãi; HUD ẩn, camera đặt thẳng lên cửa sổ rừng dày nhất cách xa trạm 20 ô), `canh-quan-thien_mon_ha-tat-bat.webp` (cùng PR với md `thien_mon_ha`: rừng tùng phủ tuyết lam xám cạnh mặt biển băng; bật lên thành mảng xanh lục xen nâu, vài tùng lam và tím, hai cổ thụ băng 2x2 trắng xanh lớn hơn hẳn; HUD ẩn, camera đặt thẳng lên cửa sổ rừng dày nhất cách xa trạm 20 ô), `canh-quan-lang_hoang-tat-bat.webp` (cùng PR với md `lang_hoang`: bật lên thành mảng xanh lục xen nâu / tím nhạt, vài cổ thụ hồ dương vàng nhạt lớn hơn hẳn; ảnh `han_van` và `lang_hoang` đều HUD ẩn, camera đặt thẳng lên cửa sổ rừng dày nhất, không có người chơi trong khung). Cùng một bản đồ, cùng cây ở cùng ô (va chạm không đổi), nhưng bật thì có nhiều loài / cỡ / sắc: Lạc Hà ấm vàng cam hồng (đào hoa, hòe), Hắc Phong xanh đen sẫm với tùng nghiêng và cây chết, Âm Sương xám lục với đước, liễu, bách, Hàn Vân xanh lục xen nâu / hồng / tím trên nền tùng phủ tuyết trắng xanh (màu nhuộm của hình tạm theo `Dáng` nên mai tuyết hồng và linh mộc tím nổi hơn ý định của md; sẽ hết khi L4 có hình thật theo bảng màu). Hạn chế đã biết của hình tạm: mọi loài dùng MỘT khung cây nhuộm màu nên chỉ khác ở màu / cỡ, không khác dáng (tùng nhọn, liễu rủ, trúc mảnh chờ L4 của Dev I); đá, thảm, cảnh chưa vẽ (`DRAWABLE_GROUPS` = `cay`).

### L5: DANH SÁCH ĐIỀU KIỆN bật cảnh quan MẶC ĐỊNH (B đề xuất 19/12, theo yêu cầu của A; **A DUYỆT 19/12**: PR1 `#2296` ĐÃ VÀO `main`; PR2, ảnh duyệt, PR3 xem khối "Quyết định của A")

| # | Điều kiện | Hiện trạng (19/12) | Cách kiểm / bằng chứng | Việc còn lại |
|---|---|---|---|---|
| 1 | Draw call thêm <= +1 ở MỌI cặp bậc Vừa (không nới trần) | **ĐẠT** cho các bản đồ đã có tờ. B (GPU thật, CPU 4x, `--scenery-pairs`): `lac_ha` / `hac_phong` / `am_suong` / `han_van` +0 / +1; C (SwiftShader, `perf-scenery`, lượt `50448175338`): 38/39 cặp dDraw = 0 và `han_van` bậc Cao +1 / +1 (cả 39/39 đạt trần <= +1) | cổng CI `perf-scenery` của C | tự đo lại khi mỗi tờ mới vào `main` (C) |
| 2 | Thời gian TƯỜNG từ lúc cây mặc định dựng xong tới lúc cảnh quan XONG (`state = done` + `retiringTrees` rỗng + `pendingGridTiles` rỗng) <= ~5 s ở bậc Vừa, GPU thật, CPU 4x | **ĐẠT, dư ~3,5 lần** (bảng dưới) | script đo tạm của B (không commit; vòng thăm dò 20 ms trong trang + đếm khung rAF) | giữ ngân sách rải 1,5 ms / khung; xem "nếu máy chậm" dưới bảng |
| 3 | Đủ 12 bản đồ có gói THẬT (`scenery.json` + tờ) | **ĐẠT 12 / 12 sau `#2286`** (A đã kiểm kỹ thuật; B LGTM đồ hoạ cả `#2286` + `#2294`, ghép thử xanh): `main` hôm nay có 7 / 12 (`lac_ha`, `hac_phong`, `am_suong`, `han_van`, `lang_hoang`, `ho_lam_hai`, `thien_mon_ha`), `#2286` (I) thêm `kiem_trach`, `uy_van`, `ma_xa_hoang`, `trieu_khu`, `u_hon_dien`. `bi_canh_linh_hu` (bí cảnh) GIỮ cây mặc định, NGOÀI L5 (A, mục (a)). Mỗi bản đồ có gói thêm ~20 KB `tileset_world.png` (396x676..694 thay 396x504): trả CẢ khi cờ TẮT (tờ cảnh quan nối vào CHÍNH ảnh tileset của gói, A 19/12), tính vào mục 7 | `ls client/public/packs/map-*/scenery.json` | I; A quyết `bi_canh_linh_hu` nằm trong L5 hay giữ cây mặc định |
| 4 | Cờ TẮT = hôm nay từng ô (lớp `decor` y hệt `visual.json`) | **ĐẠT** | `e2e:canh-quan` ca "mặc định" so TỪNG ô; ca bật chỉ đổi đúng ô đá + thảm | giữ khi đổi mặc định (ca đổi sang `?scenery=0`) |
| 5 | Đường lùi đúng: bản đồ chưa có gói THẬT (thiếu / hỏng / rỗng) KHÔNG dùng hình tạm khi bật MẶC ĐỊNH | **ĐÃ LÀM, `#2296` đã vào `main` (PR1):** `sceneryMode` `off` / `explicit` (`=1`) / `auto` (`=auto`); `auto` chỉ nhận gói THẬT (mọi cây có khung thật), thiếu / hỏng / rỗng / còn cây hình tạm thì bỏ hẳn (`state kept`, `source none`), `=1` giữ hình tạm; e2e ca 6e + 7 đột biến | sửa nhỏ `startScenery`: `?scenery=1` TƯỜNG MINH giữ hình tạm (dev chụp so sánh), mặc định + thiếu / hỏng gói => bỏ hẳn, giữ cây mặc định; test + ca e2e | PR3 chỉ còn đổi "không cờ" thành `auto`
| 6 | Mặc định BẬT, `?scenery=0` TẮT | **ĐÃ LÀM ở PR3 (#2304, B; soạn 19/12, người dùng duyệt 21/12 nên bỏ nháp)** (PR của C `#2292` đã vào `main`; trên bản đã đảo `e2e:canh-quan`, `e2e:mo-che-nguoi`, `e2e:map-visual`, `e2e:chuyen-canh` XANH, đột biến 'không cờ về off' ĐỎ; `&scenery=0` thêm cho `perf:mobile` ca `han-van-cay-*` và `snap-ban-do-cay.mjs`): cờ tắt `?scenery=0` giữ `window.__scene.scenery === undefined` (ca e2e của PR1 đã khoá) | `sceneryEnabled(search)`: `scenery=0` -> false, còn lại true (chỉ chạy khi có lớp hình Tiled như hôm nay); test cả bốn giá trị (không có, `0`, `1`, rác) | B, cùng PR mục 5 |
| 7 | Ngân sách JS | tổng 576,53 / 584 KiB gzip sau PR1 (576,37 trước; mốc cảnh báo 576 đã chạm, còn ~7,5). PR1 +0,16 (hơn dự kiến <= 0,1 vì thêm chế độ + `drop`); `#2286` không đổi ngân sách JS (A đo 576,38); PNG tileset +~20 KB mỗi bản đồ nằm ở `check:budget` mục tài sản, không phải tổng JS | `check:budget` | L5 thêm <= 0,1 KiB (mục 5 + 6). Hướng lấy lại sau L5: gỡ nhánh hình tạm `scenery-temp.ts` (`tempCatalog`, `TempLook`, `looks`; còn dùng cho `?scenery=1` dev) khi không ai cần chụp so sánh nữa |
| 8 | `e2e:canh-quan` nối `e2e-all` / nightly | **ĐÃ NỐI** (B kiểm lại 19/12; nit của A ở #2264 là cũ): `e2e-all` lấy MỌI script `e2e*` của `server/package.json` (`getE2eScripts`) nên `e2e:canh-quan` nằm sẵn trong nightly; `shard-costs.ts` ghi 85 s đo ở nightly 50182878933 (18/12); các lượt đầy đủ 18-19/12 (`50434126517`, `50432966324`, `50434352415`, `50451883956`, `50452616125`) xanh cả 7 shard. **5 / 5 lượt CI RIÊNG liên tiếp xanh không thử lại** (B dispatch tuần tự `gh workflow run e2e.yml -f only=canh-quan -f no_retry=true`, 19/12 13:27-14:25): `50454425114`, `50455335790`, `50455821825`, `50456472271`, `50456897810` (shard có `canh-quan` ~5-6 phút) | luật AGENTS (kịch bản có kiểm thời gian / khung hình): `>= 5` lượt CI `no_retry` (ĐÃ ĐỦ) + xanh ở `CI=true taskset -c 0` VÀ giả khung chậm `--slow-frame` 25-50 ms qua cả dải, mỗi mức `>= 3` lượt + đột biến cho răng | **PR2** (theo A): `e2e-canh-quan.ts` chưa nhận `--slow-frame` (ngưỡng khung hiện tự co theo khung đứng yên của trang cùng lượt, `MAX_FRAME_MS` / `MAX_STEP_SHARE`): thêm nhận cờ + chạy ma trận + đột biến |
| 9 | Cổng `perf-scenery` nightly xanh sau khi bật | `#2266` (lịch `0 19 * * *`) và `#2285` (`pairReady` 60 s, `timeout-minutes` 50) ĐÃ vào `main` (C 19/12); lượt lịch đầu tiên chạy đêm 19/12 | nightly C | **C (TRƯỚC PR3, A duyệt 19/12):** (1) thêm `&scenery=0` tường minh vào nửa `base` của `sceneryPairScenarios` (cả vòng thường + `rung`; `cand` GIỮ `&scenery=1`): nếu không, khi mặc định BẬT thì nền = ứng viên, delta = 0, cổng XANH GIẢ; (2) `sceneryReadyJs("base")` trả `ready: false, final: true` ("nửa nền lại bật cảnh quan") nếu `window.__scene.scenery` tồn tại; (3) test thuần + đột biến đỏ, KHÔNG đổi trần; (4) trước PR3 chạy `perf:mobile` thường (`AMBIENT_QUERY` sẽ tự đo bản CÓ cảnh quan) và báo A so với trần tuyệt đối; (5) cân nhắc cho `cand` bỏ tham số (= mặc định) sau PR3 hoặc đánh dấu cặp bản đồ chưa có gói là "hình tạm". **B (PR1 / PR3):** khi cờ TẮT (`?scenery=0`) `window.__scene.scenery` PHẢI giữ `undefined` (hôm nay đúng) và `e2e:canh-quan` có ca "`?scenery=0`" kiểm `scenery === undefined` |
| 10 | Đường rollback | `?scenery=0` tức thì cho từng người; đảo mặc định = MỘT dòng ở `sceneryEnabled` (PR riêng, cùng cách bật) | PR rollback soạn sẵn trong mô tả PR L5 | B |
| 11 | **Người dùng DUYỆT hình cảnh quan** (điều kiện chặn của A, mục 1.2 và 5 của `THIET_KE_DO_HOA_TU_LAM.md`) | **ĐẠT 21/12 16:22 (+07): người dùng LẤY CÁC PHƯƠNG ÁN TỰ LÀM, gồm cảnh quan mục 84 (QUYET_DINH_M3 mục 86; ảnh duyệt ở `docs/screenshots/canh-quan-duyet/`)**; cảnh quan không có mã riêng trong `DUYET_DO_HOA.json`, tick này là tick điều kiện 11. Ảnh `canh-quan-*-tat-bat.webp` cũ (18/12) dùng hình TẠM `tg_tree`, KHÔNG phải ảnh đã duyệt | cặp ảnh TẮT / BẬT THẬT ở 360x640 và 1366x768 cho mỗi bản đồ có gói; tick của người dùng ở trang duyệt | B (ảnh) -> A (chuyển người dùng); đã tick, PR3 hết chờ |

**Quyết định của A (19/12, duyệt nội dung danh sách này; số đo thời gian tường 0,78-1,72 s dư ~3 lần và ngân sách JS L5 <= 0,1 KiB được chấp nhận; KHÔNG cần tăng ngân sách rải):**
- **(a) `bi_canh_linh_hu`:** GIỮ cây mặc định, KHÔNG nằm trong L5 (A đã chọn "không làm lát cảnh quan cho bí cảnh" ở #2162). **Cập nhật 25/12/2026 (mục 96.5, #2829):** bí cảnh có gói riêng `map-bi_canh_linh_hu` do Dev J vẽ, `visual.json` nướng bằng `client/scripts/canh-quan/nuong-hinh.ts` nên đi đúng đường vẽ của bản đồ thường; ba vướng mắc ở mục 12 đều hết (`?map=bi_canh_linh_hu` vào được ở chế độ gỡ lỗi).
- **(b) Đường lùi mục 5: ĐỒNG Ý.** Mặc định BẬT mà bản đồ thiếu / hỏng / rỗng gói THẬT (kể cả lỗi mạng khi xin `scenery.json`, JSON hỏng, khung ngoài ảnh) => bỏ hẳn, giữ cây mặc định, KHÔNG hình tạm, KHÔNG ném lỗi ra vòng cập nhật; `?scenery=1` TƯỜNG MINH giữ hình tạm cho dev.
- **(c) Không cần chờ đủ 12 gói về KỸ THUẬT** (mỗi bản đồ tự quyết theo gói của nó, đường lùi (b) lo phần còn lại). **Điều kiện CHẶN MỚI (11):** quy tắc đồ hoạ của người dùng (`docs/THIET_KE_DO_HOA_TU_LAM.md` mục 1.2 và 5): hình tự làm CHỈ vào game khi người dùng ĐÃ TICK duyệt; `DUYET_DO_HOA.json` chưa có mục nào cho cảnh quan mục 84 (các `CAY-*` là duyệt 14/12 cho bộ cây cũ). Nên **BƯỚC ĐẢO MẶC ĐỊNH (mục 6) KHÔNG được merge cho tới khi người dùng duyệt cảnh quan** (A ghi `questions.md`); **người dùng đã duyệt 21/12 (mục 86), điều kiện này hết chặn**. B chuẩn bị mục duyệt (tối thiểu mỗi bản đồ có gói một cặp ảnh TẮT | BẬT ở 360x640 và 1366x768) gửi A; A chuyển cho người dùng.
- **(d) Thứ tự PR của B:** **PR1** = mục 5 (đường lùi + `?scenery=1` tường minh; mặc định vẫn TẮT nên người chơi KHÔNG thấy đổi gì) + test + ca e2e; **PR2** = mục 8 (`--slow-frame` 25-50 + ma trận 1 lõi + đột biến; 5 lượt CI `no_retry` đã xong); **PR3** = mục 6 (đảo mặc định + `?scenery=0`) soạn sẵn và để NHÁP tới khi có tick của người dùng, và SAU PR chuẩn bị của C (mục 9).

**Bảng thời gian tường (B, 19/12, cờ GPU của `chrome-gpu.mjs` như bộ đo `perf:mobile` (RTX 5060; không kiểm riêng bộ vẽ lúc chạy), bản dựng `main` `7e400b27`, điện thoại 390x844, 3 lượt mỗi ô; tải máy 0,3-1,5; "xong" = `state done` + hết cây chờ huỷ + hết thảm chờ ghi; tính từ lúc cây mặc định dựng xong; gồm độ trễ cố định 600 ms `SCENERY_APPLY_DELAY_MS` sau tween chuyển bản đồ):**

| Bản đồ | Thảm bậc Vừa / Cao | CPU 4x bậc Vừa | CPU 4x bậc Cao | CPU 6x bậc Vừa | Số khung (Vừa, 4x / 6x) |
|---|---|---|---|---|---|
| `lac_ha` | 1066 / 1330 | 0,78-0,84 s | 0,80-0,82 s | 0,99-1,02 s | 49-51 / 57-58 |
| `hac_phong` | 1252 / 1815 | 0,97-1,01 s | 0,98-1,02 s | (không đo) | (không đo) |
| `am_suong` | 1732 / 2242 | 1,08 s | 1,11-1,15 s | (không đo) | (không đo) |
| `han_van` | 2881 / 3600 | 1,36-1,37 s | 1,34-1,39 s | 1,71-1,72 s | 78-80 / 97-98 |
| `lang_hoang` | 3312 / 4156 | 1,16-1,20 s | 1,17-1,26 s | 1,61-1,63 s | 70-71 / 92-94 |

**Nếu máy chậm (khung < 60 FPS):** bộ rải chỉ dùng 1,5 ms mỗi khung nên thời gian tường ~ (số khung cần) / FPS: số khung cần là 50-98 (bảng; gồm khoảng 36 khung của độ trễ cố định 600 ms ở 60 FPS, nên phép chia số khung cho FPS là ƯỚC THÔ THIÊN VỀ CAO khi FPS thấp). Ở 30 FPS: ~1,7-3,3 s; 20 FPS: ~2,5-4,9 s (còn trong ~5 s); 15 FPS: 3,3-6,5 s; SwiftShader 4,3 FPS của runner CI: 11-23 s (CI, C đã nới hạn chờ harness 30 -> 60 s, KHÔNG phải điều kiện cho thiết bị thật). Trong thời gian chờ cây mặc định hiện bình thường và đổi MỘT lần khi xong. **Đề xuất (chỉ nếu A muốn thêm dư địa cho máy < 20 FPS, tốn mã nên B CHƯA làm):** tăng ngân sách rải khi khung đang NHÀN (khung liền trước <= 18 ms => 4 ms, ngược lại 1,5 ms) thay vì tăng lô cố định (A đã loại); ước ~15 dòng, lợi cho máy 20-60 FPS chủ yếu rút ~0,3-0,5 s, nên chỉ làm khi số đo máy thật báo vượt 5 s.

**`kiem_trach` md thật (18/12, A chia lại từ phần G của #2145; `docs/canh-quan/kiem_trach.md` + `client/public/packs/map-kiem_trach/scenery.json`, 13,2 KB ngoài gói JS):** 9 cây, 10 thảm, 13 cảnh, 2 xa + 4 hiệu ứng, 7 cụm; rải thật bằng GÓI: 2178 vật phủ đúng 2325 ô cây (trước đó catalog tạm rải 2126 vật). Đặc trưng của vùng là "kiếm cắm thành rừng": loài chặn đặc trưng là `Bụi kiếm cắm nghiêng` (dáng `khac`, 1x1, ưu tiên 1, ba biến thể sắt gỉ / bạc xám / đen gãy mũi) đứng cùng cây cháy xám tro và tùng tro thép; cổ thụ 2x2 là `Cổ thụ xuyên kiếm`. **Bài học (kịch bản e2e dùng `kiem_trach` làm bản đồ "đóng vai"):** `e2e:canh-quan` giả gói của `map:kiem_trach` (chèn / bỏ `scenery.json` giả vào manifest theo chế độ) vì khi viết nó `kiem_trach` là bản đồ nặng nhất mà CHƯA có gói thật. Khi `kiem_trach` có gói thật, manifest build đã liệt kê `scenery.json` thật mà chế độ `none` trả 404 cho tệp đó, nên cả gói hỏng và cây mặc định không dựng (ca A chờ 60 s rồi đỏ), dù dữ liệu đúng. Sửa: các chế độ giả GỠ mục thật khỏi manifest trước khi chèn mục giả; chế độ `real` để nguyên manifest + tệp thật cho ca "mọi bản đồ có gói thật" (bỏ loại trừ `kiem_trach`). Quy tắc rút ra: một kịch bản đóng vai bản đồ nào đó phải chịu được việc bản đồ ấy có gói thật, vì mọi bản đồ rồi sẽ có (còn 6 bản đồ chưa có md). Các số "catalog tạm" của `kiem_trach` ở mục 7 (đo cặp `perf:mobile`) CHƯA đo lại cho gói thật: A đo ở PR riêng.


**`trieu_khu` md thật (18/12, A chia lại từ phần G của #2145; `docs/canh-quan/trieu_khu.md` + `client/public/packs/map-trieu_khu/scenery.json`):** 9 cây, 10 thảm, 14 cảnh, 2 xa + 4 hiệu ứng, 7 cụm; rải thật bằng GÓI: 1651 vật phủ đúng 1756 ô cây. Đặc trưng "đáy biển lộ ra": loài chặn đặc trưng là `Rặng san hô khô` (dáng `khac`, 1x1, ưu tiên 1, ba biến thể trắng bạc / hồng nhạt / xám lục) cạnh `Cây chết bạc muối`; cổ thụ 2x2 là `Đước cổ rễ chống`; nước chiếm 2231 / 14336 ô nên các loài kề nước (`ven_nuoc`) để ưu tiên 2 và giữ ba loài `co` ở ưu tiên 1. **Bài học V7 (bậc Vừa chỉ cho tối đa 28 loại = số dòng Cây + Thảm + Cảnh có `Ưu tiên` <= 2):** bản md đầu có 29 dòng ưu tiên <= 2 nên `sceneryViolations` báo "V7 29 loại ở bậc mid > trần 28"; `npm run canh-quan` (bộ dựng) và test khung md KHÔNG bắt luật này, chỉ `client/scripts/dung-canh-quan.test.ts` bắt, nên PR md PHẢI chạy cả test đó (B đã lỡ: chỉ chạy nó cho `kiem_trach`, tới `npm test` đầy đủ của `trieu_khu` mới thấy đỏ); luật đã ghi vào `docs/canh-quan/README.md` mục 2. Sửa: hạ `Cầu ván bắc bãi` (cảnh không chặn) xuống ưu tiên 3. `e2e:canh-quan` tự nhận bản đồ mới từ manifest nên không phải sửa kịch bản.

**`u_hon_dien` md thật (18/12, A đồng ý B nhận sớm lúc ~05:15; `docs/canh-quan/u_hon_dien.md` + `client/public/packs/map-u_hon_dien/scenery.json`, 12,2 KB ngoài gói JS):** 8 cây, 9 thảm, 12 cảnh, 3 xa + 4 hiệu ứng, 7 cụm; rải thật bằng GÓI: 1549 vật phủ đúng 1639 ô cây. Đặc trưng "sa mạc Hạt tộc về đêm, điện đổ": hai loài cây chặn 1x1 ưu tiên 1 chỉ `co` là `Cây khô cát vàng` (dáng `kho`, ba biến thể) và `Keo gai tán dẹt` (dáng `vua`), cổ thụ 2x2 là `Cổ thụ hóa đá`; vì vùng nhiều đá (1531 ô `T.Rock`) nên có ba loài đá 1x1 ưu tiên 1 (`Đá sa thạch vàng`, `Đá cát bào lớp`, `Cuội đồng nung`) cộng một khối 2x2; chữ ký riêng là `Vỏ hạt khô` (thảm ưu tiên 1), `Cột điện gãy` và `Tượng Hạt đá`. Nước chỉ 327 / 14336 ô nên ốc đảo (`Liễu muối ốc đảo`, `Chà là cụt ngọn`, `Lau ốc đảo`) để ưu tiên 2, `ven_nuoc`. Dòng ưu tiên <= 2 là 26 (trần V7 bậc Vừa 28), ưu tiên 1 là 12 (trần bậc Thấp 16): bộ rải sạch V1-V9 ngay lần sinh đầu, B chạy CẢ BA bộ test (khung md + dựng + scenery) TRƯỚC khi sinh gói theo bài học `trieu_khu`; lỗi duy nhất của md đầu là tên cụm 6 từ (trần 5). `e2e:canh-quan` và `e2e:mo-che-nguoi` XANH, không kịch bản nào dùng `u_hon_dien` làm bản đồ đóng vai.

**`thien_mon_ha` md thật (18/12, A đồng ý B nhận sớm lúc ~05:15; `docs/canh-quan/thien_mon_ha.md` + `client/public/packs/map-thien_mon_ha/scenery.json`, 12,5 KB ngoài gói JS):** 7 cây, 9 thảm, 13 cảnh, 3 xa + 4 hiệu ứng (`glow`, `mist`, `dust`, `spirit`), 7 cụm; rải thật bằng GÓI: 1309 vật phủ đúng 1378 ô cây. Đặc trưng "băng trắng, hào quang, dây xích phong ấn", KHÁC `han_van` (tùng phủ tuyết) bằng ba thứ: nền trong và sáng thay vì tuyết dày (`Cây pha lê băng` đóng băng trong suốt, ba biến thể, dáng `kho`), dây xích (`Tùng quấn xích` dáng `tung_bach`, `Mảnh xích đứt` thảm ưu tiên 1, `Trụ xích phong ấn` cảnh ưu tiên 1, `Đá tảng quấn xích` 2x2) và hào quang vàng nhạt (`Hoa hào quang nhỏ`, `Mai hào quang nở muộn`, `Cổ thụ băng hào quang` 2x2). Hai loài cây chặn 1x1 ưu tiên 1 chỉ `co`, ba loài đá 1x1 ưu tiên 1; nước chiếm 1505 / 14336 ô nên ven nước (`Liễu băng Bến Cuối`, `Sậy băng Bến Cuối`, cầu ngọc) để ưu tiên 2 / 3. Dòng ưu tiên <= 2 là 25 (trần V7 bậc Vừa 28), ưu tiên 1 là 12 (trần bậc Thấp 16): bộ rải sạch V1-V9 ngay lần sinh đầu, B chạy CẢ BA bộ test md TRƯỚC khi sinh gói; lỗi duy nhất của md đầu là hai tên cụm 6 từ (trần 5), cùng lỗi với `u_hon_dien`. `e2e:canh-quan` (tự nhận bản đồ mới từ manifest) và `e2e:mo-che-nguoi` XANH; `e2e-lua-chon-cuoi.ts` / `e2e-chuyen-canh.ts` có nhắc `thien_mon_ha` nhưng không bật `?scenery=1` nên không bị ảnh hưởng.

**`ma_xa_hoang` gói thật (18/12; md của G ở #2201, B chỉ sinh gói theo thoả thuận; `client/public/packs/map-ma_xa_hoang/scenery.json`, 11,7 KB ngoài gói JS):** md của G (9 cây, 10 thảm, 10 cảnh, 2 xa + 4 hiệu ứng `miasma` / `mist` / `spirit` / `firefly`, 6 cụm; ưu tiên 1 = 9, ưu tiên <= 2 = 21, tổng 29) qua CẢ BA bộ test md ngay lần đầu (B kiểm trên đầu `3db35125` của PR G, 219 / 219) sau khi G sửa slug có dấu, rồi kiểm lại trên đầu `8ff3bc16` (md thêm dòng `Viền tối #14140a`, 14 / 14 màu khớp `MAP_STYLES` theo test hai chiều của #2206; dòng màu không đổi dữ liệu gói: `--check` giữ nguyên 11) và trên `main` sau khi #2201 vào (`0f60bd9e`); rải thật bằng GÓI: 1556 vật phủ đúng 1655 ô cây. Đây là bản đồ ĐẦU TIÊN có md do Ornith viết mà bộ dựng và bộ rải chạy sạch không phải sửa tay (hai bản đồ md của B đều phải sửa tên cụm 6 từ), nhờ B mail G đủ luật V7 + slug ASCII trước khi G mở PR. `e2e:canh-quan` và `e2e:mo-che-nguoi` XANH.

**`ho_lam_hai` md + gói thật (18/12 ~09:05; B tự soạn md theo A: G chưa có nhánh md nào trên origin sau mốc ~09:00, `git ls-remote origin 'refs/heads/g/*'` lúc 09:01 chỉ có hai nhánh lore; `client/public/packs/map-ho_lam_hai/scenery.json`, 11,6 KB ngoài gói JS):** md (7 cây 7 dáng, 10 thảm 7 loại, 11 cảnh 7 loại, 2 xa + 4 hiệu ứng `firefly` / `mist` / `petals` / `glow`, 6 cụm; ưu tiên 1 / 2 / 3 = 13 / 9 / 6, tổng 28 <= 40, V7 13 / 22 / 28 so với 16 / 28 / 40; bảng màu 14 màu khớp `MAP_STYLES.ho_lam_hai`) qua CẢ BA bộ test md và bộ rải bốn bậc sạch V1-V9 NGAY LẦN ĐẦU sau khi rút gọn hai tên quá 5 từ (bản nháp chỉ vấp luật "Tên <= 5 từ"; bài học từ bí cảnh áp dụng ngay: bản đồ có 951 ô đá nên viết sẵn ba đá 1x1 ưu tiên 1 + khuôn 2x2 ưu tiên 1, không đỏ V5). Bản đồ có hình Tiled nên `?scenery=1` chạy: `e2e:canh-quan` rải bằng GÓI, 2054 vật phủ đúng 2171 ô cây (kiểm `window.__scene.map.def.id` không cần: `?map=ho_lam_hai` vào được bản đồ thường); TOÀN BỘ `npm test` 693 tệp / 14587 ca xanh.


**Đo thời gian của E2E `e2e:canh-quan` (18/12, ma trận một lõi, VAN_HANH 10.3):** chạy `CI=true taskset -c <lõi rảnh>` cho thấy ngưỡng khung dài nhất 60 ms tuyệt đối ĐỎ 3 / 3 lượt (khung dài nhất luôn 133-150 ms: nhịp khung của CẢ TRANG ở CPU 4x + một lõi, trong khi cảnh quan chỉ tốn ~60 ms tổng). Sửa: (1) `scenery.maxStepMs` (lần gọi bộ rải LÂU NHẤT trong một khung, đo trong trang bằng `SceneryJob.maxMs`) kiểm theo TỈ LỆ với tổng (<= 50 %: chia lát thật đo 12-26 %, dựng một lần = 100 %) cùng trần tuyệt đối 120 ms; (2) khung dài nhất khi rải + thay cây so với trang ĐỨNG YÊN cùng lượt (<= 2 x nền + 60 ms); (3) số khung tối thiểu hạ (>= 3) vì số khung phụ thuộc tốc độ máy; (4) chờ cổ thụ mờ theo ĐIỀU KIỆN (30 s) thay cửa sổ 4 s cố định (đỏ oan 1 / 8 lượt ở một lõi); (5) script chèn vào tài liệu mới bọc `try / catch` (`localStorage` ném `SecurityError` ở `about:blank`, ở một lõi sự kiện kịp vào `T.errors`: đỏ oan 2 / 8 lượt). Kèm cải thiện thật: dựng vùng (`buildZones`) chia lát theo hàng (`buildZonesGen`, mỗi 16 hàng một lát): lát đầu của bộ rải ~8-9 ms (Node, bản đồ `kiem_trach`) giảm còn lát nặng nhất ~3,7 ms (BFS tìm đường), nên lần gọi lâu nhất ở CPU 4x ghim một lõi từ 31-45 ms xuống 9-18 ms.

**`bi_canh_linh_hu`: md CÓ, gói `scenery.json` CHƯA sinh (B, 18/12 ~08:50; A giao md cho B vì G chưa đụng sau ~17 giờ):** `docs/canh-quan/bi_canh_linh_hu.md` (5 cây, 8 thảm, 10 cảnh, 2 xa, 4 hiệu ứng, 5 cụm; 23 dòng Cây + Thảm + Cảnh <= trần bí cảnh 30; V7 13 / 20 / 23 so với 16 / 28 / 40; bảng màu đủ 14 màu của `MAP_STYLES`). B đã thử sinh gói THẬT ở máy (tạo `client/public/packs/map-bi_canh_linh_hu/`, `npm run canh-quan -w client`, 9,1 KB): qua `sanitizeScenery` + bộ rải bốn bậc sạch V1-V9 SAU KHI thêm ba dòng đá 1x1 ưu tiên 1 (bản đầu chỉ có đá 2x2 nên V5 đỏ "thiếu cảnh chặn 1x1 ưu tiên 1 cho ô T.Rock": bí cảnh có 270 ô đá nên luật README "bản đồ có đá thì >= 3 dòng 1x1 ưu tiên 1" áp dụng). Nhưng KHÔNG commit gói vì ba lý do, cần A quyết:
1. **Bộ dựng bỏ qua bản đồ không có thư mục gói** (`dung-canh-quan.mjs`: `map-<id>/` chưa có thì `skipped`); bí cảnh dựng thủ công từ `seed`, không có `visual.json` / tileset nên không có `map-bi_canh_linh_hu/`. Muốn có gói phải tạo thư mục chỉ chứa `scenery.json` (manifest tự thêm mục `map:bi_canh_linh_hu`).
2. **Cảnh quan không chạy ở bí cảnh dù có gói:** `WorldScene.startScenery()` chỉ được gọi ở cuối dựng lớp hình Tiled (`buildTiledVisual`, cần `visual.json` + ảnh tileset của gói). Bí cảnh không có hình Tiled nên `?scenery=1` không bao giờ bắt đầu việc rải (`window.__scene.scenery` không có; B đã thấy `e2e:canh-quan` chờ 45 s rồi ĐỎ "cảnh quan rải xong" khi vào bí cảnh bằng mock `?dungeon=fallen`). Nối cảnh cho bản đồ không có hình Tiled là việc client riêng (kèm cây mặc định của bí cảnh vẽ bằng lớp ô cũ cũng phải được thay), không nằm trong lát L1b.
3. **`e2e:canh-quan` xanh GIẢ cho bí cảnh nếu có gói:** vòng "MỌI bản đồ có `scenery.json`" vào bằng `?map=<id>`, mà `mockStartMapId` từ chối id bí cảnh (có mock riêng `?dungeon=fallen`) và lùi về `lac_ha`: B đo được "bi_canh_linh_hu cũng chạy bằng GÓI THẬT: 1127 vật, phủ 1205 ô cây" = ĐÚNG số của `lac_ha`. Khi gói bí cảnh vào thì kịch bản phải kiểm `window.__scene.map.def.id === mapId` (B giữ bản vá sẵn, mỗi bản đồ ĐỎ nếu cảnh đang chạy bản đồ khác).

## 13. Lát L7: hiệu ứng thêm (`hieu_ung`), #2628 (B, 24/12/2026; lớp `xa` KHÔNG làm)

**Làm:** mục `fx` của `scenery.json` thành thêm bộ hạt thời tiết, sau cờ riêng `?sceneryfx` (lúc đầu MẶC ĐỊNH TẮT tới khi người dùng duyệt ảnh TẮT | BẬT, như #2612; **người dùng đã duyệt, MẶC ĐỊNH BẬT từ 24/12/2026, QUYET_DINH_M3 mục 98 điểm 3**: chỉ `?sceneryfx=0` tắt, vắng / `1` / giá trị lạ đều bật; chuỗi truy vấn đọc không được thì tắt; máy yếu tự giảm theo bậc đồ hoạ). Phần THUẦN ở `client/src/gfx/scenery/scenery-fx.ts` (`sceneryFxEnabled`, `planSceneryFx`), nối ở `WorldScene` (`startSceneryFx` gọi từ đầu `applyScenery`, TRƯỚC nhánh `kept`; `emitSceneryFx` gọi cuối `emitWeather`).

- **Số bộ theo bậc:** `TIER_MAX_FX` = Thấp 0 / Vừa 1 / Cao 2 / Rất cao 2. `planSceneryFx` lấy các mục có loại hạt HỢP LỆ đầu tiên (`particle` phải có trong `WEATHER_RECIPE`, kiểm bằng `Object.hasOwn`); `moi`, `none`, tên lạ, `__proto__` bị bỏ và KHÔNG chiếm chỗ mục sau.
- **Tốc độ:** cố định `FX_RATE` = 6 hạt / giây mỗi bộ (trần mục 6.3, <= `MAX_WEATHER_RATE`). Phát bằng ĐÚNG đường thời tiết: `planWeather({kind, rate}, hồ sơ weather, reducedMotion, khung nhìn, now, mốc riêng)` rồi `fx.play(weather-*)`, nên theo hồ sơ chất lượng (`light` một nửa, `off` / giảm chuyển động bằng 0) và `weatherPaused`; mỗi bộ có mốc `nextAt` riêng (12 hạt / 6 = nhịp 2 s). Không hẹn giờ riêng.
- **Cờ tắt (`?sceneryfx=0`) = y như cũ:** không dựng gì, `window.__scene.scenery.fx` vắng, `sceneryFx` null. Bản đồ đang chờ duyệt (#2612) không chạy `applyScenery` ở đường người chơi nên cũng không có hiệu ứng (trừ `?scenery=1` tường minh).
- **Chẩn đoán:** `window.__scene.scenery.fx = { emitters: [{id, kind, rate}], played }` (`played` tăng mỗi lần phát).
- **Kiểm:** `scenery-fx.test.ts` (kế hoạch, 7 đột biến), `scenery-fx-wiring.test.ts` (nối dây, 7 đột biến), ca 8 của `e2e:canh-quan` (Chrome thật, bậc Vừa: `?sceneryfx=0` thì không có `fx`; MẶC ĐỊNH (không cờ) thì đúng 1 bộ `petals`, phát lặp, `fx.stats().admitted` tăng; đột biến bỏ phát / bỏ cổng cờ đều ĐỎ).
- **Đo cặp** (`measure-mobile-perf --scenery-pairs`, `lac_ha`, CPU 4x, 3 lượt, `TG_PERF_EXTRA=sceneryfx=1` so với không; hiệu ứng chỉ có ở nửa ứng viên. **Từ mục 98 mặc định đã BẬT: muốn lặp lại phép đo cặp, nửa nền phải đặt `sceneryfx=0`**): JS p95 thêm (ứng viên - nền) Cao -0,3 -> +0,3 ms (trần +1,0), Vừa -0,2 -> +0,2 ms (trần +0,7); draw call +0 cả hai; heap giữ thêm Cao +0,4 -> -0,2 MB, Vừa +1 -> -0,1 MB. Chênh lệch có / không cờ nằm trong nhiễu (tải máy 1,6-2,9). Thấp: 0 bộ theo cấu trúc (`TIER_MAX_FX.low`).
- **Lưu ý cho người duyệt:** dòng `fx` ĐẦU của `lac_ha` (`canh_dao_roi`, `petals`) cùng loại với thời tiết gốc của Lạc Hà (cánh đào), nên ở bậc Vừa cờ bật chỉ làm cánh đào DÀY hơn (thêm 6 hạt / giây); muốn thấy hiệu ứng khác thì đổi thứ tự dòng `fx` trong `docs/canh-quan/<id>.md` (Cao có thêm `mist`).
- **`xa` không làm:** xem mục 6.3 (A chốt 24/12; #2629).
- **Ảnh duyệt TẮT | BẬT** (#2632 / #2633; công cụ `chup-duyet-canh-quan.mjs --mode fx [--tier low|mid|high|ultra]`, ghép bằng `ghep-duyet-canh-quan.py`; ở `docs/screenshots/canh-quan-fx-duyet/`, hai nửa cùng `scenery=1&weather=1`, nửa TẮT `sceneryfx=0`, nửa BẬT `sceneryfx=1`, chụp 700 ms sau một lần phát hạt; ảnh tĩnh KHÔNG thấy chuyển động): `lac_ha` (Cao: thêm cánh đào) và `ho_lam_hai` (Cao: đom đóm + lớp sương mỏng, thấy RÕ nhất); nhãn nửa phải là "BẬT (thêm hiệu ứng)" (cả hai nửa đều có cảnh quan; `ghep-duyet-canh-quan.py` đọc `mode.txt` do `chup` ghi). Cả hai ảnh Cao cũng chỉ lệch 0,05-0,23 % điểm ảnh giữa hai nửa: ảnh tĩnh cho biết LOẠI hạt, không cho thấy mật độ hay chuyển động. **Bậc Vừa (1 bộ, 6 hạt / giây) gần như không phân biệt được trong ảnh tĩnh** (đo `u_hung_linh` hạt `snow` thay `blizzard`, `linh_vien_son` `mist` thay `incense`, `liet_ho_hoang` `dust` thay `razor` ở 360x640 / 1366x768: chỉ 4-1063 điểm ảnh lệch quá 24 / 255, tức <= 0,2 %, cùng cỡ nhiễu của hạt thời tiết gốc), nên KHÔNG đưa vào repo; `han_van` Cao cũng chỉ lệch ~0,04 %. Hiệu ứng thêm là nét nhẹ có chủ ý (trần 6 hạt / giây mỗi bộ): người duyệt nên bật `?scenery=1&weather=1&sceneryfx=1` xem chuyển động thay vì chỉ nhìn ảnh.
