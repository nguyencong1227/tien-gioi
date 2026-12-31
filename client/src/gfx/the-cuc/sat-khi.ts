/**
 * Sát khí quanh chân quái lúc huyết nguyệt (mục 121 B2, #3495; hình duyệt KC-38): đúng những con máy chủ cho mạnh lên, tức mọi quái không phải trùm.
 * Nằm dưới thân và dưới mọi vùng báo đòn. Chỉ là hình, không cho biết gì hơn tin `theCuc`.
 */
import type Phaser from "phaser";
import { MONSTER_BY_ID } from "@tien-gioi/shared";
import type { loadStrip } from "../strip-sheet";
import { KhoTo, khungCua, PHONG, TO_HINH } from "./to-hinh";

/** Trên vùng chiêu (-4,5), dưới vùng báo đòn (-4). */
export const SAT_KHI_DEPTH = -4.3;

/** Phần cần biết của một con quái trên cảnh. */
export interface QuaiCanh {
  root: { x: number; y: number; visible: boolean };
  shadow?: { y: number };
  monKind?: string;
}

export class SatKhi {
  /** Dùng lại giữa các khung hình; ảnh thừa thì ẩn. */
  private readonly ims: Phaser.GameObjects.Image[] = [];
  private readonly kho: KhoTo;

  constructor(
    private readonly scene: Phaser.Scene,
    nap?: typeof loadStrip,
  ) {
    this.kho = new KhoTo(scene, ["sat-khi"], nap);
  }

  /** `muc`: 0..1, lên xuống cùng màu trời. Về 0 thì trả hết bộ nhớ hình. */
  step(muc: number, quai: Iterable<QuaiCanh>, now: number, thap: boolean, itDong: boolean): void {
    if (muc <= 0 || this.kho.doiBac(thap)) this.don(thap);
    if (muc <= 0 || !this.kho.san(now)) return;
    let n = 0;
    for (const q of quai) {
      const def = q.monKind ? MONSTER_BY_ID[q.monKind] : undefined;
      if (!q.root.visible || !def || def.boss) continue;
      const im = (this.ims[n] ??= this.them());
      const k = khungCua("sat-khi", now, n * 3, thap || itDong);
      if (`${im.frame.name}` !== `${k}`) im.setFrame(k, false, false);
      im.setPosition(q.root.x, q.root.y + (q.shadow?.y ?? 0))
        .setAlpha(muc)
        .setVisible(true);
      n++;
    }
    for (let i = n; i < this.ims.length; i++) this.ims[i]!.setVisible(false);
  }

  private them(): Phaser.GameObjects.Image {
    const { w, h, neo } = TO_HINH["sat-khi"];
    return this.scene.add
      .image(0, 0, this.kho.khoa("sat-khi"), 0)
      .setOrigin(neo[0] / w, neo[1] / h)
      .setScale(PHONG)
      .setDepth(SAT_KHI_DEPTH);
  }

  private don(thap: boolean): void {
    for (const im of this.ims) im.destroy();
    this.ims.length = 0;
    this.kho.don(thap);
  }

  destroy(): void {
    this.don(false);
    this.kho.destroy();
  }
}
