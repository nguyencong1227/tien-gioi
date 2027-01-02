// Kho ảnh lớp của ngoại hình theo lớp (mục 81, L2 / #1999): nạp LƯỜI bảng neo + từng PNG lớp (mỗi tệp một lần, dùng chung giữa mọi người), dựng `LookAssets` cho từng
// `lookKey` (bảng neo + ảnh + bảng nhuộm). Thiếu tệp / sai bảng neo / lỗi mạng thì `assets` trả `null` (cảnh giữ bản dựng sẵn, người vẫn hiện) và thử lại sau `retryMs`;
// KHÔNG ném lỗi. Việc tải / giải mã đi qua hàm TIÊM VÀO (`fetchJson`, `decode`) nên phần logic test được bằng Node; bản chạy trình duyệt là `fetchJsonUrl` / `decodePngUrl`.
//
// TRẦN RAM (#2542, mục 81): mỗi tờ lớp đã giải mã chiếm `w * h * 4` byte (tờ thân / áo / hài 2080 x 156 = 1,24 MiB; kho giữ dạng chỉ số màu rồi cắt lề trống từng ô: `indexed.ts`) và gói có thể lớn hơn trần 32 MB của `static.avatar`,
// nên kho chỉ GIỮ tối đa `capBytes` (mặc định `AVATAR_STORE_CAP_MB`): vượt trần thì bỏ tờ dùng LÂU NHẤT (đếm lượt chạm `register` / `assets` theo thứ tự, không theo giờ),
// kèm các bản dựng `LookAssets` đang tham chiếu tờ đó; ngoại hình cần lại thì `assets` trả `null` trong lúc nạp lại (hàng ghép chờ như lúc chưa tải xong). Tờ của ngoại hình
// vừa chạm là mới nhất nên bị bỏ SAU CÙNG: bộ ghép dùng `LookAssets` đồng bộ ngay trong cuộc gọi `assets`, không ai giữ tờ đã bỏ. `check:budget` (mục 3b) đo đúng trần này.
import type { AvatarState } from "@tien-gioi/shared";
import { parseAnchors, type AvatarAnchors, type LayerName } from "./anchors";
import type { LayerImages, RawImage } from "./compose";
import { cellOfSize, FRAME_GRID_LAYERS, imageBytes, toStored, type LayerImage } from "./indexed";
import {
  avatarLookKey,
  BASE_SHEET_GROUP,
  layerFilesOf,
  layerPalettesOf,
  outfitFallbackOf,
  type AvatarArtManifest,
  type AvatarLookSpec,
} from "./look-assets";
import type { LookAssets } from "./row-cache";

/** Trần RAM (MiB) của các tờ lớp đã giải mã mà kho giữ; `client/perf-budget.json` `static.avatar.storeCapMb` PHẢI bằng số này (`scripts/avatar-budget.test.ts` canh). */
export const AVATAR_STORE_CAP_MB = 24;

export interface LayerStoreOptions {
  manifest: AvatarArtManifest;
  /** Thư mục gốc của gói hình (có dấu `/` cuối), tệp ở `<baseUrl><cỡ>/<tên>`; vd `/assets/avatar/`. */
  baseUrl: string;
  fetchJson: (url: string) => Promise<unknown>;
  decode: (url: string) => Promise<RawImage | null>;
  /** Chờ bao lâu (ms) trước khi thử tải lại một tệp đã lỗi (mặc định 30 000). */
  retryMs?: number;
  /** Đồng hồ (ms) cho `retryMs` (mặc định `Date.now`). */
  clock?: () => number;
  /** Trần byte của các tờ đã giải mã kho được giữ (mặc định `AVATAR_STORE_CAP_MB` MiB); `Infinity` = không bỏ tờ nào. */
  capBytes?: number;
  /** Byte kho KHÁC đang giữ (#3569): trần thực = `capBytes` trừ số này, không dưới `minCapBytes`. Hai gói dùng chung một ngân sách, gói nào không ai dùng thì nhường chỗ. */
  otherBytes?: () => number;
  /** Sàn của trần thực khi có `otherBytes` (mặc định 0). */
  minCapBytes?: number;
}

/** Số liệu kho cho lớp phủ `?perf=1` và test. */
export interface LayerStoreStats {
  /** Số tờ đã giải mã đang giữ. */
  sheets: number;
  /** Tổng byte các tờ đang giữ. */
  bytes: number;
  capBytes: number;
  /** Số tờ đã bỏ từ đầu (mỗi lần bỏ là một lần phải nạp lại nếu còn ai cần). */
  evicted: number;
}

type Slot<T> =
  { state: "loading" } | { state: "ready"; value: T } | { state: "failed"; at: number };

export class AvatarLayerStore {
  private readonly specs = new Map<string, AvatarLookSpec>();
  private readonly built = new Map<string, LookAssets>();
  private readonly images = new Map<string, Slot<LayerImage>>();
  /** Tệp đã tải LỖI và chưa tải được lần nào sau đó: áo theo tên món có tờ ở đây thì vẽ bằng bộ theo bậc (`drawnSpec`). */
  private readonly missing = new Set<string>();
  /**
   * Khoá đang vẽ bằng bộ theo bậc vì tờ áo theo tên món lỗi -> (tệp còn thiếu -> nhóm tờ của tệp đó, `null` = nhóm gốc). Thường rỗng. Mỗi nhóm tờ (anchors v2) có thể lỗi riêng nên một khoá
   * giữ nhiều tệp.
   */
  private readonly fallback = new Map<string, Map<string, string | null>>();
  /** Khoá từng vẽ thay thế -> khoá mới sau khi tờ của món tải lại được (`latest`). */
  private readonly renamed = new Map<string, string>();
  /** Tệp lớp của từng khoá (tính một lần ở `register`): chạm / bỏ tờ tra ở đây, khỏi dựng lại bảng mỗi lần gọi. */
  private readonly filesOf = new Map<string, readonly string[]>();
  /** Khoá `register(spec, true)` chưa ai xin hàng: chưa nạp tờ nào (#4028). */
  private readonly unasked = new Set<string>();
  /** Lượt chạm gần nhất của từng tờ (số thứ tự tăng dần): nhỏ nhất = dùng lâu nhất = bỏ trước. */
  private readonly touched = new Map<string, number>();
  private anchors: Slot<AvatarAnchors> | null = null;
  private readonly retryMs: number;
  private readonly clock: () => number;
  private readonly capBytes: number;
  private seq = 0;
  private heldBytes = 0;
  private evictedCount = 0;

  constructor(private readonly o: LayerStoreOptions) {
    this.retryMs = o.retryMs ?? 30_000;
    this.clock = o.clock ?? (() => Date.now());
    this.capBytes = o.capBytes ?? AVATAR_STORE_CAP_MB * 1024 * 1024;
  }

  /**
   * Khoá nhận dạng chung hàng của ngoại hình này (đồng thời ghi nhớ để `assets(khoá)` dựng được) và bắt đầu nạp các tệp còn thiếu.
   * `lazy`: chỉ nạp bảng neo, tờ lớp chờ tới lần `assets` đầu. Cảnh dùng cách này vì đám đông phần lớn không có chỗ ngồi (vẽ bản dựng sẵn): giải mã tờ của họ làm đứng hình lúc vào trấn (#4028).
   */
  register(spec: AvatarLookSpec, lazy = false): string {
    const key = this.latest(avatarLookKey(spec, this.o.manifest));
    if (!this.specs.has(key)) {
      this.specs.set(key, spec);
      this.filesOf.set(key, Object.values(layerFilesOf(spec, this.o.manifest)));
    }
    if (lazy) {
      this.unasked.add(key);
      this.loadAnchors();
      return key;
    }
    this.touch(key);
    this.ensureLoading(key);
    return key;
  }

  /**
   * Khoá nên dùng BÂY GIỜ cho ngoại hình đã `register`. Bình thường là chính nó. Khoá đang vẽ thay thế thì thử lại tờ của món mỗi `retryMs`; tải được thì trả khoá MỚI: hàng đã ghép nhớ
   * theo khoá, nên đổi khoá là ghép lại trọn bộ (giữ khoá cũ thì đứng mặc áo cũ, đi mặc áo mới). Gọi mỗi khung cho từng người nên phải rẻ.
   */
  latest(lookKey: string): string {
    if (this.fallback.size === 0 && this.renamed.size === 0) return lookKey;
    let key = lookKey;
    for (let k = this.renamed.get(key); k !== undefined; k = this.renamed.get(key)) key = k;
    const files = this.fallback.get(key);
    if (files)
      for (const [file, group] of files)
        if (this.stale(this.images.get(file) ?? null, this.clock())) this.ensureLoading(key, group);
    return key;
  }

  /**
   * Móc `assets` của `AvatarRowCache`: `null` khi chưa nạp xong / có tệp lỗi / khoá lạ. Kết quả dựng một lần cho mỗi khoá (bảng nhuộm giữ ĐỊNH DANH ổn định).
   * Gói bản 2 chia tờ lưới khung theo NHÓM động tác (`nhom`: `co_ban`, `chieu`, `chieu_cao`): `state` cho biết hoạt ảnh sắp ghép nên kho chỉ nạp tờ của NHÓM ĐÓ (lần đầu ai đó đánh / niệm
   * chiêu mới nạp `<tờ>-chieu.png`, bậc cao mới nạp `-chieu_cao`); trong lúc nạp trả `null` như lúc chưa tải xong. Thiếu `state` / gói bản 1 (không nhóm) / chưa có bảng neo: nhóm gốc, y như cũ.
   */
  assets(lookKey: string, state?: AvatarState): LookAssets | null {
    const group = this.groupOfState(state);
    const ck = group ? `${lookKey}#${group}` : lookKey;
    if (this.unasked.delete(lookKey)) this.ensureLoading(lookKey); // tờ gốc luôn nạp, kể cả khi hàng đầu tiên là hàng chiêu (nhóm khác)
    this.touch(ck);
    const have = this.built.get(ck);
    if (have) return have;
    const spec = this.specs.get(lookKey);
    if (!spec) return null;
    this.ensureLoading(lookKey, group);
    if (this.anchors?.state !== "ready") return null;
    const drawn = this.drawnSpec(spec, group);
    const files = layerFilesOf(drawn, this.o.manifest, group);
    const images: Partial<Record<LayerName, LayerImage>> = {};
    for (const [layer, file] of Object.entries(files) as [LayerName, string][]) {
      const s = this.images.get(file);
      if (s?.state !== "ready") return null;
      images[layer] = s.value;
    }
    const out: LookAssets = {
      anchors: this.anchors.value,
      images: images as LayerImages,
      palettes: layerPalettesOf(drawn, this.o.manifest),
    };
    this.built.set(ck, out);
    if (drawn !== spec) {
      const m = this.fallback.get(lookKey) ?? new Map<string, string | null>();
      m.set(layerFilesOf(spec, this.o.manifest, group).outfit, group);
      this.fallback.set(lookKey, m);
    }
    return out;
  }

  /** Nhóm tờ (không phải nhóm gốc) của hoạt ảnh `state`, hoặc `null` (nhóm gốc / gói không chia nhóm / chưa có bảng neo / hoạt ảnh lạ). */
  private groupOfState(state: AvatarState | undefined): string | null {
    if (state === undefined || this.anchors?.state !== "ready") return null;
    const a = this.anchors.value;
    if (a.groups.size === 0) return null;
    const g = a.anims.get(state)?.group ?? null;
    return g === null || g === BASE_SHEET_GROUP ? null : g;
  }

  /** Bảng neo đã nạp (cho `avatarOffsets` và cỡ khung); `null` nếu chưa. */
  loadedAnchors(): AvatarAnchors | null {
    return this.anchors?.state === "ready" ? this.anchors.value : null;
  }

  /** Bắt đầu tải bảng neo (không tờ lớp nào), nếu chưa có / đã lỗi quá `retryMs`. */
  loadAnchors(): void {
    if (!this.stale(this.anchors, this.clock())) return;
    this.anchors = { state: "loading" };
    const url = `${this.o.baseUrl}${this.o.manifest.size}/anchors.json`;
    const slot = this.anchors;
    void this.o
      .fetchJson(url)
      .then((raw) => {
        const r = parseAnchors(raw);
        if (this.anchors !== slot) return;
        this.anchors = r.ok
          ? { state: "ready", value: r.anchors }
          : { state: "failed", at: this.clock() };
      })
      .catch(() => {
        if (this.anchors === slot) this.anchors = { state: "failed", at: this.clock() };
      });
  }

  stats(): LayerStoreStats {
    let sheets = 0;
    for (const s of this.images.values()) if (s.state === "ready") sheets++;
    return {
      sheets,
      bytes: this.heldBytes,
      capBytes: this.cap(),
      evicted: this.evictedCount,
    };
  }

  /** Byte các tờ đang giữ (rẻ, không duyệt kho). */
  held(): number {
    return this.heldBytes;
  }

  /** Ngoại hình này có tờ (nhóm gốc) tải LỖI và chưa tải lại được. Gọi mỗi khung: đường thường (không tệp nào lỗi) chỉ tra một số. */
  broken(lookKey: string): boolean {
    if (this.missing.size === 0) return false;
    return this.filesOf.get(lookKey)?.some((f) => this.missing.has(f)) ?? false;
  }

  // ---------------------------------------------------------------- nội bộ

  private cap(): number {
    if (!this.o.otherBytes) return this.capBytes;
    return Math.max(this.o.minCapBytes ?? 0, this.capBytes - this.o.otherBytes());
  }

  /**
   * Ngoại hình THẬT SỰ vẽ ở nhóm tờ `group`: như `spec`, trừ khi tờ áo theo tên món tải lỗi thì là bộ theo bậc (hình cũ) thay vì chờ mãi / về bản dựng sẵn. Lỗi tính cả ở tờ GỐC của món: món không có
   * tờ nào thì mọi nhóm cùng lùi (không để đứng mặc áo món, đánh mặc áo bậc), và lỗi RIÊNG của tờ nhóm chiêu / chiêu cao chỉ lùi nhóm đó.
   */
  private drawnSpec(spec: AvatarLookSpec, group: string | null = null): AvatarLookSpec {
    const cu = outfitFallbackOf(spec, this.o.manifest);
    if (!cu) return spec;
    const hong =
      this.missing.has(layerFilesOf(spec, this.o.manifest).outfit) ||
      (group !== null && this.missing.has(layerFilesOf(spec, this.o.manifest, group).outfit));
    return hong ? cu : spec;
  }

  private ensureLoading(lookKey: string, group: string | null = null): void {
    const spec = this.specs.get(lookKey);
    if (!spec) return;
    const now = this.clock();
    this.loadAnchors();
    const drawn = this.drawnSpec(spec, group);
    const byLayer = layerFilesOf(spec, this.o.manifest, group);
    const files = new Set(Object.values(byLayer)); // kể cả tờ đang lỗi: hết `retryMs` thì thử lại
    const ck = group ? `${lookKey}#${group}` : lookKey;
    const grid = new Set<string>(); // tờ LƯỚI KHUNG (thân / hài / y phục...) của ngoại hình này: cắt lề theo ô khi giữ (#3007)
    for (const [layer, file] of Object.entries(byLayer) as [LayerName, string][])
      if (FRAME_GRID_LAYERS.has(layer)) grid.add(file);
    if (drawn !== spec) {
      const cu = layerFilesOf(drawn, this.o.manifest, group).outfit;
      files.add(cu);
      grid.add(cu);
      this.filesOf.set(ck, [...files]); // chạm / bỏ tờ phải tính cả tờ ĐANG vẽ, không thì tờ thay thế bị bỏ ngay khi kho đầy
      this.touch(ck);
    } else if (group && !this.filesOf.has(ck)) {
      // khoá của nhóm tờ này (`<khoá>#<nhóm>`): ghi nhớ tệp để chạm / bỏ tờ và xoá bản dựng khi tờ bị bỏ
      this.filesOf.set(ck, [...files]);
      this.touch(ck);
    }
    const cell = cellOfSize(this.o.manifest.size);
    for (const file of files) {
      if (!this.stale(this.images.get(file) ?? null, now)) continue;
      const slot: Slot<LayerImage> = { state: "loading" };
      this.images.set(file, slot);
      void this.o
        .decode(`${this.o.baseUrl}${this.o.manifest.size}/${file}`)
        .then((img) => {
          if (this.images.get(file) !== slot) return;
          if (!img) {
            this.fail(file);
            return;
          }
          // dạng chỉ số màu khi đổi được (một byte / điểm thay vì bốn, #2580), tờ lưới khung còn cắt lề trống từng ô (#3007); không đổi được thì giữ RGBA
          const kept = toStored(img, grid.has(file) ? cell : null);
          this.images.set(file, { state: "ready", value: kept });
          if (this.missing.delete(file)) this.recover(file);
          this.heldBytes += imageBytes(kept);
          this.trim();
        })
        .catch(() => {
          if (this.images.get(file) === slot) this.fail(file);
        });
    }
  }

  /** Tờ từng lỗi đã về: mọi khoá đang vẽ thay thế vì nó có khoá mới, dựng lại từ đầu bằng tờ của món. */
  private recover(file: string): void {
    for (const [key, files] of this.fallback) {
      if (!files.has(file)) continue;
      const spec = this.specs.get(key)!;
      const next = `${key}#`;
      this.specs.set(next, spec);
      this.filesOf.set(next, Object.values(layerFilesOf(spec, this.o.manifest)));
      this.touch(next);
      this.renamed.set(key, next);
      this.fallback.delete(key);
    }
  }

  private fail(file: string): void {
    this.images.set(file, { state: "failed", at: this.clock() });
    this.missing.add(file);
  }

  /** Đánh dấu mọi tờ của ngoại hình này là vừa dùng (mới nhất). */
  private touch(lookKey: string): void {
    const files = this.filesOf.get(lookKey);
    if (!files) return;
    for (const f of files) this.touched.set(f, ++this.seq);
  }

  /** Vượt trần thì bỏ tờ dùng lâu nhất (và bản dựng tham chiếu nó) cho tới khi hết vượt; ngoại hình vừa chạm có số thứ tự lớn nhất nên được giữ tới cùng. */
  private trim(): void {
    const cap = this.cap();
    while (this.heldBytes > cap) {
      let victim: string | null = null;
      let oldest = Infinity;
      for (const [file, s] of this.images) {
        if (s.state !== "ready") continue;
        const t = this.touched.get(file) ?? 0;
        if (t < oldest) {
          oldest = t;
          victim = file;
        }
      }
      if (victim === null) return;
      const s = this.images.get(victim);
      if (s?.state === "ready") this.heldBytes -= imageBytes(s.value);
      this.images.delete(victim);
      this.evictedCount++;
      for (const [key, files] of this.filesOf) {
        if (files.includes(victim)) this.built.delete(key);
      }
    }
  }

  /** Cần (bắt đầu) nạp: chưa có gì, hoặc đã lỗi và quá `retryMs`. */
  private stale<T>(s: Slot<T> | null, now: number): boolean {
    return s === null || (s.state === "failed" && now - s.at >= this.retryMs);
  }
}

// ---------------------------------------------------------------- bản chạy trình duyệt (không test bằng Node; Chrome thật kiểm ở kịch bản E2E)

/** `fetch` JSON; mã lỗi HTTP / mạng thì ném (kho coi là tệp lỗi). */
export async function fetchJsonUrl(url: string): Promise<unknown> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

/**
 * Giải mã một PNG thành điểm ảnh THÔ. Bộ ghép nhuộm bằng so khớp MÀU CHÍNH XÁC nên KHÔNG được để trình duyệt quản lý màu / nhân alpha:
 * `colorSpaceConversion: "none"` + `premultiplyAlpha: "none"`; vẽ lên canvas nháp rồi `getImageData` (điểm đặc alpha 255 giữ nguyên từng kênh). Lỗi -> `null`.
 */
export async function decodePngUrl(url: string): Promise<RawImage | null> {
  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    const bmp = await createImageBitmap(await res.blob(), {
      colorSpaceConversion: "none",
      premultiplyAlpha: "none",
    });
    const cv = document.createElement("canvas");
    cv.width = bmp.width;
    cv.height = bmp.height;
    const ctx = cv.getContext("2d", { willReadFrequently: true, colorSpace: "srgb" });
    if (!ctx) return null;
    ctx.drawImage(bmp, 0, 0);
    bmp.close();
    const im = ctx.getImageData(0, 0, cv.width, cv.height);
    return { w: im.width, h: im.height, data: im.data };
  } catch {
    return null;
  }
}
