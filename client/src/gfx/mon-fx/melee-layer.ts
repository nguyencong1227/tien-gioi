/** Vẽ vệt đòn gần của quái thường (#2942) bằng ảnh lấy từ pool. Phần thuần ở `mon-fx-art.ts`. */
import type Phaser from "phaser";
import { facesLeft, MELEE_ART, meleeFrame } from "./mon-fx-art";

/** Trần số vệt cùng lúc; vượt thì dùng lại vệt cũ nhất. */
export const MELEE_MAX = 24;
/** Vệt nằm ngang thân quái, không dưới chân (cùng độ lệch với `fxSlash`). */
const LIFT = 8;

interface Item {
  img: Phaser.GameObjects.Image;
  start: number;
}

export class MeleeLayer {
  private readonly live: Item[] = [];
  private readonly pool: Phaser.GameObjects.Image[] = [];

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly reduced: () => boolean,
  ) {}

  /** `shift`: đẩy vệt ra trước bao nhiêu px theo hướng đánh (`meleeShift`). */
  play(key: string, x: number, y: number, angle: number, now: number, shift = 0): void {
    const { w, h, ax, ay } = MELEE_ART;
    const img =
      (this.live.length >= MELEE_MAX ? this.live.shift()!.img : this.pool.pop()) ??
      this.scene.add.image(0, 0, key);
    img
      .setTexture(key, meleeFrame(0, this.reduced())!)
      .setOrigin(ax / w, ay / h)
      .setPosition(x + Math.cos(angle) * shift, y - LIFT + Math.sin(angle) * shift)
      .setDepth(y + 1)
      .setRotation(angle)
      .setFlipY(facesLeft(angle))
      .setVisible(true);
    this.live.push({ img, start: now });
  }

  update(now: number): void {
    for (let i = this.live.length - 1; i >= 0; i--) {
      const it = this.live[i]!;
      const f = meleeFrame(now - it.start, this.reduced());
      if (f !== null) {
        it.img.setFrame(f);
        continue;
      }
      it.img.setVisible(false);
      this.pool.push(it.img);
      this.live.splice(i, 1);
    }
  }

  get count(): number {
    return this.live.length;
  }

  clear(): void {
    for (const it of this.live) this.pool.push(it.img.setVisible(false));
    this.live.length = 0;
  }
}
