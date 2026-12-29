# Mở rộng bản đồ cho khoảng 20 người (QUYET_DINH_M3 mục 131): phần máy chủ

Bố cục và hình là việc của J / N (#3426, #3483; bản phác `client/scripts/khu-dan-cu/phac-lac-ha-rong.ts`, chờ người dùng tick KC-28/29). Tài liệu này chỉ quy định phần máy chủ và `shared/`.

## 1. Vùng lõi (bắt buộc trước khi nới bản đồ)
Hai công thức đang tính theo cỡ CẢ bản đồ, nên chỉ nới `w` / `h` là đổi phần đang chạy:

- `GameMap.dangerAt`: khoảng chia là nửa cạnh ngắn của bản đồ trừ bán kính trấn. Lạc Hà 96 -> 160 ô thì độ nguy hiểm ở mọi chỗ cũ tụt xuống, `minDanger` sinh quái lệch theo.
- `spawnMonster` cách cũ: rải ngẫu nhiên trên `worldW` x `worldH`, mật độ phần cũ còn khoảng 1/2,8.

Thêm `MapDef.core?: { w, h }` (ô, tính từ góc tây bắc). Có `core` thì `dangerAt` / `dangerRadius` và cách sinh cũ (cả trùm thế giới) dùng cỡ lõi; bỏ trống thì như hiện nay. Lạc Hà mở sang đông và nam, Hàn Giao giữ độ dời J đã chọn: nếu phần cũ không ở góc tây bắc thì `core` thêm `x, y`.

Ngoài lõi `dangerAt` bằng 1. Không dùng `dangerAt` để quyết gì ở vùng mới.

## 2. Vùng quái mới: danh sách riêng
`spawnZones` không dùng được: loài có vùng thì CHỈ sinh trong vùng, khai `lang` ở khu mới là phần cũ hết sói. Thêm `MapDef.outerZones?: readonly { monster, shape, x, y, w, h, count }[]`:

- mỗi vùng tự giữ `count` con (đếm theo vùng, `MonsterCtrl` nhớ chỉ số vùng), không tính vào `monsterCap`;
- con thuộc `outerZones` không làm đổi số con của phần cũ;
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
- Dịch chuyển xong: `syncPublicPos`, `forgetTarget`.

## 5. Đo trước khi bật
- `bench`: thêm ca 20 bot mỗi bản đồ đã nới, tick < 10 ms, byte mỗi client trong ngân sách.
- `can-bang` / `search-check` (D): thời gian tìm quái và thu nhập của một người ở bãi cũ không đổi quá sai số.
- Điện thoại bậc Thấp và dung lượng tải: theo mục 131 điểm 6 (J / C).

## 6. Thứ tự PR
1. `shared/`: `core`, `outerZones`, `waypoints`, `crowdFactor(n)` kèm kiểm và test (chưa bản đồ nào dùng, hành vi y nguyên).
2. Máy chủ: sinh / bổ sung theo `outerZones` và `crowdFactor`.
3. Máy chủ + client: dịch chuyển, Sơn Hà Đồ.
4. Lạc Hà 160x160 (sau khi người dùng duyệt KC-28/29), rồi Hàn Giao, rồi các bản đồ còn lại.
