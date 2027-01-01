/** Kho tờ hình đòn của quái (#2942): nạp theo loài đang có mặt, gỡ hết khi đổi bản đồ. Phần thuần ở `mon-fx-art.ts`. */
import type Phaser from "phaser";
import { loadStrip } from "../strip-sheet";
import { BITE_ART, BITE_ART_LOW, chargeStyle } from "./charge-art";
import {
  bitePart,
  chargeHitShift,
  elementBolt,
  meleeArt,
  meleePart,
  ownBolt,
  partBytes,
  partsOfKind,
  type BoltArt,
  type MeleeArt,
  type MonFxPart,
} from "./mon-fx-art";

/** Trần bộ nhớ hình (byte). Bản đồ nặng nhất cần ~0,9 MB (`scripts/mon-fx-maps.json`); phần dư cho quái lạc bản đồ. Hết chỗ thì loài tới sau giữ hình cũ. */
export const MON_FX_CAP = 1024 * 1024;

/** Hình một viên đạn: texture của hai pha và khuôn. */
export interface BoltSkin {
  fly: string;
  hit: string;
  art: BoltArt;
}

export class MonFxStore {
  private readonly parts = new Map<string, MonFxPart>();
  private bytes = 0;
  private seq = 0;

  constructor(
    private readonly scene: Phaser.Scene,
    /** Đang ở bậc Thấp: chỉ nạp các tờ có bản rút gọn. */
    private readonly low: () => boolean,
  ) {}

  /** Loài `kind` vừa xuất hiện: xin các tờ nó cần. Gọi nhiều lần không sao. */
  want(kind: string): void {
    for (const p of partsOfKind(kind, this.low())) {
      if (this.parts.has(p.key) || this.bytes + partBytes(p) > MON_FX_CAP) continue;
      this.parts.set(p.key, p);
      this.bytes += partBytes(p);
      const seq = this.seq;
      const url = `/assets/mon-fx/${p.sheet}.png`;
      const pick = Array.from({ length: p.count }, (_, i) => p.from + (p.pick?.[i] ?? i));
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
    return p && this.scene.textures.exists(p.key) ? p.key : null;
  }

  /** Hình đòn gần của loài ở bậc hiện tại: khoá texture + khuôn; `null` thì vẽ bằng nét. */
  melee(kind: string | undefined): { key: string; art: MeleeArt } | null {
    const low = this.low();
    const key = this.ready(meleePart(kind, low));
    return key ? { key, art: meleeArt(kind, low) } : null;
  }

  /** Hình đạn ở bậc hiện tại: của riêng loài bắn nếu có, không thì theo hệ; chưa nạp đủ hai tờ thì `null`, vẽ bằng nét. */
  bolt(kind: string | undefined, element: unknown): BoltSkin | null {
    const low = this.low();
    for (const o of [ownBolt(kind, low), elementBolt(element, low)]) {
      const [fly, hit] = [this.ready(o?.fly ?? null), this.ready(o?.hit ?? null)];
      if (o && fly && hit) return { fly, hit, art: o.art };
    }
    return null;
  }

  /** Hình trên người trúng cú lao của loài, ở bậc hiện tại: hàm táp của sói, họ khác là tờ đòn gần sẵn có dời về đúng người (`shift`); `null` khi chưa có. */
  bite(kind: string | undefined): { key: string; art: MeleeArt; shift: number } | null {
    const low = this.low();
    const key = this.ready(bitePart(kind, low));
    if (key) return { key, art: low ? BITE_ART_LOW : BITE_ART, shift: 0 };
    const style = chargeStyle(kind);
    const don = style && style !== "soi" ? this.melee(kind) : null;
    return don && { ...don, shift: chargeHitShift(kind!) };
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
