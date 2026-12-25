/**
 * Lớp QUẦNG CHÂN và VÀNH của thang hào nhoáng (#2842 lát 3a, `docs/THANG_HAO_NHOANG.md` mục 6, hình mẫu `veQuang` / `veVanh` ở `client/scripts/hieu-ung/thang-bac.mjs`).
 * Vẽ bằng `Graphics`, không tệp ảnh, không hạt: không chiếm ngân sách emitter của `FxBudget`, thay vào đó có trần riêng theo bậc chất lượng (`AURA_CAP`).
 * Cả hai lớp ở dưới CHÂN người dùng (đi theo người), dưới lớp cảnh báo đòn (`WARN_DEPTH`).
 */
import type { SkillDef } from "@tien-gioi/shared";
import type Phaser from "phaser";
import type { Tier } from "../quality";
import { CAST_Y_OFFSET } from "./cast-fx";
import { headClear } from "./head-clear";
import type { Spectacle } from "./spectacle";

/** Trên bóng nền / cỏ (-5), dưới vùng báo trước đòn (-4): không che cảnh báo. */
export const AURA_DEPTH = -4.5;
/** Bán kính ngang của quầng ở cỡ 1 (px) và độ dẹt (đứng trên mặt đất). */
export const AURA_R = 27;
export const AURA_FLAT = 0.62;
/** Tâm quầng thấp hơn gốc thực thể (bóng chân đặt ở y + 6). */
export const AURA_FOOT_Y = 6;
/** Độ đục tối đa của lớp phủ (mục 4). */
export const AURA_MAX_ALPHA = 0.45;
export const AURA_MS = 420;
export const AURA_RING_MS = 360;
/** Số người dùng được vẽ cùng lúc. */
export const AURA_CAP: Record<Tier, number> = { low: 4, mid: 8, high: 16, ultra: 16 };

/** Màu [sáng, giữa] mỗi hệ; khớp `NET_HE` của bộ sinh hình (`aura.test.ts` canh). */
export const AURA_COLORS: Readonly<Record<string, readonly [number, number]>> = {
  hoa: [0xffb93c, 0xf0601c],
  kim: [0xffe27a, 0xd9a02c],
  moc: [0xa4e05a, 0x48a044],
  thuy: [0x7cc8f8, 0x3478d0],
  tho: [0xdcae68, 0x9c6c38],
  bang: [0xbcecfc, 0x64b4e4],
  phong: [0xaeeccc, 0x58b498],
  loi: [0xe0bcff, 0x9c5ce8],
  am: [0xa48cdc, 0x64489c],
  none: [0xdcd6c8, 0xa09888],
};

/** Ba elip chồng nhau giả chuyển sắc: [tỉ lệ bán kính, chỉ số màu, độ đục]; cộng dồn <= `AURA_MAX_ALPHA`. */
export const AURA_STEPS: readonly (readonly [number, 0 | 1, number])[] = [
  [1, 1, 0.14],
  [0.72, 1, 0.16],
  [0.46, 0, 0.18],
];

export interface AuraSpec {
  /** Bán kính quầng (px). */
  r: number;
  quang: boolean;
  vanh: boolean;
  vanhTang: boolean;
  still: boolean;
}

/** Thông số hai lớp của một lần dùng chiêu; `null` khi không lớp nào bật. */
export function auraSpecOf(s: Spectacle, reducedMotion: boolean): AuraSpec | null {
  if (!s.quang && !s.vanh && !s.vanhTang) return null;
  return {
    r: AURA_R * s.co,
    quang: s.quang,
    vanh: s.vanh,
    vanhTang: s.vanhTang,
    still: reducedMotion,
  };
}

/** Chớp tại chỗ (lát 3b, `veChop`): hai khung ngắn. */
export const FLASH_MS = 130;
export const FLASH_R = 22;

export interface FlashPlan {
  x: number;
  y: number;
  r: number;
}

const HUONG: ReadonlySet<string> = new Set(["cone", "fan", "line", "dash", "chain"]);
const VUNG: ReadonlySet<string> = new Set(["ground", "zone", "trap", "totem"]);

/**
 * Chỗ trúng và cỡ của chớp (mục 6 của tài liệu): hình có hướng ở 0,58 tầm phía trước, hình đặt đất ở tâm vùng; sao (tia dài 1,5 lần bán kính) không ra khỏi tầm đánh.
 * `null`: hình quanh thân (chớp sẽ che mặt), đạn bay (client chưa biết chỗ chạm thật) hoặc dữ liệu hỏng.
 */
export function flashPlanOf(
  def: Pick<SkillDef, "shape" | "reach">,
  x: number,
  y: number,
  angle: number,
  range: number,
  co: number,
): FlashPlan | null {
  if (!Number.isFinite(x + y + angle + range + co) || !(range > 0)) return null;
  const huong = HUONG.has(def.shape);
  if (!huong && !VUNG.has(def.shape)) return null;
  const reach = def.reach ?? 0;
  const dist = huong ? range * 0.58 : reach;
  const room = huong ? range * 0.27 : (range - reach) * 0.45;
  const r = Math.min(FLASH_R * co, room);
  if (!(r > 0)) return null;
  // cùng gốc nâng với hạt của chiêu (`planCastFx`)
  const gy = y + CAST_Y_OFFSET - (huong && def.shape !== "chain" ? headClear(angle) : 0);
  return { x: x + Math.cos(angle) * dist, y: gy + Math.sin(angle) * dist, r };
}

/** Sao tám tia: tia dài / ngắn xen kẽ (1,5 r và 0,85 r), lõi tròn; trả đỉnh đa giác. */
export function flashStar(r: number): { x: number; y: number }[] {
  return Array.from({ length: 16 }, (_, i) => {
    const d = i % 2 ? r * 0.3 : (i % 4 ? 0.85 : 1.5) * r;
    const g = (i / 16) * Math.PI * 2;
    return { x: Math.cos(g) * d, y: Math.sin(g) * d };
  });
}

export interface AuraRing {
  rx: number;
  alpha: number;
}

/** Các vành ở thời điểm `age` ms: vành nở 0,7 -> 1,12 lần rồi nhạt (giảm chuyển động: đứng yên), vành tầng 1,16 lần. */
export function auraRings(a: AuraSpec, age: number): AuraRing[] {
  const k = Math.min(1, Math.max(0, age / AURA_RING_MS));
  const out: AuraRing[] = [];
  if (a.vanh && k < 1) out.push({ rx: a.r * (a.still ? 1 : 0.7 + 0.42 * k), alpha: 1 - k });
  if (a.vanhTang && k < 1) out.push({ rx: a.r * 1.16, alpha: 0.8 * (1 - k) });
  return out;
}

export interface AuraPlay {
  spec: Spectacle;
  element: string | undefined;
  by: string;
  mine: boolean;
  reducedMotion: boolean;
  now: number;
}

interface Item {
  g: Phaser.GameObjects.Graphics;
  a: AuraSpec | null;
  by: string;
  mine: boolean;
  colors: readonly [number, number];
  at: number;
}

export interface AuraDeps {
  tier: () => Tier;
  /** Vị trí hiện tại của người dùng; `null` khi đã rời tầm / rời phòng. */
  anchor: (by: string, mine: boolean) => { x: number; y: number; dead: boolean } | null;
}

export class AuraLayer {
  private readonly items: Item[] = [];
  /** Chớp chỉ có ở chiêu của mình (`Spectacle.chop`) nên một `Graphics` là đủ. */
  private flashG?: Phaser.GameObjects.Graphics;
  private flashAt: number | null = null;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly deps: AuraDeps,
  ) {}

  /** Số người đang có quầng / vành (cho test và E2E). */
  get alive(): number {
    return this.items.filter((i) => i.a).length;
  }

  /** Chớp tại chỗ trúng, đứng yên tại chỗ; lần sau thay lần trước. */
  flash(plan: FlashPlan, element: string | undefined, now: number): void {
    const [light, mid] = AURA_COLORS[element ?? "none"] ?? AURA_COLORS.none!;
    const g = (this.flashG ??= this.scene.add.graphics().setDepth(AURA_DEPTH));
    g.clear().setPosition(plan.x, plan.y).setAlpha(1);
    g.fillStyle(mid, 0.7);
    g.fillPoints(flashStar(plan.r), true);
    g.fillStyle(light, 0.95);
    g.fillCircle(0, 0, plan.r * 0.42);
    this.flashAt = now;
  }

  get flashing(): boolean {
    return this.flashAt !== null;
  }

  play(p: AuraPlay): void {
    const a = auraSpecOf(p.spec, p.reducedMotion);
    if (!a) return;
    const it = this.slot(p.by, p.mine);
    if (!it) return;
    it.a = a;
    it.by = p.by;
    it.mine = p.mine;
    it.colors = AURA_COLORS[p.element ?? "none"] ?? AURA_COLORS.none!;
    it.at = p.now;
    this.draw(it, p.now);
  }

  update(now: number): void {
    for (const it of this.items) if (it.a) this.draw(it, now);
    if (this.flashAt === null) return;
    const age = now - this.flashAt;
    if (age >= FLASH_MS) {
      this.flashG?.clear();
      this.flashAt = null;
    } else if (age >= FLASH_MS / 2) this.flashG?.setAlpha(0.55); // khung thứ hai
  }

  /** Một người một chỗ; hết chỗ thì lấy của người khác cũ nhất. Người khác không đẩy được của mình. */
  private slot(by: string, mine: boolean): Item | undefined {
    const cap = AURA_CAP[this.deps.tier()];
    const same = this.items.find((i) => i.a && i.by === by);
    if (same) return same;
    const live = this.items.filter((i) => i.a);
    if (live.length < cap) {
      const free = this.items.find((i) => !i.a);
      if (free) return free;
      const g = this.scene.add.graphics().setDepth(AURA_DEPTH);
      const it: Item = { g, a: null, by, mine, colors: AURA_COLORS.none!, at: 0 };
      this.items.push(it);
      return it;
    }
    const old = live.filter((i) => !i.mine).sort((x, y) => x.at - y.at)[0];
    return old ?? (mine ? live[0] : undefined);
  }

  private draw(it: Item, now: number): void {
    const a = it.a!;
    const age = now - it.at;
    const at = age < AURA_MS ? this.deps.anchor(it.by, it.mine) : null;
    it.g.clear();
    if (!at || at.dead) {
      it.a = null;
      return;
    }
    it.g.setPosition(at.x, at.y + AURA_FOOT_Y);
    // quầng giữ nguyên nửa đầu rồi nhạt dần
    const fade = Math.min(1, 2 * (1 - age / AURA_MS));
    if (a.quang) {
      for (const [k, c, alpha] of AURA_STEPS) {
        it.g.fillStyle(it.colors[c], alpha * fade);
        it.g.fillEllipse(0, 0, 2 * a.r * k, 2 * a.r * k * AURA_FLAT);
      }
    }
    for (const v of auraRings(a, age)) {
      it.g.lineStyle(2, it.colors[0], v.alpha);
      it.g.strokeEllipse(0, 0, 2 * v.rx, 2 * v.rx * AURA_FLAT);
    }
  }
}
