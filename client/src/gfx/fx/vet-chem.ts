/**
 * Vệt chém của đòn đánh thường (#1829, 2D-5, mẫu M3; A chốt hình ở #1897: lưỡi TRĂNG KHUYẾT dày 11 px). Hình học THUẦN + hai hàm vẽ lên một `Graphics` tối thiểu
 * (không import Phaser: test ghi lại chuỗi lệnh được). `WorldScene.fxSlash` chọn `veVetChemGoc` (hai cung trơn, ĐÚNG các lệnh trước đây) hay `veVetChemTuLam` theo
 * công tắc `?fx=tulam` (`fx-variant.ts`). Chỉ là hình: tâm, tầm (`range`), góc quạt (`arc`) do người gọi truyền từ `SKILLS.slash` của shared, máy chủ quyết định trúng / trượt.
 *
 * Lưỡi trăng = phần nằm TRONG cung ngoài (tâm người chém, bán kính R = tầm) và NGOÀI cung trong (tâm lùi `d` về sau lưng, bán kính `r2`), hai cung cắt nhau đúng ở hai
 * mép góc quạt (±arc / 2) nên hai đầu lưỡi nhọn và lưỡi không vượt tầm / góc. Cùng công thức với `vetChemHinh` của `client/scripts/gen-assets.mjs` (ảnh so sánh):
 * ca canh `vet-chem.test.ts` so hai bên.
 */

/** Độ dày lưỡi ở giữa (px, ở tỉ lệ 1). */
export const VET_CHEM_DAY = 11;
/** Mép ngoài sáng: nét (px) và mức pha về trắng. */
export const VET_CHEM_MEP = 2;
export const VET_CHEM_SANG = 0.6;
/** Độ đậm thân lưỡi. */
export const VET_CHEM_ALPHA = 0.92;

export interface VetChemHinh {
  /** Tâm cung trong lùi về sau lưng bao nhiêu px. */
  d: number;
  /** Bán kính cung trong. */
  r2: number;
}

/** `d`, `r2` sao cho hai cung cắt nhau ở ±`half` và lưỡi dày `day` ở giữa: giải R + d - sqrt(R² + 2Rd·cos(half) + d²) = day. */
export function vetChemHinh(R: number, half: number, day: number): VetChemHinh {
  const d = (day * (2 * R - day)) / (2 * (R * (1 - Math.cos(half)) - day));
  return { d, r2: Math.sqrt(R * R + 2 * R * d * Math.cos(half) + d * d) };
}

export interface VetChemPlan {
  /** Cung ngoài: tâm (0, 0), bán kính `R`, từ `a0` tới `a1` (thuận chiều). */
  R: number;
  a0: number;
  a1: number;
  /** Cung trong: tâm (`cx`, `cy`), bán kính `r2`, từ `b0` về `b1` (NGƯỢC chiều) để khép đa giác. */
  cx: number;
  cy: number;
  r2: number;
  b0: number;
  b1: number;
}

/** Kế hoạch vẽ lưỡi trăng cho hướng `angle`, tầm `range`, góc quạt `arc`, tỉ lệ `scale` (đòn của quái 0,6). `null` khi số liệu không hữu hạn / không dựng được lưỡi. */
export function planVetChem(
  angle: number,
  range: number,
  arc: number,
  scale = 1,
): VetChemPlan | null {
  if (!Number.isFinite(angle + range + arc + scale) || range <= 0 || scale <= 0) return null;
  const half = arc / 2;
  const R = range * scale;
  const day = VET_CHEM_DAY * scale;
  // lưỡi dày hơn "mũi tên" của cung thì hai cung không cắt nhau ở mép góc quạt
  if (!(half > 0 && half < Math.PI / 2) || R * (1 - Math.cos(half)) <= day) return null;
  const { d, r2 } = vetChemHinh(R, half, day);
  const beta = Math.atan2(R * Math.sin(half), R * Math.cos(half) + d);
  return {
    R,
    a0: angle - half,
    a1: angle + half,
    cx: -d * Math.cos(angle),
    cy: -d * Math.sin(angle),
    r2,
    b0: angle + beta,
    b1: angle - beta,
  };
}

/** Điểm (dx, dy) tính từ tâm người chém có nằm trong lưỡi của kế hoạch `p` không (dùng cho ca canh so với bản Node). */
export function trongVetChem(p: VetChemPlan, dx: number, dy: number): boolean {
  return Math.hypot(dx, dy) <= p.R && Math.hypot(dx - p.cx, dy - p.cy) >= p.r2;
}

/** Pha một màu 0xRRGGBB về trắng `k` phần (0..1). */
export function phaTrang(color: number, k: number): number {
  const f = (c: number) => Math.round(c + (255 - c) * k);
  return (f((color >> 16) & 255) << 16) | (f((color >> 8) & 255) << 8) | f(color & 255);
}

/** Phần `Phaser.GameObjects.Graphics` mà hai hàm vẽ dùng. */
export interface VetChemGraphics {
  lineStyle(width: number, color: number, alpha?: number): unknown;
  fillStyle(color: number, alpha?: number): unknown;
  beginPath(): unknown;
  arc(x: number, y: number, r: number, a0: number, a1: number, anticlockwise?: boolean): unknown;
  closePath(): unknown;
  strokePath(): unknown;
  fillPath(): unknown;
}

/** Bản ĐANG DÙNG: hai cung trơn (cung dày ở 0,8 tầm + cung mảnh ở đúng tầm). GIỮ NGUYÊN từng lệnh của `fxSlash` trước khi có công tắc. */
export function veVetChemGoc(
  g: VetChemGraphics,
  angle: number,
  range: number,
  arc: number,
  scale: number,
  color: number,
): void {
  const r = range * scale,
    half = arc / 2;
  g.lineStyle(6 * scale, color, 0.9);
  g.beginPath();
  g.arc(0, 0, r * 0.8, angle - half, angle + half);
  g.strokePath();
  g.lineStyle(2, color, 0.5);
  g.beginPath();
  g.arc(0, 0, r, angle - half * 0.8, angle + half * 0.8);
  g.strokePath();
}

/**
 * Bản TỰ LÀM: HAI lớp trên cùng một `Graphics` (bằng số lớp của bản đang dùng): (1) một đa giác tô = lưỡi trăng màu vũ khí; (2) một nét mép ngoài sáng dọc cung ngoài.
 * Số liệu hỏng / không dựng được lưỡi thì vẽ bản gốc (không bao giờ để trống).
 */
export function veVetChemTuLam(
  g: VetChemGraphics,
  angle: number,
  range: number,
  arc: number,
  scale: number,
  color: number,
): void {
  const p = planVetChem(angle, range, arc, scale);
  if (!p) return veVetChemGoc(g, angle, range, arc, scale, color);
  g.fillStyle(color, VET_CHEM_ALPHA);
  g.beginPath();
  g.arc(0, 0, p.R, p.a0, p.a1);
  g.arc(p.cx, p.cy, p.r2, p.b0, p.b1, true);
  g.closePath();
  g.fillPath();
  const mep = VET_CHEM_MEP * scale;
  g.lineStyle(mep, phaTrang(color, VET_CHEM_SANG), 1);
  g.beginPath();
  g.arc(0, 0, p.R - mep / 2, p.a0, p.a1);
  g.strokePath();
}
