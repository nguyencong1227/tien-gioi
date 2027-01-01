/**
 * Cổng của hình đòn quái thường (#2942, tách gói #3779): phần DUY NHẤT nằm trong gói cảnh. Bảng loài, kho tờ, lớp vẽ ở chunk riêng `mon-fx-pack.ts`, tải khi quái thường đầu tiên xuất hiện.
 * Chưa tải xong hoặc mất mạng: mọi hàm báo "chưa có hình", chỗ gọi vẽ bằng nét như cũ.
 */
import type Phaser from "phaser";
import { MONSTER_BY_ID } from "@tien-gioi/shared";
import type { BoltSkin } from "./frames";
import type { MonFxPack } from "./mon-fx-pack";

export interface MonFxDeps {
  /** Đang ở bậc Thấp */
  low: () => boolean;
  /** Giảm chuyển động */
  reduced: () => boolean;
}
/** Phần của một con quái mà hình đòn cần. */
export interface Striker {
  monKind?: string;
  root: { x: number; y: number; active?: boolean };
  sprite: Phaser.GameObjects.Sprite;
}

export class MonFx {
  /** Có khi chunk đã tải. Công khai cho kịch bản kiểm. */
  pack: MonFxPack | null = null;
  private readonly waiting = new Set<string>();
  private loading = false;
  private failed = false;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly deps: MonFxDeps,
    private readonly load: () => Promise<{ MonFxPack: typeof MonFxPack }> = () =>
      import("./mon-fx-pack"),
  ) {}

  /** Loài `kind` đang có mặt: xin hình của nó. Trùm không có hình ở đây nên không kéo chunk về. */
  want(kind: string): void {
    if (this.pack) return this.pack.want(kind);
    if (!Object.hasOwn(MONSTER_BY_ID, kind) || MONSTER_BY_ID[kind]!.boss) return;
    this.waiting.add(kind);
    if (this.loading) return;
    this.loading = true;
    void this.load().then(
      (m) => {
        if (!this.scene.sys.isActive()) return;
        this.pack = new m.MonFxPack(this.scene, this.deps);
        for (const k of this.waiting) this.pack.want(k);
        this.waiting.clear();
      },
      () => (this.failed = true), // mất mạng: giữ vệt cũ, đổi bản đồ thì thử lại (`release`)
    );
  }

  bolt(kind: string | undefined, element: unknown): BoltSkin | null {
    return this.pack?.bolt(kind, element) ?? null;
  }

  /** Vẽ đòn của quái `e` trúng ở (`x`, `y`); `false` thì chỗ gọi vẽ bằng nét. */
  strike(e: Striker | undefined, x: number, y: number, angle: number, now: number): boolean {
    return !!e && !!this.pack?.strike(e, x, y, angle, now);
  }

  hitAt(x: number, y: number, now: number): void {
    this.pack?.hitAt(x, y, now);
  }

  update(now: number): void {
    this.pack?.update(now);
  }

  /** Thôi dùng mọi hình đang hiện. */
  clear(): void {
    this.pack?.clear();
  }

  /** Đổi bản đồ / đổi bậc: gỡ texture. Gọi SAU `clear`. */
  release(): void {
    this.waiting.clear();
    if (this.failed) this.failed = this.loading = false;
    this.pack?.release();
  }
}
