/** Vẽ vệt đòn gần của quái thường (#2942) bằng ảnh lấy từ pool. Phần thuần ở `mon-fx-art.ts`. */
import type Phaser from "phaser";
import { facesLeft, MELEE_ART, meleeFrame, type MeleeArt } from "./mon-fx-art";

/** Trần số vệt cùng lúc; vượt thì dùng lại vệt cũ nhất. */
export const MELEE_MAX = 24;
/** Vệt nằm ngang thân quái, không dưới chân (cùng độ lệch với `fxSlash`). */
const LIFT = 8;
/** Hình trên mặt đất: thấp hơn tâm người bị đánh chừng này, ngang bàn chân. */
const GROUND_DROP = 8;

interface Item {
  img: Phaser.GameObjects.Image;
  start: number;
  art: MeleeArt;
}

export class MeleeLayer {
  private readonly live: Item[] = [];
  private readonly pool: Phaser.GameObjects.Image[] = [];

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly reduced: () => boolean,
  ) {}

  /** `shift`: đẩy vệt ra trước bao nhiêu px theo hướng đánh (`meleeShift`); `art`: khuôn của tờ (`meleeArt`). */
  play(
    key: string,
    x: number,
    y: number,
    angle: number,
    now: number,
    shift = 0,
    art: MeleeArt = MELEE_ART,
  ): void {
    const { w, h, ax, ay, ground } = art;
    const xa = shift + (ground ?? 0);
    const flat = ground !== undefined;
    const flip = !flat && facesLeft(angle);
    const img =
      (this.live.length >= MELEE_MAX ? this.live.shift()!.img : this.pool.pop()) ??
      this.scene.add.image(0, 0, key);
    img
      .setTexture(key, meleeFrame(0, this.reduced(), art)!)
      // Phaser lật ảnh trong ô chứ không quanh neo: lật thì neo cũng đổi phía, bên trái mới là ảnh gương của bên phải
      .setOrigin(ax / w, (flip ? h - ay : ay) / h)
      .setPosition(
        x + Math.cos(angle) * xa,
        y + (flat ? GROUND_DROP : -LIFT) + Math.sin(angle) * xa,
      )
      .setDepth(y + 1)
      .setRotation(flat ? 0 : angle)
      .setFlipY(flip)
      .setVisible(true);
    this.live.push({ img, start: now, art });
  }

  update(now: number): void {
    for (let i = this.live.length - 1; i >= 0; i--) {
      const it = this.live[i]!;
      const f = meleeFrame(now - it.start, this.reduced(), it.art);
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
