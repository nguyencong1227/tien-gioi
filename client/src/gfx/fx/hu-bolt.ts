/**
 * Đặt hình chiêu HU cho ĐẠN BAY của người chơi (#2869 L2b): hàm THUẦN (không Phaser) từ một đoạn đạn `pbolt` đã làm sạch + dữ liệu tờ ra đường bay, khung lặp lúc bay và khung trúng.
 *
 * Tờ `bolt` có `pha = { bay: [a, b], trung: [c, d] }` (mã vẽ `hieu-ung/hu*.mjs`): khung `bay` LẶP suốt `ms` của đoạn, đầu đạn ở `neo`; tới cuối đoạn (chỗ máy chủ tính: ô chặn / trúng / hết tầm / điểm nảy)
 * thì sprite bay biến mất và khung `trung` phát MỘT lần tại điểm cuối, cũng ở `neo`. Mỗi đoạn một lượt (đạn nảy là đoạn mới nên có lượt trúng mới ở mỗi điểm nảy). Cỡ khung = cỡ thật (1 px = 1 px), KHÔNG phóng theo tầm:
 * tầm của đạn do tốc độ x thời gian quyết định, hình chỉ là đầu đạn. Hình vẽ hướng PHẢI nên xoay theo `angle`; bậc Thấp nạp nửa độ phân giải nên phóng gấp đôi.
 * Tờ `bolt` không có `pha` (hiện chỉ HU-09 phi kiếm tám liên) không đi đường này: `planHuBolt` trả `undefined`, mã gọi giữ đạn vẽ bằng hạt / Graphics hiện có.
 */
import { HU_FRAME_MS, HU_LOW_LINEAR } from "./hu-fx";
import type { HuSheetInfo } from "./hu-store";
import { PBOLT_Y_OFFSET, pboltEnd, pboltPosition, type PBoltMsgClean, type Pt } from "./pbolt-fx";

export interface HuBoltPlan {
  /** Đoạn đạn (đã làm sạch): điểm đầu, hướng, tốc độ, thời gian */
  seg: Pick<PBoltMsgClean, "x" | "y" | "angle" | "speed" | "ms">;
  originX: number;
  originY: number;
  rotation: number;
  /** Cỡ lúc BAY (đã thu theo `HuSheetInfo.dep`) */
  scale: number;
  /** Cỡ và góc xoay các khung TRÚNG: cỡ thật; tờ `dung` (cột sét giáng từ trời) thì đứng thẳng */
  hitScale: number;
  hitRotation: number;
  /** Khung lặp lúc bay / khung phát một lần lúc trúng (gồm hai đầu) */
  flyFrom: number;
  flyTo: number;
  hitFrom: number;
  hitTo: number;
  frameMs: number;
  /** Thời gian bay (= `ms` của đoạn) và thời gian phát khung trúng */
  flyMs: number;
  hitMs: number;
  totalMs: number;
}

export type HuBoltPhase = "fly" | "hit" | "end";

export interface HuBoltState {
  phase: HuBoltPhase;
  /** Chỗ đặt điểm neo của tờ (px thế giới, đã cộng độ lệch lên giữa thân) */
  x: number;
  y: number;
  frame: number;
}

const fin = (...v: number[]): boolean => v.every((n) => Number.isFinite(n));

export function planHuBolt(
  info: HuSheetInfo,
  seg: HuBoltPlan["seg"],
  half: boolean,
): HuBoltPlan | undefined {
  const bay = info.pha?.bay;
  const trung = info.pha?.trung;
  if (!bay || !trung) return undefined;
  if (!fin(seg.x, seg.y, seg.angle, seg.speed, seg.ms, info.w, info.h, info.neo[0], info.neo[1]))
    return undefined;
  if (!(seg.ms > 0) || !(seg.speed > 0) || !(info.w > 0) || !(info.h > 0)) return undefined;
  const goc = half ? 1 / HU_LOW_LINEAR : 1;
  const hitMs = (trung[1] - trung[0] + 1) * HU_FRAME_MS;
  return {
    seg: { x: seg.x, y: seg.y, angle: seg.angle, speed: seg.speed, ms: seg.ms },
    originX: info.neo[0] / info.w,
    originY: info.neo[1] / info.h,
    rotation: seg.angle,
    scale: (info.dep ?? 1) * goc,
    hitScale: goc,
    hitRotation: info.dung === true ? 0 : seg.angle,
    flyFrom: bay[0],
    flyTo: bay[1],
    hitFrom: trung[0],
    hitTo: trung[1],
    frameMs: HU_FRAME_MS,
    flyMs: seg.ms,
    hitMs,
    totalMs: seg.ms + hitMs,
  };
}

const PT: Pt = { x: 0, y: 0 };

/** Trạng thái tại `elapsed` ms kể từ lúc nhận đoạn (ghi vào `out`, không cấp phát). Âm / không hữu hạn coi là 0. */
export function huBoltAt(plan: HuBoltPlan, elapsed: number, out: HuBoltState): HuBoltState {
  const t = Number.isFinite(elapsed) && elapsed > 0 ? elapsed : 0;
  if (t < plan.flyMs) {
    pboltPosition(PT, plan.seg as PBoltMsgClean, t);
    const n = plan.flyTo - plan.flyFrom + 1;
    out.phase = "fly";
    out.x = PT.x;
    out.y = PT.y + PBOLT_Y_OFFSET;
    out.frame = plan.flyFrom + (Math.floor(t / plan.frameMs) % n);
    return out;
  }
  const end = pboltEnd(plan.seg as PBoltMsgClean);
  out.x = end.x;
  out.y = end.y + PBOLT_Y_OFFSET;
  const k = Math.floor((t - plan.flyMs) / plan.frameMs);
  if (t < plan.totalMs) {
    out.phase = "hit";
    out.frame = plan.hitFrom + Math.min(k, plan.hitTo - plan.hitFrom);
  } else {
    out.phase = "end";
    out.frame = plan.hitTo;
  }
  return out;
}
