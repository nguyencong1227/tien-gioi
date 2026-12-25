/**
 * Nối kho tờ TR (`tr-store.ts`) với bộ nhớ ảnh của cảnh (#2987): tải `manifest.json` LƯỜI, nạp từng tờ thành texture có khung `0..frames-1` (tái dùng `HuStore` + `HuTextureIo` của hình chiêu HU),
 * gỡ texture khi kho bỏ tờ, `clear` khi đổi cảnh. KHÔNG hạ nửa độ phân giải (bậc Thấp không nạp tờ nào, `TR_STORE_CAP_BY_TIER.low` = 0). Mọi việc chạm trình duyệt / Phaser đi qua `HuTextureIo`
 * (bản thật `createHuTextureIo` ở `hu-io.ts`, dùng chung) nên test được bằng đối tượng giả.
 */
import { HuStore, HU_PRIO_OTHER } from "./hu-store";
import type { HuTextureIo } from "./hu-textures";
import {
  TR_MANIFEST_URL,
  TR_STORE_CAP_BY_TIER,
  isTrId,
  parseTrManifest,
  trSheetUrl,
  type TrId,
  type TrManifest,
  type TrSheetInfo,
  type TrTier,
} from "./tr-store";

/** Tờ đã nạp, sẵn sàng vẽ: `key` là khoá texture, các khung tên `0..frames-1`. */
export interface TrTex {
  id: TrId;
  key: string;
  info: TrSheetInfo;
}

export interface TrTexturesOptions {
  io: HuTextureIo;
  /** Bậc đồ hoạ hiện tại (đọc mỗi lần cần: đổi bậc lúc chạy phải có hiệu lực) */
  tier: () => TrTier;
  now: () => number;
}

/** Số lượt nạp ở MỨC MÔ-ĐUN (cùng lý do với `loadSeq` của `hu-textures.ts`): lượt về muộn của cảnh cũ không gỡ nhầm texture của cảnh mới cùng id. */
let loadSeq = 0;
/** Chỉ cho test. */
export function resetTrLoadSeqForTest(): void {
  loadSeq = 0;
}
export const trTextureKey = (id: string, n: number): string => `tr-${id}-${n}`;

export class TrTextures {
  private manifest: TrManifest | undefined;
  private manifestLoading: Promise<void> | null = null;
  private manifestFailedAt = -Infinity;
  private readonly store: HuStore<TrTex>;
  private readonly waiting = new Set<TrId>();

  constructor(private readonly o: TrTexturesOptions) {
    this.store = new HuStore<TrTex>({
      capacity: () => TR_STORE_CAP_BY_TIER[o.tier()],
      now: o.now,
      load: (id) => this.loadSheet(id as TrId),
      unload: (_id, tex) => o.io.removeTexture(tex.key),
    });
  }

  /** Dữ liệu một tờ (có trong manifest) hoặc `undefined`. */
  info(id: string): TrSheetInfo | undefined {
    return isTrId(id) ? this.manifest?.sheets[id] : undefined;
  }

  /** Tờ đã nạp (tính là vừa dùng) hoặc `undefined` (chưa có / bậc Thấp / lỗi: gọi `request`, tạm giữ chấm cũ). */
  get(id: string): TrTex | undefined {
    this.store.tick();
    return isTrId(id) ? this.store.get(id) : undefined;
  }

  /** Xin nạp tờ của trạng thái `id`. Bậc Thấp (trần 0) và id không có hình thì bỏ qua. Manifest chưa về thì nhớ lời xin và nạp khi về. */
  request(id: string, prio: number = HU_PRIO_OTHER): void {
    if (!isTrId(id) || TR_STORE_CAP_BY_TIER[this.o.tier()] <= 0) return;
    if (!this.manifest) {
      this.waiting.add(id);
      this.loadManifest();
      return;
    }
    if (this.manifest.sheets[id]) this.store.request(id, prio);
  }

  /** Đổi bậc: gỡ phần dư theo trần mới (về Thấp thì gỡ hết, chấm cũ quay lại). */
  syncTier(): void {
    this.store.tick();
  }

  clear(): void {
    this.store.clear();
    this.waiting.clear();
  }

  stats() {
    return this.store.stats();
  }

  private loadManifest(): void {
    if (this.manifest || this.manifestLoading) return;
    if (this.o.now() - this.manifestFailedAt < 30_000) return;
    this.manifestLoading = this.o.io
      .fetchJson(TR_MANIFEST_URL)
      .then((raw) => {
        const m = parseTrManifest(raw);
        if (!m) throw new Error("manifest TR hỏng");
        this.manifest = m;
        for (const id of this.waiting) if (m.sheets[id]) this.store.request(id, HU_PRIO_OTHER);
        this.waiting.clear();
      })
      .catch(() => {
        this.manifestFailedAt = this.o.now();
        this.waiting.clear();
      })
      .finally(() => {
        this.manifestLoading = null;
      });
  }

  private async loadSheet(id: TrId): Promise<TrTex> {
    const info = this.manifest?.sheets[id];
    const url = trSheetUrl(id);
    if (!info || !url) throw new Error(`không có tờ TR ${id}`);
    const key = trTextureKey(id, ++loadSeq);
    await this.o.io.addSheet({ url, key, info, half: false, frameW: info.w, frameH: info.h });
    return { id, key, info };
  }
}

/** Số byte RGBA của một tờ đã nạp (đối chiếu ngân sách VRAM). */
export const trLoadedBytes = (info: Pick<TrSheetInfo, "w" | "h" | "frames">): number =>
  info.w * info.frames * info.h * 4;
