// Cửa sổ mảnh của tilemap CẮT MẢNH (bản thử; `docs/DO_TILEMAP_BAN_DO_LON.md` mục 3, A đồng ý hướng pool ngày 01/01/2027): bản đồ rất lớn (> 192x168 ô) chỉ giữ 3x3 mảnh 64x64 ô quanh camera
// thay vì dựng cả bản đồ (384x336 x 3 lớp = 387 nghìn đối tượng `Tile`, ~68 MB heap). Phần THUẦN (không Phaser): luật bật, chọn mảnh cần, chia lại chỗ, ngân sách mỗi khung.
// MẶC ĐỊNH TẮT: chỉ `?tilepool=1` VÀ bản đồ lớn hơn ngưỡng mới dùng; bản đồ nhỏ giữ nguyên đường cũ (dựng cả bản đồ).

/** Cạnh một mảnh (ô). 64 ô = 2048 px: khung nhìn 1280x720 chưa bao giờ trải quá hai mảnh mỗi chiều. */
export const POOL_CHUNK = 64;
/** Số mảnh mỗi chiều của cửa sổ (ba: mảnh chứa camera + một vành mảnh mỗi phía để vẽ sẵn trước khi tới). */
export const POOL_SPAN = 3;
/** Ngưỡng: chỉ bản đồ có NHIỀU HƠN chừng này ô mới có thể dùng pool (192x168 = Hàn Giao Lĩnh, đo ~17,7 MB, vẫn dựng cả bản đồ). */
export const POOL_MIN_CELLS = 192 * 168;
/** Ngân sách ghi ô mỗi khung (ms): khi mọi mảnh đang nhìn thấy đã có / khi còn thiếu mảnh đang nhìn thấy. */
export const POOL_BUDGET_MS = 2;
export const POOL_BUDGET_URGENT_MS = 8;

/** Bản đồ có dùng pool không: `?tilepool=1` (tường minh, mặc định TẮT) VÀ bản đồ lớn hơn ngưỡng. */
export function tilePoolWanted(search: string, w: number, h: number): boolean {
  return new URLSearchParams(search).get("tilepool") === "1" && w * h > POOL_MIN_CELLS;
}

export interface Chunk {
  cx: number;
  cy: number;
}

const clamp = (v: number, lo: number, hi: number): number => Math.max(lo, Math.min(hi, v));

/** Số mảnh mỗi chiều của bản đồ `w x h` ô. */
export function chunkGrid(
  w: number,
  h: number,
  chunk = POOL_CHUNK,
): { cols: number; rows: number } {
  return { cols: Math.ceil(w / chunk), rows: Math.ceil(h / chunk) };
}

/**
 * Các mảnh cần có khi camera nhìn tâm (`px`, `py`: px thế giới). Cửa sổ `span x span` mảnh quanh mảnh chứa tâm; ở mép bản đồ thì dịch vào trong để vẫn đủ `span` mảnh (bản đồ ít mảnh hơn thì
 * lấy hết). Xếp gần tâm trước: việc ghi mảnh gần được làm trước.
 */
export function wantedChunks(
  px: number,
  py: number,
  cols: number,
  rows: number,
  tile = 32,
  chunk = POOL_CHUNK,
  span = POOL_SPAN,
): Chunk[] {
  const size = chunk * tile;
  const ccx = clamp(Math.floor(px / size), 0, cols - 1);
  const ccy = clamp(Math.floor(py / size), 0, rows - 1);
  const x0 = clamp(ccx - Math.floor(span / 2), 0, Math.max(0, cols - span));
  const y0 = clamp(ccy - Math.floor(span / 2), 0, Math.max(0, rows - span));
  const out: Chunk[] = [];
  for (let cy = y0; cy < Math.min(rows, y0 + span); cy++)
    for (let cx = x0; cx < Math.min(cols, x0 + span); cx++) out.push({ cx, cy });
  return out.sort(
    (a, b) => (a.cx - ccx) ** 2 + (a.cy - ccy) ** 2 - ((b.cx - ccx) ** 2 + (b.cy - ccy) ** 2),
  );
}

export interface SlotMove {
  slot: number;
  to: Chunk;
}

const same = (a: Chunk | null, b: Chunk): boolean => !!a && a.cx === b.cx && a.cy === b.cy;

/**
 * Chia lại chỗ: chỗ nào đang giữ một mảnh VẪN cần thì giữ nguyên (không ghi lại); mảnh cần mà chưa có thì nhận một chỗ đang rảnh hoặc đang giữ mảnh không còn cần, theo thứ tự `wanted`
 * (gần tâm trước). `held[i]` = mảnh chỗ `i` đang giữ (`null` = trống). Không đổi `held`.
 */
export function assignSlots(held: readonly (Chunk | null)[], wanted: readonly Chunk[]): SlotMove[] {
  const keep = new Set<number>();
  for (const w of wanted) {
    const i = held.findIndex((h, idx) => same(h, w) && !keep.has(idx));
    if (i >= 0) keep.add(i);
  }
  const free: number[] = [];
  held.forEach((_, i) => {
    if (!keep.has(i)) free.push(i);
  });
  const moves: SlotMove[] = [];
  for (const w of wanted) {
    if (held.some((h) => same(h, w))) continue;
    const slot = free.shift();
    if (slot === undefined) break; // không đủ chỗ (wanted nhiều hơn số chỗ): bỏ phần xa nhất
    moves.push({ slot, to: w });
  }
  return moves;
}

/** Mảnh `c` có giao với khung nhìn (px thế giới) không. */
export function chunkInView(
  c: Chunk,
  view: { x: number; y: number; width: number; height: number },
  tile = 32,
  chunk = POOL_CHUNK,
): boolean {
  const size = chunk * tile;
  return (
    c.cx * size < view.x + view.width &&
    (c.cx + 1) * size > view.x &&
    c.cy * size < view.y + view.height &&
    (c.cy + 1) * size > view.y
  );
}
