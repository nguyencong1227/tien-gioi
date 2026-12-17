/**
 * MỜ KHI CHE NGƯỜI (L3 của #2146, `docs/THIET_KE_CANH_DA_DANG.md` mục 5; D8 của A, #2155). Vật chặn cao đứng TRƯỚC thực thể (độ sâu `y` lớn hơn) che nó theo xếp lớp `y`: cây hiện nay cao 2 ô nên chỉ che ~1 ô,
 * nhưng cổ thụ cao 5-8 ô che kín người, quái, mục tiêu đứng sau 4-7 ô: quái tấn công từ chỗ người chơi không thấy là mất thông tin chơi, không chỉ thẩm mỹ. Nên vật che hạ `alpha` khi có thực thể CẦN THẤY nằm sau nó.
 *
 * THUẦN (không Phaser): hình học `occludes`, lưới thô `OccluderGrid` (truy vấn chỉ vài ô quanh thực thể, không quét cả bản đồ) và `OcclusionFader` (trạng thái alpha từng vật che; chỉ các vật ĐANG mờ hoặc vừa bị che nằm
 * trong tập hoạt động nên chi phí mỗi khung tỉ lệ với số vật đang mờ + số thực thể, không với số vật che). Cảnh cấp "đối tượng cần thấy" (người chơi của mình, mục tiêu khoá, MỌI quái sống; KHÔNG người chơi khác:
 * đông người sẽ nháy) và nhận callback đặt `alpha` lên sprite.
 */

/** Một vật che (sprite cao): giữa đáy (gốc), rộng và cao hiển thị, đều px thế giới. */
export interface Occluder {
  x: number;
  baseY: number;
  w: number;
  h: number;
}

/** Một thực thể có thể bị che: giữa chân (px) và cỡ hình phủ phía trên chân (rộng x cao). */
export interface OccSubject {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** Tán cây hình tròn, góc khung trống: thu mỗi bên chừng này bề rộng khi so với hình chữ nhật của vật che (đỡ mờ oan khi thực thể chỉ chạm góc trống). */
export const OCCLUDER_INSET = 0.12;
/** Cỡ ô lưới thô (px): 4x4 ô logic (D8 của A). */
export const OCCLUDER_CELL_PX = 128;
/** Alpha khi bị che, và SÀN tuyệt đối (A: không bao giờ mờ dưới 0,35). */
export const FADE_ALPHA = 0.45;
export const FADE_FLOOR = 0.35;
/** Giữ mờ tối thiểu (ms) sau lần cuối thấy thực thể nằm sau, trước khi trả alpha 1 (A: >= 400 ms, chống nháy khi đi sát mép tán). */
export const FADE_HOLD_MS = 400;
/** Thời gian mờ đi / sáng lại (ms) khi KHÔNG giảm chuyển động. */
export const FADE_OUT_MS = 150;
export const FADE_IN_MS = 250;

/**
 * Thực thể `s` có bị vật che `o` che không: `s` đứng SAU `o` (độ sâu `y` nhỏ hơn gốc của `o`) và hình phủ của `s` giao hình chữ nhật của `o` (thu hai bên `OCCLUDER_INSET`).
 */
export function occludes(o: Occluder, s: OccSubject): boolean {
  if (!(s.y < o.baseY)) return false; // đứng trước hoặc ngang gốc: vẽ SAU vật che, không bị che
  const inset = o.w * OCCLUDER_INSET;
  const ox0 = o.x - o.w / 2 + inset;
  const ox1 = o.x + o.w / 2 - inset;
  const oy0 = o.baseY - o.h;
  const sx0 = s.x - s.w / 2;
  const sx1 = s.x + s.w / 2;
  const sy0 = s.y - s.h;
  return sx0 < ox1 && ox0 < sx1 && sy0 < o.baseY && oy0 < s.y;
}

/**
 * Lưới thô cố định (ô `cellPx`): mỗi vật che nằm trong MỌI ô mà hình chữ nhật của nó phủ. `query` trả chỉ số các vật che trong vùng, KHÔNG trùng, không cấp phát (ghi vào `out`, trả số phần tử).
 */
export class OccluderGrid {
  private readonly cells = new Map<number, number[]>();
  private readonly seen: Int32Array;
  private stamp = 0;
  private readonly stride: number;

  constructor(
    private readonly occluders: readonly Occluder[],
    private readonly cellPx = OCCLUDER_CELL_PX,
    /** Bề ngang thế giới (px): chỉ để chọn `stride` đủ rộng cho khoá ô. */
    worldW = 1 << 16,
  ) {
    this.stride = Math.ceil(worldW / cellPx) + 4;
    this.seen = new Int32Array(occluders.length);
    occluders.forEach((o, i) => {
      const x0 = Math.floor((o.x - o.w / 2) / cellPx);
      const x1 = Math.floor((o.x + o.w / 2) / cellPx);
      const y0 = Math.floor((o.baseY - o.h) / cellPx);
      const y1 = Math.floor(o.baseY / cellPx);
      for (let cy = y0; cy <= y1; cy++)
        for (let cx = x0; cx <= x1; cx++) {
          const k = cy * this.stride + cx;
          const list = this.cells.get(k);
          if (list) list.push(i);
          else this.cells.set(k, [i]);
        }
    });
  }

  get size(): number {
    return this.occluders.length;
  }

  /** Ghi vào `out` chỉ số các vật che có thể chạm vùng chữ nhật [x0, x1] x [y0, y1] (px); trả số phần tử. `out` đủ lớn (>= `size`) hoặc bị cắt ở độ dài của nó. */
  query(x0: number, y0: number, x1: number, y1: number, out: Int32Array): number {
    this.stamp++;
    let n = 0;
    const cx0 = Math.floor(x0 / this.cellPx);
    const cx1 = Math.floor(x1 / this.cellPx);
    const cy0 = Math.floor(y0 / this.cellPx);
    const cy1 = Math.floor(y1 / this.cellPx);
    for (let cy = cy0; cy <= cy1; cy++)
      for (let cx = cx0; cx <= cx1; cx++) {
        const list = this.cells.get(cy * this.stride + cx);
        if (!list) continue;
        for (const i of list) {
          if (this.seen[i] === this.stamp) continue;
          this.seen[i] = this.stamp;
          if (n < out.length) out[n++] = i;
        }
      }
    return n;
  }
}

export interface FaderOptions {
  fadeAlpha?: number;
  holdMs?: number;
  fadeOutMs?: number;
  fadeInMs?: number;
}

/**
 * Trạng thái mờ của từng vật che. Mỗi khung `update`: mọi thực thể cần thấy đánh dấu các vật che nó (`behindAt = now`); vật đang trong tập hoạt động tiến `alpha` về đích
 * (`fadeAlpha` khi còn trong `holdMs` kể từ lần cuối bị che, ngược lại 1). Giảm chuyển động: đổi tức thì. `apply(i, alpha)` chỉ được gọi khi alpha ĐỔI.
 */
export class OcclusionFader {
  /** Float64 (không Float32): đích 0,45 là số thực kép, lưu float32 làm `next !== cur` luôn đúng và `apply` bị gọi lại MỖI khung. */
  private readonly alpha: Float64Array;
  private readonly behindAt: Float64Array;
  private readonly active = new Set<number>();
  private readonly cand: Int32Array;
  private readonly fadeAlpha: number;
  private readonly holdMs: number;
  private readonly fadeOutMs: number;
  private readonly fadeInMs: number;

  constructor(
    private readonly occluders: readonly Occluder[],
    private readonly grid: OccluderGrid,
    private readonly apply: (index: number, alpha: number) => void,
    opts: FaderOptions = {},
  ) {
    this.alpha = new Float64Array(occluders.length).fill(1);
    this.behindAt = new Float64Array(occluders.length).fill(Number.NEGATIVE_INFINITY);
    this.cand = new Int32Array(occluders.length);
    // SÀN: dù cấu hình thế nào cũng không mờ dưới `FADE_FLOOR`; số hỏng (NaN, > 1) về mặc định
    const fa = opts.fadeAlpha;
    this.fadeAlpha =
      fa !== undefined && Number.isFinite(fa) && fa <= 1 ? Math.max(FADE_FLOOR, fa) : FADE_ALPHA;
    this.holdMs =
      opts.holdMs !== undefined && Number.isFinite(opts.holdMs) && opts.holdMs >= 0
        ? opts.holdMs
        : FADE_HOLD_MS;
    this.fadeOutMs =
      opts.fadeOutMs !== undefined && opts.fadeOutMs > 0 ? opts.fadeOutMs : FADE_OUT_MS;
    this.fadeInMs = opts.fadeInMs !== undefined && opts.fadeInMs > 0 ? opts.fadeInMs : FADE_IN_MS;
  }

  /** Số vật che đang trong tập hoạt động (đang mờ hoặc đang chờ sáng lại). */
  get activeCount(): number {
    return this.active.size;
  }

  alphaOf(i: number): number {
    return this.alpha[i] ?? 1;
  }

  /** Một khung: `subjects[0..count)` là các thực thể cần thấy; `dtMs` thời gian khung (kẹp 0..100); `reduced` = giảm chuyển động. */
  update(
    now: number,
    dtMs: number,
    subjects: readonly OccSubject[],
    count: number,
    reduced: boolean,
  ): void {
    for (let k = 0; k < count; k++) {
      const s = subjects[k]!;
      const n = this.grid.query(s.x - s.w / 2, s.y - s.h, s.x + s.w / 2, s.y, this.cand);
      for (let c = 0; c < n; c++) {
        const i = this.cand[c]!;
        if (occludes(this.occluders[i]!, s)) {
          this.behindAt[i] = now;
          this.active.add(i);
        }
      }
    }
    if (this.active.size === 0) return;
    const dt = dtMs > 0 ? Math.min(dtMs, 100) : 0;
    const drop = 1 - this.fadeAlpha;
    for (const i of this.active) {
      const holding = now - this.behindAt[i]! < this.holdMs;
      const target = holding ? this.fadeAlpha : 1;
      const cur = this.alpha[i]!;
      let next: number;
      if (reduced) next = target;
      else if (target < cur) next = Math.max(target, cur - (drop * dt) / this.fadeOutMs);
      else next = Math.min(target, cur + (drop * dt) / this.fadeInMs);
      if (next > 0.999) next = 1;
      if (next !== cur) {
        this.alpha[i] = next;
        this.apply(i, next);
      }
      if (next === 1 && !holding) this.active.delete(i);
    }
  }

  /** Đặt lại alpha HIỆN TẠI lên mọi vật che đang hoạt động (sau khi một tween bên ngoài, vd làm mờ chuyển bản đồ, đã ghi đè alpha của sprite). */
  reapply(): void {
    for (const i of this.active) this.apply(i, this.alpha[i]!);
  }

  /** Trả mọi vật che về alpha 1 và dọn tập hoạt động (đổi bản đồ / tắt tính năng). */
  reset(): void {
    for (const i of this.active)
      if (this.alpha[i] !== 1) {
        this.alpha[i] = 1;
        this.apply(i, 1);
      }
    this.active.clear();
  }
}

/** Ngưỡng cao (số ô logic) để một sprite thành vật che: mặc định 3 (D4 của A: mờ là điều kiện trước vật cao >= 3); `?occ=N` (2..8) hạ ngưỡng để kiểm thử với cây có sẵn; `?occ=0` tắt. */
export const OCCLUDER_MIN_TILES = 3;
export function occluderMinTiles(search: string): number | null {
  try {
    const v = new URLSearchParams(search).get("occ");
    if (v === null) return OCCLUDER_MIN_TILES;
    if (v === "0") return null;
    const n = Number(v);
    return Number.isInteger(n) && n >= 2 && n <= 8 ? n : OCCLUDER_MIN_TILES;
  } catch {
    return OCCLUDER_MIN_TILES;
  }
}
