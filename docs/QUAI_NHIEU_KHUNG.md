# Quái nhiều khung: hợp đồng client (mục 97, #2659)

> **Dùng cho ai:** Dev I / J (vẽ, đóng gói khung), Dev B (client chọn động tác), Dev A (duyệt hợp đồng, trạng thái server).
> **Trạng thái:** lát 1 = mô-đun thuần `client/src/gfx/anim/mon-motion.ts` + hợp đồng này. Game CHƯA đổi: hình mới chỉ vào gói khi người dùng tick (QUYET_DINH_M3 mục 97); tới lúc đó quái vẫn dùng đường cũ `mon-anim.ts` (hai khung đi + bốn hoạt ảnh một lần).

## 1. Nguyên tắc

- **Client tự suy động tác**, KHÔNG thêm trường state / tin nhắn: đứng / đi / chạy từ tốc độ đo được của vị trí (bản dựng client không có `speed` của quái, `client/build/strip-server-fields.ts`), đánh từ tin `fx` loại `mslash`, trúng đòn từ tin `dmg` có `target` là quái, chết từ việc quái biến khỏi state. Thiếu trạng thái nào thì ghi ở #2659 cho A quyết.
- **Thiếu thì rơi về cũ:** loài không có manifest (hoặc manifest hỏng, `parseMonMotion` trả `null`) dùng nguyên `mon-anim.ts`. Loài có manifest nhưng thiếu một động tác tuỳ chọn thì động tác đó bị bỏ qua (`tracker.has(...)` cho người gọi quyết định dùng hoạt ảnh cũ).
- **Chân không trượt:** đi / chạy chạy theo QUÃNG ĐƯỜNG: số chu kì = quãng đã đi / (`stride` x phóng hình). Bàn chân bám đất ở mọi tốc độ, kể cả khi quái chậm lại vì choáng / làm chậm.
- **Không đổi luật game:** giữ cỡ khung, neo chân, vùng va chạm; không đổi cân bằng. Tải theo bản đồ (lát sau).

## 2. Tên khung

`mon-<id>-<động tác>-<số>` (số từ 0), ví dụ `mon-lang-walk-3`. `<id>` là id loài trong `MONSTERS`. Bảy động tác:

| Động tác | Khi nào | Bắt buộc | Chơi |
|---|---|---|---|
| `idle` | đứng yên | có | lặp theo giờ (`ms` mỗi khung) |
| `walk` | đi (tốc độ đo >= ~6 px/s) | có | lặp theo QUÃNG ĐƯỜNG (`stride`) |
| `run` | chạy / đuổi (từ ngưỡng chạy) | tuỳ chọn (thiếu thì chạy bằng khung `walk`) | lặp theo quãng đường |
| `attack` | tin `mslash` của quái | tuỳ chọn | một lần; `hit` = khung đòn chạm đích |
| `hurt` | tin `dmg` trúng quái | tuỳ chọn | một lần; cắt ngang đánh (đòn đánh dở chạy tiếp theo giờ thật sau đó) |
| `die` | quái biến khỏi state | tuỳ chọn | một lần rồi giữ khung cuối |
| `special` | tru / vồ / lượn / trườn / đào đất...: chơi lúc ĐỨNG YÊN, cách quãng `everyMs` x (0,6..1,4), lệch theo id quái | tuỳ chọn | một lần; không bao giờ cắt ngang đi / đánh, bị trúng đòn / đánh cắt |

Thứ tự ưu tiên khi nhiều động tác cùng đúng: chết > trúng đòn > đánh > riêng > chạy / đi > đứng.

## 3. Manifest từng loài (JSON, `v: 1`)

```json
{
  "v": 1, "w": 40, "h": 40,
  "idle":    { "n": 4, "ms": 220 },
  "walk":    { "n": 8, "stride": 11.3, "ms": 90 },
  "run":     { "n": 6, "stride": 32.4, "ms": 70 },
  "attack":  { "n": 6, "ms": 75, "hit": 3 },
  "hurt":    { "n": 3, "ms": 90 },
  "die":     { "n": 6, "ms": 110 },
  "special": { "n": 6, "ms": 130, "name": "tru", "everyMs": 9000 },
  "runFrom": 60
}
```

- `w`, `h`: cỡ khung (pixel, nguyên 8..256). `n`: số khung (nguyên 1..32). `ms`: thời lượng MỖI khung (20..2000).
- `walk` / `run`: `stride` = quãng đường (pixel KHUNG, 0,5..500) bàn chân đi hết MỘT chu kì `n` khung (số I ghi trong PR, vd Hôi Lang đi 11,3 / chạy 32,4). Client nhân với hệ số phóng hình ra pixel thế giới. `ms` (tuỳ chọn) chỉ để suy tốc độ "tự nhiên" của dáng đi.
- `runFrom` (tuỳ chọn, px/s thế giới): từ đây trở lên là CHẠY. Thiếu thì lấy trung bình tốc độ tự nhiên của đi và chạy (`stride x scale / (n x ms)`), không đủ `ms` thì 60. Quái đi tuần ~ 0,35 x tốc độ, đuổi ~ 1 x tốc độ nên hai ngưỡng này thường cách nhau xa; hoạ sĩ chỉ cần chỉnh `runFrom` khi loài lạ.
- `attack.hit`: khung (0-based, `< n`) mà đòn chạm đích. Máy chủ phát `mslash` và trừ máu CÙNG LÚC, nên chưa dùng `hit` để lùi sát thương; số này để A quyết nếu muốn căn hiệu ứng trúng (`tracker.attackHit()`).
- Quy tắc đọc: KHÔNG tin tệp. Sai kiểu / ngoài khoảng / thiếu `v: 1`, cỡ khung, `idle`, `walk` -> bỏ cả manifest (rơi về cũ). Động tác tuỳ chọn hỏng chỉ bỏ riêng nó. Khoá lạ bị bỏ.

## 4. Liên hệ với trang duyệt của I

Bản U trên trang duyệt (`docs/art/tu-lam/manifest.json`, `dong_tac`) là MỘT dải ngang 39 khung theo thứ tự thở 4, đi 8, chạy 6, đánh 6, trúng 3, chết 6, riêng 6. Khi người dùng tick, bước đóng gói của I cần ghi thêm MANIFEST GAME theo mục 3 và cắt dải thành khung tên theo mục 2. Điều client cần từ I mỗi loài (ngoài hình): `stride` của đi và chạy, `hit` của đánh, `everyMs` và `name` của động tác riêng, và `runFrom` nếu loài chạy bất thường. Mọi số này hiện nằm trong `soDo` của từng loài ở `client/scripts/quai-khung/` (chỉ trong mã vẽ): đề nghị đưa vào manifest để client không phải đọc mã vẽ.

## 5. Chưa làm (các lát sau, sau khi hình được tick)

1. Nạp manifest + khung theo bản đồ (gói `map:<id>`, như cảnh quan), thiếu thì rơi về cũ; đo bộ nhớ ảnh trên điện thoại giả lập.
2. Nối `WorldScene` (`updateMonsterAnim`): một `MonMotionTracker` mỗi quái, gọi `markAttack` / `markHurt` từ nơi đã gọi `markMonAttack` / `markMonHurt`, `markDie` khi quái biến khỏi state, dọn xác sau `dieMs()`.
3. E2E Chrome thật (loài mẫu, kể cả giả tốc độ khung chậm): quái đứng thì thở, đi / chạy khớp tốc độ, đánh / trúng / chết đúng lúc; loài không có manifest không đổi.
