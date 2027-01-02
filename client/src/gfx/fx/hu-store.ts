/**
 * Kho tờ HÌNH CHIÊU HU-01..93 (#2869 L1; `docs/THANG_HAO_NHOANG.md` mục 4 về ngân sách): 93 tờ ~66,8 MB RGBA nếu nạp hết nên CHỈ giữ một số tờ theo bậc đồ hoạ, nạp LƯỜI từng tờ
 * khi chiêu được dùng / được gắn vào thanh kỹ năng, bỏ tờ dùng lâu nhất khi quá trần. Logic THUẦN (không Phaser, không DOM): việc nạp ảnh và gỡ texture truyền vào qua `load` / `unload`
 * (L2 dán vào Phaser), nên test được bằng lời hứa giả. Dữ liệu của các tờ nằm ở `assets/fx-hu/manifest.json` (`npm run hu:dong-goi -w server`), tải bằng `fetch` (KHÔNG import vào gói
 * JS: ngân sách khởi động không được nâng).
 *
 *  - Trần số tờ theo bậc (`HU_STORE_CAP_BY_TIER`) và hệ số bậc Thấp (`HU_LOW_SCALE`: nạp NỬA độ phân giải = 1/4 số điểm ảnh) khớp `static.huFx` của `client/perf-budget.json`
 *    (`check:budget` tính ca xấu nhất của kho vào VRAM; `hu-store.test.ts` canh hai nơi khớp nhau).
 *  - Tờ vừa dùng (`pin`) KHÔNG bị bỏ cho tới khi hết hạn ghim (hiệu ứng đang chạy dùng texture của nó): kho tạm vượt trần nếu mọi tờ đều đang ghim, rồi tự gỡ ở `tick`.
 *  - Nạp lỗi thì nhớ `retryMs` (không gõ cửa liên tục); tối đa `maxConcurrent` lần nạp cùng lúc, hàng đợi theo ưu tiên rồi thứ tự xin (của mình trước người khác).
 */

/** Số tờ giữ tối đa theo bậc đồ hoạ (A chốt ở #2869; bậc Vừa hạ 16 -> 12 tờ ngày 25/12 vì VRAM Vừa sát trần 80 MB; bậc Thấp hạ 6 -> 2 tờ sau khi nền tự nhiên 6,5 MB của M vào: Thấp 49,55 -> 47,75 / 48 MB, 3 tờ vẫn 48,24 > 48). Khớp `static.huFx.capByTier` của `perf-budget.json`. */
export const HU_STORE_CAP_BY_TIER = { low: 2, mid: 12, high: 24, ultra: 24 } as const;
/** Bậc Thấp nạp nửa độ phân giải (mỗi chiều 1/2) = 1/4 số điểm ảnh. Khớp `static.huFx.lowScale`. */
export const HU_LOW_SCALE = 0.25;
export type HuTier = keyof typeof HU_STORE_CAP_BY_TIER;

/** Ưu tiên nạp: của MÌNH (và tờ của chiêu đang gắn thanh kỹ năng) trước người khác. */
export const HU_PRIO_OWN = 2;
export const HU_PRIO_OTHER = 1;
export const HU_PRIO_PREFETCH = 0;

export const HU_ID_RE = /^[a-z][a-z0-9_]{0,63}$/;

/** Khoảng khung [từ, đến] (gồm hai đầu), chỉ số từ 0. */
export type HuKhoang = [number, number];
/**
 * Pha của tờ: chiêu BAY có `bay` (lặp trên đường bay) và `trung` (phát một lần khi trúng); hình LẶP có `lap`. Không có `pha` = phát một lần từ khung đầu tới khung cuối.
 * Trường nào có thì khoảng của nó phải nằm trong `0..frames-1` (bộ đọc bỏ tờ sai).
 */
export interface HuPha {
  bay?: HuKhoang;
  trung?: HuKhoang;
  lap?: HuKhoang;
}
/**
 * Bảng cắt khoảng trống (`client/scripts/hieu-ung/cat-khung.mjs`, #3112): texture nạp vào chỉ rộng `w` x `h`; khung k là ô `o[k] = [x, y, rộng, cao, dx, dy]`,
 * tức hộp ở (`x`, `y`) của texture đặt vào chỗ (`dx`, `dy`) của khung nguyên.
 */
export interface HuCat {
  w: number;
  h: number;
  o: [number, number, number, number, number, number][];
}
export interface HuSheetInfo {
  /** Mã trang duyệt `HU-xx` */
  ma: string;
  /** Cỡ MỘT khung (px) */
  w: number;
  h: number;
  frames: number;
  shape: string;
  element: string;
  /** Chỗ người dùng đứng trong khung (px, gốc góc trên-trái khung, trong 0..w x 0..h); hình vẽ hướng PHẢI, 1 px = 1 px thế giới. */
  neo: [number, number];
  /** Tờ vẽ VẬT ĐỨNG (nến, chuông, núi..., #3332): không xoay theo hướng đánh, đánh sang trái thì lật ngang (`planHuCast`). Đạn bay: chỉ các khung trúng đứng thẳng (`planHuBolt`). */
  dung?: true;
  /** Hình vươn xa neo nhất bao nhiêu px, chỉ có khi khác số suy từ cỡ khung (tờ cao: góc khung xa hơn mép phải; vùng dẹt: rộng hơn nửa cạnh nhỏ; tờ chừa lề trống phía trước: ngắn hơn). `planHuCast`, `planHuPersist` lấy số này để vẽ vừa đúng tầm (mục 128). */
  tam?: number;
  /** Tia, lao: thu chiều ngang chừng này lần; đạn: thu cả hình lúc bay. Để hình không rộng hơn bề ngang máy chủ xét (mục 128). Trong (0, 1). */
  dep?: number;
  /** Khung đứng yên khi giảm chuyển động, chỉ có khi khung giữa tờ quá nhạt (`YEN_MIN` của bộ đóng gói). */
  yen?: number;
  pha?: HuPha;
  /** Có thì bậc nguyên độ phân giải nạp tờ ĐÃ CẮT (ít VRAM, hình y như cũ); bậc Thấp vẫn nạp nửa cỡ cả khung. */
  cat?: HuCat;
}
export interface HuManifest {
  version: 1;
  sheets: Record<string, HuSheetInfo>;
}

const isInt = (v: unknown, lo: number, hi: number): v is number =>
  typeof v === "number" && Number.isInteger(v) && v >= lo && v <= hi;

function parseKhoang(v: unknown, frames: number): HuKhoang | null {
  if (!Array.isArray(v) || v.length !== 2) return null;
  const [a, b] = v as unknown[];
  return isInt(a, 0, frames - 1) && isInt(b, 0, frames - 1) && a <= b ? [a, b] : null;
}

/** `undefined` = tờ không có `pha`; `null` = có nhưng sai (loại tờ); chiêu bay phải có CẢ `bay` và `trung`. */
function parsePha(raw: unknown, frames: number): HuPha | undefined | null {
  if (raw === undefined) return undefined;
  if (raw === null || typeof raw !== "object" || Array.isArray(raw)) return null;
  const r = raw as Record<string, unknown>;
  const out: HuPha = {};
  for (const k of ["bay", "trung", "lap"] as const) {
    if (r[k] === undefined) continue;
    const kh = parseKhoang(r[k], frames);
    if (!kh) return null;
    out[k] = kh;
  }
  if ((out.bay === undefined) !== (out.trung === undefined)) return null;
  if (out.lap && out.bay) return null;
  return Object.keys(out).length > 0 ? out : null;
}

/** Bảng cắt hợp lệ (đủ khung, hộp nằm trọn trong texture và trong khung) hoặc `undefined`: hỏng thì nạp tờ nguyên, hình vẫn đúng. */
function parseCat(raw: unknown, w: number, h: number, frames: number): HuCat | undefined {
  if (raw === null || typeof raw !== "object") return undefined;
  const r = raw as Record<string, unknown>;
  if (!isInt(r.w, 1, 4096) || !isInt(r.h, 1, 4096)) return undefined;
  const { w: W, h: H, o } = r;
  if (!Array.isArray(o) || o.length !== frames) return undefined;
  const ok = (o as unknown[]).every((b) => {
    if (!Array.isArray(b) || b.length !== 6) return false;
    const [x, y, bw, bh, dx, dy] = b as unknown[];
    return (
      isInt(bw, 1, w) &&
      isInt(bh, 1, h) &&
      isInt(x, 0, W - bw) &&
      isInt(y, 0, H - bh) &&
      isInt(dx, 0, w - bw) &&
      isInt(dy, 0, h - bh)
    );
  });
  return ok ? { w: W, h: H, o: o as HuCat["o"] } : undefined;
}

/**
 * Đọc `manifest.json` (KHÔNG tin: tệp tĩnh nhưng có thể hỏng / cũ): bản không đúng dạng -> `undefined` (client giữ hạt hiện có); từng mục sai thì BỎ mục đó, mục đúng vẫn dùng.
 * Khung 1..400 px, 1..16 khung (`maxFrames`: tờ gộp chín hệ của TR dài hơn), id đúng `HU_ID_RE` (dùng làm tên tệp / khoá texture).
 */
export function parseHuManifest(raw: unknown, maxFrames = 16): HuManifest | undefined {
  if (raw === null || typeof raw !== "object" || Array.isArray(raw)) return undefined;
  const r = raw as Record<string, unknown>;
  if (
    r.version !== 1 ||
    r.sheets === null ||
    typeof r.sheets !== "object" ||
    Array.isArray(r.sheets)
  )
    return undefined;
  const sheets: Record<string, HuSheetInfo> = Object.create(null) as Record<string, HuSheetInfo>;
  for (const [id, v] of Object.entries(r.sheets as Record<string, unknown>)) {
    if (!HU_ID_RE.test(id) || v === null || typeof v !== "object") continue;
    const e = v as Record<string, unknown>;
    if (
      typeof e.ma !== "string" ||
      typeof e.shape !== "string" ||
      typeof e.element !== "string" ||
      !isInt(e.w, 1, 400) ||
      !isInt(e.h, 1, 400) ||
      !isInt(e.frames, 1, maxFrames)
    )
      continue;
    const neo = e.neo;
    if (!Array.isArray(neo) || neo.length !== 2 || !isInt(neo[0], 0, e.w) || !isInt(neo[1], 0, e.h))
      continue;
    const pha = parsePha(e.pha, e.frames);
    if (pha === null) continue; // `pha` có nhưng sai
    const cat = parseCat(e.cat, e.w, e.h, e.frames);
    sheets[id] = {
      ma: e.ma,
      w: e.w,
      h: e.h,
      frames: e.frames,
      shape: e.shape,
      element: e.element,
      neo: [neo[0], neo[1]],
      ...(e.dung === true ? { dung: true as const } : {}),
      ...(isInt(e.tam, 1, 600) ? { tam: e.tam } : {}),
      ...(typeof e.dep === "number" && e.dep >= 0.3 && e.dep < 1 ? { dep: e.dep } : {}),
      ...(isInt(e.yen, 1, e.frames - 1) ? { yen: e.yen } : {}),
      ...(pha ? { pha } : {}),
      ...(cat ? { cat } : {}),
    };
  }
  return { version: 1, sheets };
}

/** Đường dẫn tờ của chiêu `id` (id đã qua `HU_ID_RE`; id lạ -> `undefined`, không bao giờ ghép đường dẫn từ chuỗi tuỳ ý). */
export function huSheetUrl(id: string): string | undefined {
  return HU_ID_RE.test(id) ? `/assets/fx-hu/${id}.png` : undefined;
}

/** Byte RGBA của một tờ khi nạp ở hệ số `scale` (1 = nguyên, đã cắt khoảng trống nếu có `cat`; `HU_LOW_SCALE` = nửa độ phân giải, cả khung). */
export function huSheetBytes(info: HuSheetInfo, scale: number = 1): number {
  if (scale === 1 && info.cat) return info.cat.w * info.cat.h * 4;
  return Math.round(info.w * info.frames * info.h * 4 * scale);
}

export interface HuStoreOptions<T> {
  /** Trần số tờ giữ lại LÚC NÀY (đổi theo bậc đồ hoạ; gọi `tick` sau khi đổi để gỡ phần dư). */
  capacity: () => number;
  now: () => number;
  /** Nạp tờ `id` (ảnh -> texture); lỗi thì từ chối lời hứa. */
  load: (id: string) => Promise<T>;
  /** Gỡ tờ khỏi bộ nhớ (gỡ texture). */
  unload: (id: string, value: T) => void;
  /** Số lần nạp đồng thời tối đa (mặc định 3). */
  maxConcurrent?: number;
  /** Sau lỗi nạp, chờ chừng này ms mới thử lại (mặc định 30 000). */
  retryMs?: number;
}

export interface HuStoreStats {
  resident: number;
  loading: number;
  queued: number;
  failed: number;
  loads: number;
  evictions: number;
  /** Số tờ đang giữ nhiều nhất từng thấy (kiểm trần) */
  peak: number;
}

interface Entry<T> {
  value: T;
  lastUse: number;
  pinUntil: number;
  /** Ưu tiên CAO NHẤT từng được xin cho tờ này (của mình > người khác > tải sẵn): quyết định ai bị bỏ trước khi kho đầy. */
  prio: number;
}

export class HuStore<T> {
  private readonly resident = new Map<string, Entry<T>>();
  private readonly loading = new Set<string>();
  /** Ưu tiên cao nhất đã xin cho tờ ĐANG nạp (để ghi vào `Entry.prio` lúc về). */
  private readonly loadingPrio = new Map<string, number>();
  private readonly queue: { id: string; prio: number; seq: number }[] = [];
  private readonly failedUntil = new Map<string, number>();
  private seq = 0;
  private loads = 0;
  private evictions = 0;
  private peak = 0;
  private readonly maxConcurrent: number;
  private readonly retryMs: number;

  constructor(private readonly o: HuStoreOptions<T>) {
    this.maxConcurrent = Math.max(1, o.maxConcurrent ?? 3);
    this.retryMs = o.retryMs ?? 30_000;
  }

  /** Tờ đã nạp xong của `id` (tính là vừa dùng) hoặc `undefined` (chưa có: gọi `request`). */
  get(id: string): T | undefined {
    const e = this.resident.get(id);
    if (!e) return undefined;
    e.lastUse = this.o.now();
    return e.value;
  }

  has(id: string): boolean {
    return this.resident.has(id);
  }

  /** Giữ tờ `id` (không bị bỏ) trong `ms` kể từ bây giờ: hiệu ứng đang chạy dùng texture của nó. Chưa nạp xong thì không làm gì. */
  pin(id: string, ms: number): void {
    const e = this.resident.get(id);
    if (!e || !Number.isFinite(ms)) return;
    const now = this.o.now();
    e.lastUse = now;
    e.pinUntil = Math.max(e.pinUntil, now + Math.max(0, ms));
  }

  /**
   * Xin nạp tờ `id` với ưu tiên `prio`. Đã có / đang nạp / đang chờ lượt thì chỉ nâng ưu tiên (nếu cao hơn); mới lỗi thì bỏ qua tới hết `retryMs`.
   * Trả `true` nếu tờ ĐÃ SẴN (không cần chờ).
   */
  request(id: string, prio: number = HU_PRIO_OTHER): boolean {
    if (!HU_ID_RE.test(id)) return false;
    const r = this.resident.get(id);
    if (r) {
      this.get(id);
      if (prio > r.prio) r.prio = prio; // tờ của người khác nay thành của mình: được bảo vệ khỏi tờ của người khác
      return true;
    }
    if (this.loading.has(id)) {
      if (prio > (this.loadingPrio.get(id) ?? -Infinity)) this.loadingPrio.set(id, prio);
      return false;
    }
    const q = this.queue.find((x) => x.id === id);
    if (q) {
      if (prio > q.prio) q.prio = prio;
      return false;
    }
    const until = this.failedUntil.get(id);
    if (until !== undefined) {
      if (this.o.now() < until) return false;
      this.failedUntil.delete(id);
    }
    // kho đầy toàn tờ CÓ ƯU TIÊN CAO HƠN (vd bậc Thấp 2 tờ của thanh chiêu của mình): nạp xong cũng bị bỏ ngay, chỉ tốn băng thông và gỡ nhầm; từ chối, lần dùng sau sẽ xin lại
    if (!this.admits(prio)) return false;
    this.queue.push({ id, prio, seq: this.seq++ });
    this.pump();
    return false;
  }

  /** Có chỗ cho một tờ ưu tiên `prio` không: còn ô trống, hoặc có tờ (đã nạp hay đang nạp) ưu tiên không cao hơn (sẽ bị bỏ thay). */
  private admits(prio: number): boolean {
    const cap = Math.max(0, Math.floor(this.o.capacity()));
    if (this.resident.size + this.loading.size < cap) return true;
    for (const e of this.resident.values()) if (e.prio <= prio) return true;
    for (const p of this.loadingPrio.values()) if (p <= prio) return true; // tờ đang nạp ưu tiên thấp hơn sẽ nhường chỗ
    return false;
  }

  /** Gỡ phần dư theo trần hiện tại (sau khi đổi bậc / hết hạn ghim). Tờ đang ghim không bị gỡ. */
  tick(): void {
    this.evictOver();
  }

  stats(): HuStoreStats {
    return {
      resident: this.resident.size,
      loading: this.loading.size,
      queued: this.queue.length,
      failed: this.failedUntil.size,
      loads: this.loads,
      evictions: this.evictions,
      peak: this.peak,
    };
  }

  /** Gỡ hết (rời bản đồ / đóng cảnh). Tờ đang nạp dở sẽ bị bỏ khi về tới. */
  clear(): void {
    for (const [id, e] of this.resident) this.o.unload(id, e.value);
    this.resident.clear();
    this.queue.length = 0;
    this.epoch++;
    this.loading.clear();
    this.loadingPrio.clear();
  }
  private epoch = 0;

  private pump(): void {
    while (this.loading.size < this.maxConcurrent && this.queue.length > 0) {
      // ưu tiên cao trước, cùng ưu tiên thì ai xin trước
      let best = 0;
      for (let i = 1; i < this.queue.length; i++) {
        const a = this.queue[i]!;
        const b = this.queue[best]!;
        if (a.prio > b.prio || (a.prio === b.prio && a.seq < b.seq)) best = i;
      }
      const { id, prio } = this.queue.splice(best, 1)[0]!;
      this.start(id, prio);
    }
  }

  private start(id: string, prio: number): void {
    const epoch = this.epoch;
    this.loading.add(id);
    this.loadingPrio.set(id, prio);
    this.o.load(id).then(
      (value) => {
        if (epoch !== this.epoch) {
          this.o.unload(id, value); // `clear` chạy trong lúc nạp: bỏ
          return;
        }
        this.loading.delete(id);
        const got = this.loadingPrio.get(id) ?? prio;
        this.loadingPrio.delete(id);
        this.loads++;
        this.resident.set(id, { value, lastUse: this.o.now(), pinUntil: 0, prio: got });
        this.evictOver(id);
        // đỉnh tính SAU khi gỡ phần dư (số tờ thật sự còn giữ), không tính lúc vừa thêm
        this.peak = Math.max(this.peak, this.resident.size);
        this.pump();
      },
      () => {
        if (epoch !== this.epoch) return;
        this.loading.delete(id);
        this.loadingPrio.delete(id);
        this.failedUntil.set(id, this.o.now() + this.retryMs);
        this.pump();
      },
    );
  }

  /**
   * Bỏ tờ cho tới khi vừa trần: ưu tiên THẤP bị bỏ trước (tờ của người khác trước tờ của mình), cùng ưu tiên thì tờ dùng lâu nhất. Không bỏ tờ đang ghim.
   * Tờ vừa về (`keep`) chỉ bị bỏ nếu ưu tiên THẤP HƠN mọi tờ khác bỏ được (cùng ưu tiên thì nó là tờ mới nhất nên được giữ). Mọi tờ khác đều ghim thì để tạm vượt, `tick` sau sẽ gỡ.
   */
  private evictOver(keep?: string): void {
    const cap = Math.max(0, Math.floor(this.o.capacity()));
    const now = this.o.now();
    while (this.resident.size > cap) {
      let victim: string | undefined;
      let vPrio = Infinity;
      let oldest = Infinity;
      for (const [id, e] of this.resident) {
        if (id === keep || e.pinUntil > now) continue;
        if (e.prio < vPrio || (e.prio === vPrio && e.lastUse < oldest)) {
          vPrio = e.prio;
          oldest = e.lastUse;
          victim = id;
        }
      }
      // tờ vừa về chỉ bị bỏ khi có tờ khác bỏ được và MỌI tờ đó đều ưu tiên cao hơn nó (nạp xong cũng không chỗ: không gỡ tờ của mình để giữ tờ của người khác)
      const nk = keep === undefined ? undefined : this.resident.get(keep);
      if (victim !== undefined && nk && nk.pinUntil <= now && nk.prio < vPrio) victim = keep;
      if (victim === undefined) return;
      const e = this.resident.get(victim)!;
      this.resident.delete(victim);
      this.evictions++;
      this.o.unload(victim, e.value);
    }
  }
}
