# Đồ hoạ tự làm và bản thử 3D low-poly (QUYET_DINH_M3 mục 78, 03/12/2026)

> **Dùng cho ai:** Dev I (đồ hoạ, Claude Fable 5.2), Dev A (chia việc, review phần có logic), Dev B (LGTM PR đồ hoạ thuần, nối client), Dev C (đo hiệu năng bản thử 3D), Dev F / H (chơi thử).
> **Nguồn quyết định:** `~/TT/orchestra/QUYET_DINH_M3.md` mục 78 (người dùng, 03/12 ~11:30). Tài liệu này là bản dịch quyết định đó ra việc cụ thể; **không thay** quyết định: lệch thì quyết định thắng.

## 1. Nguyên tắc (nhắc lại mục 78)

1. **Không lấy đồ hoạ từ bên ngoài nữa.** Không tải, không thêm gói hình / mô hình / âm của nơi khác (kể cả CC0, gói riêng, ảnh AI mới). Đồ hoạ mới do Dev I **tự làm bằng mã** (script sinh hình tất định, hình khối dựng bằng code, shader). Bốn nguồn ở mục "Asset" của `AGENTS.md` giờ chỉ là danh sách những thứ **đang** dùng, không còn là cửa nhận thêm.
2. **Hình đang dùng giữ nguyên** cho tới khi bản tự làm thay thế **và được người dùng duyệt** (trang duyệt mục 74 / 77, `~/TT/orchestra/DUYET_DO_HOA.json`; các dev chỉ đọc). Bản tự làm của một mã đi vào game CHỈ khi mã đó có tick trong file đó. Chưa tick: làm trong nhánh / công cụ so sánh, đừng thay hình thật.
3. **Ý tưởng lấy từ truyện tranh, phim tu tiên: chỉ PHONG CÁCH và MÔ-TÍP CHUNG của thể loại** (ngự kiếm, núi lơ lửng giữa biển mây, lầu các mái cong, trận pháp phát sáng, lôi kiếp...). Cấm chép nhân vật, trang phục, logo, cảnh đặc trưng của một tác phẩm cụ thể; prompt / ghi chú không nêu tên tác phẩm khác. Mỗi đợt việc ghi **nguồn cảm hứng** (mô-tip, không tên tác phẩm) vào `docs/art/cam-hung.md`. Nội dung Vạn Kiếp Tu Tiên vẫn dùng theo mục 19 / 20 / 75 như cũ.
4. **Hai mã đã tick TRƯỚC mục 78 và dùng đồ hoạ ngoài: Q-02 (Hôi Lang -> A, Xianxia Pixel Pack) và Q-03 (Hắc Hổ -> B, Wuxia RTS Lite, gói riêng).** Mặc định **KHÔNG áp** (mục 78 đến sau ~14 phút và cấm lấy thêm đồ hoạ ngoài); A đã hỏi người dùng ở `questions.md`. Hôi Lang / Hắc Hổ giữ hình hiện tại, và là ứng viên cho bản tự làm của I.
5. **Dev I chỉ làm đồ hoạ** (tiết kiệm token): hình, mô hình 3D, hiệu ứng, bản thử 3D. Việc khác (máy chủ, dữ liệu, test logic không dính hình) KHÔNG giao cho I; I gặp thì ghi issue `dev-a` / `dev-b`, không tự làm.

## 2. Vai trò và review

| Việc | Ai | Review |
| --- | --- | --- |
| Hình, mô hình, hiệu ứng, tài liệu đồ hoạ | I | **B LGTM** (PR đồ hoạ thuần) |
| PR **có logic**: nối mạng / nhập liệu / dự đoán, đọc `state`, `shared/`, `server/`, cấu hình build (`vite`, `perf-budget`, `package.json`), vòng cập nhật, test hành vi | I | **A review** (B xem thêm nếu muốn) |
| Đo hiệu năng bản thử 3D (khung hình, tải, RAM) trên điện thoại tầm trung | C (F / H thay khi C hết hạn mức) | báo số vào issue |
| Chơi thử bản thử 3D, tìm kẹt / trôi / lệch | F / H | issue `dev-i` kèm cách tái hiện |
| Quyết định chuyển hẳn 3D hay giữ 2D | **Người dùng** (so với bản 2D) | không dev nào tự quyết |

- B thôi làm đồ hoạ (mục 78): việc đồ hoạ còn mở của B và mục 73 (cây) **chuyển cho I**. B tiếp tục client / giao diện và nối phần client với đồ hoạ của I khi cần.
- Mọi PR của I: mô tả ghi rõ "đồ hoạ thuần" hay "có logic" để người review biết đường; nghi ngờ thì coi là có logic (A review).
- Định dạng quy ước như mọi dev: nhánh `i/...`, `Closes #<issue>` hoặc `Refs`, chạy `npm run typecheck`, `npm run lint`, `npx prettier --check .`, **toàn bộ `npm test`** trước khi mở PR.

## 3. Đường 2D: tự cải thiện hình đang dùng

Pipeline tự làm đã có: `client/scripts/gen-assets.mjs` (sinh icon / atlas), `client/scripts/art/*.py` (thân Xianxia, NPC), `npm run assets -w client`. I **dùng lại và mở rộng**, không dựng đường mới. Việc ưu tiên (từng cái một issue):

1. **NV-03 (trang bị trên người):** người dùng đã duyệt "GIỮ hình hiện tại, vẽ lại cho đẹp hơn, nhiều hiệu ứng hơn hợp với dáng nhân vật, hoạ tiết ý tưởng theo tên gọi của trang bị". Đây là việc 2D đầu tiên của I (có sẵn lệnh duyệt).
2. **#1136 (ảnh nền đấu trường theo vùng)**: chuyển từ B sang I.
3. Quái / trùm có tick GIỮ (Q-01, Q-04, Q-17..28, T-05..16) giữ nguyên: I chỉ **làm lại** khi tự làm được bản đẹp hơn rõ rệt, cho ra trang duyệt để người dùng tick, KHÔNG thay thẳng.

Ràng buộc của hình 2D mới: giữ kích thước khung và neo cũ (không phá `atlas.png` / `client/perf-budget.json`), có ca canh bằng test (mẫu `npc-chuong-5-6-sprites.test.ts`), `npm run assets -w client` sinh lại không lệch, `CREDITS.md` ghi mục "tự làm" (có script, seed, ngày), **không chữ Hán / chữ lạ trên hình**.

## 4. Đường 3D: bản thử một bản đồ (Three.js)

### 4.1 Mục tiêu và ranh giới
- **Bản thử** Lạc Hà Trấn (`lac_ha`, 96 x 96 ô, 8 loại ô `T`) bằng Three.js, **dùng chung máy chủ Colyseus** và luật hiện có. Mục đích: để người dùng **so với bản 2D** rồi mới quyết. **Chưa lên bản chạy thật**, chưa thay bản 2D.
- **Không đổi `shared/` và `server/`** trong bản thử. Cần đổi (tin nhắn mới, trường state) thì I mở issue `dev-a`, KHÔNG tự sửa.
- Chỉ **hiển thị + gửi ý định**: server vẫn quyết định mọi kết quả (AGENTS.md "Quy tắc bắt buộc"). Client 3D **không đọc `x`, `y` của người khác** (dùng `px`, `py`), dịch chuyển tức thời gọi đúng như 2D.

### 4.2 Nhánh và tích hợp
- Nhánh tích hợp dài hạn **`i/3d-low-poly`** (I tạo từ `main`). Mỗi lát một nhánh `i/3d-<lát>` và một PR **nhắm vào `i/3d-low-poly`** (không vào `main`). I **ghép `main` vào `i/3d-low-poly` ít nhất mỗi ngày làm việc** (mã 3D nằm ở thư mục MỚI nên hiếm xung đột; xung đột ở `CHANGELOG.md` / tệp sinh thì giữ cả hai phía).
- Khi người dùng quyết chuyển hẳn: A mở PR một lần `i/3d-low-poly` -> `main`. Không dev nào tự làm trước.
- Mã 3D chỉ ở: `client/3d.html`, `client/src/three/**`, `client/vite.three.config.ts`, `client/perf-budget-3d.json`, `docs/THIET_KE_3D_...` (nếu cần tách), cộng một dòng `dist-3d/` vào `.gitignore` (mẫu `dist/` hiện có KHÔNG khớp tên `dist-3d`). **Không sửa `WorldScene.ts`** (5000 dòng, Phaser): bản thử là mục nhập riêng, không nhúng vào cảnh Phaser.

### 4.3 Kiến trúc
- **Mục nhập riêng, không kéo Phaser.** `client/3d.html` + `client/src/three/main.ts`; **cấm** `import "phaser"` và `import ... "../scenes/..."` trong `client/src/three/**` (test canh). Build riêng: `npm run build:3d -w client` ra `client/dist-3d/` (vite mode `three`, `vite.three.config.ts`), `npm run dev:3d -w client` chạy ở cổng `CLIENT_PORT` (không mở cổng mới). **`npm run build` / `perf-budget.json` / gói 2D KHÔNG đổi** (ngân sách 2D không dính mã Three.js).
- **Dùng chung:** `@tien-gioi/shared` (`getMap`, `GameMap.moveWithCollision`, `TICK_MS`, kiểu tin nhắn, `PROTOCOL_VERSION`), `client/src/connection.ts` (`joinWithRedirect`: vào đúng phòng bản đồ, xử lý `JOIN_WRONG_MAP` / 426), `client/src/auth.ts` (token / đạo hiệu). Nhập liệu giữ giao thức cũ: `input {seq, dx, dy}` mỗi 50 ms, dự đoán bằng `moveWithCollision` rồi đối chiếu theo `lastSeq` (đúng như 2D; dùng chung phần thuần của 2D nếu có, không chép công thức).
- **Phiên bản `three`:** pin CHÍNH XÁC một phiên bản (không `^`), tree-shake (`import { Mesh, ... } from "three"`, không `import *`); ghi giấy phép MIT và phiên bản vào `CREDITS.md` (`npm run check:credits` xanh). Bản `0.x` đổi API giữa các bản nhỏ nên **không tự nâng** (như quy tắc "phiên bản đã ghim" của `AGENTS.md`).
- **Hệ toạ độ (ghi cứng trong mã và test):** 1 đơn vị three = 1 ô (`TILE` = 32 px). Server `(x, y)` px -> three `(x / TILE, độ cao ô, y / TILE)`: **y của server là z của three**, trục y của three là độ cao. Quay mặt nhân vật theo `dx`, `dz`.
- **Mô hình dựng bằng code:** `BufferGeometry`, tô phẳng (`flatShading`) + màu đỉnh / bảng màu 16 màu của `docs/art/PHONG_CACH_MINH_HOA.md` (lấy từ `MAP_STYLES`, không chép số), **không tải ảnh / `.glb` ngoài**; texture nếu cần thì sinh bằng code (canvas, vài KiB). Nhiều bản sao (cây, đá, ngói) dùng `InstancedMesh` hoặc hợp nhất hình. Mây / sương / nước: shader tự viết.
- **Địa hình:** sinh thuần hàm từ `GameMap.tileAt` (tất định, có test): nước hạ thấp, đá / núi nhô, trấn lát đá cao hơn một nấc; cây / đá / nhà / đèn dựng từ các hình khối. Phần sinh là **hàm thuần không đụng WebGL** (kiểm bằng test đơn vị: số tam giác, số đỉnh, tất định theo seed), phần vẽ mỏng.
- **Camera:** góc chéo ~50 độ, theo người chơi, nội suy mượt; xoay 4 hướng là tuỳ chọn. Điều khiển giống 2D: WASD / mũi tên, D-pad ảo trên điện thoại, chạm / phím để đánh.
- **HUD tối thiểu bằng DOM** (tên, máu, linh lực, chat gọn); KHÔNG nhập `ui.ts` của bản 2D (kéo cả hệ HUD). Túi đồ, nhiệm vụ, cửa hàng, tông môn: ngoài phạm vi bản thử.

### 4.4 Ngân sách (người dùng đặt ở mục 78) và cách đo
- **Tải lần đầu < 3 MB** (gzip, tính cả `three` đã tree-shake, JS + mọi tệp trang 3D; không ảnh ngoài). `client/perf-budget-3d.json` + kịch bản kiểm trong CI của nhánh; vượt thì đỏ.
- **Điện thoại tầm trung 60 khung/giây:** đo bằng Chrome thật với `--cpu-throttle` (mẫu `check-*.mjs`, `npm run perf:mobile -w client`); mục tiêu p95 khung <= 16,7 ms ở bậc `mid`. Đề xuất giới hạn khởi điểm (I chỉnh theo số đo): <= 150 lần vẽ, <= 150 nghìn tam giác, bóng đổ giả (vệt tối dưới chân) thay vì bản đồ bóng ở bậc `low` / `mid`.
- **Bậc chất lượng** `low` / `mid` / `high` (nối với `gfx/quality.ts` nếu dùng lại được mà không kéo Phaser; không thì bảng riêng, ghi lý do).
- Thêm: không tạo object mới trong vòng vẽ (tái dùng vectơ / ma trận), giải phóng `geometry` / `material` khi rời bản đồ, RAM trang không tăng khi qua cổng nhiều lần.

### 4.5 Tiêu chí "bản thử đủ cho người dùng so sánh"
Vào phòng `lac_ha` thật bằng tài khoản thường; đi lại mượt (dự đoán + đối chiếu, không giật lùi); thấy người chơi khác, quái, NPC, vật rơi bằng hình khối đủ phân biệt; đánh quái bằng phím / chạm và thấy sát thương thật (server quyết); qua cổng sang phòng khác không vỡ; ngày đêm + sương mây hiện; chạy được trên điện thoại. Chưa cần: túi đồ, nhiệm vụ, tông môn, đấu trường, mọi bản đồ khác.

## 5. Chia lát (issue)

| Lát | Việc | Loại PR | Phụ thuộc |
| --- | --- | --- | --- |
| 3D-0 | Khung + địa hình tĩnh Lạc Hà (chưa mạng): mục nhập, build, ngân sách, địa hình + cây / đá / nhà / đèn bằng khối, trời + mây + sương, camera, ảnh chụp Chrome thật | có logic (build, ngân sách) -> **A review** | không |
| 3D-1 | Nối mạng + di chuyển + thực thể: vào phòng, dự đoán / đối chiếu, người chơi khác (`px`, `py`), quái, NPC, vật rơi, đánh cơ bản, HUD DOM tối thiểu, qua cổng | có logic -> **A review** | 3D-0 |
| 3D-2 | Hiệu ứng tu tiên + ngày đêm + thời tiết: ngự kiếm, trận pháp phát sáng, lôi kiếp, mây núi lơ lửng ở rìa bản đồ | đồ hoạ thuần -> **B LGTM** | 3D-0 (hợp nhất với 3D-1 khi có) |
| 3D-3 | Đo + tối ưu: C đo (p95 khung, tải, RAM), I sửa theo số đo, báo bảng trước / sau | có logic -> **A review** | 3D-1 |
| 2D-1 | NV-03: vẽ lại trang bị trên người (đã duyệt GIỮ + vẽ đẹp hơn) | đồ hoạ thuần -> **B LGTM** | không |
| 2D-2 | #1136: ảnh nền đấu trường theo vùng | đồ hoạ thuần -> **B LGTM** | không |

I làm theo thứ tự: 3D-0 trước (đường dài, người dùng chờ so sánh), 2D-1 xen kẽ khi 3D-0 chờ review. 3D-2 / 3D-3 chỉ khi A đã review xong 3D-1.

## 6. Việc của A khi làm theo tài liệu này
- Tạo issue (nhãn `dev-i`), cập nhật `AGENTS.md` (nhóm + quy tắc Asset), mail I / B / C.
- Review PR có logic của I: kiểm giao thức nhập liệu khớp 2D (50 ms, `seq`, `lastSeq`), không đọc `x`, `y` của người khác, ngân sách, `CREDITS.md`, không import Phaser, ca canh có đột biến.
- Không để PR của I tồn: PR nhỏ (<= ~300 dòng có test) review lượt kế tiếp.
