# Mở rộng bản đồ cho khoảng 20 người (QUYET_DINH_M3 mục 131): phần máy chủ

Bố cục và hình là việc của J / N (#3426, #3483; bản phác `client/scripts/khu-dan-cu/phac-lac-ha-rong.ts`, chờ người dùng tick KC-28/29). Tài liệu này chỉ quy định phần máy chủ và `shared/`.

## 1. Vùng lõi (bắt buộc trước khi nới bản đồ)
Hai công thức đang tính theo cỡ CẢ bản đồ, nên chỉ nới `w` / `h` là đổi phần đang chạy:

- `GameMap.dangerAt`: khoảng chia là nửa cạnh ngắn của bản đồ trừ bán kính trấn. Lạc Hà 96 -> 160 ô thì độ nguy hiểm ở mọi chỗ cũ tụt xuống, `minDanger` sinh quái lệch theo.
- `spawnMonster` cách cũ: rải ngẫu nhiên trên `worldW` x `worldH`, mật độ phần cũ còn khoảng 1/2,8.

Thêm `MapDef.core?: { x, y, w, h }` (ô, phải chứa tâm trấn). Có `core` thì khoảng chia của `dangerAt` / `dangerRadius` và cách sinh cũ tính theo cỡ lõi; bỏ trống thì như hiện nay. Lạc Hà: `0, 0, 96, 96`. Hàn Giao (192x168): `32, 56, 128, 112` (số của J).

Công thức `dangerAt` giữ nguyên, không ép bằng 1 ngoài lõi: trấn Lạc Hà tính theo vùng nên mép lõi có chỗ mới 0,70, ép sẽ thành bậc nhảy. Ra ngoài nó tăng tiếp rồi tự chạm trần 1.

Những nơi đang quét cả bản đồ cũng phải giới hạn trong lõi (PR 2): thú triều (`farSpot`), trùm thế giới, `search-check`, `bench`, Sơn Hà Đồ (`client/src/map-overview.ts`; đất mới lấy loài từ `outerZones`). Phục kích (`ambush.ts`) không xảy ra ngoài lõi, để khu mới không bị mức cao nhất và thu nhập không đổi.

## 2. Vùng quái mới: danh sách riêng
`spawnZones` không dùng được: loài có vùng thì CHỈ sinh trong vùng, khai `lang` ở khu mới là phần cũ hết sói. Thêm `MapDef.outerZones?: readonly { monster, shape, x, y, w, h, count }[]`:

- mỗi vùng tự giữ `count` con (đếm theo vùng, `MonsterCtrl` nhớ chỉ số vùng), không tính vào `monsterCap`;
- con thuộc `outerZones` không làm đổi số con của phần cũ;
- nằm hẳn ngoài lõi;
- không chứa trùm (kiểm ở `GameMap`): trùm vẫn tối đa 6 mỗi bản đồ.

Mật độ mỗi vùng mới không cao hơn bãi cùng bậc ở lõi, để người chơi một mình không thu thêm.

## 3. Quái theo số người
Hệ số `k(n)` với `n` là số người đang ở NGOÀI khu an toàn của phòng: `n <= 8` thì 1; tăng đều tới 2,4 ở `n = 20`; không tăng nữa. Số đích mỗi nhóm = `round(cap * k(n))`, áp cho quái thường (cả `monsterCap` và `outerZones`), KHÔNG áp cho trùm. 63 con x 2,4 = khoảng 151 con, 7,5 con mỗi người.

- Chỉ đếm người ngoài khu an toàn: nhân vật phụ đứng ở trấn không làm quái đông lên.
- Người vắng đi thì không xoá quái đang sống, chỉ thôi bổ sung.
- `MAX_SPAWN_PER_TOPUP` giữ nguyên, nên quái tăng dần.
- Chỉ bật ở bản đồ đã có `core` (bản đồ chưa nới mà đông quái thì chật thêm). Bí cảnh, tháp, đấu trường không dùng.

## 4. Điểm dịch chuyển trong bản đồ
- `MapDef.waypoints?: { id, name, x, y }[]` (id duy nhất cả game). Mở khoá khi đi tới gần; lưu `waypoints: string[]` trong nhân vật, nạp qua hàm lọc id lạ.
- Tin nhắn mới `waypoint { id }` (đăng ký bằng `this.on`, tương thích ngược, không tăng `PROTOCOL_VERSION`).
- Điều kiện máy chủ kiểm: còn sống, đang đứng trong bán kính một điểm đã mở, đích đã mở và cùng bản đồ, 10 giây không giao chiến (cùng định nghĩa mục 130), không đang PK.
- Phải đứng ở điểm mới đi được, để nó không thành cách thoát thân giữa đồng. Người dùng muốn đi từ bất cứ đâu thì bỏ điều kiện này.
- Điểm ở trấn / trại mở sẵn cho mọi người.
- Không sinh quái trong 320 px quanh mỗi điểm (kiểm ở chỗ chọn điểm sinh, `outerZones` không phải khoét hình). Toạ độ đề xuất: bảng của J ở #3520.
- Dịch chuyển xong: `syncPublicPos`, `forgetTarget`.

## 5. Đo trước khi bật
- `bench`: thêm ca 20 bot mỗi bản đồ đã nới, tick < 10 ms, byte mỗi client trong ngân sách.
- `can-bang` / `search-check` (D): thời gian tìm quái và thu nhập của một người ở bãi cũ không đổi quá sai số.
- Điện thoại bậc Thấp và dung lượng tải: theo mục 131 điểm 6 (J / C).

## 6. Thứ tự PR
1. `shared/`: `core`, `outerZones`, `waypoints`, `crowdFactor(n)` kèm kiểm và test (chưa bản đồ nào dùng, hành vi y nguyên).
2. Máy chủ: sinh / bổ sung theo `outerZones` và `crowdFactor`.
3. Máy chủ + client: dịch chuyển, Sơn Hà Đồ.
4. Lạc Hà 160x160 (mục 132), Hắc Phong và Âm Sương 192x168 (mục 144; `tep-mo-rong.ts`) (`MO_RONG_BAN_DO` ở `shared/src/map.ts`, bố cục `client/scripts/khu-dan-cu/phac-lac-ha-rong.ts`), rồi Hàn Giao, rồi các bản đồ còn lại.
