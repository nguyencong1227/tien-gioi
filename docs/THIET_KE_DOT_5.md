# Thiết kế đợt 5: kỳ ngộ, thế cục, động phủ, linh thú, trận pháp (QUYET_DINH_M3 mục 121, #3423)

Trạng thái (31/12/2026): **B1 tới B5 đã có mã máy chủ** (B5 chờ dữ liệu trận, #3611; B4 chờ dữ liệu loài, #3599); giao diện và hình còn thiếu ghi ở từng mục và ở #3423. Mọi tính năng có cờ máy chủ, mặc định tắt; bật ở bản chạy thật cần người dùng đồng ý riêng. Số dưới đây là đề xuất, chốt sau mô phỏng.

Nguồn: bản sao Vạn Kiếp trên máy (chữ bỏ chữ Hán, ghi `NGUON_NOI_DUNG.md`); không lấy nội dung hợp hoan / khêu gợi.

Luật chung: máy chủ quyết định mọi kết quả; dữ liệu riêng chỉ gửi cho chủ; không tính năng nào cộng sức mạnh trong thách đấu, chặn đường, PK.

## B1. Kỳ ngộ dọc đường

Một biến cố có lời kể và lựa chọn tìm tới người chơi. Dùng chung khung với đoạt xá (`shared/src/doat-xa.ts`); đoạt xá là một loại kỳ ngộ. Nhiệm vụ "Kỳ ngộ:" ở NPC ẩn hiện có giữ nguyên, không liên quan.

- **Khi nào:** chỉ khi ở ngoài trấn (hoặc trong trấn với sự kiện khai `noi: "tran"`), không giao chiến, không trong bí cảnh / tháp / thách đấu / chặn đường. Tối đa một lần mỗi 30 phút chơi; mỗi sự kiện có hồi riêng.
- **Cách hiện:** hộp nhỏ, không khoá di chuyển. Không chọn trong 60 giây hoặc bị đánh thì đóng, không hậu quả.
- **Kết cục:** tu vi (tối đa 2% thanh bậc), vật phẩm, Linh thạch nhỏ (đi qua `changeCoin`, có trần ngày), suy yếu ngắn (`weakenMs`: sát thương lên quái -20% theo thời gian chơi, không tính thách đấu), cờ mở bước sau của chuỗi. Không mất kiếp, không tụt cảnh giới, không lấy đồ.
- **Đánh nhau:** đánh thật với quái sinh riêng cho người đó; không gieo xúc xắc.
- **Cờ:** `KY_NGO = off | on`; đoạt xá giữ cờ riêng `DOAT_XA`.

Lát: (1) mở rộng hợp đồng: `shared/src/ky-ngo.ts` (kiểu chung + Linh thạch + trần), đoạt xá dùng lại [A]; (2) máy chủ chọn sự kiện, hỏi, giải quyết, lưu hồi / cờ [A]; (3) hộp lựa chọn ở client [K hoặc G]; (4) dữ liệu 20 sự kiện đầu từ `encounters/hanh_dong`, `di_bao`, `di_tich` [G, E]; (5) mô phỏng thu nhập [D]; (6) test luật cứng [F].

## B2. Thế cục (sự kiện thế giới theo lịch)

Nguồn: `world/the_cuc` (15 mục).

- Mỗi lúc **một** thế cục cho cả máy chủ, báo trước 10 phút, kéo dài 20-30 phút, cách nhau vài giờ.
- Đợt đầu bốn loại: **thú triều** đánh một trấn (quái tràn tới rìa trấn, thưởng theo đóng góp, trấn vẫn an toàn); **huyết nguyệt** (quái mạnh hơn, rơi nhiều hơn); **bảo vật xuất thế** (một điểm trên bản đồ, đánh trùm giữ); **lễ hội** vùng (NPC, cửa hàng tạm).
- Lịch và chia thưởng dùng lại cách của trùm thế giới (`Hub.worldBoss`: ghi sổ trước khi trao). Cờ `THE_CUC`.

### B2.1 Thú triều (đề xuất, chưa viết mã)

Lịch và lời báo đã có (`theCucAt`, sự kiện `thu_trieu_lac_ha`, cờ `THE_CUC`). Phần còn lại chỉ chạy trong phòng của `mapId`; mỗi bản đồ một phòng nên sổ nằm trong `TheCucRuntime`, không cần `Hub`.

- **Ba đợt quái** sinh lúc bắt đầu, phút thứ 7 và phút thứ 14, ngay ngoài rìa trấn (`inTown` sai, ô không chặn). Quái không bước vào trấn (luật có sẵn), đợt cuối có một con đầu đàn (không phải trùm thế giới).
- **Loài:** quái thường đã có ở bản đồ đó (bậc hợp bản đồ), không thêm loài. Số con mỗi đợt tăng theo số người trong phòng, có trần (đề xuất 6 + 2 mỗi người, tối đa 30) để giữ ngân sách tick và băng thông.
- **Quái thú triều** không hồi sinh, không chiếm chỗ `monsterCap` (`topUpMonsters` bỏ qua chúng khi đếm, như trùm thế giới), không rơi đồ, không cho tu vi, không tính nhiệm vụ: thưởng chỉ đi một đường, tránh cày. Đánh chết người chơi thì như quái thường. Hết giờ thì quái còn lại biến mất.
- **Đóng góp** ghi theo linh hồn: sát thương thật trừ vào máu (không tính phần thừa). Đủ ngưỡng: tổng sát thương ít nhất bằng máu của hai con quái đợt đầu.
- **Thưởng** một lần mỗi linh hồn mỗi lượt khi thắng (hạ hết đợt cuối): tu vi tối đa `KY_NGO_TU_VI_PCT_MAX` (2%) thanh bậc và tối đa 20 Linh thạch qua `changeCoin`. Ghi đã nhận TRƯỚC khi trao. Thua (hết giờ): không thưởng, không phạt.
- **Người ở ngoài phòng** (qua cổng, rớt mạng) lúc chốt: mất phần thưởng.
- **Khởi động lại giữa lượt:** phòng dựng sau giờ bắt đầu thì bỏ lượt đó (như trùm thế giới), không sinh lại, không thưởng bù.
- **Kiểm:** test đơn vị (không quái vào trấn; quái không rơi đồ / tu vi; thưởng một lần; phòng dựng giữa lượt); `npm run bench` không đổi khi cờ tắt; D mô phỏng thu nhập trước khi bật ở bản thật.

### B2.2 Bảo vật xuất thế

Dùng chung khung và cờ với thú triều (`thu-trieu.ts`), chỉ khác:

- **Một thủ vệ** sinh lúc bắt đầu, xa trấn, ở vùng đủ nguy hiểm: tinh anh của loài dữ nhất trong ba loài thú triều, khí huyết bằng cả một đợt thú triều (theo số người, có trần). Người trong bản đồ đó được báo hướng so với trấn.
- **Thưởng** như thú triều (tối đa 2% thanh bậc và 20 Linh thạch, một lần mỗi linh hồn). Ngưỡng góp: sát thương bằng máu một con thường của loài đó.
- Thủ vệ không rơi đồ, không cho tu vi. Hết giờ thì biến mất. **Chưa có vật phẩm "bảo vật"**: chờ D mô phỏng thu nhập.

### B2.3 Lễ hội vùng (hợp đồng, máy chủ, dữ liệu 2 quầy và hộp cửa hàng đã vào main, theo cờ THE_CUC; còn chờ mô phỏng thu nhập của D)

Hai lễ đã có lời báo (`le_te_quan` ở Uy Vân, `hoi_ruoc_than` ở Lạc Hà). Theo mục B2 ở trên: "NPC, cửa hàng tạm". Đợt đầu **không thêm NPC, hình, hay vật phẩm mới**.

- **Cửa hàng tạm** mở ở một NPC bán hàng ĐÃ CÓ trong trấn của `mapId`, chỉ trong pha `dang_dien` của đúng lễ đó và đúng phòng (không ở bí cảnh / đấu trường). Hết lễ thì món lễ biến mất khỏi danh sách; tin mua tới muộn bị từ chối.
- **Bảng hàng** ở `shared/` (`LeHoiShopDef`: id sự kiện, npcId, món = id vật phẩm có sẵn, giá, số lượng tối đa mỗi lượt). Dữ liệu do E / D viết sau hợp đồng.
- **Không thành đường kiếm Linh thạch:** giá lễ không thấp hơn giá mua thường của món (nếu có bán) và luôn cao hơn giá bán lại; món chỉ rơi từ quái thì giá và số lượng do D mô phỏng. Kinh quyển, trang bị độc nhất, đồ nhiệm vụ không được vào bảng. Bộ kiểm bảng nối vào `check:content`.
- **Giới hạn mỗi linh hồn mỗi lượt** (`slot`), ghi TRƯỚC khi trao đồ (như thưởng thú triều). Sổ nằm trong `TheCucRuntime`; phòng dựng giữa lượt thì không mở hàng lễ, để khởi động lại không cấp lại hạn mức.
- Mua đi qua đúng đường của `shop` (`trySpendCoin`, túi đầy thì không mua gì). Tiền tiêu vào lễ là chỗ rút Linh thạch khỏi kinh tế.
- Cờ `THE_CUC` như các loại khác.
- **Lát:** (1) hợp đồng + bộ kiểm [A]; (2) máy chủ [A]; (3) dữ liệu 2 lễ [E], mô phỏng [D]; (4) hộp cửa hàng ở client [A / G].

## B3. Động phủ

Nguồn: `encounters/dong_phu`.

- Phòng riêng một người (dựng như phòng tạm bí cảnh), vào từ một NPC ở trấn; khách vào được khi chủ mời.
- Đợt đầu: kho cất đồ, 4 luống linh dược (chín theo giờ thật, có trần thu), bế quan hồi phục.
- Đợt sau: chủ cũ / kẻ lạ tìm tới (dùng khung kỳ ngộ).
- Mở từ Trúc Cơ; trả Linh thạch một lần. Cờ `DONG_PHU`.

## B4. Linh thú

Nguồn: `items/ngu_linh`, `enemies/yeu_thu/linh_thu*`, `encounters/ngu_linh`.

- Thuần dưỡng hoặc ấp trứng, nuôi lớn, đi theo người; mỗi lần một con.
- Đợt đầu **không gây sát thương**: nhặt giúp đồ, dẫn tới linh dược, một buff nhỏ ngoài PK (tối đa vài phần trăm).
- Hình mới, gửi người dùng duyệt. Băng thông: chỉ gửi loại và chủ, client tự cho đi theo. Cờ `LINH_THU`.

Đã viết (hợp đồng `shared/src/linh-thu.ts`, máy chủ `systems/linh-thu.ts`):

- Ấp một trứng mỗi lúc (1-48 giờ thật); mỗi loài một con; cho ăn tối đa 2 lần/ngày, cấp 1-3 (cần 0 / 6 / 18 lần). Hồ sơ nằm trong tệp nhân vật, giữ qua kiếp.
- Mỗi loài một tác dụng: nhặt giúp (40 / 80 / 120 px, chỉ đồ đang thuộc quyền chính chủ) hoặc buff 1 / 2 / 3 % tu vi, hồi phục (không tính trong thách đấu, đấu trường chặn đường) hay rơi đồ.
- Đợt đầu KHÔNG làm "dẫn tới linh dược".
- Còn lại: bảng loài và trứng (#3599), nguồn trứng / thức ăn và mô phỏng (#3600), giao diện và hình đi theo (sau khi hình được duyệt).

## B5. Trận pháp (nghề thứ ba)

Nguồn: `recipes/tran_phap` (59 công thức), `items/luyen_che/tran_phap`.

- Luyện trận bàn như hai nghề hiện có; đặt ngoài trấn, có hạn giờ, mỗi người một trận.
- Loại đợt đầu: tụ linh (thêm chút tu vi cho người đứng trong), hộ trận (giảm sát thương từ quái), khốn trận (làm chậm quái).
- Không đặt được trong thách đấu, chặn đường, quanh cổng. Cờ `TRAN_PHAP`.

## Thứ tự và phụ thuộc

B1 → B2 → B3 → B4 → B5 (đúng mục 121). B3 và B4 dùng khung kỳ ngộ của B1. Không mở quá hai tính năng lớn cùng lúc.

## Câu cần người dùng quyết

Không trả lời thì A giữ phương án ghi sẵn.

1. **Thế cục, thú triều:** quái có vào được trong trấn không? Giữ: **không**, trấn luôn an toàn.
2. **Động phủ:** bế quan có cho tu vi khi đã thoát game không? Giữ: **không**.
3. **Linh thú:** có cho đánh quái không? Giữ: **đợt đầu không**, để không lệch cân bằng.
4. **Trận pháp:** người khác đứng trong trận của mình có được lợi không? Giữ: **chỉ đồng đội và đồng môn**.
