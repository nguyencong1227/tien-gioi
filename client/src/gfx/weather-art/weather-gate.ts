/**
 * Cổng của hạt thời tiết tự làm (#2901, mục 100.4): phần DUY NHẤT nằm trong gói cảnh; hình và số liệu (`weather-pack.ts`) là chunk riêng, chỉ tải khi dùng.
 * Mọi hạt vẫn phát qua `fx.play` nên chịu đúng `FxBudget` như thời tiết hiện có; bậc Thấp (`weather: "off"`) và giảm chuyển động thì không tải, không phát.
 */
import type Phaser from "phaser";
import type { FxSystem } from "../fx/fx";
import type { QualityProfile } from "../quality";
import type { WeatherView } from "../map-weather";

/** Người dùng duyệt hình hạt thời tiết TT-01..06 ngày 25/12 (mục 106 điểm 1): bật mặc định. */
export const WEATHER_ART_APPROVED: boolean = true;
/** Bản đồ có mưa (thay thời tiết gốc của bản đồ đó). Hình mưa đã duyệt nhưng người dùng CHƯA chọn vùng nào: để trống. */
export const RAIN_MAPS: readonly string[] = [];

export type WeatherArtMode = "off" | "art" | "rain";

/** `?thoitiet=0` về hình hạt cũ, `?thoitiet=mua` thêm mưa ở mọi bản đồ. */
export function weatherArtMode(search: string): WeatherArtMode {
  const v = new URLSearchParams(search).get("thoitiet");
  if (v === "mua") return "rain";
  return v === "1" || (v !== "0" && WEATHER_ART_APPROVED) ? "art" : "off";
}

export interface WeatherPack {
  /** Nạp tờ hình rồi gắn hình mới cho các công thức thời tiết của `fx`. */
  installWeatherArt(scene: Phaser.Scene, fx: FxSystem): void;
  /** Phát mưa nếu tới nhịp; `false` khi hình chưa sẵn sàng. */
  playRain(fx: FxSystem, light: boolean, view: WeatherView, now: number): boolean;
}

export class WeatherArt {
  private readonly mode: WeatherArtMode;
  private pack?: WeatherPack;
  private loading = false;
  private fx?: FxSystem;

  constructor(
    search: string,
    private readonly load: () => Promise<WeatherPack> = () => import("./weather-pack"),
  ) {
    this.mode = weatherArtMode(search);
  }

  /** Gọi mỗi khung trước khi phát thời tiết gốc. Trả `true` khi đang mưa: khỏi phát thời tiết gốc. */
  step(
    scene: Phaser.Scene,
    fx: FxSystem,
    mapId: string,
    q: Pick<QualityProfile, "weather" | "reducedMotion">,
    view: WeatherView,
    now: number,
  ): boolean {
    if (this.mode === "off" || q.weather === "off" || q.reducedMotion) return false;
    if (!this.pack) {
      if (this.loading) return false;
      this.loading = true; // tải lỗi thì giữ thời tiết gốc, không thử lại mỗi khung
      void this.load().then(
        (p) => (this.pack = p),
        () => {},
      );
      return false;
    }
    if (this.fx !== fx) {
      this.fx = fx;
      this.pack.installWeatherArt(scene, fx);
    }
    if (this.mode !== "rain" && !RAIN_MAPS.includes(mapId)) return false;
    return this.pack.playRain(fx, q.weather === "light", view, now);
  }
}
