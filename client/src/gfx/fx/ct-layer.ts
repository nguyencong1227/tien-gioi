/**
 * Lớp vẽ hình chiêu TRÙM CT-xx (#2987, CT lát 2): nối tin `bossCast` (+ `warn` đi kèm) với kho tờ CT (`ct-textures.ts`) và kế hoạch vẽ THUẦN (`ct-plan.ts`). Mỗi lần trùm vận chiêu có hình CT thì MỘT sprite (lấy từ pool)
 * hiện đúng lúc đòn nổ, đúng chỗ, đúng hướng, phát hết khung rồi trả pool. Hình CT chỉ THÊM phần trang trí lúc nổ: vùng báo `warn` của máy chủ không bị thay (giảm chuyển động / chưa nạp xong = vẫn chỉ có hình cũ; bậc Thấp dùng bản rút gọn).
 *
 * Hình chiêu thật (loại, bán kính, giờ) lấy từ `info.hinh` của MANIFEST CT, KHÔNG từ `BOSS_BY_KIND`: gói client cắt trường chỉ-máy-chủ của `BOSSES` lúc dựng (xem `CtHinh`); `ct-layer.test.ts` canh tệp này không import `shared`.
 * Ghép `warn` với `bossCast` (K báo ở #2987: hai tin lọc người nhận RIÊNG, người ở mép tầm có thể nhận cái này mà không có cái kia) nên KHÔNG giả định tin kế tiếp là `warn` của chiêu: chỉ nhận một `warn` tròn cho chiêu
 * đang chờ tâm khi (a) tới trong `CT_WARN_WINDOW_MS` kể từ `bossCast`, (b) bán kính khớp hình chiêu thật (`BOSS_BY_KIND`), (c) `ms` khớp `telegraphMs`, (d) tâm không quá xa trùm; thiếu một điều thì bỏ qua và chiêu đó
 * không có hình CT (không vẽ sai chỗ). Chiêu mưa: mỗi `warn` tròn khớp trong cửa sổ cast của trùm là một vòng.
 *
 * Độ sâu: hình rải trên MẶT ĐẤT (vành, vũng, rơi tại chỗ, dịch chuyển, kéo) nằm trên vùng báo trước đòn nhưng dưới mọi thực thể (`CT_GROUND_DEPTH`); hình quanh thân (nón, đường, lao, triệu hồi, giáp, hồi máu)
 * sắp theo hàng y của trùm như hình chiêu HU (`y + 1`). Chiêu `bam` đi theo thân trùm: giữ nguyên độ lệch lúc bắt đầu so với chỗ neo của trùm.
 */
import { uprightScale } from "../mon-fx/frames";
import type Phaser from "phaser";
import { ctFrameAt, ctHuong, ctPlanOf, ctRainPlan, type CtHuong, type CtPlan } from "./ct-plan";
import { CT_STORE_CAP_BY_TIER, type CtHinh, type CtSheetInfo, type CtTier } from "./ct-store";
import type { CtTex } from "./ct-textures";
import { HU_PRIO_OWN } from "./hu-store";

/** Trên vùng báo trước đòn (`WARN_DEPTH` = -4) và vùng bền của người chơi (`HU_PERSIST_DEPTH` = -4,2), dưới mọi thực thể. */
export const CT_GROUND_DEPTH = -3.5;
/** Ghim tờ lâu hơn thời gian phát một chút (ms) để sprite không bao giờ chạm texture đã gỡ. */
export const CT_PIN_MARGIN_MS = 250;
/** `warn` tròn tới trong chừng này ms kể từ `bossCast` mới được ghép với chiêu đang chờ tâm. */
export const CT_WARN_WINDOW_MS = 150;
/** Sai số cho phép giữa bán kính / ms của `warn` và của hình chiêu thật. */
export const CT_WARN_R_TOL = 2;
export const CT_WARN_MS_TOL = 5;
/** Tâm `warn` xa thân trùm quá chừng này (px) thì không phải của chiêu đó. */
export const CT_WARN_MAX_DIST = 1400;
/** Trần số sprite giữ trong pool. */
export const CT_POOL_MAX = 12;
/** Cửa sổ nhận `warn` của chiêu mưa sau lượt vận cuối (ms): vòng cuối báo muộn hơn `bossCast.ms` một chút. */
export const CT_RAIN_TAIL_MS = 400;

const CAN_TAM = new Set<string>(["circleAt", "pool", "blink"]);
/** Độ sâu của hình quanh thân: trên hàng y của nó VÀ trên thân trùm (trùm đứng sau cây được nâng độ sâu, `monsterDepth` ở WorldScene, nên `y + 1` có lúc nằm dưới thân). */
const overBoss = (y: number, boss: { depth: number } | undefined): number =>
  Math.max(y, boss?.depth ?? y) + 1;
const MAT_DAT = new Set<string>(["circleAt", "pool", "blink", "ring", "pull", "rain"]);

/** Phần của `CtTextures` mà lớp này dùng (để test bằng đối tượng giả). */
export interface CtTexApi {
  idOf(boss: string, chieu: string): string | undefined;
  info(id: string): CtSheetInfo | undefined;
  get(id: string): CtTex | undefined;
  pin(id: string, ms: number): void;
  requestAbility(boss: string, chieu: string, prio?: number, huong?: CtHuong): void;
  prefetchBoss(boss: string): void;
}

export interface CtLayerDeps {
  textures: CtTexApi;
  tier: () => CtTier;
  reduced: () => boolean;
  alive: (key: string) => boolean;
  /** Chỗ neo của thân trùm `by` (cùng hệ toạ độ với `x`, `y` của `bossCast`) hoặc `undefined` khi không còn. */
  anchor: (by: string) => { x: number; y: number; depth: number } | undefined;
}

export interface CtCastArgs {
  by: string;
  /** `BossDef.kind` (`monKind` của trùm) */
  boss: string;
  ability: string;
  x: number;
  y: number;
  angle?: number;
  /** `bossCast.ms` NGUYÊN (để khớp với `warn.ms`) */
  ms: number;
  /** Như `ms` nhưng đã rút theo RTT (`warnShownMs`): đòn nổ sau chừng này trên màn của người xem */
  shownMs: number;
  now: number;
}
export interface CtWarnArgs {
  x: number;
  y: number;
  r: number;
  ms: number;
  shownMs: number;
  now: number;
}

interface Pending {
  by: string;
  boss: string;
  ability: string;
  hinh: CtHinh;
  castAt: number;
  /** Hạn bỏ (ms đồng hồ cảnh): quá thì không còn đáng vẽ */
  until: number;
  rawMs: number;
  cast: { x: number; y: number; angle?: number; ms: number };
  centre?: { x: number; y: number };
  /** Chiêu mưa: một vòng, `rain` mang tâm + giờ của vòng đó */
  rain?: { x: number; y: number; ms: number };
}
interface RainWindow {
  by: string;
  boss: string;
  ability: string;
  hinh: CtHinh & { r: number; count: number; gapMs: number };
  tele: number;
  from: number;
  until: number;
}
interface Item {
  s: Phaser.GameObjects.Sprite;
  key: string;
  id: string;
  by: string;
  plan: CtPlan;
  start: number;
  frame: number;
  /** Hình rải trên mặt đất: độ sâu cố định `CT_GROUND_DEPTH`; còn lại theo hàng y */
  ground: boolean;
  /** Hồi máu: hình chạy SUỐT lúc vận công (không có "đòn nổ"), nên bị cắt / bỏ chiêu thì phải dừng theo */
  channel: boolean;
  /** `bam`: độ lệch so với chỗ neo của trùm lúc bắt đầu */
  dx: number;
  dy: number;
}

export interface CtLayerStats {
  active: number;
  pooled: number;
  pending: number;
  played: number;
  /** Bỏ vì không ghép được `warn` / tờ không có / dữ liệu hỏng */
  dropped: number;
  /** `dropped` chia theo lý do (chẩn đoán): hết hạn chờ tờ, thiếu `warn`, không lập được kế hoạch, tờ về muộn */
  droppedBy: Readonly<Record<"hetHan" | "thieuWarn" | "khongKeHoach" | "veMuon", number>>;
}

const expectedR = (s: CtHinh): number | undefined =>
  s.t === "circleAt" || s.t === "pool" || s.t === "blink" ? s.r : undefined;

export class CtLayer {
  private pending: Pending[] = [];
  private rains: RainWindow[] = [];
  private readonly active: Item[] = [];
  private readonly pool: Phaser.GameObjects.Sprite[] = [];
  private played = 0;
  private dropped = 0;
  /** Giờ cảnh ở lần `update` gần nhất (cho `cancel` biết sprite đã tới giờ nổ chưa) */
  private lastNow = 0;
  private readonly droppedBy = { hetHan: 0, thieuWarn: 0, khongKeHoach: 0, veMuon: 0 };
  /** Trùm đã xin tải sẵn ở bậc `prefetchTier` (đổi bậc thì xin lại: kho đã bị dọn) */
  private readonly prefetched = new Set<string>();
  private prefetchTier: CtTier | null = null;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly d: CtLayerDeps,
  ) {}

  private enabled(): boolean {
    return !this.d.reduced() && CT_STORE_CAP_BY_TIER[this.d.tier()] > 0;
  }

  /**
   * Trùm `boss` (`BossDef.kind`) đang ở gần người chơi: xin tải SẴN các tờ CT của trùm đó (một lần mỗi trùm mỗi bậc; chỉ tới hết chỗ trống của kho) để lần vận chiêu ĐẦU TIÊN đã có hình: tờ nạp mất vài trăm ms
   * trở lên trên máy chậm, trong khi báo trước chỉ ~1 s (tờ về sau lúc đòn nổ thì chiêu đó không có hình CT).
   */
  prefetch(boss: string): void {
    if (!this.enabled() || typeof boss !== "string" || boss === "") return;
    const tier = this.d.tier();
    if (this.prefetchTier !== tier) {
      this.prefetched.clear();
      this.prefetchTier = tier;
    }
    if (this.prefetched.has(boss)) return;
    this.prefetched.add(boss);
    this.d.textures.prefetchBoss(boss);
  }

  /** Trùm bắt đầu vận chiêu. Chiêu không có hình CT (hoặc giảm chuyển động) thì không làm gì. */
  onCast(a: CtCastArgs): void {
    if (!this.enabled()) return;
    if (!Number.isFinite(a.x + a.y + a.ms + a.shownMs)) return;
    // hướng lên / xuống tính như đòn nón / đường / lao; chiêu không có tờ phụ thì kho tự dùng tờ gốc
    this.d.textures.requestAbility(a.boss, a.ability, HU_PRIO_OWN, ctHuong("line", a.angle));
    this.prefetch(a.boss); // các chiêu còn lại của trùm này: lần vận sau đã có hình
    // hình chiêu thật nằm ở manifest: chưa về (lần đầu thấy trùm trên máy rất chậm) thì chiêu này không có hình CT, các lần sau có
    const id = this.d.textures.idOf(a.boss, a.ability);
    const hinh = id ? this.d.textures.info(id)?.hinh : undefined;
    if (!hinh) return;
    if (hinh.t === "rain") {
      if (hinh.r === undefined || hinh.count === undefined || hinh.gapMs === undefined) return;
      this.rains.push({
        by: a.by,
        boss: a.boss,
        ability: a.ability,
        hinh: { ...hinh, r: hinh.r, count: hinh.count, gapMs: hinh.gapMs },
        tele: hinh.tele,
        from: a.now,
        until: a.now + a.shownMs + CT_RAIN_TAIL_MS + hinh.gapMs * Math.max(0, hinh.count - 1),
      });
      return;
    }
    this.pending.push({
      by: a.by,
      boss: a.boss,
      ability: a.ability,
      hinh,
      castAt: a.now,
      until: a.now + a.shownMs + 4000,
      rawMs: a.ms,
      cast: { x: a.x, y: a.y, angle: a.angle, ms: a.shownMs },
    });
  }

  /** Một `warn` tròn tới: cấp tâm cho chiêu đang chờ, hoặc là một vòng của chiêu mưa. Không khớp thì bỏ qua. */
  onWarn(w: CtWarnArgs): void {
    if (!this.enabled() || !Number.isFinite(w.x + w.y + w.r + w.ms + w.shownMs)) return;
    for (const r of this.rains) {
      if (w.now < r.from || w.now > r.until) continue;
      if (Math.abs(w.r - r.hinh.r) > CT_WARN_R_TOL || Math.abs(w.ms - r.tele) > CT_WARN_MS_TOL)
        continue;
      if (!this.near(r.by, w.x, w.y)) continue;
      this.pending.push({
        by: r.by,
        boss: r.boss,
        ability: r.ability,
        hinh: r.hinh,
        castAt: w.now,
        until: w.now + w.shownMs + 4000,
        rawMs: w.ms,
        cast: { x: w.x, y: w.y, ms: w.shownMs },
        rain: { x: w.x, y: w.y, ms: w.shownMs },
      });
      return;
    }
    for (const p of this.pending) {
      if (p.centre || p.rain || !CAN_TAM.has(p.hinh.t)) continue;
      if (w.now - p.castAt > CT_WARN_WINDOW_MS) continue;
      const er = expectedR(p.hinh);
      if (er === undefined || Math.abs(w.r - er) > CT_WARN_R_TOL) continue;
      if (Math.abs(w.ms - p.rawMs) > CT_WARN_MS_TOL) continue;
      if (Math.hypot(w.x - p.cast.x, w.y - p.cast.y) > CT_WARN_MAX_DIST) continue;
      p.centre = { x: w.x, y: w.y };
      return;
    }
  }

  private near(by: string, x: number, y: number): boolean {
    const a = this.d.anchor(by);
    return !a || Math.hypot(x - a.x, y - a.y) <= CT_WARN_MAX_DIST;
  }

  /** Mỗi khung: dựng sprite cho chiêu đã đủ điều kiện, đổi khung theo giờ, thả sprite hết giờ / mất texture / mất trùm. */
  update(now: number): void {
    this.lastNow = now;
    if (this.pending.length > 0) this.resolve(now);
    for (let i = this.active.length - 1; i >= 0; i--) {
      const it = this.active[i]!;
      const el = now - it.start;
      if (el >= it.plan.delayMs + it.plan.durationMs || !this.d.alive(it.key)) {
        this.release(i);
        continue;
      }
      if (it.plan.bam) {
        const a = this.d.anchor(it.by);
        if (!a) {
          this.release(i);
          continue;
        }
        it.s.setPosition(a.x + it.dx, a.y + it.dy);
        if (!it.ground) it.s.setDepth(overBoss(a.y + it.dy, a));
      }
      const f = ctFrameAt(it.plan, el);
      if (f < 0) {
        it.s.setVisible(false); // chưa tới giờ
        continue;
      }
      it.s.setVisible(true);
      if (f !== it.frame) {
        it.frame = f;
        it.s.setFrame(f);
      }
    }
  }

  private resolve(now: number): void {
    const keep: Pending[] = [];
    for (const p of this.pending) {
      if (now > p.until) {
        this.drop("hetHan");
        continue;
      }
      // chiêu rơi tại chỗ / vũng / dịch chuyển mà quá hạn ghép `warn` vẫn chưa có tâm: bỏ (không vẽ sai chỗ)
      if (CAN_TAM.has(p.hinh.t) && !p.centre) {
        if (now - p.castAt > CT_WARN_WINDOW_MS) this.drop("thieuWarn");
        else keep.push(p); // `warn` tới ở khung sau `bossCast`: còn trong cửa sổ thì chờ, lập kế hoạch lúc này là mất hình
        continue;
      }
      const id = this.d.textures.idOf(p.boss, p.ability);
      const info = id ? this.d.textures.info(id) : undefined;
      if (!id || !info) {
        keep.push(p); // manifest chưa về: chờ; về rồi mà chiêu không có tờ thì `idOf` vẫn `undefined` tới hết hạn
        continue;
      }
      // chiêu có vật đứng, đòn lên / xuống: dùng tờ phụ; tới lúc nổ mà tờ phụ chưa về thì đành xoay tờ gốc nếu tờ gốc đã có
      const huong = ctHuong(p.hinh.t, p.cast.angle);
      const phu = huong && info.doc?.[huong];
      const infoPhu = phu ? this.d.textures.info(phu) : undefined;
      const dungPhu =
        !!phu && !!infoPhu && (now - p.castAt < p.cast.ms || !!this.d.textures.get(phu));
      const plan = p.rain
        ? ctRainPlan(id, info, p.rain.x, p.rain.y, p.rain.ms)
        : dungPhu
          ? ctPlanOf(phu, infoPhu, p.hinh, p.cast, p.centre, huong)
          : ctPlanOf(id, info, p.hinh, p.cast, p.centre);
      if (!plan) {
        this.drop("khongKeHoach");
        continue;
      }
      const tex = this.d.textures.get(plan.id);
      if (!tex || !this.d.alive(tex.key)) {
        this.d.textures.requestAbility(p.boss, p.ability, HU_PRIO_OWN, huong);
        keep.push(p);
        continue;
      }
      if (now - p.castAt >= plan.delayMs + plan.durationMs) {
        this.drop("veMuon"); // tờ về quá muộn: đòn đã nổ xong
        continue;
      }
      this.spawn(p, plan, tex);
    }
    this.pending = keep;
    this.rains = this.rains.filter((r) => now <= r.until);
  }

  private drop(why: keyof CtLayer["droppedBy"]): void {
    this.dropped++;
    this.droppedBy[why]++;
  }

  private spawn(p: Pending, plan: CtPlan, tex: CtTex): void {
    this.d.textures.pin(plan.id, plan.delayMs + plan.durationMs + CT_PIN_MARGIN_MS);
    const s = this.take(tex.key);
    const scale = plan.scale * tex.phong; // bậc Thấp: tờ thu nhỏ, phóng lại cho đúng tầm
    const ground = MAT_DAT.has(p.hinh.t);
    const boss = this.d.anchor(p.by);
    s.setPosition(plan.x, plan.y)
      .setOrigin(plan.originX, plan.originY)
      .setRotation(plan.rotation)
      .setScale(plan.flipX ? -scale : scale, uprightScale(plan.rotation, scale))
      .setDepth(ground ? CT_GROUND_DEPTH : overBoss(plan.y, boss))
      .setAlpha(1)
      .setVisible(false)
      .setActive(true);
    s.setFrame(0);
    const a = plan.bam ? boss : undefined;
    this.active.push({
      s,
      key: tex.key,
      id: plan.id,
      by: p.by,
      plan,
      start: p.castAt,
      frame: -1,
      ground,
      channel: p.hinh.t === "heal",
      dx: a ? plan.x - a.x : 0,
      dy: a ? plan.y - a.y : 0,
    });
    this.played++;
  }

  /**
   * HUỶ hình chiêu chưa nổ của trùm `by` (máy chủ bỏ chiêu đang vận khi trùm sang giai đoạn mới `enterPhase`, khi chiêu hồi máu bị CẮT, khi trùm chết / bị gỡ): bỏ mục đang chờ (kể cả các vòng mưa đã báo), sprite chưa tới giờ nổ
   * và hình hồi máu đang vận. Hình ĐÃ nổ (đang phát nốt khung) và giáp đang bám thân (máy chủ không huỷ giáp khi đổi giai đoạn) chạy tiếp, trừ khi `tatCa` (trùm chết / bị gỡ: bỏ hết, kể cả giáp đang lặp).
   */
  cancel(by: string, tatCa = false): void {
    this.pending = this.pending.filter((p) => p.by !== by);
    this.rains = this.rains.filter((r) => r.by !== by);
    const now = this.lastNow;
    for (let i = this.active.length - 1; i >= 0; i--) {
      const it = this.active[i]!;
      if (it.by !== by) continue;
      const chuaNo = now - it.start < it.plan.noMs;
      if (tatCa || chuaNo || it.channel) this.release(i);
    }
  }

  /** Texture `key` sắp bị gỡ: thả mọi sprite đang dùng nó. */
  dropKey(key: string): void {
    for (let i = this.active.length - 1; i >= 0; i--)
      if (this.active[i]!.key === key) this.release(i);
    for (const s of this.pool) if (s.texture?.key === key) s.setTexture("__DEFAULT");
  }

  /** Đổi bản đồ / đóng cảnh: thả hết (pool giữ lại). */
  clear(): void {
    for (let i = this.active.length - 1; i >= 0; i--) this.release(i);
    this.pending = [];
    this.rains = [];
    this.prefetched.clear();
  }

  destroy(): void {
    this.clear();
    for (const s of this.pool) s.destroy();
    this.pool.length = 0;
  }

  stats(): CtLayerStats {
    return {
      active: this.active.length,
      pooled: this.pool.length,
      pending: this.pending.length,
      played: this.played,
      dropped: this.dropped,
      droppedBy: { ...this.droppedBy },
    };
  }

  private take(key: string): Phaser.GameObjects.Sprite {
    const s = this.pool.pop();
    if (s) return s.setTexture(key, 0);
    return this.scene.add.sprite(0, 0, key, 0);
  }

  private release(i: number): void {
    const it = this.active[i]!;
    this.active.splice(i, 1);
    it.s.setVisible(false).setActive(false);
    if (this.pool.length < CT_POOL_MAX) this.pool.push(it.s);
    else it.s.destroy();
  }
}
