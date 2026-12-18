// Bộ lọc nhiễu console thuần của bộ chơi thử AI (#1195 — hỗ trợ #1194). Đặt cạnh detect.ts (các bộ
// finding cơ bản) nhưng là tập TINH CHỈNH + lọc nhiễu, do Dev H dựng để Dev F nối vào runner.
//
// ĐỪNG đổi chữ ký các hàm đã export khi đã merge — runner (play.ts / manifest) phụ thuộc. Mỗi hàm
// THUẦN (không đụng CDP / sleep / DOM) để có thể test đột biến: đột biến một hàm (nới / bỏ ngưỡng,
// bỏ bộ lọc...) thì test tương ứng chuyển đỏ — chứng minh harness bắt được lỗi thật, không báo xanh ảo.

import type { Finding, PlayerSample } from "./manifest";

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

/**
 * Dung sai ngữ cảnh cho `stallWhileHolding`: đứng yên trong những tình huống NÀY là bình thường,
 * KHÔNG báo stall. Runner điền các cờ theo số liệu thật của bước (đang dựa tường / ở biên / trong hộp
 * thoại). Mặc định KHÔNG có dung sai nào (báo hết).
 */
export interface HoldContext {
  /** Đang dựa vào vật cản (tường / cây) — đứng yên là kỳ vọng. */
  againstWall?: boolean;
  /** Đang ở biên bản đồ — đứng yên là kỳ vọng. */
  atBoundary?: boolean;
  /** Đang trong hộp thoại / menu — không di chuyển là kỳ vọng. */
  inDialog?: boolean;
}

/**
 * STALL TINH CHỈNH (issue #1195): đang GIỮ phím di chuyển mà pred HẦU NHƯ KHÔNG đổi trong cả một cửa
 * sổ thời gian = nhân vật "đứng hình khi ra lệnh chạy" (lỗi điều khiển / dự đoán vị trí). Khác với
 * `stuckFinding` cơ bản (chỉ so HAI điểm): ở đây xét TOÀN BỘ chuỗi mẫu trong bước và có DUNG SAI ngữ
 * cảnh — dựa tường / ở biên / đang trong hộp thoại thì KHÔNG báo (đứng yên là đúng).
 *
 * THUẦN: chỉ nhận chuỗi mẫu `{t,x,y}` + ngữ cảnh. Runner gọi hàm này CHO BƯỚC GIỮ PHÍM (tên hàm mã hoá
 * ngữ cảnh đầu vào). `minHoldMs` là thời gian tối thiểu phải giữ để coi là stall (tránh báo khi vừa mới
 * nhấn); `threshold` là khoảng cách coi là "vẫn đứng yên".
 */
export function stallWhileHolding(
  samples: readonly PlayerSample[],
  threshold = 1.5,
  minHoldMs = 1000,
  ctx: HoldContext = {},
): Finding | null {
  if (ctx.againstWall || ctx.atBoundary || ctx.inDialog) return null; // dung sai: đứng yên là kỳ vọng
  if (samples.length < 2) return null;
  const first = samples[0];
  const last = samples[samples.length - 1];
  if (last.t - first.t < minHoldMs) return null; // cửa sổ quá ngắn, chưa đủ dữ liệu
  const dist = Math.hypot(last.x - first.x, last.y - first.y);
  if (dist < threshold)
    return {
      kind: "stall",
      detail: `Giữ phím di chuyển ${last.t - first.t}ms mà pred chỉ đổi ${dist.toFixed(1)}px (dưới ngưỡng ${threshold}px; KHÔNG dựa tường/biên/hộp thoại)`,
    };
  return null;
}

/**
 * DRIFT TINH CHỈNH (issue #1195): NHẢ phím rồi mà pred VẪN NHÍCH quá ngưỡng = nhân vật "trôi sau khi
 * nhả phím" (dư quán tính / đối chiếu máy chủ không dứt). Khác với `driftFinding` cơ bản (so hai điểm
 * bất kỳ): ở đây BỎ qua một khoảng dung sai đầu (`graceMs`, mặc định 150ms — quán tính / thời gian đối
 * chiếu server) rồi MỚI đo; chỉ báo nếu sau cửa sổ dung sai vị trí vẫn đổi.
 *
 * THUẦN. Runner gọi CHO BƯỚC NHẢ PHÍM. `reference` = mẫu đầu tiên ở / sau `graceMs`; đo độ dịch của mẫu
 * cuối so với `reference`. Nếu chưa có mẫu nào qua `graceMs` → trả null (chưa hết thời gian dung sai).
 */
export function driftAfterRelease(
  samples: readonly PlayerSample[],
  graceMs = 150,
  threshold = 1.5,
): Finding | null {
  if (samples.length < 2) return null;
  const ref = samples.find((s) => s.t >= graceMs);
  if (ref == null) return null; // chưa hết khoảng dung sai đầu
  const last = samples[samples.length - 1];
  const dist = Math.hypot(last.x - ref.x, last.y - ref.y);
  if (dist > threshold)
    return {
      kind: "drift",
      detail: `Sau khi nhả phím + ${graceMs}ms dung sai, pred vẫn trôi ${dist.toFixed(1)}px (trên ngưỡng ${threshold}px)`,
    };
  return null;
}

/**
 * STUCK TINH CHỈNH (issue #1195): KHÔNG có đầu vào mà (a) pred KHÔNG đổi mẫu nào trong cả bước quá
 * lâu (màn hình kẹt — nhân vật không phản hồi), HOẶC (b) FPS dưới ngưỡng (`fpsFloor`) — khung hình
 * đơ. Khác với `stuckFinding` cơ bản (2 điểm, không phân biệt đầu vào): ở đây xét TOÀN BỘ chuỗi mẫu của
 * bước KHÔNG đầu vào, và có thêm tín hiệu FPS.
 *
 * THUẦN. Runner gọi CHO BƯỚC KHÔNG ĐẦU VÀO (idle). `minIdleMs` là bước phải dài đủ để coi là kẹt;
 * `moveThreshold` là khoảng cách coi là "đã di chuyển"; `fpsFloor` là FPS tối thiểu (dưới mức = đơ).
 * Trả finding loại `stuck` cho tín hiệu đầu tiên gặp (FPS-thấp ưu tiên vì rõ ràng hơn).
 */
export function stuckWhenIdle(
  samples: readonly PlayerSample[],
  fpsMin: number,
  minIdleMs = 1000,
  moveThreshold = 1.5,
  fpsFloor = 10,
): Finding | null {
  if (samples.length < 2) return null;
  const first = samples[0];
  const last = samples[samples.length - 1];
  if (last.t - first.t < minIdleMs) return null; // bước quá ngắn, chưa đủ dữ liệu
  // (b) FPS dưới ngưỡng: khung hình đơ, rõ ràng hơn, xét trước.
  if (fpsMin < fpsFloor)
    return {
      kind: "stuck",
      detail: `FPS thấp ${fpsMin} (< ${fpsFloor}) trong bước KHÔNG đầu vào — màn hình đơ`,
    };
  // (a) Không đầu vào mà pred KHÔNG đổi gì trong cả bước: mọi mẫu đều trong ngưỡng của mẫu đầu.
  const still = samples.every((s) => Math.hypot(s.x - first.x, s.y - first.y) < moveThreshold);
  if (still)
    return {
      kind: "stuck",
      detail: `Không đầu vào ${last.t - first.t}ms mà pred KHÔNG đổi (mọi mẫu trong ${moveThreshold}px) — nhân vật không phản hồi`,
    };
  return null;
}
