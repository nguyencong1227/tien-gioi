# Giấy phép các gói tài nguyên RIÊNG (QUYET_DINH_M3 mục 63)

> Mục 63: gói miễn phí nhưng cấm phân phối lại chỉ được dùng khi **giấy phép từng gói đã được kiểm trên trang chính thức** và ghi ở đây (gói, link, điều khoản trích, ngày kiểm); gói nào **cấm thương mại hoặc điều khoản không rõ thì KHÔNG dùng**. Thiết kế cơ chế: `docs/THIET_KE_GOI_TAI_NGUYEN_RIENG.md`; quy tắc Asset nguồn 4 ở `AGENTS.md`.
>
> **Ngày kiểm: 22/11/2026.** Người đọc trang: Dev A (qua tác tử đọc trang công khai, KHÔNG tải gói, KHÔNG đăng nhập; Dev G, người được giao, không hoạt động từ 17/11). Các trích dẫn bên dưới do tác tử đọc và A chép lại, **CHƯA có người kiểm lại bằng mắt trên trang**: người dùng (hoặc dev nào rảnh) mở link và đối chiếu từng câu trích TRƯỚC KHI tải gói. Đây là bản đọc điều khoản chứ không phải tư vấn pháp lý; trang itch.io có thể đổi nên kiểm lại ngày kiểm khi tải.
>
> **Kiểm chéo (B, 22/11/2026 ~02:40, đọc độc lập cả bốn trang itch.io, chỉ đọc): 15/15 trích dẫn KHỚP với trang.** Vẫn là máy đọc, chưa phải mắt người dùng: người dùng đối chiếu link trước khi tải gói là bước còn lại.
>
> **Cập nhật 23/11/2026 (Dev G, mục 68): bốn gói mới người dùng tải qua Chrome 23/11** — Xianxia Pixel Pack (willYEE, CC0), Wuxia RTS Lite (DQYYY), 2 gói HOANTDZ (battlebacks + icons mẫu). Các gói này **KHÔNG đọc từ trang itch.io mà từ `LICENSE.txt` trong chính gói đã tải + `SOURCES.md`** (người dùng ghi sau khi tải): điều khoản lấy từ tệp giấy phép đi kèm gói nên đáng tin hơn đọc trang. `LICENSE.txt` trong gói là bằng chứng giấy phép chính; `SOURCES.md` ghi nguồn / ngày tải / gợi ý dùng. **Xianxia là CC0 → vào được repo (nguồn 1), KHÔNG phải gói riêng (nguồn 4); ba gói còn lại là riêng (nguồn 4).**

## Tóm tắt và khuyến nghị

| Gói | Thương mại | Ghi công | Cấm phân phối lại | Sửa / ghép | Khuyến nghị | Ô gốc (theo trang) |
|---|---|---|---|---|---|---|
| A. Cainos Pixel Art Top Down - Basic | Có | Không bắt buộc | Có (`redistribute` / `resell`) | Có | **Dùng được** | 32 px |
| B. Pixel Frog Tiny Swords | Có | Không bắt buộc | Có, KÈM `repackage` ('even if the files are modified') | Có | **Dùng được CÓ ĐIỀU KIỆN** (xem rủi ro 1) | 64 px |
| C. Kenmi Cute Fantasy RPG, bản FREE | **KHÔNG (chỉ phi thương mại)** | **Bắt buộc** | Có | Có | **KHÔNG DÙNG** (cấm thương mại: quy tắc mục 63). Bản Premium (trả tiền) cho thương mại: người dùng tự mua nếu muốn | 16 px |
| D. Daniel Diggle Sunnyside World, bản Free | Có | Không bắt buộc | Có (cấm `repackage and resell`; cho phân phối trong hướng dẫn kèm link) | Có | **Dùng được** (lưu ý cấm huấn luyện AI) | 16 px |
| E. willYEE Xianxia Pixel Pack 2.1 | Có (CC0) | Không bắt buộc | KHÔNG (CC0) | Có | **Dùng được — VÀO REPO** (CC0, nguồn 1; vẽ side-scroller → dùng cho hiệu ứng / icon / UI / chân dung) | đa cỡ |
| F. DQYYY Wuxia RTS Pixel Asset Pack — Free Lite | Có | Không bắt buộc | Có (cấm `repack` / substitute; **cấm huấn luyện AI**) | Có | **Dùng được (riêng)** | top-down |
| G. HOANTDZ Free 100 Wuxia & Xianxia Battlebacks | Có | Không bắt buộc (HOANTDZ) | Có (cấm `repackage` / NFT / stock / **AI dataset**) | Có | **Dùng được CÓ ĐIỀU KIỆN (riêng, NỘI DUNG AI — xem rủi ro 6)** | 640x360..1920x1080 |
| H. HOANTDZ Wuxia Pixel Icons Mega — FREE Sample | Có | Không bắt buộc (HOANTDZ) | Có (cấm `repackage` sheets / atlases) | Có | **Dùng được (riêng); AI CHƯA khai báo → hỏi người dùng trước khi vào game** | 32 / 64 px |

## Chi tiết từng gói

### A. Cainos, "Pixel Art Top Down - Basic"
- Link: https://cainos.itch.io/pixel-art-top-down-basic
- Thương mại: "This asset pack can be used in both free and commercial projects."
- Ghi công: "Credit is not needed but appreciated."
- Phân phối lại: "You may not redistribute it or resell it."
- Sửa: "You can modify it to suit your own needs." (trang không nói riêng về đổi màu / ghép atlas)
- Mơ hồ: `redistribute` không định nghĩa; trang ghi gói cho Unity ("some features only available in Unity would be lost") và không nói giấy phép khác nhau theo engine; câu 'dùng thương mại: yes' còn nằm trong bình luận tác giả. Giá "Name your own price"; không có bản trả phí riêng.

### B. Pixel Frog, "Tiny Swords"
- Link: https://pixelfrog-assets.itch.io/tiny-swords
- Thương mại: "Feel free to use this asset pack in both personal and commercial projects, modifying the assets as needed."
- Ghi công: "Crediting is not required, but it helps and is always welcome."
- Phân phối lại: "You may not redistribute, resell, or repackage the assets, even if the files are modified."
- Mơ hồ: `repackage` không định nghĩa và KHÔNG nói ghép atlas có tính là đóng gói lại hay không; trang có tệp 'TS_old version_CC0 Licensed' (nhãn CC0) mà không nói phạm vi; không rõ khối giấy phép có áp dụng cho Enemy Pack (trả phí, 'gold ribbon') hay chỉ gói Free ('blue ribbon').

### C. Kenmi, "Cute Fantasy RPG" (bản Free)
- Link: https://kenmi-art.itch.io/cute-fantasy-rpg (trang ghi 'In development')
- Thương mại: **KHÔNG** cho bản Free: "This asset pack can be used in any non-commerical project, you may modify the assets as much as you want." (nguyên văn viết sai chính tả 'non-commerical')
- Ghi công: bản Free **bắt buộc**: "Please Credit: Kenmi or use" kèm link https://kenmi-art.itch.io/
- Phân phối lại: "This asset pack can't be resold or redistributed even if modified."
- Bản Premium: "This asset pack can be used in any commercial or non-commercial project, ..." (giá trên trang không khớp: $3.99 ở tiêu đề giấy phép, $2.99 ở phần tải).
- Mơ hồ: không nói tải qua internet có tính là phân phối lại không (tác giả trả lời bình luận 'Text me on discord').

### D. Daniel Diggle, "Sunnyside World" (bản Free)
- Link: https://danieldiggle.itch.io/sunnyside
- Thương mại (giấy phép V1): "This asset pack can be used in free and commercial projects."
- Ghi công: "Credit is not necessary, but always appreciated."
- Phân phối lại: được trong hướng dẫn / khoá học: "You can redistribute the assets as part of tutorials or educational courses" kèm link; cấm bán lại: "You may not repackage and resell the assets, no matter how much they are modified".
- Sửa: "You can modify the assets as you need."
- AI: "You may not use these assets to train AI." (không liên quan việc dùng trong game; dự án KHÔNG dùng gói này để huấn luyện mô hình)
- Mơ hồ: trang có hai giấy phép ('NEW LICENCE: V1' và V0.1 bị thay thế: 'You may not repackage, redistribute or resell the assets') và không nói tệp nào thuộc phiên bản nào (ARCHIVED_ASSETS, ASSET_PACK_V2.1, bản Human BETA): chỉ dùng tệp thuộc gói hiện hành theo V1.

### E. willYEE, "Xianxia Pixel Pack 2.1" (CC0 — vào được repo)
- Link: https://willyee.itch.io/xianxia-pixel-pack
- Nguồn: `/mnt/data/assets-src/xianxia-pixel-pack-willyee` (gốc) + `/mnt/data/assets-work/b-duyet/xianxia/Xianxia_Pixel_Pack` (giải nén); tải 23/11/2026 qua Chrome người dùng, chọn tải miễn phí.
- Giấy phép: **CC0 1.0 Universal** — `LICENSE.txt` trong gói là văn bản Creative Commons CC0 Legal Code đầy đủ ("Affirmer hereby overtly, fully, permanently, irrevocably and unconditionally waives... all Copyright and Related Rights"); `SOURCES.md` ghi "CC0 (public domain) — thương mại, sửa, không cần ghi công; được đưa vào repo". Quên bản quyền hoàn toàn → **được đưa vào repo (nguồn 1 của AGENTS.md), KHÔNG bị giới hạn của gói riêng nguồn 4**.
- Ghi công: không bắt buộc; vẫn nên ghi trong `CREDITS.md`.
- Nội dung: 3.600+ sprites — 24 hiệu ứng phép (256×256), 60 vũ khí + 36 icon vũ khí, UI ngọc-lụa, chân dung hội thoại, quái / trùm (cửu vĩ hồ, kiếm tiên sa đọa, giao long).
- Lưu ý dùng: vẽ cho game **ĐI NGANG (side-scroller)**; nhân vật làm từ video AI rồi làm sạch từng khung → dùng chính cho **hiệu ứng phép / icon vũ khí / đạo cụ / UI / chân dung**; nhân vật top-down nhìn ngang khó dùng trực tiếp cho di chuyển bird's-eye.

### F. DQYYY, "Wuxia RTS Pixel Asset Pack — Free Lite Edition v1.0" (riêng)
- Link: https://dqyyy.itch.io/wuxia-rts-pixel-asset-pack
- Nguồn: `/mnt/data/assets-private/src/wuxia-rts-lite-dqyyy` + `/mnt/data/assets-private/work/wuxia-rts`; tải 23/11/2026 ("Download demo" — Free Lite Edition, miễn phí).
- Thương mại: ĐƯỢC (PERMITTED a): "Use these assets in personal, educational, hobby and commercial game or software projects, with no royalty owed to the author."
- Sửa / ghép: ĐƯỢC (b): "Modify, recolour, crop, resize (with nearest-neighbour scaling), recombine, re-animate, re-canvas and integrate the assets into your own project."; unlimited projects (c); đăng ảnh / trailer (d); ship trong build đã biên dịch (e).
- Ghi công: `LICENSE_LITE.txt` KHÔNG bắt buộc.
- Cấm (NOT PERMITTED): resell / redistribute / sublicense / share / **repack** / torrent / upload as asset pack, store item, UI kit, clip-art (a); redistribute modified/unmodified **substantially substituting** this pack (b); include in collection whose primary value is the assets (c); claim authorship (d); **use to train / fine-tune / distil / build an ML model or dataset (e)**; register as trademark / design / copyright (f).
- Team: Lite Edition chỉ cho **một cá nhân hoặc một studio** (không được chuyền tệp nguồn cho bên khác).
- Mơ hồ: bản Lite là một PHẦN của bản đầy đủ → chỉ được dùng nội dung có trong bản Lite; bản đầy đủ (nhà cửa, VFX rồng...) chưa tải.
- **Trạng thái dùng (14/12/2026, QUYET_DINH_M3 mục 81, issue #2016): KHÔNG còn NPC nào dùng gói này** (thân Hà lão / Mạc Thông / Phó Quang đã thay bằng bản tự làm đã duyệt ở atlas chính; `PRIVATE_NPC_IDS` rỗng). Giấy phép ở trên vẫn đúng nếu sau này dùng lại.

### G. HOANTDZ, "Free 100 Wuxia & Xianxia Pixel Art Battlebacks v1.0.0" (riêng — NỘI DUNG AI)
- Link: https://hoantdz.itch.io/free-100-wuxia-xianxia-pixel-art-battlebacks
- Nguồn: `/mnt/data/assets-private/src/hoantdz-battlebacks-100` + `/mnt/data/assets-private/work/hoantdz-battlebacks`; tải 23/11/2026 qua Chrome người dùng, `$0`.
- Thương mại: ĐƯỢC ("Commercial & Personal Use License"): "You may use these battlebacks in unlimited personal and commercial games, apps, visual novels, card games, RPG Maker projects, and promotional trailers."; crop / recolor / layer / animate / modify OK; ghi công "HOANTDZ" **tuỳ chọn**.
- Cấm: "Do NOT resell, redistribute, sublicense, or **repackage** the original or modified images as standalone asset packs, NFTs, stock art, or **AI training datasets**."; không nhận bản quyền độc quyền over standalone backgrounds.
- **NỘI DUNG AI (tác giả công bố trong `SOURCES.md`):** "ảnh concept tạo bằng AI (Codex ImageGen) theo prompt / phong cách của HOANTDZ -> khai báo 'nội dung AI' khi lên cửa hàng." Nếu đưa battlebacks vào game **phát hành**, nghĩa vụ **khai báo "nội dung AI" trên cửa hàng** thuộc về người dùng / sản phẩm — xem rủi ro 6.
- Nội dung: 100 nền đấu trường (640×360..1920×1080), 10 vùng — hợp nền đấu trường chặn đường (mục 52) / màn tải / Hoàng Tuyền / trùm thế giới.

### H. HOANTDZ, "Wuxia Pixel Icons Mega Collection — FREE Sample v1.0.0" (riêng, 2.085 tệp)
- Link: https://hoantdz.itch.io/wuxia-rpg-pixel-icons-mega-collection
- Nguồn: `/mnt/data/assets-private/src/hoantdz-wuxia-icons-free-sample` + `/mnt/data/assets-private/work/hoantdz-icons`; tải 23/11/2026 ("Download demo", miễn phí).
- Thương mại: ĐƯỢC: "You may use these assets in personal and commercial games and projects."; resize / recolor / crop / modify OK; ghi công HOANTDZ **tuỳ chọn**.
- Cấm: "Do not resell, redistribute, or **repackage** the standalone originals or modified images, **sheets or atlases** as assets or stock art."; không nhận bản quyền độc quyền over standalone icons. **Đã thoả bởi thiết kế:** ta CHỈ phục vụ atlas đã ghép của Tiên Giới ở `/assets-private/` (PrivatePack), KHÔNG phát sheet / atlas gốc → KHÔNG đụng điều cấm 'sheets or atlases' (xem rủi ro 1).
- AI: `SOURCES.md` chỉ có dòng "README về AI: (không nhắc)" — tác giả **CHƯA khai báo** gói icons này có phải nội dung AI hay KHÔNG (tình trạng KHÔNG rõ, KHÔNG phải 'tác giả xác nhận KHÔNG phải AI'). Cùng tác giả HOANTDZ với gói G (G đã khai báo battlebacks là ảnh AI Codex ImageGen) → KHÔNG được mặc định icons là không-AI. **Trước khi icon HOANTDZ vào GAME phải hỏi người dùng** (như gói G).
- Nội dung: icon 32 / 64 px, bảng 32 màu, mỗi họ **5 bậc** (Thường, Tinh luyện, Thượng phẩm, Tuyệt phẩm, Gia truyền tông môn) — khớp phẩm trang bị / đan / kinh quyển.

## Rủi ro và điều kiện chung (để người dùng quyết)
1. **'Phục vụ hình đã ghép cho người chơi' có phải 'phân phối lại' không?** Cả ba gói dùng được đều CHO dùng trong game thương mại / phát hành và đồng thời CẤM phân phối lại / bán lại / (B) đóng gói lại. Cách đọc thông thường: nhúng hình vào game rồi game tải về trình duyệt người chơi là *dùng*, không phải đưa tệp gốc cho người khác. Giảm rủi ro kỹ thuật theo thiết kế: CHỈ phục vụ atlas / hình đã ghép của Tiên Giới (không sheet gốc, không kèm tệp nguồn), không liệt kê thư mục, không cho tải bản gốc. **Riêng Tiny Swords có chữ `repackage` ('even if the files are modified') nên ghép atlas có thể bị coi là đóng gói lại: nếu muốn chắc, người dùng hỏi tác giả (Pixel Frog) bằng tin nhắn / bình luận trên trang và lưu câu trả lời vào đây, hoặc chọn gói A / D.**
2. **'Thương mại' của Tiên Giới:** chưa có doanh thu hay quảng cáo (A chưa thấy), nhưng gói C bản Free cấm cả dự án có thu tiền gián tiếp. Theo quy tắc mục 63 ('gói cấm thương mại thì KHÔNG dùng') gói C bản Free bị loại; nếu người dùng chắc Tiên Giới LUÔN phi thương mại và chấp nhận ghi công bắt buộc thì có thể đảo lại, nhưng đó là quyết định của người dùng, không phải của agent.
3. **Ghi công:** không gói nào bắt buộc (A, B, D); vẫn nên ghi (màn Ghi công hiện `title` + `url` + `license` của mỗi gói đang dùng: `PrivatePack.url` / `license`). Gói C Free bắt buộc ghi 'Kenmi'.
4. **Bản quyền tệp:** tệp gốc VÀ tệp đã chỉnh / ghép KHÔNG vào git (AGENTS.md nguồn 4); lưu ở `/mnt/data/assets-private/` kèm `SOURCES.md` (tên, link, giấy phép trích, ngày tải, SHA-256 zip).
5. **Tải về:** do người dùng tự tải trên itch.io ('Name your own price'), agent KHÔNG tự tải. Tải xong ghi `SOURCES.md` rồi đóng gói bằng `npm run assets-private:manifest -w server -- <dist> --title id=Tên --url id=https://... --license id="..."`. Công cụ in `BỎ QUA <tệp>: <lý do>` cho tệp tên sai luật (gói itch.io hay có khoảng trắng: 'Tile Set.png' sẽ KHÔNG được phục vụ: đổi tên chỉ gồm chữ / số / . _ - rồi chạy lại); thêm `--strict` để thoát 1 và KHÔNG ghi manifest khi có tệp bị bỏ qua; đóng gói lại thì KHỞI ĐỘNG LẠI máy chủ (manifest và `Content-Length` nạp một lần).
6. **Ảnh AI bên thứ ba (gói G — HOANTDZ battlebacks):** tác giả công bố ảnh concept do AI tạo (Codex ImageGen). Về GIẤY PHÉP thì dùng được (thương mại, riêng); nhưng AGENTS.md quy định ảnh AI *do nhóm tự sinh* (SDXL base) mới đủ điều kiện ghi CREDITS nguồn 1. Ảnh AI *bên thứ ba* này thuộc nguồn 4 (riêng), hợp giấy phép nhưng **nếu phát hành vào game thương mại, nghĩa vụ khai báo "nội dung AI" trên cửa hàng (Steam / Google Play /...) thuộc về người dùng / sản phẩm — đây là quyết định của người dùng, KHÔNG phải của agent.** Gói H (icons HOANTDZ) cùng tác giả HOANTDZ nhưng **CHƯA khai báo** (tình trạng AI KHÔNG rõ — KHÔNG được mặc định là không-AI); trước khi icon HOANTDZ vào GAME phải hỏi người dùng, như gói G; các gói A–F không liên quan ảnh AI.
7. **Xianxia là CC0 (gói E), KHÔNG phải gói riêng:** khác ba gói F/G/H — được tự do đưa vào repo (`client/public/`) theo nguồn 1, không bị giới hạn "chỉ `/mnt/data/assets-private`". Vẫn ghi CREDITS. Nhược điểm: vẽ side-scroller → chủ yếu cho hiệu ứng / icon / UI / chân dung, ít dùng cho nhân vật top-down di chuyển.

## Việc còn lại
- **Mục 68 ĐÃ ĐÓNG (23/11/2026, Dev G):** 7 gói ứng viên — 4 đã tải + ghi giấy phép ở trên (E Xianxia CC0, F Wuxia RTS, G battlebacks, H icons); Jianghu Lite **BỎ** (trang không có tệp tải, B xác nhận 13/11); **Ancient Chinese Town starter (kaymue) + XXWX (visual novel) CHƯA CÓ LINK** — người dùng chưa cấp URL chính thức nên KHÔNG kiểm được giấy phép, để trống chờ người dùng (xem `questions.md`).
- Người dùng đối chiếu link các gói A–D (đọc từ trang, CHƯA mắt người kiểm lại) và chọn gói dùng thật.
- Danh sách gói NÊN DÙNG theo phong cách (Dev B, `docs/HUONG_DO_HOA_MOI.md`) thuộc bước chọn hình, không thuộc tài liệu này.
