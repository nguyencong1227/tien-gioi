/**
 * Đếm số sprite và đối tượng THẬT SỰ hiển thị trong cửa sổ camera của `WorldScene` (mục 84, #2156;
 * nit của B ở #2185 & `docs/THIET_KE_CANH_DA_DANG.md` mục 7.3).
 *
 * Vì sao cần:
 * - `drawCallsP95` chỉ đếm lệnh vẽ WebGL; khi L4 thêm vài trăm sprite dùng CHUNG atlas, WebGL gộp lô nên
 *   draw call hầu như không tăng, còn `updateP95Ms` chỉ đo CPU JS — cả hai đều không thấy chi phí GPU
 *   (overdraw / fill-rate) do số sprite hiển thị cùng lúc trong cửa sổ camera tăng vọt.
 * - Hàm `countCameraVisible(scene)` được tuần tự hoá thành `CAMERA_VISIBLE_JS` để chạy TRỰC TIẾP trong
 *   Chrome qua CDP (KHÔNG sửa mã game) VÀ chạy trực tiếp trong unit test Node trên scene giả, bảo đảm
 *   chỉ có MỘT nguồn logic duy nhất.
 * - Tương thích ngược 100% với tệp mốc cũ chưa có trường `visibleSprites` / `sampleStartMs`.
 */

import { median } from "./scenery-perf.mjs";

/**
 * Đếm đối tượng đang hiển thị trong cửa sổ camera chính (`cameras.main.worldView`) của một Phaser Scene.
 * Thân hàm TỰ CHỨA hoàn toàn (không đóng gói biến ngoài) để có thể tuần tự hoá bằng `.toString()` và chạy trong trình duyệt.
 *
 * Quy ước:
 * - Bỏ qua đối tượng có `visible === false`, `alpha <= 0`, hoặc bị lọc khỏi camera chính (`cameraFilter & cam.id`).
 * - Duyệt đệ quy `Container` (cha ẩn thì ẩn toàn bộ con; chống vòng lặp bằng `Set`).
 * - Tách riêng đối tượng gắn màn hình HUD (`scrollFactorX === 0 && scrollFactorY === 0`, kể cả con trong Container HUD)
 *   để không làm nhiễu số sprite trong thế giới.
 * - `sprites`: tổng `Image` + `Sprite` + `TileSprite` đang hiển thị cắt `worldView` (không tính HUD).
 * - `scenery`: phần tử thuộc `scene.visualTrees` đang hiển thị cắt `worldView`.
 * - `total`: tổng mọi đối tượng lá đang hiển thị cắt `worldView` (không tính HUD).
 *
 * @param {any} scene đối tượng `window.__scene` (Phaser Scene)
 */
export function countCameraVisible(scene) {
  if (!scene || !scene.cameras || !scene.cameras.main || !scene.children) return null;
  const list = scene.children.list;
  if (!Array.isArray(list)) return null;
  const cam = scene.cameras.main;
  const v = cam.worldView;
  if (
    !v ||
    typeof v.x !== "number" ||
    typeof v.y !== "number" ||
    typeof v.width !== "number" ||
    typeof v.height !== "number" ||
    !Number.isFinite(v.x) ||
    !Number.isFinite(v.y) ||
    !(v.width > 0) ||
    !(v.height > 0)
  ) {
    return null;
  }

  const vx0 = v.x;
  const vy0 = v.y;
  const vx1 = v.x + v.width;
  const vy1 = v.y + v.height;
  const camId = typeof cam.id === "number" && Number.isFinite(cam.id) ? cam.id : 0;
  const treeSet = new Set(Array.isArray(scene.visualTrees) ? scene.visualTrees : []);
  const seen = new Set();

  let sprites = 0;
  let scenery = 0;
  let total = 0;
  let hud = 0;
  let inScene = 0;
  /** @type {Record<string, number>} */
  const byType = Object.create(null);

  const isSpriteType = (t) => t === "Image" || t === "Sprite" || t === "TileSprite";

  /** Kiểm hình chữ nhật bao của đối tượng có cắt `worldView` không. */
  const intersectsView = (obj, offX, offY) => {
    if (typeof obj.getBounds === "function") {
      try {
        const b = obj.getBounds();
        if (
          b &&
          typeof b.x === "number" &&
          typeof b.y === "number" &&
          typeof b.width === "number" &&
          typeof b.height === "number" &&
          Number.isFinite(b.x) &&
          Number.isFinite(b.y) &&
          Number.isFinite(b.width) &&
          Number.isFinite(b.height)
        ) {
          const x0 = Math.min(b.x, b.x + b.width);
          const x1 = Math.max(b.x, b.x + b.width);
          const y0 = Math.min(b.y, b.y + b.height);
          const y1 = Math.max(b.y, b.y + b.height);
          return x1 >= vx0 && x0 <= vx1 && y1 >= vy0 && y0 <= vy1;
        }
      } catch {
        // Rơi về nhánh tính gần đúng theo tọa độ bên dưới
      }
    }
    if (obj.type === "TilemapLayer") return true;
    if (
      typeof obj.x === "number" &&
      Number.isFinite(obj.x) &&
      typeof obj.y === "number" &&
      Number.isFinite(obj.y)
    ) {
      const wx = offX + obj.x;
      const wy = offY + obj.y;
      const w = Math.abs(
        typeof obj.displayWidth === "number" && Number.isFinite(obj.displayWidth)
          ? obj.displayWidth
          : typeof obj.width === "number" && Number.isFinite(obj.width)
            ? obj.width
            : 0,
      );
      const h = Math.abs(
        typeof obj.displayHeight === "number" && Number.isFinite(obj.displayHeight)
          ? obj.displayHeight
          : typeof obj.height === "number" && Number.isFinite(obj.height)
            ? obj.height
            : 0,
      );
      const ox =
        typeof obj.originX === "number" && Number.isFinite(obj.originX) ? obj.originX : 0.5;
      const oy =
        typeof obj.originY === "number" && Number.isFinite(obj.originY) ? obj.originY : 0.5;
      const x0 = wx - w * ox;
      const y0 = wy - h * oy;
      return x0 + w >= vx0 && x0 <= vx1 && y0 + h >= vy0 && y0 <= vy1;
    }
    // Đối tượng không có tọa độ (vd Graphics toàn cảnh): coi như có thể vẽ vào camera
    return true;
  };

  const visit = (items, offX, offY, parentHud) => {
    for (let i = 0; i < items.length; i++) {
      const obj = items[i];
      if (!obj || typeof obj !== "object" || seen.has(obj)) continue;
      seen.add(obj);
      if (obj.visible === false) continue;
      if (typeof obj.alpha === "number" && obj.alpha <= 0) continue;
      if (camId !== 0 && typeof obj.cameraFilter === "number" && (obj.cameraFilter & camId) !== 0) {
        continue;
      }
      const isHud = parentHud || (obj.scrollFactorX === 0 && obj.scrollFactorY === 0);
      if (obj.type === "Container" && Array.isArray(obj.list)) {
        const cx = offX + (typeof obj.x === "number" && Number.isFinite(obj.x) ? obj.x : 0);
        const cy = offY + (typeof obj.y === "number" && Number.isFinite(obj.y) ? obj.y : 0);
        visit(obj.list, cx, cy, isHud);
        continue;
      }
      inScene++;
      if (isHud) {
        hud++;
        continue;
      }
      if (!intersectsView(obj, offX, offY)) continue;
      total++;
      const t = typeof obj.type === "string" && obj.type ? obj.type : "Unknown";
      byType[t] = (byType[t] || 0) + 1;
      if (isSpriteType(t)) sprites++;
      if (treeSet.has(obj)) scenery++;
    }
  };

  visit(list, 0, 0, false);

  return {
    sprites,
    scenery,
    sceneryTotal: treeSet.size,
    total,
    hud,
    inScene,
    cameraW: Math.round(v.width),
    cameraH: Math.round(v.height),
    byType,
  };
}

/** Biểu thức chạy TRONG TRANG qua CDP `Runtime.evaluate`, trả chuỗi JSON của `countCameraVisible(window.__scene)`. */
export const CAMERA_VISIBLE_JS = `JSON.stringify((${countCameraVisible.toString()})(window.__scene))`;

const isIntGe0 = (v) => typeof v === "number" && Number.isInteger(v) && v >= 0;
const isIntGt0 = (v) => typeof v === "number" && Number.isInteger(v) && v > 0;
const isFiniteGe0 = (v) => typeof v === "number" && Number.isFinite(v) && v >= 0;

/**
 * Đọc kết quả từ `CAMERA_VISIBLE_JS` (chuỗi JSON hoặc đối tượng). Dữ liệu thiếu / sai kiểu / số âm trả `null`
 * (không mặc định 0 để xanh giả).
 * @param {unknown} raw
 */
export function parseCameraVisible(raw) {
  let v = raw;
  if (typeof raw === "string") {
    try {
      v = JSON.parse(raw);
    } catch {
      return null;
    }
  }
  if (!v || typeof v !== "object" || Array.isArray(v)) return null;
  const o = /** @type {Record<string, unknown>} */ (v);
  if (
    !isIntGe0(o.sprites) ||
    !isIntGe0(o.scenery) ||
    !isIntGe0(o.sceneryTotal) ||
    !isIntGe0(o.total) ||
    !isIntGe0(o.hud) ||
    !isIntGe0(o.inScene) ||
    !isIntGt0(o.cameraW) ||
    !isIntGt0(o.cameraH)
  ) {
    return null;
  }
  if (o.sprites > o.total || o.scenery > o.total || o.scenery > o.sceneryTotal) return null;
  if (!o.byType || typeof o.byType !== "object" || Array.isArray(o.byType)) return null;
  /** @type {Record<string, number>} */
  const byType = {};
  for (const [k, val] of Object.entries(/** @type {Record<string, unknown>} */ (o.byType))) {
    if (!isIntGe0(val)) return null;
    byType[k] = val;
  }
  return {
    sprites: o.sprites,
    scenery: o.scenery,
    sceneryTotal: o.sceneryTotal,
    total: o.total,
    hud: o.hud,
    inScene: o.inScene,
    cameraW: o.cameraW,
    cameraH: o.cameraH,
    byType,
  };
}

/**
 * Tóm tắt chênh lệch số sprite hiển thị trong cửa sổ camera (và tuổi trang lúc bắt đầu lấy mẫu) cho các cặp
 * nền / ứng viên có ghi `visibleSprites`. Tương thích ngược: mốc cũ chưa có trường này -> trả mảng rỗng.
 *
 * @param {any[]} results mảng kết quả của `measure-mobile-perf.mjs`
 */
export function summarizeVisibleDelta(results) {
  /** @type {Map<string, { pair: string, tier: string, cpu: string, base: any[], cand: any[] }>} */
  const map = new Map();
  for (const r of Array.isArray(results) ? results : []) {
    if (!r || typeof r.pair !== "string" || r.pair === "") continue;
    if (r.role !== "base" && r.role !== "cand") continue;
    if (r.ready === false) continue;
    const key = `${r.pair}\u0000${r.tier}\u0000${r.cpu}`;
    let g = map.get(key);
    if (!g) {
      g = { pair: r.pair, tier: String(r.tier), cpu: String(r.cpu), base: [], cand: [] };
      map.set(key, g);
    }
    g[r.role].push(r);
  }

  const pairMed = (baseArr, candArr, field, pred) => {
    const b = median(baseArr.map((r) => r[field]).filter(pred));
    const c = median(candArr.map((r) => r[field]).filter(pred));
    if (b === null || c === null) return null;
    const bRound = Number(b.toFixed(1));
    const cRound = Number(c.toFixed(1));
    return {
      base: bRound,
      cand: cRound,
      delta: Number((cRound - bRound).toFixed(1)),
    };
  };

  const rows = [];
  for (const g of map.values()) {
    const baseSpriteVals = g.base.map((r) => r.visibleSprites).filter(isIntGe0);
    const candSpriteVals = g.cand.map((r) => r.visibleSprites).filter(isIntGe0);
    if (baseSpriteVals.length === 0 || candSpriteVals.length === 0) continue;
    const sp = pairMed(g.base, g.cand, "visibleSprites", isIntGe0);
    if (!sp) continue;
    rows.push({
      pair: g.pair,
      tier: g.tier,
      cpu: g.cpu,
      runs: { base: baseSpriteVals.length, cand: candSpriteVals.length },
      sprites: sp,
      scenery: pairMed(g.base, g.cand, "visibleScenery", isIntGe0),
      total: pairMed(g.base, g.cand, "visibleTotal", isIntGe0),
      sampleStartMs: pairMed(g.base, g.cand, "sampleStartMs", isFiniteGe0),
    });
  }
  return rows;
}

/**
 * Bảng Markdown tóm tắt sprite hiển thị trong cửa sổ camera của các cặp nền / ứng viên.
 * Trả chuỗi rỗng nếu không có cặp nào có số liệu `visibleSprites` (không làm ồn mốc cũ).
 * @param {ReturnType<typeof summarizeVisibleDelta>} rows
 */
export function formatVisibleDeltaSummary(rows) {
  if (!Array.isArray(rows) || rows.length === 0) return "";
  const sign = (v) => (v > 0 ? `+${v}` : String(v));
  const fmtPair = (m) => (m ? `${m.base} -> ${m.cand} (${sign(m.delta)})` : "-");
  const lines = [
    "### Cảnh quan: sprite hiển thị trong cửa sổ camera (trung vị nền -> ứng viên, #2156)",
    "",
    "| Cặp | Bậc | CPU | Lượt | Sprite trong camera | Cảnh quan (`visualTrees`) | Tổng đối tượng | Tuổi trang lấy mẫu (ms) |",
    "|---|---|---|---|---|---|---|---|",
  ];
  for (const r of rows) {
    lines.push(
      `| \`${r.pair}\` | ${r.tier} | ${r.cpu} | ${r.runs.base} / ${r.runs.cand} | ${fmtPair(r.sprites)} | ${fmtPair(r.scenery)} | ${fmtPair(r.total)} | ${fmtPair(r.sampleStartMs)} |`,
    );
  }
  lines.push(
    "",
    "Số liệu chẩn đoán chuẩn bị cho L4 (draw call không bắt được việc thêm sprite cùng atlas). `Sprite` = `Image` + `Sprite` + `TileSprite` đang hiển thị cắt `cameras.main.worldView` (không tính HUD).",
  );
  return lines.join("\n") + "\n";
}
