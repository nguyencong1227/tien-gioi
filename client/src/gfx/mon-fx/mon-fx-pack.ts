/** Hình đòn của quái thường (#2942, mục 139): bảng loài, kho tờ, lớp đòn gần, lớp đường lao. Chunk tải lười, chỉ `mon-fx-gate.ts` được `import()` tệp này. */
import type Phaser from "phaser";
import { MONSTER_BY_ID } from "@tien-gioi/shared";
import { chargePath, GHOST_TINT } from "./charge-art";
import { ChargeLayer } from "./charge-layer";
import type { BoltSkin } from "./frames";
import { MeleeLayer } from "./melee-layer";
import { chargeMain, chargePart, meleeShift } from "./mon-fx-art";
import type { MonFxDeps, Striker } from "./mon-fx-gate";
import { MonFxStore } from "./mon-fx-store";

export class MonFxPack {
  readonly store: MonFxStore;
  readonly melee: MeleeLayer;
  readonly charge: ChargeLayer;

  constructor(
    scene: Phaser.Scene,
    private readonly deps: MonFxDeps,
  ) {
    const { low, reduced } = deps;
    this.store = new MonFxStore(scene, low);
    this.melee = new MeleeLayer(scene, reduced);
    const piece = (kind: string, id: Parameters<typeof chargePart>[1]) =>
      this.store.ready(chargePart(kind, id, low()));
    this.charge = new ChargeLayer(scene, { piece, low, reduced });
  }

  want(kind: string): void {
    this.store.want(kind);
  }

  bolt(kind: string | undefined, element: unknown): BoltSkin | null {
    return this.store.bolt(kind, element);
  }

  /** Quái `e` đánh ở (`x`, `y`): lao thì vẽ đường lao, không thì tờ đòn gần. `false` = chưa có hình. */
  strike(e: Striker, x: number, y: number, angle: number, now: number): boolean {
    if (this.playCharge(e, x, y, angle, now)) return true;
    const don = this.store.melee(e.monKind);
    if (don) this.melee.play(don.key, x, y, angle, now, meleeShift(e.monKind), don.art);
    return !!don;
  }

  /** Máy chủ dời quái thẳng tới cuối đường rồi mới báo đòn, nên chỗ hình đang đứng chính là chỗ xuất phát. */
  private playCharge(e: Striker, x: number, y: number, angle: number, now: number): boolean {
    const kind = e.monKind;
    if (!kind || this.deps.reduced() || !this.store.ready(chargeMain(kind))) return false;
    const path = chargePath(e.root.x, e.root.y, x, y, angle);
    if (!path) return false;
    const s = e.sprite;
    this.charge.play(
      kind,
      path,
      {
        key: s.texture.key,
        frame: s.frame.name,
        scaleX: s.scaleX,
        scaleY: s.scaleY,
        originX: s.originX,
        originY: s.originY,
        flipX: s.flipX,
        tint: GHOST_TINT[MONSTER_BY_ID[kind]?.element ?? "none"] ?? 0xffffff,
        dy: s.y,
      },
      now,
      e.root,
    );
    return true;
  }

  /** Người ở (`x`, `y`) vừa trúng đòn: nếu do cú lao vừa vẽ thì hàm sói táp, vuốt hổ cào... vào đúng chỗ đó. */
  hitAt(x: number, y: number, now: number): void {
    const hit = this.charge.hit(x, y, now);
    const bite = hit && this.store.bite(hit.kind);
    if (bite) this.melee.play(bite.key, x, y, hit.angle, now, bite.shift, bite.art);
  }

  update(now: number): void {
    this.melee.update(now);
    this.charge.update(now);
  }

  clear(): void {
    this.melee.clear();
    this.charge.clear();
  }

  release(): void {
    this.store.release();
  }
}
