# Khu dân cư thay sân trấn hình tròn (QUYET_DINH_M3 mục 114)

> Dùng cho: J (bố cục, hình), M (hình nhà / tường / cổng), A (vùng an toàn, review logic), D–H (dữ liệu, chạy kiểm). **Trạng thái: Lạc Hà và Uy Vân đã được duyệt (mục 115, 27/12) và bật mặc định; 13 nơi còn lại làm tiếp theo mục 114 điểm 4, có ảnh trong game cho người dùng xem trước khi bật.**

## 1. Có gì trong bản phác

- `client/scripts/khu-dan-cu/bo-cuc.ts`: bố cục Lạc Hà Trấn và Uy Vân Kinh, toạ độ ô của bản đồ thật. Năm trạm yêu tộc ở `bo-cuc-tram.ts`: rào tự quây theo mép vùng, đồ trấn lấy của chính trạm (KC).
- `nha.mjs`: bộ mảnh dùng chung (nhà 1 tới 3 tầng, tường, vọng lâu, cổng, cầu, giếng, đình, vườn thuốc, đài thử linh căn...). Vùng mới thêm một bảng màu trong `KIEU`.
- `ranh-vung.mjs`: rào / tường ngang, dọc và cổng của tám nơi còn lại (`raoNgang`, `raoDoc`, `congVung`), đi cùng nhà theo vùng của M (`nha-vung*.mjs`). Tờ xem: `docs/screenshots/khu-dan-cu/ranh-vung.png`. Chỉ là bộ mảnh; bố cục các nơi đó làm sau khi hai mẫu được duyệt.
- `loi-di-vung.mjs`: lối đi nằm sát đất: cầu ván (`cauVan`), bậc thềm (`bacThem`), sân đài (`sanDai`: võ trường Lang Hoang, đài luận kiếm Kiếm Trạch, sân băng Thiên Môn Hạ, sân tuyết Hàn Vân). Ô dưới cầu, thềm, sân phải đi được. Tờ xem: `docs/screenshots/khu-dan-cu/loi-di-vung.png`.
- `kiem.ts` + `khu-dan-cu.test.ts`: kiểm bố cục trên địa hình thật (mục 4).
- `npx tsx client/scripts/khu-dan-cu/phoi-canh.ts <thư mục>`: ghép ảnh mẫu. Nền do bộ vẽ nền của game dựng, NPC là hình đang dùng; đây **không phải ảnh chụp trong game**.

| Nơi | Vùng | Ý tưởng |
| --- | --- | --- |
| Lạc Hà Trấn | 39 x 29 ô, khuyết góc tây bắc vì là núi đá | Suối chảy qua trấn xuống hồ, cầu đá và cầu gỗ, phố chợ ba sạp, quảng trường có đài thử linh căn, dược đường và vườn thuốc ở bờ đông |
| Mị Ảnh, Hồ Lâm Hải (phác, game chưa dùng) | 30 x 17 ô bát giác, thêm sân trước cổng nam | Rào đuôi cáo, Điện Cửu Vĩ, giá mặt nạ, ao trăng góc đông nam, quán trà ở phố tây |
| Hương Hỏa, Ma Xà Hoang (phác, game chưa dùng) | Chữ S 30 x 17 ô, thêm sân trước cổng nam | Tường đất rắn bò uốn hai khúc, tháp rắn, sân hương ở khúc giữa, miếu nhỏ cạnh cửa tây |
| Thệ Ấn, U Hùng Lĩnh (phác, game chưa dùng) | 20 x 16 ô tựa hồ băng, cầu gỗ 6 ô ra cửa đông | Rào gỗ chẻ, sảnh gấu dưới gò cỏ, cọc thẻ thề và bàn sổ cạnh sảnh |
| Tranh Cường, Liệt Hổ Hoang (phác, game chưa dùng) | 31 x 18 ô vuông vức, cổng nam lệch đông theo cổng dịch chuyển | Rào cọc vằn, lầu trống trận kề võ đài cát có mộc nhân, sân rèn góc đông nam |
| Thính Kinh, Linh Viên Sơn (phác, game chưa dùng) | 31 x 18 ô khuyết góc, suối chảy qua | Giậu hoa quả, nhà hồ lô ở bờ tây, nhà cây hai bờ, cầu gỗ, chuông và bàn chép kinh |
| Hàn Vân (phác, game chưa dùng) | 29 x 20 ô, nửa bắc hẹp hơn, thêm sân trước cổng nam | Trạm núi ở ngã tư đường tuyết: trạm mái nhọn gắn sừng hươu, quán trọ, chuồng ngựa, chuông đồng, dây cờ; cổng bắc lệch đông theo đường lên núi |
| Âm Sương (phác, game chưa dùng) | 26 x 16 ô sát đầm phía bắc, thêm sân trước cổng nam | Làng chài bên đầm: nhà hội chài mái là con thuyền úp, sàn phơi cá, bốn nhà sàn mái cỏ; vào từ bắc bằng con đường giữa hai hồ |
| Hắc Phong (phác, game chưa dùng) | 27 x 14 ô, thêm sân trước cửa nam | Trại cản gió sau miệng hẻm đá: điện trại đầu trâu, nhà ván đè đá, lều da, hai chong chóng gió; cửa nam không có xà vì điểm hồi sinh ở sát đó |
| Thiên Môn Hạ (phác, game chưa dùng) | 30 x 21 ô khuyết góc đông nam vì có hồ băng, thêm sân trước cổng nam | Bến cuối dưới chân cổng trời: cổng trời hai tầng mái ở đầu trục bắc nam, vân các hai tầng phía tây, nhà đò và thuyền kê đà sát hồ phía đông, đình băng cạnh lò rèn ngoài trời; ra cửa đông bằng dải đất giữa hồ |
| Tiểu Phong Quan, Kiếm Trạch (phác, game chưa dùng) | 32 x 21 ô khuyết góc tây nam vì có hồ, thêm sân trước cổng nam | Quan ải của kiếm tu: tường kiếm gãy, cổng hai cự kiếm nối xích; kiếm đường và sân luyện phía tây, đình bia trơn, kiếm lư và lư xá phía đông |
| Vọng Quan, U Hồn Điện (phác, game chưa dùng) | 31 x 15 ô hình thoi khuyết góc, thêm sân trước cổng nam | Quỷ thị họp đêm dưới hai hồ có tháp hồn: rào cọc xương treo đèn xanh, bảy quầy lều chụm quanh sân bia bọ cạp, lửa ở hai cửa đông tây |
| Triều Khư (phác, game chưa dùng) | 32 x 18 ô, hơn một phần ba là nước, thêm sân trước cổng nam | Vịnh nước mở về phía tây: cầu ván nối đường tây vào bến, nhà sàn, hai thuyền neo làm quán, tháp đèn; lò rèn và quán trọ trên bờ đông |
| Tuyết Đao Quan (phác, game chưa dùng) | 37 x 32 ô kể cả sân trước cổng nam | Ải quan tường đá tựa vách đá phía tây: soái phủ hai tầng mái, sân ải, lều lính, hai vọng lâu, võ trường; cổng bắc có lầu, cổng nam để thấp vì lầu cao che điểm hồi sinh; giữ ao băng và khối đá có tượng sói (KC-06) |
| Uy Vân Kinh | 41 x 31 ô kể cả sân trước cổng | Tường đỏ bốn mặt, cổng thành có lầu, đại lộ 6 ô lên Trấn thủ điện, trận hộ thành khắc trên quảng trường, lầu đấu giá ba tầng, thuỷ tạ |

## 2. Việc cần làm trong `shared/` (A)

1. `town.zone` (#3174, A đang làm): danh sách chữ nhật theo ô. Có thì `inTown` tính theo hợp các chữ nhật, không có thì theo vòng tròn cũ. `inSafe`, bản đồ nhỏ và HUD dùng lại `inTown`; vòng tròn vẽ trên đất (`WorldScene`) bỏ khi có `town.zone`.
2. **Giữ `town.cx, cy` làm điểm hồi sinh.** Cả hai bố cục để trống chỗ này nên người chơi hồi sinh đúng chỗ cũ.
3. **`dangerAt` nên đo từ MÉP vùng mới.** #3174 đang định giữ `r` cho độ nguy hiểm; làm vậy thì trấn nuốt gần hết bãi săn cấp thấp:

   | Số ô săn được | Lạc Hà, nguy hiểm < 0,15 | 0,15 tới 0,3 | từ 0,3 | Uy Vân, < 0,15 | 0,15 tới 0,3 | từ 0,3 |
   | --- | --- | --- | --- | --- | --- | --- |
   | Hiện nay | 65 | 400 | 5564 | 96 | 414 | 8916 |
   | Bố cục mới, công thức cũ | 0 | 20 | 5171 | 0 | 0 | 8332 |
   | Bố cục mới, đo từ mép vùng | 126 | 749 | 4316 | 258 | 872 | 7202 |

   Cách đo từ mép (cùng độ dốc) giữ được bãi săn thấp nhưng vùng nguy hiểm cao hẹp lại, nhất là chỗ của trùm. Chạy lại `can-bang`, `check:content` và bộ dò chỗ sinh quái trước khi chốt.
4. Nhà, tường là vật đặt tay (`MapDef.props`, `PROP_KINDS`), không đổi ô. Nền, suối, cầu thì đổi trong tệp Tiled (`shared/maps/*.json`). Ô dưới cầu và sàn gỗ phải đi được.
5. Người chơi lưu vị trí nằm trong nhà / tường mới: khi đăng nhập dời ra ô trống gần nhất.
6. Chỗ hiện ra ở mọi cổng dịch chuyển giữ nguyên: bộ kiểm xác nhận đi được và không bị hình nào che.

## 3. Việc ở client (J, M)

- Nhà, cổng xếp lớp theo chân. Người của mình đứng sau mái hoặc sau cổng thì hình đó mờ đi.
- Tệp game đọc: `client/public/assets/khu-dan-cu/<bản đồ>.json` + hai tờ hình, sinh bằng `npm run khu-dan-cu -w client`. Kiểu dữ liệu và cách dùng ở `client/src/gfx/khu-dan-cu/data.ts`. Ảnh mẫu và tệp này dựng từ cùng một danh sách (`vat-khu.ts`). Sửa bố cục hay hình thì chạy lại lệnh trên, test đỏ nếu quên.
- Lớp vẽ (N): `client/src/gfx/khu-dan-cu/`, `khu-dan-cu-gate.ts` nằm trong gói cảnh, `khu-dan-cu-layer.ts` nạp lười. Xem thử bằng `?khudancu=1`; được duyệt thì thêm bản đồ vào `KHU_DAN_CU_APPROVED`, CÙNG lúc với va chạm và ô nền mới. Khu hiện thì tờ đồ trấn cũ (`ky-canh/lac_ha`, `ky-canh/uy_van-tran`) không vẽ nữa. Kiểm trong Chrome thật: `node client/scripts/check-khu-dan-cu.mjs` (sau khi build).
- Khác kỳ cảnh ở một điểm: nhà và tường chặn đường nên **bậc máy Thấp cũng phải vẽ**. Vì vậy tách hai tờ: `<bản đồ>.png` mỗi hình một khung, đủ vẽ cả khu; `<bản đồ>-dong.png` đủ khung cho đồ chuyển động, từ bậc Vừa mới tải.
- Bộ nhớ hình, tính cả đồ và cây: Lạc Hà 0,75 MB + 0,77 MB, Uy Vân 1,18 MB + 0,72 MB; trần 1,2 MB mỗi tờ (test canh, `check-perf-budget` tính theo bản đồ). Bậc Thấp đo 26/12 ở ca nặng nhất là 42,1 / 48 MB. Chưa đo khung hình trên điện thoại.
- Có sẵn, chỉ cần nối: làm mờ vật cao từ 3 ô khi che người (`gfx/scenery/occlusion.ts`), dời người chơi kẹt trong tường khi đăng nhập (`nearestFreeSpot`, `server/src/systems/movement.ts`).
- Đồ KC-07 và KC-17 dùng lại phần lớn trong bố cục mới. Kỳ cảnh KC-05 ở phía bắc, không đụng.

## 4. Bộ kiểm (đỏ khi sai)

Điểm hồi sinh và mọi NPC đứng được, đi bộ tới được; mọi cổng dịch chuyển tới được; đường rộng ít nhất 3 ô và không bị chặn; tên NPC không chồng nhau; nhà không đè nhau; ranh giới kín ngoài các cổng đã khai; gốc cây và chân đồ đứng trên đất; NPC, điểm hồi sinh không bị nhà hay cây che quá 10 %.

Chưa kiểm: bot tìm đường, nhiệm vụ, chỗ sinh quái thật (D–H làm khi có `town.zone`); 100 người đứng trong trấn.

## 5. Thứ tự

1. Người dùng duyệt hai mẫu. 2. A làm `town.zone` + `dangerAt`. 3. J, M đưa Lạc Hà vào game sau cờ tắt, rồi Uy Vân. 4. Nhân ra các nơi còn lại theo mục 114 điểm 4.
