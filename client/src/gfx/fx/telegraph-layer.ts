/**
 * Lớp vẽ báo trước đòn (`warn`) và đạn tầm xa (`bolt`) của quái (M7.7, #508). Phần tính (kiểm tin, hình học, thời gian) ở `telegraph.ts` (thuần, có test); ở đây chỉ có
 * Graphics từ POOL và vòng cập nhật mỗi khung. Không hạt Phaser nên KHÔNG tốn ngân sách emitter của `FxBudget`; thay vào đó có trần riêng theo bậc chất lượng
 * (`telegraphLimits`). Vượt trần thì TÁI DÙNG cái sắp hết hạn nhất thay vì bỏ tin mới: vùng báo là thông tin để người chơi né, bỏ mất còn tệ hơn vẽ thô.
 *
 * Không cấp phát trong vòng cập nhật: mảng đỉnh dựng sẵn (`scratch`), vị trí đạn ghi vào đối tượng dùng lại.
 */
import type Phaser from "phaser";
import {
  WARN_MAX_ARC_STEPS,
  boltAlive,
  boltAlpha,
  clipBoltToWall,
  boltPosition,
  boltTrailCount,
  boltTravelled,
  planBolt,
  planWarn,
  telegraphLimits,
  warnAlive,
  warnArtParams,
  warnArcSteps,
  warnFillAlpha,
  warnOutlineAlpha,
  warnBurst,
  warnPolygon,
  warnCovers,
  warnProgress,
  type BoltMsg,
  type BoltPlan,
  type Pt,
  type WarnMsg,
  type WarnPlan,
} from "./telegraph";
import { warnShownMs } from "../../net-latency";
import { facesLeft, flyFrame, hitFrame, type BoltSkin } from "../mon-fx/frames";

/** Phía trên nền + vòng trấn (-5), dưới mọi thực thể (độ sâu = y >= 0): vùng báo nằm DƯỚI chân người và quái, không che chữ / hình. */
export const WARN_DEPTH = -4;
/** Viền thứ hai vẽ TRÊN tán cây (chỉ vùng báo có cây phủ, #2777): mảnh và nhạt hơn viền dưới đất, không tô. */
export const CANOPY_LINE_WIDTH = 1.5;
export const CANOPY_LINE_ALPHA = 0.7;
/** Đạn vẽ trên thực thể cùng hàng (như vệt chém `y + 1`). */
export const BOLT_DEPTH_OFFSET = 2;
/** Màu vùng báo: đỏ cam nóng cho dễ nhận (đạn có màu theo hệ riêng). */
export const WARN_FILL = 0xff4030;
export const WARN_LINE = 0xffb090;
/** Sóng xung kích lúc đòn tròn đáp xuống: chớp vàng nóng phủ vòng, vòng sóng lõi trắng ấm viền đỏ thẫm (đọc rõ cả trên nền nhạt như băng nguyên). */
export const BURST_FLASH = 0xffd27a;
export const BURST_CORE = 0xfff4dc;
export const BURST_EDGE = 0x8a1c10;
/** Nét lót đỏ thẫm (`BURST_EDGE`) dưới viền vùng báo: rộng hơn viền bấy nhiêu px (chia đều hai bên) và độ đậm. */
export const OUTLINE_EDGE_EXTRA = 3;
export const OUTLINE_EDGE_ALPHA = 0.7;
/** Bước vệt đuôi đạn (px) và bán kính lõi / quầng sáng. */
const TRAIL_STEP = 8;
const BOLT_CORE = 4;
const BOLT_GLOW = 9;
/**
 * Viền tối quanh lõi đạn: đạn nhạt (băng, trắng) và đạn cùng màu nền (độc xanh trên cỏ) vẫn thấy rõ trên nền sáng; lõi + viền = 5,5 px ~ `BOLT_RADIUS` (6 px) mà máy chủ
 * dùng để tính trúng, nên hình đạn không nhỏ hơn vùng trúng thật (người chơi né theo hình).
 */
export const BOLT_OUTLINE_COLOR = 0x1a1410;
export const BOLT_OUTLINE_WIDTH = 1.5;
/** Phần ngoài khung nhìn vẫn được vẽ (đạn / vùng báo to đang trượt vào màn hình). */
const VIEW_PAD = 160;

/** Hình vùng báo vẽ bằng shader (`warn-art.ts`); `so` = số đo của `warnArtParams`. */
export type WarnImage = Phaser.GameObjects.Image & { so?: number[] };

export interface TelegraphDeps {
  /** Ngân sách emitter của bậc chất lượng hiện tại (đọc mỗi lần phát: đổi bậc có hiệu lực ngay). */
  emitterBudget: () => number;
  /** Giảm chuyển động: nét viền đứng yên (không nhịp thở). */
  reduced: () => boolean;
  /** Điểm (x, y) cách khung nhìn quá `pad` px thì không cần vẽ. */
  inView: (x: number, y: number, pad: number) => boolean;
  /**
   * Vị trí + bán kính thân của CHÍNH MÌNH (px thế giới): vùng báo đang bao lấy mình thì nét viền sáng trắng dày hơn và gọi `onDanger` MỘT lần cho vùng đó
   * ("bạn đang trong vùng nguy hiểm"). Bỏ trống thì không phân biệt (mọi vùng như nhau).
   */
  player?: () => { x: number; y: number; r: number } | null;
  /** Gọi đúng một lần cho mỗi vùng báo lúc mình lần đầu bị nó bao (và đòn chưa đáp), để phát tiếng báo. */
  onDanger?: (plan: WarnPlan) => void;
  /**
   * Điểm (x, y) có phải ô chặn không (`map.isBlockedPx`): máy chủ dừng đạn ở ô chặn nên hình cũng cắt tầm bay ở đó (không vẽ đạn xuyên tường). Bỏ trống thì đạn bay hết
   * tầm như tin báo.
   */
  isBlocked?: (x: number, y: number) => boolean;
  /** Độ sâu ngay trên tán cây nếu có cây phủ lên vùng bán kính `r` quanh (x, y), `null` khi trống (không vẽ viền thứ hai). Hỏi một lần lúc nhận tin: cây đứng yên. */
  canopyDepth?: (x: number, y: number, r: number) => number | null;
  /** Hình nhiều khung của viên đạn này, theo loài bắn hoặc theo hệ (#2942, mục 144); `null` / bỏ trống thì vẽ chấm tròn bằng nét. */
  boltSkin?: (m: BoltMsg) => BoltSkin | null;
  /** Dựng một hình vùng báo BD (#2942); `null` / bỏ trống thì vẽ vùng bằng nét. */
  warnImage?: () => WarnImage | null;
}

interface WarnItem {
  g: Phaser.GameObjects.Graphics;
  /** Viền trên tán cây (từ cùng pool); `null` = không có cây phủ */
  top: Phaser.GameObjects.Graphics | null;
  /** Hình BD; có nó thì `g` để trống */
  art: WarnImage | null;
  plan: WarnPlan;
  start: number;
  /** Mình đang đứng trong vùng này (cập nhật mỗi khung) và đã báo động cho vùng này chưa */
  danger: boolean;
  alerted: boolean;
}
interface BoltItem {
  g: Phaser.GameObjects.Graphics;
  /** Hình nhiều khung; có nó thì `g` ẩn */
  img: Phaser.GameObjects.Image | null;
  skin: BoltSkin | null;
  /** Chỗ vỡ khi hình vỡ nằm trên mặt đất (chân người trúng); `null` = tại chỗ đạn đang bay */
  ground: { x: number; y: number } | null;
  plan: BoltPlan;
  start: number;
  /** Đường bay bị ô chặn cắt: tới nơi thì vỡ */
  walled: boolean;
  /** Mốc trúng (máy chủ báo, hoặc chạm tường); -1 = đang bay */
  hitAt: number;
}
const newBolt = (g: Phaser.GameObjects.Graphics, plan: BoltPlan, start: number): BoltItem => ({
  g,
  img: null,
  skin: null,
  ground: null,
  plan,
  start,
  walled: false,
  hitAt: -1,
});
/** Tin `dmg` của người chơi cách đạn trong khoảng này (px) thì coi là đạn đó trúng: bán kính trúng 6 + thân người 11 + quãng bay của một tick máy chủ. */
const HIT_NEAR = 40;

export interface TelegraphStats {
  warns: number;
  bolts: number;
  /** Số cái đang được vẽ (trong khung nhìn) */
  drawnWarns: number;
  drawnBolts: number;
  /** Tổng đã nhận / số lần tái dùng vì vượt trần / tin bị bỏ vì không hợp lệ */
  spawnedWarns: number;
  spawnedBolts: number;
  recycledWarns: number;
  recycledBolts: number;
  /** Số lần báo động "mình đang trong vùng báo" (mỗi vùng tối đa một lần) */
  dangerAlerts: number;
  rejected: number;
  peakWarns: number;
  peakBolts: number;
  /** Số Graphics đã tạo (pool) */
  graphics: number;
}

export class TelegraphLayer {
  private readonly warns: WarnItem[] = [];
  private readonly bolts: BoltItem[] = [];
  private readonly pool: Phaser.GameObjects.Graphics[] = [];
  private readonly imgPool: Phaser.GameObjects.Image[] = [];
  private readonly artPool: WarnImage[] = [];
  private readonly scratch: Pt[] = Array.from({ length: WARN_MAX_ARC_STEPS + 2 }, () => ({
    x: 0,
    y: 0,
  }));
  private readonly pos: Pt = { x: 0, y: 0 };
  private created = 0;
  private spawnedWarns = 0;
  private spawnedBolts = 0;
  private recycledWarns = 0;
  private recycledBolts = 0;
  private rejected = 0;
  private dangerAlerts = 0;
  private peakWarns = 0;
  private peakBolts = 0;
  private drawnWarns = 0;
  private drawnBolts = 0;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly deps: TelegraphDeps,
  ) {}

  private take(): Phaser.GameObjects.Graphics {
    const g = this.pool.pop();
    if (g) return g;
    this.created++;
    return this.scene.add.graphics();
  }

  private release(g: Phaser.GameObjects.Graphics): void {
    g.clear();
    g.setVisible(false);
    this.pool.push(g);
  }

  /**
   * Nhận tin `warn`. `false` khi tin không hợp lệ. `rttMs` (trung vị RTT, `null` / bỏ trống = chưa biết) rút ngắn thời gian đếm tới "đầy" theo
   * `warnShownMs` (`net-latency.ts`, #873): vùng đầy đúng lúc input cuối còn tác dụng thay vì sau hạn chót ~RTT; nội dung tin không đổi.
   */
  warn(m: WarnMsg, now: number, rttMs?: number | null): boolean {
    const planned = planWarn(m);
    if (!planned) {
      this.rejected++;
      return false;
    }
    const plan = rttMs == null ? planned : { ...planned, ms: warnShownMs(planned.ms, rttMs) };
    const cap = telegraphLimits(this.deps.emitterBudget()).warns;
    let item: WarnItem;
    if (this.warns.length >= cap) {
      // tái dùng cái sắp đáp nhất (còn ít thời gian nhất): người chơi đã thấy nó đủ lâu
      let k = 0;
      let soonest = Infinity;
      for (let i = 0; i < this.warns.length; i++) {
        const end = this.warns[i].start + this.warns[i].plan.ms;
        if (end < soonest) {
          soonest = end;
          k = i;
        }
      }
      const cu = this.warns[k];
      if (cu.top) this.release(cu.top);
      this.releaseArt(cu);
      item = { g: cu.g, top: null, art: null, plan, start: now, danger: false, alerted: false };
      this.warns[k] = item;
      this.recycledWarns++;
    } else {
      item = {
        g: this.take(),
        top: null,
        art: null,
        plan,
        start: now,
        danger: false,
        alerted: false,
      };
      this.warns.push(item);
    }
    item.g.setPosition(plan.x, plan.y).setDepth(WARN_DEPTH).setAlpha(1).setVisible(true);
    const cao = this.deps.canopyDepth?.(plan.x, plan.y, plan.r) ?? null;
    if (cao !== null) {
      item.top = this.take();
      item.top.setPosition(plan.x, plan.y).setDepth(cao).setAlpha(1).setVisible(true);
    }
    // bậc Thấp / giảm chuyển động: giữ hình vẽ bằng nét
    if (telegraphLimits(this.deps.emitterBudget()).detail && !this.deps.reduced())
      item.art = this.artPool.pop() ?? this.deps.warnImage?.() ?? null;
    item.art?.setPosition(plan.x, plan.y).setDepth(WARN_DEPTH);
    this.spawnedWarns++;
    this.peakWarns = Math.max(this.peakWarns, this.warns.length);
    this.drawWarn(item, now);
    return true;
  }

  /** Nhận tin `bolt`. `false` khi tin không hợp lệ. */
  bolt(m: BoltMsg, now: number): boolean {
    const planned = planBolt(m);
    if (!planned) {
      this.rejected++;
      return false;
    }
    const plan = clipBoltToWall(planned, this.deps.isBlocked);
    const cap = telegraphLimits(this.deps.emitterBudget()).bolts;
    let item: BoltItem;
    if (this.bolts.length >= cap) {
      // tái dùng viên bay lâu nhất (xa điểm bắn nhất, người chơi ít còn để ý)
      let k = 0;
      let oldest = Infinity;
      for (let i = 0; i < this.bolts.length; i++) {
        if (this.bolts[i].start < oldest) {
          oldest = this.bolts[i].start;
          k = i;
        }
      }
      this.releaseImg(this.bolts[k]);
      item = newBolt(this.bolts[k].g, plan, now);
      this.bolts[k] = item;
      this.recycledBolts++;
    } else {
      item = newBolt(this.take(), plan, now);
      this.bolts.push(item);
    }
    item.walled = plan !== planned;
    item.skin = this.deps.boltSkin?.(m) ?? null;
    if (item.skin) {
      item.img = this.imgPool.pop() ?? this.scene.add.image(0, 0, item.skin.fly);
      this.dress(item, false);
    }
    item.g.setAlpha(1).setVisible(true).setPosition(plan.x, plan.y);
    this.spawnedBolts++;
    this.peakBolts = Math.max(this.peakBolts, this.bolts.length);
    this.drawBolt(item, now);
    return true;
  }

  /** Máy chủ vừa báo người chơi ở (x, y) trúng đòn: viên đạn có hình ở gần nhất vỡ tại chỗ nó đang bay (hình vỡ nằm trên đất thì ở chân người đó). */
  boltHit(x: number, y: number, now: number): void {
    let near: BoltItem | null = null;
    let best = HIT_NEAR;
    for (const it of this.bolts) {
      if (!it.img || it.hitAt >= 0) continue;
      const at = boltPosition(this.pos, it.plan, now - it.start);
      const d = Math.hypot(at.x - x, at.y - y);
      if (d <= best) {
        best = d;
        near = it;
      }
    }
    if (!near) return;
    if (near.skin?.art.flat) near.ground = { x, y };
    this.shatter(near, now);
  }

  private shatter(it: BoltItem, at: number): void {
    it.hitAt = at;
    this.dress(it, true);
  }

  /** Mặc hình của pha bay / pha vỡ cho ảnh của viên đạn. */
  private dress(it: BoltItem, hit: boolean): void {
    if (!it.img || !it.skin) return;
    const { art } = it.skin;
    const { w, h, ax, ay } = hit ? art.hit : art.fly;
    const angle = hit && art.flat ? 0 : it.plan.angle;
    // Phaser lật ảnh trong ô chứ không quanh neo: neo không nằm giữa ô thì phải lật cả neo
    const lat = facesLeft(angle);
    it.img
      .setTexture(hit ? it.skin.hit : it.skin.fly, 0)
      .setOrigin(ax / w, (lat ? h - ay : ay) / h)
      .setRotation(angle)
      .setFlipY(lat);
  }

  private releaseArt(it: WarnItem): void {
    if (it.art) this.artPool.push(it.art.setVisible(false));
    it.art = null;
  }

  private releaseImg(it: BoltItem): void {
    if (it.img) this.imgPool.push(it.img.setVisible(false));
    it.img = null;
    it.skin = null;
  }

  /** Còn vẽ không. Đạn có hình: chạm tường hay trúng người thì sống thêm đúng cảnh vỡ. */
  private boltLives(it: BoltItem, now: number): boolean {
    if (!it.skin) return boltAlive(it.plan, now - it.start);
    if (it.hitAt < 0 && it.walled && now - it.start >= it.plan.flightMs)
      this.shatter(it, it.start + it.plan.flightMs);
    if (it.hitAt < 0) return boltAlive(it.plan, now - it.start);
    return !this.deps.reduced() && hitFrame(now - it.hitAt, it.skin.art) !== null;
  }

  /** Cập nhật mỗi khung: vẽ lại, dọn cái đã hết hạn (hoán đổi với phần tử cuối, không dịch mảng). */
  update(now: number): void {
    let drawnW = 0;
    for (let i = this.warns.length - 1; i >= 0; i--) {
      const it = this.warns[i];
      if (!warnAlive(now - it.start, it.plan.ms)) {
        this.release(it.g);
        if (it.top) this.release(it.top);
        this.releaseArt(it);
        const last = this.warns.pop()!;
        if (i < this.warns.length) this.warns[i] = last;
        continue;
      }
      if (this.drawWarn(it, now)) drawnW++;
    }
    this.drawnWarns = drawnW;
    let drawnB = 0;
    for (let i = this.bolts.length - 1; i >= 0; i--) {
      const it = this.bolts[i];
      if (!this.boltLives(it, now)) {
        this.release(it.g);
        this.releaseImg(it);
        const last = this.bolts.pop()!;
        if (i < this.bolts.length) this.bolts[i] = last;
        continue;
      }
      if (this.drawBolt(it, now)) drawnB++;
    }
    this.drawnBolts = drawnB;
  }

  /** Vẽ một vùng báo; `false` (và ẩn) khi ngoài khung nhìn. */
  private drawWarn(it: WarnItem, now: number): boolean {
    const { g, plan } = it;
    const elapsed = now - it.start;
    if (!this.deps.inView(plan.x, plan.y, plan.r + VIEW_PAD)) {
      g.setVisible(false);
      it.top?.setVisible(false);
      it.art?.setVisible(false);
      return false;
    }
    const limits = telegraphLimits(this.deps.emitterBudget());
    const reduced = this.deps.reduced();
    const p = warnProgress(elapsed, plan.ms);
    // Mình đang đứng trong vùng (chỉ tính tới lúc đòn đáp): viền sáng trắng dày hơn + báo động MỘT lần cho vùng này
    const me = elapsed < plan.ms ? this.deps.player?.() : null;
    it.danger = !!me && warnCovers(plan, me.x, me.y, me.r);
    if (it.danger && !it.alerted) {
      it.alerted = true;
      this.dangerAlerts++;
      this.deps.onDanger?.(plan);
    }
    const steps = warnArcSteps(this.deps.emitterBudget());
    const a = limits.detail ? warnOutlineAlpha(elapsed, plan.ms, reduced) : 0.8;
    const fade = elapsed <= plan.ms ? 1 : Math.max(0, 1 - (elapsed - plan.ms) / 140);
    if (it.top) {
      it.top.setVisible(true).clear();
      it.top.lineStyle(
        CANOPY_LINE_WIDTH,
        it.danger ? 0xffffff : WARN_LINE,
        (it.danger ? Math.max(0.9, a) : a) * fade * CANOPY_LINE_ALPHA,
      );
      this.strokeOutline(it.top, plan, steps);
    }
    g.setVisible(!it.art).clear();
    if (it.art) {
      const so = warnArtParams((it.art.so ??= []), plan, elapsed, it.danger);
      it.art
        .setOrigin(-so[8] / so[10], -so[9] / so[11])
        .setDisplaySize(so[10], so[11])
        .setRotation(so[2])
        .setVisible(true);
      return true;
    }
    // vùng tô đặc lớn dần: hết `ms` là đầy tới viền = lúc đòn đáp xuống (và mờ đi trong WARN_FADE_MS)
    g.fillStyle(WARN_FILL, Math.min(0.6, warnFillAlpha(elapsed, plan.ms) * (it.danger ? 1.4 : 1)));
    if (plan.shape === "circle" && plan.r0 > 0) {
      // VÀNH KHUYÊN: dải tô đặc lớn dần từ mép TRONG ra mép ngoài (nét dày bằng bề dày dải = dải tròn đúng); giữa lỗ KHÔNG tô (chỗ an toàn)
      const outer = plan.r0 + (plan.r - plan.r0) * p;
      g.lineStyle(
        Math.max(1, outer - plan.r0),
        WARN_FILL,
        Math.min(0.6, warnFillAlpha(elapsed, plan.ms) * (it.danger ? 1.4 : 1)),
      );
      g.strokeCircle(0, 0, (plan.r0 + outer) / 2);
    } else if (plan.shape === "circle") {
      g.fillCircle(0, 0, plan.r * p);
    } else {
      const n = warnPolygon(this.scratch, plan, p, steps);
      g.fillPoints(this.scratch, true, true, n);
    }
    // nét viền: ranh giới thật của vùng; bậc thấp vẽ nét đứng yên. Lót nét đỏ thẫm rộng hơn: nền tuyết, đá trắng nuốt mất nét sáng (#3919)
    g.lineStyle((it.danger ? 3 : 2) + OUTLINE_EDGE_EXTRA, BURST_EDGE, OUTLINE_EDGE_ALPHA * fade);
    this.strokeOutline(g, plan, steps);
    if (it.danger) g.lineStyle(3, 0xffffff, Math.max(0.9, a) * fade);
    else g.lineStyle(2, WARN_LINE, a * fade);
    this.strokeOutline(g, plan, steps);
    // Đòn tròn vừa đáp xuống (đập đất): chớp trắng phủ vòng + vòng sóng nở ra ngoài, trong khoảng mờ sau `ms` (cùng Graphics, không thêm đối tượng)
    const burst = warnBurst(elapsed, plan.ms, plan.shape, reduced);
    if (burst) {
      if (burst.flash > 0) {
        if (plan.r0 > 0) {
          g.lineStyle(plan.r - plan.r0, BURST_FLASH, burst.flash);
          g.strokeCircle(0, 0, (plan.r + plan.r0) / 2); // vành khuyên: chớp chỉ phủ DẢI, không phủ lỗ an toàn
        } else {
          g.fillStyle(BURST_FLASH, burst.flash);
          g.fillCircle(0, 0, plan.r);
        }
      }
      // vòng sóng hai lớp: nét đỏ thẫm ngoài (đọc được cả trên nền băng nhạt, nơi nét trắng chìm) + lõi trắng ấm
      const rr = plan.r * burst.scale;
      g.lineStyle(7, BURST_EDGE, burst.ring * 0.7);
      g.strokeCircle(0, 0, rr);
      g.lineStyle(3, BURST_CORE, burst.ring);
      g.strokeCircle(0, 0, rr);
    }
    return true;
  }

  /** Nét ranh giới thật của vùng báo, theo `lineStyle` đang đặt trên `g`. */
  private strokeOutline(g: Phaser.GameObjects.Graphics, plan: WarnPlan, steps: number): void {
    if (plan.shape === "circle") {
      g.strokeCircle(0, 0, plan.r);
      if (plan.r0 > 0) g.strokeCircle(0, 0, plan.r0); // vành khuyên: viền cả mép trong (ranh giới chỗ an toàn)
    } else {
      const n = warnPolygon(this.scratch, plan, 1, steps);
      g.strokePoints(this.scratch, true, true, n);
    }
  }

  /** Vẽ một viên đạn tại vị trí theo thời gian; `false` (và ẩn) khi ngoài khung nhìn. */
  private drawBolt(it: BoltItem, now: number): boolean {
    const { g, img, plan, skin } = it;
    const elapsed = (it.hitAt < 0 ? now : it.hitAt) - it.start;
    const at = it.ground ?? boltPosition(this.pos, plan, elapsed);
    if (!this.deps.inView(at.x, at.y, VIEW_PAD)) {
      g.setVisible(false);
      img?.setVisible(false);
      return false;
    }
    if (img && skin) {
      const { art } = skin;
      g.setVisible(false).setPosition(at.x, at.y);
      const fly = this.deps.reduced() ? 0 : flyFrame(elapsed, art);
      img
        .setVisible(it.hitAt >= 0 || boltTravelled(plan, elapsed) >= (art.hide ?? 0))
        .setPosition(at.x, at.y)
        .setDepth(at.y + BOLT_DEPTH_OFFSET)
        .setAlpha(it.hitAt < 0 ? boltAlpha(plan, elapsed) : 1)
        .setFrame(it.hitAt < 0 ? fly : (hitFrame(now - it.hitAt, art) ?? fly));
      return true;
    }
    g.setVisible(true)
      .setPosition(at.x, at.y)
      .setDepth(at.y + BOLT_DEPTH_OFFSET);
    g.setAlpha(boltAlpha(plan, elapsed));
    g.clear();
    const limits = telegraphLimits(this.deps.emitterBudget());
    const trail = boltTrailCount(limits);
    if (trail > 0) {
      // vệt đuôi: chấm nhỏ dần nằm sau đạn, không lùi quá điểm bắn
      const travelled = boltTravelled(plan, elapsed);
      const c = Math.cos(plan.angle);
      const s = Math.sin(plan.angle);
      for (let k = trail; k >= 1; k--) {
        const back = k * TRAIL_STEP;
        if (back > travelled) continue;
        g.fillStyle(plan.tint, 0.45 - k * 0.08);
        g.fillCircle(-c * back, -s * back, Math.max(1.5, BOLT_CORE - k * 0.7));
      }
    }
    if (limits.detail) {
      g.fillStyle(plan.tint, 0.3);
      g.fillCircle(0, 0, BOLT_GLOW);
    }
    g.fillStyle(BOLT_OUTLINE_COLOR, 0.85);
    g.fillCircle(0, 0, BOLT_CORE + BOLT_OUTLINE_WIDTH);
    g.fillStyle(plan.tint, 1);
    g.fillCircle(0, 0, BOLT_CORE);
    g.fillStyle(0xffffff, 0.9);
    g.fillCircle(0, 0, BOLT_CORE * 0.45);
    return true;
  }

  /** Sắp gỡ các tờ đạn: đạn đang bay về hình vẽ bằng nét và bay tiếp, đạn đang vỡ thì bỏ. Vùng báo trước giữ nguyên. */
  dropSkins(): void {
    for (let i = this.bolts.length - 1; i >= 0; i--) {
      const it = this.bolts[i];
      this.releaseImg(it);
      if (it.hitAt < 0) continue;
      this.release(it.g);
      this.bolts.splice(i, 1);
    }
  }

  /** Bỏ hết (đổi bản đồ / nối lại phòng): trả Graphics về pool. */
  clear(): void {
    for (const it of this.warns) {
      this.release(it.g);
      if (it.top) this.release(it.top);
      this.releaseArt(it);
    }
    for (const it of this.bolts) {
      this.release(it.g);
      this.releaseImg(it);
    }
    this.warns.length = 0;
    this.bolts.length = 0;
    this.drawnWarns = 0;
    this.drawnBolts = 0;
  }

  stats(): TelegraphStats {
    return {
      warns: this.warns.length,
      bolts: this.bolts.length,
      drawnWarns: this.drawnWarns,
      drawnBolts: this.drawnBolts,
      spawnedWarns: this.spawnedWarns,
      spawnedBolts: this.spawnedBolts,
      recycledWarns: this.recycledWarns,
      recycledBolts: this.recycledBolts,
      dangerAlerts: this.dangerAlerts,
      rejected: this.rejected,
      peakWarns: this.peakWarns,
      peakBolts: this.peakBolts,
      graphics: this.created,
    };
  }

  /** Cho script kiểm (`?debug`): ảnh chụp trạng thái từng cái đang sống tại thời điểm `now`. */
  snapshot(now: number): {
    warns: Array<{
      shape: string;
      x: number;
      y: number;
      r: number;
      ms: number;
      elapsed: number;
      progress: number;
      danger: boolean;
      visible: boolean;
    }>;
    bolts: Array<{
      x: number;
      y: number;
      elapsed: number;
      travelled: number;
      alpha: number;
      visible: boolean;
      /** Khung của hình nhiều khung; `null` = vẽ bằng nét */
      frame: number | null;
    }>;
  } {
    return {
      warns: this.warns.map((it) => ({
        shape: it.plan.shape,
        x: it.plan.x,
        y: it.plan.y,
        r: it.plan.r,
        ms: it.plan.ms,
        elapsed: now - it.start,
        progress: warnProgress(now - it.start, it.plan.ms),
        danger: it.danger,
        visible: it.g.visible,
      })),
      bolts: this.bolts.map((it) => ({
        x: it.g.x,
        y: it.g.y,
        elapsed: now - it.start,
        travelled: boltTravelled(it.plan, now - it.start),
        alpha: it.g.alpha,
        visible: it.g.visible || !!it.img?.visible,
        frame: it.img ? Number(it.img.frame.name) : null,
      })),
    };
  }

  destroy(): void {
    this.clear();
    for (const g of this.pool) g.destroy();
    this.pool.length = 0;
    for (const i of this.imgPool) i.destroy();
    this.imgPool.length = 0;
    for (const i of this.artPool) i.destroy();
    this.artPool.length = 0;
  }
}
