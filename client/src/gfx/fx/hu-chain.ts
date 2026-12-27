/**
 * Hình chiêu HU cho CHUỖI SÉT (`fx chain`, #2869 L2b-3c): hàm THUẦN (không Phaser) từ các điểm máy chủ đã chọn (`parseChainPts`) + dữ liệu tờ (`HuSheetInfo`) ra MỘT sprite cho MỖI đoạn nối hai điểm liền kề.
 *
 * Quy ước của tờ (`loi_lien_chau`, HU-51: 268x116, 7 khung, `neo` (6, 60)): hình vẽ hướng PHẢI, `neo` là NÚT ĐẦU của chuỗi; chuỗi MỌC DÀI dần trong các khung 0-4 (đo viền alpha: tới x = 95, 146, 196, 237, 266),
 * giữ nguyên khung 5, rồi khung 6 tan thành bọt. Nhịp 1 điểm ảnh = 1 px thế giới ở tầm danh nghĩa `w - neo[0]` (chiêu: `range` 260 cho đoạn đầu, `chainReach` 160 cho các đoạn nảy sau), nên mỗi đoạn:
 *  - đặt gốc ở điểm đầu (nâng lên `CHAIN_Y_OFFSET` như hạt: giữa thân), xoay theo hướng đoạn, chuỗi dài đúng bằng đoạn (tỉ lệ trục X = độ dài / `w - neo[0]`, kẹp `HU_CHAIN_SCALE_X_MAX`);
 *  - tỉ lệ trục Y theo trục X nhưng không dưới `HU_CHAIN_SCALE_Y_MIN` (đoạn ngắn mà ép cả hai trục như nhau thì hạt chuỗi nhỏ xíu, mất nét) và không quá `HU_CHAIN_SCALE_Y_MAX`;
 *  - phát MỘT lần (cả 7 khung), đoạn `i` trễ `i * CHAIN_SEG_MS` như các điểm hạt của `planChainFx` (tia nảy lần lượt).
 * Bậc Thấp nạp nửa độ phân giải nên phóng thêm gấp đôi ở cả hai trục để cỡ trên màn không đổi.
 */
import { CHAIN_SEG_MS, CHAIN_Y_OFFSET, type ChainPt } from "./ct2-fx";
import { HU_FRAME_MS, HU_LOW_LINEAR } from "./hu-fx";
import type { HuSheetInfo } from "./hu-store";

/** Chiêu hình `chain` có hình HU. */
export const isHuChain = (shape: unknown): boolean => shape === "chain";

export const HU_CHAIN_SCALE_X_MAX = 1.3;
export const HU_CHAIN_SCALE_Y_MIN = 0.5;
export const HU_CHAIN_SCALE_Y_MAX = 1.2;
/** Đoạn ngắn hơn chừng này (px) thì bỏ (hai mục tiêu gần như trùng chỗ, hình không đọc ra). */
export const HU_CHAIN_MIN_LEN = 8;
/** Sprite vẽ trên thực thể cùng hàng (độ sâu = hàng y thấp hơn của hai đầu đoạn + chừng này), như đạn HU. */
export const HU_CHAIN_DEPTH_OFFSET = 3;

export interface HuChainSeg {
  /** Chỗ đặt nút đầu (px thế giới), đã nâng lên giữa thân */
  x: number;
  y: number;
  rotation: number;
  scaleX: number;
  scaleY: number;
  /** Trễ so với lúc nhận tin (ms) */
  delayMs: number;
  /** Độ sâu vẽ */
  depth: number;
}

export interface HuChainPlan {
  originX: number;
  originY: number;
  frames: number;
  frameMs: number;
  segs: HuChainSeg[];
  /** Từ lúc nhận tin tới khi đoạn cuối phát xong (ms) */
  totalMs: number;
}

const fin = (...v: number[]): boolean => v.every((n) => Number.isFinite(n));

/** Kế hoạch của MỘT chuỗi. `undefined` khi tờ không phải tờ `chain`, số liệu không hữu hạn, hoặc không đoạn nào đủ dài: mã gọi giữ hạt hiện có. */
export function planHuChain(input: {
  info: HuSheetInfo;
  pts: readonly ChainPt[];
  half: boolean;
}): HuChainPlan | undefined {
  const { info, pts, half } = input;
  if (info.shape !== "chain") return undefined;
  if (!fin(info.w, info.h, info.frames, info.neo[0], info.neo[1])) return undefined;
  const span = info.w - info.neo[0];
  if (info.w <= 0 || info.h <= 0 || info.frames <= 0 || !(span > 0)) return undefined;
  const lowFix = half ? 1 / HU_LOW_LINEAR : 1;
  const segs: HuChainSeg[] = [];
  for (let i = 0; i + 1 < pts.length; i++) {
    const a = pts[i]!;
    const b = pts[i + 1]!;
    if (!fin(a.x, a.y, b.x, b.y)) return undefined;
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const len = Math.hypot(dx, dy);
    if (len < HU_CHAIN_MIN_LEN) continue;
    const sx = Math.min(HU_CHAIN_SCALE_X_MAX, len / span);
    const sy = Math.min(HU_CHAIN_SCALE_Y_MAX, Math.max(HU_CHAIN_SCALE_Y_MIN, sx));
    segs.push({
      x: a.x,
      y: a.y + CHAIN_Y_OFFSET,
      rotation: Math.atan2(dy, dx),
      scaleX: sx * lowFix,
      scaleY: sy * lowFix,
      delayMs: i * CHAIN_SEG_MS,
      depth: Math.max(a.y, b.y) + HU_CHAIN_DEPTH_OFFSET,
    });
  }
  if (segs.length === 0) return undefined;
  return {
    originX: info.neo[0] / info.w,
    originY: info.neo[1] / info.h,
    frames: info.frames,
    frameMs: HU_FRAME_MS,
    segs,
    totalMs: segs[segs.length - 1]!.delayMs + info.frames * HU_FRAME_MS,
  };
}
