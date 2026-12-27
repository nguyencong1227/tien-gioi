/**
 * Lớp vẽ DẤU HIỆU TRẠNG THÁI TR-01..16 bám trên thân quái / nhân vật của mình (#2987 lát 2, #2944; `tr-store.ts` / `tr-textures.ts` lo dữ liệu và kho): mỗi quái có một Container con của `root` chứa tối đa vài Image
 * (một Image một trạng thái ĐÃ có hình), sắp theo `TR_DRAW_ORDER` (dưới -> trên), khung chạy vòng theo `trFrameOf` (giảm chuyển động: một khung đứng yên), phóng theo bán kính quái.
 *
 *  - `sync` trả mặt nạ bit (`STATUS_BIT`) của các trạng thái ĐANG vẽ bằng hình: cảnh bỏ đúng các bit đó khỏi hàng chấm cũ (`pipsOf`), nên một trạng thái luôn có MỘT trong hai dấu hiệu
 *    (hình hoặc chấm), không bao giờ cả hai và không bao giờ không có.
 *  - Nhân vật của mình (`own`): thêm hình CÓ LỢI theo id trạng thái (không có bit công khai), ba hình `TR_BEHIND` nằm trong Container riêng chèn ngay dưới sprite. Ô chữ ở HUD vẫn là kênh
 *    chính nên thiếu hình (kho đầy, chưa nạp) không làm mất thông tin.
 *  - Dấu hệ của quái (`syncMark`): một Image ở hàng chấm, cảnh đặt vị trí.
 *  - Bậc Thấp (trần kho 0), tờ chưa nạp / lỗi / bị gỡ khỏi kho: trả 0 cho trạng thái đó, hình đã vẽ của nó bị huỷ (không giữ Image trỏ texture đã gỡ).
 *  - Chỉ chạm Phaser qua `TrSceneLike` (`add.container`, `add.image`, vài phương thức của Image) nên test được bằng cảnh giả; đối tượng của quái bị huỷ (`root.destroy`) thì con huỷ theo.
 */
import { AMP_ELEMENTS, STATUS_BIT, ampElementOf } from "@tien-gioi/shared";
import type { TrTextures } from "./tr-textures";
import {
  TR_BEHIND,
  TR_DRAW_ORDER,
  trPartFrame,
  trScaleFor,
  trStillFrame,
  type TrId,
  type TrSheetInfo,
  type TrTier,
} from "./tr-store";

/** Phần Image mà lớp này dùng. */
export interface TrImageLike {
  texture: { key: string };
  trIdx?: number;
  setFrame(frame: string): unknown;
  setTexture(key: string, frame?: string): unknown;
  setScale(s: number): unknown;
  setPosition(x: number, y: number): unknown;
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
  addAt?(child: unknown, index: number): unknown;
  getIndex?(child: unknown): number;
}
/** Nhân vật của mình: id trạng thái đang có (kể cả có lợi) và sprite thân (hình sau lưng chèn ngay dưới nó). */
export interface TrOwn {
  ids: readonly string[];
  sprite: unknown;
}
/**
 * Trên nhân vật của mình, hình nâng lên từng này px: tờ vẽ cho thân cao ~40 px, thân ghép đang dùng cao ~50 px (đầu ở -28, ngực ở -14). Gió ở chân (`haste`) giữ nguyên;
 * hình có hại (neo giữa thân quái) nâng `TR_HARM_LIFT`.
 */
export const TR_OWN_LIFT: Readonly<Partial<Record<TrId, number>>> = {
  dao_ho: 17,
  windup: 8,
  shield: 10,
  empower: 8,
  cdr_phu: 6,
  amp: 6,
  regen: 8,
};
export const TR_HARM_LIFT = 12;

export interface TrLayerDeps {
  textures: TrTextures;
  tier: () => TrTier;
  reduced: () => boolean;
  now: () => number;
}

interface Slot {
  c: TrContainerLike;
  /** Container sau lưng (chỉ nhân vật của mình, dựng khi cần) */
  back?: TrContainerLike;
  imgs: Map<TrId, TrImageLike>;
}

interface Rec {
  img: TrImageLike;
  id: TrId;
  slot: Slot;
}

export class TrLayer {
  private readonly slots = new WeakMap<object, Slot>();
  /** Dấu hệ ở hàng chấm: tách khỏi `slots` để hình trên thân hết thì dấu vẫn còn. */
  private readonly marks = new WeakMap<object, Slot>();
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
   * của các trạng thái đang vẽ bằng hình. `own`: nhân vật của mình, vẽ thêm trạng thái có lợi.
   */
  sync(host: TrHost, fx: number, radius: number, own?: TrOwn): number {
    const mask = Number.isInteger(fx) && fx > 0 ? fx : 0;
    if ((mask === 0 && !own?.ids.length) || this.deps.tier() === "low") {
      this.clearSlot(this.slots, host);
      return 0;
    }
    const t = this.deps.textures;
    const now = this.deps.now();
    const scale = trScaleFor(radius);
    let ready = 0;
    const live = new Set<TrId>();
    for (const id of TR_DRAW_ORDER) {
      const bit = id === "amp" ? 0 : (STATUS_BIT[id] ?? 0);
      let part = 0;
      if (bit) {
        if (!(mask & bit)) continue;
      } else if (id === "amp") {
        // nhiều phù cùng lúc: một lá trên vai (phù đứng đầu danh sách), ô chữ ở HUD kể đủ
        const el = own?.ids.map(ampElementOf).find((e) => e !== undefined);
        if (!el) continue;
        part = AMP_ELEMENTS.indexOf(el);
      } else if (!own?.ids.includes(id)) continue;
      t.request(id);
      const tex = t.get(id);
      if (!tex) continue;
      const s = this.slots.get(host) ?? this.open(this.slots, host);
      const frame = this.frameOf(tex.info, now, part);
      let img = s.imgs.get(id);
      if (!img) {
        const { w, h, neo } = tex.info;
        const lift = own ? (TR_OWN_LIFT[id] ?? (bit ? TR_HARM_LIFT : 0)) : 0;
        img = this.scene.add.image(
          (w / 2 - neo[0]) * scale,
          (h / 2 - neo[1]) * scale - lift,
          tex.key,
          frame,
        );
        img.trIdx = TR_DRAW_ORDER.indexOf(id);
        s.imgs.set(id, img);
        this.recs.add({ img, id, slot: s });
        const c = own && TR_BEHIND.has(id) ? (s.back ??= this.openBack(host, own.sprite)) : s.c;
        c.add(img);
        c.sort("trIdx");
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
   * Dấu hệ của quái (`Monster.mark`, 1-9 theo `AMP_ELEMENTS`; 0 = không dấu). Trả Image để cảnh đặt vào hàng chấm, hoặc `undefined` khi chưa vẽ được bằng hình (cảnh giữ vòng màu cũ).
   */
  syncMark(host: TrHost, mark: number): TrImageLike | undefined {
    const tex = mark > 0 && this.deps.tier() !== "low" ? this.markTex() : undefined;
    if (!tex) {
      this.clearSlot(this.marks, host);
      return undefined;
    }
    const s = this.marks.get(host) ?? this.open(this.marks, host);
    const frame = this.frameOf(tex.info, this.deps.now(), mark - 1, 0);
    let img = s.imgs.get("mark");
    if (!img) {
      img = this.scene.add.image(0, 0, tex.key, frame);
      s.imgs.set("mark", img);
      this.recs.add({ img, id: "mark", slot: s });
      s.c.add(img);
    } else img.setFrame(frame);
    return img;
  }

  private markTex() {
    this.deps.textures.request("mark");
    return this.deps.textures.get("mark");
  }

  private frameOf(info: TrSheetInfo, now: number, part: number, still?: number): string {
    const lap = (info.pha?.lap?.[1] ?? info.frames - 1) + 1;
    const dung = this.deps.reduced() ? (still ?? trStillFrame({ frames: lap })) : null;
    return String(trPartFrame(info, now, part, dung));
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
    this.clearSlot(this.slots, host);
    this.clearSlot(this.marks, host);
  }

  private openBack(host: TrHost, sprite: unknown): TrContainerLike {
    const c = this.scene.add.container(0, 0);
    host.addAt!(c, Math.max(0, host.getIndex!(sprite)));
    return c;
  }

  private open(map: WeakMap<object, Slot>, host: TrHost): Slot {
    const c = this.scene.add.container(0, 0);
    host.add(c);
    const s: Slot = { c, imgs: new Map() };
    map.set(host, s);
    return s;
  }

  private clearSlot(map: WeakMap<object, Slot>, host: TrHost): void {
    const s = map.get(host);
    if (!s) return;
    for (const r of [...this.recs]) if (r.slot === s) this.recs.delete(r);
    s.c.destroy(); // huỷ Container kéo theo các Image con
    s.back?.destroy();
    s.imgs.clear();
    map.delete(host);
  }
}
