/**
 * Lớp NPC NHIỀU KHUNG (#3114): nối bảng `npc-dt.ts` với sprite NPC của `WorldScene`. Chỉ ĐỔI TEXTURE của sprite đã có (hình đứng `npc-<id>`) sang dải nhiều khung và đổi khung theo giờ, nên nhãn tên, dấu nhiệm vụ,
 * chạm / chọn NPC, độ sâu... không đổi gì.
 *
 *  - Nạp LƯỜI theo bản đồ (`bind` lúc dựng NPC của bản đồ): manifest một lần, rồi mỗi NPC của bản đồ một tệp (nhẹ: 139 KB cả 68 người, VRAM nặng nhất 0,86 MB ở Lạc Hà, N đã cộng ở `check:budget`).
 *    Rời bản đồ / đổi bậc về Thấp / bật giảm chuyển động: trả sprite về hình đứng RỒI gỡ texture. KHÔNG precache.
 *  - Bậc Thấp và giảm chuyển động giữ hình đứng (không xin tải gì).
 *  - Lượt nạp về muộn của bản đồ cũ không gỡ / dùng nhầm của bản đồ mới (`gen`).
 *  - Chỉ đổi khung NPC trong tầm nhìn (`inView`); `setFrame` chỉ gọi khi khung ĐỔI.
 */
import type { HuTextureIo } from "../fx/hu-textures";
import type { Tier } from "../quality";
import {
  NPC_DT_MANIFEST_URL,
  npcDtFrameAt,
  npcDtUrl,
  parseNpcDtManifest,
  type NpcDtSheet,
} from "./npc-dt";

/** Phần của `Phaser.GameObjects.Sprite` mà lớp này dùng (để test bằng đối tượng giả). */
export interface NpcDtSprite {
  setTexture(key: string, frame?: string | number): unknown;
  setFrame(frame: string | number): unknown;
  setOrigin(x: number, y?: number): unknown;
}

export interface NpcDtBinding {
  id: string;
  sprite: NpcDtSprite;
  /** Khoá texture hình đứng đang dùng (chỉ truyền NPC dùng `npc-<id>` của atlas chính, không phải thân riêng) */
  staticKey: string;
  /** Vị trí thế giới (cho `inView`) */
  x: number;
  y: number;
}

export interface NpcDtDeps {
  io: HuTextureIo;
  tier: () => Tier;
  reduced: () => boolean;
  now: () => number;
  inView: (x: number, y: number, pad: number) => boolean;
}

interface Entry {
  b: NpcDtBinding;
  sheet?: NpcDtSheet;
  key?: string;
  state: "wait" | "loading" | "ready" | "fail";
  /** Khung đang hiện (`-1` khi chưa đổi sang dải) */
  frame: number;
}

export interface NpcDtStats {
  bound: number;
  ready: number;
  loading: number;
  failed: number;
  /** `setFrame` đã gọi */
  frameSets: number;
}

/** Chừa quanh màn hình khi xét "trong tầm nhìn" (px thế giới): NPC rộng nhất ~64 px. */
export const NPC_DT_VIEW_PAD = 80;
/** Sau khi manifest lỗi, đợi chừng này ms mới thử lại. */
export const NPC_DT_RETRY_MS = 30_000;

let seq = 0;
/** Chỉ cho test. */
export function resetNpcDtSeqForTest(): void {
  seq = 0;
}
export const npcDtTextureKey = (id: string, n: number): string => `npcdt-${id}-${n}`;

export class NpcDtLayer {
  private manifest: ReadonlyMap<string, NpcDtSheet> | undefined;
  private manifestLoading: Promise<void> | null = null;
  private manifestFailedAt = -Infinity;
  private entries = new Map<string, Entry>();
  /** Đổi mỗi lần `bind` / `clear`: lượt nạp của thế hệ cũ tự bỏ kết quả. */
  private gen = 0;
  private frameSets = 0;

  constructor(private readonly d: NpcDtDeps) {}

  private enabled(): boolean {
    return !this.d.reduced() && this.d.tier() !== "low";
  }

  /** Dựng lại theo NPC của bản đồ mới: gỡ hết của bản đồ cũ (sprite cũ đã bị huỷ), xin tải sẵn dải của NPC có trong bảng. */
  bind(bindings: readonly NpcDtBinding[]): void {
    this.dropAll(false);
    this.gen++;
    for (const b of bindings) this.entries.set(b.id, { b, state: "wait", frame: -1 });
    this.start();
  }

  /** Đổi bản đồ / đóng cảnh: trả sprite (nếu còn) về hình đứng rồi gỡ mọi texture. */
  clear(): void {
    this.dropAll(true);
    this.gen++;
  }

  /** Đổi bậc / giảm chuyển động lúc đang chơi: tắt thì trả hình đứng và gỡ texture; bật lại thì nạp. */
  syncTier(): void {
    if (!this.enabled()) {
      this.dropTextures(true);
      return;
    }
    this.start();
  }

  /** Mỗi khung: đổi khung NPC trong tầm nhìn theo giờ. */
  update(): void {
    if (!this.enabled()) {
      if (this.hasActive()) this.dropTextures(true);
      return;
    }
    const now = this.d.now();
    for (const e of this.entries.values()) {
      if (e.state !== "ready" || !e.sheet) continue;
      if (!this.d.inView(e.b.x, e.b.y, NPC_DT_VIEW_PAD)) continue;
      const f = npcDtFrameAt(e.sheet, now);
      if (f !== e.frame) {
        e.frame = f;
        e.b.sprite.setFrame(f);
        this.frameSets++;
      }
    }
  }

  /** Đóng cảnh: sprite sắp bị Phaser huỷ nên KHÔNG đụng vào nữa, chỉ gỡ texture. */
  destroy(): void {
    this.dropAll(false);
    this.gen++;
  }

  stats(): NpcDtStats {
    let ready = 0;
    let loading = 0;
    let failed = 0;
    for (const e of this.entries.values()) {
      if (e.state === "ready") ready++;
      else if (e.state === "loading") loading++;
      else if (e.state === "fail") failed++;
    }
    return { bound: this.entries.size, ready, loading, failed, frameSets: this.frameSets };
  }

  private hasActive(): boolean {
    for (const e of this.entries.values())
      if (e.state === "ready" || e.state === "loading") return true;
    return false;
  }

  /** Xin tải dải cho các NPC chưa có (cần manifest trước). */
  private start(): void {
    if (!this.enabled() || this.entries.size === 0) return;
    if (!this.manifest) {
      this.loadManifest();
      return;
    }
    for (const e of this.entries.values()) if (e.state === "wait") this.loadSheet(e);
  }

  private loadManifest(): void {
    if (this.manifest || this.manifestLoading) return;
    if (this.d.now() - this.manifestFailedAt < NPC_DT_RETRY_MS) return;
    this.manifestLoading = this.d.io
      .fetchJson(NPC_DT_MANIFEST_URL)
      .then((raw) => {
        const m = parseNpcDtManifest(raw);
        if (m.size === 0) throw new Error("manifest NPC rỗng / hỏng");
        this.manifest = m;
      })
      .catch(() => {
        this.manifestFailedAt = this.d.now();
      })
      .finally(() => {
        this.manifestLoading = null;
        if (this.manifest) this.start();
      });
  }

  private loadSheet(e: Entry): void {
    const sheet = this.manifest?.get(e.b.id);
    const url = sheet ? npcDtUrl(sheet.tep) : undefined;
    if (!sheet || !url) {
      e.state = "fail"; // NPC chưa có dải: giữ hình đứng
      return;
    }
    e.sheet = sheet;
    e.state = "loading";
    const gen = this.gen;
    const key = npcDtTextureKey(e.b.id, ++seq);
    this.d.io
      .addSheet({
        url,
        key,
        info: {
          ma: sheet.tep,
          w: sheet.w,
          h: sheet.h,
          frames: sheet.frames,
          shape: "npc",
          element: "npc",
          neo: [sheet.neo[0], sheet.neo[1]],
        },
        half: false,
        frameW: sheet.w,
        frameH: sheet.h,
      })
      .then(() => {
        if (gen !== this.gen || this.entries.get(e.b.id) !== e || !this.enabled()) {
          this.d.io.removeTexture(key); // thế hệ cũ / đã tắt: không dùng, gỡ ngay
          if (this.entries.get(e.b.id) === e && gen === this.gen) e.state = "wait";
          return;
        }
        e.key = key;
        e.state = "ready";
        e.frame = 0;
        e.b.sprite.setTexture(key, 0);
        e.b.sprite.setOrigin(sheet.neo[0] / sheet.w, sheet.neo[1] / sheet.h);
      })
      .catch(() => {
        if (gen === this.gen && this.entries.get(e.b.id) === e) e.state = "fail";
      });
  }

  /** Trả sprite về hình đứng (nếu `restore`) rồi gỡ texture của mọi NPC đang dùng dải; entry về `wait` (nạp lại khi bật lại). */
  private dropTextures(restore: boolean): void {
    for (const e of this.entries.values()) {
      if (e.key) {
        if (restore) {
          e.b.sprite.setTexture(e.b.staticKey);
          e.b.sprite.setOrigin(0.5, 0.5);
        }
        this.d.io.removeTexture(e.key);
        e.key = undefined;
      }
      if (e.state === "ready" || e.state === "loading") e.state = "wait";
      e.frame = -1;
    }
    this.gen++; // lượt nạp đang bay của thế hệ này tự gỡ
  }

  private dropAll(restore: boolean): void {
    this.dropTextures(restore);
    this.entries.clear();
  }
}
