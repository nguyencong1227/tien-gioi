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
import type { AvatarAnchors } from "./anchors";
import { NO_PAD, paddedCell, type CellPad } from "./compose";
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
  type LayerStoreStats,
} from "./layer-store";
import {
  AVATAR_ART_L0,
  robeBacOf,
  robeDefaults,
  type AvatarArtManifest,
  type AvatarLookSpec,
  avatarLookKey,
  layerPalettesOf,
  weaponArtOf,
} from "./look-assets";
import { rampOf, type DyePalette } from "./dye";
import { AVATAR_PACK_BASE_URL } from "./shared-store";
import { loadV2, type V2Bundle } from "./v2-load";
import { dir4Of8, isDiagonal8, type Dir8 } from "./dir8";
import { greyStageOf } from "./grey-hair";
import {
  V2_KEY_PREFIX,
  eligibleForV2,
  isV2Key,
  stripV2Key,
  v2States,
  type V2Manifest,
} from "./v2-pack";

/**
 * Trang atlas: 25 cột x 8 dòng ô 40x52 = 1000x416 px (~1,66 MB; cỡ U người dùng chốt 21/12, mục 86 + 89; trước đó 21 x 8 ô 48x64 = 1008x512 = 2,06 MB). Phaser 3.90 tải lại CẢ trang mỗi lần `refresh`,
 * nên trang nhỏ rẻ hơn (thiết kế mục 7). Giữ 8 dòng, nới lên 25 cột (cột còn lọt 1024 px): hàng 6 khung xếp 4 hàng / dòng thay vì 3, nên số người ghép trọn bộ L0 (idle + walk + slash x 3 hướng) vừa MỘT trang tăng 3 -> 4 mà trang nhẹ hơn 19 %.
 */
export const AVATAR_PAGE_COLS = 25;
export const AVATAR_PAGE_LINES = 8;

/**
 * Lề ô của gói v2 (đối xứng, px): đo trên 41 kiếm x 755 khung x mọi góc vẽ của gói thật, kiếm vươn khỏi khung 40x52 tới trái 11, phải 9, trên 3, dưới 8 px (idle / walk không bao giờ,
 * die / meditate / chiêu tới ~33-40 % cặp khung x kiếm). Lề x = 11 (lớn hơn của trái / phải: lật hướng trái cần đối xứng), y = 8 (đối xứng để tâm ô trùng tâm khung, `avatarOffsets` không đổi);
 * ô 62 x 68 thay 40 x 52. `compose-pad.test.ts` đo lại trên gói thật: bớt một điểm ảnh là có kiếm bị cắt. CHỈ khi bật gói v2 (cờ `?avatar8=1`): cờ tắt giữ ô 40 x 52 và bộ nhớ như cũ.
 */
export const AVATAR_V2_PAD: CellPad = { x: 11, y: 8 };

/** Trang của gói v2: ô 62 px nên 16 cột (992 px, vẫn <= 1024 như trang bản 1) thay 25: mỗi trang 128 ô thay 200 nhưng chỉ 2,06 MiB thay 1,59 (không phải 3,3). Một hàng v2 dài tối đa 10 khung nên vừa. */
export const AVATAR_V2_PAGE_COLS = 16;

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
/**
 * Gói v2: BA người mỗi trang (bỏ qua `seats`). Trang v2 có 128 ô thay 200 và tám hướng tốn hàng hơn bốn, giữ 6 người / trang thì hàng bị gỡ liên tục (#2004: đo Chrome 55 / 125 / 68 hàng / 10 s);
 * mô phỏng (`avatar-seats-v2.test.ts`) ở ba người / trang gỡ ít hơn 6 người / trang của v2 nhiều lần. Không tăng số trang được: VRAM bậc Thấp / Vừa đã sát trần (`check:budget`).
 */
export const AVATAR_V2_SEATS_PER_PAGE = 3;

/** Người chưa có chỗ chỉ cướp được chỗ khi gần hơn người yếu nhất quá chừng này (px; `priority` của cảnh là -khoảng cách tới mình): 3 ô, chống đổi chỗ liên tục (45 -> 13 lần / phút ở mô phỏng). */
export const AVATAR_SEAT_HYSTERESIS_PX = 96;

/** Đứng / đi yên một động tác chừng này (ms) thì nạp trước tờ chiêu của mình (`AvatarSystem.warmCast`). */
export const CAST_WARM_MS = 1000;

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
  /**
   * Gói hình TÁM HƯỚNG (v2) sống cạnh gói bản 1 (`v2-pack.ts`): có thì tải `manifest.json` của gói, và ngoại hình nào có ĐỦ tờ ở v2 thì vẽ bằng v2 (hàng chéo, động tác ra chiêu mới), còn lại giữ bản 1.
   * Không truyền = chỉ bản 1 như trước. `baseUrl` mặc định `/assets/avatar-v2/`; `fetchJson` / `decode` / `clock` mặc định lấy của hệ này.
   */
  v2?: {
    /** Gói đã nạp chung cả phiên (`sharedV2`): có thì dùng luôn, bỏ qua ba mục dưới. */
    shared?: () => Promise<V2Bundle | null>;
    baseUrl?: string;
    fetchJson?: LayerStoreOptions["fetchJson"];
    decode?: LayerStoreOptions["decode"];
  };
}

/** Phần của trạng thái người chơi (schema) mà hệ này đọc. */
export interface AvatarPlayerView {
  look?: unknown;
  gender: Gender;
  robe?: unknown;
  /** id vũ khí đang trang bị (`Player.weapon`): chọn tờ kiếm + màu kiếm. */
  weapon?: unknown;
  /** Mức tóc bạc theo tuổi (`Player.grey`, 0..3); thiếu / số lạ = 0. */
  grey?: unknown;
}

export interface AvatarFrame {
  step: AvatarStep;
  /** Có khi `step === "use"`. */
  anim: AvatarAnim | null;
  /** Trạng thái hoạt ảnh lớp THỰC SỰ xin / phát (`avatarStateFor` với bộ trạng thái của gói; vd niệm chiêu lùi về `slash` khi gói thiếu thân niệm chiêu), `null` khi gói không có hình nào dùng được. Vệt chiêu theo đúng trạng thái này. */
  state: AvatarState | null;
}

/** Bộ trạng thái rỗng dùng chung (gói chưa sẵn sàng): người đó tạm vẽ bản dựng sẵn. */
const NO_STATES: ReadonlySet<AvatarState> = new Set();

export class AvatarSystem {
  readonly store: AvatarLayerStore;
  readonly controller: AvatarController;
  private readonly states: ReadonlySet<AvatarState>;
  private cachedOffsets: AvatarOffsets | null = null;
  private unregisterPerf: (() => void) | null = null;
  /** Cỡ khung / bảng kê bản 1 (để so với v2). */
  private readonly manifest: AvatarArtManifest;
  private readonly v2Enabled: boolean;
  /** Lề của ô ghép (gói v2: `AVATAR_V2_PAD`; còn lại không lề) */
  private readonly pad: CellPad;
  /** Gói v2 đã sẵn sàng (đã tải + đọc `manifest.json`); `null` = không bật hoặc chưa tải xong (mọi ngoại hình ở bản 1, sẽ tự nâng cấp khi v2 về). */
  private v2: {
    store: AvatarLayerStore;
    pack: V2Manifest;
    states: ReadonlySet<AvatarState> | null;
  } | null = null;
  /** Ngoại hình đã đăng ký ở bản 1 khi bật v2: khoá bản 1 -> thông số, để nâng lên v2 khi v2 về. */
  /** Bảng kê v2 đang tải: chưa quyết gói cho ai (#3569). */
  private v2Loading = false;
  private readonly specs = new Map<string, AvatarLookSpec>();
  /** Ngoại hình của CHÍNH MÌNH đã nạp trước tờ chiêu (`warmCast`). */
  private warmed = "";
  private readonly swordPalettes = new Map<string, DyePalette>();
  /** Khoá bản 1 -> khoá v2 (có `V2_KEY_PREFIX`) hoặc `null` (không đủ tờ ở v2, ở lại bản 1). Chỉ ghi sau khi v2 sẵn sàng. */
  private readonly upgraded = new Map<string, string | null>();

  constructor(o: AvatarSystemOptions) {
    const manifest = o.manifest ?? AVATAR_ART_L0;
    this.manifest = manifest;
    this.v2Enabled = o.v2 !== undefined;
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
    const pad = o.v2 ? AVATAR_V2_PAD : NO_PAD;
    this.pad = pad;
    const cell = paddedCell(AVATAR_FRAME, pad);
    this.controller = new AvatarController({
      scene: o.scene,
      assets: (k, st) =>
        isV2Key(k) ? (this.v2?.store.assets(stripV2Key(k), st) ?? null) : this.store.assets(k, st),
      frameMs: (k, st) => this.anchorsOf(k)?.ms.get(st),
      cell,
      pad,
      pageW: cell.w * (o.v2 ? AVATAR_V2_PAGE_COLS : AVATAR_PAGE_COLS),
      pageH: cell.h * AVATAR_PAGE_LINES,
      maxPages: b.maxPages,
      budgetMs: b.budgetMs,
      maxRows: b.maxRows,
      minUploadGapMs: b.uploadGapMs,
      maxSeats: o.v2 ? b.maxPages * AVATAR_V2_SEATS_PER_PAGE : b.seats,
      seatHysteresis: AVATAR_SEAT_HYSTERESIS_PX,
      castRowsPerSec: b.castRowsPerSec,
    });
    if (o.v2) this.loadV2(o, o.v2);
    // Tạo trước các trang đầu ngay lúc dựng hệ (màn tải, ngoài khung chơi): ghép hàng không phải dựng canvas giữa trận (#2594). Cờ tắt thì `AvatarSystem` không được dựng nên không có trang nào.
    this.controller.prewarmInitialPages();
    // Lớp phủ `?perf=1` (và `perf:mobile` đọc `controller.stats()`): một dòng "av" cho cả hệ (#2004 L7). Đăng ký theo tên: dựng lại cảnh thì dòng mới đè dòng cũ, `destroy` gỡ.
    this.unregisterPerf = registerPerfStat("av", () => {
      const s = this.controller.stats();
      return `hàng ${s.rowsReady} chờ ${s.rowsWaiting + s.rowsPending} trang ${s.pages}/${s.pageCap} ngồi ${s.seated}/${s.seatCap} tải ${s.uploads} ghép ${s.composed} (${Math.round(s.composeMs)} ms)`;
    });
  }

  /**
   * Tải `manifest.json` của gói v2 (một lần, nền): về xong thì dựng kho ảnh riêng cho v2 và từ đó mọi ngoại hình đủ tờ được nâng lên v2 (`keyOf`). Lỗi mạng / bảng kê hỏng / sai bản: ở lại bản 1, không
   * ném (người chơi vẫn hiện bằng gói cũ).
   */
  private loadV2(o: AvatarSystemOptions, cfg: NonNullable<AvatarSystemOptions["v2"]>): void {
    const bundle =
      cfg.shared?.() ??
      loadV2({
        v1: this.manifest,
        baseUrl: cfg.baseUrl,
        fetchJson: cfg.fetchJson ?? o.fetchJson ?? fetchJsonUrl,
        decode: cfg.decode ?? o.decode ?? decodePngUrl,
        clock: o.clock,
        v1Bytes: () => this.store.held(),
      });
    this.v2Loading = true;
    void bundle.then(
      (b) => {
        this.v2Loading = false;
        if (b && !this.v2) this.v2 = { ...b, states: null };
      },
      () => {
        this.v2Loading = false;
      },
    );
  }

  /** Khoá ngoại hình (tệp lớp nạp khi người đó có chỗ ngồi và xin hàng đầu tiên). Gọi khi trang bị / ngoại hình đổi, KHÔNG mỗi khung. */
  lookKeyFor(p: AvatarPlayerView): string {
    const spec: AvatarLookSpec = {
      gender: p.gender,
      look: displayLook(p.look, p.gender),
      defaults: robeDefaults(p.robe),
      bac: robeBacOf(p.robe),
      robe: typeof p.robe === "string" ? p.robe : "",
      weapon: typeof p.weapon === "string" ? p.weapon : "",
      grey: greyStageOf(p.grey),
    };
    if (!this.v2Enabled) return this.store.register(spec, true); // không bật tám hướng: y như trước
    const key = avatarLookKey(spec, this.manifest);
    this.specs.set(key, spec);
    this.keyOf(key); // ghi vào kho của gói được chọn; cảnh vẫn giữ khoá GỐC để gói được chọn lại mỗi khung (tờ v2 lỗi thì lùi về bản 1)
    return key;
  }

  /**
   * Khoá nên dùng BÂY GIỜ cho khoá `lookKey` của cảnh (gọi mỗi khung cho từng người: chỉ tra bảng). Khoá v2: lấy khoá mới nhất của kho v2. Khoá bản 1 khi bật tám hướng: bảng kê v2 CHƯA về thì chưa
   * nạp tờ nào (nạp bản 1 trước rồi mới nâng là giữ thừa cả kho, #3569); về rồi thì ngoại hình đủ tờ đi thẳng v2, còn lại (hoặc gói v2 hỏng) nạp bản 1. Quyết "đủ tờ hay không" một lần.
   * Tờ v2 tải lỗi thì người đó vẽ bằng bản 1 cho tới khi tờ về.
   */
  private keyOf(lookKey: string): string {
    if (isV2Key(lookKey))
      return this.v2 ? V2_KEY_PREFIX + this.v2.store.latest(stripV2Key(lookKey)) : lookKey;
    if (!this.v2Enabled || (!this.v2 && this.v2Loading)) return this.store.latest(lookKey);
    const v2 = this.v2;
    let up = this.upgraded.get(lookKey);
    if (up === undefined) {
      const spec = this.specs.get(lookKey);
      if (!spec) return this.store.latest(lookKey);
      up =
        v2 && eligibleForV2(spec, this.manifest, v2.pack.manifest)
          ? v2.store.register(spec, true)
          : null;
      if (up === null) this.store.register(spec, true);
      this.upgraded.set(lookKey, up);
    }
    if (up === null || !v2) return this.store.latest(lookKey);
    // MỖI khung hỏi lại `latest` của kho v2: tờ từng lỗi nay tải được thì khoá đổi (#3078)
    const k = v2.store.latest(up);
    if (v2.store.broken(k)) {
      v2.store.assets(k, "idle"); // hết hạn chờ thì thử tải lại
      const spec = this.specs.get(lookKey);
      return spec ? this.store.register(spec, true) : this.store.latest(lookKey);
    }
    return V2_KEY_PREFIX + k;
  }

  /** Lề trong suốt quanh khung nguồn của ô ghép hiện dùng (để bù khi tính cỡ hiệu dụng của người chơi: che khuất sau cây...). */
  cellPad(): CellPad {
    return this.pad;
  }

  /** Số liệu kho ảnh của gói v2 (`null` khi không bật hoặc chưa tải xong bảng kê): cho `?perf=1` và test. */
  v2Stats(): LayerStoreStats | null {
    return this.v2?.store.stats() ?? null;
  }

  /** Bảng neo ĐÃ TẢI của gói mà khoá này thuộc về (`null` khi chưa tải xong). */
  private anchorsOf(lookKey: string): AvatarAnchors | null {
    return isV2Key(lookKey) ? (this.v2?.store.loadedAnchors() ?? null) : this.store.loadedAnchors();
  }

  /** Bộ trạng thái có hình của gói mà khoá này thuộc về: bản 1 theo bảng kê; v2 theo bảng neo + nhóm tờ có trong gói (tính một lần khi bảng neo về). */
  private statesOf(lookKey: string): ReadonlySet<AvatarState> {
    if (!isV2Key(lookKey)) return this.states;
    const v2 = this.v2;
    if (!v2) return NO_STATES;
    if (!v2.states) {
      const a = v2.store.loadedAnchors();
      if (!a) return NO_STATES; // bảng neo chưa về: người đó tạm vẽ bản dựng sẵn
      v2.states = v2States(a.anims, v2.pack.groups);
    }
    return v2.states;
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
    lookKey = this.keyOf(lookKey); // nâng lên gói v2 khi đủ tờ; tờ áo theo tên món từng lỗi nay tải được: đổi khoá như đổi đồ (giữ hình cũ tới khi hàng mới ghép xong)
    // Hàng chéo CHỈ có khi bảng neo của gói đã tải khai `diagonals`: hướng chéo mà gói chưa có (gói bản 1, bảng neo chưa tải xong) lùi về bốn phía cũ, không bao giờ xin hàng không tồn tại
    if (isDiagonal8(dir) && !this.anchorsOf(lookKey)?.diagonals) dir = dir4Of8(dir);
    const have = this.statesOf(lookKey);
    let want = avatarStateFor(state, have);
    if (want === null || !want.startsWith("cast_")) user.castDecision = undefined; // hết niệm chiêu: lần niệm sau quyết định lại
    // Hàng niệm chiêu của người ở xa chỉ khi còn phiếu + còn chỗ không phải đuổi hàng khác (#2458); không thì thân `slash` (cùng hàng đã có), vệt cũng theo `f.state`
    if (
      want !== null &&
      want.startsWith("cast_") &&
      have.has("slash") &&
      !this.controller.castAllowed(user, lookKey, want, dir, now, priority)
    )
      want = "slash";
    if (want === null) {
      this.controller.unbind(user);
      return { step: avatarStep(shown, false, null), anim: null, state: null };
    }
    const anim = this.controller.bind(user, lookKey, want, dir, now, priority);
    if (anim && priority === 0) this.warmCast(user, lookKey, have, now);
    // `keep` (cảnh giữ hoạt ảnh cũ) CHỈ khi controller còn giữ hàng đang hiện: đã thả (chờ quá hạn / đã unbind) thì hoạt ảnh cũ có thể đã bị gỡ khỏi trang, phải về bản dựng sẵn (#2134)
    return { step: avatarStep(shown && user.shown !== undefined, true, anim), anim, state: want };
  }

  /**
   * Nạp trước tờ nhóm chiêu của CHÍNH MÌNH (ưu tiên 0), một lần mỗi ngoại hình, khi hình đã lên và giữ nguyên một động tác đủ `CAST_WARM_MS` (đã qua lúc vào cảnh): đợi tới lần niệm đầu
   * mới nạp thì thân đứng yên trong khi hiệu ứng chiêu đã nổ (#4032). Chỉ tải tờ vào kho, không ghép hàng, không chiếm trang. Người khác vẫn nạp khi họ niệm.
   */
  private warmCast(
    user: AvatarUser,
    lookKey: string,
    have: ReadonlySet<AvatarState>,
    now: number,
  ): void {
    if (this.warmed === lookKey || !(now - (user.waitSince ?? now) >= CAST_WARM_MS)) return;
    this.warmed = lookKey;
    if (!have.has("cast_thrust")) return;
    if (isV2Key(lookKey)) this.v2?.store.assets(stripV2Key(lookKey), "cast_thrust");
    else this.store.assets(lookKey, "cast_thrust");
  }

  /**
   * Ngoại hình `lookKey` (khoá của cảnh, từ `lookKeyFor`) có ĐỦ hàng chéo không (gói của nó đã tải bảng neo bản 2 khai `diagonals`)? Gói bản 1 / bảng neo chưa tải xong thì `false`: cảnh chọn hướng bốn
   * phía như cũ. Khoá bản 1 được nâng lên v2 ngay ở lần hỏi này nếu v2 đã sẵn sàng và đủ tờ.
   */
  diagonals(lookKey: string): boolean {
    return this.anchorsOf(this.keyOf(lookKey))?.diagonals === true;
  }

  /**
   * Bảng neo để lấy VỆT theo từng khung (`vet` của gói v2, `vetFrameV2`): chỉ khi ngoại hình `lookKey` đang ở gói v2 VÀ bảng neo đã tải. Gói bản 1 / chưa tải xong thì `null`: cảnh giữ cách tra vệt
   * cũ (theo chỉ số khung thân) y nguyên. Gói v2 đã tải mà khung không khai `vet` nghĩa là khung đó KHÔNG có vệt (không lùi về cách cũ: chỉ số khung v2 không ứng với cột tờ vệt cũ).
   */
  v2Anchors(lookKey: string): AvatarAnchors | null {
    const key = this.keyOf(lookKey);
    return isV2Key(key) ? this.anchorsOf(key) : null;
  }

  /** Bảng nhuộm PHI KIẾM của người này: màu kiếm đang đeo; kiếm mẫu không có màu riêng thì màu viền áo và lam nhạt (bản người dùng duyệt). Nhớ theo ngoại hình. */
  flySwordPalette(lookKey: string): DyePalette | null {
    let p = this.swordPalettes.get(lookKey);
    const spec = this.specs.get(lookKey);
    if (!p && spec) {
      const { weapon, body } = layerPalettesOf(spec, this.manifest);
      p = weaponArtOf(spec, this.manifest).colors ? weapon : { main: body!.sub, sub: rampOf(0x9fdcff) }; // prettier-ignore
      this.swordPalettes.set(lookKey, p!);
    }
    return p ?? null;
  }

  /**
   * Thời lượng (ms) MỘT lượt của trạng thái `state` theo gói mà ngoại hình `lookKey` đang dùng (số khung x `ms` của bảng neo). `null` khi gói không khai nhịp (bản 1) hoặc chưa tải xong: người gọi
   * dùng số của `AVATAR_ANIMS`.
   */
  animMs(lookKey: string, state: AvatarState): number | null {
    const a = this.anchorsOf(this.keyOf(lookKey));
    const ms = a?.ms.get(state);
    const n = a?.anims.get(state)?.count;
    return ms && n ? ms * n : null;
  }

  /** Độ lệch sprite / thanh máu / nhãn của hình ghép, tính từ bảng neo ĐÃ TẢI (null khi chưa tải xong). Tính một lần. */
  offsets(): AvatarOffsets | null {
    if (this.cachedOffsets) return this.cachedOffsets;
    const a = this.store.loadedAnchors();
    if (a) this.cachedOffsets = avatarOffsets(a);
    else this.store.loadAnchors(); // bật tám hướng thì có thể không ai dùng tờ bản 1: vẫn cần bảng neo của nó (#3569)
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
