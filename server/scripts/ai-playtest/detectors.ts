// BỘ PHÁT HIỆN thuần hàm của bộ chơi thử AI (#1195 — hỗ trợ #1194). Đặt cạnh detect.ts (các bộ
// finding cơ bản) nhưng là tập TINH CHỈNH + lọc nhiễu, do Dev H dựng để Dev F nối vào runner.
//
// ĐỪNG đổi chữ ký các hàm đã export khi đã merge — runner (play.ts / manifest) phụ thuộc. Mỗi hàm
// THUẦN (không đụng CDP / sleep / DOM) để có thể test đột biến: đột biến một hàm (nới / bỏ ngưỡng,
// bỏ bộ lọc...) thì test tương ứng chuyển đỏ — chứng minh harness bắt được lỗi thật, không báo xanh ảo.

/**
 * Các dòng console KHÔNG phải lỗi game — nhiễu quen thuộc xuất hiện khi chơi thử AI thật:
 * - `seat reservation expired` / `reconnection token invalid or expired`: rớt ghế nối lại bình thường
 *   (server Colyseus từ chối lần WebSocket thừa khi hai lần thử song song cùng nhận chỗ — xem
 *   client/src/reconnect.ts), KHÔNG phải lỗi game.
 * - `Phòng bí cảnh chỉ do server mở...`: bot cố vào phòng bí cảnh trực tiếp; bí cảnh chỉ do server
 *   dựng cho đúng một run (server/src/rooms/WorldRoom.ts), nên tin này là kỳ vọng, không phải lỗi.
 *
 * Mỗi mục là chuỗi con, khớp KHÔNG phân biệt hoa/thường. Thêm nhiễu mới chỉ cần thêm dòng vào đây —
 * đừng mở rộng bộ lọc trong hàm.
 */
const CONSOLE_NOISE: readonly string[] = [
  "seat reservation expired",
  "reconnection token invalid or expired",
  "Phòng bí cảnh chỉ do server mở",
];

/**
 * Lọc nhiễu console: bỏ các dòng khớp nhiễu đã biết (`CONSOLE_NOISE`), gọn MỌI dòng còn lại thành
 * MỘT dòng — cắt phần sau xuống dòng (stack trace / tin đa dòng chỉ giữ dòng đầu) và cắt khoảng trắng
 * hai đầu; dòng rỗng bị loại. THUẦN, để test đột biến.
 *
 * `noise` có thể truyền để runner thêm nhiễu riêng theo kịch bản; mặc định là `CONSOLE_NOISE`.
 */
export function filterConsoleNoise(
  errors: readonly string[],
  noise: readonly string[] = CONSOLE_NOISE,
): string[] {
  const out: string[] = [];
  for (const raw of errors) {
    const full = raw.trim();
    if (full.length === 0) continue; // dòng rỗng KHÔNG phải lỗi
    // Khớp nhiễu trên TOÀN BỘ dòng gốc (kể cả đa dòng): có một phần là nhiễu đã biết → bỏ cả dòng.
    if (noise.some((n) => full.toLowerCase().includes(n.toLowerCase()))) continue;
    // Gọn: chỉ giữ dòng đầu (cắt stack trace / tin xuống dòng), cắt khoảng trắng hai đầu.
    out.push(full.split("\n")[0].trim());
  }
  return out;
}
