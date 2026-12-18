/**
 * Đá 1x1 vẽ bằng Ô (lớp `decor`) thay vì `Image` (lát 3b của L4, #2141; `docs/THIET_KE_CANH_DA_DANG.md` mục 12, quyết định (T) của A 18/12). THUẦN (không Phaser / DOM).
 *
 * Vì sao: sprite đá xen theo `y` với đám đông (khác atlas) làm vỡ lô, draw call bậc Vừa của `hac_phong` / `am_suong` vượt trần +1 (đo 18/12: +3 / +2). Ô tilemap nằm trong MỘT lớp ô đã có
 * (lớp `decor`, độ sâu -9) nên không thêm lô nào. Điều kiện: khung 16 x 16 nằm ĐÚNG ô lưới của tileset (#2248: `x = margin + (16 + spacing) * col`, `y` cùng công thức theo hàng của ảnh đã nối),
 * khi đó `gid = firstgid + hàng * cột + col`, khớp công thức `to-canh-quan.mjs` (`col` / `row` của bảng khung, kiểm ở `readSheet`). Khung ngoài lưới, neo lạ, vật nhiều ô (đá tảng 2x2) giữ `Image`.
 *
 * Phaser lấy tổng số ô của tileset từ CỠ ẢNH (không đọc `tilecount` của `visual.json`: `Tileset.updateTileData`), và `putTileAt` không đi qua `sanitizeVisualMap`, nên `visual.json` KHÔNG phải đổi.
 */
import type { PlacedScenery, SceneryFrame } from "./scenery-types";

/** Cỡ ô nguồn của tileset (px). Bằng `VISUAL_TILE` ở `map-visual.ts`; chép lại để module này thuần và không kéo `map-visual` vào test. */
const CELL = 16;

/** Tileset đang vẽ lớp `decor` (từ `visual.json` đã kiểm) và cỡ ảnh texture thật. */
export interface TileGrid {
  firstgid: number;
  columns: number;
  /** Số hàng của tileset GỐC (`tilecount / columns` của `visual.json` = 28): hàng của tờ cảnh quan nối DƯỚI nó nên khung lưới phải ở hàng >= `baseRows` (A, #2261: dùng số hàng THẬT, đừng suy từ cỡ ảnh). */
  baseRows: number;
  margin: number;
  spacing: number;
  imageW: number;
  imageH: number;
}

/** Một ô đá cần ghi vào lớp `decor`: ô logic (x, y) (= ô nhìn, lưới 1:1), gid, lật ngang. */
export interface RockTile {
  x: number;
  y: number;
  gid: number;
  flip: boolean;
}

export interface RockPlan {
  /** Đá 1x1 trên lưới: ghi gid vào lớp `decor` (thay GID 622). */
  tiles: RockTile[];
  /** Phần còn lại: vẽ bằng `Image` như lát 3a. */
  images: PlacedScenery[];
}

/**
 * gid của ô lưới mà khung `rect` trùng khít, hoặc `null` (ngoài lưới / cỡ khác 16 x 16 / neo không phải giữa đáy / ngoài ảnh / ngoài dải `columns` / thuộc hàng của tileset GỐC, không phải của tờ cảnh quan).
 * Neo mặc định (giữa đáy: `ax` = 8, `ay` = 16) là điều kiện: khung neo lệch phải đứng lệch ô, ô tilemap thì không lệch được.
 */
export function gridGidOfFrame(rect: SceneryFrame, g: TileGrid): number | null {
  if (rect.w !== CELL || rect.h !== CELL) return null;
  if ((rect.ax ?? CELL / 2) !== CELL / 2 || (rect.ay ?? CELL) !== CELL) return null;
  const step = CELL + g.spacing;
  const cx = rect.x - g.margin;
  const cy = rect.y - g.margin;
  if (!Number.isInteger(cx) || !Number.isInteger(cy) || cx < 0 || cy < 0) return null;
  if (cx % step !== 0 || cy % step !== 0) return null;
  const col = cx / step;
  const row = cy / step;
  if (col >= g.columns) return null;
  // ô phải nằm TRỌN trong ảnh và trong số hàng Phaser tính từ cỡ ảnh (`floor((cao - 2 * lề + khe) / (16 + khe))`)
  if (rect.x + CELL > g.imageW || rect.y + CELL > g.imageH) return null;
  const rows = Math.floor((g.imageH - 2 * g.margin + g.spacing) / step);
  if (row < g.baseRows || row >= rows) return null;
  return g.firstgid + row * g.columns + col;
}

/**
 * Chia các cảnh chặn `rocks` (đã rải, đã kiểm phủ đúng số ô `T.Rock`) thành ô (đá 1x1 có khung trên lưới) và `Image` (còn lại). Thứ tự giữ nguyên trong mỗi nhóm.
 * Hợp của hai nhóm LUÔN là đúng `rocks` (không mất, không nhân đôi): phủ ô không đổi.
 */
export function planRocks(
  rocks: readonly PlacedScenery[],
  frames: ReadonlyMap<string, SceneryFrame>,
  grid: TileGrid | null,
): RockPlan {
  const tiles: RockTile[] = [];
  const images: PlacedScenery[] = [];
  for (const p of rocks) {
    let gid: number | null = null;
    if (grid && p.kind.w === 1 && p.kind.d === 1) {
      const name = p.kind.frames[p.variant] ?? p.kind.frames[0];
      const rect = name === undefined ? undefined : frames.get(name);
      if (rect) gid = gridGidOfFrame(rect, grid);
    }
    if (gid === null) images.push(p);
    else tiles.push({ x: p.x, y: p.y, gid, flip: p.flip });
  }
  return { tiles, images };
}
