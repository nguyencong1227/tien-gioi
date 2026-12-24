/**
 * Lớp XA (`xa`: núi mây, chân trời) và HIỆU ỨNG (`hieu_ung`) của gói cảnh quan (#2628, mục 84 L7, `docs/THIET_KE_CANH_DA_DANG.md` mục 6.3). THUẦN (không Phaser / DOM):
 * `WorldScene` chỉ nhận kế hoạch rồi vẽ / phát hạt. Cả hai nhóm sau MỘT cờ truy vấn riêng, MẶC ĐỊNH TẮT (tới khi người dùng duyệt ảnh TẮT | BẬT, như #2612).
 *
 * **Vì sao `xa` nằm ngoài biên bắc:** lớp ô nền ở độ sâu -10 phủ kín và đục, camera lại bị kẹp trong `[0, worldW] x [0, worldH]`, nên một ảnh "sau lưng bản đồ" ở -20 KHÔNG BAO
 * GIỜ lộ ra. Cờ bật thì camera được mở thêm `FAR_BAND_PX` về phía BẮC (chỉ camera: va chạm, `GameMap`, `shared/` không đổi) và các ảnh `xa` ngồi trong dải y = [-FAR_BAND_PX, 0] ở độ
 * sâu `FAR_DEPTH`; chỉ thấy khi người chơi đứng gần mép bắc. Thiếu / hỏng khung nào thì BỎ ảnh đó, không còn ảnh nào thì không mở dải (hình y như khi cờ tắt).
 */
import type { Tier } from "../quality";
import { MAX_WEATHER_RATE, type WeatherKind } from "../map-style";
import { WEATHER_RECIPE } from "../map-weather";
import { frameInsideImage } from "./scenery-sprite";
import { TIER_MAX_FAR, TIER_MAX_FX } from "./scenery-types";
import type { FarDef, FxDef, SceneryFrame } from "./scenery-types";

/** Cờ truy vấn: `?sceneryfar=1` bật lớp xa, `?sceneryfx=1` bật hiệu ứng. Mọi giá trị khác (kể cả `true`, `on`, rỗng, vắng) là TẮT. */
export interface AmbientFlags {
  far: boolean;
  fx: boolean;
}
export function sceneryAmbientFlags(search: string): AmbientFlags {
  try {
    const q = new URLSearchParams(search);
    return { far: q.get("sceneryfar") === "1", fx: q.get("sceneryfx") === "1" };
  } catch {
    return { far: false, fx: false }; // không đọc được chuỗi truy vấn: giữ hình cũ
  }
}

/** Bề cao dải chân trời mở thêm phía bắc (px thế giới) và độ sâu của ảnh xa (dưới lớp ô nền -10: dải này không có ô nào che). */
export const FAR_BAND_PX = 192;
export const FAR_DEPTH = -20;
/** Số ảnh xa tối đa mọi bậc (mục 6.2: 1 / 2 / 3 / 3 theo bậc, `TIER_MAX_FAR`). */
export const FAR_MAX = 3;
/** Khổ khung xa Dev I vẽ (hình TẠM do B cấp trước): đúng bề ngang ảnh tileset (396 px) trừ lề, hiển thị x4 = `FAR_BAND_PX` cao. */
export const FAR_FRAME_W = 384;
export const FAR_FRAME_H = 48;

/** Một ảnh xa: neo GIỮA ĐÁY tại (`x`, 0) = mép bắc của bản đồ, hiển thị cỡ `w` x `h` px thế giới. */
export interface FarImage {
  id: string;
  /** Tên khung của catalog (`SceneryFrame`). */
  frame: string;
  x: number;
  w: number;
  h: number;
}
export interface FarPlan {
  /** Bề cao dải mở thêm phía bắc của camera: `FAR_BAND_PX` khi có ảnh, 0 khi không (không đổi biên camera). */
  bandPx: number;
  images: FarImage[];
  /** Mục bị bỏ + lý do (chẩn đoán cho `window.__scene.scenery`, không phải lỗi). */
  skipped: { id: string; why: string }[];
}

const EMPTY_FAR: FarPlan = { bandPx: 0, images: [], skipped: [] };

/** Tâm ngang của ảnh thứ `i` trong `n` ảnh, theo tỉ lệ chiều rộng bản đồ: 1/2; 1/4 + 3/4; 1/6 + 1/2 + 5/6. */
export const farCenterFraction = (i: number, n: number): number => (2 * i + 1) / (2 * n);

/**
 * Xếp các ảnh xa cho một bản đồ rộng `worldW` px với ảnh tileset `imageW` x `imageH`. Chỉ giữ mục có khung nằm TRỌN trong ảnh; lấy tối đa `min(TIER_MAX_FAR[tier], FAR_MAX)` mục
 * HỢP LỆ đầu tiên (mục hỏng không chiếm chỗ). Mỗi ảnh cao `FAR_BAND_PX` (khung thấp hơn thì phóng lên), nhưng không rộng quá bản đồ (quá thì thu nhỏ đều, thấp hơn dải); tâm ngang
 * kẹp để ảnh nằm trong `[0, worldW]`.
 */
export function planFarImages(
  far: readonly FarDef[],
  frames: ReadonlyMap<string, SceneryFrame>,
  worldW: number,
  imageW: number,
  imageH: number,
  tier: Tier,
): FarPlan {
  if (!(worldW > 0) || !Number.isFinite(worldW)) return EMPTY_FAR;
  const limit = Math.min(TIER_MAX_FAR[tier], FAR_MAX);
  const ok: { def: FarDef; f: SceneryFrame }[] = [];
  const skipped: FarPlan["skipped"] = [];
  for (const def of far) {
    const f = frames.get(def.frame);
    if (!f) skipped.push({ id: def.id, why: `khung "${def.frame}" không có` });
    else if (!frameInsideImage(f, imageW, imageH))
      skipped.push({ id: def.id, why: `khung "${def.frame}" ngoài ảnh` });
    else if (ok.length < limit) ok.push({ def, f });
    else skipped.push({ id: def.id, why: `quá trần bậc ${tier} (${limit})` });
  }
  if (ok.length === 0) return { bandPx: 0, images: [], skipped };
  const images: FarImage[] = ok.map(({ def, f }, i) => {
    const s = Math.min(FAR_BAND_PX / f.h, worldW / f.w);
    const w = f.w * s;
    const h = f.h * s;
    const cx = farCenterFraction(i, ok.length) * worldW;
    return { id: def.id, frame: def.frame, x: Math.min(Math.max(cx, w / 2), worldW - w / 2), w, h };
  });
  return { bandPx: FAR_BAND_PX, images, skipped };
}

/** Tốc độ hạt của MỖI emitter hiệu ứng thêm (hạt / giây): trần mục 6.3 (<= 6), không bao giờ vượt `MAX_WEATHER_RATE`. */
export const FX_RATE = 6;

/** Một bộ hạt thêm: loại `WeatherKind` có sẵn + tốc độ; phát bằng đúng đường `planWeather` (cùng hồ sơ `weather` / `reducedMotion`). */
export interface FxEmitter {
  id: string;
  kind: Exclude<WeatherKind, "none">;
  rate: number;
}

/** `particle` là loại hạt thời tiết CÓ công thức (`moi`, `none`, tên lạ, `__proto__`... không phải). */
const isWeatherParticle = (p: string): p is Exclude<WeatherKind, "none"> =>
  Object.hasOwn(WEATHER_RECIPE, p);

/**
 * Các emitter hiệu ứng thêm cho bậc `tier`: `TIER_MAX_FX[tier]` mục có loại hạt hợp lệ đầu tiên (Thấp 0, Vừa 1, Cao / Rất cao 2). Mục `moi` cần loại hạt mới
 * (PR riêng) nên bị bỏ mà KHÔNG chiếm chỗ của mục sau.
 */
export function planSceneryFx(fx: readonly FxDef[], tier: Tier): FxEmitter[] {
  const limit = TIER_MAX_FX[tier];
  const out: FxEmitter[] = [];
  for (const d of fx) {
    if (out.length >= limit) break;
    if (!isWeatherParticle(d.particle)) continue;
    out.push({ id: d.id, kind: d.particle, rate: Math.min(FX_RATE, MAX_WEATHER_RATE) });
  }
  return out;
}
