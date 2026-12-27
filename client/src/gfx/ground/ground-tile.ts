/**
 * Cỡ ô và mã ô nền mà bộ vẽ cần, chép tay từ `shared` để gói của luồng nền KHÔNG kéo theo `@tien-gioi/shared` (nhập từ đó thì bảng quái, bản đồ... vào gói thêm một bản: 17,7 KB gzip thay vì 5,8).
 * Chỉ nhập KIỂU: lệch với `shared` thì hỏng ngay lúc kiểm kiểu, `ground-worker.test.ts` kiểm lại lúc chạy.
 */
import type { T, TILE as SharedTile } from "@tien-gioi/shared";

export const TILE: typeof SharedTile = 32;
export const TILE_CODE: {
  readonly Dirt: T.Dirt;
  readonly Water: T.Water;
  readonly Rock: T.Rock;
  readonly Stone: T.Stone;
  readonly Sand: T.Sand;
} = { Dirt: 2, Water: 3, Rock: 5, Stone: 6, Sand: 7 };
