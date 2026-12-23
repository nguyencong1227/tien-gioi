// Mặt vẽ của bộ ghép lớp trên Phaser (mục 81, L2 / #1999): các TRANG canvas dùng chung chứa mọi hàng đã ghép của người chơi (không texture riêng mỗi người: 50 texture
// riêng phá ngân sách draw call bậc Thấp). Nhận hàng đã ghép từ `AvatarRowCache` (`write`), ghi vào trang tại chỗ `RowAtlas` cấp, đăng ký từng khung thành khung có tên
// của texture, gỡ khung khi hàng bị đẩy ra (`evict`), và tải trang lên GPU bằng `flush` với TRẦN số trang mỗi khung (Phaser 3.90 tải lại CẢ trang bằng `texImage2D` mỗi
// `refresh()`; KHÔNG dùng `CanvasTexture.update()` vì nó `getImageData` cả trang).
//
// Giao diện cảnh / texture ở đây HẸP (chỉ vài hàm của Phaser) để test bằng bản giả không cần Phaser; `WorldScene` truyền cảnh thật vào.
import type { RawImage } from "./compose";
import type { RowSlot } from "./row-atlas";

/** Phần của `Phaser.Textures.CanvasTexture` mà bề mặt dùng. */
export interface PageTexture {
  getContext(): {
    createImageData(w: number, h: number): { data: Uint8ClampedArray };
    putImageData(img: { data: Uint8ClampedArray }, x: number, y: number): void;
  };
  add(name: string, sourceIndex: number, x: number, y: number, w: number, h: number): unknown;
  remove(name: string): boolean;
  refresh(): unknown;
}

/** Phần của `Phaser.Scene` mà bề mặt dùng. */
export interface SurfaceScene {
  textures: {
    createCanvas(key: string, w: number, h: number): PageTexture | null;
    get(key: string): PageTexture;
    exists(key: string): boolean;
    remove(key: string): unknown;
  };
}

export interface RowSurfaceOptions {
  /** Tiền tố khoá texture của trang (`<tiền tố><số trang>`), vd `avatar-page-`. */
  keyPrefix: string;
  /** Cỡ MỘT khung (px), trùng `RowAtlas`. */
  cell: { w: number; h: number };
  /** Cỡ một trang (px), trùng `RowAtlas`. */
  pageW: number;
  pageH: number;
  /** Đồng hồ (ms) đo thời gian tạo trang; mặc định `performance.now`. */
  clock?: () => number;
}

/** Số đo tạo trang canvas (một lần mỗi trang mới, ~8-12 ms ở CPU 4x: đo ở #2136). */
export interface SurfaceStats {
  /** TỔNG trang đã tạo từ lúc dựng (tạo lại sau khi `dropPages` cũng tính). */
  pagesCreated: number;
  /** TỔNG thời gian tạo trang (ms). */
  pageCreateMs: number;
  /** Lần tạo trang lâu nhất (ms). */
  pageCreateMaxMs: number;
}

/**
 * Các trường mà Phaser 3.90 `CanvasTexture` dựng ngay khi tạo để phục vụ `getPixel` / `setPixel` / `draw`: MỘT `ImageData` cả trang (`imageData`, cùng bộ nhớ với `data` / `buffer` / `pixels`).
 * Trang ngoại hình chỉ `putImageData` rồi `refresh()` (tải canvas lên GPU), không bao giờ đọc ngược, nên bản sao ~2 MB mỗi trang này là heap JS bị GIỮ vô ích: đo ở #2137 (sau khi ép GC),
 * heap giữ thêm +8,3 / +12,4 / +21,4 MB ở bậc Thấp / Vừa / Cao, tăng đúng ~2,2 MB mỗi trang (trang 1008x512x4 = 2,06 MB).
 */
const READBACK_FIELDS = ["imageData", "data", "buffer", "pixels"] as const;

/** Bỏ bản sao đọc ngược của Phaser (xem `READBACK_FIELDS`). Texture không có các trường này (bản giả của test) thì không đụng gì. */
function dropReadback(tex: PageTexture): void {
  const t = tex as unknown as Record<string, unknown>;
  for (const k of READBACK_FIELDS) if (k in t) t[k] = null;
}

/** Tên khung thứ `i` của hàng `key` trong texture trang. */
export const rowFrameName = (key: string, i: number): string => `${key}#${i}`;

export class AvatarRowSurface {
  private readonly frames = new Map<string, { page: number; count: number }>();
  private readonly dirty = new Set<number>();
  private readonly live = new Set<number>();
  /**
   * ImageData dùng lại theo cỡ hàng (chỉ vài cỡ: 2 / 4 / 5 / 6 khung). Kiểu cũ `createImageData` mỗi lần ghi cấp ~73 KB (hàng 6 khung) x ~25 hàng / giây = ~1,9 MB / giây rác;
   * đo ở #2137: heap thô bậc Thấp / Vừa / Cao cao hơn heap sau GC ~22 MB, đúng cỡ rác của ~257 lần ghi trong cửa sổ 10 s.
   */
  private readonly rowImages = new Map<number, { data: Uint8ClampedArray }>();
  private created = 0;
  private createMsTotal = 0;
  private createMaxMs = 0;

  constructor(
    private readonly scene: SurfaceScene,
    private readonly opts: RowSurfaceOptions,
  ) {}

  /** Khoá texture Phaser của trang `page`. */
  pageKey(page: number): string {
    return `${this.opts.keyPrefix}${page}`;
  }

  /** Khoá hàng này đang có khung trên trang nào (`undefined` = chưa ghi / đã gỡ). */
  pageOf(key: string): number | undefined {
    return this.frames.get(key)?.page;
  }

  /** Tên các khung của hàng (rỗng nếu chưa ghi). */
  frameNames(key: string): string[] {
    const f = this.frames.get(key);
    return f ? Array.from({ length: f.count }, (_, i) => rowFrameName(key, i)) : [];
  }

  /** TỔNG thời gian tạo trang tới giờ (ms): `AvatarController.tick` trừ phần này ra khỏi thời gian ghép của khung. */
  get pageCreateMsTotal(): number {
    return this.createMsTotal;
  }

  /** Số đo tạo trang (xem `SurfaceStats`). */
  get createStats(): SurfaceStats {
    return {
      pagesCreated: this.created,
      pageCreateMs: this.createMsTotal,
      pageCreateMaxMs: this.createMaxMs,
    };
  }

  /** Số trang đang chờ tải lên GPU. */
  get pendingPages(): number {
    return this.dirty.size;
  }

  /**
   * Móc `write` của `AvatarRowCache`: vẽ `pixels` vào trang tại `(slot.x, slot.y)` và đăng ký `frames` khung. Trả `true` nếu lần ghi này PHẢI TẠO trang mới (việc đắt không chia nhỏ được):
   * `RowCache.tick` thôi ghép thêm hàng trong khung đó để không cộng dồn với chi phí ghép.
   */
  write(key: string, slot: RowSlot, frames: number, pixels: RawImage): boolean {
    // Chỉ đọc đồng hồ khi sắp TẠO trang (hiếm), không mỗi lần ghi
    const clock = this.opts.clock ?? (() => performance.now());
    const creating = !this.pageExists(slot.page);
    const t0 = creating ? clock() : 0;
    if (this.frames.has(key)) this.evict(key); // ghi đè (ghép lại): gỡ khung cũ trước
    const tex = this.ensurePage(slot.page);
    const ctx = tex.getContext();
    const n = pixels.w * pixels.h * 4;
    const imKey = pixels.w * 4096 + pixels.h;
    let im = this.rowImages.get(imKey);
    if (!im) {
      im = ctx.createImageData(pixels.w, pixels.h);
      this.rowImages.set(imKey, im);
    }
    im.data.set(pixels.data.length === n ? pixels.data : pixels.data.subarray(0, n));
    ctx.putImageData(im, slot.x, slot.y);
    for (let i = 0; i < frames; i++)
      tex.add(
        rowFrameName(key, i),
        0,
        slot.x + i * this.opts.cell.w,
        slot.y,
        this.opts.cell.w,
        this.opts.cell.h,
      );
    this.frames.set(key, { page: slot.page, count: frames });
    this.dirty.add(slot.page);
    if (!creating) return false;
    // Lần ghi này TẠO trang: tính cả `putImageData` đầu tiên (đo ở #2136: dựng bộ đệm điểm ảnh của canvas mới nằm ở lần vẽ đầu, không phải ở `createCanvas`)
    const spent = clock() - t0;
    this.createMsTotal += spent;
    if (spent > this.createMaxMs) this.createMaxMs = spent;
    return true;
  }

  /**
   * TẠO TRƯỚC trang `page` (#2594): dựng canvas và ép nó cấp bộ đệm điểm ảnh bằng một `putImageData` 1x1 trong suốt (đo ở #2136: việc đắt nằm ở lần vẽ đầu, không ở `createCanvas`),
   * để lần `write` đầu vào trang đó KHÔNG còn là lần tạo trang (không kẹp vào khung ghép). Trang đã sống thì không làm gì. Thời gian tính vào `createStats` như tạo trang thường.
   * Người gọi giữ TRẦN số trang (`AvatarController` chỉ tạo trước trang có chỉ số < `maxPages`). Trả `true` nếu vừa tạo.
   */
  prewarm(page: number): boolean {
    if (!Number.isInteger(page) || page < 0 || this.pageExists(page)) return false;
    const clock = this.opts.clock ?? (() => performance.now());
    const t0 = clock();
    const ctx = this.ensurePage(page).getContext();
    ctx.putImageData(ctx.createImageData(1, 1), 0, 0);
    const spent = clock() - t0;
    this.createMsTotal += spent;
    if (spent > this.createMaxMs) this.createMaxMs = spent;
    return true;
  }

  /** Chỉ số các trang đang sống LỚN HƠN `last`: trang tạo trước mà bộ xếp hàng không còn cần (vd bộ xếp đã bỏ trang trống ở cuối) để `dropPages` huỷ, khỏi giữ VRAM vô ích. */
  pagesAbove(last: number): number[] {
    return [...this.live].filter((p) => p > last).sort((a, b) => a - b);
  }

  /** Móc `evict`: gỡ các khung của hàng (điểm ảnh cũ nằm lại trong trang tới khi hàng khác ghi đè; không ai trỏ tới nữa). */
  evict(key: string): void {
    const f = this.frames.get(key);
    if (!f) return;
    this.frames.delete(key);
    if (!this.scene.textures.exists(this.pageKey(f.page))) return;
    const tex = this.scene.textures.get(this.pageKey(f.page));
    for (let i = 0; i < f.count; i++) tex.remove(rowFrameName(key, i));
  }

  /**
   * Tải các trang đã đổi lên GPU, TỐI ĐA `maxPages` trang mỗi lần gọi (mặc định 1: mỗi khung một trang). Trả chỉ số trang đã `refresh`; trang còn lại chờ lần gọi sau.
   * Trang không còn tồn tại (đã bỏ) thì bỏ qua.
   */
  flush(maxPages = 1): number[] {
    const done: number[] = [];
    for (const page of [...this.dirty].sort((a, b) => a - b)) {
      if (done.length >= maxPages) break;
      this.dirty.delete(page);
      if (!this.scene.textures.exists(this.pageKey(page))) continue;
      this.scene.textures.get(this.pageKey(page)).refresh();
      done.push(page);
    }
    return done;
  }

  /** Bỏ các trang trống mà `AvatarRowCache.trim` báo (`droppedPages`): huỷ texture, quên mọi hàng còn đăng ký trên trang đó. */
  dropPages(pages: readonly number[]): void {
    for (const page of pages) {
      for (const [key, f] of [...this.frames]) if (f.page === page) this.frames.delete(key);
      this.dirty.delete(page);
      this.live.delete(page);
      if (this.scene.textures.exists(this.pageKey(page)))
        this.scene.textures.remove(this.pageKey(page));
    }
  }

  /** Huỷ mọi trang (đổi bản đồ / mất ngữ cảnh GPU / tắt cờ). */
  destroy(): void {
    this.dropPages([...this.live]);
    this.frames.clear();
    this.dirty.clear();
    this.rowImages.clear();
  }

  /** Trang đã có texture sống (ghi vào được ngay, không phải tạo). */
  private pageExists(page: number): boolean {
    return this.live.has(page) && this.scene.textures.exists(this.pageKey(page));
  }

  private ensurePage(page: number): PageTexture {
    const key = this.pageKey(page);
    if (this.pageExists(page)) return this.scene.textures.get(key);
    if (this.scene.textures.exists(key)) this.scene.textures.remove(key); // trang cũ sót lại (khởi động lại cảnh)
    const tex = this.scene.textures.createCanvas(key, this.opts.pageW, this.opts.pageH);
    if (!tex) throw new Error(`Không tạo được trang ngoại hình ${key}`);
    dropReadback(tex);
    this.live.add(page);
    this.created++;
    return tex;
  }
}
