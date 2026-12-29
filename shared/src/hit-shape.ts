// Hình học đánh trúng dùng CHUNG cho máy chủ (xét trúng) và máy khách (vẽ hiệu ứng), mục 128: hình chạm vào thân quái đang thấy thì phải trúng,
// hình không được vươn xa hơn tầm thật. Hệ toạ độ màn hình: y tăng xuống dưới.
import { MONSTER_HEAD_PX } from "./monster-head";

/** Gốc đòn đánh cao hơn chân bấy nhiêu (px): ngang tay người. */
export const ATTACK_LIFT = 8;
/** Nhìn LÊN thì gốc nâng thêm tối đa bấy nhiêu để hình nằm trước mặt, trên đầu (mục 106.4). */
export const HEAD_CLEAR_MAX = 18;
/** Độ "hướng lên" (-sin) bắt đầu nâng và đạt mức tối đa. */
export const HEAD_CLEAR_FROM = 0.3;
export const HEAD_CLEAR_FULL = 0.8;

export function headClear(angle: number): number {
  if (!Number.isFinite(angle)) return 0;
  const up = -Math.sin(angle);
  if (up <= HEAD_CLEAR_FROM) return 0;
  return HEAD_CLEAR_MAX * Math.min(1, (up - HEAD_CLEAR_FROM) / (HEAD_CLEAR_FULL - HEAD_CLEAR_FROM));
}

/** Gốc của đòn có hướng: vừa là chỗ hình mọc ra, vừa là đỉnh quạt / đầu luồng khi xét trúng. */
export function attackOrigin(x: number, y: number, angle: number): { x: number; y: number } {
  return { x, y: y - ATTACK_LIFT - headClear(angle) };
}

/** Thân đứng: con nhộng dọc bán kính `r`, trục từ y = `top` xuống y = `bottom`. */
export interface HitBody {
  x: number;
  top: number;
  bottom: number;
  r: number;
}

/** Thân quái có tâm (x, y), bán kính va chạm `radius`: phủ từ vòng chân lên tới đỉnh đầu trên hình. */
export function monsterBody(kind: string, x: number, y: number, radius: number): HitBody {
  const head = Object.prototype.hasOwnProperty.call(MONSTER_HEAD_PX, kind)
    ? MONSTER_HEAD_PX[kind]!
    : radius;
  return { x, top: y - Math.max(0, head - radius), bottom: y, r: radius };
}

/** Bước lấy mẫu dọc trục thân (px). */
const STEP = 3;

/** Có điểm nào trên trục thân cách hình (cho bởi `dist`) không quá bán kính thân không. */
function anyOnAxis(b: HitBody, dist: (x: number, y: number) => number): boolean {
  const n = Math.max(1, Math.ceil((b.bottom - b.top) / STEP));
  for (let i = 0; i <= n; i++)
    if (dist(b.x, b.top + ((b.bottom - b.top) * i) / n) <= b.r) return true;
  return false;
}

/** Khoảng cách từ (px, py) tới đoạn thẳng đi từ (ox, oy) dài `len` theo vectơ đơn vị (ux, uy). */
function distToRay(
  px: number,
  py: number,
  ox: number,
  oy: number,
  ux: number,
  uy: number,
  len: number,
) {
  const t = Math.max(0, Math.min(len, (px - ox) * ux + (py - oy) * uy));
  return Math.hypot(px - ox - ux * t, py - oy - uy * t);
}

/** Thân có chạm hình quạt đỉnh (ox, oy), hướng `angle`, bán kính `range`, mở `arc` không (tính cả bề rộng thân ở mép quạt). */
export function bodyInSector(
  b: HitBody,
  ox: number,
  oy: number,
  angle: number,
  range: number,
  arc: number,
): boolean {
  const reach = range + b.r;
  if (Math.abs(b.x - ox) > reach || b.top - oy > reach || oy - b.bottom > reach) return false;
  const ux = Math.cos(angle),
    uy = Math.sin(angle);
  const half = arc / 2,
    cosHalf = Math.cos(half);
  const edges = [angle - half, angle + half].map((a) => [Math.cos(a), Math.sin(a)] as const);
  return anyOnAxis(b, (x, y) => {
    const d = Math.hypot(x - ox, y - oy);
    if (d === 0 || (x - ox) * ux + (y - oy) * uy >= d * cosHalf) return Math.max(0, d - range);
    return Math.min(...edges.map(([ex, ey]) => distToRay(x, y, ox, oy, ex, ey, range)));
  });
}

/** Thân có chạm luồng thẳng rộng `width`, dài `range` từ (ox, oy) theo `angle` không. */
export function bodyInBeam(
  b: HitBody,
  ox: number,
  oy: number,
  angle: number,
  range: number,
  width: number,
): boolean {
  const reach = range + width / 2 + b.r;
  if (Math.abs(b.x - ox) > reach || b.top - oy > reach || oy - b.bottom > reach) return false;
  const ux = Math.cos(angle),
    uy = Math.sin(angle);
  return anyOnAxis(b, (x, y) => {
    const along = (x - ox) * ux + (y - oy) * uy;
    const perp = Math.abs((x - ox) * uy - (y - oy) * ux);
    return Math.hypot(Math.max(0, -along, along - range), Math.max(0, perp - width / 2));
  });
}

/** Thân có chạm hình tròn tâm (cx, cy) bán kính `radius` không (đòn quanh người, đặt đất). */
export function bodyInCircle(b: HitBody, cx: number, cy: number, radius: number): boolean {
  const y = Math.max(b.top, Math.min(b.bottom, cy));
  return Math.hypot(b.x - cx, y - cy) <= radius + b.r;
}
