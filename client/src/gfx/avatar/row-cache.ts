// Bộ nhớ đệm HÀNG hoạt ảnh + hàng đợi ghép theo ngân sách (mục 81, L2 / #1999, `docs/THIET_KE_NGOAI_HINH.md` mục 7). THUẦN (không Phaser / DOM): nối `RowAtlas` (chỗ đặt, tham chiếu,
// LRU) với `composeRowInto` (ghép một hàng), còn việc vẽ lên trang canvas / `texture.add` / `anims.create` là của lớp Phaser qua `RowCacheHooks`.
//
// Luồng: cảnh gọi `want(...)` cho mỗi (người, hàng) đang cần; hàng đã có chỗ thì `ready` ngay, chưa thì vào hàng đợi (`pending`) và người vẫn hiện bằng bản dựng sẵn.
// Mỗi khung cảnh gọi `tick(now, ...)`: ghép các hàng theo độ ưu tiên trong NGÂN SÁCH thời gian (`budgetMs`, ít nhất một hàng mỗi lượt để không bị bỏ đói) và số hàng tối đa,
// xin chỗ ở `RowAtlas` (có thể đẩy hàng không ai dùng ra), ghép vào bộ đệm nháp đúng cỡ hàng rồi `hooks.write`. Hết dùng thì `release`: hàng nằm lại làm bộ đệm tới khi cần chỗ.
//
// Khoá hàng = `<lookKey>|<trạng thái>[-<hướng>]`: ai trùng `lookKey` (ngoại hình + đồ theo trang bị) dùng CHUNG hàng. Chỉ ba hướng thật (`down` / `up` / `right`); hướng trái là
// lật ngang ở sprite (không có hàng riêng, đỡ một phần ba bộ nhớ).
import type { AvatarState } from "@tien-gioi/shared";
import type { AvatarAnchors, BakedDir } from "./anchors";
import type { LayerImages, LayerPalettes, RawImage } from "./compose";
import type { RowAtlas, RowSlot } from "./row-atlas";
import { NO_PAD, type CellPad } from "./compose";
import { composeRowInto, rowFrameCount } from "./row-compose";

/** Mọi thứ cần để ghép các hàng của MỘT ngoại hình: bảng neo, ảnh các lớp (đã giải mã), bảng nhuộm từng lớp. */
export interface LookAssets {
  anchors: AvatarAnchors;
  images: LayerImages;
  palettes: LayerPalettes;
}

export interface RowCacheHooks {
  /**
   * Tài nguyên của ngoại hình `lookKey` cho hoạt ảnh `state` (gói bản 2 chia tờ theo nhóm động tác: chỉ nạp nhóm của `state`); `null` = chưa tải xong (hàng chờ, thử lại lượt sau).
   */
  assets(lookKey: string, state?: AvatarState): LookAssets | null;
  /**
   * Ghi hàng đã ghép (`pixels`: ảnh đúng cỡ `frames` x khung, hàng cao một khung) vào trang `slot.page` tại `(slot.x, slot.y)`; bên gọi lo `refresh` (<= một trang mỗi khung). Trả `true` nếu lần ghi
   * này vừa TẠO TRANG mới (đắt, #2136): `tick` dừng ghép thêm hàng trong khung đó và không lấy chi phí hàng này làm mẫu ước lượng.
   */
  write(key: string, slot: RowSlot, frames: number, pixels: RawImage): boolean | void;
  /** Hàng bị gỡ khỏi trang (hết chỗ / quá hạn / `reset`): gỡ khung và hoạt ảnh tên theo `key`. Chỗ của nó đã được cấp lại hoặc để trống: KHÔNG vẽ gì thêm. */
  evict(key: string): void;
}

export type RowStatus = "ready" | "pending" | "none";

export interface RowWant {
  lookKey: string;
  state: AvatarState;
  /** `null` cho trạng thái không hướng (`die`, `meditate`). */
  dir: BakedDir | null;
  /** Số lớn = ghép trước (vd người chơi của mình, người gần). Mặc định 0. */
  priority?: number;
  /**
   * Hàng "làm đẹp" (niệm chiêu của người ở xa, #2458): khi hết chỗ chỉ được gỡ hàng niệm chiêu rảnh khác, KHÔNG đuổi hàng đi / đứng / đánh ra khỏi trang
   * (gỡ rồi ghép lại những hàng đó mới là chỗ làm giật). Có người xin KHÔNG `castOnly` cho cùng hàng (mình / người đứng cạnh) thì hàng không bị hạn chế nữa.
   */
  castOnly?: boolean;
}

export interface TickOptions {
  /** Ngân sách thời gian ghép (ms) mỗi lượt; luôn ghép được ít nhất một hàng nếu có. */
  budgetMs: number;
  /** Số hàng tối đa mỗi lượt. */
  maxRows: number;
  /** Đồng hồ đo ngân sách (mặc định `performance.now`); test đưa đồng hồ giả. */
  clock?: () => number;
}

export interface TickResult {
  /** Khoá các hàng vừa ghép xong. */
  composed: string[];
  /** Khoá các hàng bị đẩy ra để lấy chỗ. */
  evicted: string[];
  /** Số hàng còn chờ. */
  pending: number;
}

interface Job {
  key: string;
  lookKey: string;
  state: AvatarState;
  dir: BakedDir | null;
  priority: number;
  users: number;
  /** Xem `RowWant.castOnly`. */
  castOnly: boolean;
  status: RowStatus;
  /** Không xin chỗ lại trước thời điểm này (hết chỗ: đỡ tốn `planEviction` mỗi khung). */
  retryAt: number;
  seq: number;
}

const BAKED = new Set<string>(["down", "up", "right", "down_right", "up_right"]);
/** Chờ bao lâu trước khi xin chỗ lại khi trang đầy toàn hàng đang dùng. */
export const ROW_RETRY_MS = 250;

export function rowCacheKey(lookKey: string, state: AvatarState, dir: BakedDir | null): string {
  // cùng dạng khoá với `avatarRowKey` của shared (`<trạng thái>` hoặc `<trạng thái>-<hướng>`), nhưng nhận cả hai hàng chéo của gói tám hướng
  return `${lookKey}|${dir === null ? state : `${state}-${dir}`}`;
}

/** Khoá hàng này là hàng NIỆM CHIÊU (`cast_<tư thế>[-<hướng>]`)? `lookKey` không chứa `|` nên lấy sau dấu `|` CUỐI. */
export function isCastRowKey(key: string): boolean {
  return key.startsWith("cast_", key.lastIndexOf("|") + 1);
}

export class AvatarRowCache {
  private readonly jobs = new Map<string, Job>();
  private readonly scratch = new Map<number, RawImage>();
  private seq = 0;
  /** Số hàng ở trạng thái `pending`, giữ cùng mỗi lần đổi trạng thái (`setStatus` / `forget`): `tick` chạy MỖI KHUNG nên không đếm lại cả bảng khi không có hàng chờ. */
  private pendingN = 0;

  constructor(
    private readonly atlas: RowAtlas,
    private readonly hooks: RowCacheHooks,
    /** Cỡ MỘT ô (px, đã gồm lề `pad`), phải trùng cỡ ô của `atlas`. */
    private readonly cell: { w: number; h: number },
    /** Lề quanh khung nguồn trong ô (kiếm vươn ra ngoài khung): xem `CellPad`; mặc định không lề. */
    private readonly pad: CellPad = NO_PAD,
  ) {}

  /**
   * Cảnh cần hàng này (tăng số người dùng). Trả trạng thái: `ready` (đã có chỗ, đọc `slotOf`), `pending` (đang chờ ghép: vẽ bản dựng sẵn) hoặc `none` (không có hàng này:
   * hướng / trạng thái không có hình, gói hỏng): vẽ bản dựng sẵn, không thử lại trừ khi gọi `invalidate`.
   */
  want(w: RowWant, now: number): RowStatus {
    if (w.dir !== null && !BAKED.has(w.dir)) return "none";
    const key = rowCacheKey(w.lookKey, w.state, w.dir);
    let j = this.jobs.get(key);
    if (!j) {
      j = {
        key,
        lookKey: w.lookKey,
        state: w.state,
        dir: w.dir,
        priority: w.priority ?? 0,
        users: 0,
        castOnly: w.castOnly === true,
        status: "pending",
        retryAt: 0,
        seq: this.seq++,
      };
      this.jobs.set(key, j);
      this.pendingN++;
    }
    if (w.priority !== undefined && w.priority > j.priority) j.priority = w.priority;
    if (w.castOnly !== true) j.castOnly = false; // có người đáng được ưu tiên xin hàng này: không hạn chế việc gỡ hàng khác
    j.users++;
    if (j.status === "ready" && j.users === 1) {
      // hàng nằm lại làm bộ đệm (không ai ghim): ghim lại; nếu đã bị đẩy ra giữa chừng thì ghép lại
      const slot = this.atlas.get(key);
      if (slot) this.atlas.acquire(key, slot.cells, now);
      else this.setStatus(j, "pending");
    }
    return j.status;
  }

  /** Cảnh hết cần hàng này (người rời vùng nhìn / đổi đồ / đổi hướng). Người cuối cùng thả thì hàng nằm lại làm bộ đệm (LRU) hoặc bỏ khỏi hàng đợi. */
  release(w: Pick<RowWant, "lookKey" | "state" | "dir">): void {
    const key = rowCacheKey(w.lookKey, w.state, w.dir);
    const j = this.jobs.get(key);
    if (!j || j.users === 0) return;
    j.users--;
    if (j.users > 0) return;
    if (j.status === "ready") this.atlas.release(key);
    else this.forget(key); // đang chờ / không có: không ai cần thì bỏ
  }

  status(key: string): RowStatus {
    return this.jobs.get(key)?.status ?? "none";
  }

  slotOf(key: string): RowSlot | undefined {
    return this.jobs.get(key)?.status === "ready" ? this.atlas.get(key) : undefined;
  }

  /** Đánh dấu vừa dùng (hoạt ảnh đang phát) để LRU không gỡ nhầm. */
  touch(w: Pick<RowWant, "lookKey" | "state" | "dir">, now: number): void {
    this.atlas.touch(rowCacheKey(w.lookKey, w.state, w.dir), now);
  }

  /** Gói hình / ngoại hình đổi (vd lớp vừa tải xong): mọi hàng trạng thái `none` của `lookKey` xếp hàng lại. */
  invalidate(lookKey: string): void {
    for (const j of this.jobs.values())
      if (j.lookKey === lookKey && j.status === "none") this.setStatus(j, "pending");
  }

  /** Ước lượng chi phí ghép MỘT hàng (ms, trung bình trượt; 0 = chưa có mẫu), để `tick` chừa chỗ cho hàng kế thay vì vượt ngân sách rồi mới dừng. */
  private rowCostMs = 0;

  /** Lần ghi hàng vừa rồi có tạo trang mới không (do `hooks.write` báo); chỉ dùng trong một lượt `tick`. */
  private heavyWrite = false;

  /** Ước lượng hiện tại (ms) chi phí ghép một hàng, 0 nếu chưa ghép hàng nào: cho `stats()` / chẩn đoán. */
  get rowCost(): number {
    return this.rowCostMs;
  }

  /** Số hàng đang chờ ghép (bộ đếm giữ cùng các lần đổi trạng thái; O(1)). */
  get pending(): number {
    return this.pendingN;
  }

  /** Đếm lại từ bảng hàng (O(n)): chỉ để test / chẩn đoán đối chiếu với bộ đếm `pending`. */
  recountPending(): number {
    let n = 0;
    for (const j of this.jobs.values()) if (j.status === "pending") n++;
    return n;
  }

  /** Ghép các hàng chờ theo độ ưu tiên (lớn trước, cùng mức thì vào trước) trong ngân sách. */
  tick(now: number, opts: TickOptions): TickResult {
    const clock = opts.clock ?? (() => performance.now());
    const start = clock();
    const out: TickResult = { composed: [], evicted: [], pending: 0 };
    if (this.pendingN === 0) return out; // MỖI KHUNG: không có hàng chờ thì không dựng mảng / sắp xếp gì
    const queue = [...this.jobs.values()]
      .filter((j) => j.status === "pending" && j.retryAt <= now)
      .sort((a, b) => b.priority - a.priority || a.seq - b.seq);
    // `last` = giờ ngay sau hàng vừa ghép (một lần đọc đồng hồ mỗi hàng, vừa để đo chi phí hàng vừa để kiểm ngân sách)
    let last = start;
    for (const j of queue) {
      if (out.composed.length >= opts.maxRows) break;
      // DỰ ĐOÁN: chỉ ghép hàng kế nếu nó (chi phí ước `rowCostMs`) còn lọt ngân sách. Kiểu cũ "đã hết hạn mới dừng" làm hàng cuối LUÔN vượt thêm cỡ một hàng (#2136: p95 bậc Cao 9,2 ms so với 4 ms)
      if (out.composed.length > 0 && last - start + this.rowCostMs >= opts.budgetMs) break;
      const before = out.composed.length;
      this.heavyWrite = false;
      this.compose(j, now, out);
      if (out.composed.length > before) {
        const t = clock();
        if (this.heavyWrite) break; // vừa tạo trang mới: khung này đã gánh việc đắt, không ghép thêm và không lấy hàng này làm mẫu chi phí
        this.noteRowCost(t - last, opts.budgetMs);
        last = t;
      }
    }
    out.pending = this.pending;
    return out;
  }

  /** Gỡ hàng không ai dùng và quá `idleMs`; trả khoá đã gỡ và chỉ số trang trống bị bỏ (bên gọi huỷ canvas). */
  trim(now: number, idleMs: number): { evicted: string[]; droppedPages: number[] } {
    const evicted = this.atlas.trim(now, idleMs);
    for (const key of evicted) this.dropEvicted(key);
    return { evicted, droppedPages: this.atlas.shrink() };
  }

  /** Gỡ hết (đổi bản đồ, mất ngữ cảnh GPU): mọi hàng thành chờ ghép lại; trả khoá đã gỡ. */
  reset(): string[] {
    const keys = this.atlas.clear();
    for (const k of keys) this.hooks.evict(k);
    for (const j of this.jobs.values()) if (j.status === "ready") this.setStatus(j, "pending");
    return keys;
  }

  // ---------------------------------------------------------------- nội bộ

  private compose(j: Job, now: number, out: TickResult): void {
    const assets = this.hooks.assets(j.lookKey, j.state);
    if (!assets) return; // lớp chưa tải xong: để chờ, KHÔNG đặt `retryAt` (kiểm lại rẻ mỗi lượt)
    const frames = rowFrameCount(assets.anchors, j.dir ?? "down", j.state);
    if (frames < 1 || frames > this.atlas.cols) {
      this.setStatus(j, "none"); // trạng thái / hướng này chưa có hình: vẽ bản dựng sẵn
      return;
    }
    const got = this.atlas.acquire(j.key, frames, now, j.castOnly ? isCastRowKey : undefined);
    if (!got) {
      j.retryAt = now + ROW_RETRY_MS; // hết chỗ (mọi hàng đang được dùng): thử lại sau
      return;
    }
    for (const k of got.evicted) this.dropEvicted(k, out);
    if (!got.fresh) {
      // đã có sẵn (không xảy ra với job chờ, giữ cho chắc): dùng lại
      this.setStatus(j, "ready");
      return;
    }
    const px = this.pixels(frames);
    px.data.fill(0);
    composeRowInto(
      px,
      0,
      0,
      assets.anchors,
      assets.images,
      assets.palettes,
      j.dir ?? "down",
      j.state,
      this.pad,
    );
    this.heavyWrite = this.hooks.write(j.key, got.slot, frames, px) === true;
    this.setStatus(j, "ready");
    out.composed.push(j.key);
  }

  private dropEvicted(key: string, out?: TickResult): void {
    out?.evicted.push(key);
    this.hooks.evict(key);
    // `RowAtlas` chỉ gỡ hàng không ai ghim: bỏ job; ai `want` lại thì xếp hàng ghép lại từ đầu
    this.forget(key);
  }

  /**
   * Ghi chi phí MỘT hàng vừa ghép vào ước lượng (trung bình trượt). Mẫu bị KẸP ở `capMs` (= ngân sách khung): hàng đầu tiên của mỗi trang mới còn gánh việc tạo canvas 1008x512 (~8-12 ms ở CPU 4x,
   * đo ở #2136), mẫu ngoại lai đó không được làm ước lượng vọt lên rồi kéo cả chục khung sau xuống một hàng mỗi khung.
   */
  private noteRowCost(costMs: number, capMs: number): void {
    const c = Math.min(Math.max(costMs, 0), capMs);
    this.rowCostMs = this.rowCostMs === 0 ? c : this.rowCostMs * 0.7 + c * 0.3;
  }

  /** Đổi trạng thái MỘT hàng và giữ bộ đếm `pendingN`. */
  private setStatus(j: Job, s: RowStatus): void {
    if (j.status === "pending") this.pendingN--;
    if (s === "pending") this.pendingN++;
    j.status = s;
  }

  /** Bỏ một hàng khỏi bảng (trừ bộ đếm nếu đang chờ). */
  private forget(key: string): void {
    const j = this.jobs.get(key);
    if (!j) return;
    if (j.status === "pending") this.pendingN--;
    this.jobs.delete(key);
  }

  private pixels(frames: number): RawImage {
    let px = this.scratch.get(frames);
    if (!px) {
      px = {
        w: frames * this.cell.w,
        h: this.cell.h,
        data: new Uint8ClampedArray(frames * this.cell.w * this.cell.h * 4),
      };
      this.scratch.set(frames, px);
    }
    return px;
  }
}
