/**
 * Hình chiêu HU cho VẬT BỀN (#2869 L2b-3a: chỉ `zone`; bẫy / tượng / xích để lát sau): hàm THUẦN (không Phaser) từ tin `fx zone` đã làm sạch + dữ liệu tờ (`HuSheetInfo`) ra tỉ lệ / gốc / khung của MỘT vùng.
 *
 * Quy ước của tờ vùng (mã vẽ `client/scripts/hieu-ung/hu*.mjs`, `manifest.json`):
 *  - `neo` = TÂM vùng trong khung (gốc góc trên-trái); không xoay (vùng nằm trên mặt đất, không có hướng).
 *  - `pha.lap = [a, b]`: các khung `0..a-1` là VÀO (phát một lần lúc dựng), `a..b` là VÒNG (lặp tới lúc kết thúc), `b+1..frames-1` là RA (phát một lần ở cuối đời / từ lúc `fxEnd` `gone`). Tờ không có `pha`
 *    (`liet_diem_tran`, 4 khung) thì CẢ tờ là vòng lặp, không vào / ra (hiện / mờ bằng độ đục `persistAlpha`).
 *  - Tỉ lệ theo BÁN KÍNH THẬT máy chủ gửi (`r` = `range` của chiêu) so với nửa cạnh nhỏ của khung (như hình `ground` của L2a): tờ vẽ nhỏ hơn tầm danh nghĩa (`liet_diem_tran` 96 px cho bán kính 100)
 *    nên cho phóng tới `HU_PERSIST_SCALE_MAX` (2,2: nguyên số lần của điểm ảnh vẫn đọc được). Bậc Thấp nạp nửa độ phân giải nên phóng thêm gấp đôi để cỡ trên màn không đổi.
 * Chỗ đặt: tâm vùng đúng (x, y) của tin (không nâng lên như hình tức thời: vùng nằm dưới chân).
 */
import { HU_FRAME_MS, HU_LOW_LINEAR } from "./hu-fx";
import type { HuSheetInfo } from "./hu-store";

/** Loại vật bền đã có hình HU (lát 3a: chỉ `zone`). */
export const HU_PERSIST_KINDS: ReadonlySet<string> = new Set(["zone"]);
export const isHuPersist = (kind: unknown): boolean =>
  typeof kind === "string" && HU_PERSIST_KINDS.has(kind);

export const HU_PERSIST_SCALE_MIN = 0.5;
export const HU_PERSIST_SCALE_MAX = 2.2;

export interface HuPersistInput {
  info: HuSheetInfo;
  /** `PersistKind` của tin */
  kind: string;
  /** Bán kính THẬT máy chủ gửi (px, đã kẹp ở `parsePersist`) */
  r: number;
  /** Bậc Thấp: tờ nạp nửa độ phân giải */
  half: boolean;
}

export interface HuPersistPlan {
  originX: number;
  originY: number;
  scale: number;
  frames: number;
  frameMs: number;
  /** Số khung VÀO (đầu tờ) */
  intro: number;
  /** Khung đầu / cuối của vòng lặp */
  loopA: number;
  loopB: number;
  /** Số khung RA (cuối tờ) */
  outro: number;
}

const fin = (...v: number[]): boolean => v.every((n) => Number.isFinite(n));

/** Kế hoạch của MỘT vùng. `undefined` khi loại chưa có hình HU, tờ không phải tờ vùng, hoặc số liệu không hữu hạn / không dương: mã gọi giữ hình Graphics hiện có. */
export function planHuPersist(input: HuPersistInput): HuPersistPlan | undefined {
  const { info, kind, r, half } = input;
  if (!isHuPersist(kind) || info.shape !== kind) return undefined;
  if (!fin(r, info.w, info.h, info.frames, info.neo[0], info.neo[1])) return undefined;
  if (!(r > 0) || info.w <= 0 || info.h <= 0 || info.frames <= 0) return undefined;
  const extent = Math.min(info.w, info.h) / 2;
  const ratio = Math.min(HU_PERSIST_SCALE_MAX, Math.max(HU_PERSIST_SCALE_MIN, r / extent));
  const lap = info.pha?.lap ?? [0, info.frames - 1];
  return {
    originX: info.neo[0] / info.w,
    originY: info.neo[1] / info.h,
    scale: ratio / (half ? HU_LOW_LINEAR : 1),
    frames: info.frames,
    frameMs: HU_FRAME_MS,
    intro: lap[0],
    loopA: lap[0],
    loopB: lap[1],
    outro: info.frames - 1 - lap[1],
  };
}

/**
 * Khung hiện lúc `elapsed` ms kể từ lúc dựng. `ms` = tồn tại tối đa của vùng; `endAt` = mốc (ms từ lúc dựng) `fxEnd` `gone`, `null` khi chưa có.
 * Khung RA bắt đầu ở `ms - outro * frameMs` (kết thúc tự nhiên) hoặc ở `endAt` nếu đến sớm hơn; khi giờ đã vào pha RA thì ở yên trong pha đó (không quay lại vòng lặp).
 */
export function huPersistFrame(
  plan: HuPersistPlan,
  elapsed: number,
  ms: number,
  endAt: number | null,
): number {
  if (!fin(elapsed, ms) || !(plan.frames > 0)) return 0;
  const t = Math.max(0, elapsed);
  const natural = ms - plan.outro * plan.frameMs;
  // vùng sống ngắn hơn pha RA thì RA bắt đầu ngay từ khung đầu của nó (không nhảy thẳng tới khung cuối)
  const outroAt = plan.outro > 0 ? Math.max(0, Math.min(natural, endAt ?? Infinity)) : Infinity;
  if (t >= outroAt)
    return Math.min(plan.frames - 1, plan.loopB + 1 + Math.floor((t - outroAt) / plan.frameMs));
  const introMs = plan.intro * plan.frameMs;
  if (t < introMs) return Math.floor(t / plan.frameMs);
  const n = plan.loopB - plan.loopA + 1;
  return plan.loopA + (Math.floor((t - introMs) / plan.frameMs) % n);
}
