/** Chunk hạt thời tiết tự làm: hình mới cho năm loại hạt đang có (giữ nguyên hướng bay, tốc độ) và mưa. */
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

/** Công thức gốc -> loại hạt mới, tỉ lệ vẽ (hạt cũ rộng ~10-13 px, dáng mới vẽ ở 3-10 px) và góc xoay khi bay (độ).
 * `dense` = nhân số hạt mỗi đợt: tuyết và cỏ khô gần màu nền nên cần dày hơn mới thấy; `alpha` = độ đậm thay cho bản gốc; `life` = nhân tuổi thọ để hai đợt ở bậc Vừa gối nhau, không chớp tắt. */
export const REPAINT: Readonly<
  Record<
    string,
    { kind: string; size: number; spin?: number; dense?: number; alpha?: number; life?: number }
  >
> = {
  "weather-snow": { kind: "tuyet", size: 2, dense: 2 },
  "weather-blizzard": { kind: "gio_tuyet", size: 2 },
  "weather-razor": { kind: "la", size: 1.5, spin: 200 },
  "weather-dust": { kind: "co_kho", size: 2, spin: 260, dense: 2, alpha: 0.9, life: 1.25 },
  "weather-petals": { kind: "hoa", size: 2, spin: 160 },
};

const rain = (id: string, p: Omit<FxParticles, "frames" | "blend" | "tint">): FxRecipe => ({
  id,
  priority: 0,
  particles: { ...p, frames: ["dot"], tint: 0xffffff, blend: "normal" },
});

/** Nhiều đợt nhỏ gối nhau (mỗi vệt sống gần gấp đôi khoảng cách hai đợt ở bậc Vừa): mưa đều, không chớp tắt theo nhịp. */
export const RAIN_RECIPE = rain(RAIN, {
  count: 36,
  lifespan: { min: 380, max: 490 },
  speed: { min: 460, max: 560 },
  angle: { min: 99, max: 101 },
  scale: { start: 2, end: 2 },
  alpha: { start: 0.9, end: 0 },
  zone: { w: 1200, h: 700 },
});
/** Vòng gợn nở trên đất, nằm dưới mọi thực thể. */
export const RIPPLE_RECIPE = rain(RIPPLE, {
  count: 10,
  lifespan: { min: 340, max: 490 },
  speed: { min: 0, max: 0 },
  scale: { start: 0.6, end: 2 },
  alpha: { start: 0.9, end: 0 },
  zone: { w: 1200, h: 700 },
});
/** Khoảng cách hai đợt mưa ở bậc Cao; bậc Vừa gấp đôi. */
export const RAIN_STEP_MS = 125;
/** Trên nền và trang trí đất, dưới mọi thực thể (độ sâu = y >= 0). */
export const RIPPLE_DEPTH = -1;

/** Hình mới của một công thức đang có; đổi hình, tỉ lệ, màu và (nếu có `dense`) số hạt; vẫn chịu đúng trần của `FxBudget`. */
export function skinOf(id: string): FxSkin {
  const base = getRecipe(id)!;
  const { kind, size, spin, dense = 1, alpha, life = 1 } = REPAINT[id]!;
  const p = base.particles!;
  return {
    texture: WEATHER_TEX,
    frames: poses(kind),
    spin,
    hold: true,
    recipe: {
      ...base,
      id: `${id}-art`,
      particles: {
        ...p,
        count: p.count * dense,
        lifespan: { min: p.lifespan.min * life, max: p.lifespan.max * life },
        alpha: { ...p.alpha, start: alpha ?? p.alpha.start },
        scale: { start: size, end: size },
        tint: 0xffffff,
      },
    },
  };
}

function install(fx: FxSystem): void {
  for (const id of Object.keys(REPAINT)) fx.skin(id, skinOf(id));
  fx.skin(RAIN, { texture: WEATHER_TEX, frames: poses("mua"), hold: true, recipe: RAIN_RECIPE });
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
