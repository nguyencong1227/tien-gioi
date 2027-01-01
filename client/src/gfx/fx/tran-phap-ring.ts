// VÒNG TRẬN PHÁP (mục 121 B5): hình TẠM vẽ bằng mã (Graphics, không ảnh), chờ người dùng duyệt hình của I. Vùng tác dụng là hình TRÒN bán kính `TRAN_RADIUS_PX`
// (hợp đồng `shared/src/tran-phap.ts`: hình vẽ phải khớp bán kính này). Hàm vẽ THUẦN nhận "bút" tối thiểu nên test được không cần Phaser.
import Phaser from "phaser";
import { TRAN_RADIUS_PX } from "@tien-gioi/shared";
import { TRAN_EXPIRING_MS, TRAN_LOAI_COLOR, type LiveTran } from "../../tran-phap-view";

/** Trên nền / cây / nhà (-10 .. -7.5), dưới vùng báo trước đòn (-4), hình chiêu rải đất (-3.5) và mọi thực thể. */
export const TRAN_RING_DEPTH = -6;

/** Phần của `Phaser.GameObjects.Graphics` mà hàm vẽ dùng. */
export interface RingPen {
  clear(): unknown;
  fillStyle(color: number, alpha: number): unknown;
  fillCircle(x: number, y: number, r: number): unknown;
  lineStyle(width: number, color: number, alpha: number): unknown;
  strokeCircle(x: number, y: number, r: number): unknown;
}

/** Khung nhìn của camera (toạ độ thế giới). */
export interface RingView {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

/**
 * Xoá rồi vẽ lại các vòng trong khung nhìn; trả số vòng đã vẽ. Trận của MÌNH đậm hơn; sắp hết hạn (< `TRAN_EXPIRING_MS`) thì nhấp nháy,
 * trừ khi giảm chuyển động (đứng yên, vẫn đậm vừa phải). Mỗi vòng: nền mờ + viền ngoài + viền trong nửa bán kính (dễ thấy trên nền sáng).
 */
export function drawTranRings(
  pen: RingPen,
  zones: readonly LiveTran[],
  view: RingView,
  myKey: string,
  now: number,
  reducedMotion = false,
): number {
  pen.clear();
  let drawn = 0;
  for (const { zone, left } of zones) {
    const r = TRAN_RADIUS_PX;
    if (
      zone.x + r < view.left ||
      zone.x - r > view.right ||
      zone.y + r < view.top ||
      zone.y - r > view.bottom
    )
      continue;
    const mine = zone.owner === myKey;
    const pulse = left < TRAN_EXPIRING_MS && !reducedMotion ? 0.55 + 0.45 * Math.sin(now / 140) : 1;
    const color = TRAN_LOAI_COLOR[zone.loai];
    pen.fillStyle(color, (mine ? 0.2 : 0.11) * pulse);
    pen.fillCircle(zone.x, zone.y, r);
    pen.lineStyle(mine ? 3 : 2, color, (mine ? 0.9 : 0.55) * pulse);
    pen.strokeCircle(zone.x, zone.y, r);
    pen.lineStyle(1, color, (mine ? 0.6 : 0.3) * pulse);
    pen.strokeCircle(zone.x, zone.y, r / 2);
    drawn++;
  }
  return drawn;
}

/** Lớp vẽ gắn vào cảnh: một `Graphics` tạo lười (cờ tắt / không có trận thì KHÔNG tạo gì, không làm gì mỗi khung). */
export class TranPhapRing {
  private g: Phaser.GameObjects.Graphics | null = null;
  /** Đã vẽ gì đó (cần xoá khi hết trận) */
  private dirty = false;

  constructor(private readonly scene: Phaser.Scene) {}

  /** `zones` = `book.live(now)` (cảnh gọi một lần mỗi khung, dùng chung với chip). */
  step(
    zones: readonly LiveTran[],
    now: number,
    myKey: string,
    view: RingView,
    reducedMotion: boolean,
  ): void {
    if (zones.length === 0) {
      if (this.dirty) {
        this.g?.clear();
        this.dirty = false;
      }
      return;
    }
    this.g ??= this.scene.add.graphics().setDepth(TRAN_RING_DEPTH);
    this.dirty = true;
    drawTranRings(this.g, zones, view, myKey, now, reducedMotion);
  }

  destroy(): void {
    this.g?.destroy();
    this.g = null;
    this.dirty = false;
  }
}
