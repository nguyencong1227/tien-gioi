/**
 * Nhìn LÊN thì hình đánh phải nằm TRƯỚC mặt nhân vật, tức phía trên đầu, không bị đầu / tóc che (QUYET_DINH_M3 mục 106.4; người dùng: "chiêu chém lên thì chiêu lại ở phía sau đầu"; N, #2991).
 * Hiệu ứng mọc từ GIỮA THÂN (hạt `CAST_Y_OFFSET` = -10, hình HU `HU_ANCHOR_LIFT` = 10, vệt chém `y - 8`); nhân vật cao ~40 px nên khi quay lưng về camera đầu nằm đúng đường đi của hình: gốc của hình bị đầu che
 * và chỉ thấy phần xa. Hàm này cho độ nâng THÊM của gốc hiệu ứng theo hướng đánh: 0 khi nhìn ngang / xuống, tăng LIÊN TỤC tới `HEAD_CLEAR_MAX` khi nhìn gần thẳng lên (không nhảy bậc khi quay quanh).
 * Chỉ là hình: tâm, tầm, góc quạt thật do máy chủ quyết định, không đổi.
 */

/** Độ nâng tối đa (px, kéo gốc hiệu ứng lên khỏi đầu khi nhìn thẳng lên): đỉnh đầu cách chân ~40 px, gốc hiệu ứng cách chân ~10 px, nâng 18 px đưa gốc lên ngang cổ / chân tóc. */
export const HEAD_CLEAR_MAX = 18;
/** Độ "hướng lên" (-sin của góc, 1 = thẳng lên) bắt đầu nâng và đạt mức nâng tối đa: góc ngang thoải (< ~17 độ trên đường chân trời) không nâng, từ ~53 độ tới thẳng đứng nâng đủ. */
export const HEAD_CLEAR_FROM = 0.3;
export const HEAD_CLEAR_FULL = 0.8;

/** Độ nâng thêm (px >= 0) của gốc hiệu ứng khi hướng đánh `angle` (rad, hệ màn hình: y xuống dưới nên NHÌN LÊN là -π/2). Không hữu hạn thì 0. */
export function headClear(angle: number): number {
  if (!Number.isFinite(angle)) return 0;
  const up = -Math.sin(angle);
  if (up <= HEAD_CLEAR_FROM) return 0;
  return HEAD_CLEAR_MAX * Math.min(1, (up - HEAD_CLEAR_FROM) / (HEAD_CLEAR_FULL - HEAD_CLEAR_FROM));
}
