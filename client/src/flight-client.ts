// Ngự kiếm phía client (mục 138.2, 140): chỉ giữ điều máy chủ báo (`FlyNotice`) để hiện nút và để đoán trước đứng yên đúng lúc. Luật bay ở `shared/flight.ts`.
import { FLY_MIN_REALM, flyMove, flySpeed, parseFlyNotice, type GameMap } from "@tien-gioi/shared";

/** Nhân vật đang bay vẽ cao hơn chỗ đứng bấy nhiêu px (bóng ở lại dưới đất). */
export const FLY_LIFT_PX = 24;

export class FlightClient {
  /** Máy chủ đã báo được bay (cờ bật; cờ `gm` thì là tài khoản GM). Cảnh giới xét riêng. */
  private ready = false;
  private holdUntil = 0;

  /** Vào phòng / nối lại: quên hết rồi hỏi lại. */
  reset(): void {
    this.ready = false;
    this.holdUntil = 0;
  }

  onNotice(raw: unknown, now: number): void {
    const m = parseFlyNotice(raw);
    if (!m) return;
    if (m.kind === "ready") this.ready = true;
    else this.holdUntil = m.kind === "cancel" ? 0 : now + m.ms;
  }

  /** Đang vận cất cánh / khựng đáp: không đoán trước, không gửi input di chuyển. */
  holding(now: number): boolean {
    return now < this.holdUntil;
  }

  offered(realm: number): boolean {
    return this.ready && realm >= FLY_MIN_REALM;
  }
}

/** Một bước đoán trước: khi bay dùng đúng tốc độ và va chạm của máy chủ. `walkPerSec`: tốc độ đi (px / giây) hiện tại. */
export function predictStep(
  map: GameMap,
  flying: boolean,
  x: number,
  y: number,
  dx: number,
  dy: number,
  walkPerSec: number,
  stepS: number,
  r: number,
): { x: number; y: number } {
  const s = (flying ? flySpeed(walkPerSec) : walkPerSec) * stepS;
  return flying
    ? flyMove(map, x, y, dx * s, dy * s, r)
    : map.moveWithCollision(x, y, dx * s, dy * s, r);
}
