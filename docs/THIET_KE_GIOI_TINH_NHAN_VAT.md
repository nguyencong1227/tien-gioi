# Thiết kế giới tính nhân vật (NV-02 "Người chơi (nữ)", duyệt đồ hoạ mục 77)

> Người viết: Dev A (1/12/2026). Nguồn yêu cầu: người dùng tick **NV-02 -> phương án A** (Xianxia Pixel Pack, CC0, "heroine") lúc 12:11 ngày 1/12 trên trang duyệt đồ hoạ (`~/TT/orchestra/DUYET_DO_HOA.json`). Bảng duyệt ghi hiện trạng "chưa có nhân vật nữ". **Tài liệu này CHỈ nói phần hợp đồng + máy chủ + luồng chọn**; việc vẽ (thân nữ, chân dung, ghép với NV-01 / NV-03 / NV-04) là của Dev B theo `docs/art/huong-moi/DUYET_TUNG_PHAN.md`.

## 1. Hiện trạng (đã đọc mã)
- Không có khái niệm giới tính / diện mạo ở đâu cả: `Player` (`server/src/schema.ts`) không có trường, `SavedPlayer` (`server/src/store.ts`) không có trường, `JoinOptions` (`shared/src/game.ts`) chỉ có `name`, `secret`, `token`, `v`, `beatMs`. Mọi người chơi dùng MỘT dáng.
- Hồ sơ nhân vật mới chỉ được tạo ở MỘT chỗ: `WorldRoom.createFresh` (`authLegacy` khi chưa có tệp, `authByToken` khi tài khoản đã đặt đạo hiệu nhưng chưa có hồ sơ). Cả hai nhận `JoinOptions` của chính lần vào đầu tiên.
- `persist` ghi `c.save = { ...c.save, ... }` nên MỘT trường mới của `SavedPlayer` được giữ nguyên qua mọi lần lưu mà không phải sửa `persist`.

## 2. Quyết định (A chốt; đổi được nếu người dùng muốn khác, xem mục 7)
1. Hai giá trị: `"nam"` | `"nu"`. Mở rộng sau bằng cách thêm vào `GENDERS` (mã số trong state = chỉ số trong mảng này, nên chỉ được THÊM Ở CUỐI).
2. **Chọn MỘT LẦN lúc tạo nhân vật, cố định sau đó.** Nhân vật đã có hồ sơ = `"nam"` (đúng dáng hiện có), không ai bị đổi hình bất ngờ. Đổi dáng sau khi tạo là tính năng riêng (cần giá / vật phẩm / nơi chốn: hỏi người dùng).
3. Thuộc về **nhân vật** (tệp hồ sơ), KHÔNG thuộc chân linh: luân hồi / kiếp mới giữ nguyên, qua cổng bản đồ khác vẫn giữ (phòng mới nạp lại hồ sơ).
4. **Chỉ là hình thức.** Không đổi chỉ số, cân bằng, rơi đồ, hội thoại. (Lời thoại NPC xưng hô theo giới tính nếu muốn là việc nội dung sau, không nằm trong lát này.)
5. Giá trị đến từ client được coi là KHÔNG tin: `sanitizeGender` kẹp mọi thứ lạ (kiểu sai, chuỗi lạ, `constructor`...) về `"nam"`; không bao giờ ném lỗi, không từ chối vào phòng vì giá trị này.

## 3. Hợp đồng `shared/` (PR riêng, chỉ sửa `shared/`, một dev khác review)
Tệp mới `shared/src/appearance.ts` (xuất ra từ `shared/src/index.ts`):
```ts
export const GENDERS = ["nam", "nu"] as const; // THỨ TỰ = mã số trong state; chỉ thêm ở cuối
export type Gender = (typeof GENDERS)[number];
export const DEFAULT_GENDER: Gender = "nam";
export const GENDER_NAMES: Record<Gender, string> = { nam: "Nam", nu: "Nữ" }; // chữ cho giao diện chọn
export function isGender(v: unknown): v is Gender;      // đúng một giá trị trong GENDERS (so khớp chính xác, không dùng `in`)
export function sanitizeGender(v: unknown): Gender;     // không phải Gender hợp lệ -> DEFAULT_GENDER
export function genderCode(g: Gender): number;          // chỉ số trong GENDERS (0 = nam, 1 = nữ)
export function genderOfCode(n: unknown): Gender;       // số nguyên hợp lệ -> GENDERS[n], còn lại -> DEFAULT_GENDER
```
- `JoinOptions.gender?: Gender` (tuỳ chọn). Chỉ có tác dụng khi `createFresh` tạo hồ sơ mới; nhân vật đã có hồ sơ thì BỎ QUA (không ai đổi dáng bằng cách gửi lại tin vào phòng).
- **KHÔNG tăng `PROTOCOL_VERSION`:** thêm trường tuỳ chọn vào `JoinOptions` và một trường vào state, client cũ không gửi / không đọc nên vẫn chạy (client cũ vẽ mọi người thành dáng nam, chấp nhận được). `MIN_PROTOCOL_VERSION` không đổi.
- Test `shared/`: bảng ca của `sanitizeGender` / `genderOfCode` gồm `undefined`, `null`, số, `"NU"`, `"nữ"`, `"constructor"`, `"__proto__"`, mảng, đối tượng; vòng `genderOfCode(genderCode(g)) === g` với mọi `g`; test canh `GENDERS` không trùng, `GENDER_NAMES` đủ khoá.

## 4. Máy chủ (PR của A, sau khi `shared/` vào main)
- `SavedPlayer.gender?: Gender` (`server/src/store.ts`); đọc bằng `sanitizeGender(save.gender)` ở MỌI chỗ nạp (không tin tệp; tệp cũ không có trường = nam). Đã kiểm: `savePlayer` ghi JSON nguyên khối (`{ ...p, updatedAt }`) và `PgPlayerStore` (`server/src/pg/game-store.ts`) lưu cả hồ sơ ở cột `data jsonb`, nên KHÔNG cần đổi cột / migrate.
- `WorldRoom.createFresh(name, secretHash, identity, gender)`: `authLegacy` và `authByToken` truyền `sanitizeGender(options?.gender)`; hồ sơ mới ghi `gender`. Đường `resume` không đọc `options.gender`.
- `Player.gender` (`server/src/schema.ts`): `@type("uint8") gender = 0`, CÔNG KHAI (người khác cần vẽ đúng dáng), gán MỘT lần ở `onJoin` bằng `genderCode(sanitizeGender(save.gender))`, KHÔNG đổi trong lúc chơi. Chi phí băng thông: thêm ~2 byte vào bản chụp đầy đủ mỗi khi một người chơi lọt vào vùng nhìn, 0 byte ở trạng thái ổn định (không có patch). Vẫn đo `npm run bench -w server` + `perf.test.ts` trước / sau và dán bảng vào PR.
- **Chưa cần** tin nhắn "đổi giới tính" nào, nên không thêm `this.on(...)`.
- Kiểm toán: không (không nhạy cảm).
- Test máy chủ (`WorldRoom.test.ts` tích hợp + đơn vị): (a) vào lần đầu với `gender: "nu"` => hồ sơ lưu `gender: "nu"` và `state.players[...].gender === 1`; (b) vào lần hai gửi `gender: "nam"` => vẫn `"nu"` (bỏ qua); (c) hồ sơ cũ không trường => 0; (d) giá trị rác (`"constructor"`, số, đối tượng) => nam, KHÔNG lỗi; (e) hai người ở hai phòng bản đồ: qua cổng vẫn giữ dáng; (f) `persist` không làm mất `gender` (đột biến: bỏ `...c.save` thì (b) / (e) đỏ). Đột biến riêng cho `sanitizeGender` (bỏ kiểm `isGender`) và cho `createFresh` (quên truyền).

## 5. Luồng chọn ở client (Dev B)
- **Chế độ tài khoản:** màn "Chọn đạo hiệu" (gọi `POST /api/character`, `server/src/character-service.ts`) thêm lựa chọn Nam / Nữ (mặc định Nam, ô hiện chữ Nam / Nữ; ảnh xem trước theo NV-01 / NV-02 làm ở lát sau, khi gói ảnh thân vào `main`). Lựa chọn KHÔNG đi qua `/api/character` (tránh đổi kho tài khoản + Postgres chỉ vì một thuộc tính hình thức) mà đi theo **lần vào phòng đầu tiên**: client giữ `tg.pendingGender` trong `localStorage` cho tới khi vào phòng thành công rồi xoá, và gửi nó trong `JoinOptions.gender` ở các lần vào cho tới lúc đó. Hở: người chơi tải lại trang và mất `localStorage` đúng khoảng giữa lúc đặt đạo hiệu và lần vào đầu thì rơi về Nam (chấp nhận, hiếm).
- **Chế độ cũ (đạo hiệu + mã bí mật):** ô chọn Nam / Nữ ở màn vào game, chỉ hiện khi đạo hiệu chưa có hồ sơ (máy chủ không cho client biết trước tên có tồn tại hay không, nên ô này luôn hiện ở lần tạo và bị bỏ qua nếu hồ sơ đã có; ghi rõ chữ "chỉ áp dụng khi tạo nhân vật mới").
- Vẽ: client đọc `player.gender` (0 / 1) -> `genderOfCode` -> chọn bộ ảnh thân / chân dung; thiếu ảnh nữ thì lùi về dáng nam (client phải chạy đủ khi thiếu tệp, như quy tắc gói riêng). Không đọc `x`, `y` của người khác (đã có quy tắc).
- Ngân sách gói tải (`client/perf-budget.json`): thân nữ + chân dung thuộc gói tải theo nhu cầu (đường ống `art:npc` / `art:player` của B), không vào gói khởi động. Ảnh từ Xianxia (CC0) vào được repo; ảnh từ gói riêng (Wuxia Lite, Sunnyside) KHÔNG vào repo (xem `docs/GIAY_PHEP_TAI_NGUYEN_RIENG.md`).

## 6. Thứ tự việc
| # | Việc | Ai | Phụ thuộc |
|---|---|---|---|
| 1 | PR `shared/`: `appearance.ts`, `JoinOptions.gender`, test | A | không |
| 2 | PR máy chủ: `SavedPlayer.gender`, `createFresh`, `Player.gender`, test + bench | A | 1 |
| 3 | Giao diện chọn Nam / Nữ + `tg.pendingGender` + đọc `player.gender` (dáng nam như cũ khi thiếu ảnh nữ) | B | 1 (có thể làm song song với 2 bằng máy chủ giả) |
| 4 | Ảnh thân nữ / chân dung nữ + ghép với NV-03 (áo theo trang bị) + NV-04 (chém) theo phương án đã duyệt | B | 3 |
| 5 | Bot / thử tải gửi `gender` (không bắt buộc), bộ chơi thử AI chọn nữ một lượt | C / H | 2 |

## 7. Câu hỏi mở cho người dùng (không chặn việc 1-3; A chọn hướng an toàn)
- Có cho **đổi dáng sau khi tạo** không (nhân vật cũ đang là Nam, muốn thành Nữ)? A chọn: KHÔNG ở lát này; nếu có thì là một vật phẩm / dịch vụ riêng có giá (Linh thạch), server quyết định, ghi kiểm toán.
- Lời thoại NPC xưng hô theo giới tính (Thiếu hiệp / Nữ hiệp)? A chọn: chưa; để Dev E làm sau khi có trường này.
- NV-01 (phương án C) và NV-02 (phương án A) đều là Xianxia NHÌN NGANG còn game là top-down 4 hướng: cách xử lý khi đi lên / xuống (lật gương, khung riêng) là quyết định đồ hoạ của Dev B, hỏi người dùng nếu thấy khó coi.
