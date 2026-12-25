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
| `lo-2/<cỡ>/hair-<mã>-{back,front}.png`, `face-<mã>.png`, `accessory-<mã>-<giới>.png` | như tờ cùng loại | lô tuỳ biến hai (mục 100.3, #2830), CHƯA vào gói game: kiểu tóc 15-20 và mặt 13-18 ở `client/scripts/avatar/dau-moi-2.mjs` (`TOC_MOI_2`, `MAT_MOI_2`), phụ kiện 7-10 ở `client/scripts/avatar/phu-kien-2.mjs` (`PHU_KIEN_2`, màu `PHU_KIEN_2_MAU`). Phụ kiện sau lưng (cánh, đuôi) tự khoét chỗ thân và tay áo, không cần thêm lớp. Mặt 13-18 dùng thêm dải vàng và chuôi (cố định) |
| `lo-3/<cỡ>/hair-<mã>-{back,front}.png`, `face-<mã>.png`, `accessory-<mã>-<giới>.png`, `weapon-<mã>.png` | như tờ cùng loại | lô ngoại hình ba (mục 100.3, #2830) ở `client/scripts/avatar/lo-3.mjs`: kiểu tóc 21-26 (`TOC_LO_3`: 21 đại biện khoen vàng, 22 lãng tử búi lệch, 23 nghịch phong cho nam; 24 đoạ mã kế, 25 vọng tiên cài nguyệt, 26 tề kiên băng đô cho nữ), mặt 19-24 (`MAT_LO_3`: 19 bạch mi chân nhân, 20 lệ châu, 21 dị đồng, 22 tàn nhang, 23 đao ngân, 24 khinh sa che diện; dùng thêm dải vàng và da), phụ kiện 11-14 ở `phu-kien-3.mjs` (`PHU_KIEN_3`, màu `PHU_KIEN_3_MAU`: 11 hộ thân phi kiếm, 12 pháp luân hào quang, 13 long giác long vĩ, 14 cổ cầm đeo lưng), ngoại hình vũ khí 8-13 (`KIEM_LO_3`, màu `KIEM_LO_3_MAU`: 8 thanh trúc trượng, 9 long cốt kiếm, 10 phong nguyệt phiến, 11 đào hoa chi, 12 lôi đình nhận, 13 bích ngọc tiêu). Vũ khí mới tự định hình bằng `hinh` trong hệ trục kiếm, mũi vẫn ngang mũi mẫu nên vệt chiêu bám đúng. **Chờ duyệt** (thẻ `TOC-21..26`, `MAT-19..24`, `PK-11..14`, `VK-08..13`), CHƯA vào gói game |
| `trang-phuc-2/<cỡ>/{outfit,cloak,boots}-<mã>-<giới>.png`, `hat-<mã>.png` | như tờ cùng loại | trang phục đợt hai (mục 100.3, #2831), bảng số + màu ở `client/scripts/avatar/trang-phuc-2.mjs` (`OUTFITS_TP2`, `MU_TP2`, `CHOANG_TP2`, `HAI_TP2`, màu `*_MAU`; trường `cho` = giới nên khai ở `for`). Y phục: 13 kiếm khách kình trang (nam), 14 Long văn cẩm bào (nam), 15 Bách điệp quần (nữ), 16 Phượng vũ hà y (nữ), 17 Mặc trúc trường sam, 18 Tinh hà đạo bào. Mũ: 5 nón rủ màn lụa, 6 phượng quan (nữ), 7 mạt ngạch ngọc (dải trán, KHÔNG phủ búi tóc), 8 mũ trùm dạ hành. Áo choàng: 5 hạc vũ, 6 viêm vân. Hài: 10 thêu hoa (nữ), 11 phi vũ. Mũ dùng thêm dải TRẮNG và môi (cố định), áo choàng 6 và hài 10, 11 dùng thêm dải vàng. **Chờ duyệt** (thẻ `YP-13..18`, `MU-05..08`, `AC-05..06`, `HAI-10..11`), CHƯA vào gói game |
| `trang-phuc-3/<cỡ>/{outfit,cloak,boots}-<mã>-<giới>.png`, `hat-<mã>.png` | như tờ cùng loại | trang phục đợt ba (mục 100.3, #2831), bảng số + màu ở `client/scripts/avatar/trang-phuc-3.mjs` (`OUTFITS_TP3`, `MU_TP3`, `CHOANG_TP3`, `HAI_TP3`, màu `*_MAU`; `cho` = giới nên khai ở `for`). Y phục: 19 kim ô cà sa (nam), 20 thú bì chiến y (nam), 21 liên hoa vũ y (nữ), 22 linh lung hồ phục (nữ), 23 hải triều trường bào, 24 hồng mai trường sam. Mũ: 9 miện quan chuỗi ngọc (nam), 10 tai hồ ly (KHÔNG phủ búi tóc), 11 hoa quan bách sắc (nữ), 12 chiến khôi hồng anh (nam). Áo choàng: 7 long lân, 8 sơn thuỷ. Hài: 12 guốc mộc, 13 thiết giáp chiến ngoa. **Chờ duyệt** (thẻ `YP-19..24`, `MU-09..12`, `AC-07..08`, `HAI-12..13`), CHƯA vào gói game |
| `lo-4/<cỡ>/hair-<mã>-{back,front}.png`, `face-<mã>.png`, `accessory-<mã>-<giới>.png`, `weapon-<mã>.png` | như tờ cùng loại | lô ngoại hình bốn (mục 100.3, #2830) ở `client/scripts/avatar/lo-4.mjs`: kiểu tóc 27-32 (`TOC_LO_4`: 27 chiến mào, 28 trường phát khoen đồng, 29 vân quyển ngắn cho nam; 30 tam hoàn vọng tiên, 31 song hoàn bên tai, 32 bím vương miện cho nữ), mặt 25-30 (`MAT_LO_4`: 25 liên ấn kim trang, 26 tuồng diện, 27 kính lưu ly, 28 hồng cân che mặt, 29 tuý tiên, 30 miêu tiếu; nét lọt ra ngoài mặt thì `matTile` bỏ), phụ kiện 15-18 (`PHU_KIEN_4`: 15 tán hoa sau vai, 16 linh điệp vờn quanh, 17 kiếm hạp, 18 linh tước đậu vai), ngoại hình vũ khí 14-19 (`KIEM_LO_4`: 14 phán quan bút, 15 nhật nguyệt luân, 16 thiên la tán, 17 linh xà tiên, 18 lang nha chuỳ, 19 câu hồn liêm), màu ở `*_MAU`. Sinh lại: `node client/scripts/avatar/gen-avatar.mjs`, thẻ: `node client/scripts/avatar/the-lo-4.mjs`. Chờ duyệt, chưa vào gói tải |
| `trang-phuc-4/<cỡ>/{outfit,cloak,boots}-<mã>-<giới>.png`, `hat-<mã>.png` | như tờ cùng loại | trang phục đợt bốn (mục 100.4 + 102.4, #2831), bảng số + màu ở `client/scripts/avatar/trang-phuc-4.mjs` (`OUTFITS_TP4`, `MU_TP4`, `CHOANG_TP4`, `HAI_TP4`, màu `*_MAU`; `cho` = giới nên khai ở `for`). Y phục: 25 vảy giáp chiến bào (nam, áo ngắn), 26 dược cốc thanh sam, 27 mẫu đơn cung trang (nữ), 28 lôi vân kình bào (nam), 29 nghê thường tam tầng (nữ), 30 kỳ bàn đạo bào. Mũ: 13 khăn thư sinh (nam), 14 mũ lông chồn, 15 ngân giác quan (nữ), 16 hồ diện cài tóc (KHÔNG phủ búi tóc). Áo choàng: 9 khổng tước, 10 thái cực. Hài: 14 tua cầu (nữ), 15 liệt diễm ngoa. Sinh lại: `node client/scripts/avatar/gen-avatar.mjs`, thẻ: `node client/scripts/avatar/the-trang-phuc-4.mjs`. Chờ duyệt, chưa vào gói tải |
| `lo-5/<cỡ>/hair-<mã>-{back,front}.png`, `face-<mã>.png`, `accessory-<mã>-<giới>.png`, `weapon-<mã>.png` | như tờ cùng loại | lô ngoại hình năm (mục 100.4 + 102.4, #2830) ở `client/scripts/avatar/lo-5.mjs`: kiểu tóc 33-38 (`TOC_LO_5`: 33 thiền sư, `troc: true` = không nền tóc, 34 man hoang lông vũ, 35 khăn trùm hải khách cho nam; 36 linh xà kế, 37 đoản phát nơ bướm, 38 bách biện tây vực cho nữ), mặt 31-36 (`MAT_LO_5`: 31 thần mục, 32 tuyết liên trang, 33 kim giáp diện, 34 chiến văn, 35 lệ chí hồng thần, 36 băng vải chiến thương), phụ kiện 19-22 (`PHU_KIEN_5`: 19 tường vân hộ túc, 20 phù đăng dẫn lộ, 21 quy giáp hộ thân, 22 gùi linh thảo), ngoại hình vũ khí 20-25 (`KIEM_LO_5`: 20 bán nguyệt đao, 21 tam xoa kích, 22 vân tiêu phất trần, 23 song diện chiến phủ, 24 ngọc diện tỳ bà, 25 nguyệt linh trượng), màu ở `*_MAU`. Sinh lại: `node client/scripts/avatar/gen-avatar.mjs`, thẻ: `node client/scripts/avatar/the-lo-5.mjs`. Chờ duyệt, chưa vào gói tải |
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

**Hệ quả cho người làm hình: tờ mới PHẢI đổi được sang chỉ số màu**: alpha chỉ 0 hoặc 255 (không bán trong suốt, không khử răng cưa mờ), và <= 255 màu đặc. `goi-avatar-game.test.ts` đỏ nếu một tờ trong gói không đổi được (tờ như vậy tốn gấp bốn RAM). Tờ nằm ngoài quy tắc thì báo B / A trước khi chép vào gói.

Trần RAM của cả hệ là `static.avatar.decodedMaxMb` = **32 MB** (A chốt, KHÔNG nâng). Kho giữ tối đa `AVATAR_STORE_CAP_MB` = **24 MiB** (`static.avatar.storeCapMb` ở `client/perf-budget.json` phải bằng số này, `scripts/avatar-budget.test.ts` canh); số byte kho đếm là `imageBytes` (chỉ số + bảng màu, hoặc `w x h x 4` cho RGBA) và `npm run check:budget -w client` mục 3b đếm đúng cách đó (`decodedSheetBytes`, `goi-avatar-game.test.ts` canh hai số khớp). Vượt trần thì bỏ tờ dùng lâu nhất (cùng các bản dựng tham chiếu nó), ngoại hình cần lại thì nạp lại từ bộ nhớ đệm của trình duyệt. Hệ quả:

- `check:budget` mục 3b in "RAM thực giữ tối đa" = `min(cả gói, 24 MB)` + một tờ đang giải mã, phải <= 32 MB. Với dạng chỉ số, gói còn dư chỗ gấp ba lần trước khi chạm trần 24 MB.
- **Một ngoại hình phải vừa trong kho**: tờ lớn nhất của mỗi ô (thân, hài, áo, áo choàng, tóc trước / sau, mặt, vũ khí) cộng lại <= 24 MB.
- Nếu gói lớn lên quá trần, cảnh đông làm kho bỏ rồi nạp lại: hàng ghép chờ như lúc chưa tải xong, không lỗi; số tờ đã bỏ ở `store.stats().evicted`.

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

## 9. Bộ động tác mới (#2832, #2833, CHỜ DUYỆT: thẻ NV-06 đứng, NV-07 đi, NV-08 chạy, NV-09 đánh, NV-10 trúng đòn, NV-11 ngã, NV-12 đả tọa, NV-13 .. NV-17 niệm chú)

Mã ở `client/scripts/avatar/dong-tac.mjs`, thẻ ở `the-dong-tac.mjs`. `pose()` của `rig.mjs`, tờ lớp và gói game KHÔNG đổi: bộ mới truyền tư thế vào `composeFrame(S, look, dir, anim, f, P)`.

- **Khung:** đứng 8 x 170 ms, đi 8 x 65 ms, chạy 8 x 52 ms, đánh 7 x 40 ms, trúng đòn 4 x 85 ms, ngã 8 x 100 ms, đả tọa 8 x 220 ms, ba hướng vẽ. Khung 40x52, neo chân, `Z_ORDER` và bảng neo chung hai giới giữ nguyên.
- **Trường tuỳ chọn của tư thế** (thiếu thì ra đúng hình cũ từng byte): `tru` + `sai` (hông cao cố định, chân tính bằng động học ngược `chanToi`), `lac` (dồn người sang chân trụ), `vat` (gấu áo bay trễ), `nep` (nếp vạt chạy), `kiem` (giữ một góc và một phía kiếm suốt vòng lặp).
- **Niệm chú** (`NIEM`, năm tư thế `cast_*`, 7 khung): nhập thế, lấy đà, chuyển, RA ĐÒN, giữ, ghì lại, thu về. Khung 3 và 4 giữ đúng tư thế cũ 1 và 2 (`VET_NIEM`) để vệt FX-02 .. FX-06 vẫn bám tay / mũi kiếm; tổng thời gian bằng bộ cũ.
- **Áo dài phủ tự nhiên** (`phu`, QUYET_DINH_M3 mục 102.3): vạt dài hơn 1,25 rủ thẳng xuống, chân nhấc không kéo gấu lên. Đứng yên thì phủ kín hài; bước, chạy, xoạc chân thì cả gấu nhấc 2-3 px (`gau`) để ló mũi hài. Độ dài áo là của bảng y phục (#2838), động tác không tự kéo dài hay cắt ngắn; bảng đổi thì chạy lại `the-dong-tac.mjs`.
- **Tóc lay nhiều nấc:** `hair` từ 2 trở lên là cột thêm của tờ tóc sau (`TOC_LECH` ở `toc.mjs`). `anchors.ts` của client đã nhận `hairPose` tới 63.
- **Đánh:** khung 3 và 4 giữ đúng tay + kiếm của khung 2 và 3 bộ cũ nên vệt FX-01 dùng lại được (`VET_CHEM`: khung mới -> cột vệt cũ).
- **Đồ đi theo chuyển động (Dev I nhắc):** áo choàng cộng thêm `vat`; đồ đeo phất theo `phatTheoToc(hair)` thay cho cờ 0 / 1; hiệu ứng lặp quanh áo (`hieuUngAo`) không theo tư thế nên khi ngã phải tắt.
- **Áo / tóc / choàng mới không phải làm gì thêm:** `dong-tac.test.ts` dựng mọi món đang có trên mọi khung mới.
- **Đo trước khi đưa vào game (25/12, sinh thử đủ 40 tờ thân / áo / hài / choàng / phụ kiện của gói ở lưới 86 cột; cùng cách sinh, lưới cũ ra trùng từng byte 40/40 tờ đang có):**
  - Kho lớp: 12,64 -> 20,73 MiB (thêm ~0,13 khi tờ tóc sau đủ tám nấc), còn VỪA trần 24. Mỗi tờ 0,31 -> 0,51 MiB, một ngoại hình 1,57 -> 2,59 MiB. PNG của 40 tờ: khoảng 560 -> 894 KB.
  - Chỗ còn lại chỉ đủ khoảng sáu tờ, trong khi có 56 tờ đồ vẽ xong đang chờ duyệt. Ngay với lưới cũ, đủ 56 tờ cũng vượt 24 MiB (~30). Kho vượt trần thì bỏ rồi nạp lại, không lỗi, nhưng ca "cả gói vừa trần kho" ở `goi-avatar-game.test.ts` sẽ đỏ.
  - Ngã và đả tọa không có hướng mà tờ lớp vẫn chứa ba hàng: bỏ hai hàng thừa thì mỗi tờ còn 0,45 MiB (chưa làm, đụng cách đọc của bộ ghép).
  - **Trang ghép là chỗ KHÔNG đủ:** dòng 25 cột chứa 6 hàng đứng yên cũ, chỉ 3 hàng mới (đi: 4 -> 3). Mô phỏng 50 người vừa đi vừa đứng, 20 giây, hai trang của bậc Thấp: 12 chỗ ngồi thì số hàng bị gỡ 0 -> 79; bộ mới chỉ còn 0 khi hạ xuống 8 chỗ (9 chỗ: 16). Chỉ đi, không đứng thì 12 chỗ vẫn là 0.
  - Cách xử lý đã thử (số hàng gỡ ở 8 / 9 / 10 / 12 chỗ): giữ nguyên 0 / 16 / 44 / 79; đứng thở 6 khung 0 / 13 / 36 / 82 (không giúp); đứng 6 + đi 6 khung 0 / 0 / 0 / 16; trang 11 dòng (VRAM trang +37 %) 0 / 0 / 0 / 9. Đề xuất: giữ số khung và cỡ trang, hạ chỗ ngồi từ sáu xuống bốn người mỗi trang (bậc Thấp 12 -> 8); người ngoài số chỗ vẽ bản dựng sẵn. A chọn. Mới là mô phỏng ở hai trang, chưa đo trên Chrome thật.
- **Khi có tick (có logic, A review):** đổi số khung các trạng thái này ở `shared/src/avatar-anim.ts` (PR riêng), sinh lại mọi tờ lớp và tờ tóc sau, đo lại kho 24 MiB, trang ghép và số chỗ ngồi theo bậc.
