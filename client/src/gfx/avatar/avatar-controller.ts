// Bộ điều khiển ngoại hình theo lớp cho cảnh (mục 81, L2 / #1999): nối `AvatarRowCache` (ghép theo hàng đợi) + `AvatarRowSurface` (trang canvas dùng chung) với hoạt ảnh Phaser.
// Cảnh chỉ làm ba việc: mỗi khung gọi `tick(now)`; mỗi người gọi `bind(user, ...)` để hỏi "khoá hoạt ảnh nào cho (ngoại hình, trạng thái, hướng) lúc này"; người rời thì `unbind`.
// `bind` trả `null` khi hàng CHƯA sẵn sàng (đang chờ ghép / chưa tải lên GPU / không có hình cho trạng thái này) và cảnh GIỮ bản dựng sẵn (người vẫn hiện, không trống).
//
// Phần thuần của logic (chọn hàng, lật hướng trái, mốc "đã thấy được") test bằng cảnh giả; chỉ cần giao diện hẹp của `anims` / `textures` (không import Phaser).
import { avatarAnimOf, isAvatarState, type AvatarDir, type AvatarState } from "@tien-gioi/shared";
import type { BakedDir } from "./anchors";
import { AvatarRowCache, rowCacheKey, type LookAssets, type RowWant } from "./row-cache";
import { RowAtlas } from "./row-atlas";
import { AvatarRowSurface, type SurfaceScene } from "./row-surface";

export interface AnimsApi {
  exists(key: string): boolean;
  create(cfg: {
    key: string;
    frames: { key: string; frame: string }[];
    frameRate: number;
    repeat: number;
  }): unknown;
  remove(key: string): unknown;
}

export interface AvatarControllerScene extends SurfaceScene {
  anims: AnimsApi;
}

export interface AvatarControllerOptions {
  scene: AvatarControllerScene;
  /** Tài nguyên ghép của ngoại hình `lookKey` (`null` = lớp chưa tải xong). */
  assets: (lookKey: string) => LookAssets | null;
  cell: { w: number; h: number };
  pageW: number;
  pageH: number;
  /** Trần số trang theo bậc chất lượng (Thấp 2 / Vừa 4 / Cao 8 / Rất cao 16 là khởi điểm của thiết kế mục 7). */
  maxPages: number;
  /** Ngân sách ghép (ms) và số hàng tối đa mỗi khung. */
  budgetMs: number;
  maxRows: number;
  /** Số trang tải lên GPU tối đa mỗi khung (mặc định 1). */
  maxUploadsPerFrame?: number;
  /**
   * Giãn cách tối thiểu (ms, đồng hồ cảnh) giữa hai LẦN tải trang (mặc định 0 = khung nào có trang bẩn cũng tải). Phaser 3.90 tải lại CẢ trang mỗi lần (`texImage2D`, ~2 MB),
   * nên lúc đông người vào cùng lúc, ghép hàng mỗi khung làm trang bẩn mỗi khung và khung nào cũng tốn một lần tải (đo ở CPU 6x: 37-44 lần tải trong ~150 khung). Giãn ra thì
   * nhiều hàng mới gộp vào MỘT lần tải; hàng hiện chậm hơn chừng này, không bao giờ bị bỏ đói.
   */
  minUploadGapMs?: number;
  /** Hạn chờ hàng mới (ms) trước khi thả hàng cũ đang hiện (mặc định `AVATAR_HOLD_MS`). */
  holdMs?: number;
  /** Tiền tố khoá texture trang và khoá hoạt ảnh (mặc định `avatar-page-` / `av|`). */
  pagePrefix?: string;
  animPrefix?: string;
  /** Gỡ hàng không ai dùng sau chừng này ms (mặc định 30 000) và kiểm mỗi `trimEveryMs` (mặc định 10 000). */
  idleMs?: number;
  trimEveryMs?: number;
  clock?: () => number;
}

/**
 * Trạng thái gắn với MỘT người (cảnh giữ trên thực thể): hàng đang xin (`want`) và hàng ĐANG HIỆN (`shown`: hàng gần nhất mà `bind` đã trả hoạt ảnh cho cảnh).
 * `shown` giữ tham chiếu riêng: khi người đổi trạng thái / hướng mà hàng mới chưa sẵn sàng thì cảnh VẪN phát hoạt ảnh của hàng cũ (bước `keep`), nên hàng cũ KHÔNG được bị đẩy ra
 * (frame bị huỷ dưới chân sprite làm Phaser ném `glTexture` null, vòng lặp game chết: #2134). Thả khi hàng mới được trả, khi `unbind`, hoặc quá `holdMs` chờ.
 */
export interface AvatarUser {
  want?: RowWant;
  shown?: RowWant;
  /** Mốc (đồng hồ cảnh) lúc đổi `want` gần nhất: tính hạn chờ `holdMs`. */
  waitSince?: number;
}

/** Số khung có ghép được nhớ để tính `composeP95Ms`. */
const COMPOSE_SAMPLES = 256;

/** Chờ hàng mới quá chừng này (ms) mà vẫn chưa có thì thả hàng cũ đang hiện (cảnh rơi về bản dựng sẵn): tránh kẹt khi trang đầy toàn hàng đang hiện. */
export const AVATAR_HOLD_MS = 1500;

export interface AvatarAnim {
  /** Khoá hoạt ảnh Phaser đã đăng ký (`scene.anims`). */
  key: string;
  /** Hướng trái = lật ngang hàng `right`. */
  flip: boolean;
}

/**
 * Số đo để `perf:mobile` / lớp phủ `?perf=1` (#2004 L7). Các số có chữ "tổng" CỘNG DỒN từ lúc dựng bộ điều khiển (lấy hai lần rồi trừ để ra số trong một cửa sổ đo).
 */
export interface AvatarStats {
  /** Hàng đã ghép VÀ đã tải lên GPU (trả được cho cảnh). */
  rowsReady: number;
  /** Hàng đã ghép nhưng trang chưa tải lên. */
  rowsWaiting: number;
  /** Hàng chờ ghép. */
  rowsPending: number;
  /** Số trang đang giữ / trần theo bậc chất lượng. */
  pages: number;
  pageCap: number;
  /** TỔNG hàng đã ghép. */
  composed: number;
  /** TỔNG lần tải một trang lên GPU (`texture.refresh()`: Phaser 3.90 tải lại CẢ trang, ~2 MB). */
  uploads: number;
  /** TỔNG hàng bị gỡ khỏi trang (hết chỗ / quá hạn / reset). */
  evicted: number;
  /** TỔNG thời gian ghép ở CPU (ms, đồng hồ `clock`). */
  composeMs: number;
  /** Thời gian ghép LỚN NHẤT của MỘT khung (ms) từ lúc dựng: đối chiếu ngân sách "ghép <= 4 ms mỗi khung ở CPU 4x" (thiết kế mục 7). */
  composeMaxMs: number;
  /** Số trang tải lên GPU LỚN NHẤT trong MỘT khung từ lúc dựng: ngân sách "tối đa MỘT trang mỗi khung". */
  uploadsMaxPerTick: number;
  /**
   * p95 thời gian ghép (ms) của MỘT khung, tính trên các khung CÓ ghép hàng (tối đa 256 khung gần nhất) và KHÔNG kể thời gian tạo trang mới (đo riêng ở `pagesCreated` / `pageCreateMaxMs`):
   * ổn định hơn `composeMaxMs` (một khung ngoại lai: tạo trang, GC, máy chung, kéo cả MAX lên).
   */
  composeP95Ms: number;
  /** TỔNG trang canvas đã tạo từ lúc dựng (một lần mỗi trang mới; tạo lại sau khi trang rỗng bị thu hồi cũng tính). */
  pagesCreated: number;
  /** Lần tạo trang lâu nhất (ms): việc đắt không chia nhỏ được (~8-12 ms ở CPU 4x, #2136), xảy ra tối đa `pageCap` lần mỗi lượt lấp đầy. */
  pageCreateMaxMs: number;
  /** Số người ĐANG giữ một hàng cũ (`shown`) trong lúc hàng mới (`want`) chưa sẵn sàng (#2135): hàng giữ chiếm chỗ trong trang, nên con số này lớn nghĩa là trang bị ghim bởi hàng "đang hiện". */
  rowsHeld: number;
  /** TỔNG lần phải thả hàng giữ vì chờ quá `holdMs` (cảnh rơi về bản dựng sẵn): khác 0 nghĩa là trang đầy toàn hàng đang hiện. */
  holdTimeouts: number;
}

export class AvatarController {
  readonly cache: AvatarRowCache;
  readonly surface: AvatarRowSurface;
  private readonly atlas: RowAtlas;
  private readonly animPrefix: string;
  /** Hàng đã ghép VÀ đã tải lên GPU: chỉ hàng trong tập này mới trả cho cảnh. */
  private readonly visible = new Set<string>();
  /** Hàng đã ghép nhưng trang của nó chưa tải lên. */
  private readonly waiting = new Set<string>();
  private lastTrim = 0;
  /** Lần tải trang gần nhất (đồng hồ cảnh); `-Infinity` = chưa tải lần nào. */
  private lastUpload = Number.NEGATIVE_INFINITY;
  // Bộ đếm cộng dồn cho `stats()` (đo hiệu năng; không ảnh hưởng hành vi)
  private composedTotal = 0;
  private uploadsTotal = 0;
  private evictedTotal = 0;
  private composeMsTotal = 0;
  private composeMaxMsSeen = 0;
  private uploadsMaxPerTickSeen = 0;
  private holdTimeoutsTotal = 0;
  /** Vòng đệm thời gian ghép của các khung có ghép hàng (cho `composeP95Ms`); ghi một ô mỗi khung có ghép, không cấp phát. */
  private readonly composeSamples = new Float64Array(COMPOSE_SAMPLES);
  private composeSampleN = 0;
  /** Người đang giữ hàng cũ (`shown !== want`, #2135); chỉ để đếm cho `stats()`. */
  private readonly held = new Set<AvatarUser>();
  /** Đồng hồ dựng MỘT lần (không cấp phát hàm mới mỗi khung trong `tick`). */
  private readonly clock: () => number;

  constructor(private readonly o: AvatarControllerOptions) {
    this.clock = o.clock ?? (() => performance.now());
    this.atlas = new RowAtlas({
      cellW: o.cell.w,
      cellH: o.cell.h,
      pageW: o.pageW,
      pageH: o.pageH,
      maxPages: o.maxPages,
    });
    this.surface = new AvatarRowSurface(o.scene, {
      keyPrefix: o.pagePrefix ?? "avatar-page-",
      cell: o.cell,
      pageW: o.pageW,
      pageH: o.pageH,
      clock: this.clock,
    });
    this.animPrefix = o.animPrefix ?? "av|";
    this.cache = new AvatarRowCache(
      this.atlas,
      {
        assets: (k) => o.assets(k),
        write: (key, slot, frames, px) => this.surface.write(key, slot, frames, px),
        evict: (key) => this.dropRow(key),
      },
      o.cell,
    );
  }

  /** Khoá hoạt ảnh Phaser của một khoá hàng. */
  animKeyOf(rowKey: string): string {
    return `${this.animPrefix}${rowKey}`;
  }

  /**
   * Hỏi hoạt ảnh cho một người: `lookKey` (ngoại hình + đồ theo trang bị), trạng thái, hướng NHÌN (4 hướng; `left` = lật `right`). Đổi hàng so với lần trước thì tự thả hàng
   * cũ và xin hàng mới. Trả `{ key, flip }` khi hàng đã SẴN SÀNG (ghép xong + đã tải lên GPU), còn lại `null`: cảnh vẽ bản dựng sẵn. `priority` lớn = ghép trước.
   */
  bind(
    user: AvatarUser,
    lookKey: string,
    state: AvatarState,
    dir: AvatarDir,
    now: number,
    priority = 0,
  ): AvatarAnim | null {
    // `isAvatarState` so khớp CHÍNH XÁC: `avatarAnimOf` tra đối tượng thường nên với khoá `"constructor"` trả hàm `Object` (truthy) chứ không `undefined`
    const def = isAvatarState(state) ? avatarAnimOf(state) : undefined;
    if (!def) {
      this.unbind(user); // trạng thái lạ (không có trong bảng): bản dựng sẵn
      return null;
    }
    const flip = dir === "left";
    const baked: BakedDir | null = def.directional
      ? dir === "left"
        ? "right"
        : (dir as BakedDir)
      : null;
    const prev = user.want;
    if (!prev || prev.lookKey !== lookKey || prev.state !== state || prev.dir !== baked) {
      // Hàng cũ ĐANG HIỆN (cảnh còn phát hoạt ảnh của nó) thì GIỮ tham chiếu tới khi hàng mới được trả; chưa hiện bao giờ thì thả ngay
      if (prev && prev !== user.shown) this.cache.release(prev);
      user.want = { lookKey, state, dir: baked, priority };
      user.waitSince = now;
      this.cache.want(user.want, now);
      if (user.shown) this.held.add(user); // hàng đang hiện nay khác hàng muốn: giữ
    }
    const key = rowCacheKey(lookKey, state, baked);
    if (this.cache.status(key) !== "ready" || !this.visible.has(key)) {
      // Chờ quá lâu (trang đầy toàn hàng đang hiện): thả hàng cũ để nhường chỗ; `shown` rỗng báo cho `AvatarSystem.frame` biết cảnh phải về bản dựng sẵn
      if (
        user.shown &&
        user.shown !== user.want &&
        now - (user.waitSince ?? now) >= (this.o.holdMs ?? AVATAR_HOLD_MS)
      ) {
        this.cache.release(user.shown);
        user.shown = undefined;
        this.held.delete(user);
        this.holdTimeoutsTotal++;
      }
      return null;
    }
    this.cache.touch({ lookKey, state, dir: baked }, now);
    // Hàng mới được trả: cảnh sẽ chuyển sang nó, thả hàng cũ đã giữ
    if (user.shown && user.shown !== user.want) this.cache.release(user.shown);
    user.shown = user.want;
    this.held.delete(user);
    return { key: this.animKeyOf(key), flip: def.directional ? flip : false };
  }

  /** Người rời vùng nhìn / bị huỷ / tắt ngoại hình theo lớp: thả hàng đang giữ. */
  unbind(user: AvatarUser): void {
    if (user.want) this.cache.release(user.want);
    if (user.shown && user.shown !== user.want) this.cache.release(user.shown);
    user.want = undefined;
    user.shown = undefined;
    user.waitSince = undefined;
    this.held.delete(user);
  }

  /** Gọi MỖI KHUNG: ghép các hàng chờ trong ngân sách, đăng ký hoạt ảnh của hàng mới, tải tối đa N trang lên GPU, định kỳ gỡ hàng cũ. */
  tick(now: number): void {
    const t0 = this.clock();
    const create0 = this.surface.pageCreateMsTotal;
    const r = this.cache.tick(now, {
      budgetMs: this.o.budgetMs,
      maxRows: this.o.maxRows,
      clock: this.clock,
    });
    const spent = this.clock() - t0;
    this.composeMsTotal += spent;
    if (spent > this.composeMaxMsSeen) this.composeMaxMsSeen = spent;
    if (r.composed.length > 0)
      this.composeSamples[this.composeSampleN++ % COMPOSE_SAMPLES] = Math.max(
        0,
        spent - (this.surface.pageCreateMsTotal - create0),
      );
    this.composedTotal += r.composed.length;
    for (const key of r.composed) {
      this.makeAnim(key);
      this.waiting.add(key);
    }
    if (now - this.lastUpload >= (this.o.minUploadGapMs ?? 0)) {
      const uploaded = this.surface.flush(this.o.maxUploadsPerFrame ?? 1);
      if (uploaded.length > 0) this.lastUpload = now; // chỉ tính lần có tải thật: khung không có trang bẩn không làm trễ lần sau
      this.uploadsTotal += uploaded.length;
      if (uploaded.length > this.uploadsMaxPerTickSeen)
        this.uploadsMaxPerTickSeen = uploaded.length;
      for (const page of uploaded) {
        for (const key of [...this.waiting])
          if (this.surface.pageOf(key) === page) {
            this.waiting.delete(key);
            this.visible.add(key);
          }
      }
    }
    const every = this.o.trimEveryMs ?? 10_000;
    if (now - this.lastTrim >= every) {
      this.lastTrim = now;
      const t = this.cache.trim(now, this.o.idleMs ?? 30_000);
      this.surface.dropPages(t.droppedPages);
    }
  }

  /** Số đo hiện tại (xem `AvatarStats`): rẻ, không cấp phát gì ngoài một đối tượng nhỏ; gọi từ lớp phủ `?perf=1` và từ `perf:mobile`. */
  stats(): AvatarStats {
    return {
      rowsReady: this.visible.size,
      rowsWaiting: this.waiting.size,
      rowsPending: this.cache.pending,
      pages: this.atlas.pageCount,
      pageCap: this.o.maxPages,
      composed: this.composedTotal,
      uploads: this.uploadsTotal,
      evicted: this.evictedTotal,
      composeMs: this.composeMsTotal,
      composeMaxMs: this.composeMaxMsSeen,
      composeP95Ms: this.composeP95(),
      pagesCreated: this.surface.createStats.pagesCreated,
      pageCreateMaxMs: this.surface.createStats.pageCreateMaxMs,
      uploadsMaxPerTick: this.uploadsMaxPerTickSeen,
      rowsHeld: this.held.size,
      holdTimeouts: this.holdTimeoutsTotal,
    };
  }

  /** p95 (hạng gần nhất) của các mẫu thời gian ghép; 0 khi chưa khung nào ghép. Chỉ gọi từ `stats()` (sắp xếp một bản sao <= 256 số). */
  private composeP95(): number {
    const n = Math.min(this.composeSampleN, COMPOSE_SAMPLES);
    if (n === 0) return 0;
    const sorted = this.composeSamples.slice(0, n).sort();
    return sorted[Math.ceil(0.95 * n) - 1]!;
  }

  /** Mất ngữ cảnh GPU / đổi bản đồ: ghép lại mọi hàng đang cần. */
  reset(): void {
    this.cache.reset();
    this.surface.destroy();
    this.visible.clear();
    this.waiting.clear();
    this.lastUpload = Number.NEGATIVE_INFINITY;
  }

  destroy(): void {
    this.cache.reset();
    this.surface.destroy();
    this.visible.clear();
    this.waiting.clear();
    this.held.clear();
  }

  // ---------------------------------------------------------------- nội bộ

  private makeAnim(rowKey: string): void {
    const names = this.surface.frameNames(rowKey);
    const page = this.surface.pageOf(rowKey);
    if (names.length === 0 || page === undefined) return;
    const animKey = this.animKeyOf(rowKey);
    if (this.o.scene.anims.exists(animKey)) this.o.scene.anims.remove(animKey);
    const state = rowKey
      .slice(rowKey.lastIndexOf("|") + 1)
      .replace(/-(down|up|right)$/, "") as AvatarState;
    const def = avatarAnimOf(state);
    this.o.scene.anims.create({
      key: animKey,
      frames: names.map((frame) => ({ key: this.surface.pageKey(page), frame })),
      frameRate: def?.fps ?? 8,
      repeat: def?.loop === false ? 0 : -1,
    });
  }

  /** Hàng bị gỡ khỏi trang (hết chỗ / quá hạn / `reset`): gỡ khung + hoạt ảnh, không còn trả cho cảnh. */
  private dropRow(rowKey: string): void {
    this.evictedTotal++;
    this.visible.delete(rowKey);
    this.waiting.delete(rowKey);
    const animKey = this.animKeyOf(rowKey);
    if (this.o.scene.anims.exists(animKey)) this.o.scene.anims.remove(animKey);
    this.surface.evict(rowKey);
  }
}
