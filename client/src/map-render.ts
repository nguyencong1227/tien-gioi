/**
 * Vẽ bản đồ nhỏ và bản đồ lớn (QUYET_DINH_M3 mục 17.2, issue #496 bước 2). Dữ liệu tĩnh lấy từ `map-overview.ts` (`getMapOverview`,
 * `terrainRGBA`); `WorldScene.syncMaps` chỉ gom phần ĐỘNG (mình, đồng đội, người khác, quái, mục tiêu nhiệm vụ) rồi vẽ chồng lên lớp nền ở đây.
 *
 * Tách làm hai phần:
 *  - PHẦN THUẦN (test được trong môi trường node): `fitView` (khung nhìn vừa canvas, giữ tỉ lệ), `zoneColor` / `zoneRGBA` (màu khu quái theo
 *    cấp), `placeLabels` (đặt nhãn không chồng nhau theo độ ưu tiên), `canvasPixelSize` (kích thước điểm ảnh theo CSS và `devicePixelRatio`);
 *  - PHẦN VẼ (cần `CanvasRenderingContext2D`): `terrainCanvas` dựng ảnh địa hình MỘT lần cho mỗi (bản đồ, kích thước, lớp khu quái) rồi
 *    `drawImage` mỗi khung (không tô lại từng ô mỗi 250 ms), `drawMapBase`, `drawMarkerMe`.
 *
 * Mọi kích thước hình vẽ tính theo `u` = điểm ảnh canvas cho mỗi điểm ảnh CSS (`devicePixelRatio`): canvas được tạo ở độ phân giải thật nên chữ
 * luôn >= `MIN_FONT_CSS_PX` điểm ảnh CSS thực, không bị co giãn mờ như canvas 120 / 384 cố định trước đây.
 */
import { veDauDichChuyen } from "./gfx/dich-chuyen/dau-ban-do";
import { TILE, type TownRect } from "@tien-gioi/shared";
import { zoneOutline } from "./map-town";
import { terrainRGBA, type MapOverview, type Rgb } from "./map-overview";
import { npcMarkerStyle } from "./npc-marker";

/** Cỡ chữ nhỏ nhất của nhãn trên bản đồ, tính bằng điểm ảnh CSS (đọc được trên điện thoại). */
export const MIN_FONT_CSS_PX = 12;
/** Tỉ lệ điểm ảnh thiết bị tối đa: trên 3 chỉ tốn bộ nhớ mà mắt không thấy khác. */
export const MAX_DPR = 3;
const FONT_FAMILY = '"Noto Serif", Georgia, serif';

// ---------------------------------------------------------------- Khung nhìn

/** Phép biến đổi toạ độ thế giới (px) sang toạ độ canvas: `cx = x * scale + ox`. */
export interface MapView {
  readonly scale: number;
  readonly ox: number;
  readonly oy: number;
}

/**
 * Khung nhìn vừa trọn bản đồ `worldW x worldH` (px thế giới) trong canvas `cw x ch`, giữ tỉ lệ và căn giữa; `pad` là lề mỗi cạnh (điểm ảnh
 * canvas). Canvas hoặc bản đồ kích thước không hợp lệ trả khung nhìn tỉ lệ 1 ở gốc (không bao giờ NaN / Infinity).
 */
export function fitView(worldW: number, worldH: number, cw: number, ch: number, pad = 0): MapView {
  if (!(worldW > 0 && worldH > 0 && cw > 0 && ch > 0)) return { scale: 1, ox: 0, oy: 0 };
  const aw = Math.max(1, cw - 2 * pad);
  const ah = Math.max(1, ch - 2 * pad);
  const scale = Math.min(aw / worldW, ah / worldH);
  return { scale, ox: (cw - worldW * scale) / 2, oy: (ch - worldH * scale) / 2 };
}

/**
 * Kích thước điểm ảnh của canvas có kích thước CSS `cssW x cssH`: nhân `devicePixelRatio` (kẹp 1..`MAX_DPR`), làm tròn, tối thiểu 1.
 * `u` là hệ số đổi điểm ảnh CSS sang điểm ảnh canvas (dùng cho cỡ chữ, nét vẽ, biểu tượng).
 */
export function canvasPixelSize(
  cssW: number,
  cssH: number,
  dpr: number,
): { w: number; h: number; u: number } {
  const u = Math.min(MAX_DPR, Math.max(1, Number.isFinite(dpr) ? dpr : 1));
  return {
    w: Math.max(1, Math.round((Number.isFinite(cssW) ? cssW : 0) * u)),
    h: Math.max(1, Math.round((Number.isFinite(cssH) ? cssH : 0) * u)),
    u,
  };
}

// ---------------------------------------------------------------- Camera (phóng to / kéo bản đồ lớn)

/** Camera của bản đồ lớn: `zoom` (1 = vừa trọn bản đồ) và tâm nhìn (px thế giới). */
export interface MapCamera {
  readonly zoom: number;
  readonly cx: number;
  readonly cy: number;
}

export const MAP_MIN_ZOOM = 1;
export const MAP_MAX_ZOOM = 8;
/** Một nấc phóng (nút +/-, phím +/-, một vạch lăn chuột). */
export const MAP_ZOOM_STEP = 1.25;

/** Kích thước khung nhìn cho các hàm camera (điểm ảnh canvas): canvas `cw x ch`, lề `pad`, bản đồ `worldW x worldH` px thế giới. */
export interface CameraBox {
  readonly worldW: number;
  readonly worldH: number;
  readonly cw: number;
  readonly ch: number;
  readonly pad: number;
}

/** Camera vừa trọn bản đồ ở giữa (`zoom` 1). */
export function fitCamera(box: Pick<CameraBox, "worldW" | "worldH">): MapCamera {
  return { zoom: MAP_MIN_ZOOM, cx: box.worldW / 2, cy: box.worldH / 2 };
}

/** Khung nhìn (`MapView`) của camera: tỉ lệ = tỉ lệ vừa trọn x `zoom`, tâm nhìn nằm giữa canvas. */
export function cameraView(box: CameraBox, cam: MapCamera): MapView {
  const fit = fitView(box.worldW, box.worldH, box.cw, box.ch, box.pad);
  const scale = fit.scale * cam.zoom;
  return { scale, ox: box.cw / 2 - cam.cx * scale, oy: box.ch / 2 - cam.cy * scale };
}

function finiteOr(v: number, fallback: number): number {
  return Number.isFinite(v) ? v : fallback;
}

/**
 * Kẹp camera: `zoom` trong [`MAP_MIN_ZOOM`, `MAP_MAX_ZOOM`]; tâm nhìn sao cho khung nhìn không trượt ra ngoài bản đồ quá `pad` điểm ảnh
 * (bản đồ nhỏ hơn khung ở chiều nào thì căn giữa chiều đó). Giá trị không hữu hạn rơi về camera vừa trọn. Luôn trả camera hợp lệ.
 */
export function clampCamera(box: CameraBox, cam: MapCamera): MapCamera {
  const zoom = Math.min(MAP_MAX_ZOOM, Math.max(MAP_MIN_ZOOM, finiteOr(cam.zoom, MAP_MIN_ZOOM)));
  const fit = fitView(box.worldW, box.worldH, box.cw, box.ch, box.pad);
  const scale = fit.scale * zoom;
  const axis = (c: number, world: number, view: number): number => {
    const half = view / 2 / scale;
    const lo = half - box.pad / scale;
    const hi = world - half + box.pad / scale;
    if (lo >= hi) return world / 2;
    return Math.min(hi, Math.max(lo, finiteOr(c, world / 2)));
  };
  return { zoom, cx: axis(cam.cx, box.worldW, box.cw), cy: axis(cam.cy, box.worldH, box.ch) };
}

/** Điểm canvas (x, y) -> toạ độ thế giới (px) theo khung nhìn `v`. */
export function canvasToWorld(v: MapView, x: number, y: number): { x: number; y: number } {
  return { x: (x - v.ox) / v.scale, y: (y - v.oy) / v.scale };
}

/** Phóng / thu `factor` lần quanh điểm canvas (ax, ay): điểm thế giới dưới con trỏ đứng yên. Kết quả đã kẹp. */
export function zoomCamera(
  box: CameraBox,
  cam: MapCamera,
  factor: number,
  ax: number,
  ay: number,
): MapCamera {
  const f = finiteOr(factor, 1);
  const before = clampCamera(box, cam);
  const w = canvasToWorld(cameraView(box, before), ax, ay);
  const zoom = Math.min(MAP_MAX_ZOOM, Math.max(MAP_MIN_ZOOM, before.zoom * (f > 0 ? f : 1)));
  const scale = fitView(box.worldW, box.worldH, box.cw, box.ch, box.pad).scale * zoom;
  return clampCamera(box, {
    zoom,
    cx: w.x - (ax - box.cw / 2) / scale,
    cy: w.y - (ay - box.ch / 2) / scale,
  });
}

/** Kéo bản đồ theo (dx, dy) điểm ảnh canvas (kéo sang phải thì bản đồ trượt sang phải). Kết quả đã kẹp. */
export function panCamera(box: CameraBox, cam: MapCamera, dx: number, dy: number): MapCamera {
  const before = clampCamera(box, cam);
  const scale = cameraView(box, before).scale;
  return clampCamera(box, {
    zoom: before.zoom,
    cx: before.cx - finiteOr(dx, 0) / scale,
    cy: before.cy - finiteOr(dy, 0) / scale,
  });
}

/** Đặt tâm nhìn vào điểm thế giới (x, y), giữ `zoom`. Kết quả đã kẹp. */
export function centerCamera(box: CameraBox, cam: MapCamera, x: number, y: number): MapCamera {
  return clampCamera(box, { zoom: cam.zoom, cx: x, cy: y });
}

/**
 * Chụm hai ngón: từ cặp điểm (a0, b0) sang (a1, b1) -> phóng theo tỉ lệ khoảng cách quanh điểm giữa cũ rồi kéo theo dịch chuyển của điểm giữa.
 * Hai ngón trùng nhau (khoảng cách 0) thì chỉ kéo. Kết quả đã kẹp.
 */
export function pinchCamera(
  box: CameraBox,
  cam: MapCamera,
  a0: { x: number; y: number },
  b0: { x: number; y: number },
  a1: { x: number; y: number },
  b1: { x: number; y: number },
): MapCamera {
  const d0 = Math.hypot(b0.x - a0.x, b0.y - a0.y);
  const d1 = Math.hypot(b1.x - a1.x, b1.y - a1.y);
  const m0 = { x: (a0.x + b0.x) / 2, y: (a0.y + b0.y) / 2 };
  const m1 = { x: (a1.x + b1.x) / 2, y: (a1.y + b1.y) / 2 };
  const zoomed =
    d0 > 0 && d1 > 0 ? zoomCamera(box, cam, d1 / d0, m0.x, m0.y) : clampCamera(box, cam);
  return panCamera(box, zoomed, m1.x - m0.x, m1.y - m0.y);
}

/** Khối ô nhìn thấy trong khung nhìn `v` (chỉ số ô, nửa mở `[x0, x1) x [y0, y1)`, kẹp trong bản đồ `w x h` ô): để chỉ vẽ phần cần. */
export function visibleTiles(
  v: MapView,
  w: number,
  h: number,
  cw: number,
  ch: number,
): { x0: number; y0: number; x1: number; y1: number } {
  const ppt = v.scale * TILE;
  const clamp = (n: number, max: number) => Math.min(max, Math.max(0, n));
  return {
    x0: clamp(Math.floor(-v.ox / ppt), w),
    y0: clamp(Math.floor(-v.oy / ppt), h),
    x1: clamp(Math.ceil((cw - v.ox) / ppt), w),
    y1: clamp(Math.ceil((ch - v.oy) / ppt), h),
  };
}

// ---------------------------------------------------------------- Khu quái -> màu

const ZONE_LOW: Rgb = [96, 200, 96];
const ZONE_MID: Rgb = [236, 204, 70];
const ZONE_HIGH: Rgb = [226, 84, 70];

function lerp3(a: Rgb, b: Rgb, t: number): Rgb {
  return [
    Math.round(a[0] + (b[0] - a[0]) * t),
    Math.round(a[1] + (b[1] - a[1]) * t),
    Math.round(a[2] + (b[2] - a[2]) * t),
  ];
}

/** Màu khu quái thứ `i` trong `n` khu (cấp tăng dần): xanh lá -> vàng -> đỏ. Một khu duy nhất lấy màu vàng. */
export function zoneColor(i: number, n: number): Rgb {
  if (n <= 1) return ZONE_MID;
  const t = Math.min(1, Math.max(0, i / (n - 1)));
  return t < 0.5 ? lerp3(ZONE_LOW, ZONE_MID, t * 2) : lerp3(ZONE_MID, ZONE_HIGH, (t - 0.5) * 2);
}

/** Độ đục của lớp tô khu quái (0-255): đủ thấy ranh giới mà không che địa hình. */
export const ZONE_ALPHA = 64;

/**
 * Lớp tô khu quái RGBA (`outW * outH * 4`, ô ngoài khu quái trong suốt): mỗi điểm ảnh lấy khu của ô ở GIỮA khối ô nó phủ (không trung bình
 * màu: ranh giới giữa hai khu vẫn nét). Cùng kích thước với `terrainRGBA` để chồng khít.
 */
export function zoneRGBA(
  ov: Pick<MapOverview, "zoneOfCell" | "zones" | "w" | "h">,
  outW: number,
  outH: number,
): Uint8ClampedArray {
  if (!(Number.isInteger(outW) && outW > 0 && Number.isInteger(outH) && outH > 0))
    throw new Error(`zoneRGBA: kích thước ảnh không hợp lệ (${outW}x${outH})`);
  const n = ov.zones.length;
  const colors = ov.zones.map((_, i) => zoneColor(i, n));
  const out = new Uint8ClampedArray(outW * outH * 4);
  for (let py = 0; py < outH; py++) {
    const y = Math.min(ov.h - 1, Math.floor(((py + 0.5) * ov.h) / outH));
    for (let px = 0; px < outW; px++) {
      const x = Math.min(ov.w - 1, Math.floor(((px + 0.5) * ov.w) / outW));
      const z = ov.zoneOfCell[y * ov.w + x];
      if (z === 0) continue;
      const c = colors[z - 1];
      if (!c) continue;
      const o = (py * outW + px) * 4;
      out[o] = c[0];
      out[o + 1] = c[1];
      out[o + 2] = c[2];
      out[o + 3] = ZONE_ALPHA;
    }
  }
  return out;
}

// ---------------------------------------------------------------- Đặt nhãn không chồng

export interface Rect {
  readonly x: number;
  readonly y: number;
  readonly w: number;
  readonly h: number;
}

export interface LabelReq {
  readonly key: string;
  /** Điểm neo (tâm biểu tượng), điểm ảnh canvas */
  readonly x: number;
  readonly y: number;
  /** Kích thước chữ */
  readonly w: number;
  readonly h: number;
  /** Bán kính biểu tượng cần chừa quanh điểm neo */
  readonly r: number;
  /** Cao hơn được đặt trước (không đủ chỗ thì nhãn thấp hơn bị bỏ) */
  readonly prio: number;
  /** Bản NGẮN HƠN của cùng nhãn, thử lần lượt khi bản đầy đủ không còn chỗ nào (ví dụ "→ Hắc Phong Cốc" thay cho "Hồi Phong Quan → Hắc Phong Cốc") */
  readonly alts?: readonly { readonly w: number }[];
}

export interface LabelPos {
  readonly key: string;
  /** Góc trên-trái của chữ */
  readonly x: number;
  readonly y: number;
  /** 0 = bản đầy đủ; k >= 1 = bản ngắn `alts[k - 1]` */
  readonly variant: number;
}

function overlaps(a: Rect, b: Rect): boolean {
  return a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
}

/**
 * Đặt các nhãn trong khung `bounds` sao cho KHÔNG chồng nhau và không chồng `obstacles` (biểu tượng đã vẽ): theo độ ưu tiên giảm dần, mỗi
 * nhãn thử lần lượt phía trên, dưới, phải, trái điểm neo (kéo ngang vào trong khung); không có chỗ thì bỏ nhãn đó (ưu tiên thấp bị bỏ
 * trước). Thứ tự đầu vào giữ nguyên khi cùng ưu tiên. Kết quả theo thứ tự đặt.
 */
export function placeLabels(
  reqs: readonly LabelReq[],
  bounds: { w: number; h: number },
  obstacles: readonly Rect[] = [],
): LabelPos[] {
  const order = reqs.map((r, i) => ({ r, i })).sort((a, b) => b.r.prio - a.r.prio || a.i - b.i);
  const taken: Rect[] = [...obstacles];
  const out: LabelPos[] = [];
  const gap = 2;
  for (const { r } of order) {
    const widths = [r.w, ...(r.alts ?? []).map((a) => a.w)];
    let done = false;
    for (let variant = 0; variant < widths.length && !done; variant++) {
      const w = widths[variant];
      const cx = Math.min(Math.max(r.x - w / 2, gap), Math.max(gap, bounds.w - w - gap));
      const candidates: Array<[number, number]> = [
        [cx, r.y - r.r - r.h - gap], // trên
        [cx, r.y + r.r + gap], // dưới
        [r.x + r.r + gap, r.y - r.h / 2], // phải
        [r.x - r.r - gap - w, r.y - r.h / 2], // trái
      ];
      for (const [x, y] of candidates) {
        const box: Rect = { x, y, w, h: r.h };
        if (x < 0 || y < 0 || x + w > bounds.w || y + r.h > bounds.h) continue;
        if (taken.some((t) => overlaps(box, t))) continue;
        taken.push(box);
        out.push({ key: r.key, x, y, variant });
        done = true;
        break;
      }
    }
  }
  return out;
}

// ---------------------------------------------------------------- Vẽ

type Canvas2D = CanvasRenderingContext2D;

/** `terrainRGBA` / `zoneRGBA` tạo mảng bằng `new Uint8ClampedArray(n)` (luôn là `ArrayBuffer`, không phải `SharedArrayBuffer`): ép kiểu cho `ImageData`. */
function toImageData(rgba: Uint8ClampedArray, w: number, h: number): ImageData {
  return new ImageData(rgba as Uint8ClampedArray<ArrayBuffer>, w, h);
}

const TERRAIN_CACHE_MAX = 8;
const terrainCache = new Map<string, HTMLCanvasElement>();

/**
 * Ảnh địa hình (kèm lớp tô khu quái nếu `withZones`) của bản đồ `ov` ở kích thước `pw x ph` điểm ảnh, dựng MỘT lần rồi nhớ (tối đa
 * `TERRAIN_CACHE_MAX` bản, bản cũ nhất bị bỏ). Gọi lại với cùng tham số trả cùng canvas.
 */
export function terrainCanvas(
  ov: MapOverview,
  pw: number,
  ph: number,
  withZones: boolean,
): HTMLCanvasElement {
  const key = `${ov.mapId}|${pw}x${ph}|${withZones ? "z" : "t"}`;
  const hit = terrainCache.get(key);
  if (hit) return hit;
  const c = document.createElement("canvas");
  c.width = pw;
  c.height = ph;
  const ctx = c.getContext("2d");
  if (ctx) {
    ctx.putImageData(toImageData(terrainRGBA(ov, pw, ph), pw, ph), 0, 0);
    if (withZones) {
      const z = document.createElement("canvas");
      z.width = pw;
      z.height = ph;
      const zctx = z.getContext("2d");
      if (zctx) {
        zctx.putImageData(toImageData(zoneRGBA(ov, pw, ph), pw, ph), 0, 0);
        ctx.drawImage(z, 0, 0);
      }
    }
  }
  if (terrainCache.size >= TERRAIN_CACHE_MAX) {
    const oldest = terrainCache.keys().next().value;
    if (oldest !== undefined) terrainCache.delete(oldest);
  }
  terrainCache.set(key, c);
  return c;
}

const tileCache = new Map<string, HTMLCanvasElement>();

/**
 * Ảnh địa hình ở độ phân giải Ô THẬT (`ov.w x ov.h`, một điểm ảnh một ô), kèm lớp khu quái nếu `withZones`. Dùng khi mỗi ô được vẽ ra >= 1
 * điểm ảnh (không ô nào bị mất): phóng bằng `drawImage` tắt làm mịn nên ranh giới ô sắc ở mọi mức phóng mà KHÔNG phải dựng ảnh khổng lồ.
 */
export function tileCanvas(ov: MapOverview, withZones: boolean): HTMLCanvasElement {
  const key = `${ov.mapId}|${withZones ? "z" : "t"}`;
  const hit = tileCache.get(key);
  if (hit) return hit;
  const c = document.createElement("canvas");
  c.width = ov.w;
  c.height = ov.h;
  const ctx = c.getContext("2d");
  if (ctx) {
    ctx.putImageData(toImageData(terrainRGBA(ov, ov.w, ov.h), ov.w, ov.h), 0, 0);
    if (withZones) {
      const z = document.createElement("canvas");
      z.width = ov.w;
      z.height = ov.h;
      const zctx = z.getContext("2d");
      if (zctx) {
        zctx.putImageData(toImageData(zoneRGBA(ov, ov.w, ov.h), ov.w, ov.h), 0, 0);
        ctx.drawImage(z, 0, 0);
      }
    }
  }
  if (tileCache.size >= TERRAIN_CACHE_MAX) {
    const oldest = tileCache.keys().next().value;
    if (oldest !== undefined) tileCache.delete(oldest);
  }
  tileCache.set(key, c);
  return c;
}

/** Quên mọi ảnh địa hình đã dựng (đổi cỡ canvas hàng loạt, hoặc test). */
export function clearTerrainCache(): void {
  terrainCache.clear();
  tileCache.clear();
}

/** Màu các lớp động / biểu tượng: giữ khớp chú giải trong `index.html` (`.lg.*`). */
export const MAP_COLORS = {
  me: "#6ad06a",
  party: "#52c41a",
  other: "#9fd0ea",
  monster: "#e57373",
  /** Tinh anh (M7.3 bước 6): thoi cam viền trắng, khác chấm đỏ của quái thường và chấm vàng của NPC */
  elite: "#ff8a2b",
  npc: "#ffd74a",
  /** Dấu đích Dẫn đường (mục 152): vòng kép + bốn vạch ngắm, khác chấm đặc (người), thoi (tinh anh) và ghim NPC; màu vàng đậm viền tối để nổi trên mọi địa hình */
  target: "#ffc02e",
  portal: "#a8ff78",
  waypoint: "#38bdf8",
  town: "#d94a4a",
  lair: "#c084fc",
  text: "#f6efdc",
  halo: "rgba(10, 8, 6, 0.92)",
} as const;

export interface DrawBaseOptions {
  /** Điểm ảnh canvas cho mỗi điểm ảnh CSS */
  readonly u: number;
  /** Bản đồ lớn: thêm lớp khu quái, tên trấn / cổng / NPC / khu quái; bản đồ nhỏ chỉ vẽ biểu tượng, không chữ */
  readonly big: boolean;
  /** Dấu nhiệm vụ trên NPC ("!" nhận được, "?" đang làm): chỉ dùng ở bản đồ lớn */
  readonly markerOf?: (npcId: string) => string | null;
  /** Id điểm dịch chuyển đã mở; điểm chưa mở vẽ mờ (mục 131). Thiếu = không biết (xem bản đồ khác): vẽ mờ, không ghi "(chưa mở)". */
  readonly openWaypoints?: readonly string[];
  /**
   * Điểm CẦN KHÔNG BỊ NHÃN ĐÈ (mình, mục tiêu nhiệm vụ, đồng đội): toạ độ THẾ GIỚI (px) và bán kính chừa (điểm ảnh canvas). Nhãn nền được đặt
   * né các điểm này như né biểu tượng (nhãn cổng "Nam Môn Quan → ..." không còn đè lên mũi tên của mình khi đứng cạnh cổng lúc mới vào).
   */
  readonly avoid?: readonly { readonly x: number; readonly y: number; readonly r: number }[];
  /**
   * Ghim có chữ (đích nhiệm vụ đang theo dõi...): toạ độ THẾ GIỚI (px), chữ và màu; vẽ kim cương viền + nhãn ưu tiên cao, chỉ bản đồ lớn.
   * Nhãn đi qua `placeLabels` cùng nhãn nền nên không chồng chữ khác.
   */
  readonly pins?: readonly { readonly x: number; readonly y: number; readonly text: string }[];
  /**
   * Bản đồ lớn trên canvas NHỎ (điện thoại ngang): chỉ ghi tên trấn, cổng (kèm nơi đến) và dấu nhiệm vụ; bỏ tên NPC và tên khu quái vì chữ
   * 12 px trên canvas ~200 px phủ kín bản đồ (chi tiết xem khi phóng to, bước 3).
   */
  readonly compact?: boolean;
}

/** Canvas CSS hẹp hơn mức này (px) thì bản đồ lớn dùng nhãn gọn (`DrawBaseOptions.compact`). */
export const COMPACT_CANVAS_CSS_PX = 300;

/** Vẽ chữ có viền tối quanh nét để đọc được trên mọi nền địa hình (nước, cỏ, đá). */
function haloText(
  ctx: Canvas2D,
  text: string,
  x: number,
  y: number,
  fill: string,
  u: number,
): void {
  ctx.lineJoin = "round";
  ctx.lineWidth = 3 * u;
  ctx.strokeStyle = MAP_COLORS.halo;
  ctx.strokeText(text, x, y);
  ctx.fillStyle = fill;
  ctx.fillText(text, x, y);
}

function circle(ctx: Canvas2D, x: number, y: number, r: number): void {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
}

/**
 * Lớp NỀN của bản đồ (địa hình, khu quái, trấn, hang, cổng, NPC, nhãn) trong khung nhìn `v` trên canvas `cw x ch`. Không vẽ gì động:
 * mình, đồng đội, người khác, quái, mục tiêu nhiệm vụ do chỗ gọi vẽ chồng lên (`MapView` + `u` cho cùng hệ toạ độ).
 */
/** Nhãn điểm dịch chuyển: chỉ ghi "(chưa mở)" khi BIẾT danh sách đã mở (đang xem bản đồ mình đứng). */
export function waypointLabel(
  w: { readonly id: string; readonly name: string },
  opened: readonly string[] | undefined,
): string {
  return !opened || opened.includes(w.id) ? w.name : `${w.name} (chưa mở)`;
}

export function drawMapBase(
  ctx: Canvas2D,
  ov: MapOverview,
  v: MapView,
  cw: number,
  ch: number,
  o: DrawBaseOptions,
): void {
  const { u, big } = o;
  const worldW = ov.w * TILE;
  const worldH = ov.h * TILE;
  const mw = worldW * v.scale;
  const mh = worldH * v.scale;

  ctx.clearRect(0, 0, cw, ch);
  ctx.fillStyle = "#12170f";
  ctx.fillRect(0, 0, cw, ch);
  const ppt = v.scale * TILE;
  if (ppt >= 1) {
    // mỗi ô >= 1 điểm ảnh: vẽ ô thật, tắt làm mịn (ranh giới sắc, phóng bao nhiêu cũng không dựng ảnh lớn), chỉ phần đang nhìn thấy
    const t = visibleTiles(v, ov.w, ov.h, cw, ch);
    if (t.x1 > t.x0 && t.y1 > t.y0) {
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(
        tileCanvas(ov, big),
        t.x0,
        t.y0,
        t.x1 - t.x0,
        t.y1 - t.y0,
        v.ox + t.x0 * ppt,
        v.oy + t.y0 * ppt,
        (t.x1 - t.x0) * ppt,
        (t.y1 - t.y0) * ppt,
      );
      ctx.imageSmoothingEnabled = true;
    }
  } else {
    // thu nhỏ dưới 1 điểm ảnh một ô (bản đồ nhỏ trên màn thấp): ảnh hạ mẫu theo ưu tiên để nước / đường đất không mất
    const img = terrainCanvas(ov, Math.max(1, Math.round(mw)), Math.max(1, Math.round(mh)), big);
    ctx.drawImage(img, v.ox, v.oy, mw, mh);
  }
  ctx.lineWidth = u;
  ctx.strokeStyle = "rgba(246, 239, 220, 0.35)";
  ctx.strokeRect(v.ox, v.oy, mw, mh);

  const obstacles: Rect[] = [];
  for (const a of o.avoid ?? []) {
    const ax = v.ox + a.x * v.scale;
    const ay = v.oy + a.y * v.scale;
    obstacles.push({ x: ax - a.r, y: ay - a.r, w: 2 * a.r, h: 2 * a.r });
  }
  const labels: Array<LabelReq & { text: string; color: string; altTexts?: readonly string[] }> =
    [];
  const fontPx = MIN_FONT_CSS_PX * u;
  if (big) ctx.font = `bold ${fontPx}px ${FONT_FAMILY}`;
  const label = (
    key: string,
    text: string,
    x: number,
    y: number,
    r: number,
    prio: number,
    color: string,
    altTexts?: readonly string[],
  ) => {
    labels.push({
      key,
      text,
      color,
      altTexts,
      alts: altTexts?.map((t) => ({ w: ctx.measureText(t).width })),
      x,
      y,
      w: ctx.measureText(text).width,
      h: fontPx * 1.15,
      r,
      prio,
    });
  };

  // Khu an toàn (trấn / trạm)
  if (ov.town) {
    const tx = v.ox + ov.town.x * v.scale;
    const ty = v.oy + ov.town.y * v.scale;
    let tr = ov.town.r * v.scale;
    const { zone } = ov.town;
    ctx.fillStyle = "rgba(217, 74, 74, 0.2)";
    ctx.strokeStyle = MAP_COLORS.town;
    ctx.lineWidth = (big ? 2 : 1.2) * u;
    if (zone) {
      const k = TILE * v.scale;
      drawTownZone(ctx, zone, v.ox, v.oy, k);
      tr = ty - (v.oy + Math.min(...zone.map((q) => q.y)) * k); // tên nằm trên mép bắc
    } else {
      circle(ctx, tx, ty, tr);
      ctx.fill();
      ctx.stroke();
    }
    if (big) label("town", ov.town.name, tx, ty - tr, 0, 90, MAP_COLORS.text);
  }

  // Hang trùm (bí cảnh)
  if (ov.lair) {
    const lx = v.ox + ov.lair.x * v.scale;
    const ly = v.oy + ov.lair.y * v.scale;
    const lr = Math.max(4 * u, ov.lair.r * v.scale);
    ctx.fillStyle = "rgba(168, 85, 247, 0.28)";
    circle(ctx, lx, ly, lr);
    ctx.fill();
    ctx.strokeStyle = MAP_COLORS.lair;
    ctx.lineWidth = (big ? 1.5 : 1.2) * u;
    ctx.stroke();
    ctx.fillStyle = "#ef4444";
    circle(ctx, lx, ly, (big ? 4.5 : 2.8) * u);
    ctx.fill();
    obstacles.push({ x: lx - lr, y: ly - lr, w: 2 * lr, h: 2 * lr });
    if (big) label("lair", "Hang Yêu Vương", lx, ly, lr, 85, "#e9d5ff");
  }

  // Cổng truyền tống: chấm xanh ngọc viền trắng; bản đồ lớn ghi "tên cổng -> bản đồ đích"
  const portalR = (big ? 5 : 3) * u;
  for (const p of ov.portals) {
    const px = v.ox + p.x * v.scale;
    const py = v.oy + p.y * v.scale;
    ctx.fillStyle = MAP_COLORS.portal;
    circle(ctx, px, py, portalR);
    ctx.fill();
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = u;
    ctx.stroke();
    obstacles.push({ x: px - portalR, y: py - portalR, w: 2 * portalR, h: 2 * portalR });
    if (big) {
      // "Tên cổng → bản đồ đích"; không đủ chỗ ở bất cứ phía nào của cổng thì chỉ ghi "→ bản đồ đích" (người chơi cần biết nhất là đi đâu)
      label(
        `portal:${p.id}`,
        `${p.name} → ${p.toMapName}`,
        px,
        py,
        portalR,
        100,
        MAP_COLORS.portal,
        [`→ ${p.toMapName}`],
      );
    }
  }

  // Điểm dịch chuyển (mục 131, TP-06): trụ nhỏ, tinh thạch xanh là đã mở, xám rỗng là chưa mở
  for (const w of ov.waypoints) {
    const wx = v.ox + w.x * v.scale;
    const wy = v.oy + w.y * v.scale;
    const open = o.openWaypoints?.includes(w.id) ?? false;
    const dau = veDauDichChuyen(ctx, wx, wy, open, big, u);
    obstacles.push(dau);
    if (big && !o.compact)
      label(
        `waypoint:${w.id}`,
        waypointLabel(w, o.openWaypoints),
        wx,
        wy,
        dau.h / 2,
        70,
        open ? MAP_COLORS.waypoint : MAP_COLORS.text,
      );
  }

  // NPC: chấm hoàng kim; bản đồ lớn thêm tên và dấu nhiệm vụ
  const npcR = (big ? 4.5 : 2.8) * u;
  for (const n of ov.npcs) {
    const nx = v.ox + n.x * v.scale;
    const ny = v.oy + n.y * v.scale;
    ctx.fillStyle = MAP_COLORS.npc;
    circle(ctx, nx, ny, npcR);
    ctx.fill();
    ctx.strokeStyle = "rgba(10, 8, 6, 0.85)";
    ctx.lineWidth = u;
    ctx.stroke();
    obstacles.push({ x: nx - npcR, y: ny - npcR, w: 2 * npcR, h: 2 * npcR });
    const m = o.markerOf?.(n.id) ?? null;
    // NPC có nhiệm vụ ĐÃ ĐỦ để trả ("?", mục 66): vòng vàng quanh chấm, thấy cả trên bản đồ NHỎ (nhãn chữ chỉ có ở bản đồ lớn)
    if (m === "?") {
      ctx.strokeStyle = npcMarkerStyle(m)!.mapColor;
      ctx.lineWidth = 1.6 * u;
      circle(ctx, nx, ny, npcR * 1.9);
      ctx.stroke();
    }
    if (big && (!o.compact || m)) {
      label(
        `npc:${n.id}`,
        o.compact ? (m ?? "") : m ? `${m} ${n.name}` : n.name,
        nx,
        ny,
        npcR,
        m ? 80 : 60,
        npcMarkerStyle(m)?.mapColor ?? MAP_COLORS.text,
      );
    }
  }

  // Ghim: kim cương vàng viền trắng (khác chấm tròn của NPC / cổng); nhãn ưu tiên cao
  if (big) {
    const pinR = 6 * u;
    (o.pins ?? []).forEach((p, i) => {
      const px = v.ox + p.x * v.scale;
      const py = v.oy + p.y * v.scale;
      ctx.beginPath();
      ctx.moveTo(px, py - pinR);
      ctx.lineTo(px + pinR, py);
      ctx.lineTo(px, py + pinR);
      ctx.lineTo(px - pinR, py);
      ctx.closePath();
      ctx.fillStyle = MAP_COLORS.npc;
      ctx.fill();
      ctx.lineWidth = 1.5 * u;
      ctx.strokeStyle = "#ffffff";
      ctx.stroke();
      obstacles.push({ x: px - pinR, y: py - pinR, w: 2 * pinR, h: 2 * pinR });
      label(`pin:${i}`, p.text, px, py, pinR, 95, MAP_COLORS.npc);
    });
  }

  // Khu quái: tên loài mạnh nhất + cấp, chỉ bản đồ lớn (bỏ ở canvas nhỏ: chữ che hết bản đồ)
  if (big) {
    if (!o.compact)
      ov.zones.forEach((z, i) => {
        const [r, g, b] = zoneColor(i, ov.zones.length);
        label(
          `zone:${i}`,
          `${z.name} · ${z.levelLabel}`,
          v.ox + z.labelX * v.scale,
          v.oy + z.labelY * v.scale,
          0,
          40,
          `rgb(${r}, ${g}, ${b})`,
        );
      });
    const placed = placeLabels(labels, { w: cw, h: ch }, obstacles);
    const byKey = new Map(labels.map((l) => [l.key, l]));
    ctx.textBaseline = "top";
    ctx.textAlign = "left";
    for (const p of placed) {
      const l = byKey.get(p.key);
      if (l)
        haloText(
          ctx,
          p.variant === 0 ? l.text : (l.altTexts?.[p.variant - 1] ?? l.text),
          p.x,
          p.y,
          l.color,
          u,
        );
    }
  }
}

/** Mũi tên "mình": tam giác hướng theo `facing` (radian), viền trắng, tô xanh lục; `r` là bán kính (điểm ảnh canvas). */
export function drawMarkerMe(ctx: Canvas2D, x: number, y: number, facing: number, r: number): void {
  const c = Math.cos(facing);
  const s = Math.sin(facing);
  ctx.beginPath();
  ctx.moveTo(x + c * r * 1.7, y + s * r * 1.7);
  ctx.lineTo(x + Math.cos(facing + 2.5) * r * 1.25, y + Math.sin(facing + 2.5) * r * 1.25);
  ctx.lineTo(x + Math.cos(facing + Math.PI) * r * 0.5, y + Math.sin(facing + Math.PI) * r * 0.5);
  ctx.lineTo(x + Math.cos(facing - 2.5) * r * 1.25, y + Math.sin(facing - 2.5) * r * 1.25);
  ctx.closePath();
  ctx.fillStyle = MAP_COLORS.me;
  ctx.fill();
  ctx.lineWidth = Math.max(1, r * 0.3);
  ctx.strokeStyle = "#ffffff";
  ctx.lineJoin = "round";
  ctx.stroke();
}

/** Chấm tròn có viền (đồng đội, người chơi khác, quái). */
export function drawDot(
  ctx: Canvas2D,
  x: number,
  y: number,
  r: number,
  fill: string,
  stroke?: string,
  lineWidth = 1,
): void {
  ctx.fillStyle = fill;
  circle(ctx, x, y, r);
  ctx.fill();
  if (stroke) {
    ctx.lineWidth = lineWidth;
    ctx.strokeStyle = stroke;
    ctx.stroke();
  }
}

/** Tô và viền khu trấn có hình riêng (hợp các chữ nhật, đơn vị ô); `k` = số điểm ảnh mỗi ô. Màu và độ dày nét đặt sẵn ở `ctx`. */
export function drawTownZone(
  ctx: Pick<
    CanvasRenderingContext2D,
    "beginPath" | "rect" | "fill" | "moveTo" | "lineTo" | "stroke"
  >,
  zone: readonly TownRect[],
  ox: number,
  oy: number,
  k: number,
): void {
  // một đường dẫn chung nên chỗ các hình chồng nhau không bị tô đậm hai lần
  ctx.beginPath();
  for (const q of zone) ctx.rect(ox + q.x * k, oy + q.y * k, q.w * k, q.h * k);
  ctx.fill();
  ctx.beginPath();
  for (const [x0, y0, x1, y1] of zoneOutline(zone)) {
    ctx.moveTo(ox + x0 * k, oy + y0 * k);
    ctx.lineTo(ox + x1 * k, oy + y1 * k);
  }
  ctx.stroke();
}

/**
 * Dấu ĐÍCH Dẫn đường (mục 152.2) trên bản đồ nhỏ và lớn: vòng tròn + bốn vạch ngắm, nét tối ngoài nét vàng trong (nổi trên nền sáng lẫn tối). Phân biệt bằng HÌNH DẠNG, không chỉ màu:
 * chấm đặc là người / quái, thoi là tinh anh, còn đây là vòng rỗng có vạch. `r` = bán kính vòng (điểm ảnh canvas), `u` = điểm ảnh canvas mỗi điểm ảnh CSS. Hình tạm bằng mã, thay bằng hình của J (#3896) khi có.
 */
export function drawTargetMark(ctx: Canvas2D, x: number, y: number, r: number, u: number): void {
  ctx.lineCap = "round";
  for (const [w, col] of [
    [3.2 * u, "rgba(29, 26, 22, 0.95)"],
    [1.6 * u, MAP_COLORS.target],
  ] as const) {
    ctx.lineWidth = w;
    ctx.strokeStyle = col;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.moveTo(x - r * 1.6, y);
    ctx.lineTo(x - r * 0.55, y);
    ctx.moveTo(x + r * 0.55, y);
    ctx.lineTo(x + r * 1.6, y);
    ctx.moveTo(x, y - r * 1.6);
    ctx.lineTo(x, y - r * 0.55);
    ctx.moveTo(x, y + r * 0.55);
    ctx.lineTo(x, y + r * 1.6);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.arc(x, y, Math.max(1, r * 0.28), 0, Math.PI * 2);
  ctx.fillStyle = MAP_COLORS.target;
  ctx.fill();
}

/** Hình thoi có viền (tinh anh trên bản đồ: nổi hơn chấm vuông của quái thường, không lẫn với chấm tròn của NPC / người chơi). `r` là nửa đường chéo. */
export function drawDiamond(
  ctx: Canvas2D,
  x: number,
  y: number,
  r: number,
  fill: string,
  stroke?: string,
  lineWidth = 1,
): void {
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.lineTo(x + r, y);
  ctx.lineTo(x, y + r);
  ctx.lineTo(x - r, y);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.lineWidth = lineWidth;
    ctx.strokeStyle = stroke;
    ctx.lineJoin = "round";
    ctx.stroke();
  }
}

/** Chữ có viền tối (tên đồng đội cạnh chấm): dùng chung kiểu với nhãn nền. */
export function drawHaloText(
  ctx: Canvas2D,
  text: string,
  x: number,
  y: number,
  fill: string,
  u: number,
): void {
  ctx.font = `bold ${MIN_FONT_CSS_PX * u}px ${FONT_FAMILY}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  haloText(ctx, text, x, y, fill, u);
}
