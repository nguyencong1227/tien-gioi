// Ngự kiếm phía client (mục 138.2, 140): chỉ giữ điều máy chủ báo (`FlyNotice`) để hiện nút và để đoán trước đứng yên đúng lúc. Luật bay ở `shared/flight.ts`.
import {
  FLY_BUSY_TEXT,
  FLY_MIN_REALM,
  flyMove,
  flySpeed,
  parseFlyNotice,
  type GameMap,
} from "@tien-gioi/shared";

/** Nhân vật đang bay vẽ cao hơn chỗ đứng bấy nhiêu px (bóng ở lại dưới đất). */
export const FLY_LIFT_PX = 24;
const BLOCKED_WARN_GAP_MS = 1500;

export class FlightClient {
  /** Máy chủ đã báo được bay (cờ bật; cờ `gm` thì là tài khoản GM). Cảnh giới xét riêng. */
  private ready = false;
  private holdUntil = 0;
  private warnAfter = 0;

  /** Vào phòng / nối lại: quên hết rồi hỏi lại. */
  reset(): void {
    this.ready = false;
    this.holdUntil = 0;
    this.warnAfter = 0;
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

  /** Máy chủ bỏ các tin này (`GROUNDED_ONLY`, `server/src/systems/flight.ts`): client không gửi, không vẽ, và nhắc cùng một câu với máy chủ.
   * Hành động dưới đất: `null` = làm được; đang bay / vận / khựng thì trả lời nhắc, chuỗi rỗng khi vừa nhắc xong (giữ phím không dồn lời). */
  refusal(flying: boolean, now: number): string | null {
    if (!flying && !this.holding(now)) return null;
    if (now < this.warnAfter) return "";
    this.warnAfter = now + BLOCKED_WARN_GAP_MS;
    return FLY_BUSY_TEXT;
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
