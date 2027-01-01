/**
 * Đá 1x1 vẽ bằng Ô (lớp `decor`) thay vì `Image` (lát 3b của L4, #2141; `docs/THIET_KE_CANH_DA_DANG.md` mục 12, quyết định (T) của A 18/12). THUẦN (không Phaser / DOM).
 *
 * Vì sao: sprite đá xen theo `y` với đám đông (khác atlas) làm vỡ lô, draw call bậc Vừa của `hac_phong` / `am_suong` vượt trần +1 (đo 18/12: +3 / +2). Ô tilemap nằm trong MỘT lớp ô đã có
 * (lớp `decor`, độ sâu -9) nên không thêm lô nào. Điều kiện: khung 16 x 16 nằm ĐÚNG ô lưới của tileset (#2248: `x = margin + (16 + spacing) * col`, `y` cùng công thức theo hàng của ảnh đã nối),
 * khi đó `gid = firstgid + hàng * cột + col`, khớp công thức `to-canh-quan.mjs` (`col` / `row` của bảng khung, kiểm ở `readSheet`). Khung ngoài lưới, neo lạ, vật nhiều ô (đá tảng 2x2) giữ `Image`.
 *
 * Phaser lấy tổng số ô của tileset từ CỠ ẢNH (không đọc `tilecount` của `visual.json`: `Tileset.updateTileData`), và `putTileAt` không đi qua `sanitizeVisualMap`, nên `visual.json` KHÔNG phải đổi.
 */
import type { PlacedScenery, SceneryFrame, ScenerySet } from "./scenery-types";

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

/** Lưới ô của tileset `ts` (từ `visual.json`) với cỡ ảnh thật. */
export const tileGridOf = (
  ts: Pick<TileGrid, "firstgid" | "columns" | "margin" | "spacing"> & { tilecount: number },
  imageW: number,
  imageH: number,
): TileGrid => ({
  firstgid: ts.firstgid,
  columns: ts.columns,
  baseRows: Math.ceil(ts.tilecount / ts.columns),
  margin: ts.margin,
  spacing: ts.spacing,
  imageW,
  imageH,
});

/** Một ô cần ghi vào lớp `decor` (đá 1x1, thảm): ô logic (x, y) (= ô nhìn, lưới 1:1), gid, lật ngang. */
export interface GridTile {
  x: number;
  y: number;
  gid: number;
  flip: boolean;
  /** Dịch hình khỏi lưới (px của ảnh nguồn; ô vẫn thuộc đúng chỗ cũ). Không có = đứng đúng ô. */
  dx?: number;
  dy?: number;
}

/**
 * Thảm / khóm cỏ dịch xa nhất chừng này px ảnh nguồn mỗi trục (nhân 2 trong thế giới) = nửa ô: chỗ đứng trải ĐỀU khắp một ô nên nhịp lưới mất hẳn (dịch ít hơn thì hàng / cột vẫn lộ, #3106).
 * Dưới một ô: bộ vẽ lớp ô chỉ loại ô cách màn hình quá một ô.
 */
export const NUDGE_MAX = CELL / 2;
/** Hai khóm liền kề cách nhau ít nhất chừng này px ảnh nguồn thì mới không dính thành một cục (góp ý của B ở #3110). Đo trên bãi kín: 8 thì hết dính mà nhịp lưới chỉ ~0,09; từ 10 trở lên nhịp lưới lại lộ. */
export const NUDGE_GAP = 8;
/** Số lần rút lại chỗ đứng khi quá sát khóm đã đặt; hết lượt thì lấy chỗ thoáng nhất. */
const NUDGE_TRIES = 6;

/**
 * Dịch từng thảm / khóm cỏ khỏi tâm ô cho khỏi mọc thẳng hàng (mục 104 điểm 2). Tất định theo `roll`. `same(x, y, nx, ny)`: hai ô cùng loại đất; phía nào khác loại đất (nước, đường, ngoài bản đồ)
 * thì lật sang phía đối diện, cả hai phía đều không được mới đứng yên ở trục đó, nên cỏ không trôi xuống nước hay ra đường. CHỈ hình: ô logic không đổi, đá KHÔNG được đưa vào đây (hình phải khớp chỗ chặn).
 */
export function nudgeTiles(
  tiles: readonly GridTile[],
  same: (x: number, y: number, nx: number, ny: number) => boolean,
  roll: (x: number, y: number, salt: number) => number,
): GridTile[] {
  // -8..7: đúng 16 chỗ cách đều nhau, không chỗ nào trùng chỗ của ô bên
  const pick = (r: number) => Math.min(CELL - 1, Math.floor(r * CELL)) - NUDGE_MAX;
  /** Chỗ khóm đã đặt theo ô, viền một ô quanh vùng: 0 = trống, còn lại `(dx + 16) * 64 + dy + 16`. Mảng phẳng: chạy một lần lúc vào bản đồ, vài nghìn khóm. */
  let rong = 0;
  let cao = 0;
  for (const t of tiles) {
    rong = Math.max(rong, t.x);
    cao = Math.max(cao, t.y);
  }
  const W = rong + 3;
  const dat = new Uint16Array(W * (cao + 3));
  return tiles.map((t) => {
    const { x, y } = t;
    // hình dịch dưới một ô chỉ chạm ô bên ngang, bên dọc và ô chéo cùng phía
    const fits = (i: number, j: number) => {
      const sx = Math.sign(i);
      const sy = Math.sign(j);
      return (
        (sx === 0 || same(x, y, x + sx, y)) &&
        (sy === 0 || same(x, y, x, y + sy)) &&
        (sx === 0 || sy === 0 || same(x, y, x + sx, y + sy))
      );
    };
    const cho = (lan: number): readonly [number, number] => {
      const dx = pick(roll(x, y, 1 + lan * 2));
      const dy = pick(roll(x, y, 2 + lan * 2));
      if (fits(dx, dy)) return [dx, dy];
      const tries = [
        [-dx, dy],
        [dx, -dy],
        [-dx, -dy],
        [dx, 0],
        [-dx, 0],
        [0, dy],
        [0, -dy],
      ] as const;
      return tries.find(([a, b]) => fits(a, b)) ?? [0, 0];
    };
    const o = (y + 1) * W + x + 1;
    /** Bình phương khoảng cách tới khóm gần nhất đã đặt ở tám ô quanh. */
    const thoang = (c: readonly [number, number]) => {
      let d = Infinity;
      for (let v = -1; v <= 1; v++)
        for (let u = -1; u <= 1; u++) {
          const k = dat[o + v * W + u]!;
          if (k === 0) continue;
          const a = u * CELL + (k >> 6) - 16 - c[0];
          const b = v * CELL + (k & 63) - 16 - c[1];
          d = Math.min(d, a * a + b * b);
        }
      return d;
    };
    let tot = cho(0);
    let xa = thoang(tot);
    for (let lan = 1; lan < NUDGE_TRIES && xa < NUDGE_GAP * NUDGE_GAP; lan++) {
      const c = cho(lan);
      const d = thoang(c);
      if (d > xa) [tot, xa] = [c, d];
    }
    const [i, j] = tot;
    dat[o] = (i + 16) * 64 + j + 16;
    return { ...t, dx: i || 0, dy: j || 0 }; // `|| 0`: bỏ -0
  });
}

export interface RockPlan {
  /** Ô của đá vẽ bằng ô: đá 1x1 (1 ô) và đá nhiều ô qua `cells` (mỗi ô khuôn một phần tử); ghi gid vào lớp `decor` (thay GID 622). */
  tiles: GridTile[];
  /** Số VẬT đá vẽ bằng ô (không phải số ô: đá tảng 2x2 là một vật bốn ô). */
  tiledRocks: number;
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

/** gid của ô lưới thứ `c` (`hàng * cột + cột` của ảnh đã nối), hoặc `null` (không nguyên / âm / ô không trọn trong ảnh / hàng của tileset gốc / quá số hàng Phaser tính từ cỡ ảnh). */
function gidOfGridIndex(c: unknown, g: TileGrid): number | null {
  if (typeof c !== "number" || !Number.isInteger(c) || c < 0) return null;
  const col = c % g.columns;
  const row = Math.floor(c / g.columns);
  const step = CELL + g.spacing;
  if (g.margin + step * col + CELL > g.imageW || g.margin + step * row + CELL > g.imageH)
    return null;
  const rows = Math.floor((g.imageH - 2 * g.margin + g.spacing) / step);
  if (row < g.baseRows || row >= rows) return null;
  return g.firstgid + c;
}

/**
 * Ô của một vật CHẶN nhiều ô (đá tảng 2x2) vẽ bằng ô, hoặc `null` (giữ `Image`). Điều kiện (quy tắc "Ô hay Image", A 18/12): khung có `cells` đúng (rộng / 16) x (cao / 16), khung phủ ĐÚNG khuôn chân
 * (rộng / 16 = `kind.w`, cao / 16 = `kind.d`: không ô nào ngoài khuôn chân), neo mặc định giữa đáy, và MỌI ô khuôn chân là ô chặn (`isBlocked`): lớp `decor` nằm DƯỚI thực thể nên vật cao mà ô
 * che không chặn phải xếp theo `y`. Lật ngang đảo thứ tự cột trong khuôn VÀ lật từng ô (Phaser lật nội dung trong ô).
 */
function multiCellTiles(
  p: PlacedScenery,
  rect: SceneryFrame,
  g: TileGrid,
  isBlocked: ((x: number, y: number) => boolean) | undefined,
): GridTile[] | null {
  const cells = rect.cells;
  if (!isBlocked || !Array.isArray(cells)) return null;
  if (rect.w % CELL !== 0 || rect.h % CELL !== 0) return null;
  const nx = rect.w / CELL;
  const ny = rect.h / CELL;
  if (nx !== p.kind.w || ny !== p.kind.d || cells.length !== nx * ny) return null;
  if ((rect.ax ?? rect.w / 2) !== rect.w / 2 || (rect.ay ?? rect.h) !== rect.h) return null;
  const out: GridTile[] = [];
  for (let j = 0; j < ny; j++)
    for (let i = 0; i < nx; i++) {
      if (!isBlocked(p.x + i, p.y + j)) return null;
      const gid = gidOfGridIndex(cells[j * nx + i], g);
      if (gid === null) return null;
      out.push({ x: p.x + (p.flip ? nx - 1 - i : i), y: p.y + j, gid, flip: p.flip });
    }
  return out;
}

/**
 * Chia các cảnh chặn `rocks` (đã rải, đã kiểm phủ đúng số ô `T.Rock`) thành ô (đá 1x1 có khung trên lưới; đá nhiều ô có `cells`, xem `multiCellTiles`) và `Image` (còn lại). Thứ tự giữ nguyên trong mỗi
 * nhóm. Hợp của hai nhóm LUÔN là đúng `rocks` (không mất, không nhân đôi): phủ ô không đổi. `isBlocked(x, y)`: ô logic chặn; không truyền thì đá nhiều ô luôn là `Image`.
 */
export function planRocks(
  rocks: readonly PlacedScenery[],
  frames: ReadonlyMap<string, SceneryFrame>,
  grid: TileGrid | null,
  isBlocked?: (x: number, y: number) => boolean,
): RockPlan {
  const tiles: GridTile[] = [];
  const images: PlacedScenery[] = [];
  let tiledRocks = 0;
  for (const p of rocks) {
    let mine: GridTile[] | null = null;
    if (grid) {
      const name = p.kind.frames[p.variant] ?? p.kind.frames[0];
      const rect = name === undefined ? undefined : frames.get(name);
      if (rect) {
        if (p.kind.w === 1 && p.kind.d === 1) {
          const gid = gridGidOfFrame(rect, grid);
          if (gid !== null) mine = [{ x: p.x, y: p.y, gid, flip: p.flip }];
        } else mine = multiCellTiles(p, rect, grid, isBlocked);
      }
    }
    if (mine === null) images.push(p);
    else {
      tiledRocks++;
      for (const t of mine) tiles.push(t);
    }
  }
  return { tiles, tiledRocks, images };
}

/**
 * MỌI vật đã rải thành `Image` (mỗi phần tử đúng một sprite), theo thứ tự dựng: cây, đá không vẽ được bằng ô (`RockPlan.images`), cảnh đặt tự do.
 * `WorldScene` dựng sprite từ đúng danh sách này và luật V7 đếm độ dài của nó (A chốt ở #3710), nên số đếm không lệch với trò chơi.
 */
export function spriteObjects(set: ScenerySet, rockImages: readonly PlacedScenery[]) {
  return [
    ...set.objects.filter((p) => p.kind.group === "cay"),
    ...rockImages,
    ...set.floor.filter((p) => p.kind.free === true),
  ];
}

export interface FloorPlan {
  /** Thảm vẽ bằng ô, theo thứ tự đầu vào. */
  tiles: GridTile[];
  /** Thảm bị bỏ vì ô nguồn của lớp `decor` ĐÃ có gì (cỏ cao GID 623, đá, thân cây) hoặc đã có thảm khác ở đúng ô đó: không đè. */
  occupied: number;
  /** Thảm bị bỏ vì khung không nằm trên lưới tileset / chân không phải 1x1 / thiếu khung / không có lưới: không vẽ được bằng ô, và không có đường `Image` cho thảm (giữ nền trống). */
  undrawable: number;
}

/**
 * Chọn các thảm (`items`: vật KHÔNG chặn nhóm `tham`) vẽ được bằng ô (lát 3b-2). Thảm là vật sát đất, một ô, nên không vi phạm quy tắc "Ô hay Image" (không cao hơn mặt đất).
 * `isEmpty(x, y)` = ô nguồn của lớp `decor` (dữ liệu `visual.json`, không phải lớp đang vẽ) còn TRỐNG (GID 0): thảm KHÔNG đè cỏ cao / đá / cây (`docs/THIET_KE_CANH_DA_DANG.md` mục 2.1),
 * và không hai thảm chung một ô. Hợp `tiles + occupied + undrawable` luôn bằng đúng `items.length` (không mất, không nhân đôi).
 */
export function planFloorTiles(
  items: readonly PlacedScenery[],
  frames: ReadonlyMap<string, SceneryFrame>,
  grid: TileGrid | null,
  isEmpty: (x: number, y: number) => boolean,
): FloorPlan {
  const tiles: GridTile[] = [];
  let occupied = 0;
  let undrawable = 0;
  const taken = new Set<number>();
  for (const p of items) {
    let gid: number | null = null;
    if (grid && p.kind.w === 1 && p.kind.d === 1) {
      const name = p.kind.frames[p.variant] ?? p.kind.frames[0];
      const rect = name === undefined ? undefined : frames.get(name);
      if (rect) gid = gridGidOfFrame(rect, grid);
    }
    if (gid === null) {
      undrawable++;
      continue;
    }
    const key = p.y * 65536 + p.x; // bản đồ <= 4096 ô mỗi cạnh
    if (taken.has(key) || !isEmpty(p.x, p.y)) {
      occupied++;
      continue;
    }
    taken.add(key);
    tiles.push({ x: p.x, y: p.y, gid, flip: p.flip });
  }
  return { tiles, occupied, undrawable };
}

/**
 * Khóm thay bụi cỏ cao mặc định (mục 96): mỗi ô cỏ cao (`isTall`) một khóm băm theo toạ độ, không trùng khóm của ô bên trái / bên trên. CHỈ đổi hình: ô logic vẫn là cỏ cao.
 * Rỗng khi thiếu lưới hoặc có khung nào không nằm trên lưới tileset (giữ bụi mặc định cho CẢ bản đồ, không lẫn hai kiểu).
 */
export function planTallTiles(
  names: readonly string[] | undefined,
  frames: ReadonlyMap<string, SceneryFrame>,
  grid: TileGrid | null,
  w: number,
  h: number,
  isTall: (x: number, y: number) => boolean,
  roll: (x: number, y: number) => number,
  noFlip = false,
): GridTile[] {
  if (!names || names.length === 0 || !grid) return [];
  const gids: number[] = [];
  for (const nm of names) {
    const rect = frames.get(nm);
    const gid = rect ? gridGidOfFrame(rect, grid) : null;
    if (gid === null) return [];
    gids.push(gid);
  }
  const out: GridTile[] = [];
  const up = new Int16Array(w).fill(-1);
  for (let y = 0; y < h; y++) {
    let left = -1;
    for (let x = 0; x < w; x++) {
      if (!isTall(x, y)) {
        left = up[x] = -1;
        continue;
      }
      const r = roll(x, y);
      let k = Math.min(gids.length - 1, Math.floor(r * gids.length));
      for (let i = 0; i < 2 && gids.length > 2 && (k === left || k === up[x]); i++)
        k = (k + 1) % gids.length;
      left = up[x] = k;
      out.push({ x, y, gid: gids[k]!, flip: !noFlip && Math.floor(r * 1000) % 2 === 1 });
    }
  }
  return out;
}
