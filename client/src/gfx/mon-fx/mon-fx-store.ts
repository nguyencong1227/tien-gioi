/** Kho tờ hình đòn của quái (#2942): nạp theo loài đang có mặt, gỡ hết khi đổi bản đồ. Phần thuần ở `mon-fx-art.ts`. */
import type Phaser from "phaser";
import { loadStrip } from "../strip-sheet";
import { partBytes, partsOfKind, type MonFxPart } from "./mon-fx-art";

/** Trần bộ nhớ hình (byte). Bản đồ nặng nhất cần ~0,62 MB (`scripts/mon-fx-maps.json`); phần dư cho quái lạc bản đồ. Hết chỗ thì loài tới sau giữ hình cũ. */
export const MON_FX_CAP = 0.75 * 1024 * 1024;

export class MonFxStore {
  private readonly parts = new Map<string, MonFxPart>();
  private bytes = 0;
  private seq = 0;

  constructor(
    private readonly scene: Phaser.Scene,
    /** Bậc hiện tại có dùng hình này không (bậc Thấp: không, bộ nhớ hình sát trần). */
    private readonly allowed: () => boolean,
  ) {}

  /** Loài `kind` vừa xuất hiện: xin các tờ nó cần. Gọi nhiều lần không sao. */
  want(kind: string): void {
    if (!this.allowed()) return;
    for (const p of partsOfKind(kind)) {
      if (this.parts.has(p.key) || this.bytes + partBytes(p) > MON_FX_CAP) continue;
      this.parts.set(p.key, p);
      this.bytes += partBytes(p);
      const seq = this.seq;
      const url = `/assets/mon-fx/${p.sheet}.png`;
      const pick = Array.from({ length: p.count }, (_, i) => p.from + i);
      // lỗi mạng: giữ chỗ trong `parts` để không xin lại mỗi con quái; đổi bản đồ là thử lại
      loadStrip(
        this.scene,
        { key: p.key, url, w: p.w, h: p.h, count: p.total, pick },
        () => seq === this.seq && this.scene.sys.isActive(),
      ).catch(() => false);
    }
  }

  /** Khoá texture của phần `p` khi đã nạp xong. */
  ready(p: MonFxPart | null): string | null {
    return p && this.allowed() && this.scene.textures.exists(p.key) ? p.key : null;
  }

  /** Đổi bản đồ: gỡ hết. Gọi SAU khi các lớp vẽ đã dọn hình đang dùng. */
  release(): void {
    this.seq++;
    for (const key of this.parts.keys())
      if (this.scene.textures.exists(key)) this.scene.textures.remove(key);
    this.parts.clear();
    this.bytes = 0;
  }
}
