/**
 * Nối kho tờ CT (`ct-store.ts`) với bộ nhớ ảnh của cảnh (#2987, hạ tầng CT): tải `manifest.json` LƯỜI (lúc có chiêu trùm đầu tiên cần), nạp từng tờ thành texture có khung `0..frames-1` (tái dùng `HuStore`: LRU theo
 * bậc, ưu tiên, ghim), gỡ texture khi kho bỏ tờ, `clear` khi đổi cảnh. KHÔNG hạ nửa độ phân giải (bậc Thấp không nạp tờ nào: `CT_STORE_CAP_BY_TIER.low` = 0). Mọi việc chạm Phaser / mạng đi qua `HuTextureIo` (bản thật
 * `createHuTextureIo` ở `hu-io.ts`, dùng chung) nên test được bằng đối tượng giả.
 *
 * Khác kho TR: yêu cầu nạp theo SỰ KIỆN (một lần mỗi chiêu, `bossCast` báo trước tới lúc đòn nổ >= vài trăm ms) chứ không mỗi khung, nên KHÔNG cần luật chống nạp xoay vòng của TR: kho đầy thì tờ ưu tiên thấp / dùng
 * lâu nhất nhường chỗ (đúng cách `HuStore` làm), tờ đang phát được `pin` nên không bị gỡ giữa chừng.
 */
import { HU_PRIO_OWN, HU_PRIO_PREFETCH, HuStore } from "./hu-store";
import type { HuTextureIo } from "./hu-textures";
import {
  CT_ID_RE,
  CT_MANIFEST_URL,
  CT_STORE_CAP_BY_TIER,
  ctSheetUrl,
  parseCtManifest,
  type CtManifest,
  type CtSheetInfo,
  type CtTier,
} from "./ct-store";

/** Tờ đã nạp, sẵn sàng vẽ: `key` là khoá texture, các khung tên `0..frames-1`. */
export interface CtTex {
  id: string;
  key: string;
  info: CtSheetInfo;
}

export interface CtTexturesOptions {
  io: HuTextureIo;
  /** Bậc đồ hoạ hiện tại (đọc mỗi lần cần: đổi bậc lúc chạy phải có hiệu lực) */
  tier: () => CtTier;
  now: () => number;
}

/** Số lượt nạp ở MỨC MÔ-ĐUN (cùng lý do với `loadSeq` của `hu-textures.ts` / `tr-textures.ts`): lượt về muộn của cảnh cũ không gỡ nhầm texture của cảnh mới cùng id. */
let loadSeq = 0;
/** Chỉ cho test. */
export function resetCtLoadSeqForTest(): void {
  loadSeq = 0;
}
export const ctTextureKey = (id: string, n: number): string => `ct-${id}-${n}`;

/** Lời xin nạp đang chờ manifest về: theo (trùm, chiêu) hoặc cả trùm. */
type Waiting =
  | { kind: "ability"; boss: string; chieu: string; prio: number; huong?: "len" | "xuong" }
  | { kind: "boss"; boss: string; prio: number };

export class CtTextures {
  private manifest: CtManifest | undefined;
  private manifestLoading: Promise<void> | null = null;
  private manifestFailedAt = -Infinity;
  private readonly store: HuStore<CtTex>;
  private waiting: Waiting[] = [];

  constructor(private readonly o: CtTexturesOptions) {
    this.store = new HuStore<CtTex>({
      capacity: () => CT_STORE_CAP_BY_TIER[o.tier()],
      now: o.now,
      load: (id) => this.loadSheet(id),
      unload: (_id, tex) => o.io.removeTexture(tex.key),
    });
  }

  /** Dữ liệu một tờ (có trong manifest) hoặc `undefined`. */
  info(id: string): CtSheetInfo | undefined {
    return CT_ID_RE.test(id) ? this.manifest?.sheets[id] : undefined;
  }

  /** id tờ của chiêu (`boss`, `chieu`) hoặc `undefined` (manifest chưa về / chiêu chưa có hình). */
  idOf(boss: string, chieu: string): string | undefined {
    return this.manifest?.byKey.get(`${boss}/${chieu}`);
  }

  /** Tờ đã nạp (tính là vừa dùng) hoặc `undefined` (chưa có / bậc Thấp / lỗi: gọi `request`, tạm giữ hình cũ). */
  get(id: string): CtTex | undefined {
    this.store.tick();
    if (!CT_ID_RE.test(id)) return undefined;
    return this.store.get(id);
  }

  /** Giữ tờ `id` trong `ms` (hiệu ứng đang phát dùng texture của nó; không bị gỡ khi kho đầy). Chưa nạp xong thì không làm gì. */
  pin(id: string, ms: number): void {
    if (CT_ID_RE.test(id)) this.store.pin(id, ms);
  }

  /** Xin nạp tờ của chiêu `chieu` của trùm `boss` (lúc `bossCast` tới: ưu tiên cao). Bậc Thấp (trần 0) và chiêu chưa có hình thì bỏ qua; manifest chưa về thì nhớ lời xin. `huong`: chiêu có tờ phụ lên / xuống thì xin tờ đó thay tờ gốc. */
  requestAbility(
    boss: string,
    chieu: string,
    prio: number = HU_PRIO_OWN,
    huong?: "len" | "xuong",
  ): void {
    if (CT_STORE_CAP_BY_TIER[this.o.tier()] <= 0) return;
    if (!this.manifest) {
      this.waiting.push({ kind: "ability", boss, chieu, prio, huong });
      this.loadManifest();
      return;
    }
    const goc = this.idOf(boss, chieu);
    const id = (goc && huong && this.info(goc)?.doc?.[huong]) || goc;
    if (id) this.store.request(id, prio);
  }

  /** Tải SẴN các tờ của trùm `boss` (lúc trùm vào tầm nhìn): ưu tiên thấp nhất, chỉ tới hết chỗ trống của kho (không đuổi tờ nào). */
  prefetchBoss(boss: string, prio: number = HU_PRIO_PREFETCH): void {
    if (CT_STORE_CAP_BY_TIER[this.o.tier()] <= 0) return;
    if (!this.manifest) {
      this.waiting.push({ kind: "boss", boss, prio });
      this.loadManifest();
      return;
    }
    // Chỉ xin tới hết CHỖ TRỐNG (trần - đang giữ / đang nạp / đang chờ): cùng ưu tiên thì `HuStore` cho tờ mới chen chỗ tờ cũ, nên xin dư sẽ nạp rồi gỡ nhau vô ích (tốn băng thông + giải mã)
    const cap = CT_STORE_CAP_BY_TIER[this.o.tier()];
    const st = this.store.stats();
    let used = st.resident + st.loading + st.queued;
    for (const id of this.manifest.byBoss.get(boss) ?? []) {
      if (this.store.has(id)) continue;
      if (used >= cap) break;
      this.store.request(id, prio);
      used++;
    }
  }

  /** Đổi bậc: gỡ phần dư theo trần mới (về Thấp thì gỡ hết, hình cũ quay lại). Gọi ở `onQualityChange` (bậc Thấp không có đường nào khác chạm kho). */
  syncTier(): void {
    this.store.tick();
  }

  clear(): void {
    this.store.clear();
    this.waiting = [];
  }

  stats() {
    return this.store.stats();
  }

  private loadManifest(): void {
    if (this.manifest || this.manifestLoading) return;
    if (this.o.now() - this.manifestFailedAt < 30_000) {
      this.waiting = [];
      return;
    }
    this.manifestLoading = this.o.io
      .fetchJson(CT_MANIFEST_URL)
      .then((raw) => {
        const m = parseCtManifest(raw);
        if (!m) throw new Error("manifest CT hỏng");
        this.manifest = m;
        const w = this.waiting;
        this.waiting = [];
        for (const x of w) {
          if (x.kind === "ability") this.requestAbility(x.boss, x.chieu, x.prio, x.huong);
          else this.prefetchBoss(x.boss, x.prio);
        }
      })
      .catch(() => {
        this.manifestFailedAt = this.o.now();
        this.waiting = [];
      })
      .finally(() => {
        this.manifestLoading = null;
      });
  }

  private async loadSheet(id: string): Promise<CtTex> {
    const info = this.manifest?.sheets[id];
    const url = ctSheetUrl(id);
    if (!info || !url) throw new Error(`không có tờ CT ${id}`);
    const key = ctTextureKey(id, ++loadSeq);
    await this.o.io.addSheet({ url, key, info, half: false, frameW: info.w, frameH: info.h });
    return { id, key, info };
  }
}
