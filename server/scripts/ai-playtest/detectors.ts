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
  // Loại nhiễu rỗng: `"".includes(...)` luôn đúng → sẽ nuốt sạch MỌI lỗi thật (C review #2230).
  const cleanNoise = noise.filter((n) => n.trim().length > 0);
  for (const raw of errors) {
    const full = raw.trim();
    if (full.length === 0) continue; // dòng rỗng KHÔNG phải lỗi
    // Khớp nhiễu trên TOÀN BỘ dòng gốc (kể cả đa dòng): có một phần là nhiễu đã biết → bỏ cả dòng.
    if (cleanNoise.some((n) => full.toLowerCase().includes(n.toLowerCase()))) continue;
    // Gọn: chỉ giữ dòng đầu (cắt stack trace / tin xuống dòng, kể cả \r\n), cắt khoảng trắng hai đầu.
    out.push(full.split(/\r?\n/)[0].trim());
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
 * STALL TINH CHỈNH (issue #1195): đang GIỮ phím di chuyển mà pred HẦU NHƯ KHÔNG rời điểm đầu trong cả
 * một cửa sổ thời gian = nhân vật "đứng hình khi ra lệnh chạy" (lỗi điều khiển / dự đoán vị trí). Khác
 * với `stuckFinding` cơ bản (chỉ so HAI điểm đầu–cuối — BÁO OAN khi nhân vật chạy đi rồi VÒNG VỀ gần
 * điểm cũ ở cuối bước): ở đây đo KHOẢNG CÁCH LỚN NHẤT từ mẫu đầu trên TOÀN BỘ chuỗi; chỉ khi MỌI mẫu
 * đều trong ngưỡng của điểm đầu mới coi là stall. Có DUNG SAI ngữ cảnh — dựa tường / ở biên / đang trong
 * hộp thoại thì KHÔNG báo (đứng yên là đúng).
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
  // Đo khoảng cách lớn nhất từ điểm đầu trên TOÀN BỘ chuỗi (tránh báo oan khi đi rồi vòng về gần cũ).
  let maxDist = 0;
  for (const s of samples) {
    const d = Math.hypot(s.x - first.x, s.y - first.y);
    if (d > maxDist) maxDist = d;
  }
  if (maxDist < threshold)
    return {
      kind: "stall",
      detail: `Giữ phím di chuyển ${last.t - first.t}ms mà pred KHÔNG rời điểm đầu quá ${maxDist.toFixed(1)}px (dưới ngưỡng ${threshold}px; KHÔNG dựa tường/biên/hộp thoại)`,
    };
  return null;
}

/**
 * DRIFT TINH CHỈNH (issue #1195): NHẢ phím rồi mà pred VẪN NHÍCH quá ngưỡng = nhân vật "trôi sau khi
 * nhả phím" (dư quán tính / đối chiếu máy chủ không dứt). Khác với `driftFinding` cơ bản (so hai điểm
 * bất kỳ): ở đây BỎ QUA một khoảng dung sai đầu (`graceMs`, mặc định 150ms — quán tính / thời gian đối
 * chiếu server) tính TỪ MẪU ĐẦU của lát, rồi MỚI đo; chỉ báo nếu sau cửa sổ dung sai vị trí vẫn đổi.
 *
 * THỜI GIAN LÀ TƯƠNG ĐỐI (`s.t - t0`) vì `PlayerSample.t` là ms từ đầu BƯỚC, KHÔNG nhất thiết bắt đầu
 * từ 0 (runner có thể cắt lát sau khi nhả phím ở t>0 — C review #2230): so tuyệt đối `s.t >= graceMs`
 * sẽ bỏ qua toàn bộ dung sai và báo oan. Đo KHOẢNG CÁCH LỚN NHẤT từ điểm tham chiếu tới mọi mẫu sau nó
 * (bắt cả trường hợp trôi ra xa rồi server giật ngược về chỗ cũ ở mẫu cuối).
 *
 * THUẦN. Runner gọi CHO BƯỚC NHẢ PHÍM. `refIdx` = chỉ số mẫu đầu tiên ở / sau `t0 + graceMs`; nếu chưa
 * có mẫu nào qua mốc đó → trả null (chưa hết thời gian dung sai).
 */
export function driftAfterRelease(
  samples: readonly PlayerSample[],
  graceMs = 150,
  threshold = 1.5,
): Finding | null {
  if (samples.length < 2) return null;
  const t0 = samples[0].t;
  let refIdx = -1;
  for (let i = 0; i < samples.length; i++) {
    if (samples[i].t - t0 >= graceMs) {
      refIdx = i;
      break;
    }
  }
  if (refIdx < 0) return null; // chưa hết khoảng dung sai đầu
  const ref = samples[refIdx];
  // Đo khoảng cách lớn nhất từ ref tới MỌI mẫu sau nó (tránh bỏ sót ca trôi rồi giật ngược về).
  let maxDist = 0;
  for (let i = refIdx + 1; i < samples.length; i++) {
    const d = Math.hypot(samples[i].x - ref.x, samples[i].y - ref.y);
    if (d > maxDist) maxDist = d;
  }
  if (maxDist > threshold)
    return {
      kind: "drift",
      detail: `Sau khi nhả phím + ${graceMs}ms dung sai, pred vẫn trôi tối đa ${maxDist.toFixed(1)}px (trên ngưỡng ${threshold}px)`,
    };
  return null;
}

/**
 * STUCK TINH CHỈNH (issue #1195): MÀN HÌNH KẸT / KHUNG HÌNH ĐƠ — KHÔNG PHẢI "đứng yên khi idle".
 * Đứng yên ở FPS bình thường là TRẠNG THÁI BÌNH THƯỜNG của nhân vật (KHÔNG phải lỗi); chỉ có hai tín
 * hiệu của MÀN HÌNH ĐƠ thật:
 *   (a) FPS dưới ngưỡng (`fpsFloor`) — khung hình render quá chậm / đóng băng;
 *   (b) KHÔNG có mẫu mới trong một khoảng quá lâu (`maxGapMs`) — vòng render ngừng sinh mẫu (pred không
 *       được cập nhật), kể cả khi FPS-min trung bình vẫn cao (vd đo FPS theo rAF trong khi vòng chính đơ).
 * Khác với `stuckFinding` cơ bản (2 điểm, KHÔNG phân biệt đầu vào — sẽ BÁO OAN MỌI bước idle lành mạnh
 * ở 60 FPS): ở đây KHÔNG dựa vào "pred không đổi" (đó là trạng thái bình thường của nhân vật đứng yên).
 *
 * THUẦN. Runner gọi CHO BƯỚC KHÔNG ĐẦU VÀO (idle). `minIdleMs` là bước phải dài đủ để xét; `fpsFloor` là
 * FPS tối thiểu; `maxGapMs` là khoảng cách tối đa giữa hai mẫu liên tiếp trước khi coi là đơ. Trả finding
 * loại `stuck` cho tín hiệu đầu tiên gặp (FPS-thấp ưu tiên vì rõ ràng hơn).
 */
export function stuckWhenIdle(
  samples: readonly PlayerSample[],
  fpsMin: number,
  minIdleMs = 1000,
  fpsFloor = 10,
  maxGapMs = 500,
): Finding | null {
  if (samples.length < 2) return null;
  const first = samples[0];
  const last = samples[samples.length - 1];
  if (last.t - first.t < minIdleMs) return null; // bước quá ngắn, chưa đủ dữ liệu
  // (a) FPS dưới ngưỡng: khung hình đơ / render quá chậm.
  if (fpsMin < fpsFloor)
    return {
      kind: "stuck",
      detail: `FPS thấp ${fpsMin} (< ${fpsFloor}) trong bước KHÔNG đầu vào — khung hình đơ`,
    };
  // (b) Không có mẫu mới trong khoảng quá lâu: vòng render ngừng sinh mẫu (màn hình kẹt).
  for (let i = 1; i < samples.length; i++) {
    const gap = samples[i].t - samples[i - 1].t;
    if (gap >= maxGapMs)
      return {
        kind: "stuck",
        detail: `Khoảng ${gap}ms giữa hai mẫu liên tiếp (>= ${maxGapMs}ms) trong bước KHÔNG đầu vào — không nhận mẫu mới (màn hình kẹt)`,
      };
  }
  return null;
}
