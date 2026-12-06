/**
 * Công thức hạt bản TỰ LÀM (#1829, 2D-5, mẫu M4): chỉnh DỮ LIỆU của ba công thức hay gặp nhất khi đánh (`hit-spark`, `hit-crit`, `cast-slash-fire`) cho hợp bốn khung hạt
 * nét cứng của M2. Chỉ có tác dụng sau công tắc `?fx=tulam` (`fx-variant.ts`, mặc định TẮT): cờ tắt thì `recipeFor` trả ĐÚNG đối tượng của `getRecipe`.
 *
 * Vì sao chỉnh: khung nét cứng thu về 0 thì các khung cuối chỉ còn 1-2 điểm ảnh nhoè (lọc tuyến tính ở DPR 1), đọc ra bụi chứ không ra tia lửa. Bản tự làm dừng thu nhỏ
 * ở ~0,2 (hạt vẫn là một hình rõ) và để `alpha` làm việc tắt dần; hạt bay nhanh hơn một chút và sống ngắn hơn để đòn "giòn".
 *
 * Ràng buộc (ca canh `recipes-tu-lam.test.ts`): `count` KHÔNG tăng, `lifespan.max` KHÔNG dài hơn bản gốc (nên `recipeCost` không tăng: ngân sách hạt / emitter y như cũ),
 * chỉ dùng khung có sẵn, không thêm `flash` / `shake`, `priority` giữ nguyên.
 */
import { getRecipe, validateRecipe, type FxParticles, type FxRecipe } from "./recipes";

/** Phần `particles` được chỉnh của từng công thức (trường không nêu thì giữ bản gốc). */
export const CONG_THUC_TU_LAM: Readonly<Record<string, Partial<FxParticles>>> = {
  // tia lửa thường: ngắn, giòn
  "hit-spark": {
    lifespan: { min: 150, max: 280 },
    speed: { min: 80, max: 190 },
    scale: { start: 0.55, end: 0.2 },
  },
  // chí mạng: toả rộng hơn, hạt to hơn hẳn đòn thường
  "hit-crit": {
    lifespan: { min: 200, max: 380 },
    speed: { min: 120, max: 260 },
    scale: { start: 0.8, end: 0.25 },
  },
  // vệt chém lửa: nhiều tàn lửa hơn tia sao, tàn lửa bốc lên
  "cast-slash-fire": {
    frames: ["ember", "ember", "spark"],
    lifespan: { min: 220, max: 380 },
    speed: { min: 60, max: 170 },
    scale: { start: 0.75, end: 0.2 },
    gravityY: -90,
  },
};

const cache = new Map<string, FxRecipe>();

/** Bản tự làm của công thức `id` (đã kiểm bằng `validateRecipe`); `undefined` khi công thức không có bản tự làm hoặc bản gốc không có hạt. */
export function congThucTuLam(id: string): FxRecipe | undefined {
  const co = cache.get(id);
  if (co) return co;
  if (!Object.hasOwn(CONG_THUC_TU_LAM, id)) return undefined;
  const goc = getRecipe(id);
  if (!goc?.particles) return undefined;
  const r: FxRecipe = { ...goc, particles: { ...goc.particles, ...CONG_THUC_TU_LAM[id] } };
  validateRecipe(r);
  cache.set(id, r);
  return r;
}

/** Công thức mà lõi phát cho `id`: cờ TẮT -> đúng đối tượng của `getRecipe`; cờ bật -> bản tự làm nếu có. */
export function recipeFor(id: string, tuLam: boolean): FxRecipe | undefined {
  return (tuLam ? congThucTuLam(id) : undefined) ?? getRecipe(id);
}
