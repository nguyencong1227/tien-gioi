/**
 * Lớp phát hình chiêu HU (#2869 L2a): MỖI lần dùng chiêu tức thời (cone / line / fan / self / ground / dash) có tờ SẴN thì một Sprite lấy từ POOL phát hết các khung rồi trả lại pool.
 * Việc tính (vị trí, góc, tỉ lệ, nhịp khung, cổng số lượng) ở `hu-fx.ts` (thuần, có test); texture ở `hu-textures.ts`; ở đây chỉ có Sprite và vòng cập nhật mỗi khung (như `PersistLayer`).
 * KHÔNG tốn ngân sách emitter (không hạt), nhưng chịu `HuPlayLimiter` (số hình của người khác đồng thời theo bậc); giảm chuyển động thì hiện MỘT khung đứng yên (`huStill`) rồi mờ đi, không dư ảnh (#3984).
 *
 * Độ sâu: `ground` là hình MẶT ĐẤT nên nằm dưới mọi thực thể và dưới vùng báo trước đòn của quái (`HU_GROUND_DEPTH` < `WARN_DEPTH`): hình của người chơi không được che tín hiệu nguy hiểm.
 * Các hình còn lại sắp theo hàng y của chân người dùng (`y + 1`, như vệt chém `fxSlash`); riêng `HU_SAU_NGUOI` ở sau người (`y - HU_SAU_NGUOI_LUI`).
 *
 * Tờ chưa sẵn (chưa nạp xong / chiêu chưa có hình / lỗi) thì `play` trả `false` và xin nạp; mã gọi giữ hạt hiện có. Texture bị gỡ giữa chừng (đổi bậc) thì sprite dùng nó được thả TRƯỚC (`dropKey`).
 */
import { HU_VIEN_ALPHA, HU_VIEN_LECH } from "./hu-vien";
import { uprightScale } from "../mon-fx/frames";
import type Phaser from "phaser";
import { castFacesLeft, HU_LOW_LINEAR, HuPlayLimiter, isHuImmediate, planHuCast } from "./hu-fx";
import { huBoltAt, planHuBolt, type HuBoltPlan, type HuBoltState } from "./hu-bolt";
import { isHuChain, planHuChain } from "./hu-chain";
import type { ChainPt } from "./ct2-fx";
import {
  HU_TOTEM_DEPTH_OFFSET,
  huPersistAlpha,
  huPersistFrame,
  huPersistLifeEnd,
  huPersistStands,
  isHuPersist,
  planHuPersist,
  type HuPersistPlan,
} from "./hu-persist";
import type { PersistEnd, PersistWhy } from "./persist-fx";
import { PBOLT_Y_OFFSET, type PBoltMsgClean } from "./pbolt-fx";
import { HU_PRIO_OTHER, HU_PRIO_OWN, HU_STORE_CAP_BY_TIER, type HuTier } from "./hu-store";
import type { HuTextures } from "./hu-textures";

/** Dưới vùng báo trước đòn của quái (`WARN_DEPTH` = -4 ở telegraph-layer, test canh). */
export const HU_GROUND_DEPTH = -4.5;

/** Chiêu `self` mà tờ hình là VẬT bên cạnh người (chiếc lá để đứng lên, cánh tay hứng sương), không phải áo giáp bọc thân: vẽ SAU người dùng, không thì vật che mất người (#3919). */
export const HU_SAU_NGUOI: ReadonlySet<string> = new Set(["ngu_phong_quyet", "thai_hoa_bo_nguyen"]);
/** Lùi hàng y bao nhiêu px: vị trí chiêu đến từ máy chủ, người đang chạy lên đã đi trước vài px nên lùi 1 px là hình lại đè lên người. */
export const HU_SAU_NGUOI_LUI = 12;
/** Ghim tờ lâu hơn thời gian phát một chút (ms) để sprite không bao giờ chạm texture đã gỡ. */
export const HU_PIN_MARGIN_MS = 250;
/** Đạn HU vẽ trên thực thể cùng hàng, như đạn Graphics (`PBOLT_DEPTH_OFFSET` ở pbolt-layer). */
export const HU_BOLT_DEPTH_OFFSET = 3;
/** Vùng (vật bền) vẽ trên nền, dưới mọi thực thể và DƯỚI vùng báo trước đòn (`WARN_DEPTH` = -4, #3919: hình vùng kín mặt đất từng che mất phần tô của vùng báo): BẰNG `PERSIST_GROUND_DEPTH` của `persist-layer.ts` (test canh). */
export const HU_PERSIST_DEPTH = -4.2;
/** Trần số sprite giữ trong pool (dư thì huỷ): đủ cho mười người cùng tung chiêu. */
export const HU_POOL_MAX = 24;

/** Độ đục của dư ảnh 1, 2, 3 (`docs/THANG_HAO_NHOANG.md` mục 6). */
export const HU_GHOST_ALPHA: readonly number[] = [0.33, 0.24, 0.15];

/** Số khung hiện lúc `elapsed` ms kể từ đầu (kẹp khung cuối); `-1` khi đã hết giờ. */
export function huFrameAt(elapsed: number, frames: number, frameMs: number): number {
  if (!(frames > 0) || !(frameMs > 0) || !Number.isFinite(elapsed)) return -1;
  if (elapsed < 0) return 0;
  const f = Math.floor(elapsed / frameMs);
  return f >= frames ? -1 : f;
}

/**
 * Giảm chuyển động: khung đứng yên trong `n` khung. Mốc 45 % đo trên 105 tờ tức thời: trung bình còn 89 % độ đậm của khung đậm nhất (khung đầu / cuối gần như trống).
 */
export const huStill = (n: number): number => Math.floor((n - 1) * 0.45 + 0.5);

/** Giảm chuyển động: độ đục của khung đứng yên sau `k` phần (0..1) thời gian: rõ nửa đầu rồi mờ đi, không tắt phụt. */
export const huStillAlpha = (k: number): number => Math.min(1, Math.max(0, 2 - 2 * k));

export interface HuLayerDeps {
  textures: HuTextures;
  tier: () => HuTier;
  reduced: () => boolean;
  /** Texture còn trong bộ nhớ không (đề phòng gỡ ngoài ý muốn) */
  alive: (key: string) => boolean;
  /** Màu viền lót cho chiêu này trên bản đồ đang đứng (`hu-vien.ts`); `undefined` / bỏ trống = không lót */
  vien?: (skill: string) => number | undefined;
}

export interface HuPlayArgs {
  /** `SkillDef.id` / `shape` / `reach` */
  skill: string;
  shape: string;
  reach?: number;
  x: number;
  y: number;
  angle: number;
  /** Tầm THẬT máy chủ gửi */
  range: number;
  mine: boolean;
  /** `sid` người dùng chiêu: nhớ bên đang quay để đánh thẳng lên / xuống không lật hình (tờ `dung`) */
  by?: string;
  now: number;
  /** Số dư ảnh của thang hào nhoáng (`spectacleOf(...).duAnh`, #2842): bản mờ phát TRỄ 1..n khung; thiếu = 0 */
  ghosts?: number;
}

interface Item {
  s: Phaser.GameObjects.Sprite;
  key: string;
  start: number;
  frames: number;
  frameMs: number;
  frame: number;
  /** Giảm chuyển động lúc bắt đầu phát: đứng yên ở `huStill` */
  still: boolean;
  /** Có = sprite của ĐẠN BAY (đường bay + khung bay / trúng theo `hu-bolt.ts`) thay vì hình tức thời */
  bolt?: HuBoltPlan;
  /** Đoạn của CHUỖI trễ: ẩn tới `start` (`playChain`), tới giờ thì hiện và phát khung 0 */
  pending?: boolean;
  /** Bản sao tô một màu lót dưới hình (`hu-vien.ts`): trả về pool thì phải bỏ nhuộm */
  vien?: boolean;
  /** Có = sprite của VẬT BỀN (vùng / bẫy / tượng): khung theo `pha.lap`, sống tới hết `ms` hoặc `fxEnd` (`hu-persist.ts`) */
  persist?: { id: number; plan: HuPersistPlan; ms: number; end: PersistEnd | null };
}

export interface HuChainArgs {
  skill: string;
  /** Các điểm đã làm sạch (`parseChainPts`): điểm 0 là người dùng, các điểm sau là mục tiêu theo thứ tự nảy */
  pts: readonly ChainPt[];
  mine: boolean;
  now: number;
}

export interface HuPersistArgs {
  skill: string;
  /** `PersistKind` của tin (`zone` / `trap` / `totem` / `aura`) */
  kind: string;
  /** `id` máy chủ cấp: khoá để `endPersist` / `dropPersist` tìm đúng sprite */
  id: number;
  x: number;
  y: number;
  /** Bán kính thật và tồn tại tối đa (đã kẹp ở `parsePersist`) */
  r: number;
  ms: number;
  mine: boolean;
  now: number;
}

export interface HuBoltArgs {
  skill: string;
  /** Đoạn đạn đã làm sạch (`parsePBolt`) */
  seg: Pick<PBoltMsgClean, "x" | "y" | "angle" | "speed" | "ms">;
  mine: boolean;
  now: number;
}

export interface HuLayerStats {
  active: number;
  pooled: number;
  played: number;
  /** Bị cổng từ chối (đủ hình của người khác) */
  limited: number;
  /** Tờ chưa sẵn nên chỉ có hạt */
  notReady: number;
  created: number;
}

export class HuLayer {
  private readonly limiter = new HuPlayLimiter();
  private readonly active: Item[] = [];
  private readonly pool: Phaser.GameObjects.Sprite[] = [];
  private played = 0;
  private limited = 0;
  private notReady = 0;
  private created = 0;
  /** Chiêu đã xin tải sẵn ở bậc `prefetchTier` (đổi bậc thì xin lại: kho đã bị dọn) */
  private readonly prefetched = new Set<string>();
  private prefetchTier: HuTier | null = null;
  /** Người đang quay TRÁI theo lần dùng chiêu gần nhất (chỉ giữ người quay trái; dọn ở `clear`) */
  private readonly left = new Set<string>();
  private readonly boltState: HuBoltState = { phase: "fly", x: 0, y: 0, frame: 0 };

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly d: HuLayerDeps,
  ) {}

  /** Phát hình của một lần dùng chiêu. `true` = đã phát sprite (hạt hiện có vẫn do mã gọi quyết định). */
  play(a: HuPlayArgs): boolean {
    if (!isHuImmediate(a.shape)) return false;
    const by = a.by ?? "";
    const left = castFacesLeft(a.angle, this.left.has(by));
    if (left) this.left.add(by);
    else this.left.delete(by);
    const tex = this.d.textures.get(a.skill);
    if (!tex) {
      // chưa nạp (hoặc chưa biết có hình không): xin, của mình ưu tiên hơn; lần dùng SAU mới có hình. `request` tự bỏ qua chiêu không có tờ và tự tải manifest lười
      this.d.textures.request(a.skill, a.mine ? HU_PRIO_OWN : HU_PRIO_OTHER);
      this.notReady++;
      return false;
    }
    if (!this.d.alive(tex.key)) {
      this.notReady++;
      return false;
    }
    const plan = planHuCast({
      info: tex.info,
      shape: a.shape,
      x: a.x,
      y: a.y,
      angle: a.angle,
      range: a.range,
      reach: a.reach,
      half: tex.half,
      left,
    });
    if (!plan) return false;
    if (
      !this.limiter.tryStart({
        mine: a.mine,
        tier: this.d.tier(),
        now: a.now,
        durationMs: plan.durationMs,
      })
    ) {
      this.limited++;
      return false;
    }
    const still = this.d.reduced();
    const ghosts = still ? 0 : Math.min(HU_GHOST_ALPHA.length, Math.max(0, a.ghosts ?? 0));
    const first = still ? (tex.info.yen ?? huStill(plan.frames)) : 0;
    this.d.textures.pin(a.skill, plan.durationMs + ghosts * plan.frameMs + HU_PIN_MARGIN_MS);
    const depth =
      a.shape === "ground"
        ? HU_GROUND_DEPTH
        : a.y + (HU_SAU_NGUOI.has(a.skill) ? -HU_SAU_NGUOI_LUI : 1);
    const mauVien = this.d.vien?.(a.skill);
    if (mauVien !== undefined)
      for (const lech of HU_VIEN_LECH) {
        const s = this.take(tex.key);
        const px = lech * plan.scale * (tex.half ? HU_LOW_LINEAR : 1);
        s.setPosition(plan.x + Math.cos(plan.rotation) * px, plan.y + Math.sin(plan.rotation) * px)
          .setOrigin(plan.originX, plan.originY)
          .setRotation(plan.rotation)
          .setScale(
            plan.flipX ? -plan.scale : plan.scale,
            uprightScale(plan.rotation, plan.scale * plan.dep),
          )
          .setDepth(depth - 0.005) // trên dư ảnh, dưới hình chính
          .setTintFill(mauVien)
          .setAlpha(HU_VIEN_ALPHA)
          .setVisible(true)
          .setActive(true);
        s.setFrame(first);
        this.active.push({
          s,
          key: tex.key,
          start: a.now,
          frames: plan.frames,
          frameMs: plan.frameMs,
          frame: first,
          still,
          vien: true,
        });
      }
    // dư ảnh trước, hình chính sau (vẽ trên): dư ảnh `i` ẩn tới giờ của nó rồi phát lại đúng các khung đó (`pending` như đoạn chuỗi)
    for (let i = ghosts; i >= 0; i--) {
      const s = this.take(tex.key);
      s.setPosition(plan.x, plan.y)
        .setOrigin(plan.originX, plan.originY)
        .setRotation(plan.rotation)
        .setScale(
          plan.flipX ? -plan.scale : plan.scale,
          uprightScale(plan.rotation, plan.scale * plan.dep),
        )
        .setDepth(i ? depth - 0.01 * i : depth)
        .setAlpha(i ? HU_GHOST_ALPHA[i - 1]! : 1)
        .setVisible(i === 0)
        .setActive(true);
      s.setFrame(first);
      this.active.push({
        s,
        key: tex.key,
        start: a.now + i * plan.frameMs,
        frames: plan.frames,
        frameMs: plan.frameMs,
        frame: first,
        still,
        pending: i > 0,
      });
    }
    this.played++;
    return true;
  }

  /**
   * Phát hình cho MỘT đoạn đạn bay của người chơi (`pbolt`): sprite bay theo đường máy chủ tính (khung `bay` lặp), tới cuối đoạn thì phát khung `trung` một lần tại điểm cuối (`hu-bolt.ts`).
   * `true` = đã phát: mã gọi KHÔNG vẽ đạn bằng Graphics nữa. `false` (tờ chưa sẵn, thiếu pha bay / trúng, đủ hình của người khác) thì mã gọi giữ đạn hiện có.
   */
  playBolt(a: HuBoltArgs): boolean {
    const tex = this.d.textures.get(a.skill);
    if (!tex) {
      this.d.textures.request(a.skill, a.mine ? HU_PRIO_OWN : HU_PRIO_OTHER);
      this.notReady++;
      return false;
    }
    if (!this.d.alive(tex.key)) {
      this.notReady++;
      return false;
    }
    const plan = planHuBolt(tex.info, a.seg, tex.half);
    if (!plan) return false;
    if (
      !this.limiter.tryStart({
        mine: a.mine,
        tier: this.d.tier(),
        now: a.now,
        durationMs: plan.totalMs,
      })
    ) {
      this.limited++;
      return false;
    }
    this.d.textures.pin(a.skill, plan.totalMs + HU_PIN_MARGIN_MS);
    const s = this.take(tex.key);
    const st = huBoltAt(plan, 0, this.boltState);
    s.setPosition(st.x, st.y)
      .setOrigin(plan.originX, plan.originY)
      .setRotation(plan.rotation)
      .setScale(plan.scale, uprightScale(plan.rotation, plan.scale))
      .setDepth(st.y - PBOLT_Y_OFFSET + HU_BOLT_DEPTH_OFFSET)
      .setAlpha(1)
      .setVisible(true)
      .setActive(true);
    s.setFrame(st.frame);
    this.active.push({
      s,
      key: tex.key,
      start: a.now,
      frames: 0,
      frameMs: plan.frameMs,
      frame: st.frame,
      still: this.d.reduced(),
      bolt: plan,
    });
    this.played++;
    return true;
  }

  /**
   * Phát hình cho MỘT chuỗi sét (`fx chain`): mỗi đoạn nối hai điểm liền kề là một sprite (xoay theo đoạn, dài đúng đoạn), phát MỘT lần, đoạn `i` trễ `i * CHAIN_SEG_MS` (`hu-chain.ts`).
   * Cả chuỗi tính MỘT hình trong cổng số lượng của người khác. `true` = đã phát (hạt hiện có VẪN phát, như hình tức thời); `false` (tờ chưa sẵn / không có hình / đủ hình của
   * người khác / không đoạn nào đủ dài) thì chỉ có hạt.
   */
  playChain(a: HuChainArgs): boolean {
    const tex = this.d.textures.get(a.skill);
    if (!tex) {
      this.d.textures.request(a.skill, a.mine ? HU_PRIO_OWN : HU_PRIO_OTHER);
      this.notReady++;
      return false;
    }
    if (!this.d.alive(tex.key)) {
      this.notReady++;
      return false;
    }
    const plan = planHuChain({ info: tex.info, pts: a.pts, half: tex.half });
    if (!plan) return false;
    if (
      !this.limiter.tryStart({
        mine: a.mine,
        tier: this.d.tier(),
        now: a.now,
        durationMs: plan.totalMs,
      })
    ) {
      this.limited++;
      return false;
    }
    this.d.textures.pin(a.skill, plan.totalMs + HU_PIN_MARGIN_MS);
    const still = this.d.reduced();
    const first = still ? huStill(plan.frames) : 0;
    for (const g of plan.segs) {
      const s = this.take(tex.key);
      s.setPosition(g.x, g.y)
        .setOrigin(plan.originX, plan.originY)
        .setRotation(g.rotation)
        .setScale(g.scaleX, g.scaleY)
        .setDepth(g.depth)
        .setAlpha(1)
        .setVisible(g.delayMs <= 0)
        .setActive(true);
      s.setFrame(first);
      this.active.push({
        s,
        key: tex.key,
        start: a.now + g.delayMs,
        frames: plan.frames,
        frameMs: plan.frameMs,
        frame: first,
        still,
        pending: g.delayMs > 0,
      });
    }
    this.played++;
    return true;
  }

  /**
   * Phát hình cho MỘT vật bền (`zone` / `trap` / `totem`) vừa dựng: sprite đứng yên ở tâm / chân vật, khung theo `pha.lap` (vào, lặp, ra; bẫy: chờ rồi cảnh nổ lúc `endPersist` `pop`), tồn tại như vật (`ms`, hoặc sớm hơn nếu `endPersist`).
   * Cùng `id` đã có sprite (tin gửi lại) thì thay. `true` = đã phát: `PersistLayer` chỉ còn vẽ vòng biên đúng bán kính thật (hỏi `persistActive`). `false` (tờ chưa sẵn / không phải hình có tờ /
   * đủ hình của người khác) thì mã gọi giữ hình Graphics đầy đủ hiện có. Tờ chưa nạp được xin nạp (lần dựng SAU mới có hình).
   */
  playPersist(a: HuPersistArgs): boolean {
    if (!isHuPersist(a.kind)) return false;
    const tex = this.d.textures.get(a.skill);
    if (!tex) {
      this.d.textures.request(a.skill, a.mine ? HU_PRIO_OWN : HU_PRIO_OTHER);
      this.notReady++;
      return false;
    }
    if (!this.d.alive(tex.key)) {
      this.notReady++;
      return false;
    }
    const plan = planHuPersist({ info: tex.info, kind: a.kind, r: a.r, half: tex.half });
    if (!plan) return false;
    this.dropPersist(a.id);
    if (
      !this.limiter.tryStart({
        mine: a.mine,
        tier: this.d.tier(),
        now: a.now,
        durationMs: a.ms,
      })
    ) {
      this.limited++;
      return false;
    }
    this.d.textures.pin(a.skill, a.ms + HU_PIN_MARGIN_MS);
    const s = this.take(tex.key);
    s.setPosition(a.x, a.y)
      .setOrigin(plan.originX, plan.originY)
      .setRotation(0)
      .setScale(plan.scale)
      .setDepth(huPersistStands(a.kind) ? a.y + HU_TOTEM_DEPTH_OFFSET : HU_PERSIST_DEPTH)
      .setAlpha(0)
      .setVisible(true)
      .setActive(true);
    const still = this.d.reduced();
    const first = still
      ? plan.loopA + huStill(plan.loopB - plan.loopA + 1)
      : huPersistFrame(plan, 0, a.ms, null);
    s.setFrame(first);
    this.active.push({
      s,
      key: tex.key,
      start: a.now,
      frames: plan.frames,
      frameMs: plan.frameMs,
      frame: first,
      still,
      persist: { id: a.id, plan, ms: a.ms, end: null },
    });
    this.played++;
    return true;
  }

  /** `fxEnd`: vật `id` kết thúc SỚM: `gone` thì sprite sang khung RA rồi mờ tắt như `persistAlpha`; `pop` (bẫy nổ) thì phát cảnh nổ. Không có sprite mang `id` (không có hình HU) thì bỏ qua. */
  endPersist(id: number, why: PersistWhy, now: number): void {
    for (const it of this.active) {
      const p = it.persist;
      if (!p || p.id !== id || p.end !== null) continue;
      p.end = { at: now - it.start, why };
      return;
    }
  }

  /** Dời sprite của hào quang `id` theo người dùng (`PersistLayer` gọi mỗi khung). Không có sprite mang `id` thì bỏ qua. */
  movePersist(id: number, x: number, y: number): void {
    for (const it of this.active) {
      if (it.persist?.id !== id) continue;
      it.s.setPosition(x, y).setDepth(y + HU_TOTEM_DEPTH_OFFSET);
      return;
    }
  }

  /** Thả NGAY sprite của vùng `id` (vùng bị thay / tái dùng chỗ): `PersistLayer` quay về hình Graphics đầy đủ cho tới khi vùng mới được phát hình. */
  dropPersist(id: number): void {
    for (let i = this.active.length - 1; i >= 0; i--)
      if (this.active[i]!.persist?.id === id) this.release(i);
  }

  /** Vùng `id` đang có sprite HU không (`PersistLayer` hỏi mỗi khung để biết chỉ cần vẽ vòng biên). */
  persistActive(id: number): boolean {
    for (const it of this.active) if (it.persist?.id === id) return true;
    return false;
  }

  /**
   * Tải sẵn tờ của chiêu trên thanh kỹ năng của MÌNH (ưu tiên cao nhất, mỗi chiêu một lần mỗi bậc) để lần dùng ĐẦU TIÊN đã có hình. Hình không thuộc L2a
   * thì bỏ qua, khỏi tốn băng thông. Gọi mỗi khung cũng được: chỉ lần đầu mới đụng tới kho.
   */
  prefetch(skill: string, shape: string): void {
    if (!(isHuImmediate(shape) || isHuPersist(shape) || isHuChain(shape))) return;
    const tier = this.d.tier();
    if (tier !== this.prefetchTier) {
      this.prefetchTier = tier;
      this.prefetched.clear();
    }
    if (this.prefetched.has(skill)) return;
    // chỉ tải sẵn tối đa bằng sức chứa của kho ở bậc này (Thấp 2 tờ): tải thừa chỉ làm kho gỡ tờ vừa nạp (ưu tiên theo thứ tự ô chiêu trên thanh)
    if (this.prefetched.size >= HU_STORE_CAP_BY_TIER[tier]) return;
    this.prefetched.add(skill);
    this.d.textures.request(skill, HU_PRIO_OWN);
  }

  /** Mỗi khung: đổi khung theo giờ, thả sprite hết giờ hoặc mất texture. */
  update(now: number): void {
    for (let i = this.active.length - 1; i >= 0; i--) {
      const it = this.active[i]!;
      if (it.persist) {
        // vùng: sống tới hết `ms` / mốc kết thúc sớm (cùng công thức với `PersistLayer`), khung theo `pha.lap`, độ đục hiện dần / mờ dần như Graphics
        const p = it.persist;
        const elapsed = now - it.start;
        if (elapsed >= huPersistLifeEnd(p.plan, p.ms, p.end) || !this.d.alive(it.key)) {
          this.release(i);
          continue;
        }
        let alpha = huPersistAlpha(p.plan, p.ms, elapsed, p.end);
        let f = huPersistFrame(p.plan, elapsed, p.ms, p.end);
        if (it.still) {
          // bẫy nổ: một khung của cảnh nổ rồi mờ đi; còn lại giữ nguyên khung của vòng lặp
          const { kind, loopA, loopB, outro, frameMs } = p.plan;
          if (kind === "trap" && p.end?.why === "pop" && outro > 0) {
            f = loopB + 1 + huStill(outro);
            alpha *= huStillAlpha((elapsed - p.end.at) / (outro * frameMs));
          } else f = loopA + huStill(loopB - loopA + 1);
        }
        it.s.setAlpha(alpha);
        if (f !== it.frame) {
          it.frame = f;
          it.s.setFrame(f);
        }
        continue;
      }
      if (it.bolt) {
        const st = huBoltAt(it.bolt, now - it.start, this.boltState);
        if (st.phase === "end" || !this.d.alive(it.key)) {
          this.release(i);
          continue;
        }
        it.s.setPosition(st.x, st.y).setDepth(st.y - PBOLT_Y_OFFSET + HU_BOLT_DEPTH_OFFSET);
        if (st.phase === "hit" && it.frame < it.bolt.hitFrom)
          it.s
            .setRotation(it.bolt.hitRotation)
            .setScale(it.bolt.hitScale, uprightScale(it.bolt.hitRotation, it.bolt.hitScale));
        if (it.still) {
          const { flyFrom, hitFrom, hitTo, flyMs, hitMs } = it.bolt;
          const hit = st.phase === "hit";
          st.frame = hit ? hitFrom + huStill(hitTo - hitFrom + 1) : flyFrom;
          if (hit) it.s.setAlpha(huStillAlpha((now - it.start - flyMs) / hitMs));
        }
        if (st.frame !== it.frame) {
          it.frame = st.frame;
          it.s.setFrame(st.frame);
        }
        continue;
      }
      if (it.pending) {
        // đoạn chuỗi nảy sau: ẩn tới giờ của nó (mất texture thì vẫn thả ở nhánh dưới)
        if (now < it.start && this.d.alive(it.key)) continue;
        it.pending = false;
        it.s.setVisible(true);
      }
      let f = huFrameAt(now - it.start, it.frames, it.frameMs);
      if (f < 0 || !this.d.alive(it.key)) {
        this.release(i);
        continue;
      }
      if (it.still) {
        f = it.frame;
        const k = (now - it.start) / (it.frames * it.frameMs);
        it.s.setAlpha(huStillAlpha(k) * (it.vien ? HU_VIEN_ALPHA : 1));
      }
      if (f !== it.frame) {
        it.frame = f;
        it.s.setFrame(f);
      }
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
    this.limiter.clear();
    this.left.clear();
  }

  destroy(): void {
    this.clear();
    for (const s of this.pool) s.destroy();
    this.pool.length = 0;
  }

  stats(): HuLayerStats {
    return {
      active: this.active.length,
      pooled: this.pool.length,
      played: this.played,
      limited: this.limited,
      notReady: this.notReady,
      created: this.created,
    };
  }

  /** Số hình của người khác đang phát (để test / đo). */
  othersActive(now: number): number {
    return this.limiter.active(now);
  }

  private take(key: string): Phaser.GameObjects.Sprite {
    const s = this.pool.pop();
    if (s) return s.setTexture(key, 0);
    this.created++;
    return this.scene.add.sprite(0, 0, key, 0);
  }

  private release(i: number): void {
    const it = this.active[i]!;
    this.active.splice(i, 1);
    it.s.setVisible(false).setActive(false);
    if (it.vien) it.s.clearTint();
    if (this.pool.length < HU_POOL_MAX) this.pool.push(it.s);
    else it.s.destroy();
  }
}
