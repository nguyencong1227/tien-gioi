/**
 * Đặt hình chiêu HU lên thế giới (#2869 L2a): hàm THUẦN (không Phaser) từ tin `fx cast` + dữ liệu tờ (`HuSheetInfo`) ra vị trí / góc xoay / tỉ lệ / nhịp khung của MỘT lần phát.
 * Chỉ SÁU hình tức thời (cone, line, fan, self, ground, dash = 81 / 93 tờ). Hình bay (`bolt`), vùng tồn tại (`zone`, `trap`, `totem`) và `chain` đi qua hệ thống riêng của chúng
 * (đạn bay, `persist-fx`, `ct2-fx`): lát L2b; `planHuCast` trả `undefined` cho chúng để mã gọi rơi về hạt hiện có.
 *
 * Quy ước của tờ (mã vẽ `client/scripts/hieu-ung/hu*.mjs`, `manifest.json` ghi `neo`):
 *  - 1 điểm ảnh = 1 px thế giới ở cỡ TẦM THẬT của chiêu; hình vẽ hướng PHẢI; `neo` = chỗ người dùng đứng TRONG khung (gốc góc trên-trái).
 *  - cone / line / fan / dash: neo ở người dùng, xoay theo hướng đánh. `ground`: neo ở TÂM vùng (cách người dùng `reach` theo hướng đánh). `self`: neo ở CHÂN người dùng, không xoay.
 *  - Tờ có cờ `dung` (vật đứng: nến, chuông, núi..., #3332) thuộc nhóm có hướng thì KHÔNG xoay: đẩy tâm khung về phía đánh, đánh sang trái thì lật ngang. Đánh ngang ra y như tờ thường.
 *  - Tỉ lệ KHỚP BỀ RỘNG THỰC của tờ với tầm THẬT máy chủ tính: tỉ lệ = tầm thật / bề rộng tờ kể từ neo (kẹp `HU_SCALE_MIN..MAX`), nên hình không vượt tầm máy chủ gửi
 *    (đo trên 93 tờ: bề rộng / tầm danh nghĩa lệch từ 0,47 tới 1,32; cone vẽ thừa ~20 %). Nhờ kẹp, tờ ngắn hơn tầm quá 1,5 lần chỉ phủ tới đâu hay tới đó, không phóng quá.
 *    Bậc Thấp nạp nửa độ phân giải nên phóng thêm gấp đôi để cỡ trên màn không đổi.
 * Cao độ chiều dọc (mục 128): hình có hướng neo ở `attackOrigin`, `ground` neo ở đúng tâm vùng, `self` ở chân: đều trùng chỗ máy chủ xét trúng.
 */
import { attackOrigin } from "@tien-gioi/shared";
import type { HuSheetInfo } from "./hu-store";

/** Hình do L2a phát (tức thời). */
export const HU_IMMEDIATE_SHAPES: ReadonlySet<string> = new Set([
  "cone",
  "line",
  "fan",
  "self",
  "ground",
  "dash",
]);
/** Chiêu có hình tờ thuộc L2a không. */
export const isHuImmediate = (shape: unknown): boolean =>
  typeof shape === "string" && HU_IMMEDIATE_SHAPES.has(shape);

/** Kẹp tỉ lệ theo tầm thật / tầm danh nghĩa: không thu quá nhỏ (mất hình), không phóng quá lớn (mờ, nói quá tầm). */
export const HU_SCALE_MIN = 0.5;
export const HU_SCALE_MAX = 1.5;
/** Vật đứng (`dung`): nửa hình theo hướng đánh dài tối đa chừng này lần tầm. Đo ở mười ba tờ (`do-tam-chieu.ts`): càng nhỏ càng ít lố và ít hụt; 0,53 là mức nhỏ nhất mà đánh ngang giữ nguyên hình. */
export const DUNG_NUA_MAX = 0.53;
/** Thời gian một khung (ms): 12,5 khung / giây, tờ 7-10 khung phát hết trong 0,56-0,8 giây. */
export const HU_FRAME_MS = 80;

export interface HuCastInput {
  info: HuSheetInfo;
  /** `SkillDef.shape` */
  shape: string;
  /** Vị trí chân người dùng lúc dùng, hướng đánh (rad) */
  x: number;
  y: number;
  angle: number;
  /** Tầm THẬT máy chủ gửi trong tin `fx cast` (ground = reach + bán kính, dash = quãng lao, còn lại = tầm) */
  range: number;
  /** `SkillDef.reach`: với `ground` là khoảng cách từ người dùng tới tâm vùng (bán kính thật = `range - reach`) */
  reach?: number;
  /** Bậc Thấp: tờ nạp nửa độ phân giải */
  half: boolean;
  /** Người này đang quay TRÁI không (`castFacesLeft`); chỉ dùng cho tờ `dung`, thiếu thì suy từ `angle` */
  left?: boolean;
}

export interface HuPlacement {
  /** Chỗ đặt điểm neo của tờ trên thế giới (px) */
  x: number;
  y: number;
  /** Gốc xoay / đặt của sprite (0..1 theo cỡ MỘT khung ĐÃ nạp, nên độc lập bậc nửa độ phân giải) */
  originX: number;
  originY: number;
  /** Góc xoay (rad): hình vẽ hướng PHẢI; `self` không xoay (0) */
  rotation: number;
  /** Tờ `dung` đánh sang trái: lật ngang quanh gốc (tờ thường luôn `false`, đã soi gương qua góc xoay) */
  flipX: boolean;
  /** Tỉ lệ hiển thị so với tờ ĐÃ NẠP (bậc Thấp đã nhân thêm 1 / `HU_LOW_LINEAR`) */
  scale: number;
  /** Chiều ngang (vuông góc hướng đánh) thu thêm chừng này lần (`HuSheetInfo.dep`); 1 = không thu */
  dep: number;
  frames: number;
  frameMs: number;
  durationMs: number;
}

/** Cạnh của tờ nạp ở bậc Thấp so với nguyên (nửa độ phân giải = 1/2 mỗi chiều). */
export const HU_LOW_LINEAR = 0.5;

/** Đánh gần thẳng đứng (|cos| dưới ngưỡng, ~6 độ quanh trục dọc) thì không đổi bên: góc rung quanh trục dọc sẽ làm vật đứng lật qua lật lại. */
export const HU_SIDE_DEADZONE = 0.1;
/** Đánh theo `angle` thì quay TRÁI không; gần thẳng đứng thì giữ bên trước (`prev`). */
export function castFacesLeft(angle: number, prev = false): boolean {
  const c = Math.cos(angle);
  return Math.abs(c) < HU_SIDE_DEADZONE || !Number.isFinite(c) ? prev : c < 0;
}

const fin = (...v: number[]): boolean => v.every((n) => Number.isFinite(n));

/**
 * Kế hoạch phát MỘT lần. `undefined` khi hình không thuộc L2a, dữ liệu không hữu hạn, hoặc (trừ `self`) tầm thật không dương: mã gọi giữ hạt hiện có.
 */
export function planHuCast(input: HuCastInput): HuPlacement | undefined {
  const { info, shape, x, y, angle, range, half } = input;
  if (!isHuImmediate(shape)) return undefined;
  if (!fin(x, y, angle, range, info.w, info.h, info.frames, info.neo[0], info.neo[1]))
    return undefined;
  if (info.w <= 0 || info.h <= 0 || info.frames <= 0) return undefined;
  if (shape !== "self" && !(range > 0)) return undefined;
  const reach = shape === "ground" ? (input.reach ?? 0) : 0;
  if (!Number.isFinite(reach)) return undefined;

  // tầm thật / bề rộng thực của tờ: ground so BÁN KÍNH (range - reach) với nửa cạnh nhỏ của khung; các hình còn lại so tầm với phần khung phía trước neo
  let ratio = 1;
  if (shape !== "self") {
    const real = shape === "ground" ? range - reach : range;
    let extent = shape === "ground" ? Math.min(info.w, info.h) / 2 : info.w - info.neo[0];
    if (!(real > 0) || !(extent > 0)) return undefined;
    extent = Math.max(extent, info.tam ?? 0);
    ratio = Math.min(HU_SCALE_MAX, Math.max(HU_SCALE_MIN, real / extent));
  }

  const scale = ratio / (half ? HU_LOW_LINEAR : 1);
  // gốc (origin) theo cỡ khung ĐÃ nạp: neo / cỡ nguyên (tỉ lệ này không đổi khi nửa độ phân giải)
  const originX = info.neo[0] / info.w;
  const originY = info.neo[1] / info.h;
  const coHuong = shape === "cone" || shape === "line" || shape === "fan" || shape === "dash";
  const gy = coHuong ? attackOrigin(x, y, angle).y : y;
  const cx = shape === "ground" ? x + Math.cos(angle) * reach : x;
  const cy = shape === "ground" ? gy + Math.sin(angle) * reach : gy;
  if (info.dung === true && coHuong) {
    // vật đứng: đặt theo TÂM khung. Theo phương ngang tâm nằm đúng chỗ tờ thường (nửa khung trước neo), theo phương dọc đẩy nửa chiều cao để mép khung chạm người dùng.
    // Mép xa theo hướng đánh (coi hình là bầu dục trong khung) dừng ở đúng tầm (mục 128); hình cao quá `DUNG_NUA_MAX` tầm thì thu nhỏ để không phải lùi hết ra sau lưng
    const cos = Math.cos(angle);
    const nua = Math.hypot((info.w / 2) * cos, (info.h / 2) * Math.sin(angle));
    ratio = Math.max(HU_SCALE_MIN, Math.min(ratio, (range * DUNG_NUA_MAX) / nua));
    const ngang = (info.w / 2 - info.neo[0]) * ratio;
    const day = Math.min(
      ngang * Math.abs(cos) + (info.h / 2) * ratio * Math.abs(Math.sin(angle)),
      Math.max(0, range - nua * ratio),
    );
    return {
      x: cx + cos * day,
      y: cy + Math.sin(angle) * day + (info.h / 2 - info.neo[1]) * ratio * Math.abs(cos),
      originX: 0.5,
      originY: 0.5,
      rotation: 0,
      flipX: input.left ?? castFacesLeft(angle),
      scale: ratio / (half ? HU_LOW_LINEAR : 1),
      dep: 1,
      frames: info.frames,
      frameMs: HU_FRAME_MS,
      durationMs: info.frames * HU_FRAME_MS,
    };
  }
  return {
    x: cx,
    y: cy,
    originX,
    originY,
    flipX: false,
    rotation: shape === "self" || shape === "ground" ? 0 : angle,
    scale,
    dep: shape === "line" || shape === "dash" ? (info.dep ?? 1) : 1,
    frames: info.frames,
    frameMs: HU_FRAME_MS,
    durationMs: info.frames * HU_FRAME_MS,
  };
}

/**
 * Số hình HU của NGƯỜI KHÁC được phát cùng lúc theo bậc (chiêu của MÌNH luôn phát). Bậc Thấp = 2 theo A chốt ở #2869; các bậc trên là con số khởi đầu, đo lại ở L3 (mười người cùng tung chiêu).
 */
export const HU_OTHERS_MAX = { low: 2, mid: 6, high: 10, ultra: 14 } as const;

/**
 * Cổng cho phép phát hình HU của một lần dùng chiêu (THUẦN, nhớ thời điểm kết thúc của các hình đang phát của người khác): của mình luôn được (trừ giảm chuyển động), của người khác
 * chỉ khi chưa đủ `HU_OTHERS_MAX[bậc]` hình đang chạy. Giảm chuyển động -> không phát (rơi về hạt hiện có, theo `THANG_HAO_NHOANG.md` mục 4).
 */
export class HuPlayLimiter {
  private readonly ends: number[] = [];

  /** `true` = được phát (đã ghi nhận nếu của người khác). */
  tryStart(args: {
    mine: boolean;
    tier: keyof typeof HU_OTHERS_MAX;
    reducedMotion: boolean;
    now: number;
    durationMs: number;
  }): boolean {
    if (args.reducedMotion) return false;
    this.prune(args.now);
    if (args.mine) return true;
    if (this.ends.length >= HU_OTHERS_MAX[args.tier]) return false;
    this.ends.push(args.now + Math.max(0, args.durationMs));
    return true;
  }

  /** Số hình của người khác đang phát tại `now`. */
  active(now: number): number {
    this.prune(now);
    return this.ends.length;
  }

  clear(): void {
    this.ends.length = 0;
  }

  private prune(now: number): void {
    for (let i = this.ends.length - 1; i >= 0; i--)
      if (this.ends[i]! <= now) this.ends.splice(i, 1);
  }
}
