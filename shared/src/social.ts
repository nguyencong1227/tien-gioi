// HỢP ĐỒNG M9 XÃ HỘI (QUYET_DINH_M3 mục 50, docs/PHAN_CONG_M9.md, issue M9.1 #1020): bảng xếp hạng, trùm thế giới theo giờ, thành tựu + danh hiệu.
// Mọi thứ ở đây là THUẦN (không I/O, không đồng hồ): server (M9.2-M9.5), giao diện (M9.6-M9.8), nội dung (M9.9-M9.10) và test (M9.12-M9.14) dùng chung một nguồn.
// `PROTOCOL_VERSION` KHÔNG tăng: chỉ THÊM tin / trường tuỳ chọn, client cũ bỏ qua. Phần lưu theo linh hồn (`Soul.social`, bộ đếm, `socialTrack`) ở `social-soul.ts` (không vòng import với `reincarnation.ts`).
//
// Nguyên tắc (chốt trong docs/PHAN_CONG_M9.md):
//  - Server quyết định mọi kết quả; client chỉ hỏi và hiển thị. Thời gian trong MỌI tin là TƯƠNG ĐỐI (`ageMs`, `startsInMs`, `endsInMs`): đếm ngược không lệch theo đồng hồ máy người chơi.
//  - Số liệu bảng xếp hạng gửi THÔ (cảnh giới, bậc, kiếp, điểm...) để client định dạng bằng `shared/`; tiêu đề cột lấy từ `BOARD_COLUMNS`. Chỉ hiện ĐẠO HIỆU (không id, không tài khoản).
//  - `Player.title` là ID NGẮN (`TITLE_ID_RE`); client tra `TITLES` ra chữ. `achievements` KHÔNG gửi lại định nghĩa: client có `ACHIEVEMENTS` / `TITLES` và tự tính tiến độ từ `cond`.
//  - Dữ liệu (`WORLD_BOSS_SCHEDULE`, `ACHIEVEMENTS`, `TITLES`) là việc của D / E / G; luật kiểm `worldBossViolations` / `achievementViolations` / `titleViolations` đỏ nếu dữ liệu sai.
//
// TỆP NÀY CHỈ CÒN tên tin nhắn + XUẤT LẠI các tệp con (#2425, giảm gói tải: bundler đặt MỖI tệp con vào chunk của nơi dùng nó, nên bảng thành tựu / bảng xếp hạng / lịch trùm không nằm trong gói khởi động):
//  - `social-soul.ts` (lưu theo linh hồn), `social-boards.ts` (bảng xếp hạng), `social-world-boss.ts` (trùm thế giới), `social-titles.ts` (danh hiệu, phần nhỏ khởi động cần),
//    `social-achievements.ts` (thành tựu + tin `titleSet` / `achievements`), `social-samples.ts` (hàm mẫu `?debug` / test).
// Trong `shared/` và ở client: nơi chỉ cần danh hiệu thì nhập từ `./social-titles` (không kéo bảng thành tựu); `index.ts` vẫn `export * from "./social"` nên mọi tên công khai giữ nguyên.
export * from "./social-msg";
export * from "./social-soul";
export * from "./social-boards";
export * from "./social-world-boss";
export * from "./social-titles";
export * from "./social-achievements";
export * from "./social-samples";
