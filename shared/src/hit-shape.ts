// Hình học đánh trúng dùng CHUNG cho máy chủ (xét trúng) và máy khách (vẽ hiệu ứng), mục 128: hình chạm vào thân quái đang thấy thì phải trúng,
// hình không được vươn xa hơn tầm thật. Hệ toạ độ màn hình: y tăng xuống dưới.
import { MONSTER_BOX_PX } from "./monster-box";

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

/** Hộp thân (px, toạ độ thế giới). */
export interface HitBody {
  x0: number;
  x1: number;
  y0: number;
  y1: number;
}

/**
 * Thân quái có tâm (x, y), bán kính va chạm `radius`: hộp của hình đang thấy, không bao giờ nhỏ hơn vòng va chạm. Hình quái lật trái / phải theo hướng đi nên
 * lấy nửa bề ngang lớn hơn cho cả hai bên.
 */
export function monsterBody(kind: string, x: number, y: number, radius: number): HitBody {
  const box = Object.prototype.hasOwnProperty.call(MONSTER_BOX_PX, kind)
    ? MONSTER_BOX_PX[kind]!
    : undefined;
  const half = Math.max(radius, box?.[0] ?? 0);
  return {
    x0: x - half,
    x1: x + half,
    y0: y - Math.max(radius, box?.[1] ?? 0),
    y1: y + Math.max(radius, box?.[2] ?? 0),
  };
}

/** Bước lấy mẫu trên mép hộp thân (px). */
const STEP = 3;
/** Hình chạm mép hộp trong sai số này (px) thì tính là trúng, để bước lấy mẫu không làm hụt. */
const EPS = 1.5;

/** Khoảng cách từ (x, y) tới hộp thân (0 nếu nằm trong). */
function distToBox(b: HitBody, x: number, y: number) {
  return Math.hypot(Math.max(b.x0 - x, 0, x - b.x1), Math.max(b.y0 - y, 0, y - b.y1));
}

/** Đỉnh hình nằm trong hộp, hoặc có điểm mép hộp chạm hình (cho bởi khoảng cách `dist`). */
function touches(b: HitBody, ox: number, oy: number, dist: (x: number, y: number) => number) {
  if (distToBox(b, ox, oy) === 0) return true;
  const w = b.x1 - b.x0,
    h = b.y1 - b.y0;
  // Loại sớm: `dist` là khoảng cách thật tới hình nên đổi không quá 1 px mỗi px đi xa. Tâm hộp cách hình hơn nửa đường chéo thì không điểm mép nào chạm được.
  if (dist(b.x0 + w / 2, b.y0 + h / 2) > Math.hypot(w, h) / 2 + EPS) return false;
  const nx = Math.max(1, Math.ceil(w / STEP)),
    ny = Math.max(1, Math.ceil(h / STEP));
  for (let i = 0; i <= nx; i++) {
    const x = b.x0 + (w * i) / nx;
    if (dist(x, b.y0) <= EPS || dist(x, b.y1) <= EPS) return true;
  }
  for (let j = 1; j < ny; j++) {
    const y = b.y0 + (h * j) / ny;
    if (dist(b.x0, y) <= EPS || dist(b.x1, y) <= EPS) return true;
  }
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

/** Thân có chạm hình quạt đỉnh (ox, oy), hướng `angle`, bán kính `range`, mở `arc` (< 180 độ hay không đều được) không. */
export function bodyInSector(
  b: HitBody,
  ox: number,
  oy: number,
  angle: number,
  range: number,
  arc: number,
): boolean {
  if (distToBox(b, ox, oy) > range + EPS) return false;
  const ux = Math.cos(angle),
    uy = Math.sin(angle);
  const half = arc / 2,
    cosHalf = Math.cos(half);
  const edges = [angle - half, angle + half].map((a) => [Math.cos(a), Math.sin(a)] as const);
  return touches(b, ox, oy, (x, y) => {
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
  if (distToBox(b, ox, oy) > range + width / 2 + EPS) return false;
  const ux = Math.cos(angle),
    uy = Math.sin(angle);
  return touches(b, ox, oy, (x, y) => {
    const along = (x - ox) * ux + (y - oy) * uy;
    const perp = Math.abs((x - ox) * uy - (y - oy) * ux);
    return Math.hypot(Math.max(0, -along, along - range), Math.max(0, perp - width / 2));
  });
}

/** Thân có chạm hình tròn tâm (cx, cy) bán kính `radius` không (đòn quanh người, đặt đất). */
export function bodyInCircle(b: HitBody, cx: number, cy: number, radius: number): boolean {
  return distToBox(b, cx, cy) <= radius;
}
