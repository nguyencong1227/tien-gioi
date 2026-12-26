# Khảo sát giao diện (2D-6, #1830)

> Dev I, 06/12/2026. Tài liệu khảo sát theo cùng quy trình với 2D-5 (`docs/KHAO_SAT_HIEU_UNG_CHIEU.md`): xem giao diện đang có, nêu chỗ yếu, đề xuất mẫu làm lần lượt. **Không đổi hình, không đổi CSS / DOM.**
> Quy tắc chung: `docs/THIET_KE_DO_HOA_TU_LAM.md`. Ràng buộc của issue: KHÔNG đổi bố cục / hành vi; giữ ca kiểm độ tương phản (`client/src/contrast.test.ts`), cỡ chữ tối thiểu (`text-scale.css`), vùng chạm >= 44 px, tai thỏ, kịch bản `e2e:giao-dien`; bảng màu ở `docs/art/PHONG_CACH_MINH_HOA.md` mục 2. Sửa CSS / DOM là có logic với bố cục: **A review**, B xem thêm.

## 1. Giao diện đang được dựng bằng gì

| Phần | Ở đâu | Ghi chú |
| --- | --- | --- |
| HUD + mọi bảng | DOM: `client/index.html` (2 815 dòng, 19 `*-modal`), `client/src/ui.ts` (7 117 dòng) | không vẽ bằng Phaser; đè lên canvas |
| Kiểu dáng | `client/src/style.css` (9 078 dòng), `sheet.css`, `text-scale.css`, `fonts.css` | 11 biến ở `:root` (`--ink`, `--paper`, `--paper-2`, `--red`, `--gold`, `--hp`, `--mp`, `--exp`, `--panel`, `--line`); 537 chỗ dùng `var(--...)` nhưng vẫn còn 186 mã màu hex viết thẳng; 225 chỗ `border-radius` |
| Icon giao diện | 16 `<svg>` nét mảnh trong `index.html` (thanh menu, nút hành động) LẪN ký tự emoji / dingbat (`💎` 5 chỗ, `⚔` 4, `👁` 3, `☰` 3, `💬` 2, `🏯` 2, `🔊`, `📜`, `📖`, `🚶`, `🔥`; `ui.ts` dùng thêm 5 emoji khác) | emoji vẽ theo phông của TỪNG hệ điều hành (màu, kiểu khác nhau trên Android / iOS / Windows / Linux) |
| Icon vật phẩm | atlas pixel (`gen-assets.mjs`), thuộc 2D-4 (#1828) | không thuộc phần này |

Ảnh hiện trạng chụp bằng `client/scripts/quay-giao-dien.mjs` (Chrome thật, `?duel=mock`, không cần server): máy tính 1280x720 và điện thoại 390x844 DPR 2; kịch bản bấm lần lượt các phím mở bảng (B túi, C nhân vật, M bản đồ, N nhiệm vụ, G tông môn...). Ảnh KHÔNG đưa vào repo ở PR khảo sát (mỗi PR mẫu sẽ kèm ảnh trước / sau của đúng cụm nó sửa).

## 2. Nhận xét: chỗ nào trông yếu nhất

1. **Thanh Khí huyết / Linh lực / Tu vi là ba dải màu phẳng.** Không khung, không bóng, không nấc; chữ số đè thẳng lên dải màu. Đây là thứ người chơi nhìn NHIỀU NHẤT (luôn trên màn hình) mà lại ít "chất" nhất.
2. **Mọi bảng là cùng một hộp tối mờ bo góc, viền vàng 1 px.** Đọc được, gọn, nhưng giống bảng của một ứng dụng web: không có mô-típ nào của thế giới (giấy, mực, thẻ tre, ấn son) dù bảng màu vốn là "mực + giấy + vàng + son". 19 bảng dùng chung kiểu này nên sửa MỘT lớp khung là cả 19 bảng đổi.
3. **Icon trộn hai hệ.** Thanh menu và nút hành động dùng SVG nét mảnh cùng bộ (đẹp, đồng đều); ví Linh thạch, số người, nút trò chuyện, âm thanh, cài đặt... lại là emoji màu của hệ điều hành. Trên điện thoại emoji lệch tông hẳn với phần còn lại và mỗi máy một kiểu.
4. **Ô túi đồ trống quá nặng.** 24 ô đen đặc có vòng tròn mờ; túi trống trông như một bảng lỗi. Chưa có khung phân biệt độ hiếm ở chính ô (thuộc phần hiển thị, không đổi dữ liệu).
5. **Ô đan dược (1, 2) nhạt và viền đứt** cạnh bốn nút tròn viền vàng rất rõ: cùng một cụm thao tác mà hai ngôn ngữ hình.
6. **Thế giới là pixel nét cứng, giao diện là chữ có chân + hộp mềm.** Đây là lựa chọn có chủ ý (giấy mực) và KHÔNG đề nghị đổi sang giao diện pixel; nhưng khung / thanh có thể mượn nét cứng 1-2 px và góc vát để hai lớp gần nhau hơn.

Chỗ đang tốt, nên giữ: phông chữ và thứ bậc chữ; bốn nút hành động tròn (rõ, vùng chạm lớn); thanh menu icon SVG; bản đồ nhỏ; độ tương phản chữ.

## 3. Đề xuất mẫu (làm lần lượt, mỗi mẫu một PR có ảnh trước / sau ở cả hai cỡ màn hình)

| # | Mẫu | Đụng gì | Rủi ro bố cục |
| --- | --- | --- | --- |
| G1 | **Ba thanh chỉ số** (`.bar`): khung mực 1 px + rãnh tối, dải màu có vệt sáng trên / tối dưới, nấc chia 25 %, mép dải sáng; chữ số giữ nguyên chỗ, thêm bóng chữ để vẫn đạt tương phản | chỉ CSS của `.bar` (cùng chiều cao, cùng lề) | rất thấp: không đổi kích thước hộp |
| G2 | **Khung bảng dùng chung**: góc vát + nét kép mực / vàng, vạch dưới tiêu đề kiểu nét bút, nút đóng thành ấn vuông | lớp khung chung của các `*-modal` + `.panel` | thấp nếu chỉ dùng `border-image` / `background` / `box-shadow` (không đổi `padding`, `width`) |
| G3 | **Thay emoji bằng SVG cùng bộ nét** (Linh thạch, số người, trò chuyện, âm thanh, cài đặt, mắt, kiếm...) | `index.html` + chuỗi trong `ui.ts` | vừa: đổi DOM; phải giữ `aria-label`, cỡ hộp, và các kịch bản e2e đang tìm phần tử theo chữ |
| G4 | **Ô túi đồ**: ô trống nhạt hơn (nền giấy tối, không vòng tròn), viền theo độ hiếm, ô đang chọn có góc sáng | CSS ô túi + ô trang bị | thấp |
| G5 | **Ô đan dược + nút hành động** cùng một kiểu viền; trạng thái hồi chiêu rõ hơn | CSS cụm hành động | thấp; đụng vùng chạm nên phải đo lại 44 px |
| G6 | **Màn Hoàng Tuyền, hộp thoại NPC, thông báo nổi** | CSS từng màn | thấp |

**Bổ sung sau góp ý của B ở #1908 (người làm giao diện, đã chơi thử trên máy tính và điện thoại thật):**

- **Khung chụp:** Chrome headless mặc định báo `pointer: none`, nên phải bật cờ `--blink-settings` (chuột) cho khung máy tính và giả lập chạm TRƯỚC khi nạp trang cho khung điện thoại; `quay-giao-dien.mjs` đã sửa và tự kiểm `data-input` / `pointer: fine` của từng khung, chụp thêm 320x568 và mở bảng bằng `window.__ui.toggle*(true)`.
- **G1:** thanh Tu vi lúc trống là một tấm đen, nên màu RÃNH quan trọng hơn màu dải; bóng chữ không được nặng.
- **G2:** máy tính và điện thoại là HAI khung khác nhau. Trên điện thoại mọi bảng là tấm trượt đáy màn (`sheet.css`): có tay nắm ở đỉnh, KHÔNG có nút đóng ở tiêu đề mà là nút nổi `Đóng` góc dưới phải. "Nút đóng thành ấn vuông" chỉ áp cho nút đóng của máy tính (`html:not([data-input="touch"])`); góc vát của tấm trượt chỉ ở hai góc trên. `border-image` không đi cùng `border-radius`: dùng phần tử giả / `box-shadow`.
- **G3 tách đôi:** **G3a** = emoji TĨNH trong `index.html` (số người, âm thanh, trò chuyện, cài đặt, chip ví); **G3b** = ký hiệu Linh thạch trong nhãn ĐỘNG ở `ui.ts` (10 dòng: `Mua (24 ...)`, `Bán (+6 ...)`, `Thiếu ...`, gán bằng `textContent` nên phải đổi sang dựng DOM), kèm sửa `client/scripts/check-shop-qty.mjs` đang so nguyên văn các nhãn đó. Cặp bản cũ / bản mới ẩn hiện bằng `display: none` theo `html.gd-tulam` (ngoại lệ có chủ ý duy nhất của luật "không đổi `display`").
- **G5:** không làm ô đan dược cao hơn 62 px (đụng hàng ô chiêu / nút ngữ cảnh trên máy tính); đo hộp ở cả hai khung.

Thứ tự (B đồng ý): G1 -> G2 -> G3a -> G4 -> G5 -> G3b -> G6. G1 nhỏ nhất, luôn nhìn thấy, không đụng DOM: hợp làm mẫu chốt phong cách. G3 để sau G2 vì là mẫu duy nhất đổi DOM.

## 4. Cách bật khi chưa được duyệt

Hình thật chỉ đổi sau khi người dùng tick ở trang duyệt. Đề nghị cùng cách với 2D-5: bản mới nằm SAU một công tắc mặc định TẮT để vào `main` được mà game không đổi:

- Tham số URL `?gd=tulam` gắn lớp `gd-tulam` lên `<html>` (một dòng ở chỗ khởi động, đọc một lần); mọi luật CSS mới viết dưới `html.gd-tulam ...`. Không có lớp thì KHÔNG luật mới nào khớp: giao diện y như cũ.
- Ca canh: (1) hàm thuần đọc tham số (như `parseFxVariant`); (2) mọi bộ chọn trong tệp CSS mới đều bắt đầu bằng `html.gd-tulam` (đọc tệp, đột biến "bỏ tiền tố ở một luật" phải đỏ); (3) luật mới không đặt `width` / `height` / `padding` / `margin` / `font-size` / `display` / `position` (danh sách thuộc tính cấm, để chắc không đổi bố cục); (4) màu chữ / nền mới đi qua `contrast.test.ts`.
- G3 (đổi DOM) không làm được bằng CSS thuần: SVG mới và emoji cũ cùng nằm trong DOM, hiện cái nào do lớp `gd-tulam` quyết định; hoặc A cho làm thẳng nếu thấy đủ an toàn.
- Khi người dùng tick: một PR nhỏ đổi mặc định rồi gỡ luật cũ + công tắc.

Cần A chốt: (a) đồng ý công tắc `?gd=tulam` + lớp trên `<html>`? (b) CSS mới để ở tệp riêng (`client/src/gd-tulam.css`, dễ kiểm tiền tố) hay cuối `style.css`? (c) thứ tự G1 -> G6 và có bỏ / thêm mẫu nào không?

## 5. Cách đo và kiểm cho mỗi mẫu

- **Ảnh:** `node client/scripts/quay-giao-dien.mjs --out <thư mục>` trước và sau (cùng cỡ + phóng nguyên số x4 cụm được sửa), máy tính và điện thoại.
- **Bố cục không đổi:** đo `getBoundingClientRect()` của các phần tử trong cụm trước / sau công tắc trong Chrome thật (kịch bản chụp in ra): phải trùng từng px.
- **Hiệu năng:** `npm run check:budget -w client` (CSS tăng bao nhiêu byte gzip); không dùng `backdrop-filter` / `filter` mới trên phần tử luôn hiện (tốn GPU trên điện thoại); không hoạt ảnh CSS chạy mãi.
- **Kịch bản có sẵn:** `npm run e2e:giao-dien -w server`, `contrast.test.ts`, các ca `text-scale`, vùng chạm.

## 6. Việc kèm theo lần ĐỔI MẶC ĐỊNH `?gd=tulam` (A gom từ review G1-G5, 06/12)

> **TRẠNG THÁI (21/12, B; QUYET_DINH_M3 mục 90):** lô ĐỔI MẶC ĐỊNH đã soạn: bản tự làm BẬT mặc định, `?gd=cu` quay lại (`gd-variant.ts`, lớp có sẵn ở `<html>`). Điểm 1, 4, 5 đã được I làm ở các lát G3a-3 / 10a / 10b / 11 từ trước; điểm 7 (`.newbie-icon` rộng 1,25 em) làm ở lô này; điểm 6 (kiểm trước khi merge) ghi ở PR / CHANGELOG. **CÒN LẠI cho SAU một bản phát hành có cửa thoát `?gd=cu`:** điểm 2 (gỡ cặp `.gd-cu` / `.gd-moi` ở DOM) và điểm 3 (gộp `gd-tulam.css` vào `style.css`, gỡ `gd-variant.ts`); điểm 8 là khác biệt có chủ ý.

Khi người dùng tick ở trang duyệt, "một PR nhỏ đổi mặc định" của mục 4 thực ra là một lô việc. Danh sách dưới đây gom những điều đã ghi rải rác ở comment PR #1909, #1914, #1916, #1919, #1921, #1923, #1925, #1926 để lần đó không bỏ sót (làm theo thứ tự; mỗi nhóm một PR, có ảnh trước / sau cho người dùng duyệt):

1. **Làm TRƯỚC khi đổi mặc định: G3b** (ký tự do MÃ ghi đè `textContent`, không bọc được bằng cặp `.gd-cu` / `.gd-moi`): 👁 ở `auth-ui.ts` (bật / tắt hiện mật khẩu ghi lại cả chữ), ba nút mắt tĩnh ở `index.html`, `#duend-seal`, `#dend-reward-coin`, `#mute-icon`, và 💎 do `ui.ts` ghi: 6 nhãn có SỐ + 2 biểu tượng đứng riêng (`ui.ts` có 10 dòng chứa 💎, nhưng 1 dòng là chú thích và 1 dòng chính là `#dend-reward-coin`; sửa `check-shop-qty.mjs` so nguyên văn 5 chỗ). Cần MỘT cơ chế chung cho ký hiệu thuần (👁 / 🔊 / ⚔): không ghi `textContent` bằng emoji trần (mẫu ở #1929: `setGdIcon` của `client/src/gd-icon.ts` dựng đúng cặp `.gd-cu` / `.gd-moi` từ mã, chờ A chốt). Chỗ có SỐ động (`#dend-reward-coin`, 6 nhãn cửa hàng) VẪN ghi số bằng chữ, chỉ tách ký hiệu ra phần tử riêng (`e2e-bi-canh.ts` so `+<số>` trên `textContent` của `#dend-reward-coin`). Không có G3b thì sau khi đổi mặc định màn hình trộn hai kiểu ký hiệu.
2. **Gỡ bản cũ ở DOM (G3a, G3a-2):** xoá mọi emoji `.gd-cu` (13 cặp ở `index.html`, cộng các cặp của G3b: bản tĩnh ở `index.html` và nhánh emoji trong `gd-icon.ts`), luật `.gd-moi { display: none }` ở `style.css` và hai luật đổi cặp ở `gd-tulam.css`, ngoại lệ `display` trong ca canh "không thuộc tính nào đổi bố cục", ca canh đếm cặp; gộp ba luật kích thước của ⚔ (`.gd-moi.gd-ico-kiem`, `.duib-badge .gd-moi`, `.newbie-icon .gd-moi`) thành luật chung của `.gd-moi`. **Cẩn thận với "nhánh emoji trong `gd-icon.ts`" (A nêu khi review #1932):** từ #1932 trường `emoji` của bảng `GD_ICONS` không chỉ là hình cũ mà còn là DẤU TÁCH của `setGdText` (`text.split(ico.emoji)`), và `ui.ts` / `qty-stepper.ts` vẫn truyền câu gốc chứa 💎. Gỡ `emoji` khỏi bảng mà không đổi câu gốc thì Linh thạch BIẾN MẤT khỏi nhãn giá. Chọn một trong hai: (a) giữ `emoji` làm dấu tách, chỉ gỡ span `.gd-cu` khỏi HTML mà `gdIconHtml` sinh ra (lúc đó `textContent` không còn 💎: phải sửa mọi kịch bản so 💎 trên `textContent`); (b) đổi câu gốc sang chỗ trống kiểu `{ngoc}` rồi mới gỡ `emoji`. Cả hai cách đều phải soát `client/scripts/check-shop-qty.mjs` (so nguyên văn nhãn có 💎) và `server/scripts/e2e-bi-canh.ts` (đọc `textContent` của `#dend-reward-coin`).
3. **Gộp CSS:** chuyển `gd-tulam.css` vào `style.css` (bỏ tiền tố `html.gd-tulam`, luật nào thắng luật cũ cùng bộ chọn thì thay luật cũ, đừng để hai bản sống lâu). Hai chỗ của G5 (#1925) dễ mất khi "thay luật cũ": (a) `.sk.ready` phải GIỮ cách vẽ nét kép bằng NỀN + `box-shadow: none` (gộp lại thành bóng `inset` là `pulse` giật trở lại, đã đo ở #1925); (b) quầng của `.sk.on` và `.sk.slot.k-ready` đang được kê lại trong `gd-tulam.css` kèm nét kép: thay đúng hai luật gốc, không để luật chung của `.sk` đứng sau nuốt quầng. Gỡ công tắc `gd-variant.ts` và `<link>` (nếu giữ cửa thoát `?gd=cu` của nhóm 6 thì KHÔNG chỉ "đổi mặc định": `parseGdTuLam` hiện chỉ bật với đúng giá trị `tulam`, phải viết lại để mặc định bật và `cu` -> tắt, kèm test); ca canh tiền tố đổi thành ca canh "không còn `gd-tulam` ở đâu"; `npm run check:budget -w client`.
4. **Bốn bảng đã loại khỏi khung G2:** Cài đặt và Phím tắt (hộp tự cuộn: xử lý thanh cuộn rồi mới đưa vào khung), kết thúc bí cảnh, "Phiên bản đã cũ" (nền / viền riêng).
5. **Tương phản chưa đạt, có từ TRƯỚC G1-G5** (cả hai bản đều dưới 3:1, không phải lỗi của bản mới, nhưng là dịp sửa): chữ "Đả tọa" của `.sk.on` (đĩa tối hơn hoặc chữ đổ bóng đậm hơn); `#chat.idle` opacity 0,4 -> ~0,5 (B đo bong bóng 2,75 so với 2,85); đo bằng SỐ tương phản số lượng trên quầng độ hiếm bậc cao nhất (túi G4, thẻ trang bị G4b).
6. **Kiểm trước khi bấm merge:** `npm run e2e:giao-dien -w server` (bản mặc định MỚI), `quay-giao-dien.mjs` trước / sau ở ba khung, hộp trùng từng px so với bản cũ, `npm test` ĐỦ, và mọi kịch bản `check-*` / `e2e-*` đo bố cục; chụp lại `body.low-fx` trước / sau ở bản mặc định mới (G5 dựa vào `body.low-fx .sk.ready { animation: none }` của `style.css`: gộp CSS có thể đảo thứ tự luật làm nút sẵn sàng mất nét kép ở máy yếu); giữ `docs/screenshots/tu-lam/` làm bằng chứng. Thêm MỘT dòng CHANGELOG ở CUỐI mục `### Client` của "[Chưa phát hành]" (G1-G5 không có dòng vì công tắc TẮT; lần đổi mặc định là lần đầu người chơi THẤY giao diện đổi). Một bản phát hành có cửa thoát `?gd=cu` (đọc một lần như `?gd=tulam`) rồi mới gỡ hẳn.

7. **Nit có sẵn ở bảng chỉ dẫn người mới (ghi từ #1943, không chặn):** thẻ thứ hai (hai kiếm chéo, ký tự ⚔ là ký tự CHỮ rộng 0,9 em) có ô ký hiệu hẹp hơn bốn thẻ còn lại (emoji màu 1,25 em) nên chữ của thẻ đó thụt vào ít hơn ~8 px, ở CẢ hai bản. Sửa cho thẳng hàng là đặt bề rộng cố định cho `.newbie-icon`, tức đổi bố cục: không làm được bằng một luật "không đổi bố cục" trong `gd-tulam.css` (ca canh cấm `width`), nên để tới lần đổi mặc định: lúc gộp CSS thì đặt `.newbie-icon { width: 1.25em; text-align: center }` ở `style.css` và đo lại hộp.

8. **Khác biệt CÓ CHỦ Ý, không phải lỗi lệch hộp (A chốt ở #1946, làm ở #1950):** ở bản tự làm thanh trùm không còn cao thêm 4 px khi giáp hiện (ở bản cũ ký tự 🛡 đội dòng ghi chú 19 -> 23 px trên phông dự phòng của máy dev, nên thanh nhảy lên rồi tụt lại khi giáp hết; máy có phông emoji khác thì nhảy khác). Hình khiên giữ dòng 19 px ở cả hai trạng thái. Ghim bằng lượt `?gd=tulam` của `client/scripts/check-newbie-guide.mjs` (chiều cao `#boss-bar` có giáp = không giáp, sai số <= 0,5 px). Khi so hộp trước / sau ở lần đổi mặc định, lệch 4 px dọc của thanh trùm lúc có giáp là ĐÚNG.

**Đã quyết KHÔNG làm** (đừng quét lại): thông báo nhận đồ `#gain-feed` ở điện thoại nằm ngang (B đo: giới hạn dòng không đủ, dời chỗ không có chỗ sạch ở 844x390, chỉ chồng 2,8 s và `pointer-events: none`); thêm nét kép cho ba nút ngữ cảnh nhặt / nói / cổng (bóng màu đặt bằng id, dễ chọi) trừ khi thấy lạc bộ ở bản chụp.

## 7. Đối chiếu 9 mã UI-01..09 với giao diện tự làm đang bật mặc định (#2381, 23/12/2026)

Mục 89 giao vẽ bản tự làm cho 9 mã; mục 90 đã bật `gd-tulam` làm mặc định. Bảng này đọc từ `client/src/gd-tulam.css` ở `main`: mã nào đã phủ thì đưa ảnh chụp thật lên trang duyệt làm bản T, chỉ vẽ thêm phần chưa có.

| Mã | Đối tượng | `gd-tulam` đã làm | Còn lại |
| --- | --- | --- | --- |
| UI-01 | Khung bảng | ĐÃ PHỦ: G2, G6, lát 10a / 10b (nét kép, bốn góc ke, thanh cuộn) | ảnh chụp thật đã lên trang duyệt (`docs/art/tu-lam/UI-01`) |
| UI-02 | Nút bấm | ĐÃ PHỦ: nút đóng (G2), nút lựa chọn của hộp thoại NPC (G6), nút thanh menu và nút trong bảng (thường / rê / nhấn / đang mở) | ảnh chụp thật đã lên trang duyệt (`docs/art/tu-lam/UI-02`) |
| UI-03 | Ba thanh chỉ số | ĐÃ PHỦ: G1 | ảnh chụp thật đã lên trang duyệt (`docs/art/tu-lam/UI-03`) |
| UI-04 | Ô vật phẩm | ĐÃ PHỦ: G4, G4b, G5 (ô đan dược) | ảnh chụp thật đã lên trang duyệt (`docs/art/tu-lam/UI-04`) |
| UI-05 | Con trỏ chuột | CHƯA | bản T đã vẽ (`docs/art/tu-lam/UI-05`), ba trạng thái |
| UI-06 | Đường kẻ + góc trang trí | ĐÃ PHỦ: vạch nét bút dưới tiêu đề và góc ke (G2) | ảnh chụp thật đã lên trang duyệt (`docs/art/tu-lam/UI-06`) |
| UI-07 | Ô tích + thanh trượt | Ô TÍCH ĐÃ PHỦ: ấn vàng, dấu tích pixel trên chính `input` gốc; chế độ ép màu dùng ô hệ thống | ảnh chụp thật đã lên trang duyệt (`docs/art/tu-lam/UI-07`); thanh trượt giữ hình gốc (đã vàng theo `accent-color`) |
| UI-08 | Nút hành động tròn | ĐÃ PHỦ: G5 | ảnh chụp thật đã lên trang duyệt (`docs/art/tu-lam/UI-08`) |
| UI-09 | Huy hiệu trạng thái | ĐÃ PHỦ MỘT PHẦN (người dùng duyệt 25/12, #2840): hình 20x20 đứng TRƯỚC chữ "tên + số giây" cho 16 khung đã duyệt (14 trạng thái + phù / dấu hệ Hỏa), dải `assets/status/huy-hieu.png`; ô của phù / dấu tám hệ còn lại giữ dạng chữ cho tới khi có hình (I vẽ ở #3151) | bản T (`docs/art/tu-lam/UI-09`) = chính dải trong game |
| UI-10 | Phù hệ / dấu hệ tám hệ còn lại | CHƯA | bản T đã vẽ (`docs/art/tu-lam/UI-10`, #3151), 16 khung theo thứ tự kim, mộc, thuỷ, thổ, băng, phong, lôi, âm; mỗi hệ phù rồi dấu |

Ảnh của bảy mã đã phủ do `client/scripts/giao-dien/chup-ui.mjs` chụp trong Chrome thật (máy tính 1280x720, cắt đúng cỡ cột "Hiện tại"). Đổi `gd-tulam.css` ở các phần này thì build client rồi chạy lại script để ảnh trên trang duyệt không cũ.

Thấy khi chụp: trên máy tính, nhãn phím (V, Z, K) đè lên phần trên ký hiệu của ba nút tròn nhỏ. Dev B nhận sửa trong `style.css` (PR riêng); xong thì chụp lại UI-08.

Khi người dùng tick T cho UI-05 / UI-09, PR nối vào game cần:

- **UI-05:** `cursor: url(...) 1 1, auto` (luôn có giá trị dự phòng), chỉ áp khi `(pointer: fine)`, và trả về con trỏ hệ thống khi `(forced-colors: active)`. Hình tĩnh nên không đụng `prefers-reduced-motion`.
- **UI-09:** hình đứng cạnh chữ và là trang trí (`aria-hidden`); tên, số giây, câu cho trình đọc màn hình của `status-badges.ts` giữ nguyên. Tám hệ còn lại của phù (`amp_*`) và dấu (`mark_*`) là mã UI-10, nối vào game sau khi được tick.
