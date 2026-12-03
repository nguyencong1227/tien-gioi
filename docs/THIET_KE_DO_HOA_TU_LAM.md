# Đồ hoạ tự làm, giữ 2D (QUYET_DINH_M3 mục 78 + 79, 03/12/2026)

> **Dùng cho ai:** Dev I (đồ hoạ, Claude Fable 5.2), Dev A (chia việc, review phần có logic), Dev B (LGTM PR đồ hoạ thuần, nối client), Dev C (đo hiệu năng khi hiệu ứng 2D mới có thể làm nặng máy), Dev F / H (chơi thử).
> **Nguồn quyết định:** `~/TT/orchestra/QUYET_DINH_M3.md` mục 78 (người dùng, 03/12 ~11:30) và **mục 79 (03/12 ~11:40: giữ 2D, chỉ làm đẹp hơn, HUỶ bản thử 3D, không thêm Three.js; mục 79 thay ý "3D nhẹ" của mục 78)**. Tài liệu này là bản dịch các quyết định đó ra việc cụ thể; **không thay** quyết định: lệch thì quyết định thắng.

## 1. Nguyên tắc (nhắc lại mục 78)

1. **Không lấy đồ hoạ từ bên ngoài nữa.** Không tải, không thêm gói hình / mô hình của nơi khác (kể cả CC0, gói riêng, ảnh AI mới). Mục 78 chỉ nói ĐỒ HOẠ: **âm thanh mục 78 chưa nói tới, giữ như cũ**; nội dung Vạn Kiếp Tu Tiên (chữ / dữ liệu / cốt truyện) vẫn theo mục 19 / 20 / 75. Đồ hoạ mới do Dev I **tự làm bằng mã** (script sinh hình tất định, giữ đúng kích thước ô, khung hình và cách client đang nạp hình để không phải sửa logic). Bốn nguồn ở mục "Asset" của `AGENTS.md` giờ chỉ là danh sách những thứ **đang** dùng, không còn là cửa nhận thêm.
2. **Hình đang dùng giữ nguyên** cho tới khi bản tự làm thay thế **và được người dùng duyệt** (trang duyệt mục 74 / 77, `~/TT/orchestra/DUYET_DO_HOA.json`; các dev chỉ đọc). Bản tự làm của một mã đi vào game CHỈ khi mã đó có tick trong file đó. Chưa tick: làm trong nhánh / công cụ so sánh, đừng thay hình thật.
3. **Ý tưởng lấy từ truyện tranh, phim tu tiên: chỉ PHONG CÁCH và MÔ-TÍP CHUNG của thể loại** (ngự kiếm, núi lơ lửng giữa biển mây, lầu các mái cong, trận pháp phát sáng, lôi kiếp...). Cấm chép nhân vật, trang phục, logo, cảnh đặc trưng của một tác phẩm cụ thể; prompt / ghi chú không nêu tên tác phẩm khác. Mỗi đợt việc ghi **nguồn cảm hứng** (mô-típ, không tên tác phẩm) vào `docs/art/NGUON_CAM_HUNG_2D.md` (I tạo tệp khi cần; tệp `NGUON_CAM_HUNG_3D.md` của bản thử 3D đã huỷ KHÔNG tạo). Nội dung Vạn Kiếp Tu Tiên vẫn dùng theo mục 19 / 20 / 75 như cũ.
4. **Hai mã đã tick TRƯỚC mục 78 và dùng đồ hoạ ngoài: Q-02 (Hôi Lang -> A, Xianxia Pixel Pack) và Q-03 (Hắc Hổ -> B, Wuxia RTS Lite, gói riêng).** Mặc định **KHÔNG áp** (mục 78 đến sau ~14 phút và cấm lấy thêm đồ hoạ ngoài); A đã hỏi người dùng ở `questions.md`. Hôi Lang / Hắc Hổ giữ hình hiện tại, và là ứng viên cho bản tự làm của I.
5. **Dev I chỉ làm đồ hoạ 2D** (tiết kiệm token): hình, hiệu ứng 2D (kể cả hiệu ứng nhẹ trong Phaser: ánh sáng, hạt, sương, mây trôi, lớp cảnh xa gần, nếu không làm nặng máy). **KHÔNG làm 3D, KHÔNG thêm Three.js** (mục 79). Việc khác (máy chủ, dữ liệu, test logic không dính hình) KHÔNG giao cho I; I gặp thì ghi issue `dev-a` / `dev-b`, không tự làm.

## 2. Vai trò và review

| Việc | Ai | Review |
| --- | --- | --- |
| Hình 2D, hiệu ứng 2D thuần hình, tài liệu đồ hoạ | I | **B LGTM** (PR đồ hoạ thuần) |
| PR **có logic**: nối mạng / nhập liệu / dự đoán, đọc `state`, `shared/`, `server/`, cấu hình build (`vite`, `perf-budget`, `package.json`), vòng cập nhật, test hành vi | I | **A review** (B xem thêm nếu muốn) |
| Đo hiệu năng khi hiệu ứng 2D mới có thể làm nặng máy (khung hình, hạt, RAM) trên điện thoại tầm trung | C (F / H thay khi C hết hạn mức) | báo số vào issue |
| Chơi thử hình / hiệu ứng mới, tìm lỗi vẽ / lệch khung | F / H | issue `dev-i` kèm cách tái hiện |
| Duyệt hình tự làm trước khi vào game | **Người dùng** (trang duyệt mục 74 / 77) | không dev nào tự duyệt |

- **Định nghĩa "đồ hoạ thuần"** (B LGTM): PR CHỈ thêm / đổi hình (ảnh, atlas, icon, bảng màu, script sinh hình ở `client/scripts/`, công thức hiệu ứng thuần hình ở `client/src/gfx/`) cùng test canh hình đó, và KHÔNG đụng nhập liệu, mạng, `state`, `shared/`, `server/`, vòng cập nhật của cảnh, cấu hình build / `perf-budget`. Còn lại là "có logic" (A review); nghi ngờ thì coi là có logic.
- B thôi làm đồ hoạ (mục 78): việc đồ hoạ còn mở của B và mục 73 (cây) **chuyển cho I**. B tiếp tục client / giao diện và nối phần client với đồ hoạ của I khi cần.
- Mọi PR của I: mô tả ghi rõ "đồ hoạ thuần" hay "có logic" để người review biết đường; nghi ngờ thì coi là có logic (A review).
- Định dạng quy ước như mọi dev: nhánh `i/...`, `Closes #<issue>` hoặc `Refs`, chạy `npm run typecheck`, `npm run lint`, `npx prettier --check .`, **toàn bộ `npm test`** trước khi mở PR.

## 3. Đường 2D (đường duy nhất từ mục 79): tự cải thiện hình đang dùng

Pipeline tự làm đã có: `client/scripts/gen-assets.mjs` (sinh icon / atlas), `client/scripts/art/*.py` (thân Xianxia, NPC), `npm run assets -w client`. I **dùng lại và mở rộng**, không dựng đường mới. **NV-03 (áo theo trang bị) đã XONG** ở dạng tự dựng bằng mã (B, `docs/THIET_KE_THAN_XIANXIA.md` lát 3 / 3b / 3c: 12 áo nữ, ba áo nam sau cờ `?than_nam`): đừng làm lại. **Thứ tự gợi ý của mục 79:** nhân vật người chơi + NPC chính -> quái + trùm -> cây và cảnh (gồm mục 73) -> vật phẩm / icon -> hiệu ứng chiêu -> giao diện; MỖI phần một PR kèm ảnh so sánh trước / sau, người dùng duyệt qua trang duyệt. Việc 2D còn lại đã biết:

1. **#1136 (ảnh nền đấu trường theo vùng)**: chuyển từ B sang I.
2. **Hôi Lang (Q-02) và Hắc Hổ (Q-03)**: người dùng tick đổi sang gói ngoài (trước mục 78) nên chắc chắn hình hiện tại chưa vừa ý; I tự vẽ bản mới đẹp hơn và đưa vào trang duyệt (thêm phương án "tự làm" vào `docs/art/huong-moi/duyet.json`) để người dùng tick (issue riêng).
3. **Phần còn mở của #1806 (B đã đóng, cố ý bỏ lại):** 12 icon nhãn "ẢNH TẠM" và 414 khung bí danh làm hình mượn; ưu tiên thấp. Chín áo thân NAM còn thiếu (chỉ cần khi người dùng bật `XIANXIA_MALE_DEFAULT`).
4. Quái / trùm có tick GIỮ (Q-01, Q-04, Q-17..28, T-05..16) giữ nguyên: I chỉ **làm lại** khi tự làm được bản đẹp hơn rõ rệt, đưa ra trang duyệt, KHÔNG thay thẳng.

Ràng buộc của hình 2D mới: giữ kích thước khung và neo cũ (không phá `atlas.png` / `client/perf-budget.json`), có ca canh bằng test (mẫu `npc-chuong-5-6-sprites.test.ts`), `npm run assets -w client` sinh lại không lệch, `CREDITS.md` ghi mục "tự làm" (có script, seed, ngày), **không chữ Hán / chữ lạ trên hình**.

## 4. Đường 3D: ĐÃ HUỶ (mục 79)

Bản thử 3D low-poly (Three.js, `dist-3d`) **không làm nữa**: #1815-#1819 đóng, PR #1824 đóng KHÔNG merge, `main` không có `three`. `docs/THIET_KE_3D_BAN_THU.md` chỉ còn để tham khảo (có khung ĐÃ HUỶ ở đầu). Thấy dev / trợ lý nào định thêm `three` hay `client/3d.html` thì dừng lại và hỏi A.

Hiệu ứng 2D nhẹ trong Phaser (ánh sáng, hạt, sương, mây trôi, lớp cảnh xa gần) được phép nếu không làm nặng máy. Phần chỉ là hình / công thức hạt thì đồ hoạ thuần (B LGTM); phần đụng vòng cập nhật của cảnh, nhập liệu, `state` thì có logic (A review).

### Danh sách A kiểm khi review PR hình / hiệu ứng 2D có logic
1. **Giữ hợp đồng hình cũ:** kích thước ô, khung, neo và cách client nạp hình không đổi; `npm run assets -w client` sinh lại KHÔNG lệch; `check:budget` trước / sau trong PR (atlas + JS không vượt `client/perf-budget.json`).
2. **Không đọc `x`, `y` của người khác** (dùng `px`, `py`), chỉ vẽ thực thể có trong `state` (vùng nhìn); dịch chuyển tức thời đặt lại vị trí ngay.
3. **Hiệu năng:** hạt có trần, không tạo object mới trong vòng vẽ nếu tránh được, hạ cấp theo hồ sơ chất lượng đã có (`client/src/gfx/quality.ts`); số đo (khung hình ở giảm tốc CPU 4x / 6x) nằm trong PR khi hiệu ứng có thể nặng máy (C đo máy thật).
4. **Ca canh có đột biến** (commit mã thật TRƯỚC khi chạy đột biến); E2E Chrome thật dùng `launchChrome` / `killChrome` (AGENTS.md mục Test), cổng `freePort()`; nguồn cảm hứng ghi ở `docs/art/NGUON_CAM_HUNG_2D.md` (mô-típ, không tên tác phẩm).

## 5. Thứ tự làm của I
Theo mục 3 (thứ tự gợi ý của mục 79): nhân vật + NPC chính trước, rồi quái + trùm, cây và cảnh (mục 73), vật phẩm / icon, hiệu ứng chiêu, giao diện. A / người dùng đổi thứ tự thì theo A / người dùng.

## 6. Việc của A khi làm theo tài liệu này
- Chia issue cho I (nhãn `dev-i`), giữ `AGENTS.md` (nhóm + quy tắc Asset) khớp mục 78 + 79, mail I / B / C.
- Review PR có logic của I theo danh sách ở mục 4 (hình / hiệu ứng 2D).
- Không để PR của I tồn: PR nhỏ (<= ~300 dòng có test) review lượt kế tiếp.
