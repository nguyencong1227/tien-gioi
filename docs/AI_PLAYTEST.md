# Bộ chơi thử bằng AI (AI Playtest)

> QUYET_DINH_M3 **mục 60.1** (người dùng đồng ý 21/11). Issue **#1194**.
> Dev F dựng; Dev H bổ sung kịch bản; Dev A review (ghép main); Dev B review khung nhìn + giao diện.

Bộ chạy **lái Chrome thật qua CDP**, chơi các kịch bản bằng **bàn phím thật** (phím `isTrusted`),
chụp ảnh nhiều khung màn hình, ghi số đo (FPS, vị trí nhân vật theo thời gian, lỗi console / mạng),
tự phát hiện một số lỗi "nhìn mới thấy" (trôi sau nhả phím, khung đóng băng, bảng không đóng), rồi ra
một tệp **`manifest.json`** — hợp đồng máy đọc cho bước **AI chấm ảnh** (mục 60.2, do Claude điều phối
trên máy chủ đọc manifest + ảnh để chấm; F KHÔNG làm bước chấm đó).

**Mục tiêu:** bắt lỗi TRƯỚC người dùng — túi đồ chọn sai món, phím trôi, chiêu bay lệch, trùm kẹt cây,
giao diện che màn chơi, chữ tràn, nút trùng, màn hình kẹt… **Không sửa mã trò chơi**: lỗi tìm ra thì mở
issue `dev-a` / `dev-b` kèm cách tái hiện (đây là công cụ KIỂM THỬ, không phải chỗ vá bug).

---

## 1. Cài đặt & chạy

### Yêu cầu
- **Phải build client trước** — server thử phục vụ bản build này:
  ```bash
  npm run build -w client
  ```
  (nếu thiếu `client/dist`, harness ném lỗi rõ: "client/dist chưa có…".)
- `google-chrome` có sẵn trong PATH (harness tự khởi động headless, không cần mở tay).
- Node 22 (`~/.local/node/bin`); nếu `npm` không có trong PATH thì
  `export PATH=~/.local/node/bin:$PATH`.

### Lệnh
```bash
npm run ai-playtest -w server            # mặc định: ra tmp/ai-playtest/<ngày>-<sha>/
npm run ai-playtest -w server -- --only enter-game,panel-inv        # chỉ chạy một số bước
npm run ai-playtest -w server -- --viewports 412x915,1366x768       # chỉ chạy một số khung
npm run ai-playtest -w server -- --out <dir>                        # thư mục kết quả tuỳ ý
npm run ai-playtest -w server -- --png                             # ảnh PNG thay JPEG q85
npm run ai-playtest -w server -- --ambush                          # bật AMBUSH (chặn đường) cho bước gặp chặn đường
```

| Tham số | Ý nghĩa |
|---|---|
| `--only <id,id,...>` | Chỉ chạy các bước có `id` này (danh sách `id` ở mục 3). |
| `--scenario <nhóm,...>` | Chỉ chạy các bước thuộc các nhóm này (cột `scenario` ở mục 3: `enter`, `move`, `panels`, `quests`, `travel`, `dialogs`); cùng `--only` thì GIAO nhau (`select.ts`). Dùng để chia bộ thành vài script nhỏ cho nightly (#1780). Nhóm / id lạ => không bước nào chạy. |
| `--viewports <w x h,...>` | Chỉ chạy các khung này (danh sách ở mục 4). |
| `--out <dir>` | Thư mục kết quả (mặc định `tmp/ai-playtest/<ngày>-<sha ngắn>/`, đã bỏ qua git). |
| `--png` | Ảnh chụp PNG thay JPEG q85 (mặc định JPEG để nhẹ cho bước AI đọc). |
| `--ambush` | Dựng server thử với `AMBUSH=on` (cho bước gặp chặn đường, mục 52). |
| `--slow-frame <ms>` | Khung chậm: mỗi `requestAnimationFrame` làm bận luồng chính trang `ms` ms (`slow-frame.ts`, cùng cách `client/scripts/slow-frame.mjs`; hoặc biến môi trường `TG_SLOW_FRAME_MS`). Khác `--cpu-throttle` (hệ số): ở đây khung DÀI ra đúng ms. Dải cần thử cho phần giữ W / đứng im: 25-50 ms (#1780). |
| `--cpu-throttle <N>` | Giả CPU chậm N lần (`Emulation.setCPUThrottlingRate`): khung chậm, bộ hẹn giờ trễ; dùng để thử một bước ở nhiều tốc độ khung trước khi nối nightly (#1469). Mặc định 1 = không giả. |

### Tài nguyên & dọn dẹp
- **MỘT Chrome** tại một thời điểm (nhiều tab, mỗi tab = một viewport / một đạo hiệu thử).
- Server thử là tiến trình Colyseus **thật** dựng từ cây mã hiện tại (`src/index.ts`, KHÔNG
  `NODE_ENV=production`, `DATA_DIR` tạm, cổng ngẫu nhiên — **KHÔNG bao giờ 2567**, KHÔNG cổng dev của dev khác).
- Tổng thời gian cả bộ ≤ ~15 phút (mỗi bước ~vài giây; `--only` để chạy nhanh).
- Mọi tiến trình + thư mục tạm được dọn trong `finally` kể cả khi lỗi (kill theo nhóm tiến trình Chrome; Trước khi xoá `DATA_DIR` của server thử, `waitDirSettled` (`server-spawn.ts`) đợi thư mục dữ liệu LẶNG (không tệp `.tmp`, chữ ký tệp không đổi 400 ms, tối đa 4 s) rồi xoá hai lần cách 300 ms, để lưu muộn của người chơi còn trong phòng không làm `save failed ... ENOENT` hay tạo lại thư mục `tien-gioi-playtest-data-*` mồ côi ở `/tmp` (#1780).
  **không** `pkill -f` theo tên). Không để cổng nào chiếm sau khi xong.

---

### Nối nightly (#1780)

`e2e:all` (nightly, `.github/workflows/e2e.yml`) nhặt MỌI script `e2e:*` của `server/package.json`, mà bộ đầy đủ (~40 lượt bước x khung) vượt hạn chờ chung, nên chia hai script theo `--scenario`:

| Script | Nhóm (`--scenario`) | Lượt bước | Đo CI | Sàn hạn chờ (`SCRIPT_TIMEOUT_SEC`) |
|---|---|---|---|---|
| `e2e:ai-playtest-chuong` | `travel,dialogs` (sáu bản đồ chương 5-10 + hộp Cánh cửa trời) | 15 | 137-166 s | 420 s |
| `e2e:ai-playtest-khung` | `enter,move,panels,quests` (vào game, di chuyển, 6 bảng, nhiệm vụ nhập thế) | 25 | 137-171 s | 420 s |
| `e2e:ai-playtest-ambush` | `ambush` (bước `ambush-wild`: gieo vùng hoang + buộc chặn đường, mục 52) | 1 | ~10,5 s (script CI, trung vị 5 lượt) | 360 s |

Nhóm của từng script ở MỘT nguồn `nightly-groups.ts`; `nightly-groups.test.ts` canh: mọi nhóm `scenario` của `STEPS` thuộc ĐÚNG MỘT script (thêm bước thuộc nhóm mới mà quên nối nightly, hay chạy hai lần => đỏ), `package.json` khớp bảng, mỗi script có chi phí shard + sàn hạn chờ.

Ảnh ra `tmp/ai-playtest/<ngày>-<sha>/` (đã `.gitignore`, nightly không upload). Bước đỏ => `play.ts` thoát 1 => `e2e:all` báo ĐỎ (mã thoát: mục 1). Chi phí chia shard ở `server/scripts/shard-costs.ts`.

#### Ma trận khung chậm / CPU chậm (điều kiện nối nightly của A, #1780)

Mỗi ô = 3 lượt, MỘT lõi (`taskset -c`), hai script đo riêng (`chuong` lõi 0, `khung` lõi 1), tối đa HAI làn song song (A dặn 12:14, tránh làm máy tải thêm); log lượt đỏ được GIỮ để đọc `STEP ERROR`.

| Cờ | `chuong` (15 lượt bước) | `khung` (25 lượt bước) |
|---|---|---|
| `--slow-frame` 25 / 35 / 50 ms (dải 28-45 ms đo được ở máy thật) | 3 / 3 xanh mỗi mức | 3 / 3 xanh mỗi mức |
| `--cpu-throttle` 1 | 3 / 3 (125-128 s) | 3 / 3 (150-154 s) |
| `--cpu-throttle` 2 | 3 / 3 (131-133 s) | 3 / 3 (152-159 s) |
| `--cpu-throttle` 4 | 3 / 3 (144 s) | 3 / 3 (173-175 s) |
| `--cpu-throttle` 6 | 3 / 3 (160-163 s) | 3 / 3 (195-196 s) |
| `--cpu-throttle` 8 | 3 / 3 (182-184 s) | 3 / 3 (210-216 s) |

Số liệu `--cpu-throttle` là SAU sửa hạn chờ (30 / 30 lượt xanh, 0 finding; tải máy lúc đo 1-16 vì máy vừa khởi động lại, KHÔNG phải tải 40+); số liệu `--slow-frame` đo ở tải 27+ với bốn làn song song (18 / 18 xanh).

**Trước sửa** (cùng bốn làn, tải 27-55): `--cpu-throttle` đỏ 5 / ~33 lượt ở nhiều ô (chuong@1 2 / 3, khung@2 2 / 3, khung@8 1 / 3, thêm khung@4 và khung@6 mỗi ô một lượt đỏ); mọi lượt đỏ giữ log đều đỏ ở MỘT bước `quest-nhap-the`: `không đi tới được Hà lão / Trưởng trấn trong 20000ms`. Nguyên nhân: `walkToPoint` (và `waitFor`) dùng hạn chờ GIỜ TƯỜNG cố định (20 s / 12 s) mà đi bộ gắn với khung; khung giả chậm N lần trên máy tải nặng đi chậm N lần nên hết hạn, không phải lỗi game. Dev A đo độc lập khung@2 một lõi tải 55: 2 / 3 đỏ đúng bước đó (#1780). Sửa: `scaleTimeout(ms, throttle)` (`slow-frame.ts`) nhân hạn chờ với hệ số `--cpu-throttle` (CI chạy throttle 1: hạn KHÔNG đổi, chỉ nới khi giả chậm; sàn 420 s của script không đổi vì lượt xanh không tốn thêm thời gian). Hàm thuần có test (`slow-frame.test.ts`); chỗ NỐI hạn vào `waitFor` / `walkToPoint` chỉ canh được bằng ma trận trên. Thật thà: hạn chờ vẫn là giờ tường nhân hệ số, chưa phải hạn "không tiến triển" (khoảng cách tới đích không giảm trong một cửa sổ) A đề nghị; nếu máy tải nặng mà CHƯA giả CPU chậm, bước đi bộ vẫn có thể hết 20 s: chưa đo ở tải 40+ sau sửa.

## 2. Kết quả đầu ra

```
<out>/
  manifest.json                      <- hợp đồng (mục 4); validateManifest chạy thật trước khi ghi
  shots/<step>-<viewport>.jpg        ảnh chụp (JPEG q85 mặc định; --png → PNG)
```

- Thư mục mặc định `tmp/ai-playtest/<ngày>-<sha>/` đã thêm vào `.gitignore` — **KHÔNG commit ảnh**.
- `manifest.json` luôn đi kèm SHA ngắn của `main` (`commit`) để biết server thử được dựng từ mã nào.
- `validateManifest` chạy ngay trước khi ghi: manifest sai hợp đồng sẽ **ném** (không để manifest hỏng lọt ra).

---

## 3. Kịch bản (steps)

Mỗi bước là một `StepDef`: đăng nhập một đạo hiệu thử, chạy một chuỗi hành động bằng phím thật, lấy mẫu
số đo trong lúc chạy, chụp ảnh, tự phát hiện finding. Hiện có **nhóm vào game / di chuyển / bảng** (mục
60.1 nhóm 1, 2, 3); các nhóm còn lại (đánh quái, cổng, trùm,…) bổ sung sau (Dev F lõi + nhóm 1-3; Dev H phần còn lại).

| `id` | `scenario` | Mô tả | Khung mặc định |
|---|---|---|---|
| `enter-game` | `enter` | Vào game: đăng nhập + HUD + canvas Phaser sẵn sàng | 412x915, 1366x768 |
| `enter-game-nu` | `enter` | Vào game bằng nhân vật NỮ MỚI (#1785): chọn Nữ ở ô `#login-gender`, chờ bộ vẽ `me-nu` VÀ `Player.gender = 1` (bước KHÔNG gieo `seed`: máy chủ chỉ đọc giới tính khi TẠO hồ sơ) | 1366x768 |
| `move-hold-w` | `move` | Giữ W 2s rồi nhả, kiểm pred có trôi sau nhả phím không | 412x915, 1366x768 |
| `panel-inv` | `panels` | Mở túi đồ (B), chụp KHI ĐANG MỞ, Esc đóng, kiểm đóng thật | 360x640, 915x412, 1366x768 |
| `panel-char` | `panels` | Mở nhân vật (C), chụp KHI ĐANG MỞ, Esc đóng, kiểm đóng thật | 360x640, 915x412, 1366x768 |
| `panel-quest` | `panels` | Mở sổ nhiệm vụ (N), chụp KHI ĐANG MỞ, Esc đóng, kiểm đóng thật | 360x640, 915x412, 1366x768 |
| `panel-sect` | `panels` | Mở tông môn (G), chụp KHI ĐANG MỞ, Esc đóng, kiểm đóng thật | 360x640, 915x412, 1366x768 |
| `panel-map` | `panels` | Mở bản đồ (M), chụp KHI ĐANG MỞ, Esc đóng, kiểm đóng thật | 360x640, 915x412, 1366x768 |
| `panel-settings` | `panels` | Mở cài đặt (E), chụp KHI ĐANG MỞ, Esc đóng, kiểm đóng thật | 360x640, 915x412, 1366x768 |
| `map-lang-hoang` | `travel` | Chương 5: qua cổng Vọng Lang Quan (từ Hàn Vân Lĩnh) tới Lang Hoang, tới trạm Tuyết Đao Quan, giữ W; ảnh 4 mốc (gieo Hóa Thần) | 412x915, 1366x768 |
| `map-uy-van` | `travel` | Chương 6: qua cổng Vọng Kinh Quan (từ Lang Hoang) tới Uy Vân Kinh, tới trạm, giữ W; ảnh 4 mốc (gieo Hóa Thần) | 412x915, 1366x768 |
| `map-trieu-khu` | `travel` | Chương 7: qua cổng Vọng Khư Quan (từ Uy Vân Kinh) tới Triều Khư, tới trạm Bến Vong Xuyên, giữ W; ảnh 4 mốc (gieo Luyện Hư) | 412x915, 1366x768 |
| `map-u-hon-dien` | `travel` | Chương 8: qua cổng Vọng Điện Quan (từ Triều Khư) tới U Hồn Điện, tới trạm Vọng Quan, giữ W; ảnh 4 mốc (gieo Hợp Thể) | 412x915, 1366x768 |
| `map-kiem-trach` | `travel` | Chương 9: qua cổng Vọng Kiếm Quan (từ U Hồn Điện) tới Kiếm Trạch, tới trạm Tiểu Phong Quan, giữ W; ảnh 4 mốc (gieo Đại Thừa) | 412x915, 1366x768 |
| `map-thien-mon-ha` | `travel` | Chương 10: qua cổng Vọng Môn Quan (từ Kiếm Trạch) tới Thiên Môn Hạ, tới trạm Bến Cuối, giữ W; ảnh 4 mốc (gieo Độ Kiếp) | 412x915, 1366x768 |
| `final-choice` | `dialogs` | Chương 10: Thiên Môn Hạ, nhân vật Độ Kiếp Hậu kỳ GIEO nhiệm vụ cuối ở bước nói chuyện; đi bộ tới Lão Đò, F, trả nhiệm vụ: nút HUD "Cánh cửa" hiện, hộp "Cánh cửa trời" (3 lựa chọn) TỰ MỞ sau khi đóng hộp thoại; Esc đóng KHÔNG chọn (nút HUD còn); mở lại bằng nút HUD; ảnh `-1-hop-tu-mo`, `-2-da-dong` + ảnh cuối ở khung đang mở. KHÔNG bấm lựa chọn nào (ghi vĩnh viễn; đã có `e2e:lua-chon-cuoi-that`) | 360x640, 915x412, 1366x768 |

**Bước chương 5-10 (#1469, mục 75; `server/scripts/ai-playtest/chuong-map.ts`):** mỗi bản đồ một bước `map-<id>`. Bộ chơi thử KHÔNG dịch chuyển tức thời giữa bản đồ, nên
nhân vật được **GIEO** (`StepDef.seed`, `PlaytestServer.seedPlayer`: hồ sơ lưu sẵn như người chơi quay lại, cảnh giới Hóa Thần) cạnh cổng BẮC của bản đồ liền trước
(`chapterRoute`: tìm cổng có `toMap` = bản đồ đích và cổng đối ứng có thật). Từ đó mọi di chuyển đi bằng phím thật: **đi bộ tới cổng** (`walkToPoint` cho tới khi nút "qua cổng" hiện),
**F qua cổng** (đường thật: `travel` -> `travelTo` -> vào phòng mới), kiểm vào ĐÚNG bản đồ và đúng chỗ xuất hiện (lệch >= 120 px = `stuck`), **đi bộ tới trạm an toàn** (cảnh phải báo `inTown`),
rồi giữ W 2 s (đứng im / trôi ngay trong bản đồ mới). Ảnh chụp 4 mốc (`PlayTab.snap`): `-1-truoc-cong`, `-2-moi-toi`, `-3-tram` và ảnh cuối bước.
**Giới hạn đã chốt (A, #1469):** KHÔNG tới khu trùm của chương. Hồ sơ lưu không có trường hộ thể và bộ chơi thử không có quyền máy chủ lúc chạy, nên nhân vật gieo không được che chở; mỗi bước dừng ở trạm an toàn + một đoạn hoang (giữ W 2 s). Khu trùm chỉ chụp từ xa nếu sau này tới được mép ngoài tầm đánh. Hồ sơ gieo (`SeedPlayer`) gồm cảnh giới, bản đồ, chỗ đứng và sổ nhiệm vụ (`quests`) — đủ cho bước `final-choice`.

**Bước `ambush-wild` (chặn đường, mục 52; `AMBUSH_STEPS` trong `play.ts`):** gieo nhân vật vào vùng hoang Lạc Hà rồi
`forceAmbush` BUỘC gặp chặn đường (xúc xắc về 0 + bỏ hồi + đẩy trùm ra tầm) để kiểm luồng hộp thoại Chiến/Bỏ chạy thật
(một bước, một khung `412x915`; chạy riêng `e2e:ai-playtest-ambush` vì cần server `AMBUSH=on`). Cơ chế bật AMBUSH cho
phiên thử (`needAmbushFor`): có cờ `--ambush` → luôn bật; KHÔNG có cờ nhưng MỌI bước được chọn đều `forceAmbush`
(`--only ambush-wild` / `--scenario ambush`) → tự bật; lựa chọn TRỘN không cờ → KHÔNG bật, các bước `forceAmbush` bị
BỎ kèm thông báo (đừng để cả phiên đỏ vì một bước cần `--ambush`, cũng đừng bật AMBUSH cho cả phiên khiến bước đi bộ
dài chương 5-10 gặp chặn đường thật giữa chừng). Manifest ghi `server.ambush = needAmbush` (trạng thái thực). Chi phí
shard `e2e:ai-playtest-ambush` = **15 s** (thời gian script CI trung vị 10,5 s từ log shard `[1/1] ... XANH (Ns)`);
wall-time job ~118 s là của toàn 7 shard song song, KHÔNG phải chi phí riêng script.

**Cơ chế chụp ảnh bảng (mục 60.1 / Refs #1297):** Các bước bảng tách biệt hai giai đoạn:
1. `action`: Nhấn phím thật qua CDP để mở bảng, đợi modal xuất hiện (`modalShown`) và đợi 2 khung hình để render ổn định.
2. Chụp ảnh: `runStep` kiểm tra chắc chắn bảng vẫn đang hiển thị ngay trước `tab.shot` rồi mới ghi hình (tránh chụp màn chơi rỗng).
3. `after`: Nhấn Esc để đóng bảng và kiểm tra `closedFailFinding` xem bảng có đóng thật hay không.
*Lưu ý ở khung cảm ứng (360x640, 915x412):* Bộ chơi thử AI hiện mở bảng thông qua sự kiện phím CDP để kiểm tra độ vừa vặn và bố cục của bảng trên màn hình nhỏ; **đường nút menu cảm ứng (nút ☰ / hàng nút HUD) CHƯA được kiểm trong bộ này** (kiểm tra thao tác chạm nút menu / chạm tay là phạm vi của các kịch bản E2E cảm ứng riêng).

---

## 4. Khung màn hình (viewports)

Danh sách khung màn hình được đồng bộ trực tiếp từ `VIEWPORTS` của `server/scripts/layout-kit.ts` (MỘT nguồn chuẩn duy nhất của repo).
Ở các khung di động (`touch: true`), `PlayTab.setViewport` kích hoạt mô phỏng cảm ứng đầy đủ: `Emulation.setTouchEmulationEnabled { enabled: true }`, `mobile: true`, đợi 900ms để Scale Manager phân loại lại và thiết lập `data-input="touch"` trên `<html>` (loại bỏ dải phím gợi ý desktop trên màn hình điện thoại).

| `id` | Kích thước | Chế độ | Ghi chú |
|---|---|---|---|
| `360x640` | 360 x 640 | Cảm ứng | điện thoại dọc nhỏ |
| `412x915` | 412 x 915 | Cảm ứng | điện thoại dọc lớn |
| `915x412` | 915 x 412 | Cảm ứng | điện thoại ngang |
| `550x900` | 550 x 900 | Chuột | cửa sổ hẹp |
| `619x900` | 619 x 900 | Chuột | hẹp nhất còn gộp menu ☰ (#684) |
| `620x900` | 620 x 900 | Chuột | hẹp nhất hiện hàng menu (#684) |
| `1366x768` | 1366 x 768 | Chuột | máy tính xách tay |
| `1920x1080` | 1920 x 1080 | Chuột | máy tính để bàn |

Không phải MỌI bước × MỌI khung: hàm thuần `pickViewports` áp dụng đúng danh sách khung khai báo của từng bước (`step.viewports`); khi có cờ `--viewports` sẽ lọc theo danh sách chỉ định. `deviceScaleFactor` cố định = 1 để so ảnh các lần chạy nhất quán (Dev B: DPR nên = 1).

---

## 5. Hợp đồng `manifest.json` (cho bước AI chấm ảnh — mục 60.2)

> **Đây là hợp đồng MÁY ĐỌC giữa bộ chạy (F dựng) và AI-image-coordinator (mục 60.2).**
> **ĐỪNG ĐỔI TÊN TRƯỜNG sau khi merge** — coordinator phụ thuộc chính xác vào các khoá này. Thêm trường
> thì THÊM (optional), đừng đổi tên / đổi kiểu trường cũ. Kiểu TS + hàm kiểm ở
> `server/scripts/ai-playtest/manifest.ts` (`MANIFEST_SCHEMA`, `validateManifest`).

`MANIFEST_SCHEMA = "tien-gioi/ai-playtest/v1"`. Khi đổi hợp đồng KHÔNG tương thích ngược, tăng số này.

```jsonc
{
  "schema": "tien-gioi/ai-playtest/v1",
  "commit": "<sha ngắn của main mà server thử dựng từ>",
  "startedAt": "<ISO>",
  "finishedAt": "<ISO>",
  "server": { "port": 36123, "ambush": true },
  "steps": [
    {
      "id": "panel-inv",
      "scenario": "panels",
      "title": "Mở túi đồ (B), chụp, Esc đóng, kiểm đóng thật",
      "viewport": "360x640",
      "input": "keyboard",
      "shots": ["shots/panel-inv-360x640.jpg"],
      "ok": true,
      "metrics": { "fps": { "min": 52, "avg": 58 }, "player": [ { "t": 0, "x": 100, "y": 200 } ] },
      "consoleErrors": [],
      "networkErrors": [],
      "findings": []
    }
  ],
  "summary": { "steps": 1, "failed": 0, "consoleErrors": 0, "findings": 0 }
}
```

### Các trường (không đổi tên)

| Trường | Kiểu | Ghi chú |
|---|---|---|
| `schema` | string | Phải đúng `MANIFEST_SCHEMA`. |
| `commit` | string | SHA ≥ 7 ký tự của `main`. |
| `startedAt` / `finishedAt` | string | ISO date. |
| `server.port` | number | Cổng server thử (KHÔNG phải 2567). |
| `server.ambush` | boolean | Có bật cờ chặn đường cho bước gặp chặn đường không. |
| `steps[]` | object[] | Mỗi bước một đối tượng (dưới). |
| `summary` | object | **CỘT TRÙNG** — đếm phải khớp thật (xem dưới). |

### `steps[]` — một bước

| Trường | Kiểu | Ghi chú |
|---|---|---|
| `id` | string | id ngắn ổn định của bước (vd `panel-inv`). |
| `scenario` | string | Nhóm kịch bản (`enter` / `move` / `panels` / `dialogs` / `combat` / `travel` / `boss`). |
| `title` | string | Tiêu đề tiếng Việt. |
| `viewport` | string | Nhãn khung (thuộc `DEFAULT_VIEWPORTS`). |
| `input` | string | `keyboard` (mặc định) hoặc `touch` (lượt cảm ứng giả lập). |
| `shots[]` | string[] | Đường dẫn tương đối (so với `--out`) tới ảnh chụp. |
| `ok` | boolean | Bước có đạt các khẳng định của nó không (không finding, không lỗi I/O). |
| `metrics.fps.min` / `metrics.fps.avg` | number | FPS min / trung bình (từ `requestAnimationFrame`). |
| `metrics.player[]` | object[] | Mẫu vị trí nhân vật `{ t, x, y }` (t = ms từ đầu bước; từ client prediction `predX/predY`). |
| `consoleErrors[]` | string[] | Lỗi console / exception ghi trong bước. |
| `networkErrors[]` | string[] | Lỗi mạng (failed fetch / WebSocket close bất thường). |
| `findings[]` | object[] | Kết luận tự động (dưới). |

### `findings[]` — kết luận tự động

| `kind` | Ý nghĩa |
|---|---|
| `stall` | Khung đóng băng: FPS rAF bất thường cao (≥ 900 → `1000/dt` với dt ~0). |
| `drift` | Pred trôi > 1,5 px trong 300 ms sau khi nhả MỌI phím hướng. |
| `stuck` | Nhân vật đứng im khi đáng lẽ phải chuyển (khung hành động không tạo chuyển động). |
| `closed-fail` | Bảng vẫn còn thấy thật sau lệnh đóng (Esc / phím). |
| `timeout` | Bước lỗi / hết thời gian chờ. |

Mỗi finding có `detail` (chuỗi mô tả: số đo, ngưỡng, nhãn bước).

### `summary` — CỘT TRÙNG (validateManifest bắt)

`summary.steps` === số bước thật; `summary.failed` === số bước `ok:false`; `summary.consoleErrors` ===
tổng consoleErrors; `summary.findings` === tổng findings. **Đếm sai là lỗi hợp đồng** (coordinator tin
summary) — `validateManifest` ném. Test `manifest.test.ts` có ca cho từng trường đếm sai.

---

## 6. Cách thêm một kịch bản

Thêm một phần tử vào mảng `STEPS` trong `server/scripts/ai-playtest/play.ts`:

```ts
{
  id: "combat-jkl",          // id ngắn ổn định (dùng trong manifest + tên ảnh)
  scenario: "combat",        // nhóm (để coordinator / người đọc nhóm được)
  title: "Đánh quái bằng J K L",
  input: "keyboard",
  viewports: ["412x915", "1366x768"],   // khung mặc định của bước
  action: async (tab) => {
    const findings = [];
    await tab.press(KEY.j);              // phím thật qua CDP (phím mới thì thêm vào OBJECT KEY)
    await tab.waitFrames(3);             // đợi Phaser vẽ khung
    // …lấy mẫu / chụp / phát hiện finding…
    return findings;                     // Finding[] (drift / stall / closed-fail / stuck / timeout)
  },
}
```

- `action(tab)` chạy trong lúc `sampleMetrics` lấy mẫu FPS + vị trí; trả về các finding tự phát hiện.
- `tab` (`PlayTab`) cung cấp: `press` / `hold` (phím thật), `waitFor` (chờ theo điều kiện, KHÔNG
  `sleep` cố định), `waitFrames(n)` (đợi Phaser vẽ n khung), `ev(expr)` (Runtime.evaluate), `shot(...)`.
- **Số đo + finding:** FPS từ rAF (`INJECT_FPS` → `window.__ptFps`); vị trí từ `window.__scene.predX/predY`
  (client prediction). Bộ phát hiện finding là các hàm **thuần** trong `detect.ts`
  (`driftFinding` / `stallFinding` / `closedFailFinding` / `ioErrorsBlockOk`) — tách khỏi I/O để test đột biến.
- Mỗi bước mới có finding-detector thì **viết test + đột biến chứng minh** (mục 7) trước khi mở PR.

---

## 7. Đột biến chứng minh (Dev F bắt buộc)

Mỗi detector / validator PHẢI có test chứng minh nó **đỏ khi mã sai** (commit mã thật TRƯỚC, mutate
KHÔNG commit rồi `git checkout --` khôi phục). Đã chứng minh cho #1194:

| Bộ | Đột biến | Ca đỏ | Bắt được |
|---|---|---|---|
| `driftFinding` (`detect.ts`) | `dist > threshold` → `> threshold*10` | 2 | bỏ sót trôi |
| `stallFinding` (`detect.ts`) | `fpsMin >= threshold` → `> threshold` | 1 | lỗi biên `>=`/`>` |
| `closedFailFinding` (`detect.ts`) | `if (stillOpen)` → `if (!stillOpen)` | 2 | đảo điều kiện |
| `ioErrorsBlockOk` (`detect.ts`) | `> 0` → `> 1` | 3 | bỏ sót 1 lỗi |
| `validateManifest` (`manifest.ts`) | bỏ kiểm `summary.steps !== steps.length` | 1 | summary đếm sai |
| `pickViewports` (`manifest.ts`) | trả `allViewports` bỏ qua `step.viewports` | 2 | mã chết / sai khung |

**Đột biến cho bước chương 5-6 (#1469, đầu cuối: máy chủ thật + Chrome thật; commit mã thật TRƯỚC, mỗi ca `git checkout --` hoàn tác).** Chạy `--only map-lang-hoang --viewports 1366x768`, một lõi (`taskset -c 0`):

| Đột biến | Kết quả bước | Bắt được |
|---|---|---|
| M1: `planTravel` (`server/src/systems/travel.ts`) từ chối mọi lần qua cổng | ĐỎ `timeout`: "Hết thời gian chờ (30000ms) qua cổng tới lang_hoang" | qua cổng hỏng |
| M2: `applyInputs` (`movement.ts`) không cho di chuyển ở `lang_hoang` | ĐỎ `timeout`: "không đi tới được trạm Tuyết Đao Quan trong 25000ms" | bản đồ mới đi không được |
| M3: chỗ xuất hiện kỳ vọng của `chapterRoute` lệch +300 px | ĐỎ `stuck`: "qua cổng nhưng không ở chỗ xuất hiện lang_hoang (2380,3344), lệch 300 px" | qua cổng sai chỗ |
| M4: tâm trạm kỳ vọng lệch 600 px về bắc | ĐỎ `timeout`: "không đi tới được trạm Tuyết Đao Quan trong 25000ms" | đường tới trạm hỏng |

**Đột biến cho bước `final-choice` (đầu cuối, `--only final-choice --viewports 1366x768`, một lõi; commit mã thật TRƯỚC; client dựng lại sau mỗi ca đột biến phía client):**

| Đột biến | Kết quả bước | Bắt được |
|---|---|---|
| M1: `sendFinalChoiceState` (`server/src/systems/final-choice.ts`) không gửi gì | ĐỎ `timeout`: "Hết thời gian chờ (12000ms) nút HUD 'Cánh cửa' hiện sau khi trả nhiệm vụ" | máy chủ không báo được chọn |
| M2: `hide()` (`client/src/panels/final-choice.ts`) không ẩn hộp | ĐỎ: "hộp thoại lời trả còn mở mà hộp lựa chọn đã chen lên" | hộp không nhường hộp thoại NPC / không đóng |

(Ca `closed-fail` riêng của bước này dùng lại `closedFailFinding` đã có test đơn vị + đột biến ở mục 7 trên; đột biến chạm `hide()` bị ca "chen lên" bắt trước, nên KHÔNG chứng minh riêng nhánh đó ở bước này.) Bản thật: 5 / 5 lượt xanh (`--cpu-throttle` 1, 8, 4, 1, 4; ba khung; một lõi). Ảnh 915x412 cho thấy hộp cao hơn khung ngang (cuộn được; nút ✕ ở đầu hộp, Esc đóng): chưa coi là lỗi.

Bản thật: 6 / 6 lượt xanh (24 lượt bước × khung; `--cpu-throttle` 1, 4, 8 mỗi mức 2 lượt, một lõi, tải máy cao; `fps.min` 5-20 nhưng KHÔNG báo `stall`). `chuong-map.test.ts` (26 ca) canh dữ liệu cổng / chỗ xuất hiện của cả sáu bản đồ. **Mã thoát (#1780):** `play.ts` thoát **1** khi có bước đỏ (`summary.failed > 0`) hoặc không chạy bước nào (gõ sai `--only` / `--viewports`), ngược lại **0** (hàm thuần `exitCodeOf` ở `manifest.ts`, test đột biến ở `manifest.test.ts`); lỗi hệ thống (không dựng được server / Chrome, manifest sai hợp đồng) cũng thoát 1. Finding như `stall` KHÔNG làm bước đỏ nên không đổi mã thoát. Cần mã thoát đúng để nối nightly.

Bốn đột biến **bắt buộc** của mục 60.1 (gieo lỗi thật rồi chạy harness) — drift / stall / closed-fail /
console-error — được chứng minh gián tiếp qua các detector thuần trên (mỗi detector là "răng" bắt đúng
lỗi đó); chạy thật trên Chrome để xác nhận đầu cuối để lại cho lượt bổ sung kịch bản đầy đủ.

---

## 8. Dương tính giả F giữ (mục 60.3)

Danh sách các báo động **không phải lỗi thật** mà bộ chạy có thể phát ra, ghi lại để bước AI chấm ảnh
không tính là lỗi:

- **FPS min thấp (5-20) khi máy tải / `--cpu-throttle`:** `stallFinding` chỉ báo khi `fpsMin >= 900`, nên khung CHẬM không phải `stall` (đo ở bước chương 5-6: min 5-20 vẫn xanh).
- **FPS min = 0** khi bước quá ngắn / chưa kịp chạy rAF → `metrics.fps.min` kẹp về 0 ("không đo được",
  KHÔNG phải stall); `stallFinding` chỉ báo khi `fpsMin >= 900`.
- **`console WARN` "onMessage() not registered"** lúc vào phòng (colyseus.js) — đã gom vào
  `consoleErrors` như lỗi同步 thật (KHÔNG bỏ như e2e thường lệ); nếu sau này xác định là tiếng ồn thì tách
  ra khỏi `ioErrorsBlockOk`.
- **Camera lệch ~3,9 s đầu** khi vào game (B xác nhận) → bước `enter-game` `waitFrames(3)` đợi camera ổn
  trước khi chụp; ảnh những bước sau KHÔNG bị lệch.
- **`data-input` ở seed:** `Page.addScriptToEvaluateOnNewDocument` chạy khi `documentElement` còn null
  → KHÔNG đụng DOM tại thời điểm gieo; client tự đặt `data-input="mouse"` trong headless (khớp e2e-ban-phim).
