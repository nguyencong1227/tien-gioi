/** Vẽ đường lao của quái bằng ảnh lấy từ pool (`charge-art.ts` tính chỗ đặt). Thiếu tờ của mảnh nào thì bỏ mảnh đó; giảm chuyển động thì không vẽ. */
import type Phaser from "phaser";
import {
  BITE_WAIT_MS,
  CHARGE_MS,
  CHARGE_PIECES,
  chargeBody,
  chargeGhosts,
  chargePieces,
  chargeStyle,
  HIGH_ONLY,
  onChargePath,
  WITH_BODY,
  type ChargePath,
  type PieceId,
} from "./charge-art";

/** Trần số đường lao cùng lúc: vượt thì bỏ đường cũ nhất (bụi đã tan gần hết). */
export const CHARGE_LIVE_MAX = 6;

/** Khung hình đang hiện của con quái, để vẽ bóng mờ. */
export interface GhostOf {
  key: string;
  frame: string | number;
  scaleX: number;
  scaleY: number;
  originX: number;
  originY: number;
  flipX: boolean;
  tint: number;
  /** Sprite nằm cao hơn chân quái bấy nhiêu px (âm = lên trên) */
  dy: number;
}
/** Chỗ con quái đang được vẽ; `active` tắt khi nó đã bị gỡ. */
export interface BodyAt {
  x: number;
  y: number;
  active?: boolean;
}
interface Item {
  kind: string;
  path: ChargePath;
  ghost: GhostOf | null;
  body: BodyAt | null;
  start: number;
  imgs: Phaser.GameObjects.Image[];
}

export class ChargeLayer {
  private readonly live: Item[] = [];
  private readonly pool: Phaser.GameObjects.Image[] = [];

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly deps: {
      /** Khoá texture của mảnh cho loài này, `null` khi chưa có */
      piece: (kind: string, id: PieceId) => string | null;
      low: () => boolean;
      reduced: () => boolean;
    },
  ) {}

  play(
    kind: string,
    path: ChargePath,
    ghost: GhostOf | null,
    now: number,
    body: BodyAt | null = null,
  ): void {
    // prettier-ignore
    if (this.deps.reduced()) return;
    if (this.live.length >= CHARGE_LIVE_MAX) this.release(this.live.shift()!);
    this.live.push({ kind, path, ghost, body, start: now, imgs: [] });
  }

  /** Có người trúng đòn ở (`x`, `y`): trả loài và hướng lao nếu đó là cú lao vừa vẽ, không thì `null`. */
  hit(x: number, y: number, now: number): { kind: string; angle: number } | null {
    for (let i = this.live.length - 1; i >= 0; i--) {
      const { kind, path, start } = this.live[i]!;
      if (now - start <= BITE_WAIT_MS && onChargePath(path, x, y))
        return { kind, angle: path.angle };
    }
    return null;
  }

  update(now: number): void {
    for (let i = this.live.length - 1; i >= 0; i--) {
      const it = this.live[i]!;
      const ms = now - it.start;
      if (ms < CHARGE_MS) this.draw(it, Math.max(0, ms));
      else {
        this.release(it);
        this.live.splice(i, 1);
      }
    }
  }

  private draw(it: Item, ms: number): void {
    const { x, y, angle, len } = it.path;
    const [c, s] = [Math.cos(angle), Math.sin(angle)];
    const low = this.deps.low();
    const style = chargeStyle(it.kind) ?? "soi";
    // lao sang trái: soi gương qua đường lao để vệt vồ vẫn từ TRÊN bổ xuống; đường của sói vốn vẽ không phân trên dưới
    const mat = style !== "soi" && c < 0 ? -1 : 1;
    // chỗ thân đang đứng trên đường lao; quái đã bị gỡ thì các mảnh theo đầu sóng như cũ
    const q = it.body;
    const at = q && q.active !== false ? (q.x - x) * c + (q.y - y) * s : NaN;
    let n = 0;
    for (const p of chargePieces(ms, len, style)) {
      if (low && HIGH_ONLY.includes(p.id)) continue;
      const key = this.deps.piece(it.kind, p.id);
      if (!key) continue;
      const a = CHARGE_PIECES[p.id];
      // bụi của sói, hổ bốc LÊN màn hình dù lao hướng nào; gió, vết cào quay theo đường; lửa và nước đứng thẳng ngay trên đường uốn
      const bui = p.id === "bui_to" || p.id === "bui_nho";
      const truoc = WITH_BODY[p.id];
      const px =
        truoc === undefined || Number.isNaN(at) ? p.x : Math.max(0, Math.min(len, at + truoc));
      const ngang = p.y * mat;
      const [ox, oy] = bui ? [px * c, px * s + p.y] : [px * c - ngang * s, px * s + ngang * c];
      this.take(it, n++, key, p.frame)
        // lao dọc: mảnh đứng thẳng có trước có sau (ngọn sóng) canh giữa thân, không thì nằm lệch sang bên
        .setOrigin(p.up && Math.abs(c) < 0.4 ? 0.5 : a.ax / a.w, a.ay / a.h)
        .setPosition(x + ox, y + oy)
        .setRotation(p.up ? 0 : angle + p.rot * mat)
        .setFlipX(p.up && p.flip && mat < 0)
        .setScale(p.sx, !p.up && p.flip !== mat < 0 ? -1 : 1)
        .setAlpha(p.alpha)
        .setTint(0xffffff)
        .setDepth(y + oy - 2)
        .setCrop(p.crop, 0, a.w - p.crop, a.h);
    }
    if (it.ghost) {
      const g = it.ghost;
      for (const b of chargeGhosts(ms)) {
        const than = chargeBody(style, b.q, len);
        const ngang = than.side * mat;
        const oy = b.q * len * s + ngang * c;
        this.take(it, n++, g.key, g.frame)
          .setOrigin(g.originX, g.originY)
          .setPosition(x + b.q * len * c - ngang * s, y + oy - than.lift + g.dy)
          .setRotation(0)
          .setFlipX(g.flipX)
          .setScale(g.scaleX, g.scaleY)
          .setAlpha(b.alpha * (than.show ?? 1))
          .setTint(g.tint)
          .setDepth(y + oy - 1)
          .setCrop();
      }
    }
    for (let i = n; i < it.imgs.length; i++) it.imgs[i]!.setVisible(false);
  }

  private take(it: Item, i: number, key: string, frame: string | number) {
    const img = (it.imgs[i] ??= this.pool.pop() ?? this.scene.add.image(0, 0, key, frame));
    return img.setTexture(key, frame).setVisible(true);
  }

  private release(it: Item): void {
    for (const img of it.imgs) this.pool.push(img.setVisible(false));
    it.imgs.length = 0;
  }

  get count(): number {
    return this.live.length;
  }

  clear(): void {
    for (const it of this.live) this.release(it);
    this.live.length = 0;
  }
}
