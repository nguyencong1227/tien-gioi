# Đồ hoạ tự làm và bản thử 3D low-poly (QUYET_DINH_M3 mục 78, 03/12/2026)

> **Dùng cho ai:** Dev I (đồ hoạ, Claude Fable 5.2), Dev A (chia việc, review phần có logic), Dev B (LGTM PR đồ hoạ thuần, nối client), Dev C (đo hiệu năng bản thử 3D), Dev F / H (chơi thử).
> **Nguồn quyết định:** `~/TT/orchestra/QUYET_DINH_M3.md` mục 78 (người dùng, 03/12 ~11:30). Tài liệu này là bản dịch quyết định đó ra việc cụ thể; **không thay** quyết định: lệch thì quyết định thắng.

## 1. Nguyên tắc (nhắc lại mục 78)

1. **Không lấy đồ hoạ từ bên ngoài nữa.** Không tải, không thêm gói hình / mô hình của nơi khác (kể cả CC0, gói riêng, ảnh AI mới). Mục 78 chỉ nói ĐỒ HOẠ: **âm thanh mục 78 chưa nói tới, giữ như cũ**; nội dung Vạn Kiếp Tu Tiên (chữ / dữ liệu / cốt truyện) vẫn theo mục 19 / 20 / 75. Đồ hoạ mới do Dev I **tự làm bằng mã** (script sinh hình tất định, hình khối dựng bằng code, shader). Bốn nguồn ở mục "Asset" của `AGENTS.md` giờ chỉ là danh sách những thứ **đang** dùng, không còn là cửa nhận thêm.
2. **Hình đang dùng giữ nguyên** cho tới khi bản tự làm thay thế **và được người dùng duyệt** (trang duyệt mục 74 / 77, `~/TT/orchestra/DUYET_DO_HOA.json`; các dev chỉ đọc). Bản tự làm của một mã đi vào game CHỈ khi mã đó có tick trong file đó. Chưa tick: làm trong nhánh / công cụ so sánh, đừng thay hình thật.
3. **Ý tưởng lấy từ truyện tranh, phim tu tiên: chỉ PHONG CÁCH và MÔ-TÍP CHUNG của thể loại** (ngự kiếm, núi lơ lửng giữa biển mây, lầu các mái cong, trận pháp phát sáng, lôi kiếp...). Cấm chép nhân vật, trang phục, logo, cảnh đặc trưng của một tác phẩm cụ thể; prompt / ghi chú không nêu tên tác phẩm khác. Mỗi đợt việc ghi **nguồn cảm hứng** (mô-típ, không tên tác phẩm) vào MỘT trong hai tệp theo phạm vi: `docs/art/NGUON_CAM_HUNG_3D.md` (bản thử 3D, tên đã chốt ở `THIET_KE_3D_BAN_THU.md`) và `docs/art/NGUON_CAM_HUNG_2D.md` (hình 2D); I tạo tệp khi cần. Nội dung Vạn Kiếp Tu Tiên vẫn dùng theo mục 19 / 20 / 75 như cũ.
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

- **Định nghĩa "đồ hoạ thuần"** (B LGTM): PR CHỈ thêm hình / hình khối / vật liệu / shader / dựng lưới (kể cả mã dựng hình trong `client/src/three/`) cùng test dựng đó, và KHÔNG đụng nhập liệu, mạng, `state`, `shared/`, `server/`, cấu hình build / `perf-budget`. Còn lại là "có logic" (A review); nghi ngờ thì coi là có logic.
- B thôi làm đồ hoạ (mục 78): việc đồ hoạ còn mở của B và mục 73 (cây) **chuyển cho I**. B tiếp tục client / giao diện và nối phần client với đồ hoạ của I khi cần.
- Mọi PR của I: mô tả ghi rõ "đồ hoạ thuần" hay "có logic" để người review biết đường; nghi ngờ thì coi là có logic (A review).
- Định dạng quy ước như mọi dev: nhánh `i/...`, `Closes #<issue>` hoặc `Refs`, chạy `npm run typecheck`, `npm run lint`, `npx prettier --check .`, **toàn bộ `npm test`** trước khi mở PR.

## 3. Đường 2D: tự cải thiện hình đang dùng

Pipeline tự làm đã có: `client/scripts/gen-assets.mjs` (sinh icon / atlas), `client/scripts/art/*.py` (thân Xianxia, NPC), `npm run assets -w client`. I **dùng lại và mở rộng**, không dựng đường mới. **NV-03 (áo theo trang bị) đã XONG** ở dạng tự dựng bằng mã (B, `docs/THIET_KE_THAN_XIANXIA.md` lát 3 / 3b / 3c: 12 áo nữ, ba áo nam sau cờ `?than_nam`): đừng làm lại. Việc 2D còn lại, theo thứ tự ưu tiên (xen kẽ khi 3D chờ review):

1. **#1136 (ảnh nền đấu trường theo vùng)**: chuyển từ B sang I.
2. **Hôi Lang (Q-02) và Hắc Hổ (Q-03)**: người dùng tick đổi sang gói ngoài (trước mục 78) nên chắc chắn hình hiện tại chưa vừa ý; I tự vẽ bản mới đẹp hơn và đưa vào trang duyệt (thêm phương án "tự làm" vào `docs/art/huong-moi/duyet.json`) để người dùng tick (issue riêng).
3. **Phần còn mở của #1806 (B đã đóng, cố ý bỏ lại):** 12 icon nhãn "ẢNH TẠM" và 414 khung bí danh làm hình mượn; ưu tiên thấp. Chín áo thân NAM còn thiếu (chỉ cần khi người dùng bật `XIANXIA_MALE_DEFAULT`).
4. Quái / trùm có tick GIỮ (Q-01, Q-04, Q-17..28, T-05..16) giữ nguyên: I chỉ **làm lại** khi tự làm được bản đẹp hơn rõ rệt, đưa ra trang duyệt, KHÔNG thay thẳng.

Ràng buộc của hình 2D mới: giữ kích thước khung và neo cũ (không phá `atlas.png` / `client/perf-budget.json`), có ca canh bằng test (mẫu `npc-chuong-5-6-sprites.test.ts`), `npm run assets -w client` sinh lại không lệch, `CREDITS.md` ghi mục "tự làm" (có script, seed, ngày), **không chữ Hán / chữ lạ trên hình**.

## 4. Đường 3D: bản thử một bản đồ (Three.js)

**Thiết kế kỹ thuật chi tiết ở `docs/THIET_KE_3D_BAN_THU.md`** (PR #1820: cách ly bằng trang + build riêng `dist-3d`, quy đổi toạ độ, dựng cảnh bằng code, đích hiệu năng). Tài liệu này **không lặp lại**; chỉ ghi phần A đặt thêm cho việc review.

- **Lát = issue:** 3D-1 #1815 (khung + địa hình + camera, chưa mạng), 3D-2 #1816 (vật cảnh bằng khối), 3D-3 #1817 (nối Colyseus, đi lại có dự đoán), 3D-4 #1818 (đánh thường + HUD tối thiểu), 3D-5 #1819 (đo + báo cáo so 2D / 3D cho người dùng). Review: 3D-1, 3D-3, 3D-4, 3D-5 **có logic -> A**; 3D-2 đồ hoạ thuần -> **B LGTM** (nếu có sửa cấu hình build / ngân sách thì thành có logic).
- **"Nhánh riêng" của mục 78 được hiểu là cách ly bằng trang + build riêng** (mục 2 của `THIET_KE_3D_BAN_THU.md`), PR vào `main` như mọi PR; bản chạy thật chỉ build `client/dist` nên không có mã 3D. A đã ghi câu hỏi này vào `questions.md`: người dùng muốn nhánh dài hạn thật thì đổi (khi đó PR nhắm nhánh tích hợp, I ghép `main` vào mỗi ngày).

### Danh sách A kiểm khi review PR 3D (ràng buộc thêm)
1. **Cách ly có test canh:** `client/vite.config.ts`, script `build`, `perf-budget.json` và `client/dist` KHÔNG đổi; `client/src` ngoài `three/` không import `three`; `client/src/three/**` không import `phaser`, `../scenes/`, `../ui`. Có ca đột biến (thêm import cấm thì đỏ).
2. **Bản đồ:** nạp bằng `adoptTiledMapFiles()` (`@tien-gioi/shared/src/map-files`) rồi `getMap("lac_ha")`, đọc `GameMap` (`tiles`, `moveWithCollision`, `inTown`...). **Không import `DEFAULT_MAP`, `tileAt`, `moveWithCollision` toàn cục**: `server/scripts/no-global-map-imports.test.ts` đỏ (AGENTS.md mục Kiến trúc).
3. **Nhập liệu / dự đoán:** bộ dự đoán của 2D nằm TRONG `WorldScene` (không có mô-đun dùng chung); 3D-3 **tự viết bộ nhỏ** bằng `map.moveWithCollision` + `lastSeq`, KHÔNG sửa `WorldScene`. Giao thức giữ nguyên: `input {seq, dx, dy}` mỗi 50 ms, `seq` tăng dần, `dx` / `dy` chuẩn hoá như 2D, đối chiếu theo `lastSeq`; test bằng đồng hồ giả (không `sleep` cố định).
4. **Không đọc `x`, `y` của người khác** (dùng `px`, `py`), chỉ vẽ thực thể có trong `state` (vùng nhìn); dịch chuyển tức thời (vào phòng, hồi sinh, qua cổng) đặt lại vị trí ngay, không nội suy xuyên bản đồ.
5. **Đường vào:** `joinWithRedirect` (`connection.ts`), gửi `v: PROTOCOL_VERSION`, đăng nhập bằng token cùng nguồn như 2D (`auth.ts`; `AUTH_MODE=account`) hoặc đạo hiệu + mã bí mật khi `legacy`; KHÔNG dựng đường vào server riêng. Bản thử chạy trên cổng dev; không trỏ vào cổng 2567 (bản chạy thật).
6. **Thư viện:** `three` ghim CHÍNH XÁC, nhập từng lớp (tree-shake), MIT + phiên bản ở `CREDITS.md` (`check:credits` xanh), thêm vào danh sách "Phiên bản đã ghim" của `AGENTS.md`; không thêm thư viện thứ hai.
7. **Hiệu năng:** số đo (lần vẽ, tam giác, p95 khung ở giảm tốc 4x / 6x, KiB gzip) nằm trong PR; không tạo object mới trong vòng vẽ; `dispose` hình / vật liệu khi rời bản đồ.
8. **Ca canh có đột biến** (commit mã thật TRƯỚC khi chạy đột biến); E2E Chrome thật dùng `launchChrome` / `killChrome` (AGENTS.md mục Test), cổng `freePort()`; nguồn cảm hứng ghi ở `docs/art/NGUON_CAM_HUNG_3D.md` (3D) / `docs/art/NGUON_CAM_HUNG_2D.md` (2D), mô-típ, không tên tác phẩm.

## 5. Thứ tự làm của I
3D-1 trước (người dùng chờ so sánh); việc 2D ở mục 3 xen kẽ khi 3D chờ review. 3D-2 song song 3D-3 được (3D-3 không chờ 3D-2). 3D-5 chỉ sau 3D-2 và 3D-4.

## 6. Việc của A khi làm theo tài liệu này
- Chia issue cho I (nhãn `dev-i`), giữ `AGENTS.md` (nhóm + quy tắc Asset) khớp mục 78, mail I / B / C.
- Review PR có logic của I theo danh sách ở mục 4.
- Không để PR của I tồn: PR nhỏ (<= ~300 dòng có test) review lượt kế tiếp.
