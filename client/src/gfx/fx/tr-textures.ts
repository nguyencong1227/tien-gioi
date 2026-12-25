/**
 * Nối kho tờ TR (`tr-store.ts`) với bộ nhớ ảnh của cảnh (#2987): tải `manifest.json` LƯỜI, nạp từng tờ thành texture có khung `0..frames-1` (tái dùng `HuStore` + `HuTextureIo` của hình chiêu HU),
 * gỡ texture khi kho bỏ tờ, `clear` khi đổi cảnh. KHÔNG hạ nửa độ phân giải (bậc Thấp không nạp tờ nào, `TR_STORE_CAP_BY_TIER.low` = 0). Mọi việc chạm trình duyệt / Phaser đi qua `HuTextureIo`
 * (bản thật `createHuTextureIo` ở `hu-io.ts`, dùng chung) nên test được bằng đối tượng giả.
 */
import { HuStore, HU_PRIO_OTHER } from "./hu-store";
import type { HuTextureIo } from "./hu-textures";
import {
  TR_DRAW_ORDER,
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

/** Tờ không được vẽ (`get`) trong chừng này ms mới được nhường chỗ cho tờ khác khi kho đầy (không đuổi tờ ĐANG vẽ: tránh nạp xoay vòng khi màn hình có nhiều trạng thái hơn trần của bậc). */
export const TR_IDLE_MS = 10_000;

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
  /** Lần `get` gần nhất của từng tờ đã nạp (= lần vẽ gần nhất). */
  private readonly lastDrawn = new Map<TrId, number>();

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
    if (!isTrId(id)) return undefined;
    const t = this.store.get(id);
    if (t) this.lastDrawn.set(id, this.o.now());
    return t;
  }

  /** Số tờ đã nạp mà KHÔNG được vẽ từ `TR_IDLE_MS` (đủ lý do nhường chỗ cho tờ khác). */
  private idleCount(): number {
    const now = this.o.now();
    let n = 0;
    for (const id of TR_DRAW_ORDER)
      if (this.store.has(id) && now - (this.lastDrawn.get(id) ?? -Infinity) >= TR_IDLE_MS) n++;
    return n;
  }

  /** Xin nạp tờ của trạng thái `id`. Bậc Thấp (trần 0) và id không có hình thì bỏ qua. Manifest chưa về thì nhớ lời xin và nạp khi về. */
  request(id: string, prio: number = HU_PRIO_OTHER): void {
    if (!isTrId(id) || TR_STORE_CAP_BY_TIER[this.o.tier()] <= 0) return;
    if (!this.manifest) {
      this.waiting.add(id);
      this.loadManifest();
      return;
    }
    this.admit(id, prio);
  }

  /**
   * Cho phép xin nạp tờ `id` (đã biết manifest có tờ này). Đã có / đang nạp: `request` chỉ nâng ưu tiên. Chưa có mà kho ĐẦY toàn tờ đang được vẽ (màn hình có nhiều trạng thái hơn trần của
   * bậc): KHÔNG xin, trạng thái đó giữ chấm cũ, không đuổi tờ khác rồi nạp lại mỗi khung (nạp xoay vòng, A yêu cầu ở #3033). Có tờ vắng mặt quá `TR_IDLE_MS` thì nhường chỗ (tờ dùng lâu nhất
   * bị bỏ khi tờ mới về).
   */
  private admit(id: TrId, prio: number): void {
    if (!this.manifest?.sheets[id]) return;
    if (!this.store.has(id)) {
      const st = this.store.stats();
      const used = st.resident + st.loading + st.queued;
      // chỗ trống = trần - đang dùng; mỗi tờ vắng mặt lâu cho thêm MỘT chỗ (nạp tờ mới thì tờ cũ nhất bị bỏ), không hơn: hai lời xin cùng lúc không đuổi tờ đang vẽ
      if (used >= TR_STORE_CAP_BY_TIER[this.o.tier()] + this.idleCount()) return;
    }
    this.store.request(id, prio);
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
        for (const id of this.waiting) this.admit(id, HU_PRIO_OTHER);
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
