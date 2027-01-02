/**
 * Công thức THỜI TIẾT (M5.3, #332): cánh hoa đào (Lạc Hà), tro (Hắc Phong), linh khí (bí cảnh), ma trơi (Âm Sương Trạch, M6 #408), tuyết (Hàn Vân Lĩnh, M7.8 #509), bụi gió (Lang Hoang), đốm lửa huyết trận (Uy Vân Kinh; mục 75), sương muối (Triều Khư) và cát bay (U Hồn Điện; mục 75 đợt 2). CHỈ là dữ liệu.
 *
 * Mỗi lần phát rải `count` (12) hạt ở điểm ngẫu nhiên trong `zone` (`opts.area` ghi đè theo khung nhìn), sống tới ~3,5 s; ưu tiên 0
 * (môi trường: tới 60 % trần, bị bỏ trước mọi hiệu ứng khác). Nhịp phát do `map-weather.ts` tính (số hạt / tốc độ) để một
 * thời tiết chỉ chiếm vài emitter. Không truyền `opts.angle`: hướng nằm trong `particles.angle` (lõi sẽ ép nón ±20°).
 */
import type { FxRecipe } from "./recipes";

export const WEATHER_COUNT = 12;

export const WEATHER_RECIPES: readonly FxRecipe[] = [
  {
    // Cánh hoa đào rơi chậm, trôi nhẹ sang phải
    id: "weather-petals",
    priority: 0,
    particles: {
      frames: ["petal"],
      count: WEATHER_COUNT,
      lifespan: { min: 2800, max: 3800 },
      speed: { min: 8, max: 26 },
      angle: { min: 40, max: 110 },
      scale: { start: 0.55, end: 0.35 },
      alpha: { start: 0.85, end: 0 },
      tint: 0xf6c5d4,
      blend: "normal",
      gravityY: 14,
      zone: { w: 1200, h: 700 },
    },
  },
  {
    // Tro xám bay chếch theo gió
    id: "weather-ash",
    priority: 0,
    particles: {
      frames: ["dot", "smoke"],
      count: WEATHER_COUNT,
      lifespan: { min: 2400, max: 3600 },
      speed: { min: 22, max: 58 },
      angle: { min: 15, max: 55 },
      scale: { start: 0.35, end: 0.2 },
      alpha: { start: 0.65, end: 0 },
      tint: 0xb9bcc6,
      blend: "normal",
      gravityY: 6,
      zone: { w: 1200, h: 700 },
    },
  },
  {
    // Đốm linh khí lam ngọc trôi lên (cộng sáng)
    id: "weather-spirit",
    priority: 0,
    particles: {
      frames: ["spark", "dot"],
      count: WEATHER_COUNT,
      lifespan: { min: 2600, max: 3800 },
      speed: { min: 10, max: 30 },
      angle: { min: 250, max: 290 },
      scale: { start: 0.5, end: 0.1 },
      alpha: { start: 0.9, end: 0 },
      tint: 0x8ff0ff,
      blend: "add",
      gravityY: -6,
      zone: { w: 1200, h: 700 },
    },
  },
  {
    // Ma trơi vàng lục lơ lửng trên đầm, trôi chậm ngang rồi tan (cộng sáng nhẹ): cùng chi phí với linh khí (12 hạt, <= 3,8 s)
    id: "weather-wisp",
    priority: 0,
    particles: {
      frames: ["dot", "spark"],
      count: WEATHER_COUNT,
      lifespan: { min: 2800, max: 3800 },
      speed: { min: 6, max: 20 },
      angle: { min: -170, max: -10 },
      scale: { start: 0.42, end: 0.12 },
      alpha: { start: 0.75, end: 0 },
      tint: 0xd2e68a,
      blend: "add",
      gravityY: -3,
      zone: { w: 1200, h: 700 },
    },
  },
  {
    // Tuyết rơi chậm chếch sang trái (gió bắc), trắng ngà, không cộng sáng; cùng chi phí với các loại khác (12 hạt, <= 3,8 s)
    id: "weather-snow",
    priority: 0,
    particles: {
      frames: ["dot"],
      count: WEATHER_COUNT,
      lifespan: { min: 2800, max: 3800 },
      speed: { min: 12, max: 34 },
      angle: { min: 70, max: 125 },
      scale: { start: 0.4, end: 0.25 },
      alpha: { start: 0.9, end: 0 },
      tint: 0xf2f8ff,
      blend: "normal",
      gravityY: 16,
      zone: { w: 1200, h: 700 },
    },
  },
  {
    // Bụi và hạt cỏ khô bay NGANG theo gió thảo nguyên (Lang Hoang, mục 75 / A2: công thức TẠM do A đặt, B chỉnh khi có ảnh thật): nhanh hơn tro, gần như không rơi, vàng rơm nhạt; cùng chi phí (12 hạt, <= 3,2 s)
    id: "weather-dust",
    priority: 0,
    particles: {
      frames: ["dot", "smoke"],
      count: WEATHER_COUNT,
      lifespan: { min: 2200, max: 3200 },
      speed: { min: 40, max: 90 },
      angle: { min: 160, max: 200 },
      scale: { start: 0.3, end: 0.18 },
      alpha: { start: 0.6, end: 0 },
      tint: 0xd9cfa8,
      blend: "normal",
      gravityY: 2,
      zone: { w: 1200, h: 700 },
    },
  },
  {
    // Đốm lửa đỏ sẫm từ huyết trận trôi lên chậm rồi tắt (Uy Vân Kinh, mục 75 / A2 lát 2: công thức TẠM do A đặt, B chỉnh khi có ảnh thật; cộng sáng nhẹ): cùng chi phí (12 hạt, <= 3,4 s)
    id: "weather-ember",
    priority: 0,
    particles: {
      frames: ["spark", "dot"],
      count: WEATHER_COUNT,
      lifespan: { min: 2400, max: 3400 },
      speed: { min: 12, max: 32 },
      angle: { min: 255, max: 285 },
      scale: { start: 0.4, end: 0.1 },
      alpha: { start: 0.85, end: 0 },
      tint: 0xd2453b,
      blend: "add",
      gravityY: -8,
      zone: { w: 1200, h: 700 },
    },
  },
  {
    // Sương muối mịn trôi lên CHẬM từ bãi ngập (Triều Khư, mục 75 đợt 2 / #1663 lát 7-D: công thức TẠM do A đặt, B chỉnh khi có ảnh thật): lâu, mờ, màu lục xám nhạt, gần như không rơi; cùng chi phí (12 hạt, <= 3,4 s)
    id: "weather-mist",
    priority: 0,
    particles: {
      frames: ["smoke", "dot"],
      count: WEATHER_COUNT,
      lifespan: { min: 2600, max: 3400 },
      speed: { min: 6, max: 18 },
      angle: { min: 255, max: 285 },
      scale: { start: 0.35, end: 0.6 },
      alpha: { start: 0.45, end: 0 },
      tint: 0xc3d6d1,
      blend: "normal",
      gravityY: -4,
      zone: { w: 1200, h: 700 },
    },
  },
  {
    // Cát mịn bay NGANG rất nhanh theo gió sa mạc (U Hồn Điện, mục 75 đợt 2 / #1663 lát 7-D: công thức TẠM do A đặt, B chỉnh khi có ảnh thật): nhanh hơn bụi Lang Hoang, hạt nhỏ, vàng đồng; cùng chi phí (12 hạt, <= 3,4 s)
    id: "weather-sand",
    priority: 0,
    particles: {
      frames: ["dot", "spark"],
      count: WEATHER_COUNT,
      lifespan: { min: 1600, max: 2400 },
      speed: { min: 90, max: 170 },
      angle: { min: 165, max: 195 },
      scale: { start: 0.22, end: 0.12 },
      alpha: { start: 0.65, end: 0 },
      tint: 0xe0c585,
      blend: "normal",
      gravityY: 4,
      zone: { w: 1200, h: 700 },
    },
  },
  {
    // Mưa tro rơi XIÊN và nhanh trên chiến trường (Kiếm Trạch, mục 75 đợt 3 / #1703: công thức TẠM do A đặt, B chỉnh khi có ảnh thật): hạt nhỏ xám thép, rơi nhanh hơn tro bay chậm của Hắc Phong, hơi xiên theo gió
    id: "weather-ashrain",
    priority: 0,
    particles: {
      frames: ["dot"],
      count: WEATHER_COUNT,
      lifespan: { min: 900, max: 1400 },
      speed: { min: 140, max: 220 },
      angle: { min: 70, max: 100 },
      scale: { start: 0.2, end: 0.1 },
      alpha: { start: 0.7, end: 0 },
      tint: 0x9aa4ad,
      blend: "normal",
      gravityY: 30,
      zone: { w: 1200, h: 700 },
    },
  },
  {
    // Hào quang vàng nhạt rơi CHẬM từ cánh cửa trời (Thiên Môn Hạ, mục 75 đợt 3 / #1703: công thức TẠM do A đặt, B chỉnh khi có ảnh thật): đốm sáng cộng màu, lâu, mờ dần, trôi nhẹ xuống
    id: "weather-glow",
    priority: 0,
    particles: {
      frames: ["spark", "dot"],
      count: WEATHER_COUNT,
      lifespan: { min: 2800, max: 4000 },
      speed: { min: 8, max: 24 },
      angle: { min: 60, max: 120 },
      scale: { start: 0.35, end: 0.1 },
      alpha: { start: 0.8, end: 0 },
      tint: 0xf2e3a0,
      blend: "add",
      gravityY: 6,
      zone: { w: 1200, h: 700 },
    },
  },
  {
    // Đom đóm hổ phách bay LÊN chậm giữa rừng (Hồ Lâm Hải, mục 83 đợt 4 / A5: công thức TẠM do A đặt, B chỉnh khi có ảnh thật): đốm sáng cộng màu, nhỏ, sống lâu, trôi ngược (gravityY âm), khác `glow` (rơi xuống)
    id: "weather-firefly",
    priority: 0,
    particles: {
      frames: ["spark", "dot"],
      count: WEATHER_COUNT,
      lifespan: { min: 2800, max: 4000 },
      speed: { min: 6, max: 20 },
      angle: { min: 240, max: 300 },
      scale: { start: 0.28, end: 0.08 },
      alpha: { start: 0.85, end: 0 },
      tint: 0xffb84d,
      blend: "add",
      gravityY: -8,
      zone: { w: 1200, h: 700 },
    },
  },
  {
    // Chướng khí vàng lục trôi NGANG chậm trên bãi hoang của Xà tộc (Ma Xà Hoang, mục 83 đợt 4 / A5-2: công thức TẠM do A đặt, B chỉnh khi có ảnh thật): đám khói lớn, mờ, không cộng sáng, trôi về phía tây
    id: "weather-miasma",
    priority: 0,
    particles: {
      frames: ["smoke", "dot"],
      count: WEATHER_COUNT,
      lifespan: { min: 2800, max: 4000 },
      speed: { min: 14, max: 36 },
      angle: { min: 160, max: 200 },
      scale: { start: 0.5, end: 0.9 },
      alpha: { start: 0.4, end: 0 },
      tint: 0xb9c46a,
      blend: "normal",
      gravityY: -2,
      zone: { w: 1200, h: 700 },
    },
  },
  {
    // Gió tuyết xéo trên sơn mạch của Hùng tộc (U Hùng Lĩnh, mục 83 đợt 4 / A5-3: công thức TẠM do A đặt, B chỉnh khi có ảnh thật): hạt nhỏ, nhanh, chếch xuống phía đông; không cộng sáng; cùng chi phí với các loại khác (<= 4 s)
    id: "weather-blizzard",
    priority: 0,
    particles: {
      frames: ["dot"],
      count: WEATHER_COUNT,
      lifespan: { min: 1600, max: 2800 },
      speed: { min: 50, max: 110 },
      angle: { min: 20, max: 50 },
      scale: { start: 0.42, end: 0.25 },
      alpha: { start: 0.9, end: 0 },
      tint: 0xeaf2f8,
      blend: "normal",
      gravityY: 8,
      zone: { w: 1200, h: 700 },
    },
  },
  {
    // Lá cỏ sắc bay ngang nhanh trên rừng cỏ của Hổ tộc (Liệt Hổ Hoang, mục 83 đợt 4 / A5-4: công thức TẠM do A đặt, B chỉnh khi có ảnh thật): mảnh lá nhỏ vàng cam, nhanh, chếch lên phía tây; không cộng sáng; cùng chi phí với các loại khác (<= 3,2 s)
    id: "weather-razor",
    priority: 0,
    particles: {
      frames: ["dot"],
      count: WEATHER_COUNT,
      lifespan: { min: 1800, max: 3200 },
      speed: { min: 40, max: 90 },
      angle: { min: 170, max: 200 },
      scale: { start: 0.38, end: 0.22 },
      alpha: { start: 0.9, end: 0 },
      tint: 0xd9b060,
      blend: "normal",
      gravityY: 4,
      zone: { w: 1200, h: 700 },
    },
  },
  {
    // Khói hương mảnh bay lên chậm trên sơn mạch chùa của Viên tộc (Linh Viên Sơn, mục 83 đợt 4 / A5-5: công thức TẠM do A đặt, B chỉnh khi có ảnh thật): đám khói nhỏ, mờ, xám xanh nhạt, không cộng sáng, trôi lên và lệch nhẹ; cùng chi phí với các loại khác (<= 4 s)
    id: "weather-incense",
    priority: 0,
    particles: {
      frames: ["smoke", "dot"],
      count: WEATHER_COUNT,
      lifespan: { min: 2600, max: 4000 },
      speed: { min: 10, max: 26 },
      angle: { min: 255, max: 285 },
      scale: { start: 0.25, end: 0.6 },
      alpha: { start: 0.35, end: 0 },
      tint: 0xdfe8e0,
      blend: "normal",
      gravityY: -6,
      zone: { w: 1200, h: 700 },
    },
  },
  {
    // Sương muối lơ lửng trên hồ băng (Hàn Giao Lĩnh, #3426): tinh thể li ti gần như đứng yên, trôi NGANG rất chậm về phía đông, không rơi như tuyết Hàn Vân và không bay xéo như gió tuyết U Hùng; không cộng sáng; <= 4 s
    id: "weather-rime",
    priority: 0,
    particles: {
      frames: ["dot"],
      count: WEATHER_COUNT,
      lifespan: { min: 2400, max: 4000 },
      speed: { min: 6, max: 20 },
      angle: { min: -15, max: 15 },
      scale: { start: 0.3, end: 0.12 },
      alpha: { start: 0.85, end: 0 },
      tint: 0xd6ecf4,
      blend: "normal",
      gravityY: 0,
      zone: { w: 1200, h: 700 },
    },
  },
  {
    // Cát son lướt ngang từng cơn dưới nắng (Mê Hạt Hoang, #3746): chậm và thưa hơn cát đêm của U Hồn Điện, thổi NGƯỢC chiều (về phía đông), màu sẫm hơn nền để đọc được trên cát sáng; không cộng sáng; <= 3,2 s
    id: "weather-redsand",
    priority: 0,
    particles: {
      frames: ["dot"],
      count: WEATHER_COUNT,
      lifespan: { min: 2000, max: 3200 },
      speed: { min: 55, max: 110 },
      angle: { min: -10, max: 12 },
      scale: { start: 0.24, end: 0.12 },
      alpha: { start: 0.7, end: 0 },
      tint: 0xa8603c,
      blend: "normal",
      gravityY: 2,
      zone: { w: 1200, h: 700 },
    },
  },
];
