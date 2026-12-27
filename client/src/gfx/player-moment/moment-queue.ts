/**
 * Hàng chờ khoảnh khắc của CHÍNH MÌNH (#2895, KN-06, 08..12): tin máy chủ thường tới lúc hộp thoại, màn chuyển cảnh hay màn đầu thai còn che thế giới,
 * nên giữ lại tới khi thấy được người mới phát; chờ quá lâu thì bỏ. Thuần, không đụng Phaser.
 */
import { ITEM_BY_ID } from "@tien-gioi/shared";
import type { PlayerMoment } from "./player-moments";

/** Chờ tối đa (ms): đủ đọc lời NPC, đủ một lần qua cổng mạng chậm. */
export const MOMENT_WAIT_MS = 20_000;
/** Lời cảm ơn của NPC tới ngay SAU tin thưởng: đợi hộp thoại kịp mở, đừng phát rồi bị che. */
export const QUEST_DONE_DELAY_MS = 300;
/** Tin túi đồ tới trong chừng này sau lúc bấm nhặt thì là đồ nhặt dưới đất (không phải mua, rèn, thưởng). */
export const PICKUP_WINDOW_MS = 1500;

export class MomentQueue {
  private items: { id: PlayerMoment; from: number; until: number }[] = [];

  /** `delay`: chưa phát trước chừng này ms (tin mở hộp thoại còn đang tới sau). */
  push(id: PlayerMoment, now: number, delay = 0): void {
    if (!this.has(id)) this.items.push({ id, from: now + delay, until: now + MOMENT_WAIT_MS });
  }

  get empty(): boolean {
    return this.items.length === 0;
  }

  has(id: PlayerMoment): boolean {
    return this.items.some((q) => q.id === id);
  }

  /** Cái phát được bây giờ; `null` khi trống, đang bị che hoặc bận (`blocked`), hoặc mọi cái đã quá hạn. Gọi mỗi khung. */
  take(now: number, blocked: boolean): PlayerMoment | null {
    if (this.items.length === 0) return null;
    while (this.items[0] && now >= this.items[0].until) this.items.shift();
    const first = this.items[0];
    if (blocked || !first || now < first.from) return null;
    this.items.shift();
    return first.id;
  }
}

/** Đồ vừa nhặt đáng có khoảnh khắc: chỉ món bậc cao nhất, bậc tím (3) hoặc cam (4). */
export function pickupMoment(gained: readonly { itemId: string }[]): PlayerMoment | null {
  const top = Math.max(0, ...gained.map((g) => ITEM_BY_ID[g.itemId]?.rarity ?? 0));
  return top >= 4 ? "lootOrange" : top === 3 ? "lootPurple" : null;
}
