// Bộ điều khiển ngoại hình theo lớp cho cảnh (mục 81, L2 / #1999): nối `AvatarRowCache` (ghép theo hàng đợi) + `AvatarRowSurface` (trang canvas dùng chung) với hoạt ảnh Phaser.
// Cảnh chỉ làm ba việc: mỗi khung gọi `tick(now)`; mỗi người gọi `bind(user, ...)` để hỏi "khoá hoạt ảnh nào cho (ngoại hình, trạng thái, hướng) lúc này"; người rời thì `unbind`.
// `bind` trả `null` khi hàng CHƯA sẵn sàng (đang chờ ghép / chưa tải lên GPU / không có hình cho trạng thái này) và cảnh GIỮ bản dựng sẵn (người vẫn hiện, không trống).
//
// Phần thuần của logic (chọn hàng, lật hướng trái, mốc "đã thấy được") test bằng cảnh giả; chỉ cần giao diện hẹp của `anims` / `textures` (không import Phaser).
import { avatarAnimOf, isAvatarState, type AvatarDir, type AvatarState } from "@tien-gioi/shared";
import type { BakedDir } from "./anchors";
import type { CellPad } from "./compose";
import { bakedRowOf8, type Dir8 } from "./dir8";
import {
  AvatarRowCache,
  isCastRowKey,
  rowCacheKey,
  type LookAssets,
  type RowWant,
} from "./row-cache";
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

/** Tiền tố khoá texture của trang ghép ngoại hình (sprite dùng hình ghép có khoá texture bắt đầu bằng tiền tố này). */
export const AVATAR_PAGE_KEY_PREFIX = "avatar-page-";

export interface AvatarControllerOptions {
  scene: AvatarControllerScene;
  /** Tài nguyên ghép của ngoại hình `lookKey` (`null` = lớp chưa tải xong). */
  assets: (lookKey: string, state?: AvatarState) => LookAssets | null;
  /** Thời lượng MỘT khung (ms) do gói hình khai cho trạng thái này (`ms` của bảng neo bản 2); `undefined` = theo `fps` của `AVATAR_ANIMS` (gói bản 1). */
  frameMs?: (lookKey: string, state: AvatarState) => number | undefined;
  /** Cỡ MỘT ô trong trang (px): khung nguồn cộng lề `pad` hai bên. */
  cell: { w: number; h: number };
  /** Lề quanh khung nguồn trong ô (xem `CellPad`): gói v2 cần để mũi kiếm không bị cắt; thiếu = không lề. */
  pad?: CellPad;
  pageW: number;
  pageH: number;
  /** Trần số trang theo bậc chất lượng (Thấp 2 / Vừa 4 / Cao 8 / Rất cao 16 là khởi điểm của thiết kế mục 7). */
  maxPages: number;
  /**
   * Số trang TẠO TRƯỚC lúc dựng hệ (`prewarmInitialPages`, #2594; mặc định `AVATAR_PREWARM_PAGES`, luôn bị kẹp bởi `maxPages`). Đông người cùng vào một lượt thì không có khung rảnh để tạo trước
   * từng trang kế, mà mỗi lần dựng canvas giữa trận tốn ~2,5 ms thật (đo ở #2136), nên các trang đầu được dựng sẵn ở màn tải.
   */
  prewarmPages?: number;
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
  /**
   * Số CHỖ NGỒI: tối đa chừng này người cùng dùng hình ghép một lúc; người ưu tiên thấp nhất (xa nhất) ngoài số đó vẽ bằng bản dựng sẵn (`bind` trả `null`, KHÔNG xin hàng).
   * Thiếu chỗ ngồi thì hàng của mọi người chen nhau trong vài trang: ở bậc Thấp 50 người cần ~225 hàng mà hai trang chứa ~51, hàng của người đang hiện bị ghim hết nên ai đổi hướng
   * cũng thiếu chỗ, hàng mới chờ rồi bị gỡ liên tục (#2137: ~200 hàng gỡ + ~86 lần tải trang mỗi 10 s, kẹt `holdMs` rồi rơi về bản dựng sẵn ngẫu nhiên). Chỗ ngồi làm việc đó CÓ CHỦ ĐÍCH:
   * người gần hiện hình ghép ổn định, người xa hiện bản dựng sẵn. Mặc định vô hạn (kiểu cũ).
   */
  maxSeats?: number;
  /** Người chưa có chỗ chỉ cướp được chỗ của người yếu nhất khi ưu tiên hơn họ QUÁ chừng này (đơn vị của `priority`): chống đổi chỗ liên tục ở ranh giới. Mặc định 0. */
  seatHysteresis?: number;
  /** Mới ngồi thì ít nhất chừng này ms (đồng hồ cảnh) mới bị cướp chỗ. Mặc định `AVATAR_SEAT_HOLD_MS`. */
  seatMinHoldMs?: number;
  /**
   * Số hàng NIỆM CHIÊU MỚI mỗi giây (đồng hồ cảnh) cho người ở xa (#2458; mặc định vô hạn = kiểu cũ). Hàng niệm chiêu là hàng làm đẹp: ~10 người niệm 5 tư thế
   * với 50 ngoại hình là hàng trăm tổ hợp (ngoại hình x tư thế x hướng) mà hai trang chỉ chứa ~70 hàng, nên mỗi lần niệm là một lần ghép + một lần tải trang và còn đuổi
   * hàng đi / đứng ra khỏi trang (đo CPU 6x, bậc Thấp: ghép 58 -> 110 hàng, gỡ 0 -> 48, tải trang 39 -> 69 mỗi 10 s, JS p95 +3..6 ms). Hết phiếu / hết chỗ thì `castAllowed`
   * trả `false` và hình ghép lùi về `slash`. Mình / người đứng ngay cạnh (xem `castNearPriority`) và hàng đã có sẵn không tốn phiếu.
   */
  castRowsPerSec?: number;
  /** Ưu tiên (`priority` của `bind`, = -khoảng cách tới mình) từ mức này trở lên được xin hàng niệm chiêu không hạn chế (mình + người đứng ngay cạnh). Mặc định `AVATAR_CAST_NEAR_PRIORITY`. */
  castNearPriority?: number;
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
  /** Độ ưu tiên ở lần `bind` gần nhất (so với người khác khi tranh chỗ ngồi). */
  prio?: number;
  /** Mốc (đồng hồ cảnh) lúc được chỗ ngồi; `undefined` = đang không có chỗ (vẽ bản dựng sẵn). */
  seatedAt?: number;
  /** Chưa xin lại chỗ trước mốc này (đỡ quét danh sách người ngồi mỗi khung). */
  seatRetryAt?: number;
  /**
   * Bị cướp chỗ ngồi nhưng CHƯA thả hàng: cảnh còn đang phát hoạt ảnh của hàng đang hiện, nên hàng chỉ được thả ở lần `bind` kế của CHÍNH người này (cùng lần cảnh chuyển sang bản dựng sẵn).
   * Thả ngay lúc bị cướp thì `tick` có thể gỡ hàng dưới chân sprite trước khi cảnh kịp đổi (người ở xa chỉ `bind` theo `farAnimHz`): đúng lỗi #2134.
   */
  seatLost?: boolean;
  /**
   * Quyết định `castAllowed` của lần niệm chiêu đang diễn ra (#2458): chốt MỘT lần cho mỗi (ngoại hình, tư thế, hướng) trong `CAST_DECISION_MS`, để thân không đổi
   * `slash` <-> `cast_*` giữa một đòn khi phiếu cộng lại / người vừa có chỗ ngồi (và `castDenied` / `castGranted` đếm theo lần niệm chứ không theo khung).
   * `AvatarSystem.frame` xoá khi người không còn xin trạng thái niệm chiêu.
   */
  castDecision?: { key: string; allowed: boolean; until: number };
}

/** Quyết định niệm chiêu (xem `AvatarUser.castDecision`) có hiệu lực chừng này ms (đồng hồ cảnh): dài hơn một lần niệm, ngắn hơn hai lần niệm liền nhau. */
export const AVATAR_CAST_DECISION_MS = 1500;

/** Trang cuối đầy tới tỉ lệ này thì tạo trước trang kế ở khung rảnh (#2594): tạo canvas ~2,5 ms thật (14,9 ms ở CPU 6x), không chia nhỏ được, nên làm ngoài khung ghép. */
export const AVATAR_PREWARM_FILL = 0.75;

/**
 * Số trang tạo trước lúc dựng hệ (màn tải), bị kẹp bởi trần trang của bậc (Thấp 2 / Vừa 4 / Cao, Rất cao 4): mỗi trang 1000x416x4 = 1,66 MB, trong ngân sách trang ghép đã tính ở
 * `perf-budget.json` (`pagesByTier`). Đo ở MID 6x với 50 người cùng vào: tạo trước một trang thì đỉnh ghép vẫn dính các lần tạo trang kế (không có khung rảnh), tạo trước đủ trang thì
 * đỉnh còn lại chỉ là một hàng ghép chậm (#2594).
 */
export const AVATAR_PREWARM_PAGES = 4;

/** Số khung có ghép được nhớ để tính `composeP95Ms`. */
const COMPOSE_SAMPLES = 256;

/** Giữ chỗ ngồi tối thiểu (ms) trước khi bị người ưu tiên hơn cướp: người vừa được chỗ không bị đá ra ngay vì người kia vừa nhích gần hơn. */
export const AVATAR_SEAT_HOLD_MS = 2000;
/** Người chưa có chỗ chỉ xin lại sau chừng này (ms) khi hết chỗ. */
const SEAT_RETRY_MS = 250;

/**
 * Ưu tiên (`-khoảng cách tới mình`, px) từ mức này trở lên = mình (ưu tiên 0) và người đứng NGAY cạnh (<= 8 px): được xin hàng niệm chiêu mà không tốn phiếu và được gỡ hàng khác để lấy chỗ.
 * Hẹp có chủ ý (đo CPU 6x, bậc Thấp, 50 người: 2 hàng / giây và nới tới 2 ô quanh mình thì ghép 110 hàng / gỡ 49 mỗi 10 s; 1 hàng / giây và chỉ mình thì 88-93 / 27-34): người sát bên khác vẫn dùng phiếu như người xa.
 */
export const AVATAR_CAST_NEAR_PRIORITY = -8;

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
  /** Số người đang có chỗ ngồi (dùng hình ghép) / số chỗ ngồi tối đa (0 = không giới hạn, kiểu cũ). */
  seated: number;
  seatCap: number;
  /** TỔNG lần một người bị cướp chỗ vì người ưu tiên hơn (đổi chỗ): lớn nghĩa là đám đông đi lại nhiều ở ranh giới chỗ ngồi. */
  seatSwaps: number;
  /** TỔNG lần một hàng niệm chiêu bị từ chối (hết phiếu / hết chỗ) nên hình ghép lùi về `slash` (#2458). */
  castDenied: number;
  /** TỔNG lần được phép xin một hàng niệm chiêu MỚI (đã trừ một phiếu). */
  castGranted: number;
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
  /** Có hàng vừa ghép từ lần kiểm trước: cần xem trang cuối đã đầy tới mức tạo trước trang kế chưa (#2594). */
  private prewarmDue = false;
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
  private castDeniedTotal = 0;
  private castGrantedTotal = 0;
  /** Phiếu xin hàng niệm chiêu mới (xem `castRowsPerSec`) và mốc cộng phiếu gần nhất. */
  private castTokens: number;
  private castTokenAt: number | undefined;
  /** Người đang có chỗ ngồi (dùng hình ghép). */
  private readonly seated = new Set<AvatarUser>();
  private seatSwapsTotal = 0;
  /** Vòng đệm thời gian ghép của các khung có ghép hàng (cho `composeP95Ms`); ghi một ô mỗi khung có ghép, không cấp phát. */
  private readonly composeSamples = new Float64Array(COMPOSE_SAMPLES);
  private composeSampleN = 0;
  /** Người đang giữ hàng cũ (`shown !== want`, #2135); chỉ để đếm cho `stats()`. */
  private readonly held = new Set<AvatarUser>();
  /** Đồng hồ dựng MỘT lần (không cấp phát hàm mới mỗi khung trong `tick`). */
  private readonly clock: () => number;

  constructor(private readonly o: AvatarControllerOptions) {
    this.clock = o.clock ?? (() => performance.now());
    this.castTokens = AvatarController.castBurst(o.castRowsPerSec);
    this.atlas = new RowAtlas({
      cellW: o.cell.w,
      cellH: o.cell.h,
      pageW: o.pageW,
      pageH: o.pageH,
      maxPages: o.maxPages,
    });
    this.surface = new AvatarRowSurface(o.scene, {
      keyPrefix: o.pagePrefix ?? AVATAR_PAGE_KEY_PREFIX,
      cell: o.cell,
      pageW: o.pageW,
      pageH: o.pageH,
      clock: this.clock,
    });
    this.animPrefix = o.animPrefix ?? "av|";
    this.cache = new AvatarRowCache(
      this.atlas,
      {
        assets: (k, st) => o.assets(k, st),
        write: (key, slot, frames, px) => this.surface.write(key, slot, frames, px),
        evict: (key) => this.dropRow(key),
      },
      o.cell,
      o.pad,
    );
  }

  /** Số trang giữ sẵn (không huỷ khi bộ xếp hàng thu nhỏ): `prewarmPages` (mặc định `AVATAR_PREWARM_PAGES`) kẹp trong `[0, maxPages]`. */
  private get warmFloor(): number {
    const n = this.o.prewarmPages ?? AVATAR_PREWARM_PAGES;
    return Math.max(0, Math.min(Number.isNaN(n) ? 0 : Math.floor(n), this.o.maxPages));
  }

  /**
   * Tạo trước các trang đầu (#2594): gọi lúc dựng hệ (màn tải) để lần ghép hàng không phải tạo canvas giữa lúc chơi, kể cả khi đông người vào cùng một lượt (không có khung rảnh).
   * Các trang sau số này được tạo trước ở khung rảnh khi trang cuối đầy (`tick`). Trần trang < 1 thì không tạo gì.
   */
  prewarmInitialPages(): void {
    for (let p = 0; p < this.warmFloor; p++) this.surface.prewarm(p);
  }

  /** Khoá hoạt ảnh Phaser của một khoá hàng. */
  animKeyOf(rowKey: string): string {
    return `${this.animPrefix}${rowKey}`;
  }

  /** Số phiếu tối đa dồn lại (cho phép một loạt niệm chiêu cùng lúc): ít nhất 2, hoặc đúng tốc độ một giây. */
  private static castBurst(perSec: number | undefined): number {
    return perSec === undefined || !Number.isFinite(perSec)
      ? Number.POSITIVE_INFINITY
      : Math.max(2, perSec);
  }

  /**
   * Có nên xin hàng NIỆM CHIÊU `state` cho `user` không (#2458)? `false` thì cảnh (qua `AvatarSystem.frame`) dùng `slash` thay: cùng thân, không thêm ghép / tải trang.
   * `true` khi: không phải trạng thái niệm chiêu; không giới hạn (`castRowsPerSec` vô hạn); chính mình / người đứng ngay cạnh (ưu tiên >= `castNearPriority`); hàng đã sẵn sàng hoặc đã có
   * người xin (dùng chung, không thêm việc); hoặc hàng MỚI mà người đã có chỗ ngồi, trang còn chỗ KHÔNG phải đuổi hàng đi / đứng (xem `RowAtlas.fits`) và còn phiếu (trừ một phiếu).
   * Quyết định được CHỐT một lần cho mỗi lần niệm (`AvatarUser.castDecision`, `AVATAR_CAST_DECISION_MS`): không đổi `slash` <-> `cast_*` giữa một đòn, và bộ đếm tính theo lần niệm.
   */
  castAllowed(
    user: AvatarUser,
    lookKey: string,
    state: AvatarState,
    dir: AvatarDir | Dir8,
    now: number,
    priority: number,
  ): boolean {
    if (!state.startsWith("cast_")) return true;
    const perSec = this.o.castRowsPerSec;
    if (perSec === undefined || !Number.isFinite(perSec)) return true;
    if (priority >= (this.o.castNearPriority ?? AVATAR_CAST_NEAR_PRIORITY)) return true;
    const key = rowCacheKey(lookKey, state, bakedRowOf8(dir).row);
    const locked = user.castDecision;
    if (locked !== undefined && locked.key === key && now < locked.until) return locked.allowed;
    const allowed = this.decideCast(user, key, state, now);
    user.castDecision = { key, allowed, until: now + AVATAR_CAST_DECISION_MS };
    return allowed;
  }

  /** Quyết định MỚI cho hàng niệm chiêu `key` (xem `castAllowed`): có sẵn / đã có người xin thì dùng chung, không thì cần chỗ ngồi + chỗ không đuổi hàng thường + phiếu. */
  private decideCast(user: AvatarUser, key: string, state: AvatarState, now: number): boolean {
    const perSec = this.o.castRowsPerSec ?? Number.POSITIVE_INFINITY;
    const st = this.cache.status(key);
    if (st === "ready" || st === "pending") return true;
    // Hàng mới. Người chưa có chỗ ngồi không được đốt phiếu (`bind` sẽ chưa tạo hàng cho họ, khung sau họ lại xin: cạn phiếu của người khác).
    if (user.seatedAt === undefined) return this.deny();
    const cells = avatarAnimOf(state)?.frames ?? 0;
    if (!this.atlas.fits(cells, isCastRowKey)) return this.deny();
    const burst = AvatarController.castBurst(perSec);
    const last = this.castTokenAt ?? now;
    this.castTokens = Math.min(burst, this.castTokens + (Math.max(0, now - last) / 1000) * perSec);
    this.castTokenAt = now;
    if (this.castTokens < 1) return this.deny();
    this.castTokens -= 1;
    this.castGrantedTotal++;
    return true;
  }

  private deny(): false {
    this.castDeniedTotal++;
    return false;
  }

  /**
   * Hỏi hoạt ảnh cho một người: `lookKey` (ngoại hình + đồ theo trang bị), trạng thái, hướng NHÌN (4 hướng; `left` = lật `right`). Đổi hàng so với lần trước thì tự thả hàng
   * cũ và xin hàng mới. Trả `{ key, flip }` khi hàng đã SẴN SÀNG (ghép xong + đã tải lên GPU), còn lại `null`: cảnh vẽ bản dựng sẵn. `priority` lớn = ghép trước.
   */
  bind(
    user: AvatarUser,
    lookKey: string,
    state: AvatarState,
    dir: AvatarDir | Dir8,
    now: number,
    priority = 0,
  ): AvatarAnim | null {
    // `isAvatarState` so khớp CHÍNH XÁC: `avatarAnimOf` tra đối tượng thường nên với khoá `"constructor"` trả hàm `Object` (truthy) chứ không `undefined`
    const def = isAvatarState(state) ? avatarAnimOf(state) : undefined;
    if (!def) {
      this.unbind(user); // trạng thái lạ (không có trong bảng): bản dựng sẵn
      return null;
    }
    user.prio = priority;
    if (user.seatLost) {
      // bị cướp chỗ từ lần trước: thả hàng NGAY BÂY GIỜ (cảnh đổi sang bản dựng sẵn trong chính lần gọi này), rồi chờ `SEAT_RETRY_MS` mới xin lại
      this.unbind(user);
      user.seatRetryAt = now + SEAT_RETRY_MS;
    }
    if (user.seatedAt === undefined && !this.takeSeat(user, now)) return null; // hết chỗ ngồi: bản dựng sẵn, không xin hàng
    // Tám phía (gói có hàng chéo): hướng trái là LẬT NGANG hàng phải tương ứng (`left` -> `right`, `down_left` -> `down_right`, `up_left` -> `up_right`)
    const { row, flip } = bakedRowOf8(dir);
    const baked: BakedDir | null = def.directional ? row : null;
    const prev = user.want;
    if (!prev || prev.lookKey !== lookKey || prev.state !== state || prev.dir !== baked) {
      // Hàng cũ ĐANG HIỆN (cảnh còn phát hoạt ảnh của nó) thì GIỮ tham chiếu tới khi hàng mới được trả; chưa hiện bao giờ thì thả ngay
      if (prev && prev !== user.shown) this.cache.release(prev);
      user.want = {
        lookKey,
        state,
        dir: baked,
        priority,
        castOnly:
          state.startsWith("cast_") &&
          Number.isFinite(this.o.castRowsPerSec ?? Number.POSITIVE_INFINITY) &&
          priority < (this.o.castNearPriority ?? AVATAR_CAST_NEAR_PRIORITY),
      };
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
    if (user.seatedAt !== undefined) {
      this.seated.delete(user);
      user.seatedAt = undefined;
    }
    user.seatLost = undefined;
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
    // Khung RẢNH (không ghép hàng nào) sau khi có hàng được ghép: trang cuối đầy >= AVATAR_PREWARM_FILL và còn dưới trần thì tạo trước trang kế, ngoài cửa sổ đo ghép (#2594)
    if (r.composed.length > 0) this.prewarmDue = true;
    else if (this.prewarmDue) {
      this.prewarmDue = false;
      const pages = this.atlas.pageCount;
      if (pages >= 1 && pages < this.o.maxPages && this.atlas.lastPageFill() >= AVATAR_PREWARM_FILL)
        this.surface.prewarm(pages);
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
      // các trang đầu (`warmFloor`) giữ sống dù bộ xếp hàng đã bỏ chúng (trống): dựng lại giữa trận mới là việc đắt
      const floor = this.warmFloor;
      this.surface.dropPages(t.droppedPages.filter((p) => p >= floor));
      // trang tạo trước mà bộ xếp hàng đã thu nhỏ qua mất (chỉ giữ các trang đầu và MỘT trang tạo trước ngay sau trang cuối): huỷ phần thừa
      this.surface.dropPages(this.surface.pagesAbove(Math.max(this.atlas.pageCount, floor - 1)));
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
      seated: this.seated.size,
      seatCap: Number.isFinite(this.o.maxSeats ?? Infinity) ? (this.o.maxSeats ?? 0) : 0,
      seatSwaps: this.seatSwapsTotal,
      castDenied: this.castDeniedTotal,
      castGranted: this.castGrantedTotal,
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
    this.seated.clear();
  }

  // ---------------------------------------------------------------- nội bộ

  /**
   * Xin chỗ ngồi cho `user` (đang chưa có). Còn chỗ thì ngồi luôn. Hết chỗ thì chỉ cướp được chỗ của người YẾU NHẤT trong số người đã ngồi đủ `seatMinHoldMs`, và chỉ khi ưu tiên hơn họ
   * quá `seatHysteresis`; người bị cướp được đánh dấu `seatLost` và trả hàng ở lần `bind` kế của chính họ (cảnh rơi về bản dựng sẵn ngay lúc đó). Hết chỗ mà chưa đủ điều kiện thì xin lại sau `SEAT_RETRY_MS`.
   */
  private takeSeat(user: AvatarUser, now: number): boolean {
    const cap = this.o.maxSeats ?? Number.POSITIVE_INFINITY;
    if (!(this.seated.size < cap)) {
      if (now < (user.seatRetryAt ?? Number.NEGATIVE_INFINITY)) return false;
      user.seatRetryAt = now + SEAT_RETRY_MS;
      const minHold = this.o.seatMinHoldMs ?? AVATAR_SEAT_HOLD_MS;
      let weak: AvatarUser | undefined;
      let weakPrio = Number.POSITIVE_INFINITY;
      for (const u of this.seated) {
        if (now - (u.seatedAt ?? now) < minHold) continue;
        const p = u.prio ?? 0;
        if (p < weakPrio) {
          weak = u;
          weakPrio = p;
        }
      }
      if (!weak || (user.prio ?? 0) <= weakPrio + (this.o.seatHysteresis ?? 0)) return false;
      // Nhường chỗ ngay (đếm lại số ngồi) nhưng hàng của người bị cướp còn ghim tới lần `bind` kế của họ (xem `AvatarUser.seatLost`)
      this.seated.delete(weak);
      weak.seatedAt = undefined;
      weak.seatLost = true;
      this.seatSwapsTotal++;
    }
    user.seatedAt = now;
    user.seatRetryAt = undefined;
    this.seated.add(user);
    return true;
  }

  private makeAnim(rowKey: string): void {
    const names = this.surface.frameNames(rowKey);
    const page = this.surface.pageOf(rowKey);
    if (names.length === 0 || page === undefined) return;
    const animKey = this.animKeyOf(rowKey);
    if (this.o.scene.anims.exists(animKey)) this.o.scene.anims.remove(animKey);
    const cut = rowKey.lastIndexOf("|");
    const state = rowKey
      .slice(cut + 1)
      .replace(/-(down_right|up_right|down|up|right)$/, "") as AvatarState;
    const def = avatarAnimOf(state);
    // gói bản 2 có số khung và nhịp riêng (đi 8 khung x 65 ms): phát theo số của gói, không theo nhịp của bộ cũ
    const ms = this.o.frameMs?.(rowKey.slice(0, cut), state);
    this.o.scene.anims.create({
      key: animKey,
      frames: names.map((frame) => ({ key: this.surface.pageKey(page), frame })),
      frameRate: ms ? 1000 / ms : (def?.fps ?? 8),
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
