/**
 * Báo trước đòn (`warn`) và đạn tầm xa (`bolt`) của quái (M7.7, #508; hợp đồng `shared/` `FxMsg`, hành vi quái M7.3 #504). Lớp THUẦN: không Phaser, không đồng hồ thật
 * (mọi hàm nhận `elapsed` ms), nên test tất định được. `telegraph-layer.ts` vẽ bằng Graphics từ pool; máy chủ quyết định mọi trúng / trượt, đây chỉ là hình ảnh.
 *
 * Vì sao client TỰ vẽ đạn: máy chủ chỉ gửi MỘT tin `bolt` lúc bắn (vị trí, hướng, tốc độ, tầm); đạn không là state (tiết kiệm băng thông, `MAX_BOLTS`). Client lấy vị trí
 * đạn bằng `x0 + cos(angle) * min(speed * t, range)`, cùng công thức máy chủ dùng để kiểm trúng, nên mắt người chơi thấy đạn ở đúng chỗ nó gây sát thương.
 *
 * Mọi số từ tin nhắn đều bị kiểm hữu hạn và kẹp vào khoảng hợp lý: tin hỏng không làm vẽ vô hạn / NaN / tốn bộ nhớ.
 */
import { elementOf, type FxMsg } from "@tien-gioi/shared";
import { castTint } from "./cast-fx";

export type WarnMsg = Extract<FxMsg, { kind: "warn" }>;
export type BoltMsg = Extract<FxMsg, { kind: "bolt" }>;

/** Một vùng báo không sống ngắn hơn / dài hơn các mốc này (ms): quá ngắn thì không kịp thấy, quá dài thì có thể là tin hỏng. */
export const WARN_MIN_MS = 80;
export const WARN_MAX_MS = 3000;
/** Bán kính / chiều dài tối đa (px) và bề rộng tối đa của vùng `line` (px). Màn hình ~1280 px: 480 đã phủ nửa màn. */
export const WARN_MAX_R = 480;
export const WARN_MAX_W = 320;
/** Sau khi hết `ms` (đòn đáp xuống) vùng báo mờ nhanh trong khoảng này rồi biến mất (ms). */
export const WARN_FADE_MS = 140;
/** Mặc định khi tin `cone` / `line` thiếu số đo. */
export const WARN_DEFAULT_ARC = Math.PI / 2;
export const WARN_DEFAULT_W = 24;
/** Số đoạn xấp xỉ cung của vùng `cone` (đỉnh = steps + 2 kể cả tâm). */
export const WARN_MAX_ARC_STEPS = 12;
/** Đạn: tốc độ (px/giây) và tầm (px) hợp lệ. Nhanh hơn 1600 px/s thì người chơi không còn nhìn thấy gì để tránh. */
export const BOLT_MAX_SPEED = 1600;
export const BOLT_MAX_RANGE = 1000;
export const BOLT_MIN_SPEED = 20;
/** Màu đạn khi quái không có hệ (cùng màu vệt chém của yêu thú `mslash`). */
export const BOLT_NEUTRAL_TINT = 0xff6050;
/** Đạn tới cuối tầm thì mờ nhanh trong khoảng này (ms). */
export const BOLT_FADE_MS = 90;

/** Có hệ thật (không phải thiếu / lạ / `none`)? Quái vô sắc cho đạn màu trung tính chứ không xám. */
const hasElement = (e: unknown) => {
  const id = elementOf(e)?.id;
  return id !== undefined && id !== "none";
};
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const finite = (...v: number[]) => v.every((n) => Number.isFinite(n));

export interface WarnPlan {
  shape: "circle" | "cone" | "line";
  x: number;
  y: number;
  /** circle: bán kính; cone: bán kính cung; line: chiều dài (px) */
  r: number;
  /**
   * Bán kính TRONG của `circle` (px, mục 42 trùm, VÀNH KHUYÊN): vùng nguy hiểm là `[r0, r]`, bên trong `r0` là chỗ an toàn. 0 = hình tròn đặc (mọi tin cũ, hoặc `r0` hỏng / không nhỏ hơn
   * `r`: coi là đặc, nghiêng về phía THẬN TRỌNG như client cũ vì vẽ thừa vùng nguy hiểm không giết ai, vẽ thiếu thì có).
   */
  r0: number;
  angle: number;
  /** Góc mở của `cone` (rad) */
  arc: number;
  /** Bề rộng của `line` (px) */
  w: number;
  /** Thời gian tới lúc đòn đáp xuống (ms) */
  ms: number;
}

/** Kiểm + kẹp tin `warn`. `null` khi hình lạ hoặc số không hữu hạn / không dương. */
export function planWarn(m: WarnMsg): WarnPlan | null {
  const shape = m?.shape;
  if (shape !== "circle" && shape !== "cone" && shape !== "line") return null;
  if (!finite(m.x, m.y, m.r, m.ms) || !(m.r > 0) || !(m.ms > 0)) return null;
  const angle = m.angle === undefined ? 0 : m.angle;
  const arc = m.arc === undefined ? WARN_DEFAULT_ARC : m.arc;
  const w = m.w === undefined ? WARN_DEFAULT_W : m.w;
  if (!finite(angle, arc, w) || !(arc > 0) || !(w > 0)) return null;
  const r = clamp(m.r, 4, WARN_MAX_R);
  // vành khuyên: chỉ `circle`, 0 < r0 < r (sau khi kẹp r); r0 hỏng / vượt r thì hình tròn ĐẶC (thận trọng)
  const r0 =
    shape === "circle" && m.r0 !== undefined && Number.isFinite(m.r0) && m.r0 > 0 && m.r0 < r
      ? clamp(m.r0, 2, Math.max(2, r - 2))
      : 0;
  return {
    shape,
    x: m.x,
    y: m.y,
    r,
    r0,
    angle,
    arc: clamp(arc, 0.1, Math.PI * 2),
    w: clamp(w, 4, WARN_MAX_W),
    ms: clamp(m.ms, WARN_MIN_MS, WARN_MAX_MS),
  };
}

/** Tiến độ gồng 0..1: vùng tô đặc lớn dần từ tâm tới viền theo thời gian, hết `ms` là đầy = lúc đòn đáp xuống. */
export function warnProgress(elapsed: number, ms: number): number {
  if (!(ms > 0) || !Number.isFinite(elapsed)) return 1;
  return clamp(elapsed / ms, 0, 1);
}

/** Độ đậm của nét viền: nhịp thở nhanh dần về cuối cho tới lúc đáp; giảm chuyển động thì đứng yên. Luôn trong (0.45, 0.95). */
export function warnOutlineAlpha(elapsed: number, ms: number, reduced: boolean): number {
  if (reduced) return 0.8;
  const p = warnProgress(elapsed, ms);
  const hz = 2 + 4 * p; // 2 -> 6 nhịp/giây
  return 0.7 + 0.25 * Math.sin((elapsed / 1000) * Math.PI * 2 * hz);
}

/** Độ đậm của vùng tô đặc: tăng theo tiến độ (đậm dần = sắp đáp). Sau `ms` mờ dần về 0 trong `WARN_FADE_MS`. */
export function warnFillAlpha(elapsed: number, ms: number): number {
  const p = warnProgress(elapsed, ms);
  const base = 0.14 + 0.26 * p;
  if (elapsed <= ms) return base;
  return base * clamp(1 - (elapsed - ms) / WARN_FADE_MS, 0, 1);
}

/** Vùng báo còn sống không (kể cả khoảng mờ sau `ms`). */
export function warnAlive(elapsed: number, ms: number): boolean {
  return elapsed < ms + WARN_FADE_MS;
}

/** Sóng xung kích của vòng `circle`: nở thêm tối đa chừng này (so với bán kính vòng) trong `WARN_FADE_MS`. */
export const WARN_BURST_GROW = 0.2;
/** Độ đậm lớn nhất của chớp trắng phủ vòng ngay lúc đáp (mờ về 0 trong `WARN_FADE_MS`). */
export const WARN_BURST_FLASH = 0.35;

/** Hình của sóng xung kích tại một thời điểm: bán kính vòng sóng = `r * scale`, độ đậm nét sóng `ring`, độ đậm chớp trắng `flash`. */
export interface WarnBurst {
  scale: number;
  ring: number;
  flash: number;
}

/**
 * Sóng xung kích LÚC ĐÒN ĐÁP XUỐNG (đập đất, #629): vùng `circle` hết `ms` thì ngoài việc mờ đi còn có một vòng sóng trắng nở nhanh từ viền ra ngoài và một chớp trắng phủ
 * vòng, để người chơi thấy "đòn vừa đáp" (trước đó chỉ thấy vòng tự biến mất kèm vệt chém nhỏ). Chỉ vùng `circle` có (nón / vạch là đòn lao / chém, đã có vệt riêng).
 * `null` khi chưa tới lúc đáp (`elapsed <= ms`), đã hết `WARN_FADE_MS` hoặc số không hợp lệ. Giảm chuyển động: không nở, không chớp, chỉ đổi nét viền sang trắng rồi mờ
 * (người nhạy với chớp sáng / chuyển động vẫn thấy dấu hiệu đòn đã đáp).
 */
export function warnBurst(
  elapsed: number,
  ms: number,
  shape: string,
  reduced: boolean,
): WarnBurst | null {
  if (shape !== "circle") return null;
  if (!Number.isFinite(elapsed) || !(ms > 0) || elapsed <= ms) return null;
  const q = (elapsed - ms) / WARN_FADE_MS;
  if (q >= 1) return null;
  const fade = 1 - q;
  if (reduced) return { scale: 1, ring: fade, flash: 0 };
  // nở nhanh rồi chậm dần (easeOutCubic), mờ tuyến tính
  const e = 1 - fade * fade * fade;
  return { scale: 1 + WARN_BURST_GROW * e, ring: fade, flash: WARN_BURST_FLASH * fade };
}

/** Khoảng cách từ điểm (px, py) tới đoạn (ax, ay)-(bx, by). */
function segDist(px: number, py: number, ax: number, ay: number, bx: number, by: number): number {
  const dx = bx - ax;
  const dy = by - ay;
  const len2 = dx * dx + dy * dy;
  const t = len2 === 0 ? 0 : clamp(((px - ax) * dx + (py - ay) * dy) / len2, 0, 1);
  return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
}

/** Hiệu hai góc, chuẩn về [0, pi]. */
function angleDiff(a: number, b: number): number {
  const d = Math.abs(a - b) % (Math.PI * 2);
  return d > Math.PI ? Math.PI * 2 - d : d;
}

/**
 * Người chơi (tâm (px, py), bán kính thân `pad`) có đang đứng TRONG vùng báo không: đúng ý nghĩa vùng máy chủ kiểm trúng (thân chạm vào vùng là trúng), dùng để cảnh báo
 * "bạn đang trong vùng nguy hiểm" (viền sáng + tiếng báo). `line`: khoảng cách tới đoạn dài `r` <= nửa bề rộng + `pad` (hình viên thuốc, như `charge.ts`); `circle`: khoảng cách
 * tâm <= `r` + `pad` (vành khuyên: và >= `r0` - `pad`); `cone`: trong bán kính `r` + `pad` và lệch hướng không quá nửa góc mở (nới thêm `asin(pad / d)` vì thân có bề rộng). Số không hữu hạn thì `false`.
 */
export function warnCovers(plan: WarnPlan, px: number, py: number, pad = 0): boolean {
  if (!finite(px, py, pad)) return false;
  const p = Math.max(0, pad);
  if (plan.shape === "circle") {
    const d = Math.hypot(px - plan.x, py - plan.y);
    // vành khuyên: thân chạm DẢI [r0, r] mới là trúng; đứng trọn trong lỗ giữa (thân không chạm dải) là an toàn
    return d <= plan.r + p && d >= plan.r0 - p;
  }
  if (plan.shape === "line") {
    const bx = plan.x + Math.cos(plan.angle) * plan.r;
    const by = plan.y + Math.sin(plan.angle) * plan.r;
    return segDist(px, py, plan.x, plan.y, bx, by) <= plan.w / 2 + p;
  }
  const d = Math.hypot(px - plan.x, py - plan.y);
  if (d > plan.r + p) return false;
  if (d <= p) return true; // thân đã chạm tâm quạt
  const slack = Math.asin(Math.min(1, p / d));
  return angleDiff(Math.atan2(py - plan.y, px - plan.x), plan.angle) <= plan.arc / 2 + slack;
}

/** Một nhịp hoạt hình của hình báo trước BD (ms): 8 khung một vòng (`NB_GONG` ở `bao-truoc.mjs`). */
export const WARN_ART_FRAME_MS = 140;

/**
 * Số đo cho shader BD (`warn-art.ts`), ghi vào `out` (12 số, không cấp phát): r, [r0 | góc mở | bề rộng], góc, dáng (0 tròn, 1 vành khuyên, 2 quạt, 3 đường); tiến độ, khung,
 * khung đáp (0 = chưa đáp, 1..3), đang đứng trong; góc trên trái và cỡ khung chữ nhật bọc vùng (hướng sang phải, dư 2 px).
 */
export function warnArtParams(
  out: number[],
  plan: WarnPlan,
  elapsed: number,
  danger: boolean,
): number[] {
  const { shape, r, r0, arc, w } = plan;
  const line = shape === "line";
  const cone = shape === "cone";
  const half = line ? w / 2 : cone && arc < Math.PI ? r * Math.sin(arc / 2) : r;
  const x0 = (line ? -half : cone && arc < Math.PI ? 0 : -r) - 2;
  out[0] = r;
  out[1] = line ? w : cone ? arc : r0;
  out[2] = shape === "circle" ? 0 : plan.angle;
  out[3] = line ? 3 : cone ? 2 : r0 > 0 ? 1 : 0;
  out[4] = warnProgress(elapsed, plan.ms);
  out[5] = Math.floor(elapsed / WARN_ART_FRAME_MS) % 8;
  out[6] =
    elapsed < plan.ms ? 0 : Math.min(3, 1 + Math.floor(((elapsed - plan.ms) / WARN_FADE_MS) * 3));
  out[7] = danger ? 1 : 0;
  out[8] = x0;
  out[9] = -half - 2;
  out[10] = (line ? r + half : r) + 2 - x0;
  out[11] = half * 2 + 4;
  return out;
}

export interface Pt {
  x: number;
  y: number;
}

/** Số đoạn cung theo bậc chất lượng: bậc ít chi tiết vẽ thô hơn (`emitterBudget` Thấp 4 -> 5, Vừa 10 -> 8, Cao 24+ -> 12). */
export function warnArcSteps(emitterBudget: number): number {
  if (!Number.isFinite(emitterBudget)) return 5;
  return clamp(Math.round(4 + emitterBudget / 3), 5, WARN_MAX_ARC_STEPS);
}

/**
 * Ghi đa giác của vùng `cone` / `line` vào `out` (toạ độ TƯƠNG ĐỐI với (x, y) của vùng), `scale` 0..1 co chiều dài / bán kính (vùng tô đặc lớn dần). Trả số đỉnh đã ghi
 * (0 với `circle`: vẽ bằng hình tròn). Không cấp phát mảng mới: `out` phải có sẵn >= WARN_MAX_ARC_STEPS + 2 phần tử.
 *  - `cone`: tâm rồi các điểm trên cung (steps + 1 điểm) từ angle - arc/2 tới angle + arc/2;
 *  - `line`: hình viên thuốc quanh đoạn dài `r * scale` từ tâm theo `angle`, nửa bề rộng `w / 2`, hai đầu TRÒN (như vùng máy chủ kiểm trúng, `segDist`; #3035).
 */
export function warnPolygon(out: Pt[], plan: WarnPlan, scale: number, steps: number): number {
  const s = clamp(scale, 0, 1);
  if (plan.shape === "cone") {
    const n = clamp(Math.floor(steps), 1, WARN_MAX_ARC_STEPS);
    out[0].x = 0;
    out[0].y = 0;
    const r = plan.r * s;
    const a0 = plan.angle - plan.arc / 2;
    for (let i = 0; i <= n; i++) {
      const a = a0 + (plan.arc * i) / n;
      out[i + 1].x = Math.cos(a) * r;
      out[i + 1].y = Math.sin(a) * r;
    }
    return n + 2;
  }
  if (plan.shape === "line") {
    // hai nửa cung (>= 4 đoạn: bậc thấp cũng không hụt quá vài px): đầu xa trước, rồi đầu gần; hai cạnh thẳng là đoạn nối giữa chúng
    const n = clamp(Math.floor(steps / 2), 4, WARN_MAX_ARC_STEPS / 2);
    const len = plan.r * s;
    const hw = plan.w / 2;
    const ex = Math.cos(plan.angle) * len;
    const ey = Math.sin(plan.angle) * len;
    for (let i = 0; i <= n; i++) {
      const a = plan.angle + Math.PI / 2 - (Math.PI * i) / n;
      out[i].x = ex + Math.cos(a) * hw;
      out[i].y = ey + Math.sin(a) * hw;
      // đầu gần đối xứng tâm với đầu xa
      out[n + 1 + i].x = -Math.cos(a) * hw;
      out[n + 1 + i].y = -Math.sin(a) * hw;
    }
    return 2 * n + 2;
  }
  return 0;
}

export interface BoltPlan {
  x: number;
  y: number;
  angle: number;
  /** px/giây */
  speed: number;
  /** px */
  range: number;
  tint: number;
  /** Thời gian bay hết tầm (ms) */
  flightMs: number;
}

/** Kiểm + kẹp tin `bolt`. `null` khi số không hữu hạn / không dương. Hệ lạ (hoặc không có) -> màu trung tính. */
export function planBolt(m: BoltMsg): BoltPlan | null {
  if (!finite(m?.x, m?.y, m?.angle, m?.speed, m?.range)) return null;
  if (!(m.speed > 0) || !(m.range > 0)) return null;
  const speed = clamp(m.speed, BOLT_MIN_SPEED, BOLT_MAX_SPEED);
  const range = clamp(m.range, 1, BOLT_MAX_RANGE);
  return {
    x: m.x,
    y: m.y,
    angle: m.angle,
    speed,
    range,
    tint: hasElement(m.element) ? castTint(m.element) : BOLT_NEUTRAL_TINT,
    flightMs: (range / speed) * 1000,
  };
}

/** Bước lấy mẫu ô chặn dọc đường bay (px): CÙNG giá trị `BOLT_WALL_SAMPLE` của máy chủ (`server/src/systems/bolt.ts`), nhỏ hơn một ô (32 px) nên không lọt qua tường mỏng. */
export const BOLT_WALL_SAMPLE = 16;
/** Số lần chia đôi tinh chỉnh chỗ chạm tường trong một bước lấy mẫu (16 px -> ~1 px). */
const WALL_REFINE_STEPS = 4;

/**
 * Cắt tầm bay của đạn tại ô chặn đầu tiên dọc đường bay: máy chủ dừng đạn ở ô chặn (tường, đá, nước sâu), nên hình không được vẽ đạn bay xuyên qua. `blocked` là
 * `map.isBlockedPx` của bản đồ hiện tại; bỏ trống / không gặp ô chặn trong tầm thì trả đúng `plan` cũ (không cấp phát). Trả kế hoạch MỚI (không sửa `plan`) với
 * `range` / `flightMs` đã cắt; chạm tường ngay trước mặt thì `range` = 0 (đạn tắt ngay tại chỗ).
 */
export function clipBoltToWall(
  plan: BoltPlan,
  blocked: ((x: number, y: number) => boolean) | undefined,
): BoltPlan {
  if (!blocked) return plan;
  const ux = Math.cos(plan.angle);
  const uy = Math.sin(plan.angle);
  let free = 0; // quãng đã biết là thoáng
  for (;;) {
    const d = Math.min(plan.range, free + BOLT_WALL_SAMPLE);
    if (blocked(plan.x + ux * d, plan.y + uy * d)) {
      // chạm tường trong (free, d]: chia đôi để dừng sát tường
      let lo = free;
      let hi = d;
      for (let i = 0; i < WALL_REFINE_STEPS; i++) {
        const mid = (lo + hi) / 2;
        if (blocked(plan.x + ux * mid, plan.y + uy * mid)) hi = mid;
        else lo = mid;
      }
      return { ...plan, range: lo, flightMs: (lo / plan.speed) * 1000 };
    }
    if (d >= plan.range) return plan; // hết tầm mà không gặp ô chặn
    free = d;
  }
}

/** Quãng đã bay (px) sau `elapsed` ms: không âm, không vượt tầm. */
export function boltTravelled(plan: BoltPlan, elapsed: number): number {
  if (!Number.isFinite(elapsed) || elapsed <= 0) return 0;
  return Math.min(plan.range, (plan.speed * elapsed) / 1000);
}

/** Vị trí đạn sau `elapsed` ms (ghi vào `out`, không cấp phát). */
export function boltPosition(out: Pt, plan: BoltPlan, elapsed: number): Pt {
  const d = boltTravelled(plan, elapsed);
  out.x = plan.x + Math.cos(plan.angle) * d;
  out.y = plan.y + Math.sin(plan.angle) * d;
  return out;
}

/** Đạn còn sống không: bay hết tầm rồi mờ nhanh trong `BOLT_FADE_MS`. */
export function boltAlive(plan: BoltPlan, elapsed: number): boolean {
  return elapsed < plan.flightMs + BOLT_FADE_MS;
}

/** Độ đậm của đạn: 1 khi đang bay, mờ về 0 trong `BOLT_FADE_MS` sau khi hết tầm. */
export function boltAlpha(plan: BoltPlan, elapsed: number): number {
  if (elapsed <= plan.flightMs) return 1;
  return clamp(1 - (elapsed - plan.flightMs) / BOLT_FADE_MS, 0, 1);
}

/** Trần số vùng báo / đạn sống cùng lúc theo ngân sách emitter của bậc chất lượng (Thấp 4, Vừa 10 -> 10 / 16, Cao 24 -> 14 / 24, Rất cao 40 -> 16 / 32).
 * Sàn 10 / 16: vượt trần thì vùng SẮP ĐÁP mất hình, nên bậc Thấp cũng phải đủ chỗ cho cả bầy quái ra đòn một lúc (#3984); các hình này chỉ là nét, không tốn texture. */
export interface TelegraphLimits {
  warns: number;
  bolts: number;
  /** Vẽ chi tiết (nét viền nhịp thở, vệt đuôi đạn) hay chỉ hình tối thiểu */
  detail: boolean;
}
export function telegraphLimits(emitterBudget: number): TelegraphLimits {
  const b = Number.isFinite(emitterBudget) ? emitterBudget : 4;
  return {
    warns: clamp(Math.round(b / 2) + 2, 10, 16),
    bolts: clamp(Math.round(b), 16, 32),
    detail: b >= 10,
  };
}

/** Số điểm vệt đuôi đạn (0 khi không chi tiết). Cao -> 4, Vừa -> 3. */
export function boltTrailCount(limits: TelegraphLimits): number {
  return limits.detail ? (limits.bolts >= 24 ? 4 : 3) : 0;
}
