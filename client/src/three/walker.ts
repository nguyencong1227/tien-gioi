// Đi thử KHÔNG cần máy chủ (lát 3D-1, #1815): cùng luật với máy chủ (bước cố định `TICK_MS`, `GameMap.moveWithCollision`, bán kính `PLAYER_RADIUS`), để lát 3D-3
// chỉ việc thay bằng dự đoán + đối chiếu theo `lastSeq`. Thuần logic, không nhập `three`.
import { PLAYER_RADIUS, TICK_MS } from "@tien-gioi/shared/src/game";
import type { GameMap } from "@tien-gioi/shared/src/map";

/** Tốc độ Phàm Nhân tầng 1 không trang bị (`statsFor(0, 1).speed`, px / giây): bản đi thử chưa có nhân vật thật. */
export const TRIAL_SPEED = 150;

export class Walker {
  /** Vị trí mô phỏng (px thế giới) sau bước cố định gần nhất */
  x: number;
  y: number;
  /** Vị trí trước bước gần nhất: khung hình nội suy giữa (prevX, prevY) và (x, y) */
  prevX: number;
  prevY: number;
  /** Thời gian thừa chưa đủ một bước (ms) */
  private acc = 0;

  constructor(
    readonly map: GameMap,
    x: number,
    y: number,
    readonly speed = TRIAL_SPEED,
  ) {
    this.x = this.prevX = x;
    this.y = this.prevY = y;
  }

  /**
   * Tiến mô phỏng theo `dtMs` thời gian thật với hướng (dx, dy) (mỗi trục -1 / 0 / 1; đi chéo được chuẩn hoá). Trả hệ số nội suy 0-1 cho khung hình.
   * `dtMs` bị kẹp 250 ms: tab ẩn rồi hiện lại không bắn một tràng bước.
   */
  advance(dtMs: number, dx: number, dy: number): number {
    this.acc += Math.min(Math.max(dtMs, 0), 250);
    const len = Math.hypot(dx, dy);
    const step = (this.speed * TICK_MS) / 1000;
    while (this.acc >= TICK_MS) {
      this.acc -= TICK_MS;
      this.prevX = this.x;
      this.prevY = this.y;
      if (len > 0) {
        const n = this.map.moveWithCollision(
          this.x,
          this.y,
          (dx / len) * step,
          (dy / len) * step,
          PLAYER_RADIUS,
        );
        this.x = n.x;
        this.y = n.y;
      }
    }
    return this.acc / TICK_MS;
  }
}
