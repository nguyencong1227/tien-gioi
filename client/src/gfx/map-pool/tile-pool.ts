// LỚP Ô CẮT MẢNH bằng POOL (bản thử, MẶC ĐỊNH TẮT; `docs/DO_TILEMAP_BAN_DO_LON.md` mục 2.3 và 3): thay cho MỘT `TilemapLayer` phủ cả bản đồ (mỗi ô một đối tượng `Tile`), giữ đúng `span x span`
// lớp nhỏ `chunk x chunk` ô trong MỘT tilemap trống dùng chung MỘT tileset, lớp KHÔNG bao giờ bị gỡ (Phaser 3.90.0: `destroyLayer` một lớp của tilemap chung làm `layers` về 0): cuộn = dời vị trí lớp
// và ghi lại chỉ số ô từ dữ liệu cả bản đồ, chia ra nhiều khung theo ngân sách. Heap cố định ~20 MB cho ba lớp bất kể cỡ bản đồ (384x336 dựng cả bản đồ: ~68 MB).
//
// Mặt ngoài giống phần của `TilemapLayer` mà cảnh đang dùng trên `visualLayers`: `putTileAt` / `removeTileAt` theo TOẠ ĐỘ TOÀN BẢN ĐỒ (ghi xuống dữ liệu, nên mảnh nạp lại sau vẫn có), tile trả về nhận
// `setFlip` / `pixelX` / `pixelY` (lưu riêng từng ô và áp lại khi nạp lại mảnh), `alpha` đọc / ghi được (tween của cảnh), `setAlpha` / `setDepth` / `setScale`, `destroy`.
// Khác `TilemapLayer`: `getTileAt` / `forEachTile` chỉ thấy ô của mảnh đang nạp (toạ độ địa phương của mảnh với `forEachTile`).
import type Phaser from "phaser";
import {
  POOL_BUDGET_MS,
  POOL_BUDGET_URGENT_MS,
  POOL_CHUNK,
  POOL_SPAN,
  assignSlots,
  chunkGrid,
  chunkInView,
  wantedChunks,
  type Chunk,
  type SlotMove,
} from "./tile-window";

export interface PoolTileset {
  /** Khoá texture của tờ ô. */
  key: string;
  margin: number;
  spacing: number;
  firstgid: number;
}

export interface PoolOptions {
  /** Cạnh ô logic (px thế giới), mặc định 32. */
  tile?: number;
  /** Cạnh ô nguồn (px), mặc định 16: lớp phóng `tile / vtile` lần. */
  vtile?: number;
  depth: number;
  chunk?: number;
  span?: number;
  /** Đồng hồ (ms); test thay bản giả. */
  now?: () => number;
}

/** Phần của một ô mà cảnh chỉnh sau `putTileAt` (đá / thảm lật, dịch lệch khỏi lưới). */
export interface PoolTile {
  readonly x: number;
  readonly y: number;
  readonly baseWidth: number;
  readonly baseHeight: number;
  pixelX: number;
  pixelY: number;
  setFlip(x: boolean, y?: boolean): PoolTile;
}

interface Extras {
  dx: number;
  dy: number;
  flip: boolean;
}

interface Slot {
  layer: Phaser.Tilemaps.TilemapLayer;
  /** Ô (chỉ số địa phương) đã áp chỉnh riêng: phải trả về mặc định trước khi nạp mảnh khác. */
  dirty: number[];
}

export class TilePoolLayer {
  readonly width: number;
  readonly height: number;
  private readonly data: Uint16Array;
  private readonly tm: Phaser.Tilemaps.Tilemap;
  private readonly slots: Slot[] = [];
  private readonly held: (Chunk | null)[] = [];
  private readonly extras = new Map<number, Extras>();
  private readonly tile: number;
  private readonly vtile: number;
  private readonly chunk: number;
  private readonly span: number;
  private readonly cols: number;
  private readonly rows: number;
  private readonly now: () => number;
  private _alpha = 1;
  private _depth: number;
  private _scale: number;
  private dead = false;
  /** Đếm cho test / đo: số mảnh đã ghi, số lần ghi ô. */
  fills = 0;

  constructor(
    scene: Phaser.Scene,
    ts: PoolTileset,
    data: Uint16Array,
    width: number,
    height: number,
    opts: PoolOptions,
  ) {
    this.width = width;
    this.height = height;
    this.data = data.slice(); // bản riêng: cảnh ghi thêm (đá, thảm, đảo bay) không đổi dữ liệu gốc của bản đồ
    this.tile = opts.tile ?? 32;
    this.vtile = opts.vtile ?? 16;
    this.chunk = opts.chunk ?? POOL_CHUNK;
    this.span = opts.span ?? POOL_SPAN;
    this.now = opts.now ?? (() => performance.now());
    this._depth = opts.depth;
    this._scale = this.tile / this.vtile;
    ({ cols: this.cols, rows: this.rows } = chunkGrid(width, height, this.chunk));
    this.tm = scene.make.tilemap({
      tileWidth: this.vtile,
      tileHeight: this.vtile,
      width: this.chunk,
      height: this.chunk,
    });
    const set = this.tm.addTilesetImage(
      "world",
      ts.key,
      this.vtile,
      this.vtile,
      ts.margin,
      ts.spacing,
      ts.firstgid,
    );
    if (!set) throw new Error("TilePoolLayer: không dựng được tileset");
    const n = Math.min(this.span, this.cols) * Math.min(this.span, this.rows);
    for (let i = 0; i < n; i++) {
      const layer = this.tm.createBlankLayer(
        `pool${i}`,
        set,
        0,
        0,
        this.chunk,
        this.chunk,
        this.vtile,
        this.vtile,
      );
      if (!layer) throw new Error("TilePoolLayer: không dựng được lớp");
      layer.setScale(this._scale).setDepth(this._depth).setVisible(false);
      this.slots.push({ layer, dirty: [] });
      this.held.push(null);
    }
  }

  /* ---------- cuộn ---------- */

  /**
   * Mỗi khung: chọn mảnh cần theo tâm khung nhìn, ghi dần các mảnh còn thiếu trong ngân sách (mảnh đang nhìn thấy trước; còn thiếu mảnh đang nhìn thấy thì ngân sách lớn hơn, nhưng luôn
   * ghi ÍT NHẤT một mảnh khi còn việc). `scale` chia ngân sách khi nhiều lớp cùng chạy (cảnh dùng 1/3: ba lớp chung MỘT ngân sách). Trả số mảnh còn chờ sau khung này.
   */
  step(view: { x: number; y: number; width: number; height: number }, scale = 1): number {
    if (this.dead) return 0;
    const wanted = wantedChunks(
      view.x + view.width / 2,
      view.y + view.height / 2,
      this.cols,
      this.rows,
      this.tile,
      this.chunk,
      this.span,
    );
    const moves = assignSlots(this.held, wanted);
    if (moves.length === 0) return 0;
    const seen = (m: SlotMove) => chunkInView(m.to, view, this.tile, this.chunk);
    // mảnh đang nhìn thấy trước; cùng nhóm thì giữ thứ tự "gần tâm trước" của `wanted`
    const order = [...moves.filter(seen), ...moves.filter((m) => !seen(m))];
    const budget = (moves.some(seen) ? POOL_BUDGET_URGENT_MS : POOL_BUDGET_MS) * scale;
    const t0 = this.now();
    let done = 0;
    for (const m of order) {
      this.fill(m.slot, m.to);
      done++;
      if (this.now() - t0 >= budget) break;
    }
    return moves.length - done;
  }

  /** Số mảnh đang nhìn thấy mà CHƯA nạp (chỗ hở nền): 0 là đủ. Cho test và script đo. */
  missingInView(view: { x: number; y: number; width: number; height: number }): number {
    let n = 0;
    for (const w of wantedChunks(
      view.x + view.width / 2,
      view.y + view.height / 2,
      this.cols,
      this.rows,
      this.tile,
      this.chunk,
      this.span,
    ))
      if (
        chunkInView(w, view, this.tile, this.chunk) &&
        !this.held.some((h) => h && h.cx === w.cx && h.cy === w.cy)
      )
        n++;
    return n;
  }

  /** Nạp hết mảnh cần quanh khung nhìn, tối đa `maxMs` (lúc vào bản đồ, trước khi hiện): không để hở nền ở những khung đầu. Trả số mảnh còn chờ. */
  prefill(view: { x: number; y: number; width: number; height: number }, maxMs = 80): number {
    const t0 = this.now();
    let left = this.step(view, 1e9); // ngân sách vô hạn cho một vòng (ghi hết một lượt)
    while (left > 0 && this.now() - t0 < maxMs) left = this.step(view, 1e9);
    return left;
  }

  /** Nạp `chunk` vào chỗ `i`: trả ô mang chỉnh riêng của mảnh cũ về mặc định, ghi chỉ số ô, áp chỉnh riêng của mảnh mới, dời lớp tới đúng chỗ rồi mới hiện. */
  private fill(i: number, c: Chunk): void {
    const s = this.slots[i]!;
    const C = this.chunk;
    const vt = this.vtile;
    for (const local of s.dirty) {
      const t = s.layer.getTileAt(local % C, Math.floor(local / C));
      if (t) {
        t.pixelX = (local % C) * vt;
        t.pixelY = Math.floor(local / C) * vt;
        t.flipX = false;
      }
    }
    s.dirty.length = 0;
    const gx0 = c.cx * C;
    const gy0 = c.cy * C;
    for (let ly = 0; ly < C; ly++) {
      const gy = gy0 + ly;
      for (let lx = 0; lx < C; lx++) {
        const gx = gx0 + lx;
        const v = gx < this.width && gy < this.height ? this.data[gy * this.width + gx]! : 0;
        s.layer.putTileAt(v > 0 ? v : -1, lx, ly, false);
      }
    }
    for (const [idx, e] of this.extras) {
      const gx = idx % this.width;
      const gy = Math.floor(idx / this.width);
      if (gx >= gx0 && gx < gx0 + C && gy >= gy0 && gy < gy0 + C)
        this.applyExtras(s, gx - gx0, gy - gy0, e);
    }
    s.layer.setPosition(gx0 * this.tile, gy0 * this.tile).setVisible(true);
    this.held[i] = c;
    this.fills++;
  }

  private applyExtras(s: Slot, lx: number, ly: number, e: Extras): void {
    const t = s.layer.getTileAt(lx, ly);
    if (!t) return;
    t.pixelX = lx * this.vtile + e.dx;
    t.pixelY = ly * this.vtile + e.dy;
    t.flipX = e.flip;
    s.dirty.push(ly * this.chunk + lx);
  }

  /** Chỗ đang giữ mảnh chứa ô toàn bản đồ (x, y), hoặc `undefined` nếu mảnh đó chưa nạp. */
  private slotOf(x: number, y: number): { slot: Slot; lx: number; ly: number } | undefined {
    const cx = Math.floor(x / this.chunk);
    const cy = Math.floor(y / this.chunk);
    const i = this.held.findIndex((h) => h && h.cx === cx && h.cy === cy);
    return i < 0
      ? undefined
      : { slot: this.slots[i]!, lx: x - cx * this.chunk, ly: y - cy * this.chunk };
  }

  /* ---------- mặt ngoài giống TilemapLayer (toạ độ TOÀN BẢN ĐỒ) ---------- */

  putTileAt(index: number, x: number, y: number, _recalculateFaces?: boolean): PoolTile | null {
    if (this.dead || !this.inside(x, y)) return null;
    this.data[y * this.width + x] = index > 0 ? index : 0;
    const at = this.slotOf(x, y);
    if (at) at.slot.layer.putTileAt(index > 0 ? index : -1, at.lx, at.ly, false);
    return this.handle(x, y);
  }

  removeTileAt(x: number, y: number, _replace?: boolean, _recalculateFaces?: boolean): void {
    if (this.dead || !this.inside(x, y)) return;
    this.data[y * this.width + x] = 0;
    this.extras.delete(y * this.width + x);
    const at = this.slotOf(x, y);
    if (!at) return;
    at.slot.layer.putTileAt(-1, at.lx, at.ly, false);
    // Ô Phaser là MỘT đối tượng dùng lại: `putTileAt(-1)` chỉ đổi chỉ số, còn lật / lệch của ô đã xoá ở lại. Trả về mặc định NGAY (không đợi mảnh nạp lại), kẻo `putTileAt` lại đúng ô đó bị lệch / lật
    const t = at.slot.layer.getTileAt(at.lx, at.ly);
    if (t) {
      t.pixelX = at.lx * this.vtile;
      t.pixelY = at.ly * this.vtile;
      t.flipX = false;
    }
  }

  /** Chỉ ô của mảnh ĐANG NẠP (toạ độ toàn bản đồ); mảnh chưa nạp trả `null`. */
  getTileAt(x: number, y: number): Phaser.Tilemaps.Tile | null {
    const at = this.slotOf(x, y);
    return at ? at.slot.layer.getTileAt(at.lx, at.ly) : null;
  }

  /** Duyệt ô của các mảnh ĐANG NẠP, toạ độ ĐỊA PHƯƠNG của mảnh (như `TilemapLayer` thường chỉ khi có một mảnh): chủ yếu cho script kiểm. */
  forEachTile(cb: (t: Phaser.Tilemaps.Tile) => void): void {
    this.held.forEach((h, i) => {
      if (h) this.slots[i]!.layer.forEachTile(cb);
    });
  }

  private inside(x: number, y: number): boolean {
    return (
      Number.isInteger(x) &&
      Number.isInteger(y) &&
      x >= 0 &&
      y >= 0 &&
      x < this.width &&
      y < this.height
    );
  }

  private handle(x: number, y: number): PoolTile {
    const bw = this.vtile;
    const set = (patch: Partial<Extras>) => {
      const idx = y * this.width + x;
      const e = { dx: 0, dy: 0, flip: false, ...this.extras.get(idx), ...patch };
      this.extras.set(idx, e);
      const at = this.slotOf(x, y);
      if (at) this.applyExtras(at.slot, at.lx, at.ly, e);
    };
    const get = () => this.extras.get(y * this.width + x);
    const self: PoolTile = {
      x,
      y,
      baseWidth: bw,
      baseHeight: bw,
      // Cảnh đặt `pixelX = tile.x * baseWidth + dx` (toạ độ toàn bản đồ): lưu riêng phần lệch `dx`
      get pixelX() {
        return x * bw + (get()?.dx ?? 0);
      },
      set pixelX(v: number) {
        set({ dx: v - x * bw });
      },
      get pixelY() {
        return y * bw + (get()?.dy ?? 0);
      },
      set pixelY(v: number) {
        set({ dy: v - y * bw });
      },
      setFlip(fx: boolean) {
        set({ flip: fx });
        return self;
      },
    };
    return self;
  }

  /* ---------- thuộc tính lớp (áp cho mọi chỗ) ---------- */

  get alpha(): number {
    return this._alpha;
  }
  set alpha(v: number) {
    this.setAlpha(v);
  }
  get depth(): number {
    return this._depth;
  }
  get scaleX(): number {
    return this._scale;
  }

  setAlpha(a: number): this {
    this._alpha = a;
    for (const s of this.slots) s.layer.setAlpha(a);
    return this;
  }
  setDepth(d: number): this {
    this._depth = d;
    for (const s of this.slots) s.layer.setDepth(d);
    return this;
  }
  setScale(k: number): this {
    this._scale = k;
    for (const s of this.slots) s.layer.setScale(k);
    return this;
  }

  /** Số mảnh đang nạp / số chỗ (cho test và script đo). */
  stats(): { loaded: number; slots: number; fills: number; cells: number } {
    return {
      loaded: this.held.filter(Boolean).length,
      slots: this.slots.length,
      fills: this.fills,
      cells: this.slots.length * this.chunk * this.chunk,
    };
  }

  destroy(): void {
    if (this.dead) return;
    this.dead = true;
    this.tm.destroy(); // huỷ cả tilemap: mọi lớp theo (KHÔNG `destroyLayer` từng lớp: Phaser 3.90.0 làm hỏng danh sách lớp)
    this.slots.length = 0;
    this.held.length = 0;
    this.extras.clear();
  }
}
