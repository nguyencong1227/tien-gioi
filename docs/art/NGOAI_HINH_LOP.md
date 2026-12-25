# Nhân vật theo LỚP: quy ước hình (mẫu L0, #1996)

> Hợp đồng giữa hình (Dev I) và bộ ghép của client (Dev B, L2). Thiết kế tổng: `docs/THIET_KE_NGOAI_HINH.md` (mục 3, 4, 7). Quyết định: QUYET_DINH_M3 mục 81.
> Mọi thứ ở đây sinh bằng mã, tất định: `node client/scripts/avatar/gen-avatar.mjs` (test `client/scripts/avatar/avatar.test.ts` đỏ nếu tệp trong repo lệch bản sinh).
> **Trạng thái (24/12):** người dùng đã chốt khung U = **40x52** (`NV-05`, QUYET_DINH_M3 mục 89); bộ 40x52 đã vào gói game ở `client/public/assets/avatar/40x52/`, client chỉ vẽ khi bật cờ `?avatar=lop` (mặc định TẮT). Cỡ 48x64 chỉ còn để đối chiếu ở `docs/art/`.

## 1. Tệp

`docs/art/ngoai-hinh/l0/<48x64|40x52>/`:

| Tệp | Lưới | Ghi chú |
| --- | --- | --- |
| `body-<nam\|nu>.png` | 52 cột x 3 hàng khung | thân trần theo dải DA + đồ lót trắng cố định |
| `boots-<mã>-<giới>.png` | như trên | hài; mã theo ô `boots` của `shared/src/cosmetics.ts` (1 = mẫu, 3 = `boots_xich_mang`), bảng số `HAI` ở `client/scripts/avatar/hai.mjs`; bảng nhuộm riêng: mã 1 dùng `BOOTS_MAIN` / `BOOTS_SUB`, mã khác dùng cặp `HAI_MAU`. Mã 1 ở `l0/`; mã khác ở `docs/art/ngoai-hinh/hai/<cỡ>/`, đã chép vào gói game; gói L0 khai `boots: [1, 3]` nên client vẽ khi mặc |
| `outfit-<id>-<giới>.png` | như trên | y phục theo bậc áo bào, `OUTFIT_BAC` ở `compose.mjs`: `vai_tho` (0 Phàm Nhân), `dao_bao` (1), `phap_y` (2), `kim_van` (3), `vu_y` (4), `tien_bao` (5 trở lên). `dao_bao` ở `l0/`; năm bộ kia ở `docs/art/ngoai-hinh/y-phuc/<cỡ>/`, đã chép vào gói game. **Client chọn theo bậc từ 24/12 (B, #2542):** bậc = `reqRealm` của pháp bào đang mặc (`robeBacOf`; không mặc = 0 = `vai_tho`), bộ thiếu hình thì lùi về bậc thấp hơn gần nhất có hình (`outfitByBac`); bản xem trước không biết bậc thì dùng bộ mẫu `dao_bao` (mục đầu của `AvatarArtManifest.outfits`) |
| `outfit-<mã>-<giới>.png` | như trên | y phục NGOẠI TRANG, mã theo ô `outfit` của `shared/src/cosmetics.ts` (3 Hắc Phong, 4 Âm Sương, 5 Hàn Vân); bảng số `OUTFITS_NT` ở `compose.mjs`; màu gốc khi chưa nhuộm là cặp `Y_PHUC_MAU` (thay màu pháp bào). **Client đọc từ 24/12 (B, #2542):** `look.outfit` ∈ `AvatarArtManifest.outfitCodes` thì dùng tờ này (đè bộ theo bậc, màu gốc = `OUTFIT_COLORS` khớp `Y_PHUC_MAU`), không thì bộ theo bậc; gói L0 khai `outfitCodes: [3, 4, 5]`. Ở `docs/art/ngoai-hinh/ngoai-trang/<cỡ>/`, đã chép vào gói game (kho lớp bỏ tờ dùng lâu nhất khi vượt trần RAM 24 MiB: #2564) |
| `cloak-<mã>-<giới>.png` | như trên | áo choàng, mã theo ô `cloak` (2 Hàn Địa, 3 Yêu Huyết); bảng số `CHOANG` ở `client/scripts/avatar/ao-choang.mjs`; bảng nhuộm RIÊNG `CHOANG_MAU` (không theo màu áo). Vị trí lớp: ngay SAU `outfit` trong `thu_tu_lop` ở cả ba hướng (tức trên áo, dưới mặt và tóc); `anchors.json` đã ghi `cloak` ở cả hai cỡ, không mặc áo choàng thì không có tờ nên bỏ qua. **Client dùng bảng nhuộm riêng từ 24/12 (B):** `CLOAK_COLORS` (= `CHOANG_MAU`, test canh) khi mặc áo choàng có hình; không theo màu pháp bào, không theo `dyeA` / `dyeB`. Ở `docs/art/ngoai-hinh/ngoai-trang/<cỡ>/`, đã chép vào gói game; gói L0 khai `cloak: [2, 3]` nên client vẽ khi mặc |
| `hat-<mã>.png` | 1 cột x 3 hàng ô đầu (như tờ tóc) | mũ, ô `hat`, CHUNG hai giới, đặt ở điểm neo `head`; vẽ TRÊN mọi lớp đầu ở cả ba hướng, phần tóc phía trên hàng `o_dau.cat_toc` bị giấu khi mũ phủ đỉnh đầu (mục 3). Bảng số `MU` ở `client/scripts/avatar/mu.mjs` (1 Phát quan, 2 Mũ toả la, 3 Mũ ngọc nghi, 4 Mũ thiên phong); bảng nhuộm RIÊNG `MU_MAU`. **Mã 1-4 là ĐỀ XUẤT** (ô `hat` có trong `COSMETIC_SLOTS` nhưng `COSMETICS` chưa có món nào); `anchors.json` ghi `hat` ở CUỐI `thu_tu_lop` của cả ba hướng. Ở `docs/art/ngoai-hinh/mu/<cỡ>/`, đã chép vào gói game (24/12). **Client đọc từ 24/12 (B, #2581):** tên lớp `hat` được `parseAnchors` chấp nhận ở `thu_tu_lop` (tuỳ chọn, mỗi hướng một lần); ô đầu 1 cột x 3 hàng như `hairFront`, đặt ở `head`; chỉ vẽ khi `thu_tu_lop` của hướng đó có `hat` VÀ `look.hat` ∈ `AvatarArtManifest.hat` (gói L0 khai `[1, 2, 3, 4]`); bảng nhuộm RIÊNG `HAT_COLORS` (= `MU_MAU`, test canh), không theo màu áo / nhuộm. **Còn thiếu để người chơi đội được mũ:** món `COSMETICS` ô `hat` (PR của A). |
| `accessory-<mã>-<giới>.png` | 52 cột x 3 hàng khung | phụ kiện, ô `accessory`; bảng `PHU_KIEN` ở `client/scripts/avatar/phu-kien.mjs` (1 Ngọc bội thanh tâm, 2 Dải lụa mờ ảo, 3 Mặt nạ bán nguyệt, 4 Huy hiệu quan uy, 5 Ngọc giao hoàn, 6 Chỉ hồng thập kiếp); bảng nhuộm RIÊNG `PHU_KIEN_MAU`. Cả sáu món dùng MỘT vị trí: ngay DƯỚI `hairFront` ở cả ba hướng (trên áo choàng và mặt). Món 1, 3, 5 không thấy từ sau lưng nên hàng `up` trống. **Mã 1-6 là ĐỀ XUẤT**; `anchors.json` ghi `accessory` NGAY TRƯỚC `hairFront` ở cả ba hướng. Ở `docs/art/ngoai-hinh/phu-kien/<cỡ>/`, đã chép vào gói game (24/12). **Client đọc từ 24/12 (B, #2582):** tên lớp `accessory` được `parseAnchors` chấp nhận ở `thu_tu_lop` (tuỳ chọn, mỗi hướng một lần); đặt như y phục (cùng lưới khung); chỉ vẽ khi `thu_tu_lop` của hướng đó có `accessory` VÀ `look.accessory` ∈ `AvatarArtManifest.accessory` (gói L0 khai `[1, 2, 3, 4, 5, 6]`); bảng nhuộm RIÊNG `ACCESSORY_COLORS` (= `PHU_KIEN_MAU`, test canh). **Còn thiếu để người chơi đeo được:** món `COSMETICS` ô `accessory` (PR của A). |
| `shop/<cỡ>/{outfit,boots,cloak}-<mã>-<giới>.png`, `weapon-<mã>.png` | như tờ cùng loại | mười món SHOP của `docs/NGOAI_TRANG_DE_XUAT.md`, bảng số + màu ở `client/scripts/avatar/shop.mjs` (`SHOP`, `SHOP_MAU`). Mã ĐỀ XUẤT: y phục 6 thường, 7 giác đạo, 8 Tuyết Đảo; hài 4 da nhẹ, 5 phi vân, 6 tuyết lí; áo choàng 4 bạch tuyết; kiếm 5 thanh vân, 6 lệ hoa, 7 băng tinh. Cùng lớp, cùng vị trí với món đang có nên client không cần lớp mới; để riêng vì bảng nhuộm của client phải khớp từng mã với `COSMETICS`. Hài 6 dùng thêm dải TRẮNG (cổ lông). Y phục, áo choàng, kiếm đã duyệt 25/12 và nằm trong gói game (#2845); hài chờ duyệt lại, chưa vào |
| `hair-<mã>-back.png` | 2 cột (tư thế lay 0 / 1) x 3 hàng Ô ĐẦU | phần tóc sau |
| `hair-<mã>-front.png` | 1 cột x 3 hàng ô đầu | mái + búi + trâm |
| `face-<mã>.png` | 2 cột (0 = mở mắt, 1 = nhắm mắt) x 3 hàng ô đầu | mắt, mày, miệng + nét riêng; mã 1-6 theo ô `face` của `shared/src/cosmetics.ts`, bảng số `MAT` ở `client/scripts/avatar/mat.mjs` |
| `dau/<cỡ>/hair-<mã>-{back,front}.png`, `face-<mã>.png` | như tờ cùng loại | kiểu tóc 9-14 và mặt 7-12 (mục 96.4, #2003), bảng ở `client/scripts/avatar/dau-moi.mjs` (`TOC_MOI`, `MAT_MOI`; trường `cho` = giới nên khai ở `for`). Tóc: 9 song kế, 10 song biện, 11 vân kế cài hoa (dùng thêm dải môi cố định cho hoa), 12 tóc ngắn, 13 nửa búi, 14 dải trán. Mặt: 7 tươi cười, 8 huyết văn, 9 ngây thơ, 10 kiều diễm, 11 râu ba chòm, 12 hào sảng. Đã duyệt 25/12 (thẻ `TOC-09..14`, `MAT-07..12`), nằm trong gói game (#2845); người chơi chọn được khi `COSMETICS` có món |
| `lo-2/<cỡ>/hair-<mã>-{back,front}.png`, `face-<mã>.png`, `accessory-<mã>-<giới>.png` | như tờ cùng loại | lô tuỳ biến hai (mục 100.3, #2830), đã duyệt 25/12, nằm trong gói game; người chơi mặc được khi `COSMETICS` có món (#2999): kiểu tóc 15-20 và mặt 13-18 ở `client/scripts/avatar/dau-moi-2.mjs` (`TOC_MOI_2`, `MAT_MOI_2`), phụ kiện 7-10 ở `client/scripts/avatar/phu-kien-2.mjs` (`PHU_KIEN_2`, màu `PHU_KIEN_2_MAU`). Phụ kiện sau lưng (cánh, đuôi) tự khoét chỗ thân và tay áo, không cần thêm lớp. Mặt 13-18 dùng thêm dải vàng và chuôi (cố định) |
| `lo-3/<cỡ>/hair-<mã>-{back,front}.png`, `face-<mã>.png`, `accessory-<mã>-<giới>.png`, `weapon-<mã>.png` | như tờ cùng loại | lô ngoại hình ba (mục 100.3, #2830) ở `client/scripts/avatar/lo-3.mjs`: kiểu tóc 21-26 (`TOC_LO_3`: 21 đại biện khoen vàng, 22 lãng tử búi lệch, 23 nghịch phong cho nam; 24 đoạ mã kế, 25 vọng tiên cài nguyệt, 26 tề kiên băng đô cho nữ), mặt 19-24 (`MAT_LO_3`: 19 bạch mi chân nhân, 20 lệ châu, 21 dị đồng, 22 tàn nhang, 23 đao ngân, 24 khinh sa che diện; dùng thêm dải vàng và da), phụ kiện 11-14 ở `phu-kien-3.mjs` (`PHU_KIEN_3`, màu `PHU_KIEN_3_MAU`: 11 hộ thân phi kiếm, 12 pháp luân hào quang, 13 long giác long vĩ, 14 cổ cầm đeo lưng), ngoại hình vũ khí 8-13 (`KIEM_LO_3`, màu `KIEM_LO_3_MAU`: 8 thanh trúc trượng, 9 long cốt kiếm, 10 phong nguyệt phiến, 11 đào hoa chi, 12 lôi đình nhận, 13 bích ngọc tiêu). Vũ khí mới tự định hình bằng `hinh` trong hệ trục kiếm, mũi vẫn ngang mũi mẫu nên vệt chiêu bám đúng. Đã duyệt 25/12, nằm trong gói game; người chơi mặc được khi `COSMETICS` có món (#2999) (thẻ `TOC-21..26`, `MAT-19..24`, `PK-11..14`, `VK-08..13`) |
| `trang-phuc-2/<cỡ>/{outfit,cloak,boots}-<mã>-<giới>.png`, `hat-<mã>.png` | như tờ cùng loại | trang phục đợt hai (mục 100.3, #2831), bảng số + màu ở `client/scripts/avatar/trang-phuc-2.mjs` (`OUTFITS_TP2`, `MU_TP2`, `CHOANG_TP2`, `HAI_TP2`, màu `*_MAU`; trường `cho` = giới nên khai ở `for`). Y phục: 13 kiếm khách kình trang (nam), 14 Long văn cẩm bào (nam), 15 Bách điệp quần (nữ), 16 Phượng vũ hà y (nữ), 17 Mặc trúc trường sam, 18 Tinh hà đạo bào. Mũ: 5 nón rủ màn lụa, 6 phượng quan (nữ), 7 mạt ngạch ngọc (dải trán, KHÔNG phủ búi tóc), 8 mũ trùm dạ hành. Áo choàng: 5 hạc vũ, 6 viêm vân. Hài: 10 thêu hoa (nữ), 11 phi vũ. Mũ dùng thêm dải TRẮNG và môi (cố định), áo choàng 6 và hài 10, 11 dùng thêm dải vàng. Đã duyệt 25/12, nằm trong gói game TRỪ hài (đang vẽ lại, mục 106); người chơi mặc được khi `COSMETICS` có món (#2999) (thẻ `YP-13..18`, `MU-05..08`, `AC-05..06`, `HAI-10..11`) |
| `trang-phuc-3/<cỡ>/{outfit,cloak,boots}-<mã>-<giới>.png`, `hat-<mã>.png` | như tờ cùng loại | trang phục đợt ba (mục 100.3, #2831), bảng số + màu ở `client/scripts/avatar/trang-phuc-3.mjs` (`OUTFITS_TP3`, `MU_TP3`, `CHOANG_TP3`, `HAI_TP3`, màu `*_MAU`; `cho` = giới nên khai ở `for`). Y phục: 19 kim ô cà sa (nam), 20 thú bì chiến y (nam), 21 liên hoa vũ y (nữ), 22 linh lung hồ phục (nữ), 23 hải triều trường bào, 24 hồng mai trường sam. Mũ: 9 miện quan chuỗi ngọc (nam), 10 tai hồ ly (KHÔNG phủ búi tóc), 11 hoa quan bách sắc (nữ), 12 chiến khôi hồng anh (nam). Áo choàng: 7 long lân, 8 sơn thuỷ. Hài: 12 guốc mộc, 13 thiết giáp chiến ngoa. Đã duyệt 25/12, nằm trong gói game TRỪ hài (đang vẽ lại, mục 106); người chơi mặc được khi `COSMETICS` có món (#2999) (thẻ `YP-19..24`, `MU-09..12`, `AC-07..08`, `HAI-12..13`) |
| `lo-4/<cỡ>/hair-<mã>-{back,front}.png`, `face-<mã>.png`, `accessory-<mã>-<giới>.png`, `weapon-<mã>.png` | như tờ cùng loại | lô ngoại hình bốn (mục 100.3, #2830) ở `client/scripts/avatar/lo-4.mjs`: kiểu tóc 27-32 (`TOC_LO_4`: 27 chiến mào, 28 trường phát khoen đồng, 29 vân quyển ngắn cho nam; 30 tam hoàn vọng tiên, 31 song hoàn bên tai, 32 bím vương miện cho nữ), mặt 25-30 (`MAT_LO_4`: 25 liên ấn kim trang, 26 tuồng diện, 27 kính lưu ly, 28 hồng cân che mặt, 29 tuý tiên, 30 miêu tiếu; nét lọt ra ngoài mặt thì `matTile` bỏ), phụ kiện 15-18 (`PHU_KIEN_4`: 15 tán hoa sau vai, 16 linh điệp vờn quanh, 17 kiếm hạp, 18 linh tước đậu vai), ngoại hình vũ khí 14-19 (`KIEM_LO_4`: 14 phán quan bút, 15 nhật nguyệt luân, 16 thiên la tán, 17 linh xà tiên, 18 lang nha chuỳ, 19 câu hồn liêm), màu ở `*_MAU`. Sinh lại: `node client/scripts/avatar/gen-avatar.mjs`, thẻ: `node client/scripts/avatar/the-lo-4.mjs`. Đã duyệt 25/12, nằm trong gói game; người chơi mặc được khi `COSMETICS` có món (#2999) |
| `trang-phuc-4/<cỡ>/{outfit,cloak,boots}-<mã>-<giới>.png`, `hat-<mã>.png` | như tờ cùng loại | trang phục đợt bốn (mục 100.4 + 102.4, #2831), bảng số + màu ở `client/scripts/avatar/trang-phuc-4.mjs` (`OUTFITS_TP4`, `MU_TP4`, `CHOANG_TP4`, `HAI_TP4`, màu `*_MAU`; `cho` = giới nên khai ở `for`). Y phục: 25 vảy giáp chiến bào (nam, áo ngắn), 26 dược cốc thanh sam, 27 mẫu đơn cung trang (nữ), 28 lôi vân kình bào (nam), 29 nghê thường tam tầng (nữ), 30 kỳ bàn đạo bào. Mũ: 13 khăn thư sinh (nam), 14 mũ lông chồn, 15 ngân giác quan (nữ), 16 hồ diện cài tóc (KHÔNG phủ búi tóc). Áo choàng: 9 khổng tước, 10 thái cực. Hài: 14 tua cầu (nữ), 15 liệt diễm ngoa. Sinh lại: `node client/scripts/avatar/gen-avatar.mjs`, thẻ: `node client/scripts/avatar/the-trang-phuc-4.mjs`. Đã duyệt 25/12, nằm trong gói game TRỪ hài (đang vẽ lại, mục 106); người chơi mặc được khi `COSMETICS` có món (#2999) |
| `trang-phuc-5/<cỡ>/{outfit,cloak,boots}-<mã>-<giới>.png`, `hat-<mã>.png` | như tờ cùng loại | trang phục đợt năm (mục 100.4 + 102.4, #2831), bảng số + màu ở `client/scripts/avatar/trang-phuc-5.mjs` (`OUTFITS_TP5`, `MU_TP5`, `CHOANG_TP5`, `HAI_TP5`, màu `*_MAU`; `cho` = giới nên khai ở `for`). Y phục: 31 bạch cốt chiến giáp (nam, áo ngắn), 32 hỷ phục uyên ương, 33 băng tinh vũ y (nữ), 34 thoa y ngư ẩn (nam, áo ngắn), 35 thu phong lạc diệp, 36 sơn tộc ngân sức (nữ, áo ngắn). Mũ: 17 nón lá sen, 18 mũ đầu hổ, 19 ngũ liên bảo quan (nam), 20 bộ dao song trâm (nữ, KHÔNG phủ búi tóc). Áo choàng: 11 dạ dực, 12 phượng vĩ (gấu khoét bằng `khoet(u, ngang)` ở `ao-choang.mjs`). Hài: 16 liên đài (nữ), 17 thú trảo ngoa. Sinh lại: `node client/scripts/avatar/gen-avatar.mjs`, thẻ: `node client/scripts/avatar/the-trang-phuc-5.mjs`. Đã duyệt 25/12, nằm trong gói game TRỪ hài (đang vẽ lại, mục 106); người chơi mặc được khi `COSMETICS` có món (#2999) |
| `lo-5/<cỡ>/hair-<mã>-{back,front}.png`, `face-<mã>.png`, `accessory-<mã>-<giới>.png`, `weapon-<mã>.png` | như tờ cùng loại | lô ngoại hình năm (mục 100.4 + 102.4, #2830) ở `client/scripts/avatar/lo-5.mjs`: kiểu tóc 33-38 (`TOC_LO_5`: 33 thiền sư, `troc: true` = không nền tóc, 34 man hoang lông vũ, 35 khăn trùm hải khách cho nam; 36 linh xà kế, 37 đoản phát nơ bướm, 38 bách biện tây vực cho nữ), mặt 31-36 (`MAT_LO_5`: 31 thần mục, 32 tuyết liên trang, 33 kim giáp diện, 34 chiến văn, 35 lệ chí hồng thần, 36 băng vải chiến thương), phụ kiện 19-22 (`PHU_KIEN_5`: 19 tường vân hộ túc, 20 phù đăng dẫn lộ, 21 quy giáp hộ thân, 22 gùi linh thảo), ngoại hình vũ khí 20-25 (`KIEM_LO_5`: 20 bán nguyệt đao, 21 tam xoa kích, 22 vân tiêu phất trần, 23 song diện chiến phủ, 24 ngọc diện tỳ bà, 25 nguyệt linh trượng), màu ở `*_MAU`. Sinh lại: `node client/scripts/avatar/gen-avatar.mjs`, thẻ: `node client/scripts/avatar/the-lo-5.mjs`. Đã duyệt 25/12, nằm trong gói game; người chơi mặc được khi `COSMETICS` có món (#2999) |
| `lo-6/<cỡ>/hair-<mã>-{back,front}.png`, `face-<mã>.png`, `accessory-<mã>-<giới>.png`, `weapon-<mã>.png` | như tờ cùng loại | ngoại hình lô sáu (mục 100.4 + 102.4, #2830), bảng ở `client/scripts/avatar/lo-6.mjs` (`TOC_LO_6`, `MAT_LO_6`, `PHU_KIEN_6`, `KIEM_LO_6`, màu `*_MAU`). Tóc: 39 dương giác biện, 40 bán bạc phong sương, 41 tà kiên buộc lụa (nam), 42 khổng tước kế, 43 ngọc võng, 44 mẫu đơn thiên phát (nữ). Mặt: 37 long lân, 38 huyết lệ (nam), 39 nguyệt ấn (nữ), 40 phượng nhãn kim phấn (nữ), 41 quỷ nha diện, 42 ria cong lãng khách (nam). Phụ kiện: 23 điệp dực, 24 linh xà hộ thể, 25 song lệnh kỳ, 26 linh miêu tuỳ thân. Vũ khí: 26 cửu hoàn đại đao, 27 cổ thú cốt bổng, 28 lạc nhật cung, 29 vô tự thiên thư, 30 bàn xà mâu, 31 thất tinh cổ kiếm. Sinh lại: `node client/scripts/avatar/gen-avatar.mjs --lo-6 && node client/scripts/avatar/the-lo-6.mjs`. Đã duyệt 25/12, nằm trong gói game; người chơi mặc được khi `COSMETICS` có món (#2999) |
| `lo-7/<cỡ>/hair-<mã>-{back,front}.png`, `face-<mã>.png`, `accessory-<mã>-<giới>.png`, `weapon-<mã>.png` | như tờ cùng loại | ngoại hình lô bảy (mục 100.4 + 102.4, #2830), bảng ở `client/scripts/avatar/lo-7.mjs` (`TOC_LO_7`, `MAT_LO_7`, `PHU_KIEN_7`, `KIEM_LO_7`, màu `*_MAU`). Tóc: 45 ưng dực phát, 46 bình thiên miện (nam), 47 song loa kế, 48 nguyệt sa phủ phát (nữ). Mặt: 43 sương hoa ấn, 44 thất tinh điểm (nam), 45 hồ điệp trang (nữ), 46 bạch lăng che nhãn. Phụ kiện: 27 phượng vĩ, 28 linh phù hộ thể, 29 tiên hạc tuỳ thân, 30 tàn nguyệt sau vai. Vũ khí: 32 liên hoa đăng trượng, 33 trấn nhạc trọng kiếm, 34 phượng linh nhận, 35 thanh nguyệt kích. Sinh lại: `node client/scripts/avatar/gen-avatar.mjs --lo-7 && node client/scripts/avatar/the-lo-7.mjs`. **Chờ duyệt**, chưa vào gói game |
| `lo-8/<cỡ>/hair-<mã>-{back,front}.png`, `face-<mã>.png`, `accessory-<mã>-<giới>.png`, `weapon-<mã>.png` | như tờ cùng loại | ngoại hình lô tám (mục 100.4 + 102.4, #2830), bảng ở `client/scripts/avatar/lo-8.mjs` (`TOC_LO_8`, `MAT_LO_8`, `PHU_KIEN_8`, `KIEM_LO_8`, màu `*_MAU`), có sẵn góc chéo. Tóc: 49 liên hoa ngọc quan, 50 trường biện nhiễu cổ (nam), 51 bộ dao lưu tô, 52 ngân hà trường phát (nữ). Mặt: 47 ngậm cỏ lãng tử, 48 linh phù trấn ngạch, 49 kim liên che diện (nữ), 50 bán diện bạch hồ. Phụ kiện: 31 trận đồ hộ túc, 32 linh quy tuỳ thân, 33 cự bút đeo lưng, 34 băng tinh dực. Vũ khí: 36 kim cương xử, 37 huyết văn ma kiếm, 38 bích ngọc như ý, 39 lưỡng nghi kiếm. Sinh lại: `node client/scripts/avatar/gen-avatar.mjs --lo-8 && node client/scripts/avatar/the-lo-8.mjs`. **Chờ duyệt**, chưa vào gói game |
| `lo-9/<cỡ>/hair-<mã>-{back,front}.png`, `face-<mã>.png`, `accessory-<mã>-<giới>.png`, `weapon-<mã>.png` | như tờ cùng loại | ngoại hình lô chín (mục 100.4 + 102.4, #2830), bảng ở `client/scripts/avatar/lo-9.mjs` (`TOC_LO_9`, `MAT_LO_9`, `PHU_KIEN_9`, `KIEM_LO_9`, màu `*_MAU`), có sẵn góc chéo. Tóc: 53 tiểu kiếm trâm, 54 liên châu biện (nam), 55 san hô trâm, 56 nguyên bảo kế (nữ). Mặt: 51 đơn kính học sĩ, 52 kim tuyến liệt văn, 53 lem than lò đan, 54 lạc anh phiêu (nữ). Phụ kiện: 35 ngọc thố tuỳ thân, 36 thái cực đồ sau lưng, 37 phi thiên lụa, 38 đan lô phù không. Vũ khí: 40 thiết toán bàn, 41 hồng anh thương, 42 cẩm lý nhận, 43 toàn phong toản. Sinh lại: `node client/scripts/avatar/gen-avatar.mjs --lo-9 && node client/scripts/avatar/the-lo-9.mjs`. **Chờ duyệt**, chưa vào gói game |
| `lo-10/<cỡ>/hair-<mã>-{back,front}.png`, `face-<mã>.png`, `accessory-<mã>-<giới>.png`, `weapon-<mã>.png` | như tờ cùng loại | ngoại hình lô mười (mục 100.4 + 102.4, #2830), bảng ở `client/scripts/avatar/lo-10.mjs` (`TOC_LO_10`, `MAT_LO_10`, `PHU_KIEN_10`, `KIEM_LO_10`, màu `*_MAU`), có sẵn góc chéo. Tóc: 57 trụ phát triền thằng, 58 nhiễm sắc trường phát (nam; trường `nhuom` đổi màu đuôi tóc sang màu dây ở mọi hướng, kể cả chéo), 59 song hà bao kế, 60 đồng tâm kế (nữ). Mặt: 55 thức đêm luyện đan, 56 vũ hội kim diện, 57 nháy mắt tinh nghịch (nữ), 58 hàn sương ngưng mi. Phụ kiện: 39 liên đài hộ túc, 40 khổng tước khai bình, 41 trúc hùng tuỳ thân, 42 linh thuỷ mẫu. Vũ khí: 44 băng đường hồ lô, 45 ba tiêu phiến, 46 linh lung bảo tháp, 47 dược vương sừ. Sinh lại: `node client/scripts/avatar/gen-avatar.mjs --lo-10 && node client/scripts/avatar/the-lo-10.mjs`. **Chờ duyệt**, chưa vào gói game |
| `lo-11/<cỡ>/hair-<mã>-{back,front}.png`, `face-<mã>.png`, `accessory-<mã>-<giới>.png`, `weapon-<mã>.png` | như tờ cùng loại | ngoại hình lô mười một (mục 100.4 + 102.4, #2830), bảng ở `client/scripts/avatar/lo-11.mjs` (`TOC_LO_11`, `MAT_LO_11`, `PHU_KIEN_11`, `KIEM_LO_11`, màu `*_MAU`), có sẵn góc chéo. Tóc: 61 trĩ linh quan, 62 hồ lô kế (nam), 63 miêu nhĩ kế, 64 chiết phiến trâm (nữ). Mặt: 59 hổ văn, 60 tinh mâu, 61 phồng má hờn dỗi (nữ), 62 băng mũi nghịch ngợm. Phụ kiện: 43 lôi cổ hoàn, 44 song ngư hộ thể, 45 thiên thư triển quyển, 46 thiên thủ pháp tướng. Vũ khí: 48 tảo trần trửu, 49 phong xa luân, 50 độ giang tương, 51 kim thược khai quan. Sinh lại: `node client/scripts/avatar/gen-avatar.mjs --lo-11 && node client/scripts/avatar/the-lo-11.mjs`. **Chờ duyệt**, chưa vào gói game |
| `lo-12/<cỡ>/hair-<mã>-{back,front}.png`, `face-<mã>.png`, `accessory-<mã>-<giới>.png`, `weapon-<mã>.png` | như tờ cùng loại | ngoại hình lô mười hai (mục 100.4 + 102.4, #2830), bảng ở `client/scripts/avatar/lo-12.mjs` (`TOC_LO_12`, `MAT_LO_12`, `PHU_KIEN_12`, `KIEM_LO_12`, màu `*_MAU`), có sẵn góc chéo. Tóc: 65 hoả diễm phát, 66 kim luân kế (nam), 67 bách hoa hoàn, 68 kết nơ kế (nữ). Mặt: 63 quai nón hào hiệp (nam), 64 lè lưỡi trêu ghẹo, 65 hàm mai côi (nữ), 66 lôi ấn. Phụ kiện: 47 kim chung hộ thể, 48 cửu vĩ, 49 đào chi hộ thân, 50 đại hồ lô. Vũ khí: 52 thánh hoả cự, 53 nguyệt nha sản, 54 chiến kỳ, 55 tinh thần trượng. Sinh lại: `node client/scripts/avatar/gen-avatar.mjs --lo-12 && node client/scripts/avatar/the-lo-12.mjs`. **Chờ duyệt**, chưa vào gói game |
| `lo-13/<cỡ>/hair-<mã>-{back,front}.png`, `face-<mã>.png`, `accessory-<mã>-<giới>.png`, `weapon-<mã>.png` | như tờ cùng loại | ngoại hình lô mười ba (mục 100.4 + 102.4, #2830), bảng ở `client/scripts/avatar/lo-13.mjs` (`TOC_LO_13`, `MAT_LO_13`, `PHU_KIEN_13`, `KIEM_LO_13`, màu `*_MAU`), có sẵn góc chéo. Tóc: 69 lộc giác kế, 70 trúc diệp kế (nam), 71 phượng quan, 72 thỏ nhĩ kế (nữ). Mặt: 67 hàn thiết diện (nam), 68 ngủ gật, 69 âm dương diện, 70 kiếm ấn hồng trần (nữ). Phụ kiện: 51 kim tiền hộ thân, 52 linh khuyển tuỳ thân, 53 diều én, 54 vũ vân tuỳ thân. Vũ khí: 56 ngư can, 57 thiết oa, 58 thiên niên sâm, 59 sa ngư cự. Sinh lại: `node client/scripts/avatar/gen-avatar.mjs --lo-13 && node client/scripts/avatar/the-lo-13.mjs`. **Chờ duyệt**, chưa vào gói game |
| `trang-phuc-6/<cỡ>/{outfit,cloak,boots}-<mã>-<giới>.png`, `hat-<mã>.png` | như tờ cùng loại | trang phục đợt sáu (mục 100.4 + 102.4, #2831), bảng số + màu ở `client/scripts/avatar/trang-phuc-6.mjs` (`OUTFITS_TP6`, `MU_TP6`, `CHOANG_TP6`, `HAI_TP6`, màu `*_MAU`). Y phục: 37 cơ quan mộc giáp (nam, áo ngắn), 38 thanh hoa từ y (nữ), 39 dạ hành ảnh y (nam, áo ngắn), 40 thải điệp vũ quần (nữ), 41 nhật nguyệt đạo bào, 42 bách nạp y (nam, áo ngắn). Mũ: 21 ô sa cánh chuồn (nam), 22 mũ linh cô, 23 nhật luân bảo quang (vành hở ở cột giữa đầu để búi tóc KHÔNG bị giấu), 24 tai thỏ ngọc (nữ, giữ tóc). Áo choàng: 13 thiên diệp, 14 hổ bì (nam). Hài: 18 phong hoả luân, 19 thảo hài hành cước. Sinh lại: `node client/scripts/avatar/gen-avatar.mjs`, thẻ: `node client/scripts/avatar/the-trang-phuc-6.mjs`. Chờ duyệt, chưa vào gói tải |
| `trang-phuc-7/<cỡ>/{outfit,cloak}-<mã>-<giới>.png`, `hat-<mã>.png` | như tờ cùng loại | trang phục đợt bảy (mục 100.4 + 102.4, #2831), bảng ở `client/scripts/avatar/trang-phuc-7.mjs` (`OUTFITS_TP7`, `MU_TP7`, `CHOANG_TP7`, màu `*_MAU`). Y phục: 43 dung nham chiến giáp (nam), 44 tử đằng hoa y (nữ), 45 huyền nha vũ bào (nam), 46 kim lũ ngọc y. Mũ: 25 băng tinh quan, 26 mũ gấu trúc, 27 bảo tháp quan (nam). Áo choàng: 15 tinh không phi phong, 16 cẩm lý phi phong (nữ). Không có hài (khuôn hài gọn còn chờ duyệt). Sinh lại: `node client/scripts/avatar/gen-avatar.mjs --trang-phuc-7 && node client/scripts/avatar/the-trang-phuc-7.mjs`. **Chờ duyệt**, chưa vào gói game |
| `trang-phuc-8/<cỡ>/{outfit,cloak}-<mã>-<giới>.png`, `hat-<mã>.png` | như tờ cùng loại | trang phục đợt tám (mục 100.4 + 102.4, #2831), bảng ở `client/scripts/avatar/trang-phuc-8.mjs` (`OUTFITS_TP8`, `MU_TP8`, `CHOANG_TP8`, màu `*_MAU`), có sẵn góc chéo. Y phục: 47 xích nhật chiến bào, 49 bạch hổ chiến y (nam), 48 vân hải tiên y (nữ), 50 linh phù đạo bào. Mũ: 28 mũ bí vàng (thay mũ nấm vì trùng ý mũ 22), 29 mũ ếch xanh, 30 liệt diễm quan. Áo choàng: 17 anh đào (nữ), 18 thổ cẩm. Sinh lại: `node client/scripts/avatar/gen-avatar.mjs --trang-phuc-8 && node client/scripts/avatar/the-trang-phuc-8.mjs`. **Chờ duyệt**, chưa vào gói game |
| `trang-phuc-9/<cỡ>/{outfit,cloak}-<mã>-<giới>.png`, `hat-<mã>.png` | như tờ cùng loại | trang phục đợt chín (mục 100.4 + 102.4, #2831), bảng ở `client/scripts/avatar/trang-phuc-9.mjs` (`OUTFITS_TP9`, `MU_TP9`, `CHOANG_TP9`, màu `*_MAU`), có sẵn góc chéo. Y phục: 51 kim tiền bảo giáp, 53 tiên hạc trường bào (nam), 52 hoa đăng dạ y (nữ), 54 thiên la chu y. Mũ: 31 nón quai thao (nữ), 32 mũ thuyền giấy, 33 tổ chim non. Áo choàng: 19 huyết nguyệt lang, 20 cực quang (nữ). Sinh lại: `node client/scripts/avatar/gen-avatar.mjs --trang-phuc-9 && node client/scripts/avatar/the-trang-phuc-9.mjs`. **Chờ duyệt**, chưa vào gói game |
| `trang-phuc-10/<cỡ>/{outfit,cloak}-<mã>-<giới>.png`, `hat-<mã>.png` | như tờ cùng loại | trang phục đợt mười (mục 100.4 + 102.4, #2831), bảng ở `client/scripts/avatar/trang-phuc-10.mjs` (`OUTFITS_TP10`, `MU_TP10`, `CHOANG_TP10`, màu `*_MAU`), có sẵn góc chéo. Y phục: 55 phong sào kim y, 56 hướng dương hoa quần (nữ), 57 thanh đồng thú diện giáp (nam), 58 huỳnh hoả dạ y. Mũ: 34 mũ đầu lân, 35 hải loa quan (nữ), 36 mũ hoa đăng. Áo choàng: 21 kiếm trận (nam), 22 lưu ly. Sinh lại: `node client/scripts/avatar/gen-avatar.mjs --trang-phuc-10 && node client/scripts/avatar/the-trang-phuc-10.mjs`. **Chờ duyệt**, chưa vào gói game |
| `trang-phuc-11/<cỡ>/{outfit,cloak}-<mã>-<giới>.png`, `hat-<mã>.png` | như tờ cùng loại | trang phục đợt mười một (mục 100.4 + 102.4, #2831), bảng ở `client/scripts/avatar/trang-phuc-11.mjs` (`OUTFITS_TP11`, `MU_TP11`, `CHOANG_TP11`, màu `*_MAU`), có sẵn góc chéo. Y phục: 59 san hô hải y (nữ), 60 đồng cổ chiến bào (nam), 61 tuyết tùng trường sam, 62 linh cô lâm y (nữ). Mũ: 37 mũ gà trống, 38 mũ ấm trà, 39 mũ cá mập. Áo choàng: 23 kim long (nam), 24 hà đường (nữ). Sinh lại: `node client/scripts/avatar/gen-avatar.mjs --trang-phuc-11 && node client/scripts/avatar/the-trang-phuc-11.mjs`. **Chờ duyệt**, chưa vào gói game |
| `trang-phuc-12/<cỡ>/{outfit,cloak}-<mã>-<giới>.png`, `hat-<mã>.png` | như tờ cùng loại | trang phục đợt mười hai (mục 100.4 + 102.4, #2831), bảng ở `client/scripts/avatar/trang-phuc-12.mjs` (`OUTFITS_TP12`, `MU_TP12`, `CHOANG_TP12`, màu `*_MAU`), có sẵn góc chéo. Y phục: 63 viễn dương hàng bào (nam), 64 bàn đào tiên y (nữ), 65 yên vũ trường sam (nữ), 66 dạ miêu thường phục. Mũ: 40 mũ bánh bao, 41 mũ bạch tuộc, 42 mũ người tuyết. Áo choàng: 25 kim bằng (nam), 26 hồng kiều (nữ). Sinh lại: `node client/scripts/avatar/gen-avatar.mjs --trang-phuc-12 && node client/scripts/avatar/the-trang-phuc-12.mjs`. **Chờ duyệt**, chưa vào gói game |
| `khoi-dau/<cỡ>/{outfit,boots}-<mã>-<giới>.png` | như tờ cùng loại | bộ khởi đầu (mục 96.4, #2003 lát 2), bảng số + màu ở `client/scripts/avatar/do-khoi-dau.mjs` (`OUTFITS_KD`, `HAI_KD`; trường `cho` = giới nên khai ở `for`). Y phục: 9 võ phục luyện công, 10 nho sam đối khâm, 11 nhu quần lụa (nữ), 12 Lưỡng Nghi bào. Hài: 7 vải đế bằng, 8 cỏ bện, 9 ủng da hai đai; hài 7, 8 dùng thêm dải TRẮNG. Y phục đã duyệt 25/12 (thẻ `YP-09..12`), nằm trong gói game (#2845). Hài **chờ duyệt** (`HAI-07..09`, và `HAI-04..06` của shop), chưa vào gói: duyệt rồi thì chép tờ 40x52, thêm mã vào `boots` + màu ở client, bỏ mã khỏi `CHO_DUYET` ở `goi-avatar-game.test.ts` |
| `weapon-<mã>.png` | 8 ô vuông | mã `1` = kiếm mẫu; mã là id vũ khí (`ITEM_BY_ID`, hình theo trang bị) hoặc số = mã ô `weaponSkin` (ngoại trang, `4` = `ws_giao_hon`); bảng số `KIEM` ở `client/scripts/avatar/kiem.mjs`; kiếm ở 8 góc (0 = chỉ sang phải, mỗi bước 45 độ theo chiều kim đồng hồ), chuôi ở tâm ô. **Client đọc từ 24/12 (B):** ngoại trang `weaponSkin` CÓ hình (`AvatarArtManifest.weapon`, hiện `1`, `4`) THẮNG; không thì VŨ KHÍ ĐANG TRANG BỊ có hình (`AvatarArtManifest.weaponItems`, id món `slot: "weapon"`, hiện đủ 12) với bảng nhuộm RIÊNG: chính = `ItemDef.color`, phụ = màu độ hiếm (như thanh kiếm đeo sau lưng của bản dựng sẵn), ngoại trang lấy `WEAPON_SKIN_COLORS` (= `KIEM_MAU`, test canh); không trang bị / món chưa có hình dùng kiếm mẫu `1` (bảng chung, chỉ dùng dải thép / vàng / chuôi). Mỗi vũ khí là một khoá ngoại hình riêng nên người khác vũ khí không dùng chung hàng ghép |
| `anchors.json` | | bảng neo (mục 3) |

- **Cột** của lưới khung: `idle` 0-3, `walk` 4-9, `slash` 10-14, `cast_thrust` 15-18, `cast_sweep` 19-22, `cast_raise` 23-26, `cast_slam` 27-30, `cast_channel` 31-34, `run` 35-40, `hurt` 41-42, `die` 43-47, `meditate` 48-51. `die` / `meditate` không hướng ở `shared/`: client đọc hàng `down`, hai hàng kia vẫn vẽ đủ vì `parseAnchors` đòi mỗi hướng đủ mọi trạng thái. **Hàng**: `down`, `right`, `up`.
- **Hướng `left` = lật ngang CẢ KHUNG đã ghép của `right`** (kể cả kiếm đổi tay). Lớp nào lệch trái-phải theo thiết kế (`asym`) mới vẽ riêng hàng `left`; mẫu L0 chưa có lớp nào như vậy.
- Lớp THÂN (`body`, `boots`, `outfit`) riêng mỗi giới; lớp ĐẦU (tóc, mặt) và vũ khí dùng CHUNG hai giới.

## 2. Quy ước nhuộm

Mỗi điểm ảnh của lớp là **hoặc trong suốt hẳn, hoặc đặc hẳn (alpha 255)** và mang ĐÚNG một trong các màu quy ước dưới đây: **không màu lẻ, không khử răng cưa, không bán trong suốt**. Bộ ghép thay màu bằng so khớp CHÍNH XÁC (không theo khoảng cách màu).

Mỗi dải có **bốn sắc**: sáng, gốc, tối, và **mực viền** (viền nằm TRONG hình của từng lớp, cùng dải với vùng nó viền):

| Dải | Sáng | Gốc | Tối | Mực | Thay bằng |
| --- | --- | --- | --- | --- | --- |
| chính | `#f0a0c8` | `#d0508c` | `#902060` | `#501038` | `dyeA` của lớp (màu áo / màu hài) |
| phụ | `#a0f0e0` | `#40c8b0` | `#208070` | `#104038` | `dyeB` của lớp (viền, cổ, đai, dải buộc tóc) |
| da | `#ffe0c0` | `#f0b890` | `#c88860` | `#704030` | `SKIN_TONES[skin]` |
| tóc | `#8088a0` | `#505870` | `#303448` | `#181a28` | `HAIR_COLORS[hairColor]` (mày và mi mắt cũng dùng dải này) |
| mắt | `#90c0ff` | `#4080e0` | `#204890` | `#102040` | `EYE_COLORS[eyeColor]` |

Dải CỐ ĐỊNH (giữ nguyên khi ghép): thép `#f4f8ff #c2ccdc #8490a8 #2c3446`, trắng `#ffffff #e6e8ee #b8bcc8 #5a5e6c`, vàng `#ffe9a0 #e8b84a #a87820 #4a3210`, chuôi `#9a6a48 #6e4630 #482c1e #24140c`, môi `#e08078 #c0605a #904040 #602828`.

**Dải của một màu nhuộm** sinh từ MỘT màu gốc `c` (`rampOf` ở `client/scripts/avatar/compose.mjs`; bản đồ màu `DYE_PALETTE` chỉ cần lưu màu gốc):

- sáng = trộn `c` với `#fff8e8` 42 %; gốc = `c`; tối = trộn `c` với `#1a1830` 34 %; mực = trộn `c` với `#0c0a1c` 72 % (làm tròn từng kênh).

Lớp nào dùng dải nào: xem bảng `allowed` trong `avatar.test.ts` (thân: da + trắng; hài: chính + phụ; y phục: chính + phụ + trắng, thêm vàng cố định từ Kim Đan; tóc: tóc + phụ + vàng; mặt: tóc + mắt + trắng + môi, thêm vàng ở mặt 5 (ấn), da ở mặt 6 (sẹo); phụ kiện: chính + phụ, thêm vàng ở món 4, 5, chuôi + trắng ở món 1, dùng BẢNG RIÊNG `PHU_KIEN_MAU`; mũ: chính + phụ, thêm vàng ở mũ 1, 3, 4 và thép ở mũ 4, dùng BẢNG RIÊNG `MU_MAU`; kiếm 1: thép + vàng + chuôi; kiếm khác thêm chính + phụ + trắng, dùng BẢNG RIÊNG như hài: chính = `ItemDef.color`, phụ = màu độ hiếm, ngoại trang lấy `KIEM_MAU`).

## 3. Bảng neo (`anchors.json`)

Dùng CHUNG cho hai giới (khớp vai `shJX` trùng nhau; chỉ bề rộng thân khác). Trường:

- `cot` `{idle: 0, walk: 4, slash: 10, ...}`: cột ĐẦU của mỗi trạng thái trong lưới khung. **Trạng thái mới (L4) chỉ nối thêm cột ở cuối hoặc ở tệp riêng, không dời cột cũ**; bộ ghép đọc `cot`, không suy từ thứ tự của bảng hoạt ảnh.
- **`phien_ban`** tăng khi đổi bảng màu quy ước, hằng của `rampOf` (`#fff8e8` 42 %, `#1a1830` 34 %, `#0c0a1c` 72 %) hay nghĩa của một trường neo.
- `khung` `[rộng, cao]`; `neo_chan` `[x, y]`: điểm chân giữa-đáy (đế bàn chân thấp nhất luôn ở hàng `y - 1`: "khoá đất"; riêng khung 2 và 5 của `run` là nhịp bay, cả người nhấc 2 px; `die` từ khung 2 và `meditate` tựa bằng gối / tay).
- `o_dau` `{rong, cao, tam}`: cỡ ô đầu và vị trí TÂM ĐẦU trong ô. Đặt ô đầu sao cho `tam` trùng `head` của khung. `cat_toc` (TÙY CHỌN, thiếu = 0 = không cắt): khi đội mũ PHỦ ĐỈNH ĐẦU, các hàng của `hairBack` / `hairFront` trên hàng này không vẽ, để búi, quai tóc, trâm không lòi ra ngoài mũ. Mũ phủ đỉnh đầu = tờ mũ có điểm đặc ở cột `tam[0]` phía trên hàng `cat_toc` (đọc từ hình, không phải khai); dải buộc trán không có điểm nào ở đó nên tóc giữ nguyên.
- `o_vu_khi` `{canh, tam, so_goc}`: ô kiếm vuông, chuôi ở `tam`. Đặt sao cho `tam` trùng `weapon.x, weapon.y`.
- `thu_tu_lop`: thứ tự vẽ dưới -> trên THEO HƯỚNG. **Hướng `up`: `hairBack` vẽ TRÊN y phục** (tóc phủ lưng); hai hướng kia `hairBack` ở dưới thân.
- **Áo choàng (lớp `cloak`, ô ngoại trang `cloak`; client đọc từ 23/12, B):** tờ `cloak-<mã>-<giới>.png` CÙNG lưới khung với `outfit-<id>-<giới>.png`; lớp chỉ vẽ khi tên `cloak` có trong `thu_tu_lop` của hướng đó (gói thật: ngay SAU `outfit` ở cả ba hướng, tờ đã khoét sẵn chỗ đầu và tay) VÀ người chơi mặc áo choàng có hình (`AvatarArtManifest.cloak`, mặc định rỗng = không ai bị vẽ thêm); bảng nhuộm RIÊNG theo mã (`CHOANG_MAU`), không theo màu áo.
- `khung_hinh[hướng][hoạt ảnh][i]`: `head`, `hairPose` (cột của `hair-<mã>-back.png`), `facePose` (cột của `face-<mã>.png`: 1 = nhắm mắt ở `meditate` và `die` khung 2-4, còn lại 0; TÙY CHỌN: thiếu = 0), `handR`, `handL`, `footR`, `footL`, `weapon {x, y, ang, z}`; `weapon.z = "front"` thì kiếm vẽ TRÊN mọi lớp, `"back"` thì DƯỚI mọi lớp.
- **`phien_ban` 2 (mục 108.3, 108.4, #2987; bản đầy đủ ở mục 11 do N viết, client đọc ở `anchors.ts`, `anchors-v2.test.ts` canh):** thêm `nhom` (nhóm tờ: mỗi tờ lưới khung tách `<tờ>.png`, `<tờ>-chieu.png`, `<tờ>-chieu_cao.png`; `cot` đếm lại từ 0 trong MỖI nhóm, chồng cột chỉ kiểm trong cùng nhóm), `ms` (thời lượng khung), `tam_huong` + `huong_ve` năm hàng (`down_right`, `up_right`; hướng chéo trái = lật), và TÙY CHỌN mỗi khung (thiếu = như cũ từng byte): `doi: [dx, dy, cao, can]` (hình lệch `(dx, dy - cao)`, bóng lệch `(dx + can, dy)`; hướng trái đổi dấu `dx` và `can`; `can` thiếu = 0), `huong` (hướng nhìn RIÊNG của khung: thứ tự lớp VÀ hàng ô đầu theo hướng này, thân / y phục vẫn hàng của động tác), `lat: true` (lật ngang cả khung sau khi ghép, lật thêm nếu nhìn trái), `vet: [tờ, cột, dx, dy]` (vệt: cột của tờ FX, dời thêm). Kho client nạp tờ theo nhóm (`layer-store.ts`, `assets(lookKey, state)`): nhóm gốc `co_ban` giữ tên `<tờ>.png`, nhóm khác thêm đuôi `-<nhóm>`, chỉ tờ lưới khung tách; chỉ nạp nhóm của hoạt ảnh đang cần.

## 4. Hai điều bộ ghép cần biết

1. **Lớp y phục đã KHOÉT sẵn** chỗ bàn tay / đầu ở gần người xem hơn vải (vd bàn tay buông trước vạt áo): chỉ cần chồng lớp theo `thu_tu_lop`, không cần mặt nạ. Hệ quả: y phục vẽ theo ĐÚNG lưới khung của thân (không dùng lại cho bộ khung khác).
2. **Tóc, mặt, mũ, phụ kiện, vũ khí KHÔNG vẽ theo từng khung**: vẽ theo hướng (+ tư thế lay) rồi đặt theo neo. Kiểu tóc mới = 3 hướng x 2 tư thế.

## 5. Thêm y phục bằng dữ liệu

Y phục là một bảng số trong `OUTFITS` (`compose.mjs`), `outfitLayer` (`layers.mjs`) tự dựng đủ khung, hai giới, hai cỡ:

```js
dao_bao: {
  collar: "cheo", belt: true, hem: true, cuff: true,
  nam: { sleeve: { len: 0.72, flare: 1.5 }, skirt: { len: 1.62, flare: 1.4 } },
  nu:  { sleeve: { len: 0.8,  flare: 2 },   skirt: { len: 1.82, flare: 2.2 } },
}
```

`sleeve.len` 0..1 = phần cẳng tay được che, `flare` = độ loe cổ tay (px ở khung 48); `skirt.len` 0..2 = vạt dài tới đâu (1 = gối, 2 = cổ chân), `flare` = độ xoè. **Áo dài phủ tự nhiên (QUYET_DINH_M3 mục 102.3):** đứng yên che hài, bước đi mới ló mũi; `len` = 1,72 - 0,13 x (`flare` - 1,4) vì vạt càng xoè thì nét gấu càng dày (chỉnh thêm vài phần trăm khi `flare` lớn); hài không cao hơn hài mẫu quá 2 px. Hai điều này có test ở `avatar.test.ts`. Hoạ tiết theo tên áo (`ROBE_PATTERN`, thiết kế mục 4.3) là việc của L3.

### 5.1. Áo bào theo tên món (#2378)

Mười hai áo bào của game có hoạ tiết riêng theo tên món (`client/scripts/avatar/ao-trang-bi.mjs`, `ao-trang-bi-2.mjs`). **Chỉ áo có thẻ được người dùng tick phương án T mới vào game**: NV-03 bật cả ba áo mẫu, AO-04 .. AO-12 mỗi thẻ một áo. Người dùng tick đủ mười ngày 25/12/2026: **cả mười hai áo đã vào game** (#2839).

- **Client:** `AVATAR_ART_L0.outfitItems` đọc `client/src/gfx/avatar/robe-items.json` (tệp SINH, đừng sửa tay). Rỗng thì mọi người mặc bộ theo bậc như cũ. Áo đã bật dùng tờ `outfit-<id>-<giới>.png` và màu gốc `OUTFIT_ITEM_COLORS` (đúng màu trên trang duyệt); người chơi nhuộm thì màu nhuộm thắng; y phục ngoại trang thắng cả tờ lẫn màu.
- **Tờ tải lỗi:** kho lớp nạp bộ theo bậc và vẽ đúng hình cũ (`outfitFallbackOf`), không ném lỗi; thử lại mỗi `retryMs`, tải được thì `AvatarLayerStore.latest` cho khoá mới và hàng được ghép lại bằng tờ của món.
- **Hiệu ứng lặp quanh áo** (`hieuUngAo`, `hieuUngAo2`: khói, tuyết, bọt nước...) CHƯA vào game: đường này chỉ đưa lớp y phục.
- **Bộ nhớ:** mỗi tờ ~0,31 MiB sau giải mã. Bật đủ mười hai áo (24 tờ), riêng chúng dưới trần kho 24 MiB. Từ #2845 cả gói là 25,13 MB, hơn trần một chút: kho bỏ tờ dùng lâu nhất rồi nạp lại khi cần, trần KHÔNG nâng (#2542).

Khi có tick:

1. `npm run ao-mon:dong-goi -w server`: đọc sổ duyệt (chỉ đọc), dựng lại mọi tờ + danh sách; bỏ tick thì tờ cũ bị gỡ.
2. Sửa số áo ở ca "đủ mười hai áo đã duyệt" của `dong-goi-ao.test.ts`; ghi đường dẫn tờ mới và số tệp vào `CREDITS.md` mục gói L0, rồi `npm run assets -w client` để cập nhật các số đếm tự động.
3. `npm run check:budget`, `npm run check:credits`, `npm test`, xem trong Chrome rồi mở PR.

## 6. Kiểu tóc

Mã 1-8 = ô `hair` của `shared/src/cosmetics.ts`. Kiểu 1 là mẫu L0 (`layers.mjs`); kiểu 2-8 là các dòng của bảng `TOC` (`client/scripts/avatar/toc.mjs`): độ dài, độ rộng đuôi, kiểu mái (`ngoi` / `thua` / `lech` / `vuot`), tóc mai, kiểu búi (`cao` / `thap` / `quan` / `tram` / `duoi`), dải lụa, sợi bạc, tết. Thêm kiểu = thêm một dòng; test đòi đủ mọi mã của `shared/`, không che mắt, không chạm mép ô. Sợi bạc dùng dải TRẮNG cố định (không theo màu tóc), dải lụa và dây buộc dùng dải PHỤ (theo `dyeB`).

## 7. Giới hạn của mẫu L0

- Kiểu tóc dùng chung hai giới; mặt nhìn ngang còn đơn giản.
- Kiếm ngắn (13 / 10,5 px) và đòn chém lùi người để mọi khung nằm trong khung hình; muốn kiếm dài hơn thì bộ ghép phải cho lớp vũ khí tràn khung.
- Mọi mã trong `shared/src/cosmetics.ts` đã có hình. Bốn mũ và sáu phụ kiện đã vẽ và vào gói (24/12), chờ món trong `COSMETICS`. Mười món shop (`docs/art/ngoai-hinh/shop/`) chờ `COSMETICS` có món.

## 8. Bộ nhớ: tờ lớp giải mã ra RAM, kho chỉ giữ một phần (#2542, #2580)

**Dạng chỉ số màu (#2580).** Tờ thân / hài / y phục / áo choàng là lưới 2080 x 156 nhưng chỉ 3-20 % điểm đặc, alpha chỉ 0 hoặc 255 và mỗi tờ dùng <= 16 màu quy ước. Kho (`layer-store.ts`) đổi mỗi tờ đã giải mã sang **chỉ số màu** (`client/src/gfx/avatar/indexed.ts`: một byte mỗi điểm + bảng màu nhỏ) khi tờ đó thoả hai điều kiện: MỌI điểm alpha 0 hoặc 255, và <= 255 màu đặc. Không thoả thì giữ RGBA `w x h x 4` như cũ (bộ ghép nhận cả hai dạng, cùng kết quả từng byte: `compose.test.ts`). Một tờ lớn **0,31 MiB** thay vì 1,24 MiB; cả gói 64 tệp **8,92 MB** thay vì 35,65 MB; một ngoại hình 1,26 MB thay vì 5,05 MB. Trước đó đông người mặc đồ khác nhau (phủ đủ 64 tệp) làm kho bỏ rồi nạp lại 124-353 lần (C đo ở #2004; MID 6x còn 55 FPS).

**Vẽ lại món ĐÃ được tick:** đừng ghi đè thẻ `T` và tờ trong gói. Thêm mã vào `VE_LAI_SAU_DUYET` (`the-dau.mjs`): `T.png` giữ ảnh đã duyệt, bản mới thành phương án `U` để trang duyệt hỏi lại (trang so theo ngày, sửa đè trong ngày thì vẫn hiện "đã duyệt"). Mã vẽ giữ CẢ HAI bản: mã trần (`42`) vẫn vẽ bản đã duyệt nên gói game và gói 8 hướng sinh lại được, bản mới ở mã `42u` trong bảng `*_U` (không thuộc danh sách món nào). Được tick U thì đưa nét mới lên mã trần, sinh lại tờ, rồi bỏ mục `u`. Đang chờ: `TOC-42`, `VK-30`, `MU-18`.

**Hệ quả cho người làm hình: tờ mới PHẢI đổi được sang chỉ số màu**: alpha chỉ 0 hoặc 255 (không bán trong suốt, không khử răng cưa mờ), và <= 255 màu đặc. `goi-avatar-game.test.ts` đỏ nếu một tờ trong gói không đổi được (tờ như vậy tốn gấp bốn RAM). Tờ nằm ngoài quy tắc thì báo B / A trước khi chép vào gói.

**Cắt lề trống từng ô (#3007).** Trong tờ lưới khung (thân, hài, y phục, áo choàng, phụ kiện: 52 cột x 3 hàng ô 40 x 52) nhân vật chỉ chiếm giữa ô, lề trống chiếm phần lớn. Kho giữ cho mỗi ô một **hộp bao phần đặc** (`CroppedImage` ở `indexed.ts`: lề trái, lề trên, rộng, cao + chỉ số màu của hộp; ô trống không tốn điểm nào) cùng thư mục 12 byte mỗi ô (156 ô = ~1,8 KiB một tờ). Cỡ ô lấy từ tên thư mục cỡ (`40x52`, `cellOfSize`); chỉ năm lớp lưới khung bị cắt (`FRAME_GRID_LAYERS`), tờ tóc / mũ / mặt / kiếm vài trăm điểm nên giữ nguyên. Bộ ghép (`blitCropped` ở `compose.ts`) chỉ duyệt hộp bao nên ghép cũng nhanh hơn; hình ghép GIỐNG TỪNG BYTE dạng RGBA (`compose.test.ts`, kể cả ô lệch khung). Gói hiện tại (141 tờ) giải mã 25,13 -> **6,37 MiB** (ví dụ một tờ `body` 0,31 -> 0,10 MiB; y phục 17,33 -> 4,97 MiB cho cả 56 tờ). `check:budget` (`decodedSheetBytes(buf, dim, ô)`) đếm đúng cách đó, `goi-avatar-game.test.ts` canh hai số khớp từng tờ và đòi CẢ gói (kể cả món chưa bán) vừa trọn `AVATAR_STORE_CAP_MB`.

**Hệ quả cho người làm hình (cắt lề):** hộp bao càng chật càng rẻ, nên đừng vẽ điểm lẻ xa thân (một điểm đặc ở góc ô làm hộp phình ra cả ô); tờ đặc kín ô thì không co được (`goi-avatar-game.test.ts` đòi cả gói nhỏ hơn một phần ba dạng nguyên tờ). Cỡ khung đổi thì `anchors.json` `khung` phải khớp tên thư mục cỡ (test canh), không thì ô cắt lệch và tờ không co.

Trần RAM của cả hệ là `static.avatar.decodedMaxMb` = **32 MB** (A chốt, KHÔNG nâng). Kho giữ tối đa `AVATAR_STORE_CAP_MB` = **24 MiB** (`static.avatar.storeCapMb` ở `client/perf-budget.json` phải bằng số này, `scripts/avatar-budget.test.ts` canh); số byte kho đếm là `imageBytes` (chỉ số + bảng màu, hoặc `w x h x 4` cho RGBA) và `npm run check:budget -w client` mục 3b đếm đúng cách đó (`decodedSheetBytes`, `goi-avatar-game.test.ts` canh hai số khớp). Vượt trần thì bỏ tờ dùng lâu nhất (cùng các bản dựng tham chiếu nó), ngoại hình cần lại thì nạp lại từ bộ nhớ đệm của trình duyệt. Hệ quả:

- `check:budget` mục 3b in "RAM thực giữ tối đa" = `min(cả gói, 24 MB)` + một tờ đang giải mã, phải <= 32 MB. Với dạng chỉ số, gói còn dư chỗ gấp ba lần trước khi chạm trần 24 MB.
- **Một ngoại hình phải vừa trong kho**: tờ lớn nhất của mỗi ô (thân, hài, áo, áo choàng, tóc trước / sau, mặt, vũ khí) cộng lại <= 24 MB.
- Nếu gói lớn lên quá trần, cảnh đông làm kho bỏ rồi nạp lại: hàng ghép chờ như lúc chưa tải xong, không lỗi; số tờ đã bỏ ở `store.stats().evicted`.

**Lô 2-6 vào gói (25/12, #2986): cả gói vượt xa trần kho.** 376 tệp, giải mã **58,0 MiB** (trước 25,1). Trong đó y phục 32,2, phụ kiện 16,1, áo choàng 6,8; tóc, mặt, mũ, vũ khí cộng lại chỉ khoảng 1,1. Hình chưa có món trong `COSMETICS` thì không ai mặc được nên game chưa tốn thêm. **Đã xử lý ở #3007 (kho cắt lề từng ô, mục trên):** cả gói giải mã còn **14,99 MiB** nên `goi-avatar-game.test.ts` nay đòi CẢ gói (kể cả món chưa bán) vừa trọn `AVATAR_STORE_CAP_MB`, không còn lọc theo `COSMETICS`.

Tổng MiB các tờ KHÁC NHAU mà một nhóm người mặc ngẫu nhiên cần cùng lúc (60 lượt, có hạt cố định; mỗi người 70 % có áo choàng, 70 % có phụ kiện). Cột "cắt lề" là ƯỚC TÍNH từ hộp bao phần đặc của từng ô 40 x 52, chưa tính bảng vị trí ô (khoảng 1 KB mỗi tờ), chưa có mã:

| Số người | Gói cũ (TB / cao nhất) | Đủ lô 2-6 (TB / cao nhất) | Đủ lô 2-6, cắt lề từng ô (TB / cao nhất) |
| --- | --- | --- | --- |
| 20 | 11,7 / 13,3 | 14,8 / 17,1 | 3,6 / 4,2 |
| 30 | 14,5 / 15,8 | 20,2 / 22,9 | 5,0 / 5,7 |
| 50 | 18,0 / 19,2 | 28,5 / 31,7 | 7,2 / 8,0 |
| 100 | 22,3 / 23,9 | 41,2 / 45,2 | 10,4 / 11,4 |

**Đề xuất cho client (B): ĐÃ LÀM (#3007, #3021).** `indexed.ts` giữ mỗi ô một hộp bao; đo thật trên gói 376 tệp: 58,02 -> **14,99 MiB** (ước tính 14,6 + thư mục ô). Cắt theo từng dòng của ô chỉ còn 12,62 nhưng hơn có 16 % nên không làm. Không đổi tệp hình, không đổi trần.

**Trang ghép hàng được tạo TRƯỚC (#2594).** Hàng ghép của mọi người ghép lên các trang canvas 1000 x 416 (1,66 MB mỗi trang, trần theo bậc máy: Thấp 2 / Vừa 4 / Cao 8 / Rất cao 16, ghi ở `perf-budget.json` `pagesByTier`). Tạo một canvas mới tốn ~2,5 ms thật (~15 ms khi CPU chậm 6 lần) và không chia nhỏ được, nên nếu để lúc ghép thì khung đó vượt ngân sách "ghép CPU khung lâu nhất" (<= 4 ms quy về CPU 4x). Vì vậy:

- **Lúc dựng hệ (màn tải):** `AvatarController.prewarmInitialPages()` tạo sẵn `AVATAR_PREWARM_PAGES` = 4 trang đầu, kẹp bởi trần trang của bậc (Thấp 2, các bậc còn lại 4; các trang sau 4 vẫn tạo ở khung rảnh). Đông người vào cùng một lượt thì hàng chờ ghép không rỗng trong ~2 s đầu, không có khung rảnh nào để tạo trước từng trang, nên phải làm ở đây.
- **Giữa lúc chơi:** ở KHUNG RẢNH (không ghép hàng nào) sau khi có hàng được ghép, nếu trang cuối đầy >= `AVATAR_PREWARM_FILL` = 75 % và còn dưới trần thì tạo trước trang kế (`RowAtlas.lastPageFill`, `AvatarRowSurface.prewarm`). Số lần tạo ghi ở `createStats` của bề mặt.
- **Dọn:** khi bộ xếp hàng thu nhỏ thì chỉ huỷ trang NGOÀI số trang giữ sẵn (`warmFloor` = `prewarmPages` kẹp trong `[0, maxPages]`); `prewarmPages: 1` đúng bằng chỉ tạo trước trang đầu.
- **Giá phải trả:** tối đa 4 x 1,66 = 6,6 MB canvas dựng sẵn ngay ở màn tải, nằm trong ngân sách trang ghép đã tính, KHÔNG cộng thêm vào kho tờ lớp (24 MiB).
- **Số đo (50 bot, 390x844 DPR2, GPU thật, CPU 6x, thô / quy về 4x):** MID 16-19 / 10-13 ms -> 5,1-6,7 / 3,4-4,5 ms; LOW 22-23 / 14,5-15,5 -> 5,4-5,7 / 3,6-3,8; HIGH 14,4 / 9,6 -> 11,3 / 7,5 (đỉnh còn lại là một hàng ghép chậm, không phải tạo trang). FPS giữ 59,9-60.

**Tải lên GPU TỪNG HÌNH CHỮ NHẬT, không tải cả trang (#2004).** Phaser 3.90 `CanvasTexture.refresh()` tải lại CẢ trang (1,66 MB) bằng `texImage2D` mỗi lần: ~5,7 ms ở CPU 6x, và là khoản chênh lớn nhất giữa cờ bật / tắt ở bậc Thấp (hồ sơ CPU `--cpuprofile`: `texImage2D` +189 ms mỗi 10 s). `AvatarRowSurface.write` vẫn ghi hàng vào canvas của trang (cho `refresh()` và khôi phục ngữ cảnh GL) nhưng đồng thời xếp một BẢN SAO điểm ảnh của hàng (đã nhân alpha, bộ đệm dùng lại theo cỡ) vào danh sách chờ của trang; `flush` tải từng hình chữ nhật bằng `texSubImage2D` (gắn texture vào đơn vị 0 rồi trả lại texture đang gắn, như `_processTexture` của Phaser).
- **Lùi về `refresh()` cả trang** (kết quả luôn đúng vì canvas luôn được ghi) khi: texture không phải WebGL của Phaser (bản giả của test, canvas renderer), mất ngữ cảnh GL, texture lật dọc hoặc không `pma`, hình chữ nhật vượt trang, hoặc quá `ROW_UPLOAD_MAX_RECTS` = 8 hình chữ nhật / quá nửa trang tính theo byte đang chờ (một lần tải cả trang rẻ hơn). `partialUpload: false` ở `RowSurfaceOptions` tắt hẳn.
- **Số đo (50 bot, 390x844 DPR2, GPU thật, CPU 6x, máy yên, JS update p95, 2-3 lượt xen kẽ):** Thấp 7,5-7,6 -> 5,8-6,1 ms (bản không nén cũ 8,3-9,6 -> 6,2-6,6); Vừa 6,4-7,2 -> 6,4-6,5; Cao 7,4-7,5 -> 7,3-8,1 (ngang nhau trong nhiễu: ở bậc Vừa / Cao khung chậm là khung GHÉP, không phải khung tải trang). Thử thêm ở bậc Thấp: `uploadGapMs` 100 -> 250 chỉ bớt ~0,9 ms, nới độ trễ giành ghế 96 -> 192 px giảm đổi chỗ 21 -> 7 nhưng p95 KHÔNG đổi (p95 do số khung có tải trang quyết định); cả hai KHÔNG đưa vào.
- **Kiểm đúng điểm ảnh:** `e2e:ngoai-hinh-lop` đọc NGƯỢC mọi trang `avatar-page-*` từ texture GPU (framebuffer + `readPixels`) và so từng điểm với canvas trang (đặc: khớp đúng byte; nửa trong suốt: sai số 2), đồng thời đòi `texSubImage2D` đã chạy thật; đột biến tải lệch 1 hàng / bỏ tải / tắt đường tải đều ĐỎ.
- **Soi hàm nào tốn thời gian:** `PERF_DIST=<thư mục build không nén> node client/scripts/measure-mobile-perf.mjs --only <id> --cpuprofile <thư mục>` ghi `<id>.cpuprofile` của đúng cửa sổ đo (`vite build --minify false --outDir /dev/shm/... ` cho tên hàm đọc được).

Người đổi bậc máy hay kích thước trang: nâng trần trang thì nâng cả số trang tạo trước tương ứng, rồi đo lại bằng `node client/scripts/measure-mobile-perf.mjs --avatar --tier <bậc> --cpu 6` và đọc dòng "Ghép CPU khung lâu nhất".

## 9. Bộ động tác mới (#2832, #2833, CHỜ DUYỆT: thẻ NV-06 đứng, NV-07 đi, NV-08 chạy, NV-09 đánh, NV-10 trúng đòn, NV-11 ngã, NV-12 đả tọa, NV-13 .. NV-22 ra chiêu)

Mã ở `client/scripts/avatar/dong-tac.mjs`, thẻ ở `the-dong-tac.mjs`. `pose()` của `rig.mjs`, tờ lớp và gói game KHÔNG đổi: bộ mới truyền tư thế vào `composeFrame(S, look, dir, anim, f, P)`.

- **Khung:** đứng 8 x 170 ms, đi 8 x 65 ms, chạy 8 x 52 ms, đánh 7 x 40 ms, trúng đòn 4 x 85 ms, ngã 8 x 100 ms, đả tọa 8 x 220 ms, ba hướng vẽ. Khung 40x52, neo chân, `Z_ORDER` và bảng neo chung hai giới giữ nguyên.
- **Trường tuỳ chọn của tư thế** (thiếu thì ra đúng hình cũ từng byte): `tru` + `sai` (hông cao cố định, chân tính bằng động học ngược `chanToi`), `lac` (dồn người sang chân trụ), `vat` (gấu áo bay trễ), `nep` (nếp vạt chạy), `kiem` (giữ một góc và một phía kiếm suốt vòng lặp).
- **Ra chiêu cử động cả người** (mục 106 điểm 3; `ra-chieu.mjs`; thẻ NV-13 .. 17 bậc thường `cast_*`, NV-18 .. 22 bậc cao `cast_*_cao`): 10 khung, mỗi động tác là vài khung chốt rồi nội suy. Đòn chạm ở khung 3, đỉnh ở khung 4, giữ tới khung 6, thu về. Ngoài tư thế, `tuThe` trả thêm ba thứ client phải dùng khi nối:
  - `doi` {x, y, cao}: dời cả hình so với chỗ đứng (điểm ảnh, hướng trái thì lật dấu x); `cao` là phần rời đất, bóng chỉ dời theo x, y. Chỉ là hình, vị trí thật của nhân vật không đổi. `can` là phần dời trong khung đã trừ sẵn vào `doi`: tâm bóng = giữa khung + `doi.x` + `can`.
  - `huong`: hướng nhìn của RIÊNG khung đó (quét bậc cao xoay một vòng), thứ tự lớp lấy theo hướng này.
  - `lechVet(anim, f, dir)`: khung 3, 4 dùng lại cột vệt cũ 1, 2 của FX-02 .. FX-06, cộng độ lệch này để vệt bám mũi kiếm / bàn tay mới.
  - **Bộ nhớ, phải tính trước khi nối:** bộ cũ 20 cột ra chiêu; bộ này 50 cột bậc thường, 100 cột cả hai bậc (đếm số cột, chưa sinh thử tờ lớp). Kho 24 MiB ở mục "Đo" bên dưới gần chắc không chứa nổi cả hai bậc: cần bỏ khung giữ trùng, nạp riêng tờ ra chiêu, hoặc nâng trần. B và A chọn khi có tick.
- **Chém lên, quét lên** (mục 106 điểm 4; `fx-len.mjs`, xem ở NV-09, NV-15, NV-20): khi quay lưng, vệt là cung trăng khuyết trùm phía trên và hai bên đầu, tính từ TÂM ĐẦU của khung (`vetLen(S, 'slash' | 'cast_sweep', cột cũ, headAnchor)`), không chạm tóc hay mũ nào. Thay riêng hàng `up` của FX-01 và FX-04; ô vệt có lề 20 x 26 thay cho 10 x 10. Đánh thường cũng có `doi` như ra chiêu. Hiệu ứng chiêu hình quạt / đường hướng lên (lớp HU, `fxSlash`) là phần client: gốc vẽ phải dời lên trên đầu khi nhìn lên.
- **Áo dài phủ tự nhiên** (`phu`, QUYET_DINH_M3 mục 102.3): vạt dài hơn 1,25 rủ thẳng xuống, chân nhấc không kéo gấu lên. Đứng yên thì phủ kín hài; bước, chạy, xoạc chân thì cả gấu nhấc 2-3 px (`gau`) để ló mũi hài. Độ dài áo là của bảng y phục (#2838), động tác không tự kéo dài hay cắt ngắn; bảng đổi thì chạy lại `the-dong-tac.mjs`.
- **Tóc lay nhiều nấc:** `hair` từ 2 trở lên là cột thêm của tờ tóc sau (`TOC_LECH` ở `toc.mjs`). `anchors.ts` của client đã nhận `hairPose` tới 63.
- **Đánh (xuống, ngang):** khung 3 và 4 giữ đúng tay + kiếm của khung 2 và 3 bộ cũ nên vệt FX-01 dùng lại được (`VET_CHEM`: khung mới -> cột vệt cũ).
- **Đồ đi theo chuyển động (Dev I nhắc):** áo choàng cộng thêm `vat`; đồ đeo phất theo `phatTheoToc(hair)` thay cho cờ 0 / 1; hiệu ứng lặp quanh áo (`hieuUngAo`) không theo tư thế nên khi ngã phải tắt.
- **Áo / tóc / choàng mới không phải làm gì thêm:** `dong-tac.test.ts` dựng mọi món đang có trên mọi khung mới.
- **Đo trước khi đưa vào game (25/12, sinh thử đủ 40 tờ thân / áo / hài / choàng / phụ kiện của gói ở lưới 86 cột; cùng cách sinh, lưới cũ ra trùng từng byte 40/40 tờ đang có):**
  - Kho lớp: 12,64 -> 20,73 MiB (thêm ~0,13 khi tờ tóc sau đủ tám nấc), còn VỪA trần 24. Mỗi tờ 0,31 -> 0,51 MiB, một ngoại hình 1,57 -> 2,59 MiB. PNG của 40 tờ: khoảng 560 -> 894 KB.
  - Chỗ còn lại chỉ đủ khoảng sáu tờ, trong khi có 56 tờ đồ vẽ xong đang chờ duyệt. Ngay với lưới cũ, đủ 56 tờ cũng vượt 24 MiB (~30). Kho vượt trần thì bỏ rồi nạp lại, không lỗi, nhưng ca "cả gói vừa trần kho" ở `goi-avatar-game.test.ts` sẽ đỏ.
  - Ngã và đả tọa không có hướng mà tờ lớp vẫn chứa ba hàng: bỏ hai hàng thừa thì mỗi tờ còn 0,45 MiB (chưa làm, đụng cách đọc của bộ ghép).
  - **Trang ghép là chỗ KHÔNG đủ:** dòng 25 cột chứa 6 hàng đứng yên cũ, chỉ 3 hàng mới (đi: 4 -> 3). Mô phỏng 50 người vừa đi vừa đứng, 20 giây, hai trang của bậc Thấp: 12 chỗ ngồi thì số hàng bị gỡ 0 -> 79; bộ mới chỉ còn 0 khi hạ xuống 8 chỗ (9 chỗ: 16). Chỉ đi, không đứng thì 12 chỗ vẫn là 0.
  - Cách xử lý đã thử (số hàng gỡ ở 8 / 9 / 10 / 12 chỗ): giữ nguyên 0 / 16 / 44 / 79; đứng thở 6 khung 0 / 13 / 36 / 82 (không giúp); đứng 6 + đi 6 khung 0 / 0 / 0 / 16; trang 11 dòng (VRAM trang +37 %) 0 / 0 / 0 / 9. Đề xuất: giữ số khung và cỡ trang, hạ chỗ ngồi từ sáu xuống bốn người mỗi trang (bậc Thấp 12 -> 8); người ngoài số chỗ vẽ bản dựng sẵn. A chọn. Mới là mô phỏng ở hai trang, chưa đo trên Chrome thật.
- **Khi có tick (có logic, A review):** đổi số khung các trạng thái này ở `shared/src/avatar-anim.ts` (PR riêng), sinh lại mọi tờ lớp và tờ tóc sau, đo lại kho 24 MiB, trang ghép và số chỗ ngồi theo bậc.

## 10. Di chuyển 8 hướng (mục 106 điểm 2, #2985): mẫu NV-23 .. NV-26 ĐÃ DUYỆT (mục 108)

Mẫu một bộ: đạo bào, tóc 1, mặt 1, nam và nữ. Chưa có gì vào gói game.

- **Vẽ thêm hai góc, không phải bốn:** `down_right` và `up_right` (`goc-cheo.mjs`); hai góc trái là gương, như `left` hiện nay. Hình dựng từ khung xương chiếu ở 45 độ, đầu, tóc, mặt có nét riêng; không xoay hay bóp hình cũ. Mọi động tác ở mục 9 (kể cả ra chiêu bậc cao) đã dựng được ở hai góc này.
- **Vệt chém chéo:** `vetLen(..., headAnchor, 'up_right' | 'down_right')`; chéo lên vòng ngoài đầu, không chạm tóc.
- **Nhân ra mọi món (mục 108 điểm 4):** y phục, áo choàng, phụ kiện: XONG (N, `goc-cheo-mon.test.ts`). Tóc, mặt: XONG cho mọi mã trong bảng (N, `toc-mat-cheo.test.ts`). Mũ: XONG cho mọi mã (I, `mu-cheo.test.ts`). Còn lại: hài (I, chờ duyệt mẫu HM).
- **Tóc, mặt mới:** thêm dòng vào bảng là có góc chéo, không viết nhánh riêng. Tóc (`toc-cheo.mjs`): nền dựng từ `dai`, `rong`, `mai`, `mai_ben`; `sau` / `truoc` được gọi với `dir` là `down` / `up`, nét vẽ ra tách thành từng mảng liền rồi dời theo khối cầu đầu; đồ chỉ có một bên nằm bên gần. Mặt (`mat.mjs`): `them` nhận `trong` theo thứ tự mắt xa, mắt gần nên nét một bên dùng `trong.at(-1)` rơi vào mắt gần; nét lọt ra ngoài má bị bỏ. Sinh tờ: `toTocSau`, `toTocTruoc`, `toMat` ở `goi-v2.mjs`.
- **Mũ mới:** `ve` được gọi với nét thẳng (`sau` = false) hoặc sau lưng (`sau` = true) kèm `cheo`; thân mũ tròn giữ nguyên, đồ gắn trên mũ khai cách dời ở `CHEO_MU` (`mu-cheo.mjs`): `doi` (ngọc, chuỗi), `co` (cánh, sừng chìa hai bên), số (dời cả cụm bấy nhiêu bán kính đầu), `duoi` (thấy dải buông sau gáy). Mỗi loại đồ dùng một số bộ phận riêng thì mới dời riêng được. Khe mặt, vạt má, hình chỉ có một bên thì tự vẽ theo `cheo`. Sinh tờ: `toMu` ở `goi-v2.mjs`.
- **Cách làm cho y phục / choàng / phụ kiện mới:** không phải viết nhánh riêng cho góc chéo. Nét trang trí nhận khung xương đã đổi qua `khungNet(J)` (`layers.mjs`): `J.dir` là `down` / `up`, tâm ngực, eo, hông dời theo mặt trước (sau) của thân, bề ngang vai thu lại; `J.cheo` là hướng thật nếu cần. Phụ kiện mọc từ lưng thì thêm mã vào `SAU_LUNG` (`phu-kien-2.mjs`); cánh, cờ hai bên nhân bề ngang với `be(s)` cho bên xa ngắn lại.

**Đo bộ nhớ (25/12, sinh thử tờ thân, áo, hài của nam; một byte mỗi điểm như kho đang giữ):**

| Bộ | Cột | Ô mỗi tờ | MiB mỗi tờ | Ô khác nhau thật | PNG ba tờ (KB) |
| --- | --- | --- | --- | --- | --- |
| Đang có, 3 hướng vẽ | 52 | 156 | 0,31 | 133 | 46 |
| Động tác mới, 3 hướng | 101 | 303 | 0,60 | 284 | 98 |
| Động tác mới + bậc cao, 3 hướng | 151 | 453 | 0,90 | 425 | 151 |
| Động tác mới, 5 hướng | 101 | 505 | 1,00 | 474 | 167 |
| Động tác mới + bậc cao, 5 hướng | 151 | 755 | 1,50 | 709 | 258 |

- Bảng trên tính NGUYÊN Ô: trần kho 24 MiB chỉ chứa 24 tờ (5 hướng) hoặc 16 tờ (thêm bậc cao). Vì vậy tờ 5 hướng chỉ dùng cùng kho đã cắt lề (#3021).
- **Cắt tờ theo nhóm động tác: đã rút.** Kho cắt lề trống từng ô (#3021) thì tờ 5 hướng còn khoảng 0,23 MiB, nhẹ hơn tờ nguyên ô đang dùng (số đo ở #2985). Chỉ nên để riêng nhóm ra chiêu bậc cao, nạp khi cần.
- Chưa đo: trang ghép trên GPU (bậc Thấp sát trần 48 MB) và số hàng bị gỡ khi người chơi đổi hướng liên tục. Mỗi người vẫn chỉ cần một hàng tại một lúc, nhưng số hàng khác nhau phải giữ tăng từ 3 lên 5 mỗi động tác. Phải đo trên Chrome thật khi nối.

## 11. Gói hình phiên bản 2: động tác mới + 8 hướng (hợp đồng #2987)

Bộ sinh `client/scripts/avatar/goi-v2.mjs`; gói thử `docs/art/ngoai-hinh/thu-v2/40x52/` (nam: thân, đạo bào, hài 1, tóc 1, mặt 1, kiếm 1). Bộ ghép tham chiếu là hàm `ghep` trong `goi-v2.test.ts`: ghép từ tờ + bảng neo trùng từng điểm ảnh với bộ vẽ ở cả 755 ô. Gói game vẫn là phiên bản 1.

`anchors.json` giữ mọi trường của phiên bản 1, thêm hoặc đổi:

- `phien_ban: 2`, `tam_huong: true`, `huong_ve` năm hàng: `down, right, up, down_right, up_right`. `thu_tu_lop` có đủ năm khoá.
- `nhom`: `co_ban` (44 cột, tệp `<tờ>.png`), `chieu` (57 cột: đánh + ra chiêu, `<tờ>-chieu.png`), `chieu_cao` (50 cột: ra chiêu bậc cao, `<tờ>-chieu_cao.png`). **`cot` đếm lại từ 0 trong MỖI nhóm**, chỉ kiểm chồng cột trong cùng nhóm. Tờ ô đầu và tờ kiếm không tách nhóm; tờ tóc sau có 8 cột.
- `ms`: thời lượng mỗi khung của từng động tác.
- Mỗi khung có thêm trường TUỲ CHỌN, thiếu = không có gì:
  - `doi: [dx, dy, cao, can]`: hình đặt lệch `(dx, dy - cao)`; tâm bóng lệch `(dx + can, dy)`. `dx` đã trừ `can` nên bóng phải cộng lại. Hướng trái thì đổi dấu `dx` và `can`.
  - `huong`: hướng nhìn của riêng khung (quét bậc cao xoay vòng). Ô THÂN vẫn đọc ở hàng của động tác; thứ tự lớp VÀ hàng của ô đầu (tóc, mặt, mũ) lấy theo `huong`.
  - `lat: true`: ghép xong thì lật ngang cả khung (khung đang quay sang trái). Lật thêm lần nữa nếu người chơi nhìn trái.
  - `vet: [tờ, cột, dx, dy]`: khung có vệt, đọc cột `cột` của tờ FX, dời ô vệt thêm `(dx, dy)`. Tờ `slash`, `cast_*` là tờ đang có trong game (lề 10 x 10). Tờ `slash-len`, `cast_sweep-len` là vệt vòng quanh đầu ở `fx/`: hàng `up, up_right, down_right`, ô 80 x 104, lề 20 x 26, dùng cho hướng lên và hai góc chéo.
- **Vệt góc chéo của đâm, bổ, giơ tay, kết ấn** (`fx-cheo.mjs`): tờ `<đòn>-cheo` ở `fx/`, hàng `down_right, up_right`, ô và lề như tờ vệt đang có (60 x 72, lề 10 x 10), dùng cùng luật `vet`. Giơ tay nhìn chéo sau lưng thì bàn tay khuất sau đầu, nên quầng đã đẩy sẵn ra ngoài bóng người (`DAY_QUANG`): client đặt theo `vet`, đừng tính lại từ `handL`.
- Phiên bản 1 của `parseAnchors` từ chối gọn gói này nên không thể vẽ sai.

**Đo gói thử (MiB mỗi tờ):**

| Tờ | Nguyên ô, gói cũ | Cắt lề, gói cũ | Cắt lề, cơ bản | Cắt lề, `chieu` | Cắt lề, `chieu_cao` |
| --- | --- | --- | --- | --- | --- |
| Thân | 0,309 | 0,101 | 0,134 | 0,222 | 0,197 |
| Hài 1 | 0,309 | 0,016 | 0,022 | 0,035 | 0,029 |
| Đạo bào | 0,309 | 0,085 | 0,108 | 0,177 | 0,154 |

"Cắt lề" tính theo khung bao điểm đặc của từng ô, một byte mỗi điểm; chưa cộng bảng màu và chỉ mục của kho. Cả gói thử nặng 396 KB, riêng `anchors.json` 125 KB (nén gzip 14 KB).

### 11.1 Gói đủ mọi món (đo 25/12, chưa vào game)

`node client/scripts/avatar/goi-v2-du.mjs` vẽ bản v2 của mọi tờ đang có trong gói game và in số đo; thêm một thư mục làm tham số thì ghi gói ra đó. Khoảng 30 giây. Tờ ghi bằng PNG bảng màu 8 bit (`toPNGBang`), không mất nét, nhẹ hơn RGBA 28 %.

| Nhóm tờ | Tải cả gói | Một ngoại hình nặng nhất trong kho (cắt lề) |
| --- | --- | --- |
| Gói đang chạy (3 hướng, 375 tờ) | 3,1 MB | không đo lại |
| `co_ban` (kèm tóc, mặt, mũ, kiếm) | 3,1 MB | 0,68 MiB |
| `chieu` | 5,0 MB | 0,91 MiB |
| `chieu_cao` | 4,6 MB | 0,79 MiB |
| **Cả ba nhóm (743 tờ)** | **12,7 MB** | **2,38 MiB** |

- Tệp tải lười theo món và theo nhóm, nên người chơi không tải cả gói. Kho 24 MiB chứa khoảng 10 ngoại hình khác nhau hoàn toàn nếu ai cũng nạp đủ ba nhóm, khoảng 35 nếu chỉ nạp `co_ban`.
- **Đưa vào game theo lô (B chốt ở #2987, #3067):** gói v2 ở thư mục riêng, gói cũ giữ nguyên; client chỉ dùng v2 khi MỌI lớp của ngoại hình có trong `manifest.json` (`mon[lớp]` = các mã đủ hai giới và đủ nhóm tờ). Lệnh: `goi-v2-du.mjs <thư mục> --lo 2 --nhom co_ban,chieu`.

| Tới hết lô (`--lo`) | Món thêm vào | `co_ban` + `chieu` |
| --- | --- | --- |
| 1 | thân, hài 1, sáu y phục theo bậc, tóc 1, mặt 1, kiếm 1 | 0,8 MB |
| 2 | tóc 2-8, mặt 2-6, mũ 1-4, phụ kiện 1-6, áo choàng 2-4 | 1,1 MB |
| 3 | mọi món còn lại người chơi mặc được: trang bị rơi / rèn, ngoại trang có trong `COSMETICS` | 3,8 MB |
| 4 | y phục chưa mở bán | 6,6 MB |
| 5 | các món khác chưa mở bán | 8,1 MB |

- Mỗi lô thêm không quá 3 MB (mức của B: 3-4 MB mỗi PR). Xong lô 3 thì mọi ngoại hình mặc được hiện nay đều đủ tờ v2. Lô 3 đọc thẳng `COSMETICS`: món mới mở bán tự chuyển từ lô 4, 5 sang lô 3.
- **Hình chưa duyệt không vào gói:** bộ sinh so mã vẽ với tờ đang trong game và không ghi món bị lệch. Hiện mọi món đều khớp: bản vẽ lại chờ duyệt của tóc 42, mũ 18, kiếm 30 nằm ở mã riêng `42u`, `18u`, `30u` (#3070).
- Chưa đo: trang ghép trên GPU, phải đo trên Chrome khi nối.
- **Đã sinh vào game (26/12, client đọc sau cờ ở #3078):** cả năm lô, đủ ba nhóm: `client/public/assets/avatar-v2/40x52/`, 743 tờ, 13,4 MB kèm bảng neo. Đưa dở một nhóm (có tệp mà chưa cho client dùng) thì đặt `DANG_CHO` ở `goi-v2-du.mjs`. Sinh lại: `node client/scripts/avatar/goi-v2-du.mjs client/public/assets/avatar-v2/40x52 --lo 5 --nhom co_ban,chieu,chieu_cao --vet` (tự cập nhật danh sách tệp ở `CREDITS.md`).
- **Tờ vệt mới** (sáu tờ `-len` / `-cheo`) ở `client/public/assets/avatar-v2-fx/40x52/`: texture GPU, 1,38 MB nếu nạp hết, `check:budget` đã tính vào phần tĩnh. Bậc Thấp sau khi thêm: 41,2 / 48 MB.

## 12. Động tác đột phá (#3115, CHỜ DUYỆT, chưa vào game)

Bộ vẽ `client/scripts/avatar/dot-pha.mjs`, thẻ `the-dot-pha.mjs` (NV-27 nam, NV-28 nữ, NV-29 hai góc chéo). Mẫu một bộ: đạo bào, tóc 1, kiếm 1.

- 16 khung, 110 ms mỗi khung (1,76 giây), không lặp, năm hướng vẽ: ngồi xuống (0-2), vận khí (3-5), nhấc khỏi mặt đất (6-8), khí bung (9-12), đáp và đứng dậy (13-15).
- Mốc để nối hiệu ứng: `DOT_PHA.bung` = khung 9 (cột sáng nổ), `DOT_PHA.dap` = khung 13 (bụi chạm đất).
- Người nhấc lên bằng `doi.cao` như chiêu bậc cao, nên ô vẫn là 40x52. Mọi khung đều chừa đủ chỗ cho kiếm 1; kiếm dài hơn phải đo lại khi nhân ra.
- `vat.xoe` (mới): gấu áo phồng đều hai bên. Động tác cũ không khai nên hình giữ nguyên.
- Động tác không nằm trong `DONG_TAC`, nên gói v2 đang có không đổi tờ nào.

**Ước lượng khi nhân ra mọi món (nhóm tờ riêng, chỉ nạp khi có người đột phá):**

| | Số đo |
| --- | --- |
| Mọi món đang vẽ (184 tờ, hai giới) | khoảng 1,5 MB đĩa |
| Riêng món người chơi mặc được hiện nay | khoảng 0,69 MB đĩa |
| Mỗi ngoại hình đang đột phá, trong kho 24 MiB (cắt lề) | khoảng 0,24 MiB |

Tóc, mặt, mũ dùng lại cột đang có, không thêm tờ. Chưa đo trang ghép trên GPU: phải đo trên Chrome khi nối.
