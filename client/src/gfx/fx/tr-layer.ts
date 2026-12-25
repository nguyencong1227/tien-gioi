/**
 * Lớp vẽ DẤU HIỆU TRẠNG THÁI TR-01..07 bám trên thân quái (#2987 lát 2; `tr-store.ts` / `tr-textures.ts` lo dữ liệu và kho): mỗi quái có một Container con của `root` chứa tối đa vài Image
 * (một Image một trạng thái ĐÃ có hình), sắp theo `TR_DRAW_ORDER` (dưới -> trên), khung chạy vòng theo `trFrameOf` (giảm chuyển động: một khung đứng yên), phóng theo bán kính quái.
 *
 *  - `sync` trả mặt nạ bit (`STATUS_BIT`) của các trạng thái ĐANG vẽ bằng hình: cảnh bỏ đúng các bit đó khỏi hàng chấm cũ (`pipsOf`), nên một trạng thái luôn có MỘT trong hai dấu hiệu
 *    (hình hoặc chấm), không bao giờ cả hai và không bao giờ không có.
 *  - Bậc Thấp (trần kho 0), tờ chưa nạp / lỗi / bị gỡ khỏi kho: trả 0 cho trạng thái đó, hình đã vẽ của nó bị huỷ (không giữ Image trỏ texture đã gỡ).
 *  - Chỉ chạm Phaser qua `TrSceneLike` (`add.container`, `add.image`, vài phương thức của Image) nên test được bằng cảnh giả; đối tượng của quái bị huỷ (`root.destroy`) thì con huỷ theo.
 */
import { STATUS_BIT } from "@tien-gioi/shared";
import type { TrTextures } from "./tr-textures";
import {
  TR_DRAW_ORDER,
  trFrameOf,
  trScaleFor,
  trStillFrame,
  type TrId,
  type TrTier,
} from "./tr-store";

/** Phần Image mà lớp này dùng. */
export interface TrImageLike {
  texture: { key: string };
  trIdx?: number;
  setFrame(frame: string): unknown;
  setTexture(key: string, frame?: string): unknown;
  setScale(s: number): unknown;
  destroy(): void;
}
export interface TrContainerLike {
  add(child: unknown): unknown;
  sort(property: string): unknown;
  destroy(): void;
}
export interface TrSceneLike {
  add: {
    container(x: number, y: number): TrContainerLike;
    image(x: number, y: number, key: string, frame: string): TrImageLike;
  };
}
/** Thứ bám hình: chỉ cần một `root` có `add`. */
export interface TrHost {
  add(child: unknown): unknown;
}

export interface TrLayerDeps {
  textures: TrTextures;
  tier: () => TrTier;
  reduced: () => boolean;
  now: () => number;
}

interface Slot {
  c: TrContainerLike;
  imgs: Map<TrId, TrImageLike>;
}

interface Rec {
  img: TrImageLike;
  id: TrId;
  slot: Slot;
}

export class TrLayer {
  private readonly slots = new WeakMap<object, Slot>();
  /** Mọi Image đang sống (để `dropKey` tìm Image dùng một texture vừa bị kho gỡ). */
  private readonly recs = new Set<Rec>();
  /** Số Image đang sống (cho test / `?perf`). */
  get alive(): number {
    return this.recs.size;
  }

  constructor(
    private readonly scene: TrSceneLike,
    private readonly deps: TrLayerDeps,
  ) {}

  /**
   * Đồng bộ hình trạng thái của MỘT quái `host` với mặt nạ `fx` công khai (`Monster.fx`) và bán kính `radius`. Gọi mỗi khung (rẻ: vài trạng thái, kho đã nạp là tra bảng). Trả mặt nạ bit
   * của các trạng thái đang vẽ bằng hình.
   */
  sync(host: TrHost, fx: number, radius: number): number {
    const mask = Number.isInteger(fx) && fx > 0 ? fx : 0;
    if (mask === 0 || this.deps.tier() === "low") {
      const slot = this.slots.get(host);
      if (slot) this.clearSlot(host, slot);
      return 0;
    }
    const t = this.deps.textures;
    const now = this.deps.now();
    const scale = trScaleFor(radius);
    let ready = 0;
    const live = new Set<TrId>();
    for (const id of TR_DRAW_ORDER) {
      const bit = STATUS_BIT[id]!;
      if (!(mask & bit)) continue;
      t.request(id);
      const tex = t.get(id);
      if (!tex) continue;
      const s = this.slots.get(host) ?? this.open(host);
      const frame = String(this.deps.reduced() ? trStillFrame(tex.info) : trFrameOf(tex.info, now));
      let img = s.imgs.get(id);
      if (!img) {
        img = this.scene.add.image(0, 0, tex.key, frame);
        img.trIdx = TR_DRAW_ORDER.indexOf(id);
        s.imgs.set(id, img);
        this.recs.add({ img, id, slot: s });
        s.c.add(img);
        s.c.sort("trIdx");
      } else if (img.texture.key !== tex.key) img.setTexture(tex.key, frame);
      else img.setFrame(frame);
      img.setScale(scale);
      live.add(id);
      ready |= bit;
    }
    const cur = this.slots.get(host);
    if (cur) for (const [id, img] of cur.imgs) if (!live.has(id)) this.drop(cur, id, img);
    return ready;
  }

  /**
   * Kho vừa GỠ texture `key` (bỏ tờ khi vượt trần / đổi bậc / đổi cảnh): huỷ NGAY mọi Image đang dùng nó, để khung kế không vẽ texture đã huỷ (móc `onRemove` của `browserHuIoDeps`). Trạng
   * thái của hình bị huỷ về chấm ở lần `sync` sau (tờ không còn trong kho).
   */
  dropKey(key: string): void {
    for (const r of [...this.recs]) if (r.img.texture.key === key) this.drop(r.slot, r.id, r.img);
  }

  private drop(slot: Slot, id: TrId, img: TrImageLike): void {
    img.destroy();
    slot.imgs.delete(id);
    for (const r of this.recs) if (r.img === img) this.recs.delete(r);
  }

  /** Quái biến mất / đổi cảnh: huỷ hình của `host` (huỷ `root` cũng đủ, nhưng đếm `alive` cho đúng). */
  release(host: TrHost): void {
    const slot = this.slots.get(host);
    if (slot) this.clearSlot(host, slot);
  }

  private open(host: TrHost): Slot {
    const c = this.scene.add.container(0, 0);
    host.add(c);
    const s: Slot = { c, imgs: new Map() };
    this.slots.set(host, s);
    return s;
  }

  private clearSlot(host: TrHost, s: Slot): void {
    for (const r of [...this.recs]) if (r.slot === s) this.recs.delete(r);
    s.c.destroy(); // huỷ Container kéo theo các Image con
    s.imgs.clear();
    this.slots.delete(host);
  }
}
