/** Vẽ cửa bí cảnh (#2941). Phần thuần ở `gate-art.ts`. */
import type Phaser from "phaser";
import { loadStrip } from "../strip-sheet";
import {
  GATE_LOW_FRAMES,
  GATE_SHEET,
  gateFrame,
  gateHides,
  gatePlace,
  gateProgress,
  gateWantsOpen,
} from "./gate-art";

const HIDDEN_ALPHA = 0.45;

export class DungeonGate {
  private open = false;
  private progress = 0;
  private last = -1;

  private constructor(
    private readonly scene: Phaser.Scene,
    private readonly key: string,
    private readonly low: boolean,
    readonly spr: Phaser.GameObjects.Sprite,
  ) {}

  /** `null` khi tệp hỏng hoặc `alive()` sai lúc hình về tới (đã đổi bản đồ). */
  static async load(
    scene: Phaser.Scene,
    npc: { x: number; y: number },
    low: boolean,
    alive: () => boolean,
  ): Promise<DungeonGate | null> {
    const { w, h, count, ax, ay } = GATE_SHEET;
    const key = low ? "cua:vt-07:thap" : "cua:vt-07";
    const pick = low ? GATE_LOW_FRAMES : undefined;
    const spec = { key, url: "/assets/cua/vt-07.png", w, h, count, pick };
    if (!(await loadStrip(scene, spec, alive)) || !alive()) return null;
    const at = gatePlace(npc);
    const spr = scene.add
      .sprite(at.x, at.y, key, 0)
      .setOrigin(ax / w, ay / h)
      .setDepth(at.y);
    return new DungeonGate(scene, key, low, spr);
  }

  /** Mỗi khung hình: `px`, `py` là người chơi; `still` = giảm chuyển động (đóng / mở tức thì, không thở sáng). */
  step(px: number, py: number, now: number, still: boolean): void {
    const dt = this.last < 0 ? 0 : now - this.last;
    this.last = now;
    this.open = gateWantsOpen(Math.hypot(px - this.spr.x, py - this.spr.y), this.open);
    const instant = still || this.low;
    this.progress = gateProgress(this.progress, this.open, instant ? Infinity : dt);
    const f = gateFrame(this.progress, instant ? 0 : now);
    this.spr.setFrame(this.low ? GATE_LOW_FRAMES.indexOf(f) : f);
    this.spr.setAlpha(gateHides(this.spr, px, py) ? HIDDEN_ALPHA : 1);
  }

  /** Gỡ cả texture: cửa chỉ có ở một bản đồ. */
  destroy(): void {
    this.spr.destroy();
    this.scene.anims.remove(this.key);
    this.scene.textures.remove(this.key);
  }
}
