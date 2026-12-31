/**
 * Sát khí quanh chân quái lúc huyết nguyệt (mục 121 B2, #3495; hình duyệt KC-38): đúng những con máy chủ cho mạnh lên, tức mọi quái không phải trùm.
 * Nằm dưới thân và dưới mọi vùng báo đòn. Chỉ là hình, không cho biết gì hơn tin `theCuc`.
 */
import type Phaser from "phaser";
import { MONSTER_BY_ID } from "@tien-gioi/shared";
import { loadStrip } from "../strip-sheet";

/** Khớp `TO` ở `client/scripts/the-cuc/dong-goi.mjs` (test canh): cỡ khung, số khung, điểm giữa hai chân. */
export const SAT_KHI_TO = { w: 48, h: 30, count: 8, neo: [24, 20] } as const;
export const SAT_KHI_KEY = "the-cuc:sat-khi";
/** Trên vùng chiêu (-4,5), dưới vùng báo đòn (-4). */
export const SAT_KHI_DEPTH = -4.3;
export const SAT_KHI_MS = 130;
/** Hình vẽ nửa cỡ. */
const PHONG = 2;
/** Nạp hỏng thì chừng này sau mới thử lại. */
const THU_LAI_MS = 15_000;

/** Phần cần biết của một con quái trên cảnh. */
export interface QuaiCanh {
  root: { x: number; y: number; visible: boolean };
  shadow?: { y: number };
  monKind?: string;
}

/** Khung thứ mấy: mỗi con lệch nhịp theo thứ tự để cả bầy không phập phồng cùng lúc. */
export function satKhiKhung(now: number, i: number, dungYen: boolean): number {
  return dungYen ? 0 : (Math.floor(now / SAT_KHI_MS) + i * 3) % SAT_KHI_TO.count;
}

export class SatKhi {
  /** Dùng lại giữa các khung hình; ảnh thừa thì ẩn. */
  private readonly ims: Phaser.GameObjects.Image[] = [];
  private dangNap = false;
  private thuLuc = 0;
  private huy = false;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly nap: typeof loadStrip = loadStrip,
  ) {}

  /** `muc`: 0..1, lên xuống cùng màu trời. Về 0 thì trả hết bộ nhớ hình. */
  step(muc: number, quai: Iterable<QuaiCanh>, now: number, dungYen: boolean): void {
    if (muc <= 0) return this.don();
    if (!this.scene.textures.exists(SAT_KHI_KEY)) return this.xin(now);
    let n = 0;
    for (const q of quai) {
      const def = q.monKind ? MONSTER_BY_ID[q.monKind] : undefined;
      if (!q.root.visible || !def || def.boss) continue;
      const im = (this.ims[n] ??= this.them());
      const k = satKhiKhung(now, n, dungYen);
      if (`${im.frame.name}` !== `${k}`) im.setFrame(k, false, false);
      im.setPosition(q.root.x, q.root.y + (q.shadow?.y ?? 0)).setAlpha(muc).setVisible(true);
      n++;
    }
    for (let i = n; i < this.ims.length; i++) this.ims[i]!.setVisible(false);
  } // prettier-ignore

  private them(): Phaser.GameObjects.Image {
    const { w, h, neo } = SAT_KHI_TO;
    return this.scene.add
      .image(0, 0, SAT_KHI_KEY, 0)
      .setOrigin(neo[0] / w, neo[1] / h)
      .setScale(PHONG)
      .setDepth(SAT_KHI_DEPTH);
  }

  private xin(now: number): void {
    if (this.dangNap || now < this.thuLuc) return;
    this.dangNap = true;
    const { w, h, count } = SAT_KHI_TO;
    this.nap(this.scene, { key: SAT_KHI_KEY, url: "/assets/the-cuc/sat-khi.png", w, h, count }, () => !this.huy && this.scene.sys.isActive())
      .then((ok) => void (ok || (this.thuLuc = now + THU_LAI_MS)))
      .catch(() => void (this.thuLuc = now + THU_LAI_MS))
      .finally(() => (this.dangNap = false));
  } // prettier-ignore

  private don(): void {
    for (const im of this.ims) im.destroy();
    this.ims.length = 0;
    if (this.scene.textures.exists(SAT_KHI_KEY)) this.scene.textures.remove(SAT_KHI_KEY);
  }

  destroy(): void {
    this.huy = true;
    this.don();
  }
}
