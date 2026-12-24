/**
 * HIỆU ỨNG (`hieu_ung`) của gói cảnh quan (#2628, mục 84 L7, `docs/THIET_KE_CANH_DA_DANG.md` mục 6.3). THUẦN (không Phaser / DOM): `WorldScene` chỉ nhận kế hoạch rồi phát hạt bằng
 * đúng đường thời tiết sẵn có (`planWeather` + `fx.play`). MẶC ĐỊNH BẬT từ 24/12/2026 (người dùng duyệt ảnh TẮT | BẬT, QUYET_DINH_M3 mục 98 điểm 3); cửa thoát `?sceneryfx=0` (từng người, không lưu hồ sơ). Máy yếu tự giảm theo bậc đồ hoạ (`TIER_MAX_FX`: Thấp 0 bộ).
 *
 * Lớp XA (`xa`) KHÔNG làm (A chốt 24/12, theo kiểm của I ở #2628): lớp ô nền (-10) phủ kín và đục ở mọi bản đồ, camera khoá trong bản đồ nên hình ở -20 không bao giờ hiện;
 * muốn có chân trời phải nới camera, việc đó cần người dùng quyết.
 */
import type { Tier } from "../quality";
import { MAX_WEATHER_RATE, type WeatherKind } from "../map-style";
import { WEATHER_RECIPE } from "../map-weather";
import { TIER_MAX_FX } from "./scenery-types";
import type { FxDef } from "./scenery-types";

/**
 * Cờ truy vấn `?sceneryfx`: MẶC ĐỊNH BẬT (mục 98). Chỉ đúng giá trị `0` mới TẮT (so khớp chính xác như `?scenery=0`); vắng, `1`, rỗng, giá trị lạ (`off`, `false`, `no`...) đều BẬT.
 * Chuỗi truy vấn đọc không được thì TẮT (an toàn hơn bật: hạt chỉ là trang trí, giữ hình không hạt như `sceneryMode` giữ cây mặc định).
 */
export function sceneryFxEnabled(search: string): boolean {
  try {
    return new URLSearchParams(search).get("sceneryfx") !== "0";
  } catch {
    return false;
  }
}

/** Tốc độ hạt của MỖI emitter hiệu ứng thêm (hạt / giây): trần mục 6.3 (<= 6), không bao giờ vượt `MAX_WEATHER_RATE`. */
export const FX_RATE = 6;

/** Một bộ hạt thêm: loại `WeatherKind` có sẵn + tốc độ. Đúng dạng `MapStyle["weather"]` (cộng `id`) nên đưa thẳng cho `planWeather` (cùng hồ sơ `weather` / `reducedMotion`). */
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
