/**
 * Lớp nối kho tờ HU (`hu-store.ts`) với bộ nhớ ảnh của cảnh (#2869 L2a): tải `manifest.json` LƯỜI bằng `fetch`, nạp từng tờ thành texture có khung theo ô (`0..frames-1`), bậc Thấp hạ nửa độ phân giải,
 * gỡ texture khi kho bỏ tờ, và `clear` khi đổi bậc (tờ nạp ở độ phân giải khác không dùng lại được).
 * Mọi việc chạm trình duyệt / Phaser đi qua `HuTextureIo` nên test được bằng đối tượng giả; `WorldScene` chỉ dựng `HuTextureIo` thật từ `scene.textures` + `Image`.
 *
 * Khung của tờ đã nạp: nguyên độ phân giải = ô `w x h` (tờ có `cat` thì texture chỉ giữ phần có hình, khung khai `setTrim` nên cỡ và gốc vẫn là `w x h`, #3112); nửa độ phân giải = ô `halfSize(w) x halfSize(h)` (làm tròn, tối thiểu 1 px), vẽ lại từng ô một để các ô không lem sang nhau.
 */
import type { CtRut } from "./ct-store";
import {
  HU_PRIO_OTHER,
  HU_STORE_CAP_BY_TIER,
  HuStore,
  huSheetBytes,
  huSheetUrl,
  parseHuManifest,
  type HuManifest,
  type HuSheetInfo,
  type HuTier,
} from "./hu-store";

/** Cạnh một ô khi nạp nửa độ phân giải (mỗi chiều /2, làm tròn, >= 1). */
export const halfSize = (n: number): number => Math.max(1, Math.round(n / 2));

/** Tờ đã nạp, sẵn sàng vẽ: `key` là khoá texture, `frameW` / `frameH` là cỡ MỘT ô trong texture ĐÃ nạp. */
export interface HuTex {
  id: string;
  key: string;
  info: HuSheetInfo;
  half: boolean;
  frameW: number;
  frameH: number;
}

/** Chỗ chạm bên ngoài: mạng, ảnh, texture. Bản thật ở WorldScene; bản giả ở test. */
export interface HuTextureIo {
  fetchJson(url: string): Promise<unknown>;
  /** Tải ảnh tờ và (nếu `half`) hạ nửa độ phân giải theo từng ô, rồi thêm texture `key` với các khung `0..frames-1`. */
  addSheet(args: {
    url: string;
    key: string;
    info: HuSheetInfo;
    half: boolean;
    frameW: number;
    frameH: number;
    /** Tờ chiêu trùm ở bậc Thấp: chỉ nạp vài khung đã thu nhỏ (`ctRutGon`); khung tên `0..frames-1` vẫn đủ. */
    rut?: CtRut;
  }): Promise<void>;
  removeTexture(key: string): void;
}

export interface HuTexturesOptions {
  io: HuTextureIo;
  /** Bậc đồ hoạ hiện tại (đọc mỗi lần cần: đổi bậc lúc chạy phải có hiệu lực) */
  tier: () => HuTier;
  now: () => number;
}

export const HU_MANIFEST_URL = "/assets/fx-hu/manifest.json";

/**
 * Bộ đếm lượt nạp ở MỨC MÔ-ĐUN, dùng chung mọi thể hiện `HuTextures`: cảnh dựng lại khi còn lượt nạp dở thì khoá texture của thể hiện cũ và mới KHÔNG trùng nhau
 * (mỗi thể hiện từng đếm từ 1: lượt về muộn của thể hiện cũ gỡ nhầm texture mới cùng khoá `hu-<id>-1`; A góp ý ở #2918).
 */
let loadSeq = 0;
/** Chỉ cho test: về 0 để khoá đoán trước được. */
export function resetHuLoadSeqForTest(): void {
  loadSeq = 0;
}

/**
 * Khoá texture MỖI LƯỢT NẠP một số riêng `n` (id chỉ có chữ thường / số / `_`, nên `-h` và `-<n>` không nhập nhằng): tờ nửa độ phân giải không lẫn với tờ nguyên, và một lượt nạp CŨ về muộn sau `clear()`
 * (kho gọi `unload` cho nó) chỉ gỡ đúng texture của chính nó, không bao giờ gỡ nhầm texture mới cùng id đã nạp lại (A góp ý ở #2876).
 */
export const huTextureKey = (id: string, half: boolean, n: number): string =>
  `hu-${id}${half ? "-h" : ""}-${n}`;

export class HuTextures {
  private manifest: HuManifest | undefined;
  private manifestLoading: Promise<void> | null = null;
  private manifestFailedAt = -Infinity;
  /** Số thứ tự lượt nạp (cho khoá texture duy nhất) */
  private half: boolean;
  private readonly store: HuStore<HuTex>;
  /** Lời xin đến trước khi manifest về: nạp sau khi có manifest. */
  private readonly waiting = new Map<string, number>();

  constructor(private readonly o: HuTexturesOptions) {
    this.half = o.tier() === "low";
    this.store = new HuStore<HuTex>({
      capacity: () => HU_STORE_CAP_BY_TIER[o.tier()],
      now: o.now,
      load: (id) => this.loadSheet(id),
      unload: (_id, tex) => o.io.removeTexture(tex.key),
    });
  }

  /** Dữ liệu một tờ (có trong manifest) hoặc `undefined` (chưa có manifest / chiêu chưa có hình). */
  info(id: string): HuSheetInfo | undefined {
    return this.manifest?.sheets[id];
  }

  /** Chiêu có hình HU không (chỉ biết sau khi manifest về). */
  hasSheet(id: string): boolean {
    return this.info(id) !== undefined;
  }

  /** Tờ đã nạp (tính là vừa dùng) hoặc `undefined`. Đổi bậc làm đổi độ phân giải: gọi `syncTier` trước. */
  get(id: string): HuTex | undefined {
    this.syncTier();
    return this.store.get(id);
  }

  pin(id: string, ms: number): void {
    this.store.pin(id, ms);
  }

  /** Xin nạp tờ của chiêu `id` (không có hình thì bỏ qua). Manifest chưa về thì nhớ lời xin và nạp khi về. */
  request(id: string, prio: number = HU_PRIO_OTHER): void {
    this.syncTier();
    if (!this.manifest) {
      this.waiting.set(id, Math.max(prio, this.waiting.get(id) ?? 0));
      this.loadManifest();
      return;
    }
    if (this.manifest.sheets[id]) this.store.request(id, prio);
  }

  /** Đổi bậc đồ hoạ: độ phân giải nạp đổi thì bỏ hết tờ cũ (sẽ nạp lại theo nhu cầu); cùng độ phân giải thì chỉ gỡ phần dư theo trần mới. */
  syncTier(): void {
    const half = this.o.tier() === "low";
    if (half !== this.half) {
      this.half = half;
      this.store.clear();
    } else this.store.tick();
  }

  clear(): void {
    this.store.clear();
    this.waiting.clear();
  }

  stats() {
    return this.store.stats();
  }

  /** Tải manifest MỘT lần (lỗi thì thử lại sau 30 s). */
  private loadManifest(): void {
    if (this.manifest || this.manifestLoading) return;
    if (this.o.now() - this.manifestFailedAt < 30_000) return;
    this.manifestLoading = this.o.io
      .fetchJson(HU_MANIFEST_URL)
      .then((raw) => {
        const m = parseHuManifest(raw);
        if (!m) throw new Error("manifest HU hỏng");
        this.manifest = m;
        for (const [id, prio] of this.waiting) if (m.sheets[id]) this.store.request(id, prio);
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

  private async loadSheet(id: string): Promise<HuTex> {
    const info = this.manifest?.sheets[id];
    const url = huSheetUrl(id);
    if (!info || !url) throw new Error(`không có tờ HU ${id}`);
    const half = this.half;
    const frameW = half ? halfSize(info.w) : info.w;
    const frameH = half ? halfSize(info.h) : info.h;
    const key = huTextureKey(id, half, ++loadSeq);
    await this.o.io.addSheet({ url, key, info, half, frameW, frameH });
    return { id, key, info, half, frameW, frameH };
  }
}

/** Số byte RGBA của tờ đã nạp (để đối chiếu ngân sách VRAM): nguyên = `huSheetBytes`, nửa = ô nửa x số khung. */
export function huLoadedBytes(
  tex: Pick<HuTex, "frameW" | "frameH" | "info"> & { half?: boolean },
): number {
  if (tex.half === false) return huSheetBytes(tex.info);
  return tex.frameW * tex.info.frames * tex.frameH * 4;
}
