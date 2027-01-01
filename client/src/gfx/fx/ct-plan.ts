/**
 * KẾ HOẠCH vẽ hình chiêu TRÙM CT-xx (#2987, CT lát 2): hàm THUẦN (không Phaser, không DOM) từ tờ (`CtSheetInfo`), hình chiêu thật của máy chủ (`BossShape`) và tin `bossCast` (cộng, với hình rơi tại chỗ khác
 * thân trùm, tâm vùng của tin `warn` đi liền sau) ra: vẽ Ở ĐÂU, xoay / phóng bao nhiêu, bắt đầu SAU bao lâu, mỗi lúc hiện KHUNG nào. Lớp vẽ (`CtLayer`, lát sau) chỉ việc đặt sprite theo kế hoạch này.
 *
 * Quy ước của tờ (`docs/THIET_KE_DO_HOA_TU_LAM.md` mục "Hiệu ứng riêng cho chiêu TRÙM"): hình là lúc đòn NỔ, vẽ hướng PHẢI, 1 px tờ = 1 px thế giới (nhân `tiLe` với tờ vẽ nửa cỡ), `neo` là chỗ trùm đứng (nón, lao, vành,
 * triệu hồi, giáp, hồi máu) hoặc TÂM vùng (rơi tại chỗ, vũng, dịch chuyển, kéo).
 *
 *  - Nón / đường / lao (`cone`, `line`, `charge`): đặt ở thân trùm, XOAY theo hướng đòn (`angle` của `bossCast`, thiếu = 0); các hình khác đối xứng tâm nên không xoay.
 *  - Chiêu có vật ĐỨNG (`info.doc`, #3337) có tờ phụ cho đòn lên / xuống: `ctHuong` chọn tờ gần hướng đòn nhất, kế hoạch chỉ xoay phần LỆCH còn lại (tối đa 45 độ); đánh chếch sang trái thì lật ngang.
 *  - Rơi tại chỗ / vũng / dịch chuyển (`circleAt`, `pool`, `blink`): tâm là điểm của `warn`; KHÔNG có `warn` thì không vẽ (`null`: đặt ở thân trùm là sai chỗ, giữ hình báo trước cũ). Vành / kéo / triệu hồi / giáp /
 *    hồi máu: tâm là thân trùm (máy chủ khoá `cast.x/y` = chỗ trùm đứng, `server/src/systems/boss.ts` `planCast`), có `warn` thì dùng chính nó.
 *  - Giờ: hình nổ lúc đòn đáp (`castMs` = `bossCast.ms` đã rút theo RTT, cùng nguồn với vùng báo); riêng HỒI MÁU chạy NGAY LÚC VẬN công, suốt `castMs`, vì khung lặp là cảnh đang vận.
 *    Tờ có `van` (mục 139) chạy chừng ấy khung VẬN trước, khung số `van` rơi đúng lúc nổ.
 *  - Khung: không `pha.lap` = phát một lần `HU_FRAME_MS` mỗi khung. Có `pha.lap` = đoạn đầu một lần, đoạn lặp cho tới khi hết giờ rồi đoạn cuối một lần; giờ của vũng là `ttlMs`, của giáp là `ms`, của hồi máu là `castMs`.
 *  - Mưa (`rain`): MỖI vòng có `warn` riêng, tờ là hình của MỘT vòng: dùng `ctRainPlan` cho từng `warn` (lớp vẽ lát sau gọi khi đang có chiêu mưa của trùm đó).
 */
import type { CtSheetInfo } from "./ct-store";

/** Mỗi khung hiện bấy nhiêu ms (cùng nhịp hình chiêu người chơi `HU_FRAME_MS` = 80; ở đây khai lại để tệp thuần không kéo `hu-fx`). */
export const CT_FRAME_MS = 80;

/** Phần của hình chiêu mà kế hoạch đọc (`BossShape` ở shared đầy đủ, hoặc `CtHinh` trong manifest ở client): loại hình, và `ttlMs` / `ms` cho hình có giờ lặp. */
export interface CtShapeLike {
  t: string;
  ttlMs?: number;
  ms?: number;
}

export interface CtCast {
  /** Chỗ trùm đứng lúc bắt đầu vận (`bossCast.x / y`) */
  x: number;
  y: number;
  /** Hướng đòn (rad, `bossCast.angle`); thiếu / hỏng = 0 */
  angle?: number;
  /** Từ lúc báo tới lúc đòn nổ (ms), đã rút theo RTT */
  ms: number;
}
export interface CtCentre {
  x: number;
  y: number;
}

export interface CtPlan {
  /** Id tờ (`ct_xx`) */
  id: string;
  /** Chỗ đặt điểm `neo` của tờ (px thế giới) */
  x: number;
  y: number;
  /** Gốc xoay / đặt (`neo` / cỡ khung, 0..1) */
  originX: number;
  originY: number;
  rotation: number;
  /** Lật ngang (chỉ tờ phụ lên / xuống khi đòn chếch sang trái) */
  flipX: boolean;
  scale: number;
  /** Đi theo thân trùm mỗi khung (chiêu lao, giáp): chỗ `x`, `y` chỉ là chỗ lúc bắt đầu */
  bam: boolean;
  /** Chờ bấy nhiêu ms kể từ lúc nhận tin rồi mới hiện khung đầu; ÂM khi báo trước ngắn hơn nhịp vận (bỏ bớt khung vận, lúc nổ vẫn đúng) */
  delayMs: number;
  /** Đòn NỔ sau bấy nhiêu ms kể từ lúc nhận tin (= `delayMs` khi tờ không có nhịp vận) */
  noMs: number;
  /** Hiện bấy nhiêu ms (từ khung đầu tới hết) */
  durationMs: number;
  frames: number;
  /** Đoạn khung lặp [từ, đến] hoặc `null` (phát một lần) */
  lap: [number, number] | null;
}

const finite = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);

/** Hình xoay theo hướng đòn (nón, đường, lao); còn lại đối xứng tâm. */
const XOAY = new Set<string>(["cone", "line", "charge"]);
/** Hình CẦN tâm của `warn` (tâm khác thân trùm). */
const CAN_TAM = new Set<string>(["circleAt", "pool", "blink"]);

export type CtHuong = "len" | "xuong";
/** Đòn hướng `angle` gần trục dọc hơn trục ngang thì là lên / xuống; đúng 45 độ, hỏng, hay hình không xoay: `undefined` (dùng tờ gốc). */
export function ctHuong(t: string, angle: number | undefined): CtHuong | undefined {
  if (!XOAY.has(t) || !finite(angle)) return undefined;
  const s = Math.sin(angle);
  if (Math.abs(s) - Math.abs(Math.cos(angle)) < 1e-6) return undefined;
  return s < 0 ? "len" : "xuong";
}

/** Thời gian hiện của hình có đoạn lặp, theo hình chiêu; `null` khi không tính được (khai báo sai). */
function lapSpanMs(hinh: CtShapeLike, castMs: number): number | null {
  switch (hinh.t) {
    case "pool":
      return hinh.ttlMs ?? null;
    case "buff":
      return hinh.ms ?? null;
    case "heal":
      return castMs;
    default:
      return null;
  }
}

/**
 * Kế hoạch vẽ một lần vận chiêu. `null` khi không vẽ được (dữ liệu hỏng, hình rơi tại chỗ mà thiếu `warn`, chiêu mưa: đi đường `ctRainPlan`, hoặc tờ có đoạn lặp mà hình chiêu không có giờ để lặp):
 * lớp vẽ giữ hình báo trước cũ cho lần này. `huong`: `id` / `info` là tờ phụ lên / xuống.
 */
export function ctPlanOf(
  id: string,
  info: CtSheetInfo,
  hinh: CtShapeLike,
  cast: CtCast,
  centre?: CtCentre,
  huong?: CtHuong,
): CtPlan | null {
  if (hinh.t === "rain") return null;
  if (!finite(cast.x) || !finite(cast.y) || !finite(cast.ms) || cast.ms < 0) return null;
  const angle = finite(cast.angle) ? cast.angle : 0;
  let x = cast.x;
  let y = cast.y;
  if (centre && finite(centre.x) && finite(centre.y)) {
    x = centre.x;
    y = centre.y;
  } else if (CAN_TAM.has(hinh.t)) return null;
  const lap = info.pha?.lap ?? null;
  const span = lapSpanMs(hinh, cast.ms);
  // Hình có đoạn lặp phải có giờ để lặp; hình KHÔNG có giờ lặp thì không được khai đoạn lặp (kẹt phát mãi)
  if ((lap === null) !== (span === null)) return null;
  const intro = lap ? lap[0] : 0;
  const outro = lap ? info.frames - 1 - lap[1] : 0;
  // nhịp vận chạy TRƯỚC lúc nổ; hồi máu vốn đã chạy suốt lúc vận nên không có
  const vanMs = hinh.t === "heal" ? 0 : (info.van ?? 0) * CT_FRAME_MS;
  const noMs = hinh.t === "heal" ? 0 : cast.ms;
  const durationMs =
    lap && span !== null
      ? Math.max(span + vanMs, (intro + outro + (lap[1] - lap[0] + 1)) * CT_FRAME_MS)
      : info.frames * CT_FRAME_MS;
  return {
    id,
    x,
    y,
    originX: info.neo[0] / info.w,
    originY: info.neo[1] / info.h,
    // tờ phụ đã vẽ sẵn theo trục dọc: chỉ xoay phần lệch; `sin(angle - trục)` gọn về [-45, 45] độ dù `angle` lệch bội của 2 PI
    rotation: huong
      ? Math.asin(Math.sin(angle - (huong === "len" ? -Math.PI / 2 : Math.PI / 2)))
      : XOAY.has(hinh.t)
        ? angle
        : 0,
    flipX: huong !== undefined && Math.cos(angle) < -1e-6,
    scale: info.tiLe,
    bam: info.bam,
    delayMs: noMs - vanMs,
    noMs,
    durationMs,
    frames: info.frames,
    lap: lap ? [lap[0], lap[1]] : null,
  };
}

/**
 * Kế hoạch MỘT vòng mưa: `warn` của vòng báo tâm `(x, y)` và `warnMs` tới lúc vòng rơi (đã rút theo RTT). Tờ của chiêu mưa là hình của một vòng, phát một lần.
 */
export function ctRainPlan(
  id: string,
  info: CtSheetInfo,
  x: number,
  y: number,
  warnMs: number,
): CtPlan | null {
  if (!finite(x) || !finite(y) || !finite(warnMs) || warnMs < 0) return null;
  if (info.pha?.lap) return null;
  return {
    id,
    x,
    y,
    originX: info.neo[0] / info.w,
    originY: info.neo[1] / info.h,
    rotation: 0,
    flipX: false,
    scale: info.tiLe,
    bam: false,
    delayMs: warnMs - (info.van ?? 0) * CT_FRAME_MS,
    noMs: warnMs,
    durationMs: info.frames * CT_FRAME_MS,
    frames: info.frames,
    lap: null,
  };
}

/**
 * Khung hiện lúc `elapsedMs` kể từ khi NHẬN tin: `-1` khi chưa tới giờ (`< delayMs`) hoặc đã hết. Có đoạn lặp thì: đoạn đầu một lần, đoạn lặp lại cho tới khi chỉ còn vừa đủ đoạn cuối, rồi đoạn cuối một lần.
 */
export function ctFrameAt(plan: CtPlan, elapsedMs: number): number {
  if (!finite(elapsedMs)) return -1;
  const t = elapsedMs - plan.delayMs;
  if (t < 0 || t >= plan.durationMs) return -1;
  const lap = plan.lap;
  if (!lap) return Math.min(plan.frames - 1, Math.floor(t / CT_FRAME_MS));
  const introMs = lap[0] * CT_FRAME_MS;
  if (t < introMs) return Math.floor(t / CT_FRAME_MS);
  const outro = plan.frames - 1 - lap[1];
  const outroFrom = plan.durationMs - outro * CT_FRAME_MS;
  if (outro > 0 && t >= outroFrom) {
    return Math.min(plan.frames - 1, lap[1] + 1 + Math.floor((t - outroFrom) / CT_FRAME_MS));
  }
  const loopLen = lap[1] - lap[0] + 1;
  return lap[0] + (Math.floor((t - introMs) / CT_FRAME_MS) % loopLen);
}
