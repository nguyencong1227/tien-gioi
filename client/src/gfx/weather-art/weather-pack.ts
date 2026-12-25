/** Chunk hạt thời tiết tự làm: hình mới cho năm loại hạt đang có (giữ nguyên số hạt, tuổi thọ, hướng bay) và mưa. */
import type Phaser from "phaser";
import type { FxSkin, FxSystem } from "../fx/fx";
import { getRecipe, type FxParticles, type FxRecipe } from "../fx/recipes";
import { WEATHER_AREA_MARGIN, type WeatherView } from "../map-weather";
import { WEATHER_CELL, WEATHER_FRAMES, WEATHER_PNG } from "./weather-sheet";

export const WEATHER_TEX = "weather-art";
export const RAIN = "weather-rain";
export const RIPPLE = "weather-ripple";

/** Các dáng của một loại hạt trong tờ hình. */
const poses = (kind: string): string[] => WEATHER_FRAMES.filter((f) => f.startsWith(`${kind}-`));

/** Công thức gốc -> loại hạt mới. Hình vẽ đúng cỡ nên tỉ lệ 1; lá, cỏ, hoa xoay khi bay (độ). */
export const REPAINT: Readonly<Record<string, { kind: string; spin?: number }>> = {
  "weather-snow": { kind: "tuyet" },
  "weather-blizzard": { kind: "gio_tuyet" },
  "weather-razor": { kind: "la", spin: 200 },
  "weather-dust": { kind: "co_kho", spin: 260 },
  "weather-petals": { kind: "hoa", spin: 160 },
};

const rain = (id: string, p: Omit<FxParticles, "frames" | "blend" | "tint">): FxRecipe => ({
  id,
  priority: 0,
  particles: { ...p, frames: ["dot"], tint: 0xffffff, blend: "normal" },
});

/** Ba mươi vệt mỗi 250 ms, sống 0,4-0,55 s: khoảng 60 vệt trên màn hình. */
export const RAIN_RECIPE = rain(RAIN, {
  count: 30,
  lifespan: { min: 400, max: 550 },
  speed: { min: 460, max: 560 },
  angle: { min: 99, max: 101 },
  scale: { start: 1, end: 1 },
  alpha: { start: 0.9, end: 0.5 },
  zone: { w: 1200, h: 700 },
});
/** Vòng gợn nở trên đất, nằm dưới mọi thực thể. */
export const RIPPLE_RECIPE = rain(RIPPLE, {
  count: 14,
  lifespan: { min: 380, max: 620 },
  speed: { min: 0, max: 0 },
  scale: { start: 0.3, end: 1 },
  alpha: { start: 0.9, end: 0 },
  zone: { w: 1200, h: 700 },
});
export const RAIN_STEP_MS = 250;
/** Trên nền và trang trí đất, dưới mọi thực thể (độ sâu = y >= 0). */
export const RIPPLE_DEPTH = -1;

/** Hình mới của một công thức đang có; chỉ đổi hình, tỉ lệ và màu, nên chi phí ngân sách y như cũ. */
export function skinOf(id: string): FxSkin {
  const base = getRecipe(id)!;
  const { kind, spin } = REPAINT[id]!;
  return {
    texture: WEATHER_TEX,
    frames: poses(kind),
    spin,
    recipe: {
      ...base,
      id: `${id}-art`,
      particles: { ...base.particles!, scale: { start: 1, end: 1 }, tint: 0xffffff },
    },
  };
}

function install(fx: FxSystem): void {
  for (const id of Object.keys(REPAINT)) fx.skin(id, skinOf(id));
  fx.skin(RAIN, { texture: WEATHER_TEX, frames: poses("mua"), recipe: RAIN_RECIPE });
  fx.skin(RIPPLE, {
    texture: WEATHER_TEX,
    frames: poses("gon"),
    recipe: RIPPLE_RECIPE,
    depth: RIPPLE_DEPTH,
  });
}

export function installWeatherArt(scene: Phaser.Scene, fx: FxSystem): void {
  nextRain = 0;
  if (scene.textures.exists(WEATHER_TEX)) return install(fx);
  const img = new Image();
  img.onload = () => {
    if (!scene.textures.exists(WEATHER_TEX)) {
      const tex = scene.textures.addImage(WEATHER_TEX, img);
      const C = WEATHER_CELL;
      WEATHER_FRAMES.forEach((f, i) => tex?.add(f, 0, i * C, 0, C, C));
    }
    install(fx);
  };
  img.src = WEATHER_PNG;
}

let nextRain = 0;

export function playRain(fx: FxSystem, light: boolean, view: WeatherView, now: number): boolean {
  if (!fx.hasSkin(RAIN)) return false;
  // đồng hồ cảnh có thể lùi (dựng lại cảnh): mốc hẹn quá xa thì bỏ
  if (now < nextRain && nextRain - now <= RAIN_STEP_MS * 2) return true;
  if (!(view.width > 0 && view.height > 0)) return true;
  nextRain = now + (light ? RAIN_STEP_MS * 2 : RAIN_STEP_MS);
  const [x, y] = [view.x + view.width / 2, view.y + view.height / 2];
  const area = { w: view.width * WEATHER_AREA_MARGIN, h: view.height * WEATHER_AREA_MARGIN };
  // vệt mưa rơi ~240 px trong đời nó: phát lệch lên để phủ đều
  fx.play(RAIN, x, y - 120, { area });
  fx.play(RIPPLE, x, y, { area });
  return true;
}
