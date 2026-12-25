// Hệ ngoại hình theo lớp cho cảnh (mục 81, L2 / #1999): gói `AvatarLayerStore` (nạp ảnh lớp) + `AvatarController` (ghép theo hàng, trang canvas dùng chung) thành MỘT đối tượng
// mà `WorldScene` giữ khi cờ `?avatar=lop` bật. Cảnh chỉ gọi: `lookKeyFor` (khi đổi trang bị / ngoại hình), `frame` (mỗi lần cập nhật hoạt ảnh một người), `tick` (mỗi khung),
// `unbind` (người rời), `offsets` (độ lệch sprite / nhãn khi đang hiện bằng hình ghép), `destroy` (đóng cảnh). Không import Phaser: cảnh truyền vào qua giao diện hẹp của controller.
import {
  AVATAR_FRAME,
  displayLook,
  type AvatarDir,
  type AvatarState,
  type Gender,
} from "@tien-gioi/shared";
import type { Tier } from "../quality";
import { registerPerfStat } from "../perf-overlay";
import { avatarOffsets, type AvatarOffsets } from "./avatar-offsets";
import { avatarStateFor, avatarStep, type AvatarStep } from "./avatar-state";
import {
  AvatarController,
  type AvatarAnim,
  type AvatarControllerScene,
  type AvatarUser,
} from "./avatar-controller";
import {
  AvatarLayerStore,
  decodePngUrl,
  fetchJsonUrl,
  type LayerStoreOptions,
} from "./layer-store";
import { AVATAR_ART_L0, robeBacOf, robeDefaults, type AvatarArtManifest } from "./look-assets";
import { AVATAR_PACK_BASE_URL } from "./shared-store";
import { dir4Of8, isDiagonal8, type Dir8 } from "./dir8";

/**
 * Trang atlas: 25 cột x 8 dòng ô 40x52 = 1000x416 px (~1,66 MB; cỡ U người dùng chốt 21/12, mục 86 + 89; trước đó 21 x 8 ô 48x64 = 1008x512 = 2,06 MB). Phaser 3.90 tải lại CẢ trang mỗi lần `refresh`,
 * nên trang nhỏ rẻ hơn (thiết kế mục 7). Giữ 8 dòng, nới lên 25 cột (cột còn lọt 1024 px): hàng 6 khung xếp 4 hàng / dòng thay vì 3, nên số người ghép trọn bộ L0 (idle + walk + slash x 3 hướng) vừa MỘT trang tăng 3 -> 4 mà trang nhẹ hơn 19 %.
 */
export const AVATAR_PAGE_COLS = 25;
export const AVATAR_PAGE_LINES = 8;

/**
 * Ngân sách theo bậc chất lượng (khởi điểm của thiết kế mục 7): số trang, mili giây ghép, số hàng ghép tối đa mỗi khung, và giãn cách tối thiểu giữa hai lần TẢI trang lên GPU
 * (`uploadGapMs`; số đo `perf:mobile` / khởi động hàng loạt ở CPU 6x: mỗi khung đều tải một trang ~2 MB làm 12-16 khung vượt 33 ms trong ~1,3 s đầu, giãn ra thì gộp nhiều hàng vào một lần tải).
 */
export const AVATAR_TIER_BUDGET: Readonly<
  Record<
    Tier,
    {
      maxPages: number;
      budgetMs: number;
      maxRows: number;
      uploadGapMs: number;
      seats: number;
      /** Hàng niệm chiêu MỚI mỗi giây cho người ở xa (#2458; xem `AvatarControllerOptions.castRowsPerSec`). */
      castRowsPerSec: number;
    }
  >
> = {
  low: { maxPages: 2, budgetMs: 2, maxRows: 2, uploadGapMs: 100, seats: 12, castRowsPerSec: 1 },
  mid: { maxPages: 4, budgetMs: 3, maxRows: 3, uploadGapMs: 67, seats: 24, castRowsPerSec: 2 },
  high: { maxPages: 8, budgetMs: 4, maxRows: 4, uploadGapMs: 34, seats: 48, castRowsPerSec: 4 },
  ultra: {
    maxPages: 16,
    budgetMs: 4,
    maxRows: 6,
    uploadGapMs: 0,
    seats: 96,
    castRowsPerSec: Number.POSITIVE_INFINITY,
  },
};

// `seats` = số người cùng dùng hình ghép một lúc = SÁU người mỗi trang (chỗ ngồi của `AvatarController`, #2137). Cơ sở: mô phỏng đám đông 50 người đi lại đổi hướng + chém (`avatar-seats.test.ts`)
// cho thấy mỗi trang 1008x512 chịu được 7-8 người, từ 16 chỗ ở 2 trang (32 ở 4 trang) hàng bắt đầu bị gỡ liên tục; Chrome thật (CPU 4x, 50 bot): không có chỗ ngồi thì bậc Thấp gỡ ~200 hàng / 10 s.
// Sáu (không phải bảy) chừa dư cho người đứng im (`idle`) và các trạng thái hàng thật sẽ thêm. Ai ngoài số chỗ vẽ bản dựng sẵn (người xa nhất), không phải hình ghép chập chờn.
/** Người chưa có chỗ chỉ cướp được chỗ khi gần hơn người yếu nhất quá chừng này (px; `priority` của cảnh là -khoảng cách tới mình): 3 ô, chống đổi chỗ liên tục (45 -> 13 lần / phút ở mô phỏng). */
export const AVATAR_SEAT_HYSTERESIS_PX = 96;

export interface AvatarSystemOptions {
  scene: AvatarControllerScene;
  /** Bậc chất lượng LÚC DỰNG (số trang cố định từ đó; đổi bậc giữa chừng không dựng lại). */
  tier: Tier;
  /** Thư mục gốc của gói hình, có `/` cuối; tệp ở `<baseUrl><cỡ khung>/...` (mặc định `/assets/avatar/`). */
  baseUrl?: string;
  manifest?: AvatarArtManifest;
  /**
   * Kho ảnh lớp có sẵn để DÙNG CHUNG (`sharedLayerStore()`: màn tạo nhân vật đã nạp gói thì vào game khỏi nạp / giải mã lại). Không truyền thì tự dựng kho riêng từ `baseUrl` / `manifest` /
   * bộ nạp bên dưới (test). Kho truyền vào phải cùng `manifest` với hệ này.
   */
  store?: AvatarLayerStore;
  /** Tiêm cho test: bộ nạp JSON / PNG, đồng hồ thử lại của kho ảnh. */
  fetchJson?: LayerStoreOptions["fetchJson"];
  decode?: LayerStoreOptions["decode"];
  clock?: () => number;
}

/** Phần của trạng thái người chơi (schema) mà hệ này đọc. */
export interface AvatarPlayerView {
  look?: unknown;
  gender: Gender;
  robe?: unknown;
  /** id vũ khí đang trang bị (`Player.weapon`): chọn tờ kiếm + màu kiếm. */
  weapon?: unknown;
}

export interface AvatarFrame {
  step: AvatarStep;
  /** Có khi `step === "use"`. */
  anim: AvatarAnim | null;
  /** Trạng thái hoạt ảnh lớp THỰC SỰ xin / phát (`avatarStateFor` với bộ trạng thái của gói; vd niệm chiêu lùi về `slash` khi gói thiếu thân niệm chiêu), `null` khi gói không có hình nào dùng được. Vệt chiêu theo đúng trạng thái này. */
  state: AvatarState | null;
}

export class AvatarSystem {
  readonly store: AvatarLayerStore;
  readonly controller: AvatarController;
  private readonly states: ReadonlySet<AvatarState>;
  private cachedOffsets: AvatarOffsets | null = null;
  private unregisterPerf: (() => void) | null = null;

  constructor(o: AvatarSystemOptions) {
    const manifest = o.manifest ?? AVATAR_ART_L0;
    this.states = new Set(manifest.states);
    this.store =
      o.store ??
      new AvatarLayerStore({
        manifest,
        baseUrl: o.baseUrl ?? AVATAR_PACK_BASE_URL,
        fetchJson: o.fetchJson ?? fetchJsonUrl,
        decode: o.decode ?? decodePngUrl,
        clock: o.clock,
      });
    const b = AVATAR_TIER_BUDGET[o.tier];
    this.controller = new AvatarController({
      scene: o.scene,
      assets: (k, st) => this.store.assets(k, st),
      cell: { w: AVATAR_FRAME.w, h: AVATAR_FRAME.h },
      pageW: AVATAR_FRAME.w * AVATAR_PAGE_COLS,
      pageH: AVATAR_FRAME.h * AVATAR_PAGE_LINES,
      maxPages: b.maxPages,
      budgetMs: b.budgetMs,
      maxRows: b.maxRows,
      minUploadGapMs: b.uploadGapMs,
      maxSeats: b.seats,
      seatHysteresis: AVATAR_SEAT_HYSTERESIS_PX,
      castRowsPerSec: b.castRowsPerSec,
    });
    // Tạo trước các trang đầu ngay lúc dựng hệ (màn tải, ngoài khung chơi): ghép hàng không phải dựng canvas giữa trận (#2594). Cờ tắt thì `AvatarSystem` không được dựng nên không có trang nào.
    this.controller.prewarmInitialPages();
    // Lớp phủ `?perf=1` (và `perf:mobile` đọc `controller.stats()`): một dòng "av" cho cả hệ (#2004 L7). Đăng ký theo tên: dựng lại cảnh thì dòng mới đè dòng cũ, `destroy` gỡ.
    this.unregisterPerf = registerPerfStat("av", () => {
      const s = this.controller.stats();
      return `hàng ${s.rowsReady} chờ ${s.rowsWaiting + s.rowsPending} trang ${s.pages}/${s.pageCap} ngồi ${s.seated}/${s.seatCap} tải ${s.uploads} ghép ${s.composed} (${Math.round(s.composeMs)} ms)`;
    });
  }

  /** Khoá ngoại hình (cũng bắt đầu nạp các tệp lớp còn thiếu). Gọi khi trang bị / ngoại hình đổi, KHÔNG mỗi khung. */
  lookKeyFor(p: AvatarPlayerView): string {
    return this.store.register({
      gender: p.gender,
      look: displayLook(p.look, p.gender),
      defaults: robeDefaults(p.robe),
      bac: robeBacOf(p.robe),
      robe: typeof p.robe === "string" ? p.robe : "",
      weapon: typeof p.weapon === "string" ? p.weapon : "",
    });
  }

  /**
   * Việc cảnh nên làm với một người ở khung này: `use` (phát `anim`), `keep` (giữ hoạt ảnh đang phát) hay `fallback` (bản dựng sẵn). `shown` = lần trước người này đang hiện
   * bằng hình ghép. Trạng thái không có hình (vd `die` của gói L0) thả hàng đang giữ để nhường chỗ cho người khác.
   */
  frame(
    user: AvatarUser,
    lookKey: string,
    state: AvatarState,
    dir: AvatarDir | Dir8,
    shown: boolean,
    now: number,
    priority = 0,
  ): AvatarFrame {
    // Hàng chéo CHỈ có khi bảng neo đã tải khai `diagonals`: hướng chéo mà gói chưa có (gói bản 1, bảng neo chưa tải xong) lùi về bốn phía cũ, không bao giờ xin hàng không tồn tại
    if (isDiagonal8(dir) && !this.diagonals()) dir = dir4Of8(dir);
    lookKey = this.store.latest(lookKey); // tờ áo theo tên món từng lỗi nay tải được: đổi khoá như đổi đồ (giữ hình cũ tới khi hàng mới ghép xong)
    let want = avatarStateFor(state, this.states);
    if (want === null || !want.startsWith("cast_")) user.castDecision = undefined; // hết niệm chiêu: lần niệm sau quyết định lại
    // Hàng niệm chiêu của người ở xa chỉ khi còn phiếu + còn chỗ không phải đuổi hàng khác (#2458); không thì thân `slash` (cùng hàng đã có), vệt cũng theo `f.state`
    if (
      want !== null &&
      want.startsWith("cast_") &&
      this.states.has("slash") &&
      !this.controller.castAllowed(user, lookKey, want, dir, now, priority)
    )
      want = "slash";
    if (want === null) {
      this.controller.unbind(user);
      return { step: avatarStep(shown, false, null), anim: null, state: null };
    }
    const anim = this.controller.bind(user, lookKey, want, dir, now, priority);
    // `keep` (cảnh giữ hoạt ảnh cũ) CHỈ khi controller còn giữ hàng đang hiện: đã thả (chờ quá hạn / đã unbind) thì hoạt ảnh cũ có thể đã bị gỡ khỏi trang, phải về bản dựng sẵn (#2134)
    return { step: avatarStep(shown && user.shown !== undefined, true, anim), anim, state: want };
  }

  /** Gói ngoại hình đang dùng có ĐỦ hàng chéo (bảng neo bản 2 đã tải, `diagonals`)? Chưa tải xong / gói bản 1 thì `false`: cảnh chọn hướng bốn phía như cũ. */
  diagonals(): boolean {
    return this.store.loadedAnchors()?.diagonals === true;
  }

  /** Độ lệch sprite / thanh máu / nhãn của hình ghép, tính từ bảng neo ĐÃ TẢI (null khi chưa tải xong). Tính một lần. */
  offsets(): AvatarOffsets | null {
    if (this.cachedOffsets) return this.cachedOffsets;
    const a = this.store.loadedAnchors();
    if (a) this.cachedOffsets = avatarOffsets(a);
    return this.cachedOffsets;
  }

  tick(now: number): void {
    this.controller.tick(now);
  }

  unbind(user: AvatarUser): void {
    this.controller.unbind(user);
  }

  destroy(): void {
    this.unregisterPerf?.();
    this.unregisterPerf = null;
    this.controller.destroy();
  }
}
